import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const QUICK = {
  illusioni: {
    timing: { fixationMs: 10, exposureMs: 40, feedbackMs: 10 },
    config: { trials: 4, checks: 1, minimumChecksCorrect: 2 },
  },
};

async function openRun(page, path = '/en/illusioni/') {
  await page.addInitScript((configuration) => {
    window.__SENSE6_TEST_CONFIG__ = configuration;
    // Read each picture while it is on screen, as a visitor would.
    new MutationObserver(() => {
      const stage = document.querySelector('[data-il-picture][data-phase="picture"]');
      if (!stage) return;
      const shapes = [...stage.querySelectorAll('.il-shape')];
      window.__larger = shapes.length
        ? shapes
            .map((shape) => {
              const box = shape.getBoundingClientRect();
              return { x: box.x, size: box.height };
            })
            .sort((a, b) => b.size - a.size)[0].x >
          stage.getBoundingClientRect().x + stage.getBoundingClientRect().width / 2
          ? 'right'
          : 'left'
        : null;
    }).observe(document, { subtree: true, childList: true, attributes: true });
  }, QUICK);
  await page.goto(path);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'illusioni');
  await page.locator('[data-action="il-setup"]').first().click();
  await page.locator('[data-action="il-start"]').click();
}

/** Answer every picture with the side that really was larger. */
async function finishRun(page, answer = (larger) => larger) {
  const results = page.locator('.il-results');
  const open = page.locator('[data-il-answer="left"]:enabled');
  for (let guard = 0; guard < 40; guard += 1) {
    await expect(open.or(results)).toBeVisible();
    if (await results.isVisible()) return;
    const side = answer(await page.evaluate(() => window.__larger));
    await page.locator(`[data-il-answer="${side}"]`).click();
  }
  throw new Error('The run did not finish');
}

test('Illusioni runs from the landing page to a saved result with the trick removed @pr-smoke', async ({
  page,
}) => {
  await openRun(page);
  await finishRun(page);

  await expect(page.locator('.il-results')).toHaveAttribute('data-il-usable', 'true');
  await expect(page.locator('[data-il-card]')).toHaveCount(2);
  const card = page.locator('[data-il-card="rings"]');
  const sizes = await card
    .locator('.il-shape')
    .evaluateAll((shapes) => shapes.map((shape) => shape.getBoundingClientRect().width));
  expect(Math.abs(sizes[0] - sizes[1])).toBeLessThan(0.1);
  await expect(card.locator('.il-context')).toHaveCount(14);
  await card.getByRole('button', { name: 'Remove the surroundings' }).click();
  await expect(card.locator('.il-context')).toHaveCount(0);
  await expect(card.getByRole('button', { name: 'Show the surroundings' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const entry = await page.evaluate(() =>
    Object.values(localStorage)
      .flatMap((value) => {
        try {
          return JSON.parse(value).entries ?? [];
        } catch {
          return [];
        }
      })
      .find(({ examId }) => examId === 'illusioni'),
  );
  expect(entry.measurements.map(({ id }) => id)).toEqual(['rings-strength', 'corridor-strength']);
  await page.locator('[data-action="il-journal"]').click();
  await expect(page).toHaveURL(/\/en\/journal\/$/);
  await expect(page.locator('main')).toContainText('Circles among circles');
});

test('missed plain pictures give an inconclusive result without numbers', async ({ page }) => {
  await openRun(page);
  let picture = 0;
  await finishRun(page, (larger) => {
    picture += 1;
    // Practice repeats until correct, so only the measured run is answered wrongly.
    if (picture <= 2) return larger;
    return larger === 'left' ? 'right' : 'left';
  });
  await expect(page.locator('.il-results')).toHaveAttribute('data-il-usable', 'false');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This run was inconclusive.');
  await expect(page.locator('.il-card__value')).toHaveCount(0);
  await expect(page.locator('[data-action="il-copy"]')).toHaveCount(0);
  await expect(page.locator('[data-action="il-journal"]')).toBeVisible();
  await expect(page.locator('main [role="alert"]')).toHaveCount(0);
});

test('answers wait for the picture, and arrow keys answer once it is gone', async ({ page }) => {
  await openRun(page);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.trial-count')).toHaveText('1 / 2');
  await expect(page.locator('[data-il-answer="left"]')).toBeEnabled();
  await expect(page.locator('[data-il-picture] svg')).toHaveCount(0);
  const larger = await page.evaluate(() => window.__larger);
  await page.keyboard.press(larger === 'left' ? 'ArrowLeft' : 'ArrowRight');
  await expect(page.locator('.trial-count')).toHaveText('2 / 2');
});

test('leaving the page pauses the run and shows the same picture number again', async ({ page }) => {
  await openRun(page);
  await expect(page.locator('[data-il-answer="left"]')).toBeEnabled();
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  });
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible();
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.locator('.trial-count')).toHaveText('1 / 2');
});

test('the picture and both answers fit small screens, also right to left', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'Uses explicit viewport geometry');
  for (const [path, width, height] of [
    ['/en/illusioni/', 320, 568],
    ['/ar/illusioni/', 390, 664],
    ['/de/illusioni/', 844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await openRun(page, path);
    await expect(page.locator('[data-il-answer="left"]')).toBeEnabled();
    await expect(page.locator('[data-il-answer="right"]')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('[data-il-picture]')).toBeInViewport({ ratio: 1 });
    const [left, right] = await page
      .locator('[data-il-answer]')
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().x));
    expect(left).toBeLessThan(right);
    page.once('dialog', (dialog) => dialog.accept());
  }
});
