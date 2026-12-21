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
  { label: 'NOVA RP', href: 'https://novarp.ru/?promocode=BAKKI' },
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