// Builds hero/index.html: one file with Three.js, the scene, CSS, fonts and logo inlined.
// No network requests at runtime; works from file://. Run: node build.mjs
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const here = (p) => new URL(p, import.meta.url);
const b64 = (p, type) => `data:${type};base64,${readFileSync(p).toString('base64')}`;
const font = (w) => b64(here(`node_modules/@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff2`), 'font/woff2');

const js = (await build({
  entryPoints: [here('src/main.js').pathname.replace(/^\/(\w:)/, '$1')],
  bundle: true, minify: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none',
})).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const css = readFileSync(here('src/style.css'), 'utf8')
  .replace('__M500__', font(500)).replace('__M700__', font(700));

const html = readFileSync(here('src/index.html'), 'utf8')
  .replaceAll('__LOGO__', b64(here('../assets/rvu-logo-indigo.png'), 'image/png'))
  .replace('__CSS__', () => css)
  .replace('__JS__', () => js);

writeFileSync(here('index.html'), html);
console.log(`hero/index.html  ${(html.length / 1024).toFixed(0)} KB  (js ${(js.length / 1024).toFixed(0)} KB)`);
