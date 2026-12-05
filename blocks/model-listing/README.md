# model-listing

Custom **custom** block. Purpose: filterable, sortable results grid of floorplans (default) or models, with compare selection and load more.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: optional config rows (Source = JSON sheet link, Page Size, Load More label, Compare label) + one row per card: image cell | body (heading name, type / description / Starting at $price paragraphs, CTA link) | optional specs cell (Key: Value lines shown on the card, e.g. Sleeps: 3, Length: 15 ft 11 in) | optional hidden filter-tags cell (Key: v1, v2 lines, e.g. Class: Class A, Bed Type: Queen). Filters via model-filters:change, sorts and switches Models/Floorplans view via listing-toolbar:change, emits model-listing:compare..

## Supported variations

| Variation | Option class |
| --- | --- |
| Models | `models` |

## Universal Editor fields

N/A (Document Authoring project)
