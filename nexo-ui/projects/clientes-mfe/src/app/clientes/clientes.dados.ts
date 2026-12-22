export type StatusCliente = 'Ativa' | 'Pendente' | 'Em atenção';
export type CategoriaContato = 'Dono' | 'Financeiro' | 'Advogado' | 'Contador';

export interface ContatoCliente {
  nome: string;
  email: string;
  categoria: CategoriaContato;
  status: 'Ativo' | 'Aguardando';
}

export interface Cliente {
  id: number;
  nome: string;
  sigla: string;
  cnpj: string;
  segmento: string;
  local: string;
  status: StatusCliente;
  recebidos: number;
  totalDocumentos: number;
  cor: string;
  contatos: ContatoCliente[];
}

export const statusDisponiveis: StatusCliente[] = ['Ativa', 'Pendente', 'Em atenção'];

export function percentualDocumentos(cliente: Pick<Cliente, 'recebidos' | 'totalDocumentos'>) {
  return cliente.totalDocumentos
    ? Math.round((cliente.recebidos / cliente.totalDocumentos) * 100)
    : 0;
}

export function filtrarClientes(
  clientes: Cliente[],
  busca: string,
  status: StatusCliente | 'Todos',
) {
  const termo = busca
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  const numeros = termo.replace(/\D/g, '');
  return clientes.filter(
    (cliente) =>
      (status === 'Todos' || cliente.status === status) &&
      (!termo ||
        cliente.nome
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .includes(termo) ||
        (!!numeros &&
          /^[\d./-]+$/.test(termo) &&
          cliente.cnpj.replace(/\D/g, '').includes(numeros))),
  );
}

export function criarClientesSimulados(): Cliente[] {
  const linhas: [
    string,
    string,
    string,
    string,
    string,
    StatusCliente,
    number,
    number,
    string,
    number,
  ][] = [
    [
      'Alto Mineração Ltda',
      'AM',
      'Mineração',
      'Matriz · São Paulo, SP',
      '12.345.678/0001-95',
      'Ativa',
      18,
      22,
      '#079565',
      4,
    ],
    [
      'Vetor Bravo Comércio SA',
      'VB',
      'Comércio',
      'Filial · Curitiba, PR',
      '23.456.789/0001-10',
      'Ativa',
      13,
      20,
      '#ed7100',
      3,
    ],
    [
      'Clínica Vida Plena',
      'CV',
      'Saúde',
      'Unidade · Belo Horizonte, MG',
      '34.567.890/0001-22',
      'Pendente',
      9,
      20,
      '#1261b5',
      5,
    ],
    [
      'TechCloud Soluções',
      'TC',
      'Tecnologia',
      'Escritório · Florianópolis, SC',
      '45.678.901/0001-33',
      'Ativa',
      20,
      22,
      '#5530a7',
      6,
    ],
    [
      'Imobiliária Horizonte',
      'IH',
      'Imobiliário',
      'São Paulo, SP',
      '56.789.012/0001-44',
      'Em atenção',
      6,
      20,
      '#00817c',
      2,
    ],
    [
      'Agro Raiz Produtos',
      'AR',
      'Agro',
      'Fazenda · Goiânia, GO',
      '67.890.123/0001-55',
      'Pendente',
      14,
      24,
      '#168847',
      3,
    ],
    [
      'Horizonte Serviços',
      'HS',
      'Serviços',
      'Recife, PE',
      '78.901.234/0001-66',
      'Ativa',
      12,
      15,
      '#327b8e',
      2,
    ],
    [
      'Nova Energia',
      'NE',
      'Energia',
      'Belém, PA',
      '89.012.345/0001-77',
      'Ativa',
      15,
      18,
      '#6a50a5',
      3,
    ],
    [
      'Porto Logística',
      'PL',
      'Logística',
      'Santos, SP',
      '90.123.456/0001-88',
      'Ativa',
      10,
      12,
      '#117e71',
      2,
    ],
    [
      'Flor de Minas',
      'FM',
      'Comércio',
      'Uberlândia, MG',
      '01.234.567/0001-99',
      'Em atenção',
      4,
      16,
      '#a95530',
      2,
    ],
    [
      'Vale Contábil',
      'VC',
      'Serviços',
      'Vitória, ES',
      '10.234.567/0001-11',
      'Ativa',
      16,
      18,
      '#27714b',
      2,
    ],
    [
      'Serra Industrial',
      'SI',
      'Indústria',
      'Joinville, SC',
      '11.234.567/0001-22',
      'Ativa',
      19,
      20,
      '#47649c',
      2,
    ],
  ];
  const nomes = [
    'Rafael Almeida',
    'Camila Souza',
    'Lucas Ferreira',
    'Juliana Torres',
    'Marina Costa',
    'Pedro Lima',
  ];
  const categorias: CategoriaContato[] = ['Dono', 'Financeiro', 'Advogado', 'Contador'];
  return linhas.map(
    (
      [nome, sigla, segmento, local, cnpj, status, recebidos, totalDocumentos, cor, quantidade],
      indice,
    ) => ({
      id: indice + 1,
      nome,
      sigla,
      segmento,
      local,
      cnpj,
      status,
      recebidos,
      totalDocumentos,
      cor,
      contatos: Array.from({ length: quantidade }, (_, i) => ({
        nome: nomes[(i + indice) % nomes.length],
        email: `${nomes[(i + indice) % nomes.length].split(' ')[0].toLowerCase()}@${nome
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z]/g, '')}.com.br`,
        categoria: categorias[i % categorias.length],
        status: i === 2 ? 'Aguardando' : 'Ativo',
      })),
    }),
  );
}
