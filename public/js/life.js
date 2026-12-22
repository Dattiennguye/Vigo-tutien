// Luật của một kiếp tu tiên. Không đụng tới giao diện nên chạy thử tự động được.
import * as D from './data.js';
import * as G from './gen.js';
import { RNG, Seen, clamp, newSeed } from './rng.js';
import { drawEvent, NEWS, NEWS_CHET } from './events.js';

export const LINHCAN = [['', 0], ['Thiên linh căn', 1.35], ['Song linh căn', 1.15], ['Tam linh căn', 1], ['Tứ linh căn', .9], ['Ngũ hành tạp căn', .82]];
const SINH = { 0: 2, 2: 1, 1: 3, 3: 4, 4: 0 }; // hệ a sinh hệ b
export const ltk = L => Math.pow(1.55, L.realm);
export const power = L => L.realm * 3 + L.stage;
export const dao = L => D.THIEN_DAO[L.dao][2];
export const newMeta = () => ({ v: 1, seen: [], diem: 0, up: {}, kiep: [], ks: 0, mo: null, best: 0, tl: { ev: 0, boss: 0, cp: 0, pb: 0, phi: 0 }, opt: { nhac: 1, tieng: 1, auto: 1, ten: '', rung: 1, hh: 'auto', nut: 1, chieu: 'ngang' } });

export class Life {
  constructor(meta, L = null) { this.meta = meta; this.seen = meta.seenObj || (meta.seenObj = new Seen(meta.seen)); this.L = L; this.r = new RNG(L ? L.rs : newSeed()); }
  commit() { if (this.L) this.L.rs = this.r.s; }
  up(k) { return this.meta.up[k] || 0; }

  // ---------- Đầu thai ----------
  fates(n = 3) {
    const r = this.r, open = Object.keys(D.ORIGINS).filter(o => (D.ORIGINS[o].mk || this.meta.ks >= D.ORIGINS[o].gia));
    const out = []; const used = new Set(), ud = new Set();
    for (let i = 0; i < n; i++) out.push(this.seen.fresh(() => {
      const c = this.up('can'), k = r.w([[1, 5 + c * 4], [2, 22 + c * 7], [3, 34], [4, 24 - c * 4], [5, 14]]), nu = r.chance(.5);
      let o = r.pick(open), d = r.pick(Object.keys(D.THIEN_DAO)); for (let z = 0; z < 20 && (used.has(o) || ud.has(d)); z++) { o = r.pick(open); d = r.pick(Object.keys(D.THIEN_DAO)); }
      const els = k === 5 ? r.shuffle([0, 1, 2, 3, 4]) : r.some([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], k);
      return { o, d, els, nu, ten: G.genName(r, nu), look: G.genLook(r, nu), wpn: r.chance(.7) ? D.ORIGINS[o].wpn : r.pick(Object.keys(D.WEAPONS)) };
    }, x => { used.add(x.o); ud.add(x.d); return 'mang' + x.o + x.d + x.els.join(''); }));
    return out;
  }
  start(c) {
    const r = this.r, O = D.ORIGINS[c.o], da = D.THIEN_DAO[c.d][2], s = O.st || {}, m = k => this.up(k);
    const L = this.L = {
      v: 1, rs: 0, ten: c.ten, nu: c.nu, look: c.look, o: c.o, dao: c.d, els: c.els, wpn: c.wpn, realm: 0, stage: 0, xp: 0, age: 16, max: 0, menh: O.menh1 ? 1 : 3 + m('menh') + (da.menh || 0), lt: 60 + m('lt') * 150 + (O.lt || 0),
      tam: clamp(60 + (O.tam || 0), 0, 100), nghiep: O.nghiep || 0, cong: (s.cong || 0) + m('cong') * 5, the: (s.the || 0) + m('the') * 6, toc: s.toc || 0, ngo: 20 + (s.ngo || 0) + m('ngo') * 5, duyen: 20 + (s.duyen || 0) + m('duyen') * 5,
      perks: [], skills: [], kho: [], relics: [], khopb: [], pills: {}, duoc: [], thao: [], khang: {}, npc: [], co: {}, log: [], tin: [], bq: 0, ch: 0, doi: m('doi'), map: null, at: 0, shop: null, tick: 0, dead: null, sk: { ev: 0, tran: 0, boss: 0 }, cho: null, ks: this.meta.ks + 1, thoK: (da.tho || 1) * (O.tho || 1) * (1 + m('tho') * .06)
    };
    L.maxMenh = L.menh; L.max = Math.round(D.LIFE[0] * L.thoK);
    const pl = r.shuffle(D.PILL_IDS); for (let i = 0; i < 8; i++) L.duoc.push({ ten: r.pick(D.PL1) + ' ' + r.pick(['Thảo', 'Chi', 'Quả', 'Liên', 'Sâm', 'Đằng', 'Hoa', 'Lan', 'Căn', 'Lộ']), loai: pl[i], el: r.int(0, 4), biet: 0, be: 0 }), L.thao.push(0);
    if (O.thao) this.herbs(O.thao); for (let i = 0; i < (O.biet || 0); i++) L.duoc[i].biet = 1;
    this.addSkill(this.skill({ q: O.skill || 0, el: c.els[0] })); if (O.relic) this.addRelic(this.relic({ q: O.relic }));
    if (O.truoc && this.meta.mo?.skills?.length) this.addSkill({ ...r.pick(this.meta.mo.skills), lv: 0 });
    for (let i = 0; i < (O.perk || 0); i++) L.perks.push(...G.perkChoices(r, L.perks, 1, 20));
    const lk = []; for (let i = 0; i < 6; i++) lk.push(this.genNpc(i)); L.npc = lk;
    if (O.thu) L.npc[0].qh = -45; if (O.xa) L.npc.forEach(n => n.qh -= 15);
    this.newMap(); this.say(`${L.ten} chào đời dưới "${D.THIEN_DAO[L.dao][0]}".`); this.commit(); return L;
  }
  genNpc(id) { const r = this.r, nu = r.chance(.5), b = G.randomBuild(r); return { id, ten: G.genName(r, nu), nu, look: G.genLook(r, nu), tinh: r.pick(D.TINH), el: r.int(0, 9), wpn: b.wpn, lv: (this.L ? power(this.L) : 0) + r.int(0, 3), qh: r.int(-10, 15), song: 1, luan: 0 }; }
  say(t) { this.L.log.unshift([Math.floor(this.L.age), t]); if (this.L.log.length > 80) this.L.log.pop(); }

