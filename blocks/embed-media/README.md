# embed-media

Custom **embed** block. Purpose: video embed: poster image with play button and duration, or an inline YouTube/Vimeo/mp4 player.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one cell: optional poster image, video link (YouTube, Vimeo or .mp4), optional caption text such as a duration.

## Supported variations

| Variation | Option class |
| --- | --- |
| Player | `player` |
| Light | `light` |
| Red | `red` |
| Card | `card` |
| Modal | `modal` |

`modal` opens an explicitly activated poster in the existing video dialog;
closing removes the player and restores poster-button focus. A `media-tabs
(series, modal)` parent also opts its loaded gallery-fragment videos into this
behavior, without modifying those fragments. Default embeds remain inline.

## Universal Editor fields

N/A (Document Authoring project)
