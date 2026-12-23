import { stableViewportHeight } from '../lib/display-geometry.js';
import { forcedColorsActive } from '../lib/lifecycle.js';

export function currentTheme() {
  return (
    document.documentElement.dataset.theme ??
    (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );
}

export function currentOrientation() {
  const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
  const viewportHeight = stableViewportHeight();
  const aspect = viewportWidth > viewportHeight ? 'landscape' : 'portrait';
  const angle = screen.orientation?.angle;
  return Number.isFinite(angle) ? `${aspect}-${angle}` : aspect;
}

/** The display conditions a colour target is measured under. @param {number} stimulusCssPixels */
export function captureMeasurementEnvironment(stimulusCssPixels) {
  const viewport = window.visualViewport;
  return {
    theme: currentTheme(),
    forcedColors: forcedColorsActive(),
    dpr: window.devicePixelRatio || 1,
    orientation: currentOrientation(),
    viewportWidth: Math.round((viewport?.width ?? window.innerWidth) * 100) / 100,
    viewportHeight: Math.round(stableViewportHeight() * 100) / 100,
    stimulusCssPixels,
  };
}
