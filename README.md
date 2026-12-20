# Nexo — Carteira de Clientes para Escritórios Contábeis

Plataforma SaaS para escritórios contábeis gerenciarem sua carteira de clientes (empresas), os contatos de cada empresa (usuários com e-mail, categoria e status) e toda a comunicação: campanhas de e-mail, e-mails, lembretes, documentos pendentes e assistente com IA generativa.

![Nexo - Login](screenshots/01-login.png)

**Status:** Em desenvolvimento.

**Stack principal:** Angular + Microfrontends (Module Federation) | Spring Boot + Microserviços | PostgreSQL | Redis | Kafka | RabbitMQ | Cognito | AWS | Kubernetes | GitHub Actions | Prometheus + Grafana | GraphQL | Google GenAI

---

## 1. O Problema que o Nexo Resolve

Um escritório contábil tem 100, 200, 500 empresas clientes. Cada empresa tem várias pessoas: o Dono que decide, o Financeiro que envia documento, o Advogado que resolve pendência, o Contador interno.

Hoje isso fica espalhado: planilha, WhatsApp, e-mail solto, pasta no computador.

O Nexo centraliza tudo em um lugar:

1.  **Quem é o cliente?** Empresa com CNPJ, segmento e status.
2.  **Quem fala por ele?** Contatos com nome, e-mail, categoria e status.
3.  **O que falta?** Documentos pendentes, vencidos e vencendo.
4.  **O que foi comunicado?** Campanhas, e-mails, lembretes.
5.  **O que fazer agora?** A IA prioriza e sugere a resposta.

---

## 2. Conceito Central — Modelo de Dados

### 2.1 Hierarquia

```text
Escritório (Tenant)
  └── Empresa (Cliente)
        └── Contato / Usuário (Pessoa)
```

| Conceito | O que é | Exemplo | Campos principais |
| --- | --- | --- | --- |
| **Escritório** | Quem usa o sistema. É o tenant. | Escritório Contábil Lima | id, nome, CNPJ, plano |
| **Empresa / Cliente** | A carteira de clientes do escritório. | Padaria Sabor Prime Ltda | id, escritorio_id, CNPJ, razão social, nome fantasia, segmento, status |
| **Contato / Usuário** | Pessoa de uma empresa que recebe e-mail, campanha, lembrete. | Rafael Lima | id, empresa_id, nome, e-mail, categoria, status |

**Regra de ouro:** Categoria e Status são do **Contato**, não da Empresa. Uma empresa pode estar Ativa, mas ter um contato Aguardando confirmação de e-mail.

### 2.2 Exemplo Real Completo

**Escritório:** Contábil Lima

- **Empresa:** Padaria Sabor Prime Ltda — CNPJ 12.345.678/0001-90 — Ativa
    - Rafael Lima — rafael@saborprime.com — **Dono** — Ativo
    - Camila Souza — financeiro@saborprime.com — **Financeiro** — Ativo
    - Dr. Pedro Alves — pedro@advocacia.com — **Advogado** — Aguardando
- **Empresa:** Loja Lume Brasil — CNPJ 98.765.432/0001-10 — Ativa
    - Juliana Costa — ju@lume.com — **Dono** — Ativo
    - Marcos Silva — marcos@lume.com — **Contador** — Ativo

### 2.3 Categorias de Contato

| Categoria | Quem é | Recebe o quê | Cor no UI |
| --- | --- | --- | --- |
| **Dono** | Sócio, dono da empresa. Decide. | Comunicados importantes, calendário fiscal, campanha para Dono | Verde escuro |
| **Financeiro** | Quem envia documento, paga guia. | Guias, lembretes de DAS, cobrança de documento, campanha para Financeiro | Verde claro / Azul |
| **Advogado** | Advogado da empresa. | Pendências jurídicas, contratos | Roxo |
| **Contador** | Contador interno da empresa. | Documentos técnicos, balancete | Amarelo / Menta |

### 2.4 Status

- **Status da Empresa:** Ativa | Prospecto | Inativa | Em atenção
- **Status do Contato:** Ativo | Aguardando | Inativo | Bloqueado
- **Status do Documento:** Pendente | Vencendo | Vencido | Concluído
- **Status da Campanha:** Rascunho | Agendada | Enviando | Concluída | Falhou

---

## 3. Tecnologias Utilizadas e O Que Cada Uma Faz NO NEXO

Não é stack por stack. Cada tecnologia tem um motivo real no projeto.

### 3.1 Frontend

