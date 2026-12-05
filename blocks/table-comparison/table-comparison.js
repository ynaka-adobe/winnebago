/*
 * Table Comparison Block
 * Authored rows become a semantic table.
 * - The first row is the header row when it looks like one (no check marks and
 *   no multi-paragraph label). `no-header` forces a header-less table.
 * - Body rows repeating the header row text are dropped (import artifact).
 * - A label cell with several paragraphs: the first is the feature title,
 *   the rest its description.
 * - A cell containing only a check mark (✓, ✔, yes, check) is flagged for styling.
 * - A header row starting with "Details" and plain values is a product spec
 *   table (.table-comparison-specs).
 * Options: grey, dark (header styles).
 */

const CHECK_TOKENS = ['✓', '✔', '✔️', 'yes', 'check'];
const MORE_TOKENS = ['[read more]', 'read more'];

const isCheck = (col) => CHECK_TOKENS.includes(col.textContent.trim().toLowerCase());

function looksLikeHeader(row) {
  const cols = [...row.children];
  if (!cols.length || cols.some(isCheck)) return false;
  return cols[0].querySelectorAll('p').length < 2;
}

function decorateLabel(cell) {
  const paras = [...cell.querySelectorAll('p')];
  if (paras.length < 2) return;
  cell.classList.add('table-comparison-feature');
  paras.forEach((p, i) => {
    if (MORE_TOKENS.includes(p.textContent.trim().toLowerCase())) {
      p.classList.add('table-comparison-more');
    } else {
      p.classList.add(i === 0 ? 'table-comparison-title' : 'table-comparison-desc');
    }
  });
}

export default function decorate(block) {
  const rows = [...block.children];
  const header = !block.classList.contains('no-header') && rows.length > 0
    && looksLikeHeader(rows[0]);
  const headerText = header ? rows[0].textContent.replace(/\s+/g, ' ').trim() : null;

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  if (header) table.append(thead);
  table.append(tbody);

  let cols = 0;
  rows.forEach((child, i) => {
    const isHeader = header && i === 0;
    if (!isHeader && headerText
      && child.textContent.replace(/\s+/g, ' ').trim() === headerText) return;
    const row = document.createElement('tr');
    (isHeader ? thead : tbody).append(row);
    cols = Math.max(cols, child.children.length);
    [...child.children].forEach((col, c) => {
      const cell = document.createElement(isHeader ? 'th' : 'td');
      if (isHeader) cell.setAttribute('scope', 'col');
      cell.append(...col.childNodes);
      if (!isHeader && c === 0) {
        cell.classList.add('table-comparison-label');
        decorateLabel(cell);
      } else if (!isHeader && isCheck(cell)) {
        cell.classList.add('table-comparison-check');
      }
      row.append(cell);
    });
  });

  block.dataset.cols = cols;
  /* product spec table (header "Details" | model names, plain text values) */
  if (thead.querySelector('th')?.textContent.trim().toLowerCase() === 'details'
    && !table.querySelector('.table-comparison-feature, .table-comparison-check')) {
    block.classList.add('table-comparison-specs');
  }
  const wrapper = document.createElement('div');
  wrapper.className = 'table-comparison-scroll';
  wrapper.append(table);
  block.replaceChildren(wrapper);
}
