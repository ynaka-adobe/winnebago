# Winnebago inventory

Author an **Inventory** block with one cell containing `Winnebago dealer inventory`.
The cell is a marker, not product data. `content/inventory.html` is the DA source
shell for `/inventory`; upload its body as the DA page source and preserve its
title, description and `robots: noindex` page metadata. No other authored page is
required.

Listing: `/inventory?UserLocation=94121`. Reusable detail deep link:
`/inventory?UserLocation=94121&vehicle=003ba944-9c5e-4958-91b3-2a7f134d25b8`.
The same served EDS page handles both; there are no synthetic product routes.
Model, class, floorplan, year, dealer, state, currency, maximum price, ZIP radius,
sort and result page persist in the query string and back link. Device location
and its radius are intentionally ephemeral; reload/back restores ZIP-centered search.

Source-host and relative `/inventory` and `/inventory/detail` browsing links,
including the source's legacy `Default.aspx?ID=22320&inventoryId=...` route, are
normalized to the local shell by `scripts/inventory-links.js`, before main
decoration and after asynchronous block loading (including DA header/footer).
Search results and Target-rendered content use the same normalization.
`inventoryId`, `ModelName`, `DealerId` and case variants map to the supported
vehicle/model/dealer/location/radius parameters. Dealer IDs resolve against the
imported records; unavailable filter values remain selected with an explicit
snapshot label and produce no matches, rather than silently showing all vehicles.
Other hosts, catalog JSON/media and unrelated paths are not rewritten.

## Live data contract

Fetch only same-origin `/winnebago/inventory/index.json?offset=0&limit=100`,
following `total`/`offset` pagination, and then each indexed UUID's `.json`.
Requests are GET, anonymous and bounded to six concurrent vehicle requests.
No browser token, source inventory API, copied product list, or new import.
All records are loaded because the index lacks class, address and coordinates.
Failures reject the load visibly; incomplete data is not reported as complete.

Records use `custom.sourceRecord` for specifications/dealer coordinates,
`price.final`/`price.currency`, `images[].url`, and
`custom.dealerInquiry.sourcePageUrl`. Relative `./media_*` resolves against the
delivered record URL, never Parker or the original image host. Only same-origin
scoped media and HTTPS `www.winnebago.com` inquiry links are accepted.
Descriptions render as text, not executable HTML. An absent/failed photo shows
a placeholder; an absent/zero/invalid price says to contact the dealer.
Vehicle images use the existing EDS `width`, `format=webply` and `optimize=medium`
delivery parameters, verified on the live catalog proxy. Responsive `srcset` and
context-specific `sizes` cover cards, the detail gallery and the contact preview.
Keep their sizes in sync with the corresponding CSS grid widths.

The one-time import contains 66 new vehicles (64 ARKA and 2 Vista); it is not
national coverage or used inventory. The UI discloses this and the source
retrieval date. Additional model coverage needs a separate catalog import.
USD/CAD are explicit; price sorting and ceilings require a single currency.
No conversion or cross-currency ranking is attempted.