| Tecnologia | O que faz no Nexo |
| --- | --- |
| **Angular** | Framework principal do front. Todo o Nexo é Angular. |
| **Angular Material** | Componentes base: sidenav, card, chip, table, dialog. Customizado com o tema verde do Nexo. |
| **Module Federation / Microfrontends** | O front é quebrado em MFEs que fazem deploy separado. `host` (shell, login, menu, layout), `customers-mfe` (Clientes), `contacts-mfe` (Contatos), `campaigns-mfe` (Campanhas), `emails-mfe` (E-mails), `documents-mfe` (Documentos), `ai-mfe` (IA). |
| **TypeScript** | Tipagem de Empresa, Contato, Campanha, Documento, Notificação. |
| **RxJS** | Streams de WebSocket, busca com debounce, filtros reativos. |
| **Tailwind CSS** | Utilitários de layout, junto com o tema do Material. |
| **Jest** | Testes unitários de componentes, pipes, services de filtro por categoria. |
| **Cypress / Playwright** | Teste E2E: cadastrar empresa → cadastrar contato → criar campanha → enviar → ver progresso. |

### 3.2 Backend

| Tecnologia | O que faz no Nexo |
| --- | --- |
| **Java + Spring Boot** | Linguagem e framework de todos os microserviços. |
| **Spring Security + JWT** | Valida o JWT do Cognito, verifica `tenantId` e `role`. Nenhum endpoint deixa ver empresa de outro escritório. |
| **Spring Data JPA + PostgreSQL** | Persistência de empresas, contatos, campanhas, e-mails, documentos, lembretes. |
| **Microserviços** | `customer-service`, `contact-service` (pode ficar dentro do customer no início), `email-service`, `campaign-service`, `document-service`, `notification-service`, `ai-service`, `auth-service` (delega para Cognito). |
| **GraphQL (BFF)** | Não substitui o REST. É um BFF só para o Painel / Dashboard: em 1 query o front pede empresa + últimos e-mails + status da campanha + documentos pendentes. |
| **REST** | CRUD de empresas, contatos, documentos, campanhas. Endpoints síncronos. |
| **Endpoints Assíncronos** | `POST /campanhas/{id}/enviar` retorna `202 Accepted` com `jobId`. O processamento real acontece na fila. |
| **WebSocket** | Progresso ao vivo da campanha: `145/200 enviados`, fila, entregues, falhas. Também notifica documento vencido e novo e-mail. Endpoint: `ws://nexo.app/campanhas/{id}/live`. |
| **Google GenAI** | IA generativa no `ai-service`. Classifica e-mail, resume conversa, sugere resposta, gera campanha, prioriza pendências. |
| **JUnit + Mockito** | Testes unitários do back: regra de categoria, regra de status, regra de envio. |
| **Testcontainers** | Testes de integração com Postgres + Redis + RabbitMQ reais em container. |

### 3.3 Mensageria — Kafka vs RabbitMQ (Por que os dois?)

| Tecnologia | Papel no Nexo | Exemplo |
| --- | --- | --- |
| **Apache Kafka** | **Eventos de domínio.** Para auditoria, analytics e outros serviços reagirem. Não é fila de trabalho. | `empresa.criada`, `contato.criado`, `campanha.criada`, `campanha.concluida`, `email.enviado`, `documento.vencido`, `documento.concluido` |
| **RabbitMQ** | **Fila de trabalho.** Para enviar e-mail aos poucos, com retry. | Campanha com 200 destinatários → 200 jobs na fila `email.send`. Worker consome, envia, marca entregue / falhou, tenta de novo se falhar. |

**Regra de entrevista:** Kafka = evento (todo mundo pode ouvir). RabbitMQ = fila (um worker pega e faz).

### 3.4 Cache, Segurança, Infra

| Tecnologia | O que faz no Nexo |
| --- | --- |
| **Redis** | Cache da lista de empresas + contatos. Rate limit de envio de e-mail (não deixa mandar 1000 e-mails em 1 min). Sessão do WebSocket. Cache de contatos por categoria. |
| **AWS Cognito** | Autenticação. User Pool, login com e-mail/senha, login com Google, esqueci senha, JWT com `tenantId` + `role`. Roles: `ADMIN`, `CONTADOR`, `VISUALIZADOR`. |
| **AWS (Serviços Gratuitos / Free Tier)** | Cognito, S3 (para armazenar anexos de e-mail, se houver), SES (envio de e-mail em produção), CloudWatch (logs). |
| **Docker** | Cada microserviço e cada MFE tem seu Dockerfile. |
| **Kubernetes (Minikube / Kind local)** | Orquestração local. Deploy de cada serviço com Deployment + Service + Ingress. Não precisa gastar na AWS para aprender. |
| **GitHub Actions (CI/CD)** | Pipeline por serviço: `test → build → docker build → deploy no K8s`. Pipeline do front: `test → build → deploy do MFE`. |
| **Prometheus + Grafana** | Métricas de cada microserviço: tempo de envio de e-mail, tamanho da fila RabbitMQ, erros do GenAI, latência do WebSocket, quantidade de campanhas. Dashboard no Grafana mostrando ao vivo. |
| **Segurança** | Cognito + Spring Security, validação de `tenantId` em todas as queries, CORS restrito, validação de CNPJ e e-mail, rate limit, não expor dados de outro escritório, senha nunca no front. |

