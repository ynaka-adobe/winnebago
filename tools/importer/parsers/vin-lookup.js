/* eslint-disable */
/* global WebImporter */

/**
 * vin-lookup parser.
 * Block contract (blocks/vin-lookup/README.md): optional heading row, then key / value rows:
 *   endpoint | https://winnebago.my.site.com
 *   app | c:VehicleRecallLightningOutWrapper
 *   component | c:vinLookupLightningOutComponent
 *   placeholder | input placeholder (optional)
 *   fallback | URL a native form submits to (optional; the block defaults to NHTSA)
 * Source: /owners/recall-vin-lookup, #lightningOutDisplay (instance selector
 * #Block__PageContentRow > div:nth-of-type(6) > div > div > div > div): a Salesforce
 * Lightning Out holder filled by script. The block loads the component itself, so only its
 * config is carried over:
 *  - endpoint / app / component read from the page's inline Lightning Out script
 *    (lightningEndpoint = "...", appName = "...", componentName = "...") or the
 *    lightning.out.js script src; the values used on winnebago.com are the defaults
 *  - heading: the rendered component label ("VIN/Serial Number Look-up")
 *  - placeholder: the rendered input placeholder ("Enter Vehicle Identifier...")
 * The page's second, never-rendered #lightningOutDisplay holder (the source runs the same
 * script twice) is removed so it does not leave an empty paragraph behind.
 */
const DEFAULTS = {
  endpoint: 'https://winnebago.my.site.com',
  app: 'c:VehicleRecallLightningOutWrapper',
  component: 'c:vinLookupLightningOutComponent',
  heading: 'VIN/Serial Number Look-up',
  placeholder: 'Enter Vehicle Identifier...',
};

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function scriptConfig(scope, document) {
  const config = {};
  const scripts = Array.from((scope || document).querySelectorAll('script'));
  scripts.forEach((s) => {
    const src = s.getAttribute('src') || '';
    const m = src.match(/^(https:\/\/[^/]+)\/lightning\/lightning\.out\.js/i);
    if (m && !config.endpoint) config.endpoint = m[1];
    const code = s.textContent || '';
    const pick = (re) => { const r = code.match(re); return r ? r[1] : ''; };
    config.app = config.app || pick(/appName\w*\s*=\s*["']([^"']+)["']/);
    config.component = config.component || pick(/componentName\w*\s*=\s*["']([^"']+)["']/);
    config.endpoint = config.endpoint || pick(/lightningEndpoint\w*\s*=\s*["'](https:[^"']+)["']/);
  });
  return config;
}

function row(key, value, document) {
  if (/^https?:/i.test(value)) {
    const a = document.createElement('a');
    a.href = value;
    a.textContent = value;
    return [key, a];
  }
  return [key, value];
}

export default function parse(element, { document }) {
  const holder = element.matches('#lightningOutDisplay') ? element : (element.querySelector('#lightningOutDisplay') || element);
  const content = holder.parentElement || holder;
  const config = { ...scriptConfig(content, document) };
  if (!config.app || !config.component || !config.endpoint) {
    const pageConfig = scriptConfig(document, document);
    Object.keys(pageConfig).forEach((k) => { if (!config[k] && pageConfig[k]) config[k] = pageConfig[k]; });
  }

  const label = holder.querySelector('c-vin-lookup-lightning-out-component label, lightning-card label, label');
  const heading = cleanText(label) || DEFAULTS.heading;
  const input = holder.querySelector('input[placeholder]');
  const placeholder = (input && input.getAttribute('placeholder').trim()) || DEFAULTS.placeholder;

  const h = document.createElement('h3');
  h.textContent = heading;
  const cells = [
    [h, ''],
    row('endpoint', config.endpoint || DEFAULTS.endpoint, document),
    row('app', config.app || DEFAULTS.app, document),
    row('component', config.component || DEFAULTS.component, document),
    row('placeholder', placeholder, document),
  ];

  // the source runs the Lightning Out script twice: drop the other, empty holder
  Array.from(document.querySelectorAll('[id="lightningOutDisplay"]')).forEach((other) => {
    if (other === holder || other.contains(element) || element.contains(other)) return;
    if (!cleanText(other) && !other.querySelector('img, input, iframe')) other.remove();
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'vin-lookup', cells });
  element.replaceWith(block);
}
