/* Real 3D backgrounds (three.js, MIT, free) for the custom games.
   The game draws its 2D characters on top, so the look is "flat 2D characters in a real 3D world".
   create('park'|'club',{lite}) → {canvas, render(t,info), project(x,y,z)} */
import * as THREE from './vendor/three.module.js';

const W=540,H=960;
function toonRamp(){const d=new Uint8Array([90,90,90,255,170,170,170,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t}
function gradTex(stops,h=256){const c=document.createElement('canvas');c.width=4;c.height=h;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,h);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,4,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const rand=(a,b)=>a+Math.random()*(b-a);

function base(lite,fov,camPos,look){
  const renderer=new THREE.WebGLRenderer({antialias:!lite,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(lite?1:Math.min(1.5,window.devicePixelRatio||1));renderer.setSize(W,H,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(fov,W/H,.1,600);camera.position.copy(camPos);camera.lookAt(look);
  const v=new THREE.Vector3();
  const project=(x,y,z)=>{v.set(x,y,z);const d=camera.position.distanceTo(v);v.project(camera);return{x:(v.x+1)/2*W,y:(1-v.y)/2*H,d,vis:v.z<1}};
  return{renderer,scene,camera,project,canvas:renderer.domElement}}

/* ---------------- sunny park (Portrait Studio) ---------------- */
function park(lite){
  const look=new THREE.Vector3(0,3.2,-6),B=base(lite,48,new THREE.Vector3(0,3.6,13),look),{scene,camera}=B,ramp=toonRamp();
  const day=gradTex([[0,'#2f7fe0'],[.55,'#7fc3ff'],[1,'#e8f6ff']]),night=gradTex([[0,'#060a2e'],[.6,'#1b1f5c'],[1,'#3a2f6e']]);
  scene.background=day;scene.fog=new THREE.Fog(0xcfe9ff,45,190);
  const hemi=new THREE.HemisphereLight(0xe8f6ff,0x5c8a3a,1.15);scene.add(hemi);const sun=new THREE.DirectionalLight(0xfff1d0,1.9);sun.position.set(-20,40,20);scene.add(sun);
  const M=(c)=>new THREE.MeshToonMaterial({color:c,gradientMap:ramp});
  // ground
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),M(0x7cc957));ground.rotation.x=-Math.PI/2;scene.add(ground);
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(9,48),M(0xe0b98a));plaza.rotation.x=-Math.PI/2;plaza.position.set(0,.02,4);plaza.scale.set(1.3,1,.75);scene.add(plaza);
  // river winding from the back to the right
  const rshape=new THREE.Shape();rshape.moveTo(-3,-160);rshape.bezierCurveTo(-8,-90,16,-60,8,-25);rshape.bezierCurveTo(4,-8,22,0,40,6);rshape.lineTo(40,16);rshape.bezierCurveTo(24,10,10,4,14,-22);rshape.bezierCurveTo(22,-58,0,-90,5,-160);rshape.closePath();
  const river=new THREE.Mesh(new THREE.ShapeGeometry(rshape,40),new THREE.MeshToonMaterial({color:0x48b4f0,gradientMap:ramp,emissive:0x0a3a6a,emissiveIntensity:.35}));river.rotation.x=-Math.PI/2;river.position.y=.05;scene.add(river);
  const bankM=M(0xd9b27c);[[10,-24,6],[18,2,4],[2,-70,8]].forEach(([x,z,r])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),bankM);b.position.set(x,-r*.85,z);scene.add(b)});
  // sparkles on the water
  const spG=new THREE.BufferGeometry(),spN=lite?40:110,sp=new Float32Array(spN*3);for(let i=0;i<spN;i++){const t=Math.random();const z=-150+t*160,x=(z>-25?14+(z+25)*.9:4+Math.sin(z*.05)*6)+rand(-3,3);sp.set([x,.12,z],i*3)}spG.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const spM=new THREE.PointsMaterial({color:0xffffff,size:.35,transparent:true,opacity:.8});const sparks=new THREE.Points(spG,spM);scene.add(sparks);
  // hills
  [[-60,-150,60,0x6fbf5a],[40,-170,70,0x5fae4f],[110,-140,55,0x79c862],[-130,-120,50,0x5fae4f],[0,-200,80,0x8fd07a]].forEach(([x,z,r,c])=>{const h=new THREE.Mesh(new THREE.SphereGeometry(r,24,12),M(c));h.position.set(x,-r*.7,z);h.scale.y=.6;scene.add(h)});
  // trees
  const trees=[];const trunkM=M(0x7a4a2a),leafCols=[0x3f9a43,0x4fb04a,0x63c25a,0x2f8a3c];
  function tree(x,z,s){const g=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.35*s,.55*s,4*s,8),trunkM);tr.position.y=2*s;g.add(tr);const crown=new THREE.Group();crown.position.y=4.2*s;
    for(let i=0;i<(lite?4:7);i++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(1.4,2.2)*s,1),M(leafCols[i%4]));l.position.set(rand(-1.6,1.6)*s,rand(-.4,1.6)*s,rand(-1.2,1.2)*s);crown.add(l)}g.add(crown);g.position.set(x,0,z);scene.add(g);trees.push({crown,ph:Math.random()*6});return g}
  tree(-9,1,2.1);tree(-14,-16,1.6);tree(-6,-40,1.8);tree(20,-38,1.7);tree(28,-14,1.5);tree(-26,-60,2);tree(4,-80,1.6);tree(34,-70,1.9);tree(-40,-30,1.7);tree(14,-110,1.6);if(!lite){tree(-18,-95,1.5);tree(46,-40,1.6);tree(9,-8,1.1)}
  // bushes + flowers
  const bushM=M(0x4fa84a);[[-6,6],[7,7],[-11,-6],[12,-4],[-3,-12],[16,-28]].forEach(([x,z])=>{for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(.9,1.4),1),bushM);b.position.set(x+rand(-1,1),.5,z+rand(-.6,.6));scene.add(b)}});
  const fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.22,0),new THREE.MeshToonMaterial({gradientMap:ramp}),lite?160:420),m4=new THREE.Matrix4(),col=new THREE.Color();const fc=[0xff5a7a,0xffd23f,0xb06cff,0xffffff,0xff8a3d,0xff9fd0];
  for(let i=0;i<fl.count;i++){const side=Math.random()<.5?-1:1,patch=Math.random();let x,z;if(patch<.55){x=side*rand(6,16);z=rand(-6,9)}else{z=rand(-60,-6);x=(z>-25?12:6)+rand(-5,5)}m4.makeTranslation(x,.25+rand(0,.2),z);fl.setMatrixAt(i,m4);fl.setColorAt(i,col.setHex(fc[i%fc.length]))}scene.add(fl);
  // clouds
  const clouds=[],cloudM=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:ramp,emissive:0xdfefff,emissiveIntensity:.35});
  for(let k=0;k<(lite?5:9);k++){const g=new THREE.Group();for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(rand(3,5.5),14,10),cloudM);s.position.set(i*4-8+rand(-1,1),rand(-1,1.5),rand(-1,1));g.add(s)}g.position.set(rand(-90,90),rand(28,52),rand(-160,-110));g.scale.setScalar(rand(.8,1.4));scene.add(g);clouds.push(g)}
  // stars for night mode
  const stG=new THREE.BufferGeometry(),stA=new Float32Array(600*3);for(let i=0;i<600;i++){const a=Math.random()*Math.PI,r=250,e=rand(.05,1.2);stA.set([Math.cos(a)*r*Math.cos(e)-0,Math.sin(e)*r*.7+10,-Math.sin(a)*r*Math.cos(e)],i*3)}stG.setAttribute('position',new THREE.BufferAttribute(stA,3));
  const stM=new THREE.PointsMaterial({color:0xffffff,size:1.4,transparent:true,opacity:0,fog:false});scene.add(new THREE.Points(stG,stM));
  const dayFog=new THREE.Color(0xcfe9ff),nightFog=new THREE.Color(0x1b1f5c);
  return{...B,render(t,info={}){const n=info.night||0,w=info.wind||0;
    camera.position.set(Math.sin(t*.09)*.7,3.6+Math.sin(t*.13)*.12,13+Math.sin(t*.07)*.4);camera.lookAt(look);
    trees.forEach(tr=>{tr.crown.rotation.z=Math.sin(t*1.1+tr.ph)*(.02+w*.12);tr.crown.rotation.x=Math.sin(t*.8+tr.ph)*.015});
    clouds.forEach((c,i)=>{c.position.x+=(.02+w*.2)*(1+i%3*.3);if(c.position.x>110)c.position.x=-110});
    spM.opacity=.4+.4*Math.sin(t*3);sparks.rotation.y=0;
    scene.background=n>.5?night:day;scene.fog.color.copy(dayFog).lerp(nightFog,n);hemi.intensity=1.15-n*.75;sun.intensity=1.9-n*1.6;stM.opacity=n;
    B.renderer.render(scene,camera)}}}

