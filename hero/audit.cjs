// Measured audit of hero/index.html in headless Edge (real GPU via ANGLE).
const { chromium } = require('playwright-core');
const path = require('path');
const url = 'file:///' + path.resolve(__dirname, 'index.html').split(path.sep).join('/');

const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

(async () => {
  const b = await chromium.launch({ channel: 'msedge' });

  // 1. Contrast: hide the text, read the brightest/darkest background pixels inside each text box.
  for (const [vw, vh] of [[1440, 900], [1024, 768], [390, 844]]) {
    for (const t of [0, 4, 8]) {
      const p = await b.newPage({ viewport: { width: vw, height: vh } });
      await p.goto(url + '?t=' + t);
      await p.waitForFunction(() => window.__heroReady);
      const boxes = await p.evaluate(() => ['.copy h1', '.copy .sub', '.brand span'].map((s) => {
        const r = document.querySelector(s).getBoundingClientRect();
        return { s, x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(document.querySelector(s)).color };
      }));
      await p.addStyleTag({ content: '.copy *,.brand span{color:transparent!important}' });
      await p.waitForTimeout(300);
      const buf = await p.screenshot();
      const res = await p.evaluate(async ({ png, boxes }) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        return boxes.map((bx) => {
          const d = g.getImageData(bx.x, bx.y, Math.max(1, bx.w), Math.max(1, bx.h)).data;
          let lo = [255, 255, 255], hi = [0, 0, 0], loL = 9, hiL = -1;
          for (let i = 0; i < d.length; i += 16) {
            const px = [d[i], d[i + 1], d[i + 2]]; const L = px[0] * 0.3 + px[1] * 0.59 + px[2] * 0.11;
            if (L < loL * 255 || loL === 9) { loL = L / 255; lo = px; }
            if (L > hiL) { hiL = L; hi = px; }
          }
          return { s: bx.s, c: bx.c, darkestBg: lo, brightestBg: hi };
        });
      }, { png: buf.toString('base64'), boxes });
      for (const r of res) {
        const fg = r.c.match(/\d+/g).slice(0, 3).map(Number);
        console.log(`contrast ${vw}x${vh} t=${t} ${r.s.padEnd(12)} worst ${ratio(fg, r.darkestBg).toFixed(2)}:1 (bg ${r.darkestBg})`);
      }
      await p.close();
    }
  }

  // 2. Overflow, tap targets, tab order at several widths.
  for (const [vw, vh] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } });
    await p.goto(url + '?t=2');
    await p.waitForFunction(() => window.__heroReady);
    const r = await p.evaluate(() => {
      const out = { overflowX: document.documentElement.scrollWidth > innerWidth, targets: [], overlap: false };
      for (const el of document.querySelectorAll('a:not(.skip), button')) {
        if (el.closest('[hidden]')) continue;
        const b = el.getBoundingClientRect();
        out.targets.push(`${(el.textContent.trim() || el.getAttribute('aria-label') || '').slice(0, 18)} ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
      const sub = document.querySelector('.sub').getBoundingClientRect(), cta = document.querySelector('.cta').getBoundingClientRect();
      out.gapSubToCta = Math.round(cta.top - sub.bottom);
      out.h1 = getComputedStyle(document.querySelector('h1')).fontSize;
      return out;
    });
    console.log(`layout ${vw}x${vh}`, JSON.stringify(r));
    await p.close();
  }

  // 3. Keyboard: tab order and visible focus.
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(url + '?t=2');
    await p.waitForFunction(() => window.__heroReady);
    const order = [];
    for (let i = 0; i < 5; i++) {
      await p.keyboard.press('Tab');
      order.push(await p.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return `${a.tagName}.${a.className}[${cs.outlineStyle} ${cs.outlineWidth}]`; }));
    }
    console.log('tab order', order.join(' → '));
    await p.focus('.menu-btn');
    await p.keyboard.press('Enter');
    const menu = await p.evaluate(() => ({ expanded: document.querySelector('.menu-btn').getAttribute('aria-expanded'), open: !document.getElementById('menu').hidden, focus: document.activeElement.textContent.slice(0,40) }));
    await p.keyboard.press('Escape');
    const after = await p.evaluate(() => ({ open: !document.getElementById('menu').hidden, focus: document.activeElement.className }));
    console.log('menu', JSON.stringify(menu), '→ Esc', JSON.stringify(after));
    await p.close();
  }

  // 4. Render loop pauses offscreen and when hidden.
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(() => { const raf = window.requestAnimationFrame; window.__rafs = 0; window.requestAnimationFrame = (f) => { window.__rafs++; return raf(f); }; });
    await p.goto(url);
    await p.waitForFunction(() => window.__heroReady);
    const count = async () => { const a = await p.evaluate(() => window.__rafs); await p.waitForTimeout(1000); return (await p.evaluate(() => window.__rafs)) - a; };
    const onscreen = await count();
    await p.evaluate(() => { const d = document.createElement('div'); d.style.height = '3000px'; document.body.append(d); scrollTo(0, 2500); });
    await p.waitForTimeout(300);
    const off = await count();
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); const back = await count(); console.log(`raf/s onscreen ${onscreen}, scrolled away ${off}, back ${back}`);
    await p.close();
  }

  // 5. WebGL refused → poster.
  {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p.goto(url);
    await p.waitForTimeout(1500);
    console.log('no-webgl class', await p.evaluate(() => document.querySelector('.hero').className));
    await p.screenshot({ path: path.join(__dirname, 'shots/fallback-poster.png') });
    await p.close();
  }
  await b.close();
})();
