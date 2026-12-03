// Procedural cartoon rocket with gift-driven upgrades.
import * as THREE from '../../vendor/three170/three.module.js';
import { easeOutBack, clamp } from './util.js';

const WHITE = () => new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.35, metalness: 0.05 });

function finShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(1.45, -0.55); s.quadraticCurveTo(1.7, -0.6, 1.6, -0.2); s.lineTo(0.9, 2.2); s.quadraticCurveTo(0.4, 3.0, 0, 3.2); s.lineTo(0, 0);
  return s;
}

export class Rocket {
  constructor() {
    this.group = new THREE.Group();
    this.body = new THREE.Group(); this.group.add(this.body);
    this.level = 0; this.anim = []; this.time = 0;
    this.nozzles = [new THREE.Vector3(0, 0.15, 0)];
    this.flames = [];

    const white = WHITE();
    this.red = new THREE.MeshStandardMaterial({ color: 0xff4757, roughness: 0.35, metalness: 0.1 });
    this.dark = new THREE.MeshStandardMaterial({ color: 0x2c3345, roughness: 0.45, metalness: 0.7 });
    this.finMat = this.red.clone();
    this.noseMat = this.red.clone();

    // main hull: lathe profile
    const pts = [];
    pts.push(new THREE.Vector2(0.0, 1.0)); pts.push(new THREE.Vector2(1.1, 1.0)); pts.push(new THREE.Vector2(1.32, 1.6));
    for (let i = 0; i <= 10; i++) { const y = 1.6 + i * 0.85; pts.push(new THREE.Vector2(1.38 - Math.pow(i / 10, 3) * 0.12, y)); }
    const hull = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), white);
    hull.castShadow = hull.receiveShadow = true; this.body.add(hull);
    // nose cone (ogive)
    const np = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; np.push(new THREE.Vector2(1.26 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - t * 0.04), 10.1 + t * 4.2)); }
    np.push(new THREE.Vector2(0, 14.3));
    const nose = new THREE.Mesh(new THREE.LatheGeometry(np, 64), this.noseMat);
    nose.castShadow = true; this.body.add(nose);
    this.noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), this.dark); this.noseTip.position.y = 14.3; this.body.add(this.noseTip);
    // red bands
    this.bandMat = this.red.clone();
    for (const y of [3.0, 6.2]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.395, 1.395, 0.5, 64, 1, true), this.bandMat);
      band.position.y = y; band.castShadow = true; this.body.add(band);
    }
    // engine bell
    const bp = [new THREE.Vector2(0.55, 1.05), new THREE.Vector2(0.62, 0.8), new THREE.Vector2(0.78, 0.45), new THREE.Vector2(0.98, 0.1), new THREE.Vector2(0.92, 0.1), new THREE.Vector2(0.5, 0.75)];
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bp, 48), this.dark); bell.castShadow = true; this.body.add(bell);
    this.engineGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.5, 0.15), transparent: true, opacity: 0 });
    const eg = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), this.engineGlowMat); eg.rotation.x = Math.PI / 2; eg.position.y = 0.14; this.body.add(eg);
    // fins
    const fg = new THREE.ExtrudeGeometry(finShape(), { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
    fg.translate(0, 0, -0.08);
    this.fins = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(fg, this.finMat); f.castShadow = true;
      const pivot = new THREE.Group(); pivot.rotation.y = i * Math.PI / 2 + Math.PI / 4;
      f.position.set(1.2, 0.75, 0); pivot.add(f); this.body.add(pivot); this.fins.push(f);
    }
    // front porthole with latest crew avatar
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 12, 40), this.dark);
    ring.position.set(0, 8.6, 1.33); ring.rotation.x = -0.04; this.body.add(ring);
    this.portMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff });
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.58, 40), this.portMat); port.position.set(0, 8.6, 1.36); this.body.add(port);
    const glare = new THREE.Mesh(new THREE.CircleGeometry(0.58, 40, 0.6, 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 }));
    glare.position.set(0, 8.6, 1.38); this.body.add(glare);
    // side hatch (faces +x / gantry)
    this.hatchMat = new THREE.MeshStandardMaterial({ color: 0x3a4566, emissive: 0x39d0ff, emissiveIntensity: 0.0, roughness: 0.4 });
    const hatch = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.7, 6, 16), this.hatchMat);
    hatch.scale.z = 0.25; hatch.position.set(1.34, 8.35, 0); hatch.rotation.y = Math.PI / 2; this.body.add(hatch);
    // small logo stripe text
    this.body.add(this._decal());

    // --- upgrade parts (hidden until unlocked) ---
    this.glowMat = new THREE.MeshStandardMaterial({ color: 0x0a2a3a, emissive: 0x29e3ff, emissiveIntensity: 3.2, roughness: 0.3 });
    this.glowBands = new THREE.Group();
    for (const y of [2.2, 4.8, 7.4, 10.2]) {
      const b = new THREE.Mesh(new THREE.TorusGeometry(y > 10 ? 1.24 : 1.4, 0.06, 8, 64), this.glowMat); b.rotation.x = Math.PI / 2; b.position.y = y; this.glowBands.add(b);
    }
    this.glowBands.visible = false; this.body.add(this.glowBands);

    this.boosters = [];
    const angles = [Math.PI * 0.25, -Math.PI * 0.25, Math.PI * 0.75, -Math.PI * 0.75];
    for (const a of angles) {
      const bst = this._booster(); bst.position.set(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9); bst.visible = false; bst.scale.setScalar(0.001);
      this.body.add(bst); this.boosters.push(bst);
    }
    // shield bubble
    this.shieldMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0.2, 0.75, 1.5) }, uAmt: { value: 0 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uAmt; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ float f = pow(1.0-abs(dot(normalize(vN),normalize(vV))), 2.2);
          float scan = smoothstep(0.96,1.0, fract(vP.y*2.2 - uTime*0.9));
          vec2 hp = vec2(atan(vP.z,vP.x)*6.0, vP.y*7.0); vec2 hc = abs(fract(hp)-0.5);
          float hex = smoothstep(0.44,0.5,max(hc.x,hc.y));
          float a = (f*0.75 + scan*0.5*f + hex*0.3*f + 0.01) * uAmt * 0.6;
          gl_FragColor = vec4(uColor*a, 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), this.shieldMat);
    this.shield.scale.set(3.6, 8.6, 3.6); this.shield.position.y = 7.2; this.shield.visible = false; this.body.add(this.shield);

    // flames (cone meshes) per nozzle
    this.flameMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uTime; uniform float uPower; varying vec2 vUv;
        void main(){ float y = 1.0 - vUv.y; float flick = 0.85 + 0.15*sin(uTime*60.0 + y*20.0);
          vec3 core = vec3(1.4,1.25,0.9); vec3 mid = vec3(1.6,0.62,0.12); vec3 tail = vec3(1.0,0.18,0.05);
          vec3 c = mix(tail, mix(mid, core, smoothstep(0.55,1.0,y)), smoothstep(0.0,0.7,y));
          float a = smoothstep(0.0,0.45,y) * flick * uPower; float edge = 1.0 - abs(vUv.x-0.5)*2.0; a *= smoothstep(0.0,0.5,edge);
          gl_FragColor = vec4(c*a*1.6, 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    this.flameGroup = new THREE.Group(); this.body.add(this.flameGroup);
    this._rebuildFlames();
    this.light = new THREE.PointLight(0xff8a3a, 0, 40, 1.6); this.light.position.y = -1; this.body.add(this.light);
  }
  _decal() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const ctx = c.getContext('2d');
    ctx.fillStyle = '#1b2340'; ctx.font = '800 92px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STAR-1', 256, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.392, 1.392, 0.75, 48, 1, true, -0.65, 1.3), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4 }));
    m.position.y = 4.7; return m;
  }
  _booster() {
    const g = new THREE.Group();
    const w = WHITE();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 5.6, 32), w); body.position.y = 3.6; body.castShadow = true; g.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.4, 32), this.noseMat); nose.position.y = 7.1; nose.castShadow = true; g.add(nose);
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.25, 32, 1, true), this.glowMat); stripe.position.y = 5.2; g.add(stripe);
    const stripe2 = stripe.clone(); stripe2.position.y = 2.2; g.add(stripe2);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 0.7, 24, 1, true), this.dark); bell.position.y = 0.5; g.add(bell);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.7), this.dark); strut.position.set(0, 5.8, -0.4); g.add(strut);
    return g;
  }
  _rebuildFlames() {
    this.flameGroup.clear(); this.flames = [];
    this.nozzles = [new THREE.Vector3(0, 0.1, 0)];
    this.boosters.forEach((b) => { if (b.visible) this.nozzles.push(new THREE.Vector3(b.position.x, 0.15, b.position.z)); });
    this.nozzles.forEach((n, i) => {
      const big = i === 0;
      const geo = new THREE.ConeGeometry(big ? 0.85 : 0.45, big ? 7 : 4.2, 24, 1, true); geo.rotateX(Math.PI); geo.translate(0, -(big ? 3.5 : 2.1), 0); // base at nozzle, tip down
      const m = new THREE.Mesh(geo, this.flameMat); m.position.copy(n); m.renderOrder = 5; this.flameGroup.add(m); this.flames.push(m);
    });
  }
  setPortraitTexture(tex) { this.portMat.map = tex; this.portMat.color.set(0xdddddd); this.portMat.needsUpdate = true; }

  // Unlock upgrade level (1 glow paint, 2 boosters x2, 3 boosters x4 + gold, 4 shield)
  upgradeTo(level) {
    const prev = this.level; if (level <= prev) return [];
    const unlocked = [];
    for (let l = prev + 1; l <= level; l++) {
      if (l === 1) { this.glowBands.visible = true; this.glowBands.scale.setScalar(0.01); this.anim.push({ obj: this.glowBands, t: 0, dur: 0.8 }); this.bandMat.color.set(0x7b5cff); this.bandMat.emissive = new THREE.Color(0x5a3dff); this.bandMat.emissiveIntensity = 0.6; unlocked.push('NEON PAINT'); }
      if (l === 2) { for (const b of this.boosters.slice(0, 2)) { b.visible = true; this.anim.push({ obj: b, t: 0, dur: 0.9 }); } unlocked.push('TWIN BOOSTERS'); }
      if (l === 3) {
        for (const b of this.boosters.slice(2)) { b.visible = true; this.anim.push({ obj: b, t: 0, dur: 0.9 }); }
        for (const m of [this.finMat, this.noseMat]) { m.color.set(0xffc93c); m.metalness = 0.85; m.roughness = 0.22; m.emissive = new THREE.Color(0x553300); m.emissiveIntensity = 0.4; }
        this.fins.forEach((f) => f.scale.set(1.25, 1.25, 1));
        unlocked.push('GOLD WINGS + QUAD BOOSTERS');
      }
      if (l === 4) { this.shield.visible = true; this.shieldAmtTarget = 1; unlocked.push('ENERGY SHIELD'); }
    }
    this.level = level; this._rebuildFlames();
    return unlocked;
  }
  reset() {
    this.level = 0; this.glowBands.visible = false; this.boosters.forEach((b) => { b.visible = false; b.scale.setScalar(0.001); });
    this.bandMat.color.set(0xff4757); this.bandMat.emissiveIntensity = 0;
    for (const m of [this.finMat, this.noseMat]) { m.color.set(0xff4757); m.metalness = 0.1; m.roughness = 0.35; m.emissiveIntensity = 0; }
    this.fins.forEach((f) => f.scale.set(1, 1, 1));
    this.shield.visible = false; this.shieldMat.uniforms.uAmt.value = 0; this.shieldAmtTarget = 0;
    this.portMat.map = null; this.portMat.color.set(0x9fd8ff); this.portMat.needsUpdate = true;
    this.setThrust(0); this.flameStretch = 1; this.anim = []; this._rebuildFlames();
    this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0);
  }
  setThrust(p) {
    this.thrust = p; this.flameMat.uniforms.uPower.value = p; this.flameGroup.visible = p > 0.01;
    this.engineGlowMat.opacity = clamp(p, 0, 1); this.light.intensity = p * 120;
  }
  worldNozzles(out = []) {
    out.length = 0; this.group.updateMatrixWorld();
    for (const n of this.nozzles) out.push(n.clone().applyMatrix4(this.body.matrixWorld));
    return out;
  }
  update(dt) {
    this.time += dt;
    this.flameMat.uniforms.uTime.value = this.time;
    this.shieldMat.uniforms.uTime.value = this.time;
    if (this.shield.visible) { const u = this.shieldMat.uniforms.uAmt; u.value += ((this.shieldAmtTarget || 0) - u.value) * Math.min(1, dt * 2); }
    this.glowMat.emissiveIntensity = 2.6 + Math.sin(this.time * 4) * 0.9;
    this.hatchMat.emissiveIntensity = Math.max(0, this.hatchMat.emissiveIntensity - dt * 2);
    this.anim = this.anim.filter((a) => { a.t += dt; a.obj.scale.setScalar(Math.max(0.001, easeOutBack(a.t / a.dur))); return a.t < a.dur; });
    this.flames.forEach((f, i) => { const s = 0.9 + 0.12 * Math.sin(this.time * 47 + i * 2) + 0.3 * (this.thrust - 1) * 0; f.scale.set(1, (0.75 + 0.25 * this.thrust) * s * (this.flameStretch || 1), 1); });
  }
}
