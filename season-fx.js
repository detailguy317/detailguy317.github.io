/* DG317 homepage weather + holidays. Picked in admin.html ("Homepage weather"), saved as DG_LIVE.fx. "auto" = by calendar.
   Homepage only; pauses when a page is open or the tab is hidden; lighter on phones; off for "reduce motion" visitors.
   Snow piles on the boxes and can bury the whole page - the next mouse move / tap sends a snowblower to clear it. */
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const MODES={
  snow:{base:'snow'}, christmas:{base:'snow',extra:'santa',every:[90,200]},
  newyear:{base:'confetti',extra:'horns'}, valentine:{base:'hearts'}, stpatrick:{base:'shamrocks'},
  spring:{base:'petals'}, easter:{base:'petals',extra:'bunny',every:[50,140]},
  july4:{base:'none',extra:'fireworks'}, leaves:{base:'leaves'}, halloween:{base:'leaves',extra:'bats'},
  thanksgiving:{base:'leaves',extra:'turkeys',every:[50,130],rain2:'fall'},
  superbowl:{base:'none',rain2:'pass'}, baseball:{base:'none',rain2:'baseball'}, hockey:{base:'none',rain2:'hockey',extra:'zamboni',every:[60,140]}, rain:{base:'rain',extra:'lightning',every:[180,300],storm:[390,450]}
};
let santaDir=-1, santaRuns=0, gifts=[];
const ALIAS={football:'superbowl',nfl:'superbowl',mlb:'baseball',nhl:'hockey',petals:'spring',confetti:'newyear',storm:'rain',fall:'leaves',winter:'snow'};
function easter(y){ const a=y%19,b=(y/100|0),c=y%100,d=(b/4|0),e=b%4,f=((b+8)/25|0),g=((b-f+1)/3|0),h=(19*a+b-d-g+15)%30,i=(c/4|0),k=c%4,l=(32+2*e+2*i-h-k)%7,m=((a+11*h+22*l)/451|0),mo=((h+l-7*m+114)/31|0),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da); }
function autoMode(d){ const y=d.getFullYear(), m=d.getMonth()+1, day=d.getDate(), t=new Date(y,m-1,day).getTime(), DAY=864e5;
  const es=easter(y).getTime(); const nov1=new Date(y,10,1).getDay(), thx=1+((4-nov1+7)%7)+21, thxT=new Date(y,10,thx).getTime();
  if((m===12&&day===31)||(m===1&&day===1)) return 'newyear';
  if(m===12&&day<=25) return 'christmas';
  const feb1=new Date(y,1,1).getDay(), sb=1+((7-feb1)%7)+7;           // Super Bowl = second Sunday in February
  if(m===2&&(day===sb||day===sb-1)) return 'superbowl';
  if(m===2&&day>=7&&day<=14) return 'valentine';
  if(m===3&&day>=14&&day<=17) return 'stpatrick';
  if(t>=es-6*DAY&&t<=es) return 'easter';
  if(m===7&&day<=4) return 'july4';
  if(m===10&&day>=20) return 'halloween';
  if(t>=thxT-6*DAY&&t<=thxT) return 'thanksgiving';
  if(m===12||m===1||m===2) return 'snow';
  if(m>=3&&m<=5) return 'spring';
  if(m>=9&&m<=11) return 'leaves';
  return 'off'; }

const cv=document.createElement('canvas'); cv.id='dgFx'; cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:40';
const ctx=cv.getContext('2d'); let W=0,H=0;
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0], phone=()=>innerWidth<700;
let scratches=[], storm=null, nextStorm=0, mode='off', M={}, parts=[], actors=[], sparks=[], ground=new Float32Array(1), ledges=[], on=false, raf=0, last=0, tick=0, nextExtra=0, flash=null, blower=null;
const LEAF=['#b03a1e','#d2561c','#e08a1e','#c9a227','#8f3b16','#a8641f','#7a8b2a'], PETAL=['#ffd1dc','#ffc0cb','#fff0f5','#f8bbd0'], CONF=['#ff6a00','#ffd166','#06d6a0','#4cc9f0','#ef476f','#ffffff'], HEART=['#e63946','#ff4d6d','#ff8fab','#c9184a'], USA=['#ff3b3b','#ffffff','#4d7cff','#ffd166'];
let drift=new Float32Array(1);
function size(){ const dpr=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); ground=new Float32Array(Math.ceil(W/4)+2);
  const n=ground.length, f=[rnd(.02,.035),rnd(.05,.08),rnd(.12,.18)], ph=[rnd(0,6),rnd(0,6),rnd(0,6)]; drift=new Float32Array(n);
  for(let i=0;i<n;i++){ const v=Math.sin(i*f[0]+ph[0])*.55+Math.sin(i*f[1]+ph[1])*.3+Math.sin(i*f[2]+ph[2])*.15; drift[i]=.25+.75*Math.pow(.5+.5*v,1.6); } }   // where the drifts pile highest
const COUNT=()=>({snow:phone()?80:150,leaves:phone()?14:24,petals:phone()?18:32,rain:phone()?100:180,confetti:phone()?60:110,hearts:phone()?14:24,shamrocks:phone()?14:24}[M.base]||0);

/* ---------- shapes ---------- */
const MAPLE=(()=>{ const R=[[0,-1],[.14,-.7],[.32,-.82],[.27,-.48],[.6,-.66],[.52,-.4],[.88,-.42],[.72,-.2],[.85,-.05],[.47,.08],[.52,.24],[.14,.16],[.04,.38]];
  const pts=R.concat(R.slice(1,-1).reverse().map(([x,y])=>[-x,y])); const p=new Path2D(); pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y)); p.closePath(); return p; })();
