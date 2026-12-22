import { CONTENT } from './content.js';

export const API_KEY = 'AIzaSyADiqRV4cXQX6fhyaYUP53t1jyXgUsUr04';
export const CHANNEL_ID = 'UCFVnfxEu8tQoxROOVxBKa4A';

export const VIDEOS = CONTENT.videos;
export const POSTS = CONTENT.posts;
export const TIMELINE = CONTENT.timeline;
export const GALLERY = CONTENT.gallery;
export const PARTNERS = CONTENT.partners;

export const CHANNEL = {
  subs: '17,9K',
  views: '43K',
  videos: '57',
  since: '2021',
  youtube: 'https://www.youtube.com/@Bakamoon24',
  nova: 'https://novarp.ru/BAKKI',
  vk: 'https://vk.com/bakamoon',
  discord: 'https://discord.gg/mAgJhSRs59',
  telegram: 'https://t.me/BakkiYT',
};

export const EQUIPMENT = [
  { name: 'Микрофон', value: 'FIFINE K669B' },
  { name: 'Наушники', value: 'HyperX Cloud II' },
  { name: 'ПК', value: 'Ryzen 5 + RTX 3060' },
  { name: 'Запись', value: 'OBS Studio' },
];

export const FAVORITE_GAMES = [
  { title: 'Red Dead Redemption 2', cover: 'https://img.youtube.com/vi/XveyWFT4PxA/mqdefault.jpg' },
  { title: 'Nova RP', cover: 'https://img.youtube.com/vi/aLNo4g-Kq18/mqdefault.jpg' },
  { title: 'Hands Over', cover: 'https://img.youtube.com/vi/xZ01ts2Fp2Y/mqdefault.jpg' },
];

export const SCHEDULE = [
  { day: 'Пятница', time: '18:00', note: 'Новое видео' },
  { day: 'Суббота', time: '20:00', note: 'Стрим (если запланирован)' },
];

export const POLL = {
  question: 'Какое видео следующим?',
  options: [
    'Разбор ROB RUN',
    'Nova RP — серия',
    'Хоррор-марафон',
  ],
};

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDuration(total) {
  const s = Math.max(0, Math.floor(total || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

export function formatViews(n) {
  return (Number(n) || 0).toLocaleString('ru-RU');
}
export const NOW_PLAYING = {
  game: 'Red Dead Redemption 2',
  status: 'Прохожу сюжет',
  note: 'Стрим в пятницу 18:00',
  cover: 'https://img.youtube.com/vi/XveyWFT4PxA/mqdefault.jpg',
};
export const BLOG_POSTS = [
  { id: 'rdr2-review', title: 'Почему Red Dead Redemption 2 ломает', date: '2026-12-20', excerpt: 'Разбираем, почему RDR2 — не просто игра, а эмоциональный опыт.', tags: ['RDR2', 'Обзор'] },
  { id: 'nova-start', title: 'Как начать играть в NOVA RP', date: '2026-12-18', excerpt: 'Пошаговый гайд для новичка: от регистрации до первого города.', tags: ['NOVA RP', 'Гайд'] },
  { id: 'kcd-guide', title: 'Kingdom Come: Deliverance — с чего начать', date: '2026-12-15', excerpt: 'Советы по бою, алхимии и прокачке для новичков.', tags: ['KCD', 'Гайд'] },
];
export const STREAMS = [
  { id: 's1', title: 'Стрим: Red Dead Redemption 2 — часть 1', date: '2026-12-19', duration: '2:14:30', tags: ['RDR2', 'Стрим'] },
  { id: 's2', title: 'NOVA RP: первые шаги в городе', date: '2026-12-17', duration: '1:45:12', tags: ['NOVA RP', 'Стрим'] },
  { id: 's3', title: 'Хоррор-марафон: 3 игры за вечер', date: '2026-12-14', duration: '3:02:45', tags: ['Хоррор', 'Стрим'] },
];
export const THANKS = [
  { name: 'Аноним', note: 'За обзоры RDR2' },
  { name: 'Подписчик', note: 'За гайд по NOVA' },
  { name: 'Друг канала', note: 'За стримы' },
];