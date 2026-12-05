/*
 * Accordion FAQ Block
 * Question / answer rows rendered as native <details> disclosures.
 *
 * Options (block classes):
 * - blue: dark stacked rows with a chevron toggle (e.g. model-year lists).
 *   A body that holds only a link to a fragment (/fragments/...) is replaced
 *   by that fragment's content when the item is first opened.
 */

import { loadFragment } from '../fragment/fragment.js';

function getFragmentPath(body) {
  if (!body) return null;
  const links = body.querySelectorAll('a[href]');
  if (links.length !== 1) return null;
  if (body.textContent.trim() !== links[0].textContent.trim()) return null;
  const url = new URL(links[0].href, window.location.href);
  if (url.origin !== window.location.origin || !url.pathname.includes('/fragments/')) return null;
  return url.pathname;
}

function enableFragmentBody(details, content) {
  const path = getFragmentPath(content);
  if (!path) return;
  details.addEventListener('toggle', async () => {
    if (!details.open || content.dataset.fragmentLoaded) return;
    content.dataset.fragmentLoaded = 'true';
    const fragment = await loadFragment(path);
    if (fragment) content.replaceChildren(...fragment.childNodes);
  });
}

export default function decorate(block) {
  const isBlue = block.classList.contains('blue');
  [...block.children].forEach((row) => {
    const [label, body] = row.children;
    if (!label) return;

    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    const icon = document.createElement('span');
    icon.className = 'accordion-faq-item-icon';
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'accordion-faq-item-text';
    text.append(...label.childNodes);
    summary.append(icon, text);

    const content = body || document.createElement('div');
    content.className = 'accordion-faq-item-body';

    const details = document.createElement('details');
    details.className = 'accordion-faq-item';
    details.append(summary, content);
    if (isBlue) enableFragmentBody(details, content);
    row.replaceWith(details);
  });
}
