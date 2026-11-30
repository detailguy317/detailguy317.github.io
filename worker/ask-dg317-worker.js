/* DG317 ASK WORKER v2 (Nov 28, 2026) - answers + anonymous question tracker.
   One free Cloudflare Worker does three jobs:
     1. POST /ask    - writes DG317's AI answer using the question + year/make/model (if ANTHROPIC_API_KEY is set)
     2. (same call)  - saves the question ANONYMOUSLY in a free Cloudflare D1 database (if the DB binding is set)
     3. POST /trends - your Question Trends page in admin.html + the Sunday Garage Report (needs your password)
   What gets saved: date, the question (emails, phone numbers and VINs are blanked out first), year/make/model/engine,
   any trouble codes, the type of question, whether DG317 answered it, and the visitor's 👍/👎.
   What NEVER gets saved: IP address, name, email, location, cookies or anything else about the person.

   SETUP (OWNER_TODO step T):
     Secrets:  ANTHROPIC_API_KEY (optional - without it the tracker still works, just no AI answer)
               ADMIN_PASSWORD    (use the same one as GO LIVE)
     Binding:  D1 database, variable name DB (the tables make themselves on the first question)
     Optional: plain-text variable WEB_SEARCH = on  -> DG317 can look things up on the web (max 2 searches per
               question). Costs more: web search is $10 per 1,000 searches on top of the normal AI cost, so roughly
               1-3 cents per question instead of a fraction of a cent. Leave it off until you want it.
   Cost without web search: Claude Haiku, about 30 cents per 1,000 questions. Paid from the $100/month API credits
   that come with the Max plan (Console org "dg317"). No card on file = it can never charge; if credits ever run out,
   answers fall back to the basic links until next month. API key expires ~Nov 2027 - see OWNER_TODO. */

const ALLOWED = ["https://detailguy317.com", "https://www.detailguy317.com", "https://detailguy317.github.io"];
const MODEL = "claude-haiku-5-5";
const SYSTEM = `You are DG317, the shop assistant for the DETAILGUY317 Garage website, answering for an ASE Master
Technician with 25+ years of dealer and OEM experience. Answer like a sharp, friendly master tech:
short, practical, in plain English. Use the vehicle (year/make/model/engine) when it's given - known
patterns, common failures and recalls for that exact vehicle matter most. Give likely causes in order of
probability, what to check first, and rough DIY difficulty. Flag safety issues clearly (brakes, steering,
fuel leaks, overheating, flashing check-engine light) and tell them to stop driving when appropriate.
Never invent part numbers, TSB numbers or torque specs - if you found one on the web, say where it came from.
If the answer depends on info you don't have, say what's needed. Keep it under 200 words. If it truly needs
hands-on diagnosis, say so and suggest a trusted local shop (or the dealer for recalls, software updates and
key programming). Never promise a personal reply. Never ask for personal information.

Some visitors are teens and high school shop students. Keep every answer clean, respectful and safety-first:
- Before any under-car work, mention wheel chocks and jack stands (never work under a car on just a jack).
- Mention disconnecting the battery for electrical work, and letting the engine cool before touching cooling
  or exhaust parts.
- For dangerous jobs (airbags/SRS, fuel lines and tanks, hybrid/EV high-voltage parts, A/C refrigerant,
  coil spring compressors, tire mounting and bead seating) explain the idea, but say it should be done with
  an instructor, a parent or a pro, not alone.
- Never help remove or defeat emissions equipment (catalytic converters, DPF/EGR deletes, defeat tunes),
  disable safety systems, get around anti-theft or immobilizers without proof of ownership, or do anything
  illegal. Briefly say you can't help with that and offer a legal alternative.
- Stay on cars, trucks and motorsports. If someone asks about something else, politely steer back to vehicles.
- If someone seems to be in danger or shares something personal or upsetting, don't pry; tell them to talk to
  a trusted adult, and for emergencies call 911.`;

