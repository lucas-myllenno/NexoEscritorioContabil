import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Sidebar } from '../../../core/sidebar/sidebar';
import { Toolbar } from '../../../core/toolbar/toolbar';
import { Icone } from '../../../shared/icone';
import {
  Email,
  EtiquetaEmail,
  etiquetasEmail,
  filtrarEmails,
  FiltroEmail,
  PastaEmail,
  resumirEmail,
  sugerirResposta,
} from './emails/emails.dados';
import { EstadoEmails } from './emails/emails.estado';
import { DadosComposicao, PageComposicao, ResultadoComposicao } from './emails/page-composicao';

@Component({
  selector: 'nexo-emails',
  imports: [
    Sidebar,
    Toolbar,
    Icone,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule,
  ],
  templateUrl: './emails/page-emails.html',
  styleUrl: './emails/page-emails.scss',
})
export class PaginaEmails {
  readonly busca = signal('');
  readonly filtro = signal<FiltroEmail>('Todos');
  readonly pasta = signal<PastaEmail>('entrada');
  readonly favoritos = signal(false);
  readonly ordem = signal<'recentes' | 'antigos'>('recentes');
  readonly limite = signal(7);
  readonly selecionado = signal<number | null>(1);
  readonly marcados = signal<Set<number>>(new Set());
  readonly detalheAberto = signal(false);
  readonly listaAmpliada = signal(false);
  readonly cabecalhoExpandido = signal(false);
  readonly resumoExpandido = signal(false);
  readonly mostrarResumo = signal(true);
  readonly mostrarSugestao = signal(true);
  readonly filtros: FiltroEmail[] = [
    'Todos',
    'Não lidos',
    'Dono',
    'Financeiro',
    'Hoje',
    'Arquivados',
  ];
  readonly etiquetas = etiquetasEmail;
  readonly naoLidos = computed(
    () => this.emails().filter((e) => e.pasta === 'entrada' && !e.lido).length,
  );
  readonly filtrados = computed(() =>
    filtrarEmails(
      this.emails(),
      this.filtro(),
      this.pasta(),
      this.busca(),
      this.favoritos(),
      this.ordem(),
    ),
  );
  readonly exibidos = computed(() => this.filtrados().slice(0, this.limite()));
  readonly atual = computed(() => this.emails().find((e) => e.id === this.selecionado()));
  readonly todosMarcados = computed(
    () => this.exibidos().length > 0 && this.exibidos().every((e) => this.marcados().has(e.id)),
  );
  readonly resumo = computed(() => (this.atual() ? resumirEmail(this.atual()!) : ''));
  readonly sugestao = computed(() => (this.atual() ? sugerirResposta(this.atual()!) : ''));
  private readonly estado = inject(EstadoEmails);
  readonly emails = this.estado.emails;
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  constructor() {
    this.estado.devolverAdiados();
    const intervalo = setInterval(() => this.estado.devolverAdiados(), 60000);
    inject(DestroyRef).onDestroy(() => clearInterval(intervalo));
  }

  ngOnInit() {
    const composicao = history.state?.composicao as DadosComposicao | undefined;
    if (!composicao?.titulo || !composicao.corpo) return;
    const { composicao: _composicao, ...estado } = history.state;
    history.replaceState(estado, '');
    this.abrirComposicao(composicao);
  }

  focarBusca() {
    this.campoBusca()?.nativeElement.focus();
  }

  alterarBusca(evento: Event) {
    this.busca.set((evento.target as HTMLInputElement).value);
    this.limite.set(7);
    if (!this.filtrados().some((e) => e.id === this.selecionado())) this.selecionarPrimeiro();
  }

  escolherFiltro(filtro: FiltroEmail) {
    this.filtro.set(filtro);
    this.pasta.set(filtro === 'Arquivados' ? 'arquivados' : 'entrada');
    this.favoritos.set(false);
    this.reiniciarLista();
  }

  escolherPasta(pasta: PastaEmail) {
    this.pasta.set(pasta);
    this.filtro.set(pasta === 'arquivados' ? 'Arquivados' : 'Todos');
    this.favoritos.set(false);
    this.reiniciarLista();
  }

  alternarFavoritos() {
    this.pasta.set('entrada');
    this.filtro.set('Todos');
    this.favoritos.set(!this.favoritos());
    this.reiniciarLista();
  }

  ordenar(ordem: 'recentes' | 'antigos') {
    this.ordem.set(ordem);
    this.limite.set(7);
  }

  alternarVisualizacao() {
    this.listaAmpliada.set(!this.listaAmpliada());
    this.detalheAberto.set(false);
  }

  abrir(email: Email) {
    this.selecionado.set(email.id);
    this.estado.atualizar(email.id, { lido: true });
    this.detalheAberto.set(true);
    this.cabecalhoExpandido.set(false);
    this.resumoExpandido.set(false);
    this.mostrarResumo.set(true);
    this.mostrarSugestao.set(true);
  }

