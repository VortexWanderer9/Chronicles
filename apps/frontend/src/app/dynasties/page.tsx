import { EntityGrid } from '@/components/EntityGrid';
import { dynasties } from '@chronicles/data';

export default function DynastiesPage() {
  return (
    <EntityGrid
      eyebrow="Ruling Houses"
      title="Dynasties of Nepal"
      description="From the legendary Kirat rulers through the classical Licchavi golden age, the artistic Malla period, the unifier Shahs, and the century-long Rana oligarchy. Each dynasty includes verified ruler lists and relationships to the kingdoms they governed."
      entities={dynasties}
    />
  );
}
