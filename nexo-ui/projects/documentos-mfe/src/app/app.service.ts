import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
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
import { Icone } from '../../../shared/icone';
import {
  configuracaoTipos,
  Documento,
  filtrarDocumentos,
  FiltroDocumento,
  formatarVencimento,
  statusDocumento,
  StatusDocumento,
  TipoDocumento,
  tiposDocumento,
} from './documentos/documentos.dados';
import {
  arquivoDocumentoDemonstrativo,
  DadosDocumento,
  EstadoDocumentos,
} from './documentos/documentos.estado';
import { DadosPageDocumento, PageDocumento } from './documentos/page-documento';
import { PageLembretes } from './documentos/page-lembretes';

@Component({
  selector: 'nexo-documentos',
  imports: [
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
  templateUrl: './documentos/page-documentos.html',
  styleUrls: ['./documentos/page-documentos.scss'],
})
export class PaginaDocumentos {
  readonly busca = signal('');
  readonly status = signal<FiltroDocumento>('Todos');
  readonly empresa = signal('Todas');
  readonly tipo = signal<TipoDocumento | 'Todos'>('Todos');
  readonly ordem = signal<'recentes' | 'nome' | 'vencimento'>('recentes');
  readonly pagina = signal(0);
  readonly tamanho = 7;
  readonly colunas = [
    'documento',
    'empresa',
    'responsavel',
    'categoria',
    'vencimento',
    'status',
    'progresso',
    'acoes',
  ];
  readonly tipos = tiposDocumento;
  readonly statuses = statusDocumento;
  readonly configuracao = configuracaoTipos;
  readonly formatarData = formatarVencimento;
  readonly empresas = computed(() => [...new Set(this.documentos().map((d) => d.empresa))].sort());
  readonly responsaveis = computed(() =>
    [...new Set(this.documentos().map((d) => d.responsavel))].sort(),
  );
  readonly filtros: { titulo: string; valor: FiltroDocumento }[] = [
    { titulo: 'Todos', valor: 'Todos' },
    { titulo: 'Pendentes', valor: 'Pendente' },
    { titulo: 'Vencendo', valor: 'Vencendo' },
    { titulo: 'Vencidos', valor: 'Vencido' },
    { titulo: 'Concluídos', valor: 'Concluído' },
  ];
  readonly filtrados = computed(() =>
    filtrarDocumentos(
      this.documentos(),
      this.busca(),
      this.status(),
      this.empresa(),
      this.tipo(),
      this.ordem(),
    ).filter((d) => this.status() !== 'Concluído' || d.noMes),
  );
  readonly totalPaginas = computed(() => Math.ceil(this.filtrados().length / this.tamanho));
  readonly exibidos = computed(() =>
    this.filtrados().slice(this.pagina() * this.tamanho, (this.pagina() + 1) * this.tamanho),
  );
  readonly inicio = computed(() =>
    this.filtrados().length ? this.pagina() * this.tamanho + 1 : 0,
  );
  readonly fim = computed(() =>
    Math.min((this.pagina() + 1) * this.tamanho, this.filtrados().length),
  );
  readonly paginas = computed(() => {
    const total = this.totalPaginas();
    return [...new Set([0, 1, 2, this.pagina() - 1, this.pagina(), this.pagina() + 1, total - 1])]
      .filter((p) => p >= 0 && p < total)
      .sort((a, b) => a - b);
  });
  readonly cartoes = computed(() =>
    this.tipos.map((tipo) => {
      const lista = this.documentos().filter((d) => d.tipo === tipo);
      const abertos = lista.filter((d) => d.status !== 'Concluído').length;
      return {
        tipo,
        total: lista.length,
        abertos,
        percentual: lista.length ? Math.round((abertos / lista.length) * 100) : 0,
      };
    }),
  );
  readonly resumo = computed(() => {
    const mes = this.documentos().filter((d) => d.noMes);
    const contar = (status: StatusDocumento) => mes.filter((d) => d.status === status).length;
    const concluidos = contar('Concluído');
    return {
      concluidos,
      pendentes: contar('Pendente') + contar('Vencendo') + contar('Vencido'),
      vencendo: contar('Vencendo'),
      vencidos: contar('Vencido'),
      percentual: mes.length ? Math.round((concluidos / mes.length) * 100) : 0,
    };
  });
  readonly vencidos = computed(
    () => this.documentos().filter((d) => d.status === 'Vencido').length,
  );
  readonly vencendo = computed(() => this.documentos().filter((d) => d.status === 'Vencendo'));
  private readonly estado = inject(EstadoDocumentos);
  readonly documentos = this.estado.documentos;
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  contar(status: FiltroDocumento) {
    return status === 'Todos'
      ? this.documentos().length
      : this.documentos().filter((d) => d.status === status && (status !== 'Concluído' || d.noMes))
          .length;
  }

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }
  tamanhoArquivo(documento: Documento) {
    return documento.arquivo
      ? Math.max(1, Math.round(documento.arquivo.size / 1024))
      : (documento.tamanhoKb ?? 180 + documento.id * 34);
  }
  iconeTipo(tipo: TipoDocumento) {
    return this.configuracao[tipo].icone;
  }
  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.pagina.set(0);
  }
  filtrar(status: FiltroDocumento) {
    this.status.set(status);
    this.pagina.set(0);
  }
  filtrarEmpresa(empresa: string) {
    this.empresa.set(empresa);
    this.pagina.set(0);
  }
  filtrarTipo(tipo: TipoDocumento | 'Todos') {
    this.tipo.set(this.tipo() === tipo ? 'Todos' : tipo);
    this.status.set('Todos');
    this.pagina.set(0);
  }
  ordenar(ordem: 'recentes' | 'nome' | 'vencimento') {
    this.ordem.set(ordem);
    this.pagina.set(0);
  }
  limpar() {
    this.busca.set('');
    this.status.set('Todos');
    this.empresa.set('Todas');
    this.tipo.set('Todos');
    this.pagina.set(0);
  }
  mudarPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.totalPaginas()) this.pagina.set(pagina);
  }

  abrir(modo: DadosPageDocumento['modo'], documento?: Documento) {
    this.janela
      .open<PageDocumento, DadosPageDocumento, DadosDocumento>(PageDocumento, {
        data: { modo, documento, empresas: this.empresas(), responsaveis: this.responsaveis() },
        width: '500px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((dados) => {
        if (!dados) return;
        this.estado.salvar(dados, documento?.id);
        if (!documento) this.limpar();
        this.notificar(documento ? 'Documento atualizado.' : 'Documento cadastrado.');
      });
  }

  concluir(documento: Documento) {
    this.estado.concluir(documento.id);
    this.notificar('Documento concluído.');
  }

  baixar(documento: Documento) {
    const url = URL.createObjectURL(arquivoDocumentoDemonstrativo(documento));
    const link = document.createElement('a');
    link.href = url;
    link.download = documento.nome;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  criarLembretes() {
    this.janela
      .open<PageLembretes, Documento[], number[]>(PageLembretes, {
        data: this.vencendo(),
        width: '480px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((ids) => {
        if (!ids?.length) return;
        this.estado.criarLembretes(ids);
        this.notificar(`${ids.length} lembrete(s) registrado(s) localmente.`);
      });
  }

  informar(evento: { titulo: string; descricao: string }) {
    this.notificar(`${evento.titulo} · ${evento.descricao}`);
  }
  private notificar(mensagem: string) {
    this.aviso.open(mensagem, 'Fechar', { duration: 3500 });
  }
}
