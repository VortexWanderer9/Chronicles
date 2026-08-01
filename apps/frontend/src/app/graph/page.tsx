import { KnowledgeGraphView } from '@/components/KnowledgeGraph';

export default function GraphPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
            Knowledge Graph
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Interconnected history of Nepal · 86 entities · 120+ edges
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">
            Each node is a verifiable person, dynasty, kingdom, event, place, document, party, or
            archaeological find. Edges are the relationships between them — always cited, always with an
            evidence level. Click any node to open its full page.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/entity/person-prithvi-narayan-shah" className="btn text-xs">
            Center: Prithvi Narayan Shah
          </a>
          <a href="/entity/dynasty-shah" className="btn text-xs">
            Center: Shah Dynasty
          </a>
          <a href="/entity/dynasty-rana" className="btn text-xs">
            Center: Rana Dynasty
          </a>
        </div>
      </header>
      <KnowledgeGraphView />
    </div>
  );
}
