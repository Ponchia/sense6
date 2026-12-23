# Sense6 roadmap
<!-- vale Vale.Spelling = NO -->

Status: current, 2026-12-11

Lifecycle: current

This document records the current product and engineering priorities for
Sense6. It does not promise release dates.

## Current focus — useful discovery and repeat-run usability (December 2026)

The weekend of 9–11 October added five sourced Sense6 Learn guides, complete
editions in all 12 site languages (72 Learn URLs), contextual experiment and
journal links, earlier mobile first actions, stronger result interpretation,
and release-audit improvements. The site now emits 175 canonical URLs, including
the English Browser Timing Explorer and a separate classroom lesson with a
printable worksheet. The two teaching resources link to each other. This
provides a discovery and usability *foundation*, not evidence that the pages
are indexed or that first-time visitors complete and understand the tasks.

The English research index, results-and-repeatability guide, and original
Colour Context Explorer extend this foundation. The index distinguishes 13
additional research papers from six existing method or boundary references;
each annotation states its contribution and limits. The explorer teaches
context with equal encoded targets, and the guide explains fair repeats with
fictional examples. The display-colour guide explains screen capabilities,
colour management and repeat conditions, then connects to the explorer and
both colour labs. Shared homepage and Learn navigation expose these four
resources with individual social previews. Modification dates distinguish
English navigation updates from unchanged translated guides and galleries.
These learning resources add no scores or test protocols.

On 23 December, two independent reviews led to fixes for runs that phones ended
by mistake, result estimates for every finished colour and hearing run, a
shorter phone gallery, and Illusioni, a size-illusion lab. Compare the daily
started and completed counts from before and after the release before adding
another experiment. In December, Tetracromia had 166 starts and 39 completions.

The following release pauses both colour labs instead of discarding the run, and
lets a Tetracromia run finish after any part. A shorter run also counts as a
completion, so part of any increase is expected from the change itself. The
counters cannot separate the two.

The next development slice is deliberately bounded:

1. **Release reliability:** keep accessibility announcements localized,
   browser-image pins compatible with the lockfile, and production browser,
   visual, Lighthouse and artifact-integrity gates passing.
2. **Useful organic entry points:** maintain clear query-aligned titles and
   short experiment entry paths. Improve the timing explorer and printable
   activity from evidence as visitors arrive organically; do not duplicate the
   resource into thin pages or require outreach before useful work can ship.
3. **Language quality:** seek human editorial review of the already published
   AI-assisted Learn editions, beginning with the locales readers actually use.
4. **Search evidence:** read Google Search Console and Bing Webmaster Tools
   rather than inferring indexing from the sitemap. Compare complete windows,
   separate branded from nonbranded queries when available, and retain the
   actual observation cutoff. Missing collector data is not zero traffic.
5. **Experiment evidence:** preserve recreational, device-relative claims;
   use observer simulations and consented repeatability work before changing
   frozen methods or adding new constructs.
6. **Independent comprehension checks:** use the opt-in review in
   [product readiness](product-readiness.md) when participants are available.
   Organic feedback and reproducible bug reports can guide improvements in the
   meantime. Automated checks do not become observations of real people.

Do not create accounts, upload raw results, or expand anonymous telemetry to
build a product funnel. Current daily counters cannot identify distinct
participants. Separate any potential new analytics decision from experiment
code and obtain an explicit privacy review first.

## 1. Private measurement journal: completed

Sense6 now records a local-only, structured journal so you can compare repeated
runs without creating an account or uploading measurements.

The journal now:

- retains multiple versioned results for every experiment;
- records a setup passport with the device, input mode, correction state, and
  other experiment-specific conditions needed to judge comparability;
- defaults to the immediately preceding earlier run from the same instrument,
  with an explicit selector for another earlier run and its date and scope;
- labels two runs as comparable, comparable with caution, or not comparable;
- shows per-measurement change and identifies bounded results;
- preserves keyboard focus through journal updates and reopens stored current
  Riflessi Signal profiles with the normal preparation gate;
- keeps each instrument separate instead of producing a suite-wide score;
- preserves imported run identifiers exactly while using transient tokens for
  browser controls;
