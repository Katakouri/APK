import { useTranslation } from 'react-i18next';
import { PanelLeft, AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useBaStore } from '../../store/useBaStore';
import { boardAlarm } from '../../modules/ba/board';
import { currentShift } from '../../modules/shifts/rotation';
import { Badge } from '../ui/Badge';
import { useNow } from '../../lib/useNow';

export function TopBar() {
  const { t, i18n } = useTranslation();
  const { toggleSidebar } = useAppStore();
  const entries = useBaStore((s) => s.entries);
  const now = useNow(1000);

  const shift = currentShift(now);
  const alarm = boardAlarm(entries, now.getTime());

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-card px-4">
      <button
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        className="rounded p-2 text-muted hover:bg-card2 hover:text-ink"
      >
        <PanelLeft size={20} />
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{t('app.subtitle')}</p>
      </div>

      {shift && (
        <Badge tone="blue" className="hidden sm:inline-flex">
          {t('dashboard.onShiftNow')}: {t(`shifts.platoon${shift.platoon}`)} ·{' '}
          {t(`shifts.${shift.kind}`)}
        </Badge>
      )}

      {alarm !== 'none' && (
        <Badge tone="red" className="animate-pulse">
          <AlertTriangle size={13} />
          {alarm === 'mayday' ? t('ba.mayday') : t('ba.dueOut')}
        </Badge>
      )}

      <time className="kpi-value hidden font-mono text-sm text-muted md:block" suppressHydrationWarning>
        {now.toLocaleTimeString(i18n.language === 'ar' ? 'ar' : 'en-GB')}
      </time>
    </header>
  );
}
