/* 🪩 DJ Dance Floor — every viewer becomes a cute sticker dancer on a neon floor, non-stop DJ music.
   Comment/join = hop on the floor · ❤️ = jump · 🎁 Small sparkle · Medium neon wings · Big pink wings + spotlight stage · Huge = giant takeover + music drop.
   All sticker characters are original designs (no copyrighted characters). */
(function(){
const W=540,H=960,HZ=338,FL=560;
const NEON=['#ff2ec4','#33e1ff','#b8ff3c','#ffd23f','#9b5cff','#ff6b3d'];
const KINDS=['cat','penguin','frog','chick','bunny','boba','dino','panda','ghost','corgi'];
const MOVES=['bounce','sway','hop','spin','wave','shuffle','twist'];
const WING=[null,null,['#33e1ff','#e6fbff'],['#ff2ec4','#ffd6f5'],['#ffd23f','#fff6c9']];
const FXMAP=[[/rose/i,'petals'],[/\bgg\b/i,'confetti'],[/heart/i,'hearts'],[/donut|doughnut/i,'danceoff'],[/perfume|flower|bouquet|tulip/i,'petals'],[/ice ?cream/i,'rainbow'],[/corgi|dog|puppy/i,'corgi'],[/soccer|football/i,'lasers'],[/firework/i,'pyro'],[/galaxy|universe|planet|star/i,'disco'],[/money|gun|gold|lion|crown/i,'gold'],[/necklace|bff|friend|confetti/i,'confetti']];
const fxFor=n=>{for(const [r,k] of FXMAP)if(r.test(n||''))return k;return null};
const hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
const proj2=(fx,t)=>[270+fx*(150+250*t),HZ+t*FL,.72+.9*t];
/* real 3D club (three.js); dancers stand on its floor via camera projection */
const BASE=(document.currentScript&&document.currentScript.src)||location.href;let G3=null,G3try=false;
function g3(a){if(!G3try){G3try=true;import(new URL('../scene3d.js',BASE).href).then(m=>{try{G3=m.create('club',{lite:a.lite})}catch(e){console.warn('3D off',e)}}).catch(e=>console.warn('3D off',e))}return G3}
const proj=(fx,t)=>{if(G3){const p=G3.project(fx*4.3,0,-5.6+t*10);return[p.x,p.y,Math.min(2.2,19/p.d)]}return proj2(fx,t)};
const STK=12,stk=(a,d)=>a.IMG['dj/s'+String(d.img).padStart(2,'0')];
function drawSticker(a,img,x,y,s,p,tier){const c=a.ctx,h=92*s,k=h/img.height;c.save();c.translate(x,y);c.rotate(p.rot||0);
  if(tier>=2&&WING[tier]){const [w1,w2]=WING[tier],fl=Math.sin(a.beat*Math.PI*2)*.22,big=(tier>=3?1.35:1)*s*1.7;
    [-1,1].forEach(sd=>{for(let i=0;i<6;i++){const an=-.15-i*.27-fl,L=(28+i*3)*big;c.save();c.translate(sd*14*s,-h*.55);c.scale(sd,1);c.rotate(an);const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,w1);g.addColorStop(1,w2);
      c.fillStyle=g;c.beginPath();c.ellipse(L/2,0,L/2,5.5*big*.8,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.stroke();c.restore()}});
    if(!a.lite){c.globalCompositeOperation='lighter';a.glow(0,-h*.55,h*.7,w1+'55');c.globalCompositeOperation='source-over'}}
  const sq=p.sq||1;c.scale((p.sx||1)*k*(2-sq),k*sq);c.drawImage(img,-img.width/2,-img.height);c.restore()}

/* ---------- sticker critters ---------- */
function drawCritter(a,kind,x,y,s,p,tier){const c=a.ctx,O='#2a1f3d';c.save();c.translate(x,y);c.scale(s*(p.sx||1),s);c.rotate(p.rot||0);
  const sq=p.sq||1;c.scale(2-sq,sq);c.lineJoin='round';c.lineCap='round';
  if(tier>=2&&WING[tier]){const [w1,w2]=WING[tier],fl=Math.sin(a.beat*Math.PI*2)*.22,big=tier>=3?1.35:1;
    [-1,1].forEach(sd=>{for(let i=0;i<6;i++){const an=(-.15-i*.27-fl)*1,L=(28+i*3)*big;c.save();c.translate(sd*10,-28);c.scale(sd,1);c.rotate(an);const g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,w1);g.addColorStop(1,w2);
      c.fillStyle=g;c.beginPath();c.ellipse(L/2,0,L/2,5.5*big,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.stroke();c.restore()}});
    if(!a.lite){c.globalCompositeOperation='lighter';a.glow(0,-28,46*(tier>=3?1.3:1),w1+'55');c.globalCompositeOperation='source-over'}}
  const parts=PARTS[kind]||PARTS.cat;
  for(const pass of [0,1])parts(c,pass,p,O);
  // face
  const fy=FACE_Y[kind]||-24,happy=p.happy;c.fillStyle=O;
  if(happy){c.lineWidth=2.2;c.strokeStyle=O;[-7,7].forEach(d=>{c.beginPath();c.arc(d,fy,3.2,Math.PI*1.1,Math.PI*1.9);c.stroke()})}else[-7,7].forEach(d=>{c.beginPath();c.arc(d,fy,2.6,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(d+.9,fy-1,.9,0,7);c.fill();c.fillStyle=O});
  c.fillStyle='rgba(255,110,150,.55)';[-12,12].forEach(d=>{c.beginPath();c.ellipse(d,fy+5,3.6,2.4,0,0,7);c.fill()});
  c.strokeStyle=O;c.lineWidth=1.8;if(p.open){c.fillStyle='#8a2c4a';c.beginPath();c.arc(0,fy+5,3.4,0,Math.PI);c.fill()}else{c.beginPath();c.arc(-2,fy+4,2,0,Math.PI);c.arc(2,fy+4,2,0,Math.PI);c.stroke()}
  c.restore()}
const FACE_Y={cat:-22,penguin:-30,frog:-20,chick:-22,bunny:-22,boba:-16,dino:-24,panda:-22,ghost:-26,corgi:-22};
function sh(c,pass,O,fill,path){path();if(pass===0){c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.fill()}else{c.fillStyle=fill;c.fill();c.lineWidth=2;c.strokeStyle=O;c.stroke()}}
const E=(c,x,y,rx,ry,r)=>()=>{c.beginPath();c.ellipse(x,y,rx,ry,r||0,0,7)};
function limbs(c,pass,O,col,p,y0){const al=p.al??.6,ar=p.ar??-.6;
  [[-1,al],[1,ar]].forEach(([sd,an])=>{c.save();c.translate(sd*17,y0);c.rotate(an);sh(c,pass,O,col,E(c,sd*2,8,4.5,8,0));c.restore()});
  [-7,7].forEach((d,i)=>sh(c,pass,O,col,E(c,d,-1+(p.step&&i===(p.step>0?0:1)?-3:0),6,3.5)))}
const PARTS={
 cat(c,pass,p,O){const col='#ffb057';sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(-17,-34);c.lineTo(-13,-48);c.lineTo(-5,-38);c.moveTo(17,-34);c.lineTo(13,-48);c.lineTo(5,-38)});
  sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(16,-10);c.quadraticCurveTo(32,-12,28,-30)});limbs(c,pass,O,col,p,-20);sh(c,pass,O,col,E(c,0,-22,21,19));
  if(pass){c.fillStyle='#e8892e';[-4,0,4].forEach(d=>c.fillRect(d-1,-40,2,7));c.fillStyle='#ffd9a8';c.beginPath();c.ellipse(0,-12,10,6,0,0,7);c.fill()}},
 penguin(c,pass,p,O){limbs(c,pass,O,'#2f3e66',p,-24);sh(c,pass,O,'#2f3e66',E(c,0,-24,18,23));if(pass){c.fillStyle='#fff';c.beginPath();c.ellipse(0,-19,12,16,0,0,7);c.fill();c.fillStyle='#ffa630';c.beginPath();c.moveTo(-4,-25);c.lineTo(4,-25);c.lineTo(0,-20);c.fill();c.fillStyle='#ffa630';[-7,7].forEach(d=>{c.beginPath();c.ellipse(d,-1,6,3,0,0,7);c.fill()})}},
 frog(c,pass,p,O){const col='#7bd36b';limbs(c,pass,O,col,p,-16);sh(c,pass,O,col,E(c,0,-17,23,17));sh(c,pass,O,col,E(c,-10,-32,8,7));sh(c,pass,O,col,E(c,10,-32,8,7));
  if(pass){c.fillStyle='#fff';[-10,10].forEach(d=>{c.beginPath();c.arc(d,-32,4.5,0,7);c.fill()});c.fillStyle='#c4f0b8';c.beginPath();c.ellipse(0,-8,13,6,0,0,7);c.fill()}},
 chick(c,pass,p,O){const col='#ffe066';sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(-2,-40);c.quadraticCurveTo(0,-50,4,-42);c.quadraticCurveTo(6,-49,8,-40)});limbs(c,pass,O,col,p,-20);sh(c,pass,O,col,E(c,0,-21,19,19));
  if(pass){c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(-4,-20);c.lineTo(4,-20);c.lineTo(0,-15);c.fill()}},
 bunny(c,pass,p,O){const col='#d8b4fe';sh(c,pass,O,col,E(c,-8,-48,5,14,-.15));sh(c,pass,O,col,E(c,8,-48,5,14,.15));limbs(c,pass,O,col,p,-20);sh(c,pass,O,col,E(c,0,-22,19,19));
  if(pass){c.fillStyle='#ffb3d9';c.beginPath();c.ellipse(-8,-48,2.4,9,-.15,0,7);c.ellipse(8,-48,2.4,9,.15,0,7);c.fill();c.strokeStyle='#ff2ec4';c.lineWidth=3.5;c.beginPath();c.arc(0,-24,20,Math.PI*1.08,Math.PI*1.92);c.stroke();c.fillStyle='#ff2ec4';[-19,19].forEach(d=>{c.beginPath();c.ellipse(d,-22,4.5,6.5,0,0,7);c.fill();c.lineWidth=1.5;c.strokeStyle=O;c.stroke()})}},
 boba(c,pass,p,O){limbs(c,pass,O,'#e9c9a1',p,-18);sh(c,pass,O,'#ff7ab8',()=>{c.beginPath();c.rect(4,-58,4,22)});sh(c,pass,O,'#e9c9a1',()=>{c.beginPath();c.moveTo(-18,-36);c.lineTo(18,-36);c.lineTo(13,-2);c.lineTo(-13,-2);c.closePath()});
  sh(c,pass,O,'rgba(255,255,255,.85)',()=>{c.beginPath();c.ellipse(0,-37,20,8,0,Math.PI,0);c.closePath()});if(pass){c.fillStyle='#3b2416';[[-8,-8],[0,-6],[8,-8],[-4,-12],[5,-12]].forEach(([px,py])=>{c.beginPath();c.arc(px,py,2.6,0,7);c.fill()})}},
 dino(c,pass,p,O){const col='#4fd1c5';sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(16,-10);c.quadraticCurveTo(34,-8,32,-20);c.lineTo(18,-18)});sh(c,pass,O,'#2bb3a8',()=>{c.beginPath();for(let i=-2;i<=2;i++){const x=i*7;c.moveTo(x-4,-38+Math.abs(i)*2);c.lineTo(x,-47+Math.abs(i)*3);c.lineTo(x+4,-38+Math.abs(i)*2)}});
  limbs(c,pass,O,col,p,-20);sh(c,pass,O,col,E(c,0,-22,20,20));if(pass){c.fillStyle='#b6f2ec';c.beginPath();c.ellipse(0,-12,11,7,0,0,7);c.fill()}},
 panda(c,pass,p,O){sh(c,pass,O,'#2a2a35',E(c,-14,-38,6,6));sh(c,pass,O,'#2a2a35',E(c,14,-38,6,6));limbs(c,pass,O,'#2a2a35',p,-20);sh(c,pass,O,'#fdfdfd',E(c,0,-22,20,19));
  if(pass){c.fillStyle='#2a2a35';[-7,7].forEach(d=>{c.beginPath();c.ellipse(d,-23,5,6,d<0?.4:-.4,0,7);c.fill()})}},
 ghost(c,pass,p,O){const col='#e9e4ff';limbs(c,pass,O,col,{...p,step:0},-22);sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(-19,-4);c.lineTo(-19,-26);c.arc(0,-26,19,Math.PI,0);c.lineTo(19,-4);for(let i=0;i<4;i++){const x=19-i*9.5;c.quadraticCurveTo(x-4.75,4,x-9.5,-4)}c.closePath()})},
 corgi(c,pass,p,O){const col='#f2a65a';sh(c,pass,O,col,()=>{c.beginPath();c.moveTo(-17,-32);c.lineTo(-15,-50);c.lineTo(-4,-38);c.moveTo(17,-32);c.lineTo(15,-50);c.lineTo(4,-38)});limbs(c,pass,O,col,p,-20);sh(c,pass,O,col,E(c,0,-22,20,19));
  if(pass){c.fillStyle='#fff';c.beginPath();c.ellipse(0,-14,11,8,0,0,7);c.fill();c.fillStyle='#2a1f3d';c.beginPath();c.ellipse(0,-17,2.5,1.8,0,0,7);c.fill()}}};

