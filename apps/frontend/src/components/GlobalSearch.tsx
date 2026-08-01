'use client';
import { useEffect, useRef, useState } from 'react';
import { searchEntities, ENTITY_TYPE_LABELS, entityColor } from '@chronicles/data';
import type { Entity, EntityType } from '@chronicles/shared-types';
import Link from 'next/link';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Entity[]>([]);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      setResults([]);
      setActive(0);
      return;
    }
    const res = searchEntities(q).slice(0, 32);
    setResults(res);
    setActive(0);
  }, [query]);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      router.push(`/entity/${results[active].id}`);
      setOpen(false);
    }
  }

  function byType() {
    const map = new Map<EntityType, Entity[]>();
    for (const r of results) {
      if (!map.has(r.type)) map.set(r.type, []);
      map.get(r.type)!.push(r);
    }
    return map;
  }

  const grouped = byType();

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 rounded-lg border border-cyber-border bg-cyber-surface/60 px-3 py-1.5 focus-within:border-cyber-primary/60 focus-within:bg-cyber-surface transition">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cyber-muted shrink-0">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder="Search people, dynasties, events, treaties, inscriptions... (⌘K)"
          className="w-full bg-transparent text-sm outline-none placeholder:text-cyber-muted"
        />
        <div className="hidden md:flex items-center gap-1">
          <kbd className="rounded border border-cyber-border bg-cyber-panel px-1.5 py-0.5 text-[10px] text-cyber-muted font-mono">⌘K</kbd>
        </div>
      </div>

      {open && (query.length >= 2) && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-xl border border-cyber-border bg-cyber-panel/95 shadow-2xl shadow-cyber-primary/10 backdrop-blur-xl overflow-hidden">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-cyber-muted">
              No entities match <span className="text-cyber-text font-mono">{query}</span>.
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              {[...grouped.entries()].map(([type, items]) => (
                <div key={type} className="border-b border-cyber-border/50 last:border-b-0">
                  <div className="flex items-center justify-between px-3 py-1.5 bg-cyber-bg/50">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-cyber-muted font-semibold">
                      {ENTITY_TYPE_LABELS[type] ?? type}
                    </span>
                    <span className="text-[10px] text-cyber-muted">{items.length}</span>
                  </div>
                  <ul>
                    {items.map((item, idx) => {
                      const flatIndex = [...grouped.values()]
                        .flatMap((arr) => arr)
                        .indexOf(item);
                      const isActive = flatIndex === active;
                      return (
                        <li key={item.id}>
                          <Link
                            href={`/entity/${item.id}`}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => setActive(flatIndex)}
                            className={clsx(
                              'flex items-start gap-3 px-3 py-2.5 border-l-2 transition-colors',
                              isActive
                                ? 'bg-cyber-primary/5 border-cyber-primary'
                                : 'border-transparent hover:bg-cyber-surface/60'
                            )}
                          >
                            <span
                              className="mt-0.5 h-2 w-2 rounded-full shrink-0"
                              style={{ background: entityColor(item.type) }}
                              aria-hidden
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-sm font-medium text-cyber-text">{item.name}</p>
                                {item.nepaliName && (
                                  <p className="text-[11px] text-cyber-muted truncate">{item.nepaliName}</p>
                                )}
                              </div>
                              <p className="truncate text-xs text-cyber-muted line-clamp-1">{item.summary}</p>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
