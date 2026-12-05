# cards-product

Custom **cards** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: per card row: image cell | body cell (optional eyebrow, model name heading, optional price text or spec list, optional description, CTA links).

## Supported variations

| Variation | Option class |
| --- | --- |
| Alt | `alt` |
| Light | `light` |
| Red | `red` |
| Category lineup (with Alt) | `category` |

Use `category-models` section metadata for an `alt category` lineup. It preserves
the source category heading, square desktop image wells, taller mobile wells and
stacked actions. Spec list items can contain the authoritative fuel/length icon
images. Keep each model's inventory link model-specific.

## Universal Editor fields

N/A (Document Authoring project)
