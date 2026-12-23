import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createHeadphoneTrials,
  createPitchTracks,
  createRangeTrack,
  dbToGain,
  HEARING_DIGITAL_LEVELS,
  median,
  mergeHearingConfig,
  nextPitchTrial,
  nextRangeTrial,
  recordPitchResponse,
  recordRangeResponse,
  renderingFrequencyCeiling,
  summarizeHeadphones,
  summarizePitch,
  summarizeRange,
} from '../src/lib/hearing.js';

const sequenceRandom = (...values) => {
  let index = 0;
  return () => values[index++ % values.length];
};

test('headphone trials separate a quiet target from an anti-phase decoy', () => {
  const trials = createHeadphoneTrials({ count: 4, random: sequenceRandom(0, 0.9, 0.4, 0.1) });
  assert.equal(trials.length, 4);
  for (const trial of trials) {
    assert.notEqual(trial.quietInterval, trial.antiPhaseInterval);
    assert.ok([0, 1, 2].includes(trial.quietInterval));
    assert.ok([0, 1, 2].includes(trial.antiPhaseInterval));
  }
  assert.deepEqual(summarizeHeadphones([{ correct: true }, { correct: true }], 2), {
    correct: 2,
    trials: 2,
    accuracyPercent: 100,
    headphoneLike: true,
  });
});

test('audio helpers convert digital level and cap frequencies below Nyquist', () => {
  assert.ok(Math.abs(dbToGain(-6) - 0.5012) < 0.001);
  assert.equal(renderingFrequencyCeiling(44100), 18000);
  assert.equal(renderingFrequencyCeiling(32000), 13440);
});

test('the setup reference bounds every later representative digital stimulus', () => {
  const laterGains = [
    HEARING_DIGITAL_LEVELS.headphones,
    HEARING_DIGITAL_LEVELS.range,
    HEARING_DIGITAL_LEVELS.pitchBase * dbToGain(HEARING_DIGITAL_LEVELS.pitchRoveMaxDb),
  ];
  for (const gain of laterGains) {
    const differenceDb = 20 * Math.log10(gain / HEARING_DIGITAL_LEVELS.reference);
    assert.ok(differenceDb <= 0, `later gain exceeded reference by ${differenceDb.toFixed(2)} dB`);
  }
});

test('pitch trials use the configured loudness-rove bound', () => {
  const tracks = createPitchTracks({ pitchRoveMaxDb: 0.75 });
  const trial = nextPitchTrial(tracks, sequenceRandom(0, 0, 0, 1));

  assert.deepEqual(trial.roveDb, [-0.75, 0.75]);
  assert.equal(tracks[0].config.pitchRoveMaxDb, 0.75);
  assert.equal(mergeHearingConfig().pitch.pitchRoveMaxDb, HEARING_DIGITAL_LEVELS.pitchRoveMaxDb);
});

test('production configuration accepts an explicit null development override', () => {
  const config = mergeHearingConfig(null);
  assert.equal(config.audio.toneMs, 460);
  assert.equal(config.headphones.scoredTrials, 6);
});

test('headphone detection requires trials as well as a passing score', () => {
  assert.equal(summarizeHeadphones([], 0).headphoneLike, false, 'zero trials can never pass');
  assert.deepEqual(summarizeHeadphones([], 0), {
    correct: 0,
    trials: 0,
    accuracyPercent: null,
    headphoneLike: false,
  });
  assert.equal(summarizeHeadphones([{ correct: true }, { correct: false }], 2).headphoneLike, false);
  assert.equal(summarizeHeadphones([{ correct: true }, { correct: true }], 2).headphoneLike, true);
  assert.equal(
    summarizeHeadphones([{ correct: true }, { correct: false }], 1).headphoneLike,
    true,
    'the boundary is inclusive',
  );
  assert.equal(summarizeHeadphones([{ correct: true }, { correct: false }], 2).accuracyPercent, 50);
});

test('the interleaver only offers tracks within one trial of the shortest', () => {
  const tracks = createPitchTracks({ anchorsHz: [500, 2000], trials: 99 });
  tracks[0].records = [1, 2, 3, 4].map(() => ({ correct: true }));
  tracks[1].records = [1, 2].map(() => ({ correct: true }));

  // Track 1 is two trials behind, so it is the only candidate whichever way the
  // random index falls. A `<= shortest + 1` widened to `<` would exclude the
  // shortest track itself and pick nothing.
  for (const random of [() => 0, () => 0.99]) {
    assert.equal(nextPitchTrial(tracks, random).anchorHz, 2000);
  }

  // One trial apart: both are candidates, so the random index selects between them.
  tracks[0].records = [1, 2, 3].map(() => ({ correct: true }));
  assert.equal(nextPitchTrial(tracks, () => 0).anchorHz, 500);
  assert.equal(nextPitchTrial(tracks, () => 0.99).anchorHz, 2000);
});

