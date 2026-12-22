// Máy tự chơi: né đạn, giữ khoảng cách, bám mục tiêu. Dùng để thử cân bằng.
export function botInput(sim, p, skill = 1) {
  let fx = 0, fy = 0, danger = 0;
  for (const q of sim.pr) if (q.team !== p.team && !q.dead) {
    const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy); if (d > 130) continue;
    const v = Math.hypot(q.vx, q.vy) || 1, along = (dx * q.vx + dy * q.vy) / v; if (along < -10 && v > 5) continue;
    const px = dx - q.vx / v * along, py = dy - q.vy / v * along, k = (130 - d) / 40, l = Math.hypot(px, py) || 1; fx += px / l * k; fy += py / l * k; if (d < 50) danger = 1;
  }
  for (const a of sim.ar) if (a.team !== p.team && (a.h?.d || a.dur || a.d > 0) && a.vis !== 'suoi' && a.vis !== 'cong') { const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < a.r + 24) { fx += dx / d * 4; fy += dy / d * 4; if (a.d < .3) danger = 1; } }
  for (const b of sim.bm) if (b.team !== p.team && (!b.h || b.h.d)) { const c = Math.cos(b.a), s = Math.sin(b.a), dx = p.x - b.x, dy = p.y - b.y, u = dx * c + dy * s, w = -dx * s + dy * c; if (u > -20 && u < b.len && Math.abs(w) < b.w / 2 + 50) { const k = w >= 0 ? 1 : -1; fx += -s * k * 4; fy += c * k * 4; if (b.d < .25 && Math.abs(w) < b.w / 2 + 16) danger = 1; } }
  let n = null, nd = 1e9; for (const e of [...sim.en, ...sim.pl]) if (e.alive && e.team !== p.team && !e.under) { const d = Math.hypot(e.x - p.x, e.y - p.y) - e.r; if (d < nd) { nd = d; n = e; } if (d < 75) { fx += (p.x - e.x) / (d + e.r + 1) * 2; fy += (p.y - e.y) / (d + e.r + 1) * 2; } }
  const want = { kiem: 92, quyen: 70, phi: 260, phu: 280, cam: 200 }[p.wpn]; let gx = 0, gy = 0, g = null;
  if (sim.room.obj === 'hai') g = sim.it.filter(i => i.k === 'duoc').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (sim.room.obj === 'dan') g = sim.ring; if (sim.room.obj === 'kiep') g = sim.it[0] || { x: sim.W / 2, y: sim.H / 2 }; if (sim.room.obj === 'pha') { const e = sim.en.filter(e => e.node)[0]; if (e && Math.hypot(e.x - p.x, e.y - p.y) > want) g = e; }
  if (sim.room.obj === 'duoi' && sim.thief?.alive && Math.hypot(sim.thief.x - p.x, sim.thief.y - p.y) > want) g = sim.thief;
  if (!g && n) { const d = nd; const a = Math.atan2(n.y - p.y, n.x - p.x); const k = d > want ? 1 : d < want * .6 ? -1 : 0; gx = Math.cos(a) * k - Math.sin(a) * .7; gy = Math.sin(a) * k + Math.cos(a) * .7; }
  if (g) { const d = Math.hypot(g.x - p.x, g.y - p.y) || 1; if (d > 20) { gx = (g.x - p.x) / d; gy = (g.y - p.y) / d; } }
  fx += (sim.W / 2 - p.x) / sim.W * 1.2; fy += (sim.H / 2 - p.y) / sim.H * 1.2;
  let mx = fx * skill + gx, my = fy * skill + gy; const l = Math.hypot(mx, my) || 1;
  return { mx: mx / l, my: my / l, s: (nd < 330 ? 7 : 0) | (danger && Math.random() < .5 * skill ? 8 : 0) };
}
