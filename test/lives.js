// Máy chơi trọn nhiều kiếp liên tiếp, kiểm tra không lỗi, không trùng và đo nhịp độ.
import { Life, newMeta, power } from '../public/js/life.js'; import { Sim } from '../public/js/sim.js'; import { botInput } from './bot.js'; import * as D from '../public/js/data.js'; import { EVENTS } from '../public/js/events.js';
export function fight(G, room, build, skill = 1) { const s = new Sim({ room: JSON.parse(JSON.stringify(room)), builds: [build], mods: G.mods() }); while (!s.done && s.t < 240) { for (const p of s.pl) p.i = botInput(s, p, skill); s.out.length = 0; s.step(1 / 30); } return { win: s.win, nga: s.nga || 0, bonus: s.bonus, gold: s.gold, hp: s.pl[0].hp / s.pl[0].mhp, tinh: s.tinh, t: s.t }; }
export function playLife(meta, skill = 1, seenEv = []) {
  const G = new Life(meta), r = G.r; G.start(r.pick(G.fates(3))); const L = G.L; let T = 0, acts = 0, sec = 0; const hist = {};
  const perks = () => { while (L.ngoDao > 0) { const o = G.perkOffer(); G.takePerk(r.pick(o)); acts++; } };
  while (!L.dead && T++ < 600) {
    if (G.canUp()) {
      if (L.stage < 2) { G.minorUp(); perks(); continue; }
      const t = G.trial(); const b = G.trialBuild(G.useHo()); let ok = 1, tinh = 0, hp = 1; for (const rm of t.rooms) { const f = fight(G, rm, { ...b, hpPct: hp }, skill); sec += f.t; tinh += f.tinh; if (!f.win) { ok = 0; break; } hp = Math.min(1, f.hp + .4); }
      if (ok) { G.majorUp(tinh); if (!L.dead) { const x = r.pick(G.treasure()); x.k === 'cp' ? G.addSkill(x) : G.addRelic(x); perks(); } } else { hist['thua kiếp ' + t.kind + L.realm] = 1; G.trialFail(); } continue;
    }
    acts++; const id = r.int(0, L.map.loc.length - 1), amb = G.travel(id), l = L.map.loc[id];
    if (amb) { const f0 = G.eventFight({ kind: amb.phuc ? 'nguoi' : 'yeu', thuong: { lt: 60 } }), f = fight(G, f0.rooms[0], G.build(), skill); sec += f.t; f.win ? G.win(f0.thuong, f) : G.lose('phục kích', f.nga); if (L.dead) break; }
    if ((l.k === 'bi' || l.k === 'mo') && !l.het) {
      const run = G.realmRun(l); G.pass(1); l.het = 8; if (L.dead) break;
      while (true) { const d = r.pick(run.doors), f = fight(G, d.room, G.build({ hpPct: run.hp }), skill); sec += f.t; if (!f.win) { hist['thua ' + d.room.obj] = (hist['thua ' + d.room.obj] || 0) + 1; G.lose('bí cảnh', f.nga); break; } run.hp = Math.min(1, f.hp + .25); G.doorReward(run, d, f); perks(); if (d.big) break; run.i++; G.doors(run); }
    } else if (l.k === 'son') { const h = r.pick(G.hunts()), f = fight(G, h.rooms[0], G.build(), skill); sec += f.t; G.pass(1); f.win ? G.win(h.thuong, f) : G.lose('săn', f.nga); }
    else if (l.k === 'tong') { const h = G.quest(), f = fight(G, h.rooms[0], G.build(), skill); sec += f.t; G.pass(1); f.win ? (L.ch += h.ch, G.win(h.thuong, f)) : G.lose('nhiệm vụ', f.nga); }
    else if (l.k === 'cho') { const s = G.market(); s.it.forEach((x, i) => G.buy(i)); G.pass(1); }
    else if (l.k === 'duoc') { G.pass(1); G.apply({ thao: 5 }); const a = L.thao.map((n, i) => [n, i]).filter(x => x[0]).map(x => x[1]); if (a.length > 1) G.brew(a[0], a[1], r.next()); }
    else if (l.k === 'mach' || r.chance(.25)) G.meditate();
    else { const ev = G.event(); if (L.dead) break; seenEv.push(ev.id); const res = G.choose(ev, r.int(0, 2)); sec += 25; if (res.danh) { const F = G.eventFight(res.danh, res.npc), f = fight(G, F.rooms[0], G.build(), skill); sec += f.t; f.win ? G.win(F.thuong, f, F.npc) : G.lose('giao đấu', f.nga); } perks(); }
    for (const id in L.pills) while (L.pills[id] > 0 && !id.startsWith('ho')) G.eat(id.slice(0, -1), +id.slice(-1));
    for (const s of L.skills) while (G.refine(s)); if (L.kho.length && L.lt > G.fuseCost()) G.fuse(L.skills[0], L.kho[0]);
    for (const k in L) if (typeof L[k] === 'number' && !Number.isFinite(L[k])) throw new Error('NaN ' + k); JSON.stringify(L);
  }
  const o = { ket: L.dead, canh: L.realm < 8 ? D.realmName(L.realm, L.stage) : 'PHI THĂNG', tuoi: Math.floor(L.age) + '/' + L.max, viec: acts, phut: Math.round((sec + acts * 14) / 60), cong: L.cong, the: L.the, lt: L.lt, hist: Object.entries(hist).map(x => x.join(':')).join(',') }; o.fin = G.finish(); return o;
}
if (process.argv[1].endsWith('lives.js')) {
  const n = +process.argv[2] || 8; for (const skill of [1, .45]) { const M = newMeta(), ev = []; console.log('== kỹ năng', skill); for (let i = 0; i < n; i++) { const o = playLife(M, skill, ev); console.log(o.ket, '|', o.canh, '|', o.tuoi, '| việc', o.viec, '| ~' + o.phut + 'ph', '| +' + o.cong + '/' + o.the, '| lt', o.lt, '|', o.hist, '|', o.fin.d, o.fin.e[0]); } console.log('kỳ ngộ', ev.length, 'khác nhau', new Set(ev).size, 'viết tay đã gặp', ev.filter(x => !x.startsWith('dv')).length, '/', EVENTS.length, 'sổ', M.seenObj.set.size); }
}
