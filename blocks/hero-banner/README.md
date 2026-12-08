# hero-banner

## Series page

`series` groups a scenic photo in the first row with a heading, subtitle and Watch
Video link in the second row. A YouTube link is a user-triggered modal with native
external-link fallback, not an autoplay background. Closing stops playback and
restores focus. Use `series-hero` section metadata. The `series.css` companion
contains only series block/section opt-ins, including its gallery and model lineup.
`series series-strip` is an image-only dealer-section strip, not a second masthead.
The masthead keeps the wide optimized poster on mobile because cover scaling needs
more pixels than the narrow viewport width.
It also anchors `series-intro` as Overview when EDS strips an authored paragraph ID.

Rhapsody uses `series rhapsody` for its left-aligned night masthead and real
YouTube Watch Video link. The photo starts behind the unchanged shared header,
as on the source. Its companion `rhapsody.css` applies only to explicit
Rhapsody block/section options: `columns-intro (rhapsody)`, `section-nav (model,
rhapsody)`, `carousel-feature (series, rhapsody)` and `cards-product (rhapsody)`.
Use `series-intro, rhapsody-intro`, `series-features, rhapsody-features`,
`rhapsody-floorplans` and `series-dealers, rhapsody-dealers` section metadata.
The introduction remains two authored cells; floorplan statistics use regular
values followed by bold labels. Keep the existing R251 destination and the
Rhapsody `model=11U` dealer feed; no linked floorplan migration is implied.

Solis uses `section-nav (model, series)` with four section anchors plus brochure
and inventory actions. Download Brochure continues to the official page's real
information-request form; it does not simulate submission or bypass it with a PDF.
Shop Inventory preserves the three-model query; the current demo snapshot has no
Solis stock. Gallery fragments and the existing dealer proxy remain unchanged.

Revel uses `series revel` block options and `series-*, revel-*` section styles
for its scenic right-aligned hero, gallery, features and two-model lineup.
`media-tabs (series, modal, revel)` retains the existing gallery fragments and
opens their video in a dialog. Inventory keeps the source's `model=Revel` query;
the dealer feed remains `model=15B`. Brochure requests continue on the official
Revel Series page. The reference's single campsite photo strip is retained;
the newer live source also has a second driving strip. On narrow screens the
hero title stays below the unchanged header rather than inheriting the source's
partially obscured title.

The introduction body sets its 16px text size on the paragraph because EDS
flattens unstyled inline spans during authoring-source conversion.

Factory Service Center opts into `factory-service` blocks and `factory-*`
section styles. Specials and service prices use native accordions, Services
uses icon cards rather than navigation, and the existing inline video/map and
appointment/FAQ destinations are preserved. This styling does not change forms
or their submission wiring.
The page-scoped stylesheet uses the original Berthold bold face from
`fonts/BertholdAkzidenzGrotesk-Bold.otf`; other pages neither apply nor request
this face. Keep the source font's licensing requirements with the existing
Winnebago font assets.

The opening homepage headline hero followed by a cards-promo block uses the
source's 120px desktop text inset (1200px and wider), without changing other
headline heroes or the existing photo crop.

Custom **hero** block. Purpose: hero.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: background image (or a video link for a background video) + title + subheading + CTA.

## Supported variations

| Variation | Option class |
| --- | --- |
| Dark | `dark` |
| Dark 2 | `dark-2` |
| Dark Grey 2 | `dark-grey-2` |
| Grey | `grey` |
| Dark Grey | `dark-grey` |
| Slim | `slim` |
| Centered | `centered` |
| Center | `center` |
| Model (with Grey) | `grey model` |

`grey model` preserves the ARKA model hero's title/subtitle placement and photo
crop. Author a desktop background picture in the first row's first cell and an
optional mobile background picture in its second cell; the mobile picture is
shown below 768px. Keep the title and subtitle in the following row. Use static
media URLs instead of the original site's dynamic `GetImage.ashx` endpoint,
whose image import failed on ARKA. On desktop the opening hero extends behind
the opaque header, matching the source; on mobile it starts below the header.

## Individual Revel model layout

`revel-model.css` applies only to the authored `revel-model` block options and
`revel-model-*` section styles on `/models/revel-series/revel`. It preserves
the source hero, two-column introduction, colour band, gallery, feature
carousel and two floorplan cards without changing the Revel Series page.
The colour block uses the opt-in `heading` variation to retain the source
selected-colour heading. Source disclaimer breaks and superscript line boxes
are preserved in the feature copy.
Use separate paragraphs for disclaimer breaks and CSS padding before the
intro actions; EDS removes empty authoring paragraphs and spans.

The model navigation targets `#overview`, `#gallery`, `#key-features` and
`#floorplans`; inventory is filtered with `/inventory?model=Revel`.
Download Brochure hands off to the original model page's brochure request,
not an undocumented PDF bypass. Preserve the fresh quote destination or
embedded Forms markup and the dealer model `15B`; this layout does not
implement or submit quote forms. Authoring changes must be reconciled with
fresh DA source, never uploaded from the optimized local preview fixture.

## Elora / Resa family layout

