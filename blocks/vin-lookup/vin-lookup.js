/**
 * vin-lookup: VIN / serial number recall look-up.
 * The source page embeds a Salesforce Lightning Out component. Authoring:
 *   optional first row: heading (e.g. "VIN/Serial Number Look-up")
 *   key / value rows:
 *     endpoint    | https://winnebago.my.site.com
 *     app         | c:VehicleRecallLightningOutWrapper
 *     component   | c:vinLookupLightningOutComponent
 *     fallback    | URL a native form submits to (the VIN is sent as ?vin=), optional;
 *                   defaults to the NHTSA recall look-up
 *     placeholder | input placeholder, optional
 * The Lightning component loads when the block scrolls into view; only Salesforce hosts
 * (*.my.site.com, *.force.com, *.salesforce.com) are accepted as the endpoint. When no
 * component is configured or it fails to load, a native VIN form is shown instead.
 */

const KEYS = ['endpoint', 'app', 'component', 'fallback', 'placeholder'];
const SALESFORCE_HOST = /(^|\.)(my\.site\.com|force\.com|salesforce\.com)$/i;
const VIN_PATTERN = '[A-Za-z0-9]{5,17}';
const DEFAULT_FALLBACK = 'https://www.nhtsa.gov/recalls';

let uid = 0;

function readConfig(block) {
  const config = {};
  const heading = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells[0]?.textContent.trim().toLowerCase();
    if (cells.length >= 2 && KEYS.includes(key)) {
      const link = cells[1].querySelector('a[href]');
      config[key] = (link ? link.getAttribute('href') : cells[1].textContent).trim();
    } else {
      heading.push(...cells);
    }
  });
  return { config, heading };
}

function safeEndpoint(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && SALESFORCE_HOST.test(url.hostname) ? url.origin : null;
  } catch (e) {
    return null;
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.$Lightning) resolve();
      else existing.addEventListener('load', resolve, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function buildForm(config) {
  uid += 1;
  const form = document.createElement('form');
  form.className = 'vin-lookup-form';
  form.setAttribute('role', 'search');
  const label = document.createElement('label');
  label.className = 'vin-lookup-label';
  label.htmlFor = `vin-lookup-${uid}`;
  label.textContent = 'Vehicle identifier (VIN or serial number)';
  const input = document.createElement('input');
  input.className = 'vin-lookup-input';
  input.id = label.htmlFor;
  input.name = 'vin';
  input.type = 'text';
  input.required = true;
  input.autocomplete = 'off';
  input.pattern = VIN_PATTERN;
  input.placeholder = config.placeholder || 'Enter Vehicle Identifier...';
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'vin-lookup-submit';
  button.textContent = 'Search';
  form.append(label, input, button);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const vin = input.value.trim();
    if (!vin) return;
    const url = new URL(config.fallback || DEFAULT_FALLBACK, window.location.href);
    url.searchParams.set('vin', vin);
    window.location.assign(url.href);
  });
  return form;
}

// $Lightning.use never calls back when the app request is blocked (e.g. CORS on an
// origin Salesforce does not allow), so give up after this long and show the native form
const MOUNT_TIMEOUT = 10000;

async function mountLightning(container, endpoint, config) {
  await loadScript(`${endpoint}/lightning/lightning.out.js`);
  await new Promise((resolve, reject) => {
    if (!window.$Lightning) {
      reject(new Error('Lightning Out unavailable'));
      return;
    }
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      reject(new Error('Lightning Out timed out'));
    }, MOUNT_TIMEOUT);
    window.$Lightning.use(config.app, () => {
      window.$Lightning.createComponent(config.component, {}, container, (cmp) => {
        clearTimeout(timer);
        // too late: the native form is already showing
        if (timedOut) cmp?.destroy?.();
        else if (cmp) resolve();
        else reject(new Error('component not created'));
      });
    }, endpoint);
  });
}

export default function decorate(block) {
  const { config, heading } = readConfig(block);
  const header = document.createElement('div');
  header.className = 'vin-lookup-header';
  heading.forEach((cell) => header.append(...cell.childNodes));

  const app = document.createElement('div');
  app.className = 'vin-lookup-app';
  uid += 1;
  app.id = `vin-lookup-app-${uid}`;

  block.replaceChildren();
  if (header.textContent.trim()) block.append(header);
  block.append(app);

  const showFallback = () => {
    block.classList.add('vin-lookup-fallback');
    app.replaceChildren(buildForm(config));
  };

  const endpoint = safeEndpoint(config.endpoint || '');
  if (!endpoint || !config.app || !config.component) {
    showFallback();
    return;
  }

  block.classList.add('vin-lookup-loading');
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    mountLightning(app.id, endpoint, config)
      .then(() => block.classList.add('vin-lookup-is-loaded'))
      .catch(showFallback)
      .finally(() => block.classList.remove('vin-lookup-loading'));
  });
  observer.observe(block);
}
