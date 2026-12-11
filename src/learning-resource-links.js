/** Complete English learning resources; no translated edition is implied. */
const resources = [
  {
    route: 'colour-context-explorer',
    eyebrow: 'Interactive explanation',
    title: 'Why can identical colours look different?',
    description:
      'Change the surroundings, reveal the encoded colour values, and compare the same two patches side by side.',
  },
  {
    route: 'display-colour-guide',
    eyebrow: 'Screens and viewing conditions',
    title: 'Why do colours look different on different screens?',
    description:
      'Understand RGB values, reported gamut and viewing conditions, then prepare a more interpretable repeat.',
  },
  {
    route: 'results-and-repeatability',
    eyebrow: 'Understanding a result',
    title: 'Why did my result change?',
    description:
      'Separate a comparable setup from evidence of change. Work through fictional examples and a fair-repeat checklist.',
  },
  {
    route: 'research',
    eyebrow: 'Annotated research index',
    title: 'Follow the research behind the questions',
    description:
      'Browse papers by topic, read what each contributes, and see the limits of applying its findings to a browser task.',
  },
];

export function learningResourceCardsMarkup() {
  return `<section class="learn-topics" aria-labelledby="learn-resources-title">
    <div class="learn-section-heading"><h2 id="learn-resources-title">Explore the evidence and try an explanation</h2></div>
    <div class="learn-topic-grid">${resources
      .map(
        (resource) => `<article class="learn-topic">
      <p class="ui-eyebrow">${resource.eyebrow}</p>
      <h3><a data-sense6-route="${resource.route}" href="/en/${resource.route}/">${resource.title}</a></h3>
      <p>${resource.description}</p>
    </article>`,
      )
      .join('')}</div>
  </section>`;
}

/** The homepage and Learn hub expose the same published English resources. */
export function learningResourceGalleryMarkup() {
  return resources
    .map(
      (resource) => `<a data-sense6-route="${resource.route}" href="/en/${resource.route}/">
          <span class="ui-eyebrow">${resource.eyebrow}</span>
          <strong>${resource.title}</strong>
          <span>${resource.description}</span>
        </a>`,
    )
    .join('');
}

export function relatedLearningResourcesMarkup(route) {
  const colourGuide = ['tetrachromacy-guide', 'color-blindness-guide'].includes(route);
  const links = resources.filter(
    (resource) =>
      !['colour-context-explorer', 'display-colour-guide'].includes(resource.route) || colourGuide,
  );
  return `<nav class="learn-resource-navigation" aria-label="Related learning resources">
    <p class="ui-eyebrow">Continue learning</p>
    <ul>${links.map((resource) => `<li><a data-sense6-route="${resource.route}" href="/en/${resource.route}/">${resource.title}</a></li>`).join('')}</ul>
  </nav>`;
}

export function learningResourceDiscoveryLinks(origin) {
  return resources
    .map((resource) => `- [${resource.title}](${origin}/en/${resource.route}/): ${resource.description}`)
    .join('\n');
}
