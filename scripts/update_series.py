"""DG317 series robot - keeps every Racing HQ card current. Run by GitHub Actions (update-series.yml).

For each series in data/series.js:
  * STANDINGS - reads the current season's Wikipedia page and pulls the top 5 from the
    drivers'/riders' championship table. Wikipedia is usually updated within hours of a race.
  * NEWS      - newest headlines for that series from Google News RSS (last 14 days).
Output: data/series-live.js  (window.DG_SERIES_LIVE)
If anything fails for a series, its last good copy is kept - the site never goes blank.
Standard library only.
"""
import json, os, re, sys, time, html, urllib.request, urllib.error, urllib.parse, datetime as dt
from html.parser import HTMLParser
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kid_safe import ok as kid_ok     # crime / violence filter - see scripts/kid_safe.py

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "series-live.js")
UA = {"User-Agent": "DG317-Garage-robot/1.0 (fan site; github actions)"}
NOW = dt.datetime.now(dt.timezone.utc)

# Wikipedia season-page titles. {Y}=this year, {PY}=last year, {NY}=next year, {YY}/{NYY}=2-digit.
# The robot tries each title in order and uses the first one that has a standings table.
# No entry = event or series without a reliable season page -> news only.
WIKI = {
  "f1":       ["{Y} Formula One World Championship"],   # backup only - the site prefers the F1 data feed when it's fresh
  "nascar":   ["{Y} NASCAR Cup Series"],
  "nos":      ["{Y} NASCAR O'Reilly Auto Parts Series", "{Y} NASCAR Xfinity Series"],
  "trucks":   ["{Y} NASCAR Craftsman Truck Series"],
  "arca":     ["{Y} ARCA Menards Series"],
  "nmx":      ["{Y} NASCAR Mexico Series"],
  "ncan":     ["{Y} NASCAR Canada Series"],
  "neuro":    ["{Y} NASCAR Euro Series", "{Y} NASCAR Whelen Euro Series"],
  "indycar":  ["{Y} IndyCar Series"],
  "indynxt":  ["{Y} Indy NXT"],
  "imsa":     ["{Y} IMSA SportsCar Championship"],
  "wec":      ["{Y} FIA World Endurance Championship"],
  "f2":       ["{Y} FIA Formula 2 Championship"],
  "motogp":   ["{Y} MotoGP World Championship"],
  "wsbk":     ["{Y} Superbike World Championship"],
  "wrc":      ["{Y} World Rally Championship"],
  "fe":       ["{Y}–{NYY} Formula E World Championship", "{PY}–{YY} Formula E World Championship"],
  "sx":       ["{Y} AMA Supercross Championship"],
  "promx":    ["{Y} AMA Motocross Championship", "{Y} AMA Pro Motocross Championship"],
  "transam":  ["{Y} Trans-Am Series"],
  "btcc":     ["{Y} British Touring Car Championship"],
  "dtm":      ["{Y} Deutsche Tourenwagen Masters"],
  "supercars":["{Y} Supercars Championship"],
  "supergt":  ["{Y} Super GT Series"],
  "sformula": ["{Y} Super Formula Championship"],
  "ctcc":     ["{Y} TCR China Touring Car Championship"],
  "chinagt":  ["{Y} China GT Championship"],
  "rcrs":     ["{Y} Russian Circuit Racing Series"],
  "etrc":     ["{Y} European Truck Racing Championship"],
  "nhra":     ["{Y} NHRA Mission Foods Drag Racing Series", "{Y} NHRA Camping World Drag Racing Series"],
  "nrx":      ["{Y} Nitrocross Championship"],
  "macau":    [],
}
# No yearly standings page to read (one-off event, or a series on pause) - don't flag these in the Garage Report
NO_STANDINGS_OK = {"macau", "nrx"}
# Better Google News searches where the plain name is too vague
NEWSQ = {
  "nascar": '"NASCAR Cup Series"', "nos": '"NASCAR O\'Reilly" OR "Xfinity Series"', "trucks": '"Truck Series" NASCAR',
  "f1": '"Formula 1"', "fe": '"Formula E"', "f2": '"Formula 2" OR "F1 Academy"', "woo": '"World of Outlaws"',
  "imsa": "IMSA", "wec": '"World Endurance Championship" OR WEC Le Mans', "sx": "Supercross", "promx": '"Pro Motocross"',
  "nhra": "NHRA", "motogp": "MotoGP", "wrc": '"World Rally Championship" OR WRC rally', "barc": '"BARC" motorsport',
  "supercars": "Supercars Championship", "btcc": "BTCC", "dtm": "DTM racing", "superrace": "Superrace Korea",
  "ctcc": '"TCR China" OR CTCC', "chinagt": '"China GT"', "rcrs": '"SMP" racing Russia RCRS', "etrc": '"truck racing" ETRC',
  "koh": '"King of the Hammers"', "pikes": '"Pikes Peak" hill climb', "dakar": '"Dakar Rally"', "chili": '"Chili Bowl" midget',
  "hl": '"High Limit Racing"', "usac": "USAC sprint", "iomtt": '"Isle of Man TT"', "skusa": "SKUSA SuperNationals",
  "fiakart": '"karting world championship"', "ppl": '"Pro Pulling League" OR "tractor pull"', "ntpa": 'NTPA pulling OR "truck and tractor pull"', "abrr": '"American Big Rig Racing" OR "semi truck racing"', "macau": '"Macau Grand Prix"', "srx": '"Superstar Racing Experience" OR "SRX racing"', "score": '"Baja 1000" OR "SCORE off-road"',
}

