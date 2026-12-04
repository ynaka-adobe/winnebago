/* eslint-env node */
/* eslint-disable no-script-url -- Explicit unsafe URL preservation tests. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { localInventoryURL } from './inventory-links.js';

const base = 'https://winnebago.xsc.demo.adobe.com/models/product/arka';
const id = '52c1eca6-a7b2-4f91-8a4b-d6768af6ee2a';

test('source and relative inventory/detail links use the local reusable template', () => {
  [
    `https://www.winnebago.com/inventory/detail?inventoryId=${id}`,
    `https://winnebago.com/inventory/detail/?inventoryId=${id}`,
    `//www.winnebago.com/inventory/detail?inventoryId=${id}`,
    `/inventory/detail?inventoryId=${id}`,
    `../../inventory/detail?inventoryId=${id}`,
  ].forEach((href) => {
    assert.equal(localInventoryURL(href, base), `/inventory?vehicle=${id}`);
  });
  assert.equal(
    localInventoryURL(`https://www.winnebago.com/Default.aspx?ID=22320&inventoryId=${id}`, base),
    `/inventory?ID=22320&vehicle=${id}`,
  );
});

test('query aliases retain supported location, model, dealer, radius and filter context', () => {
  const href = `https://www.winnebago.com/inventory/detail?inventoryId=${id}&UserLocation=94121&ModelName=ARKA&DealerId=2204&Radius=100&currency=USD&sort=nearest&page=2&p=1#dealer-contact`;
  const url = new URL(localInventoryURL(href, base), base);
  assert.equal(url.origin, new URL(base).origin);
  assert.equal(url.pathname, '/inventory');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    UserLocation: '94121',
    currency: 'USD',
    sort: 'nearest',
    page: '2',
    p: '1',
    vehicle: id,
    model: 'ARKA',
    dealerId: '2204',
    radius: '100',
  });
  assert.equal(url.hash, '#dealer-contact');
  assert.equal(localInventoryURL(`?inventoryId=${id}`, `${new URL(base).origin}/inventory`), `/inventory?vehicle=${id}`);
});

test('canonical values win over aliases and local URLs remain stable', () => {
  const href = `/inventory?vehicle=${id}&inventoryId=other&model=Vista&ModelName=ARKA`;
  const local = `/inventory?vehicle=${id}&model=Vista`;
  assert.equal(localInventoryURL(href, base), local);
  assert.equal(localInventoryURL(local, base), local);
});

test('unrelated hosts, catalog data, inquiry endpoints, paths and fragment anchors stay untouched', () => {
  [
    'https://dealer.example/inventory/detail?inventoryId=123',
    'https://www.winnebago.com.evil.example/inventory',
    'https://user:password@www.winnebago.com/inventory',
    'https://www.winnebago.com:444/inventory',
    'https://www.winnebago.com/owners',
    `https://www.winnebago.com/Default.aspx?ID=99999&inventoryId=${id}`,
    '/inventory/dealer', '/winnebago/inventory/index.json',
    `/winnebago/inventory/${id}.json`, '/models/inventory/detail',
    '#dealer-contact', 'mailto:dealer@example.com', 'javascript:alert(1)', 'http://[',
  ].forEach((href) => assert.equal(localInventoryURL(href, base), href));
});