---

## 4. Telas — Explicação Completa

Identidade visual oficial:

- **Sidebar:** `#0F3D2E` — verde profundo
- **Primária:** `#1A7A4D` — verde botão
- **Fundo:** `#F2F7F3` — verde menta clarinho
- **Cards:** branco, borda `#E8EAF0`, radius 12px
- **Fonte:** Inter / Poppins
- **Badges:** Dono verde escuro, Financeiro verde claro/azul, Advogado roxo, Contador menta/amarelo, Pendente amarelo, Vencido vermelho, Ativo verde

### 4.1 Tela 01 — Login / Autenticação

![Login](screenshots/01-login.png)

**O que é:** Porta de entrada. Autenticação via Cognito.

**Conteúdo exibido:**

- Lado esquerdo: Marca Nexo, slogan "Gestão de Clientes e Comunicação", lista: Clientes organizados, Comunicação centralizada, Relatórios e insights. Card: "Você é um contador? Acesse o portal do seu escritório contábil."
- Lado direito: Formulário Entrar na sua conta, campo E-mail, campo Senha, checkbox Manter-me conectado, link Esqueci minha senha, botão Entrar, botão Entrar com Google, link Criar conta.

**O que cadastra:** Nada. Só autentica. Criação de conta do escritório é feita em fluxo separado.

**Como a IA trabalha aqui:** Não trabalha. IA só depois do login, com contexto do escritório.

**Regras de negócio:**

- E-mail e senha obrigatórios, e-mail válido.
- Login com Google delega para Cognito.
- Esqueci senha envia e-mail de recuperação via Cognito.
- Após login, JWT é salvo, com `tenantId` e `role`.
- VISUALIZADOR não pode criar empresa, nem deletar contato.
- Se o escritório está inativo, login bloqueado.

**Endpoints:**

```text
POST /auth/login
POST /auth/login-google (via Cognito Hosted UI)
POST /auth/esqueci-senha
POST /auth/refresh
GET  /auth/me
```

### 4.2 Tela 02 — Painel (Dashboard)

![Painel](screenshots/02-painel.png)

**O que é:** Resumo da carteira. É a primeira tela após login.

**Conteúdo exibido:**

- Header: Busca, botão + Novo, sino com badge 3, avatar Mariana Souza - Contadora.
- Cards: Total de clientes 128, Empresas ativas 112, Documentos pendentes 23 (5 vencem esta semana), Campanhas ativas 6.
- Tabela Carteira de Clientes: Empresa (logo + nome + CNPJ), Segmento, Responsável (contato principal), Contatos (badges Dono / Financeiro / Advogado), Documentos (barra 8/10), Status (Ativa / Pendente).
- Blocos: Campanhas de E-mail (4 envios programados, próximo amanhã 09h), Lembretes (Contrato Vetor vence em 3 dias), Documentos Pendentes (23 aguardando).
- Direita: Resumo com IA — "Você tem 23 documentos pendentes. A maioria é da Clínica Torres Odonto..." + Sugestão "Criar lembrete automático para clientes com documentos em atraso?" + botão Criar lembrete.

**O que cadastra:** Nada direto. É navegação. Botão + Novo abre o diálogo Nova Empresa.

**Como a IA trabalha aqui:**

- `POST /ia/resumo-painel` → GenAI recebe: quantos documentos vencidos, quantos clientes em atenção, quantas campanhas ativas. Devolve resumo em português, com tom de contador: "Você tem 23 documentos pendentes..."
- `POST /ia/sugerir-acao` → Sugere a próxima ação mais urgente.

**Regras de negócio:**

- Painel mostra só empresas do `tenantId` do usuário logado.
- Documentos vencidos têm prioridade sobre vencendo.
- Contagem de contatos é por empresa, não global.
- Sino mostra só notificações não lidas.

**Endpoints:**

```text
GET /painel/resumo
GET /empresas?limit=5&sort=documentos_pendentes
GET /documentos?status=PENDENTE&limit=5
GET /campanhas?status=ATIVA&limit=3
GET /notificacoes?lida=false
POST /ia/resumo-painel
```

**GraphQL — Exemplo de query do Painel:**
```graphql
query Painel {
  resumo {
    totalClientes
    empresasAtivas
    documentosPendentes
    campanhasAtivas
  }
  empresas(limit: 5) {
    id nomeFantasia cnpj segmento status
    contatos { categoria }
    documentosPendentes
  }
}
```

### 4.3 Tela 03 — Clientes (Empresas)

![Clientes](screenshots/03-clientes.png)

*O que é:* A carteira de clientes. Só empresas.

*Conteúdo exibido:*

