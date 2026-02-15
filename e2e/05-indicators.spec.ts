import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-05: Indicator System', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
  });

  test('TS-05-01: Open indicator modal', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    // Modal should be visible
    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();

    // Title
    await expect(modal.getByText('Indicators', { exact: false })).toBeVisible();

    // Search input
    await expect(modal.locator('input[placeholder="Search indicators..."]')).toBeVisible();

    // Available indicators
    for (const name of ['SMA', 'EMA', 'RSI', 'MACD', 'Bollinger Bands', 'VWAP']) {
      await expect(modal.getByText(name)).toBeVisible();
    }
  });

  test('TS-05-02: Search indicators', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');
    const searchInput = modal.locator('input[placeholder="Search indicators..."]');
    await searchInput.fill('MA');

    // Should show SMA, EMA, MACD (contain "MA")
    await expect(modal.getByText('SMA')).toBeVisible();
    await expect(modal.getByText('EMA')).toBeVisible();
    await expect(modal.getByText('MACD')).toBeVisible();

    // RSI should be hidden (doesn't contain "MA")
    await expect(modal.locator('button:has-text("RSI")')).toBeHidden();
  });

  test('TS-05-03: Add overlay indicator (SMA)', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');

    // Click SMA to add it
    await modal.locator('button:has-text("SMA")').first().click();

    // Active section should appear with SMA
    await expect(modal.getByText('Active')).toBeVisible();
    await expect(modal.getByText('(20)')).toBeVisible(); // default SMA period
  });

  test('TS-05-04: Add pane indicator (RSI)', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');
    await modal.locator('button:has-text("RSI")').first().click();

    // RSI should appear in Active list
    await expect(modal.getByText('Active')).toBeVisible();
    await expect(modal.getByText('(14)')).toBeVisible(); // default RSI period

    // Close modal
    await page.keyboard.press('Escape');

    // Indicator pane should appear below chart
    // (IndicatorPane renders a new canvas)
    const canvases = page.locator('canvas');
    expect(await canvases.count()).toBeGreaterThanOrEqual(2);
  });

  test('TS-05-05: Add multiple indicators', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');

    // Add SMA
    await modal.locator('button:has-text("SMA")').first().click();
    // Add EMA
    await modal.locator('button:has-text("EMA")').first().click();
    // Add MACD
    await modal.locator('button:has-text("MACD")').first().click();

    // Should show 3 items in Active section
    await expect(modal.getByText('Active')).toBeVisible();

    // Close and verify pane indicator (MACD creates a pane)
    await page.keyboard.press('Escape');
    const canvases = page.locator('canvas');
    expect(await canvases.count()).toBeGreaterThanOrEqual(2);
  });

  test('TS-05-06: Remove indicator', async ({ page }) => {
    // Add SMA first
    await page.locator('header button:has-text("Indicators")').click();
    const modal = page.locator('.fixed.inset-0');
    await modal.locator('button:has-text("SMA")').first().click();
    await expect(modal.getByText('(20)')).toBeVisible();

    // Click remove button (× next to SMA in Active list)
    const activeSection = modal.locator('div:has(> .mb-1:has-text("Active"))');
    await activeSection.locator('button:has-text("×")').click();

    // Active section should disappear (no indicators)
    await expect(modal.getByText('Active')).toBeHidden();
  });

  test('TS-05-07: Close indicator modal with Escape', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('TS-05-08: Close indicator modal by clicking overlay', async ({ page }) => {
    await page.locator('header button:has-text("Indicators")').click();

    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();

    // Click the dark overlay (bg-black/50)
    await modal.locator('.absolute.inset-0.bg-black\\/50').click({ force: true });
    await expect(modal).toBeHidden();
  });
});
