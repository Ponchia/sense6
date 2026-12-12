import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  learnSourceHash,
  validateLearnCatalog,
  validateLearnPublication,
} from '../scripts/learn-validation.mjs';
import { learnMarkup } from '../src/learn.js';
import { learnCatalog, prepareLearnLocale } from '../src/learn-catalog.js';
import english from '../src/learn-content.json' with { type: 'json' };
import englishUI from '../src/learn-locales/en-ui.json' with { type: 'json' };
import { isLearnPublished, LEARN_PUBLISHED_LOCALES, learnAlternates } from '../src/learn-publication.js';
import { LOCALES } from '../src/locale-metadata.js';
import { LEARN_ROUTES } from '../src/routes.js';

test('review sheets pair published routes with their sources and leave every decision open', () => {
  const sheet = (locale) =>
    spawnSync(process.execPath, ['scripts/check-learn-locales.mjs', '--review-sheet', locale], {
      encoding: 'utf8',
    });
  const { status, stdout, stderr } = sheet('it');
  assert.equal(status, 0, stderr);
  assert.ok(stdout.includes(learnSourceHash()));
  for (const route of LEARN_ROUTES) {
    assert.ok(stdout.includes(`https://sense6.net/it/${route}/`));
    assert.ok(stdout.includes(`https://sense6.net/en/${route}/`));
  }
  assert.doesNotMatch(stdout, /\[x\]/i);
  const unknown = sheet('unpublished');
  assert.notEqual(unknown.status, 0);
  assert.equal(unknown.stdout, '');
});

// Synthetic French software fixture, never an authored/reviewed translation.
// It lives only in an isolated temporary source tree during this test.
function frenchFixture() {
  let counter = 0;
  const translate = (value, path = '') => {
    if (typeof value === 'string') {
      if (
        /(?:\.id|\.href|\.route|\.sourceIds\.\d+|\.dateModified|\.publishedDate|\.sources\.\d+\.title)$/.test(
          path,
        )
      )
        return value;
      counter += 1;
      return `Question ${counter} : cette expérience décrit une observation sur cet appareil. Elle ne permet aucune conclusion médicale. Les études citées expliquent la méthode sans valider ce protocole dans le navigateur. La confidentialité reste essentielle.`;
    }
    if (Array.isArray(value)) return value.map((item, index) => translate(item, `${path}.${index}`));
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, translate(item, `${path}.${key}`)]),
    );
  };
  const content = translate(english);
  const ui = Object.fromEntries(
    Object.keys(englishUI).map((key) => [key, `Explication française ${++counter}`]),
  );
  ui.Learn = 'Comprendre';
  return {
    locale: 'fr',
    content,
    ui,
    sourceHash: learnSourceHash(),
    reviewedDate: '2026-10-11',
    review: {
      reviewer: 'Software fixture',
      complete: true,
      boundariesPreserved: true,
      referencesPreserved: true,
      protocolsUnchanged: true,
    },
  };
}

test('published Learn locales are complete; other supported locales do not expose unfinished guides', async () => {
  assert.deepEqual(await validateLearnPublication(), LEARN_PUBLISHED_LOCALES);
  assert.deepEqual(LEARN_PUBLISHED_LOCALES, [
    'en',
    'it',
    'es',
    'de',
    'fr',
    'pt',
    'pt-br',
    'ar',
    'ja',
    'ko',
    'hi',
    'zh-hans',
  ]);
  assert.equal(LOCALES.length, 12);
  for (const code of LEARN_PUBLISHED_LOCALES) {
    await prepareLearnLocale(code);
    const catalog = learnCatalog(code);
    assert.ok(catalog.content.articles['reaction-time-guide'].sections.length >= 4);
    assert.match(learnMarkup('learn', code), new RegExp(`data-learn-locale="${code}"`));
  }
  for (const { code } of LOCALES.filter(({ code }) => !isLearnPublished(code))) {
    await assert.rejects(prepareLearnLocale(code), /Unpublished/);
    assert.throws(() => learnCatalog(code), /unavailable/);
    assert.throws(() => learnMarkup('learn', code), /unavailable/);
  }
  const alternatives = learnAlternates('learn');
  assert.equal(alternatives.length, LEARN_PUBLISHED_LOCALES.length);
  for (const code of LEARN_PUBLISHED_LOCALES) {
    assert.ok(alternatives.some(({ href }) => href === `https://sense6.net/${code}/learn/`));
  }
});

test('full catalog gate rejects missing text, source drift, placeholders and review claims', () => {
  assert.doesNotThrow(() => validateLearnCatalog(frenchFixture(), 'fr'));
  const failures = [
    [
      (c) => {
        delete c.ui.Breadcrumb;
      },
      /fields/,
    ],
    [
      (c) => {
        delete c.content.articles['hearing-range-guide'];
      },
      /fields/,
    ],
    [
      (c) => {
        c.content.articles.phantom = c.content.articles['hearing-range-guide'];
      },
      /fields/,
    ],
    [
      (c) => {
        c.ui.Breadcrumb = '';
      },
      /Missing text/,
    ],
    [
      (c) => {
        c.content.overview.title = english.overview.title;
      },
      /Untranslated/,
    ],
    [
      (c) => {
        c.content.overview.title = `Traduction : ${english.overview.title}`;
      },
      /Untranslated/,
    ],
    [
      (c) => {
        c.ui.Breadcrumb = 'TODO';
      },
      /Placeholder/,
    ],
    [
      (c) => {
        c.ui.Breadcrumb = 'Professionally translated';
      },
      /review claim/,
    ],
    [
      (c) => {
        c.review.boundariesPreserved = false;
      },
      /attested/,
    ],
    [
      (c) => {
        c.sourceHash = 'old';
      },
      /Stale/,
    ],
    [
      (c) => {
        c.reviewedDate = '2099-01-01';
      },
      /future/,
    ],
    [
      (c) => {
        c.locale = 'pt-br';
      },
      /mismatch/,
    ],
    [
      (c) => {
        c.content.articles['reaction-time-guide'].sections[0].paragraphs[0] = 'Bref.';
      },
      /Thin/,
    ],
    [
      (c) => {
        c.content.articles['reaction-time-guide'].sources[0].href = 'https://example.org';
      },
      /identity/,
    ],
    [
      (c) => {
        c.content.articles['reaction-time-guide'].sections[0].sourceIds[0] = 'invented';
      },
      /identity/,
    ],
  ];
  for (const [mutate, pattern] of failures) {
    const catalog = frenchFixture();
    mutate(catalog);
    assert.throws(() => validateLearnCatalog(catalog, 'fr'), pattern);
  }
});

