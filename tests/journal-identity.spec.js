import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { protocolPassport } from '../src/exams/protocols.js';
import {
  expectJournalBaseline,
  journalEntry,
  journalToken,
  selectJournalBaseline,
} from './helpers/journal.js';

const collisions = [
  { label: 'carriage return and line feed', target: 'pair\rid', other: 'pair\nid' },
  { label: 'NUL and replacement character', target: 'pair\0id', other: 'pair\uFFFDid' },
];

for (const pair of collisions) {
  test(`baseline selection distinguishes ${pair.label} @pr-smoke`, async ({ page }) => {
    const current = run('latest', '2026-07-04T12:00:00.000Z', 240);
    const target = run(pair.target, '2026-07-03T12:00:00.000Z', 260);
    const other = run(pair.other, '2026-07-02T12:00:00.000Z', 280);
    await openImport(page, [current, target, other]);
    const row = page.locator('[data-journal-entry]').first();
    // Select the visibly first, newer baseline through its real option, rather
    // than passing an assumed ID encoding to the application.
    await row.locator('[data-journal-baseline]').selectOption({ index: 0 });
    await expect(row.locator('[data-journal-baseline-summary] time')).toHaveAttribute(
      'datetime',
      target.recordedAt,
    );
    await expect(row.getByText('Change -20 ms', { exact: true })).toBeVisible();
  });

  test(`deletion removes only the intended ${pair.label} identity @pr-smoke`, async ({ page }) => {
    const target = run(pair.target, '2026-07-03T12:00:00.000Z', 260);
    const other = run(pair.other, '2026-07-02T12:00:00.000Z', 280);
    await openImport(page, [target, other]);
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('[data-journal-entry]').first().getByRole('button', { name: 'Delete run' }).click();
    await expect(page.locator('[data-journal-entry]')).toHaveCount(1);
    expect(await savedIds(page)).toEqual([other.id]);
  });
}

test('normal import and export preserve every accepted UTF-16 identity @pr-smoke', async ({ page }) => {
  const ids = [
    'pair\rid',
    'pair\nid',
    'pair\0id',
    'pair\uFFFDid',
    'quoted "<tag>&\\id',
    ' \t ',
    'café',
    'cafe\u0301',
    '👁️-色',
    'lone-\uDC00',
    '__proto__',
    'journal-2-0',
    'lone-\uD801',
    'lone-\uD800',
  ];
  const entries = ids.map((id, index) =>
    run(id, new Date(Date.UTC(2026, 6, index + 1, 12)).toISOString(), 300 - index),
  );
  await openImport(page, entries);
  const expected = [...ids].reverse();
  expect(await savedIds(page)).toEqual(expected);
  expect(await exportedIds(page)).toEqual(expected);

  const references = await page
    .locator(
      '[data-journal-entry], [data-journal-delete], [data-journal-baseline], [data-journal-baseline] option',
    )
    .evaluateAll((elements) =>
      elements.map(
        (element) =>
          element.getAttribute('data-journal-entry') ??
          element.getAttribute('data-journal-delete') ??
          element.getAttribute('data-journal-baseline') ??
          element.getAttribute('value'),
      ),
    );
  for (const reference of references) expect(reference).toMatch(/^[a-z0-9-]+$/);

  const current = entries.at(-1);
  const selector = journalEntry(page, current.recordedAt).locator('[data-journal-baseline]');
  await selector.focus();
  for (const baseline of entries.slice(0, -1)) {
    await selectJournalBaseline(page, current.recordedAt, baseline.recordedAt);
    await expectJournalBaseline(page, current.recordedAt, baseline.recordedAt);
    await expect(selector).toBeFocused();
    await expect(
      journalEntry(page, current.recordedAt).getByText('Comparable', { exact: true }),
    ).toBeVisible();
  }
  expect(await savedIds(page)).toEqual(expected);

  page.once('dialog', (dialog) => dialog.accept());
  await journalEntry(page, current.recordedAt).locator('[data-journal-delete]').click();
  await expect(page.locator('[data-journal-entry]')).toHaveCount(entries.length - 1);
  expect(await savedIds(page)).toEqual(expected.slice(1));
  expect(await exportedIds(page)).toEqual(expected.slice(1));
});

