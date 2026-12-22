import { expect, test } from '@playwright/test';

test('abre a caixa de entrada, pesquisa e responde', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: /E-mails/ }).click();
  await expect(page.getByRole('heading', { name: 'Caixa de entrada' })).toBeVisible({ timeout: 30000 });
  await expect(page.getByText('12 não lidos')).toBeVisible();
  await expect(page.locator('.area-email')).toHaveCSS('display', 'grid');
  await page.getByRole('button', { name: 'Responder', exact: true }).click();
  const janela = page.getByRole('dialog');
  await expect(janela.getByLabel('Para')).toHaveValue('contato@comercialfarol.com.br');
  await janela.getByLabel('Mensagem').fill('Recebemos os documentos.');
  await janela.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.getByText('Envio simulado concluído.')).toBeVisible();
  await page.getByRole('textbox', { name: 'Buscar por e-mail, cliente ou assunto' }).fill('Alfa Consultoria');
  await expect(page.getByRole('button', { name: /Abrir Dúvida sobre apuração/ })).toBeVisible();
});

test('arquiva, restaura e baixa o anexo', async ({ page }) => {
  await page.goto('/emails');
  await expect(page.getByRole('button', { name: 'Baixar anexo' })).toBeVisible({ timeout: 30000 });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar anexo' }).click();
  expect((await download).suggestedFilename()).toBe('NFs_Novembro_ComercialFarol.zip');
  await page.getByRole('button', { name: 'Arquivar e-mail' }).click();
  await page.getByRole('button', { name: 'Arquivados', exact: true }).click();
  await page.getByRole('button', { name: 'Mover para entrada' }).click();
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Abrir Envio das notas fiscais de novembro' })).toBeVisible();
});

test('salva um rascunho e envia a mensagem editada', async ({ page }) => {
  await page.goto('/emails');
  await page.getByRole('button', { name: 'Novo e-mail' }).click({ timeout: 30000 });
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Para').fill('cliente@exemplo.com');
  await janela.getByLabel('Assunto').fill('Confirmação de documentos');
  await janela.getByLabel('Mensagem').fill('Documentos recebidos.');
  await janela.getByRole('button', { name: 'Salvar rascunho' }).click();
  await page.getByRole('button', { name: 'Filtrar', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Rascunhos' }).click();
  await page.getByRole('button', { name: 'Editar rascunho' }).click();
  await janela.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.getByText('Envio simulado concluído.')).toBeVisible();
  await page.getByRole('button', { name: 'Filtrar', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Enviados' }).click();
  await expect(page.getByRole('button', { name: 'Abrir Confirmação de documentos' })).toBeVisible();
});

test('alterna a visualização da caixa de entrada', async ({ page }) => {
  await page.goto('/emails');
  await page.getByRole('button', { name: 'Alternar visualização' }).click({ timeout: 30000 });
  await expect(page.getByRole('region', { name: 'Leitura de e-mail' })).toBeHidden();
  await page.getByRole('button', { name: 'Abrir Dúvida sobre apuração do Simples Nacional' }).click();
  await expect(page.getByRole('heading', { name: 'Dúvida sobre apuração do Simples Nacional' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à lista' }).click();
  await expect(page.getByRole('region', { name: 'Lista de e-mails' })).toBeVisible();
});
