import { expect, test } from '@playwright/test';
import { criarClientesSimulados } from '../projects/clientes-mfe/src/app/clientes/clientes.dados';

const clientes = criarClientesSimulados();

test('filtra, pesquisa e seleciona clientes na carteira', async ({ page }) => {
  await page.goto('/clientes');
  await expect(page.getByRole('heading', { name: 'Clientes', exact: true })).toBeVisible({
    timeout: 30000,
  });
  const detalhes = page.getByRole('region', { name: 'Detalhes do cliente' });
  await expect(detalhes.getByText(clientes[0].nome)).toBeVisible();
  await page.getByRole('button', { name: /Pendentes/ }).click();
  await expect(page.getByText('Mostrando 1 a 2 de 2 clientes')).toBeVisible();
  await page.getByRole('button', { name: new RegExp(clientes[2].nome) }).click();
  await expect(detalhes.getByText(clientes[2].nome)).toBeVisible();
  await page.getByRole('button', { name: /Todos/ }).click();
  await page.getByRole('textbox', { name: 'Buscar por empresa ou CNPJ' }).fill(clientes[0].cnpj);
  await expect(page.getByText('Mostrando 1 a 1 de 1 clientes')).toBeVisible();
});

test('pagina e adiciona contato ao cliente selecionado', async ({ page }) => {
  await page.goto('/clientes');
  await page.getByRole('button', { name: 'Próxima página' }).click({ timeout: 30000 });
  await expect(page.getByText('Mostrando 7 a 12 de 12 clientes')).toBeVisible();
  await page.getByRole('button', { name: new RegExp(clientes[6].nome) }).click();
  const detalhes = page.getByRole('region', { name: 'Detalhes do cliente' });
  await detalhes.getByRole('button', { name: 'Adicionar contato' }).click();
  const janela = page.getByRole('dialog');
  await janela.getByLabel('Nome do contato').fill('Ana Lima');
  await janela.getByLabel('E-mail do contato').fill('ana@exemplo.com');
  await janela.getByRole('button', { name: 'Salvar contato' }).click();
  await expect(detalhes.getByText('Ana Lima')).toBeVisible();
});
