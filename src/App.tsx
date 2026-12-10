import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { Goal, Lang, Task, Theme } from './types';
import { I18nProvider, describeTask, typeLabel, useI18n } from './i18n';
import { useLocalStorage } from './hooks/useLocalStorage';
import { addDays, todayISO } from './lib/date';
import { rebuildGoal } from './lib/planner';
import { buildICS, downloadICS } from './lib/ics';
import Header from './components/Header';
import GoalForm from './components/GoalForm';
import GoalList from './components/GoalList';
import TodayView from './components/TodayView';
import PlanView from './components/PlanView';
import FocusTimer from './components/FocusTimer';

const TYPE_ORDER = { study: 0, review: 1, final: 2 } as const;

function useToday() {
  const [today, setToday] = useState(todayISO());
  useEffect(() => {
    const id = window.setInterval(() => setToday(todayISO()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return today;
}

interface PlannerProps {
  lang: Lang;
  theme: Theme;
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
}

function Planner({ lang, theme, setLang, setTheme }: PlannerProps) {
  const { t } = useI18n();
  const today = useToday();
  const [goals, setGoals] = useLocalStorage<Goal[]>('fp.goals', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('fp.tasks', []);
  const [view, setView] = useState<'today' | 'plan'>('today');
  const [showForm, setShowForm] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const goalMap = useMemo(() => new Map(goals.map((g) => [g.id, g])), [goals]);
  const goalOrder = useMemo(() => new Map(goals.map((g, i) => [g.id, i])), [goals]);

  const sorted = useMemo(
    () =>
      tasks
        .filter((x) => goalMap.has(x.goalId))
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            (goalOrder.get(a.goalId) ?? 0) - (goalOrder.get(b.goalId) ?? 0) ||
            TYPE_ORDER[a.type] - TYPE_ORDER[b.type],
        ),
    [tasks, goalMap, goalOrder],
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(id);
  }, [notice]);

  const toggle = (id: string) => setTasks((p) => p.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const complete = (id: string) => setTasks((p) => p.map((x) => (x.id === id ? { ...x, done: true } : x)));

  function addGoal(goal: Goal) {
    setGoals((p) => [...p, goal]);
    setTasks((p) => [...p, ...rebuildGoal(goal, [], goal.startDate).tasks]);
    setShowForm(false);
    setView('today');
  }

  function removeGoal(id: string) {
    setGoals((p) => p.filter((g) => g.id !== id));
    setTasks((p) => p.filter((x) => x.goalId !== id));
  }

  function rebalance() {
    const from = addDays(today, 1);
    let changed = false;
    let failed = false;
    const next: Task[] = [];
    for (const g of goals) {
      const own = tasks.filter((x) => x.goalId === g.id);
      if (!own.some((x) => !x.done && x.date <= today)) {
        next.push(...own);
        continue;
      }
      const res = rebuildGoal(g, own, from);
      if (res.overdue) {
        failed = true;
        next.push(...own);
      } else {
        changed = true;
        next.push(...res.tasks);
      }
    }
    // Hedefi silinmiş artık görev kalmaz; geri kalan her şey korunur.
    setTasks(next);
    setNotice(failed ? t('rebalanceFail') : changed ? t('rebalanced') : t('nothingToRebalance'));
  }

  function exportIcs() {
    if (sorted.length === 0) return setNotice(t('exportEmpty'));
    const ics = buildICS(
      goals,
      sorted,
      (task, goal) => {
        const d = describeTask(task, goal, t);
        return {
          summary: `${typeLabel(task, t)}: ${goal.name} – ${d.detail}`,
          description: `${goal.name}\n${d.detail}`,
        };
      },
      t('appName'),
    );
    downloadICS(ics);
    setNotice(t('exported'));
  }

  const focusTask = focusId ? tasks.find((x) => x.id === focusId) : undefined;
  const focusGoal = focusTask ? goalMap.get(focusTask.goalId) : undefined;

  return (
    <div className="min-h-screen">
      <Header theme={theme} lang={lang} onTheme={setTheme} onLang={setLang} />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <section className="order-1 min-w-0 space-y-4 lg:order-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="tablist" className="flex rounded-xl border border-paper-300 p-0.5 dark:border-ink-700">
              {(['today', 'plan'] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
                    view === v ? 'bg-ink-800 text-paper-50 dark:bg-paper-100 dark:text-ink-900' : 'text-ink-500 hover:text-ink-800 dark:text-paper-300 dark:hover:text-paper-50'
                  }`}
                >
                  {t(v)}
                </button>
              ))}
            </div>
            <button onClick={exportIcs} className="btn btn-ghost">
              <Download className="h-4 w-4" />
              {t('exportIcs')}
            </button>
          </div>

          {notice && (
            <p role="status" className="rounded-xl border border-sage-500/50 bg-sage-300/20 px-3 py-2 text-sm">
              {notice}
            </p>
          )}

          {view === 'today' ? (
            <TodayView
              tasks={sorted}
              goals={goalMap}
              today={today}
              hasGoals={goals.length > 0}
              onToggle={toggle}
              onFocus={(x) => setFocusId(x.id)}
              onRebalance={rebalance}
            />
          ) : (
            <PlanView tasks={sorted} goals={goalMap} today={today} onToggle={toggle} onFocus={(x) => setFocusId(x.id)} />
          )}
        </section>

        <aside className="order-2 min-w-0 lg:sticky lg:top-20 lg:order-1 lg:self-start">
          <GoalList goals={goals} tasks={tasks} today={today} onAdd={() => setShowForm(true)} onRemove={removeGoal} />
        </aside>
      </main>

      {showForm && <GoalForm colorIndex={goals.length} onSubmit={addGoal} onCancel={() => setShowForm(false)} />}
      {focusTask && focusGoal && (
        <FocusTimer key={focusTask.id} task={focusTask} goal={focusGoal} onClose={() => setFocusId(null)} onComplete={complete} />
      )}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useLocalStorage<Lang>('fp.lang', () =>
    navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en',
  );
  const [theme, setTheme] = useLocalStorage<Theme>('fp.theme', () =>
    window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );
  return (
    <I18nProvider lang={lang}>
      <Planner lang={lang} theme={theme} setLang={setLang} setTheme={setTheme} />
    </I18nProvider>
  );
}
