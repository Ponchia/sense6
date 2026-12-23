import {
  createThresholdTrack,
  nextThresholdLevel,
  recordThresholdResponse,
  summarizeThreshold,
} from './threshold-track.js';

/** @typedef {() => number} RandomSource */
/** @typedef {{ toneMs: number, gapMs: number, rampMs: number, referenceMs: number, masterGain: number }} HearingAudioConfig */
/** @typedef {{ practiceTrials: number, scoredTrials: number, passCorrect: number }} HeadphoneConfig */
/** @typedef {{ priorMedian: number, priorSigmaLog10: number, slope: number, guessRate: number, lapseRate: number }} ThresholdModel */
/** @typedef {ThresholdModel & { startHz: number, minHz: number, maxHz: number, trials: number, controlAt: readonly number[] }} RangeConfig */
/** @typedef {ThresholdModel & { anchorsHz: readonly number[], startPercent: number, minPercent: number, maxPercent: number, trials: number, pitchRoveMaxDb: number }} PitchConfig */
/** @typedef {{ feedbackMs: number, audio: HearingAudioConfig, headphones: HeadphoneConfig, range: RangeConfig, pitch: PitchConfig }} HearingConfig */
/** @typedef {Partial<Omit<HearingConfig, 'audio' | 'headphones' | 'range' | 'pitch'>> & { audio?: Partial<HearingAudioConfig>, headphones?: Partial<HeadphoneConfig>, range?: Partial<RangeConfig>, pitch?: Partial<PitchConfig> }} HearingConfigOverride */
/** @typedef {'complete' | 'technical-ceiling' | 'below-range' | 'incomplete'} CompletionReason */
/** @typedef {{ kind: 'headphones', quietInterval: number, antiPhaseInterval: number | null, practice: boolean }} HeadphoneTrial */
/** @typedef {HeadphoneTrial & { selectedInterval: number, correct: boolean }} HeadphoneRecord */
/** @typedef {{ kind: 'range', control: boolean, frequencyHz: number, toneInterval: number }} RangeTrial */
/** @typedef {RangeTrial & { selectedInterval: number, correct: boolean }} RangeControlRecord */
/** @typedef {{ config: RangeConfig, estimate: import('./threshold-track.js').ThresholdTrack, records: RangeControlRecord[], controls: RangeControlRecord[], complete: boolean }} RangeTrack */
/** @typedef {{ kind: 'pitch', anchorHz: number, deltaPercent: number, higherInterval: number, roveDb: [number, number] }} PitchTrial */
/** @typedef {PitchTrial & { selectedInterval: number, correct: boolean }} PitchRecord */
/** @typedef {{ anchorHz: number, config: PitchConfig, estimate: import('./threshold-track.js').ThresholdTrack, records: PitchRecord[], complete: boolean }} PitchTrack */
/** @typedef {{ correct: boolean }} CorrectnessRecord */

export const HEARING_DIGITAL_LEVELS = Object.freeze({
  reference: 1.12,
  headphones: 1,
  range: 0.82,
  pitchBase: 0.78,
  pitchRoveMaxDb: 3,
});

export const DEFAULT_HEARING_CONFIG = Object.freeze({
  feedbackMs: 420,
  audio: Object.freeze({
    toneMs: 460,
    gapMs: 260,
    rampMs: 25,
    referenceMs: 1800,
    masterGain: 0.075,
  }),
  headphones: Object.freeze({
    practiceTrials: 2,
    scoredTrials: 6,
    passCorrect: 5,
  }),
  range: Object.freeze({
    startHz: 6000,
    minHz: 2500,
    maxHz: 18000,
    trials: 16,
    controlAt: Object.freeze([5, 12]),
    // One in three choices is right by chance. Audibility falls away steeply
    // near its upper limit, so the curve is steep in log frequency.
    priorMedian: 13000,
    priorSigmaLog10: 0.3,
    slope: 60,
    guessRate: 1 / 3,
    lapseRate: 0.02,
  }),
  pitch: Object.freeze({
    anchorsHz: Object.freeze([500, 2000]),
    startPercent: 12,
    minPercent: 0.1,
    maxPercent: 30,
    trials: 18,
    priorMedian: 1.5,
    priorSigmaLog10: 0.6,
    slope: 6,
    guessRate: 0.5,
    lapseRate: 0.02,
    pitchRoveMaxDb: HEARING_DIGITAL_LEVELS.pitchRoveMaxDb,
  }),
});

/** @param {HearingConfigOverride | null} override @returns {HearingConfig} */
export function mergeHearingConfig(override = {}) {
  const safeOverride = override ?? {};
  return {
    ...DEFAULT_HEARING_CONFIG,
    ...safeOverride,
    audio: { ...DEFAULT_HEARING_CONFIG.audio, ...safeOverride.audio },
    headphones: { ...DEFAULT_HEARING_CONFIG.headphones, ...safeOverride.headphones },
    range: { ...DEFAULT_HEARING_CONFIG.range, ...safeOverride.range },
    pitch: { ...DEFAULT_HEARING_CONFIG.pitch, ...safeOverride.pitch },
  };
}

