/**
 * A short Bayesian threshold track for forced-choice tasks.
 *
 * A fixed number of trials always yields an estimate and an interval, so a run
 * cannot end without a result the way a reversal-count rule can. Each trial is
 * placed where the expected posterior entropy is lowest, and the estimate is
 * the posterior mean on a log axis, which King-Smith et al. (1994) found more
 * precise than the median or mode for tracks of up to 20 trials.
 */

/** @typedef {{ minimum: number, maximum: number, start: number, priorMedian: number, priorSigmaLog10: number, slope: number, guessRate: number, lapseRate: number, trials: number, easier: 'higher' | 'lower', credibleMass?: number, gridSize?: number }} ThresholdConfig */
/** @typedef {{ level: number, correct: boolean }} ThresholdRecord */
/** @typedef {{ config: Readonly<ThresholdConfig>, grid: readonly number[], posterior: readonly number[], records: readonly ThresholdRecord[], complete: boolean }} ThresholdTrack */
/** @typedef {{ threshold: number, lower: number, upper: number, atMinimum: boolean, atMaximum: boolean, trials: number, correct: number }} ThresholdSummary */

const DEFAULT_GRID_SIZE = 72;
const DEFAULT_CREDIBLE_MASS = 0.9;

/** @param {ThresholdConfig} config @returns {ThresholdTrack} */
export function createThresholdTrack(config) {
  if (!(config.minimum > 0) || !(config.maximum > config.minimum)) {
    throw new RangeError('A threshold track needs a positive, increasing range');
  }
  if (!Number.isInteger(config.trials) || config.trials < 1) {
    throw new RangeError('A threshold track needs at least one trial');
  }
  const size = config.gridSize ?? DEFAULT_GRID_SIZE;
  const low = Math.log10(config.minimum);
  const step = (Math.log10(config.maximum) - low) / (size - 1);
  const grid = Array.from({ length: size }, (_, index) => low + step * index);
  const center = Math.log10(config.priorMedian);
  return {
    config,
    grid,
    posterior: normalize(
      grid.map((value) => Math.exp(-0.5 * ((value - center) / config.priorSigmaLog10) ** 2)),
    ),
    records: [],
    complete: false,
  };
}

/** @param {ThresholdTrack} track @returns {number} */
export function nextThresholdLevel(track) {
  const { config, grid, records } = track;
  const previous = records.at(-1);
  if (!previous) return clamp(config.start, config.minimum, config.maximum);
  // Descend quickly from the easy start until the first error, so nobody spends
  // the opening trials on differences they can plainly perceive.
  if (records.length < 3 && records.every(({ correct }) => correct)) {
    const factor = config.easier === 'higher' ? 0.5 : 1.35;
    return clamp(previous.level * factor, config.minimum, config.maximum);
  }
  let best = grid[0] ?? Math.log10(config.start);
  let bestEntropy = Number.POSITIVE_INFINITY;
  for (const candidate of grid) {
    const expected = expectedEntropy(track, candidate);
    if (expected < bestEntropy) {
      bestEntropy = expected;
      best = candidate;
    }
  }
  return 10 ** best;
}

/** @param {ThresholdTrack} track @param {number} level @param {boolean} correct @returns {ThresholdTrack} */
export function recordThresholdResponse(track, level, correct) {
  if (track.complete) throw new Error('The threshold track is already complete');
  const stimulus = Math.log10(level);
  const records = [...track.records, { level, correct }];
  return {
    ...track,
    posterior: normalize(
      track.posterior.map((prior, index) => {
        const probability = probabilityCorrect(track.config, stimulus, track.grid[index] ?? 0);
        return prior * (correct ? probability : 1 - probability);
      }),
    ),
    records,
    complete: records.length >= track.config.trials,
  };
}

/** @param {ThresholdTrack} track @returns {ThresholdSummary} */
export function summarizeThreshold(track) {
  const { config, grid, posterior, records } = track;
  const tail = (1 - (config.credibleMass ?? DEFAULT_CREDIBLE_MASS)) / 2;
  const mean = grid.reduce((sum, value, index) => sum + value * (posterior[index] ?? 0), 0);
  const lower = 10 ** quantile(track, tail);
  const upper = 10 ** quantile(track, 1 - tail);
  return {
    threshold: 10 ** mean,
    lower,
    upper,
    atMinimum: lower <= config.minimum * 1.02,
    atMaximum: upper >= config.maximum * 0.98,
    trials: records.length,
    correct: records.filter(({ correct }) => correct).length,
  };
}

/** @param {ThresholdTrack} track @param {number} probability */
function quantile(track, probability) {
  let cumulative = 0;
  for (const [index, mass] of track.posterior.entries()) {
    cumulative += mass;
    if (cumulative >= probability) return track.grid[index] ?? 0;
  }
  return track.grid.at(-1) ?? 0;
}

/** @param {ThresholdTrack} track @param {number} stimulus */
function expectedEntropy({ config, grid, posterior }, stimulus) {
  let correctMass = 0;
  const likelihoods = grid.map((threshold, index) => {
    const probability = probabilityCorrect(config, stimulus, threshold);
    correctMass += (posterior[index] ?? 0) * probability;
    return probability;
  });
  const wrongMass = 1 - correctMass;
  let total = 0;
  for (const [index, likelihood] of likelihoods.entries()) {
    const prior = posterior[index] ?? 0;
    const right = (prior * likelihood) / Math.max(correctMass, 1e-12);
    const wrong = (prior * (1 - likelihood)) / Math.max(wrongMass, 1e-12);
    if (right > 0) total -= correctMass * right * Math.log(right);
    if (wrong > 0) total -= wrongMass * wrong * Math.log(wrong);
  }
  return total;
}

/** @param {Readonly<ThresholdConfig>} config @param {number} stimulus @param {number} threshold */
function probabilityCorrect(config, stimulus, threshold) {
  const distance = config.easier === 'higher' ? stimulus - threshold : threshold - stimulus;
  const logistic = 1 / (1 + Math.exp(-config.slope * distance));
  return config.guessRate + (1 - config.guessRate - config.lapseRate) * logistic;
}

/** @param {readonly number[]} values */
function normalize(values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return total > 0 ? values.map((value) => value / total) : values.map(() => 1 / values.length);
}

/** @param {number} value @param {number} minimum @param {number} maximum */
function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}