`elora-resa.css` is scoped to the `elora-resa` block options and section
styles on `/models/elora-resa-family`. Keep both source hero images in the
first image cell, desktop first and mobile second. The colour block uses
`heading`; each of its three rows needs a real colour view and swatch image.
The gallery retains nine exterior and nine interior photos, plus its video.

Use CSS spacing rather than empty authoring paragraphs. Keep the
hero caption as paragraph text; EDS removes `<small>`, so caption typography
is applied directly to its paragraph. Use original image files instead of
dynamic image-handler URLs when EDS cannot ingest those renditions.

Preserve the fresh quote wiring, five feature slides, 19DC/19KC facts and links, and dealer model
filter `10H,70H`. Download Info Sheet hands off to the official page's
request flow; it does not bypass that flow or implement a new local form.
Reconcile fresh DA authoring before any approved publication; never upload
the transport-derived local preview.

## EKKO Series layout

`ekko.css` is scoped to the `ekko` block option and `ekko-*` section styles
on `/models/ekko`. Preserve the original hero and four feature photos,
bold hero caption, alternating desktop rows and stacked mobile rows.
Empty source headings and paragraphs are represented by CSS spacing.

Keep the two model cards and their original `GroupID=GROUP274` links,
the `ChooseYourEKKO` target, source floorplan-link accessible name and
superscript winter-use disclaimer. Preserve the existing descriptive
screen-reader context on View Details links. This series page does not
add model-detail pages, a gallery, a dealer block or a form.
Reconcile real DA authoring before approved publication; local fixtures
move authored metadata to the document head and are never DA uploads.

## Access layout

The existing `/models/access` page uses the `access` option with `hero-banner
(series)`, `section-nav (model, series)`, `columns-intro`, `color-selector
(heading)`, `media-tabs (series, modal)`, `carousel-feature (series)` and
`cards-product`. Separate them with `access-hero`, `access-nav`, `access-intro`,
`access-colors`, `access-gallery`, `access-features`, `access-floorplans` and
`access-dealers` section styles. The `access.css` import is page-scoped and does
not change other model layouts.

Retain the Single Axle/Tandem Axle labels and corresponding exterior views,
six photos in each gallery, six feature slides and all twelve floorplans in
their authored order. Use the verified public source originals for unavailable
private colour assets and unstable rendition URLs. Keep floorplan facts,
stock artwork and local detail links intact; this variation does not migrate
the linked detail pages.

The tagline uses its original 24px inline text. Keep the price and 12px italic
disclaimer in the same paragraph, separated by two line breaks. Feature
descriptions containing a second disclaimer paragraph retain their unpadded
first paragraph rather than applying the single-paragraph card spacing.
Page-local font aliases load the existing brand faces even on a first mobile
visit, where the global font stylesheet is not requested.

Preserve the exact fresh quote/Forms markup, dealer filter `11B` and metadata.
Inventory uses `/inventory?model=Access`; Download Brochure honestly hands off
to the source request flow. Reconcile real DA authoring before approved
publication and never upload the local transport fixture.

## Micro Minnie layout

The existing `/models/micro-minnie` uses `micro-minnie` block options and
matching `micro-minnie-*` section styles for its hero, navigation, intro,
colour band, gallery, features, floorplans and dealer section.
The page-local font aliases use existing brand assets without relying on the
global font stylesheet being loaded on a first mobile visit.

Keep the hero's source artwork and caption `strong` wrapper, and the tagline
in a paragraph. Preserve the separate price and disclaimer paragraphs; the
price's bottom spacing represents the source's empty rich-text paragraph.
Use `color-selector (heading, show-single, micro-minnie)` to retain the real
White swatch, original exterior cutout and selected-colour heading.

Retain six exterior and six interior photos, five feature slides and eleven
floorplans in their authored order, including all facts, three New badges,
dealer-stock artwork and original local detail links. Do not migrate linked
floorplan pages as part of this layout variation.

Preserve fresh quote/Forms markup, dealer filter `11M`, later sections and
metadata. Inventory filters to Micro Minnie; Download Brochure hands off to
the official model request flow without inventing a form or PDF bypass.
Reconcile real DA authoring before approved publication. Never upload the
transport-derived local preview fixture.

## Thrive layout

The existing `/models/thrive` uses the `thrive` block option and matching
`thrive-*` section styles for its hero, navigation, intro, colour band,
gallery, floorplans and dealer section. Its page-local aliases load existing
brand fonts independently of the global first-visit mobile font behavior.

Keep the source campsite/awards artwork and hero caption `strong` wrapper.
The hero Watch Video and introduction's documentary link use the real
`M5807cBoj5o` video; the hero reuses the existing series video dialog.
Preserve separate price and disclaimer paragraphs with the source's blank
paragraph represented by price spacing. `color-selector (heading, show-single,
thrive)` retains the actual White swatch and exterior cutout.

Retain Exterior/Interior/Video gallery tabs, all nine floorplans in authored
order, their facts, three New badges and local detail links. Thrive has no
feature carousel. Preserve fresh quote/Forms markup, dealer filter `11U`,
later sections and metadata. Inventory filters to Thrive; Download Brochure
hands off to the official model request flow without inventing a form.

Reconcile real DA authoring before approved publication. Never upload the
transport-derived local preview fixture.

## Universal Editor fields

N/A (Document Authoring project)
