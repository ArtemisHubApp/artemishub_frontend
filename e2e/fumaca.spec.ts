import { expect, test } from '@playwright/test';

test('abre /entrar', async ({ page }) => {
  await page.route('**/api/v1/**', (rota) => rota.fulfill({ status: 401, json: { detail: 'x' } }));
  await page.goto('/entrar');
  await expect(page).toHaveTitle(/Artemis/);
});
