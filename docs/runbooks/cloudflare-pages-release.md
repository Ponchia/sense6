# Cloudflare Pages release
<!-- vale Vale.Spelling = NO -->

Lifecycle: current

Use this runbook when a Sense6 change affects production deployment, the
`ANALYTICS_DB` binding, or the D1 migration set. Pull-request preview
publication is currently disabled.

## Symptom

- A release adds or changes a runtime metric pair.
- A production deployment doesn't match its source commit.
- The production smoke test reports missing security headers, an open metric
  read path, or `noindex` on the canonical site.
- The production smoke test reports that the edge never served the built assets.
- The deployed-browser journey reports a hydration, content security policy,
  asset, console, setup, or 404 failure.
- The Pages Function reports that `ANALYTICS_DB` is unavailable or rejects an
  otherwise allowlisted metric.

## Preconditions

- The pull request is current with `main` and `npm run check:release` passes.
- CI's release job produces `dist/`, `dist.sha256`, and
  `dist/build-meta.json` from one build after the required browser, visual, and Lighthouse checks
  pass. It
  stamps the checksum immediately after that build and re-checks it immediately
  before the upload, so every audit in between runs on the bytes that ship.
- The existing production Cloudflare credentials are available to the `main`
  deployment workflow; never print their values.
- The Pages project is `sense6`, the production branch is `main`, and the D1
  binding is named `ANALYTICS_DB`.
- A database name or identifier has been confirmed in the Cloudflare dashboard
  before running Wrangler. Don't infer it from the binding name.
- A production preflight has recorded live state, drift, blast radius,
  rollback, and operator approval before applying a migration or merging to
  `main`.
- Pull requests, including forks, run verification on GitHub-hosted Ubuntu
  24.04 VMs. Keep the regression tests for hosted selection and fork
  verification. Before making the repository public, retire the former ARC
  registration and verify its absence outside pull-request-controlled code.
  Also verify workflow approval settings and release protection. Follow
  [public-repository readiness](../public-repository-readiness.md). Repository
  tests cannot attest those external controls or completed runner retirement.

## Steps

1. When migrations or the metric contract change, inspect every numbered file
   under `migrations/` and confirm that the pull request's migration test runs
   the complete ordered set while preserving existing rows. For other changes,
   continue at step 5.
2. List remote D1 migrations without changing the database:

   ```sh
   npx wrangler d1 migrations list <database-name> --remote
   ```

3. If production is behind and the preflight is approved, apply the complete
   pending set before merging the runtime allowlist:

   ```sh
   npx wrangler d1 migrations apply <database-name> --remote
   ```

4. Confirm in the Pages project settings that `ANALYTICS_DB` points to the
   intended production database. Confirm the zone rate-limit rule still matches
   only `POST /api/metric` with the documented 10 requests per 10 seconds and a
   10-second block.
5. Push the trusted pull-request branch. Wait for the representative browser,
   visual, Lighthouse, and release jobs. The release job runs the core checks
   and builds once, then stamps `dist.sha256` over that build. It runs HTML,
   link, browser-journey, and production-site audits against the artifact and
   re-checks the checksum as its
   last act before publication — without deployment credentials on a pull
   request.

   Read the checksum for what it attests: the bytes that were audited are the
   bytes that were uploaded. It is not evidence of the artifact's provenance, it
   says nothing about what Cloudflare serves after the upload, and it would
   attest nothing at all if the stamp and the re-check were adjacent.
   `tests/audit-wiring.test.js` pins that ordering; don't satisfy it by moving
   the audits out of the window.
6. Don't enable preview publication until an operator creates and verifies an
   isolated, protected preview environment. The publication workflow must be
   owned by the default branch, publish only the verified artifact without
   checking out or executing pull-request-controlled code, and smoke-test the
   resulting `noindex` URL. Repository code doesn't prove or create this
   external prerequisite.
7. After approval, merge to `main`. The production workflow repeats the
   browser-first release contract and runs:

   ```sh
   node scripts/smoke-production.mjs https://sense6.net <40-character-commit>
   ```

   The probe reads public pages and sends `GET /api/metric`; it never writes a
   metric. Before any other check it waits for the edge to serve every hashed
   file of the new build — each pre-rendered page referencing its own chunks,
   plus the chunks no page names — on three consecutive sweeps. A wait that
   never settles fails the step and names the first file the edge is missing;
   that is Cloudflare propagation, not a site regression. Waiting on the entry
   chunk alone used to let a route-only change past instantly, because a route
   chunk's hash changes while the entry chunk's does not.
8. Let the trusted production workflow run the deployed JavaScript journey.
   The journey intercepts and blocks `POST /api/metric` before it reaches the
   network. It verifies hydration, experiment setup, content security policy
   and asset loading, browser errors, and a real 404. A retry-only success fails
   the job, and the workflow retains the browser report, trace, screenshot, and
   video.

   To exercise the same generated-bundle path without contacting production,
   run:

   ```sh
   npm run test:deployed:local
   ```

   Use this deterministic path for branch verification when needed.
   Pull-request workflows do not receive a production publication path or run
   branch code against a production credential.


