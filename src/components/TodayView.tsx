import { useEffect, useRef, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import type { Goal, Task } from '../types';
import { fmtDate, useI18n } from '../i18n';
import TaskRow from './TaskRow';

interface Props {
  tasks: Task[];
  goals: Map<string, Goal>;
  today: string;
  hasGoals: boolean;
  onToggle: (id: string) => void;
  onFocus: (t: Task) => void;
  onRebalance: () => void;
  onCopy: () => Promise<boolean>;
}

export default function TodayView({ tasks, goals, today, hasGoals, onToggle, onFocus, onRebalance, onCopy }: Props) {
  const { t, lang } = useI18n();
  const [copy, setCopy] = useState<'idle' | 'ok' | 'fail'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const overdue = tasks.filter((x) => !x.done && x.date < today);
  const todays = tasks.filter((x) => x.date === today);
  const doneCount = todays.filter((x) => x.done).length;
  const pending = tasks.some((x) => !x.done && x.date <= today);

  async function doCopy() {
    const ok = await onCopy();
    setCopy(ok ? 'ok' : 'fail');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopy('idle'), 2200);
  }

  const list = (items: Task[], isOverdue = false) => (
    <ul className="space-y-2">
      {items.map((x) => (
        <TaskRow key={x.id} task={x} goal={goals.get(x.goalId)!} overdue={isOverdue} onToggle={onToggle} onFocus={onFocus} />
      ))}
    </ul>
  );

  if (!hasGoals) {
    return (
      <div className="card p-8 text-center">
        <p className="font-medium">{t('emptyPlan')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">{fmtDate(today, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          {todays.length > 0 && <p className="muted text-sm">{t('doneOf', { done: doneCount, total: todays.length })}</p>}
        </div>
        <button onClick={doCopy} disabled={todays.length === 0 && overdue.length === 0} className="btn btn-ghost" aria-live="polite">
          {copy === 'ok' ? <Check className="h-4 w-4 text-sage-600 dark:text-sage-400" /> : <Copy className="h-4 w-4" />}
          {copy === 'ok' ? t('copied') : copy === 'fail' ? t('copyFailed') : t('copyToday')}
        </button>
      </div>

      {overdue.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">{t('overdueTasks')}</h3>
          {list(overdue, true)}
        </section>
      )}

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">{t('todayTasks')}</h3>
        {todays.length > 0 ? list(todays) : <p className="muted rounded-xl border border-dashed border-paper-300 p-4 text-sm dark:border-ink-700">{t('noTasksToday')}</p>}
      </section>

      <div className="card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="muted text-sm">{t('rebalanceHint')}</p>
        <button onClick={onRebalance} disabled={!pending} className="btn btn-ghost shrink-0">
          <RefreshCw className="h-4 w-4" />
          {t('rebalance')}
        </button>
      </div>
    </div>
  );
}
