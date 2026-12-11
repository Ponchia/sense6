import { EXAM_SOURCES, SOURCE_ROLE_LABELS } from './exams/sources.js';

/**
 * An editorial reading index, separate from the experiment evidence ledger.
 * Current-lab entries reuse the exact ledger object. Further reading does not
 * add a method, comparator claim, or validation claim to a frozen protocol.
 */
export const RESEARCH_ROLE_LABELS = Object.freeze({
  ...SOURCE_ROLE_LABELS,
  comparator: 'Related research or instrument',
});

export const RESEARCH_SECTIONS = Object.freeze([
  {
    id: 'results',
    title: 'Results, repeatability and timing',
    introduction: 'Start here when a number changes or when a task appears to distinguish people.',
    links: [
      { href: '/en/results-and-repeatability/', label: 'Result-change guide' },
      { href: '/en/reaction-time-guide/', label: 'Reaction-time guide' },
      { href: '/en/riflessi/', label: 'Riflessi lab' },
    ],
  },
  {
    id: 'colour',
    title: 'Colour on an ordinary display',
    introduction:
      'Colour coordinates, a display stimulus and a conclusion about a person are different things.',
    links: [
      { href: '/en/colour-context-explorer/', label: 'Colour Context Explorer' },
      { href: '/en/tetrachromacy-guide/', label: 'Tetrachromacy guide' },
      { href: '/en/color-blindness-guide/', label: 'Colour-vision guide' },
      { href: '/en/tetracromia/', label: 'Screen Colour Lab' },
      { href: '/en/color-blindness/', label: 'Daltonia lab' },
    ],
  },
  {
    id: 'vision',
    title: 'Contrast, viewing geometry and crowding',
    introduction: 'Small targets depend on the display, distance, fixation and what surrounds them.',
    links: [
      { href: '/en/visual-acuity-guide/', label: 'Visual-acuity guide' },
      { href: '/en/acutezza/', label: 'Acutezza lab' },
    ],
  },
  {
    id: 'hearing',
    title: 'Listening through consumer equipment',
    introduction:
      'Auditory methods can work online under stated conditions. Those conditions are part of the evidence.',
    links: [
      { href: '/en/hearing-range-guide/', label: 'Hearing-range guide' },
      { href: '/en/udito/', label: 'Udito lab' },
    ],
  },
  {
    id: 'methods',
    title: 'Adaptive methods and visual attention',
    introduction:
      'These readings explain how researchers choose stimuli and study search. They do not add new tests to Sense6.',
    links: [
      { href: '/en/learn/', label: 'All current guides' },
      { href: '/en/', label: 'The five current labs' },
    ],
  },
]);

