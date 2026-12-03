import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { FileText, Plus, Printer, FileSpreadsheet } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { db } from '../lib/db';
import { downloadCsv, formatDate, printHtml } from '../lib/utils';

export function ReportsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [open, setOpen] = useState(false);
  const reports = useLiveQuery(() => db.reports.orderBy('createdAt').reverse().toArray(), []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await db.reports.add({
      kind: String(fd.get('kind')) as 'incident' | 'shift' | 'readiness',
      title: String(fd.get('title')),
      body: String(fd.get('body') ?? ''),
      createdAt: Date.now(),
    });
    setOpen(false);
  };

  const exportCsv = () => {
    const rows = [
      ['kind', 'title', 'date'],
      ...(reports ?? []).map((r) => [r.kind, r.title, new Date(r.createdAt).toISOString()]),
    ];
    downloadCsv(`reports-${Date.now()}.csv`, rows);
  };

  const print = (id: number) => {
    const r = reports?.find((x) => x.id === id);
    if (!r) return;
    printHtml(
      `<html dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${r.title}</title>
       <style>body{font-family:sans-serif;padding:24px}h1{font-size:20px}</style></head>
       <body><h1>${r.title}</h1><p><b>${t('reports.date')}:</b> ${formatDate(r.createdAt, lang)}</p>
       <p>${r.body.replaceAll('\n', '<br>')}</p></body></html>`,
      r.title,
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">{t('reports.title')}</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCsv} disabled={!reports?.length}>
            <FileSpreadsheet size={16} /> {t('reports.exportCsv')}
          </Button>
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> {t('reports.generate')}
          </Button>
        </div>
      </div>

      {!reports?.length ? (
        <div className="card grid place-items-center gap-2 p-16 text-muted">
          <FileText size={32} className="opacity-40" />
          <p>{t('reports.empty')}</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {reports.map((r) => (
            <li key={r.id} className="card flex flex-wrap items-center gap-3 p-4">
              <Badge tone="blue">{t(`reports.${r.kind}Report`)}</Badge>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{r.title}</p>
                <p className="text-xs text-muted">{formatDate(r.createdAt, lang)}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => print(r.id!)}>
                <Printer size={14} /> {t('reports.print')}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('reports.generate')}>
        <form onSubmit={onSubmit} className="grid gap-4">
          <Field label={t('incidents.type')}>
            <Select name="kind" required>
              <option value="incident">{t('reports.incidentReport')}</option>
              <option value="shift">{t('reports.shiftReport')}</option>
              <option value="readiness">{t('reports.readinessReport')}</option>
            </Select>
          </Field>
          <Field label={t('reports.title')}>
            <Input name="title" required autoFocus />
          </Field>
          <Field label={t('reports.generate')}>
            <textarea
              name="body"
              rows={5}
              className="w-full rounded border border-line bg-card2 px-3 py-2 text-sm text-ink focus:border-line-hi focus:outline-none focus:ring-2 focus:ring-focus/40"
            />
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
