import { expect, test } from '@playwright/test';

test('navega para campanhas, pesquisa e filtra', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Campanhas' }).click();
  await expect(page.getByRole('heading', { name: 'Campanhas de E-mail' })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('nexo-toolbar input')).toHaveCount(0);
  await expect(page.getByText('Mostrando 1 a 5 de 12 campanhas')).toBeVisible();
  await page.getByRole('button', { name: 'Filtrar', exact: false }).click();
  await page.getByRole('menuitem', { name: 'Status' }).click();
  await page.getByRole('menuitem', { name: 'Rascunho' }).click();
  await expect(page.getByText('Mostrando 1 a 2 de 2 campanhas')).toBeVisible();
  await page.getByRole('button', { name: /Limpar filtros/ }).click();
  await page.getByRole('textbox', { name: 'Buscar campanha, cliente ou categoria' }).fill('calendario');
  await expect(page.getByText('Mostrando 1 a 1 de 1 campanhas')).toBeVisible();
});

test('pagina e cria um rascunho', async ({ page }) => {
  await page.goto('/campanhas');
  await page.getByRole('button', { name: 'Próxima página' }).click({ timeout: 30000 });
  await expect(page.getByText('Mostrando 6 a 10 de 12 campanhas')).toBeVisible();
  await page.getByRole('button', { name: 'Nova campanha' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Nome da campanha').fill('Comunicado de teste');
  await janela.getByLabel('Conteúdo do e-mail').fill('Olá, clientes.');
  await janela.getByRole('button', { name: 'Salvar rascunho' }).click();
  await expect(page.getByRole('button', { name: 'Comunicado de teste', exact: true })).toBeVisible();
});
