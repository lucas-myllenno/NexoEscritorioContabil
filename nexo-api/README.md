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

Sobe PostgreSQL (`localhost:5432`, banco `nexo`), Kafka KRaft (`localhost:9092`) e o `clientes-service`
(`localhost:8081`). Para rodar só a infraestrutura: `docker compose up -d postgres kafka`.