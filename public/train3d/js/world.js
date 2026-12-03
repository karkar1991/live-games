// Cartoon station, steam train and a route out to a world city.
import * as THREE from '../../vendor/three170/three.module.js';
import { buildLandmark } from '../../live3d/landmarks.js';

export const DOORS = {
  standard: [{ x: 1.35, z: -8.2 }, { x: 1.35, z: -15.2 }],
  first: { x: 1.35, z: -22.2 }
};
export const CITY_Z = 360;

const railMat = new THREE.MeshStandardMaterial({ color: 0xb9c0c8, metalness: 0.8, roughness: 0.28 });
const sleeper = new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.9 });
const cream = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.55 });
const navy = new THREE.MeshStandardMaterial({ color: 0x24365c, roughness: 0.4, metalness: 0.25 });
const red = new THREE.MeshStandardMaterial({ color: 0xc23b3b, roughness: 0.45 });
const black = new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.35, metalness: 0.4 });
const brass = new THREE.MeshStandardMaterial({ color: 0xe0b15a, metalness: 0.7, roughness: 0.28 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c14a, metalness: 0.75, roughness: 0.22, emissive: 0x6a4010, emissiveIntensity: 0.15 });
const windowMat = new THREE.MeshStandardMaterial({ color: 0x9ad7ff, emissive: 0x1a4e88, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.2 });
const burgundy = new THREE.MeshStandardMaterial({ color: 0x7a2340, roughness: 0.4, metalness: 0.15 });

function mesh(parent, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildCarriage(parent, z, first, gold, flags, lampMat) {
  const bodyMat = first ? burgundy : cream;
  const body = mesh(parent, new THREE.BoxGeometry(2.15, 2.15, 6.2), bodyMat, 0, 1.85, z);
  mesh(parent, new THREE.BoxGeometry(2.3, 0.28, 6.4), navy, 0, 3.02, z);
  mesh(parent, new THREE.BoxGeometry(0.08, 0.62, 4.6), windowMat, -1.1, 2.2, z);
  mesh(parent, new THREE.BoxGeometry(0.08, 0.62, 4.6), windowMat, 1.1, 2.2, z);
  mesh(parent, new THREE.BoxGeometry(0.9, 1.5, 0.08), first ? goldMat : navy, 1.1, 1.5, z);
  const trim = mesh(parent, new THREE.BoxGeometry(2.2, 0.12, 6.3), goldMat, 0, 1.15, z);
  gold.add(trim);
  const lampL = mesh(parent, new THREE.SphereGeometry(0.12, 10, 8), lampMat, 1.05, 2.7, z + 2.6);
  const lampR = mesh(parent, new THREE.SphereGeometry(0.12, 10, 8), lampMat, 1.05, 2.7, z - 2.6);
  lampL.castShadow = lampR.castShadow = false;
  if (first) {
    const flag = new THREE.Group();
    mesh(flag, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), brass, 0, 0.5, 0);
    const cloth = mesh(flag, new THREE.PlaneGeometry(0.7, 0.42), goldMat, 0.35, 0.85, 0);
    cloth.castShadow = false;
    flag.position.set(0, 3.15, z);
    flags.add(flag);
  }
  return body;
}

