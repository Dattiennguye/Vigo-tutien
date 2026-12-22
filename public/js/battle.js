// Điều khiển trận đấu: nhận thao tác, chạy mô phỏng (chơi đơn) hoặc khung hình mạng, cập nhật bảng thông tin
import * as D from './data.js';
import { Sim } from './sim.js';
import { Renderer } from './render.js';
import { play, setMode } from './audio.js';
import { S, xy, khiDoi } from './man.js';
import { $, esc, icPhep, rung } from './ui.js';
// chỉ chạm vào DOM khi giá trị thật sự đổi
const cu = new WeakMap(); function dat(e, k, v) { let m = cu.get(e); if (!m) cu.set(e, m = {}); if (m[k] === v) return; m[k] = v; if (k === 'chu') e.textContent = v; else if (k === 'dai') e.style.transform = `scaleX(${v})`; else if (k === 'an') e.hidden = v; else if (k[0] === '.') e.classList.toggle(k.slice(1), v); else e.style.setProperty(k, v); }
const phan = v => Math.round(Math.min(1, Math.max(0, v)) * 200) / 200;

export const input = { mx: 0, my: 0, s: 0 };
const keys = {}; let auto = 1, B = null;
export const setAuto = v => { auto = v; };
const KEY = { KeyJ: 1, Digit1: 1, KeyK: 2, Digit2: 2, KeyL: 4, Digit3: 4, Space: 8, ShiftLeft: 8 }; let held = 0;
function bind() {
  addEventListener('keydown', e => { if (!B) return; if (e.target.tagName === 'INPUT') return; keys[e.code] = 1; if (KEY[e.code]) { held |= KEY[e.code]; e.preventDefault(); } if (e.code === 'Escape' && B.solo) B.pause(); });
  addEventListener('keyup', e => { keys[e.code] = 0; if (KEY[e.code]) held &= ~KEY[e.code]; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; held = 0; });
  const st = $('#tran'), joy = $('#can'), nub = $('#num'); let id = null, ox = 0, oy = 0; const J = { x: 0, y: 0 }; B_joy = J;
  st.addEventListener('pointerdown', e => { if (e.target.closest('button,.nutphep')) return; if (e.pointerType === 'mouse') return; const z = xy(e); if (id !== null || z.x > S.w * .58) return; id = e.pointerId; ox = z.x; oy = z.y; joy.style.cssText = `left:${ox}px;top:${oy}px;opacity:1`; nub.style.transform = ''; e.preventDefault(); });
  st.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const z = xy(e); let dx = z.x - ox, dy = z.y - oy; const d = Math.hypot(dx, dy), m = 46; if (d > m) { ox += dx * (1 - m / d) * .35; oy += dy * (1 - m / d) * .35; dx = dx / d * m; dy = dy / d * m; } J.x = d < 7 ? 0 : dx / m; J.y = d < 7 ? 0 : dy / m; nub.style.transform = `translate(${dx}px,${dy}px)`; });
  const up = e => { if (e.pointerId === id) { id = null; J.x = J.y = 0; joy.style.opacity = 0; joy.style.left = ''; } }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  for (const b of st.querySelectorAll('.nutphep')) { const v = +b.dataset.v; b.addEventListener('pointerdown', e => { held |= v; b.classList.add('nhan'); rung(6); try { b.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); }); const off = () => { held &= ~v; b.classList.remove('nhan'); }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); }
  st.addEventListener('contextmenu', e => e.preventDefault()); khiDoi(() => B?.R.resize());
  $('#tudong').onclick = () => { auto = auto ? 0 : 1; B?.onAuto?.(auto); $('#tudong').classList.toggle('bat', !!auto); }; $('#dung').onclick = () => B?.pause?.(); $('#tieptuc').onclick = () => B?.pause?.(false); $('#bocuoc').onclick = () => B?.quit?.();
}
let B_joy = { x: 0, y: 0 }, bound = false;
function gather(V, meId) {
  let x = B_joy.x, y = B_joy.y; if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1; if (keys.KeyW || keys.ArrowUp) y -= 1; if (keys.KeyS || keys.ArrowDown) y += 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.mx = x; input.my = y; let s = held;
  if (auto) { const p = V.pl.find(q => q.id === meId); if (p?.alive && (V.en.some(e => e.alive && e.team !== p.team && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 360) || V.pvp && V.pl.some(q => q.alive && q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 360))) s |= 7; } input.s = s; return input;
}
function hud(V, meId, info) {
  const p = V.pl.find(q => q.id === meId); if (p) { const h = info.h ||= { m: $('#hudmau i'), k: $('#hudmau b'), s: $('#hudmau span'), w: $('#hudmau'), mt: $('#muctieu'), td: $('#tiendo'), tt: $('#thanhtd i'), bb: $('#trum'), bi: $('#trum i'), ne: $('#nutne') }; dat(h.m, 'dai', phan(p.hp / p.mhp)); dat(h.k, 'dai', phan(p.sh / p.mhp)); dat(h.w, '.yeu', p.hp < p.mhp * .35); dat(h.s, 'chu', `${Math.max(0, Math.round(p.hp)).toLocaleString('vi')} / ${Math.round(p.mhp).toLocaleString('vi')}`); }
  const O = D.OBJ[V.room.obj], N = V.need; let t = '', k = 0; const o = V.room.obj; if (o === 'diet') { t = `Đợt ${Math.max(1, V.goal)}/${N}`; k = V.goal / N; } else if (['sinhton', 'hotran', 'duoi'].includes(o)) { t = `Còn ${Math.max(0, Math.ceil(N - V.t))} giây`; k = V.t / N; } else if (o === 'hai' || o === 'pha') { t = `${V.goal}/${N}`; k = V.goal / N; } else if (o === 'dan') { t = `${Math.min(100, Math.round(V.goal / N * 100))}%`; k = V.goal / N; } else if (o === 'kiep') { t = `Đợt ${V.goal}/${N}`; k = V.goal / N; } else if (o === 'pvp') t = `Còn ${V.pl.filter(p => p.alive).length} người`;
  const h = info.h; if (!h) return; dat(h.mt, 'chu', O[1]); dat(h.td, 'chu', t); dat(h.tt, 'dai', phan(k)); const bs = V.en.filter(e => e.boss && e.alive), bb = h.bb; dat(bb, 'an', !bs.length); if (bs.length) { const e = bs[0]; dat(bb.firstElementChild, 'chu', bs.length > 1 ? bs.map(x => x.ten).join(', ') : e.ten); dat(h.bi, 'dai', phan(bs.reduce((s, x) => s + Math.max(0, x.hp / x.mhp), 0) / Math.max(info.nb || 1, bs.length))); info.nb = Math.max(info.nb || 1, bs.length); }
  if (p) { p.sk.forEach((s, i) => { const b = info.bt[i]; const c = Math.max(0, s.t / s.cd); dat(b, '--cd', Math.ceil(c * 28) / 28); dat(b, '.san', c <= 0); }); dat(h.ne, '.san', p.dc > 0); dat(h.ne.querySelector('small'), 'chu', p.s.dash > 1 ? String(p.dc) : ''); }
}
function prep(room, me) {
  if (!bound) { bind(); bound = true; } const T = $('#tran'); clearTimeout(tat.t); T.classList.remove('tat'); T.hidden = false; $('#tamdung').hidden = true; $('#tudong').classList.toggle('bat', !!auto); held = 0; const bt = [...T.querySelectorAll('.phep')]; bt.forEach((b, i) => { const s = me.skills[i]; b.hidden = !s; if (s) { b.querySelector('em').innerHTML = icPhep(s.f); b.style.setProperty('--mau', D.EL[s.el].mau); b.title = s.ten; } });
  const m = [D.BIOMES[room.bi].ten, D.HAZ[room.haz], ...room.mut.map(x => D.MUT[x][0])].filter(Boolean); $('#diahinh').textContent = m.join(', '); return bt;
}
export function banner(t, sub = '', ms = 1700) { const b = $('#bieungu'); b.innerHTML = `<strong>${esc(t)}</strong>${sub ? `<span>${esc(sub)}</span>` : ''}`; b.classList.remove('ra'); void b.offsetWidth; b.classList.add('ra'); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('ra'), ms); }
function tat() { const T = $('#tran'); T.classList.add('tat'); clearTimeout(tat.t); tat.t = setTimeout(() => { T.hidden = true; }, 260); }
const sounds = (e, me) => { if (e[1] === 's') { play(e[2]); if (e[2] === 'dau' && e[3] === me) rung(28); if (e[2] === 'trum') rung([40, 40, 90]); } if (e[1] === 'm') banner(...e[2].split(': ')); };

