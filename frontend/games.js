// ===== Чистая логика (без DOM, легко тестировать) =====
export const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const makeDeck = keys => shuffle([...keys, ...keys].map((k, i) => ({ id: i, k, open: false, done: false })));
export const isMatch = (a, b) => a.id !== b.id && a.k === b.k;
export const allDone = list => list.every(x => x.done);
export const makeSequence = (len, n) => { const s = []; while (s.length < len) { const r = Math.random() * n | 0; if (r !== s[s.length - 1]) s.push(r); } return s; };
export const checkTap = (seq, pos, tap) => seq[pos] !== tap ? 'fail' : (pos === seq.length - 1 ? 'done' : 'ok');
export const waterLevel = (round, rounds) => Math.min(1, round / rounds);
export const inLight = (p, c, r) => Math.hypot(p.x - c.x, p.y - c.y) <= r;
export const pickSpider = (zones, cells) => ({ zone: Math.random() * zones | 0, cell: Math.random() * cells | 0 });

let ac;
const NOTES = [262, 294, 330, 392, 440, 523, 588];
const tone = f => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .5); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .5); } catch { } };

// ===== 1. Иссык-Куль: «Шёпот тростника» =====
const WORDS = ['У', 'хана', 'ослиные', 'уши!'];
const whisper = {
  title: 'Шёпот тростника',
  hint: 'Цирюльник прошептал тайну в яму, и из неё вырос тростник. Слушай, как шёпот бежит по стеблям, и повтори порядок.',
  mount(el, win) {
    const N = 7, rounds = WORDS.length; let round = 0, seq = [], pos = 0, busy = true;
    el.innerHTML = `<div class="field"><div class="reeds">${Array.from({ length: N }, (_, i) => `<button class="reed" data-i="${i}" style="height:${55 + ((i * 37) % 40)}%" aria-label="Стебель ${i + 1}"></button>`).join('')}</div><div class="water"></div></div><p class="whisper" aria-live="polite"></p><button class="btn" id="go">Слушать шёпот</button>`;
    const field = el.querySelector('.field'), water = el.querySelector('.water'), line = el.querySelector('.whisper'), go = el.querySelector('#go'), reeds = [...el.querySelectorAll('.reed')];
    const sing = i => { reeds[i].classList.add('sing'); tone(NOTES[i]); setTimeout(() => reeds[i].classList.remove('sing'), 480); };
    const play = () => { busy = true; pos = 0; go.disabled = true; seq.forEach((n, k) => setTimeout(() => sing(n), 500 + k * 650)); setTimeout(() => { busy = false; go.disabled = false; go.textContent = 'Послушать ещё раз'; }, 500 + seq.length * 650); };
    const next = () => { round++; seq = makeSequence(round + 2, N); play(); };
    go.onclick = () => { if (round === 0) next(); else if (!busy) play(); };
    reeds.forEach((r, i) => r.onclick = () => {
      if (busy || !seq.length) return; sing(i);
      const res = checkTap(seq, pos, i);
      if (res === 'fail') { field.classList.add('shake'); setTimeout(() => field.classList.remove('shake'), 300); busy = true; setTimeout(play, 900); }
      else if (res === 'ok') pos++;
      else {
        busy = true; line.textContent = WORDS.slice(0, round).join(' '); water.style.height = waterLevel(round, rounds) * 70 + '%';
        if (round === rounds) setTimeout(() => win('Тростник разнёс тайну по всей долине, и вода пришла следом. Так, по преданию, появился Иссык-Куль.'), 1800);
        else setTimeout(next, 1500);
      }
    });
  }
};

// ===== 2. Бурана: «Фонарь стражника» =====
const SPIDER = '<svg viewBox="0 0 24 24" aria-label="паук"><g fill="#07070d" stroke="#07070d" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="13" r="3.4"/><circle cx="12" cy="8.6" r="2"/><path fill="none" d="M9 11L3 7L2 11M9 13L2 14L3 19M10 10L6 3M10 15L7 22M15 11L21 7L22 11M15 13L22 14L21 19M14 10L18 3M14 15L17 22"/></g></svg>';
const MOT = [
  ['M4 4L20 20M20 4L4 20', 'M4 12H20M12 4V20', 'M5 5H19V19H5ZM5 12H19'],
  ['M12 3L21 12L12 21L3 12Z', 'M12 6L18 12L12 18L6 12ZM12 10V14', 'M3 12Q8 4 12 12Q16 20 21 12'],
  ['M12 3Q18 12 12 21Q6 12 12 3Z', 'M4 20V10Q12 0 20 10V20Z', 'M12 3V21M3 12H21M6 6L18 18M18 6L6 18']];
