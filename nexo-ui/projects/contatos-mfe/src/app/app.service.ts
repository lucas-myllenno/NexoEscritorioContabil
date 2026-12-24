import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Sidebar } from '../../../core/sidebar/sidebar';
import { Toolbar } from '../../../core/toolbar/toolbar';
import { Icone } from '../../../shared/icone';
import {
  Categoria,
  categorias,
  Contato,
  filtrarContatos,
  gerarCsvContatos,
  OrdemContato,
  StatusContato,
} from './contatos/contatos.dados';
import { EstadoContatos } from './contatos/contatos.estado';
import { DadosContato, PageContato } from './contatos/page-contato';

@Component({
  selector: 'nexo-contatos',
  imports: [
    Sidebar,
    Toolbar,
    Icone,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    MatTableModule,
  ],
  templateUrl: './contatos/page-contatos.html',
  styleUrl: './contatos/page-contatos.scss',
})
export class AppService {
  readonly Math = Math;
  readonly busca = signal('');
  readonly categoria = signal<Categoria | 'Todos'>('Todos');
  readonly status = signal<StatusContato | 'Todos'>('Todos');
  readonly ordem = signal<OrdemContato>('Mais recentes');
  readonly pagina = signal(0);
  readonly colunas = [
    'selecao',
    'contato',
    'empresa',
    'categoria',
    'status',
    'ultimoContato',
    'acoes',
  ];
  readonly selecionados = signal<Set<number>>(new Set());
  readonly compacta = signal(false);
  readonly categorias = categorias;
  readonly statusDisponiveis: (StatusContato | 'Todos')[] = [
    'Todos',
    'Ativo',
    'Aguardando',
    'Inativo',
  ];
  readonly ordens: OrdemContato[] = ['Mais recentes', 'Mais antigos', 'Nome A–Z', 'Nome Z–A'];
  readonly tamanho = 8;
  readonly paginas = computed(() => Math.ceil(this.filtrados().length / this.tamanho));
  readonly exibidos = computed(() =>
    this.filtrados().slice(this.pagina() * this.tamanho, (this.pagina() + 1) * this.tamanho),
  );
  readonly todosMarcados = computed(
    () => this.exibidos().length > 0 && this.exibidos().every((c) => this.selecionados().has(c.id)),
  );
  readonly paginasVisiveis = computed(() => {
    const total = this.paginas();
    const atual = this.pagina();
    return [...new Set([0, 1, 2, atual - 1, atual, atual + 1, total - 1])]
      .filter((p) => p >= 0 && p < total)
      .sort((a, b) => a - b);
  });
  private readonly estado = inject(EstadoContatos);
  readonly totalContatos = computed(() => this.estado.contatos().length);
  readonly filtrados = computed(() =>
    filtrarContatos(
      this.estado.contatos(),
      this.busca(),
      this.categoria(),
      this.status(),
      this.ordem(),
    ),
  );
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.pagina.set(0);
  }

  filtrarCategoria(categoria: Categoria | 'Todos') {
    this.categoria.set(categoria);
    this.pagina.set(0);
  }

  filtrarStatus(status: StatusContato | 'Todos') {
    this.status.set(status);
    this.pagina.set(0);
  }

  ordenar(ordem: OrdemContato) {
    this.ordem.set(ordem);
    this.pagina.set(0);
  }

  mudarPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.paginas()) this.pagina.set(pagina);
  }

  marcar(id: number, marcado: boolean) {
    this.selecionados.update((atuais) => {
      const novos = new Set(atuais);
      if (marcado) novos.add(id);
      else novos.delete(id);
      return novos;
    });
  }

  marcarPagina(marcado: boolean) {
    for (const contato of this.exibidos()) this.marcar(contato.id, marcado);
  }

  focoBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  novaEmpresa() {
    this.router.navigate(['/clientes'], { queryParams: { novo: '1' } });
  }

  novoContato() {
    const empresas = [...new Set(this.estado.contatos().map((c) => c.empresa))].sort();
    this.janela
      .open<PageContato, DadosContato, Pick<Contato, 'nome' | 'email' | 'empresa' | 'categoria'>>(
        PageContato,
        {
          data: { modo: 'novo', empresas },
          width: '440px',
          maxWidth: '95vw',
        },
      )
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.adicionar(dados);
        this.busca.set('');
        this.categoria.set('Todos');
        this.status.set('Todos');
        this.ordem.set('Mais recentes');
        this.pagina.set(0);
        this.notificar('Contato adicionado aos dados simulados.');
      });
  }

  detalhes(contato: Contato) {
    this.janela.open(PageContato, {
      data: { modo: 'detalhes', contato } satisfies DadosContato,
      width: '420px',
      maxWidth: '95vw',
    });
  }

  informar(titulo: string, descricao: string) {
    this.janela.open(PageContato, {
      data: { modo: 'informacao', titulo, descricao } satisfies DadosContato,
    });
  }

  alternarStatus(contato: Contato) {
    this.estado.alterarStatus(contato.id, contato.status === 'Inativo' ? 'Ativo' : 'Inativo');
    this.notificar(contato.status === 'Inativo' ? 'Contato reativado.' : 'Contato desativado.');
  }

  exportar() {
    const ids = this.selecionados();
    const lista = ids.size ? this.estado.contatos().filter((c) => ids.has(c.id)) : this.filtrados();
    const url = URL.createObjectURL(
      new Blob(['\ufeff', gerarCsvContatos(lista)], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'contatos.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.notificar('Exportação de contatos iniciada.');
  }

  sigla(nome: string) {
    return nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
  }

  private notificar(mensagem: string) {
    this.aviso.open(mensagem, 'Fechar', { duration: 3500 });
  }
}
