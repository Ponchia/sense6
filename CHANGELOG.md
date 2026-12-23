# Changelog
<!-- vale Vale.Spelling = NO -->
<!-- markdownlint-disable MD024 -->

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

### Added

- Tetracromia ends each part with a short screen that offers the results so far.
  A run that stops early reports and saves only its finished parts, under its own
  journal scope, so it is never compared with a complete run.
- Tetracromia and Illusioni results can be shared or saved as a picture. The
  picture is drawn in the browser, carries a question and the address, and is
  never uploaded.
- Illusioni, a three-minute lab that measures how strongly two size illusions
  change what you see, then removes the trick. It reports a percentage and model
  range for each drawing, keeps results in the private journal, and is available
  in all 12 languages. Migration `0004` adds its name to the daily counters and
  must be applied before this release.
- An English display-colour guide connecting encoded values, reported gamut,
  physical display behaviour and repeat conditions to the existing colour
  explorer and labs. It includes a printable checklist and primary sources.
- Original social previews for the research index, repeatability guide, colour
  explorer and display-colour guide, with matching accessible descriptions.

- An English annotated research index with 19 papers, explicit source roles,
  contributions, limits, and links to the relevant labs and guides.
- An English results-and-repeatability guide with fictional comparisons and a
  fair-repeat checklist, linked to the existing private journal.
- An original Colour Context Explorer with equal encoded target colours,
  adjustable surrounds, context removal, side-by-side reveal, and keyboard
  controls. The three complete static learning pages are discoverable from
  Learn and add three canonical URLs without changing test protocols.

- Private journal comparison selectors identify an earlier run by date and
  scope. The immediately preceding run remains the default; selecting another
  run retains all method, scope and setup compatibility checks.

- Browser Timing Explorer: two hypothetical timing scenarios, independent
  refresh-interval arithmetic, shareable example settings and a printable
  20-minute activity. The English resource has substantive static HTML and
  contextual links from the gallery and research guides, adding one canonical
  page to the existing site.

- Public bug and improvement forms, maintainer review routing, and optional
  Ko-fi sponsorship in GitHub.
- Contributor, security, and public-repository preparation guides, with generated
  distribution notices for the runtime UI code and Doto fonts.
- Sense6 Learn: five source-traceable perception guides, an interactive browser
  timing illustration, and full Learn editions in all 12 published languages
  (72 Learn routes). Each guide links to its matching experiment; research
  context is also reachable from experiment results and the private journal.
- Reciprocal localized search metadata and correctly localized share previews
  for Learn, bringing the generated canonical site to 157 URLs.
- A documented consented visitor-comprehension review, human translation QA
  procedure and Google/Bing indexing-evidence plan. These are plans for
  independent verification, not claims that participation or indexing occurred.

- Anonymous per-experiment landing-view totals, backed by a forward D1
  migration, so aggregate view-to-start conversion no longer requires visitor
  or session identifiers.
- A checksummed, commit-stamped release working tree audited and deployed
  unchanged in one job after the browser matrix passes.
- Forward D1 migration coverage for every runtime metric pair, exact Cloudflare
  header and function-route tests, and a read-only production smoke contract.
- Complexity, large-file, locale-generation, audit-discovery, coverage-report,
  and true transitive startup-bundle ratchets.

### Changed

- Tetracromia and Daltonia pause instead of discarding the run when the page is
  hidden or the display changes. The interrupted stimulus is replaced at the same
  level, and the run continues only on the display it started on. Earlier Daltonia
  runs stay comparable, because interrupted runs were never saved.
- Each test card asks the question the test answers. Page titles are unchanged.
- Arrows on buttons and links point the right way in Arabic.
- On phones, the gallery lists each test in one short row, so all of them can be
  compared without scrolling past full-height cards. The English gallery links to
  the "Do these greys match?" demonstration.
- Every result page links to the private journal after a saved run.
- Riflessi comparisons in the journal warn when the posture or timing quality
  differed between runs.
- Daltonia no longer says its target and field are luminance matched; a small
  brightness difference can remain. The notes on the Cambridge Colour Test now
  describe its published method.
- Acutezza's introduction no longer mentions a score that was removed. The static
  descriptions of Daltonia, Riflessi, Udito and Acutezza match what each task
  measures.

- Tetracromia's tile and dot tasks and Udito's range and pitch tasks use a
  Bayesian threshold track with a fixed number of trials. Every finished run now
  reports an estimate with a 90% model interval, or a limit when the run reached
  the end of what the device can present. Previously most careful listeners got
  "Not settled" for pitch, and every accurate Tetracromia run ended at the same
  number. New runs use `screen-colour-lab-v3` and `udito-v3` and stay separate
  from earlier ones in the journal.
