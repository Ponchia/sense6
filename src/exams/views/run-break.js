/**
 * Screens shown between stimuli: a paused run, and the end of one part.
 * Neither shows a stimulus, so nothing on them can be measured or learned. The
 * end-of-part buttons start disabled; the caller's double-tap guard opens them.
 */

/** @typedef {(source: string, values?: Record<string, string | number>) => string} Translate */
/** @typedef {'left' | 'display'} PauseReason */

/**
 * @param {{ translate: Translate, reason: PauseReason, resumeAction: string, restartAction: string, finishAction?: string }} context
 */
export function pausedRunMarkup({ translate: t, reason, resumeAction, restartAction, finishAction = '' }) {
  const explanation =
    reason === 'display'
      ? t('The screen is not as it was when you started. Turn or resize it back to continue, or start again.')
      : t('Your answers so far are kept. You will see a fresh picture when you continue.');
  return breakMarkup({
    kind: 'paused',
    heading: t('Paused'),
    text: explanation,
    actions: `${button(resumeAction, t('Continue'), true)}${finishAction ? button(finishAction, t('See the results so far')) : ''}${reason === 'display' ? button(restartAction, t('Start again')) : ''}`,
  });
}

/**
 * @param {{ translate: Translate, part: number, total: number, next: string, prompt: string, resumeAction: string, finishAction: string }} context
 */
export function partDoneMarkup({ translate: t, part, total, next, prompt, resumeAction, finishAction }) {
  return breakMarkup({
    kind: 'part',
    heading: t('Part {part} of {total} is done.', { part, total }),
    text: t('Next: {name}. {prompt}', { name: next, prompt }),
    actions: `${button(resumeAction, t('Continue'), true, true)}${button(finishAction, t('See the results so far'), false, true)}`,
  });
}

/** @param {{ kind: string, heading: string, text: string, actions: string }} content */
function breakMarkup({ kind, heading, text, actions }) {
  return `
    <section class="setup-view run-break ui-container" data-run-break="${kind}">
      <h1 tabindex="-1" data-run-break-title>${heading}</h1>
      <p>${text}</p>
      <div class="ui-cluster">${actions}</div>
    </section>`;
}

/** @param {string} action @param {string} label @param {boolean} [primary] @param {boolean} [disabled] */
function button(action, label, primary = false, disabled = false) {
  return `<button class="ui-button ${primary ? 'ui-button--lg' : 'ui-button--ghost'}" type="button" data-action="${action}"${disabled ? ' disabled' : ''}>${label}${primary ? ' <span aria-hidden="true">→</span>' : ''}</button>`;
}