- Título: Clientes — Carteira de Clientes
- Busca: Buscar por empresa ou CNPJ
- Filtros: Todos 12, Ativas 8, Pendentes 2, Em atenção 2
- Botões: Exportar, Adicionar contato, Adicionar empresa
- Tabela: Empresa, CNPJ, Segmento, Contatos, Documentos (barra + %), Status.
- Painel lateral ao clicar numa empresa: Nome, CNPJ, cidade, status, 4 Contatos, 82% Documentos, 22 Arquivos, Atualizado há 2h. Botões: Ver ficha completa, E-mails, Campanhas.

*O que cadastra:* Empresa (via Drawer / Diálogo Nova Empresa). Contato (via Modal Novo Contato, dentro da empresa).

*Como a IA trabalha aqui:*

- Ao abrir empresa, botão "Resumir situação com IA" → GenAI resume: "Empresa com 4 contatos, 82% documentos, 1 contato aguardando, última interação há 2 dias."
- Ao criar empresa, IA sugere segmento a partir do CNPJ / nome.

*Regras de negócio:*

- CNPJ obrigatório, único por escritório, com máscara e validação de dígito.
- Razão Social obrigatória.
- Ao criar empresa, é obrigatório cadastrar pelo menos 1 contato.
- Não pode excluir empresa com documentos pendentes sem confirmar.
- Empresa Inativa não aparece em campanha, mas aparece na lista com filtro.
- Exportar exporta só empresas do escritório logado.

*Endpoints:*

```text
GET    /empresas
GET    /empresas/{id}
POST   /empresas
PUT    /empresas/{id}
DELETE /empresas/{id}
GET    /empresas/{id}/contatos
GET    /empresas/{id}/documentos
GET    /empresas/{id}/emails
POST   /empresas/{id}/resumir-ia
```

### 4.4 Tela 04 — Contatos

![Contatos](screenshots/04-contatos.png)

*O que é:* Todos os usuários de todas as empresas. Visão por pessoa, não por empresa.

*Conteúdo exibido:*

- Título: Contatos — Todos os contatos da carteira
- Busca: Buscar por nome ou e-mail
- Filtros por categoria: Todos, Dono, Financeiro, Advogado, Contador
- Botões: Exportar, + Novo contato
- Tabela: Contato (foto + nome + e-mail), Empresa (nome + segmento), Categoria (badge), Status (Ativo / Aguardando / Inativo), Último contato (Hoje 09:42, Ontem, 12 de mai), Ações (ver, enviar e-mail, menu).
- Paginação: 1-8 de 128 contatos.

*O que cadastra:* Contato. Campos: Nome, E-mail, Categoria, Status, Empresa (se criar daqui, escolhe a empresa; se criar de dentro da empresa, empresa já vem preenchida).

*Como a IA trabalha aqui:*

- Classificação automática: ao cadastrar e-mail, IA sugere categoria. Ex: `financeiro@empresa.com` → sugere Financeiro. `joao.silva@advocacia.com` → sugere Advogado. Usuário pode trocar.
- Sugestão: "Thiago ainda não confirmou e-mail há 5 dias, quer reenviar convite?"
- Resumo: "Camila é Financeiro de 3 empresas, última interação hoje."

*Regras de negócio:*

- E-mail obrigatório, único por empresa (o mesmo e-mail pode estar em 2 empresas diferentes, mas não 2 vezes na mesma empresa).
- Categoria obrigatória. Não pode ser vazia.
- Status padrão ao criar: Aguardando, até confirmar e-mail. Depois vira Ativo.
- Contato Inativo não recebe campanha, nem lembrete.
- Ao selecionar vários contatos com checkbox, pode criar campanha só para eles.
- Excluir contato não exclui a empresa.

*Endpoints:*

```text
GET    /contatos
GET    /contatos?categoria=FINANCEIRO&status=ATIVO
GET    /contatos/{id}
POST   /contatos
PUT    /contatos/{id}
DELETE /contatos/{id}
POST   /contatos/{id}/reenviar-convite
POST   /contatos/sugerir-categoria
POST   /contatos/{id}/resumir-ia
```

### 4.5 Tela 05 — Campanhas

![Campanhas](screenshots/05-campanhas.png)

*O que é:* Envio de e-mail em massa para um grupo de contatos, filtrado por categoria.

*Conteúdo exibido:*

- Cards: Campanhas ativas 8, E-mails enviados 12.847, Taxa de abertura média 68,3%, Taxa de cliques 12,7%.
- Lista: Nome da campanha, Status (Ativa, Enviando, Rascunho, Concluída), Qtd. clientes, Categoria destino (Financeiro / Dono), Abertura %, Cliques %.
- Exemplo Enviando: Envio de guias mensais - Fev/25 — 200 clientes — 145 de 200 enviados — 72% — Fila ativa • WebSocket conectado.
- Direita: Fila em tempo real — WebSocket Conectado, lista ao vivo: ana.silva@empresa.com.br - Entregue - há 2s, contato@padariacentral.com.br - Aberto - há 5s, financeiro@techflow.com.br - Entregue, lucas@lojadocentro.com.br - Clique no link. Resumo: Na fila 55 | Entregues 145 | Falhas 0. Log: `ws://nexo.app/campanhas/live • latência 42ms`.
- Bloco Criar com IA: "Gere assuntos e conteúdos em português com tom ideal para seus clientes." — Botão Gerar campanha com IA.

