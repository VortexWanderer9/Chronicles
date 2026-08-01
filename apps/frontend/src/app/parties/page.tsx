import { EntityGrid } from '@/components/EntityGrid';
import { parties } from '@chronicles/data';

export default function PartiesPage() {
  return (
    <EntityGrid
      eyebrow="Political System"
      title="Political Parties"
      description="From the 1936 Praja Parishad (first anti-Rana party) through the Nepali Congress, CPN-UML, and Maoist Centre. Includes ideology, founders, election history, and coalition memberships — each cited."
      entities={parties}
    />
  );
}
