const { chromium } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(`PAGE: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`); });
  page.on('requestfailed', r => errors.push(`REQUEST: ${r.url()} ${r.failure()?.errorText}`));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'verify-hero.png' });
  console.log('TITLE', await page.title());
  console.log('ERRORS', JSON.stringify(errors));
  console.log('HERO', await page.locator('#hero-title').evaluate(el => ({ opacity: getComputedStyle(el).opacity, text: el.innerText, box: el.getBoundingClientRect().toJSON() })));
  console.log('CANVAS', await page.locator('#molecular-canvas').evaluate(el => ({ width: el.width, height: el.height })));
  console.log('OVERFLOW', await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth })));
  console.log('BUTTON_BORDERS', await page.$$eval('button', buttons => buttons.map(b => ({ text: b.innerText.trim().slice(0, 18), border: getComputedStyle(b).borderWidth })).filter(b => b.border !== '0px')));
  console.log('KEYS', await page.evaluate(() => [...document.querySelectorAll('.btn, .btn-icon, .seg')].map(k => ({
    cls: k.className,
    radius: getComputedStyle(k).borderRadius,
    h: Math.round(k.getBoundingClientRect().height)
  }))));
  console.log('SCROLL_PROGRESS', await page.evaluate(() => document.querySelector('#scroll-progress-bar').style.transform));
  const axe = await new AxeBuilder({ page }).analyze();
  console.log('A11Y', JSON.stringify(axe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))));
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 700) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'verify-desktop.png', fullPage: true });
  await page.locator('#lab').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'verify-lab.png' });
  console.log('ACTIVE_NAV', await page.locator('.desktop-nav a.active').getAttribute('href'));
  await page.locator('#tab-dna').focus();
  await page.keyboard.press('ArrowRight');
  console.log('LAB_TAB_KEYBOARD', await page.locator('#tab-protein').getAttribute('aria-selected'));
  await page.locator('#engine-group [aria-checked=true]').focus();
  await page.keyboard.press('ArrowRight');
  console.log('ENGINE_KEYBOARD', await page.evaluate(() => ({
    engine: document.querySelector('#engine-group [aria-checked=true]').dataset.engine,
    slide: document.querySelector('#engine-group').style.getPropertyValue('--i')
  })));
  await page.keyboard.press('ArrowLeft');
  await page.locator('#run-analysis').click();
  await page.waitForTimeout(950);
  console.log('RUN_PROGRESS', await page.locator('#run-analysis').evaluate(el => ({ busy: el.getAttribute('aria-busy'), progress: el.style.getPropertyValue('--run-progress'), label: el.innerText })));
  await page.waitForSelector('#result-card:not([hidden])', { timeout: 10000 });
  console.log('LAB_RESULT', await page.locator('#result-card').innerText());
  await page.locator('#tab-dna').click();
  await page.locator('#sequence-input').fill('INVALID');
  await page.locator('#run-analysis').click();
  console.log('INVALID_STATE', await page.locator('#sequence-input').getAttribute('aria-invalid'));
  await page.locator('#sequence-input').fill('ATGC');
  await page.locator('#sequence-input').press('Control+Enter');
  await page.waitForTimeout(300);
  console.log('SHORTCUT_RUN', await page.locator('#run-analysis').getAttribute('aria-busy'));
  await page.waitForSelector('#result-card:not([hidden])', { timeout: 10000 });
  await page.locator('#docs').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator('#code-tab-python').focus();
  await page.keyboard.press('ArrowRight');
  console.log('CODE_TAB_KEYBOARD', await page.locator('#code-tab-cli').getAttribute('aria-selected'));
  await page.locator('#modules').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.locator('[aria-controls="module-protein"]').click();
  await page.waitForTimeout(600);
  console.log('MODULE_OPEN', await page.locator('#module-protein').isVisible(), await page.locator('#module-protein').evaluate(el => el.getBoundingClientRect().height));
  await page.locator('.release-trigger').scrollIntoViewIfNeeded();
  await page.locator('.release-trigger').click();
  console.log('DIALOG_OPEN', await page.locator('#release-dialog').evaluate(el => el.open));
  console.log('GITHUB_LINK', await page.locator('.github-button').getAttribute('href'));
  await page.locator('.dialog-close').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.locator('.hero-actions .btn').first().hover();
  await page.waitForTimeout(350);
  await page.locator('.hero-actions').screenshot({ path: 'verify-keys.png' });
  console.log('HOVER_STATE', await page.evaluate(() => {
    const dot = document.querySelector('.hero-actions .btn .btn-dot');
    return { dot: getComputedStyle(dot).transform, arrow: getComputedStyle(dot.querySelector('i')).transform };
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  console.log('MOBILE_OVERFLOW', await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth })));
  await page.screenshot({ path: 'verify-mobile-hero.png' });
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 550) {
    await page.evaluate(v => window.scrollTo(0, v), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'verify-mobile.png', fullPage: true });
  await page.locator('.menu-toggle').click();
  console.log('MENU_OPEN', await page.locator('#mobile-menu').isVisible());
  await page.locator('.menu-toggle').click();
  const mobileAxe = await new AxeBuilder({ page }).analyze();
  console.log('MOBILE_A11Y', JSON.stringify(mobileAxe.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }))));
  await browser.close();
})();
