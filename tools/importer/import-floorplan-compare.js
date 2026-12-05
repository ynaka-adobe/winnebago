/* eslint-disable */
/* global WebImporter */

import cardsCategoryParser from "./parsers/cards-category.js";
import modelFiltersParser from "./parsers/model-filters.js";
import listingToolbarParser from "./parsers/listing-toolbar.js";
import modelListingParser from "./parsers/model-listing.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
  "name": "floorplan-compare",
  "urls": [
    "https://www.winnebago.com/shopping-tools/compare-floorplans",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD288",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD289",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD290",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD291",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD292",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD294",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD298",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD300",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD308",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD310",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD311",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD360",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD362",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD363",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD364",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD368",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD369",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD370",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD438",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD439",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD487",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD488",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD489",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD490",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD494",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD495",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD496",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD497",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD503",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD504",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD505",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD553",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD558",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD572",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD589",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD591",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD592",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD594",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD595",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD596",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD597",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD599",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD600",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD601",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD602",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD603",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD606",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD608",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD609",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD612",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD614",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD620",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD624",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD627",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD632",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD655",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD662",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD695",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD696",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD697",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD698",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD700",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD702",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD703",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD709",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD711",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD712",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD713",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD716",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD731",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD732",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD734",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD735",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD738",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD739",
    "https://www.winnebago.com/shopping-tools/compare-floorplans?mainProductId=PROD742"
  ],
  "description": "Comparison tool page with category cards, a filter sidebar, a listing toolbar and a results listing",
  "blocks": [
    {
      "name": "cards-category",
      "instances": [
        "div.fmr__header > div.fmr__grid-container"
      ],
      "pageInstances": {}
    },
    {
      "name": "model-filters",
      "instances": [
        "#FmrContainer .fmr__filters"
      ],
      "pageInstances": {}
    },
    {
      "name": "listing-toolbar",
      "instances": [],
      "pageInstances": {}
    },
    {
      "name": "model-listing",
      "instances": [
        "#FmrContainer .fmr__models-result"
      ],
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
        "cards-category",
        "model-filters",
        "listing-toolbar",
        "model-listing"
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
  ]
};

const parsers = {
  "cards-category": cardsCategoryParser,
  "model-filters": modelFiltersParser,
  "listing-toolbar": listingToolbarParser,
  "model-listing": modelListingParser,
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
