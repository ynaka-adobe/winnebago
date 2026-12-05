/* eslint-disable */
/* global WebImporter */

/**
 * brochure-archive parser.
 * Block contract (blocks/brochure-archive/README.md, brochure-archive.js): one column.
 *  - row 1 (optional, no link): picker label / placeholder
 *  - one row per option: a link (text = option label, href = target)
 * Source: product shopping-tools tile "Previous Models"
 * (#Block__ShoppingTools .related-products-select-wrapper, hidden until the tile button
 * is clicked) holding select#relatedProductsSelect:
 *  - option[value=PRODxxx] "2023 Travato" -> the same product tab for that ProductID
 *    (e.g. /models/product/shopping-tools?ProductID=PRODxxx)
 *  - option[value=BrochureArchive][data-brochure-archive-page-id] -> that page URL
 *  - plain <a href> entries (if any) are kept as they are
 * No label row: the select has no label of its own, so the block's default placeholder
 * ("Brochure Archive") applies. The tile's icon and "Previous Models" button sit outside
 * the instance and stay default content.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.trim(), ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

// product tab the related ProductID links open: the current tab when the page is one
function productTabPath(params) {
  try {
    const u = new URL(params && params.originalURL);
    if (/^\/models\/product\/[^/]+\/?$/i.test(u.pathname)) return u.pathname.replace(/\/$/, '');
  } catch (e) { /* default below */ }
  return '/models/product/shopping-tools';
}

function optionHref(opt, params) {
  const page = opt.getAttribute('data-brochure-archive-page-id');
  if (page) return absUrl(page);
  const value = (opt.getAttribute('value') || '').trim();
  if (!value) return '';
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('/')) return absUrl(value);
  if (/^PROD\d+$/i.test(value) || /^\d+$/.test(value)) {
    return `${ORIGIN}${productTabPath(params)}?ProductID=${encodeURIComponent(value)}`;
  }
  return '';
}

function link(href, text, document) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
}

export default function parse(element, { document, params }) {
  const cells = [];

  const seen = new Set();
  const push = (href, text) => {
    if (!href || !text || seen.has(href)) return;
    seen.add(href);
    cells.push([link(href, text, document)]);
  };
  element.querySelectorAll('option, a[href]').forEach((node) => {
    if (node.tagName === 'A') push(absUrl(node.getAttribute('href')), cleanText(node));
    else push(optionHref(node, params), cleanText(node));
  });

  // keep a valid (empty, disabled picker) block when the select has no options
  if (!cells.length) cells.push(['']);
  const block = WebImporter.Blocks.createBlock(document, { name: 'brochure-archive', cells });
  element.replaceWith(block);
}
