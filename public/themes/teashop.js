/* ☕ Golden Tea House — Myanmar */
(function(){
const TABLES=[[105,505],[270,505],[435,505],[105,598],[270,598],[435,598]],SLOT=[[-44,2],[44,2],[-18,-26],[18,-26]];
const seatPos=k=>{const t=TABLES[k%6],s=SLOT[Math.floor(k/6)%4];return[t[0]+s[0],t[1]+s[1]]};
function cup(a,x,y,s,gold){const c=a.ctx;c.fillStyle=gold?'#ffd166':'#fff';c.beginPath();c.moveTo(x-6*s,y-6*s);c.lineTo(x+6*s,y-6*s);c.lineTo(x+4.5*s,y+5*s);c.lineTo(x-4.5*s,y+5*s);c.fill();c.fillStyle='#c68b59';c.fillRect(x-5.5*s,y-5*s,11*s,3*s);c.strokeStyle=gold?'#ffd166':'#fff';c.lineWidth=1.5*s;c.beginPath();c.arc(x+7*s,y-.5*s,2.6*s,-1.4,1.4);c.stroke()}
LiveGame.register({
 id:'teashop',icon:'☕',audience:'mm',name:{mm:'လက်ဖက်ရည်ဆိုင်',en:'Golden Tea House'},
 music:{bpm:84,key:60,mode:'major',prog:[0,5,3,4],lead:'sine',arp:'triangle',bass:'sine',drums:'soft',swing:1,density:.4},
 maxSeats:24,laneY:664,heartAt:[100,345],ownHall:true,carrier:'waiters',cardY:420,waveTextY:638,boardSfx:'clink',art:['bg'],
 colors:{pants:'#2d6a4f',tier:['#e9d8a6','#4ea8de','#52b788','#ffc93c','#ff7a2f'],accent:'#2d9b6a',hud:'rgba(30,15,5,.72)',help:'rgba(45,106,79,.95)',bar:['#52b788','#ffd166'],slip:'#fffdf5',dim:'rgba(25,12,4,.8)',rays:'rgba(255,201,60,.18)',
   page:{bg:'#140c06',card:'#2a1a0f',line:'#4a3020',btn:'#3a2518',accent:'#2d9b6a',mute:'#d9c3a5'}},
 TX:{
  mm:{sayFull:'ဆိုင်ပြည့်သွားပြီ! ခွက်တွေ မြှောက်ကြမယ်',title:'ရွှေလက်ဖက်ရည်ဆိုင်',boarded:'ထိုင်ပြီ',help:'💬 Comment = တန်းစီ   🎁 Gift = VIP ထိုင်ခုံ   ❤️ = အငွေ့',stamp:'အော်ဒါရပြီ',
   tiers:['အခမဲ့','Express','House Cup VIP','ဆိုင်ရဲ့ ဖောက်သည်ကြီး','တစ်ဆိုင်လုံး ဒကာ'],ticket:['အော်ဒါစလစ်','ပန်းကန်ပြား တိုကင်','ပန်းခွက် Coaster','ကြွေပြား ပုံတူ',''],
   free:'အားလုံး လက်ဖက်ရည် တစ်ခွက်စီ အလကား!',hugeLine:'တစ်ဆိုင်လုံး ဒကာခံလိုက်ပြီ!',wall:'🏆 ဓာတ်ပုံနံရံ',menu:'ပေါ့ဆိမ့် · ချိုဆိမ့် · ကျဆိမ့်',photo:'ခွက်တွေ မြှောက်!',photoCap:'ပွဲ {r} · မိတ်ဆွေ {n} ယောက်',wave:'ပဲကြော် အလကား! {n} ယောက် ရှေ့တိုးပြီ',newRound:'ဆိုင်ဖွင့်ပြီ!'},
  en:{sayFull:"The shop is full! Cups up, everyone!",title:'Golden Tea House',boarded:'Seated',help:'💬 Comment = queue   🎁 Gift = VIP seat   ❤️ = steam',stamp:'ORDER UP',
   tiers:['Free','Express','House Cup VIP','Shop Regular','Treats the Whole Shop'],ticket:['Order slip','Saucer token','House-cup coaster','Portrait tile',''],
   free:'Free tea for everyone!',hugeLine:'Treating the whole shop!',wall:'🏆 Photo wall',menu:'Milk tea · Sweet · Strong',photo:'Cups up!',photoCap:'Round {r} · {n} friends',wave:'Free fritters! {n} people moved up',newRound:'Shop is open!'}},
 comments:['မင်္ဂလာပါ 🙏','ကျဆိမ့် တစ်ခွက်','ပေါ့ဆိမ့် ☕','I want VIP!','ဆာလိုက်တာ 😋'],
 card:[null,{g:['#1d4e89','#4ea8de'],r:66},{g:['#2d6a4f','#74c69d']},{g:['#ffffff','#e3eefc'],ink:'#1d3557',label:'#1d4e89',ring:'#1d4e89',line:'#1d4e89'}],
 cardDeco(a,tier,w,h){const c=a.ctx;if(tier===2)for(let i=0;i<14;i++){const px=-w/2+18+((i*53)%(w-36)),py=-h/2+16+((i*37)%(h-30));c.fillStyle=i%2?'#ffafcc':'#fff';c.beginPath();for(let k=0;k<5;k++)c.arc(px+Math.cos(k*1.2566)*3,py+Math.sin(k*1.2566)*3,2.2,0,7);c.fill()}
  if(tier===3){c.strokeStyle='#4ea8de';c.lineWidth=2;for(let x=-w/2+16;x<w/2-16;x+=18){c.beginPath();c.arc(x+9,-h/2+16,6,0,3.14);c.stroke();c.beginPath();c.arc(x+9,h/2-16,6,3.14,6.28);c.stroke()}}},
 seatPos,
 init(a){a.S.th.steam=[];a.S.th.pour=0},
 onAdmit(a){a.S.th.pour=1.2},
 update(a,dt){const S=a.S,st=S.th.steam;S.th.pour=Math.max(0,S.th.pour-dt);if(Math.random()<dt*(a.lite?1:3)*(1+S.boost))st.push({x:90+a.rnd(-6,6),y:322,vy:a.rnd(-30,-18),l:2.2,s:a.rnd(5,9)});
  for(const p of st){p.l-=dt;p.y+=p.vy*dt;p.x+=Math.sin(a.now*1.6+p.y*.05)*.3}S.th.steam=st.filter(p=>p.l>0)},
 costume(a,c,body){const x=a.ctx;x.fillStyle='#fffdf5';a.rr(-11.5,-28,23,13,[8,8,0,0]);x.fill();x.lineWidth=1.5;x.strokeStyle=a.OUT;x.beginPath();x.moveTo(-11.5,-15);x.lineTo(11.5,-15);x.stroke();
  x.fillStyle='#c9d6df';[-24,-19].forEach(y=>{x.beginPath();x.arc(0,y,1.2,0,7);x.fill()});x.save();a.rr(-11.5,-15,23,8,[0,0,8,8]);x.clip();const col=c.tier>=2?'#ffd166':body;x.fillStyle=col;x.fillRect(-12,-15,24,8);x.fillStyle='rgba(0,0,0,.22)';for(let i=-12;i<12;i+=4){x.fillRect(i,-15,2,8)}x.fillRect(-12,-12,24,2);x.restore()},
 hat(a,c,hx,hy,r){if(c.tier>=3){const x=a.ctx;x.fillStyle='#fff3d6';a.rr(hx-11,hy-r-6,22,8,3);x.fill();x.lineWidth=1.8;x.strokeStyle=a.OUT;x.stroke()}},
 hand(a,x,y,gold){cup(a,x+1,y,.9,gold);if(gold&&!a.lite)a.glow(x+1,y-2,14,'rgba(255,215,90,.55)')},
 rain(a,p){const c=a.ctx;c.fillStyle='#fff';c.beginPath();c.moveTo(p.x-p.r-6,p.y-p.r);c.lineTo(p.x+p.r+6,p.y-p.r);c.lineTo(p.x+p.r,p.y+p.r+8);c.lineTo(p.x-p.r,p.y+p.r+8);c.fill();a.drawAv(p.u,p.x,p.y+2,p.r,'#ffd166',2)},
 mini(a,p){cup(a,p.x,p.y,1.8,true)},
 drawBg(a){const c=a.ctx,S=a.S,L=a.T(),img=a.IMG['teashop/bg'];
  if(img)c.drawImage(img,0,0,540,960);else{const g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,'#1f4e3d');g.addColorStop(1,'#2d6a4f');c.fillStyle=g;c.fillRect(0,0,540,440);
   c.fillStyle='rgba(255,255,255,.05)';for(let y=0;y<440;y+=30)for(let x=(y/30)%2?0:30;x<540;x+=60)c.fillRect(x,y,30,30)}
  c.fillStyle='#e9d8a6';c.fillRect(0,300,540,8);
  [[40,140],[500,140]].forEach(([fx,fy],i)=>{c.fillStyle='#3d2314';c.fillRect(fx-2,fy-30,4,24);c.save();c.translate(fx,fy);c.rotate(a.now*(6+S.boost*4)*(i?1:-1));c.fillStyle='rgba(240,230,210,.85)';for(let k=0;k<3;k++){c.rotate(2.094);c.beginPath();c.ellipse(0,-14,5,14,0,0,7);c.fill()}c.restore();c.fillStyle='#7f5539';c.beginPath();c.arc(fx,fy,5,0,7);c.fill()});
  const ckx=230,cky=178;c.fillStyle='#fff8e7';c.beginPath();c.arc(ckx,cky,22,0,7);c.fill();c.lineWidth=4;c.strokeStyle='#7f5539';c.stroke();
  c.strokeStyle='#2b2b2b';c.lineWidth=2.5;c.beginPath();c.moveTo(ckx,cky);c.lineTo(ckx+Math.cos(a.now*.05-1.57)*11,cky+Math.sin(a.now*.05-1.57)*11);c.moveTo(ckx,cky);c.lineTo(ckx+Math.cos(a.now*.8-1.57)*16,cky+Math.sin(a.now*.8-1.57)*16);c.stroke();
  a.txt(L.wall,390,124,13,'#ffd166','center',700,3);const top=a.topList();
  [300,390,480].forEach((x,k)=>{const y=140;c.fillStyle='#7f5539';a.rr(x-34,y,68,82,6);c.fill();c.fillStyle='#f6e7c8';a.rr(x-28,y+6,56,56,4);c.fill();const e=top[k];
   if(e){a.drawAv(e.u,x,y+34,23,['#ffd166','#d9d9d9','#cd7f32'][k],3);if(e.crown)a.crown(x,y+6,1.00);a.txt(a.short(e.u.name,8),x,y+72,10,'#fff','center',600)}else a.txt('?',x,y+34,24,'#c9b28a','center',700)});
  c.fillStyle='#5c3317';a.rr(40,248,460,44,10);c.fill();c.lineWidth=3;c.strokeStyle='#ffd166';c.stroke();if(S.emblem)a.drawAv(S.emblem,70,270,17,'#ffd166',2);
  c.save();c.shadowColor='#ffb703';c.shadowBlur=a.lite?0:12;a.txt('☕ '+L.title,S.emblem?280:270,270,22,'#ffe8a3','center',700);c.restore();
  c.fillStyle='#3d2314';c.fillRect(0,308,540,8);for(let i=0;i<8;i++)cup(a,160+i*44,330,1.1,false);a.txt(L.menu,370,356,12,'#fff3d6','center',600,3);
  c.fillStyle='#8b5a2b';c.fillRect(0,372,540,62);c.fillStyle='#a47148';c.fillRect(0,368,540,10);
  for(const p of S.th.steam){c.globalAlpha=Math.min(.5,p.l/3);c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,p.s*(1.6-p.l/2.2*.6),0,7);c.fill()}c.globalAlpha=1;
  a.glow(90,340,40,'rgba(255,220,150,.25)');c.fillStyle='#d4a017';a.rr(66,330,48,46,14);c.fill();c.fillStyle='#b8860b';c.fillRect(72,326,36,6);
  c.fillStyle='rgba(200,230,255,.25)';a.rr(150,334,76,40,4);c.fill();c.strokeStyle='#e9d8a6';c.lineWidth=2;c.stroke();for(let i=0;i<4;i++){c.fillStyle='#e9a23b';c.beginPath();c.ellipse(162+i*17,360,7,4,0,0,7);c.fill()}
  const tmx=300,tmy=352,b=Math.sin(a.now*3)*1.5;c.fillStyle='#fff';a.rr(tmx-14,tmy-6+b*.3,28,24,8);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(tmx,tmy-18+b,12,0,7);c.fill();c.fillStyle='#2b2b2b';c.fillRect(tmx-12,tmy-30+b,24,6);
  if(S.th.pour>0){c.strokeStyle='#c68b59';c.lineWidth=4;c.beginPath();c.moveTo(tmx-20,tmy-30);c.quadraticCurveTo(tmx-40,tmy-70,tmx-30,tmy+10);c.stroke()}cup(a,tmx-30,tmy+14,1.2,false);
  if(!img){for(let y=434;y<650;y+=32)for(let x=0;x<540;x+=32){c.fillStyle=((x+y)/32)%2?'#b5651d':'#c97b3c';c.fillRect(x,y,32,32)}c.fillStyle='#6b4f3a';c.fillRect(0,650,540,310)}
  a.queuePath('rgba(233,216,166,.18)');a.vipLane('#9d0208','#c1121f');
  [[30,760],[510,760],[30,850],[510,850]].forEach(([x,y])=>{c.fillStyle='#e63946';a.rr(x-10,y,20,6,2);c.fill();c.fillRect(x-8,y+6,3,12);c.fillRect(x+5,y+6,3,12)});
 },
 drawDesk(a){const c=a.ctx,x=288,y=702;c.fillStyle='#7f5539';a.rr(x-28,y-30,56,34,6);c.fill();c.fillStyle='#a47148';c.fillRect(x-30,y-34,60,6);c.fillStyle='#fff';c.fillRect(x-16,y-44,10,12);c.fillRect(x-4,y-46,10,14);c.fillStyle='#f4a261';c.beginPath();c.arc(x+18,y-46+Math.sin(a.now*3)*1.2,8,0,7);c.fill()},
 drawDest(a){const c=a.ctx,S=a.S,TC=this.colors.tier,map=new Map(S.seated.map(s=>[s.seat,s])),N=a.SEATS();
  [105,270,435].forEach((lx,i)=>{c.strokeStyle='rgba(30,20,10,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(lx,434);c.lineTo(lx,450);c.stroke();if(!a.lite)a.glow(lx,458,40,'rgba(255,220,150,.22)');c.fillStyle='#ffe8a3';c.beginPath();c.arc(lx,456,5,0,7);c.fill()});

  const seated=(s,p)=>{const pop=Math.min(1,s.t*4),b=Math.sin(a.now*2+s.seat)+(S.state==='finale'?-Math.abs(Math.sin(a.now*8+s.seat))*6:0);c.fillStyle=s.tier?TC[s.tier]:'#8ecae6';a.rr(p[0]-10,p[1]-10+b*.4,20,18,6);c.fill();a.drawAv(s.u,p[0],p[1]-18+b,12*pop,s.tier?TC[s.tier]:'#fff',s.tier?2.5:1.5);if(S.crowns.has(s.u.id))a.crown(p[0],p[1]-36+b,0.79)};
  const stool=(k)=>{if(k>=N)return;const p=seatPos(k);c.fillStyle='#e63946';a.rr(p[0]-9,p[1]+8,18,5,2);c.fill();const s=map.get(k);if(s)seated(s,p)};
  TABLES.forEach((t,ti)=>{stool(ti+12);stool(ti+18);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(t[0],t[1]+20,34,8,0,0,7);c.fill();c.fillStyle='#4a3020';c.fillRect(t[0]-3,t[1]+2,6,18);
   c.fillStyle='#f1f1f1';c.beginPath();c.ellipse(t[0],t[1],30,12,0,0,7);c.fill();for(let sl=0;sl<4;sl++){const s=map.get(ti+sl*6);if(s){const p=seatPos(ti+sl*6);cup(a,t[0]+(p[0]-t[0])*.35,t[1]-2,.8,s.gold||s.tier>=3)}}stool(ti);stool(ti+6)})},
 hugeArt(a,f,t){const c=a.ctx,e=1-Math.pow(1-Math.min(1,t/1.2),3),s=.3+.7*e;c.save();c.translate(270,400);c.scale(s,s);
  c.fillStyle='#5c3317';a.rr(-150,-170,300,340,18);c.fill();c.fillStyle='#d4a017';a.rr(-138,-158,276,316,12);c.fill();c.fillStyle='#fff8e7';a.rr(-124,-144,248,288,8);c.fill();a.drawAv(f.u,0,-30,96,'#d4a017',5);a.txt('☕',0,110,40,'#5c3317','center',400);c.restore();
  if(t>2){for(let i=0;i<8;i++)cup(a,48+i*63,840-Math.abs(Math.sin(a.now*6+i))*18,2.2,true)}},
 finaleDur:8,
 finaleUpdate(a,dt){const S=a.S;if(S.lt>2.4&&S.lt-dt<=2.4){S.flash=1;a.sfx.shutter();a.burst(270,420,120)}if(S.lt>2.6&&Math.random()<dt*2)a.burst(a.rnd(80,460),a.rnd(160,700),40)},
 finale(a,t){const c=a.ctx,S=a.S,L=a.T();
  if(t<2.4){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,540,960);a.txt(a.num(Math.max(1,3-Math.floor(t/.8))),270,420,110,'#ffd166','center',700,10);a.txt(L.photo,270,520,34,'#fff','center',700,7);return}
  const k=Math.min(1,(t-2.4)/.4),al=t>7.4?Math.max(0,(8-t)/.6):1;c.save();c.globalAlpha=al;c.fillStyle='rgba(20,10,4,.6)';c.fillRect(0,0,540,960);
  c.translate(270,450);c.rotate(-.04*k);c.scale(.7+.3*k,.7+.3*k);c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=30;c.fillStyle='#fffdf5';a.rr(-220,-270,440,560,10);c.fill();c.shadowBlur=0;c.fillStyle='#2d6a4f';a.rr(-200,-250,400,420,4);c.fill();
  const ppl=S.finalePeople||[],cols=ppl.length>16?6:ppl.length>9?4:3,rows=Math.max(1,Math.ceil(ppl.length/cols)),cw=400/cols,ch=Math.min(420/rows,cw);
  ppl.forEach((s,i)=>{const x=-200+cw*(i%cols)+cw/2,y=-250+ch*Math.floor(i/cols)+ch/2+(420-ch*rows)/2;a.drawAv(s.u,x,y-6,Math.min(cw,ch)*.36,s.tier?this.colors.tier[s.tier]:'#fff',2);a.txt(a.short(s.u.name,8),x,y+Math.min(cw,ch)*.36,10,'#fff','center',600,3)});
  a.txt('☕ '+L.title,0,206,22,'#3d2b1f','center',700);a.txt(a.fmt(L.photoCap,{r:S.round,n:S.finaleN}),0,240,16,'#7f5539','center',600);c.restore()}
});
})();