*O que cadastra:* Campanha. Campos: Nome, Categoria destino (Dono / Financeiro / Advogado / Contador / Todos), Assunto, Conteúdo (ou gerar com IA), Data de envio (agora ou agendada), Empresas / contatos selecionados.

*Como a IA trabalha aqui:*

- `POST /campanhas/gerar-com-ia` → GenAI recebe: objetivo ("Lembrete de DAS"), público ("Financeiro"), tom ("formal, direto"). Devolve assunto + texto + CTA.
- `POST /campanhas/{id}/sugerir-assunto` → Gera 3 opções de assunto e mostra taxa prevista de abertura.
- IA sugere melhor horário: "Financeiros abrem mais às 09h de segunda."

*Regras de negócio:*

- Campanha só envia para contato Ativo. Aguardando e Inativo são ignorados e contados como "Ignorados".
- Categoria é filtro obrigatório. Se escolher Financeiro, só Financeiro recebe.
- Envio é assíncrono. `POST /campanhas/{id}/enviar` retorna `202 Accepted` com `jobId`, não espera enviar tudo.
- RabbitMQ: 1 job por destinatário. Retry 3x se falhar. Depois marca Falhou.
- Kafka: publica `campanha.criada`, `campanha.iniciada`, `email.enviado`, `email.aberto`, `campanha.concluida`.
- WebSocket: front se inscreve em `/campanhas/{id}/live` e recebe progresso.
- Não pode enviar 2 campanhas ao mesmo tempo para o mesmo contato em menos de 1h (rate limit + regra de spam).
- Campanha Concluída não pode ser reenviada. Precisa duplicar.

*Endpoints:*

```text
GET    /campanhas
GET    /campanhas/{id}
POST   /campanhas
PUT    /campanhas/{id}
DELETE /campanhas/{id}
POST   /campanhas/{id}/enviar
POST   /campanhas/{id}/duplicar
GET    /campanhas/{id}/progresso
WS     /campanhas/{id}/live
POST   /campanhas/gerar-com-ia
POST   /campanhas/{id}/sugerir-assunto
```

### 4.6 Tela 06 — E-mails

![E-mails](screenshots/06-emails.png)

*O que é:* Caixa de entrada de e-mails trocados com os contatos. Histórico por empresa.

*Conteúdo exibido:*

- Esquerda: Filtros Todos, Não lidos 12, Dono, Financeiro, Hoje, Arquivados. Lista: Empresa, Assunto, Prévia, Hora, Badge categoria.
- Direita: E-mail aberto — Empresa, e-mail, CNPJ, Assunto, Corpo, Anexo (NFs_Novembro_ComercialFarol.zip - 2,4 MB), Botões Responder, Encaminhar, Resumir com IA, Sugerir Resposta.
- Embaixo: Resumo com IA: "Cliente enviou as NFs de novembro e aguarda confirmação..." + Sugestão de resposta: "Olá, equipe! Recebemos as notas..." + Botão Usar sugestão.

*O que cadastra:* E-mail (resposta ou novo e-mail). Campos: Para (contato), Assunto, Corpo, Anexo (opcional, S3).

*Como a IA trabalha aqui:*

- *Classificação automática:* Ao chegar e-mail, GenAI classifica: Financeiro, Dono, Jurídico, etc., a partir do conteúdo + remetente.
- *Resumir:* `POST /emails/{id}/resumir` → "Cliente enviou NFs e aguarda confirmação e orientação sobre prazos."
- *Sugerir resposta:* `POST /emails/{id}/sugerir-resposta` → Gera rascunho em português formal, com nome do cliente, documento citado, tom do escritório.
- *Resumo de conversa:* `POST /empresas/{id}/resumir-conversa` → Resume últimos 10 e-mails da empresa.

*Regras de negócio:*

- E-mail é sempre vinculado a uma Empresa e a um Contato. Não existe e-mail solto.
- E-mail Não lido vira Lido ao abrir.
- Anexo fica no S3, não no banco. No banco só metadados.
- Responder mantém thread: `em_reposta_a`.
- E-mail de contato Inativo é marcado, mas pode ser arquivado.
- Não enviar e-mail para contato Aguardando sem confirmação.

*Endpoints:*

```text
GET    /emails
GET    /emails?categoria=FINANCEIRO&status=NAO_LIDO
GET    /emails/{id}
POST   /emails
POST   /emails/{id}/responder
POST   /emails/{id}/encaminhar
POST   /emails/{id}/arquivar
POST   /emails/{id}/marcar-lido
POST   /emails/{id}/resumir
POST   /emails/{id}/sugerir-resposta
POST   /empresas/{id}/resumir-conversa
```

### 4.7 Tela 07 — Documentos

