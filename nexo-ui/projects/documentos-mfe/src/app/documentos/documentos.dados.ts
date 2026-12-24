import type { NomeIcone } from '../../../../shared/icone';

export const tiposDocumento = [
  'Contratos',
  'Notas Fiscais',
  'Folha de Pagamento',
  'Certidões',
] as const;
export type TipoDocumento = (typeof tiposDocumento)[number];
export const statusDocumento = [
  'Pendente',
  'Vencendo',
  'Vencido',
  'Concluído',
  'Em análise',
] as const;
export type StatusDocumento = (typeof statusDocumento)[number];
export type FiltroDocumento = 'Todos' | StatusDocumento;
export type CategoriaDocumento = 'Financeiro' | 'Dono' | 'Contador';

export interface Documento {
  id: number;
  nome: string;
  tipo: TipoDocumento;
  empresa: string;
  responsavel: string;
  categoria: CategoriaDocumento;
  vencimento: string;
  status: StatusDocumento;
  progresso: number;
  noMes: boolean;
  arquivo?: File;
  tamanhoKb?: number;
}

export const configuracaoTipos: Record<
  TipoDocumento,
  { icone: NomeIcone; total: number; abertos: number }
> = {
  Contratos: { icone: 'documento', total: 18, abertos: 8 },
  'Notas Fiscais': { icone: 'recibo', total: 32, abertos: 14 },
  'Folha de Pagamento': { icone: 'clientes', total: 12, abertos: 5 },
  Certidões: { icone: 'escudo', total: 9, abertos: 4 },
};

const empresas = [
  'Alto Varejo Comércio LTDA',
  'Vida Fit Academia ME',
  'Clínica Sorriso Odontologia',
  'Ponto Certo Logística S.A.',
  'TechPrime Soluções',
];
const responsaveis = ['Mariana Souza', 'Lucas Almeida', 'Camila Duarte', 'Rafael Lima'];
const primeiros: Omit<Documento, 'id'>[] = [
  {
    nome: 'Contrato de Prestação de Serviços.pdf',
    tipo: 'Contratos',
    empresa: empresas[0],
    responsavel: responsaveis[0],
    categoria: 'Financeiro',
    vencimento: '2025-05-12',
    status: 'Pendente',
    progresso: 65,
    noMes: true,
  },
  {
    nome: 'NF-e 000.184 - Maio/2025.xml',
    tipo: 'Notas Fiscais',
    empresa: empresas[1],
    responsavel: responsaveis[1],
    categoria: 'Financeiro',
    vencimento: '2025-05-08',
    status: 'Vencido',
    progresso: 30,
    noMes: true,
  },
  {
    nome: 'Folha de Pagamento - Abril/2025.pdf',
    tipo: 'Folha de Pagamento',
    empresa: empresas[2],
    responsavel: responsaveis[2],
    categoria: 'Dono',
    vencimento: '2025-05-15',
    status: 'Pendente',
    progresso: 80,
    noMes: true,
  },
  {
    nome: 'Certidão Negativa FGTS.pdf',
    tipo: 'Certidões',
    empresa: empresas[3],
    responsavel: responsaveis[0],
    categoria: 'Financeiro',
    vencimento: '2025-05-02',
    status: 'Concluído',
    progresso: 100,
    noMes: true,
  },
  {
    nome: 'Contrato Social - Atualização.pdf',
    tipo: 'Contratos',
    empresa: empresas[0],
    responsavel: responsaveis[3],
    categoria: 'Dono',
    vencimento: '2025-05-20',
    status: 'Pendente',
    progresso: 45,
    noMes: true,
  },
  {
    nome: 'NF-e 000.231 - Maio/2025.pdf',
    tipo: 'Notas Fiscais',
    empresa: empresas[4],
    responsavel: responsaveis[1],
    categoria: 'Financeiro',
    vencimento: '2025-05-05',
    status: 'Vencido',
    progresso: 20,
    noMes: true,
  },
  {
    nome: 'Folha de Pagamento - Abril/2025.pdf',
    tipo: 'Folha de Pagamento',
    empresa: empresas[1],
    responsavel: responsaveis[2],
    categoria: 'Dono',
    vencimento: '2025-05-18',
    status: 'Concluído',
    progresso: 100,
    noMes: true,
  },
];

