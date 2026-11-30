// Screenshots of hero/index.html in headless Edge.
// node shoot.cjs                → loop moments + mobile + reduced motion
// node shoot.cjs poster         → poster.jpg (1920x1200, text hidden)
const { chromium } = require('playwright-core');
const path = require('path');
const url = 'file:///' + path.resolve(__dirname, 'index.html').replace(/\\/g, '/');

(async () => {
  const b = await chromium.launch({ channel: 'msedge', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shot = async (name, q, vp, opts = {}) => {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: opts.reduce ? 'reduce' : 'no-preference', isMobile: !!opts.mobile, hasTouch: !!opts.mobile });
    const p = await ctx.newPage();
    p.on('console', (m) => m.type() === 'error' && console.log(name, 'console:', m.text()));
    p.on('pageerror', (e) => console.log(name, 'pageerror:', e.message));
    await p.goto(url + q);
    await p.waitForFunction(() => window.__heroReady || document.querySelector('.hero.no-webgl'), null, { timeout: 90000 });
    await p.waitForTimeout(1200);
    if (opts.hideText) await p.addStyleTag({ content: '.bar,.copy,.cta,.veil,.skip{display:none!important}' });
    await p.screenshot({ path: path.join(__dirname, opts.out || `shots/${name}.png`), type: opts.out?.endsWith('.jpg') ? 'jpeg' : 'png', quality: opts.out?.endsWith('.jpg') ? 82 : undefined });
    console.log('ok', name);
    await ctx.close();
  };
  if (process.argv[2] === 'poster') {
    await shot('poster', '?t=2.2', { width: 1920, height: 1200 }, { hideText: true, out: 'poster.jpg' });
  } else {
    const desk = { width: 1440, height: 900 };
    await shot('loop-0s', '?t=0', desk);
    await shot('loop-4s', '?t=4', desk);
    await shot('loop-8s', '?t=8', desk);
    await shot('mobile-390', '?t=4', { width: 390, height: 844 }, { mobile: true });
    await shot('reduced-motion', '', desk, { reduce: true });
  }
  await b.close();
})();
