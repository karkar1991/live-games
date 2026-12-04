/* LIVE Game engine — shared queue / VIP / gift / ticket / finale logic.
   Each game is a theme registered with LiveGame.register({...}). */
(function(){
const W=540,H=960;
const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),stage=document.getElementById('stage');
const FONT='Fredoka,"Noto Sans Myanmar",sans-serif',F=(w,s)=>`${w} ${s}px ${FONT}`;
const COMMON={
 mm:{sayWelcome:'{name} ရေ ကြိုဆိုပါတယ်',sayFollow:'{name} ရေ Follow လုပ်ပေးလို့ ကျေးဇူးပါ',sayGift:['','{name} ရေ {gift} အတွက် ကျေးဇူးပါနော်','{name} ရေ ကျေးဇူးပါ၊ VIP လမ်းကနေ ကြွပါ','ဝိုး! {name} ရေ {gift} ပို့ပေးလို့ ကျေးဇူးအများကြီး တင်ပါတယ်','အံ့သြစရာပဲ! {name} က {gift} ပို့ပေးလိုက်ပြီ! ကျေးဇူးအများကြီး တင်ပါတယ်'],sayFull:'ခုံတွေ ပြည့်သွားပါပြီ!',sayComment:'{name} က {text} တဲ့',round:'ပွဲ',waiting:'ယောက် စောင့်',seat:'ခုံ',sent:'ပို့လိုက်တယ်',collector:'Collector',top:'🏆 ထိပ်တန်း',wave:'တန်းစီသူ {n} ယောက် ရှေ့တိုးပြီ!',newRound:'ပွဲသစ် စပြီ!'},
 en:{sayWelcome:'Welcome, {name}!',sayFollow:'Thanks for the follow, {name}!',sayGift:['','Thank you {name} for the {gift}!','Thanks {name}! Please take the VIP lane.','Wow! Thank you so much {name} for the {gift}!','Incredible! {name} just sent {gift}! Thank you so much!'],sayFull:'All seats are full!',sayComment:'{name} says {text}',round:'Round',waiting:'waiting',seat:'Seat',sent:'sent',collector:'Collector',top:'🏆 Top fans',wave:'{n} people jumped ahead!',newRound:'New round!'}
};
const NAMES=['MgMg','Su Su','Ko Aung','Thiri','Zaw Zaw','Nilar','Kyaw Gyi','May Thu','Jessi','Tom','Aye Aye','Hlaing','Lucky7','Phyo','Moe Moe','Bo Bo','Sandy','Nay Lin','Linn','Emma','Hnin Si','Wai Yan','Chit Su','Leo','Mia','Jay'];
const GIFTS=[{n:'Rose',e:'🌹',c:1},{n:'Doughnut',e:'🍩',c:30},{n:'Fireworks',e:'🎆',c:199},{n:'Lion',e:'🦁',c:1000},{n:'GG',e:'🎉',c:1},{n:'Finger Heart',e:'🫰',c:5},{n:'Hand Hearts',e:'💖',c:100},{n:'Corgi',e:'🐶',c:299}];
const OUTFIT=['#5ec2b7','#f28482','#84a59d','#f6bd60','#90be6d','#8ecae6','#cdb4db','#f4a261'];
const QP=[[244,716],[52,716],[52,804],[488,804],[488,888],[52,888]];
const QMAX=24;
const TH={},ORDER=[];let th=null;
let cfg={game:'',lang:'mm',seats:30,admitEvery:4,lite:false,sound:false,music:40,voice:true,voiceGender:'female',readComments:false};
let inControl=false;try{inControl=window.top!==window.self&&/control/.test(window.top.location.pathname)}catch(e){}
let serverMode=false,auto=null,ac=null,now=0,last=performance.now(),acc=0;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const MMD='၀၁၂၃၄၅၆၇၈၉';
const T=()=>Object.assign({},COMMON[cfg.lang],th.TX[cfg.lang]);
const num=n=>cfg.lang==='mm'?String(n).replace(/[0-9]/g,d=>MMD[d]):String(n);
const fmt=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>num(o[k]));
const short=(s,n)=>(s=String(s||''),s.length>n?s.slice(0,n-1)+'…':s);
const SEATS=()=>Math.max(4,Math.min(th.maxSeats||100,cfg.seats||30));
const laneY=()=>th.laneY||664;
const desk=()=>th.desk||[288,702];

/* ---------- avatars ---------- */
const AV=new Map();
function hue(n){let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;return h}
function avatar(u){const key=u.id;if(AV.has(key))return AV.get(key);
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
  g.fillStyle=`hsl(${hue(u.name)} 65% 55%)`;g.beginPath();g.arc(48,48,48,0,7);g.fill();
  g.fillStyle='#fff';g.font=F(700,46);g.textAlign='center';g.textBaseline='middle';g.fillText((u.name.trim()[0]||'?').toUpperCase(),48,52);
  if(u.pic){const im=new Image();im.referrerPolicy='no-referrer';im.onload=()=>{g.save();g.beginPath();g.arc(48,48,48,0,7);g.clip();g.drawImage(im,0,0,96,96);g.restore()};im.src=u.pic}
  AV.set(key,c);return c}
function drawAv(u,x,y,r,ring,rw){if(!u||r<1)return;ctx.drawImage(avatar(u),x-r,y-r,r*2,r*2);if(ring){ctx.lineWidth=rw||3;ctx.strokeStyle=ring;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()}}

/* ---------- drawing helpers ---------- */
const OUT='#1d1b2e';
const easeBack=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
function crown(x,y,sc=1){ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(-10.5,-6);ctx.lineTo(-5,-1);ctx.lineTo(0,-9);ctx.lineTo(5,-1);ctx.lineTo(10.5,-6);ctx.lineTo(9,5);ctx.closePath();ctx.fillStyle='#ffc93c';ctx.fill();ctx.lineWidth=2;ctx.lineJoin='round';ctx.strokeStyle=OUT;ctx.stroke();ctx.fillStyle='#ff4d6d';ctx.beginPath();ctx.arc(0,1.5,2,0,7);ctx.fill();ctx.restore()}
function heart(x,y,sc,col){ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.beginPath();ctx.moveTo(0,5);ctx.bezierCurveTo(-11,-3,-7,-12,0,-5);ctx.bezierCurveTo(7,-12,11,-3,0,5);ctx.fillStyle=col||'#ff4d6d';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=OUT;ctx.stroke();ctx.restore()}
function pill(x,y,w,h,fill,stroke,lw){rr(x,y,w,h,h/2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=lw||2;ctx.strokeStyle=stroke;ctx.stroke()}}
function nameTag(s,x,y){ctx.font=F(600,10);const w=ctx.measureText(s).width+12;pill(x-w/2,y-7,w,14,'rgba(18,12,36,.78)');txt(s,x,y+.5,10,'#fff','center',600)}
function arm(sx,sy,a,body){ctx.save();ctx.translate(sx,sy);ctx.rotate(a);ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=6.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,9);ctx.stroke();ctx.strokeStyle=body;ctx.lineWidth=3.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,9);ctx.stroke();ctx.fillStyle='#f1c27d';ctx.beginPath();ctx.arc(0,10.5,2.8,0,7);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=OUT;ctx.stroke();ctx.restore();return[sx+Math.sin(-a)*10.5,sy+Math.cos(a)*10.5]}

function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function txt(s,x,y,size,col,align='center',w=700,stroke){ctx.font=F(w,size);ctx.textAlign=align;ctx.textBaseline='middle';if(stroke){ctx.lineJoin='round';ctx.lineWidth=stroke;ctx.strokeStyle='rgba(15,8,20,.9)';ctx.strokeText(s,x,y)}ctx.fillStyle=col;ctx.fillText(s,x,y)}
function fitSize(s,size,maxW){ctx.font=F(700,size);const w=ctx.measureText(s).width;return w>maxW?Math.max(12,Math.floor(size*maxW/w)):size}
function glow(x,y,r,col){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function rays(x,y,n,len,w,col,speed){ctx.save();ctx.translate(x,y);ctx.rotate(now*(speed||.4));ctx.fillStyle=col;for(let i=0;i<n;i++){ctx.rotate(Math.PI*2/n);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,-len);ctx.lineTo(-w,-len);ctx.fill()}ctx.restore()}
function queuePath(col){ctx.strokeStyle=col||'rgba(222,190,140,.2)';ctx.lineWidth=34;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();QP.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]+2):ctx.moveTo(p[0],p[1]+2));ctx.stroke()}
function vipLane(a,b,gold,label){const y=laneY()-14;for(let x=0;x<300;x+=20){ctx.fillStyle=(x/20)%2?a:b;ctx.fillRect(x,y,20,26)}ctx.fillStyle=gold||'#ffc93c';ctx.fillRect(0,y-2,300,3);ctx.fillRect(0,y+25,300,3);
  for(let x=24;x<=290;x+=48){ctx.fillRect(x-2,y+28,4,16);ctx.beginPath();ctx.arc(x,y+27,4,0,7);ctx.fill()}txt(label||'VIP',20,y-10,13,gold||'#ffc93c','left',700,3)}

