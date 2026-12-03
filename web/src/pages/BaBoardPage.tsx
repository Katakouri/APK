import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, LogIn, LogOut, Siren } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Field, Input } from '../components/ui/Input';
import { useBaStore } from '../store/useBaStore';
import { dueOutAt, entryStatus, boardAlarm } from '../modules/ba/board';
import { formatDuration, formatTime } from '../lib/utils';
import { useNow } from '../lib/useNow';
import { cn } from '../lib/utils';

const statusTone = { ok: 'green', warn: 'yellow', overdue: 'red' } as const;

export function BaBoardPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { entries, addEntry, exitEntry, setMayday, evacuateAll } = useBaStore();
  const now = useNow(1000);
  const [open, setOpen] = useState(false);

  const alarm = boardAlarm(entries, now.getTime());

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    addEntry({
      wearer: String(fd.get('wearer') ?? ''),
      team: String(fd.get('team') ?? ''),
      location: String(fd.get('location') ?? ''),
      setBarcode: String(fd.get('barcode') ?? '') || undefined,
      pressureIn: Number(fd.get('pressure') ?? 300),
      timeIn: Date.now(),
    });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('ba.title')}</h1>
        <div className="flex gap-2">
          {entries.length > 0 && (
            <Button variant="danger" onClick={evacuateAll}>
              <Siren size={16} /> {t('ba.evacuate')}
            </Button>
          )}
          <Button onClick={() => setOpen(true)}>
            <LogIn size={16} /> {t('ba.addEntry')}
          </Button>
        </div>
      </div>

      {alarm !== 'none' && (
        <div className="card flex items-center gap-3 border-red bg-red/10 p-4 text-red">
          <AlertTriangle className="animate-pulse" />
          <p className="font-bold">{alarm === 'mayday' ? t('ba.mayday') : t('ba.dueOut')}</p>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="card grid place-items-center p-16 text-muted">
          <p>{t('ba.noEntries')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {entries.map((e) => {
            const status = entryStatus(e, now.getTime());
            const due = dueOutAt(e);
            const elapsed = now.getTime() - e.timeIn;
            const pct = Math.min(100, (elapsed / (due - e.timeIn)) * 100);
            return (
              <article
                key={e.id}
                className={cn('card p-4', e.mayday && 'border-red ring-2 ring-red/50')}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-bold">{e.wearer}</p>
                    <p className="text-xs text-muted">
                      {e.team} · {e.location}
                    </p>
                  </div>
                  <Badge tone={e.mayday ? 'red' : statusTone[status]}>
                    {e.mayday ? t('ba.mayday') : t(`ba.${status === 'ok' ? 'entry' : status === 'warn' ? 'dueOut' : 'exit'}`)}
                  </Badge>
                </div>

                <div className="mb-3 h-2 overflow-hidden rounded-full bg-card2" role="progressbar" aria-valuenow={Math.round(pct)}>
                  <div
                    className={cn(
                      'h-full transition-all duration-1000',
                      status === 'ok' ? 'bg-green' : status === 'warn' ? 'bg-yellow' : 'bg-red',
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <dl className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div>
                    <dt className="text-muted">{t('ba.pressureIn')}</dt>
                    <dd className="kpi-value font-mono font-bold">{e.pressureIn}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t('ba.elapsed')}</dt>
                    <dd className="kpi-value font-mono font-bold">
                      {formatDuration(elapsed)} {t('ba.mins')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">{t('ba.dueOut')}</dt>
                    <dd className="kpi-value font-mono font-bold">{formatTime(due, lang)}</dd>
                  </div>
                </dl>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={e.mayday ? 'secondary' : 'danger'}
                    className="flex-1"
                    onClick={() => setMayday(e.id, !e.mayday)}
                  >
                    <AlertTriangle size={14} />
                    {e.mayday ? t('ba.clearMayday') : t('ba.mayday')}
                  </Button>
                  <Button size="sm" variant="success" className="flex-1" onClick={() => exitEntry(e.id)}>
                    <LogOut size={14} /> {t('ba.exit')}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('ba.addEntry')}>
        <form onSubmit={onSubmit} className="grid gap-4">
          <Field label={t('ba.wearer')}>
            <Input name="wearer" required autoFocus />
          </Field>
          <Field label={t('ba.team')}>
            <Input name="team" required />
          </Field>
          <Field label={t('ba.location')}>
            <Input name="location" required />
          </Field>
          <Field label={t('ba.cylinder') + ' (bar)'}>
            <Input name="pressure" type="number" min={50} max={350} defaultValue={300} required />
          </Field>
          <Field label={t('ba.scanBarcode')}>
            <Input name="barcode" inputMode="text" placeholder="SCBA-…" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
