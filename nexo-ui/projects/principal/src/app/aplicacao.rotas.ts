import { loadRemoteModule } from '@angular-architects/module-federation';
import { Routes } from '@angular/router';

const carregarRemoto = (nomeRemoto: string) => () =>
  loadRemoteModule<{ rotas: Routes }>({
    type: 'manifest',
    remoteName: nomeRemoto,
    exposedModule: './Rotas',
  }).then((modulo) => modulo.rotas);

export const rotas: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./login/login').then((login) => login.Login),
  },
  { path: 'login', loadComponent: () => import('./login/login').then((login) => login.Login) },
  {
    path: 'painel',
    loadComponent: () => import('./painel/painel').then((painel) => painel.Painel),
  },
  { path: 'clientes', loadChildren: carregarRemoto('clientes') },
  { path: 'contatos', loadChildren: carregarRemoto('contatos') },
  { path: 'campanhas', loadChildren: carregarRemoto('campanhas') },
  { path: 'emails', loadChildren: carregarRemoto('emails') },
  { path: 'documentos', loadChildren: carregarRemoto('documentos') },
  { path: 'ia', loadChildren: carregarRemoto('ia') },
];