/* ---------- state ---------- */
const S={};const P=[];
function reset(full=true){
  AQ.length=0;
  Object.assign(S,{round:1,boarded:0,reserved:0,queue:[],walkers:[],inRound:new Set(),boardedSet:new Set(),seated:[],taken:new Set(),timer:cfg.admitEvery,state:'play',lt:0,
    fx:[],cur:null,toasts:[],caption:null,welcomed:new Set(),combo:0,lastGift:-99,emblem:null,goldAll:false,banner:null,skyName:null,vipHold:[],flash:0,wave:null,shake:0,boost:0,th:{}});
  if(full){S.coins=new Map();S.stamps=new Map();S.users=new Map();S.crowns=new Set()}
  P.length=0;th&&th.init&&th.init(api);
}
function qpos(i){let d=i*44;for(let k=0;k<QP.length-1;k++){const a=QP[k],b=QP[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=L){const t=d/L;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}d-=L}return QP[QP.length-1]}
function takeSeat(){for(let k=0;k<SEATS();k++)if(!S.taken.has(k)){S.taken.add(k);return k}return S.taken.size}
function defPath(start,k){const p=th.seatPos(k);return[...start,[p[0],laneY()],[p[0],p[1]]]}
function pathFree(k){return th.pathFree?th.pathFree(k,api):defPath([[244,716],[300,690]],k)}
function pathVip(k){return th.pathVip?th.pathVip(k,api):defPath([[-30,laneY()],[300,laneY()]],k)}

/* ---------- sound + voice ---------- */
function tone(f,d,type='sine',v=.12,slide=0,delay=0){if(!cfg.sound||!ac)return;const t0=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+d)}
const sfx={pop:()=>tone(660,.08,'sine',.08,200),stamp:()=>{tone(90,.18,'square',.2,-40);tone(180,.1,'triangle',.12)},fan:t=>[523,659,784,1046,1318,1568].slice(0,2+t).forEach((f,i)=>tone(f,.2,'triangle',.12,0,i*.09)),
  chime:()=>tone(1320,.3,'sine',.07,-200),whoosh:()=>tone(200,1.6,'sawtooth',.06,900),boom:()=>tone(120,.5,'triangle',.25,-80),shutter:()=>{tone(900,.05,'square',.15);tone(500,.08,'square',.12,0,.06)},clink:()=>{tone(2200,.15,'sine',.06);tone(2900,.12,'sine',.04,0,.05)}};
function say(t){if(!cfg.voice||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t);const lg=cfg.lang==='mm'?'my':'en';const v=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lg));if(v)u.voice=v;u.lang=cfg.lang==='mm'?'my-MM':'en-US';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}


/* ---------- background music (WebAudio sequencer, copyright-free) ---------- */
const SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]},PENTA={major:[0,2,4,7,9],minor:[0,3,5,7,10]};
const mus={gain:null,next:0,step:0,bar:0,beats:0,noise:null,mp3:null,lead:4,boost:0,bars:[],forceDrop:false,list:null,idx:0};
function beat(){const bpm=(th&&th.music&&th.music.bpm)||120;if(ac&&!mus.mp3&&ac.state==='running'&&mus.bars.length&&musicVol()>0){const ct=ac.currentTime;let b=null;for(const x of mus.bars)if(x[0]<=ct)b=x;if(b)return b[1]+(ct-b[0])*bpm/60}return now*bpm/60}
function section(){if(!th||!th.music||!th.music.sections)return'drop';return msection(Math.floor(beat()/4))}
function musicInit(){if(!ac||mus.gain)return;mus.gain=ac.createGain();mus.gain.gain.value=0;mus.gain.connect(ac.destination);
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;mus.noise=b}
function musicVol(){return cfg.sound&&!inControl&&cfg.music>0?cfg.music/100*.55*(1+mus.boost*.5)*(speaking?.45:1):0}
function mnote(m,t,d,type,vol){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(mus.gain);o.start(t);o.stop(t+d+.05)}
function mdrum(k,t){if(k==='kick'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(mus.gain);o.start(t);o.stop(t+.25);return}
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=mus.noise;const hat=k==='hat';f.type=hat?'highpass':'bandpass';f.frequency.value=hat?7000:(k==='clap'?1400:1900);
  const len=hat?.035:.13;g.gain.setValueAtTime(hat?.12:.32,t);g.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(f).connect(g).connect(mus.gain);n.start(t);n.stop(t+len+.02)}
function mcrash(t,len){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=mus.noise;n.loop=true;f.type='highpass';f.frequency.value=5000;g.gain.setValueAtTime(.28,t);g.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(f).connect(g).connect(mus.gain);n.start(t);n.stop(t+len+.05)}
function mriser(t,len){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=mus.noise;n.loop=true;f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(9000,t+len);g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.2,t+len);g.gain.linearRampToValueAtTime(0,t+len+.02);n.connect(f).connect(g).connect(mus.gain);n.start(t);n.stop(t+len+.05)}
function msection(bar){const m=th&&th.music;if(!m||!m.sections)return'drop';const b=bar%16;return b<8?'drop':b<12?'groove':b<15?'break':'build'}
function mstep(st,t,spb){const m=th.music;if(st===0){if(mus.forceDrop){mus.bar=Math.ceil(mus.bar/16)*16;mus.forceDrop=false}mus.bars.push([t,mus.beats]);if(mus.bars.length>4)mus.bars.shift();mus.beats+=(m.steps||16)/4}
  // theme-written patterns: music.custom(ctx) plays its own notes each 16th step (steps:12 = 3/4 time)
  if(m.custom){const sc=SCALES[m.mode||'major'],chord=(deg,oct)=>[0,2,4].map(i=>m.key+(oct||0)*12+sc[(deg+i)%7]+12*Math.floor((deg+i)/7));
    m.custom({st,t,spb,bar:mus.bar,boost:mus.boost,key:m.key,scale:sc,penta:PENTA[m.mode==='minor'?'minor':'major'],chord,deg:m.prog?m.prog[mus.bar%m.prog.length]:0,
      note:(n,d,type,vol,dt)=>mnote(n,t+(dt||0),d,type||'triangle',vol==null?.08:vol),drum:(k,dt)=>mdrum(k,t+(dt||0)),crash:len=>mcrash(t,len||1.2)});return}
  if(m.sections){const sec=msection(mus.bar);if(st===0&&mus.bar%16===0)mcrash(t,1.6);if(sec==='break'&&st===0&&mus.bar%16===14)mriser(t,spb*32);
    if(sec==='build'){if(st>=8||st%2===0)mdrum('snare',t);if(st===0)mnote(m.key-12,t,spb*16,'sawtooth',.05)}
    if(sec==='break'||sec==='build'){const sc0=SCALES[m.mode||'major'],dg=m.prog[mus.bar%m.prog.length],ch0=[0,2,4].map(i=>m.key+sc0[(dg+i)%7]+12*Math.floor((dg+i)/7));if(st===0&&sec==='break')ch0.forEach(n=>mnote(n,t,spb*15,'triangle',.05));if(st%2===0)mnote(ch0[(st/2)%3]+12,t,spb*1.5,'square',.04);return}}
  const sc=SCALES[m.mode||'major'],deg=m.prog[mus.bar%m.prog.length];
  const ch=[0,2,4].map(i=>m.key+sc[(deg+i)%7]+12*Math.floor((deg+i)/7)),D=m.drums||'soft';
  if(D!=='none'){if(D==='edm'?st%4===0:(st===0||st===8||(D==='groove'&&(st===6||st===10))))mdrum('kick',t);if(st===4||st===12)mdrum(D==='edm'?'clap':'snare',t);if(D==='edm'?st%4===2:st%2===0)mdrum('hat',t);if(mus.boost>.35&&st%2===1)mdrum('hat',t)}
  if(st===0||st===8||(m.bassBusy&&st%4===2))mnote(ch[0]-24,t,spb*3,m.bass||'triangle',.32);
  if(m.arp&&st%2===0)mnote(ch[(st/2)%3]+(st>=8?12:0),t,spb*1.6,m.arp,.07);
  if(m.pad&&st===0)ch.forEach(n=>mnote(n,t,spb*15,m.pad,.035));
  if(m.offbass&&st%4===2)mnote(ch[0]-12,t,spb*1.6,'sawtooth',.13);if(m.stab&&msection(mus.bar)==='drop'&&(st===3||st===10))ch.forEach(n=>mnote(n+12,t,spb*1.2,'square',.035));
  if(m.lead&&st%2===0&&Math.random()<(m.density||.45)+mus.boost*.2){const pn=PENTA[m.mode==='minor'?'minor':'major'];mus.lead=clamp(mus.lead+pick([-2,-1,-1,0,1,1,2]),0,9);mnote(m.key+12+pn[mus.lead%5]+12*Math.floor(mus.lead/5),t,spb*(Math.random()<.3?4:2),m.lead,.09)}}
