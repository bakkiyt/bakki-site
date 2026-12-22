// ui.js — единый компонент шапки и подвала.
export const NAV_ITEMS = [
  { page: 'videos',    href: 'videos.html',    label: 'Видео' },
  { page: 'shorts',    href: 'shorts.html',    label: 'Shorts' },
  { page: 'top',       href: 'top.html',       label: 'Топ' },
  { page: 'about',     href: 'about.html',     label: 'О канале' },
  { page: 'news',      href: 'news.html',      label: 'Новости' },
  { page: 'schedule',  href: 'schedule.html',  label: 'Расписание' },
  { page: 'support',   href: 'support.html',   label: 'Поддержать' },
  { page: 'collab',    href: 'collab.html',    label: 'Сотрудничество' },
  { page: 'nova', href: 'nova.html', label: 'NOVA RP' },
  { page: 'quiz', href: 'quiz.html', label: 'Квиз' },
  { page: 'profile', href: 'profile.html', label: 'Профиль' },
  { page: 'settings', href: 'settings.html', label: 'Настройки' },
  { page: 'guess', href: 'guess.html', label: 'Угадай игру' },
  { page: 'wheel', href: 'wheel.html', label: 'Колесо фортуны' },
  { page: 'thanks', href: 'thanks.html', label: 'Спасибо' },
  { page: 'rules', href: 'rules.html', label: 'Правила' },
  { page: 'contacts', href: 'contacts.html', label: 'Контакты' },
  { page: 'about-site', href: 'about-site.html', label: 'О сайте' },
   { page: 'settings', href: 'settings.html', label: 'Настройки' },
   { page: 'profile', href: 'profile.html', label: 'Профиль' },
   { page: 'tags', href: 'tags.html', label: 'Теги' },
  { page: 'suggest', href: 'suggest.html', label: 'Предложить видео' },
   { page: 'community', href: 'community.html', label: 'Сообщество' },
];

export const SOCIAL = [
  { label: 'YouTube', href: 'https://www.youtube.com/@Bakamoon24' },
  { label: 'NOVA RP', href: 'https://novarp.ru/BAKKI' },
  { label: 'ВК',      href: 'https://vk.com/bakamoon' },
  { label: 'Discord', href: 'https://discord.gg/mAgJhSRs59' },
  { label: 'Telegram', href: 'https://t.me/BakkiYT' },
  { label: 'Гайд NOVA', href: 'nova.html' },
];

export const YOUTUBE_URL = 'https://www.youtube.com/@Bakamoon24';

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

