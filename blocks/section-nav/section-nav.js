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

export default function decorate(block) {
  const nav = document.createElement('nav');
  nav.className = 'section-nav-list';
  nav.setAttribute('aria-label', block.dataset.label || 'Section navigation');
  const ul = document.createElement('ul');

  const links = [...block.querySelectorAll('a')];
  links.forEach((a) => {
    const li = document.createElement('li');
    li.className = 'section-nav-item';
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
  if (!links.length) {
    [...block.children].forEach((row) => {
      const text = row.textContent.trim();
      if (!text) return;
      const li = document.createElement('li');
      li.className = 'section-nav-item';
      li.textContent = text;
      ul.append(li);
    });
  }

  nav.append(ul);
  block.replaceChildren(nav);

  // a row of links with no active tab (category switcher) uses the underlined link look
  if (links.length && !ul.querySelector('.active')) block.classList.add('links');
  // plain-text rows (no links) read as a stacked list, not a squeezed tab bar
  if (!links.length) block.classList.add('text');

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
