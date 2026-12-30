// Vibrating strings on a canvas, and a small plucked-string synth.
export function strings(canvas, { ys, colour, alpha = .55, reduced, react = true }) {
  const ctx = canvas.getContext('2d');
  let w, h, on = false, raf = 0, last = null;
  const st = ys.map((y, i) => ({ y, a: 0, x: .5, f: 9 + i * 2.2, t: 0 }));
  const size = () => { const d = Math.min(devicePixelRatio, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(0); };
  function draw(dt) {
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = colour(); let live = false;
    for (const s of st) {
      s.t += dt; s.a *= Math.exp(-dt * 1.7); if (s.a < .15) s.a = 0; else live = true;
      const y = s.y * h, swing = s.a * Math.cos(s.t * s.f * 6);
      ctx.globalAlpha = alpha + Math.min(.45, s.a / 26); ctx.lineWidth = 1 + Math.min(1.4, s.a / 12); ctx.beginPath(); ctx.moveTo(0, y);
      if (!s.a) ctx.lineTo(w, y);
      else for (let x = 0; x <= w; x += 8) { const u = x / w, env = Math.sin(Math.PI * u); ctx.lineTo(x, y + swing * env * (Math.cos((u - s.x) * 9) * .6 + .4)); }
      ctx.stroke();
    }
    return live;
  }
  let prev = 0;
  const loop = now => { const live = draw(Math.min(.04, (now - prev) / 1000)); prev = now; raf = on && live ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (!raf && on) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
  const pluck = (i, x = .5, a = 20) => { if (reduced) return; Object.assign(st[i], { a, x, t: 0 }); wake(); };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(canvas);
  // reports each string the pointer crosses
  const cross = (e, cb) => { const r = canvas.getBoundingClientRect(), y = (e.clientY - r.top) / r.height, x = (e.clientX - r.left) / r.width;
    if (last !== null) st.forEach((s, i) => { if ((last - s.y) * (y - s.y) < 0) { pluck(i, x, 8 + Math.min(18, Math.abs(y - last) * 200)); cb?.(i); } }); last = y; };
  if (react) { canvas.parentElement.addEventListener('pointermove', e => cross(e)); canvas.parentElement.addEventListener('pointerleave', () => last = null); }
  return { pluck, cross, redraw: () => { if (!raf) draw(0); }, reset: () => last = null };
}

let ac, out, live = new Set();
export function silence() { // fades out at once, whatever is still ringing
  if (!ac) return; const g = out.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .06);
  live.forEach(s => s.stop(t + .08)); live.clear();
}
export function audio() {
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: play even with the ring switch on silent
  if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); }
  if (ac.state !== 'running') ac.resume();
  out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(.5, ac.currentTime);
  return ac;
}
const cache = new Map();
export function tone(freq) {   // Karplus-Strong: a burst of noise in a decaying loop
  audio(); const sr = ac.sampleRate;
  if (!cache.has(freq)) {
    const n = Math.round(sr / freq), len = sr * 3, b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
    let p = 0; for (let i = 0; i < n; i++) { p = p * .55 + (Math.random() * 2 - 1) * .45; d[i] = p; }
    for (let i = n + 1; i < len; i++) d[i] = (d[i - n] + d[i - n - 1]) * .4985;
    for (let i = 0; i < 2000; i++) d[len - 1 - i] *= i / 2000;
    cache.set(freq, b);
  }
  const s = ac.createBufferSource(); s.buffer = cache.get(freq); s.connect(out); live.add(s); s.onended = () => live.delete(s); s.start();
}
