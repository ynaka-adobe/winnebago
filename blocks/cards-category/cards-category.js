import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import describeGenericLinks from '../../scripts/link-context.js';

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-category-card-image';
      else div.className = 'cards-category-card-body';
    });
    ul.append(li);
  });

  // a lone card with an image is a feature panel: photo backdrop + overlaid content box
  const cards = [...ul.children];
  if (cards.length === 1 && cards[0].querySelector('.cards-category-card-image')) {
    block.classList.add('cards-category-single');
  }

  // mosaic (source image-grid-2023): the first tile is the wide feature panel with an
  // overlaid copy box, the next two are narrow tiles, the rest share the second row
  if (block.classList.contains('mosaic')) {
    cards.forEach((li, i) => {
      if (i === 0) li.classList.add('cards-category-feature');
      if (i === 0 || i >= 3) li.classList.add('cards-category-wide');
    });
  }

  // photo tiles carrying only a heading + CTA link (no description copy): darkened
  // photo with the title and an outlined pill CTA always visible (category tiles)
  const hasCopy = (body) => [...body.querySelectorAll('p')].some((p) => {
    const clone = p.cloneNode(true);
    clone.querySelectorAll('a, picture').forEach((el) => el.remove());
    return clone.textContent.trim() !== '';
  });
  if (cards.length > 1
    && !block.classList.contains('alt') && !block.classList.contains('tall')
    && cards.every((li) => {
      const body = li.querySelector('.cards-category-card-body');
      return li.querySelector('.cards-category-card-image') && body
        && body.querySelector('h2, h3, h4') && body.querySelector('a') && !hasCopy(body);
    })) {
    block.classList.add('cards-category-cta');
  }

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.textContent = '';
  block.append(ul);
  describeGenericLinks(block, 'li');
}
