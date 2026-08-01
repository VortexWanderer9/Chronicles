'use client';
import { useMemo } from 'react';
import { dynasties, relationships, getEntityById, entityColor } from '@chronicles/data';
import type { Person, Dynasty } from '@chronicles/shared-types';
import Link from 'next/link';

const DYNASTY_ROOT: Record<string, string[]> = {
  'dynasty-shah': [
    'person-dravya-shah',
    'person-nara-bhupal-shah',
    'person-prithvi-narayan-shah',
    'person-bahadur-shah',
    'person-rajendra-bikram-shah',
    'person-surendra-bikram-shah',
    'person-prithvi-bir-bikram-shah',
    'person-tribhuvan-bir-bikram-shah',
    'person-mahendra-bir-bikram-shah',
    'person-birendra-bir-bikram-shah',
    'person-gyanendra-bir-bikram-shah',
  ],
  'dynasty-rana': [
    'person-jung-bahadur-rana',
    'person-ranodip-singh-rana',
    'person-bir-shamsher-jbr',
    'person-chandra-shamsher-jbr',
    'person-juddha-shamsher-jbr',
    'person-padma-shamsher-jbr',
    'person-mohan-shamsher-jbr',
  ],
  'dynasty-licchavi': [
    'person-manadeva-i',
    'person-amsuvarma',
    'person-bhrikuti-devi',
    'person-narendradeva',
    'person-sivadeva-ii',
    'person-gunakamadeva',
  ],
  'dynasty-malla': [
    'person-jayasthiti-malla',
    'person-siddhi-narsingh-malla',
    'person-pratap-malla',
    'person-bhupatindra-malla',
    'person-ranjit-malla',
  ],
};

export function FamilyTree() {
  const selected = useMemo(() => {
    return dynasties
      .map((d) => ({
        dynasty: d,
        list: (DYNASTY_ROOT[d.id] ?? [])
          .map((id) => getEntityById(id))
          .filter(Boolean) as Person[],
      }))
      .filter((g) => g.list.length > 0);
  }, []);

  return (
    <div className="space-y-8">
      {selected.map(({ dynasty, list }) => (
        <DynastyTree key={dynasty.id} dynasty={dynasty} dynastyPeople={list} />
      ))}
    </div>
  );
}

function DynastyTree({
  dynasty,
  dynastyPeople,
}: {
  dynasty: Dynasty;
  dynastyPeople: Person[];
}) {
  const color = entityColor('DYNASTY');

  const { generations, parentChildEdges, spouseEdges } = useMemo(() => {
    const gens = new Map<number, Person[]>();
    dynastyPeople.forEach((p) => {
      const idx = dynasty.rulerIds.indexOf(p.id);
      const g = Math.max(0, idx === -1 ? 0 : idx);
      if (!gens.has(g)) gens.set(g, []);
      gens.get(g)!.push(p);
    });

    const parentEdges: { from: string; to: string }[] = [];
    const spEdge: { a: string; b: string }[] = [];
    for (const r of relationships) {
      if (
        r.type === 'FATHER_OF' &&
        dynastyPeople.some((p) => p.id === r.fromEntityId) &&
        dynastyPeople.some((p) => p.id === r.toEntityId)
      ) {
        parentEdges.push({ from: r.fromEntityId, to: r.toEntityId });
      }
      if (
        r.type === 'CHILD_OF' &&
        dynastyPeople.some((p) => p.id === r.toEntityId) &&
        dynastyPeople.some((p) => p.id === r.fromEntityId)
      ) {
        parentEdges.push({ from: r.toEntityId, to: r.fromEntityId });
      }
      if (
        r.type === 'SPOUSE_OF' &&
        dynastyPeople.some((p) => p.id === r.fromEntityId) &&
        dynastyPeople.some((p) => p.id === r.toEntityId)
      ) {
        spEdge.push({ a: r.fromEntityId, b: r.toEntityId });
      }
    }

    const sortedGens = [...gens.entries()]
      .sort(([a], [b]) => a - b)
      .map(([g, arr]) => ({ generation: g, people: arr }));

    return {
      generations: sortedGens,
      spouseEdges: spEdge,
      parentChildEdges: parentEdges,
    };
  }, [dynasty, dynastyPeople]);

  return (
    <section className="panel p-6">
      <header className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
            <p className="text-[10px] uppercase tracking-[0.2em] text-cyber-muted font-semibold">
              Royal Dynasty
            </p>
          </div>
          <h3 className="text-lg font-semibold text-cyber-text">{dynasty.name}</h3>
          <p className="mt-1 text-xs text-cyber-muted">{dynasty.summary}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-cyber-muted font-mono">
            {dynasty.startDate?.displayText ?? '—'}
          </p>
          <p className="text-[11px] text-cyber-muted font-mono mt-0.5">
            {dynasty.endDate?.displayText ?? ''}
          </p>
        </div>
      </header>

      <div className="overflow-x-auto pb-4">
        <div className="flex flex-col min-w-full space-y-6">
          {generations.map((gen) => (
            <div key={gen.generation} className="flex gap-3 items-start">
              <div className="pt-6 pr-3 text-[10px] uppercase tracking-[0.2em] text-cyber-muted w-24 shrink-0">
                Gen {gen.generation + 1}
              </div>
              <div className="flex gap-3 flex-wrap">
                {gen.people.map((p) => (
                  <Link
                    key={p.id}
                    href={`/entity/${p.id}`}
                    className="group relative w-44 shrink-0 rounded-lg border bg-cyber-surface/60 p-3 transition hover:bg-cyber-panel"
                    style={{ borderColor: `${color}55` }}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyber-primary" />
                      <span className="text-[9px] uppercase tracking-widest text-cyber-muted font-mono">
                        {p.startDate?.year ?? ''}
                      </span>
                    </div>
                    <p className="text-sm font-semibold leading-tight text-cyber-text group-hover:text-cyber-primary transition">
                      {p.name}
                    </p>
                    {p.nepaliName && (
                      <p className="text-[10px] text-cyber-muted truncate">{p.nepaliName}</p>
                    )}
                    {p.occupations?.[0] && (
                      <p className="mt-1 text-[10px] text-cyber-primary">{p.occupations[0]}</p>
                    )}
                  </Link>
                ))}
                {gen.people.length === 0 && (
                  <div className="w-44 h-24 rounded-lg border border-dashed border-cyber-border/50" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3 text-[11.5px] text-cyber-muted">
        {dynasty.citations?.length ? (
          <div className="panel p-3">
            <p className="text-[9.5px] uppercase tracking-[0.2em] text-cyber-muted mb-1.5">Citations</p>
            <p>{dynasty.citations.length} references</p>
          </div>
        ) : null}
        <div className="panel p-3">
          <p className="text-[9.5px] uppercase tracking-[0.2em] text-cyber-muted mb-1.5">
            Lineal Relationships
          </p>
          <p>{parentChildEdges.length} parent–child edges mapped</p>
        </div>
        <div className="panel p-3">
          <p className="text-[9.5px] uppercase tracking-[0.2em] text-cyber-muted mb-1.5">Spouse Edges</p>
          <p>{spouseEdges.length} · {dynasty.rulerIds.length} rulers in dynasty</p>
        </div>
      </div>
    </section>
  );
}
