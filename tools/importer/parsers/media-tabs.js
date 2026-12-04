/* eslint-disable */
/* global WebImporter */

/**
 * media-tabs parser.
 * Block contract (blocks/media-tabs/README.md): one row per tab,
 * [tab label | media panel: image(s), video/360 embed link, or a /fragments/ link].
 * A panel holding only a /fragments/ link loads that fragment (loadFragment), so a tab
 * can hold a full gallery block.
 *
 * Source 1 - model-page gallery (#Block__Gallery):
 *   div.tabbed-content-tabs > ul.tabs-list (the instance): button.gallery-tab[data-target]
 *   per tab ("Exterior" / "Interior" / "Video", "Photos" / "360"); the photo grid next to
 *   it (div.gallery-preview-wrapper > .gallery-grid > .gallery-item.<target>) holds the
 *   tab's media (data-type image | iframe, data-src). Each tab becomes a fragment
 *   (params.fragments, path /fragments/gallery/<page path>/<tab>) holding:
 *     - photos  -> a photo-mosaic block (the site's gallery grid, one picture per row)
 *     - YouTube / Vimeo / mp4 -> an embed-media block per video (thumbnail poster + link)
 *     - other iframes (Matterport 360 tours) -> a link paragraph
 *   and the panel cell holds only the fragment link. The gallery grid is consumed, so the
 *   photo-mosaic instance on the same grid is skipped by the importer (no duplicate).
 *   Without params.fragments (e.g. a stand-alone run), the media goes inline in the panel.
 *   The "Gallery" h2 beside the list stays as default content.
 * Source 2 - all-electric feature tabs (#Block__PageContentRow > div.tabbed-content):
 *   .tabbed-content-tabs li button = labels; .tabbed-content-tab.tab-<slug> = panels with a
 *   top image, title, text and image/heading/text features; written inline in the panel.
 */
const ORIGIN = 'https://www.winnebago.com';
const VIDEO_RE = /youtube(-nocookie)?\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;

function absUrl(href) {
  if (!href) return '';
  if (/^(mailto:|tel:)/i.test(href)) return href;
  try {
    return new URL(href.startsWith('//') ? `https:${href}` : href.trim().replace(/ /g, '%20'), ORIGIN).href;
  } catch (e) {
    return href;
  }
}

function cleanText(el) {
  return (el && el.textContent ? el.textContent : '').replace(/[\s ]+/g, ' ').trim();
}

function slug(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tab';
}

// YouTube embed -> watch URL, Vimeo player -> vimeo.com/<id>
function videoUrl(src) {
  const abs = absUrl(src);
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

function makeImg(srcEl, document, alt) {
  const img = document.createElement('img');
  img.src = absUrl(srcEl.getAttribute('src'));
  img.alt = alt !== undefined ? alt : (srcEl.getAttribute('alt') || '').trim();
  return img;
}

function linkP(href, text, document) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text || href;
  p.append(a);
  return p;
}

// Same rules as the import script's pagePath(): ProductID query joins the path.
function pagePath(params) {
  try {
    const u = new URL(params.originalURL);
    let raw = u.pathname.replace(/\/$/, '').replace(/\.html?$/, '');
    const productId = u.searchParams.get('ProductID') || u.searchParams.get('productid');
    if (productId) raw = `${raw}-${productId}`;
    return raw || '/index';
  } catch (e) {
    return '/index';
  }
}

function sanitize(path) {
  if (WebImporter.FileUtils && WebImporter.FileUtils.sanitizePath) return WebImporter.FileUtils.sanitizePath(path);
  return path.toLowerCase().replace(/[^a-z0-9/_-]+/g, '-');
}

// gallery alts are generic ("Exterior view"): keep them only when they say more than the tab
function galleryAlt(img, label) {
  const alt = (img.getAttribute('alt') || '').trim();
  return alt && alt.toLowerCase() !== `${label} view`.toLowerCase() ? alt : `${label} view`;
}

/** Media of one gallery tab: { photos: [img], videos: [{ poster, href }], links: [href] } */
function tabMedia(items, label, document) {
  const media = { photos: [], videos: [], links: [] };
  items.forEach((item) => {
    const type = (item.getAttribute('data-type') || '').toLowerCase();
    const src = item.getAttribute('data-src') || '';
    const img = item.querySelector('img[src]');
    if (type === 'iframe' || (src && !/\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(src) && !img)) {
      if (!src) return;
      if (VIDEO_RE.test(src)) media.videos.push({ poster: img ? makeImg(img, document, galleryAlt(img, label)) : null, href: videoUrl(src) });
      else media.links.push(absUrl(src));
      return;
    }
    if (img) media.photos.push(makeImg(img, document, galleryAlt(img, label)));
    else if (src) {
      const i = document.createElement('img');
      i.src = absUrl(src);
      i.alt = `${label} view`;
      media.photos.push(i);
    }
  });
  return media;
}

function fragmentContent(media, label, document) {
  const holder = document.createElement('div');
  if (media.photos.length) {
    holder.append(WebImporter.Blocks.createBlock(document, {
      name: 'photo-mosaic',
      cells: media.photos.map((img) => [img, '']),
    }));
  }
  media.videos.forEach((v) => {
    const cell = [];
    if (v.poster) {
      const p = document.createElement('p');
      p.append(v.poster);
      cell.push(p);
    }
    cell.push(linkP(v.href, v.href, document));
    holder.append(WebImporter.Blocks.createBlock(document, { name: 'embed-media', cells: [[cell]] }));
  });
  media.links.forEach((href) => holder.append(linkP(href, `${label} tour`, document)));
  return holder;
}

