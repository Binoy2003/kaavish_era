// Newest uploads from the band's own YouTube channel, via its public RSS feed.
const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCqYdSvqFYHZp_9NiMI8fxfg';
const decode = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export async function getLatest(n = 4) {
  let r;
  for (let i = 0; i < 4; i++) { // YouTube's feed now and then refuses a request, so ask again
    if (i) await new Promise(ok => setTimeout(ok, 300 * i));
    r = await fetch(FEED, { signal: AbortSignal.timeout(2000) }).catch(() => null);
    if (r?.ok) break;
  }
  if (!r?.ok) throw new Error(`feed answered ${r?.status ?? 'nothing'}`);
  const xml = await r.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, n).map(([, e]) => ({
    id: e.match(/<yt:videoId>([\w-]+)</)[1],
    title: decode(e.match(/<title>([^<]*)</)[1]),
    date: e.match(/<published>([^<]{10})/)[1],
  }));
}
