from __future__ import annotations

import json
from pathlib import Path

# Mirror the data from the @chronicles/data package so the FastAPI backend
# can serve the same knowledge graph without a live Postgres/Neo4j yet.
# When a real DB is wired in, routers will call services instead.

_DATA_ROOT = Path(__file__).resolve().parents[3] / "packages" / "data" / "src"


def _load(rel_path: str, var: str):
    src = _DATA_ROOT / rel_path
    text = src.read_text(encoding="utf-8")
    # Extract export assignment into globals. This is only used for the
    # in-memory dataset bootstrapping. Replace with Postgres/Neo4j in prod.
    import re
    pattern = rf"^export (?:const|let|var) {var}\s*=\s*"
    match = re.search(pattern, text, re.MULTILINE)
    if not match:
        raise RuntimeError(f"Could not find {var} export in {rel_path}")
    # Use a small TS-to-JSON subset converter: replace `as Type` casts, strip
    # tailing type annotations, then use exec() in a sandbox.
    snippet = text[match.end():]
    # Find the statement end by matching braces at top-level, or first blank export line
    from ._tsjson import ts_to_python
    payload, _ = ts_to_python(snippet, 0)
    return payload


try:
    CITATIONS = _load("citations.ts", "citations")
    PLACES = _load("places.ts", "places")
    DYNASTIES, KINGDOMS = _load("dynasties_kingdoms.ts", "dynasties"), _load("dynasties_kingdoms.ts", "kingdoms")
    PEOPLE = _load("people.ts", "people")
    _EVT = _load("events_docs_parties_archaeology.ts", "events")
    _DOCS = _load("events_docs_parties_archaeology.ts", "documents")
    _PARTIES = _load("events_docs_parties_archaeology.ts", "parties")
    _ARCH = _load("events_docs_parties_archaeology.ts", "archaeology")
    RELATIONSHIPS = _load("relationships.ts", "relationships")
except Exception as _err:  # noqa: BLE001
    # Allow import of routers even if dataset loading fails.
    CITATIONS = {}
    PLACES = []
    DYNASTIES = []
    KINGDOMS = []
    PEOPLE = []
    _EVT = []
    _DOCS = []
    _PARTIES = []
    _ARCH = []
    RELATIONSHIPS = []


ENTITIES = [*PLACES, *DYNASTIES, *KINGDOMS, *PEOPLE, *_EVT, *_DOCS, *_PARTIES, *_ARCH]


def entity_id_map(eid: str) -> dict | None:
    for e in ENTITIES:
        if e.get("id") == eid:
            return e
    return None


def related(eid: str) -> list[dict]:
    return [r for r in RELATIONSHIPS if r.get("fromEntityId") == eid or r.get("toEntityId") == eid]
