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

  // tools/importer/import-product-resources.js
  var import_product_resources_exports = {};
  __export(import_product_resources_exports, {
    default: () => import_product_resources_default
  });

  // tools/importer/parsers/brochure-archive.js
  var ORIGIN = "https://www.winnebago.com";
  function absUrl(href) {
    if (!href) return "";
    try {
      return new URL(href.trim(), ORIGIN).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function productTabPath(params) {
    try {
      const u = new URL(params && params.originalURL);
      if (/^\/models\/product\/[^/]+\/?$/i.test(u.pathname)) return u.pathname.replace(/\/$/, "");
    } catch (e) {
    }
    return "/models/product/shopping-tools";
  }
  function optionHref(opt, params) {
    const page = opt.getAttribute("data-brochure-archive-page-id");
    if (page) return absUrl(page);
    const value = (opt.getAttribute("value") || "").trim();
    if (!value) return "";
    if (/^(https?:)?\/\//i.test(value) || value.startsWith("/")) return absUrl(value);
    if (/^PROD\d+$/i.test(value) || /^\d+$/.test(value)) {
      return `${ORIGIN}${productTabPath(params)}?ProductID=${encodeURIComponent(value)}`;
    }
    return "";
  }
  function link(href, text, document) {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    return a;
  }
  function parse(element, { document, params }) {
    const cells = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (href, text) => {
      if (!href || !text || seen.has(href)) return;
      seen.add(href);
      cells.push([link(href, text, document)]);
    };
    element.querySelectorAll("option, a[href]").forEach((node) => {
      if (node.tagName === "A") push(absUrl(node.getAttribute("href")), cleanText(node));
      else push(optionHref(node, params), cleanText(node));
    });
    if (!cells.length) cells.push([""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "brochure-archive", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/media-tabs.js
  var ORIGIN2 = "https://www.winnebago.com";
  var VIDEO_RE = /youtube(-nocookie)?\.com|youtu\.be|vimeo\.com|\.mp4(\?|$)/i;
  function absUrl2(href) {
    if (!href) return "";
    if (/^(mailto:|tel:)/i.test(href)) return href;
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href.trim().replace(/ /g, "%20"), ORIGIN2).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText2(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function slug(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "tab";
  }
  function videoUrl(src) {
    const abs = absUrl2(src);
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
  function makeImg(srcEl, document, alt) {
    const img = document.createElement("img");
    img.src = absUrl2(srcEl.getAttribute("src"));
    img.alt = alt !== void 0 ? alt : (srcEl.getAttribute("alt") || "").trim();
    return img;
  }
  function linkP(href, text, document) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text || href;
    p.append(a);
    return p;
  }
  function pagePath(params) {
    try {
      const u = new URL(params.originalURL);
      let raw = u.pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const productId = u.searchParams.get("ProductID") || u.searchParams.get("productid");
      if (productId) raw = `${raw}-${productId}`;
      return raw || "/index";
    } catch (e) {
      return "/index";
    }
  }
  function sanitize(path) {
    if (WebImporter.FileUtils && WebImporter.FileUtils.sanitizePath) return WebImporter.FileUtils.sanitizePath(path);
    return path.toLowerCase().replace(/[^a-z0-9/_-]+/g, "-");
  }
  function galleryAlt(img, label) {
    const alt = (img.getAttribute("alt") || "").trim();
    return alt && alt.toLowerCase() !== `${label} view`.toLowerCase() ? alt : `${label} view`;
  }
  function tabMedia(items, label, document) {
    const media = { photos: [], videos: [], links: [] };
    items.forEach((item) => {
      const type = (item.getAttribute("data-type") || "").toLowerCase();
      const src = item.getAttribute("data-src") || "";
      const img = item.querySelector("img[src]");
      if (type === "iframe" || src && !/\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(src) && !img) {
        if (!src) return;
        if (VIDEO_RE.test(src)) media.videos.push({ poster: img ? makeImg(img, document, galleryAlt(img, label)) : null, href: videoUrl(src) });
        else media.links.push(absUrl2(src));
        return;
      }
      if (img) media.photos.push(makeImg(img, document, galleryAlt(img, label)));
      else if (src) {
        const i = document.createElement("img");
        i.src = absUrl2(src);
        i.alt = `${label} view`;
        media.photos.push(i);
      }
    });
    return media;
  }
  function fragmentContent(media, label, document) {
    const holder = document.createElement("div");
    if (media.photos.length) {
      holder.append(WebImporter.Blocks.createBlock(document, {
        name: "photo-mosaic",
        cells: media.photos.map((img) => [img, ""])
      }));
    }
    media.videos.forEach((v) => {
      const cell = [];
      if (v.poster) {
        const p = document.createElement("p");
        p.append(v.poster);
        cell.push(p);
      }
      cell.push(linkP(v.href, v.href, document));
      holder.append(WebImporter.Blocks.createBlock(document, { name: "embed-media", cells: [[cell]] }));
    });
    media.links.forEach((href) => holder.append(linkP(href, `${label} tour`, document)));
    return holder;
  }
  function inlinePanel(media, label, document) {
    const out = [];
    media.photos.forEach((img) => {
      const p = document.createElement("p");
      p.append(img);
      out.push(p);
    });
    media.videos.forEach((v) => out.push(linkP(v.href, v.href, document)));
    media.links.forEach((href) => out.push(linkP(href, `${label} tour`, document)));
    return out;
  }
  function parseGallery(element, document, params) {
    const list = element.matches("ul") ? element : element.querySelector("ul") || element;
    const scope = element.closest("#Block__Gallery") || element.closest(".pdp-gallery") || (element.closest(".tabbed-content-tabs") || element).parentElement || element;
    const wrapper = scope.querySelector(".gallery-preview-wrapper");
    const allItems = wrapper ? Array.from(wrapper.querySelectorAll(".gallery-item")) : [];
    const canFragment = params && Array.isArray(params.fragments) && params.originalURL;
    const base = canFragment ? sanitize(`/fragments/gallery${pagePath(params)}`) : "";
    const cells = [];
    Array.from(list.querySelectorAll("li")).forEach((li) => {
      const btn = li.querySelector("button, a") || li;
      const label = cleanText2(btn);
      const target = btn.getAttribute && btn.getAttribute("data-target") || label;
      if (!label) return;
      const items = allItems.filter((it) => it.classList.contains(target));
      const media = tabMedia(items, label, document);
      const empty = !media.photos.length && !media.videos.length && !media.links.length;
      if (empty) {
        cells.push([label, ""]);
        return;
      }
      if (canFragment) {
        const path = `${base}/${slug(target)}`;
        params.fragments.push({ element: fragmentContent(media, label, document), path });
        cells.push([label, linkP(`${ORIGIN2}${path}`, `${ORIGIN2}${path}`, document)]);
        return;
      }
      cells.push([label, inlinePanel(media, label, document)]);
    });
    if (!cells.length) cells.push(["", ""]);
    if (wrapper && !wrapper.contains(element)) wrapper.remove();
    return cells;
  }
  var INLINE_OK = /* @__PURE__ */ new Set(["STRONG", "B", "EM", "I", "SUP", "SUB", "A", "U", "BR"]);
  function appendInline(target, node, document) {
    if (node.nodeType === 3) {
      target.append(document.createTextNode(node.textContent.replace(/ /g, " ")));
      return;
    }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(node.tagName)) return;
    if (INLINE_OK.has(node.tagName)) {
      const href = node.getAttribute("href") || "";
      if (node.tagName === "A" && (!href || /^javascript:/i.test(href))) {
        node.childNodes.forEach((c) => appendInline(target, c, document));
        return;
      }
      const el = document.createElement(node.tagName.toLowerCase());
      if (node.tagName === "A") el.href = absUrl2(href);
      node.childNodes.forEach((c) => appendInline(el, c, document));
      target.append(el);
    } else {
      node.childNodes.forEach((c) => appendInline(target, c, document));
    }
  }
  function richPanel(panel, document) {
    const out = [];
    panel.querySelectorAll("img[src], h1, h2, h3, h4, h5, h6, p, ul, ol").forEach((el) => {
      if (el.parentElement && el.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6")) return;
      if (el.tagName === "IMG") {
        const p = document.createElement("p");
        p.append(makeImg(el, document));
        out.push(p);
        return;
      }
      if (!cleanText2(el)) return;
      if (/^H[1-6]$/.test(el.tagName)) {
        const level = el.closest(".paragraph-container-title-block") ? "h3" : "h4";
        const h = document.createElement(level);
        h.textContent = cleanText2(el);
        out.push(h);
        return;
      }
      const n = document.createElement(el.tagName.toLowerCase());
      if (/^(UL|OL)$/.test(el.tagName)) {
        el.querySelectorAll(":scope > li").forEach((li) => {
          const item = document.createElement("li");
          li.childNodes.forEach((c) => appendInline(item, c, document));
          if (cleanText2(item)) n.append(item);
        });
      } else {
        el.childNodes.forEach((c) => appendInline(n, c, document));
      }
      if (cleanText2(n)) out.push(n);
    });
    return out;
  }
  function parseTabbedContent(element, document) {
    const cells = [];
    const buttons = Array.from(element.querySelectorAll(".tabbed-content-tabs li"));
    const panels = Array.from(element.querySelectorAll(".tabbed-content-tab"));
    buttons.forEach((li, i) => {
      const label = cleanText2(li.querySelector("button, a") || li);
      if (!label) return;
      const key = Array.from(li.classList).find((c) => /^title-tab-./.test(c));
      const name = key ? key.replace(/^title-tab-/, "") : "";
      const panel = name && panels.find((p) => p.classList.contains(`tab-${name}`)) || panels[i];
      const content = panel ? richPanel(panel, document) : [];
      cells.push([label, content.length ? content : ""]);
    });
    if (!cells.length) cells.push(["", ""]);
    return cells;
  }
  function isSpecsInstance(element) {
    return element.matches("#MoreSpecs, .show-hide-all-specs") || !!element.querySelector(":scope > .show-hide-all-specs") || !!element.closest("#Block__Specifications") && !!element.querySelector(":scope > .accordeon-item");
  }
  function specCategories(element) {
    const section = element.closest("#Block__Specifications") || element.closest("section") || element.parentElement;
    const more = element.querySelector(":scope > .accordeon-item") ? element : section && section.querySelector("#MoreSpecs");
    const toggle = section && section.querySelector(".show-hide-all-specs");
    const toggleCol = toggle && !toggle.contains(element) ? toggle.parentElement && toggle.parentElement.children.length === 1 && toggle.parentElement !== section ? toggle.parentElement : toggle : null;
    if (!more) return { more: null, items: [], toggle: toggleCol };
    const items = Array.from(more.querySelectorAll(".accordeon-item")).filter((it) => !it.parentElement.closest(".accordeon-item"));
    return { more, items, toggle: toggleCol };
  }
  function specPanel(root, document) {
    const out = [];
    let list = null;
    const addLine = (nodes) => {
      const li = document.createElement("li");
      nodes.forEach((c) => appendInline(li, c, document));
      while (li.firstChild && li.firstChild.nodeType === 3 && !li.firstChild.textContent.trim()) li.firstChild.remove();
      while (li.lastChild && li.lastChild.nodeType === 3 && !li.lastChild.textContent.trim()) li.lastChild.remove();
      if (!cleanText2(li)) return;
      if (li.firstChild.nodeType === 3) li.firstChild.textContent = li.firstChild.textContent.replace(/^\s+/, "");
      if (li.lastChild.nodeType === 3) li.lastChild.textContent = li.lastChild.textContent.replace(/\s+$/, "");
      const strongOnly = li.children.length === 1 && /^(STRONG|B)$/.test(li.children[0].tagName) && cleanText2(li.children[0]) === cleanText2(li);
      if (strongOnly && /:\s*$/.test(cleanText2(li))) {
        const p = document.createElement("p");
        const s = document.createElement("strong");
        s.textContent = cleanText2(li);
        p.append(s);
        out.push(p);
        list = null;
        return;
      }
      if (!list) {
        list = document.createElement("ul");
        out.push(list);
      }
      list.append(li);
    };
    const splitLines = (el) => {
      let buf = [];
      Array.from(el.childNodes).forEach((c) => {
        if (c.nodeType === 1 && c.tagName === "BR") {
          addLine(buf);
          buf = [];
        } else buf.push(c);
      });
      addLine(buf);
    };
    const walk = (el) => {
      Array.from(el.children).forEach((c) => {
        if (/^(SCRIPT|STYLE|BUTTON)$/.test(c.tagName)) return;
        if (c.tagName === "UL" || c.tagName === "OL") {
          c.querySelectorAll(":scope > li").forEach((li) => addLine(Array.from(li.childNodes)));
          return;
        }
        if (c.tagName === "TABLE") {
          list = null;
          out.push(c.cloneNode(true));
          return;
        }
        if (c.tagName === "IMG") {
          const p = document.createElement("p");
          p.append(makeImg(c, document));
          out.push(p);
          list = null;
          return;
        }
        const blockKids = c.querySelector(":scope > div, :scope > p, :scope > ul, :scope > ol, :scope > table");
        if (blockKids) walk(c);
        else splitLines(c);
      });
    };
    walk(root);
    return out;
  }
  function parseSpecifications(element, document) {
    const { more, items, toggle } = specCategories(element);
    const cells = [];
    items.forEach((it) => {
      const label = cleanText2(it.querySelector(".show-content") || it.querySelector(".pdp__specification-selector-text"));
      if (!label) return;
      const root = it.querySelector(".faq-answer-wrapper .faq-answer-wrapper") || it.querySelector(".faq-answer-wrapper");
      const panel = root ? specPanel(root, document) : [];
      cells.push([label, panel.length ? panel : ""]);
    });
    if (cells.length) {
      if (more && more !== element && !more.contains(element)) more.remove();
      if (toggle && toggle !== element && !toggle.contains(element) && !element.contains(toggle)) toggle.remove();
    }
    return cells;
  }
  function parse2(element, { document, params }) {
    if (isSpecsInstance(element)) {
      const specCells = parseSpecifications(element, document);
      if (!specCells.length) {
        if (element.querySelector(".show-hide-all-specs") || element.matches(".show-hide-all-specs")) element.remove();
        return;
      }
      const notes = [];
      element.querySelectorAll(".legal-disclaimer-container").forEach((box) => {
        box.querySelectorAll("h1, h2, h3, h4, h5, h6, p").forEach((el) => {
          if (el.querySelector("p")) return;
          const t = (el.textContent || "").replace(/\s+/g, " ").trim();
          if (!t) return;
          const n = document.createElement(/^H[1-6]$/.test(el.tagName) ? el.tagName.toLowerCase() : "p");
          n.textContent = t;
          notes.push(n);
        });
      });
      const specBlock = WebImporter.Blocks.createBlock(document, { name: "media-tabs", cells: specCells });
      element.replaceWith(specBlock, ...notes);
      return;
    }
    const isTabbedContent = element.matches(".tabbed-content") || !element.matches("ul") && !!element.querySelector(".tabbed-content-tab");
    const cells = isTabbedContent ? parseTabbedContent(element, document) : parseGallery(element, document, params);
    const block = WebImporter.Blocks.createBlock(document, { name: "media-tabs", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/table-comparison.js
  var ORIGIN3 = "https://www.winnebago.com";
  function absUrl3(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText3(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function cellContent(src, document) {
    const imgs = Array.from(src.querySelectorAll("img"));
    if (!cleanText3(src) && imgs.length) {
      const isCheck = imgs.some((i) => /check|tick/i.test(`${i.getAttribute("alt") || ""} ${i.getAttribute("src") || ""}`));
      if (isCheck) return "\u2713";
      return imgs.map((i) => {
        const img = document.createElement("img");
        img.src = absUrl3(i.getAttribute("src"));
        img.alt = (i.getAttribute("alt") || "").trim();
        return img;
      });
    }
    const blocks = Array.from(src.querySelectorAll(":scope > p, :scope > ul, :scope > ol"));
    if (blocks.length > 1 || src.querySelector(":scope > ul, :scope > ol")) {
      return blocks.filter((b) => cleanText3(b)).map((b) => {
        const n = b.cloneNode(true);
        n.removeAttribute("class");
        n.removeAttribute("style");
        n.querySelectorAll("[style],[class]").forEach((x) => {
          x.removeAttribute("style");
          x.removeAttribute("class");
        });
        n.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl3(a.getAttribute("href"));
        });
        return n;
      });
    }
    const link2 = src.querySelector("a[href]");
    if (link2 && cleanText3(link2) === cleanText3(src)) {
      const a = document.createElement("a");
      a.href = absUrl3(link2.getAttribute("href"));
      a.textContent = cleanText3(link2);
      return a;
    }
    return cleanText3(src);
  }
  function isEmpty(c) {
    return c === "" || Array.isArray(c) && c.length === 0;
  }
  function fromTable(table, document) {
    const rows = [];
    const headCells = Array.from(table.querySelectorAll("thead tr:first-child > th, thead tr:first-child > td"));
    if (headCells.length) rows.push(headCells.map((c) => cleanText3(c)));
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
  function parse3(element, { document }) {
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

  // tools/importer/parsers/accordion-faq.js
  var ORIGIN4 = "https://www.winnebago.com";
  function absUrl4(href) {
    if (!href) return "";
    if (/^(mailto:|tel:|#)/i.test(href)) return href;
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN4).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText4(el) {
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
      a.setAttribute("href", absUrl4(a.getAttribute("href")));
    });
    node.querySelectorAll("img[src]").forEach((img) => {
      img.setAttribute("src", absUrl4(img.getAttribute("src")));
    });
    return node;
  }
  function answerContent(root, document) {
    const out = [];
    let loose = null;
    const flush = () => {
      if (loose && (cleanText4(loose) || loose.querySelector("img"))) out.push(cleanNode(loose));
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
          if (!cleanText4(n) && !n.querySelector("img")) return;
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
    const question = cleanText4(label);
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
        question = cleanText4(h);
      }
      const box = it.querySelector(".ant-collapse-content-box");
      const answer = box ? answerContent(box, document) : [];
      if (!question && !answer.length) return null;
      return [question, answer.length ? answer : ""];
    }).filter(Boolean);
  }
  function parse4(element, { document }) {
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
  function imageUrl(src) {
    const url = absUrl5(src);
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
    const bg = pickBackground(element);
    if (bg) {
      const img = document.createElement("img");
      img.src = imageUrl(bg.getAttribute("src"));
      img.alt = (bg.getAttribute("alt") || "").trim();
      if (element.querySelector(".homepage__single-image-video-banner") || element.matches(".homepage__single-image-video-banner")) {
        const alt = img.alt.replace(/^-\s*/, "");
        const ctaLabels = Array.from(element.querySelectorAll(".paragraph-container__button a")).map((a) => cleanText5(a).toLowerCase());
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
      const t = cleanText5(el);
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
        a.href = absUrl5(a.getAttribute("href"));
      });
      content.push(n);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      if (a.closest("p, li, h1, h2, h3, h4, h5, h6") || !cleanText5(a)) return;
      if (VIDEO_RE2.test(a.getAttribute("href"))) return;
      const p = document.createElement("p");
      const link2 = document.createElement("a");
      link2.href = absUrl5(a.getAttribute("href"));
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

  // tools/importer/parsers/web-form.js
  var ORIGIN6 = "https://www.winnebago.com";
  var SYSTEM_INPUTS = /^(FormPID|FormID|FormName|cmd|referer|_sys_.*|FormCH\d+_.*)$/i;
  function absUrl6(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN6).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText6(el) {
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
        a.href = absUrl6(a.getAttribute("href"));
      });
    } else {
      n.textContent = cleanText6(el);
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
  function parse6(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    if (!form) return;
    const cells = [];
    const hidden = [];
    const walk = (node) => {
      Array.from(node.children).forEach((el) => {
        if (el.matches(".form__validation-error-title, .field-error")) return;
        const tag = el.tagName;
        if (/^H[1-6]$/.test(tag) || tag === "P") {
          if (cleanText6(el)) cells.push([richCopy(el, document)]);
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
          let label = cleanText6(labelEl) || (el.getAttribute("placeholder") || "").trim() || (el.getAttribute("title") || "").trim() || name.trim();
          label = label.replace(/\s*\*\s*$/, "");
          if (!label || /anti\s*spam/i.test(label)) return;
          const required = el.hasAttribute("required") && el.getAttribute("required") !== "false";
          const ftype = fieldType(el);
          const row = [`${label}${required ? "*" : ""}`, ftype];
          if (ftype === "select") {
            const opts = Array.from(el.querySelectorAll("option")).filter((o) => o.getAttribute("value")).map((o) => cleanText6(o)).filter(Boolean);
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
    const submitText = submit ? cleanText6(submit) || (submit.getAttribute("value") || "").trim() : "";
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
      safeQueryAll(root, "img").forEach((img) => {
        const src = `${img.getAttribute("src") || ""} ${img.src || ""} ${img.getAttribute("srcset") || ""}`;
        if (!/Footer_Background\.[\w]+\.svg/i.test(src)) return;
        const holder = img.closest("picture") || img;
        const p = holder.parentElement;
        holder.remove();
        if (p && p.tagName === "P" && !p.textContent.trim() && !p.querySelector("img")) p.remove();
      });
      safeQueryAll(root, '[style*="Footer_Background"]').forEach((el) => {
        el.style.removeProperty("background-image");
        el.style.removeProperty("background");
      });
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
      safeQueryAll(root, "img[src]").forEach((img) => {
        var _a;
        const src = img.getAttribute("src");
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
            img.setAttribute("src", url.href);
          }
          return;
        }
        if (!/^\/Files\//i.test(url.pathname)) return;
        const isSvg = /\.svg$/i.test(url.pathname);
        const inGallery = !!img.closest("table") && /photo mosaic/i.test(((_a = img.closest("table").querySelector("th")) == null ? void 0 : _a.textContent) || "");
        if (!isSvg && !(inGallery && /\.(jpe?g|png)$/i.test(url.pathname))) return;
        const service = new URL(IMAGE_SERVICE);
        service.searchParams.set("Width", isSvg ? "1920" : "2400");
        service.searchParams.set("Format", isSvg ? "png" : "WebP");
        service.searchParams.set("Image", decodeURIComponent(url.pathname));
        img.setAttribute("src", service.href);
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

  // tools/importer/import-product-resources.js
  var PAGE_TEMPLATE = {
    "name": "product-resources",
    "urls": [
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=1035",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD288",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD289",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD290",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD291",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD292",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD293",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD294",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD296",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD297",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD298",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD299",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD348",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD360",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD362",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD363",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD364",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD365",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD366",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD367",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD368",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD369",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD370",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD371",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD438",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD439",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD446",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD487",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD488",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD489",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD490",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD494",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD495",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD496",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD497",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD553",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD558",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD588",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD589",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD591",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD592",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD594",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD595",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD596",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD597",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD599",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD601",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD602",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD603",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD604",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD608",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD612",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD614",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD617",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD620",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD623",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD624",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD627",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD628",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD653",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD655",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD656",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD661",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD662",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD663",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD668",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD670",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD678",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD682",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD687",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD690",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD691",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD692",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD693",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD694",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD695",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD696",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD697",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD698",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD699",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD703",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD704",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD705",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD707",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD708",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD711",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD712",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD714",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD717",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD719",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD720",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD721",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD724",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD725",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD728",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD729",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD731",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD732",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD735",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD738",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD742",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD744",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD745",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD749",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD750",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD754",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD757",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD770",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD771",
      "https://www.winnebago.com/models/product/shopping-tools?ProductID=PROD772",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD288",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD289",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD290",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD291",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD292",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD293",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD294",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD296",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD297",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD298",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD299",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD348",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD360",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD362",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD363",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD364",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD365",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD366",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD367",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD368",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD369",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD370",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD371",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD438",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD439",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD446",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD487",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD488",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD489",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD490",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD494",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD495",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD496",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD497",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD553",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD558",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD588",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD589",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD591",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD592",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD594",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD595",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD596",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD597",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD599",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD601",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD602",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD603",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD604",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD608",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD612",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD614",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD617",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD620",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD623",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD624",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD627",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD628",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD653",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD655",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD656",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD661",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD662",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD663",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD668",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD670",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD678",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD682",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD687",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD690",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD691",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD692",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD693",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD694",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD695",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD696",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD697",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD698",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD699",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD703",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD704",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD705",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD707",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD708",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD711",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD712",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD714",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD717",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD719",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD720",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD721",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD724",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD725",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD728",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD729",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD731",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD732",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD735",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD738",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD742",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD744",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD750",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD754",
      "https://www.winnebago.com/models/product/specifications?ProductID=PROD757",
      "https://www.winnebago.com/owners/camp-winnebago/faq",
      "https://www.winnebago.com/owners/owner-resources/parts/parts-catalog",
      "https://www.winnebago.com/shopping-tools/help-me-choose-wizard",
      "https://www.winnebago.com/shopping-tools/help-me-choose-wizard/result",
      "https://www.winnebago.com/terms-of-use"
    ],
    "description": "Product tab page with a short text intro, an expand toggle and a long brochure/document archive list",
    "blocks": [
      {
        "name": "brochure-archive",
        "instances": [
          "#Block__ShoppingTools .related-products-select-wrapper"
        ],
        "pageInstances": {}
      },
      {
        "name": "media-tabs",
        "instances": [
          "#Block__Specifications #MoreSpecs"
        ],
        "pageInstances": {}
      },
      {
        "name": "table-comparison",
        "instances": [
          "#WeightsMeasurements > div > div.dw-mod.u-padding--lg",
          "#WeightsMeasurements .accordeon-item > div.u-padding--lg",
          "div.accordion > div.accordion-label"
        ],
        "pageInstances": {}
      },
      {
        "name": "accordion-faq",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/camp-winnebago/faq": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5)",
            "#FaqAccordeonWrapper > div:nth-child(6)",
            "#FaqAccordeonWrapper > div:nth-child(7)",
            "#FaqAccordeonWrapper > div:nth-child(8)",
            "#FaqAccordeonWrapper > div:nth-child(9)"
          ],
          "https://www.winnebago.com/owners/owner-resources/parts/parts-catalog": [
            "#root > section > section > section > main > div > div.winne-main-div-revived > div > div.searchBox2 > div.searchBox2-contentDiv"
          ]
        }
      },
      {
        "name": "hero-banner",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/owner-resources/parts/parts-catalog": [
            "#root > section > section > section > main > div > div.homePage-Header"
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
          "https://www.winnebago.com/shopping-tools/help-me-choose-wizard/result": [
            "#dw-form-1023"
          ]
        }
      }
    ],
    "sections": [
      {
        "name": "specifications",
        "style": null,
        "blocks": [],
        "defaultContent": [],
        "id": "specifications",
        "selector": [
          "#Block__Specifications > section.product-specs"
        ]
      },
      {
        "name": "footnotes",
        "style": null,
        "blocks": [],
        "defaultContent": [],
        "id": "footnotes",
        "selector": [
          "#footnotesContainer"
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
        "blocks": [
          "brochure-archive",
          "media-tabs",
          "table-comparison",
          "accordion-faq",
          "hero-banner",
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
      "https://www.winnebago.com/owners/camp-winnebago/faq": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/help-me-choose-wizard": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/shopping-tools/help-me-choose-wizard/result": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#HmcFloorplanPopupModalTrigger",
        "#Block__PageContentRow > div:nth-child(4)",
        "#FootnotesModalTrigger",
        "#Block__PageContentRow > div:nth-child(4)",
        "#EasyPrice_LearnMoreModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/terms-of-use": [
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
    "brochure-archive": parse,
    "media-tabs": parse2,
    "table-comparison": parse3,
    "accordion-faq": parse4,
    "hero-banner": parse5,
    "web-form": parse6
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
  function pagePath2(originalURL) {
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
  var import_product_resources_default = {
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
      const path = pagePath2(params.originalURL);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_product_resources_exports);
})();
