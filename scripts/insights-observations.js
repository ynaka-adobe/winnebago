const ROOTS = ['models', 'shopping-tools', 'inventory', 'owners', 'lifestyle', 'discover', 'news',
  'privacy-policy', 'sitemap', 'accessibility', 'contact-us', 'terms-of-use', 'signature-sales-event'];
const SCROLL_INPUTS = ['pointerdown', 'keydown', 'wheel', 'touchmove'];

export const JOURNEY_LABELS = ['Shop Local Inventory', 'View Details', 'Contact Dealer',
  'Request Dealer Quote', 'Learn More', 'Discover', 'Owners', 'Privacy Policy',
  'GoLife Community', 'Check Availability', 'Winnebago logo', 'Site link'];
export const OMITTED_DESTINATIONS = ['Destination omitted', 'External website',
  'Email link (address omitted)', 'Phone link (number omitted)'];

export function safePath(pathname) {
  const parts = pathname.split('/').filter(Boolean);
  if (!parts.length) return '/';
  if (!ROOTS.includes(parts[0])) return '/[path omitted]';
  return parts.length === 1 ? `/${parts[0]}` : `/${parts[0]}/[path omitted]`;
}

export function describeLink(link) {
  let destination = 'Destination omitted';
  try {
    const url = new URL(link.href, window.location.href);
    if (['https:', 'http:'].includes(url.protocol)) {
      destination = url.origin === window.location.origin ? safePath(url.pathname) : 'External website';
    } else if (url.protocol === 'mailto:') destination = 'Email link (address omitted)';
    else if (url.protocol === 'tel:') destination = 'Phone link (number omitted)';
  } catch { /* Malformed destinations are not retained. */ }
  const block = link.closest('[data-block-name]')?.dataset.blockName;
  const name = /^[a-z][a-z-]{0,47}$/.test(block || '') ? block : 'navigation';
  return { label: `${name} link`, destination };
}

export default function createObservations(onChange, onLink) {
  let active = false;
  let intersection;
  let mutation;
  let frame;
  let sequence = 0;
  let identities = new WeakMap();
  let registered = new Set();
  let visible = new WeakSet();
  let components = new Map();
  let links = new Map();
  let records = [];
  let clicks = 0;
  let maximum = 0;
  let scrollEnabled = false;
  const visibilityAvailable = typeof IntersectionObserver === 'function';
  function record(type, detail) {
    if (!active) return;
    records.push({ type, ...detail, time: Date.now() });
    records = records.slice(-40);
    onChange();
  }
  function scroll() {
    frame = undefined;
    if (!active || !scrollEnabled) return;
    const distance = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const value = distance
      ? Math.round(Math.min(1, Math.max(0, window.scrollY / distance)) * 100) : 0;
    if (Math.floor(value / 25) > Math.floor(maximum / 25)) record('scroll', { percent: Math.floor(value / 25) * 25 });
    maximum = Math.max(maximum, value);
    onChange();
  }
  function scheduleScroll() {
    if (active && !frame) frame = requestAnimationFrame(scroll);
  }
  function enableScroll(event) {
    if (!event.isTrusted) return;
    const ui = event.target instanceof Element
      ? event.target.closest('[data-insights-ui], .site-preferences, aem-sidekick') : null;
    const scrollFromReopen = ui?.classList.contains('insights-reopen')
      && (['wheel', 'touchmove'].includes(event.type)
        || (event.type === 'keydown'
          && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)));
    if (ui && !ui.hidden && ui.getClientRects().length && !scrollFromReopen) return;
    scrollEnabled = true;
    scheduleScroll();
  }
  function register(block) {
    if (!intersection || registered.has(block) || registered.size >= 200
      || !block.matches('.block[data-block-status="loaded"]')
      || !/^[a-z][a-z-]{0,47}$/.test(block.dataset.blockName || '')) return;
    sequence += 1;
    identities.set(block, { number: sequence, name: block.dataset.blockName });
    registered.add(block);
    intersection.observe(block);
  }
  function discover() {
    [...registered].filter((block) => !block.isConnected).forEach((block) => {
      intersection?.unobserve(block);
      registered.delete(block);
    });
    document.querySelectorAll('main .block[data-block-name]').forEach(register);
  }
  function click(event) {
    if (!active) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest('[data-insights-ui], .site-preferences, aem-sidekick, form')) return;
    const link = target.closest('a[href]');
    if (!link || !link.closest('main, header, footer')) return;
    const description = describeLink(link);
    if (event.isTrusted && link.getAttribute('role') !== 'button') {
      const text = (link.textContent.trim() || link.getAttribute('aria-label')
        || link.querySelector('img')?.alt || '').replace(/\s+/g, ' ').toLowerCase();
      const label = JOURNEY_LABELS.find((value) => value.toLowerCase() === text) || 'Site link';
      onLink?.({
        source: safePath(window.location.pathname),
        label,
        destination: description.destination,
        time: Date.now(),
      });
    }
    const key = JSON.stringify(description);
    const count = (links.get(key)?.count || 0) + 1;
    links.delete(key);
    links.set(key, { ...description, count });
    if (links.size > 30) links.delete(links.keys().next().value);
    clicks += 1;
    record('link', description);
  }
  return {
    start() {
      if (active) return;
      active = true;
      if (visibilityAvailable) {
        intersection = new IntersectionObserver((entries) => {
          if (!active) return;
          entries.forEach((entry) => {
            if (!entry.isIntersecting || entry.intersectionRatio < 0.1) {
              visible.delete(entry.target);
              return;
            }
            if (visible.has(entry.target)) return;
            visible.add(entry.target);
            const identity = identities.get(entry.target);
            if (!identity) return;
            const sightings = (components.get(identity.number)?.sightings || 0) + 1;
            components.set(identity.number, { ...identity, sightings });
            if (components.size > 60) components.delete(components.keys().next().value);
            record('component', { name: identity.name, sightings });
          });
        }, { threshold: [0, 0.1] });
      }
      const main = document.querySelector('main');
      mutation = new MutationObserver(discover);
      if (main) {
        mutation.observe(main, {
          childList: true, subtree: true, attributes: true, attributeFilter: ['data-block-status', 'data-block-name'],
        });
      }
      discover();
      document.addEventListener('click', click, true);
      window.addEventListener('scroll', scheduleScroll, { passive: true });
      window.addEventListener('resize', scheduleScroll);
      SCROLL_INPUTS.forEach((type) => window.addEventListener(type, enableScroll, {
        capture: true, passive: true,
      }));
      scheduleScroll();
      onChange();
    },
    resetScroll() {
      if (frame) cancelAnimationFrame(frame);
      frame = undefined;
      maximum = 0;
      scrollEnabled = false;
      records = records.filter((entry) => entry.type !== 'scroll');
      onChange();
    },
    stop() {
      active = false;
      intersection?.disconnect();
      mutation?.disconnect();
      document.removeEventListener('click', click, true);
      window.removeEventListener('scroll', scheduleScroll);
      window.removeEventListener('resize', scheduleScroll);
      SCROLL_INPUTS.forEach((type) => window.removeEventListener(type, enableScroll, true));
      if (frame) cancelAnimationFrame(frame);
      frame = undefined;
      sequence = 0;
      identities = new WeakMap();
      registered = new Set();
      visible = new WeakSet();
      components = new Map();
      links = new Map();
      records = [];
      clicks = 0;
      maximum = 0;
      scrollEnabled = false;
      onChange();
    },
    snapshot() {
      return {
        active,
        visibilityAvailable,
        components: [...components.values()],
        links: [...links.values()],
        records: [...records],
        clicks,
        maximum,
      };
    },
  };
}
