import type { Entity, EntityType } from '@chronicles/shared-types';
import { entityColor, ENTITY_TYPE_LABELS } from '@chronicles/data';
import { CitationBadge } from '@/components/EntityParts';
import Link from 'next/link';

export function EntityGrid({
  entities,
  title,
  description,
  eyebrow,
}: {
  entities: Entity[];
  title: string;
  description?: string;
  eyebrow?: string;
}) {
  const type = entities[0]?.type as EntityType | undefined;
  return (
    <div className="space-y-6">
      <header>
        {eyebrow && (
          <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight">
          {title}
          <span className="ml-3 text-cyber-muted text-xl font-mono">{entities.length}</span>
        </h1>
        {description && (
          <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">{description}</p>
        )}
      </header>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {entities.map((e) => (
          <EntityCard key={e.id} entity={e} />
        ))}
      </div>
      {entities.length === 0 && (
        <div className="panel p-8 text-sm text-cyber-muted text-center">
          No entities yet in this category. The knowledge base is expanding.
        </div>
      )}
    </div>
  );
}

export function EntityCard({ entity }: { entity: Entity }) {
  const color = entityColor(entity.type);
  const asPerson = entity.type === 'PERSON' ? entity : undefined;
  const dateLabel =
    (asPerson && asPerson.birthDate?.displayText)
      ? `${asPerson.birthDate.displayText}${asPerson.deathDate?.displayText ? ' – ' + asPerson.deathDate.displayText : ''}`
      : entity.startDate?.displayText && entity.endDate?.displayText
      ? `${entity.startDate.displayText} → ${entity.endDate.displayText}`
      : entity.startDate?.displayText ?? '';

  return (
    <Link
      href={`/entity/${entity.id}`}
      className="group relative rounded-xl border border-cyber-border bg-cyber-panel/70 p-4 transition-all hover:border-cyber-primary/60 hover:bg-cyber-panel hover:shadow-neon-cyan/20 overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute left-0 top-0 h-full w-0.5"
        style={{ background: color, boxShadow: `0 0 12px ${color}55` }}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
            <span className="text-[9.5px] uppercase tracking-[0.2em] text-cyber-muted">
              {ENTITY_TYPE_LABELS[entity.type] ?? entity.type}
            </span>
          </div>
          <h3 className="text-[15px] font-semibold text-cyber-text group-hover:text-cyber-primary transition leading-snug">
            {entity.name}
          </h3>
          {entity.nepaliName && (
            <p className="text-[12px] text-cyber-muted mt-0.5">{entity.nepaliName}</p>
          )}
          {dateLabel && (
            <p className="mt-1.5 text-[11px] text-cyber-muted font-mono">{dateLabel}</p>
          )}
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-relaxed text-cyber-muted/95 line-clamp-3">
        {entity.summary}
      </p>
      {entity.tags && entity.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {entity.tags.slice(0, 3).map((t) => (
            <span key={t} className="chip !text-[9.5px]">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {entity.citations.slice(0, 3).map((c) => (
            <CitationBadge key={c} id={c} />
          ))}
        </div>
        <span className="text-[10.5px] text-cyber-muted group-hover:text-cyber-primary transition">
          Open →
        </span>
      </div>
    </Link>
  );
}
