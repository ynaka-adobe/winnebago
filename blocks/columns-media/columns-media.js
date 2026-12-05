import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * columns-media: two-column media + content split.
 * Default: full-bleed 50/50 split; the media cell may hold a poster image
 * plus a video link (YouTube, Vimeo or .mp4) that plays inline on click.
 * Option `image`: contained image column + heading and link list.
 * Option `narrow-image`: small contained image (logo) beside left-aligned copy.
 * Option `wide-image` with a CTA link: left-aligned heading, copy and text-link CTA
 * (marked `columns-media-feature`); without links it stays the centred statement.
 */

const VIDEO_RE = /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;

function videoEmbedUrl(href) {
  const url = new URL(href, window.location.href);
  if (/youtu\.be/.test(url.hostname)) return `https://www.youtube.com/embed/${url.pathname.slice(1)}?autoplay=1&rel=0`;
  if (/youtube\.com/.test(url.hostname)) {
    const id = url.searchParams.get('v') || url.pathname.split('/').pop();
    return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
  }
  if (/vimeo\.com/.test(url.hostname)) return `https://player.vimeo.com/video/${url.pathname.split('/').filter(Boolean).pop()}?autoplay=1`;
  return null;
}

function playVideo(cell, href) {
  const embed = videoEmbedUrl(href);
  const frame = document.createElement('div');
  frame.className = 'columns-media-video';
  if (embed) {
    const iframe = document.createElement('iframe');
    iframe.src = embed;
    iframe.title = 'Video';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.allowFullscreen = true;
    frame.append(iframe);
  } else {
    const video = document.createElement('video');
    video.src = href;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    frame.append(video);
  }
  cell.replaceChildren(frame);
}

function setupVideo(cell) {
  const link = [...cell.querySelectorAll('a[href]')].find((a) => VIDEO_RE.test(a.href));
  if (!link) return;
  const { href } = link;
  const label = link.textContent.trim() || 'Play video';
  const pic = link.querySelector('picture');
  if (pic) {
    // poster image wrapped in the video link: keep the image, drop the link
    link.replaceWith(pic);
  } else {
    const p = link.closest('p');
    (p && !p.querySelector('picture') ? p : link).remove();
  }
  cell.classList.add('columns-media-has-video');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'columns-media-play';
  button.setAttribute('aria-label', label);
  cell.append(button);
  cell.addEventListener('click', () => playVideo(cell, href), { once: true });
}

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-media-${cols.length}-cols`);

  // option `wide-image`: alternate the photo side (left, right, left, …)
  // across the wide-image blocks of a section, as on the source homepage
  if (block.classList.contains('wide-image')) {
    const scope = block.closest('.section') || block.parentElement;
    const index = scope ? [...scope.querySelectorAll('.columns-media.wide-image')].indexOf(block) : 0;
    if (index % 2 === 1) block.classList.add('columns-media-reverse');
  }

  // wide-image feature: a content cell carrying a CTA link is a left-aligned feature panel
  if (block.classList.contains('wide-image') && [...block.querySelectorAll(':scope > div > div')]
    .some((col) => !col.querySelector('picture') && col.querySelector('a[href]'))) {
    block.classList.add('columns-media-feature');
  }

  [...block.children].forEach((row) => {
    [...row.children].forEach((col) => {
      if (col.querySelector('picture')) {
        const text = col.cloneNode(true);
        text.querySelectorAll('picture, a').forEach((el) => el.remove());
        if (!text.textContent.trim()) {
          col.classList.add('columns-media-img-col');
          setupVideo(col);
          return;
        }
      }
      col.classList.add('columns-media-content-col');
    });
  });

  // narrow-image with a CTA button (e.g. logo beside heading, copy and a
  // "Contact a Shopping Concierge" pill): compact logo column, left-aligned CTA
  if (block.classList.contains('narrow-image')
    && block.querySelector('.columns-media-content-col .button-container a.button')) {
    block.classList.add('columns-media-has-cta');
  }

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]));
  });
}
