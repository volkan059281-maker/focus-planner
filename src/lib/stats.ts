import type { Session, Task } from '../types';
import { addDays, dayOfWeek } from './date';

export interface DayActivity {
  tasks: number;
  minutes: number;
}

export interface Stats {
  focusMin: number;
  done: number;
  total: number;
  streak: number;
  activity: Map<string, DayActivity>;
}

export interface HeatCell {
  date: string;
  /** 0 = en eski hafta */
  week: number;
  /** 0 = Pazartesi … 6 = Pazar */
  day: number;
  future: boolean;
}

export const HEAT_WEEKS = 8;

/** Tuval (PNG kartı) için; Heatmap.tsx içindeki Tailwind sınıflarıyla aynı tonlar. */
export const HEAT_COLORS = {
  light: ['#ece4d1', '#a7f3d0', '#6ee7b7', '#10b981', '#047857'],
  dark: ['#272a2e', '#064e3b', '#047857', '#10b981', '#6ee7b7'],
};

export function activityMap(tasks: Task[], sessions: Session[]) {
  const m = new Map<string, DayActivity>();
  const get = (d: string) => {
    let a = m.get(d);
    if (!a) m.set(d, (a = { tasks: 0, minutes: 0 }));
    return a;
  };
  tasks.forEach((t) => t.done && t.doneAt && (get(t.doneAt).tasks += 1));
  sessions.forEach((s) => (get(s.date).minutes += s.minutes));
  return m;
}

/** 0 = etkinlik yok … 4 = çok yoğun */
export function levelOf(a?: DayActivity): number {
  if (!a || (a.tasks <= 0 && a.minutes <= 0)) return 0;
  const score = Math.max(1, a.tasks + Math.floor(a.minutes / 25));
  if (score <= 1) return 1;
  if (score === 2) return 2;
  if (score <= 4) return 3;
  return 4;
}

export function streakOf(activity: Map<string, DayActivity>, today: string) {
  const has = (d: string) => levelOf(activity.get(d)) > 0;
  let d = has(today) ? today : addDays(today, -1);
  let n = 0;
  while (has(d) && n < 3650) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function computeStats(tasks: Task[], sessions: Session[], today: string): Stats {
  const activity = activityMap(tasks, sessions);
  return {
    focusMin: sessions.reduce((s, x) => s + x.minutes, 0),
    done: tasks.filter((t) => t.done).length,
    total: tasks.length,
    streak: streakOf(activity, today),
    activity,
  };
}

/** Pazartesi başlangıçlı, bugünün haftasında biten `weeks` haftalık ızgara. */
export function heatCells(today: string, weeks = HEAT_WEEKS): HeatCell[] {
  const dow = (dayOfWeek(today) + 6) % 7;
  const start = addDays(today, -dow - 7 * (weeks - 1));
  const out: HeatCell[] = [];
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      out.push({ date, week: w, day: d, future: date > today });
    }
  }
  return out;
}
