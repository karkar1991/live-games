/* 🎬 Red Carpet Premiere — International */
(function(){
const BASE3D=(document.currentScript&&document.currentScript.src)||location.href;let G3=null,G3try=false;
function g3(a,kind){if(!G3try){G3try=true;import(new URL('../scene3d.js',BASE3D).href).then(m=>{try{G3=m.create(kind,{lite:a.lite})}catch(e){console.warn('3D off',e)}}).catch(e=>console.warn('3D off',e))}return G3}
const DOOR=[270,432];
function popcorn(a,x,y,s,gold){const c=a.ctx;c.fillStyle='#fff';c.beginPath();c.arc(x-3*s,y-7*s,3.5*s,0,7);c.arc(x+3*s,y-8*s,3.5*s,0,7);c.arc(x,y-10*s,3.5*s,0,7);c.fill();
  c.fillStyle=gold?'#ffd166':'#e63946';c.beginPath();c.moveTo(x-6*s,y-6*s);c.lineTo(x+6*s,y-6*s);c.lineTo(x+4.5*s,y+6*s);c.lineTo(x-4.5*s,y+6*s);c.fill();c.fillStyle='#fff';c.fillRect(x-1*s,y-6*s,2*s,12*s)}
LiveGame.register({
 id:'redcarpet',icon:'🎬',audience:'intl',name:{mm:'Red Carpet ရုပ်ရှင်ပွဲဦး',en:'Red Carpet Premiere'},
 music:{bpm:96,key:58,mode:'major',prog:[1,4,0,5],lead:'square',arp:'triangle',bass:'triangle',drums:'soft',swing:1,density:.45},
 maxSeats:40,laneY:664,heartAt:[270,520],ownHall:true,carrier:'guards',cardY:330,waveTextY:620,boardSfx:'shutter',
 colors:{pants:'#1b1b1f',tier:['#ced4da','#ff4d6d','#e9c46a','#ffffff','#ffd166'],accent:'#c1121f',hud:'rgba(20,4,8,.75)',help:'rgba(193,18,31,.94)',bar:['#c1121f','#ffd166'],slip:'#fff8e7',dim:'rgba(10,2,4,.86)',rays:'rgba(255,209,102,.18)',
   page:{bg:'#0d0306',card:'#22080f',line:'#4a1020',btn:'#3a0c17',accent:'#c1121f',mute:'#f1c0c8'}},
 TX:{
  mm:{sayFull:'ရုပ်ရှင်ပွဲ စပါတော့မယ်!',title:'Red Carpet ရုပ်ရှင်ပွဲဦး',boarded:'ပွဲထဲ',help:'💬 Comment = တန်းစီ   🎁 Gift = ကော်ဇောနီ   ❤️ = ကင်မရာ',stamp:'ဝင်ခွင့်ရပြီ',
   tiers:['ဧည့်သည်','Fast Lane','VIP ဖိတ်စာ','Star Pass','ရုပ်ရှင်မင်းသား/သမီး'],ticket:['ဧည့်သည် လက်မှတ်','Fast-lane လက်မှတ်','VIP ဖိတ်စာ','မဂ္ဂဇင်း မျက်နှာဖုံး',''],
   free:'ဧည့်သည်အားလုံး ရွှေပေါက်ပေါက်ဆုပ် ရပြီ!',hugeLine:'ရုပ်ရှင် Poster မှာ မင်းပါသွားပြီ!',marquee:'PREMIERE TONIGHT',starring:'STARRING',premiere:'PREMIERE! 🎬',cast:'THE CAST',castSub:'ပွဲ {r} · သရုပ်ဆောင် {n} ယောက်',entering:'အခုဝင်သွားတာ',wave:'ဧည့်သည် {n} ယောက် ရှေ့တိုးပြီ!',newRound:'နောက်ပွဲ စပြီ!'},
  en:{sayFull:"The premiere is starting!",title:'Red Carpet Premiere',boarded:'Inside',help:'💬 Comment = queue   🎁 Gift = red carpet   ❤️ = cameras',stamp:'ON THE LIST',
   tiers:['Guest','Fast Lane','VIP Invite','Star Pass','Movie Star'],ticket:['Guest ticket','Fast-lane ticket','VIP invitation','Magazine cover',''],
   free:'Golden popcorn for every guest!',hugeLine:'You are on the movie poster!',marquee:'PREMIERE TONIGHT',starring:'STARRING',premiere:'PREMIERE! 🎬',cast:'THE CAST',castSub:'Round {r} · {n} stars',entering:'Now entering',wave:'{n} guests jumped ahead!',newRound:'Next screening starting!'}},
 comments:['so glamorous ✨','red carpet pls 🙏','who is the star?','📸📸📸','I’m coming!'],
 card:[null,{g:['#c1121f','#ff4d6d']},{g:['#fff8e7','#f6e3b4'],ink:'#5c1a1b',label:'#a4161a',ring:'#c1121f',line:'#c9a227'},{g:['#ffffff','#f1f1f1'],ink:'#111',label:'#c1121f',ring:'#111',line:'#111',r:6}],
 cardDeco(a,tier,w,h){const c=a.ctx;if(tier===3){c.fillStyle='#c1121f';c.fillRect(-w/2+8,-h/2+8,w-16,12);a.txt('STAR MAGAZINE',0,-h/2+14.5,9,'#fff','center',700)}if(tier===2){c.strokeStyle='#c9a227';c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();c.arc(-w/2,-h/2,24+i*8,0,1.57);c.stroke();c.beginPath();c.arc(w/2,h/2,24+i*8,3.14,4.71);c.stroke()}}a.txt('🎬',w/2-40,10,26,'#fff','center',400)},
 seatPos(){return DOOR},
 pathFree(){return[[244,716],[300,690],[270,664],DOOR]},
 pathVip(){return[[-30,664],[270,664],DOOR]},
 init(a){a.S.th.flash=[];a.S.th.conf=Array.from({length:30},(_,i)=>({x:(i*71)%540,y:(i*97)%960,p:i}))},
 update(a,dt){const S=a.S,F=S.th.flash;if(Math.random()<dt*(1.5+S.boost*3+(S.cur&&S.cur.tier>=2?8:0)))F.push({x:a.pick([a.rnd(60,160),a.rnd(380,480)]),y:a.rnd(470,620),l:.25});for(const f of F)f.l-=dt;S.th.flash=F.filter(f=>f.l>0)},
 onAdmit(a){},
 costume(a,c,body){const x=a.ctx,gown=(c.u.id.length+c.u.name.length)%2===1,O=a.OUT;
  if(gown){x.fillStyle=c.tier>=2?'#ffd166':body;x.beginPath();x.moveTo(-8,-28);x.lineTo(8,-28);x.lineTo(14,-6);x.lineTo(-14,-6);x.closePath();x.fill();x.lineWidth=2;x.strokeStyle=O;x.stroke();x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<5;i++){x.beginPath();x.arc(-8+i*4+Math.sin(i)*2,-18+((i*7)%9),.9,0,7);x.fill()}}
  else{x.fillStyle='#1b1b1f';a.rr(-11.5,-28,23,21,8);x.fill();x.lineWidth=2.2;x.strokeStyle=O;x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(-4,-28);x.lineTo(4,-28);x.lineTo(0,-14);x.closePath();x.fill();x.fillStyle=c.tier>=2?'#ffd166':'#c1121f';x.beginPath();x.moveTo(-5,-26);x.lineTo(0,-24);x.lineTo(5,-26);x.lineTo(5,-22);x.lineTo(0,-24);x.lineTo(-5,-22);x.closePath();x.fill()}},
 hat(a,c,hx,hy,r){if(c.tier<3)return;const x=a.ctx;x.fillStyle='#1b1b1f';a.rr(hx-10,hy-r-16,20,14,3);x.fill();x.lineWidth=2;x.strokeStyle=a.OUT;x.stroke();a.rr(hx-15,hy-r-4,30,5,2);x.fill();x.stroke();x.fillStyle='#ffd166';x.fillRect(hx-10,hy-r-7,20,3)},
 hand(a,x,y,gold){popcorn(a,x,y+2,1,gold);if(gold&&!a.lite)a.glow(x,y,14,'rgba(255,215,90,.5)')},
 rain(a,p){const c=a.ctx,w=p.r*2+10,h=p.r*2+22;c.fillStyle='#fff';c.fillRect(p.x-w/2,p.y-h/2,w,h);c.fillStyle='#c1121f';c.fillRect(p.x-w/2,p.y-h/2,w,7);a.drawAv(p.u,p.x,p.y+3,p.r,null)},
 mini(a,p){a.txt('🎬',p.x,p.y,24,'#fff','center',400)},
 drawBg(a){const c=a.ctx,S=a.S,L=a.T();
  const G=g3(a,'premiere');if(G){G.render(a.now,{});c.drawImage(G.canvas,0,0,540,960);
   const m0=G.project(-3.7,5.75,-6.18),m1=G.project(3.7,4.05,-6.18),mx=(m0.x+m1.x)/2,my=(m0.y+m1.y)/2,mw=m1.x-m0.x;
   const mq=S.emblem?L.starring+' '+a.short(S.emblem.name,12).toUpperCase():L.marquee;a.txt(mq,mx,my,a.fitSize(mq,24,mw-16),'#fff3b0','center',700);
   const top=a.topList();[[-4.4,0],[4.4,1]].forEach(([wx,k])=>{const pa=G.project(wx,3.6,-6.85),pb=G.project(wx,1.4,-6.85),x=pa.x,hh=pb.y-pa.y,cy=pa.y+hh*.42,e=top[k];
     if(e){a.drawAv(e.u,x,cy,Math.min(26,hh*.3),'#ffd166',2);a.txt(a.short(e.u.name,8),x,pa.y+hh*.82,10,'#ffd166','center',700);if(e.crown)a.crown(x,pa.y+6,0.86)}else a.txt('★',x,cy+8,26,'#5c4a1a','center',700)});
   const dt=G.project(0,2.75,-6.8);a.txt(L.entering,dt.x,dt.y-34,11,'#ffd166','center',600,3);S.seated.slice(-6).forEach((s2,i)=>a.drawAv(s2.u,dt.x-55+i*22,dt.y-14,9,'#fff',1.5));
   for(const side of [0,1])for(let i=0;i<4;i++){const x=side?410+i*28:52+i*28,y=500+(i%2)*60;c.fillStyle='#2b2d42';a.rr(x-9,y,18,22,5);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(x,y-8,8,0,7);c.fill();c.fillStyle='#111';a.rr(x+(side?-16:4),y-2,12,9,2);c.fill()}
   for(const f of S.th.flash){a.glow(f.x,f.y,40,'rgba(255,255,255,'+(f.l*3)+')');c.fillStyle='#fff';c.beginPath();c.arc(f.x,f.y,5,0,7);c.fill()}
   if(!a.lite&&(a.S.cur&&a.S.cur.tier>=2||a.S.state==='finale'))for(const f of a.S.th.conf){const y=(f.y+a.now*120)%960,xx=f.x+Math.sin(a.now*2+f.p)*12;c.fillStyle=['#ffd166','#ff4d6d','#fff','#c9a227'][f.p%4];c.save();c.translate(xx,y);c.rotate(a.now*3+f.p);c.fillRect(-3,-1.5,6,3);c.restore()}
   if(this.drawHost)this.drawHost(a,G);
   const fade=c.createLinearGradient(0,610,0,660);fade.addColorStop(0,'rgba(18,6,9,0)');fade.addColorStop(1,'rgba(18,6,9,.94)');c.fillStyle=fade;c.fillRect(0,610,540,50);c.fillStyle='rgba(18,6,9,.94)';c.fillRect(0,660,540,300);
   a.queuePath('rgba(255,209,102,.1)');a.vipLane('#a4161a','#c1121f','#ffd166','VIP');return}
  const g=c.createLinearGradient(0,0,0,440);g.addColorStop(0,'#0b0614');g.addColorStop(1,'#2a0a1a');c.fillStyle=g;c.fillRect(0,0,540,440);
  [[0,120,70,90],[60,100,60,110],[400,95,70,115],[470,120,70,90]].forEach(([x,y,w,h])=>{c.fillStyle='#160a20';c.fillRect(x,y,w,h);for(let k=0;k<8;k++){c.fillStyle=Math.sin(x+k*5)>.3?'rgba(255,214,102,.45)':'rgba(255,255,255,.06)';c.fillRect(x+8+(k%3)*18,y+10+Math.floor(k/3)*22,10,12)}});
  if(!a.lite)[[60,a.now*.7],[480,-a.now*.6]].forEach(([x,an])=>{c.save();c.translate(x,440);c.rotate(Math.sin(an)*.5-0);const gr=c.createLinearGradient(0,0,0,-400);gr.addColorStop(0,'rgba(255,255,220,.35)');gr.addColorStop(1,'rgba(255,255,220,0)');c.fillStyle=gr;c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);c.lineTo(60,-420);c.lineTo(-60,-420);c.fill();c.restore()});
  c.fillStyle='#5c0f1f';c.fillRect(70,170,400,262);c.fillStyle='#7a1528';for(let x=70;x<470;x+=40)c.fillRect(x,170,4,262);
  c.fillStyle='#1a0a0f';a.rr(110,182,320,62,8);c.fill();for(let i=0;i<34;i++){const on=(Math.floor(a.now*6)+i)%3!==0;const p=i<17?[118+i*18.5,186]:[118+(i-17)*18.5,240];c.fillStyle=on?'#ffd166':'#5c4a1a';c.beginPath();c.arc(p[0],p[1],2.6,0,7);c.fill()}
  const mq=S.emblem?L.starring+' '+a.short(S.emblem.name,12).toUpperCase():L.marquee;a.txt(mq,270,214,a.fitSize(mq,24,300),'#fff3b0','center',700);
  const top=a.topList();[[105,0],[435,1]].forEach(([x,k])=>{c.fillStyle='#c9a227';a.rr(x-38,262,76,104,4);c.fill();c.fillStyle='#14080c';a.rr(x-32,268,64,92,3);c.fill();const e=top[k];
   if(e){a.drawAv(e.u,x,302,24,'#ffd166',2);a.txt(a.short(e.u.name,8),x,342,10,'#ffd166','center',700);if(e.crown)a.crown(x,272,0.86)}else a.txt('★',x,312,26,'#5c4a1a','center',700)});
  c.fillStyle='#c9a227';a.rr(214,330,112,102,6);c.fill();c.fillStyle='#3a0c17';a.rr(222,338,46,94,3);c.fill();a.rr(272,338,46,94,3);c.fill();c.fillStyle='#c9a227';c.fillRect(262,380,4,10);c.fillRect(276,380,4,10);
  a.txt(L.entering,270,262,11,'#ffd166','center',600,3);S.seated.slice(-6).forEach((s,i)=>a.drawAv(s.u,215+i*22,288,9,'#fff',1.5));
  c.fillStyle='#1c0a10';c.fillRect(0,432,540,218);
  c.fillStyle='#a4161a';c.fillRect(246,432,48,232);c.fillStyle='#ffd166';c.fillRect(244,432,3,232);c.fillRect(293,432,3,232);
  [[200,'l'],[340,'r']].forEach(([x])=>{for(let y=450;y<640;y+=38){c.fillStyle='#c9a227';c.fillRect(x-2,y,4,18);c.beginPath();c.arc(x,y,4,0,7);c.fill()}c.strokeStyle='#7a1528';c.lineWidth=3;c.beginPath();for(let y=450;y<620;y+=38){c.moveTo(x,y+4);c.quadraticCurveTo(x+(x<270?-8:8),y+22,x,y+42)}c.stroke()});
  for(const side of [0,1])for(let i=0;i<4;i++){const x=side?410+i*28:52+i*28,y=500+(i%2)*60;c.fillStyle='#2b2d42';a.rr(x-9,y,18,22,5);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(x,y-8,8,0,7);c.fill();c.fillStyle='#111';a.rr(x+(side?-16:4),y-2,12,9,2);c.fill()}
  for(const f of S.th.flash){a.glow(f.x,f.y,40,'rgba(255,255,255,'+(f.l*3)+')');c.fillStyle='#fff';c.beginPath();c.arc(f.x,f.y,5,0,7);c.fill()}
  if(!a.lite&&(a.S.cur&&a.S.cur.tier>=2||a.S.state==='finale'))for(const f of a.S.th.conf){const y=(f.y+a.now*120)%960,xx=f.x+Math.sin(a.now*2+f.p)*12;c.fillStyle=['#ffd166','#ff4d6d','#fff','#c9a227'][f.p%4];c.save();c.translate(xx,y);c.rotate(a.now*3+f.p);c.fillRect(-3,-1.5,6,3);c.restore()}
  c.fillStyle='#120609';c.fillRect(0,650,540,310);a.queuePath('rgba(255,209,102,.1)');a.vipLane('#a4161a','#c1121f','#ffd166','VIP');
 },
 drawDest(a){},
 hugeArt(a,f,t){const c=a.ctx,e=1-Math.pow(1-Math.min(1,t/1.2),3),s=.3+.7*e;c.save();c.translate(270,410);c.scale(s,s);
  c.fillStyle='#c9a227';a.rr(-160,-220,320,420,10);c.fill();const g=c.createLinearGradient(0,-210,0,190);g.addColorStop(0,'#1b0a2e');g.addColorStop(1,'#5c0f1f');c.fillStyle=g;a.rr(-150,-210,300,400,6);c.fill();
  a.drawAv(f.u,0,-40,104,'#ffd166',5);a.txt(a.T().starring,0,100,18,'#ffd166','center',700);a.txt('★ ★ ★ ★ ★',0,170,20,'#ffd166','center',700);c.restore();
  if(Math.random()<.3)a.S.th.flash.push({x:a.rnd(30,510),y:a.rnd(500,900),l:.25})},
 finaleDur:8,
 finaleStart(a){a.sfx.boom();a.S.banner={big:a.T().premiere,sub:'',t:0,dur:1.6,col:'#ffd166'}},
 finaleUpdate(a,dt){if(a.S.lt>6&&Math.random()<dt*3)a.burst(a.rnd(80,460),a.rnd(140,400),40)},
 finale(a,t){const c=a.ctx,S=a.S,L=a.T();if(t<1.4)return;const al=t>7.4?Math.max(0,(8-t)/.6):Math.min(1,(t-1.4)*2);c.save();c.globalAlpha=al;c.fillStyle='rgba(0,0,0,.82)';c.fillRect(0,0,540,960);
  const gr=c.createLinearGradient(270,0,270,260);gr.addColorStop(0,'rgba(255,255,220,.4)');gr.addColorStop(1,'rgba(255,255,220,0)');c.fillStyle=gr;c.beginPath();c.moveTo(262,0);c.lineTo(278,0);c.lineTo(500,260);c.lineTo(40,260);c.fill();
  c.fillStyle='#f8f9fa';a.rr(40,220,460,560,8);c.fill();c.fillStyle='#0b0b0b';a.rr(52,232,436,536,4);c.fill();
  a.txt(L.cast,270,268,30,'#ffd166','center',700);a.txt(a.fmt(L.castSub,{r:S.round,n:S.finaleN}),270,300,14,'#ccc','center',600);
  c.save();c.beginPath();c.rect(52,320,436,440);c.clip();const ppl=S.finalePeople||[],off=(t-1.4)*60;
  ppl.forEach((s,i)=>{const y=360+i*44-off;if(y<300||y>780)return;a.drawAv(s.u,150,y,16,s.tier?this.colors.tier[s.tier]:'#fff',2);a.txt(a.short(s.u.name,16),180,y,18,'#fff','left',600)});c.restore();c.restore()}
});
})();
