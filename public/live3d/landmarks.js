// Stylized city landmarks built from primitives. Shared by the train and airport games.
import * as THREE from '../vendor/three170/three.module.js';
import { makeCanvas, canvasTex } from '../station3d/js/util.js';

const iron = new THREE.MeshStandardMaterial({ color: 0x8d5a2b, metalness: 0.72, roughness: 0.32 });
const stone = new THREE.MeshStandardMaterial({ color: 0xd9c4a2, roughness: 0.82 });
const white = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.45 });
const green = new THREE.MeshStandardMaterial({ color: 0x3c8f4e, roughness: 0.85 });
const snow = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.7 });
const liberty = new THREE.MeshStandardMaterial({ color: 0x6fbf7a, metalness: 0.25, roughness: 0.4 });
const water = new THREE.MeshStandardMaterial({ color: 0x3aa0d8, roughness: 0.25, metalness: 0.15 });
const sand = new THREE.MeshStandardMaterial({ color: 0xf0d7a2, roughness: 0.95 });
const glass = new THREE.MeshStandardMaterial({ color: 0x9fd6ff, emissive: 0x123a66, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.15 });

function add(parent, geo, mat, x, y, z, rx, ry, rz) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function strut(parent, ax, ay, az, bx, by, bz, r, mat) {
  const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, len, 5), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  parent.add(m);
  return m;
}
function skyline(parent, n, z, color, spread) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.2, emissive: 0x142033, emissiveIntensity: 0.25 });
  const win = new THREE.MeshStandardMaterial({ color: 0xffe7a8, emissive: 0xffc14d, emissiveIntensity: 0.7, roughness: 0.3 });
  for (let i = 0; i < n; i++) {
    const h = 3 + ((i * 5) % 11) + (i % 3);
    const w = 1.3 + (i % 2) * 0.5;
    const x = (i - (n - 1) / 2) * spread;
    add(parent, new THREE.BoxGeometry(w, h, w), mat, x, h / 2, z);
    const glow = add(parent, new THREE.BoxGeometry(w * 0.45, h * 0.55, 0.08), win, x, h * 0.55, z + w / 2 + 0.01);
    glow.castShadow = false;
  }
}
function clockTex() {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.strokeStyle = '#1d2430'; g.lineWidth = 10; g.stroke();
  g.lineWidth = 6;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    g.beginPath();
    g.moveTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90);
    g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108);
    g.stroke();
  }
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 58); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 140); g.stroke();
  g.fillStyle = '#c9a227'; g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill();
  return canvasTex(c);
}
function archTex() {
  const c = makeCanvas(512, 256), g = c.getContext('2d');
  g.fillStyle = '#e7c99a'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#f3e2c4'; g.fillRect(0, 0, 512, 28);
  for (let row = 0; row < 2; row++) {
    const y = row === 0 ? 150 : 70, rh = row === 0 ? 70 : 46, rw = row === 0 ? 26 : 18;
    for (let i = 0; i < 8; i++) {
      const x = 20 + i * 62;
      g.fillStyle = '#6b4128';
      g.beginPath();
      g.moveTo(x, y + rh); g.lineTo(x, y); g.arc(x + rw, y, rw, Math.PI, 0); g.lineTo(x + rw * 2, y + rh); g.fill();
    }
  }
  return canvasTex(c);
}

