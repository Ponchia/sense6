import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { legacyProtocolPassport, protocolPassport } from '../src/exams/protocols.js';
import { journalCopy, prepareJournalCopy } from '../src/journal-copy.js';
import { journalEntry, journalToken, selectJournalBaseline } from './helpers/journal.js';

const signalOld = run('signal-old', '2026-07-01T12:00:00.000Z', 'signal', 260);
const completeMiddle = run('complete-middle', '2026-07-02T12:00:00.000Z', 'complete', 250);
const signalNew = run('signal-new', '2026-07-03T12:00:00.000Z', 'signal', 240);
const history = [signalNew, completeMiddle, signalOld];

test('an explicit earlier baseline preserves protocol and setup guards @pr-smoke', async ({ page }) => {
  const pointer = run('pointer-old', '2026-06-30T12:00:00.000Z', 'signal', 280);
  pointer.setup.inputMode = 'pointer';
  const legacy = run('legacy-old', '2026-06-29T12:00:00.000Z', 'signal', 300);
  legacy.protocol = legacyProtocolPassport('riflessi');
  const foreign = {
    ...signalOld,
    id: 'foreign-old',
    recordedAt: '2026-06-28T12:00:00.000Z',
    examId: 'tetracromia',
    protocol: protocolPassport('tetracromia'),
  };
  const later = run('later-run', '2026-07-04T12:00:00.000Z', 'signal', 230);
  await openJournal(page, [...history, pointer, legacy, foreign, later]);
  const stored = await page.evaluate(() => localStorage.getItem('sense6:journal'));
  const current = journalEntry(page, signalNew.recordedAt);
  const selector = current.getByLabel('Compare with an earlier run');

  await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
  expect(
    await selector.locator('option').evaluateAll((options) => options.map((option) => option.value)),
  ).toEqual(
    await Promise.all(
      [completeMiddle, signalOld, pointer, legacy].map((entry) => journalToken(page, entry.recordedAt)),
    ),
  );
  await expect(current.locator('[data-journal-baseline-summary]')).toContainText('Complete set');
  await expect(current.locator('[data-journal-baseline-summary] time')).toHaveAttribute(
    'datetime',
    completeMiddle.recordedAt,
  );
  await expect(current.getByText('Not comparable', { exact: true })).toBeVisible();
  await expect(current.getByText(/^Change /)).toHaveCount(0);

  await selectJournalBaseline(page, signalNew.recordedAt, signalOld.recordedAt);
  await expect(current.getByText('Comparable', { exact: true })).toBeVisible();
  await expect(current.getByText('Change -20 ms', { exact: true })).toBeVisible();
  await expect(current.locator('[data-journal-baseline-summary]')).toContainText('Signal');
  await expect(current.locator('[data-journal-baseline-summary] time')).toHaveAttribute(
    'datetime',
    signalOld.recordedAt,
  );

  for (const entry of [completeMiddle, pointer, legacy]) {
    await selector.selectOption(await journalToken(page, entry.recordedAt));
    await expect(current.getByText('Not comparable', { exact: true })).toBeVisible();
    await expect(current.getByText(/^Change /)).toHaveCount(0);
  }
  // Even a forged option cannot compare a newer, same-time, other-instrument,
  // or nonexistent record. It returns to the real immediate previous run.
  for (const entry of [later, signalNew, foreign, null]) {
    const token = entry ? await journalToken(page, entry.recordedAt) : 'missing-run';
    await selector.evaluate((select, value) => {
      const option = document.createElement('option');
      option.value = value;
      select.append(option);
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }, token);
    await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
    await expect(current.getByText(/^Change /)).toHaveCount(0);
  }
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);
});

test('imported IDs with spaces and quotes keep a resolvable comparison description', async ({ page }) => {
  await openJournal(page, history);
  const imported = run('imported run "quoted"', '2026-07-04T12:00:00.000Z', 'signal', 230);
  await importEntries(page, [imported]);
  const current = journalEntry(page, imported.recordedAt);
  const token = await journalToken(page, imported.recordedAt);
  expect(token).not.toBe(imported.id);
  const selector = current.getByLabel('Compare with an earlier run');
  await expect(selector).toHaveAttribute('data-journal-baseline', token);
  await expect(selector).toHaveValue(await journalToken(page, signalNew.recordedAt));
  await expect(current.getByText('Change -10 ms', { exact: true })).toBeVisible();

  for (const [baseline, expectedStatus] of [
    [completeMiddle, 'Not comparable'],
    [signalOld, 'Comparable'],
  ]) {
    await selector.selectOption(await journalToken(page, baseline.recordedAt));
    const description = await selector.evaluate((select) => {
      const references = (select.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      return references.map((id) => ({
        exists: Boolean(document.getElementById(id)),
        status: document.getElementById(id)?.querySelector('strong')?.textContent,
      }));
    });
    expect(description).toEqual([{ exists: true, status: expectedStatus }]);
    await expect(current.getByText(/^Change /)).toHaveCount(baseline === signalOld ? 1 : 0);
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('baseline choices survive filtering but stay local to the mounted journal', async ({ page }) => {
  await openJournal(page, history);
  const selector = journalEntry(page, signalNew.recordedAt).locator('[data-journal-baseline]');
  const stored = await page.evaluate(() => localStorage.getItem('sense6:journal'));
  await selectJournalBaseline(page, signalNew.recordedAt, signalOld.recordedAt);
  await page.locator('[data-journal-filter]').selectOption('udito');
  await expect(page.locator('[data-journal-entry]')).toHaveCount(0);
  await page.locator('[data-journal-filter]').selectOption('all');
  await expect(selector).toHaveValue(await journalToken(page, signalOld.recordedAt));
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);
  await page.reload();
  await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);
});

test('deletion and import eviction discard missing baselines', async ({ page }) => {
  await openJournal(page, history);
  const selector = journalEntry(page, signalNew.recordedAt).locator('[data-journal-baseline]');
  await selectJournalBaseline(page, signalNew.recordedAt, signalOld.recordedAt);
  page.once('dialog', (dialog) => dialog.accept());
  await journalEntry(page, signalOld.recordedAt).locator('[data-journal-delete]').click();
  await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
  await expect(selector.locator('option')).toHaveCount(1);

  await importEntries(page, [signalOld]);
  await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
  await selectJournalBaseline(page, signalNew.recordedAt, signalOld.recordedAt);
  const additions = Array.from({ length: 98 }, (_, index) =>
    run(`imported-${index}`, '2026-07-04T12:00:00.000Z', 'signal', 245),
  );
  await importEntries(page, additions);
  await expect(page.locator('[data-journal-entry]')).toHaveCount(100);
  await expect(selector).toHaveValue(await journalToken(page, completeMiddle.recordedAt));
  await expect(selector.locator('option')).toHaveCount(1);
  await expect(journalEntry(page, signalNew.recordedAt).getByText(/^Change /)).toHaveCount(0);
  const ids = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('sense6:journal')).entries.map((entry) => entry.id),
  );
  expect(ids).not.toContain('signal-old');
});

