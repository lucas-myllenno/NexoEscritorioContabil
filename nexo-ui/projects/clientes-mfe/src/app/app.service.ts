import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Toolbar } from '../../../core/toolbar/toolbar';
import { Sidebar } from '../../../core/sidebar/sidebar';
import { Icone } from '../../../shared/icone';
import {
  Cliente,
  filtrarClientes,
  percentualDocumentos,
  StatusCliente,
  statusDisponiveis,
} from './clientes/clientes.dados';
import { EstadoClientes } from './clientes/clientes.estado';
import { DadosPageClientes, PageClientes } from './clientes/page-clientes';

@Component({
  selector: 'nexo-clientes',
  imports: [
    Sidebar,
    Icone,
    Toolbar,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatSnackBarModule,
    MatTableModule,
  ],
  templateUrl: './clientes/clientes.html',
  styleUrl: './clientes/clientes.scss',
})
export class AppService {
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');
  private readonly estado = inject(EstadoClientes);
  readonly clientes = this.estado.clientes;
  readonly busca = signal('');
  readonly status = signal<StatusCliente | 'Todos'>('Todos');
  readonly segmento = signal('Todos');
  readonly pagina = signal(0);
  readonly selecionado = signal(1);
  readonly crescente = signal<boolean | null>(null);
  readonly notificacoes = this.estado.notificacoes;
  readonly statusDisponiveis = statusDisponiveis;
  readonly percentual = percentualDocumentos;
  readonly tamanhoPagina = 6;
  readonly colunas = ['empresa', 'cnpj', 'segmento', 'contatos', 'documentos', 'status'];
  readonly segmentos = computed(() => [...new Set(this.clientes().map((c) => c.segmento))].sort());
  readonly filtrados = computed(() => {
    const lista = filtrarClientes(this.clientes(), this.busca(), this.status()).filter(
      (c) => this.segmento() === 'Todos' || c.segmento === this.segmento(),
    );
    const ordem = this.crescente();
    return ordem === null
      ? lista
      : lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') * (ordem ? 1 : -1));
  });
  readonly exibidos = computed(() =>
    this.filtrados().slice(
      this.pagina() * this.tamanhoPagina,
      (this.pagina() + 1) * this.tamanhoPagina,
    ),
  );
  readonly paginas = computed(() =>
    Array.from({ length: Math.ceil(this.filtrados().length / this.tamanhoPagina) }, (_, i) => i),
  );

  ngOnInit() {
    if (this.rota.snapshot.queryParamMap.get('novo') === '1') {
      this.abrirJanela('empresa');
      this.router.navigate([], { relativeTo: this.rota, queryParams: {}, replaceUrl: true });
    }
  }
  readonly clienteAtual = computed(() => this.clientes().find((c) => c.id === this.selecionado()));

  private ajustarSelecao() {
    const visiveis = this.exibidos();
    if (!visiveis.some((c) => c.id === this.selecionado()))
      this.selecionado.set(visiveis[0]?.id ?? 0);
  }

  contar(status: StatusCliente | 'Todos') {
    return status === 'Todos'
      ? this.clientes().length
      : this.clientes().filter((c) => c.status === status).length;
  }

  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.pagina.set(0);
    this.ajustarSelecao();
  }

  filtrar(status: StatusCliente | 'Todos') {
    this.status.set(status);
    this.pagina.set(0);
    this.ajustarSelecao();
  }

  filtrarSegmento(segmento: string) {
    this.segmento.set(segmento);
    this.pagina.set(0);
    this.ajustarSelecao();
  }

  mudarPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.paginas().length) {
      this.pagina.set(pagina);
      this.ajustarSelecao();
    }
  }

  ordenar() {
    this.crescente.set(this.crescente() !== true);
    this.pagina.set(0);
    this.ajustarSelecao();
  }

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  @HostListener('document:keydown', ['$event'])
  aoPressionarTecla(evento: KeyboardEvent) {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
      evento.preventDefault();
      this.focarBusca();
    }
  }

  informar(titulo: string, descricao: string) {
    this.aviso.open(`${titulo} · ${descricao}`, 'Fechar', { duration: 4000 });
  }

  abrirJanela(tipo: DadosPageClientes['tipo'], cliente?: Cliente) {
    this.janela
      .open(PageClientes, { data: { tipo, cliente, clientes: this.clientes() } })
      .afterClosed()
      .subscribe(
        (
          dados:
            | {
                nome: string;
                cnpj: string;
                segmento: string;
                local: string;
                contato: string;
                email: string;
                empresaId: number;
                categoria: Cliente['contatos'][number]['categoria'];
              }
            | undefined,
        ) => {
          if (!dados) return;
          if (tipo === 'empresa') {
            const id = Math.max(0, ...this.clientes().map((c) => c.id)) + 1;
            const novo: Cliente = {
              id,
              nome: dados.nome,
              cnpj: dados.cnpj,
              segmento: dados.segmento,
              local: dados.local,
              sigla: dados.nome
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0])
                .join('')
                .toUpperCase(),
              cor: '#079565',
              status: 'Ativa',
              recebidos: 0,
              totalDocumentos: 0,
              contatos: [
                { nome: dados.contato, email: dados.email, categoria: 'Dono', status: 'Ativo' },
              ],
            };
            this.clientes.update((lista) => [novo, ...lista]);
            this.selecionado.set(id);
            this.busca.set('');
            this.status.set('Todos');
            this.segmento.set('Todos');
            this.pagina.set(0);
            this.crescente.set(null);
            this.informar('Cliente adicionado', novo.nome);
          } else if (tipo === 'contato') {
            this.clientes.update((lista) =>
              lista.map((c) =>
                c.id === dados.empresaId
                  ? {
                      ...c,
                      contatos: [
                        ...c.contatos,
                        {
                          nome: dados.contato,
                          email: dados.email,
                          categoria: dados.categoria,
                          status: 'Ativo',
                        },
                      ],
                    }
                  : c,
              ),
            );
            this.selecionado.set(dados.empresaId);
            this.informar('Contato adicionado', dados.contato);
          }
        },
      );
  }

  exportar() {
    const linhas = [
      ['Empresa', 'CNPJ', 'Segmento', 'Status', 'Documentos'],
      ...this.filtrados().map((c) => [
        c.nome,
        c.cnpj,
        c.segmento,
        c.status,
        `${c.recebidos}/${c.totalDocumentos}`,
      ]),
    ];
    const csv = linhas.map((l) => l.map((v) => `"${v.replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clientes.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  navegar(destino: string) {
    this.router.navigate(['/', destino]);
  }
}
