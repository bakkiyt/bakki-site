import { CONTENT } from './content.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const OWNER = 'bakkiyt';
const REPO = 'bakki-site';
const PATH = 'assets/js/content.js';
const BRANCH = 'main';

const statusEl = document.getElementById('status');
const tokenInput = document.getElementById('tokenInput');
const saveTokenBtn = document.getElementById('saveToken');
const clearTokenBtn = document.getElementById('clearToken');

function getToken(){ return localStorage.getItem('gh_token') || ''; }
function setToken(t){ localStorage.setItem('gh_token', t); }
function clearToken(){ localStorage.removeItem('gh_token'); }

function showStatus(msg, isError){
  statusEl.textContent = msg;
  statusEl.className = 'admin-status ' + (isError ? 'err' : 'ok');
  statusEl.style.display = 'block';
}

if(getToken()) tokenInput.value = '••••••••••••••••••••';

saveTokenBtn.addEventListener('click', () => {
  const v = tokenInput.value.trim();
  if(!v || v.startsWith('•')){ showStatus('Введи токен', true); return; }
  setToken(v);
  showStatus('Токен сохранён', false);
});

clearTokenBtn.addEventListener('click', () => {
  clearToken();
  tokenInput.value = '';
  showStatus('Токен удалён', false);
});

// ====== TABS ======
document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-pane').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('pane-' + tab.dataset.pane).classList.add('active');
  });
});

// ====== РЕНДЕР СПИСКОВ ======
function renderPosts(list){
  const box = document.getElementById('postsList');
  box.innerHTML = '';
  list.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'admin-item';
    el.innerHTML = `
      <header><b>#${i+1}</b>
        <button class="admin-btn danger" data-remove="${i}">Удалить</button>
      </header>
      <div class="admin-row"><input data-field="date" value="${esc(p.date)}"></div>
      <div class="admin-row"><input data-field="title" value="${esc(p.title)}"></div>
      <div class="admin-row"><textarea data-field="text">${p.text}</textarea></div>`;
    el.querySelector('[data-remove]').addEventListener('click', () => {
      list.splice(i, 1); renderPosts(list);
    });
    box.appendChild(el);
  });
}

function renderVideos(list){
  const box = document.getElementById('videosList');
  box.innerHTML = '';
  list.forEach((v, i) => {
    const el = document.createElement('div');
    el.className = 'admin-item';
    el.innerHTML = `
      <header><b>#${i+1} · ${esc(v.id)}</b>
        <button class="admin-btn danger" data-remove="${i}">Удалить</button>
      </header>
      <div class="admin-row"><input data-field="id" value="${esc(v.id)}"></div>
      <div class="admin-row"><input data-field="title" value="${esc(v.title)}"></div>
      <div class="admin-row"><input data-field="desc" value="${esc(v.desc||'')}"></div>
      <div class="admin-row"><input data-field="published" value="${esc(v.published||'')}"></div>
      <div class="admin-row"><input data-field="tags" value="${esc((v.tags||[]).join(', '))}"></div>`;
    el.querySelector('[data-remove]').addEventListener('click', () => {
      list.splice(i, 1); renderVideos(list);
    });
    box.appendChild(el);
  });
}

function renderTimeline(list){
  const box = document.getElementById('timelineList');
  box.innerHTML = '';
  list.forEach((t, i) => {
    const el = document.createElement('div');
    el.className = 'admin-item';
    el.innerHTML = `
      <header><b>#${i+1}</b>
        <button class="admin-btn danger" data-remove="${i}">Удалить</button>
      </header>
      <div class="admin-row"><input data-field="year" value="${esc(t.year)}"></div>
      <div class="admin-row"><input data-field="text" value="${esc(t.text)}"></div>`;
    el.querySelector('[data-remove]').addEventListener('click', () => {
      list.splice(i, 1); renderTimeline(list);
    });
    box.appendChild(el);
  });
}

function renderGallery(list){
  const box = document.getElementById('galleryList');
  box.innerHTML = '';
  list.forEach((g, i) => {
    const el = document.createElement('div');
    el.className = 'admin-item';
    el.innerHTML = `
      <header><b>#${i+1}</b>
        <button class="admin-btn danger" data-remove="${i}">Удалить</button>
      </header>
      <div class="admin-row"><input data-field="url" value="${esc(g)}"></div>`;
    el.querySelector('[data-remove]').addEventListener('click', () => {
      list.splice(i, 1); renderGallery(list);
    });
    box.appendChild(el);
  });
}

function renderPartners(list){
  const box = document.getElementById('partnersList');
  box.innerHTML = '';
  list.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'admin-item';
    el.innerHTML = `
      <header><b>#${i+1}</b>
        <button class="admin-btn danger" data-remove="${i}">Удалить</button>
      </header>
      <div class="admin-row"><input data-field="name" value="${esc(p.name)}"></div>
      <div class="admin-row"><input data-field="desc" value="${esc(p.desc||'')}"></div>
      <div class="admin-row"><input data-field="url" value="${esc(p.url||'')}"></div>`;
    el.querySelector('[data-remove]').addEventListener('click', () => {
      list.splice(i, 1); renderPartners(list);
    });
    box.appendChild(el);
  });
}