  // ---------- Sinh vật phẩm không trùng ----------
  luck() { const L = this.L; return clamp((L.duyen - 20) * .5 + L.realm * 4, 0, 60); }
  skill(o = {}) { this.meta.tl.cp++; return this.seen.fresh(() => G.genSkill(this.r, { luck: this.luck(), ...o }), G.skillSig); }
  relic(o = {}) { this.meta.tl.pb++; return this.seen.fresh(() => G.genRelic(this.r, { luck: this.luck(), ...o }), G.relicSig); }
  room(o) { const L = this.L; return this.seen.fresh(() => G.genRoom(this.r, o), G.roomSig); }
  boss(p) { this.meta.tl.boss++; return this.seen.fresh(() => G.genBoss(this.r, { power: p }), G.bossSig); }
  addSkill(s) { const L = this.L; if (L.skills.length < 3) L.skills.push(s); else { L.kho.push(s); if (L.kho.length > 12) L.kho.shift(); } return s; }
  addRelic(b) { const L = this.L; if (L.relics.length < 3) L.relics.push(b); else { L.khopb.push(b); if (L.khopb.length > 12) L.khopb.shift(); } return b; }
  herbs(n) { const L = this.L, g = {}; n = Math.round(n * (dao(L).thao || 1)); for (let i = 0; i < n; i++) { const k = this.r.int(0, 7); L.thao[k]++; g[k] = (g[k] || 0) + 1; } return g; }
  pill(k = null, q = null) { const L = this.L; k = k || this.r.pick(D.PILL_IDS); q = q ?? this.r.w([[0, 40], [1, 34], [2, 18], [3, 4 + this.luck() * .2]]); const id = k + q; L.pills[id] = (L.pills[id] || 0) + 1; return { k, q }; }

