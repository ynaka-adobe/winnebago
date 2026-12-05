/* eslint-disable */
/* global WebImporter */

/**
 * model-filters parser.
 * Block contract (blocks/model-filters/README.md): one row per chip:
 * optional icon | label (a link makes it a plain link chip) | optional value.
 * Source: #Block__ShoppingTools shopping-tool strip (.shopping-tool-wrapper:
 * icon inside a.tool-link, button label). The importer may drop the empty
 * icon link, so the chip link falls back to known shopping-tool paths.
 * Items with a related-products <select> add one link chip per option.
 *
 * Facet options (Find-My-RV filter panel, #filter-container markup) use group rows
 * [label | values] instead of chips and are named 'model-filters (<option>)':
 *   sidebar                   whole .fmr__filters / #filter-container panel:
 *                             title row, reset row, one row per checkbox group,
 *                             Min Price | n + Max Price | n range rows
 *   collapsible-checkbox-list one .filter-dropdown with checkbox labels
 *   price-range-inputs        one .filters__slider-text-inputs-row (min/max inputs)
 * A bare .filters__sleeps-container / .filters__fuel-type-container (catalog
 * variant null) becomes plain chips. "Any" options are dropped: no selection
 * means any in the block, and an "any" value would match no listing card.
 * Shopping-tool strips are detected first, so their chip output is unchanged.
 */
