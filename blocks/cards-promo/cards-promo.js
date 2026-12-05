import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import describeGenericLinks from '../../scripts/link-context.js';

export default function decorate(block) {
  const section = block.closest('.section');
  const homepage = section?.previousElementSibling === document.querySelector('main > .section')
    && section.previousElementSibling.querySelector('.hero-banner-homepage');
  if (homepage) block.classList.add('cards-promo-homepage');
  /* change to ul, li */
  const ul = document.createElement('ul');
  ul.className = 'cards-promo-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-promo-card-image';
      else div.className = 'cards-promo-card-body';
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const background = img.closest('.cards-promo-card-image');
    const breakpoints = homepage && background
      ? [{ media: '(min-width: 900px)', width: '2000' }, { width: '750' }]
      : [{ width: '750' }];
    const eager = !!(homepage && background);
    const optimizedPic = createOptimizedPicture(img.src, img.alt, eager, breakpoints);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.textContent = '';
  block.append(ul);
  describeGenericLinks(block, 'li');
}
