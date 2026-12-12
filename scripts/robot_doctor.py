"""DG317 Robot Doctor - the site fixes itself.

Every 3 hours it checks how fresh each data file is. If one has gone stale, it re-runs the
robot that makes it (same as you clicking "Run workflow" in the Actions tab). It won't pile on:
if that robot is already running, or the doctor already re-ran it in the last 3 hours, it waits.

You only hear about it if the retry didn't work - the 6pm daily check (garage_report.py --daily)
still posts a heads-up issue when something stays stale. Standard library only.
"""
import json, os, re, sys, urllib.request, datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOW = dt.datetime.now(dt.timezone.utc)
MT = dt.timezone(dt.timedelta(hours=-7))
market_day = NOW.astimezone(MT).weekday() < 5

# (label, data file, max hours old, workflow file that makes it)
CHECKS = [
    ("Headlines",                 "data/news.js",         6,  "update-feeds.yml"),
    ("Dashboard (gas, markets)",  "data/dashboard.js",    6,  "update-feeds.yml"),
    ("Today in Car History",      "data/onthisday.js",    26, "update-feeds.yml"),
    ("F1 standings",              "data/series-auto.js",  8 if NOW.astimezone(MT).month in range(3, 13) else 48,  "update-feeds.yml"),
    ("Racing HQ standings",       "data/series-live.js",  8,  "update-series.yml"),
    ("Race schedule",             "data/schedule-auto.js", 8, "update-series.yml"),
    ("Race videos",               "data/racing-auto.js",  24,  "update-videos.yml"),
    ("Market-cap ranks",          "data/marketcaps.js",   3 if market_day else 24 * 4, "update-marketcaps.yml"),
]

def updated(path):
    try:
        txt = open(os.path.join(ROOT, path), encoding="utf-8").read()
    except Exception:
        return None
    m = re.search(r'updated"?\s*:\s*"([^"]+)"', txt)
    if not m: return None
    s = m.group(1).replace("Z", "+00:00")
    try:
        d = dt.datetime.fromisoformat(s)
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)

def market_open():
    t = NOW.astimezone(MT)
    return market_day and (7 * 60 + 30) <= t.hour * 60 + t.minute <= 14 * 60 + 30   # 9:30-4:30 Eastern

repo, token = os.environ.get("GITHUB_REPOSITORY"), os.environ.get("GITHUB_TOKEN")
def api(method, path, data=None):
    req = urllib.request.Request("https://api.github.com/repos/" + repo + path, method=method,
                                 data=json.dumps(data).encode() if data is not None else None,
                                 headers={"Authorization": "Bearer " + token, "Accept": "application/vnd.github+json",
                                          "User-Agent": "dg317-robot-doctor"})
    with urllib.request.urlopen(req, timeout=30) as r:
        body = r.read()
        return json.loads(body) if body else None

stale = {}
for label, f, mx, wf in CHECKS:
    if wf == "update-marketcaps.yml" and market_day and not market_open():
        continue   # market robot only runs in market hours - don't nag it at night
    d = updated(f)
    age = None if d is None else (NOW - d).total_seconds() / 3600
    ok = age is not None and age <= mx
    print(f"{'OK   ' if ok else 'STALE'} {label:28s} {'never' if age is None else f'{age:.1f} h'} (limit {mx} h)")
    if not ok:
        stale.setdefault(wf, []).append(label)

if not stale:
    print("All fresh - nothing to fix."); sys.exit(0)
if not (repo and token):
    print("(local run - would re-run:", ", ".join(stale), ")"); sys.exit(0)

for wf, labels in stale.items():
    try:
        runs = (api("GET", f"/actions/workflows/{wf}/runs?per_page=5") or {}).get("workflow_runs", [])
    except Exception as e:
        print(f"  can't read runs for {wf}: {e}"); continue
    busy = any(r.get("status") in ("queued", "in_progress", "waiting", "pending") for r in runs)
    recent_retry = any(r.get("event") == "workflow_dispatch" and
                       (NOW - dt.datetime.fromisoformat(r["created_at"].replace("Z", "+00:00"))).total_seconds() < 3 * 3600
                       for r in runs)
    if busy:
        print(f"  {wf}: already running - waiting"); continue
    if recent_retry:
        print(f"  {wf}: re-ran in the last 3 hours and still stale - leaving it for the 6pm heads-up"); continue
    try:
        api("POST", f"/actions/workflows/{wf}/dispatches", {"ref": os.environ.get("GITHUB_REF_NAME") or "main"})
        print(f"  🩺 re-ran {wf} for: {', '.join(labels)}")
    except Exception as e:
        print(f"  couldn't re-run {wf}: {e}")
