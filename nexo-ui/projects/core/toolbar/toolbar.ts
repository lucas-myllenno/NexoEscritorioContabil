import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Icone, NomeIcone } from '../../shared/icone';
import { MatIcon } from '@angular/material/icon';
import { MatBadge } from '@angular/material/badge';

@Component({
  selector: 'nexo-toolbar',
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    Icone,
    MatIcon,
    MatBadge,
  ],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss',
})
export class Toolbar {
  readonly titulo = input.required<string>();
  readonly subtitulo = input.required<string>();
  readonly iconeTitulo = input<NomeIcone>();
  readonly mostrarBusca = input(false);
  readonly acoesContextuais = input(false);
  readonly busca = input('');
  readonly buscaAlterada = output<string>();
  readonly novoCliente = output();
  readonly novoContato = output();
  readonly notificacoesNaoLidas = signal(3);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  alterarBusca(evento: Event) {
    this.buscaAlterada.emit((evento.target as HTMLInputElement).value);
  }

  lerNotificacoes() {
    this.notificacoesNaoLidas.set(0);
  }
}