/** @param {{ count: number, practice?: boolean, random?: RandomSource }} options @returns {HeadphoneTrial[]} */
export function createHeadphoneTrials({ count, practice = false, random = Math.random }) {
  return Array.from({ length: count }, () => {
    const quietInterval = randomIndex(3, random);
    const remaining = [0, 1, 2].filter((index) => index !== quietInterval);
    const antiPhaseInterval = practice
      ? null
      : requiredElement(remaining[randomIndex(remaining.length, random)], 'headphone anti-phase interval');
    return {
      kind: 'headphones',
      quietInterval,
      antiPhaseInterval,
      practice,
    };
  });
}

/** @param {number} maxHz @param {Partial<RangeConfig>} options @returns {RangeTrack} */
export function createRangeTrack(maxHz, options = {}) {
  const config = { ...DEFAULT_HEARING_CONFIG.range, ...options };
  const ceilingHz = clamp(maxHz, config.minHz, config.maxHz);
  return {
    config: { ...config, maxHz: ceilingHz },
    estimate: createThresholdTrack({
      ...thresholdModel(config),
      minimum: config.minHz,
      maximum: ceilingHz,
      start: config.startHz,
      trials: config.trials,
      easier: 'lower',
    }),
    records: [],
    controls: [],
    complete: false,
  };
}

/** @param {ThresholdModel} config @returns {ThresholdModel} */
function thresholdModel({ priorMedian, priorSigmaLog10, slope, guessRate, lapseRate }) {
  return { priorMedian, priorSigmaLog10, slope, guessRate, lapseRate };
}

/** @param {RangeTrack} track @param {RandomSource} random @returns {RangeTrial} */
export function nextRangeTrial(track, random = Math.random) {
  const presentation = track.records.length + track.controls.length;
  const control = track.config.controlAt.includes(presentation);
  return {
    kind: 'range',
    control,
    frequencyHz: control ? 1000 : nextThresholdLevel(track.estimate),
    toneInterval: randomIndex(3, random),
  };
}

/** @param {RangeTrack} track @param {RangeTrial} trial @param {number} selectedInterval */
export function recordRangeResponse(track, trial, selectedInterval) {
  const correct = selectedInterval === trial.toneInterval;
  if (trial.control) {
    track.controls.push({ ...trial, selectedInterval, correct });
  } else {
    track.estimate = recordThresholdResponse(track.estimate, trial.frequencyHz, correct);
    track.records.push({ ...trial, selectedInterval, correct });
  }
  track.complete = track.estimate.complete && track.controls.length === track.config.controlAt.length;
  return track;
}

/**
 * The highest frequency this run placed for the listener. An interval that
 * reaches either end of the tested span is published as a limit, never as a
 * point: the span is set by the device, not by the listener.
 * @param {RangeTrack} track
 */
export function summarizeRange(track) {
  const estimate = summarizeThreshold(track.estimate);
  const atCeiling = track.complete && estimate.atMaximum;
  const atFloor = track.complete && estimate.atMinimum && !atCeiling;
  const value = atCeiling ? estimate.lower : atFloor ? estimate.upper : estimate.threshold;
  /** @type {CompletionReason} */
  const completionReason = !track.complete
    ? 'incomplete'
    : atCeiling
      ? 'technical-ceiling'
      : atFloor
        ? 'below-range'
        : 'complete';
  return {
    thresholdHz: track.complete ? roundTo(value, 100) : null,
    lowerHz: track.complete ? roundTo(estimate.lower, 100) : null,
    upperHz: track.complete ? roundTo(estimate.upper, 100) : null,
    bound: boundOf(atCeiling, atFloor),
    atCeiling,
    settled: track.complete,
    completionReason,
    trials: track.records.length,
    correct: track.records.filter((record) => record.correct).length,
    controlTrials: track.controls.length,
    expectedControls: track.config.controlAt.length,
    controlAccuracyPercent: percentCorrect(track.controls),
  };
}

/** @param {boolean} lower @param {boolean} upper @returns {'lower' | 'upper' | null} */
function boundOf(lower, upper) {
  if (lower) return 'lower';
  return upper ? 'upper' : null;
}

/** @param {Partial<PitchConfig>} options @returns {PitchTrack[]} */
export function createPitchTracks(options = {}) {
  const config = { ...DEFAULT_HEARING_CONFIG.pitch, ...options };
  return config.anchorsHz.map((anchorHz) => ({
    anchorHz,
    config,
    estimate: createThresholdTrack({
      ...thresholdModel(config),
      minimum: config.minPercent,
      maximum: config.maxPercent,
      start: config.startPercent,
      trials: config.trials,
      easier: 'higher',
    }),
    records: [],
    complete: false,
  }));
}