/* ---------- dance poses ---------- */
function pose(d,b,boost){const m=d.move,pb=b+d.off,pi=Math.PI,e=1-(pb%1),p={sq:1,rot:0,sx:d.face,dy:0,dx:0,al:.6,ar:-.6,happy:e>.6,open:false,step:0};
  const bump=Math.pow(e,3)*.12*(1+boost);p.sq=1-bump*.8;
  if(m==='bounce'){p.dy=-Math.abs(Math.sin(pi*pb))*9;p.al=.4+Math.sin(pi*pb)*.6;p.ar=-p.al}
  else if(m==='sway'){p.rot=Math.sin(pi*pb)*.28;p.dx=Math.sin(pi*pb)*5;p.al=1.2;p.ar=-.3}
  else if(m==='hop'){p.dy=-Math.abs(Math.sin(pi*pb/2))*20;p.al=2.4;p.ar=-2.4;p.open=true}
  else if(m==='spin'){p.sx=Math.cos(pi*pb/2)*d.face||.05;p.dy=-Math.abs(Math.sin(pi*pb))*5;p.al=1.6;p.ar=-1.6}
  else if(m==='wave'){p.al=2.3+Math.sin(pi*pb)*.6;p.ar=-2.3+Math.sin(pi*pb)*.6;p.rot=Math.sin(pi*pb)*.1;p.dy=-Math.abs(Math.sin(pi*pb))*4}
  else if(m==='shuffle'){p.dx=Math.sin(pi*pb/2)*12;p.rot=Math.sin(pi*pb)*.12;p.step=Math.sin(pi*pb);p.al=.9;p.ar=-.9}
  else{p.rot=Math.sin(2*pi*pb)*.18;p.sq=1+Math.sin(2*pi*pb)*.06;p.al=1.8*Math.sin(pi*pb);p.ar=-1.8*Math.sin(pi*pb)}
  if(d.hop>0){p.dy-=Math.sin(d.hop*pi)*26;p.open=true;p.happy=true}return p}