const motif = (z, c) => `<svg viewBox="0 0 24 24" fill="none" stroke="#e3b448" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${MOT[z][c % 3]}"/></svg>`;
const lantern = {
  title: 'Фонарь стражника',
  hint: 'Хан приказал проверять каждую корзину. Веди фонарь по корзине, ковру и окну и найди паука, пока тот не добрался до принцессы.',
  mount(el, win) {
    const names = ['Корзина', 'Ковёр', 'Окно'], CELLS = 18, R = 85, { zone, cell } = pickSpider(3, CELLS);
    el.innerHTML = `<div class="cave"><div class="lit">${names.map((n, z) => `<div class="zone z${z}"><small>${n}</small><div class="cells">${Array.from({ length: CELLS }, (_, c) => z === zone && c === cell ? `<button class="cell" data-s="1">${SPIDER}</button>` : `<button class="cell" data-s="0">${motif(z, c * 7 + z)}</button>`).join('')}</div></div>`).join('')}</div></div><p class="whisper">Паука видно только в круге света</p>`;
    const lit = el.querySelector('.lit'); let c = { x: lit.clientWidth / 2, y: lit.clientHeight / 2 };
    const set = () => { lit.style.setProperty('--x', c.x + 'px'); lit.style.setProperty('--y', c.y + 'px'); }; set();
    const move = e => { const r = lit.getBoundingClientRect(); c = { x: e.clientX - r.left, y: e.clientY - r.top }; set(); };
    lit.addEventListener('pointermove', move); lit.addEventListener('pointerdown', move);
    lit.querySelectorAll('.cell').forEach(b => b.onclick = () => {
      const r = lit.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (!inLight({ x: br.left + br.width / 2 - r.left, y: br.top + br.height / 2 - r.top }, c, R)) return;
      if (b.dataset.s === '1') { b.classList.add('found'); setTimeout(() => win('Ты нашёл паука. Но хан уже поднимался по лестнице с корзиной, и судьбу обмануть не удалось.'), 1000); }
      else { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300); }
    });
  }
};

// ===== 3. Манас: «Память юрты» =====
const SYM = {
  shanyrak: { t: 'Шаңырак, купол юрты. Под ним Жакып годами просил небо о сыне.', p: '<circle cx="12" cy="12" r="8"/><path d="M12 4V20M4 12H20M6.3 6.3L17.7 17.7M17.7 6.3L6.3 17.7"/>' },
  sky: { t: 'Небо услышало мольбу, и у Чыйырды родился сын.', p: '<circle cx="12" cy="12" r="4"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M19 5L17 7M7 17L5 19"/>' },
  fist: { t: 'Младенец родился с крепко сжатым кулаком.', p: '<path d="M7 11V7M10 11V5M13 11V5M16 11V7M7 11H16V16Q16 20 12 20Q7 20 7 16Z"/>' },
  blood: { t: 'В кулаке застыл сгусток крови, знак будущего воина.', p: '<path d="M12 3Q19 12 12 21Q5 12 12 3Z"/>' },
  spear: { t: 'Старцы сказали: этот ребёнок станет великим воином.', p: '<path d="M5 19L19 5M19 5L13 6M19 5L18 11"/>' },
  forty: { t: 'Вокруг Манаса соберутся сорок богатырей-чоро.', p: '<path d="M12 4L14 10L20 10L15 14L17 20L12 16L7 20L9 14L4 10L10 10Z"/>' }
};
const face = k => `<svg viewBox="0 0 24 24" fill="none" stroke="#e3b448" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${SYM[k].p}</svg>`;
const memory = {
  title: 'Память юрты',
  hint: 'Найди пары символов из сказа о рождении Манаса. Каждая пара открывает строчку истории.',
  mount(el, win) {
    const deck = makeDeck(Object.keys(SYM)); let first = null, lock = false;
    el.innerHTML = '<div class="cards"></div><p class="caption" aria-live="polite"></p>';
    const box = el.querySelector('.cards'), cap = el.querySelector('.caption');
    const draw = () => { box.innerHTML = ''; deck.forEach(c => { const b = document.createElement('button'); b.className = 'card' + (c.open ? ' open' : '') + (c.done ? ' done' : ''); b.setAttribute('aria-label', c.open || c.done ? c.k : 'Закрытая карточка'); b.innerHTML = c.open || c.done ? face(c.k) : ''; b.onclick = () => flip(c); box.appendChild(b); }); };
    const flip = c => {
      if (lock || c.open || c.done) return; c.open = true; draw();
      if (!first) { first = c; return; }
      if (isMatch(first, c)) {
        first.done = c.done = true; first.open = c.open = false; cap.textContent = SYM[c.k].t; first = null; draw();
        if (allDone(deck)) setTimeout(() => win('Так Манас пришёл в мир: с кулаком воина, под небом, которое услышало отца.'), 1400);
      } else { lock = true; setTimeout(() => { first.open = c.open = false; first = null; lock = false; draw(); }, 800); }
    };
    draw();
  }
};

export const GAMES = { whisper, lantern, memory };
