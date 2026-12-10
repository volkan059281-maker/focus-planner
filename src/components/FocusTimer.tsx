import { useEffect, useRef, useState } from 'react';
import { Check, Coffee, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Goal, Task } from '../types';
import { describeTask, useI18n } from '../i18n';

interface Props {
  task: Task;
  goal: Goal;
  onClose: () => void;
  onComplete: (id: string) => void;
  onSession: (minutes: number) => void;
}

type Phase = 'focus' | 'break';
type Preset = '25' | '50' | 'custom';

function beep() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    [0, 0.25, 0.5].forEach((o) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = 880;
      g.gain.value = 0.08;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(ctx.currentTime + o);
      osc.stop(ctx.currentTime + o + 0.15);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {
    /* ses desteklenmiyor */
  }
}

const clamp = (n: number) => Math.min(180, Math.max(1, Math.floor(n) || 1));
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function FocusTimer({ task, goal, onClose, onComplete, onSession }: Props) {
  const { t } = useI18n();
  const d = describeTask(task, goal, t);

  const [preset, setPreset] = useState<Preset>('25');
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [phase, setPhase] = useState<Phase>('focus');
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState<Phase | null>(null);
  const [done, setDone] = useState(task.done);
  const endAt = useRef(0);
  const sessionRef = useRef(onSession);
  sessionRef.current = onSession;
  const focusRef = useRef(focusMin);
  focusRef.current = focusMin;

  const total = (phase === 'focus' ? focusMin : breakMin) * 60;

  function reset(f = focusMin, b = breakMin, p: Phase = 'focus') {
    setRunning(false);
    setEnded(null);
    setPhase(p);
    setRemaining((p === 'focus' ? f : b) * 60);
  }

  function choose(p: Preset) {
    setPreset(p);
    const f = p === '25' ? 25 : p === '50' ? 50 : focusMin;
    const b = p === '25' ? 5 : p === '50' ? 10 : breakMin;
    setFocusMin(f);
    setBreakMin(b);
    reset(f, b);
  }

  function start() {
    endAt.current = Date.now() + remaining * 1000;
    setEnded(null);
    setRunning(true);
  }

  function complete() {
    onComplete(task.id);
    setDone(true);
  }

  // Zamanı bitiş damgasından hesapla: sekme arka planda olsa da sapma olmaz.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(id);
        setRunning(false);
        setEnded(phase);
        if (phase === 'focus') sessionRef.current(focusRef.current);
        beep();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, phase]);

  useEffect(() => {
    const prev = document.title;
    document.title = running ? `${mmss(remaining)} · ${goal.name}` : prev;
    return () => {
      document.title = prev;
    };
  }, [running, remaining, goal.name]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const R = 88;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - (total > 0 ? remaining / total : 0));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-ink-950/60 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={t('timerTitle')} className="card w-full max-w-sm space-y-5 rounded-b-none p-5 shadow-xl sm:rounded-b-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="muted text-sm">{t('timerTitle')}</p>
            <h2 className="truncate font-display text-lg font-semibold">{d.title}</h2>
            <p className="muted truncate text-sm">{d.detail}</p>
          </div>
          <button onClick={onClose} aria-label={t('close')} className="btn btn-ghost !p-1.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div role="group" className="flex gap-1.5">
          {(['25', '50', 'custom'] as Preset[]).map((p) => (
            <button key={p} onClick={() => choose(p)} aria-pressed={preset === p} className={`chip flex-1 ${preset === p ? 'chip-on' : ''}`}>
              {p === 'custom' ? t('custom') : p === '25' ? '25 / 5' : '50 / 10'}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-sm">{t('focusMin')}</span>
              <input type="number" min={1} max={180} className="input" value={focusMin} onChange={(e) => { const v = clamp(Number(e.target.value)); setFocusMin(v); reset(v, breakMin); }} />
            </label>
            <label className="block space-y-1">
              <span className="text-sm">{t('breakMin')}</span>
              <input type="number" min={1} max={60} className="input" value={breakMin} onChange={(e) => { const v = clamp(Number(e.target.value)); setBreakMin(v); reset(focusMin, v); }} />
            </label>
          </div>
        )}

        <div className="relative mx-auto h-52 w-52">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={R} fill="none" strokeWidth="8" className="stroke-paper-300 dark:stroke-ink-700" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={offset}
              className={phase === 'focus' ? 'stroke-sage-600 dark:stroke-sage-400' : 'stroke-amber-600 dark:stroke-amber-400'}
              style={{ transition: 'stroke-dashoffset 0.25s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-semibold tabular-nums" role="timer" aria-live="off">{mmss(remaining)}</span>
            <span className="muted mt-1 flex items-center gap-1 text-sm">
              {phase === 'break' && <Coffee className="h-4 w-4" />}
              {phase === 'focus' ? t('focusPhase') : t('breakPhase')}
            </span>
          </div>
        </div>

        {ended ? (
          <div className="space-y-3 rounded-xl border border-sage-500/50 bg-sage-300/20 p-4 text-center" role="alert">
            <p className="font-semibold">{ended === 'focus' ? t('timeUp') : t('breakOver')}</p>
            <p className="muted text-sm">{ended === 'focus' ? (done ? t('taskDone') : t('timeUpHint')) : t('breakOverHint')}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {ended === 'focus' ? (
                <>
                  {!done && (
                    <button className="btn btn-primary" onClick={() => { complete(); reset(focusMin, breakMin, 'break'); }}>
                      <Check className="h-4 w-4" />
                      {t('markDone')}
                    </button>
                  )}
                  <button className="btn btn-ghost" onClick={() => reset(focusMin, breakMin, 'break')}>
                    <Coffee className="h-4 w-4" />
                    {t('startBreak')}
                  </button>
                </>
              ) : (
                <button className="btn btn-primary" onClick={() => reset()}>
                  <Play className="h-4 w-4" />
                  {t('newRound')}
                </button>
              )}
              <button className="btn btn-ghost" onClick={onClose}>{t('close')}</button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-center gap-2">
              {running ? (
                <button className="btn btn-primary min-w-28" onClick={() => setRunning(false)}>
                  <Pause className="h-4 w-4" />
                  {t('pause')}
                </button>
              ) : (
                <button className="btn btn-primary min-w-28" onClick={start} disabled={remaining <= 0}>
                  <Play className="h-4 w-4" />
                  {t('start')}
                </button>
              )}
              <button className="btn btn-ghost" onClick={() => reset(focusMin, breakMin, phase)}>
                <RotateCcw className="h-4 w-4" />
                {t('reset')}
              </button>
            </div>
            {!done && (
              <button className="btn btn-ghost w-full" onClick={complete}>
                <Check className="h-4 w-4" />
                {t('markDone')}
              </button>
            )}
            {done && <p className="muted text-center text-sm">{t('taskDone')}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
