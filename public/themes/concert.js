/* 🎤 Star Arena Concert — International */
(function(){
const BASE3D=(document.currentScript&&document.currentScript.src)||location.href;let G3=null,G3try=false;
function g3(a,kind){if(!G3try){G3try=true;import(new URL('../scene3d.js',BASE3D).href).then(m=>{try{G3=m.create(kind,{lite:a.lite})}catch(e){console.warn('3D off',e)}}).catch(e=>console.warn('3D off',e))}return G3}
const NEON=['#ff4d6d','#4cc9f0','#b8f35e','#f72585','#ffd166','#7b2cbf'];
const seatPos=k=>{const col=k%8,row=Math.floor(k/8)%5;return[66+col*58+(row%2)*14,438+row*44]};
function stick(a,x,y,col,wave){const c=a.ctx;c.save();c.translate(x,y);c.rotate(Math.sin(a.now*5+wave)*.5);if(!a.lite)a.glow(0,-10,12,col+'aa');c.fillStyle=col;a.rr(-2.5,-20,5,20,2);c.fill();c.restore()}
LiveGame.register({
 id:'concert',icon:'🎤',audience:'intl',name:{mm:'Star Arena ဖျော်ဖြေပွဲ',en:'Star Arena Concert'},
 music:{bpm:124,key:53,mode:'minor',prog:[0,5,2,6],lead:'sawtooth',arp:'square',bass:'sawtooth',bassBusy:1,drums:'edm',pad:'triangle',density:.35},
 maxSeats:40,laneY:664,heartAt:[270,360],carrier:'guards',cardY:420,waveTextY:650,
 colors:{pants:'#1b1b2f',tier:['#adb5bd','#4cc9f0','#b06cff','#ffd166','#f72585'],accent:'#f72585',hud:'rgba(8,4,20,.75)',help:'rgba(114,9,183,.92)',bar:['#7209b7','#f72585'],slip:'#e0e7ff',dim:'rgba(5,2,15,.85)',rays:'rgba(247,37,133,.2)',
   page:{bg:'#07040f',card:'#150c2b',line:'#2e1a55',btn:'#22124a',accent:'#f72585',mute:'#c4b5fd'}},
 TX:{
  mm:{sayFull:'လက်မှတ်တွေ ကုန်သွားပြီ! ရှိုး စပါတော့မယ်',title:'Star Arena ဖျော်ဖြေပွဲ',boarded:'ပရိသတ်',help:'💬 Comment = တန်းစီ   🎁 Gift = VIP ဝင်ပေါက်   ❤️ = မီးရောင်',stamp:'ဝင်ခွင့်ရပြီ',
   tiers:['အထွေထွေ','Fast Track','VIP','Backstage','Headliner'],ticket:['လက်ပတ်','Express လက်ပတ်','VIP Lanyard','Backstage Pass',''],
   free:'ပရိသတ်အားလုံး ရွှေရောင် Glowstick ရပြီ!',hugeLine:'Arena ကြီးတစ်ခုလုံး မင်းအတွက်!',showtime:'SHOW TIME! 🎤',showSub:'ပရိသတ် {n} ယောက် Arena ထဲ ရောက်ပြီ',soldout:'SOLD OUT',wave:'ပရိသတ် {n} ယောက် ရှေ့တိုးပြီ!',newRound:'နောက်ရှိုး စပြီ!'},
  en:{sayFull:"Sold out! It's show time!",title:'Star Arena Concert',boarded:'Fans in',help:'💬 Comment = queue   🎁 Gift = VIP entrance   ❤️ = lights',stamp:'ACCESS GRANTED',
   tiers:['General','Fast Track','VIP','Backstage','Headliner'],ticket:['GA wristband','Express wristband','VIP lanyard','Backstage pass',''],
   free:'Gold glowsticks for every fan!',hugeLine:'The whole arena is yours!',showtime:'SHOW TIME! 🎤',showSub:'{n} fans are in the arena',soldout:'SOLD OUT',wave:'{n} fans jumped ahead!',newRound:'Next show starting!'}},
 comments:['I love this song! 😍','VIP please 🙏','Let’s gooo 🔥','hi from Thailand 👋','encore!!'],
 card:[null,{g:['#0077b6','#4cc9f0']},{g:['#3c096c','#9d4edd','#240046']},{g:['#111','#2b2b2b','#000'],ink:'#ffd166',label:'#ffd166',ring:'#ffd166',line:'#ffd166'}],
 cardDeco(a,tier,w,h){const c=a.ctx;c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<6;i++){c.fillRect(-w/2+20+i*14,h/2-30,8,14+((i*7)%10))}if(tier===3){c.strokeStyle='#ffd166';c.setLineDash([6,5]);c.lineWidth=2;a.rr(-w/2+12,-h/2+12,w-24,h-24,12);c.stroke();c.setLineDash([])}a.txt(tier===3?'⭐':'🎵',w/2-40,10,28,'#fff','center',400)},
 seatPos,
 init(a){a.S.th.beam=0},
 drawDesk(a){const c=a.ctx,x=288,y=702;c.fillStyle='#343a40';a.rr(x-30,y-40,14,44,4);c.fill();a.rr(x+16,y-40,14,44,4);c.fill();c.fillStyle='#212529';a.rr(x-30,y-46,60,10,4);c.fill();
  const ok=Math.sin(a.now*4)>0;c.fillStyle=ok?'#06d6a0':'#495057';c.beginPath();c.arc(x,y-41,4,0,7);c.fill();if(ok&&!a.lite)a.glow(x,y-41,12,'rgba(6,214,160,.6)')},
 costume(a,c,body){const x=a.ctx;if(c.tier>=2){x.strokeStyle='#ffd166';x.lineWidth=2;x.beginPath();x.moveTo(-6,-28);x.lineTo(0,-16);x.lineTo(6,-28);x.stroke();x.fillStyle='#fff';a.rr(-4,-18,8,10,2);x.fill();x.lineWidth=1.4;x.strokeStyle=a.OUT;x.stroke()}
  else{x.fillStyle='rgba(255,255,255,.85)';x.beginPath();for(let i=0;i<10;i++){const an=i*Math.PI/5-Math.PI/2,r=i%2?2.6:6;x.lineTo(Math.cos(an)*r,-17+Math.sin(an)*r)}x.fill()}},
 hat(a,c,hx,hy,r){const x=a.ctx,O=a.OUT,col=c.tier?this.colors.tier[c.tier]:NEON[(c.u.id.length*7)%6];x.save();x.lineCap='round';x.strokeStyle=O;x.lineWidth=6;x.beginPath();x.arc(hx,hy,r+1,Math.PI*1.12,Math.PI*1.88);x.stroke();x.strokeStyle='#2b2d42';x.lineWidth=3.5;x.beginPath();x.arc(hx,hy,r+1,Math.PI*1.12,Math.PI*1.88);x.stroke();
  [-1,1].forEach(sd=>{a.rr(hx+sd*(r+1)-4,hy-7,8,14,4);x.fillStyle=col;x.fill();x.lineWidth=2;x.strokeStyle=O;x.stroke()});x.restore()},
 hand(a,x,y,gold,c){stick(a,x,y+4,gold?'#ffd166':NEON[c?(c.u.id.length*7+c.u.name.length)%6:0],c?c.ph*3:0)},
 rain(a,p){a.glow(p.x,p.y,p.r*1.7,'rgba(247,37,133,.45)');a.drawAv(p.u,p.x,p.y,p.r,'#4cc9f0',3)},
 mini(a,p){a.txt('🎵',p.x,p.y,24,'#fff','center',400)},
 drawBg(a){const c=a.ctx,S=a.S,L=a.T(),fin=S.state==='finale';
  const G=g3(a,'arena');if(G){G.render(a.now,{finale:fin,boost:S.boost});c.drawImage(G.canvas,0,0,540,960);
   const p0=G.project(-3.1,6.1,-8.88),p1=G.project(3.1,2.7,-8.88),sx=p0.x,sy=p0.y,sw=p1.x-p0.x,sh=p1.y-p0.y;
   if(fin){c.fillStyle=NEON[Math.floor(a.now*8)%6];c.fillRect(sx,sy,sw,sh);a.txt(L.soldout,sx+sw/2,sy+sh/2,a.fitSize(L.soldout,44,sw-20),'#fff','center',700,6)}
   else if(S.emblem){c.fillStyle='rgba(20,5,40,.85)';c.fillRect(sx,sy,sw,sh);a.drawAv(S.emblem,sx+sw/2,sy+sh/2-8,Math.min(52,sh*.34),'#ffd166',4);a.txt(a.short(S.emblem.name,14),sx+sw/2,sy+sh-14,16,'#fff','center',700,4)}
   else a.txt('★ STAR ARENA ★',sx+sw/2,sy+28,20,'#fff','center',700,4);
   const st=G.project(0,1.2,-5.4);if(!(this.drawSinger&&this.drawSinger(a,st.x,st.y))){const px=st.x,py=st.y,b=Math.abs(Math.sin(a.now*(fin?8:4)))*6;c.fillStyle='#f72585';a.rr(px-14,py-30-b,28,30,8);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(px,py-44-b,12,0,7);c.fill();c.fillStyle='#ffd166';c.beginPath();c.arc(px,py-52-b,12,Math.PI,0);c.fill()}
   const fade=c.createLinearGradient(0,610,0,660);fade.addColorStop(0,'rgba(12,8,32,0)');fade.addColorStop(1,'rgba(12,8,32,.94)');c.fillStyle=fade;c.fillRect(0,610,540,50);c.fillStyle='rgba(12,8,32,.94)';c.fillRect(0,660,540,300);
   a.queuePath('rgba(196,181,253,.12)');a.vipLane('#3c096c','#7209b7','#ffd166','VIP');return}
  const g=c.createLinearGradient(0,0,0,660);g.addColorStop(0,'#05020f');g.addColorStop(1,'#1a0b3b');c.fillStyle=g;c.fillRect(0,0,540,660);
  c.fillStyle='#2b2d42';c.fillRect(20,112,500,8);c.strokeStyle='#495057';c.lineWidth=1.5;c.beginPath();for(let x=20;x<520;x+=12){c.moveTo(x,112);c.lineTo(x+6,120);c.lineTo(x+12,112)}c.stroke();for(let i=0;i<6;i++){const x=50+i*88;c.fillStyle='#495057';a.rr(x-8,118,16,12,3);c.fill()}
  if(!a.lite)for(let i=0;i<6;i++){const x=50+i*88,an=Math.sin(a.now*(.8+i*.13)+i)*.5+(fin?Math.sin(a.now*6+i):0)*.3;c.save();c.translate(x,128);c.rotate(an);const gr=c.createLinearGradient(0,0,0,300);gr.addColorStop(0,NEON[i]+'88');gr.addColorStop(1,NEON[i]+'00');c.fillStyle=gr;c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(50,300);c.lineTo(-50,300);c.fill();c.restore()}
  [[42,190],[440,190]].forEach(([x,y])=>{c.fillStyle='#111';a.rr(x,y,58,190,6);c.fill();for(let k=0;k<3;k++){c.fillStyle='#2b2b2b';c.beginPath();c.arc(x+29,y+34+k*60,20+(k===1?Math.abs(Math.sin(a.now*8))*3:0),0,7);c.fill()}});
  const sx=130,sy=140,sw=280,sh=150;c.fillStyle='#000';a.rr(sx-8,sy-8,sw+16,sh+16,10);c.fill();
  const sg=c.createLinearGradient(sx,sy,sx+sw,sy+sh);sg.addColorStop(0,'#3a0ca3');sg.addColorStop(1,'#f72585');c.fillStyle=sg;c.fillRect(sx,sy,sw,sh);
  if(fin){c.fillStyle=NEON[Math.floor(a.now*8)%6];c.fillRect(sx,sy,sw,sh);a.txt(L.soldout,270,sy+sh/2,a.fitSize(L.soldout,44,250),'#fff','center',700,6)}
  else if(S.emblem){a.drawAv(S.emblem,270,sy+sh/2-8,52,'#ffd166',4);a.txt(a.short(S.emblem.name,14),270,sy+sh-14,16,'#fff','center',700,4)}
  else{for(let i=0;i<14;i++){const hgt=20+Math.abs(Math.sin(a.now*4+i*.7))*70*(1+S.boost*.3);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(sx+12+i*19,sy+sh-10-hgt,12,hgt)}a.txt('★ STAR ARENA ★',270,sy+30,20,'#fff','center',700,4)}
  c.fillStyle='#16112e';c.fillRect(0,300,540,90);c.fillStyle='#22194a';c.fillRect(0,300,540,8);
  for(let i=0;i<27;i++){const on=(Math.floor(a.now*6)+i)%4!==0;c.fillStyle=on?NEON[i%6]:'#333';c.beginPath();c.arc(10+i*20,384,3,0,7);c.fill()}
  const px=270,py=360,b=Math.abs(Math.sin(a.now*(fin?8:4)))*6;c.fillStyle='#f72585';a.rr(px-14,py-30-b,28,30,8);c.fill();c.fillStyle='#e0b089';c.beginPath();c.arc(px,py-44-b,12,0,7);c.fill();c.fillStyle='#ffd166';c.beginPath();c.arc(px,py-52-b,12,Math.PI,0);c.fill();
  c.strokeStyle='#ccc';c.lineWidth=3;c.beginPath();c.moveTo(px+12,py-24-b);c.lineTo(px+18,py-42-b);c.stroke();c.fillStyle='#555';c.beginPath();c.arc(px+18,py-44-b,4,0,7);c.fill();
  if(!a.lite&&Math.random()<.3)a.P.push({k:'spark',x:a.rnd(20,520),y:a.rnd(120,300),vx:0,vy:a.rnd(-10,10),l:.6,c:a.pick(NEON)});
  c.fillStyle='#120c26';c.fillRect(0,390,540,260);
  if(!a.lite){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const ox=i<2?30:510,an=Math.sin(a.now*(1.1+i*.3)+i)*.6+(i<2?.5:-.5)+Math.PI/2;c.strokeStyle=['rgba(80,255,120,.35)','rgba(76,201,240,.35)','rgba(247,37,133,.35)','rgba(255,209,102,.3)'][i];c.lineWidth=2;c.beginPath();c.moveTo(ox,300);c.lineTo(ox+Math.cos(an)*700,300+Math.sin(an)*700);c.stroke()}
   for(let k=0;k<3;k++){const hz=c.createLinearGradient(0,330+k*60,0,400+k*60);hz.addColorStop(0,'rgba(180,140,255,0)');hz.addColorStop(.5,`rgba(180,140,255,${.05+.03*Math.sin(a.now+k)})`);hz.addColorStop(1,'rgba(180,140,255,0)');c.fillStyle=hz;c.fillRect(0,330+k*60,540,70)}c.restore()}c.strokeStyle='#adb5bd';c.lineWidth=2;for(let x=0;x<540;x+=14){c.beginPath();c.moveTo(x,394);c.lineTo(x,412);c.stroke()}c.fillStyle='#adb5bd';c.fillRect(0,394,540,3);
  c.fillStyle='#0c0820';c.fillRect(0,650,540,310);a.queuePath('rgba(196,181,253,.12)');a.vipLane('#3c096c','#7209b7','#ffd166','VIP');
 },
 drawDest(a){const c=a.ctx,S=a.S,TC=this.colors.tier,fin=S.state==='finale';
  [...S.seated].sort((x,y)=>seatPos(x.seat)[1]-seatPos(y.seat)[1]).forEach(s=>{const p=seatPos(s.seat),pop=Math.min(1,s.t*4),j=fin?-Math.abs(Math.sin(a.now*9+s.seat))*12:-Math.abs(Math.sin(a.now*3+s.seat))*3;
   c.fillStyle=s.tier?TC[s.tier]:'#4361ee';a.rr(p[0]-10,p[1]-8+j,20,18,6);c.fill();stick(a,p[0]+12,p[1]-12+j,s.gold||s.tier>=3?'#ffd166':NEON[s.seat%6],s.seat);
   a.drawAv(s.u,p[0],p[1]-18+j,12*pop,s.tier?TC[s.tier]:'#fff',s.tier?2.5:1.5);if(S.crowns.has(s.u.id))a.crown(p[0],p[1]-36+j,0.79)})},
 hugeArt(a,f,t){const c=a.ctx,e=1-Math.pow(1-Math.min(1,t/1.2),3),s=.3+.7*e;
  for(let i=0;i<2;i++){const x=i?470:70;for(let k=0;k<6;k++){const h=(t*400+k*60)%360;a.glow(x+Math.sin(a.now*20+k)*6,700-h,26,'rgba(255,140,40,.7)')}}
  c.save();c.translate(270,410);c.scale(s,s);c.fillStyle='#000';a.rr(-190,-150,380,290,16);c.fill();const g=c.createLinearGradient(-180,-140,180,130);g.addColorStop(0,'#3a0ca3');g.addColorStop(1,'#f72585');c.fillStyle=g;a.rr(-178,-138,356,266,10);c.fill();
  a.drawAv(f.u,0,-10,100,'#ffd166',6);c.restore()},
 finaleDur:7,
 finaleStart(a){a.sfx.boom();a.S.banner={big:a.T().showtime,sub:a.fmt(a.T().showSub,{n:a.S.finaleN}),t:0,dur:4.5,col:'#ffd166'}},
 finaleUpdate(a,dt){if(Math.random()<dt*4)a.burst(a.rnd(60,480),a.rnd(140,380),60,['#f72585','#4cc9f0','#ffd166','#b8f35e','#fff'])},
 finale(a,t){const c=a.ctx;if(Math.floor(t*10)%3===0){c.save();c.globalAlpha=.12;c.fillStyle='#fff';c.fillRect(0,0,540,960);c.restore()}}
});
})();
