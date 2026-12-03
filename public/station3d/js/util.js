// Shared helpers: seeded RNG, 3D value noise, procedural canvas textures.
import * as THREE from '../../vendor/three170/three.module.js';

// ---------- deterministic RNG (so demo/capture runs are repeatable) ----------
let _seed = 1337;
export function setSeed(s) { _seed = s >>> 0; }
export function rng() {
  _seed |= 0; _seed = (_seed + 0x6D2B79F5) | 0;
  let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const rand = (a, b) => a + rng() * (b - a);
export const pick = (arr) => arr[Math.floor(rng() * arr.length)];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeOutBack = (t) => { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t) => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
export function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------- 3D value noise ----------
function hash3(x, y, z, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function noise3(x, y, z, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const a = hash3(xi, yi, zi, s), b = hash3(xi + 1, yi, zi, s), c = hash3(xi, yi + 1, zi, s), d = hash3(xi + 1, yi + 1, zi, s);
  const e = hash3(xi, yi, zi + 1, s), f = hash3(xi + 1, yi, zi + 1, s), g = hash3(xi, yi + 1, zi + 1, s), h = hash3(xi + 1, yi + 1, zi + 1, s);
  const x1 = a + (b - a) * u, x2 = c + (d - c) * u, x3 = e + (f - e) * u, x4 = g + (h - g) * u;
  const y1 = x1 + (x2 - x1) * v, y2 = x3 + (x4 - x3) * v;
  return y1 + (y2 - y1) * w;
}
export function fbm3(x, y, z, oct = 5, s = 0) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise3(x * f, y * f, z * f, s + i * 17); norm += a; a *= 0.5; f *= 2.03; }
  return sum / norm;
}

// ---------- canvas helpers ----------
export function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function canvasTex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { roundRect };

const AVATAR_COLORS = ['#ff5a7a', '#ffb02e', '#3ecf8e', '#3fa9ff', '#9b6bff', '#ff7ad9', '#2ed3c6', '#ff8a3d', '#6c8cff', '#e84393'];
export function avatarColor(id) { return AVATAR_COLORS[hashStr(String(id)) % AVATAR_COLORS.length]; }
export function initials(name) {
  const clean = String(name).replace(/[^A-Za-z0-9 _.]/g, '').replace(/[_.]/g, ' ').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) {
    const m = parts[0].match(/^([A-Za-z])[a-z0-9]*([A-Z])/);
    return (m ? m[1] + m[2] : parts[0].slice(0, 2)).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

// Circular avatar canvas (generated initials; replaced by real image if avatarUrl loads)
export function makeAvatarCanvas(user, size = 256) {
  const c = makeCanvas(size, size), ctx = c.getContext('2d');
  const col = avatarColor(user.id);
  const g = ctx.createRadialGradient(size * 0.35, size * 0.3, size * 0.05, size / 2, size / 2, size / 2);
  g.addColorStop(0, shade(col, 0.35)); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${size * 0.42}px Fredoka, sans-serif`;
  ctx.fillText(initials(user.nickname || user.id), size / 2, size / 2 + size * 0.03);
  return c;
}
export function loadAvatarInto(canvas, url, onDone) {
  if (!url) return;
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    const ctx = canvas.getContext('2d'), s = canvas.width;
    ctx.save(); ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, 0, 0, s, s); ctx.restore(); onDone && onDone();
  };
  img.src = url;
}
export function shade(hex, amt) {
  const c = new THREE.Color(hex); const w = new THREE.Color('#ffffff');
  if (amt > 0) c.lerp(w, amt); else c.multiplyScalar(1 + amt);
  return '#' + c.getHexString();
}

export function makeNameTagCanvas(name, commander = false) {
  const c = makeCanvas(512, 160), ctx = c.getContext('2d');
  ctx.font = '600 54px Fredoka, sans-serif';
  const label = name.length > 14 ? name.slice(0, 13) + '…' : name;
  const tw = Math.min(470, ctx.measureText(label).width + (commander ? 70 : 0) + 56);
  const x = (512 - tw) / 2, y = 40, h = 84;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, tw, h, 42);
  if (commander) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#f2a516'); ctx.fillStyle = g; }
  else ctx.fillStyle = 'rgba(12,20,48,0.82)';
  ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5; ctx.strokeStyle = commander ? '#fff6c8' : 'rgba(120,220,255,0.95)'; ctx.stroke();
  ctx.fillStyle = commander ? '#4a2a00' : '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let tx = x + 28;
  if (commander) { drawStar(ctx, tx + 22, y + h / 2, 24, '#8a4b00'); tx += 58; }
  ctx.fillText(label, tx, y + h / 2 + 2);
  return c;
}
export function drawStar(ctx, cx, cy, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

// Soft round sprite for glow particles
export function makeGlowTexture() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return canvasTex(c, false);
}
// Sparkle (4-point star) texture
export function makeSparkleTexture() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.moveTo(64, 2); ctx.quadraticCurveTo(68, 60, 126, 64); ctx.quadraticCurveTo(68, 68, 64, 126);
  ctx.quadraticCurveTo(60, 68, 2, 64); ctx.quadraticCurveTo(60, 60, 64, 2); ctx.fill();
  return canvasTex(c, false);
}
// Puffy smoke texture
export function makeSmokeTexture() {
  const S = 128, c = makeCanvas(S, S), ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x - S / 2) / (S / 2), dy = (y - S / 2) / (S / 2), r = Math.sqrt(dx * dx + dy * dy);
    const n = fbm3(x / 22, y / 22, 0.5, 4, 99);
    let a = Math.max(0, 1 - r) ; a = Math.pow(a, 0.9) * (0.55 + 0.75 * n);
    a = Math.min(1, a * 1.25) * (r < 1 ? 1 : 0);
    const shadeV = 0.82 + 0.18 * (1 - dy * 0.5 - r * 0.3) * n * 1.2;
    const i = (y * S + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.min(255, shadeV * 255); img.data[i + 3] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvasTex(c, false);
}
export function makeHazardTexture() {
  const c = makeCanvas(1024, 64), ctx = c.getContext('2d');
  ctx.fillStyle = '#ffcc1a'; ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = '#222'; for (let i = -1; i < 34; i++) { ctx.beginPath(); ctx.moveTo(i * 32, 64); ctx.lineTo(i * 32 + 16, 64); ctx.lineTo(i * 32 + 48, 0); ctx.lineTo(i * 32 + 32, 0); ctx.fill(); }
  const t = canvasTex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}
