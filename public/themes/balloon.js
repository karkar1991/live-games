/* 🎈 Taunggyi Balloon Festival — Myanmar */
LiveGame.register({
 id:'balloon',icon:'🎈',audience:'mm',name:{mm:'မီးပုံးပျံပွဲ',en:'Balloon Festival'},
 music:{bpm:92,key:62,mode:'major',prog:[0,3,4,0],lead:'triangle',arp:'sine',bass:'triangle',drums:'soft',density:.5},
 maxSeats:60,laneY:652,heartAt:[360,540],art:['bg','balloon'],
 colors:{pants:'#2b2d42',tier:['#c9b8e6','#ff4d4d','#b06cff','#ffc93c','#ff7a2f'],accent:'#ff7a2f',hud:'rgba(15,8,35,.72)',help:'rgba(255,122,47,.92)',bar:['#ff7a2f','#ffd166'],
   page:{bg:'#0f0b1e',card:'#1c1533',line:'#33285a',btn:'#2a2050',accent:'#ff7a2f',mute:'#c9b8e6'}},
 TX:{
  mm:{sayFull:'မီးပုံးပျံ လွှတ်ပါတော့မယ်! သုံး၊ နှစ်၊ တစ်',title:'မီးပုံးပျံပွဲတော်',boarded:'ခရီးသည်',help:'💬 Comment = တန်းစီ   🎁 Gift = VIP လမ်း   ❤️ = မီးလျှံ',stamp:'တက်ခွင့်ရပြီ',
   tiers:['အခမဲ့','Express','VIP ပိုးထည်','VVIP ရွှေ','မီးပုံးပျံ ဘုရင်'],ticket:['ဝါးလက်မှတ်','မီးအိမ် လက်မှတ်','ပိုးထည် Pass','ရွှေ Sky Pass',''],
   free:'အားလုံး မီးအိမ်ရွှေ ရပြီ!',launch:'မီးပုံးပျံ လွှတ်ပြီ!',launchSub:'ခရီးသည် {n} ယောက် ကောင်းကင်ထဲ ပျံသန်းသွားပြီ'},
  en:{sayFull:"The balloon is ready! Three, two, one!",title:'Balloon Festival',boarded:'Boarded',help:'💬 Comment = join   🎁 Gift = VIP lane   ❤️ = flame',stamp:'BOARDED',
   tiers:['Free','Express','Silk VIP','Gold VVIP','Sky Lord'],ticket:['Bamboo tag','Lantern ticket','Silk pass','Gold sky pass',''],
   free:'Gold lanterns for everyone!',launch:'Liftoff!',launchSub:'{n} passengers are flying into the night'}},
 comments:['မင်္ဂလာပါ 🙏','VIP ချင်တယ်','ဘယ်တော့ပျံမလဲ','so pretty 😍','တက်ချင်ပြီ 🎈'],
 card:[null,{g:['#e63946','#9d0208']},{g:['#7b2cbf','#c77dff','#5a189a']},{g:['#ffe169','#fff3b0','#d4a017'],ink:'#5c3c00',label:'#8a5a00',ring:'#fff'}],
 cardDeco(a,tier,w,h){const c=a.ctx;if(tier===2){c.fillStyle='#ffd166';for(let x=-w/2+14;x<w/2-14;x+=14){c.beginPath();c.moveTo(x,h/2-12);c.lineTo(x+7,h/2-22);c.lineTo(x+14,h/2-12);c.fill()}}a.txt('🎈',w/2-40,10,30,'#fff','center',400)},
 seatPos(){return[360,572]},
 pathFree(){return[[244,716],[300,690],[300,650],[332,600],[360,572]]},
 pathVip(){return[[-30,652],[296,652],[332,600],[360,572]]},
 init(a){a.S.th.stars=Array.from({length:80},(_,i)=>({x:(i*137.5)%540,y:(i*71.3)%560,r:(i%3)*.6+.6,p:i}));a.S.th.lan=[];a.S.th.ff=Array.from({length:18},(_,i)=>({x:(i*61)%540,y:600+(i*37)%60,p:i}));a.S.th.shoot=null},
 update(a,dt){const th=a.S.th;if(!th.shoot&&Math.random()<dt*.08)th.shoot={x:a.rnd(150,500),y:a.rnd(120,260),t:0};if(th.shoot){th.shoot.t+=dt;if(th.shoot.t>.9)th.shoot=null}const L=a.S.th.lan;if(Math.random()<dt*(a.lite?.3:1.1))L.push({x:a.rnd(20,520),y:a.rnd(620,700),vy:a.rnd(-22,-12),l:30,s:a.rnd(.5,1)});
  for(const p of L){p.l-=dt;p.y+=p.vy*dt;p.x+=Math.sin(a.now*.8+p.y*.01)*.2}a.S.th.lan=L.filter(p=>p.l>0&&p.y>-20)},
 lantern(a,x,y,s,gold){const c=a.ctx;c.fillStyle=gold?'#ffd166':'#ff8a3d';a.rr(x-7*s,y-9*s,14*s,18*s,6*s);c.fill();c.fillStyle='rgba(120,40,0,.5)';c.fillRect(x-7*s,y-2*s,14*s,2*s)},
 costume(a,c,body){const x=a.ctx,O=a.OUT;x.fillStyle='rgba(0,0,0,.2)';a.rr(-11.5,-28,7,21,[8,0,0,8]);x.fill();a.rr(4.5,-28,7,21,[0,8,8,0]);x.fill();
  x.strokeStyle=c.tier>=2?'#ffd166':'rgba(255,255,255,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(-4.5,-27);x.lineTo(-4.5,-8);x.moveTo(4.5,-27);x.lineTo(4.5,-8);x.stroke();
  x.fillStyle=c.tier>=2?'#ffd166':'#fff';[-22,-17,-12].forEach(y=>{x.beginPath();x.arc(0,y,1.3,0,7);x.fill()})},
 hat(a,c,hx,hy,r){const x=a.ctx,O=a.OUT,cols=['#f28482','#f6bd60','#fff3d6','#84a59d','#e76f51'],col=c.tier>=3?'#ffd166':cols[(c.u.name.length+c.u.id.length)%5];
  x.save();x.lineCap='round';x.strokeStyle=O;x.lineWidth=10;x.beginPath();x.arc(hx,hy,r-2,Math.PI*1.08,Math.PI*1.92);x.stroke();x.strokeStyle=col;x.lineWidth=6.5;x.beginPath();x.arc(hx,hy,r-2,Math.PI*1.08,Math.PI*1.92);x.stroke();
  x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1.2;for(let k=0;k<3;k++){x.beginPath();x.arc(hx,hy,r-4+k*2.2,Math.PI*1.15,Math.PI*1.85);x.stroke()}
  x.fillStyle=col;x.beginPath();x.ellipse(hx+r*.78,hy-r*.62,5,3.6,.6,0,7);x.fill();x.lineWidth=1.8;x.strokeStyle=O;x.stroke();x.restore()},
 hand(a,x,y,gold){a.glow(x,y,gold?22:16,gold?'rgba(255,215,90,.7)':'rgba(255,150,50,.5)');this.lantern(a,x,y,.8,gold)},
 rain(a,p){a.glow(p.x,p.y,p.r*1.6,'rgba(255,170,60,.45)');a.ctx.fillStyle='#ff8a3d';a.rr(p.x-p.r-4,p.y-p.r-6,p.r*2+8,p.r*2+12,8);a.ctx.fill();a.drawAv(p.u,p.x,p.y,p.r,'#ffd166',2)},
 mini(a,p){const c=a.ctx;a.glow(p.x,p.y,18,'rgba(255,170,60,.5)');c.fillStyle='#e63946';c.beginPath();c.ellipse(p.x,p.y,11,13,0,0,7);c.fill();c.fillStyle='#8d5524';c.fillRect(p.x-4,p.y+14,8,6)},
 drawBg(a){const c=a.ctx,S=a.S,img=a.IMG['balloon/bg'];
  if(img)c.drawImage(img,0,0,540,960);else{
   const g=c.createLinearGradient(0,0,0,660);g.addColorStop(0,'#0b0a24');g.addColorStop(.6,'#2a1d5c');g.addColorStop(1,'#6b2f6e');c.fillStyle=g;c.fillRect(0,0,540,660);
   for(const s of S.th.stars){c.globalAlpha=.4+.6*Math.abs(Math.sin(a.now*1.3+s.p));c.fillStyle='#fff';c.fillRect(s.x,s.y,s.r*2,s.r*2)}c.globalAlpha=1;
   a.glow(92,200,70,'rgba(255,240,200,.35)');c.fillStyle='#fff3d6';c.beginPath();c.arc(92,200,30,0,7);c.fill();c.fillStyle='rgba(220,200,160,.35)';c.beginPath();c.arc(84,193,6,0,7);c.arc(101,210,4,0,7);c.fill();
   [[0,180,.7],[1,250,.5]].forEach(([i,y,sp])=>{const x=((a.now*8*sp+i*300)%760)-110;c.fillStyle='rgba(60,40,110,.75)';c.beginPath();c.ellipse(x,y,70,14,0,0,7);c.ellipse(x+40,y-8,40,12,0,0,7);c.fill()});
   [[160,330,.35,0],[470,280,.25,2],[60,420,.3,4]].forEach(([bx,by,s,o])=>{const y=by+Math.sin(a.now*.4+o)*12;const x2=bx+Math.sin(a.now*.2+o)*20;c.fillStyle=['#e85d04','#c9184a','#f4a261'][o/2];c.beginPath();c.ellipse(x2,y,40*s,48*s,0,0,7);c.fill();c.fillStyle='#3a2a1a';c.fillRect(x2-6*s,y+52*s,12*s,9*s);a.glow(x2,y+46*s,10,'rgba(255,170,60,.6)')});
   const sh=S.th.shoot;if(sh){c.strokeStyle=`rgba(255,255,255,${1-sh.t})`;c.lineWidth=2;c.beginPath();c.moveTo(sh.x-sh.t*220,sh.y+sh.t*90);c.lineTo(sh.x-sh.t*220+40,sh.y+sh.t*90-16);c.stroke()}}
  for(const p of S.th.lan){c.globalAlpha=Math.min(1,p.l/6)*.85;a.glow(p.x,p.y,16*p.s,'rgba(255,170,60,.55)');this.lantern(a,p.x,p.y,p.s*.8,false)}c.globalAlpha=1;
  if(!img){c.fillStyle='#231a4a';c.beginPath();c.moveTo(0,640);[[0,600],[70,570],[150,610],[230,560],[320,600],[400,550],[480,590],[540,570],[540,660],[0,660]].forEach(p=>c.lineTo(p[0],p[1]));c.fill();
   c.fillStyle='#1a1438';c.beginPath();c.moveTo(0,660);[[0,625],[90,605],[180,632],[290,600],[390,628],[540,605],[540,660]].forEach(p=>c.lineTo(p[0],p[1]));c.fill();
   const fog=c.createLinearGradient(0,590,0,650);fog.addColorStop(0,'rgba(120,80,160,0)');fog.addColorStop(1,'rgba(150,100,170,.35)');c.fillStyle=fog;c.fillRect(0,590,540,60);
   const gg=c.createLinearGradient(0,640,0,960);gg.addColorStop(0,'#1f3a3a');gg.addColorStop(1,'#10201f');c.fillStyle=gg;c.fillRect(0,640,540,320);
   c.strokeStyle='rgba(90,150,120,.28)';c.lineWidth=1.5;c.lineCap='round';for(let i=0;i<26;i++){const gx=(i*83)%540,gy=652+(i*47)%40+(i%3)*95;if(gy>700&&gy<900&&gx>40&&gx<500)continue;c.beginPath();c.moveTo(gx,gy);c.quadraticCurveTo(gx-2,gy-4,gx-4,gy-7);c.moveTo(gx,gy);c.lineTo(gx,gy-8);c.moveTo(gx,gy);c.quadraticCurveTo(gx+2,gy-4,gx+4,gy-6);c.stroke()}}
  if(!a.lite)for(const f of S.th.ff){const fx=f.x+Math.sin(a.now*.7+f.p)*20,fy=f.y+Math.cos(a.now*.9+f.p)*10,al=.4+.6*Math.abs(Math.sin(a.now*2+f.p));a.glow(fx,fy,8,`rgba(220,255,150,${al*.5})`);c.fillStyle=`rgba(240,255,190,${al})`;c.fillRect(fx-1,fy-1,2,2)}
  a.queuePath('rgba(222,190,140,.22)');
  [[30,700],[30,860],[510,790],[510,875],[270,700]].forEach(([x,y],i)=>{c.fillStyle='#5b3a1e';c.fillRect(x-2,y-30,4,30);a.glow(x,y-34,a.lite?18:28,'rgba(255,150,50,.6)');c.fillStyle='#ffb347';c.beginPath();c.ellipse(x,y-36,4,7+Math.sin(a.now*12+i)*2,0,0,7);c.fill()});
  a.vipLane('#b3122e','#c1121f');
 },
 balloonShape(a,cx,cy,rx,ry){const c=a.ctx,cols=['#d62828','#f77f00','#fcbf49','#2a9d8f'];
  for(let k=0;k<8;k++){c.fillStyle=cols[k%4];c.beginPath();c.ellipse(cx,cy,rx*(1-k/8),ry,0,0,7);c.fill()}
  c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.clip();c.fillStyle='#1d3557';c.fillRect(cx-rx,cy+ry*.2,rx*2,ry*.16);c.fillStyle='#fcbf49';
  for(let x=cx-rx;x<cx+rx;x+=16){c.beginPath();c.moveTo(x,cy+ry*.36);c.lineTo(x+8,cy+ry*.22);c.lineTo(x+16,cy+ry*.36);c.fill()}
  c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1.5;for(let k=1;k<4;k++){c.beginPath();c.ellipse(cx,cy,rx*k/4,ry,0,0,7);c.stroke()}
  const hl=c.createRadialGradient(cx-rx*.4,cy-ry*.5,4,cx,cy,ry*1.1);hl.addColorStop(0,'rgba(255,255,255,.35)');hl.addColorStop(.5,'rgba(255,255,255,0)');hl.addColorStop(1,'rgba(0,0,30,.35)');c.fillStyle=hl;c.fillRect(cx-rx,cy-ry,rx*2,ry*2);c.restore();c.lineWidth=3;c.strokeStyle=a.OUT;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.stroke()},
 drawDest(a){const c=a.ctx,S=a.S,launching=S.state==='finale';
  const inflate=launching?1:.55+.45*a.clamp(S.boarded/a.SEATS(),0,1);const lift=launching?Math.pow(Math.max(0,S.lt-2.4),2)*120:0;
  const cx=360,bottom=492-lift,rx=118*inflate,ry=142*inflate,cy=bottom-ry*.85;
  c.save();if(launching&&S.lt>6.8)c.globalAlpha=0;
  c.strokeStyle='rgba(220,200,170,.7)';c.lineWidth=2;c.beginPath();c.moveTo(cx-rx*.35,bottom+8);c.lineTo(cx-50,548-lift);c.moveTo(cx+rx*.35,bottom+8);c.lineTo(cx+50,548-lift);c.stroke();
  if(!launching||S.lt<2.4){c.strokeStyle='rgba(200,180,150,.5)';c.beginPath();c.moveTo(cx-55,590);c.lineTo(cx-90,612);c.moveTo(cx+55,590);c.lineTo(cx+90,612);c.stroke()}
  const img=a.IMG['balloon/balloon'];if(img){const iw=rx*2.3,ih=iw*img.height/img.width;c.drawImage(img,cx-iw/2,bottom+10-ih*.92,iw,ih)}else this.balloonShape(a,cx,cy,rx,ry);
  if(S.emblem){const er=34*inflate+6;c.fillStyle='#ffc93c';c.beginPath();c.arc(cx,cy-ry*.15,er+5,0,7);c.fill();a.drawAv(S.emblem,cx,cy-ry*.15,er,'#fff',2)}
  c.fillStyle='#8d5524';c.beginPath();c.moveTo(cx-rx*.3,bottom-4);c.lineTo(cx+rx*.3,bottom-4);c.lineTo(cx+22,bottom+20);c.lineTo(cx-22,bottom+20);c.fill();
  const fl=14+S.boost*8+Math.sin(a.now*20)*3+(launching?16:0);a.glow(cx,bottom+24,30+S.boost*10,'rgba(255,170,60,.7)');
  c.fillStyle='#ffd166';c.beginPath();c.ellipse(cx,bottom+30-fl*.3,7,fl*.6,0,0,7);c.fill();
  const by=548-lift;S.seated.slice(-9).forEach((s,i)=>a.drawAv(s.u,cx-44+i*11,by-4,9,'#fff',1.5));
  c.fillStyle='#a0522d';a.rr(cx-54,by,108,44,8);c.fill();c.lineWidth=2.5;c.strokeStyle=a.OUT;c.stroke();c.strokeStyle='rgba(60,25,5,.6)';c.lineWidth=2;for(let x=cx-48;x<cx+54;x+=12){c.beginPath();c.moveTo(x,by+3);c.lineTo(x,by+41);c.stroke()}
  c.fillStyle='#6b3418';c.fillRect(cx-56,by-2,112,6);c.restore();
  c.fillStyle='#3d2b1f';a.rr(cx-90,604,180,12,4);c.fill();
 },
 hugeArt(a,f,t){const c=a.ctx,e=1-Math.pow(1-Math.min(1,t/1.6),3),by=1100-e*700+Math.sin(a.now*2)*6;
  this.balloonShape(a,270,by,170,200);c.fillStyle='#ffc93c';c.beginPath();c.arc(270,by-10,92,0,7);c.fill();a.drawAv(f.u,270,by-10,84,'#fff',4);
  c.fillStyle='#8d5524';c.beginPath();c.moveTo(220,by+190);c.lineTo(320,by+190);c.lineTo(296,by+225);c.lineTo(244,by+225);c.fill();a.glow(270,by+240,50,'rgba(255,170,60,.8)');c.fillStyle='#a0522d';a.rr(224,by+250,92,40,8);c.fill()},
 finaleDur:7.5,
 finaleStart(a){a.sfx.whoosh()},
 finaleUpdate(a,dt){const S=a.S,L=a.T();if(S.lt>2.4&&S.lt-dt<=2.4){a.burst(360,300,120);a.sfx.boom()}if(S.lt>2.6&&S.lt-dt<=2.6)S.banner={big:L.launch,sub:a.fmt(L.launchSub,{n:S.finaleN}),t:0,dur:3.2,col:'#ffd166'};if(S.lt>3.2&&Math.random()<dt*3)a.burst(a.rnd(80,460),a.rnd(140,400),50)},
 finale(a,t){if(t<2.4)a.txt(a.num(Math.max(1,3-Math.floor(t/.8))),270,360,110,'#ffd166','center',700,10)}
});