/* ---------------- neon club (DJ Dance Floor) ---------------- */
function club(lite){
  const look=new THREE.Vector3(0,1.4,-2.4),B=base(lite,52,new THREE.Vector3(0,6.2,11.5),look),{scene,camera}=B;
  scene.background=new THREE.Color(0x07021a);scene.fog=new THREE.Fog(0x12052e,14,40);
  scene.add(new THREE.AmbientLight(0x6040a0,.6));
  const NEON=[0xff2ec4,0x33e1ff,0xb8ff3c,0xffd23f,0x9b5cff,0xff6b3d].map(c=>new THREE.Color(c));
  // floor tiles
  const NX=10,NZ=12,TS=1,tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(TS*.94,.12,TS*.94),new THREE.MeshBasicMaterial(),NX*NZ),m4=new THREE.Matrix4(),col=new THREE.Color(),dark=new THREE.Color(0x1a1040);
  for(let i=0;i<NZ;i++)for(let j=0;j<NX;j++){m4.makeTranslation((j-(NX-1)/2)*TS,0,-6+i*TS);tiles.setMatrixAt(i*NX+j,m4);tiles.setColorAt(i*NX+j,dark)}scene.add(tiles);
  const under=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshBasicMaterial({color:0x05010f}));under.rotation.x=-Math.PI/2;under.position.y=-.07;scene.add(under);
  // room walls
  const wallM=new THREE.MeshStandardMaterial({color:0x1a0a3a,roughness:.9});const back=new THREE.Mesh(new THREE.PlaneGeometry(40,20),wallM);back.position.set(0,8,-8);scene.add(back);
  [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(30,20),wallM);w.position.set(s*9,8,-1);w.rotation.y=-s*Math.PI/2;scene.add(w)});
  // LED screen with animated equalizer (our own canvas, never viewer photos → no CORS issues)
  const ec=document.createElement('canvas');ec.width=256;ec.height=128;const eg=ec.getContext('2d'),etex=new THREE.CanvasTexture(ec);etex.colorSpace=THREE.SRGBColorSpace;
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(7.2,3.4),new THREE.MeshBasicMaterial({map:etex}));screen.position.set(0,6.1,-7.9);scene.add(screen);
  const frame=new THREE.Mesh(new THREE.BoxGeometry(7.6,3.8,.1),new THREE.MeshBasicMaterial({color:0x000000}));frame.position.set(0,6.1,-7.97);scene.add(frame);
  // LED pillars
  const PR=14,PC=4,pil=new THREE.InstancedMesh(new THREE.BoxGeometry(.32,.32,.05),new THREE.MeshBasicMaterial(),2*PR*PC);let pi=0;
  [-1,1].forEach(s=>{for(let r=0;r<PR;r++)for(let c=0;c<PC;c++){m4.makeTranslation(s*6.2+(c-1.5)*.4,.6+r*.42,-7.6);pil.setMatrixAt(pi,m4);pil.setColorAt(pi,dark);pi++}});scene.add(pil);
  // truss
  const truss=new THREE.Mesh(new THREE.BoxGeometry(18,.3,.3),new THREE.MeshStandardMaterial({color:0x4a4566,metalness:.6,roughness:.4}));truss.position.set(0,10.2,-4);scene.add(truss);
  // light beams (additive cones)
  const beamMat=c=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{col:{value:c.clone()},k:{value:.5}},
    vertexShader:'varying float vy;void main(){vy=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 col;uniform float k;varying float vy;void main(){gl_FragColor=vec4(col*k*pow(vy,1.6)*.55,1.);}'});
  const beams=[];for(let i=0;i<6;i++){const m=beamMat(NEON[i]);const g=new THREE.ConeGeometry(1.6,12,20,1,true);g.translate(0,-6,0);const cone=new THREE.Mesh(g,m);const piv=new THREE.Group();piv.position.set(-7.5+i*3,10,-4);piv.add(cone);scene.add(piv);beams.push({piv,m,ph:i*1.3})}
  // lasers
  const lasers=[];for(let i=0;i<8;i++){const m=new THREE.MeshBasicMaterial({color:[0x50ff78,0x33e1ff,0xff2ec4][i%3],transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false});const g=new THREE.CylinderGeometry(.025,.025,30,4);g.translate(0,15,0);const l=new THREE.Mesh(g,m);l.position.set(i%2?-8.5:8.5,4.5,-6);scene.add(l);lasers.push({l,m,ph:i})}
  // disco ball
  const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.9,2),new THREE.MeshPhongMaterial({color:0x9aa0b8,specular:0xffffff,shininess:120,flatShading:true}));ball.position.set(0,9,-3);scene.add(ball);
  const pls=NEON.slice(0,4).map((c,i)=>{const p=new THREE.PointLight(c,30,18);scene.add(p);return p});
  const wire=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.4),new THREE.MeshBasicMaterial({color:0x888888}));wire.position.set(0,10,-3);scene.add(wire);
  function eq(t,b,dim){eg.fillStyle='#160636';eg.fillRect(0,0,256,128);const gr=eg.createLinearGradient(0,0,256,128);gr.addColorStop(0,'rgba(120,30,200,.5)');gr.addColorStop(1,'rgba(200,20,120,.5)');eg.fillStyle=gr;eg.fillRect(0,0,256,128);
    const e=1-(b%1);for(let i=0;i<24;i++){const h=(8+Math.abs(Math.sin(t*5+i*.6))*70)*(.45+.55*dim)*(1+e*.3);eg.fillStyle='#'+NEON[i%6].getHexString();eg.globalAlpha=.85;eg.fillRect(6+i*10.4,120-h,7,h)}eg.globalAlpha=1;etex.needsUpdate=true}
  return{...B,render(t,info={}){const b=info.beat||t*2.1,sec=info.section||'drop',drop=sec==='drop',dim=sec==='break'?.35:sec==='build'?(b%1<.5?1:.4):1,bi=Math.floor(b),pat=Math.floor(b/4)%4,rain=info.rainbow>0;
    camera.position.set(Math.sin(t*.12)*1.1,6.2+Math.sin(t*.2)*.15,11.5+Math.sin(t*.09)*.4);camera.lookAt(look);
    for(let i=0;i<NZ;i++)for(let j=0;j<NX;j++){let on;if(pat===0)on=(i+j+bi)%2===0;else if(pat===1)on=(i+bi)%3===0;else if(pat===2)on=Math.abs(j-4.5)<=1+((bi%4));else on=((i*7+j*13+bi*5)%5)<2;
      if(rain){col.setHSL(((j*40+i*20+t*120)%360)/360,.9,.55)}else if(on){col.copy(NEON[(i+j+Math.floor(b/2))%6]).multiplyScalar(dim)}else col.copy(dark);tiles.setColorAt(i*NX+j,col)}tiles.instanceColor.needsUpdate=true;
    let k=0;for(let s=0;s<2;s++)for(let r=0;r<PR;r++)for(let c=0;c<PC;c++){const v=Math.sin(t*3+r*.5+c*.8+s*2)+Math.sin(b*Math.PI*.5+r*.3);pil.setColorAt(k++,v>.4*(2-dim)?NEON[(r+c+bi)%6]:dark)}pil.instanceColor.needsUpdate=true;
    const sp=sec==='break'?.4:sec==='build'?1.6:1;beams.forEach((bm,i)=>{bm.piv.rotation.z=Math.sin(t*(.7+i*.15)*sp+bm.ph)*.6;bm.piv.rotation.x=Math.sin(t*.5+bm.ph)*.3;bm.m.uniforms.k.value=(drop?.75:.45)*dim;bm.m.uniforms.col.value.copy(NEON[(i+Math.floor(b/4))%6])});
    const lz=drop||info.lasers>0;lasers.forEach(o=>{o.l.visible=lz&&!info.lite;o.l.rotation.z=(o.ph%2?-1:1)*(.9+Math.sin(t*1.7+o.ph)*.5);o.l.rotation.x=Math.sin(t+o.ph)*.4});
    const disco=info.disco>0;ball.position.y=disco?8:9;ball.scale.setScalar(disco?1.5:1);ball.rotation.y=t*.8;wire.scale.y=disco?2:1;pls.forEach((p,i)=>{const an=t*1.2+i*Math.PI/2;p.position.set(Math.cos(an)*3,9+Math.sin(t+i),-3+Math.sin(an)*3);p.intensity=(disco?60:30)*dim});
    eq(t,b,dim);B.renderer.render(scene,camera)}}}


