/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');
const origin = 'https://winnebago.xsc.demo.adobe.com';

test.beforeEach(async ({ page }) => {
  let bootstrap = false;
  await page.route('**/site/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.slice('/site/'.length);
    const bootstrapMocks = {
      'scripts/aem.js': `
        const noop = () => {};
        export const buildBlock = noop, loadHeader = noop, loadFooter = noop,
          decorateButtons = noop, decorateIcons = noop, decorateBlocks = noop,
          decorateTemplateAndTheme = noop, waitForFirstImage = noop,
          readBlockConfig = () => ({}), toClassName = value => value,
          toCamelCase = value => value, getMetadata = () => '', sampleRUM = noop;
        sampleRUM.enhance = noop;
        export async function loadSection(section) { section.style.display = ''; }
        export async function loadSections(main) {
          main.querySelectorAll('.section').forEach(section => { section.style.display = ''; });
        }
        export function loadCSS(href) {
          return new Promise(resolve => {
            const link = document.createElement('link');
            link.rel = 'stylesheet'; link.href = href; link.onload = resolve;
            document.head.append(link);
          });
        }`,
      'scripts/target.js': 'export const isUePreviewHost = () => false, loadTarget = async () => {}, applyTargetHeroMboxIfConfigured = async () => {};',
      'scripts/experimentation.js': 'export const runExperimentation = async () => {}, showExperimentationOverlay = () => {};',
      'ue/scripts/ue-utils.js': 'export const moveInstrumentation = () => {};',
      'tools/sidekick/aem-genai-variations.js': '',
    };
    await route.fulfill({
      body: bootstrap && Object.hasOwn(bootstrapMocks, filename)
        ? bootstrapMocks[filename] : await readFile(path.join(root, filename)),
      contentType: filename.endsWith('.js') ? 'text/javascript' : 'text/css',
    });
  });
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.gaTestLoads = (window.gaTestLoads || 0) + 1;',
  }));
  const head = await readFile(path.join(root, 'head.html'), 'utf8');
  const persona = head.match(/<script nonce="aem">[\s\S]*?<\/script>/)[0];
  await page.route(
    (url) => url.pathname === '/insights-fixture'
    || /^\/(owners|discover)(\/|$)/.test(url.pathname)
    || ['/owners-club', '/discoveries', '/models/owners', '/models', '/inventory'].includes(url.pathname),
    (route) => {
      bootstrap ||= new URL(route.request().url()).searchParams.has('bootstrap');
      const height = new URL(route.request().url()).searchParams.has('short') ? 0 : 2400;
      return route.fulfill({
        contentType: 'text/html',
        status: route.request().url().includes('/missing') ? 404 : 200,
        body: `<head>${persona}<link rel="canonical" href="${origin}${new URL(route.request().url()).pathname}"></head>
      <header><a href="/models?email=private@example.invalid#secret">Private label</a>
        <a href="/models" role="button" onclick="event.preventDefault()">Products</a>
        <div class="nav-menu-item"><a class="nav-menu-link" href="/shopping-tools">Shopping Tools</a>
          <div class="nav-group"><div class="nav-group-title"><span class="nav-group-label">find your next rv</span></div>
            <div class="nav-group-body"><a class="nav-link" href="/discover/rv">Next RV link</a></div>
          </div>
          <div class="nav-group"><div class="nav-group-title"><span class="nav-group-label">other group</span></div>
            <div class="nav-group-body"><a class="nav-link" href="/models">Unrelated group link</a></div>
          </div>
        </div>
      </header>
      <main class="${route.request().url().includes('/missing') ? 'error' : ''}" style="min-height:${height}px">
        <div class="block" data-block-name="hero-banner" data-block-status="loaded" style="height:300px">
          <h1>Test page</h1><a href="/inventory?phone=5555555555#secret">Private customer text</a>
          <a href="mailto:private@example.invalid">Private address</a>
          <form><input value="private form text"><a href="/models">Private form link</a></form>
        </div>
      </main><footer></footer><aem-sidekick></aem-sidekick>
      <script type="module">
        window.hlx = { codeBasePath: '/site' };
        await import('/site/scripts/${bootstrap ? 'scripts' : 'delayed'}.js');
        await import('/site/scripts/sidekick.js');
        const { notifyPersonaChange } = await import('/site/scripts/persona-profile.js');
        window.testPersonaNotify = notifyPersonaChange;
        window.ready = true;
      </script>`,
      });
    },
  );
});

async function open(page, query, choices) {
  if (choices !== null) {
    await page.addInitScript((value) => {
      if (!localStorage.getItem('winnebago-site-preferences')) {
        localStorage.setItem('winnebago-site-preferences', JSON.stringify({
          version: 1, savedAt: Date.now(), ...value,
        }));
      }
    }, choices || { functional: false, analytics: false });
  }
  await page.goto(`${origin}/insights-fixture${query ?? '?insights=1'}`);
  await page.waitForFunction(() => window.ready);
}

async function snapshot(page) {
  return page.evaluate(`(async () => {
    const { default: initialize } = await import('/site/scripts/insights.js');
    return (await initialize()).snapshot();
  })()`);
}

async function observing(page) {
  await page.waitForFunction(() => window.winnebagoInsightsActive === true);
}

test('off means no debug modules, diagnostics, profile request, or Google loader', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await open(page, '', { functional: false, analytics: false });
  await page.waitForTimeout(300);
  expect(requests.some((url) => /scripts\/insights/.test(url))).toBe(false);
  expect(requests.some((url) => /visitor-profile|googletagmanager/.test(url))).toBe(false);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
});

