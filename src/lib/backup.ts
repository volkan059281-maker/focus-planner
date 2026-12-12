import type { Goal, Task, Session } from '../types';
export interface Backup { version: 1; goals: Goal[]; tasks: Task[]; sessions: Session[] }
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length <= 1000;
const num = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;
const date = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x;
export function parseBackup(raw: string): Backup {
  if (raw.length > 10000000) throw Error('size');
  const b: unknown = JSON.parse(raw);
  if (!obj(b) || b.version !== 1 || !Array.isArray(b.goals) || !Array.isArray(b.tasks) || !Array.isArray(b.sessions)) throw Error('format');
  const ids = new Map<string, number>(); const tids = new Set<string>(); const sids = new Set<string>();
  for (const g of b.goals) {
    if (!obj(g) || !str(g.id) || ids.has(g.id) || !str(g.name) || !str(g.unit) || !date(g.startDate) || !date(g.targetDate) || g.targetDate <= g.startDate || Date.parse(g.targetDate)-Date.parse(g.startDate)>731*86400000 || !num(g.total,1,5000) || !num(g.color,0,100000) || !Array.isArray(g.restDays) || g.restDays.length>6 || !g.restDays.every(d=>num(d,0,6)) || (g.dailyMinutes!==undefined && !num(g.dailyMinutes,5,720)) || (g.minutesPerUnit!==undefined && !num(g.minutesPerUnit,1,720))) throw Error('goal');
    ids.set(g.id,g.total);
  }
  for (const t of b.tasks) {
    if (!obj(t) || !str(t.id) || tids.has(t.id) || !str(t.goalId) || !ids.has(t.goalId) || !date(t.date) || !['study','review','final'].includes(String(t.type)) || typeof t.done !== 'boolean' || !Array.isArray(t.units) || !t.units.every(u=>num(u,1,ids.get(t.goalId as string)!)) || (t.doneAt!==undefined && !date(t.doneAt)) || (t.parentId!==undefined && !str(t.parentId)) || (t.offset!==undefined && !num(t.offset,0,730)) || (t.difficulty!==undefined && !['hard','medium','easy'].includes(String(t.difficulty)))) throw Error('task');
    tids.add(t.id);
  }
  for (const s of b.sessions) {
    if (!obj(s) || !str(s.id) || sids.has(s.id) || !str(s.goalId) || !ids.has(s.goalId) || !str(s.taskId) || !date(s.date) || !num(s.minutes,0,1440)) throw Error('session');
    sids.add(s.id);
  }
  return b as unknown as Backup;
}
export function downloadBackup(b: Backup) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(b,null,2)],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download='tavoryn-backup.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
