from __future__ import annotations

from pydantic import BaseModel
from typing import Optional

from .knowledge_graph import EntityType


class SearchResult(BaseModel):
    id: str
    type: EntityType
    name: str
    nepaliName: Optional[str] = None
    summary: Optional[str] = None
