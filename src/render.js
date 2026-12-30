// Turns data.js into HTML at build time, so the page is complete before any script runs.
import { songs, timeline, coke, shows, films, latestFallback, sources, covers, coverOf } from './data.js';
// 1280x720 is the largest still YouTube serves
export const thumb = id => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
export const art = (c, n) => `${c.u}/${Math.min(n, c.px)}x${Math.min(n, c.px)}bb.jpg`;
export const artSet = c => [400, 800, 1600, 3000].filter((n, i, a) => n <= c.px || (a[i - 1] ?? 0) < c.px).map(n => `${art(c, n)} ${Math.min(n, c.px)}w`).join(', ');
// Sets the band's name in bold wherever it appears in text, leaving tags and attributes alone
export const bold = html => html.replace(/(<[^>]*>)|\bKaavish\b/g, (m, tag) => tag || '<strong class="kv">Kaavish</strong>');
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(songs.map(s => [s.id, s]));

export const feedItem = v => bold(`<li><a class="clip" href="https://www.youtube.com/watch?v=${esc(v.id)}" data-video="${esc(v.id)}" data-title="${esc(v.title)}">
  <span class="frame"><img src="${thumb(esc(v.id))}" alt="" loading="lazy" decoding="async" width="1280" height="720"></span>
  <span class="clip-t">${esc(v.title.replace(/^Kaavish - /, ''))}</span>
  <time datetime="${esc(v.date)}">${new Date(v.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></a></li>`);

export const blocks = {
  latest: () => latestFallback.map(feedItem).join(''),
  timeline: () => timeline.map(([y, h, p]) => `<li><span class="yr">${y}</span><h3>${h}</h3><p>${p}</p></li>`).join(''),
  songs: () => [...songs].sort((a, b) => b.y - a.y).map(s => `<li data-group="${s.g}"><a class="song" href="#song/${s.id}" data-thumb="${coverOf(s) ? art(coverOf(s), 800) : `https://i.ytimg.com/vi/${s.yt}/sddefault.jpg`}">
    <span class="s-t">${s.t}</span><span class="s-en">${s.en}</span><span class="s-g">${s.g}</span><span class="s-y">${s.y}</span><span class="s-ur" lang="ur" dir="rtl">${s.ur}</span></a></li>`).join(''),
  coke: () => coke.map(([n, y, role, x]) => `<tr><th scope="row">${n}</th><td>${y}</td><td>${role}</td><td>${byId[x] ? `<a href="#song/${x}">${byId[x].t}</a>` : x}</td></tr>`).join(''),
  shows: () => shows.map(s => `<li data-iso="${s.iso}"${s.off ? ' class="off"' : ''}><span class="sh-d">${s.d}</span><span class="sh-c">${s.city}</span><span class="sh-v">${s.v}</span><span class="sh-n">${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${s.n}</a>` : s.n}${s.yt ? ` <a href="https://www.youtube.com/watch?v=${s.yt}" data-video="${s.yt}" data-title="${s.city}, ${s.d}">Watch</a>` : ''}</span></li>`).join(''),
  films: () => films.map(([id, t, s]) => `<li><a class="clip" href="https://www.youtube.com/watch?v=${id}" data-video="${id}" data-title="${t}"><span class="frame"><img src="${thumb(id)}" alt="" loading="lazy" decoding="async" width="1280" height="720"></span><span class="clip-t">${t}</span><span class="clip-s">${s}</span></a></li>`).join(''),
  covers: () => covers.map(c => `<li><a class="cover" href="${c.href || `#song/${c.k}`}"${c.href ? ' target="_blank" rel="noopener"' : ''}><span class="sq"><img src="${art(c, 800)}" srcset="${artSet(c)}" sizes="(max-width: 899px) 46vw, 23vw" alt="Cover of ${c.t}" loading="lazy" decoding="async" width="800" height="800"></span><span class="clip-t">${c.t}</span><span class="clip-s">${c.y}</span></a></li>`).join(''),
  sources: () => sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join(''),
  count: () => String(songs.length),
};
