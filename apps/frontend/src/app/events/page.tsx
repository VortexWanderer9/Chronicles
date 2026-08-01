import { EntityGrid } from '@/components/EntityGrid';
import { events } from '@chronicles/data';

export default function EventsPage() {
  return (
    <EntityGrid
      eyebrow="Chronicle"
      title="Historical Events"
      description="Wars, revolutions, treaties, elections, massacres, coups, natural disasters, and promulgations. Each event includes date, participants, causes, consequences, casualties (where documented), and cited sources."
      entities={events}
    />
  );
}