![Documentos](screenshots/07-documentos.png)

*O que é:* Controle do que falta receber de cada empresa. Sem upload pesado. Só controle.

*Conteúdo exibido:*

- Título: Documentos — Acompanhe e organize os documentos das suas empresas em um só lugar.
- Busca: Buscar por documento ou empresa. Botão + Novo documento.
- Filtros: Todos, Pendentes 12, Vencendo 4, Vencidos 3, Concluídos 28.
- Cards por tipo: Contratos 18 (8 pendentes), Notas Fiscais 32 (14 pendentes), Folha de Pagamento 12 (5 pendentes), Certidões 9 (4 pendentes).
- Tabela: Documento (nome + tipo + tamanho), Empresa, Responsável (nome + categoria), Vencimento, Status (Pendente, Vencido, Concluído), Progresso (65%, 30%, 100%).
- Direita: Resumo do mês — 68% concluídos, Concluídos 28, Pendentes 12, Vencendo 4, Vencidos 3. Alerta: 3 documentos vencidos — Regularizar para evitar multas. Sugestão da IA: "Você tem 4 documentos vencendo nos próximos 7 dias." — Botão Criar lembretes.

*O que cadastra:* Documento. Campos: Nome, Tipo (Contrato, Nota Fiscal, Folha de Pagamento, Certidão, Outro), Empresa, Responsável (contato), Vencimento, Status, Observação. *Não faz upload de arquivo nesta versão.* Se houver arquivo, é só metadado.

*Como a IA trabalha aqui:*

- `POST /documentos/sugerir-lembretes` → GenAI vê documentos vencendo e sugere: "Criar lembrete para Clínica Torres, documento vence em 3 dias."
- Priorização: Vencido > Vencendo em 3 dias > Vencendo em 7 dias.
- Ao concluir documento, IA sugere: "Faltam 2 documentos da mesma empresa, quer cobrar juntos?"

*Regras de negócio:*

- Documento sempre vinculado a Empresa + Responsável (contato).
- Vencimento obrigatório para Pendente. Concluído pode não ter vencimento.
- Vencido = vencimento < hoje e status != Concluído. Calculado no back, não no front.
- Documento Vencido publica evento `documento.vencido` no Kafka e gera notificação.
- Não pode concluir documento sem responsável.
- Progresso é calculado: ex: 65% = 2 de 3 arquivos coletados, ou campo manual.
- Empresa com documento Vencido fica com Status "Em atenção" na tela de Clientes.

*Endpoints:*

```text
GET    /documentos
GET    /documentos?status=VENCIDO
GET    /documentos/{id}
POST   /documentos
PUT    /documentos/{id}
PUT    /documentos/{id}/concluir
DELETE /documentos/{id}
POST   /documentos/sugerir-lembretes
GET    /documentos/resumo-mes
```

### 4.8 Tela 08 — IA (Assistente Nexo IA)

![IA](screenshots/08-ia.png)

*O que é:* Chat com IA que só sabe falar sobre a carteira do escritório. Não é ChatGPT solto.

*Conteúdo exibido:*

- Centro: Chat.
    - Nexo IA: "Bom dia, Mariana! Analisei sua base e encontrei: 3 clientes em atenção, 5 documentos vencendo, 2 oportunidades de campanha..."
    - Botões: Priorizar pendências, Ver clientes em atenção, Criar resumo.
    - Mariana: "Sim, por favor. Priorize o que é mais urgente e sugira uma resposta para o cliente mais crítico."
    - Nexo IA: Lista priorizada: 1. Studio Alfa — Guia DAS vencida há 2 dias — Alta, 2. Padaria Pão Dourado — EFD ICMS — Média, 3. Clínica Vida Plena — Sem interação há 45 dias — Oportunidade. + Sugestão de resposta pronta + Botões Usar sugestão, Editar texto.
- Embaixo: Atalhos Resumir e-mails, Sugerir resposta, Criar campanha, Priorizar pendências. Campo: "Pergunte sobre seus clientes, documentos ou campanhas..."
- Direita: Insights — Clientes em atenção, Documentos vencendo, Produtividade da IA: "Você economizou 4h 32min esta semana" — 68% da meta.

*O que cadastra:* Nada direto. A IA pode criar lembrete, rascunho de e-mail, rascunho de campanha, a partir do chat. Usuário confirma antes de salvar.

*Como a IA trabalha aqui — O mais importante:*

- *RAG na prática:* O prompt enviado ao GenAI contém: pergunta do usuário + contexto da carteira (empresas em atenção, documentos vencidos, últimas campanhas). Sem contexto, a IA inventa. Com contexto, ela responde com dados reais.
- *Prompt base (system prompt):* "Você é o Assistente Nexo IA, assistente de um escritório contábil. Responda sempre em português, formal, direto. Nunca invente CNPJ, valor, data ou documento. Use só os dados fornecidos no contexto. Se não souber, diga que não encontrou."
- *Funções:*
    - `priorizar-pendencias` → ordena por urgência
    - `resumir-emails` → resume conversa de uma empresa
    - `sugerir-resposta` → gera rascunho
    - `criar-campanha` → gera assunto + texto
    - `resumir-painel` → resumo do dia