const OVAL=(()=>{ const p=new Path2D(); p.moveTo(0,-1); for(let i=0;i<=10;i++){ const a=i/10*Math.PI, r=.5+(i%2?0.04:0); p.lineTo(Math.sin(a)*r*.9,-Math.cos(a)*1+(i===10?0:0)); } p.bezierCurveTo(.2,.9,-.2,.9,0,1); for(let i=10;i>=0;i--){ const a=i/10*Math.PI, r=.5+(i%2?0.04:0); p.lineTo(-Math.sin(a)*r*.9,-Math.cos(a)); } p.closePath(); return p; })();
function heart(c,s){ c.beginPath(); c.moveTo(0,s*.3); c.bezierCurveTo(-s*1.1,-s*.4,-s*.5,-s*1.1,0,-s*.45); c.bezierCurveTo(s*.5,-s*1.1,s*1.1,-s*.4,0,s*.3); c.fill(); }
function leaf(p){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); const f=Math.cos(p.flip); ctx.scale(p.s*(Math.abs(f)<.15?.15*Math.sign(f||1):f),p.s);
  const g=ctx.createLinearGradient(-1,-1,1,1); g.addColorStop(0,p.c); g.addColorStop(1,p.c2); ctx.fillStyle=g; ctx.fill(p.k?MAPLE:OVAL);
  ctx.strokeStyle='rgba(50,20,5,.55)'; ctx.lineWidth=.06; ctx.beginPath();
  if(p.k){ ctx.moveTo(0,.38); ctx.lineTo(0,-.9); ctx.moveTo(0,.1); ctx.lineTo(.6,-.5); ctx.moveTo(0,.1); ctx.lineTo(-.6,-.5); ctx.moveTo(0,.2); ctx.lineTo(.7,-.1); ctx.moveTo(0,.2); ctx.lineTo(-.7,-.1); }
  else { ctx.moveTo(0,1); ctx.lineTo(0,-.9); for(let i=-.6;i<.7;i+=.3){ ctx.moveTo(0,i); ctx.lineTo(.35,i-.25); ctx.moveTo(0,i); ctx.lineTo(-.35,i-.25); } }
  ctx.stroke(); ctx.strokeStyle='rgba(60,30,10,.8)'; ctx.lineWidth=.08; ctx.beginPath(); ctx.moveTo(0,p.k?.38:1); ctx.lineTo(0,p.k?.75:1.25); ctx.stroke(); ctx.restore(); }

function make(top){ const b=M.base, p={x:rnd(0,W),y:top?rnd(-H,0):rnd(-60,-10),s:0,vx:0,vy:0,a:rnd(0,6.28),va:rnd(-.03,.03),flip:rnd(0,6.28),vf:rnd(.04,.12),c:'#fff'};
  if(b==='snow'){ p.s=rnd(1.2,3.4); p.vy=rnd(.5,1.3)*p.s/2+.3; p.vx=rnd(-.3,.3); }
  if(b==='rain'){ p.s=rnd(10,18); p.vy=rnd(9,13); p.vx=-1.5; }
  if(b==='leaves'){ p.s=rnd(12,20); p.vy=rnd(.8,1.5); p.vx=rnd(-.8,.5); p.c=pick(LEAF); p.c2=pick(LEAF); p.k=Math.random()<.6; p.va=rnd(-.04,.04); }
  if(b==='petals'){ p.s=rnd(4,7); p.vy=rnd(.6,1.2); p.vx=rnd(-.4,.6); p.c=pick(PETAL); }
  if(b==='confetti'){ p.s=rnd(4,8); p.vy=rnd(1.2,2.6); p.vx=rnd(-.6,.6); p.c=pick(CONF); p.va=rnd(-.2,.2); }
  if(b==='hearts'){ p.s=rnd(6,11); p.vy=-rnd(.5,1.1); p.y=top?rnd(0,H*2):H+rnd(10,60); p.vx=rnd(-.3,.3); p.c=pick(HEART); }
  if(b==='shamrocks'){ p.s=rnd(6,10); p.vy=rnd(.6,1.2); p.vx=rnd(-.4,.4); p.c=pick(['#2e9e44','#3cb84f','#1f7a33']); }
  return p; }

/* ---------- snow piles + snowblower ---------- */
const LEDGE_SEL=['.vin-box','.search-bar','.v3join'], LEDGE_MAX=12;
function readLedges(){ const old=ledges; ledges=[]; LEDGE_SEL.forEach(sel=>document.querySelectorAll(sel).forEach(el=>{ const r=el.getBoundingClientRect(); if(r.width<40||r.top<0||r.top>H) return;
  const prev=old.find(l=>l.el===el), n=Math.ceil(r.width/4)+1; ledges.push({el,x:r.left,y:r.top,w:r.width,h:(prev&&prev.h.length===n)?prev.h:new Float32Array(n)}); })); }
function pileK(){ return window.DG_FX_PILE||1; }
function landLedge(p){ for(const l of ledges){ if(p.x>l.x&&p.x<l.x+l.w&&p.y>=l.y-2&&p.y<=l.y+6&&H-ground[(p.x/4)|0]>l.y){ const i=((p.x-l.x)/4)|0;
  const cap=LEDGE_MAX*(.55+.45*Math.sin(Math.PI*i/Math.max(1,l.h.length-1))); if(l.h[i]<cap){ for(let k=-2;k<=2;k++){ const j=i+k; if(j>=0&&j<l.h.length) l.h[j]=Math.min(LEDGE_MAX,l.h[j]+(k?.18:.35)*pileK()); } return true; } } } return false; }
function growGround(){ let avg=0; for(let i=0;i<ground.length;i+=6) avg+=ground[i]; avg/=Math.ceil(ground.length/6);
  const rise=H/(8*60*30)*pileK()*1.6, fill=Math.max(0,avg/H-.35)*1.6;   // drifts grow, then everything fills in - a full screen in ~8 min of nobody touching anything
  for(let i=0;i<ground.length;i++) ground[i]=Math.min(H+12,ground[i]+rise*(drift[i]+fill)*rnd(.7,1.3));
  if(tick%10===0){ for(let i=1;i<ground.length-1;i++) ground[i]=ground[i]*.6+(ground[i-1]+ground[i+1])*.2; } }
