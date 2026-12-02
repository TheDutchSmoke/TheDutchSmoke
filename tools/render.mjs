// Version A: "my little corner". The pink browser window with the heart-faced computer, refined, plus a desk plant
// whose blossoms follow the number of active days in the last 30 days, a row of pots for the last 12 weeks and a jam
// jar of what my pull requests are made of.
import { esc, fontFace, write, plural, clip, rng, PROJECTS, helpedLinks, MONTHS } from './lib.mjs';

const THEMES = {
  light: {
    bg1: '#FFF3F9', bg2: '#F1E9FF', chrome: '#FFE0EF', line: '#EDBDD7', accent: '#D81779', soft: '#F5ADCF',
    ink: '#502A49', muted: '#865B7C', face: '#FFFBFE', screen: '#FCE6F3', shade: '#E7B5D2',
    leaf: '#8DBE98', leafDeep: '#5E9470', pot: '#CDBDF2', potRim: '#B9A5EC', soil: '#8B6A7E', bud: '#F7C6DD',
  },
  dark: {
    bg1: '#291E31', bg2: '#33244A', chrome: '#392338', line: '#704664', accent: '#FF8DC4', soft: '#B96191',
    ink: '#FFE9F5', muted: '#D7AFC8', face: '#46314C', screen: '#34283F', shade: '#19151F',
    leaf: '#78AE86', leafDeep: '#4F8461', pot: '#5E4A7C', potRim: '#6F5A90', soil: '#2A1F2C', bud: '#8E4D72',
  },
};

const PHRASES = ['welcome to my little corner ♡', 'self-hosting little things', 'making small tools', 'playing the occasional game'];

const heart = (fill, extra = '') => `<path ${extra} d="M0 9C-3 6-12 0-12-6C-12-14-3-16 0-8C3-16 12-14 12-6C12 0 3 6 0 9Z" fill="${fill}"/>`;
const star = (x, y, s, fill, cls = '') =>
  `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12Z" fill="${fill}"/>`;
const n1 = v => +v.toFixed(1);
// A blossom: petals around a heart of accent pink. No two are quite alike: each is turned its own way and its petals
// differ a little in length and width. `rand` is seeded, so a blossom looks the same on every run. The kinds differ in
// how many petals they have, how wide a petal is against its length and how big the heart is.
const BLOOMS = {
  five: { petals: 5, wide: 0.7, heart: 0.42 },
  six: { petals: 6, wide: 0.54, heart: 0.36 },
  four: { petals: 4, wide: 0.86, heart: 0.4 },
  many: { petals: 8, wide: 0.38, heart: 0.48 },
};
function blossom(t, r, rand, kind = 'five', look = 0) {
  const b = BLOOMS[kind], step = 360 / b.petals, turn = rand() * step;
  const petals = Array.from({ length: b.petals }, (_, k) => {
    const a = turn + k * step + (rand() - 0.5) * step * 0.14, len = r * (0.9 + rand() * 0.2), wide = r * (b.wide - 0.07 + rand() * 0.14);
    return `<ellipse cx="0" cy="${n1(-len * 0.9)}" rx="${n1(wide)}" ry="${n1(len)}" transform="rotate(${Math.round(a)})"/>`;
  }).join('');
  // `look` moves the heart off the middle: a head that nods shows it lower down
  return `${petals}<circle cx="${n1((rand() - 0.5) * r * 0.16)}" cy="${n1((rand() - 0.5) * r * 0.16 + look * r)}" r="${n1(r * b.heart)}" fill="${t.accent}"/>`;
}

// The plant: three stems, leaves, and nine places where a blossom (or a closed bud) can sit.
const SLOTS = [
  [952, 118, 15], [990, 88, 16], [1030, 128, 14], // tips
  [965, 160, 11], [1003, 136, 11], [1016, 170, 10], // along the stems
  [942, 150, 9], [1043, 158, 9], [978, 122, 9], // little side shoots
];

