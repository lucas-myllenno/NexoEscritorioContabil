import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Icone } from '../../../../shared/icone';

@Component({
  selector: 'nexo-resumo-ia',
  imports: [MatButtonModule, Icone],
  templateUrl: './resumo-ia.html',
  styleUrl: './resumo-ia.scss',
})
export class ResumoIa {
  readonly texto = input.required<string>();
  readonly sugestao = input.required<string>();
  readonly criarLembrete = output();
  readonly gerarResumo = output();
  readonly informacao = output<{ titulo: string; descricao: string }>();

  informar(titulo: string, descricao: string) {
    this.informacao.emit({ titulo, descricao });
  }
}
