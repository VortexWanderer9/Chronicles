import { Timeline } from '@/components/Timeline';
import { knowledgeGraph, dynasties, kingdoms, people, events, places, documents, parties, archaeology, citations, buildTimeline, entityColor, buildGraphNodesAndEdges, relationships } from '@chronicles/data';
import type { Entity, EntityType } from '@chronicles/shared-types';
import Link from 'next/link';

export default function HomePage() {
  const entityStats: { type: EntityType; label: string; count: number; accent: string }[] = [
    { type: 'PERSON', label: 'People', count: people.length, accent: 'text-cyber-magenta' },
    { type: 'DYNASTY', label: 'Dynasties', count: dynasties.length, accent: 'text-cyber-violet' },
    { type: 'KINGDOM', label: 'Kingdoms', count: kingdoms.length, accent: 'text-cyber-primary' },
    { type: 'EVENT', label: 'Historical Events', count: events.length, accent: 'text-cyber-amber' },
    { type: 'PLACE', label: 'Places & Monuments', count: places.length, accent: 'text-cyber-green' },
    { type: 'DOCUMENT', label: 'Documents & Laws', count: documents.length, accent: 'text-orange-300' },
    { type: 'PARTY', label: 'Political Parties', count: parties.length, accent: 'text-cyber-red' },
    { type: 'ARCHAEOLOGY', label: 'Archaeology', count: archaeology.length, accent: 'text-teal-300' },
  ];
  const rels = knowledgeGraph.relationships.length;
  const total = knowledgeGraph.entities.length;
  const cits = Object.keys(citations).length;
  const timelineItems = buildTimeline();
  const { nodes, edges } = buildGraphNodesAndEdges();

  const recentKeyEvents = events
    .slice()
    .sort((a, b) => (b.eventDate.year ?? 0) - (a.eventDate.year ?? 0))
    .slice(0, 6);

  const notablePeople: Entity[] = [
    ...people.filter((p) =>
      [
        'person-prithvi-narayan-shah',
        'person-jung-bahadur-rana',
        'person-bp-koirala',
        'person-tribhuvan-bir-bikram-shah',
        'person-birendra-bir-bikram-shah',
        'person-ganesh-man-singh',
        'person-mahendra-bir-bikram-shah',
        'person-prachanda',
      ].includes(p.id)
    ),
  ];

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-cyber-border bg-gradient-to-br from-cyber-panel via-cyber-bg to-cyber-panel p-8 md:p-10 shadow-neon-cyan/10">
        <div className="absolute inset-0 bg-grid-fade opacity-30" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-cyber-primary/10 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-cyber-magenta/10 blur-3xl" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyber-primary/30 bg-cyber-primary/10 px-3 py-1 text-[11px] text-cyber-primary uppercase tracking-[0.18em]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyber-primary animate-pulse" />
            Historical Knowledge Engine · Nepal
          </div>
          <h1 className="max-w-3xl text-4xl md:text-5xl font-semibold tracking-tight text-cyber-text leading-[1.1]">
            Nepal&rsquo;s history, interconnected. Every ruler, battle, treaty, dynasty, and monument
            <span className="text-cyber-primary"> linked together</span> by verified sources.
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] text-cyber-muted leading-relaxed">
            Chronicles of Nepal replaces isolated articles with a living knowledge graph: navigate from
            the Changu Narayan inscription (464 CE) to the Sugauli Treaty to Jana Andolan, and see
            every relationship and scholarly disagreement along the way.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/timeline" className="btn btn-primary !px-5 !py-2.5 text-sm">
              <span>Explore Timeline →</span>
            </Link>
            <Link href="/graph" className="btn !px-5 !py-2.5 text-sm">
              <span>Knowledge Graph</span>
            </Link>
            <Link href="/sources" className="btn !px-5 !py-2.5 text-sm">
              <span>{cits} Citations</span>
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Entities" value={total} sub="persons + events + places + …" accent="text-cyber-primary" />
            <Stat label="Relationships" value={rels} sub="dynasty → person → event" accent="text-cyber-magenta" />
            <Stat label="Citation Sources" value={cits} sub="books · inscriptions · archives" accent="text-cyber-amber" />
            <Stat label="Timeline Points" value={timelineItems.length} sub="1500 BCE → Present" accent="text-cyber-green" />
          </div>
        </div>
      </section>

      {/* Entity overview */}
      <section>
        <SectionHeader eyebrow="Core Domains" title="Navigate every dimension of Nepali history" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {entityStats.map((e) => (
            <Link
              key={e.type}
              href={`/${e.label.toLowerCase().replace(/[^a-z]+/g, '')}`}
              className="data-card group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: entityColor(e.type) }} />
                <span className={`text-2xl font-semibold font-mono ${e.accent}`}>{e.count}</span>
              </div>
              <h3 className="text-sm font-semibold text-cyber-text group-hover:text-cyber-primary transition">
                {e.label}
              </h3>
              <p className="mt-1 text-[11px] uppercase tracking-widest text-cyber-muted">{e.type}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section>
        <SectionHeader eyebrow="Chronology" title="3,500 years of interconnected events" linkLabel="Open full timeline" linkHref="/timeline" />
        <div className="panel p-4">
          <Timeline />
        </div>
      </section>

      {/* Featured People + Events */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <SectionHeader eyebrow="Notable Figures" title="Defining people of Nepal" linkLabel="All People" linkHref="/people" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {notablePeople.map((p) => (
              <Link key={p.id} href={`/entity/${p.id}`} className="data-card group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-md border border-cyber-primary/30 bg-cyber-primary/10 flex items-center justify-center font-mono text-[13px] text-cyber-primary shadow-neon-cyan/20">
                    {p.name.split(' ').slice(-1).map((s) => s[0])}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-cyber-text group-hover:text-cyber-primary transition truncate">
                      {p.name}
                    </p>
                    {p.nepaliName && (
                      <p className="text-[11px] text-cyber-muted truncate">{p.nepaliName}</p>
                    )}
                  </div>
                </div>
                <p className="mt-2.5 line-clamp-2 text-[12px] leading-relaxed text-cyber-muted">
                  {p.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <SectionHeader eyebrow="Key Milestones" title="Modern milestones" linkLabel="All Events" linkHref="/events" />
          <ul className="space-y-2.5">
            {recentKeyEvents.map((e) => (
              <li key={e.id}>
                <Link href={`/entity/${e.id}`} className="group flex gap-3 rounded-lg border border-cyber-border/70 p-3.5 transition hover:border-cyber-primary/50 hover:bg-cyber-panel/60">
                  <div className="mt-0.5 shrink-0 rounded-md border border-cyber-amber/30 bg-cyber-amber/10 px-2 py-1 text-[10px] font-mono text-cyber-amber uppercase">
                    {(e.eventDate.year ?? '').toString().slice(0, 4)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-cyber-text group-hover:text-cyber-amber transition">
                      {e.name}
                    </p>
                    <p className="mt-0.5 text-[12px] line-clamp-2 text-cyber-muted leading-snug">
                      {e.summary}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Editorial promise */}
      <section className="rounded-2xl border border-cyber-border bg-gradient-to-br from-cyber-panel to-cyber-surface p-6 md:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Principle
            color="cyber-green"
            title="Everything cited"
            body="Every statement has one or more verifiable sources — inscriptions, contemporary documents, or modern scholarship — with confidence and evidence-level labels."
          />
          <Principle
            color="cyber-amber"
            title="Disagreements shown openly"
            body="When scholars disagree (historicity, dates, motives), multiple positions are displayed side-by-side with consensus marked when it exists."
          />
          <Principle
            color="cyber-magenta"
            title="Myth ≠ history"
            body="Evidence levels distinguish between mythology, oral tradition, archaeology, epigraphy, and consensus — never conflated."
          />
        </div>
      </section>

      {/* Graph mini summary */}
      <section className="rounded-2xl border border-cyber-border bg-cyber-panel/40 p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-cyber-primary font-semibold mb-1">
              Graph Snapshot
            </p>
            <h2 className="text-2xl font-semibold">
              {nodes.length} nodes · {edges.length} edges — the Nepal history graph
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-cyber-muted">
              Every entity in the archive is connected. Dive into the Knowledge Graph browser to explore
              the full relational network visually.
            </p>
          </div>
          <Link href="/graph" className="btn btn-primary">
            Open Graph Browser →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MiniCard label="People → Dynasty" value={relationships.filter((r) => r.type === 'BELONGS_TO' && people.some((p) => p.id === r.fromEntityId) && dynasties.some((d) => d.id === r.toEntityId)).length} />
          <MiniCard label="Ruler → Kingdom" value={relationships.filter((r) => r.type === 'RULED' && people.some((p) => p.id === r.fromEntityId) && kingdoms.some((k) => k.id === r.toEntityId)).length} />
          <MiniCard label="Participant → Event" value={relationships.filter((r) => r.type === 'PARTICIPATED_IN').length} />
          <MiniCard label="Caused / Resulted In" value={relationships.filter((r) => ['CAUSED', 'RESULTED_IN'].includes(r.type)).length} />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: number | string; sub: string; accent: string }) {
  return (
    <div className="rounded-lg border border-cyber-border/50 bg-cyber-surface/40 p-3">
      <p className="text-[10px] uppercase tracking-widest text-cyber-muted">{label}</p>
      <p className={`mt-0.5 text-2xl font-semibold font-mono ${accent}`}>{value}</p>
      <p className="mt-0.5 text-[10.5px] text-cyber-muted leading-tight">{sub}</p>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  linkLabel,
  linkHref,
}: {
  eyebrow: string;
  title: string;
  linkLabel?: string;
  linkHref?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.22em] text-cyber-primary font-semibold mb-1">
          {eyebrow}
        </p>
        <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-cyber-text">{title}</h2>
      </div>
      {linkLabel && linkHref && (
        <Link href={linkHref} className="text-[12px] text-cyber-primary hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

function Principle({ color, title, body }: { color: string; title: string; body: string }) {
  return (
    <div className="space-y-2">
      <span className={`inline-flex h-2 w-2 rounded-full bg-${color} shadow-neon-cyan/30`} />
      <h3 className="text-base font-semibold text-cyber-text">{title}</h3>
      <p className="text-[13px] leading-relaxed text-cyber-muted">{body}</p>
    </div>
  );
}

function MiniCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-cyber-border/60 bg-cyber-bg/40 p-3">
      <p className="text-[10.5px] uppercase tracking-[0.16em] text-cyber-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold font-mono text-cyber-text">{value}</p>
    </div>
  );
}
