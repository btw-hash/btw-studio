// Aureval Calibre 01: scroll, camera, picture and captions.
import * as THREE from './lib/three.module.min.js';
import { PI, TAU, clamp, lerp, sm, out, V, small, studio, TABLE } from './kit.js';
import { frameFor, KEYFIT, KEYS, OVER, fileOf, rest, picture, develop } from './photo.js';

const $ = (id) => document.getElementById(id), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('stage');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('nogl', 'ready'); throw e; }
renderer.autoClear = false;
await Promise.race([Promise.all(['500 96px "Cormorant Garamond"', '600 96px "Cormorant Garamond"', '500 44px "Inter Tight"', '600 44px "Inter Tight"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]);
const { watchFilm } = await import('./model.js');
const F = watchFilm(), { scene, g, parts, key } = F;
// every part of a chapter is home before the chapter's stop
for (let k = 1; k < 16; k++) { const q = parts.filter((p) => p.s0 >= k - 1 && p.s0 < k), e = Math.max(0, ...q.map((p) => p.s0 + p.len - k + 1)); if (e > 0.98) for (const p of q) { p.s0 = k - 1 + (p.s0 - k + 1) * 0.98 / e; p.len *= 0.98 / e; } }
scene.environment = studio(renderer); F.key.castShadow = false;
scene.background = null; scene.fog = null;

/* ───────── chapters: 0 is the finished watch, then it runs backwards to the bench and is built again ───────── */
const CH = ['Calibre 01', `${F.NP} parts`, 'The main plate', 'The keyless works', 'The barrel', 'The going train', 'The winding', 'The lever', 'The balance', 'The finish', 'Beneath the dial', 'The dial', 'The registers', 'The markers', 'The hands', 'The case', 'The face', 'The profile', ''];
const ROM = ['', '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', ''], NC = CH.length, END = NC - 1;
const PACE = [0, 10, 5, 7, 5.5, 7, 6, 6, 6, 6, 6, 7.5, 9, 9, 9.5, 7.5, 6, 6, 10];
// film time for a scroll position: the first chapter plays chapters 13..0 in reverse
const BACK = [[0, 15], [0.05, 15], [0.36, 8.75], [0.48, 7.9], [0.82, 2.6], [0.93, 2.0], [1, 0]];
const filmTime = (p) => { if (p >= 1) return p < 15 ? p - 1 : p < 16 ? lerp(14, 15.9, sm(15, 16, p)) : p < 17 ? lerp(15.9, 17, p - 16) : p; for (let i = 0; i < BACK.length - 1; i++) { const [a, x] = BACK[i], [b, y] = BACK[i + 1]; if (p <= b) return x + (y - x) * (p - a) / (b - a); } return 0; };

/* ───────── camera: direction and target per moment, distance from what has to fit the frame ───────── */
// [p, azimuth, elevation, target, width, height, shift right, shift up]
export const PHOTO = { land: { pos: [-6.382, 15.904, 13.017], tgt: [-2.2, 0.2, 0.35], fov: 25, a: 1.6 }, port: { pos: [-5.68, 33.27, 25.883], tgt: [0.15, 0.1, 2.5], fov: 26, a: 0.5 } };
const CAM = [
  [0, -24, 44, [0, 0.3, 0], 8.6, 8.4, 0.12, 0],
  [0.06, -24, 44, [0, 0.3, 0], 8.6, 8.4, 0.12, 0],
  [0.5, 8, 58, [0, 0, 0], 22, 17, 0.04, 0],
  [1, 0, 66, [-1.2, 0, 0.6], 50, 32, 0, 0.035, 90],
  [1.45, 10, 50, [0, 0, 0], 11, 9, 0.1, 0],
  [2, 16, 36, [0.1, 0, 0], 7.2, 6, 0.12, 0.02],
  [3, 50, 32, [1.55, 0.1, -0.5], 4.6, 3.9, 0.1, 0.03],
  [3.55, 20, 40, [0.4, 0.2, -0.5], 7, 6, 0.1, 0],
  [4, 34, 33, [0.75, 0.25, -1.2], 4.6, 3.8, 0.1, 0.02],
  [5, -34, 40, [-0.9, 0.3, -0.3], 5.4, 4.6, 0.1, 0.03],
  [6, 34, 36, [1.0, 0.5, -0.8], 4.9, 4.2, 0.1, 0.02],
  [7, -30, 30, [-1.5, 0.3, 1.0], 3.3, 2.9, 0.1, 0.02],
  [8, -16, 33, [-0.75, 0.35, 1.55], 3.7, 3.3, 0.1, 0.03],
  [8.5, -10, 58, [0, 0.3, 0], 6.9, 6.7, 0.13, 0],
  [9.1, 10, 60, [0, 0.3, 0], 6.9, 6.7, 0.13, 0],
  [10, 32, 31, [0.35, 0.3, -0.2], 4.4, 3.8, 0.1, 0.02],
  [10.4, -14, 36, [0.1, 0.4, 0.1], 5.4, 4.6, 0.1, 0.02],
  [10.8, 6, 40, [0.4, 0.4, 0.4], 5.8, 5, 0.1, 0.02],
  [11, 24, 40, [0.72, 0.4, 0.95], 3.4, 2.9, 0.1, 0.02],
  [11.38, -34, 33, [-0.95, 0.4, 0], 2.7, 2.3, 0.1, 0.03],
  [11.64, -2, 34, [0.45, 0.4, 0.45], 3.3, 2.9, 0.1, 0.02],
  [12, -18, 42, [0, 0.4, 0.1], 5.7, 5.1, 0.12, 0.02],
  [12.42, 14, 33, [0, 0.4, -2.5], 2.5, 2.1, 0.1, 0.03],
  [12.7, 42, 33, [0.7, 0.4, 0.3], 5, 4.3, 0.1, 0.02],
  [13, 5, 38, [0, 0.4, -1.45], 3.2, 2.7, 0.1, 0.02],
  [13.38, -36, 32, [-0.95, 0.4, 0], 2.7, 2.3, 0.1, 0.03],
  [13.62, 22, 33, [0.55, 0.4, 0.4], 3.4, 3, 0.1, 0.02],
  [14, 12, 42, [0, 0.4, 0.1], 5.3, 4.5, 0.12, 0.02],
  [14.5, 30, 34, [0, 0.5, 0], 9, 7, 0.1, 0],
  [15, 34, 32, [0.2, 0.4, 0.2], 8.6, 6.4, 0.1, 0.02],
  [16, 0, 80, [0, 0.4, 0.05], 7.4, 6.3, 0.13, 0],
  [17, 58, 15, [2.5, 0.3, 0.6], 5.2, 3.6, 0.07, 0.04],
];
const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 220);
let vw = 1, vh = 1, port = false, fit = frameFor(1.6, 1);
const D2 = PI / 180, uA = V(0, 0, 0), vA = V(0, 0, 0), S0 = { d: V(0, 0, 1), t: V(0, 0, 0), r: 10, f: 28, x: 0, y: 0 }, S1 = { d: V(0, 0, 1), t: V(0, 0, 0), r: 10, f: 28, x: 0, y: 0 };
function shot(k, s) {
  let [, az, el, t, w, h, sx, sy, turn] = k; s.f = 28; if (port && turn) { az = turn; [w, h] = [h, w * 0.93]; }
  s.d.set(Math.sin(az * D2) * Math.cos(el * D2), Math.sin(el * D2), Math.cos(az * D2) * Math.cos(el * D2)); s.t.set(t[0], t[1] + g.position.y, t[2]);
  const tv = Math.tan(14 * D2), th = tv * fit.r, fw = port ? 0.86 : 1 - 2 * Math.abs(sx) * 0.8, fh = port ? 0.55 : 0.8;
  s.r = Math.max(w / 2 / (th * fw), h / 2 / (tv * fh)); s.x = port ? 0 : sx; s.y = port ? 0.09 : sy;
  s.f = 2 * Math.atan(tv * fit.kv) / D2; s.x *= fit.kx; s.y *= fit.ky; return s;
}
function photoShot(s) {
  const c = port ? PHOTO.port : PHOTO.land; vA.set(...c.pos); s.t.set(...c.tgt); s.d.subVectors(vA, s.t); s.r = s.d.length(); s.d.normalize(); s.x = s.y = 0;
  s.f = 2 * Math.atan(Math.tan(c.fov / 2 * D2) * fit.kv) / D2; return s;
}
let mx = 0, my = 0, tx = 0, ty = 0, focus = 10, aperture = 0;
function moveCamera(P, t, still = false) {
  let a, b, f;
  if (P >= 17) { a = shot(CAM[CAM.length - 1], S0); b = photoShot(S1); f = sm(17.02, 17.9, P); }
  else { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= P) i++; a = shot(CAM[i], S0); b = shot(CAM[i + 1], S1); f = sm(0, 1, (P - CAM[i][0]) / (CAM[i + 1][0] - CAM[i][0])); }
  const lock = still ? 0 : (1 - sm(17.2, 17.8, P)) * (0.35 + 0.65 * sm(0, 0.3, Math.abs(P - Math.round(P)))), q = Math.abs(Math.sin(g.rotation.x));
  vA.copy(a.d).lerp(b.d, f).normalize(); uA.copy(a.t).lerp(b.t, f);
  const r = Math.exp(lerp(Math.log(a.r), Math.log(b.r), f)) * (1 + 0.55 * q);
  if (!still) { mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; }
  const sw = reduced ? 0 : (Math.sin(t * 0.24) * 0.03 + mx * 0.05) * lock, sh = reduced ? 0 : -my * 0.025 * lock;
  vA.applyAxisAngle(uA.clone().set(0, 1, 0), sw); vA.y += sh; vA.normalize();
  camera.position.copy(uA).addScaledVector(vA, r); camera.up.set(0, 1, 0); camera.fov = lerp(a.f, b.f, f); camera.lookAt(uA);
  const X = lerp(a.x, b.x, f) , Y = lerp(a.y, b.y, f);
  if (Math.abs(X) + Math.abs(Y) > 1e-4) camera.setViewOffset(vw, vh, -X * vw, Y * vh, vw, vh); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  focus = r; aperture = lerp(1.05, 0.3, sm(9, 30, r)) * (P > 17 ? lerp(1, 0.6, sm(17, 18, P)) : 1);
  // light: a warm key from the left that walks round once in "The finish"
  const w = sm(8.25, 8.95, P) * TAU; 
  { const c = Math.cos(w), n = Math.sin(w); F.key.position.set(-13 * c + 3 * n, 15, -13 * n - 3 * c).add(F.key.target.position); }
  scene.environmentRotation.y = w + (reduced ? 0 : 0.18 * Math.sin(t * 0.21) * lock);
  F.key.target.position.set(0, 0, 0);
}

/* ───────── parts fly: up from the bench, across, down into the seat ───────── */
const cl = V(0, 0, 0), tT = V(0, 0, 0), gq = new THREE.Quaternion(), tq = new THREE.Quaternion();
let lastPart = null, lastT = -9, armed = false;
function fly(P, t, fwd) {
  let n = 0, last = null; const G = g; gq.copy(G.quaternion).invert();
  for (const p of parts) {
    const a = clamp((P - p.s0) / p.len, 0, 1), was = p.seated; p.seated = a >= 1; if (p.seated) n++;
    if (p.seated && !was && armed && fwd && !p.quiet) last = p;
    if (p.seated && !was && armed && fwd) tap(p);
    if (a === 1 && p.a === 1) continue;
    p.a = a;
    const hv = p.axial ? (p.drop ?? 2.2) : (p.hover ?? 0.55), L = p.thread || 0;
    tT.copy(p.home).applyQuaternion(G.quaternion).add(G.position);
    const py = Math.max(tT.y + hv, TABLE + 2.15, p.axial ? -9 : G.position.y + (F.top || 0) + 0.3) + (p.lane ?? p.ln) * F.laneStep[p.ch];
    const eA = sm(0, L ? 0.14 : 0.2, a), eB = sm(L ? 0.12 : 0.18, L ? 0.44 : 0.72, a), eC = L ? sm(0.42, 0.58, a) : sm(0.7, 1, a), eS = L ? out(clamp((a - 0.58) / 0.42, 0, 1)) : 1;
    if (L) p.spin.rotation.y = (1 - eS) * (p.under ? -26 : 26);
    if (p.gate) {
      const an = p.bb.an * (p.under ? -1 : 1), gx = tT.x + Math.cos(an) * p.gate, gz = tT.z + Math.sin(an) * p.gate, a1 = sm(0, 0.15, a), b1 = sm(0.13, 0.5, a), c1 = sm(0.48, 0.68, a), d1 = sm(0.66, 1, a);
      cl.set(p.slot.x + (gx - p.slot.x) * b1 + (tT.x - gx) * d1, p.slot.y + (py - p.slot.y) * a1 + (tT.y - py) * c1, p.slot.z + (gz - p.slot.z) * b1 + (tT.z - gz) * d1);
    } else cl.set(p.slot.x + (tT.x - p.slot.x) * eB, p.slot.y + (py - p.slot.y) * eA + (tT.y + L - py) * eC - L * eS, p.slot.z + (tT.z - p.slot.z) * eB);
    p.o.position.copy(cl).sub(G.position).applyQuaternion(gq);
    tq.multiplyQuaternions(gq, p.qw); p.o.quaternion.slerpQuaternions(tq, p.hq, sm(0.2, 0.9, a));
  }
  if (last) { lastPart = last; lastT = t; }
  armed = true; return n;
}

/* ───────── the photographs, and the parts that live on their own: hands and date ───────── */
let ratio = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), dof = !small, strap = 'cognac', strapT = null, strapK = 0;
const HIDE = 5, meshes = [], glassy = [];
scene.traverse((o) => {
  if (o.isLight) o.layers.enable(1); if (!o.isMesh) return;
  const m = o.material; if (m.isShadowMaterial) o.visible = false; else if (o.name === 'glass') { o.layers.set(HIDE); glassy.push(o); meshes.push(o); } else if (m.map && m.transparent) o.layers.set(HIDE); else meshes.push(o);
});
const dev = new Map(); for (const h of F.live) h.traverse((o) => { if (!o.isMesh) return; o.layers.set(1); const i = meshes.indexOf(o); if (i >= 0) meshes.splice(i, 1); if (!dev.has(o.material)) dev.set(o.material, develop(o.material.clone())); o.material = dev.get(o.material); });
meshes.forEach((o, i) => (o.userData.id = i));
// soft shadows of the hands: thin copies laid on the dial (or the mat) from many points of the lamp
const SHN = 9, shade = [], shMat = new THREE.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: 0.095, depthWrite: false, side: THREE.FrontSide }), shM = new THREE.Matrix4(), shD = V(0, 0, 0);
for (const h of F.live.slice(0, 6)) { const p = parts.find((q) => q.o === h), sub = Math.hypot(h.position.x, h.position.z) > 0.3; const mt = shMat.clone(); h.traverse((o) => { if (!o.isMesh) return; for (let i = 0; i < SHN; i++) { const c = new THREE.Mesh(o.geometry, mt); c.matrixAutoUpdate = false; c.frustumCulled = false; c.layers.set(1); c.renderOrder = 1; scene.add(c); shade.push({ c, o, p, sub, i }); } }); }
function castHands() {
  for (const { c, o, p, sub, i } of shade) {
    const on = p.a > 0.45, y = on ? g.position.y + (sub ? 0.4685 : 0.5175) : TABLE - 0.008, hi = Math.max(0, o.matrixWorld.elements[13] - y); c.material.opacity = 0.095 * clamp(1.15 - hi / 0.9, 0, 1); c.visible = (p.a < 0.02 || p.a > 0.45) && hi < 1;
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / SHN) * 0.17; shD.copy(F.key.position).normalize(); const kx = -shD.x / shD.y + Math.cos(a) * r, kz = -shD.z / shD.y + Math.sin(a) * r;
    // p.xz moves along the light until it meets the plane y
    shM.set(1, -kx * -1 * -1, 0, 0, 0, 0, 0, y + i * 0.00006, 0, 0, 1, 0, 0, 0, 0, 1); shM.elements[4] = kx * -1; shM.elements[12] = kx * y; shM.elements[6] = -kz; shM.elements[14] = kz * y;
    c.matrix.multiplyMatrices(shM, o.matrixWorld); c.matrixWorldNeedsUpdate = true;
  }
}
const pGlass = parts.find((p) => p.name === 'Crystal'), glassUp = (Q) => { const a = (Q - pGlass.s0) / pGlass.len; for (const o of glassy) o.layers.set(a > 0.02 && a < 0.995 ? 0 : HIDE); };
const pic = picture(renderer, scene, camera, { taps: small ? 20 : 44, vig: 0.3, meshes }), U = pic.U, LAST = KEYS.length - 1;
const name = (i) => `${fileOf(KEYS[i])}-${port ? 'port' : 'land'}`, targets = () => pic.size(vw, vh, ratio);
const kcam = new THREE.PerspectiveCamera(28, 1, camera.near, camera.far); let nowQ = 0;
// the scene and a camera, exactly as they stood for photograph i
function pose(i, side = port) {
  const w = KEYS[i], Q = filmTime(w), f0 = fit, p0 = port, a0 = vw, b0 = vh, gy = g.position.y; port = side; fit = KEYFIT(side); vh = 1000; vw = 1000 * fit.r;
  for (let n = 0; n < 2; n++) { F.still(Q); fly(Q, 0, false); } F.still(Q); glassUp(Q); moveCamera(w, 0, true);
  kcam.position.copy(camera.position); kcam.quaternion.copy(camera.quaternion); kcam.fov = 2 * Math.atan(Math.tan(camera.fov / 2 * D2) * OVER) / D2; kcam.aspect = fit.r; kcam.view = camera.view && camera.view.enabled ? { ...camera.view, offsetX: camera.view.offsetX / OVER, offsetY: camera.view.offsetY / OVER } : null; kcam.updateProjectionMatrix(); kcam.updateMatrixWorld();
  const out = { i, w, Q, p: camera.position.toArray(), t: uA.toArray(), d: vA.toArray(), fov: kcam.fov, focus, aperture, r: focus, view: kcam.view ? [kcam.view.offsetX / vw, kcam.view.offsetY / vh] : [0, 0], port: side };
  port = p0; fit = f0; vw = a0; vh = b0; pose.info = out; pose.gy = gy; return kcam;
}
function unpose() { g.position.y = pose.gy; F.update(nowQ, tPrev, 0); fly(nowQ, tPrev, false); glassUp(nowQ); }
let iA = -1, iB = -1, seen = false;
// the two photographs around this moment, or the nearest that have arrived
function around(w) {
  let i = 0; while (i < LAST && KEYS[i + 1] <= w + 1e-6) i++;
  const list = []; for (const d of dirX > 0 ? [0, 1, 2, 3, 4, 5, 6, -1, -2] : [0, 1, -1, -2, -3, -4, -5, 2]) if (i + d >= 0 && i + d <= LAST) list.push(name(i + d));
  if (w > 16.5 && strapT) list.push(strapT); if (!seen) list.length = Math.min(list.length, 4); pic.near(list); if (seen) pic.ahead(Array.from({ length: 14 }, (_, d) => i + (dirX > 0 ? 7 + d : -6 - d)).filter((j) => j >= 0 && j <= LAST).map(name));
  let a = i, b = i + 1; while (a >= 0 && i - a < 10 && !pic.tex2(name(a))) a--; while (b <= LAST && b - i < 10 && !pic.tex2(name(b))) b++;
  if (a < 0 || !pic.tex2(name(a))) a = -1; if (b > LAST || !pic.tex2(name(b))) b = -1; return [a, b];
}
function render(w, Q) {
  let [a, b] = around(w); if (a < 0 && b < 0) { a = iA; b = -1; if (a < 0 || !pic.tex2(name(a))) return; } else if (a < 0) { a = b; b = -1; }
  const need = (i) => pic.look(i + (port ? 'p' : 'l'), () => { need.did = 1; return pose(i); }); const ka = need(a), kb = b >= 0 ? need(b) : null;
  if (need.did) { unpose(); moveCamera(w, tPrev); scene.updateMatrixWorld(); }
  iA = a; iB = b; U.uFocus.value = focus; U.uAp.value = dof ? aperture : 0; seen = true;
  const st = strapT && w > 17 && (b === LAST || a === LAST) ? pic.tex2(strapT) : null; strapK = st ? Math.min(1, strapK + 0.03) : 0;
  scene.updateMatrixWorld(); castHands();
  pic.render({ key: ka, tex: pic.tex(name(a)) }, kb && { key: kb, tex: pic.tex(name(b)) }, kb ? (w - KEYS[a]) / (KEYS[b] - KEYS[a]) : 0, a === LAST ? st : null, strapK);
}

