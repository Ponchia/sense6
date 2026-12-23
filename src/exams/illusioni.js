import { toast } from '@ponchia/ui/behaviors';
import '../styles/illusioni.css';
import { m, t } from '../i18n.js';
import {
  createIllusionRun,
  currentIllusionTrial,
  recordIllusionAnswer,
  summarizeIllusionRun,
} from '../lib/illusion.js';
import { captureDisplayPassport, saveJournalRun } from '../lib/journal.js';
import { createExamLifecycle, isCurrentMount } from '../lib/lifecycle.js';
import { seededRandom } from '../lib/random.js';
import { pictureActionLabel } from '../lib/result-picture.js';
import { resultActionLabel, shareOrCopyResult } from '../lib/result-sharing.js';
import { METRIC_EVENTS, METRIC_TESTS, trackMetric } from '../metrics.js';
import { protocolPassport } from './protocols.js';
import { shareResultPicture } from './share-picture.js';
import {
  illusioniIntroMarkup,
  illusioniPausedMarkup,
  illusioniResultsMarkup,
  illusioniSetupMarkup,
  illusioniTrialMarkup,
  strengthLabel,
} from './views/illusioni-pages.js';
import { drawEqualRings, illusionPictureMarkup } from './views/illusioni-stimuli.js';

const MOUNT_OWNER = Symbol('illusioni');
const DEFAULT_TIMING = Object.freeze({ fixationMs: 500, exposureMs: 1000, feedbackMs: 900 });
const PRACTICE = Object.freeze([
  Object.freeze({ illusion: 'rings', ratio: 1.4, targetSide: 'left' }),
  Object.freeze({ illusion: 'corridor', ratio: 1 / 1.4, targetSide: 'left' }),
]);

let state = null;

export function mount(context) {
  const lifecycle = createExamLifecycle(MOUNT_OWNER, { bodyClasses: ['lab-mode'] });
  const quick = quickConfiguration();
  const mountState = {
    app: context.app,
    announcer: context.announcer,
    goHome: context.navigateHome,
    goJournal: () => context.navigate('journal'),
    lifecycle,
    locale: context.locale,
    timing: { ...DEFAULT_TIMING, ...quick.timing },
    config: quick.config ?? {},
    phase: 'intro',
    practiceIndex: 0,
    run: null,
    trial: null,
    answerOpen: false,
    timer: 0,
    frame: 0,
  };
  state = mountState;
  wireEvents(lifecycle.signal);
  renderIntro();
  lifecycle.onCleanup(() => {
    cancelPending(mountState);
    mountState.run = null;
    if (state === mountState) state = null;
  });
  return lifecycle.dispose;
}

/** Shorter timings and trial counts exist only for the local browser tests. */
function quickConfiguration() {
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  return (local && window.__SENSE6_TEST_CONFIG__?.illusioni) || {};
}

function cancelPending(mountState) {
  clearTimeout(mountState.timer);
  cancelAnimationFrame(mountState.frame);
  mountState.answerOpen = false;
}

/** Run later only while this mount and this screen still own the page. */
function later(milliseconds, callback) {
  const mountState = state;
  clearTimeout(mountState.timer);
  mountState.timer = setTimeout(() => {
    if (isCurrentMount(state, mountState)) callback();
  }, milliseconds);
}

function show(phase, markup) {
  cancelPending(state);
  state.phase = phase;
  state.app.innerHTML = markup;
  document.body.classList.toggle('lab-mode', phase !== 'intro');
}

function focusHeading() {
  state.app.querySelector('[data-il-focus]')?.focus({ preventScroll: true });
}

function renderIntro() {
  state.lifecycle.setActive(false);
  state.run = null;
  document.title = t('Optical illusion test — size illusions | Sense6');
  show('intro', illusioniIntroMarkup({ message: m, translate: t }));
}

function renderSetup() {
  state.lifecycle.setActive(false);
  state.run = null;
  show('setup', illusioniSetupMarkup({ message: m, translate: t }));
  window.scrollTo({ top: 0, behavior: 'instant' });
  focusHeading();
}

function startPractice() {
  state.lifecycle.setActive(true, t('End this experiment? Your progress will be lost.'));
  state.practiceIndex = 0;
  presentTrial('practice');
}

function startRun() {
  const entropy = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
  state.run = createIllusionRun(seededRandom(`illusioni:${entropy}`), state.config);
  trackMetric(METRIC_EVENTS.testStarted, METRIC_TESTS.illusioni);
  presentTrial('run');
}

