import { RNG } from '../public/js/rng.js'; import * as G from '../public/js/gen.js'; import { Sim } from '../public/js/sim.js'; import { botInput } from './bot.js'; import * as D from '../public/js/data.js';
const N = +process.argv[2] || 24; const tot = {};
function play(sim) { let n = 0; while (!sim.done && sim.t < 200) { for (const p of sim.pl) p.i = botInput(sim, p); sim.out.length = 0; sim.step(1 / 30); n++; } return n; }
for (const lv of [0, 3, 6, 9, 12, 15, 18, 21, 23]) for (const obj of ['diet', 'sinhton', 'hotran', 'hai', 'pha', 'duoi', 'dan', 'boss', 'kiep', 'guong']) {
  let w = 0, hp = 0, t = 0, ms = 0, st = 0;
  for (let i = 0; i < N; i++) {
    const r = new RNG(i * 7919 + lv * 31 + 5), b = G.randomBuild(r); b.lv = lv; b.perks = []; for (let k = 0; k < lv; k++) b.perks.push(r.pick(G.perkChoices(r, b.perks, 3)));
    b.skills = [0, 1, 2].slice(0, lv < 2 ? 1 : lv < 5 ? 2 : 3).map(() => { const s = G.genSkill(r, { q: Math.min(4, Math.floor(lv / 5) + (r.chance(.4) ? 1 : 0)) }); s.lv = Math.floor(lv / 7); return s; }); b.relics = [0, 1, 2].slice(0, Math.floor(lv / 4)).map(() => G.genRelic(r, { q: Math.min(4, Math.floor(lv / 6)) })); b.bonus = { cong: lv * 3, the: lv * 3, toc: lv * .5 };
    const room = G.genRoom(r, { lv, obj, kiep: obj === 'kiep' ? G.genKiep(r, Math.floor(lv / 3)) : null }); if (obj === 'guong') room.duel = [{ ...G.randomBuild(r), lv }];
    const s = new Sim({ room, builds: [b] }); const t0 = performance.now(); const n = play(s); ms += performance.now() - t0; st += n; if (s.win) w++; hp += s.pl[0].hp / s.pl[0].mhp; t += s.t;
    if (!s.done) console.log('KẸT', lv, obj, i, b.wpn, b.skills.map(x=>x.f)+'', Math.round(s.pl[0].x)+','+Math.round(s.pl[0].y), s.en.map(e=>e.ai+Math.round(e.hp/e.mhp*100)+'@'+Math.round(e.x)+','+Math.round(e.y)+(e.under?'U':'')).join(' '),JSON.stringify(s.room.obs.length),s.room.mut+'');
  }
  (tot[lv] ||= []).push(`${obj}:${Math.round(w / N * 100)}%/${Math.round(t / N)}s/${Math.round(hp / N * 100)}`); globalThis.S = (globalThis.S || 0) + ms; globalThis.T = (globalThis.T || 0) + st;
}
for (const k in tot) console.log('lv' + k, tot[k].join('  ')); console.log('ms/bước', S / T);
