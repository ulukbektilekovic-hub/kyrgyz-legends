import { GAMES } from './games.js';
const $ = s => document.querySelector(s), KEY = 'kl_progress';
const prog = () => JSON.parse(localStorage.getItem(KEY) || '{}');
let legends = [], cur = null, idx = 0, audio = null;

async function init() { legends = await (await fetch('/api/legends')).json(); renderDoors(); }
function renderDoors() {
  const p = prog();
  $('#doors').innerHTML = legends.map(l => `<button class="door" data-id="${l.id}" style="--c1:${l.palette[0]};--c2:${l.palette[1]}">
    <span class="light"></span><span class="orn">❖</span><b>${l.title}</b>${p[l.id] ? '<i class="seal">★</i>' : ''}</button>`).join('');
  document.querySelectorAll('.door').forEach(d => d.onclick = () => openDoor(d));
}
function openDoor(d) {
  d.classList.add('open'); $('#flash').classList.add('on');
  setTimeout(() => { start(legends.find(l => l.id === d.dataset.id)); $('#flash').classList.remove('on'); d.classList.remove('open'); }, 1600);
}
function start(l) {
  cur = l; idx = -1;
  $('#home').hidden = true; $('#novel').hidden = false; $('#game').hidden = true; $('#final').hidden = true;
  $('#textbox').hidden = true; $('#dots').innerHTML = l.slides.map(() => '<i></i>').join('');
  const s = $('#scene'); s.style.setProperty('--c1', l.palette[0]); s.style.setProperty('--c2', l.palette[1]); s.style.setProperty('--c3', l.palette[2]);
  $('#title-card').textContent = l.title; $('#title-card').classList.add('on');
  setTimeout(() => { $('#title-card').classList.remove('on'); $('#textbox').hidden = false; go(0); }, 3500);
}
function go(i) {
  idx = i;
  if (i >= cur.slides.length) return playGame();
  $('#txt').textContent = cur.slides[i];
  $('#scene').innerHTML = ['bg', 'mid', 'fg'].map((n, k) =>
    `<img data-d="${(k + 1) * 6}" src="/assets/${cur.id}/s${i + 1}_${n}.webp" onerror="this.remove()">`).join('');
  document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k <= i));
  $('#next').textContent = i === cur.slides.length - 1 ? 'К игре ➜' : 'Далее ➜';
}
document.addEventListener('mousemove', e => {
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  document.querySelectorAll('#scene img').forEach(im => im.style.transform = `translate(${-x * im.dataset.d}px,${-y * im.dataset.d}px)`);
});
$('#next').onclick = () => go(idx + 1);
$('#full').onclick = () => {
  $('#dlg-body').innerHTML = `<h3>${cur.title}</h3><p>${cur.slides.join(' ')}</p>` +
    (cur.real ? `<h4>Реальная история</h4><p>${cur.real}</p>` : '') + `<small>${cur.source}</small>`;
  $('#dlg').showModal();
  if (audio) audio.pause();
  audio = new Audio(`/assets/audio/${cur.id}.mp3`); audio.play().catch(() => {});
};
function playGame() {
  $('#textbox').hidden = true; const g = $('#game'); g.hidden = false;
  g.innerHTML = '<h2>Мини-игра</h2><div id="gbox"></div>';
  GAMES[cur.game].mount($('#gbox'), () => {
    const p = prog(); p[cur.id] = 1; localStorage.setItem(KEY, JSON.stringify(p));
    fetch('/api/complete/' + cur.id, { method: 'POST' }).catch(() => {});
    g.hidden = true; $('#final').hidden = false;
  });
}
$('#back').onclick = () => { if (audio) audio.pause(); $('#novel').hidden = true; $('#home').hidden = false; renderDoors(); };
init();
