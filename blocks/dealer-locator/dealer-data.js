import distanceMiles from '../../scripts/distance.js';

const CDN = 'https://winnebago.xsc.demo.adobe.com';
const ENDPOINT = '/winnebago/dealers.json';
const PREVIEW_HOSTS = [
  'main--winnebago--ynaka-adobe.aem.page',
  'main--winnebago--ynaka-adobe.aem.live',
];
export const RADII = [50, 100, 300, 650];

function number(value) {
  return value === null || value === undefined || String(value).trim() === ''
    ? null : Number(value);
}

function coordinates(latitude, longitude) {
  const lat = number(latitude);
  const lon = number(longitude);
  return Number.isFinite(lat) && Math.abs(lat) <= 90
    && Number.isFinite(lon) && Math.abs(lon) <= 180
    ? { latitude: lat, longitude: lon } : null;
}

function feedURL(value, pageURL) {
  const url = new URL(value, pageURL);
  const legacy = url.origin === 'https://www.winnebago.com'
    && url.pathname.toLowerCase() === '/default.aspx' && url.searchParams.get('ID') === '6072';
  const proxy = url.pathname === ENDPOINT
    && [new URL(pageURL).origin, CDN].includes(url.origin);
  if (!legacy && !proxy) throw new Error('The dealer Feed URL is not configured correctly.');
  return url;
}

export function readDealerFeed(cell, pageURL) {
  const link = cell.querySelector('a');
  const href = link ? link.getAttribute('href') : cell.textContent.trim();
  // Older imported model rows retain their source query only in the anchor text.
  if (link && new URL(href, pageURL).pathname.toLowerCase() === '/default-aspx') {
    return feedURL(link.textContent.trim(), pageURL).href;
  }
  return feedURL(href, pageURL).href;
}

export function dealerOptions(feed, params, pageURL) {
  const source = feedURL(feed, pageURL).searchParams;
  const defaults = {
    group: number(source.get('Group') || source.get('groupId')) ?? 81,
    radius: number(source.get('maxDistance')) ?? 650,
    model: source.get('model') || '',
    pageSize: number(source.get('dealersPageSize')) ?? 4,
    vehicleType: source.get('vehicleType') || '',
    service: source.get('Service') === 'true'
      || source.get('motorhomesService') === 'true' || source.get('towablesService') === 'true',
  };
  const vehicleType = params.get('vehicleType') || defaults.vehicleType;
  const motorhomesService = params.get('motorhomesService');
  const towablesService = params.get('towablesService');
  if ((motorhomesService && motorhomesService !== 'true')
    || (towablesService && towablesService !== 'true')
    || (motorhomesService && vehicleType.toLowerCase() !== 'motorhomes')
    || (towablesService && vehicleType.toLowerCase() !== 'towables')) {
    throw new Error('Choose a matching RV type for the service search.');
  }
  const services = params.getAll('service');
  if (services.some((value) => !['service-locations', 'available-rentals'].includes(value))) {
    throw new Error('Choose a supported dealer service.');
  }
  return {
    ...defaults,
    q: params.get('q') || params.get('zip') || '',
    group: number(params.get('Group')) ?? (services.includes('available-rentals') ? 106 : defaults.group),
    radius: number(params.get('maxDistance') || params.get('radius')) ?? defaults.radius,
    model: params.get('model') ?? defaults.model,
    pageSize: number(params.get('dealersPageSize')) ?? defaults.pageSize,
    vehicleType: /^(motorhomes|towables)$/i.test(vehicleType)
      ? `${vehicleType[0].toUpperCase()}${vehicleType.slice(1).toLowerCase()}` : vehicleType,
    service: Boolean(motorhomesService || towablesService)
      || services.includes('service-locations') || defaults.service,
    page: 1,
  };
}