function maxPile(){ let m=0; for(let i=0;i<ground.length;i+=4) m=Math.max(m,ground[i]); return m; }
function startBlower(){ if(blower||M.base!=='snow'||maxPile()<60) return; blower={x:-70}; }
['pointermove','pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,startBlower,{passive:true}));
function runBlower(){ const b=blower; b.x+=W/70; const ci=Math.max(0,Math.min(ground.length-1,((b.x+40)/4)|0));
  for(let i=0;i<=ci;i++){ if(ground[i]>0){ if(i>ci-6) for(let n=0;n<2;n++) sparks.push({x:b.x+30,y:H-58,vx:rnd(-5,-1.5),vy:rnd(-9,-5),life:40,c:'#fff',g:.35,r:rnd(1.5,3)}); ground[i]=0; } }
  ledges.forEach(l=>{ if(b.x+40>l.x) l.h.fill(0); });
  ctx.save(); ctx.translate(b.x,H); ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(10,-8,8,0,6.28); ctx.arc(46,-8,8,0,6.28); ctx.fill();
  ctx.fillStyle='#ff6a00'; ctx.fillRect(0,-38,52,26); ctx.fillStyle='#c94f00'; ctx.beginPath(); ctx.arc(56,-20,16,-1.57,1.57); ctx.fill();
  ctx.fillStyle='#ff8a2a'; ctx.fillRect(26,-66,8,30); ctx.beginPath(); ctx.moveTo(26,-66); ctx.lineTo(18,-72); ctx.lineTo(24,-78); ctx.lineTo(34,-66); ctx.fill();
  ctx.strokeStyle='#ddd'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(2,-36); ctx.lineTo(-22,-62); ctx.stroke(); ctx.restore();
  if(b.x>W+40) blower=null; }
function drawPile(h,x0,yb){ let top=yb; for(let i=0;i<h.length;i++) top=Math.min(top,yb-h[i]); if(top>=yb-.5) return;
  const g=ctx.createLinearGradient(0,top,0,yb); g.addColorStop(0,'#ffffff'); g.addColorStop(.35,'#f2f6fc'); g.addColorStop(1,'#cfdcee'); ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(x0,yb); ctx.lineTo(x0,yb-h[0]); for(let i=1;i<h.length;i++){ const xa=x0+(i-1)*4, xb=x0+i*4; ctx.quadraticCurveTo(xa,yb-h[i-1],(xa+xb)/2,yb-(h[i-1]+h[i])/2); }
  ctx.lineTo(x0+(h.length-1)*4,yb-h[h.length-1]); ctx.lineTo(x0+(h.length-1)*4,yb); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(160,185,220,.28)'; ctx.lineWidth=1; ctx.beginPath();                    // soft blue shadow on the downhill side of each mound
  for(let i=1;i<h.length;i++){ if(h[i]<h[i-1]-.15&&h[i]>1){ ctx.moveTo(x0+i*4,yb-h[i]+1); ctx.lineTo(x0+i*4,yb-h[i]+Math.min(10,(h[i-1]-h[i])*6)); } } ctx.stroke();
  if(h.length>20) for(let k=0;k<3;k++){ const i=(Math.random()*h.length)|0; if(h[i]>3){ ctx.fillStyle='rgba(255,255,255,.95)'; ctx.fillRect(x0+i*4,yb-h[i]+rnd(1,6),1.6,1.6); } } }   // sparkle

const t317=(x,y,px,c,o)=>{ ctx.save(); ctx.font='800 '+px+'px Poppins,Arial,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; if(o){ ctx.lineWidth=Math.max(1.5,px/5); ctx.strokeStyle=o; ctx.strokeText('317',x,y); } ctx.fillStyle=c; ctx.fillText('317',x,y); ctx.restore(); };
/* ---------- holiday actors ---------- */
function spawn(kind){
  if(kind==='santa'){ santaDir=-santaDir; const s=phone()?.7:1, d=santaDir, fly=santaRuns++%3===2;   // every 3rd trip is a mid-page fly-by
    actors.push({k:'santa',dir:d,x:d>0?-280*s:W+280*s,s,t:0,fly,y:fly?rnd(H*.38,H*.58):H-60,off:W*rnd(.3,.5),gy:null}); }
  if(kind==='turkeys') turkeyParade();
  if(kind==='zamboni'){ const r=Math.random()<.5; actors.push({k:'zam',x:r?-140:W+140,dir:r?1:-1,t:0,s:phone()?.75:1}); }
  if(kind==='bunny') actors.push({k:'bunny',x:-60,t:0,s:phone()?.8:1.1,eggs:[]});
  if(kind==='lightning'){ const pts=[[rnd(W*.15,W*.85),-10]]; while(pts[pts.length-1][1]<H*rnd(.45,.75)){ const [x,y]=pts[pts.length-1]; pts.push([x+rnd(-45,45),y+rnd(25,55)]); } flash={t:0,pts}; }
}
function santa(a){ a.t++; const v=(phone()?3:4.2)*a.dir, top=Math.max(150,H*.2), px=a.x, py=a.y; a.x+=v;
  const along=a.dir>0?a.x:W-a.x;                                                   // how far in from the side he came
  if(!a.fly&&a.gy===null){ const g=Math.min(H*.7,maxGroundAt(Math.max(0,Math.min(W-1,a.x)))); a.y=H-g-18*a.s-Math.abs(Math.sin(a.t/6))*5*a.s;   // prancing along the bottom, on top of the snow
    if(a.t%2===0&&along>0) sparks.push({x:a.x-20*a.s*a.dir,y:a.y+16*a.s,vx:-a.dir*rnd(.5,1.5),vy:rnd(-1.6,-.4),life:30,c:'#fff',g:.06,r:rnd(1.5,3)});   // snow kicked up
    if(along>a.off){ a.gy=a.y; a.gx=a.x; } }
  else if(!a.fly){ const span=(W+300*a.s)-a.off, p=Math.min(1,Math.abs(a.x-a.gx)/span), e=p*p*(3-2*p); a.y=a.gy-(a.gy-top)*e; }   // lift off and climb to the top corner
  else a.y+=Math.sin(a.t/40)*.6-.12;                                                   // mid-page fly-by, gentle climb
  const y=a.y+(a.fly?Math.sin(a.t/18)*10:0), tilt=Math.max(-.35,Math.min(.35,Math.atan2(a.y-py,Math.abs(a.x-px))));
  const ground=!a.fly&&a.gy===null;
  ctx.save(); ctx.translate(a.x,y); ctx.rotate(tilt*a.dir); ctx.scale(a.s*a.dir,a.s); ctx.shadowColor='rgba(255,170,60,.7)'; ctx.shadowBlur=10;
  for(let i=0;i<4;i++){ const cx=110+i*48, ph=a.t/(ground?2.6:4)+i;   // reindeer (galloping on the ground)
    ctx.strokeStyle='#a0703e'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx+9,4); ctx.lineTo(cx+9+Math.sin(ph)*7,15); ctx.moveTo(cx+4,4); ctx.lineTo(cx+4-Math.sin(ph)*6,15); ctx.moveTo(cx-9,4); ctx.lineTo(cx-9-Math.sin(ph)*7,15); ctx.moveTo(cx-4,4); ctx.lineTo(cx-4+Math.sin(ph)*6,15); ctx.stroke();
    ctx.fillStyle='#b9824a'; ctx.beginPath(); ctx.ellipse(cx,0,15,7,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx+10,-3); ctx.lineTo(cx+17,-12); ctx.lineTo(cx+12,-1); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+19,-13,5,3.5,.3,0,6.28); ctx.fill(); ctx.fillStyle='#e8cfa8'; ctx.beginPath(); ctx.ellipse(cx,3,9,3,0,0,6.28); ctx.fill();
    ctx.strokeStyle='#d9b98a'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(cx+17,-16); ctx.lineTo(cx+13,-25); ctx.lineTo(cx+9,-28); ctx.moveTo(cx+14,-23); ctx.lineTo(cx+19,-28); ctx.stroke(); }
  ctx.strokeStyle='#e0b040'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(36,-6); ctx.quadraticCurveTo(80,6,128,-8); ctx.stroke();
  ctx.fillStyle='#6b4423'; ctx.beginPath(); ctx.arc(-20,-14,10,0,6.28); ctx.fill();                       // toy bag
  ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.moveTo(-30,8); ctx.lineTo(-33,-12); ctx.lineTo(-18,-6); ctx.lineTo(24,-6); ctx.lineTo(34,-16); ctx.lineTo(36,8); ctx.closePath(); ctx.fill();
  ctx.shadowBlur=0; ctx.save(); ctx.scale(a.dir,1); t317(3*a.dir,1,11,'#ffd166','#7a1010'); ctx.restore(); ctx.shadowBlur=10; ctx.strokeStyle='#e0b040'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-36,14); ctx.lineTo(38,14); ctx.quadraticCurveTo(48,14,46,4); ctx.stroke();
  ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.arc(2,-16,10,0,6.28); ctx.fill(); ctx.fillStyle='#f5c6a5'; ctx.beginPath(); ctx.arc(4,-30,6,0,6.28); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(5,-26,5.5,0,3.14); ctx.fill(); ctx.fillRect(-3,-36,14,3); ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.moveTo(-2,-36); ctx.lineTo(10,-36); ctx.lineTo(14,-46); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(14,-46,2.6,0,6.28); ctx.fill();
  ctx.restore();
  if(!ground&&a.x>40&&a.x<W-40&&a.t>=(a.drop||0)){ if(a.drop){ if(gifts.length>=(phone()?14:28)){ const k=gifts.findIndex(g=>g.st==='rest'); gifts.splice(k<0?0:k,1); } dropGift(a.x-14*a.s*a.dir,y+6*a.s,(phone()?3:4.2)*a.dir*.45,a.s); } a.drop=a.t+(rnd(70,170)|0); }   // a present now and then
  if(!ground&&a.t%3===0) sparks.push({x:a.x-30*a.s*a.dir,y:y+10,vx:rnd(-1,0),vy:rnd(-.3,.6),life:50,c:pick(['#ffd166','#fff','#ffe6cc']),g:.01,r:rnd(1,2.2)});
  return a.dir>0?a.x<W+300:a.x>-300; }
