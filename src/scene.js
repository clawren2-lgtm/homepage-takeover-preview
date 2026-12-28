/* ==========================================================================
   HPU CHAMPIONSHIP TAKEOVER: the 3D scene
   Everything here is drawn live. No video and no model files.
   The mark is extruded from HPU Athletics' own vector logo.
   ========================================================================== */
import * as THREE from './three.js';

export const PURPLE = '#330072', VIOLET = '#6600e4', TINT = '#5a2d9c', LAVENDER = '#c0aef9';
const { Vector3: V3, Color, MathUtils: M } = THREE, TAU = Math.PI * 2;
const clamp01 = x => Math.min(1, Math.max(0, x));
export const ease = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const expoOut = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20270307);

/* ---------- the mark: outlines from the HPU Athletics SVG ---------- */
const MARK = {"plate":"M97.31 26.45C97.18 23.14 96.14 20.38 94.19 18.21C90.95 14.61 85.51 13.13 78.02 13.79C78.02 13.79 74.14 14.14 69.58 14.54L72.27 0.79L13.9 5.99C13.9 5.99 23 15.72 24.63 17.46C23.94 20.94 20.38 39.21 19.97 41.31C17.78 43.24 2.1 57.08 2.1 57.08L49.48 52.85C45.79 56.11 32.39 67.93 32.39 67.93L72.03 64.39C72.03 64.39 74.62 51.14 74.85 49.94C75.14 49.91 75.84 49.85 75.84 49.85C78.48 49.61 80.96 49.01 83.24 48.08C82.49 52.45 81.75 56.72 81.75 56.72C81.49 58.25 81.36 59.73 81.36 61.12C81.36 65.54 82.66 69.22 85.24 72.06C90.59 77.97 98.98 77.37 101.73 77.17C114.36 76.27 122.41 69.38 124.41 57.77C124.41 57.77 126.14 47.66 127.09 42.13C127.83 42.07 128.61 42.02 128.61 42.02L131.71 24L97.31 26.45L97.31 26.45Z","rim":"M98.93 78C95.04 78 88.98 77.25 84.71 72.54C82.01 69.56 80.65 65.72 80.65 61.12C80.65 59.69 80.78 58.16 81.05 56.6L82.33 49.18C80.29 49.9 78.13 50.36 75.91 50.56L75.45 50.6C74.91 53.36 72.73 64.53 72.73 64.53L72.62 65.05L30.3 68.83L47.38 53.75L0 57.98L19.32 40.94L23.86 17.68L12.38 5.41L73.15 0L70.46 13.75L77.96 13.09C85.68 12.4 91.32 13.96 94.71 17.73C96.63 19.86 97.72 22.53 97.98 25.69L132.56 23.22L129.21 42.69L127.7 42.79L125.47 55.78C125.28 56.87 125.15 57.62 125.12 57.83L125.11 57.89C123.05 69.86 114.77 76.96 101.78 77.88C101.11 77.93 100.13 78 98.93 78L98.93 78ZM84.15 46.93L82.46 56.84C82.2 58.33 82.07 59.77 82.07 61.12C82.07 65.36 83.31 68.88 85.76 71.58C90.88 77.23 99.01 76.65 101.68 76.46C113.95 75.59 121.77 68.91 123.7 57.65L123.71 57.65C123.74 57.47 123.82 56.99 124.07 55.53L126.48 41.46L128 41.35L130.85 24.77L96.63 27.21L96.6 26.48C96.48 23.34 95.49 20.72 93.66 18.68C90.58 15.26 85.34 13.86 78.08 14.5L68.7 15.34L71.39 1.58L15.41 6.56L25.39 17.24L20.62 41.69L4.19 56.18L51.57 51.95L34.49 67.03L71.43 63.73C71.92 61.26 73.95 50.86 74.15 49.8L74.26 49.28L75.78 49.14C78.3 48.92 80.72 48.34 82.97 47.42L84.16 46.93L84.15 46.93Z","U":"M121.15 29.32L109.36 30.16L107.85 38.93C107.85 38.93 108.7 38.87 109.26 38.83C108.28 44.5 106.45 55.17 106.45 55.17C105.77 59.18 104.88 59.68 101.66 59.9C100.7 59.97 100.41 60.03 100.19 59.88C99.96 59.73 99.81 59.46 99.81 59.13C99.81 58.71 99.84 58.52 100.01 57.54C100.01 57.54 102.35 43.9 103.15 39.26C103.85 39.21 104.56 39.16 104.56 39.16L106.06 30.4L89.19 31.6L85.65 40.63C85.65 40.63 88.57 40.3 89.21 40.26C88.2 46.15 86.25 57.49 86.25 57.49C86.03 58.77 85.92 59.98 85.92 61.12C85.92 64.37 86.82 67.01 88.62 69C92.08 72.82 97.58 72.89 101.41 72.62C112.03 71.86 118.26 66.61 119.91 57C119.91 57 122.38 42.61 123.2 37.83C123.96 37.78 124.72 37.72 124.72 37.72L126.23 28.96L121.15 29.32L121.15 29.32Z","Ui":"M101.27 34.74L101.16 35.4C100.31 35.47 99.63 36.17 99.48 37.06L96.08 56.87C95.13 62.4 96.59 64.26 101.94 63.88C107.29 63.5 109.44 61.38 110.39 55.85L113.79 36.03C113.94 35.15 113.49 34.53 112.64 34.59L112.76 33.92L121.43 33.3L121.32 33.97C120.47 34.03 119.68 34.74 119.53 35.62L115.98 56.32C114.38 65.62 108.17 68.14 101.12 68.64C94.08 69.15 88.59 67.46 90.18 58.16L93.74 37.46C93.89 36.58 93.33 35.96 92.48 36.02L92.59 35.36L101.27 34.74L101.27 34.74Z","P":"M78.42 18.34L63.91 19.63L59 20.07L57.32 28.67C57.32 28.67 58.92 28.53 59.57 28.47C58.79 32.43 54.76 53.07 54.48 54.5C54.41 54.58 54.33 54.65 54.26 54.71L45.84 62.15L68.21 60.15L69.89 51.54C69.89 51.54 69.37 51.61 68.73 51.67C69.09 49.81 69.37 48.37 69.88 45.8C72.59 45.56 75.44 45.3 75.44 45.3C84.15 44.53 90.8 38.78 92.39 30.66C94.18 21.5 89.48 17.35 78.42 18.34ZM78.49 31.74C78.42 32.06 78.36 32.28 78.31 32.43C78.03 32.52 77.52 32.64 76.56 32.73C76.56 32.73 74.46 32.92 72.36 33.1C72.52 32.24 72.54 32.18 72.7 31.32C75.02 31.12 77.36 30.91 77.36 30.91C78.04 30.85 78.39 30.88 78.58 30.91C78.58 31.06 78.57 31.32 78.49 31.74Z","Pi":"M66.58 42.19L64.18 54.46C64.01 55.34 64.45 55.95 65.3 55.88L65.17 56.54L56.55 57.31C56.55 57.31 58.22 55.86 58.4 54.97L64.12 25.69C64.29 24.8 63.85 24.19 63 24.26L63.13 23.6L77.65 22.31C86.26 21.54 89.68 24.01 88.31 31.03C87.13 37.1 82.62 40.76 76.22 41.33L66.58 42.19ZM69.4 27.71L67.5 37.44L75.78 36.7C79.75 36.35 81.84 35.08 82.56 31.37C83.28 27.67 81.65 26.62 78.14 26.94L69.4 27.71Z","H":"M64.94 14.48L66.63 5.88L62.55 6.24L49.85 7.37L48.17 15.97C48.17 15.97 48.95 15.9 49.59 15.85C49.25 17.62 49.01 18.85 48.53 21.28C45.94 21.51 44.7 21.62 42.11 21.85C42.58 19.43 42.82 18.19 43.17 16.42C43.81 16.36 44.59 16.29 44.59 16.29L46.27 7.69L23.62 9.7L29.4 15.89C29.45 15.94 29.5 16 29.55 16.07C29.25 17.59 24.45 42.16 24.15 43.69C24.08 43.76 24 43.84 23.93 43.9L15.51 51.33L25.44 50.47L38.13 49.34L39.82 40.73C39.82 40.73 39.04 40.8 38.4 40.86C38.78 38.91 39.1 37.26 39.63 34.54C42.22 34.31 43.46 34.2 46.05 33.97C45.52 36.69 45.2 38.34 44.82 40.28C44.18 40.34 43.4 40.41 43.4 40.41L41.72 49.02L57.93 47.45L59.61 38.84C59.61 38.84 59.4 38.99 58.76 39.04C59.48 35.33 62.8 18.32 63.53 14.61C64.17 14.55 64.94 14.48 64.94 14.48L64.94 14.48Z","Hi":"M54.21 41.83C54.03 42.72 54.47 43.33 55.32 43.25L55.19 43.92L46.57 44.68L46.7 44.02C47.55 43.95 48.25 43.23 48.42 42.35L50.9 29.64L36.33 30.93L33.85 43.64C33.68 44.53 34.11 45.14 34.96 45.06L34.83 45.73L26.22 46.5C26.22 46.5 27.89 45.04 28.07 44.16L33.78 14.87C33.96 13.99 32.8 12.79 32.8 12.79L41.42 12.02L41.29 12.68C40.44 12.76 39.74 13.47 39.57 14.36L37.26 26.18L51.83 24.89L54.14 13.06C54.31 12.18 53.88 11.56 53.03 11.64L53.16 10.98L61.77 10.21L61.64 10.87C60.79 10.95 60.1 11.66 59.92 12.55L54.21 41.83Z"};
const K = .06, CX = 66.3, CY = 39;
export const MARK_Y = 2.78;                       /* height of the mark's centre above the court */
const mx = x => (x - CX) * K, my = y => (CY - y) * K;

function outlines(d) {
  const subs = []; let p = null, x = 0, y = 0;
  for (const [, c, a] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (a.match(/-?[\d.]+/g) || []).map(Number);
    if (c === 'M') { p = new THREE.Path(); subs.push(p); p.moveTo(mx(n[0]), my(n[1])); [x, y] = n; }
    if (c === 'L') { if (Math.hypot(n[0] - x, n[1] - y) > .05) p.lineTo(mx(n[0]), my(n[1])); [x, y] = n; }
    if (c === 'C') { p.bezierCurveTo(mx(n[0]), my(n[1]), mx(n[2]), my(n[3]), mx(n[4]), my(n[5])); x = n[4]; y = n[5]; }
  }
  return subs;
}
function shapeOf(d, only) {
  const s = outlines(d), shape = new THREE.Shape(); shape.curves = s[0].curves;
  if (!only) shape.holes = s.slice(1);
  return shape;
}
const extrude = (shape, depth, bevel, steps = 3) => new THREE.ExtrudeGeometry(shape, {
  depth, curveSegments: 14, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: steps });

