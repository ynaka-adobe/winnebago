/*
 * Section Nav Block
 * A horizontal row of links (category / section switcher).
 * Each authored row (or each link in a single cell) becomes a nav item.
 * The link matching the current page (or an item authored in bold) is marked active.
 * Same-page anchor links (#id) scroll smoothly and track the active item.
 */

function isCurrent(a) {
  try {
    const url = new URL(a.href, window.location.href);
    if (url.hash && url.pathname === window.location.pathname) return false;
    return url.pathname.replace(/\/$/, '') === window.location.pathname.replace(/\/$/, '');
  } catch (e) {
    return false;
  }
}

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Model-page sticky menu: an authored #anchor ("#gallery") that has no matching id on the page
// points at the section holding that content, found by heading text or by the block it uses.
const ANCHOR_BLOCKS = {
  overview: '.columns-intro, .hero-banner',
  gallery: '.media-tabs, .photo-mosaic',
  'key-features': '.carousel-feature',
  floorplans: '.cards-product',
};

function resolveAnchors(links) {
  const main = document.querySelector('main');
  if (!main) return;
  links.forEach((a) => {
    const hash = a.getAttribute('href') || '';
    if (!hash.startsWith('#') || hash.length < 2) return;
    const id = decodeURIComponent(hash.slice(1));
    if (document.getElementById(id)) return;
    const heading = [...main.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .find((h) => !h.closest('.section-nav') && slugify(h.textContent).includes(id));
    const modelOverview = id === 'overview' && a.closest('.section-nav.model')
      ? main.querySelector('.columns-intro') : null;
    const target = modelOverview || heading
      || (ANCHOR_BLOCKS[id] && main.querySelector(ANCHOR_BLOCKS[id]));
    if (!target) return;
    // the target itself, not its section: one section can hold the whole model page
    const holder = target.parentElement?.classList.contains(`${target.classList[0]}-wrapper`) ? target.parentElement : target;
    if (holder.id) a.setAttribute('href', `#${holder.id}`);
    else holder.id = id;
  });
}

export default function decorate(block) {
  const nav = document.createElement('nav');
  nav.className = 'section-nav-list';
  nav.setAttribute('aria-label', block.dataset.label || 'Section navigation');
  const ul = document.createElement('ul');

  const links = [...block.querySelectorAll('a')];
  links.forEach((a) => {
    const li = document.createElement('li');
    li.className = 'section-nav-item';
    if (block.classList.contains('model') && !a.getAttribute('href')?.startsWith('#')) {
      li.classList.add('section-nav-action');
    }
    const strong = a.closest('strong, b') || a.querySelector('strong, b');
    if (strong || isCurrent(a)) {
      li.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
    a.className = 'section-nav-link';
    a.textContent = a.textContent.trim();
    li.append(a);
    ul.append(li);
  });

  // fall back to plain-text rows (no links)
  const rows = [...block.children].filter((row) => row.textContent.trim());
  // "Include:" label row + option rows, one in bold (dealer directory vehicle-type picker)
  const isOptions = !links.length && rows.length > 1
    && rows[0].textContent.trim().endsWith(':')
    && rows.slice(1).some((row) => row.querySelector('strong, b'));
  if (!links.length) {
    rows.forEach((row, i) => {
      const li = document.createElement('li');
      li.className = 'section-nav-item';
      li.textContent = row.textContent.trim();
      if (isOptions && i === 0) li.classList.add('section-nav-label');
      if (isOptions && i > 0) {
        li.classList.add('section-nav-option');
        if (row.querySelector('strong, b')) li.classList.add('active');
      }
      ul.append(li);
    });
  }

  nav.append(ul);
  block.replaceChildren(nav);
  resolveAnchors(links);

  // a row of links with no active tab (category switcher) uses the underlined link look
  if (links.length && !ul.querySelector('.active')) block.classList.add('links');
  // plain-text rows (no links) read as a stacked list, not a squeezed tab bar
  if (!links.length) block.classList.add('text');
  // label + bold option: shown as a radio-style picker bar
  if (isOptions) block.classList.add('options');

  const items = [...ul.children];
  items.forEach((li) => {
    const a = li.querySelector('a');
    if (!a || !a.getAttribute('href')?.startsWith('#')) return;
    a.addEventListener('click', () => {
      items.forEach((i) => {
        i.classList.remove('active');
        i.querySelector('a')?.removeAttribute('aria-current');
      });
      li.classList.add('active');
      a.setAttribute('aria-current', 'true');
    });
  });
}
