export const categorias = ['Dono', 'Financeiro', 'Advogado', 'Contador'] as const;
export type Categoria = (typeof categorias)[number];
export type StatusContato = 'Ativo' | 'Aguardando' | 'Inativo';
export type OrdemContato = 'Mais recentes' | 'Mais antigos' | 'Nome A–Z' | 'Nome Z–A';

export interface Contato {
  id: number;
  nome: string;
  email: string;
  empresa: string;
  segmento: string;
  categoria: Categoria;
  status: StatusContato;
  ultimoContato: string;
  dataContato: number;
  canal: 'email' | 'whatsapp';
}

const primeiros: Omit<Contato, 'id' | 'dataContato'>[] = [
  {
    nome: 'Rafael Almeida',
    email: 'rafael@almeidaestruturas.com.br',
    empresa: 'Almeida Estruturas Ltda',
    segmento: 'Construção Civil',
    categoria: 'Dono',
    status: 'Ativo',
    ultimoContato: 'Hoje, 09:42',
    canal: 'email',
  },
  {
    nome: 'Camila Moreira',
    email: 'camila@lumenmodas.com.br',
    empresa: 'Lumen Modas ME',
    segmento: 'Varejo',
    categoria: 'Financeiro',
    status: 'Ativo',
    ultimoContato: 'Hoje, 08:15',
    canal: 'whatsapp',
  },
  {
    nome: 'Juliana Prado',
    email: 'juliana@pradoadvocacia.com.br',
    empresa: 'Prado Advocacia',
    segmento: 'Jurídico',
    categoria: 'Advogado',
    status: 'Ativo',
    ultimoContato: 'Ontem, 17:30',
    canal: 'email',
  },
  {
    nome: 'Thiago Ferreira',
    email: 'thiago@ferreiracontabil.com.br',
    empresa: 'Ferreira Contábil',
    segmento: 'Contabilidade',
    categoria: 'Contador',
    status: 'Aguardando',
    ultimoContato: 'Ontem, 14:08',
    canal: 'whatsapp',
  },
  {
    nome: 'Fernanda Lopes',
    email: 'fernanda@agrolopes.com.br',
    empresa: 'Agro Lopes S.A.',
    segmento: 'Agronegócio',
    categoria: 'Dono',
    status: 'Ativo',
    ultimoContato: '12 de mai, 16:22',
    canal: 'email',
  },
  {
    nome: 'Bruno Santos',
    email: 'bruno@techsantos.com.br',
    empresa: 'TechSantos Tecnologia',
    segmento: 'Tecnologia',
    categoria: 'Financeiro',
    status: 'Inativo',
    ultimoContato: '08 de mai, 10:05',
    canal: 'email',
  },
  {
    nome: 'Lucas Oliveira',
    email: 'lucas@oliveiraconsultoria.com.br',
    empresa: 'Oliveira Consultoria',
    segmento: 'Consultoria',
    categoria: 'Advogado',
    status: 'Aguardando',
    ultimoContato: '06 de mai, 11:47',
    canal: 'whatsapp',
  },
  {
    nome: 'Aline Souza',
    email: 'aline@padariasouza.com.br',
    empresa: 'Padaria Souza Eireli',
    segmento: 'Alimentação',
    categoria: 'Contador',
    status: 'Ativo',
    ultimoContato: '05 de mai, 09:31',
    canal: 'email',
  },
];

export function criarContatosSimulados(): Contato[] {
  return Array.from({ length: 128 }, (_, indice) => {
    const base = primeiros[indice % primeiros.length];
    const lote = Math.floor(indice / primeiros.length);
    return {
      ...base,
      id: indice + 1,
      nome: lote ? `${base.nome} ${lote + 1}` : base.nome,
      email: lote ? base.email.replace('@', `${lote + 1}@`) : base.email,
      dataContato: 1000 - indice,
    };
  });
}

function normalizar(valor: string) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filtrarContatos(
  contatos: Contato[],
  busca: string,
  categoria: Categoria | 'Todos',
  status: StatusContato | 'Todos',
  ordem: OrdemContato,
): Contato[] {
  const termo = normalizar(busca);
  return contatos
    .filter(
      (contato) =>
        (categoria === 'Todos' || contato.categoria === categoria) &&
        (status === 'Todos' || contato.status === status) &&
        (!termo ||
          normalizar(`${contato.nome} ${contato.email} ${contato.empresa}`).includes(termo)),
    )
    .sort((a, b) => {
      if (ordem === 'Nome A–Z') return a.nome.localeCompare(b.nome, 'pt-BR');
      if (ordem === 'Nome Z–A') return b.nome.localeCompare(a.nome, 'pt-BR');
      return ordem === 'Mais recentes'
        ? b.dataContato - a.dataContato
        : a.dataContato - b.dataContato;
    });
}

export function gerarCsvContatos(contatos: Contato[]) {
  const linhas = [
    ['Nome', 'E-mail', 'Empresa', 'Categoria', 'Status', 'Último contato'],
    ...contatos.map((c) => [c.nome, c.email, c.empresa, c.categoria, c.status, c.ultimoContato]),
  ];
  return linhas
    .map((linha) => linha.map((valor) => `"${valor.replace(/"/g, '""')}"`).join(';'))
    .join('\n');
}
