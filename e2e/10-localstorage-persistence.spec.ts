import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-10: localStorage Persistence', () => {
  test('TS-10-01: Watchlist persists on reload', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Add DOGEUSDT to watchlist
    const watchlistHeader = page.locator('aside').nth(1).locator('div').first();
    await watchlistHeader.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');
    await modal.locator('input[placeholder="Search symbol..."]').fill('DOGE');
    await page.waitForTimeout(500);
    await modal.locator('button:has-text("DOGE")').first().click();
    await expect(modal).toBeHidden();

    // Verify DOGE is in watchlist
    const watchlist = page.locator('aside').nth(1);
    await expect(watchlist.getByText('DOGE')).toBeVisible();

    // Reload
    await page.reload();
    await waitForChartLoad(page);

    // DOGE should still be in watchlist
    const watchlistAfter = page.locator('aside').nth(1);
    await expect(watchlistAfter.getByText('DOGE')).toBeVisible();
  });

  test('TS-10-02: Alerts persist on reload', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Clear old alerts
    await page.evaluate(() => localStorage.removeItem('tv-alerts'));
    await page.reload();
    await waitForChartLoad(page);

    // Create an alert
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');
    await modal.locator('input[type="number"]').fill('99999');
    await modal.locator('button:has-text("Create Alert")').last().click();
    await expect(modal).toBeHidden();

    // Verify alert exists
    await expect(page.getByText('above 99999')).toBeVisible();

    // Reload
    await page.reload();
    await waitForChartLoad(page);

    // Alert should persist
    await expect(page.getByText('above 99999')).toBeVisible();
  });

  test('TS-10-03: Drawings persist on reload', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Clear old drawings
    await page.evaluate(() => localStorage.removeItem('tv-drawings'));

    // Draw a horizontal line
    const toolbar = page.locator('aside').first();
    await toolbar.getByText('―').click();

    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    }
    await page.waitForTimeout(500);

    // Verify drawing in localStorage
    const drawingsBefore = await page.evaluate(() => localStorage.getItem('tv-drawings'));
    expect(drawingsBefore).not.toBeNull();

    // Reload
    await page.reload();
    await waitForChartLoad(page);

    // Drawings should persist in localStorage
    const drawingsAfter = await page.evaluate(() => localStorage.getItem('tv-drawings'));
    expect(drawingsAfter).not.toBeNull();
    if (drawingsAfter) {
      const parsed = JSON.parse(drawingsAfter);
      expect(parsed.length).toBeGreaterThanOrEqual(1);
    }
  });

  test('TS-10-04: Theme persists on reload', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Switch to light theme
    const themeButton = page.locator('header button').last();
    await themeButton.click();

    // Verify localStorage
    const themeBefore = await page.evaluate(() => localStorage.getItem('tv-theme'));
    expect(themeBefore).toBe('light');

    // Reload
    await page.reload();
    await waitForChartLoad(page);

    // Theme should persist
    const themeAfter = await page.evaluate(() => localStorage.getItem('tv-theme'));
    expect(themeAfter).toBe('light');
  });
});
