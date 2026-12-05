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

  // tools/importer/import-product-floorplans.js
  var import_product_floorplans_exports = {};
  __export(import_product_floorplans_exports, {
    default: () => import_product_floorplans_default
  });

  // tools/importer/parsers/model-filters.js
  var ORIGIN = "https://www.winnebago.com";
  var LABEL_TARGETS = [
    { test: /compare/i, href: "/shopping-tools/compare-floorplans" },
    { test: /dealer/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /inventory/i, href: "/inventory" },
    { test: /brochure/i, href: "/brochure-request" }
  ];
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
  function linkEl(href, text3, document) {
    const a = document.createElement("a");
    a.href = absUrl(href);
    a.textContent = text3;
    return a;
  }
  var OPTION_LABELS = ".filters__checkbox-container label, .filters__sleeps-label, .filters__fuel-type-label";
  function optionValues(root) {
    return Array.from(root.querySelectorAll(OPTION_LABELS)).map(cleanText).filter((t) => t && !/^any$/i.test(t));
  }
  function valueList(values, document) {
    const ul = document.createElement("ul");
    values.forEach((v) => {
      const li = document.createElement("li");
      li.textContent = v;
      ul.append(li);
    });
    return ul;
  }
  function rangeRows(row) {
    const slider = row.closest(".slider-container");
    return Array.from(row.querySelectorAll(".filters__slider-text-input-label")).map((field) => {
      const input = field.querySelector("input");
      if (!input) return null;
      const isMax = /max/i.test(input.className + (input.getAttribute("name") || ""));
      let label = cleanText(field.querySelector(".u-sr-only")) || cleanText(field.querySelector("label"));
      if (!label) label = isMax ? "Max" : "Min";
      const unit = cleanText(field.querySelector('[class*="label-decorator"]'));
      if (unit && unit !== "$") label = `${label} (${unit})`;
      let value = (input.getAttribute("value") || "").trim();
      if (!value && slider) value = (slider.getAttribute(isMax ? "max" : "min") || "").trim();
      if (!value) value = (input.getAttribute(isMax ? "max" : "min") || "").trim();
      if (!value) value = isMax ? "" : "0";
      return value ? [label, value] : null;
    }).filter(Boolean);
  }
  function isPriceRange(row) {
    return !!row.querySelector('input[name*="Price" i], input[id*="Price" i]');
  }
  function dropdownRows(dropdown, { onlyPriceRanges }) {
    const label = (dropdown.getAttribute("filter-label") || "").trim() || cleanText(dropdown.querySelector(".filters__filter-dropdown-button"));
    if (dropdown.querySelector("input.filters__sort") || /^sort/i.test(label)) return [];
    const rangeRow = dropdown.querySelector(".filters__slider-text-inputs-row");
    if (rangeRow) {
      if (onlyPriceRanges && !isPriceRange(rangeRow)) return [];
      return rangeRows(rangeRow);
    }
    const values = optionValues(dropdown);
    return values.length && label ? [[label, values]] : [];
  }
  function parseFacets(element, document) {
    const toCells = (rows) => rows.map(([label, value]) => [
      label,
      Array.isArray(value) ? valueList(value, document) : value
    ]);
    const panel = element.matches(".fmr__filters, #filter-container, .filter__filters-container") ? element : element.querySelector("#filter-container, .filter__filters-container");
    const dropdowns = Array.from(element.querySelectorAll(".filter-dropdown"));
    if (panel || dropdowns.length > 1) {
      const cells = [];
      const scope = panel || element;
      const title = scope.querySelector(".filter__header, .filter__your-filters h1, .filter__your-filters h2, .filter__your-filters h3");
      if (title && cleanText(title)) {
        const h = document.createElement("h3");
        h.textContent = cleanText(title);
        cells.push([h, ""]);
      }
      const reset = scope.querySelector(".clear-filters");
      if (reset && cleanText(reset)) cells.push([cleanText(reset), ""]);
      const rows = [];
      dropdowns.forEach((d) => rows.push(...dropdownRows(d, { onlyPriceRanges: true })));
      cells.push(...toCells(rows));
      return cells.length ? { name: "model-filters (sidebar)", cells } : null;
    }
    const dropdown = element.matches(".filter-dropdown") ? element : dropdowns[0];
    if (dropdown && !dropdown.querySelector(".filters__slider-text-inputs-row")) {
      const rows = dropdownRows(dropdown, { onlyPriceRanges: false });
      if (rows.length) return { name: "model-filters (collapsible-checkbox-list)", cells: toCells(rows) };
    }
    const rangeRow = element.matches(".filters__slider-text-inputs-row") ? element : element.querySelector(".filters__slider-text-inputs-row");
    if (rangeRow) {
      const rows = rangeRows(rangeRow);
      if (rows.length) return { name: "model-filters (price-range-inputs)", cells: toCells(rows) };
    }
    if (element.querySelector(OPTION_LABELS) || element.matches(".filters__sleeps-container, .filters__fuel-type-container")) {
      const values = optionValues(element);
      if (values.length) return { name: "model-filters", cells: values.map((v) => ["", v]) };
    }
    return null;
  }
  function parse(element, { document }) {
    const cells = [];
    let items = Array.from(element.querySelectorAll(".shopping-tool-wrapper"));
    if (!items.length) items = Array.from(element.querySelectorAll(".shopping-tool-link"));
    if (!items.length) items = Array.from(element.querySelectorAll('[class*="grid__col-sm-4"]'));
    if (!items.length) {
      const facet = parseFacets(element, document);
      if (facet) {
        const facetBlock = WebImporter.Blocks.createBlock(document, { name: facet.name, cells: facet.cells });
        element.replaceWith(facetBlock);
        return;
      }
    }
    items.forEach((item) => {
      const srcImg = item.querySelector("img[src]");
      let icon = "";
      if (srcImg) {
        icon = document.createElement("img");
        icon.src = imageUrl(srcImg.getAttribute("src"));
        icon.alt = (srcImg.getAttribute("alt") || "").trim();
      }
      const labelNode = item.querySelector("button, .btn") || Array.from(item.querySelectorAll("a[href]")).find((a) => cleanText(a));
      const label = cleanText(labelNode);
      if (!label && !icon) return;
      const options = Array.from(item.querySelectorAll("select option")).filter((o) => cleanText(o));
      const srcLink = item.querySelector("a.tool-link[href], a[href]");
      let href = srcLink ? srcLink.getAttribute("href") : "";
      if (!href && !options.length) {
        const t = LABEL_TARGETS.find((x) => x.test.test(label));
        href = t ? t.href : "";
      }
      cells.push([icon, href ? linkEl(href, label, document) : label]);
      options.forEach((o) => {
        const target = o.getAttribute("data-detail-page") || o.getAttribute("data-brochure-archive-page-id") || "";
        cells.push(["", target ? linkEl(target, cleanText(o), document) : cleanText(o)]);
      });
    });
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "model-filters", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/listing-toolbar.js
  var ORIGIN2 = "https://www.winnebago.com";
  var COMPARE_HREF = `${ORIGIN2}/shopping-tools/compare-floorplans`;
  var VIEW_TARGETS = [
    { test: /floorplan/i, href: COMPARE_HREF },
    { test: /model/i, href: `${ORIGIN2}/models` }
  ];
  function text(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function link(href, label, document) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    return a;
  }
  function list(items, document) {
    const ul = document.createElement("ul");
    items.forEach((item) => {
      const li = document.createElement("li");
      li.append(item);
      ul.append(li);
    });
    return ul;
  }
  function parse2(element, { document }) {
    const root = element.matches(".filters__header-button-container") ? element : element.querySelector(".filters__header-button-container") || element;
    const cells = [];
    const compare = root.querySelector('.fmr-compare-floorplans-button, a[href*="compare"]');
    if (compare) {
      const href = compare.getAttribute("href") ? new URL(compare.getAttribute("href"), ORIGIN2).href : COMPARE_HREF;
      cells.push(["Compare", link(href, text(compare) || "Compare", document)]);
    }
    let tabs = Array.from(root.querySelectorAll(".filters__model-count-wrapper--desktop .filters__toggle-button"));
    if (!tabs.length) tabs = Array.from(root.querySelectorAll(".filters__toggle-button"));
    const views = tabs.map((tab) => {
      const label = text(tab);
      if (!label) return null;
      if (tab.classList.contains("active")) {
        const strong = document.createElement("strong");
        strong.textContent = label;
        return strong;
      }
      const href = tab.getAttribute("href");
      const target = href ? new URL(href, ORIGIN2).href : (VIEW_TARGETS.find((t) => t.test.test(label)) || {}).href;
      return target ? link(target, label, document) : label;
    }).filter(Boolean);
    if (views.length) cells.push(["Views", list(views, document)]);
    const sorts = Array.from(root.querySelectorAll(".dropdown__content .dropdown__item")).map(text).filter(Boolean);
    if (sorts.length) cells.push(["Sort", list(sorts, document)]);
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "listing-toolbar", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/model-listing.js
  var ORIGIN3 = "https://www.winnebago.com";
  function subBlock(node, parser, document) {
    if (!node) return [];
    const holder = document.createElement("div");
    holder.append(node);
    parser(node, { document });
    return Array.from(holder.childNodes);
  }
  function absUrl2(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function text2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function img(src, document) {
    if (!src || !src.getAttribute("src")) return null;
    if (/[?&]Image=(&|$)/i.test(src.getAttribute("src"))) return null;
    const out = document.createElement("img");
    out.src = absUrl2(src.getAttribute("src"));
    out.alt = (src.getAttribute("alt") || "").trim();
    return out;
  }
  function para(content, document) {
    const p = document.createElement("p");
    if (typeof content === "string") p.textContent = content;
    else p.append(content);
    return p;
  }
  function parse3(element, { document }) {
    let root = element;
    if (!element.matches(".fmr__models-result")) {
      root = element.querySelector(".fmr__models-result") || element;
    }
    const companions = [
      ...subBlock(element.querySelector(".fmr__filters"), parse, document),
      ...subBlock(root.querySelector(".filters__header-button-container"), parse2, document)
    ];
    const items = Array.from(root.querySelectorAll(".result__result-card"));
    const isFloorplans = items.some((card) => card.classList.contains("result__floorplan-card"));
    const cells = [];
    const loadMore = root.querySelector("#fmr__load-more, .btn--load-more");
    if (loadMore && items.length) {
      cells.push(["Page Size", String(items.length)]);
      cells.push(["Load More", text2(loadMore) || "Load More"]);
    }
    items.forEach((card) => {
      const imageCell = [];
      const main = img(card.querySelector("img.result-card__main-image"), document);
      if (main) imageCell.push(main);
      if (isFloorplans) {
        const thumb = img(card.querySelector("img.result-card__thumbnail-image"), document);
        if (thumb) imageCell.push(thumb);
      }
      const body = [];
      const name2 = text2(card.querySelector(".result-card__model-name"));
      const cardLink = card.querySelector("a.view-model-button[href]") || card.querySelector("a.result__floorplan-card--link[href]") || card.querySelector("a[href]");
      const href = cardLink ? absUrl2(cardLink.getAttribute("href")) : "";
      if (name2) {
        const h3 = document.createElement("h3");
        h3.textContent = name2;
        body.push(h3);
      }
      const parentName = text2(card.querySelector(".result-card__parent-name"));
      const group = text2(card.querySelector(".result-card__group"));
      const type = isFloorplans && parentName ? [parentName, group].filter(Boolean).join(" ") : group;
      if (type) body.push(para(type, document));
      const description = text2(card.querySelector(".result-card__description"));
      if (description) body.push(para(description, document));
      const price = text2(card.querySelector(".price-block__price"));
      if (price) {
        const lead = text2(card.querySelector(".price-block__starting-at")) || (/\d/.test(price) ? "Starting at" : "");
        body.push(para(lead ? `${lead} ${price}` : price, document));
      }
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = text2(card.querySelector("a.view-model-button")) || "View Details";
        body.push(para(a, document));
      }
      const specs = [];
      card.querySelectorAll(".result__result-card-data-wrapper > div").forEach((spec) => {
        const label = text2(spec.querySelector(".result-card__data-label"));
        const value = text2(spec.querySelector(".result-card__data-number"));
        if (label && value) specs.push(para(`${label}: ${value}`, document));
      });
      const tags = [];
      if (group) tags.push(para(`Class: ${group}`, document));
      if (isFloorplans && parentName) tags.push(para(`Model: ${parentName}`, document));
      if (!imageCell.length && !body.length) return;
      cells.push([imageCell, body, specs, tags]);
    });
    if (!cells.length) cells.push(["", "", "", ""]);
    const isTab = root.matches(".pdp__floorplans");
    if (isTab) cells.unshift(["Compare", "none"]);
    let name = isFloorplans ? "model-listing" : "model-listing (models)";
    if (isTab) name = "model-listing (tab)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(...companions, block);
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
            const link2 = el.ownerDocument.createElement("a");
            link2.setAttribute("href", href);
            while (heading.firstChild) link2.appendChild(heading.firstChild);
            heading.appendChild(link2);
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
      const IMAGE_SERVICE = "https://www.winnebago.com/Admin/Public/GetImage.ashx";
      safeQueryAll(root, "img[src]").forEach((img2) => {
        var _a;
        const src = img2.getAttribute("src");
        let url;
        try {
          url = new URL(src, "https://www.winnebago.com/");
        } catch (e) {
          return;
        }
        if (!/(^|\.)winnebago\.com$/.test(url.hostname)) return;
        if (/GetImage\.ashx$/i.test(url.pathname)) {
          if (/\.svg$/i.test(url.searchParams.get("Image") || "") && !/^png$/i.test(url.searchParams.get("Format") || "")) {
            url.searchParams.set("Format", "png");
            img2.setAttribute("src", url.href);
          }
          return;
        }
        if (!/^\/Files\//i.test(url.pathname)) return;
        const isSvg = /\.svg$/i.test(url.pathname);
        const inGallery = !!img2.closest("table") && /photo mosaic/i.test(((_a = img2.closest("table").querySelector("th")) == null ? void 0 : _a.textContent) || "");
        if (!isSvg && !(inGallery && /\.(jpe?g|png)$/i.test(url.pathname))) return;
        const service = new URL(IMAGE_SERVICE);
        service.searchParams.set("Width", isSvg ? "1920" : "2400");
        service.searchParams.set("Format", isSvg ? "png" : "WebP");
        service.searchParams.set("Image", decodeURIComponent(url.pathname));
        img2.setAttribute("src", service.href);
      });
      safeQueryAll(root, "img").forEach((img2) => {
        const src = img2.getAttribute("src") || "";
        if (!TRACKING_IFRAME.test(src)) return;
        const holder = img2.closest("picture") || img2;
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
    const list2 = Array.isArray(selectors) ? selectors : [selectors];
    for (let i = 0; i < list2.length; i += 1) {
      const sel = list2[i];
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

  // tools/importer/import-product-floorplans.js
  var PAGE_TEMPLATE = {
    "name": "product-floorplans",
    "urls": [
      "https://www.winnebago.com/models/product/floorplans?ProductID=1035",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD288",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD289",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD290",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD291",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD292",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD293",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD294",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD296",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD297",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD298",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD299",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD348",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD360",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD362",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD363",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD364",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD365",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD366",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD367",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD368",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD369",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD370",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD371",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD438",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD439",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD446",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD487",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD488",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD489",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD490",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD494",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD495",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD496",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD497",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD553",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD558",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD588",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD589",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD591",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD592",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD594",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD595",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD596",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD597",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD599",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD601",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD602",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD603",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD604",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD608",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD612",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD614",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD617",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD620",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD623",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD624",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD627",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD628",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD653",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD655",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD656",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD661",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD662",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD663",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD668",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD670",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD678",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD682",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD687",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD690",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD691",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD692",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD693",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD694",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD695",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD696",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD697",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD698",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD699",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD703",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD704",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD705",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD707",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD708",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD711",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD712",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD714",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD717",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD719",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD720",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD721",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD724",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD725",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD728",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD729",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD731",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD732",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD735",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD738",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD742",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD744",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD750",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD754",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD757",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD770",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD771",
      "https://www.winnebago.com/models/product/floorplans?ProductID=PROD772"
    ],
    "description": "Product tab page made of a long run of floorplan images and text without wrapping blocks",
    "blocks": [
      {
        "name": "model-listing",
        "instances": [
          "#Block__Floorplans .pdp__floorplans"
        ]
      }
    ],
    "sections": [
      {
        "name": "floorplans-banner",
        "style": null,
        "blocks": [],
        "defaultContent": [],
        "id": "floorplans-banner",
        "selector": [
          "body > div.grid__col-md-12.grid__col--bleed > section > div.background-image"
        ]
      },
      {
        "name": "floorplans-content",
        "style": null,
        "blocks": [],
        "defaultContent": [],
        "id": "floorplans-content",
        "selector": [
          "body > div.grid__col-md-12.grid__col--bleed > section > div.center-container"
        ]
      },
      {
        "id": "page-content",
        "name": "page-content",
        "selector": [
          "#Block__PageContentRow",
          "body > div.site.dw-mod"
        ],
        "style": null,
        "blocks": [],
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
    "pageCleanup": {}
  };
  var parsers = {
    "model-listing": parse3
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list2 = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list2.forEach((fn) => {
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
    const filename = u.searchParams.get("filename");
    if (filename && /\/recall-display$/.test(rawPath)) {
      rawPath = `${rawPath}/${filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    }
    return WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
  }
  var import_product_floorplans_default = {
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
  return __toCommonJS(import_product_floorplans_exports);
})();
