'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { buildTimeline, entityColor, getEntityById } from '@chronicles/data';
import type { TimelineItem } from '@chronicles/shared-types';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const PERIODS: { name: string; from: number; to: number; color: string }[] = [
  { name: 'Prehistory / Vedic', from: -2000, to: -500, color: '#64748b' },
  { name: 'Shakya / Kirat', from: -500, to: 300, color: '#f59e0b' },
  { name: 'Licchavi', from: 300, to: 879, color: '#06b6d4' },
  { name: 'Thakuri / Transition', from: 879, to: 1200, color: '#8b5cf6' },
  { name: 'Malla', from: 1200, to: 1769, color: '#ec4899' },
  { name: 'Shah Unification', from: 1769, to: 1846, color: '#22c55e' },
  { name: 'Rana Oligarchy', from: 1846, to: 1951, color: '#ef4444' },
  { name: 'Transitional Democracy', from: 1951, to: 1960, color: '#3b82f6' },
  { name: 'Panchayat', from: 1960, to: 1990, color: '#f97316' },
  { name: 'Constitutional Monarchy', from: 1990, to: 2008, color: '#14b8a6' },
  { name: 'Federal Republic', from: 2008, to: 2030, color: '#22d3ee' },
];

type Zoom = 'millennium' | 'century' | 'decade' | 'year';

const ZOOM_UNIT: Record<Zoom, number> = {
  millennium: 1000,
  century: 100,
  decade: 10,
  year: 1,
};

