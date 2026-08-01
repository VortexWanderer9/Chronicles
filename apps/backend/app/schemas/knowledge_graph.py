from __future__ import annotations

from pydantic import BaseModel, Field
from typing import Literal, Optional


EntityType = Literal[
    "PERSON", "DYNASTY", "KINGDOM", "EVENT", "PLACE", "DOCUMENT",
    "PARTY", "GOVERNMENT", "ARCHAEOLOGY", "INSCRIPTION", "TREATY",
    "CONSTITUTION", "BOOK", "RELIGION", "IDEOLOGY",
]

RelationshipType = Literal[
    "FATHER_OF", "MOTHER_OF", "CHILD_OF", "SPOUSE_OF", "SIBLING_OF",
    "FOUNDED", "FOUNDED_BY", "RULED", "RULED_BY", "MEMBER_OF", "LED",
    "LED_BY", "PARTICIPATED_IN", "HAPPENED_IN", "LOCATED_IN", "LOCATED_AT",
    "BORN_IN", "DIED_IN", "SIGNED", "SIGNED_BY", "CREATED", "CREATED_BY",
    "REFERENCES", "PRECEDED_BY", "SUCCEEDED_BY", "ALLIED_WITH", "OPPOSED",
    "BELONGS_TO", "INCLUDES", "DISCOVERED_AT", "DATED_TO_PERIOD", "CAUSED",
    "RESULTED_IN", "CAPITAL_OF", "INFLUENCED", "INFLUENCED_BY",
]

EvidenceLevel = Literal[
    "MYTHOLOGY", "ORAL_TRADITION", "ARCHAEOLOGICAL", "EPIGRAPHIC",
    "CONTEMPORARY_DOCUMENT", "HISTORICAL_CONSENSUS", "MODERN_SCHOLARSHIP", "OPINION",
]

ConfidenceLevel = Literal["LOW", "MEDIUM", "HIGH", "CERTAIN"]


class HistoricalDate(BaseModel):
    year: Optional[int] = None
    month: Optional[int] = None
    day: Optional[int] = None
    approximate: Optional[bool] = None
    precision: str = "YEAR"
    bc: Optional[bool] = None
    displayText: str


class CitationOut(BaseModel):
    id: str
    author: Optional[str] = None
    title: str
    publisher: Optional[str] = None
    year: Optional[int] = None
    page: Optional[str] = None
    url: Optional[str] = None
    archiveUrl: Optional[str] = None
    evidenceLevel: EvidenceLevel
    confidence: ConfidenceLevel
    notes: Optional[str] = None


class BaseEntity(BaseModel):
    id: str
    type: EntityType
    name: str
    alternateNames: list[str] = Field(default_factory=list)
    nepaliName: Optional[str] = None
    summary: str
    description: Optional[str] = None
    startDate: Optional[HistoricalDate] = None
    endDate: Optional[HistoricalDate] = None
    citations: list[str] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    imageUrl: Optional[str] = None


class EntityOut(BaseEntity):
    """Generic entity response. Extends BaseEntity with any type-specific
    fields the data layer happens to provide."""
    model_config = {"extra": "allow"}


class RelationshipOut(BaseModel):
    id: str
    fromEntityId: str
    toEntityId: str
    type: RelationshipType
    startDate: Optional[HistoricalDate] = None
    endDate: Optional[HistoricalDate] = None
    description: Optional[str] = None
    citations: list[str] = Field(default_factory=list)
    evidenceLevel: EvidenceLevel


class GraphNode(BaseModel):
    id: str
    label: str
    type: EntityType


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: RelationshipType | str


class GraphSubgraph(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
