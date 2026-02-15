import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-06: Drawing Tools', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
    // Clear drawings from previous runs
    await page.evaluate(() => localStorage.removeItem('tv-drawings'));
  });

  test('TS-06-01: Drawing toolbar visible with all tools', async ({ page }) => {
    const toolbar = page.locator('aside').first();
    await expect(toolbar).toBeVisible();

    // 5 drawing tool buttons
    await expect(toolbar.getByText('╲')).toBeVisible();
    await expect(toolbar.getByText('―')).toBeVisible();
    await expect(toolbar.getByText('│')).toBeVisible();
    await expect(toolbar.getByText('╱')).toBeVisible();
    await expect(toolbar.getByText('F')).toBeVisible();

    // Clear all button
    await expect(toolbar.getByText('✕')).toBeVisible();
  });

  test('TS-06-02: Activate Horizontal Line tool', async ({ page }) => {
    const toolbar = page.locator('aside').first();

    // Click Horizontal Line tool
    await toolbar.getByText('―').click();

    // Chart cursor should be crosshair
    const chartContainer = page.locator('div[style*="crosshair"]');
    await expect(chartContainer).toBeVisible();
  });

  test('TS-06-03: Draw a horizontal line', async ({ page }) => {
    const toolbar = page.locator('aside').first();

    // Activate Horizontal Line
    await toolbar.getByText('―').click();

    // Click on chart canvas
    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }

    // Wait a moment for drawing to complete
    await page.waitForTimeout(500);

    // Crosshair cursor should be gone (tool deactivated)
    await expect(page.locator('div[style*="crosshair"]')).toBeHidden();

    // Drawing should be persisted in localStorage
    const drawings = await page.evaluate(() => localStorage.getItem('tv-drawings'));
    expect(drawings).not.toBeNull();
    if (drawings) {
      const parsed = JSON.parse(drawings);
      expect(parsed.length).toBeGreaterThanOrEqual(1);
    }
  });

  test('TS-06-04: Activate Trend Line tool', async ({ page }) => {
    const toolbar = page.locator('aside').first();
    await toolbar.getByText('╲').click();

    const chartContainer = page.locator('div[style*="crosshair"]');
    await expect(chartContainer).toBeVisible();
  });

  test('TS-06-05: Draw a Fibonacci retracement (2 points)', async ({ page }) => {
    const toolbar = page.locator('aside').first();

    // Activate Fibonacci tool
    await toolbar.getByText('F').click();
    await expect(page.locator('div[style*="crosshair"]')).toBeVisible();

    // Click two points on chart
    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    if (box) {
      // First point
      await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.3);
      await page.waitForTimeout(300);
      // Second point
      await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.7);
    }

    await page.waitForTimeout(500);

    // Tool should deactivate after 2 points
    await expect(page.locator('div[style*="crosshair"]')).toBeHidden();
  });

  test('TS-06-06: Deactivate drawing tool by re-clicking', async ({ page }) => {
    const toolbar = page.locator('aside').first();

    // Activate
    await toolbar.getByText('―').click();
    await expect(page.locator('div[style*="crosshair"]')).toBeVisible();

    // Re-click same tool to deactivate
    await toolbar.getByText('―').click();
    await expect(page.locator('div[style*="crosshair"]')).toBeHidden();
  });

  test('TS-06-07: Clear all drawings', async ({ page }) => {
    const toolbar = page.locator('aside').first();

    // Draw a horizontal line first
    await toolbar.getByText('―').click();
    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    await page.waitForTimeout(500);

    // Click Clear All
    await toolbar.getByText('✕').click();

    // Drawings should be cleared from localStorage
    const drawings = await page.evaluate(() => localStorage.getItem('tv-drawings'));
    if (drawings) {
      const parsed = JSON.parse(drawings);
      expect(parsed.length).toBe(0);
    }
  });
});
