import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-logos: grid of bordered logo tiles (product-feature / partner badges).
 * Authoring: one row per tile - a logo image, optionally linked, optionally
 * followed by a short caption cell or paragraph.
 * @param {Element} block the block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-logos-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-logos-item';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = 'cards-logos-image';
      else if (cell.textContent.trim()) cell.className = 'cards-logos-caption';
      else cell.remove();
    });
    // a linked logo makes the whole tile its link target
    const link = li.querySelector('.cards-logos-image a[href]');
    if (link) {
      li.classList.add('cards-logos-linked');
      // source shows a "Learn More" pill over a dimmed tile on hover; the link's
      // accessible name stays the logo alt text
      const more = document.createElement('span');
      more.className = 'cards-logos-more';
      more.setAttribute('aria-hidden', 'true');
      more.textContent = 'Learn More';
      link.append(more);
    }
    if (li.children.length) ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '500' }]));
  });

  block.replaceChildren(ul);
}
