import { createOptimizedPicture } from '../../scripts/aem.js';
import describeGenericLinks from '../../scripts/link-context.js';

/** A paragraph made only of links (one or more CTAs). */
function isLinkOnly(el) {
  if (el.tagName !== 'P') return false;
  const links = el.querySelectorAll('a');
  if (!links.length) return false;
  const linkText = [...links].map((a) => a.textContent).join('').replace(/\s+/g, '');
  return linkText === el.textContent.replace(/\s+/g, '');
}

export default function decorate(block) {
  const isLight = block.classList.contains('light');
  const ul = document.createElement('ul');
  ul.className = 'cards-product-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);

    let body = null;
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-product-card-image';
      } else if (!body) {
        div.className = 'cards-product-card-body';
        body = div;
      } else {
        body.append(...div.childNodes);
        div.remove();
      }
    });

    if (body) {
      const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
      // a short paragraph directly above the model name is its eyebrow (type / class)
      const prev = heading?.previousElementSibling;
      if (prev && prev.tagName === 'P' && !prev.querySelector('a, picture')) {
        prev.classList.add('cards-product-eyebrow');
      }
      body.querySelectorAll(':scope > ul, :scope > ol').forEach((list) => list.classList.add('cards-product-specs'));

      const ctas = [...body.children].filter(isLinkOnly);
      if (ctas.length) {
        const actions = document.createElement('div');
        actions.className = 'cards-product-card-actions';
        actions.append(...ctas);
        if (isLight) {
          // light: further CTAs (Shop Local Inventory) are plain underlined text links
          ctas.slice(1).forEach((p) => {
            p.classList.remove('button-container');
            p.classList.add('cards-product-cta-link');
            p.querySelectorAll('a').forEach((a) => a.classList.remove('button', 'primary', 'secondary'));
          });
        } else {
          // first CTA is the solid pill; any further CTAs (Compare, Shop Inventory) are outlined
          ctas.slice(1).forEach((p) => p.querySelectorAll('a').forEach((a) => a.classList.add('cards-product-cta-outline')));
        }
        body.append(actions);
      }

      // light: a card without an eyebrow is the centred grey promo tile (logo + pitch + CTA)
      if (isLight && !body.querySelector('.cards-product-eyebrow')) {
        li.classList.add('cards-product-card-promo');
      }
    }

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
