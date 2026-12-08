import { GAMES } from './games.js';
import { buildScene } from './scenes.js';

const $ = s => document.querySelector(s), KEY = 'kl_progress';
const prog = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12H19M13 6L19 12L13 18"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.8 8.6L22 9.3L16.6 14L18.2 21L12 17.3L5.8 21L7.4 14L2 9.3L9.2 8.6Z"/></svg>';
const DOORS = {
  'issyk-kul': { bg: '#0b3d91', ink: '#14b8c4', tile: '<path d="M0 20Q10 8 20 20T40 20"/><path d="M0 32Q10 20 20 32T40 32"/>' },
  burana: { bg: '#c8553d', ink: '#e0b04a', tile: '<path d="M20 4L36 20L20 36L4 20Z"/><path d="M20 12L28 20L20 28L12 20Z"/>' },
  manas: { bg: '#a62b25', ink: '#e0b04a', tile: '<path d="M2 36C2 20 18 20 18 30C18 35 11 36 11 31M38 36C38 20 22 20 22 30C22 35 29 36 29 31"/><path d="M20 4V12"/>' }
};
const pat = d => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="${d.ink}" stroke-width="1.8" stroke-linecap="round">${d.tile}</svg>`)}")`;

let legends = [], cur = null, idx = 0, audio = null, timer = null, tw = null, typing = false;

async function init() {
  try { legends = await loadLegends(); }
  catch { $('#doors').textContent = 'Не удалось загрузить легенды. Проверь, что сервер запущен.'; return; }
  renderDoors();
}
function renderDoors() {
  const p = prog();
  $('#doors').innerHTML = legends.map(l => `<button class="door" data-id="${l.id}" aria-label="${l.title}"><span class="frame"><span class="glow"></span><span class="leaf l"></span><span class="leaf r"></span></span>${p[l.id] ? `<span class="seal">${STAR}</span>` : ''}<span class="name">${l.title}</span></button>`).join('');
  document.querySelectorAll('.door').forEach(d => {
    const c = DOORS[d.dataset.id] || DOORS.burana;
    d.style.setProperty('--bg', c.bg); d.style.setProperty('--ink', c.ink); d.style.setProperty('--pat', pat(c));
    d.onclick = () => openDoor(d);
  });
}
function openDoor(d) {
  d.classList.add('open'); $('#flash').classList.add('on');
  setTimeout(() => { start(legends.find(l => l.id === d.dataset.id)); $('#flash').classList.remove('on'); d.classList.remove('open'); }, 1600);
}
function paint(i) {
  const sc = buildScene(cur.id, i);
  $('#scene').innerHTML = [['bg', 6], ['mid', 14], ['fg', 28]].map(([n, d]) =>
    `<div class="layer" data-d="${d}">${sc[n]}<img alt="" src="assets/${cur.id}/s${i + 1}_${n}.webp" onerror="this.remove()"></div>`).join('');
}
function start(l) {
  cur = l; idx = -1; clearTimeout(timer);
  $('#home').hidden = true; $('#novel').hidden = false; $('#game').hidden = true; $('#final').hidden = true; $('#textbox').hidden = true;
  $('#dots').innerHTML = l.slides.map(() => '<i></i>').join('');
  paint(0);
  const tc = $('#title-card'); tc.innerHTML = `<div class="band"></div><h2>${l.title}</h2><div class="band"></div>`; tc.classList.add('on');
  const begin = () => { clearTimeout(timer); tc.classList.remove('on'); $('#textbox').hidden = false; go(0); };
  tc.onclick = begin; timer = setTimeout(begin, 3500);
}
function say(t) {
  clearInterval(tw); const el = $('#txt');
  if (calm) { el.textContent = t; typing = false; return; }
  let k = 0; el.textContent = ''; typing = true;
  tw = setInterval(() => { k += 2; el.textContent = t.slice(0, k); if (k >= t.length) { clearInterval(tw); typing = false; } }, 22);
}
function go(i) {
  if (i >= cur.slides.length) return playGame();
  idx = i; paint(i); say(cur.slides[i]);
  document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k <= i));
  $('#next').innerHTML = (i === cur.slides.length - 1 ? 'К игре' : 'Далее') + ' ' + ARROW;
}
$('#next').onclick = () => { if (typing) { clearInterval(tw); $('#txt').textContent = cur.slides[idx]; typing = false; } else go(idx + 1); };
addEventListener('pointermove', e => {
  if ($('#novel').hidden || calm) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  document.querySelectorAll('.layer').forEach(l => { const d = +l.dataset.d; l.style.transform = `translate(${-x * d}px,${-y * d}px)`; });
});
$('#full').onclick = () => {
  $('#dlg-body').innerHTML = `<h3>${cur.title}</h3><p>${cur.slides.join(' ')}</p>` +
    (cur.real ? `<h4>Реальная история</h4><p>${cur.real}</p>` : '') + `<small>${cur.source}</small>`;
  $('#dlg').showModal();
  if (audio) audio.pause();
  audio = new Audio(`assets/audio/${cur.id}.mp3`); audio.play().catch(() => { });
};
$('#dlg-close').onclick = () => $('#dlg').close();
$('#dlg').onclose = () => { if (audio) audio.pause(); };
function playGame() {
  const G = GAMES[cur.game], g = $('#game');
  $('#textbox').hidden = true; g.hidden = false;
  g.innerHTML = `<div class="panel"><h2>${G.title}</h2><p class="hint">${G.hint}</p><div id="gbox"></div></div>`;
  G.mount($('#gbox'), msg => {
    const p = prog(); p[cur.id] = 1; localStorage.setItem(KEY, JSON.stringify(p));
    fetch('api/complete/' + cur.id, { method: 'POST' }).catch(() => { });
    finish(msg);
  });
}
function finish(msg) {
  $('#game').hidden = true;
  $('#final').innerHTML = `<div class="panel"><span class="seal big">${STAR}</span><h2>Ты прошёл легенду</h2><p class="epi">${msg || ''}</p><p class="src">${cur.source}</p><button class="btn" id="back">К дверям</button></div>`;
  $('#final').hidden = false; $('#back').onclick = home;
}
function home() {
  clearTimeout(timer); clearInterval(tw); if (audio) audio.pause();
  $('#novel').hidden = true; $('#home').hidden = false; renderDoors();
}
$('#exit').onclick = home;
init();

async function loadLegends() {
  try { const r = await fetch('api/legends'); if (!r.ok) throw 0; return await r.json(); }
  catch { return await (await fetch('legends.json')).json(); }
}