for (const locale of ['ar', 'ja']) {
  test(`${locale} baseline controls show localized scopes without narrow-screen overflow`, async ({
    page,
  }) => {
    await prepareJournalCopy(locale);
    const copy = journalCopy(locale);
    await page.setViewportSize({ width: 320, height: 568 });
    await openJournal(page, history, locale);
    const current = journalEntry(page, signalNew.recordedAt);
    const selector = current.getByLabel(copy.compare);
    await expect(selector.locator('option:checked')).toContainText(copy.scopes.complete);
    await selectJournalBaseline(page, signalNew.recordedAt, signalOld.recordedAt);
    await expect(current.locator('[data-journal-baseline-summary]')).toContainText(copy.scopes.signal);
    await expect(current.getByText(copy.comparable, { exact: true })).toBeVisible();
    const box = await selector.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('only a current stored Signal protocol repeats its scope through normal preparation @pr-smoke', async ({
  page,
}) => {
  const unknown = {
    ...signalOld,
    id: 'unknown-protocol',
    recordedAt: '2026-06-28T12:00:00.000Z',
    protocol: { ...signalOld.protocol, methodVersion: 'riflessi-unknown' },
  };
  const legacy = {
    ...signalOld,
    id: 'legacy-protocol',
    recordedAt: '2026-06-27T12:00:00.000Z',
    protocol: legacyProtocolPassport('riflessi'),
  };
  const changedMethod = {
    ...signalOld,
    id: 'changed-policy',
    recordedAt: '2026-06-26T12:00:00.000Z',
    protocol: { ...signalOld.protocol, responsePolicy: 'unknown policy' },
  };
  await openJournal(page, [...history, unknown, legacy, changedMethod], 'it');
  const stored = await page.evaluate(() => localStorage.getItem('sense6:journal'));
  const repeat = journalEntry(page, signalNew.recordedAt).locator('[data-journal-return]');
  await expect(repeat).toContainText(journalCopy('it').repeatScope);
  await expect(repeat).toHaveAttribute('href', '/it/riflessi/?scope=signal');
  expect(await repeat.getAttribute('data-sense6-route')).toBeNull();
  for (const entry of [completeMiddle, unknown, legacy, changedMethod]) {
    await expect(journalEntry(page, entry.recordedAt).locator('[data-journal-return]')).toHaveAttribute(
      'href',
      '/it/riflessi/',
    );
  }
  await repeat.click();
  await expect(page).toHaveURL(/\/it\/riflessi\/\?scope=signal$/);
  await expect(page.locator('[data-rx-scope-picker] [data-scope="signal"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('[data-rx-consent]')).not.toBeChecked();
  await expect(page.locator('[data-action="rx-start"]')).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);
});

async function openJournal(page, entries, locale = 'en') {
  await page.addInitScript(
    (journal) => {
      if (sessionStorage.getItem('sense6:baseline-fixture-loaded')) return;
      localStorage.setItem('sense6:journal', journal);
      sessionStorage.setItem('sense6:baseline-fixture-loaded', '1');
    },
    JSON.stringify({ format: 'sense6-journal', schemaVersion: 2, entries }),
  );
  await page.goto(`/${locale}/journal/`);
}

async function importEntries(page, entries) {
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-journal-import]').setInputFiles({
    name: 'journal-fixture.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'sense6-journal-export', schemaVersion: 2, entries })),
  });
}

function run(id, recordedAt, profileId, value) {
  return {
    id,
    examId: 'riflessi',
    recordedAt,
    locale: 'en',
    quality: 'usable',
    protocol: protocolPassport('riflessi', profileId),
    setup: {
      display: '100x100@1',
      inputMode: 'keyboard',
      frameCadence: 16.67,
      physicalSetup: 'seated-stable',
      timingHealth: 'Timing appeared steady',
    },
    qualityEvidence: { signalScheduled: 20, signalValid: 20 },
    measurements: [{ id: 'signal-median', value, unit: 'ms' }],
    notes: ['device-relative-custom-tasks'],
  };
}
