# Chronicles of Nepal — Backend (FastAPI)

Production-ready skeleton for the Chronicles of Nepal historical knowledge graph API.

## Stack
- **FastAPI** — main HTTP framework (REST + future GraphQL mount point)
- **Pydantic v2** — contracts for entities, relationships, citations, timeline, graph
- **PostgreSQL** (planned) — structured records (persons, places, events, documents, citations)
- **Neo4j** (planned) — entity relationships / graph traversal
- **Elasticsearch/OpenSearch** (planned) — full-text + semantic search
- **Redis** (planned) — query caching, session store

## Modules

```
app/
  main.py              # ASGI entry, CORS, router mount
  config.py            # Settings (env-driven via pydantic-settings)
  schemas/             # Pydantic request/response mirrors of @chronicles/shared-types
    knowledge_graph.py
    timeline.py
    search.py
  routers/             # HTTP routers
    entities.py        # /api/entities/{id}
    search.py          # /api/search
    timeline.py        # /api/timeline
    graph.py           # /api/graph
    citations.py       # /api/citations
  db/
    postgres.py        # asyncpg / SQLAlchemy async session
    neo4j.py           # neo4j driver for graph queries
  services/
    search.py          # Elasticsearch/OpenSearch client
    graph_service.py   # Neo4j Cypher helpers
    timeline.py        # Timeline aggregator
  seed/                # Mirror of @chronicles/data for bootstrapping DB
```

## Run

```bash
cd apps/backend
pip install -r requirements.txt
pnpm dev   # or: python -m uvicorn app.main:app --reload
```

Then: `http://localhost:8000/docs` (OpenAPI) / `http://localhost:8000/redoc`.
