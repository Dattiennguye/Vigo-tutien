// Mô phỏng chiến đấu. Chạy y hệt nhau ở trình duyệt (chơi đơn) và máy chủ (chơi mạng).
import { RNG, clamp } from './rng.js';
import * as D from './data.js';
import { statsOf, skillCd, baseStats, genEnemy, powHp } from './gen.js';

const TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const som = (lv, a) => a + (1 - a) * Math.min(1, lv / 4), muon = (lv, k) => Math.pow(k, Math.max(0, lv - 8));
export const eHp = lv => 28 * Math.pow(1.315, lv) * som(lv, .78) * muon(lv, 1.03), eAtk = lv => 9 * Math.pow(1.245, lv) * som(lv, .66) * muon(lv, 1.045);
const BLADE = ['kiem', 'tram', 'thiem', 'hoi'], FIELD = ['tran', 'phu', 'uyen', 'vu'];

export class Sim {
  constructor({ room, builds, pvp = false, mods = {} }) {
    this.room = room; this.pvp = pvp; this.md = mods; this.r = new RNG(room.seed); this.lv = room.lv;
    this.W = room.W; this.H = room.H; this.t = 0; this.nid = 1; this.out = []; this.q = [];
    this.pl = []; this.en = []; this.pr = []; this.ar = []; this.bm = []; this.it = [];
    this.done = false; this.win = false; this.bonus = true; this.kills = 0; this.gold = 0; this.tinh = 0; this.slow = 0;
    this.gx = 0; this.gy = 0; this.hzT = 3; this.fog = Math.hypot(this.W, this.H) / 2; this.goal = 0; this.need = 0; this.wave = 0; this.spT = 1; this.endT = 0; this.msg = '';
    this.np = Math.max(1, builds.length);
    this.sky = { id: 0, team: 0, atk: eAtk(this.lv) * 1.5 * Math.pow(.984, this.lv), el: room.kiep?.el ?? 5, x: this.W / 2, y: this.H / 2, sky: 1 };
    builds.forEach((b, i) => this.addPlayer(b, i));
    this.setup();
  }
  mut(m) { return this.room.mut.includes(m); }
  later(t, fn) { this.q.push([this.t + t, fn]); }
  fx(...a) { if (this.out.length < 400) this.out.push(['f', ...a.map(v => typeof v === 'number' ? Math.round(v * 100) / 100 : v)]); }

