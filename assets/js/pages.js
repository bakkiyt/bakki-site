// pages.js — логика отдельных страниц.
import {
  VIDEOS, POSTS, TIMELINE, GALLERY, EQUIPMENT, FAVORITE_GAMES, SCHEDULE, POLL, PARTNERS,
  formatDate, formatDuration, formatViews,
} from './data.js';
import { fetchChannelVideos, parseDuration } from './api.js';
import { isWatched, markWatched, isFavorite, toggleFavorite, clearFavorites, clearWatched, getFavorites, getWatched } from './store.js';
import { escapeHtml } from './ui.js';
import './app.js';

const page = document.body.dataset.page;

const ytThumb = (id, q = 'hqdefault') => `https://img.youtube.com/vi/${id}/${q}.jpg`;

function embedIframe(id, title) {
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  iframe.title = title;
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  iframe.setAttribute('allowfullscreen', '');
  iframe.setAttribute('loading', 'eager');
  return iframe;
}

function facade(id, title, opts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'facade' + (opts.vertical ? ' facade--vertical' : '');
  const img = document.createElement('img');
  img.className = 'facade-thumb';
  img.alt = title || '';
  img.decoding = 'async';
  img.src = ytThumb(id, 'maxresdefault');
  img.addEventListener('error', () => {
    if (img.dataset.fallback !== '1') { img.dataset.fallback = '1'; img.src = ytThumb(id, 'hqdefault'); }
  });
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'facade-btn';
  btn.setAttribute('aria-label', 'Смотреть: ' + (title || ''));
  btn.innerHTML = '<span class="play-ico" aria-hidden="true"></span>';
  btn.addEventListener('click', () => {
    wrap.replaceWith(embedIframe(id, title));
    markWatched(id);
  });
  wrap.append(img, btn);
  return wrap;
}