function presentTrial(phase) {
  const practice = phase === 'practice';
  state.trial = practice
    ? { ...PRACTICE[state.practiceIndex], kind: 'check' }
    : currentIllusionTrial(state.run);
  const number = practice ? state.practiceIndex + 1 : state.run.index + 1;
  const total = practice ? PRACTICE.length : state.run.schedule.length;
  show(
    phase,
    illusioniTrialMarkup({
      question: questionFor(state.trial),
      eyebrow: practice ? t('Practice') : '',
      count: `${number} / ${total}`,
      progress: practice ? 0 : Math.round(((number - 1) / total) * 100),
      translate: t,
    }),
  );
  window.scrollTo({ top: 0, behavior: 'instant' });
  focusHeading();
  later(state.timing.fixationMs, exposePicture);
}

function exposePicture() {
  const mountState = state;
  const { illusion, ratio, targetSide, kind } = state.trial;
  const stage = state.app.querySelector('[data-il-picture]');
  stage.innerHTML = illusionPictureMarkup({ illusion, ratio, targetSide, surroundings: kind === 'measure' });
  stage.dataset.phase = 'picture';
  // Count the exposure from the frame after the picture is painted.
  state.frame = requestAnimationFrame(() => {
    if (!isCurrentMount(state, mountState)) return;
    later(state.timing.exposureMs, openAnswers);
  });
}

function openAnswers() {
  const stage = state.app.querySelector('[data-il-picture]');
  stage.replaceChildren();
  stage.dataset.phase = 'answer';
  setAnswersEnabled(true);
}

function setAnswersEnabled(enabled) {
  state.answerOpen = enabled;
  for (const button of state.app.querySelectorAll('[data-il-answer]')) button.disabled = !enabled;
}

function questionFor({ illusion }) {
  return illusion === 'rings' ? t('Which centre circle looked larger?') : t('Which bar looked taller?');
}

function submitAnswer(side) {
  if (!state.answerOpen || !['left', 'right'].includes(side)) return;
  setAnswersEnabled(false);
  if (state.phase === 'practice') return answerPractice(side);
  state.run = recordIllusionAnswer(state.run, state.trial, side);
  if (state.run.index >= state.run.schedule.length) return renderResults();
  presentTrial('run');
}

function answerPractice(side) {
  const { ratio, targetSide } = state.trial;
  const correct = (side !== targetSide) === ratio > 1;
  const feedback = correct
    ? t('Yes, that one was larger.')
    : t('The other one was larger. Look at the next picture and try again.');
  state.app.querySelector('[data-il-feedback]').textContent = feedback;
  later(state.timing.feedbackMs, () => {
    if (correct) state.practiceIndex += 1;
    if (state.practiceIndex >= PRACTICE.length) startRun();
    else presentTrial('practice');
  });
}

/** Leaving the page hides the picture, so the current one is shown again. */
function pause() {
  if (!['practice', 'run'].includes(state.phase)) return;
  const resumePhase = state.phase;
  show('paused', illusioniPausedMarkup({ translate: t }));
  state.resumePhase = resumePhase;
}

function resume() {
  if (state.phase !== 'paused') return;
  if (state.practiceIndex >= PRACTICE.length && !state.run) startRun();
  else presentTrial(state.resumePhase);
}

function renderResults() {
  state.lifecycle.setActive(false);
  trackMetric(METRIC_EVENTS.testCompleted, METRIC_TESTS.illusioni);
  const result = summarizeIllusionRun(state.run);
  const saved = saveJournalResult(result) === 'saved';
  show(
    'results',
    illusioniResultsMarkup(result, {
      message: m,
      translate: t,
      actions: resultActions(result, saved),
      warning: saved
        ? ''
        : `<div class="ui-alert ui-alert--danger" role="alert"><strong class="ui-alert__title">${t('The result is ready, but this browser did not allow local storage.')}</strong></div>`,
    }),
  );
  window.scrollTo({ top: 0, behavior: 'instant' });
  state.app.querySelector('.results-view').focus({ preventScroll: true });
  announce(t('Session complete'));
}

function resultActions(result, saved) {
  const repeat = `<button class="ui-button ui-button--lg" type="button" data-action="il-setup">${t('Repeat independently')}</button>`;
  const share = result.usable
    ? `<button class="ui-button ui-button--ghost" type="button" data-action="il-copy">${resultActionLabel(t, 'Copy summary')}</button><button class="ui-button ui-button--ghost" type="button" data-action="il-picture">${pictureActionLabel(t)}</button>`
    : '';
  const journal = saved
    ? `<button class="ui-button ui-button--ghost" type="button" data-action="il-journal">${t('Open private journal')}</button>`
    : '';
  return `${repeat}${share}${journal}`;
}

