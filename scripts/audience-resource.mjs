import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { audienceConfig } from '../src/audience-config.js';

/** Add the same restricted client to the standalone public teaching resource. */
export async function writeAudienceResource(dist, config = audienceConfig) {
  if (!config.enabled) return;
  for (const name of ['audience-client.js', 'audience-config.js']) {
    await writeFile(join(dist, name), await readFile(new URL(`../src/${name}`, import.meta.url)));
  }
  await writeFile(
    join(dist, 'audience-static.js'),
    `import { createAudienceMeasurement, AUDIENCE_LABELS } from './audience-client.js';
import { audienceConfig } from './audience-config.js';
const audience = createAudienceMeasurement({ ...audienceConfig,
  suppressed: () => new URLSearchParams(location.search).getAll('metrics').includes('off') });
audience.attachControl(document.querySelector('footer'), AUDIENCE_LABELS);
audience.pageview(location.pathname);
`,
  );
  // The standalone lesson has a separate legacy loader; retire it in the same build.
  const lessonFile = join(dist, 'education/browser-reaction-time/lesson.js');
  const lesson = await readFile(lessonFile, 'utf8');
  const boundary = lesson.indexOf("\n// Match the app's existing Cloudflare Web Analytics policy:");
  if (boundary < 0 || !lesson.endsWith('  document.head.append(beacon);\n}\n')) {
    throw new Error('Standalone analytics boundary changed; review its loader before activation');
  }
  await writeFile(lessonFile, lesson.slice(0, boundary).trimEnd() + '\n');
  const page = join(dist, 'education/browser-reaction-time/index.html');
  const html = await readFile(page, 'utf8');
  if (!html.includes('</body>')) throw new Error('Teaching resource has no body boundary');
  await writeFile(
    page,
    html.replace('</body>', '<script type="module" src="/audience-static.js"></script>\n</body>'),
  );
  const headersFile = join(dist, '_headers');
  const headers = await readFile(headersFile, 'utf8');
  const current = "connect-src 'self' https://cloudflareinsights.com;";
  if (!headers.includes(current)) throw new Error('Audience connection policy needs explicit review');
  await writeFile(
    headersFile,
    headers
      .replace(current, "connect-src 'self' https://audience.brontolotto.observer;")
      .replace(' https://static.cloudflareinsights.com', '')
      .replace('/*\n', '/*\n  Cache-Control: public, no-transform\n'),
  );
}
