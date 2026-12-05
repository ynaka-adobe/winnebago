/* eslint-disable */
/* global WebImporter */

/**
 * model-listing parser.
 * Block contract (blocks/model-listing/README.md, model-listing.js):
 *   optional config rows (2 cells): Page Size | n, Load More | label
 *   one row per card: image | body | specs | filter tags
 *     image  = main photo (+ model thumbnail on floorplan cards)
 *     body   = h3 name, p type, p description, p "Starting at $price", p CTA link
 *     specs  = "Key: Value" paragraphs shown on the card (Sleeps: 3, Length: 15' 11")
 *     tags   = hidden "Key: value" paragraphs used by model-filters (Class: Class A)
 * Variants:
 *   models  -> model cards (.result__result-card without .result__floorplan-card)
 *   default -> floorplan cards (.result__floorplan-card: specs, description, compare box)
 * Source shapes (instances disagree on direct-child count, so every part is optional):
 *   - div.fmr__models-result (4 children: mobile tabs, header bar, div.grid cards, load more)
 *   - #FmrContainer (1 child wrapping filters + results) -> narrowed to .fmr__models-result
 * The header bar (.filters__header-button-container) and the filter panel
 * (.fmr__filters) inside the mapped element are not separately mapped on these pages,
 * so they are emitted as listing-toolbar / model-filters (sidebar) blocks before this
 * block, using those parsers. Cards are iterated on the stable .result__result-card
 * wrapper; the mobile duplicate tabs, results count and Filter trigger are UI chrome.
 */
import parseModelFilters from './model-filters.js';
import parseListingToolbar from './listing-toolbar.js';

const ORIGIN = 'https://www.winnebago.com';

// run a sibling parser on a detached node and return the block(s) it produced
function subBlock(node, parser, document) {
  if (!node) return [];
  const holder = document.createElement('div');
  holder.append(node);
  parser(node, { document });
  return Array.from(holder.childNodes);
}

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function text(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function img(src, document) {
  if (!src || !src.getAttribute('src')) return null;
  // GetImage.ashx with an empty Image= param only renders the placeholder
  if (/[?&]Image=(&|$)/i.test(src.getAttribute('src'))) return null;
  const out = document.createElement('img');
  out.src = absUrl(src.getAttribute('src'));
  out.alt = (src.getAttribute('alt') || '').trim();
  return out;
}

function para(content, document) {
  const p = document.createElement('p');
  if (typeof content === 'string') p.textContent = content;
  else p.append(content);
  return p;
}

export default function parse(element, { document }) {
  // conditional root: results column itself, or a wrapper that contains it
  let root = element;
  if (!element.matches('.fmr__models-result')) {
    root = element.querySelector('.fmr__models-result') || element;
  }

  // companion blocks (filter panel first, then the view/sort bar), in source order
  const companions = [
    ...subBlock(element.querySelector('.fmr__filters'), parseModelFilters, document),
    ...subBlock(root.querySelector('.filters__header-button-container'), parseListingToolbar, document),
  ];

  const items = Array.from(root.querySelectorAll('.result__result-card'));
  const isFloorplans = items.some((card) => card.classList.contains('result__floorplan-card'));

  const cells = [];

  // optional config rows (load-more button only exists when results are paged)
  const loadMore = root.querySelector('#fmr__load-more, .btn--load-more');
  if (loadMore && items.length) {
    // exactly two cells: model-listing.js only reads 2-cell rows as config
    cells.push(['Page Size', String(items.length)]);
    cells.push(['Load More', text(loadMore) || 'Load More']);
  }

  items.forEach((card) => {
    // image cell
    const imageCell = [];
    const main = img(card.querySelector('img.result-card__main-image'), document);
    if (main) imageCell.push(main);
    if (isFloorplans) {
      const thumb = img(card.querySelector('img.result-card__thumbnail-image'), document);
      if (thumb) imageCell.push(thumb);
    }

    // body cell
    const body = [];
    const name = text(card.querySelector('.result-card__model-name'));
    const cardLink = card.querySelector('a.view-model-button[href]')
      || card.querySelector('a.result__floorplan-card--link[href]')
      || card.querySelector('a[href]');
    const href = cardLink ? absUrl(cardLink.getAttribute('href')) : '';
    if (name) {
      const h3 = document.createElement('h3');
      h3.textContent = name;
      body.push(h3);
    }
    const parentName = text(card.querySelector('.result-card__parent-name'));
    const group = text(card.querySelector('.result-card__group'));
    const type = isFloorplans && parentName ? [parentName, group].filter(Boolean).join(' ') : group;
    if (type) body.push(para(type, document));
    const description = text(card.querySelector('.result-card__description'));
    if (description) body.push(para(description, document));
    const price = text(card.querySelector('.price-block__price'));
    if (price) {
      // a status such as "Coming Soon" takes no "Starting at" lead
      const lead = text(card.querySelector('.price-block__starting-at')) || (/\d/.test(price) ? 'Starting at' : '');
      body.push(para(lead ? `${lead} ${price}` : price, document));
    }
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = text(card.querySelector('a.view-model-button')) || 'View Details';
      body.push(para(a, document));
    }

    // optional specs cell (floorplan cards: Sleeps / Length)
    const specs = [];
    card.querySelectorAll('.result__result-card-data-wrapper > div').forEach((spec) => {
      const label = text(spec.querySelector('.result-card__data-label'));
      const value = text(spec.querySelector('.result-card__data-number'));
      if (label && value) specs.push(para(`${label}: ${value}`, document));
    });

    // optional hidden filter tags (matched by model-filters checkbox groups)
    const tags = [];
    if (group) tags.push(para(`Class: ${group}`, document));
    if (isFloorplans && parentName) tags.push(para(`Model: ${parentName}`, document));

    if (!imageCell.length && !body.length) return;
    cells.push([imageCell, body, specs, tags]);
  });

  if (!cells.length) cells.push(['', '', '', '']);

  // product floorplans tab (#Block__Floorplans .pdp__floorplans): plain floorplan tiles on the
  // tab's grey band, no compare box
  const isTab = root.matches('.pdp__floorplans');
  if (isTab) cells.unshift(['Compare', 'none']);

  let name = isFloorplans ? 'model-listing' : 'model-listing (models)';
  if (isTab) name = 'model-listing (tab)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(...companions, block);
}
