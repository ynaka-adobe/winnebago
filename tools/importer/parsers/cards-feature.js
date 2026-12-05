/* eslint-disable */
/* global WebImporter */

/**
 * cards-feature parser.
 * Block contract (blocks/cards-feature/README.md, cards convention): one row per card,
 *   icon / image | title heading + description
 * Source (owners app page): #Block__PageContentRow > div.grid__col-md-12.grid__col--bleed
 *   section.owners-app__image-callouts, one [id^="ParagraphText_"] tile per feature
 *   (img, h2 title, p description).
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

function cardBody(tile, document) {
  const body = [];
  const heading = tile.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && cleanText(heading)) {
    const h = document.createElement('h3');
    // a linked tile title (dealers-only portal tiles) keeps its link
    const link = heading.querySelector('a[href]');
    if (link) {
      const a = document.createElement('a');
      a.href = absUrl(link.getAttribute('href'));
      a.textContent = cleanText(heading);
      h.append(a);
    } else {
      h.textContent = cleanText(heading);
    }
    body.push(h);
  }
  tile.querySelectorAll('p').forEach((p) => {
    if (!cleanText(p)) return;
    const np = document.createElement('p');
    np.innerHTML = p.innerHTML;
    np.querySelectorAll('[style],[class]').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); });
    np.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    body.push(np);
  });
  return body;
}

export default function parse(element, { document }) {
  let tiles = Array.from(element.querySelectorAll('[id^="ParagraphText_"]'));
  // grid-cell tiles (photo / logo + title + copy, e.g. dealers-only portals) use the 'tiles'
  // option: image on top, centred text
  const isTiles = !tiles.length;
  if (!tiles.length) {
    // generic fallback: grid cells holding an image or a heading
    tiles = Array.from(element.querySelectorAll('.grid__cell'))
      .filter((c) => c.querySelector('img[src], h1, h2, h3, h4, h5, h6'));
  }

  const cells = [];
  tiles.forEach((tile) => {
    const image = makeImg(tile.querySelector('img[src]'), document);
    const text = cardBody(tile, document);
    if (!image && !text.length) return;
    // two columns: image | text
    cells.push([image, text.length ? text : '']);
  });

  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: isTiles ? 'cards-feature (tiles)' : 'cards-feature', cells });
  element.replaceWith(block);
}