/* ---------- dancers ---------- */
function spawn(a,u,silent){const th=a.S.th;let d=th.dancers.find(x=>x.u.id===u.id&&!x.leaving);if(d){d.last=a.now;return d}
  const max=a.lite?16:32,act=th.dancers.filter(x=>!x.leaving);if(act.length>=max){const old=act.filter(x=>!x.tier).sort((x,y)=>x.last-y.last)[0]||act.sort((x,y)=>x.last-y.last)[0];old.leaving=true}
  const h=hash(u.id+u.name);d={u,kind:KINDS[h%KINDS.length],img:1+(h>>3)%STK,fx:(Math.random()*2-1)*.9,t:1.08,tfx:(Math.random()*2-1)*.85,tt:.12+Math.random()*.7,move:MOVES[h%MOVES.length],off:(h%4)*.25,face:Math.random()<.5?1:-1,
    tier:0,glow:0,bub:null,hop:0,last:a.now,born:a.now,leaving:false,al:0,vip:0,coins:0};
  th.dancers.push(d);if(!silent){a.sfx.pop();a.sayWelcome(u);for(let i=0;i<8;i++)a.P.push({k:'star',c:a.pick(NEON),x:270+d.fx*300,y:HZ+FL,vx:a.rnd(-60,60),vy:a.rnd(-120,-40),l:.8,s:4})}return d}
function giftBubble(d,o){d.bub={text:`${o.emoji&&o.emoji!=='🎁'?o.emoji:'🎁'} ${o.name.length>10?o.name.slice(0,9)+'…':o.name}${o.repeat>1?' ×'+o.repeat:''}`,t:0}}