  // ---------- Bản đồ ----------
  newMap() {
    const L = this.L, r = this.r, vuc = Math.min(3, Math.floor(L.realm / 2)), pts = [];
    const kinds = ['thon', 'cho', 'tong', 'bi', 'mach', 'duoc', 'mo', 'son', 'an', r.pick(['bi', 'son', 'an', 'thon']), r.pick(['bi', 'mo', 'mach'])];
    for (const k of kinds) { let b = null, bd = -1; for (let i = 0; i < 90; i++) { const p = { x: r.f(.1, .9), y: r.f(.09, .88) }, d = Math.min(1, ...pts.map(q => Math.hypot((q.x - p.x) * 1.0, (q.y - p.y) * 1.15))); if (d > bd) { bd = d; b = p; } } pts.push(b); }
    const ten = () => this.seen.fresh(() => G.placeName(r), x => 'dd' + x);
    L.map = { vuc, seed: Math.floor(r.next() * 4e9), pal: r.int(0, 5), ten: ten() + ' ' + D.VUC[vuc], loc: kinds.map((k, i) => ({ id: i, k, ten: ten() + ' ' + r.pick(D.LOC[k].suf), x: pts[i].x, y: pts[i].y, dg: r.int(0, 2), het: 0, mark: null })) };
    if (this.meta.mo && !L.co.mo && this.r.chance(vuc ? .6 : .35)) { const m = L.map.loc.find(l => l.k === 'mo'); m.ten = 'Mộ ' + this.meta.mo.ten; m.xua = 1; }
    L.at = 0; L.shop = null; this.mark(); this.mark();
  }
  mark() { const l = this.L.map.loc.filter(x => !x.mark); if (l.length) this.r.pick(l).mark = { k: this.r.w([['ky', 5], ['bao', 2], ['tinhanh', 3], ['thuong', 1.4]]), t: this.r.int(3, 5) }; }
  travel(id) {
    const L = this.L, a = L.map.loc[L.at], b = L.map.loc[id], d = Math.hypot(a.x - b.x, a.y - b.y); L.at = id; if (id === a.id) return null;
    const foe = L.npc.find(n => n.song && n.qh <= -40);
    if (foe && this.r.chance(.16)) return { phuc: foe }; if (this.r.chance(d * .13)) return { phuc: null }; return null;
  }
  // thời gian trôi: n phần
  pass(n = 1) {
    const L = this.L, r = this.r; if (dao(L).thoi && n > 0) n = r.int(0, 2) * n; const news = [];
    L.age += n * D.TICK[L.realm]; L.tick += n; if (dao(L).tam) L.tam = clamp(L.tam + dao(L).tam * n, 0, 100);
    for (let i = 0; i < Math.max(1, Math.round(n)); i++) {
      for (const l of L.map.loc) { if (l.mark && --l.mark.t <= 0) l.mark = null; if (l.het > 0 && --l.het === 0 && l.k !== 'mach') l.ten = this.seen.fresh(() => G.placeName(r), x => 'dd' + x) + ' ' + r.pick(D.LOC[l.k].suf); }
      if (r.chance(.5)) this.mark();
      for (const p of L.npc) if (p.song) { if (r.chance(.3) && p.lv < power(L) + 4) p.lv++; }
      if (r.chance(.45)) { const a = L.npc.filter(p => p.song); if (a.length > 1) { const [x, y] = r.some(a, 2); if (r.chance(.09) && a.length > 3 && x.qh < 60) { x.song = 0; news.push(r.pick(NEWS_CHET).replaceAll('{x}', x.ten)); L.npc.push(this.genNpc(L.npc.length)); } else { const t = this.newsLine(x, y); if (t) news.push(t); } } }
      if (L.shop && --L.shop.t <= 0) L.shop = null;
    }
    for (const t of news) { L.tin.unshift([Math.floor(L.age), t]); if (L.tin.length > 30) L.tin.pop(); }
    if (L.age >= L.max) L.dead = 'tho'; return news;
  }
  newsLine(x, y) { const L = this.L; L.tinDung ||= []; const p = NEWS.map((_, i) => i).filter(i => !L.tinDung.includes(i)); if (!p.length) { L.tinDung = []; return null; } const i = this.r.pick(p); L.tinDung.push(i); return NEWS[i].replaceAll('{x}', x.ten).replaceAll('{y}', y.ten); }

  // ---------- Tu vi & hậu quả ----------
  tu(v) { const L = this.L; if (v > 0) v *= (dao(L).tu || 1) * (1 + clamp((L.ngo - 20 - L.realm * 5) / 220, -.15, .45)); L.xp = clamp(L.xp + v, 0, 100); return Math.round(v); }
  canUp() { return this.L.xp >= 99.5; }
  meditate() {
    const L = this.L, l = L.map.loc[L.at], base = 24 * (l.k === 'mach' ? 1.5 : 1) * (dao(L).quan || 1) * LINHCAN[L.els.length][1] * (.6 + L.tam / 125) * [1, .8, .58, .4, .28][Math.min(4, L.bq)];
    const news = this.pass(1); if (L.dead) return { v: 0, news }; L.bq++; const v = this.tu(base); this.say(`Bế quan tại ${l.ten}, tu vi +${v}%.`); return { v, news };
  }
  stat(k) { const L = this.L, b = 20 + L.realm * 6; return k === 'ngo' || k === 'duyen' ? L[k] + L.realm * 3 : k === 'tam' ? L.tam * .5 + L.realm * 6 - 8 : b + L[k] * .55; }
  chance(chk) { const L = this.L, [k, d] = chk.split(':'); return clamp(.58 + (this.stat(k) - (20 + L.realm * 6 + +d)) / 55 + (dao(L).co || 0), .1, .95); }
  apply(fx, npcId = null) {
    const L = this.L, r = this.r, o = [], add = (t, good = 1, item = null) => o.push({ t, good, item }), sg = v => (v > 0 ? '+' : '−') + Math.abs(v);
    for (const k in fx) {
      let v = fx[k];
      if (k === 'tu') { v = this.tu(v * (v > 0 ? dao(L).ngo || 1 : 1)); add(`Tu vi ${sg(v)}%`, v > 0); }
      else if (k === 'lt') { v = Math.round(v * ltk(L) * (v > 0 ? dao(L).lt || 1 : 1)); if (v < -1) v = -Math.min(L.lt, -v); L.lt = Math.max(0, L.lt + v); if (v) add(`Linh thạch ${sg(v)}`, v > 0); }
      else if (k === 'cong' || k === 'the' || k === 'toc') { L[k] += v; add(`${{ cong: 'Công kích', the: 'Máu tối đa', toc: 'Tốc độ' }[k]} ${sg(v)}%`, v > 0); }
      else if (k === 'ngo' || k === 'duyen') { L[k] += v; add(`${k === 'ngo' ? 'Ngộ tính' : 'Cơ duyên'} ${sg(v)}`, v > 0); }
      else if (k === 'tam') { L.tam = clamp(L.tam + v, 0, 100); add(`Tâm cảnh ${sg(v)}`, v > 0); }
      else if (k === 'nghiep') { if (v > 0) v *= dao(L).nghiep || 1; L.nghiep = clamp(L.nghiep + v, -100, 150); add(`Nghiệp lực ${sg(v)}`, v < 0); }
      else if (k === 'tho') { const y = Math.abs(v) * D.TICK[L.realm]; if (v > 0) { L.max += y; add(`Thọ nguyên +${y} năm`); } else { L.age += y; add(`Trôi qua ${y} năm`, 0); if (L.age >= L.max) L.dead = 'tho'; } }
      else if (k === 'menh') { L.menh = Math.min(L.menh + v, L.maxMenh + 1); add(`Mệnh hồn ${sg(v)}`, v > 0); }
      else if (k === 'cp') { const s = this.addSkill(this.skill({ minq: v, el: r.chance(.45) ? r.pick(L.els) : null })); add('Công pháp: ' + s.ten, 1, { k: 'cp', ...s }); }
      else if (k === 'pb') { const b = this.addRelic(this.relic({ minq: v })); add('Pháp bảo: ' + b.ten, 1, { k: 'pb', ...b }); }
      else if (k === 'dan') { for (let i = 0; i < v; i++) { const p = this.pill(); add(`${D.PILLS[p.k][0]} (${D.PQ[p.q]})`); } }
      else if (k === 'thao') { const g = this.herbs(v); for (const i in g) add(`${L.duoc[i].ten} ×${g[i]}`); }
      else if (k === 'up') { for (let i = 0; i < v; i++) { const s = r.pick(L.skills.filter(s => (s.lv || 0) < 5)); if (s) { s.lv = (s.lv || 0) + 1; add(`${s.ten} lên tầng ${s.lv + 1}`); } } }
      else if (k === 'dt') { if (typeof v === 'string') { if (L.perks.filter(p => p === v).length < D.PERKS[v].max) { L.perks.push(v); add('Đạo tâm: ' + D.PERKS[v].ten); } } else L.ngoDao = (L.ngoDao || 0) + 1, add('Ngộ đạo: được chọn đạo tâm'); }
      else if (k === 'qh') { const p = L.npc[npcId] || r.pick(L.npc.filter(n => n.song)); if (p) { p.qh = clamp(p.qh + v, -100, 100); add(`${p.ten} ${sg(v)} giao tình`, v > 0); } }
      else if (k === 'co') L.co[v] = 1;
    }
    return o;
  }

