/* eslint-disable */
/* global WebImporter */

/**
 * cards-article parser.
 * Block contract (blocks/cards-article/README.md): one row per card,
 *   [image | body]; body = date <p>, linked title heading, "Read More" link <p>.
 * Source: #Block__ArticleListBody, items [id^="Block__ArticleListItem"]:
 *   a[href] (card link) > img + h2.article-list__item-header,
 *   .stickers-container__tag (date, e.g. "November 19"),
 *   Read More / Print are <button>s without URLs: Read More is rebuilt as a
 *   link to the card URL; Print has no URL on the source and is dropped.
 * Variant (option class), detected from the DOM:
 *  - no image in any card              -> 'cards-article (no-image)'  (/news)
 *  - date sticker background #333       -> 'cards-article (dark)'      (community)
 *  - otherwise                          -> 'cards-article'
 * Note: the catalog's 'blue-dark' instance (/lifestyle/winnebagolife) has the
 * same #07263F sticker and markup as the plain instances, so it cannot be
 * told apart from the DOM and is imported as plain 'cards-article'.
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

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

/**
 * Variant `image-dark` (owners video library): div.video-library__list >
 * .video-library__video cards: .video__image-container img (YouTube
 * thumbnail), a.video__play-button[href] (video detail page; icon-only, so
 * the link is rebuilt on the title), h3.video__title, p.video__date,
 * p.video__views, p.video__subtitle (newline-separated description).
 * Row: [thumbnail | linked title heading, date <p>, views <p>, description
 * <p>s] - cards-article.js decorateMetaHeader pairs the date / view-count
 * paragraphs with the title. The duration badge (p.video-image__duration)
 * sits on the thumbnail and has no slot in the block, so it is dropped.
 */
function videoCards(element, document) {
  const cells = [];
  element.querySelectorAll('.video-library__video').forEach((video) => {
    const titleEl = video.querySelector('.video__title, h1, h2, h3, h4');
    const title = cleanText(titleEl);
    const linkEl = video.querySelector('a.video__play-button[href], a[href]');
    const href = linkEl ? absUrl(linkEl.getAttribute('href')) : '';
    if (!title && !href) return;

    const body = [];
    const h = document.createElement((titleEl && /^H[1-6]$/.test(titleEl.tagName)) ? titleEl.tagName.toLowerCase() : 'h3');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = title || href;
      h.append(a);
    } else {
      h.textContent = title;
    }
    body.push(h);
    ['.video__date', '.video__views'].forEach((sel) => {
      const t = cleanText(video.querySelector(sel));
      if (!t) return;
      const p = document.createElement('p');
      p.textContent = t;
      body.push(p);
    });
    const sub = video.querySelector('.video__subtitle');
    if (sub) {
      sub.textContent.split(/\n+/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
        .forEach((line) => {
          const p = document.createElement('p');
          p.textContent = line;
          body.push(p);
        });
    }

    const srcImg = video.querySelector('.video__image-container img[src], img[src]');
    let imageCell = '';
    if (srcImg) {
      const img = document.createElement('img');
      img.src = absUrl(srcImg.getAttribute('src'));
      img.alt = (srcImg.getAttribute('alt') || title).trim();
      imageCell = img;
    }
    cells.push([imageCell, body]);
  });
  return cells;
}

export default function parse(element, { document }) {
  if (element.matches('.video-library__list, .video-library__list-container')
    || element.querySelector('.video-library__video')) {
    const videoCells = videoCards(element, document);
    if (videoCells.length) {
      const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article (image-dark)', cells: videoCells });
      element.replaceWith(block);
      return;
    }
  }

  let items = Array.from(element.querySelectorAll('[id^="Block__ArticleListItem"]'))
    .filter((el) => /^Block__ArticleListItem\d+$/.test(el.id));
  if (!items.length) {
    items = Array.from(element.querySelectorAll('.article-list__item-header'))
      .map((h) => h.closest('[class*="grid__col-"]'))
      .filter((el, i, arr) => el && arr.indexOf(el) === i);
  }
  if (!items.length) return;

  const hasImages = items.some((item) => item.querySelector('img[src]'));
  const stickers = Array.from(element.querySelectorAll('.stickers-container__tag'));
  const dark = stickers.length > 0
    && stickers.every((s) => /background-color:\s*#333\b/i.test(s.getAttribute('style') || ''));
  let name = 'cards-article';
  if (!hasImages) name = 'cards-article (no-image)';
  else if (dark) name = 'cards-article (dark)';

  const cells = [];
  items.forEach((item) => {
    const titleEl = item.querySelector('.article-list__item-header, h1, h2, h3, h4');
    const title = cleanText(titleEl);
    const linkEl = (titleEl && titleEl.closest('a[href]')) || item.querySelector('a[href]');
    const href = linkEl ? absUrl(linkEl.getAttribute('href')) : '';
    if (!title && !href) return;

    const body = [];
    const date = cleanText(item.querySelector('.stickers-container__tag'));
    if (date) {
      const p = document.createElement('p');
      p.textContent = date;
      body.push(p);
    }

    const h = document.createElement((titleEl && /^H[1-6]$/.test(titleEl.tagName)) ? titleEl.tagName.toLowerCase() : 'h2');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = title || href;
      h.append(a);
    } else {
      h.textContent = title;
    }
    body.push(h);

    // summary text (no-image news cards may carry one)
    item.querySelectorAll('.card p').forEach((para) => {
      const text = cleanText(para);
      if (!text) return;
      const p = document.createElement('p');
      p.textContent = text;
      body.push(p);
    });

    const readMore = Array.from(item.querySelectorAll('button, a'))
      .find((b) => /read more/i.test(cleanText(b) || b.getAttribute('aria-label') || ''));
    if (href) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = readMore ? (cleanText(readMore) || 'Read More') : 'Read More';
      p.append(a);
      body.push(p);
    }

    if (!hasImages) {
      cells.push([body]);
      return;
    }
    const srcImg = item.querySelector('img[src]');
    let imageCell = '';
    if (srcImg) {
      const img = document.createElement('img');
      img.src = absUrl(srcImg.getAttribute('src'));
      img.alt = (srcImg.getAttribute('alt') || title).trim();
      imageCell = img;
    }
    cells.push([imageCell, body]);
  });

  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
