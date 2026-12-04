import {
  loadInventory, loadVehicle, selectVehicles, priceLabel, distanceMiles, lookupZIP, VEHICLE_ID,
} from './inventory-data.js';

const FIELDS = [
  ['model', 'Model'], ['vehicleClass', 'RV class'], ['floorplan', 'Floorplan'],
  ['year', 'Model year'], ['dealer', 'Dealer'], ['state', 'Dealer state / province'],
  ['currency', 'Price currency'],
];
const PAGE_SIZE = 12;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(text, href, className = '') {
  const node = el('a', className, text);
  node.href = href;
  return node;
}

function button(text, action, className = '') {
  const node = el('button', className, text);
  node.type = 'button';
  if (action) node.addEventListener('click', action);
  return node;
}

function field(name, label, options) {
  const wrapper = el('label', 'inventory-field');
  wrapper.append(el('span', '', label));
  const select = el('select');
  select.name = name;
  options.forEach(([value, text]) => {
    const option = el('option', '', text);
    option.value = value;
    select.append(option);
  });
  wrapper.append(select);
  return wrapper;
}

function photo(vehicle, index = 0) {
  const wrapper = el('div', 'inventory-photo');
  if (!vehicle.images[index]) {
    wrapper.append(el('span', '', 'Vehicle photo unavailable'));
    return wrapper;
  }
  const image = el('img');
  image.src = vehicle.images[index];
  image.alt = `${vehicle.title} - photo ${index + 1}`;
  image.loading = 'lazy';
  image.width = 800;
  image.height = 600;
  image.addEventListener('error', () => {
    wrapper.replaceChildren(el('span', '', 'Vehicle photo unavailable'));
  }, { once: true });
  wrapper.append(image);
  return wrapper;
}

function caveat(vehicles) {
  const note = el('div', 'inventory-caveat');
  const dates = vehicles.map((v) => v.retrievedAt).filter(Boolean).sort();
  const date = dates[0] ? new Date(dates[0]).toLocaleDateString('en-US', {
    timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric',
  }) : 'the import date';
  note.append(
    el('strong', '', 'Demo inventory snapshot'),
    el('p', '', `One-time import from ${date}: 66 new vehicles (64 ARKA and 2 Vista). Not the complete national catalog; no used inventory. Availability and prices may have changed. Confirm with the dealer.`),
  );
  return note;
}

function pricingNote() {
  return el('p', 'inventory-fineprint', 'Prices are shown in the supplied USD or CAD currency; no currency conversion. Freight, taxes, title, license, dealer preparation and other fees are not included. Missing prices require dealer confirmation.');
}

function detailURL(id) {
  const url = new URL(window.location.href);
  url.searchParams.set('vehicle', id);
  return `${url.pathname}${url.search}`;
}

function renderCard(vehicle, location) {
  const card = el('li', 'inventory-card');
  const imageLink = link('', detailURL(vehicle.id));
  imageLink.setAttribute('aria-label', `View ${vehicle.title}`);
  imageLink.append(photo(vehicle));
  const body = el('div', 'inventory-card-body');
  body.append(el('p', 'inventory-eyebrow', `${vehicle.condition} / ${vehicle.vehicleClass}`));
  const heading = el('h3');
  heading.append(link(vehicle.title, detailURL(vehicle.id)));
  const distance = distanceMiles(location, vehicle);
  body.append(
    heading,
    el('p', 'inventory-price', priceLabel(vehicle)),
    el('p', 'inventory-specs', [vehicle.floorplan, vehicle.sleeps ? `Sleeps ${vehicle.sleeps}` : ''].filter(Boolean).join(' / ')),
    el('p', 'inventory-dealer-label', 'See it at:'),
    el('p', 'inventory-dealer', vehicle.dealer),
    el('p', 'inventory-address', vehicle.address),
  );
  if (distance !== null) body.append(el('p', 'inventory-address', `${Math.round(distance).toLocaleString()} miles away (straight-line)`));
  body.append(link('View Details', detailURL(vehicle.id), 'inventory-cta'));
  if (vehicle.inquiry) body.append(link('Contact Dealer', vehicle.inquiry, 'inventory-cta inventory-cta-secondary'));
  card.append(imageLink, body);
  return card;
}

