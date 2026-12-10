import { createContext, useCallback, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Goal, Lang, Task } from './types';
import { formatUnits } from './lib/planner';

const tr = {
  appName: 'Odak Planlayıcı',
  tagline: 'Hedefini günlere böl, aralıklı tekrarla pekiştir, odaklanarak bitir.',
  theme: 'Tema',
  language: 'Dil',
  today: 'Bugün',
  plan: 'Plan',
  goals: 'Hedefler',
  newGoal: 'Yeni hedef',
  goalName: 'Sınav / proje adı',
  goalNamePh: 'örn. Biyoloji finali',
  targetDate: 'Hedef tarihi',
  total: 'Toplam miktar',
  unit: 'Birim adı',
  unitPresets: 'Ünite,Sayfa,Ders,Modül',
  restDays: 'Haftalık dinlenme günleri',
  create: 'Planı oluştur',
  cancel: 'Vazgeç',
  remove: 'Hedefi sil',
  removeConfirm: '"{name}" hedefi ve tüm görevleri silinsin mi?',
  noGoals: 'Henüz hedef yok',
  noGoalsHint: 'Bir sınav veya proje ekle; çalışma ve tekrar planı otomatik oluşsun.',
  noTasksToday: 'Bugün için görev yok.',
  progress: 'İlerleme',
  daysLeft: '{n} gün kaldı',
  dueToday: 'Son gün bugün',
  pastDue: 'Süre doldu',
  rebalance: 'Bugünü Ertele / Planı Yeniden Dengele',
  rebalanceHint: 'Bitmeyen konular yarından hedef tarihe kadar yeniden dağıtılır.',
  rebalanced: 'Plan yeniden dengelendi.',
  rebalanceFail: 'Bazı hedeflerde kalan gün yok; o planlar değiştirilmedi.',
  nothingToRebalance: 'Ertelenecek bekleyen görev yok.',
  exportIcs: 'Takvime aktar (.ics)',
  exportEmpty: 'Dışa aktarılacak görev yok.',
  exported: 'Takvim dosyası indirildi.',
  study: 'Çalışma',
  review: 'Tekrar',
  final: 'Final',
  finalTitle: 'Genel Tekrar ve Deneme',
  reviewAfter: '{n}. gün tekrarı',
  overdue: 'Gecikmiş',
  overdueTasks: 'Geciken görevler',
  todayTasks: 'Bugünün görevleri',
  doneOf: '{done}/{total} tamamlandı',
  unitsDone: '{done}/{total} {unit}',
  startFocus: 'Odaklan',
  markDone: 'Tamamlandı olarak işaretle',
  markUndone: 'Tamamlanmadı olarak işaretle',
  emptyPlan: 'Plan boş. Önce bir hedef ekle.',
  errName: 'Bir ad gir.',
  errUnit: 'Bir birim adı gir.',
  errTotal: 'Miktar 1 ile 5000 arasında olmalı.',
  errDate: 'Hedef tarihi yarın veya sonrası olmalı.',
  errRange: 'Hedef tarihi en fazla 2 yıl sonrası olabilir.',
  errDays: 'Bu aralıkta çalışma günü kalmıyor. Dinlenme günlerini azalt.',
  close: 'Kapat',
  timerTitle: 'Odak sayacı',
  custom: 'Özel',
  focusMin: 'Odak (dk)',
  breakMin: 'Mola (dk)',
  start: 'Başlat',
  pause: 'Duraklat',
  reset: 'Sıfırla',
  focusPhase: 'Odak',
  breakPhase: 'Mola',
  timeUp: 'Süre bitti',
  timeUpHint: 'Bu görevi tamamladın mı?',
  breakOver: 'Mola bitti',
  breakOverHint: 'Yeni bir odak turuna hazır mısın?',
  startBreak: 'Molaya geç',
  newRound: 'Yeni odak turu',
  taskDone: 'Görev tamamlandı',
} as const;

export type Key = keyof typeof tr;

