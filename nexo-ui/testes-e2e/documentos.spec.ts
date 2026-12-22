import { expect, test } from '@playwright/test';

test('navega, filtra e consulta documentos vencidos', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Documentos' }).click();
  await expect(page.getByRole('heading', { name: 'Documentos', exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('Mostrando 1 a 7 de 71 documentos')).toBeVisible();
  await expect(page.locator('.conteudo-documentos')).toHaveCSS('display', 'grid');
  await expect(page.getByText('68%', { exact: true })).toBeVisible();
  await expect(page.locator('.cartao-tipo').first()).toHaveCSS('border-radius', '15px');
  await page.getByRole('button', { name: 'Ver agora' }).click();
  await expect(page.getByText('Mostrando 1 a 3 de 3 documentos')).toBeVisible();
  await page.getByRole('button', { name: /Todos/ }).first().click();
  await page.getByRole('textbox', { name: 'Buscar documento ou empresa' }).fill('Contrato de Prestação');
  await expect(page.getByRole('button', { name: 'Contrato de Prestação de Serviços.pdf', exact: true })).toBeVisible();
});

test('filtra por tipo e cadastra documento', async ({ page }) => {
  await page.goto('/documentos');
  await page.getByRole('button', { name: /Contratos.*18/ }).click({ timeout: 30000 });
  await expect(page.getByText('Mostrando 1 a 7 de 18 documentos')).toBeVisible();
  await page.getByRole('button', { name: 'Novo documento' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Nome do documento').fill('Contrato de teste.pdf');
  await janela.getByRole('combobox', { name: 'Empresa' }).click();
  await page.getByRole('option', { name: 'Alto Varejo Comércio LTDA' }).click();
  await janela.getByRole('combobox', { name: 'Responsável' }).click();
  await page.getByRole('option', { name: 'Mariana Souza' }).click();
  await janela.getByLabel('Vencimento').fill('2027-05-12');
  await janela.getByRole('button', { name: 'Salvar documento' }).click();
  await expect(page.getByRole('button', { name: 'Contrato de teste.pdf', exact: true })).toBeVisible();
});

test('conclui documento e cria lembretes', async ({ page }) => {
  await page.goto('/documentos');
  await page.getByRole('button', { name: /Ações de Contrato de Prestação/ }).click({ timeout: 30000 });
  await page.getByRole('menuitem', { name: 'Marcar como concluído' }).click();
  await expect(page.getByText('Documento concluído.')).toBeVisible();
  await page.getByRole('button', { name: 'Criar lembretes' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Criar lembretes' }).click();
  await expect(page.getByText('4 lembrete(s) registrado(s) localmente.')).toBeVisible();
});

test('abre detalhes e baixa documento demonstrativo', async ({ page }) => {
  await page.goto('/documentos');
  await page.getByRole('button', { name: 'Contrato de Prestação de Serviços.pdf', exact: true }).click({ timeout: 30000 });
  await expect(page.getByRole('dialog').getByText('Alto Varejo Comércio LTDA · Mariana Souza')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('button', { name: /Ações de Contrato de Prestação/ }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Baixar documento' }).click();
  expect((await download).suggestedFilename()).toBe('Contrato de Prestação de Serviços.pdf');
});
