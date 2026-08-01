import { Timeline } from '@/components/Timeline';

export default function TimelinePage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] uppercase tracking-[0.24em] text-cyber-primary font-semibold mb-1">
          Chronology
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Nepal Timeline · Zoom from 1500 BCE to Today</h1>
        <p className="mt-2 max-w-3xl text-sm text-cyber-muted leading-relaxed">
          Scroll horizontally; use the zoom controls to change granularity, or click a period chip to jump.
          Every marker links to a cited entity page. Events, rulers, treaties, and inscriptions are
          rendered on the same axis so you can see <em className="text-cyber-primary not-italic">co-occurrence</em> across domains.
        </p>
      </header>
      <Timeline />
    </div>
  );
}