def get(url, timeout=25):
    # Wikipedia answers "429 too many requests" when we read ~50 pages fast - wait and try again instead of skipping the series
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504) and attempt < 3:
                wait = int(e.headers.get("Retry-After") or 0) or 8 * (attempt + 1)
                print(f"   slow down ({e.code}) - waiting {wait}s"); time.sleep(min(wait, 60)); continue
            raise
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt < 3: time.sleep(5 * (attempt + 1)); continue
            raise

# ---------- tiny table parser that understands rowspan/colspan ----------
class Tables(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.tables, s.stack, s.heading, s.in_h, s.skip = [], [], "", False, 0
    VOID = {"br","img","hr","meta","link","input","wbr","col","source"}
    def handle_starttag(s, tag, a):
        a = dict(a)
        if s.skip:
            if tag not in s.VOID: s.skip += 1
            return
        if tag in ("sup", "style", "script") or "display:none" in (a.get("style") or "").replace(" ", ""):
            if tag not in s.VOID: s.skip = 1
            return
        if tag in ("h2", "h3", "h4"): s.in_h, s.heading = True, ""
        if tag == "table":
            s.stack.append({"cls": a.get("class") or "", "rows": [], "row": None, "cell": None, "heading": s.heading})
        if not s.stack: return
        t = s.stack[-1]
        if tag == "tr": t["row"] = []
        if tag in ("td", "th") and t["row"] is not None:
            t["cell"] = {"txt": "", "rs": int(re.sub(r"\D", "", a.get("rowspan") or "1") or 1), "cs": int(re.sub(r"\D", "", a.get("colspan") or "1") or 1)}
        if tag == "br" and t.get("cell") is not None: t["cell"]["txt"] += " / "
    def handle_endtag(s, tag):
        if s.skip:
            s.skip -= 1
            return
        if tag in ("h2", "h3", "h4"): s.in_h = False
        if not s.stack: return
        t = s.stack[-1]
        if tag in ("td", "th") and t["cell"] is not None and t["row"] is not None:
            t["row"].append(t["cell"]); t["cell"] = None
        if tag == "tr" and t["row"] is not None:
            if t["cell"] is not None: t["row"].append(t["cell"]); t["cell"] = None
            t["rows"].append(t["row"]); t["row"] = None
        if tag == "table":
            s.tables.append(s.stack.pop())
    def handle_data(s, d):
        if s.in_h: s.heading += d
        if s.skip or not s.stack: return
        c = s.stack[-1]["cell"]
        if c is not None: c["txt"] += d

def grid(rows):
    """expand rowspan/colspan into a plain 2-D list of strings"""
    out, carry = [], {}
    for r in rows:
        line, ci, cells = [], 0, list(r)
        while cells or ci in carry:
            if ci in carry:
                txt, left = carry[ci]; line.append(txt)
                if left > 1: carry[ci] = (txt, left - 1)
                else: del carry[ci]
                ci += 1; continue
            c = cells.pop(0); txt = re.sub(r"\s+", " ", c["txt"]).strip(" /")
            for _ in range(c["cs"]):
                line.append(txt)
                if c["rs"] > 1: carry[ci] = (txt, c["rs"] - 1)
                ci += 1
        out.append(line)
    return out

POS = re.compile(r"^(pos\.?|position|rank)$", re.I)
WHO = re.compile(r"^(driver|drivers|rider|riders|driver\(s\)|competitor|crew)$", re.I)
TEAM = re.compile(r"^(team|teams|entrant|manufacturer)$", re.I)
PTS = re.compile(r"^(pts\.?|points|total)$", re.I)

def standings_from_html(page_html):
    p = Tables(); p.feed(page_html)
    best = None
    for t in p.tables:
        if "wikitable" not in t["cls"]: continue
        g = grid(t["rows"])
        if len(g) < 3: continue
        # header = first 1-3 rows; find column indexes
        hdr_rows = g[:3]
        def col(rx):
            for hr in hdr_rows:
                for i, v in enumerate(hr):
                    if rx.match(v.strip()): return i
            return None
        def lastcol(rx):
            found = None
            for hr in hdr_rows:
                for i, v in enumerate(hr):
                    if rx.match(v.strip()): found = i if found is None else max(found, i)
            return found
        pi, wi, ti, xi = col(POS), col(WHO), col(TEAM), lastcol(PTS)
        if pi is None or xi is None or (wi is None and ti is None): continue
        who = wi if wi is not None else ti
        top = []
        for r in g:
            if len(r) <= max(pi, who, xi): continue
            pos = re.sub(r"[^\d]", "", r[pi])
            if not pos or not (1 <= int(pos) <= 5) or any(int(pos) == x[0] for x in top): continue
            name = re.sub(r"\[[^\]]*\]", "", r[who]).strip()
            pts = re.sub(r"\[[^\]]*\]", "", r[xi]).strip()
            if not name or name.lower() in ("driver", "rider", "team"): continue
            top.append([int(pos), name[:60], pts[:12]])
        if len(top) < 3: continue
        top.sort()
        score = (2 if wi is not None else 1) + (1 if re.search(r"standing|championship", t["heading"], re.I) else 0)
        if best is None or score > best[0]:
            best = (score, top[:5], t["heading"].strip())
        if score >= 3: break   # first driver table under a standings heading wins
    return (best[1], best[2]) if best else (None, None)

# Season champion from the page's info box ("Drivers' champion: ..."). Wikipedia only fills this in once the
# title is decided, so it's a facts-only signal that the season is over. (added 2026-12-16)
CHAMP_TH = re.compile(r"^(?:[\w\s]*?(?:cup series|series|overall))?\s*(drivers['’]?|riders['’]?|driver|rider|overall|series)?\s*champions?\b", re.I)   # ’ = curly apostrophe Wikipedia uses
def infobox_champ(page_html):
    m = re.search(r'<table[^>]*class="[^"]*infobox[^"]*"[^>]*>(.*?)</table>', page_html or "", re.S)
    if not m: return None
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", m.group(1), re.S):
        th = re.search(r"<th[^>]*>(.*?)</th>", tr, re.S); td = re.search(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if not th or not td: continue
        label = html.unescape(re.sub(r"<[^>]+>", "", th.group(1))).strip()
        if not CHAMP_TH.match(label) or re.search(r"team|manufacturer|constructor|owner|rookie|nation", label, re.I): continue
        cell = re.sub(r"<sup.*?</sup>", "", td.group(1), flags=re.S)
        cell = re.sub(r"<br\s*/?>|</li>|</p>", "\n", cell)
        lines = [html.unescape(re.sub(r"<[^>]+>", "", x)).strip() for x in cell.split("\n")]
        lines = [re.sub(r"\s+", " ", x) for x in lines if x and not re.fullmatch(r"[\W\d]*", x)]
        if lines: return lines[0][:70]
    return None

def wiki_titles(sid):
    y = NOW.year
    sub = {"{Y}": str(y), "{PY}": str(y - 1), "{NY}": str(y + 1), "{YY}": str(y)[-2:], "{NYY}": str(y + 1)[-2:]}
    out = []
    for t in WIKI.get(sid, []):
        for yr in (0, -1):      # this year first, then last year (off-season / page not made yet)
            s = t
            for k, v in sub.items():
                v2 = str(int(v) + yr) if k in ("{Y}", "{PY}", "{NY}") else str(int(v) + yr).zfill(2)[-2:]
                s = s.replace(k, v2)
            if s not in out: out.append(s)
    return out

def standings(sid):
    champ_only = None
    for title in wiki_titles(sid):
        q = urllib.parse.urlencode({"action": "parse", "page": title, "prop": "text", "format": "json",
                                    "formatversion": "2", "redirects": "1"})
        try:
            data = json.loads(get("https://en.wikipedia.org/w/api.php?" + q))
            if "error" in data: continue
            top, head = standings_from_html(data["parse"]["text"])
            if top:
                out = {"top": top, "title": data["parse"]["title"], "table": head,
                       "src": "https://en.wikipedia.org/wiki/" + urllib.parse.quote(data["parse"]["title"].replace(" ", "_"))}
                ch = infobox_champ(data["parse"]["text"])
                out["champ"] = ch or ""            # "" = not decided yet (clears an old one when a new season page takes over)
                return out
            if champ_only is None:             # page is there but has no points table (NHRA): keep the champion line at least
                champ_only = {"champ_only": True, "champ": infobox_champ(data["parse"]["text"]) or "",
                              "title": data["parse"]["title"]}
        except Exception as e:
            print(f"   wiki {title}: {e}")
        time.sleep(1.2)
    return champ_only

# a series headline must actually be about racing (vague searches pull in soccer, MMA, obituaries...)
RACEY = re.compile(r"\b(rac(e|es|ed|er|ers|ing)|driver|rider|motorsports?|grand prix|\bgp\b|speedway|raceway|circuit|track|lap|pole|podium|"
                   r"champion\w*|title|standings|season|schedule|calendar|round|series|team|car|cars|truck|tractor|pull\w*|sprint|midget|"
                   r"rally|drift\w*|kart\w*|bike|moto\w*|superbike|supercross|dragster|funny car|nhra|nascar|indycar|f1|formula|imsa|wec|le mans|"
                   r"endurance|engine|horsepower|chassis|tire|tyre|win|wins|won|victory|qualif\w*|test(ing)?|testing|hypercar|gt\d?)\b", re.I)
def on_topic(t, name):
    if RACEY.search(t): return True
    words = [w for w in re.findall(r"[A-Za-z0-9]{3,}", name) if w.lower() not in ("the", "and", "series", "championship")]
    return any(re.search(r"\b" + re.escape(w) + r"\b", t, re.I) for w in words[:3])

def news(sid, name, limit=4):
    q = NEWSQ.get(sid) or '"' + re.sub(r"\s*\(.*?\)|\s+-\s+.*$", "", name).strip() + '"'
    url = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q + (" when:3d" if sid == "_stocks" else " when:14d"), "hl": "en-US", "gl": "US", "ceid": "US:en"})
    items = []
    try:
        root = ET.fromstring(get(url))
        for it in root.iter("item"):
            t = (it.findtext("title") or "").strip(); l = (it.findtext("link") or "").strip()
            src = (it.findtext("source") or "").strip()
            try: d = parsedate_to_datetime(it.findtext("pubDate"))
            except Exception: d = NOW
            if src and t.endswith(" - " + src): t = t[: -len(src) - 3]
            if t and not kid_ok(html.unescape(t)): print(f"   kid-safe skip {sid}: {t[:80]}"); continue
            if t and sid == "_stocks" and re.search(r"stock price|price, news|quote & history|quote and history|stock quote", t, re.I): continue   # quote pages, not news
            if t and not sid.startswith("_") and not on_topic(html.unescape(t), name): print(f"   off-topic skip {sid}: {t[:80]}"); continue
            if t and l: items.append({"t": html.unescape(t)[:150], "u": l, "s": src[:40], "d": d.date().isoformat(), "_ts": d.timestamp()})
        items.sort(key=lambda x: -x["_ts"])
        for x in items: x.pop("_ts")
        if limit > 4:                               # bigger lists: same story from many outlets -> 2 copies max
            try:
                from update_feeds import cap_same_story
                tmp = [{"title": x["t"], "source": x["s"], "_x": x} for x in items]
                items = [y["_x"] for y in cap_same_story(tmp)]
            except Exception as e:
                print("   same-story cap skipped:", e)
        return items[:limit]
    except Exception as e:
        print(f"   news {sid}: {e}")
        return None

