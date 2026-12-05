/* eslint-disable */
/* global WebImporter */

import brochureArchiveParser from "./parsers/brochure-archive.js";
import mediaTabsParser from "./parsers/media-tabs.js";
import tableComparisonParser from "./parsers/table-comparison.js";
import accordionFaqParser from "./parsers/accordion-faq.js";
import heroBannerParser from "./parsers/hero-banner.js";
import webFormParser from "./parsers/web-form.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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

const parsers = {
  "brochure-archive": brochureArchiveParser,
  "media-tabs": mediaTabsParser,
  "table-comparison": tableComparisonParser,
  "accordion-faq": accordionFaqParser,
  "hero-banner": heroBannerParser,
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
