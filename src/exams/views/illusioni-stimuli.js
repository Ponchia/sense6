/**
 * Drawings for the two size illusions. Every size is a proportion of the
 * drawing, so the ratio under test does not depend on the screen.
 */

/** @typedef {import('../../lib/illusion.js').IllusionId} IllusionId */
/** @typedef {import('../../lib/illusion.js').Side} Side */
/** @typedef {{ illusion: IllusionId, ratio: number, targetSide: Side, surroundings: boolean }} IllusionPicture */

const WIDTH = 600;
const HEIGHT = 300;
const CIRCLE = 64;
const BAR = 60;

/** @param {IllusionPicture} picture @returns {string} */
export function illusionPictureMarkup({ illusion, ratio, targetSide, surroundings }) {
  const content =
    illusion === 'rings' ? ringsMarkup(ratio, surroundings) : corridorMarkup(ratio, surroundings);
  // The target is drawn on the left; mirroring moves it without changing sizes.
  const mirror = targetSide === 'right' ? ` transform="translate(${WIDTH} 0) scale(-1 1)"` : '';
  return `<svg class="il-picture il-picture--${illusion}" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true" focusable="false"><g${mirror}>${content}</g></svg>`;
}

/** @param {number} ratio @param {boolean} surroundings */
function ringsMarkup(ratio, surroundings) {
  return ringsCircles(ratio, surroundings)
    .map(({ x, y, radius, surrounding }) => circle(x, y, radius, surrounding ? 'il-context' : 'il-shape'))
    .join('');
}

/** @param {number} ratio @param {boolean} surroundings */
function ringsCircles(ratio, surroundings) {
  const middle = HEIGHT / 2;
  return [
    ...(surroundings ? [...ring(150, 54, 11, 8), ...ring(450, 112, 35, 6)] : []),
    { x: 150, y: middle, radius: CIRCLE / 2, surrounding: false },
    { x: 450, y: middle, radius: (CIRCLE * ratio) / 2, surrounding: false },
  ];
}

/** @param {number} center @param {number} distance @param {number} radius @param {number} count */
function ring(center, distance, radius, count) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return {
      x: center + Math.cos(angle) * distance,
      y: HEIGHT / 2 + Math.sin(angle) * distance,
      radius,
      surrounding: true,
    };
  });
}

/** The rings drawing with two equal circles, for a shared picture.
 * @param {CanvasRenderingContext2D} context @param {{ width: number, height: number }} area */
export function drawEqualRings(context, area) {
  const scale = area.width / WIDTH;
  const top = (area.height - HEIGHT * scale) / 2;
  for (const { x, y, radius, surrounding } of ringsCircles(1, true)) {
    context.fillStyle = surrounding ? '#8f8f8f' : '#a80c2a';
    context.beginPath();
    context.arc(x * scale, top + y * scale, radius * scale, 0, Math.PI * 2);
    context.fill();
  }
}

/** @param {number} x @param {number} y @param {number} radius @param {string} className */
function circle(x, y, radius, className) {
  return `<circle class="${className}" cx="${round(x)}" cy="${round(y)}" r="${round(radius)}"/>`;
}

/** @param {number} ratio @param {boolean} surroundings */
function corridorMarkup(ratio, surroundings) {
  return `${surroundings ? wallMarkup() : ''}${bar(120, BAR)}${bar(480, BAR * ratio)}`;
}

/** @param {number} x @param {number} height */
function bar(x, height) {
  return `<rect class="il-shape" x="${x - 9}" y="${round((HEIGHT - height) / 2)}" width="18" height="${round(height)}"/>`;
}

/** A tiled wall that recedes to the left, with evenly spaced tiles in depth. */
function wallMarkup() {
  const near = 280;
  const far = 60;
  const courses = [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5]
    .map((level) => line(0, HEIGHT / 2 + far * level, WIDTH, HEIGHT / 2 + near * level))
    .join('');
  const seams = Array.from({ length: 8 }, (_, index) => near / (1 + index * 0.5))
    .map((height) => {
      const x = ((height - far) / (near - far)) * WIDTH;
      return line(x, (HEIGHT - height) / 2, x, (HEIGHT + height) / 2);
    })
    .join('');
  return `<g class="il-wall">${courses}${seams}</g>`;
}

/** @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 */
function line(x1, y1, x2, y2) {
  return `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}"/>`;
}

/** @param {number} value */
function round(value) {
  return Math.round(value * 100) / 100;
}