function musicTick(dt){mus.boost=Math.max(S.state==='finale'?1:0,mus.boost-dt*.12);if(!ac||!th)return;musicInit();const v=musicVol();
  if(mus.mp3){mus.mp3.volume=Math.min(1,v*1.6);if(v>0&&mus.mp3.paused)mus.mp3.play().catch(()=>{});if(v===0&&!mus.mp3.paused)mus.mp3.pause();mus.gain.gain.setTargetAtTime(0,ac.currentTime,.2);return}
  mus.gain.gain.setTargetAtTime(v,ac.currentTime,.25);if(v===0||!th.music||ac.state!=='running')return;
  const swing=th.music.swing?.12:0,spb=60/th.music.bpm/4;if(mus.step>=(th.music.steps||16)){mus.step=0;mus.bar++}if(mus.next<ac.currentTime)mus.next=ac.currentTime+.05;
  while(mus.next<ac.currentTime+.18){mstep(mus.step,mus.next,spb);mus.next+=spb*(1+(mus.step%2?-swing:swing));mus.step=(mus.step+1)%(th.music.steps||16);if(!mus.step)mus.bar++}}
function musicFor(id){if(mus.mp3){mus.mp3.pause();mus.mp3=null}mus.bar=0;mus.step=0;mus.bars=[];mus.beats=0;const a=new Audio();a.loop=true;a.oncanplaythrough=()=>{if(th&&th.id===id&&!mus.mp3)mus.mp3=a};a.src='assets/'+id+'/bgm.mp3';
  if(th&&th.playlist){const found=[];let left=th.playlist;for(let i=1;i<=th.playlist;i++){const src='assets/'+id+'/bgm'+i+'.mp3';fetch(src,{method:'HEAD'}).then(r=>{if(r.ok)found.push([i,src])}).catch(()=>{}).finally(()=>{if(--left||!found.length||!th||th.id!==id)return;found.sort((x,y)=>x[0]-y[0]);const list=found.map(f=>f[1]);let k=0;const p=new Audio(list[0]);p.loop=list.length===1;p.onended=()=>{k=(k+1)%list.length;p.src=list[k];p.play().catch(()=>{})};if(mus.mp3&&mus.mp3!==p)mus.mp3.pause();mus.mp3=p})}}}

/* ---------- announcer voice + captions ---------- */
const AQ=[];let speaking=false,lastWelcome=-99,lastComment=-99;
const BAD=['fuck','shit','bitch','asshole','dick','pussy','cunt','nigg','porn','slut','whore','လီး','စောက်','မအေလိုး','အမေလိုး','ဖာသည်','ဖင်','စပတ်','ငလိုး','လိုးမ','ခွေးမ','ခွေးကောင်','ကိုမေကိုလိုး','ငါလိုး','မင်းအမေ'];
const clean=s=>String(s||'').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,'').replace(/[_@#*~|<>\[\]{}]/g,' ').replace(/\s+/g,' ').trim();
const say2=(tpl,o)=>tpl.replace(/\{(\w+)\}/g,(_,k)=>clean(o[k]).slice(0,k==='text'?60:24)||'');
function announce(text,pri){if(!cfg.voice||!cfg.sound||inControl||!text)return;AQ.push({text,pri});AQ.sort((a,b)=>b.pri-a.pri);if(AQ.length>4)AQ.length=4;pump()}
function pump(){if(speaking||!AQ.length)return;const it=AQ.shift();speaking=true;S.caption={text:it.text,t:0};let fin=false;
  const done=()=>{if(fin)return;fin=true;speaking=false;setTimeout(pump,250)};setTimeout(done,14000);
  if(serverMode){const a=new Audio('/api/tts?'+new URLSearchParams({text:it.text,lang:cfg.lang,g:cfg.voiceGender}));a.onended=done;a.onerror=()=>browserSay(it.text,done);a.play().catch(()=>browserSay(it.text,done))}else browserSay(it.text,done)}
function browserSay(t,done){try{const lg=cfg.lang==='mm'?'my':'en',v=window.speechSynthesis&&speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lg));
  if(!v){setTimeout(done,2400);return}const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=1.05;u.onend=done;u.onerror=done;speechSynthesis.speak(u)}catch(e){setTimeout(done,2400)}}
function sayWelcome(u){if(now-lastWelcome<5||AQ.length>1||S.welcomed.has(u.id))return;S.welcomed.add(u.id);lastWelcome=now;announce(say2(T().sayWelcome,{name:u.name}),1)}
function sayComment(u,text){if(!cfg.readComments||now-lastComment<4||AQ.length>1)return;const low=String(text).toLowerCase();if(/https?:|www\./.test(low)||BAD.some(w=>low.includes(w)))return;const t=clean(text);if(t.length<2)return;lastComment=now;announce(say2(T().sayComment,{name:u.name,text:t}),0)}

/* ---------- viewers ---------- */
function U(u){if(!u||!u.id)u={id:String(u&&u.name||'guest'),name:String(u&&u.name||'guest')};const k=String(u.id);const o=S.users.get(k)||{id:k,name:u.name||k,pic:u.pic||''};if(u.pic&&!o.pic){o.pic=u.pic;AV.delete(k)}if(u.picBig)o.picBig=u.picBig;o.name=u.name||o.name;S.users.set(k,o);return o}
const tierOf=v=>v<10?1:v<100?2:v<1000?3:4;
function mkChar(u,o={}){return{u,x:o.x||0,y:o.y||0,tx:0,ty:0,col:pick(OUTFIT),tier:o.tier||0,path:null,pi:0,speed:o.speed||120,bubble:null,react:null,hop:0,gold:false,carried:!!o.carried,ph:Math.random()*6,onArrive:null,walk:0}}
function toast(u,seat){S.toasts.push({u,seat,t:0});if(S.toasts.length>3)S.toasts.shift()}
function join(raw,silent){if(th.custom)return th.on(api,'join',U(raw),{silent});const u=U(raw);if(S.inRound.has(u.id))return null;S.inRound.add(u.id);if(S.queue.length>=QMAX*4)return null;
  const c=mkChar(u);const p=qpos(S.queue.length);c.x=p[0]-40;c.y=p[1];S.queue.push(c);if(!silent){sfx.pop();sayWelcome(u)}return c}
function findChar(id){return S.queue.find(c=>c.u.id===id)||S.walkers.find(c=>c.u.id===id)}
function comment(raw,text){if(th.custom){const u=U(raw);th.on(api,'comment',u,{text:String(text||'')});sayComment(u,text);return}const u=U(raw);let c=findChar(u.id);if(!c&&!S.inRound.has(u.id))c=join(raw);if(c)c.bubble={t:0,txt:short(String(text),16)};sayComment(u,text)}
function like(raw,count){if(th.custom){S.boost=Math.min(3,S.boost+.25+count*.01);return th.on(api,'like',U(raw),{count})}S.boost=Math.min(3,S.boost+.25+count*.01);S.timer-=Math.min(1,count*.02);const u=U(raw);const c=findChar(u.id);if(c)c.react={e:'❤️',t:0};
  const hp=th.heartAt||[360,540];if(!cfg.lite)for(let i=0;i<Math.min(6,count);i++)P.push({k:'heart',c:pick(['#ff4d6d','#ff85a1','#ffd166']),x:hp[0]+rnd(-50,50),y:hp[1]+rnd(-10,10),vx:rnd(-20,20),vy:rnd(-80,-40),l:1.4})}
