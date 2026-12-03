// Cute chibi astronaut whose visor shows the viewer's avatar.
import * as THREE from '../../vendor/three170/three.module.js';
import { makeNameTagCanvas, canvasTex, lerpAngle, clamp, easeOutBack } from './util.js';

const geo = {};
function G() {
  if (geo.ready) return geo;
  geo.leg = new THREE.CapsuleGeometry(0.13, 0.22, 4, 12); geo.leg.translate(0, -0.2, 0);
  geo.boot = new THREE.SphereGeometry(0.16, 16, 12); geo.boot.scale(1, 0.7, 1.25); geo.boot.translate(0, -0.42, 0.04);
  geo.body = new THREE.CapsuleGeometry(0.33, 0.3, 6, 20);
  geo.arm = new THREE.CapsuleGeometry(0.1, 0.28, 4, 12); geo.arm.translate(0, -0.22, 0);
  geo.glove = new THREE.SphereGeometry(0.12, 12, 10); geo.glove.translate(0, -0.44, 0);
  geo.head = new THREE.SphereGeometry(0.5, 32, 24);
  geo.visor = new THREE.SphereGeometry(0.47, 32, 20, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.56);
  geo.face = new THREE.CircleGeometry(0.3, 40);
  geo.glare = new THREE.CircleGeometry(0.1, 16); geo.glare.scale(1.6, 0.7, 1);
  geo.pack = new THREE.BoxGeometry(0.5, 0.55, 0.26);
  geo.panel = new THREE.BoxGeometry(0.3, 0.2, 0.06);
  geo.antenna = new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6);
  geo.bulb = new THREE.SphereGeometry(0.07, 12, 10);
  geo.ready = true; return geo;
}
const SUIT = ['#ff5a7a', '#ffb02e', '#3ecf8e', '#3fa9ff', '#9b6bff', '#ff7ad9', '#2ed3c6', '#ff8a3d'];
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f8fc, roughness: 0.5 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1430, roughness: 0.08, metalness: 0.6, emissive: 0x0a1a40, emissiveIntensity: 0.4 });
const glareMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
const greyMat = new THREE.MeshStandardMaterial({ color: 0x5d6680, roughness: 0.6 });

