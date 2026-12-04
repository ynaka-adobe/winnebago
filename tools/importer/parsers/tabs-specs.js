/* eslint-disable */
/* global WebImporter */

/**
 * tabs-specs parser.
 * Block contract (blocks/tabs-specs/tabs-specs.js): one row per tab,
 * [tab label | panel]. Panel spec list items render as label/value pairs only
 * when written as "Label: Value" or "<strong>Label</strong> Value".
 * Panels are written inline (the block's optional /fragments/ link panel is
 * not used: spec sheets are page-specific).
 * Source: div.fdp__specifications-container
 *  - .fdp_specifications-button-row (desktop selector button text) = tab label
 *  - following section.fdp__specifications-content-mobile = panel
 *    - .fdp__specifications-measures-row -> <li><strong>Label</strong> Value</li>
 *    - <div>/<p> lines split on <br> -> <li> feature items
 *    - prose <p> without <br> -> kept as <p>
 *    - non-empty title footnote -> trailing <p>
 * Fallback (other catalog instances, e.g. product description): one
 * 'horizontal' tab holding the rich text.
 */
const ORIGIN = 'https://www.winnebago.com';
const BUTTON_TARGETS = [
  { test: /brochure/i, href: '/brochure-request' },
  { test: /quote|dealer/i, href: '/shopping-tools/locate-a-dealer' },
];

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

const INLINE_OK = new Set(['STRONG', 'B', 'EM', 'I', 'SUP', 'SUB', 'A', 'U', 'CODE']);

// copy inline content, keeping only semantic inline tags
function appendInline(target, node, document) {
  if (node.nodeType === 3) {
    target.append(document.createTextNode(node.textContent.replace(/ /g, ' ')));
    return;
  }
  if (node.nodeType !== 1) return;
  if (node.tagName === 'I' && /\bfa[srb]?\b/.test(node.className || '')) return; // icon font
  if (INLINE_OK.has(node.tagName)) {
    const el = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === 'A') el.href = absUrl(node.getAttribute('href'));
    node.childNodes.forEach((c) => appendInline(el, c, document));
    target.append(el);
  } else {
    node.childNodes.forEach((c) => appendInline(target, c, document));
  }
}

function trimEdges(el) {
  while (el.firstChild && el.firstChild.nodeType === 3 && !el.firstChild.textContent.trim()) el.firstChild.remove();
  while (el.lastChild && el.lastChild.nodeType === 3 && !el.lastChild.textContent.trim()) el.lastChild.remove();
  if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = el.firstChild.textContent.replace(/^\s+/, '');
  if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = el.lastChild.textContent.replace(/\s+$/, '');
}

// split an element's inline content on <br> into <li> items
function linesOf(el, document) {
  const items = [];
  let li = document.createElement('li');
  const flush = () => {
    trimEdges(li);
    if (cleanText(li)) items.push(li);
    li = document.createElement('li');
  };
  const walk = (node) => {
    node.childNodes.forEach((c) => {
      if (c.nodeType === 1 && c.tagName === 'BR') flush();
      else if (c.nodeType === 1 && /^(DIV|P|SECTION)$/.test(c.tagName)) { flush(); walk(c); flush(); }
      else appendInline(li, c, document);
    });
  };
  walk(el);
  flush();
  return items;
}

function buildPanel(section, document, footnote) {
  const out = [];
  let list = null;
  const pushLi = (li) => {
    // a bold-only line ("Optional Equipment:") is a sub-heading, not a spec item
    const kids = Array.from(li.childNodes).filter((c) => c.nodeType === 1 || c.textContent.trim());
    if (kids.length === 1 && kids[0].nodeType === 1 && /^(STRONG|B)$/.test(kids[0].tagName)) {
      list = null;
      const p = document.createElement('p');
      p.append(...li.childNodes);
      out.push(p);
      return;
    }
    if (!list) {
      list = document.createElement('ul');
      out.push(list);
    }
    list.append(li);
  };
  const endList = () => { list = null; };

  Array.from(section.childNodes).forEach((node) => {
    if (node.nodeType === 3) {
      const t = node.textContent.replace(/[\s ]+/g, ' ').trim();
      if (t) {
        const li = document.createElement('li');
        li.textContent = t;
        pushLi(li);
      }
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.matches('.fdp__specifications-measures-row')) {
      const label = cleanText(node.querySelector('.fdp__specifications-measures-label'));
      const value = cleanText(node.querySelector('.fdp__specifications-measures-value'));
      if (!label && !value) return;
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = label;
      li.append(strong, document.createTextNode(` ${value}`));
      pushLi(li);
      return;
    }
    if (/^(UL|OL)$/.test(node.tagName)) {
      endList();
      const l = document.createElement(node.tagName.toLowerCase());
      Array.from(node.querySelectorAll(':scope > li')).forEach((src) => {
        const li = document.createElement('li');
        src.childNodes.forEach((c) => appendInline(li, c, document));
        trimEdges(li);
        if (cleanText(li)) l.append(li);
      });
      if (l.children.length) out.push(l);
      return;
    }
    if (/^H[1-6]$/.test(node.tagName)) {
      endList();
      if (cleanText(node)) {
        const h = document.createElement(node.tagName.toLowerCase());
        h.textContent = cleanText(node);
        out.push(h);
      }
      return;
    }
    if (node.tagName === 'P' && !node.querySelector('br')) {
      if (!cleanText(node)) return;
      endList();
      const p = document.createElement('p');
      node.childNodes.forEach((c) => appendInline(p, c, document));
      trimEdges(p);
      out.push(p);
      return;
    }
    linesOf(node, document).forEach(pushLi);
  });

  if (footnote) {
    const p = document.createElement('p');
    p.textContent = footnote;
    out.push(p);
  }
  return out;
}

