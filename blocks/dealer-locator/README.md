# dealer-locator

Custom **custom** block. Purpose: full dealer locator app: search panel, results list and map.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Optional config rows: Feed URL, Radius, Default Radius, Vehicle Types, Services, Default Services, Map URL. The first heading is the panel title; a picture is the initial map placeholder; other content appears below the results. Search requires City, State or ZIP and a supported nonzero radius.

Use `/winnebago/dealers.json?Group=81` for dealers/service, or `?Group=106` for rentals. On the service page author `Default Services | Service Locations` and include `Vehicle Types | Motorhomes, Towables`. Service search requires an explicit RV type; no type is silently selected. Rental and service are separate searches, not a combined filter.

The shared `dealer-data.js` adapter calls the fixed same-origin CDN read proxy anonymously, never the source dealer service. Only the exact Winnebago main EDS preview/live hosts use the public Winnebago CDN base with its allowlisted CORS response. Legacy source Feed URLs (ID 6072) remain readable for existing authored pages; their queries are translated, not fetched directly.

The proxy returns the projected source `[{Users, searchLatitude, searchLongitude, pageSize, totalUsers, totalPages, showLoadMore, results}]` envelope. Preserve source ordering, membership and total counts. Load More requests the next page and does not replace earlier results. Distances are approximate straight-line miles computed from validated coordinates, not driving distances or another radius filter.

`q`, `maxDistance`, `Group`, `vehicleType`, `model`, native type-specific service flags and supported page size restore local deep links. Model filters support one or two comma-separated three-character source codes. Successful searches update the URL; failed/unknown-location searches preserve the last valid results/map/URL. Request cancellation prevents stale responses from changing newer searches.

Valid coordinates plus empty Users mean no dealers found. Empty coordinates with `results: ZERO_RESULTS` mean the location was not found. Transport, malformed-response and pagination errors remain visible and can be retried; they never become an empty successful search. Dealer websites and telephone links use genuine source fields and safe URL schemes. There is no lead or finance submission.

Focused checks:

```sh
node --test blocks/dealer-locator/dealer-data.test.mjs blocks/inventory/inventory.test.mjs scripts/inventory-links.test.mjs
```

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
