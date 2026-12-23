import { expect, test } from '@playwright/test';

import { protocolPassport } from '../src/exams/protocols.js';
import { exportJournal, saveJournalRun } from '../src/lib/journal.js';
import { loadMessages } from '../src/locales.js';
import { captureMetrics } from './helpers/browser.js';
import { journalEntry, journalToken, selectJournalBaseline } from './helpers/journal.js';

/**
 * The cross-browser matrix.
 *
 * This file is the only suite Firefox and WebKit run, so what it covers is the
 * whole of their coverage. Three of the five tests self-skipped outside chromium
 * with a bare note naming the chromium smoke path, leaving the real matrix undeclared
 * and, at two executed tests, considerably narrower than it looked.
 *
 * The split is now explicit and justified per test:
 *
 *   EVERY BROWSER - anything whose failure mode is engine-specific: the
 *   static-HTML-to-hydration handover (which broke in production twice in eight
 *   days), a complete instrument journey, and pausing on a viewport change.
 *
 *   CHROMIUM ONLY - assertions about computed layout values, or that depend on
 *   overriding a DOM property in a way WebKit and Firefox implement
 *   differently. Running those elsewhere tests the harness, not the product.
 *
 * `chromiumOnly` names the reason in the skip, so the matrix stays legible.
 */
const chromiumOnly = (testInfo, reason) =>
  test.skip(testInfo.project.name !== 'chromium-smoke', `chromium-only: ${reason}`);

test('every browser loads the pre-rendered page and hands it over to the bundle @pr-smoke', async ({
  page,
}) => {
  // The suite runs against `dist` served by scripts/serve-deployed-smoke.mjs, so
  // this is the real pre-rendered document, the real hashed bundle, and the real
  // Content-Security-Policy. Under the Vite dev server this route fell back to
  // the raw root index.html and the handover was never exercised at all.
  await page.addInitScript(() => {
    window.__sense6CspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__sense6CspViolations.push(`${event.violatedDirective}: ${event.blockedURI}`);
    });
  });

  const response = await page.goto('/en/tetracromia/');
  expect(response?.status()).toBe(200);

  // Server-rendered content is present, then the bundle takes over and removes it.
  await expect(page.locator('main h1')).toBeVisible();
  // WebKit's first launch on a shared ARC runner can take longer than the
  // default 5 seconds. Still require actual hydration of the production bundle.
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetracromia', {
    timeout: 20_000,
  });
  await expect(page.locator('#app > .static-entry')).toHaveCount(0);

  expect(await page.evaluate(() => window.__sense6CspViolations)).toEqual([]);
});