test('explicit opening does not grant either consent or sample browser/location', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await open(page);
  await expect(page.getByRole('button', { name: 'Stop and clear session' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Show coarse CDN location' })).toBeDisabled();
  await expect(page.locator('#winnebago-insights')).toContainText('Not sampled');
  expect(requests.some((url) => /visitor-profile|googletagmanager/.test(url))).toBe(false);
  expect((await snapshot(page)).active).toBe(false);
});

test('local observations use safe bounded output and never become GA events', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await expect.poll(async () => (await snapshot(page)).components.length).toBeGreaterThan(0);
  await page.evaluate(() => {
    const link = document.querySelector('main a');
    document.addEventListener('click', (event) => event.preventDefault(), { capture: true });
    for (let index = 0; index < 90; index += 1) link.click();
    document.querySelector('main a[href^="mailto"]').click();
    document.querySelector('form a').click();
    window.scrollTo(0, 1400);
  });
  const local = await snapshot(page);
  expect(local.clicks).toBe(91);
  expect(local.records.length).toBeLessThanOrEqual(40);
  expect(JSON.stringify(local)).not.toMatch(/private|5555555555|secret|email=|phone=/);
  expect(local.links.map((link) => link.destination)).toEqual([
    '/inventory', 'Email link (address omitted)',
  ]);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('close/reopen and navigation keep consented tab activation; counters reset per document', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await expect(page.getByRole('button', { name: 'Open Insights booklet' })).toBeVisible();
  await page.getByRole('button', { name: 'Open Insights booklet' }).press('Enter');
  await expect(page.locator('#winnebago-insights')).toBeVisible();
  await page.getByRole('button', { name: 'Close Insights booklet' }).press('Escape');
  await expect(page.getByRole('button', { name: 'Open Insights booklet' })).toBeFocused();
  await page.getByRole('button', { name: 'Open Insights booklet' }).press('Enter');
  await page.goto(`${origin}/insights-fixture`);
  await expect(page.locator('#winnebago-insights')).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).active).toBe(true);
  expect((await snapshot(page)).clicks).toBe(0);
  await page.goto(`${origin}/insights-fixture?insights=0`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-observing'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
});

async function holdLinks(page) {
  await page.evaluate(() => {
    document.addEventListener('click', (event) => {
      if (event.target.closest('main a')) event.preventDefault();
    }, { capture: true });
  });
}

[1440, 390].forEach((width) => {
  test(`scroll resets on short-page bootstrap, navigation and reload at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '?insights=1&bootstrap=1&short=1', { functional: true, analytics: false });
    await expect(page.locator('body')).toHaveClass(/appear/);
    await page.evaluate(() => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    }));
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(900);
    expect((await snapshot(page)).maximum).toBe(0);
    await page.getByRole('button', { name: 'Close Insights booklet' }).click();
    await holdLinks(page);
    await page.locator('main a').first().click();
    const first = await snapshot(page);
    expect(first.journey).toHaveLength(1);
    await page.evaluate(() => {
      document.querySelector('main').style.minHeight = '3200px';
    });
    await page.keyboard.press('End');
    await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
    await page.locator('header a').first().evaluate((link) => { link.href = '/models?short=1'; });
    await page.locator('header a').first().press('Enter', { noWaitAfter: true });
    await page.waitForURL('**/models?short=1');
    await page.waitForFunction(() => window.ready);
    const next = await snapshot(page);
    expect(next.maximum).toBe(0);
    expect(next.clicks).toBe(0);
    expect(next.journey).toHaveLength(2);
    expect(next.journey[0]).toEqual(first.journey[0]);
    await page.evaluate(() => {
      document.querySelector('main').style.minHeight = '3200px';
    });
    await page.keyboard.press('End');
    await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
    await page.reload();
    await page.waitForFunction(() => window.ready);
    const reloaded = await snapshot(page);
    expect(reloaded.maximum).toBe(0);
    expect(reloaded.journey).toEqual(next.journey);
    expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
  });
});

test('cached page views reset only scroll, including pending samples; same-page maxima remain', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await holdLinks(page);
  await page.locator('main a').first().click();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
  const before = await snapshot(page);
  await page.evaluate(() => {
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  const restored = await snapshot(page);
  expect(restored.maximum).toBe(0);
  expect(restored.clicks).toBe(before.clicks);
  expect(restored.links).toEqual(before.links);
  expect(restored.journey).toEqual(before.journey);
  expect(restored.records.filter((record) => record.type === 'link'))
    .toEqual(before.records.filter((record) => record.type === 'link'));
  expect(restored.records.filter((record) => record.type === 'scroll')).toEqual([]);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.keyboard.press('Shift');
  await page.evaluate(() => window.scrollTo(
    0,
    (document.documentElement.scrollHeight - window.innerHeight) / 2,
  ));
  await expect.poll(async () => (await snapshot(page)).maximum).toBe(50);
  await page.evaluate(() => { window.scrollTo(0, 0); window.location.hash = 'same-page'; });
  await page.getByRole('button', { name: 'Open Insights booklet' }).click();
  expect((await snapshot(page)).maximum).toBe(50);
  expect((await snapshot(page)).journey).toEqual(before.journey);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('late browser restoration and layout sampling do not revive the previous view scroll', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await holdLinks(page);
  await page.locator('main a').first().click();
  await page.keyboard.press('End');
  await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
  const before = await snapshot(page);
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }));
    window.scrollTo(0, 0);
  });
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    window.dispatchEvent(new Event('resize'));
  });
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  const restored = await snapshot(page);
  expect(restored.maximum).toBe(0);
  expect(restored.journey).toEqual(before.journey);
  expect(restored.links).toEqual(before.links);
  await page.getByRole('button', { name: 'Open Insights booklet' }).click();
  await page.keyboard.press('Shift');
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  expect((await snapshot(page)).maximum).toBe(0);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await page.keyboard.press('End');
  await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('real wheel input enables new-view scroll tracking', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await page.mouse.move(20, 400);
  await page.mouse.wheel(0, 10000);
  await expect.poll(async () => (await snapshot(page)).maximum).toBe(100);
});

[1440, 390].forEach((width) => {
  test(`production bootstrap captures immediate trusted navigation and reload at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '?insights=1&bootstrap=1', { functional: true, analytics: false });
    await expect(page.locator('body')).toHaveClass(/appear/);
    expect(await page.evaluate(() => window.winnebagoInsightsActive)).toBe(true);
    await page.getByRole('button', { name: 'Close Insights booklet' }).click();
    await page.locator('main a').first().click({ noWaitAfter: true });
    await page.waitForURL('**/inventory?phone=5555555555#secret');
    await expect(page.locator('body')).toHaveClass(/appear/);
    expect(await page.evaluate(() => window.winnebagoInsightsActive)).toBe(true);
    await expect(page.locator('#winnebago-insights')).toBeHidden();
    await page.locator('header a').first().press('Enter', { noWaitAfter: true });
    await page.waitForURL('**/models?email=private@example.invalid#secret');
    await expect(page.locator('body')).toHaveClass(/appear/);
    expect(await page.evaluate(() => window.winnebagoInsightsActive)).toBe(true);
    await page.locator('main a').first().click({ noWaitAfter: true });
    await page.waitForURL('**/inventory?phone=5555555555#secret');
    await expect(page.locator('body')).toHaveClass(/appear/);
    const entries = (await snapshot(page)).journey;
    expect(entries).toHaveLength(3);
    expect(JSON.stringify(entries)).not.toMatch(/private|secret|phone=|email=/);
    await page.reload();
    await expect(page.locator('body')).toHaveClass(/appear/);
    expect((await snapshot(page)).journey).toEqual(entries);
    await page.getByRole('button', { name: 'Open Insights booklet' }).click();
    await expect(page.locator('.insights-journey time')).toHaveCount(3);
    expect((await snapshot(page)).clicks).toBe(0);
    expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
  });
});

