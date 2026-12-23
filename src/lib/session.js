import { deltaEok } from './color.js';
import { randomInt, seededRandom, shuffle } from './random.js';
import {
  createThresholdTrack,
  nextThresholdLevel,
  recordThresholdResponse,
  summarizeThreshold,
} from './threshold-track.js';

/** @typedef {() => number} RandomSource */
/** @typedef {'threshold' | 'field'} DiscriminationKind */
/** @typedef {DiscriminationKind | 'sequence'} PhaseId */
/** @typedef {{ id: PhaseId, number: string, name: string, short: string, trials: number }} Phase */
/** @typedef {{ hue: number, label: string }} HueFamily */
/** @typedef {import('./threshold-track.js').ThresholdTrack} ThresholdTrack */
/** @typedef {{ l: number, c: number, h: number }} LabColor */
/** @typedef {{ kind: DiscriminationKind, answer: number, reference: LabColor, target: LabColor, level: number, delta: number, nonce: number }} DiscriminationTrial */
/** @typedef {{ id: number, l: number, c: number, h: number }} SequenceColor */
/** @typedef {{ kind: 'sequence', colors: SequenceColor[], order: number[], selected: number | null, nonce: number }} SequenceTrial */
/** @typedef {DiscriminationTrial | SequenceTrial} ColorLabTrial */
/** @typedef {{ correct: boolean, choice: number, answer: number, delta: number, level: number, hue: number, elapsedMs: number }} DiscriminationResponse */
/** @typedef {{ score: number, order: number[], elapsedMs: number }} SequenceResponse */
/** @typedef {{ threshold: DiscriminationResponse[], field: DiscriminationResponse[], sequence: SequenceResponse[] }} SessionResponses */

/** @type {readonly Phase[]} */
export const PHASES = [
  {
    id: 'threshold',
    number: '01',
    name: 'Tile choices',
    short: 'Find the different tile.',
    trials: 14,
  },
  {
    id: 'field',
    number: '02',
    name: 'Dot fields',
    short: 'Find the shifted dot field.',
    trials: 12,
  },
  {
    id: 'sequence',
    number: '03',
    name: 'Hue ordering',
    short: 'Put each hue run in order.',
    trials: 3,
  },
];

/** @type {readonly HueFamily[]} */
export const HUE_FAMILIES = [
  { hue: 18, label: 'Rose' },
  { hue: 62, label: 'Amber' },
  { hue: 118, label: 'Lime' },
  { hue: 170, label: 'Green' },
  { hue: 222, label: 'Cyan' },
  { hue: 276, label: 'Blue' },
  { hue: 326, label: 'Magenta' },
];

/**
 * Hue steps in degrees of OKLCH hue. Below 1.5° an ordinary 8-bit sRGB screen
 * rounds some neighbouring hues to the same colour, so the track stops there
 * and reports that limit instead of claiming a finer difference.
 */
const HUE_TRACK = Object.freeze({
  minimum: 1.5,
  maximum: 40,
  priorSigmaLog10: 0.35,
  slope: 10,
  lapseRate: 0.02,
  easier: /** @type {'higher'} */ ('higher'),
});

/** @param {DiscriminationKind} kind @returns {ThresholdTrack} */
export function createHueTrack(kind) {
  const trials = PHASES.find(({ id }) => id === kind)?.trials ?? 1;
  return createThresholdTrack(
    kind === 'field'
      ? { ...HUE_TRACK, start: 24, priorMedian: 7, guessRate: 1 / 4, trials }
      : { ...HUE_TRACK, start: 21, priorMedian: 5, guessRate: 1 / 16, trials },
  );
}

/** @param {readonly number[]} order */
export function sequenceScore(order) {
  const count = order.length;
  let inversions = 0;

  for (const [first, value] of order.entries()) {
    for (const later of order.slice(first + 1)) {
      if (value > later) inversions += 1;
    }
  }

  const maximum = (count * (count - 1)) / 2;
  return maximum === 0 ? 100 : Math.round((1 - inversions / maximum) * 100);
}

/** @param {RandomSource} random @param {number} level @param {DiscriminationKind} kind @param {number} baseFamilyHue @returns {DiscriminationTrial} */
function createDiscriminationTrial(random, level, kind, baseFamilyHue) {
  const baseHue = baseFamilyHue + (random() - 0.5) * 14;
  const direction = random() > 0.5 ? 1 : -1;
  const reference = {
    l: kind === 'field' ? 0.7 : 0.67,
    c: kind === 'field' ? 0.095 : 0.105,
    h: (baseHue + 360) % 360,
  };
  const target = { ...reference, h: (reference.h + direction * level + 360) % 360 };
  const count = kind === 'field' ? 4 : 16;

  return {
    kind,
    answer: randomInt(random, count),
    reference,
    target,
    level,
    delta: deltaEok(reference, target),
    nonce: Math.floor(random() * 1_000_000_000),
  };
}

