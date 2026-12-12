import type { Difficulty, Goal, Task } from '../types';
import { addDays, dayOfWeek, eachDay } from './date';

export const REVIEW_OFFSETS = [3, 7, 21];
export const FINAL_DAYS = 3;
export const GOAL_COLORS = ['#5b7f6b', '#b0714a', '#5a76a8', '#9a6a9e', '#b39a3d', '#a8566a'];

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** [1,2,3,5] -> "1–3, 5" */
export function formatUnits(units: number[]): string {
  const s = [...units].sort((a, b) => a - b);
  const parts: string[] = [];
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    parts.push(i === j ? `${s[i]}` : `${s[i]}–${s[j]}`);
    i = j + 1;
  }
  return parts.join(', ');
}

/** Verilen günden itibaren ilk dinlenme günü olmayan günü döndürür. */
export function nextActive(date: string, rest: number[]): string {
  let d = date;
  for (let i = 0; i < 7; i++) {
    if (!rest.includes(dayOfWeek(d))) return d;
    d = addDays(d, 1);
  }
  return d;
}

export interface RebuildResult {
  tasks: Task[];
  /** Kalan konular var ama yerleştirilecek gün kalmadı */
  overdue: boolean;
}

/**
 * Bir hedefin planını `from` gününden itibaren (yeniden) kurar.
 * - Tamamlanan görevler olduğu gibi korunur.
 * - Tamamlanmamış çalışma görevleri silinip kalan konular kalan çalışma günlerine dengeli dağıtılır.
 * - Son 3 çalışma günü "Genel Tekrar ve Deneme" bloğudur.
 * - Her yeni çalışma bloğu için +3, +7, +21. gün tekrarları (hedef tarihi aşmadan) eklenir.
 */
export function rebuildGoal(goal: Goal, existing: Task[], from: string): RebuildResult {
  const keepDone = existing.filter((t) => t.done);
  const doneIds = new Set(keepDone.map((t) => t.id));

  const doneUnits = new Set<number>();
  keepDone.filter((t) => t.type === 'study').forEach((t) => t.units.forEach((u) => doneUnits.add(u)));
  const remaining: number[] = [];
  for (let u = 1; u <= goal.total; u++) if (!doneUnits.has(u)) remaining.push(u);

  const start = from > goal.startDate ? from : goal.startDate;

  // Tamamlanmış bloklara ait bekleyen tekrarlar korunur; geçmişte kalanlar ileri taşınır.
  const keptReviews = existing
    .filter((t) => !t.done && t.type === 'review' && t.parentId && doneIds.has(t.parentId))
    .map((t) => (t.date >= start ? t : { ...t, date: nextActive(start, goal.restDays) }))
    .filter((t) => t.date <= goal.targetDate);

  // Geçmişte kalmış bekleyen genel tekrar görevleri görünür kalır.
  const keptFinals = existing.filter((t) => !t.done && t.type === 'final' && t.date < start);

  const allDays = eachDay(goal.startDate, goal.targetDate).filter((d) => !goal.restDays.includes(dayOfWeek(d)));
  const finalDays = allDays.length > FINAL_DAYS ? allDays.slice(-FINAL_DAYS) : [];
  const avail = eachDay(start, goal.targetDate).filter((d) => !goal.restDays.includes(dayOfWeek(d)));

  let pool = avail.filter((d) => !finalDays.includes(d));
  let useFinal = true;
  if (remaining.length > 0 && pool.length === 0 && avail.length > 0) {
    // Yalnızca son bloktaki günler kaldı: konuları oraya yay, genel tekrarı atla.
    pool = avail;
    useFinal = false;
  }

  // If the reserved final block makes new study alone infeasible, release it.
  if (goal.dailyMinutes && goal.minutesPerUnit && remaining.length > pool.length * Math.floor(goal.dailyMinutes / goal.minutesPerUnit) && avail.length > pool.length) {
    pool = avail;
    useFinal = false;
  }

  const out: Task[] = [...keepDone, ...keptReviews, ...keptFinals];
  const overdue = remaining.length > 0 && pool.length === 0;

  if (!overdue) {
    const n = pool.length;
    const R = remaining.length;
    pool.forEach((d, i) => {
      const s = Math.round((R * i) / n);
      const e = Math.round((R * (i + 1)) / n);
      if (e <= s) return;
      const study: Task = {
        id: uid(),
        goalId: goal.id,
        date: d,
        type: 'study',
        units: remaining.slice(s, e),
        done: false,
      };
      out.push(study);
      REVIEW_OFFSETS.forEach((off) => {
        const rd = nextActive(addDays(d, off), goal.restDays);
        if (rd <= goal.targetDate) {
          out.push({
            id: uid(),
            goalId: goal.id,
            date: rd,
            type: 'review',
            units: study.units,
            done: false,
            parentId: study.id,
            offset: off,
          });
        }
      });
    });
  }

  if (useFinal) {
    finalDays
      .filter((d) => d >= start && !keepDone.some((t) => t.type === 'final' && t.date === d))
      .forEach((d) =>
        out.push({ id: uid(), goalId: goal.id, date: d, type: 'final', units: [], done: false }),
      );
  }

  return { tasks: out, overdue };
}

