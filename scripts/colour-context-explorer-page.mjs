import {
  COLOUR_CONTEXT_EXPLORER_METADATA,
  COLOUR_CONTEXT_EXPLORER_ROUTE,
  colourContextExplorerMarkup,
} from '../src/colour-context-explorer.js';
import { colourContextExplorerPageData } from '../src/colour-context-explorer-seo.js';
import { CONTENT_DATES } from '../src/content-dates.js';

/** Publish the complete English resource without implying translated editions. */
export async function writeColourContextExplorerPage({ writePage, canonicalPaths, routeStyles }) {
  const path = `/en/${COLOUR_CONTEXT_EXPLORER_ROUTE}/`;
  canonicalPaths.push({ path, lastModified: CONTENT_DATES.colourContextExplorer });
  await writePage(`en/${COLOUR_CONTEXT_EXPLORER_ROUTE}/index.html`, {
    locale: 'en',
    languageTag: 'en',
    direction: 'ltr',
    route: COLOUR_CONTEXT_EXPLORER_ROUTE,
    path,
    ...COLOUR_CONTEXT_EXPLORER_METADATA,
    lastModified: CONTENT_DATES.colourContextExplorer,
    main: colourContextExplorerMarkup(),
    stylesheet: routeStyles.get('colour-context-explorer'),
    alternates: '',
    structuredData: colourContextExplorerPageData(),
  });
}
