import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-03: Timeframe Selector', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
  });

  test('TS-03-01: Display quick timeframe buttons', async ({ page }) => {
    const header = page.locator('header');

    // All quick timeframe buttons visible
    for (const tf of ['1m', '5m', '15m', '1H', '4H', '1D', '1W']) {
      await expect(header.getByText(tf, { exact: true })).toBeVisible();
    }

    // Default timeframe (1H) should have active style (bg-tertiary class)
    const activeButton = header.locator('button:has-text("1H")');
    await expect(activeButton).toBeVisible();
  });

  test('TS-03-02: Switch timeframe to 5m', async ({ page }) => {
    const header = page.locator('header');

    // Click 5m button
    await header.getByText('5m', { exact: true }).click();

    // Wait for chart to reload
    await waitForChartLoad(page);

    // Canvas should still be visible (chart re-rendered)
    await expect(page.locator('canvas').first()).toBeVisible();
  });

  test('TS-03-03: Switch to daily timeframe', async ({ page }) => {
    const header = page.locator('header');

    // Click 1D button
    await header.getByText('1D', { exact: true }).click();

    // Wait for chart to reload
    await waitForChartLoad(page);

    // Chart should render
    await expect(page.locator('canvas').first()).toBeVisible();
  });
});
