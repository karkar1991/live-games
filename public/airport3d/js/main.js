// 3D Airport Boarding — comment walks to the jet bridge, gifts fly Business.
import * as THREE from '../../vendor/three170/three.module.js';
import { Particles } from '../../station3d/js/particles.js';
import { hashStr, canvasTex, makeAvatarCanvas, loadAvatarInto, makeGlowTexture, makeCanvas, rand, clamp, smooth } from '../../station3d/js/util.js';
import { createStage, applyQuality, sun } from '../../live3d/rig.js';
import { Person } from '../../live3d/person.js';
import { makeHUD, esc } from '../../live3d/hud.js';
import { buildTerminal, buildPlane, paintPlane, buildAirfield, placeLandmark } from './world.js';

const CITIES = [
  { name: 'SYDNEY', flight: 'SL 842', gate: 'A16', landmark: 'opera' },
  { name: 'SEOUL', flight: 'SL 753', gate: 'A8', landmark: 'seoul' },
  { name: 'TOKYO', flight: 'SL 318', gate: 'B4', landmark: 'fuji' },
  { name: 'PARIS', flight: 'SL 207', gate: 'C12', landmark: 'eiffel' },
  { name: 'NEW YORK', flight: 'SL 109', gate: 'A3', landmark: 'liberty' },
  { name: 'DUBAI', flight: 'SL 561', gate: 'B9', landmark: 'burj' }
];
const _cam = new THREE.Vector3();
const _look = new THREE.Vector3();

function altitude(z) {
  if (z < 28) return 0;
  if (z < 120) return smooth((z - 28) / 92) * 24;
  if (z < 210) return 24;
  if (z < 292) return 24 * (1 - smooth((z - 210) / 82));
  return 0;
}

