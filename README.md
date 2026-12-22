Bakki — YouTube-канал

Многостраничный сайт-визитка и фан-хаб YouTube-канала Bakki (@Bakamoon24). Игры, Nova RP, ROB RUN, хорроры и честные обзоры — без воды.

Сайт: https://bakkiyt.github.io/bakki-site/
YouTube: https://www.youtube.com/@Bakamoon24
Telegram: https://t.me/BakkiYT
Discord: https://discord.gg/mAgJhSRs59

Что внутри:
29 страниц (MPA): главная, видео, shorts, топ, о канале, новости, расписание, поддержать, сотрудничество, сообщество, NOVA RP, настройки, профиль, блог, архив стримов, квиз + 404.
Тёмная/светлая тема — системная по умолчанию, запоминается в localStorage.
Два языка (RU/EN) — словарь в assets/js/i18n.js, оба заполнены.
Плеер YouTube через iframe + плейлист + «Похожие видео».
«Мне повезёт» — случайное видео (исключая текущее).
Shorts — вертикальный плеер прямо на странице.
Топ видео — по просмотрам через YouTube Data API.
Теги и фильтр на странице «Видео», поиск, сортировка.
«Просмотрено» и «Избранное» — в localStorage.
Опрос «Что смотреть дальше?» — в localStorage.
Форма связи через Web3Forms → письмо на почту.
Комментарии через Giscus (GitHub Discussions).
RSS-лента videos.xml — генерируется из публичного YouTube Atom-фида, без API-ключа.
NOVA-новости — assets/js/nova-news.json, автообновление по RSS.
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
invite.html — приглашение на NOVA-сервер
nova.html — гайд по старту в NOVA RP
media.html, channel.html — пресс-кит и канал
settings.html — настройки сайта (тема, язык, курсор, анимации)
profile.html — просмотренное, избранное, прогресс
blog.html, streams.html — блог и архив стримов
quiz.html, guess.html, wheel.html — квиз, угадай игру, колесо фортуны
suggest.html, thanks.html, rules.html, contacts.html, about-site.html
admin.html — панель контента (закрыта в robots.txt)
404.html — страница ошибки
manifest.json — PWA-манифест
sw.js — Service Worker (кэш v62)
robots.txt — закрывает ?video=, /admin.html, /404.html
sitemap.xml — карта сайта (27 индексируемых страниц)
videos.xml — RSS-лента видео
assets/icon-192.png, assets/icon-512.png
assets/css/style.css
assets/js/content.js — VIDEOS, POSTS, TIMELINE, GALLERY, PARTNERS
assets/js/data.js — API_KEY, CHANNEL, EQUIPMENT, FAVORITE_GAMES, SCHEDULE, POLL, NOW_PLAYING, BLOG_POSTS, STREAMS, THANKS + реэкспорт из content.js
assets/js/api.js — YouTube Data API (Shorts, Топ)
assets/js/i18n.js — словари ru/en + applyI18n
assets/js/store.js — единый доступ к localStorage
assets/js/app.js — тема, бургер, форма, аналитика, пасхалка, SW
assets/js/pages.js — логика страниц (initHome, initVideos, initShorts...)
assets/js/ui.js — компоненты интерфейса
assets/js/admin.js — логика панели контента
.github/scripts/ — генераторы videos.xml и nova-news.json
.github/workflows/ — автообновление RSS и NOVA-новостей

Технологии:
HTML5 / CSS3 / JavaScript (ES Modules) — без фреймворков.
YouTube Data API v3 — Shorts и Топ.
YouTube Atom-фид — RSS-лента videos.xml (без ключа).
Web3Forms — форма связи → почта.
Giscus — комментарии через GitHub Discussions.
Яндекс.Метрика — аналитика и цели.
PWA — Service Worker + Manifest.
GitHub Pages — хостинг.
GitHub Actions — автогенерация лент.

Локальный запуск:
Из-за type="module" сайт не работает через file://. Нужен локальный сервер:
python -m http.server 8000
или
npx serve
Открыть: http://localhost:8000

Обновление контента:
Видео, новости, таймлайн, галерея и партнёры — в assets/js/content.js:
VIDEOS — список видео (id, title, desc, tags).
POSTS — новости.
TIMELINE — история канала.
GALLERY — скриншоты.
PARTNERS — партнёры.

Оборудование, расписание, опрос, блог, стримы и благодарности — в assets/js/data.js:
EQUIPMENT, FAVORITE_GAMES, SCHEDULE, POLL, NOW_PLAYING, BLOG_POSTS, STREAMS, THANKS.

После правок:
1. Увеличь версию кэша в sw.js (например, bakki-v62 → bakki-v63).
2. Закоммить и запушь.
3. Сбрось Service Worker в браузере (F12 → Console):
navigator.serviceWorker.getRegistrations().then(r => r.forEach(x => x.unregister()));
caches.keys().then(k => k.forEach(c => caches.delete(c)));
location.reload();

API-ключ YouTube:
Ключ лежит только в assets/js/data.js (API_KEY). Он публичный (виден в браузере), но ограничен по HTTP referrers в Google Cloud Console:
https://bakkiyt.github.io/*
https://bakkiyt.github.io/bakki-site/*
http://localhost:8000/*
http://127.0.0.1:5500/*
API restriction: только YouTube Data API v3.

Важно: из-за ограничения по referrers этот ключ НЕ работает из GitHub Actions (там нет Referer-заголовка → 403 Permission denied). Поэтому videos.xml строится из публичного Atom-фида https://www.youtube.com/feeds/videos.xml?channel_id=UCFVnfxEu8tQoxROOVxBKa4A — он не требует ключа.

Деплой:
Сайт автоматически публикуется на GitHub Pages из ветки main (папка /). После пуша подожди 1–2 минуты.

Windows-приложение (Electron):
В отдельной папке bakki-desktop собрана Electron-обёртка. Установщик: BakkiBuild/Bakki Setup 1.0.0.exe.
Для Electron Service Worker отключён (!window.bakkiDesktop), т.к. file:// не поддерживает SW.

Лицензия:
MIT