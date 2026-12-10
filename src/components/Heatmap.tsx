import { useMemo, useState } from 'react';
import { fmtDate, useI18n } from '../i18n';
import { HEAT_WEEKS, heatCells, levelOf } from '../lib/stats';
import type { DayActivity } from '../lib/stats';

const CELL = 14;
const GAP = 3;
const STEP = CELL + GAP;

/** Tailwind sınıfları (tuval için aynı tonlar lib/stats.ts içindeki HEAT_COLORS'ta). */
export const LEVEL_CLASS = [
  'fill-paper-200 dark:fill-ink-800',
  'fill-emerald-200 dark:fill-emerald-900',
  'fill-emerald-300 dark:fill-emerald-700',
  'fill-emerald-500',
  'fill-emerald-700 dark:fill-emerald-300',
];

interface Props {
  activity: Map<string, DayActivity>;
  today: string;
}

export default function Heatmap({ activity, today }: Props) {
  const { t, lang } = useI18n();
  const cells = useMemo(() => heatCells(today, HEAT_WEEKS), [today]);
  const [hover, setHover] = useState<{ date: string; week: number; x: number; y: number } | null>(null);

  const W = HEAT_WEEKS * STEP - GAP;
  const H = 7 * STEP - GAP;
  const activeDays = cells.filter((c) => !c.future && levelOf(activity.get(c.date)) > 0).length;

  const tip = (date: string) => {
    const a = activity.get(date);
    const info = a && (a.tasks > 0 || a.minutes > 0) ? t('heatTip', { tasks: a.tasks, min: a.minutes }) : t('heatNone');
    return { day: fmtDate(date, lang, { weekday: 'short', day: 'numeric', month: 'long' }), info };
  };

  return (
    <div className="space-y-2">
      <div className="relative" style={{ width: W, height: H }} onMouseLeave={() => setHover(null)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('heatAria', { days: activeDays })}>
          {cells.map((c) => {
            if (c.future) return null;
            const x = c.week * STEP;
            const y = c.day * STEP;
            const isToday = c.date === today;
            return (
              <rect
                key={c.date}
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx={3}
                className={`${LEVEL_CLASS[levelOf(activity.get(c.date))]} ${isToday ? 'stroke-ink-800 dark:stroke-paper-100' : ''}`}
                strokeWidth={isToday ? 1.5 : 0}
                onMouseEnter={() => setHover({ date: c.date, week: c.week, x, y })}
                onClick={() => setHover({ date: c.date, week: c.week, x, y })}
              />
            );
          })}
        </svg>
        {hover && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-ink-800 px-2.5 py-1.5 text-xs text-paper-50 shadow-lg dark:bg-paper-100 dark:text-ink-900"
            style={{
              top: hover.y - 6,
              transform: 'translateY(-100%)',
              ...(hover.week < 4 ? { left: hover.x - 4 } : { right: W - (hover.x + CELL) - 4 }),
            }}
          >
            <p className="font-semibold">{tip(hover.date).day}</p>
            <p>{tip(hover.date).info}</p>
          </div>
        )}
      </div>
      <div className="muted flex items-center justify-end gap-1 text-xs" aria-hidden>
        {t('heatLess')}
        {LEVEL_CLASS.map((cls, i) => (
          <svg key={i} width={CELL} height={CELL}>
            <rect width={CELL} height={CELL} rx={3} className={cls} />
          </svg>
        ))}
        {t('heatMore')}
      </div>
    </div>
  );
}
