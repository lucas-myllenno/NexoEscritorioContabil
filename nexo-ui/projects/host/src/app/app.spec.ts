import { loadRemoteModule } from '@angular-architects/module-federation';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { rotas } from './app.rotas';

vi.mock('@angular-architects/module-federation', () => ({
  loadRemoteModule: vi.fn(),
}));

@Component({ template: '<h1>Clientes remoto</h1>' })
class ClientesRemoto {}

describe('principal', () => {
  it('carrega o módulo de clientes ao navegar para clientes', async () => {
    vi.mocked(loadRemoteModule).mockResolvedValue({
      rotas: [{ path: '', component: ClientesRemoto }],
    });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(rotas)],
    }).compileComponents();
    const componente = TestBed.createComponent(App);
    componente.detectChanges();

    await TestBed.inject(Router).navigateByUrl('/clientes');
    await componente.whenStable();
    componente.detectChanges();

    expect(loadRemoteModule).toHaveBeenCalledWith({
      type: 'manifest',
      remoteName: 'clientes',
      exposedModule: './Rotas',
    });
    expect((componente.nativeElement as HTMLElement).textContent).toContain('Clientes remoto');
  });
});
