/* 🚀 Space Port — International */
(function(){
const DOOR=[352,470];
function star(a,x,y,r,col){const c=a.ctx;c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const an=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}c.fill()}
function rocket(a,cx,top,h,face,porth){const c=a.ctx,w=h*.26,body=top+h*.22;
  c.fillStyle='#d62828';c.beginPath();c.moveTo(cx-w/2,body+h*.62);c.lineTo(cx-w/2-w*.45,body+h*.78);c.lineTo(cx-w/2,body+h*.7);c.fill();c.beginPath();c.moveTo(cx+w/2,body+h*.62);c.lineTo(cx+w/2+w*.45,body+h*.78);c.lineTo(cx+w/2,body+h*.7);c.fill();
  const g=c.createLinearGradient(cx-w/2,0,cx+w/2,0);g.addColorStop(0,'#cfd8e3');g.addColorStop(.45,'#ffffff');g.addColorStop(1,'#9aa8b8');c.fillStyle=g;a.rr(cx-w/2,body,w,h*.72,w*.2);c.fill();
  c.fillStyle='#d62828';c.beginPath();c.moveTo(cx-w/2,body+2);c.quadraticCurveTo(cx-w/2,top+h*.06,cx,top);c.quadraticCurveTo(cx+w/2,top+h*.06,cx+w/2,body+2);c.fill();
  c.fillStyle='#1d3557';c.fillRect(cx-w/2,body+h*.68,w,h*.05);
  if(face){c.fillStyle='#adb5bd';c.beginPath();c.arc(cx,body+h*.2,w*.36,0,7);c.fill();a.drawAv(face,cx,body+h*.2,w*.3,'#4cc9f0',3)}
  return{w,body}}
LiveGame.register({
 id:'rocket',icon:'🚀',audience:'intl',name:{mm:'Space Port ဒုံးပျံဘူတာ',en:'Space Port'},
 music:{bpm:100,key:52,mode:'minor',prog:[0,5,3,4],lead:'triangle',arp:'sine',bass:'triangle',drums:'soft',pad:'sine',density:.35},
 maxSeats:50,laneY:664,heartAt:[300,560],carrier:'guards',
 colors:{pants:'#dee2e6',tier:['#adb5bd','#4cc9f0','#ced4da','#ffd166','#ff6b35'],accent:'#ff6b35',hud:'rgba(5,12,40,.75)',help:'rgba(29,53,87,.95)',bar:['#4cc9f0','#ffd166'],slip:'#e3f2fd',dim:'rgba(2,6,25,.85)',rays:'rgba(76,201,240,.18)',
   page:{bg:'#050a1f',card:'#0e1838',line:'#1f3263',btn:'#16264f',accent:'#ff6b35',mute:'#b6c7f0'}},
 TX:{
  mm:{sayFull:'ဒုံးပျံ ထွက်ခွာပါတော့မယ်! သုံး၊ နှစ်၊ တစ်',title:'Space Port ဒုံးပျံဘူတာ',boarded:'အာကာသသွား',help:'💬 Comment = တန်းစီ   🎁 Gift = VIP လမ်း   ❤️ = လောင်စာ',stamp:'တက်ခွင့်ရပြီ',
   tiers:['ခရီးသည်','Express','Crew','Pilot','Captain'],ticket:['Boarding pass','Express pass','Crew badge','Pilot wings',''],
   free:'ခရီးသည်အားလုံး ရွှေကြယ် ရပြီ!',hugeLine:'ဒုံးပျံကို မင်းနာမည်နဲ့ မှည့်လိုက်ပြီ!',liftoff:'LIFTOFF! 🚀',liftSub:'ခရီးသည် {n} ယောက် အာကာသထဲ ထွက်သွားပြီ',fuel:'လောင်စာ',wave:'ခရီးသည် {n} ယောက် ရှေ့တိုးပြီ!',newRound:'ဒုံးပျံအသစ် ရောက်ပြီ!'},
  en:{sayFull:"All aboard! Three, two, one, liftoff!",title:'Space Port',boarded:'On board',help:'💬 Comment = queue   🎁 Gift = VIP lane   ❤️ = fuel',stamp:'CLEARED',
   tiers:['Passenger','Express','Crew','Pilot','Captain'],ticket:['Boarding pass','Express pass','Crew badge','Pilot wings',''],
   free:'Gold stars for every passenger!',hugeLine:'The rocket is named after you!',liftoff:'LIFTOFF! 🚀',liftSub:'{n} passengers are heading to space',fuel:'FUEL',wave:'{n} passengers jumped ahead!',newRound:'A new rocket has landed!'}},
 comments:['to the moon 🌙','take me with you!','VIP seat pls 🙏','wow 🤩','hello Mars 👽'],
 card:[null,{g:['#0096c7','#48cae4']},{g:['#6c757d','#e9ecef','#495057'],ink:'#1b263b',label:'#1b263b',ring:'#1b263b',line:'#1b263b'},{g:['#0b1d51','#1d3557','#0b1d51'],ink:'#ffd166',label:'#ffd166',ring:'#ffd166',line:'#ffd166'}],
 cardDeco(a,tier,w,h){const c=a.ctx;c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.5;c.beginPath();c.ellipse(w/2-40,10,26,10,-.4,0,7);c.stroke();a.txt(tier===3?'🛩️':'🚀',w/2-40,10,24,'#fff','center',400)},
 seatPos(){return DOOR},
 pathFree(){return[[244,716],[300,690],[300,650],[300,470],DOOR]},
 pathVip(){return[[-30,664],[300,664],[300,470],DOOR]},
 init(a){a.S.th.stars=Array.from({length:90},(_,i)=>({x:(i*97.3)%540,y:(i*53.7)%520,p:i}));a.S.th.smoke=[];a.S.th.comet=null},
 update(a,dt){const S=a.S,sm=S.th.smoke;if(!S.th.comet&&Math.random()<dt*.06)S.th.comet={x:a.rnd(250,560),y:a.rnd(110,240),t:0};if(S.th.comet){S.th.comet.t+=dt;if(S.th.comet.t>1.4)S.th.comet=null}if(S.state==='finale'&&S.lt>2.2&&S.lt<6)for(let i=0;i<(a.lite?1:3);i++)sm.push({x:380+a.rnd(-40,40),y:600,vx:a.rnd(-90,90),vy:a.rnd(-20,10),l:3,s:a.rnd(16,30)});
  for(const p of sm){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.98}S.th.smoke=sm.filter(p=>p.l>0)},
 costume(a,c,body){const x=a.ctx;x.fillStyle='#f8f9fa';a.rr(-11.5,-28,23,21,8);x.fill();x.lineWidth=2.2;x.strokeStyle=a.OUT;x.stroke();x.fillStyle=body;a.rr(-6,-24,12,9,2);x.fill();x.lineWidth=1.4;x.stroke();
  x.fillStyle='#e63946';x.beginPath();x.arc(-3,-20,1.3,0,7);x.fill();x.fillStyle='#06d6a0';x.beginPath();x.arc(1,-20,1.3,0,7);x.fill();x.fillStyle='#ffd166';x.beginPath();x.arc(4,-20,1.3,0,7);x.fill();x.fillStyle='#adb5bd';x.fillRect(-11,-11,22,3)},
 hat(a,c,hx,hy,r){const x=a.ctx;x.save();x.fillStyle='rgba(180,220,255,.18)';x.beginPath();x.arc(hx,hy,r+5,0,7);x.fill();x.lineWidth=2.5;x.strokeStyle=a.OUT;x.stroke();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2.5;x.lineCap='round';x.beginPath();x.arc(hx,hy,r+1,Math.PI*1.15,Math.PI*1.45);x.stroke();
  x.strokeStyle=a.OUT;x.lineWidth=2;x.beginPath();x.moveTo(hx+r*.6,hy-r-3);x.lineTo(hx+r*.9,hy-r-12);x.stroke();x.fillStyle=c.tier>=2?'#ffd166':'#ff4d6d';x.beginPath();x.arc(hx+r*.9,hy-r-13,3,0,7);x.fill();x.stroke();x.restore()},
 hand(a,x,y,gold){star(a,x,y,6,gold?'#ffd166':'#e9ecef');if(gold&&!a.lite)a.glow(x,y,14,'rgba(255,215,90,.5)')},
 rain(a,p){a.ctx.fillStyle='#adb5bd';a.ctx.beginPath();a.ctx.arc(p.x,p.y,p.r+5,0,7);a.ctx.fill();a.drawAv(p.u,p.x,p.y,p.r,'#4cc9f0',2)},
 mini(a,p){a.txt('🚀',p.x,p.y,24,'#fff','center',400)},
 drawBg(a){const c=a.ctx,S=a.S,L=a.T();
  const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#030822');g.addColorStop(.55,'#1b1f5e');g.addColorStop(.85,'#7b2d6b');g.addColorStop(1,'#ff8c42');c.fillStyle=g;c.fillRect(0,0,540,640);
  for(const s of S.th.stars){c.globalAlpha=.3+.7*Math.abs(Math.sin(a.now+s.p));c.fillStyle='#fff';c.fillRect(s.x,s.y,1.6,1.6)}c.globalAlpha=1;
  const sx=((a.now*14)%700)-80,sy2=150+Math.sin(a.now*.3)*10;c.save();c.translate(sx,sy2);c.rotate(.3);c.fillStyle='#adb5bd';c.fillRect(-4,-4,8,8);c.fillStyle='#4361ee';c.fillRect(-18,-3,12,6);c.fillRect(6,-3,12,6);c.restore();if(Math.floor(a.now*2)%2)a.glow(sx,sy2,8,'rgba(255,80,80,.8)');
  const cm=S.th.comet;if(cm){const k=cm.t/1.4;c.strokeStyle=`rgba(255,255,255,${.8*(1-k)})`;c.lineWidth=2.5;c.beginPath();c.moveTo(cm.x-k*260,cm.y+k*120);c.lineTo(cm.x-k*260+60,cm.y+k*120-28);c.stroke();a.glow(cm.x-k*260,cm.y+k*120,10,'rgba(200,230,255,.8)')}
  c.fillStyle='#9d4edd';c.beginPath();c.arc(90,210,30,0,7);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.arc(82,202,10,0,7);c.fill();c.strokeStyle='#e0aaff';c.lineWidth=3;c.beginPath();c.ellipse(90,210,52,12,-.3,0,7);c.stroke();
  c.fillStyle='#14213d';c.beginPath();c.moveTo(0,640);[[0,590],[80,575],[160,600],[240,570],[540,590],[540,640]].forEach(p=>c.lineTo(p[0],p[1]));c.fill();
  c.fillStyle='#4a4e69';c.fillRect(0,620,540,340);c.fillStyle='#ffd166';for(let x=0;x<540;x+=60)c.fillRect(x,628,30,4);
  const tx=300;c.strokeStyle='#e85d04';c.lineWidth=3;for(let y=200;y<610;y+=30){c.beginPath();c.moveTo(tx-14,y);c.lineTo(tx+14,y+30);c.moveTo(tx+14,y);c.lineTo(tx-14,y+30);c.stroke()}
  c.fillStyle='#e85d04';c.fillRect(tx-16,196,4,414);c.fillRect(tx+12,196,4,414);c.fillStyle='#adb5bd';c.fillRect(tx,462,DOOR[0]-tx,8);
  const ey=470+Math.sin(a.now*1.5)*120;c.fillStyle='#ffd166';a.rr(tx-12,Math.min(590,Math.max(200,ey))-12,24,24,4);c.fill();
  const fr=a.clamp(S.boarded/a.SEATS(),0,1);c.fillStyle='#212529';a.rr(tx-56,300,22,150,6);c.fill();c.fillStyle=fr>.8?'#06d6a0':'#4cc9f0';a.rr(tx-53,447-144*fr,16,144*fr,4);c.fill();a.txt(L.fuel,tx-45,290,10,'#fff','center',700,3);
  c.fillStyle='#343a40';a.rr(290,590,180,30,4);c.fill();
  a.queuePath('rgba(255,255,255,.1)');a.vipLane('#1d3557','#457b9d','#ffd166','VIP');
 },
 drawDest(a){const c=a.ctx,S=a.S,fin=S.state==='finale',lift=fin?Math.pow(Math.max(0,S.lt-2.4),2)*140:0;
  for(const p of S.th.smoke){c.globalAlpha=Math.min(.6,p.l/3);c.fillStyle='#e9ecef';c.beginPath();c.arc(p.x,p.y,p.s*(2.2-p.l/3),0,7);c.fill()}c.globalAlpha=1;
  if(fin&&S.lt>6.8)return;
  const cx=380,top=150-lift;if(fin&&S.lt>2.2){const fl=40+Math.sin(a.now*30)*10+(S.lt-2.2)*20;a.glow(cx,top+410,70,'rgba(255,140,40,.8)');c.fillStyle='#ffd166';c.beginPath();c.moveTo(cx-24,top+400);c.lineTo(cx+24,top+400);c.lineTo(cx,top+400+fl*2);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.moveTo(cx-10,top+400);c.lineTo(cx+10,top+400);c.lineTo(cx,top+400+fl);c.fill()}
  const r=rocket(a,cx,top,440,null);
  const ppl=S.seated.slice(-5);for(let i=0;i<5;i++){const y=r.body+60+i*52;c.fillStyle='#6c757d';c.beginPath();c.arc(cx,y,17,0,7);c.fill();c.fillStyle='#14213d';c.beginPath();c.arc(cx,y,13,0,7);c.fill();if(ppl[i])a.drawAv(ppl[i].u,cx,y,13,'#4cc9f0',2)}
  if(S.emblem){c.fillStyle='#ffd166';c.beginPath();c.arc(cx,r.body+330,26,0,7);c.fill();a.drawAv(S.emblem,cx,r.body+330,22,'#1d3557',2)}
  c.save();c.translate(cx,r.body+100);c.rotate(-Math.PI/2);a.txt(S.emblem?a.short(S.emblem.name,10).toUpperCase():'SPACE PORT',-60,-r.w*.38,11,'#1d3557','center',700);c.restore()},
 hugeArt(a,f,t){const e=1-Math.pow(1-Math.min(1,t/1.6),3),top=1000-e*780+Math.sin(a.now*2)*6;a.glow(270,top+560,90,'rgba(255,140,40,.8)');const c=a.ctx;c.fillStyle='#ffd166';c.beginPath();c.moveTo(240,top+540);c.lineTo(300,top+540);c.lineTo(270,top+640+Math.sin(a.now*30)*12);c.fill();rocket(a,270,top,560,f.u)},
 finaleDur:7.5,
 finaleStart(a){a.sfx.whoosh()},
 finaleUpdate(a,dt){const S=a.S,L=a.T();if(S.lt>2.4&&S.lt-dt<=2.4){a.sfx.boom();a.burst(380,560,80,['#ffd166','#ff6b35','#fff'])}if(S.lt>2.6&&S.lt-dt<=2.6)S.banner={big:L.liftoff,sub:a.fmt(L.liftSub,{n:S.finaleN}),t:0,dur:3.4,col:'#ffd166'};if(S.lt>3.2&&Math.random()<dt*2)a.burst(a.rnd(80,460),a.rnd(140,380),40)},
 finale(a,t){if(t<2.4)a.txt(a.num(Math.max(1,3-Math.floor(t/.8))),180,360,110,'#ffd166','center',700,10)}
});
})();