export function buildTrain() {
  const group = new THREE.Group();
  const gold = new THREE.Group();
  const flags = new THREE.Group();
  const wheels = [];
  const boilerMat = new THREE.MeshStandardMaterial({ color: 0x2a3344, metalness: 0.55, roughness: 0.32 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd56a, emissiveIntensity: 0.45 });
  group.add(gold, flags);

  const boiler = mesh(group, new THREE.CylinderGeometry(0.78, 0.78, 4.4, 18), boilerMat, 0, 1.75, 2.1);
  boiler.rotation.x = Math.PI / 2;
  mesh(group, new THREE.SphereGeometry(0.78, 18, 12), boilerMat, 0, 1.75, 4.15);
  const band = mesh(group, new THREE.CylinderGeometry(0.84, 0.84, 0.28, 18), goldMat, 0, 1.75, 2.6);
  band.rotation.x = Math.PI / 2;
  gold.add(band);
  const chimney = mesh(group, new THREE.CylinderGeometry(0.22, 0.32, 0.9, 10), black, 0, 2.75, 3.3);
  mesh(group, new THREE.CylinderGeometry(0.34, 0.28, 0.22, 10), brass, 0, 3.2, 3.3);
  mesh(group, new THREE.BoxGeometry(1.7, 1.9, 1.7), red, 0, 1.85, -0.55);
  mesh(group, new THREE.BoxGeometry(1.15, 0.7, 0.08), windowMat, 0, 2.15, -1.38);
  const nose = mesh(group, new THREE.ConeGeometry(0.42, 0.7, 12), brass, 0, 1.15, 4.7);
  nose.rotation.x = Math.PI / 2;
  const head = mesh(group, new THREE.SphereGeometry(0.2, 12, 10), lampMat, 0, 1.85, 4.55);
  head.castShadow = false;
  mesh(group, new THREE.BoxGeometry(1.5, 0.7, 0.9), black, 0, 0.7, 3.6);

  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.18, 14);
  const hubGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.22, 8);
  [[3.5, 0.9], [1.5, 0.9], [-0.4, 0.9]].forEach(([z, r]) => {
    [-0.78, 0.78].forEach((x) => {
      const hub = new THREE.Group();
      hub.position.set(x, r, z);
      const w = new THREE.Mesh(x < 0 ? wheelGeo : wheelGeo, black);
      w.rotation.z = Math.PI / 2;
      w.castShadow = true;
      const cap = new THREE.Mesh(hubGeo, brass);
      cap.rotation.z = Math.PI / 2;
      hub.add(w, cap);
      group.add(hub);
      wheels.push(hub);
    });
  });

  buildCarriage(group, -8.2, false, gold, flags, lampMat);
  buildCarriage(group, -15.2, false, gold, flags, lampMat);
  buildCarriage(group, -22.2, true, gold, flags, lampMat);
  gold.visible = false;
  flags.visible = false;
  group.position.y = 0.2;
  return { group, wheels, chimney, boilerMat, gold, flags, lamps: lampMat };
}

export function paintTrain(train, level) {
  train.gold.visible = level >= 1;
  train.lamps.emissiveIntensity = level >= 2 ? 2.8 : 0.45;
  train.flags.visible = level >= 3;
  if (level >= 4) {
    train.boilerMat.color.set(0xf2c14b);
    train.boilerMat.metalness = 0.78;
    train.boilerMat.roughness = 0.22;
    train.boilerMat.emissive.set(0x8a5a10);
    train.boilerMat.emissiveIntensity = 0.4;
  }
}

