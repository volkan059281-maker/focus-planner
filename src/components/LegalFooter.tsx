import { useI18n } from '../i18n';

export default function LegalFooter() {
  const { lang } = useI18n();
  const tr = lang === 'tr';
  return (
    <footer className="border-t border-paper-300/70 dark:border-ink-700">
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-8 text-sm">
        <p className="font-display text-lg font-semibold">Tavoryn</p>
        <details className="card p-4">
          <summary className="cursor-pointer font-medium">{tr ? 'Gizlilik ve veri saklama' : 'Privacy and data storage'}</summary>
          <div className="mt-3 space-y-3 leading-relaxed">
            <p>{tr ? 'Tavoryn şu anda ücretsiz ve hesap gerektirmeyen bir çalışma planlama aracıdır. Hedefler, görevler, çalışma oturumları, dil, tema ve ortam sesi tercihleri tarayıcının localStorage alanında saklanır. Uygulama bu plan verilerini kendi sunucusuna göndermez.' : 'Tavoryn is currently a free study planning tool that requires no account. Goals, tasks, study sessions, language, theme and ambient sound preferences are stored in browser localStorage. The application does not send these planning records to its own server.'}</p>
            <p>{tr ? 'Tarayıcı ayarlarından bu siteye ait verileri silebilirsin. Bu işlem çalışma geçmişini ve tercihlerini de siler. Paylaşılan cihazlarda kişisel veya hassas bilgileri hedef adlarına yazmaman önerilir.' : 'You can delete this site’s data in your browser settings. This also deletes study history and preferences. Avoid entering personal or sensitive information in goal names on shared devices.'}</p>
            <p>{tr ? 'Site Cloudflare altyapısında barındırılır. Web Analytics etkin olduğunda ziyaret ve performans ölçümleri Cloudflare tarafından işlenebilir. Barındırma sırasında teknik erişim verileri de işlenebilir. Ayrıntılar için Cloudflare gizlilik politikasına bakabilirsin.' : 'The site is hosted on Cloudflare. When Web Analytics is enabled, visit and performance measurements may be processed by Cloudflare. Technical access data may also be processed during hosting. See Cloudflare’s privacy policy for details.'} {' '}<a className="underline" href="https://www.cloudflare.com/privacypolicy/" rel="noopener noreferrer" target="_blank">Cloudflare</a></p>
          </div>
        </details>
        <details className="card p-4">
          <summary className="cursor-pointer font-medium">{tr ? 'Kullanım koşulları' : 'Terms of use'}</summary>
          <div className="mt-3 space-y-3 leading-relaxed">
            <p>{tr ? 'Tavoryn kişisel çalışma planlamasına yardımcı olur. Önerilen tekrar tarihleri ve planlar genel niteliktedir; sınav başarısı veya belirli bir öğrenme sonucu garanti edilmez.' : 'Tavoryn assists with personal study planning. Suggested review dates and schedules are general guidance and do not guarantee exam success or specific learning outcomes.'}</p>
            <p>{tr ? 'Sınav tarihlerini resmî kaynaklardan doğrula ve planlarının bir kopyasını sakla. Hizmetin özellikleri zaman içinde değişebilir. Uygulamayı hukuka uygun şekilde kullan; başkalarına ait kişisel veya izinsiz içerikleri girme. Bu koşullar kanundan doğan haklarını sınırlamaz.' : 'Verify exam dates with official sources and keep a copy of your plans. Features may change over time. Use the application lawfully and do not enter other people’s personal data or unauthorized content. These terms do not limit your statutory rights.'}</p>
          </div>
        </details>
        <p className="muted text-xs">© {new Date().getFullYear()} Tavoryn</p>
      </div>
    </footer>
  );
}