/* ---------- scene ---------- */
function drawRoom(a){const c=a.ctx,th=a.S.th,b=a.beat,sec=a.section,now=a.now,e=1-(b%1),drop=sec==='drop',dim=sec==='break'?.45:1;
  const bg=c.createLinearGradient(0,0,0,HZ);bg.addColorStop(0,'#07021a');bg.addColorStop(1,'#1c0640');c.fillStyle=bg;c.fillRect(0,0,W,HZ+4);
  // side LED pillars
  [[14,100],[470,100]].forEach(([x0,y0],sd)=>{c.fillStyle='#0d0624';a.rr(x0,y0,56,236,6);c.fill();for(let r=0;r<20;r++)for(let k=0;k<5;k++){const v=Math.sin(now*3+r*.5+k*.8+sd*2)+Math.sin(b*Math.PI*.5+r*.3);const on=v>.4*(2-dim);c.fillStyle=on?NEON[(r+k+Math.floor(b))%6]:'#1a1040';c.fillRect(x0+5+k*10.5,y0+6+r*11.4,7,7)}});
  // LED screen
  const sx=110,sy=118,sw=320,sh=124;c.fillStyle='#000';a.rr(sx-6,sy-6,sw+12,sh+12,8);c.fill();const sg=c.createLinearGradient(sx,sy,sx+sw,sy+sh);sg.addColorStop(0,'#2a0a5c');sg.addColorStop(1,'#5c0a4a');c.fillStyle=sg;c.fillRect(sx,sy,sw,sh);
  if(th.screen&&th.screen.t<6){const u=th.screen.u;a.drawAv(u,sx+70,sy+sh/2,42,'#ffd23f',4);a.txt(a.short(u.name,12),sx+130,sy+sh/2-14,a.fitSize(a.short(u.name,12),26,180),'#fff','left',700,4);a.txt(th.screen.sub,sx+130,sy+sh/2+20,15,'#ffd23f','left',700,3)}
  else{for(let i=0;i<20;i++){const hgt=(10+Math.abs(Math.sin(now*5+i*.6))*60)*(.4+.6*dim)*(1+e*.4*(drop?1:0));c.fillStyle=NEON[i%6];c.globalAlpha=.75;c.fillRect(sx+10+i*15.2,sy+sh-8-hgt,10,hgt);c.globalAlpha=1}
    a.txt('DJ DANCE FLOOR',W/2,sy+28,24,'#fff','center',700,5)}
  // truss + moving heads
  c.fillStyle='#3a3550';c.fillRect(0,64,W,10);c.strokeStyle='#5c567a';c.lineWidth=1.5;c.beginPath();for(let x=0;x<W;x+=14){c.moveTo(x,64);c.lineTo(x+7,74);c.lineTo(x+14,64)}c.stroke();
  if(!a.lite){c.save();c.globalCompositeOperation='lighter';const sp=sec==='break'?.4:sec==='build'?1.6:1;
    for(let i=0;i<6;i++){const x=45+i*90,an=Math.sin(now*(.7+i*.15)*sp+i*1.3)*.55+Math.PI/2,L=820,col=NEON[(i+Math.floor(b/4))%6];c.save();c.translate(x,76);c.rotate(an-Math.PI/2);const gr=c.createLinearGradient(0,0,0,L);gr.addColorStop(0,col+(drop?'aa':'66'));gr.addColorStop(1,col+'00');c.fillStyle=gr;c.globalAlpha=dim;c.beginPath();c.moveTo(-5,0);c.lineTo(5,0);c.lineTo(70,L);c.lineTo(-70,L);c.fill();c.restore()}
    if(drop||th.lasers>0){for(let i=0;i<8;i++){const an=Math.PI*(.15+.7*((Math.sin(now*1.7+i)+1)/2));c.strokeStyle=['rgba(80,255,120,.55)','rgba(51,225,255,.5)','rgba(255,46,196,.5)'][i%3];c.lineWidth=2;c.beginPath();c.moveTo(i%2?8:532,300);c.lineTo((i%2?8:532)+Math.cos(i%2?an-Math.PI/2+.3:an+Math.PI/2-.3)*800*(i%2?1:-1)*-1,300+Math.sin(an)*700);c.stroke()}}
    c.restore()}
  for(let i=0;i<6;i++){c.fillStyle='#2a2540';a.rr(45+i*90-9,72,18,14,4);c.fill()}
  // disco ball
  const dr=th.disco>0?34:22,dy=th.disco>0?108:96;c.strokeStyle='#888';c.lineWidth=1.5;c.beginPath();c.moveTo(270,74);c.lineTo(270,dy-dr);c.stroke();c.save();c.beginPath();c.arc(270,dy,dr,0,7);c.clip();c.fillStyle='#9aa0b8';c.fillRect(270-dr,dy-dr,dr*2,dr*2);
  for(let r=-4;r<=4;r++)for(let k=-5;k<=5;k++){const x=270+((k*8+now*20)%(dr*2+8))-(k<0?0:0),y=dy+r*8;c.fillStyle=(r+k+Math.floor(now*6))%3?'#d8dcef':'#fff';c.fillRect(270-dr+((k+5)*8+now*24)%(dr*2+8)-4,y,6,6)}c.restore();c.lineWidth=1.5;c.strokeStyle='#555';c.beginPath();c.arc(270,dy,dr,0,7);c.stroke();if(!a.lite)a.glow(258,dy-8,dr,'rgba(255,255,255,.5)')}
function drawScreen(a,g){const th=a.S.th;if(!th.screen||th.screen.t>=6)return;const c=a.ctx,p=g.project(0,6.1,-7.9),q=g.project(3.6,6.1,-7.9),hw=q.x-p.x,hh=hw*.47,u=th.screen.u,k=Math.min(1,th.screen.t*4,(6-th.screen.t)*3);
  c.save();c.globalAlpha=k;a.rr(p.x-hw,p.y-hh,hw*2,hh*2,8);c.fillStyle='rgba(30,6,60,.92)';c.fill();c.lineWidth=3;c.strokeStyle='#ffd23f';c.stroke();
  a.drawAv(u,p.x-hw*.62,p.y,hh*.62,'#ffd23f',4);const nm=a.short(u.name,12);a.txt(nm,p.x-hw*.2,p.y-hh*.22,a.fitSize(nm,26,hw*1.1),'#fff','left',700,4);a.txt(th.screen.sub,p.x-hw*.2,p.y+hh*.32,15,'#ffd23f','left',700,3);c.restore()}
