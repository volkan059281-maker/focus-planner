# Odak Planlayıcı / Focus Planner

Tamamen tarayıcıda çalışan (sunucu, API, hesap yok) TR/EN akıllı çalışma planlayıcı.

```bash
npm install
npm run dev      # geliştirme
npm run build    # üretim derlemesi -> dist/
npm run preview
```

Veriler `localStorage` içinde saklanır: `fp.goals`, `fp.tasks`, `fp.sessions` (odak oturumları), `fp.ambient` (ses tercihi), `fp.theme`, `fp.lang`.
