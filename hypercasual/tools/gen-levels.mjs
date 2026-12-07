// Few Moves 하이퍼캐주얼판 판 목록을 만든다(같은 씨앗이면 항상 같은 결과).
// 사용: node tools/gen-levels.mjs  -> src/levels.json
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SIZE, solve, slide } from '../src/engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const TOTAL = 1000;

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261207);
const pick = (n) => Math.floor(rand() * n);
const between = (a, b) => a + pick(b - a + 1);

function room(file) {
  const r = JSON.parse(readFileSync(join(here, 'rooms', file), 'utf8'));
  const cell = (p) => p.Y * SIZE + p.X;
  const pieces = r.Pieces.map((p) => cell(p.Start));
  const t = r.TargetPieceIndex;
  if (t !== 0) [pieces[0], pieces[t]] = [pieces[t], pieces[0]];
  return { walls: r.Rows.join(''), pieces, goal: cell(r.Goal) };
}

function tier(n) {
  // n: 1부터 시작하는 판 번호
  if (n % 10 === 0 && n > 20) return { par: [3, 4], helpers: [0, 1], walls: [4, 8] }; // 쉬어가는 판
  if (n <= 40) return { par: [4, 5], helpers: [0, 1], walls: [4, 9] };
  if (n <= 100) return { par: [5, 7], helpers: [1, 1], walls: [5, 10] };
  if (n <= 250) return { par: [6, 9], helpers: [1, 2], walls: [5, 11] };
  if (n <= 500) return { par: [7, 11], helpers: [2, 2], walls: [6, 12] };
  return { par: [8, 13], helpers: [2, 3], walls: [6, 12] };
}

function randomBoard(wallCount, pieceCount) {
  const w = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++)
    w.push(x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1 ? '#' : '.');
  const floor = () => { for (;;) { const c = (1 + pick(6)) * SIZE + 1 + pick(6); if (w[c] === '.') return c; } };
  for (let i = 0; i < wallCount; i++) w[floor()] = '#';
  const used = new Set();
  const free = () => { for (;;) { const c = floor(); if (!used.has(c)) { used.add(c); return c; } } };
  const pieces = [];
  for (let i = 0; i < pieceCount; i++) pieces.push(free());
  const goal = free();
  return { walls: w.join(''), pieces, goal };
}

function movesHelper(solution) { return solution.some((m) => m.piece !== 0); }

// 목표 칸이 막다른 곳이 아니면(벽 옆이 아니면) 말이 멈출 수 없어서 대개 보조 말이 필요하다. 그대로 둔다.
function generate(spec, seen) {
  for (let tries = 0; tries < 20000; tries++) {
    const helpers = between(spec.helpers[0], spec.helpers[1]);
    const board = randomBoard(between(spec.walls[0], spec.walls[1]), 1 + helpers);
    const solution = solve(board.walls, board.pieces, board.goal, 150000);
    if (!solution) continue;
    const par = solution.length;
    if (par < spec.par[0] || par > spec.par[1]) continue;
    if (helpers > 0 && !movesHelper(solution)) continue;
    const k = board.walls + board.pieces.join(',') + ':' + board.goal;
    if (seen.has(k)) continue;
    seen.add(k);
    return { ...board, par };
  }
  throw new Error('판 생성 실패: ' + JSON.stringify(spec));
}

const seen = new Set();
const levels = [];
// 1~3판: 글 없이 손으로 익히는 판(1수, 2수, 2수).
for (const par of [1, 2, 2]) levels.push(generate({ par: [par, par], helpers: [0, 0], walls: [2, 5] }, seen));
// 4~15판: 원래 Few Moves 손판 12개(풀이 수가 적은 순).
const rooms = readdirSync(join(here, 'rooms')).filter((f) => f.endsWith('.json')).sort().map(room);
for (const r of rooms) {
  const s = solve(r.walls, r.pieces, r.goal);
  if (!s) throw new Error('원래 판 풀이 없음');
  levels.push({ ...r, par: s.length });
}
levels.splice(3, 12, ...levels.slice(3, 15).sort((a, b) => a.par - b.par));
while (levels.length < TOTAL) {
  levels.push(generate(tier(levels.length + 1), seen));
  if (levels.length % 100 === 0) console.error('판', levels.length);
}

// 검산: 모든 판이 기록된 수로 풀린다.
for (const [i, l] of levels.entries()) {
  const s = solve(l.walls, l.pieces, l.goal, 400000);
  if (!s || s.length !== l.par) throw new Error(`검산 실패 ${i + 1}`);
  // 시작 상태에서 파란 말이 이미 목표에 있지 않다.
  if (l.pieces[0] === l.goal) throw new Error(`시작부터 클리어 ${i + 1}`);
}
void slide;
writeFileSync(join(here, '..', 'src', 'levels.json'), JSON.stringify(levels));
const pars = levels.map((l) => l.par);
console.log('판', levels.length, '최소', Math.min(...pars), '최대', Math.max(...pars),
  '보조 말 있는 판', levels.filter((l) => l.pieces.length > 1).length);
