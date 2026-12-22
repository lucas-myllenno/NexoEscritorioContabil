Promise.all([import('@angular/platform-browser'), import('./app/app'), import('./app/app.config')])
  .then(([browser, app, config]) => browser.bootstrapApplication(app.App, config.appConfig))
  .catch((erro: unknown) => console.error(erro));
