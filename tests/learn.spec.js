import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { learnMetadata, learnPage } from '../src/learn.js';
import { isLearnPublished, LEARN_PUBLISHED_LOCALES } from '../src/learn-publication.js';
import { LOCALES } from '../src/locales.js';
import { LEARN_ROUTES } from '../src/routes.js';

test('the Learn index reveals a research title within a laptop first screen @pr-smoke', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/learn/');
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
  await page.evaluate(async () => document.fonts.ready);
  const firstTitle = page
    .locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')
    .first()
    .getByRole('heading', { level: 3 });
  await expect(firstTitle).toBeVisible();
  const bounds = await firstTitle.evaluate((element) => element.getBoundingClientRect().toJSON());
  expect(bounds.bottom, 'complete first research title must be visible without scrolling').toBeLessThan(780);
  await firstTitle.getByRole('link').click();
  await expect(page).toHaveURL(/\/en\/tetrachromacy-guide\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/en/learn/');
    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(dimensions.content, `${width}px Learn index must not overflow`).toBe(dimensions.viewport);
    await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
  }
});

test('the Learn page links to original research guides and returns to the lab @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/');
  await expect(page.locator('.gallery-learn')).toBeVisible();
  await page.locator('.gallery-learn [data-sense6-route="learn"]').click();
  await expect(page).toHaveURL(/\/en\/learn\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perception, explained.');
  await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(
    LEARN_ROUTES.length - 1,
  );
  await page.locator('.learn-topic [data-sense6-route="tetrachromacy-guide"]').click();
  await expect(page).toHaveURL(/\/en\/tetrachromacy-guide\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Can an online test detect tetrachromacy?',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://sense6.net/social/tetracromia.png',
  );
  await expect(page.locator('.learn-article__body section')).toHaveCount(4);
  await expect(page.locator('.learn-references li')).toHaveCount(3);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/en/tetrachromacy-guide/',
  );
  await page.locator('.learn-experiment a').click();
  await expect(page).toHaveURL(/\/en\/tetracromia\/$/);
  await expect(page.locator('h1')).toContainText('Tetracromia');
});

test('localized experiment introductions take readers to the matching research, never English fallback @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [locale, experiment, guideRoute] of [
    ['it', 'tetracromia', 'tetrachromacy-guide'],
    ['es', 'color-blindness', 'color-blindness-guide'],
    ['fr', 'udito', 'hearing-range-guide'],
    ['ja', 'riflessi', 'reaction-time-guide'],
    ['hi', 'acutezza', 'visual-acuity-guide'],
    ['ar', 'udito', 'hearing-range-guide'],
    ['zh-hans', 'riflessi', 'reaction-time-guide'],
  ]) {
    await page.goto(`/${locale}/${experiment}/`);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', experiment);
    const article = page.locator('.experiment-guide-link a');
    await expect(article).toBeVisible();
    await expect(article).toHaveAttribute('href', `/${locale}/${guideRoute}/`);
    await article.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/${guideRoute}/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', guideRoute);
    await expect(page.locator('.learn-article__body section')).toHaveCount(4);
  }
});

test('the mobile research answer offers its experiment before the long article @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/reaction-time-guide/');
  const early = page.locator('.learn-answer [data-learn-early-experiment]');
  await expect(early).toBeVisible();
  await expect(early).toHaveText(/Try the short reaction lab/);
  await expect(early).toHaveAttribute('href', '/en/riflessi/?scope=signal');
  const geometry = await early.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      fitsScreenWidth: rect.left >= 0 && rect.right <= document.documentElement.clientWidth,
      answerBeforeContents:
        (document
          .querySelector('.learn-answer')
          ?.compareDocumentPosition(document.querySelector('.learn-contents')) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
        0,
    };
  });
  expect(geometry).toEqual({ fitsScreenWidth: true, answerBeforeContents: true });
  await early.click();
  await expect(page).toHaveURL(/\/en\/riflessi\/\?scope=signal$/);
  await expect(page.locator('[data-rx-scope-picker] [data-scope="signal"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('[data-rx-consent]')).not.toBeChecked();
  await expect(page.locator('[data-action="rx-start"]')).toBeDisabled();
});