function follow(raw){if(th.custom){const u=U(raw);th.on(api,'follow',u,{});announce(say2(T().sayFollow,{name:u.name}),2);return}const u=U(raw),c=findChar(u.id)||join(raw);if(c){c.gold=true;c.react={e:'⭐',t:0}}announce(say2(T().sayFollow,{name:u.name}),2)}
function share(raw){if(th.custom)return th.on(api,'share',U(raw),{});const u=U(raw);P.push({k:'mini',x:rnd(40,200),y:laneY()-10,vx:rnd(-8,8),vy:-45,l:9,u})}
function gift(raw,name,coins,repeat=1,emoji='🎁'){
  const u=U(raw),v=(coins||1)*(repeat||1),tier=v<10?1:v<100?2:v<1000?3:4;
  S.coins.set(u.id,(S.coins.get(u.id)||0)+v);S.stamps.set(u.id,(S.stamps.get(u.id)||0)+1);if(tier===4)S.crowns.add(u.id);
  S.combo=now-S.lastGift<10?S.combo+1:1;S.lastGift=now;mus.boost=Math.min(1,mus.boost+tier*.22);
  if(th.custom)return th.on(api,'gift',u,{name,coins:coins||1,repeat:repeat||1,emoji,v,tier,combo:S.combo});announce(say2(T().sayGift[tier],{name:u.name,gift:name}),4+tier);
  const qi=S.queue.findIndex(c=>c.u.id===u.id),walking=S.walkers.find(c=>c.u.id===u.id),sitting=S.seated.find(s=>s.u.id===u.id);let seat=null;
  if(walking)walking.tier=Math.max(walking.tier,tier);else if(sitting)sitting.tier=Math.max(sitting.tier,tier);
  else{if(qi>=0)S.queue.splice(qi,1);S.inRound.add(u.id);if(S.state==='play'&&S.boarded+S.reserved<SEATS())seat=spawnVip(u,tier)+1;else S.vipHold.push([u,tier])}
  S.fx.push({k:tier===4?'huge':'card',u,tier,seat,combo:S.combo,stamps:S.stamps.get(u.id),label:`${emoji} ${name}${repeat>1?' ×'+repeat:''}`,t:0,dur:[0,1.8,2.6,3.2,6][tier]});
}
function spawnVip(u,tier){const k=takeSeat();const p=pathVip(k);const c=mkChar(u,{x:p[0][0],y:p[0][1],tier,speed:tier>=2?210:240,carried:tier>=2});c.seat=k;c.path=p;c.pi=1;c.onArrive=board;S.walkers.push(c);S.reserved++;return k}
function admitFree(n,fast){for(let i=0;i<n;i++){if(!S.queue.length||S.boarded+S.reserved>=SEATS())return i;const c=S.queue.shift();const k=takeSeat();c.seat=k;c.path=pathFree(k);c.pi=0;c.speed=fast?260:150;c.fast=fast;c.onArrive=board;S.walkers.push(c);S.reserved++;toast(c.u,k+1);th.onAdmit&&th.onAdmit(api)}return n}
function board(c){S.reserved=Math.max(0,S.reserved-1);S.boarded++;S.pulse=1;S.boardedSet.add(c.u.id);S.seated.push({u:c.u,tier:c.tier,seat:c.seat,gold:c.gold,t:0});(th.boardSfx?sfx[th.boardSfx]:sfx.chime)();if(S.boarded>=SEATS()&&S.state==='play')startFinale()}
function startFinale(){announce(T().sayFull,9);S.state='finale';S.lt=0;S.finaleN=S.boarded;S.finalePeople=S.seated.slice();th.finaleStart&&th.finaleStart(api)}
function endFinale(){
  const hold=S.walkers.map(c=>[c.u,c.tier]);S.walkers=[];
  S.round++;S.boarded=0;S.reserved=0;S.seated=[];S.taken=new Set();S.boardedSet=new Set();S.emblem=null;S.goldAll=false;
  S.inRound=new Set(S.queue.map(c=>c.u.id));S.state='play';S.timer=1.5;th.roundReset&&th.roundReset(api);
  for(const [u,t] of [...S.vipHold.splice(0),...hold.filter(h=>h[1]>0)])if(S.boarded+S.reserved<SEATS()){S.inRound.add(u.id);spawnVip(u,t)}
  hold.filter(h=>h[1]===0).reverse().forEach(([u])=>{if(!S.inRound.has(u.id)){S.inRound.add(u.id);const c=mkChar(u,{x:244,y:716});S.queue.unshift(c)}});
  S.banner={big:T().newRound,sub:`${T().round} ${num(S.round)}`,t:0,dur:2.2,col:'#ffd166'};S.wipe=1;
}

/* ---------- effects ---------- */
function burst(x,y,n,cols){cols=cols||['#ffd166','#ff7a2f','#ff4d6d','#c77dff','#8ecae6','#fff'];for(let i=0;i<(cfg.lite?n/3:n);i++){const a=Math.random()*6.283,s=rnd(80,300);P.push({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.9,1.6),c:pick(cols)})}}
function photoRain(u,n){for(let i=0;i<(cfg.lite?n/2:n);i++)P.push({k:'photo',u,x:rnd(20,W-20),y:rnd(-400,-20),vx:0,vy:rnd(90,170),l:7,r:rnd(13,22),ph:Math.random()*6})}
function patronWave(n){S.wave={t:0,n};const got=admitFree(n,true);S.queue.forEach(c=>c.react={e:pick(['😮','😍','👏']),t:0});if(got)S.banner={big:fmt(T().wave,{n:got}),sub:'',t:0,dur:2.2,col:'#ffd166',small:true}}
function startFx(f){sfx.fan(f.tier);sfx.stamp();if(f.tier>=2){S.pre=.3;S.punch=1}
  if(f.k==='huge'){S.shake=1;say(`${f.u.name}, ${T().tiers[4]}`);return}
  if(f.tier>=2)S.queue.forEach(c=>c.react={e:pick(['😮','😍','👏','🤩']),t:0});
  if(f.tier===2)patronWave(2);
  if(f.tier===3){S.shake=.5;photoRain(f.u,36);S.emblem=f.u;patronWave(5);say(`${f.u.name}, ${T().tiers[3]}`);th.onBig&&th.onBig(api,f)}
}
function nextFx(){S.cur=S.fx.shift()||null;if(S.cur){if(S.fx.length>2)S.cur.dur*=.55;startFx(S.cur)}}
function endFx(f){
  if(f.tier===3){S.skyName={u:f.u,t:0};burst(W/2,250,90)}
  if(f.k==='huge'){S.flash=1;sfx.shutter();S.goldAll=true;S.queue.forEach(c=>{c.hop=1;c.gold=true});S.seated.forEach(s=>s.gold=true);S.emblem=f.u;patronWave(5);S.banner={big:T().free,sub:'📸',t:0,dur:2.6,col:'#ffd166'};th.onHuge&&th.onHuge(api,f)}
}

