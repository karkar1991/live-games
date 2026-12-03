// DOM HUD driven from game time so captures stay in sync. No CSS transitions.
import { clamp, easeOut, easeOutBack } from '../station3d/js/util.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export { esc };

export function makeHUD(root) {
  const $ = (id) => root.getElementById(id);
  const banners = [];
  const feed = [];
  let card = null;
  let fade = 0;
  let fadeTarget = 0;
  return {
    $,
    banner({ kind = 'info', avatar, title, sub, life = 3.2, big = false }) {
      const el = document.createElement('div');
      el.className = `banner ${kind}${big ? ' big' : ''}`;
      el.innerHTML = (avatar ? `<img alt="" src="${avatar}">` : '') + `<div>${title}${sub ? `<span class="sub">${sub}</span>` : ''}</div>`;
      $('banners').appendChild(el);
      banners.push({ el, age: 0, life, y: 430 });
    },
    feed({ kind = 'info', avatar, name, text }) {
      const el = document.createElement('div');
      el.className = 'fi ' + kind;
      el.innerHTML = `${avatar ? `<img alt="" src="${avatar}">` : ''}<span><b>${esc(name)}</b> ${text}</span>`;
      $('feed').appendChild(el);
      feed.unshift({ el, age: 0, y: -80 });
      while (feed.length > 4) feed.pop().el.remove();
    },
    showCard(html) {
      $('card').innerHTML = html;
      card = { age: 0, open: true };
    },
    hideCard() { if (card) card.open = false; },
    fadeTo(v) { fadeTarget = v; },
    update(dt) {
      let slot = 0;
      for (let i = banners.length - 1; i >= 0; i--) {
        const b = banners[i];
        b.age += dt;
        if (b.age > b.life) { b.el.remove(); banners.splice(i, 1); continue; }
        const target = 420 + slot * 130; slot++;
        b.y += (target - b.y) * Math.min(1, dt * 8);
        const out = clamp((b.life - b.age) / 0.35, 0, 1);
        const inn = easeOutBack(Math.min(1, b.age / 0.35));
        b.el.style.top = b.y + 'px';
        b.el.style.opacity = String(Math.min(1, b.age / 0.12) * out);
        b.el.style.transform = `translate(-50%,0) scale(${0.86 + 0.14 * inn})`;
      }
      feed.forEach((it, i) => {
        it.age += dt;
        const target = -i * 78;
        it.y += (target - it.y) * Math.min(1, dt * 10);
        it.el.style.transform = `translateY(${it.y}px)`;
        it.el.style.opacity = String(clamp(1 - (it.age - 8) / 0.8, 0, 1));
      });
      const cardEl = $('card');
      if (card) {
        card.age += dt;
        let o = clamp(card.age / 0.25, 0, 1);
        const sc = 0.86 + 0.14 * easeOut(Math.min(1, card.age / 0.45));
        if (card.open === false) { o *= clamp(1 - (card.age - card.closedAt) / 0.3, 0, 1); if (!card.closedAt) card.closedAt = card.age; if (card.age - card.closedAt > 0.35) { card = null; o = 0; } }
        cardEl.style.opacity = String(o);
        cardEl.style.transform = `scale(${sc})`;
      } else if (cardEl) cardEl.style.opacity = '0';
      fade += Math.sign(fadeTarget - fade) * Math.min(Math.abs(fadeTarget - fade), dt * 1.8);
      const fadeEl = $('fade');
      if (fadeEl) fadeEl.style.opacity = String(fade);
    }
  };
}