for (const locale of ['en', 'ja', 'zh-hans', 'de', 'ar']) {
  test(`${locale} tetrachromacy guide has a reachable touch entry to safe setup @pr-smoke`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'This journey checks real touch input');
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}/tetrachromacy-guide/`);
      await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
      await page.evaluate(async () => document.fonts.ready);
      const early = page.locator('[data-learn-early-experiment]');
      const hint = page.locator('.learn-answer__try-note');
      await expect(early).toHaveAttribute('href', `/${locale}/tetracromia/`);
      await expect(early).toHaveAccessibleDescription((await hint.textContent()).trim());
      await early.scrollIntoViewIfNeeded();
      const geometry = await early.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
        return {
          height: rect.height,
          fits: rect.left >= 0 && rect.right <= document.documentElement.clientWidth,
          reachable: hit === element || element.contains(hit),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      expect(
        geometry.height,
        `${locale} at ${width}px needs a comfortable touch target`,
      ).toBeGreaterThanOrEqual(48);
      expect(geometry.fits).toBe(true);
      expect(geometry.reachable).toBe(true);
      expect(geometry.overflow).toBe(false);
      await early.tap();
      await expect(page).toHaveURL(new RegExp(`/${locale}/tetracromia/$`));
      await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetracromia');
      await expect(page.locator('[data-action="setup"]').first()).toBeVisible();
      await expect(page.locator('[data-choice]')).toHaveCount(0);
      await page.locator('[data-action="setup"]').first().tap();
      await expect(page.locator('#screen-ready')).not.toBeChecked();
      await expect(page.locator('[data-action="start"]')).toBeDisabled();
    }
  });
}

test('the accessible hypothetical timing model responds on a real mobile viewport @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/reaction-time-guide/');
  const model = page.locator('[data-learn-timing]');
  const display = model.locator('[data-timing-display]');
  const input = model.locator('[data-timing-input]');
  await expect(display).toBeEnabled();
  await expect(input).toBeEnabled();
  await expect(model.locator('[data-timing-total]')).toHaveText('248 ms');
  await display.focus();
  await display.press('End');
  await expect(model.locator('[data-timing-total]')).toHaveText('282 ms');
  await input.focus();
  await input.press('Home');
  await expect(model.locator('[data-timing-total]')).toHaveText('270 ms');
  await expect(model.locator('[data-timing-meter]')).toHaveAttribute('value', '270');
  const layout = await model.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return { left: bounds.left, right: bounds.right, viewport: document.documentElement.clientWidth };
  });
  expect(layout.left).toBeGreaterThanOrEqual(0);
  expect(layout.right).toBeLessThanOrEqual(layout.viewport);
  await expect(model).toContainText('not a latency measurement, calibration or correction formula');
  await page.locator('[data-learn-early-experiment]').click();
  await expect(page).toHaveURL(/\/en\/riflessi\/\?scope=signal$/);
  await expect(page.locator('[data-learn-timing]')).toHaveCount(0);
});

test('reaction guide explains hardware delay without short-circuiting consent @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/reaction-time-guide/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'How accurate is a reaction-time test in a browser?',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://sense6.net/social/riflessi.png',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/en/reaction-time-guide/',
  );
  await expect(page.getByText(/not an instrument-calibrated measurement/i)).toBeVisible();
  const related = page.locator('.learn-experiment');
  await expect(related.getByRole('link', { name: /printable reaction-time worksheet/i })).toHaveAttribute(
    'href',
    '/education/browser-reaction-time/',
  );
  await related.getByRole('link', { name: /Open the experiment/i }).click();
  await expect(page).toHaveURL(/\/en\/riflessi\/\?scope=signal$/);
  await expect(page.locator('[data-rx-scope-picker] [data-scope="signal"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('[data-rx-consent]')).not.toBeChecked();
  await expect(page.locator('[data-action="rx-start"]')).toBeDisabled();
});

test('the colour-vision guide explains limitations and leads to real Daltonia @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/');
  const articleLink = page.locator('.gallery-learn [data-sense6-route="color-blindness-guide"]');
  await expect(articleLink).toBeVisible();
  await articleLink.click();
  await expect(page).toHaveURL(/\/en\/color-blindness-guide\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'color-blindness-guide');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'What can an online colour-blindness test tell you?',
  );
  await expect(page.locator('.learn-article__body section')).toHaveCount(4);
  await expect(page.locator('.learn-references li')).toHaveCount(3);
  await expect(page.locator('.learn-answer')).toContainText('cannot, by itself, confirm or rule out');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/en/color-blindness-guide/',
  );
  await page.locator('.learn-experiment a').click();
  await expect(page).toHaveURL(/\/en\/color-blindness\/$/);
  await expect(page.getByRole('heading', { name: /Find the gap in the dots/i })).toBeVisible();
});

test('hearing and sharpness guides answer their question and link to real experiments @pr-smoke', async ({
  page,
}) => {
  for (const [route, experiment] of [
    ['hearing-range-guide', 'udito'],
    ['visual-acuity-guide', 'acutezza'],
  ]) {
    await page.goto(`/en/${route}/`);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', route);
    await expect(page.locator('.learn-answer')).toContainText(/cannot|not an audiogram/i);
    await expect(page.locator('.learn-references li')).toHaveCount(4);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/en/${route}/`,
    );
    await page.locator('.learn-experiment a').click();
    await expect(page).toHaveURL(new RegExp(`/en/${experiment}/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', experiment);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('readers can jump to a topic and trace its background sources without leaving the guide @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/tetrachromacy-guide/');
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await expect(contents).toBeVisible();
  await expect(contents.getByRole('link')).toHaveCount(5);

  await contents.locator('a[href="#learn-section-2"]').click();
  await expect(page).toHaveURL(/\/en\/tetrachromacy-guide\/#learn-section-2$/);
  const screenLimitSection = page.locator('section[aria-labelledby="learn-section-2"]');
  await expect(screenLimitSection.locator('.learn-section-sources a')).toHaveCount(2);
  await screenLimitSection.locator('a[href="#learn-source-css-color-4"]').click();
  await expect(page).toHaveURL(/#learn-source-css-color-4$/);

  const citedSource = page.locator('#learn-source-css-color-4');
  await expect(citedSource).toBeVisible();
  await expect(citedSource).toBeFocused();
  await expect(citedSource.locator('.learn-reference-role')).toHaveText('[2] Display engineering standard');
  await expect(citedSource.getByRole('link')).toHaveAttribute('href', 'https://www.w3.org/TR/css-color-4/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/en/tetrachromacy-guide/',
  );
});

test('Learn language switching retains the topic where translated and falls back safely otherwise @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/reaction-time-guide/');
  await page.locator('[data-locale-select]').selectOption('it');
  await expect(page).toHaveURL(/\/it\/reaction-time-guide\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'reaction-time-guide');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('tempi di reazione');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/it/reaction-time-guide/',
  );
  await page.locator('[data-locale-select]').selectOption('es');
  await expect(page).toHaveURL(/\/es\/reaction-time-guide\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('tiempo de reacción');
  const unpublished = LOCALES.find(({ code }) => !isLearnPublished(code));
  if (unpublished) {
    await page.locator('[data-locale-select]').selectOption(unpublished.code);
    await expect(page).toHaveURL(new RegExp(`/${unpublished.code}/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', unpublished.languageTag);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'gallery');
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('Italian and Spanish Learn content remains readable and internally linked on mobile @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const locale of ['it', 'es']) {
    await page.goto(`/${locale}/learn/`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
    await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
    const sectionLink = page.locator('.learn-topic [data-sense6-route="tetrachromacy-guide"]');
    await sectionLink.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/tetrachromacy-guide/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
    await expect(page.locator('.learn-article__body section')).toHaveCount(4);
    await expect(page.locator('.learn-references li')).toHaveCount(3);
    const source = page.locator('.learn-section-sources a').first();
    await expect(source).toHaveAttribute('href', /#learn-source-/);
    await source.click();
    await expect(page).toHaveURL(/#learn-source-/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${locale}/tetrachromacy-guide/`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
    const dimensions = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scroll, `${locale} must not cause horizontal overflow`).toBe(dimensions.width);
    await page.locator('.learn-experiment a').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/tetracromia/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetracromia');
  }
});

test('German, French and Portuguese editions keep guides and experiments connected @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [locale, languageTag] of [
    ['de', 'de'],
    ['fr', 'fr'],
    ['pt', 'pt-PT'],
    ['pt-br', 'pt-BR'],
  ]) {
    await page.goto(`/${locale}/learn/`);
    await expect(page.locator('html')).toHaveAttribute('lang', languageTag);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
    await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
    await page.locator('.learn-topic [data-sense6-route="reaction-time-guide"]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/reaction-time-guide/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'reaction-time-guide');
    await expect(page.locator('.learn-article__body section')).toHaveCount(4);
    await expect(page.locator('.learn-references li')).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${locale}/reaction-time-guide/`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
    const article = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts
          .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
          .find((item) => item['@type'] === 'Article'),
      );
    expect(article.inLanguage).toBe(languageTag);
    expect(article.datePublished).toBe('2026-10-11');
    await expect(page.locator('.learn-answer [data-learn-early-experiment]')).toHaveAttribute(
      'href',
      `/${locale}/riflessi/?scope=signal`,
    );
    const width = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(width.content, `${locale} must remain readable on mobile`).toBe(width.viewport);
    await page.locator('.learn-answer [data-learn-early-experiment]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/riflessi/[?]scope=signal$`));
  }
});

