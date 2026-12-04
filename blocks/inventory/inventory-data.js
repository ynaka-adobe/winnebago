export const CATALOG = '/winnebago/inventory/';
export const VEHICLE_ID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function recordPath(id) {
  if (!VEHICLE_ID.test(id)) throw new Error('Invalid vehicle identifier.');
  return `${CATALOG}${id}.json`;
}

export function mediaURL(value, path, origin) {
  if (typeof value !== 'string' || !value) return '';
  const url = new URL(value, new URL(path, origin));
  return url.origin === origin && /^\/winnebago\/inventory\/media_[a-f0-9]+\.(jpg|jpeg|png|webp)$/i.test(url.pathname)
    ? url.href : '';
}

export function inquiryURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'www.winnebago.com' ? url.href : '';
  } catch {
    return '';
  }
}

export function number(value) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function lookupZIP(value, signal, fetcher = fetch) {
  const zip = value.trim();
  if (!/^\d{5}$/.test(zip)) throw new Error('Enter a five-digit US ZIP code.');
  const response = await fetcher(`https://api.zippopotam.us/us/${zip}`, {
    signal, credentials: 'omit', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) {
    throw new Error(response.status === 404 ? `US ZIP code ${zip} was not found.`
      : `ZIP lookup is temporarily unavailable (${response.status}).`);
  }
  const data = await response.json();
  const place = data?.places?.[0];
  const latitude = number(place?.latitude);
  const longitude = number(place?.longitude);
  if (data?.['country abbreviation'] !== 'US' || data?.['post code'] !== zip
    || latitude === null || longitude === null || Math.abs(latitude) > 90
    || Math.abs(longitude) > 180 || !place['place name'] || !place['state abbreviation']) {
    throw new Error('ZIP lookup returned invalid location data.');
  }
  return {
    kind: 'zip',
    zip,
    latitude,
    longitude,
    label: `${place['place name']}, ${place['state abbreviation']} ${zip}`,
  };
}

export function normalize(record, origin) {
  const source = record.custom?.sourceRecord || {};
  const price = number(record.price?.final);
  const currency = ['USD', 'CAD'].includes(record.price?.currency) ? record.price.currency : '';
  return {
    id: record.custom?.source?.inventoryId,
    title: String(record.name || 'Winnebago vehicle'),
    model: String(source.ModelName || ''),
    floorplan: String(source.Floorplan || ''),
    year: number(source.Year),
    vehicleClass: String(source.Class || ''),
    dealer: String(source.DealerName || ''),
    dealerId: String(source.DealerId || ''),
    address: [source.Address, source.State, source.Zip, source.Country].filter(Boolean).join(', '),
    country: String(source.Country || ''),
    state: String(source.State || ''),
    latitude: number(source.Latitude),
    longitude: number(source.Longitude),
    sleeps: number(source.Sleeps),
    length: number(source.ExteriorLength),
    condition: record.itemCondition === 'NewCondition' ? 'New' : 'Condition not supplied',
    price: price > 0 && currency ? price : null,
    currency,
    images: (record.images || []).map((image) => mediaURL(image.url, `${record.path}.json`, origin)).filter(Boolean),
    inquiry: inquiryURL(record.custom?.dealerInquiry?.sourcePageUrl),
    description: String(source.Dealer_Description || ''),
    retrievedAt: record.custom?.source?.retrievedAt,
  };
}

export function priceLabel(vehicle) {
  if (vehicle.price === null) return 'Contact dealer for price';
  return `${new Intl.NumberFormat('en-US', {
    style: 'currency', currency: vehicle.currency, maximumFractionDigits: 0,
  }).format(vehicle.price)} ${vehicle.currency}`;
}

export function distanceMiles(location, vehicle) {
  const { latitude, longitude } = vehicle;
  if (!location || latitude === null || longitude === null
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const deltaLat = radians(latitude - location.latitude);
  const deltaLon = radians(longitude - location.longitude);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(radians(location.latitude))
    * Math.cos(radians(latitude)) * Math.sin(deltaLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - Math.min(1, a)));
}

export function selectVehicles(vehicles, filters, location) {
  const radius = number(filters.radius);
  const ceiling = number(filters.price);
  const results = vehicles.filter((vehicle) => (
    ['model', 'floorplan', 'vehicleClass', 'year', 'dealer', 'currency', 'state'].every((key) => (
      !filters[key] || String(vehicle[key]) === filters[key]
    ))
    && (!filters.currency || ceiling === null
      || (vehicle.price !== null && vehicle.price <= ceiling))
    && (!location || radius === null || (distanceMiles(location, vehicle) !== null
      && distanceMiles(location, vehicle) <= radius))
  ));
  const sort = filters.sort || 'title';
  return results.sort((a, b) => {
    if (sort === 'nearest' && location) {
      return (distanceMiles(location, a) ?? Infinity) - (distanceMiles(location, b) ?? Infinity);
    }
    if (sort.startsWith('price') && filters.currency) {
      if (a.price === null || b.price === null) {
        return (a.price === null ? 1 : 0) - (b.price === null ? 1 : 0);
      }
      return sort === 'price-asc' ? a.price - b.price : b.price - a.price;
    }
    if (sort.startsWith('year')) {
      return sort === 'year-asc' ? (a.year ?? Infinity) - (b.year ?? Infinity)
        : (b.year ?? -Infinity) - (a.year ?? -Infinity);
    }
    return a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
  });
}

async function getJSON(path, fetcher) {
  const response = await fetcher(path, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(response.status === 404 ? 'Vehicle not found.' : `Inventory request failed (${response.status}).`);
  return response.json();
}

export async function loadVehicle(id, origin, fetcher = fetch) {
  const record = await getJSON(recordPath(id), fetcher);
  if (record.custom?.catalog !== 'winnebago' || record.custom?.source?.inventoryId !== id
    || record.path !== recordPath(id).replace(/\.json$/, '')) throw new Error('Invalid inventory record.');
  return normalize(record, origin);
}

export async function loadInventory(origin, fetcher = fetch) {
  const ids = [];
  let total;
  do {
    // Each index request depends on the preceding page's offset.
    // eslint-disable-next-line no-await-in-loop
    const sheet = await getJSON(`${CATALOG}index.json?offset=${ids.length}&limit=100`, fetcher);
    if (!Array.isArray(sheet.data) || !Number.isInteger(sheet.total) || sheet.total < 0
      || sheet.total > 10000 || sheet.offset !== ids.length
      || (total !== undefined && total !== sheet.total)) throw new Error('Invalid inventory index.');
    total = sheet.total;
    if (!sheet.data.length && ids.length < total) throw new Error('Incomplete inventory index.');
    sheet.data.forEach((row) => {
      const id = String(row.path).split('/').pop();
      if (!VEHICLE_ID.test(id) || row.path !== `${CATALOG}${id}` || ids.includes(id)) {
        throw new Error('Invalid inventory index entry.');
      }
      ids.push(id);
    });
    if (ids.length > total) throw new Error('Invalid inventory count.');
  } while (ids.length < total);
  const vehicles = [];
  // Keep catalog requests bounded instead of launching every vehicle request at once.
  for (let offset = 0; offset < ids.length; offset += 6) {
    // eslint-disable-next-line no-await-in-loop
    vehicles.push(...await Promise.all(ids.slice(offset, offset + 6)
      .map((id) => loadVehicle(id, origin, fetcher))));
  }
  return vehicles;
}
