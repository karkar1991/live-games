/* 🎨 Portrait Studio — a painter paints each viewer's profile photo, stroke by stroke.
   Gift tiers (Kar Kar's own for this game): 1–5 small · 6+ medium, skip the line · 51+ large + a dance · 101+ painted twice · 1000+ masterpiece.
   Comment (free) = a quick sketch when no gifts are waiting. The finished portrait is always the original, unedited photo. */
(function(){
const W=540,H=960,EZ={x:396,y:566};
/* real 3D background (three.js) — loads once, falls back to the 2D scene if WebGL is missing */
const BASE=(document.currentScript&&document.currentScript.src)||location.href;let G3=null,G3try=false;
function g3(a){if(!G3try){G3try=true;import(new URL('../scene3d.js',BASE).href).then(m=>{try{G3=m.create('park',{lite:a.lite})}catch(e){console.warn('3D off',e)}}).catch(e=>console.warn('3D off',e))}return G3}
const BLUR=(()=>{try{const c=document.createElement('canvas').getContext('2d');c.filter='blur(1px)';return c.filter==='blur(1px)'}catch(e){return false}})();
const SIZE=[[104,130],[120,150],[150,188],[176,220],[176,220]],BIG=[204,255];
const TCOL=['#c9b8e6','#8ecae6','#90be6d','#f9844a','#ffd166'];
const ptier=v=>v<=0?0:v<=5?1:v<=50?2:v<=100?3:4;
const FXMAP=[[/rose/i,'kiss'],[/\bgg\b/i,'confetti'],[/heart/i,'hearts'],[/donut|doughnut/i,'dance'],[/perfume|flower|bouquet|tulip/i,'petals'],[/ice ?cream/i,'rainbow'],[/corgi|dog|puppy/i,'corgi'],[/soccer|football/i,'wind'],[/firework/i,'fireworks'],[/galaxy|universe|planet|star/i,'galaxy'],[/money|gun|gold|lion|crown/i,'gold'],[/necklace|bff|friend|confetti/i,'confetti']];
const fxFor=n=>{for(const [r,k] of FXMAP)if(r.test(n||''))return k;return null};
const hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- photos ---------- */
const PH=new Map();
function photo(u){let p=PH.get(u.id);if(p)return p;p={img:null,ok:false,ver:0};const src=u.picBig||u.pic;
  if(src){const im=new Image();im.referrerPolicy='no-referrer';im.onload=()=>{p.img=im;p.ok=true;p.ver++};im.src=src}PH.set(u.id,p);return p}
function fakeFace(g,w,h,u){const hv=hash(u.name),hu=hv%360,sk=['#f1c27d','#e0ac69','#c68642','#ffdbac','#d4a373'][hv%5];
  const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,`hsl(${hu} 60% 82%)`);bg.addColorStop(1,`hsl(${(hu+50)%360} 55% 62%)`);g.fillStyle=bg;g.fillRect(0,0,w,h);
  const cx=w/2,cy=h*.42,r=w*.24;g.fillStyle=`hsl(${(hu+180)%360} 45% 45%)`;g.beginPath();g.ellipse(cx,h*1.02,w*.46,h*.3,0,0,7);g.fill();
  g.fillStyle=sk;g.fillRect(cx-r*.35,cy+r*.7,r*.7,r*.7);g.beginPath();g.arc(cx,cy,r,0,7);g.fill();
  g.fillStyle=['#2b1d14','#4a2c1a','#111','#7a4a24'][hv%4];g.beginPath();g.arc(cx,cy-r*.15,r*1.05,Math.PI*1.05,Math.PI*1.95);g.ellipse(cx,cy-r*.55,r*1.02,r*.55,0,Math.PI,0);g.fill();
  g.fillStyle='#1d1b2e';[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*r*.38,cy+r*.05,r*.1,0,7);g.fill()});
  g.fillStyle='rgba(255,120,120,.45)';[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*r*.55,cy+r*.35,r*.14,0,7);g.fill()});
  g.strokeStyle='#7a2d2d';g.lineWidth=Math.max(1.5,r*.08);g.lineCap='round';g.beginPath();g.arc(cx,cy+r*.3,r*.3,.2*Math.PI,.8*Math.PI);g.stroke()}
function makeSrc(u,w,h){const K=2,c=document.createElement('canvas');c.width=w*K;c.height=h*K;const g=c.getContext('2d');g.scale(K,K);const p=photo(u);
  if(p.ok){const im=p.img,iw=im.naturalWidth||1,ih=im.naturalHeight||1,sc=Math.max(w/iw,h/ih);g.drawImage(im,(w-iw*sc)/2,(h-ih*sc)/2,iw*sc,ih*sc)}else fakeFace(g,w,h,u);
  const sm=document.createElement('canvas');sm.width=Math.max(4,Math.round(w/9));sm.height=Math.max(4,Math.round(h/9));sm.getContext('2d').drawImage(c,0,0,sm.width,sm.height);
  const b=document.createElement('canvas');b.width=c.width;b.height=c.height;const bg=b.getContext('2d');bg.imageSmoothingEnabled=true;bg.imageSmoothingQuality='high';bg.drawImage(sm,0,0,b.width,b.height);
  return{c,b,ver:p.ver}}
function genStrokes(w,h){const A=[],R=Math.random;
  for(let i=0;i<22;i++)A.push({x:R()*w,y:R()*h,a:(R()-.5)*1.2+(R()<.5?0:Math.PI/2),l:(.35+R()*.3)*w,lw:(.15+R()*.08)*w,blur:1});
  const rows=7,cols=6;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++)A.push({x:(k+.5+(R()-.5)*.8)*w/cols,y:(r+.5+(R()-.5)*.8)*h/rows,a:(R()-.5)*1.8,l:(.16+R()*.14)*w,lw:(.06+R()*.04)*w,blur:0});
  for(let i=0;i<14;i++)A.push({x:w*(.3+R()*.4),y:h*(.2+R()*.45),a:(R()-.5)*2,l:(.08+R()*.08)*w,lw:(.025+R()*.02)*w,blur:0});
  return A}

/* ---------- painting job ---------- */
function startPaint(a,job,pass){const th=a.S.th,[w,h]=pass===2?BIG:SIZE[job.pt],art=document.createElement('canvas');art.width=w*2;art.height=h*2;
  const ag=art.getContext('2d');ag.fillStyle='#fbf7ef';ag.fillRect(0,0,art.width,art.height);
  const q=th.queue.length,base=pass===2?11:[6,8,10,12,12][job.pt];
  const cur={job,pass,w,h,art,ag,src:null,patB:null,patS:null,strokes:genStrokes(w,h),si:0,t:0,dur:base*(q>12?.6:q>6?.78:1),phase:'paint',ph:0,tip:[EZ.x,EZ.y],col:'#e63946'};
  buildPat(cur);th.cur=cur;th.lastTip=null;a.sfx.pop();return cur}
function buildPat(cur){const s=makeSrc(cur.job.u,cur.w,cur.h);cur.src=s;const m=new DOMMatrix([.5,0,0,.5,0,0]);
  cur.patB=cur.ag.createPattern(s.b,'no-repeat');cur.patS=cur.ag.createPattern(s.c,'no-repeat');try{cur.patB.setTransform(m);cur.patS.setTransform(m)}catch(e){}}
function paintStroke(cur,s){const g=cur.ag;g.save();g.setTransform(2,0,0,2,0,0);g.lineCap='round';g.strokeStyle=s.blur?cur.patB:cur.patS;
  const dx=Math.cos(s.a)*s.l/2,dy=Math.sin(s.a)*s.l/2,nx=-Math.sin(s.a),ny=Math.cos(s.a),bend=s.l*.18;
  g.globalAlpha=.96;g.lineWidth=s.lw;g.beginPath();g.moveTo(s.x-dx,s.y-dy);g.quadraticCurveTo(s.x+nx*bend,s.y+ny*bend,s.x+dx,s.y+dy);g.stroke();
  g.globalAlpha=.55;g.lineWidth=Math.max(.8,s.lw*.16);for(let k=-2;k<=2;k++){const o=k*s.lw*.3;g.beginPath();g.moveTo(s.x-dx*1.05+nx*o,s.y-dy*1.05+ny*o);g.quadraticCurveTo(s.x+nx*(bend+o),s.y+ny*(bend+o),s.x+dx*1.08+nx*o,s.y+dy*1.08+ny*o);g.stroke()}
  g.restore();return[s.x+dx,s.y+dy]}
