import { expect, test } from '@playwright/test';

test('abre o painel sem credenciais e navega para clientes pelo sidebar', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click({ timeout: 30000 });
  await expect(page).toHaveURL(/\/painel$/);
  await expect(page.getByRole('heading', { name: 'Painel do Contador' })).toBeVisible();
  await expect(page.locator('nexo-toolbar input')).toHaveCount(1);
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Clientes' }).click();
  await expect(page).toHaveURL(/\/clientes$/);
  await expect(page.getByRole('heading', { name: 'Clientes', exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('nexo-toolbar input')).toHaveCount(0);
});
