/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');
const picture = (alt) => `<picture><img alt="${alt}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='10'%3E%3C/svg%3E"></picture>`;

async function open(page, markup, script) {
  await page.route('**/blocks/**', async (route) => {
    const file = new URL(route.request().url()).pathname;
    await route.fulfill({
      contentType: file.endsWith('.js') ? 'application/javascript' : 'text/css',
      body: await readFile(path.join(root, file), 'utf8'),
    });
  });
  await page.route('**/scripts/**', async (route) => route.fulfill({
    contentType: 'application/javascript',
    body: await readFile(path.join(root, new URL(route.request().url()).pathname), 'utf8'),
  }));
  // Inline panels do not need fragment loading or its page-bootstrap dependency.
  await page.route('**/blocks/fragment/fragment.js', (route) => route.fulfill({
    contentType: 'application/javascript',
    body: 'export async function loadFragment() { throw new Error(\'Unexpected fragment request in inline fixture\'); }',
  }));
  await page.route('**/embed/**', (route) => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.route('**/series-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<main>${markup}</main><script>window.hlx = {codeBasePath: ''};</script>
      <script type="module">${script}; window.ready = true;</script>`,
  }));
  await page.goto('/series-fixture');
  await page.waitForFunction(() => window.ready);
}

test('series video waits for activation and Escape stops it and restores focus', async ({ page }) => {
  await open(
    page,
    `<div class="hero-banner series"><h1>Solis Series</h1>
    <a href="https://www.youtube.com/watch?v=YKkjFguRM4Y">Watch Video</a></div>`,
    `import decorate from '/blocks/hero-banner/hero-banner.js';
   decorate(document.querySelector('.hero-banner'))`,
  );
  const trigger = page.getByRole('link', { name: 'Watch Video' });
  await expect(page.locator('iframe')).toHaveCount(0);
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Solis Series video' })).toBeVisible();
  await expect(page.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/YKkjFguRM4Y/);
  await page.keyboard.press('Escape');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('series tabs support keyboard switching and open the clicked gallery photo', async ({ page }) => {
  const gallery = `<div class="photo-mosaic">${['First', 'Second', 'Third'].map((alt) => `<div><div>${picture(alt)}</div></div>`).join('')}</div>`;
  await open(
    page,
    `<div class="media-tabs series"><div><div>Exterior</div><div>${gallery}</div></div>
    <div><div>Interior</div><div>${gallery}</div></div></div>`,
    `import photos from '/blocks/photo-mosaic/photo-mosaic.js';
   import tabs from '/blocks/media-tabs/media-tabs.js';
   document.querySelectorAll('.photo-mosaic').forEach(photos);
   await tabs(document.querySelector('.media-tabs'))`,
  );
  await expect(page.locator('.photo-mosaic-open')).toHaveCount(6);
  await page.getByRole('tab', { name: 'Exterior' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Interior' })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', { name: 'Exterior' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'Interior' })).toBeFocused();
  await expect(page.locator('.media-tabs-panel[aria-hidden=false]')).toHaveCount(1);
  await page.locator('.media-tabs-panel[aria-hidden=false] .photo-mosaic-open').nth(1).click();
  const dialog = page.locator('.photo-mosaic-lightbox[open]');
  await expect(dialog.locator('.photo-mosaic-lightbox-stage img')).toHaveAttribute('alt', 'Second');
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('.photo-mosaic-lightbox-stage img')).toHaveAttribute('alt', 'Third');
  await page.keyboard.press('Escape');
  await expect(page.locator('.photo-mosaic-lightbox[open]')).toHaveCount(0);
});

test('plain gallery decoration retains its non-lightbox default', async ({ page }) => {
  await open(
    page,
    `<div class="photo-mosaic"><div><div>${picture('Exterior')}</div></div></div>`,
    `import decorate from '/blocks/photo-mosaic/photo-mosaic.js';
     decorate(document.querySelector('.photo-mosaic'))`,
  );
  await expect(page.locator('.photo-mosaic-item')).toHaveCount(1);
  await expect(page.locator('.photo-mosaic-open, dialog')).toHaveCount(0);
});

test('series mobile cover loads the wide poster rather than enlarging the narrow fallback', async ({ page }) => {
  const image = (width) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="845"></svg>`)}`;
  await page.setViewportSize({ width: 390, height: 900 });
  await open(
    page,
    `<div class="hero-banner series"><div><div><picture>
      <source srcset="${image(1920)}" media="(min-width: 600px)">
      <img src="${image(750)}"></picture></div></div></div>`,
    `import decorate from '/blocks/hero-banner/hero-banner.js';
     decorate(document.querySelector('.hero-banner'))`,
  );
  await expect.poll(() => page.locator('.hero-banner img').evaluate((img) => img.naturalWidth)).toBe(1920);
});

test('series Overview targets the intro when transport drops the paragraph ID', async ({ page }) => {
  await open(
    page,
    `<div class="section"><div class="hero-banner-wrapper"><div class="hero-banner series"><h1>Solis Series</h1></div></div></div>
     <div class="section"><div class="section-nav model series"><div><div><a href="#overview">Overview</a></div></div></div></div>
     <div class="section series-intro"><div class="default-content-wrapper"><p>From city streets to restful retreats</p></div></div>`,
    `import hero from '/blocks/hero-banner/hero-banner.js';
     import nav from '/blocks/section-nav/section-nav.js';
     hero(document.querySelector('.hero-banner'));
     nav(document.querySelector('.section-nav'))`,
  );
  await expect(page.locator('.series-intro#overview')).toHaveCount(1);
  await page.getByRole('link', { name: 'Overview' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#overview$/);
  await expect(page.locator('.hero-banner-wrapper')).not.toHaveAttribute('id');
});