test('every browser keeps journal comparison choice and focus through local updates @pr-smoke', async ({
  page,
}) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const metrics = await captureMetrics(page);
  await gotoHydrated(page, '/en/journal/?metrics=off');
  await expect(page.locator('[data-journal-entry]')).toHaveCount(0);

  // Produce a normal portable export in the test process. The built application
  // imports it through the same preview/confirmation flow a person uses.
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  // These valid imported IDs collide if passed through raw HTML attributes.
  const ids = { oldest: 'signal\0oldest', middle: 'signal\nlatest', latest: 'signal\rlatest' };
  const dates = {
    oldest: '2026-12-09T12:00:00.000Z',
    middle: '2026-12-10T12:00:00.000Z',
    latest: '2026-12-11T12:00:00.000Z',
  };
  for (const [id, day, profile, median] of [
    [ids.oldest, 9, 'signal', 260],
    [ids.middle, 10, 'complete', 250],
    [ids.latest, 11, 'signal', 240],
  ]) {
    expect(
      saveJournalRun(
        {
          id,
          examId: 'riflessi',
          recordedAt: `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`,
          locale: 'en',
          quality: 'usable',
          protocol: protocolPassport('riflessi', profile),
          setup: {
            display: '100x100@1',
            inputMode: 'keyboard',
            frameCadence: 16.7,
            physicalSetup: 'seated-stable',
            timingHealth: 'Timing appeared steady',
          },
          measurements: [{ id: 'signal-median', value: median, unit: 'ms' }],
        },
        storage,
      ),
    ).toBe('saved');
  }
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-journal-import]').setInputFiles({
    name: 'journal-comparison.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportJournal(storage)),
  });
  await expect(page.locator('[data-journal-entry]')).toHaveCount(3);

  const latest = journalEntry(page, dates.latest);
  const baseline = latest.locator('[data-journal-baseline]');
  await expect(baseline).toHaveValue(await journalToken(page, dates.middle));
  await expect(latest.locator('.journal-comparison')).toContainText('Not comparable');
  await expect(baseline).toHaveAccessibleDescription(/Not comparable/);
  await expect(latest.locator('[data-journal-baseline-summary] time')).toHaveAttribute(
    'datetime',
    '2026-12-10T12:00:00.000Z',
  );
  await expect(latest.getByText(/^Change /)).toHaveCount(0);

  await baseline.focus();
  await selectJournalBaseline(page, dates.latest, dates.oldest);
  await expect(baseline).toBeFocused();
  await expect(baseline.locator('option:checked')).toContainText('2026');
  await expect(baseline.locator('option:checked')).toContainText('Signal');
  await expect(baseline).toHaveAccessibleDescription('Comparable');
  await expect(latest.locator('[data-journal-baseline-summary] time')).toHaveAttribute(
    'datetime',
    '2026-12-09T12:00:00.000Z',
  );
  await expect(latest.getByText('Change -20 ms', { exact: true })).toBeVisible();

  const filter = page.locator('[data-journal-filter]');
  await filter.focus();
  await filter.selectOption('udito');
  await expect(filter).toBeFocused();
  await filter.selectOption('riflessi');
  await expect(filter).toBeFocused();
  await expect(baseline).toHaveValue(await journalToken(page, dates.oldest));

  const deleteBaseline = journalEntry(page, dates.oldest).locator('[data-journal-delete]');
  await deleteBaseline.focus();
  page.once('dialog', (dialog) => dialog.accept());
  await deleteBaseline.press('Enter');
  await expect(page.locator('[data-journal-entry]')).toHaveCount(2);
  await expect(baseline).toHaveValue(await journalToken(page, dates.middle));
  await expect(latest.locator('.journal-comparison')).toContainText('Not comparable');
  await expect(latest.getByText(/^Change /)).toHaveCount(0);
  await expect(journalEntry(page, dates.middle).locator('[data-journal-delete]')).toBeFocused();
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('sense6:journal')).entries.map((entry) => entry.id),
    ),
  ).toEqual([ids.latest, ids.middle]);
  expect(metrics).toEqual([]);

  await latest.locator('[data-journal-return]').click();
  await expect(page).toHaveURL(/\/en\/riflessi\/\?scope=signal$/);
  await expect(page.locator('[data-rx-scope-picker] [data-scope="signal"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('[data-rx-consent]')).not.toBeChecked();
  await expect(page.locator('[data-action="rx-start"]')).toBeDisabled();
  expect(pageErrors).toEqual([]);
});

test('every browser hydrates and changes a shared timing example without inventing device measurements @pr-smoke', async ({
  page,
}) => {
  const route = '/en/browser-timing-explorer/';
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const response = await page.goto(`${route}?metrics=off`);
  expect(response?.status()).toBe(200);
  // Check the response bytes as well as the hydrated DOM: a client-only fallback
  // can otherwise look correct while search engines receive no teaching content.
  const html = await response.text();
  expect(html).toContain('data-sense6-view="timing-explorer"');
  expect(html).toMatch(/data-timing-total="a">248/);
  expect(html).toMatch(/data-timing-control="b-input"[^>]*disabled/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'browser-timing-explorer', {
    timeout: 20_000,
  });
  await expect(page.getByRole('heading', { name: 'Browser timing explorer', exact: true })).toBeVisible();

  const input = page.locator('[data-timing-control="b-input"]');
  await expect(input).toBeEnabled();
  await input.press('ArrowRight');
  await expect(input).toHaveValue('5');
  await expect(input).toHaveAttribute('aria-valuetext', '5 milliseconds');
  await expect(page.locator('[data-timing-total="b"]')).toHaveText('233 ms');
  await expect(page.locator('[data-timing-comparison]')).toContainText('Scenario B is 15 ms shorter');

  await page.locator('[data-timing-control="a-hz"]').selectOption('120');
  await expect(page.locator('[data-timing-refresh="a"]')).toContainText('8.33 ms');
  await expect(page.locator('[data-timing-total="a"]')).toHaveText('248 ms');
  await expect(page.locator('[data-timing-total="b"]')).toHaveText('233 ms');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://sense6.net${route}`);
  await expect(page.locator('link[hreflang]')).toHaveCount(0);

  await page.goto(`${route}?response=300&ad=20&ai=10&ahz=144&bd=5&bi=20&bhz=60&metrics=off`);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'browser-timing-explorer', {
    timeout: 20_000,
  });
  await expect(page.locator('[data-timing-control="response"]')).toHaveValue('300');
  await expect(page.locator('[data-timing-total="a"]')).toHaveText('330 ms');
  await expect(page.locator('[data-timing-total="b"]')).toHaveText('325 ms');
  await expect(page.locator('[data-timing-refresh="a"]')).toContainText('6.94 ms');
  await expect(page.locator('[data-timing-status]')).toContainText('Shared hypothetical example loaded');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://sense6.net${route}`);
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

for (const locale of ['fr', 'ja']) {
  test(`${locale} theme control keeps its visible label in the accessible name @pr-smoke`, async ({
    page,
  }) => {
    await gotoHydrated(page, `/${locale}/`);
    const messages = await loadMessages(locale);
    const accessibleName = `${messages.get('Theme')} ${messages.get('Toggle light and dark theme')}`;
    const toggle = page.locator('[data-bronto-theme-toggle]');

    // The narrow header hides its text visually. Explicit label references keep
    // the same localized name available in both header presentations.
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(toggle).toHaveAccessibleName(accessibleName);
      const wasDark = (await page.locator('html').getAttribute('data-theme')) === 'dark';
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', wasDark ? 'light' : 'dark');
      await expect(toggle).toHaveAttribute('aria-pressed', String(!wasDark));
      await expect(toggle).toHaveAccessibleName(accessibleName);
    }

    await page.locator('[data-locale-select]').selectOption('en');
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(toggle).toHaveAccessibleName('Theme Toggle light and dark theme');
  });
}