test('explicit Stop survives production navigation/reload until an intentional Resume', async ({ page }) => {
  await open(page, '?insights=1&bootstrap=1', { functional: true, analytics: false });
  await expect(page.locator('body')).toHaveClass(/appear/);
  await holdLinks(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
  await page.getByRole('button', { name: 'Stop and clear session' }).click();
  await page.goto(`${origin}/owners`);
  await expect(page.locator('body')).toHaveClass(/appear/);
  expect(await page.evaluate(() => window.winnebagoInsightsActive)).toBe(false);
  await page.locator('main a').first().click({ noWaitAfter: true });
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await expect(page.locator('body')).toHaveClass(/appear/);
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/appear/);
  expect((await snapshot(page)).active).toBe(false);
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  await page.getByRole('button', { name: 'Resume local session' }).click();
  await holdLinks(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
});

test('production scope excludes unrelated Functional-enabled visits and clears disable before fast navigation', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await open(page, '?bootstrap=1', { functional: true, analytics: false });
  await expect(page.locator('body')).toHaveClass(/appear/);
  await page.locator('main a').first().click({ noWaitAfter: true });
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await expect(page.locator('body')).toHaveClass(/appear/);
  expect(requests.some((url) => /scripts\/insights/.test(url))).toBe(false);
  expect(await page.evaluate(() => window.winnebagoInsightsActive === true)).toBe(false);
  await page.goto(`${origin}/owners?insights=1`);
  await expect(page.locator('body')).toHaveClass(/appear/);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await page.locator('main a').first().click({ noWaitAfter: true });
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await expect(page.locator('body')).toHaveClass(/appear/);
  expect((await snapshot(page)).journey).toHaveLength(1);
  await page.goto(`${origin}/owners?insights=0`);
  await expect(page.locator('body')).toHaveClass(/appear/);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
  await page.locator('main a').first().click({ noWaitAfter: true });
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await expect(page.locator('body')).toHaveClass(/appear/);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
  expect(await page.evaluate(() => [
    'winnebago-insights', 'winnebago-insights-observing', 'winnebago-insights-journey',
  ].map((key) => sessionStorage.getItem(key)))).toEqual([null, null, null]);
});

test('Session journey survives real navigation, keyboard activation, reload and history', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.goto(`${origin}/owners?insights=1`);
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await page.locator('main a').first().click();
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await page.waitForFunction(() => window.ready && window.winnebagoInsightsActive);
  await expect(page.locator('#winnebago-insights')).toBeHidden();
  await page.getByRole('button', { name: 'Open Insights booklet' }).click();
  let entries = (await snapshot(page)).journey;
  expect(entries).toHaveLength(1);
  expect(entries[0]).toEqual({
    source: '/owners', label: 'Site link', destination: '/inventory', time: expect.any(Number),
  });
  expect((await snapshot(page)).clicks).toBe(0);
  await page.evaluate(() => {
    const link = document.querySelector('main a');
    link.href = '/discover?email=private@example.invalid#secret';
    link.textContent = 'Discover';
  });
  await page.locator('main a').first().press('Enter');
  await page.waitForURL('**/discover?email=private@example.invalid#secret');
  await expect.poll(async () => (await snapshot(page)).journey.length).toBe(2);
  entries = (await snapshot(page)).journey;
  expect(entries[1]).toEqual({
    source: '/inventory', label: 'Discover', destination: '/discover', time: expect.any(Number),
  });
  await page.reload();
  expect((await snapshot(page)).journey).toEqual(entries);
  await page.goBack();
  expect((await snapshot(page)).journey).toEqual(entries);
  await page.goForward();
  expect((await snapshot(page)).journey).toEqual(entries);
  await expect(page.locator('.insights-journey')).toContainText('Discover');
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey')))
    .not.toMatch(/private|secret|phone=|email=|5555555555/);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('journey is bounded and safe; Clear erases it synchronously without stopping observation', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await observing(page);
  await holdLinks(page);
  await page.evaluate(() => {
    window.history.replaceState({}, '', '/owners/private-name?email=private@example.invalid');
  });
  for (let index = 0; index < 43; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    await page.locator('main a').first().click();
  }
  const local = await snapshot(page);
  expect(local.journey).toHaveLength(40);
  expect(local.journey.every((entry) => entry.source === '/owners/[path omitted]'
    && entry.label === 'Site link' && entry.destination === '/inventory')).toBe(true);
  expect(local.clicks).toBe(43);
  expect(local.records.length).toBeLessThanOrEqual(40);
  expect(await page.evaluate(() => window.dataLayer
    .filter((entry) => entry[0] === 'event').map((entry) => entry[1]))).toEqual(['page_view']);
  expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
  const stored = await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'));
  expect(stored).not.toMatch(/private|secret|email|phone|5555555555/);
  await page.getByRole('button', { name: 'Clear session journey' }).click();
  expect((await snapshot(page)).journey).toEqual([]);
  expect((await snapshot(page)).active).toBe(true);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  await page.waitForTimeout(50);
  expect((await snapshot(page)).journey).toEqual([]);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
  await page.getByRole('button', { name: 'Stop and clear session' }).click();
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
});

