/* World Train Tour — comment/join boards standard, gift boards First Class.
   Public: new TrainGame({root, seats, lite, admitEvery, onNotice})
           game.handleEvent({type, user:{id,nickname,avatarUrl}, ...}) */
(function (global) {
  'use strict';

  const Art = global.TrainArt;
  const CFG = { seats: 30, cabinMs: 7000, travelMs: 6800, arrivalMs: 10000, fullDelayMs: 2000, maxPending: 60 };
  const LINES = {
    greet: ['Welcome aboard!', 'Tickets, please!', 'Mind the gap!', 'All aboard!', 'Right this way!', 'Have a lovely trip!'],
    vip: ['First Class, this way!', 'Welcome to First Class!', 'A window seat for you!', 'The lounge car is yours!']
  };

  let mountRoot = document;
  const $ = (id) => mountRoot.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function mk(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shortName(n, max) { n = String(n || 'Guest'); return n.length > max ? n.slice(0, max - 1) + '…' : n; }

  function avatarEl(user, extraCls) {
    const h = hash(String(user.id) + user.nickname);
    const hue = h % 360;
    const d = mk('div', 'avatar ' + (extraCls || ''));
    const initial = (Array.from(String(user.nickname || '?').replace(/^[^\p{L}\p{N}]+/u, ''))[0] || '?').toUpperCase();
    const fallback = () => {
      d.innerHTML = '';
      d.classList.add('ini');
      d.style.background = `linear-gradient(135deg, hsl(${hue} 78% 58%), hsl(${(hue + 36) % 360} 70% 42%))`;
      d.textContent = initial;
    };
    if (user.avatarUrl) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.alt = '';
      img.onerror = fallback;
      img.src = user.avatarUrl;
      d.appendChild(img);
      d.style.background = '#d5e4f2';
    } else fallback();
    return d;
  }

  function normUser(u) {
    u = u || {};
    const nickname = u.nickname || u.uniqueId || u.name || ('Guest' + Math.floor(rand(100, 999)));
    return { id: String(u.id != null ? u.id : (u.userId != null ? u.userId : nickname)), nickname: String(nickname), avatarUrl: u.avatarUrl || u.profilePictureUrl || '' };
  }

  class Game {
    constructor(opts) {
      opts = opts || {};
      this.root = opts.root || document;
      mountRoot = this.root;
      this.onNotice = opts.onNotice || null;
      this.cfg = Object.assign({}, CFG);
      this.cfg.seats = clamp(+opts.seats || CFG.seats, 5, 50);
      this.pace = clamp(+opts.admitEvery || 4, 1, 15);
      this.isLite = !!opts.lite;
      this.dead = false;
      this.cityIdx = 0;
      this.tripsToday = 1;
      this.tripsDone = 0;
      this.phase = 'boarding';
      this.pending = [];
      this.walkers = [];
      this.pax = new Map();
      this.seatList = [];
      this.timers = [];
      this.stats = { comments: 0, follows: 0, gifts: 0, likes: 0 };
      this.lastLikeAt = 0;
      this.sayTimer = null;
      this.poseTimer = null;
      this.cardTimer = null;
      this.bannerTimer = null;
      this.buildStatic();
      if (this.isLite) $('stage').classList.add('lite');
      this.startRound(0, true);
      this.lastT = performance.now();
      const loop = (t) => {
        if (this.dead) return;
        this.update(Math.min(0.05, (t - this.lastT) / 1000));
        this.lastT = t;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      this.tick();
    }

    get city() { return Art.CITIES[this.cityIdx % Art.CITIES.length]; }
    get boarded() { return this.pax.size; }
    get capacity() { return this.cfg.seats; }
    get firstCount() { return Math.min(12, Math.max(2, Math.round(this.cfg.seats * 0.28))); }

    notify(kind) {
      if (!this.onNotice) return;
      try { this.onNotice(kind, { city: this.city.speak, train: this.city.train, boarded: this.boarded, phase: this.phase }); } catch (e) {}
    }

    applySettings(s) {
      if (!s) return;
      if (s.lite != null) { this.isLite = !!s.lite; $('stage').classList.toggle('lite', this.isLite); }
      if (s.admitEvery) this.pace = clamp(+s.admitEvery || 4, 1, 15);
      if (s.seats) {
        const seats = clamp(+s.seats || this.cfg.seats, 5, 50);
        if (seats !== this.cfg.seats && this.phase === 'boarding') {
          this.cfg.seats = seats;
          this.startRound(this.cityIdx, false);
        } else this.cfg.seats = seats;
      }
    }

    launch() {
      if (this.phase !== 'boarding') return;
      let guard = 0;
      while (this.pending.length && this.boarded < this.capacity && guard++ < 80) this.boardNext();
      if (this.phase !== 'boarding') return;
      if (this.boarded > 0) this.onFull(3200);
      else this.say('Waiting for passengers…', 'wave', 1600);
    }

    stop() {
      this.dead = true;
      clearTimeout(this.tickT);
      this.clearTimers();
      clearTimeout(this.sayTimer);
      clearTimeout(this.poseTimer);
      clearTimeout(this.cardTimer);
      clearTimeout(this.bannerTimer);
    }

    buildStatic() {
      $('agent').innerHTML = Art.conductor;
      $('lanes').innerHTML = Art.lanes;
      const decor = $('decor');
      const add = (html, css) => { const d = mk('div', 'it', html); Object.assign(d.style, css); decor.appendChild(d); };
      add(Art.plant, { left: '28px', top: '1088px', width: '92px' });
      add(Art.bench, { left: '24px', top: '1280px', width: '200px' });
      add(Art.plant, { left: '960px', top: '1070px', width: '96px' });
      add(Art.suitcase, { left: '500px', top: '1560px', width: '78px' });
      add(Art.suitcase, { left: '560px', top: '1580px', width: '64px' });
      const city = $('bCity');
      for (let i = 0; i < 9; i++) city.appendChild(mk('div', 'b-cell empty'));
    }

    startRound(idx, first) {
      this.clearTimers();
      this.cityIdx = ((idx % Art.CITIES.length) + Art.CITIES.length) % Art.CITIES.length;
      const c = this.city;
      this.phase = 'boarding';
      $('stage').dataset.phase = 'boarding';
      this.openAt = performance.now() + (first ? 700 : 900);
      const fc = this.firstCount;
      const std = this.cfg.seats - fc;
      this.seatList = [];
      for (let i = 0; i < fc; i++) this.seatList.push({ code: (Math.floor(i / 2) + 1) + 'AB'[i % 2], cls: 'first', pax: null });
      const L = 'ABCD';
      for (let i = 0; i < std; i++) this.seatList.push({ code: (10 + Math.floor(i / 4)) + L[i % 4], cls: 'standard', pax: null });
      this.pax = new Map();
      this.walkers.forEach((w) => w.el.remove());
      this.walkers = [];
      ['cabin', 'travel', 'arrival'].forEach((id) => { $(id).classList.remove('on'); $(id).innerHTML = ''; });
      $('cardLayer').innerHTML = '';
      $('shower').innerHTML = '';
      $('steam').innerHTML = '';
      $('followBanner').className = '';
      $('followBanner').innerHTML = '';
      const sc = $('scene');
      sc.innerHTML = `<div class="layer">${Art.scene(c)}</div><div class="parked">${Art.train()}<i class="loco-steam"><i></i></i></div><div class="frame">${Art.windowFrame}</div>`;
      sc.classList.remove('swap'); void sc.offsetWidth; sc.classList.add('swap');
      $('stage').style.setProperty('--accent', c.accent);
      this.setCity(c.name, !first);
      $('bTrainNo').textContent = c.train;
      $('bPlatform').textContent = c.platform;
      $('doorLabel').textContent = 'PLATFORM ' + c.platform;
      $('tripsToday').textContent = String(this.tripsToday);
      $('roundText').textContent = 'Trips completed ' + this.tripsDone;
      $('lastLine').textContent = 'Waiting for passengers…';
      this.updateBoard();
      const nb = $('nowBoarding');
      nb.innerHTML = '';
      const b = mk('div', 'nb', `NOW BOARDING<small>${esc(c.train)} · ${esc(c.name)} · Platform ${esc(c.platform)}</small>`);
      nb.appendChild(b);
      setTimeout(() => b.remove(), 2600);
      this.say(first ? 'Welcome aboard!' : 'All aboard for ' + c.speak + '!', 'wave', 1600);
    }

    setCity(name, animate) {
      const cells = $('bCity').children;
      for (let i = 0; i < cells.length; i++) {
        const ch = name[i];
        const cell = cells[i];
        cell.className = 'b-cell' + (ch === undefined ? ' empty' : ch === ' ' ? ' sp' : '');
        cell.textContent = ch && ch !== ' ' ? ch : '';
        if (animate && ch && ch !== ' ') { cell.style.animationDelay = (i * 50) + 'ms'; cell.classList.add('flip'); }
      }
    }

    updateBoard() {
      const n = this.boarded, cap = this.capacity, left = cap - n;
      $('bCount').textContent = n + ' / ' + cap;
      const pct = cap ? (n / cap) * 100 : 0;
      $('bFill').style.width = pct + '%';
      $('bTrain').style.left = pct + '%';
      let cls = '', txt = 'NOW BOARDING';
      if (this.phase === 'cabin' || this.phase === 'travel') { cls = 'departed'; txt = 'DEPARTED'; }
      else if (this.phase === 'arrived') { cls = 'arrived'; txt = 'ARRIVED'; }
      else if (this.phase === 'full') { cls = 'left'; txt = 'ALL ABOARD'; }
      else if (left > 0 && left <= Math.max(2, Math.round(cap * 0.15))) { cls = 'final'; txt = left + ' SEAT' + (left > 1 ? 'S' : '') + ' LEFT'; }
      const st = $('bStatus');
      st.className = 'b-status ' + cls;
      st.querySelector('em').textContent = txt;
      $('stage').dataset.phase = this.phase;
      $('stage').dataset.city = this.city.name;
      $('stage').dataset.boarded = String(n);
      $('stage').dataset.seats = String(cap);
    }

    clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
    later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; }

    handleEvent(e) {
      if (!e || !e.type) return;
      const user = normUser(e.user);
      switch (e.type) {
        case 'comment': case 'chat': return this.onComment(user, e);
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
        if (w) this.walkerSay(w, e.comment ? shortName(e.comment, 22) : pick(['👋', 'All aboard!', '🚂']));
        return;
      }
      if (this.pending.some((q) => q.user.id === user.id)) return;
      this.enqueue({ user, premium: false, coins: 0, at: Date.now() }, false);
    }

    onFollow(user, isShare) {
      this.stats.follows++;
      const text = isShare ? 'Thanks for sharing!' : 'Thanks for the follow';
      this.showBanner(user, text);
      this.say(text, 'cheer', 1500);
      this.log((isShare ? '🔗 ' : '⭐ ') + shortName(user.nickname, 16));
    }

    giftValue(e) {
      const count = Math.max(1, +e.count || 1);
      let unit = e.value != null ? +e.value : 10;
      if (isNaN(unit)) unit = 10;
      return Math.max(1, Math.round(unit * (e.value != null ? 1 : count)));
    }

    onGift(user, e) {
      this.stats.gifts++;
      const value = this.giftValue(e);
      const tier = e.tier || (value >= 1000 ? 4 : value >= 100 ? 3 : value >= 10 ? 2 : 1);
      this.shower(value, tier);
      const p = this.pax.get(user.id);
      if (p && (this.phase === 'boarding' || this.phase === 'full')) {
        p.coins += value;
        if (p.seatObj.cls !== 'first') {
          const free = this.seatList.find((s) => s.cls === 'first' && !s.pax);
          if (free) { p.seatObj.pax = null; free.pax = p; p.seatObj = free; p.seat = free.code; }
        }
        p.premium = true;
        this.showCard(p, { upgrade: p.seatObj.cls === 'first' });
        this.say(p.seatObj.cls === 'first' ? pick(LINES.vip) : 'First Class is full — enjoy the ride!', 'cheer', 1600);
        const w = this.walkers.find((x) => x.p === p);
        if (w) w.el.classList.add('premium');
        this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift'));
        return;
      }
      if (p) { p.coins += value; return; }
      const q = this.pending.find((x) => x.user.id === user.id);
      if (q) {
        q.coins += value;
        if (!q.premium) { q.premium = true; this.pending.splice(this.pending.indexOf(q), 1); this.enqueue(q, true); }
        return;
      }
      this.enqueue({ user, premium: true, coins: value, gift: e.giftName, at: Date.now() }, true);
      this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift'));
    }

    onLike(user, e) {
      const count = Math.max(1, +e.count || 1);
      this.stats.likes += count;
      const now = performance.now();
      if (now - this.lastLikeAt < 160) return;
      this.lastLikeAt = now;
      const n = clamp(Math.round(count / 8) + 2, 2, this.isLite ? 4 : 8);
      const box = $('steam');
      for (let i = 0; i < n; i++) {
        const puff = mk('div', 'puff');
        puff.style.left = rand(160, 900) + 'px';
        puff.style.setProperty('--dx', rand(-40, 80) + 'px');
        puff.style.animationDelay = (i * 70) + 'ms';
        box.appendChild(puff);
        setTimeout(() => puff.remove(), 2000);
      }
      const cheers = this.isLite ? 1 : Math.min(3, 1 + Math.floor(count / 20));
      for (let i = 0; i < cheers; i++) {
        const c = mk('div', 'cheer', pick(['🎉', '✨', '👏', '💛']));
        c.style.left = rand(200, 860) + 'px';
        c.style.setProperty('--dx', rand(-30, 70) + 'px');
        c.style.animationDelay = (i * 90) + 'ms';
        box.appendChild(c);
        setTimeout(() => c.remove(), 2000);
      }
    }

    tick() {
      if (this.dead) return;
      let delay = 160;
      if (this.phase === 'boarding' && this.pending.length && performance.now() >= this.openAt) {
        const backlog = this.pending.length;
        this.boardNext();
        const base = this.pace * 170;
        delay = backlog > 8 ? base * 0.45 : backlog > 3 ? base * 0.7 : base;
      }
      this.tickT = setTimeout(() => this.tick(), delay);
    }

    boardNext() {
      const entry = this.pending.shift();
      if (!entry || this.pax.has(entry.user.id)) return;
      const seat = this.assignSeat(entry.premium);
      if (!seat) return;
      const p = { id: entry.user.id, user: entry.user, seatObj: seat, seat: seat.code, coins: entry.coins || 0, premium: !!entry.premium && seat.cls === 'first', order: this.pax.size + 1 };
      if (entry.premium) p.premium = true;
      seat.pax = p;
      this.pax.set(p.id, p);
      this.showCard(p, {});
      this.spawnWalker(p);
      this.updateBoard();
      this.say(seat.cls === 'first' ? pick(LINES.vip) : pick(LINES.greet), seat.cls === 'first' ? 'cheer' : 'wave', 1100);
      this.log('🎫 ' + shortName(p.user.nickname, 14) + ' · ' + p.seat);
      this.notify('board');
      if (this.boarded >= this.capacity) this.onFull();
    }

    assignSeat(premium) {
      const freeFirst = this.seatList.find((s) => s.cls === 'first' && !s.pax);
      if (premium && freeFirst) return freeFirst;
      const std = this.seatList.filter((s) => s.cls === 'standard' && !s.pax);
      if (std.length) return pick(std);
      return freeFirst || null;
    }

    onFull(delay) {
      if (this.phase !== 'boarding') return;
      this.phase = 'full';
      this.updateBoard();
      this.say('Doors closing!', 'cheer', 1600);
      this.notify('full');
      this.later(() => this.startCabin(), delay || this.cfg.fullDelayMs);
    }

    showCard(p, o) {
      const c = this.city;
      const layer = $('cardLayer');
      layer.innerHTML = '';
      const first = p.seatObj && p.seatObj.cls === 'first';
      const card = mk('div', 'card' + (first ? ' premium' : ''));
      const title = o.upgrade ? 'UPGRADED — FIRST CLASS' : first ? 'FIRST CLASS' : 'STANDARD TICKET';
      card.innerHTML = `
        <div class="c-head"><span>${title}</span><span>🚂</span></div>
        <div class="c-body">
          <div class="c-av"></div>
          <div class="c-main">
            <small>PASSENGER</small><div class="c-name">${esc(p.user.nickname)}</div>
            <small>NEXT CITY</small><div class="c-dest">${esc(c.name)}</div>
            <div class="c-flt">Train ${esc(c.train)} · Platform ${esc(c.platform)}</div>
          </div>
          <div class="c-stub"><small>SEAT</small><div class="c-seat">${esc(p.seat)}</div><div class="stamp"><span>BOARDED</span></div></div>
        </div>`;
      card.querySelector('.c-av').appendChild(avatarEl(p.user));
      layer.appendChild(card);
      clearTimeout(this.cardTimer);
      const dur = this.pending.length > 6 ? 900 : this.pending.length > 2 ? 1400 : 2600;
      this.cardTimer = setTimeout(() => { card.classList.add('out'); setTimeout(() => card.remove(), 280); }, dur);
    }

    laneX(lane, y) {
      const t = clamp((y - 1200) / 720, 0, 1);
      return lane === 'first' ? 739 + t * 91 : 340 - t * 85;
    }
    laneHalf(lane, y) { const t = clamp((y - 1200) / 720, 0, 1); return 78 + t * (lane === 'first' ? 160 : 170); }

    spawnWalker(p) {
      const lane = p.seatObj.cls === 'first' ? 'first' : 'standard';
      const w = mk('div', 'walker' + (lane === 'first' ? ' premium' : ''));
      const h = hash(p.id);
      const shirt = `hsl(${h % 360} 72% 52%)`;
      const pants = pick(['#243044', '#3a4a7a', '#5a3a3a', '#2f5a52', '#4a3a68']);
      w.innerHTML = `<div class="w-name">${esc(shortName(p.user.nickname, 12))}</div><div class="w-body">${Art.body(shirt, pants, lane === 'first')}</div>`;
      w.appendChild(avatarEl(p.user, 'w-head'));
      if (lane === 'first') w.appendChild(mk('div', 'crown', '👑'));
      $('walkers').appendChild(w);
      const y = 1760 + rand(0, 40);
      const obj = { el: w, p, lane, y, x: this.laneX(lane, y), speed: rand(200, 250), state: 'walk', timer: 0 };
      obj.off = ((this._seq = (this._seq || 0) + 1) % 2 ? 1 : -1) * rand(0.25, 0.42);
      this.walkers.push(obj);
      this.placeWalker(obj);
    }

    placeWalker(w) {
      const s = 0.55 + 0.55 * clamp((w.y - 1180) / 560, 0, 1);
      w.el.style.transform = `translate(${w.x}px, ${w.y}px) scale(${s})`;
      w.el.style.zIndex = String(Math.round(w.y));
    }

    walkerSay(w, text) {
      w.el.querySelectorAll('.w-say').forEach((n) => n.remove());
      const s = mk('div', 'w-say', esc(text));
      w.el.appendChild(s);
      setTimeout(() => s.remove(), 1600);
    }

    updateWalkers(dt) {
      ['standard', 'first'].forEach((lane) => {
        const list = this.walkers.filter((w) => w.lane === lane).sort((a, b) => a.y - b.y);
        let ahead = null;
        list.forEach((w) => {
          if (w.state === 'walk') {
            const goalY = 1210;
            let ny = w.y - w.speed * dt;
            const scale = 0.55 + 0.55 * clamp((w.y - 1180) / 560, 0, 1);
            if (ahead) ny = Math.max(ny, ahead.y + 78 * scale);
            w.y = Math.max(ny, goalY);
            const targetX = this.laneX(lane, w.y) + w.off * this.laneHalf(lane, w.y) * 0.8;
            w.x += (targetX - w.x) * Math.min(1, dt * 3);
            if (w.y <= goalY + 0.5 && !ahead) { w.state = 'scan'; w.timer = 0; }
          } else if (w.state === 'scan') {
            w.timer += dt;
            if (w.timer > 0.12) { w.state = 'enter'; w.timer = 0; }
          } else if (w.state === 'enter') {
            w.timer += dt;
            w.el.style.opacity = String(Math.max(0, 1 - w.timer / 0.35));
            w.y -= 50 * dt;
            if (w.timer > 0.35) { w.el.remove(); w.dead = true; }
          }
          this.placeWalker(w);
          if (w.state !== 'enter') ahead = w;
        });
      });
      if (this.walkers.some((w) => w.dead)) this.walkers = this.walkers.filter((w) => !w.dead);
    }

    update(dt) {
      this.updateWalkers(dt);
      const dbg = $('debug');
      if (dbg && $('stage').classList.contains('debug')) {
        dbg.textContent = `phase ${this.phase}  ${this.boarded}/${this.capacity} ${this.city.name}\npending ${this.pending.length} walkers ${this.walkers.length}`;
      }
    }

    say(text, pose, ms) {
      const b = $('bubble');
      b.textContent = text;
      b.classList.add('show');
      clearTimeout(this.sayTimer);
      this.sayTimer = setTimeout(() => b.classList.remove('show'), ms || 1300);
      const a = $('agent');
      a.className = 'pose-' + (pose || 'idle');
      clearTimeout(this.poseTimer);
      this.poseTimer = setTimeout(() => { a.className = 'pose-idle'; }, Math.min(ms || 1300, 1400));
    }

    showBanner(user, text) {
      const box = $('followBanner');
      box.innerHTML = '';
      box.classList.remove('show');
      const row = mk('div', 'fb');
      row.appendChild(avatarEl(user));
      row.appendChild(mk('div', 'fb-txt', `<b>${esc(shortName(user.nickname, 18))}</b><span>${esc(text)}</span>`));
      box.appendChild(row);
      void box.offsetWidth;
      box.classList.add('show');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => box.classList.remove('show'), 2800);
    }

    log(txt) { const el = $('lastLine'); if (el) el.textContent = txt; }

    shower(value, tier) {
      const n0 = clamp(tier >= 4 ? 42 : tier >= 3 ? 26 : tier >= 2 ? 14 : 8, 6, 48);
      const n = this.isLite ? Math.min(8, Math.ceil(n0 / 3)) : n0;
      const sh = $('shower');
      for (let i = 0; i < n; i++) {
        const pc = mk('div', 'gt', '<b>1ST</b><span>CLASS</span>');
        pc.style.left = rand(-20, 960) + 'px';
        const dur = rand(1.8, 3.1);
        pc.style.animationDuration = dur + 's';
        pc.style.animationDelay = rand(0, 0.8) + 's';
        pc.style.setProperty('--dx', rand(-140, 140) + 'px');
        pc.style.setProperty('--rot', rand(-240, 240) + 'deg');
        sh.appendChild(pc);
        setTimeout(() => pc.remove(), (dur + 1) * 1000);
      }
      if (tier >= 3) {
        const b = $('showerBanner');
        b.classList.remove('go');
        void b.offsetWidth;
        b.classList.add('go');
        setTimeout(() => b.classList.remove('go'), 2700);
      }
    }

    startCabin() {
      this.phase = 'cabin';
      this.walkers.forEach((w) => w.el.remove());
      this.walkers = [];
      $('cardLayer').innerHTML = '';
      const fc = this.seatList.filter((s) => s.cls === 'first');
      const vips = fc.map((s) => s.pax).filter(Boolean).sort((a, b) => b.coins - a.coins || a.order - b.order);
      fc.forEach((s, i) => { s.pax = vips[i] || null; if (s.pax) { s.pax.seatObj = s; s.pax.seat = s.code; } });
      this.updateBoard();
      const cab = $('cabin');
      cab.innerHTML = '';
      cab.classList.add('on');
      const c = this.city;
      cab.appendChild(mk('div', 'cab-foot', Art.landmark(c)));
      const std = this.seatList.filter((s) => s.cls === 'standard');
      const fcRows = Math.max(1, Math.ceil(fc.length / 2));
      const stRows = Math.max(1, Math.ceil(std.length / 4));
      const rows = fcRows + stRows;
      const pitch = Math.max(44, Math.min(148, (980 / rows) - 6));
      const fcH = Math.min(170, Math.round(pitch * 1.12));
      const stH = pitch;
      const locoH = 96;
      const fcCarH = 42 + fcRows * (fcH + 10) + 8;
      const stCarH = 42 + stRows * (stH + 10) + 8;
      const block = 118 + locoH + fcCarH + stCarH + 48;
      let y = Math.max(16, Math.round((1340 - block) / 2));
      const banner = mk('div', 'cab-banner', `<b>ALL ABOARD · ${esc(c.train)}</b><span>Doors closing — next stop ${esc(c.name)}</span>`);
      banner.style.top = y + 'px';
      cab.appendChild(banner);
      const loco = mk('div', 'car loco', '<i>🚂</i><span>WORLD EXPRESS</span>');
      loco.style.top = (y + 118) + 'px';
      loco.style.height = locoH + 'px';
      cab.appendChild(loco);
      const fcTop = y + 118 + locoH + 16;
      const fcCar = mk('div', 'car first');
      fcCar.style.top = fcTop + 'px';
      fcCar.style.height = (36 + fcRows * (fcH + 10) + 8) + 'px';
      fcCar.innerHTML = '<div class="car-label">FIRST CLASS</div><div class="windows"></div>';
      const fcGrid = fcCar.querySelector('.windows');
      fc.forEach((s) => {
        const win = mk('div', 'cab-window');
        win.style.height = fcH + 'px';
        if (s.pax) win.appendChild(avatarEl(s.pax.user));
        fcGrid.appendChild(win);
      });
      cab.appendChild(fcCar);
      const stTop = fcTop + parseFloat(fcCar.style.height) + 16;
      const stCar = mk('div', 'car std');
      stCar.style.top = stTop + 'px';
      stCar.innerHTML = '<div class="car-label">STANDARD</div><div class="windows"></div>';
      const stGrid = stCar.querySelector('.windows');
      std.forEach((s) => {
        const win = mk('div', 'cab-window');
        win.style.height = stH + 'px';
        if (s.pax) win.appendChild(avatarEl(s.pax.user));
        stGrid.appendChild(win);
      });
      cab.appendChild(stCar);
      const seats = [...cab.querySelectorAll('.cab-window')].filter((el) => el.querySelector('.avatar'));
      seats.forEach((el, i) => this.later(() => el.classList.add('filled'), 280 + i * 40));
      this.later(() => this.startTravel(), this.cfg.cabinMs);
    }

    startTravel() {
      this.phase = 'travel';
      const c = this.city;
      const fl = $('travel');
      fl.innerHTML = '';
      fl.classList.add('on');
      const sky = mk('div', 'travel-sky');
      sky.style.background = `linear-gradient(${c.sky[0]}, ${c.sky[1]})`;
      fl.appendChild(sky);
      fl.appendChild(mk('div', 'hills'));
      const land = mk('div', 'landmark', Art.landmark(c));
      fl.appendChild(land);
      fl.appendChild(mk('div', 'tracks'));
      fl.appendChild(mk('div', 'train-go', Art.train()));
      fl.appendChild(mk('div', 'fl-info', `<div class="t1">NOW TRAVELLING TO ${esc(c.name)}</div><div class="t2">${esc(c.train)} · ${this.boarded} passengers · scenic route</div>`));
      const next = Art.CITIES[(this.cityIdx + 1) % Art.CITIES.length];
      fl.appendChild(mk('div', 'fl-route', `<span class="code">STN</span><div class="line"><i>🚂</i></div><span class="code">${esc(c.code)}</span>`));
      $('cabin').classList.remove('on');
      this.updateBoard();
      this.notify('depart');
      this._nextName = next.name;
      this.later(() => this.startArrival(), this.cfg.travelMs);
    }

    startArrival() {
      this.phase = 'arrived';
      const c = this.city;
      const next = Art.CITIES[(this.cityIdx + 1) % Art.CITIES.length];
      const ar = $('arrival');
      ar.innerHTML = '';
      ar.classList.add('on');
      ar.appendChild(mk('div', 'arr-bg', Art.backdrop(c)));
      const top = Array.from(this.pax.values()).sort((a, b) => b.coins - a.coins || a.order - b.order).slice(0, 3);
      const medals = ['🥇', '🥈', '🥉'];
      const card = mk('div', 'arr-card');
      card.style.setProperty('--accent', c.accent);
      const nmSize = c.name.length > 8 ? '72px' : '92px';
      card.innerHTML = `
        <div class="arr-head"><span>🚂</span>ARRIVED<span>🏁</span></div>
        <div class="arr-city"><small>WELCOME TO</small><div class="nm" style="font-size:${nmSize}">${esc(c.name)}</div><div class="arr-stamp">${esc(c.code)}</div></div>
        <div class="arr-info"><div><small>TRAIN</small><b>${esc(c.train)}</b></div><div><small>PASSENGERS</small><b>${this.boarded}</b></div><div><small>PLATFORM</small><b>${esc(c.platform)}</b></div><div><small>CITY</small><b>${esc(c.code)}</b></div></div>
        <div class="arr-top"><h3>TOP PASSENGERS</h3><div class="rows"></div></div>
        <div class="arr-next">NEXT TRAIN <b>${esc(next.name)}</b> ${esc(next.train)} · Platform ${esc(next.platform)}</div>`;
      const rows = card.querySelector('.rows');
      top.forEach((p, i) => {
        const r = mk('div', 'arr-row r' + (i + 1));
        r.style.animationDelay = (0.35 + i * 0.28) + 's';
        r.appendChild(mk('div', 'medal', medals[i]));
        r.appendChild(avatarEl(p.user));
        const detail = p.coins > 0 ? '🪙 ' + p.coins + ' coins' : (p.seatObj && p.seatObj.cls === 'first' ? 'First Class' : 'Passenger');
        r.appendChild(mk('div', 'nm2', `${esc(shortName(p.user.nickname, 16))}<small>${detail}</small>`));
        r.appendChild(mk('div', 'seat', esc(p.seat)));
        rows.appendChild(r);
      });
      if (!top.length) rows.appendChild(mk('div', 'arr-row r1', '<div class="nm2">No passengers this trip<small>The next train is boarding soon</small></div>'));
      ar.appendChild(card);
      const cols = ['#ff5a7a', '#ffd54f', '#4fc3f7', '#7be08a', '#ffb703', '#e23d3d'];
      const confN = this.isLite ? 10 : 40;
      for (let i = 0; i < confN; i++) {
        const cf = mk('div', 'confetti');
        cf.style.left = rand(0, 1080) + 'px';
        cf.style.background = pick(cols);
        cf.style.animationDuration = rand(2.4, 4.2) + 's';
        cf.style.animationDelay = rand(0, 1.6) + 's';
        cf.style.setProperty('--dx', rand(-120, 120) + 'px');
        cf.style.setProperty('--rot', rand(-500, 500) + 'deg');
        ar.appendChild(cf);
      }
      $('travel').classList.remove('on');
      this.updateBoard();
      this.notify('arrive');
      this.later(() => this.nextRound(), this.cfg.arrivalMs);
    }

    nextRound() {
      this.tripsDone++;
      this.tripsToday++;
      this.startRound(this.cityIdx + 1, false);
    }

    reset() {
      this.pending = [];
      this.tripsDone = 0;
      this.tripsToday = 1;
      this.startRound(0, true);
    }

    getState() {
      return { phase: this.phase, train: this.city.train, city: this.city.name, boarded: this.boarded, capacity: this.capacity, pending: this.pending.length, tripsDone: this.tripsDone };
    }
  }

  global.TrainGame = Game;
})(window);
