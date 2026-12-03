import { useTranslation } from 'react-i18next';
import { Download, Upload } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAppStore, type Theme } from '../store/useAppStore';
import { db } from '../lib/db';
import { cn } from '../lib/utils';
import pkg from '../../package.json';

export function SettingsPage() {
  const { t } = useTranslation();
  const { theme, setTheme, lang, setLang } = useAppStore();

  const backup = async () => {
    const data = {
      exportedAt: new Date().toISOString(),
      incidents: await db.incidents.toArray(),
      reports: await db.reports.toArray(),
      crew: await db.crew.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frmcc-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file: File) => {
    const data = JSON.parse(await file.text());
    await db.transaction('rw', db.incidents, db.reports, db.crew, async () => {
      if (Array.isArray(data.incidents)) await db.incidents.bulkPut(data.incidents);
      if (Array.isArray(data.reports)) await db.reports.bulkPut(data.reports);
      if (Array.isArray(data.crew)) await db.crew.bulkPut(data.crew);
    });
  };

  const themes: { id: Theme; label: string }[] = [
    { id: 'dark', label: t('settings.dark') },
    { id: 'light', label: t('settings.light') },
    { id: 'contrast', label: t('settings.contrast') },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-bold">{t('settings.title')}</h1>

      <section className="card space-y-3 p-5">
        <h2 className="text-sm font-bold text-muted">{t('settings.language')}</h2>
        <div className="flex gap-2">
          {(['ar', 'en'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={cn(
                'flex-1 rounded border px-4 py-3 text-sm font-semibold transition',
                lang === l
                  ? 'border-blue bg-blue/15 text-blue'
                  : 'border-line bg-card2 text-muted hover:text-ink',
              )}
            >
              {l === 'ar' ? 'العربية' : 'English'}
            </button>
          ))}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="text-sm font-bold text-muted">{t('settings.theme')}</h2>
        <div className="flex gap-2">
          {themes.map((th) => (
            <button
              key={th.id}
              onClick={() => setTheme(th.id)}
              className={cn(
                'flex-1 rounded border px-4 py-3 text-sm font-semibold transition',
                theme === th.id
                  ? 'border-blue bg-blue/15 text-blue'
                  : 'border-line bg-card2 text-muted hover:text-ink',
              )}
            >
              {th.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="text-sm font-bold text-muted">{t('settings.backup')}</h2>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={backup} className="flex-1">
            <Download size={16} /> {t('settings.backup')}
          </Button>
          <label className="flex-1">
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])}
            />
            <span className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded border border-line bg-card2 px-4 text-sm font-semibold text-ink hover:border-line-hi">
              <Upload size={16} /> {t('settings.restore')}
            </span>
          </label>
        </div>
      </section>

      <section className="card flex items-center justify-between p-5 text-sm">
        <span className="text-muted">{t('settings.version')}</span>
        <Badge tone="blue" className="font-mono">
          v{pkg.version}
        </Badge>
      </section>
    </div>
  );
}
