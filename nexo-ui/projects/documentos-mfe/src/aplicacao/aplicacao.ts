import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'nexo-raiz',
  styleUrl: './aplicacao.scss',
  templateUrl: './aplicacao.html',
})
export class Aplicacao {
  protected readonly titulo = signal('documentos-mfe');
}
