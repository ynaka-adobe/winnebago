# listing-toolbar

Custom **custom** block. Purpose: view switch (Models / Floorplans), sort select and compare link above a model listing.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: key/value rows: Compare | link to compare page; Views | list of view names (links navigate, plain text switches the in-page model-listing; bold = active); Sort | list of sort options (Featured, Price: Low to High, ...). An unkeyed row is read as Views. Emits listing-toolbar:change { view, sort }; the compare link shows the count of floorplans selected in model-listing and passes their ids..

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
