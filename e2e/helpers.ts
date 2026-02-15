import { type Page } from '@playwright/test';

/** Wait for the chart canvas to render (loading overlay disappears) */
export async function waitForChartLoad(page: Page) {
  // Wait for "Loading..." to disappear
  await page.waitForFunction(
    () => !document.body.textContent?.includes('Loading...'),
    { timeout: 15000 },
  );
  // Give chart a moment to render
  await page.waitForTimeout(1000);
}

/** Clear all localStorage before a test */
export async function clearLocalStorage(page: Page) {
  await page.evaluate(() => localStorage.clear());
}

/** Get a value from localStorage */
export async function getLocalStorageItem(page: Page, key: string) {
  return page.evaluate((k) => localStorage.getItem(k), key);
}

/** Wait for WebSocket data to start streaming (watchlist prices appear) */
export async function waitForWatchlistPrices(page: Page) {
  // Wait until at least one price is not "—"
  await page.waitForFunction(
    () => {
      const items = document.querySelectorAll('aside .text-xs');
      for (const item of items) {
        const text = item.textContent || '';
        if (text.includes('.') && !text.includes('—')) return true;
      }
      return false;
    },
    { timeout: 15000 },
  );
}
