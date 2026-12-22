import {
  criarCampanhasSimuladas, filtrarCampanhas, progressoEnvio,
} from '../projects/campanhas-mfe/src/app/campanhas/campanhas.dados';

describe('Campanhas de e-mail', () => {
  const campanhas = criarCampanhasSimuladas();

  it('gera a carteira e calcula o progresso', () => {
    expect(campanhas).toHaveLength(12);
    expect(campanhas.filter((c) => c.status === 'Ativa' || c.status === 'Enviando')).toHaveLength(8);
    expect(progressoEnvio(campanhas[1])).toBe(72);
    expect(progressoEnvio({ ...campanhas[0], destinatarios: 0 })).toBe(0);
  });

  it('combina busca, status, categoria e período', () => {
    expect(filtrarCampanhas(campanhas, 'vetor logistica', 'Enviando', 'Financeiro', 30)).toHaveLength(1);
    expect(filtrarCampanhas(campanhas, 'calendario', 'Todos', 'Todas', 7)[0].status).toBe('Rascunho');
    expect(filtrarCampanhas(campanhas, '', 'Todos', 'Todas', 7)).toHaveLength(4);
    expect(filtrarCampanhas(campanhas, 'inexistente', 'Todos', 'Todas', 30)).toHaveLength(0);
  });

  it('retorna dados independentes', () => {
    const copia = criarCampanhasSimuladas();
    copia[0].nome = 'Alterada';
    copia[0].clientes?.push('Outro');
    expect(campanhas[0].nome).toBe('Lembrete de guias de DAS - Janeiro');
    expect(campanhas[0].clientes).not.toContain('Outro');
  });
});