test('a completed track is never offered again and an empty set yields no trial', () => {
  const tracks = createPitchTracks({ anchorsHz: [500, 2000] });
  tracks[0].complete = true;
  assert.equal(nextPitchTrial(tracks, () => 0).anchorHz, 2000);
  tracks[1].complete = true;
  assert.equal(
    nextPitchTrial(tracks, () => 0),
    null,
  );
});

test('a rove of zero decibels produces no loudness jitter at all', () => {
  const tracks = createPitchTracks({ anchorsHz: [500], pitchRoveMaxDb: 0 });
  assert.deepEqual(nextPitchTrial(tracks, () => 0.9).roveDb, [0, 0]);

  const negative = createPitchTracks({ anchorsHz: [500], pitchRoveMaxDb: -4 });
  assert.deepEqual(nextPitchTrial(negative, () => 0.9).roveDb, [0, 0], 'a negative bound is clamped to zero');
});

test('the rove spans the full symmetric window in both directions', () => {
  const tracks = createPitchTracks({ anchorsHz: [500], pitchRoveMaxDb: 2 });
  assert.deepEqual(nextPitchTrial(tracks, () => 0).roveDb, [-2, -2], 'the bottom of the window is negative');
  assert.deepEqual(nextPitchTrial(tracks, () => 1).roveDb, [2, 2], 'the top of the window is positive');
  assert.deepEqual(nextPitchTrial(tracks, () => 0.5).roveDb, [0, 0]);
});

test('a random source that returns one never indexes past the last element', () => {
  // `randomIndex` clamps to length - 1; widening the clamp would produce an
  // undefined interval and a thrown RangeError.
  const trials = createHeadphoneTrials({ count: 3, random: () => 1 });
  for (const trial of trials) {
    assert.equal(trial.quietInterval, 2);
    assert.equal(trial.antiPhaseInterval, 1);
  }
  const tracks = createPitchTracks({ anchorsHz: [500] });
  assert.equal(nextPitchTrial(tracks, () => 1).higherInterval, 1);
});

test('practice headphone trials carry no anti-phase decoy', () => {
  const trials = createHeadphoneTrials({ count: 2, practice: true, random: () => 0 });
  for (const trial of trials) {
    assert.equal(trial.practice, true);
    assert.equal(trial.antiPhaseInterval, null);
    assert.equal(trial.quietInterval, 0);
  }
});

