// A 3D concert crowd holding up lights, under moving stage beams. Plain WebGL, no library.
const V = `attribute vec3 p;uniform float t,asp,px,pulse;uniform vec2 cam;varying vec4 c;
void main(){float X=p.x*15.+sin(t*.8+p.z*40.)*.14,Z=1.2+p.y*p.y*30.;
float ring=pulse<0.?0.:exp(-pow(Z-pulse*34.,2.)/7.);
float Y=-1.6+sin(X*.45+t*1.15-Z*.35)*.2+sin(t*1.7+p.z*60.)*.05+ring*.9;
X+=cam.x*(1.8-Z*.02);Y+=cam.y*.35;
gl_Position=vec4(X*1.5/asp,Y*1.5+Z*.12,0.,Z);
gl_PointSize=min(px*(105.+ring*90.)/Z,64.*px);
float red=smoothstep(-.1,.85,p.x+sin(p.z*90.)*.55);
vec3 k=mix(vec3(.05,.88,.86),vec3(1.,.16,.12),red);k=mix(k,vec3(1.,.95,.88),step(.93,fract(p.z*77.))*.7+ring*.5);
float a=(.45+.55*fract(p.z*31.))*smoothstep(32.,12.,Z)*smoothstep(1.,2.6,Z);c=vec4(k*a,a);}`;
const F = `precision mediump float;varying vec4 c;void main(){float d=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=c*(d*d*.55+smoothstep(.72,.9,d)*.8);}`;
const BV = `attribute vec3 p;varying vec2 u;void main(){u=p.xy;gl_Position=vec4(p.xy,0.,1.);}`;
const BF = `precision mediump float;varying vec2 u;uniform float t,asp;void main(){vec3 s=vec3(0.);
for(int i=0;i<4;i++){float f=float(i);vec2 o=vec2((f-1.5)*.62*asp,1.25),d=vec2(u.x*asp,u.y)-o;float a=atan(d.x,-d.y)-sin(t*.32+f*1.9)*.42;
float b=exp(-a*a*90.)*smoothstep(2.3,.1,length(d));s+=mix(vec3(.02,.62,.6),vec3(1.,.1,.07),mod(f,2.))*b*.62;}
gl_FragColor=vec4(s,max(s.r,max(s.g,s.b)));}`;
export function crowd(canvas, reduced) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return { wave() {} };
  const small = innerWidth < 700, N = small ? 1500 : 3000;
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); });
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return new Proxy({}, { get: (o, n) => n === 'id' ? p : (o[n] ??= gl.getUniformLocation(p, n)) }); };
  const buf = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return b; };
  let P, B, pts, quad, w, h, d, on = false, raf = 0, last = 0, t = 4, pulse = -1, cx = 0, cy = 0, tx = 0, ty = 0;
  function init() {
    P = prog(V, F); B = prog(BV, BF); pts = buf(Array.from({ length: N * 3 }, (_, i) => i % 3 === 0 ? Math.random() * 2 - 1 : Math.random())); quad = buf([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  }
  function draw() {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(B.id); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(B.t, t); gl.uniform1f(B.asp, w / h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P.id); gl.bindBuffer(gl.ARRAY_BUFFER, pts); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(P.t, t); gl.uniform1f(P.asp, w / h); gl.uniform1f(P.px, d); gl.uniform1f(P.pulse, pulse); gl.uniform2f(P.cam, cx, cy); gl.drawArrays(gl.POINTS, 0, N);
  }
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; if (pulse >= 0) { pulse += dt * .8; if (pulse > 1.2) pulse = -1; } cx += (tx - cx) * .05; cy += (ty - cy) * .05; draw(); raf = on ? requestAnimationFrame(loop) : 0; };
  const size = () => { d = Math.min(devicePixelRatio, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); draw(); };
  init(); new ResizeObserver(size).observe(canvas);
  if (!reduced) {
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(canvas); // sleeps off screen
    canvas.parentElement.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; });
  canvas.addEventListener('webglcontextrestored', () => { init(); size(); });
  return { wave() { if (!reduced) pulse = 0; } };
}