/* ---------- update ---------- */
function moveChar(c,dt){
  if(c.path){const p=c.path[c.pi];const dx=p[0]-c.x,dy=p[1]-c.y,d=Math.hypot(dx,dy),st=c.speed*dt;c.walk+=dt;
    if(d<=st){c.x=p[0];c.y=p[1];c.pi++;if(c.pi>=c.path.length){c.path=null;c.done=true;c.onArrive&&c.onArrive(c)}}else{c.x+=dx/d*st;c.y+=dy/d*st}}
  else{const dx=c.tx-c.x,dy=c.ty-c.y;const d=Math.hypot(dx,dy);if(d>1){const st=Math.min(d,90*dt);c.x+=dx/d*st;c.y+=dy/d*st;c.walk+=dt}else c.walk=0}
  if(c.bubble){c.bubble.t+=dt;if(c.bubble.t>3.5)c.bubble=null}if(c.react){c.react.t+=dt;if(c.react.t>1.8)c.react=null}c.hop=Math.max(0,c.hop-dt*1.5);
}
function update(dt){
  now+=dt;
  for(const p of P){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='spark'){p.vy+=160*dt;p.vx*=.985}if(p.k==='photo')p.x+=Math.sin(now*1.5+p.ph)*.6;if(p.k==='mini')p.x+=Math.sin(now*.8+p.y*.01)*.2;if(p.g)p.vy+=p.g*dt;if(p.vr)p.rot+=p.vr*dt;if(p.sway)p.x+=Math.sin(now*3+p.ph)*p.sway*dt}
  for(let i=P.length-1;i>=0;i--)if(P[i].l<=0||P[i].y>H+60)P.splice(i,1);
  const m=cfg.lite?90:240;if(P.length>m)P.splice(0,P.length-m);
  S.boost=Math.max(0,S.boost-dt*.25);S.pulse=Math.max(0,(S.pulse||0)-dt*2.5);S.pre=Math.max(0,(S.pre||0)-dt);S.punch=Math.max(0,(S.punch||0)-dt*2.2);S.wipe=Math.max(0,(S.wipe||0)-dt*1.4);S.shake=Math.max(0,S.shake-dt);S.flash=Math.max(0,S.flash-dt*1.2);
  if(th.custom){if(S.banner){S.banner.t+=dt;if(S.banner.t>S.banner.dur)S.banner=null}if(S.skyName){S.skyName.t+=dt;if(S.skyName.t>3)S.skyName=null}th.update&&th.update(api,dt);if(S.caption){S.caption.t+=dt;if(S.caption.t>(speaking?14:3.5))S.caption=null}musicTick(dt);return}
  S.toasts.forEach(t=>t.t+=dt);S.toasts=S.toasts.filter(t=>t.t<3);S.seated.forEach(s=>s.t+=dt);
  if(S.banner){S.banner.t+=dt;if(S.banner.t>S.banner.dur)S.banner=null}
  if(S.skyName){S.skyName.t+=dt;if(!cfg.lite&&Math.random()<.5)P.push({k:'spark',x:rnd(120,420),y:rnd(215,285),vx:rnd(-30,30),vy:rnd(-30,10),l:.8,c:'#ffd166'});if(S.skyName.t>3)S.skyName=null}
  if(S.wave){S.wave.t+=dt;if(S.wave.t>1.4)S.wave=null}
  if(S.cur){S.cur.t+=dt;if(S.cur.t>S.cur.dur){endFx(S.cur);S.cur=null}}if(!S.cur&&S.fx.length)nextFx();
  S.queue.forEach((c,i)=>{const p=qpos(Math.min(i,QMAX));c.tx=p[0];c.ty=p[1];if(S.goldAll)c.gold=true});
  for(const c of S.queue)moveChar(c,dt);for(const c of S.walkers)moveChar(c,dt);S.walkers=S.walkers.filter(c=>!c.done);
  if(S.state==='play'){S.timer-=dt;if(S.timer<=0){admitFree(1);S.timer=cfg.admitEvery*(S.queue.length>20?.5:S.queue.length>10?.75:1)}}
  else{S.lt+=dt;th.finaleUpdate&&th.finaleUpdate(api,dt);if(S.lt>(th.finaleDur||7.5))endFinale()}
  th.update&&th.update(api,dt);
  if(S.caption){S.caption.t+=dt;if(S.caption.t>(speaking?14:3.5))S.caption=null}
  musicTick(dt);
}

/* ---------- drawing ---------- */
function defaultDesk(){const [x,y]=desk();ctx.fillStyle='#6b4423';rr(x-26,y-36,52,40,6);ctx.fill();
  for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#fff3d6':(th.colors.accent||'#e63946');ctx.beginPath();ctx.moveTo(x-32+i*13,y-36);ctx.lineTo(x-19+i*13,y-36);ctx.lineTo(x-22+i*13,y-48);ctx.lineTo(x-29+i*13,y-48);ctx.fill()}
  ctx.fillStyle='#ffd166';rr(x-18,y-30,36,14,4);ctx.fill();txt('🎫',x,y-23,11,'#000','center',600);ctx.fillStyle='#e9c46a';ctx.beginPath();ctx.arc(x,y-8+Math.sin(now*3)*.6,7,0,7);ctx.fill()}
function drawChar(c){
  const TC=th.colors.tier,walking=c.walk>0,ph=c.walk*12,sw=walking?Math.sin(ph):Math.sin(now*1.2+c.ph)*.08,br=Math.sin(now*2.4+c.ph);
  const bob=walking?-Math.abs(Math.sin(ph))*3:br*.8,hop=-Math.sin(c.hop*Math.PI)*22,sy=walking?1+Math.cos(ph*2)*.05:1+br*.02,sx=2-sy,x=c.x,y=c.y+hop;
  const body=c.tier?TC[c.tier]:c.col;
  if(c.carried){[-27,27].forEach((o,i)=>{const st=Math.sin(c.walk*14+i*3)*3;ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+o-4,y-8);ctx.lineTo(x+o-4-st,y);ctx.moveTo(x+o+4,y-8);ctx.lineTo(x+o+4+st,y);ctx.stroke();
      const w=th.carrier==='waiters';rr(x+o-9,y-28,18,21,6);ctx.fillStyle=w?'#fff':'#23232f';ctx.fill();ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#e0b089';ctx.beginPath();ctx.arc(x+o,y-36,8,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle=OUT;if(w){ctx.fillRect(x+o-8,y-45,16,4)}else{rr(x+o-7,y-39,14,4,2);ctx.fill()}});
    rr(x-20,y-30,40,9,3);ctx.fillStyle='#ffc93c';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=OUT;ctx.stroke();rr(x-18,y-50,6,22,3);ctx.fill();ctx.stroke()}
  else{ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,c.y+1,12,3.5,0,0,7);ctx.fill()}
  ctx.save();ctx.translate(x,y+(c.carried?-22:0));
  if(!c.carried){ctx.lineCap='round';[-1,1].forEach(sd=>{ctx.save();ctx.translate(sd*5,-9);ctx.rotate(sd*sw*.5);ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,8);ctx.stroke();ctx.strokeStyle=th.colors.pants||'#3d405b';ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,8);ctx.stroke();ctx.fillStyle=OUT;ctx.beginPath();ctx.ellipse(sd*1.5,9.5,3.8,2.5,0,0,7);ctx.fill();ctx.restore()})}
  ctx.translate(0,bob);ctx.scale(sx,sy);
  arm(-11,-22,-sw*.6,body);
  rr(-11.5,-28,23,21,8);ctx.fillStyle=body;ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle=OUT;ctx.stroke();
  th.costume&&th.costume(api,c,body);
  const hnd=arm(11,-22,sw*.6+.35,body);th.hand(api,hnd[0]+2,hnd[1]-5,c.gold,c);
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-41,18.5,0,7);ctx.fill();ctx.lineWidth=2.6;ctx.strokeStyle=OUT;ctx.stroke();
  drawAv(c.u,0,-41,15.5,c.tier?TC[c.tier]:null,c.tier?2.5:0);
  th.hat&&th.hat(api,c,0,-41,18.5);
  if(S.crowns.has(c.u.id))crown(0,-64,1.1);
  ctx.restore();
  nameTag(short(c.u.name,9),x,y+12);
  const hy=y+(c.carried?-22:0)+bob;
  if(c.bubble){const s=c.bubble.txt;ctx.font=F(600,12);const w=Math.min(132,ctx.measureText(s).width+18),by=hy-88;rr(x-w/2,by,w,24,12);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=OUT;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-5,by+23);ctx.lineTo(x,by+30);ctx.lineTo(x+5,by+23);ctx.fill();ctx.stroke();ctx.fillRect(x-4,by+21,8,3);txt(s,x,by+12.5,12,OUT,'center',600)}
  else if(c.react){const k=c.react.t,yy=hy-72-k*12,sc=Math.min(1,k*6);if(c.react.e==='❤️')heart(x,yy,sc*1.3);else if(c.react.e==='⭐'){ctx.save();ctx.translate(x,yy);ctx.scale(sc,sc);ctx.beginPath();for(let i=0;i<10;i++){const an=i*Math.PI/5-Math.PI/2,r=i%2?4:9;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.closePath();ctx.fillStyle='#ffd166';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=OUT;ctx.stroke();ctx.restore()}else txt(c.react.e,x,yy,18*sc,'#fff','center',400)}
}
function drawPeople(){const vis=S.queue.slice(0,QMAX);for(let i=vis.length-1;i>=0;i--)drawChar(vis[i]);
  if(S.queue.length>QMAX){const p=qpos(QMAX);ctx.fillStyle='#6b4423';rr(p[0]-34,p[1]-30,68,30,6);ctx.fill();txt(`+${num(S.queue.length-QMAX)}`,p[0],p[1]-20,13,'#fff','center',700);txt(T().waiting,p[0],p[1]-7,9,'#ffd166','center',600)}
  S.walkers.forEach(c=>{if(c.tier>=2&&!cfg.lite){const g=ctx.createLinearGradient(0,110,0,c.y);g.addColorStop(0,'rgba(255,244,214,0)');g.addColorStop(1,'rgba(255,244,214,.22)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(c.x-8,110);ctx.lineTo(c.x+8,110);ctx.lineTo(c.x+42,c.y+4);ctx.lineTo(c.x-42,c.y+4);ctx.fill();glow(c.x,c.y,46,'rgba(255,244,214,.35)')}});
  S.walkers.forEach(c=>{if(c.fast&&!cfg.lite){ctx.strokeStyle='rgba(255,215,90,.6)';ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(c.x-18-k*6,c.y-30+k*8);ctx.lineTo(c.x-36-k*6,c.y-30+k*8);ctx.stroke()}}drawChar(c)})}
function drawP(){for(const p of P){ctx.globalAlpha=Math.min(1,p.l);
  if(p.k==='spark'){ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,3,3)}
  else if(p.k==='heart')heart(p.x,p.y,p.s||1.1,p.c);
  else if(p.k==='conf'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot||0);ctx.scale(1,Math.abs(Math.cos(now*6+(p.ph||0))));ctx.fillStyle=p.c;ctx.fillRect(-4,-2.5,8,5);ctx.restore()}
  else if(p.k==='leaf'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot||0);ctx.globalAlpha=Math.min(1,p.l);ctx.fillStyle=p.c;ctx.beginPath();ctx.ellipse(0,0,6,3,0,0,7);ctx.fill();ctx.strokeStyle='rgba(40,60,20,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.stroke();ctx.restore()}
  else if(p.k==='emoji'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot||0);txt(p.e,0,0,p.s||20,'#fff','center',400);ctx.restore()}
  else if(p.k==='star'){ctx.fillStyle=p.c||'#fff';ctx.beginPath();for(let i=0;i<8;i++){const an=i*Math.PI/4,r=i%2?1.2:(p.s||4);ctx.lineTo(p.x+Math.cos(an)*r,p.y+Math.sin(an)*r)}ctx.fill()}
  else if(p.k==='ring'){ctx.strokeStyle=p.c;ctx.lineWidth=3*p.l;ctx.beginPath();ctx.ellipse(p.x,p.y,(1.2-p.l)*p.s,(1.2-p.l)*p.s*.35,0,0,7);ctx.stroke()}
  else if(p.k==='photo'){if(th.rain)th.rain(api,p);else{glow(p.x,p.y,p.r*1.6,'rgba(255,200,90,.45)');drawAv(p.u,p.x,p.y,p.r,'#ffd166',2)}}
  else if(p.k==='mini'){if(th.mini)th.mini(api,p);else{glow(p.x,p.y,18,'rgba(255,170,60,.5)');txt('🎈',p.x,p.y,24,'#fff','center',400)}txt(short(p.u.name,10),p.x,p.y+26,10,'#fff','center',600,3)}}
  ctx.globalAlpha=1}
