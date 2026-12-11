import { expect, test } from '@playwright/test';
import { journalEntry } from './helpers/journal.js';

const storedJournal = JSON.stringify({
  format: 'sense6-journal',
  schemaVersion: 1,
  entries: [
    run('latest', '2026-07-19T12:00:00.000Z'),
    run('middle', '2026-07-18T12:00:00.000Z'),
    run('earliest', '2026-07-17T12:00:00.000Z'),
  ],
});

test.beforeEach(async ({ page }) => {
  await page.addInitScript((journal) => {
    if (localStorage.getItem('sense6:journal') === null) localStorage.setItem('sense6:journal', journal);
  }, storedJournal);
});

test('journal filtering retains keyboard focus and the next toolbar stop @pr-smoke', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/en/journal/?metrics=off');
  const filter = page.locator('[data-journal-filter]');
  await filter.focus();
  await page.keyboard.press('ArrowDown');
  await expect(filter).toHaveValue('tetracromia');
  await expect(filter).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(filter).toHaveValue('color-blindness');
  await expect(filter).toBeFocused();
  await expect(page.locator('[data-journal-entry]')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-journal-export]')).toBeFocused();
  expect(await savedIds(page)).toEqual(['latest', 'middle', 'earliest']);
});

test('deleting journal runs follows the next row, previous row, then toolbar @pr-smoke', async ({ page }) => {
  await page.goto('/en/journal/?metrics=off');
  await journalEntry(page, '2026-07-18T12:00:00.000Z').locator('[data-journal-delete]').focus();
  await confirmKeyboardAction(page);
  await expect(journalEntry(page, '2026-07-17T12:00:00.000Z').locator('[data-journal-delete]')).toBeFocused();
  expect(await savedIds(page)).toEqual(['latest', 'earliest']);

  await confirmKeyboardAction(page);
  await expect(journalEntry(page, '2026-07-19T12:00:00.000Z').locator('[data-journal-delete]')).toBeFocused();
  expect(await savedIds(page)).toEqual(['latest']);

  await confirmKeyboardAction(page);
  await expect(page.locator('[data-journal-filter]')).toBeFocused();
  await expect(page.locator('[data-journal-clear]')).toBeDisabled();
  expect(await savedIds(page)).toEqual([]);
});

test('clearing the journal restores an enabled toolbar control', async ({ page }) => {
  await page.goto('/en/journal/?metrics=off');
  await page.locator('[data-journal-clear]').focus();
  await confirmKeyboardAction(page);
  await expect(page.locator('[data-journal-filter]')).toBeFocused();
  await expect(page.locator('[data-journal-clear]')).toBeDisabled();
  await expect(page.locator('[data-journal-export]')).toBeDisabled();
  expect(await savedIds(page)).toEqual([]);
});

for (const target of ['[data-journal-import]', '[data-journal-filter]', '[data-locale-select]']) {
  test(`an asynchronous journal import respects current focus on ${target}`, async ({ page }) => {
    await page.goto('/en/journal/?metrics=off');
    await page.locator('[data-journal-import]').focus();
    await beginDeferredImport(page);
    await page.locator(target).focus();
    page.once('dialog', (dialog) => dialog.accept());
    await page.evaluate(() => window.__resolveJournalFocusImport());
    await expect(page.locator('[data-journal-entry]')).toHaveCount(4);
    await expect(page.locator(target)).toBeFocused();
    expect(await savedIds(page)).toEqual(['imported', 'latest', 'middle', 'earliest']);
  });
}

test('clearing malformed journal data restores focus after recovery controls disappear', async ({ page }) => {
  await page.goto('/en/journal/?metrics=off');
  await page.evaluate(() => localStorage.setItem('sense6:journal', '{'));
  await page.reload();
  await expect(page.locator('[data-journal-recovery]')).toHaveAttribute('data-journal-recovery', 'malformed');
  await page.locator('[data-journal-recovery-clear]').focus();
  await confirmKeyboardAction(page);
  await expect(page.locator('[data-journal-recovery]')).toHaveCount(0);
  await expect(page.locator('[data-journal-filter]')).toBeEnabled();
  await expect(page.locator('[data-journal-filter]')).toBeFocused();
  await expect(page.locator('[data-journal-entry]')).toHaveCount(0);
});

async function confirmKeyboardAction(page) {
  page.once('dialog', (dialog) => dialog.accept());
  await page.keyboard.press('Enter');
}

async function savedIds(page) {
  return page.evaluate(() =>
    (JSON.parse(localStorage.getItem('sense6:journal'))?.entries ?? []).map((entry) => entry.id),
  );
}

async function beginDeferredImport(page) {
  const source = JSON.stringify({
    format: 'sense6-journal-export',
    schemaVersion: 1,
    entries: [run('imported', '2026-07-20T12:00:00.000Z')],
  });
  await page.evaluate((contents) => {
    let resolveText;
    const pending = new Promise((resolve) => {
      resolveText = resolve;
    });
    const file = new File([contents], 'synthetic-journal.json', { type: 'application/json' });
    Object.defineProperty(file, 'text', { value: () => pending });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    const input = document.querySelector('[data-journal-import]');
    Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    window.__resolveJournalFocusImport = () => resolveText(contents);
  }, source);
}

function run(id, recordedAt) {
  return {
    id,
    examId: 'tetracromia',
    recordedAt,
    locale: 'en',
    quality: 'usable',
    setup: { display: '100x100@1', viewport: '800x600', gamut: 'srgb' },
    measurements: [{ id: 'overall', value: 70, unit: '/100' }],
    notes: [],
  };
}
