import { computed, Injectable, signal } from '@angular/core';
import { ConversaIa, conversaInicial, MensagemIa, responderPergunta } from './assistente.dados';

@Injectable({ providedIn: 'root' })
export class EstadoAssistente {
  readonly conversas = signal<ConversaIa[]>([conversaInicial()]);
  readonly selecionada = signal(1);
  readonly atual = computed(() => this.conversas().find((c) => c.id === this.selecionada()));

  novaConversa() {
    const id = Math.max(0, ...this.conversas().map((c) => c.id)) + 1;
    this.conversas.update((lista) => [{ id, titulo: 'Nova conversa', mensagens: [] }, ...lista]);
    this.selecionada.set(id);
  }

  enviar(texto: string, anexo?: string) {
    const pergunta = texto.trim();
    if (!pergunta && !anexo) return;
    const resposta = responderPergunta(pergunta);
    this.conversas.update((lista) =>
      lista.map((c) => {
        if (c.id !== this.selecionada()) return c;
        const proximo = Math.max(0, ...c.mensagens.map((m) => m.id)) + 1;
        const mensagens: MensagemIa[] = [
          ...c.mensagens,
          {
            id: proximo,
            autor: 'usuario',
            tipo: 'texto',
            texto: pergunta || 'Arquivo anexado',
            anexo,
          },
          { id: proximo + 1, autor: 'assistente', ...resposta },
        ];
        if (anexo)
          mensagens[mensagens.length - 1].texto +=
            ' O arquivo foi identificado pelo nome e ainda não foi analisado.';
        return {
          ...c,
          titulo: c.mensagens.length ? c.titulo : (pergunta || anexo || 'Conversa').slice(0, 38),
          mensagens,
        };
      }),
    );
  }

  atualizarMensagem(id: number, dados: Partial<Pick<MensagemIa, 'sugestao' | 'avaliacao'>>) {
    this.conversas.update((lista) =>
      lista.map((c) =>
        c.id === this.selecionada()
          ? {
              ...c,
              mensagens: c.mensagens.map((m) => (m.id === id ? { ...m, ...dados } : m)),
            }
          : c,
      ),
    );
  }
}
