// Tiện ích giao diện
import * as D from './data.js';
import { skillDesc, relicDesc, skillCd } from './gen.js';
import { play } from './audio.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = n => Math.round(n).toLocaleString('vi');
let bt; export function toast(t, ms = 2400) { const b = $('#bao'); b.textContent = t; b.classList.add('ra'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('ra'), ms); }
// Mở tấm thông tin; trả về giá trị data-r của nút được bấm
export function ask(html, { on, dong = false } = {}) {
  return new Promise(res => {
    const l = document.createElement('div'); l.className = 'phu-lop'; l.innerHTML = `<div class="to" role="dialog" aria-modal="true">${html}</div>`; $('#lop').append(l); const close = v => { l.remove(); removeEventListener('keydown', kd); res(v); };
    const kd = e => { if (e.key === 'Escape' && dong && $('#lop').lastElementChild === l) close(null); }; addEventListener('keydown', kd);
    l.addEventListener('click', e => { if (e.target === l && dong) return close(null); const b = e.target.closest('[data-r]'); if (b && !b.disabled) { play('nut'); close(b.dataset.r); } }); on?.(l, close); (l.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
  });
}
export const chips = c => c.map(x => `<span class="chip${x.good ? '' : ' te'}">${esc(x.t)}</span>`).join('');
export const an = (h, m) => `<span class="an${m ? '' : ' son'}" ${m ? `style="--mau:${m}"` : ''}>${h}</span>`;
const pham = q => `<span class="pham" style="color:${D.GRADE[q].mau}">${D.GRADE[q].ten}</span>`;
export const skCard = (s, nut = '', els = []) => `<div class="mon"><div class="hang">${an(D.FORMS[s.f].han, D.EL[s.el].mau)}<div class="g1"><b>${esc(s.ten)}</b><br>${pham(s.q)} <small>Hệ ${D.EL[s.el].ten}${els.includes(s.el) ? ' (hợp căn, +1 tầng)' : ''}, tầng ${(s.lv || 0) + 1}, hồi ${skillCd(s).toFixed(1).replace('.', ',')} giây</small></div></div><p>${esc(skillDesc(s))}</p>${nut ? `<div class="nut">${nut}</div>` : ''}</div>`;
export const pbCard = (b, nut = '') => `<div class="mon"><div class="hang">${an('寶', D.EL[b.el].mau)}<div class="g1"><b>${esc(b.ten)}</b><br>${pham(b.q)}</div></div><p>${esc(relicDesc(b))}</p>${nut ? `<div class="nut">${nut}</div>` : ''}</div>`;
export const perkBtn = (p, i) => { const x = D.PERKS[p]; return `<button class="g" data-r="${i}">${an(['道', '玄', '天'][x.q], ['#9fc7b8', '#7dbcff', '#ffb648'][x.q])}<span class="g1">${esc(x.ten)}<small>${esc(x.mo)}</small></span></button>`; };
export const itemHtml = c => c.filter(x => x.item).map(x => x.item.k === 'cp' ? skCard(x.item) : pbCard(x.item)).join('');
export async function ketqua(title, text, c = [], ok = true, nut = 'Tiếp tục') { play(ok ? 'thanh' : 'hong'); await ask(`<div class="kq ${ok ? 'duoc' : 'hong'}">${esc(title)}</div>${text ? `<p class="loi">${esc(text)}</p>` : ''}${c.length ? `<div>${chips(c)}</div>` : ''}${itemHtml(c)}<div class="lc"><button class="chinh" data-r="1">${nut}</button></div>`); }
