import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Sidebar } from '../../../core/sidebar/sidebar';
import { Toolbar } from '../../../core/toolbar/toolbar';
import { Icone } from '../../../shared/icone';
import {
  ClienteAtencao,
  clientesAtencao,
  DocumentoIa,
  documentosIa,
  MensagemIa,
  sugestaoInicial,
} from './assistente/assistente.dados';
import { EstadoAssistente } from './assistente/assistente.estado';
import { DadosAcaoIa, PageAcaoIa } from './assistente/page-acao-ia';

interface ReconhecimentoLocal {
  processLocally: boolean;
  lang: string;
  onresult: ((evento: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

@Component({
  selector: 'nexo-ia',
  imports: [
    FormsModule,
    Sidebar,
    Toolbar,
    Icone,
    MatButtonModule,
    MatCardModule,
    MatInputModule,
    MatMenuModule,
  ],
  templateUrl: './assistente/page-assistente.html',
  styleUrls: ['./assistente/page-assistente.scss'],
})
export class PaginaAssistente {
  readonly mensagens = computed(() => this.atual()?.mensagens ?? []);
  readonly pergunta = signal('');
  readonly arquivo = signal<File | null>(null);
  readonly ouvindo = signal(false);
  readonly clientes = clientesAtencao;
  readonly documentos = documentosIa;
  readonly atalhos = [
    { titulo: 'Resumir e-mails', icone: 'email' as const },
    { titulo: 'Sugerir resposta', icone: 'brilho' as const },
    { titulo: 'Criar campanha', icone: 'campanha' as const },
    { titulo: 'Priorizar pendências', icone: 'verificar' as const },
  ];
  private readonly estado = inject(EstadoAssistente);
  readonly conversas = this.estado.conversas;
  readonly selecionada = this.estado.selecionada;
  readonly atual = this.estado.atual;
  private readonly router = inject(Router);
  private readonly janela = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly historico = viewChild<ElementRef<HTMLElement>>('historico');
  private readonly campo = viewChild<ElementRef<HTMLTextAreaElement>>('campo');
  private readonly seletor = viewChild<ElementRef<HTMLInputElement>>('seletor');
  private reconhecimento?: ReconhecimentoLocal;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.reconhecimento?.abort());
  }

  ngAfterViewInit() {
    this.rolarFim();
  }

  novaConversa() {
    if (this.mensagens().length) this.estado.novaConversa();
    this.pergunta.set('');
    this.arquivo.set(null);
    this.focarBusca();
  }

  abrirConversa(id: number) {
    this.selecionada.set(id);
    this.pergunta.set('');
    this.arquivo.set(null);
    this.rolarFim();
  }

  enviar(texto = this.pergunta()) {
    if (!texto.trim() && !this.arquivo()) return;
    this.estado.enviar(texto, this.arquivo()?.name);
    this.pergunta.set('');
    this.arquivo.set(null);
    this.rolarFim();
  }

  tecla(evento: KeyboardEvent) {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) {
      evento.preventDefault();
      this.enviar();
    }
  }

  focarBusca() {
    this.campo()?.nativeElement.focus();
  }
  escolherArquivo() {
    this.seletor()?.nativeElement.click();
  }

  anexar(evento: Event) {
    const input = evento.target as HTMLInputElement;
    this.arquivo.set(input.files?.[0] ?? null);
    input.value = '';
    this.focarBusca();
  }

  iniciarVoz() {
    if (this.ouvindo()) {
      this.reconhecimento?.abort();
      this.ouvindo.set(false);
      return;
    }
    const construtor = (window as unknown as { SpeechRecognition?: new () => ReconhecimentoLocal })
      .SpeechRecognition;
    if (!construtor) {
      this.notificar('Entrada por voz local indisponível neste navegador.');
      return;
    }
    const voz = new construtor();
    if (!('processLocally' in voz)) {
      this.notificar('O navegador não oferece reconhecimento de voz local.');
      return;
    }
    voz.processLocally = true;
    voz.lang = 'pt-BR';
    voz.onresult = (evento) => {
      const transcricao = Array.from(evento.results)
        .map((resultado) => resultado[0]?.transcript ?? '')
        .join(' ');
      this.pergunta.update((texto) => [texto, transcricao].filter(Boolean).join(' '));
    };
    voz.onerror = () => {
      this.ouvindo.set(false);
      this.notificar(
        'Não foi possível usar a voz local. Confira a permissão e o idioma do navegador.',
      );
    };
    voz.onend = () => this.ouvindo.set(false);
    this.reconhecimento = voz;
    try {
      voz.start();
      this.ouvindo.set(true);
    } catch {
      this.ouvindo.set(false);
      this.notificar('Não foi possível iniciar a entrada por voz.');
    }
  }

