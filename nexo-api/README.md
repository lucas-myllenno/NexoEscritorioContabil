# nexo-api

Backend do Nexo organizado em microserviços Spring Boot independentes. O projeto Maven na raiz agrega os serviços para
facilitar a compilação conjunta. Cada serviço possui seu próprio `pom.xml`, classe principal, configuração e testes.

## Serviços

| Serviço              | Responsabilidade                          | Porta local |
|----------------------|-------------------------------------------|-------------|
| clientes-service     | Empresas e contatos da carteira           | 8081        |
| campanhas-service    | Campanhas e acompanhamento de envios      | 8082        |
| emails-service       | E-mails e histórico de comunicação        | 8083        |
| documentos-service   | Documentos e lembretes                    | 8084        |
| notificacoes-service | Notificações e atualizações em tempo real | 8085        |
| ia-service           | Assistente e sugestões com IA             | 8086        |
| graphql-bff          | Composição de dados para o painel         | 8087        |
| auth-service         | Integração de identidade                  | 8088        |

## Estrutura interna

Cada serviço reserva os pacotes `dominio` para modelos e regras, `aplicacao` para casos de uso, `infraestrutura` para
integrações e persistência e `apresentacao` para a interface HTTP. Empresas e contatos permanecem juntos no
clientes-service, conforme a divisão inicial do README principal.

## Execução

Com JDK 17 ou superior e Maven instalados, na pasta nexo-api execute

```bash
mvn test
```

Para iniciar um serviço, entre na pasta correspondente e execute

```bash
cd clientes-service
mvn spring-boot:run
```

Os demais serviços contêm apenas a estrutura inicial e testes de carregamento do contexto. A lógica de negócio e as
integrações ficam para etapas futuras.

## clientes-service

Implementação completa de empresas e contatos da carteira, com persistência em PostgreSQL e publicação de eventos de
domínio no Kafka (tópico `nexo.eventos`).

### Endpoints

Todos os endpoints exigem o header `X-Tenant-Id` (identifica o escritório; default `default` até a integração com o
auth-service/Cognito).

```text
GET    /empresas?status=&busca=
GET    /empresas/{id}
POST   /empresas                    (body inclui contatos; mínimo 1 contato)
PUT    /empresas/{id}
DELETE /empresas/{id}
GET    /empresas/{id}/contatos

GET    /contatos?empresaId=&categoria=&status=&busca=
GET    /contatos/{id}
POST   /contatos                    (body: { empresaId, contato: { nome, email, categoria, status? } })
PUT    /contatos/{id}
DELETE /contatos/{id}
POST   /contatos/{id}/reenviar-convite
```

### Regras de negócio implementadas

- CNPJ obrigatório, com validação de dígitos verificadores, único por escritório.
- Razão social e segmento obrigatórios.
- Empresa só é criada com pelo menos um contato.
- E-mail de contato obrigatório e único por empresa (case-insensitive).
- Status do contato inicia como `AGUARDANDO` por padrão.
- Toda consulta filtra por `escritorioId` (isolamento de tenant).

### Eventos Kafka publicados

`empresa.criada`, `empresa.atualizada`, `empresa.excluida`, `contato.criado`, `contato.atualizado`, `contato.excluido`,
`contato.convite_reenviado` — publicados após o commit da transação.

### Execução com Docker

Na raiz do `nexo-api`:

```bash
docker compose up -d --build
```

Sobe PostgreSQL (`localhost:5432`, banco `nexo`), Kafka KRaft (`localhost:9092`), RabbitMQ
(`localhost:5672`, management em `localhost:15672`) e os serviços `clientes-service`
(`localhost:8081`), `campanhas-service` (`localhost:8082`), `emails-service`
(`localhost:8083`) e `documentos-service` (`localhost:8084`). Para rodar só a
infraestrutura: `docker compose up -d postgres kafka rabbitmq`.

## campanhas-service

Campanhas de e-mail em massa. Busca os contatos no `clientes-service` via REST
(`CLIENTES_SERVICE_URL`), enfileira um job por destinatário na fila RabbitMQ `email.send`
e publica eventos de domínio no Kafka (tópico `nexo.eventos`).

### Endpoints

Todos exigem o header `X-Tenant-Id`.

