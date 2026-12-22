const fs = require('fs');

(async () => {
  const KEY = 'AIzaSyADiqRV4cXQX6fhyaYUP53t1jyXgUsUr04';
  const CHANNEL = 'UCFVnfxEu8tQoxROOVxBKa4A';
  const url = `https://www.googleapis.com/youtube/v3/search?key=${KEY}&channelId=${CHANNEL}&part=snippet&order=date&maxResults=20&type=video`;

  const res = await fetch(url);
  if (!res.ok) { console.error('API error', res.status); process.exit(1); }

  const data = await res.json();
  const items = (data.items || []).map(v => ({
    id: v.id.videoId,
    title: v.snippet.title,
    date: v.snippet.publishedAt,
    desc: (v.snippet.description || '').slice(0, 300),
  }));

  const esc = (s) => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Bakki — Видео</title>
  <link>https://bakkiyt.github.io/bakki-site/videos.html</link>
  <description>Новые видео канала Bakki @Bakamoon24</description>
  <language>ru</language>
  <atom:link href="https://bakkiyt.github.io/bakki-site/videos.xml" rel="self" type="application/rss+xml"/>
${items.map(v => `  <item>
    <title>${esc(v.title)}</title>
    <link>https://www.youtube.com/watch?v=${v.id}</link>
    <guid>https://www.youtube.com/watch?v=${v.id}</guid>
    <pubDate>${new Date(v.date).toUTCString()}</pubDate>
    <description>${esc(v.desc)}</description>
  </item>`).join('\n')}
</channel>
</rss>`;

  fs.writeFileSync('videos.xml', xml);
  console.log('Saved', items.length, 'videos');
})();