import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-08: Alert System', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
    // Clear alerts from previous runs
    await page.evaluate(() => localStorage.removeItem('tv-alerts'));
    await page.reload();
    await waitForChartLoad(page);
  });

  test('TS-08-01: Empty alert state', async ({ page }) => {
    // Alert panel header visible
    await expect(page.getByText('Alerts')).toBeVisible();

    // "No alerts set" message
    await expect(page.getByText('No alerts set')).toBeVisible();
  });

  test('TS-08-02: Open create alert dialog', async ({ page }) => {
    // Click + button in alerts header
    // The Alerts header is below watchlist, find its + button
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    // Modal should open
    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Create Alert')).toBeVisible();

    // Symbol auto-populated
    await expect(modal.getByText('BTCUSDT')).toBeVisible();

    // Condition buttons
    await expect(modal.getByText('Above')).toBeVisible();
    await expect(modal.getByText('Below')).toBeVisible();
    await expect(modal.getByText('Cross')).toBeVisible();

    // Price input
    await expect(modal.locator('input[type="number"]')).toBeVisible();

    // Message input
    await expect(modal.locator('input[placeholder="Alert message..."]')).toBeVisible();

    // Create button
    await expect(modal.locator('button:has-text("Create Alert")')).toBeVisible();
  });

  test('TS-08-03: Create a price alert', async ({ page }) => {
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');

    // Select "Below" condition
    await modal.getByText('Below').click();

    // Enter price
    await modal.locator('input[type="number"]').fill('50000');

    // Enter message
    await modal.locator('input[placeholder="Alert message..."]').fill('BTC dropped');

    // Click Create Alert
    await modal.locator('button:has-text("Create Alert")').last().click();

    // Modal should close
    await expect(modal).toBeHidden();

    // Alert should appear in the panel
    await expect(page.getByText('BTCUSDT')).toBeVisible();
    await expect(page.getByText('below 50000')).toBeVisible();

    // "No alerts set" should be gone
    await expect(page.getByText('No alerts set')).toBeHidden();

    // Verify localStorage
    const stored = await page.evaluate(() => localStorage.getItem('tv-alerts'));
    expect(stored).not.toBeNull();
    if (stored) {
      const parsed = JSON.parse(stored);
      expect(parsed.length).toBe(1);
      expect(parsed[0].condition).toBe('below');
      expect(parsed[0].price).toBe(50000);
    }
  });

  test('TS-08-04: Create alert without message', async ({ page }) => {
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');

    // Keep "Above" condition (default)
    await modal.locator('input[type="number"]').fill('100000');
    // Leave message empty
    await modal.locator('button:has-text("Create Alert")').last().click();

    // Modal should close — alert created
    await expect(modal).toBeHidden();
    await expect(page.getByText('above 100000')).toBeVisible();
  });

  test('TS-08-05: Reject invalid price', async ({ page }) => {
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');

    // Leave price empty and click Create
    await modal.locator('button:has-text("Create Alert")').last().click();

    // Modal should stay open (validation failed)
    await expect(modal).toBeVisible();

    // Try with 0
    await modal.locator('input[type="number"]').fill('0');
    await modal.locator('button:has-text("Create Alert")').last().click();

    // Modal should still be open
    await expect(modal).toBeVisible();
  });

  test('TS-08-06: Remove an alert', async ({ page }) => {
    // Create an alert first
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');
    await modal.locator('input[type="number"]').fill('50000');
    await modal.locator('button:has-text("Create Alert")').last().click();
    await expect(modal).toBeHidden();

    // Click × to remove the alert
    await alertSection.locator('button:has-text("×")').first().click();

    // "No alerts set" should reappear
    await expect(page.getByText('No alerts set')).toBeVisible();
  });

  test('TS-08-07: Close alert dialog with Escape', async ({ page }) => {
    const alertSection = page.locator('div.border-t').filter({ hasText: 'Alerts' });
    await alertSection.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });
});