test('real Spanish prose is not a TODO marker', () => {
  const catalog = frenchFixture();
  catalog.content.articles['color-blindness-guide'].sections[1].paragraphs[2] =
    'El método de laboratorio utiliza controles para interpretar lo que aparece en pantalla. Todo depende de la iluminación y del dispositivo: la medición no permite un diagnóstico.';
  assert.doesNotThrow(() => validateLearnCatalog(catalog, 'fr'));
  catalog.ui.Breadcrumb = 'TODO';
  assert.throws(() => validateLearnCatalog(catalog, 'fr'), /Placeholder/);
});

test('unlisted source catalogs fail closed before emitting public paths', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sense6-unlisted-'));
  try {
    await writeFile(join(directory, 'fr.json'), JSON.stringify(frenchFixture()));
    await assert.rejects(validateLearnPublication(new URL(`file://${directory}/`)), /unlisted/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('isolated activation exercises generation, loader, references and reciprocal SEO without public fixtures', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sense6-learn-fixture-'));
  try {
    await mkdir(join(root, 'src'));
    await mkdir(join(root, 'scripts'));
    await writeFile(join(root, 'package.json'), '{"type":"module"}');
    const modules = [
      'learn.js',
      'learning-resource-links.js',
      'learn-catalog.js',
      'learn-publication.js',
      'learn-seo.js',
      'learn-timing-illustration.js',
      'learn-content.json',
      'content-dates.js',
      'education-resource.js',
      'routes.js',
      'locale-metadata.js',
      'site-identity.js',
      'learn-locales',
    ];
    await Promise.all(
      modules.map((name) =>
        cp(new URL(`../src/${name}`, import.meta.url), join(root, 'src', name), { recursive: true }),
      ),
    );
    await Promise.all(
      ['learn-pages.mjs', 'learn-structured-data.mjs', 'learn-validation.mjs'].map((name) =>
        cp(new URL(`../scripts/${name}`, import.meta.url), join(root, 'scripts', name)),
      ),
    );
    // The fixture tests an independent two-language universe; it must not
    // inherit the real production catalogs as unlisted draft files.
    for (const locale of LEARN_PUBLISHED_LOCALES.filter((code) => code !== 'en')) {
      await rm(join(root, 'src/learn-locales', `${locale}.json`));
    }
    await writeFile(join(root, 'src/learn-locales/fr.json'), JSON.stringify(frenchFixture()));
    await writeFile(
      join(root, 'src/learn-locales/published.json'),
      JSON.stringify({ en: { label: 'Learn' }, fr: { label: 'Comprendre', publishedAt: '2026-10-11' } }),
    );
    const run = `
      import {writeLearnPages, learnDiscoveryLinks} from './scripts/learn-pages.mjs';
      import {learnMarkup} from './src/learn.js';
      const pages = [], paths = [];
      await writeLearnPages({ writePage: async (file, page) => pages.push({file,...page}), canonicalPaths: paths, routeStyles: new Map([['learn','learn.css']]) });
      export const result = {pages, paths, links:learnDiscoveryLinks('https://sense6.net'), equal:pages.every(p=>p.main===learnMarkup(p.route,p.locale))};
    `;
    await writeFile(join(root, 'run.mjs'), run);
    const { result } = await import(new URL(`file://${root}/run.mjs`));
    assert.equal(result.pages.length, 12);
    assert.equal(result.paths.length, 12);
    assert.equal(result.equal, true);
    assert.match(result.links, /\/fr\/hearing-range-guide\//);
    assert.doesNotMatch(result.links, /\/ar\//);
    for (const page of result.pages) {
      assert.equal((page.alternates.match(/hreflang=/g) ?? []).length, 2);
      assert.doesNotMatch(page.alternates, /hreflang="ar"|x-default/);
      const record = page.structuredData['@graph'][0];
      assert.equal(record.inLanguage, page.locale);
      assert.equal(record.url, `https://sense6.net${page.path}`);
      assert.equal(record.dateModified, page.lastModified);
      if (page.locale !== 'fr') continue;
      assert.match(page.main, /data-learn-locale="fr"/);
      assert.doesNotMatch(page.main, /href="\/en\/|>Breadcrumb<|>On this page<|>By </);
      assert.equal(page.languageTag, 'fr');
      assert.equal(page.direction, 'ltr');
      for (const source of english.articles[page.route]?.sources ?? []) {
        if (source.href.startsWith('https://')) assert.ok(page.main.includes(source.href));
      }
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
