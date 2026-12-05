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

  // tools/importer/import-model-listing.js
  var import_model_listing_exports = {};
  __export(import_model_listing_exports, {
    default: () => import_model_listing_default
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

  // tools/importer/parsers/photo-mosaic.js
  var ORIGIN4 = "https://www.winnebago.com";
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN4).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl2(src) {
    const url = absUrl3(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg(src, document) {
    const img2 = document.createElement("img");
    img2.src = imageUrl2(src.getAttribute("src"));
    img2.alt = (src.getAttribute("alt") || "").trim();
    const link2 = src.closest("a[href]");
    if (link2 && !/^#|^javascript:/i.test(link2.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl3(link2.getAttribute("href"));
      a.append(img2);
      return a;
    }
    return img2;
  }
  function caption(root, document) {
    const out = [];
    root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, figcaption")) return;
      const t = cleanText2(el);
      if (!t) return;
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
      const n = document.createElement(tag);
      if (tag === "p") {
        n.innerHTML = el.innerHTML;
        n.querySelectorAll("[style],[class]").forEach((x) => {
          x.removeAttribute("style");
          x.removeAttribute("class");
        });
        n.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl3(a.getAttribute("href"));
        });
      } else {
        n.textContent = t;
      }
      out.push(n);
    });
    return out;
  }
  function cssUrl(style) {
    const m = (style || "").match(/background(?:-image)?\s*:[^;]*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    return m ? m[1] : "";
  }
  function galleryVideoUrl(item) {
    const raw = item.getAttribute("data-video") || item.getAttribute("data-src-video") || "";
    const m = raw.match(/\bsrc\s*=\s*['"]([^'"]+)['"]/i) || raw.match(/\bhref\s*=\s*['"]([^'"]+)['"]/i) || raw.match(/^\s*((?:https?:)?\/\/\S+)\s*$/i);
    let url = m ? m[1].replace(/&amp;/g, "&") : "";
    if (!url) {
      const a = item.closest("a[href]") || item.querySelector("a[href]");
      if (a && !/^(#|javascript:)/i.test(a.getAttribute("href"))) url = a.getAttribute("href");
    }
    if (!url) return "";
    return url.startsWith("//") ? `https:${url}` : absUrl3(url);
  }
  function galleryTiles(main, document) {
    const rows = [];
    main.querySelectorAll(".gallery-wrapper").forEach((wrapper) => {
      const btn = wrapper.querySelector("button.load--gallery, button");
      const label = cleanText2(btn) || btn && (btn.getAttribute("aria-label") || "").trim() || "";
      let first = true;
      wrapper.querySelectorAll(".gallery-photo").forEach((item) => {
        const inner = item.querySelector("img[src]");
        const raw = item.getAttribute("src") || item.getAttribute("data-src") || cssUrl(item.getAttribute("style")) || inner && inner.getAttribute("src") || "";
        if (!raw || /[?&]Image=(&|$)/i.test(raw)) return;
        const img2 = document.createElement("img");
        img2.src = imageUrl2(raw);
        img2.alt = (item.getAttribute("alt") || item.getAttribute("aria-label") || "").trim();
        let tile = img2;
        if (item.classList.contains("gallery-video") || item.hasAttribute("data-video")) {
          const url = galleryVideoUrl(item);
          if (url) {
            tile = document.createElement("a");
            tile.href = url;
            tile.append(img2);
          }
        }
        let cap = "";
        if (first && label) {
          cap = document.createElement("p");
          cap.textContent = label;
        }
        first = false;
        rows.push([tile, cap]);
      });
    });
    return rows;
  }
  function parse4(element, { document }) {
    const cells = [];
    const galleryMain = element.matches(".gallery-main-wrapper") ? element : element.querySelector(".gallery-main-wrapper");
    if (galleryMain && galleryMain.querySelector(".gallery-wrapper .gallery-photo")) {
      const rows = galleryTiles(galleryMain, document);
      if (rows.length) {
        const block2 = WebImporter.Blocks.createBlock(document, { name: "photo-mosaic", cells: rows });
        element.replaceWith(block2);
        return;
      }
    }
    let tiles = Array.from(element.querySelectorAll(".news-slide"));
    if (!tiles.length) tiles = Array.from(element.querySelectorAll("figure"));
    if (!tiles.length) {
      tiles = Array.from(element.querySelectorAll('div.paragraph-container[class*="grid__col-"]')).filter((t) => t.querySelector("img[src]"));
    }
    if (tiles.length) {
      tiles.forEach((tile) => {
        const src = tile.querySelector("img[src]");
        const cap = caption(tile, document);
        if (!src && !cap.length) return;
        cells.push([src ? makeImg(src, document) : "", cap.length ? cap : ""]);
      });
    } else {
      Array.from(element.querySelectorAll("img[src]")).forEach((src) => {
        cells.push([makeImg(src, document), ""]);
      });
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "photo-mosaic", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-category.js
  var ORIGIN5 = "https://www.winnebago.com";
  function absUrl4(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN5).href;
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
  function isCard(el) {
    return el && el.nodeType === 1 && el.classList.contains("paragraph-container") && /\bgrid__col-(lg|md|sm|xs)-\d+/.test(el.className);
  }
  function buildCard(card, document) {
    const srcImg = card.querySelector(".background-image img, img");
    let imageCell = "";
    if (srcImg && srcImg.getAttribute("src")) {
      const img2 = document.createElement("img");
      img2.src = imageUrl3(srcImg.getAttribute("src"));
      img2.alt = (srcImg.getAttribute("alt") || "").replace(/^\s*-\s*/, "").trim();
      imageCell = img2;
    }
    const body = [];
    const textRoot = card.querySelector(".grid__cell") || card;
    const heading = textRoot.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText3(heading)) {
      const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : "h3";
      const h = document.createElement(level);
      const parts = [cleanText3(heading)];
      let next = heading.nextElementSibling;
      while (next && next.tagName === heading.tagName) {
        if (cleanText3(next)) parts.push(cleanText3(next));
        next = next.nextElementSibling;
      }
      h.textContent = parts.join(" ");
      body.push(h);
    }
    Array.from(textRoot.querySelectorAll("p, ul, ol")).filter((el) => !el.closest(".paragraph-container__button") && !el.parentElement.closest("ul, ol")).forEach((el) => {
      if (!cleanText3(el)) return;
      if (el.tagName === "P") {
        const p = document.createElement("p");
        p.innerHTML = el.innerHTML;
        p.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
        p.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl4(a.getAttribute("href"));
        });
        body.push(p);
      } else {
        body.push(el.cloneNode(true));
      }
    });
    let cta = card.querySelector(".paragraph-container__button a[href]");
    if (!cta) {
      cta = Array.from(card.querySelectorAll("a[href]")).find((a) => cleanText3(a));
    }
    if (cta && cleanText3(cta)) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl4(cta.getAttribute("href"));
      a.textContent = cleanText3(cta);
      p.append(a);
      body.push(p);
    } else if (!cta) {
      const overlay = card.querySelector("a[href]");
      if (overlay && heading) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = absUrl4(overlay.getAttribute("href"));
        a.textContent = cleanText3(heading);
        p.append(a);
        body.push(p);
      }
    }
    if (!imageCell && !body.length) return null;
    return [imageCell, body.length ? body : ""];
  }
  function parseMosaic(element, document) {
    const grid = element.closest("section.image-grid-2023 .grid") || element.querySelector("section.image-grid-2023 .grid");
    if (!grid) return false;
    const tiles = Array.from(grid.children).filter((el) => isCard(el));
    if (tiles.length < 2) return false;
    const cells = tiles.map((tile) => buildCard(tile, document)).filter(Boolean);
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-category (mosaic)", cells });
    const target = element.contains(grid) ? element : grid;
    target.replaceWith(block);
    return true;
  }
  function parse5(element, { document }) {
    if (element.closest("section.image-grid-2023") || element.querySelector("section.image-grid-2023")) {
      if (parseMosaic(element, document)) return;
    }
    let cards = [];
    if (isCard(element)) {
      cards.push(element);
    } else {
      cards = Array.from(element.querySelectorAll("div.paragraph-container")).filter((el) => isCard(el) && !el.parentElement.closest('div.paragraph-container[class*="grid__col-"]'));
      if (!cards.length) cards = Array.from(element.querySelectorAll(":scope > .fmr__grid-col"));
      if (!cards.length) cards = [element];
    }
    const cells = cards.map((card) => buildCard(card, document)).filter(Boolean);
    if (!cells.length) cells.push(["", ""]);
    const isTall = !!(element.closest(".homepage__fifty-fifty") || element.querySelector(".homepage__fifty-fifty") || element.matches(".paragraph-enhanced") && element.querySelector(".image-filter--colorize") || element.querySelector(".paragraph-enhanced .image-filter--colorize"));
    const isAlt = !isTall && (!!element.querySelector(".btn--white, .image-filter--darken") || /\bwinn-conn-/.test(element.innerHTML.slice(0, 600)));
    let name = "cards-category";
    if (isTall) name = "cards-category (tall)";
    else if (isAlt && element.querySelector("a.btn--primary") && !element.querySelector(".btn--white")) {
      name = "cards-category (alt, primary)";
    } else if (isAlt) name = "cards-category (alt)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/dealer-search.js
  var ORIGIN6 = "https://www.winnebago.com";
  var DEFAULT_LOCATOR = "/shopping-tools/locate-a-dealer";
  function absUrl5(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText4(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function linkCell(href, document) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    return a;
  }
  function parse6(element, { document }) {
    const cells = [];
    const form = element.matches("form") ? element : element.querySelector("form");
    Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, p")).filter((el) => !el.closest("form") && !el.closest('[class*="results"]') && cleanText4(el)).forEach((el) => {
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
      const n = document.createElement(tag);
      n.textContent = cleanText4(el);
      cells.push([n]);
    });
    const feedAttr = form && (form.getAttribute("data-dealers-feed") || "");
    if (feedAttr) {
      let feed = absUrl5(feedAttr);
      try {
        const url = new URL(feed);
        Array.from(form.querySelectorAll('input[type="hidden"][name]')).forEach((inp) => {
          const v = inp.getAttribute("value");
          if (v && !url.searchParams.has(inp.getAttribute("name"))) url.searchParams.set(inp.getAttribute("name"), v);
        });
        const groupId = form.getAttribute("data-dealers-group-id");
        if (groupId && !url.searchParams.has("groupId")) url.searchParams.set("groupId", groupId);
        feed = url.href;
      } catch (e) {
      }
      cells.push(["Feed URL", linkCell(feed, document)]);
    }
    const locatorLink = Array.from(element.querySelectorAll("a[href]")).find((a) => /locate-a-dealer|dealer-locator|find-a-dealer/i.test(a.getAttribute("href")));
    const locator = absUrl5(locatorLink ? locatorLink.getAttribute("href") : DEFAULT_LOCATOR);
    cells.push(["Locator URL", linkCell(locator, document)]);
    const qInput = form && (form.querySelector('input[name="q"]') || form.querySelector('input[type="text"], input[type="search"]'));
    let label = "";
    if (qInput && qInput.id) label = cleanText4(element.querySelector(`label[for="${qInput.id}"]`));
    if (!label && form) label = cleanText4(form.querySelector("label"));
    if (!label && qInput) label = (qInput.getAttribute("placeholder") || "").trim();
    if (label) cells.push(["Label", label]);
    const submit = form && form.querySelector('button[type="submit"], input[type="submit"]');
    const buttonText = submit ? cleanText4(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (buttonText) cells.push(["Button", buttonText]);
    if (locatorLink && cleanText4(locatorLink)) cells.push(["Link Text", cleanText4(locatorLink)]);
    const block = WebImporter.Blocks.createBlock(document, { name: "dealer-search", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-banner.js
  var ORIGIN7 = "https://www.winnebago.com";
  var VIDEO_RE = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN7).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl4(src) {
    const url = absUrl6(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText5(el) {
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
        const abs = absUrl6(u);
        const m = abs.match(/youtube(?:-nocookie)?\.com\/embed\/([^?/]+)/);
        return m ? `https://www.youtube.com/watch?v=${m[1]}` : abs;
      }
    }
    const holder = element.querySelector("[data-video]");
    const id = holder && (holder.getAttribute("data-video") || "").trim();
    if (id) return /^https?:/.test(id) ? absUrl6(id) : `https://www.youtube.com/watch?v=${id}`;
    return "";
  }
  function parse7(element, { document }) {
    const cells = [];
    const media = [];
    const bg = pickBackground(element);
    if (bg) {
      const img2 = document.createElement("img");
      img2.src = imageUrl4(bg.getAttribute("src"));
      img2.alt = (bg.getAttribute("alt") || "").trim();
      if (element.querySelector(".homepage__single-image-video-banner") || element.matches(".homepage__single-image-video-banner")) {
        const alt = img2.alt.replace(/^-\s*/, "");
        const ctaLabels = Array.from(element.querySelectorAll(".paragraph-container__button a")).map((a) => cleanText5(a).toLowerCase());
        img2.alt = ctaLabels.includes(alt.toLowerCase()) ? "" : alt;
      }
      media.push(img2);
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
      const t = cleanText5(el);
      if (!t) {
        const logo = el.tagName === "P" && el.querySelector("img");
        if (logo && logo !== bg) {
          const p = document.createElement("p");
          const img2 = document.createElement("img");
          img2.src = imageUrl4(logo.getAttribute("src"));
          img2.alt = (logo.getAttribute("alt") || "").trim();
          p.append(img2);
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
        a.href = absUrl6(a.getAttribute("href"));
      });
      content.push(n);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText5(a)) return;
      if (VIDEO_RE.test(a.getAttribute("href"))) return;
      const p = document.createElement("p");
      const link2 = document.createElement("a");
      link2.href = absUrl6(a.getAttribute("href"));
      link2.textContent = cleanText5(a);
      p.append(link2);
      content.push(p);
    });
    if (!media.length && !content.length && cleanText5(element)) {
      const h = document.createElement("h1");
      h.textContent = cleanText5(element);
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

  // tools/importer/parsers/hero-article.js
  var ORIGIN8 = "https://www.winnebago.com";
  function absUrl7(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN8).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl5(src) {
    const url = absUrl7(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText6(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function pickBackground2(element) {
    const imgs = Array.from(element.querySelectorAll("img[src]"));
    return imgs.find((i) => /u-display-above-sm/.test(i.className)) || imgs.find((i) => /background-image__cover/.test(i.className)) || imgs[0];
  }
  function parseArticleHead(element, document) {
    const cells = [];
    const bg = element.querySelector("img.background-image__cover[src], .background-image img[src]");
    if (bg && !/[?&]Image=(&|$)/i.test(bg.getAttribute("src"))) {
      const img2 = document.createElement("img");
      img2.src = imageUrl5(bg.getAttribute("src"));
      img2.alt = (bg.getAttribute("alt") || "").trim();
      cells.push([img2]);
    } else {
      cells.push([""]);
    }
    const content = [];
    element.querySelectorAll(".article__post-info, .article__category").forEach((el) => {
      const t = cleanText6(el);
      if (!t) return;
      const p = document.createElement("p");
      const a = el.querySelector("a[href]");
      if (a) {
        const link2 = document.createElement("a");
        link2.href = absUrl7(a.getAttribute("href"));
        link2.textContent = t;
        p.append(link2);
      } else {
        p.textContent = t;
      }
      content.push(p);
    });
    const title = element.querySelector(".article__header, h1, h2");
    if (title && cleanText6(title)) {
      const h = document.createElement(/^H[1-6]$/.test(title.tagName) ? title.tagName.toLowerCase() : "h1");
      h.textContent = cleanText6(title);
      content.push(h);
    }
    cells.push([content.length ? content : ""]);
    return cells;
  }
  function parse8(element, { document }) {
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
    const bg = pickBackground2(element);
    if (bg) {
      const img2 = document.createElement("img");
      img2.src = imageUrl5(bg.getAttribute("src"));
      img2.alt = (bg.getAttribute("alt") || "").trim();
      cells.push([img2]);
    }
    const content = [];
    const textRoot = element.querySelector(".grid__cell") || element;
    textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, ul, ol")) return;
      const t = cleanText6(el);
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
        a.href = absUrl7(a.getAttribute("href"));
      });
      content.push(n);
    });
    textRoot.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText6(a)) return;
      const p = document.createElement("p");
      const link2 = document.createElement("a");
      link2.href = absUrl7(a.getAttribute("href"));
      link2.textContent = cleanText6(a);
      p.append(link2);
      content.push(p);
    });
    if (content.length) cells.push([content]);
    if (!cells.length) cells.push([""]);
    const isDark = !bg && !!element.querySelector(".paragraph-container--height-xl") && !!element.querySelector("h1.editorTitle2, h2.editorTitle2");
    const block = WebImporter.Blocks.createBlock(document, { name: isDark ? "hero-article (dark)" : "hero-article", cells });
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

  // tools/importer/import-model-listing.js
  var PAGE_TEMPLATE = {
    "name": "model-listing",
    "urls": [
      "https://www.winnebago.com/models/product/motorhomes",
      "https://www.winnebago.com/models/product/towables",
      "https://www.winnebago.com/models/product/upcoming",
      "https://www.winnebago.com/models/towables"
    ],
    "description": "Model listing page with a filter panel, model results listing, text and category cards",
    "blocks": [
      {
        "name": "model-filters",
        "instances": [
          "#Block__ShoppingTools > section.shopping-tools-main-wrapper"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes": [
            "#FmrContainer > div > div.fmr__filters.grid__col-12.grid__col-lg-3.dw-mod"
          ],
          "https://www.winnebago.com/models/towables": [
            "#FmrContainer .fmr__filters"
          ]
        }
      },
      {
        "name": "model-listing",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes": [
            "#FmrContainer > div > div.fmr__models-result.grid__col-12.grid__col-lg-9.dw-mod"
          ],
          "https://www.winnebago.com/models/product/towables": [
            "#FmrContainer"
          ],
          "https://www.winnebago.com/models/product/upcoming": [
            "#FmrContainer"
          ],
          "https://www.winnebago.com/models/towables": [
            "#FmrContainer .fmr__models-result"
          ]
        }
      },
      {
        "name": "photo-mosaic",
        "instances": [
          "#Block__Gallery div.gallery-preview-wrapper"
        ],
        "pageInstances": {}
      },
      {
        "name": "cards-category",
        "instances": [
          "div.paragraph-container.paragraph-container--no-padding.paragraphDesignLayout2"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ]
        }
      },
      {
        "name": "dealer-search",
        "instances": [
          "div.dealer-locator-widget__body"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/models/towables": [
            "#Block__PageContentRow > div:nth-child(3) > div > div > div > div > div.fmr__grid-container.fmr__single-group.paragraph-container--full-width.fmr__horizontal-scroll.scrollbar-hidden"
          ]
        }
      },
      {
        "name": "hero-article",
        "instances": [
          "#Block__ArticleHead > section > div.background-image.image-filter--darken"
        ],
        "pageInstances": {}
      },
      {
        "name": "listing-toolbar",
        "instances": [],
        "pageInstances": {}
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
          "model-filters",
          "model-listing",
          "photo-mosaic",
          "cards-category",
          "dealer-search",
          "hero-banner",
          "hero-article",
          "listing-toolbar"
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
      "https://www.winnebago.com/models/product/motorhomes": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MoreFiltersModalTrigger",
        "div.fmr__filters.grid__col-12 > div:nth-child(2)",
        "#EasyPrice_LearnMoreModalTrigger",
        "div.fmr__container.center-container > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MoreFiltersModalTrigger",
        "div.fmr__filters.grid__col-12 > div:nth-child(2)",
        "#EasyPrice_LearnMoreModalTrigger",
        "div.fmr__container.center-container > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MoreFiltersModalTrigger",
        "div.fmr__filters.grid__col-12 > div:nth-child(2)",
        "#EasyPrice_LearnMoreModalTrigger",
        "div.fmr__container.center-container > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/towables": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MoreFiltersModalTrigger",
        "div.fmr__filters.grid__col-12 > div:nth-child(2)",
        "#EasyPrice_LearnMoreModalTrigger",
        "div.fmr__container.center-container > div:nth-child(3)",
        "#FootnotesModalTrigger",
        "#CompareFloorplans > div:nth-child(3)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ]
    }
  };
  var parsers = {
    "model-filters": parse,
    "model-listing": parse3,
    "photo-mosaic": parse4,
    "cards-category": parse5,
    "dealer-search": parse6,
    "hero-banner": parse7,
    "hero-article": parse8,
    "listing-toolbar": parse2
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
  var import_model_listing_default = {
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
  return __toCommonJS(import_model_listing_exports);
})();
