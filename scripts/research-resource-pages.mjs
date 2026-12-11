import { CONTENT_DATES } from '../src/content-dates.js';
import {
  DISPLAY_COLOUR_GUIDE_METADATA,
  DISPLAY_COLOUR_GUIDE_ROUTE,
  displayColourGuideMarkup,
} from '../src/display-colour-guide.js';
import { RESEARCH_INDEX_METADATA, RESEARCH_INDEX_ROUTE, researchIndexMarkup } from '../src/research-index.js';
import { researchResourcePageData } from '../src/research-resource-seo.js';
import {
  RESULTS_REPEATABILITY_METADATA,
  RESULTS_REPEATABILITY_ROUTE,
  resultsRepeatabilityMarkup,
} from '../src/results-repeatability.js';

/** Publish complete English resources through the existing canonical page writer. */
export async function writeResearchResourcePages({ writePage, canonicalPaths, routeStyles }) {
  for (const resource of [
    {
      route: RESEARCH_INDEX_ROUTE,
      metadata: RESEARCH_INDEX_METADATA,
      main: researchIndexMarkup(),
      date: CONTENT_DATES.researchIndex,
    },
    {
      route: RESULTS_REPEATABILITY_ROUTE,
      metadata: RESULTS_REPEATABILITY_METADATA,
      main: resultsRepeatabilityMarkup(),
      date: CONTENT_DATES.resultsRepeatability,
    },
    {
      route: DISPLAY_COLOUR_GUIDE_ROUTE,
      metadata: DISPLAY_COLOUR_GUIDE_METADATA,
      main: displayColourGuideMarkup(),
      date: CONTENT_DATES.displayColourGuide,
    },
  ]) {
    const path = `/en/${resource.route}/`;
    canonicalPaths.push({ path, lastModified: resource.date });
    await writePage(`en/${resource.route}/index.html`, {
      locale: 'en',
      languageTag: 'en',
      direction: 'ltr',
      route: resource.route,
      path,
      ...resource.metadata,
      lastModified: resource.date,
      main: resource.main,
      stylesheet: routeStyles.get('research-resources'),
      alternates: '',
      structuredData: researchResourcePageData(resource.route, resource.metadata),
    });
  }
}