function drawFloor(a){const c=a.ctx,th=a.S.th,b=a.beat,sec=a.section,R=9,C=9,pat=Math.floor(b/4)%4,bi=Math.floor(b),dim=sec==='break'?.35:sec==='build'?.6+.4*((b%1)<.5?1:0):1,rain=th.rainbow>0;
  c.fillStyle='#0a0618';c.fillRect(0,HZ,W,H-HZ);
  for(let i=0;i<R;i++){const t0=Math.pow(i/R,1.3),t1=Math.pow((i+1)/R,1.3);for(let j=0;j<C;j++){const f0=-1.25+j*2.5/C,f1=f0+2.5/C,[x00,y0]=proj(f0,t0),[x10]=proj(f1,t0),[x01,y1]=proj(f0,t1),[x11]=proj(f1,t1);
    let on;if(pat===0)on=(i+j+bi)%2===0;else if(pat===1)on=(i+bi)%3===0;else if(pat===2)on=Math.abs(j-4)===(bi%5);else on=((i*7+j*13+bi*5)%5)<2;
    const col=rain?`hsl(${(j*40+i*20+a.now*120)%360} 90% 55%)`:NEON[(i+j+Math.floor(b/2))%6];c.globalAlpha=on?.8*dim:.18;c.fillStyle=on||rain?col:'#2a1d55';c.beginPath();c.moveTo(x00+1,y0+1);c.lineTo(x10-1,y0+1);c.lineTo(x11-1,y1-1);c.lineTo(x01+1,y1-1);c.fill()}}
  c.globalAlpha=1;
  if(!a.lite){const hz=c.createLinearGradient(0,HZ,0,HZ+120);hz.addColorStop(0,'rgba(160,120,255,.35)');hz.addColorStop(1,'rgba(160,120,255,0)');c.fillStyle=hz;c.fillRect(0,HZ,W,120);
    if(th.disco>0||sec==='drop'){c.globalCompositeOperation='lighter';for(let i=0;i<(th.disco>0?40:14);i++){const x=(i*97+a.now*60*(i%2?1:-1))%W,y=HZ+30+(i*53)%600;c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.ellipse((x+W)%W,y,6,3,0,0,7);c.fill()}c.globalCompositeOperation='source-over'}}}
function drawBooth(a){const c=a.ctx,b=a.beat,e=1-(b%1),bob=Math.abs(Math.sin(b*Math.PI))*5,O='#120a26',x=270,y=300;
  // DJ bot behind booth
  c.save();c.translate(x,y-58+bob);c.fillStyle='#2b2d42';a.rr(-26,22,52,40,12);c.fill();
  c.fillStyle='#b8c4e0';a.rr(-34,-34,68,58,22);c.fill();c.lineWidth=3;c.strokeStyle=O;c.stroke();c.fillStyle='#0b1030';a.rr(-25,-24,50,34,12);c.fill();
  c.strokeStyle='#33e1ff';c.lineWidth=3.5;c.lineCap='round';[-11,11].forEach(d=>{c.beginPath();c.arc(d,-4,6,Math.PI*1.1,Math.PI*1.9);c.stroke()});c.beginPath();c.arc(0,2,5,.2*Math.PI,.8*Math.PI);c.stroke();
  c.strokeStyle='#ff2ec4';c.lineWidth=6;c.beginPath();c.arc(0,-6,38,Math.PI*1.12,Math.PI*1.88);c.stroke();c.fillStyle='#ff2ec4';[-38,38].forEach(d=>{a.rr(d-8,-18,16,26,7);c.fill();c.lineWidth=2;c.strokeStyle=O;c.stroke()});
  c.strokeStyle='#888';c.lineWidth=2;c.beginPath();c.moveTo(0,-34);c.lineTo(0,-48);c.stroke();c.fillStyle=e>.5?'#ff2ec4':'#5c1a4a';c.beginPath();c.arc(0,-50,4.5,0,7);c.fill();if(e>.5&&!a.lite)a.glow(0,-50,14,'rgba(255,46,196,.7)');
  c.restore();
  // arms
  c.strokeStyle='#b8c4e0';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x-28,y-14+bob);c.lineTo(x-62+Math.sin(b*Math.PI*2)*8,y+2);c.moveTo(x+28,y-14+bob);c.lineTo(x+56,y-2-e*6);c.stroke();
  // booth
  c.fillStyle='#1b1236';a.rr(x-140,y,280,40,8);c.fill();c.lineWidth=2;c.strokeStyle='#3a2a70';c.stroke();
  [-82,82].forEach(d=>{c.fillStyle='#0a0a12';c.beginPath();c.ellipse(x+d,y+6,34,9,0,0,7);c.fill();c.save();c.translate(x+d,y+6);c.scale(1,.26);c.rotate(a.now*4);c.strokeStyle='#333';c.lineWidth=2;for(let r=8;r<32;r+=6){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}c.fillStyle='#ff2ec4';c.beginPath();c.arc(0,0,7,0,7);c.fill();c.fillStyle='#fff';c.fillRect(4,-1,6,2);c.restore()});
  c.fillStyle='#2a2050';a.rr(x-30,y-2,60,14,3);c.fill();for(let i=0;i<5;i++){c.fillStyle=NEON[i];c.fillRect(x-24+i*11,y+2,6,4)}
  const fg=c.createLinearGradient(x-140,0,x+140,0);fg.addColorStop(0,'#ff2ec4');fg.addColorStop(.5,'#9b5cff');fg.addColorStop(1,'#33e1ff');c.fillStyle=fg;c.globalAlpha=.6+e*.4;c.fillRect(x-140,y+18,280,5);c.fillRect(x-140,y+30,280,3);c.globalAlpha=1;
  if(a.S.th.pyro>0)[-150,150].forEach(d=>{for(let k=0;k<6;k++){const hgt=a.rnd(40,140);a.glow(x+d+a.rnd(-6,6),y-hgt*.5,22,'rgba(255,170,40,.6)');a.P.push({k:'spark',x:x+d,y:y+10,vx:a.rnd(-20,20),vy:a.rnd(-420,-260),l:.7,c:a.pick(['#ffd23f','#ff6b3d','#fff'])})}})}
