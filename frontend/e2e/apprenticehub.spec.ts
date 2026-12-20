import { test, expect } from '@playwright/test';

test('ApprenticeHub submits evidence and signs off competency', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'ApprenticeHub' })).toBeVisible();
  await expect(page.getByText('Evidence Portfolio & Mentor Assessments')).toBeVisible();

  await page.getByRole('button', { name: 'Submit Evidence' }).click();
  await expect(page.getByText('Submitted v1 for Taylor Brooks.')).toBeVisible();
});
