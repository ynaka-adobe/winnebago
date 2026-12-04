# Winnebago inventory

Author an **Inventory** block with one cell containing `Winnebago dealer inventory`.
The cell is a marker, not product data. `content/inventory.html` is the DA source
shell for `/inventory`; upload its body as the DA page source and preserve its
title, description and `robots: noindex` page metadata. No other authored page is
required.

Listing: `/inventory?UserLocation=94121`. Reusable detail deep link:
`/inventory?UserLocation=94121&vehicle=003ba944-9c5e-4958-91b3-2a7f134d25b8`.
The same served EDS page handles both; there are no synthetic product routes.
Model, class, floorplan, year, dealer, state, currency, maximum price and sort
selections and result page persist in the query string and back link. Device location/radius
are intentionally ephemeral and are not retained across navigation.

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

The one-time import contains 66 new vehicles (64 ARKA and 2 Vista); it is not
national coverage or used inventory. The UI discloses this and the source
retrieval date. Additional model coverage needs a separate catalog import.
USD/CAD are explicit; price sorting and ceilings require a single currency.
No conversion or cross-currency ranking is attempted.

There is no verified ZIP geocoder. ZIP search explicitly navigates to the
original Winnebago site. Device geolocation is opt-in and enables nearest/radius
using dealer coordinates and straight-line miles, not driving distance or ZIP
distance. No location is stored. Dealer inquiry navigates to the preserved
original vehicle page; no demo lead submission or checkout is fabricated.

## Preview and checks

From the worktree root:

```sh
python3 tools/inventory-preview.py --port 3000
node --test blocks/inventory/inventory.test.mjs
npx eslint blocks/inventory/inventory.js blocks/inventory/inventory-data.js blocks/inventory/inventory.test.mjs
npx stylelint blocks/inventory/inventory.css
```

Open `http://localhost:3000/inventory?UserLocation=94121`. The local-only
preview server serves this worktree's code and authored page, proxies the live
catalog/media through the public Winnebago CDN, and uses the existing EDS nav
and footer. It never writes DA or CDN configuration. The hero image is the
source inventory page's `Library-header-V2.jpg`; all product images remain live
catalog URLs.

Deployment requires separate approval: integrate any new remote EMA changes
without overwriting them, push code through existing Code Sync, upload only
the new inventory DA source, then preview/publish `/inventory`. Verify both the
listing and a direct `?vehicle=` link on the public CDN. Do not upload existing
header/footer or change global styles.
