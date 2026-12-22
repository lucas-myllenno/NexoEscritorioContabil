import { expect, test } from '@playwright/test';
import { criarEmpresasSimuladas } from '../projects/painel-mfe/src/app/painel/painel.dados';

const empresas = criarEmpresasSimuladas();

test('mantém a lateral sem rolagem e alinha as ações do resumo', async ({ page }) => {
  await page.setViewportSize({ width: 1903, height: 908 });
  await page.goto('/painel');
  const lateral = page.locator('mat-sidenav');
  await expect(lateral).toBeVisible();
  const medidas = await lateral.locator('.mat-drawer-inner-container').evaluate((elemento) => ({
    altura: elemento.clientHeight,
    conteudo: elemento.scrollHeight,
  }));
  expect(medidas.conteudo).toBeLessThanOrEqual(medidas.altura);

  const acao = page.getByRole('button', { name: /Enviar documentos pendentes/ });
  const icones = acao.locator('nexo-icone');
  const inicio = await icones.first().boundingBox();
  const fim = await icones.last().boundingBox();
  expect(inicio && fim && fim.x > inicio.x && Math.abs(fim.y - inicio.y) < 3).toBeTruthy();
});

test('abre e fecha a navegação lateral em telas pequenas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/painel');
  const abrirMenu = page.getByRole('button', { name: 'Abrir navegação' });
  await expect(abrirMenu).toBeVisible({ timeout: 15000 });
  await abrirMenu.click();
  const navegacao = page.getByRole('navigation', { name: 'Navegação principal' });
  await expect(navegacao.getByRole('link', { name: 'Painel' })).toBeVisible();
  await navegacao.getByRole('link', { name: 'Painel' }).click();
  await expect(abrirMenu).toBeVisible();
  await expect(navegacao).toBeHidden();
});

test('exibe os indicadores e pesquisa a carteira', async ({ page }) => {
  await page.goto('/painel');
  await expect(page.getByRole('heading', { name: 'Painel do Contador' })).toBeVisible();
  await expect(page.getByText('Total de clientes')).toBeVisible();
  const tabela = page.getByRole('table', { name: 'Empresas da carteira' });
  await expect(tabela.getByText(empresas[0].nome, { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Buscar empresa ou contato' }).fill('clinica torres');
  await expect(tabela.getByText(empresas[2].nome, { exact: true })).toBeVisible();
  await expect(tabela.getByText(empresas[0].nome, { exact: true })).toHaveCount(0);
});

test('filtra, pagina e cria um lembrete', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('button', { name: 'Pendentes', exact: true }).click();
  await expect(page.getByText('1–5 de 12')).toBeVisible();
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(page.getByText('6–10 de 12')).toBeVisible();
  await page.getByRole('button', { name: 'Criar lembrete', exact: true }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Criar lembrete' }).click();
  await expect(page.getByText('Lembrete criado nos dados simulados.')).toBeVisible();
});

test('adiciona cliente aos dados locais', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('button', { name: 'Novo cliente' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Nome da empresa').fill('Empresa de teste');
  await janela.getByLabel('CNPJ').fill('11.111.111/0001-11');
  await janela.getByLabel('Segmento').fill('Comércio');
  await janela.getByLabel('Nome do contato').fill('Ana Lima');
  await janela.getByLabel('E-mail do contato').fill('ana@exemplo.com');
  await janela.getByRole('button', { name: 'Salvar cliente' }).click();
  await expect(page.getByText('Empresa de teste', { exact: true })).toBeVisible();
});

test('adiciona contato a uma empresa existente', async ({ page }) => {
  await page.goto('/painel');
  await page.getByRole('button', { name: 'Adicionar contato' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByRole('combobox', { name: 'Empresa' }).click();
  await page.getByRole('option', { name: empresas[0].nome, exact: true }).click();
  await janela.getByLabel('Nome do contato').fill('Ana Contato');
  await janela.getByLabel('E-mail do contato').fill('ana@exemplo.com');
  await janela.getByRole('button', { name: 'Salvar contato' }).click();
  await expect(page.getByText('Contato adicionado aos dados simulados.')).toBeVisible();
  await page.getByRole('textbox', { name: 'Buscar empresa ou contato' }).fill('Ana Contato');
  await expect(
    page
      .getByRole('table', { name: 'Empresas da carteira' })
      .getByText(empresas[0].nome, { exact: true }),
  ).toBeVisible();
});
