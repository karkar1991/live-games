/* 3D Space Station — the vendored Three.js prototype, mounted like the airport game.
   Screen copy stays English. Voice follows the language setting. */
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
    return { seats: Math.max(5, Math.min(50, +c.seats || 20)), lite: !!c.lite };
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
    ready = false; loadError = '';
    fonts();
    const stageEl = document.getElementById('stage');
    host = document.createElement('div');
    host.id = 'station3dHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#07111f';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.id = 'station3dCap';
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:6%;z-index:4;display:none;background:rgba(8,16,40,.82);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:600 15px Fredoka,sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/station3d/css/style.css';
    ro = new ResizeObserver(fit); ro.observe(host);
    const htmlP = fetch('/station3d/index.html').then((r) => { if (!r.ok) throw new Error('station3d html ' + r.status); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('station3d css')); shadow.appendChild(css); });
    const modP = import('/station3d/js/main.js');
    Promise.all([htmlP, cssP, modP]).then(([html, , mod]) => {
      if (my !== seq) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const st = doc.getElementById('stage');
      if (!st || !mod.Station3DGame) throw new Error('station3d scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      game = new mod.Station3DGame({ root: shadow, seats: s.seats, lite: s.lite, onNotice });
      window.station3dGame = game;
      ready = true;
      fit();
      requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    }).catch((err) => {
      console.error(err);
      loadError = '3D Space Station failed to load';
      ready = false;
      if (my === seq && host) { host.remove(); host = null; }
    });
  }

  LiveGame.register({
    id: 'spacestation3d', icon: '🛰️', audience: 'intl', custom: true, maxSeats: 50,
    name: { mm: '3D Space Station', en: '3D Space Station' },
    music: { bpm: 118, key: 67, mode: 'major', prog: [0, 5, 3, 4], lead: 'triangle', arp: 'sine', bass: 'triangle', drums: 'groove', pad: 'sine', density: .5 },
    colors: { page: { bg: '#07111f', card: '#14203a', line: '#24345a', btn: '#1a2744', accent: '#3ec6ff', mute: '#c9d7f5' } },
    TX: {
      mm: {
        title: '3D Space Station',
        help: '💬 Comment = လူအင်အား   🎁 Gift = ဒုံးပျံ အဆင့်   ❤️ = လောင်စာ',
        sayWelcome: '{name} ရေ ကြိုဆိုပါတယ်၊ ဒုံးပျံပေါ် တက်ပါ',
        sayFollow: '{name} ရေ Follow လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayShare: '{name} ရေ Share လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayFull: 'လူအင်အား ပြည့်ပါပြီ။ နောက်ပြန် ရေတွက်ပါမယ်',
        sayLiftoff: 'ဒုံးပျံ ထွက်ခွာပါပြီ။ နောက်တစ်နေရာ {planet} ပါ',
        sayArrive: 'မစ်ရှင် ပြီးပါပြီ။ {planet} ကို ကြိုဆိုပါတယ်',
        sayComment: '{name} က {text} တဲ့',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ၊ ဘူစတာ တပ်ပြီး ခေါင်းဆောင် နေရာ ရပြီ', 'ဝိုး {name}! ရွှေတောင်ပံ ဖွင့်ပြီးပါပြီ', 'အံ့သြစရာပဲ! {name} က {gift} ပို့ပေးလိုက်ပြီ']
      },
      en: {
        title: '3D Space Station',
        help: '💬 Comment = board   🎁 Gift = upgrade + commander   ❤️ = fuel',
        sayWelcome: 'Welcome aboard, {name}!',
        sayFollow: 'Thanks for the follow, {name}!',
        sayShare: 'Thanks for sharing, {name}!',
        sayFull: 'Crew is full! Starting the countdown.',
        sayLiftoff: 'Liftoff! Next stop, {planet}!',
        sayArrive: 'Mission complete! Welcome to {planet}.',
        sayComment: '{name} says {text}',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Thanks {name}! Boosters on. You have a commander seat.', 'Wow {name}! Gold wings are online.', 'Incredible! {name} just sent {gift}!']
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
      window.station3dGame = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; if (game) game.applySettings(snap(a)); else wait.push(() => { if (game) game.applySettings(snap(a)); }); },
    someUser(a) {
      if (!game || !game.pax) return null;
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
        send({ type: 'gift', user: userOf(u), giftName: o.name, diamondCount: o.v || o.coins, count: 1, tier: o.tier });
        const L = a.T();
        a.announce(a.say2(L.sayGift[o.tier] || L.sayGift[1], { name: u.name, gift: o.name }), 4 + (o.tier || 1));
        a.boostMusic = Math.min(1, 0.25 * (o.tier || 1));
        if ((o.tier || 1) >= 4) a.drop();
        if ((o.tier || 1) >= 2) a.sfx.fan(Math.min(4, o.tier));
        return;
      }
      if (type === 'fill') {
        const names = ['Nova', 'Kai', 'Mina', 'Leo', 'Aya', 'Sam', 'Rio', 'Noor', 'Eden', 'Lux', 'Pia', 'Omar'];
        const n = Math.max(4, Math.min(50, a.cfg.seats || 20));
        for (let i = 0; i < n; i++) send({ type: 'comment', user: { id: 'crew3d_' + i + '_' + Math.floor(Math.random() * 1e6), nickname: names[i % names.length] + (i >= names.length ? ' ' + i : '') } });
        return;
      }
      if (type === 'control' && o.action === 'launch') whenReady(() => game.launch());
      if (type === 'control' && o.action === 'reset') whenReady(() => { if (game) game.reset(); });
    },
    update(a) {
      if (!cap) return;
      const cp = a.S.caption;
      const quiet = game && game.phase !== 'boarding' && game.phase !== 'countdown';
      if (!cp || quiet) { cap.style.display = 'none'; return; }
      cap.style.display = 'block';
      cap.textContent = '🔊 ' + cp.text;
    },
    draw(a) {
      const c = a.ctx;
      c.fillStyle = '#07111f';
      c.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#fff', 'center', 700);
    }
  });
})();
