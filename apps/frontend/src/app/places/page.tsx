import { EntityGrid } from '@/components/EntityGrid';
import { places } from '@chronicles/data';

export default function PlacesPage() {
  return (
    <EntityGrid
      eyebrow="Geography"
      title="Places, Cities & Monuments"
      description="Cities, valley kingdoms, temples, archaeological sites, and palace complexes. Each place is a geographic anchor with coordinates (for maps) and relationships to the events, dynasties, and artifacts that belong to it."
      entities={places}
    />
  );
}