export function fightSolo({ room, build, mods, title, sub, onAuto }) {
  return new Promise(res => {
    const sim = new Sim({ room: JSON.parse(JSON.stringify(room)), builds: [build], mods }), R = new Renderer($('#cv')), info = { bt: prep(room, build) }; setMode('tran', room.seed % 97 + 1); R.resize(); R.begin(sim.room); const me = sim.pl[0].id; let last = performance.now(), run = true, paused = false; $('#dung').hidden = false; $('#phongtin').hidden = true;
    const O = D.OBJ[room.obj]; banner(title || O[0], sub || [O[1], ...room.mut.map(x => D.MUT[x][1]), D.HAZ[room.haz] && 'Địa hình: ' + D.HAZ[room.haz]].filter(Boolean).join('. '), 3000);
    const end = q => { if (!run) return; run = false; B = null; tat(); setMode('nha'); res({ win: q ? false : sim.win, nga: q ? 1 : sim.nga || 0, bonus: sim.bonus, gold: sim.gold, hp: Math.max(0, sim.pl[0].hp / sim.pl[0].mhp), tinh: sim.tinh, kills: sim.kills }); };
    B = { solo: 1, R, sim, onAuto, pause(v) { paused = v ?? !paused; $('#tamdung').hidden = !paused; last = performance.now(); }, quit() { end(true); } }; let wait = .9;
    const loop = n => { if (!run) return; requestAnimationFrame(loop); if (document.hidden && !paused) B.pause(true); let dt = Math.min(.05, (n - last) / 1000); last = n; if (paused) return; if (wait > 0) { wait -= dt; } else { sim.pl[0].i = { ...gather(sim, me) }; let l = dt; while (l > 1e-4) { const h = Math.min(l, 1 / 45); sim.step(h); l -= h; } for (const e of sim.out) if (e[0] === 'f') { R.event(e, me); sounds(e, me); } sim.out.length = 0; } sim.gameT = sim.t; R.draw(sim, me, dt); hud(sim, me, info); if (sim.endT > 0 && !info.kt) { info.kt = 1; banner(sim.win ? 'Thắng!' : sim.nga ? 'Gục ngã' : 'Không thành', '', 1100); } if (sim.done) end(); }; requestAnimationFrame(loop);
  });
}
// Trận qua mạng: V là NetView
export function fightNet({ V, meId, build, send, title, onAuto }) {
  const R = new Renderer($('#cv')), info = { bt: prep(V.room, build) }; setMode('tran', V.room.seed % 97 + 1); R.resize(); R.begin(V.room); let last = performance.now(), run = true, acc = 0, lastS = ''; $('#dung').hidden = true; $('#phongtin').hidden = false; const O = D.OBJ[V.room.obj]; banner(title || O[0], [O[1], ...V.room.mut.map(x => D.MUT[x][1]), D.HAZ[V.room.haz] && 'Địa hình: ' + D.HAZ[V.room.haz]].filter(Boolean).join('. '), 3000);
  B = { R, V, onAuto }; const loop = n => { if (!run) return; requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); last = n; const i = gather(V, meId); acc += dt; const k = `${i.mx.toFixed(2)},${i.my.toFixed(2)},${i.s}`; if (k !== lastS && acc > .033 || acc > .25) { lastS = k; acc = 0; send({ t: 'i', x: +i.mx.toFixed(2), y: +i.my.toFixed(2), s: i.s }); } V.step(dt, meId, i); for (const e of V.fx) { R.event(e, meId); sounds(e, meId); } V.fx.length = 0; R.draw(V, meId, dt); hud(V, meId, info); }; requestAnimationFrame(loop);
  return { stop() { run = false; if (B?.R === R) { B = null; tat(); setMode('nha'); } } };
}
export const current = () => B;
