/* eslint-disable */
/* global WebImporter */

import articleFilterParser from "./parsers/article-filter.js";
import cardsArticleParser from "./parsers/cards-article.js";
import paginationParser from "./parsers/pagination.js";
import heroBannerParser from "./parsers/hero-banner.js";
import sectionNavParser from "./parsers/section-nav.js";
import cardsProductParser from "./parsers/cards-product.js";
import webFormParser from "./parsers/web-form.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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

const parsers = {
  "article-filter": articleFilterParser,
  "cards-article": cardsArticleParser,
  "pagination": paginationParser,
  "hero-banner": heroBannerParser,
  "section-nav": sectionNavParser,
  "cards-product": cardsProductParser,
  "web-form": webFormParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (winnebago-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  // Matches selector-check.js pageKey: origin + path, no trailing slash.
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, "")}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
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

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute("data-excat-block", String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute("data-excat-section", String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

// Product tab pages differ only by their ProductID query (features?ProductID=PROD288), so the
// query value becomes part of the page path; otherwise every product would land on one page.
function pagePath(originalURL) {
  const u = new URL(originalURL);
  let rawPath = u.pathname.replace(/\/$/, "").replace(/\.html?$/, "");
  const productId = u.searchParams.get("ProductID") || u.searchParams.get("productid");
  if (productId) rawPath = `${rawPath}-${productId}`;
  return WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers("beforeTransform", main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers("afterTransform", main, payload);

    // Drop trailing section breaks (e.g. before removed page-utility sections) so the page
    // doesn't end with an empty section, then start the metadata section.
    while (main.lastElementChild && main.lastElementChild.tagName === "HR") main.lastElementChild.remove();
    main.appendChild(document.createElement("hr"));
    WebImporter.rules.createMetadata(main, document);
    // No metadata (a tab fragment page without a title): don't leave an empty last section.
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
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
