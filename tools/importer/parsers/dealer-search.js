/* eslint-disable */
/* global WebImporter */

/**
 * dealer-search parser.
 * Block contract (blocks/dealer-search/dealer-search.js): optional content rows
 * (heading / intro) followed by key/value config rows:
 *   Feed URL | Locator URL | Label | Button | Link Text
 * The block renders one required field (q) + submit + a locator link
 * (default /shopping-tools/locate-a-dealer).
 * Source: div.dealer-locator-widget__body (form[data-dealers-feed], hidden
 * model / dealersPageSize inputs, label for q, submit button).
 * The feed URL carries the form's hidden inputs (the source form submits them
 * with q), so the block's <feed>?q= call keeps the per-model filter.
 */
const ORIGIN = 'https://www.winnebago.com';
const DEFAULT_LOCATOR = '/shopping-tools/locate-a-dealer';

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

function linkCell(href, document) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = href;
  return a;
}

export default function parse(element, { document }) {
  const cells = [];
  const form = element.matches('form') ? element : element.querySelector('form');

  // optional heading / intro content inside the widget
  Array.from(element.querySelectorAll('h1, h2, h3, h4, h5, h6, p'))
    .filter((el) => !el.closest('form') && !el.closest('[class*="results"]') && cleanText(el))
    .forEach((el) => {
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p';
      const n = document.createElement(tag);
      n.textContent = cleanText(el);
      cells.push([n]);
    });

  // Feed URL
  const feedAttr = form && (form.getAttribute('data-dealers-feed') || '');
  if (feedAttr) {
    let feed = absUrl(feedAttr);
    try {
      const url = new URL(feed);
      Array.from(form.querySelectorAll('input[type="hidden"][name]')).forEach((inp) => {
        const v = inp.getAttribute('value');
        if (v && !url.searchParams.has(inp.getAttribute('name'))) url.searchParams.set(inp.getAttribute('name'), v);
      });
      const groupId = form.getAttribute('data-dealers-group-id');
      if (groupId && !url.searchParams.has('groupId')) url.searchParams.set('groupId', groupId);
      feed = url.href;
    } catch (e) { /* keep plain feed */ }
    cells.push(['Feed URL', linkCell(feed, document)]);
  }

  // Locator URL: explicit locator link in source, else the default
  const locatorLink = Array.from(element.querySelectorAll('a[href]'))
    .find((a) => /locate-a-dealer|dealer-locator|find-a-dealer/i.test(a.getAttribute('href')));
  const locator = absUrl(locatorLink ? locatorLink.getAttribute('href') : DEFAULT_LOCATOR);
  cells.push(['Locator URL', linkCell(locator, document)]);

  // Label for the q field
  const qInput = form && (form.querySelector('input[name="q"]') || form.querySelector('input[type="text"], input[type="search"]'));
  let label = '';
  if (qInput && qInput.id) label = cleanText(element.querySelector(`label[for="${qInput.id}"]`));
  if (!label && form) label = cleanText(form.querySelector('label'));
  if (!label && qInput) label = (qInput.getAttribute('placeholder') || '').trim();
  if (label) cells.push(['Label', label]);

  // Submit button label
  const submit = form && (form.querySelector('button[type="submit"], input[type="submit"]'));
  const buttonText = submit ? (cleanText(submit) || (submit.getAttribute('value') || '').trim()) : '';
  if (buttonText) cells.push(['Button', buttonText]);

  // Locator link text, when the source has one
  if (locatorLink && cleanText(locatorLink)) cells.push(['Link Text', cleanText(locatorLink)]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'dealer-search', cells });
  element.replaceWith(block);
}
