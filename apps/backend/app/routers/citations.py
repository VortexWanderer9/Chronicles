from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query
from typing import Literal

from ._dataset import CITATIONS
from ..schemas.knowledge_graph import CitationOut, EvidenceLevel, ConfidenceLevel


router = APIRouter()


@router.get("", response_model=list[CitationOut])
def list_citations(
    evidence_level: EvidenceLevel | None = None,
    confidence: ConfidenceLevel | None = None,
    limit: int = Query(default=100, ge=1, le=1000),
) -> list[CitationOut]:
    res: list[CitationOut] = []
    for c in CITATIONS.values():
        if evidence_level and c["evidenceLevel"] != evidence_level:
            continue
        if confidence and c["confidence"] != confidence:
            continue
        res.append(CitationOut(**c))
    return res[:limit]


@router.get("/{citation_id}", response_model=CitationOut)
def get_citation(citation_id: str) -> CitationOut:
    if citation_id not in CITATIONS:
        raise HTTPException(status_code=404, detail=f"Citation {citation_id} not found")
    return CitationOut(**CITATIONS[citation_id])