function eiffel(g) {
  const top = [0, 22, 0];
  [[-4, 0, -4], [4, 0, -4], [4, 0, 4], [-4, 0, 4]].forEach((p) => strut(g, p[0], 0, p[2], top[0], 16, top[2], 0.16, iron));
  [[-2.2, 0, -2.2], [2.2, 0, -2.2], [2.2, 0, 2.2], [-2.2, 0, 2.2]].forEach((p) => strut(g, p[0], 8, p[2], 0, 16, 0, 0.1, iron));
  add(g, new THREE.BoxGeometry(5.2, 0.35, 5.2), iron, 0, 8, 0);
  add(g, new THREE.BoxGeometry(2.4, 0.28, 2.4), iron, 0, 15.6, 0);
  add(g, new THREE.CylinderGeometry(0.12, 0.28, 10, 8), iron, 0, 21, 0);
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffc14d, emissiveIntensity: 2 });
  add(g, new THREE.SphereGeometry(0.28, 12, 10), lamp, 0, 26.2, 0);
}
function fuji(g) {
  add(g, new THREE.ConeGeometry(9, 7.5, 18), green, -2, 3.6, 1);
  add(g, new THREE.ConeGeometry(3.1, 2.6, 16), snow, -2, 7.6, 1);
  const red = new THREE.MeshStandardMaterial({ color: 0xd23b3b, roughness: 0.4, metalness: 0.2 });
  const wh = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 });
  for (let i = 0; i < 6; i++) add(g, new THREE.CylinderGeometry(0.35 - i * 0.03, 0.48 - i * 0.03, 1.5, 8), i % 2 ? wh : red, 6.5, 0.8 + i * 1.5, -1);
  add(g, new THREE.CylinderGeometry(1.3, 1.3, 0.35, 12), red, 6.5, 8.2, -1);
  add(g, new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), iron, 6.5, 9.4, -1);
}
function libertyMark(g) {
  skyline(g, 7, -8, 0x8ea4c4, 2.3);
  add(g, new THREE.BoxGeometry(3.2, 2.2, 3.2), stone, 0, 1.1, 2);
  add(g, new THREE.CylinderGeometry(0.7, 1.05, 3.2, 10), liberty, 0, 3.6, 2);
  add(g, new THREE.SphereGeometry(0.62, 16, 12), liberty, 0, 5.5, 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    add(g, new THREE.ConeGeometry(0.08, 0.45, 5), liberty, Math.sin(a) * 0.28, 6.2, 2 + Math.cos(a) * 0.28);
  }
  add(g, new THREE.CylinderGeometry(0.1, 0.1, 1.6, 6), liberty, 0.85, 5.5, 2, 0, 0, -0.9);
  const flame = new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xff9a1f, emissiveIntensity: 2.4 });
  const torch = add(g, new THREE.SphereGeometry(0.28, 12, 10), flame, 1.45, 6.3, 2);
  torch.castShadow = false;
  add(g, new THREE.BoxGeometry(0.55, 0.8, 0.12), stone, -0.7, 4.3, 2.4);
}
function ben(g) {
  add(g, new THREE.BoxGeometry(3.2, 14, 3.2), stone, 0, 7, 0);
  const face = new THREE.MeshBasicMaterial({ map: clockTex() });
  [[0, 10.2, 1.62], [0, 10.2, -1.62], [1.62, 10.2, 0], [-1.62, 10.2, 0]].forEach((p, i) => {
    const m = add(g, new THREE.PlaneGeometry(1.7, 1.7), face, p[0], p[1], p[2]);
    m.castShadow = false;
    if (i === 1) m.rotation.y = Math.PI;
    if (i === 2) m.rotation.y = Math.PI / 2;
    if (i === 3) m.rotation.y = -Math.PI / 2;
  });
  const roof = new THREE.MeshStandardMaterial({ color: 0x2c3444, roughness: 0.5, metalness: 0.3 });
  add(g, new THREE.ConeGeometry(2.3, 4.2, 4), roof, 0, 16.2, 0);
  add(g, new THREE.CylinderGeometry(0.12, 0.2, 3.2, 6), roof, 0, 19.2, 0);
}
function colosseum(g) {
  const mat = new THREE.MeshStandardMaterial({ map: archTex(), roughness: 0.8, color: 0xfff1dc });
  const wall = add(g, new THREE.CylinderGeometry(7.2, 7.5, 4.6, 28, 1, true), mat, 0, 2.5, 0);
  wall.material.side = THREE.DoubleSide;
  add(g, new THREE.CylinderGeometry(6.2, 6.2, 0.4, 24), sand, 0, 0.3, 0);
  add(g, new THREE.TorusGeometry(7.3, 0.22, 8, 24), stone, 0, 4.7, 0, Math.PI / 2, 0, 0);
}
function opera(g) {
  add(g, new THREE.CylinderGeometry(9, 9, 0.35, 24), water, 0, -0.15, 0);
  add(g, new THREE.BoxGeometry(10, 0.7, 5.2), stone, 0, 0.35, 0);
  [[-2.6, 2.1], [0, 2.7], [2.5, 2.2]].forEach(([x, y]) => {
    const s = add(g, new THREE.SphereGeometry(2.3, 22, 16), white, x, y, 0);
    s.scale.set(0.72, 1.2, 1);
  });
}
function burj(g) {
  add(g, new THREE.CircleGeometry(8, 20), sand, 0, 0.02, 0, -Math.PI / 2, 0, 0);
  let y = 0;
  for (let i = 0; i < 8; i++) {
    const w = 2.4 - i * 0.22;
    const h = 1.6 + (i < 2 ? 0.6 : 0);
    add(g, new THREE.BoxGeometry(w, h, w), i % 2 ? glass : stone, 0, y + h / 2, 0);
    y += h;
  }
  const tip = new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xffb300, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.25 });
  add(g, new THREE.ConeGeometry(0.28, 2.4, 8), tip, 0, y + 1.2, 0);
}
function seoul(g) {
  skyline(g, 8, -6, 0x9aa7c4, 2.1);
  const tower = new THREE.MeshStandardMaterial({ color: 0xd8dee8, metalness: 0.45, roughness: 0.35 });
  add(g, new THREE.CylinderGeometry(0.28, 0.55, 12, 10), tower, 0, 6, 2);
  add(g, new THREE.CylinderGeometry(1.8, 1.8, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xff5a7a, emissive: 0x7a2040, emissiveIntensity: 0.4, roughness: 0.35 }), 0, 10.2, 2);
  add(g, new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), iron, 0, 11.6, 2);
  const hill = add(g, new THREE.SphereGeometry(6, 18, 12), green, 0, -1.5, 1);
  hill.scale.y = 0.45;
}

const BUILD = { eiffel, fuji, liberty: libertyMark, ben, colosseum, opera, burj, seoul };
export function buildLandmark(kind) {
  const g = new THREE.Group();
  g.name = kind;
  (BUILD[kind] || eiffel)(g);
  return g;
}
