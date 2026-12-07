// Few Moves 하이퍼캐주얼판: 밀어서 파란 말을 파란 점에 세우면 다음 판.
import LEVELS from './levels.json';
import { SIZE, DIRS, slide, solve, transform } from './engine.js';
import { initToss, haptic, isInToss, showRewarded, showInterstitial, launchRoom } from './toss.js';
import { startCoop, isCoop, coopSwipe } from './coop.js';
import { sfx, slideMs, trail, shake, hitHaptic } from './feel.js';

const SAVE_KEY = 'fewmoves.hc.level';
const $ = (id) => document.getElementById(id);
const boardEl = $('board');
const levelEl = $('level');
const hintBtn = $('hint');

let levelNo = load();
let level = null; // {walls, pieces, goal, par}
let pos = [];
let moves = 0;
let pieceEls = [];
let goalEl = null;
let arrowEl = null;
let busy = false;
let queued = null;
let clearsSinceAd = 0;
let lastAdAt = Date.now();

function load() {
  try { return Math.max(1, parseInt(localStorage.getItem(SAVE_KEY) || '1', 10) || 1); } catch { return 1; }
}
function save() {
  try { localStorage.setItem(SAVE_KEY, String(levelNo)); } catch { /* 저장 불가 환경 */ }
}

function levelData(n) {
  if (n <= LEVELS.length) return LEVELS[n - 1];
  // 1,000판 이후: 101~1000판을 8가지 방향으로 돌려 다시 쓴다.
  const i = n - LEVELS.length - 1;
  const span = LEVELS.length - 100;
  return transform(LEVELS[100 + (i % span)], 1 + (Math.floor(i / span) % 7));
}

// 바깥 한 줄은 늘 벽이라 그리지 않는다(판 테두리가 대신한다).
const at = (cell) => `translate(calc(var(--cell) * ${(cell % SIZE) - 1}), calc(var(--cell) * ${Math.floor(cell / SIZE) - 1}))`;

function render(animateIn) {
  level = levelData(levelNo);
  pos = level.pieces.slice();
  moves = 0;
  busy = false;
  queued = null;
  levelEl.textContent = String(levelNo);
  boardEl.textContent = '';
  for (let c = 0; c < SIZE * SIZE; c++) {
    if (level.walls[c] === '#' || c % SIZE === 0 || c % SIZE === SIZE - 1 || c < SIZE || c >= SIZE * (SIZE - 1)) continue;
    const t = document.createElement('div');
    t.className = 'tile' + (animateIn ? ' in' : '');
    t.style.transform = at(c);
    t.style.setProperty('--at', at(c));
    if (animateIn) t.style.animationDelay = `${((c % SIZE) + Math.floor(c / SIZE)) * 14}ms`;
    boardEl.appendChild(t);
  }
  goalEl = document.createElement('div');
  goalEl.className = 'goal';
  goalEl.style.transform = at(level.goal);
  boardEl.appendChild(goalEl);
  pieceEls = pos.map((cell, i) => {
    const p = document.createElement('div');
    p.className = 'piece' + (i === 0 ? ' target' : '');
    p.style.transform = at(cell);
    p.appendChild(document.createElement('i'));
    boardEl.appendChild(p);
    return p;
  });
  clearHint();
  ping();
}

function ping() {
  goalEl.classList.remove('ping');
  void goalEl.offsetWidth;
  goalEl.classList.add('ping');
}

function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

function move(piece, dir) {
  if (isCoop()) { coopSwipe(dir); return; }
  if (busy) { queued = { piece, dir }; return; }
  const { cell, distance } = slide(level.walls, pos, piece, dir);
  const el = pieceEls[piece];
  if (distance === 0) {
    el.style.setProperty('--nx', `${DIRS[dir][0] * 10}%`);
    el.style.setProperty('--ny', `${DIRS[dir][1] * 10}%`);
    replay(el, 'nudge');
    sfx.blocked();
    haptic('tickWeak');
    return;
  }
  clearHint();
  busy = true;
  moves++;
  const from = pos[piece];
  pos[piece] = cell;
  const ms = slideMs(distance);
  trail(boardEl, from, dir, distance, piece === 0 ? 'target' : '', at);
  sfx.slide(distance);
  el.style.transitionDuration = `${ms}ms`;
  el.style.transform = at(cell);
  setTimeout(() => {
    shake(boardEl, dir, distance);
    sfx.hit(distance);
    haptic(hitHaptic(distance));
    if (piece === 0 && cell === level.goal) {
      sfx.goal();
      replay(el, 'snap');
      setTimeout(win, 200);
      return;
    }
    replay(el, 'bump');
    ping();
    busy = false;
    if (queued) { const q = queued; queued = null; move(q.piece, q.dir); }
  }, ms);
}

