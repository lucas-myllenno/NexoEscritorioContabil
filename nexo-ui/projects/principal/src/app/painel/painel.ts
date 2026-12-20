import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  Injectable,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { Icone } from '../shared/icone';
import { ResumoIa } from '../resumo-ia/resumo-ia';
import { NavegacaoLateral } from '../navegacao-lateral/navegacao-lateral';
import {
  EmpresaPainel,
  filtrarEmpresas,
  gerarCsv,
  resumoSimulado,
  StatusEmpresa,
} from './painel.dados';
import { EstadoPainel } from './painel.estado';
import { DadosJanela, JanelaPainel, NovoCliente, NovoContato } from './janela-painel';

@Injectable()
export class PaginadorPortugues extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Itens por página';
  override nextPageLabel = 'Próxima página';
  override previousPageLabel = 'Página anterior';
  override firstPageLabel = 'Primeira página';
  override lastPageLabel = 'Última página';
  override getRangeLabel = (pagina: number, tamanho: number, total: number): string =>
    total === 0
      ? '0 de 0'
      : `${pagina * tamanho + 1}–${Math.min((pagina + 1) * tamanho, total)} de ${total}`;
}

@Component({
  selector: 'nexo-painel',
  imports: [
    RouterLink,
    NavegacaoLateral,
    ResumoIa,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSnackBarModule,
    MatTableModule,
    Icone,
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorPortugues }],
  templateUrl: './painel.html',
  styleUrl: './painel.scss',
})
export class Painel {
  readonly estado = inject(EstadoPainel);
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');
  readonly resumo = resumoSimulado;
  readonly busca = signal('');
  readonly status = signal<StatusEmpresa | 'Todas'>('Todas');
  readonly pagina = signal(0);
  readonly resumoAtual = signal(resumoSimulado.resumo);
  readonly tamanhoPagina = 5;
  readonly colunas = [
    'empresa',
    'contato',
    'categoria',
    'documentos',
    'status',
    'interacao',
    'acoes',
  ];
  readonly statusDisponiveis: (StatusEmpresa | 'Todas')[] = [
    'Todas',
    'Ativa',
    'Pendente',
    'Inativa',
  ];
  readonly filtradas = computed(() =>
    filtrarEmpresas(this.estado.empresas(), this.busca(), this.status()),
  );
  readonly exibidas = computed(() =>
    this.filtradas().slice(
      this.pagina() * this.tamanhoPagina,
      (this.pagina() + 1) * this.tamanhoPagina,
    ),
  );
  readonly ativas = computed(
    () => this.estado.empresas().filter((e) => e.status === 'Ativa').length,
  );
  readonly indicadores = computed(() => [
    {
      titulo: 'Total de clientes',
      valor: this.estado.empresas().length,
      detalhe: '+12% este mês',
      icone: 'clientes' as const,
      alerta: false,
    },
    {
      titulo: 'Empresas ativas',
      valor: this.ativas(),
      detalhe: '+8% este mês',
      icone: 'maleta' as const,
      alerta: false,
    },
    {
      titulo: 'Documentos pendentes',
      valor: this.resumo.documentosPendentes,
      detalhe: '5 vencem esta semana',
      icone: 'documento' as const,
      alerta: true,
    },
    {
      titulo: 'Campanhas ativas',
      valor: this.resumo.campanhasAtivas,
      detalhe: '+2 novas',
      icone: 'email' as const,
      alerta: false,
    },
  ]);

  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.pagina.set(0);
  }

  filtrar(status: StatusEmpresa | 'Todas') {
    this.status.set(status);
    this.pagina.set(0);
  }

  mudarPagina(evento: PageEvent) {
    this.pagina.set(evento.pageIndex);
  }

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  @HostListener('document:keydown', ['$event'])
  atalhos(evento: KeyboardEvent) {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
      evento.preventDefault();
      this.focarBusca();
    }
  }

  novoCliente() {
    this.janela
      .open<JanelaPainel, DadosJanela, NovoCliente>(JanelaPainel, {
        data: { tipo: 'cliente', titulo: 'Adicionar cliente' },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.adicionarCliente(dados);
        this.busca.set('');
        this.filtrar('Todas');
        this.notificar('Cliente adicionado aos dados simulados.');
      });
  }

  novoContato() {
    this.janela
      .open<JanelaPainel, DadosJanela, NovoContato>(JanelaPainel, {
        data: {
          tipo: 'contato',
          titulo: 'Adicionar contato',
          empresas: this.estado.empresas().map(({ id, nome }) => ({ id, nome })),
        },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.adicionarContato(dados);
        this.notificar('Contato adicionado aos dados simulados.');
      });
  }

  criarLembrete() {
    this.janela
      .open<JanelaPainel, DadosJanela, boolean>(JanelaPainel, {
        data: { tipo: 'lembrete', titulo: 'Criar lembrete', descricao: this.resumo.sugestao },
        width: '420px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) return;
        this.estado.lembretesCriados.update((total) => total + 1);
        this.notificar('Lembrete criado nos dados simulados.');
      });
  }

  informar(titulo: string, descricao: string) {
    this.janela.open(JanelaPainel, {
      data: { tipo: 'informacao', titulo, descricao } satisfies DadosJanela,
      width: '420px',
      maxWidth: '95vw',
    });
  }

  verEmpresa(empresa: EmpresaPainel) {
    const adicionais = (empresa.contatosAdicionais ?? []).map((contato) => contato.nome).join(', ');
    this.informar(
      empresa.nome,
      `${empresa.segmento} · CNPJ ${empresa.cnpj} · Contato ${empresa.contato} · ${empresa.email}${adicionais ? ' · Outros contatos: ' + adicionais : ''}`,
    );
  }

  gerarResumo() {
    this.resumoAtual.set(
      `Sua carteira tem ${this.estado.empresas().length} clientes e ${this.ativas()} empresas ativas. Há ${this.resumo.documentosPendentes} documentos pendentes e ${this.resumo.documentosVencendo} vencem nesta semana.`,
    );
    this.notificar('Resumo simulado atualizado.');
  }

  lerNotificacoes() {
    this.estado.notificacoesNaoLidas.set(0);
    this.notificar('Notificações marcadas como lidas.');
  }

  exportar() {
    const arquivo = new Blob(['\uFEFF', gerarCsv(this.filtradas())], {
      type: 'text/csv;charset=utf-8',
    });
    const endereco = URL.createObjectURL(arquivo);
    const link = document.createElement('a');
    link.href = endereco;
    link.download = 'clientes.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    this.notificar('Exportação dos clientes filtrados iniciada.');
  }

  private notificar(mensagem: string) {
    this.aviso.open(mensagem, 'Fechar', { duration: 3500 });
  }
}
