// ===== Чистая логика (без DOM, легко тестировать) =====
export const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const makeDeck = syms => shuffle([...syms, ...syms].map((v, i) => ({ id: i, v, open: false, done: false })));
export const isMatch = (a, b) => a.id !== b.id && a.v === b.v;
export const snapOk = (p, s, r = 40) => Math.hypot(p.x - s.x, p.y - s.y) < r;
export const allDone = list => list.every(x => x.done);
export const pickSpiderCell = (zones, cells) => ({ zone: Math.random() * zones | 0, cell: Math.random() * cells | 0 });

const GLYPHS = ['❖', '✦', '◆', '✿', '❂', '✧', '⬖', '❋'];

// ===== 1. Собери орнамент =====
const ornament = {
  mount(el, win) {
    const slots = [{ x: 40, y: 30, g: '❖' }, { x: 240, y: 30, g: '✦' }, { x: 40, y: 140, g: '✿' }, { x: 240, y: 140, g: '◆' }];
    el.innerHTML = '<p>Перетащи элементы узора на места</p><div class="board"></div>';
    const b = el.querySelector('.board');
    slots.forEach(s => { const d = document.createElement('div'); d.className = 'slot'; d.style.cssText = `left:${s.x}px;top:${s.y}px`; d.textContent = s.g; b.appendChild(d); });
    const pieces = shuffle(slots).map((s, i) => ({ ...s, done: false, el: null, sx: 10 + i * 82, sy: 235 }));
    pieces.forEach(p => {
      const d = p.el = document.createElement('div'); d.className = 'piece'; d.textContent = p.g;
      d.style.cssText = `left:${p.sx}px;top:${p.sy}px`; b.appendChild(d);
      d.onpointerdown = e => {
        if (p.done) return; d.setPointerCapture(e.pointerId);
        const r = b.getBoundingClientRect(), ox = e.clientX - r.left - d.offsetLeft, oy = e.clientY - r.top - d.offsetTop;
        d.onpointermove = m => { d.style.left = m.clientX - r.left - ox + 'px'; d.style.top = m.clientY - r.top - oy + 'px'; };
        d.onpointerup = () => {
          d.onpointermove = d.onpointerup = null;
          if (snapOk({ x: d.offsetLeft, y: d.offsetTop }, p)) {
            d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.classList.add('ok'); p.done = true;
            if (allDone(pieces)) setTimeout(win, 600);
          } else { d.style.left = p.sx + 'px'; d.style.top = p.sy + 'px'; }
        };
      };
    });
  }
};

// ===== 2. Найди паука =====
const spider = {
  mount(el, win) {
    const names = ['Корзина', 'Ковёр', 'Окно'], { zone, cell } = pickSpiderCell(3, 18);
    el.innerHTML = '<p>Найди паука среди узоров</p><div class="zones">' + names.map((n, z) =>
      `<div><small>${n}</small><div class="zone">${Array.from({ length: 18 }, (_, c) =>
        `<span data-s="${z === zone && c === cell ? 1 : 0}">${z === zone && c === cell ? '🕷' : GLYPHS[(z * 5 + c * 3) % GLYPHS.length]}</span>`).join('')}</div></div>`).join('') + '</div>';
    el.querySelectorAll('span').forEach(s => s.onclick = () => {
      if (s.dataset.s === '1') win(); else { s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 300); }
    });
  }
};

// ===== 3. Память юрты =====
const memory = {
  mount(el, win) {
    const deck = makeDeck(['🏕', '🦅', '🐎', '🌙', '⚔', '🔥']); let first = null, lock = false;
    el.innerHTML = '<p>Найди пары карточек</p><div class="cards"></div>';
    const box = el.querySelector('.cards');
    const draw = () => { box.innerHTML = ''; deck.forEach(c => { const b = document.createElement('button'); b.className = 'card' + (c.open ? ' open' : '') + (c.done ? ' done' : ''); b.textContent = c.open || c.done ? c.v : '?'; b.onclick = () => flip(c); box.appendChild(b); }); };
    const flip = c => {
      if (lock || c.open || c.done) return; c.open = true; draw();
      if (!first) { first = c; return; }
      if (isMatch(first, c)) { first.done = c.done = true; first.open = c.open = false; first = null; draw(); if (allDone(deck)) setTimeout(win, 600); }
      else { lock = true; setTimeout(() => { first.open = c.open = false; first = null; lock = false; draw(); }, 800); }
    };
    draw();
  }
};

export const GAMES = { ornament, spider, memory };
