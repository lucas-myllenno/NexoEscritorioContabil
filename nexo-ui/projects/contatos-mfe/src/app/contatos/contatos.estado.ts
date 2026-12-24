import { Injectable, signal } from '@angular/core';
import { Contato, criarContatosSimulados, StatusContato } from './contatos.dados';

@Injectable({ providedIn: 'root' })
export class EstadoContatos {
  readonly contatos = signal(criarContatosSimulados());

  adicionar(dados: Pick<Contato, 'nome' | 'email' | 'empresa' | 'categoria'>) {
    const id = Math.max(0, ...this.contatos().map((c) => c.id)) + 1;
    const segmento = this.contatos().find((c) => c.empresa === dados.empresa)?.segmento ?? '';
    this.contatos.update((lista) => [
      {
        ...dados,
        id,
        segmento,
        status: 'Aguardando',
        ultimoContato: 'Agora',
        dataContato: Math.max(0, ...lista.map((c) => c.dataContato)) + 1,
        canal: 'email',
      },
      ...lista,
    ]);
  }

  alterarStatus(id: number, status: StatusContato) {
    this.contatos.update((lista) => lista.map((c) => (c.id === id ? { ...c, status } : c)));
  }
}
