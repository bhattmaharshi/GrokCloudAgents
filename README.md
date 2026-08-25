# GrokCloudAgents

A small full-stack demo app for launching and monitoring autonomous coding agents.

- **Frontend:** React + TypeScript (Vite)
- **Backend:** Express API (TypeScript, run via `tsx`)

## Getting started

```bash
npm ci        # install dependencies
npm run dev   # start API (:5177) + Vite dev server (:5173)
```

Then open http://localhost:5173.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API and Vite dev server together |
| `npm run dev:server` | Run only the Express API (`tsx watch`) |
| `npm run dev:client` | Run only the Vite dev server |
| `npm run build` | Type-check and build the production client bundle |
| `npm run typecheck` | Type-check the client and server |

## API

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/models` | Available agent models |
| `GET` | `/api/agents` | List agents |
| `POST` | `/api/agents` | Create/deploy an agent |
| `POST` | `/api/agents/:id/stop` | Mark a running agent completed |

## Project layout

```
server/        Express API
src/           React client
shared/        Types shared by client and server
```