test('Functional withdrawal clears the journey even when the next page has no Insights module', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await holdLinks(page);
  await page.locator('main a').first().click();
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  await page.evaluate(() => {
    sessionStorage.setItem('winnebago-insights-journey', '{"stale":"private"}');
  });
  await page.goto(`${origin}/owners`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
});

test('Functional withdrawal while booklet styles load cannot display or resume an old journey', async ({ page }) => {
  let pending;
  await page.route('**/site/styles/insights.css', (route) => { pending = route; });
  await page.addInitScript(() => {
    sessionStorage.setItem('winnebago-insights', 'open');
    sessionStorage.setItem('winnebago-insights-observing', 'yes');
    sessionStorage.setItem('winnebago-insights-journey', JSON.stringify({
      version: 1,
      entries: [{
        source: '/owners', label: 'Owners', destination: '/inventory', time: Date.now(),
      }],
    }));
  });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await expect.poll(() => Boolean(pending)).toBe(true);
  await page.locator('[data-site-preferences]').first().click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await pending.fulfill({
    contentType: 'text/css', body: await readFile(path.join(root, 'styles/insights.css')),
  });
  await expect(page.locator('#winnebago-insights')).toBeVisible();
  expect((await snapshot(page)).active).toBe(false);
  expect((await snapshot(page)).journey).toEqual([]);
  await expect(page.locator('.insights-journey time')).toHaveCount(0);
});

test('Functional enabling starts an activated session automatically, but Functional off records nothing', async ({ page }) => {
  await open(page);
  await holdLinks(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await observing(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('menu controls and form links are excluded; approved public link labels are retained', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await holdLinks(page);
  await page.getByRole('button', { name: 'Products', exact: true }).click();
  await page.locator('form a').click();
  expect((await snapshot(page)).journey).toEqual([]);
  await page.evaluate(() => { document.querySelector('main a').textContent = 'Check Availability'; });
  await page.locator('main a').first().press('Enter');
  expect((await snapshot(page)).journey[0].label).toBe('Check Availability');
});

['malformed JSON', 'unsafe label', 'deep path', 'oversized'].forEach((scenario) => {
  test(`stored ${scenario} journey is discarded instead of rendering unsafe fields`, async ({ page }) => {
    await page.addInitScript((value) => {
      const entry = {
        source: '/owners', label: 'Owners', destination: '/inventory', time: Date.now(),
      };
      if (value === 'unsafe label') entry.label = 'private@example.invalid';
      if (value === 'deep path') entry.source = '/owners/private-customer-name';
      const raw = value === 'malformed JSON' ? '{invalid'
        : JSON.stringify({ version: 1, entries: value === 'oversized' ? Array(1000).fill(entry) : [entry] });
      sessionStorage.setItem('winnebago-insights', 'open');
      sessionStorage.setItem('winnebago-insights-observing', 'yes');
      sessionStorage.setItem('winnebago-insights-journey', raw);
    }, scenario);
    await open(page, '', { functional: true, analytics: false });
    expect((await snapshot(page)).journey).toEqual([]);
    await expect(page.locator('#winnebago-insights')).not.toContainText('private');
    expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  });
});

test('write failure removes old tab continuation and keeps only the activated local journey', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await holdLinks(page);
  await page.locator('main a').first().click();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key, value) {
      if (key === 'winnebago-insights-journey') throw new DOMException('Full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(2);
  await expect(page.locator('#winnebago-insights')).toContainText('Tab storage unavailable');
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-observing'))).toBeNull();
  await page.goto(`${origin}/owners`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
});

test('failed automatic activation persistence cannot later write an orphaned journey', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key, value) {
      if (key === 'winnebago-insights-observing') throw new DOMException('Full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await holdLinks(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
  await page.goto(`${origin}/owners`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
});

test('cached-page restore reads the latest tab journey and consent instead of reviving stale data', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await holdLinks(page);
  await page.locator('main a').first().click();
  const latest = await page.evaluate(() => {
    const entries = [{
      source: '/inventory', label: 'Discover', destination: '/discover', time: Date.now(),
    }];
    sessionStorage.setItem('winnebago-insights-journey', JSON.stringify({ version: 1, entries }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    return entries;
  });
  expect((await snapshot(page)).journey).toEqual(latest);
  await page.evaluate(() => {
    localStorage.setItem('winnebago-site-preferences', JSON.stringify({
      version: 1, savedAt: Date.now(), functional: false, analytics: false,
    }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await page.waitForTimeout(50);
  expect((await snapshot(page)).active).toBe(false);
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
});

test('profile is explicit, coarse, and erased on close or withdrawal', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/visitor-profile', (route) => {
    requests += 1;
    expect(route.request().headers().cookie).toBeUndefined();
    return route.fulfill({
      contentType: 'application/json',
      headers: { 'cache-control': 'private, no-store' },
      body: JSON.stringify({
        city: 'Chicago', country: 'US', source: 'cdn', ip: '192.0.2.1', userId: 'secret-id',
      }),
    });
  });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  expect(requests).toBe(0);
  await page.getByRole('button', { name: 'Show coarse CDN location' }).click();
  await expect(page.locator('#winnebago-insights')).toContainText('Chicago');
  await expect(page.locator('#winnebago-insights')).not.toContainText('192.0.2.1');
  await expect(page.locator('#winnebago-insights')).not.toContainText('secret-id');
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await expect(page.locator('#winnebago-insights')).not.toContainText('Chicago');
  await page.getByRole('button', { name: 'Open Insights booklet' }).click();
  expect(requests).toBe(1);
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])').getByRole('switch', { name: 'Functional', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect((await snapshot(page)).active).toBe(false);
  expect((await snapshot(page)).records).toEqual([]);
  await expect(page.locator('#winnebago-insights')).toContainText('Not sampled');
});

test('Google queue is observed accurately without reloading SDK or adding interaction events', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])').getByRole('switch', { name: 'Analytics', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await expect(page.locator('#winnebago-insights')).toContainText('Page view queued in gtag');
  await expect(page.locator('#winnebago-insights')).toContainText('report receipt');
  const before = await page.evaluate(() => window.dataLayer.length);
  await page.getByRole('button', { name: 'Stop and clear session' }).click();
  await page.getByRole('button', { name: 'Resume local session' }).click();
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(before);
  expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
  expect(await page.evaluate(() => window.dataLayer.filter((entry) => entry[0] === 'event').length)).toBe(1);
});

['?p=1', '?p=2', '?audience=lifecycle'].forEach((query, index) => {
  test(`consented ${query} maps to one allowlisted GA persona`, async ({ page }) => {
    await open(page, query, { functional: false, analytics: true });
    await page.waitForFunction(() => window.gaTestLoads === 1);
    const properties = await page.evaluate(() => window.dataLayer
      .filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties')
      .map((entry) => entry[2]));
    expect(properties).toEqual([{ demo_persona: ['shopper', 'owner', 'upgrader'][index] }]);
    expect(await page.evaluate(() => window.dataLayer.filter((entry) => entry[0] === 'event').length)).toBe(1);
    expect(await page.evaluate(() => localStorage.getItem('demoProfile'))).toBeNull();
  });
});

['?audience=chicago', '?demo-profile-reset=1', '?p=01', '?audience=default'].forEach((query) => {
  test(`${query} clears persona without adding an event`, async ({ page }) => {
    await open(page, '?audience=owner', { functional: true, analytics: true });
    await page.waitForFunction(() => window.gaTestLoads === 1);
    await page.evaluate((value) => {
      window.history.replaceState({}, '', value);
      window.testPersonaNotify();
    }, query);
    const property = await page.evaluate(() => window.dataLayer
      .filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties').at(-1)[2]);
    expect(property).toEqual({ demo_persona: null });
    expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
    expect(await page.evaluate(() => window.dataLayer.filter((entry) => entry[0] === 'event').length)).toBe(1);
  });
});

test('new Functional choice automatically persists activation across navigation', async ({ page }) => {
  await open(page);
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await observing(page);
  await page.goto(`${origin}/insights-fixture`);
  await expect(page.locator('#winnebago-insights')).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).active).toBe(true);
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('unavailable tab storage keeps an explicit session local to this document', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); },
    });
  });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await expect(page.locator('#winnebago-insights')).toContainText('Tab storage unavailable');
  expect((await snapshot(page)).active).toBe(true);
  await page.goto(`${origin}/insights-fixture`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('#winnebago-insights')).toHaveCount(0);
});

