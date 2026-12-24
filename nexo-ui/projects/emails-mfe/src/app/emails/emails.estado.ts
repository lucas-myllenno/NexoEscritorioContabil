import { Injectable, signal } from '@angular/core';
import { criarEmailsSimulados, Email, EtiquetaEmail, PastaEmail } from './emails.dados';

export interface MensagemComposta {
  destinatario: string;
  assunto: string;
  corpo: string;
}

@Injectable({ providedIn: 'root' })
export class EstadoEmails {
  readonly emails = signal(criarEmailsSimulados());

  atualizar(id: number, alteracoes: Partial<Email>) {
    this.emails.update((lista) =>
      lista.map((email) => (email.id === id ? { ...email, ...alteracoes } : email)),
    );
  }

  mover(ids: number[], pasta: PastaEmail) {
    const selecionados = new Set(ids);
    this.emails.update((lista) =>
      lista.map((email) =>
        selecionados.has(email.id) ? { ...email, pasta, lido: true, adiadoAte: undefined } : email,
      ),
    );
  }

  etiquetar(id: number, etiqueta: EtiquetaEmail) {
    this.emails.update((lista) =>
      lista.map((email) =>
        email.id === id
          ? {
              ...email,
              etiquetas: email.etiquetas.includes(etiqueta)
                ? email.etiquetas.filter((e) => e !== etiqueta)
                : [...email.etiquetas, etiqueta],
            }
          : email,
      ),
    );
  }

  adiar(id: number, ate: number) {
    this.atualizar(id, { pasta: 'adiados', adiadoAte: ate, lido: true });
  }

  devolverAdiados() {
    const agora = Date.now();
    this.emails.update((lista) =>
      lista.map((email) =>
        email.pasta === 'adiados' && email.adiadoAte !== undefined && email.adiadoAte <= agora
          ? { ...email, pasta: 'entrada', adiadoAte: undefined, lido: false }
          : email,
      ),
    );
  }

  compor(dados: MensagemComposta, pasta: 'enviados' | 'rascunhos', idExistente?: number) {
    const lista = this.emails();
    const id = idExistente ?? Math.max(0, ...lista.map((e) => e.id)) + 1;
    const mensagem: Email = {
      id,
      remetente: 'Mariana Costa',
      endereco: 'financeiro@nexo.com.br',
      destinatario: dados.destinatario,
      assunto: dados.assunto || '(Sem assunto)',
      corpo: dados.corpo,
      assinatura: 'Mariana Costa',
      etiquetas: [],
      data: 'Agora',
      ordem: Math.max(0, ...lista.map((e) => e.ordem)) + 1,
      hoje: true,
      lido: true,
      favorito: false,
      pasta,
    };
    this.emails.update((emails) => [mensagem, ...emails.filter((e) => e.id !== id)]);
    return id;
  }
}
