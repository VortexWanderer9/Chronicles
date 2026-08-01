import type { KnowledgeGraphData, Entity, TimelineItem, GraphNode, GraphEdge } from '@chronicles/shared-types';
import { citations } from './citations';
import { places } from './places';
import { dynasties, kingdoms } from './dynasties_kingdoms';
import { people } from './people';
import { events, documents, parties, archaeology } from './events_docs_parties_archaeology';
import { relationships } from './relationships';

export * from './citations';
export * from './places';
export * from './dynasties_kingdoms';
export * from './people';
export * from './events_docs_parties_archaeology';
export * from './relationships';

export const knowledgeGraph: KnowledgeGraphData = {
  entities: [
    ...(places as Entity[]),
    ...(dynasties as Entity[]),
    ...(kingdoms as Entity[]),
    ...(people as Entity[]),
    ...(events as Entity[]),
    ...(documents as Entity[]),
    ...(parties as Entity[]),
    ...(archaeology as Entity[]),
  ],
  relationships,
  citations,
};

const ENTITY_COLORS: Record<string, string> = {
  PERSON: '#f472b6',
  DYNASTY: '#a78bfa',
  KINGDOM: '#818cf8',
  EVENT: '#facc15',
  PLACE: '#34d399',
  DOCUMENT: '#fb923c',
  PARTY: '#f87171',
  GOVERNMENT: '#e879f9',
  ARCHAEOLOGY: '#2dd4bf',
  INSCRIPTION: '#2dd4bf',
  TREATY: '#fb923c',
  CONSTITUTION: '#fbbf24',
  BOOK: '#fb923c',
  RELIGION: '#c084fc',
  IDEOLOGY: '#4ade80',
};

export function getEntityById(id: string): Entity | undefined {
  return knowledgeGraph.entities.find((e) => e.id === id);
}

export function getEntitiesByType<T extends Entity>(type: T['type']): T[] {
  return knowledgeGraph.entities.filter((e) => e.type === type) as T[];
}

export function getRelationshipsForEntity(entityId: string) {
  return knowledgeGraph.relationships.filter(
    (r) => r.fromEntityId === entityId || r.toEntityId === entityId
  );
}

export function getIncomingRelationships(entityId: string) {
  return knowledgeGraph.relationships.filter((r) => r.toEntityId === entityId);
}

export function getOutgoingRelationships(entityId: string) {
  return knowledgeGraph.relationships.filter((r) => r.fromEntityId === entityId);
}

export function entityColor(type: string): string {
  return ENTITY_COLORS[type] ?? '#94a3b8';
}

export function buildTimeline(): TimelineItem[] {
  const items: TimelineItem[] = [];

  for (const entity of knowledgeGraph.entities) {
    const eventEntity = entity as unknown as {
      eventDate?: TimelineItem['date'];
      foundingDate?: TimelineItem['date'];
    };
    const date: TimelineItem['date'] | undefined =
      eventEntity.eventDate ?? entity.startDate ?? eventEntity.foundingDate;
    if (!date) continue;

    items.push({
      id: `tl-${entity.id}`,
      entityId: entity.id,
      title: entity.name,
      date,
      endDate: entity.endDate,
      type: entity.type,
      color: entityColor(entity.type),
      summary: entity.summary,
    });
  }

  items.sort((a, b) => {
    const ay = (a.date.year ?? 0) * (a.date.bc ? -1 : 1);
    const by = (b.date.year ?? 0) * (b.date.bc ? -1 : 1);
    return ay - by;
  });

  return items;
}

export function buildGraphNodesAndEdges(centerEntityId?: string, depth = 2): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodesMap = new Map<string, GraphNode>();
  const edgesList: GraphEdge[] = [];
  const visited = new Set<string>();

  function addNode(entityId: string) {
    if (nodesMap.has(entityId)) return;
    const entity = getEntityById(entityId);
    if (!entity) return;
    nodesMap.set(entityId, {
      id: entityId,
      label: entity.name,
      type: entity.type,
      sublabel: entity.type,
    });
  }

  function traverse(entityId: string, currentDepth: number) {
    if (currentDepth > depth || visited.has(entityId)) return;
    visited.add(entityId);
    addNode(entityId);

    const rels = getRelationshipsForEntity(entityId);
    for (const rel of rels) {
      addNode(rel.fromEntityId);
      addNode(rel.toEntityId);
      edgesList.push({
        id: rel.id,
        source: rel.fromEntityId,
        target: rel.toEntityId,
        label: rel.type,
      });
      traverse(rel.fromEntityId, currentDepth + 1);
      traverse(rel.toEntityId, currentDepth + 1);
    }
  }

  if (centerEntityId) {
    traverse(centerEntityId, 0);
  } else {
    for (const entity of knowledgeGraph.entities) {
      addNode(entity.id);
    }
    for (const rel of knowledgeGraph.relationships) {
      edgesList.push({
        id: rel.id,
        source: rel.fromEntityId,
        target: rel.toEntityId,
        label: rel.type,
      });
    }
  }

  return {
    nodes: Array.from(nodesMap.values()),
    edges: edgesList,
  };
}

export function searchEntities(query: string): Entity[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();
  return knowledgeGraph.entities.filter((e) => {
    const haystack = [
      e.name,
      ...(e.alternateNames ?? []),
      e.nepaliName ?? '',
      e.summary,
      ...(e.tags ?? []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export const ENTITY_TYPE_LABELS: Record<string, string> = {
  PERSON: 'People',
  DYNASTY: 'Dynasties',
  KINGDOM: 'Kingdoms',
  EVENT: 'Events',
  PLACE: 'Places',
  DOCUMENT: 'Documents',
  PARTY: 'Political Parties',
  GOVERNMENT: 'Governments',
  ARCHAEOLOGY: 'Archaeology',
  INSCRIPTION: 'Inscriptions',
  TREATY: 'Treaties',
  CONSTITUTION: 'Constitutions',
  BOOK: 'Books',
  RELIGION: 'Religions',
  IDEOLOGY: 'Ideologies',
};
