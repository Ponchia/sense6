# Sense6 architecture
<!-- vale Vale.Spelling = NO -->

Lifecycle: current

This document describes the app boundaries you need when changing or
extending Sense6. Read the decision records in `docs/adr/` for the reasons
behind individual choices.

## Goals and constraints

Sense6 provides short, device-relative perception experiments without accounts
or result uploads. The design favors:

- explicit experimental and non-diagnostic boundaries;
- deterministic measurement models with browser journeys around them;
- local, validated, versioned result storage;
- useful static HTML for every localized route;
- route-level loading and enforceable bundle ceilings; and
- a small runtime with no app framework.

Consumer devices remain uncalibrated. Architecture can preserve setup evidence
and measurement bounds, but it can't turn a browser task into a clinical
instrument.

## System context

<!-- markdownlint-disable MD013 -->

| Participant | Interaction | Data boundary |
| --- | --- | --- |
| Person using Sense6 | Opens a localized route, completes an experiment, and optionally exports a journal | Answers, measurements, and journal entries stay in that browser |
| Cloudflare Pages | Serves immutable static assets and generated HTML | Processes ordinary delivery traffic outside the Sense6 app |
| Metrics Function and D1 | Accepts one allowlisted event and experiment name | Stores only coordinated-universal-time day, experiment, event, and count |
| Cloudflare Web Analytics | Production-host-only anonymous page and performance beacon | Separate provider-reported website aggregates; never receives test answers or lifecycle events |
| Maintainer | Changes source, reviews research, and deploys a verified build | Has no product endpoint for reading a person's results |

<!-- markdownlint-enable MD013 -->

## Building blocks

<!-- markdownlint-disable MD013 -->

| Boundary | Source | Responsibility |
| --- | --- | --- |
| Shell and router | `src/main.js`, `src/router.js`, `src/routes.js` | Resolve locale-aware routes, commit canonical, social, and robots metadata with one view, and dispose the previous view |
| Service contracts | `src/exams/contracts.js` | Define experiment identity, metric names, and journal-comparison policy |
| Presentation metadata | `src/exams/registry.js`, `src/exams/metadata.js` | Define concise gallery copy, experiment-only discovery descriptions with locale-safe fallback, and lazy experiment loaders |
| Protocol passports | `src/exams/protocols.js` | Freeze method versions, selectable profiles, schedule digests, stopping rules, and interpretation boundaries |
| Evidence ledger | `src/exams/sources.js` | Classify canonical sources as method, boundary, comparator, or exact Sense6 validation evidence |
| Experiment controllers | `src/exams/*.js`, `src/exams/*.d.ts` | Coordinate setup, response handling, phase changes, and results for one experiment; declarations define their checked public mount boundary |
| Result schemas | `src/exams/results/*.js` | Validate and migrate experiment-specific latest-result payloads without coupling service contracts to route code |
| Experiment views | `src/exams/views/*.js` | Produce pure markup for large landing, result, or phase views without owning runtime state |
| Domain models | `src/lib/*.js` | Implement strictly checked adaptive tracks, schedules, summaries, persistence, lifecycle behavior, and guarded state transitions |
| Shared landing views | `src/exams/landing.js` | Render repeated instrument, method, and research structures |
| Localization | `src/i18n.js`, `src/i18n/message-ids.js`, `src/i18n/catalog-audit.js`, `src/locales/` | Generate coordinated locale rows, load one catalog, translate stable shared IDs and source-keyed prose, apply locale metadata, and report catalog drift |
| Static generator | `scripts/generate-static-pages.mjs`, `scripts/static-structured-data.mjs` | Produce localized discovery HTML, structured metadata, sitemap, crawler files, and the 404 page |
| Research and interpretation | `src/research-index.js`, `src/results-repeatability.js`, `src/display-colour-guide.js` | Render annotated sources, fictional repeat-run examples and display-colour explanations through shared static/runtime markup |
| Colour context resource | `src/colour-context-explorer.js` | Demonstrate equal encoded target colours under adjustable surroundings without storing results |
| Educational resource | `src/timing-explorer.js`, `src/timing-explorer-model.js`, `src/timing-explorer-seo.js` | Render a hypothetical comparison and printable activity, validate shared example settings, and describe its published English page |
| Local journal | `src/lib/journal.js`, `src/journal.js` | Validate, store, compare, import, export, and render structured runs |
| Anonymous metrics | `src/metrics.js`, `functions/api/metric.js` | Allowlist client events and increment daily aggregate counts |
| Website analytics | `src/web-analytics.js`, `public/_headers` | Restrict the Cloudflare RUM script to the canonical production hostname and explicit CSP origins |