test('reordered focus and stale live controls preserve the exact selected identity @pr-smoke', async ({
  page,
}) => {
  const current = run('current\0id', '2026-07-04T12:00:00.000Z', 240);
  const middle = {
    ...run('middle\uFFFDid', '2026-07-03T12:00:00.000Z', 250),
    protocol: protocolPassport('riflessi', 'complete'),
  };
  const selected = run('old\rid', '2026-07-02T12:00:00.000Z', 260);
  const sibling = run('old\nid', '2026-07-01T12:00:00.000Z', 280);
  await openImport(page, [current, middle, selected, sibling]);
  const oldEntryToken = await journalToken(page, current.recordedAt);
  await selectJournalBaseline(page, current.recordedAt, selected.recordedAt);
  const oldOptionToken = await journalToken(page, selected.recordedAt);
  const selector = journalEntry(page, current.recordedAt).locator('[data-journal-baseline]');
  const newer = run('newer-\uD800', '2026-07-05T12:00:00.000Z', 230);
  await beginDeferredImport(page, [newer]);
  await selector.focus();
  page.once('dialog', (dialog) => dialog.accept());
  await page.evaluate(() => window.__resolveIdentityImport());
  await expect(page.locator('[data-journal-entry]')).toHaveCount(5);
  await expect(selector).toBeFocused();
  await expectJournalBaseline(page, current.recordedAt, selected.recordedAt);
  expect(await journalToken(page, current.recordedAt)).not.toBe(oldEntryToken);
  const stored = await page.evaluate(() => localStorage.getItem('sense6:journal'));

  // Replay stale values on a LIVE control. Detached controls cannot exercise
  // the delegated handler and would make this negative check vacuous.
  await selector.evaluate((select, token) => {
    const option = document.createElement('option');
    option.value = token;
    select.append(option);
    select.value = token;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, oldOptionToken);
  await expectJournalBaseline(page, current.recordedAt, selected.recordedAt);
  await expect(selector).toBeFocused();

  const middleToken = await journalToken(page, middle.recordedAt);
  await selector.evaluate(
    (select, tokens) => {
      select.dataset.journalBaseline = tokens.owner;
      select.value = tokens.option;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    },
    { owner: oldEntryToken, option: middleToken },
  );
  await expectJournalBaseline(page, current.recordedAt, selected.recordedAt);
  await expectJournalBaseline(page, newer.recordedAt, current.recordedAt);

  const dialogs = [];
  const rejectUnexpectedDialog = async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  };
  page.on('dialog', rejectUnexpectedDialog);
  await replayDeleteToken(page, current.recordedAt, oldEntryToken);
  expect(dialogs).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);

  await page.locator('.journal-view > .back-link').click();
  await expect(page.getByRole('heading', { name: /Explore how you see, hear and react/i })).toBeVisible();
  await page.locator('[data-sense6-route="journal"]').first().click();
  await page.locator('[data-journal-filter]').selectOption('riflessi');
  // A generation must not restart at a reused value on an SPA remount.
  await replayDeleteToken(page, current.recordedAt, oldEntryToken);
  expect(dialogs).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('sense6:journal'))).toBe(stored);
  await expectJournalBaseline(page, current.recordedAt, middle.recordedAt);
  page.off('dialog', rejectUnexpectedDialog);
});

async function replayDeleteToken(page, recordedAt, token) {
  const button = journalEntry(page, recordedAt).locator('[data-journal-delete]');
  await button.focus();
  await button.evaluate((element, value) => {
    element.dataset.journalDelete = value;
  }, token);
  await page.keyboard.press('Enter');
  await expect(button).toBeFocused();
}

async function beginDeferredImport(page, entries) {
  const source = JSON.stringify({ format: 'sense6-journal-export', schemaVersion: 2, entries });
  await page.evaluate((contents) => {
    let resolveText;
    const pending = new Promise((resolve) => {
      resolveText = resolve;
    });
    const file = new File([contents], 'synthetic-identity.json', { type: 'application/json' });
    Object.defineProperty(file, 'text', { value: () => pending });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.querySelector('[data-journal-import]');
    Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    window.__resolveIdentityImport = () => resolveText(contents);
  }, source);
}

async function exportedIds(page) {
  const pending = page.waitForEvent('download');
  await page.locator('[data-journal-export]').click();
  const download = await pending;
  const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(exported.format).toBe('sense6-journal-export');
  expect(exported.schemaVersion).toBe(2);
  return exported.entries.map((entry) => entry.id);
}

async function openImport(page, entries) {
  await page.goto('/en/journal/?metrics=off');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-journal-import]').setInputFiles({
    name: 'synthetic-identity.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'sense6-journal-export', schemaVersion: 2, entries })),
  });
  await expect(page.locator('[data-journal-entry]')).toHaveCount(entries.length);
}

async function savedIds(page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem('sense6:journal')).entries.map((entry) => entry.id),
  );
}

function run(id, recordedAt, value) {
  return {
    id,
    examId: 'riflessi',
    recordedAt,
    locale: 'en',
    quality: 'usable',
    protocol: protocolPassport('riflessi', 'signal'),
    setup: {
      display: '100x100@1',
      inputMode: 'keyboard',
      frameCadence: 16.67,
      physicalSetup: 'seated-stable',
      timingHealth: 'Timing appeared steady',
    },
    qualityEvidence: { signalScheduled: 20, signalValid: 20 },
    measurements: [{ id: 'signal-median', value, unit: 'ms' }],
    notes: [],
  };
}
