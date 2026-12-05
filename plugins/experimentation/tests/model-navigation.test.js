/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');

async function open(page, option, explicitOverview = false) {
  await page.route('**/section-nav-test.js', async (route) => route.fulfill({
    contentType: 'application/javascript',
    body: await readFile(path.join(root, 'blocks/section-nav/section-nav.js'), 'utf8'),
  }));
  await page.route('**/model-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<main><div class="section">
      <div class="hero-banner-wrapper"><div class="hero-banner"><h1>Model</h1></div></div>
      <div class="section-nav ${option}"><div><div><a href="#overview">Overview</a></div></div>
        <div><div><a href="#gallery">Gallery</a></div></div></div>
      <div class="columns-intro-wrapper"><div class="columns-intro"><strong>Intro</strong></div></div>
      ${explicitOverview ? '<h2 id="overview">Overview</h2>' : ''}
      <h2 id="gallery">Gallery</h2>
      </div></main><script type="module">
        const { default: decorate } = await import('/section-nav-test.js');
        decorate(document.querySelector('.section-nav'));
        window.ready = true;
      </script>`,
  }));
  await page.goto('/model-fixture');
  await page.waitForFunction(() => window.ready);
}

test('model Overview navigates to the intro, not the preceding hero', async ({ page }) => {
  await open(page, 'model');
  await expect(page.locator('#overview')).toHaveClass('columns-intro-wrapper');
  await page.getByRole('link', { name: 'Overview', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#overview$/);
  await expect(page.getByRole('link', { name: 'Overview', exact: true })).toHaveAttribute('aria-current', 'true');
  await page.getByRole('link', { name: 'Gallery', exact: true }).click();
  await expect(page).toHaveURL(/#gallery$/);
  await expect(page.getByRole('link', { name: 'Overview', exact: true })).not.toHaveAttribute('aria-current');
});

test('non-model navigation retains the existing hero fallback', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('#overview')).toHaveClass('hero-banner-wrapper');
});

test('an explicitly authored Overview target is preserved', async ({ page }) => {
  await open(page, 'model', true);
  await expect(page.locator('h2#overview')).toHaveText('Overview');
  await expect(page.locator('.columns-intro-wrapper')).not.toHaveAttribute('id');
});
