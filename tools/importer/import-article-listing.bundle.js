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

  // tools/importer/import-article-listing.js
  var import_article_listing_exports = {};
  __export(import_article_listing_exports, {
    default: () => import_article_listing_default
  });

  // tools/importer/parsers/article-filter.js
  var ORIGIN = "https://www.winnebago.com";
  var INCLUDE_YEAR = false;
  var CATEGORY_BASE = "/lifestyle/winnebagolife";
  var KNOWN_CATEGORIES = ["life", "travel", "gear", "showroom", "education", "community"];
  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function categoryHref(label) {
    const slug = label.toLowerCase();
    if (slug === "all") return `${ORIGIN}${CATEGORY_BASE}`;
    if (KNOWN_CATEGORIES.includes(slug)) return `${ORIGIN}${CATEGORY_BASE}/${slug}`;
    return "";
  }
  function buildList(document, options) {
    const ul = document.createElement("ul");
    options.forEach(({ label, href, current }) => {
      const li = document.createElement("li");
      let node;
      if (href) {
        node = document.createElement("a");
        node.href = href;
        node.textContent = label;
      } else {
        node = document.createTextNode(label);
      }
      if (current) {
        const strong = document.createElement("strong");
        strong.append(node);
        li.append(strong);
      } else {
        li.append(node);
      }
      ul.append(li);
    });
    return ul;
  }
  function currentCategory(element) {
    const sel = element.querySelector("#optionSelected_Description");
    const m = cleanText(sel).match(/^(.*?)\s+Option Selected$/i);
    if (m) return m[1];
    const header = element.querySelector('label.dropdown__header[for="CategorySelector"]');
    const text = cleanText(header);
    return text && text.toLowerCase() !== "category" ? text : "";
  }
  function parse(element, { document }) {
    const cells = [];
    const categoryInput = element.querySelector("#CategorySelector");
    const categoryDropdown = categoryInput ? categoryInput.parentElement.querySelector(".dropdown") : null;
    const categoryItems = categoryDropdown ? Array.from(categoryDropdown.querySelectorAll(".dropdown__content .dropdown__item")) : [];
    if (categoryItems.length) {
      const current = (currentCategory(element) || "All").toLowerCase();
      const seen = /* @__PURE__ */ new Set();
      const options = [];
      categoryItems.forEach((item) => {
        const label = cleanText(item);
        if (!label || seen.has(label)) return;
        seen.add(label);
        options.push({ label, href: categoryHref(label), current: label.toLowerCase() === current });
      });
      cells.push(["Category", buildList(document, options), "category"]);
    }
    const yearSelect = INCLUDE_YEAR ? element.querySelector("#YearSelector") : null;
    if (yearSelect) {
      const years = Array.from(yearSelect.querySelectorAll("option")).map((o) => (o.getAttribute("value") || cleanText(o)).trim()).filter((v) => /^\d{4}$/.test(v));
      if (years.length) {
        cells.push(["Year", buildList(document, years.map((label) => ({ label, href: "" }))), "year"]);
      }
    }
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "article-filter", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  var ORIGIN2 = "https://www.winnebago.com";
  function absUrl(href) {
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
  function videoCards(element, document) {
    const cells = [];
    element.querySelectorAll(".video-library__video").forEach((video) => {
      const titleEl = video.querySelector(".video__title, h1, h2, h3, h4");
      const title = cleanText2(titleEl);
      const linkEl = video.querySelector("a.video__play-button[href], a[href]");
      const href = linkEl ? absUrl(linkEl.getAttribute("href")) : "";
      if (!title && !href) return;
      const body = [];
      const h = document.createElement(titleEl && /^H[1-6]$/.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h3");
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = title || href;
        h.append(a);
      } else {
        h.textContent = title;
      }
      body.push(h);
      [".video__date", ".video__views"].forEach((sel) => {
        const t = cleanText2(video.querySelector(sel));
        if (!t) return;
        const p = document.createElement("p");
        p.textContent = t;
        body.push(p);
      });
      const sub = video.querySelector(".video__subtitle");
      if (sub) {
        sub.textContent.split(/\n+/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).forEach((line) => {
          const p = document.createElement("p");
          p.textContent = line;
          body.push(p);
        });
      }
      const srcImg = video.querySelector(".video__image-container img[src], img[src]");
      let imageCell = "";
      if (srcImg) {
        const img = document.createElement("img");
        img.src = absUrl(srcImg.getAttribute("src"));
        img.alt = (srcImg.getAttribute("alt") || title).trim();
        imageCell = img;
      }
      cells.push([imageCell, body]);
    });
    return cells;
  }
  function parse2(element, { document }) {
    if (element.matches(".video-library__list, .video-library__list-container") || element.querySelector(".video-library__video")) {
      const videoCells = videoCards(element, document);
      if (videoCells.length) {
        const block2 = WebImporter.Blocks.createBlock(document, { name: "cards-article (image-dark)", cells: videoCells });
        element.replaceWith(block2);
        return;
      }
    }
    let items = Array.from(element.querySelectorAll('[id^="Block__ArticleListItem"]')).filter((el) => /^Block__ArticleListItem\d+$/.test(el.id));
    if (!items.length) {
      items = Array.from(element.querySelectorAll(".article-list__item-header")).map((h) => h.closest('[class*="grid__col-"]')).filter((el, i, arr) => el && arr.indexOf(el) === i);
    }
    if (!items.length) return;
    const hasImages = items.some((item) => item.querySelector("img[src]"));
    const stickers = Array.from(element.querySelectorAll(".stickers-container__tag"));
    const dark = stickers.length > 0 && stickers.every((s) => /background-color:\s*#333\b/i.test(s.getAttribute("style") || ""));
    let name = "cards-article";
    if (!hasImages) name = "cards-article (no-image)";
    else if (dark) name = "cards-article (dark)";
    const cells = [];
    items.forEach((item) => {
      const titleEl = item.querySelector(".article-list__item-header, h1, h2, h3, h4");
      const title = cleanText2(titleEl);
      const linkEl = titleEl && titleEl.closest("a[href]") || item.querySelector("a[href]");
      const href = linkEl ? absUrl(linkEl.getAttribute("href")) : "";
      if (!title && !href) return;
      const body = [];
      const date = cleanText2(item.querySelector(".stickers-container__tag"));
      if (date) {
        const p = document.createElement("p");
        p.textContent = date;
        body.push(p);
      }
      const h = document.createElement(titleEl && /^H[1-6]$/.test(titleEl.tagName) ? titleEl.tagName.toLowerCase() : "h2");
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.textContent = title || href;
        h.append(a);
      } else {
        h.textContent = title;
      }
      body.push(h);
      item.querySelectorAll(".card p").forEach((para) => {
        const text = cleanText2(para);
        if (!text) return;
        const p = document.createElement("p");
        p.textContent = text;
        body.push(p);
      });
      const readMore = Array.from(item.querySelectorAll("button, a")).find((b) => /read more/i.test(cleanText2(b) || b.getAttribute("aria-label") || ""));
      if (href) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = readMore ? cleanText2(readMore) || "Read More" : "Read More";
        p.append(a);
        body.push(p);
      }
      if (!hasImages) {
        cells.push([body]);
        return;
      }
      const srcImg = item.querySelector("img[src]");
      let imageCell = "";
      if (srcImg) {
        const img = document.createElement("img");
        img.src = absUrl(srcImg.getAttribute("src"));
        img.alt = (srcImg.getAttribute("alt") || title).trim();
        imageCell = img;
      }
      cells.push([imageCell, body]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/pagination.js
  var ORIGIN3 = "https://www.winnebago.com";
  function absUrl2(href) {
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
  function compactPager(element, document) {
    const box = element.matches(".video-pagination-container") ? element : element.querySelector(".video-pagination-container") || element;
    const clone = box.cloneNode(true);
    clone.querySelectorAll("button, .u-sr-only, script").forEach((n) => n.remove());
    const m = cleanText3(clone).match(/page\s+(\d+)\s+of\s+(\d+)/i);
    if (!m) return null;
    const cur = parseInt(m[1], 10);
    const total = parseInt(m[2], 10);
    const link = (label, page) => {
      const a = document.createElement("a");
      a.href = `?Page=${page}`;
      a.textContent = label;
      return a;
    };
    const cells = [];
    if (box.querySelector('[id$="__prev"], button[class*="prev"]')) cells.push([link("Previous", Math.max(1, cur - 1))]);
    cells.push([`Page ${cur} of ${total}`]);
    if (box.querySelector('[id$="__next"], button[class*="next"]')) cells.push([link("Next", Math.min(total, cur + 1))]);
    return cells;
  }
  function parse3(element, { document }) {
    if (element.matches(".video-library__pagination, .video-pagination-container") || element.querySelector(".video-pagination-container")) {
      const altCells = compactPager(element, document);
      if (altCells) {
        const block2 = WebImporter.Blocks.createBlock(document, { name: "pagination (alt)", cells: altCells });
        element.replaceWith(block2);
        return;
      }
    }
    const cells = [];
    if (!element.querySelector("li, a[href]")) {
      element.querySelectorAll("label.tabs__label, .tabs__list > label").forEach((l) => {
        if (cleanText3(l)) cells.push([cleanText3(l)]);
      });
    }
    let items = Array.from(element.querySelectorAll("li"));
    if (!items.length) items = Array.from(element.querySelectorAll("a[href], .pager__num--current"));
    items.forEach((item) => {
      const current = item.matches(".pager__num--current") ? item : item.querySelector(".pager__num--current");
      if (current) {
        const clone = current.cloneNode(true);
        clone.querySelectorAll(".u-sr-only, .u-visually-hidden").forEach((s) => s.remove());
        const label2 = cleanText3(clone);
        if (!label2) return;
        const strong = document.createElement("strong");
        strong.textContent = label2;
        cells.push([strong]);
        return;
      }
      const a = item.matches("a[href]") ? item : item.querySelector("a[href]");
      if (!a) return;
      const rawHref = (a.getAttribute("href") || "").trim();
      const aria = a.getAttribute("aria-label") || "";
      const disabled = !rawHref || rawHref === "#" || /^javascript:/i.test(rawHref) || a.getAttribute("aria-disabled") === "true" || item.classList.contains("disabled");
      if (disabled) {
        const pageLinks = Array.from(element.querySelectorAll("a[href]")).filter((x) => /page=\d+/i.test(x.getAttribute("href") || "") && /^\d+$/.test(cleanText3(x)));
        if (!pageLinks.length) return;
        const isPrev = /previous/i.test(aria);
        const ref = new URL(absUrl2(pageLinks[0].getAttribute("href")));
        const target = isPrev ? "1" : cleanText3(pageLinks[pageLinks.length - 1]);
        ref.searchParams.set("Page", target);
        const link2 = document.createElement("a");
        link2.href = ref.href;
        link2.textContent = isPrev ? "Previous" : "Next";
        cells.push([link2]);
        return;
      }
      let label = cleanText3(a);
      if (/previous/i.test(aria)) label = "Previous";
      else if (/next/i.test(aria)) label = "Next";
      else if (!label) label = aria.replace(/^Go to page\s*/i, "").trim();
      if (!label) return;
      const link = document.createElement("a");
      link.href = absUrl2(rawHref);
      link.textContent = label;
      cells.push([link]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "pagination", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-banner.js
  var ORIGIN4 = "https://www.winnebago.com";
  var VIDEO_RE = /\.mp4(\?|$)|youtube\.com|youtu\.be|vimeo\.com/i;
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN4).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl(src) {
    const url = absUrl3(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText4(el) {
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
        const abs = absUrl3(u);
        const m = abs.match(/youtube(?:-nocookie)?\.com\/embed\/([^?/]+)/);
        return m ? `https://www.youtube.com/watch?v=${m[1]}` : abs;
      }
    }
    const holder = element.querySelector("[data-video]");
    const id = holder && (holder.getAttribute("data-video") || "").trim();
    if (id) return /^https?:/.test(id) ? absUrl3(id) : `https://www.youtube.com/watch?v=${id}`;
    return "";
  }
  function parse4(element, { document }) {
    const cells = [];
    const media = [];
    const bg = pickBackground(element);
    if (bg) {
      const img = document.createElement("img");
      img.src = imageUrl(bg.getAttribute("src"));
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
        a.href = absUrl3(a.getAttribute("href"));
      });
      content.push(n);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText4(a)) return;
      if (VIDEO_RE.test(a.getAttribute("href"))) return;
      const p = document.createElement("p");
      const link = document.createElement("a");
      link.href = absUrl3(a.getAttribute("href"));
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

  // tools/importer/parsers/columns-media.js
  var ORIGIN5 = "https://www.winnebago.com";
  var BUTTON_TARGETS = [
    { test: /brochure/i, href: "/brochure-request" },
    { test: /quote/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /dealer/i, href: "/shopping-tools/locate-a-dealer" },
    { test: /inventory/i, href: "/inventory" }
  ];
  var VIDEO_RE2 = /youtube\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;
  function absUrl4(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN5).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl2(src) {
    const url = absUrl4(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText5(el) {
    return (el && el.textContent ? el.textContent : "").replace(/\s+/g, " ").trim();
  }
  function makeImg(src, document) {
    const img = document.createElement("img");
    img.src = imageUrl2(src.getAttribute("src"));
    img.alt = (src.getAttribute("alt") || "").trim();
    return img;
  }
  function parse5(element, { document }) {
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
    const video = Array.from(element.querySelectorAll("a[href], iframe[src], video source[src], video[src]")).map((n) => n.getAttribute("href") || n.getAttribute("src")).find((u) => u && VIDEO_RE2.test(u));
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
      if (!cleanText5(el)) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const h = document.createElement(el.tagName.toLowerCase());
        h.textContent = cleanText5(el);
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
      const label = cleanText5(n);
      if (!label) return;
      let href = n.tagName === "A" ? n.getAttribute("href") : "";
      if (href && VIDEO_RE2.test(href)) return;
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
  var ORIGIN6 = "https://www.winnebago.com";
  function absUrl5(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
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
  function parse6(element, ctx) {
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
      parse5(element, ctx);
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

  // tools/importer/parsers/cards-product.js
  var ORIGIN7 = "https://www.winnebago.com";
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN7).href;
    } catch (e) {
      return href;
    }
  }
  function imageUrl3(src) {
    const url = absUrl6(src);
    return /\.svg$/i.test(url) ? `${url}?format=svg` : url;
  }
  function cleanText6(el) {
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
    const text = label || cleanText6(a);
    if (!a || !text) return null;
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = absUrl6(a.getAttribute("href"));
    link.textContent = text;
    p.append(link);
    return p;
  }
  function richParagraphs(root, document, exclude) {
    const out = [];
    if (!root) return out;
    Array.from(root.querySelectorAll("p")).forEach((p) => {
      if (exclude && exclude(p)) return;
      if (!cleanText6(p)) return;
      const np = document.createElement("p");
      np.innerHTML = p.innerHTML;
      np.querySelectorAll("[style],[class]").forEach((n) => {
        n.removeAttribute("style");
        n.removeAttribute("class");
      });
      np.querySelectorAll("a[href]").forEach((a) => {
        a.href = absUrl6(a.getAttribute("href"));
      });
      out.push(np);
    });
    return out;
  }
  function lineupCard(card, document) {
    const body = [];
    const eyebrow = cleanText6(card.querySelector(".class-page__model-lineup-card-class-name"));
    if (eyebrow) body.push(makeP(eyebrow, document));
    const name = cleanText6(card.querySelector(".class-page__model-lineup-card-model-name"));
    if (name) {
      const h = document.createElement("h3");
      h.textContent = name;
      body.push(h);
    }
    const feats = Array.from(card.querySelectorAll(".class-page__model-lineup-card-features li")).map(cleanText6).filter(Boolean);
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
    const price = cleanText6(card.querySelector(".class-page__model-lineup-card-price"));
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
    const eyebrowEl = Array.from(content.children).find((el) => el !== heading && el.tagName === "DIV" && cleanText6(el) && heading && el.compareDocumentPosition(heading) & 4);
    if (eyebrowEl) body.push(makeP(cleanText6(eyebrowEl), document));
    if (heading && cleanText6(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText6(heading);
      body.push(h);
    }
    body.push(...richParagraphs(content, document));
    Array.from(content.querySelectorAll("ul, ol")).forEach((l) => {
      if (cleanText6(l)) body.push(l.cloneNode(true));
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
    if (heading && cleanText6(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText6(heading);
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
    if (heading && cleanText6(heading)) {
      const h = document.createElement("h3");
      const hl = heading.querySelector("a[href]");
      if (hl) {
        titleHref = hl.getAttribute("href");
        const a = document.createElement("a");
        a.href = absUrl6(titleHref);
        a.textContent = cleanText6(heading);
        h.append(a);
      } else {
        h.textContent = cleanText6(heading);
      }
      body.push(h);
    }
    Array.from(card.querySelectorAll(".price p, .price")).forEach((el) => {
      if (el.matches(".price") && el.querySelector("p")) return;
      const t = cleanText6(el);
      if (t) body.push(makeP(t, document));
    });
    Array.from(card.querySelectorAll(".product-list__grid-item__extra--info a[href], .models-info-wrapper a[href]")).filter((a, i, arr) => arr.indexOf(a) === i).forEach((a) => {
      const label = cleanText6(a) || (a.getAttribute("title") || "").trim();
      const p = makeLinkP(a, document, label);
      if (p) body.push(p);
    });
    return [makeImg2(card.querySelector(".product-list__grid-item__image img, img"), document), body];
  }
  function floorplanCard(card, document) {
    const body = [];
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && cleanText6(heading)) {
      const h = document.createElement("h3");
      h.textContent = cleanText6(heading);
      body.push(h);
    }
    const callout = cleanText6(card.querySelector(".floorplan-tab-callout"));
    if (callout) body.push(makeP(callout, document));
    const price = cleanText6(card.querySelector(".starting-price"));
    if (price) body.push(makeP(price, document));
    const stats = Array.from(card.querySelectorAll(".floorplan-data--cell")).map((cell) => {
      const label = cleanText6(cell.querySelector("strong, b"));
      const value = cleanText6(cell).replace(label, "").trim();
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
      a.href = absUrl6(imgLink.getAttribute("href"));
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
  function parse7(element, { document }) {
    const cells = [];
    const intro = [];
    let isAlt = false;
    let isLight = false;
    let isRed = false;
    const floorplans = element.querySelector(".paragraph-card, .class-page__model-lineup-card, .product-list__grid-item") ? [] : floorplanCards(element);
    const lineup = element.matches(".class-page__model-lineup-cards") ? Array.from(element.querySelectorAll(":scope > .class-page__model-lineup-card")) : Array.from(element.querySelectorAll(".class-page__model-lineup-card"));
    if (floorplans.length) {
      isRed = floorplans.some((c) => cleanText6(c.querySelector(".floorplan-tab-callout")));
      floorplans.forEach((card) => cells.push(floorplanCard(card, document)));
    } else if (lineup.length) {
      isAlt = true;
      lineup.forEach((card) => cells.push(lineupCard(card, document)));
    } else if (element.querySelector(".product-list__grid-item")) {
      Array.from(element.querySelectorAll(".product-list__grid-item")).forEach((card) => cells.push(relatedCard(card, document)));
      const h = Array.from(element.querySelectorAll("h1, h2")).find((el) => !el.closest(".product-list__grid-item"));
      if (h && cleanText6(h)) {
        const nh = document.createElement("h2");
        nh.textContent = cleanText6(h);
        intro.push(nh);
      }
    } else {
      const tiles = Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => c.querySelector("img") || c.querySelector(".paragraph-container__button a"));
      const promoTiles = tiles.filter(isPromoTile);
      isLight = promoTiles.length > 0 && !!element.querySelector('.paragraph-card__content [class*="color-red"]');
      tiles.forEach((card) => cells.push(isLight && promoTiles.includes(card) ? promoCard(card, document) : ecomCard(card, document)));
      Array.from(element.querySelectorAll(".paragraph-card")).filter((c) => !tiles.includes(c)).forEach((c) => {
        c.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
          const t = cleanText6(el);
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

  // tools/importer/parsers/web-form.js
  var ORIGIN8 = "https://www.winnebago.com";
  var SYSTEM_INPUTS = /^(FormPID|FormID|FormName|cmd|referer|_sys_.*|FormCH\d+_.*)$/i;
  function absUrl7(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN8).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText7(el) {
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
        a.href = absUrl7(a.getAttribute("href"));
      });
    } else {
      n.textContent = cleanText7(el);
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
  function parse8(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    if (!form) return;
    const cells = [];
    const hidden = [];
    const walk = (node) => {
      Array.from(node.children).forEach((el) => {
        if (el.matches(".form__validation-error-title, .field-error")) return;
        const tag = el.tagName;
        if (/^H[1-6]$/.test(tag) || tag === "P") {
          if (cleanText7(el)) cells.push([richCopy(el, document)]);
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
          let label = cleanText7(labelEl) || (el.getAttribute("placeholder") || "").trim() || (el.getAttribute("title") || "").trim() || name.trim();
          label = label.replace(/\s*\*\s*$/, "");
          if (!label || /anti\s*spam/i.test(label)) return;
          const required = el.hasAttribute("required") && el.getAttribute("required") !== "false";
          const ftype = fieldType(el);
          const row = [`${label}${required ? "*" : ""}`, ftype];
          if (ftype === "select") {
            const opts = Array.from(el.querySelectorAll("option")).filter((o) => o.getAttribute("value")).map((o) => cleanText7(o)).filter(Boolean);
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
    const submitText = submit ? cleanText7(submit) || (submit.getAttribute("value") || "").trim() : "";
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

  // tools/importer/import-article-listing.js
  var PAGE_TEMPLATE = {
    "name": "article-listing",
    "urls": [
      "https://www.winnebago.com/lifestyle/winnebagolife",
      "https://www.winnebago.com/lifestyle/winnebagolife/community",
      "https://www.winnebago.com/lifestyle/winnebagolife/education",
      "https://www.winnebago.com/lifestyle/winnebagolife/gear",
      "https://www.winnebago.com/lifestyle/winnebagolife/life",
      "https://www.winnebago.com/lifestyle/winnebagolife/showroom",
      "https://www.winnebago.com/lifestyle/winnebagolife/travel",
      "https://www.winnebago.com/news",
      "https://www.winnebago.com/owners/golife-community",
      "https://www.winnebago.com/owners/owner-events/winnebago-events",
      "https://www.winnebago.com/winnebago-backcountry-series"
    ],
    "description": "Article index with a watermark title, category filter, article card grid and pagination",
    "blocks": [
      {
        "name": "article-filter",
        "instances": [
          "#Block__ArticleListFilters"
        ],
        "pageInstances": {
          "https://www.winnebago.com/lifestyle/winnebagolife": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/community": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/education": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/gear": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/life": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/showroom": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/travel": [
            "#Block__ArticleListFilters"
          ],
          "https://www.winnebago.com/owners/owner-events/winnebago-events": [
            "#Block__ArticleListFilters"
          ]
        }
      },
      {
        "name": "cards-article",
        "instances": [
          "#Block__ArticleListBody"
        ],
        "pageInstances": {
          "https://www.winnebago.com/lifestyle/winnebagolife": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/community": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/education": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/gear": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/life": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/showroom": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/travel": [
            "#Block__ArticleListBody"
          ],
          "https://www.winnebago.com/news": [
            "#Block__ArticleListBody"
          ]
        }
      },
      {
        "name": "pagination",
        "instances": [
          "#Block__ArticleListPagination"
        ],
        "pageInstances": {
          "https://www.winnebago.com/lifestyle/winnebagolife": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/community": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/education": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/gear": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/life": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/showroom": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/lifestyle/winnebagolife/travel": [
            "#Block__ArticleListPagination"
          ],
          "https://www.winnebago.com/news": [
            "#Block__ArticleListPagination"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/golife-community": [
            "#Block__PageContentRow > div:nth-child(1)"
          ],
          "https://www.winnebago.com/winnebago-backcountry-series": [
            "#Block__PageContentRow > div:nth-child(1)"
          ]
        }
      },
      {
        "name": "section-nav",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/golife-community": [
            "#Block__PageContentRow > div:nth-child(3)",
            "#Block__PageContentRow > div:nth-child(4)",
            "#Block__PageContentRow > div:nth-child(5)"
          ],
          "https://www.winnebago.com/winnebago-backcountry-series": [
            "#Block__PageContentRow > div:nth-child(6)"
          ]
        }
      },
      {
        "name": "cards-product",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/winnebago-backcountry-series": [
            "#Block__PageContentRow > section.backcountry-ecomcards--v1.multiple-paragraphs-container.paragraph-container--full-width.u-transparent.u-transparent--bg.multiple-paragraphs-container--spacing-md.dw-mod.ecom-cards",
            "#Block__PageContentRow > section.backcountry-ecomcards--v2.multiple-paragraphs-container.paragraph-container--full-width.u-transparent.u-transparent--bg.multiple-paragraphs-container--spacing-md.dw-mod.ecom-cards"
          ]
        }
      },
      {
        "name": "web-form",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/winnebago-backcountry-series": [
            "#ElectricPageStayUpToDate > div.paragraph-container.grid__col-lg-12.grid__col-md-12.grid__col-sm-12.grid__col-xs-12.dw-mod"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "listing-header",
        "name": "listing-header",
        "selector": [
          "#Block__ArticleListPageHeader"
        ],
        "style": "light",
        "blocks": [
          "article-filter"
        ],
        "defaultContent": [
          "#Block__ArticleListTitle"
        ]
      },
      {
        "id": "listing-main",
        "name": "listing-main",
        "selector": [
          "#Block__ArticleListMain"
        ],
        "style": "light",
        "blocks": [
          "cards-article",
          "pagination"
        ],
        "defaultContent": []
      },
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
          "section-nav",
          "cards-product",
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
      }
    ],
    "pageCleanup": {
      "https://www.winnebago.com/lifestyle/winnebagolife": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/community": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/education": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/gear": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/life": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/showroom": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/lifestyle/winnebagolife/travel": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/news": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/golife-community": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-events/winnebago-events": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/winnebago-backcountry-series": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#\\31 041_ConfirmationModalModalTrigger",
        "div.modal-container"
      ]
    }
  };
  var parsers = {
    "article-filter": parse,
    "cards-article": parse2,
    "pagination": parse3,
    "hero-banner": parse4,
    "section-nav": parse6,
    "cards-product": parse7,
    "web-form": parse8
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
  var import_article_listing_default = {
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
  return __toCommonJS(import_article_listing_exports);
})();