/* presents: fall from the sleigh, sit on top of the snow (riding up as it piles), get blasted away by the snowblower */
const GIFT=[['#d62828','#ffd166'],['#1b7f3b','#fff'],['#2a6fdb','#ffd166'],['#ffd166','#d62828'],['#f4f4f4','#d62828'],['#7b2cbf','#c0c0c0']];
function dropGift(x,y,vx,sc){ const c=pick(GIFT), w=rnd(14,22)*sc; gifts.push({x,y,vx,vy:-1,r:rnd(-.3,.3),vr:rnd(-.08,.08),w,h:w*rnd(.7,1.05),c:c[0],rb:c[1],st:'fall',l:null,tilt:rnd(-.18,.18)}); }
function giftSurf(g){ let top=H-maxGroundAt(g.x), led=null;
  for(const l of ledges) if(g.x>l.x+4&&g.x<l.x+l.w-4){ const ly=l.y+1-(l.h[Math.max(0,Math.min(l.h.length-1,((g.x-l.x)/4)|0))]||0); if(ly<top&&g.y<=ly+4) { top=ly; led=l; } }
  return [top,led]; }
function gift(g){
  if(g.st==='fall'){ g.vy+=.28; g.x+=g.vx; g.vx*=.985; g.y+=g.vy; g.r+=g.vr; const [top,l]=giftSurf(g); if(g.y>=top){ g.y=top; g.st='rest'; g.l=l; g.r=g.tilt; for(let i=0;i<6;i++) sparks.push({x:g.x+rnd(-8,8),y:top,vx:rnd(-1.5,1.5),vy:rnd(-2.5,-.8),life:22,c:'#fff',g:.15,r:rnd(1,2.2)}); } }
  else if(g.st==='rest'){ const top=g.l?(()=>{ const l=g.l; return l.y+1-(l.h[Math.max(0,Math.min(l.h.length-1,((g.x-l.x)/4)|0))]||0); })():H-maxGroundAt(g.x);
    g.y=Math.max(70,top+3);                                                         // rides up with the snow so it never gets buried
    if(blower&&blower.x+46>(g.l?g.l.x:g.x)){ g.st='blown'; g.vx=rnd(5,10); g.vy=rnd(-11,-6); g.vr=rnd(-.35,.35); } }
  else { g.vy+=.32; g.x+=g.vx; g.y+=g.vy; g.r+=g.vr; if(g.y>H+60||g.x>W+80) return false; }
  ctx.save(); ctx.translate(g.x,g.y); ctx.rotate(g.r); const w=g.w,h=g.h;
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(-w/2+2,-h+2,w,h); ctx.fillStyle=g.c; ctx.fillRect(-w/2,-h,w,h);
  ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(-w/2,-h,w,h*.25); ctx.fillStyle=g.rb; ctx.fillRect(-w*.09,-h,w*.18,h); ctx.fillRect(-w/2,-h*.58,w,h*.16);
  ctx.beginPath(); ctx.ellipse(-w*.17,-h-w*.1,w*.18,w*.11,-.5,0,6.28); ctx.ellipse(w*.17,-h-w*.1,w*.18,w*.11,.5,0,6.28); ctx.fill(); ctx.beginPath(); ctx.arc(0,-h-w*.06,w*.08,0,6.28); ctx.fill();
  ctx.restore(); return true; }