test('the gallery opens a localized experiment with route CSS', async ({ page }, testInfo) => {
  chromiumOnly(testInfo, 'asserts a computed CSS value, which differs by engine');
  await gotoHydrated(page, '/en/');
  await page
    .getByRole('link', { name: /Tetracromia/i })
    .first()
    .click();

  await expect(page).toHaveURL(/\/en\/tetracromia\/$/);
  await expect(page.getByRole('heading', { name: /Notice colour in three different ways/i })).toBeVisible();
  await expect(page.locator('.tetracromia-hero__instrument')).toHaveCSS('position', 'relative');
});

test('the Tetracromia setup reaches an enabled measured choice', async ({ page }, testInfo) => {
  chromiumOnly(testInfo, 'covered end to end for every browser by the complete journey below');
  await gotoHydrated(page, '/en/tetracromia/');
  await page.locator('[data-action="setup"]').first().click();
  await expect(page.locator('[data-action="start"]')).toBeDisabled();
  await page.locator('#screen-ready').check();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('[data-choice="0"]')).toBeEnabled();
});

test('a complete Screen Colour Lab journey reaches separate observations @pr-smoke', async ({ page }) => {
  test.setTimeout(60_000);
  const metrics = await captureMetrics(page);
  await gotoHydrated(page, '/en/tetracromia/');
  await enterColorLabSetup(page);
  await page.locator('#screen-ready').check();
  await page.locator('[data-action="start"]').click();
  await answerPart(page, 14);
  await answerPart(page, 12);
  await submitSequenceRuns(page, 3);

  await expect(
    page.getByRole('heading', {
      name: /colours apart down to|smallest step this screen can show|colours had to differ/i,
    }),
  ).toBeVisible();
  await expect(page.locator('.result-metric')).toHaveCount(3);
  // Production bundles served on loopback must suppress every journey metric.
  expect(metrics).toEqual([]);
});

