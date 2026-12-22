// Tiện ích giao diện: tấm nổi, thẻ, hiệu ứng nút và chuyển cảnh
import * as D from './data.js';
import { skillDesc, relicDesc, skillCd } from './gen.js';
import { play } from './audio.js';
import { ic, icPhep, veCanh } from './art.js';
import { hash } from './rng.js';
import { S, xy, o as khung } from './man.js';
export { ic, icPhep };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = n => Math.round(n).toLocaleString('vi');
export const hat = s => parseInt(hash(String(s)), 36) >>> 0;
export const cauHinh = { rung: 1 };
export const it = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rung = v => { if (cauHinh.rung) try { navigator.vibrate?.(v); } catch { } };
let bt; export function toast(t, ms = 2400) { const b = $('#bao'); b.textContent = t; b.classList.add('ra'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('ra'), ms); }

// Gợn sóng khi chạm nút. Chỉ dùng transform/opacity nên nhẹ với máy yếu
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('button'); if (!b || b.disabled || it || b.classList.contains('dd') || !b.animate) return; const r = khung(b.getBoundingClientRect()), z = xy(e), s = document.createElement('span'); s.className = 'song'; s.style.left = z.x - r.left + 'px'; s.style.top = z.y - r.top + 'px'; b.append(s);
  const k = Math.max(r.width, r.height) / 20; s.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: .38 }, { transform: `translate(-50%,-50%) scale(${k})`, opacity: 0 }], { duration: 480, easing: 'ease-out' }).onfinish = () => s.remove();
});
document.addEventListener('click', e => { if (e.target.closest?.('button')) rung(8); });

// Chuyển cảnh: quầng màu loang ra từ điểm chạm, đổi màn ở giữa rồi tan đi
let dx = 0, dy = 0, dang = false; addEventListener('pointerdown', e => { ({ x: dx, y: dy } = xy(e)); }, true);
export async function quet(giua, chu = '', san = false) {
  if (it || !document.body.animate) return giua?.(); if (dang) return giua?.(); dang = true; const q = document.createElement('div'); q.className = 'quet'; q.innerHTML = `<i></i><i></i>${chu ? `<strong>${esc(chu)}</strong>` : ''}`; document.body.append(q);
  try {
    const x = dx || S.w / 2, y = dy || S.h / 2, k = Math.hypot(Math.max(x, S.w - x), Math.max(y, S.h - y)) / 96, T = s => `translate(${x}px,${y}px) scale(${s})`, a = [...q.querySelectorAll('i')];
    const w = a.map((c, i) => c.animate([{ transform: T(0) }, { transform: T(k) }], { duration: san ? 1 : 330, delay: san ? 0 : i * 90, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' }).finished); q.querySelector('strong')?.animate([{ transform: 'translateY(26px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: san ? 0 : 180, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'both' });
    await Promise.race([Promise.all(w), new Promise(r => setTimeout(r, 700))]); giua?.(); await new Promise(r => setTimeout(r, chu ? 300 : 50)); q.style.pointerEvents = 'none'; q.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'both' }); setTimeout(() => q.remove(), 270);
  } finally { dang = false; }
}
// Pháo giấy khi có tin vui
export function phao(g, n = 22) {
  if (it || !g?.animate) return; const M = ['#ff6f5c', '#ffb648', '#7c6cf0', '#38c793', '#ff4d7d', '#4fa9ff']; for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'phao'; s.style.background = M[i % 6]; if (i % 3 === 0) s.style.borderRadius = '50%'; g.append(s); const a = Math.random() * 6.283, d = 60 + Math.random() * 130; s.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .8 - 30}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d * .8 + 60}px) rotate(${Math.random() * 720}deg) scale(.7)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'both' }).onfinish = () => s.remove(); }
}

