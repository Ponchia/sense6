/**
 * Size-illusion strength, measured as a point of subjective equality.
 *
 * Two shapes are shown inside a picture that makes one of them look larger. The
 * other shape changes size between trials. The size ratio at which both look
 * equal is the strength of the illusion. There is no correct answer on these
 * trials, so plain pictures with an obvious answer are mixed in to check that
 * the task was followed.
 *
 * Mazuz, Kessler and Ganel (2023) measured the same quantity online with a
 * fixed 144-trial grid per illusion and a 1,000 ms exposure. This shorter track
 * places each trial where it narrows the estimate most.
 */
import { randomInt, shuffle } from './random.js';

/** @typedef {import('./random.js').RandomSource} RandomSource */
/** @typedef {'rings' | 'corridor'} IllusionId */
/** @typedef {'left' | 'right'} Side */
/** @typedef {{ minimumRatio: number, maximumRatio: number, openingRatios: readonly number[], priorMedianRatio: number, priorSigmaLog10: number, slopes: readonly number[], lapseRate: number, trials: number, checks: number, checkRatio: number, minimumChecksCorrect: number, credibleMass: number, gridSize: number }} IllusionConfig */
/** @typedef {{ illusion: IllusionId, kind: 'measure' | 'check', targetSide: Side }} IllusionSlot */
/** @typedef {IllusionSlot & { ratio: number }} IllusionTrial */
/** @typedef {{ grid: readonly number[], posterior: readonly (readonly number[])[], ratios: readonly number[] }} EqualityTrack */
/** @typedef {{ config: Readonly<IllusionConfig>, schedule: readonly IllusionSlot[], index: number, tracks: Record<IllusionId, EqualityTrack>, checksCorrect: number, checkRatios: readonly number[] }} IllusionRun */
/** @typedef {{ illusion: IllusionId, strengthPercent: number, lowerPercent: number, upperPercent: number, bound: 'lower' | 'upper' | null, trials: number }} IllusionObservation */
/** @typedef {{ usable: boolean, checks: { correct: number, total: number }, rings: IllusionObservation, corridor: IllusionObservation }} IllusionSummary */

/** @type {readonly IllusionId[]} */
export const ILLUSION_IDS = Object.freeze(['rings', 'corridor']);

/** @type {Readonly<IllusionConfig>} */
export const DEFAULT_ILLUSION_CONFIG = Object.freeze({
  minimumRatio: 0.8,
  maximumRatio: 2,
  openingRatios: Object.freeze([1.6, 1]),
  priorMedianRatio: 1.2,
  priorSigmaLog10: 0.12,
  slopes: Object.freeze([10, 20, 40, 80]),
  lapseRate: 0.04,
  trials: 22,
  checks: 3,
  checkRatio: 1.4,
  minimumChecksCorrect: 5,
  credibleMass: 0.9,
  gridSize: 81,
});

/**
 * @param {RandomSource} random
 * @param {Partial<IllusionConfig>} [overrides]
 * @returns {IllusionRun}
 */
export function createIllusionRun(random, overrides = {}) {
  const config = { ...DEFAULT_ILLUSION_CONFIG, ...overrides };
  const schedule = ILLUSION_IDS.flatMap((illusion) => blockSchedule(illusion, config, random));
  const checkRatios = schedule
    .filter(({ kind }) => kind === 'check')
    .map((_, index) => (index % 2 === 0 ? config.checkRatio : 1 / config.checkRatio));
  return {
    config,
    schedule,
    index: 0,
    tracks: { rings: createTrack(config), corridor: createTrack(config) },
    checksCorrect: 0,
    checkRatios: shuffle(checkRatios, random),
  };
}

/** @param {IllusionRun} run @returns {IllusionTrial | null} */
export function currentIllusionTrial(run) {
  const slot = run.schedule[run.index];
  if (!slot) return null;
  if (slot.kind === 'check') {
    const position = run.schedule.slice(0, run.index).filter(({ kind }) => kind === 'check').length;
    return { ...slot, ratio: run.checkRatios[position] ?? run.config.checkRatio };
  }
  return { ...slot, ratio: nextRatio(run.tracks[slot.illusion], run.config) };
}

/**
 * Record which side looked larger and move to the next picture.
 * @param {IllusionRun} run
 * @param {IllusionTrial} trial
 * @param {Side} answer
 * @returns {IllusionRun}
 */
export function recordIllusionAnswer(run, trial, answer) {
  if (run.index >= run.schedule.length) throw new Error('The illusion run is already complete');
  const comparisonChosen = answer !== trial.targetSide;
  if (trial.kind === 'check') {
    return {
      ...run,
      index: run.index + 1,
      checksCorrect: run.checksCorrect + Number(comparisonChosen === trial.ratio > 1),
    };
  }
  return {
    ...run,
    index: run.index + 1,
    tracks: {
      ...run.tracks,
      [trial.illusion]: updateTrack(run.tracks[trial.illusion], run.config, trial.ratio, comparisonChosen),
    },
  };
}

/** @param {IllusionRun} run @returns {IllusionSummary} */
export function summarizeIllusionRun(run) {
  const total = run.checkRatios.length;
  return {
    usable: run.checksCorrect >= Math.min(total, run.config.minimumChecksCorrect),
    checks: { correct: run.checksCorrect, total },
    rings: observe('rings', run),
    corridor: observe('corridor', run),
  };
}

