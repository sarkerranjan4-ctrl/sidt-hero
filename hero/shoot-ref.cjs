const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://aicm.store/', { waitUntil: 'networkidle', timeout: 60000 }).catch(e=>console.log(e.message));
  for (const t of [0,2000,2000]) { await p.waitForTimeout(t+500); }
  await p.screenshot({ path: 'shots/ref-a.png' });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'shots/ref-b.png' });
  await b.close();
})();
