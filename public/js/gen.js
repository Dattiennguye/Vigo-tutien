// Bộ sinh nội dung: công pháp, pháp bảo, yêu thú, trùm, trận địa, thiên kiếp, nhân vật
import * as D from './data.js';
import { clamp } from './rng.js';

const gradeRoll = (r, luck = 0) => r.w([[0, Math.max(5, 46 - luck)], [1, 32], [2, 15 + luck * .35], [3, 5 + luck * .2], [4, 1.2 + luck * .09]]);

export function genSkill(r, { q = null, luck = 0, el = null, minq = 0 } = {}) {
  q = q ?? Math.max(minq, gradeRoll(r, luck));
  const f = r.pick(D.FORM_IDS);
  if (el === null) el = r.int(0, 9);
  const bad = { thiem: ['nay', 'day'], thuan: ['tach', 'nay', 'da'], tram: ['nay', 'tach', 'da'], hoan: ['nay', 'tach', 'da'], linh: ['nay', 'tach'], quang: ['nay', 'tach'], tran: ['nay', 'tach', 'xuyen'], uyen: ['nay', 'tach', 'xuyen', 'day'], vu: ['nay', 'tach', 'xuyen'], phu: ['nay', 'tach', 'xuyen'], lien: ['nay', 'tach'], luan: ['nay', 'tach'] }[f] || [];
  const m = r.some(D.MOD_IDS.filter(x => !bad.includes(x)), [1, 1, 2, 2, 3][q]);
  const w = D.EL[el].w[r.int(0, 5)], fn = r.pick(D.FORMS[f].ten);
  const ten = [m[0] === 'lon' || m[0] === 'nhanh' ? '' : D.MODS[m[0]].w, w, (m.includes('lon') ? 'Đại ' : '') + fn].filter(Boolean).join(' ');
  return { ten, el, f, m, q, lv: 0 };
}
export const skillSig = s => 'cp' + s.el + s.f + s.m.slice().sort().join('');
export function skillDesc(s) {
  const f = D.FORMS[s.f];
  const d = s.m.map(m => D.MODS[m].mo).join('; ');
  return `${f.mo}.${d ? ` ${d[0].toUpperCase()}${d.slice(1)}.` : ''}`;
}
export const skillCd = (s, S) => D.FORMS[s.f].cd * (s.m.includes('nhanh') ? .72 : 1) * (S ? S.cd : 1);

export function genRelic(r, { q = null, luck = 0, minq = 0 } = {}) {
  q = q ?? Math.max(minq, gradeRoll(r, luck));
  const t = r.pick(Object.keys(D.TRIG)), e = r.pick(Object.keys(D.RELFX)), el = r.int(0, 9);
  const st = r.pick(['hp', 'atk', 'crit', 'arm', 'spd', 'cd']);
  return { ten: `${D.TRIG[t].w} ${D.EL[el].w[r.int(0, 5)]} ${D.RELFX[e].w}`, t, e, el, q, st };
}
export const relicSig = b => 'pb' + b.t + b.e + b.el + b.st;
const RST = { hp: ['máu', 5, '%'], atk: ['công kích', 4, '%'], crit: ['bạo kích', 3, '%'], arm: ['giáp', 8, ''], spd: ['tốc độ', 3, '%'], cd: ['tốc độ hồi chiêu', 3, '%'] };
export const relicDesc = b => `${D.TRIG[b.t].mo}: ${D.RELFX[b.e].mo} (${D.EL[b.el].ten}). +${RST[b.st][1] * (b.q + 1)}${RST[b.st][2]} ${RST[b.st][0]}.`;

export function genLook(r, nu = null) {
  return {
    nu: nu ?? r.chance(.5), toc: r.int(0, 5), mt: r.pick(['#1d1b22', '#2b2320', '#e8e6ee', '#6b3a2c', '#3a4470', '#8c2f39']), da: r.pick(['#f6d8bd', '#eec39e', '#d9a178', '#fbe6d4']),
    ao: r.pick(['#e9efe9', '#3e6fa8', '#a83e4b', '#3f8f6b', '#6a4f9e', '#c98a3a', '#39424f', '#d77fa1', '#2f8a94']), ao2: r.pick(['#d8b25a', '#f1f1f1', '#20303a', '#b8423c', '#7fc6b0']), non: r.chance(.18)
  };
}
export function genName(r, nu) { return r.pick(D.HO) + ' ' + r.pick(nu ? D.TEN_NU : D.TEN_NAM); }
export const placeName = r => r.pick(D.PL1) + ' ' + r.pick(D.PL2);

