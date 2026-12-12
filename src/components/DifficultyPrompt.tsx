import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Difficulty, Goal, Task } from '../types';
import { describeTask, useI18n } from '../i18n';
import type { Key } from '../i18n';

interface Props {
  task: Task;
  goal: Goal;
  onRate: (d: Difficulty) => void;
  onClose: () => void;
}

const OPTIONS: { id: Difficulty; label: Key; hint: Key; tone: string }[] = [
  { id: 'hard', label: 'diffHard', hint: 'diffHardHint', tone: 'hover:border-red-600 dark:hover:border-red-400' },
  { id: 'medium', label: 'diffMedium', hint: 'diffMediumHint', tone: 'hover:border-amber-600 dark:hover:border-amber-400' },
  { id: 'easy', label: 'diffEasy', hint: 'diffEasyHint', tone: 'hover:border-emerald-600 dark:hover:border-emerald-400' },
];

export default function DifficultyPrompt({ task, goal, onRate, onClose }: Props) {
  const { t } = useI18n();
  const d = describeTask(task, goal, t);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      <div role="dialog" aria-label={t('diffPrompt')} className="card pointer-events-auto w-full max-w-md space-y-3 p-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold">{t('diffPrompt')}</p>
            <p className="muted truncate text-sm">
              {d.title} · {d.detail}
            </p>
          </div>
          <button onClick={onClose} aria-label={t('skip')} title={t('skip')} className="btn btn-ghost !p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              onClick={() => onRate(o.id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl border border-paper-300 bg-paper-50 px-2 py-2.5 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:border-ink-700 dark:bg-ink-950 ${o.tone}`}
            >
              <span className="font-semibold">{t(o.label)}</span>
              <span className="muted text-xs leading-tight">{t(o.hint)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
