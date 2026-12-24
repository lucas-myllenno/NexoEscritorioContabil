import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Icone, NomeIcone } from '../../shared/icone';

const navegacao: { titulo: string; icone: NomeIcone; rota: string }[] = [
  { titulo: 'Painel', icone: 'painel', rota: '/painel' },
  { titulo: 'Clientes', icone: 'clientes', rota: '/clientes' },
  { titulo: 'Contatos', icone: 'contato', rota: '/contatos' },
  { titulo: 'Campanhas', icone: 'campanha', rota: '/campanhas' },
  { titulo: 'E-mails', icone: 'email', rota: '/emails' },
  { titulo: 'Documentos', icone: 'documento', rota: '/documentos' },
  { titulo: 'IA', icone: 'brilho', rota: '/ia' },
];

export interface InformacaoNavegacao {
  titulo: string;
  descricao: string;
}

@Component({
  selector: 'nexo-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatCardModule,
    MatListModule,
    MatMenuModule,
    MatSidenavModule,
    Icone,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly totalContatos = input<number>();
  readonly emailsNaoLidos = input(12);
  readonly movel = signal(false);
  readonly navegacao = navegacao;
  readonly menuAberto = signal(false);
  readonly buscar = output();
  readonly informacao = output<InformacaoNavegacao>();
  private readonly tamanhos = inject(BreakpointObserver);

  constructor() {
    const inscricao = this.tamanhos.observe('(max-width: 760px)').subscribe((estado) => {
      this.movel.set(estado.matches);
    });
    inject(DestroyRef).onDestroy(() => inscricao.unsubscribe());
  }

  solicitarBusca() {
    this.fecharMenu();
    this.buscar.emit();
  }

  fecharMenu() {
    this.menuAberto.set(false);
  }

  informar(titulo: string, descricao: string) {
    this.fecharMenu();
    this.informacao.emit({ titulo, descricao });
  }
}
