/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');

async function open(page, option, explicitOverview = false, includeAction = false) {
  await page.route('**/section-nav-test.js', async (route) => route.fulfill({
    contentType: 'application/javascript',
    body: await readFile(path.join(root, 'blocks/section-nav/section-nav.js'), 'utf8'),
  }));
  await page.route('**/model-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<main><div class="section">
      <div class="hero-banner-wrapper"><div class="hero-banner"><h1>Model</h1></div></div>
      <div class="section-nav ${option}"><div><div><a href="#overview">Overview</a></div></div>
        <div><div><a href="#gallery">Gallery</a></div></div>
        ${includeAction ? '<div><div><a href="/info-sheet.pdf" target="_blank" rel="noopener" aria-label="Download model Info Sheet (PDF)">Download Info Sheet</a></div></div>' : ''}
        </div>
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

test('model document actions preserve native keyboard navigation without selecting a section', async ({ page }) => {
  await open(page, 'model', false, true);
  const overview = page.getByRole('link', { name: 'Overview', exact: true });
  await overview.click();
  const action = page.getByRole('link', { name: 'Download model Info Sheet (PDF)' });
  await expect(page.locator('.section-nav-action')).toContainText('Download Info Sheet');
  await expect(action).toHaveAttribute('rel', 'noopener');
  await action.focus();
  const popupPromise = page.waitForEvent('popup');
  await page.keyboard.press('Enter');
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/\/info-sheet.pdf$/);
  await expect(overview).toHaveAttribute('aria-current', 'true');
  await expect(action).not.toHaveAttribute('aria-current');
  await popup.close();
});

test('non-model links are not classified as model actions', async ({ page }) => {
  await open(page, '', false, true);
  await expect(page.locator('.section-nav-action')).toHaveCount(0);
});
