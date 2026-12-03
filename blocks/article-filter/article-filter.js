/*
 * article-filter: dropdown filters for an article listing.
 * Each row is one filter:
 *   cell 1: placeholder / label (e.g. "Category", "2026")
 *   cell 2: options, as a list or comma-separated text; linked options
 *           navigate to their link when chosen; a bold option is the
 *           current one when no option links to this page
 *   cell 3 (optional): query parameter name (default: label as a slug)
 * Unlinked choices filter card items on the page (cards blocks, `li`
 * whose text or data-<param> matches), sync the value to the URL query,
 * and dispatch a bubbling `article-filter:change` event.
 */
function toSlug(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function readOptions(cell) {
  if (!cell) return [];
  const items = cell.querySelectorAll('li');
  if (items.length) {
    return [...items].map((li) => {
      const a = li.querySelector('a');
      const current = !!li.querySelector('strong, b');
      return { label: li.textContent.trim(), href: a ? a.href : '', current };
    });
  }
  const links = cell.querySelectorAll('a');
  if (links.length) return [...links].map((a) => ({ label: a.textContent.trim(), href: a.href }));
  return cell.textContent.split(',').map((t) => ({ label: t.trim(), href: '' })).filter((o) => o.label);
}

function getItems(block) {
  const main = block.closest('main') || document;
  return [...main.querySelectorAll('[class*="cards"] > ul > li')]
    .filter((li) => !block.contains(li));
}

function applyFilters(block, selects) {
  const active = selects.filter((s) => s.value);
  getItems(block).forEach((item) => {
    const text = item.textContent.toLowerCase();
    const match = active.every((s) => {
      const data = item.dataset[s.name];
      const value = s.value.toLowerCase();
      return data ? data.toLowerCase() === value : text.includes(value);
    });
    item.hidden = !match;
  });
  const url = new URL(window.location.href);
  selects.forEach((s) => {
    if (s.value) url.searchParams.set(s.name, s.value);
    else url.searchParams.delete(s.name);
  });
  window.history.replaceState(null, '', url.href);
  block.dispatchEvent(new CustomEvent('article-filter:change', {
    bubbles: true,
    detail: Object.fromEntries(selects.map((s) => [s.name, s.value])),
  }));
}

export default function decorate(block) {
  const form = document.createElement('form');
  form.className = 'article-filter-form';
  form.addEventListener('submit', (e) => e.preventDefault());
  const params = new URLSearchParams(window.location.search);
  const selects = [];

  [...block.children].forEach((row, i) => {
    const [labelCell, optionsCell, paramCell] = [...row.children];
    if (!labelCell) return;
    const label = labelCell.textContent.trim();
    const options = readOptions(optionsCell);
    const name = toSlug(paramCell ? paramCell.textContent : label) || `filter-${i + 1}`;
    const id = `article-filter-${name}-${i}`;

    const wrap = document.createElement('div');
    wrap.className = 'article-filter-field';
    const lbl = document.createElement('label');
    lbl.setAttribute('for', id);
    lbl.className = 'article-filter-label';
    lbl.textContent = label;

    const select = document.createElement('select');
    select.id = id;
    select.name = name;
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = label;
    select.append(placeholder);
    const here = window.location.pathname.replace(/\/$/, '');
    const matched = options.find((o) => o.href && new URL(o.href).pathname.replace(/\/$/, '') === here);
    options.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.label;
      opt.textContent = o.label;
      if (o.href) opt.dataset.href = o.href;
      // current option: the link to this page, else the authored bold option
      if (matched ? o === matched : o.current) opt.selected = true;
      select.append(opt);
    });
    if (params.has(name)) select.value = params.get(name);

    select.addEventListener('change', () => {
      const href = select.selectedOptions[0]?.dataset.href;
      if (href) {
        window.location.href = href;
        return;
      }
      applyFilters(block, selects);
    });

    wrap.append(lbl, select);
    form.append(wrap);
    selects.push(select);
  });

  block.replaceChildren(form);
  const local = selects.filter((s) => !s.selectedOptions[0]?.dataset.href);
  if (local.some((s) => s.value)) {
    // wait for sibling blocks to decorate before filtering
    window.setTimeout(() => applyFilters(block, local), 0);
  }
}