function sketchLines(cur,k){const g=cur.ag,w=cur.w,h=cur.h;g.save();g.setTransform(2,0,0,2,0,0);g.strokeStyle='rgba(60,50,40,.35)';g.lineWidth=1.2;g.lineCap='round';
  g.beginPath();g.ellipse(w/2,h*.42,w*.24,h*.24,0,-Math.PI/2,-Math.PI/2+k*Math.PI*2);g.stroke();
  if(k>.5){g.beginPath();g.moveTo(w*.18,h);g.quadraticCurveTo(w*.5,h*.62,w*.82,h);g.stroke()}g.restore()}

/* ---------- painter character ---------- */
function ik(sx,sy,tx,ty,l1,l2,bendUp){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const md=l1+l2-1;if(d>md){tx=sx+dx/d*md;ty=sy+dy/d*md;dx=tx-sx;dy=ty-sy;d=md}
  const a=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),e=a+(bendUp?-c:c);return[[sx+Math.cos(e)*l1,sy+Math.sin(e)*l1],[tx,ty]]}
function limb(c,pts,col,w){c.lineCap='round';c.lineJoin='round';c.strokeStyle='#1d1b2e';c.lineWidth=w+5;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function drawPainter(a){const c=a.ctx,th=a.S.th,O=a.OUT,now=a.now,dance=th.dance>0,bow=th.bow>0;
  const bt=a.beat,bounce=dance?Math.abs(Math.sin(bt*Math.PI))*-16:Math.sin(now*2.2)*-2,rot=dance?Math.sin(bt*Math.PI)*.12:bow?.18*Math.sin(Math.min(1,(1.6-th.bow)/.4)*Math.PI/1)+0:0;
  const fx=188,fy=772;c.save();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(fx,fy+4,70,12,0,0,7);c.fill();
  c.translate(fx,fy);c.rotate(rot);c.translate(-fx,-fy+bounce);
  // legs
  const kick=dance?Math.sin(bt*Math.PI*2)*14:0;limb(c,[[166,640],[160-kick*.3,705],[158-kick,762]],'#2d3a5c',26);limb(c,[[210,640],[216+kick*.3,705],[220+kick,762]],'#2d3a5c',26);
  c.fillStyle='#5a3320';c.strokeStyle=O;c.lineWidth=3;[[150-kick,770],[228+kick,770]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,22,10,0,0,7);c.fill();c.stroke()});
  // torso: striped shirt
  const sx0=133,sy0=452,sw=112,sh=200;c.save();a.rr(sx0,sy0,sw,sh,34);c.clip();c.fillStyle='#fdfcf7';c.fillRect(sx0,sy0,sw,sh);c.fillStyle='#24356b';for(let y=sy0+8;y<sy0+sh;y+=18)c.fillRect(sx0,y,sw,8);c.restore();
  a.rr(sx0,sy0,sw,sh,34);c.lineWidth=3.5;c.strokeStyle=O;c.stroke();
  // apron with paint splats
  c.fillStyle='#f1dcb4';a.rr(146,512,88,150,14);c.fill();c.lineWidth=3;c.stroke();c.strokeStyle='#c9a46a';c.lineWidth=4;c.beginPath();c.moveTo(150,515);c.lineTo(168,458);c.moveTo(230,515);c.lineTo(212,458);c.stroke();
  [['#e63946',165,545,7],['#4cc9f0',205,560,6],['#ffd166',182,600,8],['#90be6d',214,620,5],['#b06cff',160,625,6]].forEach(([col,x,y,r])=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.arc(x+r,y+r*.6,r*.45,0,7);c.fill()});
  c.fillStyle='#e9c79a';a.rr(160,575,60,34,6);c.fill();c.lineWidth=2;c.strokeStyle='#b88c55';c.stroke();
  // left arm + palette
  const lw=dance?Math.sin(bt*Math.PI)*.5:0,lh=dance?[[110,400+Math.sin(bt*Math.PI)*20]]:[[118,560]];
  const LA=ik(146,478,lh[0][0],lh[0][1],52,52,false);limb(c,[[146,478],LA[0],LA[1]],'#fdfcf7',22);
  if(!dance){c.save();c.translate(LA[1][0]-6,LA[1][1]+6);c.rotate(-.35+lw);c.fillStyle='#c68b4e';c.strokeStyle=O;c.lineWidth=3;c.beginPath();c.ellipse(0,0,46,30,0,0,7);c.fill();c.stroke();c.fillStyle='#f1dcb4';c.beginPath();c.arc(22,8,7,0,7);c.fill();c.stroke();
    ['#e63946','#ffd166','#4cc9f0','#90be6d','#b06cff','#fff'].forEach((col,i)=>{const an=Math.PI*(.85+i*.27);c.fillStyle=col;c.beginPath();c.arc(Math.cos(an)*30,Math.sin(an)*17,6.5,0,7);c.fill()});c.restore()}
  c.fillStyle='#f1c27d';c.strokeStyle=O;c.lineWidth=2.5;c.beginPath();c.arc(LA[1][0],LA[1][1],10,0,7);c.fill();c.stroke();
  // right arm + brush → tip
  let tip=th.tipNow||[300,560];if(dance)tip=[285,390+Math.sin(bt*Math.PI+1)*24];
  const sh2=[232,478],ang=Math.atan2(tip[1]-sh2[1],tip[0]-sh2[0]),hand=[tip[0]-Math.cos(ang)*34,tip[1]-Math.sin(ang)*34];
  const RA=ik(sh2[0],sh2[1],hand[0],hand[1],58,56,false);limb(c,[sh2,RA[0],RA[1]],'#fdfcf7',22);
  c.lineCap='round';c.strokeStyle=O;c.lineWidth=7;c.beginPath();c.moveTo(hand[0],hand[1]);c.lineTo(tip[0],tip[1]);c.stroke();c.strokeStyle='#d9a066';c.lineWidth=4;c.stroke();
  c.fillStyle=th.cur?th.cur.col:'#e63946';c.beginPath();c.ellipse(tip[0],tip[1],6,4,ang,0,7);c.fill();c.lineWidth=1.5;c.stroke();
  c.fillStyle='#f1c27d';c.lineWidth=2.5;c.beginPath();c.arc(hand[0],hand[1],10,0,7);c.fill();c.stroke();
  // head
  const hx=192,hy=398;c.fillStyle='#f1c27d';c.fillRect(178,430,28,28);c.strokeStyle=O;c.lineWidth=3;c.strokeRect(178,430,28,28);
  c.fillStyle='#3b2416';for(let i=0;i<9;i++){const an=Math.PI*(.62+i*.22);c.beginPath();c.arc(hx+Math.cos(an)*44,hy+Math.sin(an)*36-4,15,0,7);c.fill()}
  c.fillStyle='#f1c27d';c.beginPath();c.ellipse(hx,hy,40,44,0,0,7);c.fill();c.stroke();[[-40,4],[40,4]].forEach(([dx,dy])=>{c.beginPath();c.ellipse(hx+dx,hy+dy,8,11,0,0,7);c.fill();c.stroke()});
  // beret (flies off in wind)
  const wind=th.wind>0,bx=wind?hx+90+Math.sin(now*6)*30+(4-th.wind)*40:hx-4,by=wind?hy-80+Math.cos(now*5)*20:hy-38,br=wind?now*4:-.22;
  c.save();c.translate(bx,by);c.rotate(br);c.fillStyle='#d62839';c.beginPath();c.ellipse(0,0,46,17,0,0,7);c.fill();c.stroke();c.fillStyle='#a4161a';c.beginPath();c.ellipse(0,9,40,6,0,0,Math.PI);c.fill();c.fillStyle='#d62839';c.beginPath();c.arc(-2,-17,5,0,7);c.fill();c.stroke();c.restore();
  // face looking at canvas
  const look=th.cur&&th.cur.phase==='paint'?4:0,blink=Math.sin(now*1.3)>.97;c.fillStyle=O;
  if(blink){c.lineWidth=2.5;[-15,15].forEach(d=>{c.beginPath();c.moveTo(hx+d-6,hy-2);c.lineTo(hx+d+6,hy-2);c.stroke()})}else[-15,15].forEach(d=>{c.beginPath();c.arc(hx+d+look,hy-2,4.2,0,7);c.fill()});
  c.strokeStyle=O;c.lineWidth=2.6;[-15,15].forEach(d=>{c.beginPath();c.arc(hx+d,hy-2,11,0,7);c.stroke()});c.beginPath();c.moveTo(hx-4,hy-3);c.lineTo(hx+4,hy-3);c.stroke();
  c.lineWidth=3;[-15,15].forEach(d=>{c.beginPath();c.moveTo(hx+d-9,hy-18-(dance?3:0));c.quadraticCurveTo(hx+d,hy-23-(dance?4:0),hx+d+9,hy-18);c.stroke()});
  c.fillStyle='#e0a96d';c.beginPath();c.ellipse(hx+3,hy+10,6,8,0,0,7);c.fill();
  c.fillStyle='#3b2416';c.beginPath();c.moveTo(hx,hy+20);c.bezierCurveTo(hx-14,hy+12,hx-26,hy+20,hx-30,hy+12);c.bezierCurveTo(hx-26,hy+28,hx-10,hy+26,hx,hy+23);c.bezierCurveTo(hx+10,hy+26,hx+26,hy+28,hx+30,hy+12);c.bezierCurveTo(hx+26,hy+20,hx+14,hy+12,hx,hy+20);c.fill();
  c.fillStyle='#8a2c2c';c.beginPath();c.arc(hx,hy+29,dance||bow?8:5,0,Math.PI);c.fill();
  c.fillStyle='rgba(255,110,110,.35)';[-26,26].forEach(d=>{c.beginPath();c.arc(hx+d,hy+14,7,0,7);c.fill()});
  c.restore();
  // speech bubble
}

