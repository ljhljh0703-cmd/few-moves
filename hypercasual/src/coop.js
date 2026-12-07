// Few Moves 협동: 친구와 말 하나씩 맡아 번갈아 밀기. 판정은 서버, 화면은 여기.
import COOP from './coop-levels.json';
import { SIZE, PASS, slide, coopStep, coopCleared } from './engine.js';
import { haptic, shareInvite } from './toss.js';
import { sfx, slideMs, trail, shake, hitHaptic } from './feel.js';

const SERVER = import.meta.env.VITE_COOP_SERVER || 'https://few-moves-coop.ljhljh0703.workers.dev';
const TOKEN_KEY = 'fewmoves.coop.token';
const LEVEL_KEY = 'fewmoves.coop.level';
const $ = (id) => document.getElementById(id);

let ws = null;
let code = null;
let st = null; // 서버가 보낸 마지막 상태
let els = null;
let active = false;
let retry = null;
let onLeave = () => {};
let local = false; // 혼자서 두 말을 조작

function token() {
  try {
    let t = localStorage.getItem(TOKEN_KEY);
    if (!t) {
      t = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24);
      localStorage.setItem(TOKEN_KEY, t);
    }
    return t;
  } catch {
    return 'guest' + Math.random().toString(36).slice(2, 18);
  }
}

const at = (cell) => `translate(calc(var(--cell) * ${(cell % SIZE) - 1}), calc(var(--cell) * ${Math.floor(cell / SIZE) - 1}))`;
const inner = (c) => c % SIZE !== 0 && c % SIZE !== SIZE - 1 && c >= SIZE && c < SIZE * (SIZE - 1);

export function isCoop() { return active; }

export async function startCoop({ join, leave }) {
  onLeave = leave;
  active = true;
  document.body.dataset.mode = 'coop';
  $('board').textContent = '';
  $('level').textContent = '';
  els = null;
  st = null;
  if (join) {
    local = false;
    code = join;
    connect();
    return;
  }
  local = true;
  setLocal({ level: loadLevel(), event: 'restart' });
}

function loadLevel() {
  try { return Math.max(0, parseInt(localStorage.getItem(LEVEL_KEY) || '0', 10) || 0); } catch { return 0; }
}
function saveLevel(n) {
  try { localStorage.setItem(LEVEL_KEY, String(n)); } catch { /* 저장 불가 환경 */ }
}

function setLocal({ level, event }) {
  const l = COOP[level % COOP.length];
  update({ level, pos: l.pieces.slice(), turn: 0, rev: 0, cleared: false, you: 0, joined: [true, true], online: [true, true], event });
}

function localAct(dir) {
  const level = COOP[st.level % COOP.length];
  const r = coopStep(level.walls, st.pos, st.turn, dir);
  if (!r) return;
  update({ ...st, pos: r.pos, turn: r.turn, rev: st.rev + 1, you: r.turn, cleared: coopCleared(r.pos, level.goals),
    event: dir === PASS ? 'pass' : 'move', by: st.turn, dir, distance: r.distance });
}

async function goOnline() {
  try {
    const r = await fetch(`${SERVER}/rooms`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ level: st ? st.level : 0 }) });
    code = (await r.json()).code;
  } catch {
    return false;
  }
  local = false;
  connect();
  return true;
}

export function stopCoop() {
  active = false;
  clearTimeout(retry);
  if (ws) { ws.onclose = null; try { ws.close(); } catch { /* 이미 닫힘 */ } }
  ws = null;
  code = null;
  local = false;
  document.body.dataset.mode = 'solo';
  onLeave();
}

function connect() {
  const url = `${SERVER.replace(/^http/, 'ws')}/rooms/${code}/ws?t=${token()}`;
  ws = new WebSocket(url);
  ws.onmessage = (e) => {
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === 'state') update(m);
  };
  ws.onclose = () => { if (active) retry = setTimeout(connect, 1500); };
}