function bunny(a){ a.t++; a.x+=phone()?2.2:2.8; const ph=a.t/11, hop=Math.abs(Math.sin(ph)), base=H-24-maxGroundAt(a.x), y=base-hop*55*a.s, sq=hop<.08?.82:1;
  if(hop<.05&&a.t%3===0&&Math.random()<.35&&a.eggs.length<8) a.eggs.push({x:a.x-10,y:base+6,c:pick(['#ff8fab','#ffd166','#4cc9f0','#06d6a0','#c77dff']),life:300});
  a.eggs=a.eggs.filter(e=>{ e.life--; ctx.globalAlpha=Math.min(1,e.life/60); ctx.fillStyle=e.c; ctx.beginPath(); ctx.ellipse(e.x,e.y,6,8,0,0,6.28); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(e.x-6,e.y); ctx.lineTo(e.x+6,e.y); ctx.stroke(); ctx.globalAlpha=1; return e.life>0; });
  ctx.save(); ctx.translate(a.x,y); ctx.scale(a.s,a.s*sq); ctx.fillStyle='#f3efe8';
  ctx.beginPath(); ctx.ellipse(0,0,18,13,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.arc(16,-11,9,0,6.28); ctx.fill();
  [[13,-30,-.15],[19,-30,.2]].forEach(([x,y2,r])=>{ ctx.fillStyle='#f3efe8'; ctx.beginPath(); ctx.ellipse(x,y2,3.8,12,r,0,6.28); ctx.fill(); ctx.fillStyle='#f4a7b9'; ctx.beginPath(); ctx.ellipse(x,y2,1.8,8,r,0,6.28); ctx.fill(); });
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(-18,-3,5.5,0,6.28); ctx.fill(); ctx.fillStyle='#222'; ctx.beginPath(); ctx.arc(20,-13,1.7,0,6.28); ctx.fill();
  ctx.fillStyle='#f4a7b9'; ctx.beginPath(); ctx.arc(25,-10,1.8,0,6.28); ctx.fill(); ctx.fillStyle='#e8e2d8'; ctx.beginPath(); ctx.ellipse(6,12,9,3,0,0,6.28); ctx.fill(); ctx.restore();
  return a.x<W+80||a.eggs.length; }
function maxGroundAt(x){ return ground[Math.max(0,Math.min(ground.length-1,(x/4)|0))]||0; }
function horn(a){ a.t++; a.x+=a.vx; a.y+=Math.sin(a.t/40)*.4; if(a.x<-80) a.x=W+60; if(a.x>W+80) a.x=-60;
  const e=Math.max(0,Math.sin(a.t/a.sp)); const N=22, seg=4.2*a.s; ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(a.r);
  ctx.fillStyle='#ffd166'; ctx.fillRect(-14*a.s,-3*a.s,14*a.s,6*a.s);       // mouthpiece
  let x=0,y=0,ang=0; for(let i=0;i<N;i++){ if(i/N>e) ang+=.55; const nx=x+Math.cos(ang)*seg, ny=y+Math.sin(ang)*seg;
    ctx.strokeStyle=i%2?'#fff':a.c; ctx.lineWidth=(6-i*.12)*a.s; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(nx,ny); ctx.stroke(); x=nx; y=ny; }
  ctx.restore(); return true; }
function bat(a){ a.t++; a.x+=a.vx; a.y+=Math.sin(a.t/15)*1.2; if(a.x>W+40) a.x=-40; if(a.x<-40) a.x=W+40; const f=Math.sin(a.t/3)*9;
  ctx.save(); ctx.translate(a.x,a.y); ctx.scale(a.vx<0?-a.s:a.s,a.s); ctx.shadowColor='rgba(255,106,0,.8)'; ctx.shadowBlur=8; ctx.fillStyle='#141414';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-10,-6-f,-24,-4-f); ctx.lineTo(-18,2); ctx.lineTo(-12,-1); ctx.lineTo(-7,5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(10,-6-f,24,-4-f); ctx.lineTo(18,2); ctx.lineTo(12,-1); ctx.lineTo(7,5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,1,4,6,0,0,6.28); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3,-4); ctx.lineTo(-2,-9); ctx.lineTo(0,-5); ctx.lineTo(2,-9); ctx.lineTo(3,-4); ctx.fill(); ctx.restore(); return true; }
function firework(a){ if(a.st==='up'){ a.y+=a.vy; a.vy+=.12; sparks.push({x:a.x,y:a.y,vx:rnd(-.3,.3),vy:rnd(.5,1),life:14,c:'#ffd9a0',g:0,r:1.2});
    if(a.vy>-1){ a.st='boom'; const c=pick(USA), n=phone()?60:100; for(let i=0;i<n;i++){ const an=i/n*6.28, sp=rnd(2,5.5); sparks.push({x:a.x,y:a.y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(55,85),c:Math.random()<.2?'#fff':c,g:.04,r:rnd(1.6,2.8)}); } }
    return true; } return false; }

/* ---------- sports + Thanksgiving actors ---------- */
function football(c,s){ c.fillStyle='#7a3e1d'; c.beginPath(); c.ellipse(0,0,14*s,8*s,0,0,6.28); c.fill(); c.strokeStyle='#fff'; c.lineWidth=1.4*s; c.beginPath(); c.moveTo(-5*s,0); c.lineTo(5*s,0);
  for(let i=-4;i<=4;i+=2){ c.moveTo(i*s,-2*s); c.lineTo(i*s,2*s); } c.stroke(); c.beginPath(); c.moveTo(-10*s,-4*s); c.lineTo(-10*s,4*s); c.moveTo(10*s,-4*s); c.lineTo(10*s,4*s); c.stroke(); }
function baseballDraw(c,s){ c.fillStyle='#f8f6f0'; c.beginPath(); c.arc(0,0,8*s,0,6.28); c.fill(); c.strokeStyle='#d62828'; c.lineWidth=1.3*s; c.beginPath(); c.arc(-11*s,0,8*s,-.9,.9); c.stroke(); c.beginPath(); c.arc(11*s,0,8*s,2.24,4.04); c.stroke(); }
function toss(kind){ const fromL=Math.random()<.5, s=phone()?.8:1.1;
  if(kind==='fall') actors.push({k:'ball',ball:'football',x:rnd(0,W),y:-20,vx:rnd(-.5,.5),vy:rnd(2,3),g:.03,a:rnd(0,6),va:rnd(-.08,.08),s});
  if(kind==='pass') actors.push({k:'ball',ball:'football',spiral:1,x:fromL?-30:W+30,y:H*rnd(.55,.8),vx:(fromL?1:-1)*rnd(7,11),vy:-rnd(8,11),g:.18,a:0,va:0,s});
  if(kind==='baseball'){ if(Math.random()<.5) actors.push({k:'ball',ball:'baseball',x:fromL?-20:W+20,y:H*rnd(.6,.85),vx:(fromL?1:-1)*rnd(8,13),vy:-rnd(9,13),g:.2,a:0,va:.2,s,trail:1});
    else actors.push({k:'ball',ball:'baseball',x:rnd(0,W),y:-20,vx:rnd(-.4,.4),vy:rnd(2.5,4),g:.04,a:0,va:.1,s}); }
  if(kind==='hockey'){ if(Math.random()<.8) actors.push({k:'puck',x:fromL?-20:W+20,y:H-rnd(10,40),vx:(fromL?1:-1)*rnd(9,15),s});
    else actors.push({k:'stick',x:fromL?-60:W+60,y:H-rnd(30,70),vx:(fromL?1:-1)*rnd(4,6),a:fromL?-.5:.5,s}); } }
function ball(a){ a.x+=a.vx; a.y+=a.vy; a.vy+=a.g; a.a=a.spiral?Math.atan2(a.vy,a.vx):a.a+a.va;
  if(a.trail&&tick%2===0) sparks.push({x:a.x,y:a.y,vx:0,vy:0,life:12,c:'rgba(255,255,255,.6)',g:0,r:3*a.s});
  ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(a.a); (a.ball==='football'?football:baseballDraw)(ctx,a.s); ctx.restore();
  return a.y<H+40&&a.x>-60&&a.x<W+60; }
function puck(a){ const ox=a.x; a.x+=a.vx; if(tick%2===0&&scratches.length<260) scratches.push({x1:ox,y1:a.y+2,x2:a.x,y2:a.y+2+rnd(-1.5,1.5)}); if(tick%2===0) sparks.push({x:a.x-Math.sign(a.vx)*8,y:a.y+3,vx:-a.vx*.15+rnd(-.5,.5),vy:-rnd(.5,2),life:16,c:'#e8f4ff',g:.12,r:rnd(1,2)});
  ctx.save(); ctx.translate(a.x,a.y); ctx.scale(a.s,a.s); ctx.fillStyle='#111'; ctx.fillRect(-11,-3,22,5); ctx.beginPath(); ctx.ellipse(0,-3,11,4,0,0,6.28); ctx.fill();
  ctx.strokeStyle='#444'; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(0,-3,11,4,0,0,6.28); ctx.stroke(); ctx.restore(); return a.x>-40&&a.x<W+40; }
