Bakki — YouTube-канал

Многостраничный сайт-визитка и фан-хаб YouTube-канала Bakki (@Bakamoon24). Игры, Nova RP, ROB RUN, хорроры и честные обзоры — без воды.

Сайт: https://bakkiyt.github.io/bakki-site/
YouTube: https://www.youtube.com/@Bakamoon24
Telegram: https://t.me/BakkiYT
Discord: https://discord.gg/mAgJhSRs59

Что внутри:
27 страниц (MPA): главная, видео, shorts, топ, о канале, новости, расписание, поддержать, сотрудничество, сообщество + 404.
Тёмная/светлая тема — системная по умолчанию, запоминается в localStorage.
Плеер YouTube через iframe + плейлист + «Похожие видео».
«Мне повезёт» — случайное видео (исключая текущее).
Shorts — вертикальный плеер прямо на странице.
Топ видео — по просмотрам через YouTube Data API.
Теги и фильтр на странице «Видео», поиск, сортировка.
«Просмотрено» и «Избранное» — в localStorage.
Опрос «Что смотреть дальше?» — в localStorage.
Форма связи через Web3Forms → письмо на почту.
Комментарии через Giscus (GitHub Discussions).
RSS-лента videos.xml для новостей.
PWA: manifest.json, sw.js, иконки 192/512.
SEO: Schema.org (Person, WebSite, ItemList, FAQPage, Organization), Open Graph, sitemap.xml, robots.txt.
Аналитика: Яндекс.Метрика + 5 целей (click_youtube, click_watch_yt, theme_toggle, contact_submit, click_video).
Прогресс чтения — полоса сверху.
Пасхалка — Konami code (↑↑↓↓←→←→BA).

Структура:
bakki-site/
index.html — главная: баннер, профиль, плеер, плейлист, опрос
videos.html — все видео: карточки, теги, поиск, избранное
shorts.html — Shorts с вертикальным плеером
top.html — топ видео по просмотрам
about.html — о канале, оборудование, игры, таймлайн, галерея, FAQ
news.html — новости + комментарии Giscus
schedule.html — расписание
support.html — поддержать канал
collab.html — сотрудничество (реклама, коллаборации)
community.html — сообщество + форма связи
404.html — страница ошибки
manifest.json — PWA-манифест
sw.js — Service Worker (кэш v6)
robots.txt — закрывает ?video= от индексации
sitemap.xml — карта сайта
videos.xml — RSS-лента новостей
assets/icon-192.png
assets/icon-512.png
assets/css/style.css
assets/js/data.js — VIDEOS, POSTS, TIMELINE, GALLERY, EQUIPMENT, PARTNERS...
assets/js/api.js — YouTube Data API (Shorts, Топ)
assets/js/app.js — тема, бургер, форма, аналитика, пасхалка, SW
assets/js/pages.js — логика страниц (initHome, initVideos, initShorts...)

Технологии:
HTML5 / CSS3 / JavaScript (ES Modules) — без фреймворков.
YouTube Data API v3 — Shorts и Топ.
Web3Forms — форма связи → почта.
Giscus — комментарии через GitHub Discussions.
Яндекс.Метрика — аналитика и цели.
PWA — Service Worker + Manifest.
GitHub Pages — хостинг.

Локальный запуск:
Из-за type="module" сайт не работает через file://. Нужен локальный сервер:
python -m http.server 8000
или
npx serve
Открыть: http://localhost:8000

Обновление контента:
Все видео, новости, таймлайн, галерея и партнёры — в assets/js/data.js:
VIDEOS — список видео (id, title, desc, tags).
POSTS — новости.
TIMELINE — история канала.
GALLERY — скриншоты.
EQUIPMENT — оборудование.
FAVORITE_GAMES — любимые игры.
SCHEDULE — расписание.
POLL — опрос на главной.
PARTNERS — партнёры.
После правок:
1. Увеличь версию кэша в sw.js (например, bakki-v61 → bakki-v62).
2. Закоммить и запушь.
3. Сбрось Service Worker в браузере (F12 → Console):
navigator.serviceWorker.getRegistrations().then(r => r.forEach(x => x.unregister()));
caches.keys().then(k => k.forEach(c => caches.delete(c)));
location.reload();

API-ключ YouTube:
Ключ лежит в assets/js/data.js (API_KEY). Он публичный (виден в браузере), но ограничен по HTTP referrers в Google Cloud Console:
https://bakkiyt.github.io/*
https://bakkiyt.github.io/bakki-site/*
http://localhost:8000/*
http://127.0.0.1:5500/*
API restriction: только YouTube Data API v3.

Деплой:
Сайт автоматически публикуется на GitHub Pages из ветки main (папка /). После пуша подожди 1–2 минуты.

Windows-приложение (Electron):
В отдельной папке bakki-desktop собрана Electron-обёртка. Установщик: BakkiBuild/Bakki Setup 1.0.0.exe.
Для Electron Service Worker отключён (!window.bakkiDesktop), т.к. file:// не поддерживает SW.

Лицензия:
MIT
