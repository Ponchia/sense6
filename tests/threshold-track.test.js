import assert from 'node:assert/strict';
import test from 'node:test';
import { seededRandom } from '../src/lib/random.js';
import {
  createThresholdTrack,
  nextThresholdLevel,
  recordThresholdResponse,
  summarizeThreshold,
} from '../src/lib/threshold-track.js';

const CONFIG = Object.freeze({
  minimum: 1,
  maximum: 40,
  start: 20,
  priorMedian: 5,
  priorSigmaLog10: 0.35,
  slope: 10,
  guessRate: 1 / 4,
  lapseRate: 0.02,
  trials: 14,
  easier: 'higher',
});

function run(config, respond) {
  let track = createThresholdTrack(config);
  while (!track.complete) {
    const level = nextThresholdLevel(track);
    track = recordThresholdResponse(track, level, respond(level));
  }
  return { track, summary: summarizeThreshold(track) };
}

test('a track ends after its fixed trials and refuses more', () => {
  const { track, summary } = run(CONFIG, (level) => level > 6);
  assert.equal(summary.trials, 14);
  assert.equal(track.records.length, 14);
  assert.throws(() => recordThresholdResponse(track, 5, true), /already complete/);
});

test('early correct answers descend quickly, and every level stays in range', () => {
  let track = createThresholdTrack(CONFIG);
  assert.equal(nextThresholdLevel(track), 20);
  track = recordThresholdResponse(track, 20, true);
  assert.equal(nextThresholdLevel(track), 10);
  track = recordThresholdResponse(track, 10, true);
  assert.equal(nextThresholdLevel(track), 5);

  const { track: finished } = run(CONFIG, () => true);
  for (const { level } of finished.records) assert.ok(level >= 1 - 1e-9 && level <= 40 + 1e-9);
});

test('an easier direction of lower levels searches upward', () => {
  const config = {
    ...CONFIG,
    minimum: 1000,
    maximum: 18000,
    start: 6000,
    priorMedian: 12000,
    slope: 60,
    easier: 'lower',
  };
  let track = createThresholdTrack(config);
  track = recordThresholdResponse(track, 6000, true);
  assert.ok(nextThresholdLevel(track) > 6000);
  assert.ok(Math.abs(run(config, (level) => level <= 9000).summary.threshold - 9000) < 900);
});

test('only an estimate that touches an end of the range is flagged there', () => {
  const inside = run(CONFIG, (level) => level > 6).summary;
  assert.equal(inside.atMinimum || inside.atMaximum, false);
  assert.ok(inside.lower < inside.threshold && inside.threshold < inside.upper);
  assert.equal(run(CONFIG, () => true).summary.atMinimum, true);
  assert.equal(run(CONFIG, () => false).summary.atMaximum, true);
});

test('invalid ranges and trial counts are refused', () => {
  assert.throws(() => createThresholdTrack({ ...CONFIG, minimum: 0 }), RangeError);
  assert.throws(() => createThresholdTrack({ ...CONFIG, maximum: 1 }), RangeError);
  assert.throws(() => createThresholdTrack({ ...CONFIG, trials: 0 }), RangeError);
});

test('simulated observers who sometimes guess and slip are recovered', () => {
  // Seeded, so this checks the method, not luck: the median estimate lies near
  // the true limit and about nine in ten ranges contain it.
  const random = seededRandom('threshold-track-recovery');
  for (const truth of [2.5, 6, 14]) {
    const runs = Array.from({ length: 80 }, () =>
      run(CONFIG, (level) => {
        const distance = Math.log10(level) - Math.log10(truth);
        const seen = 1 / 4 + (1 - 1 / 4 - 0.02) / (1 + Math.exp(-10 * distance));
        return random() < seen;
      }),
    ).map(({ summary }) => summary);
    const middle = runs.map(({ threshold }) => threshold).sort((a, b) => a - b)[40];
    const held = runs.filter(({ lower, upper }) => lower <= truth && truth <= upper).length / runs.length;
    assert.ok(Math.abs(Math.log2(middle / truth)) < 0.25, `median ${middle} for ${truth}`);
    assert.ok(held >= 0.78, `ranges held ${held} for ${truth}`);
  }
});
