import { Component, input } from '@angular/core';

const caminhos = {
  painel: 'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
  clientes:
    'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8 10v-2a4 4 0 0 0-3-3.9m0-10a4 4 0 0 1 0 7.8',
  contato: 'M20 21v-2a7 7 0 0 0-14 0v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  campanha: 'M3 10v4h4l10 5V5L7 10zm4 4 2 6h3l-2-5m10-8v10',
  email: 'M3 5h18v14H3zM3 7l9 7 9-7',
  documento: 'M5 3h9l5 5v13H5zM14 3v6h5',
  pasta: 'M3 7h7l2-3h9v15H3z',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14m5-2 5 5',
  sino: 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zm5 3h4',
  mais: 'M12 5v14M5 12h14',
  circuloMais: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-15v10m-5-5h10',
  filtro: 'M3 4h18l-7 8v7l-4 2v-9z',
  baixar: 'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',
  brilho: 'm12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  seta: 'M3 12h17m-6-6 6 6-6 6',
  calendario: 'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5',
  ajustes:
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8m0-14 2 3 3-1 3 3-1 3 3 2-3 2 1 3-3 3-3-1-2 3-2-3-3 1-3-3 1-3-3-2 3-2-1-3 3-3 3 1z',
  ajuda: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m-3-13a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.01',
  maleta: 'M3 7h18v14H3zM8 7V3h8v4M3 12h18',
  lampada: 'M9 18h6m-5 3h4m-6-7a7 7 0 1 1 8 0l-2 3h-4z',
  menu: 'M3 6h18M3 12h18M3 18h18',
} as const;

export type NomeIcone = keyof typeof caminhos;

@Component({
  selector: 'nexo-icone',
  template: '<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="caminhos[nome()]"/></svg>',
  styles: [
    ':host{display:inline-flex;width:1.35em;height:1.35em;flex-shrink:0;align-items:center} svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}',
  ],
})
export class Icone {
  readonly nome = input.required<NomeIcone>();
  protected readonly caminhos = caminhos;
}
