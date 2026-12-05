/* eslint-disable */
/* global WebImporter */

import photoMosaicParser from "./parsers/photo-mosaic.js";
import cardsCategoryParser from "./parsers/cards-category.js";
import dealerSearchParser from "./parsers/dealer-search.js";
import sectionNavParser from "./parsers/section-nav.js";
import embedMediaParser from "./parsers/embed-media.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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

const parsers = {
  "photo-mosaic": photoMosaicParser,
  "cards-category": cardsCategoryParser,
  "dealer-search": dealerSearchParser,
  "section-nav": sectionNavParser,
  "embed-media": embedMediaParser,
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
  // Floorplan compare pages differ only by mainProductId (compare-floorplans?mainProductId=PROD621).
  const mainProductId = u.searchParams.get("mainProductId");
  if (!productId && mainProductId) rawPath = `${rawPath}-${mainProductId}`;
  // Recall notices share one page (recall-display?filename=24V-733+Noncompliance+Turn+Lights):
  // each notice gets its own child page named after the file.
  const filename = u.searchParams.get("filename");
  if (filename && /\/recall-display$/.test(rawPath)) {
    rawPath = `${rawPath}/${filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  }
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