export const RESEARCH_ENTRIES = Object.freeze([
  reading({
    group: 'results',
    source: {
      id: 'hedge-reliability',
      role: 'boundary',
      label: 'Hedge, Powell and Sumner (2018; online 2017): The reliability paradox',
      href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990556/',
    },
    contribution:
      'Across seven classic cognitive tasks, robust experimental effects did not guarantee reliable differences between individuals. It helps explain why an interesting group effect is insufficient evidence for ranking people.',
    limit:
      'The study did not evaluate Riflessi or establish a threshold for meaningful change in one Sense6 user.',
    context: 'Interpretation background for the result-change guide.',
  }),
  reading({
    group: 'results',
    source: ledgerSource('riflessi', 'bridges-timing'),
    ledger: { examId: 'riflessi', sourceId: 'bridges-timing' },
    contribution:
      'Compares timing performance across experiment software and browser setups. It supports treating stimulus presentation and response timing as properties of a complete setup.',
    limit:
      'Its measurements are not a latency calibration for your device or a correction that can be subtracted from a Riflessi result.',
    context: 'Already cited by Riflessi as an interpretation boundary.',
  }),
  reading({
    group: 'results',
    source: {
      id: 'lee-pitt-flanker',
      role: 'comparator',
      label: 'Lee and Pitt (2024): Online spacing flanker task and test–retest reliability',
      href: 'https://pubmed.ncbi.nlm.nih.gov/38228815/',
    },
    contribution:
      'Evaluates repeatability for particular measures in a calibrated online spacing flanker protocol. It is an example of checking the repeatability of a defined task and outcome.',
    limit:
      'That evidence belongs to the studied protocol and measures. It does not validate Riflessi or establish a general attention diagnosis.',
    context: 'Further reading; Sense6 does not currently offer this flanker task.',
  }),
  reading({
    group: 'colour',
    source: {
      id: 'evans-home-displays',
      role: 'boundary',
      label: 'Evans et al. (2025): Color screening outcomes on uncalibrated home displays',
      href: 'https://pubmed.ncbi.nlm.nih.gov/40793535/',
    },
    contribution:
      'Studies a particular colour-screening instrument on commercial sRGB displays and reports missed deficiencies under the tested conditions. It makes the limits of an uncalibrated display concrete.',
    limit:
      'The results concern that instrument, sample and set of displays. They are not sensitivity or specificity estimates for Daltonia or every online colour test.',
    context: 'Further reading for display-relative colour results. Annotation based on the primary abstract.',
  }),
  reading({
    group: 'colour',
    source: ledgerSource('tetracromia', 'jordan-mollon-rgb'),
    ledger: { examId: 'tetracromia', sourceId: 'jordan-mollon-rgb' },
    contribution:
      'Explains human tetrachromacy and why ordinary RGB displays cannot establish a fourth functional colour dimension.',
    limit:
      'A successful colour arrangement or discrimination task on a screen is not evidence that a person is a tetrachromat.',
    context: 'Already cited by Screen Colour Lab as an interpretation boundary.',
  }),
  reading({
    group: 'colour',
    source: ledgerSource('color-blindness', 'regan-cct'),
    ledger: { examId: 'color-blindness', sourceId: 'regan-cct' },
    contribution:
      'Describes the Cambridge Colour Test, a related approach to measuring colour discrimination with controlled stimuli.',
    limit:
      'Daltonia is not the Cambridge Colour Test. A related stimulus idea does not transfer that instrument’s calibration, norms or validity to an ordinary browser display.',
    context:
      'Already cited as a related instrument; the ledger separately records the paper’s luminance-noise boundary.',
  }),
  reading({
    group: 'vision',
    source: {
      id: 'dewit-display-contrast',
      role: 'boundary',
      label: 'de Wit (2023): Display Characterization for Contrast Sensitivity Testing',
      href: 'https://pubmed.ncbi.nlm.nih.gov/36888979/',
    },
    contribution:
      'Measures the grey-level behaviour of four IPS LCD displays. A fitted gamma curve can misrepresent small contrasts, which matters when a stimulus claims to have a precise low contrast.',
    limit:
      'This is hardware characterization, not validation of a human vision test. It does not measure the actual contrast of your screen.',
    context:
      'Further reading for Acutezza’s nominal contrast settings. Annotation based on the primary abstract.',
  }),
  reading({
    group: 'vision',
    source: ledgerSource('acutezza', 'li-virtual-chinrest'),
    ledger: { examId: 'acutezza', sourceId: 'li-virtual-chinrest' },
    contribution:
      'Presents online procedures for estimating screen scale and viewing distance so that visual stimuli can be described in angular units.',
    limit:
      'An estimate depends on the procedure and the person’s setup. It does not eliminate distance error, movement or display limitations.',
    context: 'Already cited by Acutezza as a method source; Sense6’s implementation retains its own limits.',
  }),
  reading({
    group: 'vision',
    source: {
      id: 'brascamp-spatial',
      role: 'boundary',
      label: 'Brascamp (2021): Controlling the spatial dimensions of visual stimuli in online experiments',
      href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8383908/',
    },
    contribution:
      'Compares ways to estimate online viewing distance and examines the angular-size errors that remain. It complements an explanation of what screen calibration can achieve.',
    limit:
      'Calibration estimates can still be wrong for an individual run. Matching recorded distance is not proof of identical physical viewing geometry.',
    context: 'Further reading for the visual-acuity and result-change guides.',
  }),
  reading({
    group: 'vision',
    source: {
      id: 'kurzawski-easyeyes',
      role: 'comparator',
      label: 'Kurzawski et al. (2023): EasyEyes — accurate fixation in online vision testing',
      href: 'https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2023.1255465/full',
    },
    contribution:
      'Tests a moving-crosshair and cursor-following procedure with 12 observers, including laboratory eye tracking and at-home crowding tasks.',
    limit:
      'Evidence for that mouse or trackpad procedure does not establish a touchscreen adaptation or prove that a static “keep looking here” instruction controls fixation.',
    context: 'Further reading; this fixation procedure is not a current Sense6 method.',
  }),
  reading({
    group: 'vision',
    source: {
      id: 'pelli-crowding',
      role: 'boundary',
      label: 'Pelli, Palomares and Majaj (2004): Crowding is unlike ordinary masking',
      href: 'https://pubmed.ncbi.nlm.nih.gov/15669917/',
    },
    contribution:
      'Distinguishes detecting a peripheral target from identifying it among nearby features. A target can remain visible while its identity becomes difficult to report.',
    limit:
      'The effects depend on the stimulus and viewing geometry. A browser illustration alone would not establish a personal crowding threshold.',
    context: 'Further reading on why sharpness, visibility and identification are different questions.',
  }),
  reading({
    group: 'hearing',
    source: ledgerSource('udito', 'woods-headphones'),
    ledger: { examId: 'udito', sourceId: 'woods-headphones' },
    contribution:
      'Introduces a perceptual headphone check for web experiments using differences between headphone and loudspeaker presentation.',
    limit:
      'A screening response is evidence about playback conditions, not certainty about the equipment, sound level or hearing health.',
    context: 'Already cited by Udito as a method source; Udito’s implemented check has its own protocol.',
  }),
  reading({
    group: 'hearing',
    source: {
      id: 'grassi-psychoacoustics-web',
      role: 'comparator',
      label: 'Grassi et al. (2024): PSYCHOACOUSTICS-WEB',
      href: 'https://link.springer.com/article/10.3758/s13428-024-02430-3',
    },
    contribution:
      'Provides a browser toolbox for auditory threshold tasks. Its direct desktop-versus-browser comparison tested 1-kHz frequency discrimination in 24 people.',
    limit:
      'That comparison does not validate every toolbox task, every listening setup or a new Sense6 pitch, gap or duration protocol.',
    context:
      'Related methods for understanding pitch tasks and evaluating possible future auditory experiments.',
  }),
  reading({
    group: 'hearing',
    source: {
      id: 'mok-web-psychoacoustics',
      role: 'comparator',
      label: 'Mok et al. (2024; online 2023): Web-based psychoacoustics',
      href: 'https://link.springer.com/article/10.3758/s13428-023-02101-9',
    },
    contribution:
      'Reports auditory measurements in screened online participants and compares them with laboratory findings. The gap task used 4-kHz tonal markers embedded in noise.',
    limit:
      'The selected participants and specified stimuli matter. These findings do not establish equivalent results for unrestricted visitors or a different broadband-noise-gap task.',
    context:
      'Related online auditory research; its tasks and participant selection are not Udito’s protocol.',
  }),
  reading({
    group: 'hearing',
    source: {
      id: 'wycisk-headphones',
      role: 'boundary',
      label: 'Wycisk et al. (2024; online 2023): The Headphone and Loudspeaker Test — Part II',
      href: 'https://link.springer.com/article/10.3758/s13428-022-02048-3',
    },
    contribution:
      'Evaluates playback-device screens in laboratory and Internet samples. Even the strongest single screen in the study made classification errors.',
    limit:
      'Screening performance depends on the protocol and sample. Its accuracy figures cannot be borrowed as confidence values for Udito.',
    context: 'Further reading on why a headphone check remains a clue rather than a guarantee.',
  }),
  reading({
    group: 'methods',
    source: ledgerSource('tetracromia', 'levitt-staircase'),
    ledger: { examId: 'tetracromia', sourceId: 'levitt-staircase' },
    contribution:
      'Describes transformed up-down procedures, which adjust stimulus difficulty according to recent responses to target a defined performance level.',
    limit:
      'A threshold estimate also depends on the response task, rule, step sizes and stopping schedule. Citing an adaptive rule does not validate an assembled experiment.',
    context: 'Already cited as a method source by the colour and hearing labs.',
  }),
  reading({
    group: 'methods',
    source: {
      id: 'watson-quest-plus',
      role: 'method',
      label: 'Watson (2017): QUEST+',
      href: 'https://pubmed.ncbi.nlm.nih.gov/28355623/',
    },
    contribution:
      'Generalizes Bayesian adaptive testing across multiple stimulus dimensions, model parameters and possible responses.',
    limit:
      'Model assumptions and the intended task still need evaluation. Adopting an efficient algorithm would not establish the validity of a Sense6 test.',
    context:
      'Further reading about a possible method; QUEST+ is not the algorithm used by the current Sense6 labs.',
  }),
  reading({
    group: 'methods',
    source: {
      id: 'treisman-feature-integration',
      role: 'comparator',
      label: 'Treisman and Gelade (1980): A feature-integration theory of attention',
      href: 'https://www.sciencedirect.com/science/article/pii/0010028580900055',
    },
    contribution:
      'Presents foundational experiments and a theory about combining visual features, including predictions for visual search.',
    limit:
      'This historical model should be read alongside later work. It is not a complete modern account of attention or a basis for a personal attention score.',
    context: 'Background for exploring search; Sense6 currently has no visual-search lab.',
  }),
  reading({
    group: 'methods',
    source: {
      id: 'wolfe-guided-search',
      role: 'comparator',
      label: 'Wolfe (2021): Guided Search 6.0',
      href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8965574/',
    },
    contribution:
      'Updates a model of visual search in which several influences guide selection and both parallel and serial processes contribute.',
    limit:
      'A theoretical model is not validation of a new browser task. Search performance also depends on the selected stimuli and task design.',
    context: 'Further reading alongside feature-integration theory; no Sense6 attention ranking is implied.',
  }),
]);

/** @param {string} id */
export function researchEntry(id) {
  const entry = RESEARCH_ENTRIES.find((item) => item.source.id === id);
  if (!entry) throw new RangeError(`Unknown research entry: ${id}`);
  return entry;
}

/** Preserve the source role and URL from the canonical experiment ledger.
 * @param {import('./exams/contracts.js').ExamId} examId
 * @param {string} sourceId
 */
function ledgerSource(examId, sourceId) {
  const source = EXAM_SOURCES[examId].find((item) => item.id === sourceId);
  if (!source) throw new RangeError(`Unknown canonical source: ${examId}/${sourceId}`);
  return source;
}

/**
 * @param {{group: string, source: Readonly<import('./exams/sources.js').EvidenceSource>, ledger?: {examId: import('./exams/contracts.js').ExamId, sourceId: string}, contribution: string, limit: string, context: string}} entry
 */
function reading(entry) {
  return Object.freeze({
    ...entry,
    source: Object.freeze(entry.source),
    ...(entry.ledger ? { ledger: Object.freeze(entry.ledger) } : {}),
  });
}
