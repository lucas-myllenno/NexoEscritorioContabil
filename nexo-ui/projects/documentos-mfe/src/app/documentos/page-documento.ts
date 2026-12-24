import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  CategoriaDocumento,
  Documento,
  formatarVencimento,
  statusDocumento,
  StatusDocumento,
  TipoDocumento,
  tiposDocumento,
} from './documentos.dados';
import { DadosDocumento } from './documentos.estado';

export interface DadosPageDocumento {
  modo: 'novo' | 'detalhes' | 'editar';
  documento?: Documento;
  empresas: string[];
  responsaveis: string[];
}

@Component({
  selector: 'nexo-page-documento',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './page-documento.html',
  styles: ['form{display:grid;gap:8px;min-width:min(420px,75vw)}'],
})
export class PageDocumento {
  readonly dados = inject<DadosPageDocumento>(MAT_DIALOG_DATA);
  readonly editando = signal(this.dados.modo !== 'detalhes');
  readonly arquivo = signal<File | undefined>(this.dados.documento?.arquivo);
  readonly tipos = tiposDocumento;
  readonly statuses = statusDocumento;
  readonly categorias: CategoriaDocumento[] = ['Financeiro', 'Dono', 'Contador'];
  readonly formatarData = formatarVencimento;
  private readonly referencia = inject(MatDialogRef<PageDocumento>);
  private readonly fabrica = inject(FormBuilder);
  readonly formulario = this.fabrica.nonNullable.group({
    nome: [this.dados.documento?.nome ?? '', Validators.required],
    tipo: this.fabrica.nonNullable.control<TipoDocumento>(
      this.dados.documento?.tipo ?? 'Contratos',
      Validators.required,
    ),
    empresa: [this.dados.documento?.empresa ?? '', Validators.required],
    responsavel: [this.dados.documento?.responsavel ?? '', Validators.required],
    categoria: this.fabrica.nonNullable.control<CategoriaDocumento>(
      this.dados.documento?.categoria ?? 'Financeiro',
    ),
    vencimento: [this.dados.documento?.vencimento ?? '', Validators.required],
    status: this.fabrica.nonNullable.control<StatusDocumento>(
      this.dados.documento?.status ?? 'Pendente',
    ),
    progresso: [this.dados.documento?.progresso ?? 0, [Validators.min(0), Validators.max(100)]],
  });

  selecionarArquivo(evento: Event) {
    const arquivo = (evento.target as HTMLInputElement).files?.[0];
    if (!arquivo) return;
    this.arquivo.set(arquivo);
    this.formulario.controls.nome.setValue(arquivo.name);
  }

  salvar() {
    if (!this.formulario.valid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const dados = this.formulario.getRawValue();
    if (dados.status === 'Concluído' || dados.progresso === 100) {
      dados.status = 'Concluído';
      dados.progresso = 100;
    }
    this.referencia.close({ ...dados, arquivo: this.arquivo() } satisfies DadosDocumento);
  }
}
