/** @typedef {{ width: number, height: number, dpr: number, scale: number, orientation: string }} DisplayGeometry */

/**
 * Viewport height that stays constant while a phone browser shows or hides its
 * address bar. `innerHeight` and `visualViewport.height` follow that bar, so
 * comparing them ended runs whose stimuli had not changed size. `100svh` is
 * defined as the height with the bar visible; it still changes with a real
 * window resize, rotation or browser zoom.
 *
 * @returns {number}
 */
export function stableViewportHeight() {
  if (!globalThis.document?.body || !globalThis.CSS?.supports?.('height', '100svh'))
    return window.innerHeight;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;inset-block-start:0;block-size:100svh;inline-size:0;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height > 0 ? height : window.innerHeight;
}

/** Capture the browser geometry fields that invalidate physical display calibration. @returns {DisplayGeometry} */
export function captureDisplayGeometry() {
  return {
    width: window.innerWidth,
    height: stableViewportHeight(),
    dpr: window.devicePixelRatio,
    scale: window.visualViewport?.scale ?? 1,
    orientation: screen.orientation?.type ?? `${window.orientation ?? 0}`,
  };
}

/** Compare two display checkpoints using the established browser-noise tolerances. @param {DisplayGeometry | null | undefined} left @param {DisplayGeometry} right @returns {boolean} */
export function displayGeometryMatches(left, right) {
  return Boolean(
    left &&
      Math.abs(left.width - right.width) <= 2 &&
      Math.abs(left.height - right.height) <= 20 &&
      Math.abs(left.dpr - right.dpr) < 0.01 &&
      Math.abs(left.scale - right.scale) < 0.01 &&
      left.orientation === right.orientation,
  );
}
