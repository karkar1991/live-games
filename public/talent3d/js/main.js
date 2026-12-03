/* 3D Talent Show. English HUD. Shared three r170 stage + Person rig. */
import * as THREE from '../../vendor/three170/three.module.js';
import { createStage, applyQuality } from '../../live3d/rig.js';
import { Person } from '../../live3d/person.js';
import { makeHUD } from '../../live3d/hud.js';
import { Particles } from '../../station3d/js/particles.js';
import { clamp, hashStr, makeAvatarCanvas, loadAvatarInto, makeGlowTexture } from '../../station3d/js/util.js';
import { buildWorld } from './world.js';
import { DemoDriver } from './demo.js';

const W = 1080, H = 1920;
const ACTS = ['dance', 'sing', 'magic'];
const ACT_NAME = { dance: 'DANCING', sing: 'SINGING', magic: 'MAGIC' };
const JUDGE_NAMES = ['MIRA', 'OTTO', 'LILA'];
const UP = 0x1F44D, DOWN = 0x1F44E;
const tierOfCoins = (n) => n >= 1000 ? 4 : n >= 100 ? 3 : n >= 10 ? 2 : 1;

function votesIn(text) {
  const t = String(text || '');
  let up = false, down = false, extra = '';
  for (const ch of t) {
    const c = ch.codePointAt(0);
    if (c === UP) up = true;
    else if (c === DOWN) down = true;
    else if (c < 0x1F3FB || c > 0x1F3FF) extra += ch;
  }
  return { up, down, only: (up || down) && extra.trim().length === 0 };
}
const pickAct = (id) => ACTS[hashStr(String(id) + 'act') % 3];
const short = (s) => { s = String(s || ''); return s.length > 14 ? s.slice(0, 13) + '…' : s; };

export class Talent3DGame {
  constructor(opts = {}) {
    this.root = opts.root || document;
    this.seatMax = Math.max(5, Math.min(24, +opts.seats || 8));
    this.lite = !!opts.lite;
    this.demoFlag = !!opts.demo;
    this.onNotice = typeof opts.onNotice === 'function' ? opts.onNotice : () => {};
    this.time = 0; this.phase = 'show'; this.finaleT = 0; this.round = 1;
    this.users = new Map(); this.audience = []; this.queue = []; this.vip = [];
    this.performer = null; this.winners = []; this.finaleCast = [];
    this.guest = [null, null, null]; this.judgeCursor = 0;
    this.votes = { up: 0, down: 0 }; this.applause = 0.12; this.performed = 0;
    this.gap = 0.3; this.slam = 0; this.confettiT = 0; this.fireT = 0; this.shake = 0;
    this.inbox = []; this.ready = false; this.stopped = false; this.fps = 0;
    this._fpsN = 0; this._fpsT = 0; this._last = 0; this.screenSig = '';
    this.micMat = null; this.wandMat = null;
    this.init().catch((e) => { console.error(e); const m = this.$('load-msg'); if (m) m.textContent = 'Error: ' + (e && e.message || e); });
  }
  $(id) { return this.root.getElementById(id); }
  notify(kind, info) { try { this.onNotice(kind, info || {}); } catch (e) { console.error(e); } }