function drawSay(a){const c=a.ctx,th=a.S.th,O=a.OUT;
  if(th.say){const s=th.say,k=Math.min(1,s.t*6);c.save();c.translate(a.S.th.sayAt?a.S.th.sayAt[0]:118,a.S.th.sayAt?a.S.th.sayAt[1]:322);c.scale(k,k);c.font=a.F(700,18);const w=Math.min(250,c.measureText(s.text).width+30);a.rr(-w/2,-20,w,40,20);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=O;c.stroke();
    c.beginPath();c.moveTo(20,18);c.lineTo(42,40);c.lineTo(34,16);c.fill();c.stroke();c.fillRect(18,13,18,6);a.txt(s.text,0,1,a.fitSize(s.text,18,w-20),'#1d1b2e','center',700);c.restore()}}
/* ---------- painter animation clips (AI video, green screen removed) ----------
   assets/painter/anim/{paint,idle,dance,done}.webm (VP9 alpha) — Safari/iPhone use *_sheet.webp sprite sheets.
   If the clips are missing, the puppet below is used. */
const ANIM={meta:null,vid:false,el:{},cur:null,prev:null,t0:0,pt0:0,fade:1,foot:[182,814],sc:.92};
function animInit(){if(ANIM.meta!==null)return;ANIM.meta=false;
  fetch('assets/painter/anim/clips.json').then(r=>r.ok?r.json():null).then(m=>{if(!m)return;const v=document.createElement('video'),ua=navigator.userAgent,safari=/^((?!chrome|chromium|android|crios|edg).)*safari/i.test(ua)||/iPhone|iPad/.test(ua);
    ANIM.vid=!safari&&!!(v.canPlayType('video/webm; codecs="vp9"')||v.canPlayType('video/webm; codecs="vp09.00.10.08"'));
    for(const k in m){if(ANIM.vid){const el=document.createElement('video');el.muted=true;el.playsInline=true;el.loop=m[k].loop;el.preload='auto';el.src='assets/painter/anim/'+k+'.webm';el.load();ANIM.el[k]=el}
      else{const im=new Image();im.src='assets/painter/anim/'+k+'_sheet.webp';ANIM.el[k]=im}}ANIM.meta=m}).catch(()=>{})}
const animReady=k=>{const e=ANIM.el[k];return!!e&&(ANIM.vid?e.readyState>=2:e.complete&&e.naturalWidth>0)};
function animSet(k,now){if(ANIM.cur===k)return;ANIM.prev=ANIM.cur;ANIM.pt0=ANIM.t0;ANIM.cur=k;ANIM.t0=now;ANIM.fade=0;
  if(ANIM.vid){const e=ANIM.el[k];try{e.currentTime=0}catch(_){}e.play().catch(()=>{});setTimeout(()=>{for(const n in ANIM.el)if(n!==ANIM.cur&&n!==ANIM.prev)ANIM.el[n].pause()},400)}}
function animBlit(c,k,t0,now,alpha){const m=ANIM.meta[k],e=ANIM.el[k],sc=ANIM.sc,x=ANIM.foot[0]-m.foot[0]*sc,y=ANIM.foot[1]-m.foot[1]*sc;c.save();c.globalAlpha=alpha;
  if(ANIM.vid)c.drawImage(e,x,y,m.w*sc,m.h*sc);else{const S=m.sheet;let f=Math.floor((now-t0)*S.fps);f=m.loop?f%S.n:Math.min(S.n-1,f);c.drawImage(e,(f%S.cols)*S.fw,Math.floor(f/S.cols)*S.fh,S.fw,S.fh,x,y,m.w*sc,m.h*sc)}c.restore()}
function drawAnim(a){animInit();if(!ANIM.meta||!['paint','idle','dance','done'].every(animReady))return false;
  const c=a.ctx,th=a.S.th,cur=th.cur,now=a.now;const want=th.dance>0?'dance':cur&&cur.phase==='show'?'done':cur&&cur.phase==='paint'?'paint':'idle';animSet(want,now);
  ANIM.fade=Math.min(1,ANIM.fade+1/12);
  c.save();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(ANIM.foot[0],ANIM.foot[1]+2,80,13,0,0,7);c.fill();c.restore();
  if(ANIM.prev&&ANIM.fade<1)animBlit(c,ANIM.prev,ANIM.pt0,now,1-ANIM.fade);animBlit(c,ANIM.cur,ANIM.t0,now,ANIM.prev?ANIM.fade:1);
  th.sayAt=[Math.min(W-130,ANIM.foot[0]+170),ANIM.foot[1]-440*ANIM.sc-10];return true}

/* ---------- painter puppet from Kar Kar's art (body, 2 arms, 4 faces) ---------- */
const RIG={feet:[200,812],sb:.53,sh:.72,sa:.36,sr:.4,
  body:{w:298,h:510,neck:[149,22],shL:[42,104],shR:[252,100]},head:{piv:[143,236]},armL:{piv:[95,32]},
  armR:{sh:[64,28],el:[64,200],tip:[68,606],cut:205}};
let ARM=null;/* brush arm split at the elbow → upper (sleeve) + forearm (hand + brush) */
function armParts(img){if(ARM&&ARM.src===img)return ARM;const cut=RIG.armR.cut,mk=(y0,y1)=>{const c=document.createElement('canvas');c.width=img.width;c.height=y1-y0;c.getContext('2d').drawImage(img,0,-y0);return c};
  ARM={src:img,up:mk(0,cut+14),fo:mk(cut-18,img.height),fo0:cut-18};return ARM}
function ik2(S,T,l1,l2){let dx=T[0]-S[0],dy=T[1]-S[1],d=Math.hypot(dx,dy)||1;const dd=Math.max(Math.abs(l1-l2)+2,Math.min(l1+l2-2,d));
  const base=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd)))),e=base-c;
  const E=[S[0]+Math.cos(e)*l1,S[1]+Math.sin(e)*l1],an2=Math.atan2(T[1]-E[1],T[0]-E[0]);return[E,[E[0]+Math.cos(an2)*l2,E[1]+Math.sin(an2)*l2]]}
