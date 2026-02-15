import { test, expect } from '@playwright/test';
import { waitForChartLoad, clearLocalStorage } from './helpers';

test.describe('TS-09: Theme Toggle', () => {
  test('TS-09-01: Default theme is dark', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('tv-theme'));
    await page.reload();
    await waitForChartLoad(page);

    // Dark theme: body should have dark background
    const bgColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
    });
    // Dark theme has a dark bg-primary (e.g. #131722 or similar)
    expect(bgColor).toMatch(/#[0-3]/); // Starts with low hex values (dark color)

    // Sun icon visible (toggle to light)
    const themeButton = page.locator('header button').last();
    const svgContent = await themeButton.innerHTML();
    expect(svgContent).toContain('circle'); // Sun icon has <circle> element
  });

  test('TS-09-02: Toggle to light theme', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Click theme toggle (last button in header)
    const themeButton = page.locator('header button').last();
    await themeButton.click();

    // Should now show moon icon (path element for crescent)
    const svgContent = await themeButton.innerHTML();
    expect(svgContent).toContain('path'); // Moon icon uses <path>
    expect(svgContent).not.toContain('circle'); // No circle (that's sun)

    // Background should be light
    const bgColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
    });
    expect(bgColor).toMatch(/#[c-f]/i); // Light colors start with high hex values
  });

  test('TS-09-03: Toggle back to dark theme', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    const themeButton = page.locator('header button').last();

    // Toggle to light
    await themeButton.click();
    // Toggle back to dark
    await themeButton.click();

    // Should show sun icon again
    const svgContent = await themeButton.innerHTML();
    expect(svgContent).toContain('circle');
  });

  test('TS-09-04: Theme persists on reload', async ({ page }) => {
    await page.goto('/');
    await waitForChartLoad(page);

    // Toggle to light
    const themeButton = page.locator('header button').last();
    await themeButton.click();

    // Verify it's light
    let svgContent = await themeButton.innerHTML();
    expect(svgContent).toContain('path');

    // Reload
    await page.reload();
    await waitForChartLoad(page);

    // Should still be light (moon icon)
    const themeButtonAfter = page.locator('header button').last();
    svgContent = await themeButtonAfter.innerHTML();
    expect(svgContent).toContain('path');
    expect(svgContent).not.toContain('circle');
  });
});
