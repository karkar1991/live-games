/* Talent-show theatre: stage, golden buzzer, judges, seats, backstage lane.
   Uses the shared three r170 build. Profile photos are Person meshes, not part of this file. */
import * as THREE from '../../vendor/three170/three.module.js';
import { canvasTex, makeCanvas } from '../../station3d/js/util.js';

const GOLD = 0xf5c542;

let fastMat = false;
function mat(color, extra = {}) {
  const emissive = extra.emissive || 0x000000;
  const emissiveIntensity = extra.emissiveIntensity || 0;
  if (fastMat) return new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity });
  return new THREE.MeshStandardMaterial({ color, roughness: extra.roughness ?? 0.5, metalness: extra.metalness ?? 0.08, emissive, emissiveIntensity });
}
function paintPlate(name, guest) {
  const c = makeCanvas(256, 64), g = c.getContext('2d');
  g.fillStyle = guest ? '#6a4a08' : '#241536';
  g.fillRect(0, 0, 256, 64);
  g.strokeStyle = guest ? '#ffe08a' : '#f0c14a';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 244, 52);
  g.fillStyle = '#fff8e8';
  g.font = '700 30px Fredoka, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(name || '').toUpperCase().slice(0, 12), 128, 34);
  return c;
}
function cartoonFace(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  const eye = (x) => {
    g.fillStyle = '#1b1030';
    g.beginPath(); g.ellipse(x, 118, 14, 18, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(x + 4, 112, 5, 0, Math.PI * 2); g.fill();
  };
  eye(92); eye(164);
  g.strokeStyle = '#1b1030'; g.lineWidth = 8; g.lineCap = 'round';
  if (kind === 'otto') {
    g.beginPath(); g.arc(128, 156, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = '#5a4030';
    g.beginPath(); g.ellipse(128, 150, 30, 12, 0, 0, Math.PI * 2); g.fill();
  } else {
    g.beginPath(); g.arc(128, 158, 22, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,120,150,.5)';
    g.beginPath(); g.ellipse(78, 150, 16, 10, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(178, 150, 16, 10, 0, 0, Math.PI * 2); g.fill();
  }
  if (kind === 'mira') {
    g.lineWidth = 8;
    g.beginPath(); g.arc(92, 118, 28, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(164, 118, 28, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(120, 118); g.lineTo(136, 118); g.stroke();
  }
  return canvasTex(c);
}
function checkTex() {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  g.fillStyle = '#1f8a4c';
  g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(34, 66); g.lineTo(56, 90); g.lineTo(96, 40); g.stroke();
  return canvasTex(c);
}

const JUDGES = [
  { name: 'MIRA', x: -2.05, suit: 0xe4589a, hair: 0x3a2418, kind: 'mira' },
  { name: 'OTTO', x: 0, suit: 0x3aa0c8, hair: 0x2c211c, kind: 'otto' },
  { name: 'LILA', x: 2.05, suit: 0xf0a202, hair: 0x6a3418, kind: 'lila' }
];

export function buildWorld(scene, low) {
  fastMat = !!low;
  scene.background = new THREE.Color(0x140818);
  scene.fog = new THREE.Fog(0x140818, 18, 42);

  scene.add(new THREE.HemisphereLight(0xfff3e6, 0x2a143c, low ? 1.45 : 1.15));
  scene.add(new THREE.AmbientLight(low ? 0xfff6ea : 0x7a6298, low ? 0.55 : 0.62));
  const key = new THREE.DirectionalLight(0xfff6e4, low ? 2.2 : 2.4);
  key.position.set(-3, 10, 6);
  scene.add(key);
  const spots = [];
  let buzzerLight = null;
  if (!low) {
    const spotKey = new THREE.SpotLight(0xfff6e4, 70, 36, 0.72, 0.45, 1);
    spotKey.position.set(0.2, 9.4, -1);
    spotKey.target.position.set(0, 1.8, -4);
    scene.add(spotKey, spotKey.target);
    [[-2.6, 0xff4d8d], [0.2, 0xffd76a], [2.7, 0x49d6ff]].forEach(([x, color]) => {
      const s = new THREE.SpotLight(color, 34, 26, 0.55, 0.55, 1);
      s.position.set(x, 8.2, -3);
      s.target.position.set(x * 0.25, 1.6, -4.2);
      scene.add(s, s.target);
      spots.push(s);
    });
    buzzerLight = new THREE.PointLight(GOLD, 8, 10, 2);
    buzzerLight.position.set(0, 2.8, -5);
    scene.add(buzzerLight);
  }

  const beams = [];
  if (!low) {
    const beamMat = (color) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { col: { value: new THREE.Color(color) }, k: { value: 0.4 } },
      vertexShader: 'varying float vy;void main(){vy=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 col;uniform float k;varying float vy;void main(){gl_FragColor=vec4(col*k*pow(vy,1.5)*.55,1.);}'
    });
    [[-2.6, 0xff4d8d], [0, 0xffd76a], [2.6, 0x49d6ff]].forEach(([x, color], i) => {
      const geo = new THREE.ConeGeometry(1.05, 8.5, 16, 1, true);
      geo.translate(0, -4.25, 0);
      const m = beamMat(color);
      const cone = new THREE.Mesh(geo, m);
      const piv = new THREE.Group();
      piv.position.set(x, 7.8, -4.2);
      piv.add(cone);
      scene.add(piv);
      beams.push({ piv, m, ph: i });
    });
  }

  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 40), mat(0x2a1024, { roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);
  const aisle = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 8), mat(0x6a1838, { emissive: 0x2a0814, emissiveIntensity: 0.35, roughness: 0.75 }));
  aisle.rotation.x = -Math.PI / 2;
  aisle.position.set(0, 0.02, 3.6);
  scene.add(aisle);

  const goldMat = mat(GOLD, { emissive: 0xaa7a10, emissiveIntensity: 0.45, metalness: 0.72, roughness: 0.28 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.7, 4.2), mat(0x3a2068, { emissive: 0x1a0840, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.16 }));
  deck.position.set(0, 0.85, -4.5);
  scene.add(deck);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, 0.12), mat(GOLD, { emissive: GOLD, emissiveIntensity: 0.85, metalness: 0.6, roughness: 0.25 }));
  lip.position.set(0, 1.22, -2.38);
  scene.add(lip);
  [-1, 1].forEach((s) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 5.2, 0.32), goldMat);
    pillar.position.set(s * 3.35, 2.6, -2.4);
    scene.add(pillar);
  });
  const arch = new THREE.Mesh(new THREE.BoxGeometry(7, 0.28, 0.32), goldMat);
  arch.position.set(0, 5.25, -2.4);
  scene.add(arch);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), mat(0x9a1d45, { emissive: 0x3a0618, emissiveIntensity: 0.28, roughness: 0.8 }));
  curtain.position.set(0, 3.5, -6.9);
  scene.add(curtain);

  const screenC = makeCanvas(640, 320);
  const screenTex = canvasTex(screenC);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), new THREE.MeshBasicMaterial({ map: screenTex }));
  screen.position.set(0, 4.15, -6.78);
  scene.add(screen);
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(4.7, 2.45, 0.08), goldMat);
  screenFrame.position.set(0, 4.15, -6.84);
  scene.add(screenFrame);

  const buzzer = new THREE.Group();
  buzzer.position.set(0, 1.22, -5.2);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.34, 20), goldMat);
  ped.position.y = 0.18;
  buzzer.add(ped);
  const btn = new THREE.Group();
  btn.position.y = 0.62;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, low ? 16 : 24, low ? 12 : 16), mat(0xffdf6a, { emissive: 0xffb000, emissiveIntensity: 0.9, metalness: 0.62, roughness: 0.22 }));
  dome.scale.y = 0.62;
  btn.add(dome);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat(0xfff6d0, { emissive: 0xfff1b0, emissiveIntensity: 1, metalness: 0.2, roughness: 0.2 }));
  star.position.y = 0.4;
  btn.add(star);
  const topC = makeCanvas(256, 256);
  const tg = topC.getContext('2d');
  tg.fillStyle = '#f6c431'; tg.beginPath(); tg.arc(128, 128, 120, 0, Math.PI * 2); tg.fill();
  tg.strokeStyle = '#fff4c4'; tg.lineWidth = 10; tg.stroke();
  tg.fillStyle = '#6a3d00'; tg.textAlign = 'center'; tg.textBaseline = 'middle';
  tg.font = '700 46px Fredoka, sans-serif'; tg.fillText('GOLD', 128, 108);
  tg.font = '700 30px Fredoka, sans-serif'; tg.fillText('BUZZER', 128, 154);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ map: canvasTex(topC) }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.46;
  btn.add(top);
  buzzer.add(btn);
  const bulbs = [];
  const bulbN = low ? 8 : 12;
  for (let i = 0; i < bulbN; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xfff1c4, { emissive: 0xffd76a, emissiveIntensity: 0.8 }));
    const a = (i / bulbN) * Math.PI * 2;
    bulb.position.set(Math.cos(a) * 0.86, 0.38, Math.sin(a) * 0.86);
    buzzer.add(bulb);
    bulbs.push(bulb);
  }
  scene.add(buzzer);
  const fist = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), mat(0xffd3b6, { roughness: 0.5 }));
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.28, 8), goldMat);
  cuff.position.y = 0.28;
  fist.add(cuff);
  fist.position.set(0.1, 4.6, -5.2);
  fist.visible = false;
  scene.add(fist);

  const faces = { mira: cartoonFace('mira'), otto: cartoonFace('otto'), lila: cartoonFace('lila') };
  const markTex = checkTex();
  const judges = JUDGES.map((d) => {
    const g = new THREE.Group();
    g.position.set(d.x, 0, -0.85);
    const suit = mat(d.suit, { roughness: 0.42 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.42, 3, low ? 6 : 8), suit);
    body.position.y = 1.02;
    g.add(body);
    const arm = (x) => {
      const piv = new THREE.Group();
      piv.position.set(x, 1.22, 0);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 2, 6), suit);
      m.position.y = -0.2;
      piv.add(m);
      g.add(piv);
      return piv;
    };
    const armL = arm(-0.4), armR = arm(0.4);
    const skin = mat(d.kind === 'otto' ? 0xf0c29a : 0xffd3b6, { roughness: 0.55 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, low ? 10 : 16, low ? 8 : 12), skin);
    head.position.y = 1.7;
    g.add(head);
    const faceMat = new THREE.MeshBasicMaterial({ map: faces[d.kind], transparent: true });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), faceMat);
    face.position.set(0, 1.7, 0.24);
    g.add(face);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(d.kind === 'otto' ? 0.2 : 0.18, 10, 8), mat(d.hair, { roughness: 0.75 }));
    hair.position.set(0, d.kind === 'otto' ? 1.88 : 1.94, 0);
    hair.scale.set(1.15, d.kind === 'otto' ? 0.5 : 0.7, 1);
    g.add(hair);
    const plateC = paintPlate(d.name, false);
    const plateMat = new THREE.MeshBasicMaterial({ map: canvasTex(plateC) });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.23), plateMat);
    plate.position.set(0, 0.72, 0.42);
    g.add(plate);
    const crown = new THREE.Group();
    crown.position.y = 2.08;
    crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.08, 8), goldMat));
    [-0.12, 0, 0.12].forEach((x, i) => {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, i === 1 ? 0.2 : 0.14, 5), goldMat);
      tip.position.set(x, 0.12, 0);
      crown.add(tip);
    });
    crown.visible = false;
    g.add(crown);
    const guestSpr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    guestSpr.scale.set(1.25, 1.25, 1);
    guestSpr.position.set(0, 1.45, 0.28);
    guestSpr.visible = false;
    g.add(guestSpr);
    const check = new THREE.Sprite(new THREE.SpriteMaterial({ map: markTex, transparent: true, depthTest: false }));
    check.position.set(0, 2.25, 0.2);
    check.scale.set(0.55, 0.55, 1);
    check.visible = false;
    g.add(check);
    scene.add(g);
    return { g, face, faceMat, plateMat, crown, check, armL, armR, name: d.name, home: faces[d.kind], body, head, hair, art: null, guestSpr };
  });
  const loader = new THREE.TextureLoader();
  judges.forEach((j, i) => {
    loader.load('/assets/talent/judge' + (i + 1) + '.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      const img = tex.image;
      const aspect = img && img.width && img.height ? img.width / img.height : 0.8;
      const h = 2.05;
      spr.scale.set(h * aspect, h, 1);
      spr.position.set(0, 1.15, 0.2);
      j.g.add(spr);
      j.art = spr;
      j.body.visible = j.head.visible = j.hair.visible = j.face.visible = false;
      j.armL.visible = j.armR.visible = false;
    });
  });

  const desk = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.7, 1.05), mat(0x4a2c1c, { roughness: 0.65 }));
  desk.position.set(0, 0.42, -0.15);
  scene.add(desk);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(6.45, 0.08, 1.15), goldMat);
  deskTop.position.set(0, 0.8, -0.15);
  scene.add(deskTop);

  const audSlots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    audSlots.push({ x: (c - 2) * 0.86, y: 0.42, z: 1.85 + r * 1.05 });
  }
  const chair = new THREE.InstancedMesh(new THREE.BoxGeometry(0.58, 0.1, 0.42), mat(0x7a1a3a, { roughness: 0.7 }), audSlots.length);
  const back = new THREE.InstancedMesh(new THREE.BoxGeometry(0.58, 0.42, 0.08), chair.material, audSlots.length);
  const dummy = new THREE.Object3D();
  audSlots.forEach((s, i) => {
    dummy.position.set(s.x, 0.36, s.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    chair.setMatrixAt(i, dummy.matrix);
    dummy.position.set(s.x, 0.62, s.z + 0.18); dummy.updateMatrix();
    back.setMatrixAt(i, dummy.matrix);
  });
  scene.add(chair, back);

  const queueSlots = [];
  for (let i = 0; i < 6; i++) queueSlots.push({ x: (i - 2.5) * 0.72, y: 0, z: 4.45 });
  const lane = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 1.05), mat(0x24102e, { emissive: 0x180828, emissiveIntensity: 0.4 }));
  lane.position.set(0, 0.05, 4.45);
  scene.add(lane);
  const signC = makeCanvas(512, 96);
  const sg = signC.getContext('2d');
  sg.fillStyle = '#1a1030'; sg.fillRect(0, 0, 512, 96);
  sg.strokeStyle = '#f0c14a'; sg.lineWidth = 8; sg.strokeRect(6, 6, 500, 84);
  sg.fillStyle = '#ffe9a8'; sg.font = '700 42px Fredoka, sans-serif';
  sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.fillText('BACKSTAGE  ·  AUDITION', 256, 50);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.58), new THREE.MeshBasicMaterial({ map: canvasTex(signC) }));
  sign.position.set(0, 1.72, 4.05);
  scene.add(sign);

  const finaleXs = (n) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push((n <= 1 ? 0 : (i - (n - 1) / 2) * Math.min(1.15, 5.2 / n)));
    return out;
  };
  const orbs = [0xffd76a, 0xff4d8d, 0x49d6ff].map((color) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color }));
    m.visible = false;
    scene.add(m);
    return m;
  });

  function paint(info) {
    const g = screenC.getContext('2d');
    const gold = info.mode === 'gold' || info.mode === 'final';
    const grd = g.createLinearGradient(0, 0, 0, 320);
    grd.addColorStop(0, gold ? '#5a3a08' : '#2a1460');
    grd.addColorStop(1, gold ? '#140818' : '#12081f');
    g.fillStyle = grd; g.fillRect(0, 0, 640, 320);
    g.strokeStyle = gold ? '#ffd76a' : '#f2c14e';
    g.lineWidth = 16; g.strokeRect(12, 12, 616, 296);
    if (info.face) {
      g.save(); g.beginPath(); g.arc(150, 168, 78, 0, Math.PI * 2); g.clip();
      g.drawImage(info.face, 72, 90, 156, 156); g.restore();
      g.strokeStyle = '#ffe9a8'; g.lineWidth = 8;
      g.beginPath(); g.arc(150, 168, 78, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = gold ? '#ffe08a' : '#fff6ea';
    g.font = '700 42px Fredoka, sans-serif';
    g.textAlign = info.face ? 'left' : 'center';
    g.textBaseline = 'middle';
    const tx = info.face ? 250 : 320;
    g.fillText(String(info.title || '').slice(0, 18), tx, info.sub ? 150 : 168);
    if (info.sub) {
      g.font = '600 28px Fredoka, sans-serif';
      g.fillStyle = '#ffd76a';
      g.fillText(String(info.sub).slice(0, 26), tx, 198);
    }
    screenTex.needsUpdate = true;
  }
  function setJudge(i, name, guest, tex) {
    const j = judges[i];
    const posed = !!(j.art && j.art.parent);
    j.faceMat.map = guest && tex ? tex : j.home;
    j.faceMat.needsUpdate = true;
    const showMesh = !guest && !posed;
    j.face.visible = showMesh;
    if (j.art) j.art.visible = !guest;
    j.body.visible = j.head.visible = j.hair.visible = showMesh;
    j.armL.visible = j.armR.visible = showMesh;
    if (j.guestSpr) {
      j.guestSpr.visible = !!(guest && tex);
      if (guest && tex) { j.guestSpr.material.map = tex; j.guestSpr.material.needsUpdate = true; }
    }
    j.crown.visible = !!guest;
    const canv = paintPlate(name, !!guest);
    j.plateMat.map.image = canv;
    j.plateMat.map.needsUpdate = true;
  }
  function tick(t, view) {
    const hot = Math.max(0, Math.min(1, view.slam || 0));
    btn.scale.y = 1 - hot * 0.62;
    btn.position.y = 0.62 - hot * 0.16;
    dome.material.emissiveIntensity = 0.75 + Math.sin(t * 3) * 0.15 + hot * 1.4;
    if (buzzerLight) buzzerLight.intensity = 6 + hot * 22 + (view.spotlight ? 8 : 0) + (view.applause || 0) * 6;
    star.rotation.y = t * 1.5;
    bulbs.forEach((b, i) => { b.material.emissiveIntensity = (Math.sin(t * 5 + i) > 0 ? 1.1 : 0.25) + hot; });
    fist.visible = hot > 0.02;
    fist.position.y = 4.5 - Math.sin(hot * Math.PI) * 2.45;
    spots.forEach((s) => { s.intensity = 32 + (view.applause || 0) * 28 + (view.spotlight ? 18 : 0); });
    key.intensity = (low ? 2.1 : 2.4) + (view.spotlight ? 0.7 : 0) + (view.finale ? 0.4 : 0) + hot * 0.5;
    beams.forEach((b, i) => {
      b.piv.rotation.z = Math.sin(t * (0.4 + i * 0.08) + b.ph) * 0.32;
      b.m.uniforms.k.value = 0.25 + (view.applause || 0) * 0.4 + (view.spotlight ? 0.25 : 0) + hot * 0.35;
    });
    const clap = (view.applause || 0) > 0.28 || view.finale;
    judges.forEach((j, i) => {
      j.g.position.y = Math.sin(t * 1.6 + i) * 0.012;
      j.armL.rotation.z = clap ? 0.15 : 0.9;
      j.armR.rotation.z = clap ? -0.15 : -0.9;
      j.armL.rotation.x = clap ? -2.2 + Math.sin(t * 8 + i) * 0.35 : -0.4;
      j.armR.rotation.x = (i === 1 && hot > 0.02) ? -hot * 1.2 : (clap ? -2.2 + Math.sin(t * 8 + i + 1) * 0.35 : -0.4);
      if (view.finale) j.g.rotation.x = Math.sin((view.finaleT % 3.2) / 3.2 * Math.PI) * (view.finaleT % 3.2 < 1.4 ? 0.18 : 0);
      else j.g.rotation.x = 0;
    });
    const showMagic = view.magic;
    orbs.forEach((o, i) => {
      o.visible = !!showMagic;
      if (!showMagic) return;
      const ang = t * 3 + i * 2.1;
      o.position.set(view.magicAt.x + Math.cos(ang) * 0.7, view.magicAt.y + 1.3, view.magicAt.z + Math.sin(ang) * 0.4);
    });
  }

  paint({ title: '3D TALENT SHOW', sub: 'COMMENT TO AUDITION', mode: 'logo' });
  return {
    audSlots, queueSlots, finaleXs, judges, orbs, paint, setJudge, tick,
    stagePoint: { x: 0, y: 1.22, z: -3.35 },
    screenC
  };
}
