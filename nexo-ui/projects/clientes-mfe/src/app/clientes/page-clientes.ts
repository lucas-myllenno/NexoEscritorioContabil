import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CategoriaContato, Cliente } from './clientes.dados';

export interface DadosPageClientes {
  tipo: 'empresa' | 'contato' | 'ficha' | 'documentos';
  clientes: Cliente[];
  cliente?: Cliente;
}

@Component({
  selector: 'nexo-page-clientes',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './page-clientes.html',
})
export class PageClientes {
  readonly dados = inject<DadosPageClientes>(MAT_DIALOG_DATA);
  private readonly referencia = inject(MatDialogRef<PageClientes>);
  private readonly fabrica = inject(FormBuilder);
  readonly categorias: CategoriaContato[] = ['Dono', 'Financeiro', 'Advogado', 'Contador'];
  readonly formulario = this.fabrica.nonNullable.group({
    nome: ['', Validators.required],
    cnpj: ['', Validators.required],
    segmento: ['', Validators.required],
    local: ['', Validators.required],
    contato: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    empresaId: [this.dados.cliente?.id ?? 0, Validators.min(1)],
    categoria: this.fabrica.nonNullable.control<CategoriaContato>('Dono', Validators.required),
  });

  salvar() {
    const valores = this.formulario.getRawValue();
    const obrigatorios =
      this.dados.tipo === 'empresa'
        ? (['nome', 'cnpj', 'segmento', 'local', 'contato', 'email'] as const)
        : (['empresaId', 'contato', 'email', 'categoria'] as const);
    if (obrigatorios.every((campo) => this.formulario.controls[campo].valid)) {
      this.referencia.close(valores);
    } else {
      obrigatorios.forEach((campo) => this.formulario.controls[campo].markAsTouched());
    }
  }
}
