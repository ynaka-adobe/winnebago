import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Photo mosaic: every authored picture (any row / cell) becomes one tile
 * of an edge-to-edge image grid. An optional caption cell next to a picture
 * is kept as that tile's caption.
 *
 * Categories look (product gallery: picture | "Exterior" / "Interior" / "Video" / "360"):
 * when the caption cells hold only short plain labels, a label starts a category and the
 * following unlabelled rows join it. Each category shows as one tile (its first picture,
 * an icon and a label button); the button opens the category's photos in a lightbox.
 * A picture wrapped in a link (video / 360 tour) opens that link in the lightbox frame.
 */

const ICONS = ['exterior', 'interior', 'video', '360'];
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function captionCell(row) {
  return [...row.children].find((cell) => !cell.querySelector('picture'));
}

function isLabel(cell) {
  if (!cell) return true;
  const text = cell.textContent.trim();
  return !cell.querySelector('h1, h2, h3, h4, h5, h6, ul, ol, picture, img')
    && cell.querySelectorAll('p').length <= 1
    && text.length <= 40;
}

function isCategories(block) {
  const rows = [...block.children].filter((row) => row.querySelector('picture'));
  const cells = rows.map(captionCell);
  return rows.length > 0
    && cells.some((cell) => cell && cell.textContent.trim())
    && cells.every(isLabel);
}

function buildLightbox() {
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-mosaic-lightbox';
  dialog.innerHTML = `
    <div class="photo-mosaic-lightbox-bar">
      <span class="photo-mosaic-lightbox-counter" aria-live="polite"></span>
      <button type="button" class="photo-mosaic-lightbox-close" aria-label="Close">Close</button>
    </div>
    <div class="photo-mosaic-lightbox-stage"></div>
    <button type="button" class="photo-mosaic-lightbox-prev" aria-label="Previous slide"></button>
    <button type="button" class="photo-mosaic-lightbox-next" aria-label="Next slide"></button>`;
  const stage = dialog.querySelector('.photo-mosaic-lightbox-stage');
  const counter = dialog.querySelector('.photo-mosaic-lightbox-counter');
  let slides = [];
  let index = 0;

  const show = (i) => {
    index = (i + slides.length) % slides.length;
    const slide = slides[index];
    if (slide.href) {
      const frame = document.createElement('iframe');
      frame.src = slide.href;
      frame.title = slide.alt || 'Gallery media';
      frame.allow = 'autoplay; fullscreen; xr-spatial-tracking';
      frame.allowFullscreen = true;
      stage.replaceChildren(frame);
    } else {
      const img = document.createElement('img');
      img.src = slide.src;
      img.alt = slide.alt;
      stage.replaceChildren(img);
    }
    counter.textContent = slides.length > 1 ? `${index + 1} / ${slides.length}` : '';
    dialog.classList.toggle('single', slides.length < 2);
  };

  dialog.addEventListener('click', (e) => {
    if (e.target.closest('.photo-mosaic-lightbox-close') || e.target === dialog) dialog.close();
    else if (e.target.closest('.photo-mosaic-lightbox-prev')) show(index - 1);
    else if (e.target.closest('.photo-mosaic-lightbox-next')) show(index + 1);
  });
  dialog.addEventListener('keydown', (e) => {
    if (slides.length < 2) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('close', () => stage.replaceChildren());

  const open = (items, start = 0) => {
    slides = items;
    show(start);
    dialog.showModal();
  };
  return { dialog, open };
}

function decorateCategories(block, ul) {
  const groups = [];
  [...block.children].forEach((row) => {
    const picture = row.querySelector('picture');
    if (!picture) return;
    const label = captionCell(row)?.textContent.trim() || '';
    if (label || !groups.length) groups.push({ label, items: [] });
    const link = picture.closest('a');
    const img = picture.querySelector('img');
    groups[groups.length - 1].items.push({
      picture,
      href: link ? link.href : '',
      src: img?.src || '',
      alt: img?.alt || '',
    });
  });

  const { dialog, open } = buildLightbox();
  groups.forEach(({ label, items }) => {
    const li = document.createElement('li');
    li.className = 'photo-mosaic-item photo-mosaic-category';
    li.append(items[0].picture);
    const overlay = document.createElement('div');
    overlay.className = 'photo-mosaic-overlay';
    const key = slug(label);
    if (ICONS.includes(key)) {
      const icon = document.createElement('span');
      icon.className = `photo-mosaic-icon photo-mosaic-icon-${key}`;
      icon.setAttribute('aria-hidden', 'true');
      overlay.append(icon);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-mosaic-label';
    button.textContent = label || 'View gallery';
    button.addEventListener('click', () => open(items));
    overlay.append(button);
    li.append(overlay);
    ul.append(li);
  });
  block.classList.add('categories');
  block.replaceChildren(ul, dialog);
}

export function enableGallery(block) {
  const pictures = [...block.querySelectorAll('.photo-mosaic-item picture')];
  const { dialog, open } = buildLightbox();
  const slides = pictures.map((picture) => {
    const img = picture.querySelector('img');
    return { src: img.currentSrc || img.src, alt: img.alt };
  });
  pictures.forEach((picture, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo-mosaic-open';
    button.setAttribute('aria-label', `View ${slides[index].alt || 'gallery'} photo ${index + 1}`);
    picture.before(button);
    button.append(picture);
    button.addEventListener('click', () => open(slides, index));
  });
  block.classList.add('gallery');
  block.append(dialog);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'photo-mosaic-list';

  if (isCategories(block)) {
    decorateCategories(block, ul);
    return;
  }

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
