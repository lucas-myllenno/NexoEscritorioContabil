import { loadManifest } from '@angular-architects/module-federation';

loadManifest('mf.manifest.json', true)
  .then(() => import('./compartilhamento'))
  .then(({ prepararComponentesCompartilhados }) => prepararComponentesCompartilhados())
  .then(() =>
    Promise.all([
      import('@angular/platform-browser'),
      import('./app/app'),
      import('./app/app.config'),
    ]),
  )
  .then(([browser, app, config]) => browser.bootstrapApplication(app.App, config.appConfig))
  .catch((erro: unknown) => console.error('Falha ao iniciar o principal:', erro));
