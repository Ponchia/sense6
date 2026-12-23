import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { EXAMS } from '../src/exams/registry.js';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUTPUT = join(ROOT, 'public', 'social');
const CARDS = [
  {
    id: 'sense6',
    accent: '#8357ff',
    eyebrow: 'PRIVATE BROWSER PERCEPTION LAB',
    title: 'Sense6',
    copy: 'COLOUR · RESPONSE · HEARING · SHARPNESS',
    glyph: '6',
  },
  {
    id: 'tetracromia',
    accent: '#ff4d8d',
    eyebrow: 'TETRACROMIA',
    title: 'Screen Colour Lab',
    copy: 'THREE SHORT COLOUR OBSERVATIONS',
    glyph: 'ΔE',
  },
  {
    id: 'color-blindness',
    accent: '#3bd6a2',
    eyebrow: 'DALTONIA',
    title: 'Colour-vision experiment',
    copy: 'THREE DISPLAY-RELATIVE ADAPTIVE TRACKS',
    glyph: 'C',
  },
  {
    id: 'riflessi',
    accent: '#f4b942',
    eyebrow: 'RIFLESSI',
    title: 'Response timing',
    copy: 'SPEED · CHOICE · WITHIN-RUN CONSISTENCY',
    glyph: 'R',
  },
  {
    id: 'udito',
    accent: '#4cc9f0',
    eyebrow: 'UDITO',
    title: 'Listening experiment',
    copy: 'HEADPHONES · AUDIBILITY · PITCH',
    glyph: 'U',
  },
  {
    id: 'acutezza',
    accent: '#9b78ff',
    eyebrow: 'ACUTEZZA',
    title: 'Calibrated sharpness',
    copy: 'ANGULAR DETAIL · NOMINAL CONTRAST',
    glyph: 'A',
  },
  {
    id: 'illusioni',
    accent: '#ff7a45',
    eyebrow: 'ILLUSIONI',
    title: 'Size illusions',
    copy: 'SAME SIZE. OR IS IT?',
    glyph: 'I',
  },
  {
    id: 'browser-timing-explorer',
    accent: '#4cc9f0',
    eyebrow: 'INTERACTIVE TEACHING TOOL',
    title: 'Browser timing',
    copy: 'TWO FICTIONAL SETUPS · ONE RESPONSE',
    glyph: 'A/B',
  },
  {
    id: 'browser-reaction-time-classroom',
    accent: '#f4b942',
    eyebrow: 'PRINTABLE TEACHING RESOURCE',
    title: 'Classroom lab',
    copy: 'MEDIANS · DEVICE DELAYS · FAIR COMPARISONS',
    glyph: '25',
  },
  {
    id: 'research',
    accent: '#4cc9f0',
    eyebrow: 'ANNOTATED RESEARCH INDEX',
    title: 'Perception research',
    copy: 'METHODS, FINDINGS AND LIMITS',
    glyph: '',
    resource: true,
  },
  {
    id: 'results-and-repeatability',
    accent: '#f4b942',
    eyebrow: 'UNDERSTANDING A RESULT',
    title: 'Why did my result change?',
    copy: 'FICTIONAL EXAMPLES AND FAIR REPEATS',
    glyph: '',
    resource: true,
  },
  {
    id: 'colour-context-explorer',
    accent: '#9b78ff',
    eyebrow: 'INTERACTIVE EXPLANATION',
    title: 'Same grey. Different context.',
    copy: 'TWO EQUAL PATCHES, DIFFERENT SURROUNDS',
    glyph: '',
    resource: true,
  },
  {
    id: 'display-colour-guide',
    accent: '#ff75a7',
    eyebrow: 'DISPLAY COLOUR GUIDE',
    title: 'Colour on your screen',
    copy: 'ENCODED COLOUR AND DISPLAY LIMITS',
    glyph: '',
    resource: true,
  },
];

const expectedCardIds = [
  'sense6',
  ...EXAMS.map(({ id }) => id),
  'browser-timing-explorer',
  'browser-reaction-time-classroom',
  'research',
  'results-and-repeatability',
  'colour-context-explorer',
  'display-colour-guide',
].sort();
const cardIds = CARDS.map(({ id }) => id).sort();
if (JSON.stringify(cardIds) !== JSON.stringify(expectedCardIds)) {
  throw new Error(
    `Social-card registry drift: expected ${expectedCardIds.join(', ')}, found ${cardIds.join(', ')}`,
  );
}

await mkdir(OUTPUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const card of CARDS) {
    const svg = cardSvg(card);
    await writeFile(join(OUTPUT, `${card.id}.svg`), svg);
    await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
    await page.locator('svg').screenshot({ path: join(OUTPUT, `${card.id}.png`) });
  }
} finally {
  await browser.close();
}