export function renderShell() {
  const page = document.body.dataset.page || '';

  const header = document.getElementById('site-header');
  if (header) {
    const links = NAV_ITEMS.map(n =>
      `<a class="nav-link${n.page === page ? ' active' : ''}" href="${n.href}"${n.page === page ? ' aria-current="page"' : ''}>${escapeHtml(n.label)}</a>`
    ).join('');
    const mobileLinks = NAV_ITEMS.map(n =>
      `<a href="${n.href}"${n.page === page ? ' aria-current="page"' : ''}>${escapeHtml(n.label)}</a>`
    ).join('');
    header.innerHTML = `
      <header>
        <div class="nav">
          <a class="logo" href="index.html"><span class="logo-mark">B</span>BAKKI</a>
          <nav class="nav-links" aria-label="Основная навигация">${links}</nav>
          <div class="header-actions">
            <button class="theme-btn" id="themeBtn" type="button" aria-label="Сменить тему" title="Сменить тему">&#9790;</button>
            <button class="burger" id="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="mobileMenu">&#9776;</button>
            <a href="${YOUTUBE_URL}" target="_blank" rel="noopener" class="btn">Подписаться</a>
          </div>
        </div>
        <nav class="mobile-menu" id="mobileMenu" aria-label="Мобильное меню">${mobileLinks}</nav>
      </header>`;
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    const socialLinks = SOCIAL.map(s =>
      `<a href="${s.href}" target="_blank" rel="noopener">${escapeHtml(s.label)}</a>`
    ).join('');
    footer.innerHTML = `
      <footer>
        <div class="f-logo">BAKKI</div>
        <p>&copy; 2026 Bakki &middot; <a href="${YOUTUBE_URL}" target="_blank" rel="noopener">@Bakamoon24</a></p>
        <div class="footer-links">${socialLinks}</div>
      </footer>`;
  }

  if (!document.querySelector('.skip-link')) {
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#main';
    skip.textContent = 'Перейти к содержимому';
    document.body.prepend(skip);
  }

  if (!document.getElementById('scrollTop')) {
    const st = document.createElement('button');
    st.className = 'scroll-top';
    st.id = 'scrollTop';
    st.type = 'button';
    st.setAttribute('aria-label', 'Наверх');
    st.innerHTML = '<span aria-hidden="true">&#8593;</span>';
    document.body.appendChild(st);
  }
}
/* ===== BACK TO TOP ===== */
function initBackToTop() {
  if (document.getElementById('backToTop')) return;
  const btn = document.createElement('button');
  btn.id = 'backToTop';
  btn.className = 'back-to-top';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Наверх');
  btn.innerHTML = '↑';
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBackToTop);
} else {
  initBackToTop();
}
/* ===== GLOBAL SEARCH ===== */
function initGlobalSearch() {
  const actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('siteSearch')) return;
  const wrap = document.createElement('div');
  wrap.className = 'search-wrap';
  wrap.innerHTML = `
    <input id="siteSearch" class="search-input" type="search"
      placeholder="Поиск..." aria-label="Поиск по сайту" autocomplete="off">
    <div id="searchResults" class="search-results" hidden></div>
  `;
  actions.insertBefore(wrap, actions.firstChild);
  const input = wrap.querySelector('#siteSearch');
  const results = wrap.querySelector('#searchResults');

  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { results.hidden = true; results.innerHTML = ''; return; }
      results.hidden = false;
      results.innerHTML = '<div class="search-empty">Ищем...</div>';
      try {
        const data = await import('./data.js');
        const items = [];
        (data.VIDEOS || []).forEach(v => items.push({ title: v.title, url: `videos.html?video=${v.id}`, type: 'Видео' }));
        (data.POSTS || []).forEach(p => items.push({ title: p.title, url: 'news.html', type: 'Новость' }));
        (data.TIMELINE || []).forEach(t => items.push({ title: t.title || t.text || '', url: 'about.html', type: 'Таймлайн' }));
        const found = items.filter(i => (i.title || '').toLowerCase().includes(q)).slice(0, 8);
        if (!found.length) { results.innerHTML = '<div class="search-empty">Ничего не найдено</div>'; return; }
        results.innerHTML = found.map(i => `
          <a class="search-item" href="${i.url}">
            <span class="search-type">${i.type}</span>
            <span class="search-title">${i.title}</span>
          </a>
        `).join('');
      } catch (e) {
        results.innerHTML = '<div class="search-empty">Ошибка поиска</div>';
      }
    }, 200);
  });
  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) results.hidden = true;
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGlobalSearch);
} else {
  initGlobalSearch();
}
/* ===== BREADCRUMBS ===== */
const BREADCRUMB_MAP = {
  videos:   [{ label: 'Видео', href: 'videos.html' }],
  shorts:   [{ label: 'Shorts', href: 'shorts.html' }],
  top:      [{ label: 'Топ видео', href: 'top.html' }],
  about:    [{ label: 'О канале', href: 'about.html' }],
  news:     [{ label: 'Новости', href: 'news.html' }],
  schedule: [{ label: 'Расписание', href: 'schedule.html' }],
  support:  [{ label: 'Поддержать', href: 'support.html' }],
  collab:   [{ label: 'Сотрудничество', href: 'collab.html' }],
  community:[{ label: 'Сообщество', href: 'community.html' }],
  guess: [{ label: 'Угадай игру', href: 'guess.html' }],
  wheel: [{ label: 'Колесо фортуны', href: 'wheel.html' }],
  thanks: [{ label: 'Спасибо', href: 'thanks.html' }],
  rules: [{ label: 'Правила', href: 'rules.html' }],
  contacts: [{ label: 'Контакты', href: 'contacts.html' }],
  'about-site': [{ label: 'О сайте', href: 'about-site.html' }],
   community:[{ label: 'Сообщество', href: 'community.html' }],
  nova:     [{ label: 'NOVA RP', href: 'nova.html' }],
  invite:   [{ label: 'Приглашение', href: 'invite.html' }],
  '404':    [{ label: '404', href: '404.html' }],
};

