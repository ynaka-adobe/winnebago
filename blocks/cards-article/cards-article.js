import { createOptimizedPicture } from '../../scripts/aem.js';
import describeGenericLinks from '../../scripts/link-context.js';

/**
 * A short, link-free paragraph that precedes the title is the article date.
 * @param {Element} body card body cell
 * @returns {Element|null}
 */
function findDate(body) {
  const first = body.firstElementChild;
  if (!first || first.tagName !== 'P' || first.querySelector('a, picture')) return null;
  if (!first.nextElementSibling) return null;
  return first.textContent.trim().length <= 40 ? first : null;
}

export default function decorate(block) {
  const noImage = block.classList.contains('no-image');
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);

    let image = null;
    let body = null;
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-article-card-image';
        image = div;
      } else if (!body) {
        div.className = 'cards-article-card-body';
        body = div;
      } else {
        // extra cells are merged into the body
        body.append(...div.childNodes);
        div.remove();
      }
    });

    if (noImage && image) {
      image.remove();
      image = null;
    }

    if (body) {
      const date = findDate(body);
      if (date) {
        date.classList.add('cards-article-date');
        if (image) image.append(date);
      }

      const actions = document.createElement('div');
      actions.className = 'cards-article-card-actions';
      body.querySelectorAll('a').forEach((a) => {
        const label = `${a.textContent} ${a.getAttribute('title') || ''} ${a.href}`.toLowerCase();
        const holder = a.closest('p') || a;
        if (holder.parentElement !== body) return;
        // Whole-word match only: "sprinter" in an article URL is not a print link.
        if (/\bprint\b/.test(label)) {
          a.classList.add('cards-article-print');
          if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Print');
          actions.append(holder);
        } else if (holder.tagName === 'P' && holder.textContent.trim() === a.textContent.trim()
          && !holder.closest('h1, h2, h3, h4, h5, h6')) {
          actions.append(holder);
        }
      });
      if (actions.children.length) body.append(actions);
    }

    if (!li.querySelector('.cards-article-card-image')) li.classList.add('cards-article-card-no-image');
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
  describeGenericLinks(block, 'li');
}