function cardSvg(card) {
  if (card.resource) return resourceCardSvg(card);
  const { accent, eyebrow, title, copy, glyph } = card;
  const dots = Array.from(
    { length: 34 },
    (_, index) =>
      `<circle cx="${760 + (index % 7) * 62}" cy="${84 + Math.floor(index / 7) * 82}" r="${8 + (index % 4) * 3}" fill="${accent}" opacity="${0.15 + (index % 5) * 0.08}"/>`,
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img">
    <title>${escapeXml(`${eyebrow} — ${title}`)}</title>
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#11131a"/><stop offset="1" stop-color="#202433"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="${accent}" stop-opacity=".38"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="970" cy="310" r="340" fill="url(#glow)"/>
    ${dots}
    <circle cx="950" cy="315" r="184" fill="none" stroke="${accent}" stroke-width="2" opacity=".65"/>
    <circle cx="950" cy="315" r="130" fill="#151820" stroke="${accent}" stroke-width="8"/>
    <text x="950" y="348" text-anchor="middle" fill="#f6f7fb" font-family="Arial, sans-serif" font-size="92" font-weight="700">${escapeXml(glyph)}</text>
    <text x="74" y="92" fill="${accent}" font-family="Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="5">${escapeXml(eyebrow)}</text>
    <text x="72" y="250" fill="#f6f7fb" font-family="Arial, sans-serif" font-size="74" font-weight="700" letter-spacing="-2">${escapeXml(title)}</text>
    <rect x="74" y="298" width="108" height="8" rx="4" fill="${accent}"/>
    <text x="74" y="365" fill="#c9cedd" font-family="Arial, sans-serif" font-size="22" font-weight="600" letter-spacing="2">${escapeXml(copy)}</text>
    <text x="74" y="548" fill="#f6f7fb" font-family="Arial, sans-serif" font-size="28" font-weight="700">Sense<tspan fill="${accent}">6</tspan></text>
    <text x="176" y="548" fill="#8f96aa" font-family="Arial, sans-serif" font-size="18">sense6.net</text>
  </svg>`;
}

/** Original diagrams describe the resource; none is a measured personal result. */
function resourceCardSvg(card) {
  const layouts = {
    research: {
      title: ['Perception', 'research'],
      copy: ['Methods, findings and limits.', 'Follow an annotated reading index.'],
    },
    'results-and-repeatability': {
      title: ['Why did my', 'result change?'],
      copy: ['Compare the setup.', 'Read the uncertainty.'],
    },
    'colour-context-explorer': {
      title: ['Same grey.', 'Different context.'],
      copy: ['Change the surrounds.', 'Keep both patches fixed.'],
    },
    'display-colour-guide': {
      title: ['Colour on', 'your screen'],
      copy: ['Encoded colour and display limits.', 'Capability is not calibration.'],
    },
  };
  const layout = layouts[card.id];
  if (!layout) throw new Error(`Unknown learning-resource card: ${card.id}`);
  const title = layout.title
    .map(
      (line, index) =>
        `<text x="72" y="${222 + index * 78}" fill="#f6f7fb" font-family="Arial, sans-serif" font-size="62" font-weight="700" letter-spacing="-2">${escapeXml(line)}</text>`,
    )
    .join('');
  const copy = layout.copy
    .map(
      (line, index) =>
        `<text x="76" y="${374 + index * 38}" fill="#c9cedd" font-family="Arial, sans-serif" font-size="23">${escapeXml(line)}</text>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img">
    <title>${escapeXml(`${card.eyebrow} — ${card.title}`)}</title>
    <defs>
      <linearGradient id="resource-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#11131a"/><stop offset="1" stop-color="#202433"/></linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#resource-bg)"/>
    <rect x="74" y="126" width="72" height="6" rx="3" fill="${card.accent}"/>
    <text x="74" y="92" fill="${card.accent}" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="3">${escapeXml(card.eyebrow)}</text>
    ${title}
    ${copy}
    ${resourceArtwork(card.id, card.accent)}
    <text x="74" y="548" fill="#f6f7fb" font-family="Arial, sans-serif" font-size="28" font-weight="700">Sense<tspan fill="${card.accent}">6</tspan></text>
    <text x="176" y="548" fill="#8f96aa" font-family="Arial, sans-serif" font-size="18">sense6.net</text>
    <text x="1124" y="548" text-anchor="end" fill="#8f96aa" font-family="Arial, sans-serif" font-size="17">Explore. Read. Understand.</text>
  </svg>`;
}

function resourceArtwork(id, accent) {
  if (id === 'colour-context-explorer') {
    // Opaque equal targets: no inherited opacity, gradient or filter alters either patch.
    return `<g font-family="Arial, sans-serif">
      <text x="916" y="166" text-anchor="middle" fill="#c9cedd" font-size="16" letter-spacing="2">SAME ENCODED PATCHES</text>
      <rect x="724" y="196" width="174" height="174" fill="#303030"/>
      <rect x="934" y="196" width="174" height="174" fill="#d0d0d0"/>
      <rect data-social-patch="a" x="777" y="249" width="68" height="68" fill="#808080"/>
      <rect data-social-patch="b" x="987" y="249" width="68" height="68" fill="#808080"/>
      <text x="811" y="405" text-anchor="middle" fill="#f6f7fb" font-size="18">Patch A</text>
      <text x="1021" y="405" text-anchor="middle" fill="#f6f7fb" font-size="18">Patch B</text>
      <text x="916" y="453" text-anchor="middle" fill="${accent}" font-size="22">RGB (128, 128, 128)</text>
    </g>`;
  }
  if (id === 'results-and-repeatability') {
    return `<g font-family="Arial, sans-serif">
      <rect x="716" y="164" width="412" height="296" rx="18" fill="#151820" stroke="#455065" stroke-width="2"/>
      <text x="744" y="205" fill="${accent}" font-size="16" font-weight="700" letter-spacing="2">FICTIONAL EXAMPLE</text>
      <text x="818" y="293" text-anchor="middle" fill="#f6f7fb" font-size="58" font-weight="700">250</text>
      <text x="1022" y="293" text-anchor="middle" fill="#f6f7fb" font-size="58" font-weight="700">245</text>
      <text x="818" y="327" text-anchor="middle" fill="#c9cedd" font-size="22">ms</text>
      <text x="1022" y="327" text-anchor="middle" fill="#c9cedd" font-size="22">ms</text>
      <path d="M898 273 H940 M930 263 L940 273 L930 283" fill="none" stroke="#8f96aa" stroke-width="3"/>
      <text x="744" y="384" fill="#c9cedd" font-size="16">Matching records; cause still uncertain.</text>
      <text x="744" y="424" fill="#8f96aa" font-size="15">Illustration only — no improvement claim.</text>
    </g>`;
  }
  if (id === 'display-colour-guide') {
    return `<g font-family="Arial, sans-serif">
      <text x="918" y="161" text-anchor="middle" fill="#c9cedd" font-size="16" letter-spacing="2">ENCODED VALUES</text>
      <circle cx="788" cy="219" r="30" fill="#b53d58"/>
      <circle cx="918" cy="219" r="30" fill="#287761"/>
      <circle cx="1048" cy="219" r="30" fill="#4769ac"/>
      <text x="788" y="228" text-anchor="middle" fill="#ffffff" font-size="25" font-weight="700">R</text>
      <text x="918" y="228" text-anchor="middle" fill="#ffffff" font-size="25" font-weight="700">G</text>
      <text x="1048" y="228" text-anchor="middle" fill="#ffffff" font-size="25" font-weight="700">B</text>
      <text x="788" y="280" text-anchor="middle" fill="#c9cedd" font-size="20">128</text>
      <text x="918" y="280" text-anchor="middle" fill="#c9cedd" font-size="20">128</text>
      <text x="1048" y="280" text-anchor="middle" fill="#c9cedd" font-size="20">128</text>
      <path d="M788 297 V316 H1048 V297 M918 297 V337" fill="none" stroke="#8f96aa" stroke-width="2"/>
      <rect x="818" y="339" width="200" height="83" rx="6" fill="#808080" stroke="#c9cedd" stroke-width="2"/>
      <path d="M918 424 V438 M880 440 H956" fill="none" stroke="#c9cedd" stroke-width="3"/>
      <text x="918" y="388" text-anchor="middle" fill="#11131a" font-size="20" font-weight="700">DISPLAY</text>
      <text x="918" y="481" text-anchor="middle" fill="${accent}" font-size="18">Capability ≠ calibration</text>
    </g>`;
  }
  if (id === 'research') {
    return `<g font-family="Arial, sans-serif">
      ${['COLOUR', 'HEARING', 'TIMING', 'VISUAL DETAIL']
        .map(
          (
            topic,
            index,
          ) => `<rect x="720" y="${166 + index * 63}" width="404" height="50" rx="8" fill="#151820" stroke="#455065"/>
      <circle cx="746" cy="${191 + index * 63}" r="6" fill="${accent}"/>
      <text x="768" y="${197 + index * 63}" fill="#f6f7fb" font-size="18" letter-spacing="2">${topic}</text>`,
        )
        .join('')}
      <text x="720" y="466" fill="${accent}" font-size="19">CONTRIBUTION + LIMIT</text>
    </g>`;
  }
  throw new Error(`Unknown learning-resource artwork: ${id}`);
}

function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
