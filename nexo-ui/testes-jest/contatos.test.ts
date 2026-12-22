import { criarContatosSimulados, filtrarContatos, gerarCsvContatos } from '../projects/contatos-mfe/src/app/contatos/contatos.dados';

describe('Carteira de contatos', () => {
  const contatos = criarContatosSimulados();

  it('gera 128 contatos independentes', () => {
    expect(contatos).toHaveLength(128);
    expect(new Set(contatos.map((c) => c.id)).size).toBe(128);
    const copia = criarContatosSimulados();
    copia[0].nome = 'Alterado';
    expect(contatos[0].nome).toBe('Rafael Almeida');
  });

  it('pesquisa por nome, e-mail e empresa e combina filtros', () => {
    expect(filtrarContatos(contatos, 'camila@', 'Financeiro', 'Ativo', 'Mais recentes')[0].nome).toBe('Camila Moreira');
    expect(filtrarContatos(contatos, 'ferreira contabil', 'Contador', 'Aguardando', 'Mais recentes')).toHaveLength(16);
    expect(filtrarContatos(contatos, 'rafael', 'Advogado', 'Todos', 'Mais recentes')).toHaveLength(0);
  });

  it('ordena sem alterar a lista original e gera CSV com escape', () => {
    const ordenados = filtrarContatos(contatos, '', 'Todos', 'Todos', 'Mais antigos');
    expect(ordenados[0].id).toBe(128);
    expect(contatos[0].id).toBe(1);
    const csv = gerarCsvContatos([{ ...contatos[0], nome: 'Ana "Lima"' }]);
    expect(csv).toContain('"Ana ""Lima"""');
  });
});
