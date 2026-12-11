import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const path = '/en/colour-context-explorer/';

async function expectEqualPatches(page) {
  const colours = await page
    .locator('[data-colour-patch]')
    .evaluateAll((patches) => patches.map((patch) => getComputedStyle(patch).backgroundColor));
  expect(colours).toEqual(['rgb(128, 128, 128)', 'rgb(128, 128, 128)']);
}

test('colour context keeps targets equal through keyboard controls, comparison and reset @pr-smoke', async ({
  page,
}) => {
  await page.goto(`${path}?metrics=off`);
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'colour-context-explorer');
  const slider = page.getByRole('slider', { name: 'Surround A grey value' });
  await expectEqualPatches(page);
  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('255');
  await expect(slider).toBeFocused();
  await expect(page.locator('[data-colour-surround="a"]')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await expectEqualPatches(page);

  await page.getByRole('radio', { name: 'Remove surrounds', exact: true }).check();
  await expect(slider).toBeDisabled();
  for (const id of ['a', 'b'])
    await expect(page.locator(`[data-colour-surround="${id}"]`)).toHaveCSS(
      'background-color',
      'rgb(224, 224, 224)',
    );
  await expectEqualPatches(page);
  await page.getByRole('radio', { name: 'Bring patches together', exact: true }).check();
  const a = await page.locator('[data-colour-patch="a"]').boundingBox();
  const b = await page.locator('[data-colour-patch="b"]').boundingBox();
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(a.x + a.width).toBeCloseTo(b.x, 1);
  expect(a.y).toBeCloseTo(b.y, 1);
  await expectEqualPatches(page);
  await page.getByRole('checkbox', { name: 'Reveal encoded values' }).check();
  await expect(page.locator('[data-colour-values]')).toBeVisible();
  await expect(page.locator('[data-colour-values]')).toContainText('rgb(128 128 128)');
  await expect(page.locator('[data-colour-surround-values]')).toContainText('rgb(224 224 224)');

  await page.getByRole('radio', { name: 'Show surrounds', exact: true }).check();
  await expect(slider).toHaveValue('255');
  await expect(slider).toBeEnabled();
  await expect(page.locator('[data-colour-surround="a"]')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(page.getByRole('button', { name: 'Reset example' })).toBeFocused();
  await expect(slider).toHaveValue('48');
  await expect(page.getByRole('slider', { name: 'Surround B grey value' })).toHaveValue('208');
  await expect(page.getByRole('radio', { name: 'Show surrounds', exact: true })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Reveal encoded values' })).not.toBeChecked();
  await expect(page.locator('[data-colour-values]')).toBeHidden();
  await expectEqualPatches(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('colour comparison fits a compact phone with labelled touch targets @pr-smoke', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(`${path}?metrics=off`);
  await expect(page.getByRole('radio', { name: 'Bring patches together', exact: true })).toBeEnabled();
  await page.getByRole('radio', { name: 'Bring patches together', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Reveal encoded values' }).check();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  for (const label of await page.locator('.colour-context__views label').all()) {
    expect((await label.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  for (const patch of await page.locator('[data-colour-patch]').all()) {
    const box = await patch.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(56);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
});

test('explorer state remains ephemeral and its handlers retire when navigating away @pr-smoke', async ({
  page,
}) => {
  const writes = [];
  page.on('request', (request) => {
    if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.url());
  });
  await page.goto(`${path}?metrics=off`);
  await expect(page.getByRole('slider', { name: 'Surround A grey value' })).toBeEnabled();
  const storage = () => page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } }));
  const before = await storage();
  await page.getByRole('slider', { name: 'Surround A grey value' }).focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await page.getByRole('checkbox', { name: 'Reveal encoded values' }).check();
  expect(await storage()).toEqual(before);
  expect(writes).toEqual([]);

  const retired = await page.locator('[data-sense6-view="colour-context-explorer"]').elementHandle();
  await page.locator('.colour-context__breadcrumb [data-sense6-route="learn"]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-sense6-hydrated', 'learn');
  const retiredColours = await retired.evaluate((root) => {
    const control = root.querySelector('[data-colour-control="a"]');
    const surround = root.querySelector('[data-colour-surround="a"]');
    const before = surround.style.backgroundColor;
    control.value = '120';
    control.dispatchEvent(new Event('input', { bubbles: true }));
    return { before, after: surround.style.backgroundColor };
  });
  expect(retiredColours.after).toBe(retiredColours.before);
  await page.goBack();
  await expect(page.getByRole('slider', { name: 'Surround A grey value' })).toHaveValue('48');
  await expect(page.getByRole('checkbox', { name: 'Reveal encoded values' })).not.toBeChecked();
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://sense6.net${path}`);
});
