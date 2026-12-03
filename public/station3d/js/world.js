// Launch site, sky, clouds, stars, warp streaks.
import * as THREE from '../../vendor/three170/three.module.js';
import { rng, rand, makeHazardTexture, makeGlowTexture, makeCanvas, canvasTex } from './util.js';

export const PAD_TOP = 0.8;
export const TOWER_X = 4.9;
export const ARM_Y = PAD_TOP + 8.0; // deck height at rocket hatch

export function groundHeight(x, z) {
  const r = Math.hypot(x, z);
  if (r < 8) return PAD_TOP;
  if (r > 9.6) return 0;
  return PAD_TOP * (1 - (r - 8) / 1.6);
}

export function buildWorld(scene) {
  const W = {};
  // ---------- sky ----------
  W.skyMat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color(0x2f8cff) }, horizon: { value: new THREE.Color(0xcdeeff) }, bottom: { value: new THREE.Color(0x9fd2f0) },
      space: { value: 0 }, sunDir: { value: new THREE.Vector3(-0.5, 0.55, -0.65).normalize() },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform float space; uniform vec3 sunDir; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = d.y;
        vec3 day = mix(horizon, top, pow(clamp(h,0.,1.),0.55)); day = mix(day, bottom, clamp(-h*3.,0.,1.));
        float s = max(dot(d,sunDir),0.); day += vec3(1.,.92,.75)*(pow(s,600.)*6. + pow(s,12.)*0.22);
        vec3 sp = mix(vec3(0.006,0.008,0.03), vec3(0.03,0.02,0.07), pow(1.-abs(h),4.));
        sp += vec3(0.9,0.85,0.7)*pow(s,900.)*4.0;
        gl_FragColor = vec4(mix(day, sp, space),1.); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), W.skyMat); W.sky.renderOrder = -10; W.sky.frustumCulled = false; scene.add(W.sky);

  // ---------- stars ----------
  const N = 4500, sp = new Float32Array(N * 3), sc = new Float32Array(N * 3), ss = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const u = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 1200;
    sp[i * 3] = s * Math.cos(th) * r; sp[i * 3 + 1] = u * r; sp[i * 3 + 2] = s * Math.sin(th) * r;
    const t = rng(); const c = t < 0.15 ? [1, 0.8, 0.6] : t < 0.35 ? [0.7, 0.8, 1.0] : [1, 1, 1];
    const b = 0.6 + Math.pow(rng(), 6) * 3.5; sc.set([c[0] * b, c[1] * b, c[2] * b], i * 3); ss[i] = 1.5 + Math.pow(rng(), 4) * 5;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aColor', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('aSize', new THREE.BufferAttribute(ss, 1));
  W.starMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute vec3 aColor; attribute float aSize; uniform float uTime; uniform float uPx; varying vec3 vC; void main(){ vC = aColor*(0.75+0.25*sin(uTime*3.0+position.x*0.05)); vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = aSize*uPx; gl_Position = projectionMatrix*mv; gl_Position.z = gl_Position.w*0.9999; }`,
    fragmentShader: `uniform float uOpacity; varying vec3 vC; void main(){ vec2 p = gl_PointCoord-0.5; float d = length(p); float a = smoothstep(0.5,0.0,d); a = a*a; gl_FragColor = vec4(vC*a*uOpacity,1.); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  W.stars = new THREE.Points(sg, W.starMat); W.stars.frustumCulled = false; W.stars.renderOrder = -9; scene.add(W.stars);
  // nebula glows
  const glow = makeGlowTexture();
  W.nebula = new THREE.Group();
  const nebCols = [0x5a2bff, 0xff2b8a, 0x1fa2ff, 0x7a3cff, 0x00c2a8];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.SpriteMaterial({ map: glow, color: nebCols[i % nebCols.length], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
    const s = new THREE.Sprite(m); const a = i / 7 * Math.PI * 2;
    s.position.set(Math.cos(a) * 900, rand(-500, 700), Math.sin(a) * 900); s.scale.setScalar(rand(700, 1300)); s.userData.base = rand(0.12, 0.28); s.renderOrder = -8;
    W.nebula.add(s);
  }
  scene.add(W.nebula);

  // ---------- ground & scenery ----------
  W.site = new THREE.Group(); scene.add(W.site);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(900, 96), new THREE.MeshStandardMaterial({ color: 0x8fd16a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; W.site.add(ground);
  // apron (concrete) around pad
  const apron = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0xc8ccd4, roughness: 0.9 }));
  apron.rotation.x = -Math.PI / 2; apron.position.y = 0.02; apron.receiveShadow = true; W.site.add(apron);
  // pad
  const padMat = new THREE.MeshStandardMaterial({ color: 0xaeb5c2, roughness: 0.85 });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(8, 9.6, PAD_TOP, 64), padMat); pad.position.y = PAD_TOP / 2; pad.receiveShadow = true; pad.castShadow = true; W.site.add(pad);
  const hz = new THREE.Mesh(new THREE.RingGeometry(6.6, 7.3, 96, 1), new THREE.MeshStandardMaterial({ map: makeHazardTexture(), roughness: 0.7 }));
  { const uv = hz.geometry.attributes.uv, pos = hz.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (Math.atan2(v.y, v.x) / (Math.PI * 2) + 0.5) * 8, (v.length() - 6.6) / 0.7); } }
  hz.material.map.repeat.set(1, 1);
  hz.rotation.x = -Math.PI / 2; hz.position.y = PAD_TOP + 0.01; hz.receiveShadow = true; W.site.add(hz);
  const trench = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), new THREE.MeshStandardMaterial({ color: 0x353b48, roughness: 1 }));
  trench.rotation.x = -Math.PI / 2; trench.position.y = PAD_TOP + 0.015; W.site.add(trench);
  // pad edge lights
  W.padLights = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0x113322, emissive: 0x3dffb0, emissiveIntensity: 2 }));
    l.position.set(Math.cos(a) * 7.7, PAD_TOP + 0.05, Math.sin(a) * 7.7); W.site.add(l); W.padLights.push(l);
  }

  // ---------- gantry tower ----------
  const towerMat = new THREE.MeshStandardMaterial({ color: 0xff6b3d, roughness: 0.5, metalness: 0.3 });
  const greyMat = new THREE.MeshStandardMaterial({ color: 0xdfe4ee, roughness: 0.6, metalness: 0.2 });
  W.tower = new THREE.Group(); W.tower.position.set(TOWER_X, PAD_TOP, 0); W.site.add(W.tower);
  const H = 16, hw = 1.15;
  const beam = (x1, y1, z1, x2, y2, z2, t = 0.13, mat = towerMat) => {
    const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.BoxGeometry(t, len, t), mat); m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; W.tower.add(m); return m;
  };
  for (const [x, z] of [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]]) beam(x, 0, z, x, H, z, 0.22);
  for (let y = 0; y <= H; y += 2) {
    beam(-hw, y, -hw, hw, y, -hw); beam(-hw, y, hw, hw, y, hw); beam(-hw, y, -hw, -hw, y, hw); beam(hw, y, -hw, hw, y, hw);
    if (y < H) {
      beam(-hw, y, -hw, hw, y + 2, -hw, 0.09); beam(hw, y, -hw, hw, y + 2, hw, 0.09); beam(hw, y + 2, -hw, hw, y, hw, 0.09);
      if (y >= 2) beam(-hw, y, hw, hw, y + 2, hw, 0.09); // front braces (leave bottom open for walking in)
      beam(-hw, y, -hw, -hw, y + 2, hw, 0.09);
    }
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 2.8), greyMat); roof.position.y = H + 0.15; roof.castShadow = true; W.tower.add(roof);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.5, 8), greyMat); mast.position.y = H + 1.4; W.tower.add(mast);
  W.beaconMat = new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0xff2020, emissiveIntensity: 4 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), W.beaconMat); beacon.position.y = H + 2.7; W.tower.add(beacon);
  // elevator cab
  W.elevMat = new THREE.MeshStandardMaterial({ color: 0x1b2b44, emissive: 0x2fd6ff, emissiveIntensity: 1.2 });
  W.elevator = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.9), W.elevMat); W.elevator.position.y = 0.08; W.tower.add(W.elevator);
  // sign
  const sc2 = makeCanvas(512, 160), sx = sc2.getContext('2d');
  sx.fillStyle = '#16204a'; sx.fillRect(0, 0, 512, 160); sx.strokeStyle = '#4fe3ff'; sx.lineWidth = 10; sx.strokeRect(5, 5, 502, 150);
  sx.fillStyle = '#ffffff'; sx.font = '800 70px Orbitron, sans-serif'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.fillText('LAUNCH', 256, 60);
  sx.fillStyle = '#4fe3ff'; sx.font = '700 40px Orbitron, sans-serif'; sx.fillText('COMPLEX 39', 256, 120);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.78), new THREE.MeshStandardMaterial({ map: canvasTex(sc2), emissive: 0xffffff, emissiveMap: canvasTex(sc2), emissiveIntensity: 0.5 }));
  sign.position.set(0, 13.2, hw + 0.1); W.tower.add(sign);

  // access arm (swings away on countdown)
  W.armPivot = new THREE.Group(); W.armPivot.position.set(TOWER_X - hw, ARM_Y, 0); W.site.add(W.armPivot);
  const armLen = TOWER_X - hw - 1.42;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.16, 1.0), greyMat); deck.position.set(-armLen / 2, -0.08, 0); deck.castShadow = deck.receiveShadow = true; W.armPivot.add(deck);
  for (const z of [-0.5, 0.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.06, 0.06), towerMat); rail.position.set(-armLen / 2, 0.85, z); W.armPivot.add(rail);
    for (let i = 0; i <= 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), towerMat); p.position.set(-i * armLen / 3, 0.42, z); W.armPivot.add(p); }
  }
  const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 1.2), greyMat); tunnel.position.set(-armLen + 0.1, 0.8, 0); W.armPivot.add(tunnel); tunnel.visible = false;
  W.armLen = armLen;
  // umbilical arm (upper)
  W.umbPivot = new THREE.Group(); W.umbPivot.position.set(TOWER_X - hw, PAD_TOP + 12.0, 0); W.site.add(W.umbPivot);
  const umb = new THREE.Mesh(new THREE.BoxGeometry(armLen + 0.1, 0.3, 0.4), towerMat); umb.position.x = -(armLen + 0.1) / 2; umb.castShadow = true; W.umbPivot.add(umb);
  const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x333a48 })); hose.position.set(-armLen + 0.2, -0.6, 0); W.umbPivot.add(hose);

  // ---------- control building, radar, trees, hills ----------
  const bld = new THREE.Group(); bld.position.set(-17, 0, -14); W.site.add(bld);
  const bmain = new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 6), new THREE.MeshStandardMaterial({ color: 0xf0f2f7, roughness: 0.7 })); bmain.position.y = 2.25; bmain.castShadow = bmain.receiveShadow = true; bld.add(bmain);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x184a80, emissive: 0x3aa8ff, emissiveIntensity: 0.5, roughness: 0.2 });
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.1), winMat); w.position.set(-3.1 + i * 2.05, 2.8, 3.02); bld.add(w); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })); dome.position.set(2.5, 4.5, -1); bld.add(dome);
  W.radar = new THREE.Group(); W.radar.position.set(-2.5, 4.5, -0.5); bld.add(W.radar);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.4 }));
  dish.rotation.x = Math.PI * 0.75; dish.position.y = 1.3; W.radar.add(dish);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.3, 8), greyMat); post.position.y = 0.65; W.radar.add(post);
  // water tower / fuel tanks
  for (const [x, z, c] of [[16, -12, 0xffffff], [19.5, -10, 0xff6b3d]]) {
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 3, 8, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.2 })); t.position.set(x, 2.8, z); t.castShadow = t.receiveShadow = true; W.site.add(t);
  }
  // trees
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x8a5a3b }), leafCols = [0x3fae5a, 0x57c46b, 0x2e9a55, 0x6bd17a];
  for (let i = 0; i < 70; i++) {
    const a = rng() * Math.PI * 2, r = rand(20, 90);
    const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 10 && Math.abs(x) < 25) continue;
    const t = new THREE.Group(); t.position.set(x, 0, z); const s = rand(0.8, 1.7); t.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.2, 6), trunkM); tr.position.y = 0.6; t.add(tr);
    const lm = new THREE.MeshStandardMaterial({ color: leafCols[i % 4], roughness: 0.9, flatShading: true });
    const l1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), lm); l1.position.y = 1.9; t.add(l1);
    const l2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), lm); l2.position.set(0.4, 2.6, 0.1); t.add(l2);
    t.traverse((m) => { m.castShadow = true; }); W.site.add(t);
  }
  // rolling hills
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI * 0.95 + i / 15 * Math.PI * 0.9 * 2; const r = rand(170, 320);
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: [0x6cc26a, 0x5bb366, 0x7ccf74][i % 3], roughness: 1 }));
    h.position.set(Math.cos(a) * r, -10, Math.sin(a) * r - 40); h.scale.set(rand(60, 110), rand(30, 60), rand(50, 80)); W.site.add(h);
  }
  // distant mountains (blueish)
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 6), new THREE.MeshStandardMaterial({ color: 0x86a9d6, roughness: 1, flatShading: true }));
    m.position.set(-420 + i * 105 + rand(-30, 30), 0, -520 + rand(-40, 40)); m.scale.set(rand(70, 120), rand(70, 140), rand(70, 100)); W.site.add(m);
  }

  // ---------- clouds ----------
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xe6efff, emissiveIntensity: 0.5 });
  const makeCloud = (scale) => {
    const g = new THREE.Group();
    const n = 5 + Math.floor(rng() * 4);
    for (let i = 0; i < n; i++) {
      const s = rand(0.8, 1.6) * (1 - Math.abs(i - n / 2) / n * 0.6);
      const m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), cloudMat);
      m.position.set((i - n / 2) * 1.1 + rand(-0.3, 0.3), rand(-0.1, 0.5) * s, rand(-0.6, 0.6)); g.add(m);
    }
    g.scale.setScalar(scale); return g;
  };
  W.clouds = new THREE.Group(); scene.add(W.clouds);
  // background low clouds
  for (let i = 0; i < 18; i++) { const c = makeCloud(rand(5, 10)); c.position.set(rand(-260, 260), rand(35, 80), rand(-330, -160)); c.userData.drift = rand(0.5, 1.5); W.clouds.add(c); }
  // altitude cloud layer (rocket flies through)
  for (let i = 0; i < 46; i++) {
    const sc = rand(2.5, 5); const c = makeCloud(sc); const a = rng() * Math.PI * 2, r = rand(48, 120);
    c.position.set(Math.cos(a) * r, rand(70, 200), Math.sin(a) * r - 5); c.userData.drift = 0; c.userData.rad = sc * 5.5; W.clouds.add(c);
  }
  // a few clouds right beside the camera path for a "punch through" feel
  for (const [x, y, z, s] of [[-17, 95, 0, 4], [16, 125, -12, 5], [-6, 145, -24, 6], [-18, 172, -6, 4]]) { const c = makeCloud(s * 0.7); c.position.set(x, y, z); c.userData.drift = 0; c.userData.rad = s * 0.7 * 5.5; W.clouds.add(c); }

  // destination planet hanging in the daytime sky
  W.destSpriteMat = new THREE.SpriteMaterial({ transparent: true, opacity: 0.8, depthWrite: false, fog: false });
  W.destSprite = new THREE.Sprite(W.destSpriteMat); W.destSprite.position.set(-150, 330, -600); W.destSprite.scale.setScalar(150); W.destSprite.renderOrder = -5; scene.add(W.destSprite);

  // ---------- warp streaks ----------
  const SN = 420, lp = new Float32Array(SN * 6); W.streakData = [];
  for (let i = 0; i < SN; i++) { const a = rng() * Math.PI * 2, r = rand(6, 70); W.streakData.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: rand(-300, 300), len: rand(10, 40) }); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lc = new Float32Array(SN * 6); for (let i = 0; i < SN; i++) { const c = rng() < 0.5 ? [0.6, 0.85, 1.6] : [1.2, 1.2, 1.4]; lc.set([...c, 0, 0, 0], i * 6); }
  lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  W.streakMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  W.streaks = new THREE.LineSegments(lg, W.streakMat); W.streaks.frustumCulled = false; W.streaks.visible = false; scene.add(W.streaks);
  return W;
}

export function updateStreaks(W, center, speed, dt) {
  const arr = W.streaks.geometry.attributes.position.array;
  W.streakData.forEach((s, i) => {
    s.y -= speed * dt; if (s.y < -300) s.y += 600;
    arr.set([center.x + s.x, center.y + s.y, center.z + s.z, center.x + s.x, center.y + s.y + s.len * (speed / 300), center.z + s.z], i * 6);
  });
  W.streaks.geometry.attributes.position.needsUpdate = true;
}