- Tetracromia's result opens with a plain sentence, shows neighbouring colours at
  the estimated distance, and answers whether it can indicate tetrachromacy.
- Shared summaries for Tetracromia and Daltonia are translated. An inconclusive
  Daltonia run shares that verdict instead of its levels.

- The English homepage and Learn hub share links to all four learning resources,
  preserving the existing guides and timing/classroom entry points. The hub
  labels its actual update separately from article research-review dates.
- English navigation updates now advance only the affected English guide and
  gallery dates. Unchanged translated guides and galleries retain their own
  content dates in structured data and the sitemap.

- Reviewed dependency updates, including Bronto UI, the browser test tooling,
  Lighthouse, and patched glob/minimatch overrides. The six Playwright image
  pins now match the locked browser package, and setup-node uses its reviewed
  immutable release.

- Clearer Japanese and Simplified Chinese explanations of the tetrachromacy
  guide's display limits and adaptive ending values, plus a German search title
  and description that explain the limits of online tetrachromacy tests. The
  three catalogs were rechecked against the unchanged English source with AI
  assistance; independent human language review remains pending.

- Clearer homepage language and experiment search titles across all 12 UI
  languages. Gallery cards describe the activities visitors can try; experiment
  methods, setup, consent and interpretation boundaries remain unchanged.
- Canonical identity stays consistent when Cloudflare normalizes repeated
  slashes. Authored locale aliases remain; generated slash-alias redirects were
  removed after causing canonical self-redirects. Build checks reject their
  reintroduction, and the production canary requires direct canonical responses.

- Public repository maintenance now documents the completed hosted launch,
  sponsorship and branch-cleanup controls; package metadata includes the
  maintained project, issue, and optional funding destinations.
- Standard GitHub-hosted Ubuntu runners for verification, releases, and scheduled
  audits, with the same fork verification gates and no persisted checkout token.
- Production releases select a main-only protected environment; pull-request
  verification remains unprivileged and cannot publish.
- Udito and Riflessi result markup and copied summaries now have focused,
  strictly checked view modules with lower controller growth ceilings.
- A shorter repository entry point, explicit generated-file ownership, and a
  Node.js 22.19 minimum matching the locked tools; Node.js 24 is recorded for CI parity.
- Earlier mobile preparation actions and faster gallery browsing, clearer
  first-run instructions and results across five labs, and more useful empty
  and saved-journal navigation.
- Better visual-regression approval scoping, one-week diagnostic retention,
  route-complete scheduled Lighthouse coverage and Bronto UI 0.16.1 adoption.

- The scheduled link audit retries transient publisher failures with bounded
  per-host concurrency. The passive security audit uses a reviewed ZAP
  baseline and no longer depends on account-wide artifact capacity.
- Static structured data, Udito landing markup, Acutezza result presentation,
  and the large Riflessi and Tetracromia style surfaces now have focused
  modules with lower growth ceilings.
- Locale switching is last-request-wins, persistent shell translation uses
  stable source attributes, and coordinated copy is generated into per-locale
  payloads without loading all catalogs on startup.
- Route, research-source, result-schema, and lifecycle boundaries are separated
  so unrelated policy no longer enters the initial browser graph.
- Repository and release documentation now distinguish current architecture,
  research history, decisions, runbooks, and bounded decomposition work.

### Fixed

- Moving a phone's address bar no longer ends a Tetracromia, Daltonia or
  Acutezza run. Setup checks now use the browser's small viewport height, which
  stays the same while the bar slides. Rotation, zoom and window changes still
  end or pause a run.
- Riflessi accepts the first Space press in Segnale and Tenuta. The response
  control now receives focus when each block starts or resumes, and the task
  brief counts only the instruments in the selected scope.
- Acutezza records the blind-spot distance between the centres of the dot and
  the square. It previously measured to the dot's edge, which overestimated the
  viewing distance by about 15 mm on a typical display. Results use the new
  `acutezza-v3` method and stay separate from earlier ones in the journal.
- Acutezza shows the calibration card upright on a phone held upright, so its
  short edge can be matched. The card was wider than the screen before.
- Tetracromia shows nominal OKLab differences on the CSS Color 4 scale. The
  displayed number was 100 times larger.
- Udito plays its reference and audibility anchors in order. Starting one during
  the other could leave the setup stuck on "Playing".
- The journal no longer calculates a difference when a result is only a limit,
  such as "at least 18,000 Hz".
