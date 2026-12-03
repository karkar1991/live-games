// Procedural planets (seamless 3D-noise textures, no external assets).
import * as THREE from '../../vendor/three170/three.module.js';
import { fbm3, noise3, makeCanvas, canvasTex, rng, setSeed } from './util.js';

export const DESTINATIONS = [
  { key: 'moon', name: 'MOON', radius: 40, sub: 'Earth\'s Moon', dust: 0xb9b9c0, accent: '#cfd6e6' },
  { key: 'mars', name: 'MARS', radius: 42, sub: 'The Red Planet', dust: 0xd9774a, accent: '#ff8a5c' },
  { key: 'jupiter', name: 'JUPITER', radius: 46, sub: 'Gas Giant', dust: 0xe8c9a0, accent: '#ffc98a' },
  { key: 'saturn', name: 'SATURN', radius: 44, sub: 'Lord of the Rings', dust: 0xf0dca8, accent: '#ffe39a' },
];

function sphereLoop(W, H, fn) {
  const c = makeCanvas(W, H), ctx = c.getContext('2d'), img = ctx.createImageData(W, H);
  const b = makeCanvas(W, H), bctx = b.getContext('2d'), bimg = bctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const lat = (0.5 - (y + 0.5) / H) * Math.PI, cl = Math.cos(lat), py = Math.sin(lat);
    for (let x = 0; x < W; x++) {
      const lon = ((x + 0.5) / W) * Math.PI * 2;
      const px = -Math.cos(lon) * cl, pz = Math.sin(lon) * cl;
      const out = fn(px, py, pz);
      const i = (y * W + x) * 4;
      img.data[i] = out[0]; img.data[i + 1] = out[1]; img.data[i + 2] = out[2]; img.data[i + 3] = 255;
      const h = (out[3] ?? 0.5) * 255; bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = h; bimg.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0); bctx.putImageData(bimg, 0, 0);
  return { color: c, bump: b };
}