/* ---------------- shared bits ---------------- */
function beamMaterial(c){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{col:{value:new THREE.Color(c)},k:{value:.5}},
  vertexShader:'varying float vy;void main(){vy=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 col;uniform float k;varying float vy;void main(){gl_FragColor=vec4(col*k*pow(vy,1.6)*.55,1.);}'})}
function beam(len,rad,c){const g=new THREE.ConeGeometry(rad,len,20,1,true);g.translate(0,-len/2,0);const m=beamMaterial(c);const cone=new THREE.Mesh(g,m);const piv=new THREE.Group();piv.add(cone);return{piv,m}}
function eqScreen(w,h){const ec=document.createElement('canvas');ec.width=256;ec.height=128;const eg=ec.getContext('2d'),tex=new THREE.CanvasTexture(ec);tex.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));const cols=['#ff4d6d','#4cc9f0','#b8f35e','#f72585','#ffd166','#7b2cbf'];
  return{mesh,draw(t,boost){const g=eg.createLinearGradient(0,0,256,128);g.addColorStop(0,'#3a0ca3');g.addColorStop(1,'#f72585');eg.fillStyle=g;eg.fillRect(0,0,256,128);
    for(let i=0;i<20;i++){const hh=(10+Math.abs(Math.sin(t*4+i*.7))*70)*(1+boost*.3);eg.fillStyle='rgba(255,255,255,.35)';eg.fillRect(8+i*12.4,120-hh,8,hh)}tex.needsUpdate=true}}}
