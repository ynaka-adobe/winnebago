/* eslint-disable */
/* global WebImporter */

/**
 * decor-selector parser.
 * Block contract (blocks/decor-selector/README.md): one row per decor,
 * [thumbnail image | decor name, optional second line | interior image | material swatches].
 * Source: div.interior-decor.fdp__section-container > div.fdp__interior-selector-container
 * (floorplan pages; the section h2 "Interior Decor Options" and the disclaimer p stay as
 * default content):
 *  - button.fdp__interior-swatch, one per decor:
 *      img.fdp__interior-swatch-image          -> thumbnail
 *      .fdp__interior-swatch-text h3 / p       -> name / second line ("w/ Weathered Teak …")
 *      onclick Fdp.selectInterior('<interior image>', '<name>', '<line>', i, this)
 *                                              -> interior image of that decor
 *  - .fdp__interior-composite img              -> interior image of the active decor
 *  - .fdp__mobile-interior-text                -> duplicate label of the active decor (dropped)
 * The source has no per-decor material swatches: the fourth cell stays empty.
 * When the onclick data is unavailable, only the active decor keeps an interior image.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.trim().replace(/ /g, '%20'), ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function makeImg(src, alt, document) {
  const img = document.createElement('img');
  img.src = absUrl(src);
  img.alt = alt || '';
  return img;
}

// Fdp.selectInterior('/Files/…Summary-23.jpg', 'Organic Comfort Dark', 'w/ …', 0, this)
function onclickArgs(el) {
  const code = el.getAttribute('onclick') || '';
  const m = code.match(/selectInterior\s*\(([\s\S]*)\)/);
  if (!m) return [];
  const args = [];
  m[1].replace(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g, (all, a, b) => {
    args.push((a !== undefined ? a : b).replace(/\\(.)/g, '$1'));
    return all;
  });
  return args;
}

// the composite image alt is a CMS template leak ("Dynamicweb.Frontend.ItemViewModel?…")
function usableAlt(alt) {
  const t = (alt || '').trim();
  return /dynamicweb|itemviewmodel|getstring/i.test(t) ? '' : t;
}

export default function parse(element, { document }) {
  const root = element.matches('.fdp__interior-selector-container')
    ? element
    : (element.querySelector('.fdp__interior-selector-container') || element);
  const composite = root.querySelector('.fdp__interior-composite img[src]');
  let buttons = Array.from(root.querySelectorAll('.fdp__interior-swatch'));
  if (!buttons.length) buttons = Array.from(root.querySelectorAll('.fdp__interior-swatches > *'));

  const cells = [];
  buttons.forEach((btn, i) => {
    const args = onclickArgs(btn);
    const thumbSrc = btn.querySelector('img[src]');
    const textRoot = btn.querySelector('.fdp__interior-swatch-text') || btn;
    const name = cleanText(textRoot.querySelector('h1, h2, h3, h4, h5, h6, strong')) || (args[1] || '').trim()
      || (thumbSrc ? (thumbSrc.getAttribute('alt') || '').trim() : '');
    const detail = cleanText(textRoot.querySelector('p')) || (args[2] || '').trim();
    const active = btn.classList.contains('fdp__interior-swatch--active') || (i === 0 && !root.querySelector('.fdp__interior-swatch--active'));
    let interiorSrc = args[0] || '';
    if (!interiorSrc && active && composite) interiorSrc = composite.getAttribute('src');
    if (!thumbSrc && !name && !interiorSrc) return;

    const thumb = thumbSrc ? makeImg(thumbSrc.getAttribute('src'), usableAlt(thumbSrc.getAttribute('alt')) || name, document) : '';
    const label = [];
    if (name) {
      const p = document.createElement('p');
      p.textContent = name;
      label.push(p);
    }
    if (detail) {
      const p = document.createElement('p');
      p.textContent = detail;
      label.push(p);
    }
    const interior = interiorSrc
      ? makeImg(interiorSrc, `${name} interior`.trim(), document)
      : '';
    cells.push([thumb, label.length ? label : '', interior, '']);
  });

  if (!cells.length && composite) {
    const name = cleanText(root.querySelector('.fdp__mobile-interior-text h3'));
    cells.push(['', name, makeImg(composite.getAttribute('src'), usableAlt(composite.getAttribute('alt')) || name, document), '']);
  }
  if (!cells.length) cells.push(['', '', '', '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'decor-selector', cells });
  element.replaceWith(block);
}