const en: Record<Key, string> = {
  appName: 'Focus Planner',
  tagline: 'Split your goal into days, reinforce with spaced repetition, finish with focus.',
  theme: 'Theme',
  language: 'Language',
  today: 'Today',
  plan: 'Plan',
  goals: 'Goals',
  newGoal: 'New goal',
  goalName: 'Exam / project name',
  goalNamePh: 'e.g. Biology final',
  targetDate: 'Target date',
  total: 'Total amount',
  unit: 'Unit name',
  unitPresets: 'Unit,Page,Lesson,Module',
  restDays: 'Weekly rest days',
  create: 'Create plan',
  cancel: 'Cancel',
  remove: 'Delete goal',
  removeConfirm: 'Delete "{name}" and all of its tasks?',
  noGoals: 'No goals yet',
  noGoalsHint: 'Add an exam or project and the study and review plan builds itself.',
  noTasksToday: 'No tasks for today.',
  progress: 'Progress',
  daysLeft: '{n} days left',
  dueToday: 'Due today',
  pastDue: 'Past due',
  rebalance: 'Postpone Today / Rebalance Plan',
  rebalanceHint: 'Unfinished topics are redistributed from tomorrow until the target date.',
  rebalanced: 'Plan rebalanced.',
  rebalanceFail: 'Some goals have no days left; those plans were not changed.',
  nothingToRebalance: 'No pending tasks to postpone.',
  exportIcs: 'Export to calendar (.ics)',
  exportEmpty: 'There are no tasks to export.',
  exported: 'Calendar file downloaded.',
  study: 'Study',
  review: 'Review',
  final: 'Final',
  finalTitle: 'Final Review and Mock Exam',
  reviewAfter: 'day-{n} review',
  overdue: 'Overdue',
  overdueTasks: 'Overdue tasks',
  todayTasks: "Today's tasks",
  doneOf: '{done}/{total} done',
  unitsDone: '{done}/{total} {unit}',
  startFocus: 'Focus',
  markDone: 'Mark as done',
  markUndone: 'Mark as not done',
  emptyPlan: 'The plan is empty. Add a goal first.',
  errName: 'Enter a name.',
  errUnit: 'Enter a unit name.',
  errTotal: 'Amount must be between 1 and 5000.',
  errDate: 'Target date must be tomorrow or later.',
  errRange: 'Target date can be at most 2 years away.',
  errDays: 'No study days left in this range. Reduce the rest days.',
  close: 'Close',
  timerTitle: 'Focus timer',
  custom: 'Custom',
  focusMin: 'Focus (min)',
  breakMin: 'Break (min)',
  start: 'Start',
  pause: 'Pause',
  reset: 'Reset',
  focusPhase: 'Focus',
  breakPhase: 'Break',
  timeUp: "Time's up",
  timeUpHint: 'Did you finish this task?',
  breakOver: 'Break is over',
  breakOverHint: 'Ready for another focus round?',
  startBreak: 'Start break',
  newRound: 'New focus round',
  taskDone: 'Task completed',
};

const dict: Record<Lang, Record<Key, string>> = { tr, en };

type Params = Record<string, string | number>;
type TFn = (key: Key, params?: Params) => string;

const Ctx = createContext<{ lang: Lang; t: TFn }>({ lang: 'tr', t: (k) => k });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = useCallback<TFn>(
    (key, params) => {
      let s = dict[lang][key] ?? key;
      if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
      return s;
    },
    [lang],
  );
  const value = useMemo(() => ({ lang, t }), [lang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

export const localeOf = (l: Lang) => (l === 'tr' ? 'tr-TR' : 'en-US');

export function fmtDate(iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(localeOf(lang), opts).format(new Date(y, m - 1, d));
}

export function typeLabel(task: Task, t: TFn) {
  return task.type === 'study' ? t('study') : task.type === 'review' ? t('review') : t('final');
}

export function describeTask(task: Task, goal: Goal, t: TFn) {
  if (task.type === 'final') return { title: goal.name, detail: t('finalTitle') };
  const range = `${goal.unit} ${formatUnits(task.units)}`;
  if (task.type === 'review') {
    return { title: goal.name, detail: `${range} · ${t('reviewAfter', { n: task.offset ?? 0 })}` };
  }
  return { title: goal.name, detail: range };
}
