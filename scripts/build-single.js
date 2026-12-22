// Gói toàn bộ phần chơi đơn thành một tệp HTML duy nhất: dist/vigo-tutien.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { build } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), P = path.join(R, 'public'), rd = f => fs.readFileSync(path.join(P, f), 'utf8');
const js = (await build({ entryPoints: [path.join(P, 'js/main.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = rd('style.css').replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(P, f)).toString('base64')})`);
const html = rd('index.html').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '').replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`).replace('<script type="module" src="js/main.js"></script>', () => `<script>globalThis.VTT_DON=1</script><script>${js}</script>`);
fs.mkdirSync(path.join(R, 'dist'), { recursive: true }); fs.writeFileSync(path.join(R, 'dist/vigo-tutien.html'), html); console.log('dist/vigo-tutien.html', (html.length / 1024).toFixed(0) + ' KB');
