import BackupPanel from "./components/BackupPanel";
import Dashboard from "./components/Dashboard";
import LegalFooter from "./components/LegalFooter";
import { useEffect, useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { Difficulty, Goal, Lang, Session, Task, Theme } from './types';
import { I18nProvider, daysLabel, describeTask, fmtDate, fmtDuration, typeLabel, useI18n } from './i18n';
import { useLocalStorage } from './hooks/useLocalStorage';
import { addDays, todayISO } from './lib/date';
import { adaptReviews, rebuildGoal, uid } from './lib/planner';
import { copyText } from './lib/clipboard';
import { SITE_HOST, SITE_URL } from './lib/site';
import { buildICS, downloadICS } from './lib/ics';
import { HEAT_WEEKS, computeStats, heatCells, levelOf } from './lib/stats';
import { downloadCard } from './lib/card';
import type { Template } from './lib/templates';
import Header from './components/Header';
import GoalForm from './components/GoalForm';
import type { GoalDraft } from './components/GoalForm';
import GoalList from './components/GoalList';
import TodayView from './components/TodayView';
import PlanView from './components/PlanView';
import FocusTimer from './components/FocusTimer';
import StartPanel from './components/StartPanel';
import StatsStrip from './components/StatsStrip';
import AmbientPanel from './components/AmbientPanel';
import DifficultyPrompt from './components/DifficultyPrompt';
import GuideSection from './components/GuideSection';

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
  const [sessions, setSessions] = useLocalStorage<Session[]>('fp.sessions', []);
  const [view, setView] = useState<'today' | 'plan'>('today');
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<GoalDraft | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ratingId, setRatingId] = useState<string | null>(null);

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

  const stats = useMemo(
    () => computeStats(sorted, sessions.filter((s) => goalMap.has(s.goalId)), today),
    [sorted, sessions, goalMap, today],
  );

  const hasSample = goals.some((g) => g.sample);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.title = t('docTitle');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('metaDesc'));
  }, [t]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(id);
  }, [notice]);

  const toggle = (id: string) => {
    const cur = tasks.find((x) => x.id === id);
    if (!cur) return;
    if (!cur.done && cur.type !== 'final') setRatingId(id);
    else if (cur.done && ratingId === id) setRatingId(null);
    setTasks((p) =>
      p.map((x) => (x.id !== id ? x : x.done ? { ...x, done: false, doneAt: undefined } : { ...x, done: true, doneAt: todayISO() })),
    );
  };

  const complete = (id: string) => {
    const cur = tasks.find((x) => x.id === id);
    if (!cur || cur.done) return;
    if (cur.type !== 'final') setRatingId(id);
    setTasks((p) => p.map((x) => (x.id === id && !x.done ? { ...x, done: true, doneAt: todayISO() } : x)));
  };

  /** Zorluk geri bildirimine göre aynı konunun bekleyen tekrarlarını uyarlar ve kalıcı yazar. */
  function rate(diff: Difficulty) {
    const task = ratingId ? tasks.find((x) => x.id === ratingId) : undefined;
    const goal = task ? goalMap.get(task.goalId) : undefined;
    setRatingId(null);
    if (!task || !goal) return;
    const res = adaptReviews(goal, tasks, task, diff, today);
    setTasks(res.tasks);
    if (!res.next) return setNotice(t('adaptNone'));
    const date = fmtDate(res.next, lang, { day: 'numeric', month: 'long' });
    setNotice(
      diff === 'medium'
        ? t('adaptMedium', { date })
        : res.moved === 0
          ? t('adaptKept', { date })
          : diff === 'hard'
            ? t('adaptHard', { date })
            : t('adaptEasy', { date }),
    );
  }

  async function copyToday() {
    const overdue = sorted.filter((x) => !x.done && x.date < today);
    const todays = sorted.filter((x) => x.date === today);
    const line = (x: Task) => {
      const g = goalMap.get(x.goalId)!;
      return `${x.done ? '☑' : '☐'} ${g.name} — ${describeTask(x, g, t).detail} (${typeLabel(x, t)})`;
    };
    const head = t('copyHeading', { date: fmtDate(today, lang, { weekday: 'long', day: 'numeric', month: 'long' }) });
    const parts = [`${t('appName')} · ${head}`, ''];
    if (overdue.length) parts.push(`${t('overdueTasks')}:`, ...overdue.map(line), '');
    parts.push(...(todays.length ? todays.map(line) : [t('noTasksToday')]), '', SITE_URL);
    return copyText(parts.join('\n'));
  }

  function recordSession(task: Task, minutes: number) {
    setSessions((p) => [...p, { id: uid(), goalId: task.goalId, taskId: task.id, date: todayISO(), minutes }]);
  }

  function addGoal(goal: Goal) {
    setGoals((p) => [...p, goal]);
    setTasks((p) => [...p, ...rebuildGoal(goal, [], goal.startDate).tasks]);
    setShowForm(false);
    setDraft(null);
    setView('today');
  }

  function removeGoal(id: string) {
    setGoals((p) => p.filter((g) => g.id !== id));
    setTasks((p) => p.filter((x) => x.goalId !== id));
    setSessions((p) => p.filter((x) => x.goalId !== id));
  }

  function loadSample() {
    addGoal({
      id: uid(),
      name: t('sampleName'),
      unit: t('sampleUnit'),
      total: 15,
      startDate: today,
      targetDate: addDays(today, 20), // 3 hafta
      restDays: [0],
      color: 0,
      sample: true,
    });
  }

  function clearSample() {
    const ids = new Set(goals.filter((g) => g.sample).map((g) => g.id));
    setGoals((p) => p.filter((g) => !ids.has(g.id)));
    setTasks((p) => p.filter((x) => !ids.has(x.goalId)));
    setSessions((p) => p.filter((x) => !ids.has(x.goalId)));
  }

  function openTemplate(tpl: Template) {
    setDraft({
      name: t(tpl.name),
      total: tpl.total,
      unit: t(tpl.unit),
      date: addDays(today, tpl.days),
      rest: tpl.rest,
    });
    setShowForm(true);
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

  function exportCard() {
    // Aktif hedef: bitmemiş görevi olan ve tarihi en yakın hedef
    const active =
      goals
        .filter((g) => g.targetDate >= today && sorted.some((x) => x.goalId === g.id && !x.done))
        .sort((a, b) => a.targetDate.localeCompare(b.targetDate))[0] ?? goals[0];
    const levels: (number | null)[][] = Array.from({ length: HEAT_WEEKS }, () => Array<number | null>(7).fill(null));
    heatCells(today, HEAT_WEEKS).forEach((c) => {
      levels[c.week][c.day] = c.future ? null : levelOf(stats.activity.get(c.date));
    });
    downloadCard(
      {
        theme,
        appName: t('appName'),
        goalTitle: active?.name ?? t('appName'),
        heatTitle: t('heatTitle'),
        stats: [
          { label: t('statFocus'), value: fmtDuration(stats.focusMin, t) },
          { label: t('statTasks'), value: `${stats.done}/${stats.total}` },
          { label: t('statStreak'), value: daysLabel(stats.streak, t) },
        ],
        levels,
        footer: fmtDate(today, lang, { day: 'numeric', month: 'long', year: 'numeric' }),
        site: SITE_HOST,
      },
      `focus-card-${today}.png`,
    );
    setNotice(t('cardDownloaded'));
  }

  const focusTask = focusId ? tasks.find((x) => x.id === focusId) : undefined;
  const focusGoal = focusTask ? goalMap.get(focusTask.goalId) : undefined;
  const ratingTask = ratingId ? tasks.find((x) => x.id === ratingId) : undefined;
  const ratingGoal = ratingTask ? goalMap.get(ratingTask.goalId) : undefined;

  return (
    <div className="min-h-screen">
      <Header theme={theme} lang={lang} onTheme={setTheme} onLang={setLang} />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <section className="order-1 min-w-0 space-y-4 lg:order-2">
          {goals.length === 0 ? (
            <StartPanel onSample={loadSample} onTemplate={openTemplate} />
          ) : (
            <>
              {hasSample && (
                <div className="card flex flex-wrap items-center justify-between gap-2 p-3">
                  <p className="text-sm">{t('sampleActive')}</p>
                  <button onClick={clearSample} className="btn btn-ghost">
                    <Trash2 className="h-4 w-4" />
                    {t('clearSample')}
                  </button>
                </div>
              )}

              <Dashboard goals={goals} tasks={sorted} stats={stats} today={today} />
              <StatsStrip stats={stats} today={today} onDownloadCard={exportCard} />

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
                  hasGoals
                  onToggle={toggle}
                  onFocus={(x) => setFocusId(x.id)}
                  onRebalance={rebalance}
                  onCopy={copyToday}
                />
              ) : (
                <PlanView tasks={sorted} goals={goalMap} today={today} onToggle={toggle} onFocus={(x) => setFocusId(x.id)} />
              )}
            </>
          )}
        </section>

        <aside className="order-2 min-w-0 space-y-6 lg:sticky lg:top-20 lg:order-1 lg:self-start">
          <GoalList
            goals={goals}
            tasks={tasks}
            today={today}
            onAdd={() => {
              setDraft(null);
              setShowForm(true);
            }}
            onRemove={removeGoal}
          />
          <AmbientPanel />
          <BackupPanel data={{version:1,goals,tasks,sessions}} restore={b=>{setGoals(b.goals);setTasks(b.tasks);setSessions(b.sessions);setFocusId(null);setRatingId(null);setView("today");}} />
        </aside>
      </main>

      <GuideSection />
      <LegalFooter />

      {ratingTask && ratingGoal && (
        <DifficultyPrompt key={ratingTask.id} task={ratingTask} goal={ratingGoal} onRate={rate} onClose={() => setRatingId(null)} />
      )}
      {showForm && (
        <GoalForm
          key={draft ? draft.name : 'blank'}
          colorIndex={goals.length}
          initial={draft ?? undefined}
          onSubmit={addGoal}
          onCancel={() => {
            setShowForm(false);
            setDraft(null);
          }}
        />
      )}
      {focusTask && focusGoal && (
        <FocusTimer
          key={focusTask.id}
          task={focusTask}
          goal={focusGoal}
          onClose={() => setFocusId(null)}
          onComplete={complete}
          onSession={(m) => recordSession(focusTask, m)}
        />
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