test('the median helper handles both parities and unsorted input', () => {
  assert.equal(median([]), null);
  assert.equal(median([5]), 5);
  assert.equal(median([1, 2]), 1.5);
  assert.equal(median([3, 1, 2]), 2, 'the input is sorted before the middle is taken');
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test('gain and Nyquist helpers return exact values', () => {
  assert.equal(dbToGain(0), 1);
  assert.equal(dbToGain(20), 10);
  assert.equal(dbToGain(-20), 0.1);
  assert.ok(Math.abs(dbToGain(-6) - 0.5011872336272722) < 1e-12);

  assert.equal(renderingFrequencyCeiling(44100), 18000, 'the configured ceiling wins above 42.8 kHz');
  assert.equal(renderingFrequencyCeiling(32000), 13440, '42% of the sample rate wins below it');
  assert.equal(renderingFrequencyCeiling(48000), 18000);
  assert.equal(renderingFrequencyCeiling(8000), 3360);
  assert.equal(renderingFrequencyCeiling(32000, 10000), 10000, 'an explicit ceiling is honoured');
});

/*
 * Termination is a behaviour, not a flag. `nextPitchTrial` only stops serving
 * because `recordPitchResponse` marks a track complete, so asserting the
 * completion reason alone leaves the exit path untested: dropping
 * `track.complete = true` from the max-trials branch left an unbounded pitch
 * staircase and a self-contradictory public state (`completionReason:
 * 'max-trials'` while `complete: false`) that the whole unit suite passed.
 * These two tests assert the loop actually exits, and that it exits because the
 * module stopped serving rather than because the safety cap was reached.
 */

/** Answer every range presentation from a rule about the scored frequency. */
function runRange(hears, { maxHz = 18000, options = {}, random = sequenceRandom(0.1, 0.5, 0.9) } = {}) {
  const track = createRangeTrack(maxHz, options);
  while (!track.complete) {
    const trial = nextRangeTrial(track, random);
    const correct = trial.control || hears(trial.frequencyHz);
    recordRangeResponse(track, trial, correct ? trial.toneInterval : (trial.toneInterval + 1) % 3);
  }
  return summarizeRange(track);
}

/** Answer every pitch presentation from a rule about the scored difference. */
function runPitch(hears, random = sequenceRandom(0.1, 0.6, 0.3, 0.9)) {
  const tracks = createPitchTracks();
  for (let trial = nextPitchTrial(tracks, random); trial; trial = nextPitchTrial(tracks, random)) {
    const correct = hears(trial.deltaPercent, trial.anchorHz);
    recordPitchResponse(tracks, trial, correct ? trial.higherInterval : 1 - trial.higherInterval);
  }
  return summarizePitch(tracks);
}

test('the default hearing configuration is the published instrument contract', () => {
  const config = mergeHearingConfig();
  assert.deepEqual(config.range, {
    startHz: 6000,
    minHz: 2500,
    maxHz: 18000,
    trials: 16,
    controlAt: [5, 12],
    priorMedian: 13000,
    priorSigmaLog10: 0.3,
    slope: 60,
    guessRate: 1 / 3,
    lapseRate: 0.02,
  });
  assert.deepEqual(config.pitch, {
    anchorsHz: [500, 2000],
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
  });
});

test('range controls play 1 kHz and never move the estimate', () => {
  const track = createRangeTrack(18000, { controlAt: [0] });
  const before = nextRangeTrial({ ...track, config: { ...track.config, controlAt: [] } }).frequencyHz;
  const trial = nextRangeTrial(track, () => 0.5);
  assert.equal(trial.control, true);
  assert.equal(trial.frequencyHz, 1000);
  recordRangeResponse(track, trial, (trial.toneInterval + 1) % 3);
  assert.equal(nextRangeTrial(track).frequencyHz, before);
  assert.equal(track.records.length, 0);
  assert.equal(track.controls.length, 1);
});

test('a range run always presents its sixteen trials and both controls, then reports', () => {
  const summary = runRange((frequencyHz) => frequencyHz <= 12000);
  assert.equal(summary.trials, 16);
  assert.equal(summary.controlTrials, 2);
  assert.equal(summary.controlAccuracyPercent, 100);
  assert.equal(summary.settled, true);
  assert.equal(summary.bound, null);
  assert.equal(summary.completionReason, 'complete');
  assert.ok(Math.abs(summary.thresholdHz - 12000) <= 1200, `estimate was ${summary.thresholdHz}`);
  assert.ok(summary.lowerHz < 12000 && summary.upperHz > 12000);
  assert.equal(summary.thresholdHz % 100, 0, 'range values are rounded to 100 Hz');
});

test('hearing every tone reports a lower bound, never the ceiling as a personal limit', () => {
  const flawless = runRange(() => true);
  assert.equal(flawless.bound, 'lower');
  assert.equal(flawless.atCeiling, true);
  assert.equal(flawless.completionReason, 'technical-ceiling');
  assert.ok(flawless.thresholdHz < 18000 && flawless.thresholdHz >= 15000, `was ${flawless.thresholdHz}`);

  const narrowDevice = runRange(() => true, { maxHz: 9000 });
  assert.equal(narrowDevice.bound, 'lower');
  assert.ok(narrowDevice.thresholdHz < 9000, 'the device ceiling caps the claim');
});

test('hearing no tone reports an upper bound', () => {
  const none = runRange(() => false);
  assert.equal(none.bound, 'upper');
  assert.equal(none.completionReason, 'below-range');
  assert.ok(none.thresholdHz <= 3500, `was ${none.thresholdHz}`);
});

test('a flawless ceiling run reports at least as much as a one-error ceiling run', () => {
  let presented = 0;
  const lapsed = runRange(() => {
    presented += 1;
    return presented !== 4;
  });
  assert.ok(runRange(() => true).thresholdHz >= lapsed.thresholdHz);
});

test('pitch tracks stay separate, and every listener gets a result', () => {
  const [low, high] = runPitch((deltaPercent, anchorHz) => deltaPercent >= (anchorHz === 500 ? 0.8 : 4));
  assert.equal(low.anchorHz, 500);
  assert.equal(high.anchorHz, 2000);
  for (const [summary, truth] of [
    [low, 0.8],
    [high, 4],
  ]) {
    assert.equal(summary.trials, 18);
    assert.equal(summary.settled, true);
    assert.equal(summary.bound, null);
    assert.ok(summary.thresholdPercent > truth / 1.6 && summary.thresholdPercent < truth * 1.6);
    assert.ok(summary.lowerPercent < truth && summary.upperPercent > truth);
  }
});

test('perfect and failed pitch runs are published as limits', () => {
  const [perfect] = runPitch(() => true);
  assert.equal(perfect.bound, 'upper', 'a perfect run shows the step is at most this large');
  assert.ok(perfect.thresholdPercent <= 0.6, `was ${perfect.thresholdPercent}`);
  assert.equal(perfect.correct, 18);

  const [missed] = runPitch(() => false);
  assert.equal(missed.bound, 'lower');
  assert.ok(missed.thresholdPercent >= 10, `was ${missed.thresholdPercent}`);
});

test('an unfinished track publishes no value', () => {
  const range = summarizeRange(createRangeTrack(18000));
  assert.equal(range.thresholdHz, null);
  assert.equal(range.settled, false);
  assert.equal(range.completionReason, 'incomplete');
  const [pitch] = summarizePitch(createPitchTracks());
  assert.equal(pitch.thresholdPercent, null);
  assert.equal(pitch.settled, false);
});
