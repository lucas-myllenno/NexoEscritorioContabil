import { bootstrapApplication } from '@angular/platform-browser';
import { configuracaoAplicacao } from './app/aplicacao.config';
import { Aplicacao } from './app/aplicacao';

bootstrapApplication(Aplicacao, configuracaoAplicacao).catch((erro) => console.error(erro));
