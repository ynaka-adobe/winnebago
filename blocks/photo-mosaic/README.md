# photo-mosaic

Series media tabs can enable the existing lightbox on each photo through
`enableGallery`. The selected photo opens first; the existing arrow keys,
previous/next controls and native Escape close remain available.

Custom **cards** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: rows of picture cells; every picture becomes a tile in an edge-to-edge grid; optional text cell becomes the preceding tile caption.

## Supported variations

- default: edge-to-edge photo grid (2-up mobile, 3-up desktop).
- captioned (automatic when a caption holds a heading + text): horizontally scrolling image cards.
- `categories` (added by the JS when every caption is a short plain label, e.g. product gallery `picture | Exterior`, `picture | (empty)`, …, `linked picture | Video`, `linked picture | 360`): a labelled row starts a category and the unlabelled rows after it join it. Each category is one full-bleed tile (its first photo, a white icon for Exterior / Interior / Video / 360 from `icons/`, a red pill label). The label opens the category in a lightbox dialog; a linked picture (YouTube, Matterport) opens in the lightbox frame.

## Universal Editor fields

N/A (Document Authoring project)