test('Arabic Learn is fully translated, accessible and right-to-left @pr-smoke', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/ar/learn/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
  await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
  await page.locator('.learn-topic [data-sense6-route="reaction-time-guide"]').click();
  await expect(page).toHaveURL(/\/ar\/reaction-time-guide\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'reaction-time-guide');
  await expect(page.locator('.learn-article__body section')).toHaveCount(4);
  await expect(page.locator('.learn-references li')).toHaveCount(3);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/ar/reaction-time-guide/',
  );
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
  const jsonld = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
        .find((entry) => entry['@type'] === 'Article'),
    );
  expect(jsonld.inLanguage).toBe('ar');
  expect(jsonld.datePublished).toBe('2026-10-11');
  await expect(page.locator('[data-learn-timing] [data-timing-display]')).toBeEnabled();
  await expect(page.locator('[data-learn-timing] [data-timing-total]')).toHaveText('248 ms');
  await page.locator('.learn-section-sources a').first().click();
  await expect(page).toHaveURL(/#learn-source-/);
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBe(dimensions.viewport);
  await expect(page.locator('.learn-answer [data-learn-early-experiment]')).toHaveAttribute(
    'href',
    '/ar/riflessi/?scope=signal',
  );
  await page.locator('.learn-answer [data-learn-early-experiment]').click();
  await expect(page).toHaveURL(/\/ar\/riflessi\/[?]scope=signal$/);
});

