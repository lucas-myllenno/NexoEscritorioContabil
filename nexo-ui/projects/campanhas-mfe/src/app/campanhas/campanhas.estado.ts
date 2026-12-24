import { Injectable, signal } from '@angular/core';
import {
  Campanha,
  CategoriaCampanha,
  criarCampanhasSimuladas,
  EventoEnvio,
  eventosIniciais,
  StatusCampanha,
} from './campanhas.dados';

export interface DadosNovaCampanha {
  nome: string;
  categoria: CategoriaCampanha;
  destinatarios: number;
  conteudo: string;
}

@Injectable({ providedIn: 'root' })
export class EstadoCampanhas {
  readonly campanhas = signal(criarCampanhasSimuladas());
  readonly eventos = signal<EventoEnvio[]>(eventosIniciais.map((e) => ({ ...e })));

  criar(dados: DadosNovaCampanha) {
    const id = Math.max(0, ...this.campanhas().map((c) => c.id)) + 1;
    const campanha: Campanha = {
      ...dados,
      id,
      descricao: 'Rascunho salvo agora',
      status: 'Rascunho',
      abertura: null,
      enviados: 0,
      diasAtras: 0,
      icone: 'lapis',
    };
    this.campanhas.update((lista) => [campanha, ...lista]);
  }

  editar(id: number, dados: DadosNovaCampanha) {
    this.campanhas.update((lista) =>
      lista.map((c) => (c.id === id ? { ...c, ...dados, descricao: 'Rascunho editado agora' } : c)),
    );
  }

  alterarStatus(id: number, status: StatusCampanha) {
    this.campanhas.update((lista) =>
      lista.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              descricao:
                status === 'Enviando'
                  ? `Enviando para ${c.enviados} de ${c.destinatarios} clientes`
                  : status === 'Pausada'
                    ? 'Pausada agora'
                    : c.descricao,
            }
          : c,
      ),
    );
  }

  simularEnvio() {
    const enviando = this.campanhas().find(
      (c) => c.status === 'Enviando' && c.enviados < c.destinatarios,
    );
    if (!enviando) return;
    const enviados = Math.min(enviando.enviados + 1, enviando.destinatarios);
    this.campanhas.update((lista) =>
      lista.map((c) =>
        c.id === enviando.id
          ? {
              ...c,
              enviados,
              status: enviados === c.destinatarios ? 'Concluída' : 'Enviando',
              descricao:
                enviados === c.destinatarios
                  ? 'Concluída agora'
                  : `Enviando para ${enviados} de ${c.destinatarios} clientes`,
            }
          : c,
      ),
    );
    const exemplo = eventosIniciais[(enviados - 1) % eventosIniciais.length];
    this.eventos.update((lista) =>
      [
        { email: exemplo.email, evento: 'E-mail entregue' as const, quando: 'agora' },
        ...lista.map((e) => (e.quando === 'agora' ? { ...e, quando: 'há 5s' } : e)),
      ].slice(0, 6),
    );
  }
}
