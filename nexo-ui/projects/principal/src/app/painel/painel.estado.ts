import { Injectable, signal } from '@angular/core';
import { criarEmpresasSimuladas, EmpresaPainel } from './painel.dados';
import { NovoCliente, NovoContato } from './janela-painel';

@Injectable({ providedIn: 'root' })
export class EstadoPainel {
  readonly empresas = signal<EmpresaPainel[]>(criarEmpresasSimuladas());
  readonly notificacoesNaoLidas = signal(3);
  readonly lembretesCriados = signal(0);

  adicionarCliente(dados: NovoCliente) {
    const id = Math.max(0, ...this.empresas().map((empresa) => empresa.id)) + 1;
    const sigla = dados.nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0] ?? '')
      .join('')
      .toUpperCase();
    this.empresas.update((empresas) => [
      {
        ...dados,
        id,
        sigla,
        status: 'Ativa',
        categoria: 'Dono',
        categoriaSecundaria: 'Financeiro',
        documentosRecebidos: 0,
        documentosTotal: 0,
        ultimaInteracao: 'Agora',
      },
      ...empresas,
    ]);
  }

  adicionarContato(dados: NovoContato) {
    this.empresas.update((empresas) =>
      empresas.map((empresa) =>
        empresa.id === dados.empresaId
          ? {
              ...empresa,
              contatosAdicionais: [
                ...(empresa.contatosAdicionais ?? []),
                { nome: dados.nome, email: dados.email, categoria: dados.categoria },
              ],
            }
          : empresa,
      ),
    );
  }
}