function stick(a){ a.x+=a.vx; a.t=(a.t||0)+1; const sw=Math.sin(a.t/6)*.5; ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(a.a+sw); ctx.scale(a.s*(a.vx<0?-1:1),a.s);
  ctx.strokeStyle='#2b2b2b'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,-70); ctx.lineTo(0,10); ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(0,-70); ctx.lineTo(0,-58); ctx.stroke();
  ctx.fillStyle='#2b2b2b'; ctx.beginPath(); ctx.moveTo(-2,6); ctx.lineTo(24,12); ctx.lineTo(24,18); ctx.lineTo(-3,14); ctx.fill(); ctx.restore(); return a.x>-90&&a.x<W+90; }
function turkeyParade(){ const n=(rnd(3,6)|0), s=phone()?.75:1, gap=70*s;
  for(let i=0;i<n;i++) actors.push({k:'turkey',x:-60-i*gap-rnd(0,25),t:rnd(0,30),s,v:rnd(3.2,3.8)});
  actors.push({k:'farmer',x:-60-n*gap-160,t:0,s,v:3.9}); }
function turkey(a){ a.t++; a.x+=a.v; const y=H-24-maxGroundAt(a.x)-Math.abs(Math.sin(a.t/4))*4*a.s, l=Math.sin(a.t/3)*7;
  ctx.save(); ctx.translate(a.x,y); ctx.scale(a.s,a.s);
  ['#7a3b12','#c0631e','#e3a33b','#a8441a','#7a3b12'].forEach((c,i)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(-14,-14,8,22,-1.1+i*.45,0,6.28); ctx.fill(); });   // tail fan
  ctx.strokeStyle='#e0a030'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-2,8); ctx.lineTo(-2+l,22); ctx.moveTo(6,8); ctx.lineTo(6-l,22); ctx.stroke();
  ctx.fillStyle='#5a2d0c'; ctx.beginPath(); ctx.ellipse(2,0,15,12,0,0,6.28); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10,-6); ctx.quadraticCurveTo(18,-14,15,-24); ctx.lineTo(20,-24); ctx.quadraticCurveTo(22,-12,14,-2); ctx.fill();
  ctx.fillStyle='#b9c4d0'; ctx.beginPath(); ctx.arc(18,-26,5,0,6.28); ctx.fill(); ctx.fillStyle='#e0a030'; ctx.beginPath(); ctx.moveTo(22,-27); ctx.lineTo(28,-25); ctx.lineTo(22,-23); ctx.fill();
  ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.ellipse(22,-20,2,5,0,0,6.28); ctx.fill(); ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(19,-27,1.2,0,6.28); ctx.fill();
  ctx.restore(); return a.x<W+80; }
function farmer(a){ a.t++; a.x+=a.v; const base=H-24-maxGroundAt(a.x), l=Math.sin(a.t/3)*9, y=base-Math.abs(Math.sin(a.t/3))*3;   // turkey hunter with a net (no gun - kid-safe)
  ctx.save(); ctx.translate(a.x,y); ctx.scale(a.s,a.s); ctx.lineCap='round';
  ctx.strokeStyle='#2f4f86'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-2,0); ctx.lineTo(l,20); ctx.moveTo(2,0); ctx.lineTo(-l,20); ctx.stroke();      // jeans
  ctx.fillStyle='#5a3a1c'; ctx.beginPath(); ctx.ellipse(l+3,22,5,3,0,0,6.28); ctx.ellipse(-l+3,22,5,3,0,0,6.28); ctx.fill();                                 // boots
  ctx.fillStyle='#b3202a'; ctx.fillRect(-10,-34,20,36);                                                                                                         // red plaid shirt
  ctx.strokeStyle='rgba(0,0,0,.65)'; ctx.lineWidth=2; ctx.beginPath(); for(let k=-6;k<=6;k+=6){ ctx.moveTo(k,-34); ctx.lineTo(k,2); } for(let k=-28;k<=0;k+=7){ ctx.moveTo(-10,k); ctx.lineTo(10,k); } ctx.stroke();
  ctx.fillStyle='#ff6a00'; ctx.fillRect(-10,-34,6,32); ctx.fillRect(4,-34,6,32);                                                                                 // blaze orange vest
  ctx.strokeStyle='#b3202a'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(8,-30); ctx.lineTo(18,-38); ctx.stroke();                                              // arm (plaid sleeve)
  ctx.fillStyle='#f5c6a5'; ctx.beginPath(); ctx.arc(0,-42,8,0,6.28); ctx.fill(); ctx.fillStyle='#6b4a2e'; ctx.beginPath(); ctx.arc(1,-38,6,0,3.14); ctx.fill();   // face + beard
  ctx.fillStyle='#ff6a00'; ctx.beginPath(); ctx.arc(0,-46,8.5,3.14,6.28); ctx.fill(); ctx.fillRect(2,-47,13,3);                                                    // orange cap + brim
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(4,-43,1.2,0,6.28); ctx.fill(); t317(0,-50,6,'#fff'); ctx.fillStyle='#ff6a00'; ctx.fillRect(-10,-24,20,9); t317(0,-19.5,7,'#111');
  ctx.strokeStyle='#8b5a2b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(18,-38); ctx.lineTo(38,-56); ctx.stroke();                                              // net pole
  ctx.strokeStyle='#e6e6e6'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(47,-62,13,9,-.6,0,6.28); ctx.stroke(); ctx.lineWidth=1;
  ctx.beginPath(); for(let k=-10;k<=10;k+=4){ ctx.moveTo(47+k,-71); ctx.lineTo(47+k*.6,-48); } for(let k=-6;k<=6;k+=6){ ctx.moveTo(36,-62+k); ctx.lineTo(58,-62+k); } ctx.stroke();
  ctx.restore(); return a.x<W+120; }

