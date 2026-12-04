/* eslint-disable */
/* global WebImporter */

/**
 * photo-mosaic parser.
 * Block contract (blocks/photo-mosaic/README.md): rows of picture cells; each
 * picture becomes a tile; a text cell after a picture is that tile's caption.
 * Rows: [picture | caption (heading + text)] per tile.
 * Source: news-slider tiles (.news-slide: img, h2, p); slider buttons dropped.
 * Fallback: one row per image, with figcaption text as caption.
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
  const img = document.createElement('img');
  img.src = imageUrl(src.getAttribute('src'));
  img.alt = (src.getAttribute('alt') || '').trim();
  const link = src.closest('a[href]');
  if (link && !/^#|^javascript:/i.test(link.getAttribute('href'))) {
    const a = document.createElement('a');
    a.href = absUrl(link.getAttribute('href'));
    a.append(img);
    return a;
  }
  return img;
}

function caption(root, document) {
  const out = [];
  root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, figcaption').forEach((el) => {
    if (el.parentElement && el.parentElement.closest('p, figcaption')) return;
    const t = cleanText(el);
    if (!t) return;
    const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p';
    const n = document.createElement(tag);
    if (tag === 'p') {
      n.innerHTML = el.innerHTML;
      n.querySelectorAll('[style],[class]').forEach((x) => { x.removeAttribute('style'); x.removeAttribute('class'); });
      n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    } else {
      n.textContent = t;
    }
    out.push(n);
  });
  return out;
}

export default function parse(element, { document }) {
  const cells = [];

  let tiles = Array.from(element.querySelectorAll('.news-slide'));
  if (!tiles.length) tiles = Array.from(element.querySelectorAll('figure'));
  if (!tiles.length) {
    tiles = Array.from(element.querySelectorAll('div.paragraph-container[class*="grid__col-"]'))
      .filter((t) => t.querySelector('img[src]'));
  }

  if (tiles.length) {
    tiles.forEach((tile) => {
      const src = tile.querySelector('img[src]');
      const cap = caption(tile, document);
      if (!src && !cap.length) return;
      cells.push([src ? makeImg(src, document) : '', cap.length ? cap : '']);
    });
  } else {
    Array.from(element.querySelectorAll('img[src]')).forEach((src) => {
      cells.push([makeImg(src, document), '']);
    });
  }

  // Every instance shape above (gallery grid, grid__col tiles, gallery-item previews) yields
  // picture rows. One with no picture at all (the all-electric "Test Miles 21,103" stat tiles)
  // is not a photo grid: leave its text in place as default content, not an empty block.
  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'photo-mosaic', cells });
  element.replaceWith(block);
}
