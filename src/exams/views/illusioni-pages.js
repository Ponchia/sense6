import { formatNumber } from '../../i18n.js';
import { renderMethodSteps, renderResearchSection } from '../landing.js';
import { sourcesFor } from '../sources.js';
import { illusionPictureMarkup } from './illusioni-stimuli.js';

/** @typedef {(source: string, values?: Record<string, string | number>) => string} Translate */
/** @typedef {(id: import('../../i18n/message-ids.js').MessageId) => string} Message */
/** @typedef {import('../../lib/illusion.js').IllusionSummary} IllusionSummary */
/** @typedef {import('../../lib/illusion.js').IllusionObservation} IllusionObservation */

/** Below this the drawings changed the apparent size too little to headline. */
const BARELY_FOOLED_PERCENT = 5;

/** @param {{ message: Message, translate: Translate }} context */
export function illusioniIntroMarkup({ message, translate: t }) {
  return `
    <div class="il-intro">
      <section class="ui-container ui-container--wide">
        <button class="back-link exam-back" type="button" data-action="gallery"><span aria-hidden="true">←</span> ${message('nav.allTests')}</button>
        <div class="il-hero">
          <div class="il-hero__copy">
            <p class="ui-eyebrow">${t('Visual illusions / about 3 minutes')}</p>
            <h1>${t('Same size.')} <em>${t('Or is it?')}</em></h1>
            <p class="il-lede">${t('Two equal shapes can look different in size. Find out how strong the effect is for you, then see the trick removed.')}</p>
            <div class="ui-cluster il-hero__actions">
              <button class="ui-button ui-button--lg" type="button" data-action="il-setup">${t('Try the illusions')} <span aria-hidden="true">→</span></button>
              <a class="ui-link ui-link--cta" href="#il-method">${message('action.seeMethod')}</a>
            </div>
            <p class="hero__limit"><span aria-hidden="true">◇</span> ${t('This is not a medical or intelligence test. Being fooled is a normal part of seeing.')}</p>
          </div>
          <div class="il-hero__picture">${illusionPictureMarkup({ illusion: 'rings', ratio: 1, targetSide: 'left', surroundings: true })}</div>
        </div>
      </section>
      <section class="method section" id="il-method" aria-labelledby="il-method-title">
        <div class="ui-container ui-container--wide method__layout">
          <div class="method__intro">
            <p class="ui-eyebrow">${message('section.methodLimits')}</p>
            <h2 id="il-method-title">${t('How the test finds your number.')}</h2>
            <p>${t('The result is a percentage for each drawing on this screen. It is not a ranking against other people.')}</p>
          </div>
          ${renderMethodSteps([
            {
              title: t('Look for one second'),
              body: t(
                'A picture appears for one second and disappears. Choose the side where the shape looked larger.',
              ),
            },
            {
              title: t('The size keeps changing'),
              body: t(
                'The next size depends on your answers, so the test moves towards the point where both shapes look equal to you.',
              ),
            },
            {
              title: t('Plain pictures check the task'),
              body: t(
                'Six pictures have no trick and one clearly larger shape. If too many are missed, you get no illusion result.',
              ),
            },
          ])}
        </div>
      </section>
      ${renderResearchSection({
        className: 'il-research',
        titleId: 'il-research-title',
        title: t('What informed Illusioni.'),
        description: t(
          'These studies inform the drawings and the method. They do not validate this version.',
        ),
        label: message('section.researchTrail'),
        sources: sourcesFor('illusioni'),
      })}
    </div>`;
}

/** @param {{ message: Message, translate: Translate }} context */
export function illusioniSetupMarkup({ message, translate: t }) {
  return `
    <section class="setup-view ui-container ui-container--wide">
      <button class="back-link" type="button" data-action="il-home"><span aria-hidden="true">←</span> ${message('nav.allTests')}</button>
      <div class="setup-grid">
        <div class="setup-copy">
          <p class="ui-eyebrow">${t('Before you start')}</p>
          <h1 tabindex="-1" data-il-focus>${t('Answer with what you see.')}</h1>
          <ol class="setup-list">
            <li><span>1</span><p>${t('Choose the shape that looks larger, even when you suspect a trick.')}</p></li>
            <li><span>2</span><p>${t('Hold or view the screen as usual and look at the middle of the picture.')}</p></li>
            <li><span>3</span><p>${t('Each picture is shown for one second. If you are unsure, pick the side that seems larger.')}</p></li>
          </ol>
        </div>
        <div class="setup-panel ui-card">
          <p class="experiment-boundary">${message('boundary.recreational')}</p>
          <button class="ui-button ui-button--lg" type="button" data-action="il-start">${t('Start practice')} <span aria-hidden="true">→</span></button>
          <p class="privacy-note"><span aria-hidden="true">⌁</span> ${t('Everything runs locally. No answer leaves the browser.')}</p>
        </div>
      </div>
    </section>`;
}

