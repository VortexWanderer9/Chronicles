from __future__ import annotations

from fastapi import APIRouter, Query

from ._dataset import ENTITIES
from ..schemas.search import SearchResult


router = APIRouter()


@router.get("", response_model=list[SearchResult])
def search(
    q: str = Query(..., min_length=1, description="Search query (name, summary, tags)"),
    limit: int = Query(default=50, ge=1, le=500),
) -> list[SearchResult]:
    query = q.lower()
    scored: list[tuple[int, dict]] = []
    for e in ENTITIES:
        name = (e.get("name") or "").lower()
        nep = (e.get("nepaliName") or "").lower()
        alt = " ".join(e.get("alternateNames") or []).lower()
        summary = (e.get("summary") or "").lower()
        tags = " ".join(e.get("tags") or []).lower()
        score = 0
        if query == name or query == nep:
            score += 1000
        if name.startswith(query) or nep.startswith(query):
            score += 500
        if query in name or query in nep or query in alt:
            score += 250
        if query in tags:
            score += 80
        if query in summary:
            score += 20
        if score:
            scored.append((score, e))
    scored.sort(key=lambda s: s[0], reverse=True)
    return [
        SearchResult(
            id=e["id"],
            type=e["type"],
            name=e["name"],
            summary=e.get("summary"),
            nepaliName=e.get("nepaliName"),
        )
        for _, e in scored[:limit]
    ]
