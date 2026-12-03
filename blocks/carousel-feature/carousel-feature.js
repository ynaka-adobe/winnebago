import { createOptimizedPicture, fetchPlaceholders } from '../../scripts/aem.js';

/**
 * carousel-feature: horizontally scrolling feature cards
 * (image on top, heading + text below). Several cards are visible
 * at once on wide screens; prev/next buttons scroll by one card.
 * Each authored row is one slide: cell 1 image, cell 2 content.
 */

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function updateButtons(block) {
  const track = block.querySelector('.carousel-feature-slides');
  const prev = block.querySelector('.carousel-feature-prev');
  const next = block.querySelector('.carousel-feature-next');
  if (!track || !prev || !next) return;
  const max = track.scrollWidth - track.clientWidth - 1;
  prev.disabled = track.scrollLeft <= 0;
  next.disabled = track.scrollLeft >= max;
}

function scrollByCard(block, dir) {
  const track = block.querySelector('.carousel-feature-slides');
  const slide = track.querySelector('.carousel-feature-slide');
  if (!slide) return;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  track.scrollBy({ left: dir * (slide.offsetWidth + gap), behavior: 'smooth' });
}

let carouselId = 0;
export default async function decorate(block) {
  carouselId += 1;
  const id = `carousel-feature-${carouselId}`;
  block.id = id;
  const placeholders = await fetchPlaceholders();
  block.setAttribute('role', 'region');
  const { carousel: roleLabel } = placeholders;
  block.setAttribute('aria-roledescription', roleLabel || 'Carousel');

  const rows = [...block.querySelectorAll(':scope > div')];
  const track = document.createElement('ul');
  track.className = 'carousel-feature-slides';

  rows.forEach((row, idx) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-feature-slide';
    slide.id = `${id}-slide-${idx}`;
    [...row.children].forEach((cell) => {
      const onlyPicture = cell.querySelector('picture') && !cell.textContent.trim();
      cell.className = onlyPicture ? 'carousel-feature-slide-image' : 'carousel-feature-slide-content';
      slide.append(cell);
    });
    const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
    track.append(slide);
    row.remove();
  });

  optimizeImages(track);

  const container = document.createElement('div');
  container.className = 'carousel-feature-slides-container';
  container.append(track);

  if (rows.length > 1) {
    const nav = document.createElement('div');
    nav.className = 'carousel-feature-navigation';
    const chevron = (d) => `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentcolor" stroke-width="1"/></svg>`;
    nav.innerHTML = `
      <button type="button" class="carousel-feature-prev" aria-controls="${id}" aria-label="${placeholders.previousSlide || 'Previous Slide'}">${chevron('m22.5,0l-15,15l15,15')}</button>
      <button type="button" class="carousel-feature-next" aria-controls="${id}" aria-label="${placeholders.nextSlide || 'Next Slide'}">${chevron('m7.5,0l15,15l-15,15')}</button>`;
    container.append(nav);
    nav.querySelector('.carousel-feature-prev').addEventListener('click', () => scrollByCard(block, -1));
    nav.querySelector('.carousel-feature-next').addEventListener('click', () => scrollByCard(block, 1));
    track.addEventListener('scroll', () => updateButtons(block), { passive: true });
    // the section is hidden while loading, so re-check once the track is laid out and on resize
    new ResizeObserver(() => updateButtons(block)).observe(track);
  }

  block.textContent = '';
  block.append(container);
  updateButtons(block);
}