  // ---------- Kỳ ngộ ----------
  event() {
    const L = this.L, r = this.r; const news = this.pass(1); if (L.dead) return { news }; L.bq = Math.max(0, L.bq - 2); L.sk.ev++; this.meta.tl.ev++;
    const a = L.npc.filter(n => n.song && n.qh > -40), n = a.length ? r.pick(a) : null, nu = r.chance(.5);
    const V = { a: n?.ten, aid: n?.id, b: G.genName(r, nu), p: r.chance(.6) ? L.map.loc[L.at].ten : G.placeName(r), k: r.pick(D.BEAST_ADJ).toLowerCase() + ' ' + r.pick(D.AI[r.pick(D.AI_IDS)].w).toLowerCase(), e: D.EL[r.int(0, 9)].ten };
    const ev = drawEvent(r, L, this.seen, V); ev.news = news; L.cho = { k: 'ev', ev }; this.commit(); return ev;
  }
  choose(ev, i) {
    const c = ev.c[i], ok = !c[1] || this.r.chance(this.chance(c[1])), fx = { ...(ok ? c[3] : c[5]) }, danh = fx.danh; delete fx.danh;
    const base = danh ? 0 : ok ? 16 : 9; if (!danh) fx.tu = (fx.tu || 0) + (fx.tu < 0 ? 0 : base); this.L.cho = null;
    const chips = this.apply(fx, ev.npc); this.say(`${ev.t}: ${c[0].toLowerCase()}${c[1] ? ok ? ' (thành)' : ' (hỏng)' : ''}.`); this.commit();
    return { ok, chk: c[1], text: ok ? c[2] : c[4], chips, danh, npc: ev.npc };
  }

