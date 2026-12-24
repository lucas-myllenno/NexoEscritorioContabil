import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Documento, formatarVencimento } from './documentos.dados';

@Component({
  selector: 'nexo-page-lembretes',
  imports: [MatButtonModule, MatCheckboxModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>Criar lembretes</h2>
    <mat-dialog-content>
      <p>Selecione os documentos para os lembretes locais.</p>
      <div class="grid gap-2">
        @for (doc of documentos; track doc.id) {
          <mat-checkbox
            [checked]="selecionados().has(doc.id)"
            (change)="marcar(doc.id, $event.checked)">
            {{ doc.nome }} · {{ formatarData(doc.vencimento) }}
          </mat-checkbox>
        } @empty {
          <p>Nenhum documento próximo do vencimento.</p>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button [disabled]="!selecionados().size" (click)="confirmar()">
        Criar lembretes
      </button>
    </mat-dialog-actions>
  `,
})
export class PageLembretes {
  readonly documentos = inject<Documento[]>(MAT_DIALOG_DATA);
  readonly selecionados = signal(new Set(this.documentos.map((d) => d.id)));
  readonly formatarData = formatarVencimento;
  private readonly referencia = inject(MatDialogRef<PageLembretes>);

  marcar(id: number, marcado: boolean) {
    this.selecionados.update((atuais) => {
      const novos = new Set(atuais);
      if (marcado) novos.add(id);
      else novos.delete(id);
      return novos;
    });
  }

  confirmar() {
    this.referencia.close([...this.selecionados()]);
  }
}