US ZIP search runs on this demo, including initial `UserLocation=94121`, using
`https://api.zippopotam.us/us/{ZIP}`. The official
[postal-code endpoint documentation](https://docs.zippopotam.us/docs/v1/)
defines country/postal-code lookup. Actual `94121` response and browser CORS were
verified; the service supplies `Access-Control-Allow-Origin: *`, place name,
state abbreviation, latitude and longitude without a key. Only the five-digit
ZIP is sent; fetch omits credentials and referrer. Product data still comes
exclusively from the same-origin Edge Commerce catalog.

The resolved ZIP center enables real straight-line radius and nearest sorting,
not driving distances. The initial default is nearest with any radius;
`?UserLocation=94121&radius=100&sort=nearest` restores a 100-mile search. A ZIP
lookup has a 10-second timeout. Invalid/not-found/unavailable lookups show an
explicit error and preserve the previous valid center, results and URL. Newer
ZIP/device requests supersede older ones; stale callbacks cannot change state.
On an initial lookup failure, the UI explicitly shows the snapshot without
distance filtering and allows retry by submitting the ZIP.

Device geolocation remains opt-in. The active center is always identified;
device coordinates are not stored or put in URLs. Canadian dealer vehicles
remain searchable from a US ZIP, but Canadian postal-code geocoding is not
implemented. **Contact Dealer** and **Request Dealer Quote** open a native modal
flyout with the selected Edge Commerce vehicle, currency-correct price and actual
dealer name/address. The owner explicitly chose **demo-only**: it has no
personal-data fields, form submission, live offers, appointments, finance or
credit tools. It is visibly labeled as a preview; it does not load Rollick,
Aimbase or vendor tracking, and does not claim to be powered by a connected SDK.
Escape/Close restores focus and body scroll; a native dialog with a tab-boundary
guard keeps keyboard focus in the flyout.
The catalog has no structured dealer phone or email, so neither is fabricated.

The original site loads `https://widget.rollick.io/oem/winnebago` and calls
`rollick.getQuote({ inventoryId }, { dealerId, zip, country, module: 'request-a-quote' })`
after `rollick.widgetReady`. Here `dealerId` is the record's **DealerNumber**, not
its source **DealerId** (example: `2773`, not `2204`). The public production tenant
also enables prequalification/payment and initializes tracking; the module argument
selects an initial tab, not a proven finance-disable switch. Public script access
does not establish authorization for the demo domain or sandbox operation.
A genuine embed requires vendor-approved domain/module configuration and explicit
owner approval before any real lead integration. The SDK also re-resolves the
selected inventory through Rollick's own service; it is not an Edge Commerce
renderer. Source inquiry URLs remain provenance in the record, not navigation
or silently rewritten self-links. The shared normalizer reserves
`data-inventory-inquiry` for explicitly enabled genuine inquiry exceptions.

## Preview and checks

From the worktree root:

```sh
python3 tools/inventory-preview.py --port 3000
node --test blocks/inventory/inventory.test.mjs scripts/inventory-links.test.mjs
npx eslint scripts/inventory-links.js scripts/inventory-links.test.mjs scripts/scripts.js scripts/aem.js blocks/search/search.js blocks/inventory/inventory.js blocks/inventory/inventory-data.js blocks/inventory/inventory.test.mjs
npx stylelint blocks/inventory/inventory.css
```

Open `http://localhost:3000/inventory?UserLocation=94121`. The local-only
preview server serves this worktree's code and authored page, proxies the live
catalog/media through the public Winnebago CDN, and uses the existing EDS nav
and footer. It never writes DA or CDN configuration. The hero image is the
source inventory page's `Library-header-V2.jpg`; all product images remain live
catalog URLs.

The hero is delivered as WebP (1920x600, 187,500 bytes), with a 960x300
variant (59,784 bytes) for 1x screens below 600px and the full image at 2x.
Both preserve the original sRGB profile and center/cover crop; loading remains
an immediate CSS background, not lazy-loaded. Encoded with `cwebp -q 87 -m 6
-sharp_yuv -metadata icc` (plus `-resize 960 0` for mobile).
The JPEG is retained only as the encoding source, not a rendered fallback:
the EDS `width`/`format` optimization query does not transform this Git asset.

The published shared `head.html` preloads the matching hero at high priority on
listing URLs only, not on detail, home or model pages. The block returns its
styled loading shell immediately; `aria-busy="false"` signals completed vehicle
and ZIP loading. Initial filters/results are inserted together after location
resolution, and the shell reserves a viewport so the footer cannot flash above
pending results. Inventory pages discover the existing swap fonts during eager
loading rather than after all records. The critical brand stylesheet is
preloaded, not deferred: its original import remains the single application
point, preserving cascade, no-JS styling and compatibility with cached heads.
Listing pages also preconnect anonymously to the existing ZIP service; this
opens a connection only, without ZIP, vehicle data or credentials in the hint.
Shared nav/footer loaders try their existing DA root routes first, retaining
the `/content` fallback for file-based previews without a routine live 404.

Deployment requires separate approval: integrate any new remote EMA changes
without overwriting them, push code through existing Code Sync, upload only
the new inventory DA source, then preview/publish `/inventory`. Verify both the
listing and a direct `?vehicle=` link on the public CDN. Do not upload existing
header/footer or change global styles.
