import { spawn, ChildProcess } from 'node:child_process';
import { setTimeout as esperar } from 'node:timers/promises';

async function servidorDisponivel(url: string, marcador: string): Promise<boolean> {
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(120000) });
    return resposta.ok && (await resposta.text()).includes(marcador);
  } catch {
    return false;
  }
}

export default async function iniciarServidor(): Promise<() => void> {
  const iniciados: ChildProcess[] = [];
  const encerrar = () => iniciados.forEach((servidor) => servidor.kill());
  try {
    for (const [projeto, porta, caminho, marcador] of [
      ['ia-mfe', '4207', '/remoteEntry.js', 'ia-mfe'],
      ['documentos-mfe', '4206', '/remoteEntry.js', 'documentos'],
      ['emails-mfe', '4205', '/remoteEntry.js', 'emails'],
      ['campanhas-mfe', '4204', '/remoteEntry.js', 'campanhas'],
      ['contatos-mfe', '4203', '/remoteEntry.js', 'contatos'],
      ['clientes-mfe', '4202', '/remoteEntry.js', 'clientes'],
      ['painel-mfe', '4201', '/remoteEntry.js', 'painel'],
      ['host', '4317', '/', 'nexo-raiz'],
    ]) {
      const url = `http://localhost:${porta}${caminho}`;
      if (await servidorDisponivel(url, marcador)) continue;
      const servidor = spawn(
        process.execPath,
        ['./node_modules/@angular/cli/bin/ng.js', 'serve', projeto, '--port', porta, '--public-host', `http://localhost:${porta}`],
        { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true },
      );
      iniciados.push(servidor);
      let detalhes = '';
      let falha: Error | undefined;
      servidor.stderr?.on('data', (trecho: Buffer) => {
        detalhes = (detalhes + trecho.toString()).slice(-4000);
      });
      servidor.on('error', (erro) => {
        falha = erro;
      });
      const limite = Date.now() + 180000;
      while (!(await servidorDisponivel(url, marcador))) {
        if (falha || servidor.exitCode !== null || Date.now() > limite) {
          throw falha ?? new Error(`O servidor ${projeto} não iniciou. ${detalhes}`);
        }
        await esperar(500);
      }
    }
    return encerrar;
  } catch (erro) {
    encerrar();
    throw erro;
  }
}
