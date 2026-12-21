import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Painel } from '../app.service';
import { EstadoPainel } from './painel.estado';

describe('Painel', () => {
  let painel: Painel;
  let componente: ComponentFixture<Painel>;
  const abrir = vi.fn();
  const avisar = vi.fn();

  beforeEach(async () => {
    abrir.mockReset();
    avisar.mockReset();
    TestBed.configureTestingModule({
      imports: [Painel],
      providers: [
        provideRouter([]),
        { provide: MatDialog, useValue: { open: abrir } },
        { provide: MatSnackBar, useValue: { open: avisar } },
        EstadoPainel,
      ],
    }).overrideComponent(Painel, {
      add: {
        providers: [
          { provide: MatDialog, useValue: { open: abrir } },
          { provide: MatSnackBar, useValue: { open: avisar } },
        ],
      },
    });
    await TestBed.compileComponents();
    componente = TestBed.createComponent(Painel);
    painel = componente.componentInstance;
    componente.detectChanges();
  });

  it('filtra a tabela pela busca e volta à primeira página', () => {
    painel.pagina.set(2);
    const campo: HTMLInputElement = componente.nativeElement.querySelector(
      'input[aria-label="Buscar empresa ou contato"]',
    );
    campo.value = 'Clínica Torres';
    campo.dispatchEvent(new Event('input'));
    componente.detectChanges();
    expect(painel.pagina()).toBe(0);
    expect(painel.exibidas().map((e) => e.id)).toEqual([3]);
    expect(componente.nativeElement.textContent).toContain('Clínica Torres Odonto');
  });

  it('filtra por status e pagina os resultados', () => {
    painel.filtrar('Pendente');
    expect(painel.filtradas()).toHaveLength(12);
    expect(painel.exibidas()).toHaveLength(5);
    painel.pagina.set(2);
    expect(painel.exibidas()).toHaveLength(2);
  });

  it('adiciona um cliente confirmado ao estado simulado', () => {
    abrir.mockReturnValue({
      afterClosed: () =>
        of({
          nome: 'Empresa Teste',
          segmento: 'Comércio',
          cnpj: '11.111.111/0001-11',
          contato: 'Ana',
          email: 'ana@exemplo.com',
        }),
    });
    painel.novoCliente();
    expect(painel.estado.empresas()).toHaveLength(129);
    expect(painel.exibidas()[0].nome).toBe('Empresa Teste');
    expect(avisar).toHaveBeenCalled();
  });

  it('cria lembrete apenas após confirmação', () => {
    abrir
      .mockReturnValueOnce({ afterClosed: () => of(undefined) })
      .mockReturnValueOnce({ afterClosed: () => of(true) });
    painel.criarLembrete();
    expect(painel.estado.lembretesCriados()).toBe(0);
    painel.criarLembrete();
    expect(painel.estado.lembretesCriados()).toBe(1);
  });

  it('adiciona um contato à empresa selecionada', () => {
    abrir.mockReturnValue({
      afterClosed: () =>
        of({
          empresaId: 1,
          nome: 'Ana Contato',
          email: 'ana@exemplo.com',
          categoria: 'Financeiro',
        }),
    });
    painel.novoContato();
    painel.busca.set('Ana Contato');
    expect(painel.filtradas().map((empresa) => empresa.id)).toEqual([1]);
    expect(painel.estado.empresas()).toHaveLength(128);
  });
});