function zam(a){ a.t++; a.x+=a.dir*(phone()?2.6:3.2); const y=H-30;
  scratches=scratches.filter(c=>a.dir>0?Math.min(c.x1,c.x2)>a.x-60:Math.max(c.x1,c.x2)<a.x+60);           // clean ice behind it
  const wx0=a.dir>0?Math.max(0,a.x-260):a.x+20, wx1=a.dir>0?a.x-20:Math.min(W,a.x+260), wg=ctx.createLinearGradient(wx0,0,wx1,0);
  wg.addColorStop(a.dir>0?0:1,'rgba(220,240,255,0)'); wg.addColorStop(a.dir>0?1:0,'rgba(220,240,255,.35)'); ctx.fillStyle=wg; ctx.fillRect(wx0,H-62,wx1-wx0,62);     // fresh wet sheen
  ctx.save(); ctx.translate(a.x,y); ctx.scale(a.s*a.dir,a.s);
  ctx.fillStyle='#e9edf2'; ctx.fillRect(-70,-34,104,34); ctx.fillStyle='#2a63c9'; ctx.fillRect(-70,-14,104,8);                 // body + blue stripe
  ctx.fillStyle='#cfd6de'; ctx.fillRect(34,-20,14,24); ctx.fillStyle='#9aa5b1'; ctx.fillRect(-82,-10,14,14);                   // front + rear conditioner
  ctx.fillStyle='#e9edf2'; ctx.fillRect(-10,-58,30,24); ctx.fillStyle='#bfe3ff'; ctx.fillRect(-6,-54,22,12);                    // cab + windshield
  ctx.fillStyle='#f5c6a5'; ctx.beginPath(); ctx.arc(4,-46,5,0,6.28); ctx.fill(); ctx.fillStyle='#d62828'; ctx.beginPath(); ctx.arc(4,-49,5.2,3.14,6.28); ctx.fill();   // driver + toque
  ctx.save(); ctx.scale(a.dir,1); t317(-36*a.dir,-24,15,'#2a63c9'); t317(4*a.dir,-51,5.5,'#fff'); ctx.restore(); ctx.fillStyle='#ff6a00'; ctx.fillRect(-60,-34,10,4); ctx.fillStyle='#222'; [-48,14].forEach(x=>{ ctx.beginPath(); ctx.arc(x,2,9,0,6.28); ctx.fill(); }); ctx.fillStyle='#888'; [-48,14].forEach(x=>{ ctx.beginPath(); ctx.arc(x,2,3.5,0,6.28); ctx.fill(); });
  ctx.restore(); if(a.t%3===0) sparks.push({x:a.x-a.dir*80*a.s,y:H-24,vx:-a.dir*rnd(.3,1),vy:-rnd(.2,.8),life:24,c:'rgba(230,245,255,.8)',g:.02,r:rnd(1,2)});
  return a.dir>0?a.x<W+160:a.x>-160; }

/* ---------- SUPER STORM (about every 7 minutes in rain mode): the whole page glows and strike after strike hits the boxes ---------- */
function boltTo(x2,y2){ const pts=[[x2+rnd(-200,200),-10]]; const n=10; for(let i=1;i<=n;i++){ const k=i/n; pts.push([pts[0][0]+(x2-pts[0][0])*k+(i<n?rnd(-38,38):0), -10+(y2+10)*k]); } return pts; }
function superStorm(){ readLedges(); const hits=[]; const N=phone()?7:12;
  for(let i=0;i<N;i++){ const l=ledges.length&&Math.random()<.7?pick(ledges):null; const x=l?rnd(l.x+20,l.x+l.w-20):rnd(W*.05,W*.95), y=l?l.y:H-rnd(0,20);
    hits.push({at:i===0?2:(rnd(4,130)|0), x, y, l, pts:boltTo(x,y), life:0}); }
  hits.sort((a,b)=>a.at-b.at); storm={t:0,hits}; }
function runStorm(){ const s=storm; s.t++; const T=150, fade=s.t<10?s.t/10:s.t>T-30?Math.max(0,(T-s.t)/30):1;
  const glow=(.18+Math.random()*.22)*fade; const g=ctx.createRadialGradient(W/2,H*.35,0,W/2,H*.35,Math.max(W,H)*.8);
  g.addColorStop(0,'rgba(200,220,255,'+(glow+.1)+')'); g.addColorStop(1,'rgba(90,120,255,'+glow*.6+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(const h of s.hits){ if(s.t<h.at) continue; h.life++; if(h.life>16) continue;
    const a=h.life<3?1:h.life<6?.3:h.life<9?.9:Math.max(0,1-(h.life-9)/7);
    if(h.life<3){ ctx.fillStyle='rgba(235,242,255,.55)'; ctx.fillRect(0,0,W,H); }
    ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle='#fff'; ctx.shadowColor='#8fb8ff'; ctx.shadowBlur=26; ctx.lineWidth=4; ctx.lineJoin='round';
    ctx.beginPath(); h.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); ctx.lineWidth=1.6; ctx.stroke();
    for(let b=0;b<2;b++){ const k=(2+Math.random()*(h.pts.length-4))|0; let [x,y]=h.pts[k]; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(x,y); for(let i=0;i<3;i++){ x+=rnd(-40,40); y+=rnd(15,35); ctx.lineTo(x,y); } ctx.stroke(); }
    if(h.l){ const r=h.l.el.getBoundingClientRect(); ctx.lineWidth=3; ctx.strokeStyle='rgba(190,215,255,.95)'; ctx.shadowBlur=30; ctx.beginPath(); ctx.roundRect?ctx.roundRect(r.left,r.top,r.width,r.height,14):ctx.rect(r.left,r.top,r.width,r.height); ctx.stroke(); }
    ctx.restore();
    if(h.life===1) for(let i=0;i<(phone()?14:24);i++) sparks.push({x:h.x,y:h.y,vx:rnd(-4,4),vy:rnd(-5,1),life:rnd(18,34),c:pick(['#fff','#cfe0ff','#ffd166']),g:.25,r:rnd(1,2.4)}); }
  if(s.t>T) storm=null; }
window.dgFxStorm=()=>{ if(M&&M.storm) superStorm(); };

/* ---------- loop ---------- */
function homeVisible(){ if(document.hidden) return false; if(document.body.classList.contains('dashOpen')) return false;
  for(const m of document.querySelectorAll('.stock-modal.show,.modal.show')) if(m.getClientRects().length) return false; return true; }
