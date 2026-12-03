/* 3D Talent Show — mounts the shared-three theatre. Screen copy stays English. */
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
    return { seats: Math.max(5, Math.min(24, +c.seats || 8)), lite: !!c.lite };
  }
  function userOf(u) { return { id: u.id, nickname: u.name, avatarUrl: u.pic || '' }; }
  function onNotice(kind, info) {
    if (!apiRef) return;
    const a = apiRef, L = a.T();
    if (kind === 'yes') { a.sfx.fan(3); a.announce(a.say2(L.sayYes, { name: info.name }), 6); }
    else if (kind === 'buzzer') { a.sfx.boom(); a.sfx.fan(4); a.announce(a.say2(L.sayBuzzer, { name: info.name }), 8); a.drop(); }
    else if (kind === 'judge') { a.sfx.fan(4); a.announce(a.say2(L.sayJudge, { name: info.name }), 8); }
    else if (kind === 'final') { a.sfx.fan(4); a.announce(L.sayFinal, 9); }
    else if (kind === 'like') a.boostMusic = Math.min(1, (a.boostMusic || 0) + 0.05);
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
    host.id = 'talent3dHost';
    host.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:#140818';
    stageEl.appendChild(host);
    cap = document.createElement('div');
    cap.style.cssText = 'position:absolute;left:4%;right:4%;bottom:8%;z-index:4;display:none;background:rgba(20,8,24,.82);color:#fff;border-radius:999px;padding:.45em .8em;text-align:center;font:600 15px Fredoka,sans-serif;pointer-events:none';
    stageEl.appendChild(cap);
    const shadow = host.attachShadow({ mode: 'open' });
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/talent3d/css/style.css';
    ro = new ResizeObserver(fit); ro.observe(host);
    const htmlP = fetch('/talent3d/index.html').then((r) => { if (!r.ok) throw new Error('talent3d html'); return r.text(); });
    const cssP = new Promise((resolve, reject) => { css.onload = () => resolve(); css.onerror = () => reject(new Error('talent3d css')); shadow.appendChild(css); });
    Promise.all([htmlP, cssP, import('/talent3d/js/main.js')]).then(([html, , mod]) => {
      if (my !== seq) return;
      const st = new DOMParser().parseFromString(html, 'text/html').getElementById('stage');
      if (!st || !mod.Talent3DGame) throw new Error('talent3d scene missing');
      shadow.appendChild(st);
      const s = snap(a);
      const demo = /[?&]demo=1(?:&|$)/.test(location.search);
      game = new mod.Talent3DGame({ root: shadow, seats: s.seats, lite: s.lite, demo, onNotice });
      window.talent3dGame = game;
      ready = true; fit(); requestAnimationFrame(fit);
      wait.splice(0).forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    }).catch((err) => {
      console.error(err); loadError = '3D Talent Show failed to load';
      if (my === seq && host) { host.remove(); host = null; }
    });
  }
  LiveGame.register({
    id: 'talent', icon: '🌟', audience: 'intl', custom: true, maxSeats: 24,
    name: { mm: '3D Talent Show', en: '3D Talent Show' },
    music: { bpm: 118, key: 67, mode: 'major', prog: [0, 5, 3, 4], lead: 'triangle', arp: 'square', bass: 'triangle', drums: 'groove', pad: 'sine', density: .42 },
    colors: { page: { bg: '#140818', card: '#241433', line: '#3d2a55', btn: '#2a1844', accent: '#f5c542', mute: '#e6d4ff' } },
    TX: {
      mm: {
        title: '3D Talent Show',
        help: 'Join = ပရိသတ် · Comment = နားထောင် · Like = လက်ခုပ်',
        sayWelcome: '{name} ရေ ကြိုဆိုပါတယ်',
        sayFollow: '{name} ရေ Follow လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayShare: '{name} ရေ Share လုပ်ပေးလို့ ကျေးဇူးပါ',
        sayYes: '{name} ကို ဒိုင် သုံးယောက်လုံး YES ပေးလိုက်ပြီ',
        sayBuzzer: '{name} Golden Buzzer ရသွားပြီ',
        sayJudge: '{name} ဒိုင် ဖြစ်သွားပြီ',
        sayFinal: 'Grand Final စပါပြီ',
        sayComment: '{name} က {text} တဲ့',
        sayGift: ['', '{name} ရေ {gift} အတွက် ကျေးဇူးပါ', '{name} ရေ ကျေးဇူးပါ။ ဒိုင်တွေ YES ပါ', 'ဝိုး {name}! Golden Buzzer!', 'အံ့သြစရာပဲ! {name} ဒိုင် ဖြစ်သွားပြီ']
      },
      en: {
        title: '3D Talent Show',
        help: 'Join sits · Comment auditions · Like = applause',
        sayWelcome: 'Welcome, {name}!',
        sayFollow: 'Thanks for the follow, {name}!',
        sayShare: 'Thanks for sharing, {name}!',
        sayYes: 'That is a yes from all three judges, {name}!',
        sayBuzzer: '{name} hit the Golden Buzzer!',
        sayJudge: '{name} is a judge now!',
        sayFinal: 'Grand Final! Golden Buzzer winners, take a bow.',
        sayComment: '{name} says {text}',
        sayGift: ['', 'Thank you {name} for the {gift}!', 'Yes! Thank you {name}!', 'Golden Buzzer for {name}!', '{name} is on the judging panel!']
      }
    },
    comments: ['\u{1F44D}', '\u{1F44E}', 'I want to audition', 'bravo', 'hello from London', 'sing it'],
    init(a) {
      apiRef = a;
      if (game) { game.reset(); game.applySettings(snap(a)); return; }
      if (host) { wait.push(() => { if (game) { game.reset(); game.applySettings(snap(a)); } }); return; }
      mount(a);
    },
    hide() {
      seq++; ready = false; wait.length = 0; loadError = '';
      if (game) { game.stop(); game = null; }
      window.talent3dGame = null;
      if (ro) { ro.disconnect(); ro = null; }
      if (host) { host.remove(); host = null; }
      if (cap) { cap.remove(); cap = null; }
    },
    onSettings(a) { apiRef = a; if (game) game.applySettings(snap(a)); else wait.push(() => { if (game) game.applySettings(snap(a)); }); },
    someUser() {
      if (!game || !game.pax) return null;
      const list = [...game.pax.values()];
      if (!list.length) return null;
      const p = list[Math.floor(Math.random() * list.length)];
      return apiRef ? apiRef.U({ id: p.id, name: p.user.nickname }) : null;
    },
    on(a, type, u, o) {
      apiRef = a;
      const send = (e) => whenReady(() => game.handleEvent(e));
      if (type === 'join') { send({ type: 'join', user: userOf(u) }); a.sayWelcome(u); return; }
      if (type === 'comment') { send({ type: 'comment', user: userOf(u), comment: o.text || '' }); return; }
      if (type === 'like') { send({ type: 'like', user: userOf(u), count: o.count || 1 }); return; }
      if (type === 'follow') { send({ type: 'follow', user: userOf(u) }); return; }
      if (type === 'share') { send({ type: 'share', user: userOf(u) }); a.announce(a.say2(a.T().sayShare, { name: u.name }), 2); return; }
      if (type === 'gift') {
        send({ type: 'gift', user: userOf(u), giftName: o.name, diamondCount: o.v || o.coins, tier: o.tier });
        const L = a.T();
        a.announce(a.say2(L.sayGift[o.tier] || L.sayGift[1], { name: u.name, gift: o.name }), 4 + (o.tier || 1));
        a.boostMusic = Math.min(1, 0.22 * (o.tier || 1));
        return;
      }
      if (type === 'fill') {
        const names = ['Mia', 'Leo', 'Emma', 'Jay', 'Nina', 'Omar', 'Sue', 'Kai'];
        for (let i = 0; i < 6; i++) send({ type: 'join', user: { id: 'talentfill_' + i + '_' + Math.floor(Math.random() * 1e6), nickname: names[i] } });
        for (let i = 0; i < 4; i++) send({ type: 'comment', user: { id: 'talentq_' + i + '_' + Math.floor(Math.random() * 1e6), nickname: names[i] + ' Q' }, comment: 'audition' });
        return;
      }
      if (type === 'control' && o.action === 'launch') whenReady(() => game.launch());
    },
    update(a) {
      if (!cap) return;
      const cp = a.S.caption;
      if (!cp) { cap.style.display = 'none'; return; }
      cap.style.display = 'block';
      cap.textContent = cp.text;
    },
    draw(a) {
      a.ctx.fillStyle = '#140818';
      a.ctx.fillRect(0, 0, a.W, a.H);
      if (loadError) a.txt(loadError, a.W / 2, 480, 22, '#fff', 'center', 700);
    }
  });
})();
