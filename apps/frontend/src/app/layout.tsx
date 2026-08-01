import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import Link from 'next/link';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { GlobalSearch } from '@/components/GlobalSearch';

export const metadata: Metadata = {
  title: 'Chronicles of Nepal — Knowledge Graph of Nepali History',
  description:
    'The interconnected digital history platform of Nepal. Explore dynasties, leaders, events, documents, places and their verified relationships across time.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-cyber-bg bg-grid-fade bg-[size:56px_56px]">
        <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[380px] bg-radial-cyber" aria-hidden />
        <div className="relative z-10 flex min-h-screen">
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-cyber-border/60 bg-cyber-bg/60 backdrop-blur lg:flex lg:flex-col">
            <Link href="/" className="flex items-center gap-3 px-5 py-5 border-b border-cyber-border/60">
              <div className="relative h-9 w-9 rounded-md bg-cyber-primary/10 border border-cyber-primary/30 shadow-neon-cyan/40 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyber-primary">
                  <path d="M12 2L3 7l9 5 9-5-9-5z"/>
                  <path d="M3 17l9 5 9-5"/>
                  <path d="M3 12l9 5 9-5"/>
                </svg>
              </div>
              <div>
                <p className="text-[15px] font-semibold tracking-tight text-cyber-text leading-none">Chronicles</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-cyber-muted">of Nepal</p>
              </div>
            </Link>
            <div className="px-3 py-3 border-b border-cyber-border/60">
              <div className="mb-2 text-[10px] uppercase tracking-widest text-cyber-muted px-2">Platform</div>
              <Navigation />
            </div>
            <div className="mt-auto px-4 py-4 text-[11px] leading-relaxed text-cyber-muted border-t border-cyber-border/60">
              <p className="mb-1.5"><span className="text-cyber-primary">86</span> entities · <span className="text-cyber-magenta">120</span> relationships · <span className="text-cyber-amber">44</span> citations</p>
              <p className="opacity-80">Neutral · Verifiable · Citable.</p>
            </div>
          </aside>
          <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-30 border-b border-cyber-border/60 bg-cyber-bg/80 backdrop-blur">
              <div className="flex h-14 items-center gap-3 px-4 md:px-6">
                <Link href="/" className="lg:hidden flex items-center gap-2 mr-2">
                  <span className="h-2 w-2 rounded-full bg-cyber-primary animate-pulse-slow" />
                  <span className="text-sm font-semibold">Chronicles of Nepal</span>
                </Link>
                <div className="flex-1 max-w-2xl">
                  <GlobalSearch />
                </div>
                <div className="hidden md:flex items-center gap-2 ml-auto">
                  <span className="chip border-cyber-accent/30 text-cyber-accent">β Beta · Historical Knowledge Graph</span>
                </div>
              </div>
            </header>
            <main className="mx-auto max-w-[1600px] px-4 py-6 md:px-8 md:py-8">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