function drawDancer(a,d){const c=a.ctx,b=a.beat,boost=a.S.boost*.1+(a.section==='drop'?.4:0);let [x,y,s]=proj(d.fx,d.t);s*=d.tier>=3&&d.vip>0?1.25:d.tier>=2?1.1:1;
  const p=pose(d,b,boost),alpha=d.leaving?Math.max(0,1-d.al):Math.min(1,(a.now-d.born)*3);c.save();c.globalAlpha=alpha;
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+1,20*s,5*s,0,0,7);c.fill();
  if(d.glow>0||d.tier){const col=d.tier?['#fff',NEON[(hash(d.u.id))%6],'#33e1ff','#ff2ec4','#ffd23f'][d.tier]:'#fff';c.strokeStyle=col;c.lineWidth=2.5;c.globalAlpha=alpha*(.5+.5*Math.sin(a.now*6));c.beginPath();c.ellipse(x,y+1,26*s,7*s,0,0,7);c.stroke();c.globalAlpha=alpha}
  if(d.vip>0&&!a.lite){const g=c.createLinearGradient(0,70,0,y);g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(1,'rgba(255,240,200,.28)');c.fillStyle=g;c.beginPath();c.moveTo(x-8,70);c.lineTo(x+8,70);c.lineTo(x+46*s,y+4);c.lineTo(x-46*s,y+4);c.fill()}
  const im=stk(a,d),top=im?100:56;if(im)drawSticker(a,im,x+p.dx*s,y+p.dy*s,s,p,d.tier);else drawCritter(a,d.kind,x+p.dx*s,y+p.dy*s,s,p,d.tier);
  if(a.S.crowns.has(d.u.id))a.crown(x+p.dx*s,y+(p.dy-top)*s-(d.tier>=2?4:0),1.1*s);
  // name tag with photo
  const nm=a.short(d.u.name,10),fs=Math.max(8,10*s);c.font=a.F(600,fs);const tw=c.measureText(nm).width,pw=tw+fs*2.6,ny=y+12*s;
  a.rr(x-pw/2,ny-fs*.75,pw,fs*1.5,fs*.75);c.fillStyle='rgba(10,6,24,.78)';c.fill();if(d.tier>=2){c.lineWidth=1.5;c.strokeStyle=WING[d.tier][0];c.stroke()}
  a.drawAv(d.u,x-pw/2+fs*.85,ny,fs*.68,d.tier?WING[Math.max(2,d.tier)][0]:null,1.2);a.txt(nm,x-pw/2+fs*1.8,ny+.5,fs,'#fff','left',600);
  if(d.bub){const k=Math.min(1,d.bub.t*6),by=y+(p.dy-(im?108:66))*s;c.font=a.F(700,12);const bw=c.measureText(d.bub.text).width+18;c.save();c.translate(x,by);c.scale(k,k);a.rr(-bw/2,-11,bw,22,11);c.fillStyle='rgba(20,10,40,.85)';c.fill();c.lineWidth=1.5;c.strokeStyle='#ffd23f';c.stroke();a.txt(d.bub.text,0,.5,12,'#fff','center',700);c.restore()}
  c.restore()}
function drawHuge(a){const h=a.S.th.huge;if(!h)return;const c=a.ctx,t=h.t,al=t>h.dur-.5?Math.max(0,(h.dur-t)/.5):Math.min(1,t*3),L=a.T();c.save();c.globalAlpha=al;c.fillStyle='rgba(5,0,20,.75)';c.fillRect(0,0,W,H);
  if(!a.lite)a.rays(W/2,560,18,620,30,'rgba(255,210,63,.18)',.4);const e=1-Math.pow(1-Math.min(1,t/.8),3);
  const hp={...pose({move:'hop',off:0,face:1,hop:0},a.beat,1),happy:true,open:true},him=h.img&&a.IMG['dj/s'+String(h.img).padStart(2,'0')];if(him)drawSticker(a,him,W/2,760,3*e,hp,4);else drawCritter(a,h.kind,W/2,700,3.4*e,hp,4);a.crown(W/2,(him?760-290:700-200)*e,2.6*e);
  if(t>.6){a.txt('👑 '+L.huge,W/2,170,a.fitSize('👑 '+L.huge,34,W-40),'#ffd23f','center',700,7);a.drawAv(h.u,W/2,262,46,'#ffd23f',5);a.txt(a.short(h.u.name,16),W/2,340,40,'#fff','center',700,8);a.txt(h.label,W/2,385,18,'#ffd23f','center',600,5)}
  c.restore()}
function drawHud(a){const c=a.ctx,L=a.T(),th=a.S.th,O='#120a26';
  const t=L.title;c.font=a.F(700,20);const tw=c.measureText(t).width+28;a.rr(12,14,tw,38,19);c.fillStyle='rgba(10,4,30,.8)';c.fill();c.lineWidth=2.5;c.strokeStyle=NEON[Math.floor(a.beat)%6];c.stroke();a.txt(t,26,33.5,20,'#fff','left',700);
  const n=th.dancers.filter(d=>!d.leaving).length;a.pill(18+tw,18,82,30,'rgba(10,4,30,.8)','#33e1ff',2);a.txt('🕺 '+a.num(n),18+tw+41,33.5,15,'#fff','center',700);
  a.topList().forEach((e,k)=>{const x=W-28-k*32;a.drawAv(e.u,x,33,13,['#ffd23f','#d9d9d9','#cd7f32'][k],3);if(e.crown)a.crown(x,15,.7)});
  if(th.tip){const tp=th.tip,k=Math.max(0,Math.min(1,tp.t*5,(2.6-tp.t)*3));c.save();c.globalAlpha=k;c.font=a.F(700,16);const w=c.measureText(tp.text).width+30;a.pill(W/2-w/2,256,w,34,'#ff2ec4',O,2.5);a.txt(tp.text,W/2,273.5,16,'#fff','center',700);c.restore()}
  const y=H-84;c.save();a.rr(10,y-14,W-20,28,14);c.fillStyle='rgba(10,4,30,.82)';c.fill();c.lineWidth=1.5;c.strokeStyle='#9b5cff';c.stroke();c.clip();c.font=a.F(700,13);const s=L.menu.join('     ✦     ')+'     ✦     ',w=c.measureText(s).width,off=(a.now*55)%w;for(let x=10-off;x<W;x+=w)a.txt(s,x+12,y+1,13,'#fff','left',700);c.restore();
  a.pill(14,H-46,W-28,34,'rgba(155,92,255,.94)',O,2);a.txt(L.help,W/2,H-28.5,a.fitSize(L.help,13,W-50),'#fff','center',700)}
