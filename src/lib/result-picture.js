/**
 * A square picture of a result, drawn in this browser and never uploaded.
 *
 * It carries a question instead of a score, so the person who receives it has
 * something to look at and try.
 */

/** @typedef {CanvasRenderingContext2D} Context */
/** @typedef {{ share?: (data: ShareData) => Promise<void>, canShare?: (data: ShareData) => boolean }} PictureNavigator */

const SIZE = 1080;
const MARGIN = 80;
const DRAWING_HEIGHT = 600;
const ORIGIN = 'https://sense6.net';

/** @param {PictureNavigator | undefined} [browserNavigator] */
export function canSharePicture(browserNavigator = globalThis.navigator) {
  if (typeof browserNavigator?.share !== 'function' || typeof browserNavigator.canShare !== 'function')
    return false;
  return browserNavigator.canShare({ files: [new File([], 'sense6.png', { type: 'image/png' })] });
}

/**
 * @param {(source: string) => string} translate
 * @param {PictureNavigator | undefined} [browserNavigator]
 */
export function pictureActionLabel(translate, browserNavigator = globalThis.navigator) {
  return translate(canSharePicture(browserNavigator) ? 'Share as a picture' : 'Save as a picture');
}

/**
 * Break text into lines that fit. Languages written without spaces break
 * between characters.
 * @param {string} text
 * @param {number} width
 * @param {(line: string) => number} measure
 */
export function wrapText(text, width, measure) {
  const spaced = text.includes(' ');
  const pieces = spaced ? text.split(' ') : [...text];
  const joint = spaced ? ' ' : '';
  /** @type {string[]} */
  const lines = [];
  let line = '';
  for (const piece of pieces) {
    const longer = line ? `${line}${joint}${piece}` : piece;
    if (line && measure(longer) > width) {
      lines.push(line);
      line = piece;
    } else line = longer;
  }
  return line ? [...lines, line] : lines;
}

/**
 * @param {{ draw: (context: Context, area: { width: number, height: number }) => void, question: string, route: string, locale: string, direction?: 'ltr' | 'rtl' }} options
 * @returns {Promise<Blob>}
 */
export async function renderResultPicture({ draw, question, route, locale, direction = 'ltr' }) {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, SIZE, SIZE);

  context.save();
  context.translate(MARGIN, MARGIN);
  draw(context, { width: SIZE - 2 * MARGIN, height: DRAWING_HEIGHT });
  context.restore();

  context.direction = direction;
  context.textAlign = 'start';
  context.textBaseline = 'alphabetic';
  const edge = direction === 'rtl' ? SIZE - MARGIN : MARGIN;
  context.fillStyle = '#111111';
  context.font = '700 60px system-ui, sans-serif';
  const lines = wrapText(question, SIZE - 2 * MARGIN, (line) => context.measureText(line).width);
  lines.slice(0, 3).forEach((line, index) => {
    context.fillText(line, edge, 780 + index * 72);
  });
  context.fillStyle = '#a80c2a';
  context.font = '600 36px system-ui, sans-serif';
  context.fillText(`${ORIGIN.slice('https://'.length)}/${locale}/${route}`, edge, SIZE - 60);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture is empty'))), 'image/png');
  });
}

/**
 * Offer the picture through the share sheet, or save it as a file.
 * @param {{ blob: Blob, name: string, title: string, browserNavigator?: PictureNavigator }} options
 * @returns {Promise<'shared' | 'saved' | 'cancelled'>}
 */
export async function shareOrSavePicture({ blob, name, title, browserNavigator = globalThis.navigator }) {
  if (canSharePicture(browserNavigator)) {
    try {
      await browserNavigator.share?.({ title, files: [new File([blob], name, { type: 'image/png' })] });
      return 'shared';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      // Some browsers announce file sharing and then refuse it: save instead.
    }
  }
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 0);
  return 'saved';
}
