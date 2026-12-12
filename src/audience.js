import { createAudienceMeasurement } from './audience-client.js';
import { audienceConfig } from './audience-config.js';
import { audienceLabels } from './audience-labels.js';
import { bindAudiencePermission, inspectionMeasurementsAllowed } from './measurement-policy.js';

const labels = { ...audienceLabels('en') };
const audience = createAudienceMeasurement({
  ...audienceConfig,
  suppressed: () => !inspectionMeasurementsAllowed(),
});
if (audienceConfig.enabled) bindAudiencePermission(() => audience.state() === 'active');

export function recordPublicPage(path, locale = 'en') {
  // Previews do not collect and cannot change the production preference.
  if (!audienceConfig.origins.includes(window.location.origin)) return;
  Object.assign(labels, audienceLabels(locale));
  audience.attachControl(document.querySelector('.ui-sitefooter'), labels);
  audience.pageview(path);
}