/** @param {PitchTrack[]} tracks @param {RandomSource} random @returns {PitchTrial | null} */
export function nextPitchTrial(tracks, random = Math.random) {
  const open = tracks.filter((track) => !track.complete);
  if (!open.length) return null;
  const shortest = Math.min(...open.map((track) => track.records.length));
  const candidates = open.filter((track) => track.records.length <= shortest + 1);
  const track = requiredElement(candidates[randomIndex(candidates.length, random)], 'pitch track');
  const roveMaxDb = Math.max(0, track.config.pitchRoveMaxDb);
  return {
    kind: 'pitch',
    anchorHz: track.anchorHz,
    deltaPercent: nextThresholdLevel(track.estimate),
    higherInterval: randomIndex(2, random),
    roveDb: [randomBetween(-roveMaxDb, roveMaxDb, random), randomBetween(-roveMaxDb, roveMaxDb, random)],
  };
}

/** @param {PitchTrack[]} tracks @param {PitchTrial} trial @param {number} selectedInterval */
export function recordPitchResponse(tracks, trial, selectedInterval) {
  const track = tracks.find((entry) => entry.anchorHz === trial.anchorHz);
  if (!track) throw new Error(`Unknown pitch anchor: ${trial.anchorHz}`);
  const correct = selectedInterval === trial.higherInterval;
  track.estimate = recordThresholdResponse(track.estimate, trial.deltaPercent, correct);
  track.records.push({ ...trial, selectedInterval, correct });
  track.complete = track.estimate.complete;
  return tracks;
}

/** @param {PitchTrack[]} tracks */
export function summarizePitch(tracks) {
  return tracks.map((track) => {
    const estimate = summarizeThreshold(track.estimate);
    const atFinest = track.complete && estimate.atMinimum;
    const atCoarsest = track.complete && estimate.atMaximum && !atFinest;
    const value = atFinest ? estimate.upper : atCoarsest ? estimate.lower : estimate.threshold;
    /** @type {CompletionReason} */
    const completionReason = track.complete ? 'complete' : 'incomplete';
    return {
      anchorHz: track.anchorHz,
      thresholdPercent: track.complete ? roundTo(value, 0.1) : null,
      lowerPercent: track.complete ? roundTo(estimate.lower, 0.1) : null,
      upperPercent: track.complete ? roundTo(estimate.upper, 0.1) : null,
      bound: boundOf(atCoarsest, atFinest),
      settled: track.complete,
      completionReason,
      trials: track.records.length,
      correct: track.records.filter((record) => record.correct).length,
      accuracyPercent: percentCorrect(track.records),
    };
  });
}

/** @param {HeadphoneRecord[]} records @param {number} passCorrect */
export function summarizeHeadphones(records, passCorrect) {
  const correct = records.filter((record) => record.correct).length;
  return {
    correct,
    trials: records.length,
    accuracyPercent: records.length ? Math.round((correct / records.length) * 100) : null,
    headphoneLike: records.length > 0 && correct >= passCorrect,
  };
}

/** @param {number} db */
export function dbToGain(db) {
  return 10 ** (db / 20);
}

/** @param {number} sampleRate @param {number} configuredMax */
export function renderingFrequencyCeiling(sampleRate, configuredMax = 18000) {
  return Math.round(Math.min(configuredMax, sampleRate * 0.42));
}

/** @param {readonly number[]} values */
export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle];
  if (upper === undefined) return null;
  if (sorted.length % 2) return upper;
  const lower = sorted[middle - 1];
  return lower === undefined ? null : (lower + upper) / 2;
}

/**
 * @template T
 * @param {T | undefined} value
 * @param {string} label
 * @returns {T}
 */
function requiredElement(value, label) {
  if (value === undefined) throw new RangeError(`Missing ${label}`);
  return value;
}

/** @param {CorrectnessRecord[]} records */
function percentCorrect(records) {
  return records.length
    ? Math.round((records.filter((record) => record.correct).length / records.length) * 100)
    : null;
}

/** @param {number} value @param {number} increment */
function roundTo(value, increment) {
  return Number((Math.round(value / increment) * increment).toFixed(4));
}

/** @param {number} length @param {RandomSource} random */
function randomIndex(length, random) {
  return Math.min(length - 1, Math.floor(random() * length));
}

/** @param {number} minimum @param {number} maximum @param {RandomSource} random */
function randomBetween(minimum, maximum, random) {
  return minimum + random() * (maximum - minimum);
}

/** @param {number} value @param {number} minimum @param {number} maximum */
function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
