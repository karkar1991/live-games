/* 🍢 Night Market BBQ — Myanmar */
(function(){
const TABLES=[[105,505],[270,505],[435,505],[105,598],[270,598],[435,598]],SLOT=[[-44,2],[44,2],[-18,-26],[18,-26]];
const seatPos=k=>{const t=TABLES[k%6],s=SLOT[Math.floor(k/6)%4];return[t[0]+s[0],t[1]+s[1]]};
const BULB=['#ff4d6d','#ffd166','#06d6a0','#4cc9f0','#c77dff','#ff9f1c'];
function skewer(a,x,y,s,gold){const c=a.ctx;c.strokeStyle='#d4a373';c.lineWidth=2*s;c.beginPath();c.moveTo(x,y+10*s);c.lineTo(x,y-12*s);c.stroke();
  [['#9c4a1a',-8],['#ffcf3f',-2],['#9c4a1a',4]].forEach(([col,o])=>{c.fillStyle=gold?'#ffd166':col;c.beginPath();c.ellipse(x,y+o*s,4.5*s,3*s,0,0,7);c.fill()})}
LiveGame.register({
 id:'nightmarket',icon:'🍢',audience:'mm',name:{mm:'ညဈေး အကင်ဆိုင်',en:'Night Market BBQ'},
 music:{bpm:108,key:57,mode:'minor',prog:[0,5,6,4],lead:'square',arp:'triangle',bass:'sawtooth',bassBusy:1,drums:'groove',density:.4},
 maxSeats:24,laneY:664,heartAt:[130,350],carrier:'waiters',cardY:420,waveTextY:638,boardSfx:'clink',
 colors:{pants:'#22223b',tier:['#cdb4db','#ef233c','#adb5bd','#ff9f1c','#ffd166'],accent:'#ef233c',hud:'rgba(10,10,25,.75)',help:'rgba(239,35,60,.92)',bar:['#ef233c','#ffd166'],dim:'rgba(10,6,20,.82)',rays:'rgba(255,159,28,.2)',
   page:{bg:'#0b0a18',card:'#1a1830',line:'#2f2b55',btn:'#26234a',accent:'#ef233c',mute:'#c7c2e8'}},
 TX:{
  mm:{sayFull:'ညဈေး ပြည့်သွားပြီ! ချီးယားစ်!',title:'ညဈေး အကင်ဆိုင်',boarded:'ထိုင်ပြီ',help:'💬 Comment = တန်းစီ   🎁 Gift = VIP ခုံ   ❤️ = မီးတောက်',stamp:'ကင်ပြီးပြီ',
   tiers:['အခမဲ့','Express','VIP အကင်ဆရာ','ရွှေမီးတောက်','ညဈေး ဘော့စ်'],ticket:['ဝါးတုတ် နံပါတ်','အကင်ခြင်း အနီ','ငွေညှပ် Badge','ရွှေမီးတောက် Pass',''],
   free:'အားလုံး အကင်တစ်တုတ်စီ အလကား!',hugeLine:'ညဈေးတစ်ခုလုံး ဒကာခံလိုက်ပြီ!',menu:'ကြက်ကင် · ပြောင်းဖူးကင် · အာလူးကင်',cheers:'ချီးယားစ်! 🍻',cheersSub:'ပွဲ {r} · မိတ်ဆွေ {n} ယောက် အတူ စားကြပြီ',wave:'အကင် အလကား! {n} ယောက် ရှေ့တိုးပြီ',newRound:'မီးဖိုထပ်ဆွဲပြီ!'},
  en:{sayFull:"The night market is full! Cheers!",title:'Night Market BBQ',boarded:'Seated',help:'💬 Comment = queue   🎁 Gift = VIP seat   ❤️ = fire',stamp:'GRILLED!',
   tiers:['Free','Express','VIP Grill Master','Golden Flame','Night Market Boss'],ticket:['Skewer number','Red basket','Silver tongs badge','Golden flame pass',''],
   free:'Free skewer for everyone!',hugeLine:'Bought out the whole night market!',menu:'Chicken · Corn · Potato',cheers:'Cheers! 🍻',cheersSub:'Round {r} · {n} friends ate together',wave:'Free skewers! {n} people moved up',newRound:'Fresh grill, new round!'}},
 comments:['ဆာပြီ 😋','ကြက်ကင် ၂ တုတ်','အစပ်ထည့်','VIP ပေးပါ','yummy 🔥'],
 card:[null,{g:['#ef233c','#8d0801']},{g:['#6c757d','#dee2e6','#495057'],ink:'#1b1b1b',label:'#343a40',ring:'#fff',line:'#343a40'},{g:['#ff9f1c','#ffd166','#e85d04'],ink:'#3d1d00',label:'#6a2c00',ring:'#fff'}],
 cardDeco(a,tier,w,h){const c=a.ctx;if(tier===1){c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;for(let x=-w/2+12;x<w/2;x+=14){c.beginPath();c.moveTo(x,-h/2+10);c.lineTo(x,h/2-10);c.stroke()}}
  if(tier===3)for(let i=0;i<7;i++){const x=-w/2+20+i*(w-40)/6;c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x,h/2-8);c.quadraticCurveTo(x+8,h/2-26,x,h/2-38);c.quadraticCurveTo(x-8,h/2-26,x,h/2-8);c.fill()}
  a.txt('🍢',w/2-40,10,28,'#fff','center',400)},
 seatPos,
 init(a){a.S.th.smoke=[];a.S.th.flip=0;a.S.th.bike=null},
 onAdmit(a){a.S.th.flip=1},
 update(a,dt){const S=a.S,sm=S.th.smoke;if(!S.th.bike&&Math.random()<dt*.07)S.th.bike={x:-80,d:1};if(S.th.bike){S.th.bike.x+=dt*220;if(S.th.bike.x>640)S.th.bike=null}S.th.flip=Math.max(0,S.th.flip-dt);if(Math.random()<dt*(a.lite?1.5:5)*(1+S.boost))sm.push({x:a.rnd(200,330),y:330,vy:a.rnd(-36,-20),l:2.4,s:a.rnd(6,12)});
  for(const p of sm){p.l-=dt;p.y+=p.vy*dt;p.x+=Math.sin(a.now+p.y*.03)*.4}S.th.smoke=sm.filter(p=>p.l>0)},
 costume(a,c,body){const x=a.ctx;x.fillStyle=c.tier>=3?'#ffd166':'#f8f9fa';a.rr(-8,-22,16,15,[3,3,6,6]);x.fill();x.lineWidth=1.5;x.strokeStyle=a.OUT;x.stroke();x.strokeStyle=c.tier>=3?'#ffd166':'#f8f9fa';x.lineWidth=1.5;x.beginPath();x.moveTo(-8,-22);x.lineTo(-5,-28);x.moveTo(8,-22);x.lineTo(5,-28);x.stroke();x.fillStyle='rgba(0,0,0,.15)';x.fillRect(-5,-16,10,4)},
 hat(a,c,hx,hy,r){const x=a.ctx,col=c.tier?this.colors.tier[c.tier]:'#ef233c';x.save();x.lineCap='round';x.strokeStyle=a.OUT;x.lineWidth=8;x.beginPath();x.arc(hx,hy,r-1,Math.PI*1.1,Math.PI*1.9);x.stroke();x.strokeStyle=col;x.lineWidth=5;x.beginPath();x.arc(hx,hy,r-1,Math.PI*1.1,Math.PI*1.9);x.stroke();
  x.fillStyle=col;x.beginPath();x.moveTo(hx+r*.8,hy-r*.45);x.lineTo(hx+r*1.25,hy-r*.2);x.lineTo(hx+r*1.15,hy-r*.65);x.closePath();x.fill();x.lineWidth=1.5;x.strokeStyle=a.OUT;x.stroke();x.restore()},
 hand(a,x,y,gold){skewer(a,x,y,1,gold);if(gold&&!a.lite)a.glow(x,y,14,'rgba(255,215,90,.5)')},
 rain(a,p){const c=a.ctx;c.strokeStyle='#d4a373';c.lineWidth=3;c.beginPath();c.moveTo(p.x,p.y+p.r+14);c.lineTo(p.x,p.y-p.r-10);c.stroke();a.drawAv(p.u,p.x,p.y,p.r,'#ff9f1c',3)},
 mini(a,p){skewer(a,p.x,p.y,2,true)},
 drawBg(a){const c=a.ctx,S=a.S,L=a.T();
  const g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,'#0b0a24');g.addColorStop(1,'#26204f');c.fillStyle=g;c.fillRect(0,0,540,440);
  [[0,150,120],[120,130,140],[260,160,120],[380,140,160]].forEach(([x,y,w],i)=>{c.fillStyle=['#1b1740','#211b4d','#18153a','#1e1946'][i];c.fillRect(x,y,w,160);for(let k=0;k<6;k++){c.fillStyle=Math.sin(i*7+k*3)>.2?'rgba(255,214,102,.55)':'rgba(255,255,255,.08)';c.fillRect(x+12+(k%3)*36,y+18+Math.floor(k/3)*40,18,22)}});
  for(let row=0;row<2;row++){const y0=150+row*80;c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1.5;c.beginPath();for(let x=0;x<=540;x+=6)c.lineTo(x,y0+Math.sin(x/90*Math.PI)*16);c.stroke();
   for(let i=0;i<14;i++){const x=i*40+20+row*20,y=y0+Math.sin(x/90*Math.PI)*16+6,on=(Math.floor(a.now*3)+i+row)%3!==0||S.state==='finale';const col=BULB[(i+row+(S.state==='finale'?Math.floor(a.now*8):0))%6];
    if(on&&!a.lite)a.glow(x,y,12,col+'99');c.fillStyle=on?col:'#333';c.beginPath();c.arc(x,y,4,0,7);c.fill()}}
  c.fillStyle='#d62828';a.rr(30,246,480,42,10);c.fill();c.lineWidth=3;c.strokeStyle='#ffd166';c.stroke();if(S.emblem)a.drawAv(S.emblem,58,267,16,'#ffd166',2);
  c.save();c.shadowColor='#ff9f1c';c.shadowBlur=a.lite?0:12;a.txt('🍢 '+L.title,S.emblem?280:270,267,22,'#fff3b0','center',700);c.restore();
  c.fillStyle='#3a2e5a';c.fillRect(0,296,540,10);
  for(const p of S.th.smoke){c.globalAlpha=Math.min(.35,p.l/4);c.fillStyle='#e0e0e0';c.beginPath();c.arc(p.x,p.y,p.s*(2-p.l/2.4),0,7);c.fill()}c.globalAlpha=1;
  c.fillStyle='#2b2d42';a.rr(190,330,150,28,6);c.fill();const fl=1+S.boost*.4;for(let i=0;i<9;i++){const x=200+i*16;a.glow(x,352,12*fl,'rgba(255,120,40,.7)');c.fillStyle='#ff7b00';c.beginPath();c.ellipse(x,350,3,5*fl+Math.sin(a.now*14+i)*2,0,0,7);c.fill()}
  for(let i=0;i<7;i++)skewer(a,206+i*20,338,1,false);
  const vx=380,vy=344,b=Math.sin(a.now*3)*1.5;c.fillStyle='#e76f51';a.rr(vx-14,vy-6+b*.3,28,24,8);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(vx,vy-18+b,12,0,7);c.fill();c.fillStyle='#264653';c.fillRect(vx-12,vy-30+b,24,6);
  if(S.th.flip>0)skewer(a,vx-26,vy-30-Math.sin(S.th.flip*Math.PI)*30,1.4,false);
  a.txt(L.menu,110,344,12,'#fff3d6','center',600,3);
  c.fillStyle='#5c4033';c.fillRect(0,372,540,62);c.fillStyle='#7f5539';c.fillRect(0,368,540,8);
  for(let y=434;y<650;y+=40)for(let x=0;x<540;x+=60){c.fillStyle=((x/60+y/40)%2)?'#2b2d42':'#32344d';c.fillRect(x,y,60,40)}
  [[60,140],[200,120],[340,135],[480,125]].forEach(([lx,ly],i)=>{const sw=Math.sin(a.now*1.5+i)*.08;c.save();c.translate(lx,ly);c.rotate(sw);c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1;c.beginPath();c.moveTo(0,-14);c.lineTo(0,0);c.stroke();if(!a.lite)a.glow(0,12,26,'rgba(255,80,60,.4)');c.fillStyle='#e63946';c.beginPath();c.ellipse(0,12,11,13,0,0,7);c.fill();c.lineWidth=1.5;c.strokeStyle=a.OUT;c.stroke();c.fillStyle='#ffd166';c.fillRect(-5,-1,10,3);c.fillRect(-5,24,10,3);c.restore()});
  const bk=S.th.bike;if(bk){const bx=bk.x,by=640;c.fillStyle='#111';c.beginPath();c.arc(bx-14,by,7,0,7);c.arc(bx+16,by,7,0,7);c.fill();c.fillStyle='#4361ee';a.rr(bx-16,by-14,34,9,4);c.fill();c.lineWidth=1.5;c.strokeStyle=a.OUT;c.stroke();c.fillStyle='#f1c27d';c.beginPath();c.arc(bx+2,by-24,6,0,7);c.fill();c.fillStyle='#ffd166';c.beginPath();c.arc(bx+2,by-26,6.5,Math.PI,0);c.fill();if(!a.lite)a.glow(bx+26,by-10,30,'rgba(255,255,200,.4)')}
  c.fillStyle='#1f2033';c.fillRect(0,650,540,310);a.queuePath('rgba(255,255,255,.08)');a.vipLane('#8d0801','#ef233c');
  [[30,760],[510,760],[30,850],[510,850]].forEach(([x,y],i)=>{c.fillStyle=i%2?'#4cc9f0':'#ef233c';a.rr(x-10,y,20,6,2);c.fill();c.fillRect(x-8,y+6,3,12);c.fillRect(x+5,y+6,3,12)});
 },
 drawDest(a){const c=a.ctx,S=a.S,TC=this.colors.tier,map=new Map(S.seated.map(s=>[s.seat,s])),N=a.SEATS(),party=S.state==='finale';
  const seated=(s,p)=>{const pop=Math.min(1,s.t*4),b=Math.sin(a.now*2+s.seat)+(party?-Math.abs(Math.sin(a.now*8+s.seat))*8:0);c.fillStyle=s.tier?TC[s.tier]:'#90be6d';a.rr(p[0]-10,p[1]-10+b*.4,20,18,6);c.fill();a.drawAv(s.u,p[0],p[1]-18+b,12*pop,s.tier?TC[s.tier]:'#fff',s.tier?2.5:1.5);if(S.crowns.has(s.u.id))a.crown(p[0],p[1]-36+b,0.79)};
  const stool=k=>{if(k>=N)return;const p=seatPos(k);c.fillStyle=k%2?'#4cc9f0':'#ef233c';a.rr(p[0]-9,p[1]+8,18,5,2);c.fill();const s=map.get(k);if(s)seated(s,p)};
  TABLES.forEach((t,ti)=>{stool(ti+12);stool(ti+18);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(t[0],t[1]+20,34,8,0,0,7);c.fill();c.fillStyle='#8d99ae';c.fillRect(t[0]-2,t[1]+2,4,18);
   c.fillStyle='#d9dde3';c.beginPath();c.ellipse(t[0],t[1],30,12,0,0,7);c.fill();const n=[0,1,2,3].filter(sl=>map.has(ti+sl*6)).length;for(let i=0;i<n;i++)skewer(a,t[0]-12+i*8,t[1]-4,.7,false);stool(ti);stool(ti+6)})},
 hugeArt(a,f,t){const c=a.ctx,e=1-Math.pow(1-Math.min(1,t/1.2),3),s=.3+.7*e;c.save();c.translate(270,420);c.scale(s,s);
  for(let i=0;i<10;i++){const an=i/10*Math.PI*2+a.now;a.glow(Math.cos(an)*170,Math.sin(an)*170,30,'rgba(255,120,40,.6)')}
  c.fillStyle='#d62828';a.rr(-160,-160,320,300,24);c.fill();c.lineWidth=8;c.strokeStyle='#ffd166';c.stroke();a.drawAv(f.u,0,-30,96,'#ffd166',5);
  for(let i=0;i<5;i++)skewer(a,-80+i*40,110,2,true);c.restore()},
 finaleDur:6.5,
 finaleStart(a){a.burst(270,300,120);a.sfx.boom();a.S.banner={big:a.T().cheers,sub:a.fmt(a.T().cheersSub,{r:a.S.round,n:a.S.finaleN}),t:0,dur:4,col:'#ffd166'}},
 finaleUpdate(a,dt){if(Math.random()<dt*3)a.burst(a.rnd(60,480),a.rnd(140,420),50)},
 finale(a,t){const c=a.ctx;c.save();c.globalAlpha=.25*Math.abs(Math.sin(t*6));c.fillStyle=BULB[Math.floor(t*6)%6];c.fillRect(0,0,540,960);c.restore()}
});
})();
