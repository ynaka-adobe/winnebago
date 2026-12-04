/* eslint-disable */
/* global WebImporter */

/**
 * cards-logos parser.
 * Block contract (blocks/cards-logos/README.md, library "Cards"): one row per tile,
 * [logo image (optionally linked) | optional caption]; a linked logo makes the whole
 * tile the link target.
 * Source: #AllFeatures (/about-us/why-winnebago/product-features):
 *   section.grid > div.feature-logo, one per feature:
 *     .logo-wrapper img                       -> logo (alt = feature name; the CMS suffix
 *                                                " - slider" is dropped)
 *     .feature-list__hover-item a "Learn More" -> feature-detail link, put on the logo
 *   The source shows no caption under the logos (the "Learn More" button only appears on
 *   hover), so tiles carry no caption cell text.
 * Empty state (/feature-detail without a selected model): a single feature-logo holding
 * only "There are no key features!" is kept as a plain paragraph, not a block.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function imageUrl(src) {
  const url = absUrl(src);
  return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function logoAlt(img) {
  return (img.getAttribute('alt') || '').replace(/\s+-\s+slider\s*$/i, '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  let tiles = Array.from(element.querySelectorAll('.feature-logo'));
  if (!tiles.length) {
    tiles = Array.from(element.querySelectorAll('img[src]')).map((img) => img.closest('li, [class*="grid__col"]') || img);
  }

  const cells = [];
  const notes = [];
  tiles.forEach((tile) => {
    const src = tile.querySelector('img[src]') || (tile.tagName === 'IMG' ? tile : null);
    if (!src) {
      const t = cleanText(tile);
      if (t) {
        const p = document.createElement('p');
        p.textContent = t;
        notes.push(p);
      }
      return;
    }
    const img = document.createElement('img');
    img.src = imageUrl(src.getAttribute('src'));
    img.alt = logoAlt(src);
    const link = tile.querySelector('.feature-list__hover-item a[href], a[href]');
    const href = link ? link.getAttribute('href') : '';
    let logo = img;
    if (href && !/^(#|javascript:)/i.test(href)) {
      logo = document.createElement('a');
      logo.href = absUrl(href);
      logo.append(img);
    }
    cells.push([logo, '']);
  });

  if (!cells.length) {
    // no logos: keep the empty-state message as default content
    if (notes.length) element.replaceWith(...notes);
    else element.remove();
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-logos', cells });
  element.replaceWith(block);
}