function renderDetail(block, vehicle) {
  block.classList.add('inventory-detail');
  const back = new URL(window.location.href);
  back.searchParams.delete('vehicle');
  block.append(link('Back to inventory', `${back.pathname}${back.search}`, 'inventory-back'));
  const layout = el('div', 'inventory-detail-layout');
  const gallery = el('section', 'inventory-gallery');
  gallery.setAttribute('aria-label', 'Vehicle photos');
  const mainPhoto = photo(vehicle);
  const mainImage = mainPhoto.querySelector('img');
  if (mainImage) mainImage.loading = 'eager';
  gallery.append(mainPhoto);
  if (vehicle.images.length > 1) {
    const thumbs = el('div', 'inventory-thumbnails');
    vehicle.images.forEach((image, index) => {
      const thumb = button(`Photo ${index + 1}`, () => {
        gallery.firstElementChild.replaceWith(photo(vehicle, index));
        [...thumbs.children].forEach((node) => node.setAttribute('aria-pressed', String(node === thumb)));
      });
      thumb.setAttribute('aria-pressed', String(index === 0));
      thumbs.append(thumb);
    });
    gallery.append(thumbs);
  }
  const overview = el('div', 'inventory-overview');
  overview.append(
    el('p', 'inventory-eyebrow', `${vehicle.condition} / ${vehicle.vehicleClass}`),
    el('h1', '', vehicle.title),
    el('p', 'inventory-price', priceLabel(vehicle)),
    el('h2', '', 'See it at'),
    el('p', 'inventory-dealer', vehicle.dealer),
    el('p', '', vehicle.address),
  );
  if (vehicle.inquiry) {
    overview.append(link('Request Dealer Quote', vehicle.inquiry, 'inventory-cta'));
    overview.append(el('p', 'inventory-fineprint', 'Continue to the original Winnebago vehicle page to contact the dealer. No inquiry is submitted on this demo.'));
  } else {
    overview.append(el('p', '', 'Online inquiry is unavailable for this record. Contact the listed dealer to confirm availability.'));
  }
  layout.append(gallery, overview);
  const specs = el('section', 'inventory-detail-specs');
  specs.append(el('h2', '', 'Vehicle Details'));
  const list = el('dl');
  [
    ['Model', vehicle.model], ['Floorplan', vehicle.floorplan], ['Model year', vehicle.year],
    ['RV class', vehicle.vehicleClass], ['Condition', vehicle.condition], ['Sleeps', vehicle.sleeps],
    ['Exterior length', vehicle.length ? `${Math.floor(vehicle.length / 12)} ft ${vehicle.length % 12} in` : 'Not supplied'],
  ].forEach(([name, value]) => {
    list.append(el('dt', '', name), el('dd', '', value || 'Not supplied'));
  });
  specs.append(list);
  if (vehicle.description) {
    const description = document.createElement('template');
    description.innerHTML = vehicle.description;
    description.content.querySelectorAll('script, style').forEach((node) => node.remove());
    specs.append(el('h2', '', 'Dealer Description'), el('p', 'inventory-description', description.content.textContent));
  }
  block.append(layout, specs, caveat([vehicle]), pricingNote());
  document.title = `${vehicle.title} - Winnebago Inventory`;
}

