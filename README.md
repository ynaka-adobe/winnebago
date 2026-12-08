# AEM Block Collection

This project provides a foundation for starting an AEM Edge Delivery Services project. It includes many common blocks and features a project might need.

## DA compatible

This specific repo has been _slightly_ modified to be compatible with DA's live preview.

## AEM Forms Universal Editor

The licensed Adaptive Forms runtime and editor support are selectively vendored
from `adobe-rnd/aem-boilerplate-forms` revision
`2e68e4c2d39082d594dbeba4177d049fbe98ebd9`, following the same-author Hitachi
integration. The Adaptive Forms block requires an AEM Forms Edge Delivery
Services enterprise license; see `blocks/form/LICENSE`. The existing DA root
mountpoint is unchanged.

The repository-served `paths.json` uses the legacy flat mapping format, exposing
only `/content/forms/af/` under `/forms/`. The form's AEM Edge Delivery
configuration must select this repository, the `main` branch, this mapping URL,
and `auxiliaryScripts: module:scripts/editor-support.js`. Do not replace the DA
mountpoint or substitute the Configuration Service's nested `paths` format.

Form components are merged from their source JSON files with `npm run build:json`,
preserving the existing DA component models and filters. The runtime supports
both document-based sheet forms and Adaptive Forms definitions. Existing
two-link sheet forms retain their direct submit endpoint and `{ data: ... }`
payload without the submission-service identifier. Their confirmation settings
still require verification.

Confirm each actual `/content/forms/af/<name>` resource in AEM before adding a
form-specific mapping. Names with repeated hyphens can require an explicit
mapping to a normalized `/forms/<name>` URL, placed after the folder mapping.
A mapping HTTP 200 does not verify the editor, form rendering, or submission.
Validate the authenticated UE canvas and save/preview flow, then the configured
submit action independently. Deploying this code does not publish an AEM form,
change its business submission settings, or publish a DA embed.

## Demo privacy and analytics

The demo uses a first-party Privacy Settings drawer, not the production
Winnebago Usercentrics CMP or a legal-compliance certification. Essential storage
remembers choices for up to 180 days. Functional consent controls the existing
first-party demo-profile persistence; Analytics consent controls GA4
`G-S2JFE1LDXJ`. Functional services default to off. Save Settings accepts only the
selected services; closing an undecided dialog saves essential-only preferences.
The persistent bottom-left fingerprint button and footer's Privacy Settings
control reopen the drawer for changes or revocation.

Google Analytics starts immediately for new visitors under this demo's default-on
policy, only when the preference record is genuinely absent and storage is
readable/writable. This is not an affirmative opt-in. The banner shows Analytics
on and explains how to opt out; Functional remains separately off by default.
Valid saved opt-outs are preserved. Malformed/expired records and storage failures
fail closed, never become default permission. Deleting a known choice in another
tab does not re-enable Analytics in an already open document. Closing a fresh
banner without saving opts out. This is a demo policy, not a legal-compliance claim.

Google's tag loads only with Analytics permission and only on
`winnebago.xsc.demo.adobe.com`, never local or EDS preview hosts.
It sends one manual page view per document, with query strings, fragments, and
referrers omitted.
Analytics cookies are scoped to the demo hostname and expire
after 30 days. Revoking consent disables the measurement ID and removes its
host-scoped analytics cookies. No production GTM, advertising, Google signals,
user-provided data, or automatic form tracking is enabled by this integration.

Keep Enhanced measurement, Google signals, user-provided data collection, and
Ads personalization disabled in the GA4 stream/property configuration. Also
disable automatic event detection and user-provided data collection in the
Google tag's configuration; these are separate settings. Client configuration
alone cannot reliably disable server-enabled automatic tracking.
Changes to these files require a separate code deployment; restoring homepage
content does not deploy analytics automatically.

## Google Analytics Insights

Open **Insights** in AEM Sidekick or add `?insights=1` to a site page. This is a
SureSmile-style live-session booklet, not a Google Analytics reporting API
dashboard. Opening it does not grant consent. Within an activated Insights
session, Functional consent starts local recording automatically, including
when enabled in Privacy Settings. Recording continues across navigation and
reloads in the same tab, whether the booklet is open or closed.

The booklet shows browser-reported information, demo audience context,
components at least 10% visible, safe link categories, scroll milestones, and
the site's own GA loader/page-view queue notifications. The booklet's local
observations never become GA events; the separately consented shopping rules
below record Owner-to-Upgrader transitions. Queued, loader loaded, and Google report
processing are distinct; collection and reporting receipt are unknown to the
tool. **Open Google Realtime** links to the actual account report, which may
require Google sign-in.

