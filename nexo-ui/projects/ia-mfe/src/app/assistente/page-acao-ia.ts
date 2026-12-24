import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface DadosAcaoIa {
  modo: 'editar' | 'informacao';
  titulo: string;
  texto: string;
  detalhes?: string[];
  destino?: string;
}

@Component({
  selector: 'nexo-page-acao-ia',
  imports: [FormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  templateUrl: './page-acao-ia.html',
})
export class PageAcaoIa {
  readonly dados = inject<DadosAcaoIa>(MAT_DIALOG_DATA);
  readonly texto = signal(this.dados.texto);
  private readonly referencia = inject(MatDialogRef<PageAcaoIa>);

  salvar() {
    if (this.texto().trim()) this.referencia.close(this.texto().trim());
  }

  abrirDestino() {
    this.referencia.close(true);
  }
}
