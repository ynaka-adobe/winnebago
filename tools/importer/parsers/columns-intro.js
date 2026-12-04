/* eslint-disable */
/* global WebImporter */

/**
 * columns-intro parser.
 * Block contract (blocks/columns-intro/README.md): one row, two cells:
 * [tagline (short heading or bold paragraph) | body (description, "Starting at" price
 * paragraph, italic-only disclaimer paragraph, CTA links in link-only paragraphs)].
 * Source: section.floorplan-overview (model / series pages,
 * #Block__PageContentRow > div:nth-child(7)):
 *  - first .elastic-product-description-paragraphs -> tagline (bold one-liner)
 *  - next .elastic-product-description-paragraphs   -> body paragraphs (empty ones dropped,
 *    font-size spans unwrapped, strong/em/sup/links kept)
 *  - .cta-container buttons: "Get a quote" opens a JS modal on the source and becomes a
 *    link to the dealer locator; buttons with a real href are kept; other JS-only buttons
 *    (e.g. "Stay informed", a script-driven form) have no destination and are dropped.
 */
const ORIGIN = 'https://www.winnebago.com';
const BUTTON_TARGETS = [
  { test: /quote|dealer/i, href: '/shopping-tools/locate-a-dealer' },
  { test: /brochure/i, href: '/brochure-request' },
  { test: /inventory/i, href: '/inventory' },
];
const INLINE_OK = new Set(['STRONG', 'B', 'EM', 'I', 'SUP', 'SUB', 'A', 'U', 'BR']);

function absUrl(href) {
  if (!href) return '';
  if (/^(mailto:|tel:)/i.test(href)) return href;
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function appendInline(target, node, document) {
  if (node.nodeType === 3) {
    target.append(document.createTextNode(node.textContent.replace(/ /g, ' ')));
    return;
  }
  if (node.nodeType !== 1) return;
  if (/^(SCRIPT|STYLE)$/.test(node.tagName)) return;
  if (node.tagName === 'I' && /\bfa[srb]?\b/.test(node.className || '')) return;
  if (INLINE_OK.has(node.tagName)) {
    const el = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') || '';
      if (!href || /^javascript:/i.test(href)) {
        node.childNodes.forEach((c) => appendInline(target, c, document));
        return;
      }
      el.href = absUrl(href);
    }
    node.childNodes.forEach((c) => appendInline(el, c, document));
    target.append(el);
  } else {
    node.childNodes.forEach((c) => appendInline(target, c, document));
  }
}

function trimEdges(el) {
  if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = el.firstChild.textContent.replace(/^\s+/, '');
  if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = el.lastChild.textContent.replace(/\s+$/, '');
}

function inlineCopy(src, tag, document) {
  const el = document.createElement(tag);
  src.childNodes.forEach((c) => appendInline(el, c, document));
  trimEdges(el);
  return el;
}

function ctaLink(a, document) {
  const label = cleanText(a);
  if (!label) return null;
  const raw = a.getAttribute('href') || '';
  let href = raw && !/^(javascript:|#$)/i.test(raw) ? absUrl(raw) : '';
  if (!href) {
    const target = BUTTON_TARGETS.find((t) => t.test.test(label));
    if (!target) return null;
    href = absUrl(target.href);
  }
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = href;
  link.textContent = label.charAt(0) + label.slice(1).toLowerCase();
  p.append(link);
  return p;
}

// block content of one description group: paragraphs, lists and headings (CTAs excluded)
function groupContent(group, document) {
  const out = [];
  group.querySelectorAll('p, ul, ol, h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (el.closest('.cta-container')) return;
    if (el.parentElement && el.parentElement.closest('p, ul, ol, h1, h2, h3, h4, h5, h6')) return;
    if (!cleanText(el)) return;
    if (/^(UL|OL)$/.test(el.tagName)) {
      const list = document.createElement(el.tagName.toLowerCase());
      el.querySelectorAll(':scope > li').forEach((li) => {
        if (cleanText(li)) list.append(inlineCopy(li, 'li', document));
      });
      if (list.children.length) out.push(list);
      return;
    }
    if (/^H[1-6]$/.test(el.tagName)) {
      out.push(inlineCopy(el, el.tagName.toLowerCase(), document));
      return;
    }
    out.push(...splitDisclaimer(inlineCopy(el, 'p', document), document));
  });
  return out;
}

// "Starting at $25,130*<br><br><em>*MSRP shown in USD…</em>": the italic-only line after a
// <br> becomes its own paragraph so the block styles it as the disclaimer.
function splitDisclaimer(p, document) {
  if (!p.querySelector('br')) return [p];
  const segments = [[]];
  Array.from(p.childNodes).forEach((n) => {
    if (n.nodeType === 1 && n.tagName === 'BR') segments.push([]);
    else segments[segments.length - 1].push(n);
  });
  const isItalic = (seg) => {
    const kids = seg.filter((n) => n.nodeType === 1 || n.textContent.trim());
    return kids.length > 0 && kids.every((n) => n.nodeType === 1 && /^(EM|I)$/.test(n.tagName));
  };
  if (!segments.some(isItalic)) return [p];
  const out = [];
  let current = null;
  segments.forEach((seg) => {
    const hasText = seg.some((n) => n.textContent.trim());
    if (!hasText) return;
    if (isItalic(seg)) {
      const d = document.createElement('p');
      d.append(...seg);
      trimEdges(d);
      out.push(d);
      current = null;
      return;
    }
    if (current) current.append(document.createElement('br'));
    else {
      current = document.createElement('p');
      out.push(current);
    }
    current.append(...seg);
    trimEdges(current);
  });
  return out;
}

export default function parse(element, { document }) {
  let groups = Array.from(element.querySelectorAll('.elastic-product-description-paragraphs'))
    .filter((g) => cleanText(g));
  if (!groups.length) {
    groups = Array.from(element.querySelectorAll('.paragraph-container__body--padding-default'))
      .filter((g) => cleanText(g));
  }
  if (!groups.length) groups = [element];

  // the first group is the tagline when it is a short one-liner and more content follows
  let tagline = [];
  let bodyGroups = groups;
  const first = groupContent(groups[0], document);
  if (groups.length > 1 && first.length && first.length <= 2 && cleanText(groups[0]).length <= 160) {
    tagline = first.map((el) => {
      if (el.tagName !== 'P' || el.querySelector('strong, b')) return el;
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.append(...el.childNodes);
      p.append(strong);
      return p;
    });
    bodyGroups = groups.slice(1);
  }

  const body = [];
  bodyGroups.forEach((g) => body.push(...groupContent(g, document)));
  const seen = new Set();
  element.querySelectorAll('.cta-container a, .cta-container button').forEach((a) => {
    const p = ctaLink(a, document);
    if (!p) return;
    const key = p.textContent.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    body.push(p);
  });

  const cells = [[tagline.length ? tagline : '', body.length ? body : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-intro', cells });
  element.replaceWith(block);
}
