from __future__ import annotations

from fastapi import APIRouter, Query

from ._dataset import ENTITIES
from ..schemas.timeline import TimelineItemOut


router = APIRouter()


def _year(entity: dict) -> int | None:
    for key in ("eventDate", "startDate", "foundingDate", "birthDate", "discoveryDate"):
        d = entity.get(key)
        if d is None:
            continue
        y = d.get("year")
        if y is None:
            continue
        return y * (-1 if d.get("bc") else 1)
    return None


@router.get("", response_model=list[TimelineItemOut])
def timeline(
    from_year: int | None = Query(default=None, alias="from", description="Inclusive lower bound (e.g. -600 for 600 BCE)"),
    to_year: int | None = Query(default=None, alias="to", description="Inclusive upper bound (e.g. 2015)"),
    limit: int = Query(default=500, ge=1, le=5000),
) -> list[TimelineItemOut]:
    rows: list[TimelineItemOut] = []
    for e in ENTITIES:
        y = _year(e)
        if y is None:
            continue
        if from_year is not None and y < from_year:
            continue
        if to_year is not None and y > to_year:
            continue
        rows.append(
            TimelineItemOut(
                id=e["id"],
                entityId=e["id"],
                title=e["name"],
                year=y,
                type=e["type"],
                summary=e.get("summary") or "",
                displayDate=e.get("startDate", {}).get("displayText")
                or e.get("eventDate", {}).get("displayText")
                or f"{abs(y)} {'BCE' if y < 0 else 'CE'}",
            )
        )
    rows.sort(key=lambda t: t.year)
    return rows[:limit]
