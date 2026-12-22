// Khung màn hình. Game chơi ngang: nếu điện thoại đang dọc (hoặc khóa xoay) thì tự xoay cả giao diện 90 độ.
// Mọi nơi khác dùng S.w, S.h và xy() thay cho innerWidth và clientX/clientY.
export const S = { w: 0, h: 0, ep: false, kieu: '', chieu: 'ngang' };
const H = document.documentElement, cham = matchMedia('(pointer: coarse)'), nghe = [];
export const khiDoi = f => nghe.push(f);
export function doKhung() {
  const a = document.activeElement; if (S.kieu && a?.tagName === 'INPUT' && a.type === 'text' && cham.matches) return; // bàn phím ảo đang mở
  const W = innerWidth, K = innerHeight, ep = S.chieu === 'ngang' && K > W && cham.matches, w = ep ? K : W, h = ep ? W : K, kieu = w >= 900 && h > 560 ? 'may' : w > h ? 'ngang' : 'doc'; if (w === S.w && h === S.h && ep === S.ep && kieu === S.kieu) return;
  const doi = kieu !== S.kieu; Object.assign(S, { w, h, ep, kieu }); H.classList.remove('may', 'ngang', 'doc'); H.classList.add(kieu); H.classList.toggle('ep', ep); H.classList.toggle('thap', kieu === 'doc' && h <= 720); H.style.setProperty('--vw', w / 100 + 'px'); H.style.setProperty('--vh', h / 100 + 'px'); for (const f of nghe) f(doi);
}
addEventListener('resize', doKhung); addEventListener('focusout', () => setTimeout(doKhung, 250)); doKhung();
export const xy = e => S.ep ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
export const o = r => S.ep ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : r;
export async function toanMan() {
  if (document.fullscreenElement) return document.exitFullscreen(); try { await H.requestFullscreen({ navigationUI: 'hide' }); if (S.chieu === 'ngang') await screen.orientation?.lock?.('landscape'); } catch { }
}