function send(msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

function build(level) {
  const board = $('board');
  board.textContent = '';
  for (let c = 0; c < SIZE * SIZE; c++) {
    if (level.walls[c] === '#' || !inner(c)) continue;
    const t = document.createElement('div');
    t.className = 'tile in';
    t.style.transform = at(c);
    t.style.setProperty('--at', at(c));
    t.style.animationDelay = `${((c % SIZE) + Math.floor(c / SIZE)) * 14}ms`;
    board.appendChild(t);
  }
  const goals = level.goals.map((g, i) => {
    const el = document.createElement('div');
    el.className = 'goal' + (i === 1 ? ' g-diamond' : '');
    el.style.transform = at(g);
    board.appendChild(el);
    return el;
  });
  const pieces = level.pieces.map((p, i) => {
    const el = document.createElement('div');
    el.className = 'piece ' + (i === 0 ? 'circle' : 'diamond');
    el.style.transform = at(p);
    el.appendChild(document.createElement('i'));
    board.appendChild(el);
    return el;
  });
  return { goals, pieces };
}

function update(m) {
  const prev = st;
  st = m;
  const level = COOP[m.level % COOP.length];
  if (!els || !prev || prev.level !== m.level || m.event === 'restart') els = build(level);
  $('level').textContent = String(m.level + 1);
  m.pos.forEach((cell, i) => {
    const el = els.pieces[i];
    const moved = m.event === 'move' && m.by === i;
    el.style.transitionDuration = moved ? `${slideMs(m.distance || 1)}ms` : '0ms';
    if (moved && prev) {
      trail($('board'), prev.pos[i], m.dir, m.distance, i === 0 ? 'circle' : 'diamond', at);
      sfx.slide(m.distance);
      setTimeout(() => {
        shake($('board'), m.dir, m.distance);
        sfx.hit(m.distance);
        haptic(hitHaptic(m.distance));
        if (cell === level.goals[i]) { sfx.goal(); el.classList.remove('snap'); void el.offsetWidth; el.classList.add('snap'); }
      }, slideMs(m.distance));
    }
    el.style.transform = at(cell);
    
    el.classList.toggle('away', !m.online[i]);
    el.classList.toggle('active', !m.cleared && m.turn === i && m.online[0] && m.online[1]);
    el.classList.toggle('idle', !m.cleared && m.turn !== i && m.online[i]);
  });
  $('duo').children[0].classList.toggle('dim', !local && m.you !== 0);
  $('duo').children[1].classList.toggle('dim', !local && m.you !== 1);
  const myTurn = !m.cleared && m.turn === m.you && m.online[0] && m.online[1];
  $('pass').disabled = !myTurn;
  $('invite').classList.toggle('call', !local && !m.joined[1 - m.you]);
  if (m.event === 'pass') sfx.pass();
  if (!local && myTurn && prev && prev.turn !== m.you) haptic('tap');
  if (m.cleared && (!prev || !prev.cleared)) {
    setTimeout(() => { haptic('confetti'); sfx.clear(3); level.goals.forEach((g) => sparkAt(g)); }, slideMs(m.distance || 1) + 120);
    if (local) {
      saveLevel(m.level + 1);
      setTimeout(() => { if (local && active) setLocal({ level: m.level + 1, event: 'next' }); }, 1100);
    } else {
      setTimeout(() => send({ t: 'next' }), 1100);
    }
  }
}

function sparkAt(cell) {
  const board = $('board');
  const x = cell % SIZE;
  const y = Math.floor(cell / SIZE);
  const colors = ['#3182f6', '#ff8a3d', '#ffd43b', '#51cf66', '#ffffff'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const a = (Math.PI * 2 * i) / 16;
    const r = 40 + Math.random() * 60;
    s.style.left = `calc(var(--pad) + var(--cell) * ${x - 0.5} - 4px)`;
    s.style.top = `calc(var(--pad) + var(--cell) * ${y - 0.5} - 4px)`;
    s.style.background = colors[i % colors.length];
    s.style.setProperty('--sx', `${Math.cos(a) * r}px`);
    s.style.setProperty('--sy', `${Math.sin(a) * r}px`);
    s.style.setProperty('--sr', `${Math.random() * 360}deg`);
    board.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}

/** 밀기: 내 차례면 내 말을 민다. */
export function coopSwipe(dir) {
  if (!st || st.cleared || st.turn !== st.you || !st.online[0] || !st.online[1]) return;
  const level = COOP[st.level % COOP.length];
  const { distance } = slide(level.walls, st.pos, st.you, dir);
  if (distance === 0) {
    const el = els.pieces[st.you];
    el.style.setProperty('--nx', `${[0, 1, 0, -1][dir] * 10}%`);
    el.style.setProperty('--ny', `${[-1, 0, 1, 0][dir] * 10}%`);
    el.classList.remove('nudge');
    void el.offsetWidth;
    el.classList.add('nudge');
    sfx.blocked();
    return;
  }
  if (local) localAct(dir);
  else send({ t: 'move', dir, rev: st.rev });
}

async function invite() {
  if (local && !(await goOnline())) return;
  if (code) shareInvite(code);
}

$('pass').addEventListener('click', () => {
  if (!st || st.cleared) return;
  if (local) localAct(PASS);
  else send({ t: 'move', dir: PASS, rev: st.rev });
});
$('coop-restart').addEventListener('click', () => {
  if (local && st) setLocal({ level: st.level, event: 'restart' });
  else send({ t: 'restart' });
});
$('invite').addEventListener('click', invite);
$('leave').addEventListener('click', stopCoop);
