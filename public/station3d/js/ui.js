// DOM HUD. All animation is driven from game time (no CSS transitions) so
// frame-by-frame capture stays in sync.
import { clamp, easeOutBack, easeOut } from './util.js';

let ROOT = document;
const $ = (id) => ROOT.getElementById(id);
export function bindUIRoot(root) { ROOT = root || document; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class UI {
  constructor() {
    this.banners = []; this.feedItems = []; this.t = 0;
    this.crewPop = 1; this.fuelShown = 0; this.fuelTarget = 0;
    this.cd = null; this.card = null; this.flashV = 0; this.fadeV = 0; this.fadeTarget = 0;
    this.hudAlpha = 1; this.hudTarget = 1; this.telAlpha = 0; this.telTarget = 0;
  }
  setMission(n, dest, iconUrl) {
    $('mission-no').textContent = '#' + String(n).padStart(2, '0');
    $('dest-name').textContent = dest.name; $('dest-sub').textContent = dest.sub; $('dest-icon').src = iconUrl;
  }
  setCrew(n, max) {
    if (String(n) !== $('crew-n').textContent) this.crewPop = 1.45;
    $('crew-n').textContent = n; $('crew-max').textContent = max;
    $('crew-fill').style.width = (100 * n / max).toFixed(1) + '%';
  }
  setFuel(p) { this.fuelTarget = clamp(p, 0, 100); }
  setUpgrades(level) { ROOT.querySelectorAll('.upg').forEach((e) => e.classList.toggle('on', +e.dataset.l <= level)); }
  setTelemetry(altKm, kmh) { $('alt').textContent = altKm.toFixed(1) + ' km'; $('spd').textContent = Math.round(kmh).toLocaleString('en-US') + ' km/h'; }
  showHud(v) { this.hudTarget = v ? 1 : 0; }
  showTelemetry(v) { this.telTarget = v ? 1 : 0; }

  banner({ kind = 'info', avatar, title, sub, life = 3.2, big = false }) {
    const el = document.createElement('div'); el.className = `banner ${kind}${big ? ' big' : ''}`;
    el.innerHTML = (avatar ? `<img src="${avatar}">` : '') + `<div>${title}${sub ? `<span class="sub">${sub}</span>` : ''}</div>`;
    $('banners').appendChild(el);
    const b = { el, age: 0, life, y: 470 + this.banners.length * 150 };
    this.banners.push(b); return b;
  }
  feed({ kind = 'comment', avatar, name, text }) {
    const el = document.createElement('div'); el.className = 'fi ' + kind;
    el.innerHTML = `<img src="${avatar}"><span><span class="n">${esc(name)}</span> ${text}</span>`;
    $('feed').appendChild(el);
    this.feedItems.unshift({ el, age: 0, y: -90 });
    while (this.feedItems.length > 5) { const it = this.feedItems.pop(); it.el.remove(); }
  }
  countdown(text, color) { const el = $('countdown'); el.textContent = text; el.style.color = color || '#fff'; this.cd = { age: 0, small: text.length > 2 }; }
  showCard(d) {
    const rows = d.top.map((u, i) => `<div class="row"><span class="rk">${i + 1}</span><img src="${u.avatar}"><span class="nm">${esc(u.name)}${u.commander ? '<span class="cm">★ CMDR</span>' : ''}</span><span class="sc">${u.score.toLocaleString('en-US')}</span></div>`).join('');
    $('card').innerHTML = `<h1>MISSION<br>COMPLETE</h1><div class="sub">Mission #${String(d.mission).padStart(2, '0')} landed on <b>${d.dest}</b></div>
      <div class="stats"><div>CREW<b>${d.crew}</b></div><div>LIKES<b>${d.likes.toLocaleString('en-US')}</b></div><div>GIFTS<b>${d.gifts}</b></div></div>
      <div class="lb-title">★ TOP CREW ★</div><div class="rows"><div></div>${rows}</div>
      <div class="next">Next mission: <b>${d.next}</b></div>`;
    this.card = { age: 0, open: true };
  }
  hideCard() { if (this.card) { this.card.open = false; this.card.closeAge = 0; } }
  flash(v) { this.flashV = Math.max(this.flashV, v); }
  fade(target) { this.fadeTarget = target; }

  update(dt) {
    this.t += dt;
    // banners
    let slot = 0;
    this.banners = this.banners.filter((b) => {
      b.age += dt;
      if (b.age > b.life) { b.el.remove(); return false; }
      const target = 470 + slot * 150; slot++;
      b.y += (target - b.y) * Math.min(1, dt * 10);
      const inT = easeOutBack(b.age / 0.45), outT = clamp((b.life - b.age) / 0.4, 0, 1);
      const s = (0.5 + 0.5 * inT) * (0.9 + 0.1 * outT);
      b.el.style.top = b.y + 'px';
      b.el.style.transform = `translate(-50%, ${(1 - outT) * -40}px) scale(${s})`;
      b.el.style.opacity = Math.min(clamp(b.age / 0.15, 0, 1), outT);
      return true;
    });
    // feed
    this.feedItems.forEach((it, i) => {
      it.age += dt; const target = -i * 74; it.y += (target - it.y) * Math.min(1, dt * 12);
      const fade = clamp(1 - (it.age - 9) / 1.0, 0, 1) * (i > 3 ? 0 : 1);
      it.el.style.transform = `translate(${(1 - easeOut(it.age / 0.35)) * -80}px, ${it.y}px)`;
      it.el.style.opacity = Math.min(clamp(it.age / 0.2, 0, 1), fade) * (1 - i * 0.1);
    });
    // crew counter pop
    this.crewPop += (1 - this.crewPop) * Math.min(1, dt * 9);
    $('crew-count').style.transform = `scale(${this.crewPop})`;
    // fuel
    this.fuelShown += (this.fuelTarget - this.fuelShown) * Math.min(1, dt * 5);
    $('fuel-fill').style.height = this.fuelShown.toFixed(1) + '%';
    $('fuel-pct').textContent = Math.round(this.fuelShown) + '%';
    $('fuel-fill').style.filter = `brightness(${1 + 0.25 * Math.sin(this.t * 6)})`;
    // hud fade during flight
    this.hudAlpha += (this.hudTarget - this.hudAlpha) * Math.min(1, dt * 4);
    for (const id of ['hints', 'fuel', 'upgrades']) $(id).style.opacity = this.hudAlpha;
    this.telAlpha += (this.telTarget - this.telAlpha) * Math.min(1, dt * 4);
    $('telemetry').style.opacity = this.telAlpha;
    // countdown
    const cdel = $('countdown');
    if (this.cd) {
      this.cd.age += dt; const a = this.cd.age;
      const s = this.cd.small ? 0.42 * (1.6 - 0.6 * easeOut(a / 0.4)) : 2.2 - 1.2 * easeOut(a / 0.35);
      cdel.style.transform = `scale(${s})`; cdel.style.opacity = clamp(a / 0.1, 0, 1) * clamp((1.15 - a) / 0.35, 0, 1) * (this.cd.small ? (a < 1.9 ? 1 : 0) : 1);
      if (this.cd.small) cdel.style.opacity = clamp(a / 0.1, 0, 1) * clamp((1.9 - a) / 0.4, 0, 1);
      if (a > 2) this.cd = null;
    } else cdel.style.opacity = 0;
    // card
    const card = $('card');
    if (this.card) {
      this.card.age += dt;
      let v = easeOutBack(this.card.age / 0.6), o = clamp(this.card.age / 0.25, 0, 1);
      if (!this.card.open) { this.card.closeAge += dt; o *= clamp(1 - this.card.closeAge / 0.4, 0, 1); if (this.card.closeAge > 0.4) { this.card = null; o = 0; } }
      card.style.opacity = o; card.style.transform = `scale(${0.7 + 0.3 * v})`;
      card.querySelectorAll('.row').forEach((r, i) => { const t = clamp((this.card ? this.card.age : 9) - 0.5 - i * 0.18, 0, 1); r.style.opacity = clamp(t / 0.3, 0, 1); r.style.transform = `translateX(${(1 - easeOutBack(t / 0.4)) * 120}px)`; });
    } else card.style.opacity = 0;
    // flash / fade
    this.flashV = Math.max(0, this.flashV - dt * 1.6); $('flash').style.opacity = this.flashV;
    this.fadeV += Math.sign(this.fadeTarget - this.fadeV) * Math.min(Math.abs(this.fadeTarget - this.fadeV), dt * 2.2); $('fade').style.opacity = this.fadeV;
  }
}
