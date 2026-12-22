// Chơi mạng: sảnh, phòng, leo tháp chung và luận đạo
import * as D from './data.js';
import { $, $$, esc, num, toast, ask, chips, an, skCard, pbCard, perkBtn, ic, quet, phao } from './ui.js';
import { drawFace } from './render.js';
import { fightNet, banner } from './battle.js';
import { NetView } from './net.js';
import { G, meta, save, title } from './game.js';
import { randomBuild } from './gen.js';
import { RNG, newSeed } from './rng.js';
import { play } from './audio.js';
import { canh } from './art.js';

const DON = !!globalThis.VTT_DON || location.protocol === 'file:'; // bản một tệp: không có máy chủ kèm theo
const KHUNG = DON && self !== top; // đang xem trong khung, không nối mạng được
let ws = null, st = null, me = 0, ds = null, chat = [], F = null, V = null, sheet = null, tok = null, on = false, tries = 0, seen = 0, ping = 0, build = null, moi = null, view = '';
try { tok = sessionStorage.getItem('vtt.cho'); } catch { }
const setTok = t => { tok = t; try { t ? sessionStorage.setItem('vtt.cho', t) : sessionStorage.removeItem('vtt.cho'); } catch { } };
const send = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const url = () => { const h = (meta.opt.may || '').trim(); if (KHUNG) return null; if (h) return h.replace(/^http/, 'ws').replace(/\/+$/, '').replace(/^(?!wss?:)/, 'wss://') + '/ws'; return DON ? null : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'; };
function myBuild() { if (G.L && !build?.rnd) { const b = G.build(); return { ...b, skills: G.L.skills }; } if (!build) { build = { ...randomBuild(new RNG(newSeed())), rnd: 1 }; } return { ...build, ten: (meta.opt.ten || build.ten) }; }

function connect() {
  const u = url(); if (!u) return; try { ws = new WebSocket(u); } catch { ws = null; return draw(); } const w = ws; draw();
  w.onopen = () => { tries = 0; draw(); if (tok) send({ t: 'lai', tok }); else hello(); }; w.onmessage = e => { if (w === ws) recv(JSON.parse(e.data)); };
  w.onclose = () => { if (w !== ws) return; ws = null; if (!on) return; tries++; draw(); setTimeout(() => { if (on && !ws) connect(); }, Math.min(8000, 700 * tries)); };
}
function hello() { send({ t: 'ds' }); if (moi) { send({ t: 'vao', code: moi, build: myBuild() }); moi = null; } }
setInterval(() => { if (ws?.readyState === 1) { if (!st && on) send({ t: 'ds' }); send({ t: 'ping', n: Math.round(performance.now()) }); } }, 4000);

function recv(m) {
  switch (m.t) {
    case 'pong': ping = Math.round(performance.now() - m.n); $('#phongtin').textContent = `Độ trễ ${ping} ms`; break;
    case 'ds': ds = m; if (!st) draw(); break; case 'loi': toast(m.m, 3200); break; case 'mat': setTok(null); st = null; stop(); hello(); draw(); break;
    case 'vao': me = m.pid; setTok(m.tok); if (!m.back) chat = []; break; case 'roi': st = null; setTok(null); stop(); draw(); send({ t: 'ds' }); break;
    case 'phong': { const o = st?.P.length; st = m; if (o && m.P.length > o) play('nhat'); if (!F) draw(); if (sheet) { const n = $('#chochon'); if (n) n.textContent = wait(); } break; }
    case 'chat': chat.push(m); if (chat.length > 60) chat.shift(); { const c = $('.tro'); if (c) { c.innerHTML = chatHtml(); c.scrollTop = 1e6; } else if (m.from) toast(`${m.from}: ${m.m}`); } break;
    case 'tran': quet(null, m.pvp ? `Hiệp ${m.floor}` : `Tầng ${m.floor}`, true); closeSheet(); stop(); V = new NetView(m.room, m.pl, m.pvp); { const mine = V.pl.find(p => p.id === m.me); F = fightNet({ V, meId: m.me, build: { skills: mine.sk.map(s => ({ ...s })) }, send, title: m.pvp ? `Hiệp ${m.floor}` : `Tầng ${m.floor}`, onAuto: v => { meta.opt.auto = v; save(); } }); if (mine.pid !== me) toast('Bạn sẽ vào từ trận kế tiếp.'); } break;
    case 's': V?.apply(m); break;
    case 'xong': banner(m.dao ? `${m.ten} thắng hiệp` : m.win ? 'Qua tầng' : 'Toàn quân ngã xuống', '', 1500); break;
    case 'chon': setTimeout(() => { stop(); draw(); pick(m); }, 900); break;
    case 'het': setTimeout(() => { closeSheet(); stop(); draw(); over(m); }, 1300); break;
  }
}
const stop = () => { F?.stop(); F = null; V = null; }, closeSheet = () => { if (sheet) { const s = sheet; sheet = null; s(null); } };
const wait = () => { const w = st?.P.filter(p => p.on && !p.picked).map(p => p.ten); return w?.length ? 'Đang chờ: ' + w.join(', ') : 'Chuẩn bị vào trận'; };
async function pick(m) {
  const T = o => o.k === 'cp' ? skCard(o.o) : o.k === 'pb' ? pbCard(o.o) : ''; let left = m.left, iv; const html = `${canh(m.floor * 97 + me)}<h2>Chọn một</h2><p id="demnguoc"></p><div class="lc">${m.offers.map((o, i) => o.k === 'dt' ? perkBtn(o.id, i) : o.k === 'up' ? `<button class="g" data-r="${i}">${an(ic('len'), '#ffc061')}<span class="g1">Tinh tiến<small>${esc(o.ten)}</small></span></button>` : `<div>${T(o).replace(/<\/div>$/, `<div class="nut"><button class="chinh" data-r="${i}">Lấy ${o.k === 'cp' ? 'công pháp này' : 'pháp bảo này'}</button></div></div>`)}</div>`).join('')}</div>`;
  const r = await ask(html, { on: (l, c) => { sheet = c; const t = () => { const d = $('#demnguoc', l); if (d) d.textContent = `Tự chọn sau ${left--} giây.`; if (left < -1) c(null); }; t(); iv = setInterval(t, 1000); } }); clearInterval(iv); sheet = null; if (r !== null) { send({ t: 'chon', i: +r }); play('thanh'); if (!F) { ask(`<h2>Đã chọn</h2><p id="chochon" class="loi">${esc(wait())}</p>`, { on: (l, c) => { sheet = c; } }); } }
}
async function over(m) {
  let c = []; const mine = m.bang.find(b => b.ten === st?.P.find(p => p.pid === me)?.ten); if (m.mode === 'thap' && m.tang) { if (G.L && !G.L.dead) c = G.apply({ lt: 14 * m.tang, tu: Math.min(40, m.tang * 4) }); const d = Math.floor(m.tang / 5); if (d) { meta.diem += d; c.push({ t: `Điểm luân hồi +${d}`, good: 1 }); } save(); }
  if (m.mode === 'dao' && m.wpid === me) { meta.diem += 1; c.push({ t: 'Điểm luân hồi +1', good: 1 }); save(); } play(m.win || m.tang > 4 ? 'dot' : 'nga');
  await ask(`<div class="huy duoc"><i class="tia"></i><span>${ic('sao')}</span></div><div class="kq">${m.mode === 'dao' ? esc(m.win || 'Không ai') + ' đoạt ngôi luận đạo' : m.tang ? `Vượt qua ${m.tang} tầng tháp` : 'Ngã ngay tầng đầu'}</div><div class="ds">${m.bang.sort((a, b) => b.wins - a.wins || b.dmg - a.dmg).map(b => `<div class="mon hang gian"><b>${esc(b.ten)}</b><small>${m.mode === 'dao' ? b.wins + ' hiệp thắng, ' : ''}${num(b.dmg)} sát thương, hạ ${b.kills}</small></div>`).join('')}</div>${c.length ? `<div>${chips(c)}</div>` : ''}<div class="lc"><button class="chinh" data-r="1">Về phòng</button></div>`, { on: (l, x) => { sheet = x; phao($('.huy', l), 24); } }); sheet = null;
}
const chatHtml = () => chat.map(c => c.from ? `<div><b>${esc(c.from)}</b>: ${esc(c.m)}</div>` : `<div><i>${esc(c.m)}</i></div>`).join('') || '<i>Chưa ai nói gì.</i>';
const MODE = { thap: ['Trấn Yêu Tháp', 'Cùng nhau leo tháp, mỗi tầng một thử thách, cứ 5 tầng một trùm, có tầng cả đội cùng độ kiếp. Đứng cạnh người ngã để đỡ dậy.'], dao: ['Luận đạo', 'Đánh lẫn nhau, thắng 3 hiệp trước là thắng. Ai cũng cùng cảnh giới, người thua được chọn nhiều hơn.'] };

function draw() {
  if (!on || F) return; const keep = $('#noi')?.value, focus = document.activeElement?.id, man = $('#man'), b = myBuild(); let h = '';
  if (!st) {
    const may = `<div class="mon"><b>Địa chỉ máy chủ</b><p>Dán địa chỉ trang Render của game, ví dụ vigo-tutien.onrender.com.</p><div class="hang" style="margin-top:8px"><input type="text" id="may" value="${esc(meta.opt.may || '')}" placeholder="vigo-tutien.onrender.com" autocapitalize="off" spellcheck="false"><button data-o="may">Nối</button></div></div>`;
    const cn = ws?.readyState === 1; h = `<div class="hang gian"><button data-o="ve" aria-label="Về trang đầu" style="padding:0;width:48px;display:grid;place-items:center;border-radius:50%">${ic('lui')}</button><h2 class="g1">Chơi cùng bạn bè</h2></div>${KHUNG ? '<p class="loi">Đây là bản chơi thử một mình. Để chơi cùng bạn bè, hãy mở game từ địa chỉ Render của bạn.</p>' : DON ? `<p>Bản này chạy riêng một mình nên cần nối tới máy chủ để chơi mạng.</p>${may}` : ''}${!cn && url() ? `<p class="loi">Đang nối máy chủ${tries > 1 ? `, lần ${tries}. Máy chủ miễn phí ngủ khi vắng người, cần khoảng một phút để thức dậy.` : '...'}</p>` : ''}
    <div class="ng"><canvas width="88" height="88" id="mt"></canvas><div class="g1"><b>${esc(b.ten)}</b><br><small>${D.WEAPONS[b.wpn].ten}, hệ ${D.EL[b.el].ten}. ${b.skills.map(s => esc(s.ten)).join(', ')}</small></div></div><div class="hang boc">${G.L ? `<button data-o="ai">${build?.rnd ? 'Dùng nhân vật đang tu' : 'Dùng nhân vật ngẫu nhiên'}</button>` : ''}${build?.rnd || !G.L ? '<button data-o="doi">Đổi nhân vật khác</button>' : ''}</div>${build?.rnd || !G.L ? `<input type="text" id="tenm" maxlength="20" placeholder="Tên hiển thị" value="${esc(meta.opt.ten || '')}">` : ''}
    ${cn ? `<h3>Vào phòng bạn bè</h3><div class="hang"><input type="text" id="ma" maxlength="4" placeholder="Mã 4 chữ" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase"><button class="chinh" data-o="vao">Vào</button></div><h3>Mở phòng mới</h3><div class="ds">${Object.keys(MODE).map(k => `<div class="mon"><b>${MODE[k][0]}</b><p>${MODE[k][1]}</p><div class="nut"><button class="chinh" data-o="tao:${k}:0">Phòng riêng</button><button data-o="tao:${k}:1">Phòng công khai</button></div></div>`).join('')}</div><h3>Phòng công khai</h3><div class="ds">${ds?.P.length ? ds.P.map(p => `<div class="ng"><div class="g1"><b>${esc(p.ten)}</b><br><small>${MODE[p.mode][0]}, ${p.n}/6 người${p.floor ? `, tầng ${p.floor}` : ''}</small></div><button data-o="vao:${p.code}">Vào</button></div>`).join('') : '<p class="nho">Chưa có phòng nào. Mở một phòng rồi rủ bạn vào.</p>'}</div>${ds?.bang.length ? `<h3>Kỷ lục leo tháp</h3><div class="so" style="grid-template-columns:1fr">${ds.bang.map(b => `<div><span>${esc(b.ten)}</span><b>Tầng ${b.f}</b></div>`).join('')}</div>` : ''}<p class="nho">${ds ? `${ds.on} người đang trực tuyến.` : ''}</p>` : ''}`;
  } else {
    const host = st.host === me, m = st.P.find(p => p.pid === me); h = `<div class="hang gian"><div><small>Mã phòng</small><div class="ma">${st.code}</div></div><div class="hang"><button data-o="chia">Mời bạn</button><button class="phu" data-o="roi">Rời</button></div></div>${!ws ? '<p class="loi">Mất kết nối, đang nối lại...</p>' : ''}<div class="mon"><b>${MODE[st.mode][0]}</b><p>${MODE[st.mode][1]}</p>${host && st.phase === 'cho' ? `<div class="nut"><button data-o="mode">Đổi sang ${MODE[st.mode === 'dao' ? 'thap' : 'dao'][0]}</button></div>` : ''}</div>
    <div class="ds">${st.P.map((p, i) => `<div class="ng ${p.on ? '' : 'tat'}"><canvas width="88" height="88" data-p="${i}"></canvas><div class="g1"><b>${esc(p.ten)}</b>${p.pid === me ? ' (bạn)' : ''}<br><small>${p.sk.map(s => esc(s.ten)).join(', ')}</small></div><small>${!p.on ? 'Mất kết nối' : p.pid === st.host ? 'Chủ phòng' : p.ok ? 'Sẵn sàng' : 'Chưa sẵn sàng'}</small></div>`).join('')}</div>
    <div class="lc hang">${st.phase !== 'cho' ? '<p>Đang giữa lượt chơi. Bạn sẽ vào từ trận kế tiếp.</p>' : host ? `<button class="chinh g1" data-o="di">Bắt đầu${st.P.length > 1 ? ` (${st.P.length} người)` : st.mode === 'dao' ? ' (cần 2 người)' : ' một mình'}</button>` : `<button class="chinh g1" data-o="ok">${m?.ok ? 'Khoan đã' : 'Sẵn sàng'}</button>`}</div>
    <div class="tro">${chatHtml()}</div><form class="hang" id="ct"><input type="text" id="noi" maxlength="140" placeholder="Nói với cả phòng" autocomplete="off"><button>Gửi</button></form>`;
  }
  if (h === view && $('.trangrong')) return; const vals = {}; $$('.trangrong input').forEach(i => vals[i.id] = i.value); view = h; const y = man.scrollTop; man.innerHTML = `<div class="trangrong">${h}</div>`; for (const k in vals) { const i = document.getElementById(k); if (i) i.value = vals[k]; } if (keep && $('#noi')) $('#noi').value = keep; if (focus) document.getElementById(focus)?.focus(); man.scrollTop = y; const c = $('.tro'); if (c) c.scrollTop = 1e6; if ($('#mt')) drawFace($('#mt'), b.look); $$('canvas[data-p]').forEach(c => drawFace(c, st.P[c.dataset.p].look)); $('#ct')?.addEventListener('submit', e => { e.preventDefault(); const i = $('#noi'); if (i.value.trim()) send({ t: 'chat', m: i.value }); i.value = ''; }); $('#tenm')?.addEventListener('change', e => { meta.opt.ten = e.target.value.trim(); save(); });
}
document.addEventListener('click', async e => {
  const q = e.target.closest('[data-o]'); if (!q || q.disabled) return; const [o, a, b] = q.dataset.o.split(':'); play('nut'); const T = $('#tenm'); if (T) { meta.opt.ten = T.value.trim(); save(); }
  if (o === 've') { on = false; ws?.close(); ws = null; st = null; view = ''; quet(title); } if (o === 'may') { meta.opt.may = $('#may').value.trim(); save(); const w = ws; ws = null; w?.close(); tries = 0; connect(); }
  if (o === 'ai') { build = build?.rnd ? null : { ...randomBuild(new RNG(newSeed())), rnd: 1 }; draw(); } if (o === 'doi') { build = { ...randomBuild(new RNG(newSeed())), rnd: 1 }; draw(); }
  if (o === 'tao') send({ t: 'tao', mode: a, pub: b === '1', build: myBuild() }); if (o === 'vao') { const c = a || $('#ma').value; if (c.trim().length !== 4) return toast('Mã phòng gồm 4 ký tự.'); send({ t: 'vao', code: c, build: myBuild() }); }
  if (o === 'roi') send({ t: 'roi' }); if (o === 'mode') send({ t: 'mode', v: st.mode === 'dao' ? 'thap' : 'dao' }); if (o === 'di') send({ t: 'di' }); if (o === 'ok') send({ t: 'ok', v: !st.P.find(p => p.pid === me)?.ok });
  if (o === 'chia') { const u = `${location.origin}${location.pathname}?phong=${st.code}`; if (DON) return toast(`Gửi bạn bè mã phòng: ${st.code}`); try { if (navigator.share) await navigator.share({ title: 'Vigo Tu Tiên', text: `Vào phòng ${st.code} đánh với mình!`, url: u }); else { await navigator.clipboard.writeText(u); toast('Đã chép đường dẫn mời.'); } } catch { toast(`Mã phòng: ${st.code}`); } }
});
export function openOnline(code) { on = true; view = ''; if (code) moi = code; if (!ws) connect(); draw(); if (ws?.readyState === 1 && moi) hello(); }
