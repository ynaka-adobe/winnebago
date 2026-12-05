/* eslint-disable */
/* global WebImporter */

/**
 * listing-toolbar parser.
 * Block contract (blocks/listing-toolbar/README.md, listing-toolbar.js): key/value rows
 *   Compare | link to the compare page
 *   Views   | list of view names (bold = active; links navigate, plain text switches in-page)
 *   Sort    | list of sort options
 * Source: Find-My-RV header bar (.filters__header-button-container):
 *   .fmr-compare-floorplans-button (no href; hidden until floorplans are picked),
 *   .filters__model-count-wrapper--desktop > .filters__toggle-button tabs,
 *   .filters__sort-desktop-dropdown .dropdown__item options.
 * The source Floorplans tab loads floorplan results by AJAX; that grid is not in the
 * page, so an inactive Floorplans tab links to the compare-floorplans results page.
 * Mobile duplicates (results count, Filter trigger, mobile tabs) are UI chrome and skipped.
 */
const ORIGIN = 'https://www.winnebago.com';
const COMPARE_HREF = `${ORIGIN}/shopping-tools/compare-floorplans`;
const VIEW_TARGETS = [
  { test: /floorplan/i, href: COMPARE_HREF },
  { test: /model/i, href: `${ORIGIN}/models` },
];

function text(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function link(href, label, document) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  return a;
}

function list(items, document) {
  const ul = document.createElement('ul');
  items.forEach((item) => {
    const li = document.createElement('li');
    li.append(item);
    ul.append(li);
  });
  return ul;
}

export default function parse(element, { document }) {
  const root = element.matches('.filters__header-button-container')
    ? element
    : (element.querySelector('.filters__header-button-container') || element);

  const cells = [];

  // Compare
  const compare = root.querySelector('.fmr-compare-floorplans-button, a[href*="compare"]');
  if (compare) {
    const href = compare.getAttribute('href') ? new URL(compare.getAttribute('href'), ORIGIN).href : COMPARE_HREF;
    cells.push(['Compare', link(href, text(compare) || 'Compare', document)]);
  }

  // Views (desktop tabs; fall back to any toggle buttons)
  let tabs = Array.from(root.querySelectorAll('.filters__model-count-wrapper--desktop .filters__toggle-button'));
  if (!tabs.length) tabs = Array.from(root.querySelectorAll('.filters__toggle-button'));
  const views = tabs.map((tab) => {
    const label = text(tab);
    if (!label) return null;
    if (tab.classList.contains('active')) {
      const strong = document.createElement('strong');
      strong.textContent = label;
      return strong;
    }
    const href = tab.getAttribute('href');
    const target = href ? new URL(href, ORIGIN).href : (VIEW_TARGETS.find((t) => t.test.test(label)) || {}).href;
    return target ? link(target, label, document) : label;
  }).filter(Boolean);
  if (views.length) cells.push(['Views', list(views, document)]);

  // Sort
  const sorts = Array.from(root.querySelectorAll('.dropdown__content .dropdown__item'))
    .map(text).filter(Boolean);
  if (sorts.length) cells.push(['Sort', list(sorts, document)]);

  if (!cells.length) cells.push(['', '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'listing-toolbar', cells });
  element.replaceWith(block);
}
