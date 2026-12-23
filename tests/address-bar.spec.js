import { expect, test } from '@playwright/test';

/**
 * Playwright cannot show a phone's address bar, and `setViewportSize` also
 * changes `100svh`. Report the heights a browser reports while the bar moves:
 * both live heights change, the small viewport does not.
 */
async function moveAddressBar(page, change) {
  await page.evaluate((pixels) => {
    const height = window.innerHeight + pixels;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, value: height });
    window.dispatchEvent(new Event('resize'));
    window.visualViewport.dispatchEvent(new Event('resize'));
  }, change);
}

test('a phone address bar does not end a Screen Colour Lab run @pr-smoke', async ({ page }) => {
  await page.goto('/en/tetracromia/');
  await page.locator('[data-action="setup"]').first().click();
  await page.locator('#screen-ready').check();
  await page.locator('[data-action="start"]').click();
  for (let answered = 0; answered < 3; answered += 1) {
    await page.locator('[data-choice="0"]').click();
  }
  await expect(page.locator('.trial-count')).toContainText('04');
  await moveAddressBar(page, 56);
  await moveAddressBar(page, -56);
  await page.locator('[data-choice="0"]').click();
  await expect(page.locator('.trial-count')).toContainText('05');
  await expect(page.locator('[data-tetracromia-invalidation]')).toHaveCount(0);
});

test('a phone address bar does not end a Daltonia run', async ({ page }) => {
  await page.goto('/en/color-blindness/');
  await page.locator('[data-action="cb-setup"]').click();
  await page.locator('#cb-ready').check();
  await page.locator('#cb-start').click();
  for (const direction of ['right', 'up']) {
    await page.locator(`[data-orientation="${direction}"]`).click();
    await page.locator('[data-action="cb-practice-next"]').click();
  }
  await expect(page.locator('[data-measurement-active]')).toBeVisible();
  await moveAddressBar(page, -56);
  await page.locator('[data-orientation="unseen"]').click();
  await expect(page.locator('[data-measurement-active]')).toBeVisible();
  await expect(page.locator('[data-invalidated-by]')).toHaveCount(0);
});

for (const route of ['tetracromia', 'color-blindness', 'riflessi', 'udito', 'acutezza', 'illusioni']) {
  test(`${route} shows its start button without scrolling on a laptop`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Layout is measured once');
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`/en/${route}/`);
      await expect(page.locator('main .ui-button--lg').first()).toBeInViewport({ ratio: 1 });
    }
  });
}
