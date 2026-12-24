import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CategoriaContato } from './painel.dados';

export interface NovoCliente {
  nome: string;
  segmento: string;
  cnpj: string;
  contato: string;
  email: string;
}

export interface NovoContato {
  empresaId: number;
  nome: string;
  email: string;
  categoria: CategoriaContato;
}

export interface DadosPagina {
  tipo: 'cliente' | 'contato' | 'lembrete' | 'informacao';
  titulo: string;
  descricao?: string;
  empresas?: { id: number; nome: string }[];
}

@Component({
  selector: 'nexo-page-painel',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './page-painel.html',
  styles: [':host{display:block} form{display:grid;gap:8px;min-width:min(340px,70vw)}'],
})
export class PagePainel {
  readonly dados = inject<DadosPagina>(MAT_DIALOG_DATA);
  readonly categorias: CategoriaContato[] = ['Dono', 'Financeiro', 'Advogado', 'Contador'];
  private readonly referencia = inject(MatDialogRef<PagePainel>);
  private readonly fabrica = inject(FormBuilder);
  readonly formulario = this.fabrica.nonNullable.group({
    nome: ['', Validators.required],
    segmento: ['', Validators.required],
    cnpj: ['', Validators.required],
    contato: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });
  readonly formularioContato = this.fabrica.nonNullable.group({
    empresaId: [0, Validators.min(1)],
    nome: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    categoria: this.fabrica.nonNullable.control<CategoriaContato>('Dono', Validators.required),
  });

  salvarCliente() {
    if (this.formulario.valid) this.referencia.close(this.formulario.getRawValue());
    else this.formulario.markAllAsTouched();
  }

  salvarContato() {
    if (this.formularioContato.valid) this.referencia.close(this.formularioContato.getRawValue());
    else this.formularioContato.markAllAsTouched();
  }

  confirmar() {
    this.referencia.close(true);
  }
}
