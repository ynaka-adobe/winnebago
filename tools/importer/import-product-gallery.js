/* eslint-disable */
/* global WebImporter */

import accordionFaqParser from "./parsers/accordion-faq.js";
import cardsProductParser from "./parsers/cards-product.js";
import cardsFeatureParser from "./parsers/cards-feature.js";
import sectionNavParser from "./parsers/section-nav.js";
import photoMosaicParser from "./parsers/photo-mosaic.js";
import cardsDealerParser from "./parsers/cards-dealer.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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

const parsers = {
  "accordion-faq": accordionFaqParser,
  "cards-product": cardsProductParser,
  "cards-feature": cardsFeatureParser,
  "section-nav": sectionNavParser,
  "photo-mosaic": photoMosaicParser,
  "cards-dealer": cardsDealerParser,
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
