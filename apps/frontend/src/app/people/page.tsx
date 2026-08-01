import { EntityGrid } from '@/components/EntityGrid';
import { people } from '@chronicles/data';

export default function PeoplePage() {
  const data = [...people].sort((a, b) => (a.birthDate?.year ?? a.startDate?.year ?? 0) - (b.birthDate?.year ?? b.startDate?.year ?? 0));
  return (
    <EntityGrid
      eyebrow="Biographies"
      title="People of Nepali History"
      description="Rulers, revolutionaries, scholars, statesmen, and architects. Each profile includes family, career, controversies, citations, and their subgraph of relationships to every entity they touched."
      entities={data}
    />
  );
}
