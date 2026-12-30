import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { songs, shows, coverOf } from './data.js';
import { feedItem, esc, bold, art, artSet } from './render.js';
import { strings, tone, audio } from './strings.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // phone address bars hiding must not make the page jump
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.body).getPropertyValue(n);

/* ---------- smooth scroll ---------- */
let lenis;
if (!reduced) {
  lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const headH = () => $('.top').getBoundingClientRect().bottom + 8;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.startsWith('#song/')) return;
  const to = $(a.hash); if (!to || !lenis) return;
  e.preventDefault(); history.pushState(null, '', a.hash); lenis.scrollTo(a.hash === '#top' ? 0 : to, { offset: -headH(), duration: 1.5 });
  to.tabIndex = -1; to.focus({ preventScroll: true });
});

/* ---------- things arrive as you reach them ---------- */
const seen = reduced ? null : new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
  e.target.style.setProperty('--d', `${Math.min(i, 5) * 90}ms`); e.target.classList.add('in'); seen.unobserve(e.target);
}), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
function reveal(els) { if (seen) els.forEach(el => { el.classList.add('rv'); seen.observe(el); }); }
if (!reduced) $$('main h2:not(.vh), .hero h1').forEach(h => { // headings rise word by word from behind a line
  let n = 0;
  [...h.childNodes].filter(x => x.nodeType === 3 && x.data.trim()).forEach(x => {
    const f = document.createDocumentFragment();
    x.data.split(/(\s+)/).forEach(w => { if (!w.trim()) return f.append(w); const o = document.createElement('span'), i = document.createElement('span'); o.className = 'w'; i.textContent = w; i.style.setProperty('--i', n++); o.append(i); f.append(o); });
    x.replaceWith(f);
  });
  h.classList.add('rise'); seen.observe(h);
});
reveal($$('.clips li, .cols p, .life-pic, .life dl > div, .shows li, .list li, .cs tbody tr, .raag-h p, .intro, .sec-h p, .solo-p, .solo-v, .solo-c, .out'));

/* ---------- cards lean and catch the light under the pointer ---------- */
if (matchMedia('(hover: hover)').matches) document.addEventListener('pointermove', e => {
  const c = e.target.closest?.('.btn, .lnk, .clip, .cover, .band-pic'); if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty('--mx', `${x * 100}%`); c.style.setProperty('--my', `${y * 100}%`);
  if (!reduced) { c.style.setProperty('--ry', `${(x - .5) * 9}deg`); c.style.setProperty('--rx', `${(.5 - y) * 9}deg`); }
}, { passive: true });

/* ---------- concerts: next and past sort themselves ---------- */
const today = new Date().toLocaleDateString('en-CA');
$$('#shows li').forEach(li => li.classList.toggle('up', li.dataset.iso >= today && !li.classList.contains('off')));
const next = shows.filter(s => s.iso >= today && !s.off).sort((a, b) => a.iso.localeCompare(b.iso))[0];
if (next) {
  const days = Math.round((Date.parse(next.iso) - Date.parse(today)) / 864e5), box = $('#next');
  $('.now-v', box).textContent = `${next.city}, ${next.d}`;
  $('.now-n', box).textContent = `${days ? `${days} day${days > 1 ? 's' : ''} to go` : 'Today'}. ${next.n}.`;
  box.hidden = false;
}

/* a video without an HD still gets the best one YouTube has */
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && i.src.includes('/maxresdefault') && i.naturalWidth < 200) i.src = i.src.replace('maxresdefault', 'hqdefault'); }, true);
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.src.includes('/maxresdefault')) i.src = i.src.replace('maxresdefault', 'hqdefault'); }, true);

/* ---------- live feed ---------- */
fetch('/api/latest').then(r => r.ok ? r.json() : Promise.reject()).then(v => {
  if (Array.isArray(v) && v.length) { $('#feed').innerHTML = v.map(feedItem).join(''); reveal($$('#feed li')); ScrollTrigger.refresh(); }
}).catch(() => {}); // the built-in list stays

/* ---------- colour of the hour ---------- */
$$('section[data-phase], footer[data-phase]').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', refreshPriority: -1,
  onToggle: t => { if (t.isActive) document.body.dataset.phase = s.dataset.phase; } }));
