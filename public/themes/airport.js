/* ✈️ Skyline Airport — comment / join boards economy, gift gets a Premium Pass.
   The scene is the standalone airport page, mounted in a shadow root so its CSS
   stays off the other games. TikTok events still come through the shared engine. */
(function () {
  let game = null, host = null, cap = null, ro = null, seq = 0, ready = false, apiRef = null, loadError = '';
  const wait = [];

  function snap(a) {
    const c = a.cfg;
    return {
      lang: c.lang === 'en' ? 'en' : 'mm',
      seats: Math.max(5, Math.min(50, +c.seats || 30)),
      lite: !!c.lite,
      admitEvery: Math.max(1, Math.min(15, +c.admitEvery || 4))
    };
  }
  function userOf(u) { return { id: u.id, nickname: u.name, avatarUrl: u.pic || '' }; }
  function onNotice(kind, info) {
    if (!apiRef) return;
    const a = apiRef, L = a.T();
    if (kind === 'full') a.announce(L.sayFull, 9);
    else if (kind === 'depart') a.announce(a.say2(L.sayDepart, { city: info.city }), 8);
    else if (kind === 'arrive') a.announce(a.say2(L.sayArrive, { city: info.city }), 8);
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
    host.id = 'airportHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#6b4a38';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.id = 'airportCap';
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:11%;z-index:4;display:none;background:rgba(0,0,0,.72);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:600 15px Fredoka,"Noto Sans Myanmar",sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'airport/css/style.css';
    const noto = document.createElement('link'); noto.rel = 'stylesheet'; noto.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@500;700&display=swap';
    shadow.appendChild(noto);
    ro = new ResizeObserver(fit); ro.observe(host);
    const htmlP = fetch('airport/index.html').then((r) => { if (!r.ok) throw new Error('airport html ' + r.status); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('airport css')); shadow.appendChild(css); });
    Promise.all([htmlP, cssP]).then(([html]) => {
      if (my !== seq) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const st = doc.getElementById('stage');
      if (!st || !window.AirportGame) throw new Error('airport scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      game = new AirportGame({ root: shadow, seats: s.seats, lang: s.lang, lite: s.lite, admitEvery: s.admitEvery, onNotice });
      window.game = game;
      ready = true;
      fit();
      requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => fn());
    }).catch((err) => {
      console.error(err);
      loadError = 'Airport failed to load';
      ready = false;
      if (my === seq && host) { host.remove(); host = null; }
    });
  }

  LiveGame.register({
    id: 'airport', icon: '✈️', audience: 'intl', custom: true,
    name: { mm: 'လေဆိပ် ဘုတ်တက်', en: 'Airport Boarding' },
    music: { bpm: 108, key: 60, mode: 'major', prog: [0, 4, 5, 3], lead: 'triangle', arp: 'sine', bass: 'triangle', drums: 'groove', pad: 'sine', density: .42 },
    colors: { page: { bg: '#101c3a', card: '#17274d', line: '#2a3b66', btn: '#1d315f', accent: '#f3c64d', mute: '#b7c6ea' } },
    TX: {
      mm: {
        title: 'လေဆိပ် ဘုတ်တက်',
        help: '💬 Comment = ဘုတ်တက်   🎁 Gift = Premium   ❤️ = အသည်း',
        sayFull: 'ဂိတ်ပိတ်ပါပြီ! လေယာဉ် ထွက်ခွာတော့မယ်',
        sayDepart: '{city} ကို ထွက်ခွာပါပြီ',
        sayArrive: '{city} ကို ရောက်ပါပြီ',
        sayShare: '{name} ရေ Share လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ၊ Premium Pass ရပြီ', 'ဝိုး {name}! Business ခုံ ရပြီ', 'အံ့သြစရာပဲ! {name} က {gift} ပို့ပေးလိုက်ပြီ']
      },
      en: {
        title: 'Airport Boarding',
        help: '💬 Comment = board   🎁 Gift = Premium Pass   ❤️ = hearts',
        sayFull: 'Gate closed! Prepare for take-off.',
        sayDepart: 'Departing for {city}!',
        sayArrive: 'Arrived in {city}!',
        sayShare: 'Thanks for sharing, {name}!',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Thanks {name}! You have a Premium Pass.', 'Wow {name}! Business class is yours.', 'Incredible! {name} just sent {gift}!']
      }
    },
    comments: ['take me with you ✈️', 'window seat pls', 'မင်္ဂလာပါ', 'ပျံကြမယ်', 'hello from Yangon'],
    init(a) {
      apiRef = a;
      if (game) { game.reset(); game.applySettings(snap(a)); return; }
      if (host) return;
      mount(a);
    },
    hide() {
      seq++; ready = false; wait.length = 0; loadError = '';
      if (game) { game.stop(); game = null; }
      if (window.game && window.game.stop) window.game = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; if (game) game.applySettings(snap(a)); },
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
        send({ type: 'gift', user: userOf(u), giftName: o.name, value: o.coins, count: o.repeat || 1 });
        const L = a.T();
        a.announce(a.say2(L.sayGift[o.tier] || L.sayGift[1], { name: u.name, gift: o.name }), 4 + o.tier);
        return;
      }
      if (type === 'fill') {
        const names = ['MgMg', 'Su Su', 'Ko Aung', 'Thiri', 'Jessi', 'Tom', 'Aye Aye', 'Nilar', 'Leo', 'Mia', 'Phyo', 'Sandy', 'Emma', 'Jay'];
        const n = Math.max(4, Math.min(50, a.cfg.seats || 30));
        for (let i = 0; i < n; i++) send({ type: 'comment', user: { id: 'airfill_' + i + '_' + Math.floor(Math.random() * 1e6), nickname: names[i % names.length] + (i >= names.length ? i : '') } });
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
      cap.style.top = 'auto';
      cap.style.bottom = '11%';
      cap.textContent = '🔊 ' + cp.text;
      cap.style.fontSize = Math.max(12, Math.round((host ? host.clientWidth : 540) / 540 * 15)) + 'px';
    },
    draw(a) {
      const c = a.ctx;
      c.fillStyle = '#6b4a38';
      c.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#fff', 'center', 700, 4);
    }
  });
})();
