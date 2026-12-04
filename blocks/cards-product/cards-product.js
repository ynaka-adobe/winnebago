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

const BADGE = /^new!?$/i;

/** Average text length of a list's items. */
function averageItemLength(list) {
  const items = [...list.children];
  if (!items.length) return 0;
  return items.reduce((sum, li) => sum + li.textContent.trim().length, 0) / items.length;
}

/**
 * Floorplan stats: every item leads with a bold value ("<strong>6</strong> Sleeps").
 * @param {Element} list spec list
 */
function isStatsList(list) {
  const items = [...list.children];
  return items.length > 0 && items.every((li) => li.querySelector('strong, b'));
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
      // a "New!" paragraph is a badge beside the model / floorplan name
      const badge = [...body.querySelectorAll(':scope > p')]
        .find((p) => !p.querySelector('a, picture') && BADGE.test(p.textContent.trim()));
      if (badge) badge.classList.add('cards-product-badge');
      // a short paragraph directly above the model name is its eyebrow (type / class)
      const prev = heading?.previousElementSibling;
      if (prev && prev !== badge && prev.tagName === 'P' && !prev.querySelector('a, picture')) {
        prev.classList.add('cards-product-eyebrow');
      }
      body.querySelectorAll(':scope > ul, :scope > ol').forEach((list) => {
        if (isStatsList(list)) {
          // floorplan card: value-over-label stats row
          list.classList.add('cards-product-specs', 'cards-product-stats');
          li.classList.add('cards-product-card-floorplan');
        } else if (averageItemLength(list) > 40) {
          // sentence-length bullets are a feature list, not icon specs
          list.classList.add('cards-product-features');
        } else {
          list.classList.add('cards-product-specs');
        }
      });

      // floorplan card: the name (and badge) sit above the floorplan image
      if (li.classList.contains('cards-product-card-floorplan') && heading) {
        const header = document.createElement('div');
        header.className = 'cards-product-card-header';
        header.append(heading);
        if (badge) header.append(badge);
        li.prepend(header);
      }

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