function frame(t){ raf=requestAnimationFrame(frame); if(t-last<30) return; last=t;
  if(++tick%8===0) cv.style.display=homeVisible()?'':'none'; if(tick%60===0) readLedges(); if(cv.style.display==='none') return;
  ctx.clearRect(0,0,W,H); const b=M.base;
  if(M.every&&performance.now()>nextExtra){ spawn(M.extra); nextExtra=performance.now()+rnd(M.every[0],M.every[1])*1000; }
  if(M.storm&&performance.now()>nextStorm){ superStorm(); nextStorm=performance.now()+rnd(M.storm[0],M.storm[1])*1000; }
  if(storm) runStorm();
  if(M.rain2){ const ch={fall:.006,pass:.012,baseball:.018,hockey:.022}[M.rain2]*(phone()?.6:1); if(Math.random()<ch) toss(M.rain2); }
  if(M.extra==='fireworks'&&Math.random()<(phone()?.03:.05)) actors.push({k:'fw',x:rnd(W*.1,W*.9),y:H,vy:-rnd(8.5,11.5),st:'up'});
  if(flash){ flash.t++; const a=flash.t<4?.55:flash.t<7?.05:flash.t<10?.35:Math.max(0,.35-(flash.t-10)*.03); ctx.fillStyle='rgba(220,230,255,'+a+')'; ctx.fillRect(0,0,W,H);
    if(flash.t<12){ ctx.save(); ctx.strokeStyle='#fff'; ctx.shadowColor='#9cf'; ctx.shadowBlur=18; ctx.lineWidth=3; ctx.beginPath(); flash.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); ctx.lineWidth=1.2;
      const k=(flash.pts.length/2)|0; ctx.beginPath(); ctx.moveTo(...flash.pts[k]); let [x,y]=flash.pts[k]; for(let i=0;i<4;i++){ x+=rnd(10,40); y+=rnd(20,40); ctx.lineTo(x,y); } ctx.stroke(); ctx.restore(); }
    if(flash.t>30) flash=null; }
  if(M.rain2==='hockey'){ const g=ctx.createLinearGradient(0,H-80,0,H); g.addColorStop(0,'rgba(200,230,255,0)'); g.addColorStop(1,'rgba(200,230,255,.28)'); ctx.fillStyle=g; ctx.fillRect(0,H-80,W,80);
    ctx.fillStyle='rgba(214,40,40,.35)'; ctx.fillRect(W/2-2,H-80,4,80); ctx.fillStyle='rgba(60,110,230,.35)'; ctx.fillRect(W*.25-2,H-80,4,80); ctx.fillRect(W*.75-2,H-80,4,80); }
  if(b==='snow'&&!blower) growGround();
  for(const p of parts){ p.a+=p.va; p.flip+=p.vf; p.x+=p.vx+(b!=='rain'&&b!=='confetti'?Math.sin(p.a+p.y/60)*.5:0); p.y+=p.vy;
    if(b==='snow'){ if(landLedge(p)){ Object.assign(p,make(false)); continue; } const gi=(p.x/4)|0; if(p.y>=H-(ground[gi]||0)){ Object.assign(p,make(false)); continue; } }
    else if(b==='hearts'){ if(p.y<-30){ Object.assign(p,make(false)); continue; } }
    else if(p.y>H+20){ Object.assign(p,make(false)); continue; }
    if(p.x<-20) p.x=W+10; if(p.x>W+20) p.x=-10;
    if(b==='snow'){ ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(p.x,p.y,p.s,0,6.28); ctx.fill(); }
    else if(b==='rain'){ ctx.strokeStyle='rgba(170,200,255,.45)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x+p.vx*1.5,p.y+p.s); ctx.stroke(); }
    else if(b==='leaves') leaf(p);
    else { ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle=p.c;
      if(b==='petals'){ ctx.scale(Math.cos(p.flip),1); ctx.beginPath(); ctx.ellipse(0,0,p.s,p.s*.6,0,0,6.28); ctx.fill(); }
      else if(b==='hearts') heart(ctx,p.s);
      else if(b==='shamrocks'){ for(let i=0;i<3;i++){ ctx.save(); ctx.rotate(i*2.09); ctx.translate(0,-p.s*.45); heart(ctx,p.s*.55); ctx.restore(); } ctx.strokeStyle=p.c; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(p.s*.3,p.s); ctx.stroke(); }
      else { ctx.scale(1,Math.cos(p.flip)); ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); }
      ctx.restore(); } }
  if(M.rain2==='hockey'&&scratches.length){ ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1; ctx.beginPath(); for(const c of scratches){ ctx.moveTo(c.x1,c.y1); ctx.lineTo(c.x2,c.y2); } ctx.stroke(); }
  actors=actors.filter(a=>a.k==='zam'?zam(a):a.k==='ball'?ball(a):a.k==='puck'?puck(a):a.k==='stick'?stick(a):a.k==='turkey'?turkey(a):a.k==='farmer'?farmer(a):a.k==='santa'?santa(a):a.k==='bunny'?bunny(a):a.k==='horn'?horn(a):a.k==='bat'?bat(a):a.k==='fw'?firework(a):false);
  sparks=sparks.filter(s=>{ s.x+=s.vx; s.y+=s.vy; s.vy+=s.g; s.life--; ctx.globalAlpha=Math.max(0,Math.min(1,s.life/25)); ctx.fillStyle=s.c; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.28); ctx.fill(); ctx.globalAlpha=1; return s.life>0; });
  if(b==='snow'){ for(const l of ledges) drawPile(l.h,l.x,l.y+1); drawPile(ground,0,H); if(blower) runBlower(); }
  if(gifts.length) gifts=gifts.filter(gift);
}
function stop(){ cancelAnimationFrame(raf); cv.remove(); on=false; parts=[]; actors=[]; sparks=[]; flash=null; blower=null; storm=null; scratches=[]; gifts=[]; }
/* dgFx(mode) - switch any time; dgFxShow() - bring out the holiday extra right now (Santa, bunny, lightning) */
window.dgFx=function(name){ stop(); name=String(name||'auto').toLowerCase(); name=ALIAS[name]||name; mode=name==='auto'?autoMode(new Date()):name; M=MODES[mode];
  const n=new Date(); if(mode==='christmas'&&!(n.getMonth()===11&&(n.getDate()===24||n.getDate()===25))) M=MODES.snow;   // Santa only comes out Christmas Eve + Christmas Day
  if(!M) return mode; on=true; document.body.appendChild(cv); cv.style.display=''; size(); readLedges();
  for(let i=0;i<COUNT();i++) parts.push(make(true));
  if(M.extra==='horns') for(let i=0;i<(phone()?3:6);i++) actors.push({k:'horn',x:rnd(0,W),y:rnd(H*.15,H*.75),vx:rnd(-.6,.6)||.3,r:rnd(-.6,.6),t:rnd(0,500),sp:rnd(25,45),s:rnd(.9,1.4),c:pick(CONF.slice(0,5))});
  if(M.extra==='bats') for(let i=0;i<(phone()?3:6);i++) actors.push({k:'bat',x:rnd(0,W),y:rnd(H*.1,H*.5),vx:rnd(1,2.2)*(Math.random()<.5?-1:1),t:rnd(0,100),s:rnd(.7,1.3)});
  nextExtra=performance.now()+(M.every?rnd(8,20)*1000:0); nextStorm=performance.now()+(M.storm?rnd(M.storm[0],M.storm[1])*1000:0); raf=requestAnimationFrame(frame); return mode; };
window.dgFxShow=k=>{ k=k||(M&&M.every&&M.extra); if(k&&on) spawn(k); };   // dgFxShow('santa') = test Santa any day
addEventListener('resize',()=>{ if(on){ size(); readLedges(); } });
if(!window.DG_FX_PREVIEW) addEventListener('load',()=>setTimeout(()=>dgFx((window.DG_LIVE||{}).fx||'auto'),2500));
})();
