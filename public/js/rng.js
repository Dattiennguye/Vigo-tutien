// Bộ sinh số ngẫu nhiên có hạt giống (dùng chung cho trình duyệt và máy chủ)
export class RNG {
  constructor(seed) { this.s = (seed >>> 0) || 1; }
  next() {
    this.s = (this.s + 0x6D2B79F5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  f(a, b) { return a + (b - a) * this.next(); }
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); }
  chance(p) { return this.next() < p; }
  pick(a) { return a[Math.floor(this.next() * a.length)]; }
  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  some(a, n) { return this.shuffle(a).slice(0, n); }
  // chọn theo trọng số: items = [[giá trị, trọng số], ...]
  w(items) {
    let s = 0; for (const i of items) s += i[1];
    let r = this.next() * s;
    for (const i of items) { r -= i[1]; if (r <= 0) return i[0]; }
    return items[items.length - 1][0];
  }
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
export const newSeed = () => (Math.random() * 4294967296) >>> 0;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// Sổ chống trùng: mỗi nội dung sinh ra có "dấu vân tay"; đã gặp thì không sinh lại,
// kể cả ở kiếp sau (sổ được lưu cùng dữ liệu người chơi).
export class Seen {
  constructor(list = []) { this.set = new Set(list); }
  has(sig) { return this.set.has(hash(sig)); }
  add(sig) {
    this.set.add(hash(sig));
    if (this.set.size > 15000) { const it = this.set.values(); for (let i = 0; i < 3000; i++) this.set.delete(it.next().value); }
  }
  fresh(gen, sigOf, tries = 60) {
    let v;
    for (let i = 0; i < tries; i++) { v = gen(); if (!this.has(sigOf(v))) break; }
    this.add(sigOf(v));
    return v;
  }
  list() { return [...this.set]; }
}