<!-- markdownlint-enable MD013 -->

## Restricted public-page audience measurement

`src/audience-config.js` explicitly controls the restricted measurement mode.
The default is disabled until the collector, current privacy notice and
processor arrangements are verified. Preview origins never collect data.

When enabled, `src/audience.js` records an approved public path only after the
router commits it. The shared client sends that path and an optional approved
referrer hostname, with no cookies, query strings, fragments, results or journal
content. Experiment and journal paths are excluded. The standalone teaching
resource uses the same client through `scripts/audience-resource.mjs`.

The footer offers a persistent objection control in all twelve locales. Its
single local preference also stops the anonymous D1 product counters. Do Not
Track, Global Privacy Control and unavailable preference storage suppress
measurement. The explicit `?metrics=off` inspection mode remains separate so an
ordinary objection can be reversed through the footer without collecting a
backlog. Stopping future requests cannot retract a request already received.

Active restricted mode disables the legacy Cloudflare beacon and removes its
CSP permission. Generated headers use Cloudflare's documented `no-transform`
policy to prevent automatic beacon injection. When restricted mode is disabled,
the existing canonical-host Cloudflare behavior remains. Its historic reports
remain a separate source; new measurement does not backfill missing traffic.

Privacy copy is loaded with the privacy route, while the small localized control
labels live separately. The client never enables itself from a query parameter,
preview environment or remote setting. Deployment activation is a reviewed
source change. Reports describe estimated visitors with their provider and
reporting window; daily estimates are not monthly unique people.

## Runtime flow

1. The static HTML identifies the canonical route and provides useful content
   before JavaScript runs.
2. `main.js` initializes one locale catalog and starts the router.
3. The router disposes the current mount before loading the next route module.
4. An experiment's `mount(context)` creates a lifecycle owner, installs
   abortable handlers, renders its current phase, and returns a cleanup
   function.
5. Pure domain modules generate trials and summarize answers. The controller
   presents those values but doesn't duplicate the numerical model.
6. A completed run writes its protocol passport, setup passport, quality
   evidence, and separate measurements to a validated local journal entry.
7. On the canonical production origin only, a mounted experiment landing,
   measured start, and completion each send one allowlisted aggregate counter
   with no result, setup, locale, session, or visitor data.

Render tokens prevent a slower dynamic import from overwriting a newer route.
Gallery, Tetracromia, the other experiments, About, privacy, and journal styles
load on their own route where practical.

Asynchronous audio and sharing operations also capture the owning mount and
run or operation. Navigation, changed audio setup, and restarting a completed
run retire that ownership before a pending browser promise can publish feedback.
Checking only that the route is still mounted is insufficient: a new run may
reuse the same mount.

## Route identity and loading

`src/routes.js` creates one route metadata record for the static generator and
the runtime router. A successful navigation commits the title, description,
canonical URL, Open Graph fields, Twitter fields, and indexability with the
mounted view. Journal and privacy are useful application routes but not search
landing pages, so they carry `noindex` and are absent from the sitemap; navigating
back to a gallery, experiment, or About page removes that robots directive. The
generated 404 removes canonical and social identity because it does not
represent a real route.

The Browser Timing Explorer is a separate educational resource, not an
experiment protocol. `ENGLISH_ONLY_ROUTES` limits it to its complete English
edition; it has no invented language alternates. Switching languages returns
to that locale's gallery. Its parameters describe fictional examples only,
remain separate from result storage, and are shared only through an explicit
copy-link action. It loads its own module and styles and adopts generated HTML.

