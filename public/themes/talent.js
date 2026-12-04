/* 🏆 Talent Show — viewers audition on a 3D stage as sticker performers; judges vote; gifts = Golden Buzzer.
   Comment = join the audition queue · ❤️ = applause (more YES) · 👍 in chat = cheer for the performer
   Gift tiers: Small skip + spotlight · Medium 3× YES · Big GOLDEN BUZZER · Huge golden buzzer + becomes a judge.
   Judges art (optional): assets/talent/judge1.png, judge2.png, judge3.png (bust, transparent). Performers reuse assets/dj/s01-s12.png. */
(function(){
const W=540,H=960,BASE3D=(document.currentScript&&document.currentScript.src)||location.href;let G3=null,G3try=false;
function g3(a){if(!G3try){G3try=true;import(new URL('../scene3d.js',BASE3D).href).then(m=>{try{G3=m.create('arena',{lite:a.lite})}catch(e){console.warn('3D off',e)}}).catch(e=>console.warn('3D off',e))}return G3}
const hash=s=>{let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h};
const STK=[];for(let i=1;i<=12;i++){const im=new Image();im.src='assets/dj/s'+String(i).padStart(2,'0')+'.png';STK.push(im)}
const ACTS=['dance','sing','magic','beatbox','juggle'];
const ACT_ICON={dance:'💃',sing:'🎤',magic:'🎩',beatbox:'🥁',juggle:'🤹',ballet:'🩰',guitar:'🎸',breakdance:'🕺',comedy:'😂'};
/* 3D kid performers p01-p12 (Gemini art) and the act each one does */
const PACT=['dance','sing','magic','dance','ballet','guitar','dance','breakdance','juggle','beatbox','dance','comedy'];
const kid=(a,i)=>a.IMG['talent/p'+String(i+1).padStart(2,'0')];
const LEDR={x:51,y:247,w:439,h:237},STAGE={x:270,y:566};
const FIN_MAX=8,TCOL=['#c4b5fd','#4cc9f0','#b06cff','#ffd166','#f72585'];
const JUDGE_COL=[['#f1c27d','#3b2416','#185FA5'],['#e0ac69','#111','#993556'],['#ffdbac','#7a4a24','#0F6E56']];

/* ---------- queue ---------- */
function enqueue(a,u,v,tier){const th=a.S.th;if(th.cur&&th.cur.u.id===u.id&&th.cur.phase!=='exit'){if(tier>th.cur.tier){th.cur.tier=tier;th.cur.up=true}return}
  let j=th.queue.find(x=>x.u.id===u.id);if(!j){if(!tier&&th.queue.length>=60)return;j={u,tier:0,seq:++th.seq};th.queue.push(j)}
  j.tier=Math.max(j.tier,tier);th.queue.sort((x,y)=>y.tier-x.tier||x.seq-y.seq)}
function nextAct(a){const th=a.S.th;const j=th.queue.shift();if(!j){th.cur=null;return}const h=hash(j.u.id+j.u.name),q=th.queue.length;
  th.cur={u:j.u,tier:j.tier,img:h%12,act:kid(a,h%12)?PACT[h%12]:ACTS[h%ACTS.length],kidArt:!!kid(a,h%12),phase:'enter',t:0,perf:(j.tier?5:4)*(q>10?.65:q>5?.8:1),votes:null,cheer:0,up:false};a.sfx.pop()}
function decideVotes(a,c){const th=a.S.th;if(c.tier>=2)return[1,1,1];const p=.45+Math.min(.35,c.cheer*.03+th.applause*.02)+(c.tier?.15:0);
  const v=[0,1,2].map(()=>Math.random()<p?1:0);if(c.tier===1&&v.reduce((s,x)=>s+x,0)<2)v[1]=v[2]=1;return v}
function toFinal(a,c,gold){const th=a.S.th;th.fin.push({u:c.u,img:c.img,gold,t:0});if(th.fin.length>=FIN_MAX)startFinal(a)}
function startFinal(a){const th=a.S.th;if(th.final)return;th.final={t:0,list:th.fin.slice(-FIN_MAX)};a.S.banner={big:a.T().grand,sub:'',t:0,dur:3,col:'#ffd166'};a.drop&&a.drop();a.announce(a.T().sayFinal,4);a.sfx.fan(4);a.S.flash=.6}

/* ---------- video clips (assets/talent/anim, keyed by tools/key_talent.py): kids k01-k12, judges j1-j3 idle/cheer ----------
   WebM VP9 alpha in Chrome/OBS; Safari/iPhone use *_sheet.webp. Missing or still loading -> the PNG art is drawn instead. */
const TV={meta:null,vid:false,el:{},sh:{},jst:[{},{},{}]};
function tvInit(){if(TV.meta!==null)return;TV.meta=false;
  fetch('assets/talent/anim/clips.json').then(r=>r.ok?r.json():null).then(m=>{if(!m)return;const v=document.createElement('video'),ua=navigator.userAgent,safari=/^((?!chrome|chromium|android|crios|edg).)*safari/i.test(ua)||/iPhone|iPad/.test(ua);
    TV.vid=!safari&&!!(v.canPlayType('video/webm; codecs="vp9"')||v.canPlayType('video/webm; codecs="vp09.00.10.08"'));
    for(const k in m){if(TV.vid){const el=document.createElement('video');el.muted=true;el.playsInline=true;el.loop=m[k].loop;el.preload='auto';el.src='assets/talent/anim/'+k+'.webm';el.load();el._last=0;TV.el[k]=el}
      else{const im=new Image();im.src='assets/talent/anim/'+k+'_sheet.webp';TV.el[k]=im}}TV.meta=m}).catch(()=>{})}
const tvReady=k=>{const e=TV.meta&&TV.el[k];return!!e&&(TV.vid?e.readyState>=2:e.complete&&e.naturalWidth>0)};
function tvPlay(k,now,restart){const e=TV.el[k];if(!TV.vid||!e)return;e._last=now;if(restart){try{e.currentTime=0}catch(_){}e._ct=-1}if(e.paused&&!(e.ended&&!e.loop))e.play().catch(()=>{});
  // watchdog: a clip that stops advancing (blocked autoplay, decoder limit) switches to its sprite sheet
  if(!e._stuck&&!(e.ended&&!e.loop)){if(e.currentTime!==e._ct){e._ct=e.currentTime;e._ctT=now}else if(now-(e._ctT||now)>1.5){e._stuck=true;const im=new Image();im.src='assets/talent/anim/'+k+'_sheet.webp';TV.sh[k]=im}}}
function tvSweep(now){if(!TV.vid||!TV.meta)return;for(const k in TV.el){const e=TV.el[k];if(!e.paused&&now-e._last>1.2)e.pause()}}
// draw clip k with its foot at (x,y); h = wanted body height; t0 = start time for sprite sheets
function tvBlit(c,k,x,y,h,now,t0,alpha){const m=TV.meta[k],e=TV.el[k],sc=h/m.ref,dx=x-m.foot[0]*sc,dy=y-m.foot[1]*sc;c.save();if(alpha!=null)c.globalAlpha*=alpha;
  const sh=TV.vid&&e._stuck&&TV.sh[k]&&TV.sh[k].complete&&TV.sh[k].naturalWidth?TV.sh[k]:null;
  if(TV.vid&&!sh)c.drawImage(e,dx,dy,m.w*sc,m.h*sc);else{const S=m.sheet,src=sh||e;let f=Math.floor((now-(t0||0))*S.fps);f=m.loop?((f%S.n)+S.n)%S.n:Math.min(S.n-1,Math.max(0,f));c.drawImage(src,(f%S.cols)*S.fw,Math.floor(f/S.cols)*S.fh,S.fw,S.fh,dx,dy,m.w*sc,m.h*sc)}c.restore()}
const KSC=[1,1,1,1,1,1,.91,.68,.93,1,1,1];// PNG fallback: crouched / jumping kids drawn smaller so all kids share one scale
const kidClip=i=>'k'+String(i+1).padStart(2,'0');
/* ---------- lively 2D extras: shine sweeps, audience, dust, equalizer ---------- */
function shine(a,x,y,w,h,r,per,col,off){const c=a.ctx,t=((a.now+(off||0))%per)/per,sx=x-80+t*(w+160);if(t>.6)return;c.save();a.rr(x,y,w,h,r);c.clip();
  const g=c.createLinearGradient(sx-40,y,sx+40,y+h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,col||'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(sx-60,y,120,h);c.restore()}
const DUST=Array.from({length:40},(_,i)=>({x:(i*97)%540,y:120+(i*53)%480,s:.6+((i*7)%10)/10,ph:i*1.7}));
function drawDust(a){if(a.lite)return;const c=a.ctx,t=a.now;c.save();c.globalCompositeOperation='lighter';
  DUST.forEach(d=>{const y=120+((d.y-120-t*12*d.s)%480+480)%480,x=d.x+Math.sin(t*.7+d.ph)*14,al=.25+.25*Math.sin(t*2+d.ph);c.fillStyle='rgba(255,240,255,'+al+')';c.beginPath();c.arc(x,y,1.2*d.s+.4,0,7);c.fill()});c.restore()}
// audience silhouettes between the stage and the judges: bob to the beat, phone lights / glow sticks, hands up on YES / Golden Buzzer
const CROWD=Array.from({length:22},(_,i)=>({x:8+i*25+((i*13)%9),row:i%2,hue:(i*47)%360,stick:i%3===0,phone:i%4===1,ph:i*.9}));
function drawCrowd(a){const c=a.ctx,th=a.S.th,cur=th.cur,b=a.beat,t=a.now,hype=th.buzz>0||!!th.final||(cur&&cur.phase==='result'&&cur.votes&&cur.votes.reduce((s,x)=>s+x,0)>=2)||th.applause>3;
  c.save();CROWD.forEach((p,i)=>{const y=(p.row?676:664)+(p.row?0:0),bob=-Math.abs(Math.sin((b+p.ph*.25)*Math.PI))*(hype?7:3),x=p.x;
    c.fillStyle=p.row?'#12081f':'#1c0d30';c.beginPath();c.arc(x,y-14+bob,9,0,7);c.fill();c.beginPath();c.ellipse(x,y+6+bob,15,12,0,Math.PI,0);c.fill();
    if(hype||p.stick||p.phone){const up=hype?1:.55,sw=Math.sin(t*3+p.ph)*(hype?.6:.35),hx=x+(i%2?8:-8),hy=y-6+bob;
      c.strokeStyle=c.fillStyle;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(hx,hy);const ex=hx+Math.sin(sw)*22*up,ey=hy-Math.cos(sw)*22*up;c.lineTo(ex,ey);c.stroke();
      if(!a.lite&&(p.stick||hype)){const col=th.buzz>0?'rgba(255,209,102,':'hsla('+((p.hue+b*40)%360)+',100%,65%,';c.globalCompositeOperation='lighter';c.strokeStyle=th.buzz>0?'#ffd166':'hsl('+((p.hue+b*40)%360)+',100%,70%)';c.lineWidth=3;c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+Math.sin(sw)*12,ey-Math.cos(sw)*12);c.stroke();a.glow(ex,ey-6,14,col+'.35)');c.globalCompositeOperation='source-over'}
      else if(p.phone&&!a.lite){c.globalCompositeOperation='lighter';a.glow(ex,ey-2,10,'rgba(200,230,255,.5)');c.fillStyle='#e8f4ff';c.fillRect(ex-2,ey-5,4,6);c.globalCompositeOperation='source-over'}}});c.restore()}
function drawEq(a,x,y,w,h,col){const c=a.ctx,b=a.beat,n=9,bw=w/n;for(let i=0;i<n;i++){const v=.25+.75*Math.abs(Math.sin(b*Math.PI*(1+i%3*.5)+i*1.3))*Math.pow(1-(b%1)*.6,1);c.fillStyle=col;a.rr(x+i*bw+1,y+h-h*v,bw-3,h*v,2);c.fill()}}
/* ---------- guest judges: Galaxy / 1000+ coins takes a seat for 10 min (centre → left → right; full = the longest-seated one leaves) ---------- */
const GUEST_SEC=600,SEAT_ORDER=[1,0,2],FACE={j1:[0,108,52],j2:[0,82,48],j3:[0,86,46]};
function seatGuest(a,u){const th=a.S.th,G=th.guests;let k=G.findIndex(g=>g&&g.u.id===u.id);
  if(k<0)k=SEAT_ORDER.find(i=>!G[i]);if(k==null)k=SEAT_ORDER.reduce((o,i)=>G[i].t0<G[o].t0?i:o,SEAT_ORDER[0]);
  const old=G[k];if(old&&old.u.id!==u.id)a.S.crowns.delete(old.u.id);G[k]={u,t0:a.now,pop:0};a.S.crowns.add(u.id);return k}
function guestTick(a,dt){const th=a.S.th,L=a.T();th.guests.forEach((g,k)=>{if(!g)return;g.pop=Math.min(1,g.pop+dt*2);if(a.now-g.t0>GUEST_SEC){a.S.crowns.delete(g.u.id);th.guests[k]=null;a.announce(a.say2(L.sayBack,{name:g.u.name}),4)}})}
/* ---------- music per act (engine sequencer, all original patterns — no songs) ---------- */
const BASE_MUSIC={bpm:118,key:55,mode:'major',prog:[0,5,3,4],lead:'square',arp:'triangle',bass:'sawtooth',drums:'edm',pad:'triangle',density:.35};
const pick8=(arr,i)=>arr[((i%arr.length)+arr.length)%arr.length];
const MUS={
 // 💃 dance: four-on-the-floor EDM, off-beat saw bass, bright stabs
 dance:{bpm:124,key:57,mode:'minor',prog:[0,5,2,6],drums:'edm',offbass:true,stab:true,arp:'square',bass:'sawtooth',lead:'square',density:.3},
 // 🕺 breakdance: boom-bap with a scratchy stab
 breakdance:{bpm:94,key:50,mode:'minor',prog:[0,0,5,6],swing:true,custom(x){const{st,spb,note,drum,chord,deg}=x,c=chord(deg);
   if(st===0||st===7||st===10)drum('kick');if(st===4||st===12)drum('snare');if(st%2===0)drum('hat');if(st===15&&x.bar%2)drum('hat');
   if(st===0||st===10)note(c[0]-24,spb*5,'sine',.36);if(st===3||st===11)note(c[2]+12,spb*.6,'square',.05);if(st===14&&x.bar%4===3)note(c[0]+24,spb*1.2,'sawtooth',.04)}},
 // 🎤 sing: warm pop ballad groove, sweet melody line
 sing:{bpm:100,key:60,mode:'major',prog:[0,4,5,3],custom(x){const{st,spb,note,drum,chord,deg,penta,key}=x,c=chord(deg);
   if(st===0||st===8)drum('kick');if(st===4||st===12)drum('clap');if(st%4===2)drum('hat');
   if(st===0)note(c[0]-24,spb*7,'triangle',.3);if(st===8)note(c[0]-17,spb*7,'triangle',.24);
   if(st===0)c.forEach(n=>note(n,spb*15,'triangle',.03));if(st%4===2)note(c[(st/2)%3]+12,spb*1.5,'sine',.05);
   const mel=[0,2,4,2, 4,7,9,7, 9,7,4,2, 4,2,0,-1];if(st%2===0){const i=(x.bar%4)*8+st/2,v=mel[i%16];if(v>=0)note(key+12+penta[v%5]+12*Math.floor(v/5),spb*(st%8===0?3.5:1.8),'sine',.1)}}},
 // 🩰 ballet: music-box waltz in 3/4
 ballet:{bpm:92,key:64,mode:'major',prog:[0,3,4,0,5,1,4,4],steps:12,custom(x){const{st,spb,note,chord,deg,penta,key}=x,c=chord(deg);
   if(st===0)note(c[0]-24,spb*4,'triangle',.3);if(st===4||st===8)c.forEach(n=>note(n-12,spb*2.5,'sine',.07));
   const mel=[4,null,5,6,null,4, 7,null,6,5,null,4];if(st%2===0){const v=mel[(st/2+(x.bar%2)*6)%12];if(v!=null)note(key+12+penta[v%5]+12*Math.floor(v/5)+(x.bar%4>1?2:0),spb*3,'sine',.16)}
   if(st===10&&x.bar%2)note(key+36,spb*2,'sine',.03)}},
 // 🎸 guitar: acoustic strum D-DU-UDU, light cajon
 guitar:{bpm:104,key:52,mode:'major',prog:[0,4,5,3],custom(x){const{st,spb,note,drum,chord,deg}=x,c=chord(deg,1),strum=(dir,v)=>{const ns=[c[0]-12,c[1]-12,c[2]-12,c[0],c[1]];(dir>0?ns:ns.slice().reverse()).forEach((n,i)=>note(n,spb*(dir>0?3:1.6),'sawtooth',v,i*.012))};
   if([0,4,6,10,12,14].includes(st))strum(st===6||st===10||st===14?-1:1,st===0||st===4?.035:.022);if(st===0||st===8)note(c[0]-36,spb*4,'triangle',.28);
   if(st===0||st===8)drum('kick');if(st===4||st===12)drum('clap')}},
 // 🎩 magic: mysterious minor celesta + low drone
 magic:{bpm:84,key:57,mode:'minor',prog:[0,5,3,4],custom(x){const{st,spb,note,chord,deg,key}=x,c=chord(deg,1);
   if(st===0)note(key-24,spb*16,'sawtooth',.1);if(st===0)c.forEach(n=>note(n-12,spb*15,'triangle',.055));
   if(st%2===0){const up=[0,1,2,1,2,0,2,1][st/2];note(c[up]+12+(st>=8?12:0),spb*2.5,'sine',.15)}if(st===12&&x.bar%2)note(key+48,spb*3,'sine',.04,spb)}},
 // 🤹 juggle & 😂 comedy: circus oom-pah
 juggle:{bpm:136,key:60,mode:'major',prog:[0,0,4,4,0,0,4,0],custom(x){const{st,spb,note,drum,chord,deg,key}=x,c=chord(deg);
   if(st===0||st===8){note(c[0]-24,spb*1.8,'square',.26);drum('kick')}if(st===4||st===12)c.forEach(n=>note(n,spb*1.2,'square',.07));if(st===4||st===12)drum('snare');
   const run=[0,2,4,5,7,5,4,2];if(st%2===0)note(key+12+[0,2,4,5,7,9,11,12][run[(st/2+x.bar*3)%8]],spb*1.2,'square',.12)}},
 comedy:{bpm:128,key:58,mode:'major',prog:[0,3,4,0],custom(x){const{st,spb,note,drum,chord,deg,key}=x,c=chord(deg);
   if(st===0||st===8){note(c[0]-24,spb*1.8,'square',.26);drum('kick')}if(st===4||st===12)c.forEach(n=>note(n,spb*1.2,'triangle',.08));if(st===4||st===12)drum('snare');
   if(st===0&&x.bar%2===0)note(key+24,spb*3,'sine',.13);if(st===14&&x.bar%2===1){note(key+19,spb*1.5,'square',.11);note(key+12,spb*3,'square',.11,spb*2)}}},
 // 🥁 beatbox: drums only, heavy and bouncy
 beatbox:{bpm:96,key:48,mode:'minor',prog:[0],custom(x){const{st,spb,note,drum}=x;
   if(st===0||st===6||st===10)drum('kick');if(st===4||st===12)drum('snare');if(st%2===1||st===14)drum('hat');if(st===15)drum('clap');if(st===0||st===10)note(36,spb*3,'sine',.3)}},
 // 🇲🇲 traditional: pentatonic "pat waing"-style tuned drum runs, bell & clapper on the beat, slow oboe-like line
 traditional:{bpm:112,key:62,mode:'major',prog:[0],custom(x){const{st,spb,note,drum,penta,key}=x;
   const run=[0,1,2,3,4,3,2,1, 2,3,4,5,4,3,2,0];note(key+penta[run[(st+x.bar*5)%16]%5]+12*Math.floor(run[(st+x.bar*5)%16]/5)-12,spb*1.1,'sine',.13);
   if(st%4===0)note(key+43,spb*1.5,'sine',.035);if(st%4===2)drum('hat');if(st===0)drum('kick');
   if(st%4===0){const hn=[4,null,3,2, 4,5,4,null, 2,1,0,null, 2,null,0,null];const v=hn[(st/4+x.bar*4)%16];if(v!=null)note(key+12+penta[v%5]+12*Math.floor(v/5),spb*3.6,'square',.07)}}},
 // 🥁 judges deciding: snare roll that grows
 roll:{bpm:120,key:55,mode:'major',prog:[0],custom(x){const{st,spb,note,drum}=x;drum('snare');if(st%8===0)note(31,spb*7,'triangle',.3)}},
};
const KMUS=['dance','sing','magic','breakdance','ballet','guitar','dance','breakdance','juggle','beatbox','traditional','comedy'];// music per kid p01-p12
const musicKey=th=>th.final?null:th.cur?(th.cur.phase==='judge'?'roll':th.cur.phase==='exit'?null:(th.cur.kidArt?KMUS[th.cur.img%12]:th.cur.act)):null;
/* ---------- drawing helpers ---------- */
function drawPerformer(a,img,x,y,s,p,tier,glow){const c=a.ctx,k3=kid(a,img),im=k3||STK[img];c.save();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+2,34*s,8*s,0,0,7);c.fill();
  if(glow&&!a.lite){c.globalCompositeOperation='lighter';a.glow(x,y-50*s,70*s,glow);c.globalCompositeOperation='source-over'}
  tvInit();const kc=kidClip(img%12);if(k3&&tvReady(kc)){tvPlay(kc,a.now);tvBlit(c,kc,x,y+(p.gold?(p.dy||0):(p.dy||0)*.35),150*s,a.now,0);c.restore();return}
  c.translate(x,y+(p.dy||0));c.rotate(p.rot||0);
  if(k3){const k=150*s/420*(KSC[img%12]||1),sq=p.sq||1;c.scale((p.sx||1)*k*(2-sq),k*sq);c.drawImage(im,-im.width/2,-im.height)}
  else if(im.complete&&im.naturalWidth){const h=92*s,k=h/im.height,sq=p.sq||1;c.scale((p.sx||1)*k*(2-sq),k*sq);c.drawImage(im,-im.width/2,-im.height)}
  else{c.fillStyle=TCOL[tier];c.beginPath();c.ellipse(0,-40*s,30*s,38*s,0,0,7);c.fill()}
  c.restore()}
function nameTag(a,u,x,y,col){const c=a.ctx,nm=a.short(u.name,12);c.font=a.F(700,13);const w=c.measureText(nm).width+40;a.rr(x-w/2,y-12,w,24,12);c.fillStyle='rgba(10,4,30,.85)';c.fill();c.lineWidth=2;c.strokeStyle=col||'#ffd166';c.stroke();a.drawAv(u,x-w/2+13,y,9,col||'#ffd166',1.5);a.txt(nm,x-w/2+27,y+.5,13,'#fff','left',700)}
function drawJudge(a,k,x,y,vote,show){const c=a.ctx,th=a.S.th,img=a.IMG['talent/judge'+(k+1)],now=a.now,bob=Math.sin(now*1.6+k)*2,gu=th.guests[k];let face=null;
  if(img){const h=a.IMG['talent/bg']?132:150;tvInit();const ki='j'+(k+1)+'_idle',kc='j'+(k+1)+'_cheer',J=TV.jst[k];
    if(tvReady(ki)){const yes=show&&vote===1,cur=th.cur;if(yes&&J.for!==cur&&tvReady(kc)){J.for=cur;J.t0=now;tvPlay(kc,now,true)}
      const cheering=J.t0!=null&&now-J.t0<TV.meta[kc].frames/TV.meta[kc].fps-.05;
      const kk=cheering?kc:ki;if(cheering){tvPlay(kc,now);tvBlit(c,kc,x,y+40,h,now,J.t0)}else{J.t0=null;tvPlay(ki,now);tvBlit(c,ki,x,y+40,h,now,k*.7)}
      if(gu){const m=TV.meta[kk],sc=h/m.ref,e=TV.el[kk],fps=m.sheet.fps;let f=TV.vid&&!e._stuck?Math.round(e.currentTime*m.fps):Math.floor((now-(cheering?J.t0:k*.7))*fps)*3;f=Math.max(0,Math.min(m.head.length-1,m.loop?f%m.frames:f));
        const hd=m.head[f],F=FACE['j'+(k+1)];face={x:x-m.foot[0]*sc+(hd[0]+F[0])*sc,y:y+40-m.foot[1]*sc+(hd[1]+F[1])*sc,r:F[2]*sc}}}
    else{const w=img.width*h/img.height;c.drawImage(img,x-w/2,y+40-h+bob,w,h);if(gu)face={x,y:y+40-h*.66+bob,r:h*.17}}}
  else{const [sk,hair,suit]=JUDGE_COL[k];c.fillStyle=suit;a.rr(x-34,y-4+bob,68,56,18);c.fill();c.fillStyle=sk;c.beginPath();c.arc(x,y-28+bob,24,0,7);c.fill();c.fillStyle=hair;c.beginPath();c.arc(x,y-34+bob,25,Math.PI,0);c.fill();
    c.fillStyle='#1d1b2e';[-8,8].forEach(d=>{c.beginPath();c.arc(x+d,y-28+bob,3,0,7);c.fill()});c.strokeStyle='#7a2d2d';c.lineWidth=2.5;c.beginPath();c.arc(x,y-21+bob,7,.15*Math.PI,.85*Math.PI);c.stroke()}
  if(gu){if(!face)face={x,y:y-28+bob,r:30};const pk=a.easeBack(gu.pop),r=face.r*1.12*pk;if(!a.lite){c.save();c.globalCompositeOperation='lighter';a.glow(face.x,face.y,r*1.8,'rgba(255,209,102,.45)');c.restore()}
    a.drawAv(gu.u,face.x,face.y,r,'#ffd166',3.5);a.crown(face.x,face.y-r-4,.9*pk);
}
  if(show&&vote!=null){const L=a.T(),yes=vote===1,sc=Math.min(1,show*5);c.save();c.translate(x,y-92);c.scale(sc,sc);a.rr(-36,-18,72,36,8);c.fillStyle=yes?'#1D9E75':'#5F5E5A';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();a.txt(yes?L.yes:L.maybe,0,1,yes?20:15,'#fff','center',700);c.restore()}}
function guestPlate(a,x,y,gu){const c=a.ctx,left=Math.max(0,GUEST_SEC-(a.now-gu.t0)),mm=Math.floor(left/60),ss=String(Math.floor(left%60)).padStart(2,'0'),nm='👑 '+a.short(gu.u.name,9)+'  ⏱ '+mm+':'+ss;
  c.font=a.F(700,11);const w=c.measureText(nm).width+16;a.rr(x-w/2,y,w,20,10);c.fillStyle='rgba(10,4,30,.9)';c.fill();c.lineWidth=1.5;c.strokeStyle=left<60?'#ff8fa3':'#ffd166';c.stroke();a.txt(nm,x,y+10.5,11,left<60?'#ff8fa3':'#ffd166','center',700)}
function drawDesk(a){const c=a.ctx,th=a.S.th,y=a.IMG['talent/bg']?706:556,cur=th.cur,show=cur&&cur.phase==='result'?cur.t:cur&&cur.phase==='exit'?1:0;
  [[130,0],[270,1],[410,2]].forEach(([x,k])=>drawJudge(a,k,x,y-6,cur&&cur.votes?cur.votes[k]:null,show));
  {const dg=c.createLinearGradient(0,y+26,0,y+112);dg.addColorStop(0,'#5a3418');dg.addColorStop(1,'#2a1608');c.fillStyle=dg;a.rr(30,y+26,480,86,10);c.fill();c.fillStyle='#8a5a32';a.rr(30,y+26,480,10,5);c.fill();shine(a,30,y+26,480,86,10,5,'rgba(255,220,170,.18)');
    const b=a.beat,gold=th.buzz>0;for(let i=0;i<24;i++){const lx=44+i*19.5,on=(Math.floor(b*2)+i)%3===0;c.fillStyle=on?(gold?'#ffd166':'hsl('+((i*25+b*30)%360)+',100%,70%)'):'rgba(255,255,255,.12)';c.beginPath();c.arc(lx,y+60,2.6,0,7);c.fill();if(on&&!a.lite){c.save();c.globalCompositeOperation='lighter';a.glow(lx,y+60,9,gold?'rgba(255,209,102,.5)':'rgba(255,180,255,.35)');c.restore()}}}
  [[130,0],[270,1],[410,2]].forEach(([x,k])=>{if(th.guests[k])guestPlate(a,x,y+30,th.guests[k])});
  // golden buzzer
  const press=th.buzz>0?Math.min(1,(1.2-th.buzz)*6):0,bx=270,by=y+74;if(th.buzz>0&&!a.lite)a.glow(bx,by-6,90,'rgba(255,209,102,.6)');else if(!a.lite){c.save();c.globalCompositeOperation='lighter';a.glow(bx,by-6,50+10*Math.pow(1-(a.beat%1),3),'rgba(255,209,102,'+(.18+.14*Math.pow(1-(a.beat%1),3))+')');c.restore()}
  c.fillStyle='#854F0B';c.beginPath();c.ellipse(bx,by+10,46,14,0,0,7);c.fill();c.fillStyle='#BA7517';c.beginPath();c.ellipse(bx,by+4,42,12,0,0,7);c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.ellipse(bx,by-6+press*6,36,22-press*8,0,Math.PI,0);c.lineTo(bx+36,by-2+press*6);c.ellipse(bx,by-2+press*6,36,10,0,0,Math.PI);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.ellipse(bx-10,by-16+press*6,10,5,-.3,0,7);c.fill();{const tw=(a.now*1.3)%3;if(tw<.6){const k=Math.sin(tw/.6*Math.PI),sx2=bx+14,sy2=by-20;c.save();c.fillStyle='rgba(255,255,255,'+k+')';c.translate(sx2,sy2);c.rotate(a.now);c.beginPath();for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.moveTo(0,0);c.lineTo(1.6,-1.6);c.lineTo(0,-8*k);c.lineTo(-1.6,-1.6)}c.fill();c.restore()}}
  const L=a.T();{const n=th.guests.filter(Boolean).length;a.txt(n?L.guestN.replace('{n}',n):L.judges,bx,y+104,12,'#ffd166','center',700,3)}}
/* moving stage lights: beams from the top rig sweep to the beat, LED shimmer, floor pools; gold on Golden Buzzer */
const RIG_X=[80,153,218,312,384,452],HUES=[300,190,50,330,210,40];
function drawLights(a){const c=a.ctx,th=a.S.th,cur=th.cur,b=a.beat,t=a.now,on=cur&&(cur.phase==='perform'||cur.phase==='judge'||cur.phase==='result'),gold=th.buzz>0||(cur&&cur.gold&&cur.phase!=='enter'),fin=!!th.final;
  const pulse=Math.pow(1-(b%1),3),n=a.lite?3:6;c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const k=a.lite?i*2:i,x=RIG_X[k],y=118,sp=on||fin?1.6:.6,sw=Math.sin(t*sp+k*1.1)*(on||fin?150:90),
    tx=on&&k%2===0?STAGE.x+Math.sin(t*3+k)*40:x+sw,ty=on&&k%2===0?STAGE.y:600+Math.cos(t*1.3+k)*30,
    hue=gold?45:(HUES[k]+b*30)%360,al=(gold?.5:on?.34:.22)+pulse*(on||fin?.18:.08),wb=on?70:56,ang=Math.atan2(ty-y,tx-x),px=Math.sin(ang),py=-Math.cos(ang);
    const g=c.createLinearGradient(x,y,tx,ty);g.addColorStop(0,'hsla('+hue+',100%,75%,'+al+')');g.addColorStop(1,'hsla('+hue+',100%,60%,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(x-px*5,y-py*5);c.lineTo(x+px*5,y+py*5);c.lineTo(tx+px*wb,ty+py*wb);c.lineTo(tx-px*wb,ty-py*wb);c.closePath();c.fill();
    a.glow(x,y,16+10*pulse,'hsla('+hue+',100%,85%,'+(.55+.4*pulse)+')');
    a.glow(tx,ty-4,44,'hsla('+hue+',100%,70%,'+(al*.9)+')')}
  // LED screen shimmer + scan bar
  const R=LEDR,sx=R.x+((t*160)%(R.w+120))-60;c.save();c.beginPath();c.rect(R.x,R.y,R.w,R.h);c.clip();
  const sg=c.createLinearGradient(sx-60,0,sx+60,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,gold?'rgba(255,215,120,.16)':'rgba(180,140,255,.12)');sg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sg;c.fillRect(sx-60,R.y,120,R.h);
  c.fillStyle=gold?'rgba(255,200,80,'+(.08*pulse)+')':'rgba(200,120,255,'+(.05*pulse)+')';c.fillRect(R.x,R.y,R.w,R.h);c.restore();
  // floor chase lights along the stage edge
  if(!a.lite)for(let i=0;i<14;i++){const fx=40+i*35,lit=(Math.floor(b*2)+i)%4===0;if(lit)a.glow(fx,628,22,gold?'rgba(255,210,100,.5)':'hsla('+((i*40+b*20)%360)+',100%,70%,.45)')}
  c.restore()}
function drawStage(a,G){const c=a.ctx,th=a.S.th,cur=th.cur,b=a.beat,L=a.T(),BG=a.IMG['talent/bg'];
  const sp=BG?STAGE:G?G.project(0,1.2,-5.2):{x:270,y:380},led=BG?[{x:LEDR.x,y:LEDR.y},{x:LEDR.x+LEDR.w,y:LEDR.y+LEDR.h*.52}]:G?[G.project(-3.1,6.1,-8.88),G.project(3.1,2.7,-8.88)]:[{x:130,y:140},{x:410,y:290}];
  const sx=led[0].x,sy=led[0].y,sw=led[1].x-sx,sh=led[1].y-sy,big=!!(BG&&kid(a,cur?cur.img:0));
  if(th.final){const list=th.final.list,n=list.length;c.fillStyle='rgba(20,5,40,.85)';c.fillRect(sx,sy,sw,sh);a.txt(L.grand,sx+sw/2,sy+sh/2,a.fitSize(L.grand,30,sw-20),'#ffd166','center',700,5);
    list.forEach((f,i)=>{const x=sp.x+(i-(n-1)/2)*Math.min(58,440/n),hop=-Math.abs(Math.sin(b*Math.PI+i))*14;drawPerformer(a,f.img,x,sp.y,.85,{dy:hop},f.gold?3:1,f.gold?'rgba(255,209,102,.4)':null);a.drawAv(f.u,x,sp.y+14,9,f.gold?'#ffd166':'#fff',1.5)});return}
  if(!cur){c.fillStyle='rgba(20,5,40,.7)';c.fillRect(sx,sy,sw,sh);a.txt(L.open1,sx+sw/2,sy+sh/2-10,a.fitSize(L.open1,22,sw-20),'#fff','center',700,4);a.txt(L.open2,sx+sw/2,sy+sh/2+20,a.fitSize(L.open2,14,sw-20),'#ffd166','center',700,3);return}
  // LED: performer card
  c.fillStyle='rgba(20,5,40,.85)';c.fillRect(sx,sy,sw,sh);{const ax=sx+sh*.5,ay=sy+sh/2,pr=1+Math.pow(1-(b%1),4)*.06,ar=sh*.34*pr,rc=cur.gold?'#ffd166':TCOL[cur.tier];
    if(!a.lite){c.save();c.globalCompositeOperation='lighter';a.glow(ax,ay,ar*1.6,cur.gold?'rgba(255,209,102,.45)':'rgba(200,120,255,.35)');c.restore()}
    c.save();c.translate(ax,ay);c.rotate(a.now*1.4);c.strokeStyle=rc;c.lineWidth=3;c.setLineDash([10,8]);c.beginPath();c.arc(0,0,ar+6,0,7);c.stroke();c.setLineDash([]);
    for(let i=0;i<3;i++){const an=i*2.09;c.fillStyle='#fff';c.beginPath();c.arc(Math.cos(an)*(ar+6),Math.sin(an)*(ar+6),2.6,0,7);c.fill()}c.restore();a.drawAv(cur.u,ax,ay,ar,rc,4)}
  {const pop=cur.phase==='enter'?a.easeBack(Math.min(1,cur.t/.5)):1;c.save();c.translate(sx+sh*.95,sy+sh*.38);c.scale(pop,pop);a.txt(a.short(cur.u.name,12),0,0,a.fitSize(a.short(cur.u.name,12),24,sw-sh),'#fff','left',700,4);c.restore()}
  if(cur.phase==='perform'||cur.phase==='judge'){drawEq(a,sx+sw-96,sy+sh*.2,84,sh*.6,cur.gold?'rgba(255,209,102,.85)':'rgba(199,125,255,.8)')}
  if(cur.phase==='perform'){const k=Math.min(1,cur.t/cur.perf);c.fillStyle='rgba(255,255,255,.15)';a.rr(sx+sh*.95,sy+sh-14,sw-sh*.95-14,6,3);c.fill();const pg=c.createLinearGradient(sx+sh*.95,0,sx+sw,0);pg.addColorStop(0,'#f72585');pg.addColorStop(1,'#ffd166');c.fillStyle=pg;a.rr(sx+sh*.95,sy+sh-14,(sw-sh*.95-14)*k,6,3);c.fill()}a.txt(ACT_ICON[cur.act]+' '+L.acts[cur.act],sx+sh*.95,sy+sh*.68,15,'#ffd166','left',700,3);
  // performer on stage
  let x=sp.x,p={},t=cur.t;if(cur.phase==='enter')x=sp.x+(1-a.easeBack(Math.min(1,t/.7)))*260;if(cur.phase==='exit')x=sp.x-Math.min(1,t/.6)*300;
  const pb=b+(cur.img%4)*.25,e=1-(pb%1);
  if(cur.phase==='perform'||cur.phase==='judge'||cur.phase==='result'){if(cur.act==='dance')p={dy:-Math.abs(Math.sin(pb*Math.PI))*16,rot:Math.sin(pb*Math.PI)*.15,sq:1-Math.pow(e,3)*.1};
    else if(cur.act==='sing')p={dy:-Math.abs(Math.sin(pb*Math.PI))*4,rot:Math.sin(pb*Math.PI*.5)*.08};else if(cur.act==='magic')p={sx:Math.cos(pb*Math.PI/2)||.05,dy:-6};
    else if(cur.act==='beatbox')p={sq:1-Math.pow(e,2)*.14};
    else if(cur.act==='ballet')p={rot:Math.sin(pb*Math.PI*.5)*.12,dy:-Math.abs(Math.sin(pb*Math.PI*.5))*10};else if(cur.act==='guitar')p={dy:-Math.abs(Math.sin(pb*Math.PI))*5,rot:Math.sin(pb*Math.PI)*.05};
    else if(cur.act==='breakdance')p={rot:Math.sin(pb*Math.PI)*.25,sq:1-Math.pow(e,3)*.12};else if(cur.act==='comedy')p={dy:-Math.abs(Math.sin(pb*Math.PI*2))*6,rot:Math.sin(pb*Math.PI)*.1};else p={dy:-Math.abs(Math.sin(pb*Math.PI*2))*8}}
  if(cur.gold)p={dy:-Math.abs(Math.sin(b*Math.PI))*22,rot:Math.sin(b*Math.PI)*.2,gold:1};
  // spotlight cone
  if(!a.lite&&(cur.tier||cur.gold)){const g=c.createLinearGradient(0,60,0,sp.y);g.addColorStop(0,'rgba(255,240,200,0)');g.addColorStop(1,cur.gold?'rgba(255,209,102,.4)':'rgba(255,240,200,.28)');c.fillStyle=g;c.beginPath();c.moveTo(x-10,60);c.lineTo(x+10,60);c.lineTo(x+90,sp.y+10);c.lineTo(x-90,sp.y+10);c.fill()}
  const ps=1.15,topH=big?185:150;drawPerformer(a,cur.img,x,sp.y,ps,p,cur.tier,cur.gold?'rgba(255,209,102,.45)':null);if(a.S.crowns.has(cur.u.id))a.crown(x,sp.y-topH+(p.dy||0),1.4);
  nameTag(a,cur.u,x,sp.y+22,cur.gold?'#ffd166':TCOL[cur.tier]);
  const ty=BG?sy+sh/2:sp.y-176;if(cur.phase==='judge'||(cur.phase==='result'&&cur.res)){if(BG){c.fillStyle='rgba(20,5,40,.95)';c.fillRect(sx,sy,sw,sh)}}
  if(cur.phase==='judge'){const k=Math.floor(t*8)%2;a.txt('🥁 '+L.drum,sp.x,ty,20,k?'#fff':'#ffd166','center',700,4)}
  if(cur.phase==='result'&&cur.res){a.txt(cur.res,sp.x,ty,a.fitSize(cur.res,26,sw-20),cur.gold?'#ffd166':'#fff','center',700,5)}}
function drawFinalists(a){const c=a.ctx,th=a.S.th,L=a.T(),y=88;a.rr(10,y-16,W-20,34,17);c.fillStyle='rgba(10,4,30,.75)';c.fill();c.lineWidth=1.5;c.strokeStyle='#ffd166';c.stroke();
  shine(a,10,y-16,W-20,34,17,6,'rgba(255,209,102,.22)',3.1);a.txt('🏆 '+L.finalists+' '+th.fin.length+'/'+FIN_MAX,22,y+1,12,'#ffd166','left',700);
  th.fin.slice(-FIN_MAX).forEach((f,i)=>{const x=210+i*40,k=Math.min(1,f.t*4);a.drawAv(f.u,x,y,12*k,f.gold?'#ffd166':'#fff',f.gold?3:1.5);if(f.gold)a.txt('★',x+10,y-10,10,'#ffd166','center',700)})}
function drawQueue(a){const c=a.ctx,th=a.S.th,L=a.T(),q=th.queue,vip=q.filter(j=>j.tier),reg=q.filter(j=>!j.tier),BG=a.IMG['talent/bg'],y0=BG?840:712;
  if(BG){a.rr(10,y0-17,W-20,34,10);c.fillStyle='rgba(30,8,60,.9)';c.fill();c.lineWidth=1.5;c.strokeStyle='#7209b7';c.stroke();a.txt('🎤',26,y0+1,16,'#fff','center',400);
    shine(a,10,y0-17,W-20,34,10,4,'rgba(199,125,255,.3)',1.3);
    q.slice(0,12).forEach((j,i)=>{const yb=y0-Math.max(0,Math.sin((a.beat-i*.12)*Math.PI))*3;if(i===0){const pr=1+Math.pow(1-(a.beat%1),3)*.25;c.strokeStyle='#ffd166';c.lineWidth=2;c.beginPath();c.arc(52,yb,14*pr,0,7);c.stroke()}a.drawAv(j.u,52+i*28,yb,11,j.tier?TCOL[j.tier]:'#c4b5fd',j.tier?2.5:1.5)});a.txt(a.num(q.length)+' '+L.queue,W-20,y0+1,a.fitSize(a.num(q.length)+' '+L.queue,11,150),'#fff','right',600);return}
  a.rr(10,y0-16,W-20,32,8);c.fillStyle='rgba(60,9,108,.85)';c.fill();a.txt('VIP',22,y0+1,12,'#ffd166','left',700);
  vip.slice(0,10).forEach((j,i)=>{a.drawAv(j.u,70+i*30,y0,11,TCOL[j.tier],2.5)});a.txt(BG?a.num(q.length)+' '+L.queue:L.backstage,W-22,y0+1,11,'#fff','right',600);
  const y1=BG?852:756;reg.slice(0,15).forEach((j,i)=>{const x=28+(i%15)*32,bob=Math.sin(a.now*3+i)*1.5;a.drawAv(j.u,x,y1+bob,11,'#c4b5fd',1.5)});
  if(reg.length>15)a.txt('+'+a.num(reg.length-15),W-26,y1+1,12,'#c4b5fd','center',700);
  if(!BG)a.txt(a.num(q.length)+' '+L.queue,22,y1+28,11,'#c4b5fd','left',600)}
function drawHud(a){const c=a.ctx,L=a.T(),th=a.S.th;a.rr(12,14,236,36,18);c.fillStyle='rgba(10,4,30,.82)';c.fill();c.lineWidth=2;c.strokeStyle='#ffd166';c.stroke();shine(a,12,14,236,36,18,4.5,'rgba(255,230,150,.35)');a.txt(L.title,26,32.5,a.fitSize(L.title,18,210),'#ffd166','left',700);
  a.topList().forEach((e,k)=>{const x=W-28-k*32;a.drawAv(e.u,x,32,13,['#ffd166','#d9d9d9','#cd7f32'][k],3);if(e.crown)a.crown(x,14,.7)});
  if(th.tip){const tp=th.tip,k=Math.max(0,Math.min(1,tp.t*5,(2.6-tp.t)*3));c.save();c.globalAlpha=k;c.font=a.F(700,16);const w=c.measureText(tp.text).width+30;a.pill(W/2-w/2,124,w,32,'#f72585','#120a26',2.5);a.txt(tp.text,W/2,140.5,16,'#fff','center',700);c.restore()}
  const y=H-84;c.save();a.rr(10,y-14,W-20,28,14);c.fillStyle='rgba(10,4,30,.85)';c.fill();c.lineWidth=1.5;c.strokeStyle='#7209b7';c.stroke();c.clip();c.font=a.F(700,13);const s=L.menu.join('     ✦     ')+'     ✦     ',w=c.measureText(s).width,off=(a.now*55)%w;for(let x=10-off;x<W;x+=w)a.txt(s,x+12,y+1,13,'#fff','left',700);c.restore();
  a.pill(14,H-46,W-28,34,'rgba(114,9,183,.94)','#120a26',2);shine(a,14,H-46,W-28,34,17,5,'rgba(255,255,255,.28)',2.2);a.txt(L.help,W/2,H-28.5,a.fitSize(L.help,13,W-50),'#fff','center',700)}
function confetti(a,n,gold){const P=a.P;for(let i=0;i<(a.lite?Math.ceil(n/3):n);i++)P.push({k:'conf',x:a.rnd(0,W),y:a.rnd(-220,0),vx:a.rnd(-30,30),vy:a.rnd(90,180),g:20,rot:a.rnd(0,6),vr:a.rnd(-6,6),ph:a.rnd(0,6),l:6,c:gold?a.pick(['#ffd166','#fff3b0','#e0b02a','#fff']):a.pick(['#ff4d6d','#4cc9f0','#b8f35e','#ffd166','#f72585','#fff'])})}

LiveGame.register({
 id:'talent',icon:'🏆',audience:'intl',custom:true,name:{mm:'ပါရမီရှင် ပြိုင်ပွဲ',en:'Talent Show'},
 music:{bpm:118,key:55,mode:'major',prog:[0,5,3,4],lead:'square',arp:'triangle',bass:'sawtooth',drums:'edm',pad:'triangle',density:.35},
 art:['judge1','judge2','judge3','bg.jpg','p01','p02','p03','p04','p05','p06','p07','p08','p09','p10','p11','p12'],
 colors:{page:{bg:'#07040f',card:'#150c2b',line:'#2e1a55',btn:'#22124a',accent:'#ffd166',mute:'#c4b5fd'}},
 TX:{
  mm:{title:'🏆 ပါရမီရှင် ပြိုင်ပွဲ',finalists:'Final',queue:'ယောက် audition စောင့်နေ',backstage:'ဇာတ်ခုံနောက်',judges:'ဒိုင်လူကြီးများ',judgeIs:'ဒိုင်:',guestN:'👑 ဧည့်သည်ဒိုင် {n} ယောက်',yes:'YES',maybe:'ထပ်ကြိုး',drum:'ဒိုင်တွေ ဆုံးဖြတ်နေ...',
   acts:{dance:'ကခုန်',sing:'သီချင်း',magic:'မျက်လှည့်',beatbox:'Beatbox',juggle:'ဘောလုံးပစ်',ballet:'ဘဲလေး',guitar:'ဂီတာ',breakdance:'Breakdance',comedy:'ဟာသ'},open1:'Audition ဖွင့်ပါပြီ!',open2:'💬 Comment ရေးပြီး စင်ပေါ်တက်',
   res3:'🎉 Final ကို ရောက်ပြီ!',res2:'👏 အရမ်းတော်တယ်!',res1:'😊 နောက်တစ်ခါ ထပ်ကြိုး!',gold:'✨ GOLDEN BUZZER ✨',grand:'🏆 GRAND FINAL',
   menu:['💬 Comment = audition တန်းစီ','❤️ Like = လက်ခုပ်သံ (YES ပိုရ)','👍 ရိုက် = အားပေး','🌹 1–9 coins = တန်းကျော် + မီးမောင်း','10+ = ဒိုင် ၃ ယောက်လုံး YES','100+ = GOLDEN BUZZER','🌌 Galaxy (1000+) = ဒိုင်လူကြီး ၁၀ မိနစ်'],
   help:'💬 Comment = audition   ❤️ = လက်ခုပ်   🎁 Gift = Golden Buzzer',
   fxTip:{hearts:'💖 နှလုံးမိုး!',confetti:'🎉 စက္ကူပန်း!',gold:'✨ ရွှေမိုး!'},
   sayFinal:'Grand Final စပါပြီ! Finalist အားလုံး စင်ပေါ် ကြွပါ',sayGold:'Golden Buzzer! {name} က တန်းပြီး Final ရောက်ပါပြီ',sayJudge:'{name} က ၁၀ မိနစ် ဒိုင်လူကြီး ဖြစ်သွားပါပြီ',sayBack:'{name} ကျေးဇူးတင်ပါတယ်။ ဒိုင်လူကြီး ပြန်ရောက်ပါပြီ',
   sayGift:['','{name} ရေ {gift} အတွက် ကျေးဇူးပါ၊ တန်းကျော်ပြီ','{name} ရေ ကျေးဇူးပါ၊ ဒိုင်တွေ YES ပေးမယ်','ဝိုး {name}! Golden Buzzer!','အံ့သြစရာ! {name} ဒိုင်လူကြီး ဖြစ်သွားပြီ!']},
  en:{title:'🏆 TALENT SHOW',finalists:'Finalists',queue:'waiting to audition',backstage:'backstage',judges:'The judges',judgeIs:'Judge:',guestN:'👑 {n} guest judge(s)',yes:'YES',maybe:'MAYBE',drum:'Judges are deciding...',
   acts:{dance:'Dance',sing:'Singing',magic:'Magic',beatbox:'Beatbox',juggle:'Juggling',ballet:'Ballet',guitar:'Guitar',breakdance:'Breakdance',comedy:'Comedy'},open1:'Auditions are open!',open2:'💬 Comment to take the stage',
   res3:"🎉 You're going to the final!",res2:'👏 Great performance!',res1:'😊 Nice try, come back soon!',gold:'✨ GOLDEN BUZZER ✨',grand:'🏆 GRAND FINAL',
   menu:['💬 Comment = audition','❤️ Like = applause (more YES)','👍 = cheer','🌹 1–9 coins = skip + spotlight','10+ coins = 3× YES','100+ = GOLDEN BUZZER','🌌 Galaxy (1000+) = judge for 10 min'],
   help:'💬 Comment = audition   ❤️ = applause   🎁 Gift = golden buzzer',
   fxTip:{hearts:'💖 Love rain!',confetti:'🎉 Confetti!',gold:'✨ Gold rain!'},
   sayFinal:'Grand final! All finalists to the stage!',sayGold:'Golden buzzer! {name} goes straight to the final!',sayJudge:'{name} is now a judge for 10 minutes!',sayBack:'Thank you {name}! Our judge is back.',
   sayGift:['','Thanks {name} for the {gift}! Skip the line!','Thanks {name}! Three yes from the judges!','Wow {name}! Golden buzzer!','Incredible! {name} becomes a judge!']}},
 comments:['me next 🎤','👍👍','go go go 🔥','ကခုန်မယ် 💃','so talented 😍'],
 init(a){Object.assign(a.S.th,{queue:[],cur:null,seq:0,fin:[],final:null,guests:[null,null,null],buzz:0,applause:0,tip:null})},
 someUser(a){const q=a.S.th.queue;return q.length?a.pick(q).u:null},
 on(a,type,u,o){const th=a.S.th,L=a.T();
  if(type==='join'){enqueue(a,u,0,0);if(!o.silent)a.sayWelcome(u);return}
  if(type==='comment'){if(/👍|👏|🔥|yes|ok|go|ကောင်း|တော်/i.test(o.text)&&th.cur&&th.cur.u.id!==u.id){th.cur.cheer++;if(!a.lite)a.P.push({k:'emoji',e:'👏',x:a.rnd(60,480),y:520,vx:0,vy:-60,l:1.2,s:18,rot:0,vr:0});return}enqueue(a,u,0,0);return}
  if(type==='like'){th.applause=Math.min(10,th.applause+o.count*.05);if(!a.lite)for(let i=0;i<Math.min(4,o.count);i++)a.P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#ffd166']),x:a.rnd(120,420),y:a.rnd(340,420),vx:a.rnd(-20,20),vy:a.rnd(-90,-40),l:1.4});return}
  if(type==='follow'){enqueue(a,u,0,0);a.burst(270,300,20,['#ffd166','#fff']);return}
  if(type==='share'){confetti(a,30,false);return}
  if(type==='gift'){if(/galaxy/i.test(o.name||''))o.tier=Math.max(o.tier,4);enqueue(a,u,o.v,o.tier);a.announce(a.say2(L.sayGift[o.tier],{name:u.name,gift:o.name}),4+o.tier);a.sfx.fan(o.tier);
   if(/heart/i.test(o.name)){for(let i=0;i<(a.lite?10:30);i++)a.P.push({k:'heart',c:a.pick(['#ff4d6d','#ff85a1','#f72585']),x:a.rnd(20,W-20),y:a.rnd(-300,0),vx:0,vy:a.rnd(70,140),sway:20,ph:a.rnd(0,6),l:8,s:a.rnd(1.2,2)});th.tip={text:L.fxTip.hearts,t:0}}
   else if(/\bgg\b|confetti/i.test(o.name)){confetti(a,80,false);th.tip={text:L.fxTip.confetti,t:0}}
   if(o.tier>=3)a.photoRain(u,o.tier>=4?28:14);if(!th.cur&&!th.final)nextAct(a);return}
  if(type==='fill'){['MgMg','Su Su','Ko Aung','Thiri','Jessi','Tom','Aye Aye','Nilar','Leo','Mia'].forEach(n=>enqueue(a,a.U({id:'fill_'+n+Math.random(),name:n}),0,0));if(!th.cur)nextAct(a);return}
  if(type==='control'&&o.action==='launch'){if(th.fin.length)startFinal(a)}},
 update(a,dt){const th=a.S.th,L=a.T();{const mk=musicKey(th);if(mk!==this._mk){this._mk=mk;this.music=(mk&&MUS[mk])||BASE_MUSIC}}tvSweep(a.now);guestTick(a,dt);th.buzz=Math.max(0,th.buzz-dt);th.applause=Math.max(0,th.applause-dt*.3);if(th.tip){th.tip.t+=dt;if(th.tip.t>2.6)th.tip=null}
  th.fin.forEach(f=>f.t+=dt);
  if(th.final){th.final.t+=dt;if(Math.random()<dt*3)a.burst(a.rnd(60,480),a.rnd(120,320),40);if(th.final.t>7){th.final=null;th.fin=[]}return}
  if(!th.cur){if(th.queue.length)nextAct(a);return}
  const c=th.cur;c.t+=dt;
  if(c.phase==='enter'&&c.t>.8){c.phase='perform';c.t=0}
  else if(c.phase==='perform'){if((c.act==='sing'||c.act==='guitar')&&Math.random()<dt*3)a.P.push({k:'emoji',e:a.pick(['🎵','🎶']),x:270+a.rnd(-40,40),y:250,vx:a.rnd(-30,30),vy:-50,l:1.5,s:20,rot:0,vr:0});
    if(c.act==='comedy'&&Math.random()<dt*2)a.P.push({k:'emoji',e:a.pick(['😂','🤣','😆']),x:a.rnd(60,480),y:a.rnd(520,640),vx:0,vy:-60,l:1.4,s:22,rot:0,vr:0});
    if(c.act==='magic'&&Math.random()<dt*6)a.P.push({k:'star',c:a.pick(['#ffd166','#fff','#c4b5fd']),x:270+a.rnd(-70,70),y:a.rnd(220,360),vx:0,vy:-20,l:.8,s:4});
    if(c.t>c.perf){c.phase='judge';c.t=0}}
  else if(c.phase==='judge'&&c.t>1.4){c.phase='result';c.t=0;c.votes=decideVotes(a,c);const yes=c.votes.reduce((s,x)=>s+x,0);
    if(c.tier>=3){c.gold=true;th.buzz=1.2;c.res=L.gold;confetti(a,120,true);a.S.flash=.5;a.S.shake=.4;a.announce(a.say2(L.sayGold,{name:c.u.name}),5);a.sfx.fan(4);
      if(c.tier>=4){seatGuest(a,c.u);setTimeout(()=>a.announce(a.say2(L.sayJudge,{name:c.u.name}),5),2500)}}
    else{c.res=yes===3?L.res3:yes===2?L.res2:L.res1;if(yes===3){confetti(a,50,false);a.sfx.chime()}else a.sfx.pop()}
    c.final=c.gold||yes===3}
  else if(c.phase==='result'&&c.t>(c.gold?3.2:1.8)){c.phase='exit';c.t=0;if(c.final)toFinal(a,c,!!c.gold)}
  else if(c.phase==='exit'&&c.t>.6)nextAct(a)},
 draw(a){const c=a.ctx,BG=a.IMG['talent/bg'];if(BG){c.drawImage(BG,0,0,W,H);drawLights(a);drawDust(a);
    drawStage(a,null);const fd=c.createLinearGradient(0,640,0,700);fd.addColorStop(0,'rgba(7,4,15,0)');fd.addColorStop(1,'rgba(7,4,15,.8)');c.fillStyle=fd;c.fillRect(0,640,W,60);c.fillStyle='rgba(7,4,15,.8)';c.fillRect(0,700,W,H-700);drawCrowd(a);drawDesk(a);drawQueue(a);drawFinalists(a);return}
  const G=g3(a);if(G){G.render(a.now,{boost:a.S.boost,finale:!!a.S.th.final});c.drawImage(G.canvas,0,0,W,H)}else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0b33');g.addColorStop(1,'#07040f');c.fillStyle=g;c.fillRect(0,0,W,H)}
  drawStage(a,G);const fade=c.createLinearGradient(0,470,0,540);fade.addColorStop(0,'rgba(7,4,15,0)');fade.addColorStop(1,'rgba(7,4,15,.85)');c.fillStyle=fade;c.fillRect(0,470,W,70);c.fillStyle='rgba(7,4,15,.85)';c.fillRect(0,540,W,H-540);
  drawDesk(a);drawQueue(a);drawFinalists(a)},
 drawHud
});
})();
