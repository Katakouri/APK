import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Field, Input } from '../components/ui/Input';

/** Minimal offline ERG excerpt — enough to demo search; full dataset plugs in here. */
const ERG_GUIDES = [
  { id: '120', name: 'Gases - Inert (including Refrigerated Liquids)', ar: 'غازات خاملة' },
  { id: '123', name: 'Gases - Toxic and/or Corrosive', ar: 'غازات سامة و/أو أكّالة' },
  { id: '128', name: 'Flammable Liquids (Water-Immiscible)', ar: 'سوائل قابلة للاشتعال' },
  { id: '132', name: 'Flammable Liquids - Corrosive', ar: 'سوائل قابلة للاشتعال - أكّالة' },
  { id: '137', name: 'Substances - Water-Reactive - Corrosive', ar: 'مواد تتفاعل مع الماء' },
  { id: '153', name: 'Substances - Toxic and/or Corrosive (Combustible)', ar: 'مواد سامة و/أو أكّالة' },
  { id: '171', name: 'Substances (Low to Moderate Hazard)', ar: 'مواد منخفضة إلى متوسطة الخطورة' },
];

function frictionLoss(flowLpm: number, lengthM: number, hoseMm: number): number {
  // FL = C · Q² · L  — Q in hundreds of L/min, L in hundreds of meters,
  // C ≈ 0.0053 for 65mm-class hose scaled by (65/d)^5.
  const q = flowLpm / 100;
  const l = lengthM / 100;
  const c = 0.0053 * Math.pow(65 / hoseMm, 5);
  return c * q * q * l;
}

export function ToolsPage() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [flow, setFlow] = useState(500);
  const [length, setLength] = useState(100);
  const [hose, setHose] = useState(65);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ERG_GUIDES;
    return ERG_GUIDES.filter(
      (g) => g.id.includes(q) || g.name.toLowerCase().includes(q) || g.ar.includes(q),
    );
  }, [query]);

  const fl = frictionLoss(flow, length, hose);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className="card space-y-4 p-5">
        <h2 className="text-base font-bold">{t('tools.erg')}</h2>
        <div className="relative">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('tools.search')}
            className="ps-9"
          />
        </div>
        <ul className="divide-y divide-line">
          {results.map((g) => (
            <li key={g.id} className="flex items-center gap-3 py-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded bg-orange/15 font-mono font-bold text-orange">
                {g.id}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {i18n.language === 'ar' ? g.ar : g.name}
                </p>
                <p className="truncate text-xs text-muted" dir="ltr">
                  Guide {g.id}
                </p>
              </div>
            </li>
          ))}
          {!results.length && <li className="py-6 text-center text-sm text-muted">—</li>}
        </ul>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-base font-bold">{t('tools.frictionLoss')}</h2>
        <div className="grid grid-cols-3 gap-3">
          <Field label="L/min">
            <Input type="number" min={0} value={flow} onChange={(e) => setFlow(Number(e.target.value))} />
          </Field>
          <Field label="m">
            <Input type="number" min={0} value={length} onChange={(e) => setLength(Number(e.target.value))} />
          </Field>
          <Field label="mm">
            <Input type="number" min={25} value={hose} onChange={(e) => setHose(Number(e.target.value))} />
          </Field>
        </div>
        <div className="rounded bg-card2 p-4 text-center">
          <p className="text-xs text-muted">FL</p>
          <p className="kpi-value text-3xl font-bold text-blue">
            {Number.isFinite(fl) ? fl.toFixed(2) : '—'}{' '}
            <span className="text-sm font-normal text-muted">bar</span>
          </p>
        </div>
      </section>
    </div>
  );
}
