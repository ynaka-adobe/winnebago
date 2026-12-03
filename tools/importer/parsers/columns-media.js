/* eslint-disable */
/* global WebImporter */

/**
 * columns-media parser.
 * Block contract (blocks/columns-media/columns-media.js): one row, two cells:
 * [media (image, optional YouTube/Vimeo/.mp4 link) | content (heading, text, CTA links)].
 * Variant 'image' (contained image + heading and link list) is used for the
 * product-detail "Ready To Start Your RV Adventure?" CTA (div.fdp__adventure-cta).
 * Its JS buttons have no href on the source:
 *  - Download Brochure -> /brochure-request (the site's brochure form page)
 *  - Get Quote (opens a JS modal on the source) -> /shopping-tools/locate-a-dealer
 * Variant 'wide-image' (wide photo + red heading + short statement) is used for the
 * homepage Innovation / Service / Quality / Belonging paragraphs.
 */
const ORIGIN = 'https://www.winnebago.com';
const BUTTON_TARGETS = [
  { test: /brochure/i, href: '/brochure-request' },
  { test: /quote/i, href: '/shopping-tools/locate-a-dealer' },
  { test: /dealer/i, href: '/shopping-tools/locate-a-dealer' },
  { test: /inventory/i, href: '/inventory' },
];
const VIDEO_RE = /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;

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
  return img;
}

export default function parse(element, { document }) {
  const isAdventureCta = element.matches('.fdp__adventure-cta') || !!element.querySelector('.fdp__adventure-cta-container');

  // media cell
  const media = [];
  const mediaRoot = element.querySelector('.fdp__adventure-cta-image-wrapper') || element;
  const textRoot = element.querySelector('.fdp__adventure-cta-content-wrapper') || element;
  const imgs = Array.from(mediaRoot.querySelectorAll('img[src]'))
    .filter((i) => !textRoot.contains(i) || mediaRoot === element);
  // adventure CTA: page-specific product shot preferred over the shared stock backdrop
  const primary = mediaRoot.querySelector('.fdp__adventure-cta-product img[src]') || imgs[0];
  if (primary) media.push(makeImg(primary, document));
  const video = Array.from(element.querySelectorAll('a[href], iframe[src], video source[src], video[src]'))
    .map((n) => n.getAttribute('href') || n.getAttribute('src'))
    .find((u) => u && VIDEO_RE.test(u));
  if (video) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = absUrl(video);
    a.textContent = absUrl(video);
    p.append(a);
    media.push(p);
  }

  // content cell
  const content = [];
  const contentEls = Array.from(textRoot.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol'))
    .filter((el) => !(mediaRoot !== element && mediaRoot.contains(el)))
    .filter((el) => !(el.parentElement && el.parentElement.closest('p, ul, ol')));
  contentEls.forEach((el) => {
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
    n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    content.push(n);
  });

  // CTAs: real links and JS buttons
  Array.from(textRoot.querySelectorAll('a[href], button'))
    .filter((n) => !n.closest('p, li, h1, h2, h3, h4, h5, h6'))
    .forEach((n) => {
      const label = cleanText(n);
      if (!label) return;
      let href = n.tagName === 'A' ? n.getAttribute('href') : '';
      if (href && VIDEO_RE.test(href)) return;
      if (!href) {
        const t = BUTTON_TARGETS.find((x) => x.test.test(`${label} ${n.className}`));
        href = t ? t.href : '';
      }
      const p = document.createElement('p');
      if (href) {
        const a = document.createElement('a');
        a.href = absUrl(href);
        a.textContent = label;
        p.append(a);
      } else {
        p.textContent = label;
      }
      content.push(p);
    });

  const cells = [[media.length ? media : '', content.length ? content : '']];
  // homepage brand statements (Innovation / Service / Quality / Belonging): a wide photo above a
  // CMS text paragraph (#ParagraphText_*) with a red heading -> 'wide-image'
  const isWideImage = !isAdventureCta && !video
    && !!element.querySelector('[id^="ParagraphText_"] :is(h1, h2, h3, h4, h5, h6)');
  let name = isAdventureCta || !video ? 'columns-media (image)' : 'columns-media';
  if (isWideImage) name = 'columns-media (wide-image)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
