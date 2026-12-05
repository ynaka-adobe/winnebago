/* eslint-disable */
/* global WebImporter */

/**
 * section-nav parser.
 * Block contract (blocks/section-nav/README.md): one link per row; bold or
 * current-page link is active; plain-text rows are a fallback when no links.
 * Sources: div.ClassPageOverview-link-container (a.btn--link-new), product
 * link rows (grid__cell a[href*="/models/product/"]), and other catalog
 * instances whose links may wrap only an image.
 */
import columnsMediaParser from './columns-media.js';

const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function linkLabel(a) {
  const text = (a.textContent || '').replace(/\s+/g, ' ').trim();
  if (text) return text;
  const aria = (a.getAttribute('aria-label') || '').trim();
  if (aria) return aria;
  const img = a.querySelector('img[alt]');
  if (img && img.getAttribute('alt').trim()) return img.getAttribute('alt').trim();
  return (a.getAttribute('title') || '').trim();
}

export default function parse(element, ctx) {
  const { document } = ctx;
  // Video library pages: the catalog also filed the video card header
  // (.video__content--top: h3.video__title + date + view count) under section-nav. It is
  // not navigation: keep it as default content (title heading, date and views paragraphs).
  if (element.closest('.video__content')) {
    const out = [];
    element.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      const n = document.createElement(/^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p');
      n.textContent = t;
      out.push(n);
    });
    if (out.length) element.replaceWith(...out);
    return;
  }
  // Dealer directory vehicle-type switch (#Block__DealerDirectoryVehicleType): an "Include:"
  // label and Motorhomes / Towables radio inputs, no links (the source filters with script).
  // The group label first, then one text row per option, the checked one in bold.
  // Gated on a radio group without links, so link-based instances are unaffected.
  const radios = Array.from(element.querySelectorAll('input[type="radio"]'));
  if (radios.length && !element.querySelector('a[href]')) {
    const rows = [];
    radios.forEach((input) => {
      const id = input.getAttribute('id');
      const lbl = (id && element.querySelector(`label[for="${id}"]`)) || input.closest('label')
        || (input.nextElementSibling && input.nextElementSibling.tagName === 'LABEL' ? input.nextElementSibling : null);
      const text = ((lbl && lbl.textContent) || input.getAttribute('value') || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      const p = document.createElement('p');
      if (input.hasAttribute('checked')) {
        const strong = document.createElement('strong');
        strong.textContent = text;
        p.append(strong);
      } else {
        p.textContent = text;
      }
      rows.push([p]);
    });
    if (rows.length) {
      // group label ("Include:") as the first plain-text row, in source reading order
      const labels = Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6, legend'))
        .map((h) => (h.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .map((t) => {
          const p = document.createElement('p');
          p.textContent = t;
          return [p];
        });
      const block = WebImporter.Blocks.createBlock(document, { name: 'section-nav', cells: [...labels, ...rows] });
      element.replaceWith(block);
      return;
    }
  }
  // The catalog also filed image + text feature panels (gowhereyoufeel's model features)
  // under section-nav. A panel with a photo and a real paragraph is a columns-media block.
  const hasPhoto = element.querySelector('img, picture');
  const hasCopy = Array.from(element.querySelectorAll('p')).some((p) => (p.textContent || '').trim().length > 60);
  if (hasPhoto && hasCopy) {
    columnsMediaParser(element, ctx);
    return;
  }
  const cells = [];
  const seen = new Set();

  const anchors = Array.from(element.querySelectorAll('a[href]'))
    .filter((a) => !a.closest('[aria-hidden="true"]') || linkLabel(a));

  anchors.forEach((a) => {
    let rawHref = a.getAttribute('href') || '';
    // Model-page sticky menu (a.sticky-button): script-only buttons that scroll to a section
    // (data-target-selector=".gallery-elastic") become same-page #anchors named after the label;
    // the block resolves them to the matching section. The brochure pop-up button has no target.
    // Other instances (tab blocks, link rows) keep their real hrefs.
    if (/^javascript:/i.test(rawHref) && a.getAttribute('data-target-selector')) {
      const slug = linkLabel(a).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (slug) rawHref = `#${slug}`;
    }
    if (!rawHref || /^(javascript:|mailto:|tel:)/i.test(rawHref)) return;
    const label = linkLabel(a);
    if (!label) return;
    const href = rawHref.startsWith('#') ? rawHref : absUrl(rawHref);
    const key = `${href}|${label}`;
    if (seen.has(href) || seen.has(key)) return;
    seen.add(href);
    seen.add(key);

    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    const isActive = a.closest('strong, b') || a.querySelector('strong, b')
      || a.getAttribute('aria-current') || /\b(active|is-active|current)\b/.test(a.className || '');
    if (isActive) {
      const strong = document.createElement('strong');
      strong.append(link);
      cells.push([strong]);
    } else {
      cells.push([link]);
    }
  });

  // Fallback: plain-text rows (no links) from headings/paragraphs.
  if (!cells.length) {
    Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li'))
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .forEach((text) => {
        if (seen.has(text)) return;
        seen.add(text);
        const p = document.createElement('p');
        p.textContent = text;
        cells.push([p]);
      });
  }

  // Nothing to navigate to (the source renders its links with script): leave the element
  // as page content rather than writing an empty section-nav block over it.
  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'section-nav', cells });
  element.replaceWith(block);
}
