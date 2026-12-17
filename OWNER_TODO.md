# DG317 Garage - Owner To-Do List

Check things off on GitHub: open this file → pencil ✏️ → change `[ ]` to `[x]` → **Commit changes**.
The Sunday **Garage Report** (emailed to you) always shows the next unchecked items.

**Everything here is free.** The DG317 AI answers run on the $100/month API credits that come with your Claude Max plan (Console organization `dg317`). No card is on file there, so it can never charge you - if credits ever ran out, answers just fall back to the basic links until next month.

---

## 🆕 DEC 12 - Jr Mechanics coloring pages (about 5 min)
- [x] Unzip **DG317-dec12-coloring.zip** → repo page → **Add file → Upload files** → drag in `index.html`, `sitemap.xml`, `OWNER_TODO.md` and the `coloring` folder (all together) → **Commit changes**.
- [x] Delete the old stencil (uploads can't delete): repo → `guides` folder → `DG317-Kids-Coloring-Race-Car.pdf` → **•••** (top right) → **Delete file** → **Commit changes**.
- [x] Hard-refresh the site → **Jr Mechanics** → scroll to **🖍️ Coloring pages**: 8 pictures, each opens a letter-size page ready to print, plus **📚 the whole book** (all 8). The free guides list now shows "Kids Coloring Book - 8 pages" instead of the old race car page.
- New pages later: send Claude the pictures (black-and-white line art, your own or AI-made - no cartoon characters, brands or team logos) and they get added the same way.

---

## ✅ DEC 7 - Racing HQ upgrade + robot fixes (about 10 min)
- [x] Unzip **DG317-dec7-racing-hq.zip** → repo page → **Add file → Upload files** → drag in `index.html`, `racing-hq.js`, `OWNER_TODO.md`, the 6 icon files (`favicon.ico`, `favicon-32.png`, `favicon-192.png`, `favicon-512.png`, `apple-touch-icon.png`, `site.webmanifest`), the `data` folder and the `scripts` folder → **Commit changes**. (No `.github` files this time - nothing to make by hand.)
- [x] **Actions → update-series → Run workflow** → green ✅. This teaches the schedule robot how many races each season has, which turns on the 🏆 CHAMPION and 🏁 "to go" labels.
- [x] **Actions → update-feeds → Run workflow** → green ✅. If the F1 line in its log says `skip F1 (Jolpica ...)`, the free F1 data service is still down - nothing to fix on our end, Racing HQ uses Wikipedia's F1 table until it's back.
- [x] Hard-refresh detailguy317.com (Ctrl+Shift+R / pull down on phone) → **Racing HQ** and check:
  - The series row has an orange **›** arrow on the right (+ "more ›"). Tap it → slides over, a **‹** shows up on the left. Mouse wheel over the row slides it too.
  - The series buttons and the **All series** table are in the same family order. Table: no "Since" column. Series are grouped - 🏁 NASCAR (Cup → O'Reilly → Trucks → ARCA → Mexico → Canada → Euro), IndyCar, Formula, Sports cars, Touring cars, Drag, Dirt, Motorcycles, Rally, Drifting, Big rigs, Club & karting.
  - Finished seasons say **🏆 Kyle Larson `2026 CHAMPION` · 2501 pts**. Seasons with 10 or fewer races left say **🏁 4 races to go** (Supercars/BTCC/DTM/F2/MotoGP/WSBK say "rounds"). Right after a finale: "Season finale done · final standings updating" until the standings catch up.
  - Tap a series → its card still shows "racing since" up top, plus a 🏆 champion / to-go banner.
- How the CHAMPION label stays honest: it only shows when the schedule robot says that season's last race is over AND the standings were refreshed after it (for F1 it also checks the round number). Series the schedule robot doesn't cover yet (World of Outlaws, Pro Pulling, etc.) just show the leader - never a guess. To force one by hand: `data/series.js` → that series → add `final:"2026",`.
- **Fixed from the Dec 6/7 Garage Report:**
  - ⚠️ *F1 standings stale* - the free F1 data service (Jolpica) has been erroring since Dec 5, so the robot skipped. It now tries 3 ways, 3 times each, and Racing HQ falls back to Wikipedia's F1 table. F1 standings still say "after rd 23" until one of them posts the Abu Dhabi result.
  - ⚠️ *Market-cap ranks (2 days ago)* - false alarm. It's Friday's close; the market robot doesn't run weekends. Mondays before the market opens no longer count as stale.
  - *Series robot couldn't read ~13 series* - Wikipedia was telling the robot "slow down". It now waits and retries instead of skipping (those cards kept their last good info the whole time).
  - *47 dead links* - fixed Nitro Rally → **Nitrocross** (renamed), Dodge Direct Connection, Toyota GR, Nissan + Hyundai recall lookups, Pro Pulling source. The link checker now skips API addresses and half-built links (formspree `/f/`, zippopotam) and retries "no answer" sites before calling them dead - those go in a separate "🤷 didn't answer the robot" line (usually big sites that block robots but work fine in a browser). It also lists up to 40 dead links instead of 15. **Next Sunday's report = the real list → send it to Claude.**
- [x] **DG face bookmark/tab icon** (looking right, orange lenses) replaces the blank globe - on every page of the site, bookmarks bar, browser tabs, and phone home-screen shortcuts. Browsers remember the old blank icon for a while: after uploading, open detailguy317.com once, hard-refresh (Ctrl+Shift+R), then **delete the old bookmark and bookmark it again**. Still blank? Close and reopen the browser. Phones: remove the home-screen shortcut and add it again.
- [ ] Optional: tap **Nitrocross** in Racing → make sure nitrocross.com opens (the robot couldn't double-check it).

---

## ✅ NOV 28 (LATE) - Intro, Racing phone fix, safer AI answers
- [x] DG face intro (lightning, once a day per visitor) - `intro.js` + `index.html` uploaded. Replay it any time: `detailguy317.com/?intro=1`
- [x] **Racing phone wiggle fix:** unzip **DG317-nov28-racing-wiggle-fix.zip** → upload `app-mode.js` + `app-mode.css` → Commit. On your phone, Racing should no longer slide side to side, and the schedule stacks one race per block.
- [x] **Teen-safe AI answers (shop class):** Cloudflare → Workers & Pages → **dg317-ask** → **Edit code** → select all + delete → paste ALL of `worker/ask-dg317-worker.js` from **DG317-nov28-ai-update.zip** → **Deploy**. Also upload that zip's `worker/ask-dg317-worker.js` + `OWNER_TODO.md` to GitHub so the copies match. Test: ask "how do I change my brake pads" → the answer should mention jack stands.

### Nov 29 - phone dashboard, gas/diesel prices, Robot Doctor, SuperView (about 10 min)
- Phone dashboard: Next Race + Live Now are one card at the top (a race that's LIVE right now always wins, biggest series first - F1, NASCAR, IndyCar, MotoGP...), then Weather → Traffic → Market Mechanics → Markets → the rest. Laptop/PC dashboard layout unchanged (it just picks the right race now too).
- Gas + diesel: fixed the robot that reads EIA's weekly prices (it was looking on the wrong side of "U.S."). Shows up after the next update-feeds run (every ~2 hrs) - or Actions → update-feeds → Run workflow.
- CarStuff + Stocks on phones: tidy pick-list bubbles - CarStuff: Show tabs, then **🚗 Makers ▾** and **🏷️ Topics ▾** (tap → options open; pick Ford → they fold away and the bubble says Ford; ✕ Clear goes back to all). Stocks: search + CHART, then **👁 View ▾** and **🏷️ Category ▾**. The menu folds into a slim "☰ Search & filters" bar when you scroll down and comes back at the top or when tapped. Laptop unchanged.
- beehiiv sign-up form (dark, stacked, orange "Join For Free") is wired into the dashboard's Market Mechanics card (form ID `6b5198f3-...` in `newsletterForm`). If an ad blocker stops it, the old box shows instead. ✅ Nov 29
- [x] Unzip **DG317-nov29-final.zip** (has everything from today - skip the earlier Nov 29 zips) → **Add file → Upload files** → drag in `index.html`, `app-mode.js`, `app-mode.css`, `OWNER_TODO.md`, the `data` folder and the `scripts` folder → **Commit changes**.
- [x] The workflow file has to be made by hand (the uploader skips `.github`): repo page → **Add file → Create new file** → name it exactly `.github/workflows/robot-doctor.yml` → paste in the `robot-doctor.yml` from the zip → **Commit changes**.
- [x] **Actions → robot-doctor → Run workflow** once → green ✅. Open the run → "Check freshness" step shows OK/STALE for every robot.
- What it does: every 3 hours it checks how fresh each robot's data is. If one fell behind, it re-runs that robot for you. You only get the 6pm ⚠️ heads-up if the retry didn't fix it.
- The daily heads-up no longer fires just because some series standings couldn't be read (those cards keep their last good info). That list shows in the Sunday report instead.
- [ ] **Later (ask Claude):** fix the series robot so it reads standings for the ~18 series it misses (NHRA, Formula E, Supercars, BTCC, DTM, Super GT, etc.). *Dec 7: the "slow down" part is fixed - after the next Sunday report, whatever is still listed is a real page/table problem to fix one by one.*
- Supercars schedule rows now link to **SuperView** (supercars.com/superview, the paid international stream).

### Nov 29 (afternoon) - race buttons, dashboard title, video robot alarm clock (about 15 min)
- [x] Unzip **DG317-nov29-race-alarm.zip** → upload `index.html`, `scripts/update_feeds.py`, `worker/go-live-worker.js` → **Commit**.
- [x] **update-videos.yml** (by hand - uploader skips `.github`): repo → `.github/workflows/update-videos.yml` → pencil ✏️ → select all → paste the `update-videos.yml` from the zip → **Commit**. (Gives the video robot its own line so other robots can't bump it.)
- [x] **(Probably done? tick if so)** **GitHub token** (the GO LIVE one): github.com → Settings → Developer settings → Fine-grained tokens → click it → **Edit** → Permissions → **Actions: Read and write** (keep Contents: Read and write) → **Update**.
- [x] **Cloudflare** → Workers → **dg317-golive** → Edit code → select all → paste ALL of `worker/go-live-worker.js` → **Deploy**. Then Settings → **Triggers / Trigger Events** → Add → **Cron Triggers** → `0,30 * * * *` → Add.
- [x] Check in an hour: Actions → **update-videos** should show runs every ~30 min ("workflow_dispatch").
- What changed: race buttons show the winner after a race (F1 now; others say FINISHED · RESULTS), live timing only while a race is actually on, the 3rd button says what's next. Dashboard title has no dark box. Markets box uses ETFs for the rows TradingView left blank. Fuel strip shows last week's prices.

### 🔑 Keys that expire (renew a week early)
| What | Where it lives | Expires | To renew |
|---|---|---|---|
| GitHub token (GO LIVE) | dg317-golive worker → `GITHUB_TOKEN` | Nov 28, 2027 | GitHub → Settings → Developer settings → Fine-grained tokens → regenerate (same settings: this repo only, Contents read/write) → paste into the worker secret → Deploy |
| Anthropic API key (AI answers) | dg317-ask worker → `ANTHROPIC_API_KEY` | ~Nov 2027 (check the date in platform.claude.com → API keys) | platform.claude.com → API keys → Create key (`dg317-ask`, Default workspace, 1 year) → paste into the worker secret (pencil ✏️ → replace) → Deploy → test a question → then delete the old key |

## ✅ NOV 28 UPGRADE (STEP 1) - App mode - DONE
Homepage stays exactly the same. What changes is what opens on top of it.
- [x] **Don't edit index.html on GitHub until this is uploaded** (the zip has the newest copy).
- [x] Back up first: repo page → green **Code** button → **Download ZIP**. Save it.
- [x] Unzip **DG317-nov28-step1-app-mode.zip**. Repo page → **Add file → Upload files** → drag in EVERYTHING inside it (the `scripts` folder too) → **Commit changes**. Files: `index.html`, `app-mode.js`, `app-mode.css`, `robots.txt`, `scripts/update_history.py`, `README.md`, `OWNER_TODO.md`.
- [x] Wait ~1 minute, then hard-refresh detailguy317.com (Ctrl+Shift+R / pull down on phone). Check:
  - Homepage looks the same as before.
  - Click **Stocks** → full window, controls on the left, **Heatmap** first. Tap a tile → details on the right. Only the stock ticker on top.
  - Click **CarStuff** in the tab bar → only the news ticker on top. **Racing** → the race ticker.
  - Click the **DG face** → back to the homepage; its label now says the last page (e.g. RACING). Click it again → that page reopens.
  - On Racing or Stocks, **Pop out ↗** → opens in a NEW TAB straight to that page.
  - Try the direct links: `detailguy317.com/#stocks`, `#racing`, `#carstuff`, `#dashboard` (use these in social posts).
- Stock cards now show the market robot's price + move (updated every ~10 min in market hours, may be delayed) instead of the TradingView mini-widget - that's what fixes GM's "Specified symbol does not exist". The **Chart** button is still the live TradingView chart.
- History wording: the site and the history robot now say **"passed away"** - never "died".
- robots.txt no longer lists admin.html (that line pointed people right at it). admin.html already tells Google not to list it.

## ✅ NOV 28 UPGRADE (STEP 2) - Question tracker - DONE (AI answers on since Nov 28)
Do STEP 1 below first and make sure the site looks right. Then:
### T. Upload + set up the Ask worker
- [x] Unzip **DG317-nov28-step2-questions.zip**. Repo page → **Add file → Upload files** → drag in EVERYTHING inside it (folders too) → **Commit changes**.
- [x] **Make the database (free):** dash.cloudflare.com → left menu **Storage & Databases → D1** → **Create database** → name it `dg317-questions` → Create. (You don't type anything into it - the worker builds its own tables on the first question.)
- [x] **Make the worker:** **Workers & Pages → Create → Worker** → name it `dg317-ask` → Deploy → **Edit code** → delete what's there → paste ALL of `worker/ask-dg317-worker.js` → **Deploy**.
- [x] **Connect the database:** the worker → **Settings → Bindings → Add → D1 database** → Variable name `DB` (capital letters) → pick `dg317-questions` → Save/Deploy.
- [x] **Password:** the worker → **Settings → Variables and Secrets → Add** → type **Secret** → `ADMIN_PASSWORD` = the SAME password as GO LIVE → Deploy. (5 wrong tries locks it for 15 minutes.)
- [x] **AI answers:** Max plan API credits linked to Console org `dg317` ($100/month, no card on file). API key `dg317-ask` (Default workspace, expires ~Nov 2027) saved as the **Secret** `ANTHROPIC_API_KEY` on the dg317-ask worker. ✅ Nov 28
- [x] Copy the worker's URL (like `https://dg317-ask.yourname.workers.dev`). On GitHub open **index.html** → pencil → find `aiEndpoint: ""` → paste the URL between the quotes → **Commit**.
- [x] Open `detailguy317.com/admin.html` → **❓ Question Trends settings** → paste the same URL → **Save**.
- [x] Test: on the site ask "P0420 2014 F-150" → you should see the vehicle boxes fill in. Then in admin.html → **Load trends** → your question shows up.
- Later (optional): add a plain-text variable `WEB_SEARCH` = `on` on the worker so DG317 can look things up on the web for tougher questions. It costs more (web search is $10 per 1,000 searches, so roughly 1-3¢ per question instead of a fraction of a cent) and shows "Sources" under the answer.
- What's saved: the question (emails, phone numbers and VINs blanked out), year/make/model/engine, codes, type, whether DG317 answered, and 👍/👎. **Never** IP, name, email or location. Questions stay in admin.html - they're never posted to the public Garage Report.
- **My Garage:** visitors can tick "Remember as My Garage" in the Ask window. It's saved only in THEIR browser - nothing is kept on our end.

---

## 🆕 NOV 26 - New homepage + DG317 Dashboard (about 20 min)

### Q. Upload the homepage + Dashboard (10 min)
- [x] Unzip **DG317-dashboard-build.zip**. On GitHub: **Add file → Upload files** → drag in everything EXCEPT the `.github` folder → **Commit changes**.
  (Files: index.html, OWNER_TODO.md, dg317-face.png, dg317-face-left.png, dg317-face-lens.png, data/dashboard.js, data/events.js, data/sales.js, data/mm-cover.jpg, scripts/update_dashboard.py)
- [x] Workflow file (the uploader skips the .github folder): open `.github/workflows/update-feeds.yml` on GitHub → pencil ✏️ → select all → paste the one from the zip → **Commit changes**.
- [x] **Actions → update-feeds → Run workflow** once. In a minute or two the Dashboard's gas, diesel, crude and newest issue fill in.

### R. Make the email box sign people up automatically (5 min)
- [x] beehiiv → **Grow → Subscribe forms → New** → pick **Embedded**. Keep it to just the email box + button (no title). Colors: background black/transparent, button #FF6600. **Publish**.
- [x] Click **Get embed code**. Copy only the web address inside `src="...."` (it starts with https://).
- [x] GitHub → index.html → pencil ✏️ → find `newsletterForm: ""` → paste it between the quotes → **Commit changes**. Until then the box opens your sign-up page with their email filled in.

### S. Little extras (optional, any time)
- [x] **Follow DG317 buttons:** in index.html find `socials:` and paste your YouTube and X links (DG317 accounts only). Blank ones show as grey "soon".
- [x] **Sharper gas/diesel numbers:** free key at eia.gov/opendata/register.php → GitHub **Settings → Secrets and variables → Actions → New repository secret** → name `EIA_API_KEY`, paste the key. (Without it the robot reads EIA's public feed, which can run a week or more behind - the Dashboard shows "week of" so you can tell.)
- [x] **EV charger finder:** works now on the shared DEMO_KEY. If it gets busy, get a free key at developer.nrel.gov/signup and paste it into `nrelKey:` in index.html.
- [x] **Quarterly:** after automakers report (early Jan/Apr/Jul/Oct), update the units in `data/sales.js` → `share:` (the pie works out the %). **When new dates come out:** add them in `data/events.js` (old ones drop off by themselves).

---

## 🆕 NOV 25 UPGRADE - Race Center + CarStuff + GO LIVE (about 30 min, + 15 min for GO LIVE)

### O. Upload the new files (10 min)
- [x] Back up first: repo page → green **Code** button → **Download ZIP**. Save it.
- [x] Unzip **DG317-nov25-upgrade.zip**. On the repo page: **Add file → Upload files** → drag in EVERYTHING inside it (folders too) → **Commit changes**. It only replaces the files listed in it - nothing else gets touched.
  - Turn on "show hidden files" first so the `.github` folder comes along.
- [x] Actions → **update-feeds** → **Run workflow** → green ✅. This fills the new Top Stories, the maker/topic bubbles and starts the 7-day history.
  - Open its log: `skip ...` lines are news sites that blocked the robot that run. That's normal - the bubbles still fill from Google News.
- [x] Actions → **update-series** → **Run workflow** → green ✅. This fills the race schedule and the race buttons.
- [x] Actions → **update-videos** → **Run workflow** → green ✅. This builds the Replay Theater list and looks up the new channels. In its log, any **MISS @handle** line = that channel handle doesn't exist. Fix it in admin.html → "Channels the robot watches".
- [x] Hard-refresh detailguy317.com (Ctrl+Shift+R / pull down on phone). Open **🏁 Racing** and **🚗 CarStuff** and tap around.

### P. Turn on GO LIVE - ✅ DONE Nov 28 (GitHub token expires Nov 28, 2027 - make a new one a week before and update GITHUB_TOKEN on the dg317-golive worker)
- [x] github.com → your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
  - Name: `dg317-golive` · Expiration: 1 year · Repository access: **Only select repositories → detailguy317.github.io**
  - Permissions → Repository permissions → **Contents: Read and write** → Generate → copy the token (starts with `github_pat_`).
- [x] dash.cloudflare.com → **Workers & Pages → Create → Worker** → name it `dg317-golive` → Deploy → **Edit code** → paste ALL of `worker/go-live-worker.js` → Deploy.
- [x] Worker → **Settings → Variables and Secrets → Add**, type **Secret**, two times:
  - `GITHUB_TOKEN` = the token you just copied
  - `ADMIN_PASSWORD` = a long password you make up (write it down)
  - Deploy.
- [x] Copy the worker's URL (like `https://dg317-golive.yourname.workers.dev`).
- [x] Open `detailguy317.com/admin.html` → **⚙️ GO LIVE settings** → paste the URL + your password → **Save**. Do this once on your computer and once on your phone. The badge turns green: **GO LIVE ready**.
- [x] Test it: Feature any video → **GO LIVE** → "✅ Saved to GitHub". Refresh the site in a minute. It's in the big player.
- Safety: the helper can ONLY change `data/live-content.js`, only from your website, and only with your password. If the token ever leaks, delete it on GitHub and make a new one.

### How to feature a video (after the upload)
1. Open `detailguy317.com/admin.html` (bookmark it on your phone).
2. **Drag** a YouTube link into the orange box (or paste it). Green check = plays on our site. Red = YouTube-only, so it shows as a "Watch on YouTube" card.
3. Pick **Big player until** (it finishes / a time / you take it down) and **keep it as a card** (rest of today / 3 days / a week / no).
4. **⭐ Feature now** (or **➕ Add to queue**) → **GO LIVE**. No GO LIVE yet? **Copy for GitHub** → GitHub → `data/live-content.js` → pencil → Ctrl+A → paste → Commit.
- Everything you feature lands in **📚 My Library** for good. **Feature again** any time, even months later. **🎬 Replay favorite** adds it to the Replay Theater.
- Your own clips: upload them to the DG317 YouTube channel (Public or Unlisted) first, then use that link. GitHub can't host or stream video.

---

## 🚀 TONIGHT - go live (about 1-1.5 hours)

### A. Stay anonymous (15 min) - do these first
- [x] Make one new email used ONLY for DG317 (Proton Mail or Gmail). Every signup below uses it.
- [x] GitHub → Settings → Emails → turn ON "Keep my email addresses private" and "Block command line pushes that expose my email".
- [x] GitHub → your Profile → no real name, town or employer in Name / Bio / Location.

### B. Put the new site up (30 min)
- [x] Back up the current site: repo page → green **Code** button → **Download ZIP**. Save it.
- [x] Unzip DG317-site-v2.zip. On the repo page: **Add file → Upload files** → drag in EVERYTHING (folders too) → **Commit changes**. Keep your `webback.jpg`, `moonimage.png` and `CNAME` (if you have one) - don't delete anything that isn't being replaced.
  - Tip: the `.github` folder is hidden on Mac/Windows. Turn on "show hidden files" before dragging, or the robots won't come along.
- [x] Settings → Actions → General → **Workflow permissions → Read and write** → Save.
- [x] Actions tab → if it asks, click **"I understand my workflows, go ahead and enable them."**
- [x] Actions → run each one: **update-feeds**, **update-series**, **update-marketcaps**, **garage-report** (select it → **Run workflow**). Wait for green ✅. (update-videos waits for the YouTube key below.)
- [x] Open detailguy317.com on your phone AND computer. Check the footer's **Privacy & disclaimer** link opens. Hard-refresh (Ctrl+Shift+R / pull down on phone). Tap every bubble once.

### C. See who's visiting - free analytics (10 min)
- [x] dash.cloudflare.com → sign up with the DG317 email (free plan).
- [x] Left menu: **Analytics & Logs → Web Analytics → Add a site** → type detailguy317.com → choose the **JavaScript snippet** option (no DNS change needed).
- [x] Copy just the **token** from the snippet (the long code after `"token": "`) → paste it into `cfAnalyticsToken: ""` in index.html (edit on GitHub with the pencil) → Commit.
- [x] Visitors, top pages, countries and phone vs computer show up in Cloudflare within a few minutes. No cookie banner needed.

### D. Get the Garage Report email (5 min)
- [x] Repo page → **Watch → All Activity**.
- [x] GitHub → Settings → Notifications → default email = your DG317 (Proton) email. (Done - custom routing not needed.)
- [x] After garage-report runs: **Issues** tab → open "📌 DG317 Garage Report" → right side **Pin issue**. Bookmark it on your phone.

**🎉 That's live.** Everything below makes it better, but the site works without it.

---

## 📅 THIS WEEK

### E. Turn on the money - Ko-fi does all of it on the free plan (30 min)
- [x] Ko-fi account made (DG317 Garage, Proton email, tips + memberships + shop turned on).
- [x] **Finish Stripe (started Nov 21 - saved, just pick up where you left off).** Gather first (packed-up desktop PC): **LLC EIN**, **registered agent / SOS business address** (check the agent allows it as a business address - if not, get a PO Box or virtual mailbox), and a business phone (used a free **Google Voice** number - Telnyx was never fully set up).
  - Business details: M.O.D.S. LLC (single-member LLC) · EIN · DBA DetailGuy317 · business address
  - Public details: statement descriptor `DETAILGUY317` · shortened `DG317` · support phone = **Google Voice number** (NOT personal cell) · support address = business address (NOT home)
  - Add bank (LLC business account if you have one) → Review and submit
  - If ID check fails because of the recent move: upload a driver's license photo / recent bill
  - Back in Ko-fi → Settings → Payment → Stripe should say **Connected**
- [x] Ko-fi Settings → Payment: confirm location (US) · tip mode Coffee ($3) or Simple (min $2) · wording **Tip** · thank-you message
- [x] ko-fi.com → sign up with the DG317 email → page name **DG317 Garage** → connect **Stripe** and/or **PayPal** (Settings → Payments). Payment apps need your real name for taxes, which is normal and private. Set every PUBLIC name to "DG317 Garage".
- [x] **PICK UP HERE (Nov 22):** Shop setup page is filled out. Finish adding the 4 products - each needs: name, description, **price** (watch it - it defaults to $0), Pay what you want ON, the PDF, the **cover image** (Claude made 4: DG317-cover-*.png - download to your computer first, then click the Preview images box and pick the file), the rights checkbox → Save and publish. Descriptions are in the chat (matched to what's in each PDF).
- [x] Members get guides free: Shop → **Discounts** → make a **100% off** code for all 4 products → put the code in the Garage Member **welcome message** (Memberships → Edit tier).
- [x] **Shop → Add product** (Digital) for each paid guide. The PDFs are in your separate `premium` folder, NOT the website:
  - Voice Start Guide - **$1.99** minimum, turn ON **Pay what you want**
  - DIY Diagnostics Toolkit - **$1.99**, Pay what you want
  - AGM Battery & Sensor Guide - **$1.99**, Pay what you want
  - Bundle (all 3 in one zip) - **$2.99**, Pay what you want
- [x] **Memberships → Garage Member, $4.20/month.** Benefit: ALL guides included - post the 3 guides as members-only posts, and add each new guide there too. (Single guides stay $1.99 each in the Shop.)
- [x] Later: edit the Garage Member **benefits** from the generic labels to custom text (remove each with ×, then + Add benefit → type in the top box):
  - All DG317 guides included: Voice Start, DIY Diagnostics, AGM Battery & Sensor
  - Every new guide free for members as it's released
  - Members-only how-tos & Market Mechanics extras
- [x] Later (optional): add a 2:1 tier image / banner for Garage Member (ask Claude to make one).
- [x] Copy each Ko-fi link into index.html (DG_CONFIG): the guides' `link:""`, the Garage Member `link:""`, and your Ko-fi page URL in `support` (the ☕ button). Commit. The "Coming soon" buttons switch on by themselves.
- [x] **Special codes for people you like:** Ko-fi → Shop → ••• on a product → **Create a discount**. 100% off = a free download. You can make one per person.
- [ ] Optional: PayPal business account → ask PayPal for **micropayments pricing** (cheaper on $1-3 sales).

### F. YouTube key - turns on the live race-video robot (15 min)
- [x] console.cloud.google.com (DG317 Google account) → New project "DG317" → APIs & Services → Library → **YouTube Data API v3** → Enable → Credentials → **Create API key** → Restrict key → YouTube Data API v3.
- [x] GitHub repo → Settings → Secrets and variables → Actions → **New repository secret** → name `YOUTUBE_API_KEY` → paste.
- [x] Actions → **update-videos** → Run workflow → green ✅ (the robot has been posting race videos since Nov 25). From now on it checks for live racing every 30 minutes.
- [x] Also paste the key once into yoursite/admin.html (it stays only in that browser) so you can hand-pick videos.

### G. ~~AI answers~~ → now part of **step T** (top of this list). Skip G - step T sets up the AI answers AND the question tracker in one go.

### H. Form for later (5 min - only needed when you switch `askMode`)
- [ ] formspree.io (DG317 email) → New form → copy the ID → paste into `formspreeId` in index.html. Not used while `askMode: "bot"`.

### I. Get found (spread over the week)
- [x] **Google Search Console** (search.google.com/search-console) → Add property → URL prefix `https://detailguy317.com` → verify with **HTML file** (download it, upload it to the repo) → Sitemaps → submit `sitemap.xml`.
- [x] **Bing Webmaster Tools** → "Import from Google Search Console".
- [ ] Claim **DG317 / DetailGuy317** everywhere, even if you don't post yet: YouTube, TikTok, Instagram, Facebook Page, X, Threads, Bluesky, Reddit, Pinterest, Rumble, Twitch. Paste each link into `socials` in index.html - blank ones stay hidden.
- [ ] Put the site link in the bio of every one of those, plus your beehiiv newsletter footer.
- [x] Before posting any photo: no plates, shop signs, uniforms or street signs; phone camera location OFF.

---

### J. Keep a copy of NHTSA recall data (5 min, whenever you can - nightly is great, weekly is fine)
NHTSA updates its recall file every day. Keeping copies builds the data for the future DG317 Recall Center.
- [ ] Download the recalls file (2010 and newer, about 14 MB): https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip
- [ ] Save it in one folder (like `DG317 Recalls`) and rename it with the date, e.g. `recalls-2026-11-19.zip`. Keep the newest 4-5 and delete older ones - each new file already contains everything.
- [ ] Also bookmark the free lookups the Recall Center will use:
  - By year/make/model: `https://api.nhtsa.gov/recalls/recallsByVehicle?make=ford&model=f-150&modelYear=2016`
  - By recall (campaign) number: `https://api.nhtsa.gov/recalls/campaignNumber?campaignNumber=12V176000`
- [ ] Tip: when we build the Recall Center, a robot can download this file for you every night automatically - then this step goes away.

### N. Race videos - the robot does it, you can take over any time
- The **Race Center** picks the big player by itself: your Feature This pick > real live races > races starting soon > 24/7 channels > newest. When nothing is live it flips to **🎬 REPLAY THEATER** (the most-watched replays + your favorites, playing one after another), and it flips back by itself when a race goes live.
- [x] **Feature a race:** see "How to feature a video" above (admin.html → Feature This → GO LIVE).
- [x] **A channel you always want covered:** admin.html → "Channels the robot watches" → add its @handle → GO LIVE / Copy. The robot checks it every 30 minutes.
- Heads-up: a video only plays on the site if its channel allows sharing (F1's doesn't - those show as "Watch on YouTube" cards). Only use official/licensed channels - no "free stream" sites (copyright takedowns, malware ads, and affiliates/Ko-fi ban them).
- **This Weekend & Coming Up list + race buttons fill themselves.** The schedule robot (runs with update-series every few hours) pulls F1 and NASCAR with exact times, plus IndyCar, IMSA, WEC, MotoGP, WSBK, WRC, Formula E, NHRA, Supercross, Pro Motocross, Supercars, BTCC, DTM, Super GT, F2, Indy NXT, GT World Challenge America and Dakar dates from their Wikipedia calendars (this year + next year, so the off-season shows next season's openers). Past races drop off by themselves. Leave the buttons and weekend list in admin.html blank. Only add a row for a race the robot misses (put the date in the Day box, like `Sat 11/28`, so it hides itself after).
- [x] After the upload: Actions → **update-series** → Run workflow → open the log. `ok supercars: N dates` = working. `miss ...` = that series' Wikipedia page had no calendar table yet (normal for some), so it's skipped.
- Standings panel: shows the latest standings for the series in the big player (refreshed every few hours by the series robot) plus official timing/standings links. True lap-by-lap timing inside the page isn't available free from F1/NASCAR/IMSA/WEC.

---

## 🔜 LATER - when it's earning or getting traffic

### K. Affiliates (apply after the site's been live 1-2 weeks - they look at it first)
- [ ] FlexOffers → **ALLDATAdiy** (8%)
- [ ] TradingView → Partner Program
- [ ] impact.com (one account) → **Summit Racing**, **JEGS**, **Allstate**
- [ ] CJ Affiliate (one account) → **Insurify**, **Liberty Mutual**, **Auto Barn**
- [ ] Lemonade → lemonade.com/partners
- [ ] Amazon Associates LAST (AGM chargers, maintainers, scan tools tie right into the guides). Heads-up: 3 sales in the first 180 days or they close the account.
- [ ] As each one approves: paste the link into `affiliates` (parts/tools) or `insurance` (quotes). Keep the "may earn a commission" lines.

### L. Switches you can flip any time (all in index.html → DG_CONFIG)
| Setting | What it does |
|---|---|
| `freeMode: true / false` | true = no prices anywhere. If you flip it on, ALSO put the 3 paid PDFs back in `guides/` so the free download buttons work. |
| `askMode: "bot"` | DG317 answers, nothing lands on you (launch setting) |
| `askMode: "stumper"` | Adds the optional "Stump the Master Tech" box - you pick a few for the newsletter when YOU want |
| `askMode: "personal"` | People expect a reply from you |
| `soon: true` on a tier | Shows it as "Coming soon". Delete `soon:true` and add price + link to turn one on (Stump, Quote 2nd Opinion, Remote Diag) |

### M. Bigger upgrades when money allows
- [ ] **DG317 Recall Center** (ask Claude to build it): a button for each U.S. builder (Ford/Lincoln, GM brands, Stellantis brands, Tesla, plus imports) → look up open recalls by year/make/model, by VIN, or by recall number - NHTSA's numbers AND the carmaker's own recall numbers - with links to each maker's official recall lookup. A nightly robot keeps the data fresh.
- [ ] ALLDATA / repair-data API for DG317 (ask Claude to wire it into the worker).
- [ ] beehiiv paid plan + Ad Network once the newsletter list is in the thousands.
- [ ] Stump the Master Tech → Quote 2nd Opinion → Remote Diag, one at a time, when you have the hours.

---

## 🔁 YOUR NORMAL WEEK (30-60 min - the Garage Report reminds you)
- When you can: grab the NHTSA recall file (section J).
- Sunday: read the Garage Report. Fix anything ⚠️, do the next 1-2 unchecked items.
- Glance at Cloudflare analytics (visitors) and Ko-fi (sales, members, messages).
- Race weekends: leave videos on auto, or hand-pick in admin.html (2 minutes).
- Once a month: ask Claude to "refresh the DG317 sales race board, celeb notes, car show dates and series status lines". Dead links are checked automatically every Sunday.
- Once a month: open `data/deals.js` links (CarStuff → Deals) and make sure they still go to each automaker's offers page; change `checked:` to the date.
