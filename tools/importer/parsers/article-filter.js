/* eslint-disable */
/* global WebImporter */

/**
 * article-filter parser.
 * Block contract (blocks/article-filter/README.md): one row per dropdown,
 *   [placeholder label | options (list; linked options navigate) | query param].
 * Source: #Block__ArticleListFilters (DynamicWeb article list filters).
 *  - Category dropdown (#CategorySelector): .dropdown__item entries as plain
 *    divs. On /lifestyle/winnebagolife the categories have index pages
 *    (/lifestyle/winnebagolife/<category>), so they become links; "All" links
 *    to /lifestyle/winnebagolife. Unknown categories stay plain text. The
 *    current selection ("<X> Option Selected") is bolded; the decorator also
 *    selects the option whose link matches the current path.
 *  - Year dropdown (#YearSelector) is dropped: the source filters by year
 *    through a server feed, and the card dates carry no year ("November 19"),
 *    so the block's text-match filtering would hide every card. Set
 *    INCLUDE_YEAR to true to author it anyway.
 *  - The article search bar (.searchBar) is hidden on the source (u-hidden)
 *    and the block has no search row, so it is dropped. The hidden
 *    "FilterOne" bike-brand dropdowns are template leftovers and are dropped.
 */
const ORIGIN = 'https://www.winnebago.com';
const INCLUDE_YEAR = false;
const CATEGORY_BASE = '/lifestyle/winnebagolife';
const KNOWN_CATEGORIES = ['life', 'travel', 'gear', 'showroom', 'education', 'community'];

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function categoryHref(label) {
  const slug = label.toLowerCase();
  if (slug === 'all') return `${ORIGIN}${CATEGORY_BASE}`;
  if (KNOWN_CATEGORIES.includes(slug)) return `${ORIGIN}${CATEGORY_BASE}/${slug}`;
  return '';
}

function buildList(document, options) {
  const ul = document.createElement('ul');
  options.forEach(({ label, href, current }) => {
    const li = document.createElement('li');
    let node;
    if (href) {
      node = document.createElement('a');
      node.href = href;
      node.textContent = label;
    } else {
      node = document.createTextNode(label);
    }
    if (current) {
      const strong = document.createElement('strong');
      strong.append(node);
      li.append(strong);
    } else {
      li.append(node);
    }
    ul.append(li);
  });
  return ul;
}

function currentCategory(element) {
  const sel = element.querySelector('#optionSelected_Description');
  const m = cleanText(sel).match(/^(.*?)\s+Option Selected$/i);
  if (m) return m[1];
  const header = element.querySelector('label.dropdown__header[for="CategorySelector"]');
  const text = cleanText(header);
  return text && text.toLowerCase() !== 'category' ? text : '';
}

export default function parse(element, { document }) {
  const cells = [];

  // Category dropdown (desktop variant holds the canonical option list)
  const categoryInput = element.querySelector('#CategorySelector');
  const categoryDropdown = categoryInput ? categoryInput.parentElement.querySelector('.dropdown') : null;
  const categoryItems = categoryDropdown
    ? Array.from(categoryDropdown.querySelectorAll('.dropdown__content .dropdown__item'))
    : [];
  if (categoryItems.length) {
    const current = (currentCategory(element) || 'All').toLowerCase();
    const seen = new Set();
    const options = [];
    categoryItems.forEach((item) => {
      const label = cleanText(item);
      if (!label || seen.has(label)) return;
      seen.add(label);
      options.push({ label, href: categoryHref(label), current: label.toLowerCase() === current });
    });
    cells.push(['Category', buildList(document, options), 'category']);
  }

  // Year dropdown
  const yearSelect = INCLUDE_YEAR ? element.querySelector('#YearSelector') : null;
  if (yearSelect) {
    const years = Array.from(yearSelect.querySelectorAll('option'))
      .map((o) => (o.getAttribute('value') || cleanText(o)).trim())
      .filter((v) => /^\d{4}$/.test(v));
    if (years.length) {
      cells.push(['Year', buildList(document, years.map((label) => ({ label, href: '' }))), 'year']);
    }
  }

  if (!cells.length) return;

  const block = WebImporter.Blocks.createBlock(document, { name: 'article-filter', cells });
  element.replaceWith(block);
}
