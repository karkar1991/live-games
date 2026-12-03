// 3D World Train Tour — comment boards, gifts take First Class, the train departs.
import * as THREE from '../../vendor/three170/three.module.js';
import { Particles } from '../../station3d/js/particles.js';
import { hashStr, canvasTex, makeAvatarCanvas, loadAvatarInto, makeSmokeTexture, makeGlowTexture, rand, clamp, lerp } from '../../station3d/js/util.js';
import { createStage, applyQuality, sun } from '../../live3d/rig.js';
import { Person } from '../../live3d/person.js';
import { makeHUD, esc } from '../../live3d/hud.js';
import { buildLandmark } from '../../live3d/landmarks.js';
import { DOORS, CITY_Z, buildTrain, paintTrain, buildRoute } from './world.js';

const CITIES = [
  { name: 'PARIS', no: 'WT 101', platform: '3', landmark: 'eiffel' },
  { name: 'TOKYO', no: 'WT 218', platform: '1', landmark: 'fuji' },
  { name: 'NEW YORK', no: 'WT 440', platform: '7', landmark: 'liberty' },
  { name: 'LONDON', no: 'WT 312', platform: '4', landmark: 'ben' },
  { name: 'ROME', no: 'WT 515', platform: '2', landmark: 'colosseum' },
  { name: 'SYDNEY', no: 'WT 808', platform: '5', landmark: 'opera' }
];
const TIER_COINS = { 1: 1, 2: 30, 3: 199, 4: 1000 };
const _wp = new THREE.Vector3();
const _cam = new THREE.Vector3();
const _look = new THREE.Vector3();

export class Train3DGame {
  constructor(opts = {}) {
    this.root = opts.root || document;
    this.seats = Math.max(5, Math.min(50, +opts.seats || 8));
    this.lite = !!opts.lite;
    this.onNotice = opts.onNotice || (() => {});
    this.phase = 'loading';
    this.users = new Map();
    this.pax = new Map();
    this.walkers = [];
    this.wait = [];
    this.crew = [];
    this.boarded = 0;
    this.level = 0;
    this.mission = 1;
    this.inbox = [];
    this.ready = false;
    this.stopped = false;
    this.time = 0;
    this.phaseT = 0;
    this.vel = 0;
    this.doorN = 0;
    this.toot = 0;
    this.init().catch((e) => { console.error(e); const m = this.$('loading'); if (m) m.textContent = 'Error: ' + e.message; });
  }
  $(id) { return this.root.getElementById(id); }
  notify(kind, info) { try { this.onNotice(kind, info || {}); } catch (e) { console.error(e); } }

  async init() {
    await document.fonts.load('700 40px Fredoka').catch(() => {});
    await document.fonts.load('800 40px Orbitron').catch(() => {});
    const canvas = this.$('gl');
    this.stage = createStage(canvas, { lite: this.lite, bloom: 0.38 });
    const { scene, camera } = this.stage;
    this.scene = scene;
    this.camera = camera;
    scene.background = new THREE.Color(0x8ec8f5);
    scene.fog = new THREE.Fog(0xb7ddf8, 40, 160);
    this.lights = sun(scene, this.stage.low);
    this.train = buildTrain();
    scene.add(this.train.group);
    this.route = buildRoute(scene, this.stage.low, CITIES[0].landmark);
    this.smokeTex = makeSmokeTexture();
    this.smoke = new Particles(this.stage.low ? 500 : 1400, this.smokeTex, { additive: false });
    this.glow = new Particles(this.stage.low ? 250 : 700, makeGlowTexture(), { additive: true });
    scene.add(this.smoke.points, this.glow.points);
    const ps = 1920 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    this.smoke.material.uniforms.uScale.value = ps * 0.85;
    this.glow.material.uniforms.uScale.value = ps;
    this.hud = makeHUD(this.root);
    this.camPos = new THREE.Vector3(-18, 6.4, 20);
    this.camLook = new THREE.Vector3(1, 2, -8);
    camera.position.copy(this.camPos);
    const loading = this.$('loading'); if (loading) loading.remove();
    this.startRound(1, true);
    this.ready = true;
    this.inbox.splice(0).forEach((e) => this.handleEvent(e));
    this.loop();
  }

