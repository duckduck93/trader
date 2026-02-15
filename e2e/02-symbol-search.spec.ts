import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-02: Symbol Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
  });

  test('TS-02-01: Open symbol search dropdown', async ({ page }) => {
    // Click the symbol button
    await page.locator('header button:has-text("BTCUSDT")').click();

    // Dropdown should appear with search input
    const dropdown = page.locator('.absolute.left-0.top-full');
    await expect(dropdown).toBeVisible();

    // Search input should be auto-focused
    const searchInput = dropdown.locator('input');
    await expect(searchInput).toBeFocused();
  });

  test('TS-02-02: Search and filter symbols', async ({ page }) => {
    await page.locator('header button:has-text("BTCUSDT")').click();

    const dropdown = page.locator('.absolute.left-0.top-full');
    const searchInput = dropdown.locator('input');

    // Type search query
    await searchInput.fill('ETH');

    // Results should be filtered
    await expect(dropdown.getByText('ETH', { exact: false })).toBeVisible();
  });

  test('TS-02-03: Select a symbol changes chart', async ({ page }) => {
    await page.locator('header button:has-text("BTCUSDT")').click();

    const dropdown = page.locator('.absolute.left-0.top-full');
    const searchInput = dropdown.locator('input');
    await searchInput.fill('ETH');

    // Click ETHUSDT result (look for ETH base asset)
    await dropdown.locator('button').filter({ hasText: 'ETH' }).first().click();

    // Dropdown should close
    await expect(dropdown).toBeHidden();

    // Header should show new symbol
    await expect(page.locator('header button:has-text("ETHUSDT")')).toBeVisible();
  });

  test('TS-02-04: Close dropdown on outside click', async ({ page }) => {
    await page.locator('header button:has-text("BTCUSDT")').click();

    const dropdown = page.locator('.absolute.left-0.top-full');
    await expect(dropdown).toBeVisible();

    // Click outside (on the chart area)
    await page.locator('canvas').first().click({ force: true });

    // Dropdown should close
    await expect(dropdown).toBeHidden();
  });
});
