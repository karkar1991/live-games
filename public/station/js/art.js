/* Space Station artwork — inline SVG only, no external images.
   Namespaced as StationArt so it does not clash with the airport game's Art. */
(function (global) {
  const Art = {};

  /* Planet graphic is centered on 0,0 with a body radius of about 100.
     uid keeps clip-path ids unique when the pad and the landing view are both on screen. */
  Art.planetGroup = function (id, uid) {
    const clip = uid + '-' + id;
    const mask = `<defs><clipPath id="${clip}"><circle cx="0" cy="0" r="100"/></clipPath></defs>`;
    if (id === 'moon') {
      return `<g>${mask}
        <g clip-path="url(#${clip})">
          <circle r="100" fill="#e7eef6"/>
          <circle cx="-36" cy="-28" r="26" fill="#c5d0dc"/>
          <circle cx="-28" cy="-22" r="10" fill="#d5dee8"/>
          <circle cx="32" cy="24" r="22" fill="#c9d3e0"/>
          <circle cx="-8" cy="46" r="14" fill="#d0d8e4"/>
          <circle cx="48" cy="-36" r="16" fill="#c3ceda"/>
          <circle cx="10" cy="-50" r="9" fill="#d5dee8"/>
          <circle cx="-55" cy="30" r="11" fill="#d7e0ea"/>
          <path d="M-70 -20 Q-10 -70 60 -30" fill="none" stroke="#fff" stroke-width="8" opacity=".35"/>
        </g></g>`;
    }
    if (id === 'mars') {
      return `<g>${mask}
        <g clip-path="url(#${clip})">
          <circle r="100" fill="#e36a3c"/>
          <ellipse cx="-20" cy="10" rx="70" ry="46" fill="#c4482c"/>
          <ellipse cx="30" cy="36" rx="40" ry="22" fill="#f08a55"/>
          <ellipse cx="0" cy="-78" rx="54" ry="18" fill="#fff6ee"/>
          <circle cx="-40" cy="40" r="8" fill="#a33a24"/>
          <circle cx="20" cy="-10" r="6" fill="#ffd0b0" opacity=".7"/>
          <circle cx="55" cy="20" r="5" fill="#a33a24"/>
        </g></g>`;
    }
    if (id === 'jupiter') {
      return `<g>${mask}
        <g clip-path="url(#${clip})">
          <circle r="100" fill="#f0c48a"/>
          <rect x="-100" y="-100" width="200" height="28" fill="#f7e2c0"/>
          <rect x="-100" y="-72" width="200" height="22" fill="#e08a3a"/>
          <rect x="-100" y="-50" width="200" height="36" fill="#f6d7a4"/>
          <rect x="-100" y="-14" width="200" height="18" fill="#c46a32"/>
          <rect x="-100" y="4" width="200" height="30" fill="#f3c98a"/>
          <rect x="-100" y="34" width="200" height="16" fill="#dd7d45"/>
          <rect x="-100" y="50" width="200" height="50" fill="#f6dcb0"/>
          <ellipse cx="36" cy="8" rx="30" ry="16" fill="#d24a3a"/>
          <ellipse cx="32" cy="8" rx="14" ry="8" fill="#e87868" opacity=".8"/>
        </g></g>`;
    }
    if (id === 'saturn') {
      return `<g>
        <path d="M-175,-8 A175,40 0 0 1 175,-8" fill="none" stroke="#e2c56a" stroke-width="16" stroke-linecap="round"/>
        <path d="M-160,-2 A160,28 0 0 1 160,-2" fill="none" stroke="#fff1c2" stroke-width="6" opacity=".8"/>
        ${mask}
        <g clip-path="url(#${clip})">
          <circle r="100" fill="#f6e3a6"/>
          <rect x="-100" y="-30" width="200" height="16" fill="#f3d48a"/>
          <rect x="-100" y="10" width="200" height="12" fill="#e6c56b"/>
          <rect x="-100" y="36" width="200" height="18" fill="#fff6d4" opacity=".7"/>
        </g>
        <path d="M-175,6 A175,40 0 0 0 175,6" fill="none" stroke="#ffe7a8" stroke-width="16" stroke-linecap="round"/>
        <path d="M-150,8 A150,26 0 0 0 150,8" fill="none" stroke="#f0d48a" stroke-width="5" opacity=".9"/>
      </g>`;
    }
    if (id === 'neptune') {
      return `<g>${mask}
        <g clip-path="url(#${clip})">
          <circle r="100" fill="#2f6dff"/>
          <ellipse cx="0" cy="20" rx="100" ry="30" fill="#1d4ed0" opacity=".85"/>
          <ellipse cx="-10" cy="-16" rx="36" ry="18" fill="#f4fbff"/>
          <ellipse cx="-16" cy="-18" rx="16" ry="8" fill="#b9dcff"/>
          <circle cx="40" cy="40" r="10" fill="#7eb6ff" opacity=".8"/>
          <circle cx="-50" cy="30" r="6" fill="#9fd0ff"/>
        </g>
        <ellipse cx="0" cy="8" rx="150" ry="18" fill="none" stroke="#bfe6ff" stroke-width="4" opacity=".7"/>
      </g>`;
    }
    /* venus */
    return `<g>${mask}
      <g clip-path="url(#${clip})">
        <circle r="100" fill="#ffb07c"/>
        <ellipse cx="-20" cy="-20" rx="70" ry="28" fill="#ffe1c4"/>
        <ellipse cx="30" cy="16" rx="60" ry="24" fill="#ffc8a0"/>
        <ellipse cx="-10" cy="48" rx="66" ry="22" fill="#fff0e0" opacity=".9"/>
        <ellipse cx="10" cy="-55" rx="40" ry="16" fill="#ffd0e0"/>
      </g></g>`;
  };

  Art.PLANETS = [
    { id: 'moon', name: 'MOON', flight: 'SS-101', bay: 'A1', accent: '#6d7cff', sky: ['#24306e', '#b7dcff'], ground: '#d5dee8', wash: '#9fb4ce' },
    { id: 'mars', name: 'MARS', flight: 'SS-214', bay: 'B3', accent: '#e24b2a', sky: ['#ff6a3d', '#ffd3ae'], ground: '#e07a48', wash: '#c4482c' },
    { id: 'jupiter', name: 'JUPITER', flight: 'SS-330', bay: 'C2', accent: '#e07a2f', sky: ['#ff9a3c', '#ffe6bf'], ground: '#f0c48a', wash: '#e08a3a' },
    { id: 'saturn', name: 'SATURN', flight: 'SS-406', bay: 'D4', accent: '#e2a317', sky: ['#f0c14e', '#fff3cc'], ground: '#f6e3a8', wash: '#e6c56b' },
    { id: 'neptune', name: 'NEPTUNE', flight: 'SS-518', bay: 'E2', accent: '#2f6bff', sky: ['#1d4ed8', '#9aebff'], ground: '#7ec8ff', wash: '#1d4ed0' },
    { id: 'venus', name: 'VENUS', flight: 'SS-627', bay: 'F1', accent: '#e06a8a', sky: ['#ff7aa2', '#ffe3cc'], ground: '#ffc29a', wash: '#ffb07c' }
  ];

  function stars(n, area) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 97 + 40) % area.w;
      const y = (i * 53 + 18) % area.h;
      const r = i % 4 === 0 ? 3 : 1.6;
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${i % 3 === 0 ? .95 : .65}"/>`;
    }
    return s;
  }

  Art.scene = function (planet) {
    const sky = planet.sky;
    return `<svg viewBox="0 0 1080 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sc-sky-${planet.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="480" fill="url(#sc-sky-${planet.id})"/>
      ${stars(28, { w: 1080, h: 360 })}
      <g transform="translate(250 175) scale(1.45)">${Art.planetGroup(planet.id, 'sc')}</g>
      ${planet.id === 'moon' ? '<circle cx="470" cy="78" r="26" fill="#3d8cff"/><circle cx="460" cy="72" r="10" fill="#7dffa0"/><circle cx="482" cy="84" r="6" fill="#cfe6ff"/>' : ''}
      ${planet.id === 'mars' ? '<circle cx="470" cy="70" r="7" fill="#ffe1c4"/><circle cx="500" cy="96" r="4" fill="#fff"/>' : ''}
      <g>
        <ellipse cx="860" cy="78" rx="150" ry="34" fill="none" stroke="#f7fbff" stroke-width="12"/>
        <ellipse cx="860" cy="78" rx="150" ry="34" fill="none" stroke="#7ee0ff" stroke-width="4"/>
        <rect x="800" y="62" width="34" height="26" rx="6" fill="#ffe14a"/>
        <rect x="900" y="66" width="28" height="20" rx="5" fill="#ff5d73"/>
        <rect x="960" y="70" width="22" height="16" rx="4" fill="#3ec6ff"/>
      </g>
      <rect x="0" y="392" width="1080" height="88" fill="#d5e4f2"/>
      <rect x="0" y="392" width="1080" height="14" fill="#8eabc4"/>
      <g>
        <rect x="620" y="150" width="26" height="250" rx="6" fill="#f7fbff"/>
        <rect x="612" y="142" width="70" height="18" rx="5" fill="#ff5d73"/>
        <rect x="646" y="210" width="120" height="12" rx="4" fill="#8eabc4"/>
        <rect x="646" y="300" width="90" height="10" rx="4" fill="#8eabc4"/>
        <circle cx="633" cy="250" r="6" fill="#3ec6ff"/>
        <circle cx="633" cy="280" r="6" fill="#ffe14a"/>
      </g>
      <g>
        <rect x="760" y="368" width="230" height="28" rx="6" fill="#3e516c"/>
        <rect x="790" y="396" width="170" height="18" fill="#2c3c54"/>
        <g fill="#ffe14a"><rect x="770" y="378" width="22" height="8"/><rect x="810" y="378" width="22" height="8"/><rect x="850" y="378" width="22" height="8"/><rect x="890" y="378" width="22" height="8"/><rect x="930" y="378" width="22" height="8"/></g>
      </g>
    </svg>`;
  };

  Art.frame = `<svg viewBox="0 0 1080 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="1064" height="464" rx="18" fill="none" stroke="#d9f4ff" stroke-width="10"/>
    <rect x="0" y="0" width="1080" height="480" rx="22" fill="none" stroke="#1a3a66" stroke-width="16"/>
  </svg>`;

  Art.surface = function (planet) {
    const g = planet.ground;
    return `<svg viewBox="0 0 1080 1920" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sf-sky-${planet.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${planet.sky[0]}"/><stop offset=".55" stop-color="${planet.sky[1]}"/><stop offset="1" stop-color="${g}"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#sf-sky-${planet.id})"/>
      ${stars(36, { w: 1080, h: 700 })}
      <g transform="translate(540 300) scale(2.15)">${Art.planetGroup(planet.id, 'sf')}</g>
      ${planet.id === 'moon' ? '<circle cx="250" cy="120" r="36" fill="#3d8cff"/><circle cx="236" cy="112" r="14" fill="#7dffa0"/><circle cx="268" cy="128" r="8" fill="#dcecff"/>' : ''}
      <rect x="0" y="1680" width="1080" height="240" fill="${g}"/>
      <path d="M0 1720 Q180 1640 360 1720 T720 1700 T1080 1730 L1080 1920 L0 1920Z" fill="${planet.wash}"/>
      ${planet.id === 'moon' ? '<ellipse cx="180" cy="1800" rx="70" ry="22" fill="#c5d0dc"/><ellipse cx="860" cy="1840" rx="90" ry="26" fill="#c5d0dc"/>' : ''}
      ${planet.id === 'mars' ? '<path d="M80 1760 l70 -80 70 80Z" fill="#c4482c"/><path d="M820 1780 l90 -110 90 110Z" fill="#a33a24"/>' : ''}
      ${planet.id === 'jupiter' ? '<ellipse cx="200" cy="1760" rx="120" ry="30" fill="#fff" opacity=".85"/><ellipse cx="880" cy="1800" rx="140" ry="34" fill="#fff" opacity=".75"/>' : ''}
      ${planet.id === 'saturn' ? '<path d="M60 1800 l40 -70 40 70Z" fill="#fff6d4"/><path d="M900 1820 l50 -90 50 90Z" fill="#fff"/>' : ''}
      ${planet.id === 'neptune' ? '<path d="M120 1860 l30 -120 30 120Z" fill="#e8f7ff"/><path d="M860 1860 l40 -150 40 150Z" fill="#fff"/>' : ''}
      ${planet.id === 'venus' ? '<ellipse cx="200" cy="1760" rx="150" ry="36" fill="#fff" opacity=".7"/><ellipse cx="860" cy="1800" rx="160" ry="40" fill="#ffe1c4" opacity=".8"/>' : ''}
    </svg>`;
  };

  Art.rocket = function (o) {
    o = o || {};
    const gold = !!o.gold;
    const fancy = !!o.paint && !gold;
    const boost = o.boosters || 0;
    const shield = !!o.shield;
    const body = gold ? '#ffe08a' : '#f7fbff';
    const shade = gold ? '#e2b03a' : '#c5d7ee';
    const nose = gold ? '#fff6d2' : '#ff5d73';
    const stripe = gold ? '#fff' : (fancy ? '#3ec6ff' : '#9adfff');
    const fin = gold ? '#f0b429' : '#ff7a8a';
    let boosters = '';
    if (boost >= 1) {
      const h = boost >= 2 ? 220 : 150;
      const y = 468 - h;
      const col = gold ? '#f0b429' : '#ff8a4a';
      const col2 = gold ? '#fff1c2' : '#ffd0a8';
      boosters = `<g>
        <rect x="16" y="${y}" width="48" height="${h}" rx="24" fill="${col}"/>
        <rect x="216" y="${y}" width="48" height="${h}" rx="24" fill="${col}"/>
        <rect x="26" y="${y + 16}" width="28" height="${Math.max(40, h - 48)}" rx="14" fill="${col2}"/>
        <rect x="226" y="${y + 16}" width="28" height="${Math.max(40, h - 48)}" rx="14" fill="${col2}"/>
        <path d="M26 ${y + h - 4} Q40 ${y + h + 40} 54 ${y + h - 4}" fill="#ffcf4a"/>
        <path d="M226 ${y + h - 4} Q240 ${y + h + 40} 254 ${y + h - 4}" fill="#ffcf4a"/>
      </g>`;
    }
    const shieldSvg = shield
      ? '<ellipse cx="140" cy="270" rx="134" ry="220" fill="#7af0ff" opacity=".16" stroke="#d9fbff" stroke-width="7"/>'
      : '';
    const dots = fancy
      ? '<g fill="#ff5d73"><circle cx="116" cy="330" r="7"/><circle cx="140" cy="348" r="7"/><circle cx="164" cy="330" r="7"/></g>'
      : '';
    const star = gold
      ? '<path d="M140 312 l9 18 20 3 -15 13 5 20 -19 -11 -19 11 5 -20 -15 -13 20 -3z" fill="#fff"/>'
      : '';
    return `<svg class="rocket-svg" viewBox="0 0 280 560" xmlns="http://www.w3.org/2000/svg">
      ${shieldSvg}
      ${boosters}
      <path d="M86 400 L36 492 L104 448 Z" fill="${fin}"/>
      <path d="M194 400 L244 492 L176 448 Z" fill="${fin}"/>
      <path d="M98 176 Q98 150 140 150 Q182 150 182 176 L182 430 Q182 468 140 468 Q98 468 98 430 Z" fill="${body}"/>
      <path d="M98 176 Q98 150 140 150 L140 468 Q98 468 98 430 Z" fill="${shade}" opacity=".45"/>
      <path d="M102 186 Q140 36 178 186 Q164 162 140 162 Q116 162 102 186Z" fill="${nose}"/>
      <path d="M124 162 Q140 78 140 162Z" fill="#fff" opacity=".45"/>
      <circle cx="140" cy="214" r="30" fill="#16324f"/>
      <circle cx="140" cy="214" r="22" fill="#8fe8ff"/>
      <circle cx="130" cy="206" r="7" fill="#fff" opacity=".85"/>
      <rect x="98" y="268" width="84" height="20" fill="${stripe}"/>
      ${fancy ? '<rect x="98" y="294" width="84" height="12" fill="#ffe14a"/>' : ''}
      ${dots}
      ${star}
      <rect x="112" y="452" width="56" height="20" rx="6" fill="#243056"/>
      <g class="flame">
        <path d="M116 472 Q140 548 164 472 Q150 508 140 534 Q130 508 116 472Z" fill="#ffcf4a"/>
        <path d="M126 472 Q140 522 154 472 Q146 496 140 512 Q134 496 126 472Z" fill="#fff6d0"/>
      </g>
    </svg>`;
  };

  Art.suit = function (premium) {
    const suit = premium ? '#ffe08a' : '#f7fbff';
    const trim = premium ? '#f0b429' : '#3ec6ff';
    const boot = '#243056';
    return `<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg">
      <g class="leg legL"><rect x="28" y="78" width="16" height="40" rx="8" fill="${suit}"/><rect x="30" y="86" width="12" height="8" rx="3" fill="${trim}"/><ellipse cx="36" cy="120" rx="14" ry="7" fill="${boot}"/></g>
      <g class="leg legR"><rect x="56" y="78" width="16" height="40" rx="8" fill="${suit}"/><rect x="58" y="86" width="12" height="8" rx="3" fill="${trim}"/><ellipse cx="64" cy="120" rx="14" ry="7" fill="${boot}"/></g>
      <g class="arm-w armWL"><rect x="6" y="34" width="14" height="42" rx="7" fill="${suit}"/><circle cx="13" cy="78" r="8" fill="#ffe1c4"/></g>
      <g class="arm-w armWR"><rect x="80" y="34" width="14" height="42" rx="7" fill="${suit}"/><circle cx="87" cy="78" r="8" fill="#ffe1c4"/></g>
      <rect x="22" y="28" width="56" height="60" rx="20" fill="${suit}"/>
      <rect x="30" y="44" width="40" height="12" rx="6" fill="${trim}"/>
      <circle cx="50" cy="70" r="7" fill="${premium ? '#fff' : '#16324f'}"/>
      <rect x="38" y="22" width="24" height="12" rx="5" fill="${trim}"/>
    </svg>`;
  };

  Art.director = `<svg viewBox="0 0 280 390" xmlns="http://www.w3.org/2000/svg">
    <path d="M96 360 L104 188 Q140 168 176 188 L184 360Z" fill="#f7fbff"/>
    <path d="M108 210 h64 v70 h-64z" fill="#ff7a45"/>
    <path d="M108 210 l32 36 l32 -36 v16 l-32 32 l-32 -32z" fill="#ff5d73"/>
    <rect x="126" y="248" width="28" height="16" rx="4" fill="#ffe14a"/>
    <circle cx="140" cy="256" r="5" fill="#16324f"/>
    <path d="M108 330 h24 v30 h-24z" fill="#243056"/><path d="M148 330 h24 v30 h-24z" fill="#243056"/>
    <rect x="118" y="150" width="44" height="28" rx="10" fill="#d9e8f6"/>
    <circle cx="140" cy="108" r="58" fill="#f7fbff"/>
    <circle cx="140" cy="108" r="58" fill="none" stroke="#d0e4f5" stroke-width="8"/>
    <path d="M96 108 Q140 150 184 108 Q168 96 140 96 Q112 96 96 108Z" fill="#1a3a66"/>
    <path d="M108 112 Q130 100 150 112" fill="none" stroke="#9ff0ff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="118" cy="92" r="6" fill="#243056"/><circle cx="162" cy="92" r="6" fill="#243056"/>
    <path d="M122 78 Q140 70 158 78" fill="none" stroke="#243056" stroke-width="4" stroke-linecap="round"/>
    <path d="M126 128 Q140 140 154 128" fill="none" stroke="#ff5d73" stroke-width="4" stroke-linecap="round"/>
    <rect x="136" y="46" width="8" height="22" rx="3" fill="#d0e4f5"/>
    <circle cx="140" cy="42" r="8" fill="#ff5d73"/>
    <g class="arm armL">
      <rect x="78" y="188" width="34" height="78" rx="17" fill="#f7fbff"/>
      <circle cx="95" cy="270" r="15" fill="#ffe1c4"/>
    </g>
    <g class="arm armR">
      <rect x="168" y="188" width="34" height="78" rx="17" fill="#f7fbff"/>
      <circle cx="185" cy="270" r="15" fill="#ffe1c4"/>
    </g>
  </svg>`;

  Art.lanes = `<svg viewBox="0 0 1080 920" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="crewLane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ec6ff"/><stop offset="1" stop-color="#1f8ed4"/></linearGradient>
      <linearGradient id="cmdLane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#f0b429"/></linearGradient>
    </defs>
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="url(#crewLane)"/>
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="M340 190 L336 920" stroke="#e8f8ff" stroke-width="6" stroke-dasharray="22 18" opacity=".75"/>
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="url(#cmdLane)"/>
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="none" stroke="#fff" stroke-width="6"/>
    <path d="M739 190 L830 920" stroke="#fff6d4" stroke-width="6" stroke-dasharray="22 18" opacity=".8"/>
    <g>
      <rect x="236" y="88" width="204" height="106" rx="16" fill="#16324f"/>
      <rect x="246" y="98" width="184" height="64" rx="10" fill="#e9f8ff"/>
      <text x="338" y="126" text-anchor="middle" font-family="Fredoka, Arial" font-weight="700" font-size="26" fill="#1278b8">CREW</text>
      <text x="338" y="150" text-anchor="middle" font-family="Fredoka, Arial" font-weight="600" font-size="16" fill="#3d5d78">Comment to board</text>
      <rect x="640" y="88" width="214" height="106" rx="16" fill="#6a4a10"/>
      <rect x="650" y="98" width="194" height="64" rx="10" fill="#fff6dc"/>
      <text x="747" y="126" text-anchor="middle" font-family="Fredoka, Arial" font-weight="700" font-size="22" fill="#a86a00">COMMANDER</text>
      <text x="747" y="150" text-anchor="middle" font-family="Fredoka, Arial" font-weight="600" font-size="16" fill="#7a5a20">Gift for this seat</text>
    </g>
    <g fill="#fff" opacity=".8">
      <path d="M326 340 l14 -22 h-8 v-18 h-12 v18 h-8z"/>
      <path d="M732 340 l14 -22 h-8 v-18 h-12 v18 h-8z"/>
    </g>
  </svg>`;

  Art.cone = `<svg viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg"><path d="M40 8 L72 92 H8Z" fill="#ffe14a"/><path d="M40 8 L56 92 H24Z" fill="#24243a" opacity=".85"/><rect x="6" y="88" width="68" height="10" rx="3" fill="#24243a"/></svg>`;
  Art.crate = `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="20" width="104" height="72" rx="8" fill="#f4a35a"/><path d="M8 20 L60 8 L112 20" fill="#ffd09a"/><path d="M20 36 H100 M20 68 H100 M40 28 V84 M80 28 V84" stroke="#c46a32" stroke-width="6"/><circle cx="60" cy="52" r="10" fill="#ffe14a"/></svg>`;

  global.StationArt = Art;
})(window);
