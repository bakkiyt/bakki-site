export const I18N = {
  ru: {
    // Навигация
    nav_home: 'Главная',
    nav_videos: 'Видео',
    nav_shorts: 'Shorts',
    nav_top: 'Топ',
    nav_about: 'О канале',
    nav_news: 'Новости',
    nav_schedule: 'Расписание',
    nav_support: 'Поддержать',
    nav_collab: 'Сотрудничество',
    nav_community: 'Сообщество',
    nav_nova: 'NOVA RP',
    nav_tags: 'Теги',
    nav_quiz: 'Квиз',
    nav_profile: 'Профиль',
    nav_suggest: 'Предложить видео',
    nav_settings: 'Настройки',
    nav_guess: 'Угадай игру',
    nav_wheel: 'Колесо фортуны',
    nav_thanks: 'Спасибо',
    nav_rules: 'Правила',
    nav_contacts: 'Контакты',
    nav_about_site: 'О сайте',
    nav_blog: 'Блог',
    nav_streams: 'Архив стримов',
    // Шапка/футер
    subscribe: 'Подписаться',
    theme: 'Сменить тему',
    language: 'Язык / Language',
    search: 'Поиск...',
    lucky: 'Мне повезёт',
    share_fav: 'Поделиться избранным',
    back_to_top: 'Наверх',
    menu: 'Меню',
    // Главная
    hero_now_playing: 'Сейчас играю',
    hero_banner: 'BAKKI',
    hero_subs: 'Подписчиков',
    hero_views: 'Просмотров',
    hero_videos: 'Видео',
    hero_since: 'Год старта',
    section_latest: 'Последнее видео',
    section_playlist: 'Плейлист',
    section_poll: 'Что смотреть дальше?',
    section_comments: 'Комментарии',
    btn_watch_youtube: 'Смотреть на YouTube',
    btn_nova: 'NOVA RP',
    btn_vk: 'ВК',
    btn_discord: 'Discord',
    btn_telegram: 'Telegram',
    // Кнопки
    btn_share: 'Поделиться',
    btn_lucky: 'Мне повезёт',
    btn_copy_link: 'Копировать ссылку',
    btn_export_ics: 'Экспорт в календарь (.ics)',
    // Профиль
    profile_title: 'Мой профиль',
    profile_watched: 'Просмотрено',
    profile_favs: 'В избранном',
    profile_streak: 'Дней подряд',
    profile_percent: 'Канала',
    profile_export: 'Экспорт профиля (JSON)',
    profile_reset: 'Сбросить прогресс',
    // Настройки
    settings_title: 'Настройки сайта',
    settings_theme: 'Тема',
    settings_lang: 'Язык',
    settings_cursor: 'Курсор',
    settings_anim: 'Анимации',
    settings_mini: 'Мини-плеер',
    settings_progress: 'Прогресс просмотра',
    // Разное
    loading: 'Загрузка...',
    empty: 'Пока ничего нет',
    error_load: 'Не удалось загрузить',
  },
  en: {
    nav_home: 'Home',
    nav_videos: 'Videos',
    nav_shorts: 'Shorts',
    nav_top: 'Top',
    nav_about: 'About',
    nav_news: 'News',
    nav_schedule: 'Schedule',
    nav_support: 'Support',
    nav_collab: 'Collaboration',
    nav_community: 'Community',
    nav_nova: 'NOVA RP',
    nav_tags: 'Tags',
    nav_quiz: 'Quiz',
    nav_profile: 'Profile',
    nav_suggest: 'Suggest video',
    nav_settings: 'Settings',
    nav_guess: 'Guess the game',
    nav_wheel: 'Wheel of fortune',
    nav_thanks: 'Thanks',
    nav_rules: 'Rules',
    nav_contacts: 'Contacts',
    nav_about_site: 'About site',
    nav_blog: 'Blog',
    nav_streams: 'Streams archive',
    subscribe: 'Subscribe',
    theme: 'Toggle theme',
    language: 'Language',
    search: 'Search...',
    lucky: "I'm feeling lucky",
    share_fav: 'Share favorites',
    back_to_top: 'Back to top',
    menu: 'Menu',
    hero_now_playing: 'Now playing',
    hero_banner: 'BAKKI',
    hero_subs: 'Subscribers',
    hero_views: 'Views',
    hero_videos: 'Videos',
    hero_since: 'Since',
    section_latest: 'Latest video',
    section_playlist: 'Playlist',
    section_poll: 'What to watch next?',
    section_comments: 'Comments',
    btn_watch_youtube: 'Watch on YouTube',
    btn_nova: 'NOVA RP',
    btn_vk: 'VK',
    btn_discord: 'Discord',
    btn_telegram: 'Telegram',
    btn_share: 'Share',
    btn_lucky: "I'm feeling lucky",
    btn_copy_link: 'Copy link',
    btn_export_ics: 'Export to calendar (.ics)',
    profile_title: 'My profile',
    profile_watched: 'Watched',
    profile_favs: 'Favorites',
    profile_streak: 'Day streak',
    profile_percent: 'Of channel',
    profile_export: 'Export profile (JSON)',
    profile_reset: 'Reset progress',
    settings_title: 'Site settings',
    settings_theme: 'Theme',
    settings_lang: 'Language',
    settings_cursor: 'Cursor',
    settings_anim: 'Animations',
    settings_mini: 'Mini player',
    settings_progress: 'Watch progress',
    loading: 'Loading...',
    empty: 'Nothing here yet',
    error_load: 'Failed to load',
  },
};

export function t(key, lang) {
  const l = (lang === 'en') ? 'en' : 'ru';
  return (I18N[l] && I18N[l][key]) || I18N.ru[key] || key;
}

export function applyI18n(root, lang) {
  const l = (lang === 'en') ? 'en' : 'ru';
  const dict = I18N[l];
  const scope = root || document;
  scope.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = dict[key];
      else el.textContent = dict[key];
    }
  });
  scope.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.dataset.i18nTitle;
    if (dict[key]) el.title = dict[key];
  });
  scope.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.dataset.i18nAria;
    if (dict[key]) el.setAttribute('aria-label', dict[key]);
  });
  document.documentElement.lang = l;
  localStorage.setItem('bakki-lang', l);
}