function saveJournalResult(result) {
  return saveJournalRun({
    examId: 'illusioni',
    locale: state.locale,
    quality: result.usable ? 'usable' : 'limited',
    protocol: protocolPassport('illusioni'),
    setup: captureDisplayPassport(),
    qualityEvidence: { controlsCorrect: result.checks.correct, controlsPresented: result.checks.total },
    // An inconclusive run keeps its numbers, marked "limited", as other tests do.
    measurements: [
      illusionMeasurement('rings-strength', result.rings),
      illusionMeasurement('corridor-strength', result.corridor),
    ],
    notes: ['device-relative'],
  });
}

/** A bounded estimate has no two-sided range to store. */
function illusionMeasurement(id, { strengthPercent, lowerPercent, upperPercent, bound }) {
  return {
    id,
    value: strengthPercent,
    unit: '%',
    ...(bound ? { bound } : { lower: lowerPercent, upper: upperPercent }),
  };
}

async function copyResults() {
  const mountState = state;
  const run = mountState.run;
  const result = summarizeIllusionRun(run);
  const ownsResult = () => isCurrentMount(state, mountState) && mountState.run === run;
  try {
    const outcome = await shareOrCopyResult({
      title: t('Optical illusion test — size illusions | Sense6'),
      summary: t(
        'Two equal circles looked {rings} apart in size to me, and two equal bars {corridor}. How much do these drawings fool you?',
        { rings: strengthLabel(result.rings), corridor: strengthLabel(result.corridor) },
      ),
      route: 'illusioni',
      locale: mountState.locale,
    });
    if (outcome === 'copied' && ownsResult()) toast(t('Run summary copied'), { tone: 'success' });
  } catch {
    if (ownsResult()) toast(t('Could not access the clipboard'), { tone: 'danger' });
  }
}

function sharePicture() {
  const mountState = state;
  const run = mountState.run;
  shareResultPicture({
    draw: drawEqualRings,
    question: t('Which middle circle looks larger?'),
    route: 'illusioni',
    locale: mountState.locale,
    title: t('Optical illusion test — size illusions | Sense6'),
    ownsResult: () => isCurrentMount(state, mountState) && mountState.run === run,
  });
}

function toggleSurroundings(button) {
  const illusion = button.dataset.ilToggle;
  const removed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(removed));
  button.textContent = removed ? t('Show the surroundings') : t('Remove the surroundings');
  button.closest('[data-il-card]').querySelector('[data-il-reveal]').innerHTML = illusionPictureMarkup({
    illusion,
    ratio: 1,
    targetSide: 'left',
    surroundings: !removed,
  });
}

function announce(message) {
  state.announcer.textContent = message;
}

function leaveRun(destination) {
  const active = ['practice', 'run', 'paused'].includes(state.phase);
  if (active && !window.confirm(t('End this experiment? Your progress will be lost.'))) return;
  state.lifecycle.setActive(false);
  destination();
}

function handleAction(name) {
  if (name === 'il-setup') renderSetup();
  if (name === 'il-start') startPractice();
  if (name === 'il-resume') resume();
  if (name === 'il-copy') copyResults();
  if (name === 'il-picture') sharePicture();
  if (name === 'il-journal') state.goJournal();
  if (name === 'il-home') leaveRun(renderIntro);
  if (name === 'gallery') leaveRun(state.goHome);
}

function wireEvents(signal) {
  document.addEventListener(
    'click',
    (event) => {
      const answer = event.target.closest('[data-il-answer]');
      if (answer) return submitAnswer(answer.dataset.ilAnswer);
      const toggle = event.target.closest('[data-il-toggle]');
      if (toggle) return toggleSurroundings(toggle);
      const action = event.target.closest('[data-action]');
      if (action) handleAction(action.dataset.action);
    },
    { signal },
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (!state.answerOpen || event.repeat || event.isComposing) return;
      if (event.target instanceof Element && event.target.closest('input, select, textarea')) return;
      const side = { ArrowLeft: 'left', ArrowRight: 'right' }[event.key];
      if (!side) return;
      event.preventDefault();
      submitAnswer(side);
    },
    { signal },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.visibilityState === 'hidden') pause();
    },
    { signal },
  );
}