  // ---------- Trận chiến ----------
  build(extra = {}) {
    const L = this.L; return { ten: L.ten, look: L.look, wpn: L.wpn, el: L.els[0], skills: L.skills.map(s => ({ ...s, lv: (s.lv || 0) + (L.els.includes(s.el) ? 1 : 0) })), relics: L.relics, perks: L.perks, bonus: { cong: L.cong + (dao(L).ma ? Math.max(0, L.nghiep) * .2 : 0), the: L.the, toc: L.toc }, lv: power(L), ...extra };
  }
  mods() { const d = dao(this.L); return { ehp: d.ehp || 1, nghich: d.nghich || 0 }; }
  foe(lvk = 0, src = null, skills = 2) {
    const r = this.r, L = this.L, b = src || G.randomBuild(r), q = clamp(Math.floor(L.realm / 2) + (r.chance(.3) ? 1 : 0), 0, 4), sk = [];
    if (src?.skills?.length) sk.push(...src.skills); else for (let i = 0; i < skills; i++) sk.push(this.skill({ q }));
    return { ten: b.ten, look: b.look, wpn: b.wpn, el: b.el, skills: sk, relics: [], perks: [], bonus: {}, lv: power(L) + lvk };
  }
  // trận từ kỳ ngộ
  eventFight(d, npc) {
    const L = this.L, lv = power(L), N = L.npc[npc]; let room, ten;
    if (d.kind === 'yeu') { const b = this.boss(0); room = G.genRoom(this.r, { lv, obj: 'boss', boss: b }); room.bossK = .62; ten = b.ten; }
    else {
      const l = []; for (let i = 0; i < (d.n || 1); i++) l.push(d.kind === 'bong' ? { ...this.build(), ten: 'Bóng của ' + L.ten, hpK: 13, perks: [], relics: [], bonus: {} } : d.kind === 'ban' && N ? this.foe(0, { ...N, skills: null }) : this.foe(0));
      l.forEach(x => x.hpK = (x.hpK || 14) / (l.length > 1 ? 1.5 : 1)); room = G.genRoom(this.r, { lv, obj: 'guong' }); room.duel = l; ten = l.map(x => x.ten).join(', ');
    }
    return { ten, rooms: [room], thuong: d.thuong || {}, npc, kind: 'ev', tuTran: 14 };
  }
  hunts() { // 3 lựa chọn săn yêu
    const L = this.L, out = []; for (let i = 0; i < 3; i++) { const dg = i, room = this.room({ lv: power(L) + dg }); const th = this.r.pick([{ lt: 60 }, { thao: 4 }, { dan: 1 }, { cong: 2 }, { the: 2 }, { up: 1 }]); const k = 1 + dg * .55; const t = {}; for (const a in th) t[a] = Math.max(1, Math.round(th[a] * k)); if (dg === 2) t[this.r.pick(['cp', 'pb'])] = 0; out.push({ ten: this.huntName(room), rooms: [room], thuong: { ...t, tu: 20 + dg * 10 }, kind: 'san', dg, tuTran: 0 }); } return out;
  }
  huntName(o) { const f = o.foes[0].ten, r = this.r; return ({ diet: ['Dẹp ổ', 'Quét sạch bầy'], sinhton: ['Cầm chân đàn', 'Trụ vững trước'], hotran: ['Giữ linh trụ khỏi', 'Chặn đường'], hai: ['Hái thuốc giữa bầy', 'Cướp dược viên của'], pha: ['Phá trận của', 'Đập trận nhãn của'], duoi: ['Truy bắt Đạo Bảo Thú, coi chừng', 'Đoạt lại bảo vật từ'], dan: ['Dẫn linh qua lãnh địa', 'Khai mạch giữa bầy'] })[o.obj][r.int(0, 1)] + ' ' + f; }
  quest() { const L = this.L, room = this.room({ lv: power(L) + this.r.int(0, 1) }), n = this.r.int(0, 3); return { ten: this.huntName(room), rooms: [room], thuong: { lt: 70, tu: 24, ...(n === 0 ? { dan: 1 } : n === 1 ? { thao: 3 } : n === 2 ? { duyen: 1 } : { ngo: 1 }) }, ch: this.r.int(2, 3), kind: 'nv', tuTran: 0 }; }
  // chuỗi bí cảnh: mỗi chặng chọn 1 trong 2-3 cửa
  realmRun(loc) {
    const L = this.L, lv = power(L) + loc.dg - (L.realm < 1 ? 1 : 0), mo = loc.k === 'mo'; const n = mo ? 2 : 3 + (L.realm > 2 ? 1 : 0);
    const run = { ten: loc.ten, loc: loc.id, i: 0, n, lv: Math.max(0, lv), hp: 1, loot: {}, kind: 'run', mo, xua: loc.xua || 0, doors: null, items: [] }; this.doors(run); return run;
  }
  doors(run) {
    const r = this.r, last = run.i >= run.n; if (last) {
      let room; if (run.xua && this.meta.mo) { room = G.genRoom(r, { lv: run.lv, obj: 'guong', biome: 3 }); room.duel = [{ ...this.meta.mo, hpK: 24, perks: [], relics: [], bonus: {} }]; run.doors = [{ room, ten: this.meta.mo.ten, th: 'xua', big: 1 }]; }
      else { room = this.room({ lv: run.lv, obj: 'boss', boss: this.boss(Math.floor(this.L.realm / 3)) }); run.doors = [{ room, ten: room.boss.ten, th: 'trum', big: 1 }]; } return;
    }
    const T = r.some(run.mo ? ['pb', 'cp', 'lt', 'hoi'] : ['lt', 'cp', 'pb', 'dan', 'tu', 'hoi', 'thao', 'up'], r.chance(.6) ? 3 : 2); run.doors = T.map(th => { const room = this.room({ lv: run.lv }); return { room, ten: this.huntName(room), th }; });
  }
  doorReward(run, d, res) {
    const k = res.bonus === false ? 0 : 1, m = { lt: { lt: 70 }, cp: { cp: 0 }, pb: { pb: 0 }, dan: { dan: 1 }, tu: { tu: 28 }, hoi: {}, thao: { thao: 4 }, up: { up: 1 }, trum: { [run.mo ? 'pb' : 'cp']: 1 + Math.floor(this.L.realm / 4), tu: 38, lt: 120, dan: 1 }, xua: { tu: 45, lt: 100 } }[d.th];
    const fx = k ? { ...m } : {}; if (!d.big) fx.tu = (fx.tu || 0) + 11; if (d.th === 'hoi') run.hp = Math.min(1, run.hp + .55);
    const c = this.win(fx, res); if (d.th === 'xua') { const mo = this.meta.mo; if (mo.relicsX?.length) { const b = this.addRelic({ ...this.r.pick(mo.relicsX) }); c.push({ t: 'Di vật: ' + b.ten, good: 1, item: { k: 'pb', ...b } }); } else if (mo.skills.length) { const s = this.addSkill({ ...this.r.pick(mo.skills), lv: 0 }); c.push({ t: 'Di vật: ' + s.ten, good: 1, item: { k: 'cp', ...s } }); } this.L.co.mo = 1; this.meta.mo = null; } return c;
  }
  win(fx, res, npc = null) {
    const L = this.L; fx = { ...fx }; if (fx.tu) fx.tu = fx.tu * (dao(L).chien || 1); const gold = Math.round((res.gold || 0) * 5 * (dao(L).loot || 1)); if (gold) fx.lt = (fx.lt || 0) * (dao(L).loot || 1) + gold; L.sk.tran++; L.bq = Math.max(0, L.bq - 1); const c = this.apply(fx, npc); this.commit(); return c;
  }
  // nga = gục ngã (mất mệnh hồn); nếu chỉ hỏng mục tiêu thì mất thời gian và tâm cảnh
  lose(why, nga = 1) { const L = this.L; if (nga) L.menh--; L.tam = clamp(L.tam - (nga ? 10 : 5), 0, 100); this.pass(1); this.say(nga ? `Gục ngã: ${why}. Còn ${Math.max(0, L.menh)} mệnh hồn.` : `Không thành: ${why}.`); if (L.menh <= 0 && !L.dead) L.dead = 'tran'; this.commit(); }