```text
GET    /campanhas?status=&busca=
GET    /campanhas/{id}
POST   /campanhas
PUT    /campanhas/{id}
DELETE /campanhas/{id}
POST   /campanhas/{id}/duplicar
POST   /campanhas/{id}/enviar        → 202 Accepted { jobId, totalDestinatarios, ignorados }
GET    /campanhas/{id}/progresso     → enfileirados / enviados / falhas
```

### Regras de negócio implementadas

- Status: `RASCUNHO`, `AGENDADA`, `ENVIANDO`, `CONCLUIDA`, `FALHOU`.
- Campanha `CONCLUIDA` não pode ser reenviada — use `duplicar`.
- Campanha `ENVIANDO` não pode ser editada nem excluída.
- Envio assíncrono: `POST /{id}/enviar` retorna `202` com `jobId`; só contatos `ATIVO`
  recebem — `AGUARDANDO`/`INATIVO`/`BLOQUEADO` são contados como `ignorados`.
- Categoria de destino `TODOS` ou uma categoria específica (`DONO`, `FINANCEIRO`,
  `ADVOGADO`, `CONTADOR`).

### Eventos Kafka publicados

`campanha.criada`, `campanha.atualizada`, `campanha.excluida`, `campanha.duplicada`,
`campanha.envio_iniciado` — após o commit da transação.

### Observações

- O progresso (`/progresso`) é mantido em memória neste serviço; o worker que consome
  `email.send` (futuro `emails-service`) deverá reportar `enviados`/`falhas` — ex.: via
  endpoint interno ou evento Kafka.
- O rate limit de "1 campanha por contato a cada 1h" ainda não está implementado
  (depende do histórico de envios do `emails-service`).

## emails-service

Histórico e envio de e-mails. É também o **worker** que consome a fila RabbitMQ
`email.send` produzida pelo `campanhas-service`: registra cada e-mail de campanha no
histórico e publica `email.enviado` no Kafka. O envio real via SES/SMTP está marcado
como TODO até as credenciais estarem disponíveis.

### Endpoints

Todos exigem o header `X-Tenant-Id`.

```text
GET    /emails?empresaId=&contatoId=&categoria=&naoLido=&arquivado=&busca=
GET    /emails/{id}
POST   /emails                        → registra e-mail manual (origem MANUAL)
POST   /emails/{id}/responder         → resposta em thread (em_resposta_a)
POST   /emails/{id}/marcar-lido
POST   /emails/{id}/arquivar
```

### Regras de negócio implementadas

- Todo e-mail pertence a uma empresa e um contato (sem e-mail solto).
- Resposta mantém empresa/contato do original e referencia `emRespostaA`.
- E-mails de campanha entram como `ENVIADO`/`CAMPANHA`, marcados como lidos.
- Retry do consumer: 3 tentativas (`spring.rabbitmq.listener.simple.retry`).

### Eventos Kafka publicados

`email.criado`, `email.enviado` — após o commit da transação.

## documentos-service

Controle de documentos pendentes por empresa (sem upload de arquivo — só metadados).
O status (`PENDENTE`/`VENCENDO`/`VENCIDO`/`CONCLUIDO`) é **calculado no back** a
partir do vencimento, nunca confiado ao front. Enriquece as respostas com nome e
categoria do responsável buscando contatos no `clientes-service`.

### Endpoints

Todos exigem o header `X-Tenant-Id`.

```text
GET    /documentos?empresaId=&tipo=&status=&busca=
GET    /documentos/{id}
POST   /documentos
PUT    /documentos/{id}
PUT    /documentos/{id}/concluir
DELETE /documentos/{id}
GET    /documentos/resumo-mes
GET    /documentos/sugerir-lembretes
GET    /lembretes
POST   /lembretes                     → { documentoId, mensagem? }
```

### Regras de negócio implementadas

- Documento sempre vinculado a empresa + responsável; vencimento obrigatório
  enquanto não concluído; `concluir` exige responsável e zera o progresso em 100%.
- `VENCIDO` = vencimento < hoje e não concluído; `VENCENDO` = vence em até 7 dias.
- Documento criado/atualizado já vencido publica `documento.vencido` (alimenta o
  sino de notificações via `notificacoes-service`).
- Documento não pode mudar de empresa (empresaId imutável após criação).
- `resumo-mes` consolida totais e % de concluídos; `sugerir-lembretes` lista
  documentos vencidos/vencendo ordenados por urgência.

### Eventos Kafka publicados

`documento.criado`, `documento.atualizado`, `documento.excluido`, `documento.concluido`,
`documento.vencido`, `lembrete.criado` — após o commit da transação.