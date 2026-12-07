// 협동 판 목록을 만든다(같은 씨앗이면 같은 결과). 사용: node tools/gen-coop.mjs -> src/coop-levels.json
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SIZE, PASS, coopSolve } from '../src/engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const TOTAL = 200;
let seed = 1207;
const rand = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (n) => Math.floor(rand() * n);

function board(wallCount) {
  const w = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++)
    w.push(x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1 ? '#' : '.');
  const floor = () => { for (;;) { const c = (1 + pick(6)) * SIZE + 1 + pick(6); if (w[c] === '.') return c; } };
  for (let i = 0; i < wallCount; i++) w[floor()] = '#';
  const used = new Set();
  const free = () => { for (;;) { const c = floor(); if (!used.has(c)) { used.add(c); return c; } } };
  return { walls: w.join(''), pieces: [free(), free()], goals: [free(), free()] };
}

// 넘기기를 빼고 각자 혼자서는 못 가는 판 = 둘이 서로 받쳐 줘야 하는 판.
function needsPartner(b, sol) {
  return sol.some((m, i) => m.dir !== PASS && i > 0);
}

function range(n) {
  if (n <= 5) return [3, 4];
  if (n <= 20) return [4, 6];
  if (n <= 60) return [6, 8];
  return [7, 11];
}

const levels = [];
const seen = new Set();
for (const f of readdirSync(join(here, 'coop-rooms')).sort()) {
  const r = JSON.parse(readFileSync(join(here, 'coop-rooms', f), 'utf8'));
  const c = (p) => p.Y * SIZE + p.X;
  const b = { walls: r.Rows.join(''), pieces: [c(r.CircleStart), c(r.DiamondStart)], goals: [c(r.CircleGoal), c(r.DiamondGoal)] };
  const s = coopSolve(b.walls, b.pieces, b.goals);
  levels.push({ ...b, par: s.length, original: r.Id });
}
while (levels.length < TOTAL) {
  const [lo, hi] = range(levels.length + 1);
  const b = board(4 + pick(7));
  const s = coopSolve(b.walls, b.pieces, b.goals);
  if (!s || s.length < lo || s.length > hi || !needsPartner(b, s)) continue;
  // 두 말 모두 한 번 이상 움직여야 한다.
  if (!s.some((m) => m.actor === 0 && m.dir !== PASS) || !s.some((m) => m.actor === 1 && m.dir !== PASS)) continue;
  const key = b.walls + b.pieces + b.goals;
  if (seen.has(key)) continue;
  seen.add(key);
  levels.push({ ...b, par: s.length });
  if (levels.length % 50 === 0) console.error('협동 판', levels.length);
}
// 원래 판 3개를 포함해 쉬운 순(행동 횟수 적은 순).
const out = levels.slice().sort((a, b) => a.par - b.par);
writeFileSync(join(here, '..', 'src', 'coop-levels.json'), JSON.stringify(out));
console.log('협동 판', out.length, '횟수', out.map((l) => l.par).join(' '));
