import { CREATOR_PROFILE_URL } from './site-identity.js';

export const COLOUR_CONTEXT_EXPLORER_ROUTE = 'colour-context-explorer';
export const COLOUR_CONTEXT_EXPLORER_METADATA = Object.freeze({
  title: 'Colour context explorer — same grey, different surrounds | Sense6',
  description:
    'Explore how surroundings can change the appearance of two identically encoded grey patches. Adjust the surrounds, remove them, and bring the patches together.',
  socialImage: '/social/colour-context-explorer.png',
  socialImageAlt: 'Two patches encoded as RGB 128, 128, 128 on different grey surrounds.',
  datePublished: '2026-12-11',
  dateModified: '2026-12-19',
});

const TARGET = 'rgb(128 128 128)';
const COMMON_SURROUND = 224;
const DEFAULT_SURROUNDS = Object.freeze({ a: 48, b: 208 });
const VIEW_DESCRIPTIONS = Object.freeze({
  surrounds: 'The two fixed grey patches are separated, each within its chosen surround.',
  removed: 'The two fixed grey patches are separated on one common grey surround.',
  together: 'The same two fixed grey patches now touch on one common grey surround.',
});

/** Complete educational content and a fixed example before JavaScript runs. */
export function colourContextExplorerMarkup() {
  return `<article class="colour-context ui-container ui-container--wide" data-sense6-view="colour-context-explorer" data-sense6-route="${COLOUR_CONTEXT_EXPLORER_ROUTE}" lang="en">
    <nav class="colour-context__breadcrumb" aria-label="Breadcrumb"><a data-sense6-route="" href="/en/">All experiments</a><span aria-hidden="true">/</span><a data-sense6-route="learn" href="/en/learn/">Learn</a><span aria-hidden="true">/</span><span aria-current="page">Colour context explorer</span></nav>
    <header class="colour-context__hero">
      <p class="ui-eyebrow">Interactive explanation · no score</p>
      <h1>Colour context explorer</h1>
      <p class="colour-context__lede">Two equal grey patches can look different against different surrounds. Change the context, then compare them side by side.</p>
      <a class="ui-button" href="#colour-comparison">Try the comparison ↓</a>
      <p class="colour-context__answer">Both inner squares always use the same encoded colour. What you notice is an observation about this demonstration, not a measure of your colour vision.</p>
      <p class="colour-context__byline">By <a href="${CREATOR_PROFILE_URL}" rel="me noreferrer">Zeno</a> · Published <time datetime="2026-12-11">11 December 2026</time> · Available in English</p>
    </header>
    <section class="colour-context__comparison" id="colour-comparison" aria-labelledby="colour-comparison-title">
      <h2 id="colour-comparison-title">Keep the patches. Change the context.</h2>
      <p>Look at the two inner squares. Do they appear the same? Try changing one surround, then remove the surrounds or bring the squares together. There is no answer to submit.</p>
      <figure class="colour-context__figure">
        <div class="colour-context__labels" aria-hidden="true"><span>Patch A</span><span>Patch B</span></div>
        <div class="colour-context__stage" data-colour-stage data-colour-view="surrounds" role="img" aria-label="Two identically encoded grey patches" aria-describedby="colour-figure-description">
          ${surroundMarkup('a')}${surroundMarkup('b')}
        </div>
        <figcaption id="colour-figure-description" data-colour-description>${VIEW_DESCRIPTIONS.surrounds} The patch colours do not change.</figcaption>
      </figure>
      <fieldset class="colour-context__views" aria-describedby="colour-view-hint">
        <legend>Compare the patches</legend>
        ${viewControl('surrounds', 'Show surrounds', true)}${viewControl('removed', 'Remove surrounds')}${viewControl('together', 'Bring patches together')}
      </fieldset>
      <p id="colour-view-hint" class="colour-context__hint" data-colour-view-hint>The sliders change only the surrounds. Both inner patches stay fixed.</p>
      <div class="colour-context__sliders">${surroundControl('a')}${surroundControl('b')}</div>
      <div class="colour-context__actions">
        <label class="colour-context__reveal"><input type="checkbox" data-colour-reveal aria-controls="colour-values" disabled> Reveal encoded values</label>
        <button class="ui-button ui-button--ghost" type="button" data-colour-reset disabled>Reset example</button>
      </div>
      <div class="colour-context__values" id="colour-values" data-colour-values hidden>
        <h3>What the page sends to the browser</h3>
        <p>Patch A and patch B both use <code>rgb(128 128 128)</code>, also written <code>#808080</code>. They are opaque and share the same colour rule.</p>
        <p data-colour-surround-values>Visible surround A: rgb(48 48 48). Visible surround B: rgb(208 208 208).</p>
        <p>These are encoded sRGB values, not measurements of light from your screen. A channel value of 128 is not a claim of 50% emitted light.</p>
      </div>
      <p class="colour-context__status" role="status" aria-live="polite" data-colour-status></p>
      <noscript><p>JavaScript enables the controls. In this fixed example, both inner squares use RGB (128, 128, 128); surround A uses (48, 48, 48) and surround B uses (208, 208, 208). The explanation and sources remain available below.</p></noscript>
      <p class="colour-context__hint">The explorer does not save settings, record answers, create a journal entry or send interaction measurements. Returning to the page starts the example again.</p>
    </section>
    <section class="colour-context__explanation" aria-labelledby="colour-explanation-title">
      <h2 id="colour-explanation-title">Why equal values can look different</h2>
      <div class="colour-context__reading">
        <section><h3>Appearance depends on context</h3><p>A grey patch can appear lighter against a dark surround and darker against a light one. This is a simple simultaneous-lightness contrast demonstration. Our perception of a surface depends on information around it as well as the patch itself.</p><p><a href="https://cs.uwaterloo.ca/~mannr/cs484-w13/gazzan.pdf" rel="noreferrer">Edward Adelson’s chapter on lightness perception (2000)</a> discusses this two-surround example and more complex effects. This page uses its own simple construction; it does not reproduce a research test.</p></section>
        <section><h3>Encoded colour is not measured light</h3><p>The page can keep the two CSS colour values identical. It cannot verify the light emitted by the corresponding parts of your display. Display processing, brightness settings, viewing angle and room light can affect what reaches your eyes.</p><p>The <a href="https://www.w3.org/TR/css-color-4/#sRGB-space" rel="noreferrer">W3C CSS Color specification</a> defines these sRGB values. Establishing physical luminance would require a suitable measurement instrument. Removing the surrounds does not calibrate your screen.</p><p>The <a data-sense6-route="display-colour-guide" href="/en/display-colour-guide/">display-colour guide</a> explains why colours can differ between screens and which conditions to keep steady for a repeat.</p></section>
        <section><h3>What if the difference seems small?</h3><p>You may see a strong difference, a subtle difference or little difference in this setup. You can compare the views without having to reach a particular perceptual result. The page has no pass mark, threshold or population comparison.</p><p>It cannot establish tetrachromacy, diagnose colour-vision differences or show that your vision improved. The <a data-sense6-route="tetrachromacy-guide" href="/en/tetrachromacy-guide/">screen-colour guide</a> explains why browser observations have these limits.</p></section>
      </div>
    </section>
    <section class="colour-context__activity" aria-labelledby="colour-activity-title">
      <h2 id="colour-activity-title">Try a short explanation of your own</h2>
      <ol><li><strong>Predict.</strong> Describe what you expect when only surround A changes.</li><li><strong>Compare.</strong> Change that surround, remove the surrounds, then bring the patches together. Reveal the encoded values.</li><li><strong>Explain.</strong> Which values changed? Which stayed fixed? What would you need to measure before making a claim about light from the screen?</li></ol>
      <p>You can discuss the construction without comparing people or sharing a personal result. This activity has not been evaluated as a teaching intervention.</p>
    </section>
    <section class="colour-context__sources" aria-labelledby="colour-sources-title">
      <h2 id="colour-sources-title">Sources and further reading</h2>
      <ul><li><a href="https://cs.uwaterloo.ca/~mannr/cs484-w13/gazzan.pdf" rel="noreferrer">Adelson (2000), Lightness Perception and Lightness Illusions</a> — primary author explanation of simultaneous contrast and the role of context.</li><li><a href="https://www.illusionsindex.org/i/adelson-s-checker-shadow-illusion" rel="noreferrer">Adelson’s Checker Shadow Illusion (The Illusions Index)</a> — a related, more complex demonstration. It is not the image used here.</li><li><a href="https://www.w3.org/TR/css-color-4/#sRGB-space" rel="noreferrer">W3C, CSS Color Module Level 4</a> — the technical definition of the encoded colour space, not evidence that a display is calibrated.</li></ul>
      <p>These sources explain the phenomenon and the software representation. They do not validate this page as a test of sensory ability.</p>
      <div class="colour-context__actions"><a class="ui-button" data-sense6-route="tetracromia" href="/en/tetracromia/">Explore the Screen Colour Lab →</a><a data-sense6-route="learn" href="/en/learn/">More research guides →</a></div>
      <p class="colour-context__hint">The lab opens its normal preparation screen. Sense6 is a recreational browser lab, not a clinical or diagnostic service.</p>
    </section>
  </article>`;
}

