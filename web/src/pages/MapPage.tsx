import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cn } from '../lib/utils';

/** Offline-friendly raster-less style: dark vector-less background + demo overlays. */
const OFFLINE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#0e1726' },
    },
  ],
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
};

interface OverlayLayer {
  id: string;
  color: string;
  /** demo point clusters around a notional city center */
  points: [number, number][];
}

const CENTER: [number, number] = [46.6753, 24.7136]; // Riyadh

function ring(center: [number, number], radiusDeg: number, n: number, phase = 0): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2;
    return [center[0] + Math.cos(a) * radiusDeg, center[1] + Math.sin(a) * radiusDeg];
  });
}

const OVERLAYS: OverlayLayer[] = [
  { id: 'hydrants', color: '#3898ec', points: ring(CENTER, 0.06, 14) },
  { id: 'stations', color: '#f58220', points: ring(CENTER, 0.03, 5, 0.4) },
  { id: 'hazards', color: '#f04444', points: ring(CENTER, 0.1, 6, 0.9) },
  { id: 'apparatus', color: '#2cc974', points: ring(CENTER, 0.045, 4, 1.7) },
  { id: 'sectors', color: '#f2be24', points: ring(CENTER, 0.13, 8, 0.2) },
  { id: 'incidents', color: '#ea580c', points: ring(CENTER, 0.02, 2, 2.6) },
];

export function MapPage() {
  const { t } = useTranslation();
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [visible, setVisible] = useState<Record<string, boolean>>(
    Object.fromEntries(OVERLAYS.map((o) => [o.id, true])),
  );

  useEffect(() => {
    if (!container.current || map.current) return;
    const m = new maplibregl.Map({
      container: container.current,
      style: OFFLINE_STYLE,
      center: CENTER,
      zoom: 11,
      attributionControl: false,
    });
    m.addControl(new maplibregl.NavigationControl(), 'top-left');
    m.addControl(new maplibregl.FullscreenControl(), 'top-left');
    m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    m.on('load', () => {
      for (const layer of OVERLAYS) {
        m.addSource(layer.id, {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: layer.points.map((p) => ({
              type: 'Feature',
              geometry: { type: 'Point', coordinates: p },
              properties: {},
            })),
          },
        });
        m.addLayer({
          id: layer.id,
          type: 'circle',
          source: layer.id,
          paint: {
            'circle-radius': 7,
            'circle-color': layer.color,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#07101d',
          },
        });
      }
    });

    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    for (const layer of OVERLAYS) {
      if (m.getLayer(layer.id)) {
        m.setLayoutProperty(layer.id, 'visibility', visible[layer.id] ? 'visible' : 'none');
      }
    }
  }, [visible]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('map.title')}</h1>
        <p className="text-xs text-muted">{t('map.offlineNote')}</p>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded border border-line">
        <div ref={container} className="map-container" />
        <div className="absolute end-3 top-3 card w-44 space-y-1 p-3">
          <p className="mb-1 text-xs font-bold text-muted">{t('map.layers')}</p>
          {OVERLAYS.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={visible[o.id]}
                onChange={() => setVisible((v) => ({ ...v, [o.id]: !v[o.id] }))}
                className="size-4 accent-[var(--accent)]"
              />
              <span
                className={cn('inline-block size-2.5 rounded-full')}
                style={{ background: o.color }}
              />
              {t(`map.${o.id}`)}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