export class Airport3DGame {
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
    this.seatN = 10;
    this.cards = [];
    this.passT = 0;
    this.cheer = 0;
    this.init().catch((e) => { console.error(e); const el = this.$('loading'); if (el) el.textContent = 'Error: ' + e.message; });
  }
  $(id) { return this.root.getElementById(id); }
  notify(kind, info) { try { this.onNotice(kind, info || {}); } catch (e) { console.error(e); } }

  async init() {
    await document.fonts.load('700 40px Fredoka').catch(() => {});
    await document.fonts.load('800 40px Orbitron').catch(() => {});
    const canvas = this.$('gl');
    this.stage = createStage(canvas, { lite: this.lite, bloom: 0.32 });
    const { scene, camera } = this.stage;
    this.scene = scene;
    this.camera = camera;
    scene.background = new THREE.Color(0x8ecfff);
    scene.fog = new THREE.Fog(0xc5e6ff, 50, 220);
    this.lights = sun(scene, this.stage.low);
    this.terminal = buildTerminal(scene);
    this.plane = buildPlane();
    scene.add(this.plane.group);
    this.field = buildAirfield(scene, this.stage.low);
    this.sparks = new Particles(this.stage.low ? 300 : 800, makeGlowTexture(), { additive: true });
    scene.add(this.sparks.points);
    const ps = 1920 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    this.sparks.material.uniforms.uScale.value = ps;
    this.cardTex = this.makeCards();
    this.hud = makeHUD(this.root);
    this.camPos = new THREE.Vector3(8, 4.2, 11);
    this.camLook = new THREE.Vector3(30, 2.2, 1);
    camera.position.copy(this.camPos);
    const loading = this.$('loading'); if (loading) loading.remove();
    this.startRound(1);
    this.ready = true;
    this.inbox.splice(0).forEach((e) => this.handleEvent(e));
    this.loop();
  }
  makeCards() {
    const colors = ['#ff8a65', '#4fc3f7', '#ba68c8', '#66bb6a', '#ffd54f', '#5c6bc0'];
    return colors.map((col) => {
      const c = makeCanvas(128, 80), g = c.getContext('2d');
      g.fillStyle = col; g.fillRect(0, 0, 128, 80);
      g.fillStyle = '#fff'; g.fillRect(8, 8, 112, 64);
      g.fillStyle = col; g.fillRect(16, 20, 70, 8); g.fillRect(16, 36, 46, 8);
      return canvasTex(c);
    });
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
    this.seatN = 10;
    this.pax = new Map();
    this._card = false;
    this.plane.group.position.set(34, 0, 6);
    this.plane.group.rotation.set(0, 0, 0);
    paintPlane(this.plane, 0);
    this.terminal.bridge.position.x = 24;
    this.terminal.bridge.visible = true;
    this.terminal.group.visible = true;
    this.mark = placeLandmark(this.scene, this.city.landmark, this.mark);
    this.cards.forEach((c) => c.removeFromParent());
    this.cards = [];
    this.sparks.clear();
    this.hud.hideCard();
    this.hud.fadeTo(0);
    this.phase = 'boarding';
    this.phaseT = 0;
    this.paintBoard();
    this.hud.banner({ kind: 'info', title: `Now boarding <b>${this.city.name}</b>`, sub: `${this.city.flight} · Gate ${this.city.gate}`, life: 3.2 });
    const waiting = this.wait.splice(0);
    waiting.forEach((u, i) => setTimeout(() => { if (!this.stopped && this.phase === 'boarding') this.board(u, false); }, 400 + i * 450));
  }
  paintBoard() {
    this.$('city').textContent = this.city.name;
    this.$('flight').textContent = this.city.flight;
    this.$('gate').textContent = this.city.gate;
    this.$('count').textContent = `${this.boarded}/${this.seats}`;
    this.$('fill').style.width = (100 * Math.min(1, this.boarded / this.seats)) + '%';
    const status = this.phase === 'boarding' ? 'BOARDING' : this.phase === 'taxi' ? 'TAXI' : this.phase === 'flight' ? 'AIRBORNE' : 'ARRIVED';
    this.$('status').textContent = status;
  }
  showPass(user, business) {
    const seat = business ? (2 + (this.seatN % 4)) + 'A' : (this.seatN++) + String.fromCharCode(65 + (this.seatN % 6));
    this.$('pass-name').textContent = user.nickname;
    this.$('pass-seat').textContent = `${seat} · ${business ? 'BUSINESS' : 'ECONOMY'}`;
    this.$('pass-to').textContent = `${this.city.name} · ${this.city.flight}`;
    this.$('pass-av').src = user.avatar || '';
    this.$('pass').classList.toggle('biz', !!business);
    this.passT = 2.6;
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
      s = { id: user.id, user: { nickname: user.nickname, avatarUrl: user.avatar }, score: 0, business: false, in: false };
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
      if (!this.board(user, false) && ev.comment) this.hud.feed({ avatar: user.avatar, name: user.nickname, text: esc(String(ev.comment).slice(0, 42)) });
    } else if (type === 'like') {
      const n = Math.max(1, +ev.count || 1);
      st.score += n;
      this.cheer = 1.2;
      this.burst(new THREE.Vector3(18, 1.6, 0), Math.min(24, 6 + n / 5));
    } else if (type === 'follow' || type === 'share') {
      st.score += 8;
      const word = type === 'share' ? 'sharing' : 'the follow';
      this.hud.banner({ kind: 'follow', avatar: user.avatar, title: `Thanks for ${word}, ${esc(user.nickname)}!`, life: 3 });
    } else if (type === 'gift') {
      const coins = +ev.diamondCount || +ev.value || 10;
      const tier = +ev.tier || (coins >= 1000 ? 4 : coins >= 100 ? 3 : coins >= 10 ? 2 : 1);
      st.score += coins * 8 + tier * 50;
      st.business = true;
      this.gift(user, ev.giftName || 'Gift', tier);
    }
  }
  board(user, business) {
    const st = this.stat(user);
    if (st.in) return false;
    if (this.phase !== 'boarding' || this.crew.length >= this.seats) {
      if (!this.wait.includes(user)) this.wait.push(user);
      return false;
    }
    st.in = true;
    st.business = st.business || business;
    this.crew.push(user);
    this.showPass(user, st.business);
    const person = new Person(user, user.tex, { colorIdx: user.colorIdx, bag: !st.business, scale: 0.92 });
    if (st.business) person.setFirst(true);
    const z = rand(-2, 3);
    person.root.position.set(rand(0, 3), 0.15, 8 + rand(-1, 1));
    this.scene.add(person.root);
    this.walkers.push({
      person, user, step: 0,
      legs: [{ to: [12, z] }, { to: [22, 0.4] }, { to: [30, 0] }, { enter: true }]
    });
    this.hud.feed({ avatar: user.avatar, name: user.nickname, text: st.business ? 'Business class' : 'boarding' });
    return true;
  }
  onBoarded() {
    this.boarded++;
    this.paintBoard();
  }
  beginFlight() {
    if (this.phase !== 'boarding') return;
    this.walkers.forEach((w) => { w.person.dispose(); this.boarded++; });
    this.walkers = [];
    this.notify('full', { city: this.city.name });
    this.phase = 'taxi';
    this.phaseT = 0;
    this.notify('depart', { city: this.city.name });
    this.hud.banner({ kind: 'info', big: true, title: 'GATE CLOSED', sub: `Taxi to runway · ${this.city.name}`, life: 2.4 });
    this.paintBoard();
  }
  gift(user, name, tier) {
    this.level = Math.max(this.level, tier);
    paintPlane(this.plane, this.level);
    const st = this.stat(user);
    st.business = true;
    if (!st.in) this.board(user, true);
    else {
      const w = this.walkers.find((x) => x.user === user);
      if (w) w.person.setFirst(true);
    }
    const labels = ['', 'Gold stripe', 'Nav lights', 'Flags up', 'Golden livery'];
    this.hud.banner({ kind: 'gift', avatar: user.avatar, title: `${esc(user.nickname)} sent ${esc(name)}`, sub: labels[tier] + ' · Business', life: 2.8 });
    this.shower(8 + tier * 5);
    this.burst(this.plane.group.position.clone().setY(3), 12 + tier * 8);
  }
  burst(p, n) {
    const count = Math.round(n * this.stage.quality);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      this.sparks.spawn({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * rand(1, 3), vy: rand(1.2, 3.5), vz: Math.sin(a) * rand(1, 3), life: rand(0.6, 1.2), s0: 0.45, s1: 0.1, c0: { r: 1.3, g: 0.85, b: 0.4 }, a: 1, drag: 1, g: -1 });
    }
  }
  shower(n) {
    const origin = this.plane.group.position;
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.cardTex[i % this.cardTex.length], transparent: true }));
      s.position.set(origin.x + rand(-4, 4), origin.y + rand(4, 10), origin.z + rand(-3, 3));
      s.scale.set(1.1, 0.7, 1);
      s.userData = { v: new THREE.Vector3(rand(-1, 1), rand(-0.2, 0.8), rand(-1, 1)), life: 3.2 };
      this.scene.add(s);
      this.cards.push(s);
    }
  }

  update(dt) {
    this.time += dt;
    this.phaseT += dt;
    const plane = this.plane.group;
    this.walkers = this.walkers.filter((w) => {
      const leg = w.legs[w.step];
      const pos = w.person.root.position;
      if (!leg) { w.person.dispose(); this.onBoarded(); return false; }
      if (leg.enter) {
        pos.x += dt * 2.2;
        w.person.animate(dt, true, Math.PI / 2, { scale: clamp((33 - pos.x) / 2, 0.05, 1) });
        if (pos.x > 32.5) { w.person.dispose(); this.onBoarded(); return false; }
        return true;
      }
      const dx = leg.to[0] - pos.x, dz = leg.to[1] - pos.z, d = Math.hypot(dx, dz);
      const step = 2.8 * dt;
      if (d <= step) { pos.x = leg.to[0]; pos.z = leg.to[1]; w.step++; }
      else { pos.x += dx / d * step; pos.z += dz / d * step; }
      pos.y = pos.x > 24 ? 0.35 : 0.15;
      w.person.animate(dt, true, Math.atan2(dx, dz), { cheer: this.cheer > 0 && Math.random() < 0.5 });
      return true;
    });
    if (this.phase === 'boarding' && this.crew.length >= this.seats && this.boarded >= this.seats && this.walkers.length === 0) this.beginFlight();

    if (this.phase === 'taxi') {
      plane.position.z += dt * 10;
      this.terminal.bridge.position.x = Math.max(16, 24 - this.phaseT * 4);
      if (this.phaseT > 2.2) { this.phase = 'flight'; this.phaseT = 0; this.terminal.group.visible = false; this.terminal.bridge.visible = false; this.paintBoard(); }
    } else if (this.phase === 'flight') {
      const speed = 28 + Math.min(18, this.phaseT * 4);
      plane.position.z += dt * speed;
      const y = altitude(plane.position.z);
      const prev = plane.position.y;
      plane.position.y = y;
      const climb = (y - prev) / Math.max(dt, 0.001);
      plane.rotation.x = clamp(-climb * 0.03, -0.35, 0.25);
      if (plane.position.z >= 292 && y < 0.2) {
        plane.position.y = 0;
        plane.rotation.x = 0;
        this.phase = 'arrive';
        this.phaseT = 0;
        this.paintBoard();
      }
    } else if (this.phase === 'arrive') {
      if (this.phaseT > 0.6 && !this._card) {
        this._card = true;
        this.notify('arrive', { city: this.city.name });
        const top = [...this.pax.values()].filter((s) => s.in).sort((a, b) => b.score - a.score).slice(0, 5);
        const rows = top.map((s, i) => `<div class="row"><span class="rk">${i + 1}</span><img alt="" src="${s.user.avatarUrl}"><span class="nm">${esc(s.user.nickname)}${s.business ? '<i>BIZ</i>' : ''}</span><span class="sc">${s.score}</span></div>`).join('');
        this.hud.showCard(`<h1>ARRIVED</h1><div class="sub">${this.city.name} · ${this.city.flight}</div><div class="lb">TOP PASSENGERS</div>${rows || '<div class="sub">An empty cabin.</div>'}<div class="next">Next flight <b>${this.next.name}</b></div>`);
      }
      if (this.phaseT > 8) this.hud.fadeTo(1);
      if (this.phaseT > 8.8) { this._card = false; this.startRound(this.mission + 1); }
    }

    this.field.clouds.forEach((c, i) => { c.position.x += Math.sin(this.time * 0.2 + i) * dt * 0.4; });
    this.plane.flags.children.forEach((f) => { f.rotation.y = Math.sin(this.time * 6) * 0.4; });
    this.cards = this.cards.filter((s) => {
      s.userData.life -= dt;
      s.position.addScaledVector(s.userData.v, dt);
      s.userData.v.y -= dt * 1.4;
      s.material.rotation += dt;
      s.material.opacity = clamp(s.userData.life, 0, 1);
      if (s.userData.life <= 0) { s.removeFromParent(); s.material.dispose(); return false; }
      return true;
    });

    const focus = plane.position;
    if (this.phase === 'boarding' || this.phase === 'taxi') {
      _cam.set(8 + Math.sin(this.time * 0.15) * 0.5, 4.3, 11);
      _look.set(32, 2.2, 1);
    } else if (this.phase === 'arrive') {
      _cam.set(48, 8, 268);
      _look.set(22, 4, 300);
    } else {
      _cam.set(focus.x - 24, focus.y + 5, focus.z - 8);
      _look.set(focus.x + 2, focus.y + 1.2, focus.z + 6);
    }
    const k = 1 - Math.exp(-dt * 2.4);
    this.camPos.lerp(_cam, k);
    this.camLook.lerp(_look, k);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.lights.dir.target.position.set(focus.x, focus.y + 2, focus.z);
    this.lights.dir.position.copy(this.lights.dir.target.position).add(new THREE.Vector3(-20, 28, 8));
    this.scene.fog.near = this.phase === 'flight' ? 30 : 40;
    this.scene.fog.far = this.phase === 'flight' ? 260 : 180;

    this.sparks.update(dt);
    this.cheer = Math.max(0, this.cheer - dt);
    const pass = this.$('pass');
    if (pass) {
      this.passT = Math.max(0, this.passT - dt);
      pass.style.opacity = String(this.passT > 0.05 ? clamp(this.passT, 0, 1) * clamp(this.passT / 0.25, 0, 1) : 0);
      pass.style.visibility = this.passT > 0.05 ? 'visible' : 'hidden';
      pass.style.transform = `translateY(${(1 - clamp(this.passT / 2.6, 0, 1)) * 16}px)`;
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
  launch() { if (this.ready && this.phase === 'boarding') this.beginFlight(); }
  reset() { if (this.ready) { this.wait = []; this._card = false; this.startRound(1); } }
  applySettings(s = {}) {
    if (s.seats) { this.seats = Math.max(5, Math.min(50, +s.seats || this.seats)); if (this.phase === 'boarding') this.paintBoard(); }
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