export function buildRoute(scene, low, landmarkKind) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 640), new THREE.MeshStandardMaterial({ color: 0x7fbf6a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 250);
  ground.receiveShadow = true;
  scene.add(ground);
  const track = new THREE.Mesh(new THREE.PlaneGeometry(6, 640), new THREE.MeshStandardMaterial({ color: 0xc4b39a, roughness: 1 }));
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 0.01, 250);
  track.receiveShadow = true;
  scene.add(track);

  const railGeo = new THREE.BoxGeometry(0.12, 0.1, 620);
  [-0.7, 0.7].forEach((x) => {
    const r = new THREE.Mesh(railGeo, railMat);
    r.position.set(x, 0.18, 250);
    r.receiveShadow = true;
    scene.add(r);
  });
  const nSleep = low ? 40 : 80;
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.08, 0.28), sleeper, nSleep);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < nSleep; i++) {
    dummy.position.set(0, 0.08, -20 + i * (620 / nSleep));
    dummy.updateMatrix();
    sleepers.setMatrixAt(i, dummy.matrix);
  }
  sleepers.receiveShadow = true;
  scene.add(sleepers);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.9, 42), new THREE.MeshStandardMaterial({ color: 0xf7f1e4, roughness: 0.85 }));
  platform.position.set(5.6, 0.45, -8);
  platform.receiveShadow = true;
  platform.castShadow = true;
  scene.add(platform);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 40), new THREE.MeshStandardMaterial({ color: 0xf2c14b, emissive: 0xf2c14b, emissiveIntensity: 0.35 }));
  line.position.set(2.15, 0.92, -8);
  scene.add(line);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3e6ea8, roughness: 0.5, metalness: 0.1 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8, 0.18, 36), roofMat);
  roof.position.set(6.2, 5.1, -6);
  roof.castShadow = true;
  scene.add(roof);
  const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.4 });
  const lampOn = new THREE.MeshStandardMaterial({ color: 0xfff6d2, emissive: 0xffd56a, emissiveIntensity: 1.6 });
  [-22, -8, 6].forEach((z) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.3, 8), postMat);
    post.position.set(8.4, 2.2, z);
    post.castShadow = true;
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lampOn);
    bulb.position.set(8.4, 4.45, z);
    scene.add(bulb);
  });
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xc4533a, roughness: 0.6 });
  [-16, -4, 8].forEach((z) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.55), benchMat);
    b.position.set(7.2, 1.15, z);
    b.castShadow = true;
    scene.add(b);
  });

  const nTrees = low ? 18 : 42;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.22, 1.1, 5), new THREE.MeshStandardMaterial({ color: 0x7a4e2d, roughness: 0.9 }), nTrees);
  const leaf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 2.3, 7), new THREE.MeshStandardMaterial({ color: 0x3e9a4a, roughness: 0.8 }), nTrees);
  let made = 0;
  for (let i = 0; i < nTrees + 12 && made < nTrees; i++) {
    const z = 20 + i * (300 / nTrees);
    if (z > 140 && z < 220) continue;
    const side = made % 2 ? 1 : -1;
    const x = side * (7 + (i % 5) * 1.3);
    dummy.position.set(x, 0.55, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    trunk.setMatrixAt(made, dummy.matrix);
    dummy.position.y = 2.1;
    dummy.updateMatrix();
    leaf.setMatrixAt(made, dummy.matrix);
    made++;
  }
  trunk.count = leaf.count = made;
  scene.add(trunk, leaf);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x8ed07a, roughness: 1 });
  [[-16, 40, 7], [18, 90, 9], [-20, 250, 11], [22, 300, 8]].forEach(([x, z, r]) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), hillMat);
    h.position.set(x, -r * 0.35, z);
    h.receiveShadow = true;
    scene.add(h);
  });
  const rock = new THREE.MeshStandardMaterial({ color: 0x8d93a3, roughness: 0.85 });
  [[-14, 270, 6], [12, 290, 8], [-8, 310, 5]].forEach(([x, z, r]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.6, 7), rock);
    m.position.set(x, r * 0.4, z);
    m.castShadow = true;
    scene.add(m);
  });

  const tunnel = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.9 });
  const arch = new THREE.MeshStandardMaterial({ color: 0x6d5848, roughness: 0.75 });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 62, 16, 1, true, 0, Math.PI), dark);
  shell.rotation.z = Math.PI;
  shell.rotation.y = Math.PI / 2;
  shell.position.set(0, 0.2, 176);
  tunnel.add(shell);
  [146, 206].forEach((z) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.45, 8, 18, Math.PI), arch);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0, 0.3, z);
    ring.castShadow = true;
    tunnel.add(ring);
  });
  scene.add(tunnel);

  const mark = buildLandmark(landmarkKind);
  mark.position.set(-16, 0, CITY_Z + 8);
  scene.add(mark);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(8, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xf6f0e6, roughness: 0.8 }));
  pad.position.set(5.2, 0.35, CITY_Z);
  pad.receiveShadow = true;
  scene.add(pad);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 2.2), navy);
  sign.position.set(8.2, 1.6, CITY_Z);
  scene.add(sign);

  return { tunnel, mark };
}
