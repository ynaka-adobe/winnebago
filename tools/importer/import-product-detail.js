/* eslint-disable */
/* global WebImporter */

import heroArticleParser from "./parsers/hero-article.js";
import sectionNavParser from "./parsers/section-nav.js";
import cardsProductParser from "./parsers/cards-product.js";
import heroBannerParser from "./parsers/hero-banner.js";
import modelFiltersParser from "./parsers/model-filters.js";
import cardsCalloutsParser from "./parsers/cards-callouts.js";
import cardsCategoryParser from "./parsers/cards-category.js";
import dealerSearchParser from "./parsers/dealer-search.js";
import tabsSpecsParser from "./parsers/tabs-specs.js";
import columnsMediaParser from "./parsers/columns-media.js";
import tableComparisonParser from "./parsers/table-comparison.js";
import embedMediaParser from "./parsers/embed-media.js";
import carouselFeatureParser from "./parsers/carousel-feature.js";
import photoMosaicParser from "./parsers/photo-mosaic.js";
import signupFormParser from "./parsers/signup-form.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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
        "#Block__PageContentRow > div.paragraph-container:has(> div.grid__cell a[href*=\"/models/product/\"][href*=\"ProductID\"])"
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
        "#Block__PageContentRow > div.paragraph-container.paragraph-container--no-padding:has(> div.grid__cell a[href*=\"inventory\"])"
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
        "[id^=\"wrap_\"]"
      ],
      "style": "light, feature-row",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-2",
      "name": "feature-row-2",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row, card-left",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-3",
      "name": "feature-row-3",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-4",
      "name": "feature-row-4",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row, card-left",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-5",
      "name": "feature-row-5",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-6",
      "name": "feature-row-6",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row, card-left",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-7",
      "name": "feature-row-7",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
      ],
      "style": "light, feature-row",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "feature-row-8",
      "name": "feature-row-8",
      "selector": [
        "[id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"] ~ [id^=\"wrap_\"]"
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

const parsers = {
  "hero-article": heroArticleParser,
  "section-nav": sectionNavParser,
  "cards-product": cardsProductParser,
  "hero-banner": heroBannerParser,
  "model-filters": modelFiltersParser,
  "cards-callouts": cardsCalloutsParser,
  "cards-category": cardsCategoryParser,
  "dealer-search": dealerSearchParser,
  "tabs-specs": tabsSpecsParser,
  "columns-media": columnsMediaParser,
  "table-comparison": tableComparisonParser,
  "embed-media": embedMediaParser,
  "carousel-feature": carouselFeatureParser,
  "photo-mosaic": photoMosaicParser,
  "signup-form": signupFormParser,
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
