import type { NomeIcone } from '../../../../shared/icone';

export const categoriasCampanha = ['Financeiro', 'Dono', 'Contador', 'Geral'] as const;
export type CategoriaCampanha = (typeof categoriasCampanha)[number];
export const statusCampanha = ['Ativa', 'Enviando', 'Rascunho', 'Concluída', 'Pausada'] as const;
export type StatusCampanha = (typeof statusCampanha)[number];
export type PeriodoCampanha = 7 | 30 | 90;

export interface Campanha {
  id: number;
  nome: string;
  descricao: string;
  status: StatusCampanha;
  categoria: CategoriaCampanha;
  destinatarios: number;
  abertura: number | null;
  enviados: number;
  diasAtras: number;
  icone: NomeIcone;
  conteudo?: string;
  clientes?: string[];
}

export interface EventoEnvio {
  email: string;
  evento: 'E-mail entregue' | 'Aberto' | 'Clique no link' | 'Enviando';
  quando: string;
}

const exemplos: Omit<Campanha, 'id'>[] = [
  {
    nome: 'Lembrete de guias de DAS - Janeiro',
    descricao: 'Editada hoje às 10:24 por Mariana',
    status: 'Ativa',
    categoria: 'Financeiro',
    destinatarios: 200,
    abertura: 72,
    enviados: 200,
    diasAtras: 0,
    icone: 'calendario',
  },
  {
    nome: 'Envio de guias mensais - Fev/25',
    descricao: 'Enviando para 145 de 200 clientes',
    status: 'Enviando',
    categoria: 'Financeiro',
    destinatarios: 200,
    abertura: 58,
    enviados: 145,
    diasAtras: 0,
    icone: 'aviao',
  },
  {
    nome: 'Calendário fiscal 2025 - Guia completo',
    descricao: 'Rascunho salvo ontem às 16:10',
    status: 'Rascunho',
    categoria: 'Dono',
    destinatarios: 87,
    abertura: null,
    enviados: 0,
    diasAtras: 1,
    icone: 'lapis',
  },
  {
    nome: 'Dicas fiscais para MEIs - Março',
    descricao: 'Concluída em 12/03/2025 às 14:32',
    status: 'Concluída',
    categoria: 'Dono',
    destinatarios: 312,
    abertura: 69,
    enviados: 312,
    diasAtras: 4,
    icone: 'grafico',
  },
  {
    nome: 'Recalque de Simples Nacional - Novas regras',
    descricao: 'Concluída em 28/02/2025 às 09:15',
    status: 'Concluída',
    categoria: 'Financeiro',
    destinatarios: 156,
    abertura: 64,
    enviados: 156,
    diasAtras: 12,
    icone: 'documento',
  },
  {
    nome: 'Vencimento de impostos - Abril',
    descricao: 'Editada há 13 dias',
    status: 'Ativa',
    categoria: 'Financeiro',
    destinatarios: 180,
    abertura: 67,
    enviados: 180,
    diasAtras: 13,
    icone: 'calendario',
  },
  {
    nome: 'Boas-vindas à carteira',
    descricao: 'Editada há 14 dias',
    status: 'Ativa',
    categoria: 'Dono',
    destinatarios: 98,
    abertura: 74,
    enviados: 98,
    diasAtras: 14,
    icone: 'email',
  },
  {
    nome: 'Obrigações contábeis',
    descricao: 'Editada há 16 dias',
    status: 'Ativa',
    categoria: 'Contador',
    destinatarios: 120,
    abertura: 66,
    enviados: 120,
    diasAtras: 16,
    icone: 'documento',
  },
  {
    nome: 'Novidades tributárias',
    descricao: 'Editada há 18 dias',
    status: 'Ativa',
    categoria: 'Financeiro',
    destinatarios: 240,
    abertura: 70,
    enviados: 240,
    diasAtras: 18,
    icone: 'grafico',
  },
  {
    nome: 'Orientações para empresas',
    descricao: 'Editada há 21 dias',
    status: 'Ativa',
    categoria: 'Dono',
    destinatarios: 160,
    abertura: 65,
    enviados: 160,
    diasAtras: 21,
    icone: 'aviao',
  },
  {
    nome: 'Fechamento mensal',
    descricao: 'Editada há 24 dias',
    status: 'Ativa',
    categoria: 'Contador',
    destinatarios: 130,
    abertura: 71,
    enviados: 130,
    diasAtras: 24,
    icone: 'email',
  },
  {
    nome: 'Comunicado de atualização',
    descricao: 'Rascunho salvo há 27 dias',
    status: 'Rascunho',
    categoria: 'Geral',
    destinatarios: 0,
    abertura: null,
    enviados: 0,
    diasAtras: 27,
    icone: 'lapis',
  },
];

export function criarCampanhasSimuladas(): Campanha[] {
  const clientes: Record<CategoriaCampanha, string[]> = {
    Financeiro: ['Vetor Logística Ltda', 'TechFlow'],
    Dono: ['Clínica Torres Odonto', 'Padaria Central'],
    Contador: ['Azul Contábil S.S.'],
    Geral: ['Almeida Estruturas Ltda'],
  };
  return exemplos.map((campanha, indice) => ({
    ...campanha,
    id: indice + 1,
    clientes: [...clientes[campanha.categoria]],
  }));
}

export function filtrarCampanhas(
  campanhas: Campanha[],
  busca: string,
  status: StatusCampanha | 'Todos',
  categoria: CategoriaCampanha | 'Todas',
  periodo: PeriodoCampanha,
) {
  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const termo = normalizar(busca);
  return campanhas.filter(
    (c) =>
      c.diasAtras < periodo &&
      (status === 'Todos' || c.status === status) &&
      (categoria === 'Todas' || c.categoria === categoria) &&
      (!termo ||
        normalizar(`${c.nome} ${c.categoria} ${(c.clientes ?? []).join(' ')}`).includes(termo)),
  );
}

export function progressoEnvio(campanha: Campanha) {
  return campanha.destinatarios
    ? Math.min(100, Math.floor((campanha.enviados / campanha.destinatarios) * 100))
    : 0;
}

export const eventosIniciais: EventoEnvio[] = [
  { email: 'ana.silva@empresa.com.br', evento: 'E-mail entregue', quando: 'há 2s' },
  { email: 'contato@padariacentral.com.br', evento: 'Aberto', quando: 'há 5s' },
  { email: 'financeiro@techflow.com.br', evento: 'E-mail entregue', quando: 'há 8s' },
  { email: 'lucas@lojadocentro.com.br', evento: 'Clique no link', quando: 'há 12s' },
  { email: 'contabilidade@restaurante.com.br', evento: 'E-mail entregue', quando: 'há 16s' },
  { email: 'maria@ateliedasartes.com.br', evento: 'Enviando', quando: 'agora' },
];
