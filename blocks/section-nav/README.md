# section-nav

Custom **custom** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one link per row (or several links in one cell); bold or current-page link is active.

## Supported variations

- default: product tab bar (Shopping Tools | Floorplans | ...). Equal-width centred items with 1px #757575 dividers. The bold (or current-page) item is the active tab, shown red and bold. On mobile the bar scrolls sideways.
- `links`: category switcher (Class A / Class C / Travel Trailer). UnitedSans-Heavy navy links with a 2px charcoal underline. The JS adds it automatically when no item is active.
- `text`: added automatically when the rows contain no links. Rows show as a plain stacked list.
- `options` (with `text`): added automatically when the first plain-text row ends with a colon and another row is bold (dealer directory `Include:` / **Motorhomes** / Towables). It shows as a grey bar with the label and radio-style options, and the bold option is checked. The bar is for display only.
- `model`: explicit full-width model-section navigation, with uppercase 16px
  labels and no category underline or dividers. Links stack on mobile and form
  a row at 900px and wider. Author actual same-page `#id` targets; Overview
  resolves to the intro block when an explicit heading ID is absent.
  Non-anchor links are actions: black text, placed at the far right on desktop
  and after the section links on mobile. Use an authoritative document or
  request URL, never a placeholder or simulated submission. A direct PDF link
  does not reproduce a source site's gated brochure-request form.

## Universal Editor fields

N/A (Document Authoring project)
