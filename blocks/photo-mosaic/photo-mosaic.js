import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Photo mosaic: every authored picture (any row / cell) becomes one tile
 * of an edge-to-edge image grid. An optional caption cell next to a picture
 * is kept as that tile's caption.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'photo-mosaic-list';

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      const pictures = cell.querySelectorAll('picture');
      if (pictures.length) {
        pictures.forEach((picture) => {
          const li = document.createElement('li');
          li.className = 'photo-mosaic-item';
          const link = picture.closest('a');
          li.append(link && link.contains(picture) ? link : picture);
          ul.append(li);
        });
      } else if (cell.textContent.trim() && ul.lastElementChild) {
        const caption = document.createElement('div');
        caption.className = 'photo-mosaic-caption';
        caption.append(...cell.childNodes);
        ul.lastElementChild.append(caption);
      }
    });
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
}
