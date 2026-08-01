from __future__ import annotations

from typing import Any
from fastapi import APIRouter, HTTPException, Query

from ..schemas.knowledge_graph import EntityOut, EntityType, RelationshipOut

# At this stage the backend uses the bundled historical data layer
# (mirror of @chronicles/data). When Postgres/Neo4j are wired in, the
# routers below will call services instead.
from ._dataset import (
    ENTITIES,
    RELATIONSHIPS,
    CITATIONS,
    entity_id_map,
    related,
)


router = APIRouter()


@router.get("", response_model=list[EntityOut])
def list_entities(
    type: EntityType | None = Query(default=None, description="Filter by entity type"),
    query: str | None = Query(default=None, description="Name / tag / summary search"),
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
) -> list[dict[str, Any]]:
    res: list[dict[str, Any]] = list(ENTITIES)
    if type is not None:
        res = [e for e in res if e["type"] == type]
    if query:
        q = query.lower()
        res = [
            e
            for e in res
            if q in (e.get("name") or "").lower()
            or q in (e.get("summary") or "").lower()
            or any(q in (t or "").lower() for t in (e.get("tags") or []))
        ]
    return res[offset : offset + limit]


@router.get("/{entity_id}", response_model=EntityOut)
def get_entity(entity_id: str) -> dict[str, Any]:
    ent = entity_id_map(entity_id)
    if ent is None:
        raise HTTPException(status_code=404, detail=f"Entity {entity_id} not found")
    return ent


@router.get("/{entity_id}/relationships", response_model=list[RelationshipOut])
def get_entity_relationships(entity_id: str) -> list[dict[str, Any]]:
    if entity_id_map(entity_id) is None:
        raise HTTPException(status_code=404, detail=f"Entity {entity_id} not found")
    return related(entity_id)