test('Japanese, Korean, Hindi and Chinese Learn editions remain usable on small phones @pr-smoke', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [locale, languageTag] of [
    ['ja', 'ja'],
    ['ko', 'ko'],
    ['hi', 'hi'],
    ['zh-hans', 'zh-Hans'],
  ]) {
    await page.goto(`/${locale}/learn/`);
    await expect(page.locator('html')).toHaveAttribute('lang', languageTag);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
    await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.locator('.learn-topic [data-sense6-route="reaction-time-guide"]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/reaction-time-guide/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'reaction-time-guide');
    await expect(page.locator('html')).toHaveAttribute('lang', languageTag);
    await expect(page.locator('.learn-article__body section')).toHaveCount(4);
    expect(await page.locator('.learn-references li').count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${locale}/reaction-time-guide/`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
    const article = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts
          .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
          .find((item) => item['@type'] === 'Article'),
      );
    expect(article.inLanguage).toBe(languageTag);
    expect(article.datePublished).toBe('2026-10-11');
    await expect(page.locator('[data-learn-timing] [data-timing-display]')).toBeEnabled();
    await expect(page.locator('[data-learn-timing] [data-timing-total]')).toHaveText('248 ms');
    const bounds = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(bounds.content, `${locale} Learn must fit a 320px viewport`).toBe(bounds.viewport);
    await expect(page.locator('.learn-answer [data-learn-early-experiment]')).toHaveAttribute(
      'href',
      `/${locale}/riflessi/?scope=signal`,
    );
    await page.locator('.learn-answer [data-learn-early-experiment]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/riflessi/[?]scope=signal$`));
    await expect(page.locator('[data-rx-consent]')).not.toBeChecked();
  }
});

// Keep one real localized mobile journey and complete accessibility scan per
// writing system. The former combined 4-locale scenario could time out midway
// through axe, obscuring the locale responsible for a failure.
for (const [locale, languageTag] of [
  ['ja', 'ja'],
  ['ko', 'ko'],
  ['hi', 'hi'],
  ['zh-hans', 'zh-Hans'],
]) {
  test(`${locale} Learn guide remains readable on mobile @pr-smoke`, async ({ page }) => {
    test.setTimeout(45_000);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`/${locale}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', languageTag);
    const heroLearn = page.locator('.gallery-hero__learn');
    await expect(heroLearn).toBeVisible();
    await expect(heroLearn).toHaveAttribute('href', `/${locale}/learn/`);
    await heroLearn.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/learn/$`));
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
    await expect(page.locator('.learn-topics[aria-labelledby="learn-topics"] .learn-topic')).toHaveCount(5);
    await expect(page.locator('.learn-hero h1')).not.toHaveText('Perception, explained.');
    await page.locator('.learn-topic [data-sense6-route="color-blindness-guide"]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/color-blindness-guide/$`));
    await expect(page.locator('.learn-article__body section')).toHaveCount(4);
    await expect(page.locator('.learn-references li')).toHaveCount(3);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${locale}/color-blindness-guide/`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
    const schema = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts
          .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
          .find((entry) => entry['@type'] === 'Article'),
      );
    expect(schema.inLanguage).toBe(languageTag);
    expect(schema.datePublished).toBe('2026-10-11');
    expect(schema.citation.length).toBeGreaterThanOrEqual(2);
    await expect(page.locator('.learn-answer [data-learn-early-experiment]')).toHaveAttribute(
      'href',
      `/${locale}/color-blindness/`,
    );
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `${locale} must not overflow a narrow viewport`).toBe(dimensions.viewport);
    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(accessibility.violations, `${locale} accessibility`).toEqual([]);
    await page.locator('.learn-answer [data-learn-early-experiment]').click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/color-blindness/$`));
  });
}

