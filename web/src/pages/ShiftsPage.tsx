import { useTranslation } from 'react-i18next';
import { Badge } from '../components/ui/Badge';
import { PLATOONS, rosterFor, rosterRange } from '../modules/shifts/rotation';
import { cn } from '../lib/utils';
import { useNow } from '../lib/useNow';

const kindStyle: Record<string, string> = {
  day: 'bg-yellow/15 text-yellow',
  night: 'bg-blue/15 text-blue',
  off: 'bg-card2 text-muted',
};

export function ShiftsPage() {
  const { t, i18n } = useTranslation();
  const now = useNow();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const range = rosterRange(today, 14);
  const fmt = new Intl.DateTimeFormat(i18n.language === 'ar' ? 'ar' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('shifts.title')}</h1>
        <div className="flex gap-2 text-xs">
          <Badge tone="yellow">{t('shifts.day')} 07–19</Badge>
          <Badge tone="blue">{t('shifts.night')} 19–07</Badge>
          <Badge>{t('shifts.off')}</Badge>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-start">
              <th className="p-3 text-start font-semibold text-muted">{t('ba.team')}</th>
              {range.map(({ date }, i) => (
                <th
                  key={i}
                  className={cn(
                    'whitespace-nowrap p-3 text-center text-xs font-semibold',
                    i === 0 ? 'text-accent' : 'text-muted',
                  )}
                >
                  {i === 0 ? t('shifts.today') : fmt.format(date)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLATOONS.map((p) => (
              <tr key={p} className="border-b border-line last:border-0">
                <th className="p-3 text-start font-bold">{t(`shifts.platoon${p}`)}</th>
                {range.map(({ date }, i) => {
                  const kind = rosterFor(p, date);
                  return (
                    <td key={i} className="p-1.5 text-center">
                      <span
                        className={cn(
                          'inline-block w-full rounded px-2 py-1.5 text-xs font-semibold',
                          kindStyle[kind],
                          i === 0 && 'ring-1 ring-accent',
                        )}
                      >
                        {t(`shifts.${kind}`)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
