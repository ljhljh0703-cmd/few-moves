// 판 목록 검사: 모든 판이 적힌 최소 수로 풀리는지, 시작부터 클리어 상태가 아닌지 본다.
import { readFileSync } from 'node:fs';
import { solve } from '../src/engine.js';
const levels = JSON.parse(readFileSync(new URL('../src/levels.json', import.meta.url), 'utf8'));
let bad = 0;
for (const [i, l] of levels.entries()) {
  const s = solve(l.walls, l.pieces, l.goal, 400000);
  if (l.pieces[0] === l.goal || !s || s.length !== l.par) { bad++; console.error('문제 판', i + 1); }
}
console.log(`판 ${levels.length}개 검사, 문제 ${bad}개`);
process.exit(bad ? 1 : 0);
