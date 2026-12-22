const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};
const remove = (key) => {
  try { localStorage.removeItem(key); } catch {}
};

export const getWatched = () => read('watched', []);
export const isWatched = (id) => getWatched().includes(id);
export const markWatched = (id) => {
  if (!id) return;
  const arr = getWatched();
  if (!arr.includes(id)) { arr.push(id); write('watched', arr); }
};
export const clearWatched = () => remove('watched');

export const getFavorites = () => read('favorites', []);
export const isFavorite = (id) => getFavorites().includes(id);
export const toggleFavorite = (id) => {
  const arr = getFavorites();
  const i = arr.indexOf(id);
  if (i >= 0) arr.splice(i, 1); else arr.push(id);
  write('favorites', arr);
  return i < 0;
};
export const clearFavorites = () => remove('favorites');

export const getTheme = () => {
  try { return localStorage.getItem('theme'); } catch { return null; }
};
export const setTheme = (t) => {
  try {
    localStorage.setItem('theme', t);
    const s = JSON.parse(localStorage.getItem('bakki-settings') || '{}');
    s.theme = (t === 'light') ? 'light' : 'dark';
    localStorage.setItem('bakki-settings', JSON.stringify(s));
  } catch {}
};

export const getPollVote = () => {
  try { return localStorage.getItem('poll_vote'); } catch { return null; }
};
export const setPollVote = (v) => {
  try { localStorage.setItem('poll_vote', v); } catch {}
};