CDN city/country require a separate **Show coarse CDN location** click. The
existing private/no-store endpoint is used with credentials omitted; IPs,
coordinates, user IDs, cookie values, form text, URL queries, and fragments are
not displayed or retained. Location is cleared when the booklet closes.

Local buffers are in memory: at most 200 watched blocks, 60 component summaries,
30 link summaries, 40 local activity entries, and 30 GA observations. Counters
are per document, not aggregate GA metrics. Scroll depth and its milestones reset
to zero on every page view, including navigation, reload and cached-page restore.
A page that is not yet scrollable does not count as fully scrolled. Returning
toward the top, changing a fragment or reopening the booklet on the same page
does not lower its observed maximum. This reset leaves click history and the
tab-session journey intact. Automatic layout changes and browser-restored scroll
positions do not count until a trusted page interaction (pointer, keyboard,
wheel or touch); interacting only with Insights or Privacy Settings does not
enable page-scroll sampling. **Session journey** retains up to
40 trusted link activations in tab-session storage, only with Functional
consent and Insights activation. It shows safe source/destination page categories,
time, and approved public labels; other labels become **Site link**. Deep paths,
query strings, fragments, form links/values, arbitrary link text, and menu-only
controls are omitted.
Activation and the journey continue without `insights=1` on every destination,
including when the booklet is closed. **Clear** erases just the journey;
**Stop and clear session**, consent withdrawal, or `?insights=0` clears the session
and stored journey. Restoring a cached page checks the latest consent/pause state
and tab journey instead of reviving stale records. Storage failures are reported;
local observations can continue in this document, but continuation/cleanup cannot
be guaranteed while storage is inaccessible. The journey itself sends no Google
click events; the separate classification rules below may queue an interaction.

**Stop and clear session** also pauses recording across navigation and reloads;
**Resume local session** explicitly restarts it. Consented activation and
continuation initialize before page content becomes navigable, so fast successive
trusted links are captured.

Insights JavaScript/CSS and observation listeners load only after explicit
activation or a consented tab-session continuation. They do not activate on
unrelated visits just because Functional is enabled. The production GA4 setup,
ads settings and preview-host exclusion are unchanged.

### GA demo persona audiences

