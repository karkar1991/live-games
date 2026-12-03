/* World Train Tour artwork — inline SVG only, no external images.
   Landmark silhouettes are original cartoon drawings. Viewer photos never sit on them. */
(function (global) {
  const Art = {};

  const paris = `
    <g fill="#f3e6d4">
      <rect x="40" y="250" width="180" height="150"/><rect x="230" y="280" width="140" height="120"/>
      <rect x="820" y="240" width="200" height="160"/>
    </g>
    <g fill="#6d7c92">
      <path d="M30 252 L50 220 L220 220 L240 252Z"/><path d="M220 282 L236 258 L360 258 L376 282Z"/>
      <path d="M810 242 L830 210 L1010 210 L1030 242Z"/>
    </g>
    <g fill="#cbb89a">
      <rect x="70" y="290" width="28" height="50"/><rect x="120" y="290" width="28" height="50"/><rect x="170" y="290" width="28" height="50"/>
      <rect x="860" y="280" width="28" height="54"/><rect x="920" y="280" width="28" height="54"/><rect x="980" y="280" width="28" height="54"/>
    </g>
    <g transform="translate(560 0)">
      <path d="M-120 400 Q-40 250 -16 150 L-6 70 L6 70 L16 150 Q40 250 120 400 L86 400 Q36 300 0 286 Q-36 300 -86 400Z" fill="#6b5a45"/>
      <path d="M-90 400 Q-30 310 0 286 Q30 310 90 400" fill="none" stroke="#8a7560" stroke-width="8"/>
      <rect x="-48" y="250" width="96" height="12" fill="#4e4032"/><rect x="-30" y="180" width="60" height="10" fill="#4e4032"/>
      <g stroke="#a08b72" stroke-width="4"><path d="M-70 390 L30 270"/><path d="M70 390 L-30 270"/><path d="M-28 270 L18 230"/><path d="M28 270 L-18 230"/></g>
    </g>
    <path d="M0 400 q140 -28 280 0 t280 0 t280 0 t240 0z" fill="#67c06a"/>`;

  const tokyo = `
    <path d="M20 400 L210 150 L280 150 L500 400Z" fill="#7f93c9"/>
    <path d="M210 150 L280 150 L310 188 L278 172 L246 196 L214 168Z" fill="#fff"/>
    <g transform="translate(760 0)">
      <path d="M-78 400 L-10 150 L10 150 L78 400Z" fill="#ee4b3a"/>
      <path d="M-48 400 L-6 210 L6 210 L48 400Z" fill="#fff6ee"/>
      <rect x="-56" y="250" width="112" height="16" fill="#ee4b3a"/>
      <rect x="-34" y="186" width="68" height="14" fill="#fff6ee"/>
      <rect x="-4" y="70" width="8" height="84" fill="#ee4b3a"/>
    </g>
    <g fill="#9eb4d8">
      <rect x="520" y="270" width="46" height="130"/><rect x="576" y="300" width="40" height="100"/>
      <rect x="900" y="250" width="50" height="150"/><rect x="960" y="290" width="70" height="110"/>
    </g>
    <g fill="#f7a8c4">
      <circle cx="400" cy="360" r="28"/><circle cx="430" cy="378" r="22"/><circle cx="368" cy="380" r="20"/>
    </g>`;

  const newyork = `
    <rect x="0" y="372" width="1080" height="28" fill="#4f9ee0"/>
    <g fill="#8ea0bd">
      <rect x="30" y="210" width="70" height="162"/><rect x="110" y="160" width="58" height="212"/><rect x="178" y="240" width="74" height="132"/>
      <rect x="640" y="220" width="64" height="152"/><rect x="910" y="190" width="80" height="182"/><rect x="1000" y="250" width="60" height="122"/>
    </g>
    <g fill="#6e809e">
      <rect x="300" y="170" width="66" height="202"/><rect x="376" y="210" width="70" height="162"/>
      <rect x="456" y="130" width="60" height="242"/><rect x="526" y="230" width="70" height="142"/>
    </g>
    <g transform="translate(820 0)">
      <rect x="-36" y="188" width="72" height="184" fill="#c5d0e2"/>
      <rect x="-24" y="140" width="48" height="52" fill="#d5dcea"/>
      <rect x="-14" y="100" width="28" height="44" fill="#e4e9f2"/>
      <rect x="-3" y="42" width="6" height="62" fill="#8d96a6"/>
    </g>
    <g fill="#ffe9a8" opacity=".85">${Array.from({ length: 24 }, (_, i) => `<rect x="${310 + (i % 12) * 20}" y="${200 + Math.floor(i / 12) * 36}" width="8" height="12"/>`).join('')}</g>
    <g transform="translate(230 40)">
      <rect x="-28" y="250" width="56" height="70" fill="#d9c7a4"/>
      <path d="M-18 250 L-10 150 L10 150 L18 250Z" fill="#3dbe8b"/>
      <circle cx="0" cy="136" r="16" fill="#3dbe8b"/>
      <path d="M-10 124 L-20 108 M0 122 L0 104 M10 124 L20 108" stroke="#3dbe8b" stroke-width="5" stroke-linecap="round"/>
      <path d="M16 168 L36 70" stroke="#2f9a6e" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="42" cy="62" rx="10" ry="14" fill="#ffd85a"/>
    </g>`;

  const london = `
    <g fill="#d7e2ea"><rect x="40" y="250" width="160" height="150"/><rect x="860" y="230" width="180" height="170"/></g>
    <g fill="#8fa0b4"><path d="M30 252 L48 220 L190 220 L210 252Z"/><path d="M850 232 L868 200 L1030 200 L1050 232Z"/></g>
    <g transform="translate(250 0)">
      <rect x="-46" y="150" width="92" height="250" fill="#c9a36a"/>
      <rect x="-36" y="168" width="72" height="40" fill="#f4e2b0"/>
      <rect x="-58" y="120" width="116" height="36" fill="#b88b48"/>
      <polygon points="0,20 -40,120 40,120" fill="#8d6a34"/>
      <circle cx="0" cy="250" r="32" fill="#f7f1e4" stroke="#2c3e50" stroke-width="6"/>
      <path d="M0 250 L0 230 M0 250 L16 258" stroke="#2c3e50" stroke-width="4" stroke-linecap="round"/>
      <rect x="-14" y="300" width="28" height="100" fill="#b88b48"/>
    </g>
    <g transform="translate(700 0)" fill="#2f6fbf">
      <rect x="0" y="250" width="36" height="150"/><rect x="250" y="250" width="36" height="150"/>
      <path d="M18 250 Q160 120 268 250" fill="none" stroke="#2f6fbf" stroke-width="16"/>
      <path d="M18 280 Q160 170 268 280" fill="none" stroke="#7eb6ef" stroke-width="8"/>
      <rect x="8" y="210" width="20" height="50" fill="#d7e6f5"/><rect x="258" y="210" width="20" height="50" fill="#d7e6f5"/>
      <rect x="-10" y="188" width="56" height="28" fill="#1d4e89"/><rect x="240" y="188" width="56" height="28" fill="#1d4e89"/>
    </g>
    <g transform="translate(470 340)">
      <rect x="0" y="20" width="120" height="36" rx="10" fill="#d23b3b"/>
      <circle cx="28" cy="60" r="12" fill="#2c3e50"/><circle cx="92" cy="60" r="12" fill="#2c3e50"/>
      <rect x="16" y="28" width="22" height="16" fill="#cfe8ff"/><rect x="46" y="28" width="22" height="16" fill="#cfe8ff"/><rect x="76" y="28" width="22" height="16" fill="#cfe8ff"/>
    </g>`;

  const rome = `
    <path d="M0 400 Q200 340 400 390 T800 380 T1080 400Z" fill="#7dba6a"/>
    <g transform="translate(540 250)">
      <ellipse cx="0" cy="70" rx="250" ry="90" fill="#e7c49a"/>
      <path d="M-230 40 Q-230 -90 0 -110 Q230 -90 230 40 L210 40 Q210 -70 0 -86 Q-210 -70 -210 40Z" fill="#f0d2ab"/>
      <path d="M-230 40 L-250 150 L250 150 L230 40Z" fill="#e8c8a0"/>
      <path d="M-250 150 L-270 200 L270 200 L250 150Z" fill="#d7b08a"/>
      ${Array.from({ length: 7 }, (_, i) => {
        const x = -180 + i * 60;
        return `<path d="M${x} 150 Q${x + 22} 70 ${x + 44} 150Z" fill="#c9845a"/>`;
      }).join('')}
      ${Array.from({ length: 8 }, (_, i) => {
        const x = -200 + i * 52;
        return `<path d="M${x} -10 Q${x + 16} -50 ${x + 34} -10Z" fill="#c9845a"/>`;
      }).join('')}
      <rect x="-250" y="196" width="500" height="14" fill="#c9a27a"/>
    </g>
    <g fill="#2f9d57"><circle cx="80" cy="360" r="26"/><circle cx="1000" cy="350" r="30"/></g>`;

  const sydney = `
    <rect x="0" y="360" width="1080" height="40" fill="#4aa8e0"/>
    <path d="M0 368 Q270 348 540 368 T1080 368" stroke="#b7e6ff" stroke-width="5" fill="none"/>
    <g stroke="#5c6775" fill="none" stroke-linecap="round">
      <path d="M480 370 Q740 140 1040 370" stroke-width="18"/>
      <path d="M480 370 Q740 180 1040 370" stroke-width="8" opacity=".75"/>
      <rect x="470" y="360" width="580" height="16" fill="#6b7482" stroke="none"/>
    </g>
    <g>
      <rect x="70" y="340" width="360" height="28" fill="#f3e6d0"/>
      <path d="M90 342 Q130 210 210 190 Q190 270 190 342Z" fill="#fffaf2" stroke="#e4d3b8" stroke-width="4"/>
      <path d="M180 342 Q210 160 300 130 Q290 250 286 342Z" fill="#fff" stroke="#e4d3b8" stroke-width="4"/>
      <path d="M280 342 Q310 200 390 176 Q370 260 368 342Z" fill="#fffaf2" stroke="#e4d3b8" stroke-width="4"/>
    </g>
    <path d="M200 400 q80 -20 160 0 t140 0z" fill="#3aaa68"/>`;

  const rio = `
    <path d="M0 400 Q180 300 360 360 Q520 250 700 340 Q860 280 1080 360 L1080 400Z" fill="#2f9d57"/>
    <path d="M620 400 Q760 220 900 250 Q860 300 900 400Z" fill="#6d7c86"/>
    <path d="M760 250 Q820 180 900 200 Q860 230 900 260 Q820 230 760 250Z" fill="#8b98a3"/>
    <path d="M0 400 L0 430 L1080 430 L1080 400 Q800 420 540 400 Q260 430 0 400Z" fill="#f2d56b"/>
    <rect x="0" y="418" width="1080" height="30" fill="#3ec6c6" opacity=".0"/>
    <g transform="translate(300 250)">
      <path d="M40 150 L70 40 L100 150Z" fill="#3d8f4e"/>
      <rect x="78" y="20" width="8" height="36" fill="#f4f1ea"/>
      <path d="M70 28 L82 16 L94 28" fill="none" stroke="#f4f1ea" stroke-width="4" stroke-linecap="round"/>
      <circle cx="82" cy="18" r="5" fill="#f4f1ea"/>
    </g>
    <g fill="#1aa6a6"><ellipse cx="180" cy="430" rx="220" ry="18"/><ellipse cx="800" cy="436" rx="260" ry="16"/></g>`;

  const cairo = `
    <path d="M0 400 Q240 330 480 390 T1080 370 L1080 460 L0 460Z" fill="#f0c56e"/>
    <path d="M80 400 L260 180 L440 400Z" fill="#e2b34e"/>
    <path d="M260 180 L440 400 L260 400Z" fill="#c8922e"/>
    <path d="M360 400 L560 140 L760 400Z" fill="#f0c857"/>
    <path d="M560 140 L760 400 L560 400Z" fill="#d9a63a"/>
    <path d="M620 400 L760 250 L900 400Z" fill="#e7c36a"/>
    <g transform="translate(860 330)">
      <ellipse cx="40" cy="70" rx="70" ry="22" fill="#d7a84a"/>
      <path d="M10 70 Q20 20 70 28 Q40 40 36 70Z" fill="#e8c36a"/>
      <circle cx="78" cy="36" r="10" fill="#e8c36a"/>
      <path d="M70 40 L110 20" stroke="#c8922e" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g fill="#2f9d57">
      <rect x="120" y="300" width="8" height="70"/><path d="M124 300 q-26 -16 -36 6 q20 0 36 -6z M124 300 q26 -16 36 6 q-20 0 -36 -6z M124 292 q-4 -28 -22 -30 q14 12 22 30z"/>
      <rect x="980" y="310" width="8" height="60"/><path d="M984 310 q-22 -14 -30 6 q16 0 30 -6z M984 310 q22 -14 30 6 q-16 0 -30 -6z"/>
    </g>`;

  Art.CITIES = [
    { name: 'PARIS', speak: 'Paris', code: 'PAR', train: 'WT 410', platform: '1', sky: ['#7ecbff', '#ffe7c2'], sun: '#ffe08a', accent: '#2f6fbf', art: paris },
    { name: 'TOKYO', speak: 'Tokyo', code: 'TYO', train: 'WT 318', platform: '3', sky: ['#8fd3ff', '#ffd6e6'], sun: '#ff8b7a', accent: '#e23d3d', art: tokyo },
    { name: 'NEW YORK', speak: 'New York', code: 'NYC', train: 'WT 109', platform: '2', sky: ['#5eb0f5', '#d7ecff'], sun: '#fff4c2', accent: '#1d4e89', art: newyork },
    { name: 'LONDON', speak: 'London', code: 'LON', train: 'WT 207', platform: '5', sky: ['#9ec9ea', '#e7f2fb'], sun: '#fff6d0', accent: '#c0392b', art: london },
    { name: 'ROME', speak: 'Rome', code: 'ROM', train: 'WT 88', platform: '4', sky: ['#ffb36b', '#ffe1b0'], sun: '#fff1a8', accent: '#c4622d', art: rome },
    { name: 'SYDNEY', speak: 'Sydney', code: 'SYD', train: 'WT 642', platform: '6', sky: ['#5ec8f8', '#d9f4ff'], sun: '#fff3b0', accent: '#e07a3d', art: sydney },
    { name: 'RIO', speak: 'Rio', code: 'RIO', train: 'WT 515', platform: '7', sky: ['#3ec6ff', '#c8f6ff'], sun: '#ffe14a', accent: '#0e8f6e', art: rio },
    { name: 'CAIRO', speak: 'Cairo', code: 'CAI', train: 'WT 273', platform: '8', sky: ['#7ecbff', '#ffe3a3'], sun: '#ffd15c', accent: '#d4a017', art: cairo }
  ];

  Art.landmark = function (city) {
    return `<svg viewBox="0 0 1080 520" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">${city.art}</svg>`;
  };

  Art.scene = function (city) {
    return `<svg viewBox="0 0 1080 520" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky-${city.code}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${city.sky[0]}"/><stop offset="1" stop-color="${city.sky[1]}"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="520" fill="url(#sky-${city.code})"/>
      <circle cx="160" cy="90" r="54" fill="${city.sun}" opacity=".35"/><circle cx="160" cy="90" r="34" fill="${city.sun}"/>
      <g class="clouds">
        <g class="cloud c1"><ellipse cx="420" cy="80" rx="74" ry="22" fill="#fff"/><ellipse cx="470" cy="64" rx="42" ry="24" fill="#fff"/><ellipse cx="380" cy="70" rx="36" ry="18" fill="#fff"/></g>
        <g class="cloud c2"><ellipse cx="860" cy="54" rx="80" ry="20" fill="#fff" opacity=".92"/><ellipse cx="910" cy="40" rx="40" ry="22" fill="#fff"/></g>
      </g>
      ${city.art}
      <rect x="0" y="430" width="1080" height="90" fill="#c4b49a"/>
      <rect x="0" y="430" width="1080" height="10" fill="#a89070"/>
      <g stroke="#6d5844" stroke-width="4">
        <line x1="0" y1="468" x2="1080" y2="468"/><line x1="0" y1="486" x2="1080" y2="486"/>
      </g>
      <g fill="#d8d2c8">${Array.from({ length: 18 }, (_, i) => `<rect x="${20 + i * 60}" y="462" width="28" height="8" rx="2"/>`).join('')}</g>
    </svg>`;
  };

  Art.backdrop = function (city) {
    return `<svg viewBox="0 0 1080 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bsky-${city.code}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${city.sky[0]}"/><stop offset="1" stop-color="${city.sky[1]}"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="900" fill="url(#bsky-${city.code})"/>
      <circle cx="180" cy="120" r="70" fill="${city.sun}" opacity=".35"/><circle cx="180" cy="120" r="44" fill="${city.sun}"/>
      <g class="clouds">
        <g class="cloud c1"><ellipse cx="640" cy="90" rx="90" ry="26" fill="#fff"/><ellipse cx="700" cy="70" rx="50" ry="28" fill="#fff"/></g>
      </g>
      <g transform="translate(0 36)">${city.art}</g>
      <rect x="0" y="810" width="1080" height="90" fill="#c4b49a"/>
    </svg>`;
  };

  Art.windowFrame = `<svg viewBox="0 0 1080 520" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="1064" height="504" fill="none" stroke="#1a4a62" stroke-width="16" rx="8"/>
    <g fill="#1a4a62"><rect x="358" y="16" width="12" height="488"/><rect x="710" y="16" width="12" height="488"/></g>
    <g fill="#fff" opacity=".16"><path d="M30 28 L180 28 L120 490 L30 490Z"/><path d="M390 28 L540 28 L500 490 L390 490Z"/><path d="M750 28 L900 28 L860 490 L750 490Z"/></g>
  </svg>`;

  Art.train = function () {
    const wheel = (cx) => `<g transform="translate(${cx} 176)"><g class="wheel"><circle r="26" fill="#243044"/><circle r="10" fill="#ffb703"/><rect x="-3" y="-22" width="6" height="44" rx="2" fill="#ffb703"/><rect x="-22" y="-3" width="44" height="6" rx="2" fill="#ffb703"/></g></g>`;
    return `<svg class="train-svg" viewBox="0 0 980 230" xmlns="http://www.w3.org/2000/svg">
      <rect x="18" y="78" width="250" height="108" rx="22" fill="#e23d3d"/>
      <rect x="36" y="48" width="150" height="48" rx="14" fill="#c42f2f"/>
      <rect x="52" y="58" width="78" height="28" rx="6" fill="#b9e6ff" stroke="#fff" stroke-width="3"/>
      <rect x="214" y="22" width="26" height="64" rx="6" fill="#3d4a5c"/>
      <rect x="200" y="12" width="54" height="16" rx="6" fill="#2c3644"/>
      <circle cx="248" cy="118" r="10" fill="#ffe08a"/>
      <path d="M18 130 L4 168 L36 150Z" fill="#2c3644"/>
      <rect x="36" y="124" width="214" height="16" fill="#ffb703"/>
      <rect x="36" y="156" width="214" height="10" fill="#9a1f1f"/>
      ${wheel(78)}${wheel(196)}
      <rect x="286" y="70" width="16" height="16" rx="3" fill="#243044"/>
      <rect x="300" y="64" width="250" height="122" rx="18" fill="#fff8ec" stroke="#e23d3d" stroke-width="8"/>
      <rect x="318" y="84" width="58" height="46" rx="8" fill="#9fd8ff" stroke="#fff" stroke-width="3"/>
      <rect x="386" y="84" width="58" height="46" rx="8" fill="#9fd8ff" stroke="#fff" stroke-width="3"/>
      <rect x="454" y="84" width="58" height="46" rx="8" fill="#9fd8ff" stroke="#fff" stroke-width="3"/>
      <rect x="318" y="148" width="194" height="12" fill="#e23d3d"/>
      ${wheel(360)}${wheel(470)}
      <rect x="566" y="70" width="16" height="16" rx="3" fill="#243044"/>
      <rect x="580" y="58" width="270" height="128" rx="18" fill="#fff4cc" stroke="#e0a020" stroke-width="8"/>
      <rect x="600" y="78" width="70" height="52" rx="8" fill="#fff" stroke="#e0a020" stroke-width="3"/>
      <rect x="682" y="78" width="70" height="52" rx="8" fill="#fff" stroke="#e0a020" stroke-width="3"/>
      <rect x="764" y="78" width="64" height="52" rx="8" fill="#fff" stroke="#e0a020" stroke-width="3"/>
      <path d="M760 92 l10 12 l-10 12 l10 0 l-5 -12z" fill="#e0a020"/>
      <rect x="600" y="148" width="228" height="12" fill="#e0a020"/>
      ${wheel(650)}${wheel(780)}
      <rect x="18" y="196" width="900" height="8" rx="3" fill="#6d5844" opacity=".35"/>
    </svg>`;
  };

  Art.conductor = `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg">
    <g class="a-body">
      <g class="arm armL"><path d="M108 210 Q48 220 36 286 L74 296 Q90 246 128 230Z" fill="#1d4e89"/><circle cx="48" cy="304" r="18" fill="#ffd3b0"/></g>
      <g class="arm armR"><path d="M212 210 Q272 220 284 286 L246 296 Q230 246 192 230Z" fill="#1d4e89"/><circle cx="272" cy="304" r="18" fill="#ffd3b0"/></g>
      <path d="M96 400 L104 230 Q112 176 160 168 Q208 176 216 230 L224 400Z" fill="#1d4e89"/>
      <path d="M160 176 L132 230 L160 268 L188 230Z" fill="#f4f7fb"/>
      <rect x="148" y="250" width="24" height="70" fill="#163e70"/>
      <g fill="#ffb703"><circle cx="124" cy="300" r="7"/><circle cx="124" cy="336" r="7"/><circle cx="196" cy="300" r="7"/><circle cx="196" cy="336" r="7"/></g>
      <rect x="118" y="210" width="84" height="16" rx="6" fill="#e23d3d"/>
      <rect x="146" y="156" width="28" height="22" fill="#ffd3b0"/>
      <circle cx="160" cy="108" r="58" fill="#ffd8b8"/>
      <path d="M104 100 Q108 48 160 46 Q214 48 216 100 Q198 70 160 68 Q122 70 104 100Z" fill="#3a2a24"/>
      <g class="eyes">
        <ellipse cx="138" cy="108" rx="8" ry="10" fill="#2a1d1a"/><ellipse cx="182" cy="108" rx="8" ry="10" fill="#2a1d1a"/>
        <circle cx="140" cy="106" r="3" fill="#fff"/><circle cx="184" cy="106" r="3" fill="#fff"/>
      </g>
      <path d="M142 128 Q160 146 178 128" stroke="#c45a4a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="122" cy="122" r="8" fill="#ff9a8a" opacity=".55"/><circle cx="198" cy="122" r="8" fill="#ff9a8a" opacity=".55"/>
      <path d="M108 78 Q108 28 160 24 Q212 28 212 78 L104 86 Q160 70 216 86Z" fill="#e23d3d"/>
      <rect x="100" y="74" width="120" height="16" rx="6" fill="#1d4e89"/>
      <circle cx="160" cy="40" r="8" fill="#ffb703"/>
    </g>
  </svg>`;

  Art.plant = `<svg viewBox="0 0 120 180" xmlns="http://www.w3.org/2000/svg">
    <path d="M34 110 L86 110 L78 172 L42 172Z" fill="#e07a3d"/><rect x="30" y="102" width="60" height="14" rx="6" fill="#f0a060"/>
    <path d="M60 108 Q16 70 24 18 Q52 48 60 108Z" fill="#2f9d57"/><path d="M60 108 Q104 70 96 18 Q68 48 60 108Z" fill="#3cba68"/>
    <path d="M60 108 Q40 40 60 4 Q80 40 60 108Z" fill="#57d07c"/>
    <circle cx="34" cy="46" r="10" fill="#ff5a7a"/><circle cx="86" cy="40" r="9" fill="#ffd15c"/><circle cx="58" cy="28" r="8" fill="#ff8fab"/>
  </svg>`;

  Art.bench = `<svg viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg">
    <rect x="16" y="28" width="188" height="22" rx="6" fill="#c4844a"/><rect x="16" y="56" width="188" height="16" rx="5" fill="#d59a5c"/>
    <rect x="28" y="70" width="14" height="32" fill="#6d4a2e"/><rect x="178" y="70" width="14" height="32" fill="#6d4a2e"/>
    <rect x="24" y="18" width="10" height="40" rx="3" fill="#8a5a34"/><rect x="186" y="18" width="10" height="40" rx="3" fill="#8a5a34"/>
  </svg>`;

  Art.suitcase = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <rect x="22" y="36" width="76" height="68" rx="12" fill="#2f6fbf"/><rect x="22" y="58" width="76" height="12" fill="#1d4e89"/>
    <rect x="44" y="16" width="32" height="24" rx="8" fill="none" stroke="#1d4e89" stroke-width="8"/>
    <circle cx="40" cy="108" r="7" fill="#243044"/><circle cx="80" cy="108" r="7" fill="#243044"/>
  </svg>`;

  Art.lanes = `<svg viewBox="0 0 1080 920" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="stdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef6d5c"/><stop offset="1" stop-color="#c4473c"/></linearGradient>
      <linearGradient id="fcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fbf"/><stop offset="1" stop-color="#1a4e93"/></linearGradient>
    </defs>
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="url(#stdG)"/>
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="none" stroke="#ffd56a" stroke-width="6"/>
    <path d="M340 190 L336 920" stroke="#ffd0c4" stroke-width="6" stroke-dasharray="26 22" opacity=".7"/>
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="url(#fcG)"/>
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="none" stroke="#ffb703" stroke-width="7"/>
    <path d="M739 190 L830 920" stroke="#9ecbff" stroke-width="6" stroke-dasharray="26 22" opacity=".75"/>
    <g>
      <rect x="236" y="78" width="210" height="112" rx="16" fill="#8d342c"/>
      <rect x="248" y="90" width="186" height="64" rx="10" fill="#fff6ee"/>
      <text class="lane-std" x="341" y="118" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="700" font-size="26" fill="#a33b32">STANDARD</text>
      <text class="lane-std-sub" x="341" y="144" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="18" fill="#7a5348">Coach carriage</text>
      <rect x="254" y="164" width="174" height="10" rx="5" fill="#ffb703"/>
      <rect x="638" y="78" width="214" height="112" rx="16" fill="#143e78"/>
      <rect x="650" y="90" width="190" height="64" rx="10" fill="#eef6ff"/>
      <text class="lane-fc" x="745" y="118" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="700" font-size="24" fill="#1d4e89">FIRST CLASS</text>
      <text class="lane-fc-sub" x="745" y="144" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="18" fill="#3d6496">Gift ticket holders</text>
      <rect x="658" y="164" width="174" height="10" rx="5" fill="#ffb703"/>
    </g>
    <g>${[0, 1, 2, 3, 4, 5].map((i) => {
      const t = i / 5, y = 215 + t * 640, s = 0.55 + t * 0.6;
      const pairs = [[262 - t * 238, 418 + t * 70], [660 - t * 70, 818 + t * 252]];
      return pairs.map(([lx, rx]) => `<g><circle cx="${lx}" cy="${y}" r="${7 * s}" fill="#ffb703"/><rect x="${lx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g><g><circle cx="${rx}" cy="${y}" r="${7 * s}" fill="#ffb703"/><rect x="${rx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g>`).join('');
    }).join('')}</g>
  </svg>`;

  Art.body = function (shirt, pants, first) {
    return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
      <g class="leg legL"><rect x="30" y="76" width="16" height="38" rx="7" fill="${pants}"/><ellipse cx="38" cy="114" rx="13" ry="6" fill="#2b2b3a"/></g>
      <g class="leg legR"><rect x="54" y="76" width="16" height="38" rx="7" fill="${pants}"/><ellipse cx="62" cy="114" rx="13" ry="6" fill="#2b2b3a"/></g>
      <g class="arm-w armWL"><rect x="12" y="38" width="14" height="40" rx="7" fill="${shirt}"/><circle cx="19" cy="80" r="7" fill="#ffd9b5"/></g>
      <g class="arm-w armWR"><rect x="74" y="38" width="14" height="40" rx="7" fill="${shirt}"/><circle cx="81" cy="80" r="7" fill="#ffd9b5"/></g>
      <rect x="22" y="34" width="56" height="52" rx="18" fill="${shirt}"/>
      ${first ? '<path d="M50 36 L40 52 L50 66 L60 52Z" fill="#fff"/><path d="M50 40 l-6 5 l6 5 l6 -5z" fill="#ffb703"/>' : '<rect x="30" y="52" width="40" height="8" rx="4" fill="#fff" opacity=".4"/>'}
    </svg>`;
  };

  global.TrainArt = Art;
})(window);