- Changing language keeps the short reaction task selected.
- Start buttons for all five labs are visible without scrolling on common laptop
  screens, and phone setup screens are shorter.
- Localized guides keep their address, language and content when a translation
  file cannot load. They used to switch to the English address, which Google
  recorded as a redirect for the Spanish tetrachromacy guide.
- Udito's introduction, setup and discovery copy now guide a quiet, comfortable
  reference and an unchanged device setting across all 12 UI languages. The
  percentage meter and device-volume ceiling wording are removed; the browser
  still cannot determine sound pressure at the ear. Audio methods and safety
  gates retain their existing behavior.

- Imported journal IDs containing control characters keep their exact identity
  through baseline selection, deletion, focus, and export. Browser controls use
  transient tokens so one imported row cannot resolve to a normalized sibling.
- Empty journal filters retain the saved-run count, show a scoped message, and
  provide an All instruments action with keyboard focus recovery.
- Journal comparison explanations cover every protocol field, required setup
  conditions, and recorded eye coverage. Repeated messages appear once while
  distinct cautions and the underlying comparison decisions remain intact.

- Journal filtering, comparison selection, deletion and import retain sensible
  keyboard focus. Deleting a run moves focus to the next surviving run, a
  previous run, or an enabled toolbar control; pending imports respect focus
  moved elsewhere. Current stored Riflessi Signal runs reopen the existing
  Signal route through normal setup.
- The scheduled passive-security policy explicitly classifies ZAP's
  informational modern-application discovery hint; unknown findings still
  retain their failing scan status.

- Research guides expose the related experiment as a larger, wrapping touch
  target immediately after the short answer. Its setup and interpretation hint
  is also the link's accessible description; opening it still leads to the
  normal experiment introduction and unchecked setup confirmation.
- Acutezza keypad and Riflessi response controls include visible shortcuts
  and instructions in accessible names while retaining localized purpose labels.
  PR smoke checks now cover the affected runner accessibility states.
- Toasts preserve full text contrast while entering and leaving, retaining
  movement feedback, reduced-motion handling, and live-region dismissal.
  The complete Acutezza result/copy journey now also runs in PR smoke.
- Card backgrounds now switch with theme text instead of briefly interpolating
  through low-contrast colours. Deterministic theme-transition checks cover the
  five experiment landing pages in desktop and mobile Chromium.
- Gallery cards and Bronto UI action buttons also switch contrast-critical
  colours immediately during theme changes; motion-only transitions remain.
  Regression coverage checks both gallery and experiment entry actions.
- Udito geometry checks inspect a finite text-node snapshot and count distinct
  visual lines instead of inline rectangles. All six responsive layouts have
  independent verification, including the high-zoom case in PR smoke.
- Completed-run clipboard and share operations no longer post feedback after
  restarting or leaving any of the five experiments. Udito also invalidates
  delayed reference playback when the selected output setup changes.
- Latest-result validation rejects malformed hearing, reflex, colour-axis,
  and acuity records while retaining supported historical shapes and storage
  envelopes. Unsupported older Daltonia measurement schemas stay untouched.
- Development telemetry checks now honor configurable HTTP loopback ports;
  production transport remains restricted to the canonical site origin.
- Audio cancellation across delayed context initialization and teardown, and
  clipboard feedback that could appear after leaving Screen Colour Lab.
- Journal byte-budget handling so combined imports preserve existing data and
  exports remain compatible with the importer.
- External-link audit policy now covers its automatically loaded exception
  registry and correctly matches the canonical site hostname.
- Correct anonymous Daltonia route-event identity and translated live-region
  announcements in colour-vision tasks, without changing experimental methods.

- Tetracromia keeps its active-session controls visible after phase changes,
  the gallery exposes a direct above-fold path to all tests, and Udito's
  latest-result browser test no longer rewrites its own malformed fixture.
- Experiment mounts, delayed journal imports, Udito playback, and locale changes
  no longer commit stale asynchronous work after navigation or a newer request.
- Acutezza metrics and comparisons, journal import counts, malformed payload
  handling, and local persistence failures now fail closed and report truthful
  outcomes.
- Static template generation, route-owned styles, forced-colors behavior, and
  social-card coverage now detect drift instead of silently emitting partial
  output.

## [0.1.0] - 2026-07-21

### Added

- Frozen protocol passports for every experiment and selectable scope, stored
  with quality evidence in the local journal and used as a comparison cohort.
- A categorized canonical evidence ledger that generates interactive, localized
  static, and text-discovery source trails without implying validation.
