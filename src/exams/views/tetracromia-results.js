import { formatNumber, t } from '../../i18n.js';
import { DELTA_EOK_DISPLAY_SCALE, toRgbCss } from '../../lib/color.js';

/** @typedef {ReturnType<import('../../lib/session.js').ColorLabSession['results']>} TetracromiaResult */
/** @typedef {TetracromiaResult['tile']} HueObservation */

const PAIR_HUES = [18, 118, 222, 326];

/** The same four pairs for a shared picture.
 * @param {CanvasRenderingContext2D} context @param {{ width: number, height: number }} area @param {number} degrees */
export function drawHuePairs(context, area, degrees) {
  const gap = 40;
  const side = (area.height - gap) / 2;
  const inset = (area.width - 2 * side - gap) / 2;
  PAIR_HUES.forEach((hue, index) => {
    const x = inset + (index % 2) * (side + gap);
    const y = Math.floor(index / 2) * (side + gap);
    context.fillStyle = toRgbCss(0.67, 0.105, hue);
    context.fillRect(x, y, side / 2, side);
    context.fillStyle = toRgbCss(0.67, 0.105, (hue + degrees) % 360);
    context.fillRect(x + side / 2, y, side / 2, side);
  });
}

/** @param {TetracromiaResult} result @param {string} guideLink */
export function tetracromiaResultsMarkup(result, guideLink) {
  return `
    <section class="results-view ui-container ui-container--wide" tabindex="-1">
      <div class="results-head">
        <div>
          <p class="ui-eyebrow">${t('Session complete')} / ${formatDuration(result.elapsedMs)}</p>
          <h1>${hueStepHeadline(result.tile)}</h1>
          <p>${t('A full circle of hues is 360°. Your screen, the light around you and tired eyes all change this number.')}</p>
        </div>
        <figure class="hue-pairs">
          <figcaption>${t('Each pair below is that far apart. Can you see where one colour ends and the next begins?')}</figcaption>
          <div class="hue-pairs__swatches" role="img" aria-label="${t('Four pairs of neighbouring colours')}">${huePairSwatches(result.tile.hueStepDegrees)}</div>
        </figure>
      </div>

      <div data-tetracromia-persistence></div>
      ${result.completedParts < 3 ? `<p class="result-details__partial" data-partial-result>${t('You finished {part} of {total} parts. The rest is not included.', { part: result.completedParts, total: 3 })}</p>` : ''}

      <div class="result-note ui-alert ui-alert--info">
        <div class="ui-alert__body">
          <h2 class="ui-alert__title">${t('Does this make me a tetrachromat?')}</h2>
          <p>${t('This test cannot tell you. A screen mixes only red, green and blue light, so it cannot show the differences a fourth type of cone might reveal. A good result means you separate on-screen colours well.')}</p>
          ${guideLink ? `<p class="result-note__learn">${guideLink}</p>` : ''}
        </div>
      </div>

      <div class="results-actions" data-tetracromia-result-actions>
        <button class="ui-button ui-button--subtle" type="button" data-action="home">Return to method</button>
      </div>

      <div class="result-details">
        ${hueObservationMetric('01', 'Tile choices', result.tile)}
        ${result.field ? hueObservationMetric('02', 'Dot-field choices', result.field) : ''}
        ${result.ordering ? observationMetric('03', 'Hue ordering', t('{percent}% of pairs ordered', { percent: result.ordering.orderedPairsPercent }), t('Mean pair ordering across {runs} fixed-anchor arcs.', { runs: result.ordering.runs }), t('Run values: {values}%', { values: result.ordering.runPercentages.join('%, ') })) : ''}
      </div>

      <div class="result-note ui-alert">
        <div class="ui-alert__body">
          <strong class="ui-alert__title">How to read this</strong>
          <p>${t('Each estimate comes from a short run on this screen, so expect it to move when you repeat it. It is not a population score, a diagnosis or evidence for tetrachromacy. Repeats are stored separately and never combined.')}</p>
        </div>
      </div>
    </section>
  `;
}

/** The sentence that is shared or copied. @param {TetracromiaResult} result */
export function tetracromiaSummary(result) {
  return result.field && result.ordering
    ? t(
        'Sense6 colour test: I told on-screen colours apart down to about {tile}° of hue on tiles and {field}° in dot fields, and put {percent}% of colour pairs in order. A result for this screen, not a diagnosis.',
        {
          tile: formatDegrees(result.tile.hueStepDegrees),
          field: formatDegrees(result.field.hueStepDegrees),
          percent: result.ordering.orderedPairsPercent,
        },
      )
    : t(
        'Sense6 colour test: I told on-screen colours apart down to about {tile}° of hue. A result for this screen, not a diagnosis.',
        { tile: formatDegrees(result.tile.hueStepDegrees) },
      );
}

/** @param {number} degrees */
function formatDegrees(degrees) {
  return formatNumber(degrees, { maximumFractionDigits: 1 });
}

/** A limit is stated as a limit: the screen's finest step, or the widest one shown.
 * @param {HueObservation} observation */
function hueStepHeadline({ hueStepDegrees, bound }) {
  const level = formatDegrees(hueStepDegrees);
  if (bound === 'upper')
    return t('You reached the smallest step this screen can show: {level}° of hue or less.', { level });
  if (bound === 'lower')
    return t('On this run, colours had to differ by at least {level}° of hue.', { level });
  return t('You told colours apart down to about {level}° of hue.', { level });
}

/** Neighbouring colours at the estimated step, so the number can be seen.
 * @param {number} degrees */
function huePairSwatches(degrees) {
  return PAIR_HUES.map(
    (hue) =>
      `<span><i style="background:${toRgbCss(0.67, 0.105, hue)}"></i><i style="background:${toRgbCss(0.67, 0.105, (hue + degrees) % 360)}"></i></span>`,
  ).join('');
}

/** @param {string} number @param {string} title @param {HueObservation} observation */
function hueObservationMetric(number, title, observation) {
  return observationMetric(
    number,
    title,
    t('{correct} of {presentations} correct', {
      correct: observation.correct,
      presentations: observation.presentations,
    }),
    t('Estimated step: {level}° of hue (ΔEOK {delta}).', {
      level: `${observation.bound === 'upper' ? '≤ ' : observation.bound === 'lower' ? '≥ ' : ''}${formatDegrees(observation.hueStepDegrees)}`,
      delta: formatNumber(observation.deltaEok / DELTA_EOK_DISPLAY_SCALE, { maximumFractionDigits: 4 }),
    }),
    t('90% model range {lower}°–{upper}° · shown {minimum}°–{maximum}°', {
      lower: formatDegrees(observation.lowerDegrees),
      upper: formatDegrees(observation.upperDegrees),
      minimum: formatDegrees(observation.presentedMinimum),
      maximum: formatDegrees(observation.presentedMaximum),
    }),
  );
}

/** @param {string} number @param {string} title @param {string} value @param {string} detail @param {string} note */
function observationMetric(number, title, value, detail, note) {
  return `<article class="result-metric">
    <div class="result-metric__head">
      <span>${number}</span>
      <div><h2>${t(title)}</h2><p>${detail}</p></div>
      <strong>${value}</strong>
    </div>
    <p class="observation-explain">${note}</p>
  </article>`;
}

/** @param {number} milliseconds */
function formatDuration(milliseconds) {
  const seconds = Math.max(1, Math.round(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
}
