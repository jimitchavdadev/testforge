import { test, expect } from '@playwright/test';

test('TestForge detects flaky tests and ingests CI result', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'TestForge' })).toBeVisible();
  await expect(page.getByText('Flaky Tests & Failure Clusters')).toBeVisible();

  await page.getByRole('button', { name: 'Record CI Result' }).click();
  await expect(page.getByText('CI result ingested for e2e/payment.spec.ts (PASS).')).toBeVisible();
});
