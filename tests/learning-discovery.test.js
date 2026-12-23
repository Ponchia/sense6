import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTENT_DATES } from '../src/content-dates.js';
import { EXAMS } from '../src/exams/registry.js';
import { galleryMarkup } from '../src/gallery-markup.js';
import { messageSource } from '../src/i18n/message-ids.js';
import { learnMarkup, learnMetadata, learnPage } from '../src/learn.js';
import { learnCatalog, prepareLearnLocale } from '../src/learn-catalog.js';
import { LEARN_PUBLISHED_LOCALES } from '../src/learn-publication.js';
import { LEARN_ROUTES } from '../src/routes.js';

test('English-only resource navigation does not refresh translated guide dates', async () => {
  for (const locale of LEARN_PUBLISHED_LOCALES.filter((value) => value !== 'en')) {
    await prepareLearnLocale(locale);
    for (const route of LEARN_ROUTES) {
      const expected =
        route === 'learn' ? CONTENT_DATES.learnIndexLocalized : learnPage(route, locale).dateModified;
      assert.equal(learnMetadata(route, locale).dateModified, expected, `${locale}/${route}`);
      // The changed index link must not read as a new translation review.
      assert.ok(learnCatalog(locale).reviewedDate < CONTENT_DATES.learnIndexLocalized);
    }
  }
  for (const route of LEARN_ROUTES.filter((value) => value !== 'learn')) {
    assert.ok(learnMetadata(route).dateModified >= CONTENT_DATES.learnNavigation);
  }
});

test('the English hub dates its update separately from article reviews', async () => {
  const overview = learnMarkup('learn');
  assert.ok(
    overview.includes(`Hub updated <time datetime="${CONTENT_DATES.learnIndexEn}">`),
    'the hub needs a visible, machine-readable content update date',
  );
  assert.match(overview, /Each guide shows its own review date/);
  assert.match(overview, /interactive explanation/);
  assert.doesNotMatch(overview, /· Reviewed /);
  const article = learnPage('tetrachromacy-guide');
  assert.ok(
    learnMarkup('tetrachromacy-guide').includes(
      `Reviewed <time datetime="${article.dateModified}">${article.updated}</time>`,
    ),
    'navigation work must not claim a fresh scientific review',
  );
  await prepareLearnLocale('it');
  const italian = learnMarkup('learn', 'it');
  assert.ok(italian.includes(learnCatalog('it').content.overview.intro));
  assert.doesNotMatch(italian, /Hub updated|Each guide shows/);
});

test('the English homepage exposes new learning resources and keeps existing teaching links', async () => {
  await prepareLearnLocale('it');
  const gallery = (locale) =>
    galleryMarkup({
      exams: EXAMS,
      locale,
      localeHref: (route) => `/${locale}/${route ? `${route}/` : ''}`,
      m: messageSource,
      t: (source) => source,
      learnInfo: locale === 'en' ? null : learnCatalog(locale),
    });
  const english = gallery('en');
  for (const route of [
    'colour-context-explorer',
    'display-colour-guide',
    'research',
    'results-and-repeatability',
  ]) {
    assert.ok(english.includes(`href="/en/${route}/"`), `homepage exposes ${route}`);
    assert.ok(learnMarkup('learn').includes(`href="/en/${route}/"`), `hub exposes ${route}`);
  }
  assert.ok(english.includes('href="/en/browser-timing-explorer/"'));
  assert.ok(english.includes('href="/education/browser-reaction-time/"'));
  for (const route of ['tetrachromacy-guide', 'reaction-time-guide', 'color-blindness-guide']) {
    assert.ok(english.includes(`href="/en/${route}/"`));
  }
  const italian = gallery('it');
  assert.ok(italian.includes('href="/it/learn/"'));
  assert.doesNotMatch(
    italian,
    /colour-context-explorer|display-colour-guide|results-and-repeatability|\/en\/research\//,
  );
});