export class Astronaut {
  constructor(user, avatarTex, colorIdx = 0) {
    const g = G();
    this.user = user; this.root = new THREE.Group(); this.inner = new THREE.Group(); this.root.add(this.inner);
    const suitCol = new THREE.Color(SUIT[colorIdx % SUIT.length]);
    this.accent = new THREE.MeshStandardMaterial({ color: suitCol, roughness: 0.45 });
    this.bulbMat = new THREE.MeshStandardMaterial({ color: suitCol, emissive: suitCol, emissiveIntensity: 2.2 });
    const add = (geom, mat, parent = this.inner, shadow = true) => { const m = new THREE.Mesh(geom, mat); m.castShadow = shadow; parent.add(m); return m; };
    // legs
    this.legL = new THREE.Group(); this.legL.position.set(-0.15, 0.48, 0); this.inner.add(this.legL);
    this.legR = new THREE.Group(); this.legR.position.set(0.15, 0.48, 0); this.inner.add(this.legR);
    add(g.leg, whiteMat, this.legL); add(g.boot, this.accent, this.legL);
    add(g.leg, whiteMat, this.legR); add(g.boot, this.accent, this.legR);
    // torso
    this.torso = new THREE.Group(); this.torso.position.y = 0.82; this.inner.add(this.torso);
    add(g.body, whiteMat, this.torso);
    const panel = add(g.panel, this.accent, this.torso); panel.position.set(0, 0.03, 0.32);
    const pack = add(g.pack, this.accent, this.torso); pack.position.set(0, 0.08, -0.33);
    // arms
    this.armL = new THREE.Group(); this.armL.position.set(-0.4, 0.2, 0); this.torso.add(this.armL);
    this.armR = new THREE.Group(); this.armR.position.set(0.4, 0.2, 0); this.torso.add(this.armR);
    add(g.arm, whiteMat, this.armL); add(g.glove, this.accent, this.armL);
    add(g.arm, whiteMat, this.armR); add(g.glove, this.accent, this.armR);
    this.armL.rotation.z = -0.25; this.armR.rotation.z = 0.25;
    // helmet
    this.head = new THREE.Group(); this.head.position.y = 0.72; this.torso.add(this.head);
    add(g.head, whiteMat, this.head);
    const visor = add(g.visor, glassMat, this.head, false); visor.position.z = 0.075;
    this.faceMat = new THREE.MeshBasicMaterial({ map: avatarTex, color: 0xe6e6e6 });
    const face = new THREE.Mesh(g.face, this.faceMat); face.position.set(0, 0.0, 0.552); this.head.add(face);
    const glare = new THREE.Mesh(g.glare, glareMat); glare.position.set(-0.17, 0.2, 0.56); glare.rotation.z = 0.5; this.head.add(glare);
    const ant = add(g.antenna, greyMat, this.head); ant.position.set(0.22, 0.55, 0); ant.rotation.z = -0.35;
    const bulb = add(g.bulb, this.bulbMat, this.head, false); bulb.position.set(0.27, 0.68, 0);
    // name tag
    this.commander = false;
    this.tagMat = new THREE.SpriteMaterial({ map: canvasTex(makeNameTagCanvas(user.nickname)), depthTest: false, color: 0xe8e8e8 });
    this.tag = new THREE.Sprite(this.tagMat); this.tag.scale.set(3.0, 0.94, 1); this.tag.position.y = 2.35; this.tag.renderOrder = 20;
    this.root.add(this.tag);
    this.badge = null;
    this.phase = 0; this.speed = 3.1; this.path = []; this.state = 'walk'; this.stateT = 0; this.yaw = 0; this.spawnT = 0;
    this.root.scale.setScalar(0.001);
  }
  makeCommander(starTex) {
    if (this.commander) return; this.commander = true;
    this.tagMat.map = canvasTex(makeNameTagCanvas(this.user.nickname, true)); this.tagMat.needsUpdate = true;
    this.accent.color.set(0xffc93c); this.accent.metalness = 0.7; this.accent.roughness = 0.25;
    this.bulbMat.color.set(0xffd34d); this.bulbMat.emissive.set(0xffb300);
    const sm = new THREE.SpriteMaterial({ map: starTex, color: 0xffe08a, depthTest: false });
    this.badge = new THREE.Sprite(sm); this.badge.scale.set(0.9, 0.9, 1); this.badge.position.y = 3.15; this.badge.renderOrder = 21; this.root.add(this.badge);
  }
  // simple animation driver; caller sets velocity/flags
  animate(dt, moving, faceYaw, opts = {}) {
    this.spawnT += dt;
    const s = (opts.scale ?? 1) * easeOutBack(Math.min(1, this.spawnT / 0.45));
    this.root.scale.setScalar(Math.max(0.001, s));
    this.yaw = lerpAngle(this.yaw, faceYaw, Math.min(1, dt * 8));
    this.inner.rotation.y = this.yaw;
    if (moving) this.phase += dt * 10.5; else this.phase *= Math.max(0, 1 - dt * 6);
    const sw = Math.sin(this.phase) * (moving ? 0.7 : 0);
    this.legL.rotation.x = sw; this.legR.rotation.x = -sw;
    this.inner.position.y = moving ? Math.abs(Math.sin(this.phase)) * 0.1 : 0;
    this.inner.rotation.z = moving ? Math.sin(this.phase) * 0.06 : 0;
    this.head.rotation.z = Math.sin(this.spawnT * 2 + this.user.id.length) * 0.06;
    if (opts.wave) {
      this.armR.rotation.z = 2.6 + Math.sin(this.spawnT * 14) * 0.35; this.armR.rotation.x = 0;
      this.armL.rotation.x = -sw * 0.8; this.armL.rotation.z = -0.25;
    } else if (opts.cheer) {
      this.armR.rotation.z = 2.7 + Math.sin(this.spawnT * 12) * 0.2; this.armL.rotation.z = -2.7 - Math.sin(this.spawnT * 12) * 0.2;
    } else {
      this.armL.rotation.x = -sw * 0.8; this.armR.rotation.x = sw * 0.8;
      this.armL.rotation.z = lerpAngle(this.armL.rotation.z, -0.25, dt * 8); this.armR.rotation.z = lerpAngle(this.armR.rotation.z, 0.25, dt * 8);
    }
    if (this.badge) { this.badge.material.rotation = Math.sin(this.spawnT * 3) * 0.2; }
  }
  dispose() { this.root.removeFromParent(); this.tagMat.map?.dispose(); }
}
