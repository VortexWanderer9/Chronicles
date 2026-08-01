import { EntityGrid } from '@/components/EntityGrid';
import { documents } from '@chronicles/data';

export default function DocumentsPage() {
  return (
    <EntityGrid
      eyebrow="Archive"
      title="Constitutions, Treaties & Primary Documents"
      description="Muluki Ain, Sugauli, CPA, each of Nepal's seven constitutions, and Prithvi Narayan Shah's Dibya Upadesh. Every charter with signatories, exact dates, and links to the events they caused or concluded."
      entities={documents}
    />
  );
}
