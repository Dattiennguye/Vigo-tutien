// Máy chủ Vigo Tu Tiên: phát tệp tĩnh + phòng chơi thời gian thực qua WebSocket
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { RNG, Seen, newSeed, clamp } from './public/js/rng.js';
import * as D from './public/js/data.js';
import * as G from './public/js/gen.js';
import { Sim } from './public/js/sim.js';
import { snapshot, intro } from './public/js/net.js';

const PORT = process.env.PORT || 3000, ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const cache = new Map();
function file(p) {
  const st = fs.statSync(p), k = p + st.mtimeMs; let c = cache.get(k); if (c) return c; const raw = fs.readFileSync(p), ext = path.extname(p);
  c = { raw, type: MIME[ext] || 'application/octet-stream', gz: ['.html', '.js', '.css', '.svg', '.webmanifest'].includes(ext) ? zlib.gzipSync(raw) : null, etag: '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16) + '"', long: ext === '.woff2' || ext === '.png' }; cache.set(k, c); return c;
}
const server = http.createServer((req, res) => {
  let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (u === '/healthz') { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ok: true, nguoi: clients.size, phong: rooms.size })); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  if (u.endsWith('/')) u += 'index.html'; const p = path.normalize(path.join(ROOT, u)); if (p !== ROOT && !p.startsWith(ROOT + path.sep)) { res.writeHead(403).end(); return; }
  try {
    const f = file(p), h = { 'content-type': f.type, etag: f.etag, 'cache-control': f.long ? 'public, max-age=604800' : 'no-cache', 'x-content-type-options': 'nosniff', vary: 'accept-encoding' };
    if (req.headers['if-none-match'] === f.etag) { res.writeHead(304, h).end(); return; } let b = f.raw; if (f.gz && /gzip/.test(req.headers['accept-encoding'] || '')) { b = f.gz; h['content-encoding'] = 'gzip'; } h['content-length'] = b.length; res.writeHead(200, h).end(req.method === 'HEAD' ? undefined : b);
  } catch { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Không tìm thấy'); }
});

// ---------- Phòng chơi ----------
const MAXP = 6, GONE = 45e3, clients = new Set(), rooms = new Map(), seats = new Map(), bang = []; // seats: mã giữ chỗ -> {room, pid}
const send = (ws, m) => { if (ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
const code = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({ length: 4 }, () => A[crypto.randomInt(A.length)]).join(''); } while (rooms.has(c)); return c; };

class Room {
  constructor(mode, pub) { this.code = code(); this.mode = mode === 'dao' ? 'dao' : 'thap'; this.pub = !!pub; this.P = new Map(); this.n = 0; this.host = null; this.phase = 'cho'; this.floor = 0; this.sim = null; this.r = new RNG(newSeed()); this.seen = new Seen(); this.chat = []; this.timer = null; rooms.set(this.code, this); }
  all(m) { const s = JSON.stringify(m); for (const p of this.P.values()) send(p.ws, s); }
  live() { return [...this.P.values()].filter(p => p.ws); }
  state() { this.all({ t: 'phong', code: this.code, mode: this.mode, pub: this.pub, phase: this.phase, floor: this.floor, host: this.host, P: [...this.P.values()].map(p => ({ pid: p.pid, ten: p.base.ten, look: p.base.look, wpn: p.base.wpn, on: !!p.ws, ok: p.ok, wins: p.wins, picked: p.picked, perks: p.run?.perks.length || 0, sk: (p.run || p.base).skills.map(s => ({ ten: s.ten, el: s.el, f: s.f })) })) }); }
  join(ws, build) {
    if (this.P.size >= MAXP) return 'Phòng đã đủ người.'; const pid = ++this.n, p = { pid, ws, base: build, run: null, ok: false, wins: 0, picked: true, offers: null, tok: crypto.randomBytes(12).toString('hex'), st: { dmg: 0, kills: 0 } };
    this.P.set(pid, p); this.host ??= pid; ws.room = this; ws.p = p; seats.set(p.tok, { room: this, pid }); send(ws, { t: 'vao', pid, tok: p.tok, code: this.code }); this.say(null, `${p.base.ten} đã vào phòng.`); this.state(); return null;
  }
  back(ws, pid) { const p = this.P.get(pid); if (!p) return false; if (p.ws && p.ws !== ws) { p.ws.room = null; p.ws.close(); } clearTimeout(p.goneT); p.ws = ws; ws.room = this; ws.p = p; send(ws, { t: 'vao', pid, tok: p.tok, code: this.code, back: 1 }); this.state(); if (this.sim) { send(ws, this.startMsg(p, true)); this.replay(ws); } if (p.offers) send(ws, { t: 'chon', offers: p.offers, floor: this.floor, left: Math.max(1, Math.round((this.pickEnd - Date.now()) / 1000)) }); return true; }
  replay(ws) { // dựng lại yêu thú đang sống cho người vừa kết nối lại
    const o = []; for (const e of this.sim.en) if (e.alive) o.push(['e', e.id, e.ai, e.el, e.ten, e.look, Math.round(e.r), e.team, e.boss ? 1 : 0, Math.round(e.x), Math.round(e.y), e.wpn || '']); send(ws, { ...snapshot(this.sim), o });
  }
  drop(ws, hard) {
    const p = ws.p; if (!p || p.ws !== ws) return; p.ws = null; if (this.sim) { const q = this.sim.pl.find(x => x.pid === p.pid); if (q) q.i = { mx: 0, my: 0, s: 0 }; } const rm = () => { this.P.delete(p.pid); seats.delete(p.tok); if (this.sim) { const q = this.sim.pl.find(x => x.pid === p.pid); if (q?.alive) { q.revive = 0; q.hp = 0; q.alive = 0; q.dn = 1; } } if (this.host === p.pid) this.host = this.live()[0]?.pid ?? [...this.P.keys()][0] ?? null; if (!this.P.size) return this.close(); this.state(); this.checkPicks(); };
    if (this.host === p.pid) { const n = this.live()[0]; if (n) this.host = n.pid; } if (hard) { this.say(null, `${p.base.ten} rời phòng.`); rm(); } else { p.goneT = setTimeout(rm, GONE); this.state(); this.checkPicks(); }
  }
  close() { clearInterval(this.timer); clearTimeout(this.pickT); for (const p of this.P.values()) { clearTimeout(p.goneT); seats.delete(p.tok); } rooms.delete(this.code); }
  say(from, m) { const c = { t: 'chat', from, m }; this.chat.push(c); if (this.chat.length > 30) this.chat.shift(); this.all(c); }