async function renderListing(block, vehicles) {
  const params = new URLSearchParams(window.location.search);
  let location;
  let committedZip = '';
  let locationRequest = 0;
  let lookupController;
  let page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const toolbar = el('div', 'inventory-location');
  const sourceSearch = el('form');
  sourceSearch.noValidate = true;
  const locationLabel = el('label', 'inventory-field');
  locationLabel.append(el('span', '', 'US ZIP code'));
  const zip = el('input');
  zip.name = 'UserLocation';
  zip.value = params.get('UserLocation') ?? '94121';
  zip.autocomplete = 'postal-code';
  zip.inputMode = 'numeric';
  zip.required = true;
  zip.maxLength = 5;
  locationLabel.append(zip);
  const sourceButton = el('button', 'inventory-source-search', 'Search Inventory');
  sourceButton.type = 'submit';
  sourceSearch.append(locationLabel, sourceButton);
  const geoStatus = el('p', 'inventory-fineprint');
  geoStatus.setAttribute('role', 'status');
  const provider = el('p', 'inventory-fineprint');
  provider.append('ZIP coordinates provided by ', link('Zippopotam.us', 'https://www.zippopotam.us/'), '. Only the ZIP code is sent for lookup; no key, cookies or vehicle data.');
  const geoButton = button('Use My Location', null, 'inventory-geo');
  toolbar.append(sourceSearch, geoButton, geoStatus, provider);

  const layout = el('div', 'inventory-layout');
  const filters = el('form', 'inventory-filters');
  filters.setAttribute('aria-label', 'Filter inventory');
  filters.addEventListener('submit', (event) => event.preventDefault());
  const disclosure = el('details', 'inventory-filter-panel');
  disclosure.open = window.matchMedia('(min-width: 900px)').matches;
  disclosure.append(el('summary', '', 'Filters'));
  const controls = el('div', 'inventory-filter-controls');
  FIELDS.forEach(([key, label]) => {
    const values = [...new Set(vehicles.map((vehicle) => String(vehicle[key] ?? '')).filter(Boolean))];
    values.sort((a, b) => (key === 'year' ? Number(b) - Number(a) : a.localeCompare(b)));
    const wrapper = field(key, label, [['', `All ${label.toLowerCase()}`], ...values.map((value) => [value, value])]);
    const select = wrapper.querySelector('select');
    if (values.includes(params.get(key))) select.value = params.get(key);
    controls.append(wrapper);
  });
  const currency = controls.querySelector('[name="currency"]');
  const priceField = el('label', 'inventory-field');
  priceField.append(el('span', '', 'Maximum price (select currency first)'));
  const price = el('input');
  price.name = 'price';
  price.type = 'number';
  price.min = '1';
  price.step = '1';
  if (/^[1-9]\d*$/.test(params.get('price') || '')) price.value = params.get('price');
  price.disabled = !currency.value;
  priceField.append(price);
  const radiusField = field('radius', 'Search radius (straight-line)', [
    ['', 'Any distance'], ['100', '100 miles'], ['250', '250 miles'], ['500', '500 miles'], ['1000', '1,000 miles'],
  ]);
  const radius = radiusField.querySelector('select');
  radius.disabled = true;
  if ([...radius.options].some((option) => option.value === params.get('radius'))) {
    radius.value = params.get('radius');
  }
  controls.append(priceField, radiusField);
  const reset = button('Clear Filters', null, 'inventory-clear');
  controls.append(reset);
  disclosure.append(controls);
  filters.append(disclosure);

  const results = el('section', 'inventory-results');
  results.setAttribute('aria-label', 'Available vehicles');
  const resultBar = el('div', 'inventory-result-bar');
  const count = el('p', 'inventory-count');
  count.setAttribute('role', 'status');
  const sortField = field('sort', 'Sort by', [
    ['title', 'Model name'], ['nearest', 'Nearest to search location'],
    ['price-asc', 'Price low - high'], ['price-desc', 'Price high - low'],
    ['year-desc', 'Year newest - oldest'], ['year-asc', 'Year oldest - newest'],
  ]);
  const sort = sortField.querySelector('select');
  const nearest = sort.querySelector('[value="nearest"]');
  nearest.disabled = true;
  const requestedSort = params.get('sort');
  if ([...sort.options].some((option) => option.value === requestedSort)) {
    sort.value = requestedSort;
  }
  resultBar.append(count, sortField);
  const grid = el('ul', 'inventory-grid');
  const empty = el('div', 'inventory-empty');
  empty.append(el('h2', '', 'No matching vehicles'), el('p', '', 'Try a different model, dealer or price. This snapshot only includes new ARKA and Vista vehicles.'));
  const pagination = el('nav', 'inventory-pagination');
  pagination.setAttribute('aria-label', 'Inventory pages');
  results.append(resultBar, grid, empty, pagination);
  layout.append(filters, results);
  block.append(toolbar, caveat(vehicles), layout, pricingNote());

  function update(resetPage = true) {
    if (resetPage) page = 1;
    price.disabled = !currency.value;
    if (!currency.value) {
      price.value = '';
      if (sort.value.startsWith('price')) sort.value = 'title';
    }
    [...sort.options].filter((option) => option.value.startsWith('price')).forEach((option) => {
      option.disabled = !currency.value;
    });
    const values = Object.fromEntries(new FormData(filters));
    values.sort = sort.value;
    const matches = selectVehicles(vehicles, values, location);
    page = Math.min(page, Math.max(1, Math.ceil(matches.length / PAGE_SIZE)));
    const start = (page - 1) * PAGE_SIZE;
    count.textContent = matches.length
      ? `Showing ${start + 1}-${Math.min(start + PAGE_SIZE, matches.length)} of ${matches.length} vehicles`
      : '0 matching vehicles';
    const url = new URL(window.location.href);
    [...FIELDS.map(([key]) => key), 'price', 'sort'].forEach((key) => {
      if (values[key]) url.searchParams.set(key, values[key]);
      else url.searchParams.delete(key);
    });
    if (committedZip) url.searchParams.set('UserLocation', committedZip);
    if (location?.kind === 'zip' && radius.value) url.searchParams.set('radius', radius.value);
    else if (location) url.searchParams.delete('radius');
    if (page > 1) url.searchParams.set('page', page);
    else url.searchParams.delete('page');
    window.history.replaceState(null, '', url);
    grid.replaceChildren(...matches.slice(start, start + PAGE_SIZE)
      .map((vehicle) => renderCard(vehicle, location)));
    empty.hidden = matches.length !== 0;
    pagination.replaceChildren();
    const pages = Math.ceil(matches.length / PAGE_SIZE);
    if (pages > 1) {
      const go = (next) => {
        page = next;
        update(false);
        resultBar.scrollIntoView({ block: 'start' });
        count.tabIndex = -1;
        count.focus({ preventScroll: true });
      };
      const previous = button('Previous', () => go(page - 1));
      previous.disabled = page === 1;
      const next = button('Next', () => go(page + 1));
      next.disabled = page === pages;
      pagination.append(previous, el('span', '', `Page ${page} of ${pages}`), next);
    }
  }
  async function searchZIP(initial = false) {
    locationRequest += 1;
    const request = locationRequest;
    lookupController?.abort();
    const controller = new AbortController();
    lookupController = controller;
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    geoButton.disabled = false;
    sourceSearch.setAttribute('aria-busy', 'true');
    geoStatus.setAttribute('role', 'status');
    geoStatus.textContent = `Looking up ZIP ${zip.value.trim()}... ${location ? `Current search center remains ${location.label}.` : 'Distances are not applied until lookup succeeds.'}`;
    zip.removeAttribute('aria-invalid');
    let resolved;
    try {
      resolved = await lookupZIP(zip.value, controller.signal);
    } catch (error) {
      if (request !== locationRequest) return;
      let { message } = error;
      if (controller.signal.aborted) message = 'ZIP lookup timed out.';
      else if (error instanceof TypeError) message = 'ZIP lookup could not be reached. Check your connection.';
      geoStatus.textContent = `${message} ${location ? `Search center remains ${location.label}; existing results are unchanged.` : 'Showing the snapshot without distance filtering.'} Enter a US ZIP code and try again.`;
      geoStatus.setAttribute('role', 'alert');
      zip.setAttribute('aria-invalid', 'true');
      if (!location) {
        sort.value = 'title';
        update(false);
      }
      return;
    } finally {
      window.clearTimeout(timeout);
      if (request === locationRequest) sourceSearch.setAttribute('aria-busy', 'false');
    }
    if (request !== locationRequest) return;
    location = resolved;
    committedZip = resolved.zip;
    radius.disabled = false;
    nearest.disabled = false;
    if (!initial || !params.has('sort')) sort.value = 'nearest';
    geoStatus.textContent = `Search center: ${location.label}. Distances are approximate straight-line miles from the ZIP center, not driving distances.`;
    update(!initial);
  }
  sourceSearch.addEventListener('submit', (event) => {
    event.preventDefault();
    searchZIP();
  });
  geoButton.addEventListener('click', () => {
    locationRequest += 1;
    const request = locationRequest;
    lookupController?.abort();
    sourceSearch.setAttribute('aria-busy', 'false');
    geoStatus.setAttribute('role', 'status');
    if (!navigator.geolocation) {
      geoStatus.textContent = 'Device location is unavailable in this browser. The previous search center is unchanged; ZIP search remains available.';
      return;
    }
    geoButton.disabled = true;
    geoStatus.textContent = 'Waiting for location permission...';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (request !== locationRequest) return;
      location = {
        kind: 'device', label: 'your device location', latitude: coords.latitude, longitude: coords.longitude,
      };
      radius.disabled = false;
      nearest.disabled = false;
      sort.value = 'nearest';
      geoButton.disabled = false;
      geoStatus.textContent = 'Search center: your device location (not the ZIP code). Distances are straight-line estimates. Device location/radius are not retained; reloading returns to ZIP search.';
      zip.removeAttribute('aria-invalid');
      update();
    }, () => {
      if (request !== locationRequest) return;
      geoButton.disabled = false;
      geoStatus.setAttribute('role', 'alert');
      geoStatus.textContent = 'Could not access device location. The previous search center and results are unchanged. Allow location access and try again, or search by ZIP.';
    }, { timeout: 15000, maximumAge: 300000 });
  });
  reset.addEventListener('click', () => {
    filters.reset();
    filters.querySelectorAll('select').forEach((select) => { select.value = ''; });
    price.value = '';
    sort.value = 'title';
    update();
  });
  filters.addEventListener('change', () => update());
  sort.addEventListener('change', () => update());
  await searchZIP(true);
}

