import { loadManifest } from '@angular-architects/module-federation';

loadManifest('mf.manifest.json', true)
  .then(() => import('./inicializacao'))
  .catch((erro: unknown) => console.error('Falha ao iniciar o principal:', erro));
