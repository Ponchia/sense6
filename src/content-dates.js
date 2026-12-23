/**
 * Dates for substantive public-content changes. Sitemap and structured-data
 * output both consume this registry so their freshness signals cannot drift.
 *
 * These dates are claims about rendered content, so `npm run build` verifies
 * them: scripts/content-fingerprints.mjs hashes every dated route's title,
 * description, and `<main>` into src/content-fingerprints.json and fails the
 * build when a hash moves while its entry here stands still.
 */
export const CONTENT_DATES = Object.freeze({
  site: '2026-12-23',
  galleryEn: '2026-12-23',
  about: '2026-12-23',
  learn: '2026-10-11',
  // The link to all experiments changed on the translated guide indexes; no guide was reviewed again.
  learnIndexLocalized: '2026-12-23',
  // Shared guide navigation changed; existing research/translation reviews did not.
  learnNavigation: '2026-12-11',
  classroomLinksEn: '2026-12-12',
  tetrachromacyTitleEn: '2026-12-12',
  timingExplorer: '2026-11-21',
  learnIndexEn: '2026-12-23',
  researchIndex: '2026-12-23',
  resultsRepeatability: '2026-12-23',
  colourContextExplorer: '2026-12-19',
  displayColourGuide: '2026-12-19',
  education: '2026-11-21',
  exams: Object.freeze({
    tetracromia: '2026-12-23',
    'color-blindness': '2026-12-23',
    riflessi: '2026-12-23',
    udito: '2026-12-23',
    acutezza: '2026-12-23',
    illusioni: '2026-12-23',
  }),
});

/** @param {string} locale */
export function galleryContentDate(locale) {
  return locale === 'en' ? CONTENT_DATES.galleryEn : CONTENT_DATES.site;
}

/**
 * @param {keyof typeof CONTENT_DATES.exams} examId
 * @param {string} locale
 */
export function examContentDate(examId, locale) {
  const date = CONTENT_DATES.exams[examId];
  if (!date) throw new Error(`Missing public-content date for ${examId}`);
  if (examId === 'riflessi' && locale === 'en' && CONTENT_DATES.classroomLinksEn > date) {
    return CONTENT_DATES.classroomLinksEn;
  }
  return date;
}
