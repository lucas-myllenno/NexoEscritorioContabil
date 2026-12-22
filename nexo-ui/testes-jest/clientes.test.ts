import {
  criarClientesSimulados,
  filtrarClientes,
  percentualDocumentos,
} from '../projects/clientes-mfe/src/app/clientes/clientes.dados';

describe('Carteira de clientes', () => {
  const clientes = criarClientesSimulados();

  it('gera os 12 clientes e distribui os status', () => {
    expect(clientes).toHaveLength(12);
    expect(filtrarClientes(clientes, '', 'Ativa')).toHaveLength(8);
    expect(filtrarClientes(clientes, '', 'Pendente')).toHaveLength(2);
    expect(filtrarClientes(clientes, '', 'Em atenção')).toHaveLength(2);
  });

  it('pesquisa nomes sem acentos e CNPJ com ou sem pontuação', () => {
    expect(filtrarClientes(clientes, 'clinica vida', 'Todos')[0].nome).toBe('Clínica Vida Plena');
    expect(filtrarClientes(clientes, '12345678000195', 'Todos')[0].nome).toBe(
      'Alto Mineração Ltda',
    );
    expect(filtrarClientes(clientes, '12.345.678/0001-95', 'Pendente')).toHaveLength(0);
  });

  it('calcula o progresso e trata empresas sem documentos', () => {
    expect(percentualDocumentos(clientes[0])).toBe(82);
    expect(percentualDocumentos({ recebidos: 0, totalDocumentos: 0 })).toBe(0);
  });

  it('cria dados independentes entre execuções', () => {
    const copia = criarClientesSimulados();
    copia[0].contatos[0].nome = 'Outro contato';
    expect(criarClientesSimulados()[0].contatos[0].nome).toBe('Rafael Almeida');
  });
});
