export type StatusEmpresa = 'Ativa' | 'Pendente' | 'Inativa';
export type CategoriaContato = 'Dono' | 'Financeiro' | 'Advogado' | 'Contador';

export interface EmpresaPainel {
  id: number;
  nome: string;
  segmento: string;
  cnpj: string;
  contato: string;
  email: string;
  categoria: CategoriaContato;
  categoriaSecundaria: CategoriaContato;
  documentosRecebidos: number;
  documentosTotal: number;
  status: StatusEmpresa;
  ultimaInteracao: string;
  sigla: string;
  contatosAdicionais?: { nome: string; email: string; categoria: CategoriaContato }[];
}

export const resumoSimulado = {
  documentosPendentes: 23,
  documentosVencendo: 5,
  campanhasAtivas: 6,
  resumo:
    'Você tem 23 documentos pendentes. A maioria é da Clínica Torres Odonto. Recomendo priorizar o envio do balancete de abril e o contrato da Vetor Logística.',
  sugestao: 'Criar lembrete automático para clientes com documentos em atraso?',
};

const primeiras: EmpresaPainel[] = [
  {
    id: 1,
    nome: 'Vetor Logística Ltda',
    segmento: 'Logística e Transporte',
    cnpj: '12.345.678/0001-90',
    contato: 'Rafael Almeida',
    email: 'rafael@vetorlog.com.br',
    categoria: 'Dono',
    categoriaSecundaria: 'Financeiro',
    documentosRecebidos: 8,
    documentosTotal: 10,
    status: 'Ativa',
    ultimaInteracao: 'Hoje, 09:42',
    sigla: 'VL',
  },
  {
    id: 2,
    nome: 'Azul Contábil S.S.',
    segmento: 'Serviços Contábeis',
    cnpj: '45.678.901/0001-23',
    contato: 'Camila Duarte',
    email: 'camila@azulcontabil.com.br',
    categoria: 'Financeiro',
    categoriaSecundaria: 'Contador',
    documentosRecebidos: 12,
    documentosTotal: 12,
    status: 'Ativa',
    ultimaInteracao: 'Ontem',
    sigla: 'AZ',
  },
  {
    id: 3,
    nome: 'Clínica Torres Odonto',
    segmento: 'Saúde',
    cnpj: '78.901.234/0001-56',
    contato: 'Dr. Paulo Torres',
    email: 'paulo@clinicators.com.br',
    categoria: 'Dono',
    categoriaSecundaria: 'Advogado',
    documentosRecebidos: 5,
    documentosTotal: 10,
    status: 'Pendente',
    ultimaInteracao: '12 de mai',
    sigla: 'CT',
  },
  {
    id: 4,
    nome: 'Nexa Tech Soluções',
    segmento: 'Tecnologia',
    cnpj: '98.765.432/0001-10',
    contato: 'Beatriz Nogueira',
    email: 'bia@nexatech.com.br',
    categoria: 'Dono',
    categoriaSecundaria: 'Financeiro',
    documentosRecebidos: 9,
    documentosTotal: 10,
    status: 'Ativa',
    ultimaInteracao: '10 de mai',
    sigla: 'NE',
  },
  {
    id: 5,
    nome: 'Almeida & Prado Advocacia',
    segmento: 'Jurídico',
    cnpj: '23.456.789/0001-67',
    contato: 'Thiago Prado',
    email: 'thiago@almeidaprado.com.br',
    categoria: 'Advogado',
    categoriaSecundaria: 'Contador',
    documentosRecebidos: 7,
    documentosTotal: 10,
    status: 'Ativa',
    ultimaInteracao: '09 de mai',
    sigla: 'AM',
  },
];

export function criarEmpresasSimuladas(): EmpresaPainel[] {
  const segmentos = ['Comércio', 'Serviços', 'Tecnologia', 'Saúde', 'Indústria'];
  const demais = Array.from({ length: 123 }, (_, posicao): EmpresaPainel => {
    const id = posicao + 6;
    return {
      id,
      nome: `Empresa ${String(id).padStart(3, '0')}`,
      segmento: segmentos[posicao % segmentos.length],
      cnpj: `00.000.${String(id).padStart(3, '0')}/0001-00`,
      contato: `Contato ${id}`,
      email: `contato${id}@exemplo.com.br`,
      categoria: 'Dono',
      categoriaSecundaria: 'Financeiro',
      documentosRecebidos: 6,
      documentosTotal: 10,
      status: id < 114 ? 'Ativa' : id < 125 ? 'Pendente' : 'Inativa',
      ultimaInteracao: '08 de mai',
      sigla: 'EM',
    };
  });
  return [...primeiras.map((empresa) => ({ ...empresa })), ...demais];
}

export function filtrarEmpresas(
  empresas: EmpresaPainel[],
  busca: string,
  status: StatusEmpresa | 'Todas',
): EmpresaPainel[] {
  const normalizar = (valor: string) =>
    valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const termo = normalizar(busca.trim());
  return empresas.filter(
    (empresa) =>
      (status === 'Todas' || empresa.status === status) &&
      (!termo ||
        [
          empresa.nome,
          empresa.cnpj,
          empresa.contato,
          empresa.email,
          empresa.segmento,
          ...(empresa.contatosAdicionais ?? []).flatMap((contato) => [contato.nome, contato.email]),
        ].some((valor) => normalizar(valor).includes(termo))),
  );
}

export function gerarCsv(empresas: EmpresaPainel[]): string {
  const escapar = (valor: string) => {
    const seguro = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
    return `"${seguro.replace(/"/g, '""')}"`;
  };
  return [
    ['Empresa', 'CNPJ', 'Segmento', 'Contato', 'E-mail', 'Status'],
    ...empresas.map((e) => [e.nome, e.cnpj, e.segmento, e.contato, e.email, e.status]),
  ]
    .map((linha) => linha.map(escapar).join(';'))
    .join('\r\n');
}
