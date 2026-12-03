/*
 * Media Tabs Block
 * Each row: [tab label] [media panel]. Tabs render as a text row above the
 * panels (e.g. PHOTOS / 360, INTERIOR / EXTERIOR).
 * A panel holding only a link to a /fragments/ path loads that fragment,
 * so a panel can contain a full gallery or a nested media-tabs block.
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

export default async function decorate(block) {
  const uid = Math.random().toString(36).slice(2, 7);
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
}
