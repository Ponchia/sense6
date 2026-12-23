/**
 * Stable IDs for shared interface and safety copy.
 *
 * Existing experiment prose remains source-keyed and migrates when touched.
 * Add reusable controls and boundaries here so wording changes do not silently
 * become catalog-key changes.
 */
export const MESSAGE_SOURCES = Object.freeze({
  'nav.allTests': 'All tests',
  'nav.about': 'About',
  'action.openTest': 'Open test',
  'action.seeMethod': 'See the method',
  'section.methodLimits': 'Method and limits',
  'section.researchTrail': 'Research trail',
  'gallery.eyebrow': 'Browser perception lab',
  'gallery.headingLead': 'Explore how you',
  'gallery.headingFocus': 'see, hear and react.',
  'gallery.introduction':
    'Try six free experiments in colour, hearing, visual detail, illusions and reaction time. Your device and setup shape every result.',
  'gallery.testIncludes': 'What this test includes',
  'boundary.recreational':
    'Experimental perception tests for curiosity and fun—not medical tests or diagnoses.',
  'safety.udito.referenceHeading': 'Set a quiet reference.',
  'safety.udito.volumeSetup':
    'Start with device volume low. Adjust it only until the reference is quiet and comfortable, then keep the volume unchanged for the whole run.',
  'safety.udito.keepVolume': 'Keep volume unchanged.',
  'safety.udito.referenceLabel': 'Quiet and comfortable',
  'safety.udito.volumeLimit':
    'The volume slider does not measure sound pressure. The browser cannot know dB SPL.',
});

/** @typedef {keyof typeof MESSAGE_SOURCES} MessageId */

/** @param {MessageId} id @returns {string} */
export function messageSource(id) {
  if (!Object.hasOwn(MESSAGE_SOURCES, id)) throw new RangeError(`Unknown message ID: ${id}`);
  return MESSAGE_SOURCES[id];
}