/** @param {{ question: string, eyebrow: string, count: string, progress: number, translate: Translate }} context */
export function illusioniTrialMarkup({ question, eyebrow, count, progress, translate: t }) {
  return `
    <section class="il-run" data-measurement-active>
      <div class="lab-topbar ui-container ui-container--wide">
        <button class="back-link" type="button" data-action="il-home"><span aria-hidden="true">×</span> ${t('End experiment')}</button>
        <p class="il-run__eyebrow">${eyebrow}</p>
        <span class="trial-count">${count}</span>
      </div>
      <div class="ui-progress lab-progress" role="progressbar" aria-label="${t('Experiment progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><div class="ui-progress__bar" style="--value:${progress}"></div></div>
      <div class="il-stage ui-container">
        <div class="il-stage__picture" data-il-picture data-phase="wait"><span class="il-fixation" aria-hidden="true"></span></div>
        <h1 class="il-question" tabindex="-1" data-il-focus>${question}</h1>
        <p class="il-feedback" data-il-feedback role="status"></p>
        <div class="il-answers" role="group" aria-label="${question}">
          <button class="ui-button ui-button--lg" type="button" data-il-answer="left" disabled><span aria-hidden="true">←</span> ${t('Left')}</button>
          <button class="ui-button ui-button--lg" type="button" data-il-answer="right" disabled>${t('Right')} <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </section>`;
}

/** @param {{ translate: Translate }} context */
export function illusioniPausedMarkup({ translate: t }) {
  return `
    <section class="setup-view ui-container ui-container--wide il-paused">
      <h1 tabindex="-1" data-il-focus>${t('Paused')}</h1>
      <p>${t('You left the page. The last picture will be shown again.')}</p>
      <button class="ui-button ui-button--lg" type="button" data-action="il-resume">${t('Continue')} <span aria-hidden="true">→</span></button>
    </section>`;
}

/** @param {IllusionSummary} result @param {{ message: Message, translate: Translate, actions: string, warning: string }} context */
export function illusioniResultsMarkup(result, { message, translate: t, actions, warning }) {
  const { headline, detail } = resultHeadline(result, t);
  return `
    <section class="results-view il-results ui-container ui-container--wide" tabindex="-1" data-il-usable="${result.usable}">
      <header class="il-results__head">
        <p class="ui-eyebrow">${t('Experimental run complete')}</p>
        <h1>${headline}</h1>
        <p>${detail}</p>
      </header>
      ${warning}
      <div class="results-actions">${actions}<button class="ui-button ui-button--subtle" type="button" data-action="gallery">${message('nav.allTests')}</button></div>
      <div class="il-cards">
        ${illusionCard(result.rings, result.usable, t)}
        ${illusionCard(result.corridor, result.usable, t)}
      </div>
      <div class="ui-alert result-note">
        <div class="ui-alert__body">
          <strong class="ui-alert__title">${t('How to read this')}</strong>
          <p>${t('Each number comes from a short run with these drawings on this screen. Other drawings give other numbers, so do not compare it with figures from elsewhere.')}</p>
          <p>${t('Plain pictures answered correctly: {correct} of {total}.', result.checks)}</p>
        </div>
      </div>
    </section>`;
}

/** @param {IllusionSummary} result @param {Translate} t */
function resultHeadline(result, t) {
  if (!result.usable) {
    return {
      headline: t('This run was inconclusive.'),
      detail: t(
        'Too many plain pictures were missed, so the illusion numbers would not be reliable. Try again when you can concentrate.',
      ),
    };
  }
  const strongest =
    result.rings.strengthPercent >= result.corridor.strengthPercent ? result.rings : result.corridor;
  if (strongest.strengthPercent < BARELY_FOOLED_PERCENT) {
    return {
      headline: t('These drawings barely fooled you.'),
      detail: t('Both shapes looked close to their real size, even with the surroundings.'),
    };
  }
  return {
    headline: t('You saw a {level} size difference that was not there.', {
      level: strengthLabel(strongest),
    }),
    detail: t(
      'That is the stronger of the two effects. Being fooled is common: sight judges a shape together with its surroundings.',
    ),
  };
}

/** @param {IllusionObservation} observation @param {boolean} usable @param {Translate} t */
function illusionCard(observation, usable, t) {
  const rings = observation.illusion === 'rings';
  const values = { level: strengthLabel(observation) };
  return `
    <article class="ui-card il-card" data-il-card="${observation.illusion}">
      <h2>${rings ? t('Circles among circles') : t('Bars in a corridor')}</h2>
      ${
        usable
          ? `<p class="il-card__value">${values.level}</p>
      <p>${rings ? t('The other circle had to be {level} larger before both looked equal.', values) : t('The nearer bar had to be {level} taller before both looked equal.', values)}</p>
      <p class="il-card__range">${t('90% model range {lower} to {upper}', { lower: formatPercent(observation.lowerPercent), upper: formatPercent(observation.upperPercent) })}</p>`
          : ''
      }
      <figure>
        <div data-il-reveal>${illusionPictureMarkup({ illusion: observation.illusion, ratio: 1, targetSide: 'left', surroundings: true })}</div>
        <figcaption>${rings ? t('These two centre circles are exactly the same size.') : t('These two bars are exactly the same height.')}</figcaption>
      </figure>
      <button class="ui-button ui-button--ghost" type="button" data-il-toggle="${observation.illusion}" aria-pressed="false">${t('Remove the surroundings')}</button>
    </article>`;
}

/** @param {IllusionObservation} observation */
export function strengthLabel({ strengthPercent, bound }) {
  const prefix = bound === 'lower' ? '≥ ' : bound === 'upper' ? '≤ ' : '';
  return `${prefix}${formatPercent(strengthPercent)}`;
}

/** @param {number} value */
function formatPercent(value) {
  const rounded = Math.round(value);
  return formatNumber((rounded === 0 ? 0 : rounded) / 100, { style: 'percent', maximumFractionDigits: 0 });
}
