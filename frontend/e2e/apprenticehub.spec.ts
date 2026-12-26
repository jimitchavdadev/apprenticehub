import { test, expect } from '@playwright/test';

test.describe('ApprenticeHub Full End-to-End Verification', () => {
  test('submits versioned evidence, scores fail->revision then pass->sign-off, persists, checks responsive viewports, and cleans up', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'ApprenticeHub' })).toBeVisible();
    await expect(page.getByText('Evidence Portfolio & Mentor Assessments')).toBeVisible();

    const uniqueApprentice = `Taylor E2E ${Date.now()}`;
    await page.getByLabel('Apprentice Name').fill(uniqueApprentice);
    await page.getByLabel('Artifact URL').fill('https://github.com/example/webhook-v1');
    await page.getByRole('button', { name: 'Submit Evidence' }).click();
    await expect(page.getByText(`Submitted v1 for ${uniqueApprentice}.`)).toBeVisible();

    // Submit v2 to verify automatic version increment
    await page.getByLabel('Artifact URL').fill('https://github.com/example/webhook-v2');
    await page.getByRole('button', { name: 'Submit Evidence' }).click();
    await expect(page.getByText(`Submitted v2 for ${uniqueApprentice}.`)).toBeVisible();

    // Invalid URL validation test
    await page.getByLabel('Artifact URL').fill('javascript:alert(1)');
    await page.getByRole('button', { name: 'Submit Evidence' }).click();
    await expect(page.getByRole('alert')).toContainText('artifactUrl');

    // Score v2 below passScore (65 < 80) -> REVISION_NEEDED
    const v2Card = page.locator('article.sub-card', { hasText: `${uniqueApprentice} — BRIEF-API-101 (v2)` });
    await v2Card.getByLabel(/Rubric score/).fill('65');
    await v2Card.getByLabel(/Mentor feedback/).fill('Needs retry edge-case tests');
    await v2Card.getByRole('button', { name: 'Submit Assessment' }).click();
    await expect(v2Card).toContainText('REVISION_NEEDED');
    await expect(v2Card).toContainText('Needs retry edge-case tests');

    // Re-score v2 above passScore (94 >= 80) -> SIGNED_OFF
    await v2Card.getByLabel(/Rubric score/).fill('94');
    await v2Card.getByLabel(/Mentor feedback/).fill('Verified retry and idempotency tests');
    await v2Card.getByRole('button', { name: 'Submit Assessment' }).click();
    await expect(v2Card).toContainText('SIGNED_OFF');

    // Reload persistence check
    await page.reload();
    const v2Reloaded = page.locator('article.sub-card', { hasText: `${uniqueApprentice} — BRIEF-API-101 (v2)` });
    await expect(v2Reloaded).toContainText('SIGNED_OFF');
    await expect(v2Reloaded).toContainText('94/80');
    await expect(v2Reloaded).toContainText('Verified retry and idempotency tests');

    // Responsive viewports + screenshots
    await page.screenshot({ path: '../test-results/desktop-verified.png', animations: 'disabled' });
    for (const vp of [
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'mobile', width: 390, height: 844 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
      await page.screenshot({ path: `../test-results/${vp.name}-verified.png`, animations: 'disabled' });
    }

    // Cleanup both E2E submissions via UI Delete
    await page.setViewportSize({ width: 1280, height: 800 });
    while ((await page.locator('article.sub-card', { hasText: uniqueApprentice }).count()) > 0) {
      await page.locator('article.sub-card', { hasText: uniqueApprentice }).first().getByRole('button', { name: 'Delete' }).click();
      await page.waitForTimeout(150);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
