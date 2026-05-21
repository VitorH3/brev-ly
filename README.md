# brev.ly

Aplicação full stack de encurtamento de URLs para pós-graduação.

Design baseado no [Figma — Encurtador de Links (Community)](https://www.figma.com/design/pR6xh2mGngWrdVb9FfRlEk/Encurtador-de-Links--Community-?node-id=0-1).

## Estrutura

| Pasta | Stack |
|-------|--------|
| `server/` | TypeScript, Fastify, Drizzle, Postgres, Cloudflare R2 |
| `web/` | TypeScript, React, Vite, Tailwind, React Query, React Hook Form, Zod |

## Pré-requisitos

- Node.js 22+
- Docker Desktop (Postgres via Compose)

## Configuração inicial

### 1. Variáveis de ambiente

Copie os exemplos (não commite o `.env` real):

```bash
cp server/.env.example server/.env
cp web/.env.example web/.env
```

No `server/.env`, ajuste se necessário:

- `DATABASE_URL` — conexão local com o Postgres do Docker (porta **5433** no host)
- `FRONTEND_URL` — URL do frontend (CORS), ex.: `http://localhost:5173`
- `CLOUDFLARE_*` — credenciais do R2 para exportar CSV (deixe vazio se não for testar exportação)

> **Porta 5433:** o container expõe `5433:5432` para evitar conflito com um Postgres instalado no Windows na porta 5432.

### 2. Dependências

```bash
cd server && npm install
cd ../web && npm install
```

### 3. Banco de dados

Suba apenas o Postgres:

```bash
# na raiz do projeto
docker compose --env-file server/.env up -d db
```

Aplique as migrations:

```bash
cd server
npm run db:migrate
```

Se o migrate não criar as tabelas, aplique manualmente:

```bash
# PowerShell, na raiz
Get-Content server\drizzle\0000_init.sql | docker exec -i brevly-postgres psql -U root -d brev-ly
```

## Desenvolvimento

**Terminal 1 — API** (`http://localhost:3333`):

```bash
cd server
npm run dev
```

**Terminal 2 — Frontend** (`http://localhost:5173`):

```bash
cd web
npm run dev
```

### Páginas do frontend

| Rota | Descrição |
|------|-----------|
| `/` | Cadastro e listagem de links |
| `/:shortCode` | Redirecionamento + incremento de acessos |
| `/404` | Recurso não encontrado |

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/health` | Health check |
| POST | `/links` | Cria link |
| GET | `/links` | Lista com paginação (`limit`, `cursor`) |
| GET | `/links/:shortCode` | Busca por encurtamento |
| DELETE | `/links/:id` | Remove por ID |
| PATCH | `/links/:id/access` | Incrementa acessos por ID |
| POST | `/links/export` | Gera CSV na CDN (Cloudflare R2) |

Delete e incremento usam **ID** para manter o mesmo padrão nas operações.

### Exemplos

```bash
curl http://localhost:3333/health
curl http://localhost:3333/links
```

## Docker (API + banco)

Build da API:

```bash
cd server
docker build -t brevly-api .
```

Stack completa (Postgres + API):

```bash
docker compose --env-file server/.env up -d
```

Dentro do Compose, a API usa `DATABASE_URL` com host `db` (rede interna). No desenvolvimento local com `npm run dev`, use `localhost:5433` no `.env`.

## Segurança no Git

| Arquivo | Commitar? |
|---------|-----------|
| `server/.env.example` | Sim |
| `web/.env.example` | Sim |
| `server/.env` | **Não** (contém segredos reais) |
| `web/.env` | Opcional evitar; use o `.example` |

O `DATABASE_URL` no `.env.example` usa credenciais de **desenvolvimento local** — isso é esperado e não é problema.

## CDN (exportação CSV)

Preencha as variáveis `CLOUDFLARE_*` no `server/.env` conforme o `.env.example`. O endpoint `POST /links/export` envia o CSV para o R2 e retorna a URL pública.
