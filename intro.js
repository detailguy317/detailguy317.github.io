/* DG317 first-visit-of-the-day intro
   DG face starts as a dot on black, spins up with lightning, zig-zags while the
   homepage fades in, keeps bouncing until the page has loaded, lands on his
   corner spot and pulses 3 times.
   - Plays once per day per browser (localStorage "dgIntroDay" = today's date, stays on the visitor's device)
   - Tap / click / any key skips it
   - Off for "reduce motion" users and for direct links (#racing, #stocks...)
   - Add ?intro=1 to the address to force it to play again (for testing)        */
(function () {
  var H = document.documentElement;
  if (!H.classList.contains('dgIntro')) return;

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  try { localStorage.setItem('dgIntroDay', today()); } catch (e) {}

  var phone = matchMedia('screen and (max-width:900px), screen and (max-aspect-ratio:4/5)').matches;
  var MIN = phone ? 3200 : 4000, MAX = 6500;
  var loaded = document.readyState === 'complete';
  addEventListener('load', function () { loaded = true; });

  var Z = 2147483000, made = [], anims = [], done = false, zapOn = false, mode = 'spin', sky = [];
  function el(tag, css) { var e = document.createElement(tag); e.style.cssText = css; document.body.appendChild(e); made.push(e); return e; }

  var black = el('div', 'position:fixed;inset:0;background:#000;z-index:' + Z + ';pointer-events:auto;cursor:pointer');
  var flash = el('div', 'position:fixed;inset:0;background:#dfe8ff;opacity:0;z-index:' + (Z + 1) + ';pointer-events:none');
  var cv = el('canvas', 'position:fixed;inset:0;width:100vw;height:100vh;z-index:' + (Z + 2) + ';pointer-events:none');
  var face = el('div', 'position:fixed;left:0;top:0;z-index:' + (Z + 3) + ';pointer-events:none;will-change:transform');
  var FS = phone ? 64 : 96;
  face.style.width = FS + 'px'; face.style.height = Math.round(FS * 300 / 285) + 'px';
  face.innerHTML = '<img src="dg317-face-left.png" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.8))">' +
    '<img src="dg317-face-lens.png" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 6px rgba(255,160,40,1)) drop-shadow(0 0 12px rgba(255,120,0,.9))">';
  H.classList.add('dgLive');   // real overlay is up; drop the CSS placeholder

  var g = cv.getContext('2d'), W = 0, Ht = 0;
  function size() { var d = devicePixelRatio || 1; W = innerWidth; Ht = innerHeight; cv.width = W * d; cv.height = Ht * d; g.setTransform(d, 0, 0, d, 0, 0); }
  size(); addEventListener('resize', size);

  function A(n, kf, o) { var a = n.animate(kf, Object.assign({ fill: 'forwards' }, o)); anims.push(a); return a.finished.catch(function () {}); }
  function T(x, y, s, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(' + r + 'deg)'; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- lightning ---------- */
  function bolt(x1, y1, x2, y2, dis, out) { if (dis < 3) { out.push([x2, y2]); return; } var mx = (x1 + x2) / 2 + (Math.random() - .5) * dis, my = (y1 + y2) / 2 + (Math.random() - .5) * dis; bolt(x1, y1, mx, my, dis / 2, out); bolt(mx, my, x2, y2, dis / 2, out); }
  function line(p, w, a, b) { g.shadowBlur = b; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 0; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.lineWidth = w; g.strokeStyle = 'rgba(225,235,255,' + a + ')'; g.stroke(); }
  function strike(x1, y1, x2, y2, sc, br) {
    var p = [[x1, y1]], L = Math.hypot(x2 - x1, y2 - y1); bolt(x1, y1, x2, y2, L * .4, p);
    line(p, 4 * sc, .22, 20); line(p, 1.7 * sc, .95, 6);
    for (var k = 0; k < br; k++) if (Math.random() < .6) {
      var b = p[Math.floor(p.length * (.2 + Math.random() * .6))], an = Math.atan2(y2 - y1, x2 - x1) + (Math.random() - .5) * 1.6, bl = L * (.12 + Math.random() * .2), bp = [[b[0], b[1]]];
      bolt(b[0], b[1], b[0] + Math.cos(an) * bl, b[1] + Math.sin(an) * bl, bl * .5, bp); line(bp, sc, .7, 4);
    }
  }
  function zap() {
    g.clearRect(0, 0, W, Ht); if (!zapOn) return;
    g.lineCap = 'round'; g.shadowColor = '#9fc0ff';
    sky = sky.filter(function (s) { return s.t-- > 0; }); sky.forEach(function (s) { strike(s.a[0], s.a[1], s.a[2], s.a[3], 1.3, 3); });
    var r = face.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2, rad = r.width * .42;
    if (Math.random() > .22) {
      var n = mode === 'spin' ? 2 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2), big = phone ? .7 : 1;
      for (var k = 0; k < n; k++) {
        var an = Math.random() * Math.PI * 2, len = rad + ((mode === 'spin' ? 60 : 35) + Math.random() * (mode === 'spin' ? 120 : 70)) * big;
        strike(ox + Math.cos(an) * rad, oy + Math.sin(an) * rad, ox + Math.cos(an) * len, oy + Math.sin(an) * len, 1, 1);
      }
      if (mode === 'bounce' && Math.random() < .07) {   // long bolt from DG to an edge
        var side = Math.floor(Math.random() * 4), ex = side === 0 ? 0 : side === 1 ? W : Math.random() * W, ey = side === 2 ? 0 : side === 3 ? Ht : Math.random() * Ht;
        sky.push({ a: [ox, oy, ex, ey], t: 2 });
      }
    }
    if (mode === 'bounce' && Math.random() < .06) {     // sky bolt from the top
      var sx = W * (.1 + Math.random() * .8); sky.push({ a: [sx, 0, sx + (Math.random() - .5) * W * .4, Ht * (.5 + Math.random() * .5)], t: 3 });
      flash.animate([{ opacity: .16 }, { opacity: 0 }], { duration: 160 });
    } else if (Math.random() < .12) flash.animate([{ opacity: .09 }, { opacity: 0 }], { duration: 110 });
    setTimeout(function () { requestAnimationFrame(zap); }, 45 + Math.random() * 50);
  }

  /* ---------- finish / clean up ---------- */
  function realHead() { var h = document.querySelector('#dgFace .head'); return h ? h.getBoundingClientRect() : { left: W - FS - 18, top: Ht - FS - 30, width: FS, height: FS }; }
  function cleanup() {
    zapOn = false; g.clearRect(0, 0, W, Ht);
    made.forEach(function (n) { n.remove(); }); made = [];
    H.classList.remove('dgIntro', 'dgLive');
    removeEventListener('resize', size);
  }
  function pulse() {
    var h = document.querySelector('#dgFace .head'); if (!h) return;
    h.animate([{ transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,102,0,0))' },
               { transform: 'scale(1.12)', filter: 'drop-shadow(0 0 14px rgba(255,102,0,.95))' },
               { transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(255,102,0,0))' }],
              { duration: 700, iterations: 3, easing: 'ease-in-out' });
  }
  function skip() {
    if (done) return; done = true;
    anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    black.animate([{ opacity: getComputedStyle(black).opacity }, { opacity: 0 }], { duration: 350, fill: 'forwards' });
    face.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
    zapOn = false; setTimeout(cleanup, 360);
  }
  black.addEventListener('click', skip);
  black.addEventListener('touchstart', skip, { passive: true });
  addEventListener('keydown', skip, { once: true });

  /* ---------- the show ---------- */
  async function run() {
    var cx = W / 2 - FS / 2, cy = Ht / 2 - FS / 2, BIG = phone ? 1.4 : 1.8, SP = phone ? 360 : 720, SX = phone ? .6 : 1;
    face.style.transform = T(cx, cy, .08, 0);
    await wait(300); if (done) return;
    mode = 'spin'; zapOn = true; zap();
    await A(face, [{ transform: T(cx, cy, .08, 0) }, { transform: T(cx, cy, BIG, SP) }], { duration: phone ? 800 : 1100, easing: 'ease-out' });
    if (done) return;
    mode = 'bounce';
    var t0 = performance.now();
    A(black, [{ opacity: 1 }, { opacity: .3 }], { duration: MIN, easing: 'ease-in' });   // homepage fades in under him
    var x = cx, y = cy, s = BIG, r = SP, i = 0;
    while ((performance.now() - t0 < MIN || !loaded) && performance.now() - t0 < MAX) {
      if (done) return;
      var nx = i % 2 ? W * (.55 + Math.random() * .3) : W * (.05 + Math.random() * .3);
      var ny = Math.floor(i / 2) % 2 ? Ht * (.55 + Math.random() * .25) : Ht * (.05 + Math.random() * .25);
      var tx = cx + (nx - cx) * SX, ty = cy + (ny - cy) * SX, nr = r + (i % 2 ? -25 : 25);
      await A(face, [{ transform: T(x, y, s, r) }, { transform: T(tx, ty, 1.1, nr) }], { duration: phone ? 380 : 460, easing: 'ease-in-out' });
      x = tx; y = ty; s = 1.1; r = nr; i++;
    }
    if (done) return;
    var hr = realHead(), sc = hr.width / FS, ex = hr.left + (hr.width - FS) / 2, ey = hr.top + (hr.height - FS * 300 / 285) / 2;
    A(black, [{ opacity: getComputedStyle(black).opacity }, { opacity: 0 }], { duration: 600 });
    await A(face, [{ transform: T(x, y, s, r) }, { transform: T(ex, ey, sc, SP) }], { duration: 600, easing: 'cubic-bezier(.2,.8,.3,1)' });
    if (done) return;
    done = true; cleanup(); pulse();
  }

  function start() { run().catch(function () { done = true; cleanup(); }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  setTimeout(function () { if (made.length) { done = true; cleanup(); } }, 9000);   // never leave anyone stuck on black
})();
