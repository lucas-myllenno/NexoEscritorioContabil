import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { rotas } from './aplicacao.rotas';

export const configuracaoAplicacao: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(rotas)],
};