function topList(){return[...S.coins.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,v])=>({u:S.users.get(id),v,crown:S.crowns.has(id)}))}
function drawHud(){
  const L=T(),C=th.colors,acc=C.accent||'#ff7a2f';
  rr(12,12,W-24,96,22);ctx.fillStyle=C.hud||'rgba(15,8,35,.72)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.14)';ctx.stroke();
  const title=th.icon+' '+L.title;txt(title,30,39,fitSize(title,22,320),'#fff','left');
  const rt=`${L.round} ${num(S.round)}`;ctx.font=F(700,14);const rw=ctx.measureText(rt).width+28;pill(W-28-rw,24,rw,30,acc,OUT,2);txt(rt,W-28-rw/2,39.5,14,'#fff');
  const pr=clamp(S.boarded/SEATS(),0,1),pu=S.pulse||0;rr(28,62,W-56,30,15);ctx.fillStyle='rgba(0,0,0,.38)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.16)';ctx.stroke();
  if(pr>0){const fw=Math.max(30,(W-56)*pr);ctx.save();rr(28,62,fw,30,15);ctx.clip();const g=ctx.createLinearGradient(28,0,W-28,0);g.addColorStop(0,(C.bar||[])[0]||'#ff7a2f');g.addColorStop(1,(C.bar||[])[1]||'#ffd166');ctx.fillStyle=g;ctx.fillRect(28,62,fw,30);
    ctx.fillStyle='rgba(255,255,255,.16)';const off=(now*28)%24;for(let x=28-24+off;x<28+fw;x+=24){ctx.beginPath();ctx.moveTo(x,92);ctx.lineTo(x+12,62);ctx.lineTo(x+22,62);ctx.lineTo(x+10,92);ctx.fill()}
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(28,64,fw,6);if(pu>0){ctx.fillStyle=`rgba(255,255,255,${pu*.5})`;ctx.fillRect(28,62,fw,30)}ctx.restore()}
  ctx.save();ctx.translate(W/2,77);ctx.scale(1+pu*.15,1+pu*.15);txt(`${L.boarded}  ${num(S.boarded)} / ${num(SEATS())}`,0,0,14,'#fff','center',700,3);ctx.restore();
  if(!th.ownHall){const top=topList();if(top.length){const y0=118;rr(W-170,y0,156,28+top.length*30,14);ctx.fillStyle=C.hud||'rgba(15,8,35,.65)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.14)';ctx.stroke();txt(L.top,W-92,y0+15,12,'#ffd166','center',700);
    top.forEach((e,k)=>{const y=y0+42+k*30;drawAv(e.u,W-150,y,11,['#ffd166','#d9d9d9','#cd7f32'][k],2.5);txt(short(e.u.name,9),W-134,y,12,'#fff','left',600);txt(num(e.v),W-24,y,11,'#ffd166','right',700);if(e.crown)crown(W-150,y-15,.7)})}}
  S.toasts.forEach((t,i)=>{const a=t.t>2.5?(3-t.t)*2:Math.min(1,t.t*5);ctx.globalAlpha=a;const y=120+i*44,x=14-(1-Math.min(1,t.t*5))*40;
    rr(x,y,216,38,8);ctx.fillStyle=C.slip||'#e9d8a6';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=OUT;ctx.stroke();
    ctx.setLineDash([3,3]);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+178,y+5);ctx.lineTo(x+178,y+33);ctx.stroke();ctx.setLineDash([]);
    drawAv(t.u,x+20,y+19,13,OUT,2);txt(short(t.u.name,11),x+40,y+13,13,'#2b1d14','left',700);txt(`${L.ticket[0]} · ${L.seat} ${num(t.seat)}`,x+40,y+28,10,'#6b4f3a','left',600);
    txt(num(t.seat),x+197,y+19,14,'#2b1d14','center',700);ctx.globalAlpha=1});
  pill(14,H-46,W-28,34,C.help||'rgba(255,122,47,.92)',OUT,2);txt(L.help,W/2,H-28.5,fitSize(L.help,13,W-50),'#fff','center',700);
  if(S.combo>1&&now-S.lastGift<10&&!S.cur){const s=1+Math.sin(now*10)*.06,ct=`COMBO ×${num(S.combo)}`;ctx.save();ctx.translate(122,262);ctx.rotate(-.08);ctx.scale(s,s);ctx.font=F(700,22);const w=ctx.measureText(ct).width+26;pill(-w/2,-18,w,36,'#ff4d6d',OUT,3);txt(ct,0,1,22,'#fff','center',700);ctx.restore()}
}
function ticketCard(f){
  const L=T(),t=f.t,d=f.dur,tier=f.tier,st=th.card[tier];const a=t>d-.3?Math.max(0,(d-t)/.3):1;
  const fl=easeBack(clamp(t/.42,0,1)),w=[0,300,370,410][tier],h=[0,150,180,200][tier],cy=th.cardY||330,R=st.r||18;
  ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,cy);
  if(tier>=3&&!cfg.lite)rays(0,0,14,340,24,'rgba(255,214,102,.2)',.5);
  ctx.scale(Math.max(.02,fl),.85+.15*fl);ctx.rotate((tier===1?-.03:.02)*(1-fl*.5));
  ctx.fillStyle='rgba(0,0,0,.35)';rr(-w/2+6,-h/2+10,w,h,R);ctx.fill();
  const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);st.g.forEach((c,i)=>g.addColorStop(i/(st.g.length-1),c));
  rr(-w/2,-h/2,w,h,R);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle=OUT;ctx.stroke();
  const collector=(f.stamps||0)>=5;ctx.lineWidth=collector?5:2;ctx.strokeStyle=collector?'#ffd166':(st.line||'rgba(255,255,255,.7)');rr(-w/2+8,-h/2+8,w-16,h-16,Math.max(4,R-5));ctx.stroke();
  ctx.save();rr(-w/2,-h/2,w,h,R);ctx.clip();
  if(tier===3){const hg=ctx.createLinearGradient(-w/2,0,w/2,0);for(let i=0;i<=6;i++)hg.addColorStop(i/6,`hsla(${(i*60+now*90)%360},90%,70%,.13)`);ctx.fillStyle=hg;ctx.fillRect(-w/2,-h/2,w,h)}
  th.cardDeco&&th.cardDeco(api,tier,w,h);
  if(t>.45&&t<1.3){const k=(t-.45)/.85,sx=-w/2-80+k*(w+160);const sg=ctx.createLinearGradient(sx-40,0,sx+40,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.55)');sg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sg;ctx.save();ctx.transform(1,0,-.4,1,0,0);ctx.fillRect(sx-40,-h/2,80,h);ctx.restore()}
  ctx.restore();
  const ink=st.ink||'#fff',pr=tier===1?40:tier===2?48:54;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-w/2+22+pr,0,pr+5,0,7);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=OUT;ctx.stroke();
  drawAv(f.u,-w/2+22+pr,0,pr,st.ring||'#ffd166',4);const tx=-w/2+46+pr*2;
  const lb=L.tiers[tier].toUpperCase();ctx.font=F(700,12);const lw=ctx.measureText(lb).width+16;pill(tx-2,-h/2+18,Math.min(lw,w/2-10),20,st.label||'#ffd166',OUT,2);txt(lb,tx+6,-h/2+28.5,fitSize(lb,12,w/2-26),tier===3&&ink!=='#fff'?'#fff':OUT,'left',700);
  txt(short(f.u.name,12),tx,-4,tier===1?22:26,ink,'left',700,ink==='#fff'?4:0);
  txt(f.label,tx,23,13,ink,'left',600);
  txt(`${L.ticket[tier]}${f.seat?'  ·  '+L.seat+' '+num(f.seat):''}`,tx,44,fitSize(L.ticket[tier]+'  ·  '+L.seat+' 00',12,w/2-10),ink,'left',600);
  txt(`★ ${num(f.stamps||1)}${collector?' '+L.collector:''}`,w/2-40,-h/2+28,12,ink,'center',700);
  if(f.combo>1){ctx.save();ctx.translate(0,-h/2-20);ctx.rotate(-.05);const ct=`COMBO ×${num(f.combo)}`;ctx.font=F(700,20);const cw=ctx.measureText(ct).width+24;pill(-cw/2,-16,cw,32,'#ff4d6d',OUT,3);txt(ct,0,1,20,'#fff','center',700);ctx.restore()}
  if(t>.55){const k=Math.min(1,(t-.55)/.12),s=2.4-1.4*k;ctx.save();ctx.translate(w/2-92,h/2-38);ctx.rotate(-.25);ctx.scale(s,s);ctx.globalAlpha=a*k;ctx.lineWidth=3.5;ctx.strokeStyle='#d00000';rr(-64,-17,128,34,6);ctx.stroke();ctx.lineWidth=1.5;rr(-59,-12,118,24,4);ctx.stroke();txt(L.stamp,0,1,fitSize(L.stamp,15,108),'#d00000','center',700);ctx.restore();if(t-1/31<=.67&&t>.67)S.shake=Math.max(S.shake,.25)}
  ctx.restore();
}
function hugeTakeover(f){
  const L=T(),t=f.t,d=f.dur,a=t>d-.5?Math.max(0,(d-t)/.5):Math.min(1,t*3);
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle=th.colors.dim||'rgba(8,4,24,.8)';ctx.fillRect(0,0,W,H);
  if(!cfg.lite)rays(W/2,400,18,600,30,th.colors.rays||'rgba(255,122,47,.2)',.4);
  th.hugeArt(api,f,t);
  if(t>1.2&&Math.random()<.12)burst(rnd(60,480),rnd(100,350),60);
  if(t>1){txt('👑 '+L.tiers[4],W/2,140,fitSize('👑 '+L.tiers[4],32,W-40),th.colors.accent||'#ff7a2f','center',700,7);
    if(L.hugeLine)txt(L.hugeLine,W/2,700,fitSize(L.hugeLine,26,W-40),'#fff','center',700,7);
    txt(short(f.u.name,16),W/2,760,44,'#ffd166','center',700,8);txt(f.label+' '+L.sent,W/2,808,18,'#fff','center',600,5)}
  if(t>2.2)for(let i=0;i<5;i++){const x=70+i*100,y=880+Math.sin(now*8+i)*6;rr(x-46,y-14,92,28,14);ctx.fillStyle='#fff';ctx.fill();txt(short(f.u.name,8)+'!',x,y,13,'#ff4d6d','center',700)}
  ctx.restore();
}
function drawCaption(){if(S.caption){const cp=S.caption,a=Math.min(1,cp.t*5)*(speaking?1:Math.max(0,1-(cp.t-2.5))),s='🔊 '+cp.text,fs=fitSize(s,15,W-60);ctx.globalAlpha=a;rr(20,H-92,W-40,38,19);ctx.fillStyle='rgba(0,0,0,.72)';ctx.fill();txt(s,W/2,H-73,fs,'#fff','center',600);ctx.globalAlpha=1}}
function drawBanner(){const b=S.banner;if(!b)return;const t=b.t,s=t<.25?.6+t/.25*.4+Math.sin(t*25)*.05:1,a=t>b.dur-.4?Math.max(0,(b.dur-t)/.4):1;
  ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,b.small?(th.waveTextY||560):250);ctx.scale(s,s);txt(b.big,0,0,fitSize(b.big,b.small?20:44,W-40),b.col,'center',700,b.small?5:9);if(b.sub)txt(b.sub,0,b.small?28:50,20,'#fff','center',600,5);ctx.restore()}
