import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Campanha, CategoriaCampanha, categoriasCampanha, EventoEnvio } from './campanhas.dados';
import { DadosNovaCampanha } from './campanhas.estado';

export interface DadosPageCampanha {
  modo: 'nova' | 'ia' | 'editar' | 'detalhes' | 'eventos' | 'informacao';
  campanha?: Campanha;
  eventos?: EventoEnvio[];
  titulo?: string;
  descricao?: string;
}

@Component({
  selector: 'nexo-page-campanha',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './page-campanha.html',
  styles: ['form{display:grid;gap:8px;min-width:min(380px,75vw)}'],
})
export class PageCampanha {
  readonly dados = inject<DadosPageCampanha>(MAT_DIALOG_DATA);
  readonly categorias = categoriasCampanha;
  private readonly referencia = inject(MatDialogRef<PageCampanha>);
  private readonly fabrica = inject(FormBuilder);
  readonly formulario = this.fabrica.nonNullable.group({
    nome: ['', Validators.required],
    categoria: this.fabrica.nonNullable.control<CategoriaCampanha>(
      'Financeiro',
      Validators.required,
    ),
    destinatarios: [200, [Validators.required, Validators.min(1)]],
    conteudo: ['', Validators.required],
  });

  constructor() {
    if (this.dados.modo === 'editar' && this.dados.campanha) {
      const campanha = this.dados.campanha;
      this.formulario.patchValue({
        nome: campanha.nome,
        categoria: campanha.categoria,
        destinatarios: campanha.destinatarios || 200,
        conteudo: campanha.conteudo ?? '',
      });
    }
  }

  gerarTexto() {
    const nome = this.formulario.controls.nome.value.trim() || 'Comunicado aos clientes';
    const categoria = this.formulario.controls.categoria.value.toLowerCase();
    this.formulario.controls.conteudo.setValue(
      `Olá! Compartilhamos as informações sobre ${nome.toLowerCase()}. Nossa equipe está à disposição para esclarecer dúvidas sobre o tema ${categoria}.`,
    );
  }

  salvar() {
    if (this.formulario.valid) {
      const dados: DadosNovaCampanha = this.formulario.getRawValue();
      this.referencia.close(dados);
    } else this.formulario.markAllAsTouched();
  }
}
