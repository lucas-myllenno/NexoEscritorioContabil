import { describe, expect, it } from 'vitest';
import { criarEmpresasSimuladas, filtrarEmpresas, gerarCsv } from './painel.dados';

describe('Dados simulados do painel', () => {
  it('representa a carteira com 128 clientes e 112 empresas ativas', () => {
    const empresas = criarEmpresasSimuladas();
    expect(empresas).toHaveLength(128);
    expect(filtrarEmpresas(empresas, '', 'Ativa')).toHaveLength(112);
    expect(new Set(empresas.map((e) => e.id)).size).toBe(128);
  });

  it('busca por nome, contato e CNPJ sem diferenciar acentos e maiúsculas', () => {
    const empresas = criarEmpresasSimuladas();
    expect(filtrarEmpresas(empresas, 'clinica torres', 'Todas').map((e) => e.id)).toEqual([3]);
    expect(filtrarEmpresas(empresas, 'RAFAEL ALMEIDA', 'Ativa').map((e) => e.id)).toEqual([1]);
    expect(filtrarEmpresas(empresas, '45.678.901', 'Todas').map((e) => e.id)).toEqual([2]);
    expect(filtrarEmpresas(empresas, 'Vetor', 'Pendente')).toHaveLength(0);
  });

  it('gera CSV com os resultados e escapa valores especiais', () => {
    const empresa = { ...criarEmpresasSimuladas()[0], nome: '=A1;"Teste"' };
    const csv = gerarCsv([empresa]);
    expect(csv).toContain('"Empresa";"CNPJ"');
    expect(csv).toContain('"\'=A1;""Teste"""');
    expect(csv.split('\r\n')).toHaveLength(2);
  });
});
