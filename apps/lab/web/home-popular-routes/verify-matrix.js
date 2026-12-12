async (page) => {
  // Every home-popular-routes version at 390 / 768 / 1440 x ar / en x light / dark. v2 and v4 are shot with the
  // optional prices switch on (the harder state); reports overflow, shadows, small touch targets, console errors.
  const browser = page.context().browser();
  const versions = ['v2-chip-tabs', 'v3-route-ledger', 'v4-from-here'];
  const report = [];
  for (const v of versions) {
    const out = `F:/Goteav/hub/apps/lab/web/home-popular-routes/${v}/shots/`;
    for (const w of [390, 768, 1440]) for (const lang of ['ar', 'en']) for (const theme of ['light', 'dark']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      await ctx.routeWebSocket(/.*/, () => {});
      const p = await ctx.newPage();
      const errors = [];
      p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
      p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
      const name = `${w}-${lang === 'ar' ? 'rtl' : 'ltr'}-${theme}`;
      try {
        await p.goto(`http://127.0.0.1:7320/lab/frame-web.html#/home-popular-routes/${v}?lang=${lang}&theme=${theme}`);
        await p.waitForSelector('section[aria-labelledby="routes-title"]', { timeout: 15000 });
        const sw = p.locator('[role=switch]');
        if (await sw.count()) await sw.click();
        await p.waitForTimeout(1200);
        const sec = p.locator('section[aria-labelledby="routes-title"]');
        const metrics = await p.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const shadows = [...document.querySelectorAll('.gv-home *')].filter((el) => getComputedStyle(el).boxShadow !== 'none').length;
          const small = [...document.querySelectorAll('a,button,[role=tab],[role=switch]')].filter((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.height < 43.5; }).map((el) => el.textContent.trim().slice(0, 20) + ':' + Math.round(el.getBoundingClientRect().height));
          return { overflow: document.documentElement.scrollWidth > vw, shadows, small };
        });
        await sec.screenshot({ path: out + name + '.png' });
        report.push({ v, name, ...metrics, errors });
      } catch (e) { report.push({ v, name, failed: String(e).slice(0, 200), errors }); }
      await ctx.close();
    }
  }
  return report.filter((r) => r.failed || r.overflow || r.shadows || r.small?.length || r.errors.length).concat([{ total: report.length }]);
}
