# dealer-search

Custom **custom** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: optional heading/intro rows + key/value config rows (Feed URL, Locator URL, Label, Button, Link Text); renders one required field q (City, State or ZIP) + submit + dealer locator link.

Use `/winnebago/dealers.json?Group=81&model=10L&dealersPageSize=3` for the Forza model box, with each model's actual source code(s), not a hardcoded dealer list. The shared dealer adapter restores legacy model parameters retained only in imported `/default-aspx` anchor text. It does not rewrite unrelated links or request source endpoints.

Lookup shows up to three genuine dealers with the upstream total. The local full-locator link and native form preserve q, radius and model context; an existing `maxDistance` query overrides the 650-mile default. Errors remain visible with a usable full-locator link, rather than silently navigating away or pretending there are no dealers. No lead/finance submission is connected. See the dealer-locator README for the response/error contract and focused tests.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
