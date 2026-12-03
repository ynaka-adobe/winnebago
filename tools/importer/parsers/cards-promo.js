/* eslint-disable */
/* global WebImporter */

/**
 * cards-promo parser.
 * Block contract (blocks/cards-promo/cards-promo.js, library "Cards"): one row per
 * card, [image | body]. The image cell holds only the card photo; the body holds
 * an optional icon, a heading, optional text and CTA links (each in its own
 * link-only <p> so they decorate as buttons).
 * Source (homepage): section.multiple-paragraphs-container > .grid > .paragraph-container
 * panels, each with a background photo (.background-image img) and a body with
 * title / subtitle / .paragraph-container__button links.
 *  - photo promo panels (Signature Savings, Shop Local Inventory) -> 'cards-promo'
 *  - "Next steps" 50/50 panels (colorized photo, icon, text, two buttons)
 *    -> 'cards-promo (dark)'
 * Panels without a photo (the "NEXT STEPS FOR FINDING YOUR WINNEBAGO" heading)
 * are section default content: they go right before the block.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href, ORIGIN).href;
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

function makeImg(src, document, alt) {
  const img = document.createElement('img');
  img.src = imageUrl(src.getAttribute('src'));
  img.alt = alt !== undefined ? alt : (src.getAttribute('alt') || '').trim();
  return img;
}

function linkP(a, document) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = absUrl(a.getAttribute('href'));
  link.textContent = cleanText(a);
  p.append(link);
  return p;
}

// The CMS writes "<title> - <CTA label>" or " - <CTA label>" alts on the background photo;
// a bare CTA label says nothing about the photo, so it becomes decorative.
function photoAlt(img, ctaLabels) {
  const alt = (img.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().replace(/^-\s*/, '');
  if (!alt || ctaLabels.includes(alt.toLowerCase())) return '';
  return alt;
}

function parseCard(panel, document, headingTag = 'h3') {
  const photo = panel.querySelector('.background-image img[src]');
  const ctas = Array.from(panel.querySelectorAll('.paragraph-container__button a[href]'))
    .filter((a) => cleanText(a));
  const body = [];

  // body content in document order: icon, headings (consecutive ones merged), text
  let lastHeading = null;
  Array.from(panel.querySelectorAll('img[src], h1, h2, h3, h4, h5, h6, p')).forEach((el) => {
    if (el.closest('.background-image') || el.closest('.paragraph-container__button')) return;
    if (el.tagName === 'IMG') {
      if (el.closest('p, h1, h2, h3, h4, h5, h6')) return;
      const p = document.createElement('p');
      p.append(makeImg(el, document, (el.getAttribute('alt') || '').trim()));
      body.push(p);
      lastHeading = null;
      return;
    }
    if (el.parentElement && el.parentElement.closest('p')) return;
    const t = cleanText(el);
    if (!t) {
      const icon = el.querySelector('img[src]');
      if (icon) {
        const p = document.createElement('p');
        p.append(makeImg(icon, document, (icon.getAttribute('alt') || '').trim()));
        body.push(p);
        lastHeading = null;
      }
      return;
    }
    if (/^H[1-6]$/.test(el.tagName)) {
      // a sentence split over two headings ("Compare floorplans to find the" / "right one ...")
      if (lastHeading) {
        lastHeading.textContent = `${lastHeading.textContent} ${t}`;
        return;
      }
      const h = document.createElement(headingTag);
      h.textContent = t;
      body.push(h);
      lastHeading = h;
      return;
    }
    const p = document.createElement('p');
    p.innerHTML = el.innerHTML;
    p.querySelectorAll('[style],[class]').forEach((n) => { n.removeAttribute('style'); n.removeAttribute('class'); });
    p.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    body.push(p);
    lastHeading = null;
  });

  ctas.forEach((a) => body.push(linkP(a, document)));

  const labels = ctas.map((a) => cleanText(a).toLowerCase());
  const image = photo ? makeImg(photo, document, photoAlt(photo, labels)) : '';
  return [image, body.length ? body : ''];
}

export default function parse(element, { document }) {
  const section = element.matches('section') ? element : (element.querySelector('section') || element);
  const grid = section.querySelector('.grid') || section;
  let panels = Array.from(grid.children).filter((c) => c.classList.contains('paragraph-container'));
  if (!panels.length) panels = Array.from(section.querySelectorAll('.paragraph-container.paragraph-enhanced'));

  const cells = [];
  const intro = [];
  // Card titles sit under the section heading when there is one ("Next steps…" h2 → h3);
  // otherwise they are the section's own headings (h2), so the outline never skips a level.
  const hasIntroHeading = panels.some((panel) => !panel.querySelector('.background-image img[src]')
    && panel.querySelector('h1, h2, h3, h4, h5, h6'));
  const cardHeading = hasIntroHeading ? 'h3' : 'h2';
  panels.forEach((panel) => {
    if (panel.querySelector('.background-image img[src]')) {
      cells.push(parseCard(panel, document, cardHeading));
      return;
    }
    // heading / text panel without a photo: section default content before the block
    panel.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      if (el.parentElement && el.parentElement.closest('p')) return;
      const t = cleanText(el);
      if (!t) return;
      const n = document.createElement(/^H[1-6]$/.test(el.tagName) ? 'h2' : 'p');
      n.textContent = t;
      intro.push(n);
    });
  });
  if (!cells.length) cells.push(['', '']);

  const isDark = !!section.querySelector('.image-filter--colorize')
    || section.classList.contains('homepage__fifty-fifty');
  const name = isDark ? 'cards-promo (dark)' : 'cards-promo';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  if (intro.length) element.before(...intro);
  element.replaceWith(block);
}
