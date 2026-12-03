// Space Station 3D — TikTok LIVE interactive game (demo build)
import * as THREE from '../../vendor/three170/three.module.js';
import { EffectComposer } from '../../vendor/three170/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three170/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three170/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../../vendor/three170/addons/postprocessing/OutputPass.js';
import { rng, rand, pick, clamp, lerp, smooth, easeInOut, easeOut, setSeed, canvasTex, makeAvatarCanvas, loadAvatarInto, makeGlowTexture, makeSparkleTexture, makeSmokeTexture, makeCanvas, drawStar, hashStr } from './util.js';
import { Particles } from './particles.js';
import { Rocket } from './rocket.js';
import { Astronaut } from './astronaut.js';
import { buildWorld, updateStreaks, groundHeight, PAD_TOP, TOWER_X, ARM_Y } from './world.js';
import { DESTINATIONS, generatePlanet, buildPlanet, planetIcon } from './planets.js';
import { UI, bindUIRoot } from './ui.js';
import { DemoDriver } from './demo.js';

const W = 1080, H = 1920;
const ARRIVAL = new THREE.Vector3(0, 6000, 0);

export const GIFTS = { rose: 1, tiktok: 1, 'finger heart': 5, 'heart me': 1, doughnut: 30, 'hand hearts': 100, 'love you so much': 1, perfume: 20, 'sunglasses': 199, 'corgi': 299, 'galaxy': 1000, 'interstellar': 10000, 'lion': 29999, 'universe': 34999, 'tiktok universe': 44999 };
const tierOf = (coins) => coins >= 10000 ? 4 : coins >= 1000 ? 3 : coins >= 50 ? 2 : 1;

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();
const C = (r, g, b) => ({ r, g, b });

