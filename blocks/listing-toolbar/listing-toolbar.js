/*
 * listing-toolbar: view switch (Models / Floorplans), sort and compare for a model listing.
 * Authoring: key/value rows, first cell is the key (all rows optional):
 *   Compare | link to the compare page (link text = label, default "Compare")
 *   Views   | list (or one per paragraph) of view names; items that are links navigate,
 *             plain items switch the view in-page. Bold item (or the link to the current
 *             page) is active, otherwise the first.
 *   Sort    | list of sort options, e.g. Featured, Price: Low to High, Price: High to Low
 * A row without a known key whose cells hold only links/text is read as Views.
 * In-page changes dispatch a bubbling `listing-toolbar:change` CustomEvent with
 * { view, sort } that model-listing blocks listen for. The compare link counts the
 * floorplans selected in model-listing (`model-listing:compare`) and passes their ids.
 */
let instance = 0;
const KEYS = {
  compare: 'compare', sort: 'sort', 'sort-by': 'sort', views: 'views', view: 'views',
};

function toValue(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function items(cell) {
  const lis = [...cell.querySelectorAll('li')];
  if (lis.length) return lis;
  const ps = [...cell.querySelectorAll('p')];
  if (ps.length) return ps;
  return cell.textContent.trim() ? [cell] : [];
}

function readRows(block) {
  const config = { views: [], sort: [], compare: null };
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const first = cells.length >= 2 ? toValue(cells[0].textContent) : '';
    const key = KEYS[first] || '';
    const valueCells = key ? cells.slice(1) : cells;
    if (key === 'compare') {
      const a = valueCells[0].querySelector('a');
      config.compare = { href: a ? a.href : '', label: (a ? a.textContent : '').trim() || 'Compare' };
    } else if (key === 'sort') {
      config.sort = valueCells.flatMap(items).map((n) => n.textContent.trim()).filter(Boolean);
    } else {
      config.views.push(...valueCells.flatMap(items).map((n) => {
        const a = n.querySelector('a');
        return {
          label: n.textContent.trim(),
          href: a ? a.href : '',
          active: !!n.querySelector('strong, b'),
        };
      }).filter((v) => v.label));
    }
  });
  return config;
}

export default function decorate(block) {
  instance += 1;
  const config = readRows(block);
  const state = { view: '', sort: config.sort.length ? toValue(config.sort[0]) : '' };
  const emit = () => block.dispatchEvent(new CustomEvent('listing-toolbar:change', {
    bubbles: true,
    detail: { ...state },
  }));

  const bar = document.createElement('div');
  bar.className = 'listing-toolbar-bar';

  // compare
  const compareSlot = document.createElement('div');
  compareSlot.className = 'listing-toolbar-compare-slot';
  if (config.compare) {
    const a = document.createElement('a');
    a.className = 'listing-toolbar-compare';
    a.href = config.compare.href || '#';
    const icon = document.createElement('span');
    icon.className = 'listing-toolbar-compare-icon';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'listing-toolbar-compare-label';
    label.textContent = config.compare.label;
    const count = document.createElement('span');
    count.className = 'listing-toolbar-compare-count';
    a.append(icon, label, count);
    compareSlot.append(a);
    const base = config.compare.href;
    document.addEventListener('model-listing:compare', (e) => {
      const ids = e.detail?.selected || [];
      count.textContent = ids.length ? ` (${ids.length})` : '';
      if (!base) return;
      const url = new URL(base, window.location.href);
      if (ids.length) url.searchParams.set('ids', ids.join(','));
      else url.searchParams.delete('ids');
      a.href = url.href;
    });
  }

  // views
  const nav = document.createElement('div');
  nav.className = 'listing-toolbar-views';
  if (config.views.length) {
    const here = window.location.pathname.replace(/\/$/, '');
    let activeIndex = config.views.findIndex((v) => v.active);
    if (activeIndex < 0) {
      activeIndex = config.views.findIndex((v) => v.href
        && new URL(v.href).pathname.replace(/\/$/, '') === here);
    }
    if (activeIndex < 0) activeIndex = 0;
    state.view = toValue(config.views[activeIndex].label);

    config.views.forEach((view, i) => {
      let item;
      if (view.href) {
        item = document.createElement('a');
        item.href = view.href;
        if (i === activeIndex) item.setAttribute('aria-current', 'page');
      } else {
        item = document.createElement('button');
        item.type = 'button';
        item.dataset.view = toValue(view.label);
        item.setAttribute('aria-pressed', String(i === activeIndex));
      }
      item.className = 'listing-toolbar-view';
      if (i === activeIndex) item.classList.add('listing-toolbar-view-active');
      item.textContent = view.label;
      nav.append(item);
    });

    nav.addEventListener('click', (e) => {
      const btn = e.target.closest('button.listing-toolbar-view');
      if (!btn) return;
      nav.querySelectorAll('.listing-toolbar-view').forEach((v) => {
        const on = v === btn;
        v.classList.toggle('listing-toolbar-view-active', on);
        if (v.tagName === 'BUTTON') v.setAttribute('aria-pressed', String(on));
      });
      state.view = btn.dataset.view;
      // the source only offers Compare on the floorplans view
      compareSlot.classList.toggle('listing-toolbar-compare-off', state.view === 'models');
      emit();
    });
  }

  // sort
  const sortSlot = document.createElement('div');
  sortSlot.className = 'listing-toolbar-sort';
  if (config.sort.length) {
    const id = `listing-toolbar-sort-${instance}`;
    const label = document.createElement('label');
    label.className = 'listing-toolbar-sort-label';
    label.htmlFor = id;
    label.textContent = 'Sort by';
    const select = document.createElement('select');
    select.id = id;
    select.className = 'listing-toolbar-sort-select';
    config.sort.forEach((text) => {
      const option = document.createElement('option');
      option.value = toValue(text);
      option.textContent = text;
      select.append(option);
    });
    select.addEventListener('change', () => {
      state.sort = select.value;
      emit();
    });
    sortSlot.append(label, select);
  }

  compareSlot.classList.toggle('listing-toolbar-compare-off', state.view === 'models');
  bar.append(compareSlot, nav, sortSlot);
  block.replaceChildren(bar);
  block.dataset.view = state.view;

  // let listings decorated later pick up the initial state
  window.requestAnimationFrame(emit);
}
