# brev.ly

Aplicação full stack de encurtamento de URLs para pós-graduação.

Design baseado no [Figma — Encurtador de Links (Community)](https://www.figma.com/design/pR6xh2mGngWrdVb9FfRlEk/Encurtador-de-Links--Community-?node-id=0-1).

## Estrutura

- `server/` — API (Fastify, Drizzle, Postgres)
- `web/` — SPA (React, Vite, Tailwind)

## Pré-requisitos

- Node.js 22+
- Docker (opcional, para Postgres)

## Banco de dados

```bash
docker compose up -d
```

Copie os arquivos de exemplo:

```bash
cp server/.env.example server/.env
cp web/.env.example web/.env
```

No `server/.env`, use:

```
DATABASE_URL=postgresql://root:root@localhost:5433/brev-ly
FRONTEND_URL=http://localhost:5173
```

> O Postgres do Docker usa a porta **5433** no host para não conflitar com um Postgres local na 5432.

Execute as migrations:

```bash
cd server
npm run db:migrate
```

## Desenvolvimento

Terminal 1 — API:

```bash
cd server
npm run dev
```

Terminal 2 — Frontend:

```bash
cd web
npm run dev
```

## API (resumo)

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/links` | Cria link |
| GET | `/links` | Lista com paginação (`limit`, `cursor`) |
| GET | `/links/:shortCode` | Busca por encurtamento |
| DELETE | `/links/:id` | Remove por ID |
| PATCH | `/links/:id/access` | Incrementa acessos por ID |
| POST | `/links/export` | Gera CSV na CDN (Cloudflare R2) |

Delete e incremento usam **ID** para manter consistência entre operações.

## Docker (API)

```bash
cd server
docker build -t brevly-api .
```

## CDN (exportação CSV)

Preencha as variáveis `CLOUDFLARE_*` no `server/.env` conforme o `.env.example`.
