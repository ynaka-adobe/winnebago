/* eslint-disable */
/* global WebImporter */

/**
 * Winnebago cleanup transformer.
 *
 * beforeTransform: only the catalog-captured removals (page-specific
 * pageCleanup replay, then site-wide catalog rules for pages without a
 * page-specific list). Site chrome stays in place so the captured selectors
 * (recorded with header/footer present) still resolve.
 *
 * afterTransform: remove site chrome and non-authorable markup.
 */

// migration-work/catalog-template.json cleanup.rules[]
const CATALOG_RULES = [
  '[id*="usercentrics"]',
  'body [class*="modal"]:not(nav *)',
];

const TRACKING_IFRAME = /googletagmanager|doubleclick|google-analytics|facebook\.com\/tr|usercentrics|bat\.bing|hotjar|aimbase|rollick/i;

function normalizeUrl(raw) {
  if (!raw) return '';
  try {
    const u = new URL(raw);
    let path = u.pathname.replace(/\/+$/, '');
    if (!path) path = '';
    return `${u.origin.toLowerCase()}${path.toLowerCase()}${u.search}`;
  } catch (e) {
    return String(raw).split('#')[0].replace(/\/+$/, '').toLowerCase();
  }
}

function getPageUrl(payload) {
  const p = payload || {};
  return (p.params && p.params.originalURL) || p.url || (p.document && p.document.URL) || '';
}

function findPageCleanup(pageCleanup, pageUrl) {
  if (!pageCleanup || typeof pageCleanup !== 'object') return null;
  if (pageCleanup[pageUrl]) return pageCleanup[pageUrl];
  const target = normalizeUrl(pageUrl);
  if (!target) return null;
  const key = Object.keys(pageCleanup).find((k) => normalizeUrl(k) === target);
  return key ? pageCleanup[key] : null;
}

function safeQueryAll(root, selector) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (e) {
    return [];
  }
}

function isInsideMain(el) {
  return !!(el.closest && el.closest('main, [role="main"]'));
}

const CLUTTER_NAME = /modal|usercentrics|cookie|consent/i;

function isClutter(el) {
  if (CATALOG_RULES.some((rule) => { try { return el.matches(rule); } catch (e) { return false; } })) return true;
  const cls = typeof el.className === 'string' ? el.className : (el.getAttribute && el.getAttribute('class')) || '';
  return CLUTTER_NAME.test(`${el.id || ''} ${cls}`);
}

