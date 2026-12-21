# Nexo UI

Aplicação Angular com um projeto principal e microfrontends independentes, usando Webpack Module Federation.

| Projeto | Rota | Porta local |
| --- | --- | --- |
| host | `/login` | 4200 |
| painel-mfe | `/painel` | 4201 |
| clientes-mfe | `/clientes` | 4202 |
| contatos-mfe | `/contatos` | 4203 |
| campanhas-mfe | `/campanhas` | 4204 |
| emails-mfe | `/emails` | 4205 |
| documentos-mfe | `/documentos` | 4206 |
| ia-mfe | `/ia` | 4207 |

## Executar

Instale as dependências com uma versão de Node.js compatível com Angular 22.

```bash
npm install
npm run iniciar
```

Abra `http://localhost:4200/login`. A tela de entrada funciona visualmente no projeto principal. Para acessar outra rota, inicie também o microfrontend correspondente.

Para iniciar o host e todos os microfrontends juntos, use

```bash
npm run executar:todos
```

Para iniciar somente o host e o painel, use

```bash
npm run executar:todos -- host painel-mfe
```

O comando não abre abas automaticamente. Encerre os servidores com `Ctrl+C` antes de iniciá-los novamente nas mesmas portas.

```bash
npx ng serve clientes-mfe
npx ng serve painel-mfe
```

## Compilar e testar

```bash
npm run compilar
npm run testar
npx ng build clientes-mfe
```

Os endereços dos microfrontends estão em `projects/host/public/mf.manifest.json`. As configurações individuais ficam em `configuracao.webpack.js` e `configuracao.producao.webpack.js`.

O builder Webpack utilizado está descontinuado no Angular. Antes de publicar, providencie a coleta das licenças de terceiros.

## Painel

Com o host e o `painel-mfe` em execução, abra `http://localhost:4200/painel`. Os dados são simulados em memória e são reiniciados ao recarregar a página.

Os testes unitários usam Vitest e os testes de navegador usam Playwright com Google Chrome instalado.

```bash
npm run testar
npm run testar:e2e
```
