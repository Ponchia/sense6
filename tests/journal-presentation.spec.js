import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { protocolPassport } from '../src/exams/protocols.js';
import { journalCopy, prepareJournalCopy } from '../src/journal-copy.js';
import { JOURNAL_EXPORT_SCHEMA } from '../src/lib/journal.js';

const previous = run('previous', '2026-07-02T12:00:00.000Z', 'complete', 260);
const current = run('current', '2026-07-03T12:00:00.000Z', 'signal', 240);
const history = [current, previous];

for (const locale of ['en', 'ar', 'ja']) {
  test(`${locale} filtered journal keeps its total and recovers all instruments${locale === 'en' ? ' @pr-smoke' : ''}`, async ({
    page,
  }) => {
    await prepareJournalCopy(locale);
    const copy = journalCopy(locale);
    await page.setViewportSize({ width: 320, height: 568 });
    await openJournal(page, history, locale);
    const original = await page.evaluate(() => localStorage.getItem('sense6:journal'));
    const filter = page.locator('[data-journal-filter]');
    await filter.focus();
    await filter.selectOption('udito');

    await expect(page.locator('.journal-count')).toHaveText(`2 ${copy.entries}`);
    await expect(page.getByRole('heading', { name: copy.filteredEmptyTitle, exact: true })).toBeVisible();
    const empty = page.locator('[data-journal-filtered-empty]');
    await expect(empty).toBeVisible();
    await expect(empty.locator('.ui-eyebrow')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: copy.emptyTitle, exact: true })).toHaveCount(0);
    await expect(empty.getByText(copy.empty, { exact: true })).toHaveCount(0);
    await expect(page.locator('[data-journal-entry]')).toHaveCount(0);
    await expect(page.locator('[data-journal-starter]')).toHaveCount(0);
    await expect(page.locator('[data-journal-export]')).toBeEnabled();
    await expect(page.locator('[data-journal-clear]')).toBeEnabled();
    await expect(filter).toBeFocused();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    ).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    const showAll = empty.getByRole('button', { name: copy.all, exact: true });
    await expect(showAll).toHaveAttribute('data-journal-show-all', '');
    await showAll.focus();
    await page.keyboard.press('Enter');
    await expect(filter).toHaveValue('all');
    await expect(filter).toBeFocused();
    await expect(page.locator('[data-journal-entry]')).toHaveCount(2);
    await expect(page.locator('[data-journal-filtered-empty]')).toHaveCount(0);
    await expect(page.locator('.journal-count')).toHaveText(`2 ${copy.entries}`);
    expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(original);
  });
}

test('a genuinely empty journal keeps its existing introduction even with an instrument filter', async ({
  page,
}) => {
  await openJournal(page, []);
  const copy = journalCopy('en');
  await page.locator('[data-journal-filter]').selectOption('udito');
  await expect(page.getByRole('heading', { name: copy.emptyTitle, exact: true })).toBeVisible();
  await expect(page.getByText(copy.empty, { exact: true })).toBeVisible();
  await expect(page.locator('.journal-count')).toHaveText(`0 ${copy.entries}`);
  await expect(page.locator('[data-journal-starter]')).toBeVisible();
  await expect(page.locator('[data-journal-filtered-empty]')).toHaveCount(0);
  await expect(page.locator('[data-journal-show-all]')).toHaveCount(0);
  await expect(page.locator('[data-journal-export]')).toBeDisabled();
  await expect(page.locator('[data-journal-clear]')).toBeDisabled();

  await page.evaluate(() => localStorage.setItem('sense6:journal', '{'));
  await page.reload();
  await expect(page.locator('[data-journal-recovery]')).toHaveAttribute('data-journal-recovery', 'malformed');
  await expect(
    page.locator('[data-journal-filtered-empty], .journal-empty, [data-journal-starter]'),
  ).toHaveCount(0);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Blocked for the fixture', 'SecurityError');
      },
    });
  });
  await page.reload();
  await expect(page.locator('[data-journal-recovery]')).toHaveAttribute(
    'data-journal-recovery',
    'inaccessible',
  );
  await expect(
    page.locator('[data-journal-filtered-empty], .journal-empty, [data-journal-starter]'),
  ).toHaveCount(0);
});

test('compound protocol differences render one accurate explanation @pr-smoke', async ({ page }) => {
  await openJournal(page, history);
  const copy = journalCopy('en');
  // The fixture is strictly newest-first. No stored ID is a DOM selector or option value.
  const row = page.locator('[data-journal-entry]').first();
  const comparison = row.locator('.journal-comparison');
  await expect(comparison.locator('strong')).toHaveText(copy.notComparable);
  await expect(comparison.locator('li')).toHaveCount(1);
  await expect(comparison.locator('li')).toHaveText([copy.reasonProtocol]);
  await expect(comparison.getByText(copy.reasonMinor, { exact: true })).toHaveCount(0);
  await expect(row.getByText(/^Change /)).toHaveCount(0);
});

