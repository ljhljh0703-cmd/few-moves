// Few Moves 협동 방 서버(클라우드플레어 워커 + 방마다 상태 하나). 이동 판정은 서버가 한다.
import { DurableObject } from 'cloudflare:workers';
import COOP from '../src/coop-levels.json';
import { coopStep, coopCleared, PASS } from '../src/engine.js';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const IDLE_MS = 24 * 60 * 60 * 1000;
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (url.pathname === '/health') return Response.json({ ok: true }, { headers: cors });
    if (url.pathname === '/rooms' && request.method === 'POST') {
      const code = newCode();
      let level = 0;
      try { level = Math.max(0, Math.min(100000, parseInt((await request.json()).level, 10) || 0)); } catch { /* 본문 없음 */ }
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      await stub.init(code, level);
      return Response.json({ code }, { headers: cors });
    }
    const m = url.pathname.match(/^\/rooms\/([A-Z2-9]{6})\/ws$/);
    if (m && request.headers.get('upgrade') === 'websocket') {
      const stub = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
      return stub.fetch(request);
    }
    return new Response('not found', { status: 404, headers: cors });
  },
};

export class CoopRoom extends DurableObject {
  async init(code, level = 0) {
    if (await this.ctx.storage.get('state')) return;
    await this.ctx.storage.put('state', this.fresh(code, level));
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
  }

  fresh(code, level) {
    const l = COOP[level % COOP.length];
    return { code, level, pos: l.pieces.slice(), turn: 0, rev: 0, seats: [null, null], cleared: false };
  }

  async fetch(request) {
    const state = await this.ctx.storage.get('state');
    if (!state) return new Response('no room', { status: 404 });
    const token = new URL(request.url).searchParams.get('t') || '';
    if (!/^[a-z0-9]{16,40}$/.test(token)) return new Response('bad token', { status: 400 });
    let seat = state.seats.indexOf(token);
    if (seat < 0) {
      seat = state.seats.indexOf(null);
      if (seat < 0) return new Response('full', { status: 409 });
      state.seats[seat] = token;
      await this.ctx.storage.put('state', state);
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [String(seat)]);
    pair[1].serializeAttachment({ seat });
    await this.ctx.storage.setAlarm(Date.now() + IDLE_MS);
    this.broadcast(state);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  online() {
    const on = [false, false];
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) on[a.seat] = true;
    }
    return on;
  }

  broadcast(state, extra = {}) {
    const on = this.online();
    for (const ws of this.ctx.getWebSockets()) {
      const { seat } = ws.deserializeAttachment();
      const msg = {
        t: 'state', code: state.code, level: state.level, pos: state.pos, turn: state.turn, rev: state.rev,
        cleared: state.cleared, you: seat, joined: state.seats.map(Boolean), online: on, ...extra,
      };
      try { ws.send(JSON.stringify(msg)); } catch { /* 끊긴 연결 */ }
    }
  }

  async webSocketMessage(ws, raw) {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    const { seat } = ws.deserializeAttachment();
    const state = await this.ctx.storage.get('state');
    if (!state) return;
    const level = COOP[state.level % COOP.length];
    if (msg.t === 'restart' || (msg.t === 'next' && state.cleared)) {
      const next = this.fresh(state.code, msg.t === 'next' ? state.level + 1 : state.level);
      next.seats = state.seats;
      next.rev = state.rev + 1;
      await this.ctx.storage.put('state', next);
      this.broadcast(next, { by: seat, event: msg.t });
      return;
    }
    if (msg.t !== 'move' || state.cleared || seat !== state.turn || msg.rev !== state.rev) return;
    const dir = msg.dir === PASS ? PASS : Number(msg.dir);
    if (![0, 1, 2, 3, PASS].includes(dir)) return;
    const r = coopStep(level.walls, state.pos, state.turn, dir);
    if (!r) return;
    state.pos = r.pos;
    state.turn = r.turn;
    state.rev++;
    state.cleared = coopCleared(r.pos, level.goals);
    await this.ctx.storage.put('state', state);
    this.broadcast(state, { by: seat, event: dir === PASS ? 'pass' : 'move', dir, distance: r.distance });
  }

  async webSocketClose() {
    const state = await this.ctx.storage.get('state');
    if (state) this.broadcast(state);
  }

  async alarm() {
    await this.ctx.storage.deleteAll();
  }
}
