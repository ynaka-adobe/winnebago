/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');
const origin = 'https://winnebago.xsc.demo.adobe.com';

test.beforeEach(async ({ page }) => {
  await page.route('**/site/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.slice('/site/'.length);
    await route.fulfill({
      body: await readFile(path.join(root, filename)),
      contentType: filename.endsWith('.js') ? 'text/javascript' : 'text/css',
    });
  });
  await page.route('https://www.googletagmanager.com/gtag/js**', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.gaTestLoads = (window.gaTestLoads || 0) + 1;',
  }));
  const head = await readFile(path.join(root, 'head.html'), 'utf8');
  const persona = head.match(/<script nonce="aem">[\s\S]*?<\/script>/)[0];
  await page.route((url) => ['/insights-fixture', '/owners', '/inventory', '/discover']
    .includes(url.pathname), (route) => route.fulfill({
    contentType: 'text/html',
    body: `<head>${persona}</head>
      <header><a href="/models?email=private@example.invalid#secret">Private label</a>
        <a href="/models" role="button" onclick="event.preventDefault()">Products</a></header>
      <main style="min-height:2400px">
        <div class="block" data-block-name="hero-banner" data-block-status="loaded" style="height:300px">
          <h1>Test page</h1><a href="/inventory?phone=5555555555#secret">Private customer text</a>
          <a href="mailto:private@example.invalid">Private address</a>
          <form><input value="private form text"><a href="/models">Private form link</a></form>
        </div>
      </main><footer></footer><aem-sidekick></aem-sidekick>
      <script type="module">
        window.hlx = { codeBasePath: '/site' };
        await import('/site/scripts/delayed.js');
        await import('/site/scripts/sidekick.js');
        const { notifyPersonaChange } = await import('/site/scripts/persona-profile.js');
        window.testPersonaNotify = notifyPersonaChange;
        window.ready = true;
      </script>`,
  }));
});

async function open(page, query, choices) {
  if (choices) {
    await page.addInitScript((value) => {
      if (!localStorage.getItem('winnebago-site-preferences')) {
        localStorage.setItem('winnebago-site-preferences', JSON.stringify({
          version: 1, savedAt: Date.now(), ...value,
        }));
      }
    }, choices);
  }
  await page.goto(`${origin}/insights-fixture${query ?? '?insights=1'}`);
  await page.waitForFunction(() => window.ready);
  if (!choices) {
    await page.locator('.site-preferences[open]').waitFor();
    await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  }
}

async function snapshot(page) {
  return page.evaluate(`(async () => {
    const { default: initialize } = await import('/site/scripts/insights.js');
    return (await initialize()).snapshot();
  })()`);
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
  await expect(page.getByRole('button', { name: 'Start local session' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Show coarse CDN location' })).toBeDisabled();
  await expect(page.locator('#winnebago-insights')).toContainText('Not sampled');
  expect(requests.some((url) => /visitor-profile|googletagmanager/.test(url))).toBe(false);
  expect((await snapshot(page)).active).toBe(false);
});

test('local observations use safe bounded output and never become GA events', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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

test('Session journey survives real navigation, keyboard activation, reload and history', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.goto(`${origin}/owners?insights=1`);
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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

test('opening without Start cannot collect or restore a journey', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await holdLinks(page);
  await page.locator('main a').first().click();
  expect((await snapshot(page)).journey).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('winnebago-insights-journey'))).toBeNull();
});

test('menu controls and form links are excluded; approved public link labels are retained', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.getByRole('button', { name: 'Start local session' }).click();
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

test('write failure removes old tab continuation and keeps only an explicitly started local journey', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.getByRole('button', { name: 'Start local session' }).click();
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

test('a failed Start persistence cannot later write an orphaned journey after storage recovers', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key, value) {
      if (key === 'winnebago-insights-observing') throw new DOMException('Full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])').getByRole('switch', { name: 'Analytics', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await page.waitForFunction(() => window.gaTestLoads === 1);
  await expect(page.locator('#winnebago-insights')).toContainText('Page view queued in gtag');
  await expect(page.locator('#winnebago-insights')).toContainText('report receipt');
  const before = await page.evaluate(() => window.dataLayer.length);
  await page.getByRole('button', { name: 'Stop and clear session' }).click();
  await page.getByRole('button', { name: 'Start local session' }).click();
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

test('new Functional choice and explicit Start persist activation across navigation', async ({ page }) => {
  await open(page);
  await page.locator('#winnebago-insights [data-site-preferences]').click();
  await page.locator('.site-preferences-panel:not([hidden])')
    .getByRole('switch', { name: 'Functional', exact: true }).check();
  await page.getByRole('button', { name: 'Save Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await expect(page.getByRole('button', { name: 'Start local session' })).toBeDisabled();
  await page.getByRole('button', { name: 'Close Insights booklet' }).press('Escape');
  await expect(page.locator('#winnebago-insights')).toBeHidden();
  await expect(page.locator('header a').first()).toBeFocused();
  expect(await page.evaluate(() => window.dataLayer || [])).toEqual([]);
});

test('missing visibility API never invents component sightings', async ({ page }) => {
  await page.addInitScript(() => { window.IntersectionObserver = undefined; });
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.getByRole('button', { name: 'Start local session' }).click();
  await expect(page.locator('#winnebago-insights')).toContainText('IntersectionObserver unavailable');
  expect((await snapshot(page)).components).toEqual([]);
});

test('deeper link paths cannot retain names or identifiers', async ({ page }) => {
  await open(page, '?insights=1', { functional: true, analytics: false });
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
  await page.getByRole('button', { name: 'Start local session' }).click();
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
