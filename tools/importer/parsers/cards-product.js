/* eslint-disable */
/* global WebImporter */

/**
 * cards-product parser.
 * Block contract (blocks/cards-product/README.md): one row per card,
 * [image | body]. Body order: optional eyebrow <p>, model-name heading,
 * optional price <p> or spec <ul>, optional description, CTA links (each in
 * its own link-only <p>).
 * Source shapes:
 *  - div.class-page__model-lineup-cards (class pages)        -> 'cards-product (alt)'
 *  - section.ecom-cards (.paragraph-card tiles)                -> 'cards-product'
 *  - related products (.product-list__grid-item, product-detail) -> 'cards-product'
 *  - homepage RV class grid: ecom-cards whose tiles carry a red class label
 *    (.color-red eyebrow) and that close with a grey promo tile (logo, pitch, CTA,
 *    no .paragraph-card__content)                                -> 'cards-product (light)'
 *    The light decorator renders the second CTA (Shop Local Inventory) as a text
 *    link and the eyebrow-less row as the centred promo tile.
 *  - model / series floorplan tabs (content pages):
 *    div.tabbed-content.floorplan-tabs > div.tabbed-content-tab, one
 *    div.paragraph-container per floorplan ([id^=ParagraphText_]: h2 name, linked
 *    floorplan image, .floorplan-data Sleeps / Length / Weight cells, "See Floorplan"
 *    button) -> one card each: image | name heading, "New!" badge, stats list
 *    (<strong>value</strong> label), CTA. A red .floorplan-tab-callout ("New!") on any
 *    card                                                        -> 'cards-product (red)'
 *                                                    (otherwise -> 'cards-product')
 * Section intro headings (e.g. "Explore More") are kept as default content
 * before the block.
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

function makeImg(src, document) {
  if (!src || !src.getAttribute('src')) return '';
  const img = document.createElement('img');
  img.src = imageUrl(src.getAttribute('src'));
  img.alt = (src.getAttribute('alt') || '').trim();
  return img;
}

function makeP(text, document) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function makeLinkP(a, document, label) {
  const text = label || cleanText(a);
  if (!a || !text) return null;
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = absUrl(a.getAttribute('href'));
  link.textContent = text;
  p.append(link);
  return p;
}

function richParagraphs(root, document, exclude) {
  const out = [];
  if (!root) return out;
  Array.from(root.querySelectorAll('p')).forEach((p) => {
    if (exclude && exclude(p)) return;
    if (!cleanText(p)) return;
    const np = document.createElement('p');
    np.innerHTML = p.innerHTML;
    np.querySelectorAll('[style],[class]').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); });
    np.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    out.push(np);
  });
  return out;
}

// class page model line-up card
function lineupCard(card, document) {
  const body = [];
  const eyebrow = cleanText(card.querySelector('.class-page__model-lineup-card-class-name'));
  if (eyebrow) body.push(makeP(eyebrow, document));
  const name = cleanText(card.querySelector('.class-page__model-lineup-card-model-name'));
  if (name) {
    const h = document.createElement('h3');
    h.textContent = name;
    body.push(h);
  }
  const feats = Array.from(card.querySelectorAll('.class-page__model-lineup-card-features li'))
    .map(cleanText).filter(Boolean);
  if (feats.length) {
    const ul = document.createElement('ul');
    feats.forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      ul.append(li);
    });
    body.push(ul);
  }
  body.push(...richParagraphs(card.querySelector('.class-page__model-lineup-card-description'), document));
  const price = cleanText(card.querySelector('.class-page__model-lineup-card-price'));
  if (price) body.push(makeP(price, document));
  Array.from(card.querySelectorAll(':scope > a[href], a[class*="model-lineup-card-button"]'))
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
  const img = makeImg(card.querySelector('.class-page__model-lineup-card-image img, img'), document);
  return [img, body];
}

// ecom-cards paragraph-card tile
function ecomCard(card, document) {
  const body = [];
  const content = card.querySelector('.paragraph-card__content') || card;
  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  // eyebrow: a short text div before the heading
  const eyebrowEl = Array.from(content.children)
    .find((el) => el !== heading && el.tagName === 'DIV' && cleanText(el)
      && heading && (el.compareDocumentPosition(heading) & 4));
  if (eyebrowEl) body.push(makeP(cleanText(eyebrowEl), document));
  if (heading && cleanText(heading)) {
    const h = document.createElement('h3');
    h.textContent = cleanText(heading);
    body.push(h);
  }
  body.push(...richParagraphs(content, document));
  Array.from(content.querySelectorAll('ul, ol')).forEach((l) => {
    if (cleanText(l)) body.push(l.cloneNode(true));
  });
  Array.from(card.querySelectorAll('.paragraph-container__button a[href]')).forEach((a) => {
    const p = makeLinkP(a, document);
    if (p) body.push(p);
  });
  const imgEl = Array.from(card.querySelectorAll('img')).find((i) => !i.closest('.paragraph-card__content'));
  return [makeImg(imgEl, document), body];
}

// homepage closing promo tile (light): logo + heading + pitch + CTA, no eyebrow.
// Only used when the grid also has red class labels, so ecom-cards elsewhere keep ecomCard().
function isPromoTile(card) {
  return !card.querySelector('.paragraph-card__content')
    && !card.querySelector('.paragraph-container__button')
    && !!card.querySelector('img[src]')
    && !!card.querySelector('h1, h2, h3, h4, h5, h6')
    && !!card.querySelector('a[href]');
}

function promoCard(card, document) {
  const body = [];
  const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && cleanText(heading)) {
    const h = document.createElement('h3');
    h.textContent = cleanText(heading);
    body.push(h);
  }
  body.push(...richParagraphs(card, document));
  Array.from(card.querySelectorAll('a[href]'))
    .filter((a) => !a.closest('p, li, h1, h2, h3, h4, h5, h6'))
    .forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
  return [makeImg(card.querySelector('img[src]'), document), body];
}

// related products grid item (product-detail "Explore More")
function relatedCard(card, document) {
  const body = [];
  const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
  let titleHref = '';
  if (heading && cleanText(heading)) {
    const h = document.createElement('h3');
    const hl = heading.querySelector('a[href]');
    if (hl) {
      titleHref = hl.getAttribute('href');
      const a = document.createElement('a');
      a.href = absUrl(titleHref);
      a.textContent = cleanText(heading);
      h.append(a);
    } else {
      h.textContent = cleanText(heading);
    }
    body.push(h);
  }
  Array.from(card.querySelectorAll('.price p, .price')).forEach((el) => {
    if (el.matches('.price') && el.querySelector('p')) return;
    const t = cleanText(el);
    if (t) body.push(makeP(t, document));
  });
  Array.from(card.querySelectorAll('.product-list__grid-item__extra--info a[href], .models-info-wrapper a[href]'))
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .forEach((a) => {
      const label = cleanText(a) || (a.getAttribute('title') || '').trim();
      const p = makeLinkP(a, document, label);
      if (p) body.push(p);
    });
  return [makeImg(card.querySelector('.product-list__grid-item__image img, img'), document), body];
}

// floorplan tab card: name, optional "New!" callout, floorplan image, stats, CTA
function floorplanCard(card, document) {
  const body = [];
  const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && cleanText(heading)) {
    const h = document.createElement('h3');
    h.textContent = cleanText(heading);
    body.push(h);
  }
  const callout = cleanText(card.querySelector('.floorplan-tab-callout'));
  if (callout) body.push(makeP(callout, document));
  // Text cell (title, price, specs, description, CTA); image stays in the first cell.
  // Optional price line under the floorplan name (span.starting-price "Starting At: $156,254"):
  // present on some series pages (Solis), absent on others, so only added when found.
  const price = cleanText(card.querySelector('.starting-price'));
  if (price) body.push(makeP(price, document));
  const stats = Array.from(card.querySelectorAll('.floorplan-data--cell')).map((cell) => {
    const label = cleanText(cell.querySelector('strong, b'));
    const value = cleanText(cell).replace(label, '').trim();
    return { value, label };
  }).filter((s) => s.value || s.label);
  if (stats.length) {
    const ul = document.createElement('ul');
    stats.forEach(({ value, label }) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = value || label;
      li.append(strong);
      if (value && label) li.append(document.createTextNode(` ${label}`));
      ul.append(li);
    });
    body.push(ul);
  }
  body.push(...richParagraphs(card, document, (p) => !!p.closest('.paragraph-container__button, .floorplan-data')));
  Array.from(card.querySelectorAll('.paragraph-container__button a[href]')).forEach((a) => {
    const p = makeLinkP(a, document);
    if (p) body.push(p);
  });
  const imgEl = card.querySelector('img[src]');
  let image = makeImg(imgEl, document);
  // the image links to the floorplan page on the source; keep that link
  const imgLink = imgEl && imgEl.closest('a[href]');
  if (image && imgLink && !/^(#|javascript:)/i.test(imgLink.getAttribute('href'))) {
    const a = document.createElement('a');
    a.href = absUrl(imgLink.getAttribute('href'));
    a.append(image);
    image = a;
  }
  return [image, body];
}

function floorplanCards(element) {
  if (!element.querySelector('.floorplan-data, [id^="ParagraphText_"]')) return [];
  if (!element.matches('.tabbed-content-tab, .floorplan-tabs') && !element.closest('.floorplan-tabs')
    && !element.querySelector('.floorplan-data')) return [];
  return Array.from(element.querySelectorAll('div.paragraph-container'))
    .filter((c) => c.querySelector('[id^="ParagraphText_"]') && (c.querySelector('.floorplan-data') || c.querySelector('img[src]')))
    // innermost containers only: the section's center-container is a paragraph-container too
    .filter((c, i, arr) => !arr.some((o) => o !== c && c.contains(o)));
}

export default function parse(element, { document }) {
  const cells = [];
  const intro = [];
  let isAlt = false;
  let isLight = false;
  let isRed = false;
  const floorplans = element.querySelector('.paragraph-card, .class-page__model-lineup-card, .product-list__grid-item')
    ? []
    : floorplanCards(element);

  const lineup = element.matches('.class-page__model-lineup-cards')
    ? Array.from(element.querySelectorAll(':scope > .class-page__model-lineup-card'))
    : Array.from(element.querySelectorAll('.class-page__model-lineup-card'));

  if (floorplans.length) {
    isRed = floorplans.some((c) => cleanText(c.querySelector('.floorplan-tab-callout')));
    floorplans.forEach((card) => cells.push(floorplanCard(card, document)));
  } else if (lineup.length) {
    isAlt = true;
    lineup.forEach((card) => cells.push(lineupCard(card, document)));
  } else if (element.querySelector('.product-list__grid-item')) {
    Array.from(element.querySelectorAll('.product-list__grid-item'))
      .forEach((card) => cells.push(relatedCard(card, document)));
    const h = Array.from(element.querySelectorAll('h1, h2'))
      .find((el) => !el.closest('.product-list__grid-item'));
    if (h && cleanText(h)) {
      const nh = document.createElement('h2');
      nh.textContent = cleanText(h);
      intro.push(nh);
    }
  } else {
    const tiles = Array.from(element.querySelectorAll('.paragraph-card'))
      .filter((c) => c.querySelector('img') || c.querySelector('.paragraph-container__button a'));
    const promoTiles = tiles.filter(isPromoTile);
    isLight = promoTiles.length > 0
      && !!element.querySelector('.paragraph-card__content [class*="color-red"]');
    tiles.forEach((card) => cells.push(isLight && promoTiles.includes(card)
      ? promoCard(card, document)
      : ecomCard(card, document)));
    // intro: title/subtitle cards without images or buttons
    Array.from(element.querySelectorAll('.paragraph-card'))
      .filter((c) => !tiles.includes(c))
      .forEach((c) => {
        c.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
          const t = cleanText(el);
          if (!t) return;
          const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p';
          const n = document.createElement(tag === 'h3' && intro.length ? 'p' : tag);
          n.textContent = t;
          intro.push(n);
        });
      });
  }

  const rows = cells
    .filter(([img, body]) => img || (body && body.length))
    .map(([img, body]) => [img || '', body && body.length ? body : '']);
  if (!rows.length) rows.push(['', '']);

  let name = 'cards-product';
  if (isAlt) name = 'cards-product (alt)';
  else if (isLight) name = 'cards-product (light)';
  else if (isRed) name = 'cards-product (red)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: rows });
  if (intro.length) element.before(...intro);
  element.replaceWith(block);
}
