/* Orbit Station — TikTok LIVE crew boarding game.
   handleEvent({ type:'comment'|'follow'|'gift'|'like'|'share', user:{id,nickname,avatarUrl}, ... })
   Phases: boarding → countdown → liftoff → travel → arrived → next planet. */
(function (global) {
  'use strict';

  const CFG = {
    seats: 30,
    countdownMs: 3200,
    liftoffMs: 4200,
    travelMs: 4600,
    arrivalMs: 8600,
    fullDelayMs: 2200,
    maxPending: 80
  };
  const UPGRADE = {
    1: { label: 'PAINT JOB!', say: 'Fresh paint!' },
    2: { label: 'BOOSTERS ON!', say: 'Boosters online!' },
    3: { label: 'SHIELD ONLINE!', say: 'Energy shield up!' },
    4: { label: 'GOLD COMMAND!', say: 'Gold command rocket!' }
  };
  const PARTS = ['⭐', '✨', '🔧', '🛡️', '🎨', '🚀', '⚡'];

  let mountRoot = document;
  const $ = (id) => mountRoot.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shortName(n, max) { n = String(n || 'Guest'); return n.length > max ? n.slice(0, max - 1) + '…' : n; }

  function avatarEl(user, extra) {
    const h = hash(String(user.id) + user.nickname);
    const hue = h % 360;
    const d = mk('div', 'avatar' + (extra ? ' ' + extra : ''));
    const initial = (Array.from(String(user.nickname || '?').replace(/^[^\p{L}\p{N}]+/u, ''))[0] || '?').toUpperCase();
    const fallback = () => {
      d.innerHTML = '';
      d.style.background = 'linear-gradient(135deg, hsl(' + hue + ' 85% 62%), hsl(' + ((hue + 40) % 360) + ' 80% 46%))';
      d.textContent = initial;
    };
    if (user.avatarUrl) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.alt = '';
      img.onerror = fallback;
      img.src = user.avatarUrl;
      d.appendChild(img);
    } else fallback();
    return d;
  }

  function normUser(u) {
    u = u || {};
    const nickname = u.nickname || u.name || u.uniqueId || ('Guest' + Math.floor(rand(100, 999)));
    return {
      id: String(u.id != null ? u.id : (u.userId != null ? u.userId : nickname)),
      nickname: String(nickname),
      avatarUrl: u.avatarUrl || u.pic || u.profilePictureUrl || ''
    };
  }

  class Game {
    constructor(opts) {
      opts = opts || {};
      this.root = opts.root || document;
      mountRoot = this.root;
      this.onNotice = opts.onNotice || null;
      this.cfg = Object.assign({}, CFG);
      this.cfg.seats = clamp(+opts.seats || 30, 5, 100);
      this.syncCommanderSeats();
      this.pace = clamp(+opts.admitEvery || 4, 1, 15);
      this.isLite = !!opts.lite;
      this.dead = false;
      this.planetIdx = 0;
      this.missionNo = 1;
      this.done = 0;
      this.phase = 'boarding';
      this.pending = [];
      this.walkers = [];
      this.pax = new Map();
      this.seatList = [];
      this.docked = [];
      this.timers = [];
      this.upg = 0;
      this.launchUpg = 0;
      this.fuel = 18;
      this.launchFuel = 18;
      this.stats = { comments: 0, follows: 0, gifts: 0, likes: 0 };
      this.sayTimer = null;
      this.poseTimer = null;
      this.cardTimer = null;
      this.lastLikeAt = 0;

      this.buildStatic();
      if (this.isLite) $('stage').classList.add('lite');
      this.startFlight(0, true);
      this.lastT = performance.now();
      const loop = (t) => {
        if (this.dead) return;
        this.update(Math.min(0.05, (t - this.lastT) / 1000));
        this.lastT = t;
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
      this.tick();
    }

    syncCommanderSeats() {
      this.cfg.commanderSeats = Math.min(16, Math.max(2, Math.round(this.cfg.seats * 0.28)));
    }
    get planet() { return StationArt.PLANETS[((this.planetIdx % StationArt.PLANETS.length) + StationArt.PLANETS.length) % StationArt.PLANETS.length]; }
    get boarded() { return this.pax.size; }
    get capacity() { return this.cfg.seats; }

    notify(kind) {
      if (!this.onNotice) return;
      try { this.onNotice(kind, { planet: this.planet.name, mission: this.missionNo, boarded: this.boarded, phase: this.phase }); } catch (e) {}
    }
    applySettings(s) {
      if (!s) return;
      if (s.lite != null) { this.isLite = !!s.lite; const st = $('stage'); if (st) st.classList.toggle('lite', this.isLite); }
      if (s.admitEvery) this.pace = clamp(+s.admitEvery || 4, 1, 15);
      if (s.seats) {
        const seats = clamp(+s.seats || this.cfg.seats, 5, 100);
        if (seats !== this.cfg.seats) {
          this.cfg.seats = seats;
          this.syncCommanderSeats();
          this.startFlight(this.planetIdx, false);
        }
      }
    }
    launch() {
      if (this.phase !== 'boarding') return;
      let guard = 0;
      while (this.pending.length && this.boarded < this.capacity && guard++ < 140) this.boardNext();
      if (this.boarded > 0) this.onFull(3000);
      else this.say('No crew yet — comment to board!', 'wave', 1800);
    }
    reset() {
      this.pending = [];
      this.missionNo = 1;
      this.done = 0;
      this.upg = 0;
      this.launchUpg = 0;
      this.fuel = 18;
      this.stats = { comments: 0, follows: 0, gifts: 0, likes: 0 };
      this.startFlight(0, true);
    }
    stop() {
      this.dead = true;
      if (this.raf) cancelAnimationFrame(this.raf);
      clearTimeout(this.tickT);
      this.clearTimers();
      clearTimeout(this.sayTimer);
      clearTimeout(this.poseTimer);
      clearTimeout(this.cardTimer);
    }
    getState() {
      const next = StationArt.PLANETS[(this.planetIdx + 1) % StationArt.PLANETS.length];
      return {
        phase: this.phase, planet: this.planet.name, next: next.name, mission: this.missionNo,
        boarded: this.boarded, capacity: this.capacity, fuel: Math.round(this.fuel),
        upgrade: this.upg, pending: this.pending.length, done: this.done
      };
    }

    buildStatic() {
      $('director').innerHTML = StationArt.director;
      $('lanes').innerHTML = StationArt.lanes;
      const sky = $('sky');
      const n = this.isLite ? 16 : 42;
      for (let i = 0; i < n; i++) {
        const s = mk('i', 'star');
        const z = rand(2, 5);
        s.style.cssText = 'left:' + rand(0, 1060) + 'px;top:' + rand(10, 960) + 'px;width:' + z + 'px;height:' + z + 'px;animation-delay:' + rand(0, 2.5) + 's';
        sky.appendChild(s);
      }
      let decor = $('decor');
      if (!decor) {
        decor = mk('div'); decor.id = 'decor';
        $('stage').appendChild(decor);
      }
      const add = (html, css) => { const d = mk('div', 'it', html); Object.assign(d.style, css); decor.appendChild(d); };
      add(StationArt.cone, { left: '36px', top: '1280px', width: '70px' });
      add(StationArt.crate, { left: '930px', top: '1240px', width: '110px' });
      add(StationArt.cone, { left: '990px', top: '1480px', width: '54px' });
      const city = $('bCity');
      for (let i = 0; i < 8; i++) city.appendChild(mk('div', 'b-cell empty'));
    }

    startFlight(idx, first) {
      this.clearTimers();
      const n = StationArt.PLANETS.length;
      this.planetIdx = ((idx % n) + n) % n;
      const c = this.planet;
      this.phase = 'boarding';
      this.upg = 0;
      this.launchUpg = 0;
      this.fuel = 18;
      this.openAt = performance.now() + (first ? 700 : 500);
      const vip = this.cfg.commanderSeats;
      const eco = this.cfg.seats - vip;
      this.seatList = [];
      for (let i = 0; i < vip; i++) this.seatList.push({ code: 'V-' + String(i + 1).padStart(2, '0'), cls: 'commander', pax: null });
      for (let i = 0; i < eco; i++) this.seatList.push({ code: 'C-' + String(i + 1).padStart(2, '0'), cls: 'crew', pax: null });
      this.pax = new Map();
      this.docked = [];
      this.walkers.forEach((w) => w.el.remove());
      this.walkers = [];
      ['countdown', 'liftoff', 'travel', 'arrival'].forEach((id) => { const el = $(id); if (!el) return; el.classList.remove('on', 'hot'); el.innerHTML = ''; });
      $('cardLayer').innerHTML = '';
      $('docked').innerHTML = '';
      const up = $('upBanner'); if (up) { up.classList.remove('go'); up.textContent = ''; }
      const sc = $('scene');
      sc.innerHTML = '<div class="layer">' + StationArt.scene(c) + '</div><div class="comet"></div><div class="pad-rocket" id="padRocket">' + this.rocketSvg() + '</div><div class="frame">' + StationArt.frame + '</div>';
      sc.classList.remove('swap'); void sc.offsetWidth; sc.classList.add('swap');
      const stage = $('stage');
      stage.style.setProperty('--accent', c.accent);
      stage.style.setProperty('--sky1', c.sky[0]);
      stage.style.setProperty('--sky2', c.sky[1]);
      this.setPlanet(c.name, !first);
      $('bMission').textContent = 'MS-' + String(this.missionNo).padStart(2, '0');
      $('bBay').textContent = c.bay;
      $('missionNo').textContent = String(this.missionNo).padStart(2, '0');
      $('hatchBay').textContent = 'AIRLOCK ' + c.bay;
      $('doneText').textContent = 'Missions complete ' + this.done;
      this.log('Waiting for crew…');
      this.updateBoard();
      this.updateFuel();
      const nb = $('nowBoarding'); nb.innerHTML = '';
      const b = mk('div', 'nb', 'NOW BOARDING<small>' + esc(c.flight) + ' · ' + esc(c.name) + ' · BAY ' + esc(c.bay) + '</small>');
      nb.appendChild(b);
      setTimeout(() => { if (b.parentNode) b.remove(); }, 3300);
      this.say(first ? 'Welcome aboard!' : ('Next stop, ' + c.name.charAt(0) + c.name.slice(1).toLowerCase() + '!'), 'wave', 1600);
    }

    rocketSvg() {
      const level = Math.max(this.upg, this.launchUpg || 0);
      return StationArt.rocket({
        paint: level >= 1,
        boosters: level >= 3 ? 2 : (level >= 2 ? 1 : 0),
        shield: level >= 3,
        gold: level >= 4
      });
    }
    paintRocket() {
      const html = this.rocketSvg();
      const pad = this.root.querySelector('#padRocket');
      if (pad) pad.innerHTML = html;
      this.root.querySelectorAll('.fly-rocket').forEach((el) => { el.innerHTML = html; });
    }

    setPlanet(name, animate) {
      const cells = $('bCity').children;
      for (let i = 0; i < cells.length; i++) {
        const ch = name[i];
        const cell = cells[i];
        cell.className = 'b-cell' + (ch ? '' : ' empty');
        cell.textContent = ch || '';
        cell.style.display = ch ? '' : 'none';
        if (animate && ch) { cell.style.animationDelay = (i * 50) + 'ms'; cell.classList.add('flip'); }
        else cell.style.animationDelay = '';
      }
    }

    updateBoard() {
      const n = this.boarded, cap = this.capacity, left = Math.max(0, cap - n);
      $('bCount').textContent = n + ' / ' + cap;
      $('bFill').style.width = (cap ? (n / cap) * 100 : 0) + '%';
      let cls = '', txt = 'NOW BOARDING';
      if (this.phase === 'countdown') { cls = 'final'; txt = 'COUNTDOWN'; }
      else if (this.phase === 'liftoff' || this.phase === 'travel') { cls = 'departed'; txt = 'LIFTOFF'; }
      else if (this.phase === 'arrived') { cls = 'arrived'; txt = 'ARRIVED'; }
      else if (this.phase === 'full') { cls = 'final'; txt = 'CREW SET'; }
      else if (left > 0 && left <= Math.max(2, Math.round(cap * 0.1))) { cls = 'left'; txt = left + (left === 1 ? ' SEAT LEFT' : ' SEATS LEFT'); }
      else if (left <= Math.max(3, Math.round(cap * 0.2))) { cls = 'final'; txt = 'FINAL CALL'; }
      const st = $('bStatus');
      st.className = 'b-status ' + cls;
      st.querySelector('em').textContent = txt;
    }
    updateFuel() {
      const f = Math.round(this.fuel);
      $('fuelFill').style.width = f + '%';
      $('fuelPct').textContent = f + '%';
      $('fuelFill').classList.toggle('full', f >= 99);
    }

    clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
    later(fn, ms) { const t = setTimeout(() => { if (!this.dead) fn(); }, ms); this.timers.push(t); return t; }

    handleEvent(e) {
      if (!e || !e.type || this.dead) return;
      const user = normUser(e.user);
      switch (e.type) {
        case 'comment': case 'chat': case 'join': return this.onComment(user, e);
        case 'follow': return this.onFollow(user, false);
        case 'share': return this.onFollow(user, true);
        case 'gift': return this.onGift(user, e);
        case 'like': return this.onLike(user, e);
        default: break;
      }
    }

    enqueue(entry, premium) {
      if (this.pending.length >= this.cfg.maxPending) {
        const i = this.pending.findIndex((p) => !p.premium);
        if (i < 0 && !premium) return;
        if (i >= 0) this.pending.splice(i, 1); else this.pending.pop();
      }
      if (premium) {
        let i = 0; while (i < this.pending.length && this.pending[i].premium) i++;
        this.pending.splice(i, 0, entry);
      } else this.pending.push(entry);
    }

    onComment(user, e) {
      this.stats.comments++;
      const p = this.pax.get(user.id);
      if (p) {
        const w = this.walkers.find((x) => x.p === p);
        if (w) this.walkerSay(w, e.comment ? shortName(e.comment, 22) : pick(['👋', 'ready!', '🚀', '✨']));
        return;
      }
      if (this.pending.some((q) => q.user.id === user.id)) return;
      this.enqueue({ user, premium: false, coins: 0, at: Date.now() }, false);
    }

    onFollow(user, isShare) {
      this.stats.follows++;
      this.addPill(user, isShare ? 'Thanks for the share' : 'Thanks for the follow');
      this.say(isShare ? 'Thanks for the share!' : 'Thanks for the follow!', 'cheer', 1600);
      this.log((isShare ? '🔗 ' : '⭐ ') + shortName(user.nickname, 16));
    }

    giftValue(e) {
      const count = Math.max(1, +e.count || 1);
      let unit = e.value != null ? +e.value : (e.diamondCount != null ? +e.diamondCount : 10);
      if (isNaN(unit)) unit = 10;
      return Math.max(1, Math.round(unit * count));
    }
    tierFromValue(v) { return v >= 1000 ? 4 : v >= 100 ? 3 : v >= 10 ? 2 : 1; }

    onGift(user, e) {
      this.stats.gifts++;
      const value = this.giftValue(e);
      const tier = clamp(+e.tier || this.tierFromValue(value), 1, 4);
      this.raiseUpgrade(tier);
      this.shower(value, tier);
      const p = this.pax.get(user.id);
      if (p) {
        p.coins += value;
        if (!p.premium) {
          const free = this.seatList.find((s) => s.cls === 'commander' && !s.pax);
          if (free && (this.phase === 'boarding' || this.phase === 'full')) {
            if (p.seatObj) p.seatObj.pax = null;
            free.pax = p; p.seatObj = free; p.seat = free.code;
          }
          p.premium = true;
          const w = this.walkers.find((x) => x.p === p);
          if (w) {
            w.el.classList.add('premium');
            const badge = w.el.querySelector('.w-badge');
            if (badge) badge.textContent = p.seat;
            if (!w.el.querySelector('.star')) w.el.appendChild(mk('div', 'star', '★'));
          }
        }
        if (this.phase === 'boarding' || this.phase === 'full') this.showCard(p, { upgrade: true });
        this.say(pick(['Commander seat!', 'VIP lane this way!', 'Welcome, commander!']), 'cheer', 1500);
        this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift'));
        return;
      }
      const q = this.pending.find((x) => x.user.id === user.id);
      if (q) {
        q.coins += value;
        if (!q.premium) { q.premium = true; this.pending.splice(this.pending.indexOf(q), 1); this.enqueue(q, true); }
        return;
      }
      this.enqueue({ user, premium: true, coins: value, gift: e.giftName, at: Date.now() }, true);
      this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift'));
    }

    raiseUpgrade(tier) {
      const next = Math.max(this.upg, tier);
      const changed = next !== this.upg;
      this.upg = next;
      if (this.phase === 'countdown' || this.phase === 'liftoff' || this.phase === 'travel') this.launchUpg = Math.max(this.launchUpg || 0, next);
      this.paintRocket();
      if (!changed) return;
      const info = UPGRADE[next];
      if (!info) return;
      const b = $('upBanner');
      b.textContent = info.label;
      b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
      this.say(info.say, 'cheer', 1500);
    }

    onLike(user, e) {
      const count = Math.max(1, +e.count || 1);
      this.stats.likes += count;
      this.fuel = clamp(this.fuel + clamp(count * 0.45, 1.5, 16), 0, 100);
      this.updateFuel();
      const now = performance.now();
      if (now - this.lastLikeAt < 120) return;
      this.lastLikeAt = now;
      const n = this.isLite ? 3 : clamp(Math.round(count / 6) + 3, 4, 12);
      const fx = $('fx');
      for (let i = 0; i < n; i++) {
        const s = mk('div', 'spark', pick(['✦', '✨', '★', '✧', '💫']));
        s.style.left = rand(620, 1000) + 'px';
        s.style.top = rand(400, 520) + 'px';
        s.style.animationDelay = (i * 40) + 'ms';
        fx.appendChild(s);
        setTimeout(() => s.remove(), 1400);
      }
    }

    shower(value, tier) {
      const n0 = clamp(Math.round(8 + value / 12 + tier * 4), 8, 42);
      const n = this.isLite ? Math.min(8, Math.ceil(n0 / 3)) : n0;
      const fx = $('fx');
      for (let i = 0; i < n; i++) {
        const p = mk('div', 'part', pick(PARTS));
        p.style.left = rand(-20, 1000) + 'px';
        p.style.animationDuration = rand(2.1, 3.4) + 's';
        p.style.animationDelay = rand(0, 0.8) + 's';
        p.style.setProperty('--dx', rand(-80, 80) + 'px');
        p.style.setProperty('--rot', rand(-240, 240) + 'deg');
        fx.appendChild(p);
        setTimeout(() => p.remove(), 4200);
      }
    }

    tick() {
      if (this.dead) return;
      let delay = 160;
      if (this.phase === 'boarding' && this.pending.length && this.boarded < this.capacity && performance.now() >= this.openAt) {
        const backlog = this.pending.length;
        this.boardNext();
        const base = this.pace * 180;
        delay = backlog > 12 ? base * 0.45 : backlog > 4 ? base * 0.7 : base;
      }
      this.tickT = setTimeout(() => this.tick(), delay);
    }

    boardNext() {
      if (this.phase !== 'boarding') return;
      const entry = this.pending.shift();
      if (!entry) return;
      if (this.pax.has(entry.user.id)) return;
      const seat = this.assignSeat(entry.premium);
      if (!seat) { this.pending.unshift(entry); return; }
      const p = {
        id: entry.user.id, user: entry.user, seatObj: seat, seat: seat.code,
        coins: entry.coins || 0, premium: !!entry.premium || seat.cls === 'commander', order: this.pax.size + 1
      };
      seat.pax = p;
      this.pax.set(p.id, p);
      this.showCard(p, {});
      this.spawnWalker(p);
      this.updateBoard();
      this.say(p.premium ? pick(['Commander seat!', 'VIP lane this way!', 'Welcome, commander!']) : pick(['Welcome aboard!', 'Suit up!', 'This way to the rocket!', 'Crew badge ready!']), p.premium ? 'cheer' : 'wave', 1100);
      this.log((p.premium ? '★ ' : '🧑‍🚀 ') + shortName(p.user.nickname, 14) + ' · ' + p.seat);
      if (this.boarded >= this.capacity) this.onFull();
    }

    assignSeat(premium) {
      const vip = this.seatList.find((s) => s.cls === 'commander' && !s.pax);
      if (premium && vip) return vip;
      const crew = this.seatList.filter((s) => s.cls === 'crew' && !s.pax);
      if (crew.length) return crew[Math.floor(Math.random() * crew.length)];
      return vip || null;
    }

    onFull(delay) {
      if (this.phase !== 'boarding') return;
      this.phase = 'full';
      this.updateBoard();
      this.say('Crew is set!', 'cheer', 1500);
      this.notify('full');
      this.later(() => this.startCountdown(), delay == null ? this.cfg.fullDelayMs : delay);
    }

    showCard(p, o) {
      const c = this.planet;
      const layer = $('cardLayer');
      layer.innerHTML = '';
      const premium = !!(p.premium || (p.seatObj && p.seatObj.cls === 'commander'));
      const card = mk('div', 'card' + (premium ? ' premium' : ''));
      const head = o.upgrade ? 'UPGRADED — COMMANDER' : (premium ? 'COMMANDER' : 'CREW BADGE');
      card.innerHTML = '<div class="c-head"><span>' + esc(head) + '</span><span>' + (premium ? '★' : '🧑‍🚀') + '</span></div>' +
        '<div class="c-body"><div class="c-av"></div><div class="c-main">' +
        '<small>ASTRONAUT</small><div class="c-name">' + esc(p.user.nickname) + '</div>' +
        '<small>DESTINATION</small><div class="c-dest">' + esc(c.name) + '</div>' +
        '<div class="c-meta">' + esc(c.flight) + ' · BAY ' + esc(c.bay) + '</div></div>' +
        '<div class="c-stub"><small>SEAT</small><div class="c-seat">' + esc(p.seat) + '</div><div class="stamp">BOARDED</div></div></div>';
      card.querySelector('.c-av').appendChild(avatarEl(p.user));
      layer.appendChild(card);
      clearTimeout(this.cardTimer);
      const dur = this.pending.length > 6 ? 700 : this.pending.length > 2 ? 1200 : 2400;
      this.cardTimer = setTimeout(() => { card.classList.add('out'); setTimeout(() => card.remove(), 240); }, dur);
    }

    laneX(lane, y) {
      const t = clamp((y - 1200) / 720, 0, 1);
      return lane === 'commander' ? 739 + t * 91 : 340 - t * 85;
    }
    laneHalf(lane, y) { const t = clamp((y - 1200) / 720, 0, 1); return lane === 'commander' ? 78 + t * 160 : 78 + t * 170; }

    spawnWalker(p) {
      const lane = p.seatObj.cls === 'commander' ? 'commander' : 'crew';
      const w = mk('div', 'walker' + (p.premium ? ' premium' : ''));
      w.innerHTML = '<div class="w-name">' + esc(shortName(p.user.nickname, 12)) + '</div><div class="w-body">' + StationArt.suit(!!p.premium) + '</div><div class="w-badge">' + esc(p.seat) + '</div>';
      const helm = mk('div', 'helmet');
      helm.appendChild(avatarEl(p.user, 'w-head'));
      w.appendChild(helm);
      if (p.premium) w.appendChild(mk('div', 'star', '★'));
      $('walkers').appendChild(w);
      const same = this.walkers.filter((w) => w.lane === lane).length;
      const y = 1455 + same * 96 + rand(0, 10);
      const obj = { el: w, p, lane, y, speed: rand(200, 250), state: 'walk', timer: 0 };
      obj.x = this.laneX(lane, y) + rand(-0.4, 0.4) * this.laneHalf(lane, y);
      this._seq = (this._seq || 0) + 1;
      obj.off = (this._seq % 2 ? 1 : -1) * rand(0.25, 0.42);
      this.walkers.push(obj);
      this.placeWalker(obj);
    }
    placeWalker(w) {
      const s = 0.62 + 0.55 * clamp((w.y - 1200) / 620, 0, 1);
      w.el.style.transform = 'translate(' + w.x + 'px,' + w.y + 'px) scale(' + s + ')';
      w.el.style.zIndex = String(5 + Math.round(clamp((w.y - 1100) / 700, 0, 1) * 2));
    }
    walkerSay(w, text) {
      w.el.querySelectorAll('.w-say').forEach((n) => n.remove());
      const s = mk('div', 'w-say', esc(text));
      w.el.appendChild(s);
      setTimeout(() => s.remove(), 1700);
    }
    updateWalkers(dt) {
      ['crew', 'commander'].forEach((lane) => {
        const list = this.walkers.filter((w) => w.lane === lane && !w.dead).sort((a, b) => a.y - b.y);
        let ahead = null;
        list.forEach((w) => {
          if (w.state === 'walk') {
            const goal = 1236;
            let ny = w.y - w.speed * dt;
            if (ahead) ny = Math.max(ny, ahead.y + 98);
            w.y = Math.max(ny, goal);
            const target = this.laneX(lane, w.y) + w.off * this.laneHalf(lane, w.y) * 0.8;
            w.x += (target - w.x) * Math.min(1, dt * 3);
            if (w.y <= goal + 0.6 && !ahead) { w.state = 'scan'; w.timer = 0; }
          } else if (w.state === 'scan') {
            w.timer += dt;
            if (w.timer > 0.12) { w.state = 'enter'; w.timer = 0; }
          } else if (w.state === 'enter') {
            w.timer += dt;
            w.el.style.opacity = String(Math.max(0, 1 - w.timer / 0.32));
            w.y -= 50 * dt;
            if (w.timer > 0.32) { w.el.remove(); w.dead = true; this.addDock(w.p); }
          }
          if (!w.dead) this.placeWalker(w);
          if (w.state !== 'enter') ahead = w;
        });
      });
      if (this.walkers.some((w) => w.dead)) this.walkers = this.walkers.filter((w) => !w.dead);
    }
    addDock(p) {
      if (this.docked.some((d) => d.id === p.id)) return;
      this.docked.push(p);
      const box = $('docked');
      box.innerHTML = '';
      this.docked.slice(0, 8).forEach((crew) => {
        const av = avatarEl(crew.user);
        if (crew.premium) av.classList.add('vip');
        box.appendChild(av);
      });
      if (this.docked.length > 8) box.appendChild(mk('div', 'more', '+' + (this.docked.length - 8)));
    }

    update(dt) {
      this.updateWalkers(dt);
      const dbg = $('debug');
      if (dbg && $('stage').classList.contains('debug')) {
        dbg.textContent = 'phase ' + this.phase + '  crew ' + this.boarded + '/' + this.capacity +
          '\nupg ' + this.upg + '  fuel ' + Math.round(this.fuel) + '  pending ' + this.pending.length;
      }
    }

    say(text, pose, ms) {
      const b = $('bubble');
      if (!b) return;
      b.textContent = text;
      b.classList.add('show');
      clearTimeout(this.sayTimer);
      this.sayTimer = setTimeout(() => b.classList.remove('show'), ms || 1300);
      const a = $('director');
      if (a) a.className = 'pose-' + (pose || 'idle');
      clearTimeout(this.poseTimer);
      this.poseTimer = setTimeout(() => { if (a) a.className = 'pose-idle'; }, Math.min(ms || 1300, 1500));
    }
    addPill(user, text) {
      const box = $('pills');
      while (box.children.length >= 2) box.firstChild.remove();
      const p = mk('div', 'pill');
      p.appendChild(avatarEl(user));
      p.appendChild(mk('b', '', esc(shortName(user.nickname, 16))));
      p.appendChild(mk('span', '', esc(text)));
      box.appendChild(p);
      setTimeout(() => { p.classList.add('out'); setTimeout(() => p.remove(), 280); }, 2400);
    }
    log(txt) { const el = $('ppLast'); if (el) el.textContent = txt; }

    startCountdown() {
      if (this.phase !== 'full') return;
      this.phase = 'countdown';
      this.launchUpg = this.upg;
      this.launchFuel = this.fuel;
      $('cardLayer').innerHTML = '';
      this.updateBoard();
      const cd = $('countdown');
      cd.innerHTML = '';
      cd.classList.add('on');
      const wrap = mk('div', 'cd-wrap');
      const num = mk('div', 'cd-num', '3');
      const sub = mk('div', 'cd-sub', 'DESTINATION  ' + this.planet.name);
      wrap.appendChild(num); wrap.appendChild(sub); cd.appendChild(wrap);
      const steps = ['3', '2', '1', 'LIFTOFF'];
      steps.forEach((s, i) => this.later(() => {
        num.textContent = s;
        num.classList.toggle('word', s.length > 2);
        if (s === '1') { const pad = this.root.querySelector('#padRocket'); if (pad) pad.classList.add('ignite'); }
      }, i * 800));
      this.later(() => this.startLiftoff(), this.cfg.countdownMs);
    }

    startLiftoff() {
      if (this.dead || this.phase === 'liftoff') return;
      this.phase = 'liftoff';
      this.walkers.forEach((w) => w.el.remove());
      this.walkers = [];
      $('cardLayer').innerHTML = '';
      $('countdown').classList.remove('on');
      const c = this.planet;
      const fl = $('liftoff');
      fl.innerHTML = '';
      fl.classList.toggle('hot', this.launchFuel >= 75);
      fl.classList.add('on');
      const starN = this.isLite ? 12 : 28;
      for (let i = 0; i < starN; i++) {
        const s = mk('i', 'star');
        const z = (i % 3) + 2;
        s.style.cssText = 'left:' + rand(20, 1040) + 'px;top:' + rand(40, 1700) + 'px;width:' + z + 'px;height:' + z + 'px;position:absolute;background:#fff;border-radius:50%';
        fl.appendChild(s);
      }
      fl.appendChild(mk('div', 'lift-title', 'LIFTOFF!'));
      fl.appendChild(mk('div', 'lift-sub', esc(c.flight) + '  ·  ' + this.boarded + ' astronauts  ·  ' + esc(c.name)));
      fl.appendChild(mk('div', 'fly-rocket', this.rocketSvg()));
      this.updateBoard();
      this.notify('liftoff');
      this.later(() => this.startTravel(), this.cfg.liftoffMs);
    }

    startTravel() {
      if (this.dead) return;
      this.phase = 'travel';
      const c = this.planet;
      const fl = $('travel');
      fl.innerHTML = '';
      fl.classList.add('on');
      const streaks = this.isLite ? 10 : 22;
      for (let i = 0; i < streaks; i++) {
        const s = mk('div', 'streak');
        s.style.cssText = 'top:' + rand(80, 1700) + 'px;left:' + rand(0, 900) + 'px;width:' + rand(80, 280) + 'px;animation-duration:' + rand(0.6, 1.5) + 's;animation-delay:' + (-rand(0, 1.2)) + 's;opacity:' + rand(0.45, 1);
        fl.appendChild(s);
      }
      fl.appendChild(mk('div', 'fl-info', '<div class="t1">EN ROUTE TO ' + esc(c.name) + '</div><div class="t2">' + esc(c.flight) + ' · ' + this.boarded + ' crew · fuel ' + Math.round(this.launchFuel) + '%</div>'));
      fl.appendChild(mk('div', 'fly-rocket', this.rocketSvg()));
      fl.appendChild(mk('div', 'dest-planet', '<svg viewBox="-180 -140 360 280">' + StationArt.planetGroup(c.id, 'tr') + '</svg>'));
      fl.appendChild(mk('div', 'fl-route', '<span class="code">STN</span><div class="line"><i>🚀</i></div><span class="code">' + esc(c.name) + '</span>'));
      $('liftoff').classList.remove('on');
      this.updateBoard();
      this.later(() => this.startArrival(), this.cfg.travelMs);
    }

    startArrival() {
      if (this.dead) return;
      this.phase = 'arrived';
      this.done = this.missionNo;
      const c = this.planet;
      const next = StationArt.PLANETS[(this.planetIdx + 1) % StationArt.PLANETS.length];
      const ar = $('arrival');
      ar.innerHTML = '';
      ar.classList.add('on');
      const bg = mk('div', 'arr-bg', StationArt.surface(c));
      ar.appendChild(bg);
      const top = Array.from(this.pax.values()).sort((a, b) => b.coins - a.coins || a.order - b.order).slice(0, 3);
      const medals = ['🥇', '🥈', '🥉'];
      const card = mk('div', 'arr-card');
      card.style.setProperty('--accent', c.accent);
      card.innerHTML = '<div class="arr-head"><span>🚀</span>MISSION COMPLETE<span>🌟</span></div>' +
        '<div class="arr-city"><small>WELCOME TO</small><div class="nm">' + esc(c.name) + '</div><div class="arr-stamp">MISSION<br>DONE</div></div>' +
        '<div class="arr-info"><div><small>MISSION</small><b>MS-' + String(this.missionNo).padStart(2, '0') + '</b></div>' +
        '<div><small>CREW</small><b>' + this.boarded + '</b></div>' +
        '<div><small>BAY</small><b>' + esc(c.bay) + '</b></div>' +
        '<div><small>FLIGHT</small><b>' + esc(c.flight) + '</b></div></div>' +
        '<div class="arr-top"><h3>TOP CREW</h3><div class="rows"></div></div>' +
        '<div class="arr-next">NEXT MISSION <b>' + esc(next.name) + '</b> ' + esc(next.flight) + '</div>';
      const rows = card.querySelector('.rows');
      if (!top.length) rows.appendChild(mk('div', 'arr-row r1', '<div class="nm2">No crew this mission</div>'));
      top.forEach((p, i) => {
        const r = mk('div', 'arr-row r' + (i + 1));
        r.style.animationDelay = (0.35 + i * 0.28) + 's';
        r.appendChild(mk('div', 'medal', medals[i]));
        r.appendChild(avatarEl(p.user));
        const line = p.coins > 0 ? (p.coins + ' coins') : 'Crew member';
        r.appendChild(mk('div', 'nm2', esc(shortName(p.user.nickname, 16)) + '<small>' + esc(line) + (p.premium ? ' · Commander' : '') + '</small>'));
        r.appendChild(mk('div', 'seat', esc(p.seat)));
        rows.appendChild(r);
      });
      ar.appendChild(card);
      const cols = ['#ff5a7a', '#ffe14a', '#3ec6ff', '#7dffa0', '#c9a6ff', '#ff9a4d'];
      const confN = this.isLite ? 14 : 40;
      for (let i = 0; i < confN; i++) {
        const cf = mk('div', 'confetti');
        cf.style.left = rand(0, 1060) + 'px';
        cf.style.background = pick(cols);
        cf.style.animationDuration = rand(2.4, 4.4) + 's';
        cf.style.animationDelay = rand(0, 1.6) + 's';
        cf.style.setProperty('--dx', rand(-140, 140) + 'px');
        cf.style.setProperty('--rot', rand(-500, 500) + 'deg');
        ar.appendChild(cf);
      }
      $('travel').classList.remove('on');
      $('doneText').textContent = 'Missions complete ' + this.done;
      this.updateBoard();
      this.say('Welcome to ' + c.name.charAt(0) + c.name.slice(1).toLowerCase() + '!', 'cheer', 2200);
      this.notify('arrive');
      this.later(() => this.nextMission(), this.cfg.arrivalMs);
    }

    nextMission() {
      this.missionNo++;
      this.startFlight(this.planetIdx + 1, false);
    }
  }

  global.StationGame = Game;
})(window);
