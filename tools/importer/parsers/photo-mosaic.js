/* eslint-disable */
/* global WebImporter */

/**
 * photo-mosaic parser.
 * Block contract (blocks/photo-mosaic/README.md): rows of picture cells; each
 * picture becomes a tile; a text cell after a picture is that tile's caption.
 * Rows: [picture | caption (heading + text)] per tile.
 * Source: news-slider tiles (.news-slide: img, h2, p); slider buttons dropped.
 * Fallback: one row per image, with figcaption text as caption.
 * Product gallery (.gallery-main-wrapper): one row per .gallery-photo of every category;
 * the category name (Exterior / Interior / Video / 360) captions its first tile; video and
 * 360 covers link to their YouTube / Matterport URL.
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

// Product photo gallery (/models/product/gallery?ProductID=…, #Block__Gallery .gallery-main-wrapper):
// one .gallery-wrapper per category (Exterior / Interior / Video / 360), each with a label
// overlay (icon + button.load--gallery) and many .gallery-photo covers (most u-hidden; a
// lightbox shows them). .gallery-video covers carry data-video (an iframe HTML string with the
// YouTube / Matterport URL). Only these pages have .gallery-main-wrapper, so every other
// instance shape keeps the generic path below unchanged.
function cssUrl(style) {
  const m = (style || '').match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
  return m ? m[1] : '';
}

function galleryVideoUrl(item) {
  const raw = item.getAttribute('data-video') || item.getAttribute('data-src-video') || '';
  const m = raw.match(/\bsrc\s*=\s*['"]([^'"]+)['"]/i)
    || raw.match(/\bhref\s*=\s*['"]([^'"]+)['"]/i)
    || raw.match(/^\s*((?:https?:)?\/\/\S+)\s*$/i);
  let url = m ? m[1].replace(/&amp;/g, '&') : '';
  if (!url) {
    const a = item.closest('a[href]') || item.querySelector('a[href]');
    if (a && !/^(#|javascript:)/i.test(a.getAttribute('href'))) url = a.getAttribute('href');
  }
  if (!url) return '';
  return url.startsWith('//') ? `https:${url}` : absUrl(url);
}

function galleryTiles(main, document) {
  const rows = [];
  main.querySelectorAll('.gallery-wrapper').forEach((wrapper) => {
    const btn = wrapper.querySelector('button.load--gallery, button');
    const label = cleanText(btn) || (btn && (btn.getAttribute('aria-label') || '').trim()) || '';
    let first = true;
    wrapper.querySelectorAll('.gallery-photo').forEach((item) => {
      const inner = item.querySelector('img[src]');
      const raw = item.getAttribute('src') || item.getAttribute('data-src')
        || cssUrl(item.getAttribute('style'))
        || (inner && inner.getAttribute('src')) || '';
      // GetImage.ashx with an empty Image= param only renders the placeholder
      if (!raw || /[?&]Image=(&|$)/i.test(raw)) return;
      const img = document.createElement('img');
      img.src = imageUrl(raw);
      img.alt = (item.getAttribute('alt') || item.getAttribute('aria-label') || '').trim();
      let tile = img;
      if (item.classList.contains('gallery-video') || item.hasAttribute('data-video')) {
        const url = galleryVideoUrl(item);
        if (url) {
          tile = document.createElement('a');
          tile.href = url;
          tile.append(img);
        }
      }
      let cap = '';
      if (first && label) {
        cap = document.createElement('p');
        cap.textContent = label;
      }
      first = false;
      rows.push([tile, cap]);
    });
  });
  return rows;
}

export default function parse(element, { document }) {
  const cells = [];

  const galleryMain = element.matches('.gallery-main-wrapper')
    ? element
    : element.querySelector('.gallery-main-wrapper');
  if (galleryMain && galleryMain.querySelector('.gallery-wrapper .gallery-photo')) {
    const rows = galleryTiles(galleryMain, document);
    if (rows.length) {
      const block = WebImporter.Blocks.createBlock(document, { name: 'photo-mosaic', cells: rows });
      element.replaceWith(block);
      return;
    }
  }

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
