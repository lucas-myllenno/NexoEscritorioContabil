import {
  criarEmailsSimulados, filtrarEmails, resumirEmail, sugerirResposta,
} from '../projects/emails-mfe/src/app/emails/emails.dados';

describe('Caixa de entrada', () => {
  const emails = criarEmailsSimulados();

  it('gera mensagens e mantém os exemplos independentes', () => {
    expect(emails.filter((e) => !e.lido)).toHaveLength(12);
    const copia = criarEmailsSimulados();
    copia[0].etiquetas.push('Contador');
    expect(emails[0].etiquetas).toEqual(['Dono', 'Financeiro']);
    expect(copia[0].anexo?.conteudoBase64).toBeTruthy();
  });

  it('combina busca, pasta, etiquetas e ordenação', () => {
    expect(filtrarEmails(emails, 'Não lidos', 'entrada', '', false, 'recentes')).toHaveLength(12);
    expect(filtrarEmails(emails, 'Hoje', 'entrada', '', false, 'recentes')).toHaveLength(2);
    expect(filtrarEmails(emails, 'Dono', 'entrada', 'notas fiscais', false, 'recentes')[0].id).toBe(1);
    expect(filtrarEmails(emails, 'Todos', 'entrada', 'clinica torres', false, 'recentes')[0].remetente).toBe('Clínica Torres Odonto');
    expect(filtrarEmails(emails, 'Arquivados', 'arquivados', '', false, 'recentes')).toHaveLength(0);
    expect(filtrarEmails(emails, 'Todos', 'entrada', '', false, 'antigos')[0].id).toBe(20);
  });

  it('fornece resumo e sugestão locais', () => {
    expect(resumirEmail(emails[0])).toContain('NFs de novembro');
    expect(sugerirResposta(emails[0])).toContain('Recebemos');
    expect(resumirEmail(emails[1])).toContain(emails[1].remetente);
  });
});