function drawRig(a){const I=a.IMG,body=I['painter/body'],aR=I['painter/armR'],aL=I['painter/armL'];if(!body||!aR||!aL||!I['painter/head0'])return false;
  const c=a.ctx,th=a.S.th,bt=a.beat,now=a.now,dance=th.dance>0,bow=th.bow>0,{feet,sb,sh,sa,sr}=RIG,B=RIG.body,A=RIG.armR,parts=armParts(aR);
  const L1=(A.el[1]-A.sh[1])*sr,L2=(A.tip[1]-A.el[1])*sr;
  const breath=Math.sin(now*2.4)*.012,bounce=dance?-Math.abs(Math.sin(bt*Math.PI))*18:0;
  const bx=feet[0]-B.w/2*sb,by=feet[1]-B.h*sb+bounce,P=(px,py)=>[bx+px*sb,by+py*sb*(1+breath)-B.h*sb*breath];
  // brush target: pulled a little toward the canvas centre so the arm never over-stretches
  let tip=th.tipNow||[300,700];if(!dance&&th.cur&&th.cur.phase==='paint')tip=[EZ.x+(tip[0]-EZ.x)*.75,EZ.y+(tip[1]-EZ.y)*.75];
  // lean toward far strokes (rotate around the feet)
  const s0=P(...B.shR),far=Math.hypot(tip[0]-s0[0],tip[1]-s0[1])-(L1+L2)*.92;let rot=dance?Math.sin(bt*Math.PI)*.1:Math.max(-.05,Math.min(.16,far/260));
  th.lean=(th.lean||0)+(rot-(th.lean||0))*.12;rot=th.lean;
  const R=([x,y])=>{const dx=x-feet[0],dy=y-feet[1],cs=Math.cos(rot),sn=Math.sin(rot);return[feet[0]+dx*cs-dy*sn,feet[1]+dx*sn+dy*cs]};
  c.save();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(feet[0],feet[1]+2,78,13,0,0,7);c.fill();
  c.save();c.translate(feet[0],feet[1]);c.rotate(rot);c.translate(-feet[0],-feet[1]);
  c.save();c.translate(bx,by+B.h*sb);c.scale(sb,sb*(1+breath));c.translate(0,-B.h);c.drawImage(body,0,0,B.w,B.h);c.restore();
  // palette arm (in front of the apron)
  const sL=P(...B.shL);c.save();c.translate(sL[0],sL[1]);c.rotate(dance?-1.9+Math.sin(bt*Math.PI)*.4:.12+Math.sin(now*1.3)*.035);c.scale(sa,sa);c.drawImage(aL,-RIG.armL.piv[0],-RIG.armL.piv[1]);c.restore();
  // head + face
  let face=0;if(th.face&&th.face.t>0)face=th.face.k;else if(dance)face=2;else if(((now*.37)%1)<.05)face=1;const hd=I['painter/head'+face]||I['painter/head0'];
  const nk=P(...B.neck),tilt=dance?Math.sin(bt*Math.PI)*.18:bow?.12:th.cur&&th.cur.phase==='paint'?.06+Math.sin(now*1.7)*.03:Math.sin(now*.9)*.05;
  c.save();c.translate(nk[0],nk[1]+Math.sin(now*2.4+.6)*1.5);c.rotate(tilt);c.scale(sh,sh);c.drawImage(hd,-RIG.head.piv[0],-RIG.head.piv[1]);c.restore();
  c.restore();
  // brush arm: shoulder → elbow → brush tip (2 bones, no stretching)
  const S=R(P(...B.shR));if(dance)tip=[S[0]+50+Math.sin(bt*Math.PI)*25,S[1]-150];
  const [E,T]=ik2(S,tip,L1,L2),an1=Math.atan2(E[1]-S[1],E[0]-S[0])-Math.PI/2,an2=Math.atan2(T[1]-E[1],T[0]-E[0])-Math.PI/2;
  c.save();c.translate(E[0],E[1]);c.rotate(an2);c.scale(sr,sr);c.drawImage(parts.fo,-A.el[0],-(A.el[1]-parts.fo0));c.restore();
  c.save();c.translate(S[0],S[1]);c.rotate(an1);c.scale(sr,sr);c.drawImage(parts.up,-A.sh[0],-A.sh[1]);c.restore();
  th.brushTip=T;c.restore();th.sayAt=[Math.min(W-130,nk[0]+150),nk[1]-200];return true}

