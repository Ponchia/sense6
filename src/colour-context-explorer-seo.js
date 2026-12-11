import {
  COLOUR_CONTEXT_EXPLORER_METADATA,
  COLOUR_CONTEXT_EXPLORER_ROUTE,
} from './colour-context-explorer.js';
import { CONTENT_DATES } from './content-dates.js';
import { SITE_ORIGIN } from './routes.js';
import { CREATOR_PROFILE_URL, CREATOR_WEBSITE_URL } from './site-identity.js';

/** Describe the visible English demonstration without an assessment claim. */
export function colourContextExplorerPageData() {
  const url = `${SITE_ORIGIN}/en/${COLOUR_CONTEXT_EXPLORER_ROUTE}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: COLOUR_CONTEXT_EXPLORER_METADATA.title,
        description: COLOUR_CONTEXT_EXPLORER_METADATA.description,
        inLanguage: 'en',
        datePublished: COLOUR_CONTEXT_EXPLORER_METADATA.datePublished,
        dateModified: CONTENT_DATES.colourContextExplorer,
        isAccessibleForFree: true,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        author: {
          '@type': 'Person',
          '@id': `${SITE_ORIGIN}/#creator`,
          name: 'Zeno',
          url: CREATOR_WEBSITE_URL,
          sameAs: [CREATOR_PROFILE_URL],
        },
        image: `${SITE_ORIGIN}${COLOUR_CONTEXT_EXPLORER_METADATA.socialImage}`,
        relatedLink: `${SITE_ORIGIN}/en/tetrachromacy-guide/`,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sense6', item: `${SITE_ORIGIN}/en/` },
          { '@type': 'ListItem', position: 2, name: 'Learn', item: `${SITE_ORIGIN}/en/learn/` },
          { '@type': 'ListItem', position: 3, name: 'Colour context explorer', item: url },
        ],
      },
    ],
  };
}
