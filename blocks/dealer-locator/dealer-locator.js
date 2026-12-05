/*
 * dealer-locator: full dealer locator app (search panel + results + map).
 * Separate from dealer-search (the small "3 nearest dealers" lookup), which links
 * here with ?q=<City, State or ZIP>.
 *
 * Authoring (all rows optional):
 *   - key/value config rows (first cell is the key):
 *       Feed URL       dealer feed endpoint, called as
 *                      <feed>?q=&maxDistance=&vehicleType=&service=&rental=
 *       Radius         search radius options in miles, e.g. "50, 100, 300, 650"
 *       Default Radius preselected radius (default: the largest option)
 *       Vehicle Types  optional radio filter, e.g. "Motorhomes, Towables"
 *       Services       optional checkbox filters, e.g. "Service Locations, Available Rentals"
 *       Map URL        map embed base (default Google Maps embed); the location is appended as q
 *   - every other row is content: a heading becomes the panel title, a picture is the
 *     initial map placeholder, links / text render below the form (dealer directory,
 *     international dealers, "Not finding what you need?").
 * The location is required and the radius is never zero (zero / empty values are dropped).
 * URL parameters q and maxDistance prefill the form and run the search on load.
 */
const CONFIG_KEYS = ['feed-url', 'radius', 'default-radius', 'vehicle-types', 'services', 'map-url'];
const DEFAULT_RADII = [50, 100, 300, 650];
const DEFAULT_MAP = 'https://maps.google.com/maps?output=embed';

let instance = 0;

function toKey(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function splitList(text) {
  return String(text || '').split(/[,\n]/).map((t) => t.trim()).filter(Boolean);
}

function readConfig(block) {
  const config = {};
  const content = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells.length >= 2 ? toKey(cells[0].textContent) : '';
    if (CONFIG_KEYS.includes(key)) {
      const link = cells[1].querySelector('a');
      const items = [...cells[1].querySelectorAll('li')].map((li) => li.textContent.trim());
      config[key] = items.length ? items.join(',') : (link ? link.getAttribute('href') : cells[1].textContent).trim();
    } else {
      content.push(...cells);
    }
  });
  return { config, content };
}

function radii(config) {
  const list = splitList(config.radius).map((r) => Number.parseInt(r, 10)).filter((r) => r > 0);
  return list.length ? list : DEFAULT_RADII;
}

function pick(obj, ...keys) {
  const key = keys.find((k) => obj[k] !== undefined && obj[k] !== null && obj[k] !== '');
  return key ? String(obj[key]) : '';
}

