import { createRouteMetadata } from './routes.js';

/** Lazy resource loading keeps the experiment entry bundle free of article prose. */
export async function prepareLearningResource(route, { app, search = '' }) {
  if (route === 'browser-timing-explorer') {
    const [{ mountTimingExplorer, TIMING_EXPLORER_METADATA }, { timingExplorerPageData }] = await Promise.all(
      [
        import('./timing-explorer.js'),
        import('./timing-explorer-seo.js'),
        import('./styles/timing-explorer.css'),
      ],
    );
    return resourceRoute(route, TIMING_EXPLORER_METADATA, timingExplorerPageData(), () =>
      mountTimingExplorer({ app, search }),
    );
  }
  if (route === 'colour-context-explorer') {
    const [
      { mountColourContextExplorer, COLOUR_CONTEXT_EXPLORER_METADATA },
      { colourContextExplorerPageData },
    ] = await Promise.all([
      import('./colour-context-explorer.js'),
      import('./colour-context-explorer-seo.js'),
      import('./styles/colour-context-explorer.css'),
    ]);
    return resourceRoute(route, COLOUR_CONTEXT_EXPLORER_METADATA, colourContextExplorerPageData(), () =>
      mountColourContextExplorer({ app }),
    );
  }
  const [{ researchResourcePageData }] = await Promise.all([
    import('./research-resource-seo.js'),
    import('./styles/research-resources.css'),
  ]);
  if (route === 'research') {
    const { mountResearchIndex, RESEARCH_INDEX_METADATA } = await import('./research-index.js');
    return resourceRoute(
      route,
      RESEARCH_INDEX_METADATA,
      researchResourcePageData(route, RESEARCH_INDEX_METADATA),
      () => mountResearchIndex({ app }),
    );
  }
  if (route === 'results-and-repeatability') {
    const { mountResultsRepeatability, RESULTS_REPEATABILITY_METADATA } = await import(
      './results-repeatability.js'
    );
    return resourceRoute(
      route,
      RESULTS_REPEATABILITY_METADATA,
      researchResourcePageData(route, RESULTS_REPEATABILITY_METADATA),
      () => mountResultsRepeatability({ app }),
    );
  }
  if (route === 'display-colour-guide') {
    const { mountDisplayColourGuide, DISPLAY_COLOUR_GUIDE_METADATA } = await import(
      './display-colour-guide.js'
    );
    return resourceRoute(
      route,
      DISPLAY_COLOUR_GUIDE_METADATA,
      researchResourcePageData(route, DISPLAY_COLOUR_GUIDE_METADATA),
      () => mountDisplayColourGuide({ app }),
    );
  }
  throw new Error('Unknown English learning resource');
}

function resourceRoute(route, metadata, structuredData, mountRoute) {
  return {
    mountRoute,
    metadata: createRouteMetadata({ locale: 'en', route, ...metadata, structuredData }),
  };
}