export class Station3DGame {
  constructor(opts = {}) {
    this.root = opts.root || document;
    this.crewMax = Math.max(5, Math.min(50, +opts.seats || 20));
    this.lite = !!opts.lite;
    this.demoFlag = !!opts.demo;
    this.onNotice = typeof opts.onNotice === 'function' ? opts.onNotice : () => {};
    this.time = 0; this.phase = 'loading'; this.phaseT = 0; this.mission = 0;
    this.users = new Map(); this.walkers = []; this.waitlist = []; this.fx = [];
    this.crew = []; this.boarded = 0; this.fuel = 0; this.stats = null; this.shake = 0;
    this.listeners = {}; this.inbox = []; this.ready = false; this.stopped = false;
    this.quality = 1; this.low = !!opts.lite; this.software = false;
    this.init().catch((e) => { console.error(e); const m = this.$('load-msg'); if (m) m.textContent = 'Error: ' + e.message; });
  }
  $(id) { return this.root.getElementById(id); }
  notify(kind, info) { try { this.onNotice(kind, info || {}); } catch (e) { console.error(e); } }
  get pax() {
    const m = new Map();
    if (!this.stats) return m;
    for (const [id, s] of this.stats.users) m.set(id, { id, user: { nickname: s.user.nickname, avatarUrl: s.user.avatar || '' } });
    return m;
  }
  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, d) { (this.listeners[ev] || []).forEach((f) => f(d)); }

  async init() {
    setSeed(20261204);
    await document.fonts.load('700 40px Fredoka'); await document.fonts.load('900 40px Orbitron');
    await document.fonts.load('40px "Noto Color Emoji"').catch(() => {});
    this.fit();
    if (this.root === document) addEventListener('resize', () => this.fit());
    const canvas = this.$('gl');
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    const gl = r.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    this.software = /swiftshader|llvmpipe|softpipe|software/i.test(gpu);
    this.low = this.lite || this.software;
    this.quality = this.low ? 0.4 : 1;
    const pr = this.low ? 0.7 : 1;
    r.setPixelRatio(pr); r.setSize(W, H, false);
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = !this.low; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = this.scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xcfe8ff, 140, 900);
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 9000);
    this.camPos = new THREE.Vector3(); this.camLook = new THREE.Vector3();

    // post
    const rt = new THREE.WebGLRenderTarget(Math.round(W * pr), Math.round(H * pr), { type: this.low ? THREE.UnsignedByteType : THREE.HalfFloatType, samples: 0 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.55, 0.55, 0.92);
    this.bloom.enabled = !this.low;
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    // lights
    this.hemi = new THREE.HemisphereLight(0xcfe9ff, 0x6f8f5a, 1.5); scene.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff0d8, 3.0);
    sun.castShadow = !this.low; sun.shadow.mapSize.set(this.low ? 512 : 2048, this.low ? 512 : 2048);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 22, bottom: -14, near: 1, far: 160 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    scene.add(sun, sun.target);
    this.fill = new THREE.DirectionalLight(0x9fc8ff, 0.6); this.fill.position.set(30, 10, -20); scene.add(this.fill);

    this.world = buildWorld(scene);
    this.rocket = new Rocket(); this.rocket.group.position.set(0, PAD_TOP, 0); scene.add(this.rocket.group);
    // particle systems
    this.glowTex = makeGlowTexture(); this.sparkTex = makeSparkleTexture();
    this.fire = new Particles(Math.round(4000 * (this.low ? 0.35 : 1)), this.glowTex, { additive: true });
    this.sparks = new Particles(Math.round(2500 * (this.low ? 0.35 : 1)), this.sparkTex, { additive: true });
    this.smoke = new Particles(Math.round(2600 * (this.low ? 0.35 : 1)), makeSmokeTexture(), { additive: false });
    this.smoke.points.renderOrder = 3; this.fire.points.renderOrder = 4; this.sparks.points.renderOrder = 6;
    scene.add(this.smoke.points, this.fire.points, this.sparks.points);
    const ps = H / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
    for (const p of [this.fire, this.sparks, this.smoke]) p.material.uniforms.uScale.value = ps;
    this.starTex = this.makeStarTex();

    // planets
    bindUIRoot(this.root); this.ui = new UI();
    this.planets = {};
    for (const d of DESTINATIONS) {
      this.$('load-msg').textContent = `Building ${d.name.toLowerCase()}…`;
      await new Promise((res) => setTimeout(res, 0));
      const tex = generatePlanet(d.key, this.low);
      const grp = buildPlanet(d, tex); grp.position.copy(ARRIVAL); grp.visible = false; scene.add(grp);
      const icon = planetIcon(d, tex);
      this.planets[d.key] = { grp, icon: icon.toDataURL(), iconTex: canvasTex(planetIcon(d, tex, 256)) };
    }
    // flag for landing
    this.flag = this.makeFlag(); scene.add(this.flag);
    const loading = this.$('loading'); if (loading) loading.remove();
    this.startMission(1, true);
    // compile shaders up front
    this.renderer.compile(scene, this.camera);
    if (this.demoFlag) this.demo = new DemoDriver(this);
    this.ready = true;
    const queued = this.inbox.splice(0);
    queued.forEach((e) => this.handleEvent(e));
    this.loop();
  }
  fit() {
    if (this.root !== document) return;
    const s = Math.min(innerWidth / W, innerHeight / H) || 0;
    const st = this.$('stage'); if (!st) return;
    st.style.transform = 'scale(' + s + ')';
  }
  makeStarTex() {
    const c = makeCanvas(128, 128), ctx = c.getContext('2d');
    ctx.shadowColor = '#ffb300'; ctx.shadowBlur = 16; drawStar(ctx, 64, 66, 50, '#ffd34d');
    ctx.shadowBlur = 0; drawStar(ctx, 64, 66, 30, '#fff3b0'); return canvasTex(c);
  }
  makeFlag() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.6, roughness: 0.3 }));
    pole.position.y = 2; pole.castShadow = true; g.add(pole);
    this.flagCanvas = makeCanvas(256, 160);
    this.flagTex = canvasTex(this.flagCanvas);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.35, 12, 4), new THREE.MeshStandardMaterial({ map: this.flagTex, side: THREE.DoubleSide, roughness: 0.8 }));
    cloth.geometry.translate(1.1, 0, 0); cloth.position.set(0.05, 3.3, 0); cloth.castShadow = true; g.add(cloth);
    this.flagCloth = cloth; this.flagBase = cloth.geometry.attributes.position.array.slice();
    g.visible = false; return g;
  }
  drawFlag(n) {
    const ctx = this.flagCanvas.getContext('2d');
    const gr = ctx.createLinearGradient(0, 0, 256, 160); gr.addColorStop(0, '#2a46ff'); gr.addColorStop(1, '#ff3dd2');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#fff'; ctx.font = '900 34px Orbitron'; ctx.textAlign = 'center'; ctx.fillText('MISSION', 128, 66);
    ctx.font = '900 54px Orbitron'; ctx.fillText('#' + String(n).padStart(2, '0'), 128, 124);
    drawStar(ctx, 30, 30, 18, '#ffd34d'); drawStar(ctx, 226, 30, 18, '#ffd34d');
    this.flagTex.needsUpdate = true;
  }

  // ---------------- users ----------------
  getUser(u) {
    u = u || {}; const id = String(u.id || u.uniqueId || u.userId || u.nickname || 'anon');
    let e = this.users.get(id);
    if (!e) {
      e = { id, nickname: u.nickname || u.uniqueId || id, colorIdx: hashStr(id) % 8 };
      e.canvas = makeAvatarCanvas(e); e.tex = canvasTex(e.canvas); e.avatar = e.canvas.toDataURL();
      const url = u.avatarUrl || u.profilePictureUrl;
      if (url) loadAvatarInto(e.canvas, url, () => { e.tex.needsUpdate = true; try { e.avatar = e.canvas.toDataURL(); } catch { e.avatar = url; } });
      this.users.set(id, e);
    }
    return e;
  }
  mstat(user) {
    let s = this.stats.users.get(user.id);
    if (!s) { s = { user, score: 0, coins: 0, commander: false, inCrew: false }; this.stats.users.set(user.id, s); }
    return s;
  }

  // ---------------- public event API ----------------
  handleEvent(ev) {
    if (!ev) return;
    if (!this.ready) { this.inbox.push(ev); return; }
    let type = String(ev.type || '').toLowerCase();
    if (type === 'chat') type = 'comment';
    if (type === 'member') type = 'join';
    const user = this.getUser(ev.user || ev);
    const st = this.mstat(user);
    if (type === 'comment' || type === 'join') {
      st.score += type === 'comment' ? 2 : 0;
      const txt = type === 'comment' && ev.comment ? String(ev.comment).slice(0, 26).replace(/[<>&]/g, '') : '';
      if (!this.join(user, txt) && txt) this.ui.feed({ kind: 'comment', avatar: user.avatar, name: user.nickname, text: txt });
    } else if (type === 'follow') {
      st.score += 5;
      this.ui.banner({ kind: 'follow', avatar: user.avatar, title: `Thanks for the follow, ${user.nickname}! <span class="emo">💖</span>`, life: 3 });
      this.ui.feed({ kind: 'follow', avatar: user.avatar, name: user.nickname, text: 'followed the mission' });
      this.burstSparks(this.focusPoint(8), 40, [C(2, 0.5, 1.2), C(1.6, 1.2, 2)], 9);
    } else if (type === 'like') {
      const n = Math.max(1, +ev.count || 1);
      st.score += n; this.stats.likes += n;
      this.addFuel(n * 0.25);
      if (this.phase === 'boarding' || this.phase === 'countdown') this.likeSparkles(Math.min(24, 4 + n));
      if (n >= 10) this.ui.feed({ kind: 'like', avatar: user.avatar, name: user.nickname, text: `sent ${n} likes <span class="emo">❤️</span> +fuel` });
    } else if (type === 'gift') {
      const name = ev.giftName || 'Gift';
      const forced = +ev.tier || 0;
      const count = forced ? 1 : Math.max(1, +ev.count || +ev.repeatCount || 1);
      const per = +ev.diamondCount || +ev.value || GIFTS[String(name).toLowerCase()] || 10;
      const coins = per * count;
      st.coins += coins; st.score += Math.max(coins, forced * 250) * 10; this.stats.gifts += count;
      this.gift(user, name, count, coins, forced);
    } else if (type === 'share') {
      st.score += 5; this.ui.feed({ kind: 'follow', avatar: user.avatar, name: user.nickname, text: 'shared the LIVE 🚀' });
    }
  }

  join(user, txt = '') {
    const st = this.mstat(user);
    if (st.inCrew) return false;
    if (this.phase !== 'boarding' || this.crew.length >= this.crewMax) {
      if (!this.waitlist.includes(user) && !st.waiting) { this.waitlist.push(user); st.waiting = true; }
      return false;
    }
    st.inCrew = true; st.score += 10; this.crew.push(user);
    this.ui.setCrew(this.crew.length, this.crewMax);
    this.ui.feed({ kind: 'comment', avatar: user.avatar, name: user.nickname, text: (txt ? txt + ' · ' : '') + '<b class="j">joined <span class="emo">🧑‍🚀</span></b>' });
    this.spawnWalker(user);
    if (st.commander) this.walkers.at(-1).a.makeCommander(this.starTex);
    return true;
  }
  spawnWalker(user) {
    const a = new Astronaut(user, user.tex, user.colorIdx);
    const side = (this.crew.length % 2) ? -1 : 1;
    const sx = side * rand(10.5, 12), sz = rand(5.5, 8.5);
    const cx = rand(-2.6, 1.4), cz = rand(4.6, 6.4);
    a.root.position.set(sx, groundHeight(sx, sz), sz);
    const w = { a, user, step: 0, t: 0, legs: [
      { k: 'walk', to: [cx, cz] }, { k: 'wave', dur: 1.0 },
      { k: 'walk', to: [TOWER_X - 0.1, 2.3] }, { k: 'walk', to: [TOWER_X, 0.1] },
      { k: 'lift' }, { k: 'walk', to: [1.75, 0], y: ARM_Y }, { k: 'enter', dur: 0.45 },
    ] };
    this.scene.add(a.root); this.walkers.push(w);
  }
  updateWalkers(dt) {
    let lifting = null;
    this.walkers = this.walkers.filter((w) => {
      const a = w.a, p = a.root.position, leg = w.legs[w.step];
      w.t += dt; let moving = false, faceYaw = 0, wave = false;
      if (leg.k === 'walk') {
        const dx = leg.to[0] - p.x, dz = leg.to[1] - p.z, d = Math.hypot(dx, dz);
        const sp = a.speed * dt;
        if (d <= sp) { p.x = leg.to[0]; p.z = leg.to[1]; w.step++; w.t = 0; }
        else { p.x += dx / d * sp; p.z += dz / d * sp; }
        p.y = leg.y ?? groundHeight(p.x, p.z);
        moving = true; const yaw = Math.atan2(dx, dz); faceYaw = yaw * 0.55;
      } else if (leg.k === 'wave') {
        wave = true; faceYaw = 0; if (w.t > leg.dur) { w.step++; w.t = 0; }
      } else if (leg.k === 'lift') {
        p.y = Math.min(ARM_Y, p.y + dt * 4.5); faceYaw = -0.6; lifting = p.y;
        if (p.y >= ARM_Y) { w.step++; w.t = 0; }
      } else if (leg.k === 'enter') {
        p.x -= dt * 1.2; faceYaw = -Math.PI / 2;
        const s = 1 - w.t / leg.dur; a.animate(dt, true, faceYaw, { scale: Math.max(0.001, s) });
        if (w.t > leg.dur) { this.onBoarded(w); return false; }
        return true;
      }
      a.animate(dt, moving, faceYaw, { wave });
      return true;
    });
    // elevator follows the highest lifting astronaut, otherwise returns down
    const e = this.world.elevator;
    const target = lifting != null ? lifting - PAD_TOP + 0.05 : 0.08;
    e.position.y += (target - e.position.y) * Math.min(1, dt * (lifting != null ? 20 : 2));
  }
  onBoarded(w) {
    w.a.dispose(); this.boarded++;
    this.rocket.hatchMat.emissiveIntensity = 3;
    this.rocket.setPortraitTexture(w.user.tex);
    const hp = new THREE.Vector3(1.4, PAD_TOP + 8.4, 0);
    this.burstSparks(hp, 18, [C(0.5, 1.6, 2.2), C(1.8, 1.8, 2.2)], 4);
  }

  addFuel(v) {
    const before = this.fuel; this.fuel = clamp(this.fuel + v, 0, 100); this.ui.setFuel(this.fuel);
    if (before < 100 && this.fuel >= 100) this.ui.banner({ kind: 'gold', title: '<span class="emo">⛽</span> FUEL TANKS FULL!', sub: 'Turbo launch unlocked', life: 3 });
  }
  likeSparkles(n) {
    const base = this.rocket.group.position;
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = rand(1.8, 3.2);
      const col = pick([C(2.2, 0.5, 0.9), C(2.2, 1.6, 0.5), C(0.6, 1.8, 2.4)]);
      this.sparks.spawn({ x: base.x + Math.cos(a) * r, y: base.y + rand(1, 13), z: base.z + Math.sin(a) * r, vx: Math.cos(a) * 0.6, vy: rand(1.5, 3.5), vz: Math.sin(a) * 0.6, life: rand(0.8, 1.5), s0: rand(0.5, 0.9), s1: 0.1, c0: col, a: 1, drag: 0.6 });
    }
  }
  burstSparks(p, n, cols, speed = 6) {
    for (let i = 0; i < n; i++) {
      const u = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u), v = rand(0.4, 1) * speed;
      this.sparks.spawn({ x: p.x, y: p.y, z: p.z, vx: s * Math.cos(th) * v, vy: u * v + 1, vz: s * Math.sin(th) * v, life: rand(0.6, 1.3), s0: rand(0.5, 1.0), s1: 0.15, c0: pick(cols), drag: 1.8, g: -2 });
    }
  }
  focusPoint(h = 7) { return this.rocket.group.position.clone().add(new THREE.Vector3(0, h, 0)); }

  gift(user, name, count, coins, forcedTier = 0) {
    const tier = forcedTier || tierOf(coins);
    const st = this.mstat(user);
    // gifter becomes Commander
    const wasCmdr = st.commander; st.commander = true;
    const walker = this.walkers.find((w) => w.user === user); if (walker) walker.a.makeCommander(this.starTex);
    if (!st.inCrew) this.join(user);
    let unlocked = [];
    if (this.phase === 'boarding' || this.phase === 'countdown') unlocked = this.rocket.upgradeTo(Math.max(this.rocket.level, tier));
    this.ui.setUpgrades(this.rocket.level);
    this.addFuel(tier * 6);
    const sub = unlocked.length ? `<span class="emo">🔧</span> UPGRADE: ${unlocked.join(' + ')}!` : `+${(coins * 10).toLocaleString('en-US')} pts · rocket power up`;
    this.ui.banner({ kind: 'gift', avatar: user.avatar, title: `${user.nickname} sent ${name}${count > 1 ? ' ×' + count : ''} <span class="emo">🎁</span>`, sub, life: 2.6 + tier * 0.5 });
    if (!wasCmdr) this.ui.banner({ kind: 'gold', avatar: user.avatar, title: `<span class="emo">⭐</span> ${user.nickname} is now COMMANDER`, life: 2.6 });
    this.ui.feed({ kind: 'gift', avatar: user.avatar, name: user.nickname, text: `sent ${name}${count > 1 ? ' ×' + count : ''} <span class="emo">🎁</span>` });
    // 3D effects scaled by tier
    const c = this.focusPoint(6);
    this.burstSparks(c, 30 + tier * 45, [C(2.4, 1.8, 0.6), C(2.2, 0.6, 2.2), C(0.6, 1.8, 2.6), C(2.4, 2.4, 2.4)], 6 + tier * 3);
    this.shockwave(tier);
    this.shake = Math.max(this.shake, 0.08 * tier);
    if (tier >= 3) this.ui.flash(0.08 + 0.05 * tier);
  }
  shockwave(tier) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.55, 1.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.copy(this.rocket.group.position).add(new THREE.Vector3(0, 0.3 + (tier > 2 ? 6 : 0.2), 0));
    this.scene.add(m); this.fx.push({ m, t: 0, life: 1.1, r0: 1.5, r1: 6 + tier * 4 });
    if (tier >= 2) { const m2 = m.clone(); m2.material = m.material.clone(); m2.position.y = this.rocket.group.position.y + 0.3; this.scene.add(m2); this.fx.push({ m: m2, t: -0.15, life: 1.2, r0: 1, r1: 9 + tier * 4 }); }
  }
  updateFx(dt) {
    this.fx = this.fx.filter((f) => {
      f.t += dt; const k = clamp(f.t / f.life, 0, 1);
      const rr = lerp(f.r0, f.r1, easeOut(k)); f.m.scale.set(rr, rr, 1); f.m.material.opacity = (1 - k) * (1 - k) * 0.8 * (f.t > 0 ? 1 : 0);
      if (f.t > f.life) { f.m.removeFromParent(); f.m.geometry.dispose(); return false; }
      return true;
    });
  }

  // ---------------- mission flow ----------------
  setPhase(p) { this.phase = p; this.phaseT = 0; this.emit('phase', p); }
  startMission(n, first = false) {
    this.mission = n; this.dest = DESTINATIONS[(n - 1) % DESTINATIONS.length];
    this.nextDest = DESTINATIONS[n % DESTINATIONS.length];
    this.stats = { users: new Map(), likes: 0, gifts: 0 };
    this.crew = []; this.boarded = 0; this.fuel = 0;
    this.walkers.forEach((w) => w.a.dispose()); this.walkers = [];
    this.rocket.reset(); this.rocket.group.position.set(0, PAD_TOP, 0); this.rocket.group.rotation.set(0, 0, 0);
    this.world.armPivot.rotation.y = 0; this.world.umbPivot.rotation.y = 0;
    this.world.site.visible = true; this.world.clouds.visible = true;
    Object.values(this.planets).forEach((p) => (p.grp.visible = false));
    this.flag.visible = false; this.landCrew?.forEach((l) => l.a.dispose()); this.landCrew = [];
    this.fire.clear(); this.smoke.clear(); this.sparks.clear();
    this.world.destSpriteMat.map = this.planets[this.dest.key].iconTex; this.world.destSpriteMat.needsUpdate = true;
    this.ui.setMission(n, this.dest, this.planets[this.dest.key].icon);
    this.ui.setCrew(0, this.crewMax); this.ui.setFuel(0); this.ui.setUpgrades(0);
    this.ui.showHud(true); this.ui.showTelemetry(false);
    this.space = 0; this.vel = 0; this.turbo = false; this.camera.fov = 50; this.camera.updateProjectionMatrix();
    this.world.streaks.visible = false;
    this.setPhase('boarding');
    this.ui.banner({ kind: 'info', title: `<span class="emo">🚀</span> MISSION #${String(n).padStart(2, '0')} → ${this.dest.name}`, sub: 'Comment anything to join the crew!', life: 3.6 });
    // board the waitlist
    const wl = this.waitlist.splice(0); wl.forEach((u, i) => { const s = this.mstat(u); s.waiting = false; this.later(0.6 + i * 0.7, () => this.join(u)); });
    this.emit('mission', n);
  }
  later(t, fn) { (this.timers ||= []).push({ at: this.time + t, fn }); }

  update(dt) {
    this.time += dt; this.phaseT += dt;
    if (this.timers) { const due = this.timers.filter((t) => t.at <= this.time); this.timers = this.timers.filter((t) => t.at > this.time); due.forEach((t) => t.fn()); }
    this.demo?.update(dt);
    const R = this.rocket, rp = R.group.position, Wd = this.world;
    const ph = this.phase, t = this.phaseT;
    let camPos = _v.set(0.6, 9.5, 40), look = _v2.set(0.8, 6.9, 0);

    if (ph === 'boarding') {
      camPos.x += Math.sin(this.time * 0.25) * 1.4; camPos.y += Math.sin(this.time * 0.17) * 0.4;
      // occasional vent steam
      if (rng() < dt * 1.2) for (let i = 0; i < 3; i++) this.smoke.spawn({ x: rp.x + rand(-1.5, 1.5), y: rp.y + rand(1.2, 2), z: rp.z + 1.3, vx: rand(-1, 1), vy: rand(0.5, 1.5), vz: rand(0.5, 1.5), life: rand(1.5, 2.5), s0: 0.6, s1: 2.6, c0: C(1, 1, 1.05), a: 0.55, drag: 0.8 });
      if (this.crew.length >= this.crewMax && this.boarded >= this.crewMax && this.walkers.length === 0) { this.notify('full', { planet: this.dest.name }); this.setPhase('countdown'); this.ui.banner({ kind: 'info', big: true, title: 'ALL ABOARD!', sub: `${this.crewMax}/${this.crewMax} crew · launch sequence started`, life: 2.4 }); }
    } else if (ph === 'countdown') {
      const k = smooth(t / 2.0);
      Wd.armPivot.rotation.y = k * 1.5; Wd.umbPivot.rotation.y = -k * 1.3;
      const n = t < 0.9 ? null : t < 2.0 ? '3' : t < 3.1 ? '2' : t < 4.2 ? '1' : null;
      if (n && n !== this._cd) { this._cd = n; this.ui.countdown(n); this.shake = Math.max(this.shake, 0.05); }
      if (t > 2.4) { R.setThrust(clamp((t - 2.4) / 1.6, 0, 1) * 0.8); this.emitPadSmoke(dt, (t - 2.4) / 1.8); this.emitFire(dt, 0.6); this.shake = Math.max(this.shake, 0.06 * (t - 2.4)); }
      camPos.x += (rng() - 0.5) * 0; camPos.z -= smooth((t - 1) / 3) * 3; camPos.y -= smooth((t - 1) / 3) * 1.5;
      if (t > 4.2) { this._cd = null; this.ui.countdown('LIFTOFF!', '#ffe27a'); this.setPhase('ascent'); this.notify('liftoff', { planet: this.dest.name }); this.ui.showHud(false); this.ui.showTelemetry(true); this.lastNoz = null; this.turbo = this.fuel >= 100; }
    } else if (ph === 'ascent') {
      const acc = this.turbo ? 9.5 : 8, tt = Math.max(0, t - 0.5);
      const alt = 0.5 * acc * tt * tt, vel = acc * tt; this.vel = vel;
      rp.set(Math.sin(t * 1.3) * 0.05 * Math.min(1, t), PAD_TOP + alt, 0);
      R.group.rotation.z = Math.sin(t * 2.1) * 0.01;
      R.setThrust(1);
      if (alt < 40) this.emitPadSmoke(dt, 1 - alt / 40);
      if (alt < 230) this.emitTrail(dt, 1 - alt / 230);
      this.emitFire(dt, 1);
      this.space = smooth((alt - 50) / 280);
      this.shake = Math.max(this.shake, 0.18 * (1 - smooth(t / 5)) + 0.03);
      const follow = smooth((t - 0.3) / 2.8);
      const orbit = t * 0.12;
      const chase = new THREE.Vector3(Math.sin(orbit + 0.35) * 34, 3 - Math.min(4, vel * 0.05), Math.cos(orbit + 0.35) * 34).add(rp);
      const chaseLook = rp.clone().add(new THREE.Vector3(0, 8, 0));
      camPos.lerp(chase, follow); look.lerp(chaseLook, follow);
      this.ui.setTelemetry(alt * 0.12, vel * 3.6 * 12);
      if (alt > 360) this.setPhase('warp');
    } else if (ph === 'warp') {
      if (t < dt * 1.5) { Wd.streaks.visible = true; this.ui.banner({ kind: 'info', title: `<span class="emo">✨</span> WARP DRIVE ENGAGED`, sub: `Destination: ${this.dest.name}`, life: 2.4 }); }
      this.vel = lerp(this.vel, 900, dt * 1.5);
      rp.y += this.vel * dt; R.setThrust(1.2); R.flameStretch = 1 + 1.5 * smooth(t / 0.8);
      this.space = 1;
      Wd.streakMat.opacity = smooth(t / 0.8);
      updateStreaks(Wd, rp, this.vel * 1.2, dt);
      this.camera.fov = 50 + smooth(t / 1.6) * 28; this.camera.updateProjectionMatrix();
      camPos.copy(rp).add(new THREE.Vector3(11, -4, 27)); look.copy(rp).add(new THREE.Vector3(0, 7, 0));
      this.shake = Math.max(this.shake, 0.12);
      this.ui.setTelemetry(rp.y * 0.12 + t * 4000, 28000 + t * 90000);
      if (t > 1.9) this.ui.flash(clamp((t - 1.9) / 0.35, 0, 1));
      if (t > 2.3) this.beginArrival();
    } else if (ph === 'arrival') {
      this.updateArrival(dt, t, camPos, look);
    } else if (ph === 'complete') {
      this.updateArrival(dt, 0, camPos, look);
      if (t > 8.5 && !this._fading) { this._fading = true; this.ui.hideCard(); this.ui.fade(1); }
      if (t > 9.2) { this._fading = false; this.startMission(this.mission + 1); this.ui.fade(0); camPos.set(0.6, 9.5, 40); look.set(0.8, 6.9, 0); this.camPos.copy(camPos); this.camLook.copy(look); }
    }

    // space / sky blend
    const s = this.space || 0;
    Wd.skyMat.uniforms.space.value = s; Wd.starMat.uniforms.uOpacity.value = smooth((s - 0.25) / 0.6);
    Wd.starMat.uniforms.uTime.value = this.time;
    Wd.nebula.children.forEach((n) => (n.material.opacity = n.userData.base * smooth((s - 0.4) / 0.6)));
    Wd.destSpriteMat.opacity = 0.85 * (1 - s);
    this.scene.fog.near = 140 + s * 4000; this.scene.fog.far = 900 + s * 9000;
    this.scene.fog.color.setRGB(lerp(0.81, 0.0, s), lerp(0.91, 0.01, s), lerp(1.0, 0.03, s));
    this.hemi.intensity = lerp(1.5, 0.5, s); this.hemi.color.setRGB(lerp(0.81, 0.55, s), lerp(0.91, 0.5, s), lerp(1, 0.75, s)); this.hemi.groundColor.setRGB(lerp(0.44, 0.12, s), lerp(0.56, 0.1, s), lerp(0.35, 0.18, s)); this.renderer.toneMappingExposure = 1.0;
    Wd.sky.position.copy(this.camera.position); Wd.stars.position.copy(this.camera.position); Wd.nebula.position.copy(this.camera.position);
    Wd.destSprite.position.set(this.camera.position.x - 150, 330 + this.camera.position.y * 0.6, -600);
    // ambient world motion
    Wd.radar.rotation.y += dt * 0.8;
    Wd.beaconMat.emissiveIntensity = (Math.sin(this.time * 4) > 0.3) ? 6 : 0.3;
    Wd.padLights.forEach((l, i) => (l.material.emissiveIntensity = 1 + 1.5 * Math.max(0, Math.sin(this.time * 5 - i * 0.6))));
    Wd.clouds.children.forEach((c) => { c.position.x += c.userData.drift * dt * 0.6; if (c.userData.rad) c.visible = c.position.distanceTo(this.camera.position) > c.userData.rad; });
    Wd.elevMat.emissiveIntensity = 0.8 + 0.6 * Math.sin(this.time * 6);
    // subsystems
    this.updateWalkers(dt); this.updateFx(dt);
    R.update(dt);
    this.fire.update(dt); this.smoke.update(dt); this.sparks.update(dt);
    // sun & shadow follow focus
    const focus = (ph === 'arrival' || ph === 'complete') ? this.landSite : rp;
    this.sun.target.position.copy(focus).add(new THREE.Vector3(0, 6, 0));
    this.sun.position.copy(this.sun.target.position).add(ph === 'arrival' || ph === 'complete' ? new THREE.Vector3(-60, 38, 30) : new THREE.Vector3(-28, 45, 36));
    // camera smoothing + shake
    const k = (ph === 'warp' || ph === 'ascent') ? 1 : 1 - Math.exp(-dt * 4);
    if (!this.camInit) { this.camPos.copy(camPos); this.camLook.copy(look); this.camInit = true; }
    this.camPos.lerp(camPos, k); this.camLook.lerp(look, k);
    this.shake = Math.max(0, this.shake - dt * 0.25);
    const sh = this.shake;
    this.camera.position.copy(this.camPos).add(new THREE.Vector3((rng() - 0.5) * sh, (rng() - 0.5) * sh, (rng() - 0.5) * sh));
    this.camera.lookAt(this.camLook);
    this.ui.update(dt);
  }

  emitPadSmoke(dt, k) {
    const n = Math.floor(dt * 90 * k * this.quality + rng());
    const rp = this.rocket.group.position;
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, v = rand(6, 16);
      this.smoke.spawn({ x: Math.cos(a) * 1.5, y: PAD_TOP + 0.6, z: Math.sin(a) * 1.5, vx: Math.cos(a) * v, vy: rand(0.5, 3.5), vz: Math.sin(a) * v, life: rand(2.6, 4.5), s0: 2.5, s1: rand(9, 15), c0: C(0.95, 0.92, 0.9), c1: C(0.72, 0.74, 0.8), a: 0.6, drag: 0.9 });
    }
    // fire glow lighting the smoke near the pad
    if (rp.y < 20) for (let i = 0; i < n * 0.5; i++) { const a = rng() * Math.PI * 2; this.fire.spawn({ x: Math.cos(a) * 1.2, y: PAD_TOP + 0.5, z: Math.sin(a) * 1.2, vx: Math.cos(a) * 9, vy: rand(0, 2), vz: Math.sin(a) * 9, life: 0.5, s0: 2.5, s1: 4, c0: C(1.6, 0.7, 0.2), c1: C(0.6, 0.1, 0.02), a: 0.5, drag: 2 }); }
  }
  emitTrail(dt, k) {
    const nz = this.rocket.worldNozzles(this._nz ||= []); const p = nz[0];
    const n = Math.floor(dt * 50 * k * this.quality + rng());
    for (let i = 0; i < n; i++) {
      const y = p.y - rand(0, (this.vel || 0) * dt) - 2;
      this.smoke.spawn({ x: p.x + rand(-0.6, 0.6), y, z: p.z + rand(-0.6, 0.6), vx: rand(-1.5, 1.5), vy: rand(-2, 0), vz: rand(-1.5, 1.5), life: rand(3, 5), s0: 3, s1: rand(9, 14), c0: C(0.92, 0.92, 0.94), c1: C(0.75, 0.78, 0.85), a: 0.45 * k + 0.1, drag: 0.6 });
    }
  }
  emitFire(dt, power) {
    const R = this.rocket, nz = R.worldNozzles(this._nz2 ||= []);
    const vel = (this.phase === 'arrival') ? -(this.descVel || 0) : (this.vel || 0);
    const down = this.phase === 'arrival' ? -1 : -1;
    nz.forEach((p, idx) => {
      const main = idx === 0, rate = (main ? 160 : 70) * power;
      const n = Math.floor(dt * rate + rng());
      for (let i = 0; i < n; i++) {
        const back = rng() * Math.abs(vel) * dt; // fill the gap between frames
        const spread = main ? 0.35 : 0.2;
        this.fire.spawn({ x: p.x + rand(-spread, spread), y: p.y - back * Math.sign(vel || 1), z: p.z + rand(-spread, spread),
          vx: rand(-1.5, 1.5), vy: vel * 0.55 + down * rand(18, 30), vz: rand(-1.5, 1.5), life: rand(0.25, 0.5),
          s0: main ? rand(1.3, 2.0) : rand(0.8, 1.1), s1: main ? 3.0 : 1.8, c0: C(1.8, 1.3, 0.6), c1: C(1.0, 0.18, 0.03), a: 0.55, drag: 1 });
      }
    });
  }

  beginArrival() {
    this.setPhase('arrival');
    const R = this.rocket, P = this.planets[this.dest.key];
    this.world.site.visible = false; this.world.clouds.visible = false; this.world.streaks.visible = false;
    this.fire.clear(); this.smoke.clear();
    P.grp.visible = true; this.planetR = this.dest.radius;
    this.landSite = ARRIVAL.clone().add(new THREE.Vector3(0, this.planetR, 0));
    R.group.position.copy(this.landSite).add(new THREE.Vector3(0, 85, 0));
    this.camera.fov = 50; this.camera.updateProjectionMatrix();
    const cs = this.arrCamStart = this.landSite.clone().add(new THREE.Vector3(50, 40, 165));
    this.camPos.copy(cs); this.camLook.copy(this.landSite).add(new THREE.Vector3(0, 22, 0));
    this.ui.flash(1); this.ui.banner({ kind: 'info', title: `<span class="emo">🪐</span> ARRIVING AT ${this.dest.name}`, sub: 'Preparing for touchdown…', life: 3.2 });
    this.space = 1; this.landed = false; this.vel = 0; this.arrT = 0; R.flameStretch = 1;
    this.drawFlag(this.mission); this.flag.visible = false;
  }
  updateArrival(dt, _t, camPos, look) {
    const t = (this.arrT += dt);
    const R = this.rocket, site = this.landSite, rp = R.group.position;
    const TD = 6.5;
    if (t < TD) {
      const k = t / TD, alt = 85 * Math.pow(1 - k, 2.0);
      const prev = rp.y; rp.copy(site).add(new THREE.Vector3(0, alt, 0)); this.descVel = (prev - rp.y) / dt;
      R.setThrust(0.35 + 0.65 * smooth((k - 0.4) / 0.6)); this.emitFire(dt, 0.4 + 0.6 * k);
      if (alt < 14) this.emitDust(dt, 1 - alt / 14);
      this.ui.setTelemetry(alt * 0.05, Math.abs(this.descVel) * 3.6 * 4);
    } else {
      if (!this.landed) {
        this.landed = true; rp.copy(site); R.setThrust(0); this.descVel = 0; this.shake = 0.35;
        for (let i = 0; i < 90; i++) this.emitDust(1 / 30, 3);
        this.ui.showTelemetry(false);
        this.ui.banner({ kind: 'gold', big: true, title: 'TOUCHDOWN!', sub: `Welcome to ${this.dest.name}`, life: 2.5 });
      }
    }
    if (t > TD + 0.6 && !this.flag.visible) {
      this.flag.visible = true; this.flag.position.copy(site).add(new THREE.Vector3(5.5, -0.2, 3.2)); this.flagT = 0;
      this.spawnLandCrew();
    }
    if (this.flag.visible) {
      this.flagT += dt; const s = Math.max(0.001, Math.min(1, this.flagT / 0.5)); this.flag.scale.set(1, s, 1);
      const pos = this.flagCloth.geometry.attributes.position, b = this.flagBase;
      for (let i = 0; i < pos.count; i++) { const x = b[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 2.4 - this.time * 3) * 0.12 * x; }
      pos.needsUpdate = true;
    }
    this.landCrew.forEach((l, i) => {
      l.t += dt; const hop = Math.max(0, Math.sin(l.t * 3.2 + i)) * 1.4;
      l.a.root.position.set(l.x, site.y + hop - 0.05, l.z);
      l.a.animate(dt, false, Math.atan2(28 - l.z, 10 - l.x) * 0.7, { cheer: true });
    });
    if (t > TD + 2.6 && this.phase === 'arrival') {
      this.setPhase('complete'); this.notify('arrive', { planet: this.dest.name }); const top = [...this.stats.users.values()].filter((s) => s.inCrew).sort((a, b) => b.score - a.score).slice(0, 5);
      this.ui.showCard({ mission: this.mission, dest: this.dest.name, crew: this.crew.length, likes: this.stats.likes, gifts: this.stats.gifts, next: this.nextDest.name,
        top: top.map((s) => ({ name: s.user.nickname, avatar: s.user.avatar, score: s.score, commander: s.commander })) });
    }
    // camera: wide approach -> close-up, then slow orbit
    const ck = easeInOut(Math.min(t, TD + 1) / (TD + 1));
    const orbit = Math.max(0, t - TD) * 0.05;
    const close = site.clone().add(new THREE.Vector3(Math.sin(0.35 + orbit) * 30, 7.5, Math.cos(0.35 + orbit) * 30));
    camPos.copy(this.arrCamStart).lerp(close, ck);
    look.copy(site).add(new THREE.Vector3(0, 22, 0)).lerp(rp.clone().add(new THREE.Vector3(0, 4.5, 0)), smooth((t - 1.0) / (TD - 1)));
  }
  emitDust(dt, k) {
    const site = this.landSite, col = new THREE.Color(this.dest.dust);
    const n = Math.floor(dt * 70 * k * this.quality + rng());
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, v = rand(5, 14);
      this.smoke.spawn({ x: site.x + Math.cos(a) * 1.5, y: site.y + 0.4, z: site.z + Math.sin(a) * 1.5, vx: Math.cos(a) * v, vy: rand(0.3, 2.5), vz: Math.sin(a) * v, life: rand(1.5, 3), s0: 1.5, s1: rand(5, 9), c0: C(col.r * 1.1, col.g * 1.1, col.b * 1.1), a: 0.8, drag: 1.4 });
    }
  }
  spawnLandCrew() {
    const top = [...this.stats.users.values()].filter((s) => s.inCrew).sort((a, b) => b.score - a.score).slice(0, 4);
    const spots = [[-4.2, 3.5], [4.0, 5.6], [-2.0, 6.2], [1.6, 7.4]];
    top.forEach((s, i) => {
      const a = new Astronaut(s.user, s.user.tex, s.user.colorIdx); if (s.commander) a.makeCommander(this.starTex);
      this.scene.add(a.root); this.landCrew.push({ a, t: -i * 0.25, x: this.landSite.x + spots[i][0], z: this.landSite.z + spots[i][1] });
    });
  }

  render() { this.composer.render(); }
  tick(dt) { this.update(dt); this.render(); }
  loop() {
    let last = performance.now();
    const step = (now) => {
      if (this.stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      this.tick(dt);
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }
  launch() {
    if (!this.ready || this.phase !== 'boarding') return;
    this.notify('full', { planet: this.dest?.name || '' });
    this.setPhase('countdown');
    this.ui.banner({ kind: 'info', big: true, title: 'LAUNCH NOW!', sub: 'Launch sequence started', life: 2.2 });
  }
  reset() {
    if (!this.ready) return;
    this.waitlist = []; this.users.clear(); this._fading = false;
    this.ui.fade(0); this.ui.hideCard();
    this.startMission(1, true);
  }
  applySettings(s = {}) {
    if (s.seats) {
      this.crewMax = Math.max(5, Math.min(50, +s.seats || this.crewMax));
      if (this.ui && (this.phase === 'boarding' || this.phase === 'countdown')) this.ui.setCrew(this.crew.length, this.crewMax);
    }
    if (typeof s.lite === 'boolean') {
      this.lite = !!s.lite;
      this.low = this.lite || this.software;
      this.quality = this.low ? 0.4 : 1;
      if (this.renderer) {
        const pr = this.low ? 0.7 : 1;
        this.renderer.setPixelRatio(pr);
        this.renderer.setSize(W, H, false);
        this.renderer.shadowMap.enabled = !this.low;
        if (this.sun) this.sun.castShadow = !this.low;
        if (this.bloom) this.bloom.enabled = !this.low;
        if (this.composer) { this.composer.setPixelRatio(pr); this.composer.setSize(W, H); }
      }
    }
  }
  stop() {
    this.stopped = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    try { this.renderer?.dispose(); } catch (e) {}
  }
}