/* ---------- small helpers for painted textures ---------- */
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function texture(c, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
function drawMark(g, x, y, w, { fill = PURPLE, line = '#fff', flat } = {}) {       /* the logo, painted flat */
  const s = w / 133; g.save(); g.translate(x, y); g.scale(s, s);
  const P = k => new Path2D(MARK[k]);
  if (flat) { g.fillStyle = flat; g.fill(P('rim'), 'evenodd'); for (const l of 'UPH') g.fill(P(l + 'i'), 'evenodd'); }
  else {
    g.fillStyle = fill; g.fill(P('plate')); g.fillStyle = line; g.fill(P('rim'), 'evenodd');
    for (const l of 'UPH') { g.fillStyle = line; g.fill(P(l), 'evenodd'); g.fillStyle = fill; g.fill(P(l + 'i'), 'evenodd'); }
  }
  g.restore();
}

/* ---------- beat sheet, in seconds ---------- */
export const HIT = [.8, 1.36, 1.92];              /* the ball strikes H, P, U */
const BOOM = HIT[2];
export const END = 6.2;                           /* everything has landed by here */

/* scene time runs slow for a moment right after the third strike */
const SLOW = (() => {
  const n = 2400, dt = 1 / 240, a = new Float32Array(n); let s = 0;
  for (let i = 0; i < n; i++) { a[i] = s; const u = i * dt - BOOM; s += dt * (u < 0 ? 1 : u < .5 ? .2 : lerp(.2, 1, ease(.5, 1.05, u))); }
  return t => { const f = Math.max(0, t) / dt, i = f | 0; return i >= n - 1 ? a[n - 1] + (t - (n - 1) * dt) : lerp(a[i], a[i + 1], f - i); };
})();

/* ---------- the ball: a real basketball ----------
   One unit is about 11 inches, so gravity is true to life at this size. The ball is a hollow sphere:
   it rebounds at 78% of its speed off hardwood, and friction at each bounce trades speed for spin. */
export const R = .42;
export const G = 34.5;
const TOPS = [[41, 3.4], [83, 13.5], [114, 25.1]].map(([x, y]) => new V3(mx(x), MARK_Y + my(y) + R, .1));
const UP = new V3(0, 1, 0), _r = new V3(), _t = new V3(), _c = new V3(), _q = new THREE.Quaternion();
export const newBall = (p = new V3(), v = new V3(), w = new V3(), q = new THREE.Quaternion()) => ({ p: p.clone(), v: v.clone(), w: w.clone(), q: q.clone() });

/* one touch between the ball and a surface: n is the surface normal, vs how fast that surface is moving */
export function touch(b, n, vs, e, mu) {
  _r.copy(n).multiplyScalar(-R); _c.crossVectors(b.w, _r).add(b.v); if (vs) _c.sub(vs);
  const vn = _c.dot(n); if (vn >= 0) return 0;
  const jn = -(1 + e) * vn; _t.copy(_c).addScaledVector(n, -vn); const slip = _t.length();
  if (slip > 1e-5) { _t.divideScalar(slip); const jt = Math.min(mu * jn, slip / 2.5); b.v.addScaledVector(_t, -jt); _c.crossVectors(n, _t); b.w.addScaledVector(_c, jt * 1.5 / R); }
  b.v.addScaledVector(n, jn); return -vn;
}
export function spinBall(b, dt) { const w = b.w.length(); if (w > .01) b.q.premultiply(_q.setFromAxisAngle(_t.copy(b.w).divideScalar(w), w * dt)); }
/* one small step in time. Returns how hard it hit the floor, or 0 */
export function stepBall(b, dt) {
  b.p.addScaledVector(b.v, dt); b.p.y -= G * dt * dt / 2; b.v.y -= G * dt; b.v.multiplyScalar(1 - .025 * dt); spinBall(b, dt);
  if (b.p.y >= R) return 0;
  const hard = -b.v.y > 1.5; b.p.y = R; const hit = touch(b, UP, null, hard ? .78 : 0, .55);
  if (!hard) { const k = Math.exp(-dt * .7), sp = Math.hypot(b.v.x, b.v.z), slow = sp > 0 ? Math.max(0, sp * k - .55 * dt) / sp : 0; b.v.x *= slow; b.v.z *= slow; b.w.multiplyScalar(slow > 0 ? k : 0); }
  return hard ? hit : 0;
}

const DT = 1 / 240;
function buildPath(rest) {
  const seg = []; const hop = (t0, t1, a, b) => { const T = t1 - t0; seg.push({ t0, t1, a: a.clone(), v: new V3((b.x - a.x) / T, (b.y - a.y) / T + G * T / 2, (b.z - a.z) / T) }); };
  hop(0, HIT[0], new V3(TOPS[0].x - 4.6 * HIT[0], TOPS[0].y - 1.2, 1.1), TOPS[0]); hop(HIT[0], HIT[1], TOPS[0], TOPS[1]); hop(HIT[1], HIT[2], TOPS[1], TOPS[2]);
  /* lobbed in with backspin. Every strike on the logo changes the spin, the way it does off a rim. */
  const b = newBall(seg[0].a, seg[0].v, new V3(1.2, .6, 11)), out = [], rec = () => out.push(newBall(b.p, b.v, b.w, b.q));
  let i = 0; for (let k = 0; k * DT < HIT[2]; k++) { const T = k * DT; if (i < 2 && T >= seg[i].t1) { b.v.copy(seg[i].v); b.v.y -= G * (seg[i].t1 - seg[i].t0); touch(b, UP, null, .7, .35); i++; }
    const g = seg[i], u = T - g.t0; b.p.set(g.a.x + g.v.x * u, g.a.y + g.v.y * u - G * u * u / 2, g.a.z + g.v.z * u); b.v.set(g.v.x, g.v.y - G * u, g.v.z); spinBall(b, DT); rec(); }
  touch(b, UP, null, .7, .35);
  /* off the U it is free. It leaves with backspin, so the first bounce checks up the way a shot does.
     The amount of backspin is solved so it settles right at its resting spot. */
  const from = TOPS[2], d = new V3(rest.x - from.x, 0, rest.z - from.z), far = d.length(); d.divideScalar(far); const push = far * .76, N = 2300;
  const start = w => newBall(from, new V3(d.x * push, 13, d.z * push), new V3(-d.z * w + .8, .7, d.x * w), b.q);
  let lo = -8, hi = 45; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, c = start(m); for (let j = 0; j < N; j++) stepBall(c, DT); if ((c.p.x - from.x) * d.x + (c.p.z - from.z) * d.z > far) lo = m; else hi = m; }
  const c = start((lo + hi) / 2), bounces = []; for (let j = 0; j < N; j++) { const h = stepBall(c, DT); if (h) bounces.push({ s: out.length * DT, x: c.p.x, z: c.p.z, h }); out.push(newBall(c.p, c.v, c.w, c.q)); }
  return { n: out.length, out, bounces };
}

/* ==========================================================================
   SHADERS
   ========================================================================== */
const NOISE = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

/* light added on top of the picture. Alpha is how much in focus a pixel is, and a glow only sharpens what it covers as much as it is bright,
   so a beam sweeping across the blurred stands leaves no outline. Numbers are three.js constants: custom blending, add, one, one. */
const GLOW = { transparent: true, depthWrite: false, blending: 5, blendEquation: 100, blendSrc: 201, blendDst: 201, blendEquationAlpha: 100, blendSrcAlpha: 201, blendDstAlpha: 201 };

/* leather, baked once into a cube map. A real ball is 9.4 inches across with pebbles about a twelfth of an inch wide:
   small flat domes packed tight with thin valleys, and eight panels between recessed rubber channels.
   rgb is the surface direction. alpha is the valleys from 0 to .5 and the channels from .5 to 1. */
const LEATHER = `
varying vec3 vP;${NOISE}
float seam(vec3 n){
  float a=abs(n.x)/sqrt(max(1e-4,1.-n.x*n.x)),b=abs(n.y)/sqrt(max(1e-4,1.-n.y*n.y));
  vec3 g=vec3(n.x<0.?-1.:1.,-.68*n.y,0.);g-=n*dot(n,g);
  return min(min(a,b),abs(abs(n.x)-(.58+.34*n.y*n.y))/max(.2,length(g)));
}
float peb(vec3 p){
  p*=PEB;vec3 i=floor(p),f=fract(p);float d=9.,e=9.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 r=g+h33(i+g)*.8-f;float q=dot(r,r);if(q<d){e=d;d=q;}else e=min(e,q);}
  d=sqrt(d);return smoothstep(.02,.36,sqrt(e)-d)*(1.-.45*d*d);
}
vec2 H(vec3 p){p=normalize(p);float s=seam(p),k=peb(p);return vec2(k*.0036*smoothstep(.026,.042,s)+smoothstep(.013,.034,s)*.012,k);}
void main(){
  vec3 n=normalize(vP);vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(n,t);float e=.0016;
  vec2 h=H(n);vec3 m=normalize(n-(t*(H(n+t*e).x-h.x)+b*(H(n+b*e).x-h.x))/e);
  float c=smoothstep(.021,.027,seam(n));
  gl_FragColor=vec4(m*.5+.5,mix(1.,(1.-h.y)*.5,c));
}`;