test('switching among all twelve published languages keeps the current research guide @pr-smoke', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium',
    'The mobile path is exercised in the locale-specific smoke suite',
  );
  await page.goto('/en/tetrachromacy-guide/');
  for (const { code, languageTag } of LOCALES) {
    await page.locator('[data-locale-select]').selectOption(code);
    await expect(page).toHaveURL(new RegExp(`/${code}/tetrachromacy-guide/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', languageTag);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${code}/tetrachromacy-guide/`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LOCALES.length);
  }
});

test('all Learn pages remain readable and accessible at a narrow viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Full Learn page accessibility covered in Chromium');
  await page.setViewportSize({ width: 320, height: 568 });
  for (const route of LEARN_ROUTES) {
    await page.goto(`/en/${route}/`);
    await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', route);
    await expect(page.locator('main h1')).toBeVisible();
    if (route !== 'learn') {
      await expect(page.getByRole('heading', { level: 2, name: 'Short answer' })).toBeVisible();
      const reading = await page.locator('.learn-article__body').evaluate((body) => {
        const text = body.querySelector('p');
        const style = getComputedStyle(text);
        return { fontSize: parseFloat(style.fontSize), lineHeight: parseFloat(style.lineHeight) };
      });
      expect(reading.fontSize).toBeGreaterThanOrEqual(16);
      expect(reading.lineHeight / reading.fontSize).toBeGreaterThanOrEqual(1.6);
    }
    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(accessibility.violations, route).toEqual([]);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `${route} should not scroll horizontally`).toBe(dimensions.viewport);
  }
});

test('Learn navigation updates Article identity and retires claims when returning to a gallery', async ({
  page,
}) => {
  await page.goto('/en/');
  await page.locator('.gallery-learn [data-sense6-route="tetrachromacy-guide"]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'tetrachromacy-guide');
  const article = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
        .find((entry) => entry['@type'] === 'Article'),
    );
  expect(article.inLanguage).toBe('en');
  expect(article.url).toBe('https://sense6.net/en/tetrachromacy-guide/');
  expect(article.dateModified).toBe(learnMetadata('tetrachromacy-guide').dateModified);
  await expect(page.locator('.learn-hero time')).toHaveAttribute(
    'datetime',
    learnPage('tetrachromacy-guide').dateModified,
  );
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(LEARN_PUBLISHED_LOCALES.length);
  await expect(page.locator('link[rel="alternate"][hreflang="it"]')).toHaveAttribute(
    'href',
    'https://sense6.net/it/tetrachromacy-guide/',
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await page.locator('.learn-breadcrumb [data-sense6-route=""]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'gallery');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://sense6.net/en/');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  const claims = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .flatMap((script) => JSON.parse(script.textContent)['@graph'] ?? [])
        .filter((entry) => ['Article', 'CollectionPage'].includes(entry['@type'])),
    );
  expect(claims).toEqual([]);
});

test('social preview language stays aligned with client-side Learn navigation @pr-smoke', async ({
  page,
}) => {
  await page.goto('/en/learn/');
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
  const previewLocale = page.locator('meta[property="og:locale"]');
  await expect(previewLocale).toHaveCount(1);
  await expect(previewLocale).toHaveAttribute('content', 'en_US');

  for (const [code, htmlLanguage, socialLanguage] of [
    ['it', 'it', 'it_IT'],
    ['pt-br', 'pt-BR', 'pt_BR'],
    ['ar', 'ar', 'ar_AR'],
    ['zh-hans', 'zh-Hans', 'zh_CN'],
    ['en', 'en', 'en_US'],
  ]) {
    await page.locator('[data-locale-select]').selectOption(code);
    await expect(page).toHaveURL(new RegExp(`/${code}/learn/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', htmlLanguage);
    await expect(previewLocale).toHaveAttribute('content', socialLanguage);
    await expect(previewLocale).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://sense6.net/${code}/learn/`,
    );
  }
});