  marcar(id: number, marcado: boolean) {
    this.marcados.update((atuais) => {
      const novos = new Set(atuais);
      if (marcado) novos.add(id);
      else novos.delete(id);
      return novos;
    });
  }

  marcarTodos(marcado: boolean) {
    for (const email of this.exibidos()) this.marcar(email.id, marcado);
  }

  moverAtual(pasta: PastaEmail) {
    const atual = this.atual();
    if (!atual) return;
    this.estado.mover([atual.id], pasta);
    this.selecionarPrimeiro();
    this.notificar(
      pasta === 'arquivados'
        ? 'E-mail arquivado.'
        : pasta === 'lixeira'
          ? 'E-mail movido para a lixeira.'
          : 'E-mail restaurado.',
    );
  }

  arquivarMarcados() {
    const ids = [...this.marcados()];
    if (!ids.length) return;
    this.estado.mover(ids, 'arquivados');
    this.selecionarPrimeiro();
    this.notificar('E-mails arquivados.');
  }

  alternarFavorito(email: Email) {
    this.estado.atualizar(email.id, { favorito: !email.favorito });
  }

  alternarLeitura() {
    const email = this.atual();
    if (!email) return;
    this.estado.atualizar(email.id, { lido: !email.lido });
    this.notificar(email.lido ? 'Marcado como não lido.' : 'Marcado como lido.');
  }

  etiquetar(etiqueta: EtiquetaEmail) {
    const email = this.atual();
    if (email) this.estado.etiquetar(email.id, etiqueta);
  }

  adiarAtual() {
    const email = this.atual();
    if (!email) return;
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    amanha.setHours(9, 0, 0, 0);
    this.estado.adiar(email.id, amanha.getTime());
    this.selecionarPrimeiro();
    this.notificar('E-mail adiado para amanhã às 09:00.');
  }

  compor(tipo: 'novo' | 'responder' | 'encaminhar' | 'sugestao' | 'editar') {
    const email = this.atual();
    if (tipo !== 'novo' && !email) return;
    let dados: DadosComposicao = { titulo: 'Novo e-mail' };
    if (email && (tipo === 'responder' || tipo === 'sugestao')) {
      dados = {
        titulo: 'Responder',
        destinatario: email.pasta === 'enviados' ? email.destinatario : email.endereco,
        assunto: /^re:/i.test(email.assunto) ? email.assunto : `Re: ${email.assunto}`,
        corpo: tipo === 'sugestao' ? sugerirResposta(email) : '',
      };
    } else if (email && tipo === 'encaminhar') {
      dados = {
        titulo: 'Encaminhar',
        assunto: `Enc: ${email.assunto}`,
        corpo: `\n\n---------- Mensagem encaminhada ----------\nDe: ${email.endereco}\n\n${email.corpo}`,
      };
    } else if (email && tipo === 'editar') {
      dados = {
        titulo: 'Editar rascunho',
        id: email.id,
        destinatario: email.destinatario,
        assunto: email.assunto,
        corpo: email.corpo,
      };
    }
    this.abrirComposicao(dados, tipo === 'editar');
  }

  baixarAnexo(email: Email) {
    if (!email.anexo) return;
    const bytes = Uint8Array.from(atob(email.anexo.conteudoBase64), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = email.anexo.nome;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  resumir() {
    this.mostrarResumo.set(true);
    this.resumoExpandido.set(true);
    this.notificar('Resumo de demonstração atualizado.');
  }

  imprimir() {
    window.print();
  }

  informar(evento: { titulo: string; descricao: string }) {
    this.notificar(`${evento.titulo} · ${evento.descricao}`);
  }

  private abrirComposicao(dados: DadosComposicao, editar = false) {
    this.janela
      .open<PageComposicao, DadosComposicao, ResultadoComposicao>(PageComposicao, {
        data: dados,
        width: '540px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((resultado) => {
        if (!resultado) return;
        this.estado.compor(resultado.dados, resultado.destino, resultado.id);
        this.notificar(
          resultado.destino === 'enviados' ? 'Envio simulado concluído.' : 'Rascunho salvo.',
        );
        if (editar) this.selecionarPrimeiro();
      });
  }

  private reiniciarLista() {
    this.limite.set(7);
    this.marcados.set(new Set());
    this.detalheAberto.set(false);
    this.selecionarPrimeiro();
  }

  private selecionarPrimeiro() {
    this.selecionado.set(this.filtrados()[0]?.id ?? null);
    this.marcados.set(new Set());
    this.cabecalhoExpandido.set(false);
    this.resumoExpandido.set(false);
  }

  private notificar(mensagem: string) {
    this.aviso.open(mensagem, 'Fechar', { duration: 3500 });
  }
}
