/*
 * Media Tabs Block
 * Each row: [tab label] [media panel]. Tabs render as a text row above the
 * panels (e.g. PHOTOS / 360, INTERIOR / EXTERIOR).
 * A panel holding only a link to a /fragments/ path loads that fragment,
 * so a panel can contain a full gallery or a nested media-tabs block.
 * Text-only panels with lists (product spec categories) render as an accordion
 * instead (.media-tabs-specs).
 */
import { toClassName } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

function fragmentPath(panel) {
  const links = panel.querySelectorAll('a');
  if (links.length !== 1 || panel.textContent.trim() !== links[0].textContent.trim()) return null;
  const url = new URL(links[0].href, window.location.href);
  return url.pathname.includes('/fragments/') ? url.pathname : null;
}

async function loadPanelFragment(panel) {
  const path = fragmentPath(panel);
  if (!path) return;
  const fragment = await loadFragment(path);
  if (fragment) panel.replaceChildren(...fragment.childNodes);
}

/* text-only panels (spec categories with bullet lists): no media, no fragment link */
function isTextOnly(rows) {
  const contents = rows.map((row) => row.children[1]).filter(Boolean);
  return contents.length > 0
    && contents.some((c) => c.querySelector('ul, ol'))
    && contents.every((c) => !c.querySelector('picture, img, video, iframe') && !fragmentPath(c));
}

function setOpen(item, open) {
  item.classList.toggle('is-open', open);
  item.querySelector('.media-tabs-toggle').setAttribute('aria-expanded', open);
  item.querySelector('.media-tabs-panel').setAttribute('aria-hidden', !open);
}

/*
 * Spec look (source .product-specs accordion): one collapsible item per row,
 * a round +/- toggle beside the letter-spaced label, Show all / Hide all controls.
 */
function decorateSpecs(block, rows, uid) {
  block.classList.add('media-tabs-specs');

  const controls = document.createElement('div');
  controls.className = 'media-tabs-controls';
  [['show', 'Show all'], ['hide', 'Hide all']].forEach(([action, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `media-tabs-control media-tabs-${action}-all`;
    button.dataset.action = action;
    button.textContent = label;
    controls.append(button);
  });

  const items = rows.map((row) => {
    const [tab, content] = row.children;
    const id = `${toClassName(tab.textContent) || 'item'}-${uid}`;
    const item = document.createElement('div');
    item.className = 'media-tabs-item';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'media-tabs-toggle';
    toggle.id = `toggle-${id}`;
    toggle.setAttribute('aria-controls', `panel-${id}`);
    const icon = document.createElement('span');
    icon.className = 'media-tabs-icon';
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'media-tabs-label';
    label.textContent = tab.textContent.trim();
    toggle.append(icon, label);

    const panel = content || document.createElement('div');
    panel.className = 'media-tabs-panel';
    panel.id = `panel-${id}`;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', toggle.id);

    item.append(toggle, panel);
    setOpen(item, false);
    return item;
  });

  // first three categories show; "Load More" reveals the rest (source .product-specs__load-more)
  const VISIBLE = 3;
  const extra = items.slice(VISIBLE);
  let more = null;
  if (extra.length) {
    more = document.createElement('button');
    more.type = 'button';
    more.className = 'media-tabs-more';
    more.setAttribute('aria-expanded', 'false');
    const setMore = (expanded) => {
      extra.forEach((item) => { item.hidden = !expanded; });
      more.setAttribute('aria-expanded', String(expanded));
      more.textContent = expanded ? 'Load Less' : 'Load More';
    };
    setMore(false);
    more.addEventListener('click', () => setMore(more.getAttribute('aria-expanded') !== 'true'));
    more.setMore = setMore;
  }

  controls.addEventListener('click', (e) => {
    const control = e.target.closest('.media-tabs-control');
    if (!control) return;
    const show = control.dataset.action === 'show';
    items.forEach((item) => setOpen(item, show));
    if (more && show) more.setMore(true);
  });

  block.replaceChildren(controls, ...items, ...(more ? [more] : []));
  // the Weights & Measurements table authored just before the block opens the spec list in
  // the source, so Show all / Hide all sit above it
  const wrapper = block.closest('.media-tabs-wrapper');
  const prev = wrapper && wrapper.previousElementSibling;
  if (prev && prev.classList.contains('table-comparison-wrapper')) {
    block.classList.add('media-tabs-specs-after-table');
    prev.before(controls);
  }
  block.addEventListener('click', (e) => {
    const toggle = e.target.closest('.media-tabs-toggle');
    if (toggle) {
      const item = toggle.closest('.media-tabs-item');
      setOpen(item, !item.classList.contains('is-open'));
    }
  });
}

export default async function decorate(block) {
  const uid = Math.random().toString(36).slice(2, 7);
  const rows = [...block.children].filter((row) => row.children[0]);
  if (isTextOnly(rows)) {
    decorateSpecs(block, rows, uid);
    return;
  }
  const tablist = document.createElement('div');
  tablist.className = 'media-tabs-list';
  tablist.setAttribute('role', 'tablist');

  const panels = document.createElement('div');
  panels.className = 'media-tabs-panels';

  const loads = [];
  [...block.children].forEach((row, i) => {
    const [tab, content] = row.children;
    if (!tab) return;
    const id = `${toClassName(tab.textContent) || 'tab'}-${uid}`;

    const panel = content || document.createElement('div');
    panel.className = 'media-tabs-panel';
    panel.id = `tabpanel-${id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', i !== 0);
    loads.push(loadPanelFragment(panel));

    const button = document.createElement('button');
    button.className = 'media-tabs-tab';
    button.id = `tab-${id}`;
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-selected', i === 0);
    button.textContent = tab.textContent.trim();
    button.addEventListener('click', () => {
      tablist.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', b === button));
      panels.querySelectorAll('[role=tabpanel]').forEach((p) => p.setAttribute('aria-hidden', p !== panel));
    });

    tablist.append(button);
    panels.append(panel);
  });

  block.replaceChildren(tablist, panels);
  await Promise.all(loads);
  if (block.classList.contains('series')) {
    const { enableGallery } = await import('../photo-mosaic/photo-mosaic.js');
    panels.querySelectorAll('.photo-mosaic').forEach(enableGallery);
    tablist.addEventListener('keydown', (event) => {
      const tabs = [...tablist.querySelectorAll('[role=tab]')];
      const index = tabs.indexOf(event.target);
      if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      tabs[next].focus();
      tabs[next].click();
    });
  }
}
