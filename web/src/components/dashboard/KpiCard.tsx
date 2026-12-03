import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'blue',
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'blue' | 'green' | 'orange' | 'red';
}) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <span
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded',
          tone === 'blue' && 'bg-blue/15 text-blue',
          tone === 'green' && 'bg-green/15 text-green',
          tone === 'orange' && 'bg-orange/15 text-orange',
          tone === 'red' && 'bg-red/15 text-red',
        )}
      >
        <Icon size={24} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted">{label}</p>
        <p className="kpi-value text-2xl font-bold">{value}</p>
        {hint && <p className="truncate text-[11px] text-muted">{hint}</p>}
      </div>
    </div>
  );
}
