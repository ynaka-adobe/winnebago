/*
 * model-filters: authorable filter chips for the RV finder.
 * Each row is one chip. Cells (any order):
 *   - optional icon/image (picture or :icon:)
 *   - label; if the label is a link the chip is a plain link
 *   - optional filter value (plain text); defaults to the label
 * Toggle chips (no link) set aria-pressed and dispatch a bubbling
 * `model-filters:change` CustomEvent with { value, pressed, active[] }.
 */
function toValue(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/*
 * Facet options (price-range-inputs, collapsible-checkbox-list, sidebar) use
 * group rows instead of chips. Each row, two cells: label | values.
 *   - values is a list (ul/ol or one value per paragraph) -> collapsible checkbox group
 *   - values is a number -> one price input; consecutive number rows form a min/max range
 *   - a one-cell heading row -> panel title (sidebar); one-cell text/link row -> reset button
 * Every change dispatches the same bubbling `model-filters:change` event with
 * { filter, value, pressed, active[], filters: { group: [values] }, price: { min, max } }.
 */
const FACET_OPTIONS = ['price-range-inputs', 'collapsible-checkbox-list', 'sidebar'];

function parseNumber(text) {
  const n = Number.parseFloat(String(text).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

function listValues(cell) {
  const items = cell.querySelectorAll('li');
  const nodes = items.length ? [...items] : [...cell.querySelectorAll('p')];
  const texts = nodes.length ? nodes.map((n) => n.textContent) : cell.textContent.split(/\n|,/);
  return texts.map((t) => t.trim()).filter(Boolean);
}

function readFacetState(block) {
  const filters = {};
  block.querySelectorAll('.model-filters-checkbox input:checked').forEach((input) => {
    (filters[input.name] ||= []).push(input.value);
  });
  const price = {};
  block.querySelectorAll('.model-filters-price input').forEach((input) => {
    const n = parseNumber(input.value);
    if (n !== null) price[input.dataset.bound] = n;
  });
  return { filters, price };
}

function emitFacetChange(block, filter, value, pressed) {
  const { filters, price } = readFacetState(block);
  block.dispatchEvent(new CustomEvent('model-filters:change', {
    bubbles: true,
    detail: {
      filter, value, pressed, active: filters[filter] || [], filters, price,
    },
  }));
}

function buildCheckboxGroup(block, label, values, open) {
  const key = toValue(label);
  const group = document.createElement('details');
  group.className = 'model-filters-group';
  // short numeric option sets (Sleeps, Baths) render as pill toggles
  if (values.length && values.every((v) => /^\d+\+?$/.test(v))) group.classList.add('model-filters-group-pills');
  group.open = open;
  const summary = document.createElement('summary');
  summary.className = 'model-filters-group-label';
  summary.textContent = label;
  const list = document.createElement('ul');
  list.className = 'model-filters-options';
  values.forEach((text) => {
    const li = document.createElement('li');
    li.className = 'model-filters-checkbox';
    const lbl = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = key;
    input.value = toValue(text);
    input.addEventListener('change', () => emitFacetChange(block, key, input.value, input.checked));
    const span = document.createElement('span');
    span.textContent = text;
    lbl.append(input, span);
    li.append(lbl);
    list.append(li);
  });
  // pill groups lead with an "Any" pill (source .filters__sleeps-container): pressed while no
  // option of the group is selected, pressing it clears the group. It is not a checkbox, so
  // it never becomes a filter value.
  if (group.classList.contains('model-filters-group-pills')) {
    const li = document.createElement('li');
    li.className = 'model-filters-any';
    const any = document.createElement('button');
    any.type = 'button';
    any.textContent = 'Any';
    const inputs = () => [...list.querySelectorAll('input[type="checkbox"]')];
    const sync = () => any.setAttribute('aria-pressed', String(!inputs().some((i) => i.checked)));
    any.addEventListener('click', () => {
      inputs().forEach((i) => { i.checked = false; });
      sync();
      emitFacetChange(block, key, '', false);
    });
    list.addEventListener('change', sync);
    group.addEventListener('model-filters:reset', sync);
    li.append(any);
    list.prepend(li);
    sync();
  }
  group.append(summary, list);
  return group;
}

function buildPriceRange(block, rows) {
  const wrap = document.createElement('div');
  wrap.className = 'model-filters-price';
  rows.forEach(({ label, value }, i) => {
    const field = document.createElement('label');
    field.className = 'model-filters-price-field';
    const caption = document.createElement('span');
    caption.className = 'model-filters-price-label';
    caption.textContent = label;
    const box = document.createElement('span');
    box.className = 'model-filters-price-box';
    const currency = document.createElement('span');
    currency.className = 'model-filters-price-currency';
    currency.setAttribute('aria-hidden', 'true');
    currency.textContent = '$';
    const input = document.createElement('input');
    input.type = 'number';
    input.inputMode = 'numeric';
    input.min = '0';
    // defaultValue keeps the authored bound so "Clear filters" can restore it
    input.defaultValue = String(value);
    input.dataset.bound = /max/i.test(label) || (i > 0 && !/min/i.test(label)) ? 'max' : 'min';
    input.addEventListener('change', () => emitFacetChange(block, 'price', input.value, true));
    box.append(currency, input);
    field.append(caption, box);
    wrap.append(field);
  });
  return wrap;
}

function decorateFacets(block) {
  const isSidebar = block.classList.contains('sidebar');
  const openGroups = !block.classList.contains('collapsible-checkbox-list') || isSidebar;
  const panel = document.createElement('div');
  panel.className = 'model-filters-panel';
  let title = null;
  let pendingPrice = [];

  const flushPrice = () => {
    if (!pendingPrice.length) return;
    const range = buildPriceRange(block, pendingPrice);
    if (isSidebar) {
      // sidebar: the range sits in a collapsible group titled by the shared label word
      // ("Min Price" / "Max Price" -> "Price")
      const name = pendingPrice[0].label.replace(/^(min(imum)?|max(imum)?)\s*/i, '').trim();
      const group = document.createElement('details');
      group.className = 'model-filters-group model-filters-group-range';
      group.open = true;
      const summary = document.createElement('summary');
      summary.className = 'model-filters-group-label';
      summary.textContent = name || pendingPrice[0].label;
      group.append(summary, range);
      panel.append(group);
    } else {
      panel.append(range);
    }
    pendingPrice = [];
  };

  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim());
    if (!cells.length) return;
    if (cells.length === 1) {
      flushPrice();
      const heading = cells[0].querySelector('h1, h2, h3, h4, h5, h6');
      if (heading && !title) {
        title = heading;
        title.classList.add('model-filters-title');
      } else {
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'model-filters-reset';
        reset.textContent = cells[0].textContent.trim();
        reset.addEventListener('click', () => {
          block.querySelectorAll('.model-filters-checkbox input').forEach((i) => { i.checked = false; });
          block.querySelectorAll('.model-filters-price input').forEach((i) => { i.value = i.defaultValue; });
          block.querySelectorAll('.model-filters-group').forEach((g) => g.dispatchEvent(new Event('model-filters:reset')));
          emitFacetChange(block, 'reset', null, false);
        });
        panel.append(reset);
      }
      return;
    }
    const label = cells[0].textContent.trim();
    const valueCell = cells[1];
    const value = valueCell.querySelector('li') ? null : parseNumber(valueCell.textContent);
    if (value !== null && listValues(valueCell).length === 1) {
      pendingPrice.push({ label, value });
      if (pendingPrice.length === 2) flushPrice();
      return;
    }
    flushPrice();
    panel.append(buildCheckboxGroup(block, label, listValues(valueCell), openGroups));
  });
  flushPrice();

  if (!isSidebar) {
    block.replaceChildren(panel);
    return;
  }

  // sidebar: titled panel; on small screens the panel collapses behind a toggle
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'model-filters-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = title ? title.textContent.trim() : 'Filters';
  panel.id = `model-filters-panel-${Math.random().toString(36).slice(2, 8)}`;
  toggle.setAttribute('aria-controls', panel.id);
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(expanded));
    block.classList.toggle('model-filters-open', expanded);
  });
  const aside = document.createElement('aside');
  aside.className = 'model-filters-sidebar';
  aside.setAttribute('aria-label', toggle.textContent);
  // title and "Clear filters" share one header row
  const header = document.createElement('div');
  header.className = 'model-filters-header';
  if (title) header.append(title);
  const reset = panel.querySelector('.model-filters-reset');
  if (reset) header.append(reset);
  if (header.children.length) panel.prepend(header);
  aside.append(toggle, panel);
  block.replaceChildren(aside);
}