The English research index, result-repeatability guide and display-colour
guide use the same standalone route boundary. Their articles are separate from
the complete translated Learn catalogs. The original Colour Context Explorer
has equal encoded target values, adjustable surrounding values, and no score
or stored result. Learn and the English gallery share one four-resource
catalog; existing English guides link to relevant resources. Static generation,
runtime metadata, sitemap, content fingerprints and route audits include their
complete English editions. Resource-specific original social previews use the
existing image generator and matching metadata.

The English Learn index and reaction-time guide link to the timing resource. Their
published modification dates include this resource addition; the existing
scientific-review dates and translation-review records remain unchanged.
The shared guide experiment entry uses a wrapping touch target and retains its
setup hint as the link's accessible description. `CONTENT_DATES.learnNavigation`
tracks English article navigation changes in metadata and the sitemap, without
advancing translated pages or visible research-review dates. The Learn hub
labels its own update separately. `CONTENT_DATES.galleryEn` similarly scopes
English gallery additions without advancing unchanged translated galleries or
the root language gateway.
`scripts/canonical-redirects.mjs` validates the authored Pages redirects against
Cloudflare adjacent-slash normalization. Generated doubled-slash aliases
were removed after they caused canonical self-redirects on 21 November 2026.
The five authored locale redirects remain. The production canary requires
direct HTTP 200 responses on representative canonical URLs without following
redirects; a successful generated build alone is not edge acceptance.

The static generator reads the Vite manifest and preloads the active route's
transitive JavaScript modules. It does not add an active-route preload to the
language chooser because that page has no selected locale route. Privacy and
journal load one supplemental locale module only when the requested locale
uses that separate copy bundle. Run `npm run build && npm run test:static` to
verify the generated metadata, 404 boundary, and preload graph.

## Data and privacy

The current design has three deliberately separate stores:

- concise versioned latest-result records in browser storage;
- the versioned, validated multi-run journal in browser storage; and
- anonymous daily aggregate counts in D1.

Latest-result readers validate the owning experiment's payload before showing
previous-run context. Udito, Riflessi, Acutezza, and Daltonia keep their guards
under `src/exams/results/`. Tetracromia writes to the validated shared journal
without a separate latest-result record.
Legacy acceptance follows actual historical producers. A migration must not
invent a missing denominator, measured eye, or protocol identity, and a newer
schema must not silently reinterpret an incompatible older measurement.

Don't merge these models. The metrics endpoint must never accept result,
setup, locale, timing, or visitor data. Journal exports become portable files
only when the person explicitly saves them. Clearing browser storage can
remove the journal; it is not a remote backup.

`src/metrics.js` owns allowed event/experiment pairs. The Pages Function accepts
only those two fields in a JSON body of at most 128 bytes, requires the
canonical production request origin and `Origin` header, and chooses the UTC
day on the server. It stores only `day`, `test`, `metric`, and `count`; there is
no public read operation. The client omits credentials and referrers, and a
failed metric request cannot block the experiment. Hosting and edge protection
still process ordinary web requests outside this application store.

Document loads, mounted experiment landings, first measured starts, and result
views are separate activity counts. Repeated navigation, reloads, and bots can
affect totals. They cannot identify unique visitors, establish a session
funnel, or demonstrate task validity. `report_downloaded` is reserved for a
future report action.

Journal imports first validate and canonicalize the file, then show additions,
duplicates, discarded additions, existing-entry evictions, and the resulting
total. The journal writes only after explicit confirmation of that preview.

Imported run identities remain exact strings in local storage and exports.
Each journal render gives rows and baseline options fresh opaque tokens and
resolves actions through its current token registry. Focus snapshots retain
the underlying run identity across replacement. HTML parsing therefore cannot
normalize an imported identifier into a different run's identity.