function starField(n,r){const g=new THREE.BufferGeometry(),A=new Float32Array(n*3);for(let i=0;i<n;i++){const az=Math.random()*Math.PI,el=rand(.12,1.3);A.set([Math.cos(az)*r*Math.cos(el),Math.sin(el)*r*.6+15,-Math.sin(az)*r*Math.cos(el)],i*3)}g.setAttribute('position',new THREE.BufferAttribute(A,3));
  return new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.2,transparent:true,opacity:.8,fog:false}))}

/* ---------------- concert arena (Star Arena Concert) ---------------- */
function arena(lite){
  const look=new THREE.Vector3(0,3,-2),B=base(lite,50,new THREE.Vector3(0,4.2,14),look),{scene,camera}=B;camera.setViewOffset(W,H,0,180,W,H);
  scene.background=new THREE.Color(0x05020f);scene.fog=new THREE.Fog(0x0d0626,18,60);scene.add(new THREE.AmbientLight(0x5a3d9a,.7));
  const key=new THREE.SpotLight(0xffffff,60,40,.6,.5);key.position.set(0,9,4);key.target.position.set(0,1,-6);scene.add(key,key.target);
  const NEON=[0xff4d6d,0x4cc9f0,0xb8f35e,0xf72585,0xffd166,0x7b2cbf].map(c=>new THREE.Color(c));
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,60),new THREE.MeshStandardMaterial({color:0x120c26,roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.z=4;scene.add(floor);
  const stage=new THREE.Mesh(new THREE.BoxGeometry(16,1.2,6),new THREE.MeshStandardMaterial({color:0x1d1640,roughness:.6}));stage.position.set(0,.6,-7);scene.add(stage);
  const lip=new THREE.Mesh(new THREE.BoxGeometry(16,.08,.08),new THREE.MeshBasicMaterial({color:0xf72585}));lip.position.set(0,1.18,-3.98);scene.add(lip);
  const lip2=lip.clone();lip2.material=new THREE.MeshBasicMaterial({color:0x4cc9f0});lip2.position.y=.5;scene.add(lip2);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(40,20),new THREE.MeshStandardMaterial({color:0x0c0720,roughness:1}));back.position.set(0,8,-10);scene.add(back);
  const led=eqScreen(6.2,3.4);led.mesh.position.set(0,4.4,-8.9);scene.add(led.mesh);const frame=new THREE.Mesh(new THREE.BoxGeometry(6.7,3.9,.1),new THREE.MeshBasicMaterial({color:0x000000}));frame.position.set(0,4.4,-8.97);scene.add(frame);
  // side LED columns + speakers
  const colTex=[];[-1,1].forEach(sd=>{const spk=new THREE.Mesh(new THREE.BoxGeometry(1.6,4.2,1.2),new THREE.MeshStandardMaterial({color:0x111111,roughness:.5}));spk.position.set(sd*6.3,3.3,-6.5);scene.add(spk);
    for(let k=0;k<3;k++){const cone=new THREE.Mesh(new THREE.CircleGeometry(.5,24),new THREE.MeshStandardMaterial({color:0x2b2b2b,metalness:.4,roughness:.4}));cone.position.set(sd*6.3,1.9+k*1.4,-5.89);scene.add(cone);colTex.push(cone)}});
  const PR=12,PC=3,pil=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,.3,.05),new THREE.MeshBasicMaterial(),2*PR*PC),m4=new THREE.Matrix4(),dark=new THREE.Color(0x1a1040);let pi=0;
  [-1,1].forEach(s=>{for(let r=0;r<PR;r++)for(let c=0;c<PC;c++){m4.makeTranslation(s*4.4+(c-1)*.38,2.6+r*.38,-8.85);pil.setMatrixAt(pi,m4);pil.setColorAt(pi,dark);pi++}});scene.add(pil);
  // truss + beams
  const truss=new THREE.Mesh(new THREE.BoxGeometry(18,.35,.35),new THREE.MeshStandardMaterial({color:0x495057,metalness:.6,roughness:.4}));truss.position.set(0,8.6,-6);scene.add(truss);
  const beams=[];for(let i=0;i<6;i++){const b=beam(13,1.7,NEON[i]);b.piv.position.set(-7.5+i*3,8.4,-6);scene.add(b.piv);beams.push(b)}
  const lasers=[];for(let i=0;i<6;i++){const m=new THREE.MeshBasicMaterial({color:[0x50ff78,0x4cc9f0,0xf72585][i%3],transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false});const g=new THREE.CylinderGeometry(.025,.025,40,4);g.translate(0,20,0);const l=new THREE.Mesh(g,m);l.position.set(i%2?-6.8:6.8,1.3,-5);scene.add(l);lasers.push({l,ph:i})}
  // crowd phone lights in the far stands
  const cr=new THREE.BufferGeometry(),CA=new Float32Array(500*3);for(let i=0;i<500;i++){const sd=Math.random()<.5?-1:1;CA.set([sd*rand(9,20),rand(1,9),rand(-9,8)],i*3)}cr.setAttribute('position',new THREE.BufferAttribute(CA,3));
  const crM=new THREE.PointsMaterial({color:0xfff3b0,size:.12,transparent:true,opacity:.8});scene.add(new THREE.Points(cr,crM));
  const fx=new THREE.Group();scene.add(fx);
  return{...B,render(t,info={}){const fin=info.finale,boost=info.boost||0;camera.position.x=Math.sin(t*.12)*.5;camera.lookAt(look);
    beams.forEach((b,i)=>{b.piv.rotation.z=Math.sin(t*(.8+i*.13)+i)*.5+(fin?Math.sin(t*6+i)*.3:0);b.piv.rotation.x=Math.sin(t*.5+i)*.25;b.m.uniforms.k.value=fin?.9:.55});
    lasers.forEach(o=>{o.l.visible=!lite;o.l.rotation.z=(o.ph%2?-1:1)*(.7+Math.sin(t*1.1+o.ph)*.5);o.l.rotation.x=-.4+Math.sin(t*.7+o.ph)*.3});
    let k=0;for(let s=0;s<2;s++)for(let r=0;r<PR;r++)for(let c=0;c<PC;c++){const v=Math.sin(t*3+r*.5+c*.8+s*2);pil.setColorAt(k++,v>.2?NEON[(r+c+Math.floor(t*2))%6]:dark)}pil.instanceColor.needsUpdate=true;
    colTex.forEach((c,i)=>c.scale.setScalar(1+Math.abs(Math.sin(t*8+i))*.08));crM.opacity=.5+.3*Math.sin(t*2);led.draw(t,boost);B.renderer.render(scene,camera)}}}

