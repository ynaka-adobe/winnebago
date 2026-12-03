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

export default function parse(element, { document }) {
  const cells = [];

  let items = Array.from(element.querySelectorAll('.shopping-tool-wrapper'));
  if (!items.length) items = Array.from(element.querySelectorAll('.shopping-tool-link'));
  if (!items.length) items = Array.from(element.querySelectorAll('[class*="grid__col-sm-4"]'));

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