/** @param {RandomSource} random @param {number} round @returns {SequenceTrial} */
function createSequenceTrial(random, round) {
  const count = 9;
  const starts = /** @type {const} */ ([8, 126, 238]);
  const span = 92;
  const start = (starts[round % starts.length] ?? starts[0]) + (random() - 0.5) * 8;
  const colors = Array.from({ length: count }, (_, index) => ({
    id: index,
    l: 0.7,
    c: 0.105,
    h: (start + (span * index) / (count - 1)) % 360,
  }));

  return {
    kind: 'sequence',
    colors,
    order: shuffle(
      Array.from({ length: count - 2 }, (_, index) => index + 1),
      random,
    ),
    selected: null,
    nonce: Math.floor(random() * 1_000_000_000),
  };
}

export class ColorLabSession {
  /** @param {string | number} seed */
  constructor(seed = Date.now()) {
    this.seed = String(seed);
    this.random = seededRandom(this.seed);
    this.phaseIndex = 0;
    this.trialIndex = 0;
    /** @type {Record<DiscriminationKind, ThresholdTrack>} */
    this.tracks = { threshold: createHueTrack('threshold'), field: createHueTrack('field') };
    /** @type {SessionResponses} */
    this.responses = { threshold: [], field: [], sequence: [] };
    /** @type {Record<DiscriminationKind, number[]>} */
    this.hueDecks = { threshold: [], field: [] };
    this.interruptions = 0;
    /** @type {number | null} */
    this.currentFamilyHue = null;
    /** @type {ColorLabTrial} */
    this.currentTrial = this.createTrial();
  }

  /**
   * Draw hue families from a shuffled deck that refills when empty, so every
   * family is sampled evenly across a phase and the hue observations have data in
   * every direction.
   */
  /** @param {DiscriminationKind} kind */
  nextBaseHue(kind) {
    const deck = this.hueDecks[kind];
    if (deck.length === 0) {
      deck.push(
        ...shuffle(
          HUE_FAMILIES.map(({ hue }) => hue),
          this.random,
        ),
      );
    }
    const hue = deck.pop();
    if (hue === undefined) throw new Error(`Hue deck for ${kind} could not be refilled`);
    this.currentFamilyHue = hue;
    return hue;
  }

  get phase() {
    const phase = PHASES[this.phaseIndex];
    if (!phase) throw new Error(`Unknown session phase index: ${this.phaseIndex}`);
    return phase;
  }

  get completedTrials() {
    return PHASES.slice(0, this.phaseIndex).reduce((sum, phase) => sum + phase.trials, 0) + this.trialIndex;
  }

  get totalTrials() {
    return PHASES.reduce((sum, phase) => sum + phase.trials, 0);
  }

  get progress() {
    return Math.round((this.completedTrials / this.totalTrials) * 100);
  }

  /** @returns {ColorLabTrial} */
  createTrial() {
    const phase = this.phase;
    if (phase.id === 'sequence') return createSequenceTrial(this.random, this.trialIndex);
    return createDiscriminationTrial(
      this.random,
      nextThresholdLevel(this.tracks[phase.id]),
      phase.id,
      this.nextBaseHue(phase.id),
    );
  }

  /**
   * Replace a stimulus that was interrupted before an answer. The level stays
   * the same, and the interrupted hue family returns to the deck, so a pause
   * changes neither the track nor the balance of hues.
   */
  replaceInterruptedTrial() {
    this.interruptions += 1;
    const phase = this.phase;
    if (phase.id !== 'sequence' && this.currentFamilyHue !== null)
      this.hueDecks[phase.id].unshift(this.currentFamilyHue);
    this.currentTrial = this.createTrial();
  }

  /** Parts with every scheduled answer. Only these are reported. */
  get completedParts() {
    return PHASES.filter(({ id, trials }) => this.responses[id].length >= trials).length;
  }

  /** The journal profile for the parts that were finished. */
  get profileId() {
    return this.completedParts >= 3
      ? 'quick-observation'
      : this.completedParts === 2
        ? 'tiles-fields'
        : 'tiles';
  }

  /** @param {number} choice @param {number} elapsedMs */
  answerChoice(choice, elapsedMs = 0) {
    const phase = this.phase;
    if (phase.id === 'sequence') throw new Error('Use submitSequence for sequence trials.');
    const trial = this.requireDiscriminationTrial();
    const correct = choice === trial.answer;
    const response = {
      correct,
      choice,
      answer: trial.answer,
      delta: trial.delta,
      level: trial.level,
      hue: trial.reference.h,
      elapsedMs,
    };
    this.responses[phase.id].push(response);
    this.tracks[phase.id] = recordThresholdResponse(this.tracks[phase.id], trial.level, correct);
    return { correct, response, done: this.advance() };
  }