function drawSkyName(){const k=S.skyName;if(!k)return;const a=k.t>2.4?(3-k.t)/.6:Math.min(1,k.t*3);ctx.save();ctx.globalAlpha=a;ctx.shadowColor='#ffd166';ctx.shadowBlur=cfg.lite?0:18;txt('✨ '+short(k.u.name,14)+' ✨',W/2,250,38,'#fff3b0','center',700,5);ctx.restore()}
function drawWave(){const w=S.wave;if(!w)return;ctx.save();ctx.globalAlpha=Math.max(0,1-w.t/1.4);ctx.strokeStyle='#ffd166';ctx.lineWidth=10;ctx.beginPath();ctx.arc(296,laneY(),w.t*620,0,7);ctx.stroke();ctx.restore()}
function draw(){
  if(th.custom){ctx.save();if(S.shake>0)ctx.translate(rnd(-6,6)*S.shake,rnd(-6,6)*S.shake);if(S.punch>0){const z=1+S.punch*.035;ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
    th.draw(api);drawP();th.drawFront&&th.drawFront(api);ctx.restore();th.drawHud&&th.drawHud(api);drawSkyName();drawBanner();th.drawTop&&th.drawTop(api);drawCaption();
    if(S.wipe>0){const r=(1-S.wipe)*720;ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,Math.max(0,r),0,7,true);ctx.fillStyle='#000';ctx.fill('evenodd');ctx.restore()}
    if(S.flash>0){ctx.fillStyle=`rgba(255,255,255,${S.flash*.7})`;ctx.fillRect(0,0,W,H)}return}
  ctx.save();if(S.shake>0)ctx.translate(rnd(-6,6)*S.shake,rnd(-6,6)*S.shake);if(S.punch>0){const z=1+S.punch*.035;ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
  th.drawBg(api);th.drawDest(api);(th.drawDesk||defaultDesk)(api);drawPeople();drawWave();drawP();th.drawFront&&th.drawFront(api);ctx.restore();
  drawHud();drawSkyName();drawBanner();
  if(S.cur){if(S.cur.k==='huge')hugeTakeover(S.cur);else ticketCard(S.cur)}
  if(S.state==='finale')th.finale(api,S.lt);
  drawCaption();
  if(S.pre>0){ctx.fillStyle=S.pre>.2?`rgba(255,255,255,${(S.pre-.2)*5})`:`rgba(0,0,0,${S.pre*1.5})`;ctx.fillRect(0,0,W,H)}
  if(S.wipe>0){const r=(1-S.wipe)*720;ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.arc(W/2,H/2,Math.max(0,r),0,7,true);ctx.fillStyle='#000';ctx.fill('evenodd');ctx.restore()}
  if(S.flash>0){ctx.fillStyle=`rgba(255,255,255,${S.flash*.85})`;ctx.fillRect(0,0,W,H);if(S.flash>.4)txt('📸',W/2,H/2,90,'#000','center',400)}
}

/* ---------- public api for themes ---------- */
const IMG={};
const api={get beat(){return beat()},get section(){return section()},drop(){mus.forceDrop=true;mus.boost=1},get boostMusic(){return mus.boost},set boostMusic(v){mus.boost=Math.min(1,v)},announce,say2,U,sayWelcome,tierOf,photoRain,avatar,F,easeBack,arm,OUT2:OUT,crown,heart,pill,nameTag,W,H,ctx,S,P,get cfg(){return cfg},get now(){return now},get lite(){return cfg.lite},IMG,T,num,fmt,short,rnd,pick,clamp,rr,txt,fitSize,glow,rays,drawAv,burst,queuePath,vipLane,laneY,SEATS,sfx,topList,QP};

/* ---------- theme switching ---------- */
function loadArt(id){(th.art||[]).forEach(n=>{const i=new Image(),k=n.replace(/\.\w+$/,'');i.onload=()=>{IMG[id+'/'+k]=i};i.src='assets/'+id+'/'+(n.includes('.')?n:n+'.png')})}
function use(id){if(!TH[id])id=ORDER[0];if(th&&th.id===id)return;if(th&&th.hide)th.hide(api);th=TH[id];cfg.game=id;document.title=th.name.en;
  const r=document.documentElement.style;Object.entries(th.colors.page||{}).forEach(([k,v])=>r.setProperty('--'+k,v));
  loadArt(id);musicFor(id);reset(true);document.querySelectorAll('[data-game]').forEach(b=>b.classList.toggle('on',b.dataset.game===id))}
function register(t){TH[t.id]=t;ORDER.push(t.id)}

/* ---------- loop ---------- */
function resize(){const r=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,cfg.lite?1:2);cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0)}
function frame(ts){const dt=Math.min(.05,(ts-last)/1000);last=ts;acc+=dt;if(acc>=1/31){if(th){update(Math.min(.05,acc));draw()}acc=0}requestAnimationFrame(frame)}

