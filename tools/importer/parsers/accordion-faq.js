/* eslint-disable */
/* global WebImporter */

/**
 * accordion-faq parser.
 * Block contract (blocks/accordion-faq/README.md, library "Accordion"): one row per
 * item, 2 cells: [question (title) | answer rich text (content)].
 * Source: #FaqAccordeonWrapper > div.accordeon-item (factory-tour FAQ pages):
 *  - question: .show-content span text (next to the +/- toggle button)
 *  - answer: .faq-answer-wrapper rich text (hidden on the source until opened)
 * The catalog maps each .accordeon-item (or its question bar) as its own instance: each
 * becomes a one-row block and winnebago-cleanup joins neighbouring accordion-faq tables
 * (as for cards-category / table-comparison). A wrapper (#FaqAccordeonWrapper) passed
 * directly yields every item in one block.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  if (/^(mailto:|tel:|#)/i.test(href)) return href;
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function cleanNode(node) {
  [node, ...node.querySelectorAll('*')].forEach((n) => {
    Array.from(n.attributes).forEach((attr) => {
      const keep = (n.tagName === 'A' && attr.name === 'href')
        || (n.tagName === 'IMG' && (attr.name === 'src' || attr.name === 'alt'));
      if (!keep) n.removeAttribute(attr.name);
    });
  });
  node.querySelectorAll('a[href]').forEach((a) => { a.setAttribute('href', absUrl(a.getAttribute('href'))); });
  node.querySelectorAll('img[src]').forEach((img) => { img.setAttribute('src', absUrl(img.getAttribute('src'))); });
  return node;
}

// Rich answer content: block-level children kept (p, lists, headings, tables, images);
// loose inline text is wrapped in a paragraph.
function answerContent(root, document) {
  const out = [];
  let loose = null;
  const flush = () => {
    if (loose && (cleanText(loose) || loose.querySelector('img'))) out.push(cleanNode(loose));
    loose = null;
  };
  const walk = (parent) => {
    Array.from(parent.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        if (!n.textContent.trim()) return;
        if (!loose) loose = document.createElement('p');
        loose.append(n.cloneNode());
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (/^(SCRIPT|STYLE|BUTTON|NOSCRIPT)$/.test(tag)) return;
      if (/^(P|UL|OL|H[1-6]|TABLE|BLOCKQUOTE)$/.test(tag)) {
        flush();
        if (!cleanText(n) && !n.querySelector('img')) return;
        out.push(cleanNode(n.cloneNode(true)));
        return;
      }
      if (tag === 'IMG') {
        flush();
        const p = document.createElement('p');
        p.append(cleanNode(n.cloneNode(true)));
        out.push(p);
        return;
      }
      if (tag === 'BR') {
        if (loose) loose.append(document.createElement('br'));
        return;
      }
      if (/^(DIV|SECTION|ARTICLE)$/.test(tag)) {
        flush();
        walk(n);
        flush();
        return;
      }
      if (!loose) loose = document.createElement('p');
      loose.append(n.cloneNode(true));
    });
  };
  walk(root);
  flush();
  return out;
}

function parseItem(item, document) {
  const label = item.querySelector('.show-content') || item.querySelector('span, h2, h3, h4, strong');
  const question = cleanText(label);
  const answerRoot = item.querySelector('.faq-answer-wrapper');
  const answer = answerRoot ? answerContent(answerRoot, document) : [];
  if (!question && !answer.length) return null;
  return [question, answer.length ? answer : ''];
}

// Ant Design collapse (React apps under #root, e.g. the parts catalog model-year list
// .searchBox2-contentDiv > .ant-collapse > .ant-collapse-item): dark stacked rows with a
// chevron -> 'accordion-faq (blue)'. Same 2-cell rows: title = header text (arrow icon
// dropped); content = .ant-collapse-content-box when rendered (the source loads it on
// open, so it is usually empty and the cell stays empty). Repeating unit here is
// div.ant-collapse-item; the DynamicWeb FAQ path below keeps div.accordeon-item.
function antCollapseCells(element, document) {
  const items = element.matches('.ant-collapse-item')
    ? [element]
    : Array.from(element.querySelectorAll('.ant-collapse-item'))
      .filter((it) => !it.parentElement.closest('.ant-collapse-item'));
  return items.map((it) => {
    const header = it.querySelector(':scope > .ant-collapse-header') || it.querySelector('.ant-collapse-header');
    let question = '';
    if (header) {
      const h = header.cloneNode(true);
      h.querySelectorAll('.anticon, svg, [role="img"]').forEach((n) => n.remove());
      question = cleanText(h);
    }
    const box = it.querySelector('.ant-collapse-content-box');
    const answer = box ? answerContent(box, document) : [];
    if (!question && !answer.length) return null;
    return [question, answer.length ? answer : ''];
  }).filter(Boolean);
}

export default function parse(element, { document }) {
  if (!element.closest('.accordeon-item')
    && (element.matches('.ant-collapse, .ant-collapse-item') || element.querySelector('.ant-collapse-item'))) {
    const antCells = antCollapseCells(element, document);
    if (antCells.length) {
      const antBlock = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq (blue)', cells: antCells });
      element.replaceWith(antBlock);
      return;
    }
  }

  // A single item (or its question bar) becomes a one-row block; the cleanup transformer
  // joins neighbouring accordion-faq tables into one block. A wrapper yields every item.
  const own = element.closest('.accordeon-item');
  const target = own || element;
  const items = own
    ? [own]
    : Array.from(element.querySelectorAll('.accordeon-item'))
      .filter((it) => !it.parentElement.closest('.accordeon-item'));

  const cells = items.map((it) => parseItem(it, document)).filter(Boolean);
  if (!cells.length) cells.push(['', '']);
  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });
  target.replaceWith(block);
}