  // ---------- Đột phá ----------
  minorUp() { const L = this.L; if (!this.canUp() || L.stage >= 2) return false; L.xp = 0; L.stage++; L.ngoDao = (L.ngoDao || 0) + 1; this.say(`Đột phá ${D.realmName(L.realm, L.stage)}.`); this.commit(); return true; }
  perkOffer() { const n = 3 + this.up('chon'), sig = x => 'dt' + x.slice().sort().join(''); return this.seen.fresh(() => G.perkChoices(this.r, this.L.perks, n, this.luck()), sig, 20); }
  takePerk(p) { this.L.perks.push(p); this.L.ngoDao = Math.max(0, (this.L.ngoDao || 1) - 1); this.say('Ngộ ra đạo tâm: ' + D.PERKS[p].ten + '.'); this.commit(); }
  trial() { // chuẩn bị đại kiếp, lưu lại để không đổi được bằng cách tải lại trang
    const L = this.L; if (L.kiep) return L.kiep; const r = this.r, lv = power(L), last = L.realm === 7, rooms = [], parts = [];
    const extra = (dao(L).kiep || 0) + (L.nghiep > 40 ? 1 : 0) - (L.nghiep < -40 ? 1 : 0); let kind = L.realm === 0 ? 'kiep' : r.w([['kiep', 5], ['tamma', L.tam < 40 ? 5 : 2], ['nhan', 2.2]]); if (L.kiepT === kind && kind !== 'kiep') kind = 'kiep'; if (last) kind = 'cuoi';
    const mk = () => { const k = this.seen.fresh(() => G.genKiep(r, L.realm, extra), G.kiepSig); return { ...G.genRoom(r, { lv, obj: 'kiep', kiep: k, haz: 'khong' }), W: 1150, H: 1150 }; };
    const dl = (b, k) => { const o = G.genRoom(r, { lv, obj: 'guong' }); b.forEach(x => x.hpK = k); o.duel = b; return o; };
    if (kind === 'kiep' || last) { const o = mk(); rooms.push(o); parts.push(`${D.KIEP_TEN[o.kiep.el]}, ${o.kiep.w.length} đợt`); }
    if (kind === 'tamma') { rooms.push(dl([{ ...this.build(), ten: 'Tâm Ma', perks: [], relics: [], bonus: {} }], 19)); parts.push('Tâm Ma Kiếp: đối mặt chính mình'); }
    if (kind === 'nhan') { const f = L.npc.filter(n => n.song && n.qh < 0).sort((a, b) => a.qh - b.qh)[0]; const l = [this.foe(0, f ? { ...f, skills: null } : null), this.foe(0)]; rooms.push(dl(l, 11)); parts.push(`Nhân Kiếp: ${l.map(x => x.ten).join(' và ')} tới cản đường`); }
    if (last) { const b = this.boss(2); b.ten = 'Thiên Đạo Hóa Thân'; const o = G.genRoom(r, { lv, obj: 'boss', boss: b, biome: 9 }); o.bossK = 1.35; rooms.push(o); parts.push('Trấn áp Thiên Đạo Hóa Thân'); }
    L.kiepT = kind; L.kiep = { kind, rooms, parts, extra }; this.commit(); return L.kiep;
  }
  trialBuild(ho) { const L = this.L, lu = L.npc.find(n => n.song && n.qh >= 90); return this.build({ hokiep: (ho ? .3 + ho.q * .15 : 0) + (lu ? .25 : 0) + (L.nghiep < -20 ? .1 : 0) }); }
  useHo() { const L = this.L; for (let q = 3; q >= 0; q--) if (L.pills['ho' + q]) { L.pills['ho' + q]--; return { q }; } return null; }
  majorUp(tinh = 0) {
    const L = this.L, old = L.realm; L.realm++; L.stage = 0; L.xp = 0; L.kiep = null; L.khang = {}; L.bq = 0; L.doi = this.up('doi'); const c = [];
    if (tinh) c.push(...this.apply({ cong: tinh * 2, the: tinh * 2 })); L.tam = clamp(L.tam + 15, 0, 100);
    if (L.realm >= 8) { L.dead = 'phi'; this.say('Phá không phi thăng.'); this.commit(); return c; }
    L.max += Math.round((D.LIFE[L.realm] - D.LIFE[old]) * L.thoK); if (L.menh < L.maxMenh) { L.menh++; c.push({ t: 'Mệnh hồn +1', good: 1 }); } L.ngo += 3; L.duyen += 3; L.ngoDao = (L.ngoDao || 0) + 1; this.say(`Độ kiếp thành công, bước vào ${D.REALMS[L.realm]}!`);
    c.push({ t: `Thọ nguyên tối đa ${L.max} năm`, good: 1 }); if (L.realm % 2 === 0) { this.newMap(); c.push({ t: `Mở ra ${L.map.ten}`, good: 1 }); } this.commit(); return c;
  }
  trialFail() { const L = this.L; L.xp = 45; L.kiep = null; this.lose('độ kiếp'); }
  treasure() { const L = this.L, a = []; for (let i = 0; i < 3; i++) a.push(i === 1 || this.r.chance(.35) ? { k: 'pb', ...this.relic({ minq: clamp(Math.floor(L.realm / 2), 0, 3) }) } : { k: 'cp', ...this.skill({ minq: clamp(Math.floor(L.realm / 2), 0, 3), el: i === 0 ? this.r.pick(L.els) : null }) }); return a; }

