/* eslint-disable */
/* global WebImporter */

/**
 * embed-media parser.
 * Block contract (blocks/embed-media/README.md): one cell holding an optional
 * poster image, the video link (YouTube, Vimeo or .mp4) and optional caption.
 * Variant 'player' (no poster, player loads in view) when the source has no
 * poster image, e.g. div.all-electric-video-container with a bare iframe.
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

export default function parse(element, { document }) {
  const content = [];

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
    a.textContent = url;
    p.append(a);
    content.push(p);
  }

  const cells = [[content.length ? content : '']];
  const name = poster ? 'embed-media' : 'embed-media (player)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