  avaliar(mensagem: MensagemIa, avaliacao: 'positiva' | 'negativa') {
    this.estado.atualizarMensagem(mensagem.id, {
      avaliacao: mensagem.avaliacao === avaliacao ? undefined : avaliacao,
    });
    this.notificar('Avaliação registrada nesta sessão.');
  }

  async copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      this.notificar('Texto copiado.');
    } catch {
      this.notificar('Não foi possível copiar neste navegador.');
    }
  }

  editarSugestao(mensagem: MensagemIa) {
    this.janela
      .open<PageAcaoIa, DadosAcaoIa, string>(PageAcaoIa, {
        data: { modo: 'editar', titulo: 'Editar sugestão', texto: mensagem.sugestao ?? '' },
        width: '480px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((texto) => {
        if (texto) this.estado.atualizarMensagem(mensagem.id, { sugestao: texto });
      });
  }

  renovarSugestao(mensagem: MensagemIa) {
    const alternativa =
      'Olá, Carlos! Identificamos uma pendência na guia DAS da sua empresa. Podemos preparar uma nova via para regularização ainda hoje? Fico à disposição.';
    this.estado.atualizarMensagem(mensagem.id, {
      sugestao: mensagem.sugestao === alternativa ? sugestaoInicial : alternativa,
    });
  }

  usarSugestao(texto: string) {
    this.router.navigate(['/emails'], {
      state: {
        composicao: {
          titulo: 'Responder',
          destinatario: this.clientes[0].email,
          assunto: 'Regularização da guia DAS',
          corpo: texto,
        },
      },
    });
  }

  criarCampanha() {
    this.router.navigate(['/campanhas'], { state: { criarComIa: true } });
  }

  verClientes() {
    this.router.navigate(['/clientes']);
  }
  verDocumentos() {
    this.router.navigate(['/documentos']);
  }

  detalheCliente(cliente: ClienteAtencao) {
    this.informacao(
      cliente.nome,
      cliente.descricao,
      [`Prioridade: ${cliente.prioridade}`, `Prazo: ${cliente.prazo}`],
      'clientes',
      () => this.verClientes(),
    );
  }

  detalheDocumento(documento: DocumentoIa) {
    this.informacao(
      documento.nome,
      documento.empresa,
      [documento.vencido ? 'Vencido' : `Vencimento: ${documento.prazo}`],
      'documentos',
      () => this.verDocumentos(),
    );
  }

  relatorio() {
    this.informacao('Produtividade da IA', 'Indicadores de demonstração da semana.', [
      'Tempo economizado · 4h 32min',
      'Meta semanal · 68%',
      'Tarefas · resumos, respostas e campanhas',
    ]);
  }

  informar(evento: { titulo: string; descricao: string }) {
    this.informacao(evento.titulo, evento.descricao);
  }

  private informacao(
    titulo: string,
    texto: string,
    detalhes?: string[],
    destino?: string,
    abrir?: () => void,
  ) {
    this.janela
      .open<PageAcaoIa, DadosAcaoIa, boolean>(PageAcaoIa, {
        data: { modo: 'informacao', titulo, texto, detalhes, destino },
        width: '440px',
        maxWidth: '95vw',
      })
      .afterClosed()
      .subscribe((confirmado) => {
        if (confirmado) abrir?.();
      });
  }

  private rolarFim() {
    setTimeout(() => {
      const elemento = this.historico()?.nativeElement;
      if (elemento) elemento.scrollTop = elemento.scrollHeight;
    });
  }

  private notificar(texto: string) {
    this.aviso.open(texto, 'Fechar', { duration: 3500 });
  }
}