Each journal entry defaults to the immediately preceding earlier run from the
same instrument. A person can select another earlier run; its date, scope, and
comparison status identify the chosen baseline. Selection exists only in the
mounted journal, and deletion or import reconciles it against the current
entries. The comparison model remains authoritative for method, scope, setup,
and measurement compatibility. Selecting a different baseline cannot override
those guards or turn a difference into evidence of improvement.

Visible explanations use the exported protocol-field schema and each
experiment's setup contract. Repeated translated explanations appear once,
with distinct wording for recorded eye coverage. Comparison status, raw reason
codes, and measurement deltas remain owned by the comparison model.

Filtering retains the total saved-run count. A filter with no matching entries
shows a scoped message and an All instruments action; activating it returns
focus to the filter. An empty journal retains its first-run guidance.

Journal rerenders preserve the active control when it survives and choose a
nearby journal control when its row is removed. An asynchronous import checks
current focus before rerendering so it does not pull focus away from another
part of the page. A stored current Riflessi Signal profile can reopen its
existing Signal route; the normal preparation and readiness checks still run.

Displayed model intervals remain descriptive output. A journal entry records a
value, a unit, an optional model interval, and an optional measurement bound —
never a combinable uncertainty. No Sense6 instrument can produce one: the
Acutezza posterior interval deliberately excludes the geometry systematics that
a screen-relative setup contributes, so presenting it as uncertainty would
publish a falsely narrow number. A run-to-run change therefore reports the
difference and whether either value is a bound, and nothing more.

## Extension seams

Add cross-cutting policy to a shared boundary only when at least two consumers
need it. Current examples are experiment contracts, protocol passports, the
evidence ledger, lifecycle cleanup, persistence envelopes, stable message IDs,
and landing-section renderers.

Keep stimulus generation, task schedules, quality decisions, interpretation,
and result wording inside the owning experiment and its domain module. Shared
quality evidence is an envelope and vocabulary, not one cross-test scoring
formula. A generic experiment engine would hide meaningful differences among
color, timing, audio, and acuity tasks.

Follow [adding an experiment](adding-an-experiment.md) for the complete
extension contract.
Tests compare the service-contract IDs with the presentation registry, so a
partially registered experiment fails early.

## Quality gates

`npm run check:core` verifies source, typed JavaScript, locale catalogs,
documentation, UI contracts, shared-module coverage, the production build, and
static output. `npm run check` adds the complete configured browser matrix.
`npm run check:release` also validates generated HTML, internal links, and site
behavior. The [contributor guide](../CONTRIBUTING.md) lists setup and focused
commands.

The `chromium` and `mobile` projects run the complete behavioral suite against
the Vite dev server. Accelerated fixtures require development mode and
localhost; production schedules have separate unit-test invariants. The
`chromium-smoke`, `firefox`, and `webkit` projects run selected journeys against
generated `dist/` with production response headers. Those artifact checks cover
hydration, a full Screen Colour Lab run, and display invalidation. This is
selected compatibility coverage, not every experiment journey in every engine.

The type gate automatically includes every module under `src/lib/`,
`src/exams/results/`, `src/exams/views/`, `src/i18n/`, and `src/locales/`, plus
named shared runtime boundaries and controller declarations. The ratchet fails
if the configuration omits a strict file. It also rejects type-suppression
comments and explicit JSDoc `any`. `noUncheckedIndexedAccess` requires fixed
tuples or explicit handling for array, record, regular-expression, and other
indexed lookups.
Values crossing browser and storage boundaries still require runtime
validation.

CI runs the named representative browser suite for pull requests, including
forks, covering the five instruments, routing, journal, and artifact
handover. A push to `main` runs the complete configured browser
matrix before the release job creates its artifact. Visual comparison, Lighthouse
budgets, and the non-browser release checks remain hard gates in both cases.
The release job creates `dist/`, stamps the commit in `build-meta.json`,
writes and verifies a SHA-256 manifest, and audits the built site.
Only a main-branch release publishes that verified working tree without
rebuilding it. This keeps artifact identity exact without depending on
account-wide artifact storage.