/** @param {IllusionId} illusion @param {IllusionConfig} config @param {RandomSource} random @returns {IllusionSlot[]} */
function blockSchedule(illusion, config, random) {
  // Each side carries the illusion equally often, so favouring one hand or one
  // side of the screen cannot move the estimate.
  const measured = balancedSides(config.trials, random).map(
    (targetSide) => /** @type {IllusionSlot} */ ({ illusion, kind: 'measure', targetSide }),
  );
  for (const targetSide of balancedSides(config.checks, random)) {
    const earliest = Math.min(measured.length, config.openingRatios.length);
    measured.splice(earliest + randomInt(random, measured.length - earliest + 1), 0, {
      illusion,
      kind: 'check',
      targetSide,
    });
  }
  return measured;
}

/** @param {number} count @param {RandomSource} random @returns {Side[]} */
function balancedSides(count, random) {
  const offset = randomInt(random, 2);
  return shuffle(
    Array.from(
      { length: count },
      (_, index) => /** @type {Side} */ ((index + offset) % 2 ? 'right' : 'left'),
    ),
    random,
  );
}

/** @param {IllusionConfig} config @returns {EqualityTrack} */
function createTrack(config) {
  const low = Math.log10(config.minimumRatio);
  const step = (Math.log10(config.maximumRatio) - low) / (config.gridSize - 1);
  const grid = Array.from({ length: config.gridSize }, (_, index) => low + step * index);
  const center = Math.log10(config.priorMedianRatio);
  const row = grid.map((value) => Math.exp(-0.5 * ((value - center) / config.priorSigmaLog10) ** 2));
  return { grid, posterior: normalize(config.slopes.map(() => row)), ratios: [] };
}

/** @param {EqualityTrack} track @param {IllusionConfig} config */
function nextRatio(track, config) {
  const opening = config.openingRatios[track.ratios.length];
  if (opening !== undefined) return opening;
  let best = track.grid[0] ?? 0;
  let lowest = Number.POSITIVE_INFINITY;
  for (const candidate of track.grid) {
    const entropy = expectedEntropy(track, config, candidate);
    if (entropy < lowest) {
      lowest = entropy;
      best = candidate;
    }
  }
  return 10 ** best;
}

/** @param {EqualityTrack} track @param {IllusionConfig} config @param {number} ratio @param {boolean} comparisonChosen @returns {EqualityTrack} */
function updateTrack(track, config, ratio, comparisonChosen) {
  const stimulus = Math.log10(ratio);
  return {
    ...track,
    ratios: [...track.ratios, ratio],
    posterior: normalize(
      track.posterior.map((row, slopeIndex) =>
        row.map((prior, index) => {
          const larger = chooseComparison(config, slopeIndex, stimulus - (track.grid[index] ?? 0));
          return prior * (comparisonChosen ? larger : 1 - larger);
        }),
      ),
    ),
  };
}

/** Expected uncertainty about the point of equality after one more answer. @param {EqualityTrack} track @param {IllusionConfig} config @param {number} stimulus */
function expectedEntropy(track, config, stimulus) {
  const chosen = track.grid.map(() => 0);
  const other = track.grid.map(() => 0);
  for (const [slopeIndex, row] of track.posterior.entries()) {
    for (const [index, prior] of row.entries()) {
      const larger = chooseComparison(config, slopeIndex, stimulus - (track.grid[index] ?? 0));
      chosen[index] = (chosen[index] ?? 0) + prior * larger;
      other[index] = (other[index] ?? 0) + prior * (1 - larger);
    }
  }
  return weightedEntropy(chosen) + weightedEntropy(other);
}

/** @param {readonly number[]} mass */
function weightedEntropy(mass) {
  const total = mass.reduce((sum, value) => sum + value, 0);
  return mass.reduce((sum, value) => (value > 0 ? sum - value * Math.log(value / total) : sum), 0);
}

/** @param {IllusionConfig} config @param {number} slopeIndex @param {number} distance */
function chooseComparison(config, slopeIndex, distance) {
  const slope = config.slopes[slopeIndex] ?? 0;
  return config.lapseRate / 2 + (1 - config.lapseRate) / (1 + Math.exp(-slope * distance));
}

/** @param {IllusionId} illusion @param {IllusionRun} run @returns {IllusionObservation} */
function observe(illusion, { config, tracks }) {
  const { grid, posterior, ratios } = tracks[illusion];
  const marginal = grid.map((_, index) => posterior.reduce((sum, row) => sum + (row[index] ?? 0), 0));
  const tail = (1 - config.credibleMass) / 2;
  const mean = grid.reduce((sum, value, index) => sum + value * (marginal[index] ?? 0), 0);
  const lower = 10 ** quantile(grid, marginal, tail);
  const upper = 10 ** quantile(grid, marginal, 1 - tail);
  return {
    illusion,
    strengthPercent: percent(10 ** mean),
    lowerPercent: percent(lower),
    upperPercent: percent(upper),
    bound:
      upper >= config.maximumRatio * 0.985 ? 'lower' : lower <= config.minimumRatio * 1.015 ? 'upper' : null,
    trials: ratios.length,
  };
}

/** @param {readonly number[]} grid @param {readonly number[]} marginal @param {number} probability */
function quantile(grid, marginal, probability) {
  let cumulative = 0;
  for (const [index, mass] of marginal.entries()) {
    cumulative += mass;
    if (cumulative >= probability) return grid[index] ?? 0;
  }
  return grid.at(-1) ?? 0;
}

/** @param {number} ratio */
function percent(ratio) {
  return (ratio - 1) * 100;
}

/** @param {readonly (readonly number[])[]} rows */
function normalize(rows) {
  const total = rows.reduce((sum, row) => sum + row.reduce((inner, value) => inner + value, 0), 0);
  return rows.map((row) => row.map((value) => (total > 0 ? value / total : 1 / (rows.length * row.length))));
}
