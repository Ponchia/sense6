import { researchEntry } from './research-reading.js';
import { CREATOR_PROFILE_URL } from './site-identity.js';

export const DISPLAY_COLOUR_GUIDE_ROUTE = 'display-colour-guide';

const evans = researchEntry('evans-home-displays').source;
const SOURCES = Object.freeze([
  {
    id: 'css-colour',
    title: 'W3C CSS Color Module Level 4',
    href: 'https://www.w3.org/TR/css-color-4/#sRGB-space',
    role: 'method',
    note: 'Draft engineering specification for colour values and conversion; it does not measure a visitor’s display.',
  },
  {
    id: 'reported-gamut',
    title: 'W3C Media Queries Level 4: the color-gamut feature',
    href: 'https://www.w3.org/TR/mediaqueries-4/#color-gamut',
    role: 'boundary',
    note: 'Defines an approximate browser and output-device capability, not a physical calibration result.',
  },
  {
    id: 'calibration',
    title: 'International Color Consortium: Display calibration',
    href: 'https://www.color.org/displaycalibration/',
    role: 'method',
    note: 'Explains calibration, profiles, measurement instruments and the influence of viewing conditions.',
  },
  {
    id: 'automatic-settings',
    title: 'Apple Support: Display brightness and colour temperature',
    href: 'https://support.apple.com/en-us/109351',
    role: 'boundary',
    note: 'A device-maker example of automatic brightness and colour adjustments; other devices have their own settings.',
  },
  {
    id: 'home-displays',
    title: evans.label,
    href: evans.href,
    role: evans.role,
    note: 'Primary abstract of a study of the CVS instrument on commercial displays; its performance is not Sense6’s performance.',
  },
  {
    id: 'context',
    title: 'Adelson (2000): Lightness Perception and Lightness Illusions',
    href: 'https://persci.mit.edu/gaz/publications/gazzan.dir/gazzan.htm',
    role: 'boundary',
    note: 'Primary author explanation of lightness and context; no article figures are reproduced here.',
  },
]);

export const DISPLAY_COLOUR_GUIDE_METADATA = Object.freeze({
  title: 'Why do colours look different on different screens? | Sense6',
  description:
    'Understand RGB values, display gamut, colour settings and viewing conditions, then use a practical checklist for repeating a Sense6 colour experiment.',
  socialImage: '/social/display-colour-guide.png',
  socialImageAlt:
    'Encoded RGB values beside a screen, with a reminder that display capability is not calibration.',
  datePublished: '2026-12-11',
  dateModified: '2026-12-11',
  references: SOURCES.map(({ title, href, role }) => ({ title, href, role })),
});