function normalizeDealers(json) {
  let list = [];
  if (Array.isArray(json)) list = json;
  else if (json && typeof json === 'object') list = json.dealers || json.data || json.results || json.items || [];
  if (!Array.isArray(list)) return [];
  const dealers = list.filter((d) => d && typeof d === 'object');
  if (dealers.every((d) => Number.isFinite(Number.parseFloat(d.distance)))) {
    dealers.sort((a, b) => Number.parseFloat(a.distance) - Number.parseFloat(b.distance));
  }
  return dealers;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderDealer(dealer, onFocus) {
  const li = el('li', 'dealer-locator-result');
  const name = pick(dealer, 'name', 'title', 'dealerName', 'DealerName');
  const street = pick(dealer, 'address', 'street', 'address1', 'Address');
  const cityLine = [pick(dealer, 'city', 'City'), pick(dealer, 'state', 'State'), pick(dealer, 'zip', 'postalCode', 'Zip')]
    .filter(Boolean).join(', ');
  const phone = pick(dealer, 'phone', 'Phone', 'telephone');
  const url = pick(dealer, 'url', 'website', 'link', 'Website');
  const distance = Number.parseFloat(pick(dealer, 'distance'));

  li.append(el('h3', 'dealer-locator-result-name', name || 'Dealer'));
  if (street || cityLine) {
    const address = el('address', 'dealer-locator-result-address');
    address.textContent = [street, cityLine].filter(Boolean).join(', ');
    li.append(address);
  }
  if (Number.isFinite(distance)) li.append(el('p', 'dealer-locator-result-distance', `${distance.toFixed(1)} miles`));
  if (phone) {
    const a = el('a', 'dealer-locator-result-phone', phone);
    a.href = `tel:${phone.replace(/[^0-9+]/g, '')}`;
    li.append(a);
  }
  if (url) {
    try {
      const a = el('a', 'dealer-locator-result-website', 'Visit dealer website');
      a.href = new URL(url, window.location.href).href;
      li.append(a);
    } catch (e) { /* ignore invalid url */ }
  }
  const show = el('button', 'dealer-locator-result-map', 'Show on map');
  show.type = 'button';
  show.addEventListener('click', () => onFocus([street, cityLine].filter(Boolean).join(', ') || name));
  li.append(show);
  return li;
}

function choiceGroup(type, name, legendText, values) {
  const fieldset = el('fieldset', `dealer-locator-${name}`);
  fieldset.append(el('legend', '', legendText));
  values.forEach((value) => {
    const label = el('label', 'dealer-locator-choice');
    const input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = toKey(value);
    label.append(input, el('span', '', value));
    fieldset.append(label);
  });
  return fieldset;
}

export default function decorate(block) {
  const { config, content } = readConfig(block);
  instance += 1;
  const uid = `dealer-locator-${instance}`;
  const radiusOptions = radii(config);
  const defaultRadius = radiusOptions.includes(Number.parseInt(config['default-radius'], 10))
    ? Number.parseInt(config['default-radius'], 10) : radiusOptions[radiusOptions.length - 1];

  const panel = el('div', 'dealer-locator-panel');
  const intro = el('div', 'dealer-locator-intro');
  const extras = el('div', 'dealer-locator-links');
  const mapEl = el('div', 'dealer-locator-map');

  content.forEach((cell) => {
    const pic = cell.querySelector('picture');
    if (pic && !mapEl.firstChild) {
      mapEl.append(pic);
    }
    if (!cell.textContent.trim()) return;
    const target = intro.childElementCount || !cell.querySelector('h1, h2, h3, h4, h5, h6') ? extras : intro;
    target.append(...cell.childNodes);
  });

  // search form
  const form = el('form', 'dealer-locator-form');
  form.setAttribute('role', 'search');

  const locField = el('div', 'dealer-locator-field');
  const locLabel = el('label', '', 'Your Location *');
  locLabel.htmlFor = `${uid}-q`;
  const loc = document.createElement('input');
  loc.type = 'text';
  loc.id = `${uid}-q`;
  loc.name = 'q';
  loc.required = true;
  loc.autocomplete = 'postal-code';
  loc.placeholder = 'Enter City, State or ZIP';
  locField.append(locLabel, loc);

  const radiusField = el('div', 'dealer-locator-field');
  const radiusLabel = el('label', '', 'Search Radius');
  radiusLabel.htmlFor = `${uid}-radius`;
  const radius = document.createElement('select');
  radius.id = `${uid}-radius`;
  radius.name = 'maxDistance';
  radius.required = true;
  radiusOptions.forEach((r) => {
    const option = el('option', '', `< ${r} Miles`);
    option.value = String(r);
    option.selected = r === defaultRadius;
    radius.append(option);
  });
  radiusField.append(radiusLabel, radius);

  form.append(locField);
  const vehicleTypes = splitList(config['vehicle-types']);
  if (vehicleTypes.length) form.append(choiceGroup('radio', 'vehicleType', 'Select RV', vehicleTypes));
  form.append(radiusField);
  const services = splitList(config.services);
  if (services.length) {
    const group = choiceGroup('checkbox', 'service', 'Dealer Services', services);
    // a rentals feed (rent-a-winnebago: ...&rental=true) starts with "Available Rentals" ticked
    if (/[?&]rental=true\b/i.test(config['feed-url'] || '')) {
      group.querySelectorAll('input').forEach((input) => {
        if (/rental/.test(input.value)) input.checked = true;
      });
    }
    form.append(group);
  }

  const submit = el('button', 'button dealer-locator-submit', 'Search');
  submit.type = 'submit';
  form.append(submit);

  const status = el('p', 'dealer-locator-status');
  status.setAttribute('aria-live', 'polite');
  const results = el('ol', 'dealer-locator-results');

  panel.append(intro, form, status, results, extras);

  const showMap = (query) => {
    if (!query) return;
    const url = new URL(config['map-url'] || DEFAULT_MAP, window.location.href);
    url.searchParams.set('q', query);
    const iframe = document.createElement('iframe');
    iframe.title = `Map of dealers near ${query}`;
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = url.href;
    mapEl.replaceChildren(iframe);
  };

  const search = async () => {
    const q = loc.value.trim();
    const maxDistance = Number.parseInt(radius.value, 10);
    if (!q || !(maxDistance > 0)) {
      status.textContent = 'Enter your location and choose a search radius.';
      loc.focus();
      return;
    }
    const params = new URLSearchParams({ q, maxDistance: String(maxDistance) });
    const vehicle = form.querySelector('input[name="vehicleType"]:checked');
    if (vehicle) params.set('vehicleType', vehicle.value);
    form.querySelectorAll('input[name="service"]:checked').forEach((s) => params.append('service', s.value));

    const pageUrl = new URL(window.location.href);
    params.forEach((v, k) => pageUrl.searchParams.set(k, v));
    window.history.replaceState({}, '', pageUrl);
    showMap(q);

    results.textContent = '';
    if (!config['feed-url']) {
      status.textContent = `Showing the map for ${q}.`;
      return;
    }
    status.textContent = 'Searching...';
    block.classList.add('is-loading');
    try {
      const url = new URL(config['feed-url'], window.location.href);
      params.forEach((v, k) => url.searchParams.append(k, v));
      const resp = await fetch(url.href);
      if (!resp.ok) throw new Error(`feed ${resp.status}`);
      const dealers = normalizeDealers(await resp.json())
        .filter((d) => !Number.isFinite(Number.parseFloat(d.distance))
          || Number.parseFloat(d.distance) <= maxDistance);
      results.append(...dealers.map((d) => renderDealer(d, showMap)));
      status.textContent = dealers.length
        ? `${dealers.length} dealers within ${maxDistance} miles of ${q}.`
        : `No dealers found within ${maxDistance} miles of ${q}. Try a larger radius.`;
    } catch (e) {
      status.textContent = 'Dealer search is unavailable right now. Please try again later.';
    } finally {
      block.classList.remove('is-loading');
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    search();
  });

  block.replaceChildren(panel, mapEl);

  const params = new URLSearchParams(window.location.search);
  const initialQ = params.get('q') || params.get('zip');
  const initialRadius = Number.parseInt(params.get('maxDistance') || params.get('radius'), 10);
  if (initialRadius > 0 && radiusOptions.includes(initialRadius)) {
    radius.value = String(initialRadius);
  }
  if (initialQ) {
    loc.value = initialQ;
    search();
  }
}
