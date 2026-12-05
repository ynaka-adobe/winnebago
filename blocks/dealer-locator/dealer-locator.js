/*
 * dealer-locator: full dealer locator app (search panel + results + map).
 * Separate from dealer-search (the small "3 nearest dealers" lookup), which links
 * here with ?q=<City, State or ZIP>.
 *
 * Authoring (all rows optional):
 *   - key/value config rows (first cell is the key):
 *       Feed URL       /winnebago/dealers.json?Group=81 (or Group=106 for rentals)
 *       Radius         search radius options in miles, e.g. "50, 100, 300, 650"
 *       Default Radius preselected radius (default: the largest option)
 *       Vehicle Types  optional radio filter, e.g. "Motorhomes, Towables"
 *       Services       optional checkbox filters, e.g. "Service Locations, Available Rentals"
 *       Default Services initially selected service labels, e.g. "Service Locations"
 *       Map URL        map embed base (default Google Maps embed); the location is appended as q
 *   - every other row is content: a heading becomes the panel title, a picture is the
 *     initial map placeholder, links / text render below the form (dealer directory,
 *     international dealers, "Not finding what you need?").
 * The location is required and the radius is never zero (zero / empty values are dropped).
 * URL parameters q and maxDistance prefill the form and run the search on load.
 */
import {
  readDealerFeed, dealerOptions, dealerQuery, dealerPageURL, loadDealerPage,
} from './dealer-data.js';

