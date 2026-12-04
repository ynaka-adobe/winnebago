/*
 * pagination: authorable page links (numbered pages, prev/next, or labeled
 * segments such as "Motorhomes | Towables").
 * Authoring: one link per cell, row or list item. The current page is the
 * link whose path matches the current URL, or an entry authored as bold
 * or as plain (unlinked) text. It gets aria-current="page".
 * Previous/Next entries that point at the current page (same href, same URL
 * or same ?Page=N as the current item) are rendered disabled.
 * Option `alt`: compact pager - a "Page N of M" status text between the
 * Previous/Next chevrons; the status supplies the current page number.
 */
const STATUS = /^page\s+(\d+)\s+of\s+(\d+)$/i;
const PREV = /^(prev|previous|‹|«|<)/i;
const NEXT = /^(next|›|»|>)/i;

function samePage(href) {
  try {
    const url = new URL(href, window.location.href);
    const strip = (p) => p.replace(/\/$/, '') || '/';
    return url.origin === window.location.origin
      && strip(url.pathname) === strip(window.location.pathname)
      && (!url.search || url.search === window.location.search);
  } catch (e) {
    return false;
  }
}

function pageOf(href) {
  if (!href) return null;
  try {
    const url = new URL(href, window.location.href);
    const key = [...url.searchParams.keys()].find((k) => k.toLowerCase() === 'page');
    const n = key ? parseInt(url.searchParams.get(key), 10) : NaN;
    return Number.isNaN(n) ? null : n;
  } catch (e) {
    return null;
  }
}

function collectEntries(block) {
  const entries = [];
  const sources = block.querySelectorAll('li');
  const nodes = sources.length ? [...sources] : [...block.querySelectorAll(':scope > div > div')];
  nodes.forEach((node) => {
    const links = [...node.querySelectorAll('a')];
    if (links.length) {
      links.forEach((a) => entries.push({
        label: a.textContent.trim(),
        href: a.getAttribute('href'),
        bold: !!a.closest('strong, b'),
      }));
    } else if (node.textContent.trim()) {
      entries.push({ label: node.textContent.trim(), href: '', bold: true });
    }
  });
  return entries;
}

export default function decorate(block) {
  const entries = collectEntries(block);
  const nav = document.createElement('nav');
  nav.className = 'pagination-nav';
  nav.setAttribute('aria-label', 'Pagination');
  const ul = document.createElement('ul');
  ul.className = 'pagination-list';

  const isAlt = block.classList.contains('alt');
  const isStatus = (e) => isAlt && STATUS.test(e.label);
  const isStep = (e) => PREV.test(e.label) || NEXT.test(e.label);
  const isPage = (e) => !isStep(e) && !isStatus(e);
  let currentIndex = entries.findIndex((e) => isPage(e) && e.href && samePage(e.href));
  if (currentIndex < 0) currentIndex = entries.findIndex((e) => isPage(e) && e.bold);
  const current = entries[currentIndex];
  let currentPage = null;
  if (current && /^\d+$/.test(current.label)) currentPage = parseInt(current.label, 10);
  else if (current) currentPage = pageOf(current.href);
  const status = entries.find(isStatus);
  if (currentPage === null && status) currentPage = parseInt(status.label.match(STATUS)[1], 10);
  if (currentPage === null) currentPage = pageOf(window.location.href);

  const pointsToCurrent = (href) => !href
    || samePage(href)
    || (current && current.href && href === current.href)
    || (currentPage !== null && pageOf(href) === currentPage);

  entries.forEach((entry, i) => {
    const li = document.createElement('li');
    li.className = 'pagination-item';
    const step = (PREV.test(entry.label) && 'prev') || (NEXT.test(entry.label) && 'next');
    const disabled = step && pointsToCurrent(entry.href);
    let el;
    if (disabled) {
      // not navigable: anchor without href, removed from tab order
      el = document.createElement('a');
      el.setAttribute('role', 'link');
      el.setAttribute('aria-disabled', 'true');
      el.tabIndex = -1;
      li.classList.add('is-disabled');
    } else if (entry.href) {
      el = document.createElement('a');
      el.href = entry.href;
      if (step) el.rel = step;
    } else {
      el = document.createElement('span');
    }
    el.className = 'pagination-link';
    el.textContent = entry.label;
    if (step) li.classList.add(`pagination-${step}`);
    if (isStatus(entry)) {
      li.classList.add('pagination-status');
      el.setAttribute('aria-live', 'polite');
    }
    if (i === currentIndex) {
      el.setAttribute('aria-current', 'page');
      li.classList.add('is-current');
    }
    li.append(el);
    ul.append(li);
  });

  nav.append(ul);
  block.replaceChildren(nav);
}