/* ---------------- red carpet premiere ---------------- */
function premiere(lite){
  const look=new THREE.Vector3(0,2,-4),B=base(lite,50,new THREE.Vector3(0,5.5,16),look),{scene,camera}=B;camera.setViewOffset(W,H,0,113,W,H);
  scene.background=gradTex([[0,'#05030c'],[.6,'#1a0b2e'],[1,'#3a1030']]);scene.fog=new THREE.Fog(0x1a0b20,30,90);scene.add(starField(lite?150:400,120));
  scene.add(new THREE.AmbientLight(0x6a4a6a,.8));const front=new THREE.DirectionalLight(0xffe0b0,1.6);front.position.set(4,8,14);scene.add(front);
  const gold=new THREE.MeshStandardMaterial({color:0xd4a017,metalness:.8,roughness:.3,emissive:0x3a2a00}),red=new THREE.MeshStandardMaterial({color:0x5c0f1f,roughness:.7});
  // searchlights
  const sl=[];[-1,1].forEach(sd=>{const b=beam(70,4,0xfff2cc);b.piv.position.set(sd*10,0,-14);b.piv.rotation.x=Math.PI;scene.add(b.piv);sl.push({...b,sd})});
  // theatre facade
  const fac=new THREE.Mesh(new THREE.BoxGeometry(18,10,2),red);fac.position.set(0,5,-8);scene.add(fac);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(18.6,.5,2.4),gold);roof.position.set(0,10.1,-8);scene.add(roof);
  const band=new THREE.Mesh(new THREE.BoxGeometry(18.2,.18,2.1),gold);band.position.set(0,7.6,-8);scene.add(band);
  [-6.2,-2.4,2.4,6.2].forEach(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.28,.32,7.6,16),gold);c.position.set(x,3.8,-6.85);scene.add(c)});
  // windows on the facade
  const winM=new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:.55});for(let r=0;r<2;r++)for(const x of[-7.8,-4.3,4.3,7.8]){const w=new THREE.Mesh(new THREE.PlaneGeometry(1,1.3),winM);w.position.set(x,6.2+r*1.9-(r?0:0),-6.98);if(r===1)scene.add(w)}
  // marquee + bulbs
  const mq=new THREE.Mesh(new THREE.BoxGeometry(7.8,1.8,.6),new THREE.MeshStandardMaterial({color:0x14080c,roughness:.5}));mq.position.set(0,4.9,-6.5);scene.add(mq);
  const mqb=new THREE.Mesh(new THREE.BoxGeometry(8.1,2.1,.5),gold);mqb.position.set(0,4.9,-6.62);scene.add(mqb);
  const NB=44,bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial(),NB),m4=new THREE.Matrix4(),on=new THREE.Color(0xffd166),off=new THREE.Color(0x5c4a1a);
  for(let i=0;i<NB;i++){const t=i/NB*2*(7.9+2.0);let x,y;const p=t;if(p<7.9){x=-3.95+p;y=5.95}else if(p<9.9){x=3.95;y=5.95-(p-7.9)}else if(p<17.8){x=3.95-(p-9.9);y=3.95}else{x=-3.95;y=3.95+(p-17.8)}m4.makeTranslation(x,y,-6.18);bulbs.setMatrixAt(i,m4)}scene.add(bulbs);
  // door recess + poster frames
  const door=new THREE.Mesh(new THREE.BoxGeometry(2.6,2.7,.2),gold);door.position.set(0,1.35,-6.95);scene.add(door);
  const doorIn=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.4),new THREE.MeshBasicMaterial({color:0x3a0c17}));doorIn.position.set(0,1.25,-6.84);scene.add(doorIn);
  [-4.4,4.4].forEach(x=>{const f=new THREE.Mesh(new THREE.BoxGeometry(1.9,2.6,.15),gold);f.position.set(x,2.5,-6.95);scene.add(f);const inn=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.3),new THREE.MeshBasicMaterial({color:0x14080c}));inn.position.set(x,2.5,-6.86);scene.add(inn)});
  // ground, steps, carpet, stanchions
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(80,60),new THREE.MeshStandardMaterial({color:0x1c0a10,roughness:.9}));ground.rotation.x=-Math.PI/2;ground.position.z=10;scene.add(ground);
  for(let i=0;i<3;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(5-i*.6,.12,.5),new THREE.MeshStandardMaterial({color:0x7a1528}));st.position.set(0,.06+i*.12,-6.4+(2-i)*.45-.9);scene.add(st)}
  const carpet=new THREE.Mesh(new THREE.PlaneGeometry(1.9,24),new THREE.MeshStandardMaterial({color:0xa4161a,roughness:.8,emissive:0x2a0000}));carpet.rotation.x=-Math.PI/2;carpet.position.set(0,.02,5);scene.add(carpet);
  [-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.PlaneGeometry(.08,24),new THREE.MeshBasicMaterial({color:0xffd166}));e.rotation.x=-Math.PI/2;e.position.set(sd*.97,.03,5);scene.add(e)});
  const rope=new THREE.MeshStandardMaterial({color:0x7a1528,roughness:.6});
  [-1.7,1.7].forEach(x=>{for(let z=-5.5;z<14;z+=2.4){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,1,10),gold);p.position.set(x,.5,z);scene.add(p);const k=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),gold);k.position.set(x,1.02,z);scene.add(k);
    const cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,.95,z),new THREE.Vector3(x,.55,z+1.2),new THREE.Vector3(x,.95,z+2.4));scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv,12,.04,6),rope))}});
  // flanking buildings with lit windows
  const wc=document.createElement('canvas');wc.width=64;wc.height=128;const wg=wc.getContext('2d');wg.fillStyle='#160a20';wg.fillRect(0,0,64,128);for(let y=6;y<128;y+=16)for(let x=6;x<64;x+=16){wg.fillStyle=Math.random()<.45?'rgba(255,214,102,.75)':'rgba(255,255,255,.06)';wg.fillRect(x,y,8,10)}
  const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;[-1,1].forEach(sd=>{for(let k=0;k<2;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(5,9+k*4,5),new THREE.MeshBasicMaterial({map:wt}));b.position.set(sd*(13+k*5),(9+k*4)/2,-9-k*6);scene.add(b)}});
  return{...B,render(t,info={}){camera.position.x=Math.sin(t*.1)*.6;camera.lookAt(look);
    sl.forEach(o=>{o.piv.rotation.z=o.sd*(.35+Math.sin(t*.4+o.sd)*.3);o.m.uniforms.k.value=.35});
    for(let i=0;i<NB;i++)bulbs.setColorAt(i,(Math.floor(t*6)+i)%3!==0?on:off);bulbs.instanceColor.needsUpdate=true;B.renderer.render(scene,camera)}}}

export function create(kind,opts={}){const l=!!opts.lite;return kind==='club'?club(l):kind==='arena'?arena(l):kind==='premiere'?premiere(l):park(l)}
