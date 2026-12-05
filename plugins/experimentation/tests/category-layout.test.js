/* eslint-disable import/no-extraneous-dependencies */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const root = path.resolve(__dirname, '../../..');
const image = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"%3E%3C/svg%3E';

async function open(page, category = true, title = 'Class A', wrapped = false) {
  await page.route('**/fonts/**', async (route) => route.fulfill({
    contentType: 'font/woff2',
    body: await readFile(path.join(root, new URL(route.request().url()).pathname)),
  }));
  await page.route('**/styles/**', async (route) => route.fulfill({
    contentType: route.request().url().endsWith('.css') ? 'text/css' : 'font/woff2',
    body: await readFile(path.join(root, new URL(route.request().url()).pathname)),
  }));
  await page.route('**/blocks/**', async (route) => route.fulfill({
    contentType: route.request().url().endsWith('.css') ? 'text/css' : 'application/javascript',
    body: await readFile(path.join(root, new URL(route.request().url()).pathname)),
  }));
  await page.route('**/category-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<link rel="stylesheet" href="/styles/styles.css">
      <link rel="stylesheet" href="/styles/fonts.css">
      <link rel="stylesheet" href="/blocks/hero/hero.css">
      <link rel="stylesheet" href="/blocks/columns-intro/columns-intro.css">
      <link rel="stylesheet" href="/blocks/cards-product/cards-product.css">
      <style>header{position:fixed;top:0;width:100%;z-index:5;background:white}
        main{padding-top:71px}.spacer{height:1200px}</style>
      <body class="appear"><header>Header</header><main>
      <div class="section hero-container ${category ? 'category-hero' : ''}">
        <div class="hero-wrapper"><div class="hero ${category ? 'category' : ''}">
          <div><div><picture><img src='${image}' alt="RV"></picture><h1>${title}</h1></div></div>
        </div></div></div>
      <div class="section category-intro"><div class="columns-intro-wrapper">
        <div class="columns-intro category"><div><div>
          <h3>Peerless power, spacious style</h3><p>Description</p>
          <p><a class="button" href="/inventory?vehicleClass=Class%20A">Shop Inventory</a></p>
          <p><em><a class="button secondary" href="#class-a-models">See All Class A Models</a></em></p>
          <h3>Explore Other RV Classes</h3><ul><li><a href="/models/camper-van">Camper Van</a></li>
          <li><a href="/models/class-c">Class C</a></li><li><a href="/models/travel-trailer">Travel Trailer</a></li></ul>
        </div></div></div></div></div>
      <div class="section category-models"><div class="default-content-wrapper">
        <h2 id="class-a-models">Class A Models</h2></div></div><div class="spacer"></div></main>
      <script type="module">const {default:decorate}=await import('/blocks/columns-intro/columns-intro.js');
        if(${wrapped}){const cell=document.querySelector('.hero > div > div');const p=document.createElement('p');
          p.append(...cell.childNodes);cell.append(p);}
        decorate(document.querySelector('.columns-intro'));await document.fonts.ready;window.ready=true;</script>`,
  }));
  await page.goto('/category-fixture');
  await page.waitForFunction(() => window.ready);
}

[390, 1440].forEach((width) => {
  [false, true].forEach((wrapped) => {
    test(`category photo is full bleed at ${width}, transport paragraph ${wrapped}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, true, 'Class A', wrapped);
      const photo = await page.locator('.hero picture').boundingBox();
      const heading = await page.locator('.hero h1').boundingBox();
      expect(photo.x).toBe(0);
      expect(photo.width).toBe(width);
      expect(photo.height).toBe(width === 390 ? 360 : 540);
      expect(heading.y).toBeLessThan(photo.y + photo.height);
      expect(heading.y + heading.height).toBeGreaterThan(photo.y + photo.height);
      const bodyWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(width);
    });
  });
});

test('long category titles wrap without widening the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await open(page, true, 'Travel Trailer');
  const heading = await page.locator('.hero h1').boundingBox();
  expect(heading.height).toBe(96);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('category actions stay buttons while class links remain navigation', async ({ page }) => {
  await open(page);
  await expect(page.locator('.columns-intro-actions a')).toHaveCount(2);
  await expect(page.locator('.columns-intro-body > ul a')).toHaveCount(3);
  await expect(page.locator('.columns-intro-actions .secondary')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('both category actions fill the same mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await open(page);
  const boxes = await Promise.all((await page.locator('.columns-intro-actions a').all())
    .map((link) => link.boundingBox()));
  boxes.forEach((box) => expect(box.width).toBeCloseTo(314.5, 0));
});

test('keyboard See All leaves its heading visible below the fixed header', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'See All Class A Models' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#class-a-models$/);
  const heading = await page.locator('#class-a-models').boundingBox();
  expect(heading.y).toBeGreaterThanOrEqual(71);
});

test('category rules do not change the default hero', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, false);
  expect((await page.locator('.hero picture').boundingBox()).height).toBe(545);
  await page.setViewportSize({ width: 390, height: 900 });
  expect((await page.locator('.hero picture').boundingBox()).height).toBe(300);
});

async function openFinder(page, count = 4) {
  await open(page);
  const titles = ['Class A', 'Camper Van', 'Class C', 'Travel Trailer'];
  const cards = titles.slice(0, count).map((title) => `<li><div class="cards-category-card-image">
    <picture><img src="${image}" alt=""></picture></div><div class="cards-category-card-body">
    <h2>${title}</h2><p class="button-container"><a class="button" href="/models">Explore</a></p></div></li>`).join('');
  await page.route('**/finder-fixture', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<link rel="stylesheet" href="/styles/styles.css"><link rel="stylesheet" href="/styles/fonts.css">
      <link rel="stylesheet" href="/blocks/cards-category/cards-category.css">
      <body class="appear"><main><div class="section category-finder"><div class="default-content-wrapper">
      <h1>Explore All RVs</h1></div><div class="cards-category-wrapper">
      <div class="cards-category finder ${count === 1 ? 'cards-category-single' : 'cards-category-cta'}">
      <ul>${cards}</ul></div></div></div></main></body>`,
  }));
  await page.goto('/finder-fixture');
  await page.evaluate(() => document.fonts.ready);
}

[1, 4].forEach((count) => {
  test(`finder uses one source-height row for ${count} desktop tiles`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openFinder(page, count);
    const pictures = await page.locator('.finder picture').all();
    const boxes = await Promise.all(pictures.map((picture) => picture.boundingBox()));
    boxes.forEach((box) => {
      expect(box.height).toBe(347);
      expect(box.width).toBe(count === 1 ? 1316 : 326);
    });
    await expect(page.getByRole('link', { name: 'Explore' }).first()).toBeVisible();
  });
});

test('mobile finder scrolls internally and exposes keyboard-focused Explore', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await openFinder(page);
  const photo = await page.locator('.finder picture').first().boundingBox();
  expect(photo.width).toBe(306);
  expect(photo.height).toBe(347);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const links = page.getByRole('link', { name: 'Explore' });
  await links.first().focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(links.last()).toBeFocused();
  const button = await links.last().boundingBox();
  expect(button.x).toBeGreaterThanOrEqual(20);
  expect(button.x + button.width).toBeLessThanOrEqual(330);
  expect(button.height).toBe(69);
});
