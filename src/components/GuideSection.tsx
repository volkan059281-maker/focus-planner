import { useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useI18n } from '../i18n';
import { GUIDE } from '../lib/guide';

export default function GuideSection() {
  const { t, lang } = useI18n();
  const g = GUIDE[lang];

  // Görünen SSS içeriğiyle birebir uyumlu FAQPage yapısal verisi (dile göre güncellenir).
  useEffect(() => {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'faq-jsonld';
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: g.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [g]);

  return (
    <section aria-label={t('guideLabel')} className="border-t border-paper-300/70 dark:border-ink-700">
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <article className="space-y-5">
          <h2 className="font-display text-2xl font-semibold leading-snug">{g.title}</h2>
          <p className="leading-relaxed">{g.intro}</p>
          <ol className="grid gap-3 sm:grid-cols-4">
            {g.steps.map((s) => (
              <li key={s.label} className="card space-y-1 p-3">
                <p className="text-sm font-semibold text-sage-700 dark:text-sage-300">{s.label}</p>
                <p className="font-medium">{s.title}</p>
                <p className="muted text-sm">{s.text}</p>
              </li>
            ))}
          </ol>
        </article>

        <article className="space-y-3">
          <h3 className="font-display text-xl font-semibold">{g.howTitle}</h3>
          <ul className="list-disc space-y-1.5 pl-5 leading-relaxed marker:text-sage-600 dark:marker:text-sage-400">
            {g.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </article>

        <article className="space-y-3">
          <h3 className="font-display text-xl font-semibold">{g.faqTitle}</h3>
          <div className="space-y-2">
            {g.faq.map((f) => (
              <details key={f.q} className="card group px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500">
                  {f.q}
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="muted mt-2 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </article>

        <p className="muted text-center text-sm">
          {t('appName')} · {t('footerNote')}
        </p>
      </div>
    </section>
  );
}
