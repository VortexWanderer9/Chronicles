import { notFound } from 'next/navigation';
import {
  getEntityById,
  knowledgeGraph,
  citations as allCitations,
  entityColor,
  ENTITY_TYPE_LABELS,
} from '@chronicles/data';
import type { Entity, Person, Party, Document, Event, Archaeology as Archae, Place, Dynasty, Kingdom } from '@chronicles/shared-types';
import Link from 'next/link';
import {
  CitationBadge,
  CitationList,
  RelationshipList,
  DisputesView,
  EntityChip,
} from '@/components/EntityParts';
import { KnowledgeGraphView } from '@/components/KnowledgeGraph';

export function generateStaticParams() {
  return knowledgeGraph.entities.map((e) => ({ id: e.id }));
}

export default function EntityPage({ params }: { params: { id: string } }) {
  const entity = getEntityById(params.id);
  if (!entity) notFound();
  const color = entityColor(entity.type);

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-cyber-border bg-gradient-to-br from-cyber-panel via-cyber-bg to-cyber-surface p-6 md:p-8">
        <div className="absolute inset-0 opacity-20" style={{
          background: `radial-gradient(ellipse at top right, ${color}40, transparent 60%)`,
        }} />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] uppercase tracking-[0.18em] font-semibold"
                  style={{ borderColor: `${color}55`, color }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                  {ENTITY_TYPE_LABELS[entity.type] ?? entity.type}
                </span>
                {entity.tags?.slice(0, 5).map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
                {entity.citations.slice(0, 3).map((c) => (
                  <CitationBadge key={c} id={c} />
                ))}
              </div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight text-cyber-text">
                {entity.name}
              </h1>
              {entity.nepaliName && (
                <p className="mt-1.5 text-lg text-cyber-muted">{entity.nepaliName}</p>
              )}
              {entity.alternateNames && entity.alternateNames.length > 0 && (
                <p className="mt-2 text-xs text-cyber-muted">
                  Also known as: <span className="text-cyber-text/85">{entity.alternateNames.join(' · ')}</span>
                </p>
              )}
            </div>
            <div className="text-right font-mono text-xs space-y-0.5">
              {entity.startDate && (
                <div>
                  <span className="text-cyber-muted">From </span>
                  <span className="text-cyber-primary">{entity.startDate.displayText}</span>
                </div>
              )}
              {entity.endDate && (
                <div>
                  <span className="text-cyber-muted">To </span>
                  <span className="text-cyber-magenta">{entity.endDate.displayText}</span>
                </div>
              )}
            </div>
          </div>
          <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-cyber-text/90">
            {entity.summary}
          </p>
          {entity.description && (
            <p className="mt-3 max-w-3xl text-[13px] leading-relaxed text-cyber-muted">
              {entity.description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={`/graph`} className="btn text-xs">
              Knowledge Graph Browser
            </Link>
            <Link href="/timeline" className="btn text-xs">
              View in Timeline
            </Link>
          </div>
        </div>
      </header>

      {/* Body grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <TypeSpecificSections entity={entity} />
          <DisputesView entity={entity} />

          <section>
            <h2 className="text-xl font-semibold mb-3 tracking-tight">Relationship Graph</h2>
            <p className="text-sm text-cyber-muted mb-4">
              Subgraph centered on this entity — depth 2. Click any node to open its page.
            </p>
            <KnowledgeGraphView centerEntityId={entity.id} depth={2} />
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3 tracking-tight">Relationships</h2>
            <RelationshipList entityId={entity.id} />
          </section>
        </div>

        {/* Right side */}
        <aside className="space-y-5">
          <TypeSpecificSidebar entity={entity} />
          <div className="panel p-5">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-primary font-semibold mb-3">
              Quick Stats
            </h3>
            <div className="space-y-2 text-[12px]">
              <Row label="Type" value={ENTITY_TYPE_LABELS[entity.type] ?? entity.type} />
              <Row label="Connections" value={knowledgeGraph.relationships.filter((r) => r.fromEntityId === entity.id || r.toEntityId === entity.id).length} />
              <Row label="Citations" value={entity.citations.length} />
              <Row label="Disputes" value={entity.disputes?.length ?? 0} />
            </div>
          </div>
          <CitationList ids={entity.citations} />
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between border-b border-cyber-border/50 pb-1.5 last:border-b-0">
      <span className="text-cyber-muted">{label}</span>
      <span className="font-mono text-cyber-text">{value}</span>
    </div>
  );
}

/* =============================================================== */
/* TYPE-SPECIFIC SECTIONS (rendered inline, max ~80 lines total)   */
/* =============================================================== */

function TypeSpecificSections({ entity }: { entity: Entity }) {
  switch (entity.type) {
    case 'PERSON':
      return <PersonSections p={entity as Person} />;
    case 'EVENT':
      return <EventSections e={entity as Event} />;
    case 'DOCUMENT':
    case 'CONSTITUTION':
    case 'TREATY':
      return <DocumentSections d={entity as Document} />;
    case 'PARTY':
      return <PartySections p={entity as Party} />;
    case 'DYNASTY':
      return <DynastySections d={entity as Dynasty} />;
    case 'KINGDOM':
      return <KingdomSections k={entity as Kingdom} />;
    case 'PLACE':
      return <PlaceSections p={entity as Place} />;
    case 'ARCHAEOLOGY':
      return <ArchaeologySections a={entity as Archae} />;
    default:
      return null;
  }
}

function PersonSections({ p }: { p: Person }) {
  return (
    <div className="space-y-6">
      {(p.birthDate || p.deathDate || p.birthPlaceId || p.deathPlaceId) && (
        <Panel title="Biography">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 text-[13px]">
            {p.birthDate && <Row label="Born" value={p.birthDate.displayText} />}
            {p.deathDate && <Row label="Died" value={p.deathDate.displayText} />}
            {p.birthPlaceId && (
              <div className="flex justify-between border-b border-cyber-border/50 pb-1.5">
                <span className="text-cyber-muted">Birthplace</span>
                <span><EntityChip entity={getEntityById(p.birthPlaceId)} /></span>
              </div>
            )}
            {p.deathPlaceId && (
              <div className="flex justify-between border-b border-cyber-border/50 pb-1.5">
                <span className="text-cyber-muted">Deathplace</span>
                <span><EntityChip entity={getEntityById(p.deathPlaceId)} /></span>
              </div>
            )}
          </div>
        </Panel>
      )}
      {p.occupations && <ChipRow title="Occupations" chips={p.occupations} />}
      {p.ideologies && <ChipRow title="Ideology / Affiliation" chips={p.ideologies} />}
      {p.education && <ChipRow title="Education" chips={p.education} />}
      {p.achievements && (
        <Panel title="Major Achievements">
          <Bullets items={p.achievements} />
        </Panel>
      )}
      {p.controversies && (
        <Panel title="Controversies">
          <Bullets items={p.controversies} />
        </Panel>
      )}
      {p.quotes && p.quotes.length > 0 && (
        <Panel title="Quotes">
          <ul className="space-y-4">
            {p.quotes.map((q, i) => (
              <li key={i} className="rounded-md border-l-2 border-cyber-primary/60 bg-cyber-surface/40 pl-4 pr-3 py-3">
                <p className="text-[14.5px] text-cyber-text/95 italic leading-relaxed">“{q.text}”</p>
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  {q.context && <p className="text-[11px] text-cyber-muted">{q.context}</p>}
                  <CitationBadge id={q.citationId} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

function EventSections({ e }: { e: Event }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel title="When">
          <Row label="Start" value={e.eventDate.displayText} />
          {e.endDate && <Row label="End" value={e.endDate.displayText} />}
        </Panel>
        <Panel title="Locations">
          <div className="flex flex-wrap gap-1.5">
            {e.locationIds.map((id) => (
              <EntityChip key={id} entity={getEntityById(id)} />
            ))}
          </div>
        </Panel>
      </div>
      {e.participants && e.participants.length > 0 && (
        <Panel title="Participants & Roles">
          <ul className="space-y-2">
            {e.participants.map((p, i) => (
              <li key={i} className="flex items-center gap-3 text-[13px]">
                <EntityChip entity={getEntityById(p.entityId)} />
                <span className="text-cyber-muted text-xs">→</span>
                <span className="text-cyber-text/85">{p.role}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {e.causes && <Panel title="Causes"><Bullets items={e.causes} /></Panel>}
      {e.consequences && <Panel title="Consequences"><Bullets items={e.consequences} /></Panel>}
      {e.casualties && (
        <Panel title="Casualties & Impact">
          <ul className="space-y-2">
            {e.casualties.map((c, i) => (
              <li key={i} className="rounded-md border border-cyber-red/30 bg-cyber-red/5 px-3 py-2 text-[13px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {c.count !== undefined && (
                    <span className="text-xl font-mono text-cyber-red font-semibold">{c.count.toLocaleString()}</span>
                  )}
                  <CitationBadge id={c.citationId} />
                </div>
                <p className="mt-1 text-[12.5px] text-cyber-text/85">{c.description}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

function DocumentSections({ d }: { d: Document }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel title="Document Meta">
          <Row label="Type" value={d.documentType} />
          {d.language && <Row label="Language" value={d.language} />}
          {d.startDate && <Row label="Issued" value={d.startDate.displayText} />}
        </Panel>
        <div>
          {d.authorIds && d.authorIds.length > 0 && (
            <div className="mb-3">
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-cyber-muted mb-2 font-semibold">Author(s)</p>
              <div className="flex flex-wrap gap-1.5">
                {d.authorIds.map((id) => (
                  <EntityChip key={id} entity={getEntityById(id)} />
                ))}
              </div>
            </div>
          )}
          {d.signatoryIds && d.signatoryIds.length > 0 && (
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-cyber-muted mb-2 font-semibold">Signatories</p>
              <div className="flex flex-wrap gap-1.5">
                {d.signatoryIds.map((id) => (
                  <EntityChip key={id} entity={getEntityById(id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {(d.archiveUrl || d.fullTextUrl) && (
        <Panel title="Digital Location">
          <div className="flex flex-wrap gap-2 text-[12px]">
            {d.fullTextUrl && (
              <a href={d.fullTextUrl} className="btn text-xs" target="_blank" rel="noreferrer">Full Text ↗</a>
            )}
            {d.archiveUrl && (
              <a href={d.archiveUrl} className="btn text-xs" target="_blank" rel="noreferrer">Archive ↗</a>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

function PartySections({ p }: { p: Party }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel title="Dates">
          {p.foundingDate && <Row label="Founded" value={p.foundingDate.displayText} />}
          {p.dissolvedDate && <Row label="Dissolved" value={p.dissolvedDate.displayText} />}
        </Panel>
        <Panel title="Organization">
          {p.headquartersPlaceId && (
            <div className="flex justify-between border-b border-cyber-border/50 pb-1.5">
              <span className="text-cyber-muted">Headquarters</span>
              <span><EntityChip entity={getEntityById(p.headquartersPlaceId)} /></span>
            </div>
          )}
          {p.founderIds && p.founderIds.length > 0 && (
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-cyber-muted mt-2 mb-1">Founders</p>
              <div className="flex flex-wrap gap-1.5">
                {p.founderIds.map((id) => (
                  <EntityChip key={id} entity={getEntityById(id)} />
                ))}
              </div>
            </div>
          )}
        </Panel>
      </div>
      {p.ideology && <ChipRow title="Ideology" chips={p.ideology} />}
      {p.coalitionMemberOf && p.coalitionMemberOf.length > 0 && <ChipRow title="Coalition of" chips={p.coalitionMemberOf} />}
      {p.electionHistory && p.electionHistory.length > 0 && (
        <Panel title="Election History">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-[10.5px] uppercase tracking-wider text-cyber-muted border-b border-cyber-border/50">
                  <th className="text-left py-2 pr-4">Year</th>
                  <th className="text-left py-2 pr-4">Seats</th>
                  <th className="text-left py-2 pr-4">Result</th>
                  <th className="text-left py-2">Source</th>
                </tr>
              </thead>
              <tbody>
                {p.electionHistory.map((e, i) => (
                  <tr key={i} className="border-b border-cyber-border/30 last:border-b-0">
                    <td className="py-2 pr-4 font-mono">{e.year}</td>
                    <td className="py-2 pr-4 font-mono text-cyber-primary">{e.seats ?? '—'}</td>
                    <td className="py-2 pr-4 text-cyber-text/85">{e.result}</td>
                    <td className="py-2"><CitationBadge id={e.citationId} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}

function DynastySections({ d }: { d: Dynasty }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {d.capitalId && (
          <Panel title="Capital">
            <EntityChip entity={getEntityById(d.capitalId)} />
          </Panel>
        )}
        <Panel title="Culture">
          {d.language && <Row label="Language(s)" value={d.language} />}
          {d.religion && <Row label="State / Patron Religion" value={d.religion} />}
        </Panel>
      </div>
      {d.rulerIds.length > 0 && (
        <Panel title={`Rulers · ${d.rulerIds.length} Attested Sovereigns`}>
          <ol className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {d.rulerIds.map((id, i) => {
              const r = getEntityById(id);
              if (!r) return null;
              return (
                <li key={id} className="flex items-center gap-3 rounded-md border border-cyber-border/60 bg-cyber-surface/30 px-2.5 py-1.5 text-[12.5px]">
                  <span className="h-5 w-5 shrink-0 rounded-full border border-cyber-primary/30 bg-cyber-primary/10 text-cyber-primary text-[10px] font-mono flex items-center justify-center">{i + 1}</span>
                  <EntityChip entity={r} />
                  {r.startDate?.displayText && (
                    <span className="ml-auto text-[10.5px] font-mono text-cyber-muted truncate">
                      {r.startDate.displayText}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </Panel>
      )}
      {d.founderId && (
        <Panel title="Founder">
          <EntityChip entity={getEntityById(d.founderId)} />
        </Panel>
      )}
    </div>
  );
}

function KingdomSections({ k }: { k: Kingdom }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {k.capitalId && (
          <Panel title="Capital">
            <EntityChip entity={getEntityById(k.capitalId)} />
          </Panel>
        )}
        {k.dynastyIds && k.dynastyIds.length > 0 && (
          <Panel title="Ruling Dynasties">
            <div className="flex flex-wrap gap-1.5">
              {k.dynastyIds.map((id) => <EntityChip key={id} entity={getEntityById(id)} />)}
            </div>
          </Panel>
        )}
      </div>
      {k.territoryDescription && (
        <Panel title="Territory">
          <p className="text-[13px] text-cyber-text/85 leading-relaxed">{k.territoryDescription}</p>
        </Panel>
      )}
    </div>
  );
}

function PlaceSections({ p }: { p: Place }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Panel title="Type">
          <Row label="Classification" value={p.placeType.replace(/_/g, ' ')} />
        </Panel>
        <Panel title="Coordinates">
          {p.latitude && p.longitude ? (
            <>
              <Row label="Latitude" value={p.latitude.toFixed(4)} />
              <Row label="Longitude" value={p.longitude.toFixed(4)} />
              <a
                className="text-[11.5px] text-cyber-primary hover:underline"
                target="_blank" rel="noreferrer"
                href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=13/${p.latitude}/${p.longitude}`}
              >
                OpenStreetMap ↗
              </a>
            </>
          ) : <p className="text-[12px] text-cyber-muted">Unknown / approximate</p>}
        </Panel>
        <Panel title="Associated Kingdoms">
          {p.kingdomIds && p.kingdomIds.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {p.kingdomIds.map((id) => <EntityChip key={id} entity={getEntityById(id)} />)}
            </div>
          ) : <p className="text-[12px] text-cyber-muted">Not linked to specific kingdoms.</p>}
        </Panel>
      </div>
      {(p.currentName || p.ancientNames) && (
        <Panel title="Name History">
          {p.currentName && <Row label="Current Name" value={p.currentName} />}
          {p.ancientNames && p.ancientNames.length > 0 && (
            <ChipRow chips={p.ancientNames} title="Ancient Names" />
          )}
        </Panel>
      )}
    </div>
  );
}

function ArchaeologySections({ a }: { a: Archae }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Panel title="Artifact Type">
          <Row label="Class" value={a.artifactType.replace(/_/g, ' ')} />
          {a.material && <Row label="Material" value={a.material} />}
          {a.dimensions && <Row label="Dimensions" value={a.dimensions} />}
        </Panel>
        <Panel title="Provenance">
          {a.discoveryDate && <Row label="Discovered / Dated" value={a.discoveryDate.displayText} />}
          {a.locationId && (
            <div className="flex justify-between border-b border-cyber-border/50 pb-1.5">
              <span className="text-cyber-muted">Location</span>
              <span><EntityChip entity={getEntityById(a.locationId)} /></span>
            </div>
          )}
          {a.discovererIds && a.discovererIds.length > 0 && (
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-cyber-muted mt-2 mb-1 font-semibold">Discoverers</p>
              <div className="flex flex-wrap gap-1.5">
                {a.discovererIds.map((id) => <EntityChip key={id} entity={getEntityById(id)} />)}
              </div>
            </div>
          )}
        </Panel>
        {a.carbonDating && (
          <Panel title="Dating Method">
            <Row label="Date" value={a.carbonDating.date} />
            <Row label="Method" value={a.carbonDating.method} />
            <div className="mt-1"><CitationBadge id={a.carbonDating.citationId} /></div>
          </Panel>
        )}
      </div>
    </div>
  );
}

/* =============================================================== */
/* TYPE-SPECIFIC SIDEBAR                                           */
/* =============================================================== */

function TypeSpecificSidebar({ entity }: { entity: Entity }) {
  switch (entity.type) {
    case 'DYNASTY': {
      const d = entity as Dynasty;
      return (
        <div className="panel p-5 space-y-3">
          <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-magenta font-semibold">
            Ruler Count
          </h3>
          <p className="text-3xl font-mono font-semibold text-cyber-magenta">{d.rulerIds.length}</p>
          <div className="hud-divider" />
          <p className="text-[11.5px] text-cyber-muted leading-relaxed">
            Every ruler links to a full entity page with life events, citations, and sub-relationships.
          </p>
          <Link href="/family" className="btn text-xs w-full">View Family Tree →</Link>
        </div>
      );
    }
    case 'EVENT': {
      const e = entity as Event;
      return (
        <div className="panel p-5 space-y-3">
          <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-amber font-semibold">Impact</h3>
          <div className="grid grid-cols-2 gap-2 text-center">
            <StatMini label="Locations" value={e.locationIds.length} />
            <StatMini label="Participants" value={e.participants?.length ?? 0} />
            <StatMini label="Causes" value={e.causes?.length ?? 0} />
            <StatMini label="Consequences" value={e.consequences?.length ?? 0} />
          </div>
        </div>
      );
    }
    case 'PERSON': {
      const p = entity as Person;
      return (
        <div className="panel p-5 space-y-3">
          <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-magenta font-semibold">At a Glance</h3>
          <div className="grid grid-cols-2 gap-2 text-center">
            <StatMini label="Occupations" value={p.occupations?.length ?? 0} />
            <StatMini label="Ideologies" value={p.ideologies?.length ?? 0} />
            <StatMini label="Achievements" value={p.achievements?.length ?? 0} />
            <StatMini label="Quotes" value={p.quotes?.length ?? 0} />
          </div>
        </div>
      );
    }
    case 'PLACE': {
      const p = entity as Place;
      return (
        <div className="panel p-5 space-y-3">
          <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-green font-semibold">On the Map</h3>
          {p.latitude && p.longitude ? (
            <div className="aspect-square rounded-lg border border-cyber-border/60 bg-cyber-bg overflow-hidden relative">
              <div className="absolute inset-0 bg-grid-fade opacity-30" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <div
                    className="h-3 w-3 rounded-full bg-cyber-green shadow-neon-cyan/50 animate-pulse"
                    style={{ boxShadow: '0 0 18px #34d399aa' }}
                  />
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-mono text-cyber-muted whitespace-nowrap">
                    {p.latitude.toFixed(3)}, {p.longitude.toFixed(3)}
                  </div>
                </div>
              </div>
            </div>
          ) : <p className="text-[11.5px] text-cyber-muted">Coordinates not yet documented.</p>}
          <Link href="/maps" className="btn text-xs w-full">Open Historical Maps →</Link>
        </div>
      );
    }
    default:
      return null;
  }
}

/* =============================================================== */
/* SHARED UI HELPERS                                               */
/* =============================================================== */

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-primary font-semibold mb-3">
        {title}
      </h3>
      <div className="rounded-lg border border-cyber-border/70 bg-cyber-surface/30 p-4">
        {children}
      </div>
    </section>
  );
}

function ChipRow({ title, chips }: { title: string; chips: string[] }) {
  if (!chips.length) return null;
  return (
    <section>
      <h3 className="text-[11px] uppercase tracking-[0.22em] text-cyber-primary font-semibold mb-2">
        {title}
      </h3>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span key={c} className="chip !border-cyber-primary/30 !text-cyber-primary/90 !bg-cyber-primary/5">
            {c}
          </span>
        ))}
      </div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[13px] leading-relaxed text-cyber-text/90">
          <span className="mt-2 h-1 w-1 rounded-full bg-cyber-primary shrink-0" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function StatMini({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-cyber-border/50 bg-cyber-bg/50 py-2">
      <p className="text-[9px] uppercase tracking-[0.18em] text-cyber-muted">{label}</p>
      <p className="text-lg font-mono text-cyber-text">{value}</p>
    </div>
  );
}
