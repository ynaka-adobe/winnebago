/*
 * dealer-search: authorable dealer lookup.
 * Authoring (all rows optional):
 *   - content rows (heading / intro text): rendered above the form
 *   - key/value config rows (first cell is the key):
 *       Feed URL     dealer feed endpoint, called as <feed>?q=<value>
 *       Locator URL  dealer locator page (default /shopping-tools/locate-a-dealer)
 *       Label        field label (default "City, State or ZIP")
 *       Button       submit label (default "Find a Dealer")
 *       Link Text    locator link text (default "View all dealers")
 */
import {
  readDealerFeed, dealerOptions, dealerPageURL, dealerQuery, loadDealerPage,
} from '../dealer-locator/dealer-data.js';

const CONFIG_KEYS = ['feed-url', 'locator-url', 'label', 'button', 'link-text'];
const DEFAULT_LOCATOR = '/shopping-tools/locate-a-dealer';
const MAX_RESULTS = 3;

function toKey(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function readConfig(block) {
  const config = {};
  const content = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells.length >= 2 ? toKey(cells[0].textContent) : '';
    if (CONFIG_KEYS.includes(key)) {
      const link = cells[1].querySelector('a');
      config[key] = key === 'feed-url' ? readDealerFeed(cells[1], window.location.href)
        : (link ? link.getAttribute('href') : cells[1].textContent).trim();
    } else {
      content.push(...cells);
    }
  });
  return { config, content };
}

