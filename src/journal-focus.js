/**
 * Focus belongs to the current journal interaction, including while a file read
 * is pending. Capture immediately before replacing the view, never before an
 * asynchronous import starts.
 *
 * @typedef {{ selector: string, rowId: string | null, rowIds: string[] }} JournalFocus
 */

const CONTROL_SELECTORS = [
  '[data-journal-filter]',
  '[data-journal-export]',
  '[data-journal-import]',
  '[data-journal-clear]',
  '[data-journal-delete]',
  '[data-journal-baseline]',
  '[data-journal-return]',
  '[data-journal-guide]',
  '[data-journal-raw-backup]',
  '[data-journal-recovery-clear]',
  '[data-journal-starter]',
  '.journal-view > .back-link',
];

/** @param {HTMLElement} app @returns {JournalFocus | null} */
export function captureJournalFocus(app) {
  const active = app.ownerDocument.activeElement;
  if (!(active instanceof HTMLElement) || !app.contains(active)) return null;
  const selector = CONTROL_SELECTORS.find((candidate) => active.matches(candidate));
  if (!selector) return null;
  return {
    selector,
    rowId: active.closest('[data-journal-entry]')?.getAttribute('data-journal-entry') ?? null,
    rowIds: [...app.querySelectorAll('[data-journal-entry]')]
      .map((row) => row.getAttribute('data-journal-entry') ?? '')
      .filter(Boolean),
  };
}

/** @param {HTMLElement} app @param {JournalFocus | null} previous */
export function restoreJournalFocus(app, previous) {
  if (!previous) return;
  if (previous.rowId === null) {
    if (focusControl(app.querySelector(previous.selector))) return;
  } else {
    if (focusRowControl(findRow(app, previous.rowId), previous.selector)) return;
    const index = previous.rowIds.indexOf(previous.rowId);
    // Deleting a row keeps the next row at the same place in the reading order.
    // If there is no next row, return to the nearest surviving earlier row.
    const neighbors = [...previous.rowIds.slice(index + 1), ...previous.rowIds.slice(0, index).reverse()];
    for (const id of neighbors) {
      if (focusRowControl(findRow(app, id), previous.selector)) return;
    }
  }
  for (const selector of ['[data-journal-filter]', '[data-journal-import]', '.journal-view > .back-link']) {
    if (focusControl(app.querySelector(selector))) return;
  }
}

/** @param {HTMLElement} app @param {string} id */
function findRow(app, id) {
  return [...app.querySelectorAll('[data-journal-entry]')].find(
    (row) => row.getAttribute('data-journal-entry') === id,
  );
}

/** @param {Element | undefined} row @param {string} selector */
function focusRowControl(row, selector) {
  if (!row) return false;
  return (
    focusControl(row.querySelector(selector)) ||
    focusControl(row.querySelector('[data-journal-delete]')) ||
    focusControl(row.querySelector('[data-journal-return]'))
  );
}

/** @param {Element | null} element */
function focusControl(element) {
  if (!(element instanceof HTMLElement) || element.matches(':disabled, [aria-disabled="true"]')) return false;
  // Let the browser reveal a fallback that moved outside the viewport.
  element.focus();
  return element.ownerDocument.activeElement === element;
}