export function dealerQuery(options, requireLocation = true) {
  const {
    group, radius, vehicleType, model, service, pageSize, page = 1,
  } = options;
  const q = String(options.q || '').trim();
  if ((!q && requireLocation) || q.length > 120
    || Array.from(q).some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) {
    throw new Error('Enter a City, State or ZIP of no more than 120 characters.');
  }
  if (!RADII.includes(radius)) throw new Error('Choose a supported search radius.');
  if (![81, 106].includes(group)) throw new Error('Choose a supported dealer search.');
  if (vehicleType && !['Motorhomes', 'Towables'].includes(vehicleType)) {
    throw new Error('Choose Motorhomes or Towables.');
  }
  if (service && !vehicleType) throw new Error('Select Motorhomes or Towables for a service search.');
  if (service && group !== 81) throw new Error('Choose Service Locations or Available Rentals, not both.');
  if (model && (!/^[A-Z0-9]{3}(?:,[A-Z0-9]{3})?$/.test(model)
    || new Set(model.split(',')).size !== model.split(',').length)) {
    throw new Error('The dealer model filter is invalid.');
  }
  if (model && group !== 81) throw new Error('Model filters apply to dealer searches, not rentals.');
  if (![2, 3, 4].includes(pageSize) || !Number.isInteger(page) || page < 1 || page > 1000) {
    throw new Error('The dealer page selection is invalid.');
  }
  const params = new URLSearchParams({
    q,
    maxDistance: String(radius),
    Group: String(group),
    dealersPageSize: String(pageSize),
    dealersPageNum: String(page),
  });
  if (!q) params.delete('q');
  if (vehicleType) params.set('vehicleType', vehicleType);
  if (model) params.set('model', model);
  if (service) params.set(vehicleType === 'Motorhomes' ? 'motorhomesService' : 'towablesService', 'true');
  return params;
}

export function dealerPageURL(base, options, pageURL) {
  const url = new URL(base, pageURL);
  if (url.origin === 'https://www.winnebago.com') {
    url.host = new URL(pageURL).host;
    url.protocol = new URL(pageURL).protocol;
  }
  if (url.origin !== new URL(pageURL).origin) throw new Error('Use a local dealer locator URL.');
  [
    'q', 'zip', 'Group', 'maxDistance', 'radius', 'vehicleType', 'model', 'service',
    'motorhomesService', 'towablesService', 'dealersPageSize', 'dealersPageNum',
  ].forEach((key) => url.searchParams.delete(key));
  dealerQuery({ ...options, page: 1 }, false).forEach((value, key) => {
    if (key !== 'dealersPageNum') url.searchParams.set(key, value);
  });
  return url;
}

export function dealerWebsite(value) {
  const text = String(value || '').trim();
  if (!text || text.startsWith('//')) return '';
  const withScheme = /^[a-z\d.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(text) ? `https://${text}` : text;
  try {
    const url = new URL(withScheme);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

export function normalizeDealerPage(raw, options) {
  const data = Array.isArray(raw) && raw.length === 1 ? raw[0] : null;
  if (!data || !Array.isArray(data.Users)) throw new Error('Dealer search returned invalid data.');
  const location = coordinates(data.searchLatitude, data.searchLongitude);
  if (data.results === 'ZERO_RESULTS' && !location) {
    throw new Error('That location could not be found. Check your City, State or ZIP.');
  }
  if (!location || (data.results && data.results !== 'OK')) {
    throw new Error('The dealer location lookup is unavailable right now.');
  }
  const empty = data.Users.length === 0 && options.page === 1;
  const total = empty && data.totalUsers === undefined ? 0 : number(data.totalUsers);
  const totalPages = empty && data.totalPages === undefined ? 0 : number(data.totalPages);
  if (!Number.isInteger(total) || total < data.Users.length
    || !Number.isInteger(totalPages) || totalPages !== Math.ceil(total / options.pageSize)
    || number(data.pageSize) !== options.pageSize || data.Users.length > options.pageSize
    || options.page > Math.max(1, totalPages)
    || data.Users.length !== Math.min(options.pageSize, Math.max(0, total
      - ((options.page - 1) * options.pageSize)))) {
    throw new Error('Dealer results changed or returned invalid pagination. Search again.');
  }
  const ids = new Set();
  const dealers = data.Users.map((user) => {
    if (!user || typeof user !== 'object' || Array.isArray(user) || !user.id || !user.name
      || ids.has(String(user.id))) throw new Error('Dealer search returned invalid dealer data.');
    ids.add(String(user.id));
    const position = coordinates(user.latitude, user.longitude);
    return {
      id: String(user.id),
      name: String(user.name),
      address: String(user.address || ''),
      city: String(user.city || ''),
      state: String(user.state || ''),
      zip: String(user.zip || ''),
      phone: String(user.phone || ''),
      url: dealerWebsite(user.company),
      distance: position ? distanceMiles(location, position) : null,
    };
  });
  return {
    dealers,
    location,
    total,
    totalPages,
    page: options.page,
    more: options.page < totalPages,
  };
}

export async function loadDealerPage(options, pageURL, signal, fetcher = fetch) {
  const page = new URL(pageURL);
  const url = new URL(ENDPOINT, PREVIEW_HOSTS.includes(page.hostname) ? CDN : page.origin);
  url.search = dealerQuery(options).toString();
  const timeout = AbortSignal.timeout(10000);
  const response = await fetcher(url.href, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Dealer search is unavailable right now (${response.status}).`);
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Dealer search returned an unexpected response.');
  }
  return normalizeDealerPage(await response.json(), options);
}