test('completed results survive a throwing localStorage getter', async ({ page }, testInfo) => {
  chromiumOnly(testInfo, 'redefines window.localStorage, which WebKit and Firefox handle differently');
  // The same 29-trial journey as the test above, which already budgets 60s.
  // This one inherited the 30s default and failed at a different step on each
  // run under load — the signature of a timeout, not a defect.
  test.setTimeout(60_000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  await gotoHydrated(page, '/en/tetracromia/');
  await enterColorLabSetup(page);
  await page.locator('#screen-ready').check();
  await page.locator('[data-action="start"]').click();
  await answerPart(page, 14);
  await answerPart(page, 12);
  await submitSequenceRuns(page, 3);

  await expect(
    page.getByRole('heading', {
      name: /colours apart down to|smallest step this screen can show|colours had to differ/i,
    }),
  ).toBeVisible();
  await expect(page.locator('.result-metric')).toHaveCount(3);
  await expect(page.locator('[data-tetracromia-journal-status]')).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('a directly loaded lab accepts the first setup click after hydration @pr-smoke', async ({ page }) => {
  await gotoHydrated(page, '/en/tetracromia/');
  // Hydration is a user-ready milestone. The initial page must not be covered
  // by an entry transition that steals a click immediately after it appears.
  await page.locator('[data-action="setup"]').first().click();
  await expect(page.locator('#screen-ready')).toBeVisible();
  await expect(page.locator('[data-action="start"]')).toBeDisabled();
});

test('a display resize pauses an active Screen Colour Lab journey @pr-smoke', async ({ page }) => {
  await gotoHydrated(page, '/en/tetracromia/');
  await enterColorLabSetup(page);
  await page.locator('#screen-ready').check();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('[data-choice="0"]')).toBeEnabled();
  await page.setViewportSize({ width: 900, height: 700 });
  await expect(page.locator('[data-run-break="paused"]')).toContainText(/screen is not as it was/i);
  await page.locator('[data-action="setup"]').click();
  await expect(page.locator('[data-action="start"]')).toBeDisabled();
});

/**
 * Firefox on an ARC runner can report a successful pointer click during
 * first-route scroll/layout settling while the intro remains visible.
 * Retry ONCE through the ordinary keyboard activation path only when
 * setup did not open; never skip setup, consent, or any measured trial.
 */
async function enterColorLabSetup(page) {
  const start = page.locator('[data-action="setup"]').first();
  const ready = page.locator('#screen-ready');
  await expect(start).toBeVisible();
  await start.click();
  if ((await ready.count()) === 0 && (await start.isVisible())) {
    test.info().annotations.push({
      type: 'setup-click-retry',
      description: 'Intro persisted after pointer activation; retried the same setup via keyboard.',
    });
    await start.press('Enter');
  }
  await expect(ready).toBeVisible();
}

async function gotoHydrated(page, route) {
  await page.goto(route);
  await page.locator('#app[data-sense6-hydrated]').waitFor();
  await page.locator('#app > .static-entry').waitFor({ state: 'detached' });
}

async function answerTrials(page, count) {
  const trialNumber = page.locator('.trial-count b');
  for (let trial = 0; trial < count; trial += 1) {
    const previousTrial = await trialNumber.textContent();
    const choice = page.locator('[data-choice="0"]').first();
    await expect(choice).toBeEnabled();
    await choice.click();
    await expect(trialNumber).not.toHaveText(previousTrial);
  }
}

/** Answer a whole part, then continue from the screen that ends it. */
async function answerPart(page, count) {
  await answerTrials(page, count - 1);
  const choice = page.locator('[data-choice="0"]').first();
  await expect(choice).toBeEnabled();
  await choice.click();
  await page.locator('[data-run-break="part"] [data-action="resume"]').click();
}

async function submitSequenceRuns(page, count) {
  const trialNumber = page.locator('.trial-count b');
  const results = page.locator('.results-view');
  for (let run = 0; run < count; run += 1) {
    const previousRun = await trialNumber.textContent();
    const submit = page.locator('[data-action="submit-sequence"]');
    await expect(submit).toBeEnabled();
    await submit.click();
    if (run < count - 1) await expect(trialNumber).not.toHaveText(previousRun);
    else await expect(results).toBeVisible();
  }
}

test('a guide whose translation cannot load stays as served, at its own address @pr-smoke', async ({
  browser,
  page,
}) => {
  // Google recorded /es/tetrachromacy-guide/ as a redirect to English because a
  // single failed file used to replace the page, its address and its canonical.
  const path = '/es/tetrachromacy-guide/';
  const canonical = `https://sense6.net${path}`;
  const spanishFiles = new Set();
  page.on('request', (request) => {
    const file = new URL(request.url()).pathname;
    if (/^\/assets\/es-[^/]+\.js$/.test(file)) spanishFiles.add(file);
  });
  await page.goto(path);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide', {
    timeout: 20_000,
  });
  const heading = await page.locator('main h1').innerText();
  // The interface catalog and the guide catalog are separate files.
  expect(spanishFiles.size).toBe(2);

  for (const file of spanishFiles) {
    // A fresh context: WebKit serves an already loaded module from its cache.
    const context = await browser.newContext();
    const blocked = await context.newPage();
    await blocked.route(`**${file}`, (route) => route.abort('failed'));
    await blocked.goto(new URL(path, page.url()).href);
    await expect(blocked.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'static', {
      timeout: 20_000,
    });
    await expect(blocked).toHaveURL(new RegExp(`${path}$`));
    await expect(blocked.locator('html')).toHaveAttribute('lang', 'es');
    await expect(blocked.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(blocked.locator('main h1')).toHaveText(heading);
    await blocked.locator('[data-locale-select]').selectOption('de');
    await expect(blocked).toHaveURL(/\/de\/tetrachromacy-guide\/$/);
    await context.close();
  }
});
