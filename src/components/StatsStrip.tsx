import { Clock, Flame, Image as ImageIcon, ListChecks } from 'lucide-react';
import type { ReactNode } from 'react';
import { daysLabel, fmtDuration, useI18n } from '../i18n';
import type { Stats } from '../lib/stats';
import Heatmap from './Heatmap';

interface Props {
  stats: Stats;
  today: string;
  onDownloadCard: () => void;
}

function Tile({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-paper-300/70 bg-paper-50 px-3 py-2.5 dark:border-ink-700 dark:bg-ink-950">
      <div className="flex items-center gap-1.5 text-sage-600 dark:text-sage-400">{icon}</div>
      <p className="mt-1 truncate font-display text-xl font-semibold leading-tight">{value}</p>
      <p className="muted truncate text-xs">{label}</p>
    </div>
  );
}

export default function StatsStrip({ stats, today, onDownloadCard }: Props) {
  const { t } = useI18n();
  return (
    <section aria-label={t('statsTitle')} className="card grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          <Tile icon={<Clock className="h-4 w-4" />} value={fmtDuration(stats.focusMin, t)} label={t('statFocus')} />
          <Tile icon={<ListChecks className="h-4 w-4" />} value={`${stats.done}/${stats.total}`} label={t('statTasks')} />
          <Tile icon={<Flame className="h-4 w-4" />} value={daysLabel(stats.streak, t)} label={t('statStreak')} />
        </div>
        <button onClick={onDownloadCard} className="btn btn-ghost">
          <ImageIcon className="h-4 w-4" />
          {t('downloadCard')}
        </button>
      </div>
      <div className="space-y-1.5">
        <p className="muted text-xs">{t('heatTitle')}</p>
        <Heatmap activity={stats.activity} today={today} />
      </div>
    </section>
  );
}