/** Zorluk çarpanı: <1 tekrarları sıklaştırır, >1 aralığı hafifçe açar. */
export const DIFFICULTY_FACTOR: Record<Difficulty, number> = { hard: 0.5, medium: 1, easy: 1.3 };

export interface AdaptResult {
  tasks: Task[];
  /** Aynı konunun bekleyen en yakın tekrar tarihi */
  next?: string;
  /** Tarihi değişen tekrar sayısı */
  moved: number;
}

/**
 * Tamamlanan bir görevin zorluk geri bildirimine göre aynı konunun bekleyen tekrarlarını uyarlar.
 * - Çalışma görevi puanlanırsa: o bloğun +3/+7/+21 tekrarları bugünden itibaren yeniden hesaplanır.
 * - Tekrar görevi puanlanırsa: aynı bloğun sonraki tekrarları bugünden itibaren yeniden hesaplanır.
 * Zor: aralık 0.5x ve asla geriye atılmaz (ilk tekrar ~2 gün sonra). Orta: değişmez. Kolay: 1.3x ve asla öne çekilmez.
 * Yeni tarih dinlenme günlerine denk gelmez ve hedef tarihi aşamaz (aşıyorsa eski tarih korunur).
 */
export function adaptReviews(goal: Goal, tasks: Task[], rated: Task, diff: Difficulty, today: string): AdaptResult {
  const mark = (arr: Task[]) => arr.map((x) => (x.id === rated.id ? { ...x, difficulty: diff } : x));
  const parentId = rated.type === 'study' ? rated.id : rated.parentId;
  if (rated.type === 'final' || !parentId) return { tasks: mark(tasks), moved: 0 };

  const baseOffset = rated.type === 'study' ? 0 : rated.offset ?? 0;
  const factor = DIFFICULTY_FACTOR[diff];
  const pending = tasks.filter(
    (x) => x.type === 'review' && x.parentId === parentId && !x.done && (x.offset ?? 0) > baseOffset,
  );

  const updated = new Map<string, string>();
  if (diff !== 'medium') {
    pending.forEach((s) => {
      const gap = (s.offset ?? 0) - baseOffset;
      let nd = nextActive(addDays(today, Math.max(1, Math.round(gap * factor))), goal.restDays);
      nd = diff === 'hard' ? (nd < s.date ? nd : s.date) : nd > s.date ? nd : s.date;
      if (nd > goal.targetDate) nd = s.date;
      if (nd !== s.date) updated.set(s.id, nd);
    });
  }

  const out = mark(tasks).map((x) => (updated.has(x.id) ? { ...x, date: updated.get(x.id)! } : x));
  const dates = pending.map((s) => updated.get(s.id) ?? s.date).sort();
  return { tasks: out, next: dates[0], moved: updated.size };
}

/** Estimates only; review = half of initial study, final = daily budget. */
export function workload(goal: Goal, tasks: Task[], from: string) {
  const budget = goal.dailyMinutes ?? 120;
  const unit = goal.minutesPerUnit ?? 20;
  const days = new Map<string, number>();
  for (const task of tasks) {
    if (task.done || task.goalId !== goal.id || task.date < from) continue;
    const minutes = task.type === 'final' ? budget : Math.ceil(task.units.length * unit * (task.type === 'review' ? 0.5 : 1));
    days.set(task.date, (days.get(task.date) ?? 0) + minutes);
  }
  const values = [...days.values()];
  return { peak: Math.max(0, ...values), overloaded: values.filter(v => v > budget).length, total: values.reduce((a,b) => a+b,0) };
}
