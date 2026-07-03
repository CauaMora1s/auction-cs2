# CS2 Lances - Go Backend 🚀🎒

[English version below](#english-version)

Este diretório contém o backend escrito em Golang utilizando o framework **Gin**, banco de dados **PostgreSQL** (versionado com **Goose**) e a stack de observabilidade **Grafana + Loki** para centralização de logs.

---

## 🇧🇷 Versão em Português

### 🛠️ Estrutura de Diretórios
- `cmd/server/main.go`: Inicialização do servidor HTTP, middlewares de CORS e roteamento do Gin.
- `cmd/migrate/main.go`: CLI local de migrations que empacota o Goose.
- `internal/db/db.go`: Conexão resiliente e validação visual de migrações pendentes no startup.
- `internal/logger/logger.go`: Logger assíncrono que imprime mensagens coloridas no console e faz o push para o Loki.
- `internal/models/models.go`: Estruturas de dados mapeadas para o banco e respostas JSON.
- `internal/handlers/handlers.go`: Handlers das rotas de leilões, lances e buyout, incluindo um resolvedor em tempo real de imagens oficiais integrado com o CDN da Steam.
- `migrations/`: Arquivos SQL de definição do esquema e seeding do banco.

---

### 💻 Comandos e Execução

#### 1. Subir serviços auxiliares (Docker)
```bash
docker compose up -d
```

#### 2. Executar Migrations (CLI Local do Goose)
Você não precisa do binário global do Goose. Use os comandos locais do Go:
- **Verificar status das migrations:**
  ```bash
  go run cmd/migrate/main.go status
  ```
- **Aplicar migrations pendentes (Up):**
  ```bash
  go run cmd/migrate/main.go up
  ```
- **Reverter última migração (Down):**
  ```bash
  go run cmd/migrate/main.go down
  ```

#### 3. Iniciar Servidor (com Live Reload - Air)
```bash
air
```

---

## 🇺🇸 English Version

This directory contains the Golang backend built with the **Gin** framework, **PostgreSQL** database (versioned with **Goose**), and **Grafana + Loki** observability stack.

---

### 🛠️ Directory Structure
- `cmd/server/main.go`: HTTP Server initialization, CORS middleware, and Gin router configurations.
- `cmd/migrate/main.go`: Native Go CLI wrapper for Goose migrations.
- `internal/db/db.go`: Resilient database connection and non-blocking database state checks.
- `internal/logger/logger.go`: Non-blocking logger pushing logs asynchronously to Loki and printing colored console outputs.
- `internal/models/models.go`: Go struct mappings matching DB schemas and JSON inputs.
- `internal/handlers/handlers.go`: Router handlers implementing optimized batch queries and live Steam CDN image resolution.
- `migrations/`: Goose migrations for SQL schema definitions and initial database seeding.

---

### 💻 Commands and Operations

#### 1. Spin up Docker containers (DB + Loki/Grafana)
```bash
docker compose up -d
```

#### 2. Running Migrations (Local Goose Wrapper CLI)
No external Goose executable is needed. Run operations directly using Go:
- **Check migrations status:**
  ```bash
  go run cmd/migrate/main.go status
  ```
- **Apply pending migrations (Up):**
  ```bash
  go run cmd/migrate/main.go up
  ```
- **Rollback last migration (Down):**
  ```bash
  go run cmd/migrate/main.go down
  ```

#### 3. Start Server (with Hot Reload - Air)
```bash
air
```
