/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');
const audiences = ['shopper', 'owner', 'lifecycle', 'mobile', 'desktop'];

test.beforeEach(async ({ page }) => {
  await page.route('**/site/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.substring('/site/'.length);
    await route.fulfill({
      body: await readFile(path.join(root, filename)),
      contentType: filename.endsWith('.js') ? 'text/javascript' : 'text/css',
    });
  });
  await page.route('**/tools/persona/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.substring(1);
    await route.fulfill({
      body: await readFile(path.join(root, filename)),
      contentType: filename.endsWith('.js') ? 'text/javascript' : 'text/css',
    });
  });
  await page.route('**/scripts/persona-profile.js', async (route) => route.fulfill({
    body: await readFile(path.join(root, 'scripts/persona-profile.js')),
    contentType: 'text/javascript',
  }));
  await page.route('**/variant-*', (route) => route.fulfill({
    body: `<main><div><h1>${new URL(route.request().url()).pathname.slice(9)}</h1></div>
      <div><h1>Excluded second section</h1></div></main>`,
    contentType: 'text/html',
  }));
  const head = await readFile(path.join(root, 'head.html'), 'utf8');
  const profile = head.match(/<script nonce="aem">[\s\S]*?<\/script>/)[0];
  await page.route((url) => url.pathname === '/integration', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const names = params.has('device') ? ['mobile', 'desktop'] : audiences.slice(0, 3);
    const attributes = names.map((name) => `data-audience:-${name}="/variant-${name}"`).join(' ');
    return route.fulfill({
      body: `<head>${profile}</head><main><div ${attributes}><h1>Original content</h1></div>
        <div><h2>Unchanged second section</h2></div></main>
        <script type="module">
          window.hlx = {};
          const { runExperimentation } = await import('/site/scripts/experimentation.js');
          await runExperimentation(document);
          window.ready = true;
        </script>`,
      contentType: 'text/html',
    });
  });
  await page.route((url) => url.pathname === '/palette', async (route) => {
    const markup = await readFile(path.join(root, 'tools/persona/persona.html'), 'utf8');
    return route.fulfill({ body: markup, contentType: 'text/html' });
  });
});

async function open(page, query = '') {
  await page.goto(`/integration${query}`);
  await page.waitForFunction(() => window.ready);
}

[
  ['?p=1', 'shopper'], ['?persona=2', 'owner'], ['?p=3', 'lifecycle'],
  ['?p=1&audience=owner', 'owner'],
].forEach(([query, audience]) => {
  test(`${query} selects ${audience} without replacing other sections`, async ({ page }) => {
    await open(page, query);
    await expect(page.locator('h1')).toHaveText(audience);
    await expect(page.locator('h2')).toHaveText('Unchanged second section');
    await expect(page.locator('main > div').first()).toHaveAttribute('data-audience', audience);
  });
});

['', '?p=4', '?p=3&audience=default', '?audience=unknown'].forEach((query) => {
  test(`${query || 'no override'} preserves original content`, async ({ page }) => {
    await open(page, query);
    await expect(page.locator('h1')).toHaveText('Original content');
  });
});

test('viewport audiences use the 600px breakpoint', async ({ page }) => {
  await page.setViewportSize({ width: 599, height: 800 });
  await open(page, '?device=1');
  await expect(page.locator('h1')).toHaveText('mobile');
  await page.setViewportSize({ width: 600, height: 800 });
  await open(page, '?device=1');
  await expect(page.locator('h1')).toHaveText('desktop');
  await open(page, '?device=1&audience=default');
  await expect(page.locator('h1')).toHaveText('Original content');
});

[401, 403, 404, 500].forEach((status) => test(
  `variant ${status} retains default and revalidates content`,
  async ({ page }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = (url, options) => {
        if (String(url).startsWith('/variant-')) window.variantCache = options?.cache;
        return fetch(url, options);
      };
    });
    await page.route('**/variant-owner', (route) => route.fulfill({ status }));
    await open(page, '?audience=owner');
    await expect(page.locator('h1')).toHaveText('Original content');
    const cache = await page.evaluate(() => window.variantCache);
    expect(cache).toBe('no-cache');
  },
));

test('Functional consent gates persistence and Reset clears the saved selection', async ({ page }) => {
  await open(page, '?audience=owner');
  expect(await page.evaluate(() => localStorage.getItem('demoProfile'))).toBeNull();
  await page.evaluate(() => localStorage.setItem('winnebago-site-preferences', JSON.stringify({
    version: 1, functional: true, analytics: false, savedAt: Date.now(),
  })));
  await open(page, '?audience=lifecycle');
  await open(page);
  await expect(page.locator('h1')).toHaveText('lifecycle');
  await open(page, '?audience=default');
  await open(page);
  await expect(page.locator('h1')).toHaveText('Original content');
  await open(page, '?demo-profile-reset=1');
  expect(await page.evaluate(() => window.demoProfile)).toEqual({});
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('demoProfile')))).toEqual({});
});

test('Persona card supports mobile selection, Apply and Reset', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const referrer = `${'http://127.0.0.1:3000'}/integration`;
  await page.goto(`/palette?referrer=${encodeURIComponent(referrer)}`);
  const selector = page.getByRole('combobox', { name: 'Demo audience' });
  await selector.selectOption('lifecycle');
  await expect(page.locator('#persona-name')).toHaveText('Upgrader');
  await expect(page.locator('#persona-card')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await selector.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('checkbox')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox')).toBeChecked();
  await page.getByRole('button', { name: 'Apply', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/integration?*');
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('h1')).toHaveText('lifecycle');
  await page.goto(`/palette?referrer=${encodeURIComponent(page.url())}`);
  await expect(selector).toHaveValue('lifecycle');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.waitForURL('**/integration?demo-profile-reset=1');
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('h1')).toHaveText('Original content');
});

test('palette recognizes raw and published hyphenated audience metadata', async ({ page }) => {
  await page.route('**/tools/audiences/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.substring(1);
    await route.fulfill({
      body: await readFile(path.join(root, filename)),
      contentType: filename.endsWith('.js') ? 'text/javascript' : 'text/css',
    });
  });
  await page.route('**/integration.plain.html', (route) => route.fulfill({
    body: `<div data-audience:-san-francisco="/variant-san-francisco"><h1>Hero</h1>
      <div class="section-metadata"><div><div>Audience: owner</div>
      <div><a href="/variant-owner">Owner</a></div></div></div></div>`,
    contentType: 'text/html',
  }));
  await page.route((url) => url.pathname === '/audience-palette', async (route) => route.fulfill({
    body: await readFile(path.join(root, 'tools/audiences/audiences.html'), 'utf8'),
    contentType: 'text/html',
  }));
  await page.goto(`/audience-palette?referrer=${encodeURIComponent('http://127.0.0.1:3000/integration')}`);
  await expect(page.getByRole('button', { name: 'Preview san-francisco for Hero' })).toBeVisible();
  await page.getByRole('button', { name: 'Preview owner for Hero' }).click();
  await page.waitForFunction(() => window.ready);
  await expect(page.locator('h1')).toHaveText('owner');
});
