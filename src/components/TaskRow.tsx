import { Check, Play } from 'lucide-react';
import type { Goal, Task } from '../types';
import { describeTask, typeLabel, useI18n } from '../i18n';
import { GOAL_COLORS } from '../lib/planner';

interface Props {
  task: Task;
  goal: Goal;
  overdue?: boolean;
  onToggle: (id: string) => void;
  onFocus: (task: Task) => void;
}

export default function TaskRow({ task, goal, overdue, onToggle, onFocus }: Props) {
  const { t } = useI18n();
  const d = describeTask(task, goal, t);
  const color = GOAL_COLORS[goal.color % GOAL_COLORS.length];
  return (
    <li className={`flex items-center gap-3 rounded-xl border border-paper-300/70 bg-paper-50 px-3 py-2.5 dark:border-ink-700 dark:bg-ink-950 ${task.done ? 'opacity-60' : ''}`}>
      <button
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? t('markUndone') : t('markDone')}
        title={task.done ? t('markUndone') : t('markDone')}
        onClick={() => onToggle(task.id)}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
          task.done ? 'border-sage-600 bg-sage-600 text-white dark:border-sage-400 dark:bg-sage-400 dark:text-ink-950' : 'border-ink-300 hover:border-sage-600 dark:border-ink-500'
        }`}
      >
        {task.done && <Check className="h-4 w-4" strokeWidth={3} />}
      </button>
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-semibold ${task.done ? 'line-through' : ''}`}>{d.title}</p>
        <p className="muted truncate text-sm">{d.detail}</p>
      </div>
      {overdue && !task.done && (
        <span className="hidden rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-800 sm:inline dark:bg-red-950/60 dark:text-red-200">{t('overdue')}</span>
      )}
      <span className="hidden rounded-full border border-paper-300 px-2 py-0.5 text-xs sm:inline dark:border-ink-700">{typeLabel(task, t)}</span>
      <button onClick={() => onFocus(task)} aria-label={t('startFocus')} title={t('startFocus')} className="btn btn-ghost !p-2">
        <Play className="h-4 w-4" />
      </button>
    </li>
  );
}