- Selectable Riflessi, Udito, and Acutezza scopes with independent-repeat
  actions and browser journeys for every scope.
- A complete Screen Colour Lab result journey and display-invalidation journey
  in the focused Chromium, Firefox, and WebKit compatibility suite.
- A source-backed evidence and product audit of all five experiments, covering
  shipped doses and timings, reference gaps, competitor and open-source
  precedents, interface findings, result completeness, depth choices, and a
  prioritized integrity and validation backlog.
- An architecture overview, an experiment extension guide, and an accepted
  decision record for continuing with incremental typed JavaScript.
- A typed exam service contract that centralizes experiment identity, analytics
  names, journal-comparison fields, and distance tolerances.
- Stable localization IDs for reusable controls and safety boundaries, with
  catalog-completeness tests.
- Shared, escaped renderers for repeated instrument, method, and research
  sections on experiment landing pages.
- A twelve-language About and methodology page with visible authorship, permanent
  experimental boundaries, per-experiment interpretation limits, privacy and
  quality explanations, research links, static HTML, and structured data.
- A local-only, versioned multi-run journal with setup passports,
  instrument-specific comparability, uncertainty and bound-aware changes,
  validated import/export, individual and complete deletion, twelve localized
  routes, and recording from all five experiments.
- A centralized, dated crawler policy with an automated review deadline.
- Privacy-preserving product metrics that store only daily aggregate page-load,
  measured-start, measured-completion, and future report-download counts in D1,
  with no visitor or event records.
- Acutezza's research and implementation brief, together with a product and
  engineering roadmap for repeated-run history and suite scaling.
- Cloudflare Pages deployment with the existing full verification gate,
  production security headers, and immutable asset caching.
- English, Italian, German, French, Spanish, European and Brazilian Portuguese,
  Arabic, Japanese, Korean, Hindi, and Simplified Chinese interfaces across the
  gallery, all five exams, safety/setup flows, live tasks, result screens,
  accessibility labels, metadata, privacy notice, journal, and copied summaries.
- Localized static entry pages for every gallery, exam, About, journal, and
  privacy route, with substantive no-JavaScript content, canonical and
  `hreflang` metadata,
  structured data, an exact sitemap, crawler policy, `llms.txt`, and a real 404.
- Locale-aware canonical paths, historic hash-link compatibility, first-visit
  browser-language detection, persistent language selection, English fallback,
  localized number formatting, and multilingual accessibility and responsive
  coverage.
- BCP 47-aware regional locale matching, Arabic right-to-left document flow,
  non-Latin typography, and direction-isolated experimental controls that keep
  physical left/right stimuli and numbered keyboard mappings stable.
- Udito—a safe-listening, device-relative hearing lab with a headphone-like
  presentation check, adaptive upper-audibility boundary, and interleaved pitch
  discrimination tracks near 500 Hz and 2 kHz.
- Sample-accurate Web Audio scheduling with short ramped tones, a quiet
  calibration reference, locked-volume setup contract, task controls,
  level-roved pitch comparisons, interruption recovery, and concise local-only
  results.
- Udito unit, complete browser-journey, responsive, and accessibility coverage.
- Multi-exam suite (Sense6): a gallery landing and client router hosting each
  test as a self-contained mount/unmount module.
- `Daltonia`: an experimental adaptive colour-vision check with randomized
  Landolt-C orientation, luminance-noise dots, three interleaved display-relative
  staircases, repeated task controls, and threshold uncertainty.
- Riflessi—a three-instrument, device-relative response lab covering simple
  visual response, balanced two-choice response, and a three-minute sustained
  response sequence.
- Riflessi result metrics for typical response, choice cost and accuracy,
  slow-response tail, within-run drift, early responses, misses, input mode, and
  page-observed timing health—without a composite score or population norm.
- Focus and visibility interruption handling that discards the active timing
  trial and resumes with a fresh randomized wait.
- Adaptive threshold and noisy-field color discrimination instruments.
- Touch, pointer, and keyboard-compatible hue ordering.
- Display setup check and browser-reported gamut indicator.
- Local, device-relative result profile with no server upload.
- Scientific limits and source trail for the test design.
- GitHub Actions verification for formatting, unit, build, browser, responsive,
  and accessibility checks.
- A shared exam registry, lazy experiment loading, per-language locale chunks,
  versioned and validated result persistence, and an idempotent experiment
  lifecycle with abort-driven cleanup.
- Typed-JavaScript contract checks, coverage thresholds for shared lifecycle
  and persistence code, generated-static-output tests, and production bundle
  budgets.