function surroundMarkup(id) {
  const value = DEFAULT_SURROUNDS[id];
  return `<div class="colour-context__surround" data-colour-surround="${id}" style="background-color:rgb(${value} ${value} ${value})"><span class="colour-context__patch" data-colour-patch="${id}" style="background-color:${TARGET}"></span></div>`;
}

function viewControl(value, label, checked = false) {
  return `<label><input type="radio" name="colour-context-view" value="${value}" data-colour-view-control${checked ? ' checked' : ''} disabled><span>${label}</span></label>`;
}

function surroundControl(id) {
  const value = DEFAULT_SURROUNDS[id];
  return `<div class="colour-context__control"><div><label for="colour-surround-${id}">Surround ${id.toUpperCase()} grey value</label><output for="colour-surround-${id}" aria-live="off" data-colour-value="${id}">${value} / 255</output></div><input id="colour-surround-${id}" type="range" min="0" max="255" step="1" value="${value}" aria-valuetext="${value} out of 255, encoded grey value" aria-describedby="colour-range-hint-${id}" data-colour-control="${id}" disabled><p id="colour-range-hint-${id}" class="colour-context__hint">An encoded value from black (0) to white (255), not a measured brightness.</p></div>`;
}

/** @param {{app: HTMLElement}} context @returns {() => void} */
export function mountColourContextExplorer({ app }) {
  if (!app.querySelector(':scope > [data-sense6-view="colour-context-explorer"]')) {
    app.innerHTML = colourContextExplorerMarkup();
  }
  const root = app.querySelector('[data-sense6-view="colour-context-explorer"]');
  if (!(root instanceof HTMLElement)) return () => {};
  const owner = new AbortController();
  const { signal } = owner;
  let surrounds = { ...DEFAULT_SURROUNDS };
  let view = 'surrounds';
  let revealed = false;
  const say = (message) => setText(root, '[data-colour-status]', message);
  const update = () => updateComparison(root, surrounds, view, revealed);

  for (const control of root.querySelectorAll('input')) {
    control.disabled = false;
    if (control.dataset.colourControl) {
      const id = control.dataset.colourControl;
      control.addEventListener(
        'input',
        () => {
          surrounds[id] = Number(control.value);
          update();
          say('');
        },
        { signal },
      );
    } else if (control.hasAttribute('data-colour-view-control')) {
      control.addEventListener(
        'change',
        () => {
          if (!control.checked || !Object.hasOwn(VIEW_DESCRIPTIONS, control.value)) return;
          view = control.value;
          update();
          say(VIEW_DESCRIPTIONS[view]);
        },
        { signal },
      );
    } else if (control.hasAttribute('data-colour-reveal')) {
      control.addEventListener(
        'change',
        () => {
          revealed = control.checked;
          update();
          say(
            revealed
              ? 'Encoded values shown below. Both patches use RGB 128, 128, 128.'
              : 'Encoded values hidden. The patches are unchanged.',
          );
        },
        { signal },
      );
    }
  }
  const reset = root.querySelector('[data-colour-reset]');
  if (reset instanceof HTMLButtonElement) {
    reset.disabled = false;
    reset.addEventListener(
      'click',
      () => {
        surrounds = { ...DEFAULT_SURROUNDS };
        view = 'surrounds';
        revealed = false;
        update();
        say('Starting example restored. Both patch colours are unchanged.');
      },
      { signal },
    );
  }
  update();
  return () => owner.abort();
}