- distinguishes a filter with no matches from an empty journal and provides
  an All instruments recovery action; and
- exports and imports a documented local file without contacting a server.

Automated tests cover schema validation, the 100-entry storage limit, malformed
and future imports, idempotent merging, cross-locale rendering, individual and
complete deletion, accessibility, and recording from all five experiments.
Comparison selection keeps method, scope, setup, and legacy-result guards in
force. It does not choose a best run or infer a meaningful improvement.

## Completed engineering foundations

The suite now preserves its vanilla JavaScript architecture while sharing only
the behavior that was already repeated. Experiment-specific stimulus
generation, adaptive math, and result interpretation remain inside each module.

The completed foundation includes:

- an idempotent mount lifecycle with abort-driven listener cleanup;
- versioned, validated local persistence with legacy-result migration;
- a typed exam contract for identity, metrics, and journal-comparison policy;
- a presentation registry for routes, gallery copy, metadata, and lazy loading;
- shared renderers for repeated instrument, method, and research sections;
- route-level experiment modules and language-level locale chunks;
- route-scoped gallery CSS with independent entry, route, and combined budgets;
- substantive localized static entry pages and crawler discovery artifacts;
- stable message IDs for shared controls and safety boundaries;
- an automatic strict typed-JavaScript ratchet covering every domain model,
  experiment view, locale catalog, and localization helper, plus shared routing
  boundaries;
- unchecked indexed-access protection, fixed-size numerical tuples, and
  explicit missing-value behavior across those strict boundaries;
- checked public declarations for every lazy-loaded experiment controller;
- guarded phase variants for the Tetracromia session and fail-closed browser and
  persistence boundaries; and
- enforced JavaScript and CSS production bundle budgets;
- checksummed, commit-stamped release output that is built, audited, and
  deployed without a rebuild in one job after the browser matrix passes;
- generated per-locale copy with a stale-output check and a true transitive
  startup-graph budget; and
- source complexity and large-file ceilings that require extraction instead of
  allowing the existing controllers and styles to grow.

The journal is a separate versioned store. Supported latest-result records
retain their existing storage keys and envelopes; they are not rewritten as
journal history.

## 2. Experiment integrity: completed

The five-test evidence audit produced one result-integrity tranche across every
experiment. The implementation now:

- stores an exact protocol and scope passport with every new journal entry and
  keeps legacy or changed methods out of comparisons;
- generates interactive, static, and text-discovery research trails from one
  categorized source ledger without implying validation;
- presents Screen Colour Lab as three fixed-dose observations with no composite,
  score band, best result, radar, or stable-threshold claim;
- locks Daltonia responses through first paint and against duplicates, uses
  matched linear-sRGB luminance distributions, and reports adaptive levels with
  controls and explicit bounds;
- offers three Riflessi scopes with complete denominators, accuracy, quality
  gates, physical setup, interruptions, and separate timing observations;
- offers Focused and Standard Udito scopes with a maximum-level reference,
  audibility anchors, guaranteed Portata controls, recent ceiling evidence, and
  a final unchanged-volume check;
- offers Focused and Standard Acutezza scopes with per-eye and per-condition
  controls, calibration provenance, actual contrast, distance recheck, bounds,
  and 90% model intervals; and
- removes the invalid Meridiani implementation and scorer from production code.

Each selectable scope has an accelerated browser journey. Production schedules
remain separate unit-test invariants. A full Screen Colour Lab result and its
display-change pause run in the focused Chromium, Firefox, and WebKit
suite.

## 3. Keep the experimental boundary explicit

Sense6 is permanently an experimental personal project for curiosity and fun.
Formal scientific or clinical validation, certification, regulatory approval,
and professional review are not product goals. The suite must not imply that
any of them are planned.

The localized About page is the public source of truth for this boundary. It
explains authorship, how adaptive browser tasks work, what each experiment can
and cannot describe, device dependence, privacy, and the difference between
software verification and scientific validity. Experiment pages and copied
results must remain consistent with it.

