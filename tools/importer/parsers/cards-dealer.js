/* eslint-disable */
/* global WebImporter */

/**
 * cards-dealer parser.
 * Block contract (blocks/cards-dealer/README.md): one row per dealer. The block accepts
 * either city | name | details cells or ONE cell with one paragraph per line in that
 * order; this parser writes the one-cell form (cards "no images" convention):
 *   <p>city</p> <p>dealer name (optional link)</p> <p>badge link</p>* <p>address</p>* <p>tel link</p>
 * Source: #Block__DealerDirectorySearchResults .dealer-results-container > div
 *   (p city, div > p name [+ .location-title a badge], p address, i.fa-phone + a[href^=tel:]).
 * The dealer name is not linked on the source; the card's dealer-data JSON carries the
 * dealer website ("company": "www.owascorv.com"), used as the name link when it is a hostname.
 */
const ORIGIN = 'https://www.winnebago.com';
const HOST_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;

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

function para(document, content) {
  const p = document.createElement('p');
  if (typeof content === 'string') p.textContent = content;
  else p.append(content);
  return p;
}

function link(document, href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  return a;
}

function website(card) {
  // dealer-data is JSON-ish (unescaped review text can break it): read the one field by regex
  const raw = card.getAttribute('dealer-data') || '';
  const m = raw.match(/"company"\s*:\s*"([^"]*)"/);
  const site = m ? m[1].trim() : '';
  if (!site || !HOST_RE.test(site)) return '';
  return /^https?:\/\//i.test(site) ? site : `https://${site}`;
}

function dealerLines(card, document) {
  const nameWrap = Array.from(card.children).find((c) => c.tagName === 'DIV');
  const directPs = Array.from(card.children).filter((c) => c.tagName === 'P');
  const lines = [];

  const cityText = directPs.length ? cleanText(directPs[0]) : '';
  const nameP = nameWrap ? nameWrap.querySelector('p') : null;
  const nameText = cleanText(nameP) || (card.getAttribute('dealer-name') || '').trim();
  if (!nameText) return lines;

  // the block reads line 1 as the city and line 2 as the name: keep both positions
  lines.push(para(document, cityText || ' '));
  const site = website(card);
  lines.push(para(document, site ? link(document, site, nameText) : nameText));

  // badges (Flying W Service Excellence Dealer) under the name
  if (nameWrap) {
    nameWrap.querySelectorAll('a').forEach((b) => {
      const t = cleanText(b);
      if (!t) return;
      const href = b.getAttribute('href') || '#';
      lines.push(para(document, link(document, href.startsWith('#') ? href : absUrl(href), t)));
    });
  }
  // address lines: direct <p> children after the city
  directPs.slice(1).forEach((p) => {
    const t = cleanText(p);
    if (t) lines.push(para(document, t));
  });
  // phone: the card's own tel link (not one inside the name wrapper)
  Array.from(card.querySelectorAll(':scope > a[href^="tel:"]')).forEach((tel) => {
    const t = cleanText(tel);
    if (t) lines.push(para(document, link(document, tel.getAttribute('href').replace(/\s+/g, ''), t)));
  });
  return lines;
}

export default function parse(element, { document }) {
  const root = element.querySelector('.dealer-results-container') || element;
  const cards = Array.from(root.querySelectorAll(':scope > div'))
    .filter((c) => c.querySelector('p'));

  const cells = [];
  cards.forEach((card) => {
    const lines = dealerLines(card, document);
    if (lines.length) cells.push([lines]);
  });

  // no dealers in this state / province: leave any message as default content
  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-dealer', cells });
  element.replaceWith(block);
}
