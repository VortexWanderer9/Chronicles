'use client';
import Link from 'next/link';
import type { Entity, Citation, Relationship } from '@chronicles/shared-types';
import {
  getRelationshipsForEntity,
  getEntityById,
  citations as allCitations,
  entityColor,
  ENTITY_TYPE_LABELS,
} from '@chronicles/data';
import clsx from 'clsx';

export function CitationBadge({ id }: { id: string }) {
  const cite = allCitations[id];
  if (!cite) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded border border-cyber-amber/40 bg-cyber-amber/10 px-1.5 py-0.5 text-[10px] font-mono text-cyber-amber hover:bg-cyber-amber/20 transition" title={`${cite.author ?? ''} ${cite.title} (${cite.year ?? ''})`}>
      <span className="opacity-80">[{cite.id.replace('citation-', '').slice(0, 12)}]</span>
    </span>
  );
}

export function CitationList({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <div className="space-y-2 rounded-lg border border-cyber-border bg-cyber-surface/40 p-4">
      <h4 className="text-[10px] uppercase tracking-[0.2em] text-cyber-muted">Sources &amp; Citations</h4>
      <ul className="space-y-2.5">
        {ids.map((id) => {
          const c = allCitations[id];
          if (!c) return null;
          return (
            <li key={id} className="flex gap-3 text-[12.5px] leading-relaxed">
              <span
                className={clsx(
                  'mt-0.5 h-2 w-2 shrink-0 rounded-full',
                  c.evidenceLevel === 'EPIGRAPHIC' && 'bg-cyber-green',
                  c.evidenceLevel === 'CONTEMPORARY_DOCUMENT' && 'bg-cyber-accent',
                  c.evidenceLevel === 'MODERN_SCHOLARSHIP' && 'bg-cyber-primary',
                  c.evidenceLevel === 'HISTORICAL_CONSENSUS' && 'bg-cyber-violet',
                  c.evidenceLevel === 'ORAL_TRADITION' && 'bg-cyber-amber',
                  c.evidenceLevel === 'ARCHAEOLOGICAL' && 'bg-cyber-magenta',
                  c.evidenceLevel === 'MYTHOLOGY' && 'bg-cyber-red',
                  c.evidenceLevel === 'OPINION' && 'bg-cyber-muted',
                )}
                title={`Evidence level: ${c.evidenceLevel}`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-cyber-text">
                  {c.author && <span className="font-semibold">{c.author}. </span>}
                  <span className="italic">{c.title}</span>
                  {c.publisher && <span>, {c.publisher}</span>}
                  {c.year && <span>, {c.year}.</span>}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="chip" style={{ fontSize: 10 }}>
                    {c.evidenceLevel.replace(/_/g, ' ')}
                  </span>
                  <span className="chip" style={{ fontSize: 10 }}>
                    Confidence: {c.confidence}
                  </span>
                  {c.url && (
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-cyber-primary hover:underline"
                    >
                      Link ↗
                    </a>
                  )}
                </div>
                {c.notes && <p className="mt-1 text-[11px] text-cyber-muted">{c.notes}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function EntityChip({ entity, size = 'sm' }: { entity: Entity | undefined; size?: 'sm' | 'lg' }) {
  if (!entity) return null;
  const color = entityColor(entity.type);
  return (
    <Link
      href={`/entity/${entity.id}`}
      className={clsx(
        'inline-flex items-center gap-2 rounded-md border px-2 py-1 transition hover:bg-cyber-surface hover:border-cyber-primary/40',
        size === 'lg' ? 'text-sm' : 'text-xs'
      )}
      style={{ borderColor: `${color}55` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      <span className="font-medium text-cyber-text">{entity.name}</span>
      <span className="text-[9.5px] uppercase tracking-wider text-cyber-muted">
        {ENTITY_TYPE_LABELS[entity.type] ?? entity.type}
      </span>
    </Link>
  );
}

export function RelationshipList({ entityId }: { entityId: string }) {
  const rels = getRelationshipsForEntity(entityId);
  if (!rels.length) {
    return (
      <p className="text-sm text-cyber-muted">
        No relationships yet. As the dataset grows, connections between this entity and the rest of Nepali history will appear here.
      </p>
    );
  }
  const groupedByType = new Map<string, { rel: Relationship; other: Entity; direction: 'out' | 'in' }[]>();
  for (const r of rels) {
    const isOut = r.fromEntityId === entityId;
    const otherId = isOut ? r.toEntityId : r.fromEntityId;
    const other = getEntityById(otherId);
    if (!other) continue;
    const key = r.type;
    if (!groupedByType.has(key)) groupedByType.set(key, []);
    groupedByType.get(key)!.push({ rel: r, other, direction: isOut ? 'out' : 'in' });
  }

  return (
    <div className="space-y-4">
      {[...groupedByType.entries()].map(([type, list]) => (
        <div key={type} className="rounded-lg border border-cyber-border/80 bg-cyber-surface/30 p-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-[11px] uppercase tracking-[0.2em] text-cyber-primary font-semibold">
              {type.replace(/_/g, ' ')}
            </h5>
            <span className="text-[10px] text-cyber-muted">{list.length}</span>
          </div>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {list.map(({ rel, other, direction }) => (
              <li key={rel.id} className="group">
                <div className="flex items-center gap-3 rounded-md border border-transparent px-2 py-1.5 transition group-hover:border-cyber-border group-hover:bg-cyber-panel/70">
                  <span className={clsx(
                    'text-[10px] font-mono text-cyber-muted',
                    direction === 'out' && 'text-cyber-accent',
                    direction === 'in' && 'text-cyber-magenta'
                  )}>
                    {direction === 'out' ? '→' : '←'}
                  </span>
                  <EntityChip entity={other} />
                  {rel.startDate?.displayText && (
                    <span className="ml-auto text-[10px] text-cyber-muted font-mono">
                      {rel.startDate.displayText}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DisputesView({ entity }: { entity: Entity }) {
  if (!entity.disputes?.length) return null;
  return (
    <div className="space-y-4 rounded-lg border border-cyber-amber/30 bg-cyber-amber/[0.04] p-5">
      <div className="flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyber-amber">
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <h4 className="text-[12px] uppercase tracking-[0.22em] text-cyber-amber font-semibold">
          Scholarly Disagreement · Alternative Interpretations
        </h4>
      </div>
      {entity.disputes.map((d) => (
        <div key={d.id} className="space-y-3">
          <p className="text-sm text-cyber-text font-semibold">{d.topic}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {d.views.map((v) => (
              <div
                key={v.id}
                className={clsx(
                  'rounded-md border p-3 text-sm',
                  d.consensusViewId === v.id
                    ? 'border-cyber-green/40 bg-cyber-green/[0.06]'
                    : 'border-cyber-border bg-cyber-panel/40'
                )}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[11px] font-semibold text-cyber-primary">{v.scholar}</p>
                  {d.consensusViewId === v.id && (
                    <span className="text-[9.5px] uppercase tracking-widest text-cyber-green font-semibold">
                      Consensus
                    </span>
                  )}
                </div>
                <p className="text-cyber-text/95 text-[13px] leading-relaxed">{v.position}</p>
                <p className="mt-2 text-[11px] text-cyber-muted">Evidence: {v.evidence}</p>
                <div className="mt-2">
                  <CitationBadge id={v.citationId} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