  // ---------- Khởi tạo ----------
  addPlayer(b, i) {
    const s = statsOf(b), n = this.np, a = i / n * TAU, rad = this.pvp ? Math.min(this.W, this.H) * .36 : n > 1 ? 50 : 0;
    if (this.mut('chieu')) s.cd *= .66; if (this.mut('thanphap')) s.dashCd *= .25;
    const p = {
      k: 'p', id: this.nid++, pid: b.pid ?? i, ten: b.ten, look: b.look, wpn: b.wpn, el: b.el, x: this.W / 2 + Math.cos(a) * rad, y: this.H / 2 + Math.sin(a) * rad + (this.pvp ? 0 : 60),
      vx: 0, vy: 0, r: 15, team: this.pvp ? i + 1 : 1, s, atk: s.atk, mhp: s.hp, hp: Math.round(s.hp * (b.hpPct ?? 1)), sh: s.hp * (s.shield + (b.hokiep || 0)), shMax: s.hp,
      sk: b.skills.map(k => ({ ...k, t: 0, cd: skillCd(k, s) })), bt: 0, dt: 0, dc: s.dash, dr: 0, inv: 0, st: new Array(10).fill(0), fz: 0, vul: 0, face: 0, mv: 0, dn: 0, rev: 0, alive: 1,
      rel: (b.relics || []).map(x => ({ tg: x.t, e: x.e, el: x.el, q: x.q, n: 0, next: 0, at: -1 })), kc: 0, lastDash: -9, bSpd: 0, bAtk: 0, revive: s.revive, dmg: 0, acc: 0, i: { mx: 0, my: 0, s: 0 }
    };
    if (s.solo && p.sk.length === 1) p.solo = 1 + s.solo; else p.solo = 1;
    this.pl.push(p);
  }
  setup() {
    const o = this.room.obj, C = { x: this.W / 2, y: this.H / 2 };
    if (o === 'diet') this.need = this.room.waves;
    if (o === 'sinhton') this.need = 28 + Math.min(12, this.lv * .6);
    if (o === 'hotran') { this.need = 26; this.tot = this.addEnemy({ ai: 'tru', el: 9, ten: 'Linh Trụ', look: {} }, C.x, C.y, { team: 1, hp: eAtk(this.lv) * 210 * (1 + .4 * (this.np - 1)), r: 30 }); }
    if (o === 'hai') { this.need = 8; for (let i = 0; i < 8; i++) { const p = this.spot(120); this.it.push({ id: this.nid++, k: 'duoc', x: p.x, y: p.y, r: 16, t: 999 }); } }
    if (o === 'pha') { this.need = 4; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + this.r.f(0, 1); const e = this.addEnemy({ ai: 'nhan', el: this.r.int(0, 9), ten: 'Trận Nhãn', look: {} }, C.x + Math.cos(a) * this.W * .33, C.y + Math.sin(a) * this.H * .33, { hp: eHp(this.lv) * 4.2 * this.hpk(), r: 26 }); e.node = 1; } }
    if (o === 'duoi') { this.need = 32; const p = this.spot(300); this.thief = this.addEnemy({ ...genEnemy(this.r, 'vong'), ai: 'trom', ten: 'Đạo Bảo Thú' }, p.x, p.y, { hp: eHp(this.lv) * 9 * this.hpk(), r: 19 }); }
    if (o === 'dan') { this.need = 16; this.ring = { x: C.x, y: C.y, tx: C.x, ty: C.y }; }
    if (o === 'boss') this.spawnBoss(this.room.boss, C.x, C.y - 260);
    if (o === 'guong') this.room.duel.forEach((b, i) => this.spawnMirror(b, C.x + (i - (this.room.duel.length - 1) / 2) * 130, C.y - 240));
    if (o === 'kiep') { this.need = this.room.kiep.w.length; this.spT = 2.2; }
    if (o === 'pvp') this.spT = 1e9;
  }
  hpk() { return (1 + .75 * (this.np - 1)) * (this.md.ehp || 1); }
  inside(x, y, pad) {
    if (this.room.tron) { const a = this.W / 2 - pad, b = this.H / 2 - pad, dx = (x - this.W / 2) / a, dy = (y - this.H / 2) / b; return dx * dx + dy * dy <= 1; }
    return x > pad && y > pad && x < this.W - pad && y < this.H - pad;
  }
  keep(e) {
    if (this.room.tron) {
      const a = this.W / 2 - e.r, b = this.H / 2 - e.r, dx = (e.x - this.W / 2) / a, dy = (e.y - this.H / 2) / b, d = Math.hypot(dx, dy);
      if (d > 1) { e.x = this.W / 2 + dx / d * a; e.y = this.H / 2 + dy / d * b; }
    } else { e.x = clamp(e.x, e.r, this.W - e.r); e.y = clamp(e.y, e.r, this.H - e.r); }
    if (e.fly) return;
    for (const o of this.room.obs) { const d = Math.hypot(e.x - o.x, e.y - o.y), m = o.r + e.r; if (d < m) { const k = d || 1; e.x = o.x + (e.x - o.x) / k * m; e.y = o.y + (e.y - o.y) / k * m; } }
  }
  spot(far = 0, pad = 70) {
    for (let i = 0; i < 40; i++) {
      const x = this.r.f(pad, this.W - pad), y = this.r.f(pad, this.H - pad);
      if (!this.inside(x, y, pad)) continue;
      if (this.room.obs.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 24)) continue;
      if (i < 30 && this.pl.some(p => p.alive && Math.hypot(p.x - x, p.y - y) < far)) continue;
      return { x, y };
    }
    return { x: this.W / 2, y: this.H * .3 };
  }
  addEnemy(def, x, y, o = {}) {
    const a = D.AI[def.ai] || { hp: 1, spd: 90, r: 18, d: 1 }; let k = 1, hk = 1;
    if (!def.boss && !o.hp) { if (this.mut('to')) { k = 1.35; hk = 1.9; } if (this.mut('nho')) { k = .75; hk = .5; } }
    const e = {
      k: 'e', id: this.nid++, ai: def.ai, el: def.el, ten: def.ten, look: def.look, x, y, vx: 0, vy: 0, r: (o.r || a.r) * k, team: 0, spd: a.spd * (this.mut('nhanh') ? 1.25 : 1) * this.r.f(.92, 1.08),
      atk: eAtk(this.lv) * a.d * (this.mut('to') ? 1.15 : 1), st: new Array(10).fill(0), fz: 0, vul: 0, arm: this.mut('giap') ? 45 : 0, t: this.r.f(.6, 1.8), s2: 0, m: 0, face: 0, inv: 0, alive: 1, dot: 0,
      back: this.mut('songlai') && !def.boss ? 1 : 0, ...o
    };
    e.mhp = e.hp = Math.round(o.hp || eHp(this.lv) * a.hp * hk * this.hpk());
    this.en.push(e);
    this.out.push(['e', e.id, e.ai, e.el, e.ten, e.look, Math.round(e.r), e.team, def.boss ? 1 : 0, Math.round(x), Math.round(y), e.wpn || '']);
    return e;
  }
  spawnBoss(b, x, y) {
    const e = this.addEnemy(b, x, y, { hp: eHp(this.lv) * 25 * this.hpk() * (this.room.bossK || 1), r: 40, boss: 1, pats: b.pats, el2: b.el2, aff: b.aff });
    e.atk = eAtk(this.lv) * 1.25; e.spd = 72 * (b.aff === 'Thần Tốc' ? 1.5 : 1); e.arm = b.aff === 'Hộ Giáp' ? 45 : 0; e.back = b.aff === 'Tái Sinh' ? 1 : 0; e.t = 1.6;
    return e;
  }
  spawnMirror(b, x, y) {
    const s = statsOf({ ...b, lv: this.lv });
    const e = this.addEnemy({ ai: 'guong', el: b.el, ten: b.ten, look: b.look, boss: 1 }, x, y, { hp: eHp(this.lv) * (b.hpK || 15) * this.hpk(), r: 16, boss: 1, wpn: b.wpn, human: 1 });
    e.sk = b.skills.map(k => ({ ...k, t: this.r.f(1, 3), cd: skillCd(k) * 1.5 })); e.atk = eAtk(this.lv) * .95; e.spd = Math.min(s.spd * .85, 215); e.s = { ...baseStats(), area: 1 };
    return e;
  }
  spawnWave(n) {
    n = Math.round(n * (1 + .28 * (this.np - 1)) * (this.mut('nho') ? 1.8 : 1) * (this.mut('to') ? .6 : 1));
    const cnt = {}; for (let i = 0; i < n; i++) if (this.en.length < 46) {
      const p = this.spot(230), d0 = this.r.pick(this.room.foes), many = ['chua', 'goi'].includes(d0.ai) && this.en.filter(e => e.ai === d0.ai).length + (cnt[d0.ai] || 0) >= 2, d = many ? { ...d0, ai: 'lao' } : d0; cnt[d.ai] = (cnt[d.ai] || 0) + 1;
      this.ar.push(this.area(this.sky, p.x, p.y, 24, null, { delay: .7, vis: 'cong', el: d.el }));
      this.later(.7, () => this.addEnemy(d, p.x, p.y));
    }
  }

  // ---------- Đòn đánh ----------
  shoot(o, x, y, a, spd, h, u = {}) {
    if (this.pr.length > 420) return;
    if (o.team === 0 && this.mut('dancham')) { spd *= .55; }
    const sp = spd * (o.k === 'p' ? o.s.pspd : 1);
    const p = { id: this.nid++, o, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: u.r || 8, life: u.life || 1.4, team: o.team, el: h.el, h, pierce: u.pierce || 0, bounce: u.bounce || 0, hom: u.hom || 0, boom: u.boom || 0, orb: u.orb || null, vis: u.vis || 'dan', hits: new Map(), t: 0, sp, ghost: u.ghost || 0 };
    this.pr.push(p);
    this.out.push(['p', p.id, Math.round(x), Math.round(y), Math.round(p.vx), Math.round(p.vy), p.r, p.el, +p.life.toFixed(2), p.team, p.vis, p.hom || p.boom || p.orb || p.bounce ? 1 : 0]);
    return p;
  }
  area(o, x, y, r, h, { delay = 0, dur = 0, tick = .5, pull = 0, fo = null, vis = '', el = null, end = null } = {}) {
    const a = { id: this.nid++, o, x, y, r, h, d: delay, d0: delay, dur, dur0: dur, tick, tt: 0, pull, fo, vis, team: o.team, el: el ?? h?.el ?? 0, end };
    this.out.push(['a', a.id, Math.round(x), Math.round(y), Math.round(r), a.el, delay, dur, a.team, vis, fo ? fo.id : 0]);
    return a;
  }
  addArea(...z) { const a = this.area(...z); this.ar.push(a); return a; }
  beam(o, x, y, a, len, w, h, { delay = 0, dur = .18, rot = 0, fo = null, tick = .3 } = {}) {
    const b = { id: this.nid++, o, x, y, a, len, w, h, d: delay, d0: delay, dur, dur0: dur, rot, fo, team: o.team, el: h.el, hits: new Map(), tick };
    this.bm.push(b); this.out.push(['b', b.id, Math.round(x), Math.round(y), +a.toFixed(3), Math.round(len), Math.round(w), h.el, delay, dur, rot, b.team, fo ? fo.id : 0]);
  }
  foesOf(team) { // mọi mục tiêu thù địch
    const l = []; for (const e of this.en) if (e.alive && e.team !== team && !e.under) l.push(e);
    for (const p of this.pl) if (p.alive && p.team !== team) l.push(p); return l;
  }
  nearest(x, y, team, max = 1e9, skip = null) {
    let b = null, bd = max; const f = e => { if (!e.alive || e.team === team || e.under || skip?.has(e.id)) return; const d = Math.hypot(e.x - x, e.y - y) - e.r; if (d < bd) { bd = d; b = e; } };
    this.en.forEach(f); this.pl.forEach(f); return b;
  }
  hit(h, t, k = 1, kbA = null) {
    if (!t.alive || !h) return 0; const o = h.o, S = o.s, pl = o.k === 'p';
    if (t.k === 'p' && t.inv > 0) { if (pl) return 0; if (t.dt > 0 && !h.dot) this.perfect(t); return 0; }
    if (t.shell > 0) { this.fx('t', t.x, t.y - t.r, 'Miễn nhiễm', '#dfe8ff'); return 0; }
    let d = o.atk * h.d * k, crit = false;
    if (pl || o.own) {
      const s = S || o.own.s, me = o.own || o, hp = me.hp / me.mhp, dd = dist(me, t);
      if (o.own === undefined) d *= me.solo;
      if (me.bAtk > 0) d *= 1.3; d *= 1 + Math.min(.4, me.kc * s.snow);
      if (hp < .4) d *= 1 + s.low; if (hp > .8) d *= 1 + s.full; if (dd < 130) d *= 1 + s.near; else if (dd > 280) d *= 1 + s.far;
      if (h.tag === 'blade') d *= 1 + s.blade; if (h.tag === 'field') d *= 1 + s.field; if (h.tag === 'basic') d *= s.basic;
      if (h.dich && this.t - me.lastDash < 1.5) d *= 1.7; if (h.can) d *= 2 - hp; if (h.tich) d *= 1 + Math.min(.6, me.kc * .02);
      const th = t.hp / t.mhp; if (h.exec && th < .3) d *= 1.9; if (s.exec && th < .35) d *= 1 + s.exec; if (t.boss) d *= 1 + s.boss;
      crit = this.r.chance(s.crit + (h.bao ? .3 : 0)); if (crit) { d *= s.cdmg; if (!h.dot) this.trig(me, 'bao'); }
    }
    let adv = 1; const kh = D.KHAC; if (t.el !== undefined && h.el !== undefined) { const a = kh[h.el].includes(t.el), b = kh[t.el].includes(h.el); const nv = this.md.nghich; if (nv ? b : a) adv = 1.3; else if (nv ? a : b) adv = .82; }
    d *= adv;
    if (o.st) { if (o.st[4] > 0) d *= .8; if (o.st[9] > 0) d *= .75; }
    if (t.st[0] > 0) d *= 1.12; if (t.st[7] > 0) d *= 1.08; if (t.st[8] > 0) d *= 1.18; if (t.vul > 0) d *= 1.3;
    if (this.mut('gion')) d *= 1.5;
    const arm = t.k === 'p' ? t.s.arm : (t.arm || 0); d *= 100 / (100 + arm);
    if (this.pvp && t.k === 'p') d *= .3; else if (t.k === 'p') d = Math.min(d, t.mhp * .42);
    this.hurt(t, d, o, crit, adv > 1);
    if (pl || o.own) { const me = o.own || o; const lc = (h.leech || 0) + me.s.leech; if (lc) this.heal(me, Math.min(d * lc, me.mhp * .03), true); me.dmg += d; }
    if (h.o.aff === 'Hấp Huyết') h.o.hp = Math.min(h.o.mhp, h.o.hp + h.o.mhp * .012);
    if (!h.dot && h.tag !== 'basic' || h.tag === 'basic' && this.r.chance(.3)) this.mark(o, t, h.el, d);
    if (kbA !== null && t.r < 34 && !t.node && t.ai !== 'tru') { const kb = (h.kb || 0) * 90 + 6 + (h.el === 7 ? 12 : 0); t.x += Math.cos(kbA) * kb; t.y += Math.sin(kbA) * kb; this.keep(t); }
    if (t.k === 'p' && t.alive) {
      t.inv = Math.max(t.inv, h.dot ? 0 : this.pvp ? .06 : .42);
      if (!h.dot) { this.trig(t, 'dau'); if (t.s.thorn) this.addArea(t, t.x, t.y, 110 * t.s.area, { o: t, el: t.el, d: t.s.thorn }, { vis: 'no' }); this.fx('s', 'dau', t.id); }
    }
    return d;
  }
  hurt(t, d, src, crit, adv) {
    d = Math.max(1, d);
    if (t.sh > 0) { const a = Math.min(t.sh, d); t.sh -= a; d -= a; if (d <= 0) { this.fx('t', t.x, t.y - t.r, 'Chặn', '#bfe6ff'); return; } }
    t.hp -= d; this.fx('d', t.x, t.y - t.r, Math.round(d), t.k === 'p' ? 2 : crit ? 1 : adv ? 3 : 0);
    if (t.k === 'p' && t.hp < t.mhp * .35) this.trig(t, 'nguy');
    if (t.aff === 'Phản Phệ' && this.r.chance(.1) && src.alive) this.shoot(t, t.x, t.y, ang(t, src), 260, { o: t, el: t.el2, d: .7 }, { r: 8, life: 2 });
    if (t.hp <= 0) this.die(t, src);
  }
  heal(p, v, quiet) { if (!p.alive || p.hp >= p.mhp) return; p.hp = Math.min(p.mhp, p.hp + v); if (!quiet) this.fx('t', p.x, p.y - 26, '+' + Math.round(v), '#7dffa0'); }
  mark(o, t, el, d) {
    if (t.ai === 'tru' || o.sky) return; const me = o.own || o, S = me.s, dur = 3 * (S?.dur || 1);
    if (!(t.rcd > this.t)) for (let a = 0; a < 10; a++) if (a !== el && t.st[a] > 0) {
      const R = D.CONG_HUONG[Math.min(a, el) + '-' + Math.max(a, el)]; if (!R) continue;
      t.st[a] = 0; t.rcd = this.t + .8; const k = S?.react || 1; this.fx('t', t.x, t.y - t.r - 16, R[0] + '!', D.EL[el].mau);
      if (me.k === 'p') this.trig(me, 'huong');
      const H = z => ({ o: me, el, d: z * k, dot: 1 });
      if (R[1] === 'boom') this.addArea(me, t.x, t.y, 95, H(1.5), { vis: 'no' });
      if (R[1] === 'spread') { this.addArea(me, t.x, t.y, 130, H(.8), { vis: 'no' }); for (const e of this.foesOf(me.team)) if (dist(e, t) < 130) e.st[a] = 3; }
      if (R[1] === 'dot') this.addArea(me, t.x, t.y, 60, H(.45), { dur: 2.4, fo: t, vis: 'vung' });
      if (R[1] === 'chain') { let c = t; const seen = new Set([t.id]); for (let i = 0; i < 4; i++) { const n = this.nearest(c.x, c.y, me.team, 210, seen); if (!n) break; seen.add(n.id); this.fx('z', c.x, c.y, n.x, n.y, el); this.later(.05, () => this.hit(H(1.1), n)); c = n; } }
      if (R[1] === 'freeze') t.fz = Math.max(t.fz, (t.boss || t.k === 'p' ? .5 : 1.5) * Math.min(k, 1.6));
      if (R[1] === 'crit') this.later(.05, () => this.hit(H(2.2), t));
      if (R[1] === 'pct') { const v = t.mhp * (t.boss || t.k === 'p' ? .02 : .12) * k; this.later(.05, () => t.alive && this.hurt(t, v, me, true)); }
      if (R[1] === 'strike') for (let i = 0; i < 3; i++) this.addArea(me, t.x + this.r.f(-50, 50), t.y + this.r.f(-50, 50), 48, H(1), { delay: .2 + i * .14, vis: 'set' });
      if (R[1] === 'heal' && me.k === 'p') this.heal(me, me.mhp * .035 * k);
      if (R[1] === 'vuln') t.vul = 4;
      return;
    }
    if (t.k === 'p' && !this.pvp && !o.boss && !this.r.chance(.35)) return;
    t.st[el] = t.boss ? dur * .7 : dur;
    if ((el === 1 || el === 3) && o.atk) { t.dotA = o.atk * .09 * (S?.dur || 1); t.dotO = me; }
  }
  die(t, src) {
    if (t.k === 'p') {
      if (t.revive > 0) { t.revive--; t.hp = t.mhp * .45; t.inv = 1.8; this.fx('t', t.x, t.y - 30, 'Niết Bàn!', '#ffcf6b'); this.addArea(t, t.x, t.y, 160, { o: t, el: 3, d: 3 }, { vis: 'no' }); return; }
      t.alive = 0; t.hp = 0; t.dn = 1; t.rev = 0; this.fx('s', 'nga', t.id); this.fx('n', t.x, t.y, 60, t.el);
      if (src?.k === 'p') src.kc++; return;
    }
    if (t.back) { t.back = 0; t.hp = t.mhp * (t.boss ? .3 : .5); t.shell = .9; this.fx('t', t.x, t.y - t.r, 'Tái Sinh', '#ff9ecb'); return; }
    t.alive = 0; this.fx('n', t.x, t.y, t.r * 1.8, t.el); this.fx('s', t.boss ? 'trum' : 'chet');
    if (t.team !== 0) return;
    this.kills++; const me = src?.own || src;
    for (const p of this.pl) if (p.alive && (p === me || dist(p, t) < 420)) { p.kc++; if (p.s.killHeal && p === me) this.heal(p, p.mhp * p.s.killHeal, true); if (p === me) this.trig(p, 'giet'); }
    if (this.mut('nochet') && !t.boss || t.aff === 'Tự Bạo') this.addArea(this.sky, t.x, t.y, t.boss ? 190 : 72, { o: this.sky, el: t.el, d: t.boss ? 1.1 : .6 }, { delay: .7 });
    if (t.ai === 'tach' && !t.small) for (let i = 0; i < 2; i++) this.addEnemy({ ...t, boss: 0 }, t.x + (i ? 16 : -16), t.y, { hp: t.mhp * .35, r: t.r * .66, small: 1 });
    if (this.r.chance(this.mut('giau') ? .75 : .3) || t.boss || t === this.thief) for (let i = 0; i < (t.boss ? 8 : t === this.thief ? 10 : 1); i++) this.it.push({ id: this.nid++, k: 'lt', x: t.x + this.r.f(-30, 30), y: t.y + this.r.f(-30, 30), r: 9, t: 14 });
    if (this.r.chance(t.boss ? 1 : .045)) this.it.push({ id: this.nid++, k: 'hp', x: t.x, y: t.y, r: 12, t: 12 });
  }
  perfect(p) { if (!(p.pfT > this.t)) { p.pfT = this.t + .8; if (p.s.perfect) { const c = p.sk.filter(x => x.t > 0).sort((a, b) => b.t - a.t)[0]; if (c) { c.t = 0; this.fx('t', p.x, p.y - 34, 'Kiếm tâm!', '#fff'); } } if (p.s.timeSlow) this.slow = Math.max(this.slow, 1.1); } }

  // ---------- Pháp bảo ----------
  trig(p, k) {
    if (p.k !== 'p' || !p.alive) return;
    for (const x of p.rel) if (x.tg === k && x.at !== this.t) {
      const T = D.TRIG[k];
      if (T.n) { if (++x.n < T.n) continue; x.n = 0; } else { if (x.next > this.t) continue; x.next = this.t + T.icd; }
      x.at = this.t; this.relFx(p, x);
    }
  }
  relFx(p, x) {
    const k = 1 + x.q * .35, H = d => ({ o: p, el: x.el, d: d * k, dot: 0 }); this.fx('t', p.x, p.y - 40, D.RELFX[x.e].w, D.GRADE[x.q].mau);
    if (x.e === 'no') this.addArea(p, p.x, p.y, 150 * p.s.area, H(1.5), { vis: 'no' });
    if (x.e === 'hoi') this.heal(p, p.mhp * .07 * k); if (x.e === 'khien') p.sh = Math.min(p.mhp, p.sh + p.mhp * .14 * k);
    if (x.e === 'kiem') for (let i = 0; i < 6; i++) this.shoot(p, p.x, p.y, i / 6 * TAU, 330, H(.55), { hom: 5, life: 2, vis: 'kiem' });
    if (x.e === 'toc') p.bSpd = 3; if (x.e === 'nap') p.sk.forEach(s => s.t = Math.max(0, s.t - 2 * k)); if (x.e === 'cuong') p.bAtk = 4 * k;
    if (x.e === 'bang') for (const e of this.foesOf(p.team)) if (dist(e, p) < 190) { e.fz = Math.max(e.fz, e.boss || e.k === 'p' ? .4 : 1.1 * k); this.fx('n', e.x, e.y, 24, 6); }
    if (x.e === 'set') { const l = this.r.some(this.foesOf(p.team).filter(e => dist(e, p) < 420), 3); for (const e of l) this.addArea(p, e.x, e.y, 58, H(1.4), { delay: .25, vis: 'set' }); }
    if (x.e === 'hon') this.minion(p, x.el, k * .8, 9);
  }
  minion(p, el, k, life) {
    if (this.en.filter(e => e.own === p).length >= 5) return;
    const a = this.r.f(0, TAU), e = this.addEnemy({ ai: 'linh', el, ten: 'Linh thể', look: { b: 'giot', mat: 2, c: D.EL[el].mau, sung: 1, duoi: 1, tai: 1 } }, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40, { hp: p.mhp * .5, r: 12, team: p.team, own: p, life });
    e.atk = p.atk * .5 * k * (1 + p.s.minion); e.s = p.s; e.fly = 1; e.spd = 190;
  }

  // ---------- Thi triển công pháp ----------
  cast(o, sk, pw = 1) {
    const f = D.FORMS[sk.f], m = {}; for (const x of sk.m) m[x] = 1;
    const S = o.s, T = o.team, mob = o.k !== 'p', tg = this.nearest(o.x, o.y, T, 520), a = tg ? ang(o, tg) : o.face, A = S.area * (m.lon ? 1.4 : 1);
    let n = (m.da ? 2 : 0) + S.proj; const sl = mob ? .7 : 1;
    const h = { o, el: sk.el, d: f.d * (1 + .22 * sk.q) * (1 + .18 * (sk.lv || 0)) * pw, leech: m.hut ? .06 : 0, exec: m.tramsat, bao: m.bao, dich: m.dich, can: m.can, tich: m.tich, kb: m.day ? 1 : 0, no: m.no, luu: m.luu, split: m.tach, xa: m.xuyen, tag: BLADE.includes(sk.f) ? 'blade' : FIELD.includes(sk.f) ? 'field' : '' };
    const u = { pierce: m.xuyen ? 3 : 0, bounce: m.nay ? 2 : 0 }, tx = tg ? tg.x : o.x + Math.cos(a) * 200, ty = tg ? tg.y : o.y + Math.sin(a) * 200, warn = mob ? .75 : 0;
    this.fx('c', o.x, o.y, sk.el); if (!mob) this.fx('s', 'phep', sk.el);
    switch (sk.f) {
      case 'kiem': { const c = 5 + n; for (let i = 0; i < c; i++) this.shoot(o, o.x, o.y, a + (i - (c - 1) / 2) * .13, 480 * sl, h, { ...u, r: 8 * Math.sqrt(A), life: 1.1, vis: 'kiem' }); break; }
      case 'luan': { const c = 3 + n; for (let i = 0; i < c; i++) this.shoot(o, o.x, o.y, 0, 0, { ...h, no: 0 }, { r: 13 * Math.sqrt(A), life: 6, pierce: 999, orb: { a: i / c * TAU, r: 78 * A, w: 3.4 * sl }, vis: 'kiem' }); break; }
      case 'quang': { const c = 1 + n; for (let i = 0; i < c; i++) this.beam(o, o.x, o.y, a + (i - (c - 1) / 2) * .22, 620, 26 * A, h, { delay: mob ? .8 : .06, dur: .22 }); break; }
      case 'hoan': { this.addArea(o, o.x, o.y, 135 * A, h, { delay: warn, vis: 'no' }); if (n) for (let i = 1; i <= n; i++) this.addArea(o, o.x, o.y, (135 + 45 * i) * A, { ...h, d: h.d * .5 }, { delay: warn + i * .22, vis: 'no' }); break; }
      case 'vu': { const c = 7 + n * 2; for (let i = 0; i < c; i++) this.addArea(o, tx + this.r.f(-120, 120) * A, ty + this.r.f(-120, 120) * A, 50 * A, h, { delay: .25 + i * .1 + warn, vis: 'set' }); break; }
      case 'tran': { const c = 1 + n; for (let i = 0; i < c; i++) this.addArea(o, tx + (i ? this.r.f(-110, 110) : 0), ty + (i ? this.r.f(-110, 110) : 0), 92 * A, h, { delay: warn, dur: 4.5, tick: .42, vis: 'tran' }); break; }
      case 'thiem': { const L = mob ? 200 : Math.min(230, tg ? dist(o, tg) + 60 : 190), c = 1 + n; const go = i => { if (!o.alive) return; const t2 = this.nearest(o.x, o.y, T, 420), b = i && t2 ? ang(o, t2) : a; this.beam(o, o.x, o.y, b, L, 34 * A, h, { delay: 0, dur: .14 }); o.x += Math.cos(b) * L; o.y += Math.sin(b) * L; this.keep(o); if (!mob) o.inv = Math.max(o.inv, .3); }; if (mob) { this.beam(o, o.x, o.y, a, L, 34, { ...h, d: 0 }, { delay: .5, dur: .05 }); this.later(.5, () => go(0)); } else for (let i = 0; i < c; i++) i ? this.later(i * .16, () => go(i)) : go(0); break; }
      case 'hoi': { const c = 2 + n; for (let i = 0; i < c; i++) this.shoot(o, o.x, o.y, a + (i - (c - 1) / 2) * .4, 430 * sl, h, { r: 16 * Math.sqrt(A), life: 1.7, pierce: 999, boom: 1, vis: 'dao', bounce: 0 }); break; }
      case 'diep': { const c = 6 + n; for (let i = 0; i < c; i++) this.shoot(o, o.x, o.y, a + (i - c / 2) * .5, 300 * sl, h, { ...u, r: 8, life: mob ? 2 : 2.6, hom: mob ? 1.6 : 5, vis: 'diep' }); break; }
      case 'linh': if (mob) { for (let i = 0; i < 2; i++) { const p = this.spot(150); this.addEnemy(this.room.foes[0] || genEnemy(this.r), p.x, p.y); } } else for (let i = 0; i < 1 + Math.min(2, n) + (S.minion ? 1 : 0); i++) this.minion(o, sk.el, (1 + .22 * sk.q) * (1 + .18 * (sk.lv || 0)) * pw, 12); break;
      case 'tram': { const go = d => this.arc(o, d, 125 * A, 1.25, h); mob ? (this.addArea(o, o.x + Math.cos(a) * 60, o.y + Math.sin(a) * 60, 78, h, { delay: .55, vis: 'no' })) : go(a); for (let i = 0; i < n && !mob; i++) this.later(.14 * (i + 1), () => o.alive && this.arc(o, a + (i % 2 ? .7 : -.7), 125 * A, 1.25, { ...h, d: h.d * .5 })); break; }
      case 'lien': { let c = { x: o.x, y: o.y }; const seen = new Set(), k = 5 + n; for (let i = 0; i < k; i++) { const e = this.nearest(c.x, c.y, T, i ? 230 * A : 440, seen); if (!e) break; seen.add(e.id); const p = c; this.later(i * .07 + warn, () => { this.fx('z', p.x, p.y, e.x, e.y, sk.el); this.hit(h, e); this.aft(h, e.x, e.y); }); c = e; } break; }
      case 'thuan': { o.sh = Math.min(o.mhp, (o.sh || 0) + o.mhp * (mob ? .05 : .16) * (1 + .1 * sk.q) * pw); this.addArea(o, o.x, o.y, 125 * A, h, { delay: 2.4, fo: o, vis: 'khien' }); break; }
      case 'uyen': { const c = 1 + Math.min(2, n); for (let i = 0; i < c; i++) this.addArea(o, tx + i * 90 - (c - 1) * 45, ty, 125 * A, { ...h, d: h.d * .05, dot: 1 }, { delay: warn, dur: 1.7, tick: .3, pull: mob ? 70 : 190, vis: 'uyen', end: h }); break; }
      case 'phu': { const c = 4 + n; for (let i = 0; i < c; i++) { const b = a + i / c * TAU, p = this.shoot(o, o.x, o.y, b, 210, { ...h, d: 0 }, { r: 9, life: 9, vis: 'phu', ghost: 1 }); if (p) { p.mine = h; p.mr = 74 * A; } } break; }
      case 'xoan': { const c = 14 + n * 3; for (let i = 0; i < c; i++) this.later(i * .05, () => o.alive && this.shoot(o, o.x, o.y, a + i * .62, 370 * sl, h, { ...u, r: 7 * Math.sqrt(A), life: 1.2 })); break; }
    }
    if (m.vong && !sk.ec) this.later(.4, () => o.alive && this.cast(o, { ...sk, ec: 1, m: sk.m.filter(x => x !== 'vong') }, .55 * pw));
  }
  arc(o, a, R, w, h) {
    this.fx('q', o.x, o.y, a, R, w, h.el); let any = 0;
    for (const e of this.foesOf(o.team)) { const d = dist(o, e); if (d < R + e.r) { let z = Math.abs(((ang(o, e) - a + Math.PI * 3) % TAU) - Math.PI); if (z < w || d < e.r + 22) { this.hit(h, e, 1, a); if (any++ < 3) this.aft(h, e.x, e.y); } } }
    if (o.team !== 0 && !this.pvp) for (const p of this.pr) if (p.team === 0 && p.r < 13 && Math.hypot(p.x - o.x, p.y - o.y) < R && h.tag !== 'basic') p.life = 0;
  }
  aft(h, x, y) { // hiệu ứng phụ khi trúng đích
    if (h.no) this.addArea(h.o, x, y, 58, { ...h, d: h.d * .4, no: 0, luu: 0, split: 0 }, { vis: 'no' });
    if (h.luu && this.ar.length < 60) this.addArea(h.o, x, y, 48, { ...h, d: h.d * .14, no: 0, luu: 0, split: 0, dot: 1 }, { dur: 2.2, tick: .45, vis: 'vung' });
  }
  basic(p) {
    const w = D.WEAPONS[p.wpn], rg = { kiem: 105, quyen: 82, phi: 440, phu: 460, cam: 300 }[p.wpn], t = this.nearest(p.x, p.y, p.team, rg); if (!t) return;
    p.bt = w.cd / p.s.aspd; const a = ang(p, t), h = { o: p, el: p.el, d: w.d, tag: 'basic' }; p.aim = a; p.atkT = this.t;
    if (p.wpn === 'kiem') this.arc(p, a, 108, .95, h); if (p.wpn === 'quyen') this.arc(p, a, 86, .7, h);
    if (p.wpn === 'phi') this.shoot(p, p.x, p.y, a, 560, h, { r: 7, life: .85, vis: 'kiem' });
    if (p.wpn === 'phu') this.shoot(p, p.x, p.y, a + this.r.f(-.5, .5), 380, h, { r: 8, life: 1.5, hom: 6, vis: 'phu' });
    if (p.wpn === 'cam') for (let i = -1; i < 2; i++) this.shoot(p, p.x, p.y, a + i * .26, 420, h, { r: 13, life: .75, pierce: 9, vis: 'cam' });
  }

  // ---------- Vòng lặp ----------
  step(dt) {
    if (this.done) return; this.t += dt; this.slow = Math.max(0, this.slow - dt);
    if (this.q.length) { const now = this.q.filter(x => x[0] <= this.t); if (now.length) { this.q = this.q.filter(x => x[0] > this.t); for (const x of now) x[1](); } }
    for (const p of this.pl) this.stepPlayer(p, dt);
    const ed = dt * (this.slow > 0 ? .35 : 1);
    for (const e of this.en) if (e.alive) this.stepEnemy(e, e.team === 0 ? ed : dt);
    this.stepProj(dt, ed); this.stepArea(dt, ed); this.stepBeam(dt, ed); this.stepItems(dt); this.stepHaz(dt);
    if (this.en.some(e => !e.alive)) this.en = this.en.filter(e => e.alive);
    this.stepGoal(dt);
  }
  marks(e, dt) {
    for (let i = 0; i < 10; i++) if (e.st[i] > 0) e.st[i] -= dt; if (e.vul > 0) e.vul -= dt; if (e.fz > 0) e.fz -= dt;
    if (e.st[1] > 0 || e.st[3] > 0) { e.dot = (e.dot || 0) + dt; if (e.dot > .5 && e.dotO) { e.dot = 0; if (!(e.k === 'p' && e.inv > 0)) { let v = e.dotA * (e.st[1] > 0 && e.st[3] > 0 ? 2 : 1); if (e.k === 'p') v = Math.min(v, e.mhp * .012); this.hurt(e, v, e.dotO); } } }
    return e.fz > 0 ? 0 : (e.st[2] > 0 ? .75 : 1) * (e.st[6] > 0 ? .55 : 1) * (e.st[5] > 0 && Math.sin(this.t * 9 + e.id) > .8 ? .1 : 1);
  }
  stepPlayer(p, dt) {
    if (!p.alive) {
      if (this.pvp || this.np < 2) return; const near = this.pl.filter(q => q.alive && dist(p, q) < 80).length;
      p.rev = clamp(p.rev + dt * (near ? .4 * near : -.1), 0, 1); if (p.rev >= 1) { p.alive = 1; p.dn = 0; p.hp = p.mhp * .4; p.inv = 2; this.fx('t', p.x, p.y - 30, 'Đứng dậy!', '#7dffa0'); } return;
    }
    const s = p.s, i = p.i; let sf = Math.max(.45, this.marks(p, dt)); if (p.fz > 0) sf = 0; if (!p.alive) return;
    p.inv -= dt; p.bt -= dt; p.bSpd -= dt; p.bAtk -= dt; for (const k of p.sk) k.t -= dt; for (const x of p.rel) if (x.tg === 'giay') this.trig(p, 'giay');
    if (s.regen) p.hp = Math.min(p.mhp, p.hp + p.mhp * s.regen * dt);
    if (p.sh > 0) p.sh -= p.mhp * .02 * dt;
    if (p.dc < s.dash) { p.dr += dt; if (p.dr >= s.dashCd) { p.dr = 0; p.dc++; } }
    let mx = i.mx || 0, my = i.my || 0; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } p.mv = l > .1 ? 1 : 0; if (l > .1) p.face = Math.atan2(my, mx);
    if (i.s & 8 && p.dc > 0 && p.dt <= 0 && this.t - p.lastDash > .24 && sf > 0) {
      p.dc--; p.dt = .17; p.inv = Math.max(p.inv, .3); p.lastDash = this.t; p.da = p.face; this.fx('s', 'ne', p.id); this.fx('g', p.x, p.y, p.el); this.trig(p, 'ne');
      if (s.dodgeBoom) this.addArea(p, p.x, p.y, 95 * s.area, { o: p, el: p.el, d: s.dodgeBoom }, { vis: 'no' });
    }
    if (p.dt > 0) { p.dt -= dt; p.x += Math.cos(p.da) * 660 * dt; p.y += Math.sin(p.da) * 660 * dt; }
    else {
      const v = s.spd * sf * (p.bSpd > 0 ? 1.35 : 1), ice = this.room.haz === 'bang' ? 2.4 : 14, k = Math.min(1, ice * dt);
      p.vx += (mx * v - p.vx) * k; p.vy += (my * v - p.vy) * k; p.x += (p.vx + this.gx) * dt; p.y += (p.vy + this.gy) * dt;
    }
    this.keep(p); if (sf === 0) return;
    if (p.bt <= 0) this.basic(p);
    for (let k = 0; k < p.sk.length; k++) if (i.s & (1 << k) && p.sk[k].t <= 0) { p.sk[k].t = p.sk[k].cd; this.cast(p, p.sk[k]); this.trig(p, 'phap'); break; }
  }
  tgt(e) { // mục tiêu của kẻ địch
    let b = null, bd = 1e9; if (e.team === 0) { for (const p of this.pl) if (p.alive) { const d = dist(p, e); if (d < bd) { bd = d; b = p; } } for (const m of this.en) if (m.team !== 0 && m.alive) { const d = dist(m, e) * (m.ai === 'tru' ? 1.05 : 1.15); if (d < bd) { bd = d; b = m; } } return b; }
    return this.nearest(e.x, e.y, e.team, 520);
  }
  go(e, a, v, dt) { e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; }
  stepEnemy(e, dt) {
    const sf = this.marks(e, dt); if (!e.alive) return; if (e.shell > 0) { e.shell -= dt; return; }
    if (this.mut('hoi') && e.team === 0 && !e.boss) e.hp = Math.min(e.mhp, e.hp + e.mhp * .018 * dt);
    if (this.mut('loan') && this.r.chance(dt * .18)) { e.el = this.r.int(0, 9); this.fx('n', e.x, e.y, 20, e.el); this.out.push(['l', e.id, e.el]); }
    if (e.ai === 'tru') return; if (e.life !== undefined) { e.life -= dt; if (e.life <= 0) { e.alive = 0; return; } }
    if (!sf) return; e.t -= dt; const t = this.tgt(e); if (!t) { if (e.own) { const d = dist(e, e.own); if (d > 90) this.go(e, ang(e, e.own), e.spd, dt); } return; }
    const d = dist(e, t), a = ang(e, t), v = e.spd * sf; e.face = a; const H = (k, x = {}) => ({ o: e, el: e.el, d: k, ...x });
    // tách bầy
    if (!e.boss && !e.node) for (const o of this.en) if (o !== e && o.team === e.team && Math.abs(o.x - e.x) < 30) { const z = dist(o, e); if (z < e.r + o.r && z > 0) { e.x += (e.x - o.x) / z * 40 * dt; e.y += (e.y - o.y) / z * 40 * dt; } }
    if (e.boss && e.ai !== 'guong') this.stepBoss(e, t, d, a, v, dt);
    else switch (e.ai) {
      case 'lao': this.go(e, a + Math.sin(this.t * 2 + e.id) * .35, v, dt); break;
      case 'huc': case 'trau':
        if (e.m === 0) { this.go(e, a, v, dt); if (d < 270 && e.t <= 0) { e.m = 1; e.t = .65; e.da = a; this.beam(e, e.x, e.y, a, 330, e.r * 2, H(0), { delay: .62, dur: .03 }); } }
        else if (e.m === 1) { if (e.t <= 0) { e.m = 2; e.t = .5; } } else { this.go(e, e.da, 620 * sf, dt); if (e.t <= 0) { e.m = 0; e.t = 1.9; } } break;
      case 'ban': this.go(e, d > 290 ? a : d < 200 ? a + Math.PI : a + 1.57, v * (d > 200 && d < 290 ? .5 : 1), dt); if (e.t <= 0) { e.t = 2.1; for (let i = -1; i < 2; i++) this.shoot(e, e.x, e.y, a + i * .24, 215, H(.75), { r: 8, life: 3 }); } break;
      case 'vong': this.go(e, a + (d > 210 ? .5 : 1.62) * (e.id % 2 ? 1 : -1), v, dt); if (e.t <= 0) { e.t = 1.7; this.shoot(e, e.x, e.y, a, 240, H(.85), { r: 7, life: 2.6 }); } break;
      case 'no': if (e.m) { if (e.t <= 0) { this.addArea(e, e.x, e.y, 82, H(1), { vis: 'no' }); e.alive = 0; this.kills++; } } else { this.go(e, a, v, dt); if (d < 62) { e.m = 1; e.t = .6; this.addArea(e, e.x, e.y, 82, H(0), { delay: .6 }); } } break;
      case 'tach': this.go(e, a, v * (e.small ? 1.4 : 1), dt); break;
      case 'chua': { const w = this.en.filter(o => o.team === e.team && o !== e && o.hp < o.mhp * .9).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0]; this.go(e, d < 260 ? a + Math.PI : w ? ang(e, w) : a + 1.57, v * (w ? 1 : .4), dt); if (e.t <= 0) { e.t = 2.6; if (w && dist(w, e) < 260) { w.hp = Math.min(w.mhp, w.hp + w.mhp * .2); this.fx('z', e.x, e.y, w.x, w.y, 1); this.fx('t', w.x, w.y - w.r, '+', '#7dffa0'); } else this.shoot(e, e.x, e.y, a, 200, H(1), { r: 9, life: 2.6 }); } break; }
      case 'goi': this.go(e, d < 330 ? a + Math.PI : a, v * .8, dt); if (e.t <= 0) { e.t = 5.2; if (this.en.length < 34) for (let i = 0; i < 2; i++) this.addEnemy({ ai: 'lao', el: e.el, ten: 'Tiểu yêu', look: e.look }, e.x + this.r.f(-30, 30), e.y + 26, { hp: e.mhp * .22, r: 11 }); } break;
      case 'giap': this.go(e, a, v, dt); if (e.t <= 0 && d < 150) { e.t = 3.4; this.addArea(e, e.x, e.y, 125, H(1), { delay: .8 }); } break;
      case 'bien': if (e.t <= 0) { e.m = !e.m; if (e.m) { e.t = .55; const b = this.r.f(0, TAU), nx = t.x + Math.cos(b) * 190, ny = t.y + Math.sin(b) * 190; this.fx('n', e.x, e.y, 26, e.el); e.x = nx; e.y = ny; this.keep(e); this.fx('n', e.x, e.y, 26, e.el); } else { e.t = 2; for (let i = -2; i < 3; i++) this.shoot(e, e.x, e.y, a + i * .3, 205, H(.8), { r: 8, life: 2.4 }); } } break;
      case 'dao': if (e.m === 0) { this.go(e, a, v * .55, dt); if (e.t <= 0) { e.m = 1; e.under = 1; e.t = 1.5; } } else { this.go(e, a, v * 1.5, dt); if (e.t <= 0 || d < 24 && e.m === 1 && e.t < 1) { if (e.m === 1) { e.m = 2; e.t = .5; e.spd0 = e.spd; e.spd = 0; this.addArea(e, e.x, e.y, 74, H(1.1), { delay: .5 }); } else { e.m = 0; e.under = 0; e.spd = e.spd0; e.t = 2.6; } } } break;
      case 'tia': this.go(e, d > 320 ? a : a + 1.57, v * (e.t < .9 ? 0 : 1), dt); if (e.t <= 0) { e.t = 3.2; this.beam(e, e.x, e.y, a, 560, 20, H(1.1), { delay: .85, dur: .2 }); } break;
      case 'nhay': if (e.m) { const k = dt / .62; e.x += e.jx * k; e.y += e.jy * k; if (e.t <= 0) { e.m = 0; e.fly = 0; e.t = 1.7; } } else { this.go(e, a, v * .6, dt); if (e.t <= 0 && d < 380) { e.m = 1; e.fly = 1; e.t = .62; e.jx = t.x - e.x; e.jy = t.y - e.y; this.addArea(e, t.x, t.y, 70, H(1.05), { delay: .62 }); } } break;
      case 'dat': this.go(e, d < 230 ? a + Math.PI * .8 : a + 1.2, v, dt); if (e.t <= 0) { e.t = 1.9; const p = this.shoot(e, e.x, e.y, a, 90, H(0), { r: 10, life: 7, vis: 'phu', ghost: 1 }); if (p) { p.mine = H(1); p.mr = 62; } } break;
      case 'nhan': if (e.t <= 0) { e.t = 3; const c = 9; for (let i = 0; i < c; i++) this.shoot(e, e.x, e.y, i / c * TAU + this.t, 135, H(.8), { r: 8, life: 3.6 }); } break;
      case 'trom': { let b = a + Math.PI; if (!this.inside(e.x + Math.cos(b) * 90, e.y + Math.sin(b) * 90, 40)) b = a + (e.id % 2 ? 1.9 : -1.9) + Math.sin(this.t) * .6; this.go(e, b, d < 260 ? 172 * sf : 90, dt); break; }
      case 'linh': { if (d > 170) this.go(e, a, v, dt); if (e.t <= 0) { e.t = .8; this.shoot(e, e.x, e.y, a, 380, H(1), { r: 7, life: 1.2, hom: 3 }); } break; }
      case 'guong': {
        const lo = ['phi', 'phu', 'cam'].includes(e.wpn) ? 230 : 70; this.go(e, d > lo + 40 ? a : d < lo - 30 ? a + Math.PI : a + (Math.sin(this.t * .7 + e.id) > 0 ? 1.57 : -1.57), v, dt);
        for (const k of e.sk) { k.t -= dt; if (k.t <= 0 && !(e.gcd > this.t)) { k.t = k.cd; e.gcd = this.t + 1.1; this.fx('t', e.x, e.y - 30, k.ten, D.EL[k.el].mau); this.cast(e, k); } }
        if (e.t <= 0 && d < (lo > 100 ? 420 : 115)) { e.t = 1.15; if (lo > 100) for (let i = -1; i < 2; i++) this.shoot(e, e.x, e.y, a + i * .2, 270, H(.7), { r: 8, life: 2, vis: 'kiem' }); else this.addArea(e, e.x + Math.cos(a) * 45, e.y + Math.sin(a) * 45, 62, H(.9), { delay: .38 }); }
        if (this.r.chance(dt * .5) && this.pr.some(p => p.team !== e.team && Math.hypot(p.x - e.x, p.y - e.y) < 90)) { const b = a + 1.57; e.x += Math.cos(b) * 90; e.y += Math.sin(b) * 90; this.fx('g', e.x, e.y, e.el); } break;
      }
    }
    this.keep(e);
    if (e.team === 0 && !e.under && !e.node && e.ai !== 'trom') { // va chạm
      for (const p of this.pl) if (p.alive && p.inv <= 0 && dist(p, e) < p.r + e.r - 3) this.hit(H(e.ai === 'huc' && e.m === 2 ? 1.2 : .7), p, 1, ang(e, p));
      if (t.k === 'e' && d < t.r + e.r + 3 && !(e.bt > this.t)) { e.bt = this.t + .8; this.hit(H(.8), t); }
    }
  }
  stepBoss(e, t, d, a, v, dt) {
    const rage = e.hp < e.mhp * .5, H = (k, x = {}) => ({ o: e, el: e.el, d: k, ...x }), n = rage ? 1.3 : 1; if (rage && !e.rg) { e.rg = 1; this.fx('t', e.x, e.y - 60, 'Cuồng nộ!', '#ff7a6b'); e.t = Math.max(e.t, .8); this.addArea(e, e.x, e.y, 170, H(.9), { delay: .8 }); }
    if (e.ch > 0) { e.ch -= dt; this.go(e, e.da, 560, dt); return; }
    if (!(e.hold > this.t)) this.go(e, d > 120 ? a : a + 1.57, v * (rage ? 1.25 : 1), dt);
    if (e.t > 0) return; e.pi = ((e.pi ?? -1) + 1) % e.pats.length; const p = e.pats[e.pi]; let w = 2.5;
    switch (p) {
      case 'xoan': { const c = Math.round(30 * n), dir = this.r.chance(.5) ? 1 : -1; e.hold = this.t + 2.4; for (let i = 0; i < c; i++) this.later(i * 2.3 / c, () => { if (e.alive) for (let k = 0; k < 2; k++) this.shoot(e, e.x, e.y, i * .37 * dir + k * Math.PI, 175, H(.75), { r: 9, life: 4 }); }); w = 3.2; break; }
      case 'vong': for (let j = 0; j < (rage ? 3 : 2); j++) this.later(j * .7, () => { if (!e.alive) return; const c = 16; for (let i = 0; i < c; i++) this.shoot(e, e.x, e.y, (i + j * .5) / c * TAU, 160 + j * 25, H(.8), { r: 10, life: 4.5 }); }); w = 2.7; break;
      case 'quat': for (let j = 0; j < Math.round(4 * n); j++) this.later(j * .34, () => { if (!e.alive || !t.alive) return; const b = ang(e, t); for (let i = -2; i < 3; i++) this.shoot(e, e.x, e.y, b + i * .17, 270, H(.7), { r: 8, life: 3 }); }); w = 2.5; break;
      case 'dam': for (let j = 0; j < Math.round(4 * n); j++) this.later(j * .5, () => { if (e.alive && t.alive) this.addArea(e, t.x + t.vx * .35, t.y + t.vy * .35, 92, H(1.15), { delay: .7 }); }); w = 3.1; break;
      case 'quay': { const c = rage ? 4 : 3, dir = this.r.chance(.5) ? 1 : -1; e.hold = this.t + 4; for (let i = 0; i < c; i++) this.beam(e, e.x, e.y, i / c * TAU + .4, 620, 20, H(.95), { delay: 1, dur: 2.8, rot: .72 * dir, fo: e, tick: .5 }); w = 4.4; break; }
      case 'lao': for (let j = 0; j < (rage ? 4 : 3); j++) this.later(j * .95, () => { if (!e.alive || !t.alive) return; const b = ang(e, t); this.beam(e, e.x, e.y, b, 400, e.r * 1.8, H(0), { delay: .5, dur: .03, fo: e }); this.later(.52, () => { e.da = b; e.ch = .55; }); }); e.hold = this.t + 3; w = 3.9; break;
      case 'goi': if (this.en.length < 26) for (let i = 0; i < 4 + this.np; i++) { const s = this.spot(170); this.addEnemy(this.r.pick(this.room.foes), s.x, s.y); } w = 3.2; break;
      case 'tuong': for (let j = 0; j < (rage ? 3 : 2); j++) this.later(j * 1.3, () => { if (!e.alive) return; const side = this.r.int(0, 3), hz = side < 2, L = hz ? this.H : this.W, c = Math.floor(L / 42), gap = this.r.int(1, c - 5); for (let i = 0; i < c; i++) if (i < gap || i > gap + 3) { const q = 21 + i * 42; this.shoot(e, side === 0 ? 6 : side === 1 ? this.W - 6 : q, side === 2 ? 6 : side === 3 ? this.H - 6 : q, [0, Math.PI, Math.PI / 2, -Math.PI / 2][side], 215, H(.85), { r: 11, life: 7 }); } }); w = 4; break;
      case 'sao': for (let i = 0; i < Math.round(15 * n); i++) this.later(i * .13, () => { const s = this.r.chance(.35) && t.alive ? { x: t.x + this.r.f(-60, 60), y: t.y + this.r.f(-60, 60) } : this.spot(0, 30); this.addArea(e, s.x, s.y, 72, { ...H(1), el: e.el2 }, { delay: .95 }); }); w = 3.3; break;
      case 'cheo': for (let j = 0; j < 2; j++) this.later(j * 1.1, () => { if (!e.alive) return; for (let i = 0; i < 4; i++) this.beam(e, t.x, t.y, i * Math.PI / 2 + j * Math.PI / 4, 560, 30, { ...H(1), el: e.el2 }, { delay: .85, dur: .35 }); }); w = 3; break;
      case 'hut': this.addArea(e, t.x, t.y, 215, { ...H(.12), dot: 1 }, { delay: .7, dur: 2.6, pull: 105, vis: 'uyen', end: H(1.3) }); w = 3.9; break;
      case 'bong': for (let i = 0; i < (rage ? 3 : 2); i++) { const s = this.spot(160); this.addEnemy({ ai: 'bien', el: e.el2, ten: 'Huyễn ảnh', look: e.look }, s.x, s.y, { hp: e.mhp * .045, r: 26 }); } w = 3; break;
    }
    e.t = w * (e.aff === 'Cuồng Bạo' ? .8 : 1) * (rage ? .85 : 1);
  }
  stepProj(dt0, ed) {
    for (const p of this.pr) {
      const dt = p.team === 0 ? ed : dt0; p.t += dt; p.life -= dt;
      if (p.orb) { const q = p.orb; q.a += q.w * dt; if (!p.o.alive) p.life = 0; p.x = p.o.x + Math.cos(q.a) * q.r; p.y = p.o.y + Math.sin(q.a) * q.r; }
      else {
        if (p.hom) { const t = this.nearest(p.x, p.y, p.team, 420, p.pierce ? p.hits : null); if (t) { const a = Math.atan2(p.vy, p.vx); let b = ang(p, t) - a; b = ((b + Math.PI * 3) % TAU) - Math.PI; const c = a + clamp(b, -p.hom * dt, p.hom * dt); p.vx = Math.cos(c) * p.sp; p.vy = Math.sin(c) * p.sp; } }
        if (p.boom && p.t > .55) { const a = Math.atan2(p.o.y - p.y, p.o.x - p.x); p.vx = Math.cos(a) * p.sp * 1.1; p.vy = Math.sin(a) * p.sp * 1.1; if (!p.bk) { p.bk = 1; p.hits.clear(); } if (Math.hypot(p.o.x - p.x, p.o.y - p.y) < 22) p.life = 0; }
        if (p.mine && p.t > .4) { p.vx = 0; p.vy = 0; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (!this.inside(p.x, p.y, 2)) { if (p.bounce > 0) { p.bounce--; p.hits.clear(); const c = this.nearest(p.x, p.y, p.team), a = c ? ang(p, c) : Math.atan2(this.H / 2 - p.y, this.W / 2 - p.x); p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; p.life += .5; } else if (!p.boom) p.life = 0; }
        else if (!p.boom && !p.ghost && p.vis !== 'cau') for (const o of this.room.obs) if (Math.hypot(p.x - o.x, p.y - o.y) < o.r) { if (p.bounce > 0) { p.bounce--; const a = Math.atan2(p.y - o.y, p.x - o.x) + this.r.f(-.6, .6); p.vx = Math.cos(a) * p.sp; p.vy = Math.sin(a) * p.sp; p.hits.clear(); } else p.life = 0; break; }
      }
      if (p.life <= 0) continue;
      const chk = e => {
        if (p.life <= 0 || !e.alive || e.team === p.team || e.under) return; const dx = e.x - p.x, dy = e.y - p.y, m = e.r + p.r - (e.k === 'p' && p.team === 0 ? 5 : 0); if (dx * dx + dy * dy > m * m) return;
        if (p.mine) { if (p.t > .45) { this.addArea(p.o, p.x, p.y, p.mr, p.mine, { vis: 'no' }); p.life = 0; } return; }
        const l = p.hits.get(e.id); if (l !== undefined && (!p.orb || this.t - l < .5)) return;
        if (e.k === 'p' && e.inv > 0) { if (e.dt > 0 && p.team !== e.team) this.perfect(e); return; }
        p.hits.set(e.id, this.t); this.hit(p.h, e, p.h.xa ? 1 + Math.min(.6, p.t * .6) : 1, Math.atan2(p.vy, p.vx)); this.aft(p.h, p.x, p.y);
        if (p.h.split) { const b = Math.atan2(p.vy, p.vx); for (const z of [-.7, .7]) { const q = this.shoot(p.o, p.x, p.y, b + z, p.sp, { ...p.h, d: p.h.d * .45, split: 0, no: 0, luu: 0 }, { r: p.r * .7, life: .6, vis: p.vis }); if (q) q.hits.set(e.id, this.t); } }
        if (p.pierce-- <= 0) p.life = 0;
      };
      if (p.team !== 0 || this.en.some(e => e.team !== 0)) for (const e of this.en) chk(e); for (const e of this.pl) chk(e);
    }
    let dead = false; for (const p of this.pr) if (p.life <= 0) { dead = true; this.out.push(['k', p.id, Math.round(p.x), Math.round(p.y)]); } if (dead) this.pr = this.pr.filter(p => p.life > 0);
  }
  stepArea(dt0, ed) {
    for (const a of this.ar) {
      const dt = a.team === 0 ? ed : dt0; if (a.fo) { if (!a.fo.alive) { a.dead = 1; continue; } a.x = a.fo.x; a.y = a.fo.y; }
      if (a.d > 0) { a.d -= dt; if (a.d > 0) continue; if (a.h?.d && !a.dur) this.fx(a.vis === 'set' ? 'v' : 'n', a.x, a.y, a.r, a.el); }
      else if (!a.on && !a.dur && a.h?.d) this.fx('n', a.x, a.y, a.r, a.el);
      a.on = 1; const L = a.h && a.h.d ? this.foesOf(a.team) : [];
      if (a.dur <= 0) { for (const e of L) { const d = dist(e, a); if (d < a.r + e.r * .7) { this.hit(a.h, e, 1, d > 4 ? ang(a, e) : null); } } if (a.h?.luu && a.vis !== 'vung') this.aft({ ...a.h, no: 0 }, a.x, a.y); a.dead = 1; continue; }
      a.dur -= dt; a.tt -= dt;
      if (a.pull) for (const e of L) { const d = dist(e, a); if (d < a.r && d > 12 && !e.node && e.ai !== 'tru') { const k = a.pull * (e.boss ? .25 : 1) * dt; e.x += (a.x - e.x) / d * k; e.y += (a.y - e.y) / d * k; } }
      if (a.tt <= 0) { a.tt = a.tick; for (const e of L) if (dist(e, a) < a.r + e.r * .5) this.hit(a.h, e); }
      if (a.dur <= 0) { if (a.end) this.addArea(a.o, a.x, a.y, a.r, a.end, { vis: 'no' }); a.dead = 1; }
    }
    this.ar = this.ar.filter(a => !a.dead);
  }
  stepBeam(dt0, ed) {
    for (const b of this.bm) {
      const dt = b.team === 0 ? ed : dt0; if (b.fo) { if (!b.fo.alive) { b.dead = 1; continue; } b.x = b.fo.x; b.y = b.fo.y; }
      if (b.d > 0) { b.d -= dt; continue; } b.a += b.rot * dt; b.dur -= dt;
      if (b.h.d) for (const e of this.foesOf(b.team)) {
        const dx = e.x - b.x, dy = e.y - b.y, c = Math.cos(b.a), s = Math.sin(b.a), u = dx * c + dy * s, w = Math.abs(-dx * s + dy * c); if (u < -10 || u > b.len || w > b.w / 2 + e.r * .75) continue;
        const l = b.hits.get(e.id); if (l !== undefined && this.t - l < b.tick) continue; b.hits.set(e.id, this.t); this.hit(b.h, e, b.h.xa ? 1 + Math.min(.6, u / 900) : 1, b.a); this.aft(b.h, e.x, e.y);
      }
      if (b.dur <= 0) b.dead = 1;
    }
    this.bm = this.bm.filter(b => !b.dead);
  }
  stepItems(dt) {
    for (const i of this.it) {
      i.t -= dt; for (const p of this.pl) if (p.alive) {
        const d = dist(p, i); if (d < 110 && i.k === 'lt') { i.x += (p.x - i.x) / d * 320 * dt; i.y += (p.y - i.y) / d * 320 * dt; }
        if (d < p.r + i.r + 4 && i.t > 0) {
          i.t = 0; this.fx('s', 'nhat');
          if (i.k === 'lt') this.gold += 1 + p.s.gold; if (i.k === 'hp') this.heal(p, p.mhp * .16);
          if (i.k === 'duoc') { this.goal++; this.fx('t', i.x, i.y - 14, `${this.goal}/${this.need}`, '#aef5b4'); if (!(this.lv < 1)) this.spawnWave(1); }
          if (i.k === 'tinh') { this.tinh++; this.fx('t', i.x, i.y - 14, 'Kiếp tinh +1', '#ffd66b'); }
        }
      }
    }
    this.it = this.it.filter(i => i.t > 0);
  }
  stepHaz(dt) {
    const z = this.room.haz, C = { x: this.W / 2, y: this.H / 2 }; this.hzT -= dt; const H = d => ({ o: this.sky, el: { lua: 3, set: 5, doc: 1, dao: 0, hut: 8 }[z] ?? 5, d: d * .62 });
    if (z === 'gio') { if (this.hzT <= 0) { this.hzT = 4; const a = this.r.f(0, TAU); this.ga = a; } if (this.ga !== undefined) { this.gx += (Math.cos(this.ga) * 62 - this.gx) * dt; this.gy += (Math.sin(this.ga) * 62 - this.gy) * dt; } }
    if ((z === 'lua' || z === 'set') && this.hzT <= 0) { this.hzT = z === 'lua' ? 1.5 : 1; for (let i = 0; i < 2; i++) { const p = this.spot(0, 40), q = this.r.pick(this.pl); const s = i || !q.alive ? p : { x: q.x + this.r.f(-90, 90), y: q.y + this.r.f(-90, 90) }; this.addArea(this.sky, s.x, s.y, z === 'lua' ? 70 : 46, H(1), { delay: 1.1, vis: z === 'set' ? 'set' : '' }); } }
    if (z === 'hut') { const f = 46 * dt; for (const p of this.pl) { const d = dist(p, C) || 1; p.x += (C.x - p.x) / d * f; p.y += (C.y - p.y) / d * f; if (d < 46 && p.alive) this.hit(H(1), p); } if (this.hzT <= 0) { this.hzT = 1e9; this.addArea(this.sky, C.x, C.y, 46, null, { dur: 1e4, vis: 'uyen', el: 8 }); } }
    if (z === 'dao' && this.hzT <= 0) { this.hzT = 9; for (let i = 0; i < 2; i++) this.beam(this.sky, C.x, C.y, i * Math.PI + this.r.f(0, 3), Math.max(this.W, this.H) * .5, 16, H(1), { delay: 1.2, dur: 6.5, rot: .5, tick: .7 }); }
    if (z === 'suoi' && this.hzT <= 0) { this.hzT = 9; const p = this.spot(100); this.addArea(this.sky, p.x, p.y, 62, null, { dur: 7, vis: 'suoi', el: 1 }); this.spr = { ...p, t: this.t + 7 }; }
    if (this.spr && this.t < this.spr.t) for (const p of this.pl) if (dist(p, this.spr) < 62 && p.alive) p.hp = Math.min(p.mhp, p.hp + p.mhp * .035 * dt);
    if (z === 'doc' || this.pvp && this.t > 40) { this.fog = Math.max(this.pvp ? 90 : 230, this.fog - (this.pvp ? 16 : 9) * dt); if (this.hzT <= 0) { this.hzT = .8; for (const p of this.pl) if (p.alive && dist(p, C) > this.fog) this.hurt(p, p.mhp * (this.pvp ? .06 : .028), this.sky); } }
  }
  kiepPat(k, el) {
    const o = this.sky, H = d => ({ o, el, d }), P = () => { const l = this.pl.filter(p => p.alive); return l.length ? this.r.pick(l) : this.pl[0]; }, C = { x: this.W / 2, y: this.H / 2 }, hard = 1 + Math.min(.7, this.lv * .035);
    if (k === 'duoi') for (let i = 0; i < 11 * hard; i++) this.later(i * .55 / hard, () => { for (const p of this.pl) if (p.alive) this.addArea(o, p.x + p.vx * this.r.f(0, .5), p.y + p.vy * this.r.f(0, .5), 66, H(1.15), { delay: .75, vis: 'set' }); });
    if (k === 'luoi') for (let j = 0; j < 4; j++) this.later(j * 1.7, () => { const hz = j % 2, c = 6, off = this.r.f(0, 1); for (let i = 0; i < c; i++) hz ? this.beam(o, 0, (i + off) * this.H / c, 0, this.W, 40, H(1.1), { delay: 1.05, dur: .3 }) : this.beam(o, (i + off) * this.W / c, 0, Math.PI / 2, this.H, 40, H(1.1), { delay: 1.05, dur: .3 }); });
    if (k === 'vong') for (let j = 0; j < 4 * hard; j++) this.later(j * 1.6 / hard, () => { const p = P(), c = 22, g = this.r.int(0, c - 1); for (let i = 0; i < c; i++) if ((i - g + c) % c > 3) { const a = i / c * TAU; this.shoot(o, p.x + Math.cos(a) * 330, p.y + Math.sin(a) * 330, a + Math.PI, 135, H(.9), { r: 10, life: 2.3, vis: 'cau', ghost: 1 }); } });
    if (k === 'quet') { const d = this.r.chance(.5) ? 1 : -1, c = hard > 1.3 ? 4 : 3; for (let i = 0; i < c; i++) this.beam(o, C.x, C.y, i / c * TAU, 900, 26, H(1), { delay: 1.2, dur: 6, rot: .55 * d, tick: .6 }); }
    if (k === 'mua') for (let j = 0; j < 4; j++) this.later(j * 1.75, () => { const s = this.spot(0, 100), n = 26; for (let i = 0; i < n; i++) { const q = this.spot(0, 20); if (Math.hypot(q.x - s.x, q.y - s.y) > 150) this.addArea(o, q.x, q.y, 92, H(1.1), { delay: 1.45, vis: 'set' }); } });
    if (k === 'cau') for (let j = 0; j < 6 * hard; j++) this.later(j * 1.1 / hard, () => { const a = this.r.f(0, TAU); this.shoot(o, C.x + Math.cos(a) * this.W * .45, C.y + Math.sin(a) * this.H * .45, a + Math.PI, 150, H(1.1), { r: 17, life: 5.5, hom: 1.1, vis: 'cau', ghost: 1 }); });
    if (k === 'cheo') for (let j = 0; j < 5; j++) this.later(j * 1.4, () => { const p = P(), b = this.r.f(0, TAU); for (let i = 0; i < 2 + (hard > 1.25); i++) { const a = b + i * 1.05; this.beam(o, p.x - Math.cos(a) * 800, p.y - Math.sin(a) * 800, a, 1600, 46, H(1.1), { delay: .95, dur: .3 }); } });
    if (k === 'xoan') { const d = this.r.chance(.5) ? 1 : -1; for (let i = 0; i < 46 * hard; i++) this.later(i * 6.4 / (46 * hard), () => { for (let k = 0; k < 3; k++) this.shoot(o, C.x, C.y, i * .21 * d + k * TAU / 3, 185, H(.9), { r: 9, life: 5, vis: 'cau', ghost: 1 }); }); }
  }
  stepGoal(dt) {
    const o = this.room.obj, foes = this.en.filter(e => e.team === 0).length + this.ar.filter(a => a.vis === 'cong').length; this.spT -= dt; const L = Math.min(5, this.lv * .28);
    if (this.endT > 0) { this.endT -= dt; if (this.endT <= 0) { this.done = true; } return; }
    const alive = this.pl.filter(p => p.alive);
    if (this.pvp) { if (alive.length <= 1 && this.np > 1) { this.winner = alive[0]?.pid ?? -1; this.fin(true, 1.4); } return; }
    if (!alive.length) { this.nga = 1; return this.fin(false, 1.2); }
    const keep = (n, gap) => { if (this.spT <= 0 && foes < 11 + 4 * this.np) { this.spT = gap; this.spawnWave(n); } };
    if (o === 'diet') { if (foes <= (this.wave < this.need ? 1 : 0)) { if (this.wave < this.need) { if (this.spT <= 0) { this.wave++; this.spT = 1.5; this.spawnWave(5 + L + this.wave); } } else if (this.spT <= 0) this.fin(true); } this.goal = this.wave; }
    else if (o === 'sinhton') { this.goal = this.t; keep(3 + L * .7, 2.8); if (this.t >= this.need) this.fin(true); }
    else if (o === 'hotran') { this.goal = this.t; keep(3 + L * .6, 3.1); if (!this.tot.alive) return this.fin(false); if (this.t >= this.need) this.fin(true); }
    else if (o === 'hai') { keep(2 + L * .5, 3.2); if (this.goal >= this.need) this.fin(true); }
    else if (o === 'pha') { const n = this.en.filter(e => e.node).length; this.goal = 4 - n; keep(2 + L * .5, 4); if (!n) this.fin(true); }
    else if (o === 'duoi') { this.goal = this.t; keep(2, 5); if (!this.thief.alive) this.fin(true); else if (this.t > this.need) { this.bonus = false; this.fin(true); } }
    else if (o === 'dan') {
      const R = this.ring; if (Math.hypot(R.tx - R.x, R.ty - R.y) < 10) { const s = this.spot(0, 130); R.tx = s.x; R.ty = s.y; } const a = Math.atan2(R.ty - R.y, R.tx - R.x); R.x += Math.cos(a) * 34 * dt; R.y += Math.sin(a) * 34 * dt;
      if (alive.some(p => Math.hypot(p.x - R.x, p.y - R.y) < 90)) this.goal += dt; keep(3 + L * .6, 3.1); if (this.goal >= this.need) this.fin(true);
    }
    else if (o === 'boss' || o === 'guong') { if (!this.en.some(e => e.boss) && this.t > .5) this.fin(true); }
    else if (o === 'kiep') {
      if (this.spT <= 0) {
        if (this.wave >= this.need) return this.fin(true); const w = this.room.kiep.w[this.wave++]; this.goal = this.wave; w.forEach((k, i) => this.later(i * .6, () => this.kiepPat(k, this.room.kiep.el)));
        this.msg = `Đạo thứ ${this.wave}: ${w.map(k => D.KIEP_PAT[k]).join(' + ')}`; this.fx('m', this.msg); this.spT = 9.2;
        for (let i = 0; i < 2; i++) { const s = this.spot(180, 90); this.it.push({ id: this.nid++, k: 'tinh', x: s.x, y: s.y, r: 13, t: 7 }); }
      }
    }
  }
  fin(w, t = .9) { if (this.endT > 0 || this.done) return; this.win = w; this.endT = t; if (w) { this.pr = this.pr.filter(p => { if (p.team !== 0) return true; this.out.push(['k', p.id, Math.round(p.x), Math.round(p.y)]); return false; }); this.bm = this.bm.filter(b => b.team !== 0); this.ar = this.ar.filter(a => a.team !== 0); this.q = []; this.out.push(['x']); for (const e of this.en) if (e.team === 0) { e.alive = 0; this.fx('n', e.x, e.y, e.r, e.el); } for (const p of this.pl) p.inv = 3; this.fx('s', 'thang'); } }
}
