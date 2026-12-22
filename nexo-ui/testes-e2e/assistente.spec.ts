import { expect, test } from '@playwright/test';

test('navega para o assistente e abre uma sugestão no e-mail', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: /IA/ }).click();
  await expect(page.getByRole('heading', { name: 'Assistente Nexo IA' })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.area-assistente')).toHaveCSS('display', 'grid');
  await page.getByRole('button', { name: 'Editar texto' }).click();
  await page.getByRole('dialog').getByLabel('Texto da sugestão').fill('Olá, Carlos! Vamos regularizar a guia?');
  await page.getByRole('button', { name: 'Salvar texto' }).click();
  await page.getByRole('button', { name: 'Usar sugestão' }).click();
  const janela = page.getByRole('dialog');
  await expect(janela.getByLabel('Para')).toHaveValue('carlos@studioalfa.com.br', { timeout: 30000 });
  await expect(janela.getByLabel('Mensagem')).toHaveValue('Olá, Carlos! Vamos regularizar a guia?');
});

test('cria conversas e responde às ações rápidas', async ({ page }) => {
  await page.goto('/ia');
  await page.getByRole('button', { name: 'Nova conversa' }).click({ timeout: 30000 });
  await expect(page.getByRole('heading', { name: 'Como posso ajudar?' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Pergunta para Nexo IA' }).fill('Resumir e-mails');
  await page.getByRole('button', { name: 'Enviar pergunta' }).click();
  await expect(page.getByText(/Resumo dos e-mails de demonstração/)).toBeVisible();
  await page.getByRole('button', { name: 'Criar campanha', exact: true }).click();
  await page.getByRole('button', { name: 'Preparar campanha' }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Criar com IA' })).toBeVisible({ timeout: 30000 });
});

test('consulta itens e relatório de produtividade', async ({ page }) => {
  await page.goto('/ia');
  await page.getByRole('button', { name: /Guia DAS.*Studio Alfa/ }).click({ timeout: 30000 });
  await expect(page.getByRole('dialog').getByText('Vencido')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('button', { name: 'Ver relatório' }).click();
  await expect(page.getByRole('dialog').getByText('Meta semanal · 68%')).toBeVisible();
});
