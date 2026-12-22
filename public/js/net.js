// Đóng gói trạng thái trận đấu để gửi qua mạng và dựng lại ở máy người chơi
import { statsOf, skillCd } from './gen.js';
import { clamp } from './rng.js';
const R = Math.round;

export function snapshot(sim) {
  const bits = e => { let m = 0; for (let i = 0; i < 10; i++) if (e.st[i] > 0) m |= 1 << i; return m; };
  return {
    t: 's', T: +sim.t.toFixed(2),
    p: sim.pl.map(p => [p.id, R(p.x), R(p.y), R(p.hp), R(p.sh), (p.alive ? 1 : 0) | (p.mv ? 2 : 0) | (p.inv > 0 ? 4 : 0) | (p.dt > 0 ? 8 : 0) | (p.fz > 0 ? 16 : 0), +p.face.toFixed(2), +(p.aim ?? p.face).toFixed(2), p.dc, +p.rev.toFixed(2), bits(p), ...p.sk.map(s => +Math.max(0, s.t).toFixed(1))]),
    e: sim.en.filter(e => e.alive).map(e => [e.id, R(e.x), R(e.y), +(e.hp / e.mhp).toFixed(3), (e.under ? 1 : 0) | (e.fz > 0 ? 2 : 0) | (e.shell > 0 ? 4 : 0) | (e.fly ? 8 : 0), +e.face.toFixed(1), bits(e)]),
    c: sim.pr.filter(p => p.hom || p.boom || p.orb || p.bounce || p.mine && p.t < .6).map(p => [p.id, R(p.x), R(p.y), R(p.vx), R(p.vy)]),
    i: sim.it.map(i => [i.id, i.k, R(i.x), R(i.y)]), g: [R(sim.goal * 10) / 10, sim.need, R(sim.fog), sim.ring ? [R(sim.ring.x), R(sim.ring.y)] : 0, sim.slow > 0 ? 1 : 0, R(sim.gx), R(sim.gy)], o: sim.out
  };
}
export const intro = sim => sim.pl.map(p => ({ id: p.id, pid: p.pid, ten: p.ten, look: p.look, wpn: p.wpn, el: p.el, mhp: p.mhp, team: p.team, spd: p.s.spd, dash: p.s.dash, sk: p.sk.map(s => ({ ten: s.ten, el: s.el, f: s.f, cd: s.cd })) }));