export function criarDocumentosSimulados(): Documento[] {
  const tamanhos = [248, 96, 312, 180, 420, 214, 298];
  const lista: Documento[] = primeiros.map((d, i) => ({ ...d, id: i + 1, tamanhoKb: tamanhos[i] }));
  const restantes: Record<StatusDocumento, number> = {
    Pendente: 9,
    Vencendo: 4,
    Vencido: 1,
    Concluído: 38,
    'Em análise': 12,
  };
  let numero = 0;
  for (const tipo of tiposDocumento) {
    const config = configuracaoTipos[tipo];
    const existentes = lista.filter((d) => d.tipo === tipo);
    const abertos = existentes.filter((d) => d.status !== 'Concluído').length;
    for (let i = 0; i < config.total - existentes.length; i++) {
      const aberto = i < config.abertos - abertos;
      const status: StatusDocumento = aberto
        ? (statusDocumento.find((s) => s !== 'Concluído' && restantes[s] > 0) ?? 'Em análise')
        : 'Concluído';
      restantes[status]--;
      numero++;
      const extensao = tipo === 'Notas Fiscais' && numero % 3 === 0 ? 'xml' : 'pdf';
      lista.push({
        id: lista.length + 1,
        nome: `${tipo} - Registro ${numero}.${extensao}`,
        tipo,
        empresa: empresas[numero % empresas.length],
        responsavel: responsaveis[numero % responsaveis.length],
        categoria: numero % 3 ? 'Financeiro' : 'Dono',
        vencimento: `2025-05-${String(1 + (numero % 27)).padStart(2, '0')}`,
        status,
        progresso:
          status === 'Concluído'
            ? 100
            : status === 'Vencido'
              ? 25
              : status === 'Vencendo'
                ? 75
                : 50,
        noMes: status !== 'Concluído' || lista.filter((d) => d.status === 'Concluído').length < 28,
      });
    }
  }
  let concluidosNoMes = 0;
  let pendentesNoMes = 0;
  let analiseNoMes = 0;
  return lista.map((d) => {
    let noMes = true;
    if (d.status === 'Concluído') noMes = ++concluidosNoMes <= 28;
    if (d.status === 'Pendente') noMes = ++pendentesNoMes <= 5;
    if (d.status === 'Em análise') noMes = ++analiseNoMes <= 1;
    return { ...d, noMes };
  });
}

export function filtrarDocumentos(
  documentos: Documento[],
  busca: string,
  status: FiltroDocumento,
  empresa: string,
  tipo: TipoDocumento | 'Todos',
  ordem: 'recentes' | 'nome' | 'vencimento',
) {
  const normalizar = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const termo = normalizar(busca);
  const filtrados = documentos.filter(
    (d) =>
      (status === 'Todos' || d.status === status) &&
      (empresa === 'Todas' || d.empresa === empresa) &&
      (tipo === 'Todos' || d.tipo === tipo) &&
      (!termo ||
        normalizar(`${d.nome} ${d.empresa} ${d.responsavel} ${d.categoria}`).includes(termo)),
  );
  if (ordem === 'recentes') return filtrados;
  return filtrados.sort((a, b) =>
    ordem === 'nome'
      ? a.nome.localeCompare(b.nome, 'pt-BR')
      : a.vencimento.localeCompare(b.vencimento),
  );
}

export function formatarVencimento(data: string) {
  const [ano, mes, dia] = data.split('-');
  const meses = [
    'jan.',
    'fev.',
    'mar.',
    'abr.',
    'mai.',
    'jun.',
    'jul.',
    'ago.',
    'set.',
    'out.',
    'nov.',
    'dez.',
  ];
  return `${dia} de ${meses[Number(mes) - 1]} de ${ano}`;
}