const BODY = ['tron', 'bau', 'dai', 'khoi', 'gai', 'giot'];
export function genEnemy(r, ai = null, el = null) {
  ai = ai || r.pick(D.AI_IDS); if (el === null) el = r.int(0, 9);
  const base = D.EL[el];
  return {
    ai, el, ten: r.pick(D.BEAST_ADJ) + ' ' + r.pick(D.AI[ai].w),
    look: { b: r.pick(BODY), sung: r.int(0, 4), mat: r.int(1, 4), duoi: r.int(0, 3), tai: r.int(0, 2), vay: r.chance(.35), c: base.mau, sac: r.int(0, 3) }
  };
}
export function genBoss(r, { power = 0 } = {}) {
  const el = r.int(0, 9), e = genEnemy(r, r.pick(['lao', 'huc', 'giap', 'ban']), el);
  const pats = r.some(Object.keys(D.BOSS_PAT), clamp(3 + power, 3, 5));
  const el2 = r.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== el)), aff = r.pick(D.AFFIX);
  return { ...e, el2, pats, aff, boss: 1, ten: `${D.EL[el].w[r.int(0, 5)]} ${e.ten.split(' ').slice(-1)[0]} ${r.pick(D.BOSS_TITLE)}` };
}
export const bossSig = b => 'tr' + b.el + b.el2 + b.pats.slice().sort().join('') + b.aff;

function obstacles(r, W, H, kind) {
  const o = [], n = r.int(3, 9), lay = r.int(0, 4);
  for (let i = 0; i < n; i++) {
    let x, y; const a = i / n * 6.283 + .3;
    if (lay === 0) { x = r.f(.12, .88) * W; y = r.f(.12, .88) * H; }
    else if (lay === 1) { x = W / 2 + Math.cos(a) * W * .3; y = H / 2 + Math.sin(a) * H * .3; }
    else if (lay === 2) { x = W * (i % 2 ? .28 : .72); y = H * (.18 + .64 * i / n); }
    else if (lay === 3) { x = W * (.15 + .7 * i / n); y = H * (.25 + .5 * (i % 3) / 2); }
    else { x = W / 2 + Math.cos(a * 2) * W * .15 * (1 + i / 3); y = H / 2 + Math.sin(a * 2) * H * .15 * (1 + i / 3); }
    const rr = r.f(22, 46);
    if (Math.hypot(x - W / 2, y - H / 2) < 130 || x < 60 || y < 60 || x > W - 60 || y > H - 60) continue;
    o.push({ x: Math.round(x), y: Math.round(y), r: Math.round(rr) });
  }
  return o;
}

let lastObj = '';
export function genRoom(r, { lv = 0, obj = null, boss = null, foes = null, muts = null, haz = null, kiep = null, waves = null, biome = null } = {}) {
  if (!obj) { const pool = ['diet', 'diet', 'sinhton', 'hotran', 'hai', 'pha', 'duoi', 'dan'].filter(x => x !== lastObj); obj = r.pick(pool); }
  lastObj = obj;
  const W = r.int(1050, 1450), H = r.int(1050, 1450), special = ['kiep', 'guong', 'pvp'].includes(obj);
  const m = muts ?? (special ? [] : r.some(D.MUT_IDS, lv < 2 ? 0 : r.w([[0, 3], [1, 6], [2, lv > 8 ? 4 : 1]])));
  haz = haz ?? (obj === 'kiep' ? 'khong' : r.chance(lv < 1 ? 0 : .5) ? r.pick(D.HAZ_IDS.slice(1)) : 'khong');
  const roster = foes || r.some(D.AI_IDS, clamp(2 + Math.floor(lv / 5), 2, 5)).map(a => genEnemy(r, a));
  if (!foes && !roster.some(e => ['lao', 'huc', 'nhay', 'vong'].includes(e.ai))) roster[0] = genEnemy(r, r.pick(['lao', 'huc', 'nhay']));
  const room = {
    seed: Math.floor(r.next() * 4e9), obj, lv, bi: biome ?? r.int(0, 9), W, H, tron: r.chance(.45), haz, mut: m, foes: roster,
    boss: boss || (obj === 'boss' ? genBoss(r, { power: Math.floor(lv / 9) }) : null), waves: waves ?? (2 + (lv > 7 ? 1 : 0)), kiep, obs: []
  };
  if (obj !== 'kiep') room.obs = obstacles(r, W, H);
  return room;
}
export const roomSig = o => 'tran' + o.obj + o.bi + o.haz + o.mut.join('') + o.foes.map(f => f.ai).sort().join('');

export function genKiep(r, realm, extra = 0) {
  const el = r.pick(D.KIEP_EL), n = clamp(2 + Math.floor(realm / 2) + extra, 2, 7);
  const base = r.shuffle(Object.keys(D.KIEP_PAT)); const w = [];
  for (let i = 0; i < n; i++) w.push(i === n - 1 && realm > 0 ? [base[i % 8], base[(i + 3) % 8]] : [base[i % 8]]);
  return { el, w };
}
export const kiepSig = k => 'kiep' + k.el + k.w.map(x => x.join('+')).join(',');

