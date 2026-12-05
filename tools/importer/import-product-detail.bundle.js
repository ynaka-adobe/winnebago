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

  // tools/importer/import-product-detail.js
  var import_product_detail_exports = {};
  __export(import_product_detail_exports, {
    default: () => import_product_detail_default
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

  // tools/importer/parsers/cards-product.js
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
  function makeP(text, document) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function makeLinkP(a, document, label) {
    const text = label || cleanText3(a);
    if (!a || !text) return null;
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = absUrl4(a.getAttribute("href"));
    link.textContent = text;
    p.append(link);
    return p;
  }
  function richParagraphs(root, document, exclude) {
    const out = [];
    if (!root) return out;
    Array.from(root.querySelectorAll("p")).forEach((p) => {
      if (exclude && exclude(p)) return;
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
      out.push(np);
    });
    return out;
  }
  function lineupCard(card, document) {
    const body = [];
    const eyebrow = cleanText3(card.querySelector(".class-page__model-lineup-card-class-name"));
    if (eyebrow) body.push(makeP(eyebrow, document));
    const name = cleanText3(card.querySelector(".class-page__model-lineup-card-model-name"));
    if (name) {
      const h = document.createElement("h3");
      h.textContent = name;
      body.push(h);
    }
    const feats = Array.from(card.querySelectorAll(".class-page__model-lineup-card-features li")).map(cleanText3).filter(Boolean);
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
    const price = cleanText3(card.querySelector(".class-page__model-lineup-card-price"));
    if (price) body.push(makeP(price, document));
    Array.from(card.querySelectorAll(':scope > a[href], a[class*="model-lineup-card-button"]')).filter((a, i, arr) => arr.indexOf(a) === i).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    const img = makeImg2(card.querySelector(".class-page__model-lineup-card-image img, img"), document);
    return [img, body];
  }
  function ecomCard(card, document) {
    const body = [];
    const content = card.querySelector(".paragraph-card__content") || card;
    const heading = content.querySelector("h1, h2, h3, h4, h5, h6");
    const eyebrowEl = Array.from(content.children).find((el) => el !== heading && el.tagName === "DIV" && cleanText3(el) && heading && el.compareDocumentPosition(heading) & 4);
    if (eyebrowEl) body.push(makeP(cleanText3(eyebrowEl), document));
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText3(heading);
      body.push(h);
    }
    body.push(...richParagraphs(content, document));
    Array.from(content.querySelectorAll("ul, ol")).forEach((l) => {
      if (cleanText3(l)) body.push(l.cloneNode(true));
    });
    Array.from(card.querySelectorAll(".paragraph-container__button a[href]")).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    const imgEl = Array.from(card.querySelectorAll("img")).find((i) => !i.closest(".paragraph-card__content"));
    return [makeImg2(imgEl, document), body];
  }
  function isPromoTile(card) {
    return !card.querySelector(".paragraph-card__content") && !card.querySelector(".paragraph-container__button") && !!card.querySelector("img[src]") && !!card.querySelector("h1, h2, h3, h4, h5, h6") && !!card.querySelector("a[href]");
  }
  function promoCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText3(heading);
      body.push(h);
    }
    body.push(...richParagraphs(card, document));
    Array.from(card.querySelectorAll("a[href]")).filter((a) => !a.closest("p, li, h1, h2, h3, h4, h5, h6")).forEach((a) => {
      const p = makeLinkP(a, document);
      if (p) body.push(p);
    });
    return [makeImg2(card.querySelector("img[src]"), document), body];
  }
  function relatedCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    let titleHref = "";
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      const hl = heading.querySelector("a[href]");
      if (hl) {
        titleHref = hl.getAttribute("href");
        const a = document.createElement("a");
        a.href = absUrl4(titleHref);
        a.textContent = cleanText3(heading);
        h.append(a);
      } else {
        h.textContent = cleanText3(heading);
      }
      body.push(h);
    }
    Array.from(card.querySelectorAll(".price p, .price")).forEach((el) => {
      if (el.matches(".price") && el.querySelector("p")) return;
      const t = cleanText3(el);
      if (t) body.push(makeP(t, document));
    });
    Array.from(card.querySelectorAll(".product-list__grid-item__extra--info a[href], .models-info-wrapper a[href]")).filter((a, i, arr) => arr.indexOf(a) === i).forEach((a) => {
      const label = cleanText3(a) || (a.getAttribute("title") || "").trim();
      const p = makeLinkP(a, document, label);
      if (p) body.push(p);
    });
    return [makeImg2(card.querySelector(".product-list__grid-item__image img, img"), document), body];
  }
  function floorplanCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText3(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText3(heading);
      body.push(h);
    }
    const callout = cleanText3(card.querySelector(".floorplan-tab-callout"));
    if (callout) body.push(makeP(callout, document));
    const price = cleanText3(card.querySelector(".starting-price"));
    if (price) body.push(makeP(price, document));
    const stats = Array.from(card.querySelectorAll(".floorplan-data--cell")).map((cell) => {
      const label = cleanText3(cell.querySelector("strong, b"));
      const value = cleanText3(cell).replace(label, "").trim();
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
    let image = makeImg2(imgEl, document);
    const imgLink = imgEl && imgEl.closest("a[href]");
    if (image && imgLink && !/^(#|javascript:)/i.test(imgLink.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl4(imgLink.getAttribute("href"));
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
  function parse4(element, { document }) {
    const cells = [];
    const intro = [];
    let isAlt = false;
    let isLight = false;
    let isRed = false;
    const floorplans = element.querySelector(".paragraph-card, .class-page__model-lineup-card, .product-list__grid-item") ? [] : floorplanCards(element);
    const lineup = element.matches(".class-page__model-lineup-cards") ? Array.from(element.querySelectorAll(":scope > .class-page__model-lineup-card")) : Array.from(element.querySelectorAll(".class-page__model-lineup-card"));
    if (floorplans.length) {
      isRed = floorplans.some((c) => cleanText3(c.querySelector(".floorplan-tab-callout")));
      floorplans.forEach((card) => cells.push(floorplanCard(card, document)));
    } else if (lineup.length) {
      isAlt = true;
      lineup.forEach((card) => cells.push(lineupCard(card, document)));
    } else if (element.querySelector(".product-list__grid-item")) {
      Array.from(element.querySelectorAll(".product-list__grid-item")).forEach((card) => cells.push(relatedCard(card, document)));
      const h = Array.from(element.querySelectorAll("h1, h2")).find((el) => !el.closest(".product-list__grid-item"));
      if (h && cleanText3(h)) {
        const nh = document.createElement("h2");
        nh.textContent = cleanText3(h);
        intro.push(nh);
      }
    } else {
      const tiles = Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => c.querySelector("img") || c.querySelector(".paragraph-container__button a"));
      const promoTiles = tiles.filter(isPromoTile);
      isLight = promoTiles.length > 0 && !!element.querySelector('.paragraph-card__content [class*="color-red"]');
      tiles.forEach((card) => cells.push(isLight && promoTiles.includes(card) ? promoCard(card, document) : ecomCard(card, document)));
      Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => !tiles.includes(c)).forEach((c) => {
        c.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
          const t = cleanText3(el);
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

  // tools/importer/parsers/hero-banner.js
  var ORIGIN5 = "https://www.winnebago.com";
  var VIDEO_RE2 = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;
  function absUrl5(href) {
    if (!href) return "";
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN5).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl4(src) {
    const url = absUrl5(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText4(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function pickBackground2(element) {
    const imgs = Array.from(element.querySelectorAll("img[src]"));
    return imgs.find((i) => /u-display-above-sm/.test(i.className)) || imgs.find((i) => /background-image__cover/.test(i.className)) || imgs[0];
  }
  function findVideo(element) {
    const nodes = Array.from(element.querySelectorAll("video source[src], video[src], iframe[src], a[href]"));
    for (let i = 0; i < nodes.length; i += 1) {
      const u = nodes[i].getAttribute("src") || nodes[i].getAttribute("href");
      if (u && VIDEO_RE2.test(u)) {
        const abs = absUrl5(u);
        const m = abs.match(/youtube(?:-nocookie)?\.com\/embed\/([^?/]+)/);
        return m ? `https://www.youtube.com/watch?v=${m[1]}` : abs;
      }
    }
    const holder = element.querySelector("[data-video]");
    const id = holder && (holder.getAttribute("data-video") || "").trim();
    if (id) return /^https?:/.test(id) ? absUrl5(id) : `https://www.youtube.com/watch?v=${id}`;
    return "";
  }
  function parse5(element, { document }) {
    const cells = [];
    const media = [];
    const bg = pickBackground2(element);
    if (bg) {
      const img = document.createElement("img");
      img.src = imageUrl4(bg.getAttribute("src"));
      img.alt = (bg.getAttribute("alt") || "").trim();
      if (element.querySelector(".homepage__single-image-video-banner") || element.matches(".homepage__single-image-video-banner")) {
        const alt = img.alt.replace(/^-\s*/, "");
        const ctaLabels = Array.from(element.querySelectorAll(".paragraph-container__button a")).map((a) => cleanText4(a).toLowerCase());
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
      const t = cleanText4(el);
      if (!t) {
        const logo = el.tagName === "P" && el.querySelector("img");
        if (logo && logo !== bg) {
          const p = document.createElement("p");
          const img = document.createElement("img");
          img.src = imageUrl4(logo.getAttribute("src"));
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
        a.href = absUrl5(a.getAttribute("href"));
      });
      content.push(n);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText4(a)) return;
      if (VIDEO_RE2.test(a.getAttribute("href"))) return;
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = absUrl5(a.getAttribute("href"));
      link.textContent = cleanText4(a);
      p.append(link);
      content.push(p);
    });
    if (!media.length && !content.length && cleanText4(element)) {
      const h = document.createElement("h1");
      h.textContent = cleanText4(element);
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

  // tools/importer/parsers/model-filters.js
  var ORIGIN6 = "https://www.winnebago.com";
  var LABEL_TARGETS = [
    { test: /compare/i, href: "/shopping-tools/compare-floorplans" },
    { test: /dealer/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /inventory/i, href: "/inventory" },
    { test: /brochure/i, href: "/brochure-request" }
  ];
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl5(src) {
    const url = absUrl6(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText5(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function linkEl(href, text, document) {
    const a = document.createElement("a");
    a.href = absUrl6(href);
    a.textContent = text;
    return a;
  }
  var OPTION_LABELS = ".filters__checkbox-container label, .filters__sleeps-label, .filters__fuel-type-label";
  function optionValues(root) {
    return Array.from(root.querySelectorAll(OPTION_LABELS)).map(cleanText5).filter((t) => t && !/^any$/i.test(t));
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
      let label = cleanText5(field.querySelector(".u-sr-only")) || cleanText5(field.querySelector("label"));
      if (!label) label = isMax ? "Max" : "Min";
      const unit = cleanText5(field.querySelector('[class*="label-decorator"]'));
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
    const label = (dropdown.getAttribute("filter-label") || "").trim() || cleanText5(dropdown.querySelector(".filters__filter-dropdown-button"));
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
      if (title && cleanText5(title)) {
        const h = document.createElement("h3");
        h.textContent = cleanText5(title);
        cells.push([h, ""]);
      }
      const reset = scope.querySelector(".clear-filters");
      if (reset && cleanText5(reset)) cells.push([cleanText5(reset), ""]);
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
  function parse6(element, { document }) {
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
        icon.src = imageUrl5(srcImg.getAttribute("src"));
        icon.alt = (srcImg.getAttribute("alt") || "").trim();
      }
      const labelNode = item.querySelector("button, .btn") || Array.from(item.querySelectorAll("a[href]")).find((a) => cleanText5(a));
      const label = cleanText5(labelNode);
      if (!label && !icon) return;
      const options = Array.from(item.querySelectorAll("select option")).filter((o) => cleanText5(o));
      const srcLink = item.querySelector("a.tool-link[href], a[href]");
      let href = srcLink ? srcLink.getAttribute("href") : "";
      if (!href && !options.length) {
        const t = LABEL_TARGETS.find((x) => x.test.test(label));
        href = t ? t.href : "";
      }
      cells.push([icon, href ? linkEl(href, label, document) : label]);
      options.forEach((o) => {
        const target = o.getAttribute("data-detail-page") || o.getAttribute("data-brochure-archive-page-id") || "";
        cells.push(["", target ? linkEl(target, cleanText5(o), document) : cleanText5(o)]);
      });
    });
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "model-filters", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-callouts.js
  var ORIGIN7 = "https://www.winnebago.com";
  function absUrl7(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN7).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl6(src) {
    const url = absUrl7(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText6(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function parse7(element, { document }) {
    const cells = [];
    let items = Array.from(element.querySelectorAll(".shopping-tool-wrapper"));
    if (!items.length) items = Array.from(element.querySelectorAll(".shopping-tool-link"));
    if (!items.length) items = Array.from(element.querySelectorAll('[class*="grid__col-sm-4"]'));
    items.forEach((item) => {
      const imgSrc = item.querySelector("img");
      let imageCell = "";
      if (imgSrc && imgSrc.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = imageUrl6(imgSrc.getAttribute("src"));
        img.alt = imgSrc.getAttribute("alt") || "";
        imageCell = img;
      }
      const labelEl = item.querySelector("button, .btn, a.tool-link, a[href]");
      let label = cleanText6(labelEl);
      if (!label) {
        const anyText = Array.from(item.querySelectorAll("p, span, a")).map(cleanText6).find(Boolean);
        label = anyText || "";
      }
      const body = [];
      const options = Array.from(item.querySelectorAll("select option")).filter((o) => cleanText6(o));
      if (options.length) {
        const p = document.createElement("p");
        p.textContent = label;
        body.push(p);
        const ul = document.createElement("ul");
        options.forEach((o) => {
          const li = document.createElement("li");
          const target = o.getAttribute("data-detail-page") || o.getAttribute("data-brochure-archive-page-id") || o.getAttribute("data-url") || "";
          if (target) {
            const a = document.createElement("a");
            a.href = absUrl7(target);
            a.textContent = cleanText6(o);
            li.append(a);
          } else {
            li.textContent = cleanText6(o);
          }
          ul.append(li);
        });
        body.push(ul);
      } else if (label) {
        const linkSrc = item.querySelector("a.tool-link[href], a[href]");
        let href = linkSrc ? linkSrc.getAttribute("href") : "";
        if (!href && /inventory/i.test(label)) href = "/inventory";
        const p = document.createElement("p");
        if (href) {
          const a = document.createElement("a");
          a.href = absUrl7(href);
          a.textContent = label;
          p.append(a);
        } else {
          p.textContent = label;
        }
        body.push(p);
      }
      if (!imageCell && !body.length) return;
      cells.push([imageCell, body.length ? body : ""]);
    });
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-callouts", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-category.js
  var ORIGIN8 = "https://www.winnebago.com";
  function absUrl8(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN8).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl7(src) {
    const url = absUrl8(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText7(el) {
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
      img.src = imageUrl7(srcImg.getAttribute("src"));
      img.alt = (srcImg.getAttribute("alt") || "").replace(/^\s*-\s*/, "").trim();
      imageCell = img;
    }
    const body = [];
    const textRoot = card.querySelector(".grid__cell") || card;
    const heading = textRoot.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText7(heading)) {
      const level = /^H[1-6]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : "h3";
      const h = document.createElement(level);
      const parts = [cleanText7(heading)];
      let next = heading.nextElementSibling;
      while (next && next.tagName === heading.tagName) {
        if (cleanText7(next)) parts.push(cleanText7(next));
        next = next.nextElementSibling;
      }
      h.textContent = parts.join(" ");
      body.push(h);
    }
    Array.from(textRoot.querySelectorAll("p, ul, ol")).filter((el) => !el.closest(".paragraph-container__button") && !el.parentElement.closest("ul, ol")).forEach((el) => {
      if (!cleanText7(el)) return;
      if (el.tagName === "P") {
        const p = document.createElement("p");
        p.innerHTML = el.innerHTML;
        p.querySelectorAll("[style]").forEach((n) => n.removeAttribute("style"));
        p.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl8(a.getAttribute("href"));
        });
        body.push(p);
      } else {
        body.push(el.cloneNode(true));
      }
    });
    let cta = card.querySelector(".paragraph-container__button a[href]");
    if (!cta) {
      cta = Array.from(card.querySelectorAll("a[href]")).find((a) => cleanText7(a));
    }
    if (cta && cleanText7(cta)) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl8(cta.getAttribute("href"));
      a.textContent = cleanText7(cta);
      p.append(a);
      body.push(p);
    } else if (!cta) {
      const overlay = card.querySelector("a[href]");
      if (overlay && heading) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = absUrl8(overlay.getAttribute("href"));
        a.textContent = cleanText7(heading);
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
  function parse8(element, { document }) {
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
  var ORIGIN9 = "https://www.winnebago.com";
  var DEFAULT_LOCATOR = "/shopping-tools/locate-a-dealer";
  function absUrl9(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN9).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText8(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function linkCell(href, document) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = href;
    return a;
  }
  function parse9(element, { document }) {
    const cells = [];
    const form = element.matches("form") ? element : element.querySelector("form");
    Array.from(element.querySelectorAll("h1, h2, h3, h4, h5, h6, p")).filter((el) => !el.closest("form") && !el.closest('[class*="results"]') && cleanText8(el)).forEach((el) => {
      const tag = /^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p";
      const n = document.createElement(tag);
      n.textContent = cleanText8(el);
      cells.push([n]);
    });
    const feedAttr = form && (form.getAttribute("data-dealers-feed") || "");
    if (feedAttr) {
      let feed = absUrl9(feedAttr);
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
    const locator = absUrl9(locatorLink ? locatorLink.getAttribute("href") : DEFAULT_LOCATOR);
    cells.push(["Locator URL", linkCell(locator, document)]);
    const qInput = form && (form.querySelector('input[name="q"]') || form.querySelector('input[type="text"], input[type="search"]'));
    let label = "";
    if (qInput && qInput.id) label = cleanText8(element.querySelector(`label[for="${qInput.id}"]`));
    if (!label && form) label = cleanText8(form.querySelector("label"));
    if (!label && qInput) label = (qInput.getAttribute("placeholder") || "").trim();
    if (label) cells.push(["Label", label]);
    const submit = form && form.querySelector('button[type="submit"], input[type="submit"]');
    const buttonText = submit ? cleanText8(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (buttonText) cells.push(["Button", buttonText]);
    if (locatorLink && cleanText8(locatorLink)) cells.push(["Link Text", cleanText8(locatorLink)]);
    const block = WebImporter.Blocks.createBlock(document, { name: "dealer-search", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-specs.js
  var ORIGIN10 = "https://www.winnebago.com";
  var BUTTON_TARGETS2 = [
    { test: /brochure/i, href: "/brochure-request" },
    { test: /quote|dealer/i, href: "/shopping-tools/locate-a-dealer" }
  ];
  function absUrl10(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN10).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText9(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  var INLINE_OK = /* @__PURE__ */ new Set(["STRONG", "B", "EM", "I", "SUP", "SUB", "A", "U", "CODE"]);
  function appendInline(target, node, document) {
    if (node.nodeType === 3) {
      target.append(document.createTextNode(node.textContent.replace(/ /g, " ")));
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.tagName === "I" && /\bfa[srb]?\b/.test(node.className || "")) return;
    if (INLINE_OK.has(node.tagName)) {
      const el = document.createElement(node.tagName.toLowerCase());
      if (node.tagName === "A") el.href = absUrl10(node.getAttribute("href"));
      node.childNodes.forEach((c) => appendInline(el, c, document));
      target.append(el);
    } else {
      node.childNodes.forEach((c) => appendInline(target, c, document));
    }
  }
  function trimEdges(el) {
    while (el.firstChild && el.firstChild.nodeType === 3 && !el.firstChild.textContent.trim()) el.firstChild.remove();
    while (el.lastChild && el.lastChild.nodeType === 3 && !el.lastChild.textContent.trim()) el.lastChild.remove();
    if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.textContent = el.firstChild.textContent.replace(/^\s+/, "");
    if (el.lastChild && el.lastChild.nodeType === 3) el.lastChild.textContent = el.lastChild.textContent.replace(/\s+$/, "");
  }
  function linesOf(el, document) {
    const items = [];
    let li = document.createElement("li");
    const flush = () => {
      trimEdges(li);
      if (cleanText9(li)) items.push(li);
      li = document.createElement("li");
    };
    const walk = (node) => {
      node.childNodes.forEach((c) => {
        if (c.nodeType === 1 && c.tagName === "BR") flush();
        else if (c.nodeType === 1 && /^(DIV|P|SECTION)$/.test(c.tagName)) {
          flush();
          walk(c);
          flush();
        } else appendInline(li, c, document);
      });
    };
    walk(el);
    flush();
    return items;
  }
  function buildPanel(section, document, footnote) {
    const out = [];
    let list = null;
    const pushLi = (li) => {
      const kids = Array.from(li.childNodes).filter((c) => c.nodeType === 1 || c.textContent.trim());
      if (kids.length === 1 && kids[0].nodeType === 1 && /^(STRONG|B)$/.test(kids[0].tagName)) {
        list = null;
        const p = document.createElement("p");
        p.append(...li.childNodes);
        out.push(p);
        return;
      }
      if (!list) {
        list = document.createElement("ul");
        out.push(list);
      }
      list.append(li);
    };
    const endList = () => {
      list = null;
    };
    Array.from(section.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        const t = node.textContent.replace(/[\s ]+/g, " ").trim();
        if (t) {
          const li = document.createElement("li");
          li.textContent = t;
          pushLi(li);
        }
        return;
      }
      if (node.nodeType !== 1) return;
      if (node.matches(".fdp__specifications-measures-row")) {
        const label = cleanText9(node.querySelector(".fdp__specifications-measures-label"));
        const value = cleanText9(node.querySelector(".fdp__specifications-measures-value"));
        if (!label && !value) return;
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = label;
        li.append(strong, document.createTextNode(` ${value}`));
        pushLi(li);
        return;
      }
      if (/^(UL|OL)$/.test(node.tagName)) {
        endList();
        const l = document.createElement(node.tagName.toLowerCase());
        Array.from(node.querySelectorAll(":scope > li")).forEach((src) => {
          const li = document.createElement("li");
          src.childNodes.forEach((c) => appendInline(li, c, document));
          trimEdges(li);
          if (cleanText9(li)) l.append(li);
        });
        if (l.children.length) out.push(l);
        return;
      }
      if (/^H[1-6]$/.test(node.tagName)) {
        endList();
        if (cleanText9(node)) {
          const h = document.createElement(node.tagName.toLowerCase());
          h.textContent = cleanText9(node);
          out.push(h);
        }
        return;
      }
      if (node.tagName === "P" && !node.querySelector("br")) {
        if (!cleanText9(node)) return;
        endList();
        const p = document.createElement("p");
        node.childNodes.forEach((c) => appendInline(p, c, document));
        trimEdges(p);
        out.push(p);
        return;
      }
      linesOf(node, document).forEach(pushLi);
    });
    if (footnote) {
      const p = document.createElement("p");
      p.textContent = footnote;
      out.push(p);
    }
    return out;
  }
  function tabLabel(row) {
    const el = row.querySelector(".fdp__specifications-selector-desktop .fdp__specification-button-text") || row.querySelector(".fdp__specification-button-text") || row.querySelector("button") || row;
    return cleanText9(el);
  }
  function specTabs(container, document) {
    const cells = [];
    const rows = Array.from(container.querySelectorAll(".fdp_specifications-button-row"));
    rows.forEach((row) => {
      const label = tabLabel(row);
      if (!label) return;
      let section = null;
      let footnote = "";
      let n = row.nextElementSibling;
      while (n && !n.matches(".fdp_specifications-button-row")) {
        if (n.matches('[id^="fdp__specifications-title-footnote"]')) footnote = cleanText9(n);
        if (n.matches('section, [id^="fdp__specifications-content-"]')) {
          section = n;
          break;
        }
        n = n.nextElementSibling;
      }
      if (!section) {
        const mobileBtn = row.querySelector(".fdp__specifications-selector-mobile [aria-controls]");
        const id = mobileBtn && mobileBtn.getAttribute("aria-controls");
        if (id) section = container.querySelector(`[id="${id}"]`);
      }
      const panel = section ? buildPanel(section, document, footnote) : [];
      cells.push([label, panel.length ? panel : ""]);
    });
    return cells;
  }
  function fallbackTab(element, document) {
    const content = [];
    const heading = element.querySelector("h1, h2, h3, h4, h5, h6");
    const blocks = Array.from(element.querySelectorAll("p, ul, ol, h2, h3, h4, h5, h6")).filter((el) => !(el.parentElement && el.parentElement.closest("p, ul, ol")) && cleanText9(el));
    if (blocks.length) {
      blocks.forEach((el) => {
        if (el === heading) return;
        const n = document.createElement(el.tagName.toLowerCase());
        if (/^(UL|OL)$/.test(el.tagName)) {
          Array.from(el.querySelectorAll(":scope > li")).forEach((src) => {
            const li = document.createElement("li");
            src.childNodes.forEach((c) => appendInline(li, c, document));
            n.append(li);
          });
        } else {
          el.childNodes.forEach((c) => appendInline(n, c, document));
        }
        content.push(n);
      });
    } else {
      const host = element.querySelector("#shopping-tools__custom-anchor-target") || element.querySelector(".product-description .grid > .paragraph-container") || element;
      const text = Array.from(host.childNodes).filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ").replace(/[\s ]+/g, " ").trim();
      if (text) {
        const p = document.createElement("p");
        p.textContent = text;
        content.push(p);
      }
    }
    Array.from(element.querySelectorAll("button, a.btn")).forEach((b) => {
      const label2 = cleanText9(b);
      if (!label2) return;
      let href = b.tagName === "A" ? b.getAttribute("href") : "";
      if (!href) {
        const t = BUTTON_TARGETS2.find((x) => x.test.test(label2));
        href = t ? t.href : "";
      }
      if (!href) return;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = absUrl10(href);
      a.textContent = label2;
      p.append(a);
      content.push(p);
    });
    const label = heading ? cleanText9(heading) : "Overview";
    return [[label, content.length ? content : ""]];
  }
  function buttonTabs(element, document) {
    const cells = [];
    element.querySelectorAll(".tabs-list > li, .tabs-list--tab").forEach((tab, i, all) => {
      if (Array.prototype.indexOf.call(all, tab) !== i) return;
      const btn = tab.querySelector("button, a") || tab;
      const label = cleanText9(btn);
      if (!label) return;
      const panel = document.createElement("p");
      panel.textContent = (btn.getAttribute && btn.getAttribute("aria-label") || "").trim() || label;
      cells.push([label, panel]);
    });
    return cells;
  }
  function parse10(element, { document }) {
    const tabbed = element.matches(".tabbed-content") ? element : element.querySelector(".tabbed-content");
    if (tabbed && !element.querySelector(".fdp__specifications-container")) {
      const cells2 = buttonTabs(tabbed, document);
      if (cells2.length) {
        const heading = tabbed.querySelector(".tabbed-content-tabs > h1, .tabbed-content-tabs > h2, .tabbed-content-tabs > h3");
        if (heading && cleanText9(heading)) {
          const h = document.createElement(heading.tagName.toLowerCase());
          h.textContent = cleanText9(heading);
          element.before(h);
        }
        const block2 = WebImporter.Blocks.createBlock(document, { name: "tabs-specs (horizontal)", cells: cells2 });
        element.replaceWith(block2);
        return;
      }
    }
    const container = element.matches(".fdp__specifications-container") ? element : element.querySelector(".fdp__specifications-container");
    let cells = container ? specTabs(container, document) : [];
    let name = "tabs-specs";
    if (!cells.length) {
      cells = fallbackTab(element, document);
      name = "tabs-specs (horizontal)";
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/table-comparison.js
  var ORIGIN11 = "https://www.winnebago.com";
  function absUrl11(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN11).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText10(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function cellContent(src, document) {
    const imgs = Array.from(src.querySelectorAll("img"));
    if (!cleanText10(src) && imgs.length) {
      const isCheck = imgs.some((i) => /check|tick/i.test(`${i.getAttribute("alt") || ""} ${i.getAttribute("src") || ""}`));
      if (isCheck) return "\u2713";
      return imgs.map((i) => {
        const img = document.createElement("img");
        img.src = absUrl11(i.getAttribute("src"));
        img.alt = (i.getAttribute("alt") || "").trim();
        return img;
      });
    }
    const blocks = Array.from(src.querySelectorAll(":scope > p, :scope > ul, :scope > ol"));
    if (blocks.length > 1 || src.querySelector(":scope > ul, :scope > ol")) {
      return blocks.filter((b) => cleanText10(b)).map((b) => {
        const n = b.cloneNode(true);
        n.removeAttribute("class");
        n.removeAttribute("style");
        n.querySelectorAll("[style],[class]").forEach((x) => {
          x.removeAttribute("style");
          x.removeAttribute("class");
        });
        n.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl11(a.getAttribute("href"));
        });
        return n;
      });
    }
    const link = src.querySelector("a[href]");
    if (link && cleanText10(link) === cleanText10(src)) {
      const a = document.createElement("a");
      a.href = absUrl11(link.getAttribute("href"));
      a.textContent = cleanText10(link);
      return a;
    }
    return cleanText10(src);
  }
  function isEmpty(c) {
    return c === "" || Array.isArray(c) && c.length === 0;
  }
  function fromTable(table, document) {
    const rows = [];
    const headCells = Array.from(table.querySelectorAll("thead tr:first-child > th, thead tr:first-child > td"));
    if (headCells.length) rows.push(headCells.map((c) => cleanText10(c)));
    const bodyRows = Array.from(table.querySelectorAll("tbody > tr")).concat(headCells.length ? [] : Array.from(table.querySelectorAll(":scope > tr")));
    const parsed = bodyRows.map((tr) => {
      const cells = Array.from(tr.children).map((c) => cellContent(c, document));
      const hasValue = cells.slice(1).some((c) => !isEmpty(c));
      return { cells, hasValue, hidden: /\bu-hidden\b/.test(tr.className) };
    }).filter((r) => r.cells.some((c) => !isEmpty(c)));
    const anyValues = parsed.some((r) => r.hasValue);
    parsed.filter((r) => !anyValues || r.hasValue || !r.hidden).forEach((r) => rows.push(r.cells));
    return rows;
  }
  function parse11(element, { document }) {
    let rows = [];
    let variant = "";
    const table = element.matches("table") ? element : element.querySelector("table");
    if (table) {
      rows = fromTable(table, document);
    } else {
      const colRows = Array.from(element.querySelectorAll(".accordion-content-column-flex"));
      const groups = colRows.length ? colRows : [element];
      groups.forEach((g) => {
        const cols = Array.from(g.querySelectorAll(":scope > .column"));
        if (cols.length) rows.push(cols.map((c) => cellContent(c, document)));
      });
      if (element.matches(".accordion-label") || element.querySelector(".accordion-content--col-labels")) variant = "grey";
      else if (element.matches(".accordion-content") || element.closest(".accordion-content")) variant = "dark";
    }
    if (!rows.length) rows.push([""]);
    const width = Math.max(...rows.map((r) => r.length));
    const cells = rows.map((r) => {
      const out = r.slice();
      while (out.length < width) out.push("");
      return out;
    });
    const name = variant ? `table-comparison (${variant})` : "table-comparison";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-media.js
  var ORIGIN12 = "https://www.winnebago.com";
  function absUrl12(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN12).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText11(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function videoUrl(src) {
    const abs = absUrl12(src.startsWith("//") ? `https:${src}` : src);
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
            return new URL(href, ORIGIN12).searchParams.get("q");
          } catch (e) {
            return "";
          }
        })();
        if (q) return `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
      }
    }
    return "";
  }
  function parse12(element, { document }) {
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
      img.src = absUrl12(poster.getAttribute("src"));
      img.alt = (poster.getAttribute("alt") || "").trim();
      content.push(img);
    }
    element.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p")) return;
      if (el.closest("button")) return;
      const t = cleanText11(el);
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
      a.textContent = isRed ? cleanText11(playButton) || "Play Video" : url;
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

  // tools/importer/parsers/carousel-feature.js
  var ORIGIN13 = "https://www.winnebago.com";
  function absUrl13(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN13).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl8(src) {
    const url = absUrl13(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText12(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function findSlides(element) {
    const track = element.querySelector('[class*="news-slider-"]');
    if (track) {
      const children = Array.from(track.children).filter((el) => el.querySelector("img, h1, h2, h3, h4, h5, h6, p"));
      if (children.length) return children;
    }
    const selectors = [
      ".news-slide",
      ".swiper-slide:not(.swiper-slide-duplicate)",
      ".slick-slide:not(.slick-cloned)",
      'div.paragraph-container[class*="grid__col-"]'
    ];
    for (let i = 0; i < selectors.length; i += 1) {
      const found = Array.from(element.querySelectorAll(selectors[i])).filter((el) => el.querySelector("img, h1, h2, h3, h4, h5, h6, p"));
      if (found.length) return found;
    }
    return [];
  }
  function parse13(element, { document }) {
    const cells = [];
    findSlides(element).forEach((slide) => {
      const srcImg = slide.querySelector("img");
      let imageCell = "";
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = imageUrl8(srcImg.getAttribute("src"));
        img.alt = (srcImg.getAttribute("alt") || "").trim();
        imageCell = img;
      }
      const content = [];
      slide.querySelectorAll("h1, h2, h3, h4, h5, h6, p, ul, ol").forEach((el) => {
        if (el.parentElement && el.parentElement.closest("ul, ol, p")) return;
        if (!cleanText12(el)) return;
        if (/^H[1-6]$/.test(el.tagName)) {
          const h = document.createElement(el.tagName.toLowerCase());
          h.textContent = cleanText12(el);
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
          a.href = absUrl13(a.getAttribute("href"));
        });
        content.push(n);
      });
      slide.querySelectorAll("a[href]").forEach((a) => {
        if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText12(a)) return;
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = absUrl13(a.getAttribute("href"));
        link.textContent = cleanText12(a);
        p.append(link);
        content.push(p);
      });
      if (!imageCell && !content.length) return;
      cells.push([imageCell, content.length ? content : ""]);
    });
    if (!cells.length) cells.push(["", ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/photo-mosaic.js
  var ORIGIN14 = "https://www.winnebago.com";
  function absUrl14(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN14).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl9(src) {
    const url = absUrl14(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText13(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg3(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl9(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    const link = src.closest("a[href]");
    if (link && !/^#|^javascript:/i.test(link.getAttribute("href"))) {
      const a = document.createElement("a");
      a.href = absUrl14(link.getAttribute("href"));
      a.append(img);
      return a;
    }
    return img;
  }
  function caption(root, document) {
    const out = [];
    root.querySelectorAll("h1, h2, h3, h4, h5, h6, p, figcaption").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, figcaption")) return;
      const t = cleanText13(el);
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
          a.href = absUrl14(a.getAttribute("href"));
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
    return url.startsWith("//") ? `https:${url}` : absUrl14(url);
  }
  function galleryTiles(main, document) {
    const rows = [];
    main.querySelectorAll(".gallery-wrapper").forEach((wrapper) => {
      const btn = wrapper.querySelector("button.load--gallery, button");
      const label = cleanText13(btn) || btn && (btn.getAttribute("aria-label") || "").trim() || "";
      let first = true;
      wrapper.querySelectorAll(".gallery-photo").forEach((item) => {
        const inner = item.querySelector("img[src]");
        const raw = item.getAttribute("src") || item.getAttribute("data-src") || cssUrl(item.getAttribute("style")) || inner && inner.getAttribute("src") || "";
        if (!raw || /[?&]Image=(&|$)/i.test(raw)) return;
        const img = document.createElement("img");
        img.src = imageUrl9(raw);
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
  function parse14(element, { document }) {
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
        cells.push([src ? makeImg3(src, document) : "", cap.length ? cap : ""]);
      });
    } else {
      Array.from(element.querySelectorAll("img[src]")).forEach((src) => {
        cells.push([makeImg3(src, document), ""]);
      });
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "photo-mosaic", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/signup-form.js
  var ORIGIN15 = "https://www.winnebago.com";
  function absUrl15(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN15).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText14(el) {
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
        a.href = absUrl15(a.getAttribute("href"));
      });
    } else {
      n.textContent = cleanText14(el);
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
  function parse15(element, { document }) {
    const cells = [];
    const form = element.matches("form") ? element : element.querySelector("form");
    const root = form || element;
    let seenField = false;
    const walk = (node) => {
      Array.from(node.children).forEach((el) => {
        const tag = el.tagName;
        if (/^H[1-6]$/.test(tag) || tag === "P") {
          if (el.closest(".form__validation-error-title, .field-error")) return;
          if (cleanText14(el)) cells.push([richCopy(el, document)]);
          return;
        }
        if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
          const type = (el.getAttribute("type") || "").toLowerCase();
          if (type === "hidden" || type === "submit" || type === "button" || isHoneypot(el)) return;
          const id = el.getAttribute("id");
          const labelEl = id ? root.querySelector(`label[for="${id}"]`) : null;
          let label = cleanText14(labelEl) || (el.getAttribute("placeholder") || "").trim() || (el.getAttribute("title") || "").trim() || (el.getAttribute("name") || "").trim();
          label = label.replace(/\s*\*\s*$/, "");
          if (!label || /anti\s*spam/i.test(label)) return;
          const required = el.hasAttribute("required") && el.getAttribute("required") !== "false";
          const ftype = fieldType(el);
          const row = [`${label}${required ? "*" : ""}`, ftype];
          if (ftype === "select") {
            const opts = Array.from(el.querySelectorAll("option")).filter((o) => o.getAttribute("value")).map((o) => cleanText14(o)).filter(Boolean);
            row.push(opts.join(", "));
          }
          cells.push(row);
          seenField = true;
          return;
        }
        if (tag === "LABEL" || tag === "BUTTON" || el.matches(".field-error, .form__validation-error-title")) return;
        walk(el);
      });
    };
    walk(root);
    const submit = root.querySelector('button[type="submit"], input[type="submit"]');
    const submitText = submit ? cleanText14(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (submitText) cells.push(["Submit", submitText]);
    const errTitle = element.querySelector(".form__validation-error-title");
    if (errTitle && cleanText14(errTitle)) {
      const parts = Array.from(errTitle.querySelectorAll("h1, h2, h3, h4, p")).map(cleanText14).filter(Boolean);
      cells.push(["Error", parts.join(". ") || cleanText14(errTitle)]);
    }
    if (!seenField && !cells.length) cells.push([""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "signup-form", cells });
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

  // tools/importer/import-product-detail.js
  var PAGE_TEMPLATE = {
    "name": "product-detail",
    "urls": [
      "https://www.winnebago.com/brand-partners/adventure-wagon",
      "https://www.winnebago.com/brand-partners/kwik-trip",
      "https://www.winnebago.com/brand-partners/npf",
      "https://www.winnebago.com/gowhereyoufeel",
      "https://www.winnebago.com/models/camper-van",
      "https://www.winnebago.com/models/class-a",
      "https://www.winnebago.com/models/class-c",
      "https://www.winnebago.com/models/motorhomes/camper-van",
      "https://www.winnebago.com/models/motorhomes/class-a",
      "https://www.winnebago.com/models/motorhomes/class-c",
      "https://www.winnebago.com/models/product/2020-boldt",
      "https://www.winnebago.com/models/product/2020-era",
      "https://www.winnebago.com/models/product/2020-minnie",
      "https://www.winnebago.com/models/product/2020-revel",
      "https://www.winnebago.com/models/product/2020-travato",
      "https://www.winnebago.com/models/product/2021-boldt",
      "https://www.winnebago.com/models/product/2021-era",
      "https://www.winnebago.com/models/product/2021-revel",
      "https://www.winnebago.com/models/product/2021-solis",
      "https://www.winnebago.com/models/product/2021-travato",
      "https://www.winnebago.com/models/product/2023-hike-100",
      "https://www.winnebago.com/models/product/2023-micro-minnie-flx",
      "https://www.winnebago.com/models/product/2023-minnie",
      "https://www.winnebago.com/models/product/2023-voyage",
      "https://www.winnebago.com/models/product/2024-ekko",
      "https://www.winnebago.com/models/product/2025-adventurer",
      "https://www.winnebago.com/models/product/2026-revel-sport",
      "https://www.winnebago.com/models/product/2026-solis-pocket",
      "https://www.winnebago.com/models/product/ekko",
      "https://www.winnebago.com/models/product/ekko-sprinter",
      "https://www.winnebago.com/models/product/era",
      "https://www.winnebago.com/models/product/features?ProductID=PROD288",
      "https://www.winnebago.com/models/product/features?ProductID=PROD289",
      "https://www.winnebago.com/models/product/features?ProductID=PROD290",
      "https://www.winnebago.com/models/product/features?ProductID=PROD291",
      "https://www.winnebago.com/models/product/features?ProductID=PROD292",
      "https://www.winnebago.com/models/product/features?ProductID=PROD293",
      "https://www.winnebago.com/models/product/features?ProductID=PROD294",
      "https://www.winnebago.com/models/product/features?ProductID=PROD296",
      "https://www.winnebago.com/models/product/features?ProductID=PROD297",
      "https://www.winnebago.com/models/product/features?ProductID=PROD298",
      "https://www.winnebago.com/models/product/features?ProductID=PROD299",
      "https://www.winnebago.com/models/product/features?ProductID=PROD348",
      "https://www.winnebago.com/models/product/features?ProductID=PROD360",
      "https://www.winnebago.com/models/product/features?ProductID=PROD362",
      "https://www.winnebago.com/models/product/features?ProductID=PROD363",
      "https://www.winnebago.com/models/product/features?ProductID=PROD364",
      "https://www.winnebago.com/models/product/features?ProductID=PROD365",
      "https://www.winnebago.com/models/product/features?ProductID=PROD366",
      "https://www.winnebago.com/models/product/features?ProductID=PROD367",
      "https://www.winnebago.com/models/product/features?ProductID=PROD368",
      "https://www.winnebago.com/models/product/features?ProductID=PROD369",
      "https://www.winnebago.com/models/product/features?ProductID=PROD370",
      "https://www.winnebago.com/models/product/features?ProductID=PROD371",
      "https://www.winnebago.com/models/product/features?ProductID=PROD438",
      "https://www.winnebago.com/models/product/features?ProductID=PROD439",
      "https://www.winnebago.com/models/product/features?ProductID=PROD446",
      "https://www.winnebago.com/models/product/features?ProductID=PROD487",
      "https://www.winnebago.com/models/product/features?ProductID=PROD488",
      "https://www.winnebago.com/models/product/features?ProductID=PROD489",
      "https://www.winnebago.com/models/product/features?ProductID=PROD490",
      "https://www.winnebago.com/models/product/features?ProductID=PROD494",
      "https://www.winnebago.com/models/product/features?ProductID=PROD495",
      "https://www.winnebago.com/models/product/features?ProductID=PROD496",
      "https://www.winnebago.com/models/product/features?ProductID=PROD497",
      "https://www.winnebago.com/models/product/features?ProductID=PROD553",
      "https://www.winnebago.com/models/product/features?ProductID=PROD558",
      "https://www.winnebago.com/models/product/features?ProductID=PROD588",
      "https://www.winnebago.com/models/product/features?ProductID=PROD589",
      "https://www.winnebago.com/models/product/features?ProductID=PROD591",
      "https://www.winnebago.com/models/product/features?ProductID=PROD592",
      "https://www.winnebago.com/models/product/features?ProductID=PROD594",
      "https://www.winnebago.com/models/product/features?ProductID=PROD595",
      "https://www.winnebago.com/models/product/features?ProductID=PROD596",
      "https://www.winnebago.com/models/product/features?ProductID=PROD597",
      "https://www.winnebago.com/models/product/features?ProductID=PROD599",
      "https://www.winnebago.com/models/product/features?ProductID=PROD601",
      "https://www.winnebago.com/models/product/features?ProductID=PROD602",
      "https://www.winnebago.com/models/product/features?ProductID=PROD603",
      "https://www.winnebago.com/models/product/features?ProductID=PROD604",
      "https://www.winnebago.com/models/product/features?ProductID=PROD608",
      "https://www.winnebago.com/models/product/features?ProductID=PROD612",
      "https://www.winnebago.com/models/product/features?ProductID=PROD614",
      "https://www.winnebago.com/models/product/features?ProductID=PROD620",
      "https://www.winnebago.com/models/product/features?ProductID=PROD623",
      "https://www.winnebago.com/models/product/features?ProductID=PROD624",
      "https://www.winnebago.com/models/product/features?ProductID=PROD627",
      "https://www.winnebago.com/models/product/features?ProductID=PROD628",
      "https://www.winnebago.com/models/product/features?ProductID=PROD653",
      "https://www.winnebago.com/models/product/features?ProductID=PROD655",
      "https://www.winnebago.com/models/product/features?ProductID=PROD656",
      "https://www.winnebago.com/models/product/features?ProductID=PROD661",
      "https://www.winnebago.com/models/product/features?ProductID=PROD662",
      "https://www.winnebago.com/models/product/features?ProductID=PROD663",
      "https://www.winnebago.com/models/product/features?ProductID=PROD668",
      "https://www.winnebago.com/models/product/features?ProductID=PROD670",
      "https://www.winnebago.com/models/product/features?ProductID=PROD678",
      "https://www.winnebago.com/models/product/features?ProductID=PROD682",
      "https://www.winnebago.com/models/product/features?ProductID=PROD687",
      "https://www.winnebago.com/models/product/features?ProductID=PROD690",
      "https://www.winnebago.com/models/product/features?ProductID=PROD691",
      "https://www.winnebago.com/models/product/features?ProductID=PROD692",
      "https://www.winnebago.com/models/product/features?ProductID=PROD693",
      "https://www.winnebago.com/models/product/features?ProductID=PROD694",
      "https://www.winnebago.com/models/product/features?ProductID=PROD695",
      "https://www.winnebago.com/models/product/features?ProductID=PROD696",
      "https://www.winnebago.com/models/product/features?ProductID=PROD697",
      "https://www.winnebago.com/models/product/features?ProductID=PROD698",
      "https://www.winnebago.com/models/product/features?ProductID=PROD699",
      "https://www.winnebago.com/models/product/features?ProductID=PROD703",
      "https://www.winnebago.com/models/product/features?ProductID=PROD704",
      "https://www.winnebago.com/models/product/features?ProductID=PROD705",
      "https://www.winnebago.com/models/product/features?ProductID=PROD707",
      "https://www.winnebago.com/models/product/features?ProductID=PROD708",
      "https://www.winnebago.com/models/product/features?ProductID=PROD711",
      "https://www.winnebago.com/models/product/features?ProductID=PROD712",
      "https://www.winnebago.com/models/product/features?ProductID=PROD714",
      "https://www.winnebago.com/models/product/features?ProductID=PROD717",
      "https://www.winnebago.com/models/product/features?ProductID=PROD719",
      "https://www.winnebago.com/models/product/features?ProductID=PROD720",
      "https://www.winnebago.com/models/product/features?ProductID=PROD721",
      "https://www.winnebago.com/models/product/features?ProductID=PROD728",
      "https://www.winnebago.com/models/product/features?ProductID=PROD729",
      "https://www.winnebago.com/models/product/features?ProductID=PROD731",
      "https://www.winnebago.com/models/product/features?ProductID=PROD732",
      "https://www.winnebago.com/models/product/features?ProductID=PROD735",
      "https://www.winnebago.com/models/product/features?ProductID=PROD738",
      "https://www.winnebago.com/models/product/features?ProductID=PROD742",
      "https://www.winnebago.com/models/product/features?ProductID=PROD744",
      "https://www.winnebago.com/models/product/features?ProductID=PROD750",
      "https://www.winnebago.com/models/product/features?ProductID=PROD754",
      "https://www.winnebago.com/models/product/features?ProductID=PROD757",
      "https://www.winnebago.com/models/product/minnie-drop",
      "https://www.winnebago.com/models/product/minnie-plus-1",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire",
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/travato",
      "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar",
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista",
      "https://www.winnebago.com/models/product/motorhomes/class-a/forza",
      "https://www.winnebago.com/models/product/motorhomes/class-a/intent",
      "https://www.winnebago.com/models/product/motorhomes/class-a/journey",
      "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar",
      "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf",
      "https://www.winnebago.com/models/product/motorhomes/class-a/vista",
      "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view",
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r",
      "https://www.winnebago.com/models/product/motorhomes/class-c/arka",
      "https://www.winnebago.com/models/product/motorhomes/class-c/ekko",
      "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter",
      "https://www.winnebago.com/models/product/motorhomes/class-c/elora",
      "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie",
      "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf",
      "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser",
      "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser",
      "https://www.winnebago.com/models/product/motorhomes/class-c/outlook",
      "https://www.winnebago.com/models/product/motorhomes/class-c/porto",
      "https://www.winnebago.com/models/product/motorhomes/class-c/resa",
      "https://www.winnebago.com/models/product/motorhomes/class-c/spirit",
      "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf",
      "https://www.winnebago.com/models/product/motorhomes/class-c/vita",
      "https://www.winnebago.com/models/product/motorhomes/revel",
      "https://www.winnebago.com/models/product/motorhomes/solis",
      "https://www.winnebago.com/models/product/specifications?ProductID=1035",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD745",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD749",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD770",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD771",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD772",
      "https://www.winnebago.com/models/product/towables/2023-hike-100",
      "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx",
      "https://www.winnebago.com/models/product/towables/2023-voyage",
      "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike",
      "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie",
      "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access",
      "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100",
      "https://www.winnebago.com/models/product/towables/travel-trailer/m-series",
      "https://www.winnebago.com/models/product/towables/travel-trailer/minnie",
      "https://www.winnebago.com/models/product/towables/travel-trailer/voyage",
      "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie",
      "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx",
      "https://www.winnebago.com/models/towables/travel-trailer",
      "https://www.winnebago.com/models/travel-trailer",
      "https://www.winnebago.com/technology/winnebago-connect"
    ],
    "description": "Model detail page that opens with an article-style hero, then video/meta columns, body copy and product cards",
    "blocks": [
      {
        "name": "hero-article",
        "instances": [
          "#Block__PageContentRow > div:first-child:has(> section.paragraphContainerDesignLayout1)"
        ],
        "pageInstances": {
          "https://www.winnebago.com/brand-partners/adventure-wagon": [
            "#Block__PageContentRow > div:nth-child(1)"
          ],
          "https://www.winnebago.com/brand-partners/kwik-trip": [
            "#Block__PageContentRow > div:nth-child(1)"
          ],
          "https://www.winnebago.com/brand-partners/npf": [
            "#Block__PageContentRow > div:nth-child(1)"
          ]
        }
      },
      {
        "name": "section-nav",
        "instances": [
          "div.ClassPageOverview-link-container",
          '#Block__PageContentRow > div.paragraph-container:has(> div.grid__cell a[href*="/models/product/"][href*="ProductID"])'
        ],
        "pageInstances": {
          "https://www.winnebago.com/brand-partners/kwik-trip": [
            "#Block__PageContentRow > div:nth-child(2) > section > div.center-container.paragraph-container.dw-mod > div > div.paragraph-container.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-middle-horizontal.grid--justify-center.grid--align-self-center.dw-mod"
          ],
          "https://www.winnebago.com/brand-partners/npf": [
            "#Block__PageContentRow > div:nth-child(2) > section > div.center-container.paragraph-container.dw-mod > div > div.paragraph-container.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-middle-horizontal.grid--justify-center.grid--align-self-center.dw-mod"
          ],
          "https://www.winnebago.com/gowhereyoufeel": [
            "#Block__PageContentRow > div:nth-child(4)",
            "#Block__PageContentRow > div:nth-child(5)",
            "#Block__PageContentRow > div:nth-child(6)",
            "#Block__PageContentRow > div:nth-child(7)",
            "#Block__PageContentRow > div:nth-child(8)",
            "#Block__PageContentRow > div:nth-child(9)"
          ],
          "https://www.winnebago.com/models/camper-van": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/class-a": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/class-c": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/motorhomes/camper-van": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/motorhomes/class-a": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/motorhomes/class-c": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/product/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2020-era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2020-minnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2020-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2020-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2021-era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2021-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2021-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2021-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2024-ekko": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/2025-adventurer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/2026-revel-sport": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/2026-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/ekko": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/minnie-drop": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/minnie-plus-1": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
            "#Block__FloorplanOverview > div.fdp__floorplan-details-container"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(2)",
            "#Block__relatedProducts > section > div > div > div:nth-child(3)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/elora": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/resa": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/revel": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/solis": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx": [
            "#Block__PageContentRow > div:nth-child(2)"
          ],
          "https://www.winnebago.com/models/towables/travel-trailer": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/models/travel-trailer": [
            "#ClassPageOverview-details > div > div.product-detail-wrapper > div.ClassPageOverview-explore-others > div"
          ],
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div:nth-child(10)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.compare-options--header"
          ]
        }
      },
      {
        "name": "cards-product",
        "instances": [
          "div.class-page__model-lineup-cards",
          "section.ecom-cards",
          "#Block__PageContentRow > div.paragraph-container:has(.product-list__grid-item)"
        ],
        "pageInstances": {
          "https://www.winnebago.com/brand-partners/npf": [
            "#Block__PageContentRow > section"
          ],
          "https://www.winnebago.com/models/camper-van": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/class-a": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/class-c": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/motorhomes/camper-van": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/motorhomes/class-a": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/motorhomes/class-c": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/product/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-minnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2025-adventurer": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2026-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/minnie-drop": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/minnie-plus-1": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/towables/travel-trailer": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/models/travel-trailer": [
            "#Block__PageContentRow > div.class-page__model-lineup-wrapper.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.u-no-padding > div"
          ],
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > section"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/gowhereyoufeel": [
            "#Block__PageContentRow > div:nth-child(1)"
          ]
        }
      },
      {
        "name": "model-filters",
        "instances": [
          "#Block__ShoppingTools > section.shopping-tools-main-wrapper"
        ],
        "pageInstances": {
          "https://www.winnebago.com/gowhereyoufeel": [
            "#Block__ShoppingTools"
          ]
        }
      },
      {
        "name": "cards-callouts",
        "instances": [
          '#Block__PageContentRow > div.paragraph-container.paragraph-container--no-padding:has(> div.grid__cell a[href*="inventory"])'
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2020-era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2020-minnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2020-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2020-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2021-era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2021-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2021-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2021-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2024-ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2025-adventurer": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2026-revel-sport": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/2026-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/minnie-drop": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/minnie-plus-1": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/elora": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/resa": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/revel": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/solis": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-hike-100": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-voyage": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
            "#Block__PageContentRow > div:nth-child(4)"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx": [
            "#Block__PageContentRow > div:nth-child(4)"
          ]
        }
      },
      {
        "name": "cards-category",
        "instances": [
          "div.paragraph-container.paragraph-container--no-padding.paragraphDesignLayout2"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/2020-boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-minnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2020-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2021-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-hike-100": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-minnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2023-voyage": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2024-ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2025-adventurer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2026-revel-sport": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/2026-solis-pocket": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/ekko-sprinter": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/minnie-drop": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/minnie-plus-1": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/elora": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/resa": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/revel": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/motorhomes/solis": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-hike-100": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/2023-voyage": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(2)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(3)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(4)",
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed > section > div:nth-child(2) > div > div:nth-child(5)"
          ],
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div:nth-child(16)"
          ]
        }
      },
      {
        "name": "dealer-search",
        "instances": [
          "div.dealer-locator-widget__body"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/2020-boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2020-era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2020-minnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2020-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2020-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2021-boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2021-era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2021-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2021-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2021-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2023-hike-100": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2023-minnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2023-voyage": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2024-ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2025-adventurer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2026-revel-sport": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/2026-solis-pocket": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/ekko-sprinter": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/minnie-drop": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/minnie-plus-1": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/elora": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/resa": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/revel": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/motorhomes/solis": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/2023-hike-100": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/2023-voyage": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ],
          "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx": [
            "#Block__DealerLocatorWidget8770 > div.dealer-locator-widget.u-padding-bottom--2em.u-margin-bottom-2em > div.dealer-locator-widget__body.u-padding-top--lg"
          ]
        }
      },
      {
        "name": "tabs-specs",
        "instances": [
          "div.fdp__specifications-container"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
            "#Block__PageContentRow > div:nth-child(9) > div"
          ],
          "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
            "#Block__PageContentRow > div:nth-child(3)"
          ]
        }
      },
      {
        "name": "columns-media",
        "instances": [
          "div.fdp__adventure-cta"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
            "#Block__PageContentRow > div.fdp__adventure-cta.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.paragraph-container--full-width.u-color-light-gray--bg.dw-mod"
          ]
        }
      },
      {
        "name": "table-comparison",
        "instances": [
          "#WeightsMeasurements .accordeon-item > div.u-padding--lg",
          "div.accordion > div.accordion-label"
        ],
        "pageInstances": {
          "https://www.winnebago.com/models/product/specifications?ProductID=1035": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/models/product/specifications?ProductID=PROD745": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/models/product/specifications?ProductID=PROD749": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/models/product/specifications?ProductID=PROD770": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/models/product/specifications?ProductID=PROD771": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/models/product/specifications?ProductID=PROD772": [
            "#WeightsMeasurements > div > div.dw-mod.u-padding--lg"
          ],
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div.accordion-label",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(2) > div.accordion-content",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(3) > div:nth-child(2)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(3) > div:nth-child(3)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(3) > div:nth-child(4)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(3) > div:nth-child(5)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(4) > div:nth-child(2)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(4) > div:nth-child(3)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(4) > div:nth-child(4)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(4) > div:nth-child(5)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(4) > div:nth-child(6)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(5) > div:nth-child(2)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(5) > div:nth-child(3)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(5) > div:nth-child(4)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(6) > div:nth-child(2)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(6) > div:nth-child(3)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(6) > div:nth-child(4)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(7) > div:nth-child(2)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(7) > div:nth-child(3)",
            "#Block__PageContentRow > div.winnebago-connect--accordion > div > div > div > div > div.accordion > div:nth-child(7) > div:nth-child(4)"
          ]
        }
      },
      {
        "name": "embed-media",
        "instances": [
          "div.all-electric-video-container"
        ],
        "pageInstances": {
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed.all-electric-video-container"
          ]
        }
      },
      {
        "name": "carousel-feature",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div:nth-child(6) > section > div.center-container.paragraph-container.dw-mod",
            "#Block__PageContentRow > div:nth-child(7) > section > div.center-container.paragraph-container.dw-mod"
          ]
        }
      },
      {
        "name": "photo-mosaic",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div:nth-child(8) > section > div.center-container.paragraph-container.dw-mod"
          ]
        }
      },
      {
        "name": "signup-form",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/technology/winnebago-connect": [
            "#Block__PageContentRow > div:nth-child(17)"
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
          "#Block__Features",
          "#Block__Specifications",
          "#Block__ShoppingTools",
          "body > div.site.dw-mod"
        ],
        "style": null,
        "blocks": [
          "hero-article",
          "section-nav",
          "cards-product",
          "hero-banner",
          "model-filters",
          "cards-callouts",
          "cards-category",
          "dealer-search",
          "tabs-specs",
          "columns-media",
          "table-comparison",
          "embed-media",
          "carousel-feature",
          "photo-mosaic",
          "signup-form"
        ],
        "defaultContent": []
      },
      {
        "id": "features-heading",
        "name": "features-heading",
        "selector": [
          "#Block__Features > section.product-features > h2"
        ],
        "style": "light, centered, features-intro",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "features-graphic",
        "name": "features-graphic",
        "selector": [
          "#Block__Features > section.product-features > div.section-heading--decorative-graphic"
        ],
        "style": "light, centered",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "features-title",
        "name": "features-title",
        "selector": [
          "#Block__Features > section.product-features > div.grid__col-12 > div.u-product-title--side-lines"
        ],
        "style": "light, centered",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-1",
        "name": "feature-row-1",
        "selector": [
          '[id^="wrap_"]'
        ],
        "style": "light, feature-row",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-2",
        "name": "feature-row-2",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row, card-left",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-3",
        "name": "feature-row-3",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-4",
        "name": "feature-row-4",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row, card-left",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-5",
        "name": "feature-row-5",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-6",
        "name": "feature-row-6",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row, card-left",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-7",
        "name": "feature-row-7",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "feature-row-8",
        "name": "feature-row-8",
        "selector": [
          '[id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"] ~ [id^="wrap_"]'
        ],
        "style": "light, feature-row, card-left",
        "blocks": [],
        "defaultContent": []
      },
      {
        "id": "specifications",
        "name": "specifications",
        "selector": [
          "#Block__Specifications > section.product-specs"
        ],
        "style": null,
        "blocks": [
          "table-comparison"
        ],
        "defaultContent": []
      },
      {
        "id": "footnotes",
        "name": "footnotes",
        "selector": [
          "#footnotesContainer"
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
      }
    ],
    "pageCleanup": {
      "https://www.winnebago.com/brand-partners/adventure-wagon": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/brand-partners/kwik-trip": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/brand-partners/npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/gowhereyoufeel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/camper-van": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/class-a": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/class-c": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/motorhomes/camper-van": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/motorhomes/class-a": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/motorhomes/class-c": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2020-boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2020-era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2020-minnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2020-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2020-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2021-boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2021-era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2021-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2021-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2021-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2023-hike-100": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2023-micro-minnie-flx": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2023-minnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2023-voyage": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2024-ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2025-adventurer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2026-revel-sport": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/2026-solis-pocket": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/ekko-sprinter": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/minnie-drop": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/minnie-plus-1": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2021-inspire": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2022-inspire": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2023-roam": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#EasyPriceLearnMoreModalTrigger",
        "#shopping-tools__custom-anchor-target > div:nth-child(3)",
        "#shopping-tools__custom-anchor-target > input:nth-child(3)",
        "#shopping-tools__custom-anchor-target > div:nth-child(3)",
        "#EasyPriceLegalDisclaimerModalTrigger",
        "#shopping-tools__custom-anchor-target > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/2024-roam": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/adventurer-ae-2019": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/inspire": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/accessibility-enhanced/roam": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2020-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2021-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-era": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-solis-pocket": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2022-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-solis-pocket": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2023-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-solis-pocket": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2024-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-revel-sport": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-solis-pocket": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2025-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/2026-travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/boldt": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/travato": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/camper-van/travato/2026-59k": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "div.u-margin-auto.u-flex > input:nth-child(5)",
        "div.u-margin-auto.u-flex > div:nth-child(5)",
        "#FootnotesModalTrigger",
        "div.fdp__specifications-container > div:nth-child(3)",
        "#BrochureModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(14)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__PageContentRow > div:nth-child(15)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-adventurer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-sunstar": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2022-vista": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2023-adventurer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2023-forza": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-adventurer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-sunstar": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/2024-vista": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/forza": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/intent": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/journey": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/sunstar-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/vista": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-a/vista-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-outlook": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-porto": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2020-vita": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-porto": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2021-vita": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2022-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2023-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-porto": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2024-vita": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-ekko-sprinter": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24r": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-navion-24t": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24r": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2025-view-24t": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-navion-24t": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-sunflyer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/2026-view-24r": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/arka": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/ekko": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/ekko-sprinter": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/elora": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/minnie-winnie-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/old-2026-suncruiser": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/old-2027-suncruiser": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/outlook": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/porto": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/resa": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/spirit": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/spirit-npf": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/class-c/vita": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/revel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/motorhomes/solis": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=1035": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD745": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD749": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD770": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD771": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD772": [
        "#FootnotesModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/2023-hike-100": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/2023-micro-minnie-flx": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/2023-voyage": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/2022-hike": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/2023-micro-minnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/2025-access": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/hike-100": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/m-series": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/minnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/towables/travel-trailer/voyage": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/floorplans/2023-minnie": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/product/upcoming/travel-trailer/2023-hike-100-flx": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(2)",
        "#BrochureModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(4)",
        "#RequestAQuoteModalModalTrigger",
        "#Block__Description > div:nth-child(1) > div:nth-child(5)",
        "#AllGoogleReviewsModalModalTrigger",
        "#Block__DealerLocatorWidget8770 > div:nth-child(4)",
        "#FlyingWModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/towables/travel-trailer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/models/travel-trailer": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#MsrpLegalDisclaimerModalTrigger",
        "div.legal-disclaimer-container > div:nth-child(1)",
        "#ShoppingConciergeModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/technology/winnebago-connect": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "div.accordion > div:nth-child(5) > div:nth-child(2) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(2) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(2) > div:nth-child(1) > div:nth-child(4) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(3) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(3) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(3) > div:nth-child(1) > div:nth-child(4) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(4) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
        "div.accordion > div:nth-child(5) > div:nth-child(4) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
        "a.nearfarmodal--btn",
        "#NearDescModalTrigger",
        "#Block__PageContentRow > div:nth-child(13)",
        "#FarDescModalTrigger",
        "#Block__PageContentRow > div:nth-child(13)",
        "#\\31 040_ConfirmationModalModalTrigger",
        "div.modal-container"
      ]
    }
  };
  var parsers = {
    "hero-article": parse,
    "section-nav": parse3,
    "cards-product": parse4,
    "hero-banner": parse5,
    "model-filters": parse6,
    "cards-callouts": parse7,
    "cards-category": parse8,
    "dealer-search": parse9,
    "tabs-specs": parse10,
    "columns-media": parse2,
    "table-comparison": parse11,
    "embed-media": parse12,
    "carousel-feature": parse13,
    "photo-mosaic": parse14,
    "signup-form": parse15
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
    return WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
  }
  var import_product_detail_default = {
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
  return __toCommonJS(import_product_detail_exports);
})();