## Maintain scientific-reference link integrity

The weekly Lychee external-link check treats HTTP failures as errors. The
maintained exception registry is [`.lycheeignore`](../../.lycheeignore); its
narrow URL patterns cover known publisher restrictions on automated clients.
An exclusion keeps the citation in the site but means the scheduled job does
not verify that endpoint.

Keep exceptions tied to exact current references, with a reason. Do not add
blanket HTTP 403 exceptions or silently exempt new citations. Review excluded
references periodically through an authoritative bibliography or a publisher
page. A missing or changed publication requires a citation correction, not a
wider exclusion. The workflow-policy tests protect the exception contract.

## Keep Playwright dependencies and CI images in lockstep

The browser, visual, Lighthouse and release jobs run inside digest-pinned
`mcr.microsoft.com/playwright:vX.Y.Z-noble` images. The installed
`@playwright/test` and `playwright-core` versions in `package-lock.json`
**must be exactly X.Y.Z**. A newer npm package with an older image fails
before it launches Chromium, Firefox or WebKit; it does not indicate a broken
Sense6 instrument.

Treat Playwright as a dedicated dependency upgrade, not part of a general npm
Dependabot bundle:

1. Update the npm lockfile and the image *tag and verified manifest digest* in
   every `.github/workflows/*.yml` job together. Resolve the digest from the
   official Microsoft registry (the `Docker-Content-Digest` response header for
   `https://mcr.microsoft.com/v2/playwright/manifests/vX.Y.Z-noble` with an
   OCI image-index `Accept` header). Do not guess or omit the digest.
2. Run `node --test tests/audit-wiring.test.js` followed by `npm run check:core`.
   The audit rejects a mismatched version, a missing digest, or inconsistent
   browser images. It also checks that every artifact-upload Action use retains
   a consistent full commit SHA and version annotation without hardcoding a
   particular patch release.
3. Run the standard browser, visual and Lighthouse CI gates on the same PR.
   Do not work around the mismatch by skipping browsers, weakening coverage,
   or pulling an unpinned runtime image.

The npm Dependabot configuration excludes `@playwright/test` from the general
non-major group so routine unrelated upgrades remain testable. A standalone
Playwright PR may initially fail the explicit image-alignment assertion until
its matching image update is prepared; that failure is intentional.

## Maintain the Lighthouse release gate

`npm run audit:lighthouse` runs the official Lighthouse package against the
locally built Sense6 preview on `127.0.0.1`, not arbitrary public sites. It
runs every route in `SEARCH_REPRESENTATIVE_ROUTES` for each pull request and
all routes in `SEARCH_ROUTES` for the scheduled full-site sweep. No crawler,
unindexed utility page, or `llms.txt`-driven URL is silently added to its scope.

The pinned Playwright Chromium image supplies the browser executable. Its
mobile screen emulation, user agent, network throttling and **1× CPU slowdown**
match the previously deployed Unlighthouse 0.19.1 profile; using unmodified
Lighthouse mobile defaults raises the CPU slowdown to 4× and makes scores
incomparable. A deliberate profile change needs its own comparative evidence.

Before replacing the existing Lighthouse provider, run the entire route set on
the **pinned CI runner** from the candidate branch using the Site audit workflow
with the `lighthouse_only` manual input enabled. That input starts only the
complete Lighthouse sweep, not its separate external-link, route-integrity or
passive-security jobs. Regular weekly scheduled runs and manual runs without
the input retain all four audit jobs. The current PR and production release
gates remain unchanged and mandatory.

The scheduled full sweep starts a fresh Chrome process every **16 routes** to
bound browser-session resource accumulation. It still measures every route in
`SEARCH_ROUTES` exactly once and applies the same unmodified budgets.
The runner does **not** retry a slow page or ignore an anomalous score. If a
full-site budget fails, preserve its Lighthouse report and compare isolated
reproductions against nearby locale pages before changing experiment code,
throttling settings, or thresholds.

`scripts/check-lighthouse-metrics.mjs` requires one same-origin report for
every requested route. All reports must meet the existing category floors
(performance 90, accessibility 100, best-practices 100, SEO 100) and numeric
budgets (CLS at most 0.1, LCP at most 2500 ms, TBT at most 200 ms). Missing,
repeated, cross-origin, or incomplete reports fail the gate. The visual,
browser, Lighthouse and release jobs remain mandatory for publishing.

## Classify scheduled passive-security findings

The weekly passive-security job is separate from Lighthouse and runs the pinned
ZAP baseline directly against production. A new warning keeps its failing exit
status until its exact rule and affected response have been reviewed. Read that
job's findings before treating a red Site audit workflow as a performance failure.

