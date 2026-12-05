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

  // tools/importer/import-text-page.js
  var import_text_page_exports = {};
  __export(import_text_page_exports, {
    default: () => import_text_page_default
  });

  // tools/importer/parsers/web-form.js
  var ORIGIN = "https://www.winnebago.com";
  var SYSTEM_INPUTS = /^(FormPID|FormID|FormName|cmd|referer|_sys_.*|FormCH\d+_.*)$/i;
  function absUrl(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText(el) {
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
        a.href = absUrl(a.getAttribute("href"));
      });
    } else {
      n.textContent = cleanText(el);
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
  function parse(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    if (!form) return;
    const cells = [];
    const hidden = [];
    const walk = (node) => {
      Array.from(node.children).forEach((el) => {
        if (el.matches(".form__validation-error-title, .field-error")) return;
        const tag = el.tagName;
        if (/^H[1-6]$/.test(tag) || tag === "P") {
          if (cleanText(el)) cells.push([richCopy(el, document)]);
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
          let label = cleanText(labelEl) || (el.getAttribute("placeholder") || "").trim() || (el.getAttribute("title") || "").trim() || name.trim();
          label = label.replace(/\s*\*\s*$/, "");
          if (!label || /anti\s*spam/i.test(label)) return;
          const required = el.hasAttribute("required") && el.getAttribute("required") !== "false";
          const ftype = fieldType(el);
          const row = [`${label}${required ? "*" : ""}`, ftype];
          if (ftype === "select") {
            const opts = Array.from(el.querySelectorAll("option")).filter((o) => o.getAttribute("value")).map((o) => cleanText(o)).filter(Boolean);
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
    const submitText = submit ? cleanText(submit) || (submit.getAttribute("value") || "").trim() : "";
    if (submitText) cells.push(["Submit", submitText]);
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "web-form", cells });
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
  function imageUrl(src) {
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
      img.src = imageUrl(srcImg.getAttribute("src"));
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

  // tools/importer/parsers/accordion-faq.js
  var ORIGIN3 = "https://www.winnebago.com";
  function absUrl3(href) {
    if (!href) return "";
    if (/^(mailto:|tel:|#)/i.test(href)) return href;
    try {
      return new URL(href.startsWith("//") ? `https:${href}` : href, ORIGIN3).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText3(el) {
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
      a.setAttribute("href", absUrl3(a.getAttribute("href")));
    });
    node.querySelectorAll("img[src]").forEach((img) => {
      img.setAttribute("src", absUrl3(img.getAttribute("src")));
    });
    return node;
  }
  function answerContent(root, document) {
    const out = [];
    let loose = null;
    const flush = () => {
      if (loose && (cleanText3(loose) || loose.querySelector("img"))) out.push(cleanNode(loose));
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
          if (!cleanText3(n) && !n.querySelector("img")) return;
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
    const question = cleanText3(label);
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
        question = cleanText3(h);
      }
      const box = it.querySelector(".ant-collapse-content-box");
      const answer = box ? answerContent(box, document) : [];
      if (!question && !answer.length) return null;
      return [question, answer.length ? answer : ""];
    }).filter(Boolean);
  }
  function parse3(element, { document }) {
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

  // tools/importer/parsers/table-comparison.js
  var ORIGIN4 = "https://www.winnebago.com";
  function absUrl4(href) {
    if (!href) return "";
    try {
      return new URL(href, ORIGIN4).href;
    } catch (e) {
      return href;
    }
  }
  function cleanText4(el) {
    return (el && el.textContent ? el.textContent : "").replace(/[\s ]+/g, " ").trim();
  }
  function cellContent(src, document) {
    const imgs = Array.from(src.querySelectorAll("img"));
    if (!cleanText4(src) && imgs.length) {
      const isCheck = imgs.some((i) => /check|tick/i.test(`${i.getAttribute("alt") || ""} ${i.getAttribute("src") || ""}`));
      if (isCheck) return "\u2713";
      return imgs.map((i) => {
        const img = document.createElement("img");
        img.src = absUrl4(i.getAttribute("src"));
        img.alt = (i.getAttribute("alt") || "").trim();
        return img;
      });
    }
    const blocks = Array.from(src.querySelectorAll(":scope > p, :scope > ul, :scope > ol"));
    if (blocks.length > 1 || src.querySelector(":scope > ul, :scope > ol")) {
      return blocks.filter((b) => cleanText4(b)).map((b) => {
        const n = b.cloneNode(true);
        n.removeAttribute("class");
        n.removeAttribute("style");
        n.querySelectorAll("[style],[class]").forEach((x) => {
          x.removeAttribute("style");
          x.removeAttribute("class");
        });
        n.querySelectorAll("a[href]").forEach((a) => {
          a.href = absUrl4(a.getAttribute("href"));
        });
        return n;
      });
    }
    const link = src.querySelector("a[href]");
    if (link && cleanText4(link) === cleanText4(src)) {
      const a = document.createElement("a");
      a.href = absUrl4(link.getAttribute("href"));
      a.textContent = cleanText4(link);
      return a;
    }
    return cleanText4(src);
  }
  function isEmpty(c) {
    return c === "" || Array.isArray(c) && c.length === 0;
  }
  function fromTable(table, document) {
    const rows = [];
    const headCells = Array.from(table.querySelectorAll("thead tr:first-child > th, thead tr:first-child > td"));
    if (headCells.length) rows.push(headCells.map((c) => cleanText4(c)));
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
  function parse4(element, { document }) {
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

  // tools/importer/import-text-page.js
  var PAGE_TEMPLATE = {
    "name": "text-page",
    "urls": [
      "https://www.winnebago.com/brochure",
      "https://www.winnebago.com/california-consumers",
      "https://www.winnebago.com/careers",
      "https://www.winnebago.com/careers/specialty-vehicles",
      "https://www.winnebago.com/careers/towables",
      "https://www.winnebago.com/healthcare-price-transparency-act",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/monday-july-15-seminars",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/sunday-july-14-seminars",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/thursday-july-18-seminars",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/tuesday-july-16-seminars",
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/wednesday-july-17-seminars",
      "https://www.winnebago.com/owners/owner-resources/change-of-address-subscribe",
      "https://www.winnebago.com/owners/owner-resources/identify-your-rv",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2010-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2011-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2012-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2013-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2014-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2015-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2016-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2017-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2018-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2019-audio-visual",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1981",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1982",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1983",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1984",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1985",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1986",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1987",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1988",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1989",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1990",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1991",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1992",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1993",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1994",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1995",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1996",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1997",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1998",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1999",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2000",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2001",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2002",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2003",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2004",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2005",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2006",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2007",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2008",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2009",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2010",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2011",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2012",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2013",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2014",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2015",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2016",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2017",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2018",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2019",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2020",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2021",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2022",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2023",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2024",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2025",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2026",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2027",
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/paint-guides",
      "https://www.winnebago.com/owners/owner-resources/second-owner-registration-subscribe",
      "https://www.winnebago.com/privacy-policy",
      "https://www.winnebago.com/privacy-policy/privacy-notice-for-california-business-contacts",
      "https://www.winnebago.com/privacy-policy/privacy-notice-for-california-employees-applicants",
      "https://www.winnebago.com/sitemap"
    ],
    "description": "Text-led page of default content with an optional category card row or form",
    "blocks": [
      {
        "name": "web-form",
        "instances": [
          "#Block__UserComments form",
          "div.registration-form"
        ],
        "pageInstances": {
          "https://www.winnebago.com/brochure": [
            "#ParagraphText_Brochures > div"
          ],
          "https://www.winnebago.com/owners/owner-resources/change-of-address-subscribe": [
            "#dw-form-14"
          ],
          "https://www.winnebago.com/owners/owner-resources/second-owner-registration-subscribe": [
            "#dw-form-15"
          ]
        }
      },
      {
        "name": "cards-category",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/careers": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed"
          ],
          "https://www.winnebago.com/careers/specialty-vehicles": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed"
          ],
          "https://www.winnebago.com/careers/towables": [
            "#Block__PageContentRow > div.grid__col-md-12.grid__col--bleed"
          ]
        }
      },
      {
        "name": "accordion-faq",
        "instances": [],
        "pageInstances": {
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5)"
          ],
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/monday-july-15-seminars": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2) > div.grid__col-12.grid--direction-row.u-no-padding.grid--align-center.collapsed",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5)"
          ],
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/sunday-july-14-seminars": [
            "#FaqAccordeonWrapper > div:nth-child(1) > div.grid__col-12.grid--direction-row.u-no-padding.grid--align-center.collapsed",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5)"
          ],
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/thursday-july-18-seminars": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5) > div.grid__col-12.grid--direction-row.u-no-padding.grid--align-center.collapsed"
          ],
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/tuesday-july-16-seminars": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3) > div.grid__col-12.grid--direction-row.u-no-padding.grid--align-center.collapsed",
            "#FaqAccordeonWrapper > div:nth-child(4)",
            "#FaqAccordeonWrapper > div:nth-child(5)"
          ],
          "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/wednesday-july-17-seminars": [
            "#FaqAccordeonWrapper > div:nth-child(1)",
            "#FaqAccordeonWrapper > div:nth-child(2)",
            "#FaqAccordeonWrapper > div:nth-child(3)",
            "#FaqAccordeonWrapper > div:nth-child(4) > div.grid__col-12.grid--direction-row.u-no-padding.grid--align-center.collapsed",
            "#FaqAccordeonWrapper > div:nth-child(5)"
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
          "https://www.winnebago.com/privacy-policy": [
            "#Block__PageContentRow > div:nth-child(2) > div > div > div > table"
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
          "web-form",
          "cards-category",
          "accordion-faq",
          "table-comparison"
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
      "https://www.winnebago.com/brochure": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/california-consumers": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/careers": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/careers/specialty-vehicles": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/careers/towables": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/healthcare-price-transparency-act": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/monday-july-15-seminars": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/sunday-july-14-seminars": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/thursday-july-18-seminars": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/tuesday-july-16-seminars": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/camp-winnebago/seminar-schedule/wednesday-july-17-seminars": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "body.pageDesignLayout5 > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/change-of-address-subscribe": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#\\31 4_ConfirmationModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/identify-your-rv": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(1) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(2) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(3) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(4) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(5) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(6) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(7) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(8) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(4) > li:nth-child(9) > a:nth-child(1)",
        "#Block__PageContentRow > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > ul:nth-child(6) > li:nth-child(1) > a:nth-child(1)",
        "a.modal-link"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2010-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2011-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2012-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2013-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2014-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2015-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2016-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2017-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2018-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/audio-video-guides/2019-audio-visual": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1981": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1982": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1983": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1984": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1985": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1986": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1987": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1988": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1989": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1990": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1991": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1992": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1993": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1994": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1995": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1996": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1997": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1998": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/1999": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2000": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2001": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2002": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2003": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2004": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2005": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2006": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2007": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2008": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2009": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2010": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2011": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2012": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2013": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2014": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2015": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2016": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2017": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2018": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2019": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2020": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2021": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2022": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2023": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2024": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2025": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2026": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/operator-manuals/2027": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/manuals-and-diagrams/paint-guides": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(2)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/owners/owner-resources/second-owner-registration-subscribe": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#\\31 5_ConfirmationModalModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/privacy-policy": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/privacy-policy/privacy-notice-for-california-business-contacts": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/privacy-policy/privacy-notice-for-california-employees-applicants": [
        "#usercentrics-cmp",
        "#usercentrics-cmp-ui",
        "#SignInModalTrigger",
        "html > body:nth-child(2) > div:nth-child(3)",
        "#VideoModalTrigger",
        "div.modal-container"
      ],
      "https://www.winnebago.com/sitemap": [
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
    "web-form": parse,
    "cards-category": parse2,
    "accordion-faq": parse3,
    "table-comparison": parse4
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
  var import_text_page_default = {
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
  return __toCommonJS(import_text_page_exports);
})();
