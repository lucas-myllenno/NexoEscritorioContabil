import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MensagemComposta } from './emails.estado';

export interface DadosComposicao extends Partial<MensagemComposta> {
  titulo: string;
  id?: number;
}

export interface ResultadoComposicao {
  dados: MensagemComposta;
  destino: 'enviados' | 'rascunhos';
  id?: number;
}

@Component({
  selector: 'nexo-page-composicao',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './page-composicao.html',
  styles: ['form{display:grid;gap:8px;min-width:min(440px,75vw)}'],
})
export class PageComposicao {
  readonly dados = inject<DadosComposicao>(MAT_DIALOG_DATA);
  private readonly referencia = inject(MatDialogRef<PageComposicao>);
  private readonly fabrica = inject(FormBuilder);
  readonly formulario = this.fabrica.nonNullable.group({
    destinatario: [this.dados.destinatario ?? '', [Validators.required, Validators.email]],
    assunto: [this.dados.assunto ?? '', Validators.required],
    corpo: [this.dados.corpo ?? '', Validators.required],
  });

  enviar() {
    if (!this.formulario.valid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.fechar('enviados');
  }

  salvarRascunho() {
    this.fechar('rascunhos');
  }

  private fechar(destino: ResultadoComposicao['destino']) {
    this.referencia.close({
      dados: this.formulario.getRawValue(),
      destino,
      id: this.dados.id,
    } satisfies ResultadoComposicao);
  }
}
