import assert from 'node:assert/strict';
import test from 'node:test';
import { colourContextExplorerMarkup } from '../src/colour-context-explorer.js';

test('the static colour example keeps both encoded targets equal and explains its boundary', () => {
  const html = colourContextExplorerMarkup();
  const patches = [...html.matchAll(/<span\b[^>]*data-colour-patch="[ab]"[^>]*>/g)].map(([tag]) => tag);
  assert.equal(patches.length, 2);
  for (const patch of patches) assert.match(patch, /background-color:rgb\(128 128 128\)/);
  assert.match(html, /not measurements of light from your screen/);
  assert.match(html, /not a claim of 50% emitted light/);
  assert.match(
    html,
    /does not save settings, record answers, create a journal entry or send interaction measurements/,
  );
  assert.match(html, /has no pass mark, threshold or population comparison/);
});

test('the static resource has labelled disabled controls and useful content without JavaScript', () => {
  const html = colourContextExplorerMarkup();
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1);
  assert.equal((html.match(/<input\b/g) ?? []).length, 6);
  assert.equal((html.match(/<input\b[^>]* disabled>/g) ?? []).length, 6);
  assert.match(html, /<legend>Compare the patches<\/legend>/);
  assert.match(html, /aria-describedby="colour-figure-description"/);
  assert.match(html, /<noscript><p>JavaScript enables the controls/);
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => href);
  assert.ok(links.includes('https://persci.mit.edu/gaz/publications/gazzan.dir/gazzan.htm'));
  assert.doesNotMatch(html, /onclick=|javascript:|undefined|NaN/);
});
