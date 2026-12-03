// Cartoon terminal, jet bridge and a jet that can taxi, climb and land.
import * as THREE from '../../vendor/three170/three.module.js';
import { buildLandmark } from '../../live3d/landmarks.js';

const floorMat = new THREE.MeshStandardMaterial({ color: 0xe7eef6, roughness: 0.85 });
const carpet = new THREE.MeshStandardMaterial({ color: 0x2f6fe0, roughness: 0.7 });
const white = new THREE.MeshStandardMaterial({ color: 0xf7f8fb, roughness: 0.4 });
const navy = new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.45, metalness: 0.2 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fd4ff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1 });
const seatMat = new THREE.MeshStandardMaterial({ color: 0x3d7ee0, roughness: 0.55 });
const gold = new THREE.MeshStandardMaterial({ color: 0xf0c14a, metalness: 0.7, roughness: 0.25, emissive: 0x6a4010, emissiveIntensity: 0.2 });
const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 1.5 });
const asphalt = new THREE.MeshStandardMaterial({ color: 0x4d5562, roughness: 0.95 });
const dash = new THREE.MeshStandardMaterial({ color: 0xf2c14b, emissive: 0xf2c14b, emissiveIntensity: 0.3 });

function put(parent, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildTerminal(scene) {
  const g = new THREE.Group();
  const floor = put(g, new THREE.BoxGeometry(40, 0.2, 26), floorMat, 6, 0, 0);
  floor.receiveShadow = true;
  put(g, new THREE.BoxGeometry(3.2, 0.04, 22), carpet, 16, 0.12, 0);
  put(g, new THREE.BoxGeometry(40, 0.16, 26), white, 6, 5.4, 0);
  [-6, 2, 10, 18].forEach((x) => {
    const strip = put(g, new THREE.BoxGeometry(1.4, 0.08, 20), lampMat, x, 5.28, 0);
    strip.castShadow = false;
  });
  // airside glass
  const wall = put(g, new THREE.BoxGeometry(0.12, 4.6, 26), glassMat, 24, 2.4, 0);
  wall.castShadow = false;
  put(g, new THREE.BoxGeometry(0.2, 5.2, 0.2), white, 24, 2.6, -12);
  put(g, new THREE.BoxGeometry(0.2, 5.2, 0.2), white, 24, 2.6, 12);
  put(g, new THREE.BoxGeometry(0.2, 5.2, 0.2), white, 24, 2.6, 0);
  // side walls
  put(g, new THREE.BoxGeometry(40, 4.8, 0.2), white, 6, 2.5, -13);
  put(g, new THREE.BoxGeometry(40, 4.8, 0.2), white, 6, 2.5, 13);
  // columns and seats
  [-8, 8].forEach((z) => {
    put(g, new THREE.CylinderGeometry(0.22, 0.26, 5.2, 10), white, -2, 2.6, z);
    put(g, new THREE.BoxGeometry(3.2, 0.4, 0.7), seatMat, 2, 0.45, z);
    put(g, new THREE.BoxGeometry(3.2, 0.7, 0.12), seatMat, 2, 0.9, z - 0.3);
  });
  // check-in desk
  put(g, new THREE.BoxGeometry(4.2, 1.1, 1.1), navy, -2, 0.7, -7);
  const screen = put(g, new THREE.BoxGeometry(1.4, 0.8, 0.08), new THREE.MeshStandardMaterial({ color: 0x16325c, emissive: 0x2a6cff, emissiveIntensity: 0.7 }), -2, 1.55, -6.4);
  screen.castShadow = false;
  // gate sign
  put(g, new THREE.BoxGeometry(2.4, 0.7, 0.12), navy, 20, 4.2, 0);
  scene.add(g);

  const bridge = new THREE.Group();
  put(bridge, new THREE.BoxGeometry(8, 0.16, 2.4), white, 4, 0.3, 0);
  put(bridge, new THREE.BoxGeometry(8, 2.1, 0.1), glassMat, 4, 1.4, -1.15);
  put(bridge, new THREE.BoxGeometry(8, 2.1, 0.1), glassMat, 4, 1.4, 1.15);
  put(bridge, new THREE.BoxGeometry(8, 0.12, 2.4), white, 4, 2.5, 0);
  bridge.position.set(24, 0, 0);
  scene.add(bridge);
  return { group: g, bridge, screen };
}

export function buildPlane() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.35, metalness: 0.08 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x2d6adf, roughness: 0.4, metalness: 0.15 });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0xd5dbe6, metalness: 0.6, roughness: 0.3 });
  const hot = new THREE.MeshStandardMaterial({ color: 0xffb15a, emissive: 0xff6a1a, emissiveIntensity: 0.4 });
  const body = put(group, new THREE.CylinderGeometry(1.15, 1.15, 14, 20), bodyMat, 0, 2.3, 0);
  body.rotation.x = Math.PI / 2;
  const nose = put(group, new THREE.SphereGeometry(1.15, 18, 14), bodyMat, 0, 2.3, 7.2);
  put(group, new THREE.BoxGeometry(12, 0.16, 2.2), blue, 0, 2.15, -0.4);
  put(group, new THREE.BoxGeometry(0.16, 2.4, 1.6), blue, 0, 3.6, -6.4);
  put(group, new THREE.BoxGeometry(3.2, 0.12, 1.1), blue, 0, 4.7, -6.6);
  const stripe = put(group, new THREE.BoxGeometry(0.2, 0.28, 12.5), gold, 1.05, 2.7, 0.2);
  const windows = put(group, new THREE.BoxGeometry(0.08, 0.28, 9), new THREE.MeshStandardMaterial({ color: 0x9ad7ff, emissive: 0x1a4e88, emissiveIntensity: 0.6, roughness: 0.1 }), 1.12, 2.55, 0.4);
  windows.castShadow = false;
  [-3.2, 3.2].forEach((x) => {
    const e = put(group, new THREE.CylinderGeometry(0.48, 0.55, 1.5, 14), engineMat, x, 1.55, -0.2);
    e.rotation.x = Math.PI / 2;
    const flame = put(group, new THREE.CircleGeometry(0.36, 14), hot, x, 1.55, -1.05);
    flame.castShadow = false;
  });
  const nav = new THREE.MeshStandardMaterial({ color: 0xff4d6a, emissive: 0xff3355, emissiveIntensity: 0.5 });
  const navL = put(group, new THREE.SphereGeometry(0.12, 8, 8), nav, -6.1, 2.2, -0.2);
  const navR = put(group, new THREE.SphereGeometry(0.12, 8, 8), nav, 6.1, 2.2, -0.2);
  navL.castShadow = navR.castShadow = false;
  const flags = new THREE.Group();
  const pole = put(flags, new THREE.CylinderGeometry(0.03, 0.03, 0.8, 6), gold, 0, 0.4, 0);
  const cloth = put(flags, new THREE.PlaneGeometry(0.55, 0.32), gold, 0.28, 0.65, 0);
  cloth.castShadow = false;
  flags.position.set(0, 4.9, -6.5);
  group.add(flags);
  stripe.visible = false;
  flags.visible = false;
  group.position.set(34, 0, 6);
  return { group, bodyMat, stripe, flags, nav, hot, nose };
}

