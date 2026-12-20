import { bootstrapApplication } from '@angular/platform-browser';
import { configuracaoAplicacao } from './aplicacao/aplicacao.config';
import { Aplicacao } from './aplicacao/aplicacao';

bootstrapApplication(Aplicacao, configuracaoAplicacao).catch((erro) => console.error(erro));
