# Nexo UI

Aplicação Angular com um projeto principal e microfrontends independentes, usando Webpack Module Federation.

| Projeto | Rota | Porta local |
| --- | --- | --- |
| principal | `/login` | 4200 |
| clientes-mfe | `/clientes` | 4201 |
| contatos-mfe | `/contatos` | 4202 |
| campanhas-mfe | `/campanhas` | 4203 |
| emails-mfe | `/emails` | 4204 |
| documentos-mfe | `/documentos` | 4205 |
| ia-mfe | `/ia` | 4206 |

## Executar

Instale as dependências com uma versão de Node.js compatível com Angular 22.

```bash
npm install
npm run iniciar
```

Abra `http://localhost:4200/login`. A tela de entrada funciona visualmente no projeto principal. Para acessar outra rota, inicie também o microfrontend correspondente.

```bash
npx ng serve clientes-mfe
```

## Compilar e testar

```bash
npm run compilar
npm run testar
npx ng build clientes-mfe
```

Os endereços dos microfrontends estão em `projects/principal/public/mf.manifest.json`. As configurações individuais ficam em `configuracao.webpack.js` e `configuracao.producao.webpack.js`.

O builder Webpack utilizado está descontinuado no Angular. Antes de publicar, providencie a coleta das licenças de terceiros.

## Painel

Com o projeto principal em execução, abra `http://localhost:4200/painel`. Os dados são simulados em memória e são reiniciados ao recarregar a página.

Os testes unitários usam Vitest e os testes de navegador usam Playwright com Google Chrome instalado.

```bash
npm run testar
npm run testar:e2e
```