import { RESEARCH_ENTRIES, RESEARCH_ROLE_LABELS, RESEARCH_SECTIONS } from './research-reading.js';
import { CREATOR_PROFILE_URL } from './site-identity.js';

export const RESEARCH_INDEX_ROUTE = 'research';
export const RESEARCH_INDEX_METADATA = Object.freeze({
  title: 'Perception research: methods, findings and limits | Sense6',
  description:
    'An annotated reading index for colour, hearing, visual detail, reaction time and repeatability. See what each source contributes and what it cannot establish.',
  socialImage: '/social/research.png',
  socialImageAlt:
    'Sense6 research index: colour, hearing, timing and visual detail, with contribution and limit labels.',
  datePublished: '2026-12-11',
  dateModified: '2026-12-11',
  references: RESEARCH_ENTRIES.map(({ source }) => ({
    title: source.label,
    href: source.href,
    role: source.role,
  })),
});

/** The complete index is available with or without JavaScript. */
export function researchIndexMarkup() {
  return `<article class="research-resource research-index ui-container ui-container--wide" data-sense6-view="research-index" data-sense6-route="${RESEARCH_INDEX_ROUTE}" lang="en">
    <nav class="research-resource__breadcrumb" aria-label="Breadcrumb"><a data-sense6-route="" href="/en/">All experiments</a><span aria-hidden="true">/</span><a data-sense6-route="learn" href="/en/learn/">Learn</a><span aria-hidden="true">/</span><span aria-current="page">Research reading index</span></nav>
    <header class="research-resource__hero">
      <p class="ui-eyebrow">Research reading index</p>
      <h1>What the research can tell us</h1>
      <p class="research-resource__lede">Follow the evidence behind a method, explore a related experiment, and see where a finding stops. Every reading below includes its contribution and its limits.</p>
      <p class="research-resource__byline">By <a href="${CREATOR_PROFILE_URL}" rel="me noreferrer">Zeno</a> · Published <time datetime="2026-12-11">11 December 2026</time> · Available in English</p>
      <p class="research-resource__answer">A paper can explain a method or a limitation without testing this website. <strong>None of the sources here validates the assembled Sense6 protocols.</strong> The five labs remain separate, recreational observations on your current device.</p>
      <nav class="research-resource__contents" aria-label="Research topics">${RESEARCH_SECTIONS.map((section) => `<a href="#research-${section.id}">${esc(section.title)}</a>`).join('')}</nav>
    </header>
    <section class="research-resource__section" aria-labelledby="research-roles">
      <h2 id="research-roles">How to read a source’s role</h2>
      <dl class="research-resource__definitions">
        <div><dt>Method source</dt><dd>A procedure, calculation or implementation idea. Check the note to see whether it is used by a current lab or is further reading.</dd></div>
        <div><dt>Interpretation boundary</dt><dd>Evidence about what a setup, task or result cannot establish.</dd></div>
        <div><dt>Related research or instrument</dt><dd>A comparison or background reading. Its validity and performance do not automatically transfer to Sense6.</dd></div>
      </dl>
      <p>Entries marked <strong>Current lab source</strong> reuse the source and role in Sense6’s <a href="https://github.com/Ponchia/sense6/blob/main/src/exams/sources.js" rel="noreferrer">experiment evidence record</a>. <strong>Further reading</strong> adds context; it does not mean that Sense6 implements the authors’ tasks. Each lab’s method page and the existing guides contain additional sources.</p>
    </section>
    ${RESEARCH_SECTIONS.map(sectionMarkup).join('')}
    <aside class="research-resource__boundary" aria-label="Research interpretation">
      <p>These are short editorial annotations, not a systematic review, an endorsement by the authors, or a clinical assessment. Publication dates identify the papers; the page date identifies this reading index. Where only the primary abstract was used, the entry says so.</p>
    </aside>
    <nav class="research-resource__next" aria-label="Continue learning"><a data-sense6-route="results-and-repeatability" class="ui-button" href="/en/results-and-repeatability/">My result changed. What does it mean? →</a><a data-sense6-route="learn" href="/en/learn/">All research guides</a><a href="/en/">Explore the five labs</a></nav>
    <p class="research-resource__print-source">Sense6 research reading index · sense6.net/en/research/ · 11 December 2026</p>
  </article>`;
}

/** @param {(typeof RESEARCH_SECTIONS)[number]} section */
function sectionMarkup(section) {
  return `<section class="research-resource__section" aria-labelledby="research-${section.id}">
    <h2 id="research-${section.id}">${esc(section.title)}</h2>
    <p>${esc(section.introduction)}</p>
    <nav class="research-resource__related" aria-label="${esc(section.title)}: Sense6 resources">${section.links.map((link) => `<a href="${esc(link.href)}">${esc(link.label)} →</a>`).join('')}</nav>
    <div class="research-index__entries">${RESEARCH_ENTRIES.filter((entry) => entry.group === section.id)
      .map(entryMarkup)
      .join('')}</div>
  </section>`;
}

/** @param {(typeof RESEARCH_ENTRIES)[number]} entry */
function entryMarkup(entry) {
  const source = entry.source;
  return `<article class="research-index__entry" id="research-source-${esc(source.id)}" tabindex="-1" aria-labelledby="research-title-${esc(source.id)}">
    <p class="research-index__role">${entry.ledger ? 'Current lab source' : 'Further reading'} · ${esc(RESEARCH_ROLE_LABELS[source.role])}</p>
    <h3 id="research-title-${esc(source.id)}"><a href="${esc(source.href)}" rel="noreferrer">${esc(source.label)}</a></h3>
    <p><strong>Contribution.</strong> ${esc(entry.contribution)}</p>
    <p><strong>Limit.</strong> ${esc(entry.limit)}</p>
    <p class="research-index__context">${esc(entry.context)}</p>
  </article>`;
}

/** Adopt generated HTML without removing anchors, focus or the reading position.
 * @param {{app: HTMLElement}} context
 * @returns {() => void}
 */
export function mountResearchIndex({ app }) {
  if (!app.querySelector(':scope > [data-sense6-view="research-index"]')) {
    app.innerHTML = researchIndexMarkup();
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
