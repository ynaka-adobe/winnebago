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
  await page.route((url) => url.pathname === '/insights-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<head>${persona}</head>
      <header><a href="/models?email=private@example.invalid#secret">Private label</a></header>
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
      localStorage.setItem('winnebago-site-preferences', JSON.stringify({
        version: 1, savedAt: Date.now(), ...value,
      }));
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

test('close/reopen and navigation keep only consented tab activation; metrics reset per document', async ({ page }) => {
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
  await expect(page.locator('header a')).toBeFocused();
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