export default async function decorate(block) {
  block.replaceChildren();
  const vehicle = new URLSearchParams(window.location.search).get('vehicle');
  const hero = el('div', 'inventory-hero');
  hero.append(el('h1', '', 'Shop Inventory'), el('p', '', 'Find RVs in stock near you, get a quote or schedule a viewing'));
  if (!vehicle) block.append(hero);
  const status = el('p', 'inventory-status', vehicle ? 'Loading vehicle details...' : 'Loading dealer inventory...');
  status.setAttribute('role', 'status');
  block.append(status);
  block.setAttribute('aria-busy', 'true');
  try {
    if (vehicle !== null) {
      if (!VEHICLE_ID.test(vehicle)) throw new Error('Invalid vehicle identifier.');
      renderDetail(block, await loadVehicle(vehicle, window.location.origin));
    } else {
      await renderListing(block, await loadInventory(window.location.origin));
    }
    status.remove();
  } catch (error) {
    status.textContent = `${error.message} Please retry or browse the live Winnebago inventory.`;
    status.setAttribute('role', 'alert');
    block.append(
      button('Try Again', () => decorate(block)),
      link('Browse live inventory', 'https://www.winnebago.com/inventory', 'inventory-back'),
    );
    if (vehicle) {
      block.append(link('Back to inventory', window.location.pathname, 'inventory-back'));
    }
    // eslint-disable-next-line no-console
    console.error('Winnebago inventory:', error);
  } finally {
    block.setAttribute('aria-busy', 'false');
  }
}
