/* eslint-disable */
/* global WebImporter */

/**
 * hero-banner parser.
 * Block contract (blocks/hero-banner/README.md): background image (or a video
 * link for a background video) + title + subheading + CTA.
 * Rows: row 1 background image (and video link when present); row 2 text.
 * Variants (blocks/hero-banner/metadata.json, CSS-only):
 *  - dark-grey-2: background video banners
 *  - dark-2: image-led screen-height banner whose heading is visually hidden
 *    (e.g. /gowhereyoufeel hero)
 *  - dark: darkened image with visible overlaid text
 * Content-page model / landing heroes (section.paragraphContainerDesignLayout1):
 *  - grey: photo without a scrim (image-filter--none) over the grey #7E7E7E section
 *    backdrop, left-aligned title + subtitle (e.g. /access, /models/elora-resa-family)
 *  - dark-grey: darkened photo (image-filter--darken) over the grey #7E7E7E backdrop
 *    (e.g. /about-us/why-winnebago/product-features statement, /models/adventurer)
 *  - dark-2 with a background video: a video hero (all-electric-header-hero) without the
 *    grey backdrop (/all-electric); a video over the grey backdrop stays dark-grey-2
 */
const ORIGIN = 'https://www.winnebago.com';
const VIDEO_RE = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;

function absUrl(href) {
  if (!href) return '';
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href, ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function imageUrl(src) {
  const url = absUrl(src);
  return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function pickBackground(element) {
  const imgs = Array.from(element.querySelectorAll('img[src]'));
  return imgs.find((i) => /u-display-above-sm/.test(i.className))
    || imgs.find((i) => /background-image__cover/.test(i.className))
    || imgs[0];
}

function findVideo(element) {
  const nodes = Array.from(element.querySelectorAll('video source[src], video[src], iframe[src], a[href]'));
  for (let i = 0; i < nodes.length; i += 1) {
    const u = nodes[i].getAttribute('src') || nodes[i].getAttribute('href');
    if (u && VIDEO_RE.test(u)) {
      const abs = absUrl(u);
      const m = abs.match(/youtube(?:-nocookie)?\.com\/embed\/([^?/]+)/);
      return m ? `https://www.youtube.com/watch?v=${m[1]}` : abs;
    }
  }
  // The source's YouTube iframe gets its src from script; the id is on data-video.
  const holder = element.querySelector('[data-video]');
  const id = holder && (holder.getAttribute('data-video') || '').trim();
  if (id) return /^https?:/.test(id) ? absUrl(id) : `https://www.youtube.com/watch?v=${id}`;
  return '';
}

export default function parse(element, { document }) {
  const cells = [];

  const media = [];
  const bg = pickBackground(element);
  if (bg) {
    const img = document.createElement('img');
    img.src = imageUrl(bg.getAttribute('src'));
    img.alt = (bg.getAttribute('alt') || '').trim();
    // homepage photo hero (Meet Rhapsody, hero-banner (dark) headline layout): the CMS alt is
    // " - <CTA label>", which says nothing about the photo, so it becomes decorative.
    if (element.querySelector('.homepage__single-image-video-banner') || element.matches('.homepage__single-image-video-banner')) {
      const alt = img.alt.replace(/^-\s*/, '');
      const ctaLabels = Array.from(element.querySelectorAll('.paragraph-container__button a'))
        .map((a) => cleanText(a).toLowerCase());
      img.alt = ctaLabels.includes(alt.toLowerCase()) ? '' : alt;
    }
    media.push(img);
  }
  const video = findVideo(element);
  if (video) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = video;
    a.textContent = video;
    p.append(a);
    media.push(p);
  }
  if (media.length) cells.push([media]);

  const content = [];
  let hiddenHeading = false;
  element.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((el) => {
    if (el.parentElement && el.parentElement.closest('p')) return;
    const t = cleanText(el);
    if (!t) {
      // A paragraph holding only an image (the "GoLife Community" logo) is content, not the
      // background: keep the image itself.
      const logo = el.tagName === 'P' && el.querySelector('img');
      if (logo && logo !== bg) {
        const p = document.createElement('p');
        const img = document.createElement('img');
        img.src = imageUrl(logo.getAttribute('src'));
        img.alt = (logo.getAttribute('alt') || '').trim();
        p.append(img);
        content.push(p);
      }
      return;
    }
    if (/^H[1-6]$/.test(el.tagName)) {
      if (/\bu-sr-only\b/.test(el.className)) hiddenHeading = true;
      const h = document.createElement(el.tagName.toLowerCase());
      h.textContent = t;
      content.push(h);
      return;
    }
    const n = el.cloneNode(true);
    n.removeAttribute('class');
    n.removeAttribute('style');
    n.querySelectorAll('[style],[class]').forEach((x) => { x.removeAttribute('style'); x.removeAttribute('class'); });
    n.querySelectorAll('a[href]').forEach((a) => { a.href = absUrl(a.getAttribute('href')); });
    content.push(n);
  });
  element.querySelectorAll('a[href]').forEach((a) => {
    if (a.closest('p, li, h1, h2, h3, h4, h5, h6') || !cleanText(a)) return;
    if (VIDEO_RE.test(a.getAttribute('href'))) return;
    const p = document.createElement('p');
    const link = document.createElement('a');
    link.href = absUrl(a.getAttribute('href'));
    link.textContent = cleanText(a);
    p.append(link);
    content.push(p);
  });
  // Text-only header without heading/paragraph markup (React apps under #root, e.g. the
  // parts catalog div.homePage-Header > span "3D/2D Parts Catalog"): the text is the title
  // (text row; no background image row, as for other image-less heroes). Only applies when
  // nothing else was found, so existing heroes keep their output.
  if (!media.length && !content.length && cleanText(element)) {
    const h = document.createElement('h1');
    h.textContent = cleanText(element);
    content.push(h);
  }
  if (content.length) cells.push([content]);
  if (!cells.length) cells.push(['']);

  const section = element.matches('section') ? element : (element.querySelector('section') || element);
  const sectionStyle = (section.getAttribute('style') || '').toLowerCase();
  const greyBackdrop = /background-color\s*:\s*#7e7e7e\b/.test(sectionStyle);
  const hasBackdrop = /background-color\s*:/.test(sectionStyle);
  const darkened = !!element.querySelector('.image-filter--darken');
  let variant = '';
  if (video && !hasBackdrop && section.classList.contains('all-electric-header-hero')) variant = 'dark-2';
  else if (video) variant = 'dark-grey-2';
  else if (greyBackdrop && section.classList.contains('paragraphContainerDesignLayout1')) variant = darkened ? 'dark-grey' : 'grey';
  else if (hiddenHeading || element.querySelector('.screen-height, .paragraph-container--height-screen')) variant = 'dark-2';
  else if (element.querySelector('.image-filter--darken')) variant = 'dark';
  // plain photo hero whose title + subtitle are centred white text (.u-ta-center, section
  // color #fff, e.g. the owners video library "Video Library" banner) -> 'center'
  else if (element.querySelector('.u-ta-center :is(h1, h2, h3)') && /(^|;)\s*color\s*:\s*#fff(fff)?\b/.test(sectionStyle)) variant = 'center';
  const name = variant ? `hero-banner (${variant})` : 'hero-banner';

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