const CONFIG_KEYS = ['feed-url', 'radius', 'default-radius', 'vehicle-types', 'services', 'default-services', 'map-url'];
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
      if (key === 'feed-url') config[key] = readDealerFeed(cells[1], window.location.href);
      else config[key] = items.length ? items.join(',') : (link ? link.getAttribute('href') : cells[1].textContent).trim();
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
  if (Number.isFinite(distance)) li.append(el('p', 'dealer-locator-result-distance', `Approx. ${distance.toFixed(1)} miles straight-line`));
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
  let config;
  let content;
  try {
    ({ config, content } = readConfig(block));
  } catch (error) {
    block.textContent = error.message;
    return;
  }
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
    form.append(group);
  }

  const submit = el('button', 'button dealer-locator-submit', 'Search');
  submit.type = 'submit';
  form.append(submit);

  const status = el('p', 'dealer-locator-status');
  status.setAttribute('aria-live', 'polite');
  const results = el('ol', 'dealer-locator-results');
  const more = el('button', 'button dealer-locator-more', 'Load More');
  more.type = 'button';
  more.hidden = true;

  panel.append(intro, form, status, results, more, extras);

  const showMap = (query) => {
    if (!query) return;
    const url = new URL(config['map-url'] || DEFAULT_MAP, window.location.href);
    url.searchParams.set('q', query);
    const iframe = document.createElement('iframe');
    iframe.title = `Map of dealers near ${query}`;
    iframe.loading = 'eager';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = url.href;
    mapEl.replaceChildren(iframe);
  };

  let initial;
  let last = null;
  let shown = [];
  let controller;
  let generation = 0;
  let dirty = false;
  const mapPlaceholder = [...mapEl.childNodes].map((node) => node.cloneNode(true));
  const serviceInput = form.querySelector('input[value="service-locations"]');
  const rentalInput = form.querySelector('input[value="available-rentals"]');

  const restore = () => {
    const params = new URLSearchParams(window.location.search);
    initial = config['feed-url']
      ? dealerOptions(config['feed-url'], params, window.location.href)
      : { q: params.get('q') || params.get('zip') || '', radius: defaultRadius };
    if (!params.has('maxDistance') && !params.has('radius')) initial.radius = defaultRadius;
    if (!radiusOptions.includes(initial.radius)) throw new Error('Choose a supported search radius.');
    loc.value = initial.q;
    radius.value = String(initial.radius);
    form.querySelectorAll('input[name="vehicleType"]').forEach((input) => {
      input.checked = input.value === toKey(initial.vehicleType || '');
    });
    if (serviceInput) {
      serviceInput.checked = initial.service
        || splitList(config['default-services']).some((value) => toKey(value) === 'service-locations');
    }
    if (rentalInput) rentalInput.checked = initial.group === 106;
    if (initial.q && config['feed-url']) dealerQuery({ ...initial, service: false });
  };

  const selection = () => {
    const type = form.querySelector('input[name="vehicleType"]:checked')?.value || '';
    return {
      ...initial,
      q: loc.value.trim(),
      radius: Number(radius.value),
      group: rentalInput?.checked ? 106 : 81,
      model: rentalInput?.checked ? '' : initial.model,
      service: Boolean(serviceInput?.checked),
      vehicleType: type ? `${type[0].toUpperCase()}${type.slice(1)}` : '',
      page: 1,
    };
  };

  const search = async (append = false) => {
    generation += 1;
    const requestId = generation;
    controller?.abort();
    controller = new AbortController();
    let options;
    try {
      if (!initial) restore();
      options = append ? { ...last.options, page: last.page + 1 } : selection();
      if (!config['feed-url']) {
        if (!options.q) throw new Error('Enter your City, State or ZIP.');
        showMap(options.q);
        status.textContent = `Showing the map for ${options.q}; no dealer feed is configured.`;
        return;
      }
      dealerQuery(options);
      dirty = false;
      status.textContent = append ? 'Loading more dealers...' : 'Searching...';
      more.disabled = true;
      block.classList.add('is-loading');
      block.setAttribute('aria-busy', 'true');
      const data = await loadDealerPage(options, window.location.href, controller.signal);
      if (requestId !== generation) return;
      const duplicate = append && data.dealers.some((d) => shown.some((old) => old.id === d.id));
      if (append && (data.total !== last.total || duplicate)) {
        throw new Error('Dealer results changed. Search again to refresh the list.');
      }
      if (!append) {
        results.replaceChildren();
        shown = [];
        showMap(`${data.location.latitude},${data.location.longitude}`);
        const url = dealerPageURL(window.location.href, options, window.location.href);
        window.history.replaceState({}, '', url);
      }
      results.append(...data.dealers.map((d) => renderDealer(d, showMap)));
      shown.push(...data.dealers);
      last = { ...data, options };
      more.hidden = !data.more;
      status.textContent = data.total
        ? `Showing ${shown.length} of ${data.total} dealers within ${options.radius} miles of ${options.q}${options.model ? ` for model ${options.model}` : ''}. Distances are approximate straight-line miles.`
        : `No dealers found within ${options.radius} miles of ${options.q}. Try a larger radius.`;
    } catch (error) {
      if (requestId !== generation) return;
      if (!append && last) dirty = true;
      status.textContent = `${error.name === 'TimeoutError' ? 'Dealer search timed out. Please try again.' : error.message}${last ? ' Previous results are still shown.' : ''}`;
      if (options?.service && !options.vehicleType) {
        form.querySelector('input[name="vehicleType"]')?.focus();
      }
    } finally {
      if (requestId === generation) {
        block.classList.remove('is-loading');
        block.setAttribute('aria-busy', 'false');
        more.disabled = dirty;
      }
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    search(false);
  });
  more.addEventListener('click', () => search(true));
  form.addEventListener('input', () => {
    dirty = true;
    more.disabled = true;
    if (last || block.classList.contains('is-loading')) {
      generation += 1;
      controller?.abort();
      block.classList.remove('is-loading');
      block.setAttribute('aria-busy', 'false');
      status.textContent = 'Filters changed. Select Search to update the results.';
    }
  });
  window.addEventListener('popstate', () => {
    generation += 1;
    controller?.abort();
    block.classList.remove('is-loading');
    block.setAttribute('aria-busy', 'false');
    try {
      restore();
      if (loc.value) search();
      else {
        results.replaceChildren();
        mapEl.replaceChildren(...mapPlaceholder.map((node) => node.cloneNode(true)));
        last = null;
        shown = [];
        more.hidden = true;
        status.textContent = '';
      }
    } catch (error) {
      status.textContent = error.message;
    }
  });

  block.replaceChildren(panel, mapEl);

  try {
    restore();
    if (loc.value) search();
  } catch (error) {
    status.textContent = error.message;
  }
}