$$('.top nav a').forEach(a => ScrollTrigger.create({ trigger: a.hash, start: 'top 45%', end: 'bottom 45%', refreshPriority: -1, onToggle: t => t.isActive ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') }));
gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

/* ---------- strings ---------- */
const heroS = strings($('.strings'), { ys: [.5, .57, .64, .71, .78, .85], colour: () => '#d79b86', alpha: .28, reduced });
if (!reduced) {
  [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => heroS.pluck(i, .3, 24), 350 + i * 110));
  gsap.from('.hero-pic', { opacity: 0, scale: 1.06, duration: 2.2, ease: 'power2.out' });
  gsap.from('.hero-txt > :not(h1)', { opacity: 0, y: 36, duration: 1.2, stagger: .12, delay: .3, ease: 'power3.out' });
  gsap.fromTo('.sky i', { y: '62vh' }, { y: '-70vh', ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } }); // the sun comes up as you scroll
  if (matchMedia('(hover: hover)').matches) { // the portrait shifts a little with the pointer
    const px = gsap.quickTo('.hero-pic', 'x', { duration: 1.2, ease: 'power3' }), py = gsap.quickTo('.hero-pic', 'y', { duration: 1.2, ease: 'power3' });
    $('.hero').addEventListener('pointermove', e => { px((.5 - e.clientX / innerWidth) * 26); py((.5 - e.clientY / innerHeight) * 14); }, { passive: true });
  }
  gsap.fromTo('.band-pic', { clipPath: 'inset(16% 20% 16% 20% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top 95%', end: 'top 25%', scrub: true } });
  gsap.fromTo('.band-pic img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top 95%', end: 'top 15%', scrub: true } });
  const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-pic img', { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: st });
  gsap.fromTo('.life figure img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.life-g', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // opening sentence lights up word by word
  const lead = $('#lead'); lead.innerHTML = lead.textContent.split(' ').map(w => `<span>${bold(w)}</span>`).join(' ');
  gsap.fromTo('#lead span', { opacity: .28 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: lead, start: 'top 82%', end: 'bottom 48%', scrub: true } });
}
// covers drift at different speeds on wide screens
gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
  $$('.covers .cover').forEach((a, i) => gsap.fromTo(a, { y: 26 + (i % 4) * 22 }, { y: -(i % 4) * 14, ease: 'none', scrollTrigger: { trigger: a.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
});
// the years slide sideways on wide screens
gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
  const tr = $('.tl-track'), dist = () => tr.scrollWidth - innerWidth;
  gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#tl', start: 'center center', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
});

/* ---------- raag Gunkali: Sa, komal Re, Ma, Pa, komal Dha, Sa ---------- */
const SA = 146.83, notes = [['Sa', 1], ['Re', 16 / 15], ['Ma', 4 / 3], ['Pa', 3 / 2], ['Dha', 8 / 5], ['Sa’', 2]].reverse(); // highest string on top
const harp = $('#harp'), keys = $('#keys');
keys.innerHTML = notes.map(([n]) => `<button type="button">${n}${/Re|Dha/.test(n) ? ' ♭' : ''}</button>`).join('');
const hs = strings($('canvas', harp), { ys: notes.map((_, i) => (i + .5) / 6), colour: () => css('--fg'), alpha: .5, reduced, react: false });
let ready = false;
const play = (i, when = 0) => { tone(SA * notes[i][1], when); setTimeout(() => { hs.pluck(i, .4, 22); const b = keys.children[i]; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 260); }, when * 1000); };
$$('button', keys).forEach((b, i) => b.addEventListener('click', () => { ready = true; play(i); }));
harp.addEventListener('pointerdown', () => { audio(); ready = true; });
harp.addEventListener('click', e => { // a tap plays the nearest string; phones only allow sound once a tap ends
  if (e.target.closest('button')) return;
  const r = harp.getBoundingClientRect(); audio(); ready = true; play(Math.max(0, Math.min(5, Math.floor((e.clientY - r.top) / r.height * 6))));
});
harp.addEventListener('pointermove', e => hs.cross(e, i => { if (ready) tone(SA * notes[i][1]); }));
harp.addEventListener('pointerleave', hs.reset); harp.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') hs.reset(); });
if (matchMedia('(hover: hover)').matches) $('#raag-note').textContent = 'Click the strings once to turn the sound on. It is made in your browser: the raag itself, not a recording by the band.';
$('#phrase').addEventListener('click', e => { ready = true; const seq = [5, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 5]; seq.forEach((n, k) => play(n, k * .42 + (k > 5 ? .3 : 0))); e.target.disabled = true; setTimeout(() => e.target.disabled = false, 5600); });
document.body.addEventListener('transitionend', e => { if (e.target === document.body) hs.redraw(); });

