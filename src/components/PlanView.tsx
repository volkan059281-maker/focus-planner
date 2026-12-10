import { useEffect, useMemo, useRef } from 'react';
import type { Goal, Task } from '../types';
import { fmtDate, useI18n } from '../i18n';
import TaskRow from './TaskRow';

interface Props {
  tasks: Task[];
  goals: Map<string, Goal>;
  today: string;
  onToggle: (id: string) => void;
  onFocus: (t: Task) => void;
}

export default function PlanView({ tasks, goals, today, onToggle, onFocus }: Props) {
  const { t, lang } = useI18n();
  const anchor = useRef<HTMLElement | null>(null);

  const groups = useMemo(() => {
    const m = new Map<string, Task[]>();
    tasks.forEach((x) => m.set(x.date, [...(m.get(x.date) ?? []), x]));
    return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  }, [tasks]);

  const anchorDate = groups.find(([d]) => d >= today)?.[0];

  useEffect(() => {
    anchor.current?.scrollIntoView({ block: 'start' });
  }, []);

  if (groups.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="font-medium">{t('emptyPlan')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {groups.map(([date, items]) => (
        <section key={date} ref={date === anchorDate ? anchor : undefined} className="scroll-mt-20 space-y-2">
          <h3 className={`flex items-center gap-2 text-sm font-semibold ${date === today ? 'text-sage-700 dark:text-sage-300' : ''}`}>
            {fmtDate(date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}
            {date === today && <span className="rounded-full bg-sage-600 px-2 py-0.5 text-xs font-medium text-white dark:bg-sage-400 dark:text-ink-950">{t('today')}</span>}
          </h3>
          <ul className="space-y-2">
            {items.map((x) => (
              <TaskRow key={x.id} task={x} goal={goals.get(x.goalId)!} overdue={date < today} onToggle={onToggle} onFocus={onFocus} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
