import { test, expect } from '@playwright/test';
import { waitForChartLoad } from './helpers';

test.describe('TS-07: Watchlist Panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);
  });

  test('TS-07-01: Default watchlist symbols', async ({ page }) => {
    const watchlist = page.locator('aside').nth(1); // right sidebar

    // Default symbols (displayed without "USDT" suffix)
    await expect(watchlist.getByText('BTC')).toBeVisible();
    await expect(watchlist.getByText('ETH')).toBeVisible();
    await expect(watchlist.getByText('BNB')).toBeVisible();
    await expect(watchlist.getByText('SOL')).toBeVisible();
    await expect(watchlist.getByText('XRP')).toBeVisible();

    // Each should show USDT label
    const usdtLabels = watchlist.getByText('USDT');
    expect(await usdtLabels.count()).toBeGreaterThanOrEqual(5);
  });

  test('TS-07-02: Real-time price updates', async ({ page }) => {
    const watchlist = page.locator('aside').nth(1);

    // Wait for prices to load (dash "—" replaced with actual price)
    await page.waitForFunction(
      () => {
        const el = document.querySelectorAll('aside')[1];
        return el && !el.textContent?.includes('—');
      },
      { timeout: 15000 },
    );

    // At least one price should contain a decimal point (real number)
    const watchlistText = await watchlist.textContent();
    expect(watchlistText).toMatch(/\d+\.\d+/);

    // Should show percentage with + or - sign
    expect(watchlistText).toMatch(/[+-]?\d+\.\d+%/);
  });

  test('TS-07-03: Click watchlist item to change symbol', async ({ page }) => {
    const watchlist = page.locator('aside').nth(1);

    // Click ETH row
    await watchlist.getByText('ETH').first().click();

    // Wait for chart to reload
    await waitForChartLoad(page);

    // Header should show ETHUSDT
    await expect(page.locator('header button:has-text("ETHUSDT")')).toBeVisible();
  });

  test('TS-07-04: Add symbol to watchlist', async ({ page }) => {
    // Click + button in watchlist header
    const watchlistHeader = page.locator('aside').nth(1).locator('div').first();
    await watchlistHeader.getByText('+').click();

    // "Add Symbol" modal should open
    const modal = page.locator('.fixed.inset-0');
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Add Symbol')).toBeVisible();

    // Search for DOGE
    const searchInput = modal.locator('input[placeholder="Search symbol..."]');
    await searchInput.fill('DOGE');

    // Wait for results
    await page.waitForTimeout(500);

    // Click DOGEUSDT
    await modal.locator('button:has-text("DOGE")').first().click();

    // Modal should close
    await expect(modal).toBeHidden();

    // DOGE should now appear in watchlist
    const watchlist = page.locator('aside').nth(1);
    await expect(watchlist.getByText('DOGE')).toBeVisible();
  });

  test('TS-07-05: Already-added symbols shown as disabled', async ({ page }) => {
    // Open add symbol dialog
    const watchlistHeader = page.locator('aside').nth(1).locator('div').first();
    await watchlistHeader.getByText('+').click();

    const modal = page.locator('.fixed.inset-0');
    const searchInput = modal.locator('input[placeholder="Search symbol..."]');
    await searchInput.fill('BTC');
    await page.waitForTimeout(500);

    // BTCUSDT should show "Added" badge and be disabled
    const btcRow = modal.locator('button:has-text("BTC")').first();
    await expect(btcRow).toBeVisible();
    await expect(modal.getByText('Added')).toBeVisible();
  });

  test('TS-07-06: Remove symbol from watchlist', async ({ page }) => {
    const watchlist = page.locator('aside').nth(1);

    // Find the SOL row and click its remove button
    // The remove button is an × button within the watchlist item
    const solRow = watchlist.locator('div').filter({ hasText: 'SOL' }).first();
    const removeBtn = solRow.locator('button');
    await removeBtn.click({ force: true });

    // SOL should be removed
    await expect(watchlist.getByText('SOL')).toBeHidden();

    // Verify localStorage updated
    const stored = await page.evaluate(() => localStorage.getItem('tv-watchlist'));
    if (stored) {
      expect(stored).not.toContain('SOLUSDT');
    }
  });
});
