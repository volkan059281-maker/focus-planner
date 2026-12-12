import { Award, BookOpen, GraduationCap, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import { TEMPLATES } from '../lib/templates';
import type { Template } from '../lib/templates';

interface Props {
  onSample: () => void;
  onTemplate: (tpl: Template) => void;
}

const ICONS: Record<Template['id'], ReactNode> = {
  yks: <GraduationCap className="h-5 w-5" />,
  kpss: <BookOpen className="h-5 w-5" />,
  ales: <BookOpen className="h-5 w-5" />,
  law: <BookOpen className="h-5 w-5" />,
  exam: <GraduationCap className="h-5 w-5" />,
  book: <BookOpen className="h-5 w-5" />,
  cert: <Award className="h-5 w-5" />,
};

export default function StartPanel({ onSample, onTemplate }: Props) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div className="card p-6 text-center sm:p-8">
        <h2 className="font-display text-2xl font-semibold">{t('startTitle')}</h2>
        <p className="muted mx-auto mt-2 max-w-md text-sm">{t('startHint')}</p>
        <button onClick={onSample} className="btn btn-primary mt-5 !px-5 !py-3 text-base">
          <Sparkles className="h-5 w-5" />
          {t('trySample')}
        </button>
      </div>

      <section className="space-y-2.5" aria-label={t('templates')}>
        <h3 className="text-sm font-semibold">{t('templates')}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => onTemplate(tpl)}
              className="card flex flex-col items-start gap-2 p-4 text-left transition hover:border-sage-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 dark:hover:border-sage-400"
            >
              <span className="text-sage-600 dark:text-sage-400">{ICONS[tpl.id]}</span>
              <span className="font-semibold leading-snug">{t(tpl.title)}</span>
              <span className="muted text-sm">{t(tpl.desc)}</span>
              <span className="muted mt-auto pt-1 text-xs">
                {tpl.total} {t(tpl.unit)} · {t('daysN', { n: tpl.days })}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
