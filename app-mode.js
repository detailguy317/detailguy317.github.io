/* =====================================================================
   DG317 APP MODE (added 2026-11-28) - see app-mode.css
   - Dashboard / Racing / CarStuff / Stocks open full-window with a tab bar
   - side menus hold the controls; the right ticker shows for each page
   - the DG face closes any page, and on the homepage reopens the LAST page
   - Pop out (Racing + Stocks) opens that page in a NEW TAB, straight to it
   - direct links: detailguy317.com/#dashboard  #racing  #carstuff  #stocks
   - Stocks gets a heatmap (size = company size, color = today's move)
   Nothing here stores anything about visitors except the last page they
   had open, kept only in their own browser.
   ===================================================================== */
(function(){
  'use strict';
  const SECS = {
    dash:  {name:'Dashboard', hash:'dashboard', label:'DASHBOARD'},
    race:  {name:'Racing',    hash:'racing',    label:'RACING'},
    car:   {name:'CarStuff',  hash:'carstuff',  label:'CARSTUFF'},
    stock: {name:'Stocks',    hash:'stocks',    label:'STOCKS'}
  };
  const BY_HASH = {dashboard:'dash', racing:'race', carstuff:'car', stocks:'stock'};
  const $ = id => document.getElementById(id);
  const H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let cur = null, syncing = false;
  /* the last page is remembered for TODAY only: the first visit of each day the DG face says DASHBOARD again
     (same daily reset as the lightning intro) - added 2026-12-16 */
  const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let last = (() => { try { return localStorage.getItem('dgLastDay') === dayKey() ? (localStorage.getItem('dgLastPage') || 'dash') : 'dash'; } catch(e) { return 'dash'; } })();
  if (!SECS[last]) last = 'dash';

  /* ---------- which page is open right now ---------- */
  function openNow(){
    const sm = $('dgStockModal');
    if (sm && sm.style.display === 'flex') return 'stock';
    if ($('racingModal') && $('racingModal').classList.contains('show')) return 'race';
    if ($('autoInfoModal') && $('autoInfoModal').classList.contains('show')) return 'car';
    if (document.body.classList.contains('dashOpen')) return 'dash';
    return null;
  }
  function closeSec(s){
    if (s === 'stock' && typeof closeDGStockModal === 'function') closeDGStockModal();
    if (s === 'race' && typeof closeModal === 'function') closeModal('racingModal');
    if (s === 'car' && typeof closeModal === 'function') closeModal('autoInfoModal');
    if (s === 'dash' && typeof toggleDash === 'function') toggleDash(false);
  }
  function openSec(s){
    if (s === 'stock' && typeof openDGStockModal === 'function') openDGStockModal();
    if (s === 'race' && typeof openModal === 'function') openModal('racingModal');
    if (s === 'car' && typeof openModal === 'function') openModal('autoInfoModal');
    if (s === 'dash' && typeof toggleDash === 'function') toggleDash(true);
  }

  /* ---------- go to a page (tab bar, DG face, links) ---------- */
  window.appGo = function(s){
    if (s === 'home'){ Object.keys(SECS).forEach(k => { if (k !== 'dash' || document.body.classList.contains('dashOpen')) closeSec(k); }); sync(); return; }
    if (!SECS[s]) return;
    Object.keys(SECS).forEach(k => { if (k !== s) closeSec(k); });
    if (openNow() !== s) openSec(s);
    sync();
  };
  window.appFace = function(){ if (openNow()) appGo('home'); else appGo(last); };
  window.appPop = function(){
    const s = openNow(); if (s !== 'race' && s !== 'stock') return;
    const a = document.createElement('a');             // a real link click = a normal new TAB (not a pop-up window)
    a.href = location.origin + location.pathname + '#' + SECS[s].hash;
    a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  };
  /* old buttons/links still work, now as tabs */
  window.popOutDGScanner = function(){ appPop(); };
  window.popOutRacingWindow = function(){ appPop(); };

  /* ---------- keep everything in step with what's open ---------- */
  function sync(){
    if (syncing) return; syncing = true;
    try {
      let s = openNow();
      // a page opened from inside the dashboard (e.g. Top 5 -> CarStuff): the dashboard steps aside
      if (s && s !== 'dash' && document.body.classList.contains('dashOpen')) { toggleDash(false); s = openNow(); }
      const b = document.body;
      Object.keys(SECS).forEach(k => b.classList.toggle('app-' + k, s === k));
      b.classList.toggle('app', !!s);
      if (s){
        document.documentElement.classList.remove('appBoot'); document.documentElement.classList.add('appSeen');
        if (s !== cur) layout(s);
        last = s; try { localStorage.setItem('dgLastPage', s); localStorage.setItem('dgLastDay', dayKey()); } catch(e) {}
        const want = '#' + SECS[s].hash;
        if (location.hash !== want) history.replaceState(null, '', location.pathname + location.search.replace(/[?&](autoOpenStocks=true|rc=1)/g, '').replace(/^&/, '?') + want);
      } else if (/^#(dashboard|racing|carstuff|stocks)$/i.test(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      const entering = s && s !== cur;
      if (cur === 'stock' && s !== 'stock') hideCharts();       // charts belong to the Stocks page
      if (s === 'stock' && cur !== 'stock') showCharts();
      cur = s;
      if (s === 'race') raceRail();                    // builds the race ticker before we measure
      bar(s); face(s); measure();
      if (s === 'dash' && typeof dashSize === 'function') dashSize();
      if (s === 'stock' && window._dgView === 'heat') heatRender();
      if (entering) { entering0 = true; restoreSpot(s); setTimeout(() => { restoreSpot(s); entering0 = false; }, 450); }   // again after the page finishes filling in
    } finally { syncing = false; }
  }
  /* each page picks up right where you left it (this visit only) */
  const spots = {}; let entering0 = false;
  const boxOf = k => ({ race: '#racingModal', car: '#autoInfoModal', stock: '#dgStockModal' })[k];
  function scrollers(k){
    if (k === 'dash') return [document.querySelector('#dgDash .dscroll'), document.querySelector('#dgDash')].filter(Boolean);
    const b = boxOf(k); if (!b) return [];
    return Array.from(document.querySelectorAll(b + ' .appMain, ' + b + ' .appRail, ' + b + ' .appMain > #dgResults, ' + b + ' .appMain > #dgRanks, ' + b + ' .appMain > #dgSales, ' + b + ' .appMain > #dgNews, ' + b + ' .appMain > #dgFunds'));
  }
  function saveSpot(k){ spots[k] = scrollers(k).map(e => [e.scrollTop, e.scrollLeft]); }
  let spotT = 0;   // note the spot as you scroll (a hidden page can't be measured afterwards)
  document.addEventListener('scroll', () => { if (!cur || entering0) return; clearTimeout(spotT); const k = cur; spotT = setTimeout(() => { if (cur === k) saveSpot(k); }, 120); }, true);
  function restoreSpot(k){ const v = spots[k]; if (!v) return; scrollers(k).forEach((e, i) => { if (v[i]) { e.scrollTop = v[i][0]; e.scrollLeft = v[i][1]; } }); }
  /* keyboard: ↓ ↑ PgDn PgUp Space Home End scroll the open page straight away - no need to click into it first (Dec 16) */
  function keyScroller(){
    // a pop-up window on top (Jr Mechanics, Join the Garage, Racing HQ, Ask A Mechanic...) scrolls first (Dec 19)
    const pops = [...document.querySelectorAll('.stock-modal.show')].filter(m => !/^(racingModal|autoInfoModal|dgStockModal)$/.test(m.id) && m.getClientRects().length);
    if (pops.length){
      const top = pops[pops.length - 1];
      const cands = [top, ...top.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY));
      return cands.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || null;
    }
    if (!cur) return null;
    const list = scrollers(cur).filter(e => e && e.offsetParent !== null && e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY !== 'visible');
    return list.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || null;   // the big content area
  }
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key; if (!/^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| )$/.test(k)) return;
    const t = e.target, tag = (t && t.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;      // typing in a box
    if (k === ' ' && /^(BUTTON|A|SUMMARY)$/.test(tag)) return;                                // space = press that button
    const sc = keyScroller(); if (!sc) return;
    if (t && t !== document.body && sc.contains(t) && t !== sc) return;                      // already inside it: the browser scrolls it
    if (document.querySelector('#dgBigMap.show, .stock-chart-popup.active:hover')) return;
    const h = sc.clientHeight;
    const dy = k === 'ArrowDown' ? 60 : k === 'ArrowUp' ? -60 : k === 'PageDown' || (k === ' ' && !e.shiftKey) ? h * 0.85 :
               k === 'PageUp' || k === ' ' ? -h * 0.85 : k === 'Home' ? -sc.scrollTop : sc.scrollHeight;
    e.preventDefault();
    sc.scrollBy({ top: dy, behavior: /^Arrow/.test(k) ? 'auto' : 'smooth' });
  });

  function measure(){                                 // how tall are the tickers that are showing?
    let h = 0;
    ['.ticker-container', '.auto-news-ticker', '#raceTicker'].forEach(q => {
      const el = document.querySelector(q); if (!el) return;
      const st = getComputedStyle(el); if (st.display === 'none' || st.visibility === 'hidden') return;
      const r = el.getBoundingClientRect(); if (r.height) h = Math.max(h, r.bottom);
    });
    document.documentElement.style.setProperty('--tkH', Math.round(h) + 'px');
  }
  addEventListener('resize', () => { if (cur){ measure(); if (cur === 'stock' && window._dgView === 'heat') heatRender(); } });

  /* ---------- tab bar ---------- */
  function bar(s){
    let el = $('appBar');
    if (!el){
      el = document.createElement('div'); el.id = 'appBar';
      el.innerHTML = '<span class="w">DETAILGUY317</span><nav aria-label="Sections">' +
        '<button type="button" data-s="home">Home</button>' +
        Object.keys(SECS).map(k => `<button type="button" data-s="${k}">${SECS[k].name}</button>`).join('') +
        '</nav><button type="button" class="pop" title="Open this page in its own browser tab">Pop out ↗</button>';
      el.querySelectorAll('nav button').forEach(x => x.onclick = () => appGo(x.dataset.s));
      el.querySelector('.pop').onclick = appPop;
      document.body.appendChild(el);
    }
    el.querySelectorAll('nav button').forEach(x => { const on = x.dataset.s === s; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  }
  /* ---------- DG face ---------- */
  function face(s){
    const f = $('dgFace'), l = $('dgFaceLbl'); if (!f) return;
    if (f.hasAttribute('onclick')) f.removeAttribute('onclick');   // remove the old one FIRST (removing it later would wipe ours too)
    f.onclick = appFace;
    if (!s) { try { if (localStorage.getItem('dgLastDay') !== dayKey()) last = 'dash'; } catch(e) {} }   // tab left open overnight: new day = Dashboard again
    if (l) l.textContent = s ? '✖ CLOSE' : SECS[last].label;
    f.setAttribute('aria-label', s ? 'Close this page and go to the homepage' : 'Open ' + SECS[last].name);
    f.setAttribute('aria-expanded', !!s);
  }

  /* ---------- one-time page layouts: side menu + main area ---------- */
  const built = {};
  function el(tag, cls, html){ const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function lab(t){ return el('div', 'appLab', t); }
  /* phones: the menu folds into a slim bar when you scroll down, and comes back at the top (or when tapped) */
  const PHONE = matchMedia('screen and (max-width:900px), screen and (max-aspect-ratio:4/5)');
  /* phones: pick-list bubbles. Tap one -> its options open; pick an option -> it closes and the bubble shows your pick */
  function phonePicks(rail, before, defs, extra){
    const bar = el('div', 'phPick'); const btns = {};
    function close(){ defs.forEach(d => rail.classList.remove('open-' + d.key)); paint(); }
    function paint(){
      defs.forEach(d => { const v = d.value(), b = btns[d.key], open = rail.classList.contains('open-' + d.key);
        b.innerHTML = d.icon + ' ' + (v || d.name) + ' <span>' + (open ? '▴' : '▾') + '</span>'; b.classList.toggle('set', !!v); b.classList.toggle('open', open); });
      if (extra) extra(bar);
    }
    defs.forEach(d => {
      const b = el('button', 'phBtn'); b.type = 'button'; btns[d.key] = b; bar.appendChild(b);
      b.onclick = () => { const was = rail.classList.contains('open-' + d.key); defs.forEach(x => rail.classList.remove('open-' + x.key)); if (!was) rail.classList.add('open-' + d.key); paint(); };
      d.box().addEventListener('click', e => { if (e.target.closest(d.pick)) setTimeout(close, 60); }, true);
    });
    before.parentNode.insertBefore(bar, before);
    paint(); return { paint: paint, close: close };
  }
  function carPicks(rail){
    const bubs = rail.querySelector('#csBubbles'); if (!bubs) return;   // rail isn't on the page yet
    const B = () => ((window.DG_NEWS || {}).bubbles) || {}, cur = () => { try { return _csBub; } catch (e) { return 'all'; } };
    const tag = () => bubs.querySelectorAll('.csBubRow').forEach(r => { const t = (r.querySelector('.lab') || {}).textContent || ''; r.classList.add(t === 'MAKERS' ? 'rowMake' : t === 'TOPICS' ? 'rowTopic' : 'rowToday'); });
    const grpVal = g => { const b = B()[cur()]; return b && b.group === g ? b.label : ''; };
    const pk = phonePicks(rail, bubs, [
      { key: 'make', icon: '🚗', name: 'Makers', value: () => grpVal('make'), box: () => bubs, pick: '.rowMake .csBub' },
      { key: 'topic', icon: '🏷️', name: 'Topics', value: () => grpVal('topic'), box: () => bubs, pick: '.rowTopic .csBub' }
    ], bar => { let x = bar.querySelector('.phClear'); const on = cur() && cur() !== 'all';
      if (on && !x){ x = el('button', 'phClear', '✕ Clear'); x.type = 'button'; x.onclick = () => { if (typeof csPick === 'function') csPick('all'); }; bar.appendChild(x); }
      if (!on && x) x.remove(); });
    tag();
    if (typeof window.csBubblesRender === 'function' && !window.csBubblesRender._ph){
      const orig = window.csBubblesRender; window.csBubblesRender = function(){ const r = orig.apply(this, arguments); tag(); pk.paint(); return r; }; window.csBubblesRender._ph = 1;
    }
  }
  function stockPicks(rail){
    const tb = rail.querySelector('.dgToolbar'), views = rail.querySelector('.dgViews'), chips = $('dgChips'); if (!tb || !views || !chips) return;
    const clean = t => (t || '').replace(/^[^A-Za-z0-9]+/, '').trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    const pk = phonePicks(rail, chips, [
      { key: 'view', icon: '👁', name: 'View', value: () => { const b = views.querySelector('.on'); return b ? clean(b.textContent) : ''; }, box: () => views, pick: '.dgViewBtn' },
      { key: 'cat', icon: '🏷️', name: 'All categories', value: () => { const c = chips.querySelector('.dgChip.active'); return c && c.dataset.c !== 'All' ? c.textContent : ''; }, box: () => chips, pick: '.dgChip' }
    ]);
    if (typeof window.dgSetView === 'function' && !window.dgSetView._ph){ const o = window.dgSetView; window.dgSetView = function(){ const r = o.apply(this, arguments); pk.paint(); return r; }; window.dgSetView._ph = 1; }
    chips.addEventListener('click', () => setTimeout(pk.paint, 80));
  }
  function railBar(rail, main){
    const bar = el('button', 'railBar', '☰ Search & filters <span>▾</span>'); bar.type = 'button';
    bar.onclick = () => { rail.classList.remove('mini'); rail._hold = Date.now();
      [main].concat(Array.from(main.querySelectorAll('#dgResults,#dgRanks,#dgSales,#dgNews,#dgFunds'))).forEach(x => { try { x.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { x.scrollTop = 0; } }); };
    rail.insertBefore(bar, rail.firstChild);
    main.addEventListener('scroll', e => {
      if (!PHONE.matches) { rail.classList.remove('mini'); return; }
      const y = e.target.scrollTop || 0;
      if (Date.now() - (rail._hold || 0) < 900) return;          // just tapped open - let it finish scrolling up
      if (Date.now() - (rail._fold || 0) < 600) return;          // just folded - the page jumps as it grows; ignore that
      if (y > 50 && !rail.classList.contains('mini')){ rail.classList.add('mini'); rail._fold = Date.now(); }
      else if (y < 8 && rail.classList.contains('mini')) rail.classList.remove('mini');
    }, true);                                                     // capture: the stock lists scroll inside main
  }
  function layout(s){
    if (built[s]) return; built[s] = true;
    if (s === 'race') layoutRace();
    if (s === 'car') layoutCar();
    if (s === 'stock') layoutStock();
  }
  function layoutRace(){
    const m = $('racingModal'); const box = m && m.querySelector('.modal-content'); if (!box) return;
    const rail = el('aside', 'appRail'), main = el('div', 'appMain');
    const kids = Array.from(box.children);
    rail.appendChild(lab('LIVE · UP NEXT · REPLAYS')); rail.appendChild(el('div', 'rcRail')).id = 'rcRail';
    const head = box.querySelector('.rcHead');
    kids.forEach(k => { if (k !== head && k.parentNode === box && !k.classList.contains('close-btn')) main.appendChild(k); });
    if (head){ const brand = head.querySelector('.brand'); if (brand){ const foot = el('div', 'appBrandFoot'); foot.appendChild(brand); main.appendChild(foot); } head.remove(); }
    /* slim control strip above the big player: Standings drawer, Racing Links / Live Channels panel, Racing HQ */
    const mode = main.querySelector('#rcMode'), side = main.querySelector('.rcSide'), grid = main.querySelector('.rcGrid');
    const linkSec = (Array.from(main.querySelectorAll('.racing-link-btn'))[0] || {}).parentNode;
    if (grid){
      const strip = el('div', 'rcStrip');
      strip.innerHTML = '<button type="button" class="rcPill" data-p="stand">🏁 Standings &amp; Timing</button>' +
        '<button type="button" class="rcPill" data-p="links" aria-expanded="false">🔗 Racing Links ▾</button>' +
        '<button type="button" class="rcPill" data-p="chan" aria-expanded="false">🔴 Live Channels ▾</button>' +
        '<button type="button" class="rcPill" data-p="hq">🏆 Racing HQ</button>';
      const panel = el('div', 'rcPanel'); panel.id = 'rcPanel';
      const linksWrap = el('div', 'rcPanLinks'), chanWrap = el('div', 'rcPanChan');
      if (linkSec){ const sec = linkSec.parentNode; linksWrap.appendChild(linkSec); if (sec && sec !== main && !sec.querySelector('.racing-link-btn')) sec.remove(); }
      const chips = main.querySelector('#liveChips');
      if (chips){ const h = chips.previousElementSibling; if (h && h.tagName === 'H3') h.remove(); chips.classList.add('rcChanGrid'); chanWrap.appendChild(chips); chanWrap.appendChild(el('div', 'rcChanNote', 'Opens that series\' live channel on YouTube.')); }
      panel.appendChild(linksWrap); panel.appendChild(chanWrap);
      grid.parentNode.insertBefore(strip, grid);
      if (mode) strip.appendChild(mode);                 // the "LIVE NOW · 2 live races · next live..." line rides in the strip
      grid.parentNode.insertBefore(panel, grid);
      // standings become a slide-out drawer on the right
      if (side){
        const dr = el('aside', 'rcDrawer'); dr.id = 'rcDrawer'; dr.setAttribute('aria-label', 'Standings and timing');
        dr.innerHTML = '<button type="button" class="rcDrawerX" aria-label="Close standings">✕</button>';
        dr.appendChild(side); ($('racingModal') || box).appendChild(dr);   // on the modal, not inside the scrolling column (it made phones wiggle side to side)
        dr.querySelector('.rcDrawerX').onclick = () => dr.classList.remove('open');
      }
      const hq = side && side.querySelector('.hq-open');
      strip.querySelectorAll('.rcPill').forEach(b => b.onclick = () => {
        const k = b.dataset.p;
        if (k === 'stand'){ const d = $('rcDrawer'); if (d) d.classList.toggle('open'); return; }
        if (k === 'hq'){ if (hq) hq.click(); return; }
        const on = panel.dataset.show === k ? '' : k; panel.dataset.show = on;
        strip.querySelectorAll('[data-p=links],[data-p=chan]').forEach(x => { const o = x.dataset.p === on; x.classList.toggle('on', o); x.setAttribute('aria-expanded', o); x.textContent = x.textContent.replace(/[▾▴]/, o ? '▴' : '▾'); });
      });
    }
    box.appendChild(rail); box.appendChild(main);
  }
  function layoutCar(){
    const m = $('autoInfoModal'); const box = m && m.querySelector('.modal-content'); if (!box) return;
    const rail = el('aside', 'appRail'), main = el('div', 'appMain');
    const kids = Array.from(box.children);
    const tabs = $('csTabs'), bubs = $('csBubbles'), bh = box.querySelector('.csBubHead'), brand = box.querySelector(':scope > .brand');
    if (tabs){ rail.appendChild(lab('SHOW')); rail.appendChild(tabs); }
    if (bubs){ if (bh) bh.remove(); rail.appendChild(lab('PICK A MAKER OR TOPIC')); rail.appendChild(bubs);
      bubs.addEventListener('click', () => { if (window._csTab && window._csTab !== 'top' && typeof csTab === 'function') csTab('top'); }, true); }
    kids.forEach(k => { if (k.parentNode === box && k !== brand && !k.classList.contains('close-btn')) main.appendChild(k); });
    if (brand){ const f = el('div', 'appBrandFoot'); f.appendChild(brand); main.appendChild(f); }   // logo across the bottom, like Racing
    railBar(rail, main); carPicks(rail);
    box.appendChild(rail); box.appendChild(main);
  }
  function layoutStock(){
    const box = document.querySelector('#dgStockModal .dgModalWindow'); if (!box) return;
    const rail = el('aside', 'appRail'), main = el('div', 'appMain');
    const tb = box.querySelector('.dgToolbar'), chips = $('dgChips'), brand = box.querySelector('.dgBrand'), count = $('dgCount');
    // heatmap view button goes first
    const cards = $('dgBtnCards');
    if (cards && !$('dgBtnHeat')){ const hb = el('button', 'dgViewBtn', '🟩 HEATMAP'); hb.id = 'dgBtnHeat'; hb.type = 'button'; hb.onclick = () => dgSetView('heat'); cards.parentNode.insertBefore(hb, cards); }
    const nb = $('dgBtnNews'); if (nb && nb.parentNode) nb.parentNode.insertBefore(nb, nb.parentNode.querySelector('.dgViewBtn'));   // Stock News = top of the list
    if (tb && !tb.querySelector('.dgViews')){ const vw = el('div', 'dgViews'); tb.querySelectorAll('.dgViewBtn').forEach(b => vw.appendChild(b)); tb.appendChild(vw); }   // phones: views get their own swipe row
    if (count){ count.classList.add('dgCountApp'); main.appendChild(count); }
    const tape = $('dgModalTape'); if (tape) main.appendChild(tape);
    const kids = Array.from(box.children);
    if (tb){ rail.appendChild(lab('SEARCH · VIEW')); rail.appendChild(tb); }
    if (chips){ rail.appendChild(lab('CATEGORIES')); rail.appendChild(chips); }
    // heatmap area
    const wrap = el('div', ''); wrap.id = 'dgHeatWrap';
    wrap.innerHTML = '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' +
      '<div class="dgHeatLegend"><span>Tile size = company size · color = today\'s move · tap a tile</span>' +
      '<span><i style="background:#dc2626"></i>−3%+</span><span><i style="background:#b91c1c"></i>−1%</span><span><i style="background:#3f3f46"></i>flat</span><span><i style="background:#15803d"></i>+1%</span><span><i style="background:#16a34a"></i>+3%+</span>' +
      '<span id="dgHeatAge"></span></div><div id="dgHeat" role="group" aria-label="Auto stock heatmap"></div></div><aside id="dgHeatInfo" aria-live="polite"></aside>';
    kids.forEach(k => { if (k.parentNode === box && k !== tb && k !== chips && k !== brand && !k.classList.contains('dgClose') && !k.classList.contains('dgPopOut')) main.appendChild(k); });
    main.insertBefore(wrap, tape ? tape.nextSibling : (count ? count.nextSibling : main.firstChild));
    if (brand){ const b = el('div', 'appBrandRail'); b.appendChild(brand); rail.appendChild(b); }
    railBar(rail, main);
    box.appendChild(rail); box.appendChild(main);
    stockPicks(rail);
    dgSetView('heat');                                   // heatmap is the default view
  }

  /* ---------- Racing: side list + race ticker ---------- */
  function raceRail(){
    const box = $('rcRail'); if (!box || typeof RC === 'undefined') return;
    const L = RC.list || [], badge = v => (typeof rcBadge === 'function' ? rcBadge(v) : '');
    const SHOW = 10;
    const item = (v, i) => `<button type="button" class="${i === RC.big ? 'on' : ''}" onclick="rcSwap(${i})">${badge(v)}<b>${H(v.title)}</b><small>${H(v.channel || '')}${v.embed === false ? ' · opens on YouTube' : ''}</small></button>`;
    let html = L.map((v, i) => (i < SHOW || i === RC.big) ? item(v, i) : '').join('');
    const nx = RC.next;
    if (nx && !L.some(v => v.id === nx.id)){
      const t = typeof rcT === 'function' ? rcT(nx.date) : 0;
      html += `<button type="button" onclick="openLink('https://www.youtube.com/watch?v=${encodeURIComponent(nx.id)}')"><span class="rcB up">STARTS SOON</span><b>${H(nx.title)}</b><small>${H(nx.channel || '')}${t && typeof rcIn === 'function' ? ' · in ' + rcIn(t) : ''}</small></button>`;
    }
    box.innerHTML = html || '<small style="color:#a89888">Nothing to watch yet - the video robot checks every 30 minutes.</small>';
    raceTicker(); chanNames();
  }
  /* friendly names on the Live Now channel buttons (the robot stores YouTube @handles) */
  const CHAN = {grandepremiodemacau:'Macau GP', supergtofficialchannel:'Super GT', motortrendwatch:'MotorTrend', officialbtcc:'BTCC', fiaformulae:'Formula E',
    gtworldchallenge:'GT World Challenge', scoreinternational:'SCORE Baja', fiawec:'WEC', formula1:'Formula 1', florracing:'FloRacing', floracing:'FloRacing',
    imsa:'IMSA', nascar:'NASCAR', indycar:'IndyCar', motogp:'MotoGP', wrc:'WRC', elms:'European Le Mans', fia:'FIA', motorweek:'MotorWeek', dtm:'DTM',
    supercars:'Supercars', nhra:'NHRA', worldsbk:'WorldSBK', redbullmotorsports:'Red Bull Motorsports', nitrorallycross:'Nitro Rallycross', supercrosslive:'Supercross'};
  function chanNames(){
    document.querySelectorAll('#liveChips .chip').forEach(a => {
      if (a.dataset.nm) return; const m = (a.getAttribute('href') || '').match(/youtube\.com\/@?([^/]+)/i); if (!m) return;
      const h = decodeURIComponent(m[1]).replace(/^@/, ''), k = h.toLowerCase();
      const nice = CHAN[k] || h.replace(/^(official|the)/i, '').replace(/(official)?channel$|official$|tv$|live$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim() || h;
      a.textContent = '🔴 ' + nice; a.title = 'Live channel on YouTube: @' + h; a.dataset.nm = '1';
    });
  }
  function raceTicker(){
    let t = $('raceTicker');
    if (!t){ t = el('div', ''); t.id = 'raceTicker'; t.setAttribute('aria-label', 'Racing ticker'); document.body.appendChild(t); }
    const parts = [];
    if (typeof RC !== 'undefined'){
      const L = RC.list || [];
      L.filter(v => v.kind === 'live' || v.kind === 'featured').slice(0, 4).forEach(v => parts.push(`<span><b class="lv">● LIVE</b> ${H(v.title)}${v.channel ? ' · ' + H(v.channel) : ''}</span>`));
      if (RC.next){ const tt = typeof rcT === 'function' ? rcT(RC.next.date) : 0; parts.push(`<span><b>NEXT LIVE</b> ${H(RC.next.title)}${tt && typeof rcIn === 'function' ? ' · in ' + rcIn(tt) : ''}</span>`); }
      if (RC.mode !== 'live'){ const reps = L.filter(v => v.embed !== false && v.kind !== 'upcoming').slice(0, 3); if (reps.length) parts.push(`<span><b>🎬 REPLAY THEATER UP NEXT</b> ${reps.map(v => H(v.title)).join(' · ')}</span>`); }
    }
    try { (typeof rcScheduleRows === 'function' ? rcScheduleRows() : []).slice(0, 8).forEach(w => parts.push(`<span><b>${H(w.day)}</b> ${H(w.series)} · ${H(w.event)}${w.time ? ' · ' + H(w.time) : ''}</span>`)); } catch(e) {}
    if (!parts.length) parts.push('<span><b>🏁 RACE CENTER</b> Schedules and live races show up here</span>');
    const one = parts.join('<span>•</span>');
    t.innerHTML = `<div class="rt">${one}<span>•</span>${one}<span>•</span></div>`;
    t.style.setProperty('--rtDur', Math.max(30, parts.length * 9) + 's');
  }
  // refresh the side list whenever the racing page rebuilds itself
  if (typeof window.buildRacing === 'function'){
    const _br = window.buildRacing;
    window.buildRacing = function(){ const r = _br.apply(this, arguments); try { if (cur === 'race' || openNow() === 'race') raceRail(); } catch(e) {} return r; };
  }

  /* ---------- Stocks: heatmap view + robot quotes on the cards ---------- */
  function caps(){ const D = window.DG_CAPS || {}; const by = {}; (D.items || []).forEach(x => by[x.t] = x); return {D, by}; }
  function chgColor(c){ if (c == null || isNaN(c)) return '#3f3f46'; return c >= 3 ? '#16a34a' : c >= 1 ? '#15803d' : c > 0.05 ? '#166534' : c > -0.05 ? '#3f3f46' : c > -1 ? '#7f1d1d' : c > -3 ? '#b91c1c' : '#dc2626'; }
  const fmtCapX = c => c >= 1e12 ? '$' + (c / 1e12).toFixed(2) + 'T' : c >= 1e9 ? '$' + (c / 1e9).toFixed(1) + 'B' : '$' + (c / 1e6).toFixed(0) + 'M';
  function squarify(items, x, y, w, h){
    const out = []; const total = items.reduce((a, b) => a + b.v, 0); if (!total || w <= 0 || h <= 0) return out;
    let rest = items.map(o => Object.assign({}, o, {a: o.v * w * h / total}));
    while (rest.length){
      const side = Math.min(w, h);
      const worst = r => { const s = r.reduce((a, b) => a + b.a, 0); let mx = 0, mn = Infinity; r.forEach(o => { mx = Math.max(mx, o.a); mn = Math.min(mn, o.a); }); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); };
      let row = [rest[0]], i = 1;
      while (i < rest.length && worst(row.concat(rest[i])) <= worst(row)){ row.push(rest[i]); i++; }
      const s = row.reduce((a, b) => a + b.a, 0);
      if (w >= h){ const cw = s / h; let cy = y; row.forEach(o => { const ch = o.a / cw; out.push(Object.assign(o, {x, y: cy, w: cw, h: ch})); cy += ch; }); x += cw; w -= cw; }
      else { const rh = s / w; let cx = x; row.forEach(o => { const cw = o.a / rh; out.push(Object.assign(o, {x: cx, y, w: cw, h: rh})); cx += cw; }); y += rh; h -= rh; }
      rest = rest.slice(i);
    }
    return out;
  }
  let heatPick = null;
  function heatList(){
    const {by} = caps(); const q = (($('dgSearchInput') || {}).value || '').trim().toLowerCase();
    const cat = typeof dgActiveCat !== 'undefined' ? dgActiveCat : 'All';
    return (window.DG_STOCKS || []).filter(s => (cat === 'All' || s.c === cat) && (!q || s.t.toLowerCase().includes(q) || s.n.toLowerCase().includes(q) || s.c.toLowerCase().includes(q)))
      .map(s => ({s, q: by[s.t]})).filter(o => o.q && o.q.cap);
  }
  function heatRender(){
    const box = $('dgHeat'); if (!box) return;
    const list = heatList(), {D} = caps();
    const age = $('dgHeatAge'); if (age) age.textContent = D.updated ? '· prices from ' + (D.source || 'Yahoo Finance') + ', updated ' + new Date(D.updated).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}) : '';
    const W = box.clientWidth, Hh = box.clientHeight;
    if (!list.length){ box.innerHTML = '<div style="padding:20px;color:#a89888;font-size:14px">No prices on file for this pick yet - try <b>Cards</b> view, or the market robot refreshes every 10 minutes in market hours.</div>'; return; }
    if (!W || !Hh) return;
    const items = list.map(o => ({o, v: Math.sqrt(o.q.cap)})).sort((a, b) => b.v - a.v);
    const rects = squarify(items, 0, 0, W, Hh);
    box.innerHTML = rects.map(r => {
      const s = r.o.s, q = r.o.q, c = q.chg;
      const big = Math.min(r.w, r.h), fs = big > 110 ? 26 : big > 70 ? 18 : big > 44 ? 14 : 11;
      const txt = r.w > 34 && r.h > 22 ? `<b style="font-size:${fs}px">${H(s.t)}</b>${r.h > 38 ? `<span style="font-size:${Math.max(10, fs - 6)}px">${c > 0 ? '+' : ''}${(+c).toFixed(2)}%</span>` : ''}` : '';
      return `<button type="button" class="ht${heatPick === s.t ? ' on' : ''}" style="left:${r.x.toFixed(1)}px;top:${r.y.toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;background:${chgColor(c)}" title="${H(s.n)} · ${c > 0 ? '+' : ''}${(+c).toFixed(2)}%" aria-label="${H(s.n)}, ${c > 0 ? 'up' : c < 0 ? 'down' : 'flat'} ${Math.abs(+c).toFixed(2)} percent" onclick="appHeatPick('${H(s.t)}')">${txt}</button>`;
    }).join('');
  }
  window.appHeatPick = function(t){
    heatPick = t; const s = (typeof DG_BY_T !== 'undefined' && DG_BY_T[t]) || {}; const q = caps().by[t] || {};
    const p = $('dgHeatInfo'); if (!p) return;
    const c = q.chg, cls = c > 0 ? '#4ade80' : c < 0 ? '#f87171' : '#ccc';
    p.innerHTML = `<div class="t"><b>${H(t)}</b><button type="button" class="x" aria-label="Close details" onclick="appHeatClose()">✕</button></div>
      <div class="n">${H(s.n || '')}</div>
      <div class="m">${H(s.c || '')} · ${H(s.x === 'OTC' ? 'OTC ADR' : (s.x || ''))}</div>
      <div class="m"><b style="color:#fff;font-size:18px">$${q.price != null ? (+q.price).toFixed(2) : '-'}</b> <b style="color:${cls}">${c > 0 ? '+' : ''}${c != null ? (+c).toFixed(2) + '%' : ''}</b><br>Company size ${q.cap ? fmtCapX(q.cap) : '-'}${q.rank ? ' · #' + q.rank + ' on our list' : ''}</div>
      <button type="button" class="bt p" onclick="openStockChart('${H(t)}')">📈 Live chart</button>
      <button type="button" class="bt" onclick="dgOpen('${H(t)}','ir')" ${s.ir ? '' : 'disabled'}>Investor relations</button>
      <button type="button" class="bt" onclick="dgOpen('${H(t)}','sec')" ${s.sec ? '' : 'disabled'}>SEC filings</button>
      <button type="button" class="bt" onclick="dgOpen('${H(t)}','s')">Company website</button>
      <button type="button" class="bt" onclick="appStockNews('${H(t)}')">📰 ${H(t)} news on CarStuff</button>
      <div class="m">Prices can be delayed. Not investment advice.</div>`;
    p.classList.add('show'); heatRender();
  };
  window.appHeatClose = function(){ heatPick = null; const p = $('dgHeatInfo'); if (p) p.classList.remove('show'); heatRender(); };
  window.appStockNews = function(t){
    const s = (typeof DG_BY_T !== 'undefined' && DG_BY_T[t]) || {};
    const word = String(s.n || t).replace(/\(.*?\)|\b(Co\.|Inc\.?|Corp\.?|Group|Holdings|Motor|Motors|Automotive|AG|N\.V\.|plc|Ltd\.?)\b/gi, '').trim().split(/\s+/)[0] || t;
    appGo('car');
    setTimeout(() => { if (typeof csTab === 'function') csTab('week'); const i = $('csWeekQ'); if (i){ i.value = word; if (typeof csWeekRender === 'function') csWeekRender(); } }, 60);
  };
  // heatmap joins the existing views
  if (typeof window.dgSetView === 'function'){
    const _sv = window.dgSetView;
    window.dgSetView = function(v){
      window._dgView = v;
      const heat = v === 'heat';
      _sv.call(this, heat ? 'cards' : v);
      if (heat){ const r = $('dgResults'); if (r) r.style.display = 'none'; const c = $('dgBtnCards'); if (c) c.classList.remove('on'); }
      const w = $('dgHeatWrap'); if (w) w.style.display = heat ? 'flex' : 'none';
      const hb = $('dgBtnHeat'); if (hb) hb.classList.toggle('on', heat);
      if (heat) requestAnimationFrame(heatRender);
    };
  }
  // cards: show the robot's price + move (no more "symbol does not exist" widget errors); TradingView widget only if we have no price
  if (typeof window.dgFilter === 'function'){
    const _f = window.dgFilter;
    window.dgFilter = function(){
      const r = _f.apply(this, arguments);
      try {
        const {by} = caps();
        document.querySelectorAll('#dgResults .dgCard').forEach(card => {
          const t = (card.querySelector('.dgCardHead b') || {}).textContent; const q = by[t]; const box = card.querySelector('.dgQuote');
          if (!q || !box || q.price == null) return;
          if (typeof dgObserver !== 'undefined' && dgObserver) dgObserver.unobserve(box);
          const c = q.chg;
          box.className = 'dgQuote app';
          box.innerHTML = `<b>$${(+q.price).toFixed(2)}</b><span class="${c >= 0 ? 'up' : 'dn'}">${c > 0 ? '+' : ''}${(+c).toFixed(2)}%</span><small>company size ${fmtCapX(q.cap)} · may be delayed</small>`;
        });
      } catch(e) {}
      if (window._dgView === 'heat') heatRender();
      return r;
    };
  }

  /* ---------- chart pop-ups: bigger, resize from the corner, drag by the title bar ---------- */
  let parked = [];
  function hideCharts(){ parked = Array.from(document.querySelectorAll('.left-popup.active, .stock-chart-popup.active')); parked.forEach(p => p.classList.remove('active')); }
  function showCharts(){ parked.forEach(p => p.classList.add('active')); parked = []; }
  function popups(){
    document.querySelectorAll('.left-popup, .stock-chart-popup').forEach(p => {
      if (p.dataset.app) return; p.dataset.app = '1';
      const head = p.querySelector('.popup-header'), close = p.querySelector('.popup-close'), ifr = p.querySelector('iframe');
      if (!head || !close) return;
      const tools = document.createElement('div'); tools.className = 'popTools';
      tools.innerHTML = '<button type="button" class="popBtn" data-a="big" title="Make it bigger / smaller">⤢</button><button type="button" class="popBtn" data-a="tv" title="Open this chart on TradingView in a new tab">↗</button>';
      head.insertBefore(tools, close); tools.appendChild(close);
      tools.querySelector('[data-a=big]').onclick = e => { e.stopPropagation(); p.classList.toggle('popBig'); p.style.width = p.style.height = p.style.left = p.style.top = ''; };
      tools.querySelector('[data-a=tv]').onclick = e => {
        e.stopPropagation(); const src = ifr && ifr.src || ''; const m = src.match(/[?&]symbol=([^&]+)/);
        const a = document.createElement('a'); a.href = m ? 'https://www.tradingview.com/chart/?symbol=' + m[1] : src; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
      };
      let sx, sy, ox, oy, drag = false;               // drag the title bar to move it
      head.addEventListener('pointerdown', e => {
        if (e.target.closest('button') || matchMedia('(max-width:900px)').matches) return;
        const r = p.getBoundingClientRect(); drag = true; sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
        p.classList.add('popMoving'); p.classList.remove('popBig'); head.setPointerCapture(e.pointerId);
        p.style.right = 'auto'; p.style.bottom = 'auto'; p.style.left = ox + 'px'; p.style.top = oy + 'px';
      });
      head.addEventListener('pointermove', e => { if (!drag) return;
        p.style.left = Math.max(0, Math.min(innerWidth - 120, ox + e.clientX - sx)) + 'px';
        p.style.top = Math.max(0, Math.min(innerHeight - 60, oy + e.clientY - sy)) + 'px'; });
      const stop = () => { drag = false; p.classList.remove('popMoving'); };
      head.addEventListener('pointerup', stop); head.addEventListener('pointercancel', stop);
      // while resizing from the corner, keep the chart from grabbing the mouse
      p.addEventListener('pointerdown', e => { const r = p.getBoundingClientRect(); if (e.clientX > r.right - 22 && e.clientY > r.bottom - 22) { p.classList.add('popMoving'); addEventListener('pointerup', () => p.classList.remove('popMoving'), {once: true}); } });
    });
  }

  /* ---------- house wording: "passed away", never "died" ---------- */
  window.dgPassed = function(t){
    return String(t == null ? '' : t).replace(/\bDied:/g, 'Passed away:').replace(/\(died /g, '(passed away ').replace(/\bdied\b/g, 'passed away').replace(/\bDied\b/g, 'Passed away').replace(/\bdies\b/g, 'passes away').replace(/\b[Dd]eath of\b/g, 'passing of');
  };
  if (typeof window.otdItems === 'function'){
    const _o = window.otdItems;
    window.otdItems = function(){ return (_o.apply(this, arguments) || []).map(x => Object.assign({}, x, {t: dgPassed(x.t)})); };
  }

  /* ---------- watch for pages opening/closing (bubbles, dashboard links, Esc key, old buttons) ---------- */
  function watch(){
    const mo = new MutationObserver(() => sync());
    mo.observe(document.body, {attributes: true, attributeFilter: ['class']});
    ['racingModal', 'autoInfoModal'].forEach(id => { const e = $(id); if (e) mo.observe(e, {attributes: true, attributeFilter: ['class']}); });
    const sm = $('dgStockModal'); if (sm) mo.observe(sm, {attributes: true, attributeFilter: ['style']});
  }
  /* ---------- direct links: #dashboard #racing #carstuff #stocks (+ the old ?autoOpenStocks / ?rc=1) ---------- */
  function fromUrl(){
    const h = (location.hash || '').slice(1).toLowerCase();
    if (BY_HASH[h]) return BY_HASH[h];
    const p = new URLSearchParams(location.search);
    if (p.get('autoOpenStocks') === 'true') return 'stock';
    if (p.get('rc') === '1') return 'race';
    return null;
  }
  addEventListener('hashchange', () => { const s = fromUrl(); if (s && s !== openNow()) appGo(s); });
  function start(){
    watch(); face(null); popups();
    const s = fromUrl();
    if (s) appGo(s);
    setTimeout(() => document.documentElement.classList.remove('appBoot'), 4000);   // never leave the homepage hidden
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
