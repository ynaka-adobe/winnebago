const SOURCE_ORIGINS = new Set([
  'https://www.winnebago.com', 'https://winnebago.com',
  'http://www.winnebago.com', 'http://winnebago.com',
]);
const PARAMETERS = new Map([
  ['userlocation', 'UserLocation'], ['modelname', 'model'], ['model', 'model'],
  ['radius', 'radius'], ['dealerid', 'dealerId'], ['dealer', 'dealer'],
  ['inventoryid', 'vehicle'], ['vehicle', 'vehicle'], ['vehicleclass', 'vehicleClass'],
  ...['floorplan', 'year', 'state', 'currency', 'price', 'sort', 'page'].map((key) => [key, key]),
]);

export function localInventoryURL(value, base) {
  if (typeof value !== 'string' || value.startsWith('#') || !URL.canParse(value, base)) return value;
  const url = new URL(value, base);
  const legacyDetail = /^\/default\.aspx$/i.test(url.pathname)
    && url.searchParams.get('ID') === '22320' && url.searchParams.has('inventoryId');
  if ((!SOURCE_ORIGINS.has(url.origin) && url.origin !== new URL(base).origin)
    || !['https:', 'http:'].includes(url.protocol) || url.username || url.password
    || (!/^\/inventory(?:\/detail)?\/?$/i.test(url.pathname) && !legacyDetail)) return value;

  const params = new URLSearchParams(url.search);
  url.searchParams.forEach((entry, key) => {
    const name = PARAMETERS.get(key.toLowerCase());
    if (name && name !== key) {
      if (!params.has(name)) params.set(name, entry);
      params.delete(key);
    }
  });
  return `/inventory${params.size ? `?${params}` : ''}${url.hash}`;
}

export function normalizeInventoryLinks(root) {
  root.querySelectorAll('a[href]:not([data-inventory-inquiry])').forEach((anchor) => {
    const href = anchor.getAttribute('href');
    const local = localInventoryURL(href, window.location.href);
    if (local !== href) anchor.setAttribute('href', local);
  });
}
