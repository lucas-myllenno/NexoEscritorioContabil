import { Injectable, signal } from '@angular/core';
import { criarDocumentosSimulados, Documento } from './documentos.dados';

export type DadosDocumento = Pick<
  Documento,
  | 'nome'
  | 'tipo'
  | 'empresa'
  | 'responsavel'
  | 'categoria'
  | 'vencimento'
  | 'status'
  | 'progresso'
  | 'arquivo'
>;

@Injectable({ providedIn: 'root' })
export class EstadoDocumentos {
  readonly documentos = signal(criarDocumentosSimulados());
  readonly lembretes = signal<number[]>([]);

  salvar(dados: DadosDocumento, id?: number) {
    if (id !== undefined) {
      this.documentos.update((lista) => lista.map((d) => (d.id === id ? { ...d, ...dados } : d)));
    } else {
      this.documentos.update((lista) => [
        { ...dados, id: Math.max(0, ...lista.map((d) => d.id)) + 1, noMes: true },
        ...lista,
      ]);
    }
  }

  concluir(id: number) {
    this.documentos.update((lista) =>
      lista.map((d) => (d.id === id ? { ...d, status: 'Concluído', progresso: 100 } : d)),
    );
  }

  criarLembretes(ids: number[]) {
    this.lembretes.update((atuais) => [...new Set([...atuais, ...ids])]);
  }
}

export function arquivoDocumentoDemonstrativo(documento: Documento) {
  if (documento.arquivo) return documento.arquivo;
  const xml = documento.nome.toLowerCase().endsWith('.xml');
  if (xml) {
    const escapar = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return new Blob(
      [
        `<?xml version="1.0" encoding="UTF-8"?><documento demonstracao="true"><nome>${escapar(documento.nome)}</nome><empresa>${escapar(documento.empresa)}</empresa></documento>`,
      ],
      { type: 'application/xml' },
    );
  }
  const ascii = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7e]/g, ' ')
      .replace(/[\\()]/g, '\\$&');
  const conteudo = `BT /F1 12 Tf 40 760 Td (Documento de demonstracao) Tj 0 -22 Td (${ascii(documento.nome)}) Tj 0 -22 Td (${ascii(documento.empresa)}) Tj ET`;
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const posicoes = [0];
  objetos.forEach((objeto, i) => {
    posicoes.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objeto}\nendobj\n`;
  });
  const inicio = pdf.length;
  pdf += `xref\n0 6\n0000000000 65535 f \n${posicoes
    .slice(1)
    .map((p) => String(p).padStart(10, '0') + ' 00000 n \n')
    .join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}