/** An English reading resource with useful content before JavaScript runs. */
export function displayColourGuideMarkup() {
  return `<article class="research-resource display-colour-guide ui-container ui-container--wide" data-sense6-view="display-colour-guide" data-sense6-route="${DISPLAY_COLOUR_GUIDE_ROUTE}" lang="en">
    <nav class="research-resource__breadcrumb" aria-label="Breadcrumb"><a data-sense6-route="" href="/en/">All experiments</a><span aria-hidden="true">/</span><a data-sense6-route="learn" href="/en/learn/">Learn</a><span aria-hidden="true">/</span><span aria-current="page">Display colour</span></nav>
    <header class="research-resource__hero">
      <p class="ui-eyebrow">Screens and viewing conditions</p>
      <h1>Why do colours look different on different screens?</h1>
      <p class="research-resource__lede">The same image can look different on a phone and a monitor. Understanding the path from colour values to appearance helps you interpret a browser experiment.</p>
      <p class="research-resource__byline">By <a href="${CREATOR_PROFILE_URL}" rel="me noreferrer">Zeno</a> · Published <time datetime="2026-12-11">11 December 2026</time> · Available in English</p>
      <p class="research-resource__answer"><strong>A colour value describes what a page asks the browser to display.</strong> The screen, its settings and colour management, and your viewing conditions affect the appearance. Even on one screen, changing the surroundings can change how a patch looks. A browser’s gamut report describes a capability; it does not measure the light reaching your eyes.</p>
      <nav class="research-resource__contents" aria-label="On this page"><a href="#display-colour-values">From values to appearance</a><a href="#display-colour-gamut">Gamut and calibration</a><a href="#display-colour-settings">What changes between visits</a><a href="#display-colour-context">Try the context example</a><a href="#display-colour-checklist">Before a repeat</a><a href="#display-colour-questions">Related questions</a><a href="#display-colour-sources">Sources</a></nav>
    </header>
    <section class="research-resource__section" aria-labelledby="display-colour-values">
      <h2 id="display-colour-values">From values to appearance</h2>
      <p>In CSS, <code>rgb(128 128 128)</code> and <code>#808080</code> name the same encoded sRGB colour. A colour space gives the numbers their meaning: the same triplet in another space can describe a different colour. Those coordinates are a software description, rather than a measurement made on your screen. ${citation('css-colour', 'CSS colour reference')}</p>
      <div class="research-resource__table-wrap">
        <table class="research-resource__table">
          <caption>Four parts of a screen-colour observation</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">What it contributes</th></tr></thead>
          <tbody>
            <tr><th scope="row">Encoded colour</th><td>The value and its colour space specify the intended colour.</td></tr>
            <tr><th scope="row">Browser and colour management</th><td>Conversions relate the content’s colour description to the output device.</td></tr>
            <tr><th scope="row">Display and settings</th><td>The physical screen produces light under its current settings.</td></tr>
            <tr><th scope="row">Viewing conditions and context</th><td>Room light, viewing position and neighbouring content contribute to the appearance.</td></tr>
          </tbody>
        </table>
      </div>
      <p>Putting two devices side by side can reveal a difference, but that comparison alone does not identify its cause. The image, colour handling, screen settings and viewing conditions all need consideration. ${citation('calibration', 'Calibration and viewing conditions')}</p>
    </section>
    <section class="research-resource__section" aria-labelledby="display-colour-gamut">
      <h2 id="display-colour-gamut">Gamut and calibration answer different questions</h2>
      <p>A display’s gamut describes the range of colours it can reproduce. Display P3 includes colours outside sRGB. Having a wider range does not, by itself, establish that a screen accurately reproduces a particular colour under its current settings. ${citation('css-colour', 'Colour spaces')}</p>
      <p>Sense6’s “sRGB reported” or “P3 reported” status comes from a browser capability report. The <code>color-gamut</code> media query describes an <strong>approximate</strong> range supported by the browser and output device. It is not a measurement of brightness, white point or the light from individual screen locations. ${citation('reported-gamut', 'What the browser report means')}</p>
      <p>Calibration puts a display into a chosen state. A profile describes its colour behaviour so colour-management software can relate it to other devices. The International Color Consortium’s calibration procedure uses a measurement instrument. Selecting a display mode or opening a test image does not perform that measurement. ${citation('calibration', 'Calibration and profiles')}</p>
    </section>
    <section class="research-resource__section" aria-labelledby="display-colour-settings">
      <h2 id="display-colour-settings">What changes between visits</h2>
      <p>Brightness, display modes, colour profiles and filters are part of the setup. A night-light setting or an automatic adjustment can change that setup between runs. ${citation('automatic-settings', 'An example of automatic adjustments')} Reflections, room lighting and viewing position can also affect what you see. Keep relevant conditions similar when you want to examine a repeat; there is no universal brightness percentage that makes every screen equivalent. ${citation('calibration', 'Display settings and environment')}</p>
      <p>Consumer-screen differences can matter in a colour task. Evans and colleagues studied the Color Vision Screener (CVS) on commercial displays in sRGB mode. Some observers with established colour deficiency passed that instrument on the uncalibrated displays. This finding concerns the studied instrument and conditions; it does not give a sensitivity or accuracy estimate for Daltonia. ${citation('home-displays', 'Primary study abstract')}</p>
      <p>The <a data-sense6-route="color-blindness-guide" href="/en/color-blindness-guide/">colour-vision guide</a> explains Daltonia’s display-relative observations. The <a data-sense6-route="tetrachromacy-guide" href="/en/tetrachromacy-guide/">tetrachromacy guide</a> addresses the separate question of what an ordinary RGB screen can establish about an extra colour dimension.</p>
    </section>
    <section class="research-resource__section" aria-labelledby="display-colour-context">
      <h2 id="display-colour-context">Try changing the surroundings</h2>
      <p>In the <a data-sense6-route="colour-context-explorer" href="/en/colour-context-explorer/">Colour Context Explorer</a>, two grey patches keep identical encoded values while you change their surrounds. Remove the surrounds, bring the patches together, and reveal the values to inspect the construction. A grey patch can appear lighter against a dark surround and darker against a light one. ${citation('context', 'Lightness and context')}</p>
      <p>This changes context within one demonstration. It neither measures the display’s light output nor calibrates the screen. You may notice a strong difference, a subtle difference or little difference in your setup. There is no score or answer to submit.</p>
      <nav class="research-resource__related" aria-label="Explore colour context"><a class="ui-button" data-sense6-route="colour-context-explorer" href="/en/colour-context-explorer/">Try the colour comparison →</a></nav>
    </section>
    <section class="research-resource__section repeatability-guide__checklist" aria-labelledby="display-colour-checklist">
      <h2 id="display-colour-checklist">Before repeating a colour lab</h2>
      <p>This checklist helps you describe the conditions of a repeat. You can print it from the browser menu; it is not a calibration procedure.</p>
      <ol>
        <li><strong>Use the same physical display.</strong> Keep a similar viewing position. If you move a browser window to another monitor, treat that as a changed condition.</li>
        <li><strong>Keep relevant settings steady.</strong> Check brightness, display mode, theme and any automatic adjustments. Record a change instead of assuming that matching numbers mean matching light.</li>
        <li><strong>Keep necessary accessibility aids.</strong> You do not need to turn off a filter or aid you rely on. Keep its state consistent and recognise that it forms part of the conditions.</li>
        <li><strong>Check the environment.</strong> Aim for similar room lighting and avoid a new reflection on the screen. A different viewing angle can also complicate a comparison.</li>
        <li><strong>Repeat the same question.</strong> Choose the same lab and scope, follow its preparation, and read its cautions. Keep the observations separate if the setup changes.</li>
      </ol>
      <p>The journal can compare recorded setup fields, but it cannot verify every physical condition. The <a data-sense6-route="results-and-repeatability" href="/en/results-and-repeatability/">results and repeatability guide</a> explains what a numerical change can mean.</p>
    </section>
    <section class="research-resource__section" aria-labelledby="display-colour-questions">
      <h2 id="display-colour-questions">Related questions</h2>
      <dl class="research-resource__definitions">
        <div><dt>Does P3 mean my screen is more accurate?</dt><dd>A P3 report concerns a supported colour range. Accuracy requires a comparison with an intended output under defined conditions. A wider range alone does not supply that evidence.</dd></div>
        <div><dt>Can this page calibrate my monitor?</dt><dd>No. This guide explains the setup, and the explorer keeps certain encoded values equal. Neither uses an instrument to measure your display’s output. A browser capability report cannot replace that measurement.</dd></div>
        <div><dt>Did my vision change if I get a different result on another screen?</dt><dd>You changed part of the measurement setup. The difference does not isolate a change in you. Describe it as a result on that device and use the same setup when investigating repeat observations.</dd></div>
      </dl>
    </section>
    <section class="research-resource__section" aria-labelledby="display-colour-sources">
      <h2 id="display-colour-sources">Sources and their roles</h2>
      <ul class="research-resource__source-list">${SOURCES.map(
        ({ id, title, href, note }) =>
          `<li id="display-colour-source-${id}"><a href="${esc(href)}" rel="noreferrer">${esc(title)}</a> — ${esc(note)}</li>`,
      ).join('')}</ul>
    </section>
    <nav class="research-resource__next" aria-label="Continue exploring colour"><a class="ui-button" data-sense6-route="tetracromia" href="/en/tetracromia/">Open the Screen Colour Lab →</a><a data-sense6-route="color-blindness" href="/en/color-blindness/">Explore Daltonia</a><a data-sense6-route="research" href="/en/research/">Annotated research index</a><a data-sense6-route="learn" href="/en/learn/">All learning resources</a></nav>
    <p class="research-resource__print-source">Display colour guide · sense6.net/en/display-colour-guide/ · 11 December 2026</p>
  </article>`;
}

/** Preserve the generated article, including a focused or linked section.
 * @param {{app: HTMLElement}} context
 * @returns {() => void}
 */
export function mountDisplayColourGuide({ app }) {
  if (!app.querySelector(':scope > [data-sense6-view="display-colour-guide"]')) {
    app.innerHTML = displayColourGuideMarkup();
  }
  return () => {};
}

/** @param {string} id @param {string} label */
function citation(id, label) {
  return `<a class="research-resource__citation" href="#display-colour-source-${id}">${esc(label)} →</a>`;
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