function removeAll(root, selectors) {
  selectors.forEach((sel) => safeQueryAll(root, sel).forEach((el) => el.remove()));
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const root = element;

  if (hookName === 'beforeTransform') {
    const template = (payload && payload.template) || {};
    const pageUrl = getPageUrl(payload);
    const pageList = findPageCleanup(template.pageCleanup, pageUrl);

    if (Array.isArray(pageList)) {
      // Replay captured selectors in order; remove only an unambiguous single match.
      // Positional selectors (body > div:nth-child(3)) were recorded on the live DOM
      // while pop-ups were being removed one by one, so on another DOM they can point at
      // real content (the whole .site wrapper, a spec section). Remove a match only when
      // it is clutter itself: it matches a catalog cleanup rule or is a modal, cookie or
      // consent element.
      pageList.forEach((entry) => {
        const sel = typeof entry === 'string' ? entry : entry && entry.selector;
        if (!sel) return;
        const matches = safeQueryAll(document, sel);
        if (matches.length === 1 && isClutter(matches[0])) matches[0].remove();
      });
    }
    // Site-wide catalog rules outside main, on every page (also after a pageCleanup replay):
    // e.g. body > div.modal-container holding #SignInModal and the video modal on /news.
    CATALOG_RULES.forEach((rule) => {
      safeQueryAll(document, rule).forEach((el) => {
        if (el.isConnected === false) return;
        if (!isInsideMain(el)) el.remove();
      });
    });
  }

  if (hookName === 'afterTransform') {
    // Inline YouTube links that the site script turned into modal triggers
    // (<a href="javascript:void(0)" onclick="Video.OpenVideoModal('pzaybe87q3A')">, article
    // bodies): restore the real video URL before the onclick attribute is dropped below.
    safeQueryAll(root, 'a[onclick*="OpenVideoModal"]').forEach((a) => {
      const m = (a.getAttribute('onclick') || '').match(/OpenVideoModal\(\s*['"`]([\w-]{6,})['"`]/);
      if (m) a.setAttribute('href', `https://www.youtube.com/watch?v=${m[1]}`);
      a.removeAttribute('role');
      if (/^play video$/i.test(a.getAttribute('title') || '')) a.removeAttribute('title');
    });

    // Article comments (#Block__UserComments): keep the posted comments, drop the script-only
    // "Reply" buttons, keep the bold author name; the italic moderation note becomes <em>.
    safeQueryAll(root, '#Block__UserComments .comment-detail button').forEach((el) => el.remove());
    safeQueryAll(root, '#Block__UserComments span.u-bold').forEach((span) => {
      const strong = document.createElement('strong');
      while (span.firstChild) strong.appendChild(span.firstChild);
      span.replaceWith(strong);
    });
    safeQueryAll(root, '#Block__UserComments p.u-italic').forEach((p) => {
      if (p.querySelector('em, i')) return;
      const em = document.createElement('em');
      while (p.firstChild) em.appendChild(p.firstChild);
      p.appendChild(em);
    });

    // Video library pagination: the prev/next buttons only carry screen-reader text
    // ("Previous Page" / "Next Page"); the visible copy is "Page 1 of 1".
    safeQueryAll(root, '.video-library__pagination button').forEach((el) => el.remove());

    // Site chrome
    removeAll(root, [
      '#Top',
      '#mobileTop',
      '#footer',
      '#Block__MasterFooterContent',
      '.aside--skip--nav',
      'a.countdownTimer-wrapper--link',
      'body > div.endpoints',
      'body > div.events-order-context',
      'div.endpoints[data-models]',
      'div.events-order-context[data-context]',
      // Body-level utility holders on content pages: the Salesforce (Aura / Lightning Out)
      // error holder, the Rollick widget host and the Bing UET beacon wrapper (zero-size,
      // hidden; its tracking <img> is removed below, the wrapper div would stay behind).
      '#auraErrorMessage',
      '#rollick-flux-host',
      '[id^="batBeacon"]',
      // PhotoSwipe lightbox UI on product gallery pages (#Block__Gallery .pswp): only viewer
      // controls ("Close", "Previous slide Next slide"), no photos (they live in .gallery-photo).
      '.pswp',
    ]);

    // Decorative footer artwork of the Cortona parts portal shell (/owners/owner-resources/parts/
    // parts-catalog, rendered by the portal's script): a 350KB SVG that Edge Delivery rejects
    // (SVG limit 40KB). Matched on the resolved src, whatever form the attribute takes.
    safeQueryAll(root, 'img').forEach((img) => {
      const src = `${img.getAttribute('src') || ''} ${img.src || ''} ${img.getAttribute('srcset') || ''}`;
      if (!/Footer_Background\.[\w]+\.svg/i.test(src)) return;
      const holder = img.closest('picture') || img;
      const p = holder.parentElement;
      holder.remove();
      if (p && p.tagName === 'P' && !p.textContent.trim() && !p.querySelector('img')) p.remove();
    });
    // It is usually a CSS background, turned into an image only after this transformer runs.
    safeQueryAll(root, '[style*="Footer_Background"]').forEach((el) => {
      el.style.removeProperty('background-image');
      el.style.removeProperty('background');
    });

    // Breadcrumb (#content > ul.breadcrumb, e.g. /owners/owner-resources/video-library) and
    // the rendered Google Map widget (.dynamicweb-map: tiles, controls and a "Keyboard
    // shortcuts" table, e.g. /about-us/copy-of-factory-tours). The map's address text and
    // "Get Directions" link live outside .dynamicweb-map and are kept. Skipped when a parser
    // turned it into a block table.
    safeQueryAll(root, 'ul.breadcrumb, .dynamicweb-map').forEach((el) => {
      if (!el.isConnected || el.closest('table') || el.querySelector('table th')) return;
      el.remove();
    });

    // Hidden handlebars templates and empty template holders
    removeAll(root, ['script[type="text/x-template"]']);
    safeQueryAll(root, '[data-template]').forEach((el) => {
      const hasMedia = el.querySelector('img, picture, video, iframe');
      if (!hasMedia && !el.textContent.trim()) el.remove();
    });

    // Tracking / non-authorable markup
    removeAll(root, ['script', 'style', 'noscript', 'link', 'meta[name]:not([name="description"])']);
    safeQueryAll(root, 'iframe').forEach((el) => {
      const src = el.getAttribute('src') || '';
      const hidden = el.getAttribute('width') === '0' || el.getAttribute('height') === '0'
        || /display:\s*none|visibility:\s*hidden/i.test(el.getAttribute('style') || '');
      if (!src || TRACKING_IFRAME.test(src) || hidden) el.remove();
    });

    // Unparsed leftovers (anything turned into a block table is kept):
    // decorative aria-hidden title watermarks ("BLOGGOLIFE", "NEWS"), the Date | Keyword
    // search-mode tabs, and an article filter no article-filter block was created from.
    const inBlockTable = (el) => !!(el.closest && el.closest('table')) || !!el.querySelector('table');
    // Pop-up chrome left inside main (MSRP disclaimer, Shopping Concierge pop-ups): the close
    // buttons, overlays and trigger inputs only carry "Close Modal Window" text. The pop-up
    // content itself is kept.
    removeAll(root, [
      // Dealer widget: the hidden Google-reviews pop-up ("Dealer Name", "Dealer Overall
      // Rating") and the hidden "Contact Dealer" form panel are result templates, not content.
      '[id^="Block__DealerLocatorWidget"] .modal-container',
      '#DealerFormContainer',
      // Compare Floorplans tray (#compareFloorplansContainer, floorplan finder pages): a
      // script-driven sticky widget whose selection slots, "Reset Selections / Close /
      // Compare" controls and comparison-table templates would otherwise land as stray
      // headings and paragraphs after the listing. The listing-toolbar block carries the
      // Compare toggle.
      '#compareFloorplansContainer',
      // Easy Price "Learn More" pop-up of the model finder results (#FmrContainer): opened
      // from a result card's price, not page content.
      '#FmrContainer #EasyPrice_LearnMoreModal',
      '.modal__close-btn',
      '.modal-overlay',
      'label[id*="ModalTrigger"]',
      'input[id*="ModalTrigger"]',
    ]);
    safeQueryAll(root, '[aria-hidden="true"][role="presentation"]').forEach((el) => {
      if (!el.isConnected || inBlockTable(el) || el.querySelector('img, picture, video')) return;
      el.remove();
    });
    safeQueryAll(root, '#Block__SearchTabs, #Block__ArticleListFilters').forEach((el) => {
      if (!el.isConnected || inBlockTable(el)) return;
      el.remove();
    });

    // A form that is only a button (no visible fields; hidden inputs allowed) is a call to
    // action, e.g. form#GetAllFeatures "View All Features": turn it into a bold (primary
    // button) link. Runs before the unwrap step below so the button label is kept.
    const FIELD = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="image"]):not([type="reset"]), select, textarea';
    safeQueryAll(root, 'form').forEach((form) => {
      if (!form.isConnected || form.querySelector(FIELD)) return;
      const buttons = safeQueryAll(form, 'button, input[type="submit"], input[type="button"]');
      if (buttons.length !== 1) return;
      const btn = buttons[0];
      const label = (btn.tagName === 'INPUT' ? (btn.getAttribute('value') || '') : btn.textContent)
        .replace(/\s+/g, ' ').trim();
      const action = (btn.getAttribute('formaction') || form.getAttribute('action') || '').trim();
      if (!label || !action) return;
      let href;
      try {
        href = new URL(action, 'https://www.winnebago.com').href;
      } catch (e) {
        return;
      }
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = label;
      strong.appendChild(a);
      p.appendChild(strong);
      form.replaceWith(p);
    });

    // An inline element that holds block content (a link wrapping the "Starting at / Sleeps /
    // Length" divs, a button left open around the floorplan form) makes the converter fold the
    // whole surrounding area into one paragraph. Unwrap it: its content moves out in place.
    // Links that wrap only an image stay links.
    const BLOCK_CONTENT = 'div, section, article, aside, table, h1, h2, h3, h4, h5, h6, p, ul, ol, dl, form, hr';
    safeQueryAll(root, 'a, button, span, label, strong, b, em, i, small').reverse().forEach((el) => {
      if (!el.querySelector(BLOCK_CONTENT)) return;
      const parent = el.parentNode;
      if (!parent) return;
      // A link wrapping a card ("WinPortal Motorized" heading + text on /dealers-only) keeps its
      // destination: the first heading without a link of its own becomes the link.
      const href = el.tagName === 'A' ? el.getAttribute('href') : null;
      if (href && !/^(#|javascript:)/i.test(href)) {
        const heading = el.querySelector('h1, h2, h3, h4, h5, h6');
        if (heading && !heading.querySelector('a') && heading.textContent.trim()) {
          const link = el.ownerDocument.createElement('a');
          link.setAttribute('href', href);
          while (heading.firstChild) link.appendChild(heading.firstChild);
          heading.appendChild(link);
        }
      }
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      el.remove();
    });

    // The catalog cuts each cards-category tile as its own block; the source shows them as one
    // row. Join neighbouring cards-category tables (same name and options) into one block.
    const blockName = (table) => {
      const th = table.querySelector(':scope > tbody > tr:first-child > th, :scope > tr:first-child > th, tr:first-child > th');
      return th ? th.textContent.replace(/\s+/g, ' ').trim().toLowerCase() : '';
    };
    // The plan comparison on /technology/winnebago-connect is cut into one table-comparison
    // block per row (header row .grey, feature rows .dark): join neighbouring rows into one
    // table-comparison block, whatever the row's option.
    const sameBlock = (a, b) => {
      if (/^table comparison\b/.test(a)) return /^table comparison\b/.test(b);
      return a === b;
    };
    safeQueryAll(root, 'table').forEach((table) => {
      if (!table.isConnected) return;
      const name = blockName(table);
      // accordion-faq: the catalog also cuts each FAQ item (#FaqAccordeonWrapper > div) apart.
      if (!/^(cards category|table comparison|accordion faq)\b/.test(name)) return;
      let next = table.nextElementSibling;
      let joined = false;
      while (next && next.tagName === 'TABLE' && sameBlock(name, blockName(next))) {
        joined = true;
        // Only the block table's own rows: a cell can hold a content table (the Camp Winnebago
        // FAQ price table), whose rows and tbody must not be picked up.
        const rows = Array.from(next.querySelectorAll(':scope > tbody > tr, :scope > thead > tr, :scope > tr')).slice(1);
        const body = table.querySelector(':scope > tbody') || table;
        rows.forEach((row) => body.appendChild(row));
        const after = next.nextElementSibling;
        next.remove();
        next = after;
      }
      // Joined comparison rows of mixed options become one plain table-comparison block.
      if (joined && /^table comparison\b/.test(name)) {
        const th = table.querySelector('tr:first-child > th');
        if (th) th.textContent = 'Table Comparison';
      }
    });

    // Edge Delivery rejects SVG images over 40KB and images over 20MB on preview (floorplan
    // drawings, the W_White.svg banner, full-size Rhapsody gallery photos). Route them through the
    // site's image service, which renders SVG to PNG and resizes photos.
    const IMAGE_SERVICE = 'https://www.winnebago.com/Admin/Public/GetImage.ashx';
    safeQueryAll(root, 'img[src]').forEach((img) => {
      const src = img.getAttribute('src');
      let url;
      try { url = new URL(src, 'https://www.winnebago.com/'); } catch (e) { return; }
      if (!/(^|\.)winnebago\.com$/.test(url.hostname)) return;
      if (/GetImage\.ashx$/i.test(url.pathname)) {
        if (/\.svg$/i.test(url.searchParams.get('Image') || '') && !/^png$/i.test(url.searchParams.get('Format') || '')) {
          url.searchParams.set('Format', 'png');
          img.setAttribute('src', url.href);
        }
        return;
      }
      if (!/^\/Files\//i.test(url.pathname)) return;
      const isSvg = /\.svg$/i.test(url.pathname);
      const inGallery = !!img.closest('table') && /photo mosaic/i.test(img.closest('table').querySelector('th')?.textContent || '');
      if (!isSvg && !(inGallery && /\.(jpe?g|png)$/i.test(url.pathname))) return;
      const service = new URL(IMAGE_SERVICE);
      service.searchParams.set('Width', isSvg ? '1920' : '2400');
      service.searchParams.set('Format', isSvg ? 'png' : 'WebP');
      service.searchParams.set('Image', decodeURIComponent(url.pathname));
      img.setAttribute('src', service.href);
    });

    // Tracking pixels (bat.bing.com, facebook.com/tr, ...) injected into the body as images.
    safeQueryAll(root, 'img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      if (!TRACKING_IFRAME.test(src)) return;
      const holder = img.closest('picture') || img;
      const parent = holder.parentElement;
      holder.remove();
      if (parent && parent.tagName === 'P' && !parent.textContent.trim() && !parent.querySelector('img')) parent.remove();
    });

    // Tracking attributes
    safeQueryAll(root, '[onclick], [data-gtm], [data-track], [data-tracking], [data-analytics]').forEach((el) => {
      ['onclick', 'data-gtm', 'data-track', 'data-tracking', 'data-analytics'].forEach((a) => el.removeAttribute(a));
    });
  }
}
