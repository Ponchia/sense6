import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import { colourContextExplorerMarkup } from '../src/colour-context-explorer.js';
import { CONTENT_DATES } from '../src/content-dates.js';
import { displayColourGuideMarkup } from '../src/display-colour-guide.js';
import { LOCALES } from '../src/locale-metadata.js';
import { researchIndexMarkup } from '../src/research-index.js';
import { resultsRepeatabilityMarkup } from '../src/results-repeatability.js';

const dist = new URL('../dist/', import.meta.url);

test('new learning resources retain complete static content, honest metadata and discovery', async () => {
  const learn = await readFile(new URL('en/learn/index.html', dist), 'utf8');
  const discovery = await readFile(new URL('llms.txt', dist), 'utf8');
  for (const [route, markup, schemaType, date] of [
    [
      'colour-context-explorer',
      colourContextExplorerMarkup(),
      'WebPage',
      CONTENT_DATES.colourContextExplorer,
    ],
    ['research', researchIndexMarkup(), 'CollectionPage', CONTENT_DATES.researchIndex],
    [
      'results-and-repeatability',
      resultsRepeatabilityMarkup(),
      'Article',
      CONTENT_DATES.resultsRepeatability,
    ],
    ['display-colour-guide', displayColourGuideMarkup(), 'Article', CONTENT_DATES.displayColourGuide],
  ]) {
    const html = await readFile(new URL(`en/${route}/index.html`, dist), 'utf8');
    assert.ok(html.includes(markup), `${route} must adopt the same complete markup`);
    assert.doesNotMatch(html, /rel="alternate" hreflang=/);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+)<\/script>/)?.[1] ?? '{}');
    const page = schema['@graph'][0];
    assert.equal(page['@type'], schemaType);
    assert.equal(page.url, `https://sense6.net/en/${route}/`);
    assert.equal(page.inLanguage, 'en');
    assert.equal(page.dateModified, date);
    assert.equal(page.image, `https://sense6.net/social/${route}.png`);
    assert.ok(html.includes(`<meta property="og:image" content="https://sense6.net/social/${route}.png">`));
    assert.ok(html.includes(`<meta name="twitter:image" content="https://sense6.net/social/${route}.png">`));
    assert.match(
      html,
      new RegExp(`<meta property="og:type" content="${schemaType === 'Article' ? 'article' : 'website'}">`),
    );
    assert.ok(learn.includes(`href="/en/${route}/"`), `Learn exposes ${route}`);
    assert.ok(discovery.includes(`https://sense6.net/en/${route}/`));
    for (const { code } of LOCALES.filter(({ code }) => code !== 'en')) {
      await assert.rejects(stat(new URL(`${code}/${route}/index.html`, dist)));
    }
  }
});