  // ---------- Phường thị, luyện đan, kho đồ ----------
  market() {
    const L = this.L, r = this.r; if (L.shop) return L.shop; const k = ltk(L) * (dao(L).gia || 1), it = [], P = v => Math.round(v * k * r.f(.8, 1.25));
    for (let i = 0; i < 2; i++) { const s = this.skill(); it.push({ k: 'cp', o: s, g: P(90 + s.q * 95) }); } { const b = this.relic(); it.push({ k: 'pb', o: b, g: P(110 + b.q * 105) }); }
    for (let i = 0; i < 3; i++) { const kk = r.pick(D.PILL_IDS), q = r.int(0, 2); it.push({ k: 'dan', o: { k: kk, q }, g: P(45 + q * 40) }); } it.push({ k: 'thao', o: { n: 5 }, g: P(45) });
    if (L.menh < L.maxMenh) it.push({ k: 'menh', o: {}, g: P(330) }); it.push({ k: 'tin', o: {}, g: P(35) }); it.push({ k: 'la', o: {}, g: P(75) });
    L.shop = { t: 5, it }; this.commit(); return L.shop;
  }
  buy(i) {
    const L = this.L, s = L.shop.it[i]; if (!s || s.b || L.lt < s.g) return null; L.lt -= s.g; s.b = 1; let c = [];
    if (s.k === 'cp') this.addSkill(s.o); if (s.k === 'pb') this.addRelic(s.o); if (s.k === 'dan') this.pill(s.o.k, s.o.q); if (s.k === 'thao') c = this.apply({ thao: 5 }); if (s.k === 'menh') L.menh++;
    if (s.k === 'tin') { this.mark(); this.mark(); this.mark(); } if (s.k === 'la') c = this.apply(this.r.pick([{ cp: 1 }, { pb: 1 }, { lt: 160 }, { tam: -5 }, { dan: 2 }, { up: 1 }, { duyen: 3 }, { thao: 8 }])); this.commit(); return c;
  }
  brew(a, b, score) { // score 0..1 từ trò canh lửa
    const L = this.L, A = L.duoc[a], B = L.duoc[b]; if (L.thao[a] < 1 || L.thao[b] < (a === b ? 2 : 1)) return null; L.thao[a]--; L.thao[b]--;
    let q = score > .82 ? 2 : score > .55 ? 1 : score > .25 ? 0 : -1, note = ''; const sinh = SINH[B.el] === A.el, khac = D.KHAC[B.el].includes(A.el);
    if (sinh) { q++; note = `${B.ten} tương sinh, dược lực tăng một bậc.`; } else if (khac) { q--; note = `${B.ten} tương khắc, dược lực giảm một bậc.`; } else note = 'Dược tính hai vị không ảnh hưởng nhau.'; const n = a === b ? 2 : 1; A.biet = 1; A.be = B.be = 1;
    if (q < 0) { this.commit(); return { fail: 1, note }; } q = Math.min(3, q); for (let i = 0; i < n; i++) this.pill(A.loai, q); this.commit(); return { k: A.loai, q, n, note };
  }
  eat(k, q) {
    const L = this.L, id = k + q; if (!L.pills[id] || k === 'ho') return null; L.pills[id]--; const m = Math.pow(.78, L.khang[k] || 0) * (dao(L).dan || 1); L.khang[k] = (L.khang[k] || 0) + 1; const v = x => Math.max(1, Math.round(x * m));
    const c = this.apply({ tu: { tu: v(18 + 12 * q) }, tam: { tam: v(12 + 9 * q) }, the: { the: v(3 + 2 * q) }, cong: { cong: v(3 + 2 * q) }, toc: { toc: v(2 + q) }, tho: { tho: v(1 + q) }, ngo: { ngo: v(2 + q) } }[k]); this.commit(); return c;
  }
  refineCost(s) { return Math.round(70 * (1 + (s.lv || 0)) * ltk(this.L)); }
  refine(s) { const g = this.refineCost(s); if (this.L.lt < g || (s.lv || 0) >= 5) return false; this.L.lt -= g; s.lv = (s.lv || 0) + 1; this.commit(); return true; }
  fuseCost() { return Math.round(60 * ltk(this.L)); }
  fuse(base, mat) { // dung luyện: công pháp phụ hiến một đặc tính cho công pháp chính
    const L = this.L, g = this.fuseCost(); if (L.lt < g) return null; const pool = mat.m.filter(m => !base.m.includes(m)), i = L.kho.indexOf(mat); if (i < 0) return null; L.lt -= g; L.kho.splice(i, 1); let m = null;
    if (pool.length) { m = this.r.pick(pool); if (base.m.length >= 4) base.m.splice(this.r.int(0, 3), 1); base.m.push(m); this.seen.add(G.skillSig(base)); } else base.lv = Math.min(5, (base.lv || 0) + 1); this.commit(); return { m };
  }
  sell(list, i) { const L = this.L, x = L[list][i]; if (!x) return 0; const v = Math.round((25 + x.q * 32) * ltk(L)); L[list].splice(i, 1); L.lt += v; this.commit(); return v; }

