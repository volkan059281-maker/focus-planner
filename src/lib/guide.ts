import type { Lang } from '../types';

export interface GuideContent {
  title: string;
  intro: string;
  steps: { label: string; title: string; text: string }[];
  howTitle: string;
  how: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
}

export const GUIDE: Record<Lang, GuideContent> = {
  tr: {
    title: '3–7–21 Aralıklı Tekrar Tekniği Nasıl Çalışır?',
    intro:
      'Aralıklı tekrar, bir konuyu tek oturumda ezberlemek yerine giderek açılan aralıklarla yeniden gözden geçirme yöntemidir. Bilgi zamanla unutulur; unutmaya yaklaşırken yapılan kısa bir tekrar hafızayı güçlendirir ve bir sonraki tekrarı daha ileriye atmanı sağlar. 3–7–21 bu fikrin sade ve uygulaması kolay bir kalıbıdır: konuyu çalıştıktan 3, 7 ve 21 gün sonra kısa birer tekrar yaparsın.',
    steps: [
      { label: 'Gün 0', title: 'İlk çalışma', text: 'Konuyu ilk kez işler ve odak sayacıyla bitirirsin.' },
      { label: 'Gün 3', title: 'İlk tekrar', text: 'Notlara bakmadan ana fikirleri hatırlamaya çalış, eksikleri işaretle.' },
      { label: 'Gün 7', title: 'İkinci tekrar', text: 'Soru çöz ya da konuyu kendi cümlelerinle anlat.' },
      { label: 'Gün 21', title: 'Kalıcılaştırma', text: 'Bilgiyi uzun süreli hafızada pekiştiren son kısa tekrar.' },
    ],
    howTitle: 'Tavoryn bunu senin için nasıl uygular?',
    how: [
      'Hedef tarihe kadar olan çalışma günlerini hesaplar ve yeni konuları günlere dengeli dağıtır.',
      'Her çalışma bloğu için 3., 7. ve 21. gün tekrarlarını, hedef tarihi aşmayacak ve dinlenme günlerini atlayacak şekilde ekler.',
      'Son 3 çalışma gününü genel tekrar ve denemeye ayırır.',
      'Bir görevi bitirince "Zor / Orta / Kolay" dersin. Zor konuların tekrarları sıklaşır, kolay konuların aralığı hafifçe açılır.',
      'Bir gün aksarsa "Bugünü Ertele / Planı Yeniden Dengele" ile kalan yük hedef tarihe kadar yeniden dağıtılır.',
    ],
    faqTitle: 'Sıkça Sorulan Sorular',
    faq: [
      {
        q: 'Aralıklı tekrar nedir?',
        a: 'Bir konuyu tek seferde ezberlemek yerine giderek uzayan aralıklarla yeniden gözden geçirme yöntemidir. Araştırmalar, aynı çalışma süresinin zamana yayıldığında genellikle daha kalıcı öğrenme sağladığını gösterir (aralık etkisi).',
      },
      {
        q: 'Neden 3, 7 ve 21 gün?',
        a: 'Bu, sınav hazırlığında sık kullanılan pratik bir kalıptır; bilimsel bir sabit değildir. İlk tekrar unutma belirginleşmeden gelir, sonrakiler giderek açılan aralıklarla yapılır. Zorluk geri bildirimiyle aralıklar sana göre uyarlanır.',
      },
      {
        q: 'Bir konuyu zor bulursam ne olur?',
        a: '"Zor" seçersen o konunun kalan tekrarları öne çekilir; ilk tekrar yaklaşık 2 gün sonraya gelir. "Kolay" seçersen aralıklar hafifçe açılır, "Orta" seçersen plan aynen kalır.',
      },
      {
        q: 'Hedef tarihe az kaldıysa tekrarlar nasıl çalışır?',
        a: 'Tekrarlar hiçbir zaman hedef tarihi aşmaz. Son 3 çalışma günü zaten genel tekrar ve denemeye ayrılır.',
      },
      {
        q: 'Verilerim nerede saklanıyor?',
        a: 'Planların, ilerlemen ve tercihlerin yalnızca tarayıcının localStorage alanında tutulur. Hesap gerekmez ve plan verilerin sunucuya gönderilmez. Cloudflare ziyaret ve performans ölçümleri işleyebilir; ayrıntılar için gizlilik ve veri saklama bölümüne bak.',
      },
      {
        q: 'Planımı takvimime aktarabilir miyim?',
        a: 'Evet. "Takvime aktar (.ics)" düğmesi tüm çalışma ve tekrar görevlerini Apple Takvim, Google Takvim ve Outlook ile uyumlu bir dosyaya çevirir.',
      },
    ],
  },
  en: {
    title: 'How Does the 3–7–21 Spaced Repetition Technique Work?',
    intro:
      'Spaced repetition means revisiting a topic at gradually widening intervals instead of cramming it in one session. Knowledge fades over time; a short review just before you forget strengthens memory and lets you push the next review further out. 3–7–21 is a simple, easy-to-follow pattern of that idea: after studying a topic, you do a short review 3, 7 and 21 days later.',
    steps: [
      { label: 'Day 0', title: 'First study', text: 'You work through the topic for the first time and finish it with a focus session.' },
      { label: 'Day 3', title: 'First review', text: 'Recall the key ideas without looking at your notes, then mark the gaps.' },
      { label: 'Day 7', title: 'Second review', text: 'Solve practice questions or explain the topic in your own words.' },
      { label: 'Day 21', title: 'Consolidation', text: 'A last short review that reinforces the knowledge in long-term memory.' },
    ],
    howTitle: 'How does Tavoryn apply this for you?',
    how: [
      'It counts the study days up to your target date and spreads new topics evenly across them.',
      'For every study block it adds day-3, day-7 and day-21 reviews, never past the target date and skipping your rest days.',
      'It reserves the last 3 study days for a final review and mock exam.',
      'When you finish a task you rate it Hard, Medium or Easy. Reviews of hard topics come sooner, and easy topics get slightly wider gaps.',
      'If a day goes wrong, "Postpone Today / Rebalance Plan" redistributes the remaining load up to the target date.',
    ],
    faqTitle: 'Frequently Asked Questions',
    faq: [
      {
        q: 'What is spaced repetition?',
        a: 'It is a method of reviewing a topic at gradually increasing intervals instead of memorizing it in one go. Research on the spacing effect suggests that spreading the same study time over days usually leads to longer-lasting learning.',
      },
      {
        q: 'Why 3, 7 and 21 days?',
        a: 'It is a practical pattern commonly used for exam preparation, not a scientific constant. The first review arrives before forgetting sets in, and the next ones follow at widening gaps. Difficulty feedback adapts the intervals to you.',
      },
      {
        q: 'What happens if I find a topic hard?',
        a: 'If you choose Hard, the remaining reviews of that topic are pulled closer; the first one lands about 2 days later. Easy stretches the gaps slightly, and Medium keeps the plan as it is.',
      },
      {
        q: 'How do reviews work when the target date is close?',
        a: 'Reviews never go past the target date. The last 3 study days are already set aside for a final review and mock exam.',
      },
      {
        q: 'Where is my data stored?',
        a: 'Your plans, progress and preferences are kept only in your browser\'s localStorage. No account is needed and your plan data is not sent to a server. Cloudflare may process visit and performance measurements; see the privacy and data storage section.',
      },
      {
        q: 'Can I export my plan to my calendar?',
        a: 'Yes. The "Export to calendar (.ics)" button turns all study and review tasks into a file compatible with Apple Calendar, Google Calendar and Outlook.',
      },
    ],
  },
};
