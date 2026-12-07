// 손맛: 꼬리 잔상, 충돌 흔들림, 목표 흡착, 효과음(파일 없이 소리 합성).
import { SIZE, DIRS } from './engine.js';

let ctx = null;
function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
// 첫 터치 때 소리 장치를 깨운다(브라우저 자동 재생 제한).
window.addEventListener('pointerdown', audio, { once: true });

function tone(freq, dur, { type = 'sine', gain = 0.18, slide = 0, delay = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, { gain = 0.06, from = 900, to = 2400 } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  slide(distance) { noise(0.05 + distance * 0.03, { gain: 0.03 + distance * 0.008 }); },
  hit(distance) { tone(150 + Math.min(distance, 6) * 8, 0.09 + distance * 0.01, { gain: 0.12 + distance * 0.025, slide: -60 }); },
  blocked() { tone(110, 0.06, { gain: 0.08 }); },
  goal() { tone(1320, 0.05, { type: 'triangle', gain: 0.12 }); tone(1760, 0.07, { type: 'triangle', gain: 0.1, delay: 0.05 }); },
  clear(stars) {
    const notes = [523, 659, 784, 1047].slice(0, 1 + stars);
    notes.forEach((n, i) => tone(n, 0.16, { type: 'triangle', gain: 0.12, delay: i * 0.07 }));
  },
  pass() { tone(440, 0.05, { type: 'triangle', gain: 0.06 }); },
};

/** 멀리 갈수록 빨라지는 이동 시간(밀리초). */
export const slideMs = (distance) => 60 + Math.round(Math.sqrt(distance) * 70);

/** 지나간 칸에 잔상을 남긴다. */
export function trail(board, from, dir, distance, cls, at) {
  const [dx, dy] = DIRS[dir];
  const ms = slideMs(distance);
  for (let i = 0; i < distance; i++) {
    const cell = from + (dx + dy * SIZE) * i;
    const g = document.createElement('div');
    g.className = `ghost ${cls}`;
    g.style.transform = at(cell);
    g.style.animationDelay = `${Math.round((ms * i) / distance)}ms`;
    g.appendChild(document.createElement('i'));
    board.appendChild(g);
    setTimeout(() => g.remove(), ms + 320);
  }
}

/** 부딪힌 방향으로 판을 짧게 흔든다. */
export function shake(board, dir, distance) {
  const [dx, dy] = DIRS[dir];
  const px = Math.min(2 + distance * 1.2, 9);
  board.style.setProperty('--kx', `${dx * px}px`);
  board.style.setProperty('--ky', `${dy * px}px`);
  board.classList.remove('shake');
  void board.offsetWidth;
  board.classList.add('shake');
}

/** 이동 거리에 맞춘 진동 세기. */
export const hitHaptic = (distance) => (distance >= 5 ? 'basicMedium' : distance >= 3 ? 'tickMedium' : 'tickWeak');
