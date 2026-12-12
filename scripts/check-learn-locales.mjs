import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { learnCatalog, prepareLearnLocale } from '../src/learn-catalog.js';
import { LEARN_ROUTES, routePath, SITE_ORIGIN } from '../src/routes.js';
import { learnSourceHash, validateLearnCatalog, validateLearnPublication } from './learn-validation.mjs';

const [file, locale] = process.argv.slice(2);
if (file === '--source-hash') {
  console.log(learnSourceHash());
} else if (file === '--review-sheet') {
  const published = await validateLearnPublication();
  if (!published.includes(locale)) throw new Error(`Choose a published locale from ${published.join(', ')}`);
  await prepareLearnLocale(locale);
  const { content, ui } = learnCatalog(locale);
  const revision = createHash('sha256').update(JSON.stringify({ content, ui })).digest('hex');
  const lines = [
    `# Learn editorial review · ${locale}`,
    '',
    `English source · \`${learnSourceHash()}\``,
    `Edition to review · \`${revision}\``,
    '',
    'Reviewer and date (with consent) ____________________',
    'Check each page on mobile and desktop. Record the route, wording and correction for each finding.',
    '',
  ];
  for (const route of LEARN_ROUTES) {
    const page = SITE_ORIGIN + routePath(locale, route);
    const source = SITE_ORIGIN + routePath('en', route);
    lines.push(`- [ ] [${route}](${page})${locale === 'en' ? '' : ` · [English source](${source})`}`);
  }
  lines.push(
    '',
    '- [ ] Check units, negations, uncertainty and device limits against the source.',
    '- [ ] Verify citations, privacy wording and the distinction between an observation and a diagnosis.',
    '- [ ] Check reading order, labels, links to experiments and switching languages.',
    '',
    'Findings, corrections and retest outcome ____________________',
  );
  console.log(lines.join('\n'));
} else if (file) {
  if (!locale) throw new Error('Usage: npm run learn:check -- /absolute/draft.json locale');
  validateLearnCatalog(JSON.parse(await readFile(file, 'utf8')), locale);
  console.log(`Complete Learn draft: ${locale} (not published)`);
} else {
  console.log(`Learn publication validated: ${(await validateLearnPublication()).join(', ')}`);
}
