/** @param {{ search?: string } | undefined} location */
function hasInspectionFlag(location) {
  return new URLSearchParams(location?.search ?? '').getAll('metrics').includes('off');
}

/**
 * Explicit inspection mode, not bot detection. Capture the initial choice before
 * the router can replace the URL. No cookies, storage or visitor identifiers.
 * A new document without the flag has the normal measurement policy again.
 * @param {{ search?: string } | undefined} [initialLocation]
 */
export function createMeasurementPolicy(initialLocation = globalThis.location) {
  const excludedAtLoad = hasInspectionFlag(initialLocation);
  /** @param {{ search?: string } | undefined} [location] */
  return (location = globalThis.location) => !excludedAtLoad && !hasInspectionFlag(location);
}

export const inspectionMeasurementsAllowed = createMeasurementPolicy();

/** @type {(() => boolean) | undefined} */
let audiencePermission;

/** @param {(() => boolean) | undefined} readPermission */
export function bindAudiencePermission(readPermission) {
  audiencePermission = readPermission;
}

/**
 * Both audience and anonymous product counters honour the visitor's objection.
 * @param {{ navigator: { doNotTrack?: string | null, globalPrivacyControl?: boolean }, doNotTrack?: string | null, localStorage: Pick<Storage, 'getItem'> } | undefined} [environment]
 */
export function statisticsPreferenceAllows(environment = globalThis.window) {
  // No browser measurement is emitted by the static-generation/test environment.
  if (!environment) return true;
  const nav = environment.navigator;
  if (nav.doNotTrack === '1' || environment.doNotTrack === '1' || nav.globalPrivacyControl === true) {
    return false;
  }
  try {
    return environment.localStorage.getItem('audience:sense6:disabled') !== '1';
  } catch {
    return false;
  }
}

/** @param {{ search?: string } | undefined} [location] */
export function measurementsAllowed(location = globalThis.location) {
  try {
    return (
      inspectionMeasurementsAllowed(location) &&
      statisticsPreferenceAllows() &&
      (audiencePermission?.() ?? true)
    );
  } catch {
    return false;
  }
}