/* ---------- song list ---------- */
$$('.filters button').forEach(b => b.addEventListener('click', () => {
  $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const show = $$('#list li').filter(li => { li.hidden = !!b.dataset.f && li.dataset.group !== b.dataset.f; return !li.hidden; });
  if (!reduced) gsap.fromTo(show, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .025, ease: 'power2.out', clearProps: 'all' });
  ScrollTrigger.refresh();
}));
if (matchMedia('(hover: hover)').matches && !reduced) {
  const pk = $('#peek'), mx = gsap.quickTo(pk, 'x', { duration: .6, ease: 'power3' }), my = gsap.quickTo(pk, 'y', { duration: .6, ease: 'power3' });
  const list = $('#list');
  list.addEventListener('pointermove', e => { mx(Math.min(e.clientX + 28, innerWidth - 300)); my(Math.min(e.clientY + 24, innerHeight - 290)); });
  list.addEventListener('pointerover', e => { const a = e.target.closest('.song'); if (a) { if (pk.getAttribute('src') !== a.dataset.thumb) pk.src = a.dataset.thumb; gsap.to(pk, { opacity: 1, duration: .3 }); } });
  const hide = () => gsap.to(pk, { opacity: 0, duration: .25 });
  list.addEventListener('pointerleave', hide); addEventListener('scroll', hide, { passive: true });
}

