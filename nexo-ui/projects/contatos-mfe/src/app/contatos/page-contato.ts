import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { categorias, Contato } from './contatos.dados';

export interface DadosContato {
  modo: 'novo' | 'detalhes' | 'informacao';
  contato?: Contato;
  empresas?: string[];
  titulo?: string;
  descricao?: string;
}

@Component({
  selector: 'nexo-page-contato',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './page-contato.html',
  styles: ['form{display:grid;gap:8px;min-width:min(340px,70vw)}'],
})
export class PageContato {
  readonly dados = inject<DadosContato>(MAT_DIALOG_DATA);
  readonly categorias = categorias;
  private readonly referencia = inject(MatDialogRef<PageContato>);
  private readonly fabrica = inject(FormBuilder);
  readonly formulario = this.fabrica.nonNullable.group({
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    empresa: ['', Validators.required],
    categoria: this.fabrica.nonNullable.control<Contato['categoria']>('Dono', Validators.required),
  });

  salvar() {
    if (this.formulario.valid) this.referencia.close(this.formulario.getRawValue());
    else this.formulario.markAllAsTouched();
  }
}
