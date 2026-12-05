# hero-banner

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

## Universal Editor fields

N/A (Document Authoring project)
