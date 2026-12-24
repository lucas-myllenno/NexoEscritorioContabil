export const etiquetasEmail = ['Dono', 'Financeiro', 'Advogado', 'Contador'] as const;
export type EtiquetaEmail = (typeof etiquetasEmail)[number];
export type PastaEmail =
  'entrada' | 'arquivados' | 'lixeira' | 'enviados' | 'adiados' | 'rascunhos';
export type FiltroEmail = 'Todos' | 'Não lidos' | 'Dono' | 'Financeiro' | 'Hoje' | 'Arquivados';

export interface AnexoEmail {
  nome: string;
  tamanho: string;
  conteudoBase64: string;
}

export interface Email {
  id: number;
  remetente: string;
  endereco: string;
  assunto: string;
  corpo: string;
  assinatura: string;
  etiquetas: EtiquetaEmail[];
  data: string;
  ordem: number;
  hoje: boolean;
  lido: boolean;
  favorito: boolean;
  pasta: PastaEmail;
  destinatario?: string;
  adiadoAte?: number;
  anexo?: AnexoEmail;
  resumo?: string;
  sugestao?: string;
}

const exemplos = [
  [
    'Comercial Farol Ltda.',
    'contato@comercialfarol.com.br',
    'Envio das notas fiscais de novembro',
    'Dono',
    'Financeiro',
  ],
  [
    'Alfa Consultoria',
    'contato@alfaconsultoria.com.br',
    'Dúvida sobre apuração do Simples Nacional',
    'Financeiro',
  ],
  [
    'Restaurante Sabor & Cia',
    'financeiro@saborecia.com.br',
    'Fatura de novembro - boleto em anexo',
    'Financeiro',
  ],
  ['Loja Trilha Urbana', 'contato@trilhaurbana.com.br', 'Alteração de endereço cadastral', 'Dono'],
  [
    'Distribuidora Prisma',
    'rh@prismadistribuidora.com.br',
    'Re: Folha de pagamento outubro',
    'Contador',
  ],
  ['João Pedro Mendes', 'joao@jmendes.com.br', 'Certidão negativa vencendo', 'Dono'],
  [
    'Studio Mila Arquitetura',
    'mila@studiomila.com.br',
    'Contrato assinado e documentos',
    'Advogado',
  ],
  ['Vetor Logística', 'financeiro@vetorlog.com.br', 'Envio do balancete mensal', 'Financeiro'],
  ['Clínica Torres Odonto', 'paulo@clinicatorres.com.br', 'Documentos pendentes', 'Dono'],
  ['Azul Contábil', 'equipe@azulcontabil.com.br', 'Conferência de lançamentos', 'Contador'],
  ['Agro Lopes', 'contato@agrolopes.com.br', 'Dúvida sobre impostos', 'Financeiro'],
  ['Lumen Modas', 'camila@lumenmodas.com.br', 'Comprovante de pagamento', 'Financeiro'],
  ['Padaria Souza', 'contato@padariasouza.com.br', 'Solicitação de relatório', 'Dono'],
  ['TechSantos', 'bruno@techsantos.com.br', 'Próximos vencimentos', 'Financeiro'],
  ['Oliveira Consultoria', 'lucas@oliveiraconsultoria.com.br', 'Revisão do contrato', 'Advogado'],
  ['Ferreira Contábil', 'thiago@ferreiracontabil.com.br', 'Fechamento do mês', 'Contador'],
  ['Almeida Estruturas', 'rafael@almeidaestruturas.com.br', 'Guias disponíveis', 'Dono'],
  ['Prado Advocacia', 'juliana@pradoadvocacia.com.br', 'Atualização cadastral', 'Advogado'],
  ['Nexa Tech', 'bia@nexatech.com.br', 'Notas de serviços', 'Financeiro'],
  ['Mercado Verde', 'contato@mercadoverde.com.br', 'Relatório de receitas', 'Dono'],
] as const;

const datas = ['09:42', '08:17', 'Ontem', 'Ontem', '12/11', '11/11', '10/11'];

export function criarEmailsSimulados(): Email[] {
  return exemplos.map(([remetente, endereco, assunto, categoria, secundaria], i) => ({
    id: i + 1,
    remetente,
    endereco,
    assunto,
    corpo:
      i === 0
        ? 'Olá, Marina!\n\nEncaminhamos em anexo as notas fiscais de venda referentes ao mês de novembro, incluindo os arquivos XML e PDF para lançamento no sistema.\n\nPoderia, por favor, confirmar o recebimento e nos orientar sobre os prazos para a apuração dos impostos deste período?\n\nFicamos no aguardo e agradecemos desde já!\n\nAtenciosamente,'
        : `Olá, Marina!\n\nEstamos entrando em contato sobre o assunto “${assunto}”. Poderia verificar e nos orientar sobre os próximos passos?\n\nAgradecemos a atenção e aguardamos seu retorno.\n\nAtenciosamente,`,
    assinatura:
      i === 0
        ? 'Equipe Comercial Farol\nComercial Farol Ltda. | CNPJ 12.345.678/0001-90\n(11) 3456-7890'
        : remetente,
    etiquetas: secundaria ? [categoria, secundaria] : [categoria],
    data: datas[i] ?? `${String(Math.max(1, 16 - i)).padStart(2, '0')}/11`,
    ordem: 1000 - i,
    hoje: i < 2,
    lido: i >= 12,
    favorito: false,
    pasta: 'entrada',
    ...(i === 0
      ? {
          anexo: { ...anexoDemonstracao },
          resumo:
            'Cliente enviou as NFs de novembro e aguarda confirmação de recebimento e orientação sobre prazos de apuração. Anexos: 1 arquivo ZIP.',
          sugestao:
            'Olá, equipe! Recebemos as notas fiscais de novembro. Já iniciaremos a apuração e retornaremos com os prazos até amanhã. Obrigada!',
        }
      : {}),
  }));
}

export function filtrarEmails(
  emails: Email[],
  filtro: FiltroEmail,
  pasta: PastaEmail,
  busca: string,
  favoritos: boolean,
  ordem: 'recentes' | 'antigos',
) {
  const normalizar = (texto: string) =>
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const termo = normalizar(busca);
  return emails
    .filter(
      (email) =>
        email.pasta === (filtro === 'Arquivados' ? 'arquivados' : pasta) &&
        (filtro !== 'Não lidos' || !email.lido) &&
        (filtro !== 'Hoje' || email.hoje) &&
        ((filtro !== 'Dono' && filtro !== 'Financeiro') || email.etiquetas.includes(filtro)) &&
        (!favoritos || email.favorito) &&
        (!termo ||
          normalizar(
            `${email.remetente} ${email.endereco} ${email.assunto} ${email.corpo} ${email.etiquetas.join(' ')}`,
          ).includes(termo)),
    )
    .sort((a, b) => (ordem === 'recentes' ? b.ordem - a.ordem : a.ordem - b.ordem));
}

export function resumirEmail(email: Email) {
  return (
    email.resumo ??
    `“${email.assunto}” foi enviado por ${email.remetente}. O remetente solicita orientação sobre os próximos passos.`
  );
}

export function sugerirResposta(email: Email) {
  return (
    email.sugestao ??
    `Olá, ${email.remetente}! Recebemos sua mensagem sobre ${email.assunto.toLowerCase()}. Vamos analisar e retornaremos em breve. Obrigada!`
  );
}

import { anexoDemonstracao } from './anexo-demonstracao';
