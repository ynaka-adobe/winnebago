/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-gated-landing.js
  var import_gated_landing_exports = {};
  __export(import_gated_landing_exports, {
    default: () => import_gated_landing_default
  });

  // tools/importer/parsers/hero-article.js
  var ORIGIN = "https://www.winnebago.com";
  function absUrl(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl(src) {
    const url = absUrl(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function pickBackground(element) {
    const imgs = Array.from(element.querySelectorAll("img[src]"));
    return imgs.find((i) => /u-display-above-sm/.test(i.className)) || imgs.find((i) => /background-image__cover/.test(i.className)) || imgs[0];
  }
  function parseArticleHead(element, document) {
    const cells = [];
    const bg = element.querySelector("img.background-image__cover[src], .background-image img[src]");
    if (bg && !/[?&]Image=(&|$)/i.test(bg.getAttribute("src"))) {
      const img = document.createElement("img");
      img.src = imageUrl(bg.getAttribute("src"));
      img.alt = (bg.getAttribute("alt") || "").trim();
      cells.push([img]);
    } else {
      cells.push([""]);
    }
    const content = [];
    element.querySelectorAll(".article__post-info, .article__category").forEach((el) => {
      const t = cleanText(el);
      if (!t) return;
      const p = document.createElement("p");
      const a = el.querySelector("a[href]");
      if (a) {
        const link = document.createElement("a");
        link.href = absUrl(a.getAttribute("href"));
        link.textContent = t;
        p.append(link);
      } else {
        p.textContent = t;
      }
      content.push(p);
    });
    const title = element.querySelector(".article__header, h1, h2");
    if (title && cleanText(title)) {
      const h = document.createElement(/^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : "h1");
      h.textContent = cleanText(title);
      content.push(h);
    }
    cells.push([content.length ? content : ""]);
    return cells;
  }
  function parse(element, { document }) {
    if (!element.querySelector(".article--date--and--category, .article__header")) {
      const head = element.closest("#Block__ArticleHead, .article-head");
      if (head && head !== element && head.querySelector(".article--date--and--category, .article__header")) {
        element = head;
      }
    }
    if (element.querySelector(".article--date--and--category, .article__header")) {
      const block2 = WebImporter.Blocks.createBlock(document, {
        name: "hero-article (image-blue)",
        cells: parseArticleHead(element, document)
      });
      element.replaceWith(block2);
      return;
    }
    const cells = [];
    const bg = pickBackground(element);
    if (bg) {
      const img = document.createElement("img");
      img.src = imageUrl(bg.getAttribute("src"));
      img.alt = (bg.getAttribute("alt") || "").trim();
      cells.push([img]);
    }
    const content = [];
    const textRoot = element.querySelector(".grid__cell") || element;
    textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, ul, ol")) return;
      const t = cleanText(el);
      if (!t) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(el.tagName.toLowerCase());
        h.textContent = t;
        content.push(h);
        return;
      }
      const n = el.cloneNode(true);
      n.removeAttribute("class");
      n.removeAttribute("style");
      n.querySelectorAll("[style],[class]").forEach((x) => {
        x.removeAttribute("style");
        x.removeAttribute("class");
      });
      n.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl(a.getAttribute("href"));
      });
      content.push(n);
    });
    textRoot.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText(a)) return;
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = absUrl(a.getAttribute("href"));
      link.textContent = cleanText(a);
      p.append(link);
      content.push(p);
    });
    if (content.length) cells.push([content]);
    if (!cells.length) cells.push([""]);
    const isDark = !bg && !!element.querySelector(".paragraph-container--height-xl") && !!element.querySelector("h1.editorTitle2, h2.editorTitle2");
    const block = WebImporter.Blocks.createBlock(document, { name: isDark ? "hero-article (dark)" : "hero-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media.js
  var ORIGIN2 = "https://www.winnebago.com";
  var BUTTON_TARGETS = [
    { test: /brochure/i, href: "/brochure-request" },
    { test: /quote/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /dealer/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /inventory/i, href: "/inventory" }
  ];
  var VIDEO_RE = /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;
  function absUrl2(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN2).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl2(src) {
    const url = absUrl2(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl2(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function parse2(element, { document }) {
    const isAdventureCta = element.matches(".fdp__adventure-cta") || !!element.querySelector(".fdp__adventure-cta-container");
    const media = [];
    const mediaRoot = element.querySelector(".fdp__adventure-cta-image-wrapper") || element;
    const textRoot = element.querySelector(".fdp__adventure-cta-content-wrapper") || element;
    const imgs = Array.from(mediaRoot.querySelectorAll("img[src]")).filter((i) => !textRoot.contains(i) || mediaRoot === element);
    const primary = mediaRoot.querySelector(".fdp__adventure-cta-product img[src]") || imgs[0];
    if (primary) {
      const img = makeImg(primary, document);
      img.alt = img.alt.replace(/^-\s*/, "");
      media.push(img);
    }
    const video = Array.from(element.querySelectorAll("a[href], iframe[src], video source[src], video[src]")).map((n) => n.getAttribute("href") || n.getAttribute("src")).find((u) => u && VIDEO_RE.test(u));
    if (video) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl2(video);
      a.textContent = absUrl2(video);
      p.append(a);
      media.push(p);
    }
    const content = [];
    const isTextDiv = (el) => el.tagName === "DIV" && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) && !el.querySelector("div, p, ul, ol, h1, h2, h3, h4, h5, h6, img, a.btn");
    const contentEls = Array.from(textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, div")).filter((el) => el.tagName !== "DIV" || isTextDiv(el)).filter((el) => !(mediaRoot !== element && mediaRoot.contains(el))).filter((el) => !(el.parentElement && el.parentElement.closest("p, ul, ol")));
    contentEls.forEach((el) => {
      if (!cleanText2(el)) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(el.tagName.toLowerCase());
        h.textContent = cleanText2(el);
        content.push(h);
        return;
      }
      let n = el.cloneNode(true);
      if (n.tagName === "DIV") {
        const p = document.createElement("p");
        p.innerHTML = n.innerHTML;
        n = p;
      }
      n.removeAttribute("class");
      n.removeAttribute("style");
      n.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl2(a.getAttribute("href"));
      });
      content.push(n);
    });
    Array.from(textRoot.querySelectorAll("a[href], button")).filter((n) => !n.closest("p, li, h1, h2, h3, h4, h5, h6")).forEach((n) => {
      const label = cleanText2(n);
      if (!label) return;
      let href = n.tagName === "A" ? n.getAttribute("href") : "";
      if (href && VIDEO_RE.test(href)) return;
      if (!href) {
        const t = BUTTON_TARGETS.find((x) => x.test.test(`${label} ${n.className}`));
        href = t ? t.href : "";
      }
      const p = document.createElement("p");
      if (href) {
        const a = document.createElement("a");
        a.href = absUrl2(href);
        a.textContent = label;
        p.append(a);
      } else {
        p.textContent = label;
      }
      content.push(p);
    });
    const cells = [[media.length ? media : "", content.length ? content : ""]];
    const hasCmsHeading = !!element.querySelector('[id^="ParagraphText_"] :is(h1, h2, h3, h4, h5, h6)');
    const isFeature = !!element.querySelector(".paragraph-container__image-container") && !!element.querySelector('[class*="paragraph-container__text--image"]');
    const isHalves = element.matches(".paragraphContainerDesignLayout3") || !!element.querySelector("section.paragraphContainerDesignLayout3");
    const isNarrow = !isAdventureCta && !video && hasCmsHeading && !isHalves && !isFeature && element.matches("div.paragraph-container") && !element.matches(".paragraph-enhanced") && !element.querySelector(".paragraph-enhanced");
    const isWideImage = !isAdventureCta && !video && !isHalves && !isNarrow && (hasCmsHeading || isFeature);
    let name = isAdventureCta || !video ? "columns-media (image)" : "columns-media";
    if (isWideImage) name = "columns-media (wide-image)";
    else if (isNarrow) name = "columns-media (narrow-image)";
    else if (isHalves && !isAdventureCta) {
      const halves = element.matches("section") ? element : element.querySelector("section.paragraphContainerDesignLayout3");
      const bandStyle = (halves && halves.getAttribute("style") || "").toLowerCase();
      name = /background-color\s*:\s*#ce0e2d\b/.test(bandStyle) ? "columns-media (red)" : "columns-media";
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/section-nav.js
  var ORIGIN3 = "https://www.winnebago.com";
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function linkLabel(a) {
    const text = (a.textContent || "").replace(/\s+/g, " ").trim();
    if (text) return text;
    const aria = (a.getAttribute("aria-label") || "").trim();
    if (aria) return aria;
    const img = a.querySelector("img[alt]");
    if (img && img.getAttribute("alt").trim()) return img.getAttribute("alt").trim();
    return (a.getAttribute("title") || "").trim();
  }
  function parse3(element, ctx) {
    const { document } = ctx;
    if (element.closest(".video__content")) {
      const out = [];
      element.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
        const t = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!t) return;
        const n = document.createElement(/^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p");
        n.textContent = t;
        out.push(n);
      });
      if (out.length) element.replaceWith(...out);
      return;
    }
    const radios = Array.from(element.querySelectorAll('input[type="radio"]'));
    if (radios.length && !element.querySelector("a[href]")) {
      const rows = [];
      radios.forEach((input) => {
        const id = input.getAttribute("id");
        const lbl = id && element.querySelector(`label[for="${id}"]`) || input.closest("label") || (input.nextElementSibling && input.nextElementSibling.tagName === "LABEL" ? input.nextElementSibling : null);
        const text = (lbl && lbl.textContent || input.getAttribute("value") || "").replace(/\s+/g, " ").trim();
        if (!text) return;
        const p = document.createElement("p");
        if (input.hasAttribute("checked")) {
          const strong = document.createElement("strong");
          strong.textContent = text;
          p.append(strong);
        } else {
          p.textContent = text;
        }
        rows.push([p]);
      });
      if (rows.length) {
        const labels = Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, legend")).map((h) => (h.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean).map((t) => {
          const p = document.createElement("p");
          p.textContent = t;
          return [p];
        });
        const block2 = WebImporter.Blocks.createBlock(document, { name: "section-nav", cells: [...labels, ...rows] });
        element.replaceWith(block2);
        return;
      }
    }
    const hasPhoto = element.querySelector("img, picture");
    const hasCopy = Array.from(element.querySelectorAll("p")).some((p) => (p.textContent || "").trim().length > 60);
    if (hasPhoto && hasCopy) {
      parse2(element, ctx);
      return;
    }
    const cells = [];
    const seen = /* @__PURE__ */ new Set();
    const anchors = Array.from(element.querySelectorAll("a[href]")).filter((a) => !a.closest('[aria-hidden="true"]') || linkLabel(a));
    anchors.forEach((a) => {
      let rawHref = a.getAttribute("href") || "";
      if (/^javascript:/i.test(rawHref) && a.getAttribute("data-target-selector")) {
        const slug = linkLabel(a).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (slug) rawHref = `#${slug}`;
      }
      if (!rawHref || /^(javascript:|mailto:|tel:)/i.test(rawHref)) return;
      const label = linkLabel(a);
      if (!label) return;
      const href = rawHref.startsWith("#") ? rawHref : absUrl3(rawHref);
      const key = `${href}|${label}`;
      if (seen.has(href) || seen.has(key)) return;
      seen.add(href);
      seen.add(key);
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      const isActive = a.closest("strong, b") || a.querySelector("strong, b") || a.getAttribute("aria-current") || /\b(active|is-active|current)\b/.test(a.className || "");
      if (isActive) {
        const strong = document.createElement("strong");
        strong.append(link);
        cells.push([strong]);
      } else {
        cells.push([link]);
      }
    });
    if (!cells.length) {
      Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, p, li")).map((el) => (el.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean).forEach((text) => {
        if (seen.has(text)) return;
        seen.add(text);
        const p = document.createElement("p");
        p.textContent = text;
        cells.push([p]);
      });
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "section-nav", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-feature.js
  var ORIGIN4 = "https://www.winnebago.com";
  function absUrl4(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN4).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl3(src) {
    const url = absUrl4(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText3(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg2(src, document) {
    if (!src || !src.getAttribute("src")) return "";
    const img = document.createElement("img");
    img.src = imageUrl3(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function cardBody(tile, document) {
    const body = [];
    const heading = tile.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      const link = heading.querySelector("a[href]");
      if (link) {
        const a = document.createElement("a");
        a.href = absUrl4(link.getAttribute("href"));
        a.textContent = cleanText3(heading);
        h.append(a);
      } else {
        h.textContent = cleanText3(heading);
      }
      body.push(h);
    }
    tile.querySelectorAll("p").forEach((p) => {
      if (!cleanText3(p)) return;
      const np = document.createElement("p");
      np.innerHTML = p.innerHTML;
      np.querySelectorAll("[style],[class]").forEach((n) => {
        n.removeAttribute("style");
        n.removeAttribute("class");
      });
      np.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl4(a.getAttribute("href"));
      });
      body.push(np);
    });
    return body;
  }
  function parse4(element, { document }) {
    let tiles = Array.from(element.querySelectorAll('[id^="ParagraphText_"]'));
    const isTiles = !tiles.length;
    if (!tiles.length) {
      tiles = Array.from(element.querySelectorAll(".grid__cell")).filter((c) => c.querySelector("img[src], h1, h2, h3, h4, h5, h6"));
    }
    const cells = [];
    tiles.forEach((tile) => {
      const image = makeImg2(tile.querySelector("img[src]"), document);
      const text = cardBody(tile, document);
      if (!image && !text.length) return;
      cells.push([image, text.length ? text : ""]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: isTiles ? "cards-feature (tiles)" : "cards-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/winnebago-cleanup.js
  var CATALOG_RULES = [
    '[id*="usercentrics"]',
    'body [class*="modal"]:not(nav *)'
  ];
  var TRACKING_IFRAME = /googletagmanager|doubleclick|google-analytics|facebook\.com\/tr|usercentrics|bat\.bing|hotjar|aimbase|rollick/i;
  function normalizeUrl(raw) {
    if (!raw) return "";
    try {
      const u = new URL(raw);
      let path = u.pathname.replace(/\/+$/, "");
      if (!path) path = "";
      return `${u.origin.toLowerCase()}${path.toLowerCase()}${u.search}`;
    } catch (e) {
      return String(raw).split("#")[0].replace(/\/+$/, "").toLowerCase();
    }
  }
  function getPageUrl(payload) {
    const p = payload || {};
    return p.params && p.params.originalURL || p.url || p.document && p.document.URL || "";
  }
  function findPageCleanup(pageCleanup, pageUrl) {
    if (!pageCleanup || typeof pageCleanup !== "object") return null;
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
  var CLUTTER_NAME = /modal|usercentrics|cookie|consent/i;
  function isClutter(el) {
    if (CATALOG_RULES.some((rule) => {
      try {
        return el.matches(rule);
      } catch (e) {
        return false;
      }
    })) return true;
    const cls = typeof el.className === "string" ? el.className : el.getAttribute && el.getAttribute("class") || "";
    return CLUTTER_NAME.test(`${el.id || ""} ${cls}`);
  }
  function removeAll(root, selectors) {
    selectors.forEach((sel) => safeQueryAll(root, sel).forEach((el) => el.remove()));
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument || element;
    const root = element;
    if (hookName === "beforeTransform") {
      const template = payload && payload.template || {};
      const pageUrl = getPageUrl(payload);
      const pageList = findPageCleanup(template.pageCleanup, pageUrl);
      if (Array.isArray(pageList)) {
        pageList.forEach((entry) => {
          const sel = typeof entry === "string" ? entry : entry && entry.selector;
          if (!sel) return;
          const matches = safeQueryAll(document, sel);
          if (matches.length === 1 && isClutter(matches[0])) matches[0].remove();
        });
      }
      CATALOG_RULES.forEach((rule) => {
        safeQueryAll(document, rule).forEach((el) => {
          if (el.isConnected === false) return;
          if (!isInsideMain(el)) el.remove();
        });
      });
    }
    if (hookName === "afterTransform") {
      safeQueryAll(root, 'a[onclick*="OpenVideoModal"]').forEach((a) => {
        const m = (a.getAttribute("onclick") || "").match(/OpenVideoModal\(\s*['"`]([\w-]{6,})['"`]/);
        if (m) a.setAttribute("href", `https://www.youtube.com/watch?v=${m[1]}`);
        a.removeAttribute("role");
        if (/^play video$/i.test(a.getAttribute("title") || "")) a.removeAttribute("title");
      });
      safeQueryAll(root, "#Block__UserComments .comment-detail button").forEach((el) => el.remove());
      safeQueryAll(root, "#Block__UserComments span.u-bold").forEach((span) => {
        const strong = document.createElement("strong");
        while (span.firstChild) strong.appendChild(span.firstChild);
        span.replaceWith(strong);
      });
      safeQueryAll(root, "#Block__UserComments p.u-italic").forEach((p) => {
        if (p.querySelector("em, i")) return;
        const em = document.createElement("em");
        while (p.firstChild) em.appendChild(p.firstChild);
        p.appendChild(em);
      });
      safeQueryAll(root, ".video-library__pagination button").forEach((el) => el.remove());
      removeAll(root, [
        "#Top",
        "#mobileTop",
        "#footer",
        "#Block__MasterFooterContent",
        ".aside--skip--nav",
        "a.countdownTimer-wrapper--link",
        "body > div.endpoints",
        "body > div.events-order-context",
        "div.endpoints[data-models]",
        "div.events-order-context[data-context]",
        // Body-level utility holders on content pages: the Salesforce (Aura / Lightning Out)
        // error holder, the Rollick widget host and the Bing UET beacon wrapper (zero-size,
        // hidden; its tracking <img> is removed below, the wrapper div would stay behind).
        "#auraErrorMessage",
        "#rollick-flux-host",
        '[id^="batBeacon"]',
        // PhotoSwipe lightbox UI on product gallery pages (#Block__Gallery .pswp): only viewer
        // controls ("Close", "Previous slide Next slide"), no photos (they live in .gallery-photo).
        ".pswp"
      ]);
      safeQueryAll(root, "ul.breadcrumb, .dynamicweb-map").forEach((el) => {
        if (!el.isConnected || el.closest("table") || el.querySelector("table th")) return;
        el.remove();
      });
      removeAll(root, ['script[type="text/x-template"]']);
      safeQueryAll(root, "[data-template]").forEach((el) => {
        const hasMedia = el.querySelector("img, picture, video, iframe");
        if (!hasMedia && !el.textContent.trim()) el.remove();
      });
      removeAll(root, ["script", "style", "noscript", "link", 'meta[name]:not([name="description"])']);
      safeQueryAll(root, "iframe").forEach((el) => {
        const src = el.getAttribute("src") || "";
        const hidden = el.getAttribute("width") === "0" || el.getAttribute("height") === "0" || /display:\s*none|visibility:\s*hidden/i.test(el.getAttribute("style") || "");
        if (!src || TRACKING_IFRAME.test(src) || hidden) el.remove();
      });
      const inBlockTable = (el) => !!(el.closest && el.closest("table")) || !!el.querySelector("table");
      removeAll(root, [
        // Dealer widget: the hidden Google-reviews pop-up ("Dealer Name", "Dealer Overall
        // Rating") and the hidden "Contact Dealer" form panel are result templates, not content.
        '[id^="Block__DealerLocatorWidget"] .modal-container',
        "#DealerFormContainer",
        // Compare Floorplans tray (#compareFloorplansContainer, floorplan finder pages): a
        // script-driven sticky widget whose selection slots, "Reset Selections / Close /
        // Compare" controls and comparison-table templates would otherwise land as stray
        // headings and paragraphs after the listing. The listing-toolbar block carries the
        // Compare toggle.
        "#compareFloorplansContainer",
        // Easy Price "Learn More" pop-up of the model finder results (#FmrContainer): opened
        // from a result card's price, not page content.
        "#FmrContainer #EasyPrice_LearnMoreModal",
        ".modal__close-btn",
        ".modal-overlay",
        'label[id*="ModalTrigger"]',
        'input[id*="ModalTrigger"]'
      ]);
      safeQueryAll(root, '[aria-hidden="true"][role="presentation"]').forEach((el) => {
        if (!el.isConnected || inBlockTable(el) || el.querySelector("img, picture, video")) return;
        el.remove();
      });
      safeQueryAll(root, "#Block__SearchTabs, #Block__ArticleListFilters").forEach((el) => {
        if (!el.isConnected || inBlockTable(el)) return;
        el.remove();
      });
      const FIELD = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="image"]):not([type="reset"]), select, textarea';
      safeQueryAll(root, "form").forEach((form) => {
        if (!form.isConnected || form.querySelector(FIELD)) return;
        const buttons = safeQueryAll(form, 'button, input[type="submit"], input[type="button"]');
        if (buttons.length !== 1) return;
        const btn = buttons[0];
        const label = (btn.tagName === "INPUT" ? btn.getAttribute("value") || "" : btn.textContent).replace(/\s+/g, " ").trim();
        const action = (btn.getAttribute("formaction") || form.getAttribute("action") || "").trim();
        if (!label || !action) return;
        let href;
        try {
          href = new URL(action, "https://www.winnebago.com").href;
        } catch (e) {
          return;
        }
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        const a = document.createElement("a");
        a.setAttribute("href", href);
        a.textContent = label;
        strong.appendChild(a);
        p.appendChild(strong);
        form.replaceWith(p);
      });
      const BLOCK_CONTENT = "div, section, article, aside, table, h1, h2, h3, h4, h5, h6, p, ul, ol, dl, form, hr";
      safeQueryAll(root, "a, button, span, label, strong, b, em, i, small").reverse().forEach((el) => {
        if (!el.querySelector(BLOCK_CONTENT)) return;
        const parent = el.parentNode;
        if (!parent) return;
        const href = el.tagName === "A" ? el.getAttribute("href") : null;
        if (href && !/^(#|javascript:)/i.test(href)) {
          const heading = el.querySelector("h1, h2, h3, h4, h5, h6");
          if (heading && !heading.querySelector("a") && heading.textContent.trim()) {
            const link = el.ownerDocument.createElement("a");
            link.setAttribute("href", href);
            while (heading.firstChild) link.appendChild(heading.firstChild);
            heading.appendChild(link);
          }
        }
        while (el.firstChild) parent.insertBefore(el.firstChild, el);
        el.remove();
      });
      const blockName = (table) => {
        const th = table.querySelector(":scope > tbody > tr:first-child > th, :scope > tr:first-child > th, tr:first-child > th");
        return th ? th.textContent.replace(/\s+/g, " ").trim().toLowerCase() : "";
      };
      const sameBlock = (a, b) => {
        if (/^table comparison\b/.test(a)) return /^table comparison\b/.test(b);
        return a === b;
      };
      safeQueryAll(root, "table").forEach((table) => {
        if (!table.isConnected) return;
        const name = blockName(table);
        if (!/^(cards category|table comparison|accordion faq)\b/.test(name)) return;
        let next = table.nextElementSibling;
        let joined = false;
        while (next && next.tagName === "TABLE" && sameBlock(name, blockName(next))) {
          joined = true;
          const rows = Array.from(next.querySelectorAll(":scope > tbody > tr, :scope > thead > tr, :scope > tr")).slice(1);
          const body = table.querySelector(":scope > tbody") || table;
          rows.forEach((row) => body.appendChild(row));
          const after = next.nextElementSibling;
          next.remove();
          next = after;
        }
        if (joined && /^table comparison\b/.test(name)) {
          const th = table.querySelector("tr:first-child > th");
          if (th) th.textContent = "Table Comparison";
        }
      });
      safeQueryAll(root, "img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        if (!TRACKING_IFRAME.test(src)) return;
        const holder = img.closest("picture") || img;
        const parent = holder.parentElement;
        holder.remove();
        if (parent && parent.tagName === "P" && !parent.textContent.trim() && !parent.querySelector("img")) parent.remove();
      });
      safeQueryAll(root, "[onclick], [data-gtm], [data-track], [data-tracking], [data-analytics]").forEach((el) => {
        ["onclick", "data-gtm", "data-track", "data-tracking", "data-analytics"].forEach((a) => el.removeAttribute(a));
      });
    }
  }

  // tools/importer/transformers/winnebago-sections.js
  var CHROME_SECTION_IDS = /* @__PURE__ */ new Set(["page-utilities", "order-context", "form-error-holder"]);
  var MARKER = "data-excat-section-id";
  var FIRST_MARKER = "data-excat-first-section";
  function resolve(root, selectors) {
    const list = Array.isArray(selectors) ? selectors : [selectors];
    for (let i = 0; i < list.length; i += 1) {
      const sel = list[i];
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function resolvedSections(document, root, template) {
    const sections = template && Array.isArray(template.sections) ? template.sections : [];
    const found = [];
    const used = /* @__PURE__ */ new Set();
    sections.forEach((section) => {
      if (CHROME_SECTION_IDS.has(section.id)) return;
      const el = resolve(root, section.selector) || resolve(document, section.selector);
      if (!el || used.has(el)) return;
      used.add(el);
      found.push({ section, el });
    });
    found.sort((a, b) => {
      if (a.el === b.el) return 0;
      return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1;
    });
    return found;
  }
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    if (!document || !Array.isArray(template.sections) || template.sections.length < 2) return;
    if (hookName === "beforeTransform") {
      const found = resolvedSections(document, element, template);
      for (let i = found.length - 1; i >= 0; i -= 1) {
        const { section, el } = found[i];
        if (!el.parentNode) continue;
        if (i > 0) {
          const hr = document.createElement("hr");
          if (section.style) hr.setAttribute(MARKER, section.id);
          el.parentNode.insertBefore(hr, el);
        } else if (section.style) {
          const hr = document.createElement("hr");
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute(FIRST_MARKER, "true");
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
    if (hookName === "afterTransform") {
      const byId = new Map(template.sections.map((s) => [s.id, s]));
      const markers = Array.from(element.querySelectorAll(`hr[${MARKER}]`));
      for (let i = markers.length - 1; i >= 0; i -= 1) {
        const hr = markers[i];
        const section = byId.get(hr.getAttribute(MARKER));
        if (section && section.style) {
          const last = hr.nextElementSibling || hr;
          const meta = WebImporter.Blocks.createBlock(document, {
            name: "Section Metadata",
            cells: { style: section.style }
          });
          last.parentNode.insertBefore(meta, last.nextSibling);
        }
        if (hr.hasAttribute(FIRST_MARKER)) {
          hr.remove();
        } else {
          hr.removeAttribute(MARKER);
        }
      }
    }
  }

  // tools/importer/import-gated-landing.js
  var PAGE_TEMPLATE = {
    "name": "gated-landing",
    "urls": [
      "https://www.winnebago.com/dealers-only"
    ],
    "description": "Single landing page with an article-style hero and video/meta columns",
    "blocks": [
      {
        "name": "hero-article",
        "instances": [
          "#Block__ArticleHead > section > div.background-image.image-filter--darken"
        ],
        "pageInstances": {
          "https://www.winnebago.com/dealers-only": [
            "#Block__PageContentRow > div:nth-child(1)"
          ]
        }
      },
      {
        "name": "section-nav",
        "instances": [
          "#Block__DealerDirectoryVehicleType"
        ],
        "pageInstances": {}
      },
      {
        "name": "cards-feature",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/dealers-only": [
            "#Block__PageContentRow > div:nth-child(2)"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "page-content",
        "name": "page-content",
        "selector": [
          "#Block__PageContentRow",
          "body > div.site.dw-mod"
        ],
        "style": null,
        "blocks": [
          "hero-article",
          "section-nav",
          "cards-feature"
        ],
        "defaultContent": []
      },
      {
        "id": "page-utilities",
        "name": "page-utilities",
        "selector": [
          "body > div.endpoints"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "order-context",
        "name": "order-context",
        "selector": [
          "body > div.events-order-context"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "form-error-holder",
        "name": "form-error-holder",
        "selector": [
          "body > #auraErrorMessage"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": []
      }
    ],
    "pageCleanup": {
      "https://www.winnebago.com/dealers-only": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ]
    }
  };
  var parsers = {
    "hero-article": parse,
    "section-nav": parse3,
    "cards-feature": parse4
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  function pagePath(originalURL) {
    const u = new URL(originalURL);
    let rawPath = u.pathname.replace(/\/$/, "").replace(/\.html?$/, "");
    const productId = u.searchParams.get("ProductID") || u.searchParams.get("productid");
    if (productId) rawPath = `${rawPath}-${productId}`;
    const mainProductId = u.searchParams.get("mainProductId");
    if (!productId && mainProductId) rawPath = `${rawPath}-${mainProductId}`;
    const filename = u.searchParams.get("filename");
    if (filename && /\/recall-display$/.test(rawPath)) {
      rawPath = `${rawPath}/${filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    }
    return WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
  }
  var import_gated_landing_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      while (main.lastElementChild && main.lastElementChild.tagName === "HR") main.lastElementChild.remove();
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      if (main.lastElementChild && main.lastElementChild.tagName === "HR") main.lastElementChild.remove();
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const path = pagePath(params.originalURL);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_gated_landing_exports);
})();
