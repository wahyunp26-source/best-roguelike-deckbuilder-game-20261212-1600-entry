// art.js — every creature, the diver, and every card icon is a hand-drawn
// inline SVG. Flat shapes, bioluminescent glows, silhouettes that stay
// readable when the whole game is shrunk to a thumbnail.

const svg = (body, vb = '0 0 200 160') =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

const eye = (x, y, r = 5, glow = '#ffe27a') =>
  `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="${glow}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#10131c"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#fff"/>`;

export function heroArt() {
  return svg(`
  <path d="M118 18 q40 -14 52 18" stroke="#8a6a3b" stroke-width="7" fill="none" stroke-linecap="round"/>
  <rect x="118" y="52" width="30" height="62" rx="12" fill="#5b7a8c"/>
  <rect x="124" y="44" width="18" height="14" rx="4" fill="#c9a24d"/>
  <path d="M74 108 l-14 34 M98 108 l10 34" stroke="#33505f" stroke-width="17" stroke-linecap="round"/>
  <path d="M52 146 h22 M100 146 h24" stroke="#22262e" stroke-width="10" stroke-linecap="round"/>
  <path d="M58 62 q28 -16 52 0 l6 50 q-32 14 -64 0 z" fill="#2e6f7e"/>
  <path d="M58 62 q28 -16 52 0 l2 18 q-28 12 -56 0 z" fill="#3b8a99"/>
  <rect x="62" y="96" width="46" height="10" rx="4" fill="#8a6a3b"/>
  <circle cx="74" cy="101" r="4" fill="#ffd166"/><circle cx="96" cy="101" r="4" fill="#ffd166"/>
  <path d="M60 70 q-26 8 -30 34" stroke="#2e6f7e" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M112 72 q26 2 34 22" stroke="#2e6f7e" stroke-width="15" fill="none" stroke-linecap="round"/>
  <g><rect x="18" y="100" width="22" height="30" rx="5" fill="#3a3f4a"/><rect x="22" y="105" width="14" height="17" rx="3" fill="#ffd166"/>
  <circle cx="29" cy="113" r="16" fill="#ffd166" opacity=".28"/><path d="M24 100 q5 -8 10 0" stroke="#c9a24d" stroke-width="4" fill="none"/></g>
  <path d="M140 92 l44 -26" stroke="#c9a24d" stroke-width="5" stroke-linecap="round"/>
  <path d="M184 66 l-16 2 8 12 z" fill="#e8eef4"/>
  <circle cx="84" cy="42" r="34" fill="#c9a24d"/>
  <circle cx="84" cy="42" r="34" fill="none" stroke="#8a6a3b" stroke-width="4"/>
  <circle cx="84" cy="42" r="23" fill="#17384a"/>
  <circle cx="84" cy="42" r="23" fill="none" stroke="#8a6a3b" stroke-width="5"/>
  <ellipse cx="76" cy="34" rx="10" ry="6" fill="#bfe9ff" opacity=".75" transform="rotate(-24 76 34)"/>
  ${eye(84, 46, 4.5, '#bfe9ff')}
  <circle cx="52" cy="30" r="4" fill="#8a6a3b"/><circle cx="116" cy="30" r="4" fill="#8a6a3b"/>
  <circle cx="52" cy="56" r="4" fill="#8a6a3b"/><circle cx="116" cy="56" r="4" fill="#8a6a3b"/>
  <circle cx="40" cy="18" r="5" fill="#bfe9ff" opacity=".5"/><circle cx="56" cy="6" r="3.5" fill="#bfe9ff" opacity=".4"/>
  <circle cx="150" cy="30" r="4" fill="#bfe9ff" opacity=".45"/>`);
}

