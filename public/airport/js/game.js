/* Skyline Airport – TikTok LIVE boarding game engine.
 * Public API:  window.game.handleEvent({type:'comment'|'follow'|'gift'|'like', user:{id,nickname,avatarUrl}, giftName, count})
 */
(function (global) {
  'use strict';

  const CFG = {
    seats: 50,
    businessSeats: 12,
    cabinMs: 8000,       // cabin view before take-off
    flightMs: 6000,      // plane flying
    arrivalMs: 10000,     // arrival + leaderboard
    fullDelayMs: 2200,   // wait after last seat so walkers reach the gate
    maxPending: 60
  };

  // rough TikTok gift coin values (fallback 10 coins)
  const GIFT_VALUES = {
    'rose': 1, 'tiktok': 1, 'gg': 1, 'ice cream cone': 1, 'finger heart': 5, 'heart me': 1, 'love you': 10, 'perfume': 20,
    'doughnut': 30, 'hand hearts': 100, 'confetti': 100, 'corgi': 299, 'money gun': 500, 'galaxy': 1000, 'rosa': 10,
    'sunglasses': 199, 'lion': 29999, 'universe': 34999, 'tiktok universe': 44999
  };
  const POSTCARD_PICS = ['🗼', '🗽', '🏯', '🌉', '🌴', '🏔️', '🎡', '🌅', '⛩️', '🏖️', '🚠', '🌸'];
  const POSTCARD_BG = ['#ff8a65,#ffd54f', '#4fc3f7,#81d4fa', '#ba68c8,#f48fb1', '#66bb6a,#d4e157', '#ff7043,#ffca28', '#5c6bc0,#4dd0e1'];
  const MMD = '၀၁၂၃၄၅၆၇၈၉';
  const I18N = {
    mm: {
      brand: 'SKYLINE လေဆိပ်', brandSub: 'Comment ရေးရင် ဘုတ်တက်  ·  Gift ပေးရင် Premium',
      flightsToday: 'ဒီနေ့ လေယာဉ်', departures: 'ထွက်ခွာ', flight: 'လေယာဉ်', gate: 'ဂိတ်', boarded: 'တက်ပြီး',
      nowBoarding: 'ဘုတ်တက်နေ', seatsWord: 'ခုံ', finalCall: 'နောက်ဆုံး ခေါ်', gateClosed: 'ဂိတ်ပိတ်', departed: 'ထွက်ခွာပြီ', arrived: 'ရောက်ပြီ',
      seatsLeft: '{n} ခုံ ကျန်', cafe: '☕ ကော်ဖီ', economy: 'သာမန်', business: 'စီးပွား', lounge: '🏆 ခန်းမ', ecoSub: 'အုပ်စု A', bizSub: 'Premium လက်မှတ်',
      howComment: 'လေယာဉ် တက်မယ်', howFollow: 'ကြိုဆိုမယ်', howGift: 'Premium + ခုံတိုး',
      passport: 'PASSPORT', doneFlights: 'ပြီးသွားသော ခရီး {n}', waiting: 'ခရီးသည် စောင့်နေ…',
      pass: 'ဘုတ်တက် လက်မှတ်', premium: 'PREMIUM PASS', upgraded: 'တိုးပြီးပြီ – PREMIUM',
      passenger: 'ခရီးသည်', destination: 'သွားမည့်မြို့', seat: 'ခုံ', stamp: 'တက်ပြီး',
      welcome: 'ကြိုဆိုပါတယ်!', boarding: 'ဘုတ်တက်!', nobody: 'ခရီးသည် မရှိသေးပါ', gateClosedSay: 'ဂိတ်ပိတ်ပါပြီ!',
      thanksFollow: 'Follow အတွက် ကျေးဇူးပါ!', thanksShare: 'Share အတွက် ကျေးဇူးပါ!',
      pillFollow: '❤ Follow အတွက် ကျေးဇူးပါ', pillShare: '🔁 Share အတွက် ကျေးဇူးပါ',
      enjoy: 'ခရီးကောင်းပါစေ!', boardingComplete: 'ဘုတ်တက် ပြီးပါပြီ', belts: 'ထွက်ခွာဖို့ အဆင်သင့်၊ ခါးပတ် ပတ်ပါ',
      flyingTo: '{city} သို့ ပျံသန်းနေ', paxWord: 'ခရီးသည်', skies: 'မိုးကောင်း ☀️',
      welcomeTo: 'ကြိုဆိုပါတယ်', top: 'ထိပ်တန်း ခရီးသည်', nextFlight: 'နောက် လေယာဉ်', coins: 'coins', traveller: 'ခရီးသည်',
      thanksFly: 'လေယာဉ်စီးပေးလို့ ကျေးဇူးပါ!', code: 'ကုဒ်', shower: 'ပို့စ်ကတ်<br>မိုးရွာ!',
      commentLbl: 'COMMENT', followLbl: 'FOLLOW', giftLbl: 'GIFT'
    },
    en: {
      brand: 'SKYLINE AIRPORT', brandSub: 'Comment to board  ·  Gift for a Premium Pass',
      flightsToday: 'FLIGHTS TODAY', departures: 'DEPARTURES', flight: 'FLIGHT', gate: 'GATE', boarded: 'BOARDED',
      nowBoarding: 'NOW BOARDING', seatsWord: 'SEATS', finalCall: 'FINAL CALL', gateClosed: 'GATE CLOSED', departed: 'DEPARTED', arrived: 'ARRIVED',
      seatsLeft: '{n} SEATS LEFT', cafe: '☕ CAFÉ', economy: 'ECONOMY', business: 'BUSINESS', lounge: '🏆 LOUNGE', ecoSub: 'Boarding group A', bizSub: 'Premium pass holders',
      howComment: 'Board the flight', howFollow: 'Get a welcome', howGift: 'Premium pass + seat upgrade',
      passport: 'PASSPORT', doneFlights: 'Flights completed {n}', waiting: 'Waiting for passengers…',
      pass: 'BOARDING PASS', premium: 'PREMIUM PASS', upgraded: 'UPGRADED – PREMIUM PASS',
      passenger: 'PASSENGER', destination: 'DESTINATION', seat: 'SEAT', stamp: 'BOARDED',
      welcome: 'Welcome aboard!', boarding: 'Boarding!', nobody: 'No passengers yet', gateClosedSay: 'Gate closed!',
      thanksFollow: 'Thanks for the follow!', thanksShare: 'Thanks for sharing!',
      pillFollow: '❤ Thanks for the follow', pillShare: '🔁 Thanks for sharing',
      enjoy: 'Enjoy your flight!', boardingComplete: 'BOARDING COMPLETE', belts: 'Cleared for take-off, please fasten your seat belts',
      flyingTo: 'NOW FLYING TO {city}', paxWord: 'passengers', skies: 'smooth skies ☀️',
      welcomeTo: 'WELCOME TO', top: 'TOP PASSENGERS', nextFlight: 'NEXT FLIGHT', coins: 'coins', traveller: 'First class traveller',
      thanksFly: 'Thanks for flying!', code: 'CODE', shower: 'POSTCARD<br>SHOWER!',
      commentLbl: 'COMMENT', followLbl: 'FOLLOW', giftLbl: 'GIFT'
    }
  };
  const LINES = {
    mm: {
      greet: ['ကြိုဆိုပါတယ်!', 'နောက်တစ်ယောက် လာခဲ့!', 'ခရီးကောင်းပါစေ!', 'ပတ်စ်ပို့ ပြပါ!', 'ဒီဘက်က လာပါ!', 'ဘုတ်တက် လက်မှတ် ✓'],
      vipGreet: ['VIP လမ်း ဒီဘက်!', 'Premium ကြိုဆိုပါတယ်!', 'Business class ✨', 'ရှေ့တန်း ခုံပါ!']
    },
    en: {
      greet: ['Welcome aboard!', 'Next, please!', 'Enjoy the lounge!', 'Have a nice flight!', 'Passport, please!', 'Right this way!', 'Boarding pass ✓'],
      vipGreet: ['VIP lane, this way!', 'Welcome, Premium!', 'Champagne awaits! 🥂', 'Business class ✨']
    }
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

  /** Create a circular avatar element: image if url given, otherwise a colourful initial. */
  function avatarEl(user, extraCls) {
    const h = hash(user.id + user.nickname);
    const hue = h % 360;
    const d = mk('div', 'avatar ' + (extraCls || ''));
    const initial = (Array.from(user.nickname.replace(/^[^\p{L}\p{N}]+/u, ''))[0] || '?').toUpperCase();
    const fallback = () => {
      d.innerHTML = '';
      d.classList.add('ini');
      d.style.background = `linear-gradient(135deg, hsl(${hue} 85% 62%), hsl(${(hue + 40) % 360} 80% 48%))`;
      d.textContent = initial;
    };
    if (user.avatarUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onerror = fallback;
      img.src = user.avatarUrl;
      d.appendChild(img);
      d.style.background = '#cfd8ee';
    } else fallback();
    return d;
  }

  function normUser(u, fallbackName) {
    u = u || {};
    const nickname = u.nickname || u.uniqueId || u.name || fallbackName || ('Guest' + Math.floor(rand(100, 999)));
    return { id: String(u.id != null ? u.id : (u.userId != null ? u.userId : (u.uniqueId || nickname))), nickname: String(nickname), avatarUrl: u.avatarUrl || u.profilePictureUrl || '' };
  }

  /* ======================================================================== */
  class Game {
    constructor(opts) {
      opts = opts || {};
      this.root = opts.root || document;
      mountRoot = this.root;
      this.onNotice = opts.onNotice || null;
      this.cfg = Object.assign({}, CFG, opts);
      if (opts.seats) this.cfg.seats = clamp(+opts.seats, 5, 50);
      this.cfg.businessSeats = Math.min(12, Math.max(2, Math.round(this.cfg.seats * 0.3)));
      this.lang = opts.lang === 'en' ? 'en' : 'mm';
      this.pace = clamp(+opts.admitEvery || 4, 1, 15);
      this.isLite = !!opts.lite;
      this.dead = false;
      this.flightIdx = 0;
      this.flightsToday = 1;
      this.flightsDone = 0;
      this.phase = 'boarding';
      this.pending = [];
      this.walkers = [];
      this.pax = new Map();
      this.seatList = [];
      this.timers = [];
      this.stats = { comments: 0, follows: 0, gifts: 0, likes: 0 };
      this.lastCardAt = 0;
      this.lastLikeAt = 0;
      this.sayTimer = null;
      this.poseTimer = null;
      this.cardTimer = null;

      this.buildStatic();
      const stage = $('stage');
      if (this.isLite) stage.classList.add('lite');
      stage.classList.toggle('lang-mm', this.lang === 'mm');
      this.applyChrome();
      this.startFlight(0, true);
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

    get city() { return Art.CITIES[this.flightIdx % Art.CITIES.length]; }
    get boarded() { return this.pax.size; }
    get capacity() { return this.cfg.seats; }

    t(key) { const pack = I18N[this.lang] || I18N.en; return pack[key] || I18N.en[key] || key; }
    num(n) { return this.lang === 'mm' ? String(n).replace(/[0-9]/g, (d) => MMD[d]) : String(n); }
    lines(key) { return (LINES[this.lang] || LINES.en)[key]; }
    notify(kind) {
      if (!this.onNotice) return;
      try { this.onNotice(kind, { city: this.city.name, flight: this.city.flight, boarded: this.boarded, phase: this.phase }); } catch (e) {}
    }
    applyChrome() {
      this.root.querySelectorAll('[data-i18n]').forEach((el) => {
        const val = this.t(el.dataset.i18n);
        if (val.indexOf('<br>') >= 0) el.innerHTML = val; else el.textContent = val;
      });
      const stage = $('stage');
      stage.classList.toggle('lang-mm', this.lang === 'mm');
      stage.classList.toggle('lang-en', this.lang !== 'mm');
      if ($('ppText')) $('ppText').textContent = this.t('doneFlights').replace('{n}', this.num(this.flightsDone || 0));
      if ($('deskGate') && this.city) $('deskGate').textContent = this.t('gate') + ' ' + this.city.gate;
      const lane = (sel, key) => { const el = this.root.querySelector(sel); if (el) el.textContent = this.t(key); };
      lane('.lane-eco', 'economy'); lane('.lane-eco-sub', 'ecoSub');
      lane('.lane-biz', 'business'); lane('.lane-biz-sub', 'bizSub');
    }
    applySettings(s) {
      if (!s) return;
      if (s.lite != null) { this.isLite = !!s.lite; $('stage').classList.toggle('lite', this.isLite); }
      if (s.admitEvery) this.pace = clamp(+s.admitEvery || 4, 1, 15);
      if (s.lang === 'en' || s.lang === 'mm') {
        if (s.lang !== this.lang) { this.lang = s.lang; this.applyChrome(); this.updateBoard(); }
      }
      if (s.seats) {
        const seats = clamp(+s.seats || this.cfg.seats, 5, 50);
        if (seats !== this.cfg.seats) {
          this.cfg.seats = seats;
          this.cfg.businessSeats = Math.min(12, Math.max(2, Math.round(seats * 0.3)));
          this.startFlight(this.flightIdx, false);
        }
      }
    }
    launch() {
      if (this.phase !== 'boarding') return;
      let guard = 0;
      while (this.pending.length && this.boarded < this.capacity && guard++ < 80) this.boardNext();
      if (this.boarded > 0) this.onFull(3800);
      else this.say(this.t('nobody'), 'wave', 1600);
    }
    stop() {
      this.dead = true;
      clearTimeout(this.tickT);
      this.clearTimers();
      clearTimeout(this.sayTimer);
      clearTimeout(this.poseTimer);
      clearTimeout(this.cardTimer);
    }

    /* ----------------------------------------------------------- static art */
    buildStatic() {
      $('agent').innerHTML = Art.agent;
      $('lanes').innerHTML = Art.lanes;
      const decor = $('decor');
      const add = (html, css) => { const d = mk('div', 'it', html); Object.assign(d.style, css); decor.appendChild(d); };
      add(Art.plant, { left: '150px', top: '1030px', width: '86px' });
      add(Art.chair, { left: '14px', top: '1100px', width: '150px' });
      add(Art.plant, { left: '985px', top: '1020px', width: '90px' });
      add('<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="#d9a35a" stroke-width="8" opacity=".55"/><circle cx="100" cy="100" r="70" fill="#f3c64d" opacity=".35"/><text x="100" y="128" text-anchor="middle" font-size="90" opacity=".75">✈</text></svg>', { left: '440px', top: '1380px', width: '200px' });
      add('<svg viewBox="0 0 120 120"><rect x="14" y="30" width="92" height="76" rx="14" fill="#d9534f"/><rect x="40" y="14" width="40" height="22" rx="8" fill="none" stroke="#7a2e2c" stroke-width="8"/><rect x="14" y="58" width="92" height="10" fill="#b53f3b"/><circle cx="30" cy="110" r="7" fill="#333"/><circle cx="90" cy="110" r="7" fill="#333"/></svg>', { left: '470px', top: '1230px', width: '70px' });
      add('<svg viewBox="0 0 120 120"><rect x="14" y="30" width="92" height="76" rx="14" fill="#3f86ee"/><rect x="40" y="14" width="40" height="22" rx="8" fill="none" stroke="#1d4fb3" stroke-width="8"/><rect x="14" y="58" width="92" height="10" fill="#2d6fe0"/><circle cx="30" cy="110" r="7" fill="#333"/><circle cx="90" cy="110" r="7" fill="#333"/></svg>', { left: '540px', top: '1250px', width: '56px' });
      add(Art.chair, { left: '880px', top: '1100px', width: '150px' });
      // cell grid for departures board
      const city = $('bCity');
      for (let i = 0; i < 9; i++) city.appendChild(mk('div', 'b-cell empty'));
      this.updateScale();
    }

    updateScale() { /* handled in boot.js */ }

    /* ------------------------------------------------------ flight lifecycle */
    startFlight(idx, first) {
      this.clearTimers();
      this.flightIdx = idx;
      const c = this.city;
      this.phase = 'boarding';
      this.openAt = performance.now() + 2800;
      // seats
      const biz = this.cfg.businessSeats, eco = this.cfg.seats - biz;
      this.seatList = [];
      for (let i = 0; i < biz; i++) this.seatList.push({ code: (Math.floor(i / 2) + 1) + 'AB'[i % 2], cls: 'business', pax: null });
      const L = 'ABCDEF';
      for (let i = 0; i < eco; i++) this.seatList.push({ code: (20 + Math.floor(i / 6)) + L[i % 6], cls: 'economy', pax: null });
      this.pax = new Map();
      // clear stage
      this.walkers.forEach((w) => w.el.remove()); this.walkers = [];
      ['cabin', 'flight', 'arrival'].forEach((id) => { $(id).classList.remove('on'); $(id).innerHTML = ''; });
      $('cardLayer').innerHTML = '';
      // scene
      const sc = $('scene');
      sc.innerHTML = `<div class="layer">${Art.scene(c)}</div><div class="parked">${Art.plane()}</div><div class="bgplane">${Art.plane({ color: '#e0704f' })}</div><div class="frame">${Art.windowFrame}</div>`;
      sc.classList.remove('swap'); void sc.offsetWidth; sc.classList.add('swap');
      $('stage').style.setProperty('--accent', c.accent);
      this.setCity(c.name, !first);
      $('bFlight').textContent = c.flight; $('bGate').textContent = c.gate; $('deskGate').textContent = this.t('gate') + ' ' + c.gate;
      $('flightsToday').textContent = this.num(this.flightsToday);
      $('ppText').textContent = this.t('doneFlights').replace('{n}', this.num(this.flightsDone));
      this.updateBoard();
      // banner
      const nb = $('nowBoarding'); nb.innerHTML = '';
      const b = mk('div', 'nb', `${this.t('nowBoarding')} – ${this.num(this.capacity)} ${this.t('seatsWord')}<small>${c.flight} ✈ ${esc(c.name)} • ${this.t('gate')} ${c.gate}</small>`);
      nb.appendChild(b); setTimeout(() => b.remove(), 3500);
      this.say(first ? this.t('welcome') : this.t('boarding'), 'wave', 1800);
      if (global.console) console.log('[game] flight', c.flight, c.name);
    }

    setCity(name, animate) {
      const cells = $('bCity').children;
      for (let i = 0; i < cells.length; i++) {
        const ch = name[i];
        const cell = cells[i];
        cell.className = 'b-cell' + (ch === undefined ? ' empty' : ch === ' ' ? ' sp' : '');
        cell.textContent = ch && ch !== ' ' ? ch : '';
        if (animate && ch && ch !== ' ') { cell.style.animationDelay = (i * 60) + 'ms'; cell.classList.add('flip'); } else cell.style.animationDelay = '';
      }
    }

    updateBoard() {
      const n = this.boarded, cap = this.capacity, left = cap - n;
      $('bCount').textContent = `${this.num(n)} / ${this.num(cap)}`;
      const pct = (n / cap) * 100;
      $('bFill').style.width = pct + '%';
      $('bPlane').style.left = pct + '%';
      let cls = '', txt = this.t('nowBoarding');
      if (this.phase === 'cabin' || this.phase === 'flight') { cls = 'departed'; txt = this.t('departed'); }
      else if (this.phase === 'arrived') { cls = 'arrived'; txt = this.t('arrived'); }
      else if (this.phase === 'full') { cls = 'final'; txt = this.t('gateClosed'); }
      else if (left <= Math.max(2, Math.round(cap * 0.1)) && left > 0) { cls = 'left'; txt = this.lang === 'en' ? `${left} SEAT${left > 1 ? 'S' : ''} LEFT` : this.t('seatsLeft').replace('{n}', this.num(left)); }
      else if (left <= Math.max(3, Math.round(cap * 0.2))) { cls = 'final'; txt = this.t('finalCall'); }
      const st = $('bStatus'); st.className = 'b-status ' + cls; st.querySelector('em').textContent = txt;
    }

    clearTimers() { this.timers.forEach(clearTimeout); this.timers = []; }
    later(fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; }

    /* ------------------------------------------------------------ event API */
    handleEvent(e) {
      if (!e || !e.type) return;
      const user = normUser(e.user);
      switch (e.type) {
        case 'comment': case 'chat': return this.onComment(user, e);
        case 'follow': return this.onFollow(user);
        case 'gift': return this.onGift(user, e);
        case 'like': return this.onLike(user, e);
        case 'share': return this.onFollow(user, true);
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
        if (w && e.comment) this.walkerSay(w, shortName(e.comment, 22));
        else if (w) this.walkerSay(w, pick(['👋', 'hi!', '✈️', '❤️']));
        return;
      }
      if (this.pending.some((q) => q.user.id === user.id)) return;
      this.enqueue({ user, premium: false, coins: 0, at: Date.now() }, false);
    }

    onFollow(user, isShare) {
      this.stats.follows++;
      this.addPill(user, isShare ? this.t('pillShare') : this.t('pillFollow'));
      this.say(isShare ? this.t('thanksShare') : this.t('thanksFollow'), 'cheer', 1500);
      this.log(`${isShare ? '🔁' : '❤'} ${shortName(user.nickname, 16)}`);
    }

    giftValue(e) {
      const count = Math.max(1, +e.count || 1);
      let unit = e.value != null ? +e.value : (e.diamondCount != null ? +e.diamondCount : null);
      if (unit == null || isNaN(unit)) unit = GIFT_VALUES[String(e.giftName || '').toLowerCase()] || 10;
      return Math.max(1, Math.round(unit * (e.value != null || e.diamondCount != null ? 1 : 1) * count));
    }

    onGift(user, e) {
      this.stats.gifts++;
      const value = this.giftValue(e);
      this.shower(value);
      const p = this.pax.get(user.id);
      if (p && (this.phase === 'boarding' || this.phase === 'full')) {
        p.coins += value;
        if (p.seatObj.cls === 'economy') {
          const free = this.seatList.find((s) => s.cls === 'business' && !s.pax);
          if (free) { p.seatObj.pax = null; free.pax = p; p.seatObj = free; p.seat = free.code; p.premium = true; }
        }
        p.premium = true;
        this.showCard(p, { upgrade: true });
        this.say(pick(this.lines('vipGreet')), 'cheer', 1600);
        const w = this.walkers.find((x) => x.p === p);
        if (w) { w.el.classList.add('premium'); }
        this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift') + ((+e.count > 1) ? ' ×' + e.count : ''));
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
      this.log('🎁 ' + shortName(user.nickname, 14) + ' · ' + (e.giftName || 'Gift') + ((+e.count > 1) ? ' ×' + e.count : ''));
    }

    onLike(user, e) {
      this.stats.likes += Math.max(1, +e.count || 1);
      const now = performance.now();
      if (now - this.lastLikeAt < 180) return;
      this.lastLikeAt = now;
      const n = clamp(Math.round((+e.count || 1) / 2) + 1, 1, this.isLite ? 2 : 4);
      for (let i = 0; i < n; i++) {
        const h = mk('div', 'hrt', pick(['❤️', '💖', '💗', '🧡', '💛']));
        h.style.left = rand(780, 1010) + 'px';
        h.style.setProperty('--dx', rand(-120, 60) + 'px');
        h.style.animationDelay = (i * 90) + 'ms';
        $('hearts').appendChild(h);
        setTimeout(() => h.remove(), 2800);
      }
    }

    /* ----------------------------------------------------------- boarding */
    tick() {
      if (this.dead) return;
      let delay = 160;
      if (this.phase === 'boarding' && this.pending.length && performance.now() >= this.openAt) {
        const backlog = this.pending.length;
        this.boardNext();
        const base = this.pace * 180;
        delay = backlog > 10 ? base * 0.5 : backlog > 4 ? base * 0.72 : base;
      }
      this.tickT = setTimeout(() => this.tick(), delay);
    }

    boardNext() {
      const entry = this.pending.shift();
      if (!entry) return;
      const u = entry.user;
      if (this.pax.has(u.id)) return;
      const seat = this.assignSeat(entry.premium);
      if (!seat) return;
      const p = { id: u.id, user: u, seatObj: seat, seat: seat.code, coins: entry.coins || 0, premium: !!entry.premium, order: this.pax.size + 1 };
      seat.pax = p;
      this.pax.set(u.id, p);
      this.showCard(p, {});
      this.spawnWalker(p);
      this.updateBoard();
      this.say(entry.premium ? pick(this.lines('vipGreet')) : pick(this.lines('greet')), entry.premium ? 'cheer' : 'wave', 1100);
      this.log('🛫 ' + shortName(u.nickname, 14) + ' · ' + p.seat);
      if (this.boarded >= this.capacity) this.onFull();
    }

    assignSeat(premium) {
      const freeBiz = this.seatList.find((s) => s.cls === 'business' && !s.pax);
      if (premium && freeBiz) return freeBiz;
      const eco = this.seatList.filter((s) => s.cls === 'economy' && !s.pax);
      if (eco.length) return pick(eco);
      return freeBiz || null;
    }

    onFull(delay) {
      if (this.phase !== 'boarding') return;
      this.phase = 'full';
      this.updateBoard();
      this.say(this.t('gateClosedSay'), 'cheer', 1800);
      this.notify('full');
      this.later(() => this.startCabin(), delay || this.cfg.fullDelayMs);
    }

    /* ------------------------------------------------------ boarding pass card */
    showCard(p, o) {
      const c = this.city;
      const layer = $('cardLayer');
      layer.innerHTML = '';
      const premium = p.premium || (p.seatObj && p.seatObj.cls === 'business');
      const card = mk('div', 'card' + (premium ? ' premium' : ''));
      card.innerHTML = `
        <div class="c-head"><span>${o.upgrade ? this.t('upgraded') : premium ? this.t('premium') : this.t('pass')}</span><span>✈</span></div>
        <div class="c-body">
          <div class="c-av"></div>
          <div class="c-main">
            <small>${this.t('passenger')}</small><div class="c-name">${esc(p.user.nickname)}</div>
            <small>${this.t('destination')}</small><div class="c-dest">${esc(c.name)}</div>
            <div class="c-flt">${this.t('flight')} ${esc(c.flight)} &nbsp;•&nbsp; ${this.t('gate')} ${esc(c.gate)}</div>
          </div>
          <div class="c-stub"><small>${this.t('seat')}</small><div class="c-seat">${esc(p.seat)}</div><div class="stamp"><span>${this.t('stamp')}</span></div></div>
        </div>`;
      card.querySelector('.c-av').appendChild(avatarEl(p.user));
      layer.appendChild(card);
      clearTimeout(this.cardTimer);
      const dur = this.pending.length > 6 ? 800 : this.pending.length > 2 ? 1200 : 2400;
      this.cardTimer = setTimeout(() => { card.classList.add('out'); setTimeout(() => card.remove(), 260); }, dur);
    }

    /* ------------------------------------------------------------ walkers */
    laneX(lane, y) {
      const t = clamp((y - 1200) / 720, 0, 1);
      return lane === 'business' ? 739 + t * 91 : 340 - t * 85;
    }
    laneHalf(lane, y) { const t = clamp((y - 1200) / 720, 0, 1); return lane === 'business' ? 78 + t * 160 : 78 + t * 170; }

    spawnWalker(p) {
      const lane = p.seatObj.cls;
      const w = mk('div', 'walker' + (p.premium || lane === 'business' ? ' premium' : ''));
      const h = hash(p.id);
      const shirt = `hsl(${h % 360} 70% 55%)`, pants = pick(['#3a4a7a', '#2f3b52', '#5a3c3c', '#2f5a52', '#4a3a68']);
      w.innerHTML = `<div class="w-name">${esc(shortName(p.user.nickname, 12))}</div><div class="w-body">${Art.body(shirt, pants, lane === 'business')}</div>`;
      const head = avatarEl(p.user, 'w-head'); w.appendChild(head);
      if (lane === 'business') w.appendChild(mk('div', 'crown', '👑'));
      $('walkers').appendChild(w);
      const y = 1790 + rand(0, 60);
      const obj = { el: w, p, lane, y, x: this.laneX(lane, y) + rand(-0.6, 0.6) * this.laneHalf(lane, y), tx: 0, speed: rand(190, 240), state: 'walk', timer: 0 };
      this._seq = (this._seq || 0) + 1; obj.off = (this._seq % 2 ? 1 : -1) * rand(0.32, 0.46);
      this.walkers.push(obj);
      this.placeWalker(obj);
    }

    placeWalker(w) {
      const s = 0.62 + 0.6 * clamp((w.y - 1200) / 600, 0, 1.2);
      w.el.style.transform = `translate(${w.x}px, ${w.y}px) scale(${s})`;
      w.el.style.zIndex = Math.round(w.y);
    }

    walkerSay(w, text) {
      w.el.querySelectorAll('.w-say').forEach((n) => n.remove());
      const s = mk('div', 'w-say', esc(text)); w.el.appendChild(s); setTimeout(() => s.remove(), 1800);
    }

    updateWalkers(dt) {
      ['economy', 'business'].forEach((lane) => {
        const list = this.walkers.filter((w) => w.lane === lane).sort((a, b) => a.y - b.y);
        let ahead = null;
        list.forEach((w) => {
          if (w.state === 'walk') {
            const goalY = 1228;
            let ny = w.y - w.speed * dt;
            if (ahead) ny = Math.max(ny, ahead.y + 82 * (0.62 + 0.6 * clamp((w.y - 1200) / 600, 0, 1.2)));
            ny = Math.max(ny, goalY);
            w.y = ny;
            const targetX = this.laneX(lane, w.y) + w.off * this.laneHalf(lane, w.y) * 0.85;
            w.x += (targetX - w.x) * Math.min(1, dt * 3);
            if (w.y <= goalY + 0.5 && !ahead) { w.state = 'scan'; w.timer = 0; }
          } else if (w.state === 'scan') {
            w.timer += dt;
            if (w.timer > 0.12) { w.state = 'enter'; w.timer = 0; }
          } else if (w.state === 'enter') {
            w.timer += dt;
            w.el.style.opacity = String(1 - w.timer / 0.35);
            w.y -= 55 * dt;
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
      if ($('stage').classList.contains('debug')) {
        $('debug').textContent = `phase ${this.phase}  boarded ${this.boarded}/${this.capacity}\npending ${this.pending.length} walkers ${this.walkers.length}\nc${this.stats.comments} f${this.stats.follows} g${this.stats.gifts} l${this.stats.likes}`;
      }
    }

    /* --------------------------------------------------------- agent speech */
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

    addPill(user, text) {
      const box = $('pills');
      while (box.children.length >= 2) box.firstChild.remove();
      const p = mk('div', 'pill');
      p.appendChild(avatarEl(user));
      p.appendChild(mk('b', '', esc(shortName(user.nickname, 16))));
      p.appendChild(mk('span', '', text));
      box.appendChild(p);
      setTimeout(() => { p.classList.add('out'); setTimeout(() => p.remove(), 320); }, 2300);
    }

    log(txt) { const el = $('ppLast'); if (el) el.textContent = txt; }

    /* ------------------------------------------------------ postcard shower */
    shower(value) {
      const n0 = clamp(Math.round(12 + value / 3), 12, 56);
      const n = this.isLite ? Math.min(8, Math.ceil(n0 / 3)) : n0;
      const sh = $('shower');
      for (let i = 0; i < n; i++) {
        const pc = mk('div', 'pc');
        const [c1, c2] = pick(POSTCARD_BG).split(',');
        pc.innerHTML = `<div class="pic" style="background:linear-gradient(135deg,${c1},${c2})">${pick(POSTCARD_PICS)}</div>`;
        pc.style.left = rand(-40, 980) + 'px';
        const dur = rand(1.9, 3.0);
        pc.style.animationDuration = dur + 's';
        pc.style.animationDelay = rand(0, 1.3) + 's';
        pc.style.setProperty('--dx', rand(-160, 160) + 'px');
        pc.style.setProperty('--r0', rand(-40, 40) + 'deg');
        pc.style.setProperty('--r1', rand(-360, 360) + 'deg');
        pc.style.setProperty('--ry', rand(-180, 180) + 'deg');
        sh.appendChild(pc);
        setTimeout(() => pc.remove(), (dur + 1.4) * 1000 + 200);
      }
      if (value >= 8 || n >= 16) {
        const b = $('showerBanner');
        if (!b.classList.contains('go')) { b.classList.add('go'); setTimeout(() => b.classList.remove('go'), 2900); }
      }
    }

    /* ---------------------------------------------------------------- cabin */
    startCabin() {
      this.phase = 'cabin';
      this.walkers.forEach((w) => w.el.remove()); this.walkers = [];
      $('cardLayer').innerHTML = '';
      // seat the biggest gifters up front: re-sort business seats by coins
      const biz = this.seatList.filter((s) => s.cls === 'business');
      const vips = biz.map((s) => s.pax).filter(Boolean).sort((a, b) => b.coins - a.coins || a.order - b.order);
      biz.forEach((s, i) => { s.pax = vips[i] || null; if (s.pax) { s.pax.seatObj = s; s.pax.seat = s.code; } });
      this.updateBoard();
      this.say(this.t('enjoy'), 'cheer', 2000);

      const cab = $('cabin'); cab.innerHTML = ''; cab.classList.add('on');
      const W = 900, H = 1290;
      const eco = this.seatList.filter((s) => s.cls === 'economy'), bz = biz;
      const bRows = Math.ceil(bz.length / 2), eRows = Math.ceil(eco.length / 6);
      const bPitch = 70, ePitch = 64, y0 = 222;
      const divY = y0 + bRows * bPitch + 10;
      const eStart = divY + 52;
      const tailY = eStart + eRows * ePitch + 20;
      const fus = mk('div', 'fuselage');
      fus.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
        <path d="M130 560 L-80 760 L-80 840 L130 800Z" fill="#c4cfe2"/><path d="M770 560 L980 760 L980 840 L770 800Z" fill="#c4cfe2"/>
        <rect x="-70" y="780" width="200" height="12" fill="#a3b1cb"/><rect x="770" y="780" width="200" height="12" fill="#a3b1cb"/>
        <ellipse cx="60" cy="700" rx="22" ry="52" fill="#8e9bb6"/><ellipse cx="840" cy="700" rx="22" ry="52" fill="#8e9bb6"/>
        <path d="M120 ${tailY} L40 ${tailY + 110} L40 ${tailY + 140} L200 ${tailY + 60}Z" fill="#c4cfe2"/><path d="M780 ${tailY} L860 ${tailY + 110} L860 ${tailY + 140} L700 ${tailY + 60}Z" fill="#c4cfe2"/>
        <path d="M130 ${tailY + 20} Q140 ${tailY + 100} 450 ${tailY + 130} Q760 ${tailY + 100} 770 ${tailY + 20} L770 150 Q760 40 450 0 Q140 40 130 150Z" fill="#fdfefe" stroke="#b7c3da" stroke-width="8"/>
        <path d="M200 110 Q450 -10 700 110 Q650 150 450 150 Q250 150 200 110Z" fill="#37506e" opacity=".9"/>
        <rect x="150" y="190" width="600" height="${tailY - 190}" fill="#eaf1fb" rx="30"/>
        <rect x="150" y="${divY}" width="600" height="40" fill="#cdd9ee"/>
        <text x="450" y="${divY + 28}" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', sans-serif" font-weight="700" font-size="24" fill="#6a7ca3" letter-spacing="${this.lang === 'mm' ? 0 : 6}">${this.t('economy')}</text>
        <rect x="395" y="${y0 - 24}" width="110" height="${bRows * bPitch + 10}" fill="#d8e3f5" rx="10"/>
        <rect x="360" y="${eStart - 14}" width="180" height="${eRows * ePitch + 8}" fill="#d8e3f5" rx="10"/>
        <text x="450" y="${y0 - 34}" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', sans-serif" font-weight="700" font-size="22" fill="#d89a1a" letter-spacing="${this.lang === 'mm' ? 0 : 5}">${this.t('business')}</text>
      </svg>`;
      cab.appendChild(mk('div', 'clouds-bg'));
      cab.appendChild(fus);
      const xsEco = [-264, -170, -76, 76, 170, 264];
      const seatEls = [];
      const addSeat = (s, x, y, w, h) => {
        const d = mk('div', 'cab-seat'); d.style.left = (W / 2 + x) + 'px'; d.style.top = y + 'px'; d.style.width = w + 'px'; d.style.height = h + 'px';
        d.innerHTML = Art.seat(s.cls);
        if (s.pax) d.appendChild(avatarEl(s.pax.user));
        fus.appendChild(d); if (s.pax) seatEls.push(d);
      };
      bz.forEach((s, i) => addSeat(s, i % 2 ? 100 : -100, y0 + Math.floor(i / 2) * bPitch + 26, 120, 64));
      eco.forEach((s, i) => addSeat(s, xsEco[i % 6], eStart + Math.floor(i / 6) * ePitch + 26, 82, 60));
      const ban = mk('div', 'cab-banner', `<b>${this.t('boardingComplete')} • ${esc(this.city.flight)}</b><span><i class="belt">🔔</i>${this.t('belts')}</span>`);
      cab.appendChild(ban);
      // pop avatars in sequence
      seatEls.sort(() => Math.random() - 0.5).forEach((el, i) => this.later(() => el.classList.add('filled'), 500 + i * 38));
      this.later(() => this.startFlightPhase(), this.cfg.cabinMs);
    }

    /* --------------------------------------------------------------- flight */
    startFlightPhase() {
      this.phase = 'flight';
      const c = this.city;
      const fl = $('flight'); fl.innerHTML = ''; fl.classList.add('on');
      for (let i = 0; i < 9; i++) {
        const cl = mk('div', 'cl'); const w = rand(180, 420);
        cl.style.cssText = `width:${w}px;height:${w * 0.25}px;top:${rand(160, 1250)}px;animation-duration:${rand(2.2, 4.5)}s;animation-delay:${-rand(0, 4)}s;opacity:${rand(0.6, 0.95)}`;
        fl.appendChild(cl);
      }
      fl.appendChild(mk('div', 'big-plane', Art.plane()));
      fl.appendChild(mk('div', 'fl-info', `<div class="t1">${this.t('flyingTo').replace('{city}', esc(c.name))}</div><div class="t2">${esc(c.flight)} • ${this.num(this.boarded)} ${this.t('paxWord')} • ${this.t('skies')}</div>`));
      fl.appendChild(mk('div', 'fl-route', `<span class="code">SKY</span><div class="line"><i>✈️</i></div><span class="code">${esc(c.code)}</span>`));
      $('cabin').classList.remove('on');
      this.updateBoard();
      this.notify('depart');
      this.later(() => this.startArrival(), this.cfg.flightMs);
    }

    /* -------------------------------------------------------------- arrival */
    startArrival() {
      this.phase = 'arrived';
      const c = this.city;
      const next = Art.CITIES[(this.flightIdx + 1) % Art.CITIES.length];
      const ar = $('arrival'); ar.innerHTML = ''; ar.classList.add('on');
      const bg = mk('div', 'arr-bg'); bg.style.background = `linear-gradient(${c.sky[0]}, ${c.sky[1]})`;
      const sv = mk('div', '', Art.scene(c)); sv.style.cssText = 'position:absolute;left:0;bottom:0;width:1080px;height:480px';
      bg.appendChild(sv); ar.appendChild(bg);
      const top = Array.from(this.pax.values()).sort((a, b) => b.coins - a.coins || a.order - b.order).slice(0, 3);
      const medals = ['🥇', '🥈', '🥉'];
      const card = mk('div', 'arr-card');
      card.style.setProperty('--accent', c.accent);
      card.innerHTML = `
        <div class="arr-head"><span>✈</span>${this.t('arrived')}<span>🛬</span></div>
        <div class="arr-city"><small>${this.t('welcomeTo')}</small><div class="nm">${esc(c.name)}</div><div class="arr-stamp">${esc(c.code)}</div></div>
        <div class="arr-info"><div><small>${this.t('flight')}</small><b>${esc(c.flight)}</b></div><div><small>${this.t('paxWord')}</small><b>${this.num(this.boarded)}</b></div><div><small>${this.t('gate')}</small><b>${esc(c.gate)}</b></div><div><small>${this.t('code')}</small><b>${esc(c.code)}</b></div></div>
        <div class="arr-top"><h3>✨ ${this.t('top')} ✨</h3><div class="rows"></div></div>
        <div class="arr-next">${this.t('nextFlight')} <b>${esc(next.name)}</b> ${esc(next.flight)} • ${this.t('gate')} ${esc(next.gate)}</div>`;
      const rows = card.querySelector('.rows');
      top.forEach((p, i) => {
        const r = mk('div', 'arr-row r' + (i + 1));
        r.style.animationDelay = (0.5 + i * 0.35) + 's';
        r.appendChild(mk('div', 'medal', medals[i]));
        r.appendChild(avatarEl(p.user));
        const coinLine = p.coins > 0 ? '🪙 ' + this.num(p.coins) + ' ' + this.t('coins') : this.t('traveller');
        r.appendChild(mk('div', 'nm2', `${esc(shortName(p.user.nickname, 16))}<small>${coinLine}</small>`));
        r.appendChild(mk('div', 'seat', p.seat));
        rows.appendChild(r);
      });
      ar.appendChild(card);
      const cols = ['#ff5a7a', '#ffd54f', '#4fc3f7', '#7be08a', '#b388ff', '#ff9a4d'];
      const confN = this.isLite ? 12 : 46;
      for (let i = 0; i < confN; i++) {
        const cf = mk('div', 'confetti'); cf.style.left = rand(0, 1080) + 'px'; cf.style.background = pick(cols);
        cf.style.animationDuration = rand(2.6, 4.6) + 's'; cf.style.animationDelay = rand(0, 2.6) + 's';
        cf.style.setProperty('--dx', rand(-160, 160) + 'px'); cf.style.setProperty('--rot', rand(-720, 720) + 'deg');
        ar.appendChild(cf);
      }
      $('flight').classList.remove('on');
      this.updateBoard();
      this.say(this.t('thanksFly'), 'cheer', 2200);
      this.notify('arrive');
      this.later(() => this.nextFlight(), this.cfg.arrivalMs);
    }

    nextFlight() {
      this.flightsDone++; this.flightsToday++;
      this.startFlight(this.flightIdx + 1, false);
    }

    /* ------------------------------------------------------------- utilities */
    reset() { this.pending = []; this.flightsDone = 0; this.flightsToday = 1; this.startFlight(0, true); }
    getState() { return { phase: this.phase, flight: this.city.flight, city: this.city.name, boarded: this.boarded, capacity: this.capacity, pending: this.pending.length, flightsDone: this.flightsDone, stats: this.stats }; }
  }

  global.AirportGame = Game;
  global.AirportGame.avatarEl = avatarEl;
})(window);
