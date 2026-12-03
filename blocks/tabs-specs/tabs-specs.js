/*
 * Tabs Specs Block
 * Each row: [tab label] [panel content].
 * Default layout: vertical tab list beside the panel (spec sheet).
 * Below 900px the default layout becomes an accordion (all items start closed).
 * Option `horizontal`: tab list above the panel (hidden when there is only one tab).
 * Consecutive button paragraphs in a panel are grouped into a `.tabs-specs-ctas` row.
 * A panel holding only a link to a /fragments/ path loads that fragment.
 * Spec lists: "<strong>Label</strong> Value" items, or lists whose items are all
 * "Label: Value", render as label / value pairs with a leader line.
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

function parseSpec(li) {
  if (li.querySelector('ul, ol')) return null;
  const strong = li.firstElementChild;
  if (strong && /^(STRONG|B)$/.test(strong.tagName)) {
    const start = li.textContent.indexOf(strong.textContent) + strong.textContent.length;
    const value = li.textContent.slice(start).replace(/^\s*:?\s*/, '').trim();
    return value ? { label: strong.textContent.trim(), value } : null;
  }
  const text = li.textContent.trim();
  const idx = text.indexOf(':');
  if (idx < 1 || !text.slice(idx + 1).trim()) return null;
  return { label: text.slice(0, idx).trim(), value: text.slice(idx + 1).trim(), colon: true };
}

function decorateSpecs(panel) {
  panel.querySelectorAll('ul, ol').forEach((list) => {
    const items = [...list.children].filter((li) => li.tagName === 'LI');
    const specs = items.map(parseSpec);
    // "Label: Value" text only counts when every item of the list parses,
    // so a feature list with one "Airbags: ..." line stays a plain list
    const allSpecs = specs.every((spec) => spec);
    items.forEach((li, i) => {
      const spec = specs[i];
      if (!spec || (spec.colon && !allSpecs)) return;
      const l = document.createElement('span');
      l.className = 'tabs-specs-spec-label';
      l.textContent = spec.label;
      const v = document.createElement('span');
      v.className = 'tabs-specs-spec-value';
      v.textContent = spec.value;
      li.classList.add('tabs-specs-spec');
      li.replaceChildren(l, v);
    });
  });
}

/* group consecutive button paragraphs into one row of calls to action */
function decorateCtas(panel) {
  const isCta = (el) => el && el.tagName === 'P' && el.children.length === 1
    && el.firstElementChild.tagName === 'A'
    && el.textContent.trim() === el.firstElementChild.textContent.trim();
  [...panel.children].forEach((el) => {
    if (!isCta(el) || isCta(el.previousElementSibling)) return;
    const row = document.createElement('div');
    row.className = 'tabs-specs-ctas';
    el.classList.add('tabs-specs-cta-primary');
    el.before(row);
    let next = el;
    while (isCta(next)) {
      const after = next.nextElementSibling;
      row.append(next);
      next = after;
    }
  });
}

export default async function decorate(block) {
  const uid = Math.random().toString(36).slice(2, 7);
  const tablist = document.createElement('div');
  tablist.className = 'tabs-specs-list';
  tablist.setAttribute('role', 'tablist');
  const horizontal = block.classList.contains('horizontal');
  const desktop = window.matchMedia('(width >= 900px)');
  if (!horizontal) {
    tablist.setAttribute('aria-orientation', 'vertical');
    // mobile accordion starts with every item closed; desktop always shows the selected panel
    block.classList.add('tabs-specs-collapsed');
  }

  const panels = document.createElement('div');
  panels.className = 'tabs-specs-panels';

  const rows = [...block.children];
  const loads = [];
  rows.forEach((row, i) => {
    const [tab, content] = row.children;
    if (!tab) return;
    const id = `${toClassName(tab.textContent) || 'tab'}-${uid}`;

    const panel = content || document.createElement('div');
    panel.className = 'tabs-specs-panel';
    panel.id = `tabpanel-${id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.setAttribute('aria-hidden', i !== 0);
    // lets the mobile accordion interleave each panel after its tab
    panel.style.setProperty('--tabs-specs-index', i);
    loads.push(loadPanelFragment(panel).then(() => {
      decorateSpecs(panel);
      decorateCtas(panel);
    }));

    const button = document.createElement('button');
    button.className = 'tabs-specs-tab';
    button.id = `tab-${id}`;
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.style.setProperty('--tabs-specs-index', i);
    button.setAttribute('aria-selected', i === 0);
    if (!horizontal) button.setAttribute('aria-expanded', false);
    const label = document.createElement('span');
    label.className = 'tabs-specs-tab-label';
    label.append(...tab.childNodes);
    // unwrap a single paragraph / heading so the label holds inline content
    if (label.children.length === 1 && /^(P|H[1-6])$/.test(label.firstElementChild.tagName)) {
      label.firstElementChild.replaceWith(...label.firstElementChild.childNodes);
    }
    button.append(label);
    button.addEventListener('click', () => {
      // below desktop the vertical tabs act as an accordion:
      // clicking the open item closes it
      if (!horizontal && !desktop.matches && button.getAttribute('aria-selected') === 'true'
        && !block.classList.contains('tabs-specs-collapsed')) {
        block.classList.add('tabs-specs-collapsed');
        button.setAttribute('aria-expanded', false);
        return;
      }
      block.classList.remove('tabs-specs-collapsed');
      if (!horizontal) {
        tablist.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-expanded', b === button));
      }
      tablist.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', b === button));
      panels.querySelectorAll('[role=tabpanel]').forEach((p) => p.setAttribute('aria-hidden', p !== panel));
    });

    tablist.append(button);
    panels.append(panel);
  });

  block.replaceChildren(tablist, panels);
  await Promise.all(loads);
}