const CREATURES = {
  eel: () => svg(`
    <path d="M14 108 q36 -52 78 -34 q44 18 78 -22 l16 12 q-40 52 -92 34 q-42 -14 -66 26 z" fill="#9fd8e8" opacity=".88"/>
    <path d="M30 104 q34 -40 70 -26" stroke="#e6fbff" stroke-width="6" fill="none" opacity=".8" stroke-linecap="round"/>
    <path d="M84 66 q10 -20 30 -24 q-4 18 -16 28 z" fill="#5fb6cc"/>
    <path d="M168 46 l26 -18 -4 30 z" fill="#5fb6cc"/>
    ${eye(160, 58, 6, '#7df9ff')}
    <path d="M172 74 q10 4 16 -2" stroke="#17384a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="86" r="4" fill="#7df9ff"/><circle cx="104" cy="80" r="3" fill="#7df9ff"/><circle cx="46" cy="100" r="3" fill="#7df9ff"/>`),
  angler: () => svg(`
    <path d="M96 44 q6 -34 44 -40" stroke="#4a3b63" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="6" r="17" fill="#ffd166" opacity=".3"/><circle cx="146" cy="6" r="9" fill="#ffe9a8"/>
    <ellipse cx="96" cy="96" rx="72" ry="54" fill="#4a3b63"/>
    <path d="M30 78 q66 -34 132 0 q-10 26 -66 26 q-56 0 -66 -26z" fill="#5d4a7d"/>
    <path d="M34 104 q62 34 124 0 q-14 34 -62 34 q-48 0 -62 -34z" fill="#382c4e"/>
    ${[52, 74, 96, 118, 140].map((x) => `<path d="M${x} 104 l7 20 7 -20z" fill="#f2ead8"/>`).join('')}
    ${[64, 88, 112].map((x) => `<path d="M${x} 128 l6 -16 6 16z" fill="#f2ead8"/>`).join('')}
    ${eye(58, 74, 6)}${eye(134, 74, 6)}
    <path d="M28 108 q-20 10 -24 30 q22 2 34 -14z" fill="#382c4e"/>
    <path d="M164 108 q20 10 24 30 q-22 2 -34 -14z" fill="#382c4e"/>`),
  crab: () => svg(`
    ${[-1, 1].map((s) => [0, 1, 2].map((i) =>
      `<path d="M${100 + s * 44} ${104 + i * 6} q${s * 34} ${6 + i * 8} ${s * 44} ${26 + i * 6}" stroke="#a34a3a" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')).join('')}
    <ellipse cx="100" cy="92" rx="58" ry="40" fill="#c65b47"/>
    <path d="M48 78 q52 -30 104 0 q-8 20 -52 20 q-44 0 -52 -20z" fill="#dd7a5f"/>
    <path d="M76 58 q-6 -22 8 -32 M96 54 q0 -24 14 -32 M116 58 q8 -20 22 -24" stroke="#ff8fab" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="84" cy="24" r="7" fill="#ffb3c6"/><circle cx="112" cy="20" r="8" fill="#ff8fab"/><circle cx="140" cy="32" r="6" fill="#ffb3c6"/>
    <path d="M46 84 q-34 -16 -44 12 q-4 26 24 30 q24 2 30 -18z" fill="#dd7a5f"/>
    <path d="M154 84 q34 -16 44 12 q4 26 -24 30 q-24 2 -30 -18z" fill="#dd7a5f"/>
    <path d="M18 96 q14 6 26 0 M182 96 q-14 6 -26 0" stroke="#8a3a2c" stroke-width="5" fill="none"/>
    ${eye(84, 84, 6)}${eye(116, 84, 6)}
    <path d="M88 108 q12 8 24 0" stroke="#8a3a2c" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  jelly: () => svg(`
    ${[52, 74, 96, 118, 140].map((x, i) =>
      `<path d="M${x} 84 q${i % 2 ? 14 : -14} 26 0 44 q${i % 2 ? -12 : 12} 14 0 26" stroke="#ff8fab" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
    <path d="M36 88 q0 -62 64 -62 q64 0 64 62 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0z" fill="#ff7aa8" opacity=".92"/>
    <path d="M52 74 q4 -38 40 -44" stroke="#ffd3e2" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="100" cy="58" r="17" fill="#ff4d8d" opacity=".55"/>
    ${eye(82, 72, 5, '#ffd3e2')}${eye(118, 72, 5, '#ffd3e2')}
    <circle cx="64" cy="48" r="4" fill="#ffd3e2"/><circle cx="136" cy="44" r="4" fill="#ffd3e2"/>`),
  squid: () => svg(`
    ${[56, 78, 100, 122, 144].map((x, i) =>
      `<path d="M${x} 104 q${i % 2 ? 16 : -16} 22 ${i % 2 ? 4 : -4} 44" stroke="#8e44ad" stroke-width="10" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M100 8 q44 30 40 76 q-2 26 -40 26 q-38 0 -40 -26 q-4 -46 40 -76z" fill="#9b59c9"/>
    <path d="M62 44 q-30 6 -36 34 q24 6 40 -10z" fill="#7d3c98"/>
    <path d="M138 44 q30 6 36 34 q-24 6 -40 -10z" fill="#7d3c98"/>
    <path d="M78 30 q22 -14 44 0" stroke="#d2a6e8" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eye(80, 78, 8, '#e8b4ff')}${eye(120, 78, 8, '#e8b4ff')}
    <circle cx="100" cy="46" r="5" fill="#e8b4ff"/><circle cx="76" cy="58" r="3.5" fill="#e8b4ff"/><circle cx="126" cy="58" r="3.5" fill="#e8b4ff"/>`),
  isopod: () => svg(`
    ${[0, 1, 2, 3].map((i) => `<path d="M${44 + i * 8} ${118 + i * 2} l-24 18 M${156 - i * 8} ${118 + i * 2} l24 18" stroke="#6b7c8c" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <path d="M74 30 q-26 -20 -44 -14 M126 30 q26 -20 44 -14" stroke="#6b7c8c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="86" rx="66" ry="58" fill="#8496a8"/>
    ${[52, 74, 96, 118].map((y) => `<path d="M${100 - 62 + (y - 40) * 0.28} ${y} q62 18 ${124 - (y - 40) * 0.56} 0" stroke="#5f7185" stroke-width="7" fill="none"/>`).join('')}
    <path d="M52 52 q48 -26 96 0" stroke="#c3d2e0" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${eye(80, 44, 6, '#bfe9ff')}${eye(120, 44, 6, '#bfe9ff')}`),
  gulper: () => svg(`
    <path d="M138 96 q44 4 54 34 q-30 8 -54 -8z" fill="#2f6f5e"/>
    <path d="M26 30 q74 -26 122 14 q22 20 6 44 q-16 26 -66 24 q-58 -2 -72 -34 q-10 -30 10 -48z" fill="#37917a"/>
    <path d="M34 52 q56 -20 104 6 q-6 30 -54 32 q-48 0 -54 -28z" fill="#123c31"/>
    ${[52, 78, 104, 128].map((x) => `<path d="M${x} 50 l6 16 6 -14z" fill="#f2ead8"/>`).join('')}
    ${eye(56, 38, 6, '#a8ffd8')}
    <path d="M96 112 q-6 24 -26 34 q30 8 44 -16z" fill="#2f6f5e"/>
    <circle cx="120" cy="34" r="4" fill="#a8ffd8"/><circle cx="142" cy="48" r="3" fill="#a8ffd8"/>`),
  wraith: () => svg(`
    <path d="M100 10 q52 8 50 62 q-1 34 -14 52 l-12 -18 -12 24 -12 -24 -12 18 q-13 -18 -14 -52 q-2 -54 26 -62z" fill="#a8c8d8" opacity=".82"/>
    <path d="M62 44 q38 -22 76 0" stroke="#e6fbff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="80" cy="66" rx="9" ry="14" fill="#0d2733"/>
    <ellipse cx="120" cy="66" rx="9" ry="14" fill="#0d2733"/>
    <circle cx="80" cy="62" r="3.5" fill="#7df9ff"/><circle cx="120" cy="62" r="3.5" fill="#7df9ff"/>
    <ellipse cx="100" cy="96" rx="10" ry="15" fill="#0d2733"/>
    <path d="M52 92 q-26 12 -30 38 M148 92 q26 12 30 38" stroke="#a8c8d8" stroke-width="13" fill="none" stroke-linecap="round" opacity=".8"/>`),
  mimic: () => svg(`
    <rect x="34" y="78" width="132" height="62" rx="10" fill="#7a4a26"/>
    <rect x="34" y="78" width="132" height="14" fill="#5d3719"/>
    <path d="M30 80 q4 -52 70 -52 q66 0 70 52 q-70 18 -140 0z" fill="#96602f"/>
    <path d="M38 74 q62 16 124 0 q-8 22 -62 22 q-54 0 -62 -22z" fill="#3a1414"/>
    ${[52, 76, 100, 124, 148].map((x) => `<path d="M${x} 78 l7 18 7 -18z" fill="#f2ead8"/>`).join('')}
    <path d="M84 96 q16 26 34 6 q-4 20 -20 20 q-16 -2 -14 -26z" fill="#e05b7a"/>
    <rect x="88" y="34" width="24" height="30" rx="5" fill="#c9a24d"/>
    <circle cx="100" cy="50" r="6" fill="#5d4712"/>
    ${eye(58, 52, 7)}${eye(142, 52, 7)}
    <circle cx="52" cy="118" r="7" fill="#ffd166"/><circle cx="148" cy="118" r="7" fill="#ffd166"/>
    <path d="M44 140 l-8 14 M156 140 l8 14" stroke="#5d3719" stroke-width="10" stroke-linecap="round"/>`),
  hatchet: () => svg(`
    <path d="M150 70 l38 -30 q4 34 -6 58 l-34 -12z" fill="#5f8fa8"/>
    <path d="M28 84 q20 -52 76 -50 q46 2 58 34 q-8 30 -48 36 q-58 8 -86 -20z" fill="#8fc3d9"/>
    <path d="M44 96 q40 22 84 4 q-14 26 -48 24 q-28 -2 -36 -28z" fill="#d9f2fb"/>
    <path d="M84 104 q-4 26 -24 36 q28 6 42 -18z" fill="#5f8fa8"/>
    ${eye(66, 66, 11, '#bfe9ff')}
    <path d="M34 92 q12 8 26 4" stroke="#2c4a5a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="58" r="4" fill="#7df9ff"/><circle cx="126" cy="72" r="3" fill="#7df9ff"/><circle cx="92" cy="80" r="3" fill="#7df9ff"/>`),
  captain: () => svg(`
    <path d="M62 150 l6 -62 h64 l6 62z" fill="#274b5c"/>
    <path d="M84 88 l16 34 16 -34" fill="#e8e0cc"/>
    <rect x="64" y="118" width="72" height="10" fill="#8a6a3b"/>
    <circle cx="100" cy="123" r="7" fill="#ffd166"/>
    <path d="M64 94 q-30 10 -36 40 M136 94 q30 -4 44 -28" stroke="#274b5c" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M178 62 l14 -34" stroke="#e8eef4" stroke-width="7" stroke-linecap="round"/>
    <path d="M170 72 l18 -8" stroke="#c9a24d" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="100" cy="56" rx="30" ry="32" fill="#e8e0cc"/>
    <path d="M62 40 q38 -30 76 0 l6 12 q-44 -14 -88 0z" fill="#1c2f3a"/>
    <circle cx="100" cy="26" r="9" fill="#ffd166"/>
    <ellipse cx="88" cy="58" rx="8" ry="11" fill="#14202a"/>
    <ellipse cx="112" cy="58" rx="8" ry="11" fill="#14202a"/>
    <circle cx="88" cy="56" r="3" fill="#7df9ff"/><circle cx="112" cy="56" r="3" fill="#7df9ff"/>
    <path d="M86 82 h28 M92 76 v12 M100 76 v12 M108 76 v12" stroke="#b8ac8e" stroke-width="4"/>
    <path d="M70 96 q-8 26 4 44 M130 96 q8 26 -4 44" stroke="#3f7d5c" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  turtle: () => svg(`
    <path d="M40 118 q-30 16 -38 34 q28 6 48 -12z" fill="#3f7d6b"/>
    <path d="M160 118 q30 16 38 34 q-28 6 -48 -12z" fill="#3f7d6b"/>
    <ellipse cx="100" cy="96" rx="74" ry="52" fill="#2e6f5e"/>
    <path d="M34 92 q66 -52 132 0 q-10 30 -66 30 q-56 0 -66 -30z" fill="#37917a"/>
    ${[[70, 30, 26], [100, 14, 34], [130, 30, 26], [52, 52, 20], [148, 52, 20]].map(([x, y, h]) =>
      `<path d="M${x - 13} ${y + h} L${x} ${y} L${x + 13} ${y + h}z" fill="#b388ff" opacity=".92"/><path d="M${x} ${y} L${x + 13} ${y + h} L${x} ${y + h}z" fill="#8e5fd6"/>`).join('')}
    <ellipse cx="100" cy="128" rx="30" ry="20" fill="#57a88f"/>
    ${eye(88, 124, 6, '#d8b4ff')}${eye(112, 124, 6, '#d8b4ff')}
    <path d="M90 140 q10 6 20 0" stroke="#1d4a3c" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  leviathancalf: () => svg(`
    <path d="M158 66 l40 -34 q2 38 -16 62 l-30 -12z" fill="#b9cdd9"/>
    <path d="M16 92 q14 -56 84 -60 q58 -2 74 34 q-12 38 -72 42 q-64 4 -86 -16z" fill="#d7e6ee"/>
    <path d="M34 104 q56 26 118 2 q-18 28 -64 26 q-40 -2 -54 -28z" fill="#eef7fb"/>
    <path d="M92 108 q-2 30 -26 42 q34 6 50 -24z" fill="#b9cdd9"/>
    <path d="M60 44 q30 -16 62 -8" stroke="#ffffff" stroke-width="8" fill="none" stroke-linecap="round"/>
    ${eye(58, 74, 7, '#bfe9ff')}
    <path d="M26 94 q16 10 34 6" stroke="#5f7c8c" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${[70, 96, 122].map((x) => `<path d="M${x} 52 q4 22 -2 40" stroke="#a9c2d1" stroke-width="5" fill="none"/>`).join('')}`),
  urchin: () => svg(`
    ${Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; const x = 100 + Math.cos(a) * 44; const y = 88 + Math.sin(a) * 36; const x2 = 100 + Math.cos(a) * 78; const y2 = 88 + Math.sin(a) * 64; return `<path d="M${x} ${y} L${x2} ${y2}" stroke="#7a4a8c" stroke-width="7" stroke-linecap="round"/>`; }).join('')}
    <circle cx="100" cy="88" r="46" fill="#4a2c5c"/><circle cx="100" cy="88" r="34" fill="#5d3a73"/>
    ${eye(84, 82, 6, '#ff8fab')}${eye(116, 82, 6, '#ff8fab')}
    <path d="M84 106 q16 10 32 0" stroke="#ffd3e2" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  seahorse: () => svg(`
    <path d="M128 22 q34 10 26 44 q-6 26 -34 30 q-34 6 -40 34 q-4 24 22 24 q20 0 20 -18" stroke="#e0a83c" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M128 22 q34 10 26 44" stroke="#ffd166" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M140 18 l22 -10 -4 24z M118 14 l8 -14 10 18z" fill="#c65b47"/>
    <path d="M84 76 q-34 -18 -44 8 q24 18 48 6z" fill="#3fa7a0"/>
    ${eye(138, 40, 6)}<circle cx="104" cy="96" r="5" fill="#fff3d6"/><circle cx="92" cy="122" r="5" fill="#fff3d6"/>`),
  teller: () => svg(`
    <rect x="52" y="52" width="96" height="88" rx="14" fill="#33505f"/>
    <rect x="52" y="52" width="96" height="26" rx="12" fill="#c9a24d"/>
    <circle cx="100" cy="102" r="26" fill="#17384a"/><circle cx="100" cy="102" r="26" fill="none" stroke="#ffd166" stroke-width="5"/>
    <path d="M100 84 v18 l14 8" stroke="#ffd166" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eye(72, 65, 5)}${eye(128, 65, 5)}
    <path d="M52 96 q-34 4 -40 30 M148 96 q34 4 40 30" stroke="#33505f" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="128" r="10" fill="#ffd166"/><circle cx="164" cy="128" r="10" fill="#ffd166"/>`),
  vaultguard: () => svg(`
    <rect x="46" y="30" width="108" height="112" rx="16" fill="#5b7a8c"/>
    <rect x="60" y="44" width="80" height="84" rx="12" fill="#33505f"/>
    <circle cx="100" cy="86" r="30" fill="none" stroke="#c9a24d" stroke-width="9"/>
    <circle cx="100" cy="86" r="9" fill="#ffd166"/>
    ${[0, 60, 120, 180, 240, 300].map((d) => { const a = d * Math.PI / 180; return `<path d="M100 86 L${100 + Math.cos(a) * 30} ${86 + Math.sin(a) * 30}" stroke="#c9a24d" stroke-width="7" stroke-linecap="round"/>`; }).join('')}
    ${eye(76, 56, 5, '#ff6b6b')}${eye(124, 56, 5, '#ff6b6b')}
    <path d="M46 84 q-30 10 -34 38 M154 84 q30 10 34 38" stroke="#5b7a8c" stroke-width="16" fill="none" stroke-linecap="round"/>`),
  lanternshark: () => svg(`
    <path d="M8 92 q54 -46 116 -34 q44 8 68 30 q-26 30 -72 34 q-64 6 -112 -30z" fill="#4a7fd6"/>
    <path d="M28 100 q70 26 140 -4 q-30 24 -74 24 q-44 0 -66 -20z" fill="#dceeff"/>
    <path d="M84 60 q10 -34 40 -40 q-2 30 -18 46z" fill="#33549c"/>
    <path d="M14 92 L-2 62 q30 2 40 22z M14 96 L0 126 q28 -6 38 -24z" fill="#33549c"/>
    ${[128, 144, 160].map((x) => `<path d="M${x} 104 l6 16 6 -16z" fill="#fff"/>`).join('')}
    <path d="M150 58 q16 -30 40 -34" stroke="#33549c" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="194" cy="24" r="14" fill="#ffd166" opacity=".35"/><circle cx="194" cy="24" r="7" fill="#ffe9a8"/>
    ${eye(158, 80, 6, '#ff6b6b')}`),
  pearlthief: () => svg(`
    <ellipse cx="100" cy="92" rx="56" ry="44" fill="#2e6f7e"/>
    <path d="M48 76 q52 -32 104 0 l0 18 q-52 -20 -104 0z" fill="#17384a"/>
    ${eye(78, 86, 6)}${eye(122, 86, 6)}
    <path d="M82 116 q18 10 36 0" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M52 108 q-36 16 -30 40 M148 108 q36 16 30 40" stroke="#2e6f7e" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="142" r="13" fill="#fff6e8"/><circle cx="174" cy="142" r="13" fill="#fff6e8"/>
    <path d="M70 52 q30 -22 60 0 l-8 -22 q-22 -12 -44 0z" fill="#c65b47"/>`),
  trenchworm: () => svg(`
    ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${44 + i * 30}" cy="${104 - i * 9}" rx="30" ry="26" fill="${i % 2 ? '#8c5a7d' : '#a9718f'}"/>`).join('')}
    <circle cx="168" cy="62" r="30" fill="#7a4a68"/>
    <path d="M146 66 q22 20 44 0 q-6 24 -22 24 q-16 0 -22 -24z" fill="#3a2436"/>
    ${[152, 166, 180].map((x) => `<path d="M${x} 72 l5 14 5 -14z" fill="#f2ead8"/>`).join('')}
    ${eye(156, 48, 5, '#ff8fab')}${eye(182, 48, 5, '#ff8fab')}
    <circle cx="70" cy="86" r="5" fill="#ffd3e2"/><circle cx="104" cy="76" r="5" fill="#ffd3e2"/>`),
  siren: () => svg(`
    <path d="M100 128 q-44 10 -58 26 q40 6 58 -10 q18 16 58 10 q-14 -16 -58 -26z" fill="#3fa7a0"/>
    <path d="M78 62 q22 -14 44 0 l8 66 q-30 14 -60 0z" fill="#5fd6cc"/>
    <circle cx="100" cy="44" r="28" fill="#f2c9d8"/>
    <path d="M72 44 q-6 -40 28 -44 q34 4 28 44 q14 34 -4 52 q-4 -30 -24 -34 q-20 4 -24 34 q-18 -18 -4 -52z" fill="#7a4a8c"/>
    ${eye(88, 46, 5, '#ff8fab')}${eye(112, 46, 5, '#ff8fab')}
    <path d="M90 62 q10 8 20 0" stroke="#c65b8c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 76 q-34 8 -42 34 M124 76 q34 8 42 34" stroke="#f2c9d8" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="112" r="5" fill="#ffd166"/><circle cx="166" cy="112" r="5" fill="#ffd166"/>`),
  kraken: () => svg(`
    ${[-64, -38, -12, 14, 40, 66].map((dx, i) => `<path d="M${100 + dx * 0.5} 96 q${dx} 18 ${dx * 1.15} ${44 + (i % 2) * 10}" stroke="#7a3a5c" stroke-width="17" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M44 96 q0 -72 56 -72 q56 0 56 72 q-28 16 -56 16 q-28 0 -56 -16z" fill="#9c4a73"/>
    <path d="M62 62 q10 -28 38 -32" stroke="#d98cb3" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${eye(78, 80, 7, '#ffd166')}${eye(122, 80, 7, '#ffd166')}
    <path d="M82 104 q18 12 36 0" stroke="#5c2a44" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="64" cy="48" r="6" fill="#ffd3e2"/><circle cx="136" cy="42" r="6" fill="#ffd3e2"/>`),
  banker: () => svg(`
    <rect x="58" y="58" width="84" height="84" rx="14" fill="#26324a"/>
    <path d="M84 58 l16 26 16 -26 l-6 84 h-20z" fill="#e8eef4"/>
    <path d="M100 84 l-7 34 7 16 7 -16z" fill="#c0392b"/>
    <circle cx="100" cy="38" r="27" fill="#d9c8a8"/>
    <rect x="66" y="8" width="68" height="12" rx="5" fill="#171f30"/><rect x="78" y="-16" width="44" height="28" rx="5" fill="#171f30"/>
    ${eye(88, 40, 5, '#ffd166')}${eye(112, 40, 5, '#ffd166')}
    <path d="M86 56 q14 8 28 0" stroke="#8a6a3b" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M58 84 q-36 10 -42 42 M142 84 q36 10 42 42" stroke="#26324a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="22" cy="128" r="12" fill="#ffd166"/><circle cx="178" cy="128" r="12" fill="#ffd166"/>`),
  anglerking: () => svg(`
    <path d="M92 40 q2 -36 44 -44" stroke="#6b2a3a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="142" cy="0" r="20" fill="#ff6b6b" opacity=".3"/><circle cx="142" cy="0" r="10" fill="#ffb3b3"/>
    <ellipse cx="98" cy="98" rx="78" ry="56" fill="#6b2a3a"/>
    <path d="M28 80 q70 -36 140 0 q-12 28 -70 28 q-58 0 -70 -28z" fill="#8c3a4e"/>
    <path d="M62 44 l10 -26 14 20 12 -30 12 30 14 -20 10 26 q-36 12 -72 0z" fill="#ffd166"/>
    ${[46, 70, 94, 118, 142].map((x) => `<path d="M${x} 108 l8 24 8 -24z" fill="#f2ead8"/>`).join('')}
    ${eye(56, 76, 7, '#ff6b6b')}${eye(140, 76, 7, '#ff6b6b')}
    <path d="M24 112 q-22 12 -26 34 q24 2 38 -16z M172 112 q22 12 26 34 q-24 2 -38 -16z" fill="#4e1e2b"/>`),
  mother: () => svg(`
    <path d="M100 128 q-84 6 -92 -44 q-4 -44 40 -58 q24 26 52 26 q28 0 52 -26 q44 14 40 58 q-8 50 -92 44z" fill="#8e5a7d"/>
    <path d="M100 52 q-52 -44 -86 -22 q-16 12 -6 30 q40 -8 92 -8z" fill="#a9718f"/>
    <path d="M100 52 q52 -44 86 -22 q16 12 6 30 q-40 -8 -92 -8z" fill="#a9718f"/>
    <ellipse cx="100" cy="96" rx="58" ry="40" fill="#f2c9d8"/>
    <circle cx="100" cy="88" r="42" fill="#ffd166" opacity=".28"/>
    <circle cx="100" cy="88" r="27" fill="#fff6e8"/>
    <ellipse cx="90" cy="78" rx="11" ry="7" fill="#ffffff" transform="rotate(-24 90 78)"/>
    <circle cx="100" cy="88" r="27" fill="none" stroke="#e8c9a8" stroke-width="3"/>
    ${eye(52, 108, 6, '#ffd3e2')}${eye(148, 108, 6, '#ffd3e2')}
    <path d="M40 128 q-22 14 -24 30 M160 128 q22 14 24 30" stroke="#8e5a7d" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="44" r="5" fill="#ffd3e2"/><circle cx="134" cy="44" r="5" fill="#ffd3e2"/><circle cx="100" cy="30" r="4" fill="#ffd3e2"/>`),
};

export function enemyArt(id) {
  return (CREATURES[id] || CREATURES.eel)();
}

// ---- card icons: one bold glyph per card, drawn in a 64x64 box ----
const ICONS = {
  harpoon: '<path d="M10 54 L46 18" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M46 6 l8 14 -16 2z" fill="#fff"/><path d="M38 26 l-10 -2 6 10z" fill="#ffd166"/>',
  shield: '<path d="M32 6 l20 7 v16 q0 20 -20 29 q-20 -9 -20 -29 V13z" fill="#fff"/><path d="M32 14 l12 4 v11 q0 13 -12 19 q-12 -6 -12 -19 V18z" fill="#ffd166"/>',
  lantern: '<rect x="20" y="18" width="24" height="34" rx="6" fill="#fff"/><rect x="26" y="25" width="12" height="20" rx="4" fill="#ffd166"/><path d="M24 18 q8 -12 16 0" stroke="#fff" stroke-width="5" fill="none"/>',
  anchor: '<circle cx="32" cy="12" r="7" fill="none" stroke="#fff" stroke-width="6"/><path d="M32 19 v34 M14 34 h36 M12 40 q2 16 20 16 q18 0 20 -16 M12 40 l-4 -10 M12 40 l11 -3 M52 40 l4 -10 M52 40 l-11 -3" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>',
  net: '<circle cx="32" cy="32" r="24" fill="none" stroke="#fff" stroke-width="5"/><path d="M12 24 h40 M12 40 h40 M24 12 v40 M40 12 v40" stroke="#fff" stroke-width="4"/>',
  suit: '<path d="M22 8 h20 l8 14 -8 4 v30 H22 V26 l-8 -4z" fill="#fff"/><circle cx="32" cy="34" r="7" fill="#ffd166"/>',
  bubble: '<circle cx="26" cy="38" r="16" fill="#fff" opacity=".9"/><circle cx="44" cy="20" r="10" fill="#fff" opacity=".65"/><circle cx="20" cy="32" r="5" fill="#bfe9ff"/>',
  shard: '<path d="M14 50 L30 10 l8 30z" fill="#fff"/><path d="M34 52 L50 18 l6 28z" fill="#ffd166"/>',
  sonar: '<circle cx="32" cy="32" r="6" fill="#fff"/><path d="M20 20 a17 17 0 0 0 0 24 M44 20 a17 17 0 0 1 0 24 M12 12 a28 28 0 0 0 0 40 M52 12 a28 28 0 0 1 0 40" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
  bucket: '<path d="M14 22 h36 l-5 34 H19z" fill="#fff"/><path d="M14 22 q18 -16 36 0" stroke="#ffd166" stroke-width="6" fill="none"/><circle cx="28" cy="38" r="5" fill="#e05b7a"/><circle cx="40" cy="44" r="4" fill="#e05b7a"/>',
  weight: '<path d="M14 26 h36 l6 28 H8z" fill="#fff"/><rect x="24" y="12" width="16" height="12" rx="4" fill="#ffd166"/>',
  patch: '<rect x="10" y="22" width="44" height="20" rx="10" fill="#fff" transform="rotate(-24 32 32)"/><circle cx="32" cy="32" r="6" fill="#e05b7a"/>',
  hook: '<path d="M40 6 v30 a14 14 0 1 1 -28 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 6 l10 12 -16 2z" fill="#ffd166"/>',
  cloud: '<ellipse cx="32" cy="40" rx="24" ry="14" fill="#fff"/><ellipse cx="24" cy="30" rx="15" ry="12" fill="#fff"/><ellipse cx="42" cy="30" rx="14" ry="11" fill="#e8eef4"/>',
  kelp: '<path d="M22 58 q-10 -18 0 -30 q10 -12 0 -24 M42 58 q10 -18 0 -30 q-10 -12 0 -24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',
  vial: '<path d="M26 6 h12 v14 l10 22 a10 10 0 0 1 -9 14 H25 a10 10 0 0 1 -9 -14 l10 -22z" fill="#fff"/><path d="M20 40 h24 l4 8 a6 6 0 0 1 -5 8 H21 a6 6 0 0 1 -5 -8z" fill="#7be495"/>',
  coral: '<path d="M32 58 V30 M32 40 q-16 -2 -18 -20 M32 34 q16 -4 16 -22 M18 34 q-10 -2 -12 -14 M46 28 q10 -4 10 -16" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="14" cy="16" r="6" fill="#ff8fab"/><circle cx="50" cy="10" r="6" fill="#ff8fab"/><circle cx="56" cy="28" r="5" fill="#ffb3c6"/>',
  twin: '<path d="M8 56 L38 16 M26 58 L54 12" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 6 l6 14 -15 0z M54 4 l6 14 -15 0z" fill="#ffd166"/>',
  wave: '<path d="M4 26 q12 -14 24 0 q12 14 24 0 M4 44 q12 -14 24 0 q12 14 24 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',
  oil: '<path d="M32 6 q16 22 16 34 a16 16 0 1 1 -32 0 q0 -12 16 -34z" fill="#ffd166"/><ellipse cx="26" cy="38" rx="5" ry="8" fill="#fff" opacity=".8"/>',
  spike: '<path d="M32 4 L44 44 L32 58 L20 44z" fill="#fff"/><path d="M32 4 L44 44 L32 58z" fill="#ffd166"/>',
  magnet: '<path d="M16 8 v26 a16 16 0 0 0 32 0 V8 H34 v26 a2 2 0 0 1 -4 0 V8z" fill="#fff"/><rect x="16" y="8" width="14" height="12" fill="#e05b7a"/><rect x="34" y="8" width="14" height="12" fill="#e05b7a"/>',
  line: '<path d="M8 54 q24 -36 48 -44" stroke="#fff" stroke-width="5" fill="none"/><path d="M24 38 l-4 -12 M38 26 l-2 -13 M50 16 l2 -12" stroke="#7be495" stroke-width="6" stroke-linecap="round"/>',
  gauge: '<path d="M10 46 a24 24 0 0 1 44 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M32 44 L46 26" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="44" r="6" fill="#fff"/>',
  ink: '<ellipse cx="32" cy="36" rx="22" ry="18" fill="#fff"/><circle cx="16" cy="20" r="8" fill="#fff" opacity=".7"/><circle cx="48" cy="16" r="6" fill="#fff" opacity=".55"/>',
  current: '<path d="M6 20 h34 a9 9 0 1 0 -9 -12 M6 36 h42 a9 9 0 1 1 -9 12 M6 50 h26" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>',
  knife: '<path d="M14 50 L44 12 q8 16 -6 30 L22 54z" fill="#fff"/><path d="M14 50 l-6 8 M20 44 l8 8" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>',
  heart: '<path d="M32 56 q-26 -16 -26 -34 a13 13 0 0 1 26 -4 a13 13 0 0 1 26 4 q0 18 -26 34z" fill="#fff"/><path d="M18 30 h10 l4 -8 6 14 4 -6 h8" stroke="#e05b7a" stroke-width="5" fill="none" stroke-linecap="round"/>',
  bomb: '<circle cx="30" cy="40" r="20" fill="#fff"/><path d="M40 24 q4 -12 16 -14" stroke="#ffd166" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56 4 l2 8 M48 8 l7 5 M58 14 l-8 1" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/><ellipse cx="23" cy="33" rx="6" ry="4" fill="#bfe9ff"/>',
  pearl: '<circle cx="32" cy="34" r="20" fill="#fff"/><ellipse cx="25" cy="27" rx="7" ry="4.5" fill="#e8eef4" transform="rotate(-24 25 27)"/><path d="M32 4 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd166"/>',
  vortex: '<path d="M32 8 a24 24 0 1 1 -17 41 M32 20 a12 12 0 1 0 9 20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#ffd166"/>',
  lung: '<path d="M30 8 v20 M30 28 q-20 -4 -20 16 q0 14 14 14 q8 0 6 -14z M34 28 q20 -4 20 16 q0 14 -14 14 q-8 0 -6 -14z" fill="#fff"/>',
  shell: '<path d="M8 48 q-2 -30 24 -38 q26 8 24 38 q-24 10 -48 0z" fill="#fff"/><path d="M32 12 v38 M18 18 q6 16 4 32 M46 18 q-6 16 -4 32" stroke="#ffd166" stroke-width="5" fill="none"/>',
  bloom: '<circle cx="32" cy="20" r="11" fill="#fff"/><circle cx="18" cy="34" r="11" fill="#fff"/><circle cx="46" cy="34" r="11" fill="#fff"/><circle cx="24" cy="48" r="11" fill="#fff"/><circle cx="40" cy="48" r="11" fill="#fff"/><circle cx="32" cy="35" r="9" fill="#ffd166"/>',
  claw: '<path d="M18 6 q-8 26 8 44 M34 4 q-6 28 10 46 M50 8 q-2 26 8 40" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>',
  cannon: '<path d="M8 44 L44 20 l8 12 L18 54z" fill="#fff"/><circle cx="18" cy="52" r="8" fill="#ffd166"/><circle cx="52" cy="14" r="7" fill="#fff"/>',
  key: '<circle cx="20" cy="44" r="13" fill="none" stroke="#fff" stroke-width="8"/><path d="M29 35 L54 10 M44 20 l9 9 M36 28 l8 8" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
};

export function cardIcon(icon) {
  return svg(ICONS[icon] || ICONS.pearl, '0 0 64 64');
}

export const NODE_ICONS = {
  combat: '⚔️', elite: '💀', rest: '🔥', shop: '🐚', event: '❓', treasure: '💎', boss: '👑', start: '⚓',
};
export const NODE_LABELS = {
  combat: 'Hunt', elite: 'Elite', rest: 'Air Pocket', shop: 'Shell Market',
  event: 'Strange Current', treasure: 'Sunken Cache', boss: 'THE VAULT', start: 'Surface',
};
