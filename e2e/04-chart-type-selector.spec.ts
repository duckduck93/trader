import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-04: Chart Type Selector', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
  });

  test('TS-04-01: Open chart type dropdown', async ({ page }) => {
    // Click chart type button (shows "Candles" by default)
    await page.locator('header button:has-text("Candles")').click();

    // Dropdown should show all chart types
    const dropdown = page.locator('.absolute.top-full');
    await expect(dropdown).toBeVisible();
    await expect(dropdown.getByText('Candles')).toBeVisible();
    await expect(dropdown.getByText('Line')).toBeVisible();
    await expect(dropdown.getByText('Area')).toBeVisible();
    await expect(dropdown.getByText('Bars')).toBeVisible();
  });

  test('TS-04-02: Switch to Line chart', async ({ page }) => {
    await page.locator('header button:has-text("Candles")').click();

    const dropdown = page.locator('.absolute.top-full');
    await dropdown.getByText('Line').click();

    // Button label should change
    await expect(page.locator('header button:has-text("Line")')).toBeVisible();

    // Chart should re-render (canvas present)
    await expect(page.locator('canvas').first()).toBeVisible();
  });

  test('TS-04-03: Switch to Area chart', async ({ page }) => {
    await page.locator('header button:has-text("Candles")').click();

    const dropdown = page.locator('.absolute.top-full');
    await dropdown.getByText('Area').click();

    await expect(page.locator('header button:has-text("Area")')).toBeVisible();
    await expect(page.locator('canvas').first()).toBeVisible();
  });

  test('TS-04-04: Switch to Bar chart', async ({ page }) => {
    await page.locator('header button:has-text("Candles")').click();

    const dropdown = page.locator('.absolute.top-full');
    await dropdown.getByText('Bars').click();

    await expect(page.locator('header button:has-text("Bars")')).toBeVisible();
    await expect(page.locator('canvas').first()).toBeVisible();
  });

  test('TS-04-05: Switch back to Candlestick', async ({ page }) => {
    // Switch to Line first
    await page.locator('header button:has-text("Candles")').click();
    await page.locator('.absolute.top-full').getByText('Line').click();
    await expect(page.locator('header button:has-text("Line")')).toBeVisible();

    // Switch back to Candles
    await page.locator('header button:has-text("Line")').click();
    await page.locator('.absolute.top-full').getByText('Candles').click();

    await expect(page.locator('header button:has-text("Candles")')).toBeVisible();
    await expect(page.locator('canvas').first()).toBeVisible();
  });
});
