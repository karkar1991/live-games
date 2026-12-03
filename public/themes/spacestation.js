/* 🛰️ Orbit Station — comment / join boards as crew, gifts upgrade the rocket
   and take a commander seat. The 1080×1920 scene lives in public/station/ and
   is mounted in a shadow root so its CSS stays off the other games. */
(function () {
  let game = null, host = null, cap = null, ro = null, seq = 0, ready = false, apiRef = null, loadError = '';
  const wait = [];

  function snap(a) {
    const c = a.cfg;
    return {
      seats: Math.max(5, Math.min(100, +c.seats || 30)),
      lite: !!c.lite,
      admitEvery: Math.max(1, Math.min(15, +c.admitEvery || 4))
    };
  }
  function userOf(u) { return { id: u.id, nickname: u.name, avatarUrl: u.pic || '' }; }
  function onNotice(kind, info) {
    if (!apiRef) return;
    const a = apiRef, L = a.T();
    if (kind === 'full') { a.announce(L.sayFull, 9); a.sfx.chime(); }
    else if (kind === 'liftoff') { a.announce(a.say2(L.sayLiftoff, { planet: info.planet }), 8); a.sfx.whoosh(); a.sfx.boom(); }
    else if (kind === 'arrive') { a.announce(a.say2(L.sayArrive, { planet: info.planet }), 8); a.sfx.fan(3); }
  }
  function fit() {
    if (!host || !host.shadowRoot) return;
    const stage = host.shadowRoot.getElementById('stage');
    if (!stage) return;
    const s = Math.min(host.clientWidth / 1080, host.clientHeight / 1920) || 0;
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = Math.max(0, (host.clientWidth - 1080 * s) / 2) + 'px';
    stage.style.top = Math.max(0, (host.clientHeight - 1920 * s) / 2) + 'px';
  }
  function whenReady(fn) { if (ready && game) fn(); else wait.push(fn); }
  function mount(a) {
    const my = ++seq;
    ready = false;
    loadError = '';
    const stageEl = document.getElementById('stage');
    host = document.createElement('div');
    host.id = 'stationHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#140c33';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.id = 'stationCap';
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:7%;z-index:4;display:none;background:rgba(10,8,40,.82);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:600 15px Fredoka,sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'station/css/style.css';
    ro = new ResizeObserver(fit); ro.observe(host);
    const htmlP = fetch('station/index.html').then((r) => { if (!r.ok) throw new Error('station html ' + r.status); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('station css')); shadow.appendChild(css); });
    Promise.all([htmlP, cssP]).then(([html]) => {
      if (my !== seq) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const st = doc.getElementById('stage');
      if (!st || !window.StationGame) throw new Error('station scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      game = new StationGame({ root: shadow, seats: s.seats, lite: s.lite, admitEvery: s.admitEvery, onNotice });
      window.stationGame = game;
      ready = true;
      fit();
      requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => fn());
    }).catch((err) => {
      console.error(err);
      loadError = 'Space Station failed to load';
      ready = false;
      if (my === seq && host) { host.remove(); host = null; }
    });
  }

  LiveGame.register({
    id: 'spacestation', icon: '🛰️', audience: 'intl', custom: true,
    name: { mm: 'Space Station', en: 'Space Station' },
    music: { bpm: 118, key: 67, mode: 'major', prog: [0, 5, 3, 4], lead: 'triangle', arp: 'sine', bass: 'triangle', drums: 'groove', pad: 'sine', density: .5 },
    colors: { page: { bg: '#140c33', card: '#241552', line: '#3d2d86', btn: '#2c1b66', accent: '#3ec6ff', mute: '#c9c2f0' } },
    TX: {
      mm: {
        title: 'Space Station',
        help: '💬 Comment = လူအင်အား   🎁 Gift = ဒုံးပျံ အဆင့်မြှင့်   ❤️ = လောင်စာ',
        sayWelcome: '{name} ရေ ကြိုဆိုပါတယ်၊ ဒုံးပျံပေါ် တက်ပါ',
        sayFollow: '{name} ရေ Follow လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayShare: '{name} ရေ Share လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayFull: 'လူအင်အား ပြည့်ပါပြီ။ နောက်ပြန် ရေတွက်ပါမယ်',
        sayLiftoff: 'ဒုံးပျံ ထွက်ခွာပါပြီ။ နောက်တစ်နေရာ {planet} ပါ',
        sayArrive: 'မစ်ရှင် ပြီးပါပြီ။ {planet} ကို ကြိုဆိုပါတယ်',
        sayComment: '{name} က {text} တဲ့',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ၊ ဘူစတာ တပ်ပြီး ခေါင်းဆောင် နေရာ ရပြီ', 'ဝိုး {name}! စွမ်းအင်ဒိုင်း ဖွင့်ပြီးပါပြီ', 'အံ့သြစရာပဲ! {name} က {gift} ပို့ပေးလိုက်ပြီ']
      },
      en: {
        title: 'Space Station',
        help: '💬 Comment = board   🎁 Gift = upgrade + commander   ❤️ = fuel',
        sayWelcome: 'Welcome aboard, {name}!',
        sayFollow: 'Thanks for the follow, {name}!',
        sayShare: 'Thanks for sharing, {name}!',
        sayFull: 'Crew is full! Starting the countdown.',
        sayLiftoff: 'Liftoff! Next stop, {planet}!',
        sayArrive: 'Mission complete! Welcome to {planet}.',
        sayComment: '{name} says {text}',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Thanks {name}! Boosters on. You have a commander seat.', 'Wow {name}! Energy shield is online.', 'Incredible! {name} just sent {gift}!']
      }
    },
    comments: ['to the moon!', 'ready for launch', 'commander seat please', 'wow the stars', 'hello from orbit'],
    init(a) {
      apiRef = a;
      if (game) { game.reset(); game.applySettings(snap(a)); return; }
      if (host) { wait.push(() => { if (game) { game.reset(); game.applySettings(snap(a)); } }); return; }
      mount(a);
    },
    hide() {
      seq++; ready = false; wait.length = 0; loadError = '';
      if (game) { game.stop(); game = null; }
      if (window.stationGame && window.stationGame.stop) window.stationGame = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; if (game) game.applySettings(snap(a)); else wait.push(() => { if (game) game.applySettings(snap(a)); }); },
    someUser(a) {
      if (!game) return null;
      const list = [...game.pax.values()];
      if (!list.length) return null;
      const p = a.pick(list);
      return a.U({ id: p.id, name: p.user.nickname, pic: p.user.avatarUrl });
    },
    on(a, type, u, o) {
      apiRef = a;
      const send = (e) => whenReady(() => game.handleEvent(e));
      if (type === 'join') { send({ type: 'comment', user: userOf(u) }); a.sayWelcome(u); return; }
      if (type === 'comment') { send({ type: 'comment', user: userOf(u), comment: o.text || '' }); a.sayWelcome(u); return; }
      if (type === 'like') { send({ type: 'like', user: userOf(u), count: o.count || 1 }); a.boostMusic = Math.min(1, (a.boostMusic || 0) + 0.08); return; }
      if (type === 'follow') { send({ type: 'follow', user: userOf(u) }); return; }
      if (type === 'share') { send({ type: 'share', user: userOf(u) }); a.announce(a.say2(a.T().sayShare, { name: u.name }), 2); return; }
      if (type === 'gift') {
        send({ type: 'gift', user: userOf(u), giftName: o.name, value: o.coins, count: o.repeat || 1, tier: o.tier });
        const L = a.T();
        a.announce(a.say2(L.sayGift[o.tier] || L.sayGift[1], { name: u.name, gift: o.name }), 4 + (o.tier || 1));
        a.boostMusic = Math.min(1, 0.25 * (o.tier || 1));
        if ((o.tier || 1) >= 4) a.drop();
        if ((o.tier || 1) >= 2) a.sfx.fan(Math.min(4, o.tier));
        return;
      }
      if (type === 'fill') {
        const names = ['Nova', 'Kai', 'Mina', 'Leo', 'Aya', 'Sam', 'Rio', 'Noor', 'Eden', 'Lux', 'Pia', 'Omar', 'Hana', 'Jules'];
        const n = Math.max(4, Math.min(100, a.cfg.seats || 30));
        for (let i = 0; i < n; i++) send({ type: 'comment', user: { id: 'crewfill_' + i + '_' + Math.floor(Math.random() * 1e6), nickname: names[i % names.length] + (i >= names.length ? ' ' + i : '') } });
        return;
      }
      if (type === 'control' && o.action === 'launch') whenReady(() => game.launch());
    },
    update(a) {
      if (!cap) return;
      const cp = a.S.caption;
      const quiet = game && game.phase !== 'boarding' && game.phase !== 'full';
      if (!cp || quiet) { cap.style.display = 'none'; return; }
      cap.style.display = 'block';
      cap.textContent = '🔊 ' + cp.text;
      cap.style.fontSize = Math.max(12, Math.round((host ? host.clientWidth : 540) / 540 * 15)) + 'px';
    },
    draw(a) {
      const c = a.ctx;
      c.fillStyle = '#140c33';
      c.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#fff', 'center', 700, 4);
    }
  });
})();
