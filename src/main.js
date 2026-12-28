/* ==========================================================================
   HPU CHAMPIONSHIP TAKEOVER: loads the scene, runs the clock, handles input
   ========================================================================== */
import { createStage, pace, HIT, END } from './scene.js';
import { createGame } from './game.js';
const root = document.getElementById('hpu-champ'), cv = root.querySelector('canvas'), $ = s => root.querySelector(s);

/* who won: "both", "men" or "women". Set data-team on the section. #men or #women in the address previews the others. */
const TEAM = { both: ['Both HPU basketball teams', "Men's and Women's Basketball"], men: ["HPU men's basketball", "Men's Basketball"], women: ["HPU women's basketball", "Women's Basketball"] };
const pick = location.hash.slice(1), team = TEAM[pick] ? pick : TEAM[root.dataset.team] ? root.dataset.team : 'both';
$('.hpu-champ__who').textContent = TEAM[team][0];

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fallback = why => { console.warn('Championship takeover: showing the still image.', why); root.classList.remove('is-dark', 'is-live'); root.classList.add('is-lit', 'is-still'); };

/* ask for the lettering right away, so it is here by the time the arena needs it */
const fonts = Promise.race([Promise.all(['800 40px Bitter', '700 40px Poppins', '600 40px Poppins'].map(f => document.fonts.load(f))).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);

async function go() {
  performance.mark('takeover: start');
  /* A computer without a working graphics chip would draw this at a few frames a second, so it gets the still picture and the words right away. Add ?3d to the address to force the scene. */
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !/[?&]3d\b/.test(location.search) });
  const forced = /[?&]3d\b/.test(location.search), info = gl && gl.getExtension('WEBGL_debug_renderer_info'), chip = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  if (!gl || (!forced && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip))) { if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext(); return fallback('no fast graphics here'); }
  if (!still) root.classList.add('is-dark');
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 820, low = phone || (navigator.hardwareConcurrency || 8) <= 4;
  const st = await createStage(cv, { gl, low, fonts, years: root.dataset.years.split(',').map(s => s.trim()), teamLine: TEAM[team][1] });
  const { S } = st; performance.mark('takeover: built');

  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const cap = low ? 1.5e6 : 3.4e6; if (S.w !== w || S.h !== h) { S.scale = Math.min(1, S.scale); S.sharp = low; } st.resize(w, h, Math.min(devicePixelRatio || 1, 2, Math.sqrt(cap / (w * h)))); if (still) { st.pose(END + 2, 0); st.draw(); } };
  fit(); new ResizeObserver(fit).observe(cv); await pace();
  st.pose(END, 0); st.rain.count = 1; await st.ready(); st.rain.count = 0;

  /* ---------- words that follow the picture ---------- */
  /* the headline drops in letter by letter and bounces, the way a ball does */
  const letters = h => { const text = h.textContent; let ci = 0; h.setAttribute('aria-label', text); h.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c" style="--i:${ci++}">${c}</span>`).join('')}</span>`).join(' '); }; letters($('h1')); letters($('h2'));
  let phase = -1; const marks = [HIT[2] + .95, HIT[2] + 1.55];
  const words = t => { const p = t < marks[0] ? 0 : t < marks[1] ? 1 : 2; if (p === phase) return; phase = p; root.classList.toggle('is-dark', p === 0); root.classList.toggle('is-lit', p > 0); root.classList.toggle('is-open', p > 1); };
  if (still) { words(99); root.classList.add('is-live', 'is-calm'); return; }

  /* ---------- the shooting game ---------- */
  const hud = $('.hpu-champ__game'), playBtn = $('.hpu-champ__play'), touch = matchMedia('(pointer: coarse)').matches;
  $('.hpu-champ__hint').textContent = touch ? 'Swipe up to shoot.' : 'Pull the ball back and let go, or hold the space bar.';
  const sayEl = $('.hpu-champ__say'), years = [...root.querySelectorAll('.hpu-champ__years li')], wonEl = $('.hpu-champ__won'), textEl = $('.hpu-champ__text'), topEl = $('.hpu-champ__top'); let wonTimer = 0;
  years.forEach((li, i) => { li.textContent = root.dataset.years.split(',')[i].trim(); });
  const wonOff = () => { clearTimeout(wonTimer); if (!root.classList.contains('is-won')) return; root.classList.remove('is-won'); wonEl.inert = true; if (!root.classList.contains('is-game')) textEl.inert = false; };
  let game = null, making = null, hurry = false;
  const idle = () => hurry ? pace() : new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 250 }) : setTimeout(r, 24));
  const makeGame = () => making = making || createGame(st, {
    score(words, n) { if (sayEl.textContent !== words) { sayEl.textContent = words; sayEl.classList.remove('is-new'); void sayEl.offsetWidth; sayEl.classList.add('is-new'); } years.forEach((li, i) => li.classList.toggle('is-lit', i < n)); $('.hpu-champ__count').textContent = `${n} of 3`; },
    hint(on) { $('.hpu-champ__hint').classList.toggle('is-off', !on); },
    won() { root.classList.add('is-won'); wonEl.inert = false; },
    closed(won) { root.classList.remove('is-game'); hud.inert = true; topEl.inert = false; if (won) wonTimer = setTimeout(wonOff, 13000); else { wonOff(); textEl.inert = false; } } }, idle).then(g => game = g);
  hud.inert = wonEl.inert = true;
  const playing = () => !!game && game.A.on;
  const play = async () => { hurry = true; await makeGame(); if (playing()) return; wonOff(); if (t < END - 1.6) t = END - 1.6; root.classList.add('is-game'); hud.inert = false; textEl.inert = topEl.inert = true; game.open(); cv.focus({ preventScroll: true }); };
  for (const e of ['pointerenter', 'pointerdown', 'focus']) playBtn.addEventListener(e, () => { hurry = true; makeGame(); }, { once: true });      /* a hand on the button: finish building now */
  playBtn.addEventListener('click', play); $('.hpu-champ__again').addEventListener('click', play);
  $('.hpu-champ__back').addEventListener('click', () => { game.close(); playBtn.focus({ preventScroll: true }); });

  /* ---------- hands: the logo faces the mouse, spins when you drag it, and the ball can be thrown ---------- */
  let t = 0, drag = null; const tip = $('.hpu-champ__tip'), used = () => tip && tip.classList.add('is-off');
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2, h: r.height }; };
  root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const p = at(e); if (!drag || drag.kind !== 'spin') { S.px = p.x; S.py = p.y; } S.over = true;
    if (!drag && !playing() && e.target === cv) cv.style.cursor = st.onBall(p.x, p.y) ? 'grab' : ''; });
  root.addEventListener('pointerleave', () => { S.over = false; });
  const canPlay = () => t > HIT[2] + 1.6;
  cv.addEventListener('touchstart', e => { const q = e.touches[0]; if (playing() || (q && canPlay() && st.onBall(at(q).x, at(q).y, 2.4))) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', e => { if (e.button || drag) return; const p = at(e); drag = { id: e.pointerId, kind: 'spin', x: e.clientX, y: e.clientY, h: p.h, p, far: 0, spin: S.spin, tip: S.tip, last: S.spin, when: e.timeStamp, v: 0 };
    try { cv.setPointerCapture(e.pointerId); } catch {}
    if (playing()) drag.kind = 'shot'; else if (canPlay() && st.onBall(p.x, p.y, e.pointerType === 'touch' ? 2.4 : 1.35)) { drag.kind = 'ball'; st.grab(p.x, p.y); used(); } else { S.grab = true; S.vs = S.vt = 0; }
    cv.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, p = at(e); drag.far = Math.max(drag.far, Math.hypot(dx, dy)); S.busy = t;
    if (drag.kind === 'shot') game.aim(dx / drag.h, dy / drag.h);
    else if (drag.kind === 'ball') st.carry(p.x, p.y);
    else { if (drag.far > 6) S.byHand = true; S.spin = drag.spin + dx * (e.pointerType === 'touch' ? .0125 : .0095); S.tip = Math.max(-.5, Math.min(.5, drag.tip + dy * .003)); const ms = Math.max(4, e.timeStamp - drag.when); drag.v += ((S.spin - drag.last) / ms * 1000 - drag.v) * .45; drag.last = S.spin; drag.when = e.timeStamp; if (drag.far > 40) used(); } });
  const up = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; cv.style.cursor = ''; S.busy = t;
    if (d.kind === 'shot') { if (e.type === 'pointercancel') game.aim(0, 0); return game.release(); } if (d.kind === 'ball') return st.release();
    S.grab = false; S.vs = e.timeStamp - d.when > 90 ? 0 : Math.max(-15, Math.min(15, d.v)); if (e.type === 'pointerup' && d.far < 6 && canPlay()) st.poke(d.p.x, d.p.y); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (!playing()) return; if (e.code === 'Space' && !e.target.closest('button,a')) { e.preventDefault(); game.key(true); } if (e.key === 'Escape') $('.hpu-champ__back').click(); });
  addEventListener('keyup', e => { if (playing() && e.code === 'Space') game.key(false); });

  const replay = $('.hpu-champ__replay'); replay.addEventListener('click', () => { t = 0; phase = -1; wonOff(); st.reset(); st.conf.rel.value = -99; fit(); replay.blur(); });

  /* ---------- the clock. It stops when the tab or the section is out of sight ---------- */
  let last = 0, raf = 0, seen = true, avg = 16, n = 0, trial = null, settled = false;
  st.reset(); await pace(0); st.pose(0, 0); st.draw(); await pace(0);
  root.classList.add('is-live'); performance.mark('takeover: playing');
  /* A 120 a second screen gets all 120 while something is happening: the opening, a hand on the logo or the ball, the game, a spin, a bounce. The rest of the time every other frame is enough. */
  let beat = 0, moved = 0; for (const e of ['pointermove', 'pointerdown', 'touchmove', 'keydown']) addEventListener(e, () => { moved = performance.now(); }, { passive: true });
  const calm = now => t > END + 1 && now - moved > 1200 && !drag && !playing() && !S.away && !S.turning && !S.grab && !(S.sharp > 1) && !root.classList.contains('is-won') && !st.rolling();
  const loop = now => { raf = requestAnimationFrame(loop); const gone = Math.max(1, Math.min(100, now - beat)); beat = now; avg += (gone - avg) * .06;
    if (now - last < 10.5 && calm(now)) return;
    const ms = Math.max(1, Math.min(100, now - last)); last = now; const dt = ms / 1000; t += dt;
    words(t); st.pose(t, dt); st.draw(); if (!making && t > END - .4) makeGame();                       /* the opening is over, so there is time to build the game */
    /* slow device: draw fewer pixels. If that does not help (a phone capped at 30 frames a second), put the pixels back. */
    if (!settled && !(S.sharp > 1) && ++n > 50) { n = 0;
      if (trial && avg > trial.avg * .9) { S.scale = trial.scale; st.size(); settled = true; }
      else if (avg > 21 && S.scale > .5) { trial = { avg, scale: S.scale }; S.scale = Math.max(.5, S.scale * .8); st.size(); } }
    /* fast computer, large or very sharp screen: once the opening is over, try every pixel the screen has. Keep them only if it stays as smooth. */
    if (S.sharp > 1) { if (--S.sharp === 1 && avg > S.pace * 1.15) { S.scale = 1; st.size(); } }
    else if (!S.sharp && game && !playing() && S.scale === 1 && t > END + 1) { const more = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (S.w * S.h))) / S.dpr; S.sharp = true; if (more > 1.04 && avg < 18) { S.sharp = 90; S.pace = avg; S.scale = more; st.size(); } } };
  const run = () => { const on = seen && !document.hidden && !window.__hold; if (on && !raf) { last = beat = performance.now(); raf = requestAnimationFrame(loop); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
  document.addEventListener('visibilitychange', run); new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }).observe(root);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); fallback('context lost'); });
  /* for testing: root.stage.frame(4) draws the moment four seconds in */
  root.stage = { st, get game() { return game; }, makeGame: () => { hurry = true; return makeGame(); }, words, frame(x, dt = 1 / 60) { cancelAnimationFrame(raf); raf = -1; t = x; words(t); st.pose(t, dt); st.draw(); } };
  run();
}
go().catch(fallback);
