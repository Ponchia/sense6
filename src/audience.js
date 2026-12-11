import { AUDIENCE_LABELS, createAudienceMeasurement } from './audience-client.js';
import { audienceConfig } from './audience-config.js';
import { measurementsAllowed } from './measurement-policy.js';

const audience = createAudienceMeasurement({
  ...audienceConfig,
  suppressed: () => !measurementsAllowed(),
});

export function recordPublicPage(path) {
  audience.attachControl(document.querySelector('.ui-sitefooter'), AUDIENCE_LABELS);
  audience.pageview(path);
}