  startRound(n) {
    this.mission = n;
    this.city = CITIES[(n - 1) % CITIES.length];
    this.next = CITIES[n % CITIES.length];
    this.walkers.forEach((w) => w.person.dispose());
    this.walkers = [];
    this.crew = [];
    this.boarded = 0;
    this.level = 0;
    this.vel = 0;
    this.pax = new Map();
    this.train.group.position.set(0, 0.2, 0);
    this.train.group.rotation.set(0, 0, 0);
    paintTrain(this.train, 0);
    this.train.boilerMat.color.set(0x2a3344);
    this.train.boilerMat.emissive.set(0x000000);
    this.train.boilerMat.emissiveIntensity = 0;
    this.train.boilerMat.metalness = 0.55;
    if (this.route.mark) this.route.mark.removeFromParent();
    this.route.mark = buildLandmark(this.city.landmark);
    this.route.mark.position.set(-16, 0, CITY_Z + 8);
    this.scene.add(this.route.mark);
    this.smoke.clear(); this.glow.clear();
    this.hud.hideCard();
    this.hud.fadeTo(0);
    this.phase = 'boarding';
    this.phaseT = 0;
    this.paintBoard();
    this.hud.banner({ kind: 'info', title: `Next stop <b>${this.city.name}</b>`, sub: `Train ${this.city.no} · Platform ${this.city.platform}`, life: 3.4 });
    const waiting = this.wait.splice(0);
    waiting.forEach((u, i) => setTimeout(() => { if (!this.stopped) this.board(u, false); }, 400 + i * 500));
  }
  paintBoard() {
    this.$('city').textContent = this.city.name;
    this.$('tno').textContent = this.city.no;
    this.$('plat').textContent = this.city.platform;
    this.$('count').textContent = `${this.boarded}/${this.seats}`;
    this.$('fill').style.width = (100 * this.boarded / this.seats) + '%';
  }

  userOf(raw) {
    raw = raw || {};
    const id = String(raw.id || raw.uniqueId || raw.nickname || 'guest');
    let u = this.users.get(id);
    if (!u) {
      u = { id, nickname: raw.nickname || raw.uniqueId || 'Guest', colorIdx: hashStr(id) % 8 };
      u.canvas = makeAvatarCanvas(u);
      u.tex = canvasTex(u.canvas);
      u.avatar = u.canvas.toDataURL();
      const url = raw.avatarUrl || raw.profilePictureUrl;
      if (url) loadAvatarInto(u.canvas, url, () => { u.tex.needsUpdate = true; try { u.avatar = u.canvas.toDataURL(); } catch (e) {} });
      this.users.set(id, u);
    }
    return u;
  }
  stat(user) {
    let s = this.pax.get(user.id);
    if (!s) {
      s = { id: user.id, user: { nickname: user.nickname, avatarUrl: user.avatar }, score: 0, first: false, in: false };
      this.pax.set(user.id, s);
    }
    s.user.avatarUrl = user.avatar || s.user.avatarUrl;
    return s;
  }

  handleEvent(ev) {
    if (!ev) return;
    if (!this.ready) { this.inbox.push(ev); return; }
    let type = String(ev.type || '').toLowerCase();
    if (type === 'chat') type = 'comment';
    if (type === 'member') type = 'join';
    const user = this.userOf(ev.user || ev);
    const st = this.stat(user);
    if (type === 'comment' || type === 'join') {
      st.score += 2;
      const text = ev.comment ? String(ev.comment).slice(0, 42) : '';
      if (!this.board(user, false) && text) this.hud.feed({ kind: 'info', avatar: user.avatar, name: user.nickname, text: esc(text) });
    } else if (type === 'like') {
      const n = Math.max(1, +ev.count || 1);
      st.score += n;
      this.whistle(n);
      if (n >= 10) this.hud.feed({ kind: 'like', avatar: user.avatar, name: user.nickname, text: `sent ${n} likes` });
    } else if (type === 'follow' || type === 'share') {
      st.score += 8;
      const word = type === 'share' ? 'sharing' : 'the follow';
      this.hud.banner({ kind: 'follow', avatar: user.avatar, title: `Thanks for ${word}, ${esc(user.nickname)}!`, life: 3 });
      this.hud.feed({ kind: 'follow', avatar: user.avatar, name: user.nickname, text: type === 'share' ? 'shared the LIVE' : 'followed' });
    } else if (type === 'gift') {
      const tier = +ev.tier || ( (+ev.diamondCount || +ev.value || 10) >= 1000 ? 4 : (+ev.diamondCount || 10) >= 100 ? 3 : (+ev.diamondCount || 10) >= 10 ? 2 : 1);
      const coins = +ev.diamondCount || +ev.value || TIER_COINS[tier] || 10;
      st.score += coins * 8 + tier * 40;
      st.first = true;
      this.gift(user, ev.giftName || 'Gift', tier);
    }
  }

