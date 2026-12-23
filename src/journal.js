import { toast } from '@ponchia/ui/behaviors';
import { examContract } from './exams/contracts.js';
import { protocolPassport } from './exams/protocols.js';
import { relatedGuideFor } from './exams/related-guide.js';
import { journalCopy, journalMetricLabel, journalSetupLabel } from './journal-copy.js';
import { captureJournalFocus, restoreJournalFocus } from './journal-focus.js';
import { journalRecoveryCopy } from './journal-recovery-copy.js';
import {
  clearJournal,
  compareJournalEntries,
  exportJournal,
  importJournal,
  JOURNAL_DISCLOSURE_KEYS,
  JOURNAL_EXPORT_SCHEMA,
  JOURNAL_LIMITS,
  measurementChanges,
  previewJournalImport,
  readJournalState,
  removeJournalEntry,
} from './lib/journal.js';
import { localeMetadata } from './locales.js';

// Keep obsolete DOM references invalid even after a journal route remount.
// Stored IDs remain exact JavaScript strings and never cross the HTML parser.
let journalRenderGeneration = 0;

export function renderJournal(context) {
  const { app, exams, locale, localeHref, t } = context;
  const copy = journalCopy(locale);
  const recoveryCopy = journalRecoveryCopy(locale);
  const dateFormatter = new Intl.DateTimeFormat(localeMetadata(locale).languageTag, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const controller = new AbortController();
  let filter = 'all';
  const baselines = new Map();
  let entryIds = new Map();

  render();

  app.addEventListener('change', handleChange, { signal: controller.signal });
  app.addEventListener('click', handleClick, { signal: controller.signal });

  function render() {
    const focus = captureJournalFocus(app, entryIds);
    const journal = readJournalState();
    const entries = journal.entries;
    reconcileBaselines(entries, baselines);
    const generation = ++journalRenderGeneration;
    const runLabels = new Map(
      entries.map((entry, index) => [
        entry.id,
        {
          token: `journal-${generation}-${index}`,
          comparisonId: `journal-comparison-${index}`,
          date: dateFormatter.format(new Date(entry.recordedAt)),
          scope: scopeLabel(entry, copy),
        },
      ]),
    );
    entryIds = new Map([...runLabels].map(([id, label]) => [label.token, id]));
    const recoveryRequired = !journal.writable;
    const visible = filter === 'all' ? entries : entries.filter((entry) => entry.examId === filter);
    app.innerHTML = `
      <article class="journal-view ui-container ui-container--wide">
        <a class="back-link" data-sense6-route="" href="${localeHref('')}"><span aria-hidden="true">←</span> ${escapeHtml(copy.back)}</a>
        <header class="journal-hero">
          <div>
            <p class="ui-eyebrow">${escapeHtml(copy.eyebrow)}</p>
            <h1>${escapeHtml(copy.title)}</h1>
            <p>${escapeHtml(copy.intro)}</p>
            ${!recoveryRequired && entries.length === 0 ? `<a class="ui-button journal-empty__starter journal-hero__starter" data-journal-starter href="${escapeAttribute(`${localeHref('riflessi')}?scope=signal`)}">${escapeHtml(t('Try a short reaction test'))} <span aria-hidden="true">→</span></a>` : ''}
          </div>
          <aside class="ui-alert ui-alert--info"><div class="ui-alert__body"><p>${escapeHtml(copy.privacy)}</p><ul class="journal-export-disclosure">${JOURNAL_DISCLOSURE_KEYS.map((key) => `<li>${escapeHtml(copy.exportDisclosure[key])}</li>`).join('')}</ul></div></aside>
        </header>
        ${recoveryMarkup(journal, recoveryCopy)}
        <div class="journal-toolbar">
          <label><span>${escapeHtml(copy.filter)}</span><select data-journal-filter${recoveryRequired ? ' disabled' : ''}>${filterOptions(exams, copy, filter, t)}</select></label>
          <div class="ui-cluster">
            <button class="ui-button ui-button--ghost" type="button" data-journal-export${entries.length ? '' : ' disabled'}>${escapeHtml(copy.export)}</button>
            <label class="ui-button ui-button--ghost journal-import"${recoveryRequired ? ' aria-disabled="true"' : ''}>${escapeHtml(copy.import)}<input type="file" accept="application/json,.json" data-journal-import${recoveryRequired ? ' disabled' : ''}></label>
            <button class="ui-button ui-button--subtle" type="button" data-journal-clear${recoveryRequired || entries.length === 0 ? ' disabled' : ''}>${escapeHtml(copy.deleteAll)}</button>
          </div>
        </div>
        ${recoveryRequired ? '' : `<p class="journal-count" aria-live="polite">${entries.length} ${escapeHtml(copy.entries)}</p>`}
        <div data-journal-status class="sr-only" aria-live="polite"></div>
        ${
          recoveryRequired
            ? ''
            : visible.length
              ? `<div class="journal-list">${visible.map((entry) => entryMarkup(entry, entries, exams, copy, locale, localeHref, t, baselines.get(entry.id), runLabels)).join('')}</div>`
              : entries.length
                ? filteredEmptyMarkup(copy)
                : emptyMarkup(copy)
        }
      </article>`;
    restoreJournalFocus(app, focus, entryIds);
  }

  function changeBaseline(baseline) {
    const entryId = entryIds.get(baseline.dataset.journalBaseline);
    const baselineId = entryIds.get(baseline.value);
    if (entryId === undefined || baselineId === undefined) {
      // A stale or unknown UI reference cannot replace a valid selection.
      render();
      return;
    }
    const entries = readJournalState().entries;
    const entry = entries.find((candidate) => candidate.id === entryId);
    if (entry && earlierRuns(entry, entries).some((candidate) => candidate.id === baselineId))
      baselines.set(entry.id, baselineId);
    else baselines.delete(entryId);
    render();
  }

  async function handleChange(event) {
    const baseline = event.target.closest('[data-journal-baseline]');
    if (baseline) {
      changeBaseline(baseline);
      return;
    }
    if (event.target.matches('[data-journal-filter]')) {
      filter = event.target.value;
      render();
      return;
    }
    const input = event.target.closest('[data-journal-import]');
    const file = input?.files?.[0];
    if (!file) return;
    let result = { ok: false, reason: 'too-large' };
    if (file.size <= JOURNAL_LIMITS.maxImportBytes) {
      try {
        const source = await file.text();
        if (controller.signal.aborted) return;
        const preview = previewJournalImport(source);
        if (preview.ok === false) result = preview;
        else if (!window.confirm(importPreviewMessage(copy.importPreview, preview))) {
          input.value = '';
          return;
        } else result = importJournal(source, undefined, preview);
      } catch {
        if (controller.signal.aborted) return;
        result = { ok: false, reason: 'invalid' };
      }
    }
    if (controller.signal.aborted) return;
    if (result.ok) {
      toast(copy.importSuccess, { tone: 'success' });
      render();
    } else {
      toast(result.reason === 'storage' ? copy.storageFailure : copy.importFailure, { tone: 'danger' });
      input.value = '';
    }
  }

  function handleClick(event) {
    if (handleRecoveryClick(event)) return;
    if (event.target.closest('[data-journal-show-all]')) {
      filter = 'all';
      render();
      return;
    }
    const exportButton = event.target.closest('[data-journal-export]');
    if (exportButton) {
      downloadJournal(exportJournal());
      return;
    }
    const deleteButton = event.target.closest('[data-journal-delete]');
    if (deleteButton) {
      const entryId = entryIds.get(deleteButton.dataset.journalDelete);
      if (entryId === undefined) {
        render();
        return;
      }
      if (!window.confirm(copy.confirmOne)) return;
      if (!removeJournalEntry(entryId)) toast(copy.storageFailure, { tone: 'danger' });
      render();
      return;
    }
    if (event.target.closest('[data-journal-clear]') && window.confirm(copy.confirmAll)) {
      if (!clearJournal()) toast(copy.storageFailure, { tone: 'danger' });
      render();
    }
  }

  function handleRecoveryClick(event) {
    const recoveryAction = event.target.closest('[data-journal-raw-backup], [data-journal-recovery-clear]');
    if (!recoveryAction) return false;
    const expectedStatus = recoveryAction.dataset.journalRecoveryState;
    const journal = readJournalState();
    if (journal.status !== expectedStatus) {
      render();
      return true;
    }
    if (recoveryAction.matches('[data-journal-raw-backup]')) {
      if (journal.raw !== null) downloadJournal(journal.raw, { raw: true });
      return true;
    }
    const confirmation = recoveryConfirmation(journal.status, recoveryCopy);
    if (!confirmation || !window.confirm(confirmation)) return true;
    if (!clearJournal()) toast(copy.storageFailure, { tone: 'danger' });
    render();
    return true;
  }

  return () => controller.abort();
}

function entryMarkup(entry, entries, exams, copy, locale, localeHref, t, baselineId, runLabels) {
  const definition = exams.find((exam) => exam.id === entry.examId);
  const relatedGuide = relatedGuideFor(entry.examId, locale);
  const earlier = earlierRuns(entry, entries);
  const previous = earlier.find((candidate) => candidate.id === baselineId) ?? earlier[0];
  const comparison = previous ? compareJournalEntries(entry, previous) : null;
  const policy = examContract(entry.examId)?.journal;
  const explanations = [...new Set(comparison?.reasons.map((reason) => reasonLabel(reason, copy, policy)))];
  const changes = previous ? measurementChanges(entry, previous) : [];
  const label = runLabels.get(entry.id);
  const repeatSignal = isCurrentSignalRun(entry);
  const returnLabel = repeatSignal ? copy.repeatScope : t('Open test');
  const returnHref = `${localeHref(entry.examId)}${repeatSignal ? '?scope=signal' : ''}`;
  return `<section class="journal-entry" data-journal-entry="${escapeAttribute(label.token)}">
    <header>
      <div><p class="ui-eyebrow">${escapeHtml(t(definition?.category ?? entry.examId))}</p><h2>${escapeHtml(t(definition?.name ?? entry.examId))}</h2><p><time datetime="${escapeAttribute(entry.recordedAt)}">${escapeHtml(label.date)}</time> · ${escapeHtml(label.scope)} · ${escapeHtml(t(qualitySource(entry.quality)))}</p></div>
      <button class="ui-button ui-button--subtle ui-button--sm" type="button" data-journal-delete="${escapeAttribute(label.token)}">${escapeHtml(copy.deleteOne)}</button>
    </header>
    <div class="journal-entry__grid">
      <section><h3>${escapeHtml(copy.measurements)}</h3><dl class="journal-measurements">${entry.measurements.map((measurement) => measurementMarkup(measurement, changes, copy, t)).join('')}</dl></section>
      <section><h3>${escapeHtml(copy.setup)}</h3><dl class="journal-setup">${Object.entries(entry.setup)
        .map(
          ([key, value]) =>
            `<div><dt>${escapeHtml(journalSetupLabel(key, locale))}</dt><dd>${escapeHtml(formatValue(key, value, copy, t))}</dd></div>`,
        )
        .join('')}</dl></section>
    </div>
    <aside class="journal-comparison journal-comparison--${comparison?.status ?? 'latest'}">
      ${comparison ? baselinePickerMarkup(entry, earlier, previous, copy, runLabels) : `<p class="ui-eyebrow">${escapeHtml(copy.latest)}</p>`}
      <div id="${escapeAttribute(label.comparisonId)}">
        <strong>${escapeHtml(comparison ? statusLabel(comparison.status, copy) : copy.noPrevious)}</strong>
        ${explanations.length ? `<ul>${explanations.map((explanation) => `<li>${escapeHtml(explanation)}</li>`).join('')}</ul>` : ''}
      </div>
    </aside>
    ${
      definition
        ? `<div class="journal-entry__actions">
      <a class="ui-link"${repeatSignal ? '' : ` data-sense6-route="${escapeAttribute(entry.examId)}"`} data-journal-return href="${escapeAttribute(returnHref)}" aria-label="${escapeAttribute(`${returnLabel}: ${t(definition.name)}`)}">${escapeHtml(returnLabel)} <span aria-hidden="true">→</span></a>
      ${relatedGuide ? `<a class="ui-link" data-sense6-route="${relatedGuide.route}" data-journal-guide href="${escapeAttribute(relatedGuide.href)}">${escapeHtml(relatedGuide.title)} <span aria-hidden="true">→</span></a>` : ''}
    </div>`
        : ''
    }
  </section>`;
}

function earlierRuns(entry, entries) {
  return entries.filter(
    (candidate) => candidate.examId === entry.examId && candidate.recordedAt < entry.recordedAt,
  );
}

function reconcileBaselines(entries, baselines) {
  for (const [entryId, baselineId] of baselines) {
    const entry = entries.find((candidate) => candidate.id === entryId);
    if (!entry || !earlierRuns(entry, entries).some((candidate) => candidate.id === baselineId))
      baselines.delete(entryId);
  }
}

function baselinePickerMarkup(entry, earlier, previous, copy, runLabels) {
  const previousLabel = runLabels.get(previous.id);
  return `<label class="journal-comparison__picker">
    <span class="ui-eyebrow">${escapeHtml(copy.compare)}</span>
    <select data-journal-baseline="${escapeAttribute(runLabels.get(entry.id).token)}" aria-describedby="${escapeAttribute(runLabels.get(entry.id).comparisonId)}">
      ${earlier.map((candidate) => `<option value="${escapeAttribute(runLabels.get(candidate.id).token)}"${candidate.id === previous.id ? ' selected' : ''}>${escapeHtml(`${runLabels.get(candidate.id).date} · ${runLabels.get(candidate.id).scope}`)}</option>`).join('')}
    </select>
  </label>
  <p class="journal-comparison__baseline" data-journal-baseline-summary><time datetime="${escapeAttribute(previous.recordedAt)}">${escapeHtml(previousLabel.date)}</time> · ${escapeHtml(previousLabel.scope)}</p>`;
}

function scopeLabel(entry, copy) {
  const profiles = {
    tetracromia: ['tiles', 'tiles-fields', 'quick-observation'],
    'color-blindness': ['exploratory-adaptive'],
    riflessi: ['signal', 'signal-choice', 'complete'],
    udito: ['focused', 'standard'],
    acutezza: ['focused', 'standard'],
    illusioni: ['complete'],
  };
  if (entry.protocol.profileId === 'legacy-exploratory') return copy.scopeLegacy;
  return profiles[entry.examId]?.includes(entry.protocol.profileId)
    ? copy.scopes[entry.protocol.profileId]
    : copy.scopeUnknown;
}

function isCurrentSignalRun(entry) {
  if (entry.examId !== 'riflessi') return false;
  const signal = protocolPassport('riflessi', 'signal');
  return Object.keys(signal).every((field) => entry.protocol[field] === signal[field]);
}

function measurementMarkup(measurement, changes, copy, t) {
  const change = changes.find((candidate) => candidate.id === measurement.id);
  const interval = intervalLabel(measurement, copy);
  return `<div><dt>${escapeHtml(journalMetricLabel(measurement.id, t))}</dt><dd><strong>${escapeHtml(formatMeasurement(measurement))}</strong>${interval ? `<small>${escapeHtml(interval)}</small>` : ''}${change ? `<small>${escapeHtml(copy.change)}${change.bounded ? `: — · ${escapeHtml(copy.bounded)}` : ` ${signed(change.delta)} ${escapeHtml(change.unit)}`}</small>` : ''}</dd></div>`;
}

function filterOptions(exams, copy, selected, t) {
  return [
    `<option value="all"${selected === 'all' ? ' selected' : ''}>${escapeHtml(copy.all)}</option>`,
    ...exams.map(
      (exam) =>
        `<option value="${escapeAttribute(exam.id)}"${selected === exam.id ? ' selected' : ''}>${escapeHtml(t(exam.name))}</option>`,
    ),
  ].join('');
}

function filteredEmptyMarkup(copy) {
  return `<section class="journal-empty" data-journal-filtered-empty><h2>${escapeHtml(copy.filteredEmptyTitle)}</h2><button class="ui-button ui-button--ghost" type="button" data-journal-show-all>${escapeHtml(copy.all)}</button></section>`;
}

function emptyMarkup(copy) {
  return `<section class="journal-empty"><p class="ui-eyebrow">0 ${escapeHtml(copy.entries)}</p><h2>${escapeHtml(copy.emptyTitle)}</h2><p>${escapeHtml(copy.empty)}</p></section>`;
}

function recoveryMarkup(journal, copy) {
  if (journal.writable) return '';
  const message = {
    inaccessible: copy.inaccessible,
    malformed: copy.malformed,
    oversized: copy.oversized,
    'future-schema': copy.future,
  }[journal.status];
  if (!message) return '';
  const actions =
    journal.raw === null
      ? ''
      : `<div class="ui-cluster">
          <button class="ui-button ui-button--ghost" type="button" data-journal-raw-backup data-journal-recovery-state="${journal.status}">${escapeHtml(copy.backup)}</button>
          <button class="ui-button ui-button--danger" type="button" data-journal-recovery-clear data-journal-recovery-state="${journal.status}">${escapeHtml(copy.clear)}</button>
        </div>`;
  return `<aside class="ui-alert ui-alert--danger" data-journal-recovery="${journal.status}" role="alert">
    <div class="ui-alert__body">
      <h2>${escapeHtml(copy.title)}</h2>
      <p>${escapeHtml(message)}</p>
      ${actions}
    </div>
  </aside>`;
}

function recoveryConfirmation(status, copy) {
  if (status === 'malformed') return copy.confirmMalformed;
  if (status === 'oversized') return copy.confirmOversized;
  if (status === 'future-schema') return copy.confirmFuture;
  return null;
}

function statusLabel(status, copy) {
  if (status === 'comparable') return copy.comparable;
  if (status === 'caution') return copy.caution;
  return copy.notComparable;
}

function qualitySource(quality) {
  if (quality === 'usable') return 'Run usable';
  if (quality === 'caution') return 'Interpret with caution';
  return 'Limited run';
}

function reasonLabel(reason, copy, policy) {
  if (reason === 'different-instrument') return copy.reasonInstrument;
  if (reason === 'legacy-protocol') return copy.reasonProtocol;
  if (reason === 'volume-not-verifiable') return copy.reasonVolume;
  if (reason === 'limited-run') return copy.reasonLimited;
  if (reason === 'no-common-eye') return copy.reasonEyes;
  if (reason.startsWith('changed:') || reason.startsWith('missing:')) {
    const field = reason.slice(reason.indexOf(':') + 1);
    if (JOURNAL_EXPORT_SCHEMA.protocol.includes(field)) return copy.reasonProtocol;
    if (field === 'completedEyes') return copy.reasonEyes;
    if (policy?.hard.includes(field) || policy?.distanceTolerance?.field === field) return copy.reasonSetup;
  }
  return copy.reasonMinor;
}

function intervalLabel(measurement, copy) {
  if (Number.isFinite(measurement.lower) && Number.isFinite(measurement.upper))
    return `${round(measurement.lower)}–${round(measurement.upper)} ${measurement.unit} · ${copy.modelInterval}`;
  if (measurement.bound) return measurement.bound === 'lower' ? copy.lowerBound : copy.upperBound;
  return '';
}

function importPreviewMessage(template, preview) {
  return ['additions', 'duplicates', 'discarded', 'evicted', 'total'].reduce(
    (message, key) => message.replaceAll(`{${key}}`, String(preview[key])),
    template,
  );
}

function formatMeasurement(measurement) {
  if (measurement.value === null) return '—';
  const prefix = measurement.bound === 'lower' ? '≥ ' : measurement.bound === 'upper' ? '≤ ' : '';
  return `${prefix}${round(measurement.value)} ${measurement.unit}`.trim();
}

function formatValue(key, value, copy, t) {
  if (value === null) return '—';
  if (typeof value === 'boolean') return value ? copy.yes : copy.no;
  const source = SETUP_VALUE_SOURCES[key]?.[String(value)];
  if (source) return t(source);
  return String(value);
}

function signed(value) {
  return `${value > 0 ? '+' : ''}${round(value)}`;
}

function round(value) {
  return String(Math.round(value * 100) / 100);
}

function downloadJournal(contents, { raw = false } = {}) {
  const href = URL.createObjectURL(
    new Blob([contents], { type: raw ? 'application/octet-stream' : 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = href;
  link.download = `sense6-journal-${raw ? 'raw-backup-' : ''}${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 0);
}

const SETUP_VALUE_SOURCES = Object.freeze({
  inputMode: Object.freeze({ keyboard: 'Keyboard', pointer: 'Touch / pointer' }),
  timingHealth: Object.freeze({
    'Timing appeared steady': 'Timing appeared steady',
    'Timing interruptions observed': 'Timing interruptions observed',
  }),
  device: Object.freeze({
    assistive: 'Usual hearing aid / assistive setup',
    earbuds: 'Earbuds / in-ear headphones',
    headphones: 'Over-ear / on-ear',
    other: 'Other / unsure',
  }),
  correction: Object.freeze({
    contacts: 'Contact lenses',
    glasses: 'Glasses',
    none: 'No correction',
  }),
  calibrationState: Object.freeze({ assumed: 'assumed', measured: 'measured' }),
});

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll('\n', ' ');
}