/* ---------- server bridge ---------- */
function handle(d){
  if(!d||!d.type||!th)return;
  if(d.type==='settings'){const lt=cfg.lite,s=d.settings||{};Object.assign(cfg,s,{game:cfg.game});if(inControl){cfg.sound=false;cfg.voice=false}if(cfg.sound&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(s.game)use(s.game);if(lt!==cfg.lite)resize();if(th&&th.onSettings)th.onSettings(api);return}
  if(d.type==='control'){if(d.action==='reset')reset(true);if(th.custom){th.on(api,'control',null,{action:d.action});return}if(d.action==='launch'&&S.state==='play'&&S.seated.length)startFinale();return}
  const u=d.user||{};
  if(d.type==='join')join(u);else if(d.type==='comment')comment(u,d.text||'');else if(d.type==='like')like(u,d.count||1);
  else if(d.type==='follow')follow(u);else if(d.type==='share')share(u);else if(d.type==='gift')gift(u,d.gift&&d.gift.name||'Gift',d.gift&&d.gift.coins||1,d.gift&&d.gift.repeat||1,d.gift&&d.gift.emoji||'🎁');
}
function connectServer(){const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');ws.onmessage=e=>{try{handle(JSON.parse(e.data))}catch(err){}};ws.onclose=()=>setTimeout(connectServer,2000)}

/* ---------- demo panel ---------- */
let uid=0;const ru=()=>{const n=pick(NAMES);return{id:n+'_'+(++uid%40),name:n}};
const queuedUser=()=>{if(th.custom){const k=th.someUser&&th.someUser(api);return k&&Math.random()<.6?k:ru()}return S.queue.length&&Math.random()<.6?pick(S.queue).u:ru()};
function setBtn(id,on,a,b){const el=document.getElementById(id);if(el){el.classList.toggle('on',on);el.textContent=on?a:b}}
function bindPanel(){
  const panel=document.getElementById('panel'),tabs=document.getElementById('tabs');if(!panel)return;
  if(tabs)tabs.innerHTML=ORDER.map(id=>`<button data-game="${id}">${TH[id].icon} ${TH[id].name.mm}<small>${TH[id].audience==='intl'?'🌍 International':'🇲🇲 မြန်မာ'}</small></button>`).join('');
  const fab=document.getElementById('fab');if(fab)fab.onclick=()=>panel.classList.toggle('open');
  panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.game){use(b.dataset.game);return}
    if(b.dataset.gift){const g=GIFTS[+b.dataset.gift];gift(queuedUser(),g.n,g.c,1,g.e);return}
    const a=b.dataset.act;const any=()=>th.custom?queuedUser():S.queue.length?pick(S.queue).u:ru();
    if(a==='join')join(ru());if(a==='join5')for(let i=0;i<5;i++)join(ru());
    if(a==='comment')comment(any(),pick(th.comments||['မင်္ဂလာပါ 🙏','VIP!','😍']));
    if(a==='like')like(any(),30);if(a==='follow')follow(any());if(a==='share')share(ru());
    if(a==='reset')reset(true);if(a==='fill'&&th.custom){th.on(api,'fill',null,{});return}if(a==='fill'){for(let i=0;i<SEATS();i++)join(ru(),true);admitFree(SEATS(),true)}
    if(a==='lang'){cfg.lang=cfg.lang==='mm'?'en':'mm';setBtn('bLang',false,'','🌐 '+(cfg.lang==='mm'?'English':'မြန်မာ'))}
    if(a==='lite'){cfg.lite=!cfg.lite;setBtn('bLite',cfg.lite,'⚡ Lite: ON','⚡ Lite mode');resize()}
    if(a==='sound'){cfg.sound=!cfg.sound;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(err){cfg.sound=false}setBtn('bSound',cfg.sound,'🔊 Sound on','🔇 Sound off')}
    if(a==='auto'){if(auto){clearInterval(auto);auto=null}else auto=setInterval(()=>{const r=Math.random();
      if(r<.45)join(ru());else if(r<.65)comment(queuedUser(),pick(th.comments||['🙏','VIP!']));else if(r<.8)like(queuedUser(),Math.ceil(rnd(5,30)));else if(r<.83)follow(queuedUser());else if(r<.86)share(ru());
      else if(r<.96)gift(queuedUser(),'Rose',1,1,'🌹');else{const g=th.custom&&Math.random()<.5?GIFTS[4+Math.floor(Math.random()*4)]:GIFTS[Math.random()<.65?1:Math.random()<.8?2:3];gift(queuedUser(),g.n,g.c,1,g.e)}},700);setBtn('bAuto',!!auto,'🤖 Auto: ON','🤖 Auto viewers')}
  });
}
function start(defaultId){
  bindPanel();use(location.hash.slice(1)&&TH[location.hash.slice(1)]?location.hash.slice(1):defaultId||ORDER[0]);
  new ResizeObserver(resize).observe(stage);resize();
  fetch('/api/ping').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.app==='balloon'){serverMode=true;document.body.classList.add('server');if(location.hash==='#test')document.body.classList.add('test');connectServer();resize()}}).catch(()=>{});
  document.addEventListener('click',()=>{if(ac&&ac.state==='suspended')ac.resume()});
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(frame));
}
window.LiveGame={register,start,use,handle};
})();
