import { CONTENT_DATES } from './content-dates.js';
import { SITE_ORIGIN } from './routes.js';
import { CREATOR_PROFILE_URL, CREATOR_WEBSITE_URL } from './site-identity.js';

/** Use the same visible page identity for initial HTML and client navigation. */
export function researchResourcePageData(route, metadata) {
  const index = route === 'research';
  const resource = {
    research: { date: CONTENT_DATES.researchIndex, label: 'Research index' },
    'results-and-repeatability': {
      date: CONTENT_DATES.resultsRepeatability,
      label: 'Results and repeatability',
    },
    'display-colour-guide': { date: CONTENT_DATES.displayColourGuide, label: 'Display colour guide' },
  }[route];
  if (!resource) throw new Error('Unknown research resource');
  const url = `${SITE_ORIGIN}/en/${route}/`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': index ? 'CollectionPage' : 'Article',
        '@id': `${url}#page`,
        url,
        name: metadata.title,
        ...(index ? {} : { headline: metadata.title }),
        description: metadata.description,
        inLanguage: 'en',
        datePublished: metadata.datePublished,
        dateModified: resource.date,
        isAccessibleForFree: true,
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        author: {
          '@type': 'Person',
          '@id': `${SITE_ORIGIN}/#creator`,
          name: 'Zeno',
          url: CREATOR_WEBSITE_URL,
          sameAs: [CREATOR_PROFILE_URL],
        },
        image: `${SITE_ORIGIN}${metadata.socialImage}`,
        citation: metadata.references.map(({ title, href }) => ({
          '@type': 'CreativeWork',
          name: title,
          url: href,
        })),
        relatedLink: [
          `${SITE_ORIGIN}/en/learn/`,
          `${SITE_ORIGIN}/en/${index ? 'results-and-repeatability' : 'research'}/`,
          ...(route === 'display-colour-guide' ? [`${SITE_ORIGIN}/en/colour-context-explorer/`] : []),
        ],
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sense6', item: `${SITE_ORIGIN}/en/` },
          { '@type': 'ListItem', position: 2, name: 'Learn', item: `${SITE_ORIGIN}/en/learn/` },
          {
            '@type': 'ListItem',
            position: 3,
            name: resource.label,
            item: url,
          },
        ],
      },
    ],
  };
}
