import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('Learn connects research, result interpretation and the existing journal @pr-smoke', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/en/learn/');
  await page.locator('#app[data-sense6-hydrated="learn"]').waitFor();
  await expect(page.locator('[aria-labelledby="learn-resources-title"] a')).toHaveCount(3);
  await page.locator('[aria-labelledby="learn-resources-title"] [data-sense6-route="research"]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'research');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://sense6.net/en/research/',
  );
  await expect(page.locator('main h1')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.locator('main [data-sense6-route="results-and-repeatability"]').first().click();
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'results-and-repeatability');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('main a[href="/en/journal/"]').first()).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.locator('[data-locale-select]').selectOption('it');
  await expect(page).toHaveURL(/\/it\/$/);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'gallery');
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
  const schema = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(schema.join('')).not.toContain('results-and-repeatability');
  expect(errors).toEqual([]);
});

test('English resources keep readable content and keyboard links at 320px @pr-smoke', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const route of ['research', 'results-and-repeatability']) {
    await page.goto(`/en/${route}/`);
    await page.locator(`#app[data-sense6-hydrated="${route}"]`).waitFor();
    await expect(page.locator('main h1')).toBeVisible();
    const geometry = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(geometry.content).toBeLessThanOrEqual(geometry.width + 1);
    const link = page.locator('main a[href="/en/learn/"]').first();
    await link.focus();
    await expect(link).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});
