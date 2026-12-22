import {
  configuracaoTipos, criarDocumentosSimulados, filtrarDocumentos, formatarVencimento, tiposDocumento,
} from '../projects/documentos-mfe/src/app/documentos/documentos.dados';

describe('Carteira de documentos', () => {
  const documentos = criarDocumentosSimulados();

  it('distribui os documentos e pendências por tipo', () => {
    expect(documentos).toHaveLength(71);
    for (const tipo of tiposDocumento) {
      const lista = documentos.filter((d) => d.tipo === tipo);
      expect(lista).toHaveLength(configuracaoTipos[tipo].total);
      expect(lista.filter((d) => d.status !== 'Concluído')).toHaveLength(configuracaoTipos[tipo].abertos);
    }
    expect(documentos.filter((d) => d.status === 'Vencido')).toHaveLength(3);
    expect(documentos.filter((d) => d.status === 'Vencendo')).toHaveLength(4);
    expect(documentos.filter((d) => d.noMes && d.status === 'Concluído')).toHaveLength(28);
  });

  it('combina busca sem acentos, empresa, tipo e status', () => {
    expect(filtrarDocumentos(documentos, 'clinica sorriso', 'Pendente', 'Todas', 'Folha de Pagamento', 'recentes')[0].id).toBe(3);
    expect(filtrarDocumentos(documentos, 'inexistente', 'Todos', 'Todas', 'Todos', 'nome')).toHaveLength(0);
    const porPrazo = filtrarDocumentos(documentos, '', 'Todos', 'Todas', 'Todos', 'vencimento');
    expect(porPrazo[0].vencimento <= porPrazo[1].vencimento).toBe(true);
  });

  it('formata o vencimento e cria cópias independentes', () => {
    expect(formatarVencimento('2025-05-12')).toBe('12 de mai. de 2025');
    const copia = criarDocumentosSimulados();
    copia[0].progresso = 100;
    expect(documentos[0].progresso).toBe(65);
  });
});
