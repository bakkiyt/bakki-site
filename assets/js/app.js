import { formatDate } from './data.js';

// ====== ПРОГРЕСС ЧТЕНИЯ ======
const progressBar = document.createElement('div');
progressBar.className = 'read-progress';
document.body.appendChild(progressBar);
window.addEventListener('scroll', () => {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = h > 0 ? `${(window.scrollY / h) * 100}%` : '0';
});

// ====== ТЕМА ======
const themeBtn = document.getElementById('themeBtn');
if(themeBtn){
  const saved = localStorage.getItem('theme');
  if(saved === 'light' || (!saved && matchMedia('(prefers-color-scheme: light)').matches)){
    document.body.classList.add('light');
  }
  themeBtn.textContent = document.body.classList.contains('light') ? '☀' : '☾';
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    themeBtn.textContent = isLight ? '☀' : '☾';
    if(window.ym) ym('reachGoal', 'theme_toggle');
  });
}

// ====== АКТИВНАЯ НАВИГАЦИЯ ======
const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link, .mobile-menu a').forEach(a => {
  if(a.getAttribute('href') === current) a.classList.add('active');
});

// ====== FAQ ======
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

// ====== КНОПКА НАВЕРХ ======
const scrollTop = document.getElementById('scrollTop');
if(scrollTop){
  window.addEventListener('scroll', () => scrollTop.classList.toggle('show', window.scrollY > 500));
  scrollTop.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
}

// ====== ФОРМА ======
const contactForm = document.getElementById('contactForm');
if(contactForm){
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    if(window.ym) ym('reachGoal', 'contact_submit');
    window.open('https://t.me/BakkiYT', '_blank', 'noopener');
    alert('Открываю Telegram — отправьте сообщение туда.');
    e.target.reset();
  });
}

// ====== ПОДЕЛИТЬСЯ ======
document.querySelectorAll('.share-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const url = location.href;
    if(navigator.share){
      try{ await navigator.share({ title: document.title, url }); } catch(e){}
    } else {
      await navigator.clipboard.writeText(url);
      btn.textContent = '✓ Скопировано';
      setTimeout(() => btn.textContent = 'Поделиться', 1500);
    }
  });
});

// ====== АНАЛИТИКА ======
document.querySelectorAll('a[href*="youtube.com/@Bakamoon24"]').forEach(a => {
  a.addEventListener('click', () => { if(window.ym) ym('reachGoal', 'click_youtube'); });
});
document.querySelectorAll('a[href*="youtu.be/"]').forEach(a => {
  a.addEventListener('click', () => { if(window.ym) ym('reachGoal', 'click_watch_yt'); });
});

// ====== БУРГЕР ======
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
if(burger && mobileMenu){
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? '✕' : '☰';
  });
  document.addEventListener('click', e => {
    if(!mobileMenu.contains(e.target) && !burger.contains(e.target)){
      mobileMenu.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
      burger.textContent = '☰';
    }
  });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      mobileMenu.classList.remove('open');
      burger.setAttribute('aria-expanded','false');
      burger.textContent = '☰';
    }
  });
}

// ====== ПАСХАЛКА KONAMI ======
const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let pos = 0;
document.addEventListener('keydown', e => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if(key === konami[pos]){
    pos++;
    if(pos === konami.length){
      document.body.classList.toggle('retro');
      alert('🎮 Konami code! Ретро-режим активирован (или выключен).');
      pos = 0;
    }
  } else {
    pos = (key === konami[0]) ? 1 : 0;
  }
});

// ====== PWA ======
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

export { formatDate };