  // ---------- Kết thúc một kiếp ----------
  score() { const L = this.L; return L.realm * 300 + L.stage * 100 + L.sk.ev * 12 + L.sk.tran * 15 + (L.dead === 'phi' ? 3000 : 0); }
  points() { const L = this.L; return Math.max(1, Math.round(L.realm * 1.6 + L.stage * .5 + L.sk.tran * .08) + (L.dead === 'phi' ? 12 : 0)); }
  ending() {
    const L = this.L, n = L.nghiep, lu = L.npc.find(x => x.song && x.qh >= 90);
    if (L.dead === 'phi') { if (lu) return ['Song Phi', `${L.ten} nắm tay ${lu.ten} bước qua cổng trời. Người đời sau tranh cãi mãi xem ai dắt ai.`]; if (n > 60) return ['Ma Tôn Phá Thiên', 'Cổng trời không mở. Bạn đập nó ra.']; if (n < -50) return ['Thánh Nhân Độ Thế', 'Bạn dừng ở cổng trời một khắc, để lại một ngọn đèn cho người đi sau.']; if (L.npc.every(x => !x.song || x.qh < 0)) return ['Cô Độc Chân Tiên', 'Trên trời rất rộng. Rất yên. Bạn thỉnh thoảng nhìn xuống.']; if (L.tam > 85) return ['Tiêu Dao Tiên', 'Bạn lên trời xem một vòng, rồi quay về tiệm bánh bao trên núi.']; return ['Phi Thăng', 'Mây khép lại sau lưng bạn. Dưới kia, có đứa trẻ chỉ tay lên trời.']; }
    if (L.dead === 'tho') return [L.tam > 70 ? 'Thọ Chung Chính Tẩm' : 'Đèn Cạn Dầu', L.tam > 70 ? 'Bạn ra đi trong một chiều nắng, thấy mình đã sống đủ.' : 'Còn thiếu một chút nữa thôi. Ai cũng nói vậy.'];
    return ['Hồn Phi Phách Tán', 'Mệnh hồn cuối cùng tắt. Nhưng luân hồi chưa bao giờ hỏi ý ai.'];
  }
  finish() {
    const L = this.L, M = this.meta, d = this.points(), e = this.ending(); M.diem += d; M.ks++; if (L.dead === 'phi') M.tl.phi++; M.best = Math.max(M.best, this.score());
    const b = this.build(); M.mo = { ten: L.ten, look: L.look, wpn: L.wpn, el: b.el, skills: L.skills.map(s => ({ ...s })), relicsX: L.relics.map(x => ({ ...x })) };
    M.kiep.unshift({ ten: L.ten, look: L.look, r: L.realm, s: L.stage, age: Math.floor(L.age), e: e[0], sc: this.score(), o: L.o, d: L.dao }); M.kiep = M.kiep.slice(0, 30); this.L = null; return { d, e };
  }
  buyMeta(k) { const M = this.meta, u = D.META[k], n = this.up(k), g = u[3] + n * Math.ceil(u[3] / 2); if (n >= u[2] || M.diem < g) return false; M.diem -= g; M.up[k] = n + 1; return true; }
}
export const metaCost = (M, k) => { const u = D.META[k], n = M.up[k] || 0; return n >= u[2] ? null : u[3] + n * Math.ceil(u[3] / 2); };
