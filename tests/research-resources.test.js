import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_SOURCES } from '../src/exams/sources.js';
import {
  mountResearchIndex,
  RESEARCH_INDEX_METADATA,
  RESEARCH_INDEX_ROUTE,
  researchIndexMarkup,
} from '../src/research-index.js';
import { RESEARCH_ENTRIES, RESEARCH_SECTIONS, researchEntry } from '../src/research-reading.js';
import {
  mountResultsRepeatability,
  RESULTS_REPEATABILITY_METADATA,
  RESULTS_REPEATABILITY_ROUTE,
  resultsRepeatabilityMarkup,
} from '../src/results-repeatability.js';

test('the reading index preserves canonical evidence roles and separates further reading', () => {
  const ids = RESEARCH_ENTRIES.map(({ source }) => source.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(RESEARCH_ENTRIES.filter((entry) => !entry.ledger).length, 13);
  const groups = new Set(RESEARCH_SECTIONS.map(({ id }) => id));
  for (const entry of RESEARCH_ENTRIES) {
    assert.ok(groups.has(entry.group), entry.source.id);
    assert.equal(new URL(entry.source.href).protocol, 'https:');
    assert.notEqual(entry.source.role, 'validation');
    assert.ok(entry.contribution && entry.limit && entry.context);
    if (entry.ledger) {
      const current = EXAM_SOURCES[entry.ledger.examId].find((source) => source.id === entry.ledger.sourceId);
      assert.equal(entry.source, current, entry.source.id);
    }
  }
  assert.throws(() => researchEntry('not-a-source'), RangeError);
});

test('each source and topic has a reachable static anchor without filters or scripts', () => {
  const markup = researchIndexMarkup();
  const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const section of RESEARCH_SECTIONS) {
    assert.ok(markup.includes(`href="#research-${section.id}"`));
    assert.ok(ids.includes(`research-${section.id}`));
    assert.ok(RESEARCH_ENTRIES.some((entry) => entry.group === section.id));
  }
  for (const { source } of RESEARCH_ENTRIES) assert.ok(ids.includes(`research-source-${source.id}`));
  assert.doesNotMatch(markup, /<script| hidden|<input|<select/);
  assert.equal(RESEARCH_INDEX_METADATA.references.length, RESEARCH_ENTRIES.length);
});

test('repeatability sources resolve to the annotated readings and every lab remains separate', () => {
  const markup = resultsRepeatabilityMarkup();
  const citedIds = [...markup.matchAll(/href="\/en\/research\/#research-source-([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.ok(citedIds.length > 0);
  for (const id of citedIds) assert.ok(researchEntry(id));
  assert.equal(RESULTS_REPEATABILITY_METADATA.references.length, new Set(citedIds).size);
  for (const id of Object.keys(EXAM_SOURCES)) assert.ok(markup.includes(`href="/en/${id}/"`));
  assert.ok(markup.includes('These examples are invented teaching cases.'));
  assert.ok(markup.includes('Udito comparisons always carry a caution'));
  assert.ok(markup.includes('at least 10 units'));
  assert.ok(markup.includes('at least 12 units'));
  assert.doesNotMatch(markup, /<script|<input|<select/);
});

test('the two route mounts adopt existing static HTML without replacing it', () => {
  for (const [view, route, mount, markup] of [
    ['research-index', RESEARCH_INDEX_ROUTE, mountResearchIndex, researchIndexMarkup],
    [
      'results-repeatability',
      RESULTS_REPEATABILITY_ROUTE,
      mountResultsRepeatability,
      resultsRepeatabilityMarkup,
    ],
  ]) {
    let written = '';
    const existing = {
      querySelector: (selector) => (selector === `:scope > [data-sense6-view="${view}"]` ? {} : null),
      set innerHTML(value) {
        written = value;
      },
    };
    const cleanup = mount({ app: existing });
    assert.equal(written, '');
    assert.equal(typeof cleanup, 'function');
    cleanup();
    const empty = {
      querySelector: () => null,
      set innerHTML(value) {
        written = value;
      },
    };
    mount({ app: empty });
    assert.equal(written, markup());
    assert.ok(written.includes(`data-sense6-route="${route}"`));
  }
});
