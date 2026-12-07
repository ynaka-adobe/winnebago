# hero

An authored hero contains a picture followed by the page heading in one cell.
The default variation also supports automatic picture/H1 grouping.

For an RV category, author `hero (category)` with an H1 and use
`category-hero` section metadata. The category variation keeps the source
viewport-height image and overlapping red title without changing default heroes.
An ungrouped H2 is not automatically promoted into a hero.
The category layout also handles EDS wrapping the picture and heading together in a
paragraph; that transport wrapper must not constrain the photo or add a bottom gap.

## Minnie Winnie

The existing `/models/product/motorhomes/class-c/minnie-winnie` page uses an
authored `hero (minnie-winnie)` with a picture and H1 in the same cell. Its
page-local stylesheet loads through `hero.css`; default and category heroes are
unchanged. Do not apply this variation to Minnie Winnie NPF or the Minnie trailer.

Use section styles `minnie-winnie-hero`, `minnie-winnie-nav`,
`minnie-winnie-intro`, `minnie-winnie-tools`, `minnie-winnie-related`,
`minnie-winnie-life` and `minnie-winnie-dealers`. The navigation, callouts, related
product cards and five-tile `cards-category (mosaic)` also carry `minnie-winnie`.
Keep the intro, stock notice, MSRP and two action paragraphs in their source order.

The five product tabs retain `ProductID=PROD690` and hand off to the original
site; this variation does not migrate the generic tab pages. Quote and brochure
links honestly hand off to the original Minnie Winnie request flows. Previous
Models is a label plus a list of historical URLs, using the existing keyboard
disclosure. Preserve the dealer feed's model `103`, metadata, source artwork,
related-product identities and authored copy when updating the page.
