// Процедурные SVG-сцены: заглушки вместо иллюстраций. Три слоя (небо, горы, передний план) для параллакса.
const W = 1600, H = 900;
const SKY = { dusk: ['#2b2350', '#b0583f'], night: ['#060914', '#1a2144'], dawn: ['#3b3a78', '#f0a860'], day: ['#3f93cc', '#d6eef5'] };
const RIDGE = { dusk: ['#3b2f5e', '#241c40'], night: ['#121b3c', '#0a1128'], dawn: ['#5b4f8f', '#3a3366'], day: ['#7a98b8', '#53738f'] };
const GROUND = { dusk: '#1f1833', night: '#080c1c', dawn: '#2f2d4a', day: '#3d6b3c' };
const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const svg = (inner, defs = '') => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;

const bg = (s, moon) => {
  const [a, b] = SKY[s], night = s === 'night' || s === 'dusk';
  const sun = s === 'dawn' ? '<circle cx="1100" cy="560" r="150" fill="#ffd27a" opacity=".35"/><circle cx="1100" cy="560" r="80" fill="#ffe7a8"/>'
    : s === 'day' ? '<circle cx="260" cy="150" r="70" fill="#fff6c0"/>' : '';
  const m = moon ? '<circle cx="1280" cy="170" r="110" fill="#f6f0d0" opacity=".12"/><circle cx="1280" cy="170" r="56" fill="#f6f0d0"/>' : '';
  const st = night ? Array.from({ length: s === 'night' ? 90 : 30 }, (_, i) =>
    `<circle cx="${rnd(i) * W | 0}" cy="${rnd(i + 99) * 460 | 0}" r="${(1 + rnd(i + 7) * 1.8).toFixed(1)}" fill="#fff" opacity="${(.4 + rnd(i + 3) * .6).toFixed(2)}"/>`).join('') : '';
  return svg(`<rect width="${W}" height="${H}" fill="url(#sk)"/>${st}${sun}${m}`,
    `<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
};
const mid = s => svg(
  `<path d="M0 640L180 470L330 580L560 380L760 560L960 420L1180 600L1400 440L1600 580V900H0Z" fill="${RIDGE[s][0]}"/>` +
  `<path d="M0 740L220 600L420 700L700 560L980 720L1250 590L1600 730V900H0Z" fill="${RIDGE[s][1]}"/>`);

const h = {
  fig: (x, o = {}) => `<g transform="translate(${x} 790) scale(${o.s || 1})">${o.glow ? '<circle cy="-110" r="110" fill="#ffd96633"/>' : ''}<g fill="#0a0d1a" stroke="#ffffff30" stroke-width="2"><path d="M-34 0L-20 -150Q0 -170 20 -150L34 0Z"/><circle cy="-185" r="24"/></g>${o.hat ? '<path d="M-28 -200L0 -285L28 -200Z" fill="#e3b448"/>' : ''}</g>`,
  yurt: (x, s = 1) => `<g transform="translate(${x} 790) scale(${s})"><path d="M-170 0V-90Q0 -250 170 -90V0Z" fill="#d9cdb2"/><path d="M-170 -90Q0 -250 170 -90" fill="none" stroke="#a62b25" stroke-width="12"/><path d="M-32 0V-84Q0 -104 32 -84V0Z" fill="#a62b25"/></g>`,
  tower: (x, o = {}) => `<g transform="translate(${x} 800) scale(${o.s || 1})"><path d="M-74 0L-50 -470H50L74 0Z" fill="#b8643f"/><path d="M0 0V-470H50L74 0Z" fill="#00000033"/><rect x="-56" y="-300" width="112" height="10" fill="#00000040"/><rect x="-62" y="-170" width="124" height="10" fill="#00000040"/><rect x="-60" y="-486" width="120" height="16" fill="#8c4a2e"/>${o.lit ? '<circle cy="-366" r="80" fill="#ffd96622"/>' : ''}<rect x="-12" y="-390" width="24" height="46" rx="12" fill="${o.lit ? '#ffd966' : '#1a1020'}"/></g>`,
  reeds: (a, b) => Array.from({ length: 28 }, (_, i) => {
    const x = Math.round(a + (b - a) * i / 27), t = 170 + rnd(i + 5) * 170, bend = (rnd(i + 11) - .5) * 70;
    return `<path d="M${x} 800Q${x + bend / 2} ${800 - t / 2} ${x + bend} ${800 - t}" stroke="#8a9a5a" stroke-width="5" fill="none"/><ellipse cx="${x + bend}" cy="${800 - t - 22}" rx="8" ry="26" fill="#b59a5a"/>`;
  }).join(''),
  hole: x => `<ellipse cx="${x}" cy="800" rx="70" ry="16" fill="#000"/>`,
  lake: y => `<path d="M0 ${y}Q200 ${y - 22} 400 ${y}T800 ${y}T1200 ${y}T1600 ${y}V900H0Z" fill="#14b8c4" opacity=".85"/><path d="M0 ${y + 40}Q200 ${y + 20} 400 ${y + 40}T800 ${y + 40}T1200 ${y + 40}T1600 ${y + 40}V900H0Z" fill="#0b3d91" opacity=".8"/>`,
  fire: x => `<g transform="translate(${x} 790)"><circle cy="-50" r="170" fill="#ff9a3c" opacity=".18"/><path d="M-60 0L60 -14M-60 -14L60 0" stroke="#4a2a14" stroke-width="14" stroke-linecap="round"/><path d="M0 -10Q-52 -60 -22 -140Q-6 -92 22 -118Q56 -56 0 -10Z" fill="#ffb347"/><path d="M0 -10Q-24 -42 -6 -80Q8 -52 18 -64Q28 -34 0 -10Z" fill="#fff0a0"/></g>`,
  basket: x => `<g transform="translate(${x} 790)"><path d="M-90 -64Q0 -190 90 -64" fill="none" stroke="#a8743a" stroke-width="9"/><circle cx="-30" cy="-72" r="16" fill="#c0392b"/><circle cx="8" cy="-78" r="16" fill="#e0b04a"/><circle cx="42" cy="-70" r="16" fill="#c0392b"/><path d="M-96 -64H96A96 64 0 0 1 -96 -64Z" fill="#a8743a"/><path d="M-70 -40H70M-50 -20H50" stroke="#00000044" stroke-width="5"/></g>`,
  spider: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><line y1="-700" y2="0" stroke="#ffffff55" stroke-width="1"/><g fill="#07070d" stroke="#07070d" stroke-width="3" stroke-linecap="round"><circle cy="6" r="14"/><circle cy="-12" r="9"/><path d="M-10 -4L-34 -22L-42 -2M-12 4L-42 8L-36 34M-8 -10L-24 -34M-10 12L-26 38M10 -4L34 -22L42 -2M12 4L42 8L36 34M8 -10L24 -34M10 12L26 38" fill="none"/></g></g>`,
  riders: xs => xs.map(x => `<g transform="translate(${x} 790)" fill="#0a0d1a" stroke="#ffffff30" stroke-width="2"><ellipse cy="-62" rx="72" ry="34"/><path d="M-52 -44L-58 0M-30 -38L-30 0M30 -38L34 0M54 -44L64 0" stroke="#0a0d1a" stroke-width="10" fill="none"/><path d="M56 -76L96 -126L84 -50Z"/><ellipse cx="102" cy="-126" rx="24" ry="12"/><path d="M-6 -90L0 -158H18L22 -90Z"/><circle cx="9" cy="-174" r="15"/><path d="M26 -150L44 -330" stroke="#e3b448" stroke-width="5"/></g>`).join('')
};

const SC = {
  'issyk-kul': [
    { sky: 'dusk', fg: h => h.yurt(300, 1.2) + h.fig(900, { hat: 1, s: 1.3 }) },
    { sky: 'night', moon: 1, fg: h => h.hole(1000) + h.fig(760, { s: 1.2, glow: 1 }) },
    { sky: 'dawn', fg: h => h.reeds(150, 1450) },
    { sky: 'day', fg: h => h.fig(520, { hat: 1, s: 1.4 }) + h.fig(1000) + h.fig(1150, { s: .9 }) + h.fig(1300) },
    { sky: 'day', fg: h => h.yurt(1250, .7) + h.lake(560) }],
  burana: [
    { sky: 'night', moon: 1, fg: h => h.fig(500, { hat: 1, s: 1.3 }) + h.yurt(1150, 1) },
    { sky: 'night', moon: 1, fg: h => h.tower(1000, { s: 1.5 }) },
    { sky: 'night', fg: h => h.tower(800, { s: 1.5, lit: 1 }) },
    { sky: 'night', fg: h => h.tower(1200, { s: 1.1, lit: 1 }) + h.fig(500, { hat: 1, s: 1.2 }) + h.basket(760) },
    { sky: 'dawn', fg: h => h.tower(500, { s: 1.3 }) + h.spider(1100, 420, 3) }],
  manas: [
    { sky: 'dusk', fg: h => h.yurt(500, 1.5) + h.fig(1100, { hat: 1, s: 1.3 }) },
    { sky: 'night', moon: 1, fg: h => h.yurt(800, 1.6) + h.fire(1250) },
    { sky: 'day', fg: h => h.fig(500, { hat: 1, s: 1.2 }) + h.fig(700, { hat: 1 }) + h.fig(900, { hat: 1, s: 1.1 }) + h.fig(1100, { hat: 1 }) },
    { sky: 'dawn', fg: h => h.riders([300, 560, 820, 1080, 1340]) },
    { sky: 'night', moon: 1, fg: h => h.fire(800) + h.fig(1050, { hat: 1, s: 1.1 }) }]
};

export function buildScene(id, i) {
  const list = SC[id] || SC.burana, sp = list[i] || list[0];
  return {
    bg: bg(sp.sky, sp.moon), mid: mid(sp.sky),
    fg: svg(`<path d="M0 790Q400 740 800 780T1600 770V900H0Z" fill="${GROUND[sp.sky]}"/>` + sp.fg(h))
  };
}
