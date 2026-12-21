import { VIDEOS, POSTS, TIMELINE, GALLERY, EQUIPMENT, FAVORITE_GAMES, SCHEDULE, POLL, formatDate } from './data.js';
import { fetchChannelVideos, parseDuration } from './api.js';
import './app.js';

const page = document.body.dataset.page;

function isWatched(id){
  return (JSON.parse(localStorage.getItem('watched') || '[]')).includes(id);
}
function markWatched(id){
  const arr = JSON.parse(localStorage.getItem('watched') || '[]');
  if(!arr.includes(id)){ arr.push(id); localStorage.setItem('watched', JSON.stringify(arr)); }
}
function isFavorite(id){
  return (JSON.parse(localStorage.getItem('favorites') || '[]')).includes(id);
}
function toggleFavorite(id){
  const arr = JSON.parse(localStorage.getItem('favorites') || '[]');
  const i = arr.indexOf(id);
  if(i >= 0) arr.splice(i, 1); else arr.push(id);
  localStorage.setItem('favorites', JSON.stringify(arr));
  return i < 0;
}

// ====== ГЛАВНАЯ ======
function initHome(){
  const player = document.getElementById('yt-player');
  const title = document.getElementById('latest-title');
  const desc = document.getElementById('latest-desc');
  const playlist = document.getElementById('playlist');
  const pollBox = document.getElementById('poll-box');

  function setLatest(v){
    if(title) title.textContent = v.title;
    if(desc) desc.textContent = v.desc || '';
    if(player) player.src = `https://www.youtube.com/embed/${v.id}?autoplay=1`;
    markWatched(v.id);
  }

  function renderRelated(exceptId){
    const box = document.getElementById('related');
    if(!box) return;
    const list = VIDEOS.filter(v => v.id !== exceptId).slice(0, 4);
    box.innerHTML = '<h4>Похожие видео</h4><div class="related-row"></div>';
    const row = box.querySelector('.related-row');
    list.forEach(v => {
      const a = document.createElement('a');
      a.className = 'related-card';
      a.href = `?video=${v.id}`;
      a.innerHTML = `<img loading="lazy" decoding="async" src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" alt="${v.title}"><span>${v.title}</span>`;
      a.addEventListener('click', e => {
        e.preventDefault();
        setLatest(v);
        renderRelated(v.id);
        window.scrollTo({top:0, behavior:'smooth'});
      });
      row.appendChild(a);
    });
  }

  function renderPlaylist(){
    playlist.innerHTML = '';
    VIDEOS.forEach(v => {
      const w = isWatched(v.id);
      const item = document.createElement('div');
      item.className = 'playlist-item' + (w ? ' watched' : '');
      item.setAttribute('role','button');
      item.setAttribute('tabindex','0');
      item.innerHTML = `
        <div class="playlist-thumb"><img loading="lazy" decoding="async" src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" alt="${v.title}"></div>
        <div class="playlist-info"><h4>${w ? '<span class="watched-dot"></span>' : ''}${v.title}</h4><span>${v.author} · ${formatDate(v.published)}</span></div>`;
      const go = () => {
        document.querySelectorAll('.playlist-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        setLatest(v);
        renderRelated(v.id);
        renderPlaylist();
        window.scrollTo({top:0, behavior:'smooth'});
      };
      item.addEventListener('click', go);
      item.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } });
      playlist.appendChild(item);
    });
    playlist.firstChild?.classList.add('active');
  }

  const params = new URLSearchParams(location.search);
  const vid = params.get('video');
  const start = vid ? (VIDEOS.find(v => v.id === vid) || VIDEOS[0]) : VIDEOS[0];
  setLatest(start);
  renderPlaylist();
  renderRelated(start.id);
  if(vid){
    const items = document.querySelectorAll('.playlist-item');
    items.forEach(el => el.classList.remove('active'));
    const idx = VIDEOS.findIndex(v => v.id === vid);
    if(idx >= 0 && items[idx]) items[idx].classList.add('active');
  }

  // случайное видео
  document.getElementById('randomBtn')?.addEventListener('click', () => {
    const v = VIDEOS[Math.floor(Math.random() * VIDEOS.length)];
    setLatest(v);
    renderRelated(v.id);
    window.scrollTo({top:0, behavior:'smooth'});
  });

  // опрос
  if(pollBox){
    const voted = localStorage.getItem('poll_vote');
    pollBox.innerHTML = `<h3>${POLL.question}</h3><div class="poll-options"></div><div class="poll-note">${voted ? 'Спасибо за голос!' : 'Выбери вариант'}</div>`;
    const opts = pollBox.querySelector('.poll-options');
    POLL.options.forEach((o, i) => {
      const btn = document.createElement('button');
      btn.className = 'poll-option' + (voted == i ? ' voted' : '');
      btn.innerHTML = `<span>${o}</span>`;
      if(voted == i) btn.innerHTML += '<span style="color:var(--warm2)">✓</span>';
      btn.addEventListener('click', () => {
        if(voted) return;
        localStorage.setItem('poll_vote', i);
        pollBox.querySelector('.poll-note').textContent = 'Спасибо за голос!';
        opts.querySelectorAll('.poll-option').forEach((b, j) => {
          if(j === i) b.classList.add('voted');
        });
        btn.innerHTML += '<span style="color:var(--warm2)">✓</span>';
      });
      opts.appendChild(btn);
    });
  }
}