export function Timeline() {
  const items = useMemo(() => buildTimeline(), []);
  const [zoom, setZoom] = useState<Zoom>('century');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [offset, setOffset] = useState(-600);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewMin, setViewMin] = useState(-600);
  const [viewMax, setViewMax] = useState(2600);
  const [pxW, setPxW] = useState(3600);

  const MIN = -1500;
  const MAX = 2030;
  const TOTAL = MAX - MIN;
  const unitSize = pxW / TOTAL;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const handler = () => {
      const w = el.clientWidth;
      setPxW(w * 2.2);
      const left = el.scrollLeft;
      const visibleYears = w / (pxW / TOTAL);
      setViewMin(MIN + (left / pxW) * TOTAL);
      setViewMax(MIN + ((left + w) / pxW) * TOTAL);
    };
    handler();
    el.addEventListener('scroll', handler);
    window.addEventListener('resize', handler);
    return () => {
      el.removeEventListener('scroll', handler);
      window.removeEventListener('resize', handler);
    };
  }, [pxW, TOTAL, MIN]);

  useEffect(() => {
    if (offset !== 0) {
      viewportRef.current?.scrollTo({ left: (offset - MIN) * unitSize - 200, behavior: 'smooth' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  const selected = selectedId ? items.find((i) => i.id === selectedId) ?? null : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-cyber-border bg-cyber-surface/60 p-1">
          {(['millennium', 'century', 'decade', 'year'] as Zoom[]).map((z) => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={`rounded px-3 py-1.5 text-xs capitalize transition ${
                zoom === z
                  ? 'bg-cyber-primary/15 text-cyber-primary shadow-neon-cyan/20'
                  : 'text-cyber-muted hover:text-cyber-text'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PERIODS.map((p) => (
            <button
              key={p.name}
              onClick={() => setOffset((p.from + p.to) / 2)}
              className="chip hover:bg-cyber-surface transition"
              style={{ borderColor: `${p.color}55` }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="relative rounded-xl border border-cyber-border bg-cyber-panel/50 overflow-hidden">
        <div
          ref={viewportRef}
          className="relative h-[620px] overflow-x-auto overflow-y-hidden"
        >
          <div style={{ width: pxW, height: '100%' }} className="relative">
            {/* Period bands */}
            <div className="absolute inset-x-0 top-0 h-9 border-b border-cyber-border/70">
              {PERIODS.map((p) => (
                <div
                  key={p.name}
                  className="absolute top-0 flex h-full items-center border-r border-cyber-border/40 px-3 text-[10px] uppercase tracking-[0.16em]"
                  style={{
                    left: `${((p.from - MIN) / TOTAL) * 100}%`,
                    width: `${((p.to - p.from) / TOTAL) * 100}%`,
                    background: `linear-gradient(180deg, ${p.color}18, transparent)`,
                    color: p.color,
                  }}
                >
                  {p.name}
                </div>
              ))}
            </div>

            {/* Year ticks */}
            <div className="absolute left-0 right-0 top-9 h-7 border-b border-cyber-border/40">
              {Array.from(
                { length: Math.ceil(TOTAL / ZOOM_UNIT[zoom]) + 1 },
                (_, i) => {
                  const year = MIN + i * ZOOM_UNIT[zoom];
                  if (year > MAX) return null;
                  return (
                    <div
                      key={year}
                      className="absolute top-0 flex h-full flex-col items-center text-[9.5px] text-cyber-muted font-mono"
                      style={{ left: ((year - MIN) / TOTAL) * 100 + '%' }}
                    >
                      <div className="h-2 w-px bg-cyber-border/60" />
                      <span className="mt-1">{year < 0 ? `${-year} BCE` : year}</span>
                    </div>
                  );
                }
              )}
            </div>

            {/* Central timeline axis */}
            <div className="absolute left-0 right-0 top-[230px] h-px bg-gradient-to-r from-transparent via-cyber-primary/60 to-transparent" />

            {/* Items */}
            <AnimatePresence initial={false}>
              {items.map((item, i) => {
                const y = item.type === 'EVENT' || item.type === 'DOCUMENT' ? 160 : 260 + ((i % 6) * 52);
                const year = (item.date.year ?? 0) * (item.date.bc ? -1 : 1);
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute"
                    style={{
                      left: ((year - MIN) / TOTAL) * pxW,
                      top: y,
                    }}
                  >
                    <Link
                      href={`/entity/${item.entityId}`}
                      onMouseEnter={() => setSelectedId(item.id)}
                      onMouseLeave={() => setSelectedId((s) => (s === item.id ? null : s))}
                      className="group flex max-w-[220px] flex-col gap-1 -translate-x-1/2"
                    >
                      <div className="flex flex-col items-center">
                        <div
                          className="h-2.5 w-2.5 rounded-full shadow-neon-cyan/40 transition group-hover:scale-150"
                          style={{ background: item.color }}
                        />
                        <div
                          className="w-px bg-cyber-border/50"
                          style={{ height: Math.abs(y - 230) }}
                        />
                      </div>
                      <div
                        className="rounded-md border border-cyber-border bg-cyber-bg/90 px-2 py-1.5 backdrop-blur transition group-hover:border-cyber-primary/60 group-hover:bg-cyber-panel"
                        style={{ borderColor: `${item.color}55` }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.color }} />
                          <p className="text-[10px] font-mono text-cyber-muted truncate">
                            {year < 0 ? `${-year} BCE` : year}
                          </p>
                        </div>
                        <p className="text-[11.5px] leading-tight font-medium text-cyber-text line-clamp-2 mt-0.5">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Viewport marker */}
            <div className="sticky left-0 top-2 ml-3 inline-flex items-center gap-2 rounded-md border border-cyber-border/70 bg-cyber-bg/95 px-2.5 py-1 text-[10px] font-mono text-cyber-muted backdrop-blur">
              <span>Viewport</span>
              <span className="text-cyber-primary">
                {viewMin < 0 ? `${Math.round(-viewMin)} BCE` : Math.round(viewMin)}
              </span>
              <span>—</span>
              <span className="text-cyber-primary">
                {viewMax < 0 ? `${Math.round(-viewMax)} BCE` : Math.round(viewMax)}
              </span>
              <span>· {zoom} zoom</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected detail */}
      <AnimatePresence>
        {selected && (
          <motion.div
            layoutId={`tl-${selected.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="panel p-4"
          >
            <div className="flex items-start gap-4">
              <span className="mt-1 h-3 w-3 rounded-full" style={{ background: selected.color }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-base font-semibold">{selected.title}</h4>
                  <span className="chip">{selected.type}</span>
                </div>
                <p className="mt-1 text-xs text-cyber-muted font-mono">{selected.date.displayText}{selected.endDate ? ' → ' + selected.endDate.displayText : ''}</p>
                <p className="mt-2 text-sm text-cyber-text/85 leading-relaxed">{selected.summary}</p>
                <div className="mt-3">
                  <Link href={`/entity/${selected.entityId}`} className="btn btn-primary !py-1.5 text-xs">
                    Open Entity Page →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