*Regras de negócio:*

- IA nunca envia e-mail sozinha. Sempre gera rascunho e usuário confirma.
- IA nunca deleta empresa, contato ou documento.
- IA nunca mostra dados de outro escritório. Contexto é filtrado por `tenantId`.
- Se não houver dados, IA diz "Não encontrei", não inventa.
- Histórico do chat é salvo por escritório, não por contato.
- Economia de tempo é calculada: tempo médio manual - tempo com IA.

*Endpoints:*

```text
POST /ia/perguntar
POST /ia/priorizar
POST /ia/resumir-emails
POST /ia/sugerir-resposta
POST /ia/criar-campanha
POST /ia/resumo-painel
GET  /ia/historico
```

### 4.9 Diálogos — Não São Telas

#### 4.9.1 Diálogo Nova Empresa

![Nova Empresa](screenshots/11-nova-empresa.png)

*Tipo:* Diálogo grande / Drawer. Abre por cima da tela de Clientes.

*Conteúdo:*

- Seção 1 — Dados da Empresa: Razão Social _, CNPJ _ (com máscara), Segmento _, Status: Ativo / Prospecto / Inativo.
- Seção 2 — Primeiro Contato: Nome _, E-mail _, Categoria: Dono / Financeiro / Advogado / Contador.
- Rodapé: "Os dados serão salvos com segurança na Nexo." Botões Cancelar / Salvar empresa.

*Regra:* Ao salvar empresa, já salva o primeiro contato junto. Não deixa empresa sem contato.

*Endpoint:* `POST /empresas` (com `primeiroContato` no body)

#### 4.9.2 Modal Novo Contato

![Novo Contato](screenshots/10-novo-contato.png)

*Tipo:* Modal pequeno, centro da tela. Abre de dentro de uma empresa.

*Conteúdo:*

- Título: Novo Contato — Adicionar contato para Vetor Materiais Construção Ltda.
- Campos: Nome completo _, E-mail *, Categoria: Dono / Financeiro / Advogado / Contador, Status: Ativo / Aguardando.
- Aviso verde: "Este contato ficará vinculado à Vetor Materiais Construção Ltda e poderá ser usado em campanhas e e-mails."
- Botões: Cancelar / Salvar contato.

*Regra:* Nunca modal em cima de modal. Se já está no diálogo Nova Empresa, não abre outro modal. O primeiro contato já está no Passo 2 do diálogo.

*Endpoint:* `POST /empresas/{id}/contatos` ou `POST /contatos`

#### 4.9.3 Modal Novo Documento / Nova Campanha

Mesmo padrão: Modal para Documento (poucos campos), Drawer para Campanha (mais campos: assunto, texto, categoria, agendamento).

---

## 5. Notificações — O Sino no Topo

![Notificações](screenshots/12-notificacoes.png)

*Onde fica:* Topo, ao lado do avatar. Sino com badge vermelho com número de não lidas.

*Conteúdo do dropdown:*

- Título Notificações + 3 novas
- Documento vencido — Studio Alfa • Guia DAS — há 12 min — não lida
- Campanha concluída — Lembrete DAS 200 enviados — há 1 h
- Novo contato aguardando — Thiago Ferreira — há 3 h
- E-mail não lido — Comercial Farol — ontem — já lida
- Rodapé: Marcar todas como lidas / Ver todas →

*Tipos:* Documento vencido/vencendo, Campanha concluída/falhou, Novo contato aguardando, E-mail não lido/resposta, IA: clientes em atenção.

*Como funciona:* Kafka publica evento → `notification-service` consome → empurra via WebSocket → sino ganha +1 sem refresh. Ao clicar, `PATCH /notificacoes/{id}/lida`.

*Endpoints:*

```text
GET   /notificacoes
GET   /notificacoes?lida=false
PATCH /notificacoes/{id}/lida
PATCH /notificacoes/marcar-todas-lidas
WS    /notificacoes/live
```

---

## 6. Regras de Negócio Globais