// ====== ВИДЕО ======
function initVideos(){
  const grid = document.getElementById('videos-grid-all');
  const search = document.getElementById('searchInput');
  const sort = document.getElementById('sortSelect');
  const chips = document.getElementById('tag-chips');
  const favFilter = document.getElementById('favFilter');
  let all = [...VIDEOS];
  let activeTag = '';
  let favOnly = false;

  if(chips){
    const tags = [...new Set(VIDEOS.flatMap(v => v.tags || []))];
    chips.innerHTML = `<button class="tag-chip active" data-tag="">Все</button>` +
      tags.map(t => `<button class="tag-chip" data-tag="${t}">#${t}</button>`).join('');
    chips.querySelectorAll('.tag-chip').forEach(c => {
      c.addEventListener('click', () => {
        chips.querySelectorAll('.tag-chip').forEach(x => x.classList.remove('active'));
        c.classList.add('active');
        activeTag = c.dataset.tag;
        apply();
      });
    });
  }
  favFilter?.addEventListener('change', e => { favOnly = e.target.checked; apply(); });

  function render(list){
    grid.innerHTML = '';
    list.forEach(v => {
      const w = isWatched(v.id);
      const f = isFavorite(v.id);
      const a = document.createElement('a');
      a.className = 'video' + (w ? ' watched' : '');
      a.href = `index.html?video=${v.id}`;
      a.innerHTML = `
        <div class="thumb">${w ? '<span class="watched-badge">✓</span>' : ''}<img loading="lazy" decoding="async" src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" alt="${v.title}"></div>
        <div class="video-body"><h3>${v.title}</h3>
        <div class="video-meta">${v.author} · ${formatDate(v.published)}</div></div>`;
      const favBtn = document.createElement('button');
      favBtn.className = 'fav-btn';
      favBtn.textContent = f ? '★' : '☆';
      favBtn.title = 'В избранное';
      favBtn.style.cssText = 'position:absolute;top:8px;right:8px;background:rgba(0,0,0,.7);border:none;color:#ffcf75;font-size:18px;width:30px;height:30px;border-radius:6px;cursor:pointer;z-index:2';
      favBtn.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        const now = toggleFavorite(v.id);
        favBtn.textContent = now ? '★' : '☆';
        if(favOnly) apply();
      });
      a.querySelector('.thumb').appendChild(favBtn);
      grid.appendChild(a);
    });
  }

  function apply(){
    const q = (search?.value || '').toLowerCase().trim();
    const s = sort?.value || 'new';
    let list = all.filter(v => v.title.toLowerCase().includes(q));
    if(activeTag) list = list.filter(v => (v.tags || []).includes(activeTag));
    if(favOnly) list = list.filter(v => isFavorite(v.id));
    if(s === 'old') list = [...list].reverse();
    render(list);
  }
  search?.addEventListener('input', apply);
  sort?.addEventListener('change', apply);
  render(all);
}

