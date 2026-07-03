# CS2 Lances - Leilão de Skins CS2 🎮🏆

[English version below](#english-version)

Plataforma profissional de leilões de skins do Counter-Strike 2 (CS2), gráficos de histórico de preços em tempo real, integração com a API da Steam para imagens e centralização de monitoramento.

---

## 🇧🇷 Versão em Português

### 🚀 Visão Geral
Este projeto é uma plataforma completa e otimizada de leilões de skins do CS2, desenvolvida para simular cenários de produção reais e servir como portfólio de engenharia de software de alta fidelidade. Ele consiste em:
- **Frontend**: Aplicação interativa em React + Vite + TypeScript.
- **Backend**: API REST robusta e de alta performance em Golang usando o framework Gin e banco de dados PostgreSQL.
- **Integração Steam**: Busca em tempo real da imagem oficial das armas diretamente do CDN do Steam Community Market quando um novo item é cadastrado.
- **Observabilidade**: Coleta de logs unificada usando Grafana e Loki.

### 🛠️ Arquitetura do Projeto
```
leilão-de-skins-cs2/
├── frontend/    # React + TypeScript + Vite + Tailwind/CSS
└── backend/     # Go (Gin) + PostgreSQL + Goose (Migrations) + Loki/Grafana
```

### 📋 Pré-requisitos
Certifique-se de ter instalado em sua máquina:
1. [Node.js](https://nodejs.org/) (v18 ou superior)
2. [Go](https://go.dev/) (v1.24 ou superior)
3. [Docker Desktop](https://www.docker.com/products/docker-desktop/) (com Docker Compose ativo)
4. [Air](https://github.com/air-verse/air) (opcional, para live reload no Go: `go install github.com/air-verse/air@latest`)

---

### 🚀 Instruções de Inicialização Rápida

#### Passo 1: Subir a Infraestrutura (Banco + Observabilidade)
Navegue até a pasta `backend/` e inicie os containers:
```bash
cd backend
docker compose up -d
```
*Isso iniciará o PostgreSQL, Loki e Grafana.*

#### Passo 2: Executar as Migrations do Banco de Dados
Ainda na pasta `backend/`, aplique as migrações manuais e faça o seed dos dados iniciais:
```bash
go run cmd/migrate/main.go up
```

#### Passo 3: Iniciar o Backend em Go
Inicie o servidor local (com live reload):
```bash
air
```
*Se você não tiver o Air instalado, pode rodar diretamente com:*
```bash
go run cmd/server/main.go
```
O backend estará rodando em `http://localhost:8080`.

#### Passo 4: Iniciar o Frontend React
Abra um novo terminal na pasta raiz do projeto, navegue até `frontend/` e inicie a interface:
```bash
cd frontend
npm install
npm run dev
```
O frontend estará acessível em `http://localhost:5173`.

---

### 📊 Painéis de Monitoramento (Grafana + Loki)
Você pode acompanhar todos os logs gerados pelas requisições e ações do backend:
1. Acesse o Grafana em `http://localhost:3000`.
2. Faça login com o usuário padrão (Usuário: `admin` / Senha: `admin`).
3. Vá para a seção **Explore** e faça consultas utilizando o filtro `{app="cs2-lances-backend"}` no Loki.

---
---

## 🇺🇸 English Version

### 🚀 Overview
A professional-grade Counter-Strike 2 (CS2) skin auction platform featuring automatic bidding (Proxy), real-time pricing charts, live Steam API CDN integration for skin images, and centralized log monitoring.

### 🛠️ Project Architecture
```
leilão-de-skins-cs2/
├── frontend/    # React + TypeScript + Vite + Tailwind/CSS
└── backend/     # Go (Gin) + PostgreSQL + Goose (Migrations) + Loki/Grafana
```

### 📋 Prerequisites
Make sure you have installed on your machine:
1. [Node.js](https://nodejs.org/) (v18 or higher)
2. [Go](https://go.dev/) (v1.24 or higher)
3. [Docker Desktop](https://www.docker.com/products/docker-desktop/) (with Docker Compose active)
4. [Air](https://github.com/air-verse/air) (optional, for Go live reload: `go install github.com/air-verse/air@latest`)

---

### 🚀 Quick Start Guide

#### Step 1: Spin up the Infrastructure (DB & Logging)
Navigate to the `backend/` folder and run the containers:
```bash
cd backend
docker compose up -d
```
*This starts PostgreSQL, Loki, and Grafana.*

#### Step 2: Apply Database Migrations
Still in the `backend/` directory, run the manual migrations to create tables and seed mock data:
```bash
go run cmd/migrate/main.go up
```

#### Step 3: Run the Go Backend
Start the local server with live-reloading:
```bash
air
```
*If you do not have Air installed, run directly with:*
```bash
go run cmd/server/main.go
```
The backend API will be listening on `http://localhost:8080`.

#### Step 4: Run the React Frontend
Open a new terminal in the project root, navigate to the `frontend/` directory and spin up the web app:
```bash
cd frontend
npm install
npm run dev
```
The frontend application will be open at `http://localhost:5173`.

---

### 📊 Monitoring Dashboards (Grafana + Loki)
Monitor all backend request logs and internal application events in real time:
1. Open Grafana at `http://localhost:3000`.
2. Login with default credentials (User: `admin` / Password: `admin`).
3. Head to the **Explore** tab and run queries matching `{app="cs2-lances-backend"}` on Loki.
