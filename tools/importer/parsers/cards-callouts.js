/* eslint-disable */
/* global WebImporter */

/**
 * cards-callouts parser.
 * Block contract (blocks/cards-callouts/cards-callouts.js): 2 columns per row,
 * [icon image | body]. A body holding a plain label plus a nested list becomes
 * a disclosure (label toggles the list), e.g. "Previous Models".
 * Source: product-detail shopping-tool strip (.shopping-tool-wrapper items:
 * icon, button label, optional a.tool-link href, optional related-products select).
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

// helix-importer converts <img src="*.svg"> to :icon: spans; the project has no
// matching /icons, so keep SVG artwork as a real image by suffixing a query.
function imageUrl(src) {
  const url = absUrl(src);
  return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];

  let items = Array.from(element.querySelectorAll('.shopping-tool-wrapper'));
  if (!items.length) items = Array.from(element.querySelectorAll('.shopping-tool-link'));
  if (!items.length) items = Array.from(element.querySelectorAll('[class*="grid__col-sm-4"]'));

  items.forEach((item) => {
    // icon (first cell)
    const imgSrc = item.querySelector('img');
    let imageCell = '';
    if (imgSrc && imgSrc.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = imageUrl(imgSrc.getAttribute('src'));
      img.alt = imgSrc.getAttribute('alt') || '';
      imageCell = img;
    }

    // label
    const labelEl = item.querySelector('button, .btn, a.tool-link, a[href]');
    let label = cleanText(labelEl);
    if (!label) {
      const anyText = Array.from(item.querySelectorAll('p, span, a'))
        .map(cleanText).find(Boolean);
      label = anyText || '';
    }

    const body = [];
    const options = Array.from(item.querySelectorAll('select option'))
      .filter((o) => cleanText(o));

    if (options.length) {
      // disclosure: plain label + list of links
      const p = document.createElement('p');
      p.textContent = label;
      body.push(p);
      const ul = document.createElement('ul');
      options.forEach((o) => {
        const li = document.createElement('li');
        const target = o.getAttribute('data-detail-page')
          || o.getAttribute('data-brochure-archive-page-id')
          || o.getAttribute('data-url') || '';
        if (target) {
          const a = document.createElement('a');
          a.href = absUrl(target);
          a.textContent = cleanText(o);
          li.append(a);
        } else {
          li.textContent = cleanText(o);
        }
        ul.append(li);
      });
      body.push(ul);
    } else if (label) {
      const linkSrc = item.querySelector('a.tool-link[href], a[href]');
      let href = linkSrc ? linkSrc.getAttribute('href') : '';
      if (!href && /inventory/i.test(label)) href = '/inventory';
      const p = document.createElement('p');
      if (href) {
        const a = document.createElement('a');
        a.href = absUrl(href);
        a.textContent = label;
        p.append(a);
      } else {
        p.textContent = label;
      }
      body.push(p);
    }

    if (!imageCell && !body.length) return;
    cells.push([imageCell, body.length ? body : '']);
  });

  if (!cells.length) cells.push(['', '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-callouts', cells });
  element.replaceWith(block);
}
