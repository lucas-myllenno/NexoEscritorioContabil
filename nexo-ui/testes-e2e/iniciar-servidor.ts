import { spawn } from 'node:child_process';
import { setTimeout as esperar } from 'node:timers/promises';

async function servidorDisponivel(): Promise<boolean> {
  try {
    const resposta = await fetch('http://localhost:4317', { signal: AbortSignal.timeout(1500) });
    return resposta.ok && (await resposta.text()).includes('nexo-raiz');
  } catch {
    return false;
  }
}

export default async function iniciarServidor(): Promise<() => void> {
  if (await servidorDisponivel()) return () => {};

  const servidor = spawn(
    process.execPath,
    ['./node_modules/@angular/cli/bin/ng.js', 'serve', 'principal', '--port', '4317'],
    {
      stdio: ['ignore', 'ignore', 'pipe'],
      windowsHide: true,
    },
  );
  servidor.unref();
  let falha: Error | undefined;
  let detalhes = '';
  servidor.stderr?.on('data', (trecho: Buffer) => {
    detalhes = (detalhes + trecho.toString()).slice(-4000);
  });
  servidor.on('error', (erro) => {
    falha = erro;
  });
  const limite = Date.now() + 180000;
  while (Date.now() < limite) {
    if (falha || servidor.exitCode !== null) {
      throw falha ?? new Error(`O servidor Angular encerrou antes de iniciar. ${detalhes}`);
    }
    if (await servidorDisponivel())
      return () => {
        servidor.kill();
      };
    await esperar(500);
  }
  servidor.kill();
  throw new Error('O servidor Angular não iniciou em 180 segundos.');
}
