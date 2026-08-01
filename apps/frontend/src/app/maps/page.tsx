import { HistoricalMaps } from '@/components/HistoricalMaps';

export default function MapsPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
          Historical Atlas
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Historical Maps of Nepal</h1>
        <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">
          Explore the evolution of political geography across the Himalayan arc. Click a period chip to
          focus that era&rsquo;s key locations, or hover over a period card in the sidebar to preview.
          Future versions of this page will include precise polygon boundary layers for each dynasty and
          its expansion phases.
        </p>
      </header>
      <HistoricalMaps />
    </div>
  );
}