function pick(obj, ...keys) {
  const key = keys.find((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '');
  return key ? String(obj[key]) : '';
}

function renderDealer(dealer) {
  const li = document.createElement('li');
  li.className = 'dealer-search-result';
  const name = pick(dealer, 'name', 'title', 'dealerName', 'DealerName');
  const street = pick(dealer, 'address', 'street', 'address1', 'Address');
  const cityLine = [pick(dealer, 'city', 'City'), pick(dealer, 'state', 'State'), pick(dealer, 'zip', 'postalCode', 'Zip')]
    .filter(Boolean).join(', ');
  const phone = pick(dealer, 'phone', 'Phone', 'telephone');
  const url = pick(dealer, 'url', 'website', 'link', 'Website');
  const distance = pick(dealer, 'distance');

  const h = document.createElement('h3');
  h.textContent = name || 'Dealer';
  li.append(h);
  if (street || cityLine) {
    const address = document.createElement('address');
    address.textContent = [street, cityLine].filter(Boolean).join(' ');
    li.append(address);
  }
  if (distance) {
    const p = document.createElement('p');
    p.className = 'dealer-search-distance';
    p.textContent = `Approx. ${parseFloat(distance).toFixed(1)} miles straight-line`;
    li.append(p);
  }
  if (phone) {
    const a = document.createElement('a');
    a.href = `tel:${phone.replace(/[^0-9+]/g, '')}`;
    a.textContent = phone;
    a.className = 'dealer-search-phone';
    li.append(a);
  }
  if (url) {
    try {
      const a = document.createElement('a');
      a.href = new URL(url, window.location.href).href;
      a.textContent = 'Visit dealer';
      a.className = 'dealer-search-website';
      li.append(a);
    } catch (e) { /* ignore invalid url */ }
  }
  return li;
}

export default function decorate(block) {
  let config;
  let content;
  let defaults;
  try {
    ({ config, content } = readConfig(block));
    defaults = dealerOptions(
      config['feed-url'] || '/winnebago/dealers.json?Group=81',
      new URLSearchParams(window.location.search),
      window.location.href,
    );
    defaults.pageSize = MAX_RESULTS;
    dealerQuery(defaults, false);
  } catch (error) {
    block.textContent = error.message;
    return;
  }
  const locator = config['locator-url'] || DEFAULT_LOCATOR;
  const feed = config['feed-url'];
  const id = `dealer-search-q-${Math.random().toString(36).slice(2, 8)}`;

  block.textContent = '';

  if (content.some((c) => c.textContent.trim() || c.querySelector('picture'))) {
    const intro = document.createElement('div');
    intro.className = 'dealer-search-intro';
    content.forEach((c) => intro.append(...c.childNodes));
    block.append(intro);
  }

  const form = document.createElement('form');
  form.className = 'dealer-search-form';
  form.setAttribute('role', 'search');
  const locatorURL = new URL(locator, window.location.href);
  if (locatorURL.origin === 'https://www.winnebago.com') {
    locatorURL.host = window.location.host;
    locatorURL.protocol = window.location.protocol;
  }
  form.action = locatorURL.href;
  form.method = 'get';

  const label = document.createElement('label');
  label.setAttribute('for', id);
  label.textContent = config.label || 'City, State or ZIP';

  const input = document.createElement('input');
  input.type = 'text';
  input.name = 'q';
  input.id = id;
  input.required = true;
  input.autocomplete = 'postal-code';
  input.value = defaults.q;

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = config.button || 'Find a Dealer';

  const field = document.createElement('div');
  field.className = 'dealer-search-field';
  field.append(label, input);
  form.append(field, button);
  [
    ['maxDistance', defaults.radius], ['Group', defaults.group],
    ['model', defaults.model], ['dealersPageSize', defaults.pageSize],
  ].forEach(([name, value]) => {
    if (value === '') return;
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = name;
    hidden.value = String(value);
    form.append(hidden);
  });

  const status = document.createElement('p');
  status.className = 'dealer-search-status';
  status.setAttribute('aria-live', 'polite');

  const results = document.createElement('ul');
  results.className = 'dealer-search-results';

  const link = document.createElement('a');
  link.className = 'dealer-search-locator';
  link.href = dealerPageURL(locator, defaults, window.location.href).href;
  link.textContent = config['link-text'] || 'View all dealers';

  let controller;
  let generation = 0;
  form.addEventListener('submit', async (e) => {
    const q = input.value.trim();
    if (!q) return;
    const options = { ...defaults, q };
    try {
      link.href = dealerPageURL(locator, options, window.location.href).href;
    } catch (error) {
      e.preventDefault();
      status.textContent = error.message;
      return;
    }
    if (!feed) return;
    e.preventDefault();
    generation += 1;
    const requestId = generation;
    controller?.abort();
    controller = new AbortController();
    status.textContent = 'Searching...';
    block.classList.add('is-loading');
    block.setAttribute('aria-busy', 'true');
    try {
      const data = await loadDealerPage(options, window.location.href, controller.signal);
      if (requestId !== generation) return;
      results.replaceChildren(...data.dealers.map(renderDealer));
      status.textContent = data.total
        ? `Showing ${data.dealers.length} of ${data.total} dealers near ${q}${options.model ? ` for model ${options.model}` : ''}.`
        : `No dealers found within ${options.radius} miles of ${q}. Open the full locator to change your search.`;
    } catch (error) {
      if (requestId !== generation) return;
      status.textContent = `${error.name === 'TimeoutError' ? 'Dealer lookup timed out.' : error.message}${results.childElementCount ? ' Previous results are still shown.' : ''} You can retry or open the full locator.`;
    } finally {
      if (requestId === generation) {
        block.classList.remove('is-loading');
        block.setAttribute('aria-busy', 'false');
      }
    }
  });
  input.addEventListener('input', () => {
    generation += 1;
    controller?.abort();
    block.classList.remove('is-loading');
    block.setAttribute('aria-busy', 'false');
    status.textContent = results.childElementCount
      ? 'Location changed. Select Find a Dealer to update the previous results.' : '';
    try {
      const next = { ...defaults, q: input.value.trim() };
      link.href = dealerPageURL(locator, next, window.location.href).href;
    } catch (error) {
      status.textContent = error.message;
    }
  });

  block.append(form, status, results, link);
}
