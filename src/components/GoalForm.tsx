import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Goal } from '../types';
import { fmtDate, useI18n } from '../i18n';
import { addDays, todayISO } from '../lib/date';
import { GOAL_COLORS, rebuildGoal, uid, workload } from '../lib/planner';

export interface GoalDraft {
  name: string;
  total: number;
  unit: string;
  date: string;
  rest: number[];
}

interface Props {
  colorIndex: number;
  initial?: GoalDraft;
  onSubmit: (g: Goal) => void;
  onCancel: () => void;
}

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function GoalForm({ colorIndex, initial, onSubmit, onCancel }: Props) {
  const { t, lang } = useI18n();
  const presets = t('unitPresets').split(',');
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [total, setTotal] = useState(String(initial?.total ?? 10));
  const [unit, setUnit] = useState(initial?.unit ?? presets[0]);
  const [rest, setRest] = useState<number[]>(initial?.rest ?? [0]);
  const [daily, setDaily] = useState('120');
  const [perUnit, setPerUnit] = useState('20');
  const tr = lang === 'tr';
  const validTime = Number.isInteger(Number(daily)) && Number(daily) >= 5 && Number(daily) <= 720 && Number.isInteger(Number(perUnit)) && Number(perUnit) >= 1 && Number(perUnit) <= 720;
  const [err, setErr] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const dayName = (d: number) => fmtDate(addDays('2023-01-01', d), lang, { weekday: 'short' });

  const toggleDay = (d: number) =>
    setRest((r) => (r.includes(d) ? r.filter((x) => x !== d) : r.length >= 6 ? r : [...r, d]));

  function submit(e: FormEvent) {
    e.preventDefault();
    const today = todayISO();
    const n = name.trim();
    const u = unit.trim();
    const tot = Math.floor(Number(total));
    if (!n) return setErr(t('errName'));
    if (!u) return setErr(t('errUnit'));
    if (!(tot >= 1 && tot <= 5000)) return setErr(t('errTotal'));
    if (!date || date <= today) return setErr(t('errDate'));
    if (date > addDays(today, 730)) return setErr(t('errRange'));
    if (!validTime) return setErr(tr ? "Geçerli çalışma süreleri gir." : "Enter valid study durations.");
    const goal: Goal = {
      id: uid(),
      name: n,
      unit: u,
      total: tot,
      targetDate: date,
      startDate: today,
      restDays: rest,
      color: colorIndex % GOAL_COLORS.length,
      dailyMinutes: Number(daily),
      minutesPerUnit: Number(perUnit),
    };
    if (!rebuildGoal(goal, [], today).tasks.some((x) => x.type === 'study')) return setErr(t('errDays'));
    const load = workload(goal, rebuildGoal(goal, [], today).tasks, today);
    if (load.overloaded && !window.confirm(tr ? `Tahmini ${load.overloaded} gün süre hedefini aşıyor (en yoğun gün ${load.peak} dk). Yine de oluşturulsun mu?` : `Estimated workload exceeds your budget on ${load.overloaded} days (peak ${load.peak} min). Create anyway?`)) return;
    onSubmit(goal);
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center overflow-y-auto bg-ink-950/50 p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={t('newGoal')}
        className="card w-full max-w-md space-y-4 rounded-b-none p-5 shadow-xl sm:rounded-b-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">{t('newGoal')}</h2>
          <button type="button" onClick={onCancel} aria-label={t('close')} className="btn btn-ghost !p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">{t('goalName')}</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('goalNamePh')} maxLength={80} autoFocus />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-sm font-medium">{t('targetDate')}</span>
            <input type="date" className="input" value={date} min={addDays(todayISO(), 1)} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">{t('total')}</span>
            <input type="number" inputMode="numeric" className="input" value={total} min={1} max={5000} onChange={(e) => setTotal(e.target.value)} />
          </label>
        </div>

        <div className="space-y-1.5">
          <label className="block space-y-1">
            <span className="text-sm font-medium">{t('unit')}</span>
            <input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={20} />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button type="button" key={p} onClick={() => setUnit(p)} aria-pressed={unit === p} className={`chip ${unit === p ? 'chip-on' : ''}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1"><span className="text-sm font-medium">{tr ? 'Bu hedefe günlük süre (dk)' : 'Daily time for this goal (min)'}</span><input className="input" type="number" min={5} max={720} required value={daily} onChange={e => setDaily(e.target.value)} /></label>
          <label className="block space-y-1"><span className="text-sm font-medium">{tr ? 'Birim başına süre (dk)' : 'Minutes per unit'}</span><input className="input" type="number" min={1} max={720} required value={perUnit} onChange={e => setPerUnit(e.target.value)} /></label>
        </div>
        <p className="muted text-xs">{tr ? 'Süreler tahminidir. Tekrarlar ilk çalışma süresinin yarısı, genel tekrar günlük hedef kadar hesaplanır. Süre hedefi kesin bir üst sınır değildir.' : 'Estimates only. Reviews use half the initial study time; final reviews use the daily budget. The budget is not a hard limit.'}</p>
        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium">{t('restDays')}</legend>
          <div className="flex flex-wrap gap-1.5">
            {WEEK_ORDER.map((d) => (
              <button type="button" key={d} onClick={() => toggleDay(d)} aria-pressed={rest.includes(d)} className={`chip ${rest.includes(d) ? 'chip-on' : ''}`}>
                {dayName(d)}
              </button>
            ))}
          </div>
        </fieldset>

        {err && (
          <p role="alert" className="rounded-xl bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950/60 dark:text-red-200">
            {err}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCancel} className="btn btn-ghost">
            {t('cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {t('create')}
          </button>
        </div>
      </form>
    </div>
  );
}