function tabLabel(row) {
  const el = row.querySelector('.fdp__specifications-selector-desktop .fdp__specification-button-text')
    || row.querySelector('.fdp__specification-button-text')
    || row.querySelector('button')
    || row;
  return cleanText(el);
}

function specTabs(container, document) {
  const cells = [];
  const rows = Array.from(container.querySelectorAll('.fdp_specifications-button-row'));
  rows.forEach((row) => {
    const label = tabLabel(row);
    if (!label) return;
    // panel: the section after this button row (before the next row), else via aria-controls
    let section = null;
    let footnote = '';
    let n = row.nextElementSibling;
    while (n && !n.matches('.fdp_specifications-button-row')) {
      if (n.matches('[id^="fdp__specifications-title-footnote"]')) footnote = cleanText(n);
      if (n.matches('section, [id^="fdp__specifications-content-"]')) { section = n; break; }
      n = n.nextElementSibling;
    }
    if (!section) {
      const mobileBtn = row.querySelector('.fdp__specifications-selector-mobile [aria-controls]');
      const id = mobileBtn && mobileBtn.getAttribute('aria-controls');
      if (id) section = container.querySelector(`[id="${id}"]`);
    }
    const panel = section ? buildPanel(section, document, footnote) : [];
    cells.push([label, panel.length ? panel : '']);
  });
  return cells;
}

function fallbackTab(element, document) {
  const content = [];
  const heading = element.querySelector('h1, h2, h3, h4, h5, h6');
  const blocks = Array.from(element.querySelectorAll('p, ul, ol, h2, h3, h4, h5, h6'))
    .filter((el) => !(el.parentElement && el.parentElement.closest('p, ul, ol')) && cleanText(el));
  if (blocks.length) {
    blocks.forEach((el) => {
      if (el === heading) return;
      const n = document.createElement(el.tagName.toLowerCase());
      if (/^(UL|OL)$/.test(el.tagName)) {
        Array.from(el.querySelectorAll(':scope > li')).forEach((src) => {
          const li = document.createElement('li');
          src.childNodes.forEach((c) => appendInline(li, c, document));
          n.append(li);
        });
      } else {
        el.childNodes.forEach((c) => appendInline(n, c, document));
      }
      content.push(n);
    });
  } else {
    // loose text inside the description container
    const host = element.querySelector('#shopping-tools__custom-anchor-target')
      || element.querySelector('.product-description .grid > .paragraph-container') || element;
    const text = Array.from(host.childNodes).filter((c) => c.nodeType === 3)
      .map((c) => c.textContent).join(' ').replace(/[\s ]+/g, ' ').trim();
    if (text) {
      const p = document.createElement('p');
      p.textContent = text;
      content.push(p);
    }
  }
  Array.from(element.querySelectorAll('button, a.btn')).forEach((b) => {
    const label = cleanText(b);
    if (!label) return;
    let href = b.tagName === 'A' ? b.getAttribute('href') : '';
    if (!href) {
      const t = BUTTON_TARGETS.find((x) => x.test.test(label));
      href = t ? t.href : '';
    }
    if (!href) return;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = absUrl(href);
    a.textContent = label;
    p.append(a);
    content.push(p);
  });
  const label = heading ? cleanText(heading) : 'Overview';
  return [[label, content.length ? content : '']];
}

/**
 * Variant `horizontal` (owners / GoLife Perks): div.tabbed-content with an
 * h2 and ul.tabs-list > li.tabs-list--tab buttons (repeating unit li, vs.
 * div.fdp_specifications-button-row for spec sheets); the panels are a
 * JS-driven cart form not present in the markup. One row per button:
 * [label | panel], the panel being the button's aria-label description
 * (falls back to the label so the mandatory tab content cell is never
 * empty). The h2 is kept as default content right before the block.
 */
function buttonTabs(element, document) {
  const cells = [];
  element.querySelectorAll('.tabs-list > li, .tabs-list--tab').forEach((tab, i, all) => {
    if (Array.prototype.indexOf.call(all, tab) !== i) return;
    const btn = tab.querySelector('button, a') || tab;
    const label = cleanText(btn);
    if (!label) return;
    const panel = document.createElement('p');
    panel.textContent = ((btn.getAttribute && btn.getAttribute('aria-label')) || '').trim() || label;
    cells.push([label, panel]);
  });
  return cells;
}

export default function parse(element, { document }) {
  const tabbed = element.matches('.tabbed-content') ? element : element.querySelector('.tabbed-content');
  if (tabbed && !element.querySelector('.fdp__specifications-container')) {
    const cells = buttonTabs(tabbed, document);
    if (cells.length) {
      const heading = tabbed.querySelector('.tabbed-content-tabs > h1, .tabbed-content-tabs > h2, .tabbed-content-tabs > h3');
      if (heading && cleanText(heading)) {
        const h = document.createElement(heading.tagName.toLowerCase());
        h.textContent = cleanText(heading);
        element.before(h);
      }
      const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-specs (horizontal)', cells });
      element.replaceWith(block);
      return;
    }
  }

  const container = element.matches('.fdp__specifications-container')
    ? element
    : element.querySelector('.fdp__specifications-container');

  let cells = container ? specTabs(container, document) : [];
  let name = 'tabs-specs';
  if (!cells.length) {
    cells = fallbackTab(element, document);
    name = 'tabs-specs (horizontal)';
  }

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
