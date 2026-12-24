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
  olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  maisOpcoes: 'M12 5h.01M12 12h.01M12 19h.01',
  pessoa: 'M20 21v-2a7 7 0 0 0-14 0v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  conversa:
    'M21 11a9 9 0 0 1-13 8l-5 2 2-5a9 9 0 1 1 16-5zm-12-4c0 4 3 7 7 8l2-2-3-2-1 2-3-3 1-1-2-3z',
  lista: 'M3 6h3m3 0h12M3 12h3m3 0h12M3 18h3m3 0h12',
  baixo: 'm6 9 6 6 6-6',
  cima: 'm6 15 6-6 6 6',
  aviao: 'M22 2 9 15m13-13-8 20-5-7-7-5z',
  lapis: 'm4 16 12-12 4 4L8 20l-5 1zM13 7l4 4',
  grafico: 'M3 20h18M5 16l5-6 4 3 7-9M16 4h5v5',
  cursor: 'M4 3l15 10-7 1-3 7zM14 15l5 6',
  arquivo: 'M3 4h18v5H3zM5 9v11h14V9M9 13h6',
  lixeira: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v8m4-8v8',
  etiqueta: 'M3 4h8l10 10-7 7L3 10zM8 8h.01',
  relogio: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20m0-16v6l4 3',
  estrela: 'm12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4L5.8 21l1.2-6.5-5-5 7-1z',
  imprimir: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
  responder: 'M9 5 3 11l6 6m-6-6h10c5 0 8 3 8 8',
  grade: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  expandir: 'M14 3h7v7m0-7-8 8M10 21H3v-7m0 7 8-8',
  clipe: 'M8 12 15 5a4 4 0 0 1 6 6L10 22a6 6 0 0 1-8-8L13 3m-7 13 10-10',
  escudo: 'M12 22 4 18V5l8-3 8 3v13zM8 12l3 3 5-6',
  recibo: 'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM8 9h8m-8 4h8m-8 4h5',
  alerta: 'M12 3 2 21h20zM12 9v5m0 3h.01',
  enviar: 'M12 21V3m-7 7 7-7 7 7',
  copiar: 'M8 8h12v13H8zM16 8V3H3v13h5',
  positivo: 'M8 10v11H3V10zm0 1 5-8c2 0 3 2 2 5l-1 2h6a2 2 0 0 1 2 2l-2 7a3 3 0 0 1-3 2H8',
  negativo: 'M8 14V3H3v11zm0-1 5 8c2 0 3-2 2-5l-1-2h6a2 2 0 0 0 2-2l-2-7a3 3 0 0 0-3-2H8',
  microfone: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
  atualizar: 'M20 7v5h-5M4 17v-5h5m10-2a8 8 0 0 0-14-4m0 8a8 8 0 0 0 14 4',
  verificar: 'M4 12l5 5L20 6',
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
