const fs = require('fs');

// Public YouTube Atom feed — no API key, no referrer restriction.
// The Data API key in data.js is restricted by HTTP referrers, so it returns
// 403 from GitHub Actions (no Referer header). This feed works from anywhere.
const CHANNEL_ID = 'UCFVnfxEu8tQoxROOVxBKa4A';
const CHANNEL_URL = `https://www.youtube.com/channel/${CHANNEL_ID}`;
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const SITE = 'https://bakkiyt.github.io/bakki-site';
const MAX_ITEMS = 20;
const DESC_LIMIT = 300;

const decode = (s) => String(s)
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&amp;/g, '&');

const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

// First match of a simple tag inside an <entry> block.
const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]).trim() : '';
};

// Attribute of a self-closing tag, e.g. <media:thumbnail url="..."/>
const attr = (block, tag_, name) => {
  const m = block.match(new RegExp(`<${tag_}\\s[^>]*${name}="([^"]*)"`));
  return m ? decode(m[1]).trim() : '';
};

(async () => {
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': 'bakki-site-rss/1.0' },
  });
  if (!res.ok) {
    console.error(`Feed request failed: HTTP ${res.status}`);
    process.exit(1);
  }

  const feed = await res.text();
  const blocks = feed.split('<entry>').slice(1);
  if (!blocks.length) {
    console.error('Feed returned no <entry> blocks — keeping previous videos.xml');
    process.exit(1);
  }

  const items = blocks.slice(0, MAX_ITEMS).map((b) => {
    const id = tag(b, 'yt:videoId');
    let desc = tag(b, 'media:description').replace(/\s+/g, ' ').trim();
    if (desc.length > DESC_LIMIT) desc = desc.slice(0, DESC_LIMIT).trim() + '…';
    return {
      id,
      title: tag(b, 'title') || `https://youtu.be/${id}`,
      link: `https://www.youtube.com/watch?v=${id}`,
      date: tag(b, 'published') || new Date().toISOString(),
      desc,
      thumb: attr(b, 'media:thumbnail', 'url'),
    };
  }).filter((v) => v.id);

  if (!items.length) {
    console.error('No videos parsed — keeping previous videos.xml');
    process.exit(1);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Bakki — Видео</title>
  <link>${SITE}/videos.html</link>
  <description>Новые видео канала Bakki @Bakamoon24</description>
  <language>ru</language>
  <lastBuildDate>${new Date(items[0].date).toUTCString()}</lastBuildDate>
  <atom:link href="${SITE}/videos.xml" rel="self" type="application/rss+xml"/>
${items.map((v) => `  <item>
    <title>${esc(v.title)}</title>
    <link>${v.link}</link>
    <guid>${v.link}</guid>
    <pubDate>${new Date(v.date).toUTCString()}</pubDate>
    <description>${esc(v.desc)}</description>${v.thumb ? `
    <enclosure url="${esc(v.thumb)}" type="image/jpeg" />` : ''}
  </item>`).join('\n')}
</channel>
</rss>
`;

  fs.writeFileSync('videos.xml', xml, 'utf8');
  console.log(`Saved ${items.length} videos`);
})();