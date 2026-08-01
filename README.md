# Chronicles of Nepal

A full-stack digital history platform for exploring Nepalese timelines, people, places, events, and knowledge graphs.

## Overview

`Chronicles of Nepal` is a monorepo containing a Next.js frontend, a FastAPI backend, and shared data/types packages. The project is designed to provide searchable, linked historical content through a modern web application and API.

## Repository structure

- `apps/frontend` — Next.js application for the user interface
- `apps/backend` — FastAPI service exposing API endpoints and schema models
- `packages/data` — shared dataset utilities and domain data sources
- `packages/shared-types` — reusable TypeScript types for the frontend and backend

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Python, FastAPI, Pydantic
- Package management: pnpm workspaces
- Shared code: TypeScript packages for data and common types

## Getting started

### Prerequisites

- Node.js `>=18.17.0`
- `pnpm`
- Python 3.11+ (recommended)

### Install dependencies

```bash
pnpm install
```

### Run the frontend

```bash
pnpm dev
```

This runs the frontend in development mode.

### Run the backend

```bash
cd apps/backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

By default, the backend will be available at `http://localhost:8000`.

## Available scripts

- `pnpm dev` — run the frontend development server
- `pnpm build` — build the frontend app
- `pnpm build:all` — build all workspace packages
- `pnpm typecheck` — run TypeScript type checking across the workspace
- `pnpm lint` — lint workspace packages
- `pnpm start` — start the built frontend app

## Project conventions

- Frontend pages are located under `apps/frontend/src/app`
- Shared domain models and utilities are maintained in `packages/data` and `packages/shared-types`
- Backend API routers are defined in `apps/backend/app/routers`

## Notes

The backend currently includes a FastAPI skeleton and planned integrations for PostgreSQL, Neo4j, Elasticsearch/OpenSearch, and Redis. The frontend is the main entry point for browsing the historical timeline and related entities.