function doFx(a,k,u,d){const th=a.S.th,P=a.P,L=a.T(),n=x=>a.lite?Math.ceil(x/3):x;
  if(k==='confetti'||k==='gold')for(let i=0;i<n(90);i++)P.push({k:'conf',x:a.rnd(0,W),y:a.rnd(-200,0),vx:a.rnd(-30,30),vy:a.rnd(80,180),g:20,rot:a.rnd(0,6),vr:a.rnd(-6,6),ph:a.rnd(0,6),l:6,c:k==='gold'?a.pick(['#ffd23f','#fff3b0','#e0b02a']):a.pick(NEON.concat('#fff'))});
  if(k==='hearts')for(let i=0;i<n(36);i++)P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#ff2ec4']),x:a.rnd(20,W-20),y:a.rnd(-300,0),vx:0,vy:a.rnd(70,140),sway:20,ph:a.rnd(0,6),l:8,s:a.rnd(1.2,2)});
  if(k==='petals')for(let i=0;i<n(24);i++)P.push({k:'emoji',e:'🌹',x:a.rnd(0,W),y:a.rnd(-300,0),vx:a.rnd(-10,20),vy:a.rnd(60,110),sway:30,ph:a.rnd(0,6),rot:0,vr:a.rnd(-2,2),l:9,s:a.rnd(12,18)});
  if(k==='danceoff'){th.danceoff=6;th.dancers.forEach(x=>x.hop=1)}
  if(k==='rainbow')th.rainbow=7;if(k==='lasers')th.lasers=7;if(k==='pyro')th.pyro=2.5;if(k==='disco')th.disco=9;
  if(k==='corgi'&&d){d.kind='corgi';d.img=1+(d.img%STK);for(let i=0;i<n(16);i++)P.push({k:'emoji',e:'🐶',x:a.rnd(0,W),y:a.rnd(-200,0),vx:0,vy:a.rnd(70,120),sway:20,ph:a.rnd(0,6),rot:0,vr:a.rnd(-2,2),l:8,s:a.rnd(16,24)})}
  if(k&&L.fxTip[k])th.tip={text:L.fxTip[k],t:0}}