  board(user, first) {
    const st = this.stat(user);
    if (st.in) return false;
    if (this.phase !== 'boarding' || this.crew.length >= this.seats) {
      if (!this.wait.includes(user)) this.wait.push(user);
      return false;
    }
    st.in = true;
    st.first = st.first || first;
    this.crew.push(user);
    this.spawn(user, st.first);
    this.hud.feed({ kind: 'info', avatar: user.avatar, name: user.nickname, text: st.first ? 'First Class' : 'boarded' });
    return true;
  }
  spawn(user, first) {
    const door = first ? DOORS.first : DOORS.standard[this.doorN++ % DOORS.standard.length];
    const z = door.z + rand(-0.6, 0.6);
    const person = new Person(user, user.tex, { colorIdx: user.colorIdx, bag: !first, scale: 0.9 });
    if (first) person.setFirst(true);
    person.root.position.set(9.4, 0.95, z);
    this.scene.add(person.root);
    this.walkers.push({
      person, user, first, step: 0,
      legs: [{ to: [3.3, z] }, { to: [door.x + 0.7, door.z] }, { to: [door.x, door.z] }, { enter: true }]
    });
  }
  onBoarded(w) {
    const p = w.person.root.position.clone();
    w.person.dispose();
    this.boarded++;
    this.paintBoard();
    this.glowBurst(p, 10);
  }
  beginDepart(full) {
    if (this.phase !== 'boarding' && this.phase !== 'depart') return;
    if (full) this.notify('full', { city: this.city.name });
    this.walkers.forEach((w) => { w.person.dispose(); this.boarded++; });
    this.walkers = [];
    this.paintBoard();
    this.phase = 'depart';
    this.phaseT = 0;
    this.notify('depart', { city: this.city.name });
    this.hud.banner({ kind: 'info', big: true, title: 'ALL ABOARD', sub: `Departing for ${this.city.name}`, life: 2.6 });
    this.toot = 1.4;
  }
  gift(user, name, tier) {
    this.level = Math.max(this.level, tier);
    paintTrain(this.train, this.level);
    const st = this.stat(user);
    st.first = true;
    if (!st.in) this.board(user, true);
    else {
      const w = this.walkers.find((x) => x.user === user);
      if (w) { w.first = true; w.person.setFirst(true); }
    }
    const labels = ['', 'Gold trim', 'Carriage lights', 'Flags flying', 'Golden express'];
    this.hud.banner({ kind: 'gift', avatar: user.avatar, title: `${esc(user.nickname)} sent ${esc(name)}`, sub: labels[tier] + ' · First Class', life: 2.8 });
    this.glowBurst(this.train.group.position.clone().setY(2.4), 16 + tier * 10);
  }
  whistle(n) {
    this.toot = Math.max(this.toot, n >= 15 ? 1.3 : 0.8);
    const p = this.train.chimney.getWorldPosition(_wp);
    const count = Math.round(Math.min(26, 6 + n / 4) * this.stage.quality);
    for (let i = 0; i < count; i++) {
      this.smoke.spawn({ x: p.x + rand(-0.2, 0.2), y: p.y, z: p.z + rand(-0.2, 0.2), vx: rand(-0.6, 0.6), vy: rand(1.5, 3.5), vz: rand(-0.4, 0.8), life: rand(1.2, 2.2), s0: 0.4, s1: 1.8, c0: { r: 0.95, g: 0.95, b: 0.98 }, a: 0.55, drag: 0.6 });
    }
  }
  glowBurst(p, n) {
    for (let i = 0; i < n * this.stage.quality; i++) {
      const a = Math.random() * Math.PI * 2;
      this.glow.spawn({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * rand(1, 4), vy: rand(1, 4), vz: Math.sin(a) * rand(1, 4), life: rand(0.5, 1.1), s0: 0.5, s1: 0.15, c0: { r: 1.4, g: 0.9, b: 0.3 }, a: 1, drag: 1.2, g: -1 });
    }
  }

