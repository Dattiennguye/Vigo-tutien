// Vẽ trận địa, nhân vật, yêu thú, pháp thuật bằng canvas 2D (không cần tệp ảnh)
import * as D from './data.js';
import { RNG, clamp } from './rng.js';
const TAU = Math.PI * 2, C = i => D.EL[i]?.mau || '#fff';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const dark = '#17151c';
// Mức hình ảnh: 2 cao, 1 vừa, 0 nhẹ. Tự hạ khi máy không theo kịp
export const HINH = { q: (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3 ? 1 : 2, tu: true };
const gl = new Map(), sp = (k, w, h, f) => { let c = gl.get(k); if (!c) { c = mk(w, h); f(c.getContext('2d')); gl.set(k, c); } return c; };
const sang = m => sp('s' + m, 64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.25, m); q.addColorStop(1, m + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const quang = m => sp('q' + m, 64, 64, g => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, m + 'aa'); q.addColorStop(1, m + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const vet = m => sp('v' + m, 64, 16, g => { const q = g.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, m + '00'); q.addColorStop(1, m); g.fillStyle = q; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(40, 0, 64, 0); g.lineTo(64, 16); g.quadraticCurveTo(40, 16, 0, 8); g.fill(); });
const hat = m => sp('h' + m, 12, 12, g => { g.fillStyle = m; g.beginPath(); g.arc(6, 6, 6, 0, TAU); g.fill(); });
export function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }

// ---------- Tu sĩ ----------
export function drawHero(g, x, y, L, o = {}) {
  const s = o.s || 1, f = o.flip ? -1 : 1, w = o.walk || 0, b = Math.sin(w) * 1.6 * (o.mv ? 1 : 0), ao = o.toi ? '#2a2531' : L.ao, vien = o.toi ? '#b23a5e' : L.ao2, da = o.toi ? '#8d8296' : L.da, toc = o.toi ? '#0f0d14' : L.mt;
  g.save(); g.translate(x, y); g.scale(s * f, s); g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = dark;
  g.fillStyle = dark; g.fillRect(-6 + (o.mv ? Math.sin(w) * 3 : 0), 9, 5, 6); g.fillRect(1 - (o.mv ? Math.sin(w) * 3 : 0), 9, 5, 6);
  g.translate(0, -Math.abs(b) * .7);
  if (L.toc === 1 || L.toc === 3 || L.nu) { g.fillStyle = toc; g.beginPath(); g.moveTo(-9, -17); g.quadraticCurveTo(-15 - b, -2, -10 - b, L.toc === 3 ? 7 : 1); g.lineTo(2, -6); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = ao; g.beginPath(); g.moveTo(-6, -7); g.lineTo(6, -7); g.quadraticCurveTo(10, 2, 12 + b * .5, 12); g.quadraticCurveTo(0, 15, -12 + b * .5, 12); g.quadraticCurveTo(-10, 2, -6, -7); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = vien; g.fillRect(-8.5, .5, 17, 3); g.beginPath(); g.moveTo(-2, -7); g.lineTo(2, -7); g.lineTo(3, 12.6); g.lineTo(-1, 12.8); g.fill();
  g.fillStyle = shade(ao, -.18); g.beginPath(); g.ellipse(8.5, -1 + b, 3.6, 6, -.5, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = da; g.beginPath(); g.arc(0, -15, 8.6, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = toc; g.beginPath(); g.arc(0, -16, 9, Math.PI * .98, TAU * 1.01); g.quadraticCurveTo(5, -20, 1, -18); g.quadraticCurveTo(-5, -18, -9, -13); g.closePath(); g.fill(); g.stroke();
  if (L.toc === 0 || L.toc === 4) { g.beginPath(); g.arc(-1, -26, 3.8, 0, TAU); g.fill(); g.stroke(); } if (L.toc === 2) { g.beginPath(); g.moveTo(-3, -24); g.quadraticCurveTo(-13, -30, -13 - b, -17); g.lineTo(-7, -19); g.fill(); g.stroke(); }
  if (L.toc === 5) { g.beginPath(); g.arc(-6, -24, 3.4, 0, TAU); g.arc(6, -24, 3.4, 0, TAU); g.fill(); } if (L.toc === 4) { g.strokeStyle = vien; g.beginPath(); g.moveTo(-6, -26); g.lineTo(5, -27); g.stroke(); }
  g.fillStyle = o.toi ? '#ff5a78' : dark; g.beginPath(); g.arc(2.2, -14, 1.35, 0, TAU); g.arc(6, -14, 1.35, 0, TAU); g.fill();
  if (L.non) { g.fillStyle = '#c9a869'; g.strokeStyle = dark; g.beginPath(); g.moveTo(-14, -18); g.lineTo(0, -29); g.lineTo(14, -18); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function drawWeapon(g, w, a, el, t) { // vẽ quanh gốc, hướng a
  g.save(); g.rotate(a); g.lineWidth = 2; g.strokeStyle = dark; g.fillStyle = '#e8eef0';
  if (w === 'kiem' || w === 'phi') { g.translate(w === 'phi' ? 25 : 15, 0); g.beginPath(); g.moveTo(0, -2.6); g.lineTo(19, -1.6); g.lineTo(24, 0); g.lineTo(19, 1.6); g.lineTo(0, 2.6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C(el); g.fillRect(-3, -5, 3.5, 10); g.fillStyle = '#5a4030'; g.fillRect(-8, -1.6, 5, 3.2); }
  if (w === 'quyen') { g.fillStyle = C(el); g.beginPath(); g.arc(17, 0, 5, 0, TAU); g.fill(); g.stroke(); }
  if (w === 'phu') { g.fillStyle = '#f3e2a4'; g.translate(20, 0); g.rotate(.3); g.fillRect(-4, -7, 8, 14); g.strokeRect(-4, -7, 8, 14); g.strokeStyle = '#c23b2e'; g.beginPath(); g.moveTo(0, -5); g.lineTo(0, 5); g.stroke(); }
  if (w === 'cam') { g.translate(16, 0); g.rotate(1.57); g.fillStyle = '#7b4a30'; g.beginPath(); g.roundRect(-13, -4, 26, 8, 3); g.fill(); g.stroke(); g.strokeStyle = '#f0e0b8'; g.lineWidth = .8; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(-10, i * 2); g.lineTo(10, i * 2); g.stroke(); } }
  g.restore();
}

// ---------- Yêu thú ----------
const beastCache = new Map();
function beast(ai, L, r, el) {
  const key = [ai, L.b, L.sung, L.mat, L.duoi, L.tai, L.vay, L.sac, r, el].join(); let c = beastCache.get(key); if (c) return c;
  if (beastCache.size > 160) beastCache.clear(); const S = 2, p = r * .9 + 12, z = (r + p) * 2; c = mk(z * S, z * S); const g = c.getContext('2d'); g.scale(S, S); g.translate(z / 2, z / 2);
  const m = C(el), d = shade(m, -.38), l = shade(m, .4); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Math.max(2.4, r * .11); g.strokeStyle = dark;
  if (ai === 'nhan') { g.fillStyle = '#3b3f4a'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i / 6 * TAU) * r, Math.sin(i / 6 * TAU) * r); g.closePath(); g.fill(); g.stroke(); g.fillStyle = m; g.beginPath(); g.ellipse(0, 0, r * .62, r * .34, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = dark; g.beginPath(); g.arc(0, 0, r * .18, 0, TAU); g.fill(); beastCache.set(key, c); c.z = z; return c; }
  if (ai === 'tru') { g.fillStyle = '#dfe7df'; g.beginPath(); g.moveTo(-r * .6, r * .8); g.lineTo(-r * .4, -r * .9); g.lineTo(0, -r * 1.35); g.lineTo(r * .4, -r * .9); g.lineTo(r * .6, r * .8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e2533a'; g.font = `700 ${r * .7}px serif`; g.textAlign = 'center'; g.fillText('靈', 0, r * .1); beastCache.set(key, c); c.z = z; return c; }
  // đuôi
  g.strokeStyle = dark; for (let i = 0; i < L.duoi; i++) { const a = Math.PI + (i - (L.duoi - 1) / 2) * .5; g.lineWidth = r * .36; g.beginPath(); g.moveTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); g.quadraticCurveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3 - r * .3, Math.cos(a) * r * 1.5, Math.sin(a) * r - r * .5); g.stroke(); g.lineWidth = r * .2; g.strokeStyle = d; g.stroke(); g.strokeStyle = dark; }
  g.lineWidth = Math.max(2.4, r * .11);
  if (L.vay) { g.fillStyle = d; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-r * .2, s * r * .5); g.quadraticCurveTo(-r * .4, s * r * 1.7, -r * 1.1, s * r * 1.25); g.quadraticCurveTo(-r * .7, s * r * .8, -r * .6, s * r * .3); g.closePath(); g.fill(); g.stroke(); } }
  g.fillStyle = d; for (const s of [-1, 1]) for (const k of [-.45, .35]) { g.beginPath(); g.ellipse(r * k, s * r * .86, r * .22, r * .26, 0, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = m; g.beginPath();
  if (L.b === 'tron') g.arc(0, 0, r, 0, TAU); else if (L.b === 'bau') g.ellipse(0, 0, r * 1.12, r * .88, 0, 0, TAU); else if (L.b === 'dai') g.ellipse(0, 0, r * 1.25, r * .72, 0, 0, TAU);
  else if (L.b === 'khoi') g.roundRect(-r * .95, -r * .85, r * 1.9, r * 1.7, r * .35); else if (L.b === 'gai') { for (let i = 0; i < 18; i++) { const q = i % 2 ? r * .86 : r * 1.16; g.lineTo(Math.cos(i / 18 * TAU) * q, Math.sin(i / 18 * TAU) * q); } g.closePath(); }
  else { g.moveTo(-r * 1.3, 0); g.quadraticCurveTo(-r * .4, -r * .95, r * .2, -r * .92); g.arc(r * .15, 0, r * .92, -1.5, 1.5); g.quadraticCurveTo(-r * .4, r * .95, -r * 1.3, 0); g.closePath(); }
  g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = L.sac === 0 ? l : d; g.globalAlpha = .75;
  if (L.sac === 0) { g.beginPath(); g.ellipse(-r * .15, 0, r * .55, r * .38, 0, 0, TAU); g.fill(); } if (L.sac === 1) for (let i = -2; i < 3; i++) g.fillRect(i * r * .42 - r * .35, -r * 1.2, r * .17, r * 2.4); if (L.sac === 2) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * 2.1) * r * .55 - r * .2, Math.sin(i * 2.1) * r * .5, r * .14, 0, TAU); g.fill(); } if (L.sac === 3) { g.beginPath(); g.ellipse(-r * .6, 0, r * .6, r, 0, 0, TAU); g.fill(); } g.restore();
  g.fillStyle = '#efe6cf'; const hs = [[], [0], [-.5, .5], [-.7, 0, .7], [-.9, -.35, .35, .9]][L.sung]; for (const a of hs) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(r * .72, -r * .17); g.lineTo(r * 1.45, 0); g.lineTo(r * .72, r * .17); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (L.tai) { g.fillStyle = d; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(r * .1, s * r * .72); g.lineTo(L.tai === 1 ? r * .1 : -r * .35, s * r * 1.35); g.lineTo(r * .55, s * r * .6); g.closePath(); g.fill(); g.stroke(); } }
  const ey = [[0], [-.34, .34], [-.45, 0, .45], [-.55, -.2, .2, .55]][L.mat - 1], er = L.mat === 1 ? r * .32 : r * .2; for (const e of ey) { g.fillStyle = '#fff'; g.beginPath(); g.arc(r * .5, e * r, er, 0, TAU); g.fill(); g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#b3202a'; g.beginPath(); g.arc(r * .5 + er * .3, e * r, er * .52, 0, TAU); g.fill(); }
  if (ai === 'tia') { g.strokeStyle = '#fff'; g.beginPath(); g.arc(r * .5, 0, er * 1.7, 0, TAU); g.stroke(); } if (ai === 'giap') { g.strokeStyle = '#cfd8d8'; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r * 1.02, -1.1, 1.1); g.stroke(); } if (ai === 'trom') { g.fillStyle = '#ffd35c'; g.beginPath(); g.arc(-r * .3, 0, r * .45, 0, TAU); g.fill(); g.strokeStyle = dark; g.stroke(); }
  beastCache.set(key, c); c.z = z; return c;
}
export function drawBeastIcon(cv, e) { const g = cv.getContext('2d'), c = beast(e.ai, e.look, 22, e.el), z = cv.width; g.clearRect(0, 0, z, z); g.drawImage(c, 0, 0, z, z); }
export function drawFace(cv, look, toi) { const g = cv.getContext('2d'), z = cv.width; g.clearRect(0, 0, z, z); drawHero(g, z / 2, z * .66, look, { s: z / 50, toi }); }

// ---------- Nền trận địa ----------
function floor(room) {
  const S = .5, b = D.BIOMES[room.bi], c = mk(room.W * S, room.H * S), g = c.getContext('2d'), r = new RNG(room.seed ^ 77); g.scale(S, S);
  g.beginPath(); if (room.tron) g.ellipse(room.W / 2, room.H / 2, room.W / 2, room.H / 2, 0, 0, TAU); else g.roundRect(0, 0, room.W, room.H, 40); g.clip(); const gr = g.createRadialGradient(room.W / 2, room.H / 2, 60, room.W / 2, room.H / 2, Math.max(room.W, room.H) * .62); gr.addColorStop(0, b.dom); gr.addColorStop(.55, b.san); gr.addColorStop(1, b.vat); g.fillStyle = gr; g.fillRect(0, 0, room.W, room.H);
  for (let i = 0; i < 46; i++) { g.fillStyle = b.dom; g.globalAlpha = r.f(.08, .26); g.beginPath(); g.ellipse(r.f(0, room.W), r.f(0, room.H), r.f(30, 130), r.f(18, 70), r.f(0, 3), 0, TAU); g.fill(); }
  g.globalAlpha = .3; g.strokeStyle = b.vat; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = r.f(0, room.W), y = r.f(0, room.H), k = r.int(0, 2); g.beginPath(); if (k === 0) { g.moveTo(x, y); g.lineTo(x - 4, y - 10); g.moveTo(x, y); g.lineTo(x + 5, y - 9); } else if (k === 1) g.arc(x, y, r.f(2, 5), 0, TAU); else { g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 5, x + 28, y); } g.stroke(); }
  g.globalAlpha = .22; g.lineWidth = 5; g.beginPath(); g.arc(room.W / 2, room.H / 2, 120, 0, TAU); g.stroke(); g.beginPath(); g.arc(room.W / 2, room.H / 2, 92, 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(room.W / 2 + Math.cos(a) * 92, room.H / 2 + Math.sin(a) * 92); g.lineTo(room.W / 2 + Math.cos(a) * 120, room.H / 2 + Math.sin(a) * 120); g.stroke(); }
  if (room.haz === 'bang') { g.globalAlpha = .28; g.fillStyle = '#d8f4ff'; g.fillRect(0, 0, room.W, room.H); } return c;
}
function prop(g, o, kieu, b) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(o.x + 4, o.y + o.r * .35, o.r * 1.1, o.r * .8, 0, 0, TAU); g.fill(); g.strokeStyle = b.vien; g.lineWidth = 3.5; g.lineJoin = 'round'; const r = o.r;
  if (kieu === 'truc') { for (let i = -1; i < 2; i++) { g.fillStyle = shade('#6fae62', i * .15); g.beginPath(); g.roundRect(o.x + i * r * .55 - r * .2, o.y - r * 1.9 + Math.abs(i) * 14, r * .4, r * 2.3, 4); g.fill(); g.stroke(); g.beginPath(); for (const k of [.4, 1.1, 1.7]) { g.moveTo(o.x + i * r * .55 - r * .2, o.y - r * k); g.lineTo(o.x + i * r * .55 + r * .2, o.y - r * k); } g.stroke(); } }
  else if (kieu === 'cay') { g.fillStyle = '#5a3f33'; g.fillRect(o.x - r * .2, o.y - r * .6, r * .4, r); g.strokeRect(o.x - r * .2, o.y - r * .6, r * .4, r); g.fillStyle = b.ten.startsWith('Đào') ? '#e79ab8' : '#6f8a4e'; for (const [x, y, k] of [[-.5, -1, .7], [.5, -1.05, .7], [0, -1.55, .8]]) { g.beginPath(); g.arc(o.x + x * r, o.y + y * r, r * k, 0, TAU); g.fill(); g.stroke(); } }
  else if (kieu === 'cot') { g.fillStyle = '#a9b2b4'; g.beginPath(); g.roundRect(o.x - r * .62, o.y - r * 1.7, r * 1.24, r * 2.1, 5); g.fill(); g.stroke(); g.fillStyle = '#c6cecf'; g.beginPath(); g.roundRect(o.x - r * .82, o.y - r * 1.95, r * 1.64, r * .42, 4); g.fill(); g.stroke(); }
  else if (kieu === 'tinh') { g.fillStyle = '#8c86d6'; g.beginPath(); g.moveTo(o.x - r * .8, o.y + r * .3); g.lineTo(o.x - r * .4, o.y - r * 1.2); g.lineTo(o.x + r * .1, o.y - r * 1.8); g.lineTo(o.x + r * .7, o.y - r * .8); g.lineTo(o.x + r * .85, o.y + r * .3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(o.x - r * .3, o.y); g.lineTo(o.x + r * .1, o.y - r * 1.6); g.lineTo(o.x + r * .2, o.y); g.fill(); }
  else { g.fillStyle = shade(b.vat, .22); g.beginPath(); for (let i = 0; i < 8; i++) { const k = 1 + Math.sin(i * 2.3 + r) * .13; g.lineTo(o.x + Math.cos(i / 8 * TAU) * r * k, o.y - r * .35 + Math.sin(i / 8 * TAU) * r * .95 * k); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(o.x - r * .2, o.y - r * .75, r * .5, r * .28, -.3, 0, TAU); g.fill(); }
}

export class Renderer {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.fx = []; this.ps = []; this.cam = { x: 0, y: 0 }; this.do_ = 0; this.dem = 0; this.shake = 0; this.resize(); }
  resize() { const d = Math.min([1, 1.5, 2][HINH.q], window.devicePixelRatio || 1); this.vw = this.cv.clientWidth || innerWidth; this.vh = this.cv.clientHeight || innerHeight; this.cv.width = this.vw * d; this.cv.height = this.vh * d; this.dpr = d; this.z = Math.min(this.vw, this.vh) / (this.vw < this.vh ? 560 : this.vh < 560 ? 530 : 720); this.z = Math.max(.55, this.z); }
  begin(room) { this.room = room; this.floor = floor(room); this.fx = []; this.ps = []; this.cam = { x: room.W / 2, y: room.H / 2 }; this.obs = room.obs.slice().sort((a, b) => a.y - b.y); }
  // đo nhịp khung hình; chậm kéo dài thì giảm độ nét và số hạt
  nhip(dt) { if (!HINH.tu || HINH.q === 0 || dt <= 0) return; this.do_ += dt; if (++this.dem < 50) return; const tb = this.do_ / this.dem; this.do_ = this.dem = 0; if (tb > .0225 && (this.cham = (this.cham || 0) + 1) >= 2) { this.cham = 0; HINH.q--; this.resize(); document.documentElement.classList.toggle('nhe', HINH.q === 0); } else if (tb <= .0225) this.cham = 0; }
  no(x, y, m, n, v = 190) { const mx = [24, 90, 170][HINH.q]; n = Math.ceil(n * [.3, .7, 1][HINH.q]); for (let i = 0; i < n && this.ps.length < mx; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random() * .9); this.ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, l: .3 + Math.random() * .35, m, r: 3 + Math.random() * 5 }); } }
  event(e, me) { // ['f', loại, ...]
    const k = e[1], F = this.fx; if (F.length > 260) F.splice(0, 60);
    if (k === 'd') { let n = 0; for (const q of F) if (q.k === 'd') n++; if (n < [10, 24, 40][HINH.q] || e[5] === 2) F.push({ k, x: e[2] + (Math.random() - .5) * 18, y: e[3], v: e[4], s: e[5], t: 0, l: .75 }); }
    if (k === 't') F.push({ k, x: e[2], y: e[3], v: e[4], c: e[5], t: 0, l: 1.1 }); if (k === 'n') { F.push({ k, x: e[2], y: e[3], r: e[4], el: e[5], t: 0, l: .34 }); this.no(e[2], e[3], C(e[5]), e[4] > 60 ? 9 : 5, 120 + e[4] * 1.6); } if (k === 'v') { F.push({ k, x: e[2], y: e[3], r: e[4], el: e[5], t: 0, l: .26, s: Math.random() }); if (e[4] > 55) this.shake = Math.min(7, this.shake + 2); }
    if (k === 'z') F.push({ k, x: e[2], y: e[3], x2: e[4], y2: e[5], el: e[6], t: 0, l: .24, s: Math.random() * 9 }); if (k === 'q') F.push({ k, x: e[2], y: e[3], a: e[4], R: e[5], w: e[6], el: e[7], t: 0, l: .17 });
    if (k === 'g') F.push({ k, x: e[2], y: e[3], el: e[4], t: 0, l: .32 }); if (k === 'c') F.push({ k: 'n', x: e[2], y: e[3], r: 30, el: e[4], t: 0, l: .22 }); if (k === 's' && e[2] === 'dau' && e[3] === me) this.shake = 9; if (k === 's' && e[2] === 'trum') { this.shake = 14; this.chop = .5; } if (k === 'q') this.no(e[2] + Math.cos(e[4]) * e[5] * .8, e[3] + Math.sin(e[4]) * e[5] * .8, C(e[7]), 2, 120);
  }
  draw(V, me, dt) {
    this.nhip(dt);
    const g = this.g, R = this.room, b = D.BIOMES[R.bi], P = V.pl.find(p => p.id === me) || V.pl[0]; let foc = P; if (P && !P.alive) foc = V.pl.find(p => p.alive) || P; const k = Math.min(1, dt * 7);
    if (foc) { this.cam.x += (foc.x - this.cam.x) * k; this.cam.y += (foc.y - this.cam.y) * k; } const z = this.z, hw = this.vw / 2 / z, hh = this.vh / 2 / z, m = 70; let cx = R.W + m * 2 < hw * 2 ? R.W / 2 : clamp(this.cam.x, hw - m, R.W - hw + m), cy = R.H + m * 2 < hh * 2 ? R.H / 2 : clamp(this.cam.y, hh - m, R.H - hh + m); this.shake = Math.max(0, this.shake - dt * 34); cx += (Math.random() - .5) * this.shake; cy += (Math.random() - .5) * this.shake;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.fillStyle = b.vien; g.fillRect(0, 0, this.vw, this.vh); g.translate(this.vw / 2, this.vh / 2); g.scale(z, z); g.translate(-cx, -cy); const vis = (x, y, r) => Math.abs(x - cx) < hw + r && Math.abs(y - cy) < hh + r;
    g.drawImage(this.floor, 0, 0, R.W, R.H); g.lineWidth = 9; g.strokeStyle = b.vat; g.beginPath(); if (R.tron) g.ellipse(R.W / 2, R.H / 2, R.W / 2, R.H / 2, 0, 0, TAU); else g.roundRect(0, 0, R.W, R.H, 40); g.stroke();
    // quầng dẫn linh
    if (V.ring) { g.fillStyle = 'rgba(255,240,170,.22)'; g.strokeStyle = '#ffe9a0'; g.lineWidth = 4; g.setLineDash([16, 10]); g.lineDashOffset = -V.t * 40; g.beginPath(); g.arc(V.ring.x, V.ring.y, 90, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); }
    // vùng
    for (const a of V.ar) {
      if (!vis(a.x, a.y, a.r)) continue; const c = C(a.el), bad = a.team !== (P?.team ?? 1) && a.vis !== 'suoi';
      if (a.vis === 'cong') { g.strokeStyle = c; g.lineWidth = 3; g.globalAlpha = .8; g.beginPath(); g.arc(a.x, a.y, 24 * (a.d / a.d0), 0, TAU); g.stroke(); g.globalAlpha = 1; continue; }
      if (a.d > 0) { const p = 1 - a.d / (a.d0 || 1); if (a.vis === 'khien') { g.strokeStyle = c; g.globalAlpha = .7; g.lineWidth = 4; g.beginPath(); g.arc(a.x, a.y, 30 + Math.sin(V.t * 8) * 2, 0, TAU); g.stroke(); } else { g.globalAlpha = bad ? .34 : .16; g.fillStyle = bad ? '#ff3b30' : c; g.beginPath(); g.arc(a.x, a.y, a.r, 0, TAU); g.fill(); g.globalAlpha = bad ? .55 : .25; g.beginPath(); g.arc(a.x, a.y, a.r * p, 0, TAU); g.fill(); g.globalAlpha = bad ? 1 : .5; g.strokeStyle = bad ? '#ffd9d2' : c; g.lineWidth = bad ? 3 : 2; g.beginPath(); g.arc(a.x, a.y, a.r, 0, TAU); g.stroke(); } g.globalAlpha = 1; continue; }
      if (a.dur > 0) {
        const f = Math.min(1, a.dur * 2); g.globalAlpha = (bad ? .42 : .26) * f; g.fillStyle = a.vis === 'uyen' ? '#1b1030' : a.vis === 'suoi' ? '#7dffb0' : c; g.beginPath(); g.arc(a.x, a.y, a.r, 0, TAU); g.fill(); g.globalAlpha = .85 * f; g.strokeStyle = bad ? '#ff6a5c' : c; g.lineWidth = 3;
        if (a.vis === 'uyen') { for (let i = 0; i < 3; i++) { g.beginPath(); for (let j = 0; j < 12; j++) { const q = j / 12, an = -V.t * 4 + i * 2.1 + q * 3; g.lineTo(a.x + Math.cos(an) * a.r * (1 - q), a.y + Math.sin(an) * a.r * (1 - q)); } g.stroke(); } }
        else if (a.vis === 'tran') { g.save(); g.translate(a.x, a.y); g.rotate(V.t * .5); g.beginPath(); g.arc(0, 0, a.r, 0, TAU); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 2; i++) { g.beginPath(); for (let j = 0; j < 4; j++) g.lineTo(Math.cos(j / 3 * TAU + i * Math.PI) * a.r, Math.sin(j / 3 * TAU + i * Math.PI) * a.r); g.stroke(); } g.restore(); }
        else { g.beginPath(); g.arc(a.x, a.y, a.r, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      }
    }
    // tia
    for (const q of V.bm) {
      const bad = q.team !== (P?.team ?? 1), c = C(q.el); g.save(); g.translate(q.x, q.y); g.rotate(q.a);
      if (q.d > 0) { const p = 1 - q.d / (q.d0 || 1); g.globalAlpha = bad ? .3 : .15; g.fillStyle = bad ? '#ff3b30' : c; g.fillRect(0, -q.w / 2, q.len, q.w); g.globalAlpha = .5; g.fillRect(0, -q.w / 2 * p, q.len, q.w * p); }
      else { const f = clamp(q.dur * 8, .2, 1); g.globalAlpha = .55 * f; g.fillStyle = c; g.fillRect(0, -q.w * .7, q.len, q.w * 1.4); g.globalAlpha = f; g.fillStyle = bad ? '#fff3ee' : '#fff'; g.fillRect(0, -q.w * .26, q.len, q.w * .52); } g.restore(); g.globalAlpha = 1;
    }
    // vật phẩm
    for (const i of V.it) { if (!vis(i.x, i.y, 30)) continue; const y = i.y + Math.sin(V.t * 4 + i.id) * 3; if (HINH.q) g.drawImage(quang({ lt: '#7fe6ea', hp: '#ff5d6c', duoc: '#8df59a', tinh: '#ffd66b' }[i.k]), i.x - 26, y - 26, 52, 52); g.lineWidth = 2.5; g.strokeStyle = dark; if (i.k === 'lt') { g.fillStyle = '#7fe6ea'; g.beginPath(); g.moveTo(i.x, y - 9); g.lineTo(i.x + 6, y); g.lineTo(i.x, y + 9); g.lineTo(i.x - 6, y); g.closePath(); g.fill(); g.stroke(); } if (i.k === 'hp') { g.fillStyle = '#ff5d6c'; g.beginPath(); g.arc(i.x, y, 9, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(i.x - 5, y - 1.6, 10, 3.2); g.fillRect(i.x - 1.6, y - 5, 3.2, 10); } if (i.k === 'duoc') { g.fillStyle = 'rgba(160,255,170,.25)'; g.beginPath(); g.arc(i.x, i.y, 26 + Math.sin(V.t * 5) * 3, 0, TAU); g.fill(); g.strokeStyle = '#2f7a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(i.x, y + 10); g.lineTo(i.x, y - 4); g.stroke(); g.fillStyle = '#8df59a'; g.strokeStyle = dark; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(i.x + s * 7, y - 2, 8, 4, s * -.5, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#ff8fb4'; g.beginPath(); g.arc(i.x, y - 9, 5, 0, TAU); g.fill(); g.stroke(); } if (i.k === 'tinh') { g.fillStyle = 'rgba(255,214,107,.3)'; g.beginPath(); g.arc(i.x, y, 22, 0, TAU); g.fill(); g.fillStyle = '#ffd66b'; g.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? 5 : 13; g.lineTo(i.x + Math.cos(j / 8 * TAU + V.t) * q, y + Math.sin(j / 8 * TAU + V.t) * q); } g.closePath(); g.fill(); g.stroke(); } }
    // thực thể + vật cản xếp theo y
    const L = []; for (const o of this.obs) if (vis(o.x, o.y, 120)) L.push([o.y, 0, o]); for (const e of V.en) if (e.alive && vis(e.x, e.y, 90)) L.push([e.y, 1, e]); for (const p of V.pl) L.push([p.y, 2, p]); L.sort((a, c) => a[0] - c[0]); for (const [, k, o] of L) k === 0 ? prop(g, o, b.kieu, b) : k === 1 ? this.foe(g, o, V) : this.hero(g, o, V, me);
    // đạn
    for (const p of V.pr) { if (!vis(p.x, p.y, 40)) continue; this.proj(g, p, V, P); }
    this.drawFx(g, dt);
    if (R.haz === 'doc' || V.pvp && V.fog < 9e3 && V.t > 40) { const q = V.fog; g.fillStyle = 'rgba(88,150,60,.36)'; g.beginPath(); g.rect(-200, -200, R.W + 400, R.H + 400); g.arc(R.W / 2, R.H / 2, q, 0, TAU, true); g.fill(); g.strokeStyle = '#b8f28a'; g.lineWidth = 4; g.beginPath(); g.arc(R.W / 2, R.H / 2, q, 0, TAU); g.stroke(); }
    if (R.haz === 'gio' && (V.gx || V.gy)) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2.5; const a = Math.atan2(V.gy, V.gx); for (let i = 0; i < 16; i++) { const x = ((i * 173 + V.t * 300 * Math.cos(a)) % (hw * 2) + hw * 2) % (hw * 2) + cx - hw, y = ((i * 251 + V.t * 300 * Math.sin(a)) % (hh * 2) + hh * 2) % (hh * 2) + cy - hh; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * 46, y - Math.sin(a) * 46); g.stroke(); } }
    if (R.haz === 'toi' && foc) { const q = g.createRadialGradient(foc.x, foc.y, 120, foc.x, foc.y, 330); q.addColorStop(0, 'rgba(6,8,18,0)'); q.addColorStop(1, 'rgba(6,8,18,.9)'); g.fillStyle = q; g.fillRect(cx - hw - 20, cy - hh - 20, hw * 2 + 40, hh * 2 + 40); }
    if (V.slow > 0) { g.fillStyle = 'rgba(150,190,255,.13)'; g.fillRect(cx - hw - 20, cy - hh - 20, hw * 2 + 40, hh * 2 + 40); }
    if (this.chop > 0) { g.fillStyle = `rgba(255,255,255,${this.chop * .9})`; g.fillRect(cx - hw - 20, cy - hh - 20, hw * 2 + 40, hh * 2 + 40); this.chop -= dt * 1.6; }
    if (P) this.arrows(g, V, P, cx, cy, hw, hh);
    if (P && P.hp < P.mhp * .3 && P.alive) { g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); const q = g.createRadialGradient(this.vw / 2, this.vh / 2, Math.min(this.vw, this.vh) * .4, this.vw / 2, this.vh / 2, Math.max(this.vw, this.vh) * .7); q.addColorStop(0, 'rgba(200,20,30,0)'); q.addColorStop(1, `rgba(200,20,30,${.3 + Math.sin(V.t * 6) * .1})`); g.fillStyle = q; g.fillRect(0, 0, this.vw, this.vh); }
  }
  arrows(g, V, P, cx, cy, hw, hh) { // mũi tên chỉ mục tiêu ngoài màn hình
    const T = []; for (const i of V.it) if (i.k === 'duoc' || i.k === 'tinh') T.push([i, i.k === 'duoc' ? '#8df59a' : '#ffd66b']); for (const e of V.en) if (e.boss || e.ai === 'nhan' || e.ai === 'trom') T.push([e, '#ff6a5c']); else if (e.ai === 'tru') T.push([e, '#fff']); if (V.ring) T.push([V.ring, '#ffe9a0']); const n = V.en.filter(e => e.team === 0); if (n.length && n.length <= 3) for (const e of n) if (!e.boss) T.push([e, '#ff9a8c']); if (V.pvp) for (const p of V.pl) if (p !== P && p.alive) T.push([p, '#ff6a5c']); else; else for (const p of V.pl) if (!p.alive && p !== P) T.push([p, '#7dffa0']);
    for (const [t, c] of T) { if (Math.abs(t.x - cx) < hw - 10 && Math.abs(t.y - cy) < hh - 10) continue; const a = Math.atan2(t.y - cy, t.x - cx), k = Math.min((hw - 34) / Math.abs(Math.cos(a) || .001), (hh * .72) / Math.abs(Math.sin(a) || .001)); g.save(); g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); g.rotate(a); g.fillStyle = c; g.strokeStyle = dark; g.lineWidth = 3; g.beginPath(); g.moveTo(15, 0); g.lineTo(-9, -10); g.lineTo(-4, 0); g.lineTo(-9, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  bar(g, x, y, w, k, c, sh = 0) { g.fillStyle = dark; g.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7); g.fillStyle = c; g.fillRect(x - w / 2, y, w * clamp(k, 0, 1), 4); if (sh > 0) { g.fillStyle = '#bfe6ff'; g.fillRect(x - w / 2, y, w * clamp(sh, 0, 1), 2); } }
  marks(g, e, y) { let n = 0; for (let i = 0; i < 10; i++) if (e.st ? e.st[i] > 0 : e.mk >> i & 1) { g.fillStyle = C(i); g.strokeStyle = dark; g.lineWidth = 1.5; g.beginPath(); g.arc(e.x - 12 + n++ * 9, y, 3.6, 0, TAU); g.fill(); g.stroke(); } }
  foe(g, e, V) {
    if (e.under) { g.fillStyle = 'rgba(40,28,18,.5)'; g.beginPath(); g.ellipse(e.x, e.y, e.r * 1.2, e.r * .6, 0, 0, TAU); g.fill(); g.strokeStyle = C(e.el); g.lineWidth = 2; g.stroke(); return; }
    const an = this.room.mut.includes('an') && !e.boss && e.team === 0, al = an ? clamp(.55 + Math.sin(V.t * 1.6 + e.id) * .7, .14, 1) : 1; const up = e.ai === 'nhay' && e.fly ? 34 : 0; g.globalAlpha = al; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(e.x, e.y + e.r * .75, e.r * .95, e.r * .42, 0, 0, TAU); g.fill();
    if (e.boss && HINH.q) g.drawImage(quang(C(e.el)), e.x - e.r * 2.6, e.y - e.r * 2.6, e.r * 5.2, e.r * 5.2); if (e.boss) { g.strokeStyle = C(e.el); g.globalAlpha = .35; g.lineWidth = 5; g.beginPath(); g.arc(e.x, e.y, e.r * 1.45 + Math.sin(V.t * 3) * 3, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    if (e.look?.ao) { drawHero(g, e.x, e.y, e.look, { s: 1.15, flip: Math.cos(e.face) < 0, walk: V.t * 11, mv: 1, toi: e.ten === 'Tâm Ma' }); g.save(); g.translate(e.x, e.y - 2); drawWeapon(g, e.wpn, e.face, e.el); g.restore(); }
    else { const c = beast(e.ai, e.look, e.r, e.el), f = e.ai === 'nhan' || e.ai === 'tru' ? 0 : e.face || 0, sq = 1 + Math.sin(V.t * 9 + e.id) * .045; g.save(); g.translate(e.x, e.y - up); g.rotate(f); if (Math.cos(f) < 0) g.scale(1, -1); g.scale(sq, 2 - sq); g.drawImage(c, -c.z / 2, -c.z / 2, c.z, c.z); g.restore(); }
    if (e.fz > 0) { g.globalAlpha = .55; g.fillStyle = '#c9f3ff'; g.beginPath(); g.arc(e.x, e.y, e.r * 1.15, 0, TAU); g.fill(); } if (e.shell > 0) { g.globalAlpha = .7; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(e.x, e.y, e.r * 1.25, 0, TAU); g.stroke(); } g.globalAlpha = al;
    if (e.hp < e.mhp || e.ai === 'tru' || e.team !== 0) if (e.ai !== 'linh') this.bar(g, e.x, e.y - e.r - 13 - up, Math.max(28, e.r * 1.7), e.hp / e.mhp, e.team ? '#7fe0a2' : '#ff6455'); this.marks(g, e, e.y - e.r - 20 - up); if (e.look?.ao) { g.font = '600 12px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; this.txt(g, e.ten, e.x, e.y - e.r - 34, '#ffd9d2'); } g.globalAlpha = 1;
  }
  txt(g, t, x, y, c) { g.lineWidth = 3.5; g.strokeStyle = dark; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
  hero(g, p, V, me) {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(p.x, p.y + 14, 14, 5.5, 0, 0, TAU); g.fill();
    if (!p.alive) { g.save(); g.translate(p.x, p.y + 8); g.rotate(-1.5); g.globalAlpha = .7; drawHero(g, 0, 0, p.look, { s: 1.1 }); g.restore(); g.globalAlpha = 1; if (!V.pvp && V.pl.length > 1) { g.strokeStyle = '#7dffa0'; g.lineWidth = 5; g.globalAlpha = .35; g.beginPath(); g.arc(p.x, p.y, 80, 0, TAU); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.arc(p.x, p.y, 30, -1.57, -1.57 + p.rev * TAU); g.stroke(); } return; }
    if (HINH.q) g.drawImage(quang(C(p.el)), p.x - 40, p.y - 32, 80, 72); if (p.id === me) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(p.x, p.y + 13, 19, 8, 0, 0, TAU); g.stroke(); }
    if (p.sh > 1) { g.strokeStyle = '#bfe6ff'; g.globalAlpha = .75; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y - 4, 26, 0, TAU); g.stroke(); g.globalAlpha = 1; } if (p.inv > 0 && p.dt <= 0 && Math.sin(V.t * 40) > 0) g.globalAlpha = .5;
    const aim = p.aim ?? p.face, fl = Math.cos(p.mv ? p.face : aim) < 0; drawHero(g, p.x, p.y, p.look, { s: 1.15, flip: fl, walk: V.t * 13, mv: p.mv }); g.save(); g.translate(p.x, p.y - 2); drawWeapon(g, p.wpn, aim + (p.wpn === 'kiem' ? .5 : 0), p.el); g.restore(); if (p.fz > 0) { g.globalAlpha = .55; g.fillStyle = '#c9f3ff'; g.beginPath(); g.arc(p.x, p.y - 4, 22, 0, TAU); g.fill(); } g.globalAlpha = 1;
    this.bar(g, p.x, p.y - 44, 40, p.hp / p.mhp, V.pvp && p.id !== me ? '#ff6455' : '#6fe09a', p.sh / p.mhp); if (V.pl.length > 1) { g.font = '600 12px "Be Vietnam Pro",sans-serif'; g.textAlign = 'center'; this.txt(g, p.ten, p.x, p.y - 51, p.id === me ? '#fff' : V.pvp ? '#ffc1b8' : '#bff5d0'); }
  }
  proj(g, p, V, P) {
    const bad = p.team !== (P?.team ?? 1), c = C(p.el), a = Math.atan2(p.vy, p.vx); g.save(); g.translate(p.x, p.y); if (HINH.q && !p.orb && p.vis !== 'cam' && p.vx * p.vx + p.vy * p.vy > 9000) { g.save(); g.rotate(a); g.globalAlpha = .6; g.drawImage(vet(bad ? '#ff3b50' : c), -p.r * 5.5, -p.r * .8, p.r * 5.5, p.r * 1.6); g.restore(); } if (HINH.q === 2 && !bad) g.drawImage(quang(c), -p.r * 2.4, -p.r * 2.4, p.r * 4.8, p.r * 4.8); g.lineWidth = bad ? 3 : 2; g.strokeStyle = bad ? '#8e1220' : dark; if (!bad && p.team !== undefined && P && V.pl.length > 1 && p.own !== undefined) g.globalAlpha = .8;
    if (p.vis === 'kiem') { g.rotate(p.orb || p.vx === 0 && p.vy === 0 ? V.t * 9 : a); const s = p.r / 8; g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(-13, -3.4); g.lineTo(8, -3); g.lineTo(16, 0); g.lineTo(8, 3); g.lineTo(-13, 3.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-9, -.9, 18, 1.8); }
    else if (p.vis === 'phu') { g.rotate(p.vx || p.vy ? a : Math.sin(V.t * 3 + p.id) * .2); if (bad || p.vx === 0) { g.globalAlpha = .35; g.fillStyle = bad ? '#ff3b30' : c; g.beginPath(); g.arc(0, 0, 20 + Math.sin(V.t * 6) * 3, 0, TAU); g.fill(); g.globalAlpha = 1; } g.fillStyle = '#f3e2a4'; g.fillRect(-6, -9, 12, 18); g.strokeRect(-6, -9, 12, 18); g.strokeStyle = bad ? '#c21f2e' : c; g.beginPath(); g.moveTo(-3, -5); g.lineTo(3, -5); g.moveTo(0, -5); g.lineTo(0, 6); g.stroke(); }
    else if (p.vis === 'dao') { g.rotate(V.t * 15); g.fillStyle = c; g.beginPath(); g.arc(0, 0, p.r, .5, Math.PI * 1.55); g.arc(p.r * .3, -p.r * .1, p.r * .72, Math.PI * 1.5, .6, true); g.closePath(); g.fill(); g.stroke(); }
    else if (p.vis === 'diep') { g.rotate(a); const q = .5 + Math.abs(Math.sin(V.t * 14 + p.id)) * .6; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-1, s * 5.5 * q, 7, 5 * q, s * .5, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#fff'; g.fillRect(-5, -1.2, 11, 2.4); }
    else if (p.vis === 'cam') { g.rotate(a); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(-10, 0, p.r + 6, -.85, .85); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); }
    else { const r = p.r; if (bad) { g.fillStyle = '#ff2f3f'; g.globalAlpha = .28; g.beginPath(); g.arc(0, 0, r + 6, 0, TAU); g.fill(); g.globalAlpha = 1; } g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * .48, 0, TAU); g.fill(); if (p.vis === 'cau') { g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 3; i++) { const q = V.t * 7 + i * 2.1 + p.id; g.moveTo(Math.cos(q) * r * .5, Math.sin(q) * r * .5); g.lineTo(Math.cos(q + .4) * r * 1.5, Math.sin(q + .4) * r * 1.5); } g.stroke(); } }
    g.restore();
  }
  drawFx(g, dt) {
    const bolt = (x, y, x2, y2, s, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); const n = 6; for (let i = 1; i < n; i++) { const q = i / n; g.lineTo(x + (x2 - x) * q + Math.sin(s * 40 + i * 9) * 13, y + (y2 - y) * q + Math.cos(s * 57 + i * 7) * 13); } g.lineTo(x2, y2); g.stroke(); };
    for (const f of this.fx) {
      f.t += dt; const p = f.t / f.l, q = 1 - p; if (q <= 0) continue; const c = C(f.el); g.globalAlpha = q; g.textAlign = 'center';
      if (f.k === 'd') { const big = f.s === 1 || f.s === 2; g.globalAlpha = Math.min(1, q * 2); g.font = `700 ${(big ? 21 : 15) * (1 + Math.max(0, .35 - p))}px Phudu,"Be Vietnam Pro",sans-serif`; this.txt(g, f.v > 99999 ? (f.v / 1000).toFixed(0) + 'k' : f.v, f.x, f.y - p * 34, ['#fff', '#ffdf5e', '#ff5a5a', '#8dffb4'][f.s]); }
      if (f.k === 't') { g.globalAlpha = Math.min(1, q * 2.4); g.font = '700 16px Phudu,"Be Vietnam Pro",sans-serif'; this.txt(g, f.v, f.x, f.y - p * 26, f.c || '#fff'); }
      if (f.k === 'n') { const z = f.r * (1 + p * .7); g.globalAlpha = q * .85; g.drawImage(sang(c), f.x - z, f.y - z, z * 2, z * 2); g.globalAlpha = q; g.strokeStyle = '#fff'; g.lineWidth = 5 * q; g.beginPath(); g.arc(f.x, f.y, f.r * (.45 + p * .55), 0, TAU); g.stroke(); }
      if (f.k === 'v') { g.fillStyle = c; g.globalAlpha = q * .5; g.beginPath(); g.arc(f.x, f.y, f.r, 0, TAU); g.fill(); g.globalAlpha = q; bolt(f.x + 40, f.y - 420, f.x, f.y, f.s, 9, c); bolt(f.x + 40, f.y - 420, f.x, f.y, f.s, 3, '#fff'); }
      if (f.k === 'z') { bolt(f.x, f.y, f.x2, f.y2, f.s, 7, c); bolt(f.x, f.y, f.x2, f.y2, f.s, 2.4, '#fff'); }
      if (f.k === 'q') { g.fillStyle = c; g.globalAlpha = q * .75; g.beginPath(); g.arc(f.x, f.y, f.R, f.a - f.w, f.a - f.w + 2 * f.w * Math.min(1, p * 2.4)); g.arc(f.x, f.y, f.R * .62, f.a - f.w + 2 * f.w * Math.min(1, p * 2.4), f.a - f.w, true); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      if (f.k === 'g') { g.fillStyle = c; g.globalAlpha = q * .45; g.beginPath(); g.ellipse(f.x, f.y - 4, 12, 20, 0, 0, TAU); g.fill(); }
    }
    for (const p of this.ps) { p.t += dt; const q = 1 - p.t / p.l; if (q <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; const z = p.r * q; g.globalAlpha = q; g.drawImage(hat(p.m), p.x - z, p.y - z, z * 2, z * 2); } if (this.ps.length) this.ps = this.ps.filter(p => p.t < p.l);
    g.globalAlpha = 1; this.fx = this.fx.filter(f => f.t < f.l);
  }
}

// ---------- Bản đồ thế giới ----------
const PAL = [['#4f8df0', '#7db4ff', '#ffe5c4', '#a9dd8f', '#6cc089', '#a59fc0', '#ffffff'], ['#5a6fd8', '#8ba0f5', '#ffd9b5', '#ffb082', '#f0846a', '#a0587a', '#fff0e6'], ['#2fa3b5', '#6fd0d2', '#ffeccc', '#ffb7b0', '#ec8a9c', '#9a6f9c', '#fff4f6'], ['#6c8fc9', '#9dbdea', '#eef4fa', '#d3e4f2', '#a5c6de', '#7f93b5', '#ffffff'], ['#a8325a', '#d9546a', '#ffc793', '#f79a62', '#d96a4c', '#7c3a56', '#ffe3c9'], ['#3f3c94', '#625cc4', '#e3cdf7', '#a593e6', '#7f6fd0', '#554a94', '#f6ecff']];
export function drawMap(cv, map) {
  const W = 342, H = 380, c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), r = new RNG(map.seed), P = PAL[map.pal].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]), N = 24, G = [0, 1, 2].map(() => Array.from({ length: N * N }, () => r.next()));
  const ns = (q, x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, s = t => t * t * (3 - 2 * t), at = (a, b) => G[q][((b % N + N) % N) * N + (a % N + N) % N], u = s(fx), v = s(fy); return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v; };
  const hgt = (x, y) => { let h = ns(0, x * 4, y * 4) * .55 + ns(1, x * 9, y * 9) * .28 + ns(2, x * 19, y * 19) * .13; for (const l of map.loc) { const d = Math.hypot(l.x - x, l.y - y); h += Math.max(0, .17 - d) * .85; } const e = Math.max(Math.abs(x - .5), Math.abs(y - .5)); return h - Math.max(0, e - .4) * 1.6; };
  const B = [.3, .39, .43, .56, .67, .77], hh = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = hgt(x / W, y / H); hh.push(h); let i = 0; while (i < 6 && h > B[i]) i++; let k = 1; if (x && Math.abs(h - hh[y * W + x - 1]) > .0065 && h < hh[y * W + x - 1]) k = .93; const o = (y * W + x) * 4; for (let j = 0; j < 3; j++) im.data[o + j] = P[i][j] * k; im.data[o + 3] = 255; } g.putImageData(im, 0, 0);
  const q = cv.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, cv.width, cv.height); const sx = cv.width, sy = cv.height, u = sx / 760; q.lineJoin = 'round'; const free = (x, y) => map.loc.every(l => Math.hypot(l.x - x, l.y - y) > .075); const it = []; for (let i = 0; i < 420; i++) { const x = r.next(), y = r.next(), h = hgt(x, y); if (free(x, y)) it.push([x, y, h]); } it.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of it) { const X = x * sx, Y = y * sy; if (h > .67) { const s = (13 + (h - .67) * 90) * u; q.fillStyle = PAL[map.pal][5]; q.strokeStyle = 'rgba(20,28,30,.7)'; q.lineWidth = 2 * u; q.beginPath(); q.moveTo(X - s, Y + s * .7); q.lineTo(X, Y - s); q.lineTo(X + s, Y + s * .7); q.closePath(); q.fill(); q.stroke(); q.fillStyle = PAL[map.pal][6]; q.beginPath(); q.moveTo(X - s * .32, Y - s * .42); q.lineTo(X, Y - s); q.lineTo(X + s * .32, Y - s * .42); q.lineTo(X, Y - s * .25); q.closePath(); q.fill(); } else if (h > .52) { q.fillStyle = shade(PAL[map.pal][4], -.22); q.strokeStyle = 'rgba(20,28,30,.5)'; q.lineWidth = 1.5 * u; q.beginPath(); q.arc(X, Y, 6.5 * u, 0, TAU); q.fill(); q.stroke(); } else if (h < .33 && r.chance(.5)) { q.strokeStyle = 'rgba(255,255,255,.3)'; q.lineWidth = 2 * u; q.beginPath(); q.arc(X - 5 * u, Y, 5 * u, Math.PI, 0); q.arc(X + 5 * u, Y, 5 * u, Math.PI, 0); q.stroke(); } }
}
