'use client';
import { useEffect, useRef } from 'react';
import { places, dynasties, kingdoms, entityColor, getEntityById } from '@chronicles/data';
import type { Place } from '@chronicles/shared-types';
import maplibregl, { type Map as MapType } from 'maplibre-gl';

const ERA_LAYERS: {
  id: string;
  label: string;
  fromYear: number;
  toYear: number;
  highlights: string[];
  description: string;
}[] = [
  {
    id: 'shakya-kirat',
    label: 'Shakya & Kirat (c. 700 BCE – 300 CE)',
    fromYear: -700,
    toYear: 300,
    highlights: ['place-lumbini'],
    description:
      'Birth of Buddhism in the Shakya republic (Lumbini). Kirat dynasty dominates the Kathmandu Valley.',
  },
  {
    id: 'licchavi',
    label: 'Licchavi (300 – 879 CE)',
    fromYear: 300,
    toYear: 879,
    highlights: ['place-changu-narayan', 'place-pashupatinath', 'place-swayambhunath', 'place-kathmandu-valley'],
    description:
      'Licchavi state from Vaishali asserts control. Sanskrit inscriptions, Guthi system, and syncretic Hindu-Buddhist patronage.',
  },
  {
    id: 'malla-three',
    label: 'Three Malla Kingdoms (1482 – 1769)',
    fromYear: 1482,
    toYear: 1769,
    highlights: ['place-kathmandu', 'place-lalitpur', 'place-bhaktapur', 'place-kirtipur'],
    description:
      'Division of the valley into Kantipur, Patan, and Bhaktapur. Intense artistic rivalry produces the Durbar Squares.',
  },
  {
    id: 'unification',
    label: 'Gorkha Unification (1743 – 1816)',
    fromYear: 1743,
    toYear: 1816,
    highlights: ['place-gorkha', 'place-kirtipur', 'place-kathmandu', 'place-birgunj'],
    description:
      'Prithvi Narayan Shah unifies 50+ principalities. Peak expansion c. 1809; Sugauli Treaty (1816) fixes borders.',
  },
  {
    id: 'rana-closed',
    label: 'Rana Era (1846 – 1951)',
    fromYear: 1846,
    toYear: 1951,
    highlights: ['place-sinhadurbar', 'place-narayanhiti'],
    description: 'Hereditary PM oligarchy keeps Nepal closed for 105 years. Singha Durbar becomes the seat of Rana power.',
  },
  {
    id: 'modern',
    label: 'Federal Republic (1990 – present)',
    fromYear: 1990,
    toYear: 2030,
    highlights: ['place-narayanhiti', 'place-sinhadurbar', 'place-kathmandu', 'place-gorkha'],
    description: 'Jana Andolan I & II, Civil War, Republic, and the 2015 Federal Constitution.',
  },
];

