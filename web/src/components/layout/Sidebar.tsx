import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Flame,
  Gauge,
  Radio,
  Wind,
  CalendarDays,
  Map as MapIcon,
  FileText,
  Wrench,
  Settings,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

const items = [
  { to: '/', icon: Gauge, key: 'nav.dashboard' },
  { to: '/incidents', icon: Flame, key: 'nav.incidents' },
  { to: '/ba-board', icon: Wind, key: 'nav.baBoard' },
  { to: '/shifts', icon: CalendarDays, key: 'nav.shifts' },
  { to: '/map', icon: MapIcon, key: 'nav.map' },
  { to: '/reports', icon: FileText, key: 'nav.reports' },
  { to: '/tools', icon: Wrench, key: 'nav.tools' },
  { to: '/settings', icon: Settings, key: 'nav.settings' },
] as const;

export function Sidebar() {
  const { t } = useTranslation();
  const { sidebarOpen } = useAppStore();

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-line bg-card transition-all duration-200',
        'border-e',
        sidebarOpen ? 'w-60' : 'w-16',
      )}
    >
      <div className="flex h-16 items-center gap-3 border-b border-line px-4">
        <span className="grid size-9 shrink-0 place-items-center rounded bg-accent text-white">
          <Flame size={20} />
        </span>
        {sidebarOpen && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight">{t('app.title')}</p>
            <p className="text-[11px] text-muted">V6</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {items.map(({ to, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={t(key)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition',
                isActive
                  ? 'bg-blue/15 text-blue'
                  : 'text-muted hover:bg-card2 hover:text-ink',
                !sidebarOpen && 'justify-center px-0',
              )
            }
          >
            <Icon size={19} className="shrink-0" />
            {sidebarOpen && <span className="truncate">{t(key)}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <div className={cn('flex items-center gap-2 text-xs text-muted', !sidebarOpen && 'justify-center')}>
          <Radio size={14} className="shrink-0 text-green" />
          {sidebarOpen && <span>{t('common.offline')} · 100%</span>}
        </div>
      </div>
    </aside>
  );
}
