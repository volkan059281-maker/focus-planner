import type { Goal, Task } from '../types';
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
function nextActive(date: string, rest: number[]): string {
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
