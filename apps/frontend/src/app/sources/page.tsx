import { citations, ENTITY_TYPE_LABELS } from '@chronicles/data';
import type { Entity, EntityType } from '@chronicles/shared-types';
import { CitationList } from '@/components/EntityParts';

const CATEGORIES: { label: string; types: EntityType[]; accent: string }[] = [
  { label: 'Epigraphic / Primary', types: [] as EntityType[], accent: 'text-cyber-green' },
  { label: 'Contemporary Documents', types: [] as EntityType[], accent: 'text-cyber-accent' },
  { label: 'Modern Scholarship', types: [] as EntityType[], accent: 'text-cyber-primary' },
  { label: 'Historical Consensus', types: [] as EntityType[], accent: 'text-cyber-violet' },
  { label: 'Oral / Mythic Tradition', types: [] as EntityType[], accent: 'text-cyber-amber' },
];

export default function SourcesPage() {
  const all = Object.values(citations);
  const byLevel = new Map<string, typeof all>();
  for (const c of all) {
    if (!byLevel.has(c.evidenceLevel)) byLevel.set(c.evidenceLevel, []);
    byLevel.get(c.evidenceLevel)!.push(c);
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
          Editorial Policy
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Sources &amp; Citations</h1>
        <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">
          Every statement on this platform carries explicit citations with two labels:{' '}
          <span className="text-cyber-primary">evidence level</span> (epigraphic, contemporary document,
          modern scholarship, oral tradition, etc.) and{' '}
          <span className="text-cyber-magenta">confidence</span> (LOW → CERTAIN). When scholarly views
          conflict, they are shown side-by-side on each entity page.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <StatCard label="Total Citations" value={all.length} accent="text-cyber-primary" />
        <StatCard label="Evidence Levels" value={byLevel.size} accent="text-cyber-violet" />
        <StatCard
          label="Epigraphic (highest)"
          value={byLevel.get('EPIGRAPHIC')?.length ?? 0}
          accent="text-cyber-green"
        />
        <StatCard
          label="Myth / Oral Tradition"
          value={(byLevel.get('ORAL_TRADITION')?.length ?? 0) + (byLevel.get('MYTHOLOGY')?.length ?? 0)}
          accent="text-cyber-amber"
        />
      </section>

      <section className="panel p-5">
        <h2 className="text-sm font-semibold mb-3 text-cyber-text">Evidence Level Legend</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          <EvidenceLegend
            color="bg-cyber-green"
            label="EPIGRAPHIC"
            description="Directly inscribed on stone, copper, or other durable media at or near the time of events. Highest level."
          />
          <EvidenceLegend
            color="bg-cyber-accent"
            label="CONTEMPORARY DOCUMENT"
            description="Written documents (treaties, letters, chronicles, pilgrim diaries, diplomatic records) produced close to the events they describe."
          />
          <EvidenceLegend
            color="bg-cyber-primary"
            label="MODERN SCHOLARSHIP"
            description="Peer-reviewed books and articles by 20th/21st c. historians (Regmi, Acharya, Levi, Michaels, Adhikari, etc.)."
          />
          <EvidenceLegend
            color="bg-cyber-violet"
            label="HISTORICAL CONSENSUS"
            description="Claims broadly agreed upon across multiple secondary sources but not tied to a single primary document."
          />
          <EvidenceLegend
            color="bg-cyber-magenta"
            label="ARCHAEOLOGICAL"
            description="Conclusions drawn from stratigraphy, radiocarbon dating, artifact analysis, or excavation reports."
          />
          <EvidenceLegend
            color="bg-cyber-amber"
            label="ORAL TRADITION / MYTHOLOGY"
            description="Vamsavali chronicles, epic references, or legend. Presented with clear labels and often disputed."
          />
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight">Library of Sources</h2>
        {[...byLevel.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([level, list]) => (
            <div key={level} className="space-y-3">
              <div className="flex items-center gap-3">
                <h3 className="text-[13px] uppercase tracking-[0.22em] font-semibold text-cyber-muted">
                  {level.replace(/_/g, ' ')}
                </h3>
                <div className="hud-divider flex-1" />
                <span className="text-[11px] text-cyber-muted font-mono">{list.length} citations</span>
              </div>
              <CitationList ids={list.map((c) => c.id)} />
            </div>
          ))}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="data-card">
      <p className="text-[10px] uppercase tracking-[0.2em] text-cyber-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold font-mono ${accent}`}>{value}</p>
    </div>
  );
}

function EvidenceLegend({
  color,
  label,
  description,
}: {
  color: string;
  label: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-cyber-border/60 bg-cyber-surface/40 p-3">
      <div className="flex items-center gap-2 mb-1.5">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        <p className="text-[10.5px] uppercase tracking-[0.16em] font-semibold text-cyber-text">{label}</p>
      </div>
      <p className="text-[12px] leading-relaxed text-cyber-muted">{description}</p>
    </div>
  );
}
