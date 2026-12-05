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

  // tools/importer/import-discover-landing.js
  var import_discover_landing_exports = {};
  __export(import_discover_landing_exports, {
    default: () => import_discover_landing_default
  });

  // tools/importer/parsers/hero-banner.js
  var ORIGIN = "https://www.winnebago.com";
  var VIDEO_RE = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;
  function absUrl(href) {
    if (!href) return "";
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN).href;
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
  function findVideo(element) {
    const nodes = Array.from(element.querySelectorAll("video source[src], video[src], iframe[src], a[href]"));
    for (let i = 0; i < nodes.length; i += 1) {
      const u = nodes[i].getAttribute("src") || nodes[i].getAttribute("href");
      if (u && VIDEO_RE.test(u)) {
        const abs = absUrl(u);
        const m = abs.match(/youtube(?:-nocookie)?\.com\/embed\/([^?/]+)/);
        return m ? `https://www.youtube.com/watch?v=${m[1]}` : abs;
      }
    }
    const holder = element.querySelector("[data-video]");
    const id = holder && (holder.getAttribute("data-video") || "").trim();
    if (id) return /^https?:/.test(id) ? absUrl(id) : `https://www.youtube.com/watch?v=${id}`;
    return "";
  }
  function parse(element, { document }) {
    const cells = [];
    const media = [];
    const bg = pickBackground(element);
    if (bg) {
      const img = document.createElement("img");
      img.src = imageUrl(bg.getAttribute("src"));
      img.alt = (bg.getAttribute("alt") || "").trim();
      if (element.querySelector(".homepage__single-image-video-banner") || element.matches(".homepage__single-image-video-banner")) {
        const alt = img.alt.replace(/^-\s*/, "");
        const ctaLabels = Array.from(element.querySelectorAll(".paragraph-container__button a")).map((a) => cleanText(a).toLowerCase());
        img.alt = ctaLabels.includes(alt.toLowerCase()) ? "" : alt;
      }
      media.push(img);
    }
    const video = findVideo(element);
    if (video) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = video;
      a.textContent = video;
      p.append(a);
      media.push(p);
    }
    if (media.length) cells.push([media]);
    const content = [];
    let hiddenHeading = false;
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p")) return;
      const t = cleanText(el);
      if (!t) {
        const logo = el.tagName === "P" && el.querySelector("img");
        if (logo && logo !== bg) {
          const p = document.createElement("p");
          const img = document.createElement("img");
          img.src = imageUrl(logo.getAttribute("src"));
          img.alt = (logo.getAttribute("alt") || "").trim();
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
    element.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText(a)) return;
      if (VIDEO_RE.test(a.getAttribute("href"))) return;
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = absUrl(a.getAttribute("href"));
      link.textContent = cleanText(a);
      p.append(link);
      content.push(p);
    });
    if (!media.length && !content.length && cleanText(element)) {
      const h = document.createElement("h1");
      h.textContent = cleanText(element);
      content.push(h);
    }
    if (content.length) cells.push([content]);
    if (!cells.length) cells.push([""]);
    const section = element.matches("section") ? element : element.querySelector("section") || element;
    const sectionStyle = (section.getAttribute("style") || "").toLowerCase();
    const greyBackdrop = /background-color\s*:\s*#7e7e7e\b/.test(sectionStyle);
    const hasBackdrop = /background-color\s*:/.test(sectionStyle);
    const darkened = !!element.querySelector(".image-filter--darken");
    let variant = "";
    if (video && !hasBackdrop && section.classList.contains("all-electric-header-hero")) variant = "dark-2";
    else if (video) variant = "dark-grey-2";
    else if (greyBackdrop && section.classList.contains("paragraphContainerDesignLayout1")) variant = darkened ? "dark-grey" : "grey";
    else if (hiddenHeading || element.querySelector(".screen-height, .paragraph-container--height-screen")) variant = "dark-2";
    else if (element.querySelector(".image-filter--darken")) variant = "dark";
    else if (element.querySelector(".u-ta-center :is(h1, h2, h3)") && /(^|;)\s*color\s*:\s*#fff(fff)?\b/.test(sectionStyle)) variant = "center";
    const name = variant ? `hero-banner (${variant})` : "hero-banner";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-media.js
  var ORIGIN2 = "https://www.winnebago.com";
  function absUrl2(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN2).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function videoUrl(src) {
    const abs = absUrl2(src.startsWith("//") ? `https:${src}` : src);
    try {
      const u = new URL(abs);
      if (/youtube(-nocookie)?\.com$/.test(u.hostname) && u.pathname.startsWith("/embed/")) {
        const id = u.pathname.split("/")[2];
        if (id) return `https://www.youtube.com/watch?v=${id}`;
      }
      if (/player\.vimeo\.com$/.test(u.hostname)) {
        const id = u.pathname.split("/").filter(Boolean).pop();
        if (id) return `https://vimeo.com/${id}`;
      }
      return u.href;
    } catch (e) {
      return abs;
    }
  }
  function mapUrl(element, document) {
    const scopes = [element, element.parentElement, document].filter(Boolean);
    for (const scope of scopes) {
      for (const s of Array.from(scope.querySelectorAll("script"))) {
        const m = (s.textContent || "").match(/center\s*:\s*\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/);
        if (m) return `https://www.google.com/maps?q=${m[1]},${m[2]}`;
      }
      const dir = Array.from(scope.querySelectorAll('a[href*="google.com/maps"]'))[0];
      if (dir) {
        const href = dir.getAttribute("href");
        const place = (href.match(/\/maps\/(?:dir\/\/|place\/|search\/)([^/?#]+)/) || [])[1];
        if (place) return `https://www.google.com/maps?q=${encodeURIComponent(decodeURIComponent(place).replace(/\+/g, " "))}`;
        const q = (() => {
          try {
            return new URL(href, ORIGIN2).searchParams.get("q");
          } catch (e) {
            return "";
          }
        })();
        if (q) return `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
      }
    }
    return "";
  }
  function parse2(element, { document }) {
    const content = [];
    const card = element.closest(".video-library__video");
    if (card && card !== element && card.querySelector(".video__content")) {
      element = card;
    }
    const isCard = element.matches(".video-library__video");
    if (element.querySelector(".dynamicweb-map") || element.matches(".dynamicweb-map")) {
      const href = mapUrl(element, document);
      const cell = [];
      if (href) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = href;
        p.append(a);
        cell.push(p);
      }
      const mapBlock = WebImporter.Blocks.createBlock(document, { name: "embed-media (light)", cells: [[cell.length ? cell : ""]] });
      element.replaceWith(mapBlock);
      return;
    }
    let src = "";
    const iframe = element.querySelector("iframe[src], iframe[data-src]");
    if (iframe) src = iframe.getAttribute("src") || iframe.getAttribute("data-src");
    if (!src) {
      const v = element.querySelector("video[src], video source[src]");
      if (v) src = v.getAttribute("src");
    }
    if (!src) {
      const a = Array.from(element.querySelectorAll("a[href]")).find((x) => /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i.test(x.getAttribute("href")));
      if (a) src = a.getAttribute("href");
    }
    let ytId = "";
    if (!src) {
      const holder = element.querySelector("[data-yt-id], .youtube-video-embed[data-video], [data-video]");
      ytId = holder ? (holder.getAttribute("data-yt-id") || holder.getAttribute("data-video") || "").trim() : "";
      if (ytId && /^[\w-]{6,}$/.test(ytId)) src = `https://www.youtube.com/watch?v=${ytId}`;
      else ytId = "";
    }
    if (!src) {
      const thumb = Array.from(element.querySelectorAll("img[src]")).map((i) => (i.getAttribute("src").match(/ytimg\.com\/vi(?:_webp)?\/([\w-]{6,})\//) || [])[1]).find(Boolean);
      if (thumb) src = `https://www.youtube.com/watch?v=${thumb}`;
    }
    const playButton = element.querySelector(".video-embed-overlay .video-play-button, .video-embed-overlay button");
    const isRed = !!element.querySelector(".youtube-video-embed") && !!playButton && !!src;
    const poster = element.querySelector("img[src]");
    if (poster) {
      const img = document.createElement("img");
      img.src = absUrl2(poster.getAttribute("src"));
      img.alt = (poster.getAttribute("alt") || "").trim();
      content.push(img);
    }
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p")) return;
      if (el.closest("button")) return;
      const t = cleanText2(el);
      if (!t) return;
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
      const n = document.createElement(tag);
      n.textContent = t;
      content.push(n);
    });
    if (src) {
      const url = videoUrl(src);
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = url;
      a.textContent = isRed ? cleanText2(playButton) || "Play Video" : url;
      p.append(a);
      content.push(p);
    }
    const cells = [[content.length ? content : ""]];
    let name = poster ? "embed-media" : "embed-media (player)";
    if (isRed && poster) name = "embed-media (red)";
    if (isCard && poster) name = "embed-media (card)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/web-form.js
  var ORIGIN3 = "https://www.winnebago.com";
  var SYSTEM_INPUTS = /^(FormPID|FormID|FormName|cmd|referer|_sys_.*|FormCH\d+_.*)$/i;
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText3(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function richCopy(el, document) {
    const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
    const n = document.createElement(tag);
    if (tag === "p") {
      n.innerHTML = el.innerHTML;
      n.querySelectorAll("span").forEach((s) => s.replaceWith(...s.childNodes));
      n.querySelectorAll("[style],[class],[target]").forEach((x) => {
        x.removeAttribute("style");
        x.removeAttribute("class");
        x.removeAttribute("target");
      });
      n.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl3(a.getAttribute("href"));
      });
    } else {
      n.textContent = cleanText3(el);
    }
    return n;
  }
  function fieldType(input) {
    const tag = input.tagName.toLowerCase();
    if (tag === "textarea") return "textarea";
    if (tag === "select") return "select";
    const type = (input.getAttribute("type") || "text").toLowerCase();
    const hint = `${input.getAttribute("name") || ""} ${input.getAttribute("title") || ""} ${input.getAttribute("placeholder") || ""}`;
    if (type === "email" || /e-?mail/i.test(hint)) return "email";
    if (type === "tel" || /phone/i.test(hint)) return "tel";
    if (["number", "checkbox", "date", "url"].includes(type)) return type;
    return "text";
  }
  function isHoneypot(input) {
    const style = (input.getAttribute("style") || "").replace(/\s/g, "");
    return /display:none/i.test(style) || /anti-spam/i.test(input.getAttribute("aria-label") || "");
  }
  function parse3(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    if (!form) return;
    const cells = [];
    const hidden = [];
    const walk = (node) => {
      Array.from(node.children).forEach((el) => {
        if (el.matches(".form__validation-error-title, .field-error")) return;
        const tag = el.tagName;
        if (/^H[1-6]$/.test(tag) || tag === "P") {
          if (cleanText3(el)) cells.push([richCopy(el, document)]);
          return;
        }
        if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
          const type = (el.getAttribute("type") || "").toLowerCase();
          const name = el.getAttribute("name") || "";
          if (type === "submit" || type === "button" || isHoneypot(el)) return;
          if (type === "hidden") {
            const value = (el.getAttribute("value") || "").trim();
            if (value && name && !SYSTEM_INPUTS.test(name)) hidden.push([name, "hidden", value]);
            return;
          }
          const id = el.getAttribute("id");
          const labelEl = id ? form.querySelector(`label[for="${id}"]`) : null;
          let label = cleanText3(labelEl) || (el.getAttribute("placeholder") || "").trim() || (el.getAttribute("title") || "").trim() || name.trim();
          label = label.replace(/\s*\*\s*$/, "");
          if (!label || /anti\s*spam/i.test(label)) return;
          const required = el.hasAttribute("required") && el.getAttribute("required") !== "false";
          const ftype = fieldType(el);
          const row = [`${label}${required ? "*" : ""}`, ftype];
          if (ftype === "select") {
            const opts = Array.from(el.querySelectorAll("option")).filter((o) => o.getAttribute("value")).map((o) => cleanText3(o)).filter(Boolean);
            row.push(opts.join(", "));
          }
          cells.push(row);
          return;
        }
        if (tag === "LABEL" || tag === "BUTTON" || tag === "SCRIPT") return;
        walk(el);
      });
    };
    walk(form);
    cells.push(...hidden);
    const submit = form.querySelector('button[type="submit"], input[type="submit"]');
    const submitText = submit ? cleanText3(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (submitText) cells.push(["Submit", submitText]);
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "web-form", cells });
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

  // tools/importer/import-discover-landing.js
  var PAGE_TEMPLATE = {
    "name": "discover-landing",
    "urls": [
      "https://www.winnebago.com/about-us/form-test-factory-tours",
      "https://www.winnebago.com/discover",
      "https://www.winnebago.com/discover/who-we-are"
    ],
    "description": "Landing page with a hero banner in the body, long text with an embedded video and a form",
    "blocks": [
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/about-us/form-test-factory-tours": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed"
          ]
        }
      },
      {
        "name": "embed-media",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/about-us/form-test-factory-tours": [
            "#Block__PageContentRow > div:nth-child(4)"
          ]
        }
      },
      {
        "name": "web-form",
        "instances": [
          "#Block__UserComments form",
          "div.registration-form"
        ],
        "pageInstances": {
          "https://www.winnebago.com/about-us/form-test-factory-tours": [
            "#dw-form-1038"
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
          "hero-banner",
          "embed-media",
          "web-form"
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
      "https://www.winnebago.com/about-us/form-test-factory-tours": [
        "div.gm-style > div:nth-child(3)",
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#\\31 038_ConfirmationModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/discover": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/discover/who-we-are": [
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
    "hero-banner": parse,
    "embed-media": parse2,
    "web-form": parse3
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
  var import_discover_landing_default = {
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
  return __toCommonJS(import_discover_landing_exports);
})();
