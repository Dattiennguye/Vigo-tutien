import { khiDoi } from './man.js';
import { title, setOnline, world, G } from './game.js';
import { openOnline } from './online.js';
import { current } from './battle.js';
setOnline(() => openOnline());
const q = new URLSearchParams(location.search).get('phong'); title();
if (q) { history.replaceState(null, '', location.pathname); openOnline(q); }
if ('serviceWorker' in navigator && location.protocol === 'https:' && !globalThis.VTT_DON) navigator.serviceWorker.register('sw.js').catch(() => { });
khiDoi(doi => { if (!doi) return; if (document.querySelector('.tg')) world(); else if (document.querySelector('.dau')) title(); });
globalThis.VTT = { G, cur: current };