`.zap-rules.tsv` records the reviewed exceptions. Rule
[10109, Modern Web Application](https://www.zaproxy.org/docs/alerts/10109/), is
informational: it suggests that a client-side spider may discover more of an
application and requires no application remediation. Its exact-rule exception
classifies this discovery hint; it does not establish additional scan coverage
or exempt a vulnerability. Existing static-site exceptions retain their reasons.

Keep new and unknown alerts visible. Do not add a blanket warning override,
ZAP's `-I` option, or `continue-on-error` to make the scan pass. The workflow
policy test protects the reviewed rule set and the scanner's failure behavior.
When an actionable finding appears, preserve the affected URL and evidence,
fix the relevant source, and verify it through the same scan owner.

## Optional IndexNow change notifications (Bing and other participating engines)

IndexNow is separate from the verified Cloudflare deployment and does **not**
affect its checksums, production gate, or user analytics. A single ownership
proof text file is copied from `public/<key>.txt` to the site root. The key is a
**public host-ownership proof**, not a payment or Cloudflare secret. Do not
place visitor data or measurements in it.

After a successful deployment, record the **previous successful live commit**
and the **new successful live commit**, both exact 40-character SHAs. Run the
operator CLI against a checkout containing both revisions:

```sh
npm run indexnow:changed -- --before <old-verified-SHA> --after <new-verified-SHA>
```

This is an **offline dry-run**: it compares content hashes, not blanket
sitemap `lastmod` dates. It lists only added/changed *currently indexable*
canonical URLs, excluding private journal/privacy routes and old unchanged
pages. An initial key-file rollout is not permission to send the historical
sitemap. Wait for a **subsequent** verified release with the same key already
present in both commits.

When the listed URLs are appropriate and the newly deployed production has
passed its smoke checks, the owner can explicitly submit:

```sh
npm run indexnow:changed -- --before <old-verified-SHA> --after <new-verified-SHA> --submit
```

The CLI checks the published `build-meta.json` commit, public key response,
correct canonical HTML and indexability **before** contacting the fixed
IndexNow endpoint. An HTTP 200 means URLs were received; HTTP 202 means key
validation is pending. Neither guarantees a crawl, an index entry, a search
snippet, or a ranking change. A failed request stops without automatic retries;
use Bing Webmaster Tools to inspect receipt/coverage later. Removed URLs
require a separate deliberate deletion procedure, not this update-only tool.

Protocol: [IndexNow official documentation](https://www.indexnow.org/documentation).

## Verify

- `https://sense6.net/build-meta.json` reports the merged 40-character commit.
- `/en/`, `/en/about/`, and `/en/udito/` return substantive HTML without
  `X-Robots-Tag: noindex`.
- Production returns the checked security-header contract, including HSTS,
  frame denial, no-referrer, and cross-origin isolation headers.
- `GET https://sense6.net/api/metric` with same-origin headers returns `405`.
- The deployed Chromium journey hydrates Tetracromia, reaches its first measured
  choice without a content security policy, console, or asset failure, and
  receives HTTP `404` plus `noindex` from its missing route.
- The Pages deployment identifies the expected commit, and the release job's
  checksum re-check passed after every audit and immediately before the upload.
- D1 contains the pre-existing aggregate rows after migration. Inspect counts
  privately; don't add or use a public read endpoint.

## Rollback

1. In Cloudflare Pages, select the previous known-good verified production
   deployment and promote or roll it back.
2. Run the production smoke script with that deployment's commit and confirm
   the public contract again.
3. Don't reverse a D1 migration by improvising SQL. Current migrations are
   forward-only and must preserve compatibility with the previous application.
   If a schema correction is required, prepare and test a new numbered forward
   migration before applying it under a fresh production preflight.

## Escalation

Stop the release and ask the operator when the database identity, binding,
remote migration state, artifact commit, checksum, or rollback target is
uncertain. Preserve the failed workflow and deployment links. Don't merge a
runtime metric change while production D1 is behind, and don't bypass the
verified-artifact workflow with an ad hoc Pages upload.


## Inspect without adding measurements

Open a fresh document with `?metrics=off`, for example
`https://sense6.net/en/tetracromia/?metrics=off`, when manually checking the
production experience. This explicit inspection mode prevents the page from
loading the Cloudflare Web Analytics beacon or sending anonymous product
counters. It remains disabled through same-document navigation even when the
router removes the query. No cookie, local storage flag, visitor identifier or
new event is created. A new document without the flag restores normal behavior;
include the flag again on full-page loads.

Both deployed browser journeys intercept product metric POSTs and block the
Cloudflare beacon and RUM endpoint before navigation. The inspection-mode gate
additionally asserts that neither was requested. A failing check therefore
does not add production metrics.

The production-origin fixture in `tests/measurement-origin.spec.js` serves the
candidate build entirely from local bytes under an intercepted `sense6.net`
origin. Every request is fulfilled or blocked; none reaches production. Its
no-flag positive control must attempt counters and the beacon, while the flag
suppresses them through router query removal and another experiment mount. This
avoids treating localhost, where analytics is already off, as proof of
production-origin exclusion.

This mode avoids deliberately identified inspection traffic. It does not
classify bots, subtract past counts, prove that other traffic is human, or
explain a historical spike. Record release dates privately when comparing
periods across instrumentation changes. A low count of completed experiments
alone is not evidence of a broken flow; use the consented study in
[product readiness](../product-readiness.md) to investigate actual friction.