test('Sidekick activates lazily without granting consent; Escape restores focus', async ({ page }) => {
  await open(page, '', { functional: false, analytics: false });
  await page.evaluate(() => {
    const trigger = document.querySelector('header a');
    trigger.focus();
    document.querySelector('aem-sidekick').dispatchEvent(new CustomEvent('custom:insights'));
  });
  await expect(page.locator('#winnebago-insights')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Stop and clear session' })).toBeDisabled();
  await page.getByRole('button', { name: 'Close Insights booklet' }).press('Escape');
  await expect(page.locator('#winnebago-insights')).toBeHidden();
  await expect(page.locator('header a').first()).toBeFocused();
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('missing visibility API never invents component sightings', async ({ page }) => {
  await page.addInitScript(() => { window.IntersectionObserver = undefined; });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await expect(page.locator('#winnebago-insights')).toContainText('IntersectionObserver unavailable');
  expect((await snapshot(page)).components).toEqual([]);
});

test('deeper link paths cannot retain names or identifiers', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.evaluate(() => {
    document.addEventListener('click', (event) => event.preventDefault(), { capture: true });
    const link = document.querySelector('main a');
    link.href = '/owners/private-customer-name?email=private@example.invalid#secret';
    link.click();
  });
  expect((await snapshot(page)).links[0].destination).toBe('/owners/[path omitted]');
  expect(JSON.stringify(await snapshot(page))).not.toMatch(/private|email=|secret/);
});

test('closing during an explicit profile lookup discards late private fields', async ({ page }) => {
  let pending;
  await page.route('**/api/visitor-profile', (route) => { pending = route; });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.getByRole('button', { name: 'Show coarse CDN location' }).click();
  await expect.poll(() => Boolean(pending)).toBe(true);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await pending.fulfill({
    contentType: 'application/json',
    headers: { 'cache-control': 'private, no-store' },
    body: JSON.stringify({
      city: 'Chicago', country: 'US', source: 'cdn', ip: '192.0.2.1',
    }),
  });
  await page.getByRole('button', { name: 'Open Insights booklet' }).click();
  await expect(page.locator('#winnebago-insights')).not.toContainText('Chicago');
  await expect(page.locator('#winnebago-insights')).not.toContainText('192.0.2.1');
  await expect(page.getByRole('button', { name: 'Show coarse CDN location' })).toBeEnabled();
});

test('saved persona is eligible only with Functional and Analytics consent', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('demoProfile', JSON.stringify({ persona: 3, audience: 'lifecycle' }));
  });
  await open(page, '', { functional: true, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  expect(await page.evaluate(() => window.dataLayer
    .filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties').at(-1)[2]))
    .toEqual({ demo_persona: 'upgrader' });
  await page.locator('[data-site-preferences]').first().click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect(await page.evaluate(() => window.dataLayer
    .filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties').at(-1)[2]))
    .toEqual({ demo_persona: null });
  expect(await page.evaluate(() => window.dataLayer.filter((entry) => entry[0] === 'event').length))
    .toBe(1);
});

test('withdrawal clears hidden buffers and regrant cannot retain a reset persona', async ({ page }) => {
  await open(page, '?insights=1&audience=owner', { functional: true, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await observing(page);
  await page.getByRole('button', { name: 'Close Insights booklet' }).click();
  await page.locator('[data-site-preferences]').first().click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Analytics', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect((await snapshot(page)).active).toBe(false);
  expect((await snapshot(page)).records).toEqual([]);
  await expect(page.locator('#winnebago-insights')).toContainText('Not sampled');
  const before = await page.evaluate(() => window.dataLayer.length);
  await page.evaluate(() => {
    window.history.replaceState({}, '', '?insights=1&audience=default');
    window.testPersonaNotify();
  });
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(before);
  await page.locator('[data-site-preferences]').first().click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Analytics', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect(await page.evaluate(() => window.dataLayer
    .filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties').at(-1)[2]))
    .toEqual({ demo_persona: null });
  expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
  expect(await page.evaluate(() => window.dataLayer.filter((entry) => entry[0] === 'event').length))
    .toBe(1);
});

async function classification(page) {
  return page.evaluate(() => window.dataLayer
    ?.filter((entry) => entry[0] === 'set' && entry[1] === 'user_properties')
    .at(-1)?.[2].demo_persona ?? null);
}

async function queuedEvents(page) {
  return page.evaluate(() => window.dataLayer
    ?.filter((entry) => entry[0] === 'event').map((entry) => entry[1]) || []);
}

async function navigateFixture(page, pathValue) {
  await page.goto(`${origin}${pathValue}`);
  await page.waitForFunction(() => window.ready && window.gaTestLoads === 1);
}

test('early consented bootstrap preserves one Google page view and existing classification events', async ({ page }) => {
  await open(page, '?insights=1&bootstrap=1&audience=owner', { functional: true, analytics: true });
  await expect(page.locator('body')).toHaveClass(/appear/);
  await page.waitForFunction(() => window.gaTestLoads === 1);
  expect(await queuedEvents(page)).toEqual(['page_view']);
  await page.evaluate(() => {
    document.querySelector('main a').target = '_blank';
    document.addEventListener('click', (event) => event.preventDefault());
  });
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toHaveLength(1);
  expect(await classification(page)).toBe('upgrader');
  await page.waitForFunction(() => performance.getEntriesByType('resource')
    .some((entry) => entry.name.endsWith('/scripts/delayed.js')));
  expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
  expect(await queuedEvents(page)).toEqual(['page_view', 'demo_classification_change']);
});

test('latest successful section wins, persists in this tab, and does not change EDS persona', async ({ page }) => {
  await open(page, '?audience=shopper', { functional: false, analytics: true });
  await navigateFixture(page, '/owners/owner-resources?audience=shopper');
  expect(await classification(page)).toBe('owner');
  expect(await page.evaluate(() => window.demoProfile.audience)).toBe('shopper');
  await navigateFixture(page, '/discover/innovation?audience=owner');
  expect(await classification(page)).toBe('shopper');
  expect(await page.evaluate(() => window.demoProfile.audience)).toBe('owner');
  await navigateFixture(page, '/models?audience=lifecycle');
  expect(await classification(page)).toBe('shopper');
  await navigateFixture(page, '/owners');
  expect(await classification(page)).toBe('owner');
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

['/owners-club', '/discoveries', '/models/owners', '/owners/missing', '/discover/missing'].forEach((pathValue) => {
  test(`${pathValue} cannot manufacture section interest`, async ({ page }) => {
    await open(page, '', { functional: false, analytics: true });
    await navigateFixture(page, pathValue);
    expect(await classification(page)).toBeNull();
    expect(await page.evaluate(() => sessionStorage.getItem('winnebago-ga-classification'))).toBeNull();
  });
});

test('menu opening and a prevented Owners link are not section entry', async ({ page }) => {
  await open(page, '', { functional: false, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await page.evaluate(() => {
    document.addEventListener('click', (event) => event.preventDefault());
    document.querySelector('header > a').href = '/owners';
  });
  await page.locator('.nav-menu-link').click();
  await page.locator('header > a').first().click();
  expect(await classification(page)).toBeNull();
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

['owner', 'shopper', 'lifecycle'].forEach((persona) => {
  ['main a[href^="/inventory"]', '.nav-group .nav-link'].forEach((selector) => {
    test(`${persona} prerequisite for ${selector} via keyboard activation`, async ({ page }) => {
      await open(page, `?audience=${persona}`, { functional: false, analytics: true });
      await page.waitForFunction(() => window.gaTestLoads === 1);
      await page.evaluate(() => {
        document.addEventListener('click', (event) => event.preventDefault());
        document.querySelector('main a').target = '_blank';
        document.querySelector('.nav-group .nav-link').target = '_blank';
      });
      await page.locator(selector).first().press('Enter');
      expect(await classification(page)).toBe(persona === 'owner' ? 'upgrader'
        : { shopper: 'shopper', lifecycle: 'upgrader' }[persona]);
      expect(await queuedEvents(page)).toEqual(persona === 'owner'
        ? ['page_view', 'demo_classification_change'] : ['page_view']);
      expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
      const events = await page.evaluate(() => window.dataLayer
        .filter((entry) => entry[0] === 'event').map((entry) => entry[2]));
      expect(events.every((event) => event.page_location === `${origin}/insights-fixture`)).toBe(true);
      expect(JSON.stringify(events)).not.toMatch(/private|5555555555|secret|email=|phone=/);
    });
  });
});

test('Upgrader is carried through a Discover target and a later section entry can replace it', async ({ page }) => {
  await open(page, '', { functional: false, analytics: true });
  await navigateFixture(page, '/owners');
  await page.locator('.nav-group .nav-link').first().click();
  await page.waitForURL(`${origin}/discover/rv`);
  await page.waitForFunction(() => window.ready && window.gaTestLoads === 1);
  expect(page.url()).toBe(`${origin}/discover/rv`);
  expect(await classification(page)).toBe('upgrader');
  expect(await queuedEvents(page)).toEqual(['page_view']);
  await navigateFixture(page, '/discover/another-page');
  expect(await classification(page)).toBe('shopper');
  await navigateFixture(page, '/models');
  expect(await classification(page)).toBe('shopper');
  await navigateFixture(page, '/discover');
  expect(await classification(page)).toBe('shopper');
  await navigateFixture(page, '/owners');
  expect(await classification(page)).toBe('owner');
});

test('inventory transition from explicit Owner survives its resulting navigation', async ({ page }) => {
  await open(page, '?audience=owner', { functional: false, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await page.locator('main a[href^="/inventory"]').click();
  await page.waitForURL('**/inventory?phone=5555555555#secret');
  await page.waitForFunction(() => window.ready && window.gaTestLoads === 1);
  expect(new URL(page.url()).pathname).toBe('/inventory');
  expect(await classification(page)).toBe('upgrader');
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

['https://external.example/?email=private@example.invalid', '#next-rv'].forEach((destination) => {
  test(`${destination} in the exact group records one Owner transition only`, async ({ page }) => {
    await open(page, '?audience=owner', { functional: false, analytics: true });
    await page.waitForFunction(() => window.gaTestLoads === 1);
    await page.evaluate((value) => {
      document.addEventListener('click', (event) => event.preventDefault());
      document.querySelector('.nav-group .nav-link').href = value;
    }, destination);
    await page.locator('.nav-group .nav-link').first().click();
    expect(await classification(page)).toBe('upgrader');
    await page.locator('.nav-group .nav-link').first().click();
    expect(await queuedEvents(page)).toEqual(['page_view', 'demo_classification_change']);
  });
});

test('unrelated shopping group and scripted clicks cannot upgrade an Owner', async ({ page }) => {
  await open(page, '?audience=owner', { functional: false, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await page.evaluate(() => {
    document.addEventListener('click', (event) => event.preventDefault());
    document.querySelector('main a').click();
  });
  await page.getByText('Unrelated group link', { exact: true }).click();
  expect(await classification(page)).toBe('owner');
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

test('consent off disables section and click rules and clears tab classification', async ({ page }) => {
  await open(page, '?audience=owner', { functional: true, analytics: false });
  await page.evaluate(() => {
    document.addEventListener('click', (event) => event.preventDefault());
  });
  await page.locator('main a[href^="/inventory"]').click();
  expect(await queuedEvents(page)).toEqual([]);
  await page.goto(`${origin}/owners`);
  await page.waitForFunction(() => window.ready);
  expect(await classification(page)).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-ga-classification'))).toBeNull();
});

test('reset and Analytics withdrawal erase interest without granting either consent', async ({ page }) => {
  await open(page, '', { functional: true, analytics: true });
  await navigateFixture(page, '/owners');
  await navigateFixture(page, '/models?demo-profile-reset=1');
  expect(await classification(page)).toBeNull();
  await navigateFixture(page, '/discover');
  expect(await classification(page)).toBe('shopper');
  await page.locator('[data-site-preferences]').first().click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Analytics', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-ga-classification'))).toBeNull();
  const before = await page.evaluate(() => window.dataLayer.length);
  await page.evaluate(() => window.testPersonaNotify());
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(before);
});

test('cached section reentry reevaluates interest, but rechecks revoked consent first', async ({ page }) => {
  await open(page, '', { functional: false, analytics: true });
  await navigateFixture(page, '/owners');
  await page.evaluate(() => {
    sessionStorage.setItem('winnebago-ga-classification', JSON.stringify({
      persona: 'shopper', source: 'discover', section: 'discover', skipNextEntry: false,
    }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  expect(await classification(page)).toBe('owner');
  expect(await queuedEvents(page)).toEqual(['page_view', 'demo_classification_change']);
  const before = await page.evaluate(() => window.dataLayer.length);
  await page.evaluate(() => {
    localStorage.setItem('winnebago-site-preferences', JSON.stringify({
      version: 1, savedAt: Date.now(), functional: false, analytics: false,
    }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(before);
  expect(await page.evaluate(() => window['ga-disable-G-S2JFE1LDXJ'])).toBe(true);
});

test('an unvisited canonical mismatch cannot manufacture section interest', async ({ page }) => {
  await open(page, '', { functional: false, analytics: true });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await page.evaluate(() => {
    window.history.replaceState({}, '', '/owners');
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  expect(await classification(page)).toBeNull();
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

test('reset while Google is loading cancels the obsolete transition event', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/gtag/js**', async (route) => {
    await new Promise((resolve) => { setTimeout(resolve, 900); });
    await route.fulfill({
      contentType: 'application/javascript', body: 'window.gaTestLoads = 1;',
    });
  });
  await open(page, '?audience=owner', { functional: true, analytics: true });
  await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()));
  await page.locator('main a[href^="/inventory"]').click();
  await page.evaluate(() => {
    window.history.replaceState({}, '', '?demo-profile-reset=1');
    window.testPersonaNotify();
  });
  await page.waitForFunction(() => window.gaTestLoads === 1);
  expect(await classification(page)).toBeNull();
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

test('Google loader failure does not erase a consented section interest for the next page', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) => route.abort());
  await open(page, '', { functional: false, analytics: true });
  await page.goto(`${origin}/owners`);
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('.site-preferences-status')).toContainText('could not load');
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('winnebago-ga-classification')).persona))
    .toBe('owner');
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) => route.fulfill({
    contentType: 'application/javascript', body: 'window.gaTestLoads = 1;',
  }));
  await navigateFixture(page, '/models');
  expect(await classification(page)).toBe('owner');
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

test('GA observation metadata rejects inherited and non-string stage names', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await observing(page);
  await page.evaluate(() => {
    ['toString', '__proto__', ['page_view_queued']].forEach((stage) => {
      window.dispatchEvent(new CustomEvent('winnebago:analytics-observation', {
        detail: { stage, measurementId: 'G-S2JFE1LDXJ', classificationSource: 'private email' },
      }));
    });
  });
  await expect(page.locator('#winnebago-insights')).toContainText('No GA activity observed during local recording.');
  await expect(page.locator('#winnebago-insights')).not.toContainText('private email');
});

test('fresh default policy starts one sanitized page view immediately, without Functional or a saved opt-in', async ({ page }) => {
  await open(page, '?insights=1&audience=owner&email=private@example.invalid#secret', null);
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await expect(page.locator('.site-preferences[open]')).toContainText('not an affirmative opt-in');
  await expect(page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Analytics', exact: true })).toBeChecked();
  await expect(page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true })).not.toBeChecked();
  expect(await queuedEvents(page)).toEqual(['page_view']);
  expect(await classification(page)).toBe('owner');
  expect(await page.evaluate(() => localStorage.getItem('winnebago-site-preferences'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('winnebago-site-preferences-availability'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('demoProfile'))).toBeNull();
  const fields = await page.evaluate(() => window.dataLayer.find((entry) => entry[0] === 'event')[2]);
  expect(fields).toEqual({
    send_to: 'G-S2JFE1LDXJ',
    page_location: `${origin}/insights-fixture`,
    page_referrer: '',
    page_title: 'Winnebago',
  });
  await page.getByRole('button', { name: 'Close privacy settings' }).click();
  await expect(page.locator('#winnebago-insights')).toContainText('Off / unavailable');
  expect(await page.evaluate(() => window['ga-disable-G-S2JFE1LDXJ'])).toBe(true);
  await page.reload();
  await page.waitForFunction(() => window.ready);
  expect(await queuedEvents(page)).toEqual([]);
});

test('default banner Save-off persists rejection; regrant never duplicates the document page view', async ({ page }) => {
  await open(page, '?insights=1', null);
  await page.waitForFunction(() => window.gaTestLoads === 1);
  const panel = () => page.locator('.site-preferences-panel:not([hidden])');
  await panel().getByRole('switch', { name: 'Analytics', exact: true }).uncheck();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('winnebago-site-preferences')).analytics)).toBe(false);
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await panel().getByRole('switch', { name: 'Analytics', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  expect(await queuedEvents(page)).toEqual(['page_view']);
  expect(await page.evaluate(() => window.gaTestLoads)).toBe(1);
  await expect(page.locator('#winnebago-insights')).toContainText('Saved choice');
  await page.reload();
  await page.waitForFunction(() => window.gaTestLoads === 1);
  expect(await queuedEvents(page)).toEqual(['page_view']);
});

['{broken', 'null', '', JSON.stringify({
  version: 1, savedAt: 1, functional: false, analytics: true,
})].forEach((raw) => {
  test(`invalid or expired saved policy ${raw} cannot become default permission`, async ({ page }) => {
    await page.addInitScript((value) => {
      localStorage.setItem('winnebago-site-preferences', value);
    }, raw);
    await open(page, '?insights=1', null);
    await page.waitForTimeout(100);
    expect(await queuedEvents(page)).toEqual([]);
    expect(await page.evaluate(() => window.gaTestLoads || 0)).toBe(0);
    await expect(page.locator('.site-preferences-panel:not([hidden])')
      .getByRole('switch', { name: 'Analytics', exact: true })).not.toBeChecked();
  });
});

['read', 'write', 'silent-write'].forEach((failure) => {
  test(`fresh ${failure} storage failure keeps default analytics off`, async ({ page }) => {
    await page.addInitScript((mode) => {
      if (mode === 'read') {
        Object.defineProperty(window, 'localStorage', {
          get() { throw new DOMException('Blocked', 'SecurityError'); },
        });
      } else {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function setItem(key, value) {
          if (key === 'winnebago-site-preferences-availability') {
            if (mode === 'write') throw new DOMException('Full', 'QuotaExceededError');
            return undefined;
          }
          return original.call(this, key, value);
        };
      }
    }, failure);
    await open(page, '?insights=1', null);
    await page.waitForTimeout(100);
    expect(await queuedEvents(page)).toEqual([]);
    expect(await page.evaluate(() => window.gaTestLoads || 0)).toBe(0);
    await expect(page.locator('.site-preferences-panel:not([hidden])')
      .getByRole('switch', { name: 'Analytics', exact: true })).not.toBeChecked();
  });
});

test('cross-tab rejection and removal of a known choice never revert to default-on in that document', async ({ page }) => {
  await open(page, '?insights=1', null);
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await page.evaluate(() => {
    localStorage.setItem('winnebago-site-preferences', JSON.stringify({
      version: 1, savedAt: Date.now(), functional: false, analytics: false,
    }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'winnebago-site-preferences' }));
  });
  expect(await page.evaluate(() => window['ga-disable-G-S2JFE1LDXJ'])).toBe(true);
  await page.evaluate(() => {
    localStorage.removeItem('winnebago-site-preferences');
    window.dispatchEvent(new StorageEvent('storage', { key: 'winnebago-site-preferences' }));
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  expect(await page.evaluate(() => window['ga-disable-G-S2JFE1LDXJ'])).toBe(true);
  expect(await queuedEvents(page)).toEqual(['page_view']);
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Analytics', exact: true }).uncheck();
});
