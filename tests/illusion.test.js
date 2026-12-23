import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createIllusionRun,
  currentIllusionTrial,
  DEFAULT_ILLUSION_CONFIG,
  ILLUSION_IDS,
  recordIllusionAnswer,
  summarizeIllusionRun,
} from '../src/lib/illusion.js';
import { seededRandom } from '../src/lib/random.js';

/**
 * A simulated person who sees the target `strength` percent larger than it is.
 * @param {string} seed
 * @param {{ rings: number, corridor: number, jnd?: number, lapse?: number, guess?: boolean }} person
 */
function runWith(seed, { rings, corridor, jnd = 7, lapse = 0.04, guess = false }) {
  const random = seededRandom(seed);
  let run = createIllusionRun(random);
  const slope = Math.log(3) / Math.log10(1 + jnd / 100);
  for (let trial = currentIllusionTrial(run); trial; trial = currentIllusionTrial(run)) {
    const strength = trial.kind === 'check' ? 0 : trial.illusion === 'rings' ? rings : corridor;
    const distance = Math.log10(trial.ratio) - Math.log10(1 + strength / 100);
    const chooses = guess ? 0.5 : lapse / 2 + (1 - lapse) / (1 + Math.exp(-slope * distance));
    const other = trial.targetSide === 'left' ? 'right' : 'left';
    run = recordIllusionAnswer(run, trial, random() < chooses ? other : trial.targetSide);
  }
  return summarizeIllusionRun(run);
}

test('the production schedule is fixed, balanced between sides and never opens with a check', () => {
  const run = createIllusionRun(seededRandom('schedule'));
  assert.equal(run.schedule.length, 50);
  for (const illusion of ILLUSION_IDS) {
    const block = run.schedule.filter((slot) => slot.illusion === illusion);
    const measured = block.filter(({ kind }) => kind === 'measure');
    assert.equal(measured.length, 22);
    assert.equal(measured.filter(({ targetSide }) => targetSide === 'left').length, 11);
    assert.equal(block.length - measured.length, 3);
    assert.deepEqual(
      block.slice(0, 2).map(({ kind }) => kind),
      ['measure', 'measure'],
    );
  }
  assert.deepEqual([...run.checkRatios].sort(), [1 / 1.4, 1 / 1.4, 1 / 1.4, 1.4, 1.4, 1.4]);
  assert.ok(Object.isFrozen(DEFAULT_ILLUSION_CONFIG));
});

test('the estimate recovers known illusion strengths and its range usually holds them', () => {
  let covered = 0;
  let total = 0;
  for (const strength of [0, 15, 45]) {
    const errors = [];
    for (let index = 0; index < 12; index += 1) {
      const result = runWith(`${strength}-${index}`, { rings: strength, corridor: strength });
      assert.equal(result.usable, true);
      for (const observation of [result.rings, result.corridor]) {
        errors.push(observation.strengthPercent - strength);
        covered += Number(observation.lowerPercent <= strength && observation.upperPercent >= strength);
        total += 1;
      }
    }
    const bias = errors.reduce((sum, value) => sum + value, 0) / errors.length;
    assert.ok(Math.abs(bias) < 4, `${strength}%: mean error ${bias.toFixed(1)}`);
  }
  assert.ok(covered / total > 0.8, `${covered}/${total} ranges held the true strength`);
});

test('the two illusions are estimated separately', () => {
  const result = runWith('separate', { rings: 50, corridor: 5 });
  assert.ok(result.rings.strengthPercent > result.corridor.strengthPercent + 20);
  assert.equal(result.rings.trials, 22);
  assert.equal(result.corridor.trials, 22);
});

test('an effect beyond the largest drawing is reported as a limit', () => {
  const result = runWith('beyond', { rings: 200, corridor: -60 });
  assert.equal(result.rings.bound, 'lower');
  assert.equal(result.corridor.bound, 'upper');
});

test('random answers usually fail the plain pictures and give no usable result', () => {
  const usable = Array.from({ length: 40 }, (_, index) =>
    runWith(`guess-${index}`, { rings: 0, corridor: 0, guess: true }),
  ).filter((result) => result.usable).length;
  assert.ok(usable <= 10, `${usable} of 40 guessing runs were accepted`);
});

test('a finished run refuses further answers', () => {
  let run = createIllusionRun(seededRandom('finished'), { trials: 1, checks: 0 });
  const first = currentIllusionTrial(run);
  assert.ok(first);
  run = recordIllusionAnswer(run, first, 'left');
  const second = currentIllusionTrial(run);
  assert.ok(second);
  run = recordIllusionAnswer(run, second, 'right');
  assert.equal(currentIllusionTrial(run), null);
  assert.throws(() => recordIllusionAnswer(run, second, 'left'), /already complete/);
});