  update(dt) {
    this.time += dt;
    this.phaseT += dt;
    const train = this.train.group;
    const q = this.stage.quality;
    if (this.phase === 'boarding' || this.phase === 'depart') {
      const p = this.train.chimney.getWorldPosition(_wp);
      if (Math.random() < dt * 8) this.smoke.spawn({ x: p.x, y: p.y, z: p.z, vx: rand(-0.3, 0.3), vy: rand(0.8, 1.6), vz: rand(0.2, 0.8), life: 1.8, s0: 0.35, s1: 1.4, c0: { r: 1, g: 1, b: 1 }, a: 0.4, drag: 0.5 });
    }
    this.walkers = this.walkers.filter((w) => {
      const leg = w.legs[w.step];
      const pos = w.person.root.position;
      if (!leg) { this.onBoarded(w); return false; }
      if (leg.enter) {
        pos.x -= dt * 1.4;
        w.person.animate(dt, true, -Math.PI / 2, { scale: clamp(1 - (1.4 - pos.x), 0.05, 1) });
        if (pos.x < 0.7) { this.onBoarded(w); return false; }
        return true;
      }
      const dx = leg.to[0] - pos.x, dz = leg.to[1] - pos.z, d = Math.hypot(dx, dz);
      const step = 2.6 * dt;
      if (d <= step) { pos.x = leg.to[0]; pos.z = leg.to[1]; w.step++; }
      else { pos.x += dx / d * step; pos.z += dz / d * step; }
      pos.y = 0.95;
      w.person.animate(dt, true, Math.atan2(dx, dz));
      return true;
    });
    if (this.phase === 'boarding' && this.crew.length >= this.seats && this.boarded >= this.seats && this.walkers.length === 0) this.beginDepart(true);

    if (this.phase === 'depart') {
      this.vel = Math.min(16, this.vel + dt * 8);
      train.position.z += this.vel * dt;
      if (this.phaseT > 2.4) { this.phase = 'travel'; this.phaseT = 0; }
    } else if (this.phase === 'travel') {
      this.vel = Math.min(48, this.vel + dt * 10);
      const left = CITY_Z - 18 - train.position.z;
      if (left < 40) this.vel = Math.max(8, this.vel * (1 - dt * 1.5));
      train.position.z += this.vel * dt;
      if (train.position.z >= CITY_Z - 16) { this.phase = 'arrive'; this.phaseT = 0; train.position.z = CITY_Z - 16; this.vel = 0; }
    } else if (this.phase === 'arrive') {
      if (this.phaseT > 0.8 && !this._card) {
        this._card = true;
        this.notify('arrive', { city: this.city.name });
        const top = [...this.pax.values()].filter((s) => s.in).sort((a, b) => b.score - a.score).slice(0, 5);
        const rows = top.map((s, i) => `<div class="row"><span class="rk">${i + 1}</span><img alt="" src="${s.user.avatarUrl}"><span class="nm">${esc(s.user.nickname)}${s.first ? '<i>1ST</i>' : ''}</span><span class="sc">${s.score}</span></div>`).join('');
        this.hud.showCard(`<h1>ARRIVED</h1><div class="sub">${this.city.name} · ${this.city.no}</div><div class="lb">TOP PASSENGERS</div>${rows || '<div class="sub">The carriages were quiet.</div>'}<div class="next">Next city <b>${this.next.name}</b></div>`);
      }
      if (this.phaseT > 8.2) { this._card = false; this.hud.fadeTo(1); }
      if (this.phaseT > 9) { this.hud.fadeTo(0); this.startRound(this.mission + 1); }
    }

    const spin = (this.vel + (this.phase === 'boarding' ? 0 : 0)) * dt / 0.48;
    this.train.wheels.forEach((w) => { w.rotation.x -= spin || (this.phase === 'depart' ? dt * 4 : 0); });
    this.train.flags.children.forEach((f, i) => { const cloth = f.children[1]; if (cloth) cloth.rotation.y = Math.sin(this.time * 5 + i) * 0.5; });

    const inTunnel = train.position.z > 145 && train.position.z < 210;
    this.lights.hemi.intensity = inTunnel ? 0.25 : 1.35;
    this.scene.fog.near = inTunnel ? 8 : 40;
    this.scene.fog.far = inTunnel ? 40 : 160;
    this.scene.fog.color.set(inTunnel ? 0x1c2030 : 0xb7ddf8);

    const focus = train.position;
    if (this.phase === 'boarding') {
      _cam.set(-18 + Math.sin(this.time * 0.18) * 1.2, 6.2, 18);
      _look.set(1.2, 2.1, -8);
    } else if (this.phase === 'arrive' || this.phase === 'complete') {
      _cam.set(focus.x + 14, 8, focus.z + 6);
      _look.set(-8, 4, CITY_Z + 6);
    } else {
      _cam.set(focus.x - 14, 6.2, focus.z - 16);
      _look.set(focus.x, 2.4, focus.z + 8);
    }
    const k = 1 - Math.exp(-dt * (this.phase === 'boarding' ? 2.2 : 3.2));
    this.camPos.lerp(_cam, k);
    this.camLook.lerp(_look, k);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.lights.dir.target.position.set(focus.x, 2, focus.z);
    this.lights.dir.position.copy(this.lights.dir.target.position).add(new THREE.Vector3(-18, 26, 10));

    const chimney = this.train.chimney.getWorldPosition(_wp);
    if ((this.phase === 'travel' || this.phase === 'depart') && this.vel > 2) {
      const n = Math.floor(dt * 30 * q + Math.random());
      for (let i = 0; i < n; i++) this.smoke.spawn({ x: chimney.x + rand(-0.2, 0.2), y: chimney.y, z: chimney.z, vx: rand(-0.4, 0.4), vy: rand(1, 2), vz: -this.vel * 0.05, life: 1.4, s0: 0.4, s1: 1.6, c0: { r: 0.95, g: 0.95, b: 0.97 }, a: 0.45, drag: 0.4 });
    }
    this.smoke.update(dt);
    this.glow.update(dt);
    const toot = this.$('toot');
    if (toot) {
      this.toot = Math.max(0, this.toot - dt);
      toot.style.visibility = this.toot > 0.05 ? 'visible' : 'hidden';
      toot.style.opacity = String(clamp(this.toot * 1.4, 0, 1));
      toot.style.transform = `translate(-50%, ${(-1 + this.toot) * 20}px) scale(${1 + (1 - this.toot) * 0.15})`;
    }
    this.hud.update(dt);
  }

  loop() {
    let last = performance.now();
    const step = (now) => {
      if (this.stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      this.update(dt);
      this.stage.composer.render();
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }
  launch() { if (this.ready && this.phase === 'boarding') this.beginDepart(true); }
  reset() { if (this.ready) { this.wait = []; this._card = false; this.startRound(1); } }
  applySettings(s = {}) {
    if (s.seats) {
      this.seats = Math.max(5, Math.min(50, +s.seats || this.seats));
      if (this.phase === 'boarding') this.paintBoard();
    }
    if (typeof s.lite === 'boolean') {
      this.lite = !!s.lite;
      if (this.stage) { applyQuality(this.stage, this.lite); if (this.lights) this.lights.dir.castShadow = !this.stage.low; }
    }
  }
  stop() {
    this.stopped = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    try { this.stage?.renderer?.dispose(); } catch (e) {}
  }
}