export default function decorate(block) {
  if (FACET_OPTIONS.some((option) => block.classList.contains(option))) {
    decorateFacets(block);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'model-filters-list';
  const multi = !block.classList.contains('single');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const iconCell = cells.find((c) => c.querySelector('picture, img, .icon'));
    const textCells = cells.filter((c) => c !== iconCell && c.textContent.trim());
    const labelCell = textCells[0];
    if (!labelCell && !iconCell) return;
    const valueCell = textCells[1];

    const li = document.createElement('li');
    li.className = 'model-filters-item';
    const link = labelCell ? labelCell.querySelector('a') : null;
    const label = labelCell ? labelCell.textContent.trim() : '';

    let chip;
    if (link) {
      chip = document.createElement('a');
      chip.href = link.href;
      if (link.title) chip.title = link.title;
    } else {
      chip = document.createElement('button');
      chip.type = 'button';
      chip.setAttribute('aria-pressed', 'false');
      chip.dataset.value = toValue(valueCell ? valueCell.textContent : label);
    }
    chip.className = 'model-filters-chip';

    // icon sits beside the chip (decorative); the chip stretches over the whole tile
    if (iconCell) {
      const icon = document.createElement('span');
      icon.className = 'model-filters-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.append(iconCell.querySelector('picture, .icon, img'));
      li.append(icon);
      const alt = icon.querySelector('img')?.alt;
      if (!label && alt) chip.setAttribute('aria-label', alt);
    }
    const text = document.createElement('span');
    text.className = 'model-filters-label';
    text.textContent = label;
    chip.append(text);

    li.append(chip);
    list.append(li);
  });

  list.addEventListener('click', (e) => {
    const chip = e.target.closest('button.model-filters-chip');
    if (!chip) return;
    const pressed = chip.getAttribute('aria-pressed') !== 'true';
    if (!multi) {
      list.querySelectorAll('button.model-filters-chip').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }
    chip.setAttribute('aria-pressed', String(pressed));
    const active = [...list.querySelectorAll('button.model-filters-chip[aria-pressed="true"]')]
      .map((b) => b.dataset.value);
    block.dispatchEvent(new CustomEvent('model-filters:change', {
      bubbles: true,
      detail: { value: chip.dataset.value, pressed, active },
    }));
  });

  block.replaceChildren(list);
}
