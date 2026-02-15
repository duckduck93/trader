import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-11: Responsive & Layout', () => {
  test('TS-11-01: Layout structure integrity at 1920x1080', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await waitForChartLoad(page);

    // Header spans full width
    const header = page.locator('header');
    const headerBox = await header.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.width).toBeGreaterThan(1900);

    // Drawing toolbar on left (~40px wide)
    const drawingToolbar = page.locator('aside').first();
    const toolbarBox = await drawingToolbar.boundingBox();
    expect(toolbarBox).not.toBeNull();
    expect(toolbarBox!.width).toBeLessThanOrEqual(50);

    // Watchlist sidebar on right (~240px wide)
    const watchlistPanel = page.locator('aside').nth(1);
    const watchlistBox = await watchlistPanel.boundingBox();
    expect(watchlistBox).not.toBeNull();
    expect(watchlistBox!.width).toBeGreaterThanOrEqual(200);
    expect(watchlistBox!.width).toBeLessThanOrEqual(280);

    // Chart canvas fills center space
    const canvas = page.locator('canvas').first();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox).not.toBeNull();
    expect(canvasBox!.width).toBeGreaterThan(1400); // Most of remaining space
  });

  test('TS-11-02: Chart resizes on window resize', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await waitForChartLoad(page);

    // Get initial canvas size
    const canvas = page.locator('canvas').first();
    const initialBox = await canvas.boundingBox();
    expect(initialBox).not.toBeNull();

    // Resize viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(500); // Wait for resize observer

    // Canvas should have resized
    const resizedBox = await canvas.boundingBox();
    expect(resizedBox).not.toBeNull();
    expect(resizedBox!.width).toBeLessThan(initialBox!.width);
  });
});
