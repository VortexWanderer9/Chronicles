from __future__ import annotations

from pydantic import BaseModel, Field

from .knowledge_graph import EntityType


class TimelineItemOut(BaseModel):
    id: str
    entityId: str
    title: str
    year: int = Field(description="Signed integer year (negative = BCE)")
    displayDate: str
    type: EntityType
    summary: str
