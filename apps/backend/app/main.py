from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import entities, search, timeline, graph, citations


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Chronicles of Nepal — Historical Knowledge Graph API. "
        "Entities, timelines, verified citations, graph traversal, search."
    ),
    contact={"name": "Chronicles of Nepal"},
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name, "version": settings.app_version}


@app.get("/", tags=["system"])
def index() -> dict[str, object]:
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
        "endpoints": [
            "/api/entities/{id}",
            "/api/entities?type=PERSON&limit=50",
            "/api/search?q=prithvi",
            "/api/timeline?from=-600&to=1951",
            "/api/graph/entity/{id}?depth=2",
            "/api/citations/{id}",
        ],
    }


app.include_router(entities.router, prefix="/api/entities", tags=["entities"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(timeline.router, prefix="/api/timeline", tags=["timeline"])
app.include_router(graph.router, prefix="/api/graph", tags=["graph"])
app.include_router(citations.router, prefix="/api/citations", tags=["citations"])