  async init() {
    await document.fonts.load('700 40px Fredoka').catch(() => {});
    await document.fonts.load('800 40px Orbitron').catch(() => {});
    const canvas = this.$('gl');
    this.stage = createStage(canvas, { lite: this.lite, w: W, h: H, bloom: 0.34 });
    this.scene = this.stage.scene;
    this.camera = this.stage.camera;
    this.camera.fov = 46;
    this.camera.position.set(0, 6.7, 12.4);
    this.camera.lookAt(0, 2.05, -2);
    this.camera.updateProjectionMatrix();
    this.stage.renderer.toneMappingExposure = 1.18;
    if (this.stage.low) {
      this.stage.renderer.toneMapping = THREE.NoToneMapping;
      this.stage.renderer.setPixelRatio(0.4);
      this.stage.renderer.setSize(W, H, false);
    }
    this.world = buildWorld(this.scene, this.stage.low);
    this.hud = makeHUD(this.root);
    try {
      this.fx = new Particles(this.stage.low ? 180 : 420, makeGlowTexture(), { additive: true });
      this.scene.add(this.fx.points);
      const ps = H / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));
      this.fx.material.uniforms.uScale.value = ps * 0.55;
    } catch (e) { console.warn('talent particles off', e); this.fx = null; }
    this.micMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6, roughness: 0.3 });
    this.wandMat = new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xaa7700, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 });
    const loading = this.$('loading'); if (loading) loading.remove();
    this.ready = true;
    this.paintScreen(true);
    this.syncJudges();
    if (this.demoFlag) this.demo = new DemoDriver(this);
    this.inbox.splice(0).forEach((e) => this.handleEvent(e));
    this.loop();
  }

  getUser(raw) {
    raw = raw || {};
    const id = String(raw.id || raw.uniqueId || raw.nickname || 'guest');
    let e = this.users.get(id);
    if (!e) {
      e = { id, nickname: raw.nickname || raw.name || id, colorIdx: hashStr(id) % 8 };
      e.canvas = makeAvatarCanvas(e);
      e.tex = new THREE.CanvasTexture(e.canvas);
      e.tex.colorSpace = THREE.SRGBColorSpace;
      const url = raw.avatarUrl || raw.pic || '';
      if (url) loadAvatarInto(e.canvas, url, () => { e.tex.needsUpdate = true; });
      this.users.set(id, e);
    } else if (raw.nickname) e.nickname = raw.nickname;
    return e;
  }
  makePerson(user, scale) {
    const p = new Person({ id: user.id, nickname: user.nickname }, user.tex, { colorIdx: user.colorIdx, scale });
    if (this.stage.low) {
      p.root.traverse((o) => {
        if (!o.isMesh || !o.material || !o.material.isMeshStandardMaterial) return;
        const src = o.material;
        o.material = new THREE.MeshLambertMaterial({ color: src.color, emissive: src.emissive, emissiveIntensity: src.emissiveIntensity || 0 });
      });
    }
    this.scene.add(p.root);
    return p;
  }
  isGuest(id) { return this.guest.some((g) => g && g.id === id); }
  known(id) {
    if (this.audience.some((a) => a.user.id === id)) return true;
    if (this.queue.some((q) => q.user.id === id) || this.vip.some((q) => q.user.id === id)) return true;
    if (this.performer && this.performer.user.id === id) return true;
    return this.isGuest(id);
  }
  audCap() { return this.stage && this.stage.low ? 10 : 16; }

  seatAudience(user) {
    if (this.audience.some((a) => a.user.id === user.id) || this.isGuest(user.id)) return;
    const cap = this.audCap();
    if (this.audience.length >= cap) {
      const old = this.audience.shift();
      if (old && old.person) old.person.dispose();
    }
    const used = new Set(this.audience.map((a) => a.seat));
    let seat = 0;
    while (used.has(seat)) seat++;
    this.audience.push({ user, person: this.makePerson(user, 0.72), seat, clap: 0 });
  }
  takePerson(user) {
    let person = null;
    const q = this.queue.find((x) => x.user.id === user.id);
    const v = this.vip.find((x) => x.user.id === user.id);
    const a = this.audience.find((x) => x.user.id === user.id);
    person = (q && q.person) || (v && v.person) || (a && a.person) || null;
    this.queue = this.queue.filter((x) => x.user.id !== user.id);
    this.vip = this.vip.filter((x) => x.user.id !== user.id);
    this.audience = this.audience.filter((x) => x.user.id !== user.id);
    return person;
  }

  handleEvent(ev) {
    if (!ev) return;
    if (!this.ready) { this.inbox.push(ev); return; }
    let type = String(ev.type || '').toLowerCase();
    if (type === 'chat' || type === 'comment') type = 'comment';
    if (type === 'member') type = 'join';
    const user = this.getUser(ev.user || ev);
    if (type === 'join') this.onJoin(user);
    else if (type === 'comment') this.onComment(user, ev.comment || ev.text || '');
    else if (type === 'like') this.onLike(user, Math.max(1, +ev.count || 1));
    else if (type === 'follow') this.onFollow(user);
    else if (type === 'share') this.onShare(user);
    else if (type === 'gift') this.onGift(user, ev);
  }
  onJoin(user) { if (!this.known(user.id)) this.seatAudience(user); }
  onComment(user, text) {
    const v = votesIn(text);
    if (this.performer && (v.up || v.down)) {
      if (v.up) this.votes.up++;
      if (v.down) this.votes.down++;
    }
    if (this.isGuest(user.id) || (this.performer && this.performer.user.id === user.id)) return;
    if (v.only) return;
    if (this.queue.some((q) => q.user.id === user.id) || this.vip.some((q) => q.user.id === user.id)) return;
    const person = this.takePerson(user);
    this.queue.push({ user, person, spotlight: false, yesAll: false, golden: false });
  }
  onLike(user, count) {
    this.applause = Math.min(1, this.applause + 0.14 + Math.min(0.42, count * 0.008));
    if (this.performer) this.performer.likes += count;
    const m = this.audience.find((a) => a.user.id === user.id);
    if (m) m.clap = 1;
    this.clap(count);
    this.notify('like', { name: user.nickname, count });
  }
  onFollow(user) {
    this.hud.banner({ kind: 'follow', title: 'Thanks for the follow!', sub: short(user.nickname), life: 2.8 });
    this.notify('follow', { name: user.nickname });
  }
  onShare(user) {
    this.hud.banner({ kind: 'info', title: 'Thanks for sharing!', sub: short(user.nickname), life: 2.4 });
    this.notify('share', { name: user.nickname });
  }
  onGift(user, ev) {
    const coins = +ev.diamondCount || +ev.coins || 1;
    const tier = +ev.tier || tierOfCoins(coins);
    const name = ev.giftName || 'Gift';
    if (tier >= 4) { this.makeJudge(user, name); return; }
    const flags = { spotlight: tier === 1, yesAll: tier >= 2, golden: tier >= 3 };
    if (this.performer && this.performer.user.id === user.id && this.phase === 'show') {
      Object.assign(this.performer, flags);
      if (flags.spotlight) this.hud.banner({ kind: 'gold', title: 'SPOTLIGHT', sub: short(user.nickname), life: 2.2 });
      if (flags.yesAll) this.hitYes(this.performer);
      if (flags.golden) this.hitGolden(this.performer);
      return;
    }
    const person = this.takePerson(user);
    if (this.phase === 'show' && this.performer) {
      const p = this.performer;
      this.vip.unshift({ user: p.user, person: null, spotlight: !!p.spotlight, yesAll: !!p.yesAll && !flags.golden, golden: false });
      p.person.dispose();
      this.performer = null;
    }
    this.vip.unshift({ user, person, ...flags });
    this.gap = 0;
    if (tier === 1) this.hud.banner({ kind: 'gold', title: 'SPOTLIGHT', sub: short(user.nickname) + ' skips the line', life: 2.2 });
    this.notify('gift', { name: user.nickname, gift: name, tier });
  }

  hitYes(p) {
    p.yesAll = true;
    p.checks = [true, true, true];
    this.hud.banner({ kind: 'gold', title: 'YES! YES! YES!', sub: short(p.user.nickname), life: 2.4, big: true });
    this.yesChord();
    this.notify('yes', { name: p.user.nickname });
  }
  hitGolden(p) {
    if (!p.goldDone) {
      p.goldDone = true;
      p.golden = true;
      p.checks = [true, true, true];
      if (!this.winners.some((w) => w.user.id === p.user.id)) this.winners.push({ user: p.user, colorIdx: p.user.colorIdx });
      this.slam = 1;
      this.confettiT = 5.5;
      this.shake = 0.8;
      this.hud.banner({ kind: 'gold', title: 'GOLDEN BUZZER', sub: short(p.user.nickname), life: 3.2, big: true });
      this.notify('buzzer', { name: p.user.nickname });
    }
  }
  makeJudge(user, gift) {
    if (this.performer && this.performer.user.id === user.id) {
      this.performer.person.dispose();
      this.performer = null;
    }
    const person = this.takePerson(user);
    if (person) person.dispose();
    let i = this.guest.findIndex((g) => !g);
    if (i < 0) i = this.judgeCursor++ % 3;
    this.guest[i] = user;
    this.syncJudges();
    this.hud.banner({ kind: 'gold', title: 'NEW JUDGE', sub: short(user.nickname) + ' wears the crown', life: 3.2, big: true });
    this.notify('judge', { name: user.nickname, gift });
  }
  syncJudges() {
    this.guest.forEach((g, i) => {
      this.world.setJudge(i, g ? g.nickname : JUDGE_NAMES[i], !!g, g && g.tex);
      const el = this.$('jn' + i);
      if (el) el.textContent = (g ? g.nickname : JUDGE_NAMES[i]).toUpperCase().slice(0, 12);
      const chip = this.$('j' + i);
      if (chip) chip.classList.toggle('guest', !!g);
    });
  }
  startAct(entry) {
    const user = entry.user;
    const person = entry.person || this.makePerson(user, 1.05);
    person.pop = 1.05;
    this.attachProps(person);
    this.performer = {
      user, person, act: entry.act || pickAct(user.id + this.round),
      mode: 'enter', t: 0, likes: 0, checks: null,
      spotlight: !!entry.spotlight, yesAll: !!entry.yesAll, golden: !!entry.golden, goldDone: false
    };
    this.votes = { up: 0, down: 0 };
    if (entry.yesAll) this.hitYes(this.performer);
    if (entry.golden) this.hitGolden(this.performer);
    const spot = this.world.stagePoint;
    person.root.position.set(spot.x - 2.8, spot.y, spot.z);
  }
  attachProps(person) {
    if (person.mic) return;
    person.mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 2, 6), this.micMat);
    person.mic.position.set(0, -0.55, 0.06);
    person.armR.add(person.mic);
    person.wand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), this.wandMat);
    person.wand.position.set(0.05, -0.5, 0.08);
    person.wand.rotation.z = 0.4;
    person.armR.add(person.wand);
  }
  rollChecks(p) {
    if (p.yesAll || p.golden) { p.checks = [true, true, true]; return; }
    const chance = clamp(0.32 + this.applause * 0.55 + Math.min(0.22, p.likes * 0.003), 0.18, 0.96);
    p.checks = [0, 1, 2].map((i) => this.guest[i] ? true : Math.random() < chance);
  }
  finishAct() {
    const p = this.performer;
    if (!p) return;
    const user = p.user;
    p.person.dispose();
    this.performer = null;
    this.performed++;
    if (!this.isGuest(user.id)) this.seatAudience(user);
    if (this.performed >= this.seatMax) this.startFinale();
    else this.gap = 0.35;
  }
  startFinale() {
    if (this.phase === 'finale') return;
    if (this.performer) { this.performer.person.dispose(); this.performer = null; }
    this.phase = 'finale';
    this.finaleT = 0;
    this.confettiT = Math.max(this.confettiT, 7);
    this.fireT = 8;
    const list = this.winners.slice(0, 6);
    const xs = this.world.finaleXs(Math.max(1, list.length));
    this.finaleCast = list.map((w, i) => {
      const person = this.makePerson(w.user, 0.95);
      person.pop = 0.95;
      person.root.position.set(xs[i] || 0, this.world.stagePoint.y, this.world.stagePoint.z);
      return person;
    });
    this.hud.banner({
      kind: 'gold', big: true, life: 3.4,
      title: 'GRAND FINAL',
      sub: list.length ? list.length + ' golden buzzer' + (list.length > 1 ? 's' : '') : 'See you next round'
    });
    this.notify('final', { count: list.length, round: this.round });
  }
  endFinale() {
    this.finaleCast.forEach((p) => p.dispose());
    this.finaleCast = [];
    this.winners = [];
    this.performed = 0;
    this.round++;
    this.phase = 'show';
    this.finaleT = 0;
    this.gap = 0.5;
    this.hud.banner({ kind: 'info', title: 'ROUND ' + this.round, sub: 'Next auditions', life: 2.2 });
  }
  launch() { if (this.ready && this.phase !== 'finale') this.startFinale(); }

  pose(p, dt) {
    const person = p.person;
    const spot = this.world.stagePoint;
    const moving = p.mode === 'enter' || p.mode === 'exit';
    person.animate(dt, moving, 0);
    let x = spot.x;
    if (p.mode === 'enter') x = spot.x + (1 - Math.min(1, p.t / 0.5)) * -2.8;
    else if (p.mode === 'exit') x = spot.x + Math.min(1, p.t / 0.4) * 3.2;
    person.root.position.set(x, spot.y, spot.z);
    if (p.mode === 'bow' || p.mode === 'exit') {
      const k = p.mode === 'bow' ? Math.sin(Math.min(1, p.t / 0.7) * Math.PI) : 0;
      person.inner.rotation.x = k * 0.7;
      person.armL.rotation.x = 0.8; person.armR.rotation.x = 0.8;
    } else if (p.mode === 'act' && p.act === 'dance') {
      person.root.position.y = spot.y + Math.abs(Math.sin(p.t * 6)) * 0.16;
      person.inner.rotation.y = Math.sin(p.t * 2.2) * 0.5;
      person.armL.rotation.z = -0.2 + Math.sin(p.t * 6) * 0.9;
      person.armR.rotation.z = 0.2 - Math.sin(p.t * 6 + 0.5) * 0.9;
      person.armL.rotation.x = -1.4; person.armR.rotation.x = -1.4;
    } else if (p.mode === 'act' && p.act === 'sing') {
      person.armR.rotation.x = -1.35; person.armL.rotation.x = -0.4;
    } else if (p.mode === 'act' && p.act === 'magic') {
      person.inner.rotation.y = p.t * 0.8;
      person.armR.rotation.z = -0.4; person.armR.rotation.x = -1.6;
      person.armL.rotation.x = -1.2;
    }
    if (person.mic) person.mic.visible = p.act === 'sing' && p.mode === 'act';
    if (person.wand) person.wand.visible = p.act === 'magic' && p.mode === 'act';
    return person.root.position;
  }

  update(dt) {
    this.applause = Math.max(0.08, this.applause - dt * 0.1);
    if (this.slam > 0) this.slam = Math.max(0, this.slam - dt);
    if (this.confettiT > 0) this.confettiT = Math.max(0, this.confettiT - dt);
    if (this.fireT > 0) this.fireT = Math.max(0, this.fireT - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
    this.audience.forEach((a) => { a.clap = Math.max(0, a.clap - dt); });

    if (this.phase === 'finale') {
      this.finaleT += dt;
      const cyc = (this.finaleT % 3.1) / 3.1;
      const bow = cyc < 0.42 ? Math.sin((cyc / 0.42) * Math.PI) * 0.7 : 0;
      this.finaleCast.forEach((person) => {
        person.animate(dt, false, 0);
        person.inner.rotation.x = bow;
        person.armL.rotation.x = 0.7; person.armR.rotation.x = 0.7;
      });
      if (Math.random() < dt * 2.2) this.burst();
      if (this.finaleT > 8) this.endFinale();
    } else if (this.performer) {
      const p = this.performer;
      p.t += dt;
      this.pose(p, dt);
      if (p.mode === 'enter' && p.t > 0.5) { p.mode = 'act'; p.t = 0; }
      else if (p.mode === 'act' && p.t >= 5) { p.mode = 'bow'; p.t = 0; this.rollChecks(p); }
      else if (p.mode === 'bow' && p.t > 1.15) { p.mode = 'exit'; p.t = 0; }
      else if (p.mode === 'exit' && p.t > 0.4) this.finishAct();
    } else if (this.gap > 0) this.gap -= dt;
    else {
      const next = this.vip.shift() || this.queue.shift();
      if (next) this.startAct(next);
    }

    const slots = this.world.audSlots;
    this.audience.forEach((a) => {
      const s = slots[a.seat % slots.length];
      a.person.root.position.set(s.x, s.y, s.z);
      a.person.animate(dt, false, 0, { cheer: a.clap > 0 || this.applause > 0.55 });
      a.person.legL.rotation.x = -1.05;
      a.person.legR.rotation.x = -1.05;
    });
    const qSlots = this.world.queueSlots;
    const shown = this.queue.slice(0, qSlots.length);
    shown.forEach((q, i) => {
      if (!q.person) q.person = this.makePerson(q.user, 0.7);
      q.person.pop = 0.7;
      q.person.root.visible = true;
      q.person.root.position.set(qSlots[i].x, 0, qSlots[i].z);
      q.person.animate(dt, false, 0);
    });
    this.queue.slice(qSlots.length).forEach((q) => { if (q.person) q.person.root.visible = false; });

    const checksOn = this.performer && (this.performer.yesAll || this.performer.golden || this.performer.mode === 'bow' || this.performer.mode === 'exit');
    this.world.judges.forEach((j, i) => {
      j.check.visible = !!(checksOn && this.performer.checks && this.performer.checks[i]);
      const mark = this.$('jc' + i);
      if (mark) mark.textContent = j.check.visible ? 'YES' : '';
    });

    const p = this.performer;
    const pos = p ? p.person.root.position : this.world.stagePoint;
    this.world.tick(this.time, {
      slam: this.slam, applause: this.applause,
      spotlight: !!(p && p.spotlight) || this.phase === 'finale',
      finale: this.phase === 'finale', finaleT: this.finaleT,
      magic: !!(p && p.act === 'magic' && p.mode === 'act'),
      magicAt: { x: pos.x, y: pos.y, z: pos.z }
    });
    this.spawnFx(dt);
    if (this.fx) this.fx.update(dt);
    this.paintScreen(false);
    this.updateHud();
    this.hud.update(dt);
    if (this.demo) this.demo.update(dt);

    const look = this.phase === 'finale' ? 2.3 : 2.05;
    const z = this.phase === 'finale' ? 11.1 : 12.4;
    const y = this.phase === 'finale' ? 6.1 : 6.7;
    this.camera.position.x += (Math.sin(this.time * 0.17) * 0.22 - this.camera.position.x) * 0.08;
    this.camera.position.y += (y - this.camera.position.y) * 0.06;
    this.camera.position.z += (z - this.camera.position.z) * 0.06;
    if (this.shake > 0) this.camera.position.x += (Math.random() - 0.5) * this.shake * 0.15;
    this.camera.lookAt(0, look, -2);
  }

  spawnFx(dt) {
    if (!this.fx) return;
    if (this.confettiT > 0) {
      const n = this.stage.low ? 3 : 8;
      for (let i = 0; i < n; i++) {
        this.fx.spawn({
          x: (Math.random() - 0.5) * 6, y: 6.2, z: -6 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 1.2, vy: -1.5 - Math.random() * 1.5, vz: (Math.random() - 0.5),
          life: 2.4, s0: 0.18, s1: 0.05, g: -2.4, a: 0.95,
          c0: { r: 1, g: 0.78, b: 0.2 }, c1: { r: 1, g: 0.95, b: 0.55 }
        });
      }
    }
    if (this.fireT > 0 && Math.random() < dt * 1.6) this.burst();
  }
  burst() {
    if (!this.fx) return;
    const x = (Math.random() - 0.5) * 4, y = 3.6 + Math.random() * 1.8, z = -5 + Math.random() * 2;
    const cols = [{ r: 1, g: 0.8, b: 0.2 }, { r: 1, g: 0.3, b: 0.55 }, { r: 0.3, g: 0.85, b: 1 }, { r: 1, g: 1, b: 0.8 }];
    for (let k = 0; k < (this.stage.low ? 12 : 22); k++) {
      const a = Math.random() * Math.PI * 2, sp = 1.2 + Math.random() * 2.2;
      this.fx.spawn({
        x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.45 + 1.2, vz: (Math.random() - 0.5) * sp,
        life: 1.15, s0: 0.22, s1: 0.02, g: -1.4, a: 1, c0: cols[k % 4], c1: { r: 1, g: 1, b: 1 }
      });
    }
  }
  clap(count) {
    if (!this.fx || !this.performer) return;
    const n = Math.min(this.stage.low ? 6 : 14, 3 + Math.floor(count / 8));
    const p = this.performer.person.root.position;
    for (let i = 0; i < n; i++) {
      this.fx.spawn({
        x: p.x + (Math.random() - 0.5) * 1.4, y: p.y + 1.6, z: p.z + 0.4,
        vx: (Math.random() - 0.5) * 0.8, vy: 0.8 + Math.random(), vz: 0.2,
        life: 0.8, s0: 0.12, s1: 0.02, g: -1, a: 0.8,
        c0: { r: 1, g: 0.85, b: 0.4 }, c1: { r: 1, g: 1, b: 1 }
      });
    }
  }
  yesChord() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = this.ac || (this.ac = new AC());
      const t0 = ac.currentTime;
      [523, 659, 784, 1046].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.03 + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
        o.connect(g).connect(ac.destination);
        o.start(t0 + i * 0.04); o.stop(t0 + 0.6);
      });
    } catch (e) { /* autoplay may block audio */ }
  }

  paintScreen(force) {
    const p = this.performer;
    let mode = 'logo', title = '3D TALENT SHOW', sub = 'COMMENT TO AUDITION', face = null;
    if (this.phase === 'finale') {
      mode = 'final'; title = 'GRAND FINAL';
      sub = this.winners.length ? this.winners.length + ' GOLDEN WINNERS' : 'NEXT ROUND';
      face = this.winners[0] && this.winners[0].user.canvas;
    } else if (p && p.golden) {
      mode = 'gold'; title = short(p.user.nickname); sub = 'GOLDEN BUZZER'; face = p.user.canvas;
    } else if (p) {
      mode = 'act'; title = short(p.user.nickname); sub = ACT_NAME[p.act]; face = p.user.canvas;
    }
    const sig = mode + '|' + title + '|' + sub;
    const tick = Math.floor(this.time / 0.4);
    if (!force && sig === this.screenSig && tick === this._paintTick) return;
    this.screenSig = sig;
    this._paintTick = tick;
    this.world.paint({ mode, title, sub, face });
  }
  updateHud() {
    const set = (id, v) => { const n = this.$(id); if (n) n.textContent = v; };
    set('round', String(this.round));
    set('act-n', String(Math.min(this.performed, this.seatMax)));
    set('act-max', String(this.seatMax));
    const p = this.performer;
    if (this.phase === 'finale') set('now', this.winners.length ? 'GRAND FINAL  ·  GROUP BOW' : 'GRAND FINAL');
    else if (p) set('now', short(p.user.nickname) + '  ·  ' + ACT_NAME[p.act] + (p.spotlight ? '  ·  SPOTLIGHT' : ''));
    else if (this.queue.length || this.vip.length) set('now', 'AUDITION QUEUE  ·  ' + (this.queue.length + this.vip.length));
    else set('now', 'Waiting for the first audition');
    const bar = this.$('ap-fill');
    if (bar) bar.style.height = Math.round(this.applause * 100) + '%';
    const votes = this.$('votes');
    if (votes) votes.style.opacity = p ? '1' : '0.45';
    const total = this.votes.up + this.votes.down;
    const up = this.$('vote-up');
    if (up) up.style.width = (total ? Math.round(this.votes.up / total * 100) : 50) + '%';
    set('n-up', String(this.votes.up));
    set('n-down', String(this.votes.down));
    const note = !p ? 'WAITING' : total === 0 ? 'THUMBS UP OR DOWN' : (this.votes.up >= this.votes.down ? 'CROWD LOVES IT' : 'SPICY CROWD');
    set('vote-note', note);
    set('gold-n', String(this.winners.length));
    const extra = this.$('q-extra');
    if (extra) extra.textContent = this.queue.length > this.world.queueSlots.length ? '+' + (this.queue.length - this.world.queueSlots.length) : '';
  }

  applySettings(s) {
    if (!s) return;
    if (s.seats) this.seatMax = Math.max(5, Math.min(24, +s.seats || this.seatMax));
    if (typeof s.lite === 'boolean' && this.stage && s.lite !== this.lite) {
      this.lite = s.lite;
      applyQuality(this.stage, s.lite, W, H);
    }
  }
  clearActors() {
    const seen = new Set();
    const dump = (p) => { if (p && !seen.has(p)) { seen.add(p); p.dispose(); } };
    this.audience.forEach((a) => dump(a.person));
    this.queue.forEach((q) => dump(q.person));
    this.vip.forEach((q) => dump(q.person));
    if (this.performer) dump(this.performer.person);
    this.finaleCast.forEach(dump);
    this.audience = []; this.queue = []; this.vip = []; this.finaleCast = []; this.performer = null;
  }
  reset() {
    if (!this.ready) return;
    this.clearActors();
    this.guest = [null, null, null];
    this.winners = [];
    this.votes = { up: 0, down: 0 };
    this.applause = 0.12; this.performed = 0; this.round = 1;
    this.phase = 'show'; this.finaleT = 0; this.gap = 0.3;
    this.slam = 0; this.confettiT = 0; this.fireT = 0;
    this.syncJudges();
    this.screenSig = '';
    this.paintScreen(true);
  }
  stop() {
    this.stopped = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    this.clearActors();
    try { this.stage && this.stage.renderer.dispose(); } catch (e) { /* already gone */ }
  }
  get pax() {
    const m = new Map();
    const add = (u) => { if (u) m.set(u.id, { id: u.id, user: { nickname: u.nickname, avatarUrl: '' } }); };
    this.audience.forEach((a) => add(a.user));
    this.queue.forEach((q) => add(q.user));
    if (this.performer) add(this.performer.user);
    return m;
  }
  get debug() {
    const p = this.performer;
    return {
      ready: this.ready, phase: this.phase, fps: Math.round(this.fps),
      low: !!(this.stage && this.stage.low),
      audience: this.audience.map((a) => a.user.nickname),
      queue: this.queue.map((q) => q.user.nickname),
      performer: p ? { name: p.user.nickname, act: p.act, mode: p.mode, spotlight: !!p.spotlight, yesAll: !!p.yesAll, golden: !!p.golden, checks: p.checks } : null,
      winners: this.winners.map((w) => w.user.nickname),
      judges: this.guest.map((g) => g ? g.nickname : null),
      votes: { ...this.votes }, applause: this.applause,
      performed: this.performed, seats: this.seatMax, round: this.round
    };
  }

  loop() {
    if (this.stopped) return;
    this._raf = requestAnimationFrame(() => this.loop());
    const now = performance.now();
    const dt = Math.min(0.1, this._last ? (now - this._last) / 1000 : 0.016);
    this._last = now;
    this.time += dt;
    this._fpsN++;
    if (!this._fpsWall) this._fpsWall = now;
    if (now - this._fpsWall > 500) {
      this.fps = this._fpsN * 1000 / (now - this._fpsWall);
      this._fpsN = 0; this._fpsWall = now;
    }
    try { this.update(dt); }
    catch (e) { if (!this._updErr) { this._updErr = true; console.error('talent update', e); } }
    if (this.stage.low && !this._sized) {
      this._sized = true;
      this.stage.renderer.setPixelRatio(0.4);
      this.stage.renderer.setSize(W, H, false);
    }
    try {
      if (this.stage.low) this.stage.renderer.render(this.scene, this.camera);
      else this.stage.composer.render();
    } catch (e) { if (!this._renderErr) { this._renderErr = true; console.error('talent render', e); } }
  }
}
