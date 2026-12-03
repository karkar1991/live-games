/* 🚂 World Train Tour — international. On-screen text is English.
   The scene lives in public/train/ and is mounted in a shadow root so its CSS
   stays off the other games. TikTok events still come through the shared engine. */
(function () {
  let game = null, host = null, cap = null, ro = null, seq = 0, ready = false, apiRef = null, loadError = '';
  const wait = [];

  function snap(a) {
    const c = a.cfg;
    return {
      seats: Math.max(5, Math.min(50, +c.seats || 30)),
      lite: !!c.lite,
      admitEvery: Math.max(1, Math.min(15, +c.admitEvery || 4))
    };
  }
  function userOf(u) { return { id: u.id, nickname: u.name, avatarUrl: u.pic || '' }; }
  function onNotice(kind, info) {
    if (!apiRef) return;
    const a = apiRef, L = a.T();
    info = info || {};
    if (kind === 'board') { if (a.sfx) a.sfx.pop(); return; }
    if (kind === 'full') { a.announce(L.sayFull, 9); if (a.sfx) a.sfx.stamp(); }
    else if (kind === 'depart') { a.announce(a.say2(L.sayDepart, { city: info.city }), 8); a.boostMusic = 1; if (a.sfx) a.sfx.whoosh(); }
    else if (kind === 'arrive') { a.announce(a.say2(L.sayArrive, { city: info.city }), 8); if (a.sfx) a.sfx.fan(3); }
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
    host.id = 'trainHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#8fd4ff';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.id = 'trainCap';
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:11%;z-index:4;display:none;background:rgba(12,32,48,.82);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:700 15px Fredoka,Trebuchet MS,sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'train/css/style.css';
    ro = new ResizeObserver(fit);
    ro.observe(host);
    const htmlP = fetch('train/index.html').then((r) => { if (!r.ok) throw new Error('train html ' + r.status); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('train css')); shadow.appendChild(css); });
    Promise.all([htmlP, cssP]).then(([html]) => {
      if (my !== seq) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const st = doc.getElementById('stage');
      if (!st || !window.TrainGame) throw new Error('train scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      game = new TrainGame({ root: shadow, seats: s.seats, lite: s.lite, admitEvery: s.admitEvery, onNotice });
      window.trainGame = game;
      ready = true;
      fit();
      requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => fn());
    }).catch((err) => {
      console.error(err);
      loadError = 'World Train Tour failed to load';
      ready = false;
      if (my === seq && host) { host.remove(); host = null; }
    });
  }

  LiveGame.register({
    id: 'train', icon: '🚂', audience: 'intl', custom: true,
    name: { mm: 'World Train Tour', en: 'World Train Tour' },
    music: { bpm: 116, key: 62, mode: 'major', prog: [0, 5, 3, 4], lead: 'triangle', arp: 'sine', bass: 'triangle', drums: 'groove', pad: 'sine', density: .48, swing: true },
    colors: { page: { bg: '#0d2433', card: '#14344a', line: '#24506e', btn: '#1a4560', accent: '#ffb703', mute: '#d5ecff' } },
    TX: {
      mm: {
        title: 'World Train Tour',
        help: 'Comment = ရထားတက်   Gift = First Class',
        sayWelcome: '{name} ရထားပေါ်ကို ကြိုဆိုပါတယ်',
        sayFollow: '{name} follow လုပ်လို့ ကျေးဇူးပါ',
        sayFull: 'ခုံပြည့်ပါပြီ။ ရထား ထွက်တော့မယ်',
        sayDepart: '{city} ကို ထွက်ခွာပါပြီ',
        sayArrive: '{city} ကို ရောက်ပါပြီ',
        sayShare: '{name} share လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayComment: '{name} ပြောတယ်။ {text}',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ။ First Class ခုံ ရပြီ', 'ဝိုး {name}! First Class ပါတီပါ', 'အံ့သြစရာပဲ! {name} က {gift} ပို့လိုက်ပြီ']
      },
      en: {
        title: 'World Train Tour',
        help: 'Comment to board · Gift for First Class',
        sayWelcome: 'Welcome aboard, {name}!',
        sayFollow: 'Thanks for the follow, {name}!',
        sayFull: 'All aboard! The train is departing.',
        sayDepart: 'Departing for {city}!',
        sayArrive: 'Arrived in {city}!',
        sayShare: 'Thanks for sharing, {name}!',
        sayComment: '{name} says {text}',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Thanks {name}! First Class is yours.', 'Wow {name}! A First Class celebration!', 'Incredible! {name} just sent {gift}!']
      }
    },
    comments: ['All aboard!', 'Window seat please', 'Next stop Paris!', 'This train is so cute', 'First class please'],
    init(a) {
      apiRef = a;
      if (game) { game.reset(); game.applySettings(snap(a)); return; }
      if (host) return;
      mount(a);
    },
    hide() {
      seq++; ready = false; wait.length = 0; loadError = '';
      if (game) { game.stop(); game = null; }
      if (window.trainGame) window.trainGame = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; const s = snap(a); whenReady(() => game.applySettings(s)); },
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
      if (type === 'like') { send({ type: 'like', user: userOf(u), count: o.count || 1 }); return; }
      if (type === 'follow') { send({ type: 'follow', user: userOf(u) }); return; }
      if (type === 'share') { send({ type: 'share', user: userOf(u) }); a.announce(a.say2(a.T().sayShare, { name: u.name }), 2); return; }
      if (type === 'gift') {
        send({ type: 'gift', user: userOf(u), giftName: o.name, value: o.v, tier: o.tier, count: 1 });
        const L = a.T();
        a.announce(a.say2(L.sayGift[o.tier] || L.sayGift[1], { name: u.name, gift: o.name }), 4 + o.tier);
        return;
      }
      if (type === 'fill') {
        const names = ['Mia', 'Leo', 'Aya', 'Noah', 'Sofia', 'Omar', 'Luca', 'Hana', 'Eli', 'Noor', 'Owen', 'Ruby', 'Kai', 'Nina'];
        const n = Math.max(4, Math.min(50, a.cfg.seats || 30));
        for (let i = 0; i < n; i++) send({ type: 'comment', user: { id: 'trainfill_' + i + '_' + Date.now(), nickname: names[i % names.length] + (i >= names.length ? ' ' + (i + 1) : '') } });
        return;
      }
      if (type === 'control' && o.action === 'launch') whenReady(() => game.launch());
      if (type === 'control' && o.action === 'reset') whenReady(() => { if (game) game.reset(); });
    },
    update(a) {
      if (!cap) return;
      const cp = a.S.caption;
      const quiet = game && game.phase !== 'boarding' && game.phase !== 'full';
      if (!cp || quiet) { cap.style.display = 'none'; return; }
      cap.style.display = 'block';
      cap.textContent = '🔊 ' + cp.text;
      cap.style.fontSize = Math.max(13, Math.round((host ? host.clientWidth : 540) / 540 * 16)) + 'px';
    },
    draw(a) {
      const c = a.ctx;
      c.fillStyle = '#8fd4ff';
      c.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#17324a', 'center', 700);
    }
  });
})();
