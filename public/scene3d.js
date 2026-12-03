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

export function create(kind,opts={}){return kind==='club'?club(!!opts.lite):park(!!opts.lite)}
