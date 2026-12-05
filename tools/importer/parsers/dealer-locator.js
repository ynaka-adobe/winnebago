/* eslint-disable */
/* global WebImporter */

/**
 * dealer-locator parser.
 * Block contract (blocks/dealer-locator/dealer-locator.js, README.md):
 *   - content rows: first heading = panel title; other links / text render below the form
 *   - key/value config rows: Feed URL | Radius | Default Radius | Vehicle Types | Services | Map URL
 * Source (winnebago.com locate-a-dealer / service / rent-a-winnebago):
 *   #Block__LocateADealerContainer
 *     #Block__LocateADealerFormCard  .locate-a-dealer-form-title, form[name=LocateADealerForm]
 *       (data-dealers-feed, hidden Group, select[name=maxDistance], radios[name=vehicleType],
 *        "Dealer Services" checkboxes), international form links
 *     #Block__LocateADealerFormContainer > .u-ta-center  ("Not finding what you need?" + link)
 *     #Block__LocateADealerResults   (script-rendered results: not emitted)
 *     #Block__LocateADealerMapContainer #MapCanvas (live Google map: not emitted)
 * The template maps this block to "#MapCanvas > div > div.gm-style", so the parser resolves the
 * surrounding locator container and replaces it as a whole.
 *
 * Page-specific preselection: the service page activates "Service Locations" and the rental page
 * activates "Available Rentals" (site script marks the checkbox data-loaded / checked). The block
 * has no "default service" key, so the preselection is carried as fixed query parameters on the
 * Feed URL (the block keeps the feed URL's own params and appends the form's).
 * Radius values 0 / blank ("Unlimited") are never emitted. The location label / placeholder
 * ("Your Location *", "Enter City, State or ZIP") match the block's built-in field and have no
 * config key, so they are not emitted.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function linkEl(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text || href;
  return a;
}

function para(document, ...children) {
  const p = document.createElement('p');
  p.append(...children);
  return p;
}

function labelFor(scope, input) {
  if (!input) return '';
  if (input.id) {
    const lbl = scope.querySelector(`label[for="${input.id}"]`);
    if (lbl) return cleanText(lbl);
  }
  return cleanText(input.closest('label')) || (input.getAttribute('value') || '').trim();
}

function isPreselected(input) {
  return input.hasAttribute('checked') || input.getAttribute('data-loaded') === 'true';
}

export default function parse(element, { document }) {
  const doc = element.ownerDocument || document;
  const container = element.closest('#Block__LocateADealerContainer')
    || doc.querySelector('#Block__LocateADealerContainer');
  const root = container || element;
  // without the locator container (e.g. a bare map fragment) nothing authorable is left:
  // emit an empty block so the block's defaults apply; never scrape the Google map chrome
  const card = container
    ? (container.querySelector('#Block__LocateADealerFormCard') || container)
    : doc.createElement('div');
  const form = card.querySelector('form[name="LocateADealerForm"]')
    || card.querySelector('form[data-dealers-feed]');

  const cells = [];

  // 1. panel title
  const titleText = cleanText(card.querySelector('.locate-a-dealer-form-title'));
  if (titleText) {
    const h2 = document.createElement('h2');
    h2.textContent = titleText;
    cells.push([h2]);
  }

  if (form) {
    // Services checkboxes (also used for preselection)
    const serviceGroup = Array.from(form.querySelectorAll('.form__field-group'))
      .find((g) => /dealer services/i.test(cleanText(g.querySelector('h2, legend, .form_field--label'))));
    const serviceInputs = serviceGroup
      ? Array.from(serviceGroup.querySelectorAll('input[type="checkbox"]'))
      : Array.from(form.querySelectorAll('#ServiceLocations, #AvailableRentals'));

    // 2. Feed URL (+ hidden Group and page preselection)
    const feedAttr = form.getAttribute('data-dealers-feed');
    if (feedAttr) {
      let feed = absUrl(feedAttr);
      try {
        const url = new URL(feed);
        let group = (form.querySelector('input[type="hidden"][name="Group"]') || { getAttribute: () => '' })
          .getAttribute('value') || form.getAttribute('data-dealers-group-id') || '';
        serviceInputs.filter(isPreselected).forEach((inp) => {
          if (inp.id === 'AvailableRentals' || inp.hasAttribute('data-show-rental-only')) {
            url.searchParams.set(inp.getAttribute('name') || 'rental', 'true');
            group = form.getAttribute('data-rental-group-id') || group;
          } else {
            url.searchParams.set(inp.getAttribute('name') || 'Service', inp.getAttribute('value') || 'true');
          }
        });
        if (group) {
          url.searchParams.set('Group', group);
          url.searchParams.set('groupId', group);
        }
        feed = url.href;
      } catch (e) { /* keep plain feed */ }
      cells.push(['Feed URL', linkEl(document, feed)]);
    }

    // 3. Radius options (non-zero only) + default
    const radiusSelect = form.querySelector('select[name="maxDistance"]');
    const radii = radiusSelect
      ? Array.from(radiusSelect.querySelectorAll('option'))
        .map((o) => Number.parseInt(o.getAttribute('value'), 10))
        .filter((r) => Number.isFinite(r) && r > 0)
      : [];
    if (radii.length) {
      cells.push(['Radius', [...new Set(radii)].join(', ')]);
      const selected = radiusSelect.querySelector('option[selected]');
      let def = Number.parseInt(selected ? selected.getAttribute('value') : '', 10);
      if (!(def > 0)) def = Number.parseInt(form.getAttribute('data-miles-default-option'), 10);
      if (def > 0 && radii.includes(def)) cells.push(['Default Radius', String(def)]);
    }

    // 4. Vehicle types (radio filter)
    const vehicles = Array.from(form.querySelectorAll('input[type="radio"][name="vehicleType"]'))
      .map((r) => labelFor(form, r))
      .filter(Boolean);
    if (vehicles.length) cells.push(['Vehicle Types', [...new Set(vehicles)].join(', ')]);

    // 5. Services (checkbox filters)
    const services = serviceInputs.map((c) => labelFor(form, c)).filter(Boolean);
    if (services.length) cells.push(['Services', [...new Set(services)].join(', ')]);
  }

  // 6. links below the form (dealer directory, international, "Not finding what you need?")
  Array.from(card.querySelectorAll('a[href]'))
    .filter((a) => !a.closest('form[name="LocateADealerForm"]') && cleanText(a))
    .forEach((a) => {
      const href = a.getAttribute('href') || '';
      const text = cleanText(a);
      if (!href || href === '#' || href.startsWith('javascript')) {
        // script-driven link (e.g. "Outside the US & Canada?"): keep the text only
        cells.push([para(document, text)]);
      } else {
        cells.push([para(document, linkEl(document, absUrl(href), text))]);
      }
    });

  const formContainer = container && container.querySelector('#Block__LocateADealerFormContainer');
  Array.from(formContainer ? formContainer.children : [])
    .filter((c) => c !== card && !c.contains(card) && c.id !== 'Block__LocateADealerResults')
    .forEach((c) => {
      const text = Array.from(c.children).filter((n) => n.tagName !== 'A').map(cleanText).filter(Boolean);
      text.forEach((t) => cells.push([para(document, t)]));
      Array.from(c.querySelectorAll('a[href]')).filter((a) => cleanText(a)).forEach((a) => {
        cells.push([para(document, linkEl(document, absUrl(a.getAttribute('href')), cleanText(a)))]);
      });
    });

  const block = WebImporter.Blocks.createBlock(document, { name: 'dealer-locator', cells });
  element.replaceWith(block);
  // the mapped element is the live map inside the locator container: drop the rest of the
  // container (form, script templates, results, map chrome) so only the block remains
  if (root !== element && root.contains(block)) root.replaceWith(block);
}
