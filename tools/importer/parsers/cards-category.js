/* eslint-disable */
/* global WebImporter */

/**
 * cards-category parser.
 * Block contract (blocks/cards-category/cards-category.js): one row per card,
 * [image | body (heading, text, CTA link)]. Wrappers holding several cards
 * yield one row per card; a matched single card yields a one-row block.
 * Variants: 'alt' (dark photo tiles with white buttons, e.g. Winnebago Connect
 * promo spots); 'tall' (owners service promos: .homepage__fifty-fifty row of
 * two .paragraph-enhanced tiles); plain for product-detail
 * paragraphDesignLayout2 tiles (never inside .homepage__fifty-fifty, so
 * product-detail / content-page output is unchanged).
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

function imageUrl(src) {
  const url = absUrl(src);
  return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function isCard(el) {
  return el && el.nodeType === 1
    && el.classList.contains('paragraph-container')
    && /\bgrid__col-(lg|md|sm|xs)-\d+/.test(el.className);
}

function buildCard(card, document) {
  const srcImg = card.querySelector('.background-image img, img');
  let imageCell = '';
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.src = imageUrl(srcImg.getAttribute('src'));
    img.alt = (srcImg.getAttribute('alt') || '').replace(/^\s*-\s*/, '').trim();
    imageCell = img;
  }

  const body = [];
  const textRoot = card.querySelector('.grid__cell') || card;
  const heading = textRoot.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && cleanText(heading)) {
    const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : 'h3';
    const h = document.createElement(level);
    // a title split over sibling headings of the same level
    // ("Have questions about" / "the Factory Service Center?") is one heading
    const parts = [cleanText(heading)];
    let next = heading.nextElementSibling;
    while (next && next.tagName === heading.tagName) {
      if (cleanText(next)) parts.push(cleanText(next));
      next = next.nextElementSibling;
    }
    h.textContent = parts.join(' ');
    body.push(h);
  }
  Array.from(textRoot.querySelectorAll('p, ul, ol'))
    .filter((el) => !el.closest('.paragraph-container__button') && !el.parentElement.closest('ul, ol'))
    .forEach((el) => {
      if (!cleanText(el)) return;
      if (el.tagName === 'P') {
        const p = document.createElement('p');
        p.innerHTML = el.innerHTML;
        p.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));
        p.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
        body.push(p);
      } else {
        body.push(el.cloneNode(true));
      }
    });

  let cta = card.querySelector('.paragraph-container__button a[href]');
  if (!cta) {
    cta = Array.from(card.querySelectorAll('a[href]')).find((a) => cleanText(a));
  }
  if (cta && cleanText(cta)) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = absUrl(cta.getAttribute('href'));
    a.textContent = cleanText(cta);
    p.append(a);
    body.push(p);
  } else if (!cta) {
    // the importer drops empty overlay links; rebuild the CTA from the image link if present
    const overlay = card.querySelector('a[href]');
    if (overlay && heading) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = absUrl(overlay.getAttribute('href'));
      a.textContent = cleanText(heading);
      p.append(a);
      body.push(p);
    }
  }

  if (!imageCell && !body.length) return null;
  return [imageCell, body.length ? body : ''];
}

// image mosaic (section.image-grid-2023: WinnebagoLife feature tile + Service / Outdoor
// Adventures / Gear / GoLife Community tiles). The catalog claims each tile but the first, so
// the first claimed tile builds one 'mosaic' block from every tile of the grid (feature tile
// included); the other claimed tiles go with the grid. Rows keep the cards convention:
// [image | heading, description, CTA].
function parseMosaic(element, document) {
  const grid = element.closest('section.image-grid-2023 .grid')
    || element.querySelector('section.image-grid-2023 .grid');
  if (!grid) return false;
  const tiles = Array.from(grid.children).filter((el) => isCard(el));
  if (tiles.length < 2) return false;
  const cells = tiles.map((tile) => buildCard(tile, document)).filter(Boolean);
  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-category (mosaic)', cells });
  // the outer wrapper when the whole section was claimed, else the grid holding the tiles
  const target = element.contains(grid) ? element : grid;
  target.replaceWith(block);
  return true;
}

export default function parse(element, { document }) {
  if (element.closest('section.image-grid-2023') || element.querySelector('section.image-grid-2023')) {
    if (parseMosaic(element, document)) return;
  }
  let cards = [];
  if (isCard(element)) {
    // product-detail tiles: each matched element is one card (one block per match;
    // the validator scores each instance against its own source element)
    cards.push(element);
  } else {
    cards = Array.from(element.querySelectorAll('div.paragraph-container'))
      .filter((el) => isCard(el) && !el.parentElement.closest('div.paragraph-container[class*="grid__col-"]'));
    // model-finder class chooser (div.fmr__grid-container): one card row (image | title + CTA)
    // per .fmr__grid-col tile
    if (!cards.length) cards = Array.from(element.querySelectorAll(':scope > .fmr__grid-col'));
    if (!cards.length) cards = [element];
  }

  const cells = cards
    .map((card) => buildCard(card, document)).filter(Boolean);
  if (!cells.length) cells.push(['', '']);

  // tall: owners service promos - section.homepage__fifty-fifty holding
  // half-width .paragraph-enhanced tiles (colorized + darkened photo, white
  // CTA). Checked before alt, which shares .btn--white/.image-filter--darken.
  const isTall = !!(element.closest('.homepage__fifty-fifty')
    || element.querySelector('.homepage__fifty-fifty')
    || (element.matches('.paragraph-enhanced') && element.querySelector('.image-filter--colorize'))
    || element.querySelector('.paragraph-enhanced .image-filter--colorize'));
  const isAlt = !isTall && (!!element.querySelector('.btn--white, .image-filter--darken')
    || /\bwinn-conn-/.test(element.innerHTML.slice(0, 600)));
  let name = 'cards-category';
  if (isTall) name = 'cards-category (tall)';
  // alt tiles whose CTAs are the red primary pill (careers job tiles) rather than white
  else if (isAlt && element.querySelector('a.btn--primary') && !element.querySelector('.btn--white')) {
    name = 'cards-category (alt, primary)';
  } else if (isAlt) name = 'cards-category (alt)';

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