function plant(t, blooms) {
  const stems = [
    'M985 218C980 190 962 160 952 118', 'M987 218C990 170 992 130 990 88', 'M989 218C1000 190 1022 160 1030 128',
    'M968 172C958 166 948 160 942 150', 'M1008 182C1022 176 1036 168 1043 158', 'M988 150C984 140 980 132 978 122',
  ];
  const leaves = [[968, 180, -38, 15], [1004, 196, 34, 14], [958, 140, -20, 12], [1024, 150, 30, 12], [992, 120, 8, 11], [975, 205, -60, 10]];
  const parts = SLOTS.map(([x, y, r], i) => i < blooms
    ? `<g transform="translate(${x} ${y})"><g class="bloom" style="animation-delay:${(0.35 + i * 0.22).toFixed(2)}s" fill="${t.soft}">${blossom(t, r, rng(`blossom ${i}`))}</g></g>`
    : `<g transform="translate(${x} ${y})"><ellipse rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.62).toFixed(1)}" fill="${t.bud}"/><path d="M${-r * 0.42} ${r * 0.2}Q0 ${r * 0.75} ${r * 0.42} ${r * 0.2}" fill="${t.leaf}"/></g>`);
  return `<g class="sway">
${stems.map(d => `<path d="${d}" fill="none" stroke="${t.leafDeep}" stroke-width="3" stroke-linecap="round"/>`).join('\n')}
${leaves.map(([x, y, a, s]) => `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${s * 0.45}" transform="rotate(${a} ${x} ${y})" fill="${t.leaf}"/>`).join('\n')}
${parts.join('\n')}
</g>
<path d="M941 222H1029L1018 278H952Z" fill="${t.pot}"/>
<rect x="936" y="212" width="98" height="16" rx="8" fill="${t.potRim}"/>
<g transform="translate(985 252) scale(0.62)">${heart(t.face, 'opacity=".75"')}</g>`;
}

function computer(t) {
  // The incumbent drawing, scaled into the new header.
  return `<g transform="translate(73 27) scale(0.82)"><g transform="rotate(5 885 210)">
<ellipse cx="889" cy="309" rx="112" ry="12" fill="${t.shade}" opacity=".5"/>
<path d="M869 258L860 296H915L907 258Z" fill="${t.soft}" stroke="${t.line}" stroke-width="2"/>
<rect x="833" y="291" width="110" height="13" rx="6.5" fill="${t.chrome}" stroke="${t.line}" stroke-width="2"/>
<rect x="775" y="113" width="225" height="161" rx="22" fill="${t.soft}"/>
<rect x="775" y="106" width="225" height="161" rx="22" fill="${t.face}" stroke="${t.line}" stroke-width="2"/>
<rect x="791" y="123" width="193" height="111" rx="13" fill="${t.screen}" stroke="${t.line}"/>
<g class="float">
<g transform="translate(888 174) scale(2)">${heart(t.accent)}</g>
<g class="blink"><circle cx="879" cy="170" r="2.4" fill="${t.face}"/><circle cx="897" cy="170" r="2.4" fill="${t.face}"/></g>
<path d="M883 177Q888 183 893 177" fill="none" stroke="${t.face}" stroke-width="2.2" stroke-linecap="round"/>
</g>
<circle cx="974" cy="250" r="3" fill="${t.accent}"/>
<path d="M877 249H899" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>
</g>
<g transform="translate(979 112) rotate(15)" fill="${t.chrome}" stroke="${t.accent}" stroke-width="2.5" stroke-linejoin="round">
<path d="M0 0C-17-23-43-19-36 1C-30 13-9 10 0 0ZM0 0C17-23 43-19 36 1C30 13 9 10 0 0Z"/>
<path d="M-3 2L-20 30L-6 26L-2 34L6 3M4 3L20 30L25 21L35 23L11-2"/>
<ellipse rx="7" ry="8"/>
</g></g>`;
}

function header(root, t, s) {
  const blooms = Math.min(SLOTS.length, Math.round((s.active30 * SLOTS.length) / 15));
  const desc = `A pink browser window with a little heart-faced computer wearing a bow, and a plant in a pot next to it with ${plural(blooms, 'blossom', 'blossoms')}: the more days I was active in the last month, the more it blooms. The line under the name cycles through: ${PHRASES.join(', ')}.`;
  return {
    blooms,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="300" viewBox="0 0 1100 300" role="img" aria-labelledby="t d">
<title id="t">hi, i'm TheDutchSmoke.</title><desc id="d">${esc(desc)}</desc>
<defs>
<linearGradient id="bg" x2="1" y2="1"><stop stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/></linearGradient>
<clipPath id="clip"><rect x="1" y="1" width="1098" height="298" rx="26"/></clipPath>
</defs>
<style>
${fontFace(root, 'Zen Maru Black', 'zen-maru-black.woff2', 900)}
${fontFace(root, 'Zen Maru Bold', 'zen-maru-bold.woff2', 700)}
.name{font-family:'Zen Maru Black',sans-serif;font-size:56px;letter-spacing:-1px}
.phrase{font-family:'Zen Maru Bold',sans-serif;font-size:31px;opacity:0;animation:phrase 14s infinite both}
.twinkle{animation:twinkle 7s ease-in-out infinite}.late{animation-delay:-3s}
.float{animation:float 8s ease-in-out infinite}
.blink{transform-box:fill-box;transform-origin:center;animation:blink 6s infinite}
.sway{transform-origin:985px 218px;animation:sway 9s ease-in-out infinite}
.bloom{transform-box:fill-box;transform-origin:center;animation:bloom .9s cubic-bezier(.3,1.6,.5,1) both}
@keyframes phrase{0%{opacity:0;transform:translateY(8px)}3%{opacity:1;transform:none}23%{opacity:1;transform:none}26%{opacity:0;transform:translateY(-8px)}100%{opacity:0}}
@keyframes twinkle{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.1)}}
@keyframes sway{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}
@keyframes bloom{from{transform:scale(0)}to{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.phrase,.twinkle,.float,.blink,.sway,.bloom{animation:none}.p0{opacity:1}}
</style>
<g clip-path="url(#clip)">
<rect width="1100" height="300" fill="url(#bg)"/>
<rect width="1100" height="44" fill="${t.chrome}"/>
<path d="M0 44H1100" stroke="${t.line}"/>
<circle cx="28" cy="22" r="5" fill="${t.accent}"/><circle cx="46" cy="22" r="5" fill="${t.soft}"/><circle cx="64" cy="22" r="5" fill="${t.line}"/>
<g transform="translate(1066 24) scale(0.62)">${heart(t.accent)}</g>
<circle cx="900" cy="214" r="150" fill="${t.chrome}" opacity=".5"/>
<text class="name" x="54" y="152" fill="${t.ink}">hi, i'm TheDutchSmoke<tspan fill="${t.accent}">.</tspan></text>
${PHRASES.map((p, i) => `<text class="phrase p${i}" x="56" y="208" fill="${i % 2 ? t.muted : t.accent}" style="animation-delay:${i * 3.5}s">${esc(p)}</text>`).join('\n')}
<path d="M690 278H1072" stroke="${t.line}" stroke-width="2" stroke-linecap="round"/>
${computer(t)}
${plant(t, blooms)}
</g>
<rect x="1" y="1" width="1098" height="298" rx="26" fill="none" stroke="${t.line}" stroke-width="2"/>
</svg>`,
  };
}