With Analytics consent, an explicitly selected demo persona adds the user
property `demo_persona` to the existing page view: `shopper`, `owner`, or
`upgrader` (the site's `lifecycle` audience). Stored choices also require
Functional consent. City simulations, default/reset, and invalid choices clear
the manual property when no section-interest rule applies. No location or identity
is sent.

The GA property has a user-scoped **Demo persona** custom dimension and matching
**Shopper**, **Owner**, and **Upgrader** audiences. A same-document change applies
to the next recorded GA interaction; the Persona tool normally navigates and
produces the next consented page view. Local reset or consent withdrawal does not
instantly remove server-side audience membership.

### Section interest and ordered shopping transitions

With Analytics consent, successful navigation to `/owners` or its descendants
classifies interest as `owner`; `/discover` and descendants classify as `shopper`.
Exact route boundaries, the document's canonical URL, and error-page/status guards
are required. Opening a menu, a prevented section link, or a similarly named route
does not qualify.

The most recently entered qualifying section overrides the analytics value of
an explicit demo persona, without changing the EDS Persona tool or personalized
content. Classification is remembered only in this tab while Analytics is allowed,
until reset, withdrawal, or tab closure; no Functional permission is repurposed.
The classification and its local source/lifetime are shown in Insights.

Only a current **Owner** (explicit demo choice or Owners-section interest) becomes
**Upgrader** on a real pointer/keyboard click to the site's `/inventory` shopping
links or a link in **Shopping Tools > Find Your Next RV**. Other users and other
navigation groups do not qualify. The Upgrader result survives the resulting
navigation, including a Discover destination; the next successful qualifying
page entry replaces it, including a sibling page within that same section.
Reset clears the tab state; remaining on an actual
Owners/Discover page still qualifies for that section's interest.

Ordinary same-tab site navigation carries the classification into the existing
destination page view, without a second click event or navigation delay.
Clicks without a next same-tab site page view queue a consented
`demo_classification_change` event with
`demo_persona=upgrader` set first. Its only event fields are the destination
measurement ID and the existing sanitized page location/title/empty referrer:
no clicked URL, link text, or additional user trait. This recorded interaction is
needed for same-page/external links that produce no next site page view.
Navigation is never delayed or prevented for analytics. Queueing on an external
same-tab departure cannot guarantee dispatch before unloading; a later site
interaction still receives the retained classification. New tabs, downloads,
modified clicks and same-page anchors retain their normal behavior. A cached
Owners/Discover page's actual reentry uses this classification event rather than
duplicating that document's page view.
Storage failure is reported and limits continuity to the current document.
These are browsing-interest classifications, never verified RV ownership.
Existing GA custom dimension and audiences use the same three wire values.

## Getting started

### 1. Github
1. Use this template to make a new repo.
1. Install [AEM Code Sync](https://github.com/apps/aem-code-sync).

### 2. DA content
1. Browse to https://author.aem.live/start.
2. Follow the steps.

### 3. Local development
1. Clone your new repo to your computer.
1. Install the AEM CLI using your terminal: `sudo npm install -g @adobe/aem-cli`
1. Start the AEM CLI: `aem up`.
1. Open the `{repo}` folder in your favorite code editor and buil something.
1. **Recommended:** Install common npm packages like linting and testing: `npm i`.

### Linting

Run `npm ci` and `npm ci --prefix plugins/experimentation` to install the locked
dependencies for the site and the experimentation plugin's tests, then run
`npm run lint` (the same check used by CI). The distributed, minified Adobe Target
SDK is excluded; the maintained Target loader and all other JavaScript remain linted.
The DA SDK's browser URL is recognized as an external module. Marketo's stylesheet
also permits the `mkto...` class names emitted by its external Forms SDK; other
class names still follow the standard kebab-case rule.

### GenAI in Sidekick

The **Generate with AI** plugin uses Adobe's hosted AEM Generate Variations
Sidekick client, as in the Suresmile example. It is available on EDS **preview**
pages, including DA-authored paths without a `.docx` suffix; live and production
pages are unchanged. Install/configure AEM Sidekick for the new repository, open
its preview page, and click **Generate with AI**. The client loads on first click
and uses the current page URL, not a Suresmile or template-specific URL.

Registration is in `tools/sidekick/config.json`; `scripts/scripts.js` imports
`tools/sidekick/aem-genai-variations.js`, which handles both Sidekick generations.
Run `node --test tools/sidekick/aem-genai-variations.test.mjs` to check registration,
delayed Sidekick initialization, duplicate clicks, and load-failure retry.

Deploy these Git changes through AEM Code Sync before expecting the updated
button on a hosted site. Generation requires network access to
`experience.adobe.com`, Adobe sign-in, and access to AEM Generate Variations.
Its authenticated generation flow must be checked with an entitled account.
This integration does not add a DA editor **Apps** entry or modify DA configuration;
DA Apps are separately managed at `https://author.aem.live/config#/your-org/your-repo`.
No DA config sync, credential copying, or customer content is needed for this
preview Sidekick plugin.

### Audiences and Persona

Sidekick **Audiences** previews the audiences declared in a page's Section
Metadata; **Experimentation** opens the existing DA A/B panel. The **Persona**
palette uses the GrandDesignRV lifecycle model: Shopper (`shopper`, persona 1),
Owner (`owner`, persona 2), and Upgrader (`lifecycle`, persona 3), plus manual city
simulations. These are demo choices, not authenticated identities or observed
customer profiles. Apply navigates once; Reset clears the override and restores
automatic selection. Preferences survive navigation only with Functional consent.

Declare `Audience: shopper | /fragments/shopper-hero` (and other audience rows)
in a section's Section Metadata. The first matching audience replaces that section
with the first section of the published variant page. Unmatched audiences or failed
variant requests retain the original content. No variants or homepage copy are
created by this integration. Use `?audience=default` for the original experience.

`mobile` and `desktop` use the 600px viewport breakpoint. Automatic
`san-francisco`, `chicago`, and `los-angeles` audiences use the existing same-origin
`/api/visitor-profile` on `winnebago.xsc.demo.adobe.com`, requiring a US CDN profile
and `Cache-Control: private, no-store`. Preview hosts support manual simulations
but do not call that endpoint. No Okta, `/auth/geo`, or new CDN configuration is
required. Ordinary pages without audience/experiment metadata do not load the
experimentation plugin or request visitor location.

Deploy the Git changes through AEM Code Sync for hosted Sidekick menus. Focused
checks: `npm --prefix plugins/experimentation test -- --reporter=line audiences.test.js city-audiences.test.js winnebago-persona.test.js`.

### DA authoring host

Repository navigation, editor links, and config/sheet links use
`https://author.aem.live/`, preserving their existing paths and fragments.
The Sidekick **Document Authoring** link uses the current repository and page.
DA API/content endpoints (`admin.da.live`, `content.da.live`) and hosted SDK,
preview, and experimentation assets remain unchanged; this is an authoring UI
link migration, not a service migration. Existing author context is still supplied
by the DA SDK or Sidekick referrer, without a hard-coded author UI origin.

Embedded live preview from the new author host still needs a live-service check:
the hosted `dapreview.js` currently only permits the old DA author origin and
development origins. Changing its download host does not change that allowlist.
Git changes alone neither migrate DA configuration nor deploy the updated links.
