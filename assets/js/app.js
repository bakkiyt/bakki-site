// app.js — глобальная логика всех страниц.
import { renderShell } from './ui.js';
import { getTheme, setTheme } from './store.js';

const METRIKA_ID = 115236749;

// 1) Шапка и подвал.
renderShell();

// 2) Яндекс.Метрика.
(function initMetrics() {
  if (window.__ymBakki) return;
  window.__ymBakki = true;
  window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
  window.ym.l = 1 * new Date();
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.appendChild(s);
  window.ym(METRIKA_ID, 'init', {
    ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer',
    referrer: document.referrer, url: location.href,
    accurateTrackBounce: true, trackLinks: true,
  });
})();

// 3) Тема.
function isLight() { return document.documentElement.classList.contains('light'); }
function syncThemeChrome() {
  const light = isLight();
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', light ? '#faf8f5' : '#0f0f0f');
  const btn = document.getElementById('themeBtn');
  if (btn) btn.innerHTML = light ? '&#9728;' : '&#9790;';
}
syncThemeChrome();

// Тема управляется централизованно в ui.js (applySettingsUnified / themeBtnUnified).
// app.js только синхронизирует иконку/theme-color.
window.addEventListener('bakki:theme', () => syncThemeChrome());
if (matchMedia('(prefers-color-scheme: light)').addEventListener) {
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', (e) => {
    if (!getTheme()) {
      document.body.classList.toggle('light', e.matches);
      syncThemeChrome();
    }
  });
}

// 4) Прогресс чтения.
const progressBar = document.createElement('div');
progressBar.className = 'read-progress';
document.body.appendChild(progressBar);

// 5) Скролл. Ширину прогресс-бара считает CSS через animation-timeline: scroll()
// (нулевая цена на main thread), если браузер поддерживает. Иначе — считаем здесь.
const CSS_SCROLL_TIMELINE = CSS.supports('animation-timeline', 'scroll()');
const onScroll = () => {
  if (!CSS_SCROLL_TIMELINE) {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = h > 0 ? `${(window.scrollY / h) * 100}%` : '0';
  }
  document.querySelector('header')?.classList.toggle('scrolled', window.scrollY > 20);
  document.getElementById('scrollTop')?.classList.toggle('show', window.scrollY > 500);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
document.getElementById('scrollTop')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 6) FAQ.
document.querySelectorAll('.faq-q').forEach((q) => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', String(open));
  });
});

// 7) Бургер.
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const overlay = document.createElement('div');
overlay.className = 'menu-overlay';
document.body.appendChild(overlay);

function closeMenu() {
  mobileMenu?.classList.remove('open');
  overlay.classList.remove('open');
  burger?.setAttribute('aria-expanded', 'false');
  if (burger) burger.innerHTML = '&#9776;';
  document.documentElement.classList.remove('menu-open');
}
if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    overlay.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.innerHTML = open ? '&#10005;' : '&#9776;';
    document.documentElement.classList.toggle('menu-open', open);
  });
  overlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
}

// 8) Форма Web3Forms.
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    window.ym?.(METRIKA_ID, 'reachGoal', 'contact_submit');
    const btn = contactForm.querySelector('.submit-btn');
    const oldText = btn ? btn.textContent : 'Отправить';
    if (btn) { btn.textContent = 'Отправка...'; btn.disabled = true; }
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: new FormData(contactForm) });
      const json = await res.json();
      if (json.success) {
        if (btn) btn.textContent = 'Отправлено';
        contactForm.reset();
        setTimeout(() => { if (btn) { btn.textContent = oldText; btn.disabled = false; } }, 2500);
      } else {
        throw new Error(json.message || 'Ошибка');
      }
    } catch (err) {
      if (btn) { btn.textContent = oldText; btn.disabled = false; }
      alert('Не удалось отправить: ' + err.message + '\nНапиши в Telegram: @BakkiYT');
    }
  });
}

// 9) Поделиться.
document.querySelectorAll('.share-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const url = location.href;
    window.ym?.(METRIKA_ID, 'reachGoal', 'share_click');
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); } catch {}
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        const old = btn.textContent;
        btn.textContent = 'Скопировано';
        setTimeout(() => { btn.textContent = old; }, 1500);
      } catch {}
    }
  });
});

// 10) Аналитика внешних ссылок.
const goal = (id) => window.ym?.(METRIKA_ID, 'reachGoal', id);
document.querySelectorAll('a[href*="youtube.com/@Bakamoon24"]').forEach((a) => a.addEventListener('click', () => goal('click_youtube')));
document.querySelectorAll('a[href*="youtu.be/"]').forEach((a) => a.addEventListener('click', () => goal('click_watch_yt')));
document.querySelectorAll('a[href*="novarp.ru"]').forEach((a) => a.addEventListener('click', () => goal('nova_click')));

// 11) Giscus.
document.querySelectorAll('[data-giscus]').forEach((host) => {
  const s = document.createElement('script');
  s.src = 'https://giscus.app/client.js';
  s.setAttribute('data-repo', 'bakkiyt/bakki-site');
  s.setAttribute('data-repo-id', 'R_kgDOWbSywQ');
  s.setAttribute('data-category', 'Announcements');
  s.setAttribute('data-category-id', 'DIC_kwDOWbSywc4DOBCe');
  s.setAttribute('data-mapping', 'pathname');
  s.setAttribute('data-strict', '0');
  s.setAttribute('data-reactions-enabled', '1');
  s.setAttribute('data-emit-metadata', '0');
  s.setAttribute('data-input-position', 'bottom');
  s.setAttribute('data-theme', 'preferred_color_scheme');
  s.setAttribute('data-lang', 'ru');
  s.crossOrigin = 'anonymous';
  s.async = true;
  host.appendChild(s);
});

// 12) Konami.
const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiPos = 0;
document.addEventListener('keydown', (e) => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (key === konami[konamiPos]) {
    konamiPos++;
    if (konamiPos === konami.length) {
      document.documentElement.classList.toggle('retro');
      alert('Konami code! Ретро-режим активирован.');
      konamiPos = 0;
    }
  } else {
    konamiPos = (key === konami[0]) ? 1 : 0;
  }
});

// 13) Reveal.
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  const observe = () => document.querySelectorAll('section, .video, .news-card, .stat, .top-card, .short').forEach((el) => {
    if (!el.classList.contains('visible')) { el.classList.add('reveal'); io.observe(el); }
  });
  window.addEventListener('load', observe);
  setTimeout(observe, 500);
  setTimeout(observe, 1500);
}

// 14) PWA.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}