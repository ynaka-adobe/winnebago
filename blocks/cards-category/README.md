# cards-category

Custom **cards** block. Purpose: category-tiles.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: per card: thumbnail image + linked label.

## Supported variations

| Variation | Option class |
| --- | --- |
| Alt | `alt` |
| Tall | `tall` |
| Model finder | `finder` |

The `finder` variation is for the model landing pages, not RV-class hero pages.
Author each row with an image cell and a cell containing its heading and Explore link.
The link remains visible at rest and on keyboard focus; mobile tiles scroll horizontally.
One, two, three, or four rows share the same 347px photo height.

Place the heading and block in a section styled `category-finder`. Use the comma-separated
Style value `category-finder, finder-spaced` for the motorhomes/towables landing-page inset.
Keep the catalog/filter blocks together
in the following section styled `category-catalog`, so the existing sidebar coordination
is preserved. The existing Roboto regular font is used only for finder Explore links.

## Universal Editor fields

N/A (Document Authoring project)