export function HistoricalMaps() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapType | null>(null);
  const markersRef = useRef<Record<string, maplibregl.Marker>>({});

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    const map = new maplibregl.Map({
      container: mapRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'bg',
            type: 'background',
            paint: { 'background-color': '#050b19' },
          },
          {
            id: 'ocean',
            type: 'fill',
            source: {
              type: 'geojson',
              data: {
                type: 'FeatureCollection',
                features: [
                  {
                    type: 'Feature',
                    geometry: {
                      type: 'Polygon',
                      coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]]],
                    },
                  },
                ],
              },
            } as never,
            paint: { 'fill-color': '#081127', 'fill-opacity': 0.5 },
          },
        ],
      },
      center: [85.3, 28.0],
      zoom: 6.8,
    });
    mapInstance.current = map;
    map.on('load', placeMarkers);
    return () => {
      map.remove();
      mapInstance.current = null;
      markersRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function placeMarkers() {
    const map = mapInstance.current;
    if (!map) return;
    for (const p of places) {
      if (!p.latitude || !p.longitude) continue;
      const el = document.createElement('div');
      el.className = 'marker';
      const color = entityColor(p.placeType === 'REGION' ? 'KINGDOM' : 'PLACE');
      el.style.cssText = `
        width:14px;height:14px;border-radius:50%;
        background:${color};
        border:2px solid rgba(3,7,18,0.9);
        box-shadow: 0 0 10px ${color}aa;
        cursor:pointer;`;
      el.onclick = () => {
        window.location.href = `/entity/${p.id}`;
      };
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([p.longitude, p.latitude])
        .setPopup(
          new maplibregl.Popup({ closeButton: false, className: '!bg-cyber-panel' }).setHTML(
            `<div style="font-family:system-ui;padding:6px 8px;color:#e2e8f0;font-size:12px">
              <strong style="color:#22d3ee">${p.name}</strong>
              <div style="color:#64748b;font-size:10.5px;margin-top:2px">${p.placeType}</div>
            </div>`
          )
        )
        .addTo(map);
      markersRef.current[p.id] = marker;
    }
  }

  function focusEra(id: string) {
    const map = mapInstance.current;
    if (!map) return;
    const era = ERA_LAYERS.find((e) => e.id === id);
    if (!era) return;
    const focusPlaces = places.filter((p) => era.highlights.includes(p.id));
    const coords = focusPlaces
      .filter((p) => p.latitude && p.longitude)
      .map((p) => [p.longitude!, p.latitude!]) as [number, number][];
    Object.entries(markersRef.current).forEach(([pid, marker]) => {
      const highlight = era.highlights.includes(pid);
      const el = marker.getElement();
      el.style.opacity = highlight ? '1' : '0.22';
      el.style.transform = highlight
        ? (el.style.transform || '') + ' scale(1.35)'
        : (el.style.transform || '') + ' scale(1)';
    });
    if (coords.length >= 2) {
      const bounds = coords.reduce(
        (acc, c) => ({
          minX: Math.min(acc.minX, c[0]),
          maxX: Math.max(acc.maxX, c[0]),
          minY: Math.min(acc.minY, c[1]),
          maxY: Math.max(acc.maxY, c[1]),
        }),
        { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
      );
      map.fitBounds(
        [
          [bounds.minX - 0.6, bounds.minY - 0.5],
          [bounds.maxX + 0.6, bounds.maxY + 0.5],
        ],
        { duration: 900, padding: 40 }
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {ERA_LAYERS.map((e) => (
          <button key={e.id} onClick={() => focusEra(e.id)} className="btn !py-1.5 text-xs">
            {e.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div ref={mapRef} className="h-[620px] rounded-xl border border-cyber-border overflow-hidden" />
        <aside className="space-y-3">
          {ERA_LAYERS.map((e) => (
            <div
              key={e.id}
              onMouseEnter={() => focusEra(e.id)}
              className="panel p-4 transition hover:border-cyber-primary/40 cursor-pointer"
            >
              <p className="text-[10px] uppercase tracking-[0.2em] text-cyber-primary font-semibold mb-1">
                {e.fromYear < 0 ? `${-e.fromYear} BCE` : e.fromYear} —{' '}
                {e.toYear > 2024 ? 'Present' : e.toYear}
              </p>
              <h5 className="text-sm font-semibold text-cyber-text mb-1.5">{e.label}</h5>
              <p className="text-[12px] leading-relaxed text-cyber-muted">{e.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {e.highlights.map((pid) => {
                  const place = getEntityById(pid) as Place | undefined;
                  if (!place) return null;
                  return (
                    <a key={pid} href={`/entity/${pid}`} className="chip hover:bg-cyber-surface">
                      <span className="h-1 w-1 rounded-full bg-cyber-primary" />
                      {place.name}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="panel p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-cyber-muted font-semibold mb-2">
              Legend
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <LegendItem label="City / Capital" color={entityColor('PLACE')} />
              <LegendItem label="Archaeology" color={entityColor('ARCHAEOLOGY')} />
              <LegendItem label="Monument/Temple" color="#2dd4bf" />
              <LegendItem label="Kingdom/Region" color={entityColor('KINGDOM')} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function LegendItem({ label, color }: { label: string; color: string }) {
  return (
    <div className="flex items-center gap-2 text-cyber-muted">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
      {label}
    </div>
  );
}

export { ERA_LAYERS };
