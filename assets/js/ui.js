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
          <div class="header-actions">
            <button class="theme-btn" id="themeBtn" type="button" aria-label="Сменить тему" title="Сменить тему">&#9790;</button>
            ${links}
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