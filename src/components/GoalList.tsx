import { Plus, Trash2 } from 'lucide-react';
import type { Goal, Task } from '../types';
import { fmtDate, useI18n } from '../i18n';
import { diffDays } from '../lib/date';
import { GOAL_COLORS, workload } from '../lib/planner';

interface Props {
  goals: Goal[];
  tasks: Task[];
  today: string;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export default function GoalList({ goals, tasks, today, onAdd, onRemove }: Props) {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{t('goals')}</h2>
        <button onClick={onAdd} className="btn btn-primary">
          <Plus className="h-4 w-4" />
          {t('newGoal')}
        </button>
      </div>

      {goals.length === 0 && (
        <div className="card p-5 text-center">
          <p className="font-medium">{t('noGoals')}</p>
          <p className="muted mt-1 text-sm">{t('noGoalsHint')}</p>
        </div>
      )}

      {goals.map((g) => {
        const done = new Set<number>();
        tasks.filter((x) => x.goalId === g.id && x.type === 'study' && x.done).forEach((x) => x.units.forEach((u) => done.add(u)));
        const pct = Math.round((done.size / g.total) * 100);
        const load = g.dailyMinutes && g.minutesPerUnit ? workload(g, tasks, today) : null;
        const left = diffDays(today, g.targetDate);
        return (
          <article key={g.id} className="card p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: GOAL_COLORS[g.color % GOAL_COLORS.length] }} aria-hidden />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{g.name}</h3>
                <p className="muted text-sm">
                  {fmtDate(g.targetDate, lang, { day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
                  {left > 0 ? t('daysLeft', { n: left }) : left === 0 ? t('dueToday') : t('pastDue')}
                </p>
              </div>
              <button
                onClick={() => window.confirm(t('removeConfirm', { name: g.name })) && onRemove(g.id)}
                aria-label={t('remove')}
                title={t('remove')}
                className="btn btn-ghost !p-1.5"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {load && <p className="muted mt-2 text-xs">{lang === 'tr' ? `Günlük hedef: ${g.dailyMinutes} dk · En yoğun gün: ${load.peak} dk · Hedefi aşan gün: ${load.overloaded}` : `Daily budget: ${g.dailyMinutes} min · Peak: ${load.peak} min · Over-budget days: ${load.overloaded}`}</p>}
            <div className="mt-3">
              <div
                className="h-2 overflow-hidden rounded-full bg-paper-200 dark:bg-ink-700"
                role="progressbar"
                aria-label={t('progress')}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: GOAL_COLORS[g.color % GOAL_COLORS.length] }} />
              </div>
              <p className="muted mt-1.5 text-xs">{t('unitsDone', { done: done.size, total: g.total, unit: g.unit })}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
