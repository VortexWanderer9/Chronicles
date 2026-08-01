from __future__ import annotations

from fastapi import APIRouter, Query, HTTPException

from ._dataset import ENTITIES, RELATIONSHIPS, entity_id_map, related
from ..schemas.knowledge_graph import GraphSubgraph, GraphNode, GraphEdge


router = APIRouter()


@router.get("/entity/{entity_id}", response_model=GraphSubgraph)
def graph_around_entity(
    entity_id: str,
    depth: int = Query(default=2, ge=1, le=4),
) -> GraphSubgraph:
    if entity_id_map(entity_id) is None:
        raise HTTPException(status_code=404, detail=f"Entity {entity_id} not found")

    seen_nodes: set[str] = set()
    nodes: list[GraphNode] = []
    edges: list[GraphEdge] = []

    frontier: set[str] = {entity_id}
    for _ in range(depth):
        next_frontier: set[str] = set()
        for eid in frontier:
            ent = entity_id_map(eid)
            if ent is not None and eid not in seen_nodes:
                nodes.append(GraphNode(id=ent["id"], label=ent["name"], type=ent["type"]))
                seen_nodes.add(eid)
            for rel in related(eid):
                edges.append(
                    GraphEdge(
                        id=rel["id"],
                        source=rel["fromEntityId"],
                        target=rel["toEntityId"],
                        label=rel["type"],
                    )
                )
                next_frontier.add(rel["fromEntityId"])
                next_frontier.add(rel["toEntityId"])
        frontier = next_frontier - seen_nodes

    # Ensure remaining frontier nodes are present
    for eid in frontier:
        ent = entity_id_map(eid)
        if ent is None or eid in seen_nodes:
            continue
        nodes.append(GraphNode(id=ent["id"], label=ent["name"], type=ent["type"]))
        seen_nodes.add(eid)

    # Dedupe edges by id
    dedup: dict[str, GraphEdge] = {}
    for e in edges:
        dedup[e.id] = e
    return GraphSubgraph(nodes=nodes, edges=list(dedup.values()))


@router.get("/all", response_model=GraphSubgraph)
def graph_all(limit: int = Query(default=2000, ge=1, le=10000)) -> GraphSubgraph:
    nodes: list[GraphNode] = []
    for e in ENTITIES[:limit]:
        nodes.append(GraphNode(id=e["id"], label=e["name"], type=e["type"]))
    edges: list[GraphEdge] = [
        GraphEdge(id=r["id"], source=r["fromEntityId"], target=r["toEntityId"], label=r["type"])
        for r in RELATIONSHIPS
    ]
    return GraphSubgraph(nodes=nodes, edges=edges)
