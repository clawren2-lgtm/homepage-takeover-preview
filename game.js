/* ==========================================================================
   SHOOT THREE IN A ROW
   HPU won three straight titles, so the visitor gets three shots.
   Swipe up or pull back to shoot. Each make lights a year. A miss starts over.
   Make all three and the whole arena goes off.
   ========================================================================== */
import * as THREE from './three.hpu.min.js';
import { R, ease } from './scene.js';
const { Vector3: V3 } = THREE;
const HOOP = new V3(0, 5, -14.4), RIM = .84, G = 27, DIST = 7.6, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const SLOWMO = .85;                                                /* seconds the winning shot hangs in the net before the arena goes off */

export function createGame(st, ui) {
  const { S, scene, ball, banners, phys, conf, U } = st;
  const g = new THREE.Group(); g.visible = false; scene.add(g);

  /* ---------- the hoop ---------- */
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const steel = phys({ color: '#5a5266', metalness: .8, roughness: .35 }), white = phys({ color: '#d8d2e6', roughness: .4, emissive: '#efe9ff', emissiveIntensity: .35 });
  const rimM = phys({ color: '#d93c0d', metalness: .3, roughness: .35, clearcoat: .6, emissive: '#d93c0d', emissiveIntensity: .35 }), glow = new THREE.MeshBasicMaterial({ color: '#000' });
  const BW = 5, BH = 3.05, BZ = -1.42, BY = 1.05;
  const rim = add(new THREE.TorusGeometry(RIM, .045, 12, 56).rotateX(Math.PI / 2), rimM, 0, 0, 0); add(new THREE.BoxGeometry(.3, .16, .56), rimM, 0, -.03, -RIM - .3);
  add(new THREE.PlaneGeometry(BW, BH), new THREE.MeshPhysicalMaterial({ color: '#cbbcff', transparent: true, opacity: .06, roughness: .1, envMap: st.env, envMapIntensity: 1.3, side: 2 }), 0, BY, BZ);
  const frame = (w, h, t, y, z, mat) => { add(new THREE.BoxGeometry(w, t, .06), mat, 0, y + h / 2, z); add(new THREE.BoxGeometry(w, t, .06), mat, 0, y - h / 2, z); add(new THREE.BoxGeometry(t, h, .06), mat, -w / 2, y, z); add(new THREE.BoxGeometry(t, h, .06), mat, w / 2, y, z); };
  frame(BW, BH, .09, BY, BZ, white); frame(1.7, 1.2, .07, .72, BZ + .02, white); frame(BW + .24, BH + .24, .09, BY, BZ - .06, glow);

  /* ---------- the stand: a padded base, an angled mast and steel arms, like the ones in a college arena ---------- */
  const FLOOR = -HOOP.y;
  /* a box with soft, round edges. puff swells the front like foam under vinyl */
  function cushion(w, h, d, r, puff = 0) {
    const geo = new THREE.BoxGeometry(w, h, d, 26, 26, 10), P = geo.attributes.position, N = geo.attributes.normal, v = new V3(), c = new V3(), ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.set(clamp(v.x, -ix, ix), clamp(v.y, -iy, iy), clamp(v.z, -iz, iz)); v.sub(c).normalize(); const front = puff && v.z > .999, nx = v.x, ny = v.y, nz = v.z; c.addScaledVector(v, r);
      if (front) { const a = 1 - (c.x / ix) ** 2, b = 1 - (c.y / iy) ** 2; c.z += puff * a * a * b * b; v.set(4 * puff * a * c.x / (ix * ix) * b * b, 4 * puff * b * c.y / (iy * iy) * a * a, 1).normalize(); N.setXYZ(i, v.x, v.y, v.z); } else N.setXYZ(i, nx, ny, nz);
      P.setXYZ(i, c.x, c.y, c.z); }
    return geo;
  }
  const VINYL = '#36075f', hash = (() => { let n = 7; return () => (n = (n * 16807) % 2147483647) / 2147483647; })();
  /* the surface you feel: vinyl grain, pulled creases, a stitched seam and the slight edge of printed ink */
  const relief = (w, h, extra) => { const t = st.texture(st.canvas(w, h, c => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); const im = c.getImageData(0, 0, w, h), D = im.data; for (let i = 0; i < D.length; i += 4) { const g = 128 + (hash() - .5) * 20; D[i] = D[i + 1] = D[i + 2] = g; } c.putImageData(im, 0, 0);
    c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = hash() < .5 ? hash() * w * .2 : w - hash() * w * .2, y = hash() * h, L = w * (.05 + hash() * .13), a = (hash() - .5) * 1.5 + (x < w / 2 ? 0 : Math.PI); for (const [o, col] of [[0, 'rgba(40,40,40,.16)'], [5, 'rgba(225,225,225,.14)']]) { c.strokeStyle = col; c.lineWidth = 5 + hash() * 6; c.beginPath(); c.moveTo(x, y + o); c.quadraticCurveTo(x + Math.cos(a) * L * .5, y + o + Math.sin(a) * L * .2, x + Math.cos(a) * L, y + o + Math.sin(a) * L); c.stroke(); } }
    extra(c, w, h); }), false); return t; };
  const vinyl = o => phys(Object.assign({ color: '#ffffff', roughness: .5, specularIntensity: .55, clearcoat: .22, clearcoatRoughness: .38, envMapIntensity: .55 }, o));

  /* front of the base: the logo is printed on the vinyl, so it takes the same light, creases and curve as the pad */
  const PW = 2.75, PH = 2.2, CW = 1280, CH = 1024, MW = 960, LX = (CW - MW) / 2, LY = (CH - MW * 78 / 133) / 2;
  const print = st.texture(st.canvas(CW, CH, (c, w, h) => { c.fillStyle = VINYL; c.fillRect(0, 0, w, h); st.drawMark(c, LX, LY, MW, { fill: VINYL, line: '#ddd6e8' });
    c.globalAlpha = .05; for (let i = 0; i < 240; i++) { c.strokeStyle = hash() < .5 ? '#000' : '#fff'; c.lineWidth = .8 + hash() * 1.4; const x = hash() * w, y = hash() * h, a = hash() * 6.3, L = 8 + hash() * 46; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); } c.globalAlpha = 1; }));
  const seam = (c, w, h) => { c.strokeStyle = 'rgba(20,20,20,.75)'; c.lineWidth = 7; c.strokeRect(46, 46, w - 92, h - 92); c.setLineDash([13, 9]); c.strokeStyle = 'rgba(235,235,235,.8)'; c.lineWidth = 5; c.strokeRect(62, 62, w - 124, h - 124); c.setLineDash([]); };
  const printBump = relief(CW, CH, (c, w, h) => { seam(c, w, h); c.globalAlpha = .16; st.drawMark(c, LX, LY, MW, { flat: '#fff' }); c.globalAlpha = 1; });
  const plainBump = relief(512, 512, (c, w, h) => { c.fillStyle = 'rgba(15,15,15,.8)'; c.fillRect(0, h * .5 - 4, w, 8); c.fillStyle = 'rgba(235,235,235,.5)'; c.fillRect(0, h * .5 + 5, w, 4); });
  const plain = vinyl({ color: VINYL, bumpMap: plainBump, bumpScale: 1.1 }), printed = vinyl({ map: print, bumpMap: printBump, bumpScale: 1.5 });
  const dark = phys({ color: '#17131f', metalness: .5, roughness: .5, envMapIntensity: .6 }), soft = m => { m.receiveShadow = true; return m; };
  const face = soft(add(cushion(PW, PH, .56, .17, .09), [plain, plain, plain, plain, printed, plain], 0, FLOOR + .16 + PH / 2, -2.92)); face.rotation.x = -.07;
  soft(add(cushion(PW - .34, PH - .5, 1.0, .12), plain, 0, FLOOR + .22 + (PH - .5) / 2, -3.55)); add(new THREE.BoxGeometry(PW - .5, .2, 1.3), dark, 0, FLOOR + .16, -3.4);
  for (const x of [-1, 1]) for (const z of [-2.86, -3.9]) add(new THREE.CylinderGeometry(.12, .12, .1, 18).rotateZ(Math.PI / 2), dark, x * (PW / 2 - .42), FLOOR + .12, z);
  /* tubes and pads are placed end to end between two points */
  /* while a shot is lined up, the HPU on the ball turns to face whoever is shooting, with a slow sway */
  const printed_ = new THREE.Matrix4(), toward = new THREE.Matrix4(), qL = new THREE.Quaternion(), qW = new THREE.Quaternion(), fz = new V3(), fx = new V3(), fy = new V3(), UP = new V3(0, 1, 0);
  { const A_ = new V3(.9585, .285, 0).normalize(), B_ = new V3().crossVectors(UP, A_).normalize(); qL.setFromRotationMatrix(printed_.makeBasis(B_, new V3().crossVectors(A_, B_), A_)).invert(); }
  const faceMe = (t, dt) => { fz.subVectors(st.cam.position, ball.position); const a = Math.atan2(fz.x, fz.z) + Math.sin(t * .9) * .32, e = .1 + Math.sin(t * .6) * .08; fz.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); fx.crossVectors(UP, fz).normalize(); fy.crossVectors(fz, fx);
    ball.q.slerp(qW.setFromRotationMatrix(toward.makeBasis(fx, fy, fz)).multiply(qL), 1 - Math.exp(-dt * 5)); };
  const between = (m, a, b) => { m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), new V3().subVectors(b, a).normalize()); return m; };
  const tube = (a, b, r, m = steel) => between(add(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 16), m, 0, 0, 0), a, b);
  const foot = new V3(0, FLOOR + PH - .35, -3.62), head = new V3(0, .32, -2.62), neck = foot.clone().lerp(head, .80);
  soft(between(add(cushion(.74, foot.distanceTo(neck), .6, .14), plain, 0, 0, 0), foot, neck)); tube(foot, head, .17);
  /* the lift: a thick cylinder, a polished rod and the bracket that holds it to the mast */
  const along = new V3().subVectors(head, foot).normalize(), out = new V3(0, -along.z, along.y), pin = foot.clone().lerp(head, .66).addScaledVector(out, .42), low_ = new V3(0, FLOOR + PH, -3.0), joint = low_.clone().lerp(pin, .56);
  tube(low_, joint, .085, dark); tube(joint, pin, .045); between(add(cushion(.3, .34, .3, .06), dark, 0, 0, 0), pin.clone().addScaledVector(along, -.17).addScaledVector(out, -.09), pin.clone().addScaledVector(along, .17).addScaledVector(out, -.09));
  for (const x of [-1, 1]) { tube(head, new V3(x * .95, BY + .95, BZ - .08), .055); tube(new V3(x * .16, .22, -2.66), new V3(x * .34, -.16, BZ - .1), .075); }
  add(cushion(.62, .5, .42, .08), steel, 0, .3, -2.62); add(new THREE.BoxGeometry(2.1, .12, .09), steel, 0, BY + .95, BZ - .09); add(new THREE.BoxGeometry(.95, .5, .1), dark, 0, -.12, BZ - .08);
  soft(add(cushion(BW + .16, .34, .3, .1), plain, 0, BY - BH / 2 - .06, BZ - .01));
  g.position.copy(HOOP); g.traverse(m => { if (m.isMesh) m.castShadow = true; });

  /* ---------- the net: a small cloth, hung from the rim ---------- */
  const NC = 12, NR = 7, P = [], Q = [], links = [];
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const a = (c + (r % 2) * .5) / NC * Math.PI * 2, k = RIM * (1 - .44 * Math.pow(r / (NR - 1), .8)); P.push(new V3(Math.cos(a) * k, -r * .2, Math.sin(a) * k)); Q.push(P[P.length - 1].clone()); }
  const id = (r, c) => r * NC + ((c % NC) + NC) % NC;
  for (let r = 0; r < NR - 1; r++) for (let c = 0; c < NC; c++) for (const d of r % 2 ? [0, 1] : [0, -1]) { const a = id(r, c), b = id(r + 1, c + d); links.push([a, b, P[a].distanceTo(P[b])]); }
  for (let c = 0; c < NC; c++) links.push([id(NR - 1, c), id(NR - 1, c + 1), P[id(NR - 1, c)].distanceTo(P[id(NR - 1, c + 1)]) * 1.05, 1]);
  const drawn = links.filter(l => !l[3]), net = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .018, 1, 5), phys({ color: '#e9e4f2', roughness: .8, emissive: '#efe9ff', emissiveIntensity: .32 }), drawn.length); net.frustumCulled = false; g.add(net);
  const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), d = new V3(), mid = new V3(), sc = new V3(1, 1, 1), lb = new V3();
  function netStep(dt) {
    lb.copy(ball.position).sub(HOOP);
    for (let i = NC; i < P.length; i++) { const p = P[i], o = Q[i]; d.subVectors(p, o).multiplyScalar(.965); if (d.y > .012) d.y = .012; o.copy(p); p.add(d); p.y -= 15 * dt * dt; }
    for (let k = 0; k < 5; k++) { for (const [a, b, L] of links) { d.subVectors(P[b], P[a]); const l = d.length() || 1e-4, e = (l - L) / l * .5; d.multiplyScalar(e); if (a >= NC) P[a].add(d); else P[b].sub(d); P[b].sub(d); }
      for (let i = NC; i < P.length; i++) { d.subVectors(P[i], lb); const l = d.length(); if (l < R + .03) P[i].addScaledVector(d, (R + .03 - l) / l); const most = -.075 * (i / NC | 0); if (P[i].y > most) P[i].y = most; } }
  }
  function netDraw() { drawn.forEach(([a, b], i) => { d.subVectors(P[b], P[a]); const l = d.length(); q.setFromUnitVectors(up, d.divideScalar(l || 1)); mid.addVectors(P[a], P[b]).multiplyScalar(.5); sc.set(1, l, 1); net.setMatrixAt(i, mat.compose(mid, q, sc)); }); net.instanceMatrix.needsUpdate = true; }
  netDraw();

  /* ---------- aiming dots ---------- */
  const DOTS = 15, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), DOTS); dots.frustumCulled = false; dots.layers.set(1); g.add(dots); dots.visible = false;

  const A = { on: false, k: 0, spot: 0, from: 0, move: 1, made: 0, state: 'idle', vel: new V3(), wait: 0, pull: null, hold: -1, cheer: 0, last: 9, pos: new V3(), q: new THREE.Quaternion(), scored: false, tick: 0, acc: 0, win: -1, fired: 0, bump: 0 };
  /* left wing, top, right wing. Phones stand the wings closer together so the whole backboard stays in view. */
  const angle = i => [-1, 0, 1][i] * (S.narrow ? .3 : .56);
  const start = (i, o = new V3()) => o.set(HOOP.x + Math.sin(angle(i)) * DIST, 1.72, HOOP.z + Math.cos(angle(i)) * DIST);
  const TH = 61 * Math.PI / 180, SWEET = .8;
  function launch(pw, side, o, from) {                              /* how far and which way you pulled becomes a throw, with a little help near the middle */
    let e = (pw - SWEET) * .18, a = side * .22; const help = x => Math.abs(x) < .036 ? x * .4 : x; e = help(e); a = help(a);
    const x = HOOP.x - from.x, z = HOOP.z - from.z, d = Math.hypot(x, z), perfect = Math.sqrt(G * d * d / (2 * Math.cos(TH) ** 2 * (d * Math.tan(TH) - (HOOP.y - from.y))));
    const v = perfect * (1.004 + e), dir = Math.atan2(x, z) - a; return o.set(Math.sin(dir) * Math.cos(TH) * v, Math.sin(TH) * v, Math.cos(dir) * Math.cos(TH) * v);
  }

  function open() { A.on = true; S.away = true; S.hold = null; A.spot = A.from = 0; A.move = 1; A.made = 0; A.win = -1; A.fired = 0; A.scored = A.missed = false; A.state = 'ready'; A.pull = null; A.hold = -1; g.visible = true; start(0, A.pos); ui.score('Make three in a row', 0); ui.hint(true); }
  function close(won) { A.on = false; dots.visible = false; A.pull = null; ui.closed(won); }

  /* x and y are how far the hand has moved, as a share of the screen height. Down is a pull back, up is a swipe at the hoop. */
  function aim(x, y) {
    if (A.state !== 'ready') return; const far = Math.hypot(x, y);
    if (y >= 0) A.pull = { p: clamp(far / .26, 0, 1.35), s: clamp(-x / .26, -1, 1), up: 0 };
    else { const raw = far / .30; A.pull = { p: raw < .28 ? raw * .6 : SWEET + (raw - .95) * .26, s: clamp(x / .42, -1, 1) * .8, up: 1 }; A.pull.p = Math.min(1.08, A.pull.p); }
    ui.hint(A.pull.p < .22);
  }
  function release() { if (A.state === 'ready' && A.pull && A.pull.p > .22) { launch(A.pull.p, A.pull.s, A.vel, A.pos); A.state = 'air'; A.scored = A.missed = false; A.last = A.wait = 0; ui.hint(false); } A.pull = null; A.hold = -1; dots.visible = false; }
  const key = down => { if (down) { if (A.state === 'ready' && A.hold < 0) A.hold = 0; } else if (A.hold >= 0) release(); };

  const n = new V3(), c = new V3(), prev = new V3();
  function fly(dt) {
    const b = ball.position, v = A.vel; prev.copy(b); b.addScaledVector(v, dt); b.y -= G * dt * dt / 2; v.y -= G * dt;
    const lx = b.x - HOOP.x, ly = b.y - HOOP.y, lz = b.z - HOOP.z, rr = Math.hypot(lx, lz);
    if (rr > .001) { c.set(lx / rr * RIM, 0, lz / rr * RIM); n.set(lx, ly, lz).sub(c); const l = n.length(); if (l < R + .045) { n.divideScalar(l); b.addScaledVector(n, R + .045 - l); const vn = v.dot(n); if (vn < 0) { v.addScaledVector(n, -vn * 1.52); A.bump = Math.min(1, -vn * .12); } } }
    const bz = lz - BZ; if (Math.abs(lx) < BW / 2 + R * .5 && Math.abs(ly - BY) < BH / 2 + R * .5 && bz < R && bz > -R && v.z < 0) { b.z = HOOP.z + BZ + R; v.z *= -.62; v.x *= .9; A.bump = .5; }
    if (!A.scored && v.y < 0 && prev.y >= HOOP.y && b.y < HOOP.y && rr < RIM - .1) score();
    if (ly < 0 && ly > -1.3 && rr < RIM && v.y < 0) { const k = Math.exp(-dt * 7); v.x *= k; v.z *= k; if (v.y < -6.4) v.y = -6.4; }
    if (b.y < R) { b.y = R; if (v.y < 0) v.y *= -.7; v.x *= .8; v.z *= .8; }
    A.last += dt; if (!A.scored && !A.missed && (A.last > 2.1 || (b.y < HOOP.y - 1.5 && v.y < 0 && A.last > .6))) miss();
  }
  function pop(p) { const i = A.tick++ % 4; conf.pops.value[i].set(p.x, p.y, p.z, U.t.value); }
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  function score() {
    A.scored = true; A.made++; A.cheer = 1; pop(HOOP);
    if (A.made === 1) { ui.score('Good. Two more', 1); buzz(25); }
    else if (A.made === 2) { ui.score('One more', 2); pop(mid.set(HOOP.x, 1, HOOP.z + 2)); S.jet = .55; U.party.value = .35; buzz([25, 40, 25]); }
    else { A.win = 0; ui.score("That's three", 3); buzz([30, 700, 80, 40, 80, 40, 200]); }
  }
  function miss() { A.missed = true; const had = A.made; A.made = 0; ui.score(had ? 'Missed. Start over' : 'Missed. Try again', 0); }

  /* the moment the arena goes off, then a second round when the camera is back at the logo */
  function boom() { A.fired = 1; U.party.value = 1; S.jet = 1; S.shk = .34; A.flash = 1; A.cheer = 1.6; conf.gun.value.set(S.narrow ? 4 : 7.5, .4, -8.5); conf.rel.value = U.s.value; pop(mid.set(-3, 6.5, -13)); pop(mid.set(3, 6.5, -13)); pop(mid.set(0, 4, -11)); st.pour(st.low ? 12 : 24, 0, -11.5, S.narrow ? 7 : 15, 4.5); ui.won(); }
  function home() { A.fired = 2; close(true); conf.gun.value.set(S.narrow ? 4.6 : 8.4, .4, 2.6); S.vs = 0; }
  function encore() { A.fired = 3; conf.rel.value = U.s.value; S.jet = 1; U.party.value = 1; S.vs = 15; S.shk = .2; for (let i = 0; i < 3; i++) st.strike(i, 13); st.pour(st.low ? 12 : 26, 0, .2, S.narrow ? 6 : 11, 2.4); }

  /* runs inside the stage's camera step */
  const gc = new V3(), gl = new V3(), a0 = new V3(), a1 = new V3(), axis = new V3();
  S.view = (t, dt, cp, cl) => {
    const real = dt; A.k = clamp(A.k + (A.on ? dt / 1.6 : -dt / 1.5), 0, 1); const k = ease(0, 1, A.k); st.mark.visible = k < .62; g.visible = A.k > .02;
    S.blur = 0; if (!A.on && A.k < .5) S.away = false;
    if (A.win >= 0) { A.win += real; if (A.win < SLOWMO) dt *= .16; if (!A.fired && A.win >= SLOWMO) boom(); if (A.fired === 1 && A.win > SLOWMO + 2.7) home(); if (A.fired === 2 && A.k < .3) encore(); if (A.fired === 3 && !A.k) A.win = -1; }
    A.flash = Math.max(0, (A.flash || 0) - real * 2.6); st.comp.uniforms.flash.value += A.flash * A.flash * .45;
    A.cheer = Math.max(0, A.cheer - real * (A.win >= 0 ? .28 : .5)); if (!A.k) { if (A.cheer) U.hype.value = Math.max(U.hype.value, Math.min(1.3, A.cheer)); return; }
    S.blur = k; const w = A.win;
    if (A.on) {
      ball.position.copy(A.pos); ball.q.copy(A.q); ball.scale.setScalar(1);
      if (A.state === 'moving') { A.move = Math.min(1, A.move + dt / .75); if (A.move >= 1) A.state = 'ready'; }
      if (A.hold >= 0 && A.state === 'ready') { A.hold += dt; A.pull = { p: .3 + .85 * (.5 - .5 * Math.cos(A.hold * 2.1)), s: 0, up: 0 }; }
      if (A.state === 'air') {
        A.acc += Math.min(dt, .05); while (A.acc > 1 / 240) { fly(1 / 240); netStep(1 / 240); A.acc -= 1 / 240; }
        axis.set(A.vel.z, 0, -A.vel.x).normalize(); if (axis.lengthSq() > .1) { q.setFromAxisAngle(axis, -dt * 9); ball.q.premultiply(q); }
        if (A.scored || A.missed) A.wait += dt;
        if (w < 0 && A.wait > 1.05) { A.missed = false; A.from = A.spot; A.spot = A.made; A.move = 0; A.state = 'moving'; ui.score('Make three in a row', A.made); ui.hint(true); }
      } else { for (let i = 0; i < 4; i++) netStep(1 / 240);
        start(A.spot, a0); const pl = A.pull, m = pl ? Math.min(1, pl.p) : 0, s = Math.sin(angle(A.spot)), cz = Math.cos(angle(A.spot)), back = pl && pl.up ? -.35 : .7;
        ball.position.set(a0.x + s * m * back + (pl ? -pl.s * cz * (pl.up ? -.25 : .3) : 0), a0.y + Math.sin(t * 2.2) * .05 + (pl && pl.up ? m * .22 : -m * .35), a0.z + cz * m * back); ball.scale.setScalar(ease(0, 1, A.state === 'moving' ? A.move : 1)); faceMe(t, dt); }
      A.pos.copy(ball.position); A.q.copy(ball.q); dots.visible = !!A.pull && A.pull.p > .22 && A.state === 'ready';
      if (dots.visible) { launch(A.pull.p, A.pull.s, a1, ball.position); for (let i = 0; i < DOTS; i++) { const u = .06 + i * .031; mid.copy(ball.position).addScaledVector(a1, u); mid.y -= G * u * u / 2; mid.sub(HOOP); sc.setScalar(1.15 - i * .05); dots.setMatrixAt(i, mat.compose(mid, q.identity(), sc)); } dots.instanceMatrix.needsUpdate = true; }
    } else for (let i = 0; i < 4; i++) netStep(1 / 240);
    netDraw(); A.bump *= Math.exp(-dt * 7); rim.rotation.x = Math.sin(t * 60) * A.bump * .04;

    /* the backboard lights up on a make and stays lit for the win */
    const g2 = w >= 0 ? (w < SLOWMO ? 1.2 : 2 + Math.sin(t * 9) * .8) : A.cheer; glow.color.setRGB(3.2 * g2 + .3, 1.3 * g2 + .1, 7 * g2 + .9); white.emissiveIntensity = .35 + Math.min(1.6, g2 * .7);
    U.hype.value = Math.max(U.hype.value * (1 - k * .5), Math.min(1.3, A.cheer));
    banners.forEach((b, i) => { b.g.position.lerp(a0.set((i - 1) * (S.narrow ? 3.6 : 7), S.narrow ? 13.6 : i === 1 ? 10.6 : 9, -19.5), k); const lit = w >= SLOWMO ? 1.5 : i < A.made ? 1.25 : .3; b.u.lit.value += (lit - b.u.lit.value) * k * (A.on ? 1 : 0); if (w >= SLOWMO) b.u.hit.value = Math.max(b.u.hit.value, 1.2 * Math.exp(-(w - SLOWMO) * .7)); });
    st.lamps.forEach(l => { l.c.material.uniforms.on.value *= 1 - k * .8; });                /* keep the beams out of the glass */
    st.key.target.position.lerp(a0.set(0, 3, -11), k); st.key.angle = lerp(st.key.angle, .52, k); st.key.position.z = 13 - k * 8; st.key.intensity *= 1 + k * .35; st.jet.z.value = -2.4 - k * 14; st.jet.x.value = lerp(S.jetX, S.narrow ? 3.1 : 4.8, k);

    /* camera: around the logo and out to the arc. On the winning shot it dives under the net, then swings back out */
    const m = ease(0, 1, A.move), ang = lerp(angle(A.from), angle(A.spot), m), far = S.narrow ? lerp(17.4, 15.6, clamp((S.asp - .45) / .3, 0, 1)) : 14.6;
    gc.set(HOOP.x + Math.sin(ang) * far + S.sx * .35, S.narrow ? 2.7 : 2.35, HOOP.z + Math.cos(ang) * far); gl.set(HOOP.x, S.narrow ? 4.05 : 3.6, HOOP.z);
    if (w >= 0) { const dive = ease(0, .5, w) * (1 - ease(SLOWMO - .02, SLOWMO + .5, w)), o = Math.max(0, w - SLOWMO), a2 = ang + dive * .5 + o * .16, near = S.narrow ? 5.4 : 3.9;
      a0.set(HOOP.x + Math.sin(a2) * near, 1.5, HOOP.z + Math.cos(a2) * near); a1.set(HOOP.x + Math.sin(a2) * (far + 1.6), 2.6 + o * .5, HOOP.z + Math.cos(a2) * (far + 1.6)); if (o) gc.lerp(a1, ease(0, 1.4, o)); gc.lerp(a0, dive); gl.y = lerp(gl.y - ease(0, 1, o) * (S.narrow ? .5 : .75), HOOP.y - .5, dive); S.fov = lerp(S.fov, S.narrow ? 46 : 42, dive); }
    const arc = Math.sin(k * Math.PI); cp.lerp(gc, k); cp.x -= arc * 7.5; cp.y += arc * 1.4; cl.lerp(gl, k); st.comp.uniforms.foot.value *= 1 - k * (w >= SLOWMO ? .1 : .55);
  };
  return { A, open, close, aim, release, key, warm(on) { g.visible = on; dots.visible = on; st.rain.count = on ? 1 : 0; } };
}