function sparks(perfect) {
  const colors = ['#3182f6', '#ffd43b', '#ff6b6b', '#51cf66', '#ffffff'];
  const count = perfect ? 26 : 14;
  const x = level.goal % SIZE;
  const y = Math.floor(level.goal / SIZE);
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const r = 40 + Math.random() * (perfect ? 90 : 50);
    s.style.left = `calc(var(--pad) + var(--cell) * ${x - 0.5} - 4px)`;
    s.style.top = `calc(var(--pad) + var(--cell) * ${y - 0.5} - 4px)`;
    s.style.background = colors[i % colors.length];
    s.style.setProperty('--sx', `${Math.cos(a) * r}px`);
    s.style.setProperty('--sy', `${Math.sin(a) * r}px`);
    s.style.setProperty('--sr', `${Math.random() * 360}deg`);
    boardEl.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}

async function win() {
  const perfect = moves <= level.par;
  replay(pieceEls[0], 'win');
  sparks(perfect);
  sfx.clear(perfect ? 3 : 1);
  haptic(perfect ? 'confetti' : 'success');
  levelNo++;
  save();
  clearsSinceAd++;
  await wait(620);
  levelEl.textContent = String(levelNo);
  replay(levelEl, 'pop');
  setTimeout(() => levelEl.classList.remove('pop'), 260);
  // 판 사이 광고: 8판부터, 3판마다, 직전 광고 뒤 60초 이상.
  if (levelNo > 8 && clearsSinceAd >= 3 && Date.now() - lastAdAt >= 60000) {
    const r = await showInterstitial();
    if (r.shown) { clearsSinceAd = 0; lastAdAt = Date.now(); }
  }
  render(true);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function clearHint() {
  if (arrowEl) { arrowEl.remove(); arrowEl = null; }
}

function showHint() {
  const plan = solve(level.walls, pos, level.goal);
  if (!plan || !plan.length) return;
  const { piece, dir } = plan[0];
  clearHint();
  arrowEl = document.createElement('div');
  arrowEl.className = 'arrow';
  arrowEl.style.transform = `${at(pos[piece])} rotate(${dir * 90}deg)`;
  arrowEl.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>';
  boardEl.appendChild(arrowEl);
}

hintBtn.addEventListener('click', async () => {
  if (busy || arrowEl) return;
  hintBtn.disabled = true;
  if (isInToss()) {
    const r = await showRewarded();
    // 광고가 떴는데 끝까지 안 봤으면 힌트 없음. 광고를 못 불러왔으면 그냥 준다.
    if (r.shown && !r.rewarded) { hintBtn.disabled = false; return; }
    if (r.shown) lastAdAt = Date.now();
  }
  showHint();
  hintBtn.disabled = false;
});

$('restart').addEventListener('click', () => { if (!busy) { haptic('tap'); render(false); } });

// 밀기: 말 위에서 시작하면 그 말, 빈 곳에서 시작하면 파란 말.
let start = null;
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button')) return;
  start = { x: e.clientX, y: e.clientY, piece: pieceAt(e.clientX, e.clientY) };
});
window.addEventListener('pointermove', (e) => {
  if (!start) return;
  const dx = e.clientX - start.x;
  const dy = e.clientY - start.y;
  if (Math.hypot(dx, dy) < 18) return;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
  const piece = start.piece;
  start = null;
  move(piece, dir);
});
window.addEventListener('pointerup', () => { start = null; });
window.addEventListener('pointercancel', () => { start = null; });
window.addEventListener('keydown', (e) => {
  const dir = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
  if (dir !== undefined) move(0, dir);
});

function pieceAt(x, y) {
  const r = boardEl.getBoundingClientRect();
  const pad = r.width * 0.045;
  const cell = (r.width - 2 * pad) / (SIZE - 2);
  const cx = Math.floor((x - r.left - pad) / cell) + 1;
  const cy = Math.floor((y - r.top - pad) / cell) + 1;
  if (cx < 0 || cy < 0 || cx >= SIZE || cy >= SIZE) return 0;
  const i = pos.indexOf(cy * SIZE + cx);
  return i < 0 ? 0 : i;
}

$('coop').addEventListener('click', () => { haptic('tap'); startCoop({ leave: () => render(true) }); });

render(true);
initToss().then(() => {
  const room = launchRoom();
  if (room) startCoop({ join: room, leave: () => render(true) });
});