// ====== SHORTS ======
async function initShorts(){
  const box = document.getElementById('shorts-box');
  try{
    const all = await fetchChannelVideos();
    const shorts = all.filter(v => { const d = parseDuration(v.contentDetails.duration); return d > 0 && d <= 60; });
    if(!shorts.length){
      box.innerHTML = '<div class="shorts-empty"><p>Shorts пока нет.</p><a href="https://www.youtube.com/@Bakamoon24/shorts" target="_blank" rel="noopener">Смотреть на YouTube</a></div>';
      return;
    }
    box.innerHTML = '';
    const row = document.createElement('div'); row.className = 'shorts-row';
    shorts.forEach(s => {
      const a = document.createElement('a'); a.className = 'short';
      a.href = `https://youtu.be/${s.id}`; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = `<div class="short-thumb"><img loading="lazy" decoding="async" src="https://img.youtube.com/vi/${s.id}/hqdefault.jpg" alt="${s.snippet.title}"></div>
        <div class="short-body"><h4>${s.snippet.title}</h4><span>${s.snippet.channelTitle} · ${formatDate(s.snippet.publishedAt)}</span></div>`;
      row.appendChild(a);
    });
    box.appendChild(row);
  }catch(err){
    box.innerHTML = `<div class="shorts-empty"><p>Не удалось загрузить: ${err.message}</p><a href="https://www.youtube.com/@Bakamoon24/shorts" target="_blank" rel="noopener">Смотреть на YouTube</a></div>`;
  }
}

// ====== ТОП ======
async function initTop(){
  const grid = document.getElementById('top-grid');
  try{
    const all = await fetchChannelVideos();
    const top = [...all].sort((a,b) => parseInt(b.statistics.viewCount||0) - parseInt(a.statistics.viewCount||0)).slice(0, 6);
    grid.innerHTML = '';
    top.forEach((v, i) => {
      const a = document.createElement('a'); a.className = 'top-card';
      a.href = `https://youtu.be/${v.id}`; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML = `<div class="top-badge">#${i+1}</div>
        <div class="thumb"><img loading="lazy" decoding="async" src="https://img.youtube.com/vi/${v.id}/hqdefault.jpg" alt="${v.snippet.title}"></div>
        <div class="video-body"><h3>${v.snippet.title}</h3>
        <div class="video-meta">${parseInt(v.statistics.viewCount||0).toLocaleString('ru-RU')} просмотров</div></div>`;
      grid.appendChild(a);
    });
  }catch(err){
    grid.innerHTML = `<p style="color:var(--muted)">Не удалось загрузить: ${err.message}</p>`;
  }
}

// ====== О КАНАЛЕ ======
function initAbout(){
  const tl = document.getElementById('timeline');
  if(tl){
    tl.innerHTML = '<div class="timeline">' + TIMELINE.map(t =>
      `<div class="timeline-item"><b>${t.year}</b><p>${t.text}</p></div>`
    ).join('') + '</div>';
  }
  const g = document.getElementById('gallery');
  if(g){
    g.innerHTML = GALLERY.map(src => `<img loading="lazy" decoding="async" src="${src}" alt="Скриншот" data-full="${src}">`).join('');
    g.querySelectorAll('img').forEach(img => {
      img.addEventListener('click', () => {
        const lb = document.getElementById('lightbox');
        if(lb){ lb.querySelector('img').src = img.dataset.full; lb.classList.add('open'); }
      });
    });
  }
  const lb = document.getElementById('lightbox');
  if(lb) lb.addEventListener('click', () => lb.classList.remove('open'));

  const eq = document.getElementById('equipment');
  if(eq){
    eq.innerHTML = EQUIPMENT.map(e => `<div class="equip-item"><b>${e.name}</b><span>${e.value}</span></div>`).join('');
  }
  const fg = document.getElementById('favorite-games');
  if(fg){
    fg.innerHTML = FAVORITE_GAMES.map(g => `<a class="game-card" href="#" onclick="return false"><img loading="lazy" src="${g.cover}" alt="${g.title}"><span>${g.title}</span></a>`).join('');
  }
}

// ====== НОВОСТИ ======
function initNews(){
  const grid = document.getElementById('news-grid');
  if(!grid) return;
  grid.innerHTML = POSTS.map(p => `<article class="news-card">
    <div class="date">${formatDate(p.date)}</div>
    <h3>${p.title}</h3><p>${p.text}</p></article>`).join('');
}

// ====== РАСПИСАНИЕ ======
function initSchedule(){
  const box = document.getElementById('schedule-list');
  if(!box) return;
  box.innerHTML = SCHEDULE.map(s => `<div class="schedule-item"><b>${s.day} · ${s.time}</b><span>${s.note}</span></div>`).join('');
}

if(page === 'home') initHome();
if(page === 'videos') initVideos();
if(page === 'shorts') initShorts();
if(page === 'top') initTop();
if(page === 'about') initAbout();
if(page === 'news') initNews();
if(page === 'schedule') initSchedule();

document.addEventListener('click', e => {
  const link = e.target.closest('a[href*="?video="], a[href*="youtu.be/"]');
  if(link && window.ym) ym('reachGoal', 'click_video');
});