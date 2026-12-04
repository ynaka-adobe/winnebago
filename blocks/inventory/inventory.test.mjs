/* eslint-env node */
/* eslint-disable no-script-url -- Explicit unsafe URL rejection tests. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  loadInventory, loadVehicle, normalize, selectVehicles, priceLabel, distanceMiles,
  mediaURL, inquiryURL,
} from './inventory-data.js';

const origin = 'https://winnebago.xsc.demo.adobe.com';
const id = '003ba944-9c5e-4958-91b3-2a7f134d25b8';
const secondId = '018b0a27-6f09-4110-a52f-9654a6df7f2b';
function record(identifier = id) {
  return {
    name: 'Test vehicle',
    path: `/winnebago/inventory/${identifier}`,
    itemCondition: 'NewCondition',
    price: { final: '209990', currency: 'CAD' },
    images: [{ url: './media_abc123.jpg' }],
    custom: {
      catalog: 'winnebago',
      source: { inventoryId: identifier },
      sourceRecord: {
        Year: 2025, ModelName: 'Test', Latitude: '43', Longitude: '-79',
      },
      dealerInquiry: { sourcePageUrl: 'https://www.winnebago.com/Default.aspx?inventoryId=test' },
    },
  };
}
const json = (value) => ({ ok: true, json: async () => value });

test('normalizes numeric data and keeps CAD and absent prices accurate', () => {
  const vehicle = normalize(record(), origin);
  assert.equal(vehicle.year, 2025);
  assert.equal(vehicle.price, 209990);
  assert.match(priceLabel(vehicle), /209,990 CAD$/);
  ['', '0', null, '-1', 'not-a-price'].forEach((value) => {
    const raw = record();
    raw.price.final = value;
    assert.equal(priceLabel(normalize(raw, origin)), 'Contact dealer for price');
  });
  const raw = record();
  raw.price.currency = 'UNKNOWN';
  assert.equal(normalize(raw, origin).price, null);
});

test('media stays on same-origin scoped CDN; source inquiry accepts HTTPS Winnebago only', () => {
  assert.equal(mediaURL('./media_abc123.jpg', `/winnebago/inventory/${id}.json`, origin), `${origin}/winnebago/inventory/media_abc123.jpg`);
  ['https://evil.example/media_abc.jpg', '/media_abc.jpg', 'javascript:alert(1)', '//evil.example/media_abc.jpg'].forEach((url) => {
    assert.equal(mediaURL(url, `/winnebago/inventory/${id}.json`, origin), '');
  });
  ['javascript:alert(1)', 'https://www.winnebago.com.evil.example/', 'http://www.winnebago.com/'].forEach((url) => {
    assert.equal(inquiryURL(url), '');
  });
  assert.match(inquiryURL(record().custom.dealerInquiry.sourcePageUrl), /^https:\/\/www.winnebago.com\//);
});

test('numeric sorting places missing prices last and never compares different currencies', () => {
  const base = normalize(record(), origin);
  const vehicles = [
    {
      ...base, id: 'b', title: 'B', currency: 'USD', price: 90, year: 2026,
    },
    {
      ...base, id: 'a', title: 'A', currency: 'USD', price: 1000, year: 2025,
    },
    {
      ...base, id: 'c', title: 'C', currency: 'CAD', price: 50, year: 2027,
    },
    {
      ...base, id: 'd', title: 'D', currency: 'USD', price: null, year: 2024,
    },
  ];
  assert.deepEqual(selectVehicles(vehicles, { currency: 'USD', sort: 'price-asc' }).map((v) => v.id), ['b', 'a', 'd']);
  assert.deepEqual(selectVehicles(vehicles, { currency: 'USD', sort: 'price-desc' }).map((v) => v.id), ['a', 'b', 'd']);
  assert.deepEqual(selectVehicles(vehicles, { sort: 'price-asc' }).map((v) => v.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(selectVehicles(vehicles, { currency: 'USD', price: '100' }).map((v) => v.id), ['b']);
  assert.deepEqual(selectVehicles(vehicles, { sort: 'year-desc' }).map((v) => v.id), ['c', 'b', 'a', 'd']);
  assert.deepEqual(selectVehicles(vehicles, { model: 'Other' }), []);
});

test('distance requires location and real dealer coordinates; radius is applied only then', () => {
  const vehicle = normalize(record(), origin);
  const location = { latitude: 43, longitude: -79 };
  assert.equal(distanceMiles(location, vehicle), 0);
  assert.equal(distanceMiles(null, vehicle), null);
  assert.equal(distanceMiles(location, { ...vehicle, latitude: null }), null);
  const far = { ...vehicle, id: secondId, latitude: 0 };
  assert.equal(selectVehicles([vehicle, far], { radius: '100' }, location).length, 1);
  assert.equal(selectVehicles([vehicle, far], { radius: '100' }).length, 2);
});

test('loads paginated index and individual records only from scoped same-origin paths', async () => {
  const requests = [];
  const fetcher = async (path) => {
    requests.push(path);
    if (path.includes('index.json')) {
      const offset = Number(new URL(path, origin).searchParams.get('offset'));
      return json({ total: 2, offset, data: [{ path: `/winnebago/inventory/${offset === 0 ? id : secondId}` }] });
    }
    return json(record(path.includes(secondId) ? secondId : id));
  };
  const vehicles = await loadInventory(origin, fetcher);
  assert.equal(vehicles.length, 2);
  assert.equal(requests.length, 4);
  assert.ok(requests.every((path) => path.startsWith('/winnebago/inventory/')));
  assert.equal(vehicles[0].images[0], `${origin}/winnebago/inventory/media_abc123.jpg`);
});

test('malformed, incomplete, duplicate, foreign and failed responses are explicit failures', async () => {
  await assert.rejects(loadVehicle('../bad', origin), /Invalid vehicle/);
  await assert.rejects(loadVehicle(id, origin, async () => ({ ok: false, status: 404 })), /not found/);
  await assert.rejects(loadVehicle(id, origin, async () => json(record(secondId))), /Invalid inventory record/);
  await assert.rejects(loadInventory(origin, async () => json({ total: 2, offset: 0, data: [] })), /Incomplete/);
  await assert.rejects(loadInventory(origin, async () => json({
    total: 2, offset: 0, data: [{ path: `/winnebago/inventory/${id}` }, { path: `/winnebago/inventory/${id}` }],
  })), /Invalid inventory index entry/);
  await assert.rejects(loadInventory(origin, async () => json({
    total: 1, offset: 0, data: [{ path: `/parker/inventory/${id}` }],
  })), /Invalid inventory index entry/);
});