export class NetView {
  constructor(room, pl, pvp) {
    this.room = room; this.W = room.W; this.H = room.H; this.pvp = pvp; this.t = 0; this.en = []; this.pr = []; this.ar = []; this.bm = []; this.it = []; this.fx = []; this.goal = 0; this.need = 0; this.fog = 9999; this.slow = 0; this.ring = null; this.gx = this.gy = 0; this.lag = 0;
    this.pl = pl.map(p => ({ ...p, x: room.W / 2, y: room.H / 2, tx: null, hp: p.mhp, sh: 0, alive: 1, face: 0, mv: 0, inv: 0, dt: 0, fz: 0, rev: 0, mk: 0, dc: p.dash, s: { dash: p.dash }, sk: p.sk.map(s => ({ ...s, t: 0 })) })); this.eid = new Map(); this.pid = new Map();
  }
  find(id) { return this.eid.get(id) || this.pl.find(p => p.id === id); }
  apply(m) {
    this.t += (m.T - this.t) * (Math.abs(m.T - this.t) > .5 ? 1 : .2);
    for (const o of m.o) switch (o[0]) {
      case 'e': { const e = { id: o[1], ai: o[2], el: o[3], ten: o[4], look: o[5], r: o[6], team: o[7], boss: o[8], x: o[9], y: o[10], wpn: o[11], hp: 1, mhp: 1, alive: 1, face: 0, mk: 0 }; this.eid.set(e.id, e); this.en.push(e); break; }
      case 'p': { const p = { id: o[1], x: o[2], y: o[3], vx: o[4], vy: o[5], r: o[6], el: o[7], life: o[8], team: o[9], vis: o[10], cv: o[11] }; this.pid.set(p.id, p); this.pr.push(p); break; }
      case 'k': { const p = this.pid.get(o[1]); if (p) { p.life = 0; this.pid.delete(o[1]); } break; }
      case 'a': this.ar.push({ id: o[1], x: o[2], y: o[3], r: o[4], el: o[5], d: o[6], d0: o[6], dur: o[7], team: o[8], vis: o[9], fo: o[10] ? this.find(o[10]) : null, ins: !o[7] }); break;
      case 'b': this.bm.push({ id: o[1], x: o[2], y: o[3], a: o[4], len: o[5], w: o[6], el: o[7], d: o[8], d0: o[8], dur: o[9], rot: o[10], team: o[11], fo: o[12] ? this.find(o[12]) : null }); break;
      case 'l': { const e = this.eid.get(o[1]); if (e) e.el = o[2]; break; } case 'x': this.bm = this.bm.filter(b => b.team !== 0); this.ar = this.ar.filter(a => a.team !== 0); break; case 'f': this.fx.push(o); break;
    }
    for (const q of m.p) { const p = this.pl.find(x => x.id === q[0]); if (!p) continue; if (p.tx === null) { p.x = q[1]; p.y = q[2]; } p.tx = q[1]; p.ty = q[2]; p.hp = q[3]; p.sh = q[4]; p.alive = q[5] & 1; p.mv = q[5] & 2; p.inv = q[5] & 4 ? 1 : 0; p.dt = q[5] & 8 ? 1 : 0; p.fz = q[5] & 16 ? 1 : 0; p.sf = q[6]; p.aim = q[7]; p.dc = q[8]; p.rev = q[9]; p.mk = q[10]; p.sk.forEach((s, i) => { s.t = q[11 + i] || 0; }); }
    const live = new Set(); for (const q of m.e) { live.add(q[0]); const e = this.eid.get(q[0]); if (!e) continue; if (Math.hypot(q[1] - e.x, q[2] - e.y) > 160) { e.x = q[1]; e.y = q[2]; } e.tx = q[1]; e.ty = q[2]; e.hp = q[3]; e.under = q[4] & 1; e.fz = q[4] & 2 ? 1 : 0; e.shell = q[4] & 4 ? 1 : 0; e.fly = q[4] & 8 ? 1 : 0; e.face = q[5]; e.mk = q[6]; }
    if (this.en.some(e => !live.has(e.id))) { this.en = this.en.filter(e => live.has(e.id) || (this.eid.delete(e.id), false)); }
    for (const c of m.c) { const p = this.pid.get(c[0]); if (p) { p.x += (c[1] - p.x) * .7; p.y += (c[2] - p.y) * .7; p.vx = c[3]; p.vy = c[4]; } }
    this.it = m.i.map(i => ({ id: i[0], k: i[1], x: i[2], y: i[3] })); [this.goal, this.need, this.fog] = m.g; this.ring = m.g[3] ? { x: m.g[3][0], y: m.g[3][1] } : null; this.slow = m.g[4]; this.gx = m.g[5]; this.gy = m.g[6];
  }
  step(dt, meId, i) {
    this.t += dt; const ed = dt * (this.slow ? .35 : 1);
    for (const p of this.pl) if (p.tx !== null) {
      if (p.id === meId && p.alive) { const l = Math.hypot(i.mx, i.my); if (l > .1 && !p.fz) { p.x += i.mx * p.spd * dt; p.y += i.my * p.spd * dt; p.face = Math.atan2(i.my, i.mx); p.mv = 1; } else { p.mv = 0; p.face = p.sf; } const d = Math.hypot(p.tx - p.x, p.ty - p.y), k = p.dt || d > 90 ? 16 : l > .1 ? 3.2 : 9; p.x += (p.tx - p.x) * Math.min(1, dt * k); p.y += (p.ty - p.y) * Math.min(1, dt * k); this.keep(p); }
      else { p.face = p.sf; const k = Math.min(1, dt * 13); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; } for (const s of p.sk) if (s.t > 0) s.t -= dt;
    }
    for (const e of this.en) if (e.tx !== undefined) { const k = Math.min(1, dt * 12); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; }
    for (const p of this.pr) { const d = p.team === 0 ? ed : dt; p.x += p.vx * d; p.y += p.vy * d; p.life -= d; if (p.life < -.6) p.dead = 1; } this.pr = this.pr.filter(p => { if (p.life <= 0 && (p.dead || !this.pid.has(p.id))) { this.pid.delete(p.id); return false; } return true; });
    for (const a of this.ar) { const d = a.team === 0 ? ed : dt; if (a.fo) { a.x = a.fo.x; a.y = a.fo.y; } if (a.d > 0) a.d -= d; else if (a.dur > 0) a.dur -= d; } this.ar = this.ar.filter(a => a.d > 0 || a.dur > 0);
    for (const b of this.bm) { const d = b.team === 0 ? ed : dt; if (b.fo) { b.x = b.fo.x; b.y = b.fo.y; } if (b.d > 0) b.d -= d; else { b.a += b.rot * d; b.dur -= d; } } this.bm = this.bm.filter(b => b.dur > 0);
  }
  keep(e) {
    const W = this.W, H = this.H, r = 15; if (this.room.tron) { const a = W / 2 - r, b = H / 2 - r, dx = (e.x - W / 2) / a, dy = (e.y - H / 2) / b, d = Math.hypot(dx, dy); if (d > 1) { e.x = W / 2 + dx / d * a; e.y = H / 2 + dy / d * b; } } else { e.x = clamp(e.x, r, W - r); e.y = clamp(e.y, r, H - r); }
    for (const o of this.room.obs) { const d = Math.hypot(e.x - o.x, e.y - o.y) || 1, m = o.r + r; if (d < m) { e.x = o.x + (e.x - o.x) / d * m; e.y = o.y + (e.y - o.y) / d * m; } }
  }
}
export { statsOf, skillCd };
