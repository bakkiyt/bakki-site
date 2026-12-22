const fs = require('fs');
(async () => {
  const url = 'https://nova-rp.site/novosti/rss.xml';
  const res = await fetch(url, { headers: { 'User-Agent': 'BakkiSiteBot/1.0' } });
  if (!res.ok) { console.error('RSS fetch error:', res.status); process.exit(1); }
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]);
  const get = (block, tag) => {
    const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
    return m ? m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim() : '';
  };
  const news = items.slice(0, 15).map(block => ({
    title: get(block, 'title'),
    date: get(block, 'pubDate'),
    content: get(block, 'description').replace(/<[^>]+>/g, '').trim(),
    url: get(block, 'link'),
  })).filter(n => n.title && n.url);
  fs.writeFileSync('assets/js/nova-news.json', JSON.stringify(news, null, 2));
  console.log('Saved', news.length, 'news from RSS');
})();