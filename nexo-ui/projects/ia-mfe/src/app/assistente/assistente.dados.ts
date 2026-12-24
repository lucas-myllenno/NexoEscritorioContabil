export interface ClienteAtencao {
  nome: string;
  sigla: string;
  descricao: string;
  prazo: string;
  prioridade: 'Alta' | 'Média' | 'Oportunidade';
  email: string;
}

export interface DocumentoIa {
  nome: string;
  empresa: string;
  prazo: string;
  vencido: boolean;
}

export const clientesAtencao: ClienteAtencao[] = [
  {
    nome: 'Studio Alfa Arquitetura',
    sigla: 'SA',
    descricao: 'Guia DAS vencida há 2 dias · risco de multa',
    prazo: '2 dias',
    prioridade: 'Alta',
    email: 'carlos@studioalfa.com.br',
  },
  {
    nome: 'Padaria Pão Dourado',
    sigla: 'PD',
    descricao: 'EFD ICMS aguardando envio · vence em 3 dias',
    prazo: '3 dias',
    prioridade: 'Média',
    email: 'contato@paodourado.com.br',
  },
  {
    nome: 'Clínica Vida Plena',
    sigla: 'VP',
    descricao: 'Sem interação há 45 dias · oportunidade de campanha',
    prazo: 'Inativo',
    prioridade: 'Oportunidade',
    email: 'contato@vidaplena.com.br',
  },
  {
    nome: 'TechMove Logística',
    sigla: 'TL',
    descricao: 'FGTS mensal aguardando envio',
    prazo: '6 dias',
    prioridade: 'Média',
    email: 'financeiro@techmove.com.br',
  },
  {
    nome: 'Almeida Comércio',
    sigla: 'AC',
    descricao: 'Guia fiscal aguardando regularização',
    prazo: '4 dias',
    prioridade: 'Média',
    email: 'contato@almeidacomercio.com.br',
  },
];

export const documentosIa: DocumentoIa[] = [
  { nome: 'Guia DAS', empresa: 'Studio Alfa', prazo: '12/06', vencido: true },
  { nome: 'EFD ICMS', empresa: 'Padaria Pão Dourado', prazo: '15/06', vencido: false },
  { nome: 'FGTS Mensal', empresa: 'TechMove Logística', prazo: '18/06', vencido: false },
  { nome: 'DCTFWeb', empresa: 'Clínica Vida Plena', prazo: '20/06', vencido: false },
  { nome: 'Guia de impostos', empresa: 'Almeida Comércio', prazo: '16/06', vencido: false },
  { nome: 'Declaração mensal', empresa: 'Studio Alfa', prazo: '17/06', vencido: false },
];

export const sugestaoInicial =
  'Olá, Carlos! Tudo bem? Notei que o DAS da sua empresa venceu há 2 dias. Posso gerar a 2ª via e regularizar hoje para evitarmos multas. Quer que eu prossiga?';

export interface MensagemIa {
  id: number;
  autor: 'usuario' | 'assistente';
  tipo: 'panorama' | 'prioridades' | 'texto' | 'emails' | 'sugestao' | 'campanha';
  texto: string;
  sugestao?: string;
  avaliacao?: 'positiva' | 'negativa';
  anexo?: string;
}

export interface ConversaIa {
  id: number;
  titulo: string;
  mensagens: MensagemIa[];
}

export function conversaInicial(): ConversaIa {
  return {
    id: 1,
    titulo: 'Prioridades da carteira',
    mensagens: [
      {
        id: 1,
        autor: 'assistente',
        tipo: 'panorama',
        texto: 'Bom dia, Mariana! Analisei sua base e encontrei pontos que merecem atenção hoje:',
      },
      {
        id: 2,
        autor: 'usuario',
        tipo: 'texto',
        texto:
          'Sim, por favor. Priorize o que é mais urgente e sugira uma resposta para o cliente mais crítico.',
      },
      {
        id: 3,
        autor: 'assistente',
        tipo: 'prioridades',
        texto: 'Claro! Aqui está a priorização de hoje:',
        sugestao: sugestaoInicial,
      },
    ],
  };
}

export function responderPergunta(texto: string): Omit<MensagemIa, 'id' | 'autor'> {
  const termo = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (/prioriz|pendencia|urgente|critic/.test(termo)) {
    return {
      tipo: 'prioridades',
      texto: 'Claro! Aqui está a priorização de hoje:',
      sugestao: sugestaoInicial,
    };
  }
  if (/campanha/.test(termo)) {
    return {
      tipo: 'campanha',
      texto:
        'Há duas oportunidades de campanha na carteira de demonstração. Podemos preparar um comunicado de reativação para clientes sem interação recente.',
    };
  }
  if (/suger|resposta|responder/.test(termo)) {
    return {
      tipo: 'sugestao',
      texto: 'Preparei uma sugestão de resposta para o cliente com a guia DAS vencida.',
      sugestao: sugestaoInicial,
    };
  }
  if (/resum.*(carteira|base|geral)/.test(termo)) {
    return { tipo: 'panorama', texto: 'Aqui está o resumo da carteira de demonstração:' };
  }
  if (/e-?mail|resum/.test(termo)) {
    return {
      tipo: 'emails',
      texto:
        'Resumo dos e-mails de demonstração: Comercial Farol enviou notas fiscais, Alfa Consultoria pediu orientação sobre o Simples Nacional e Restaurante Sabor & Cia solicitou confirmação de boleto.',
    };
  }
  if (/cliente|documento|prazo|venc/.test(termo)) {
    return {
      tipo: 'prioridades',
      texto: 'Estes são os pontos de atenção da carteira de demonstração:',
      sugestao: sugestaoInicial,
    };
  }
  return {
    tipo: 'texto',
    texto:
      'Posso ajudar a priorizar pendências, resumir e-mails, sugerir respostas ou preparar uma campanha. Qual dessas tarefas você quer explorar?',
  };
}
