import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Sidebar } from '../../../core/sidebar/sidebar';
import { Toolbar } from '../../../core/toolbar/toolbar';
import { Icone, NomeIcone } from '../../../shared/icone';
import {
  Campanha,
  CategoriaCampanha,
  categoriasCampanha,
  filtrarCampanhas,
  PeriodoCampanha,
  progressoEnvio,
  statusCampanha,
  StatusCampanha,
} from './campanhas/campanhas.dados';
import { DadosNovaCampanha, EstadoCampanhas } from './campanhas/campanhas.estado';
import { DadosPageCampanha, PageCampanha } from './campanhas/page-campanha';

@Component({
  selector: 'nexo-campanhas',
  imports: [
    RouterLink,
    Sidebar,
    Toolbar,
    Icone,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatTableModule,
  ],
  templateUrl: './campanhas/page-campanhas.html',
  styleUrl: './campanhas/page-campanhas.scss',
})
export class AppService {
  readonly busca = signal('');
  readonly status = signal<StatusCampanha | 'Todos'>('Todos');
  readonly categoria = signal<CategoriaCampanha | 'Todas'>('Todas');
  readonly periodo = signal<PeriodoCampanha>(30);
  readonly pagina = signal(0);
  readonly tamanho = 5;
  readonly colunas = ['campanha', 'status', 'destinatarios', 'categoria', 'abertura', 'acoes'];
  readonly categorias = categoriasCampanha;
  readonly statuses = statusCampanha;
  readonly periodos: PeriodoCampanha[] = [7, 30, 90];
  readonly progresso = progressoEnvio;
  readonly totalPaginas = computed(() => Math.ceil(this.filtradas().length / this.tamanho));
  readonly paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));
  readonly inicio = computed(() =>
    this.filtradas().length ? this.pagina() * this.tamanho + 1 : 0,
  );
  readonly fim = computed(() =>
    Math.min((this.pagina() + 1) * this.tamanho, this.filtradas().length),
  );
  readonly exibidas = computed(() =>
    this.filtradas().slice(this.pagina() * this.tamanho, (this.pagina() + 1) * this.tamanho),
  );
  readonly fila = computed(() => {
    const c = this.enviando();
    return {
      aguardando: c ? c.destinatarios - c.enviados : 0,
      entregues: c?.enviados ?? 0,
      falhas: 0,
    };
  });
  private readonly estado = inject(EstadoCampanhas);
  readonly eventos = this.estado.eventos;
  readonly filtradas = computed(() =>
    filtrarCampanhas(
      this.estado.campanhas(),
      this.busca(),
      this.status(),
      this.categoria(),
      this.periodo(),
    ),
  );
  readonly enviando = computed(() => this.estado.campanhas().find((c) => c.status === 'Enviando'));
  readonly indicadores = computed(() => {
    const periodo = this.periodo();
    const ativas = this.estado
      .campanhas()
      .filter(
        (c) => c.diasAtras < periodo && (c.status === 'Ativa' || c.status === 'Enviando'),
      ).length;
    const medidas =
      periodo === 7
        ? {
            enviados: '3.215',
            abertura: '66,1%',
            cliques: '11,4%',
            crescimento: '+8,2%',
            variacaoAbertura: '+2,4 p.p.',
            variacaoCliques: '+1,1 p.p.',
          }
        : periodo === 90
          ? {
              enviados: '38.541',
              abertura: '67,4%',
              cliques: '11,9%',
              crescimento: '+15,6%',
              variacaoAbertura: '+4,3 p.p.',
              variacaoCliques: '+2,6 p.p.',
            }
          : {
              enviados: '12.847',
              abertura: '68,3%',
              cliques: '12,7%',
              crescimento: '+18,4%',
              variacaoAbertura: '+6,1 p.p.',
              variacaoCliques: '+3,2 p.p.',
            };
    return [
      {
        titulo: 'Campanhas ativas',
        valor: String(ativas),
        detalhe: '+2 neste período',
        icone: 'email' as NomeIcone,
      },
      {
        titulo: 'E-mails enviados',
        valor: medidas.enviados,
        detalhe: medidas.crescimento + ' vs. período anterior',
        icone: 'clientes' as NomeIcone,
      },
      {
        titulo: 'Taxa de abertura média',
        valor: medidas.abertura,
        detalhe: medidas.variacaoAbertura,
        icone: 'olho' as NomeIcone,
      },
      {
        titulo: 'Taxa de cliques',
        valor: medidas.cliques,
        detalhe: medidas.variacaoCliques,
        icone: 'cursor' as NomeIcone,
      },
    ];
  });
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  constructor() {
    const intervalo = setInterval(() => this.estado.simularEnvio(), 5000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));
  }

  ngOnInit() {
    if (!history.state?.criarComIa) return;
    const { criarComIa: _criarComIa, ...estado } = history.state;
    history.replaceState(estado, '');
    this.novaCampanha(true);
  }

  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.pagina.set(0);
  }

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  filtrarStatus(status: StatusCampanha | 'Todos') {
    this.status.set(status);
    this.pagina.set(0);
  }

  filtrarCategoria(categoria: CategoriaCampanha | 'Todas') {
    this.categoria.set(categoria);
    this.pagina.set(0);
  }

  mudarPeriodo(periodo: PeriodoCampanha) {
    this.periodo.set(periodo);
    this.pagina.set(0);
  }

  mudarPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.totalPaginas()) this.pagina.set(pagina);
  }

  limparFiltros() {
    this.busca.set('');
    this.status.set('Todos');
    this.categoria.set('Todas');
    this.pagina.set(0);
  }

  novaCampanha(comIa = false) {
    this.janela
      .open<PageCampanha, DadosPageCampanha, DadosNovaCampanha>(PageCampanha, {
        data: { modo: comIa ? 'ia' : 'nova' },
        width: '480px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.criar(dados);
        this.limparFiltros();
        this.periodo.set(30);
        this.notificar('Rascunho salvo nos dados simulados.');
      });
  }

  detalhes(campanha: Campanha) {
    this.janela.open(PageCampanha, {
      data: { modo: 'detalhes', campanha } satisfies DadosPageCampanha,
      width: '440px',
      maxWidth: '95vw',
    });
  }

  editar(campanha: Campanha) {
    this.janela
      .open<PageCampanha, DadosPageCampanha, DadosNovaCampanha>(PageCampanha, {
        data: { modo: 'editar', campanha },
        width: '480px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.editar(campanha.id, dados);
        this.notificar('Rascunho atualizado.');
      });
  }

  alterarStatus(campanha: Campanha, status: StatusCampanha) {
    if (status === 'Enviando' && campanha.destinatarios <= campanha.enviados) return;
    this.estado.alterarStatus(campanha.id, status);
    this.notificar(`Campanha: ${status.toLowerCase()}.`);
  }

  verEventos() {
    this.janela.open(PageCampanha, {
      data: { modo: 'eventos', eventos: this.eventos() } satisfies DadosPageCampanha,
      width: '440px',
      maxWidth: '95vw',
    });
  }

  informar(titulo: string, descricao: string) {
    this.janela.open(PageCampanha, {
      data: { modo: 'informacao', titulo, descricao } satisfies DadosPageCampanha,
      width: '420px',
      maxWidth: '95vw',
    });
  }

  private notificar(mensagem: string) {
    this.aviso.open(mensagem, 'Fechar', { duration: 3500 });
  }
}
