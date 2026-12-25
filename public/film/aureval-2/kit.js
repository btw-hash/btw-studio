// Shared helpers, surfaces and light for the Aureval film.
import * as THREE from './lib/three.module.min.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';

export const PI = Math.PI, TAU = PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const fr = (v) => v - Math.floor(v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const out = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const rnd = (i) => fr(Math.sin(i * 127.1 + 311.7) * 43758.5453);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const small = Math.min(innerWidth, innerHeight) < 700;

/* ───────── textures drawn in code ───────── */
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const finish = (t, rx = 1, ry = 1, srgb) => {
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  return t;
};
// a picture from a function of (u, v) that returns [r, g, b] in 0..1
export function pixels(w, h, fn, rx, ry, srgb) {
  const c = canvasOf(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = fn((x + 0.5) / w, 1 - (y + 0.5) / h, x, y), i = (y * w + x) * 4;
    d[i] = p[0] * 255; d[i + 1] = p[1] * 255; d[i + 2] = p[2] * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return finish(new THREE.CanvasTexture(c), rx, ry, srgb);
}
// a normal map from a tileable height field
export function normalsOf(w, h, height, strength, rx, ry) {
  const H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = height((x + 0.5) / w, (y + 0.5) / h, x, y);
  const q = (x, y) => H[((y + h) % h) * w + ((x + w) % w)];
  return pixels(w, h, (u, v, x, y) => {
    const Y = h - 1 - y, nx = (q(x - 1, Y) - q(x + 1, Y)) * strength, ny = (q(x, Y - 1) - q(x, Y + 1)) * strength, l = Math.hypot(nx, ny, 1);
    return [nx / l * 0.5 + 0.5, ny / l * 0.5 + 0.5, 0.5 / l + 0.5];
  }, rx, ry);
}
const noiseAt = (s) => { const N = 256, a = new Float32Array(N * N); for (let i = 0; i < N * N; i++) a[i] = rnd(i * 1.37 + s); return (u, v) => { const x = fr(u) * N, y = fr(v) * N, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, q = (p, r) => a[(r % N) * N + (p % N)], e = f * f * (3 - 2 * f), k = g * g * (3 - 2 * g); return lerp(lerp(q(i, j), q(i + 1, j), e), lerp(q(i, j + 1), q(i + 1, j + 1), e), k); }; };
export const N1 = noiseAt(3), N2 = noiseAt(91);

// brushing directions: the texture says which way the metal was brushed at each point
const field = (w, fn, scale) => { const t = pixels(w, w, (u, v) => { const [x, y] = fn(u - 0.5, v - 0.5); return [x * 0.5 + 0.5, y * 0.5 + 0.5, 1]; }, 1 / scale, 1 / scale); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.offset.set(0.5, 0.5); return t; };
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const dirRound = field(256, (x, y) => unit(-y, x), 8);
const dirSun = field(256, (x, y) => unit(x, y), 8);
// perlage: rows of overlapping spots, each brushed in circles
const PC = 0.21;
const spot = (u, v) => {
  let best = null;
  for (let j = 3; j >= -1; j--) for (let i = 3; i >= -1; i--) {
    const cx = (i + (((j % 2) + 2) % 2) * 0.5) / 2 + 0.0, cy = j / 2, dx = u - cx, dy = v - cy, r = Math.hypot(dx, dy);
    if (r < 0.33) { best = [dx, dy, r]; return best; }
  }
  return [0, 0, 0];
};
const perlDir = pixels(256, 256, (u, v) => { const [x, y] = spot(u, v), [a, b] = unit(-y, x); return [a * 0.5 + 0.5, b * 0.5 + 0.5, 1]; }, 1 / (PC * 2), 1 / (PC * 2));
const perlNor = pixels(256, 256, (u, v) => {
  const [x, y, r] = spot(u, v), [a, b] = unit(x, y), k = 0.04 * Math.sin(r * 190) + 0.34 * sm(0.24, 0.33, r), l = Math.hypot(k, 1);
  return [(a * k / l) * 0.5 + 0.5, (b * k / l) * 0.5 + 0.5, 0.5 / l + 0.5];
}, 1 / (PC * 2), 1 / (PC * 2));
// Geneva stripes: shallow waves with brush lines across them
const SW = 0.36;
const stripeNor = pixels(256, 256, (u, v) => {
  const s = fr(v * 2), k = (s - 0.5) * 0.5 + (s < 0.03 || s > 0.97 ? 0.3 : 0), g = (rnd(Math.floor(u * 256) * 3.1 + Math.floor(v * 2) * 17) - 0.5) * 0.07, l = Math.hypot(k, g, 1);
  return [g / l * 0.5 + 0.5, k / l * 0.5 + 0.5, 0.5 / l + 0.5];
}, 1 / (SW * 2), 1 / (SW * 2));
stripeNor.rotation = 0.5;
const brushRough = pixels(512, 128, (u, v) => { const g = 0.72 + 0.28 * (N1(u * 0.06, v * 3) * 0.6 + rnd(Math.floor(v * 128) * 7.7) * 0.4); return [g, g, g]; }, 0.35, 1.6);
export const leatherNor = normalsOf(512, 512, (u, v) => {
  // cells: distance to scattered points gives the pebbled grain
  const G = 26, x = u * G, y = v * G, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9;
  for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const I = (i + p + G) % G, J = (j + q + G) % G, d = Math.hypot(i + p + rnd(I * 7.1 + J * 131.7) - x, j + q + rnd(I * 91.3 + J * 17.9) - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return Math.min(1, (b - a) * 2.4) * 0.9 + N2(u, v) * 0.25;
}, 1.6, 0.62, 0.62);
const pn = (u, v, n) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, q = (a, b) => rnd((((a % n) + n) % n) * 3.3 + (((b % n) + n) % n) * 57.1 + n), e = f * f * (3 - 2 * f), k = g * g * (3 - 2 * g); return lerp(lerp(q(i, j), q(i + 1, j), e), lerp(q(i, j + 1), q(i + 1, j + 1), e), k); };
const leatherCol = pixels(256, 256, (u, v) => { const k = 0.72 + 0.2 * pn(u, v, 5) + 0.1 * pn(u, v, 11) - 0.06 * pn(u, v, 40); return [k, k, k]; }, 0.12, 0.12, true);

/* ───────── studio: warm window on the left, blue strip on the right, everything else dark ───────── */
export function studio(renderer) {
  const sc = new THREE.Scene();
  sc.background = new THREE.Color(0x07070a);
  const soft = (inner, pow = 1) => { const c = canvasOf(128, 128), g = c.getContext('2d'), im = g.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const x = (i % 128) / 127 * 2 - 1, y = Math.floor(i / 128) / 127 * 2 - 1, k = (1 - sm(inner, 1, Math.abs(x))) * (1 - sm(inner, 1, Math.abs(y))); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255 * k ** pow; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); };
  const S = soft(0.55), S2 = soft(0.1);
  const panel = (w, h, x, y, z, i, col = 0xffffff, map = S) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  panel(16, 11, -9, 11, 3, 3.6, 0xffd9ac);          // warm window, high left
  panel(9, 5, 4, 14, -7, 2.6, 0xfff4e6);            // small top light behind
  panel(3.2, 20, 15, 6, 1, 3.4, 0x86b0ff);          // blue strip, right
  panel(24, 3, 0, 4, -16, 1.7, 0xb9cdff);           // cool horizon behind
  panel(40, 16, 2, 11, -14, 0.62, 0xe6e4ff, S2);     // tall, dim card behind it
  panel(16, 7, 13, 1.5, 9, 0.9, 0xffe6cc, S2);       // low card for the crown side
  panel(26, 7, -3, 4, 15, 1.5, 0xffe2c2, S2);    // faint fill from the front
  panel(44, 44, 0, 18, 0, 0.3, 0xfff2e2, S2);      // ceiling
  panel(18, 11, 14, -3.5, 9, 0.75, 0xffe9d2, S2);    // light from below the bench line, for upright steel
  panel(18, 9, -11, -4, 12, 0.6, 0xffd9b0, S2);
  panel(60, 60, 0, -10, 0, 0.05, 0xffc890, S2);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(sc, 0.012, 0.1, 100, { size: 512 }).texture;
  pm.dispose();
  return t;
}

/* ───────── metals, stones, leather ───────── */
const PM = (o) => new THREE.MeshPhysicalMaterial(o), SM = (o) => new THREE.MeshStandardMaterial(o);
const metal = (color, roughness, o = {}) => (o.anisotropy ? PM : SM)({ color, metalness: 1, roughness, ...o });
export const MAT = {
  brass: metal(0xe0ad5c, 0.3, { anisotropy: 0.85, anisotropyMap: dirRound }),
  brassS: metal(0xe8b868, 0.2),
  gold: metal(0xe6ae62, 0.24, { anisotropy: 0.8, anisotropyMap: dirRound }),
  goldS: metal(0xf0bf74, 0.14),
  steel: metal(0xc9ced6, 0.27, { anisotropy: 0.8, anisotropyMap: dirRound }),
  steelS: metal(0xdfe3e8, 0.14),
  lever: metal(0xc3c8d0, 0.42, { roughnessMap: brushRough }),
  polish: metal(0xe2e6ea, 0.07),
  plate: metal(0xbdb9b2, 0.32, { roughnessMap: brushRough }),
  perl: metal(0xc4bfb7, 0.42, { anisotropy: 0.38, anisotropyMap: perlDir, normalMap: perlNor, normalScale: new THREE.Vector2(0.8, 0.8) }),
  stripe: metal(0xc6c1b9, 0.27, { normalMap: stripeNor, normalScale: new THREE.Vector2(0.55, 0.55) }),
  edge: metal(0xf0ebe2, 0.1),
  blue: metal(0x24409e, 0.26),
  blueS: metal(0x2c4db0, 0.14),
  ruby: PM({ color: 0x9c0024, envMapIntensity: 0.45, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x3a0008, emissiveIntensity: 1 }),
  dial: PM({ color: 0xc4c8cc, metalness: 0.72, roughness: 0.44, anisotropy: 0.8, anisotropyMap: dirSun }),
  dial2: PM({ color: 0xaab0b6, metalness: 0.72, roughness: 0.4, anisotropy: 0.9, anisotropyMap: dirRound }),
  ring: SM({ color: 0xd9dcdf, metalness: 0.35, roughness: 0.55 }),
  ink: SM({ color: 0x14151a, metalness: 0.6, roughness: 0.3 }),
  brushed: metal(0xbcc1c8, 0.3, { roughnessMap: pixels(4, 512, (u, v, x, y) => { const g = 0.75 + rnd(y * 7.3) * 0.25; return [g, g, g]; }, 1, 5) }),
  leather: PM({ color: 0x6b3417, roughness: 0.58, normalMap: leatherNor, normalScale: new THREE.Vector2(0.5, 0.5), map: leatherCol, sheen: 0.35, sheenRoughness: 0.5, sheenColor: 0xffb070 }),
  leatherE: SM({ color: 0x4a2412, roughness: 0.7 }),
  thread: SM({ color: 0xe0b98a, roughness: 0.8 }),
  dark: SM({ color: 0x050506, roughness: 0.6 }),
};
for (const k in MAT) MAT[k].name = k;
const SIDE = { brass: 'brassS', gold: 'goldS', steel: 'steelS', lever: 'steelS', plate: 'edge', perl: 'edge', stripe: 'edge', blue: 'blueS', dial: 'polish', dial2: 'polish', ring: 'polish' };

/* ───────── shapes ───────── */
// caps get the finished surface, the walls and the chamfer a bright polish
export const draw = (geo, _lm, _fill, sk = 'brass') => {
  const o = new THREE.Group(), side = SIDE[sk], two = geo.type === 'ExtrudeGeometry' && geo.groups.length > 1 && side; if (!two && geo.groups.length) geo.clearGroups();
  const m = new THREE.Mesh(geo, two ? [MAT[sk], MAT[side]] : MAT[sk]);
  m.castShadow = m.receiveShadow = true;
  o.add(m);
  return o;
};
export const ext = (shape, d, b) => {
  const bt = b ?? (d >= 0.1 ? 0.024 : d > 0.034 ? 0.009 : 0), q = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * bt, bevelEnabled: bt > 0, bevelThickness: bt, bevelSize: bt, bevelOffset: -bt, bevelSegments: 1, curveSegments: 64 });
  q.rotateX(-PI / 2);
  if (bt) q.translate(0, bt, 0);
  return q;
};
export function gear(n, m, o = {}) {
  const rp = m * n / 2, ra = rp + m * (o.tip ?? 1), rf = rp - m * 1.2, s = new THREE.Shape(), st = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = i * st, pt = (f, r) => [Math.cos(a + f * st) * r, Math.sin(a + f * st) * r];
    const seq = o.esc ? [[0, rf], [0.7, ra], [0.82, rf]] : [[0.23, rf], [0.33, rp], [0.42, ra], [0.58, ra], [0.67, rp], [0.77, rf]];
    seq.forEach(([f, r], j) => { const [x, y] = pt(f, r); i || j ? s.lineTo(x, y) : s.moveTo(x, y); });
  }
  s.closePath();
  const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); s.holes.push(p); };
  hole(0, 0, o.bore ?? m * 0.9);
  // spokes: windows between a hub and the rim, not round holes
  const sp = o.spokes ?? 0, r1 = rf * 0.84, r0 = Math.max(rp * 0.2, 0.14);
  for (let i = 0; i < sp; i++) {
    const w = 0.045 + rp * 0.03, a0 = i / sp * TAU, a1 = (i + 1) / sp * TAU, p = new THREE.Path();
    p.absarc(0, 0, r1, a0 + w / r1, a1 - w / r1, false);
    p.absarc(0, 0, r0, a1 - w / r0, a0 + w / r0, true);
    p.closePath(); s.holes.push(p);
  }
  return ext(s, o.th ?? 0.06);
}
export const disc = (r, th, bore, b) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU, false); if (bore) { const p = new THREE.Path(); p.absarc(0, 0, bore, 0, TAU, true); s.holes.push(p); } return ext(s, th, b); };
// a flat ribbon wound in a spiral
export const spiral = (r0, r1, turns, h, n = 520) => {
  const p = [], ix = [];
  for (let i = 0; i <= n; i++) { const a = i / n * TAU * turns, r = r0 + (r1 - r0) * i / n; for (const y of [0, h]) p.push(Math.cos(a) * r, y, Math.sin(a) * r); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};

/* ───────── every part knows its seat and its place on the bench ───────── */
export function partKit(g, under) {
  const parts = [];
  function part(name, note, obj, ch, k = 0, dk = 0.035) {
    g.add(obj); obj.updateMatrixWorld(true);
    const i = parts.length, b = new THREE.Box3().setFromObject(obj), c = b.getCenter(V(0, 0, 0)), d = Math.hypot(c.x, c.z);
    const p = { name, note, ch, o: obj, home: obj.position.clone(), hq: obj.quaternion.clone(), under: under(ch), s0: ch - 0.66 + k * dk, len: 0.4, a: -1, seated: false,
      bb: { c, min: b.min.clone(), max: b.max.clone(), an: d > 0.45 ? Math.atan2(c.z, c.x) : 0.6 + i * 2.399, r: Math.min(7.5, Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2) } };
    parts.push(p); return p;
  }
  return { parts, part };
}
export const TABLE = -0.27;
const QFLIP = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI);
// the bench is laid out by hand for the large pieces; the small ones fill the space around the empty centre
const BIG = { 'Main plate': [11.6, 5.6], Dial: [-11.6, 5.6], 'Scale ring': [-11.6, -4.6], 'Date disc': [-11.6, -4.6], Crystal: [-17.5, 0.4], 'Seconds register': [16.9, -3.0], 'Reserve register': [16.9, -1.1], 'Day register': [16.9, 0.8], Emblem: [17.3, 2.7], Case: [11.6, -5], 'Barrel bridge': [5.3, -9.4], 'Train wheel bridge': [-6.1, -9.6], Barrel: [-1.1, -7.4], 'Barrel cover': [-1.6, -11.1], Mainspring: [1.7, -11.7], 'Balance and hairspring': [2.6, 7.2], 'Balance bridge': [5.4, 10.4], 'Ratchet wheel': [-2.4, 7.4], 'Crown wheel': [-3.9, 10.4], 'Centre wheel': [6.3, 5.4], 'Third wheel': [-5.6, 5.0], 'Fourth wheel': [-6.7, 8.2], 'Minute hand': [-6.6, -2.4], 'Hour hand': [-5.2, -2.4], 'Sweep hand': [-7.9, -2.4], 'Winding stem': [6.6, -5.2], Crown: [6.6, -3.6] };
export function layBench(parts) {
  const put = []; let straps = 0;
  const seat = (p, x, z, r) => { const b = p.bb, sg = p.under ? -1 : 1; put.push({ x, z, r }); p.slot = V(x - (b.c.x - p.home.x), p.under ? TABLE + (b.max.y - p.home.y) : TABLE - (b.min.y - p.home.y), z - sg * (b.c.z - p.home.z)); p.qw = (p.under ? QFLIP.clone() : new THREE.Quaternion()).multiply(p.hq); };
  for (const p of parts) if (p.name === 'Strap') seat(p, straps++ ? 20.4 : -22.9, 0, 2.2); else if (BIG[p.name]) seat(p, ...BIG[p.name], p.bb.r > 3 ? 3.7 : p.bb.r);
  let n = 0; const NEW = /^(Seconds (driver|idler|arbor)|Reserve (pinion|arbor)|Day (arbor|bridge))$/, rest = parts.filter((p) => !p.slot).sort((a, b) => NEW.test(a.name) - NEW.test(b.name) || a.s0 - b.s0);
  for (const p of rest) {
    const b = p.bb, row = /Hour marker/.test(p.name) ? 0 : 1; let ok = null;
    // rows of small parts, like a tray: markers left of centre, everything else in arcs around the seat
    for (let R = 5.0; !ok && R < 40; R += 0.35) for (let i = 0; i < 60 && !ok; i++) { const a = b.an * (p.under ? -1 : 1) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.105, x = Math.cos(a) * R * 1.05, z = Math.sin(a) * R * 0.95; if (Math.abs(z) < 12.4 && put.every((q) => Math.hypot(q.x - x, q.z - z) > q.r + b.r + 0.34)) ok = { x, z }; }
    seat(p, ok.x, ok.z, b.r); n++;
  }
}
export { mergeGeometries, canvasOf };