const FULL = `varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

/* ==========================================================================
   THE STAGE
   ========================================================================== */
/* ---------- building without blocking ----------
   The arena is built in small steps. After every few milliseconds of work the page gets a turn, so it can scroll, answer a tap or paint. */
const turn = globalThis.scheduler && scheduler.yield ? () => scheduler.yield() : () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
let since = 0;
export const pace = async (ms = 8) => { const now = performance.now(); if (now - since > 60) since = now; else if (now - since < ms) return; await turn(); since = performance.now(); };

export async function createStage(cv, opt) {
  since = performance.now();
  const low = opt.low;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, context: opt.gl, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = true;
  const scene = new THREE.Scene(); scene.background = new Color('#07020f');
  const cam = new THREE.PerspectiveCamera(35, 1, .3, 120); cam.layers.enable(1);
  const mcam = new THREE.PerspectiveCamera(35, 1, .3, 120);          /* layer 0 only: what the floor reflects */
  const U = { party: { value: 0 }, t: { value: 0 }, s: { value: 0 }, lit: { value: 0 }, hype: { value: 0 }, right: { value: new V3(1, 0, 0) } };

  /* ---------- studio reflections for the glossy surfaces ---------- */
  const envScene = new THREE.Scene();
  const glow = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m); };
  envScene.background = new Color('#0a0418');
  glow('#ffffff', 9, 7, 1.1, 0, 7, 5); glow('#ffffff', 5, 1, 7, -7, 3, 5); glow('#cbbcff', 5, 1, 7, 8, 2, 3);
  glow('#6d28ff', 6, 10, 2, 0, 3, -8); glow('#ffe2c4', 1.2, 12, 5, 0, -6, 2); glow('#8b5cff', 3, 3, 3, -8, -1, -3); glow('#ffffff', 3, 10, .35, 0, 1.4, 9);
  /* ==========================================================================
     POST: soft bloom, film grain, colour
     ========================================================================== */
  const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, o));
  const main = rt(4, 4, { depthBuffer: true, samples: 2 }), soft = [0, 1, 2, 3].map(() => rt(4, 4)), mips = [...Array(6)].map(() => rt(4, 4)), ups = [null, ...[...Array(4)].map(() => rt(4, 4))];
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();
  const pass = (fs, un) => new THREE.ShaderMaterial({ vertexShader: FULL, fragmentShader: `varying vec2 vUv;uniform sampler2D a;uniform vec2 px;${fs}`, uniforms: Object.assign({ a: { value: null }, px: { value: new THREE.Vector2() } }, un), depthTest: false, depthWrite: false });
  const down = pass(`uniform float first;vec4 T(vec2 o){vec4 c=texture2D(a,vUv+o*px);c.rgb=min(c.rgb,vec3(24.));if(first<-.5){c.a=max(1.-clamp(c.a,0.,1.),.004);c.rgb*=c.a;}return c;}
    void main(){vec4 c=T(vec2(0))*.25+(T(vec2(-1,-1))+T(vec2(1,-1))+T(vec2(-1,1))+T(vec2(1,1)))*.125+(T(vec2(-2,0))+T(vec2(2,0))+T(vec2(0,-2))+T(vec2(0,2)))*.0625;
      if(first>.5){float l=max(c.r,max(c.g,c.b));c.rgb*=smoothstep(.75,2.2,l);}gl_FragColor=c;}`, { first: { value: 0 } });
  const up = pass(`uniform sampler2D b;uniform float k,m;void main(){vec4 c=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.)/16.;c+=texture2D(a,vUv+vec2(x,y)*px)*w;}vec4 q=texture2D(b,vUv);gl_FragColor=m<1.?mix(c,q,m):q+c*k;}`, { b: { value: null }, k: { value: .86 }, m: { value: 1 } });
  const comp = pass(`uniform sampler2D bloom,glow,soft,softer;uniform float t,sharp,flash,asp,foot,zoom,near;uniform vec2 pan;${NOISE}
    vec3 film(vec3 x){x*=.86;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 d=vUv-.5;float r2=dot(d*vec2(min(asp,1.4),1.),d*vec2(min(asp,1.4),1.));vec2 ca=d*r2*.0042;
      vec2 mv=pan+d*zoom;float ml=length(mv);mv*=min(1.,.07/max(ml,1e-5));vec3 c;float focus;
      if(ml>.0012){vec4 m=vec4(0.);float j=h21(gl_FragCoord.xy+fract(t)*91.);for(int i=0;i<9;i++){vec4 q=texture2D(a,vUv+mv*((float(i)+j)/9.-.5));m+=vec4(min(q.rgb,vec3(9.)),clamp(q.a,0.,1.));}m/=9.;c=m.rgb;focus=m.a;}
      else{c=vec3(texture2D(a,vUv+ca).r,texture2D(a,vUv).g,texture2D(a,vUv-ca).b);focus=clamp(texture2D(a,vUv).a,0.,1.);}focus=mix(near,1.,focus);vec4 sf=mix(texture2D(softer,vUv),texture2D(soft,vUv),sharp);c=mix(sf.rgb/max(sf.a,1e-3),c,focus);c+=(texture2D(glow,vUv).rgb+texture2D(bloom,vUv).rgb*.86)*.17;c+=flash*vec3(.8,.66,1.25);
      c*=1.-smoothstep(.12,.72,r2)*.72;c*=mix(1.,.16,foot*smoothstep(.40,.06,vUv.y));
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.08);c=film(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
      gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`, { bloom: { value: null }, glow: { value: null }, soft: { value: null }, softer: { value: null }, sharp: { value: 0 }, t: U.t, flash: { value: 0 }, asp: { value: 1 }, foot: { value: 1 }, zoom: { value: 0 }, near: { value: .5 }, pan: { value: new THREE.Vector2() } });
  /* smooth edges. The logo is so much brighter than the arena that ordinary edge smoothing, which runs before the picture is exposed, still leaves steps.
     This runs on the finished picture: it finds an edge, walks along it to see how long the step is, and blends across it. Film grain goes on last so it stays crisp. */
  const edge = pass(`uniform float t;${NOISE}float L(vec2 p){return textureLod(a,p,0.).a;}
    void main(){vec2 p=vUv;vec4 m=textureLod(a,p,0.);vec3 c=m.rgb;float M=m.a,N=L(p+vec2(0.,px.y)),S=L(p-vec2(0.,px.y)),E=L(p+vec2(px.x,0.)),W=L(p-vec2(px.x,0.));float hi=max(M,max(max(N,S),max(E,W))),r=hi-min(M,min(min(N,S),min(E,W)));
      if(r>max(.035,hi*.11)){float nw=L(p+vec2(-px.x,px.y)),ne=L(p+px),sw=L(p-px),se=L(p+vec2(px.x,-px.y));
        bool h=abs(nw-2.*W+sw)+2.*abs(N-2.*M+S)+abs(ne-2.*E+se)>=abs(nw-2.*N+ne)+2.*abs(W-2.*M+E)+abs(sw-2.*S+se);
        float st=h?px.y:px.x,l1=h?S:W,l2=h?N:E,g1=abs(l1-M),g2=abs(l2-M),mid=.5*(M+(g1>=g2?l1:l2)),gs=.25*max(g1,g2);if(g1>=g2)st=-st;
        vec2 q=p+(h?vec2(0.,st*.5):vec2(st*.5,0.)),o=h?vec2(px.x,0.):vec2(0.,px.y),A=q-o,B=q+o;float da=0.,db=0.;bool ea=false,eb=false;
        for(int i=0;i<12;i++){if(!ea)da=L(A)-mid;if(!eb)db=L(B)-mid;ea=ea||abs(da)>=gs;eb=eb||abs(db)>=gs;if(ea&&eb)break;float s=i<5?1.:i<8?2.:i<10?4.:8.;if(!ea)A-=o*s;if(!eb)B+=o*s;}
        float a1=h?p.x-A.x:p.y-A.y,b1=h?B.x-p.x:B.y-p.y;bool far=(a1<b1?da<0.:db<0.)!=(M-mid<0.);float off=far?.5-min(a1,b1)/(a1+b1):0.;
        float s=clamp(abs((2.*(N+S+E+W)+nw+ne+sw+se)/12.-M)/r,0.,1.);s=s*s*(3.-2.*s);off=max(off,s*s*.55);c=textureLod(a,p+(h?vec2(0.,off*st):vec2(off*st,0.)),0.).rgb;}
      c+=(h21(gl_FragCoord.xy+fract(t)*317.)-.5)*.022;gl_FragColor=vec4(c,1.);}`, { t: U.t }), whole = rt(4, 4, { type: THREE.UnsignedByteType });
  const blit = (m, src, dst) => { m.uniforms.a.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); quad.material = m; renderer.setRenderTarget(dst); renderer.render(qs, qc); };
  for (const m of [down, up, comp, edge]) { quad.material = m; renderer.setRenderTarget(m === edge ? null : main); renderer.compile(qs, qc); } renderer.setRenderTarget(null);      /* first in line, because every frame ends with these */

  await pace(); const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(envScene, .015).texture; await pace(0);
  const phys = o => { const m = new THREE.MeshPhysicalMaterial(Object.assign({ envMap: env, envMapIntensity: 1 }, o)); return m; };

  /* ---------- lights ---------- */
  const amb = new THREE.HemisphereLight('#a58cff', '#1a0a2e', .25); scene.add(amb);
  const key = new THREE.SpotLight('#fff6ec', 3000, 60, .3, .7, 2); key.position.set(3.5, 15, 13);
  key.castShadow = true; key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .03; key.shadow.camera.near = 6; key.shadow.camera.far = 45; key.shadow.radius = 5; key.shadow.intensity = .62;
  const rimL = new THREE.SpotLight('#7b3dff', 0, 60, .5, .8, 2); rimL.position.set(-10, 8, -7);
  const rimR = new THREE.SpotLight('#d9ccff', 0, 60, .5, .8, 2); rimR.position.set(10, 9, -6);
  const low1 = new THREE.PointLight('#8a4dff', 0, 16, 2); low1.position.set(0, .7, 3.4);
  for (const l of [key, rimL, rimR]) { scene.add(l, l.target); } scene.add(low1);

  /* Every light is in place, so graphics programs can be built from here on. Each one starts the moment its material exists and compiles on other threads while the rest of the arena is still being made. */
  const slate = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType }), lens = new THREE.PerspectiveCamera(); const head = o => { renderer.setRenderTarget(slate); renderer.compile(o, lens, scene); renderer.setRenderTarget(null); };
  const put = (...list) => { scene.add(...list); list.forEach(head); };
  rimL.target.position.set(0, MARK_Y, 0); rimR.target.position.set(0, MARK_Y, 0);

  /* ---------- the mark ---------- */
  const mark = new THREE.Group(); mark.position.y = MARK_Y; scene.add(mark);
  const hound = texture(canvas(64, 64, (g) => {                      /* the houndstooth from the uniform's side panel, on the edge of the mark */
    g.fillStyle = '#2a0060'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#e9e2ff';
    const u = 16; g.fillRect(0, 0, u * 2, u * 2);
    g.beginPath(); g.moveTo(u * 2, 0); g.lineTo(u * 3, 0); g.lineTo(u * 2, u); g.fill(); g.beginPath(); g.moveTo(u * 4, 0); g.lineTo(u * 4, u); g.lineTo(u * 3, u * 2); g.lineTo(u * 2, u * 2); g.fill();
    g.beginPath(); g.moveTo(0, u * 2); g.lineTo(u, u * 2); g.lineTo(0, u * 3); g.fill(); g.beginPath(); g.moveTo(u * 2, u * 2); g.lineTo(u * 2, u * 3); g.lineTo(u, u * 4); g.lineTo(0, u * 4); g.fill();
  })); hound.wrapS = hound.wrapT = THREE.RepeatWrapping; hound.repeat.set(3.1, 3.1);
  const plateM = phys({ color: '#24003f', metalness: .35, roughness: .32, clearcoat: 1, clearcoatRoughness: .12 });
  const edgeM = phys({ map: hound, metalness: .1, roughness: .38, clearcoat: .7, clearcoatRoughness: .2 });
  const rimM = phys({ color: '#b4adc4', roughness: .3, clearcoat: 1, emissive: '#efe9ff', emissiveIntensity: 0 });
  const D = 1.15;
  const plate = new THREE.Mesh(extrude(shapeOf(MARK.rim, true), D, .05), [plateM, edgeM]); plate.position.z = -D / 2;
  const rim = new THREE.Mesh(extrude(shapeOf(MARK.rim), .1, .03), rimM); rim.position.z = D / 2 + .02;
  mark.add(plate, rim);
  const letters = []; for (const [i, l] of ['H', 'P', 'U'].entries()) { await pace();
    const w = phys({ color: '#b4adc4', roughness: .24, clearcoat: 1, clearcoatRoughness: .08, emissive: '#efe9ff', emissiveIntensity: 0 });
    const p = phys({ color: '#2f0052', metalness: 0, roughness: .42, specularIntensity: .35, clearcoat: .3, clearcoatRoughness: .04, emissive: '#6a10d0', emissiveIntensity: 0 });
    const a = new THREE.Mesh(extrude(shapeOf(MARK[l]), .34 - i * .035, .055, 4), w), b = new THREE.Mesh(extrude(shapeOf(MARK[l + 'i']), .16, .045, 4), p);
    a.position.z = D / 2 + .02; b.position.z = D / 2 + .36 - i * .035; const g = new THREE.Group(); g.add(a, b); mark.add(g); letters.push({ g, w, p });
  }
  /* the back is a real back: the same letters raised on the far side of the same shape, so from behind the logo reads reversed, the way a solid sign does */
  const rear = new THREE.Group(), rearL = letters.map(L => { const g = new THREE.Group(); g.add(...L.g.children.map(m => m.clone())); return g; }); rear.add(rim.clone(), ...rearL); rear.scale.z = -1; mark.add(rear);
  mark.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  head(mark);

  /* ---------- the ball ---------- */
  await pace();
  const size = low ? 768 : 1024;
  const cube = new THREE.WebGLCubeRenderTarget(size, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const tan = new THREE.Scene(), hide = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false,
      vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: LEATHER.replace('PEB', low ? '44.' : '50.') }));
  tan.add(hide); renderer.setRenderTarget(slate); renderer.compile(tan, lens); renderer.setRenderTarget(null);                 /* the leather itself is baked in ready(), once this has compiled */
  await pace(); const stamp = texture(canvas(512, 512, g => drawMark(g, 20, 118, 472, { flat: '#fff' })), false);   /* thin lines, one ink, small and quiet */
  cube.texture.anisotropy = low ? 2 : 6;
  const ballM = phys({ color: '#c4521a', emissive: '#ff6a1a', emissiveIntensity: .11, roughness: .5, specularIntensity: .75, envMapIntensity: .7 });
  ballM.onBeforeCompile = s => {
    s.uniforms.uSkin = { value: cube.texture }; s.uniforms.uStamp = { value: stamp };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;varying mat3 vNM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=normalize(position);vNM=normalMatrix;\n#ifdef USE_INSTANCING\nvNM=normalMatrix*mat3(instanceMatrix);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;varying mat3 vNM;uniform samplerCube uSkin;uniform sampler2D uStamp;vec4 skin;float groove,valley,ink;${NOISE}`)
      .replace('#include <map_fragment>', `vec3 o=normalize(vO);skin=textureCube(uSkin,vec3(-o.x,o.yz));groove=smoothstep(.55,.9,skin.a);valley=min(skin.a*2.,1.);
        diffuseColor.rgb*=(.9+.16*vn(o.xy*5.+o.z*4.))*(1.12-.5*valley);
        vec3 A=normalize(vec3(.315,.46,.83)),B=normalize(cross(vec3(0,1,0),A)),C=cross(A,B);
        vec2 q=vec2(dot(o,B),dot(o,C))/.71+.5;ink=dot(o,A)>.5&&q==clamp(q,0.,1.)?texture2D(uStamp,q).r:0.;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.004,.07),ink*.93);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.009,.011),groove);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(vNM*(skin.xyz*2.-1.));')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{float wide=1.-min(1.,length(skin.xyz*2.-1.));roughnessFactor=mix(min(1.,sqrt(roughnessFactor*roughnessFactor+wide*1.6)+.12*valley),.7,groove);}')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=(1.-groove)*(1.-ink*.4)*(1.1-.5*valley);');
  };
  const makeBall = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), ballM); m.castShadow = true; g.add(m); g.q = m.quaternion; put(g); return g; };
  const ball = makeBall(), extra = makeBall(); extra.visible = false;

  /* ---------- the court ---------- */
  const mirror = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const F = { uMirror: { value: mirror.texture }, uMat: { value: new THREE.Matrix4() }, uWave: { value: -1 }, uGlow: { value: 0 }, uLit: U.lit, uRes: { value: 1 }, uT: U.t, uRip: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, -99, 0)) } };
  const floorM = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .5, metalness: 0 });
  floorM.onBeforeCompile = s => {
    Object.assign(s.uniforms, F);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vM;uniform mat4 uMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vM=uMat*vec4(vW,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW;varying vec4 vM;uniform sampler2D uMirror;uniform float uWave,uGlow,uLit,uT;uniform vec4 uRip[6];${NOISE}
      float line(float d,float w){float a=fwidth(d)*1.2;return 1.-smoothstep(w-a,w+a,abs(d));}
      vec3 court(vec2 p,out float grain){
        float w=.24,row=floor(p.x/w),o=h11(row*7.3)*5.,seg=floor((p.y+o)/3.6);
        float id=h21(vec2(row,seg)),fx=fract(p.x/w),fy=fract((p.y+o)/3.6);
        float far=clamp(1.-fwidth(p.x)/w*1.6,0.,1.);
        grain=vn(vec2(p.x*34.+id*90.,p.y*1.6+id*30.))*.6+vn(vec2(p.x*90.,p.y*5.+id*9.))*.4;
        vec3 c=mix(vec3(.50,.275,.115),vec3(.66,.40,.185),id*.8+.1);c*=mix(1.,.80+.34*grain,far);
        float gap=min(min(fx,1.-fx)*w,min(fy,1.-fy)*3.6);c*=mix(1.,smoothstep(.0,.008,gap)*.55+.45,far);
        /* painted purple: the centre circle under the mark and the lane at the hoop */
        float r=length(p);vec3 pu=vec3(.045,.004,.155)*(.85+.3*grain);
        float lane=max(abs(p.x)-2.5,max(-15.6-p.y,p.y+8.9));
        float a=fwidth(r);
        c=mix(c,pu,1.-smoothstep(5.4-a,5.4+a,r));c=mix(c,pu,1.-smoothstep(-.02,.02,lane));
        float L=max(line(r-5.4,.07),line(r-5.85,.03));
        L=max(L,line(lane,.05));L=max(L,line(length(p-vec2(0.,-8.9))-2.5,.05));
        float arc=length(p-vec2(0.,-14.))-9.2;L=max(L,line(arc,.05)*step(-15.6,p.y));L=max(L,line(p.y+15.7,.06));
        L=max(L,line(abs(p.x)-14.5,.06));
        return mix(c,vec3(.86,.84,.9),L*.92);
      }`)
      .replace('#include <map_fragment>', 'float gr;diffuseColor.rgb=court(vW.xz,gr);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=.42+.2*gr;')
      .replace('#include <opaque_fragment>', `
        vec3 vd=normalize(cameraPosition-vW);float fr=.055+.80*pow(1.-clamp(vd.y,0.,1.),4.2);
        vec2 uv=vM.xy/vM.w;vec2 j=(vec2(gr,h21(floor(vW.xz*vec2(4.17,.28))))-.5)*vec2(.006,.012);
        float dist=length(cameraPosition-vW);float lod=1.2+gr*1.1;
        vec3 rf=vec3(0.);for(int i=-2;i<=2;i++){rf+=textureLod(uMirror,uv+j+vec2(0.,float(i)*.0045),lod).rgb*(i==0?.32:abs(i)==1?.22:.12);}
        outgoingLight+=min(rf,vec3(6.))*fr;
        float r=length(vW.xz-vec2(2.8,.1));float k=uWave;
        float ring=exp(-pow((r-k*17.)/(.25+k*1.5),2.))*exp(-k*2.6)*step(0.,k);
        outgoingLight+=vec3(.55,.30,1.6)*ring*(1.2+.8*gr);
        for(int i=0;i<6;i++){float q=uT-uRip[i].z;if(q<0.||q>1.6)continue;float rr=length(vW.xz-uRip[i].xy);
          outgoingLight+=vec3(.62,.38,1.5)*uRip[i].w*exp(-pow((rr-.35-q*6.5)/(.07+q*.42),2.))*exp(-q*3.4)*(.8+.6*gr);}
        #include <opaque_fragment>`);
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 80), floorM); floor.rotation.x = -Math.PI / 2; floor.position.z = -8; floor.receiveShadow = true; floor.layers.set(1); put(floor);

  /* ---------- the bowl ---------- */
  await pace();
  const TH = M.degToRad(112), onRing = (a, r, y, o = new V3()) => o.set(Math.sin(a) * r * 1.12, y, -2 - Math.cos(a) * r * .9);
  function band(r0, y0, r1, y1, mat, n = 90) {
    const g = new THREE.BufferGeometry(), p = [], uv = [], ix = [], v = new V3();
    for (let i = 0; i <= n; i++) { const a = lerp(-TH, TH, i / n); onRing(a, r0, y0, v); p.push(v.x, v.y, v.z); onRing(a, r1, y1, v); p.push(v.x, v.y, v.z); uv.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; put(m); return m;
  }
  const dark = new THREE.ShaderMaterial({ uniforms: { uLit: U.lit }, side: 2, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform float uLit;void main(){gl_FragColor=vec4(vec3(.010,.004,.022)*(.35+uLit*1.3)*(.6+.8*vUv.y),0.);}' });
  band(18.6, 0, 18.6, 1.0, dark); band(18.6, .3, 30.4, 6.7, dark); band(30.4, 6.7, 30.6, 9.1, dark); band(30.6, 9.0, 38.6, 15.2, dark); band(38.8, 15, 39, 21, dark);

  await opt.fonts; await pace();
  /* LED boards: the ribbon that runs around Qubein Arena, and the courtside boards */
  const strip = texture(canvas(4096, 128, (g, w, h) => {
    const items = [['BIG SOUTH CHAMPIONS', 1], ['*', 1], ['HIGH POINT UNIVERSITY', 1], ['*', 1]]; g.textBaseline = 'middle'; g.font = '700 84px Poppins, sans-serif';
    const W = items.map(i => i[0] === '*' ? 330 : g.measureText(i[0]).width + 190), k = w / W.reduce((a, b) => a + b); let x = 0;
    items.forEach(([t, inv], i) => { const ww = W[i] * k; g.fillStyle = inv ? '#3d0a94' : '#f4f0ff'; g.fillRect(x, 0, ww + 1, h);
      if (t === '*') drawMark(g, x + ww / 2 - 92, 10, 184, inv ? {} : {}); else { g.save(); g.fillStyle = inv ? '#fff' : PURPLE; g.translate(x + ww / 2, h / 2 + 6); g.scale(k, 1); g.textAlign = 'center'; g.fillText(t, 0, 0); g.restore(); } x += ww; }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
  })); strip.wrapS = THREE.RepeatWrapping;
  await pace(); const led = (rep, gain, speed, rows) => new THREE.ShaderMaterial({ side: 2, uniforms: { map: { value: strip }, t: U.t, lit: U.lit, party: U.party, rep: { value: rep }, gain: { value: gain }, sp: { value: speed }, rows: { value: rows } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform sampler2D map;uniform float t,lit,rep,gain,sp,rows,party;${NOISE}void main(){
      vec2 u=vec2(vUv.x*rep+t*sp,vUv.y);vec3 c=texture2D(map,u).rgb;
      vec2 cell=vec2(u.x*rows*32.,u.y*rows);vec2 f=fract(cell)-.5;float dot_=smoothstep(.62,.25,length(f));float a=clamp(1.-max(fwidth(cell.x),fwidth(cell.y))*1.4,0.,1.);
      c*=mix(.62,dot_*1.25,a);float on=smoothstep(0.,1.,lit*1.7-abs(vUv.x-.5)*1.4);on*=step(.35,on)+step(on,.35)*step(.5,h11(floor(t*30.)));
      float run=pow(.5+.5*sin(vUv.x*46.-t*7.),6.);gl_FragColor=vec4(c*gain*on*(1.+party*run*2.4)+vec3(.5,.22,1.5)*party*run*.35*on+vec3(.006,.002,.014),.35);}` });
  band(30.2, 7.25, 30.2, 8.65, led(2.5, .95, .008, 34)); band(18.4, .12, 18.4, 1.0, led(2.6, .34, -.01, 20));

  /* purple uplights in the arches above the upper bowl */
  const arch = new THREE.ShaderMaterial({ side: 2, uniforms: { lit: U.lit, t: U.t, party: U.party }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform float lit,t,party;void main(){vec2 p=vec2((fract(vUv.x*34.)-.5)*2.,vUv.y*1.25);float w=.62;float d=p.y<.62?abs(p.x)-w:length(vec2(p.x,(p.y-.62)*1.7))-w;
      float in_=1.-smoothstep(-.03,.03,d);float g=exp(-p.y*2.1);gl_FragColor=vec4(mix(vec3(.012,.004,.026)*(.4+lit),vec3(.62,.13,1.35)*g*(.05+lit*.62)*(1.+party*2.2*pow(.5+.5*sin(vUv.x*30.+t*5.),3.)),in_),0.);}` });
  band(38.4, 15.6, 38.4, 19.4, arch);

  /* the crowd: a few thousand fans who jump when it is won */
  await pace();
  const fans = texture(canvas(1024, 256, g => {
    for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 256 + 128, 0); g.lineCap = 'round'; g.lineJoin = 'round';
      const arm = (pts, w = 25) => { g.strokeStyle = '#0f0'; g.lineWidth = w; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
      if (i === 0) { arm([[-42, 140], [-72, 84], [-62, 24]]); arm([[42, 140], [74, 82], [60, 20]]); }
      if (i === 1) { arm([[-42, 140], [-66, 190], [-52, 236]]); arm([[42, 140], [66, 80], [40, 22]]); }
      if (i === 2) { arm([[-42, 142], [-60, 180], [-8, 172]]); arm([[42, 142], [60, 180], [8, 168]]); }
      if (i === 3) { arm([[-42, 140], [-80, 96], [-94, 34]]); arm([[42, 140], [80, 98], [92, 36]]); }
      g.fillStyle = '#f00'; g.beginPath(); g.roundRect(-52, 122, 104, 160, 34); g.fill();
      g.fillStyle = '#0f0'; g.fillRect(-13, 100, 26, 30); g.beginPath(); g.ellipse(0, 82, 27, 33, 0, 0, 7); g.fill();
      g.fillStyle = '#00f'; g.beginPath(); g.ellipse(0, 70, 29, 24, 0, Math.PI, 0); g.fill(); g.restore(); }
  }), false, 4); await pace();
  { const list = [], v = new V3(), rows = [...Array(13)].map((_, i) => [19 + i * .88, .55 + i * .49]).concat([...Array(9)].map((_, i) => [31.2 + i * .85, 9.35 + i * .68]));
    for (const [r, y] of rows) { const n = Math.floor(TH * 2 * r / (low ? .95 : .72)); for (let i = 0; i < n; i++) { if (rnd() < .05) continue; const a = lerp(-TH, TH, (i + rnd() * .5) / n); onRing(a, r, y, v); if (v.z > 9) continue; list.push([v.x, v.y + rnd() * .12, v.z, rnd(), rnd(), a]); } }
    await pace(); const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1.05, 1.25).translate(0, .5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = list.length;
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(0, 3))), 3)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l.slice(3))), 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: fans }, t: U.t, lit: U.lit, hype: U.hype, right: U.right },
      vertexShader: `attribute vec3 aP,aR;varying vec2 vUv;varying vec3 vR;varying float vH;varying float vL;uniform float t,hype,lit;uniform vec3 right;
        void main(){vR=aR;vec3 p=aP;float ph=aR.x*6.28;float f=mix(5.,8.5,aR.y);p.y+=abs(sin(t*f*.5+ph))*hype*.42;
        float pose=hype>.15+aR.y*.4?(aR.x<.4?0.:aR.x<.62?1.:aR.x<.75?2.:3.):2.;vUv=vec2((uv.x+pose)*.25,uv.y);
        p+=right*position.x*(aR.x<.5?1.:-1.)+vec3(0.,position.y,0.);vH=position.y;
        float s=0.;for(int i=0;i<4;i++){float c=sin(t*(.35+float(i)*.13)+float(i)*2.1)*1.5;s+=exp(-pow((aR.z-c)*5.5,2.)-pow((aP.y-6.-5.*sin(t*.4+float(i)*1.7))*.22,2.));}
        vL=(.10+lit*(.42+1.5*s));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 vUv;varying vec3 vR;varying float vH,vL;uniform sampler2D map;uniform float lit;
        void main(){vec4 m=texture2D(map,vUv);if(m.a<.35)discard;
        vec3 shirt=vR.x<.56?vec3(.115,.018,.36):vR.x<.80?vec3(.62,.58,.72):vR.x<.92?vec3(.36,.24,.68):vec3(.05,.03,.09);
        vec3 skin=mix(vec3(.26,.145,.10),vec3(.08,.038,.025),fract(vR.y*7.3));vec3 hair=mix(vec3(.018,.010,.010),vec3(.16,.085,.035),fract(vR.x*13.7));
        vec3 c=shirt*m.r+skin*m.g+hair*m.b;c*=vec3(.86,.78,1.12)*vL*(.45+.75*clamp(vH,0.,1.));gl_FragColor=vec4(c*.62,0.);}` }));
    m.frustumCulled = false; put(m);
    /* phones and camera flashes */
    const n = low ? 260 : 520, pg = new THREE.BufferGeometry(), pp = [], pr = []; for (let i = 0; i < n; i++) { const l = list[Math.floor(rnd() * list.length)]; pp.push(l[0], l[1] + 1, l[2] + .4); pr.push(rnd(), rnd()); }
    pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); pg.setAttribute('aR', new THREE.Float32BufferAttribute(pr, 2));
    const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: U.t, lit: U.lit, px: F.uRes },
      vertexShader: 'attribute vec2 aR;uniform float t,lit,px;varying float vA;void main(){float c=fract(t*(.12+aR.y*.16)+aR.x);float fl=aR.y>.55?exp(-c*c*900.)*9.*lit:0.;vA=(aR.y<.55?.55+.3*sin(t*1.3+aR.x*40.):0.)*(.55+.45*lit)+fl;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=px*(aR.y<.55?.0042:.0125);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float e=vA*exp(-d*d*5.);gl_FragColor=vec4(vec3(.86,.84,1.)*e,min(1.,e*1.4));}' })); pts.frustumCulled = false; put(pts); }

  /* ---------- lamps and light beams ---------- */
  await pace();
  const lamps = []; { const g = new THREE.CircleGeometry(.36, 20), bar = new THREE.Mesh(new THREE.BoxGeometry(34, .18, .18), new THREE.MeshBasicMaterial({ color: '#0b0616' })); bar.position.set(0, 14.6, -11); put(bar);
    const shaft = new THREE.PlaneGeometry(2, 1, 2, 24).translate(0, .5, 0);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#000' })); m.position.set((i - 4) * 3.9, 14.3, -10.8); m.rotation.x = .32; put(m);
      /* a shaft of haze that always faces the camera. It is brightest down the middle, falls to nothing at the sides with no edge to see, and thins out before it reaches the floor or the stands */
      const c = new THREE.Mesh(shaft, new THREE.ShaderMaterial({ ...GLOW, side: 2, uniforms: { t: U.t, on: { value: 0 }, col: { value: new Color(i % 2 ? '#8a5cff' : '#c9b6ff') }, k: { value: i * 3.7 } },
        vertexShader: `varying vec2 vS;varying vec3 vW;varying float vY,vA;void main(){vec3 A=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,D=normalize((modelMatrix*vec4(0.,-1.,0.,0.)).xyz);float y=position.y,w=mix(.42,4.6,pow(y,.85));vec3 p=A+D*y*23.;
          vec3 c=cross(D,normalize(cameraPosition-p));float l=length(c);p+=c/max(l,1e-3)*position.x*w;vS=vec2(position.x*w,w);vY=y;vA=smoothstep(.12,.55,l);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 vS;varying vec3 vW;varying float vY,vA;uniform float t,on,k;uniform vec3 col;${NOISE}void main(){float u=vS.x/vS.y,q=max(0.,1.-u*u),g=q*q*q*(.45+.55*exp(-u*u*5.));
          float f=exp(-vY*2.5)*smoothstep(0.,.05,vY)*(1.-smoothstep(.35,.95,vY))*smoothstep(.2,6.,vW.y);
          float n=.72+.56*vn(vec2(vW.x*.32+t*.12+k,vW.y*.24-t*.05));gl_FragColor=vec4(col*g*f*n*vA*min(on,2.6)*.34,0.);}` }));
      c.position.copy(m.position); c.layers.set(1); c.frustumCulled = false; put(c); lamps.push({ m, c, i }); } }

  /* ---------- three championship banners ---------- */
  const W = 3.6, HB = 5.55;
  const banners = []; for (const [i, yr] of opt.years.entries()) { await pace(4);
    const tx = texture(canvas(1024, 1580, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#4d0c86'); bg.addColorStop(1, '#3c0668'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff'; g.lineWidth = 16; g.strokeRect(38, 38, w - 76, h - 76); g.lineWidth = 5; g.strokeRect(66, 66, w - 132, h - 132);
      drawMark(g, w / 2 - 250, 130, 500, { fill: '#3c0668' });
      g.fillStyle = '#fff'; g.textAlign = 'center'; const fit = (t, y, max, font, cap = 200) => { g.font = font(200); const k = Math.min(cap, 200 * max / g.measureText(t).width); g.font = font(k); g.fillText(t, w / 2, y); };
      fit('BIG SOUTH', 640, 700, s => `800 ${s}px Bitter, serif`); fit('CHAMPIONS', 800, 790, s => `800 ${s}px Bitter, serif`);
      g.fillRect(150, 862, w - 300, 7); g.font = '800 372px Bitter, serif'; const m = g.measureText(yr).width; g.save(); g.translate(w / 2, 1230); g.scale(Math.min(1, 830 / m), 1); g.fillText(yr, 0, 0); g.restore();
      g.fillRect(150, 1318, w - 300, 7); fit(opt.teamLine, 1428, 740, s => `600 ${s}px Poppins, sans-serif`, 72);
    }));
    const u = { map: { value: tx }, t: U.t, drop: { value: 0 }, lit: { value: 0 }, k: { value: i * 2.1 }, hit: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, HB, 24, 40), new THREE.ShaderMaterial({ side: 2, uniforms: u,
      vertexShader: `uniform float t,drop,k,hit;varying vec2 vUv;varying vec3 vN;varying float vD;void main(){vUv=uv;vec3 p=position;float y=1.-uv.y;
        float roll=clamp((y-drop)*8.,0.,1.);float amp=(.05+.13*y)*(1.+hit*2.6);
        float w=sin(p.x*1.5+t*1.15+k)*.6+sin(p.x*2.9-t*.8+k*2.+y*3.)*.4+sin(y*4.-t*1.5+k)*.5*(1.+hit*2.);
        float dx=(cos(p.x*1.5+t*1.15+k)*.9+cos(p.x*2.9-t*.8+k*2.+y*3.)*1.16)*amp;float dy=cos(y*4.-t*1.5+k)*2.*amp/5.;
        p.z+=w*amp;p.y=mix(p.y,${(HB / 2).toFixed(2)}-drop*${HB.toFixed(2)},step(drop,y));vD=y-drop;
        vN=normalize(normalMatrix*vec3(-dx,dy,1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform float lit;varying vec2 vUv;varying vec3 vN;varying float vD;void main(){if(vD>.004)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=texture2D(map,vUv).rgb;
        float l=.18+.95*max(0.,dot(n,normalize(vec3(.35,.55,.75))));float s=pow(max(0.,dot(reflect(-normalize(vec3(-.4,.6,.6)),n),vec3(0.,0.,1.))),14.)*.16;
        c=c*l*(.62+.5*vUv.y)+s*vec3(.8,.7,1.);gl_FragColor=vec4(c*lit,1.);}` }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, W + .3, 10).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4a3a6a' })); pole.position.y = HB / 2;
    const rope = new THREE.Mesh(new THREE.BoxGeometry(.02, 9, .02), pole.material); rope.position.set(-W / 2 + .3, HB / 2 + 4.5, 0); const r2 = rope.clone(); r2.position.x *= -1;
    const g = new THREE.Group(); g.add(m, pole, rope, r2); put(g); banners.push({ g, u });
  }

  /* ---------- the ball's light trail ---------- */
  await pace();
  const SEG = 260, trailG = new THREE.BufferGeometry(); trailG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEG * 6), 3));
  { const a = new Float32Array(SEG * 4), ix = []; for (let i = 0; i < SEG; i++) { a.set([i / (SEG - 1), -1, i / (SEG - 1), 1], i * 4); if (i < SEG - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); } trailG.setAttribute('aU', new THREE.BufferAttribute(a, 2)); trailG.setIndex(ix); }
  const TRAIL = 3.0, trailM = new THREE.ShaderMaterial({ ...GLOW, side: 2, uniforms: { s: U.s },
    vertexShader: 'attribute vec2 aU;varying vec2 vU;void main(){vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vU;uniform float s;void main(){float a=vU.x*${TRAIL.toFixed(1)}-(s-.5);float age=.5-a;if(a>.5||age>.30)discard;float f=pow(1.-clamp(age/.30,0.,1.),2.);float e=exp(-vU.y*vU.y*mix(2.4,6.,age/.30));
      gl_FragColor=vec4(mix(vec3(.45,.16,1.5),vec3(1.5,1.25,2.2),f*f)*e*f*.42,min(1.,e*f*.5));}` });
  const trail = new THREE.Mesh(trailG, trailM); trail.layers.set(1); trail.frustumCulled = false; put(trail);

  /* ---------- sparks where it strikes ---------- */
  const spN = low ? 70 : 140; { }
  const SP = { at: { value: TOPS.map(t => new THREE.Vector4(t.x, t.y - R, t.z, -99)) } };
  const sparkG = new THREE.BufferGeometry(); { const p = [], a = [], b = []; TOPS.forEach((tp, h) => { for (let i = 0; i < spN; i++) { const th = rnd() * 6.283, up = rnd(); const sp = 3 + rnd() * 9 * (h === 2 ? 1.5 : 1); p.push(0, 0, 0); a.push(Math.cos(th) * sp * (1 - up * .5), up * sp * .95 + 1, Math.sin(th) * sp * .8 * (1 - up * .5)); b.push(h, .35 + rnd() * .6); } });
    sparkG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); sparkG.setAttribute('aV', new THREE.Float32BufferAttribute(a, 3)); sparkG.setAttribute('aB', new THREE.Float32BufferAttribute(b, 2)); }
  const sparks = new THREE.Points(sparkG, new THREE.ShaderMaterial({ ...GLOW, uniforms: Object.assign({ s: U.s, px: F.uRes }, SP),
    vertexShader: 'attribute vec3 aV;attribute vec2 aB;uniform float s,px;uniform vec4 at[3];varying float vA;void main(){vec4 A=at[int(aB.x+.5)];float u=s-A.w;float l=u/aB.y;vA=u<0.||l>1.?0.:(1.-l)*(1.-l);vec3 p=A.xyz+aV*(1.-exp(-u*2.5))/2.5+vec3(0.,-9.*u*u*.5,0.);p.y=max(p.y,.03);vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=vA>0.?px*.085/-q.z:0.;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float e=vA*exp(-d*d*4.);gl_FragColor=vec4(vec3(1.6,1.3,2.4)*e*2.2,min(1.,e*2.));}' })); sparks.layers.set(1); sparks.frustumCulled = false; put(sparks);

  await pace();
  /* ---------- confetti: fired once, then a light fall that never stops ---------- */
  const burstN = low ? 1100 : 2400, fallN = low ? 200 : 420, popN = low ? 320 : 640, N = burstN + fallN + popN;
  const cg = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(.15, .085, 2, 1); cg.index = q.index; cg.attributes.position = q.attributes.position; cg.instanceCount = N; }
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4), Cc = new Float32Array(N * 3), pal = [VIOLET, LAVENDER, '#ffffff', '#7a35ff', '#ffffff', '#9f7bff'].map(c => new Color(c));
  for (let i = 0; i < N; i++) { const kind = i < burstN ? 0 : i < burstN + fallN ? 1 : 2; A.set([kind, rnd(), rnd(), rnd()], i * 4); B.set([rnd(), rnd(), rnd(), kind === 2 ? (i - burstN - fallN) % 4 : rnd()], i * 4); pal[Math.floor(rnd() * pal.length)].toArray(Cc, i * 3); }
  cg.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); cg.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); cg.setAttribute('aC', new THREE.InstancedBufferAttribute(Cc, 3));
  const pops = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, -99)) };
  const conf = { s: U.s, t: U.t, boom: { value: SLOW(BOOM) }, gun: { value: new V3(7.6, .4, 3) }, pops, rel: { value: -99 }, area: { value: new THREE.Vector3(9, 14, 8) }, swirl: { value: 0 } };
  const confetti = new THREE.Mesh(cg, new THREE.ShaderMaterial({ side: 2, uniforms: conf,
    vertexShader: `attribute vec4 aA,aB;attribute vec3 aC;uniform float s,t,boom,rel;uniform vec3 gun,area;uniform float swirl;uniform vec4 pops[4];varying vec3 vC;varying vec3 vN,vV;
      mat3 rot(vec3 a,float g){float c=cos(g),q=sin(g),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*q,o*a.z*a.x-a.y*q,o*a.x*a.y-a.z*q,o*a.y*a.y+c,o*a.y*a.z+a.x*q,o*a.z*a.x+a.y*q,o*a.y*a.z-a.x*q,o*a.z*a.z+c);}
      void main(){vC=aC;float u,vt=mix(1.25,2.6,aB.y);vec3 p;bool on=true;
        if(aA.x<.5){float b=max(boom,rel);u=(rel>s||rel<0.)?s-boom:s-rel;u-=aB.w*.22;float side=aA.y<.5?-1.:1.;vec3 v;vec3 o=vec3(side*gun.x,gun.y,gun.z);
          float sp=mix(14.,34.,sqrt(aA.z));v=vec3(-side*sp*mix(.05,.62,aA.w),sp*mix(.72,1.05,aB.x),sp*mix(-.62,.12,aB.z));
          if(fract(aA.y*2.)<.34){o=vec3((aA.w-.5)*7.,.6,-1.6);v=vec3((aA.w-.5)*sp*.75,sp*mix(.7,1.0,aB.x),(aB.z-.62)*sp*.55);}
          float k=2.1,e=1.-exp(-k*max(u,0.));p=o+v*e/k-vec3(0.,vt*(max(u,0.)-e/k),0.);on=u>0.;}
        else if(aA.x<1.5){float cyc=area.y/vt;u=s-boom-.5-aA.y*cyc;on=u>0.;float w=mod(u,cyc);p=vec3((aA.z-.5)*2.*area.x,area.y-w*vt,(aA.w-.62)*2.*area.z);}
        else{vec4 q=pops[int(aB.w+.5)];u=t-q.w;on=u>0.&&u<7.;float th=aA.y*6.283,sp=mix(3.,11.,aA.z);vec3 v=vec3(cos(th)*sp*.8,sp*mix(.2,1.1,aA.w),sin(th)*sp*.55);float e=1.-exp(-2.4*max(u,0.));p=q.xyz+v*e/2.4-vec3(0.,vt*(max(u,0.)-e/2.4),0.);}
        float fl=smoothstep(0.,.9,p.y);float ph=aB.z*50.;
        p.x+=sin(u*mix(1.4,3.,aB.x)+ph)*.34*fl;p.z+=cos(u*mix(1.2,2.6,aB.y)+ph)*.26*fl;
        float rm=length(p.xz)+.001;float sw=swirl*exp(-rm*.16)*fl;p.x+=p.z/rm*sw;p.z-=p.x/rm*sw;
        bool down=p.y<.02;p.y=max(p.y,.012+aB.x*.01);
        vec3 ax=normalize(vec3(aB.x-.5,aB.y-.5,aB.z-.5)+.001);mat3 r=down?rot(vec3(0.,1.,0.),ph)*rot(vec3(1.,0.,0.),1.5708):rot(ax,u*mix(3.,11.,aB.x)+ph);
        vec3 l=position*mix(.75,1.3,aB.z);l.z+=down?0.:l.x*l.x*2.2;l=r*l;vN=normalize(normalMatrix*(r*vec3(0.,0.,1.)));vec4 m=viewMatrix*vec4(p+l,1.);vV=-m.xyz;gl_Position=on&&vV.z>3.2?projectionMatrix*m:vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying vec3 vC,vN,vV;void main(){vec3 n=normalize(vN),v=normalize(vV);if(dot(n,v)<0.)n=-n;float d=max(0.,dot(n,normalize(vec3(.25,.75,.6))));
      float s=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.1,.8,.55)))),18.);gl_FragColor=vec4(vC*(.16+1.05*d)+s*1.8*mix(vec3(1.),vC,.4),1.);}` }));
  confetti.frustumCulled = false; confetti.layers.set(low ? 1 : 0); put(confetti);

  await pace();
  /* ---------- spark fountains on both sides of the logo, like the ones at player introductions ---------- */
  const jetN = low ? 520 : 1500, jg = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(1, 1); jg.index = q.index; jg.attributes.position = q.attributes.position; jg.instanceCount = jetN; const a = new Float32Array(jetN * 4), b = new Float32Array(jetN * 2); for (let i = 0; i < a.length; i++) a[i] = rnd(); for (let i = 0; i < b.length; i++) b[i] = rnd(); jg.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); jg.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 2)); }
  const jet = { t: U.t, on: { value: 0 }, x: { value: 6 }, z: { value: -2.4 } };
  const jets = new THREE.Mesh(jg, new THREE.ShaderMaterial({ ...GLOW, side: 2, uniforms: jet,
    vertexShader: `attribute vec4 aA;attribute vec2 aB;uniform float t,on,x,z;varying float vA;varying vec2 vU;
      vec3 at_(vec3 o,vec3 v,float u){float e=(1.-exp(-1.1*u))/1.1;vec3 p=o+v*e-vec3(0.,9.5*u*u,0.);p.y=abs(p.y);return p;}
      void main(){float L=mix(.55,1.25,aA.x);float u=fract(t/L+aA.y)*L;float th=aA.z*6.283,sp=sqrt(aA.w);vec3 o=vec3((aB.x<.5?-1.:1.)*x,.05,z);
        vec3 v=vec3(cos(th)*sp*1.9,mix(10.,17.5,aB.y),sin(th)*sp*1.9);vec4 a=viewMatrix*vec4(at_(o,v,u),1.),b=viewMatrix*vec4(at_(o,v,max(0.,u-.028)),1.);
        vec2 d=a.xy-b.xy;d=length(d)>1e-4?normalize(d):vec2(0.,1.);vec2 n=vec2(-d.y,d.x);vec4 p=mix(b,a,position.y+.5);p.xy+=n*position.x*.045+d*position.y*.03;
        vA=(1.-u/L)*smoothstep(0.,.04,u);vU=position.xy;gl_Position=fract(aA.x*7.3+aA.z)<on&&u*1.<on*3.?projectionMatrix*p:vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying float vA;varying vec2 vU;void main(){float e=exp(-vU.x*vU.x*14.);gl_FragColor=vec4(mix(vec3(.9,.5,2.6),vec3(3.4,3.,3.8),vA)*vA*e*1.15,min(1.,vA*e*2.));}` }));
  jets.frustumCulled = false; if (low) jets.layers.set(1); put(jets);

  /* ==========================================================================
     LAYOUT AND CAMERA
     ========================================================================== */
  await pace();
  const S = { w: 1, h: 1, asp: 1, narrow: false, dpr: 1, scale: 1, path: null, px: 0, py: 0, sx: 0, sy: 0, blur: 0,
    yaw: -.44, vy: 0, pitch: 0, vp: 0, follow: 0, over: false,          /* turning toward the mouse */
    spin: 0, vs: 0, tip: 0, vt: 0, grab: false,                        /* spinning by hand */
    roll: 0, vr: 0, drop: 0, vd: 0, kick: [0, 0, 0], vk: [0, 0, 0], flash: [0, 0, 0], jet: 0, sq: 0, last: 0,
    live: null, hold: null, acc: 0, busy: 0, pass: null, rip: 0, quiet: false };
  const hero = { p: new V3(), l: new V3() };
  function size_() {
    const w = Math.max(2, Math.round(S.w * S.dpr * S.scale)), h = Math.max(2, Math.round(S.h * S.dpr * S.scale));
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); const n = low || S.dpr >= 1.5 ? 2 : 4; if (main.samples !== n) { main.samples = n; main.dispose(); } main.setSize(w, h);          /* a sharp screen needs less edge smoothing here, and the last pass does the rest */ whole.setSize(w, h);
    const q = low ? .4 : .5; mirror.setSize(Math.round(w * q), Math.round(h * q));
    let a = w, b = h; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips[i].setSize(a, b); if (i && i < 5) ups[i].setSize(a, b); if (i < 3) soft[i].setSize(a, b); if (i === 1) soft[3].setSize(a, b); }
    F.uRes.value = h;
  }
  function resize(w, h, dpr) {
    if (S.w === w && S.h === h && S.dpr === dpr) return;
    S.w = w; S.h = h; S.dpr = dpr; S.asp = w / h; S.narrow = S.asp < .95; comp.uniforms.asp.value = S.asp; size_();
    cam.aspect = mcam.aspect = S.asp; cam.updateProjectionMatrix(); mcam.updateProjectionMatrix();
    const Hv = Math.max(S.narrow ? 15 : 11.4, 8.9 / S.asp), dist = Hv / (2 * Math.tan(M.degToRad(17.5)));
    hero.p.set(0, 1.55, dist); hero.l.set(0, MARK_Y - Hv * (S.narrow ? (h < 700 ? .105 : .075) : .06), 0);
    const deep = (dist + 8) / dist, headroom = hero.p.y + (hero.l.y + Hv / 2 - hero.p.y) * deep - Math.min(.1, 68 / h) * Hv * deep;   /* where a banner's top edge clears the header */
    banners.forEach((b, i) => { const small = S.narrow && h < 700; b.g.scale.setScalar(small ? .74 : S.narrow ? .9 : 1); const sp = small ? 3.1 : S.narrow ? 3.5 : Math.min(8.4, 4.6 * S.asp); b.home = new V3((i - 1) * sp, S.narrow ? headroom - HB * (small ? .37 : .45) : i === 1 ? 8.75 : Math.min(6.7, headroom - HB / 2), S.narrow || i !== 1 ? -8 : -8.6); });
    conf.gun.value.set(S.narrow ? 4.6 : 8.4, .4, 2.6); conf.area.value.set(S.narrow ? 6.5 : 13, 13.5, 8);
    S.jetX = jet.x.value = S.narrow ? 3.5 : Math.min(6.4, Hv * S.asp / 2 - 1.6); S.edge = Hv * S.asp / 2; const rest = S.narrow ? new V3(-2.45, 0, 2.3) : new V3(Math.min(7.3, Hv * S.asp / 2 - 1.1), 0, 1.2); if (!S.path || S.path.rest.distanceTo(rest) > .1) { S.path = buildPath(rest); S.path.rest = rest; }
    /* rebuild the trail to match */
    const P = trailG.attributes.position, a = new V3(), b = new V3(), d = new V3(), side = new V3();
    for (let i = 0; i < SEG; i++) { const s = i / (SEG - 1) * TRAIL; at(s, a); at(s + .01, b); d.subVectors(b, a); if (d.lengthSq() < 1e-9) d.set(1, 0, 0); side.set(-d.y, d.x, 0).normalize(); if (side.lengthSq() < .1) side.set(0, 1, 0); side.multiplyScalar(R * .9 * Math.min(1, ...HIT.map(h => Math.abs(s - h) / .05))); P.setXYZ(i * 2, a.x - side.x, a.y - side.y, a.z - .25); P.setXYZ(i * 2 + 1, a.x + side.x, a.y + side.y, a.z - .25); } P.needsUpdate = true;
  }
  function at(s, o, q) { const p = S.path, f = Math.max(0, s / DT), i = Math.min(p.n - 2, f | 0), k = Math.min(1, f - i); if (q) q.slerpQuaternions(p.out[i].q, p.out[i + 1].q, k); return o.lerpVectors(p.out[i].p, p.out[i + 1].p, k); }

  const cp = new V3(), cl = new V3(), tp = new V3(), tl = new V3(), bp = new V3();
  const shake = (t) => { let a = S.shk; HIT.forEach((h, i) => { if (t > h && t < h + 2) a += Math.exp(-(t - h) * 7) * (i === 2 ? .3 : .12); }); return a; };

  /* ---------- what a strike on the logo does: that letter flashes and gives, the whole mark rocks ---------- */
  function strike(i, power, p) {
    S.flash[i] = Math.max(S.flash[i], Math.min(1.5, power / 8)); S.vk[i] -= Math.min(4, power * .27); S.vd -= Math.min(2.6, power * .15); S.vr += [1, .15, -1][i] * Math.min(1.1, power * .055);
    if (p) SP.at.value[i].set(p.x, p.y, p.z, U.s.value);
  }
  const ripple = (x, z, a) => F.uRip.value[S.rip++ % 6].set(x, z, U.t.value, a);
  const bounced = (x, z, h) => { ripple(x, z, Math.min(1, h / 17)); S.sq = Math.min(.15, h * .0085); };

  /* ---------- the logo as a solid object the ball can hit ---------- */
  await pace();
  const EDGE = outlines(MARK.rim)[0].getPoints(5), HZ = D / 2 + .42, ZC = 0, inv = new THREE.Matrix4(), lp = new V3(), nn = new V3(), vs = new V3(), rr = new V3();
  function hitMark(b, soft = 1) {
    lp.copy(b.p).applyMatrix4(inv); if (Math.abs(lp.x) > 5 || Math.abs(lp.y) > 3.4 || Math.abs(lp.z) > 2) return;
    let best = 1e9, ex = 0, ey = 0, inside = false;
    for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) { const a = EDGE[j], c = EDGE[i], dx = c.x - a.x, dy = c.y - a.y, k = clamp01(((lp.x - a.x) * dx + (lp.y - a.y) * dy) / (dx * dx + dy * dy || 1)), px = a.x + dx * k, py = a.y + dy * k, q = Math.hypot(lp.x - px, lp.y - py);
      if (q < best) { best = q; ex = px; ey = py; } if ((c.y > lp.y) !== (a.y > lp.y) && lp.x < (a.x - c.x) * (lp.y - c.y) / (a.y - c.y) + c.x) inside = !inside; }
    const side = Math.sign(lp.z - ZC) || 1, dz = Math.abs(lp.z - ZC) - HZ; let dist;
    if (inside && (dz > 0 || -dz < best)) { nn.set(0, 0, side); dist = dz; } else if (inside) { nn.set(ex - lp.x, ey - lp.y, 0).normalize(); dist = -best; }
    else { nn.set(lp.x - ex, lp.y - ey, Math.max(0, dz) * side); dist = nn.length(); nn.normalize(); }
    if (dist >= R) return;
    nn.applyQuaternion(mark.quaternion); b.p.addScaledVector(nn, Math.min(.25, R - dist)); rr.subVectors(b.p, mark.position); vs.set(S.rate * rr.z, 0, -S.rate * rr.x);
    const hit = touch(b, nn, vs, .74, .35); if (hit < 1.2) return;
    const J = hit * 1.74 * soft; S.vs += Math.max(-5, Math.min(5, J * (rr.x * nn.z - rr.z * nn.x) * .035)); S.vt += Math.max(-2, Math.min(2, J * (rr.z * nn.y - rr.y * nn.z) * .012));
    if (hit > (soft < 1 ? 7 : 2.5)) { const i = lp.x < mx(60) ? 0 : lp.x < mx(89) ? 1 : 2; strike(i, soft < 1 ? hit * .3 : hit, rr.copy(b.p).addScaledVector(nn, -R)); if (soft < 1) return; S.sq = Math.min(.12, hit * .008); if (hit > 13) { S.shk = .09; S.jet = Math.max(S.jet, .55); } }
  }

  /* ---------- the ball once it is in play. You can pick it up, throw it, and bounce it off the letters ---------- */
  const goLive = () => { if (!S.live) { const s = Math.min(S.path.n - 1, Math.round(U.s.value / DT)), o = S.path.out[s]; S.live = newBall(o.p, o.v, o.w, o.q); S.acc = 0; } return S.live; };
  function play(dt) {
    const b = S.live; S.acc += Math.min(dt, .05); inv.copy(mark.matrixWorld).invert();
    while (S.acc >= DT) { S.acc -= DT;
      if (S.hold) { rr.subVectors(S.hold, b.p).multiplyScalar(17); if (rr.length() > 26) rr.setLength(26); b.v.lerp(rr, 1 - Math.exp(-34 * DT)); b.p.addScaledVector(b.v, DT); b.w.multiplyScalar(1 - 2 * DT); spinBall(b, DT); if (b.p.y < R) { b.p.y = R; if (b.v.y < -3) bounced(b.p.x, b.p.z, -b.v.y * .5); b.v.y = Math.max(0, b.v.y); } }
      else { const h = stepBall(b, DT); if (h) bounced(b.p.x, b.p.z, h);
        const wall = S.edge * (hero.p.z - b.p.z) / hero.p.z - R * .7; if (Math.abs(b.p.x) > wall && b.p.x * b.v.x > 0) { b.p.x = Math.sign(b.p.x) * wall; b.v.x *= -.62; b.w.z *= -.5; } if (b.p.z > 4.4 && b.v.z > 0) b.v.z *= -.5; if (b.p.z < -7 && b.v.z < 0) b.v.z *= -.6; }
      hitMark(b); }
  }
  /* ---------- basketballs from the rafters, for a win ---------- */
  const rainN = low ? 20 : 44, rain = new THREE.InstancedMesh(new THREE.SphereGeometry(R, low ? 26 : 40, low ? 18 : 28), ballM, rainN), drops = [], rm4 = new THREE.Matrix4(), rs = new V3(); rain.count = 0; rain.castShadow = true; rain.frustumCulled = false; put(rain); let rainAcc = 0;
  function pour(n, x, z, wx, wz) { for (let i = 0; i < n; i++) { if (drops.length >= rainN) drops.shift(); const a = Math.random() * TAU; drops.push(Object.assign(newBall(new V3(x + (Math.random() - .5) * wx, 11 + Math.random() * 13, z + (Math.random() - .5) * wz), new V3((Math.random() - .5) * 3, -3, (Math.random() - .5) * 3), new V3(Math.cos(a) * 9, Math.random() * 4, Math.sin(a) * 9)), { age: 0, life: 7 + Math.random() * 2.5 })); } }
  function runRain(dt) {
    if (!drops.length) { rain.count = 0; return; } inv.copy(mark.matrixWorld).invert(); rainAcc += Math.min(dt, .05);
    while (rainAcc >= DT * 2) { rainAcc -= DT * 2;
      for (const b of drops) { const h = stepBall(b, DT * 2); if (h > 12 && Math.random() < .35) ripple(b.p.x, b.p.z, .5); if (mark.visible) hitMark(b, .22); }
      for (let i = 0; i < drops.length; i++) for (let j = i + 1; j < drops.length; j++) { const a = drops[i], b = drops[j]; rs.subVectors(b.p, a.p); const q = rs.lengthSq(); if (q > 4 * R * R || q < 1e-6) continue; const l = Math.sqrt(q); rs.divideScalar(l); a.p.addScaledVector(rs, (l - 2 * R) / 2); b.p.addScaledVector(rs, (2 * R - l) / 2); const vn = rr.subVectors(b.v, a.v).dot(rs); if (vn < 0) { a.v.addScaledVector(rs, vn * .85); b.v.addScaledVector(rs, -vn * .85); } } }
    for (let i = drops.length - 1; i >= 0; i--) { drops[i].age += dt; if (drops[i].age > drops[i].life) drops.splice(i, 1); }
    rain.count = drops.length; drops.forEach((b, i) => rain.setMatrixAt(i, rm4.compose(b.p, b.q, rs.setScalar(Math.min(1, (b.life - b.age) * 2.5))))); rain.instanceMatrix.needsUpdate = true;
  }

  const ray = new V3(), o1 = new V3();
  const rayAt = (x, y) => ray.set(x, y, .5).unproject(cam).sub(cam.position).normalize();
  const onBall = (x, y, grow = 1.35) => { rayAt(x, y); o1.subVectors(ball.position, cam.position); const k = o1.dot(ray); return k > 0 && o1.addScaledVector(ray, -k).length() < R * grow; };
  const toPlane = (x, y, z, o) => { rayAt(x, y); return o.copy(cam.position).addScaledVector(ray, (z - cam.position.z) / ray.z); };
  function poke(x, y) {                                             /* a tap on the logo gives it a push */
    toPlane(x, y, 1.2, o1); const lx = o1.x, ly = o1.y - mark.position.y; if (Math.abs(lx) < 4.1 && Math.abs(ly) < 2.5) { S.vs += lx * .85; S.vt -= ly * .5; }
  }
  function grab(x, y) { goLive(); S.hold = toPlane(x, y, Math.max(1.9, S.live.p.z), new V3()); }
  function carry(x, y) { if (!S.hold) return; toPlane(x, y, S.hold.z + (2.1 - S.hold.z) * .2, S.hold); S.hold.y = Math.max(R, S.hold.y); }
  function release() {                                              /* a throw toward the logo travels into the screen so it can hit it */
    if (!S.hold) return; const b = S.live; S.hold = null; const sp = Math.hypot(b.v.x, b.v.y); if (sp > 5) { const toward = -b.p.x * b.v.x > 0 || Math.abs(b.p.x) < 4; if (toward) b.v.z = -(b.p.z - .15) / M.clamp(Math.abs(b.p.x) / Math.max(3, Math.abs(b.v.x)) * .75, .12, .5); b.w.set(b.v.y * .5, 0, b.v.x * .9); }
  }

  /* ---------- now and then another ball comes in and runs the letters again ---------- */
  const LOCAL = TOPS.map(t => new V3(t.x, t.y - MARK_Y - R, t.z)), top = (i, o) => { o.copy(LOCAL[i]); mark.localToWorld(o); o.y += R; return o; };
  function startPass() { S.pass = { i: 0, u: 0, T: .92, a: new V3(-(S.edge + 1.4), TOPS[0].y - 1.4, 1.2), b: newBall(undefined, undefined, new V3(1, .5, 10)), age: 0 }; extra.visible = true; }
  function runPass(dt) {
    const P = S.pass, b = P.b; P.age += dt;
    if (P.i < 3) { P.u += dt / P.T; const u = Math.min(1, P.u); top(P.i, o1); b.p.set(lerp(P.a.x, o1.x, u), lerp(P.a.y, o1.y, u) + G * P.T * P.T / 2 * (u - u * u), lerp(P.a.z, o1.z, u)); spinBall(b, dt);
      if (P.u >= 1) { strike(P.i, P.i === 2 ? 12 : 8.5, rr.copy(o1).setY(o1.y - R)); b.v.set((o1.x - P.a.x) / P.T, -9, 0); touch(b, UP, null, .7, .35); P.a.copy(o1); P.u = 0; P.T = .56; P.i++; if (P.i === 3) { b.v.set(S.narrow ? 5 : 6.5, 11.5, 2.2); P.acc = 0; } } }
    else { P.acc += Math.min(dt, .05); while (P.acc > DT) { P.acc -= DT; const h = stepBall(b, DT); if (h) ripple(b.p.x, b.p.z, Math.min(1, h / 17)); } if (b.p.x > S.edge + 2.2 || P.age > 9) { S.pass = null; extra.visible = false; } }
    extra.position.copy(b.p); extra.q.copy(b.q);
  }

  /* ---------- springs: everything that turns, rocks or gives has weight ---------- */
  const back = x => x * x * x * (x * (x * 6 - 15) + 10) - .06 * Math.sin(TAU * x) * Math.sin(Math.PI * x);   /* winds up a little, swings past, settles */
  const REST = 4;                                                  /* seconds it may sit on its back before it turns to the front */
  function springs(h, yaw, pitch) {
    S.vy += ((yaw - S.yaw) * 44 - S.vy * 8) * h; S.yaw += S.vy * h; S.vp += ((pitch - S.pitch) * 44 - S.vp * 8) * h; S.pitch += S.vp * h;
    if (!S.grab) { S.vs *= Math.exp(-.5 * h); if (S.homing || Math.abs(S.vs) < 2.4) { if (S.aim === null) { const step = S.byHand ? Math.PI : TAU; S.aim = Math.round((S.spin + S.vs * .5) / step) * step; } S.vs += (M.clamp(S.aim - S.spin, -.8, .8) * 8 - S.vs * 2.4) * h; } else S.aim = null; S.spin += S.vs * h; S.vt += (-S.tip * 26 - S.vt * 5) * h; S.tip += S.vt * h; }
    S.vr += (-S.roll * 70 - S.vr * 4.2) * h; S.roll = M.clamp(S.roll + S.vr * h, -.16, .16); S.vd += (-S.drop * 110 - S.vd * 6.5) * h; S.drop += S.vd * h; if (S.drop < -.3) { S.drop = -.3; S.vd = Math.max(0, S.vd); }   /* a pile of basketballs can lean on the logo but never sink it */
    for (let i = 0; i < 3; i++) { S.vk[i] += (-S.kick[i] * 300 - S.vk[i] * 9) * h; S.kick[i] += S.vk[i] * h; }
  }

  function reset() { Object.assign(S, { yaw: 0, vy: 0, pitch: 0, vp: 0, spin: 0, vs: 0, tip: 0, vt: 0, roll: 0, vr: 0, drop: 0, vd: 0, kick: [0, 0, 0], vk: [0, 0, 0], flash: [0, 0, 0], jet: 0, sq: 0, last: 0, live: null, hold: null, pass: null, shk: 0, busy: 0, lastPass: 0, turning: false, hand: 1, look: 1, holdYaw: 0, holdPitch: 0, aim: null, homing: false, byHand: false, alone: 0, way: 1 }); extra.visible = false; drops.length = 0; U.party.value = 0; F.uRip.value.forEach(v => v.set(0, 0, -99, 0)); }
  Object.assign(S, { shk: 0, rate: 0, yaw: 0, lastPass: 0, turning: false, hand: 1, look: 1, holdYaw: 0, holdPitch: 0, aim: null, homing: false, byHand: false, alone: 0, way: 1 });
  const prevVP = new THREE.Matrix4(), prev = { d: 1, total: 0, open: 0 }, g1 = new V3();

  /* everything on screen for a given moment. t is seconds since the start */
  function pose(t, dt) {
    const s = SLOW(t), after = t - BOOM, s0 = U.s.value, cut = dt <= 0 || t < S.last || t - S.last > .12, slow = cut ? 1 : M.clamp((s - s0) / dt, .1, 1); U.t.value = t; U.s.value = s;
    const lit = after < 0 ? 0 : ease(0, .5, after); U.lit.value = lit; U.hype.value = after < 0 ? 0 : lerp(1, .38, ease(2.5, 9, after)) * ease(0, .25, after);

    /* things that happen the instant the clock passes them */
    if (!cut) { HIT.forEach((h, i) => { if (S.last < h && t >= h) { strike(i, i === 2 ? 15 : 9.5); S.sq = .13; } }); if (!S.live) for (const b of S.path.bounces) if (s0 < b.s && s >= b.s) bounced(b.x, b.z, b.h); }
    if (t < BOOM + 1.2) HIT.forEach((h, i) => { SP.at.value[i].set(TOPS[i].x, TOPS[i].y - R, TOPS[i].z, t >= h ? SLOW(h) : 1e6); });

    /* the logo turns toward the mouse, keeps the spin you give it, and rocks when it is hit */
    const idle = ease(3.2, 5.5, t), free = t > BOOM + 2.3; S.follow += ((S.over && free ? 1 : 0) - S.follow) * (1 - Math.exp(-dt * 3.5));
    /* a spin belongs to the hand that threw it. From the grab until it settles the mouse cannot turn, tilt or move the view, then it eases back in */
    if (S.grab) { S.aim = null; S.homing = false; S.alone = 0; } if (Math.abs(S.vs) > .3) S.way = Math.sign(S.vs);
    /* left alone on its back, it turns itself around to the front, on in the direction it was last going */
    const onBack = Math.abs(Math.round(S.spin / Math.PI)) % 2 === 1; S.alone = onBack && !S.grab && !S.turning && !cut ? S.alone + dt : 0; if (S.alone > REST) { S.alone = 0; S.byHand = false; S.homing = true; S.aim = (Math.round(S.spin / Math.PI) + S.way) * Math.PI; }
    if (S.homing && Math.abs(S.spin - S.aim) < .05 && Math.abs(S.vs) < .1) S.homing = false;
    const off = Math.abs(S.spin - (S.aim === null ? Math.round(S.spin / Math.PI) * Math.PI : S.aim)), fast = Math.abs(S.vs), was = S.turning; S.turning = !cut && (S.grab || fast > 2.4 || off > .35 || (was && (fast > .5 || off > .1)));
    if (S.turning && !was) { S.holdYaw = S.yaw; S.holdPitch = S.pitch; } S.hand = cut ? 1 : S.turning ? 0 : Math.min(1, S.hand + dt / 1.1); const hand = S.hand * S.hand * (3 - 2 * S.hand); S.look = after > 0 && after < 2.6 ? 0 : hand;
    const yaw0 = lerp(-.44 * ease(2.3, 4.0, t) + Math.sin((t - 4) * .5) * .19 * idle, S.px * .72, S.follow), pitch0 = lerp(Math.sin(t * .37) * .03 * idle, -S.py * .22, S.follow), yaw = lerp(S.holdYaw, yaw0, hand), pitch = lerp(S.holdPitch, pitch0, hand);
    if (cut) { S.yaw = yaw; S.pitch = pitch; S.vy = S.vp = 0; } else { const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) springs(dt / n * lerp(.45, 1, slow), yaw, pitch); }
    const total = S.yaw + S.spin + TAU * back(clamp01((after - .25) / 2.3)); S.rate = cut ? 0 : M.clamp((total - prev.total) / dt, -16, 16); prev.total = total;
    const face = total - TAU * Math.round(total / TAU);
    mark.rotation.set(S.pitch + S.tip, face, S.roll * Math.cos(face)); rear.visible = Math.cos(face) < .7;
    const bump = after > 0 ? Math.exp(-after * 6) * Math.sin(after * 26) * .045 : 0; mark.scale.setScalar(1 + bump);
    mark.position.y = MARK_Y + S.drop + Math.sin(t * .8) * .035 * idle; mark.updateMatrixWorld();

    /* letters switch on as they are struck, and flash again whenever the ball finds them */
    for (let i = 0; i < 3; i++) S.flash[i] *= Math.exp(-dt * 4.2);
    letters.forEach((L, i) => { const u = t - HIT[i]; const fl = u < .16 && u > 0 ? (Math.sin(u * 190) > -.2 ? 1 : .25) : 1; const on = u < 0 ? 0 : (.62 + 2.6 * Math.exp(-u * 5.5)) * fl;
      const again = after > 0 ? 1.8 * Math.exp(-after * 4) : 0, br = .06 * Math.sin(t * 1.4 - i * .7) * ease(3, 5, t), f = u > 1 ? S.flash[i] : 0;
      L.w.emissiveIntensity = on ? (on - .62) * .9 + .34 + again + br + f * 1.5 : 0; L.p.emissiveIntensity = on ? .10 + 1.2 * Math.exp(-u * 4) + again * .35 + f * 1.3 : 0; L.g.position.set(0, S.kick[i], S.kick[i] * -.5); L.g.rotation.x = S.kick[i] * .3; rearL[i].position.copy(L.g.position); rearL[i].rotation.copy(L.g.rotation); });
    rimM.emissiveIntensity = after < 0 ? 0 : .95 + 2.6 * Math.exp(-after * 3.2) + Math.min(.8, Math.abs(S.rate) * .06);

    /* lights */
    at(s, bp); const wide = after < 0 ? 0 : ease(0, .35, after);
    key.target.position.set(lerp(bp.x, 0, wide), lerp(bp.y - .6, MARK_Y - .4, wide), 0); key.angle = lerp(.085, .48, wide); key.penumbra = lerp(.55, .5, wide); key.position.x = 3.5 + S.sx * 5 * wide;
    key.intensity = 2500 * (after > 0 ? 1 + .8 * Math.exp(-after * 5) : 1) * ease(-.05, .25, t);
    rimL.intensity = lerp(1300, 2900, lit); rimR.intensity = lerp(120, 2300, lit); amb.intensity = lerp(.05, .5, lit);
    const ei = lerp(.10, .95, lit); [plateM, edgeM, rimM, ...letters.flatMap(l => [l.w, l.p])].forEach((m, i) => { m.envMapIntensity = ei * (i === 0 || i === 4 || i === 6 || i === 8 ? .5 : 1); m.envMapRotation.y = t * .22; m.envMapRotation.x = Math.sin(t * .3) * .12; }); ballM.envMapIntensity = lerp(.18, .75, lit);
    const wild = after > 0 ? 1 + 2.2 * Math.exp(-after * .55) : 1; S.beam = (S.beam || 0) + dt * wild;
    lamps.forEach(({ m, c, i }) => { const o = [4, 3, 5, 2, 6, 1, 7, 0, 8].indexOf(i), u = after - .02 - o * .035; const on = u < 0 ? 0 : 1 + 3 * Math.exp(-u * 7), q = cut ? t : S.beam; m.material.color.setRGB(on * 5, on * 4.6, on * 6); c.material.uniforms.on.value = on; c.rotation.set(.32 + Math.sin(q * .31 + i * 1.7) * .2, 0, Math.sin(q * .24 + i * 2.3) * .42 - (i - 4) * .055); });
    S.jet = Math.max(0, S.jet - dt * .55); jet.on.value = Math.max(after < .03 ? 0 : 1.05 * (1 - ease(1.7, 3.0, after)), S.jet); jet.z.value = -2.4; jet.x.value = S.jetX; key.position.z = 13;

    /* banners drop one per strike */
    banners.forEach((b, i) => { const u = t - HIT[i] - .02, d = u < 0 ? 0 : 1 - Math.pow(1 - clamp01(u / .42), 3), f = u > 1 ? S.flash[i] : 0; b.u.drop.value = Math.max(.012, d * (1 + .02 * Math.exp(-u * 5) * Math.sin(u * 22))); b.u.hit.value = u < 0 ? 0 : Math.max(Math.exp(-u * 1.5), f * .7); b.u.lit.value = lerp(u < 0 ? .1 : .75, 1.15, lit) + (u > 0 ? .9 * Math.exp(-u * 4) : 0) + f * .45; b.g.position.copy(b.home); });

    /* the ball: laid out ahead of time until it stops, then live */
    if (!S.live && s > (S.path.n - 2) * DT) goLive();
    if (S.live && !S.away) play(dt); if (S.live) { bp.copy(S.live.p); ball.q.copy(S.live.q); } else at(s, bp, ball.q);
    ball.position.copy(bp); S.sq *= Math.exp(-dt * 26 * slow); ball.scale.set(1 + S.sq * .5, 1 - S.sq, 1 + S.sq * .5); if (bp.y < R + .1) ball.position.y -= S.sq * R;
    if (!S.away && !S.pass && t > 13 && t - S.lastPass > 13 && t - S.busy > 7 && Math.abs(face) < .62 && Math.abs(S.rate) < 1.2 && !cut) { S.lastPass = t; startPass(); } if (S.pass) { if (S.away) { S.pass = null; extra.visible = false; } else runPass(dt); }
    runRain(dt); U.party.value = Math.max(0, U.party.value - dt * .22);
    F.uWave.value = after < 0 ? -1 : s - SLOW(BOOM); comp.uniforms.flash.value = after < 0 ? HIT.slice(0, 2).reduce((a, h) => t > h ? a + .04 * Math.exp(-(t - h) * 16) : a, 0) : .55 * Math.exp(-after * 9);

    /* the logo's opening spin stirs the confetti. The mouse and touch never move it. */
    const open_ = back(clamp01((after - .25) / 2.3)); conf.swirl.value += ((cut ? 0 : M.clamp(TAU * (open_ - prev.open) / dt * .16, -1.6, 1.6)) - conf.swirl.value) * (1 - Math.exp(-dt * 2.2)); prev.open = open_;

    /* camera: tight on the ball for three strikes, hang for a beat, then pull out to the whole arena */
    const near = S.narrow ? 14.5 : 8.6, kx = lerp(lerp(TOPS[0].x, TOPS[1].x, ease(HIT[0] - .1, HIT[1] - .02, t)), TOPS[2].x, ease(HIT[1] - .1, HIT[2] - .02, t)), ky = lerp(TOPS[0].y, TOPS[2].y, ease(HIT[0], HIT[2], t));
    const orb = after > 0 ? expoOut(after / 1.4) * .30 : 0;
    tp.set(kx * .8 + 1.5 - t * .55 - orb * 3, ky - 1.1 + orb * 1.5, near - ease(0, BOOM, t) * .7); tl.set(kx * .92, ky - .75, 0);
    const pull = after < .32 ? 0 : (x => x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2)(clamp01((after - .32) / 1.75));
    const view = Math.min(1, dt * 3.5) * (S.away ? 1 : S.look); S.sx += (S.px - S.sx) * view; S.sy += (S.py - S.sy) * view; S.shk *= Math.exp(-dt * 6);
    const orbit = (Math.sin(t * .21) * .05 + S.sx * .16) * pull * ease(3, 5, t), r = hero.p.z;
    cp.set(Math.sin(orbit) * r, hero.p.y + (S.sy * .6 + .12 * Math.sin(t * .33)) * ease(3, 5, t), Math.cos(orbit) * r);
    cp.lerpVectors(tp, cp, pull); cl.lerpVectors(tl, hero.l, pull);
    comp.uniforms.foot.value = pull * (S.narrow ? .95 : .85); let fov = 35 - 5 * ease(0, .12, after) * (1 - ease(.34, 1.1, after));
    S.fov = fov; if (S.view) S.view(t, dt, cp, cl); fov = S.fov;
    const k = shake(t); cp.x += Math.sin(t * 91) * k * .35; cp.y += Math.cos(t * 77) * k * .4; cam.position.copy(cp); cam.up.set(Math.sin((1 - pull) * .05 + Math.sin(t * 60) * k * .04), 1, 0).normalize(); cam.lookAt(cl);
    if (cam.fov !== fov) { cam.fov = mcam.fov = fov; cam.updateProjectionMatrix(); mcam.updateProjectionMatrix(); }

    /* motion blur: how far the picture itself moved since the last frame */
    cam.updateMatrixWorld(); const d = cp.distanceTo(cl) * Math.tan(M.degToRad(fov / 2)), sh = cut ? 0 : .75 * M.clamp((1 / 60) / dt, .3, 1.4); g1.copy(cl).applyMatrix4(prevVP);
    comp.uniforms.pan.value.set(-g1.x * .5 * sh, -g1.y * .5 * sh); comp.uniforms.zoom.value = (prev.d / d - 1) * sh; prev.d = d; prevVP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); S.last = t;
  }

  const BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function draw() {
    cam.updateMatrixWorld(); U.right.value.setFromMatrixColumn(cam.matrixWorld, 0); renderer.shadowMap.needsUpdate = true;
    mcam.position.set(cam.position.x, -cam.position.y, cam.position.z); mcam.up.set(cam.up.x, -cam.up.y, cam.up.z).multiplyScalar(-1); mcam.lookAt(cl.x, -cl.y, cl.z); mcam.updateMatrixWorld();
    F.uMat.value.multiplyMatrices(BIAS, mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
    renderer.setRenderTarget(mirror); renderer.render(scene, mcam); renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(main); renderer.render(scene, cam);
    down.uniforms.first.value = -1; blit(down, main, soft[0]); down.uniforms.first.value = 0; blit(down, soft[0], soft[1]); blit(down, soft[1], soft[2]);
    up.uniforms.k.value = 1; up.uniforms.m.value = lerp(.4, .05, S.blur); up.uniforms.b.value = soft[1].texture; blit(up, soft[2], soft[3]); up.uniforms.k.value = .86; up.uniforms.m.value = 1; comp.uniforms.soft.value = soft[0].texture; comp.uniforms.softer.value = soft[3].texture; comp.uniforms.sharp.value = lerp(.22, .02, S.blur); comp.uniforms.near.value = lerp(.5, .1, S.blur);   /* how much of the stands stays sharp */
    down.uniforms.first.value = 1; blit(down, main, mips[0]); down.uniforms.first.value = 0; for (let i = 1; i < 6; i++) blit(down, mips[i - 1], mips[i]);
    let src = mips[5]; for (let i = 4; i >= 1; i--) { up.uniforms.b.value = mips[i].texture; blit(up, src, ups[i]); src = ups[i]; }
    comp.uniforms.bloom.value = src.texture; comp.uniforms.glow.value = mips[0].texture;       /* the last, largest step of both blurs happens inside this pass */ blit(comp, main, whole); blit(edge, whole, null);
  }
  /* ---------- getting ready ----------
     Graphics programs compile on other threads as long as nobody asks for them too early, so ask for all of them first, wait, then use them.
     A program is built for the kind of surface it draws to. Everything but the last pass draws to an offscreen buffer, so that has to be set while compiling. */
  const shade = new THREE.Scene(), depthM = side => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side }), one = new THREE.PlaneGeometry(1, 1); for (const side of [THREE.BackSide, THREE.DoubleSide]) shade.add(new THREE.Mesh(one, depthM(side)), new THREE.InstancedMesh(one, depthM(side), 1));
  async function compile(list, gap = pace) {
    const build = (o, c, sc, to) => { renderer.setRenderTarget(to); renderer.compile(o, c, sc); renderer.setRenderTarget(null); };
    for (const o of list) { build(o, cam, scene, main); await gap(); }
    const all = () => renderer.info.programs, t0 = performance.now(); while (!all().every(p => p.isReady()) && performance.now() - t0 < 6000) await new Promise(r => setTimeout(r, 6));
    for (const p of [...all()]) { p.getUniforms(); p.getAttributes(); await gap(); }
  }
  /* send pictures and shapes to the graphics chip a few at a time by drawing them where nobody can see */
  const nook = rt(48, 27, { depthBuffer: true, samples: 2 });
  async function upload(list, gap = pace) {
    const seen = new Set(), take = v => { if (v && v.isCanvasTexture) seen.add(v); };
    for (const top of list) top.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k of ['map', 'bumpMap']) take(m[k]); for (const k in m.uniforms || {}) take(m.uniforms[k].value); } });
    for (const x of seen) { renderer.initTexture(x); await gap(); }
    const hidden = scene.children.filter(o => !o.isLight && !(o.children.length === 0 && !o.geometry)), was = new Map();
    const parts = []; for (const top of list) top.traverse(o => { if (o.geometry) parts.push(o); });
    for (let i = 0; i < parts.length; i += 5) { const now = parts.slice(i, i + 5), mine = new Set(now); for (const o of now) for (let q = o.parent; q; q = q.parent) mine.add(q);
      hidden.forEach(o => o.traverse(q => { was.set(q, [q.visible, q.frustumCulled]); q.visible = mine.has(q); if (mine.has(q)) q.frustumCulled = false; }));
      renderer.shadowMap.needsUpdate = false; const keep = cam.layers.mask; cam.layers.enable(1); renderer.setRenderTarget(nook); renderer.render(scene, cam); renderer.setRenderTarget(null); cam.layers.mask = keep;
      was.forEach(([v, f], q) => { q.visible = v; q.frustumCulled = f; }); was.clear(); await gap(); }
  }
  async function ready() {
    const list = scene.children.filter(o => !o.isLight && (o.geometry || o.children.length)); await compile([shade, ...list]); new THREE.CubeCamera(.1, 10, cube).update(renderer, tan); hide.geometry.dispose(); hide.material.dispose(); await pace(); await upload(list);
  }
  /* is any ball on the move? */
  const rolling = () => drops.length > 0 || !!S.hold || (S.live ? S.live.v.lengthSq() + S.live.w.lengthSq() * .1 > .15 : U.s.value < (S.path.n - 1) * DT);
  return { rolling, ready, compile, upload, pour, rain, drops, reset, poke, onBall, grab, carry, release, strike, jet, F, S, scene, cam, renderer, conf, U, banners, ball, mark, phys, env, texture, canvas, drawMark, resize, size: size_, pose, draw, hero, at, comp, rnd, lamps, key, low };
}