  begin() {
    if (this.phase === 'tran' || this.phase === 'chon') return; const L = this.live(); if (this.mode === 'dao' && L.length < 2) return this.all({ t: 'loi', m: 'Luận đạo cần ít nhất 2 người.' }); if (L.some(p => p.pid !== this.host && !p.ok)) return this.all({ t: 'loi', m: 'Còn người chưa sẵn sàng.' });
    this.floor = 0; for (const p of this.P.values()) { p.run = this.fresh(p); p.wins = 0; p.st = { dmg: 0, kills: 0 }; } this.next();
  }
  fresh(p) { const b = JSON.parse(JSON.stringify(p.base)); b.perks = []; b.relics = []; b.skills.forEach(s => { s.q = Math.min(s.q, 2); s.m = s.m.slice(0, 2); s.lv = 0; }); if (!b.skills.length) b.skills.push(G.genSkill(this.r, { q: 0, el: b.el })); return b; }
  next() {
    const r = this.r; this.floor++; this.phase = 'tran'; const f = this.floor, pvp = this.mode === 'dao', lv = pvp ? 5 + f : (f - 1); const np = this.live().length; if (!np) return this.stop();
    let o; if (pvp) o = { obj: 'pvp', lv, haz: f === 1 ? 'khong' : r.pick(['khong', ...D.HAZ_IDS.slice(1)].filter(h => h !== 'doc')) };
    else if (f % 5 === 0) o = { obj: 'boss', lv, boss: this.seen.fresh(() => G.genBoss(r, { power: Math.floor(f / 8) }), G.bossSig) }; else if (f % 5 === 3) o = { obj: 'kiep', lv, haz: 'khong', kiep: this.seen.fresh(() => G.genKiep(r, Math.floor(f / 3), 0), G.kiepSig) }; else o = { lv };
    const room = this.seen.fresh(() => G.genRoom(r, o), G.roomSig); if (o.obj === 'kiep') { room.W = room.H = 1200; } if (pvp) { room.W = room.H = 950 + 90 * np; room.obs = room.obs.filter(b => Math.hypot(b.x - room.W / 2, b.y - room.H / 2) < room.W * .3); }
    const B = []; for (const p of this.P.values()) if (p.ws) { if (!p.run) { p.run = this.fresh(p); for (let i = 1; i < f; i++) p.run.perks.push(...G.perkChoices(r, p.run.perks, 1)); } B.push({ ...p.run, lv, pid: p.pid }); }
    this.sim = new Sim({ room, builds: B, pvp }); this.room = room; this.state(); for (const p of this.P.values()) send(p.ws, this.startMsg(p)); let last = performance.now(), acc = -900, k = 0; clearInterval(this.timer);
    this.timer = setInterval(() => { const n = performance.now(); acc += Math.min(200, n - last); last = n; let c = 0; while (acc >= 33.3 && c++ < 5) { acc -= 33.3; this.sim.step(1 / 30); if (++k % 2 === 0 || this.sim.done) this.push(); if (this.sim.done) return this.end(); } if (acc > 200) acc = 0; }, 16);
  }
  startMsg(p, back) { return { t: 'tran', room: this.room, pl: intro(this.sim), me: this.sim.pl.find(q => q.pid === p.pid)?.id ?? this.sim.pl[0].id, floor: this.floor, pvp: this.mode === 'dao', skills: (p.run || p.base).skills, back: back ? 1 : 0 }; }
  push() { this.all(snapshot(this.sim)); this.sim.out.length = 0; }
  end() {
    clearInterval(this.timer); const s = this.sim; this.sim = null; for (const q of s.pl) { const p = this.P.get(q.pid); if (p) { p.st.dmg += q.dmg; p.st.kills += q.kc; } }
    if (this.mode === 'dao') { const w = this.P.get(s.winner); if (w) w.wins++; const champ = [...this.P.values()].find(p => p.wins >= 3); this.all({ t: 'xong', win: 1, ten: w?.base.ten || 'Không ai', dao: 1 }); if (champ || this.P.size < 2 || this.floor > 12) return this.over(champ || w); this.offer(w); }
    else { this.all({ t: 'xong', win: s.win ? 1 : 0, floor: this.floor }); if (!s.win) return this.over(); if (this.floor % 5 === 0) this.record(); this.offer(); }
  }
  record() { const e = { ten: [...this.P.values()].map(p => p.base.ten).join(', '), f: this.floor, c: this.code }; const i = bang.findIndex(b => b.c === e.c && b.ten === e.ten); if (i >= 0) { if (bang[i].f >= e.f) return; bang.splice(i, 1); } bang.push(e); bang.sort((a, b) => b.f - a.f); bang.length = Math.min(bang.length, 10); }
  over(w) { this.phase = 'cho'; const tang = this.mode === 'dao' ? 0 : this.floor - 1; if (tang) { const f = this.floor; this.floor = tang; this.record(); this.floor = f; } this.all({ t: 'het', mode: this.mode, tang, win: w ? w.base.ten : null, wpid: w?.pid, bang: [...this.P.values()].map(p => ({ ten: p.base.ten, dmg: Math.round(p.st.dmg), kills: p.st.kills, wins: p.wins })) }); for (const p of this.P.values()) { p.ok = false; p.run = null; p.offers = null; } this.floor = 0; this.state(); }
  offer(w) {
    this.phase = 'chon'; this.pickEnd = Date.now() + 25e3; for (const p of this.P.values()) { if (!p.run) { p.picked = true; continue; } const r = this.r, o = [], n = this.mode === 'dao' && w && p !== w ? 4 : 3; const pk = G.perkChoices(r, p.run.perks, n, this.floor); for (let i = 0; i < n; i++) { const k = i === n - 1 ? r.w([['cp', 5], ['pb', 3], ['up', 3]]) : 'dt'; if (k === 'dt') o.push({ k, id: pk[i] }); if (k === 'cp') o.push({ k, o: this.seen.fresh(() => G.genSkill(r, { luck: this.floor * 3, el: r.chance(.4) ? p.run.el : null }), G.skillSig) }); if (k === 'pb') o.push({ k, o: this.seen.fresh(() => G.genRelic(r, { luck: this.floor * 3 }), G.relicSig) }); if (k === 'up') o.push({ k, ten: 'Mọi công pháp tăng 1 tầng' }); } p.offers = o; p.picked = false; send(p.ws, { t: 'chon', offers: o, floor: this.floor, left: 25 }); }
    this.state(); clearTimeout(this.pickT); this.pickT = setTimeout(() => { for (const p of this.P.values()) if (!p.picked) this.pick(p, 0, true); this.go(); }, 25e3);
  }
  pick(p, i, quiet) { if (this.phase !== 'chon' || p.picked || !p.offers) return; const o = p.offers[clamp(i | 0, 0, p.offers.length - 1)], b = p.run; if (o.k === 'dt') b.perks.push(o.id); if (o.k === 'cp') { if (b.skills.length < 3) b.skills.push(o.o); else { b.skills.shift(); b.skills.push(o.o); } } if (o.k === 'pb') { b.relics.push(o.o); if (b.relics.length > 3) b.relics.shift(); } if (o.k === 'up') b.skills.forEach(s => s.lv = (s.lv || 0) + 1); p.picked = true; p.offers = null; if (!quiet) { this.state(); this.checkPicks(); } }
  checkPicks() { if (this.phase === 'chon' && [...this.P.values()].every(p => p.picked || !p.ws)) { for (const p of this.P.values()) if (!p.picked) this.pick(p, 0, true); this.go(); } }
  go() { clearTimeout(this.pickT); if (this.phase !== 'chon') return; this.phase = 'nghi'; setTimeout(() => { if (rooms.has(this.code) && this.phase === 'nghi') this.next(); }, 700); }
  stop() { this.phase = 'cho'; this.sim = null; this.state(); }
}

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16384, perMessageDeflate: { threshold: 700, zlibDeflateOptions: { level: 1 }, concurrencyLimit: 4, serverNoContextTakeover: true, clientNoContextTakeover: true } });
wss.on('connection', ws => {
  clients.add(ws); ws.alive = true; ws.n = 0; ws.rs = Date.now(); ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => { });
  ws.on('close', () => { clients.delete(ws); ws.room?.drop(ws); });
  ws.on('message', d => {
    const now = Date.now(); if (now - ws.rs > 1000) { ws.rs = now; ws.n = 0; } if (++ws.n > 70) return; let m; try { m = JSON.parse(d); } catch { return; } if (!m || typeof m !== 'object') return; const R = ws.room, p = ws.p;
    try {
      switch (m.t) {
        case 'i': { const q = R?.sim?.pl.find(x => x.pid === p.pid); if (q) q.i = { mx: clamp(+m.x || 0, -1, 1), my: clamp(+m.y || 0, -1, 1), s: (m.s | 0) & 15 }; break; }
        case 'ds': send(ws, { t: 'ds', on: clients.size, bang, P: [...rooms.values()].filter(r => r.pub && r.P.size < MAXP).slice(0, 20).map(r => ({ code: r.code, mode: r.mode, n: r.P.size, floor: r.floor, phase: r.phase, ten: r.P.get(r.host)?.base.ten || '' })) }); break;
        case 'lai': { const s = seats.get(String(m.tok)); if (!s || !s.room.back(ws, s.pid)) send(ws, { t: 'mat' }); break; }
        case 'tao': if (R) R.drop(ws, true); if (rooms.size >= 200) { send(ws, { t: 'loi', m: 'Máy chủ đang quá tải.' }); break; } new Room(m.mode, m.pub).join(ws, G.sanitizeBuild(m.build)); break;
        case 'vao': { const c = String(m.code || '').toUpperCase().trim(), r = rooms.get(c); if (!r) { send(ws, { t: 'loi', m: `Không có phòng ${c.slice(0, 6).replace(/[^A-Z0-9]/g, '')}.` }); break; } if (R === r) break; if (R) R.drop(ws, true); const e = r.join(ws, G.sanitizeBuild(m.build)); if (e) send(ws, { t: 'loi', m: e }); else for (const x of r.chat.slice(0, -1)) send(ws, x); break; }
        case 'roi': if (R) { R.drop(ws, true); ws.room = null; ws.p = null; } send(ws, { t: 'roi' }); break;
        case 'ok': if (R && R.phase === 'cho') { p.ok = !!m.v; R.state(); } break;
        case 'mode': if (R && R.host === p.pid && R.phase === 'cho') { R.mode = m.v === 'dao' ? 'dao' : 'thap'; R.state(); } break;
        case 'di': if (R && R.host === p.pid) R.begin(); break;
        case 'chon': if (R) R.pick(p, m.i); break;
        case 'chat': { const s = String(m.m || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 140); if (R && s && now - (ws.ct || 0) > 500) { ws.ct = now; R.say(p.base.ten, s); } break; }
        case 'ping': send(ws, { t: 'pong', n: m.n }); break;
      }
    } catch (e) { console.error('Lỗi xử lý', m.t, e); }
  });
});
setInterval(() => { for (const ws of clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 25e3).unref();
server.listen(PORT, '0.0.0.0', () => console.log('Vigo Tu Tiên chạy ở cổng ' + PORT));
process.on('SIGTERM', () => { for (const ws of clients) send(ws, { t: 'loi', m: 'Máy chủ đang cập nhật, sẽ tự kết nối lại.' }); server.close(); setTimeout(() => process.exit(0), 800); });
