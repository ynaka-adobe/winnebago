/* eslint-disable */
/* global WebImporter */

/**
 * pagination parser.
 * Block contract (blocks/pagination/README.md): one link per row; the current
 * page is authored bold (or unlinked); prev/next are detected by label.
 * Source: #Block__ArticleListPagination ul.pager__list > li.pager__btn:
 *  - span.pager__num--current ("Current page" sr-only + number) -> **1**
 *  - a.pager__num[href] numbered page links -> kept as authored links
 *  - icon-only prev/next links (aria-label "Go to Previous/Next page") -> the
 *    labels "Previous" / "Next" (detected by the block);
 *    disabled ones (href="#", aria-disabled) point at the first/last page
 *    (?Page=N), since a "#" or unlinked entry would be read as the current page.
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];
  let items = Array.from(element.querySelectorAll('li'));
  if (!items.length) items = Array.from(element.querySelectorAll('a[href], .pager__num--current'));

  items.forEach((item) => {
    const current = item.matches('.pager__num--current') ? item : item.querySelector('.pager__num--current');
    if (current) {
      const clone = current.cloneNode(true);
      clone.querySelectorAll('.u-sr-only, .u-visually-hidden').forEach((s) => s.remove());
      const label = cleanText(clone);
      if (!label) return;
      const strong = document.createElement('strong');
      strong.textContent = label;
      cells.push([strong]);
      return;
    }
    const a = item.matches('a[href]') ? item : item.querySelector('a[href]');
    if (!a) return;
    const rawHref = (a.getAttribute('href') || '').trim();
    const aria = a.getAttribute('aria-label') || '';
    const disabled = !rawHref || rawHref === '#' || /^javascript:/i.test(rawHref)
      || a.getAttribute('aria-disabled') === 'true' || item.classList.contains('disabled');
    if (disabled) {
      // Disabled prev/next: point at the first/last page explicitly (?Page=N) so the
      // block does not mistake it for the current page.
      const pageLinks = Array.from(element.querySelectorAll('a[href]'))
        .filter((x) => /page=\d+/i.test(x.getAttribute('href') || '') && /^\d+$/.test(cleanText(x)));
      if (!pageLinks.length) return;
      const isPrev = /previous/i.test(aria);
      const ref = new URL(absUrl(pageLinks[0].getAttribute('href')));
      const target = isPrev ? '1' : cleanText(pageLinks[pageLinks.length - 1]);
      ref.searchParams.set('Page', target);
      const link = document.createElement('a');
      link.href = ref.href;
      link.textContent = isPrev ? 'Previous' : 'Next';
      cells.push([link]);
      return;
    }
    let label = cleanText(a);
    if (/previous/i.test(aria)) label = 'Previous';
    else if (/next/i.test(aria)) label = 'Next';
    else if (!label) label = aria.replace(/^Go to page\s*/i, '').trim();
    if (!label) return;
    const link = document.createElement('a');
    link.href = absUrl(rawHref);
    link.textContent = label;
    cells.push([link]);
  });

  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'pagination', cells });
  element.replaceWith(block);
}