1.  *Multi-tenant:* Tudo é filtrado por `escritorio_id`. Nenhuma query sem ele. Cognito entrega o `tenantId` no JWT.
2.  *Categoria é do contato:* Não existe categoria da empresa. Empresa tem segmento. Contato tem categoria.
3.  *Status é do contato:* Empresa Ativa pode ter contato Aguardando.
4.  *Empresa sem contato não existe:* Ao criar empresa, criar pelo menos 1 contato.
5.  *Campanha só para Ativo:* Aguardando e Inativo são ignorados.
6.  *E-mail sempre vinculado:* E-mail sem empresa e sem contato não existe.
7.  *Documento sempre vinculado:* Documento sem empresa e sem responsável não existe.
8.  *IA nunca envia sozinha:* Sempre gera rascunho, usuário confirma.
9.  *IA nunca inventa:* Se não tem dado no contexto, diz que não encontrou.
10. *Assíncrono para envio:* Envio de campanha retorna 202, não espera terminar.
11. *Retry:* RabbitMQ tenta 3x. Depois marca Falhou e notifica.
12. *Auditoria:* Kafka guarda eventos de criação, envio, conclusão, vencimento.
13. *Permissões:* ADMIN pode tudo. CONTADOR pode criar/editar. VISUALIZADOR só vê.
14. *Validação:* CNPJ com dígito, e-mail com regex, nome obrigatório, categoria obrigatória.
15. *Nunca modal em cima de modal:* Drawer para fluxo longo, Modal para 3-4 campos.

---

## 7. Arquitetura — Estrutura de Pastas

```text
nexo/
├── README.md
├── screenshots/
├── frontend/
│   ├── host/                    # Shell Angular - login, menu, layout
│   ├── customers-mfe/           # Clientes - Empresas
│   ├── contacts-mfe/            # Contatos
│   ├── campaigns-mfe/           # Campanhas
│   ├── emails-mfe/              # E-mails
│   ├── documents-mfe/           # Documentos
│   └── ai-mfe/                  # Assistente IA
├── backend/
│   ├── customer-service/        # Empresas + Contatos
│   ├── campaign-service/        # Campanhas + envio
│   ├── email-service/           # E-mails
│   ├── document-service/        # Documentos + lembretes
│   ├── notification-service/    # Notificações + WebSocket
│   ├── ai-service/              # Google GenAI - resumir, sugerir, priorizar
│   ├── graphql-bff/             # BFF GraphQL para Painel
│   └── auth-service/            # Integração Cognito
├── infra/
│   ├── k8s/                     # Deployments, Services, Ingress
│   ├── docker/                  # Dockerfiles
│   └── github-actions/          # Pipelines
└── docs/
    ├── prompts/                 # Prompts do ai-service (system prompts)
    └── arquitetura.md
```

---

## 8. Roadmap — Como Evoluir Sem Travar

### Fase 1 — Base (MVP que já dá para mostrar)

- [ ] Refazer UI no verde Nexo, com sidebar + Painel + Clientes + Contatos
- [ ] Cognito + JWT + roles
- [ ] CRUD Empresa + Contato com validação CNPJ / e-mail
- [ ] Testes unitários: JUnit + Jest
- [ ] GitHub Actions: build + test

### Fase 2 — Comunicação

- [ ] Campanhas + RabbitMQ + WebSocket + endpoint assíncrono
- [ ] E-mails + histórico
- [ ] Documentos + lembretes
- [ ] Redis: cache + rate limit
- [ ] Testes de integração com Testcontainers

### Fase 3 — Inteligência

- [ ] Kafka: eventos de domínio
- [ ] GraphQL BFF para Painel
- [ ] GenAI: resumir, sugerir resposta, gerar campanha, priorizar
- [ ] Notificações via WebSocket

### Fase 4 — Infra e Observabilidade

- [ ] Quebrar em microserviços completos
- [ ] Microfrontends com Module Federation
- [ ] Kubernetes (Minikube / Kind)
- [ ] Prometheus + Grafana
- [ ] Segurança: auditoria, LGPD, rate limit avançado

---

## 9. Como Rodar Localmente

```bash
# Frontend - host
cd frontend/host
npm install
npm start

# Backend - customer-service (exemplo)
cd backend/customer-service
./mvnw spring-boot:run

# Infra local
docker-compose up -d postgres redis rabbitmq kafka
kubectl apply -f infra/k8s/
```

> Obs: Cognito precisa de User Pool na AWS. Para desenvolvimento local, usar variável `AUTH_MOCK=true` ou Cognito Local.

---

## 10. Prints das Telas

- Login: `screenshots/01-login.png`
- Painel: `screenshots/02-painel.png`
- Clientes: `screenshots/03-clientes.png`
- Contatos: `screenshots/04-contatos.png`
- Campanhas: `screenshots/05-campanhas.png`
- E-mails: `screenshots/06-emails.png`
- Documentos: `screenshots/07-documentos.png`
- IA: `screenshots/08-ia.png`
- Novo Contato (Modal): `screenshots/09-novo-contato.png`
- Nova Empresa (Diálogo): `screenshots/10-nova-empresa.png`
- Notificações: `screenshots/11-notificacoes.png`

---

## 11. Licença

Projeto de portfólio / estudo. Uso livre para aprendizado.

---

Pronto, é esse arquivo que vai fazer o recrutador entender o projeto sem precisar rodar ele.

Quer que eu já gere também o `prompts/` do `ai-service`? Tipo os system prompts que a IA vai usar pra resumir e-mail, sugerir resposta e priorizar pendências, já prontos pra colar no código?