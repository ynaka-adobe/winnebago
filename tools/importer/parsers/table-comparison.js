/* eslint-disable */
/* global WebImporter */

/**
 * table-comparison parser.
 * Block contract (blocks/table-comparison/README.md): first row = header
 * cells; following rows = label cell + value cells (rich text, lists, check
 * marks). Options: grey, dark.
 * Source shapes:
 *  - spec tables (#WeightsMeasurements .accordeon-item > div.u-padding--lg):
 *    real <table>; thead th -> header row, tbody tr -> rows. Rows the site
 *    hides because they have no value (tr.u-hidden + empty value cells) are
 *    dropped when other rows carry values; when the captured table has no
 *    values at all, the label rows are kept so the spec list survives.
 *  - plan comparison accordion (Winnebago Connect):
 *    div.accordion-label (.column header cells)     -> 'table-comparison (grey)'
 *    div.accordion-content (.column feature + checks) -> 'table-comparison (dark)'
 *    Check-mark images become a check character (styled by the block).
 * Every row is padded to the widest row so the table stays rectangular.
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

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

// cell content: check images -> ✓, paragraphs/lists kept, other text flattened
function cellContent(src, document) {
  const imgs = Array.from(src.querySelectorAll('img'));
  if (!cleanText(src) && imgs.length) {
    const isCheck = imgs.some((i) => /check|tick/i.test(`${i.getAttribute('alt') || ''} ${i.getAttribute('src') || ''}`));
    if (isCheck) return '✓';
    return imgs.map((i) => {
      const img = document.createElement('img');
      img.src = absUrl(i.getAttribute('src'));
      img.alt = (i.getAttribute('alt') || '').trim();
      return img;
    });
  }
  const blocks = Array.from(src.querySelectorAll(':scope > p, :scope > ul, :scope > ol'));
  if (blocks.length > 1 || src.querySelector(':scope > ul, :scope > ol')) {
    return blocks.filter((b) => cleanText(b)).map((b) => {
      const n = b.cloneNode(true);
      n.removeAttribute('class');
      n.removeAttribute('style');
      n.querySelectorAll('[style],[class]').forEach((x) => { x.removeAttribute('style'); x.removeAttribute('class'); });
      n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
      return n;
    });
  }
  const link = src.querySelector('a[href]');
  if (link && cleanText(link) === cleanText(src)) {
    const a = document.createElement('a');
    a.href = absUrl(link.getAttribute('href'));
    a.textContent = cleanText(link);
    return a;
  }
  return cleanText(src);
}

function isEmpty(c) {
  return c === '' || (Array.isArray(c) && c.length === 0);
}

function fromTable(table, document) {
  const rows = [];
  const headCells = Array.from(table.querySelectorAll('thead tr:first-child > th, thead tr:first-child > td'));
  if (headCells.length) rows.push(headCells.map((c) => cleanText(c)));

  const bodyRows = Array.from(table.querySelectorAll('tbody > tr'))
    .concat(headCells.length ? [] : Array.from(table.querySelectorAll(':scope > tr')));
  const parsed = bodyRows.map((tr) => {
    const cells = Array.from(tr.children).map((c) => cellContent(c, document));
    const hasValue = cells.slice(1).some((c) => !isEmpty(c));
    return { cells, hasValue, hidden: /\bu-hidden\b/.test(tr.className) };
  }).filter((r) => r.cells.some((c) => !isEmpty(c)));
  const anyValues = parsed.some((r) => r.hasValue);
  parsed
    .filter((r) => !anyValues || r.hasValue || !r.hidden)
    .forEach((r) => rows.push(r.cells));
  return rows;
}

export default function parse(element, { document }) {
  let rows = [];
  let variant = '';

  const table = element.matches('table') ? element : element.querySelector('table');
  if (table) {
    rows = fromTable(table, document);
  } else {
    const colRows = Array.from(element.querySelectorAll('.accordion-content-column-flex'));
    const groups = colRows.length ? colRows : [element];
    groups.forEach((g) => {
      const cols = Array.from(g.querySelectorAll(':scope > .column'));
      if (cols.length) rows.push(cols.map((c) => cellContent(c, document)));
    });
    if (element.matches('.accordion-label') || element.querySelector('.accordion-content--col-labels')) variant = 'grey';
    else if (element.matches('.accordion-content') || element.closest('.accordion-content')) variant = 'dark';
  }

  if (!rows.length) rows.push(['']);
  const width = Math.max(...rows.map((r) => r.length));
  const cells = rows.map((r) => {
    const out = r.slice();
    while (out.length < width) out.push('');
    return out;
  });

  const name = variant ? `table-comparison (${variant})` : 'table-comparison';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