// ---- Chỉ số ----
export function baseStats() {
  return { hp: 1, atk: 1, spd: 190, crit: .08, cd: 1, cdmg: 1.7, leech: 0, arm: 0, regen: 0, area: 1, proj: 0, dash: 1, dashCd: 1.5, near: 0, far: 0, low: 0, full: 0, thorn: 0, shield: 0, react: 1, dur: 1, boss: 0, killHeal: 0, basic: 1, aspd: 1, dodgeBoom: 0, revive: 0, pspd: 1, minion: 0, exec: 0, perfect: 0, solo: 0, multi: 0, mono: 0, timeSlow: 0, field: 0, blade: 0, gold: 0, snow: 0 };
}
export const powHp = lv => 100 * Math.pow(1.17, lv), powAtk = lv => 10 * Math.pow(1.17, lv);

// build: { ten, look, wpn, el, skills[], relics[], perks[], bonus:{cong,the,toc}, lv }
export function statsOf(b) {
  const s = baseStats(), bo = b.bonus || {};
  s.hp *= 1 + (bo.the || 0) / 100; s.atk *= 1 + (bo.cong || 0) / 100; s.spd *= 1 + Math.min(40, bo.toc || 0) / 100;
  for (const p of b.perks || []) D.PERKS[p]?.fx(s);
  for (const x of b.relics || []) {
    const k = x.q + 1;
    if (x.st === 'hp') s.hp *= 1 + .05 * k; if (x.st === 'atk') s.atk *= 1 + .04 * k; if (x.st === 'crit') s.crit += .03 * k;
    if (x.st === 'arm') s.arm += 8 * k; if (x.st === 'spd') s.spd *= 1 + .03 * k; if (x.st === 'cd') s.cd *= 1 - .03 * k;
  }
  const els = (b.skills || []).map(x => x.el), u = new Set(els).size;
  if (s.multi && u >= 3) s.atk *= 1 + s.multi;
  if (s.mono && els.length >= 2 && u < els.length) s.atk *= 1 + s.mono;
  s.cd = Math.max(.35, s.cd); s.spd = Math.min(s.spd, 330);
  s.hp = Math.round(s.hp * powHp(b.lv || 0)); s.atk = s.atk * powAtk(b.lv || 0);
  return s;
}

// Lọc dữ liệu nhân vật do người chơi gửi lên máy chủ
export function sanitizeBuild(b) {
  const str = (x, n) => String(x ?? '').replace(/[<>&"'`]/g, '').slice(0, n);
  const col = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#cccccc', idx = (v, n) => clamp(Math.floor(+v) || 0, 0, n);
  const l = b?.look || {};
  const sk = (Array.isArray(b?.skills) ? b.skills : []).slice(0, 3).filter(s => s && Object.hasOwn(D.FORMS, s.f)).map(s => {
    const q = idx(s.q, 4);
    return { ten: str(s.ten, 60), el: idx(s.el, 9), f: s.f, q, lv: idx(s.lv, 5), m: [...new Set((Array.isArray(s.m) ? s.m : []).filter(m => Object.hasOwn(D.MODS, m)))].slice(0, [1, 1, 2, 2, 3][q]) };
  });
  return {
    ten: str(b?.ten, 24) || 'Vô Danh', wpn: Object.hasOwn(D.WEAPONS, b?.wpn) ? b.wpn : 'phi', el: idx(b?.el, 9), skills: sk,
    look: { nu: !!l.nu, toc: idx(l.toc, 5), mt: col(l.mt), da: col(l.da), ao: col(l.ao), ao2: col(l.ao2), non: !!l.non }, relics: [], perks: [], bonus: {}, lv: 0
  };
}
export function randomBuild(r, ten) {
  const nu = r.chance(.5), el = r.int(0, 9);
  return { ten: ten || genName(r, nu), look: genLook(r, nu), wpn: r.pick(Object.keys(D.WEAPONS)), el, skills: [genSkill(r, { q: 1, el }), genSkill(r, { q: 1 })], relics: [], perks: [], bonus: {}, lv: 0 };
}
// 3 lựa chọn đạo tâm không trùng nhau, tôn trọng số tầng tối đa
export function perkChoices(r, have, n = 3, luck = 0) {
  const cnt = {}; for (const p of have) cnt[p] = (cnt[p] || 0) + 1;
  const pool = D.PERK_IDS.filter(p => (cnt[p] || 0) < D.PERKS[p].max), out = [];
  while (out.length < n && pool.length) {
    const p = r.w(pool.map(x => [x, [10, 6 + luck * .05, 2.4 + luck * .06][D.PERKS[x].q]]));
    out.push(p); pool.splice(pool.indexOf(p), 1);
  }
  return out;
}
