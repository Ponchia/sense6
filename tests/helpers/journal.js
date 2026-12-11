import { expect } from '@playwright/test';

// Fixture timestamps must be unique. The visible date is a semantic anchor;
// imported IDs and ephemeral token numbering are not part of this test API.
export function journalEntry(page, recordedAt) {
  return page.locator('[data-journal-entry]').filter({
    has: page.locator(`header time[datetime="${recordedAt}"]`),
  });
}

export async function journalToken(page, recordedAt) {
  const row = journalEntry(page, recordedAt);
  await expect(row).toHaveCount(1);
  const token = await row.getAttribute('data-journal-entry');
  expect(token).not.toBeNull();
  return token;
}

export async function selectJournalBaseline(page, recordedAt, baselineDate) {
  const token = await journalToken(page, baselineDate);
  await journalEntry(page, recordedAt).locator('[data-journal-baseline]').selectOption(token);
}

export async function expectJournalBaseline(page, recordedAt, baselineDate) {
  const row = journalEntry(page, recordedAt);
  await expect(row.locator('[data-journal-baseline-summary] time')).toHaveAttribute('datetime', baselineDate);
  await expect(row.locator('[data-journal-baseline]')).toHaveValue(await journalToken(page, baselineDate));
}
