import { expect, test } from '@playwright/test';

test.describe('TestForge E2E', () => {
  test('full CI quality lifecycle: flakiness, clustering, ingest, persist on reload, filter, delete, responsive', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'TestForge' })).toBeVisible();
    await expect(page.getByText('Flaky Tests & Failure Clusters')).toBeVisible();

    const uniqueTest = `e2e/cart-${Date.now()}.spec.ts`;
    await page.getByLabel('Test Name').fill(uniqueTest);
    await page.getByLabel('Owner Team').fill('Checkout');
    await page.getByLabel('Run Status').selectOption('FAIL');
    await page.getByLabel('Coverage (%)').fill('91.2');
    await page.getByLabel('Error Message').fill('Playwright E2E timeout');
    await page.getByRole('button', { name: 'Record CI Result' }).click();

    await expect(page.getByText(`CI result ingested for ${uniqueTest} (FAIL).`)).toBeVisible();
    await page.reload();

    const row = page.locator('tr', { hasText: uniqueTest });
    await expect(row).toBeVisible();
    await expect(row.getByText('FAIL')).toBeVisible();

    // Filter & Delete cleanup
    await page.getByLabel('Search CI runs').fill(uniqueTest);
    await page.getByLabel('Filter by status').selectOption('FAIL');
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText(`Deleted CI run ${uniqueTest}.`)).toBeVisible();
    await page.getByLabel('Search CI runs').fill('');
    await page.getByLabel('Filter by status').selectOption('ALL');
    await page.reload();
    await expect(page.getByText('Flaky Tests & Failure Clusters')).toBeVisible();
    await expect(page.locator('tr', { hasText: uniqueTest })).toHaveCount(0);

    // Responsive viewports & screenshots
    for (const vp of [
      { name: 'desktop', width: 1280, height: 800 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'mobile', width: 375, height: 812 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await expect(page.getByRole('heading', { name: 'TestForge' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
      await page.screenshot({ path: `../test-results/screenshots/testforge-${vp.name}.png`, fullPage: true });
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('displays validation error on out-of-range coverage', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByLabel('Coverage (%)').fill('150');
    await page.getByRole('button', { name: 'Record CI Result' }).click();
    await expect(page.locator('p[role="alert"]')).toContainText('100');
    expect(pageErrors).toEqual([]);
  });
});