function initBreadcrumbs() {
  const main = document.getElementById('main');
  if (!main) return;
  const page = document.body.dataset.page;
  if (!page || page === 'home' || page === 'index') return;
  const crumbs = BREADCRUMB_MAP[page];
  if (!crumbs) return;
  if (main.querySelector('.breadcrumbs')) return;

  const nav = document.createElement('nav');
  nav.className = 'breadcrumbs';
  nav.setAttribute('aria-label', 'Хлебные крошки');
  const home = `<a href="index.html">Главная</a>`;
  const rest = crumbs.map(c =>
    c.href === window.location.pathname.split('/').pop()
      ? `<span>${c.label}</span>`
      : `<a href="${c.href}">${c.label}</a>`
  ).join('<span class="bc-sep">/</span>');
  nav.innerHTML = home + (rest ? '<span class="bc-sep">/</span>' + rest : '');
  main.insertBefore(nav, main.firstChild);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBreadcrumbs);
} else {
  initBreadcrumbs();
}
/* ===== LIGHTBOX ===== */
function initLightbox() {
  if (document.getElementById('lightbox')) return;
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.className = 'lightbox';
  lb.innerHTML = `
    <button class="lb-close" aria-label="Закрыть">×</button>
    <img class="lb-img" src="" alt="">
  `;
  document.body.appendChild(lb);
  const img = lb.querySelector('.lb-img');
  const close = lb.querySelector('.lb-close');

  function open(src) {
    img.src = src;
    lb.classList.add('open');
    document.body.classList.add('lb-open');
  }
  function closeLb() {
    lb.classList.remove('open');
    document.body.classList.remove('lb-open');
    img.src = '';
  }
  close.addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('.gallery img, .gallery-item img, [data-lightbox]');
    if (el) { e.preventDefault(); open(el.dataset.lightbox || el.src); }
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLightbox);
} else {
  initLightbox();
}
/* ===== LUCKY BUTTON ===== */
function initLuckyButton() {
  const actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('luckyBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'luckyBtn';
  btn.className = 'theme-btn';
  btn.type = 'button';
  btn.title = 'Мне повезёт';
  btn.setAttribute('aria-label', 'Случайное видео');
  btn.innerHTML = '🎲';
  btn.addEventListener('click', async () => {
    try {
      const data = await import('./data.js');
      const vids = data.VIDEOS || [];
      if (!vids.length) return;
      const current = new URLSearchParams(location.search).get('video');
      const pool = vids.filter(v => v.id !== current);
      const pick = pool[Math.floor(Math.random() * pool.length)] || vids[0];
      window.location.href = `videos.html?video=${pick.id}`;
    } catch (e) {}
  });
  actions.insertBefore(btn, actions.firstChild);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLuckyButton);
} else {
  initLuckyButton();
}
/* ===== AUTO THEME BY TIME ===== */
function initAutoTheme() {
  const saved = localStorage.getItem('bakki-theme');
  if (saved === 'dark' || saved === 'light') return; // пользователь выбрал вручную
  const hour = new Date().getHours();
  const isNight = hour >= 20 || hour < 8;
  document.body.classList.toggle('light', !isNight);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAutoTheme);
} else {
  initAutoTheme();
}
/* ===== SHARE FAVORITES ===== */
function initShareFavorites() {
  const params = new URLSearchParams(location.search);
  const favParam = params.get('fav');
  if (favParam) {
    const ids = favParam.split(',').filter(Boolean);
    if (ids.length) {
      try {
        localStorage.setItem('bakki-favorites', JSON.stringify(ids));
        if (typeof showToast === 'function') showToast('Избранное загружено');
      } catch (e) {}
    }
  }
  const actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('shareFavBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'shareFavBtn';
  btn.className = 'theme-btn';
  btn.type = 'button';
  btn.title = 'Поделиться избранным';
  btn.setAttribute('aria-label', 'Поделиться избранным');
  btn.innerHTML = '★';
  btn.addEventListener('click', async () => {
    try {
      const favs = JSON.parse(localStorage.getItem('bakki-favorites') || '[]');
      if (!favs.length) {
        if (typeof showToast === 'function') showToast('Избранное пустое');
        return;
      }
      const url = `${location.origin}${location.pathname}?fav=${favs.join(',')}`;
      await navigator.clipboard.writeText(url);
      if (typeof showToast === 'function') showToast('Ссылка на избранное скопирована');
    } catch (e) {}
  });
  actions.insertBefore(btn, actions.firstChild);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShareFavorites);
} else {
  initShareFavorites();
}
/* ===== REVEAL ON SCROLL ===== */
function initReveal() {
  const els = document.querySelectorAll('.news-card, .video-card, .similar-card, .week-day, .error-pop-card, .support-box');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('revealed'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReveal);
} else {
  initReveal();
}
/* ===== READING PROGRESS ===== */
function initReadProgress() {
  const page = document.body.dataset.page;
  if (!['news', 'about', 'nova', 'invite'].includes(page)) return;
  if (document.getElementById('readProgress')) return;
  const bar = document.createElement('div');
  bar.id = 'readProgress';
  bar.className = 'read-progress';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReadProgress);
} else {
  initReadProgress();
}
/* ===== ANIMATED COUNTERS ===== */
function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const dur = 900;
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  els.forEach(el => io.observe(el));
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCounters);
} else {
  initCounters();
}
/* ===== MOBILE BOTTOM NAV ===== */
function initBottomNav() {
  if (window.innerWidth > 800) return;
  if (document.getElementById('bottomNav')) return;
  const page = document.body.dataset.page || 'home';
  const items = [
    { page: 'home', href: 'index.html', label: 'Главная', icon: '⌂' },
    { page: 'videos', href: 'videos.html', label: 'Видео', icon: '▶' },
    { page: 'shorts', href: 'shorts.html', label: 'Shorts', icon: '⚡' },
    { page: 'top', href: 'top.html', label: 'Топ', icon: '★' },
  ];
  const nav = document.createElement('nav');
  nav.id = 'bottomNav';
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'Мобильная навигация');
  nav.innerHTML = items.map(i => `
    <a href="${i.href}" class="bn-item ${page === i.page ? 'active' : ''}">
      <span class="bn-icon">${i.icon}</span>
      <span class="bn-label">${i.label}</span>
    </a>
  `).join('') + `
    <button class="bn-item" type="button" id="bnMenu">
      <span class="bn-icon">☰</span>
      <span class="bn-label">Меню</span>
    </button>
  `;
  document.body.appendChild(nav);
  nav.querySelector('#bnMenu')?.addEventListener('click', () => {
    document.querySelector('.burger')?.click();
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBottomNav);
} else {
  initBottomNav();
}
/* ===== HOVER PREVIEW ===== */
function initHoverPreview() {
  if (window.matchMedia('(hover: none)').matches) return;
  document.addEventListener('mouseover', (e) => {
    const card = e.target.closest('[data-video-id]');
    if (!card || card.dataset.previewing) return;
    const id = card.dataset.videoId;
    if (!id) return;
    card.dataset.previewing = '1';
    const img = card.querySelector('img');
    if (!img) return;
    const oldSrc = img.src;
    const timer = setTimeout(() => {
      img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      img.dataset.orig = oldSrc;
    }, 400);
    card.addEventListener('mouseleave', () => {
      clearTimeout(timer);
      if (img.dataset.orig) { img.src = img.dataset.orig; delete img.dataset.orig; }
      delete card.dataset.previewing;
    }, { once: true });
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHoverPreview);
} else {
  initHoverPreview();
}

/* ===== PARALLAX BANNER ===== */
function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const banner = document.querySelector('.banner');
  if (!banner) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(window.scrollY, 400);
      banner.style.transform = `translateY(${y * 0.12}px)`;
      ticking = false;
    });
  }, { passive: true });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParallax);
} else {
  initParallax();
}
/* ===== BREADCRUMBLIST SCHEMA ===== */
function injectBreadcrumbSchema() {
  const page = document.body.dataset.page;
  const map = {
    videos: 'Видео', shorts: 'Shorts', top: 'Топ видео',
    about: 'О канале', news: 'Новости', schedule: 'Расписание',
    support: 'Поддержать', collab: 'Сотрудничество',
    community: 'Сообщество', nova: 'NOVA RP', invite: 'Приглашение',
  };
  if (!page || !map[page]) return;
  const old = document.getElementById('breadcrumbSchema');
  if (old) old.remove();
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'breadcrumbSchema';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://bakkiyt.github.io/bakki-site/' },
      { '@type': 'ListItem', position: 2, name: map[page], item: `https://bakkiyt.github.io/bakki-site/${page}.html` },
    ],
  });
  document.head.appendChild(script);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectBreadcrumbSchema);
} else {
  injectBreadcrumbSchema();
}
/* ===== ERROR LOGGING ===== */
function initErrorLogging() {
  window.addEventListener('error', (e) => {
    try {
      if (window.ym && typeof window.ym === 'function') {
        window.ym(0, 'reachGoal', 'js_error', {
          message: (e.message || '').slice(0, 200),
          source: (e.filename || '').split('/').pop(),
          line: e.lineno,
        });
      }
      console.warn('[Bakki error]', e.message, e.filename, e.lineno);
    } catch (_) {}
  });
  window.addEventListener('unhandledrejection', (e) => {
    try {
      if (window.ym && typeof window.ym === 'function') {
        window.ym(0, 'reachGoal', 'js_rejection', {
          reason: String(e.reason || '').slice(0, 200),
        });
      }
    } catch (_) {}
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initErrorLogging);
} else {
  initErrorLogging();
}
/* ===== ACHIEVEMENTS ===== */
const ACHIEVEMENTS = [
  { id: 'first', label: 'Первый шаг', need: 1, icon: '🌱' },
  { id: 'ten', label: '10 видео', need: 10, icon: '🎬' },
  { id: 'quarter', label: '25 видео', need: 25, icon: '🔥' },
  { id: 'half', label: '50 видео', need: 50, icon: '💎' },
  { id: 'all', label: 'Все видео', need: 9999, icon: '👑' },
];
function initAchievements() {
  let watched = [];
  try { watched = JSON.parse(localStorage.getItem('bakki-watched') || '[]'); } catch (e) {}
  const count = watched.length;
  const unlocked = ACHIEVEMENTS.filter(a => count >= a.need);
  const newOnes = unlocked.filter(a => !localStorage.getItem('bakki-ach-' + a.id));
  newOnes.forEach(a => {
    localStorage.setItem('bakki-ach-' + a.id, '1');
    if (typeof showToast === 'function') showToast(`🏆 Достижение: ${a.label}`);
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAchievements);
} else {
  initAchievements();
}
/* ===== STREAK ===== */
function initStreak() {
  const today = new Date().toDateString();
  const last = localStorage.getItem('bakki-last-visit');
  let streak = parseInt(localStorage.getItem('bakki-streak') || '0', 10);
  if (last === today) return;
  if (last) {
    const diff = (new Date(today) - new Date(last)) / 86400000;
    streak = diff === 1 ? streak + 1 : 1;
  } else {
    streak = 1;
  }
  localStorage.setItem('bakki-last-visit', today);
  localStorage.setItem('bakki-streak', String(streak));
  if (streak > 1 && typeof showToast === 'function') {
    showToast(`🔥 Стрик: ${streak} дней подряд!`);
  }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStreak);
} else {
  initStreak();
}
/* ===== FAST CURSOR ===== */
function initFastCursor() {
  if (window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'fast-cursor';
  document.body.appendChild(dot);
  let raf = null;
  let x = 0, y = 0;
  function apply() {
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    raf = null;
  }
  document.addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    dot.classList.toggle('hover', !!e.target.closest('a, button, .chip, .playlist-item, .video-card'));
  });
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFastCursor);
} else {
  initFastCursor();
}
/* ===== WATCH LATER ===== */
function initWatchLater() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-watch-later]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.watchLater;
    if (!id) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem('bakki-watch-later') || '[]'); } catch (_) {}
    const idx = list.indexOf(id);
    if (idx >= 0) { list.splice(idx, 1); btn.classList.remove('active'); }
    else { list.push(id); btn.classList.add('active'); }
    localStorage.setItem('bakki-watch-later', JSON.stringify(list));
    if (typeof showToast === 'function') showToast(idx >= 0 ? 'Убрано из «Смотреть позже»' : 'Добавлено в «Смотреть позже»');
  });
  document.querySelectorAll('[data-watch-later]').forEach(btn => {
    try {
      const list = JSON.parse(localStorage.getItem('bakki-watch-later') || '[]');
      if (list.includes(btn.dataset.watchLater)) btn.classList.add('active');
    } catch (_) {}
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWatchLater);
} else {
  initWatchLater();
}
/* ===== MINI PLAYER ===== */
function initMiniPlayer() {
  if (document.body.dataset.page !== 'videos') return;
  const frame = document.querySelector('.player-frame, #playerFrame');
  if (!frame) return;
  if (document.getElementById('miniPlayer')) return;

  const mini = document.createElement('div');
  mini.id = 'miniPlayer';
  mini.className = 'mini-player';
  mini.innerHTML = '<div class="mini-frame"></div><button class="mini-close" aria-label="Закрыть">×</button>';
  document.body.appendChild(mini);

  let visible = false;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        if (visible) { mini.classList.remove('visible'); visible = false; }
      } else if (!visible) {
        const iframe = frame.querySelector('iframe');
        if (iframe) {
          mini.querySelector('.mini-frame').innerHTML = '';
          mini.querySelector('.mini-frame').appendChild(iframe.cloneNode(true));
          mini.classList.add('visible');
          visible = true;
        }
      }
    });
  }, { threshold: 0.2 });
  io.observe(frame);

  mini.querySelector('.mini-close')?.addEventListener('click', () => {
    mini.classList.remove('visible');
    visible = false;
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMiniPlayer);
} else {
  initMiniPlayer();
}
/* ===== COMMAND PALETTE ===== */
function initCommandPalette() {
  if (document.getElementById('cmdPalette')) return;
  const palette = document.createElement('div');
  palette.id = 'cmdPalette';
  palette.className = 'cmd-palette';
  palette.innerHTML = `
    <div class="cmd-box">
      <input id="cmdInput" type="text" placeholder="Перейти к разделу или поиск..." autocomplete="off">
      <div id="cmdResults" class="cmd-results"></div>
    </div>
  `;
  document.body.appendChild(palette);
  const input = palette.querySelector('#cmdInput');
  const results = palette.querySelector('#cmdResults');

  const commands = [
    { label: 'Главная', href: 'index.html' },
    { label: 'Видео', href: 'videos.html' },
    { label: 'Shorts', href: 'shorts.html' },
    { label: 'Топ видео', href: 'top.html' },
    { label: 'О канале', href: 'about.html' },
    { label: 'Новости', href: 'news.html' },
    { label: 'Расписание', href: 'schedule.html' },
    { label: 'Поддержать', href: 'support.html' },
    { label: 'Сотрудничество', href: 'collab.html' },
    { label: 'Сообщество', href: 'community.html' },
    { label: 'NOVA RP', href: 'nova.html' },
    { label: 'Приглашение', href: 'invite.html' },
    { label: 'Теги', href: 'tags.html' },
    { label: 'Предложить видео', href: 'suggest.html' },
    { label: 'Квиз', href: 'quiz.html' },
    { label: 'Профиль', href: 'profile.html' },
    { label: 'Настройки', href: 'settings.html' },
    { label: 'Угадай игру', href: 'guess.html' },
    { label: 'Колесо фортуны', href: 'wheel.html' },
    { label: 'Спасибо', href: 'thanks.html' },
    { label: 'Правила', href: 'rules.html' },
    { label: 'Контакты', href: 'contacts.html' },
    { label: 'О сайте', href: 'about-site.html' },
   { label: 'Настройки', href: 'settings.html' },
   { label: 'Профиль', href: 'profile.html' },
    { label: 'Блог', href: 'blog.html' },
    { label: 'Архив стримов', href: 'streams.html' },
  ];

  function render(list) {
    results.innerHTML = list.map(c => `
      <a class="cmd-item" href="${c.href}">${c.label}</a>
    `).join('');
  }
  render(commands);

  function open() { palette.classList.add('open'); input.value = ''; render(commands); input.focus(); }
  function close() { palette.classList.remove('open'); }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); open();
    }
    if (e.key === 'Escape') close();
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) close(); });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const filtered = commands.filter(c => c.label.toLowerCase().includes(q));
    render(filtered);
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCommandPalette);
} else {
  initCommandPalette();
}
/* ===== LANGUAGE SWITCHER ===== */
const I18N = {
  ru: {
    home: 'Главная', videos: 'Видео', shorts: 'Shorts', top: 'Топ',
    about: 'О канале', news: 'Новости', schedule: 'Расписание',
    support: 'Поддержать', collab: 'Сотрудничество', community: 'Сообщество',
    search: 'Поиск...', lucky: 'Мне повезёт', backToTop: 'Наверх',
  },
  en: {
    home: 'Home', videos: 'Videos', shorts: 'Shorts', top: 'Top',
    about: 'About', news: 'News', schedule: 'Schedule',
    support: 'Support', collab: 'Collaboration', community: 'Community',
    search: 'Search...', lucky: "I'm feeling lucky", backToTop: 'Back to top',
  },
};
function initLangSwitcher() {
  const actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('langBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'langBtn';
  btn.className = 'theme-btn';
  btn.type = 'button';
  btn.title = 'Язык / Language';
  btn.textContent = localStorage.getItem('bakki-lang') === 'en' ? 'EN' : 'RU';
  btn.addEventListener('click', () => {
    const cur = localStorage.getItem('bakki-lang') === 'en' ? 'en' : 'ru';
    const next = cur === 'ru' ? 'en' : 'ru';
    localStorage.setItem('bakki-lang', next);
    btn.textContent = next.toUpperCase();
    applyLang(next);
  });
  actions.insertBefore(btn, actions.firstChild);
  const saved = localStorage.getItem('bakki-lang') === 'en' ? 'en' : 'ru';
  if (saved === 'en') applyLang('en');
}
function applyLang(lang) {
  const dict = I18N[lang] || I18N.ru;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  document.documentElement.lang = lang;
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLangSwitcher);
} else {
  initLangSwitcher();
}
/* ===== HEADER EXTRAS (после renderShell) ===== */
function initHeaderExtras() {
  const actions = document.querySelector('.header-actions');
  if (!actions) return;
  if (!document.getElementById('luckyBtn')) {
    const lucky = document.createElement('button');
    lucky.id = 'luckyBtn';
    lucky.className = 'theme-btn';
    lucky.type = 'button';
    lucky.title = 'Мне повезёт';
    lucky.setAttribute('aria-label', 'Случайное видео');
    lucky.innerHTML = '🎲';
    lucky.addEventListener('click', async () => {
      try {
        const data = await import('./data.js');
        const vids = data.VIDEOS || [];
        if (!vids.length) return;
        const current = new URLSearchParams(location.search).get('video');
        const pool = vids.filter(v => v.id !== current);
        const pick = pool[Math.floor(Math.random() * pool.length)] || vids[0];
        window.location.href = `videos.html?video=${pick.id}`;
      } catch (e) {}
    });
    actions.insertBefore(lucky, actions.firstChild);
  }
  if (!document.getElementById('shareFavBtn')) {
    const fav = document.createElement('button');
    fav.id = 'shareFavBtn';
    fav.className = 'theme-btn';
    fav.type = 'button';
    fav.title = 'Поделиться избранным';
    fav.setAttribute('aria-label', 'Поделиться избранным');
    fav.innerHTML = '★';
    fav.addEventListener('click', async () => {
      try {
        const favs = JSON.parse(localStorage.getItem('bakki-favorites') || '[]');
        if (!favs.length) { if (typeof showToast === 'function') showToast('Избранное пустое'); return; }
        const url = `${location.origin}${location.pathname}?fav=${favs.join(',')}`;
        await navigator.clipboard.writeText(url);
        if (typeof showToast === 'function') showToast('Ссылка на избранное скопирована');
      } catch (e) {}
    });
    actions.insertBefore(fav, actions.firstChild);
  }
  if (!document.getElementById('langBtn')) {
    const lang = document.createElement('button');
    lang.id = 'langBtn';
    lang.className = 'theme-btn';
    lang.type = 'button';
    lang.title = 'Язык / Language';
    lang.textContent = localStorage.getItem('bakki-lang') === 'en' ? 'EN' : 'RU';
    lang.addEventListener('click', () => {
      const cur = localStorage.getItem('bakki-lang') === 'en' ? 'en' : 'ru';
      const next = cur === 'ru' ? 'en' : 'ru';
      localStorage.setItem('bakki-lang', next);
      lang.textContent = next.toUpperCase();
      applyLang(next);
    });
    actions.insertBefore(lang, actions.firstChild);
  }
}
function watchHeaderExtras() {
  const actions = document.querySelector('.header-actions');
  if (actions) { initHeaderExtras(); return; }
  const mo = new MutationObserver(() => {
    if (document.querySelector('.header-actions')) {
      initHeaderExtras();
      mo.disconnect();
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', watchHeaderExtras);
} else {
  watchHeaderExtras();
}
/* ===== APPLY SETTINGS GLOBALLY ===== */
function applySettingsGlobal() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem('bakki-settings') || '{}'); } catch (e) {}
  if (s.cursor === 'system') document.body.classList.add('no-custom-cursor');
  if (s.animations === false) document.body.classList.add('no-anim');
  if (s.miniPlayer === false) document.body.classList.add('no-miniplayer');
  if (s.showProgress === false) document.body.classList.add('no-progress');
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applySettingsGlobal);
} else {
  applySettingsGlobal();
}
/* ===== THEME + LANG HANDLERS (delegation) ===== */
function initThemeLangHandlers() {
  document.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('#themeBtn');
    if (themeBtn) {
      const isLight = document.body.classList.toggle('light');
      localStorage.setItem('bakki-theme', isLight ? 'light' : 'dark');
      let s = {};
      try { s = JSON.parse(localStorage.getItem('bakki-settings') || '{}'); } catch (_) {}
      s.theme = isLight ? 'light' : 'dark';
      localStorage.setItem('bakki-settings', JSON.stringify(s));
      return;
    }
    const langBtn = e.target.closest('#langBtn');
    if (langBtn) {
      const cur = localStorage.getItem('bakki-lang') === 'en' ? 'en' : 'ru';
      const next = cur === 'ru' ? 'en' : 'ru';
      localStorage.setItem('bakki-lang', next);
      langBtn.textContent = next.toUpperCase();
      let s = {};
      try { s = JSON.parse(localStorage.getItem('bakki-settings') || '{}'); } catch (_) {}
      s.lang = next;
      localStorage.setItem('bakki-settings', JSON.stringify(s));
      if (typeof applyLang === 'function') applyLang(next);
      return;
    }
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThemeLangHandlers);
} else {
  initThemeLangHandlers();
}
/* ===== TRANSLATE SHELL ===== */
function translateShell(lang) {
  const dict = (typeof I18N !== 'undefined' && I18N[lang]) ? I18N[lang] : {};
  const map = {
    'Видео': dict.videos, 'Shorts': dict.shorts, 'Топ': dict.top,
    'О канале': dict.about, 'Новости': dict.news, 'Расписание': dict.schedule,
    'Поддержать': dict.support, 'Сотрудничество': dict.collab, 'Сообщество': dict.community,
  };
  document.querySelectorAll('.nav-link, .mobile-menu a').forEach(a => {
    const txt = a.textContent.trim();
    if (map[txt]) a.textContent = map[txt];
  });
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  document.documentElement.lang = lang;
}
/* ===== VIEWERS COUNTER ===== */
function initViewers() {
  const actions = document.querySelector('.header-actions');
  if (!actions || document.getElementById('viewersCount')) return;
  const span = document.createElement('span');
  span.id = 'viewersCount';
  span.className = 'viewers-count';
  actions.insertBefore(span, actions.firstChild);
  function update() {
    const h = new Date().getHours();
    const base = (h >= 18 && h <= 23) ? 12 : 4;
    const n = base + Math.floor(Math.random() * 6);
    span.textContent = `👁 ${n}`;
    span.title = 'Сейчас на сайте';
  }
  update();
  setInterval(update, 60000);
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initViewers);
} else {
  initViewers();
}