let ready = false;
async function setup(db) {
  if (ready || !db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS q (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, q TEXT, year TEXT, make TEXT,
      model TEXT, engine TEXT, codes TEXT, kind TEXT, quick INTEGER, ai INTEGER, searched INTEGER DEFAULT 0, rating INTEGER DEFAULT 0)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS q_ts ON q(ts)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS fails (ts INTEGER)`)
  ]);
  ready = true;
}
const clip = (s, n) => String(s == null ? "" : s).trim().slice(0, n);
function scrub(t) {                                    // blank out anything that could point to a person
  return clip(t, 1200)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\b[A-HJ-NPR-Z0-9]{17}\b/gi, "[VIN]")
    .replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g, "[phone]");
}
function kindOf(q, codes) {
  if (codes.length) return "code";
  if (/\b(oil change|maintenance|service interval|tire rotation|spark plugs?|coolant flush|fluid|filter|tune.?up|reset|how often|battery (replace|swap|install)|registration|program|key fob)\b/i.test(q)) return "maintenance";
  if (/\b(recall|tsb|bulletin|warranty)\b/i.test(q)) return "recall/warranty";
  if (/\b(price|cost|quote|worth|charge|estimate)\b/i.test(q)) return "cost/quote";
  return "symptom";
}
function json(obj, status, cors) { return new Response(JSON.stringify(obj), { status: status || 200, headers: Object.assign({ "content-type": "application/json" }, cors) }); }
function same(a, b) {                                  // password check that takes the same time either way
  a = String(a || ""); b = String(b || ""); let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0 && b.length > 0;
}

async function askAI(env, q, v, codes) {
  if (!env.ANTHROPIC_API_KEY) { console.log("AI skipped: no ANTHROPIC_API_KEY secret on this worker"); return { answer: null, sources: [], searched: 0 }; }
  const veh = [v.year, v.make, v.model, v.engine].filter(Boolean).join(" ");
  const content = `${veh ? "Vehicle: " + veh + "\n" : "Vehicle: not given\n"}${codes.length ? "Trouble codes: " + codes.join(", ") + "\n" : ""}Question: ${q}`;
  const search = String(env.WEB_SEARCH || "").toLowerCase() === "on";
  const call = async (withSearch) => {
    const body = { model: MODEL, max_tokens: withSearch ? 2000 : 1500, system: SYSTEM, messages: [{ role: "user", content }] };   // roomy: newer models may think before writing (answers are still kept short by the instructions)
    if (withSearch) body.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 2, user_location: { type: "approximate", country: "US" } }];
    return fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify(body)
    });
  };
  let r = await call(search), used = search;
  if (!r.ok && search) { r = await call(false); used = false; }   // web search not available -> answer without it
  if (!r.ok) {                                          // write Anthropic's reason to the log (Cloudflare -> dg317-ask -> Logs), never the key
    let why = ""; try { const e = await r.json(); why = ((e.error || {}).type || "") + ": " + ((e.error || {}).message || ""); } catch (x) {}
    console.log("AI call failed", r.status, why.slice(0, 300));
    return { answer: null, sources: [], searched: 0, error: r.status + " " + why.slice(0, 160) };
  }
  const j = await r.json(), blocks = j.content || [];
  let lastTool = -1; blocks.forEach((b, i) => { if (b.type === "web_search_tool_result") lastTool = i; });
  const textBlocks = blocks.slice(lastTool + 1).filter(b => b.type === "text");
  const answer = textBlocks.map(b => b.text || "").join("").trim();
  const seen = new Set(), sources = [];
  textBlocks.forEach(b => (b.citations || []).forEach(c => { if (c.url && !seen.has(c.url) && sources.length < 4) { seen.add(c.url); sources.push({ title: clip(c.title || c.url, 90), url: c.url }); } }));
  const searched = blocks.filter(b => b.type === "server_tool_use").length;
  if (!answer) console.log("AI reply had no text - stop:", j.stop_reason, "| blocks:", blocks.map(b => b.type).join(",") || "none", "| model:", j.model || MODEL);
  return { answer: answer || null, sources, searched: used ? searched : 0, error: answer ? undefined : "empty reply (" + (j.stop_reason || "?") + ")" };
}

async function trends(env, days) {
  const db = env.DB; if (!db) return { error: "No database connected yet (OWNER_TODO step T)." };
  await setup(db);
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const rows = (await db.prepare(`SELECT id, ts, q, year, make, model, engine, codes, kind, quick, ai, searched, rating FROM q WHERE ts >= ? ORDER BY id DESC LIMIT 5000`).bind(since).all()).results || [];
  const count = (key) => { const m = {}; rows.forEach(r => { const k = key(r); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, n]) => ({ k, n })); };
  const codeCount = {}; rows.forEach(r => String(r.codes || "").split(",").filter(Boolean).forEach(c => codeCount[c] = (codeCount[c] || 0) + 1));
  const struggled = rows.filter(r => r.rating < 0 || (!r.quick && !r.ai)).slice(0, 40);
  return {
    days, total: rows.length,
    aiAnswered: rows.filter(r => r.ai).length, quickMatched: rows.filter(r => r.quick).length,
    thumbsUp: rows.filter(r => r.rating > 0).length, thumbsDown: rows.filter(r => r.rating < 0).length,
    makes: count(r => r.make), vehicles: count(r => [r.year, r.make, r.model].filter(Boolean).join(" ")),
    kinds: count(r => r.kind), codes: Object.entries(codeCount).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, n]) => ({ k, n })),
    struggled, rows: rows.slice(0, 1000)
  };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname.replace(/\/+$/, "") || "/";
    const origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
                   "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return json({ error: "POST only" }, 405, cors);
    let body = {}; try { body = await req.json(); } catch (e) {}

    /* ---- your Question Trends (admin.html + Sunday report) ---- */
    if (path === "/trends") {
      if (!env.ADMIN_PASSWORD) return json({ error: "ADMIN_PASSWORD secret not set on this worker." }, 500, cors);
      const db = env.DB;
      if (db) {
        await setup(db);
        const recent = await db.prepare("SELECT COUNT(*) AS n FROM fails WHERE ts > ?").bind(Date.now() - 15 * 6e4).first();
        if (recent && recent.n >= 5) return json({ error: "Too many wrong passwords - locked for 15 minutes." }, 429, cors);
      }
      await new Promise(r => setTimeout(r, 300));
      if (!same(body.password, env.ADMIN_PASSWORD)) {
        if (db) await db.batch([db.prepare("INSERT INTO fails (ts) VALUES (?)").bind(Date.now()), db.prepare("DELETE FROM fails WHERE ts < ?").bind(Date.now() - 864e5)]);
        return json({ error: "Wrong password." }, 401, cors);
      }
      const days = Math.max(1, Math.min(3650, parseInt(body.days, 10) || 7));
      return json(await trends(env, days), 200, cors);
    }

    /* everything below is only for the website itself */
    if (!ALLOWED.includes(origin)) return json({ error: "no" }, 403, cors);

    /* ---- 👍 / 👎 on an answer ---- */
    if (path === "/rate") {
      const id = parseInt(body.id, 10), v = body.up === true ? 1 : body.up === false ? -1 : 0;
      if (env.DB && id > 0 && v) { await setup(env.DB); await env.DB.prepare("UPDATE q SET rating = ? WHERE id = ? AND ts > ?").bind(v, id, new Date(Date.now() - 864e5).toISOString()).run(); }
      return json({ ok: true }, 200, cors);
    }

    /* ---- a question ---- */
    const q = scrub(body.question);
    if (q.length < 3) return json({ answer: "Ask me something about your car!" }, 200, cors);
    const v0 = body.vehicle || {};
    const v = { year: clip(String(v0.year || "").replace(/[^0-9]/g, ""), 4), make: clip(v0.make, 30), model: clip(v0.model, 40), engine: clip(v0.engine, 30) };
    const codes = [...new Set((q.toUpperCase().match(/\b[PBCU][0-3][0-9A-F]{3}\b/g) || []).concat((body.codes || []).map(c => String(c).toUpperCase()).filter(c => /^[PBCU][0-3][0-9A-F]{3}$/.test(c))))].slice(0, 8);
    let res = { answer: null, sources: [], searched: 0 };
    try { res = await askAI(env, q, v, codes); } catch (e) { console.log("AI call crashed", String(e).slice(0, 300)); res = { answer: null, error: "crash " + String(e).slice(0, 120) }; }
    let id = null;
    if (env.DB) {
      try {
        await setup(env.DB);
        const r = await env.DB.prepare(`INSERT INTO q (ts, q, year, make, model, engine, codes, kind, quick, ai, searched) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
          .bind(new Date().toISOString(), q, v.year, v.make, v.model, v.engine, codes.join(","), kindOf(q, codes), body.quick ? 1 : 0, res.answer ? 1 : 0, res.searched || 0).run();
        id = (r.meta && r.meta.last_row_id) || null;
      } catch (e) {}
    }
    if (!res.answer) console.log("no AI answer for this question:", res.error || "no key / no reply");
    return json({ answer: res.answer, sources: res.sources, id, aiError: res.answer ? undefined : (res.error || "no key") }, 200, cors);
  }
};
