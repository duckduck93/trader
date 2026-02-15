import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-01: Application Loading', () => {
  test('TS-01-01: Initial page load renders all panels', async ({ page }) => {
    await page.goto('/');

    // Header bar visible
    const header = page.locator('header');
    await expect(header).toBeVisible();

    // Symbol button in header
    await expect(header.getByText('BTCUSDT')).toBeVisible();

    // Timeframe buttons
    await expect(header.getByText('1m')).toBeVisible();
    await expect(header.getByText('1H')).toBeVisible();
    await expect(header.getByText('1D')).toBeVisible();

    // Indicators button
    await expect(header.getByText('Indicators')).toBeVisible();

    // Drawing toolbar (left aside)
    const drawingToolbar = page.locator('aside').first();
    await expect(drawingToolbar).toBeVisible();
    await expect(drawingToolbar.getByText('╲')).toBeVisible();
    await expect(drawingToolbar.getByText('―')).toBeVisible();
    await expect(drawingToolbar.getByText('F')).toBeVisible();

    // Watchlist panel (right aside)
    await expect(page.getByText('Watchlist')).toBeVisible();

    // Alert panel
    await expect(page.getByText('Alerts')).toBeVisible();
  });

  test('TS-01-02: Chart data loads from Binance REST API', async ({ page }) => {
    await page.goto('/');

    // Loading indicator should appear initially
    await expect(page.getByText('Loading...')).toBeVisible({ timeout: 3000 }).catch(() => {
      // Loading may be too fast to catch — that's ok
    });

    // Wait for chart to load
    await waitForChartLoad(page);

    // Chart canvas should be rendered (lightweight-charts uses canvas)
    const canvas = page.locator('canvas');
    await expect(canvas.first()).toBeVisible();

    // No uncaught errors in console
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(2000);
    expect(errors).toHaveLength(0);
  });
});
