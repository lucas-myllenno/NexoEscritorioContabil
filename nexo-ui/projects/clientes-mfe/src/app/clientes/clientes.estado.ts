import { Injectable, signal } from '@angular/core';
import { criarClientesSimulados } from './clientes.dados';

@Injectable({ providedIn: 'root' })
export class EstadoClientes {
  readonly clientes = signal(criarClientesSimulados());
  readonly notificacoes = signal(3);
}