test('every recorded protocol field gets a protocol explanation rather than a setup fallback', async ({
  page,
}) => {
  await openJournal(page, history);
  const copy = journalCopy('en');
  for (const field of JOURNAL_EXPORT_SCHEMA.protocol) {
    await test.step(field, async () => {
      const older = {
        ...previous,
        protocol: { ...current.protocol, [field]: `${current.protocol[field]}-different` },
      };
      await replaceEntries(page, [current, older]);
      const row = page.locator('[data-journal-entry]').first();
      await expect(row.locator('.journal-comparison strong')).toHaveText(copy.notComparable);
      await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonProtocol]);
      await expect(row.getByText(/^Change /)).toHaveCount(0);
    });
  }
});

test('setup explanations deduplicate while distinct caution messages remain visible', async ({ page }) => {
  const setupChanged = {
    ...previous,
    protocol: current.protocol,
    setup: { ...previous.setup, display: 'different-display', inputMode: 'pointer' },
  };
  await openJournal(page, [current, setupChanged]);
  const copy = journalCopy('en');
  let row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.notComparable);
  await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonSetup]);
  await expect(row.getByText(/^Change /)).toHaveCount(0);

  const hearingPrevious = {
    ...previous,
    examId: 'udito',
    protocol: protocolPassport('udito'),
    setup: { device: 'headphones', connection: 'wired', sampleRate: 48000, interruptions: 0 },
    measurements: [{ id: 'range-hz', value: 10000, unit: 'Hz' }],
  };
  const hearingCurrent = {
    ...hearingPrevious,
    id: 'hearing-current',
    recordedAt: current.recordedAt,
    quality: 'limited',
    setup: { ...hearingPrevious.setup, interruptions: 1 },
  };
  await replaceEntries(page, [hearingCurrent, hearingPrevious]);
  row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.caution);
  await expect(row.locator('.journal-comparison li')).toHaveText([
    copy.reasonMinor,
    copy.reasonVolume,
    copy.reasonLimited,
  ]);
  await expect(row.getByText('Change 0 Hz', { exact: true })).toBeVisible();

  const changedConnection = {
    ...hearingCurrent,
    quality: 'usable',
    setup: { ...hearingPrevious.setup, connection: 'bluetooth' },
  };
  await replaceEntries(page, [changedConnection, hearingPrevious]);
  row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.notComparable);
  await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonSetup]);
  await expect(row.getByText(/^Change /)).toHaveCount(0);
});

test('eye coverage explanations preserve blocked and caution states', async ({ page }) => {
  const older = acuityRun(previous.id, previous.recordedAt, ['left']);
  const newer = acuityRun(current.id, current.recordedAt, ['right']);
  await openJournal(page, [newer, older]);
  const copy = journalCopy('en');
  let row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.notComparable);
  await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonEyes]);
  await expect(row.getByText(/^Change /)).toHaveCount(0);

  const full = acuityRun(previous.id, previous.recordedAt, ['left', 'right']);
  const repeatedLeft = acuityRun(current.id, current.recordedAt, ['left']);
  await replaceEntries(page, [repeatedLeft, full]);
  row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.caution);
  await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonEyes]);
  await expect(row.getByText(/^Change /)).toHaveCount(1);

  const missing = acuityRun(previous.id, previous.recordedAt, ['left']);
  delete missing.setup.completedEyes;
  delete missing.setup.completionVariant;
  missing.measurements = [{ id: 'high', value: 3, unit: 'arcmin' }];
  await replaceEntries(page, [repeatedLeft, missing]);
  row = page.locator('[data-journal-entry]').first();
  await expect(row.locator('.journal-comparison strong')).toHaveText(copy.notComparable);
  await expect(row.locator('.journal-comparison li')).toHaveText([copy.reasonEyes]);
  await expect(row.getByText(/^Change /)).toHaveCount(0);
});

function acuityRun(id, recordedAt, eyes) {
  return {
    ...run(id, recordedAt, 'signal', 240),
    examId: 'acutezza',
    protocol: protocolPassport('acutezza'),
    setup: {
      display: '100x100@1',
      correction: 'glasses',
      contrastPercent: 10,
      theme: 'light',
      distanceMm: 500,
      calibrationState: 'measured',
      cardWidthCssPx: 320,
      completedEyes: [...eyes].sort().join(','),
      completionVariant: eyes.length === 2 ? 'both-eyes' : 'single-eye',
    },
    qualityEvidence: {},
    measurements: eyes.map((eye) => ({ id: `${eye}-high`, value: eye === 'left' ? 3 : 6, unit: 'arcmin' })),
    notes: [],
  };
}

async function openJournal(page, entries, locale = 'en') {
  await page.addInitScript(
    (journal) => {
      if (sessionStorage.getItem('sense6:presentation-fixture-loaded')) return;
      localStorage.setItem('sense6:journal', journal);
      sessionStorage.setItem('sense6:presentation-fixture-loaded', '1');
    },
    JSON.stringify({ format: 'sense6-journal', schemaVersion: 2, entries }),
  );
  await page.goto(`/${locale}/journal/?metrics=off`);
}

async function replaceEntries(page, entries) {
  await page.evaluate(
    (journal) => localStorage.setItem('sense6:journal', journal),
    JSON.stringify({ format: 'sense6-journal', schemaVersion: 2, entries }),
  );
  await page.reload();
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
