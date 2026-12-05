/* eslint-disable */
/* global WebImporter */

import webFormParser from "./parsers/web-form.js";
import cardsCategoryParser from "./parsers/cards-category.js";
import accordionFaqParser from "./parsers/accordion-faq.js";
import tableComparisonParser from "./parsers/table-comparison.js";
import cleanupTransformer from "./transformers/winnebago-cleanup.js";
import sectionsTransformer from "./transformers/winnebago-sections.js";

const PAGE_TEMPLATE = {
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

const parsers = {
  "web-form": webFormParser,
  "cards-category": cardsCategoryParser,
  "accordion-faq": accordionFaqParser,
  "table-comparison": tableComparisonParser,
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
