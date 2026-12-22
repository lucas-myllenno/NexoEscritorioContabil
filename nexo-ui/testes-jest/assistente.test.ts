import {
  clientesAtencao, conversaInicial, documentosIa, responderPergunta, sugestaoInicial,
} from '../projects/ia-mfe/src/app/assistente/assistente.dados';

describe('Assistente Nexo IA', () => {
  it('cria uma conversa inicial independente', () => {
    const primeira = conversaInicial();
    primeira.mensagens[0].texto = 'Alterado';
    expect(conversaInicial().mensagens).toHaveLength(3);
    expect(conversaInicial().mensagens[0].texto).toContain('Mariana');
  });

  it('seleciona respostas demonstrativas por intenção', () => {
    expect(responderPergunta('Priorize as pendências').tipo).toBe('prioridades');
    expect(responderPergunta('Resumir e-mails').tipo).toBe('emails');
    expect(responderPergunta('Criar campanha').tipo).toBe('campanha');
    expect(responderPergunta('Sugerir resposta').sugestao).toBe(sugestaoInicial);
    expect(responderPergunta('Criar resumo da carteira').tipo).toBe('panorama');
    expect(responderPergunta('Olá').tipo).toBe('texto');
  });

  it('disponibiliza os itens de atenção e vencimento', () => {
    expect(clientesAtencao[0].prioridade).toBe('Alta');
    expect(documentosIa.filter((d) => !d.vencido)).toHaveLength(5);
  });
});