function inlinePanel(media, label, document) {
  const out = [];
  media.photos.forEach((img) => {
    const p = document.createElement('p');
    p.append(img);
    out.push(p);
  });
  media.videos.forEach((v) => out.push(linkP(v.href, v.href, document)));
  media.links.forEach((href) => out.push(linkP(href, `${label} tour`, document)));
  return out;
}

function parseGallery(element, document, params) {
  const list = element.matches('ul') ? element : (element.querySelector('ul') || element);
  const scope = element.closest('#Block__Gallery') || element.closest('.pdp-gallery')
    || (element.closest('.tabbed-content-tabs') || element).parentElement || element;
  const wrapper = scope.querySelector('.gallery-preview-wrapper');
  const allItems = wrapper ? Array.from(wrapper.querySelectorAll('.gallery-item')) : [];
  const canFragment = params && Array.isArray(params.fragments) && params.originalURL;
  const base = canFragment ? sanitize(`/fragments/gallery${pagePath(params)}`) : '';

  const cells = [];
  Array.from(list.querySelectorAll('li')).forEach((li) => {
    const btn = li.querySelector('button, a') || li;
    const label = cleanText(btn);
    const target = (btn.getAttribute && btn.getAttribute('data-target')) || label;
    if (!label) return;
    const items = allItems.filter((it) => it.classList.contains(target));
    const media = tabMedia(items, label, document);
    const empty = !media.photos.length && !media.videos.length && !media.links.length;
    if (empty) {
      cells.push([label, '']);
      return;
    }
    if (canFragment) {
      const path = `${base}/${slug(target)}`;
      params.fragments.push({ element: fragmentContent(media, label, document), path });
      cells.push([label, linkP(`${ORIGIN}${path}`, `${ORIGIN}${path}`, document)]);
      return;
    }
    cells.push([label, inlinePanel(media, label, document)]);
  });
  if (!cells.length) cells.push(['', '']);

  if (wrapper && !wrapper.contains(element)) wrapper.remove();
  return cells;
}

const INLINE_OK = new Set(['STRONG', 'B', 'EM', 'I', 'SUP', 'SUB', 'A', 'U', 'BR']);

function appendInline(target, node, document) {
  if (node.nodeType === 3) {
    target.append(document.createTextNode(node.textContent.replace(/ /g, ' ')));
    return;
  }
  if (node.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(node.tagName)) return;
  if (INLINE_OK.has(node.tagName)) {
    const href = node.getAttribute('href') || '';
    if (node.tagName === 'A' && (!href || /^javascript:/i.test(href))) {
      node.childNodes.forEach((c) => appendInline(target, c, document));
      return;
    }
    const el = document.createElement(node.tagName.toLowerCase());
    if (node.tagName === 'A') el.href = absUrl(href);
    node.childNodes.forEach((c) => appendInline(el, c, document));
    target.append(el);
  } else {
    node.childNodes.forEach((c) => appendInline(target, c, document));
  }
}

// rich panel (all-electric): images, headings (title h2, feature titles h3), text, links
function richPanel(panel, document) {
  const out = [];
  panel.querySelectorAll('img[src], h1, h2, h3, h4, h5, h6, p, ul, ol').forEach((el) => {
    if (el.parentElement && el.parentElement.closest('p, ul, ol, h1, h2, h3, h4, h5, h6')) return;
    if (el.tagName === 'IMG') {
      const p = document.createElement('p');
      p.append(makeImg(el, document));
      out.push(p);
      return;
    }
    if (!cleanText(el)) return;
    if (/^H[1-6]$/.test(el.tagName)) {
      const level = el.closest('.paragraph-container-title-block') ? 'h3' : 'h4';
      const h = document.createElement(level);
      h.textContent = cleanText(el);
      out.push(h);
      return;
    }
    const n = document.createElement(el.tagName.toLowerCase());
    if (/^(UL|OL)$/.test(el.tagName)) {
      el.querySelectorAll(':scope > li').forEach((li) => {
        const item = document.createElement('li');
        li.childNodes.forEach((c) => appendInline(item, c, document));
        if (cleanText(item)) n.append(item);
      });
    } else {
      el.childNodes.forEach((c) => appendInline(n, c, document));
    }
    if (cleanText(n)) out.push(n);
  });
  return out;
}

function parseTabbedContent(element, document) {
  const cells = [];
  const buttons = Array.from(element.querySelectorAll('.tabbed-content-tabs li'));
  const panels = Array.from(element.querySelectorAll('.tabbed-content-tab'));
  buttons.forEach((li, i) => {
    const label = cleanText(li.querySelector('button, a') || li);
    if (!label) return;
    const key = Array.from(li.classList).find((c) => /^title-tab-./.test(c));
    const name = key ? key.replace(/^title-tab-/, '') : '';
    const panel = (name && panels.find((p) => p.classList.contains(`tab-${name}`))) || panels[i];
    const content = panel ? richPanel(panel, document) : [];
    cells.push([label, content.length ? content : '']);
  });
  if (!cells.length) cells.push(['', '']);
  return cells;
}

export default function parse(element, { document, params }) {
  const isTabbedContent = element.matches('.tabbed-content')
    || (!element.matches('ul') && !!element.querySelector('.tabbed-content-tab'));
  const cells = isTabbedContent
    ? parseTabbedContent(element, document)
    : parseGallery(element, document, params);
  const block = WebImporter.Blocks.createBlock(document, { name: 'media-tabs', cells });
  element.replaceWith(block);
}
