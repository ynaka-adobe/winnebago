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

  // tools/importer/import-model-category.js
  var import_model_category_exports = {};
  __export(import_model_category_exports, {
    default: () => import_model_category_default
  });

  // tools/importer/parsers/photo-mosaic.js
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
  function makeImg(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    const link = src.closest("a[href]");
    if (link && !/^#|^javascript:/i.test(link.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl(link.getAttribute("href"));
      a.append(img);
      return a;
    }
    return img;
  }
  function caption(root, document) {
    const out = [];
    root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, figcaption")) return;
      const t = cleanText(el);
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
          a.href = absUrl(a.getAttribute("href"));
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
    return url.startsWith("//") ? `https:${url}` : absUrl(url);
  }
  function galleryTiles(main, document) {
    const rows = [];
    main.querySelectorAll(".gallery-wrapper").forEach((wrapper) => {
      const btn = wrapper.querySelector("button.load--gallery, button");
      const label = cleanText(btn) || btn && (btn.getAttribute("aria-label") || "").trim() || "";
      let first = true;
      wrapper.querySelectorAll(".gallery-photo").forEach((item) => {
        const inner = item.querySelector("img[src]");
        const raw = item.getAttribute("src") || item.getAttribute("data-src") || cssUrl(item.getAttribute("style")) || inner && inner.getAttribute("src") || "";
        if (!raw || /[?&]Image=(&|$)/i.test(raw)) return;
        const img = document.createElement("img");
        img.src = imageUrl(raw);
        img.alt = (item.getAttribute("alt") || item.getAttribute("aria-label") || "").trim();
        let tile = img;
        if (item.classList.contains("gallery-video") || item.hasAttribute("data-video")) {
          const url = galleryVideoUrl(item);
          if (url) {
            tile = document.createElement("a");
            tile.href = url;
            tile.append(img);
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
  function parse(element, { document }) {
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
  var ORIGIN2 = "https://www.winnebago.com";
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
  function isCard(el) {
    return el && el.nodeType === 1 && el.classList.contains("paragraph-container") && /\bgrid__col-(lg|md|sm|xs)-\d+/.test(el.className);
  }
  function buildCard(card, document) {
    const srcImg = card.querySelector(".background-image img, img");
    let imageCell = "";
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.src = imageUrl2(srcImg.getAttribute("src"));
      img.alt = (srcImg.getAttribute("alt") || "").replace(/^\s*-\s*/, "").trim();
      imageCell = img;
    }
    const body = [];
    const textRoot = card.querySelector(".grid__cell") || card;
    const heading = textRoot.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText2(heading)) {
      const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : "h3";
      const h = document.createElement(level);
      const parts = [cleanText2(heading)];
      let next = heading.nextElementSibling;
      while (next && next.tagName === heading.tagName) {
        if (cleanText2(next)) parts.push(cleanText2(next));
        next = next.nextElementSibling;
      }
      h.textContent = parts.join(" ");
      body.push(h);
    }
    Array.from(textRoot.querySelectorAll("p, ul, ol")).filter((el) => !el.closest(".paragraph-container__button") && !el.parentElement.closest("ul, ol")).forEach((el) => {
      if (!cleanText2(el)) return;
      if (el.tagName === "P") {
        const p = document.createElement("p");
        p.innerHTML = el.innerHTML;
        p.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
        p.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl2(a.getAttribute("href"));
        });
        body.push(p);
      } else {
        body.push(el.cloneNode(true));
      }
    });
    let cta = card.querySelector(".paragraph-container__button a[href]");
    if (!cta) {
      cta = Array.from(card.querySelectorAll("a[href]")).find((a) => cleanText2(a));
    }
    if (cta && cleanText2(cta)) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl2(cta.getAttribute("href"));
      a.textContent = cleanText2(cta);
      p.append(a);
      body.push(p);
    } else if (!cta) {
      const overlay = card.querySelector("a[href]");
      if (overlay && heading) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = absUrl2(overlay.getAttribute("href"));
        a.textContent = cleanText2(heading);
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
  function parse2(element, { document }) {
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
  var ORIGIN3 = "https://www.winnebago.com";
  var DEFAULT_LOCATOR = "/shopping-tools/locate-a-dealer";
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
  function linkCell(href, document) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    return a;
  }
  function parse3(element, { document }) {
    const cells = [];
    const form = element.matches("form") ? element : element.querySelector("form");
    Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, p")).filter((el) => !el.closest("form") && !el.closest('[class*="results"]') && cleanText3(el)).forEach((el) => {
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
      const n = document.createElement(tag);
      n.textContent = cleanText3(el);
      cells.push([n]);
    });
    const feedAttr = form && (form.getAttribute("data-dealers-feed") || "");
    if (feedAttr) {
      let feed = absUrl3(feedAttr);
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
    const locator = absUrl3(locatorLink ? locatorLink.getAttribute("href") : DEFAULT_LOCATOR);
    cells.push(["Locator URL", linkCell(locator, document)]);
    const qInput = form && (form.querySelector('input[name="q"]') || form.querySelector('input[type="text"], input[type="search"]'));
    let label = "";
    if (qInput && qInput.id) label = cleanText3(element.querySelector(`label[for="${qInput.id}"]`));
    if (!label && form) label = cleanText3(form.querySelector("label"));
    if (!label && qInput) label = (qInput.getAttribute("placeholder") || "").trim();
    if (label) cells.push(["Label", label]);
    const submit = form && form.querySelector('button[type="submit"], input[type="submit"]');
    const buttonText = submit ? cleanText3(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (buttonText) cells.push(["Button", buttonText]);
    if (locatorLink && cleanText3(locatorLink)) cells.push(["Link Text", cleanText3(locatorLink)]);
    const block = WebImporter.Blocks.createBlock(document, { name: "dealer-search", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-media.js
  var ORIGIN4 = "https://www.winnebago.com";
  var BUTTON_TARGETS = [
    { test: /brochure/i, href: "/brochure-request" },
    { test: /quote/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /dealer/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /inventory/i, href: "/inventory" }
  ];
  var VIDEO_RE = /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;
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
  function cleanText4(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg2(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl3(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function parse4(element, { document }) {
    const isAdventureCta = element.matches(".fdp__adventure-cta") || !!element.querySelector(".fdp__adventure-cta-container");
    const media = [];
    const mediaRoot = element.querySelector(".fdp__adventure-cta-image-wrapper") || element;
    const textRoot = element.querySelector(".fdp__adventure-cta-content-wrapper") || element;
    const imgs = Array.from(mediaRoot.querySelectorAll("img[src]")).filter((i) => !textRoot.contains(i) || mediaRoot === element);
    const primary = mediaRoot.querySelector(".fdp__adventure-cta-product img[src]") || imgs[0];
    if (primary) {
      const img = makeImg2(primary, document);
      img.alt = img.alt.replace(/^-\s*/, "");
      media.push(img);
    }
    const video = Array.from(element.querySelectorAll("a[href], iframe[src], video source[src], video[src]")).map((n) => n.getAttribute("href") || n.getAttribute("src")).find((u) => u && VIDEO_RE.test(u));
    if (video) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl4(video);
      a.textContent = absUrl4(video);
      p.append(a);
      media.push(p);
    }
    const content = [];
    const isTextDiv = (el) => el.tagName === "DIV" && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) && !el.querySelector("div, p, ul, ol, h1, h2, h3, h4, h5, h6, img, a.btn");
    const contentEls = Array.from(textRoot.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol, div")).filter((el) => el.tagName !== "DIV" || isTextDiv(el)).filter((el) => !(mediaRoot !== element && mediaRoot.contains(el))).filter((el) => !(el.parentElement && el.parentElement.closest("p, ul, ol")));
    contentEls.forEach((el) => {
      if (!cleanText4(el)) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(el.tagName.toLowerCase());
        h.textContent = cleanText4(el);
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
        a.href = absUrl4(a.getAttribute("href"));
      });
      content.push(n);
    });
    Array.from(textRoot.querySelectorAll("a[href], button")).filter((n) => !n.closest("p, li, h1, h2, h3, h4, h5, h6")).forEach((n) => {
      const label = cleanText4(n);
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
        a.href = absUrl4(href);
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
  var ORIGIN5 = "https://www.winnebago.com";
  function absUrl5(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN5).href;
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
  function parse5(element, ctx) {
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
      parse4(element, ctx);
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
      const href = rawHref.startsWith("#") ? rawHref : absUrl5(rawHref);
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

  // tools/importer/parsers/embed-media.js
  var ORIGIN6 = "https://www.winnebago.com";
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText5(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function videoUrl(src) {
    const abs = absUrl6(src.startsWith("//") ? `https:${src}` : src);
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
            return new URL(href, ORIGIN6).searchParams.get("q");
          } catch (e) {
            return "";
          }
        })();
        if (q) return `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
      }
    }
    return "";
  }
  function parse6(element, { document }) {
    const content = [];
    const card = element.closest(".video-library__video");
    if (card && card !== element && card.querySelector(".video__content")) {
      element = card;
    }
    const isCard2 = element.matches(".video-library__video");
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
      img.src = absUrl6(poster.getAttribute("src"));
      img.alt = (poster.getAttribute("alt") || "").trim();
      content.push(img);
    }
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p")) return;
      if (el.closest("button")) return;
      const t = cleanText5(el);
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
      a.textContent = isRed ? cleanText5(playButton) || "Play Video" : url;
      p.append(a);
      content.push(p);
    }
    const cells = [[content.length ? content : ""]];
    let name = poster ? "embed-media" : "embed-media (player)";
    if (isRed && poster) name = "embed-media (red)";
    if (isCard2 && poster) name = "embed-media (card)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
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

  // tools/importer/import-model-category.js
  var PAGE_TEMPLATE = {
    "name": "model-category",
    "urls": [
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced",
      "https://www.winnebago.com/models/product/motorhomes/adventure-truck",
      "https://www.winnebago.com/models/product/motorhomes/camper-van",
      "https://www.winnebago.com/models/product/motorhomes/class-c",
      "https://www.winnebago.com/models/product/upcoming/camper-van",
      "https://www.winnebago.com/models/product/upcoming/class-a",
      "https://www.winnebago.com/models/product/upcoming/class-c",
      "https://www.winnebago.com/models/product/upcoming/floorplans",
      "https://www.winnebago.com/models/product/upcoming/travel-trailer",
      "https://www.winnebago.com/owners/camp-winnebago",
      "https://www.winnebago.com/owners/grand-national-rally"
    ],
    "description": "Category landing that opens with video/meta columns, then text and rows of category cards, ending with a form",
    "blocks": [
      {
        "name": "photo-mosaic",
        "instances": [
          "#Block__Gallery .gallery-main-wrapper"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/adventure-truck": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/camper-van": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-a": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-c": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ]
        }
      },
      {
        "name": "cards-category",
        "instances": [
          "div.paragraph-container.paragraph-container--no-padding.paragraphDesignLayout2"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/adventure-truck": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/camper-van": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-a": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-c": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/owners/camp-winnebago": [
            "#Block__PageContentRow > div:nth-child(9)"
          ],
          "https://www.winnebago.com/owners/grand-national-rally": [
            "#Block__PageContentRow > div:nth-child(9)"
          ]
        }
      },
      {
        "name": "dealer-search",
        "instances": [
          "div.dealer-locator-widget__body"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/adventure-truck": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/camper-van": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-a": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/class-c": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ]
        }
      },
      {
        "name": "section-nav",
        "instances": [
          "#Block__DealerDirectoryVehicleType"
        ],
        "pageInstances": {
          "https://www.winnebago.com/owners/camp-winnebago": [
            "#Block__PageContentRow > div:nth-child(1)",
            "#Block__PageContentRow > div:nth-child(5)",
            "#Block__PageContentRow > div:nth-child(6)",
            "#Block__PageContentRow > div:nth-child(7)",
            "#Block__PageContentRow > div:nth-child(10)"
          ],
          "https://www.winnebago.com/owners/grand-national-rally": [
            "#Block__PageContentRow > div:nth-child(1)",
            "#Block__PageContentRow > div:nth-child(5)",
            "#Block__PageContentRow > div:nth-child(6)",
            "#Block__PageContentRow > div:nth-child(7)",
            "#Block__PageContentRow > div:nth-child(10)"
          ]
        }
      },
      {
        "name": "embed-media",
        "instances": [
          "div.all-electric-video-container"
        ],
        "pageInstances": {
          "https://www.winnebago.com/owners/camp-winnebago": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed.all-electric-video-container"
          ],
          "https://www.winnebago.com/owners/grand-national-rally": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed.all-electric-video-container"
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
          "photo-mosaic",
          "cards-category",
          "dealer-search",
          "section-nav",
          "embed-media"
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
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/adventure-truck": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/camper-van": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/class-a": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/class-c": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/floorplans": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/travel-trailer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/grand-national-rally": [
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
    "photo-mosaic": parse,
    "cards-category": parse2,
    "dealer-search": parse3,
    "section-nav": parse5,
    "embed-media": parse6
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
  var import_model_category_default = {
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
  return __toCommonJS(import_model_category_exports);
})();
