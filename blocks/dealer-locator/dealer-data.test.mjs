/* eslint-env node */
/* eslint-disable no-script-url -- Explicit unsafe URL rejection test. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  readDealerFeed, dealerOptions, dealerQuery, dealerPageURL, dealerWebsite,
  normalizeDealerPage, loadDealerPage,
} from './dealer-data.js';

const origin = 'https://winnebago.xsc.demo.adobe.com';
const feed = `${origin}/winnebago/dealers.json?Group=81`;
const options = {
  q: '50436',
  radius: 650,
  group: 81,
  pageSize: 2,
  page: 1,
  model: '',
  vehicleType: '',
  service: false,
};
// Projected public source response, verified with ZIP 50436 and radius 650.
function envelope() {
  return [{
    searchLatitude: '43.2523362',
    searchLongitude: '-93.642048',
    city: 'Forest City',
    state: 'IA',
    pageSize: 2,
    totalUsers: 129,
    totalPages: 65,
    showLoadMore: true,
    Users: [
      {
        id: '7542', name: 'WINNEBAGO FACTORY SERVICE CENTER', latitude: '43.254546', longitude: '-93.638604',
      },
      {
        id: '0090', name: 'LICHTSINN RV', latitude: '43.2714073', longitude: '-93.6331007',
      },
    ],
  }];
}

test('legacy model Feed URL anchor text restores model and page size without source requests', () => {
  const cell = {
    querySelector: () => ({
      getAttribute: () => '/default-aspx',
      textContent: 'https://www.winnebago.com/Default.aspx?ID=6072&model=10L&dealersPageSize=3',
    }),
  };
  const raw = readDealerFeed(cell, origin);
  const restored = dealerOptions(raw, new URLSearchParams('q=50436&maxDistance=300'), origin);
  assert.equal(restored.model, '10L');
  assert.equal(restored.pageSize, 3);
  const url = dealerPageURL('/shopping-tools/locate-a-dealer', restored, origin);
  assert.equal(url.origin, origin);
  assert.equal(url.searchParams.get('maxDistance'), '300');
  assert.equal(url.searchParams.get('model'), '10L');
  assert.equal(url.searchParams.get('q'), '50436');
});

test('service requires a matching explicit type; rental never forwards the invalid boolean', () => {
  assert.throws(() => dealerQuery({ ...options, service: true }), /Select Motorhomes or Towables/);
  const params = dealerQuery({ ...options, service: true, vehicleType: 'Towables' });
  assert.equal(params.get('towablesService'), 'true');
  assert.equal(params.has('motorhomesService'), false);
  assert.equal(params.has('Service'), false);
  assert.equal(params.has('service'), false);
  const rental = dealerQuery({ ...options, group: 106 });
  assert.equal(rental.get('Group'), '106');
  assert.equal(rental.has('rental'), false);
  assert.throws(() => dealerQuery({
    ...options, group: 106, service: true, vehicleType: 'Motorhomes',
  }), /not both/);
  assert.throws(() => dealerOptions(feed, new URLSearchParams('motorhomesService=true&vehicleType=Towables'), origin), /matching RV type/);
});

test('query validation rejects unsupported filters and encodes location text', () => {
  assert.throws(() => dealerQuery({ ...options, radius: 0 }), /radius/);
  assert.throws(() => dealerQuery({ ...options, group: 999 }), /supported dealer/);
  assert.throws(() => dealerQuery({ ...options, model: 'bad&Group=106' }), /model filter/);
  assert.throws(() => dealerQuery({ ...options, page: 1001 }), /page selection/);
  assert.throws(() => dealerQuery({ ...options, q: 'x\nGroup=106' }), /City, State or ZIP/);
  const params = dealerQuery({ ...options, q: 'Forest City, IA & nearby' });
  assert.equal(params.get('Group'), '81');
  assert.equal(params.get('q'), 'Forest City, IA & nearby');
  assert.equal(dealerQuery({ ...options, model: '105,705' }).get('model'), '105,705');
  assert.throws(() => dealerQuery({ ...options, model: '105,105' }), /model filter/);
});

test('real envelope retains upstream ordering/totals and computes approximate distances', () => {
  const data = normalizeDealerPage(envelope(), options);
  assert.equal(data.total, 129);
  assert.equal(data.totalPages, 65);
  assert.equal(data.more, true);
  assert.deepEqual(data.dealers.map((d) => d.id), ['7542', '0090']);
  assert.equal(data.dealers[0].distance.toFixed(1), '0.2');
  assert.equal(data.dealers[1].distance.toFixed(1), '1.4');
  const raw = envelope();
  raw[0].Users.reverse();
  assert.equal(normalizeDealerPage(raw, options).dealers[0].id, '0090');
  raw[0].Users[0].latitude = '';
  assert.equal(normalizeDealerPage(raw, options).dealers[0].distance, null);
});

test('valid empty search differs from unknown location and malformed success', () => {
  const empty = envelope();
  empty[0].Users = [];
  delete empty[0].totalUsers;
  delete empty[0].totalPages;
  delete empty[0].showLoadMore;
  assert.equal(normalizeDealerPage(empty, options).total, 0);
  const invalid = [{
    Users: [], searchLatitude: '', searchLongitude: '', pageSize: 2, results: 'ZERO_RESULTS',
  }];
  assert.throws(() => normalizeDealerPage(invalid, options), /could not be found/);
  assert.throws(() => normalizeDealerPage([], options), /invalid data/);
  const malformed = envelope();
  malformed[0].totalUsers = undefined;
  assert.throws(() => normalizeDealerPage(malformed, options), /invalid pagination/);
  const duplicate = envelope();
  duplicate[0].Users[1].id = duplicate[0].Users[0].id;
  assert.throws(() => normalizeDealerPage(duplicate, options), /invalid dealer data/);
  const partial = envelope();
  partial[0].totalUsers = 1;
  partial[0].totalPages = 1;
  partial[0].Users = [partial[0].Users[0]];
  delete partial[0].showLoadMore;
  assert.equal(normalizeDealerPage(partial, options).more, false);
  partial[0].totalUsers = 3;
  partial[0].totalPages = 2;
  assert.throws(() => normalizeDealerPage(partial, options), /invalid pagination/);
});

test('known EDS preview uses scoped CDN endpoint anonymously and surfaces failures', async () => {
  await loadDealerPage(options, 'https://main--winnebago--ynaka-adobe.aem.page/', undefined, async (url, request) => {
    assert.equal(new URL(url).origin, origin);
    assert.equal(new URL(url).pathname, '/winnebago/dealers.json');
    assert.equal(request.credentials, 'omit');
    assert.equal(request.referrerPolicy, 'no-referrer');
    return { ok: true, headers: new Headers({ 'content-type': 'application/json' }), json: async () => envelope() };
  });
  await assert.rejects(loadDealerPage(options, origin, undefined, async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(loadDealerPage(options, origin, undefined, async () => ({
    ok: true, headers: new Headers({ 'content-type': 'text/html' }),
  })), /unexpected response/);
  assert.equal(dealerWebsite('lichtsinn.com'), 'https://lichtsinn.com/');
  assert.equal(dealerWebsite('javascript:alert(1)'), '');
  assert.equal(dealerWebsite('https://user:password@example.com/'), '');
});
