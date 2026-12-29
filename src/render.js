// Turns data.js into HTML at build time, so the page is complete before any script runs.
import { songs, timeline, coke, shows, films, latestFallback, sources } from './data.js';
export const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(songs.map(s => [s.id, s]));

export const feedItem = v => `<li><a class="clip" href="https://www.youtube.com/watch?v=${esc(v.id)}" data-video="${esc(v.id)}" data-title="${esc(v.title)}">
  <span class="frame"><img src="${thumb(esc(v.id))}" alt="" loading="lazy" width="480" height="360"></span>
  <span class="clip-t">${esc(v.title.replace(/^Kaavish - /, ''))}</span>
  <time datetime="${esc(v.date)}">${new Date(v.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></a></li>`;

export const blocks = {
  latest: () => latestFallback.map(feedItem).join(''),
  timeline: () => timeline.map(([y, h, p]) => `<li><span class="yr">${y}</span><h3>${h}</h3><p>${p}</p></li>`).join(''),
  songs: () => [...songs].sort((a, b) => b.y - a.y).map(s => `<li data-group="${s.g}"><a class="song" href="#song/${s.id}" data-thumb="${thumb(s.yt)}">
    <span class="s-t">${s.t}</span><span class="s-en">${s.en}</span><span class="s-g">${s.g}</span><span class="s-y">${s.y}</span><span class="s-ur" lang="ur" dir="rtl">${s.ur}</span></a></li>`).join(''),
  coke: () => coke.map(([n, y, role, x]) => `<tr><th scope="row">${n}</th><td>${y}</td><td>${role}</td><td>${byId[x] ? `<a href="#song/${x}">${byId[x].t}</a>` : x}</td></tr>`).join(''),
  shows: () => shows.map(s => `<li data-iso="${s.iso}"${s.off ? ' class="off"' : ''}><span class="sh-d">${s.d}</span><span class="sh-c">${s.city}</span><span class="sh-v">${s.v}</span><span class="sh-n">${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${s.n}</a>` : s.n}${s.yt ? ` <a href="https://www.youtube.com/watch?v=${s.yt}" data-video="${s.yt}" data-title="${s.city}, ${s.d}">Watch</a>` : ''}</span></li>`).join(''),
  films: () => films.map(([id, t, s]) => `<li><a class="clip" href="https://www.youtube.com/watch?v=${id}" data-video="${id}" data-title="${t}"><span class="frame"><img src="${thumb(id)}" alt="" loading="lazy" width="480" height="360"></span><span class="clip-t">${t}</span><span class="clip-s">${s}</span></a></li>`).join(''),
  sources: () => sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join(''),
  count: () => String(songs.length),
};
