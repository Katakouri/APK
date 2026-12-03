import { useTranslation } from 'react-i18next';
import { Flame, Users, Wind, Truck, Gauge } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/dashboard/KpiCard';
import { useBaStore } from '../store/useBaStore';
import { boardAlarm } from '../modules/ba/board';
import { currentShift, nextShift, rosterForDate } from '../modules/shifts/rotation';
import { formatTime } from '../lib/utils';
import { useNow } from '../lib/useNow';

const WEEKLY_COUNTS = [3, 5, 2, 7, 4, 6, 3];

const CHART_COLORS = ['#3898ec', '#f58220', '#2cc974', '#f2be24'];

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const entries = useBaStore((s) => s.entries);
  const now = useNow();

  const shift = currentShift(now);
  const next = nextShift(now);
  const roster = rosterForDate(now);
  const alarm = boardAlarm(entries, now.getTime());

  // Localized weekday labels for the chart: this week, Sat → Fri.
  const dayFmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en', { weekday: 'short' });
  const saturday = new Date(now);
  saturday.setDate(now.getDate() - ((now.getDay() + 1) % 7));
  const weekly = WEEKLY_COUNTS.map((count, i) => {
    const d = new Date(saturday);
    d.setDate(saturday.getDate() + i);
    return { day: dayFmt.format(d), count };
  });

  const shiftPie = [
    { name: t('shifts.day'), value: roster.day.length },
    { name: t('shifts.night'), value: roster.night.length },
    { name: t('shifts.off'), value: roster.off.length },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Gauge} label={t('dashboard.readiness')} value="94%" tone="green" />
        <KpiCard
          icon={Flame}
          label={t('dashboard.activeIncidents')}
          value={0}
          hint={t('incidents.noActive')}
        />
        <KpiCard
          icon={Users}
          label={t('dashboard.crewsOnDuty')}
          value={roster.day.length + roster.night.length}
          hint={shift ? `${t(`shifts.platoon${shift.platoon}`)} · ${t(`shifts.${shift.kind}`)}` : undefined}
        />
        <KpiCard
          icon={Wind}
          label={t('dashboard.scbaAlerts')}
          value={alarm === 'none' ? 0 : entries.length}
          tone={alarm === 'none' ? 'green' : 'red'}
          hint={alarm === 'none' ? t('dashboard.noAlerts') : t('ba.mayday')}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="mb-4 text-base font-bold">{t('dashboard.weeklyIncidents')}</h2>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted)" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--r)',
                    color: 'var(--ink)',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {weekly.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-base font-bold">{t('dashboard.shiftReadiness')}</h2>
          <div className="h-48" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={shiftPie}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="85%"
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {shiftPie.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--r)',
                    color: 'var(--ink)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">{t('dashboard.onShiftNow')}</span>
              <span className="font-semibold">
                {shift ? `${t(`shifts.platoon${shift.platoon}`)} · ${t(`shifts.${shift.kind}`)}` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">{t('dashboard.nextShift')}</span>
              <span className="font-semibold">
                {t(`shifts.platoon${next.platoon}`)} · {formatTime(next.start.getTime(), lang)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">
                <Truck size={14} className="me-1 inline" />
                {t('dashboard.apparatusReady')}
              </span>
              <span className="font-semibold text-green">6/6</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
