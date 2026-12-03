/* eslint-disable */
/* global WebImporter */

/**
 * hero-article parser.
 * Block contract (blocks/hero-article/README.md): row 1 background image;
 * optional row 2 heading, text and CTA link overlaid on the image.
 * Source: paragraphContainerDesignLayout1 section (background-image__cover
 * img + optional .grid__cell text). Image-only banners yield a single row.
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

function pickBackground(element) {
  const imgs = Array.from(element.querySelectorAll('img[src]'));
  return imgs.find((i) => /u-display-above-sm/.test(i.className))
    || imgs.find((i) => /background-image__cover/.test(i.className))
    || imgs[0];
}

export default function parse(element, { document }) {
  const cells = [];

  const bg = pickBackground(element);
  if (bg) {
    const img = document.createElement('img');
    img.src = imageUrl(bg.getAttribute('src'));
    img.alt = (bg.getAttribute('alt') || '').trim();
    cells.push([img]);
  }

  const content = [];
  const textRoot = element.querySelector('.grid__cell') || element;
  textRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol').forEach((el) => {
    if (el.parentElement && el.parentElement.closest('p, ul, ol')) return;
    const t = cleanText(el);
    if (!t) return;
    if (/^H[1-6]$/.test(el.tagName)) {
      const h = document.createElement(el.tagName.toLowerCase());
      h.textContent = t;
      content.push(h);
      return;
    }
    const n = el.cloneNode(true);
    n.removeAttribute('class');
    n.removeAttribute('style');
    n.querySelectorAll('[style],[class]').forEach((x) => { x.removeAttribute('style'); x.removeAttribute('class'); });
    n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    content.push(n);
  });
  textRoot.querySelectorAll('a[href]').forEach((a) => {
    if (a.closest('p, li, h1, h2, h3, h4, h5, h6') || !cleanText(a)) return;
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = absUrl(a.getAttribute('href'));
    link.textContent = cleanText(a);
    p.append(link);
    content.push(p);
  });
  if (content.length) cells.push([content]);

  if (!cells.length) cells.push(['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-article', cells });
  element.replaceWith(block);
}