  /** @param {number} firstIndex @param {number} secondIndex */
  swapSequence(firstIndex, secondIndex) {
    const trial = this.requireSequenceTrial();
    if (
      firstIndex < 0 ||
      secondIndex < 0 ||
      firstIndex >= trial.order.length ||
      secondIndex >= trial.order.length
    ) {
      return false;
    }
    const order = [...trial.order];
    const first = order[firstIndex];
    const second = order[secondIndex];
    if (first === undefined || second === undefined) return false;
    order[firstIndex] = second;
    order[secondIndex] = first;
    this.currentTrial = { ...trial, order };
    return true;
  }

  /** @param {number} index @param {number} direction */
  moveSequence(index, direction) {
    const trial = this.requireSequenceTrial();
    const target = index + direction;
    if (target < 0 || target >= trial.order.length) return false;
    return this.swapSequence(index, target);
  }

  /** @param {number} fromIndex @param {number} toIndex */
  insertSequence(fromIndex, toIndex) {
    const trial = this.requireSequenceTrial();
    const length = trial.order.length;
    if (fromIndex === toIndex) return false;
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= length || toIndex >= length) return false;
    const order = [...trial.order];
    const [moved] = order.splice(fromIndex, 1);
    if (moved === undefined) return false;
    order.splice(toIndex, 0, moved);
    this.currentTrial = { ...trial, order };
    return true;
  }

  /** @param {number} elapsedMs */
  submitSequence(elapsedMs = 0) {
    const trial = this.requireSequenceTrial();
    const score = sequenceScore(trial.order);
    this.responses.sequence.push({ score, order: [...trial.order], elapsedMs });
    return { score, done: this.advance() };
  }

  advance() {
    this.trialIndex += 1;

    if (this.trialIndex >= this.phase.trials) {
      if (this.phaseIndex >= PHASES.length - 1) return true;
      this.phaseIndex += 1;
      this.trialIndex = 0;
    }

    this.currentTrial = this.createTrial();
    return false;
  }

  /** Report the finished parts; a part that was stopped early is left out. */
  results() {
    const parts = this.completedParts;
    if (parts < 1) throw new Error('No part of this run is finished.');
    const orderedPairsPercent = Math.round(
      this.responses.sequence.reduce((sum, response) => sum + response.score, 0) /
        Math.max(1, this.responses.sequence.length),
    );

    return {
      completedParts: parts,
      interruptions: this.interruptions,
      tile: this.discriminationObservation('threshold'),
      field: parts >= 2 ? this.discriminationObservation('field') : null,
      ordering:
        parts >= 3
          ? {
              orderedPairsPercent,
              runs: this.responses.sequence.length,
              runPercentages: this.responses.sequence.map(({ score }) => score),
            }
          : null,
      elapsedMs: PHASES.slice(0, parts)
        .flatMap(({ id }) => /** @type {{ elapsedMs: number }[]} */ (this.responses[id]))
        .reduce((sum, response) => sum + response.elapsedMs, 0),
      seed: this.seed,
    };
  }

  /** @param {DiscriminationKind} kind @param {number} level */
  levelToDelta(kind, level) {
    const reference = { l: kind === 'field' ? 0.7 : 0.67, c: kind === 'field' ? 0.095 : 0.105, h: 0 };
    return deltaEok(reference, { ...reference, h: level });
  }

  /** @param {DiscriminationKind} kind */
  discriminationObservation(kind) {
    const responses = this.responses[kind];
    const track = this.tracks[kind];
    const estimate = summarizeThreshold(track);
    const finest = track.complete && estimate.atMinimum;
    const coarsest = track.complete && estimate.atMaximum && !finest;
    const level = finest ? estimate.upper : coarsest ? estimate.lower : estimate.threshold;
    const presentedLevels = responses.map(({ level: presented }) => presented);
    /** @type {'lower' | 'upper' | null} */
    const bound = finest ? 'upper' : coarsest ? 'lower' : null;
    return {
      hueStepDegrees: roundTenth(level),
      lowerDegrees: roundTenth(estimate.lower),
      upperDegrees: roundTenth(estimate.upper),
      bound,
      deltaEok: Math.round(this.levelToDelta(kind, level) * 1000) / 1000,
      accuracyPercent: accuracy(responses),
      correct: responses.filter(({ correct }) => correct).length,
      presentations: responses.length,
      presentedMinimum: roundTenth(Math.min(...presentedLevels)),
      presentedMaximum: roundTenth(Math.max(...presentedLevels)),
    };
  }

  /** @returns {DiscriminationTrial} */
  requireDiscriminationTrial() {
    if (this.currentTrial.kind === 'sequence') {
      throw new Error('A discrimination trial is required for this operation.');
    }
    return this.currentTrial;
  }

  /** @returns {SequenceTrial} */
  requireSequenceTrial() {
    if (this.currentTrial.kind !== 'sequence') {
      throw new Error('A sequence trial is required for this operation.');
    }
    return this.currentTrial;
  }
}

/** @param {DiscriminationResponse[]} responses */
function accuracy(responses) {
  if (responses.length === 0) return 0;
  return Math.round((responses.filter(({ correct }) => correct).length / responses.length) * 100);
}

/** @param {number} value */
function roundTenth(value) {
  return Math.round(value * 10) / 10;
}