export function paintPlane(plane, level) {
  plane.stripe.visible = level >= 1;
  plane.nav.emissiveIntensity = level >= 2 ? 2.4 : 0.5;
  plane.flags.visible = level >= 3;
  plane.hot.emissiveIntensity = 0.35 + level * 0.45;
  if (level >= 4) {
    plane.bodyMat.color.set(0xf6d56a);
    plane.bodyMat.metalness = 0.55;
    plane.bodyMat.emissive.set(0x8a5a10);
    plane.bodyMat.emissiveIntensity = 0.25;
  } else {
    plane.bodyMat.color.set(0xf4f7fb);
    plane.bodyMat.metalness = 0.08;
    plane.bodyMat.emissive.set(0x000000);
    plane.bodyMat.emissiveIntensity = 0;
  }
}

export function buildAirfield(scene, low) {
  const field = new THREE.Mesh(new THREE.PlaneGeometry(160, 420), new THREE.MeshStandardMaterial({ color: 0x7fbf6a, roughness: 1 }));
  field.rotation.x = -Math.PI / 2;
  field.position.set(40, -0.02, 140);
  field.receiveShadow = true;
  scene.add(field);
  const runway = new THREE.Mesh(new THREE.PlaneGeometry(10, 400), asphalt);
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(34, 0.01, 150);
  runway.receiveShadow = true;
  scene.add(runway);
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.04, 2.2), dash, low ? 16 : 28);
  const dummy = new THREE.Object3D();
  const n = dashes.count;
  for (let i = 0; i < n; i++) {
    dummy.position.set(34, 0.05, -10 + i * (360 / n));
    dummy.updateMatrix();
    dashes.setMatrixAt(i, dummy.matrix);
  }
  scene.add(dashes);
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const clouds = [];
  const count = low ? 7 : 14;
  for (let i = 0; i < count; i++) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(3.2 + (i % 3), 12, 8), cloudMat);
    c.scale.set(1.8, 0.7, 1.1);
    c.position.set(20 + (i % 5) * 8, 16 + (i % 4) * 3, 70 + i * 16);
    scene.add(c);
    clouds.push(c);
  }
  return { clouds };
}

export function placeLandmark(scene, kind, prev) {
  if (prev) prev.removeFromParent();
  const mark = buildLandmark(kind);
  mark.position.set(16, 0, 300);
  scene.add(mark);
  return mark;
}