// Project art on a 64x64 grid, shown as desktop icons (tile + label) under the window.
const ART = {
  map: `<path d="M14 21L25 17L39 21L50 17V44L39 48L25 44L14 48Z" fill="#F1E9FF" stroke="#C9B6EE" stroke-width="2" stroke-linejoin="round"/>
<path d="M25 17V44M39 21V48" stroke="#C9B6EE" stroke-width="2"/>
<path d="M32 15C26 15 22 19.5 22 25C22 32 32 41 32 41C32 41 42 32 42 25C42 19.5 38 15 32 15Z" fill="#D81779"/>
<circle cx="32" cy="25" r="4" fill="#FFFBFE"/>`,
  road: `<rect x="8" y="26" width="48" height="18" fill="#B8A9D9"/>
<path d="M11 35H53" stroke="#FFFBFE" stroke-width="2.5" stroke-dasharray="5 5" stroke-linecap="round"/>
<rect x="16" y="12" width="14" height="14" rx="4" fill="#FFFBFE" stroke="#D81779" stroke-width="2"/>
<circle cx="21" cy="18" r="1.6" fill="#502A49"/><circle cx="26" cy="18" r="1.6" fill="#502A49"/>
<rect x="36" y="44" width="14" height="14" rx="4" fill="#F5ADCF" stroke="#D81779" stroke-width="2"/>
<circle cx="41" cy="50" r="1.6" fill="#502A49"/><circle cx="46" cy="50" r="1.6" fill="#502A49"/>`,
  sprinkles: [
    [20, 20, 30, '#D81779'], [32, 18, -20, '#9DCB7E'], [45, 21, 60, '#8FB8F0'], [19, 33, -50, '#F7B955'], [32, 32, 15, '#B98CE8'],
    [45, 34, -35, '#D81779'], [21, 46, 70, '#8FB8F0'], [33, 45, -10, '#F5ADCF'], [45, 46, 40, '#9DCB7E'],
  ].map(([x, y, a, c]) => `<rect x="${x - 5}" y="${y - 2.2}" width="10" height="4.4" rx="2.2" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('\n'),
  tv: `<path d="M26 17L20 9M38 17L44 9" stroke="#C9B6EE" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="9" r="2.4" fill="#D81779"/><circle cx="44" cy="9" r="2.4" fill="#D81779"/>
<rect x="10" y="17" width="44" height="31" rx="7" fill="#F1E9FF" stroke="#C9B6EE" stroke-width="2"/>
<rect x="15" y="22" width="34" height="21" rx="4" fill="#FFFBFE"/>
<path d="M29 27.5V37.5L37.5 32.5Z" fill="#D81779" stroke="#D81779" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M18 48L15 54M46 48L49 54" stroke="#C9B6EE" stroke-width="2.4" stroke-linecap="round"/>`,
  console: `<rect x="15" y="9" width="34" height="47" rx="8" fill="#F5ADCF" stroke="#D81779" stroke-width="2"/>
<rect x="20" y="14" width="24" height="18" rx="3" fill="#FFFBFE"/>
<path d="M32 26C31 25 28 23 28 21C28 19 30.5 18.5 32 20.5C33.5 18.5 36 19 36 21C36 23 33 25 32 26Z" fill="#D81779"/>
<rect x="21" y="41" width="10" height="3.6" rx="1.2" fill="#502A49"/><rect x="24.2" y="37.8" width="3.6" height="10" rx="1.2" fill="#502A49"/>
<circle cx="39" cy="40" r="2.8" fill="#FFFBFE"/><circle cx="44" cy="45" r="2.8" fill="#FFFBFE"/>`,
};
function appIcon(root, t, p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="172" viewBox="0 0 150 172" role="img" aria-label="${esc(p.name)}: ${esc(p.short)}">
<style>${fontFace(root, 'Zen Maru Bold', 'zen-maru-bold.woff2', 700)}.l{font-family:'Zen Maru Bold',sans-serif;font-size:18px;letter-spacing:-.3px}.s{font-size:15px;letter-spacing:0}</style>
<ellipse cx="75" cy="106" rx="40" ry="5" fill="${t.shade}" opacity=".55"/>
<g transform="translate(27 6) scale(1.5)"><rect x="1" y="1" width="62" height="62" rx="16" fill="#FFE0EF" stroke="#EDBDD7" stroke-width="2"/>${ART[p.key]}</g>
<text class="l" x="75" y="136" text-anchor="middle" fill="${t.ink}">${esc(p.name)}</text>
<text class="l s" x="75" y="158" text-anchor="middle" fill="${t.muted}">${esc(p.short)}</text>
</svg>`;
}

// A small window in the header's style (soft gradient, chrome bar with three dots), so the parts below the header read
// as windows on the same little desktop instead of loose pictures.
const WINDOW_CSS = `.wt{font-family:'Zen Maru Bold',sans-serif;font-size:21px}.ws{font-family:'Zen Maru Bold',sans-serif;font-size:17px}`;
function frame(t, w, h, rx, title, sub, body) {
  return `<defs><linearGradient id="wbg" x2="1" y2="1"><stop stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/></linearGradient>
<clipPath id="wclip"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${rx}"/></clipPath></defs>
<g clip-path="url(#wclip)">
<rect width="${w}" height="${h}" fill="url(#wbg)"/>
<rect width="${w}" height="44" fill="${t.chrome}"/>
<path d="M0 44H${w}" stroke="${t.line}"/>
<circle cx="28" cy="22" r="5" fill="${t.accent}"/><circle cx="46" cy="22" r="5" fill="${t.soft}"/><circle cx="64" cy="22" r="5" fill="${t.line}"/>
<text class="wt" x="86" y="29" fill="${t.ink}">${esc(title)}</text>
${sub ? `<text class="ws" x="${w - 26}" y="29" text-anchor="end" fill="${t.muted}">${esc(sub)}</text>` : ''}
${body}
</g>
<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${rx}" fill="none" stroke="${t.line}" stroke-width="2"/>`;
}

// Which pot a week stands in and how its plant grows follow from the week's date, so a week keeps its plant for as long
// as it is on the shelf and nothing jumps around from one day to the next.
// Pot shapes around the middle of their foot: width at the top and at the foot, height, width and height of the rim.
const POT_SHAPES = {
  plain: { top: 40, foot: 30, h: 24, rim: 46, lip: 9 },
  squat: { top: 46, foot: 35, h: 19, rim: 52, lip: 8 },
  tall: { top: 35, foot: 27, h: 29, rim: 40, lip: 7 },
  round: { top: 38, foot: 31, h: 24, rim: 44, lip: 7, belly: 2 },
};
// Thirteen pots in the order they come round, one more than there are weeks on the sill, so no two on it are the same.
const POT_ROW = [
  ['plain', 'pink'], ['squat', 'lilac', 'band'], ['tall', 'pale'], ['round', 'pink', 'saucer'], ['plain', 'lilac', 'chip'],
  ['squat', 'pale'], ['round', 'lilac'], ['tall', 'pink', 'band'], ['plain', 'pale', 'label'], ['squat', 'pink', 'saucer'],
  ['tall', 'lilac'], ['round', 'pale', 'band'], ['plain', 'lilac', 'saucer'],
];
const potTone = (t, tone) => ({ pink: [t.soft, t.line], lilac: [t.pot, t.potRim], pale: [t.bud, t.soft] })[tone];

function pot(t, [shape, tone, extra], rand) {
  const p = POT_SHAPES[shape], [body, rim] = potTone(t, tone);
  const top = p.top + (rand() - 0.5) * 3, foot = p.foot + (rand() - 0.5) * 3, h = p.h + (rand() - 0.5) * 2.4, tilt = (rand() - 0.5) * 3.2;
  const lift = extra === 'saucer' ? 3 : 0, b = p.belly ?? 0;
  const side = b
    ? `M${n1(-top / 2)} ${n1(-h)}H${n1(top / 2)}Q${n1(top / 2 + b)} ${n1(-h * 0.45)} ${n1(foot / 2)} -3Q${n1(foot / 2 - 1)} 0 ${n1(foot / 2 - 4)} 0H${n1(-foot / 2 + 4)}Q${n1(-foot / 2 + 1)} 0 ${n1(-foot / 2)} -3Q${n1(-top / 2 - b)} ${n1(-h * 0.45)} ${n1(-top / 2)} ${n1(-h)}Z`
    : `M${n1(-top / 2)} ${n1(-h)}H${n1(top / 2)}L${n1(foot / 2)} 0H${n1(-foot / 2)}Z`;
  const y0 = -h - p.lip + 3, r = p.lip / 2, w = p.rim / 2;
  // a chipped rim: a small bite out of its top edge
  const lipPath = extra === 'chip'
    ? `<path d="M${n1(-w + r)} ${n1(y0)}H${n1(w * 0.36)}l2.6 3.4l3.2-1.6l1.6-1.8H${n1(w - r)}a${r} ${r} 0 0 1 0 ${p.lip}H${n1(-w + r)}a${r} ${r} 0 0 1 0 ${-p.lip}Z" fill="${rim}"/>`
    : `<rect x="${n1(-w)}" y="${n1(y0)}" width="${p.rim}" height="${p.lip}" rx="${r}" fill="${rim}"/>`;
  const widthAt = f => top + (foot - top) * f + (b ? b * 1.6 * Math.sin(Math.PI * f) : 0);
  let more = '';
  if (extra === 'band') { const f = 0.5 + (rand() - 0.5) * 0.16, bw = widthAt(f) - 1; more = `<path d="M${n1(-bw / 2)} ${n1(-h * (1 - f))}H${n1(bw / 2)}" stroke="${rim}" stroke-width="4.2"/>`; }
  if (extra === 'label') more = `<g transform="translate(${n1(1 + rand() * 3)} ${n1(-h * 0.46)}) rotate(${n1(-9 + rand() * 5)})"><rect x="-6.5" y="-4.6" width="13" height="9.2" rx="1.6" fill="${t.face}"/><path d="M-3.4 -.9H3.6M-3.4 1.8H1.2" stroke="${t.line}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  const saucer = extra === 'saucer' ? `<rect x="${n1(-foot / 2 - 6)}" y="-3.4" width="${n1(foot + 12)}" height="4.4" rx="2.2" fill="${rim}"/>` : '';
  return {
    soil: -(h + lift + 2),
    svg: `${saucer}<g transform="translate(0 ${-lift}) rotate(${n1(tilt)})"><path d="${side}" fill="${body}"/>${more}${lipPath}</g>`,
  };
}

// Fourteen plants in the order they come round, one more than the pots, so pot and plant meet in a new pair every
// time. How one grows, as shares of its height: where its tip ends up to the side (lean) and how far the stem bows out
// on the way. Its leaves: how far up the stem, which side, how big, how far they hang, and their shape (slim, round).
// Its blossom: the kind, a paler pink, a head that nods to one side, or two small heads in place of one big one.
// Some carry a bud that is not open yet, and one or two have dropped a petal on the sill.
const PLANTS = [
  { lean: 0.05, bow: -0.07, leaves: [[0.42, -1, 1, 30], [0.68, 1, 0.9, 26]], kind: 'five' },
  { lean: -0.12, bow: 0.1, leaves: [[0.34, 1, 1.2, 36, 0.36]], kind: 'six', nod: -1 },
  { lean: 0.12, bow: -0.12, leaves: [[0.5, -1, 1.05, 22], [0.53, 1, 0.9, 26]], kind: 'four' },
  { lean: 0, bow: 0.13, leaves: [[0.3, 1, 1, 28], [0.52, -1, 0.95, 32]], kind: 'five', twin: true },
  { lean: -0.07, bow: -0.03, leaves: [[0.22, -1, 1.3, 62, 0.4]], kind: 'many', bud: [0.4, 1] },
  { lean: 0.1, bow: 0.08, leaves: [[0.45, 1, 1, 38, 0.56], [0.7, -1, 0.95, 24, 0.56]], kind: 'five', pale: true, drop: 1 },
  { lean: -0.03, bow: -0.11, leaves: [[0.3, -1, 0.9, 18], [0.5, 1, 1.2, 46]], kind: 'six' },
  { lean: 0.15, bow: 0.04, leaves: [[0.26, 1, 1.1, 42], [0.6, -1, 0.8, 8]], kind: 'four', pale: true, nod: 1 },
  { lean: -0.1, bow: 0.02, leaves: [[0.36, -1, 1, 26], [0.37, 1, 1, 30], [0.66, -1, 0.75, 16]], kind: 'five', bud: [0.4, 1] },
  { lean: 0.03, bow: -0.14, leaves: [[0.62, 1, 1.15, 30, 0.36]], kind: 'many' },
  { lean: -0.14, bow: -0.06, leaves: [[0.28, 1, 1, 50], [0.5, -1, 0.9, 20]], kind: 'six', twin: true, pale: true },
  { lean: 0.08, bow: 0.12, leaves: [[0.4, -1, 1.25, 34, 0.56], [0.74, 1, 0.7, 14, 0.56]], kind: 'four', drop: -1 },
  { lean: -0.02, bow: 0.06, leaves: [[0.2, 1, 1.2, 58, 0.38], [0.46, -1, 1, 26, 0.38], [0.7, 1, 0.8, 18, 0.38]], kind: 'many', pale: true },
  { lean: 0.13, bow: -0.02, leaves: [[0.34, -1, 1.05, 28], [0.58, 1, 0.95, 32]], kind: 'five', nod: 1 },
];

function potPlant(t, wk, i, x, base, max, scale) {
  const week = Math.floor(Date.parse(wk.start) / 6048e5), rand = rng(wk.start);
  const p = pot(t, POT_ROW[week % POT_ROW.length], rand);
  const h = wk.n ? 16 + (62 * Math.log2(1 + wk.n)) / scale : 0;
  const blooms = wk.n === 0 ? 0 : wk.n < max / 3 ? 1 : wk.n < (2 * max) / 3 ? 2 : 3;
  const at = (dx, dy) => `${n1(x + dx)} ${n1(base + p.soil + dy)}`;
  let grown, fallen = '';
  if (!h) grown = `<circle cx="${n1(x - 4)}" cy="${n1(base + p.soil - 2)}" r="1.6" fill="${t.leafDeep}"/><circle cx="${n1(x + 3)}" cy="${n1(base + p.soil - 3)}" r="1.4" fill="${t.leafDeep}"/>`;
  else {
    const pl = PLANTS[week % PLANTS.length], petal = pl.pale ? t.bud : t.soft;
    const tip = [(pl.lean + (rand() - 0.5) * 0.05) * h, -h], mid = [tip[0] / 2 + (pl.bow + (rand() - 0.5) * 0.04) * h, -h * 0.55];
    // a point on the stem, 0 at the soil and 1 at the tip
    const on = f => [2 * (1 - f) * f * mid[0] + f * f * tip[0], 2 * (1 - f) * f * mid[1] + f * f * tip[1]];
    const small = Math.min(1, 0.62 + h / 130), green = `fill="none" stroke="${t.leafDeep}" stroke-linecap="round"`;
    const leaves = pl.leaves.map(([f, side, size, hang, shape = 0.45]) => {
      const [px, py] = on(Math.min(0.9, f + (rand() - 0.5) * 0.08)), rx = 8 * size * small * (0.92 + rand() * 0.16), a = (hang + (rand() - 0.5) * 10) * Math.PI / 180;
      const cx = px + side * rx * Math.cos(a), cy = py + rx * Math.sin(a);
      // a leaf that would hang into the pot is left out
      if (cy + rx * Math.sin(a) > -5) return '';
      return `<ellipse cx="${n1(x + cx)}" cy="${n1(base + p.soil + cy)}" rx="${n1(rx)}" ry="${n1(rx * shape)}" transform="rotate(${n1(side * a * 180 / Math.PI)} ${at(cx, cy)})" fill="${t.leaf}"/>`;
    });
    const stalks = [], heads = [];
    const head = (dx, dy, r, turn = 0) => heads.push(`<g transform="translate(${at(dx, dy)})${turn ? ` rotate(${turn}) scale(1 .7)` : ''}"><g class="bloom" style="animation-delay:${(0.5 + i * 0.12 + heads.length * 0.15).toFixed(2)}s" fill="${petal}">${blossom(t, r * (0.94 + rand() * 0.12), rand, pl.kind, turn ? 0.3 : 0)}</g></g>`);
    let stem = `M${at(0, 0)}Q${at(mid[0], mid[1])} ${at(tip[0], tip[1])}`;
    if (pl.twin && h > 30) {
      // two small heads on a fork in place of one big one; the right one is the top of the plant
      const [fx, fy] = on(0.66), l = [tip[0] - 12 * small, tip[1] + 6], rgt = [tip[0] + 8 * small, tip[1]];
      stem = `M${at(0, 0)}Q${at(mid[0] * 0.9, mid[1] * 0.8)} ${at(fx, fy)}`;
      stalks.push(`<path d="M${at(fx, fy)}Q${at(l[0] + 1, fy - 2)} ${at(l[0], l[1])}M${at(fx, fy)}Q${at(rgt[0] + 1, fy - 3)} ${at(rgt[0], rgt[1])}" ${green} stroke-width="2.2"/>`);
      head(l[0], l[1], 6.2); head(rgt[0], rgt[1], 5.8);
    } else if (pl.nod && h > 30) {
      // the stem goes over the top and the head hangs from it, looking down
      const hx = tip[0] + pl.nod * 9 * small, hy = tip[1] + 6.5 * small;
      stem += `Q${at(tip[0] + pl.nod * 6 * small, tip[1] - 2.5)} ${at(hx, hy)}`;
      head(hx, hy + 1.5, 8.6, pl.nod * 38);
    } else head(tip[0], tip[1], 9);
    // a busier week gives a second and a third blossom, each on a little side shoot of its own
    const first = pl.bud ? -pl.bud[1] : rand() < 0.5 ? -1 : 1;
    [[0.5, first, 7], [0.27, -first, 6]].slice(0, blooms - 1).forEach(([f, side, r]) => {
      const [px, py] = on(f), reach = (14 + rand() * 4) * small, rise = (8 + rand() * 5) * small, ex = px + side * reach, ey = py - rise;
      stalks.push(`<path d="M${at(px, py)}Q${at(px + side * reach * 0.95, py - rise * 0.1)} ${at(ex, ey)}" ${green} stroke-width="2"/>`);
      head(ex, ey, r);
    });
    let bud = '';
    if (pl.bud && h > 44) {
      const [f, side] = pl.bud, [px, py] = on(f), ex = px + side * 10 * small, ey = py - 9 * small;
      stalks.push(`<path d="M${at(px, py)}Q${at(px + side * 9 * small, py - 1)} ${at(ex, ey)}" ${green} stroke-width="2"/>`);
      bud = `<g transform="translate(${at(ex, ey - 3)}) rotate(${side * 16})"><ellipse rx="3.5" ry="5.2" fill="${petal}"/><path d="M-3.5 1.6Q0 6.6 3.5 1.6Q0 3.4 -3.5 1.6Z" fill="${t.leaf}" stroke="${t.leaf}" stroke-width="1.2" stroke-linejoin="round"/></g>`;
    }
    if (pl.drop) fallen = `<ellipse cx="${n1(x + pl.drop * (27 + rand() * 5))}" cy="${n1(sillAt(x + pl.drop * 29) - 2.6)}" rx="5" ry="2.7" transform="rotate(${n1(pl.drop * (8 + rand() * 14))} ${n1(x + pl.drop * 29)} ${n1(sillAt(x + pl.drop * 29) - 2.6)})" fill="${petal}"/>`;
    grown = `<g class="grow" style="animation-delay:${(i * 0.12).toFixed(2)}s;transform-origin:${at(0, 0).replace(' ', 'px ')}px">
<path d="${stem}" ${green} stroke-width="2.6"/>
${stalks.join('')}${leaves.join('')}${bud}
${heads.join('')}</g>`;
  }
  return `${grown}
<g transform="translate(${n1(x)} ${n1(base)})">${p.svg}</g>${fallen}`;
}

// the shelf is straight; a dropped petal lies on it
const sillAt = () => 177;

// The last 12 weeks as a row of little pots on a shelf: the busier the week, the taller the plant and the more it blooms.
function pots(root, t, s) {
  const w = s.weekly, n = w.length, x0 = 110, step = (1100 - 2 * x0) / (n - 1);
  // heights and blossoms are relative to the busiest of these weeks, so the row keeps its shape at any volume
  const max = Math.max(1, ...w.map(x => x.n)), scale = Math.log2(1 + max);
  let lastMonth = '';
  const items = w.map((wk, i) => {
    const x = x0 + i * step;
    const month = MONTHS[Number(wk.start.slice(5, 7)) - 1];
    const label = month !== lastMonth ? `<text class="m" x="${x.toFixed(1)}" y="196" text-anchor="middle" fill="${t.muted}">${month}</text>` : '';
    lastMonth = month;
    return potPlant(t, wk, i, x, 176, max, scale) + label;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="272" viewBox="0 0 1100 272" role="img" aria-label="${esc(`My last 12 weeks as a row of pots, one per week, the busier the week the taller the plant: ${w.map(x => x.n).join(', ')} contributions.`)}">
<style>${fontFace(root, 'Zen Maru Bold', 'zen-maru-bold.woff2', 700)}.m{font-family:'Zen Maru Bold',sans-serif;font-size:17px}${WINDOW_CSS}
.grow{animation:grow 1.2s cubic-bezier(.3,1.3,.5,1) both}
.bloom{transform-box:fill-box;transform-origin:center;animation:bloom .9s cubic-bezier(.3,1.6,.5,1) both}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes bloom{from{transform:scale(0)}to{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.grow,.bloom{animation:none}}</style>
${frame(t, 1100, 272, 26, 'my last 12 weeks', 'one pot per week: the busier the week, the taller the plant', `<g transform="translate(0 44)">
<path d="M60 177H1040" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>
${items.join('\n')}
</g>`)}
</svg>`;
}

// What my pull requests in other people's projects are made of: a jam jar with one layer per language, biggest on top,
// so the whole jar is 100%. Languages too small for a layer lie on top as sprinkles. Layer colours follow the language
// (checked for colour-blind separation per theme); a fourth, unknown language gets the spare colour.
const LAYER = {
  light: { Swift: '#D9478F', Dutch: '#E9892B', Rust: '#7F63D8', other: '#2B9ABF' },
  dark: { Swift: '#D0488E', Dutch: '#D27D2B', Rust: '#8566D6', other: '#2F95C0' },
};
const NOTE = { Dutch: 'my translations' };
const SPRINKLES = ['#9DCB7E', '#8FB8F0', '#F7B955', '#B98CE8', '#FFFBFE', '#F5ADCF'];
const JAR = 'M126 86V96C126 112 82 112 82 140V268Q82 300 114 300H226Q258 300 258 268V140C258 112 214 112 214 96V86Z';
const pct = share => `${Math.max(1, Math.round(share * 100))}%`;
const listNames = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export function jarParts(s) {
  const layers = [];
  let spare = true;
  for (const m of s.made) {
    if (m.share < 0.03 || layers.length === 4) continue;
    if (LAYER.light[m.name]) layers.push(m);
    else if (spare) { spare = false; layers.push({ ...m, spare: true }); }
  }
  const rest = s.made.filter(m => !layers.some(l => l.name === m.name) && m.lines >= 25).map(m => m.name);
  const pinch = rest.length > 2 ? [...rest.slice(0, 2), 'more'] : rest;
  return { layers, pinch };
}

function jar(root, t, mode, s) {
  const { layers, pinch } = jarParts(s);
  const glass = mode === 'light' ? '#FFF7FB' : '#231A2B';
  const top = 152, bottom = 300, total = layers.reduce((a, l) => a + l.share, 0);
  const wave = (y, k) => {
    let d = `M60 ${y.toFixed(1)}`;
    for (let x = 60, i = k; x < 280; x += 22, i++) d += `Q${x + 11} ${(y + (i % 2 ? 3 : -3)).toFixed(1)} ${x + 22} ${y.toFixed(1)}`;
    return `${d}V310H60Z`;
  };
  let y = top;
  const bands = layers.map((l, i) => {
    const h = ((bottom - top) * l.share) / total, b = { ...l, y0: y, mid: y + h / 2, color: LAYER[mode][l.spare ? 'other' : l.name], i };
    y += h;
    return b;
  });
  // painted top layer first, each reaching down to the bottom, so every lower layer covers the one above it
  const fills = bands.map(b => `<path class="pour" style="animation-delay:${(0.25 + (bands.length - 1 - b.i) * 0.55).toFixed(2)}s" d="${wave(b.y0, b.i)}" fill="${b.color}" stroke="${b.i ? glass : '#FFFFFF'}" stroke-opacity="${b.i ? 1 : 0.55}" stroke-width="2.5"/>`).join('\n');
  const after = 0.25 + bands.length * 0.55;
  const sprinkles = pinch.length ? [[108, 146, 30], [124, 150, -40], [141, 145, 70], [158, 150, 10], [176, 146, -60], [192, 151, 45], [209, 146, -20], [226, 150, 80]]
    .map(([x, yy, a], i) => `<g transform="translate(${x} ${yy}) rotate(${a})"><rect class="pop" style="animation-delay:${(after + i * 0.07).toFixed(2)}s" x="-4.5" y="-1.8" width="9" height="3.6" rx="1.8" fill="${SPRINKLES[i % SPRINKLES.length]}"/></g>`).join('') : '';

  // labels to the right, nudged apart when layers are thin; the pinch line sits above the top layer
  const items = [
    ...(pinch.length ? [{ want: 124, h: 46, pinch: true }] : []),
    ...bands.map(b => ({ want: b.mid, h: NOTE[b.name] ? 50 : 30, b })),
  ];
  let floor = 44;
  for (const it of items) { it.y = Math.max(it.want - it.h / 2, floor); floor = it.y + it.h + 6; }
  const over = floor - 6 - 316;
  if (over > 0) for (const it of items) it.y -= over;
  const labels = items.map(it => {
    const cy = it.y + (it.pinch ? 12 : 15);
    if (it.pinch) return `<path d="M240 147Q262 ${cy} 284 ${cy.toFixed(1)}" fill="none" stroke="${t.line}" stroke-width="2" stroke-linecap="round"/>
<text class="note" x="294" y="${(cy + 6.5).toFixed(1)}" fill="${t.muted}">+ a pinch of</text>
<text class="note" x="294" y="${(cy + 29.5).toFixed(1)}" fill="${t.muted}">${esc(listNames(pinch))}</text>`;
    const b = it.b;
    return `<circle cx="266" cy="${b.mid.toFixed(1)}" r="3" fill="${t.line}"/><path d="M266 ${b.mid.toFixed(1)}L280 ${cy.toFixed(1)}H286" fill="none" stroke="${t.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<text class="lab" x="294" y="${(cy + 9).toFixed(1)}" fill="${t.ink}">${esc(b.name)}<tspan class="pct" dx="10" fill="${t.muted}">${pct(b.share)}</tspan></text>${NOTE[b.name] ? `
<text class="note" x="294" y="${(cy + 33).toFixed(1)}" fill="${t.muted}">${esc(NOTE[b.name])}</text>` : ''}`;
  });
  if (!bands.length) labels.push(`<text class="lab" x="294" y="230" fill="${t.muted}">still empty ♡</text>`);

  const scallops = Array.from({ length: 12 }, (_, i) => `Q${236 - i * 11 - 5.5} 95 ${236 - (i + 1) * 11} 87`).join('');
  const said = bands.map(b => `${b.name}${NOTE[b.name] ? ` (${NOTE[b.name]})` : ''} ${pct(b.share)}`).join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="362" viewBox="0 0 540 362" role="img" aria-labelledby="t d">
<title id="t">what my pull requests are made of</title><desc id="d">${esc(`A jam jar in layers, one per language, by lines changed: ${said || 'nothing yet'}${pinch.length ? `, with a pinch of ${listNames(pinch)} on top` : ''}.`)}</desc>
<defs>
<clipPath id="in"><path d="${JAR}"/></clipPath>
<pattern id="cloth" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${t.chrome}"/><rect width="6" height="12" fill="${t.soft}" opacity=".5"/><rect width="12" height="6" fill="${t.soft}" opacity=".5"/></pattern>
</defs>
<style>
${fontFace(root, 'Zen Maru Bold', 'zen-maru-bold.woff2', 700)}
${fontFace(root, 'Zen Maru Black', 'zen-maru-black.woff2', 900)}
.lab{font-family:'Zen Maru Bold',sans-serif;font-size:26px}.pct{font-family:'Zen Maru Black',sans-serif}
.note{font-family:'Zen Maru Bold',sans-serif;font-size:19px}${WINDOW_CSS}
.pour{transform-origin:170px 300px;animation:pour 1.1s cubic-bezier(.3,1.25,.5,1) both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
.tag{transform-origin:170px 90px;animation:swing 7s ease-in-out infinite}
@keyframes pour{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes swing{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@media (prefers-reduced-motion:reduce){.pour,.pop,.tag{animation:none}}
</style>
${frame(t, 540, 362, 22, 'what my PRs are made of', 'by lines changed', `<g transform="translate(-30 22)">
<ellipse cx="170" cy="304" rx="98" ry="7" fill="${t.shade}" opacity=".5"/>
<path d="${JAR}" fill="${glass}"/>
<g clip-path="url(#in)">
${fills}
<rect x="95" y="128" width="9" height="122" rx="4.5" fill="#FFFFFF" opacity="${mode === 'light' ? 0.5 : 0.14}"/>
<rect x="95" y="260" width="9" height="12" rx="4.5" fill="#FFFFFF" opacity="${mode === 'light' ? 0.5 : 0.14}"/>
</g>
${sprinkles}
<path d="${JAR}" fill="none" stroke="${t.line}" stroke-width="3" stroke-linejoin="round"/>
<path d="M104 87C104 47 236 47 236 87${scallops}Z" fill="url(#cloth)" stroke="${t.line}" stroke-width="2" stroke-linejoin="round"/>
<rect x="122" y="84" width="96" height="9" rx="3" fill="${t.accent}"/>
<g class="tag">
<path d="M170 90C150 104 126 106 112 118" fill="none" stroke="${t.muted}" stroke-width="1.6"/>
<g transform="translate(96 136) rotate(-12)"><path d="M-30 -14H22L32 0L22 14H-30Q-34 14-34 10V-10Q-34 -14-30 -14Z" fill="${t.face}" stroke="${t.line}" stroke-width="2" stroke-linejoin="round"/><circle cx="23" cy="0" r="2.6" fill="${t.line}"/>
<g transform="translate(-6 0) scale(0.62)">${heart(t.accent)}</g></g>
</g>
<g transform="translate(170 89) scale(0.62)" fill="${t.chrome}" stroke="${t.accent}" stroke-width="3" stroke-linejoin="round">
<path d="M0 0C-17-23-43-19-36 1C-30 13-9 10 0 0ZM0 0C17-23 43-19 36 1C30 13 9 10 0 0Z"/>
<path d="M-3 2L-20 30L-6 26L-2 34L6 3M4 3L20 30L25 21L35 23L11-2"/>
<ellipse rx="7" ry="8"/>
</g>
${labels.join('\n')}
</g>`)}
</svg>`;
}

// What my two ArchiveTeam warriors have saved: a little computer per warrior on a shelf, next to a row of boxes, one
// box per round number of GB (the same unit for both rows, so the rows compare). The last, open box is the one still
// being filled. The total sits on the left as plain big text; the alt text carries all numbers.
const BOX_UNITS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
const gbText = gb => `${Math.round(gb).toLocaleString('en-US')} GB`;
export function boxUnit(maxGb) {
  return BOX_UNITS.find(u => Math.ceil(maxGb / u) <= 12) ?? BOX_UNITS.at(-1);
}

function warriorFigure(t, x, base, i) {
  // a small cousin of the computer in the header: heart face, blinking, on a little stand
  return `<g transform="translate(${x} ${base}) scale(1.3)">
<ellipse cx="0" cy="1" rx="34" ry="4.5" fill="${t.shade}" opacity=".55"/>
<path d="M-7 -12L-9 -2H9L7 -12Z" fill="${t.soft}"/>
<rect x="-17" y="-5" width="34" height="6" rx="3" fill="${t.chrome}" stroke="${t.line}" stroke-width="1.6"/>
<rect x="-27" y="-47" width="54" height="38" rx="10" fill="${t.soft}"/>
<rect x="-27" y="-50" width="54" height="38" rx="10" fill="${t.face}" stroke="${t.line}" stroke-width="1.6"/>
<rect x="-21" y="-45" width="42" height="27" rx="6" fill="${t.screen}"/>
<g transform="translate(0 -31) scale(0.78)">${heart(t.accent)}</g>
<g class="blink" style="animation-delay:${i * 2.3}s"><circle cx="-3.4" cy="-33" r="1.3" fill="${t.face}"/><circle cx="3.4" cy="-33" r="1.3" fill="${t.face}"/></g>
${i === 0
    ? `<g transform="translate(22 -48) rotate(18) scale(0.34)" fill="${t.chrome}" stroke="${t.accent}" stroke-width="5" stroke-linejoin="round"><path d="M0 0C-17-23-43-19-36 1C-30 13-9 10 0 0ZM0 0C17-23 43-19 36 1C30 13 9 10 0 0Z"/><ellipse rx="7" ry="8"/></g>`
    : `${star(23, -47, 0.55, t.accent, 'twinkle')}${star(33, -33, 0.3, t.soft, 'twinkle late')}`}
</g>`;
}

function archive(root, t, a) {
  const unit = boxUnit(Math.max(1, ...a.warriors.map(w => w.gb)));
  const W = 1100, H = 240, x0 = 468, size = 32, step = 39;
  const rows = a.warriors.map((w, i) => {
    const base = 134 + i * 80, full = Math.floor(w.gb / unit), rest = w.gb - full * unit > 0.05 * unit;
    const boxes = Array.from({ length: full }, (_, k) => {
      const x = x0 + k * step, fill = k % 2 ? t.pot : t.soft, lid = k % 2 ? t.potRim : t.line;
      return `<g transform="translate(${x} ${base})"><g class="pop" style="animation-delay:${(0.2 + i * 0.25 + k * 0.06).toFixed(2)}s">
<rect x="0" y="${-size}" width="${size}" height="${size}" rx="5" fill="${fill}"/><rect x="-2" y="${-size}" width="${size + 4}" height="9" rx="3.5" fill="${lid}"/><rect x="${size / 2 - 3}" y="${-size}" width="6" height="15" rx="1" fill="${t.face}" opacity=".75"/></g></g>`;
    });
    const end = x0 + full * step;
    const open = rest ? `<g transform="translate(${end} ${base})"><g class="pop" style="animation-delay:${(0.2 + i * 0.25 + full * 0.06).toFixed(2)}s">
<path d="M0 ${-size + 6}V-4Q0 0 4 0H${size - 4}Q${size} 0 ${size} -4V${-size + 6}" fill="${t.bud}" stroke="${t.line}" stroke-width="1.6" stroke-dasharray="3 3"/>
<path d="M0 ${-size + 6}L-6 ${-size - 1}M${size} ${-size + 6}L${size + 6} ${-size - 1}" stroke="${t.line}" stroke-width="2.2" stroke-linecap="round"/></g></g>` : '';
    const lx = end + (rest ? step : 0) + 12;
    return `<path d="M340 ${base + 1}H${lx - 14}" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>
${warriorFigure(t, 398, base, i)}
${boxes.join('\n')}${open}
<text class="wn" x="${lx}" y="${base - 36}" fill="${t.muted}">${esc(w.name)}</text>
<text class="wv" x="${lx}" y="${base - 7}" fill="${t.ink}">${esc(gbText(w.gb))}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
<title id="t">helping ArchiveTeam save the web</title><desc id="d">${esc(archiveAlt(a))}</desc>
<style>
${fontFace(root, 'Zen Maru Bold', 'zen-maru-bold.woff2', 700)}
${fontFace(root, 'Zen Maru Black', 'zen-maru-black.woff2', 900)}
${WINDOW_CSS}.big{font-family:'Zen Maru Black',sans-serif;font-size:54px;letter-spacing:-1px}
.cap{font-family:'Zen Maru Bold',sans-serif;font-size:19px}.wn{font-family:'Zen Maru Bold',sans-serif;font-size:17px}
.wv{font-family:'Zen Maru Black',sans-serif;font-size:24px}
.pop{transform-box:fill-box;transform-origin:50% 100%;animation:pop .5s cubic-bezier(.3,1.6,.5,1) both}
.blink{transform-box:fill-box;transform-origin:center;animation:blink 6s infinite}
.twinkle{animation:twinkle 7s ease-in-out infinite}.late{animation-delay:-3s}
@keyframes twinkle{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.1)}}
@media (prefers-reduced-motion:reduce){.pop,.blink,.twinkle{animation:none}}
</style>
${frame(t, W, H, 26, 'helping ArchiveTeam save the web', `one box = ${unit.toLocaleString('en-US')} GB`, `
<text class="big" x="48" y="138" fill="${t.ink}">${esc(gbText(a.total_gb))}</text>
<text class="cap" x="50" y="176" fill="${t.muted}">archived so far by my</text>
<text class="cap" x="50" y="202" fill="${t.muted}">two little warriors <tspan fill="${t.accent}">♡</tspan></text>
${rows.join('\n')}`)}
</svg>`;
}

export function archiveAlt(a) {
  const each = a.warriors.map(w => `${gbText(w.gb)} by ${w.name}`).join(' and ');
  return `Two little computers on a shelf, each next to a row of boxes: my ArchiveTeam warriors, which download websites before they disappear so they can be kept in the Internet Archive. Together they have archived ${gbText(a.total_gb)} so far: ${each}.`;
}

const ICONS = {
  'heart-merged': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="-13 -13 26 26" role="img" aria-label="merged"><path d="M0 9C-3 6-12 0-12-6C-12-14-3-16 0-8C3-16 12-14 12-6C12 0 3 6 0 9Z" fill="#D81779"/></svg>`,
  'heart-open': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="-13 -13 26 26" role="img" aria-label="open"><path d="M0 9C-3 6-12 0-12-6C-12-14-3-16 0-8C3-16 12-14 12-6C12 0 3 6 0 9Z" fill="none" stroke="#D81779" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
};

function divider(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="36" viewBox="0 0 1100 36" aria-hidden="true">
<path d="M0 18H500M600 18H1100" stroke="${t.line}"/>
<g transform="translate(550 20) scale(0.55)">${heart(t.accent)}</g>
</svg>`;
}

export function render(root, s, archiveData) {
  let blooms = 0;
  for (const [mode, t] of Object.entries(THEMES)) {
    const h = header(root, t, s);
    blooms = h.blooms;
    write(root, `assets/header-${mode}.svg`, h.svg);
    write(root, `assets/divider-${mode}.svg`, divider(t));
    write(root, `assets/pots-${mode}.svg`, pots(root, t, s));
    write(root, `assets/jar-${mode}.svg`, jar(root, t, mode, s));
    for (const p of PROJECTS) write(root, `assets/app-${p.key}-${mode}.svg`, appIcon(root, t, p));
  }
  for (const [name, svg] of Object.entries(ICONS)) write(root, `assets/${name}.svg`, svg);

  // two deliberate lines, so the long pull request part never wraps somewhere random
  const stats = `<p align="center"><sub>${[
    `<b>${s.active30}</b> active days in the last month, so the plant has ${plural(blooms, 'blossom', 'blossoms')}`,
    `<b>${s.year.toLocaleString('en-US')}</b> contributions in the last year`,
  ].join(' &nbsp;·&nbsp; ')}<br>\n<b>${s.merged}</b> ${s.merged === 1 ? 'pull request' : 'pull requests'} merged${s.open ? ` and <b>${s.open}</b> still waiting` : ''} in other people's projects</sub></p>`;
  const apps = `<p align="center">${PROJECTS.map(p =>
    `<a href="${p.url}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/app-${p.key}-dark.svg"><img src="assets/app-${p.key}-light.svg" width="120" alt="${esc(p.name)}: ${esc(p.long)}"></picture></a>`).join('&nbsp;')}</p>`;
  const list = s.newest.slice(0, 4).map(p =>
    `<img src="assets/heart-${p.status}.svg" width="13" height="13" alt="${p.status}"> &nbsp;<a href="${p.url}"><b>${esc(p.repo.split('/')[1])}</b> #${p.number}</a> &nbsp;${esc(clip(p.title, 60))}`,
  ).join('<br>\n');
  const { layers, pinch } = jarParts(s);
  const jarAlt = `A jam jar in layers showing what my pull requests are made of, by lines changed: ${layers.map(l => `${l.name}${NOTE[l.name] ? ` (${NOTE[l.name]})` : ''} ${pct(l.share)}`).join(', ') || 'still empty'}${pinch.length ? `, with a pinch of ${listNames(pinch)} on top` : ''}.`;
  // the jar window floats right of the text about my pull requests, like the picture in the header sits right of the name
  const lately = [
    `<p><picture><source media="(prefers-color-scheme: dark)" srcset="assets/jar-dark.svg"><img align="right" src="assets/jar-light.svg" width="400" alt="${esc(jarAlt)}"></picture>I also like helping out in other people's projects: ${helpedLinks(s)}.</p>`,
    `<p><sub>the newest (filled heart = merged, outline = still waiting)</sub><br>\n${list}\n</p>`,
    `<br clear="right">`,
  ].join('\n\n');
  const archiveBlock = archiveData ? renderArchive(root, archiveData) : null;
  return { stats, apps, lately, ...(archiveBlock ? { archive: archiveBlock } : {}) };
}

// Only the ArchiveTeam window: both pictures plus the README block. Also used on its own by tools/archive-update.mjs.
export function renderArchive(root, archiveData) {
  for (const [mode, t] of Object.entries(THEMES)) write(root, `assets/archive-${mode}.svg`, archive(root, t, archiveData));
  // the archive window links to what an ArchiveTeam warrior is (links inside an SVG image don't work)
  return `<a href="https://wiki.archiveteam.org/index.php/ArchiveTeam_Warrior"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/archive-dark.svg"><img src="assets/archive-light.svg" width="100%" alt="${esc(archiveAlt(archiveData))}"></picture></a>`;
}