const ORIGIN = 'https://www.winnebago.com';
const LABEL_TARGETS = [
  { test: /compare/i, href: '/shopping-tools/compare-floorplans' },
  { test: /dealer/i, href: '/shopping-tools/locate-a-dealer' },
  { test: /inventory/i, href: '/inventory' },
  { test: /brochure/i, href: '/brochure-request' },
];

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function imageUrl(src) {
  const url = absUrl(src);
  return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function linkEl(href, text, document) {
  const a = document.createElement('a');
  a.href = absUrl(href);
  a.textContent = text;
  return a;
}

/* ---------- facet options (Find-My-RV filter panel) ---------- */

const OPTION_LABELS = '.filters__checkbox-container label, .filters__sleeps-label, .filters__fuel-type-label';

function optionValues(root) {
  return Array.from(root.querySelectorAll(OPTION_LABELS))
    .map(cleanText)
    .filter((t) => t && !/^any$/i.test(t));
}

function valueList(values, document) {
  const ul = document.createElement('ul');
  values.forEach((v) => {
    const li = document.createElement('li');
    li.textContent = v;
    ul.append(li);
  });
  return ul;
}

// one .filters__slider-text-inputs-row -> [[Min Price, 0], [Max Price, 480270]]
function rangeRows(row) {
  const slider = row.closest('.slider-container');
  return Array.from(row.querySelectorAll('.filters__slider-text-input-label')).map((field) => {
    const input = field.querySelector('input');
    if (!input) return null;
    const isMax = /max/i.test(input.className + (input.getAttribute('name') || ''));
    let label = cleanText(field.querySelector('.u-sr-only')) || cleanText(field.querySelector('label'));
    if (!label) label = isMax ? 'Max' : 'Min';
    const unit = cleanText(field.querySelector('[class*="label-decorator"]'));
    if (unit && unit !== '$') label = `${label} (${unit})`;
    let value = (input.getAttribute('value') || '').trim();
    if (!value && slider) value = (slider.getAttribute(isMax ? 'max' : 'min') || '').trim();
    if (!value) value = (input.getAttribute(isMax ? 'max' : 'min') || '').trim();
    if (!value) value = isMax ? '' : '0';
    return value ? [label, value] : null;
  }).filter(Boolean);
}

function isPriceRange(row) {
  return !!row.querySelector('input[name*="Price" i], input[id*="Price" i]');
}

// one .filter-dropdown -> rows; sort dropdowns belong to listing-toolbar
function dropdownRows(dropdown, { onlyPriceRanges }) {
  const label = (dropdown.getAttribute('filter-label') || '').trim()
    || cleanText(dropdown.querySelector('.filters__filter-dropdown-button'));
  if (dropdown.querySelector('input.filters__sort') || /^sort/i.test(label)) return [];
  const rangeRow = dropdown.querySelector('.filters__slider-text-inputs-row');
  if (rangeRow) {
    if (onlyPriceRanges && !isPriceRange(rangeRow)) return [];
    return rangeRows(rangeRow);
  }
  const values = optionValues(dropdown);
  return values.length && label ? [[label, values]] : [];
}

function parseFacets(element, document) {
  const toCells = (rows) => rows.map(([label, value]) => [
    label,
    Array.isArray(value) ? valueList(value, document) : value,
  ]);

  // sidebar: the whole filter panel
  const panel = element.matches('.fmr__filters, #filter-container, .filter__filters-container')
    ? element
    : element.querySelector('#filter-container, .filter__filters-container');
  const dropdowns = Array.from(element.querySelectorAll('.filter-dropdown'));
  if (panel || dropdowns.length > 1) {
    const cells = [];
    const scope = panel || element;
    const title = scope.querySelector('.filter__header, .filter__your-filters h1, .filter__your-filters h2, .filter__your-filters h3');
    if (title && cleanText(title)) {
      const h = document.createElement('h3');
      h.textContent = cleanText(title);
      cells.push([h, '']);
    }
    const reset = scope.querySelector('.clear-filters');
    if (reset && cleanText(reset)) cells.push([cleanText(reset), '']);
    // only the price range: the block reads every numeric pair as min/max price
    const rows = [];
    dropdowns.forEach((d) => rows.push(...dropdownRows(d, { onlyPriceRanges: true })));
    cells.push(...toCells(rows));
    return cells.length ? { name: 'model-filters (sidebar)', cells } : null;
  }

  // collapsible-checkbox-list: one dropdown group
  const dropdown = element.matches('.filter-dropdown') ? element : dropdowns[0];
  if (dropdown && !dropdown.querySelector('.filters__slider-text-inputs-row')) {
    const rows = dropdownRows(dropdown, { onlyPriceRanges: false });
    if (rows.length) return { name: 'model-filters (collapsible-checkbox-list)', cells: toCells(rows) };
  }

  // price-range-inputs: one min/max input row
  const rangeRow = element.matches('.filters__slider-text-inputs-row')
    ? element
    : element.querySelector('.filters__slider-text-inputs-row');
  if (rangeRow) {
    const rows = rangeRows(rangeRow);
    if (rows.length) return { name: 'model-filters (price-range-inputs)', cells: toCells(rows) };
  }

  // bare sleeps / baths / fuel-type option strip -> plain chips (default variant)
  if (element.querySelector(OPTION_LABELS) || element.matches('.filters__sleeps-container, .filters__fuel-type-container')) {
    const values = optionValues(element);
    if (values.length) return { name: 'model-filters', cells: values.map((v) => ['', v]) };
  }
  return null;
}

export default function parse(element, { document }) {
  const cells = [];

  let items = Array.from(element.querySelectorAll('.shopping-tool-wrapper'));
  if (!items.length) items = Array.from(element.querySelectorAll('.shopping-tool-link'));
  if (!items.length) items = Array.from(element.querySelectorAll('[class*="grid__col-sm-4"]'));

  if (!items.length) {
    const facet = parseFacets(element, document);
    if (facet) {
      const facetBlock = WebImporter.Blocks.createBlock(document, { name: facet.name, cells: facet.cells });
      element.replaceWith(facetBlock);
      return;
    }
  }

  items.forEach((item) => {
    const srcImg = item.querySelector('img[src]');
    let icon = '';
    if (srcImg) {
      icon = document.createElement('img');
      icon.src = imageUrl(srcImg.getAttribute('src'));
      icon.alt = (srcImg.getAttribute('alt') || '').trim();
    }
    const labelNode = item.querySelector('button, .btn') || Array.from(item.querySelectorAll('a[href]')).find((a) => cleanText(a));
    const label = cleanText(labelNode);
    if (!label && !icon) return;

    const options = Array.from(item.querySelectorAll('select option')).filter((o) => cleanText(o));
    const srcLink = item.querySelector('a.tool-link[href], a[href]');
    let href = srcLink ? srcLink.getAttribute('href') : '';
    if (!href && !options.length) {
      const t = LABEL_TARGETS.find((x) => x.test.test(label));
      href = t ? t.href : '';
    }

    cells.push([icon, href ? linkEl(href, label, document) : label]);

    options.forEach((o) => {
      const target = o.getAttribute('data-detail-page') || o.getAttribute('data-brochure-archive-page-id') || '';
      cells.push(['', target ? linkEl(target, cleanText(o), document) : cleanText(o)]);
    });
  });

  if (!cells.length) cells.push(['', '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'model-filters', cells });
  element.replaceWith(block);
}
