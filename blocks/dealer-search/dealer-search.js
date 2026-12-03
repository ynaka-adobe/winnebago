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
      config[key] = (link ? link.getAttribute('href') : cells[1].textContent).trim();
    } else {
      content.push(...cells);
    }
  });
  return { config, content };
}

function locatorHref(base, q) {
  const url = new URL(base, window.location.href);
  if (q) url.searchParams.set('q', q);
  return url.href;
}

function pick(obj, ...keys) {
  const key = keys.find((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '');
  return key ? String(obj[key]) : '';
}

function normalizeDealers(json) {
  let list = [];
  if (Array.isArray(json)) list = json;
  else if (json && typeof json === 'object') {
    list = json.dealers || json.data || json.results || json.items || [];
  }
  if (!Array.isArray(list)) return [];
  const withDistance = list.filter((d) => d && typeof d === 'object');
  if (withDistance.every((d) => !Number.isNaN(parseFloat(d.distance)))) {
    withDistance.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
  }
  return withDistance.slice(0, MAX_RESULTS);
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
    p.textContent = `Distance: ${parseFloat(distance).toFixed(2)} miles`;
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
  const { config, content } = readConfig(block);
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
  form.action = locatorHref(locator);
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

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'button';
  button.textContent = config.button || 'Find a Dealer';

  const field = document.createElement('div');
  field.className = 'dealer-search-field';
  field.append(label, input);
  form.append(field, button);

  const status = document.createElement('p');
  status.className = 'dealer-search-status';
  status.setAttribute('aria-live', 'polite');

  const results = document.createElement('ul');
  results.className = 'dealer-search-results';

  const link = document.createElement('a');
  link.className = 'dealer-search-locator';
  link.href = locatorHref(locator);
  link.textContent = config['link-text'] || 'View all dealers';

  form.addEventListener('submit', async (e) => {
    const q = input.value.trim();
    if (!q) return;
    link.href = locatorHref(locator, q);
    if (!feed) return; // native GET submit to the locator with ?q=
    e.preventDefault();
    results.textContent = '';
    status.textContent = 'Searching...';
    block.classList.add('is-loading');
    try {
      const url = new URL(feed, window.location.href);
      url.searchParams.set('q', q);
      const resp = await fetch(url.href);
      if (!resp.ok) throw new Error(`feed ${resp.status}`);
      const dealers = normalizeDealers(await resp.json());
      if (!dealers.length) throw new Error('no results');
      results.append(...dealers.map(renderDealer));
      status.textContent = `Showing the ${dealers.length} nearest dealers to ${q}.`;
    } catch (err) {
      window.location.href = locatorHref(locator, q);
    } finally {
      block.classList.remove('is-loading');
    }
  });

  block.append(form, status, results, link);
}