// ====== СБОР ДАННЫХ ======
function collectPosts(){
  return [...document.querySelectorAll('#postsList .admin-item')].map(el => ({
    date: el.querySelector('[data-field="date"]').value,
    title: el.querySelector('[data-field="title"]').value,
    text: el.querySelector('[data-field="text"]').value
  }));
}
function collectVideos(){
  return [...document.querySelectorAll('#videosList .admin-item')].map(el => ({
    id: el.querySelector('[data-field="id"]').value,
    title: el.querySelector('[data-field="title"]').value,
    desc: el.querySelector('[data-field="desc"]').value,
    published: el.querySelector('[data-field="published"]').value,
    author: 'Bakki',
    tags: el.querySelector('[data-field="tags"]').value.split(',').map(s => s.trim()).filter(Boolean)
  }));
}
function collectTimeline(){
  return [...document.querySelectorAll('#timelineList .admin-item')].map(el => ({
    year: el.querySelector('[data-field="year"]').value,
    text: el.querySelector('[data-field="text"]').value
  }));
}
function collectGallery(){
  return [...document.querySelectorAll('#galleryList .admin-item')].map(el =>
    el.querySelector('[data-field="url"]').value
  );
}
function collectPartners(){
  return [...document.querySelectorAll('#partnersList .admin-item')].map(el => ({
    name: el.querySelector('[data-field="name"]').value,
    desc: el.querySelector('[data-field="desc"]').value,
    url: el.querySelector('[data-field="url"]').value
  }));
}

// ====== КНОПКИ ДОБАВЛЕНИЯ ======
document.getElementById('addPost').addEventListener('click', () => {
  CONTENT.posts.push({date:'2026-01-01', title:'Новая новость', text:''});
  renderPosts(CONTENT.posts);
});
document.getElementById('addVideo').addEventListener('click', () => {
  CONTENT.videos.push({id:'', title:'Новое видео', desc:'', published:'2026-01-01T00:00:00Z', author:'Bakki', tags:[]});
  renderVideos(CONTENT.videos);
});
document.getElementById('addTimeline').addEventListener('click', () => {
  CONTENT.timeline.push({year:'2027', text:''});
  renderTimeline(CONTENT.timeline);
});
document.getElementById('addGallery').addEventListener('click', () => {
  CONTENT.gallery.push('');
  renderGallery(CONTENT.gallery);
});
document.getElementById('addPartner').addEventListener('click', () => {
  CONTENT.partners.push({name:'', desc:'', url:''});
  renderPartners(CONTENT.partners);
});

// ====== СОХРАНЕНИЕ В GITHUB ======
async function saveToGitHub(newContent){
  const token = getToken();
  if(!token){ showStatus('Сначала сохрани токен GitHub', true); return; }

  // 1. Получить SHA файла
  const r1 = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}?ref=${BRANCH}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if(!r1.ok){ showStatus('Ошибка получения файла: ' + r1.status, true); return; }
  const fileData = await r1.json();

  // 2. Сформировать content.js
  const json = JSON.stringify(newContent, null, 2);
  const fileText = `export const CONTENT = ${json};\n`;

  // 3. Закодировать в base64 (Unicode-safe)
  const bytes = new TextEncoder().encode(fileText);
  let binary = '';
  bytes.forEach(b => binary += String.fromCharCode(b));
  const base64 = btoa(binary);

  // 4. PUT
  const r2 = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: 'Обновление контента через админку',
      content: base64,
      sha: fileData.sha,
      branch: BRANCH
    })
  });
  if(!r2.ok){
    const err = await r2.json().catch(()=>({}));
    showStatus('Ошибка сохранения: ' + (err.message || r2.status), true);
    return;
  }
  showStatus('Сохранено! Изменения появятся на сайте через ~1 минуту.', false);
}

document.getElementById('savePosts').addEventListener('click', async () => {
  const posts = collectPosts();
  const newContent = { ...CONTENT, posts };
  await saveToGitHub(newContent);
});
document.getElementById('saveVideos').addEventListener('click', async () => {
  const videos = collectVideos();
  const newContent = { ...CONTENT, videos };
  await saveToGitHub(newContent);
});
document.getElementById('saveTimeline').addEventListener('click', async () => {
  const timeline = collectTimeline();
  const newContent = { ...CONTENT, timeline };
  await saveToGitHub(newContent);
});
document.getElementById('saveGallery').addEventListener('click', async () => {
  const gallery = collectGallery();
  const newContent = { ...CONTENT, gallery };
  await saveToGitHub(newContent);
});
document.getElementById('savePartners').addEventListener('click', async () => {
  const partners = collectPartners();
  const newContent = { ...CONTENT, partners };
  await saveToGitHub(newContent);
});

// ====== СТАРТ ======
renderPosts(CONTENT.posts);
renderVideos(CONTENT.videos);
renderTimeline(CONTENT.timeline);
renderGallery(CONTENT.gallery);
renderPartners(CONTENT.partners);