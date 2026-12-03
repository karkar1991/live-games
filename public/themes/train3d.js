/* 3D World Train Tour — English departures board, cartoon train, world cities. */
(function () {
  let game = null, host = null, cap = null, ro = null, seq = 0, ready = false, apiRef = null, loadError = '';
  const wait = [];
  function fonts() {
    if (document.getElementById('live3d-fonts')) return;
    const l = document.createElement('link');
    l.id = 'live3d-fonts'; l.rel = 'stylesheet'; l.href = '/live3d/fonts.css';
    document.head.appendChild(l);
  }
  function snap(a) {
    const c = a.cfg;
    return { seats: Math.max(5, Math.min(50, +c.seats || 8)), lite: !!c.lite };
  }
  function userOf(u) { return { id: u.id, nickname: u.name, avatarUrl: u.pic || '' }; }
  function onNotice(kind, info) {
    if (!apiRef) return;
    const a = apiRef, L = a.T();
    if (kind === 'full') a.announce(L.sayFull, 9);
    else if (kind === 'depart') { a.announce(a.say2(L.sayDepart, { city: info.city }), 8); a.sfx.whoosh(); }
    else if (kind === 'arrive') { a.announce(a.say2(L.sayArrive, { city: info.city }), 8); a.sfx.fan(3); }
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
    ready = false; loadError = '';
    fonts();
    const stageEl = document.getElementById('stage');
    host = document.createElement('div');
    host.id = 'train3dHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#8ec8f5';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:5%;z-index:4;display:none;background:rgba(12,32,48,.82);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:700 15px Fredoka,sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/train3d/css/style.css';
    ro = new ResizeObserver(fit); ro.observe(host);
    const htmlP = fetch('/train3d/index.html').then((r) => { if (!r.ok) throw new Error('train3d html'); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('train3d css')); shadow.appendChild(css); });
    Promise.all([htmlP, cssP, import('/train3d/js/main.js')]).then(([html, , mod]) => {
      if (my !== seq) return;
      const st = new DOMParser().parseFromString(html, 'text/html').getElementById('stage');
      if (!st || !mod.Train3DGame) throw new Error('train3d scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      game = new mod.Train3DGame({ root: shadow, seats: s.seats, lite: s.lite, onNotice });
      window.train3dGame = game;
      ready = true; fit(); requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    }).catch((err) => {
      console.error(err); loadError = '3D World Train Tour failed to load';
      if (my === seq && host) { host.remove(); host = null; }
    });
  }
  LiveGame.register({
    id: 'train3d', icon: '🚂', audience: 'intl', custom: true, maxSeats: 50,
    name: { mm: '3D World Train Tour', en: '3D World Train Tour' },
    music: { bpm: 112, key: 62, mode: 'major', prog: [0, 5, 3, 4], lead: 'triangle', arp: 'sine', bass: 'triangle', drums: 'groove', pad: 'sine', density: .45, swing: true },
    colors: { page: { bg: '#102433', card: '#16344a', line: '#24506e', btn: '#1a4560', accent: '#ffb703', mute: '#d5ecff' } },
    TX: {
      mm: {
        title: '3D World Train Tour', help: 'Comment = ရထားတက်   Gift = First Class',
        sayWelcome: '{name} ရထားပေါ်ကို ကြိုဆိုပါတယ်', sayFollow: '{name} follow လုပ်လို့ ကျေးဇူးပါ',
        sayFull: 'ခုံပြည့်ပါပြီ။ ရထား ထွက်တော့မယ်', sayDepart: '{city} ကို ထွက်ခွာပါပြီ', sayArrive: '{city} ကို ရောက်ပါပြီ',
        sayShare: '{name} share လုပ်ပေးလို့ ကျေးဇူးပါ', sayComment: '{name} ပြောတယ်။ {text}',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ။ First Class ခုံ ရပြီ', 'ဝိုး {name}! ရထား မီးတွေ လင်းပြီ', 'အံ့သြစရာပဲ! {name} က {gift} ပို့လိုက်ပြီ']
      },
      en: {
        title: '3D World Train Tour', help: 'Comment to board · Gift for First Class',
        sayWelcome: 'Welcome aboard, {name}!', sayFollow: 'Thanks for the follow, {name}!',
        sayFull: 'All aboard! The train is departing.', sayDepart: 'Departing for {city}!', sayArrive: 'Arrived in {city}!',
        sayShare: 'Thanks for sharing, {name}!', sayComment: '{name} says {text}',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Thanks {name}! First Class is yours.', 'Wow {name}! The train lit up.', 'Incredible! {name} just sent {gift}!']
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
      window.train3dGame = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; whenReady(() => game.applySettings(snap(a))); },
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
        send({ type: 'gift', user: userOf(u), giftName: o.name, diamondCount: o.v || o.coins, tier: o.tier, count: 1 });
        a.announce(a.say2(a.T().sayGift[o.tier] || a.T().sayGift[1], { name: u.name, gift: o.name }), 4 + (o.tier || 1));
        return;
      }
      if (type === 'fill') {
        const names = ['Mia', 'Leo', 'Aya', 'Noah', 'Sofia', 'Omar', 'Luca', 'Hana', 'Eli', 'Noor'];
        const n = Math.max(4, Math.min(50, a.cfg.seats || 8));
        for (let i = 0; i < n; i++) send({ type: 'comment', user: { id: 'train3dfill_' + i + '_' + Date.now(), nickname: names[i % names.length] + (i >= names.length ? ' ' + (i + 1) : '') } });
        return;
      }
      if (type === 'control' && o.action === 'launch') whenReady(() => game.launch());
      if (type === 'control' && o.action === 'reset') whenReady(() => { if (game) game.reset(); });
    },
    update(a) {
      if (!cap) return;
      const cp = a.S.caption;
      const quiet = game && game.phase !== 'boarding';
      if (!cp || quiet) { cap.style.display = 'none'; return; }
      cap.style.display = 'block';
      cap.textContent = '🔊 ' + cp.text;
    },
    draw(a) {
      a.ctx.fillStyle = '#8ec8f5';
      a.ctx.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#17324a', 'center', 700);
    }
  });
})();
