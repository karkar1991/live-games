// Cartoon passenger. The viewer's photo sits on the face; a name tag floats above.
import * as THREE from '../vendor/three170/three.module.js';
import { makeNameTagCanvas, canvasTex, lerpAngle, easeOutBack } from '../station3d/js/util.js';

const COLORS = ['#ff5a7a', '#3fa9ff', '#3ecf8e', '#ffb02e', '#9b6bff', '#ff7ad9', '#2ed3c6', '#ff8a3d'];
const geo = {};
function G() {
  if (geo.ready) return geo;
  geo.leg = new THREE.CapsuleGeometry(0.11, 0.28, 3, 8); geo.leg.translate(0, -0.22, 0);
  geo.shoe = new THREE.SphereGeometry(0.13, 10, 8); geo.shoe.scale(1, 0.55, 1.35); geo.shoe.translate(0, -0.46, 0.05);
  geo.body = new THREE.CapsuleGeometry(0.28, 0.34, 4, 10);
  geo.arm = new THREE.CapsuleGeometry(0.08, 0.26, 3, 8); geo.arm.translate(0, -0.2, 0);
  geo.hand = new THREE.SphereGeometry(0.09, 8, 6); geo.hand.translate(0, -0.4, 0);
  geo.head = new THREE.SphereGeometry(0.28, 18, 14);
  geo.hair = new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  geo.face = new THREE.CircleGeometry(0.2, 24);
  geo.bag = new THREE.BoxGeometry(0.22, 0.28, 0.12);
  geo.ready = true;
  return geo;
}
const skin = new THREE.MeshStandardMaterial({ color: 0xffd2b8, roughness: 0.6 });
const cloth = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.7 });

export class Person {
  constructor(user, avatarTex, opts = {}) {
    const g = G();
    this.user = user;
    this.root = new THREE.Group();
    this.inner = new THREE.Group();
    this.root.add(this.inner);
    this.base = new THREE.Color(opts.color || COLORS[(opts.colorIdx || 0) % COLORS.length]);
    this.accent = new THREE.MeshStandardMaterial({ color: this.base, roughness: 0.45, metalness: 0.04 });
    this.hairMat = new THREE.MeshStandardMaterial({ color: this.base.clone().multiplyScalar(0.55), roughness: 0.7 });
    const add = (geom, mat, parent) => {
      const m = new THREE.Mesh(geom, mat);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    this.legL = new THREE.Group(); this.legL.position.set(-0.12, 0.5, 0); this.inner.add(this.legL);
    this.legR = new THREE.Group(); this.legR.position.set(0.12, 0.5, 0); this.inner.add(this.legR);
    add(g.leg, cloth, this.legL); add(g.shoe, this.accent, this.legL);
    add(g.leg, cloth, this.legR); add(g.shoe, this.accent, this.legR);
    this.torso = new THREE.Group(); this.torso.position.y = 0.92; this.inner.add(this.torso);
    add(g.body, this.accent, this.torso);
    const shirt = add(g.body, cloth, this.torso); shirt.scale.set(0.72, 0.55, 0.4); shirt.position.set(0, 0.05, 0.16);
    this.armL = new THREE.Group(); this.armL.position.set(-0.36, 0.16, 0); this.torso.add(this.armL);
    this.armR = new THREE.Group(); this.armR.position.set(0.36, 0.16, 0); this.torso.add(this.armR);
    add(g.arm, cloth, this.armL); add(g.hand, skin, this.armL);
    add(g.arm, cloth, this.armR); add(g.hand, skin, this.armR);
    if (opts.bag) {
      const bag = add(g.bag, this.accent, this.armL);
      bag.position.set(0, -0.55, 0.05);
    }
    this.head = new THREE.Group(); this.head.position.y = 0.62; this.torso.add(this.head);
    add(g.head, skin, this.head);
    const hair = add(g.hair, this.hairMat, this.head); hair.position.y = 0.02;
    this.faceMat = new THREE.MeshBasicMaterial({ map: avatarTex });
    const face = new THREE.Mesh(g.face, this.faceMat);
    face.position.set(0, -0.02, 0.27);
    this.head.add(face);
    this.tagMat = new THREE.SpriteMaterial({ map: canvasTex(makeNameTagCanvas(user.nickname || 'Guest', false)), depthTest: false });
    this.tag = new THREE.Sprite(this.tagMat);
    this.tag.scale.set(1.7, 0.53, 1);
    this.tag.position.y = 2.15;
    this.tag.renderOrder = 8;
    this.root.add(this.tag);
    this.phase = 0; this.yaw = 0; this.spawnT = 0; this.first = false;
    this.pop = opts.scale || 1;
    this.root.scale.setScalar(0.001);
  }
  setFirst(on) {
    if (this.first === on) return;
    this.first = on;
    this.accent.color.set(on ? 0xf0c14a : this.base);
    this.accent.metalness = on ? 0.62 : 0.04;
    this.accent.roughness = on ? 0.28 : 0.45;
    const prev = this.tagMat.map;
    this.tagMat.map = canvasTex(makeNameTagCanvas(this.user.nickname || 'Guest', on));
    prev?.dispose();
  }
  animate(dt, moving, faceYaw, opts = {}) {
    this.spawnT += dt;
    const pop = easeOutBack(Math.min(1, this.spawnT / 0.4));
    const s = (opts.scale ?? 1) * pop * this.pop;
    this.root.scale.setScalar(Math.max(0.001, s));
    this.yaw = lerpAngle(this.yaw, faceYaw || 0, Math.min(1, dt * 8));
    this.inner.rotation.y = this.yaw;
    if (moving) this.phase += dt * 9.5; else this.phase *= Math.max(0, 1 - dt * 6);
    const sw = Math.sin(this.phase) * (moving ? 0.7 : 0);
    this.legL.rotation.x = sw; this.legR.rotation.x = -sw;
    this.armL.rotation.x = -sw * 0.7; this.armR.rotation.x = sw * 0.7;
    this.inner.position.y = moving ? Math.abs(Math.sin(this.phase)) * 0.06 : 0;
    if (opts.cheer) {
      this.armL.rotation.z = -2.4; this.armR.rotation.z = 2.4;
      this.armR.rotation.x = Math.sin(this.spawnT * 10) * 0.3;
    } else {
      this.armL.rotation.z = -0.15; this.armR.rotation.z = 0.15;
    }
  }
  dispose() {
    this.root.removeFromParent();
    this.accent.dispose();
    this.hairMat.dispose();
    this.faceMat.dispose();
    this.tagMat.map?.dispose();
    this.tagMat.dispose();
  }
}