// Mở tấm thông tin; trả về giá trị data-r của nút được bấm
export function ask(html, { on, dong = false, cls = '' } = {}) {
  return new Promise(res => {
    const l = document.createElement('div'); l.className = 'phu-lop'; l.innerHTML = `<div class="to ${cls}" role="dialog" aria-modal="true">${dong ? `<button class="dongx" aria-label="Đóng">${ic('dong')}</button>` : ''}${html}</div>`; const an_ = $('.to>.anh', l); if (an_) { const t = document.createElement('div'); t.className = 'than'; while (an_.nextSibling) t.append(an_.nextSibling); an_.after(t); an_.parentElement.classList.add('coanh'); } $('#lop').append(l); let xong = false;
    const close = v => { if (xong) return; xong = true; removeEventListener('keydown', kd); if (it) l.remove(); else { l.classList.add('di'); setTimeout(() => l.remove(), 190); } res(v); };
    const kd = e => { if (e.key === 'Escape' && dong && $$('#lop .phu-lop:not(.di)').pop() === l) close(null); }; addEventListener('keydown', kd);
    l.addEventListener('click', e => { if (e.target === l && dong || e.target.closest('.dongx')) return close(null); const b = e.target.closest('[data-r]'); if (b && !b.disabled) { play('nut'); close(b.dataset.r); } }); veCanh(l); on?.(l, close); (l.querySelector('button:not(:disabled):not(.dongx)'))?.focus({ preventScroll: true });
  });
}
export const chips = c => c.map((x, i) => `<span class="chip${x.good ? '' : ' te'}" style="--i:${i}">${esc(x.t)}</span>`).join('');
export const an = (h, m) => `<span class="an${m ? '' : ' son'}" ${m ? `style="--mau:${m}"` : ''}>${h}</span>`;
export const he = e => `<span class="he" style="--mau:${D.EL[e].mau}">${D.EL[e].ten}</span>`;
const pham = q => `<span class="he" style="--mau:${D.GRADE[q].mau}">${D.GRADE[q].ten}</span>`;
export const skCard = (s, nut = '', els = []) => `<div class="mon"><div class="hang">${an(icPhep(s.f), D.EL[s.el].mau)}<div class="g1"><b>${esc(s.ten)}</b><div class="nhan">${pham(s.q)}${he(s.el)}<small>Tầng ${(s.lv || 0) + 1}${els.includes(s.el) ? ' +1 hợp căn' : ''}, hồi ${skillCd(s).toFixed(1).replace('.', ',')} giây</small></div></div></div><p>${esc(skillDesc(s))}</p>${nut ? `<div class="nut">${nut}</div>` : ''}</div>`;
export const pbCard = (b, nut = '') => `<div class="mon"><div class="hang">${an(ic('mach'), D.EL[b.el].mau)}<div class="g1"><b>${esc(b.ten)}</b><div class="nhan">${pham(b.q)}${he(b.el)}</div></div></div><p>${esc(relicDesc(b))}</p>${nut ? `<div class="nut">${nut}</div>` : ''}</div>`;
export const perkBtn = (p, i) => { const x = D.PERKS[p]; return `<button class="g hiem${x.q}" data-r="${i}">${an(['道', '玄', '天'][x.q], ['#9fd9c0', '#8fc4ff', '#ffc061'][x.q])}<span class="g1">${esc(x.ten)}<small>${esc(x.mo)}</small></span></button>`; };
export const itemHtml = c => c.filter(x => x.item).map(x => x.item.k === 'cp' ? skCard(x.item) : pbCard(x.item)).join('');
export async function ketqua(title, text, c = [], ok = true, nut = 'Tiếp tục', to = false) { play(ok ? 'thanh' : 'hong'); await ask(`<div class="huy ${ok ? 'duoc' : 'hong'}"><i class="tia"></i><span>${ic(to ? 'len' : ok ? 'dung' : 'dong')}</span></div><div class="kq">${esc(title)}</div>${text ? `<p class="loi giuax">${esc(text)}</p>` : ''}${c.length ? `<div class="giuax">${chips(c)}</div>` : ''}${itemHtml(c)}<div class="lc"><button class="chinh giuax" data-r="1">${nut}</button></div>`, { cls: 'kqto', on: l => { if (ok) phao($('.huy', l), to ? 34 : 18); } }); }
