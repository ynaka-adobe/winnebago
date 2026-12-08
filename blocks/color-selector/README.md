# color-selector

Custom **custom** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per colour: [swatch image] [colour name] [model image in that colour]; a row with one image uses it as the model image.

## Supported variations

`heading` renders the selected colour name as an `h4`, for model pages whose
source includes that heading in its document outline. Without the variation,
the name remains a paragraph. Both retain the live announcement and swatch
selection behavior.

`show-single` retains the authored swatch button when there is exactly one
colour, for source pages that expose that control. By default a single-colour
block renders only the image and name. Multiple-colour blocks always retain
their swatches; an empty block never gains a swatch group.

## Universal Editor fields

N/A (Document Authoring project)