LiveGame.register({
 id:'dj',icon:'🪩',audience:'intl',custom:true,playlist:10,name:{mm:'DJ ကခုန်ပွဲ',en:'DJ Dance Floor'},
 music:{bpm:126,key:57,mode:'minor',prog:[0,5,2,6],lead:'square',arp:'sawtooth',bass:'sawtooth',drums:'edm',pad:'triangle',density:.3,sections:1,offbass:1,stab:1},
 art:['s01','s02','s03','s04','s05','s06','s07','s08','s09','s10','s11','s12'],
 colors:{page:{bg:'#07021a',card:'#140a33',line:'#2e1a66',btn:'#22124a',accent:'#ff2ec4',mute:'#c4b5fd'}},
 TX:{
  mm:{title:'🪩 DJ ကခုန်ပွဲ',huge:'DANCE FLOOR ဘုရင်',
   menu:['💬 Comment = ကခုန်ကြမ်းပြင် ဝင်','❤️ Like = ခုန်','🌹 Rose = နှင်းဆီမိုး','10+ coins = အတောင်ပံ အပြာ','100+ coins = ပန်းရောင် အတောင်ပံ + Spotlight','1000+ = ကြမ်းပြင် ဘုရင်','🍩 Doughnut = အားလုံး ကကြ','🎉 GG = စက္ကူပန်း','🐶 Corgi = ဇာတ်ကောင် ပြောင်း','🎆 Fireworks = မီးပန်း','🌌 Galaxy = Disco ball','🍦 Ice Cream = သက်တံ့ကြမ်းပြင်'],
   help:'💬 Comment = ကခုန်ဝင်   ❤️ = ခုန်   🎁 Gift = အတောင်ပံ',
   fxTip:{confetti:'🎉 စက္ကူပန်း!',gold:'✨ ရွှေမိုး!',hearts:'💖 နှလုံးမိုး!',petals:'🌹 နှင်းဆီမိုး!',danceoff:'💃 အားလုံး ကကြ!',rainbow:'🌈 သက်တံ့ ကြမ်းပြင်!',lasers:'⚡ Laser Show!',pyro:'🎆 မီးပန်း!',disco:'🪩 Disco ball!',corgi:'🐶 ဇာတ်ကောင် ပြောင်းပြီ!'},
   wings:'အတောင်ပံ ရပြီ!',spot:'Spotlight!',
   sayGift:['','{name} ရေ {gift} အတွက် ကျေးဇူးပါ','{name} ရေ ကျေးဇူးပါ၊ အတောင်ပံ ရပြီ','ဝိုး {name} ရေ Spotlight ထဲ ကပါ!','အံ့သြစရာ! {name} က ကခုန်ကြမ်းပြင် ဘုရင် ဖြစ်သွားပြီ!']},
  en:{title:'🪩 DJ DANCE FLOOR',huge:'KING OF THE FLOOR',
   menu:['💬 Comment = join the dance floor','❤️ Like = jump','🌹 Rose = rose petals','10+ coins = neon wings','100+ coins = pink wings + spotlight','1000+ = king of the floor','🍩 Doughnut = everybody dance','🎉 GG = confetti','🐶 Corgi = switch character','🎆 Fireworks = pyro','🌌 Galaxy = disco ball','🍦 Ice Cream = rainbow floor'],
   help:'💬 Comment = dance   ❤️ = jump   🎁 Gift = wings',
   fxTip:{confetti:'🎉 Confetti!',gold:'✨ Gold rain!',hearts:'💖 Love rain!',petals:'🌹 Rose petals!',danceoff:'💃 Everybody dance!',rainbow:'🌈 Rainbow floor!',lasers:'⚡ Laser show!',pyro:'🎆 Pyro!',disco:'🪩 Disco ball!',corgi:'🐶 New look!'},
   wings:'Got wings!',spot:'Spotlight!',
   sayGift:['','Thank you {name} for the {gift}!','Thanks {name}! You got wings!','Wow {name}! Take the spotlight!','Incredible! {name} is the king of the dance floor!']}},
 comments:['lets dance 💃','DJ drop the beat 🔥','hi from Thailand 👋','ကမယ် ကမယ် 🕺','so cute 😍'],
 init(a){Object.assign(a.S.th,{dancers:[],tip:null,screen:null,huge:null,danceoff:0,rainbow:0,lasers:0,pyro:0,disco:0,lastSec:'drop'})},
 someUser(a){const d=a.S.th.dancers.filter(x=>!x.leaving);return d.length?a.pick(d).u:null},
 on(a,type,u,o){const th=a.S.th,L=a.T();
  if(type==='join'){spawn(a,u,o.silent);return}
  if(type==='comment'){const d=spawn(a,u);d.last=a.now;return}
  if(type==='like'){const d=th.dancers.find(x=>x.u.id===u.id&&!x.leaving)||spawn(a,u,true);d.hop=1;d.last=a.now;if(!a.lite){const [x,y]=proj(d.fx,d.t);for(let i=0;i<Math.min(4,o.count);i++)a.P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#ffd23f']),x:x+a.rnd(-10,10),y:y-50,vx:a.rnd(-20,20),vy:a.rnd(-80,-40),l:1.3})}return}
  if(type==='follow'){const d=spawn(a,u,true);d.glow=20;d.hop=1;return}
  if(type==='share'){spawn(a,u,true);for(let i=0;i<5;i++)a.burst(a.rnd(60,480),a.rnd(400,800),10,NEON);return}
  if(type==='gift'){const d=spawn(a,u,true);d.last=a.now+300;d.coins+=o.v;const tier=a.tierOf(d.coins),old=d.tier;d.tier=Math.max(d.tier,tier);giftBubble(d,o);d.hop=1;d.glow=30;
   a.announce(a.say2(L.sayGift[o.tier],{name:u.name,gift:o.name}),4+o.tier);a.sfx.fan(o.tier);const [x,y]=proj(d.fx,d.t);a.burst(x,y-40,20+o.tier*15,NEON);
   if(o.tier>=2||d.tier>old)th.screen={u,sub:o.emoji+' '+o.name+(o.repeat>1?' ×'+o.repeat:''),t:0};
   if(d.tier>=3&&o.tier>=3){d.vip=15;d.tfx=(Math.random()-.5)*.5;d.tt=.78;a.S.banner={big:'✨ '+a.short(u.name,12),sub:L.spot,t:0,dur:2.4,col:'#ff2ec4',small:true}}
   if(o.v>=1000){th.huge={u,kind:d.kind,img:d.img,t:0,dur:6,label:o.emoji+' '+o.name};a.S.shake=.6;th.dancers.forEach(x=>x.hop=1);a.drop();a.photoRain(u,20)}
   doFx(a,fxFor(o.name),u,d);return}
  if(type==='fill'){for(let i=0;i<14;i++){const n=['MgMg','Su Su','Ko Aung','Thiri','Jessi','Tom','Aye Aye','Nilar','Leo','Mia','Phyo','Sandy','Emma','Jay'][i];spawn(a,a.U({id:'fill_'+n+Math.random(),name:n}),true)}return}
  if(type==='control'&&o.action==='launch'){a.drop()}},
 update(a,dt){const th=a.S.th,now=a.now,sec=a.section;
  ['danceoff','rainbow','lasers','pyro','disco'].forEach(k=>th[k]=Math.max(0,th[k]-dt));if(th.tip){th.tip.t+=dt;if(th.tip.t>2.6)th.tip=null}if(th.screen)th.screen.t+=dt;if(th.huge){th.huge.t+=dt;if(th.huge.t>th.huge.dur)th.huge=null}
  if(sec==='drop'&&th.lastSec==='build'){a.S.banner={big:'🔊 DROP!',sub:'',t:0,dur:1.4,col:'#33e1ff',small:true};th.dancers.forEach(x=>x.hop=1);a.S.punch=1;if(!a.lite)for(let i=0;i<40;i++)a.P.push({k:'conf',x:a.rnd(0,W),y:a.rnd(-100,0),vx:a.rnd(-30,30),vy:a.rnd(80,160),g:20,rot:0,vr:a.rnd(-6,6),ph:a.rnd(0,6),l:5,c:a.pick(NEON)})}th.lastSec=sec;
  const b=a.beat;
  for(const d of th.dancers){d.hop=Math.max(0,d.hop-dt*2.2);d.glow=Math.max(0,d.glow-dt);d.vip=Math.max(0,d.vip-dt);if(d.bub){d.bub.t+=dt;if(d.bub.t>3.2)d.bub=null}
   if(d.leaving){d.al+=dt*1.5;continue}
   if(th.danceoff>0)d.move='spin';else if(Math.floor(b/8)!==d.mb){d.mb=Math.floor(b/8);if(Math.random()<.5)d.move=a.pick(MOVES)}
   if(Math.random()<dt*.08&&!d.vip){d.tfx=(Math.random()*2-1)*.85;d.tt=.1+Math.random()*.72}
   const sp=d.t>1?.6:.12;d.fx+=(d.tfx-d.fx)*Math.min(1,dt*sp*3);d.t+=(d.tt-d.t)*Math.min(1,dt*sp*3);
   if(now-d.last>(d.tier?600:240))d.leaving=true}
  th.dancers=th.dancers.filter(d=>!d.leaving||d.al<1)},
 draw(a){const g=g3(a),th0=a.S.th;if(g){g.render(a.now,{beat:a.beat,section:a.section,rainbow:th0.rainbow,lasers:th0.lasers,disco:th0.disco,lite:a.lite});a.ctx.drawImage(g.canvas,0,0,W,H);
    const bp=g.project(0,.9,-6.9),k=Math.min(1.3,19/bp.d),c=a.ctx;c.save();c.translate(bp.x-270*k,bp.y-340*k);c.scale(k,k);drawBooth(a);c.restore();drawScreen(a,g)}else{drawRoom(a);drawFloor(a);drawBooth(a)}const th=a.S.th;[...th.dancers].sort((x,y)=>x.t-y.t).forEach(d=>drawDancer(a,d))},
 drawHud,drawTop:drawHuge
});
})();