function mapApiVideo(v) {
  return {
    id: v.id,
    title: (v.snippet?.title || '').replace(/(^|\s)#\S+/g, '').trim(),
    desc: v.snippet?.description || '',
    published: v.snippet?.publishedAt,
    author: v.snippet?.channelTitle || '',
    tags: (v.snippet?.tags || []).slice(0, 6),
    duration: parseDuration(v.contentDetails?.duration || ''),
    views: parseInt(v.statistics?.viewCount || 0, 10),
  };
}

async function getAllVideos() {
  try {
    const api = await fetchChannelVideos();
    const list = api
      .filter((v) => parseDuration(v.contentDetails?.duration || '') > 60)
      .map(mapApiVideo);
    if (list.length) return list;
    throw new Error('no long videos');
  } catch (e) {
    console.warn('API не ответил, беру content.js:', e.message);
    return VIDEOS;
  }
}

async function getShorts() {
  try {
    const api = await fetchChannelVideos();
    return api.filter((v) => {
      const d = parseDuration(v.contentDetails?.duration || '');
      return d > 0 && d <= 62;
    });
  } catch (e) {
    console.warn('API не ответил:', e.message);
    return [];
  }
}

/* ====== ГЛАВНАЯ ====== */
async function initHome() {
  const frame = document.getElementById('player-frame');
  const titleEl = document.getElementById('latest-title');
  const descEl = document.getElementById('latest-desc');
  const playlist = document.getElementById('playlist');
  const related = document.getElementById('related');
  const pollBox = document.getElementById('poll-box');
  const randomBtn = document.getElementById('randomBtn');

  if (playlist) playlist.innerHTML = '<div class="skeleton" style="height:90px"></div>'.repeat(3);

  const videos = await getAllVideos();
  if (!videos.length) {
    if (playlist) playlist.innerHTML = '<p style="color:var(--muted);padding:16px">Видео не найдены.</p>';
    return;
  }

  function renderPlayer(v, autoplay) {
    if (!frame) return;
    frame.innerHTML = '';
    const node = autoplay ? embedIframe(v.id, v.title) : facade(v.id, v.title);
    frame.appendChild(node);
  }

  function setLatest(v, autoplay = false) {
    if (titleEl) titleEl.textContent = v.title;
    if (descEl) descEl.textContent = v.desc || '';
    renderPlayer(v, autoplay);
    if (autoplay) markWatched(v.id);
  }

  function renderRelated(exceptId) {
    if (!related) return;
    const list = videos.filter((v) => v.id !== exceptId).slice(0, 4);
    related.innerHTML = '<h4>Похожие видео</h4><div class="related-row"></div>';
    const row = related.querySelector('.related-row');
    list.forEach((v) => {
      const a = document.createElement('a');
      a.className = 'related-card';
      a.href = `?video=${v.id}`;
      a.innerHTML = `<img loading="lazy" decoding="async" src="${ytThumb(v.id)}" alt=""><span>${escapeHtml(v.title)}</span>`;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        setLatest(v, true);
        renderRelated(v.id);
        renderPlaylist(v.id);
        history.replaceState(null, '', `?video=${v.id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      row.appendChild(a);
    });
  }

  function renderPlaylist(activeId) {
    if (!playlist) return;
    playlist.innerHTML = '';
    videos.forEach((v) => {
      const w = isWatched(v.id);
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'playlist-item' + (w ? ' watched' : '') + (v.id === activeId ? ' active' : '');
      item.setAttribute('aria-label', 'Смотреть: ' + v.title);
      item.innerHTML = `
        <span class="playlist-thumb"><img loading="lazy" decoding="async" src="${ytThumb(v.id)}" alt=""></span>
        <span class="playlist-info">
          <span class="playlist-title">${w ? '<span class="watched-dot" aria-hidden="true"></span>' : ''}${escapeHtml(v.title)}</span>
          <span class="playlist-meta">${escapeHtml(v.author)} &middot; ${formatDate(v.published)}</span>
        </span>`;
      item.addEventListener('click', () => {
        setLatest(v, true);
        renderRelated(v.id);
        renderPlaylist(v.id);
        history.replaceState(null, '', `?video=${v.id}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      playlist.appendChild(item);
    });
  }

  const params = new URLSearchParams(location.search);
  const vid = params.get('video');
  const start = vid ? (videos.find((v) => v.id === vid) || videos[0]) : videos[0];

  setLatest(start, false);
  renderPlaylist(start.id);
  renderRelated(start.id);

  randomBtn?.addEventListener('click', () => {
    const currentId = new URLSearchParams(location.search).get('video');
    const candidates = videos.filter((v) => v.id !== currentId);
    const pool = candidates.length ? candidates : videos;
    const pick = pool[Math.floor(Math.random() * pool.length)] || videos[0];
    setLatest(pick, true);
    renderRelated(pick.id);
    renderPlaylist(pick.id);
    history.replaceState(null, '', `?video=${pick.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (pollBox) {
    const voted = localStorage.getItem('poll_vote');
    pollBox.innerHTML = `<h3>${escapeHtml(POLL.question)}</h3><div class="poll-options"></div><div class="poll-note">${voted != null ? 'Спасибо за голос!' : 'Выбери вариант'}</div>`;
    const opts = pollBox.querySelector('.poll-options');
    POLL.options.forEach((o, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poll-option' + (String(voted) === String(i) ? ' voted' : '');
      btn.innerHTML = `<span>${escapeHtml(o)}</span>`;
      if (String(voted) === String(i)) btn.innerHTML += '<span class="poll-check" aria-hidden="true">&#10003;</span>';
      btn.addEventListener('click', () => {
        if (localStorage.getItem('poll_vote') != null) return;
        localStorage.setItem('poll_vote', String(i));
        pollBox.querySelector('.poll-note').textContent = 'Спасибо за голос!';
        opts.querySelectorAll('.poll-option').forEach((b, j) => { if (j === i) b.classList.add('voted'); });
        btn.innerHTML += '<span class="poll-check" aria-hidden="true">&#10003;</span>';
      });
      opts.appendChild(btn);
    });
  }
}

/* ====== КАРТОЧКА ВИДЕО ====== */
function renderVideoCard(v, onFavToggle) {
  const w = isWatched(v.id);
  const f = isFavorite(v.id);
  const art = document.createElement('article');
  art.className = 'video' + (w ? ' watched' : '');

  const a = document.createElement('a');
  a.className = 'video-main';
  a.href = `index.html?video=${v.id}`;
  a.innerHTML = `
    <div class="thumb">
      ${w ? '<span class="watched-badge">&#10003;</span>' : ''}
      <img loading="lazy" decoding="async" src="${ytThumb(v.id)}" alt="${escapeHtml(v.title)}">
      ${v.duration ? `<span class="dur">${formatDuration(v.duration)}</span>` : ''}
    </div>
    <div class="video-body">
      <h3>${escapeHtml(v.title)}</h3>
      <div class="video-meta">${escapeHtml(v.author)} &middot; ${formatDate(v.published)}</div>
      ${(v.tags && v.tags.length) ? `<div class="video-tags">${v.tags.slice(0, 3).map((t) => `<span class="mini-tag">#${escapeHtml(t)}</span>`).join('')}</div>` : ''}
    </div>`;

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.className = 'fav-btn';
  favBtn.setAttribute('aria-pressed', String(f));
  favBtn.setAttribute('aria-label', f ? 'Убрать из избранного' : 'В избранное');
  favBtn.title = favBtn.getAttribute('aria-label');
  favBtn.innerHTML = f ? '&#9733;' : '&#9734;';
  favBtn.addEventListener('click', () => {
    const added = toggleFavorite(v.id);
    favBtn.setAttribute('aria-pressed', String(added));
    favBtn.innerHTML = added ? '&#9733;' : '&#9734;';
    favBtn.setAttribute('aria-label', added ? 'Убрать из избранного' : 'В избранное');
    favBtn.title = favBtn.getAttribute('aria-label');
    onFavToggle?.();
  });

  art.append(a, favBtn);
  return art;
}

/* ====== ВИДЕО ====== */
async function initVideos() {
  const grid = document.getElementById('videos-grid-all');
  const search = document.getElementById('searchInput');
  const sort = document.getElementById('sortSelect');
  const chips = document.getElementById('tag-chips');
  const favFilter = document.getElementById('favFilter');
  const clearFavBtn = document.getElementById('clearFav');
  const clearWatchedBtn = document.getElementById('clearWatched');
  const luckyBtn = document.getElementById('luckyBtn');

  if (grid) grid.innerHTML = '<div class="skeleton" style="height:260px"></div>'.repeat(6);

  const all = await getAllVideos();

  const params = new URLSearchParams(location.search);
  let activeTag = params.get('tag') || '';
  let favOnly = params.get('fav') === '1';

  if (search) search.value = params.get('q') || '';
  if (sort) sort.value = params.get('sort') || 'new';
  if (favFilter) favFilter.checked = favOnly;

  if (chips) {
    const tagCount = {};
    all.forEach((v) => (v.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
    const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([t]) => t);
    chips.innerHTML =
      `<button type="button" class="tag-chip${!activeTag ? ' active' : ''}" data-tag="">Все</button>` +
      tags.map((t) => `<button type="button" class="tag-chip${t === activeTag ? ' active' : ''}" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`).join('');
    chips.querySelectorAll('.tag-chip').forEach((c) => c.addEventListener('click', () => {
      chips.querySelectorAll('.tag-chip').forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      activeTag = c.dataset.tag || '';
      apply();
    }));
  }

  favFilter?.addEventListener('change', () => { favOnly = favFilter.checked; apply(); });

  function currentList() {
    const q = (search?.value || '').toLowerCase().trim();
    let list = all.filter((v) => (v.title || '').toLowerCase().includes(q));
    if (activeTag) list = list.filter((v) => (v.tags || []).includes(activeTag));
    if (favOnly) list = list.filter((v) => isFavorite(v.id));
    if (sort?.value === 'old') list = [...list].reverse();
    else if (sort?.value === 'views') list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0));
    return list;
  }

  function syncUrl() {
    const p = new URLSearchParams();
    const q = (search?.value || '').trim();
    if (q) p.set('q', q);
    if (activeTag) p.set('tag', activeTag);
    if (favOnly) p.set('fav', '1');
    if (sort?.value && sort.value !== 'new') p.set('sort', sort.value);
    const qs = p.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }

  function updateClearButtons() {
    if (clearFavBtn) clearFavBtn.textContent = `Очистить избранное (${getFavorites().length})`;
    if (clearWatchedBtn) clearWatchedBtn.textContent = `Очистить просмотрено (${getWatched().length})`;
  }

  function render(list) {
    if (!grid) return;
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = '<p class="empty-note">Ничего не найдено. Попробуй изменить запрос или фильтры.</p>';
      return;
    }
    list.forEach((v) => grid.appendChild(renderVideoCard(v, () => { updateClearButtons(); if (favOnly) apply(); })));
  }

  function apply() {
    render(currentList());
    syncUrl();
    updateClearButtons();
  }

  search?.addEventListener('input', apply);
  sort?.addEventListener('change', apply);

  clearFavBtn?.addEventListener('click', () => {
    clearFavorites();
    if (favOnly) apply(); else updateClearButtons();
  });
  clearWatchedBtn?.addEventListener('click', () => {
    clearWatched();
    render(currentList());
    updateClearButtons();
  });
  luckyBtn?.addEventListener('click', () => {
    const list = currentList();
    if (list.length) location.href = `index.html?video=${list[Math.floor(Math.random() * list.length)].id}`;
  });

  updateClearButtons();
  apply();
}

/* ====== SHORTS ====== */
async function initShorts() {
  const box = document.getElementById('shorts-box');
  const playerBox = document.getElementById('shorts-player');
  const frame = document.getElementById('shorts-frame');
  const titleEl = document.getElementById('shorts-title');
  const ytLink = document.getElementById('shorts-yt');

  if (box) box.innerHTML = '<div class="skeleton" style="height:260px"></div>'.repeat(6);

  function playShort(s, cardEl) {
    if (!playerBox || !frame) return;
    playerBox.style.display = 'flex';
    frame.innerHTML = '';
    const f = facade(s.id, s.snippet?.title || '', { vertical: true });
    f.classList.add('facade--vertical');
    frame.appendChild(f);
    if (titleEl) titleEl.textContent = s.snippet?.title || '';
    if (ytLink) ytLink.href = `https://youtu.be/${s.id}`;
    document.querySelectorAll('.short').forEach((el) => el.classList.remove('active'));
    cardEl?.classList.add('active');
    playerBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const shorts = await getShorts();
  if (!shorts.length) {
    box.innerHTML = '<div class="shorts-empty"><p>Shorts пока нет.</p><a href="https://www.youtube.com/@Bakamoon24/shorts" target="_blank" rel="noopener">Смотреть на YouTube</a></div>';
    return;
  }
  box.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'shorts-row';
  shorts.forEach((s) => {
    const a = document.createElement('a');
    a.className = 'short';
    a.href = `https://youtu.be/${s.id}`;
    a.setAttribute('aria-label', s.snippet?.title || '');
    a.innerHTML = `
      <div class="short-thumb"><img loading="lazy" decoding="async" src="${ytThumb(s.id)}" alt="${escapeHtml(s.snippet?.title || '')}"></div>
      <div class="short-body"><h4>${escapeHtml(s.snippet?.title || '')}</h4><span>${escapeHtml(s.snippet?.channelTitle || '')} &middot; ${formatDate(s.snippet?.publishedAt)}</span></div>`;
    a.addEventListener('click', (e) => { e.preventDefault(); playShort(s, a); });
    row.appendChild(a);
  });
  box.appendChild(row);
}

/* ====== ТОП ====== */
async function initTop() {
  const grid = document.getElementById('top-grid');
  if (grid) grid.innerHTML = '<div class="skeleton" style="height:260px"></div>'.repeat(6);
  try {
    const all = (await fetchChannelVideos())
      .filter((v) => parseDuration(v.contentDetails?.duration || '') > 60);
    const top = [...all]
      .sort((a, b) => (parseInt(b.statistics?.viewCount || 0, 10)) - (parseInt(a.statistics?.viewCount || 0, 10)))
      .slice(0, 8);
    grid.innerHTML = '';
    top.forEach((v, i) => {
      const a = document.createElement('a');
      a.className = 'top-card';
      a.href = `index.html?video=${v.id}`;
      const dur = formatDuration(parseDuration(v.contentDetails?.duration || ''));
      const tags = (v.snippet?.tags || []).slice(0, 3);
      a.innerHTML = `
        <span class="top-badge">#${i + 1}</span>
        <div class="thumb">
          <img loading="lazy" decoding="async" src="${ytThumb(v.id)}" alt="${escapeHtml(v.snippet?.title || '')}">
          ${dur ? `<span class="dur">${dur}</span>` : ''}
        </div>
        <div class="video-body">
          <h3>${escapeHtml(v.snippet?.title || '')}</h3>
          <div class="video-meta">${formatViews(v.statistics?.viewCount)} просмотров &middot; ${formatDate(v.snippet?.publishedAt)}</div>
          ${tags.length ? `<div class="video-tags">${tags.map((t) => `<span class="mini-tag">#${escapeHtml(t)}</span>`).join('')}</div>` : ''}
        </div>`;
      grid.appendChild(a);
    });
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--muted)">Не удалось загрузить: ${escapeHtml(err.message)}</p>`;
  }
}

/* ====== О КАНАЛЕ ====== */
function initAbout() {
  const tl = document.getElementById('timeline');
  if (tl) {
    tl.innerHTML = '<div class="timeline">' + TIMELINE.map((t) =>
      `<div class="timeline-item"><b>${escapeHtml(t.year)}</b><p>${escapeHtml(t.text)}</p></div>`
    ).join('') + '</div>';
  }
  const g = document.getElementById('gallery');
  if (g) {
    g.innerHTML = GALLERY.map((src) => `<img loading="lazy" decoding="async" src="${escapeHtml(src)}" alt="Скриншот" data-full="${escapeHtml(src)}">`).join('');
    g.querySelectorAll('img').forEach((img) => {
      img.addEventListener('click', () => {
        const lb = document.getElementById('lightbox');
        if (lb) { lb.querySelector('img').src = img.dataset.full; lb.classList.add('open'); }
      });
    });
  }
  const lb = document.getElementById('lightbox');
  if (lb) lb.addEventListener('click', () => lb.classList.remove('open'));

  const eq = document.getElementById('equipment');
  if (eq) eq.innerHTML = EQUIPMENT.map((e) => `<div class="equip-item"><b>${escapeHtml(e.name)}</b><span>${escapeHtml(e.value)}</span></div>`).join('');

  const fg = document.getElementById('favorite-games');
  if (fg) fg.innerHTML = FAVORITE_GAMES.map((g) => `<a class="game-card" href="https://www.youtube.com/@Bakamoon24/videos" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.title)}"><span>${escapeHtml(g.title)}</span></a>`).join('');

  const pt = document.getElementById('partners');
  if (pt) pt.innerHTML = PARTNERS.map((p) => `<a class="partner-card" href="${escapeHtml(p.url)}" target="_blank" rel="noopener"><b>${escapeHtml(p.name)}</b><span>${escapeHtml(p.desc)}</span></a>`).join('');
}

/* ====== НОВОСТИ ====== */
function initNews() {
  const grid = document.getElementById('news-grid');
  if (!grid) return;
  if (!POSTS.length) {
    grid.innerHTML = '<p class="empty-note">Пока нет новостей — загляни позже.</p>';
    return;
  }
  grid.innerHTML = POSTS.map((p) => `<article class="news-card">
    <div class="date">${formatDate(p.date)}</div>
    <h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.text)}</p></article>`).join('');
}

/* ====== РАСПИСАНИЕ ====== */
function initSchedule() {
  const box = document.getElementById('schedule-list');
  if (!box) return;
  box.innerHTML = SCHEDULE.map((s) => `<div class="schedule-item"><b>${escapeHtml(s.day)} &middot; ${escapeHtml(s.time)}</b><span>${escapeHtml(s.note)}</span></div>`).join('');
}

if (page === 'home') initHome();
if (page === 'videos') initVideos();
if (page === 'shorts') initShorts();
if (page === 'top') initTop();
if (page === 'about') initAbout();
if (page === 'news') initNews();
if (page === 'schedule') initSchedule();

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href*="?video="], a[href*="youtu.be/"]');
  if (link && window.ym) window.ym(115236749, 'reachGoal', 'click_video');
});

if ('PerformanceObserver' in window) {
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'largest-contentful-paint' && window.ym) {
          window.ym(115236749, 'params', { lcp: Math.round(entry.startTime) });
        }
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
}
/* ====== NOVA NEWS ====== */
async function initNovaNews() {
  const box = document.getElementById('nova-news-list');
  if (!box) return;
  try {
    const res = await fetch('assets/js/nova-news.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('no json');
    const list = await res.json();
    if (!Array.isArray(list) || !list.length) {
      box.innerHTML = '<p class="empty-note">Пока нет новостей — загляни в Discord.</p>';
      return;
    }
    box.innerHTML = list.map(n => `
      <article class="news-card">
        <div class="date">${formatDate(n.date)}</div>
        <h3>${escapeHtml(n.title || n.content.split('\n')[0].slice(0, 120))}</h3>
        <p>${escapeHtml((n.content || '').slice(0, 400))}${(n.content || '').length > 400 ? '…' : ''}</p>
        <p style="margin-top:8px"><a href="${n.url}" target="_blank" rel="noopener" style="color:var(--warm2)">Открыть →</a></p>
      </article>
    `).join('');
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить новости.</p>';
  }
}

if (page === 'nova-news') initNovaNews();
/* ===== 404 PAGE ===== */
async function initErrorPage() {
  const input = document.getElementById('errorSearch');
  const popular = document.getElementById('errorPopular');
  if (!input && !popular) return;

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = `videos.html?q=${encodeURIComponent(input.value.trim())}`;
      }
    });
  }

  if (popular) {
    try {
      const data = await import('./data.js');
      const vids = (data.VIDEOS || []).slice(0, 6);
      if (vids.length) {
        popular.innerHTML = '<h3>Популярное</h3><div class="error-popular-grid">' +
          vids.map(v => `
            <a class="error-pop-card" href="videos.html?video=${v.id}">
              <img src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" decoding="async">
              <span>${v.title || ''}</span>
            </a>
          `).join('') + '</div>';
      }
    } catch (e) {}
  }
}
if (page === '404') initErrorPage();
/* ===== WEEK GRID (SCHEDULE) ===== */
async function initWeekGrid() {
  const grid = document.getElementById('weekGrid');
  if (!grid) return;
  try {
    const data = await import('./data.js');
    const schedule = data.SCHEDULE || [];
    const days = ['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
    const today = new Date().getDay();
    const todayIdx = today === 0 ? 6 : today - 1;
    const find = (day) => schedule.find(s => (s.day || '').toLowerCase().startsWith(day.toLowerCase().slice(0,3)));
    grid.innerHTML = days.map((d, i) => {
      const item = find(d);
      return `
        <div class="week-day ${i === todayIdx ? 'today' : ''} ${item ? 'has-stream' : ''}">
          <div class="week-day-name">${d}</div>
          ${item ? `<div class="week-day-time">${item.time || ''}</div><div class="week-day-note">${item.note || ''}</div>` : '<div class="week-day-empty">—</div>'}
        </div>
      `;
    }).join('');
  } catch (e) {}
}
if (page === 'schedule') initWeekGrid();
/* ===== WATCH PROGRESS ===== */
async function initProgress() {
  const box = document.getElementById('watchProgress');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const total = (data.VIDEOS || []).length;
    if (!total) return;
    let watched = [];
    try { watched = JSON.parse(localStorage.getItem('bakki-watched') || '[]'); } catch (e) {}
    const count = watched.length;
    const pct = Math.round((count / total) * 100);
    box.innerHTML = `
      <div class="progress-head">
        <span>Вы посмотрели <b>${count}</b> из <b>${total}</b> видео</span>
        <span class="progress-pct">${pct}%</span>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;
  } catch (e) {}
}
if (page === 'home' || page === 'index') initProgress();
/* ===== VIDEOOBJECT SCHEMA ===== */
function injectVideoObject(v) {
  if (!v || !v.id) return;
  const old = document.getElementById('videoObjectSchema');
  if (old) old.remove();
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'videoObjectSchema';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: v.title || '',
    description: (v.desc || v.title || '').slice(0, 300),
    thumbnailUrl: `https://img.youtube.com/vi/${v.id}/maxresdefault.jpg`,
    uploadDate: v.publishedAt || new Date().toISOString(),
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
  });
  document.head.appendChild(script);
}
/* ===== API ERROR FALLBACK ===== */
function apiErrorFallback(container, message) {
  if (!container) return;
  container.innerHTML = `
    <div class="api-error">
      <p>${message || 'Не удалось загрузить данные. Попробуйте позже.'}</p>
      <button class="chip primary" type="button" onclick="location.reload()">Обновить</button>
    </div>
  `;
}
/* ===== VIDEOS: ?q= and ?tag= ===== */
function initVideosSearchParam() {
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const tag = params.get('tag');
  if (!q && !tag) return;
  const input = document.getElementById('searchInput') || document.querySelector('input[type="search"]');
  if (input && q) {
    input.value = q;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (tag) {
    document.querySelectorAll('[data-tag]').forEach(el => {
      if (el.dataset.tag.toLowerCase() === tag.toLowerCase()) el.click();
    });
  }
}
if (page === 'videos') initVideosSearchParam();
/* ===== SIMILAR VIDEOS ===== */
async function initSimilarVideos(currentId) {
  const box = document.getElementById('similarVideos');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const all = data.VIDEOS || [];
    const current = all.find(v => v.id === currentId);
    if (!current) return;
    const tags = (current.tags || []).map(t => t.toLowerCase());
    const similar = all
      .filter(v => v.id !== currentId)
      .map(v => ({
        v,
        score: (v.tags || []).filter(t => tags.includes(t.toLowerCase())).length
      }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(x => x.v);
    if (!similar.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h3>Похожие видео</h3><div class="similar-grid">' +
      similar.map(v => `
        <a class="similar-card" href="videos.html?video=${v.id}">
          <img src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy" decoding="async">
          <span>${v.title || ''}</span>
        </a>
      `).join('') + '</div>';
  } catch (e) {}
}
/* ===== NOW PLAYING ===== */
async function initNowPlaying() {
  const box = document.getElementById('nowPlaying');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const np = data.NOW_PLAYING;
    if (!np) return;
    box.innerHTML = `
      <div class="now-playing">
        <div class="np-cover">
          <img src="${np.cover || ''}" alt="" loading="lazy" decoding="async">
        </div>
        <div class="np-info">
          <div class="np-label">Сейчас играю</div>
          <h3 class="np-game">${np.game || ''}</h3>
          <p class="np-status">${np.status || ''}</p>
          <p class="np-note">${np.note || ''}</p>
        </div>
      </div>
    `;
  } catch (e) {}
}
if (page === 'home' || page === 'index') initNowPlaying();
/* ===== SWIPE BETWEEN VIDEOS ===== */
function initSwipeVideos() {
  const main = document.querySelector('.video-player, .player-frame, #playerFrame');
  if (!main) return;
  let startX = 0, startY = 0;
  main.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  main.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 60 || Math.abs(dy) > 50) return;
    const params = new URLSearchParams(location.search);
    const currentId = params.get('video');
    if (!currentId) return;
    import('./data.js').then(data => {
      const vids = data.VIDEOS || [];
      const idx = vids.findIndex(v => v.id === currentId);
      if (idx < 0) return;
      const next = dx < 0 ? idx + 1 : idx - 1;
      if (next < 0 || next >= vids.length) return;
      window.location.href = `videos.html?video=${vids[next].id}`;
    });
  }, { passive: true });
}
if (page === 'videos') initSwipeVideos();
/* ===== ACHIEVEMENTS BLOCK ===== */
async function initAchievementsBlock() {
  const box = document.getElementById('achievementsBox');
  if (!box) return;
  let watched = [];
  try { watched = JSON.parse(localStorage.getItem('bakki-watched') || '[]'); } catch (e) {}
  const count = watched.length;
  const list = [
    { label: 'Первый шаг', need: 1, icon: '🌱' },
    { label: '10 видео', need: 10, icon: '🎬' },
    { label: '25 видео', need: 25, icon: '🔥' },
    { label: '50 видео', need: 50, icon: '💎' },
    { label: 'Все видео', need: 9999, icon: '👑' },
  ];
  box.innerHTML = '<div class="ach-grid">' + list.map(a => {
    const ok = count >= a.need;
    return `<div class="ach-item ${ok ? 'unlocked' : ''}">
      <span class="ach-icon">${a.icon}</span>
      <span class="ach-label">${a.label}</span>
    </div>`;
  }).join('') + '</div>';
}
/* ===== SECRET VIDEOS ===== */
function initSecretVideos() {
  const els = document.querySelectorAll('[data-secret-need]');
  if (!els.length) return;
  let watched = [];
  try { watched = JSON.parse(localStorage.getItem('bakki-watched') || '[]'); } catch (e) {}
  const count = watched.length;
  els.forEach(el => {
    const need = parseInt(el.dataset.secretNeed || '0', 10);
    if (count >= need) {
      el.classList.remove('locked');
      el.classList.add('unlocked');
    } else {
      el.classList.add('locked');
      el.title = `Откроется после ${need} просмотров`;
    }
  });
}
/* ===== POLL RESULTS ===== */
function initPollResults() {
  const box = document.getElementById('pollBox');
  if (!box) return;
  const voted = localStorage.getItem('bakki-poll-vote');
  if (!voted) return;
  const bars = box.querySelectorAll('.poll-bar');
  if (!bars.length) return;
  const stored = JSON.parse(localStorage.getItem('bakki-poll-counts') || '{}');
  const total = Object.values(stored).reduce((a, b) => a + b, 0) || 1;
  bars.forEach(bar => {
    const opt = bar.dataset.option;
    const count = stored[opt] || 0;
    const pct = Math.round((count / total) * 100);
    const fill = bar.querySelector('.poll-fill');
    const label = bar.querySelector('.poll-pct');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = pct + '%';
  });
}
/* ===== TAGS CLOUD ===== */
async function initTagsCloud() {
  const box = document.getElementById('tagsCloud');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const counts = {};
    (data.VIDEOS || []).forEach(v => {
      (v.tags || []).forEach(t => {
        const key = t.toLowerCase();
        counts[key] = (counts[key] || 0) + 1;
      });
    });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (!entries.length) { box.innerHTML = '<p class="empty-note">Тегов пока нет</p>'; return; }
    box.innerHTML = entries.map(([tag, count]) => `
      <a class="tag-chip" href="videos.html?tag=${encodeURIComponent(tag)}">
        #${tag} <span>${count}</span>
      </a>
    `).join('');
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить теги</p>';
  }
}
if (page === 'tags') initTagsCloud();
/* ===== QUIZ ===== */
const QUIZ_QUESTIONS = [
  { q: 'В какой игре ты играешь за Генриха из Скалицы?', a: ['Kingdom Come: Deliverance', 'Red Dead Redemption 2', 'The Witcher 3'], correct: 0 },
  { q: 'Какая игра сломала Bakki (и вас сломает)?', a: ['GTA V', 'Red Dead Redemption 2', 'Cyberpunk 2077'], correct: 1 },
  { q: 'Что такое NOVA RP?', a: ['Ролевой сервер GTA V', 'Шутер', 'Гонки'], correct: 0 },
  { q: 'В какой игре есть персонаж Артур Морган?', a: ['RDR2', 'KCD', 'Fallout 4'], correct: 0 },
  { q: 'Какой жанр у Kingdom Come: Deliverance?', a: ['Хоррор', 'Реалистичная RPG', 'Стратегия'], correct: 1 },
];

