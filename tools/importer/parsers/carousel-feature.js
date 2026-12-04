/* eslint-disable */
/* global WebImporter */

/**
 * carousel-feature parser.
 * Block contract (blocks/carousel-feature/README.md): one row per slide,
 * [image | heading + description paragraphs (optional footnote/link)].
 * Source: news-slider (.news-slide items: image, h2, p); slider arrow
 * buttons are dropped.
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

function findSlides(element) {
  // One row per slide (image | heading + text). The slider track's own children are the
  // slides: a slide can miss the .news-slide class (Elora/Resa "Truma Gold Certification").
  const track = element.querySelector('[class*="news-slider-"]');
  if (track) {
    const children = Array.from(track.children)
      .filter((el) => el.querySelector('img, h1, h2, h3, h4, h5, h6, p'));
    if (children.length) return children;
  }
  const selectors = [
    '.news-slide',
    '.swiper-slide:not(.swiper-slide-duplicate)',
    '.slick-slide:not(.slick-cloned)',
    'div.paragraph-container[class*="grid__col-"]',
  ];
  for (let i = 0; i < selectors.length; i += 1) {
    const found = Array.from(element.querySelectorAll(selectors[i]))
      .filter((el) => el.querySelector('img, h1, h2, h3, h4, h5, h6, p'));
    if (found.length) return found;
  }
  return [];
}

export default function parse(element, { document }) {
  const cells = [];

  findSlides(element).forEach((slide) => {
    const srcImg = slide.querySelector('img');
    let imageCell = '';
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = imageUrl(srcImg.getAttribute('src'));
      img.alt = (srcImg.getAttribute('alt') || '').trim();
      imageCell = img;
    }

    const content = [];
    slide.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol').forEach((el) => {
      if (el.parentElement && el.parentElement.closest('ul, ol, p')) return;
      if (!cleanText(el)) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(el.tagName.toLowerCase());
        h.textContent = cleanText(el);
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
    // standalone CTA links outside paragraphs
    slide.querySelectorAll('a[href]').forEach((a) => {
      if (a.closest('p, li, h1, h2, h3, h4, h5, h6') || !cleanText(a)) return;
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = absUrl(a.getAttribute('href'));
      link.textContent = cleanText(a);
      p.append(link);
      content.push(p);
    });

    if (!imageCell && !content.length) return;
    cells.push([imageCell, content.length ? content : '']);
  });

  if (!cells.length) cells.push(['', '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-feature', cells });
  element.replaceWith(block);
}