Published research and standards may inform a task design. Automated tests may
show that an implementation behaves as designed. Neither makes a Sense6 result
validated, certified, diagnostic, or suitable for medical or occupational use.

## Incremental future work

Keep future work evidence-driven and small enough to review:

1. Add deterministic observer simulations for each adaptive method and its
   declared failure modes. Don't change a frozen production protocol in the
   same pull request as the simulation harness.
2. Redesign Screen Colour Lab Standard only after the proposed schedule survives
   simulation. Keep the current fixed 29-block lab available as an explicitly
   exploratory protocol until then.
3. Design any future orientation experiment independently. Don't restore
   Meridiani code until a null observer, inconsistent observer, and replicated
   orientation effect behave as declared.
4. Measure instruction comprehension, completion time, abandonment, fatigue,
   and repeat usability only with a consented study and a separate privacy
   decision. Don't add identifiable raw-result collection to the product.
5. Use local repeated-run exports to design agreement summaries before adding
   stronger repeatability wording. Don't introduce population norms,
   classifications, screening, or clinical claims.

Formal scientific or clinical validation, certification, regulatory approval,
and professional endorsement remain outside the product plan. Future evidence
work improves an honest recreational experiment; it doesn't turn Sense6 into a
medical service.

## Controller and style decomposition backlog

The large controllers and route style sheets remain bounded debt, not a reason
for a suite-wide framework rewrite. Work through them when the owning feature
changes, in this order:

1. Continue Udito's guarded phase and audio-operation coordination one phase
   at a time. Its latest-result schema and result view are now strict modules;
   preserve the tested cancellation boundaries when moving internal state.
2. Separate Riflessi's instrument-specific event coordination behind small
   typed interfaces. Its latest-result schema and result view are extracted,
   including compatibility fixtures from historical result producers.
3. Separate Acutezza calibration and eye-run coordination. Its existing result
   view and validated persistence/migration boundary provide the pattern.
4. Continue splitting Tetracromia and Daltonia phase handlers and pure views
   without changing their frozen measurement schedules.
5. Split each route style sheet by stable visual ownership when it approaches
   its recorded ceiling; don't move experiment rules back into global CSS.

Keep every extraction behavior-preserving, covered by the existing production
dose invariants and accelerated browser journeys, and small enough to review
independently.

## Public repository maintenance

The public launch and hosted-runner migration are complete. Preserve the
[repository maintenance controls](public-repository-readiness.md), including
protected releases, private security reporting, deliberate sponsorship links,
and cleanup of reviewed feature branches. Keep this work separate from product
evidence: neither publication nor a clean test run completes human review.

## Maintenance gates

- Review `src/crawler-policy.js` by its recorded deadline and whenever provider
  guidance changes.
- Keep the About page, `llms.txt`, structured data, README, and experiment limits
  aligned with the permanent experimental boundary.
- Keep the broader entry, per-route and combined bundle safety limits green.
  Optimize or split code when a meaningful dependency, payload or measured
  performance issue warrants it, rather than for trivial raw-byte changes.
  Keep Lighthouse LCP, TBT and CLS thresholds strict.
- Keep cognitive complexity at or below 28 and the large-file ceilings green.
  Extract a focused module instead of raising a ceiling without an explicit
  architecture decision.
- Put reusable controls and safety boundaries in
  `src/i18n/message-ids.js`. Migrate older source-keyed prose when it changes;
  don't create a high-risk catalog rewrite only to change key shape.
- Keep the strict typed-JavaScript roots and public controller declarations
  green, including unchecked indexed-access protection. Model fixed-size data
  as tuples and guard variable or external lookups. Convert one controller's
  internal state transitions when that controller changes, rather than through
  an unreviewable suite-wide rewrite. Revisit `.ts` modules only under the
  evidence-based conditions in architecture decision record 0005.
- Add runtime guards and malformed-input tests whenever code crosses storage,
  browser API, dynamic import, or phase-transition boundaries. Types alone do
  not validate those values.

Keep every value labelled as a run-specific, device-relative observation. Make
no clinical acuity, screening, diagnosis, prescription, certification, or
scientific-validity claim.