function makeCraters(n, rmin, rmax) {
  const cr = [];
  for (let i = 0; i < n; i++) {
    const u = rng() * 2 - 1, th = rng() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const r = rmin + Math.pow(rng(), 2.2) * (rmax - rmin);
    cr.push([s * Math.cos(th), u, s * Math.sin(th), Math.cos(r), r]);
  }
  return cr;
}
function craterH(px, py, pz, cr) {
  let h = 0;
  for (const c of cr) {
    const d = px * c[0] + py * c[1] + pz * c[2];
    if (d < Math.cos(c[4] * 1.4)) continue;
    const ang = Math.acos(Math.min(1, d)) / c[4];
    if (ang < 1) h -= 0.45 * (1 - ang * ang); 
    h += 0.28 * Math.exp(-Math.pow((ang - 1) / 0.16, 2));
  }
  return h;
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function generatePlanet(key, low = false) {
  setSeed(key.length * 977 + key.charCodeAt(0));
  const big = low ? 640 : 1536, mid = low ? 320 : 768, gasW = low ? 512 : 1024, gasH = low ? 256 : 512;
  if (key === 'moon') {
    const cr = makeCraters(low ? 36 : 140, 0.02, 0.22);
    const t = sphereLoop(big, mid, (x, y, z) => {
      const n = fbm3(x * 4 + 3, y * 4, z * 4, 5, 3);
      const mare = fbm3(x * 1.3, y * 1.3 + 7, z * 1.3, 3, 11);
      const ch = craterH(x, y, z, cr);
      let v = 0.62 + (n - 0.5) * 0.35 + ch * 0.35;
      if (mare > 0.55) v -= Math.min(0.22, (mare - 0.55) * 1.6);
      const c = [v * 205, v * 205, v * 214];
      return [c[0], c[1], c[2], 0.5 + ch * 0.9 + (n - 0.5) * 0.5];
    });
    return t;
  }
  if (key === 'mars') {
    const cr = makeCraters(low ? 24 : 50, 0.02, 0.12);
    return sphereLoop(big, mid, (x, y, z) => {
      const n = fbm3(x * 3.5, y * 3.5, z * 3.5, 5, 21);
      const dark = fbm3(x * 1.6 + 5, y * 1.6, z * 1.6, 4, 31);
      const ch = craterH(x, y, z, cr);
      let c = mix([214, 104, 56], [240, 150, 90], n);
      if (dark > 0.52) c = mix(c, [128, 52, 34], Math.min(1, (dark - 0.52) * 4));
      c = c.map((v) => v * (1 + ch * 0.4));
      if (y < -0.86) c = mix(c, [245, 240, 235], Math.min(1, (-0.86 - y) * 12 + (n - 0.5)));
      return [c[0], c[1], c[2], 0.5 + ch * 0.8 + (n - 0.5) * 0.6];
    });
  }
  if (key === 'jupiter') {
    const pal = [[236, 222, 196], [205, 160, 112], [240, 230, 210], [176, 112, 72], [224, 190, 150], [150, 98, 70], [238, 212, 170]];
    return sphereLoop(gasW, gasH, (x, y, z) => {
      const turb = fbm3(x * 3, y * 6, z * 3, 5, 41);
      const b = (y * 7.5 + turb * 1.6 + 10) % pal.length;
      const i = Math.floor(b), f = b - i;
      let c = mix(pal[i % pal.length], pal[(i + 1) % pal.length], f * f * (3 - 2 * f));
      // Great Red Spot
      const lat = Math.asin(y), lon = Math.atan2(z, -x);
      const dx = (lon - 0.6) / 0.28, dy = (lat + 0.38) / 0.12, r = dx * dx + dy * dy;
      if (r < 1.6) c = mix(c, r < 1 ? [196, 86, 54] : [235, 200, 170], r < 1 ? (1 - r) * 0.9 + 0.1 : (1.6 - r) * 0.8);
      return [c[0], c[1], c[2], 0.5];
    });
  }
  // saturn
  const pal = [[240, 220, 170], [222, 196, 140], [246, 232, 196], [206, 176, 120], [236, 212, 160]];
  return sphereLoop(gasW, gasH, (x, y, z) => {
    const turb = fbm3(x * 2, y * 4, z * 2, 4, 51);
    const b = (y * 6 + turb * 0.8 + 10) % pal.length;
    const i = Math.floor(b), f = b - i;
    const c = mix(pal[i % pal.length], pal[(i + 1) % pal.length], f * f * (3 - 2 * f));
    return [c[0], c[1], c[2], 0.5];
  });
}

function ringTexture() {
  const c = makeCanvas(1024, 8), ctx = c.getContext('2d');
  for (let x = 0; x < 1024; x++) {
    const t = x / 1024;
    const n = noise3(t * 60, 0, 0, 7) * 0.6 + noise3(t * 220, 0, 0, 9) * 0.4;
    let a = 0.25 + n * 0.75;
    if (t > 0.62 && t < 0.67) a *= 0.12; // Cassini division
    if (t < 0.04 || t > 0.97) a *= 0.2;
    const col = [230 - n * 40, 210 - n * 45, 170 - n * 50];
    ctx.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${a.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 8);
  }
  return canvasTex(c);
}

export function buildPlanet(dest, tex) {
  const g = new THREE.Group();
  const R = dest.radius;
  const rocky = dest.key === 'moon' || dest.key === 'mars';
  const colorTex = canvasTex(tex.color); colorTex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: colorTex, roughness: rocky ? 0.95 : 0.8, metalness: 0 });
  if (rocky) { mat.bumpMap = canvasTex(tex.bump, false); mat.bumpScale = 2.2; }
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 120), mat);
  sphere.receiveShadow = true; g.add(sphere);
  // atmosphere glow shell
  const atmoCol = new THREE.Color(dest.accent);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 64, 48), new THREE.ShaderMaterial({
    uniforms: { uColor: { value: atmoCol }, uPow: { value: rocky ? 3.5 : 2.4 }, uInt: { value: rocky ? 0.55 : 0.9 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPow; uniform float uInt; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), uPow); gl_FragColor = vec4(uColor*f*uInt, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
  }));
  g.add(atmo);
  if (dest.key === 'saturn') {
    const rg = new THREE.RingGeometry(R * 1.35, R * 2.35, 160, 1);
    const pos = rg.attributes.position, uv = rg.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - R * 1.35) / (R * 1.0), 0.5); }
    const ring = new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2 + 0.38; ring.rotation.y = 0.18;
    ring.receiveShadow = true;
    g.add(ring);
  }
  // surface props near the north pole landing zone (rocks for rocky worlds)
  if (rocky) {
    const rockMat = new THREE.MeshStandardMaterial({ color: dest.key === 'moon' ? 0x9b9ba3 : 0xa4553a, roughness: 1, flatShading: true });
    for (let i = 0; i < 70; i++) {
      const a = rng() * Math.PI * 2, d = 4 + Math.pow(rng(), 0.7) * 26;
      const dir = new THREE.Vector3(Math.cos(a) * d, R, Math.sin(a) * d).normalize();
      const s = 0.2 + Math.pow(rng(), 3) * 1.6;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
      rock.position.copy(dir).multiplyScalar(R - s * 0.3);
      rock.rotation.set(rng() * 3, rng() * 3, rng() * 3); rock.scale.y = 0.6;
      rock.castShadow = true; rock.receiveShadow = true; g.add(rock);
    }
  }
  g.userData = { R, sphere, atmo };
  return g;
}

// Small shaded icon for the HUD
export function planetIcon(dest, tex, size = 160) {
  const c = makeCanvas(size, size), ctx = c.getContext('2d');
  const r = size * (dest.key === 'saturn' ? 0.3 : 0.42), cx = size / 2, cy = size / 2;
  const drawRing = (front) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.35); ctx.strokeStyle = 'rgba(240,220,170,0.9)'; ctx.lineWidth = size * 0.05;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.75, r * 0.45, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); ctx.restore();
  };
  if (dest.key === 'saturn') drawRing(false);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(tex.color, tex.color.width * 0.2, 0, tex.color.width * 0.5, tex.color.height, cx - r, cy - r, r * 2, r * 2);
  const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05);
  g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,20,0.65)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); ctx.restore();
  if (dest.key === 'saturn') drawRing(true);
  return c;
}
