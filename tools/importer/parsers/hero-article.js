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

/**
 * Variant `image-blue`: the block scope is a whole article head
 * (#Block__ArticleHead / .article-head) holding the byline/date
 * (.article__post-info), optional category (.article__category) and the
 * h1.article__header title. Row 1: background image (empty cell when the
 * source only has the DynamicWeb "Image=" placeholder); row 2: short tag
 * paragraphs (byline/date, category) above the heading - hero-article.js
 * styles them as navy stickers. When the selector scopes only the
 * background-image div of such a head, parse() widens it to the head.
 */
function parseArticleHead(element, document) {
  const cells = [];
  const bg = element.querySelector('img.background-image__cover[src], .background-image img[src]');
  if (bg && !/[?&]Image=(&|$)/i.test(bg.getAttribute('src'))) {
    const img = document.createElement('img');
    img.src = imageUrl(bg.getAttribute('src'));
    img.alt = (bg.getAttribute('alt') || '').trim();
    cells.push([img]);
  } else {
    cells.push(['']);
  }
  const content = [];
  element.querySelectorAll('.article__post-info, .article__category').forEach((el) => {
    const t = cleanText(el);
    if (!t) return;
    const p = document.createElement('p');
    const a = el.querySelector('a[href]');
    if (a) {
      const link = document.createElement('a');
      link.href = absUrl(a.getAttribute('href'));
      link.textContent = t;
      p.append(link);
    } else {
      p.textContent = t;
    }
    content.push(p);
  });
  const title = element.querySelector('.article__header, h1, h2');
  if (title && cleanText(title)) {
    const h = document.createElement(/^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : 'h1');
    h.textContent = cleanText(title);
    content.push(h);
  }
  cells.push([content.length ? content : '']);
  return cells;
}

export default function parse(element, { document }) {
  // Most article pages are catalogued with the background-image div only
  // (#Block__ArticleHead > section > div.background-image...): widen the scope to the
  // whole article head so the byline, category and title stay inside the hero.
  if (!element.querySelector('.article--date--and--category, .article__header')) {
    const head = element.closest('#Block__ArticleHead, .article-head');
    if (head && head !== element && head.querySelector('.article--date--and--category, .article__header')) {
      element = head;
    }
  }
  if (element.querySelector('.article--date--and--category, .article__header')) {
    const block = WebImporter.Blocks.createBlock(document, {
      name: 'hero-article (image-blue)',
      cells: parseArticleHead(element, document),
    });
    element.replaceWith(block);
    return;
  }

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

  // photo-less full-width title band (dealers-only welcome: .paragraph-container--height-xl
  // with an .editorTitle2 heading on the section's charcoal background)
  const isDark = !bg && !!element.querySelector('.paragraph-container--height-xl')
    && !!element.querySelector('h1.editorTitle2, h2.editorTitle2');
  const block = WebImporter.Blocks.createBlock(document, { name: isDark ? 'hero-article (dark)' : 'hero-article', cells });
  element.replaceWith(block);
}