/* ---------- sheet: song pages and videos ---------- */
const dlg = $('#sheet'), body = $('.sheet');
const frame = (id, t) => `<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0" title="${esc(t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
const bar = '<div class="sh-bar"><span></span><button type="button" data-close>Close</button></div>';
const order = $$('#list .song').map(a => a.hash.slice(6));
const out = (u, t, c = 'lnk') => `<a class="${c}" href="${u}" target="_blank" rel="noopener">${t}</a>`;
function songHTML(s) {
  const c = coverOf(s);
  const i = order.indexOf(s.id), at = d => songs.find(x => x.id === order[(i + d + order.length) % order.length]), p = at(-1), n = at(1);
  const ly = s.sp ? out(`https://open.spotify.com/track/${s.sp}`, 'Lyrics on Spotify') : out(`https://www.google.com/search?q=${encodeURIComponent(`Kaavish ${s.t} lyrics`)}`, 'Search for the lyrics');
  return `${bar}${frame(s.yt, s.t)}<p class="ur" lang="ur" dir="rtl">${s.ur}</p><h2 id="sh-t">${s.t}</h2><p class="en">${s.en}. ${s.date}.</p>
  <div class="acts">${s.sp ? `<button class="btn" type="button" data-play="${s.sp}">Play in the corner</button>` : ''}${ly}${s.ap ? out(s.ap, 'Apple Music') : ''}${out(`https://www.youtube.com/watch?v=${s.yt}`, 'YouTube')}</div>
  <h3>${s.thin ? 'What we know' : 'What it is about'}</h3><p class="mean">${s.m}</p>${s.note ? `<h3>Release</h3><p>${s.note}</p>` : ''}
  ${c ? `<h3>Cover</h3><a class="sh-cov" href="${art(c, 3000)}" target="_blank" rel="noopener"><img src="${art(c, 800)}" srcset="${artSet(c)}" sizes="(max-width: 700px) 90vw, 380px" width="800" height="800" alt="Cover of ${c.t}"><span>Open full size, ${c.px} × ${c.px}</span></a>` : ''}
  <h3>Credits</h3><dl class="cred">${Object.entries(s.cr).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
  <div class="sh-nav"><a href="#song/${p.id}">Newer: ${p.t}</a><a href="#song/${n.id}">Older: ${n.t}</a></div>`;
}
let opener, title = document.title, soloPause = () => {}; // set once the Faasle player exists
function open(html) {
  soloPause(); body.innerHTML = bold(html); body.scrollTop = 0;
  if (!dlg.open) { opener = document.activeElement; dlg.showModal(); lenis?.stop(); document.body.classList.add('locked'); }
  $('[data-close]', body).focus({ preventScroll: true });
}
function close() { if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => {
  body.innerHTML = ''; document.title = title; lenis?.start(); document.body.classList.remove('locked');
  if (location.hash.startsWith('#song/')) history.replaceState(null, '', location.pathname);
  opener?.focus?.({ preventScroll: true });
});
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); const p = e.target.closest('[data-play]'); if (p) { close(); dock(p.dataset.play); } });
function route() {
  const s = location.hash.startsWith('#song/') && songs.find(x => x.id === location.hash.slice(6));
  if (s) { open(songHTML(s)); document.title = `${s.t} | Kaavish`; } else close();
}
addEventListener('hashchange', route); addEventListener('popstate', route); route();
document.addEventListener('click', e => {
  const v = e.target.closest('[data-video]'); if (!v || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); open(`${bar}${frame(v.dataset.video, v.dataset.title)}<h2 id="sh-t" style="margin-top:1.6rem">${esc(v.dataset.title.replace(/^Kaavish - /, ''))}</h2><div class="acts">${out(v.href, 'Open on YouTube')}</div>`);
});

let ctl, loading; // Spotify
/* ---------- Faasle: the whole song, played by YouTube's own player ---------- */
const solo = (() => {
  const ID = 'JqLFnz7C_Io', box = $('#solo-v'), btn = $('#solo-play'), rng = $('#solo-r'), msg = $('#solo-m'), sec = $('#faasle');
  const ss = strings($('#solo-s'), { ys: [.14, .32, .5, .68, .86], colour: () => '#d79b86', alpha: .4, reduced });
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  let yt, asked = false, want = false, drag = false, tick, beat = 0, slow;
  const show = t => { const d = +rng.max; rng.value = t; rng.style.setProperty('--p', `${t / d * 100}%`); rng.setAttribute('aria-valuetext', `${mmss(t)} of ${mmss(d)}`); $('#solo-now').textContent = mmss(t); };
  const fail = () => { clearTimeout(slow); want = false; msg.textContent = 'The player did not load. Use the play button on the video, or check your connection.'; };
  function state(e) {
    const on = e.data === 1 || e.data === 3; clearInterval(tick);
    sec.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? 'Pause Faasle' : 'Play Faasle');
    if (e.data === 1) {
      clearTimeout(slow); msg.textContent = ''; ctl?.pause();
      const d = Math.floor(yt.getDuration()); if (d) { rng.max = d; $('#solo-len').textContent = mmss(d); }
      tick = setInterval(() => { if (!drag) show(yt.getCurrentTime()); if (beat++ % 2 === 0) ss.pluck((beat >> 1) % 5, .2 + Math.random() * .6, 5 + Math.random() * 7); }, 300);
    }
    if (e.data === 0) show(0);
  }
  function load() {
    if (asked) return; asked = true;
    box.innerHTML = `<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${ID}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}" title="Faasle, studio version, by Kaavish" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    window.onYouTubeIframeAPIReady = () => new YT.Player($('iframe', box), { events: { onReady: e => { yt = e.target; if (want) start(); }, onStateChange: state, onError: fail } });
    const s = Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api', async: true, onerror: fail }); document.head.append(s);
  }
  function start() {
    want = true; clearTimeout(slow); msg.textContent = yt ? '' : 'Loading the song';
    // some phones only start sound from a tap on the video itself
    slow = setTimeout(() => { if (!sec.classList.contains('playing')) msg.textContent = 'Tap the video to start the sound.'; }, 5000);
    if (yt) yt.playVideo(); else load();
  }
  const pause = () => { want = false; clearTimeout(slow); yt?.pauseVideo(); };
  btn.addEventListener('click', () => sec.classList.contains('playing') ? pause() : start());
  rng.addEventListener('input', () => { drag = true; show(+rng.value); });
  rng.addEventListener('change', () => { drag = false; yt?.seekTo(+rng.value, true); if (!yt) show(0); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe(sec);
  return { pause };
})();
soloPause = solo.pause;

/* ---------- Spotify player that stays while you browse ---------- */
function dock(id) {
  solo.pause();
  $('#dock').hidden = false; const uri = `spotify:track:${id}`;
  if (ctl) { ctl.loadUri(uri); ctl.play(); return; }
  if (loading) { loading = uri; return; }
  loading = uri;
  const plain = setTimeout(() => { $('#dock-slot').innerHTML = `<iframe height="80" src="https://open.spotify.com/embed/track/${loading.split(':')[2]}" title="Spotify player" allow="autoplay; encrypted-media"></iframe>`; loading = null; }, 6000);
  window.onSpotifyIframeApiReady = api => { clearTimeout(plain); $('#dock-slot').innerHTML = '<div></div>';
    api.createController($('#dock-slot div'), { uri: loading, height: 80, width: '100%' }, c => { ctl = c; c.addListener('ready', () => c.play()); }); };
  document.head.append(Object.assign(document.createElement('script'), { src: 'https://open.spotify.com/embed/iframe-api/v1', async: true }));
}
$('#dock-x').addEventListener('click', () => { ctl?.pause(); $('#dock').hidden = true; });

document.fonts.ready.then(() => ScrollTrigger.refresh());
