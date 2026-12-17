/* DG317 Racing HQ upgrade (Dec 7, 2026)
   - "All series" table: no Since column, series grouped by family (NASCAR Cup > O'Reilly > Trucks > ARCA > Mexico ...),
     "🏆 CHAMPION" next to the leader once a season's last race is done, "🏁 N to go" when 10 or fewer races are left.
   - Every sideways chip row (.dgChipsLite) gets ‹ › arrow buttons + a fade so people know there's more to the right,
     plus a little nudge the first time it shows. Mouse wheel scrolls the row sideways on computers.
   Dec 16: CHAMPION also shows when the season's Wikipedia page names the champion in its info box (the
   standings robot reads it) + "Season finished" + the next race. window.hqSeasonInfo(id) feeds the Race Center.
   Facts only: CHAMPION shows only when the schedule robot says that season's last race is over AND the standings
   were refreshed after it. If we can't tell, it shows nothing extra (never guesses).
   Loaded from index.html right before app-mode.js. Overrides hqGlance / hqGlanceLine / hqCard from index.html. */
(function(){
'use strict';

/* ---------- families: series that belong together, top level first ---------- */
var FAMILIES = [
  ['🏁 NASCAR',               ['nascar','nos','trucks','arca','nmx','ncan','neuro']],
  ['🇺🇸 IndyCar',             ['indycar','indynxt']],
  ['🏎️ Formula & open wheel', ['f1','f2','fe','sformula','macau']],
  ['🕐 Sports cars & GT',      ['imsa','wec','supergt','chinagt']],
  ['🚗 Touring cars',          ['supercars','btcc','dtm','transam','barc','superrace','ctcc','rcrs']],
  ['🔥 Drag racing & pulling', ['nhra','ppl','ntpa']],
  ['🟤 Dirt & short track',    ['woo','hl','usac','chili','srx']],
  ['🏍️ Motorcycles',           ['motogp','wsbk','motoamerica','iomtt','sx','promx']],
  ['🌵 Rally & off-road',      ['wrc','dakar','nrx','score','koh','pikes']],
  ['💨 Drifting',              ['fd']],
  ['🚛 Big rigs',              ['etrc','abrr']],
  ['🏁 Club racing & karting', ['scca','skusa','fiakart']]
];
/* series buttons follow the same family order as the table (NASCAR Cup, O'Reilly, Trucks... then IndyCar, Formula...) */
(function(){
  var S=window.DG_SERIES; if(!S||!S.series) return;
  var rank={}, n=0; FAMILIES.forEach(function(f){ f[1].forEach(function(id){ rank[id]=n++; }); });
  var orig=S.series.slice();
  S.series.sort(function(a,b){
    var ra=a.id in rank?rank[a.id]:1e4+orig.indexOf(a), rb=b.id in rank?rank[b.id]:1e4+orig.indexOf(b);
    return ra-rb;
  });
})();
var ROUNDS = {supercars:1,btcc:1,dtm:1,f2:1,wsbk:1,motogp:1,gtwc:1};   // several races per weekend -> say "rounds"

function e(x){ return (typeof esc==='function') ? esc(x) : String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function ago(iso){ return (typeof hqAgo==='function') ? hqAgo(iso) : ''; }
function todayMT(){
  try { return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
  catch(_){ return new Date().toISOString().slice(0,10); }
}
function addDays(iso,n){ var d=new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function seasonOfTitle(t){ var m=String(t||'').match(/^(\d{4}(?:[–-]\d{2,4})?)\b/); return m?m[1].replace('-','–'):null; }
function seasonOfRow(r){
  if(r.season) return String(r.season);
  var m=decodeURIComponent(r.src||'').match(/\/(\d{4}(?:[–-]\d{2,4})?)_/);
  return m ? m[1].replace('-','–') : (r.start||'').slice(0,4);
}

/* who's on top: the F1 data feed when it's fresh, otherwise the Wikipedia standings the series robot reads */
function leader(s){
  var L=(typeof hqLive==='function')?hqLive(s.id):{}, A=window.DG_SERIES_AUTO||{};
  var w = (L.top&&L.top[0]) ? {name:L.top[0][1], pts:L.top[0][2], season:seasonOfTitle(L.title), at:L.st_at, src:'wiki'} : null;
  if(s.live==='f1'&&A.f1&&A.f1.standings&&A.f1.standings[0]){
    var r=A.f1.standings[0], f={name:r.name, pts:r.pts, season:String(A.f1.season), at:A.updated, round:+A.f1.round, src:'f1'};
    if(!w || !w.at || new Date(f.at)>=new Date(w.at)) return f;
  }
  return w;
}

/* the champion's name/points: Wikipedia's info box names the champion once the title is decided (Dec 16 upgrade) */
function nm(x){ return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').trim(); }
function champPts(L, ld, champ){
  if(!champ) return ld&&ld.pts;
  var c=nm(champ), last=c.split(' ').pop();
  if(ld && nm(ld.name)===c) return ld.pts;
  var r=(L.top||[]).find(function(x){ var n=nm(x[1]); return n===c || n.indexOf(c)>=0 || c.indexOf(n)>=0 || (last.length>3 && n.split(' ').pop()===last); });
  return r ? r[2] : '';
}
/* next race on the calendar for this series (next season's opener once this one is done) */
function nextRace(id){
  var D=window.DG_SCHEDULE||{}, t=todayMT();
  return (D.all||D.rows||[]).filter(function(r){ return r.sid===id && r.end>=t; })
    .sort(function(a,b){ return (a.start<b.start?-1:a.start>b.start?1:0) || String(a.race_utc||'').localeCompare(String(b.race_utc||'')); })[0] || null;
}
function nextTxt(r){
  if(!r) return '';
  var d=new Date(r.start+'T12:00:00');
  return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' · '+String(r.event||'').split(' · ')[0];
}
/* where the season stands: {kind:'final'|'finale'|'running'|'none', left, season, champ} */
function seasonState(s, ld){
  if(!ld||!ld.season) return {kind:'none'};
  var L0=(typeof hqLive==='function')?hqLive(s.id):{};
  if(s.final && String(s.final)===ld.season) return {kind:'final', season:ld.season};   // hand override in series.js: final:"2026"
  if(L0.champ && seasonOfTitle(L0.title)===ld.season) return {kind:'final', season:ld.season, champ:L0.champ};   // Wikipedia names the champion
  var D=window.DG_SCHEDULE||{}, info=((D.seasons||{})[s.id]||{})[ld.season];
  if(!info) return {kind:'none'};
  var t=todayMT(), left=(D.all||[]).filter(function(r){ return r.sid===s.id && seasonOfRow(r)===ld.season && r.end>=t; }).length;
  if(left>0) return {kind:'running', left:left, season:ld.season};
  var settled = t > addDays(info.last,1) && ld.at && ld.at.slice(0,10) > info.last;
  if(ld.src==='f1' && ld.round) settled = settled && ld.round >= info.total;   // F1 feed knows the round - make sure it's the last one
  return {kind: settled?'final':'finale', season:ld.season};
}
function toGo(s,st){
  if(st.kind!=='running'||st.left>10) return '';
  if(st.left===1) return ' <span class="hqGo">🏁 Final race next</span>';
  return ' <span class="hqGo">🏁 '+st.left+(ROUNDS[s.id]?' rounds':' races')+' to go</span>';
}
function pts(p){ return p ? ' · '+e(p)+(/^\d[\d,.]*$/.test(p)?' pts':'') : ''; }

/* one place for everything about a series' season - Racing HQ and the Race Center standings screen both use it */
window.hqSeasonInfo = function(id){
  var s=(((window.DG_SERIES||{}).series)||[]).find(function(x){ return x.id===id; }) || {id:id};
  var L=(typeof hqLive==='function')?hqLive(id):{}, ld=leader(s); if(!ld) return null;
  var st=seasonState(s,ld), champ=st.kind==='final'?(st.champ||ld.name):'';
  return {kind:st.kind, season:st.season||ld.season, left:st.left||0, champ:champ, pts:champ?champPts(L,ld,champ):ld.pts,
          leader:ld.name, next:nextRace(id), nextTxt:nextTxt(nextRace(id)), rounds:!!ROUNDS[id]};
};
function nextBit(id){ var n=nextRace(id); return n ? ' <span style="color:#aaa;font-size:12px">· next: '+e(nextTxt(n))+'</span>' : ''; }
window.hqGlanceLine = function(s){
  var L=(typeof hqLive==='function')?hqLive(s.id):{}, ld=leader(s);
  if(ld){
    var st=seasonState(s,ld);
    if(st.kind==='final'){ var cn=st.champ||ld.name; return '🏆 <b>'+e(cn)+'</b> <span class="hqChamp">'+e(st.season)+' CHAMPION</span>'+pts(champPts(L,ld,cn))+' <span class="hqGo">✅ Season finished</span>'+nextBit(s.id); }
    if(st.kind==='finale') return '🥇 '+e(ld.name)+pts(ld.pts)+' <span class="hqGo">🏁 Season finale done · final standings updating</span>';
    var extra = ld.src==='f1' && ld.round ? ' · after rd '+ld.round : '';
    return '🥇 '+e(ld.name)+' leads'+pts(ld.pts)+extra+toGo(s,st)+' <span style="color:#888">· '+ago(ld.at)+'</span>';
  }
  if(L.news&&L.news[0]) return '📰 '+e(L.news[0].t)+' <span style="color:#888">· '+e(L.news[0].d)+'</span>';
  return e(s.status);
};

window.hqGlance = function(S){
  var U=(window.DG_SERIES_LIVE||{}).updated, list=S.series||[], used={}, html='';
  var groups=FAMILIES.map(function(f){
    var rows=f[1].map(function(id){ return list.find(function(x){return x.id===id;}); }).filter(Boolean);
    rows.forEach(function(x){ used[x.id]=1; });
    return [f[0],rows];
  });
  var rest=list.filter(function(x){ return !used[x.id]; });
  if(rest.length) groups.push(['➕ More racing', rest]);
  groups.forEach(function(g){
    if(!g[1].length) return;
    html+='<tr class="hqFam"><td colspan="2">'+e(g[0])+'</td></tr>'+
      g[1].map(function(s,i){ return '<tr class="hqRow'+(i?' sub':'')+'"><td onclick="hqPick(\''+s.id+'\')">'+e(s.name)+' ›</td><td>'+window.hqGlanceLine(s)+'</td></tr>'; }).join('');
  });
  return (U?'<div class="small-note" style="margin:0 0 6px">🤖 Auto-updated '+ago(U)+' - standings from each season\'s Wikipedia page, headlines from Google News. Tap a series for its full card.</div>':'')+
    '<table class="mini glance hqGrouped"><thead><tr><th>Series</th><th>Champion / leader · what\'s happening</th></tr></thead><tbody>'+html+'</tbody></table>';
};

/* series card: champion / races-to-go banner above the buttons (keeps "racing since" in the header) */
var baseCard = window.hqCard;
if(typeof baseCard==='function'){
  window.hqCard = function(s){
    var h=baseCard(s); if(!s) return h;
    var ld=leader(s), st=ld?seasonState(s,ld):{kind:'none'}, b='';
    if(st.kind==='final'){ var cn=st.champ||ld.name, L1=(typeof hqLive==='function')?hqLive(s.id):{}, nx=nextRace(s.id);
      b='<div class="hqBanner">🏆 <b>'+e(st.season)+' Champion: '+e(cn)+'</b>'+pts(champPts(L1,ld,cn))+' · ✅ Season finished'+(nx?'<br><span style="color:#ffcc80">📅 Next race: '+e(nextTxt(nx))+'</span>':'')+'</div>'; }
    else if(st.kind==='finale') b='<div class="hqBanner">🏁 Season finale done - final standings are updating. '+e(ld.name)+' was on top going in.</div>';
    else if(st.kind==='running'&&st.left<=10) b='<div class="hqBanner">🥇 '+e(ld.name)+' leads'+pts(ld.pts)+' ·'+toGo(s,st)+'</div>';
    var at=h.indexOf('<div class="btnrow">');
    return (b&&at>0) ? h.slice(0,at)+b+h.slice(at) : h;
  };
}

/* ---------- styles ---------- */
var css = ''+
'.hqGrouped .hqFam td{background:#1d1208;color:#ff7f2a;font-weight:800;font-size:12px;letter-spacing:1px;text-transform:uppercase;padding:9px 8px 5px;border-top:2px solid #ff6600;cursor:default}'+
'.hqGrouped .hqRow.sub td:first-child{padding-left:20px}'+
'.hqGrouped .hqRow.sub td:first-child::before{content:"↳ ";color:#664020}'+
'.hqChamp{display:inline-block;background:linear-gradient(90deg,#ffb300,#ff6600);color:#000;font-weight:800;font-size:11px;letter-spacing:.5px;padding:2px 7px;border-radius:10px;margin-left:4px;vertical-align:1px}'+
'.hqGo{display:inline-block;color:#ffcc80;font-weight:700;font-size:12px;margin-left:4px}'+
'.hqBanner{background:#1d1208;border:1px solid #ff6600;border-radius:10px;padding:9px 12px;margin:8px 0;color:#ffe6cc}'+
'.dgScrollWrap{position:relative}'+
'.dgScrollWrap>.dgChipsLite{scrollbar-width:thin;scroll-behavior:smooth}'+
'.dgScrollWrap .dgArr{position:absolute;top:2px;bottom:8px;width:54px;border:0;padding:0;margin:0;cursor:pointer;display:none;z-index:3;color:#000;font-size:0;background:none}'+
'.dgScrollWrap .dgArr.r{right:0;background:linear-gradient(90deg,transparent,var(--dgFade,#1a1a1a) 55%)}'+
'.dgScrollWrap .dgArr.l{left:0;background:linear-gradient(270deg,transparent,var(--dgFade,#1a1a1a) 55%)}'+
'.dgScrollWrap .dgArr::after{content:"›";position:absolute;top:50%;transform:translateY(-50%);right:4px;width:30px;height:30px;line-height:28px;border-radius:50%;background:#ff6600;color:#000;font:800 22px/28px Poppins,sans-serif;text-align:center;box-shadow:0 0 10px rgba(255,102,0,.7)}'+
'.dgScrollWrap .dgArr.l::after{content:"‹";right:auto;left:4px}'+
'.dgScrollWrap.moreR .dgArr.r,.dgScrollWrap.moreL .dgArr.l{display:block}'+
'.dgScrollWrap.moreR .dgArr.r::after{animation:dgArrPulse 1.6s ease-in-out 3}'+
'@keyframes dgArrPulse{0%,100%{box-shadow:0 0 6px rgba(255,102,0,.6)}50%{box-shadow:0 0 18px #ff6600;transform:translateY(-50%) translateX(3px)}}'+
'.dgScrollWrap .dgMore{position:absolute;right:6px;bottom:-8px;font-size:11px;color:#ff9a4d;font-weight:700;display:none;pointer-events:none}'+
'.dgScrollWrap.moreR .dgMore{display:block}'+
'@media(max-width:600px){.hqGrouped th:last-child,.hqGrouped td:last-child{display:table-cell!important}.hqGrouped td{font-size:13px}.hqGrouped td:first-child{min-width:110px;max-width:140px}.hqGrouped .hqRow.sub td:first-child{padding-left:12px}}'+
'@media(max-width:600px){.dgScrollWrap .dgArr{width:44px}.dgScrollWrap .dgArr::after{width:26px;height:26px;font-size:19px;line-height:24px}}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

/* ---------- arrows on sideways chip rows ---------- */
function setup(row){
  if(row.__dgArr) return; row.__dgArr=1;
  var wrap=document.createElement('div'); wrap.className='dgScrollWrap';
  row.parentNode.insertBefore(wrap,row); wrap.appendChild(row);
  var l=document.createElement('button'), r=document.createElement('button'), hint=document.createElement('span');
  l.type=r.type='button'; l.className='dgArr l'; r.className='dgArr r';
  l.setAttribute('aria-label','Scroll left'); r.setAttribute('aria-label','More options to the right');
  r.title='More - tap to see the rest'; hint.className='dgMore'; hint.textContent='more ›';
  wrap.appendChild(l); wrap.appendChild(r); wrap.appendChild(hint);
  var nudged=false;
  (function(){ var n=wrap; while(n&&n.nodeType===1){ var c=getComputedStyle(n).backgroundColor; if(c&&c!=='transparent'&&!/rgba\(.*,\s*0\)$/.test(c)){ wrap.style.setProperty('--dgFade',c); break; } n=n.parentNode; } })();
  function upd(){
    var max=row.scrollWidth-row.clientWidth;
    wrap.classList.toggle('moreR', max>4 && row.scrollLeft<max-4);
    wrap.classList.toggle('moreL', row.scrollLeft>4);
    if(!nudged && max>4 && row.offsetParent){ nudged=true;   // little wiggle so people notice it scrolls
      setTimeout(function(){ if(row.scrollLeft<4){ row.scrollLeft=36; setTimeout(function(){ row.scrollLeft=0; },450); } },600); }
  }
  function page(dir){ row.scrollBy({left:dir*Math.max(160,row.clientWidth*.7),behavior:'smooth'}); }
  l.onclick=function(ev){ ev.stopPropagation(); page(-1); };
  r.onclick=function(ev){ ev.stopPropagation(); page(1); };
  row.addEventListener('scroll',upd,{passive:true});
  row.addEventListener('wheel',function(ev){       // mouse wheel up/down = slide the row sideways
    if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX) && row.scrollWidth>row.clientWidth+4){
      var max=row.scrollWidth-row.clientWidth;
      if((ev.deltaY>0&&row.scrollLeft<max)||(ev.deltaY<0&&row.scrollLeft>0)){ ev.preventDefault(); row.scrollLeft+=ev.deltaY; }
    }
  },{passive:false});
  if(window.ResizeObserver) new ResizeObserver(upd).observe(row);
  new MutationObserver(function(){                 // chips get re-drawn on every tap: keep the picked one in view
    var on=row.querySelector('.chip.on');
    if(on){ var x=on.offsetLeft-row.offsetLeft, w=on.offsetWidth;
      if(x<row.scrollLeft || x+w>row.scrollLeft+row.clientWidth) row.scrollLeft=Math.max(0,x-row.clientWidth/2+w/2); }
    upd();
  }).observe(row,{childList:true});
  addEventListener('resize',upd); upd();
}
function scan(){ document.querySelectorAll('.dgChipsLite').forEach(setup); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',scan); else scan();
new MutationObserver(function(){ scan(); }).observe(document.documentElement,{childList:true,subtree:true});
})();
