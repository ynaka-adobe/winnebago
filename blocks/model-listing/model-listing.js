/*
 * model-listing: filterable, sortable results grid of floorplans (default) or models.
 *
 * Authoring:
 *   - optional key/value config rows (first cell is the key):
 *       Source     link to a JSON sheet / query index; each record becomes a card
 *                  (columns: image, title|name, subtitle|type, description, price,
 *                  path|url|link, plus any other column used as a filter tag)
 *       Page Size  cards shown before "Load More" (default: all)
 *       Load More  button label (default "Load More")
 *       Compare    compare checkbox label, default variant only
 *                  (default "Compare this Floorplan"; "none" hides it)
 *   - one row per card:
 *       image cell (floorplan / model photo, optional extra thumbnail)
 *       | body cell (heading = name, paragraphs = type / description / "Starting at $…",
 *         link = CTA such as "View Model")
 *       | optional specs cell, one "Key: Value" per line, shown on the card (Sleeps: 3)
 *       | optional filter-tags cell, one "Key: v1, v2" per line, hidden (Class: Class A)
 * Options:
 *   - models: model cards (photo, name, type, price, View Model button); no compare box
 * Listens (document level) to:
 *   - model-filters:change  { filters: { group: [values] }, price: { min, max }, active[] }
 *   - listing-toolbar:change { view: 'models' | 'floorplans', sort }
 * Dispatches model-listing:compare { selected: [ids] } when compare boxes change.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';

const CONFIG_KEYS = ['source', 'page-size', 'load-more', 'compare'];
const CORE_COLUMNS = ['image', 'title', 'name', 'subtitle', 'type', 'description', 'price', 'path', 'url', 'link', 'cta'];

function toValue(text) {
  return String(text ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parsePrice(text) {
  const match = String(text).match(/\$\s*([\d,]+(?:\.\d+)?)/);
  return match ? Number.parseFloat(match[1].replace(/,/g, '')) : null;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function cellLines(cell) {
  const nodes = [...cell.querySelectorAll('li, p')];
  const texts = nodes.length ? nodes.map((n) => n.textContent) : cell.textContent.split('\n');
  return texts.map((t) => t.trim()).filter((t) => t.includes(':'));
}

function addTags(card, lines, specs) {
  lines.forEach((line) => {
    const idx = line.indexOf(':');
    const key = toValue(line.slice(0, idx));
    const raw = line.slice(idx + 1).trim();
    if (!key || !raw) return;
    const values = raw.split(',').map(toValue).filter(Boolean);
    card.tags[key] = [...new Set([...(card.tags[key] || []), ...values])];
    if (specs) {
      const li = el('li', 'model-listing-spec');
      li.append(el('span', 'model-listing-spec-value', raw), el('span', 'model-listing-spec-label', line.slice(0, idx).trim()));
      specs.append(li);
    }
  });
}

function decorateBody(body) {
  body.className = 'model-listing-card-body';
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) heading.classList.add('model-listing-card-title');
  body.querySelectorAll('p').forEach((p) => {
    if (p.classList.contains('button-container')) {
      p.classList.add('model-listing-card-cta');
    } else if (parsePrice(p.textContent) !== null) {
      p.classList.add('model-listing-card-price');
    } else if (p.textContent.trim()) {
      p.classList.add('model-listing-card-text');
    }
  });
  return heading;
}

function cardFromRow(row) {
  const cells = [...row.children];
  const HEADING = 'h1, h2, h3, h4, h5, h6';
  let imageCell = cells.find((c) => c.querySelector('picture') && !c.querySelector(HEADING));
  // the body is the cell holding the name heading; a card without a photo keeps its (empty)
  // first cell as the image placeholder so the body, specs and tags cells stay in order
  const body = cells.find((c) => c !== imageCell && c.querySelector(HEADING))
    || cells.find((c) => c !== imageCell);
  if (!imageCell && body && cells.indexOf(body) > 0 && !cells[0].textContent.trim()) {
    [imageCell] = cells;
  }
  const rest = cells.slice(cells.indexOf(body) + 1).filter((c) => c !== imageCell);
  if (!body && !imageCell) return null;

  const li = el('li', 'model-listing-card');
  const card = {
    li, tags: {}, price: null, name: '', id: '',
  };
  if (imageCell) {
    imageCell.className = 'model-listing-card-image';
    li.append(imageCell);
  }
  if (body) {
    const heading = decorateBody(body);
    card.name = (heading || body).textContent.trim();
    card.price = parsePrice(body.textContent);
    li.append(body);
  }
  const [specsCell, tagsCell] = rest;
  if (specsCell) {
    const specs = el('ul', 'model-listing-specs');
    addTags(card, cellLines(specsCell), specs);
    if (specs.children.length) (imageCell || li).append(specs);
  }
  if (tagsCell) addTags(card, cellLines(tagsCell));

  const link = li.querySelector('a[href]');
  card.id = link ? new URL(link.href).pathname.split('/').filter(Boolean).pop() || toValue(card.name)
    : toValue(card.name);
  li.dataset.id = card.id;
  if (card.price !== null) li.dataset.price = String(card.price);
  return card;
}

function rowFromRecord(record) {
  const get = (...keys) => keys.map((k) => record[k]).find((v) => v !== undefined && v !== '') || '';
  const row = document.createElement('div');
  const imageCell = document.createElement('div');
  const src = get('image', 'Image');
  if (src) {
    const picture = document.createElement('picture');
    const img = document.createElement('img');
    img.src = src;
    img.alt = get('title', 'name', 'Title', 'Name');
    img.loading = 'lazy';
    picture.append(img);
    imageCell.append(picture);
  }
  const body = document.createElement('div');
  const h = el('h3', '', get('title', 'name', 'Title', 'Name'));
  body.append(h);
  [get('subtitle', 'type', 'Subtitle', 'Type'), get('description', 'Description')].filter(Boolean)
    .forEach((t) => body.append(el('p', '', t)));
  const price = get('price', 'Price');
  if (price) body.append(el('p', '', /\$/.test(price) ? price : `Starting at $${Number(price).toLocaleString('en-US')}`));
  const href = get('path', 'url', 'link', 'Path', 'URL');
  if (href) {
    const p = el('p', 'button-container');
    const a = el('a', 'button', get('cta', 'CTA') || 'View Model');
    a.href = href;
    p.append(a);
    body.append(p);
  }
  const tags = document.createElement('div');
  Object.entries(record).forEach(([k, v]) => {
    if (!CORE_COLUMNS.includes(k.toLowerCase()) && v !== '' && v !== undefined) tags.append(el('p', '', `${k}: ${v}`));
  });
  row.append(imageCell, body, document.createElement('div'), tags);
  return row;
}

async function loadRecords(source) {
  try {
    const resp = await fetch(source);
    if (!resp.ok) return [];
    const json = await resp.json();
    return Array.isArray(json) ? json : (json.data || []);
  } catch (e) {
    return [];
  }
}

function readConfig(block) {
  const config = {};
  const rows = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells.length === 2 && !cells[0].querySelector('picture, h1, h2, h3, h4, h5, h6')
      ? toValue(cells[0].textContent) : '';
    if (CONFIG_KEYS.includes(key)) {
      const link = cells[1].querySelector('a');
      config[key] = (link ? link.href : cells[1].textContent).trim();
    } else {
      rows.push(row);
    }
  });
  return { config, rows };
}

export default async function decorate(block) {
  const { config, rows } = readConfig(block);
  const isModels = block.classList.contains('models');
  const myView = isModels ? 'models' : 'floorplans';
  const pageSize = Number.parseInt(config['page-size'], 10) > 0 ? Number.parseInt(config['page-size'], 10) : Infinity;
  const compareLabel = config.compare || 'Compare this Floorplan';
  const showCompare = !isModels && toValue(compareLabel) !== 'none';

  if (config.source) {
    const records = await loadRecords(config.source);
    rows.push(...records.map(rowFromRecord));
  }

  const cards = rows.map(cardFromRow).filter(Boolean);
  const list = el('ul', 'model-listing-grid');

  cards.forEach((card) => {
    if (showCompare) {
      const label = el('label', 'model-listing-compare');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = card.id;
      label.append(input, el('span', '', compareLabel));
      card.li.append(label);
    }
    list.append(card.li);
  });

  list.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '600' }]));
  });

  const status = el('p', 'model-listing-status');
  status.setAttribute('aria-live', 'polite');
  const more = el('button', 'button model-listing-more', config['load-more'] || 'Load More');
  more.type = 'button';

  const state = {
    filters: {}, active: [], price: {}, sort: '', shown: pageSize,
  };

  const matches = (card) => {
    const groups = Object.entries(state.filters).filter(([, values]) => values.length);
    const groupOk = groups.every(([group, values]) => (card.tags[group] || [])
      .some((v) => values.includes(v)));
    const allTags = Object.values(card.tags).flat();
    const chipOk = !state.active.length || state.active.some((v) => allTags.includes(v));
    const { min, max } = state.price;
    const priceOk = card.price === null
      || ((min === undefined || card.price >= min) && (max === undefined || card.price <= max));
    return groupOk && chipOk && priceOk;
  };

  const sorted = () => {
    const s = state.sort;
    const list2 = [...cards];
    const byPrice = (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity);
    if (/price/.test(s) && /high-to-low|desc|high-low/.test(s)) list2.sort((a, b) => byPrice(b, a));
    else if (/price/.test(s)) list2.sort(byPrice);
    else if (/name|a-z|alpha/.test(s)) list2.sort((a, b) => a.name.localeCompare(b.name));
    if (/z-a/.test(s)) list2.reverse();
    return list2;
  };

  const render = () => {
    const order = sorted();
    const visible = order.filter(matches);
    list.replaceChildren(...order.map((c) => c.li));
    cards.forEach((c) => { c.li.hidden = true; });
    visible.slice(0, state.shown).forEach((c) => { c.li.hidden = false; });
    more.hidden = visible.length <= state.shown;
    status.textContent = visible.length ? '' : 'No results match the selected filters.';
    block.dataset.results = String(visible.length);
  };

  more.addEventListener('click', () => {
    state.shown += pageSize;
    render();
  });

  list.addEventListener('change', (e) => {
    if (!e.target.closest('.model-listing-compare')) return;
    const selected = [...list.querySelectorAll('.model-listing-compare input:checked')].map((i) => i.value);
    block.dispatchEvent(new CustomEvent('model-listing:compare', { bubbles: true, detail: { selected } }));
  });

  document.addEventListener('model-filters:change', (e) => {
    const detail = e.detail || {};
    if (detail.filters) {
      state.filters = detail.filters;
      state.price = detail.price || {};
    } else {
      state.active = detail.active || [];
    }
    state.shown = pageSize;
    render();
  });

  document.addEventListener('listing-toolbar:change', (e) => {
    const { view, sort } = e.detail || {};
    if (view === 'models' || view === 'floorplans') block.closest('.model-listing-wrapper')?.toggleAttribute('hidden', view !== myView);
    if (sort !== undefined && sort !== state.sort) {
      state.sort = sort;
      render();
    }
  });

  block.replaceChildren(list, status, more);
  render();
}