/* ---------- scene ---------- */
/* life on top of the painted background: water glints, cloud shadows, falling leaves, sun, night & rainbow */
const GLINT=Array.from({length:30},(_,i)=>({x:(i*97.3)%540,y:438+(i*37.1)%86,p:i*1.7,w:6+(i%4)*4}));
function drawArtFx(a){const c=a.ctx,th=a.S.th,now=a.now;
  if(!a.lite){c.save();c.globalCompositeOperation='lighter';a.glow(470,60,200,'rgba(255,240,190,.22)');c.restore()}
  c.save();for(const g of GLINT){const k=Math.max(0,Math.sin(now*1.6+g.p));if(k<.15)continue;const x=(g.x+now*6)%560-10;c.globalAlpha=k*.75;c.fillStyle='#fff';c.fillRect(x,g.y,g.w*k,1.6)}c.restore();
  if(!a.lite){c.save();c.fillStyle='rgba(40,25,10,.07)';for(let i=0;i<3;i++){const x=((now*9+i*260)%900)-180,y=620+i*110;c.beginPath();c.ellipse(x,y,170,46,0,0,7);c.fill()}c.restore();
    if(Math.random()<.02)a.P.push({k:'leaf',x:a.rnd(20,300),y:a.rnd(80,300),vx:a.rnd(10,40),vy:a.rnd(25,50),sway:30,ph:a.rnd(0,6),rot:a.rnd(0,6),vr:a.rnd(-2,2),l:7,c:a.pick(['#7cc243','#a6d64a','#5fa83a'])})}
  if(th.galaxy>0){const k=Math.min(1,th.galaxy,(9-th.galaxy)*2);c.fillStyle=`rgba(10,8,40,${.72*k})`;c.fillRect(0,0,W,H);th.stars.forEach(s=>{c.globalAlpha=k*(.5+.5*Math.sin(now*3+s.p));c.fillStyle='#fff';c.fillRect(s.x,s.y*.7,s.r,s.r)});c.globalAlpha=1}
  if(th.rainbow>0){c.save();c.globalAlpha=Math.min(1,th.rainbow,(6-th.rainbow)*2)*.7;['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.arc(300,470,300-i*10,Math.PI,0);c.stroke()});c.restore()}}
function drawScene(a){const c=a.ctx,th=a.S.th,now=a.now;
  const art=a.IMG['painter/bg'];if(art){c.drawImage(art,0,0,W,H);drawArtFx(a);return}
  const g=g3(a);if(g){g.render(now,{night:th.galaxy>0?Math.min(1,th.galaxy,(9-th.galaxy)*2):0,wind:th.wind>0?1:0});c.save();if(BLUR&&!a.lite)c.filter='blur(1.1px)';c.drawImage(g.canvas,0,0,W,H);c.restore();
    if(th.rainbow>0){c.save();c.globalAlpha=Math.min(1,th.rainbow,(6-th.rainbow)*2)*.75;['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.arc(270,560,300-i*10,Math.PI,0);c.stroke()});c.restore()}
    const vg=c.createLinearGradient(0,0,0,240);vg.addColorStop(0,'rgba(0,0,0,.25)');vg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=vg;c.fillRect(0,0,W,240);return}
  const sky=c.createLinearGradient(0,0,0,600);sky.addColorStop(0,'#5b3a8c');sky.addColorStop(.45,'#c45c9a');sky.addColorStop(.8,'#f6a35a');sky.addColorStop(1,'#fcd581');c.fillStyle=sky;c.fillRect(0,0,W,600);
  if(th.galaxy>0){const k=Math.min(1,th.galaxy,(9-th.galaxy)*2);c.fillStyle=`rgba(10,8,40,${.85*Math.min(1,k)})`;c.fillRect(0,0,W,600);th.stars.forEach(s=>{c.globalAlpha=Math.min(1,k)*(.5+.5*Math.sin(now*3+s.p));c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r,s.r)});c.globalAlpha=1}
  a.glow(300,560,240,'rgba(255,220,140,.55)');
  if(th.rainbow>0){c.save();c.globalAlpha=Math.min(1,th.rainbow,(6-th.rainbow)*2)*.75;['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=10;c.beginPath();c.arc(270,600,300-i*10,Math.PI,0);c.stroke()});c.restore()}
  // skyline
  c.fillStyle='rgba(70,40,90,.55)';[[0,480,40,120],[36,450,30,150],[70,500,50,100],[120,430,26,170],[150,470,44,130],[200,490,60,110],[262,455,34,145],[300,505,46,95],[350,440,30,160],[384,480,52,120],[440,460,36,140],[480,495,60,105]].forEach(([x,y,w,h])=>c.fillRect(x,y,w,h));
  c.beginPath();c.arc(222,492,26,Math.PI,0);c.fill();c.fillRect(219,450,6,20);
  // trees + hedge
  const tree=(x,y,r,col)=>{c.fillStyle='#5a3a22';c.fillRect(x-6,y,12,90);c.fillStyle=col;[[0,0,r],[-r*.6,r*.3,r*.7],[r*.6,r*.3,r*.7],[0,-r*.5,r*.75]].forEach(([dx,dy,rr])=>{c.beginPath();c.arc(x+dx,y+dy,rr,0,7);c.fill()})};
  tree(20,430,62,'#2f6b3a');tree(520,410,70,'#2f6b3a');tree(460,470,44,'#3d8b47');
  c.fillStyle='#3d8b47';c.fillRect(0,566,W,40);for(let x=0;x<W;x+=34){c.beginPath();c.arc(x+17,568,20,Math.PI,0);c.fill()}
  c.fillStyle='#ff8fab';for(let x=10;x<W;x+=46){c.beginPath();c.arc(x,575+(x%3)*4,4,0,7);c.fill()}
  // plaza
  const pl=c.createLinearGradient(0,600,0,H);pl.addColorStop(0,'#d9a77a');pl.addColorStop(1,'#a8714d');c.fillStyle=pl;c.fillRect(0,600,W,H-600);
  c.strokeStyle='rgba(90,50,30,.25)';c.lineWidth=1.5;for(let i=0;i<9;i++){const y=600+Math.pow(i/9,1.6)*360;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  for(let j=-8;j<=8;j++){c.beginPath();c.moveTo(270+j*30,600);c.lineTo(270+j*110,H);c.stroke()}
  // lamp post
  c.fillStyle='#2b2d42';c.fillRect(508,300,8,300);c.beginPath();c.arc(512,300,14,Math.PI,0);c.fill();a.glow(512,308,44,'rgba(255,220,140,.7)');c.fillStyle='#ffe8a3';c.beginPath();c.arc(512,308,8,0,7);c.fill();
}
function drawLights(a){const c=a.ctx,now=a.now;
  c.strokeStyle='rgba(40,20,20,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,104);c.quadraticCurveTo(270,150,540,104);c.stroke();
  for(let i=0;i<=14;i++){const t=i/14,x=t*540,y=104+(1-Math.pow(2*t-1,2))*23,on=(Math.floor(now*2)+i)%3!==0;if(!a.lite&&on)a.glow(x,y+5,14,'rgba(255,214,102,.7)');c.fillStyle=on?'#ffe08a':'#a88a4a';c.beginPath();c.arc(x,y+5,3.5,0,7);c.fill()}}
function drawEasel(a){const c=a.ctx,O=a.OUT,th=a.S.th,cur=th.cur,w=cur?cur.w:SIZE[1][0],h=cur?cur.h:SIZE[1][1],top=EZ.y-h/2;
  c.strokeStyle=O;c.lineWidth=4;c.fillStyle='#9c6b3f';
  [[EZ.x-62,812,EZ.x-12,EZ.y-180],[EZ.x+62,812,EZ.x+12,EZ.y-180]].forEach(([x1,y1,x2,y2])=>{c.beginPath();c.moveTo(x1-7,y1);c.lineTo(x2-5,y2);c.lineTo(x2+5,y2);c.lineTo(x1+7,y1);c.closePath();c.fill();c.stroke()});
  c.beginPath();c.moveTo(EZ.x-5,EZ.y);c.lineTo(EZ.x+40,800);c.lineTo(EZ.x+52,800);c.lineTo(EZ.x+5,EZ.y);c.fill();c.stroke();
  const shelf=EZ.y+h/2+4;a.rr(EZ.x-w/2-16,shelf,w+32,12,3);c.fill();c.stroke();
  // canvas board
  const gold=cur&&cur.pass===2;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(EZ.x-w/2+6,top+8,w,h);
  if(gold){const g=c.createLinearGradient(0,top-14,0,top+h+14);g.addColorStop(0,'#fff3b0');g.addColorStop(.5,'#d4a017');g.addColorStop(1,'#ffe169');c.fillStyle=g;a.rr(EZ.x-w/2-14,top-14,w+28,h+28,6);c.fill();c.lineWidth=3;c.stroke();if(!a.lite)a.rays(EZ.x,EZ.y,12,260,16,'rgba(255,214,102,.13)',.3)}
  c.fillStyle='#fbf7ef';c.fillRect(EZ.x-w/2,top,w,h);
  if(cur){c.drawImage(cur.art,EZ.x-w/2,top,w,h);if(cur.fin>0){c.globalAlpha=cur.fin;c.drawImage(cur.src.c,EZ.x-w/2,top,w,h);c.globalAlpha=1}}
  else{a.txt('🎨',EZ.x,EZ.y-30,40,'#fff','center',400);const L=a.T();a.txt(L.empty1,EZ.x,EZ.y+20,a.fitSize(L.empty1,14,w-10),'#5a3d2b','center',700);a.txt(L.empty2,EZ.x,EZ.y+42,a.fitSize(L.empty2,12,w-10),'#8a6d58','center',600)}
  c.lineWidth=3;c.strokeStyle=O;c.strokeRect(EZ.x-w/2,top,w,h);
  if(cur&&(cur.phase==='show')){const k=cur.t;c.save();c.globalAlpha=Math.min(1,k*4);for(let i=0;i<6;i++){const an=now(a)*1.5+i*1.05,r=Math.max(w,h)*.62;a.txt('✨',EZ.x+Math.cos(an)*r*.8,EZ.y+Math.sin(an)*r,16,'#fff','center',400)}c.restore()}
  // name plate
  if(cur){const nm='@'+a.short(cur.job.u.name,14),y=EZ.y+h/2+(gold?52:40);c.font=a.F(700,18);const pw=Math.max(140,c.measureText(nm).width+36);
    const g=c.createLinearGradient(0,y-18,0,y+18);g.addColorStop(0,'#ffe8a3');g.addColorStop(1,'#d4a017');c.fillStyle=g;a.rr(EZ.x-pw/2,y-18,pw,36,10);c.fill();c.lineWidth=3;c.strokeStyle='#7a4f00';c.stroke();a.txt(nm,EZ.x,y+1,a.fitSize(nm,18,pw-16),'#4a2c00','center',700);
    const L=a.T(),lb=(cur.pass===2?'✨ ':'')+L.size[cur.pass===2?5:cur.job.pt];c.font=a.F(700,11);const lw2=c.measureText(lb).width+16;a.pill(EZ.x-lw2/2,y-32,lw2,18,TCOL[cur.pass===2?4:cur.job.pt],O,2);a.txt(lb,EZ.x,y-22.5,11,'#1d1b2e','center',700)}}
const now=a=>a.now;
// paint table with pots
function drawTable(a){const c=a.ctx,O=a.OUT;c.fillStyle='#7a4f2a';a.rr(452,742,84,14,4);c.fill();c.strokeStyle=O;c.lineWidth=3;c.stroke();c.fillRect(462,754,8,40);c.fillRect(518,754,8,40);
  ['#e63946','#4cc9f0','#ffd166','#90be6d'].forEach((col,i)=>{const x=466+i*19;c.fillStyle='#ddd';a.rr(x-7,722,14,20,3);c.fill();c.lineWidth=2;c.stroke();c.fillStyle=col;c.fillRect(x-6,722,12,6)});
  c.strokeStyle='#d9a066';c.lineWidth=3;c.beginPath();c.moveTo(500,722);c.lineTo(492,690);c.moveTo(506,722);c.lineTo(512,694);c.stroke()}

/* ---------- gallery ---------- */
function galPos(i,n){const x=70+i*100,t=x/540;return[x,104+(1-Math.pow(2*t-1,2))*23+6]}
function drawGallery(a){const c=a.ctx,O=a.OUT,th=a.S.th;
  th.gal.forEach((g,i)=>{const [px,py]=galPos(i);let x=px,y=py,s=1;if(g.fly<1){const e=a.easeBack(g.fly);x=lerp(g.fx,px,e);y=lerp(g.fy,py,Math.min(1,g.fly*1.2));s=lerp(g.fs,1,g.fly)}
    const h=(g.gold?84:72)*s,w=h*.8,sw=Math.sin(a.now*1.2+i)*.04;c.save();c.translate(x,y);c.rotate(sw);
    c.strokeStyle='rgba(40,20,20,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,0);c.lineTo(-w*.35,12);c.moveTo(0,0);c.lineTo(w*.35,12);c.stroke();
    const fr=g.gold?'#e0b02a':['#8a5a3c','#6b8fb0','#5f8f4e','#c0603a','#d4a017'][g.pt];c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-w/2-4,16,w+8,h+8);c.fillStyle=fr;c.fillRect(-w/2-6,10,w+12,h+12);c.lineWidth=2.5;c.strokeStyle=O;c.strokeRect(-w/2-6,10,w+12,h+12);
    c.drawImage(g.art,-w/2,16,w,h);c.lineWidth=1.5;c.strokeRect(-w/2,16,w,h);
    a.txt(a.short(g.u.name,9),0,h+32,10,'#fff','center',700,3);if(a.S.crowns.has(g.u.id))a.crown(0,6,.7);c.restore()})}

/* ---------- queue column ---------- */
function drawQueue(a){const c=a.ctx,O=a.OUT,th=a.S.th,L=a.T(),q=th.queue;
  const lab=`${a.num(q.length)} ${L.waiting}`;c.font=a.F(700,13);const lw=Math.max(c.measureText(lab).width,c.measureText(L.skip).width)+20;
  a.rr(10,256,lw,40,12);c.fillStyle='rgba(30,16,10,.78)';c.fill();c.lineWidth=2;c.strokeStyle='#ffd166';c.stroke();a.txt(lab,20,269,13,'#fff','left',700);a.txt(L.skip,20,286,10,'#ffd166','left',600);
  const slot=(u,pt,x,y,r,tag)=>{c.fillStyle='#fff';c.beginPath();c.arc(x,y,r+3,0,7);c.fill();c.lineWidth=2;c.strokeStyle=O;c.stroke();a.drawAv(u,x,y,r,TCOL[pt],3);
    const sl=L.size[pt].toUpperCase();c.font=a.F(700,9);const sw=c.measureText(sl).width+10;a.pill(x-sw/2,y-r-12,sw,14,TCOL[pt],O,1.5);a.txt(sl,x,y-r-4.5,9,'#1d1b2e','center',700);
    if(tag){a.pill(x-22,y+r-2,44,16,'#ffd166',O,1.5);a.txt(tag,x,y+r+6,10,'#3b2416','center',700)}};
  if(th.cur)slot(th.cur.job.u,th.cur.pass===2?4:th.cur.job.pt,42,340,26,L.now);
  if(q[0])slot(q[0].u,q[0].pt,42,420,20,L.next);
  const rest=q.slice(1,1+27);rest.forEach((j,i)=>{const col=i%3,row=Math.floor(i/3),x=20+col*23,y=474+row*30;a.drawAv(j.u,x,y,10,TCOL[j.pt],j.pt?2.5:1.5);
    if(j.pt>=2){c.fillStyle=TCOL[j.pt];c.beginPath();c.arc(x+8,y-8,4,0,7);c.fill()}});
  if(q.length>28)a.txt('+'+a.num(q.length-28),42,474+9*30+2,12,'#fff','center',700,3)}

/* ---------- gift menu ticker ---------- */
function drawTicker(a){const c=a.ctx,L=a.T(),th=a.S.th,y=230;c.save();a.rr(96,y-15,W-106,30,15);c.fillStyle='rgba(255,248,230,.94)';c.fill();c.lineWidth=2.5;c.strokeStyle='#7a4f00';c.stroke();c.clip();
  c.font=a.F(700,13);const s=L.menu.join('     •     ')+'     •     ',w=c.measureText(s).width,off=(a.now*55)%w;
  for(let x=96-off;x<W;x+=w)a.txt(s,x+14,y+1,13,'#4a2c00','left',700);c.restore();
  a.rr(10,y-15,92,30,15);c.fillStyle='#d62839';c.fill();c.lineWidth=2.5;c.strokeStyle='#7a4f00';c.stroke();a.txt(L.menuTitle,56,y+1,a.fitSize(L.menuTitle,13,80),'#fff','center',700)}

/* ---------- HUD ---------- */
function drawHud(a){const c=a.ctx,L=a.T(),th=a.S.th,O=a.OUT;
  const t=L.title,sw=300,sx=W/2-sw/2;c.strokeStyle='#5a3a22';c.lineWidth=3;c.beginPath();c.moveTo(sx+40,0);c.lineTo(sx+50,26);c.moveTo(sx+sw-40,0);c.lineTo(sx+sw-50,26);c.stroke();
  const g=c.createLinearGradient(0,22,0,78);g.addColorStop(0,'#c98a4b');g.addColorStop(1,'#8a5a2b');c.fillStyle=g;a.rr(sx,22,sw,54,14);c.fill();c.lineWidth=4;c.strokeStyle='#4a2c12';c.stroke();
  c.strokeStyle='#f1c27d';c.lineWidth=1.5;a.rr(sx+6,28,sw-12,42,10);c.stroke();a.txt(t,W/2,50,a.fitSize(t,26,sw-30),'#fff3d6','center',700,4);
  a.pill(14,30,96,32,'rgba(30,16,10,.78)','#ffd166',2);a.txt('🖼 '+a.num(th.done),62,46.5,15,'#fff','center',700);
  const top=a.topList();top.forEach((e,k)=>{const x=W-30-k*30;a.drawAv(e.u,x,46,13,['#ffd166','#d9d9d9','#cd7f32'][k],3);if(e.crown)a.crown(x,28,.7)});
  if(th.tip){const tp=th.tip,k=Math.min(1,tp.t*5)*Math.min(1,(2.6-tp.t)*3);c.save();c.globalAlpha=Math.max(0,k);c.font=a.F(700,15);const w=c.measureText(tp.text).width+28;a.pill(EZ.x-w/2+20,276,w,32,'#d62839',O,2.5);a.txt(tp.text,EZ.x+20,292.5,15,'#fff','center',700);c.restore()}
  const hl=L.help;a.pill(14,H-46,W-28,34,'rgba(122,79,0,.94)',O,2);a.txt(hl,W/2,H-28.5,a.fitSize(hl,13,W-50),'#fff','center',700)}

/* ---------- corgi ---------- */
function drawCorgi(a){const c=a.ctx,k=a.S.th.corgi;if(!k)return;const img=a.IMG['painter/corgi'];if(img){const fw=img.width/4,fh=img.height,f=Math.floor(a.now*12)%4,h=96,w=fw*h/fh,bob=Math.abs(Math.sin(a.now*12*Math.PI/2))*-4;c.save();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(k.x,842,w*.38,7,0,0,7);c.fill();c.drawImage(img,f*fw,0,fw,fh,k.x-w/2,842-h+bob,w,h);c.restore();a.txt(a.short(k.u.name,10),k.x,856,11,'#fff','center',700,3);return}const x=k.x,y=850,st=Math.sin(a.now*20)*4,O=a.OUT;c.save();c.translate(x,y);c.scale(-1,1);
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,22,36,6,0,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle=O;c.fillStyle='#e8954a';
  [[-20,st],[-8,-st],[12,st],[24,-st]].forEach(([lx,o])=>{c.fillRect(lx-3,8,7,12+o*.3)});
  c.beginPath();c.ellipse(0,0,34,16,0,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(-8,6,18,8,0,0,7);c.fill();
  c.fillStyle='#e8954a';c.beginPath();c.arc(-36,-12,15,0,7);c.fill();c.stroke();[[-44,-30],[-30,-32]].forEach(([ex,ey])=>{c.beginPath();c.moveTo(ex-6,ey+12);c.lineTo(ex,ey);c.lineTo(ex+6,ey+12);c.fill();c.stroke()});
  c.fillStyle='#fff';c.beginPath();c.ellipse(-44,-6,8,6,0,0,7);c.fill();c.fillStyle=O;c.beginPath();c.arc(-50,-8,2.5,0,7);c.arc(-38,-15,2,0,7);c.fill();c.restore();
  a.txt(a.short(k.u.name,10),x,y+38,11,'#fff','center',700,3)}

/* ---------- logic ---------- */
function enqueue(a,u,v,isGift){const th=a.S.th;if(th.cur&&th.cur.job.u.id===u.id&&th.cur.phase!=='fly'){if(isGift)upgradeCur(a,v);return th.cur.job}
  let j=th.queue.find(x=>x.u.id===u.id);if(!j){if(!isGift&&(th.queue.length>=70||!th.free))return null;j={u,v:0,pt:0,seq:++th.seq,huge:false};th.queue.push(j);photo(u)}
  if(isGift){j.v+=v;j.pt=Math.max(j.pt,ptier(j.v))}th.queue.sort((x,y)=>y.pt-x.pt||x.seq-y.seq);return j}
function upgradeCur(a,v){const th=a.S.th,j=th.cur.job,old=j.pt;j.v+=v;j.pt=Math.max(j.pt,ptier(j.v));if(j.pt>=4&&!j.twice)j.twice=true;if(j.pt>=3&&old<3)th.danceAfter=true}
function nextJob(a){const th=a.S.th;if(th.queue.length)startPaint(a,th.queue.shift(),1);else th.cur=null}
function finishPass(a){const th=a.S.th,cur=th.cur;cur.ag.save();cur.ag.globalAlpha=1;cur.ag.drawImage(cur.src.c,0,0);cur.ag.restore();cur.fin=0;cur.phase='show';cur.t=0;
  th.say={text:a.pick(a.T().done),t:0};th.bow=1.6;th.face={k:a.pick([1,2]),t:2.2};a.sfx.chime();a.burst(EZ.x,EZ.y,cur.pass===2?90:40);
  if(cur.job.pt>=3||th.danceAfter){th.dance=Math.max(th.dance,3.5);th.danceAfter=false}
  if(cur.pass===2||(!cur.job.twice&&cur.job.pt<4))a.announce(a.say2(a.T().sayDone,{name:cur.job.u.name}),3);
  if(cur.pass===2&&cur.job.huge){a.S.banner={big:a.T().master,sub:'👑 '+a.short(cur.job.u.name,14),t:0,dur:4,col:'#ffd166'};a.photoRain(cur.job.u,30);a.S.flash=.6;a.S.shake=.5;a.drop&&a.drop()}}
function toGallery(a){const th=a.S.th,cur=th.cur;th.gal.unshift({u:cur.job.u,art:cur.art,pt:cur.pass===2?4:cur.job.pt,gold:cur.pass===2,fly:0,fx:EZ.x,fy:EZ.y-cur.h/2-10,fs:cur.h/72});if(th.gal.length>5)th.gal.length=5;th.done++;
  const j=cur.job;if(cur.pass===1&&(j.twice||j.pt>=4)){startPaint(a,j,2);th.say={text:a.T().again,t:0}}else nextJob(a)}
function doFx(a,k,u){const th=a.S.th,P=a.P,L=a.T(),lite=a.lite,n=x=>lite?Math.ceil(x/3):x;
  if(k==='kiss'){th.say={text:a.pick(L.words),t:0};for(let i=0;i<8;i++)P.push({k:'heart',c:'#ff4d6d',x:150+a.rnd(-20,20),y:330,vx:a.rnd(-40,40),vy:a.rnd(-90,-50),l:1.6,s:1.3})}
  if(k==='confetti')for(let i=0;i<n(90);i++)P.push({k:'conf',x:a.rnd(0,W),y:a.rnd(-200,0),vx:a.rnd(-30,30),vy:a.rnd(80,180),g:20,rot:a.rnd(0,6),vr:a.rnd(-6,6),ph:a.rnd(0,6),l:6,c:a.pick(['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93','#fff'])});
  if(k==='hearts')for(let i=0;i<n(36);i++)P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#ffb3c6']),x:a.rnd(20,W-20),y:a.rnd(-300,0),vx:0,vy:a.rnd(70,140),sway:20,ph:a.rnd(0,6),l:8,s:a.rnd(1.2,2)});
  if(k==='petals')for(let i=0;i<n(30);i++)P.push({k:'emoji',e:a.pick(['🌸','🌷','🌺']),x:a.rnd(0,W),y:a.rnd(-300,0),vx:a.rnd(-10,20),vy:a.rnd(50,100),sway:30,ph:a.rnd(0,6),rot:0,vr:a.rnd(-2,2),l:9,s:a.rnd(14,22)});
  if(k==='dance')th.dance=Math.max(th.dance,4);
  if(k==='rainbow'){th.rainbow=6;for(let i=0;i<12;i++)a.burst(EZ.x+a.rnd(-80,80),EZ.y+a.rnd(-100,100),8,['#ff595e','#ffca3a','#8ac926','#1982c4','#6a4c93'])}
  if(k==='corgi')th.corgi={x:-60,u};
  if(k==='wind'){th.wind=4;for(let i=0;i<n(30);i++)P.push({k:'emoji',e:'🍃',x:a.rnd(-200,0),y:a.rnd(250,800),vx:a.rnd(220,360),vy:a.rnd(-20,20),sway:40,ph:a.rnd(0,6),rot:0,vr:a.rnd(-6,6),l:4,s:a.rnd(14,20)})}
  if(k==='fireworks')th.fw=3;
  if(k==='galaxy')th.galaxy=9;
  if(k==='gold')for(let i=0;i<n(60);i++)P.push({k:'star',c:a.pick(['#ffd166','#fff3b0','#ffe169']),x:a.rnd(0,W),y:a.rnd(-300,0),vx:0,vy:a.rnd(90,170),sway:15,ph:a.rnd(0,6),l:7,s:a.rnd(3,6)});
  if(k&&L.fxTip[k])th.tip={text:L.fxTip[k],t:0}}

LiveGame.register({
 id:'painter',icon:'🎨',audience:'intl',custom:true,name:{mm:'ပန်းချီ စတူဒီယို',en:'Portrait Studio'},
 music:{bpm:100,key:65,mode:'major',prog:[0,5,3,4],lead:'triangle',arp:'sine',bass:'triangle',drums:'groove',swing:1,density:.45,pad:'sine'},
 art:['bg.jpg','body','armL','armR','head0','head1','head2','head3','corgi'],
 colors:{page:{bg:'#1a0f0a',card:'#2a1a12',line:'#4a2f20',btn:'#3a2418',accent:'#d62839',mute:'#e9c79a'}},
 TX:{
  mm:{title:'🎨 ပန်းချီ စတူဒီယို',waiting:'ယောက် စောင့်နေ',skip:'6+ coins ဆို ရှေ့ကျော်',now:'ဆွဲနေ',next:'နောက်',menuTitle:'🎁 GIFT',
   size:['Sketch','Small','Medium','Large','x2','Masterpiece'],
   menu:['💬 Comment = Sketch ပုံကြမ်း','🌹 1–5 coins = ပုံသေး','6+ coins = ပုံလတ် + တန်းကျော်','51+ = ပုံကြီး + ဆရာ ကပြမယ်','101+ = ပုံ ၂ ခါ ဆွဲ','🍩 Doughnut = ကပြ','🎉 GG = စက္ကူပန်း','🫰 Heart = နှလုံးမိုး','🐶 Corgi = ခွေးလေး ပြေး','🍦 Ice Cream = သက်တံ့','🌌 Galaxy = ကြယ်စုံည','⚽ Soccer = လေတိုက်'],
   help:'💬 Comment = ပုံကြမ်း   🎁 Gift = ပုံကြီး + ရှေ့ကျော်   ❤️ = အချစ်',
   empty1:'Comment ရေးရင် ဆွဲပေးမယ်',empty2:'Gift ပေးရင် ရှေ့ကျော်',done:['ပြီးပါပြီ!','လှလိုက်တာ!','အလန်းစား!'],again:'နောက်တစ်ခါ ထပ်ဆွဲမယ်!',master:'MASTERPIECE!',
   words:['လှလိုက်တာ!','ချစ်စရာလေး!','အရမ်းမိုက်!','ကျေးဇူးပါ!'],
   fxTip:{kiss:'🌹 ကျေးဇူးပါ!',confetti:'🎉 စက္ကူပန်း!',hearts:'💖 နှလုံးမိုး!',dance:'💃 ဆရာ ကပြမယ်!',petals:'🌸 ပန်းပွင့်မိုး!',rainbow:'🌈 သက်တံ့!',corgi:'🐶 ခွေးလေး ရောက်လာပြီ!',wind:'💨 လေတိုက်ပြီ!',fireworks:'🎆 မီးပန်း!',galaxy:'🌌 ကြယ်စုံည!',gold:'✨ ရွှေမိုး!'},
   sayDone:'{name} ရေ ပုံ ပြီးပါပြီ',sayGift:['','{name} ရေ {gift} အတွက် ကျေးဇူးပါ၊ ပုံလေး ဆွဲပေးမယ်နော်','{name} ရေ ကျေးဇူးပါ၊ တန်းကျော်ပြီး ရှေ့ရောက်ပြီ','ဝိုး {name} ရေ ပုံကြီး ဆွဲပေးမယ်၊ ဆရာ ကပြမယ်!','အံ့သြစရာ! {name} ရေ ပုံ နှစ်ခါ ဆွဲပေးမယ်!']},
  en:{title:'🎨 PORTRAIT STUDIO',waiting:'waiting',skip:'6+ coins skip ahead',now:'NOW',next:'NEXT',menuTitle:'🎁 GIFT',
   size:['Sketch','Small','Medium','Large','x2','Masterpiece'],
   menu:['💬 Comment = free sketch','🌹 1–5 coins: small portrait','6+ coins: medium – skip the line!','51+ coins: LARGE + a dance','101+ coins: painted twice','🍩 Doughnut = dance','🎉 GG = confetti','🫰 Heart = love rain','🐶 Corgi = puppy run','🍦 Ice Cream = rainbow','🌌 Galaxy = starry night','⚽ Soccer = wind'],
   help:'💬 Comment = sketch   🎁 Gift = bigger portrait + skip   ❤️ = love',
   empty1:'Comment to get painted',empty2:'Gift to skip the line',done:['Voilà!','Magnifique!','Bravo!'],again:'One more time!',master:'MASTERPIECE!',
   words:['Magnifique!','Bonjour!','Très bien!','Merci!','Ooh là là!'],
   fxTip:{kiss:'🌹 Merci!',confetti:'🎉 Confetti!',hearts:'💖 Love rain!',dance:'💃 Dance time!',petals:'🌸 Flower rain!',rainbow:'🌈 Rainbow!',corgi:'🐶 Puppy run!',wind:'💨 Windy!',fireworks:'🎆 Fireworks!',galaxy:'🌌 Starry night!',gold:'✨ Gold rain!'},
   sayDone:'Voilà! {name}, your portrait is ready!',sayGift:['','Thank you {name} for the {gift}! A portrait for you.','Thanks {name}! You skipped the line!','Wow {name}! A large portrait and a dance!',"Incredible {name}! You'll be painted twice!"]}},
 comments:['me me me 🙏','paint me pls','so cool 😍','hi from Thailand 👋','ဆွဲပေးပါ 🎨'],
 init(a){Object.assign(a.S.th,{queue:[],cur:null,gal:[],seq:0,done:0,dance:0,bow:0,wind:0,rainbow:0,galaxy:0,fw:0,corgi:null,say:null,tip:null,free:true,danceAfter:false,tipNow:[300,640],
   stars:Array.from({length:90},(_,i)=>({x:(i*137.5)%540,y:(i*71.3)%580,r:(i%3)*.6+.8,p:i}))})},
 someUser(a){const q=a.S.th.queue;return q.length?a.pick(q).u:null},
 on(a,type,u,o){const th=a.S.th,L=a.T();
  if(type==='join'){if(enqueue(a,u,0,false)&&!o.silent){a.sfx.pop();a.sayWelcome(u)}return}
  if(type==='comment'){enqueue(a,u,0,false);return}
  if(type==='like'){if(!a.lite)for(let i=0;i<Math.min(5,o.count);i++)a.P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#ffd166']),x:EZ.x+a.rnd(-60,60),y:EZ.y+a.rnd(-40,40),vx:a.rnd(-20,20),vy:a.rnd(-80,-40),l:1.4});return}
  if(type==='follow'){enqueue(a,u,0,false);th.say={text:L.words[3]||'Merci!',t:0};a.burst(150,330,30,['#ffd166','#fff']);return}
  if(type==='share'){for(let i=0;i<10;i++)a.burst(a.rnd(60,480),a.rnd(300,700),6);return}
  if(type==='gift'){const pt=ptier(o.v);enqueue(a,u,o.v,true);const j=th.queue.find(x=>x.u.id===u.id)||(th.cur&&th.cur.job.u.id===u.id?th.cur.job:null);
   if(j&&o.v>=1000){j.huge=true;j.twice=true;j.pt=4}if(j&&j.pt>=4)j.twice=true;
   a.announce(a.say2(L.sayGift[Math.max(1,pt)],{name:u.name,gift:o.name}),4+pt);th.face={k:pt>=3?3:2,t:1.4};a.sfx.fan(Math.min(4,pt));
   const k=fxFor(o.name);doFx(a,k,u);
   if(pt>=2&&!k)a.burst(42,420,30);if(o.v>=1000){a.S.banner={big:'👑 '+a.short(u.name,14),sub:o.emoji+' '+o.name,t:0,dur:3,col:'#ffd166'};a.photoRain(u,24);a.S.shake=.6}
   if(!th.cur)nextJob(a);return}
  if(type==='fill'){for(let i=0;i<10;i++){const n=['MgMg','Su Su','Ko Aung','Thiri','Jessi','Tom','Aye Aye','Nilar','Leo','Mia'][i];enqueue(a,a.U({id:'fill_'+n+Math.random(),name:n}),0,false)}if(!th.cur)nextJob(a);return}
  if(type==='control'&&o.action==='launch'&&th.cur&&th.cur.phase==='paint'){th.cur.t=th.cur.dur}},
 update(a,dt){const th=a.S.th;
  ['dance','bow','wind','rainbow','galaxy','fw'].forEach(k=>th[k]=Math.max(0,th[k]-dt));if(th.face)th.face.t-=dt;
  if(th.say){th.say.t+=dt;if(th.say.t>2.4)th.say=null}if(th.tip){th.tip.t+=dt;if(th.tip.t>2.6)th.tip=null}
  if(th.corgi){th.corgi.x+=240*dt;if(th.corgi.x>W+80)th.corgi=null}
  if(th.fw>0&&Math.random()<dt*4)a.burst(a.rnd(60,480),a.rnd(140,380),50);
  th.gal.forEach(g=>{if(g.fly<1)g.fly=Math.min(1,g.fly+dt*1.3)});
  if(!th.cur&&th.queue.length)nextJob(a);
  const cur=th.cur;let tip=[262+Math.sin(a.now*1.5)*8,700+Math.cos(a.now*1.7)*6];
  if(cur){const ph=cur.src.ver;if(cur.phase==='paint'&&photo(cur.job.u).ver!==ph)buildPat(cur);
   if(cur.phase==='paint'){if(th.dance<=0)cur.t+=dt;const f=cur.t/cur.dur,N=cur.strokes.length;
    if(f<.1)sketchLines(cur,f/.1);
    const want=Math.min(N,Math.floor(Math.max(0,(f-.1)/.72)*N));while(cur.si<want){const e=paintStroke(cur,cur.strokes[cur.si]);cur.lastTip=e;cur.si++;if(cur.si%5===0)cur.col=a.pick(['#e63946','#4cc9f0','#ffd166','#90be6d','#b06cff','#f4a261'])}
    if(cur.lastTip)tip=[EZ.x-cur.w/2+cur.lastTip[0]+Math.sin(a.now*30)*3,EZ.y-cur.h/2+cur.lastTip[1]+Math.cos(a.now*26)*3];else tip=[EZ.x-cur.w*.2+Math.sin(a.now*9)*cur.w*.2,EZ.y-cur.h*.1+Math.cos(a.now*7)*cur.h*.2];
    cur.fin=f>.85?Math.min(1,(f-.85)/.15):0;if(f>=1)finishPass(a)}
   else if(cur.phase==='show'){if(th.dance<=0||cur.t<1)cur.t+=dt;if(cur.t>Math.max(cur.job.huge&&cur.pass===2?4:2.6,ANIM.meta&&ANIM.meta.done?ANIM.meta.done.frames/24:0)){cur.phase='fly';cur.t=0;toGallery(a)}}}
  const tn=th.tipNow;tn[0]+=(tip[0]-tn[0])*Math.min(1,dt*14);tn[1]+=(tip[1]-tn[1])*Math.min(1,dt*14)},
 draw(a){drawScene(a);drawLights(a);drawGallery(a);drawEasel(a);if(!drawAnim(a)&&!drawRig(a))drawPainter(a);drawSay(a);drawCorgi(a);drawQueue(a);drawTicker(a)},
 drawHud
});
})();
