import type { Goal, Task } from '../types';
import { addDays } from './date';

const esc = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545: satırlar 75 oktet'i geçmemeli, devam satırları boşlukla başlar. */
function fold(line: string): string {
  const enc = new TextEncoder();
  let out = '';
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 75) {
      out += cur + '\r\n ';
      cur = '';
      bytes = 1;
    }
    cur += ch;
    bytes += b;
  }
  return out + cur;
}

const ymd = (iso: string) => iso.replace(/-/g, '');

export interface IcsText {
  summary: string;
  description: string;
}

export function buildICS(
  goals: Goal[],
  tasks: Task[],
  text: (task: Task, goal: Goal) => IcsText,
  calName: string,
): string {
  const goalMap = new Map(goals.map((g) => [g.id, g]));
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Focus Planner//TR-EN//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(calName)}`,
  ];
  tasks.forEach((task) => {
    const goal = goalMap.get(task.goalId);
    if (!goal) return;
    const { summary, description } = text(task, goal);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${task.id}@focus-planner.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(task.date)}`,
      `DTEND;VALUE=DATE:${ymd(addDays(task.date, 1))}`,
      `SUMMARY:${esc(summary)}`,
      `DESCRIPTION:${esc(description)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadICS(content: string, filename = 'focus-planner.ics') {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
