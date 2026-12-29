// Newest uploads from the band's own YouTube channel, via its public RSS feed.
const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCqYdSvqFYHZp_9NiMI8fxfg';
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export async function getLatest(n = 4) {
  const r = await fetch(FEED, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`feed answered ${r.status}`);
  const xml = await r.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, n).map(([, e]) => ({
    id: e.match(/<yt:videoId>([\w-]+)</)[1],
    title: decode(e.match(/<title>([^<]*)</)[1]),
    date: e.match(/<published>([^<]{10})/)[1],
  }));
}
