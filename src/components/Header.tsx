import { Moon, Sun, Timer } from 'lucide-react';
import type { Lang, Theme } from '../types';
import { useI18n } from '../i18n';

interface Props {
  theme: Theme;
  lang: Lang;
  onTheme: (t: Theme) => void;
  onLang: (l: Lang) => void;
}

export default function Header({ theme, lang, onTheme, onLang }: Props) {
  const { t } = useI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-paper-300/70 bg-paper-50/90 backdrop-blur dark:border-ink-700 dark:bg-ink-950/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Timer className="h-5 w-5 shrink-0 text-sage-600 dark:text-sage-400" aria-hidden />
          <h1 className="truncate font-display text-xl font-bold tracking-tight">{t('appName')}</h1>
          <span className="muted hidden truncate text-sm md:inline">{t('tagline')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={t('language')} className="flex rounded-xl border border-paper-300 p-0.5 dark:border-ink-700">
            {(['tr', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => onLang(l)}
                aria-pressed={lang === l}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 ${
                  lang === l
                    ? 'bg-ink-800 text-paper-50 dark:bg-paper-100 dark:text-ink-900'
                    : 'text-ink-500 hover:text-ink-800 dark:text-paper-300 dark:hover:text-paper-50'
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={() => onTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={t('theme')}
            title={t('theme')}
            className="btn btn-ghost !p-2"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
