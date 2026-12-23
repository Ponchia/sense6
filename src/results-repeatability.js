import { researchEntry } from './research-reading.js';
import { CREATOR_PROFILE_URL } from './site-identity.js';

export const RESULTS_REPEATABILITY_ROUTE = 'results-and-repeatability';
const SOURCE_IDS = [
  'hedge-reliability',
  'bridges-timing',
  'brascamp-spatial',
  'dewit-display-contrast',
  'wycisk-headphones',
];
export const RESULTS_REPEATABILITY_METADATA = Object.freeze({
  title: 'My result changed. Did my perception change? | Sense6',
  description:
    'Understand browser-test variation, journal comparability, practice, setup changes and model intervals. Use fictional examples and a fair-repeat checklist.',
  socialImage: '/social/results-and-repeatability.png',
  socialImageAlt:
    'Fictional 250 ms and 245 ms results shown as an example to interpret, not an improvement claim.',
  datePublished: '2026-12-11',
  dateModified: '2026-12-11',
  references: SOURCE_IDS.map((id) => {
    const { source } = researchEntry(id);
    return { title: source.label, href: source.href, role: source.role };
  }),
});

/** An English guide, separate from the reviewed translated Learn catalogs. */
export function resultsRepeatabilityMarkup() {
  return `<article class="research-resource repeatability-guide ui-container ui-container--wide" data-sense6-view="results-repeatability" data-sense6-route="${RESULTS_REPEATABILITY_ROUTE}" lang="en">
    <nav class="research-resource__breadcrumb" aria-label="Breadcrumb"><a data-sense6-route="" href="/en/">All experiments</a><span aria-hidden="true">/</span><a data-sense6-route="learn" href="/en/learn/">Learn</a><span aria-hidden="true">/</span><span aria-current="page">Results and repeatability</span></nav>
    <header class="research-resource__hero">
      <p class="ui-eyebrow">Reading a browser result</p>
      <h1>My result changed. Did my perception change?</h1>
      <p class="research-resource__lede">A different number is an observation to explain. Start with what was measured, what stayed the same, and what the result leaves uncertain.</p>
      <p class="research-resource__byline">By <a href="${CREATOR_PROFILE_URL}" rel="me noreferrer">Zeno</a> · Published <time datetime="2026-12-11">11 December 2026</time> · Available in English</p>
      <p class="research-resource__answer"><strong>A numerical change alone cannot establish meaningful improvement.</strong> Practice, ordinary variation, interruptions and the device can all contribute. Compatible journal entries let you inspect a difference; they do not prove that the difference reflects a lasting change in perception.</p>
      <nav class="research-resource__contents" aria-label="On this page"><a href="#repeatability-questions">Three different questions</a><a href="#repeatability-comparison">What the journal checks</a><a href="#repeatability-examples">Fictional examples</a><a href="#repeatability-variation">Why results move</a><a href="#repeatability-intervals">Intervals and bounds</a><a href="#repeatability-checklist">Fair-repeat checklist</a><a href="#repeatability-labs">Keep the labs separate</a><a href="#repeatability-sources">Sources</a></nav>
    </header>
    <section class="research-resource__section" aria-labelledby="repeatability-questions">
      <h2 id="repeatability-questions">Three different questions</h2>
      <dl class="research-resource__definitions">
        <div><dt>How varied were responses within this run?</dt><dd>A spread describes responses inside one task. It is not a measure of how much your summary will vary tomorrow.</dd></div>
        <div><dt>How repeatable is this exact result?</dt><dd>That requires evidence from repeated measurements under a defined protocol. The task, outcome, population and conditions all matter.</dd></div>
        <div><dt>Did the underlying ability change?</dt><dd>A lasting or useful change needs more than two numbers. Setup differences, practice and ordinary variation need to be accounted for.</dd></div>
      </dl>
      <p>A task can produce a strong effect in a research group while being less reliable for distinguishing individuals. Hedge and colleagues demonstrate this distinction; their paper does not estimate Sense6’s repeatability or define a meaningful personal change. ${citation('hedge-reliability', 'Reliability research')}</p>
      <p>Sense6 does not provide a validated “smallest meaningful change,” population ranking or combined perception score. A shorter time or smaller threshold may describe that run, without establishing improved ability.</p>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-comparison">
      <h2 id="repeatability-comparison">What “comparable” means in the journal</h2>
      <p>The <a data-sense6-route="journal" href="/en/journal/">local journal</a> checks the recorded experiment, protocol and scope, important setup fields, and available quality information. Different methods or incompatible setups are kept apart. Less decisive differences or limited runs can produce a caution.</p>
      <p><strong>Comparable means that the recorded comparison rules passed.</strong> It does not mean that every physical condition was identical. A browser cannot fully verify room lighting, posture, attention, the light emitted by a display, or sound level at the ear. Matching records can therefore miss a real difference in conditions.</p>
      <p>Udito comparisons always carry a caution because playback volume cannot be verified. For Riflessi, changing input mode or the recorded display blocks comparison. A different scope or method is also a different comparison group, even when two outputs happen to use the same unit.</p>
      <p>When comparison is permitted, a numerical difference states the newer value minus the older one. Its sign is not a universal “better” or “worse” label. The journal does not turn it into a significance test or an uncertainty estimate. <a href="https://github.com/Ponchia/sense6/blob/main/src/lib/journal.js" rel="noreferrer">Read the implemented comparison rules.</a></p>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-examples">
      <h2 id="repeatability-examples">Three fictional comparisons</h2>
      <p><strong>These examples are invented teaching cases.</strong> They are not journal records, population averages, targets or evidence from Sense6 users.</p>
      <div class="repeatability-guide__examples">
        <article class="repeatability-guide__example" aria-labelledby="repeatability-example-one">
          <p class="ui-eyebrow">Fictional example 1 · matching records</p>
          <h3 id="repeatability-example-one">250 ms → 245 ms</h3>
          <p>Imagine two usable Riflessi runs with the same scope and all recorded comparison fields matching. The second median is 5 ms shorter.</p>
          <p><strong>Supported reading:</strong> this recorded summary decreased. The difference alone cannot separate ordinary variation, familiarity with the task and a change in response performance. It does not establish meaningful improvement.</p>
        </article>
        <article class="repeatability-guide__example" aria-labelledby="repeatability-example-two">
          <p class="ui-eyebrow">Fictional example 2 · changed input</p>
          <h3 id="repeatability-example-two">Keyboard → touch</h3>
          <p>Imagine repeating the same Riflessi scope with a different input mode. The device pathway and the action have changed.</p>
          <p><strong>Supported reading:</strong> the journal blocks this comparison. Two displayed times do not isolate a change in the person. The <a data-sense6-route="browser-timing-explorer" href="/en/browser-timing-explorer/">browser timing explorer</a> illustrates setup contributions using separate invented values.</p>
        </article>
        <article class="repeatability-guide__example" aria-labelledby="repeatability-example-three">
          <p class="ui-eyebrow">Fictional example 3 · changed task</p>
          <h3 id="repeatability-example-three">Short scope → complete scope</h3>
          <p>Imagine comparing a short signal-only run with a complete Riflessi run. Both contain reaction-time numbers, but their recorded scopes and schedules differ.</p>
          <p><strong>Supported reading:</strong> these belong to different comparison groups. A shared unit does not make the tasks interchangeable; use the same scope when exploring repeated results.</p>
        </article>
      </div>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-variation">
      <h2 id="repeatability-variation">Why the number can move</h2>
      <p><strong>Practice:</strong> becoming familiar with the instructions, response keys or stimulus can change performance. That does not automatically transfer to everyday perception. <strong>Ordinary variation:</strong> each short run samples a limited set of responses and randomized stimuli. One unusually easy or difficult run can be followed by a less extreme one.</p>
      <p><strong>Condition and setup:</strong> fatigue, distraction, interruptions, a different input device, display timing, viewing distance, lighting or audio equipment can contribute. Repeating the task cannot identify the cause by itself. Browser-timing and display-calibration studies help explain why these conditions matter. ${citation('bridges-timing', 'Browser timing')} ${citation('brascamp-spatial', 'Viewing geometry')}</p>
      <p>Choose your repeat plan before seeing the next result. Keep completed runs, including inconvenient ones, instead of repeating until a favourite number appears. A few matching runs may describe a pattern in that setting; they still do not provide a diagnosis or a validated personal improvement threshold.</p>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-intervals">
      <h2 id="repeatability-intervals">An interval is not all the uncertainty</h2>
      <p>Acutezza reports a model interval around its angular-detail estimate. It describes uncertainty under that model and its assumptions. It does not include every error from viewing distance, screen scale, display behaviour or the person’s changing condition.</p>
      <p>Do not read a narrow interval as proof of accurate physical calibration. Comparing whether two model intervals overlap is not a validated test of meaningful personal change. The journal does not combine them into uncertainty for a difference. ${citation('brascamp-spatial', 'Geometry limits')} ${citation('dewit-display-contrast', 'Display contrast')}</p>
      <p><strong>A bound is different from an exact estimate.</strong> A result at a tested floor or ceiling says that the task reached a limit. For a purely fictional illustration, “at least 10 units” and “at least 12 units” do not establish an exact increase of 2 units: neither observation fixes the value beyond its bound. Sense6 marks differences involving a bound so that the limit remains visible.</p>
    </section>
    <section class="research-resource__section repeatability-guide__checklist" aria-labelledby="repeatability-checklist">
      <h2 id="repeatability-checklist">A fair-repeat checklist</h2>
      <p>Use this checklist for a more interpretable repeat. You can print this page from your browser menu; nothing needs to be submitted.</p>
      <ol>
        <li><strong>Keep the question fixed.</strong> Use the same lab, scope and outcome. Check whether a method update changed the comparison group.</li>
        <li><strong>Match the relevant setup.</strong> Keep the same display and input mode for timing; the same screen settings for colour; the same eye, correction and viewing setup for visual detail; and the same headphones and connection for listening.</li>
        <li><strong>Prepare consistently.</strong> Follow the normal practice and setup steps. Use similar lighting and a quiet, interruption-free setting where practical. In Udito, keep sound quiet and comfortable; do not raise it to pursue a result.</li>
        <li><strong>Decide when to stop in advance.</strong> Avoid keeping only a best run. Treat repeats as separate observations rather than pooling incompatible tasks.</li>
        <li><strong>Read the cautions and bounds.</strong> Record a changed condition in your own notes. A matching journal field cannot verify every physical condition.</li>
        <li><strong>Describe the observation precisely.</strong> “My median was shorter in these runs” is supported more directly than “my perception improved.” Keep results private unless you choose to share them.</li>
      </ol>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-labs">
      <h2 id="repeatability-labs">Keep the labs separate</h2>
      <div class="repeatability-guide__labs">
        <section><h3><a data-sense6-route="tetracromia" href="/en/tetracromia/">Screen Colour Lab</a></h3><p>Keep its three short observations separate. The screen and gamut matter; an arrangement or discrimination result cannot establish tetrachromacy. <a data-sense6-route="tetrachromacy-guide" href="/en/tetrachromacy-guide/">Read the colour guide.</a></p></section>
        <section><h3><a data-sense6-route="color-blindness" href="/en/color-blindness/">Daltonia</a></h3><p>Its directions describe the rendered display stimulus. Screen settings, theme and geometry matter. It does not diagnose a colour-vision deficiency. <a data-sense6-route="color-blindness-guide" href="/en/color-blindness-guide/">Read the colour-vision guide.</a></p></section>
        <section><h3><a data-sense6-route="riflessi" href="/en/riflessi/">Riflessi</a></h3><p>Simple response, choice and sustained response are different tasks. Keep the scope, input mode and display consistent; a faster number is not a general attention score. <a data-sense6-route="reaction-time-guide" href="/en/reaction-time-guide/">Read the reaction-time guide.</a></p></section>
        <section><h3><a data-sense6-route="udito" href="/en/udito/">Udito</a></h3><p>Headphone presentation, audibility range and pitch remain separate observations. Equipment checks do not verify sound level or hearing health, and volume remains a comparison caution. <a data-sense6-route="hearing-range-guide" href="/en/hearing-range-guide/">Read the hearing-range guide.</a> ${citation('wycisk-headphones', 'Equipment-screening limits')}</p></section>
        <section><h3><a data-sense6-route="acutezza" href="/en/acutezza/">Acutezza</a></h3><p>Eye coverage, correction, distance, calibration and contrast condition matter. Angular detail and nominal low-contrast cost do not make a clinical acuity examination. <a data-sense6-route="visual-acuity-guide" href="/en/visual-acuity-guide/">Read the visual-acuity guide.</a></p></section>
        <section><h3><a data-sense6-route="illusioni" href="/en/illusioni/">Illusioni</a></h3><p>The drawing, how long it is shown and where you look all change an illusion. A repeat uses the same two drawings and a one-second view, but a new order of sizes. Read each percentage with its model range.</p></section>
      </div>
    </section>
    <section class="research-resource__section" aria-labelledby="repeatability-sources">
      <h2 id="repeatability-sources">Sources and their limits</h2>
      <p>These readings explain interpretation boundaries. None evaluates the exact Sense6 protocols or establishes how large your own change would need to be.</p>
      <ul class="research-resource__source-list">${SOURCE_IDS.map((id) => {
        const { source } = researchEntry(id);
        return `<li><a href="${esc(source.href)}" rel="noreferrer">${esc(source.label)}</a> · <a href="/en/research/#research-source-${id}">Contribution and limits</a></li>`;
      }).join('')}</ul>
      <p>The descriptions of journal behaviour follow Sense6’s <a href="https://github.com/Ponchia/sense6/blob/main/src/exams/contracts.js" rel="noreferrer">comparison policies</a>, <a href="https://github.com/Ponchia/sense6/blob/main/src/exams/protocols.js" rel="noreferrer">protocol definitions</a> and <a href="https://github.com/Ponchia/sense6/blob/main/src/lib/journal.js" rel="noreferrer">journal implementation</a>.</p>
    </section>
    <aside class="research-resource__boundary" aria-label="Interpretation boundary"><p>Sense6 is a recreational browser lab, not a clinical or diagnostic test. This guide helps you read observations; it cannot determine whether a change reflects a health condition. Answers, measurements and journal entries stay on your device.</p></aside>
    <nav class="research-resource__next" aria-label="Continue learning"><a class="ui-button" data-sense6-route="journal" href="/en/journal/">Open your local journal →</a><a data-sense6-route="research" href="/en/research/">Explore the research index</a><a data-sense6-route="learn" href="/en/learn/">All research guides</a></nav>
    <p class="research-resource__print-source">Results and repeatability · sense6.net/en/results-and-repeatability/ · 11 December 2026</p>
  </article>`;
}

/** @param {string} id @param {string} label */
function citation(id, label) {
  return `<a class="research-resource__citation" href="/en/research/#research-source-${id}">${esc(label)} →</a>`;
}

/** Preserve the generated article, including a focused or linked section.
 * @param {{app: HTMLElement}} context
 * @returns {() => void}
 */
export function mountResultsRepeatability({ app }) {
  if (!app.querySelector(':scope > [data-sense6-view="results-repeatability"]')) {
    app.innerHTML = resultsRepeatabilityMarkup();
  }
  return () => {};
}

/** @param {string} value */
function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
