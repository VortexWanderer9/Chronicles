import { EntityGrid } from '@/components/EntityGrid';
import { archaeology } from '@chronicles/data';

export default function ArchaeologyPage() {
  return (
    <EntityGrid
      eyebrow="Material Evidence"
      title="Archaeology & Artifacts"
      description="Inscriptions (Changu Narayan, Ashoka Pillar), temples (Nyatapola, Krishna Mandir, Boudha), and the first architectural layers of the valley's oldest monuments. All with material, dates, and citations."
      entities={archaeology}
    />
  );
}
