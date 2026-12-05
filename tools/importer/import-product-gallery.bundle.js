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

  // tools/importer/import-product-gallery.js
  var import_product_gallery_exports = {};
  __export(import_product_gallery_exports, {
    default: () => import_product_gallery_default
  });

  // tools/importer/parsers/accordion-faq.js
  var ORIGIN = "https://www.winnebago.com";
  function absUrl(href) {
    if (!href) return "";
    if (/^(mailto:|tel:|#)/i.test(href)) return href;
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function cleanNode(node) {
    [node, ...node.querySelectorAll("*")].forEach((n) => {
      Array.from(n.attributes).forEach((attr) => {
        const keep = n.tagName === "A" && attr.name === "href" || n.tagName === "IMG" && (attr.name === "src" || attr.name === "alt");
        if (!keep) n.removeAttribute(attr.name);
      });
    });
    node.querySelectorAll("a[href]").forEach((a) => {
      a.setAttribute("href", absUrl(a.getAttribute("href")));
    });
    node.querySelectorAll("img[src]").forEach((img) => {
      img.setAttribute("src", absUrl(img.getAttribute("src")));
    });
    return node;
  }
  function answerContent(root, document) {
    const out = [];
    let loose = null;
    const flush = () => {
      if (loose && (cleanText(loose) || loose.querySelector("img"))) out.push(cleanNode(loose));
      loose = null;
    };
    const walk = (parent) => {
      Array.from(parent.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          if (!loose) loose = document.createElement("p");
          loose.append(n.cloneNode());
          return;
        }
        if (n.nodeType !== 1) return;
        const tag = n.tagName;
        if (/^(SCRIPT|STYLE|BUTTON|NOSCRIPT)$/.test(tag)) return;
        if (/^(P|UL|OL|H[1-6]|TABLE|BLOCKQUOTE)$/.test(tag)) {
          flush();
          if (!cleanText(n) && !n.querySelector("img")) return;
          out.push(cleanNode(n.cloneNode(true)));
          return;
        }
        if (tag === "IMG") {
          flush();
          const p = document.createElement("p");
          p.append(cleanNode(n.cloneNode(true)));
          out.push(p);
          return;
        }
        if (tag === "BR") {
          if (loose) loose.append(document.createElement("br"));
          return;
        }
        if (/^(DIV|SECTION|ARTICLE)$/.test(tag)) {
          flush();
          walk(n);
          flush();
          return;
        }
        if (!loose) loose = document.createElement("p");
        loose.append(n.cloneNode(true));
      });
    };
    walk(root);
    flush();
    return out;
  }
  function parseItem(item, document) {
    const label = item.querySelector(".show-content") || item.querySelector("span, h2, h3, h4, strong");
    const question = cleanText(label);
    const answerRoot = item.querySelector(".faq-answer-wrapper");
    const answer = answerRoot ? answerContent(answerRoot, document) : [];
    if (!question && !answer.length) return null;
    return [question, answer.length ? answer : ""];
  }
  function antCollapseCells(element, document) {
    const items = element.matches(".ant-collapse-item") ? [element] : Array.from(element.querySelectorAll(".ant-collapse-item")).filter((it) => !it.parentElement.closest(".ant-collapse-item"));
    return items.map((it) => {
      const header = it.querySelector(":scope > .ant-collapse-header") || it.querySelector(".ant-collapse-header");
      let question = "";
      if (header) {
        const h = header.cloneNode(true);
        h.querySelectorAll('.anticon, svg, [role="img"]').forEach((n) => n.remove());
        question = cleanText(h);
      }
      const box = it.querySelector(".ant-collapse-content-box");
      const answer = box ? answerContent(box, document) : [];
      if (!question && !answer.length) return null;
      return [question, answer.length ? answer : ""];
    }).filter(Boolean);
  }
  function parse(element, { document }) {
    if (!element.closest(".accordeon-item") && (element.matches(".ant-collapse, .ant-collapse-item") || element.querySelector(".ant-collapse-item"))) {
      const antCells = antCollapseCells(element, document);
      if (antCells.length) {
        const antBlock = WebImporter.Blocks.createBlock(document, { name: "accordion-faq (blue)", cells: antCells });
        element.replaceWith(antBlock);
        return;
      }
    }
    const own = element.closest(".accordeon-item");
    const target = own || element;
    const items = own ? [own] : Array.from(element.querySelectorAll(".accordeon-item")).filter((it) => !it.parentElement.closest(".accordeon-item"));
    const cells = items.map((it) => parseItem(it, document)).filter(Boolean);
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "accordion-faq", cells });
    target.replaceWith(block);
  }

  // tools/importer/parsers/cards-product.js
  var ORIGIN2 = "https://www.winnebago.com";
  function absUrl2(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN2).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl(src) {
    const url = absUrl2(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg(src, document) {
    if (!src || !src.getAttribute("src")) return "";
    const img = document.createElement("img");
    img.src = imageUrl(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function makeP(text, document) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function makeLinkP(a, document, label) {
    const text = label || cleanText2(a);
    if (!a || !text) return null;
    const p = document.createElement("p");
    const link2 = document.createElement("a");
    link2.href = absUrl2(a.getAttribute("href"));
    link2.textContent = text;
    p.append(link2);
    return p;
  }
  function richParagraphs(root, document, exclude) {
    const out = [];
    if (!root) return out;
    Array.from(root.querySelectorAll("p")).forEach((p) => {
      if (exclude && exclude(p)) return;
      if (!cleanText2(p)) return;
      const np = document.createElement("p");
      np.innerHTML = p.innerHTML;
      np.querySelectorAll("[style],[class]").forEach((n) => {
        n.removeAttribute("style");
        n.removeAttribute("class");
      });
      np.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl2(a.getAttribute("href"));
      });
      out.push(np);
    });
    return out;
  }
  function lineupCard(card, document) {
    const body = [];
    const eyebrow = cleanText2(card.querySelector(".class-page__model-lineup-card-class-name"));
    if (eyebrow) body.push(makeP(eyebrow, document));
    const name = cleanText2(card.querySelector(".class-page__model-lineup-card-model-name"));
    if (name) {
      const h = document.createElement("h3");
      h.textContent = name;
      body.push(h);
    }
    const feats = Array.from(card.querySelectorAll(".class-page__model-lineup-card-features li")).map(cleanText2).filter(Boolean);
    if (feats.length) {
      const ul = document.createElement("ul");
      feats.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        ul.append(li);
      });
      body.push(ul);
    }
    body.push(...richParagraphs(card.querySelector(".class-page__model-lineup-card-description"), document));
    const price = cleanText2(card.querySelector(".class-page__model-lineup-card-price"));
    if (price) body.push(makeP(price, document));
    Array.from(card.querySelectorAll(':scope > a[href], a[class*="model-lineup-card-button"]')).filter((a, i, arr) => arr.indexOf(a) === i).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    const img = makeImg(card.querySelector(".class-page__model-lineup-card-image img, img"), document);
    return [img, body];
  }
  function ecomCard(card, document) {
    const body = [];
    const content = card.querySelector(".paragraph-card__content") || card;
    const heading = content.querySelector("h1, h2, h3, h4, h5, h6");
    const eyebrowEl = Array.from(content.children).find((el) => el !== heading && el.tagName === "DIV" && cleanText2(el) && heading && el.compareDocumentPosition(heading) & 4);
    if (eyebrowEl) body.push(makeP(cleanText2(eyebrowEl), document));
    if (heading && cleanText2(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText2(heading);
      body.push(h);
    }
    body.push(...richParagraphs(content, document));
    Array.from(content.querySelectorAll("ul, ol")).forEach((l) => {
      if (cleanText2(l)) body.push(l.cloneNode(true));
    });
    Array.from(card.querySelectorAll(".paragraph-container__button a[href]")).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    const imgEl = Array.from(card.querySelectorAll("img")).find((i) => !i.closest(".paragraph-card__content"));
    return [makeImg(imgEl, document), body];
  }
  function isPromoTile(card) {
    return !card.querySelector(".paragraph-card__content") && !card.querySelector(".paragraph-container__button") && !!card.querySelector("img[src]") && !!card.querySelector("h1, h2, h3, h4, h5, h6") && !!card.querySelector("a[href]");
  }
  function promoCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText2(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText2(heading);
      body.push(h);
    }
    body.push(...richParagraphs(card, document));
    Array.from(card.querySelectorAll("a[href]")).filter((a) => !a.closest("p, li, h1, h2, h3, h4, h5, h6")).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    return [makeImg(card.querySelector("img[src]"), document), body];
  }
  function relatedCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    let titleHref = "";
    if (heading && cleanText2(heading)) {
      const h = document.createElement("h3");
      const hl = heading.querySelector("a[href]");
      if (hl) {
        titleHref = hl.getAttribute("href");
        const a = document.createElement("a");
        a.href = absUrl2(titleHref);
        a.textContent = cleanText2(heading);
        h.append(a);
      } else {
        h.textContent = cleanText2(heading);
      }
      body.push(h);
    }
    Array.from(card.querySelectorAll(".price p, .price")).forEach((el) => {
      if (el.matches(".price") && el.querySelector("p")) return;
      const t = cleanText2(el);
      if (t) body.push(makeP(t, document));
    });
    Array.from(card.querySelectorAll(".product-list__grid-item__extra--info a[href], .models-info-wrapper a[href]")).filter((a, i, arr) => arr.indexOf(a) === i).forEach((a) => {
      const label = cleanText2(a) || (a.getAttribute("title") || "").trim();
      const p = makeLinkP(a, document, label);
      if (p) body.push(p);
    });
    return [makeImg(card.querySelector(".product-list__grid-item__image img, img"), document), body];
  }
  function floorplanCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText2(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText2(heading);
      body.push(h);
    }
    const callout = cleanText2(card.querySelector(".floorplan-tab-callout"));
    if (callout) body.push(makeP(callout, document));
    const price = cleanText2(card.querySelector(".starting-price"));
    if (price) body.push(makeP(price, document));
    const stats = Array.from(card.querySelectorAll(".floorplan-data--cell")).map((cell) => {
      const label = cleanText2(cell.querySelector("strong, b"));
      const value = cleanText2(cell).replace(label, "").trim();
      return { value, label };
    }).filter((s) => s.value || s.label);
    if (stats.length) {
      const ul = document.createElement("ul");
      stats.forEach(({ value, label }) => {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = value || label;
        li.append(strong);
        if (value && label) li.append(document.createTextNode(` ${label}`));
        ul.append(li);
      });
      body.push(ul);
    }
    body.push(...richParagraphs(card, document, (p) => !!p.closest(".paragraph-container__button, .floorplan-data")));
    Array.from(card.querySelectorAll(".paragraph-container__button a[href]")).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    const imgEl = card.querySelector("img[src]");
    let image = makeImg(imgEl, document);
    const imgLink = imgEl && imgEl.closest("a[href]");
    if (image && imgLink && !/^(#|javascript:)/i.test(imgLink.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl2(imgLink.getAttribute("href"));
      a.append(image);
      image = a;
    }
    return [image, body];
  }
  function floorplanCards(element) {
    if (!element.querySelector('.floorplan-data, [id^="ParagraphText_"]')) return [];
    if (!element.matches(".tabbed-content-tab, .floorplan-tabs") && !element.closest(".floorplan-tabs") && !element.querySelector(".floorplan-data")) return [];
    return Array.from(element.querySelectorAll("div.paragraph-container")).filter((c) => c.querySelector('[id^="ParagraphText_"]') && (c.querySelector(".floorplan-data") || c.querySelector("img[src]"))).filter((c, i, arr) => !arr.some((o) => o !== c && c.contains(o)));
  }
  function parse2(element, { document }) {
    const cells = [];
    const intro = [];
    let isAlt = false;
    let isLight = false;
    let isRed = false;
    const floorplans = element.querySelector(".paragraph-card, .class-page__model-lineup-card, .product-list__grid-item") ? [] : floorplanCards(element);
    const lineup = element.matches(".class-page__model-lineup-cards") ? Array.from(element.querySelectorAll(":scope > .class-page__model-lineup-card")) : Array.from(element.querySelectorAll(".class-page__model-lineup-card"));
    if (floorplans.length) {
      isRed = floorplans.some((c) => cleanText2(c.querySelector(".floorplan-tab-callout")));
      floorplans.forEach((card) => cells.push(floorplanCard(card, document)));
    } else if (lineup.length) {
      isAlt = true;
      lineup.forEach((card) => cells.push(lineupCard(card, document)));
    } else if (element.querySelector(".product-list__grid-item")) {
      Array.from(element.querySelectorAll(".product-list__grid-item")).forEach((card) => cells.push(relatedCard(card, document)));
      const h = Array.from(element.querySelectorAll("h1, h2")).find((el) => !el.closest(".product-list__grid-item"));
      if (h && cleanText2(h)) {
        const nh = document.createElement("h2");
        nh.textContent = cleanText2(h);
        intro.push(nh);
      }
    } else {
      const tiles = Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => c.querySelector("img") || c.querySelector(".paragraph-container__button a"));
      const promoTiles = tiles.filter(isPromoTile);
      isLight = promoTiles.length > 0 && !!element.querySelector('.paragraph-card__content [class*="color-red"]');
      tiles.forEach((card) => cells.push(isLight && promoTiles.includes(card) ? promoCard(card, document) : ecomCard(card, document)));
      Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => !tiles.includes(c)).forEach((c) => {
        c.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
          const t = cleanText2(el);
          if (!t) return;
          const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
          const n = document.createElement(tag === "h3" && intro.length ? "p" : tag);
          n.textContent = t;
          intro.push(n);
        });
      });
    }
    const rows = cells.filter(([img, body]) => img || body && body.length).map(([img, body]) => [img || "", body && body.length ? body : ""]);
    if (!rows.length) rows.push(["", ""]);
    let name = "cards-product";
    if (isAlt) name = "cards-product (alt)";
    else if (isLight) name = "cards-product (light)";
    else if (isRed) name = "cards-product (red)";
    const block = WebImporter.Blocks.createBlock(document, { name, cells: rows });
    if (intro.length) element.before(...intro);
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-feature.js
  var ORIGIN3 = "https://www.winnebago.com";
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl2(src) {
    const url = absUrl3(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText3(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg2(src, document) {
    if (!src || !src.getAttribute("src")) return "";
    const img = document.createElement("img");
    img.src = imageUrl2(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function cardBody(tile, document) {
    const body = [];
    const heading = tile.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      const link2 = heading.querySelector("a[href]");
      if (link2) {
        const a = document.createElement("a");
        a.href = absUrl3(link2.getAttribute("href"));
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
        a.href = absUrl3(a.getAttribute("href"));
      });
      body.push(np);
    });
    return body;
  }
  function parse3(element, { document }) {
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
  function makeImg3(src, document) {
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
      const img = makeImg3(primary, document);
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
      const link2 = document.createElement("a");
      link2.href = href;
      link2.textContent = label;
      const isActive = a.closest("strong, b") || a.querySelector("strong, b") || a.getAttribute("aria-current") || /\b(active|is-active|current)\b/.test(a.className || "");
      if (isActive) {
        const strong = document.createElement("strong");
        strong.append(link2);
        cells.push([strong]);
      } else {
        cells.push([link2]);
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

  // tools/importer/parsers/photo-mosaic.js
  var ORIGIN6 = "https://www.winnebago.com";
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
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
  function makeImg4(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl4(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    const link2 = src.closest("a[href]");
    if (link2 && !/^#|^javascript:/i.test(link2.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl6(link2.getAttribute("href"));
      a.append(img);
      return a;
    }
    return img;
  }
  function caption(root, document) {
    const out = [];
    root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, figcaption")) return;
      const t = cleanText5(el);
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
          a.href = absUrl6(a.getAttribute("href"));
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
    return url.startsWith("//") ? `https:${url}` : absUrl6(url);
  }
  function galleryTiles(main, document) {
    const rows = [];
    main.querySelectorAll(".gallery-wrapper").forEach((wrapper) => {
      const btn = wrapper.querySelector("button.load--gallery, button");
      const label = cleanText5(btn) || btn && (btn.getAttribute("aria-label") || "").trim() || "";
      let first = true;
      wrapper.querySelectorAll(".gallery-photo").forEach((item) => {
        const inner = item.querySelector("img[src]");
        const raw = item.getAttribute("src") || item.getAttribute("data-src") || cssUrl(item.getAttribute("style")) || inner && inner.getAttribute("src") || "";
        if (!raw || /[?&]Image=(&|$)/i.test(raw)) return;
        const img = document.createElement("img");
        img.src = imageUrl4(raw);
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
  function parse6(element, { document }) {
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
        cells.push([src ? makeImg4(src, document) : "", cap.length ? cap : ""]);
      });
    } else {
      Array.from(element.querySelectorAll("img[src]")).forEach((src) => {
        cells.push([makeImg4(src, document), ""]);
      });
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "photo-mosaic", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-dealer.js
  var ORIGIN7 = "https://www.winnebago.com";
  var HOST_RE = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;
  function absUrl7(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN7).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText6(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function para(document, content) {
    const p = document.createElement("p");
    if (typeof content === "string") p.textContent = content;
    else p.append(content);
    return p;
  }
  function link(document, href, text) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    return a;
  }
  function website(card) {
    const raw = card.getAttribute("dealer-data") || "";
    const m = raw.match(/"company"\s*:\s*"([^"]*)"/);
    const site = m ? m[1].trim() : "";
    if (!site || !HOST_RE.test(site)) return "";
    return /^https?:\/\//i.test(site) ? site : `https://${site}`;
  }
  function dealerLines(card, document) {
    const nameWrap = Array.from(card.children).find((c) => c.tagName === "DIV");
    const directPs = Array.from(card.children).filter((c) => c.tagName === "P");
    const lines = [];
    const cityText = directPs.length ? cleanText6(directPs[0]) : "";
    const nameP = nameWrap ? nameWrap.querySelector("p") : null;
    const nameText = cleanText6(nameP) || (card.getAttribute("dealer-name") || "").trim();
    if (!nameText) return lines;
    lines.push(para(document, cityText || " "));
    const site = website(card);
    lines.push(para(document, site ? link(document, site, nameText) : nameText));
    if (nameWrap) {
      nameWrap.querySelectorAll("a").forEach((b) => {
        const t = cleanText6(b);
        if (!t) return;
        const href = b.getAttribute("href") || "#";
        lines.push(para(document, link(document, href.startsWith("#") ? href : absUrl7(href), t)));
      });
    }
    directPs.slice(1).forEach((p) => {
      const t = cleanText6(p);
      if (t) lines.push(para(document, t));
    });
    Array.from(card.querySelectorAll(':scope > a[href^="tel:"]')).forEach((tel) => {
      const t = cleanText6(tel);
      if (t) lines.push(para(document, link(document, tel.getAttribute("href").replace(/\s+/g, ""), t)));
    });
    return lines;
  }
  function parse7(element, { document }) {
    const root = element.querySelector(".dealer-results-container") || element;
    const cards = Array.from(root.querySelectorAll(":scope > div")).filter((c) => c.querySelector("p"));
    const cells = [];
    cards.forEach((card) => {
      const lines = dealerLines(card, document);
      if (lines.length) cells.push([lines]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-dealer", cells });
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

  // tools/importer/import-product-gallery.js
  var PAGE_TEMPLATE = {
    "name": "product-gallery",
    "urls": [
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD288",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD289",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD290",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD291",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD292",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD293",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD294",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD296",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD297",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD298",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD299",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD348",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD360",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD362",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD363",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD364",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD365",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD366",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD367",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD368",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD369",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD370",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD371",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD438",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD439",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD446",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD487",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD488",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD489",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD490",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD494",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD495",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD496",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD497",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD553",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD558",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD588",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD589",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD591",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD592",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD594",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD595",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD596",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD597",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD599",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD601",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD602",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD603",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD604",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD608",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD612",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD614",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD620",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD623",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD624",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD627",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD628",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD653",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD655",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD656",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD661",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD662",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD663",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD668",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD670",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD678",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD682",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD687",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD690",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD691",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD692",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD693",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD694",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD695",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD696",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD697",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD698",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD699",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD703",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD704",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD705",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD707",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD708",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD711",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD712",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD714",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD717",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD719",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD720",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD721",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD724",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD725",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD728",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD729",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD731",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD732",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD735",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD738",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD742",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD750",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD754",
      "https://www.winnebago.com/models/product/gallery?ProductID=PROD757",
      "https://www.winnebago.com/owners/owner-resources/app",
      "https://www.winnebago.com/shopping-tools/dealer-directory",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/alberta",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/british-columbia",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/manitoba",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/new-brunswick",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/newfoundland-and-labrador",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/nova-scotia",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/ontario",
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/quebec",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/alabama",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/alaska",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/arizona",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/california",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/colorado",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/connecticut",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/delaware",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/florida",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/georgia",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/idaho",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/illinois",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/indiana",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/iowa",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/kansas",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/kentucky",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/louisiana",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/maine",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/maryland",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/massachusetts",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/michigan",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/minnesota",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/mississippi",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/missouri",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/montana",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/nebraska",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/nevada",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-hampshire",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-jersey",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-mexico",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-york",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-carolina",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-dakota",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/ohio",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/oklahoma",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/oregon",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/pennsylvania",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-carolina",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-dakota",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/tennessee",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/texas",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/utah",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/vermont",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/virginia",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/washington",
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/wisconsin"
    ],
    "description": "Product tab page that opens with a lightbox photo gallery followed by accordion sections",
    "blocks": [
      {
        "name": "accordion-faq",
        "instances": [],
        "pageInstances": {}
      },
      {
        "name": "cards-product",
        "instances": [],
        "pageInstances": {}
      },
      {
        "name": "cards-feature",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/owner-resources/app": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed"
          ]
        }
      },
      {
        "name": "section-nav",
        "instances": [
          "#Block__DealerDirectoryVehicleType"
        ],
        "pageInstances": {
          "https://www.winnebago.com/shopping-tools/dealer-directory": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/alberta": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/british-columbia": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/manitoba": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/new-brunswick": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/newfoundland-and-labrador": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/nova-scotia": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/ontario": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/quebec": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/alabama": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/alaska": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/arizona": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/california": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/colorado": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/connecticut": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/delaware": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/florida": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/georgia": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/idaho": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/illinois": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/indiana": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/iowa": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/kansas": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/kentucky": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/louisiana": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/maine": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/maryland": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/massachusetts": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/michigan": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/minnesota": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/mississippi": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/missouri": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/montana": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/nebraska": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/nevada": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-hampshire": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-jersey": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-mexico": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-york": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-carolina": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-dakota": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/ohio": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/oklahoma": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/oregon": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/pennsylvania": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-carolina": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-dakota": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/tennessee": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/texas": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/utah": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/vermont": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/virginia": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/washington": [
            "#Block__DealerDirectoryVehicleType"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/wisconsin": [
            "#Block__DealerDirectoryVehicleType"
          ]
        }
      },
      {
        "name": "photo-mosaic",
        "instances": [
          "#Block__Gallery .gallery-main-wrapper"
        ],
        "pageInstances": {}
      },
      {
        "name": "cards-dealer",
        "instances": [
          "#Block__DealerDirectorySearchResults"
        ],
        "pageInstances": {
          "https://www.winnebago.com/shopping-tools/dealer-directory/ca/ontario": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/california": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/florida": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/georgia": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/indiana": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/michigan": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-york": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/ohio": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/oregon": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/texas": [
            "#Block__DealerDirectorySearchResults"
          ],
          "https://www.winnebago.com/shopping-tools/dealer-directory/us/washington": [
            "#Block__DealerDirectorySearchResults"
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
          "accordion-faq",
          "cards-product",
          "cards-feature",
          "section-nav",
          "photo-mosaic",
          "cards-dealer"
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
      "https://www.winnebago.com/owners/owner-resources/app": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/alberta": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/british-columbia": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/manitoba": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/new-brunswick": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/newfoundland-and-labrador": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/nova-scotia": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/ontario": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/ca/quebec": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/alabama": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/alaska": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/arizona": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/california": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/colorado": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/connecticut": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/delaware": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/florida": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/georgia": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/idaho": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/illinois": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/indiana": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/iowa": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/kansas": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/kentucky": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/louisiana": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/maine": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/maryland": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/massachusetts": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/michigan": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/minnesota": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/mississippi": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/missouri": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/montana": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/nebraska": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/nevada": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-hampshire": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-jersey": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-mexico": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/new-york": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-carolina": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/north-dakota": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/ohio": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/oklahoma": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/oregon": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/pennsylvania": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-carolina": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/south-dakota": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/tennessee": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/texas": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/utah": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/vermont": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/virginia": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/washington": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/dealer-directory/us/wisconsin": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#FlyingWModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(9)",
        "#InventoryIframeModalTrigger",
        "div.modal-container"
      ]
    }
  };
  var parsers = {
    "accordion-faq": parse,
    "cards-product": parse2,
    "cards-feature": parse3,
    "section-nav": parse5,
    "photo-mosaic": parse6,
    "cards-dealer": parse7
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
    const filename = u.searchParams.get("filename");
    if (filename && /\/recall-display$/.test(rawPath)) {
      rawPath = `${rawPath}/${filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    }
    return WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
  }
  var import_product_gallery_default = {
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
  return __toCommonJS(import_product_gallery_exports);
})();