function initQuiz() {
  const box = document.getElementById('quizBox');
  if (!box) return;
  let idx = 0, score = 0;
  function render() {
    if (idx >= QUIZ_QUESTIONS.length) {
      const best = parseInt(localStorage.getItem('bakki-quiz-best') || '0', 10);
      if (score > best) localStorage.setItem('bakki-quiz-best', String(score));
      box.innerHTML = `
        <div class="quiz-result">
          <h3>Результат: ${score} из ${QUIZ_QUESTIONS.length}</h3>
          <p>Лучший результат: ${Math.max(score, best)}</p>
          <button class="chip primary" type="button" id="quizRestart">Пройти ещё раз</button>
        </div>
      `;
      box.querySelector('#quizRestart')?.addEventListener('click', () => { idx = 0; score = 0; render(); });
      return;
    }
    const q = QUIZ_QUESTIONS[idx];
    box.innerHTML = `
      <div class="quiz-progress">Вопрос ${idx + 1} из ${QUIZ_QUESTIONS.length}</div>
      <h3 class="quiz-q">${q.q}</h3>
      <div class="quiz-options">
        ${q.a.map((opt, i) => `<button class="quiz-opt" type="button" data-i="${i}">${opt}</button>`).join('')}
      </div>
    `;
    box.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.i, 10);
        if (i === q.correct) { score++; btn.classList.add('correct'); }
        else { btn.classList.add('wrong'); box.querySelector(`.quiz-opt[data-i="${q.correct}"]`)?.classList.add('correct'); }
        box.querySelectorAll('.quiz-opt').forEach(b => b.disabled = true);
        setTimeout(() => { idx++; render(); }, 700);
      });
    });
  }
  render();
}
if (page === 'quiz') initQuiz();
/* ===== PROFILE PAGE ===== */
async function initProfilePage() {
  const box = document.getElementById('profileBox');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const total = (data.VIDEOS || []).length;
    let watched = [];
    try { watched = JSON.parse(localStorage.getItem('bakki-watched') || '[]'); } catch (e) {}
    let favs = [];
    try { favs = JSON.parse(localStorage.getItem('bakki-favorites') || '[]'); } catch (e) {}
    const streak = parseInt(localStorage.getItem('bakki-streak') || '0', 10);
    const pct = total ? Math.round((watched.length / total) * 100) : 0;
    box.innerHTML = `
      <div class="profile-stats">
        <div class="pstat"><b>${watched.length}</b><span>Просмотрено</span></div>
        <div class="pstat"><b>${favs.length}</b><span>В избранном</span></div>
        <div class="pstat"><b>${streak}</b><span>Дней подряд</span></div>
        <div class="pstat"><b>${pct}%</b><span>Канала</span></div>
      </div>
      <div class="profile-progress">
        <div class="progress-head"><span>Прогресс просмотра</span><span class="progress-pct">${pct}%</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="profile-actions">
        <button class="chip" type="button" id="exportProfile">Экспорт профиля (JSON)</button>
        <button class="chip" type="button" id="resetProfile">Сбросить прогресс</button>
      </div>
    `;
    box.querySelector('#exportProfile')?.addEventListener('click', () => {
      const dump = { watched, favs, streak, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bakki-profile.json';
      a.click();
    });
    box.querySelector('#resetProfile')?.addEventListener('click', () => {
      if (!confirm('Сбросить весь прогресс?')) return;
      ['bakki-watched', 'bakki-favorites', 'bakki-streak', 'bakki-last-visit', 'bakki-quiz-best'].forEach(k => localStorage.removeItem(k));
      location.reload();
    });
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить профиль</p>';
  }
}
if (page === 'profile') initProfilePage();
/* ===== SHARE BUTTONS ===== */
function initShareButtons() {
  const actions = document.querySelector('.player-actions');
  if (!actions || document.getElementById('shareSocial')) return;
  const params = new URLSearchParams(location.search);
  const videoId = params.get('video');
  if (!videoId) return;
  const url = `https://bakkiyt.github.io/bakki-site/videos.html?video=${videoId}`;
  const title = encodeURIComponent(document.getElementById('latest-title')?.textContent || 'Видео Bakki');
  const wrap = document.createElement('div');
  wrap.id = 'shareSocial';
  wrap.className = 'share-social';
  wrap.innerHTML = `
    <a class="chip" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${title}" target="_blank" rel="noopener">Telegram</a>
    <a class="chip" href="https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${title}" target="_blank" rel="noopener">ВК</a>
    <a class="chip" href="https://wa.me/?text=${title}%20${encodeURIComponent(url)}" target="_blank" rel="noopener">WhatsApp</a>
    <button class="chip" type="button" id="copyShare">Копировать ссылку</button>
  `;
  actions.appendChild(wrap);
  wrap.querySelector('#copyShare')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(url); if (typeof showToast === 'function') showToast('Ссылка скопирована'); } catch (_) {}
  });
}
if (page === 'videos') initShareButtons();
/* ===== CALENDAR EXPORT (.ics) ===== */
async function initCalendarExport() {
  const box = document.getElementById('scheduleList') || document.querySelector('.schedule-list');
  if (!box || document.getElementById('exportIcs')) return;
  const btn = document.createElement('button');
  btn.id = 'exportIcs';
  btn.className = 'chip';
  btn.type = 'button';
  btn.textContent = 'Экспорт в календарь (.ics)';
  box.parentNode.insertBefore(btn, box);
  btn.addEventListener('click', async () => {
    try {
      const data = await import('./data.js');
      const schedule = data.SCHEDULE || [];
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Bakki//Site//RU',
        'CALSCALE:GREGORIAN',
      ];
      const now = new Date();
      schedule.forEach((s, i) => {
        const dayMap = { 'понедельник': 1, 'вторник': 2, 'среда': 3, 'четверг': 4, 'пятница': 5, 'суббота': 6, 'воскресенье': 0 };
        const dayIdx = Object.keys(dayMap).find(k => (s.day || '').toLowerCase().startsWith(k.slice(0, 3)));
        if (!dayIdx) return;
        const target = new Date(now);
        const diff = (dayMap[dayIdx] - target.getDay() + 7) % 7;
        target.setDate(target.getDate() + diff);
        const [h, m] = (s.time || '18:00').split(':').map(Number);
        target.setHours(h || 18, m || 0, 0, 0);
        const dt = target.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
        lines.push('BEGIN:VEVENT');
        lines.push(`UID:bakki-${i}@site`);
        lines.push(`DTSTART:${dt}`);
        lines.push(`SUMMARY:${s.note || 'Стрим Bakki'}`);
        lines.push(`DESCRIPTION:${s.day} ${s.time}`);
        lines.push('END:VEVENT');
      });
      lines.push('END:VCALENDAR');
      const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bakki-schedule.ics';
      a.click();
      if (typeof showToast === 'function') showToast('Календарь скачан');
    } catch (e) {}
  });
}
if (page === 'schedule') initCalendarExport();
/* ===== BLOG ===== */
async function initBlog() {
  const box = document.getElementById('blogList');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const posts = data.BLOG_POSTS || [];
    if (!posts.length) { box.innerHTML = '<p class="empty-note">Статей пока нет</p>'; return; }
    box.innerHTML = posts.map(p => `
      <article class="blog-card">
        <div class="blog-date">${formatDate(p.date)}</div>
        <h3 class="blog-title">${p.title}</h3>
        <p class="blog-excerpt">${p.excerpt || ''}</p>
        <div class="blog-tags">${(p.tags || []).map(t => `<span class="tag-chip">#${t}</span>`).join('')}</div>
      </article>
    `).join('');
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить блог</p>';
  }
}
if (page === 'blog') initBlog();
/* ===== STREAMS ARCHIVE ===== */
async function initStreams() {
  const box = document.getElementById('streamsList');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const list = data.STREAMS || [];
    if (!list.length) { box.innerHTML = '<p class="empty-note">Стримов пока нет</p>'; return; }
    box.innerHTML = list.map(s => `
      <article class="stream-card">
        <div class="stream-date">${formatDate(s.date)}</div>
        <h3 class="stream-title">${s.title}</h3>
        <div class="stream-meta">${s.duration || ''}</div>
        <div class="stream-tags">${(s.tags || []).map(t => `<span class="tag-chip">#${t}</span>`).join('')}</div>
      </article>
    `).join('');
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить архив</p>';
  }
}
if (page === 'streams') initStreams();
/* ===== SETTINGS PAGE ===== */
function getSettings() {
  try { return JSON.parse(localStorage.getItem('bakki-settings') || '{}'); } catch (e) { return {}; }
}
function saveSettings(s) {
  localStorage.setItem('bakki-settings', JSON.stringify(s));
  applySettings();
}
function applySettings() {
  const s = getSettings();
  // тема
  if (s.theme === 'light') document.body.classList.add('light');
  else if (s.theme === 'dark') document.body.classList.remove('light');
  else if (s.theme === 'auto') {
    const h = new Date().getHours();
    document.body.classList.toggle('light', !(h >= 20 || h < 8));
  }
  // курсор
  document.body.classList.toggle('no-custom-cursor', s.cursor === 'system');
  // анимации
  document.body.classList.toggle('no-anim', s.animations === false);
  // мини-плеер
  document.body.classList.toggle('no-miniplayer', s.miniPlayer === false);
  // прогресс
  document.body.classList.toggle('no-progress', s.showProgress === false);
  // язык
  if (s.lang === 'en') applyLang('en'); else applyLang('ru');
}
async function initSettingsPage() {
  const box = document.getElementById('settingsBox');
  if (!box) return;
  const s = Object.assign({ theme: 'dark', lang: 'ru', cursor: 'fast', animations: true, miniPlayer: true, showProgress: true }, getSettings());
  function row(label, key, options) {
    const cur = s[key];
    return `<div class="set-row">
      <div class="set-label">${label}</div>
      <div class="set-options">
        ${options.map(o => `<button class="set-opt ${cur === o.value ? 'active' : ''}" data-key="${key}" data-value="${o.value}">${o.label}</button>`).join('')}
      </div>
    </div>`;
  }
  box.innerHTML = `
    ${row('Тема', 'theme', [{ value: 'dark', label: 'Тёмная' }, { value: 'light', label: 'Светлая' }, { value: 'auto', label: 'Авто' }])}
    ${row('Язык', 'lang', [{ value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }])}
    ${row('Курсор', 'cursor', [{ value: 'fast', label: 'Акцентный' }, { value: 'system', label: 'Системный' }])}
    ${row('Анимации', 'animations', [{ value: true, label: 'Вкл' }, { value: false, label: 'Выкл' }])}
    ${row('Мини-плеер', 'miniPlayer', [{ value: true, label: 'Вкл' }, { value: false, label: 'Выкл' }])}
    ${row('Прогресс просмотра', 'showProgress', [{ value: true, label: 'Показывать' }, { value: false, label: 'Скрыть' }])}
    <div class="set-actions">
      <button class="chip" id="resetProgress">Сбросить прогресс</button>
      <button class="chip" id="resetSettings">Сбросить настройки</button>
    </div>
  `;
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('.set-opt');
    if (btn) {
      const key = btn.dataset.key;
      let val = btn.dataset.value;
      if (val === 'true') val = true;
      else if (val === 'false') val = false;
      s[key] = val;
      saveSettings(s);
      box.querySelectorAll(`.set-opt[data-key="${key}"]`).forEach(b => b.classList.toggle('active', b.dataset.value === btn.dataset.value));
    }
    if (e.target.id === 'resetProgress') {
      if (!confirm('Сбросить прогресс просмотров?')) return;
      ['bakki-watched', 'bakki-favorites', 'bakki-streak', 'bakki-last-visit', 'bakki-quiz-best'].forEach(k => localStorage.removeItem(k));
      if (typeof showToast === 'function') showToast('Прогресс сброшен');
    }
    if (e.target.id === 'resetSettings') {
      if (!confirm('Сбросить все настройки?')) return;
      localStorage.removeItem('bakki-settings');
      location.reload();
    }
  });
  applySettings();
}
if (page === 'settings') initSettingsPage();
/* ===== GUESS THE GAME ===== */
const GUESS_ITEMS = [
  { id: 'XveyWFT4PxA', answer: 'Red Dead Redemption 2', options: ['Red Dead Redemption 2', 'GTA V', 'The Witcher 3'] },
  { id: 'aLNo4g-Kq18', answer: 'Nova RP', options: ['Nova RP', 'Roblox', 'Minecraft'] },
  { id: 'xZ01ts2Fp2Y', answer: 'Hands Over', options: ['Hands Over', 'Among Us', 'Fall Guys'] },
];
function initGuessGame() {
  const box = document.getElementById('guessBox');
  if (!box) return;
  let idx = 0, score = 0;
  function render() {
    if (idx >= GUESS_ITEMS.length) {
      const best = parseInt(localStorage.getItem('bakki-guess-best') || '0', 10);
      if (score > best) localStorage.setItem('bakki-guess-best', String(score));
      box.innerHTML = `<div class="quiz-result">
        <h3>Результат: ${score} из ${GUESS_ITEMS.length}</h3>
        <p>Лучший результат: ${Math.max(score, best)}</p>
        <button class="chip primary" type="button" id="guessRestart">Ещё раз</button>
      </div>`;
      box.querySelector('#guessRestart')?.addEventListener('click', () => { idx = 0; score = 0; render(); });
      return;
    }
    const it = GUESS_ITEMS[idx];
    box.innerHTML = `
      <div class="quiz-progress">Скриншот ${idx + 1} из ${GUESS_ITEMS.length}</div>
      <img class="guess-img" src="https://img.youtube.com/vi/${it.id}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
      <div class="quiz-options">
        ${it.options.map(o => `<button class="quiz-opt" type="button" data-o="${o}">${o}</button>`).join('')}
      </div>
    `;
    box.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.o === it.answer) { score++; btn.classList.add('correct'); }
        else { btn.classList.add('wrong'); box.querySelector(`.quiz-opt[data-o="${it.answer}"]`)?.classList.add('correct'); }
        box.querySelectorAll('.quiz-opt').forEach(b => b.disabled = true);
        setTimeout(() => { idx++; render(); }, 700);
      });
    });
  }
  render();
}
if (page === 'guess') initGuessGame();
/* ===== WHEEL OF FORTUNE ===== */
async function initWheel() {
  const wheel = document.getElementById('wheel');
  const btn = document.getElementById('spinBtn');
  const result = document.getElementById('wheelResult');
  if (!wheel || !btn) return;
  let items = ['Случайное видео', 'Промокод BAKKI', 'NOVA RP', 'Квиз', 'Блог', 'Shorts'];
  try {
    const data = await import('./data.js');
    if (data.VIDEOS && data.VIDEOS.length) {
      items = data.VIDEOS.slice(0, 6).map(v => v.title || v.id);
    }
  } catch (e) {}
  const colors = ['#ffc300', '#e0a800', '#ffd54d', '#c99a12', '#b8860b', '#ffb347'];
  const step = 360 / items.length;
  wheel.style.background = `conic-gradient(${items.map((_, i) => `${colors[i % colors.length]} ${i * step}deg ${(i + 1) * step}deg`).join(', ')})`;
  wheel.innerHTML = items.map((it, i) => `<div class="wheel-label" style="transform:rotate(${i * step + step / 2}deg)">${it}</div>`).join('');
  btn.addEventListener('click', () => {
    const pick = Math.floor(Math.random() * items.length);
    const angle = 360 * 4 + (360 - pick * step - step / 2);
    wheel.style.transition = 'transform 3s cubic-bezier(.2,.8,.2,1)';
    wheel.style.transform = `rotate(${angle}deg)`;
    setTimeout(() => {
      result.textContent = '🎉 ' + items[pick];
      if (typeof showToast === 'function') showToast('Результат: ' + items[pick]);
    }, 3000);
  });
}
if (page === 'wheel') initWheel();
/* ===== THANKS LIST ===== */
async function initThanks() {
  const box = document.getElementById('thanksList');
  if (!box) return;
  try {
    const data = await import('./data.js');
    const list = data.THANKS || [];
    if (!list.length) { box.innerHTML = '<p class="empty-note">Пока никого</p>'; return; }
    box.innerHTML = '<div class="thanks-grid">' + list.map(t => `
      <div class="thanks-card">
        <b>${t.name || 'Аноним'}</b>
        <span>${t.note || ''}</span>
      </div>
    `).join('') + '</div>';
  } catch (e) {
    box.innerHTML = '<p class="empty-note">Не удалось загрузить</p>';
  }
}
if (page === 'thanks') initThanks();
/* ===== SETTINGS PAGE FIX ===== */
function initSettingsPageFixed() {
  const box = document.getElementById('settingsBox');
  if (!box) return;
  const s = Object.assign({ theme: 'dark', lang: 'ru', cursor: 'fast', animations: true, miniPlayer: true, showProgress: true }, getBakkiSettings());
  function row(label, key, options) {
    const cur = s[key];
    return `<div class="set-row">
      <div class="set-label">${label}</div>
      <div class="set-options">
        ${options.map(o => `<button class="set-opt ${cur === o.value ? 'active' : ''}" data-key="${key}" data-value="${o.value}">${o.label}</button>`).join('')}
      </div>
    </div>`;
  }
  box.innerHTML = `
    ${row('Тема', 'theme', [{ value: 'dark', label: 'Тёмная' }, { value: 'light', label: 'Светлая' }, { value: 'auto', label: 'Авто' }])}
    ${row('Язык', 'lang', [{ value: 'ru', label: 'Русский' }, { value: 'en', label: 'English' }])}
    ${row('Курсор', 'cursor', [{ value: 'fast', label: 'Акцентный' }, { value: 'system', label: 'Системный' }])}
    ${row('Анимации', 'animations', [{ value: true, label: 'Вкл' }, { value: false, label: 'Выкл' }])}
    ${row('Мини-плеер', 'miniPlayer', [{ value: true, label: 'Вкл' }, { value: false, label: 'Выкл' }])}
    ${row('Прогресс просмотра', 'showProgress', [{ value: true, label: 'Показывать' }, { value: false, label: 'Скрыть' }])}
    <div class="set-actions">
      <button class="chip" id="resetProgress">Сбросить прогресс</button>
      <button class="chip" id="resetSettings">Сбросить настройки</button>
    </div>
  `;
  box.addEventListener('click', (e) => {
    const btn = e.target.closest('.set-opt');
    if (btn) {
      const key = btn.dataset.key;
      let val = btn.dataset.value;
      if (val === 'true') val = true;
      else if (val === 'false') val = false;
      s[key] = val;
      localStorage.setItem('bakki-settings', JSON.stringify(s));
      if (typeof applySettingsUnified === 'function') applySettingsUnified();
      box.querySelectorAll(`.set-opt[data-key="${key}"]`).forEach(b => b.classList.toggle('active', b.dataset.value === btn.dataset.value));
    }
    if (e.target.id === 'resetProgress') {
      if (!confirm('Сбросить прогресс просмотров?')) return;
      ['bakki-watched', 'bakki-favorites', 'bakki-streak', 'bakki-last-visit', 'bakki-quiz-best'].forEach(k => localStorage.removeItem(k));
      if (typeof showToast === 'function') showToast('Прогресс сброшен');
    }
    if (e.target.id === 'resetSettings') {
      if (!confirm('Сбросить все настройки?')) return;
      localStorage.removeItem('bakki-settings');
      location.reload();
    }
  });
}
if (document.body.dataset.page === 'settings') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSettingsPageFixed);
  else initSettingsPageFixed();
}