/* ───────── scroll, captions, controls ───────── */
const cap = $('cap'), rail = $('rail'), seg = () => vh * 1.25;
let wasEnd = false, target = 0, P = 0, W = 0, at0 = -1, lastY = 0, tPrev = 0, playing = false, playPos = 0, dwell = 0;
CH.forEach((n, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', n || 'The portrait'); b.innerHTML = `<span>${n || 'The portrait'}</span><i></i>`; b.onclick = () => { setPlay(false); scrollTo({ top: k * seg(), behavior: reduced ? 'auto' : 'smooth' }); }; rail.append(b); });
function setChapter(s) {
  at0 = s; cap.classList.add('sw');
  setTimeout(() => { $('no').textContent = ROM[at0]; $('h').textContent = CH[at0]; cap.classList.remove('sw'); }, reduced ? 0 : 240);
  [...rail.children].forEach((b, k) => b.classList.toggle('on', k === s));
}
function onScroll() { const y = scrollY, dy = y - lastY; lastY = y; target = clamp(y / seg(), 0, END); F.onScroll(dy, vh); const s = Math.round(target); if (s !== at0) setChapter(s); if (!playing && wasEnd !== atEnd()) { wasEnd = atEnd(); setPlay(false); } }
function resize() { const y = vh > 1 ? scrollY / seg() : 0; vw = innerWidth; vh = innerHeight; fit = frameFor(vw, vh); port = fit.port; document.body.classList.toggle('port', port); camera.aspect = vw / vh; if (strapT) strapT = `end/${strap}-${port ? 'port' : 'land'}.webp`; $('track').style.height = `${END * 125 + 100}vh`; targets(); if (y) scrollTo(0, y * seg()); onScroll(); }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { if (small && innerWidth === vw && Math.abs(innerHeight - vh) < 130) return; resize(); });
if (matchMedia('(pointer:fine)').matches && !reduced) addEventListener('pointermove', (e) => { tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; });

/* ───────── sound: the escapement, made from two short clicks ───────── */
let ac = null, noise = null, snd = false, lastBeat = 0;
function tick(v) { if (!ac || !snd) return; const n = ac.currentTime; for (const [d, f, k] of [[0, 5200, 1], [0.011, 3400, 0.6]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f * (v ? 1 : 0.92); b.Q.value = 7; q.gain.setValueAtTime(0.32 * k, n + d); q.gain.exponentialRampToValueAtTime(0.0005, n + d + 0.05); s.connect(b).connect(q).connect(ac.destination); s.start(n + d); s.stop(n + d + 0.06); } }
// a part touches its seat: a small click, deeper for the heavy ones
let lastTap = 0; function tap(p) { if (!ac || !snd) return; const n = ac.currentTime; if (n - lastTap < 0.03) return; lastTap = n; const big = Math.min(1, p.bb.r / 3.2); for (const [f, k, l, q0] of [[lerp(4200, 1500, big), 0.55, lerp(0.05, 0.11, big), 5], [lerp(900, 260, big), 0.5 * big + 0.08, 0.13, 2]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q0; q.gain.setValueAtTime(0.4 * k, n); q.gain.exponentialRampToValueAtTime(0.0005, n + l); s.connect(b).connect(q).connect(ac.destination); s.start(n); s.stop(n + l + 0.02); } }
$('snd').onclick = () => { snd = !snd; if (snd && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); noise = ac.createBuffer(1, 2400, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < 2400; i++) d[i] = Math.random() * 2 - 1; } ac && ac.resume && ac.resume(); $('snd').setAttribute('aria-pressed', snd); };

/* ───────── the last frame: the finished watch, and where to buy it ───────── */
const buy = $('buy'), strapUrl = () => `end/${strap}-${port ? 'port' : 'land'}.webp`;
$('straps').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; [...$('straps').children].forEach((x) => x.setAttribute('aria-pressed', x === b)); strap = b.dataset.s; strapK = 0; strapT = strap === 'cognac' ? null : strapUrl(); };
$('cta').onclick = () => { $('cta').textContent = 'Demo only, nothing is ordered'; };
$('again').onclick = () => { setPlay(false); scrollTo(0, 0); target = P = 0; setTimeout(() => setPlay(true), 900); };
function ending(P) { const c = sm(17.8, 17.96, P); buy.style.opacity = c; buy.classList.toggle('on', c > 0.6); document.body.classList.toggle('end', P > 17.6); }

/* ───────── every frame ───────── */
const t0 = performance.now(); let slow = 0, nf = 0, shown = null, dirX = 1;
function frame() {
  requestAnimationFrame(frame);
  const t = (performance.now() - t0) / 1000, raw = t - tPrev, dt = Math.min(0.1, raw); tPrev = t;
  if (playing) {
    if (Math.abs(scrollY / seg() - playPos) > 0.06) { playPos = scrollY / seg(); dwell = 0; }
    if (playPos >= END) setPlay(false); else if (dwell > 0) dwell -= dt; else { const b = Math.floor(playPos + 1e-6); playPos = Math.min(END, playPos + dt / PACE[Math.min(END, b + 1)]); if (Math.floor(playPos + 1e-6) > b) { playPos = Math.min(b + 1, END); dwell = b + 1 === 1 ? 1.6 : 2.2; } scrollTo(0, playPos * seg()); onScroll(); }
  }
  const w0 = W, p0 = P; P = reduced ? target : P + (target - P) * (1 - Math.exp(-dt * 5)); if (Math.abs(target - P) < 0.0004) P = target; if (P !== p0) dirX = P > p0 ? 1 : -1;
  $('arc').style.strokeDashoffset = 207.35 * (1 - P / END);
  W = P > END - 1 ? END - 1 + sm(0.09, 0.96, P - END + 1) : rest(P); // the last move settles slowly on its own final frame
  const Q = filmTime(W);
  nowQ = Q; fly(Q, t, W > 1 && dirX > 0); F.update(Q, t, dt); glassUp(Q); moveCamera(W, t);
  nf++; ending(P); render(W, Q);
  const st = F.state; if (st.ticking) { const b = Math.floor(st.beats); if (b !== lastBeat) { lastBeat = b; tick(b & 1); } }
  const s = lastPart && t - lastT < 3 && P > 1.2 && P < 16 ? lastPart.name : P >= 0.9 && P < 1.2 ? 'taken apart, laid out, built again' : P < 0.2 ? 'It is running on your time' : '';
  if (s !== shown) { shown = s; const el = $('tx'); el.style.opacity = 0; setTimeout(() => { el.textContent = shown; el.style.opacity = shown ? 1 : 0; }, 180); }
  // keep it smooth: give up blur first, then resolution
  if (t > 3 && raw < 0.4) { if (raw > 0.027) slow++; else if (slow > 0) slow -= 0.5; if (slow > 40) { slow = 0; if (dof) { dof = false; } else if (ratio > 0.8) { ratio *= 0.8; targets(); } } }
}
const xp = $('xport'), pb = xp.querySelector('[data-x=play]'), I = { play: '<path d="M8 5l11 7-11 7z"/>', pause: '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>', again: '<path d="M12 5a7 7 0 1 1-6.6 4.7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 1.6v6.8L7.6 5z"/>' };
const atEnd = () => scrollY >= END * seg() - 2;
function setPlay(v) { if (v) { if (atEnd()) { scrollTo(0, 0); P = target = 0; } playPos = scrollY / seg(); dwell = playPos < 0.01 ? 1.8 : 0; } playing = v; pb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${v ? I.pause : atEnd() ? I.again : I.play}</svg>`; pb.setAttribute('aria-pressed', v); }
const stepTo = (d) => { const v = clamp(d > 0 ? Math.floor(target + 0.02) + 1 : Math.ceil(target - 0.02) - 1, 0, END); scrollTo({ top: v * seg(), behavior: reduced ? 'auto' : 'smooth' }); };
xp.onclick = (e) => { const b = e.target.closest('button'); if (!b || !b.dataset.x) return; if (b.dataset.x === 'play') setPlay(!playing); else { setPlay(false); stepTo(b.dataset.x === 'next' ? 1 : -1); } };
addEventListener('wheel', () => playing && setPlay(false), { passive: true }); addEventListener('touchstart', (e) => { if (playing && !e.target.closest('#xport,#buy')) setPlay(false); }, { passive: true });
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('button'))) return; if (e.code === 'Space') { e.preventDefault(); setPlay(!playing); } else if (e.code === 'ArrowRight') { e.preventDefault(); setPlay(false); stepTo(1); } else if (e.code === 'ArrowLeft') { e.preventDefault(); setPlay(false); stepTo(-1); } });
{ let x = null; canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { x = e.clientX; canvas.setPointerCapture(e.pointerId); setPlay(false); } }); canvas.addEventListener('pointermove', (e) => { if (x != null) { scrollBy(0, (x - e.clientX) * 2.4); x = e.clientX; } }); for (const v of ['pointerup', 'pointercancel']) canvas.addEventListener(v, () => { x = null; }); }
window.__film = { pose, unpose, KEYS, meshes, pic, filmTime, seenKeys: () => [iA, iB],  go: (p) => { setPlay(false); scrollTo(0, p * seg()); target = P = clamp(p, 0, END); }, snap: () => { P = target; }, play: setPlay, get: () => ({ P, W, target, ratio, dof, iA, iB, stat: pic.stat }), scene, camera, F, THREE, renderer, PHOTO };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
resize(); setPlay(false); scene.updateMatrixWorld(true);
frame(); { const t1 = performance.now(), wait = () => { if (seen || performance.now() - t1 > 9000) { document.body.classList.add('ready'); if (!reduced) setTimeout(() => { if (scrollY < 4 && !playing) setPlay(true); }, 2600); } else setTimeout(wait, 60); }; wait(); }
