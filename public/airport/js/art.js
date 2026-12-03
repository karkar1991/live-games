/* All artwork is drawn with inline SVG – no external assets. */
(function (global) {
  const Art = {};

  /* ------------------------------------------------------------------ cities */
  // Landmark layers are drawn in a 1080x480 box; horizon (ground line) is y=330.
  const sydney = `
    <rect x="0" y="300" width="1080" height="40" fill="#4aa8e0"/>
    <path d="M0 305 Q270 290 540 305 T1080 305" stroke="#8fd3f5" stroke-width="4" fill="none" opacity=".7"/>
    <!-- bridge -->
    <g stroke="#59616e" fill="none" stroke-linecap="round">
      <path d="M520 310 Q760 90 1020 310" stroke-width="16"/>
      <path d="M520 310 Q760 130 1020 310" stroke-width="7" opacity=".8"/>
      <rect x="500" y="300" width="540" height="14" fill="#6b7482" stroke="none"/>
      ${Array.from({length: 17}, (_, i) => { const x = 560 + i * 27; const t = (x - 520) / 500; const y = 310 - 4 * 190 * t * (1 - t) * 0.82 - 4; return `<line x1="${x}" y1="${y + 8}" x2="${x}" y2="300" stroke-width="3"/>`; }).join('')}
      <rect x="505" y="190" width="22" height="125" fill="#6b7482" stroke="none"/>
      <rect x="1000" y="190" width="22" height="125" fill="#6b7482" stroke="none"/>
    </g>
    <!-- opera house -->
    <g>
      <rect x="110" y="290" width="360" height="30" fill="#e9dcc8"/>
      <path d="M130 292 Q150 190 250 168 Q235 230 235 292Z" fill="#fffaf0" stroke="#e1d3bb" stroke-width="3"/>
      <path d="M215 292 Q235 150 335 118 Q325 210 322 292Z" fill="#fffdf6" stroke="#e1d3bb" stroke-width="3"/>
      <path d="M310 292 Q330 190 410 170 Q392 230 390 292Z" fill="#fffaf0" stroke="#e1d3bb" stroke-width="3"/>
      <path d="M380 292 Q395 232 450 220 Q440 260 440 292Z" fill="#fffdf6" stroke="#e1d3bb" stroke-width="3"/>
      <path d="M150 300 L440 300" stroke="#c9b99f" stroke-width="4"/>
    </g>
    <path d="M600 330 q80 -30 180 -8 t180 8z" fill="#3b9d63"/>`;

  const seoul = `
    <path d="M0 330 L0 235 Q120 150 230 215 Q330 120 470 225 Q580 150 700 235 Q820 140 940 220 Q1010 190 1080 230 L1080 330Z" fill="#d89a5b" opacity=".85"/>
    <path d="M0 330 L0 270 Q150 200 290 262 Q420 190 560 265 Q700 210 840 262 Q960 215 1080 270 L1080 330Z" fill="#78a35a"/>
    <!-- N Seoul tower -->
    <g transform="translate(730 0)">
      <rect x="-5" y="110" width="10" height="200" fill="#e7e2d6"/>
      <path d="M-14 310 L-5 150 L5 150 L14 310Z" fill="#cfc9b9"/>
      <ellipse cx="0" cy="170" rx="34" ry="14" fill="#eee9dc"/>
      <rect x="-24" y="150" width="48" height="20" rx="8" fill="#d5362f"/>
      <rect x="-2" y="30" width="4" height="82" fill="#8b8f99"/>
      <ellipse cx="0" cy="118" rx="18" ry="9" fill="#e7e2d6"/>
    </g>
    <!-- city blocks -->
    <g fill="#8ea6c9">
      <rect x="860" y="230" width="44" height="100"/><rect x="915" y="200" width="38" height="130"/><rect x="965" y="250" width="50" height="80"/>
      <rect x="620" y="260" width="40" height="70"/><rect x="560" y="280" width="36" height="50"/>
    </g>
    <!-- hanok roofs -->
    <g>
      <rect x="130" y="260" width="300" height="70" fill="#f1e1c2"/>
      <path d="M90 262 Q120 270 160 252 L400 252 Q440 270 470 262 Q450 230 400 232 L160 232 Q110 230 90 262Z" fill="#4a4f5c"/>
      <path d="M230 232 Q250 195 300 195 Q350 195 370 232Z" fill="#4a4f5c"/>
      <rect x="270" y="262" width="60" height="68" fill="#b5493d"/>
      <rect x="160" y="275" width="40" height="55" fill="#8b5a3a" opacity=".6"/><rect x="400" y="275" width="0" height="0"/>
    </g>
    <g fill="#e9573f"><circle cx="40" cy="300" r="22"/><circle cx="1050" cy="305" r="26"/><circle cx="520" cy="310" r="18" fill="#f3a53a"/></g>`;

  const tokyo = `
    <rect x="0" y="300" width="1080" height="40" fill="#5ab4e6"/>
    <!-- fuji -->
    <path d="M40 330 L260 130 L330 130 L560 330Z" fill="#6f87c9"/>
    <path d="M260 130 L330 130 L360 168 L330 155 L300 175 L270 150 L235 168Z" fill="#fff"/>
    <!-- tokyo tower -->
    <g transform="translate(780 0)">
      <path d="M-70 330 L-8 130 L8 130 L70 330Z" fill="#ee4b3a"/>
      <path d="M-45 330 L-5 200 L5 200 L45 330Z" fill="#fff4ea" opacity=".9"/>
      <rect x="-50" y="228" width="100" height="14" fill="#ee4b3a"/><rect x="-30" y="168" width="60" height="12" fill="#fff4ea"/>
      <rect x="-3" y="40" width="6" height="95" fill="#ee4b3a"/>
      <path d="M-62 330 L62 330" stroke="#c53a2c" stroke-width="6"/>
    </g>
    <g fill="#9bb1d9"><rect x="570" y="250" width="50" height="90"/><rect x="630" y="280" width="40" height="60"/><rect x="930" y="230" width="46" height="110"/><rect x="985" y="270" width="60" height="70"/></g>
    <g fill="#f7a8c4"><circle cx="420" cy="290" r="26"/><circle cx="450" cy="305" r="22"/><circle cx="390" cy="308" r="20"/></g>`;

  const paris = `
    <g fill="#eadfcf">
      <rect x="40" y="240" width="200" height="90"/><rect x="250" y="260" width="170" height="70"/><rect x="860" y="235" width="190" height="95"/>
    </g>
    <g fill="#6c7b95"><path d="M30 242 L50 215 L230 215 L250 242Z"/><path d="M240 262 L258 238 L410 238 L428 262Z"/><path d="M850 237 L870 208 L1040 208 L1060 237Z"/></g>
    <g fill="#c9bba5"><rect x="70" y="260" width="22" height="34"/><rect x="120" y="260" width="22" height="34"/><rect x="170" y="260" width="22" height="34"/><rect x="890" y="258" width="22" height="34"/><rect x="940" y="258" width="22" height="34"/><rect x="990" y="258" width="22" height="34"/></g>
    <!-- eiffel -->
    <g transform="translate(600 0)">
      <path d="M-110 330 Q-35 230 -14 120 L-6 40 L6 40 L14 120 Q35 230 110 330 L80 330 Q40 262 0 248 Q-40 262 -80 330Z" fill="#7b6a55"/>
      <path d="M-78 330 Q-40 262 0 248 Q40 262 78 330" fill="none" stroke="#7b6a55" stroke-width="6"/>
      <rect x="-45" y="205" width="90" height="10" fill="#5e5040"/><rect x="-28" y="140" width="56" height="8" fill="#5e5040"/>
      <g stroke="#a69581" stroke-width="3"><path d="M-60 330 L40 240"/><path d="M60 330 L-40 240"/><path d="M-30 240 L22 205"/><path d="M30 240 L-22 205"/></g>
    </g>
    <path d="M0 330 q150 -34 300 0 t300 0 t300 0 t180 0z" fill="#6bbf6f" opacity=".85"/>`;

  const newyork = `
    <rect x="0" y="305" width="1080" height="35" fill="#4f9ee0"/>
    <g fill="#8d9cb8">
      <rect x="20" y="190" width="70" height="140"/><rect x="100" y="150" width="60" height="180"/><rect x="170" y="215" width="80" height="115"/>
      <rect x="640" y="200" width="70" height="130"/><rect x="720" y="120" width="60" height="210"/><rect x="920" y="170" width="90" height="160"/><rect x="1010" y="230" width="70" height="100"/>
    </g>
    <g fill="#6f7f9c"><rect x="320" y="150" width="70" height="180"/><rect x="400" y="185" width="70" height="145"/><rect x="480" y="110" width="64" height="220"/><rect x="560" y="205" width="70" height="125"/></g>
    <!-- empire state -->
    <g transform="translate(830 0)"><rect x="-38" y="170" width="76" height="160" fill="#b9c3d6"/><rect x="-26" y="120" width="52" height="55" fill="#c8d0e0"/><rect x="-16" y="84" width="32" height="40" fill="#d3d9e6"/><rect x="-3" y="30" width="6" height="58" fill="#8b93a3"/></g>
    <g fill="#ffe9a8" opacity=".8">${Array.from({length: 26}, (_, i) => `<rect x="${330 + (i % 13) * 22}" y="${185 + Math.floor(i / 13) * 38}" width="8" height="12"/>`).join('')}</g>
    <!-- liberty -->
    <g transform="translate(220 0)">
      <rect x="-30" y="270" width="60" height="50" fill="#c6b9a2"/><path d="M-22 270 L-14 170 L14 170 L22 270Z" fill="#6ec4a6"/>
      <circle cx="0" cy="155" r="18" fill="#6ec4a6"/><path d="M-12 140 L-24 122 M0 138 L0 118 M12 140 L24 122" stroke="#6ec4a6" stroke-width="6" stroke-linecap="round"/>
      <rect x="22" y="92" width="10" height="80" fill="#6ec4a6" transform="rotate(14 27 170)"/><ellipse cx="38" cy="86" rx="9" ry="12" fill="#ffd85a" transform="rotate(14 27 170)"/>
    </g>`;

  const dubai = `
    <path d="M0 330 Q200 250 420 305 Q600 255 820 300 Q960 270 1080 310 L1080 330Z" fill="#f0c779"/>
    <g fill="#9fb4d2"><rect x="60" y="230" width="44" height="100"/><rect x="112" y="190" width="40" height="140"/><rect x="160" y="250" width="50" height="80"/><rect x="900" y="210" width="42" height="120"/><rect x="950" y="170" width="46" height="160"/><rect x="1004" y="240" width="60" height="90"/></g>
    <!-- burj khalifa -->
    <g transform="translate(640 0)"><path d="M-34 330 L-24 230 L-14 200 L-8 130 L-4 70 L-1 18 L1 18 L4 70 L8 130 L14 200 L24 230 L34 330Z" fill="#c9d7ea"/><path d="M0 18 L4 70 L8 130 L14 200 L24 230 L34 330 L0 330Z" fill="#a4b8d6"/><path d="M-24 230 L0 210 L24 230" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/></g>
    <!-- burj al arab -->
    <g transform="translate(320 0)"><path d="M-70 330 Q-50 180 40 70 Q36 200 44 330Z" fill="#fff"/><path d="M-70 330 Q-40 190 40 70" fill="none" stroke="#e5eef8" stroke-width="6"/><path d="M-56 330 Q-34 220 20 140" fill="none" stroke="#c8d7ea" stroke-width="4"/></g>
    <g fill="#2f9d6a"><rect x="500" y="290" width="6" height="40"/><path d="M503 290 q-30 -20 -48 -4 q24 -4 48 4z M503 290 q30 -20 48 -4 q-24 -4 -48 4z M503 290 q-6 -34 -26 -38 q18 14 26 38z" /></g>`;

  const CITIES = [
    { name: 'SYDNEY',   code: 'SYD', flight: 'SL 842', gate: 'A16', sky: ['#5fb8f5', '#d4f0ff'], sun: '#fff1a8', art: sydney,  welcome: "G'day!",     accent: '#c4412f' },
    { name: 'SEOUL',    code: 'SEL', flight: 'SL 753', gate: 'A8',  sky: ['#f6a46b', '#ffe3b8'], sun: '#fff3c6', art: seoul,   welcome: 'Annyeong!',  accent: '#b83b52' },
    { name: 'TOKYO',    code: 'TYO', flight: 'SL 318', gate: 'B4',  sky: ['#6bb7ff', '#ffe0ee'], sun: '#ff7a6b', art: tokyo,   welcome: 'Konnichiwa!', accent: '#d23b3b' },
    { name: 'PARIS',    code: 'PAR', flight: 'SL 207', gate: 'C12', sky: ['#8fb4ff', '#ffe4d1'], sun: '#fff2c4', art: paris,   welcome: 'Bonjour!',   accent: '#34559c' },
    { name: 'NEW YORK', code: 'NYC', flight: 'SL 109', gate: 'A3',  sky: ['#4c9bf0', '#cfe9ff'], sun: '#fff7c9', art: newyork, welcome: 'Welcome!',   accent: '#2d5fb4' },
    { name: 'DUBAI',    code: 'DXB', flight: 'SL 561', gate: 'B9',  sky: ['#74c4ff', '#ffeab8'], sun: '#fff0a0', art: dubai,   welcome: 'Marhaba!',   accent: '#b9742a' }
  ];
  Art.CITIES = CITIES;

  /* ----------------------------------------------------------------- planes */
  Art.plane = function (opts) {
    opts = opts || {};
    const c = opts.color || '#2c6fe0';
    return `<svg class="plane-svg" viewBox="0 0 420 140" xmlns="http://www.w3.org/2000/svg">
      <path d="M60 52 L44 6 L92 6 L132 52Z" fill="${c}"/>
      <path d="M62 50 L50 14 L74 14 L100 50Z" fill="#fff" opacity=".25"/>
      <path d="M180 84 L260 84 L206 128 L172 128Z" fill="#c9d3e6"/>
      <path d="M26 74 Q26 48 70 44 L330 44 Q392 48 398 72 Q392 96 336 98 L70 98 Q26 98 26 74Z" fill="#fff"/>
      <path d="M30 84 Q60 98 110 98 L336 98 Q380 96 394 80 L30 84Z" fill="${c}" opacity=".9"/>
      <path d="M338 48 Q382 50 392 68 L340 68Z" fill="#37506e"/>
      <ellipse cx="232" cy="106" rx="30" ry="13" fill="#9aa6bd"/><ellipse cx="258" cy="106" rx="6" ry="9" fill="#6c7893"/>
      <g fill="#7fb4f0">${Array.from({length: 14}, (_, i) => `<circle cx="${96 + i * 18}" cy="66" r="5"/>`).join('')}</g>
      <path d="M26 74 Q26 48 70 44" fill="none" stroke="#dfe6f2" stroke-width="3"/>
    </svg>`;
  };

  /* ---------------------------------------------------------------- scene */
  Art.scene = function (city) {
    return `<svg viewBox="0 0 1080 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky-${city.code}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${city.sky[0]}"/><stop offset="1" stop-color="${city.sky[1]}"/></linearGradient>
        <linearGradient id="tar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3b2"/><stop offset="1" stop-color="#7b8494"/></linearGradient>
      </defs>
      <rect width="1080" height="480" fill="url(#sky-${city.code})"/>
      <circle cx="170" cy="105" r="62" fill="${city.sun}" opacity=".35"/><circle cx="170" cy="105" r="40" fill="${city.sun}"/>
      <g class="clouds">
        <g class="cloud c1"><ellipse cx="400" cy="90" rx="70" ry="22" fill="#fff"/><ellipse cx="450" cy="76" rx="44" ry="24" fill="#fff"/><ellipse cx="360" cy="80" rx="38" ry="20" fill="#fff"/></g>
        <g class="cloud c2"><ellipse cx="800" cy="60" rx="80" ry="22" fill="#fff" opacity=".9"/><ellipse cx="840" cy="46" rx="46" ry="24" fill="#fff" opacity=".9"/></g>
        <g class="cloud c3"><ellipse cx="620" cy="150" rx="60" ry="16" fill="#fff" opacity=".8"/><ellipse cx="650" cy="140" rx="34" ry="18" fill="#fff" opacity=".8"/></g>
      </g>
      ${city.art}
      <rect x="0" y="328" width="1080" height="152" fill="url(#tar)"/>
      <rect x="0" y="328" width="1080" height="10" fill="#6c7585"/>
      <g fill="#ffd84a"><rect x="0" y="420" width="140" height="8"/><rect x="200" y="420" width="140" height="8"/><rect x="400" y="420" width="140" height="8"/><rect x="600" y="420" width="140" height="8"/><rect x="800" y="420" width="140" height="8"/><rect x="1000" y="420" width="140" height="8"/></g>
    </svg>`;
  };

  // window frame (mullions) drawn above scene, below cards
  Art.windowFrame = `<svg viewBox="0 0 1080 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="1080" height="480" fill="none" stroke="#3b4a6b" stroke-width="22"/>
      <g fill="#3b4a6b"><rect x="258" y="0" width="14" height="480"/><rect x="528" y="0" width="14" height="480"/><rect x="798" y="0" width="14" height="480"/><rect x="0" y="56" width="1080" height="12"/></g>
      <g fill="#fff" opacity=".13"><path d="M30 70 L150 70 L90 470 L30 470Z"/><path d="M300 70 L420 70 L360 470 L300 470Z"/><path d="M570 70 L690 70 L630 470 L570 470Z"/><path d="M840 70 L960 70 L900 470 L840 470Z"/></g>
    </svg>`;

  /* ---------------------------------------------------------------- agent */
  Art.agent = `<svg viewBox="0 0 320 380" xmlns="http://www.w3.org/2000/svg">
    <g class="a-body">
      <!-- arms -->
      <g class="arm armL"><path d="M96 190 Q50 200 40 260 L72 268 Q84 224 120 214Z" fill="#7b4a2b"/><rect x="38" y="252" width="40" height="14" rx="7" fill="#f0c04a" transform="rotate(-12 58 259)"/><circle cx="52" cy="276" r="20" fill="#ffd4aa"/></g>
      <g class="arm armR"><path d="M224 190 Q270 200 280 260 L248 268 Q236 224 200 214Z" fill="#7b4a2b"/><rect x="242" y="252" width="40" height="14" rx="7" fill="#f0c04a" transform="rotate(12 262 259)"/><circle cx="268" cy="276" r="20" fill="#ffd4aa"/></g>
      <!-- torso -->
      <path d="M78 380 L84 218 Q90 170 160 164 Q230 170 236 218 L242 380Z" fill="#8a5232"/>
      <path d="M160 168 L128 214 L160 262 L192 214Z" fill="#fff"/>
      <path d="M160 170 Q125 176 118 214 L160 262Z" fill="#6f4027"/><path d="M160 170 Q195 176 202 214 L160 262Z" fill="#6f4027"/>
      <g fill="#f0c04a"><circle cx="124" cy="300" r="7"/><circle cx="196" cy="300" r="7"/><circle cx="124" cy="336" r="7"/><circle cx="196" cy="336" r="7"/></g>
      <rect x="96" y="222" width="26" height="9" rx="4" fill="#f0c04a"/><rect x="198" y="222" width="26" height="9" rx="4" fill="#f0c04a"/>
      <!-- bow tie -->
      <path d="M160 190 L128 176 L128 206Z" fill="#2c8cf0"/><path d="M160 190 L192 176 L192 206Z" fill="#2c8cf0"/><circle cx="160" cy="191" r="9" fill="#1c6bc4"/>
      <!-- neck + head -->
      <rect x="146" y="150" width="28" height="26" rx="8" fill="#f6c59a"/>
      <circle cx="160" cy="104" r="62" fill="#ffd9b5"/>
      <circle cx="98" cy="108" r="10" fill="#ffd9b5"/><circle cx="222" cy="108" r="10" fill="#ffd9b5"/>
      <!-- hair -->
      <path d="M98 96 Q96 50 160 46 Q224 50 222 96 Q205 66 160 64 Q115 66 98 96Z" fill="#2a1d1a"/>
      <circle cx="94" cy="86" r="22" fill="#2a1d1a"/><circle cx="226" cy="86" r="22" fill="#2a1d1a"/>
      <!-- face -->
      <g class="eyes"><path d="M124 106 Q134 94 144 106" stroke="#2a1d1a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M176 106 Q186 94 196 106" stroke="#2a1d1a" stroke-width="6" fill="none" stroke-linecap="round"/></g>
      <circle cx="116" cy="124" r="11" fill="#ff9a8a" opacity=".6"/><circle cx="204" cy="124" r="11" fill="#ff9a8a" opacity=".6"/>
      <path d="M138 126 Q160 154 182 126Z" fill="#a8362f"/><path d="M146 133 Q160 142 174 133Z" fill="#fff"/>
      <!-- hat -->
      <path d="M94 62 Q94 14 160 12 Q226 14 226 62Z" fill="#2d3b66"/>
      <rect x="90" y="52" width="140" height="16" rx="8" fill="#f0c04a"/>
      <path d="M92 66 Q160 84 228 66 Q222 56 160 58 Q98 56 92 66Z" fill="#1d2748"/>
      <path d="M146 28 l14 -10 l14 10 l-6 14 l-16 0z" fill="#f0c04a"/>
    </g>
  </svg>`;

  /* --------------------------------------------------- decor + lanes (floor) */
  Art.plant = `<svg viewBox="0 0 120 190" xmlns="http://www.w3.org/2000/svg"><path d="M30 120 L90 120 L80 188 L40 188Z" fill="#b8643a"/><rect x="26" y="112" width="68" height="14" rx="6" fill="#d27a48"/>
    <path d="M60 116 Q10 80 18 20 Q54 50 60 116Z" fill="#2f9d57"/><path d="M60 116 Q110 80 102 20 Q66 50 60 116Z" fill="#37b565"/><path d="M60 116 Q40 50 60 0 Q82 50 60 116Z" fill="#43c673"/><path d="M60 116 Q0 100 4 60 Q40 70 60 116Z" fill="#2a8a4d"/><path d="M60 116 Q120 100 116 60 Q80 70 60 116Z" fill="#2f9d57"/></svg>`;

  Art.chair = `<svg viewBox="0 0 150 130" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="30" width="122" height="64" rx="20" fill="#7a4a30"/><rect x="0" y="52" width="34" height="56" rx="14" fill="#8e5a3a"/><rect x="116" y="52" width="34" height="56" rx="14" fill="#8e5a3a"/><rect x="24" y="66" width="102" height="38" rx="14" fill="#a56a45"/><rect x="26" y="104" width="10" height="22" fill="#4a2c1a"/><rect x="114" y="104" width="10" height="22" fill="#4a2c1a"/></svg>`;

  Art.lanes = `<svg viewBox="0 0 1080 920" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ecoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a4a4a"/><stop offset="1" stop-color="#7a3338"/></linearGradient>
      <linearGradient id="bizG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86ee"/><stop offset="1" stop-color="#2459c4"/></linearGradient>
    </defs>
    <!-- coordinates: y offset 1000 => y_abs = y + 1000 -->
    <!-- economy carpet -->
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="url(#ecoG)"/>
    <path d="M262 190 L418 190 L500 920 L10 920Z" fill="none" stroke="#d9a35a" stroke-width="6"/>
    <path d="M340 190 L336 920" stroke="#b86868" stroke-width="6" stroke-dasharray="26 22" opacity=".6"/>
    <!-- business carpet -->
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="url(#bizG)"/>
    <path d="M660 190 L818 190 L1070 920 L590 920Z" fill="none" stroke="#f3c64d" stroke-width="7"/>
    <path d="M739 190 L830 920" stroke="#8fbcff" stroke-width="6" stroke-dasharray="26 22" opacity=".7"/>
    <!-- kiosks -->
    <g>
      <rect x="236" y="88" width="204" height="106" rx="14" fill="#5b3a2a"/><rect x="246" y="98" width="184" height="62" rx="10" fill="#fff6e4"/>
      <text class="lane-eco" x="338" y="124" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', Arial" font-weight="700" font-size="24" fill="#8a3a3a">ECONOMY</text>
      <text class="lane-eco-sub" x="338" y="150" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', Arial" font-weight="600" font-size="19" fill="#6b4a3a">Boarding group A</text>
      <rect x="254" y="170" width="168" height="10" rx="5" fill="#d9a35a"/>
      <rect x="638" y="88" width="214" height="106" rx="14" fill="#1d3f87"/><rect x="648" y="98" width="194" height="62" rx="10" fill="#e9f2ff"/>
      <text class="lane-biz" x="745" y="124" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', Arial" font-weight="700" font-size="24" fill="#1d4fb3">BUSINESS</text>
      <text class="lane-biz-sub" x="745" y="150" text-anchor="middle" font-family="Fredoka, 'Noto Sans Myanmar', Arial" font-weight="600" font-size="19" fill="#4a6aa8">Premium pass holders</text>
      <rect x="656" y="170" width="178" height="10" rx="5" fill="#f3c64d"/>
    </g>
    <!-- stanchions -->
    <g>${[0, 1, 2, 3, 4, 5].map(i => { const t = i / 5; const y = 215 + t * 640; const lx = 262 - t * 238, rx = 418 + t * 70; const s = 0.55 + t * 0.6; return `<g><circle cx="${lx}" cy="${y}" r="${7 * s}" fill="#f3c64d"/><rect x="${lx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g><g><circle cx="${rx}" cy="${y}" r="${7 * s}" fill="#f3c64d"/><rect x="${rx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g>`; }).join('')}</g>
    <g>${[0, 1, 2, 3, 4, 5].map(i => { const t = i / 5; const y = 215 + t * 640; const lx = 660 - t * 70, rx = 818 + t * 252; const s = 0.55 + t * 0.6; return `<g><circle cx="${lx}" cy="${y}" r="${7 * s}" fill="#f3c64d"/><rect x="${lx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g><g><circle cx="${rx}" cy="${y}" r="${7 * s}" fill="#f3c64d"/><rect x="${rx - 2 * s}" y="${y}" width="${4 * s}" height="${30 * s}" fill="#d19a2a"/></g>`; }).join('')}</g>
    <!-- floor arrows -->
    <g fill="#fff" opacity=".55"><path d="M340 320 l-26 36 h16 v28 h20 v-28 h16z"/><path d="M745 320 l-26 36 h16 v28 h20 v-28 h16z"/></g>
  </svg>`;

  // simple walking body (viewBox 100x120). colour injected
  Art.body = function (shirt, pants, premium) {
    return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
      <g class="leg legL"><rect x="30" y="76" width="16" height="38" rx="7" fill="${pants}"/><ellipse cx="38" cy="114" rx="13" ry="6" fill="#2b2b3a"/></g>
      <g class="leg legR"><rect x="54" y="76" width="16" height="38" rx="7" fill="${pants}"/><ellipse cx="62" cy="114" rx="13" ry="6" fill="#2b2b3a"/></g>
      <g class="arm-w armWL"><rect x="12" y="38" width="14" height="40" rx="7" fill="${shirt}"/><circle cx="19" cy="80" r="7" fill="#ffd9b5"/></g>
      <g class="arm-w armWR"><rect x="74" y="38" width="14" height="40" rx="7" fill="${shirt}"/><circle cx="81" cy="80" r="7" fill="#ffd9b5"/></g>
      <rect x="22" y="34" width="56" height="52" rx="18" fill="${shirt}"/>
      ${premium ? '<path d="M50 36 L40 52 L50 66 L60 52Z" fill="#fff"/><path d="M50 40 l-6 5 l6 5 l6 -5z" fill="#f3c64d"/>' : '<rect x="30" y="52" width="40" height="8" rx="4" fill="#fff" opacity=".35"/>'}
    </svg>`;
  };

  Art.seat = function (cls) {
    const c1 = cls === 'business' ? '#e0a53a' : '#5d7fb8';
    const c2 = cls === 'business' ? '#f6cd6c' : '#86a6d6';
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="6" width="84" height="88" rx="22" fill="${c1}"/><rect x="16" y="14" width="68" height="62" rx="18" fill="${c2}"/><rect x="2" y="40" width="16" height="44" rx="8" fill="${c1}"/><rect x="82" y="40" width="16" height="44" rx="8" fill="${c1}"/></svg>`;
  };

  global.Art = Art;
})(window);