def load_js(path, var):
    try:
        txt = open(path, encoding="utf-8").read()
        return json.loads(txt[txt.index("=") + 1:].strip().rstrip(";"))
    except Exception:
        return {}

def series_list():
    """read ids + names out of data/series.js without needing node"""
    txt = open(os.path.join(ROOT, "data", "series.js"), encoding="utf-8").read()
    txt = txt[: txt.find("celebs:")] if "celebs:" in txt else txt
    return re.findall(r'\{id:"([^"]+)",[^}]*?name:"((?:[^"\\]|\\.)*)"', txt)

def main():
    only = sys.argv[1:]  # optional: python update_series.py nascar imsa
    old = load_js(OUT, "DG_SERIES_LIVE")
    live = old.get("s", {})
    stats = {"standings_ok": 0, "news_ok": 0, "failed": []}
    for sid, name in series_list():
        if only and sid not in only: continue
        rec = live.get(sid, {})
        if sid in WIKI:
            st = standings(sid)
            if st and st.get("champ_only"):
                if st["champ"]: rec["champ"] = st["champ"]
                print(f"note {sid}: {st['title']} has no points table - kept last standings" + (f", champion {st['champ']}" if st["champ"] else ""))
                stats["standings_ok"] += 1
            elif st: rec.update(st); rec["st_at"] = NOW.isoformat(timespec="minutes"); stats["standings_ok"] += 1
            elif sid in NO_STANDINGS_OK: print(f"note {sid}: no standings page this year (ok)")
            else: stats["failed"].append(sid + ":standings")
        n = news(sid, name.replace('\\"', '"'))
        if n is not None: rec["news"] = n; rec["news_at"] = NOW.isoformat(timespec="minutes"); stats["news_ok"] += 1
        else: stats["failed"].append(sid + ":news")
        live[sid] = rec
        print(f"ok   {sid}: top={'yes' if rec.get('top') else '-'} news={len(rec.get('news') or [])}")
        time.sleep(0.8)
    if not only:   # extra feed for the Sales Race board in the stock window
        q = '"auto sales" OR "car sales" automaker monthly OR quarterly'
        try:
            NEWSQ["_sales"] = q; n = news("_sales", "sales")
        except Exception: n = None
        if n: live["_sales"] = {"news": n, "news_at": NOW.isoformat(timespec="minutes")}
        # Stocks page "📰 Stock News" view: automaker / EV / dealer / supplier stock headlines (Dec 16)
        NEWSQ["_stocks"] = ('(automaker OR "auto stocks" OR "car stocks" OR "EV stocks" OR "auto supplier" OR "car dealer") '
                            '(shares OR stock OR earnings OR analyst OR downgrade OR upgrade OR "price target")')
        try: n = news("_stocks", "stocks", limit=14)
        except Exception: n = None
        if n: live["_stocks"] = {"news": n, "news_at": NOW.isoformat(timespec="minutes")}
    out = {"updated": NOW.isoformat(timespec="minutes"), "stats": stats, "s": live}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* written by scripts/update_series.py - do not hand edit */\nwindow.DG_SERIES_LIVE = " + json.dumps(out, ensure_ascii=False) + ";\n")
    print("done", stats)

if __name__ == "__main__":
    main()
