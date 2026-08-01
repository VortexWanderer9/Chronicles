import { EntityGrid } from '@/components/EntityGrid';
import { kingdoms } from '@chronicles/data';

export default function KingdomsPage() {
  return (
    <EntityGrid
      eyebrow="Polities"
      title="Kingdoms & Principalities"
      description="Nepal was never a single polity for most of its history. Explore the distinct kingdoms that were unified: the three Malla valley capitals, the unifier state of Gorkha, the Shakya republic of Kapilvastu, and the Karnat-Simroungarh kingdom of the south."
      entities={kingdoms}
    />
  );
}
