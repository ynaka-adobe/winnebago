/* eslint-disable */
/* global WebImporter */

/**
 * embed-media parser.
 * Block contract (blocks/embed-media/README.md): one cell holding an optional
 * poster image, the video link (YouTube, Vimeo or .mp4) and optional caption.
 * Variant 'player' (no poster, player loads in view) when the source has no
 * poster image, e.g. div.all-electric-video-container with a bare iframe.
 * Content-page shapes:
 *  - video-library detail (div.video__image-wrapper, widened to div.video-library__video): ytimg
 *    thumbnail, a.video__play-button [data-yt-id] (its href is the page itself), duration p,
 *    h3.video__title, date / views p, p.video__subtitle -> 'embed-media (card)' (poster, duration,
 *    title, date, views, description, YouTube link)
 *  - YouTube overlay player (.youtube-video-embed[data-video] + .video-embed-overlay poster
 *    and a "Play Video" button, /owners/support-your-parks) -> 'embed-media (red)', the link
 *    labelled with the button text (the block's red pill)
 *  - Dynamicweb Google map (div.dynamicweb-map, factory-tour / service-center pages): the
 *    rendered tiles and its "No matches" list are dropped; the map centre from the inline
 *    Dynamicweb.Map options (center: [lat, lng]) or the page's google.com/maps directions
 *    link becomes a Google Maps link -> 'embed-media (light)' (map loads in view)
 */
const ORIGIN = 'https://www.winnebago.com';

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

// YouTube embed URLs -> canonical watch URL; others resolved as-is
function videoUrl(src) {
  const abs = absUrl(src.startsWith('//') ? `https:${src}` : src);
  try {
    const u = new URL(abs);
    if (/youtube(-nocookie)?\.com$/.test(u.hostname) && u.pathname.startsWith('/embed/')) {
      const id = u.pathname.split('/')[2];
      if (id) return `https://www.youtube.com/watch?v=${id}`;
    }
    if (/player\.vimeo\.com$/.test(u.hostname)) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (id) return `https://vimeo.com/${id}`;
    }
    return u.href;
  } catch (e) {
    return abs;
  }
}

// Google map: centre from the inline Dynamicweb.Map options, else the directions link
function mapUrl(element, document) {
  const scopes = [element, element.parentElement, document].filter(Boolean);
  for (const scope of scopes) {
    for (const s of Array.from(scope.querySelectorAll('script'))) {
      const m = (s.textContent || '').match(/center\s*:\s*\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/);
      if (m) return `https://www.google.com/maps?q=${m[1]},${m[2]}`;
    }
    const dir = Array.from(scope.querySelectorAll('a[href*="google.com/maps"]'))[0];
    if (dir) {
      const href = dir.getAttribute('href');
      const place = (href.match(/\/maps\/(?:dir\/\/|place\/|search\/)([^/?#]+)/) || [])[1];
      if (place) return `https://www.google.com/maps?q=${encodeURIComponent(decodeURIComponent(place).replace(/\+/g, ' '))}`;
      const q = (() => { try { return new URL(href, ORIGIN).searchParams.get('q'); } catch (e) { return ''; } })();
      if (q) return `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
    }
  }
  return '';
}

export default function parse(element, { document }) {
  const content = [];

  // Video library card: the catalog scopes the thumbnail (div.video__image-wrapper) only; the
  // card (div.video-library__video) also holds the title, date, views and description
  // (div.video__content). Widen to the card -> 'embed-media (card)': one cell, poster image
  // above the text (duration, title, date, views, description) and the YouTube link. The
  // separate .video__content--top mapping is then detached and skipped.
  const card = element.closest('.video-library__video');
  if (card && card !== element && card.querySelector('.video__content')) {
    element = card;
  }
  const isCard = element.matches('.video-library__video');

  if (element.querySelector('.dynamicweb-map') || element.matches('.dynamicweb-map')) {
    const href = mapUrl(element, document);
    const cell = [];
    if (href) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = href;
      p.append(a);
      cell.push(p);
    }
    const mapBlock = WebImporter.Blocks.createBlock(document, { name: 'embed-media (light)', cells: [[cell.length ? cell : '']] });
    element.replaceWith(mapBlock);
    return;
  }

  // video source: iframe, <video>, or a video link
  let src = '';
  const iframe = element.querySelector('iframe[src], iframe[data-src]');
  if (iframe) src = iframe.getAttribute('src') || iframe.getAttribute('data-src');
  if (!src) {
    const v = element.querySelector('video[src], video source[src]');
    if (v) src = v.getAttribute('src');
  }
  if (!src) {
    const a = Array.from(element.querySelectorAll('a[href]'))
      .find((x) => /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i.test(x.getAttribute('href')));
    if (a) src = a.getAttribute('href');
  }
  // YouTube id carried on data attributes (video library play button, overlay player)
  let ytId = '';
  if (!src) {
    const holder = element.querySelector('[data-yt-id], .youtube-video-embed[data-video], [data-video]');
    ytId = holder ? (holder.getAttribute('data-yt-id') || holder.getAttribute('data-video') || '').trim() : '';
    if (ytId && /^[\w-]{6,}$/.test(ytId)) src = `https://www.youtube.com/watch?v=${ytId}`;
    else ytId = '';
  }
  if (!src) {
    const thumb = Array.from(element.querySelectorAll('img[src]'))
      .map((i) => (i.getAttribute('src').match(/ytimg\.com\/vi(?:_webp)?\/([\w-]{6,})\//) || [])[1])
      .find(Boolean);
    if (thumb) src = `https://www.youtube.com/watch?v=${thumb}`;
  }
  const playButton = element.querySelector('.video-embed-overlay .video-play-button, .video-embed-overlay button');
  const isRed = !!element.querySelector('.youtube-video-embed') && !!playButton && !!src;

  // poster image
  const poster = element.querySelector('img[src]');
  if (poster) {
    const img = document.createElement('img');
    img.src = absUrl(poster.getAttribute('src'));
    img.alt = (poster.getAttribute('alt') || '').trim();
    content.push(img);
  }

  // caption / intro text
  element.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
    if (el.parentElement && el.parentElement.closest('p')) return;
    if (el.closest('button')) return;
    const t = cleanText(el);
    if (!t) return;
    const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : 'p';
    const n = document.createElement(tag);
    n.textContent = t;
    content.push(n);
  });

  if (src) {
    const url = videoUrl(src);
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = url;
    a.textContent = isRed ? (cleanText(playButton) || 'Play Video') : url;
    p.append(a);
    content.push(p);
  }

  const cells = [[content.length ? content : '']];
  let name = poster ? 'embed-media' : 'embed-media (player)';
  if (isRed && poster) name = 'embed-media (red)';
  if (isCard && poster) name = 'embed-media (card)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