function updateComparison(root, surrounds, view, revealed) {
  const showingSurrounds = view === 'surrounds';
  const stage = root.querySelector('[data-colour-stage]');
  if (stage instanceof HTMLElement) stage.dataset.colourView = view;
  for (const id of ['a', 'b']) {
    const value = surrounds[id];
    const visibleValue = showingSurrounds ? value : COMMON_SURROUND;
    const surround = root.querySelector(`[data-colour-surround="${id}"]`);
    if (surround instanceof HTMLElement)
      surround.style.backgroundColor = `rgb(${visibleValue} ${visibleValue} ${visibleValue})`;
    const control = root.querySelector(`[data-colour-control="${id}"]`);
    if (control instanceof HTMLInputElement) {
      control.value = String(value);
      control.disabled = !showingSurrounds;
      control.setAttribute('aria-valuetext', `${value} out of 255, encoded grey value`);
    }
    setText(root, `[data-colour-value="${id}"]`, `${value} / 255`);
  }
  for (const control of root.querySelectorAll('[data-colour-view-control]')) {
    if (control instanceof HTMLInputElement) control.checked = control.value === view;
  }
  const reveal = root.querySelector('[data-colour-reveal]');
  if (reveal instanceof HTMLInputElement) reveal.checked = revealed;
  const values = root.querySelector('[data-colour-values]');
  if (values instanceof HTMLElement) values.hidden = !revealed;
  setText(root, '[data-colour-description]', `${VIEW_DESCRIPTIONS[view]} The patch colours do not change.`);
  setText(
    root,
    '[data-colour-view-hint]',
    showingSurrounds
      ? 'The sliders change only the surrounds. Both inner patches stay fixed.'
      : 'Both surrounds now use the same grey. Your slider settings are kept for “Show surrounds”.',
  );
  setText(
    root,
    '[data-colour-surround-values]',
    showingSurrounds
      ? `Visible surround A: rgb(${surrounds.a} ${surrounds.a} ${surrounds.a}). Visible surround B: rgb(${surrounds.b} ${surrounds.b} ${surrounds.b}).`
      : `Both visible surrounds: rgb(${COMMON_SURROUND} ${COMMON_SURROUND} ${COMMON_SURROUND}). The chosen surround settings are retained for “Show surrounds”.`,
  );
}

function setText(root, selector, value) {
  const node = root.querySelector(selector);
  if (node && node.textContent !== value) node.textContent = value;
}