After a trusted production publication, one Chromium journey loads the deployed
JavaScript, enters a real experiment setup, blocks metric POST requests, checks
browser and content security policy failures, and verifies the generated 404
response. CI treats a retry-only success as a failure and retains the trace,
screenshot, video, and HTML report. Pull-request workflows do not run this
production-origin check.

The scheduled external-link audit retries transient publisher failures with
bounded per-host concurrency. The passive security audit treats unreviewed ZAP
alerts as failures and keeps reviewed static-site exceptions in
`.zap-rules.tsv`. It runs the pinned ZAP container directly, so a security
result does not depend on account-wide artifact storage.

Raw bundle safety ceilings are intentionally generous:

- initial JavaScript: 150 kB;
- entry CSS: 160 kB;
- each route stylesheet: 60 kB; and
- entry CSS plus the largest route stylesheet: 200 kB.

These guard against runaway growth rather than forcing refactors for small
changes. Lighthouse still strictly enforces LCP/TBT/CLS on rendered pages.
The static-output test traverses the Vite manifest for the initial locale
graph, verifies lazy route splitting, discovers stylesheets automatically,
and checks Cloudflare headers and function-routing contracts.

## Known pressure points

Experiment controllers still contain substantial unchecked phase-specific
event orchestration. The type gate checks their public `mount(context)`
contract, the cognitive-complexity gate rejects functions above 28, and the
maintainability test prevents known large controllers and style sheets from
growing beyond their decomposition ceilings. Acutezza's intro and result view,
Udito's intro and result view, Riflessi's result view, the strict result-schema
boundary, and Tetracromia's extracted views and event handlers establish the
incremental pattern: don't add a suite-wide base controller.

The Udito and Riflessi result views receive read-only result data, a small
projection of presentation context, and explicit localization callbacks.
They own markup and copied-summary formatting; controllers retain measurement
decisions, persistence outcomes, DOM assignment, focus, and lifecycle ownership.
When you change one phase, extract its pure markup, result schema, or state
transition behind a small typed interface and keep measurement behavior
covered. The ordered controller backlog lives in `roadmap.md`.

Legacy localization uses English source prose as catalog keys. Stable IDs now
cover reusable controls and safety boundaries. `npm run locales:check` reports
catalog progress, missing or duplicate keys, missing stable IDs, source-equal
strings, and placeholder drift. Migrate older prose when it changes. A
wholesale key conversion would create translation risk without a user-visible
benefit.

`src/locales/registry-copy.js` keeps coordinated experiment, result, scope, and
evidence-role changes atomic across all catalogs. This is a migration seam, not
a second presentation registry: keys still originate in product code, and the
catalog audit rejects duplicates or placeholder drift.

Shared shell, method, setup, and result primitives remain in the entry style
sheet because several experiments use them. Tetracromia-owned landing visuals
live in `src/styles/tetracromia-landing.css`; its lab and result layouts live in
`src/styles/tetracromia.css`. Riflessi follows the same landing/core split.
Keep those route ownership boundaries when expanding either experiment.

## Delivery environments

Pull requests, including forks, run representative browser checks plus the
complete non-browser, visual, Lighthouse and artifact verification gate, with
read-only repository access. The complete browser matrix gates production
`main` only. Verification and audit jobs target fresh GitHub-hosted Ubuntu
24.04 VMs. Before making the repository public, retire the former ARC
registration and verify that this repository cannot access internal runners,
as recorded in [public-repository readiness](public-repository-readiness.md).
The checked-in hosted-runner policy alone does not prove external retirement;
contributor approval controls when a job runs, not its access to infrastructure.
Pull-request preview publication remains disabled until an operator provides
an isolated, protected preview environment and a default-branch-owned
publication workflow that never runs pull-request-controlled code.

Production remains `https://sense6.net`. Both the client and the Pages Function
require that exact origin before writing an anonymous metric, so Pages project
URLs cannot contaminate production counts. A push to `main`
repeats verification, publishes the same checksummed bundle to the production
branch, and confirms the live `build-meta.json` commit plus the read-only site
contract.
