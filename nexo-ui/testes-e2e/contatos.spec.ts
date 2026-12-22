import { expect, test } from '@playwright/test';

test('navega para contatos e filtra a carteira', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Contatos' }).click();
  await expect(page.getByRole('heading', { name: 'Contatos', exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('nexo-toolbar input')).toHaveCount(0);
  await expect(page.getByText('1–8 de 128 contatos')).toBeVisible();
  await page.getByRole('button', { name: 'Financeiro', exact: true }).click();
  await expect(page.getByText('Camila Moreira', { exact: true })).toBeVisible();
  await expect(page.getByText('Rafael Almeida', { exact: true })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Buscar por nome ou e-mail' }).fill('Bruno Santos');
  await expect(page.getByText('Bruno Santos', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ver Bruno Santos', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Bruno Santos' })).toBeVisible();
});

test('adiciona contato e pagina os resultados', async ({ page }) => {
  await page.goto('/contatos');
  await page.getByRole('button', { name: 'Próxima página' }).click({ timeout: 30000 });
  await expect(page.getByText('9–16 de 128 contatos')).toBeVisible();
  await page.getByRole('button', { name: 'Adicionar contato', exact: true }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Nome').fill('Ana Lima');
  await janela.getByLabel('E-mail').fill('ana@exemplo.com');
  await janela.getByRole('combobox', { name: 'Empresa' }).click();
  await page.getByRole('option', { name: 'Almeida Estruturas Ltda' }).click();
  await janela.getByRole('button', { name: 'Salvar contato' }).click();
  await expect(page.getByText('Ana Lima', { exact: true })).toBeVisible();
});

test('abre o cadastro de cliente pela barra compartilhada', async ({ page }) => {
  await page.goto('/contatos');
  await page.getByRole('button', { name: 'Novo cliente' }).click({ timeout: 30000 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Adicionar cliente' })).toBeVisible();
});
