/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');

async function open(page, markup) {
  await page.route(/\/(blocks|scripts)\//, async (route) => {
    const file = new URL(route.request().url()).pathname;
    await route.fulfill({
      contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript',
      body: await readFile(path.join(root, file), 'utf8'),
    });
  });
  await page.route('**/forms-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<main>${markup}</main><script type="module">
      import decorate from '/blocks/form/form.js';
      await decorate(document.querySelector('.form'));
      window.ready = true;
    </script>`,
  }));
  await page.goto('/forms-fixture');
  await page.waitForFunction(() => window.ready);
}

test('legacy two-link sheet forms retain their direct endpoint and payload', async ({ page }) => {
  await page.route('**/legacy.json', (route) => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({
      data: [
        {
          Type: 'text', Name: 'name', Label: 'Name', Mandatory: 'true',
        },
        { Type: 'submit', Name: 'submit', Label: 'Send' },
      ],
    }),
  }));
  let submitted;
  await page.route('https://submit.example.invalid/legacy', async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ contentType: 'application/json', body: '{}' });
  });
  await open(page, `<div class="form"><a href="/legacy.json">Form</a>
    <a href="https://submit.example.invalid/legacy">Submit</a></div>`);
  await page.getByLabel('Name').fill('Synthetic test');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect.poll(() => submitted).toEqual({ data: { name: 'Synthetic test' } });
  await expect(page.locator('.success-message')).toBeVisible();
});

test('inline Adaptive Forms render without a sheet URL and enforce required fields', async ({ page }) => {
  const definition = {
    adaptiveform: '0.10.0',
    id: 'adaptive-smoke',
    fieldType: 'form',
    properties: {},
    items: [
      {
        id: 'name',
        name: 'name',
        fieldType: 'text-input',
        label: { value: 'Name' },
        required: true,
      },
      {
        id: 'send',
        fieldType: 'button',
        label: { value: 'Send' },
        properties: { 'fd:buttonType': 'submit' },
      },
    ],
  };
  await open(page, `<div class="form"><pre><code>${JSON.stringify(definition)}</code></pre></div>`);
  await expect(page.locator('form')).toHaveAttribute('data-source', 'aem');
  await expect(page.getByLabel('Name')).toBeVisible();
  expect(await page.locator('form').evaluate((form) => form.checkValidity())).toBe(false);
  await page.getByLabel('Name').fill('Synthetic test');
  expect(await page.locator('form').evaluate((form) => form.checkValidity())).toBe(true);
});
