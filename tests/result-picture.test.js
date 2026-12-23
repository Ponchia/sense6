import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canSharePicture,
  pictureActionLabel,
  renderResultPicture,
  shareOrSavePicture,
  wrapText,
} from '../src/lib/result-picture.js';

const blob = new Blob(['picture'], { type: 'image/png' });
const picture = { blob, name: 'sense6-test.png', title: 'Test' };
const perCharacter = (line) => [...line].length;

/** The parts of a page that a download and a drawing touch. */
function installPage(t, canvas = {}) {
  const calls = [];
  const link = { click: () => calls.push(`click:${link.download}`), remove: () => calls.push('remove') };
  globalThis.document = {
    createElement: (name) => (name === 'canvas' ? canvas : link),
    body: { append: () => calls.push('append') },
  };
  t.after(() => delete globalThis.document);
  return calls;
}

function drawingCanvas({ context = true, empty = false } = {}) {
  const written = [];
  const canvas = {
    written,
    getContext: () =>
      context
        ? {
            fillRect() {},
            save() {},
            translate() {},
            restore() {},
            measureText: (line) => ({ width: perCharacter(line) * 40 }),
            fillText(line, x) {
              written.push([line, x, this.direction]);
            },
          }
        : null,
    toBlob: (done) => done(empty ? null : blob),
  };
  return canvas;
}

test('text wraps between words, or between characters without spaces', () => {
  assert.deepEqual(wrapText('one two three', 7, perCharacter), ['one two', 'three']);
  assert.deepEqual(wrapText('色の違いが見えますか', 4, perCharacter), ['色の違い', 'が見えま', 'すか']);
  assert.deepEqual(wrapText('a longword', 4, perCharacter), ['a', 'longword']);
  assert.deepEqual(wrapText('', 4, perCharacter), []);
});

test('the button says what this browser will do', () => {
  const same = (source) => source;
  assert.equal(pictureActionLabel(same, undefined), 'Save as a picture');
  assert.equal(pictureActionLabel(same, { share: async () => {} }), 'Save as a picture');
  assert.equal(
    pictureActionLabel(same, { share: async () => {}, canShare: () => true }),
    'Share as a picture',
  );
  assert.equal(canSharePicture({ share: async () => {}, canShare: () => false }), false);
});

test('a picture goes to the share sheet as a file', async () => {
  let shared;
  const outcome = await shareOrSavePicture({
    ...picture,
    browserNavigator: { canShare: () => true, share: async (data) => (shared = data) },
  });
  assert.equal(outcome, 'shared');
  assert.equal(shared.files[0].name, 'sense6-test.png');
  assert.equal(shared.files[0].type, 'image/png');
});

test('cancelling saves nothing; a refused share or a desktop browser saves a file', async (t) => {
  const calls = installPage(t);
  const failing = (name) => ({
    canShare: () => true,
    share: async () => {
      throw Object.assign(new Error('no'), { name });
    },
  });
  assert.equal(
    await shareOrSavePicture({ ...picture, browserNavigator: failing('AbortError') }),
    'cancelled',
  );
  assert.deepEqual(calls, []);
  assert.equal(
    await shareOrSavePicture({ ...picture, browserNavigator: failing('NotAllowedError') }),
    'saved',
  );
  assert.equal(await shareOrSavePicture({ ...picture, browserNavigator: {} }), 'saved');
  assert.deepEqual(calls.slice(0, 3), ['append', 'click:sense6-test.png', 'remove']);
});

test('the picture carries the question and the address, aligned for the language', async (t) => {
  const canvas = drawingCanvas();
  installPage(t, canvas);
  let area;
  const options = {
    draw: (_context, drawn) => (area = drawn),
    question: 'Can you see it?',
    route: 'illusioni',
    locale: 'ar',
  };
  assert.equal(await renderResultPicture({ ...options, direction: 'rtl' }), blob);
  assert.deepEqual(area, { width: 920, height: 600 });
  assert.deepEqual(canvas.written, [
    ['Can you see it?', 1000, 'rtl'],
    ['sense6.net/ar/illusioni', 1000, 'rtl'],
  ]);
  canvas.written.length = 0;
  await renderResultPicture(options);
  assert.equal(canvas.written[0][1], 80);
});

test('a browser that cannot draw fails instead of sharing an empty picture', async (t) => {
  const options = { draw() {}, question: 'Q', route: 'illusioni', locale: 'en' };
  installPage(t, drawingCanvas({ context: false }));
  await assert.rejects(renderResultPicture(options), /unavailable/);
  installPage(t, drawingCanvas({ empty: true }));
  await assert.rejects(renderResultPicture(options), /empty/);
});
