import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { Flame, Plus } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { db } from '../lib/db';
import { formatDate, formatTime } from '../lib/utils';

const TYPES = ['structureFire', 'vehicleFire', 'rescue', 'hazmat', 'wildfire', 'medical'] as const;

export function IncidentsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [open, setOpen] = useState(false);
  const incidents = useLiveQuery(() => db.incidents.orderBy('startedAt').reverse().toArray(), []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await db.incidents.add({
      type: String(fd.get('type')),
      address: String(fd.get('address')),
      commander: String(fd.get('commander')),
      startedAt: Date.now(),
    });
    setOpen(false);
  };

  const active = (incidents ?? []).filter((i) => !i.closedAt);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('incidents.title')}</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} /> {t('incidents.new')}
        </Button>
      </div>

      {active.length === 0 ? (
        <div className="card grid place-items-center gap-2 p-16 text-muted">
          <Flame size={32} className="opacity-40" />
          <p>{t('incidents.noActive')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {active.map((inc) => (
            <article key={inc.id} className="card space-y-3 p-4">
              <div className="flex items-center justify-between">
                <Badge tone="orange">{t(`incidents.${inc.type}`)}</Badge>
                <Badge tone="red">{t('incidents.active')}</Badge>
              </div>
              <div>
                <p className="font-bold">{inc.address}</p>
                <p className="text-xs text-muted">
                  {t('incidents.commander')}: {inc.commander}
                </p>
                <p className="text-xs text-muted">
                  {t('incidents.started')}: {formatDate(inc.startedAt, lang)}{' '}
                  {formatTime(inc.startedAt, lang)}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => db.incidents.update(inc.id!, { closedAt: Date.now() })}
              >
                {t('incidents.close')}
              </Button>
            </article>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('incidents.new')}>
        <form onSubmit={onSubmit} className="grid gap-4">
          <Field label={t('incidents.type')}>
            <Select name="type" required>
              {TYPES.map((ty) => (
                <option key={ty} value={ty}>
                  {t(`incidents.${ty}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('incidents.address')}>
            <Input name="address" required autoFocus />
          </Field>
          <Field label={t('incidents.commander')}>
            <Input name="commander" required />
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
