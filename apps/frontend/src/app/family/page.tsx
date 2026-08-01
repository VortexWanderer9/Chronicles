import { FamilyTree } from '@/components/FamilyTree';

export default function FamilyPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
          Genealogy
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Family Trees & Dynastic Successions</h1>
        <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">
          Lineages of Nepal&rsquo;s ruling houses, from the Licchavi golden age through the Shah unifiers
          and the Rana premiers. Each ruler links to a full biography, with parent–child and spouse edges
          drawn from cited relationships in the knowledge graph.
        </p>
      </header>
      <FamilyTree />
    </div>
  );
}
