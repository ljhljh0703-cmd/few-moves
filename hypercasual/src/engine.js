// Few Moves 미끄럼 규칙과 최단 풀이(Unity SlideCore 규칙을 그대로 옮김).
// 판: 8x8, walls = 64칸 문자열('#' 벽, '.' 바닥), pieces = 칸 번호 배열(0번이 파란 말), goal = 칸 번호.

export const SIZE = 8;
export const DIRS = [
  [0, -1], // 위
  [1, 0], // 오른쪽
  [0, 1], // 아래
  [-1, 0], // 왼쪽
];

export function slide(walls, positions, pieceIndex, dir) {
  const [dx, dy] = DIRS[dir];
  let cell = positions[pieceIndex];
  let distance = 0;
  for (;;) {
    const x = (cell % SIZE) + dx;
    const y = Math.floor(cell / SIZE) + dy;
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) break;
    const next = y * SIZE + x;
    if (walls[next] === '#') break;
    let blocked = false;
    for (let i = 0; i < positions.length; i++) {
      if (i !== pieceIndex && positions[i] === next) { blocked = true; break; }
    }
    if (blocked) break;
    cell = next;
    distance++;
  }
  return { cell, distance };
}

function key(positions) {
  // 보조 말끼리는 서로 바꿔도 같은 상태로 본다.
  const helpers = positions.slice(1).sort((a, b) => a - b);
  return positions[0] + ':' + helpers.join(',');
}

/** 최단 풀이. 없으면 null. 반환: [{piece, dir}] */
export function solve(walls, positions, goal, maxStates = 400000) {
  if (positions[0] === goal) return [];
  const start = positions.slice();
  const seen = new Map();
  seen.set(key(start), null);
  let frontier = [start];
  const parents = new Map(); // key -> {prevKey, move, state}
  parents.set(key(start), { prevKey: null, move: null, state: start });
  while (frontier.length) {
    const next = [];
    for (const state of frontier) {
      const k = key(state);
      for (let p = 0; p < state.length; p++) {
        for (let d = 0; d < 4; d++) {
          const { cell, distance } = slide(walls, state, p, d);
          if (distance === 0) continue;
          const ns = state.slice();
          ns[p] = cell;
          const nk = key(ns);
          if (parents.has(nk)) continue;
          parents.set(nk, { prevKey: k, move: { piece: p, dir: d }, state: ns });
          if (p === 0 && cell === goal) {
            const path = [];
            let cur = nk;
            while (parents.get(cur).prevKey !== null) {
              const node = parents.get(cur);
              path.push(node.move);
              cur = node.prevKey;
            }
            return path.reverse();
          }
          next.push(ns);
          if (parents.size > maxStates) return null;
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** 판을 8가지 대칭 중 하나로 돌린 사본(1,000판 이후 반복용). */
export function transform(level, t) {
  const map = (cell) => {
    let x = cell % SIZE;
    let y = Math.floor(cell / SIZE);
    if (t & 1) x = SIZE - 1 - x;
    if (t & 2) y = SIZE - 1 - y;
    if (t & 4) [x, y] = [y, x];
    return y * SIZE + x;
  };
  const walls = new Array(SIZE * SIZE);
  for (let c = 0; c < SIZE * SIZE; c++) walls[map(c)] = level.walls[c];
  return {
    walls: walls.join(''),
    pieces: level.pieces.map(map),
    goal: map(level.goal),
    par: level.par,
  };
}

// ── 협동: 동그라미(0)와 다이아몬드(1)를 번갈아 민다. 넘기기 가능. 둘 다 자기 목표에 서면 클리어.
export const PASS = -1;

/** 협동 한 번 행동. dir = PASS면 넘기기. 반환 null = 못 움직임. */
export function coopStep(walls, pos, turn, dir) {
  if (dir === PASS) return { pos: pos.slice(), turn: 1 - turn, distance: 0 };
  const { cell, distance } = slide(walls, pos, turn, dir);
  if (distance === 0) return null;
  const next = pos.slice();
  next[turn] = cell;
  return { pos: next, turn: 1 - turn, distance };
}

export const coopCleared = (pos, goals) => pos[0] === goals[0] && pos[1] === goals[1];

/** 협동 최소 행동 횟수 풀이(넘기기 포함). 반환: [{actor, dir}] 또는 null */
export function coopSolve(walls, pos, goals, turn = 0, maxStates = 200000) {
  if (coopCleared(pos, goals)) return [];
  const k = (p, t) => p[0] * 128 + p[1] * 2 + t;
  const parents = new Map([[k(pos, turn), null]]);
  let frontier = [{ pos, turn }];
  while (frontier.length) {
    const next = [];
    for (const s of frontier) {
      for (const dir of [0, 1, 2, 3, PASS]) {
        const r = coopStep(walls, s.pos, s.turn, dir);
        if (!r) continue;
        const nk = k(r.pos, r.turn);
        if (parents.has(nk)) continue;
        parents.set(nk, { prev: k(s.pos, s.turn), move: { actor: s.turn, dir } });
        if (coopCleared(r.pos, goals)) {
          const path = [];
          let cur = nk;
          while (parents.get(cur)) { path.push(parents.get(cur).move); cur = parents.get(cur).prev; }
          return path.reverse();
        }
        next.push(r);
        if (parents.size > maxStates) return null;
      }
    }
    frontier = next;
  }
  return null;
}
