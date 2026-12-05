/* eslint-disable */
/* global WebImporter */

import modelListingParser from "./parsers/model-listing.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
  "name": "product-floorplans",
  "urls": [
    "https://www.winnebago.com/models/product/floorplans?ProductID=1035",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD288",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD289",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD290",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD291",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD292",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD293",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD294",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD296",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD297",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD298",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD299",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD348",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD360",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD362",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD363",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD364",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD365",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD366",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD367",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD368",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD369",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD370",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD371",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD438",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD439",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD446",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD487",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD488",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD489",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD490",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD494",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD495",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD496",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD497",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD553",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD558",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD588",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD589",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD591",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD592",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD594",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD595",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD596",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD597",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD599",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD601",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD602",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD603",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD604",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD608",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD612",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD614",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD617",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD620",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD623",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD624",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD627",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD628",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD653",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD655",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD656",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD661",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD662",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD663",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD668",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD670",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD678",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD682",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD687",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD690",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD691",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD692",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD693",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD694",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD695",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD696",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD697",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD698",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD699",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD703",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD704",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD705",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD707",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD708",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD711",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD712",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD714",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD717",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD719",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD720",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD721",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD724",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD725",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD728",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD729",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD731",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD732",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD735",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD738",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD742",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD744",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD750",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD754",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD757",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD770",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD771",
    "https://www.winnebago.com/models/product/floorplans?ProductID=PROD772"
  ],
  "description": "Product tab page made of a long run of floorplan images and text without wrapping blocks",
  "blocks": [
    {
      "name": "model-listing",
      "instances": [
        "#Block__Floorplans .pdp__floorplans"
      ]
    }
  ],
  "sections": [
    {
      "name": "floorplans-banner",
      "style": null,
      "blocks": [],
      "defaultContent": [],
      "id": "floorplans-banner",
      "selector": [
        "body > div.grid__col-md-12.grid__col--bleed > section > div.background-image"
      ]
    },
    {
      "name": "floorplans-content",
      "style": null,
      "blocks": [],
      "defaultContent": [],
      "id": "floorplans-content",
      "selector": [
        "body > div.grid__col-md-12.grid__col--bleed > section > div.center-container"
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
  "pageCleanup": {}
};

const parsers = {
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