- An automatic strict typed-JavaScript ratchet for domain models, experiment
  views, localization, locale catalogs, shared routing boundaries, and public
  experiment-controller module declarations.
- Runtime state guards and failure-mode tests for phase-specific color-session
  operations, unavailable canvas contexts, and malformed result envelopes.
- Failure-mode tests for invalid random sources, missing adaptive-test state,
  sparse schedules, empty statistics, and out-of-range sequence operations.

### Changed

- Tetracromia is now Screen Colour Lab: a fixed 29-block experiment with three
  separate observations and no composite, score band, best result, profile, or
  radar.
- Daltonia now reports exploratory ending adaptive levels, track evidence, and
  bounds instead of implying precise cone thresholds.
- Riflessi, Udito, and Acutezza results now record the selected scope, expanded
  setup provenance, and instrument-specific quality evidence.
- Result and copied-summary language consistently describes run-level
  observations, while keeping the recreational, nonclinical boundary visible.
- The shared interface now uses Bronto UI 0.7, supported alert anatomy and
  semantic tones, and an automated class-and-token contract check in CI.
- Gallery CSS now loads only on the gallery route. Bundle checks discover every
  route stylesheet and enforce separate entry, route, and combined ceilings.
- Metrics and journal validation now consume the exam service contract instead
  of maintaining separate hardcoded experiment lists.
- Domain, routing, registry, and localization boundaries now narrow browser,
  storage, dynamic-import, and catalog values without JSDoc `any` or type
  suppressions.
- The strict typed-JavaScript program now rejects unchecked indexed access.
  Fixed numerical structures use tuple contracts, while variable lookups define
  explicit fallback, rejection, or corrupt-state behavior.
- Sense6 now explicitly positions every task as a recreational experiment for
  curiosity and fun. Formal validation, certification, regulatory approval, and
  professional review are not planned; software tests prove implementation
  behavior only.
- The npm package now uses the `sense6` project name, and the public footer no
  longer links to a private source repository.
- Acutezza's roadmap promise now describes calibrated sharpness and meridional
  clarity as a 7–9 minute protocol instead of a two-minute acuity and
  astigmatism test.
- The public suite name is now Sense6, and its canonical URL is
  `https://sense6.net`.
- Production hosting now serves the static bundle from Cloudflare Pages instead
  of the personal Kubernetes cluster.
- Experiment routes now use crawlable localized paths and load only the active
  experiment and language instead of the complete suite on first visit.
- Cloudflare Single Redirect rules send `www.sense6.net` and the former
  `tetracromia.brontolotto.observer` hostname to the canonical domain.
- `Daltonia` now reports display-relative thresholds instead of fixed plate
  percentages or clinical-looking pass/fail categories. Its interface and
  research trail explicitly identify that the implementation isn't validated.

### Removed

- The suspended Acutezza Meridiani scheduler, scorer, canvas renderer, styles,
  and tests. A future orientation experiment requires a new simulated and
  piloted protocol.
- Tetracromia's composite score, score bands, best-result treatment, profile
  radar, and their dead styles.
- The unused Acutezza external-validation protocol, observation schema, and
  evidence validator, which contradicted the permanent experimental product
  boundary.

### Fixed

- Daltonia rejects pre-paint, invalid, and duplicate responses and uses matched
  linear-sRGB luminance distributions for target and field dots.
- Riflessi requires complete schedules, clean no-signal checks, and interruption-
  free runs for strongest quality, while retaining scheduled and valid
  denominators and separate choice accuracy.
- Udito presents all Portata controls before convergence, requires audibility
  anchors and a final unchanged-volume confirmation, and treats technical
  ceilings and reversal ranges explicitly.
- Acutezza applies controls per eye and condition, stores measured versus
  assumed calibration, actual contrast and distance recheck, and labels its 90%
  interval as a model interval rather than generic uncertainty.
- Legacy journal entries migrate into an explicit noncomparable protocol cohort
  instead of inheriting a current method.
- Malformed result envelopes can no longer be mistaken for valid legacy result
  records.
- Invalid sequence swaps no longer mutate session state, and malformed adaptive
  schedules and posterior grids now fail with explicit integrity errors.
- Playwright runs can select a strict, isolated server port so concurrent
  worktrees do not reuse and later lose one another's development server.
- `Daltonia` no longer forces a directional guess when no gap is visible or
  repeats up to six near-imperceptible trials at its minimum stimulus strength.
  It now includes feedback-based practice, an explicit no-gap response, and
  early axis termination at confirmed experiment boundaries.
