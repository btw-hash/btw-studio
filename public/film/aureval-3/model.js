// The Aureval movement and watch, part by part.
// Reference: ETA technical communication CT 6497-1 (16 1/2 lignes, 36.60 mm, height 4.50 mm, 17 jewels, 2.5 Hz, 46 h):
// parts list, order of assembly and the two plan views. 1 unit = 6 mm. Plan (x, y) is the bridge side seen from above
// with the stem at +x; it maps to local (x, height, -y). The dial side is local -y; the movement turns over about the stem axis.
import * as THREE from './lib/three.module.min.js';
import { PI, TAU, clamp, fr, lerp, sm, out, V, at, small, MAT, draw, ext, gear, disc, spiral, partKit, layBench, TABLE, mergeGeometries, canvasOf, pixels, leatherNor } from './kit.js?v=ea65206e';
import { buildBench } from './bench.js?v=ea65206e';
const LW = 0, LD = 0, LO = 0;

export function watchFilm() {
  const scene = new THREE.Scene();
  const key = new THREE.DirectionalLight(0xffe2bd, 2.6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1536 : 3072);
  Object.assign(key.shadow.camera, { near: 1, far: 60 });
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.012; key.shadow.radius = 5; key.shadow.blurSamples = 16;
  const rim = new THREE.DirectionalLight(0x7fa8ff, 1.1); rim.position.set(9, 5, -7);
  scene.add(key, key.target, rim);
  const g = new THREE.Group(); scene.add(g);
  const { parts, part } = partKit(g, (ch) => ch <= 2 || ch >= 9);
  const poly = (pts) => {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  };
  const arcP = (a0, a1, r, n = 40) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      o.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return o;
  };
  const cap2 = (ax, ay, bx, by, r, n = 10) => {
    const an = Math.atan2(by - ay, bx - ax),
      o = [];
    for (let i = 0; i <= n; i++) {
      const a = an + PI / 2 + (PI * i) / n;
      o.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]);
    }
    for (let i = 0; i <= n; i++) {
      const a = an - PI / 2 + (PI * i) / n;
      o.push([bx + Math.cos(a) * r, by + Math.sin(a) * r]);
    }
    return o;
  };
  const label = (txt, w, h, keep) => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    txt.forEach(([s, f, y]) => {
      x.font = f;
      x.fillText(s, 512, c.height * y);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        roughness: 0.6,
        map: t,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        color: keep,
      })
    );
    return m;
  };
  const wire = (p) => draw(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.filter((_, i) => i % 2 === 0 || i === p.length - 1)), 80, 0.016, 6), LW, true, 'steel');
  const post = (x, y, r, h) => at(draw(disc(r, h, r > 0.2 ? 0.05 : 0.04), LD, true, 'plate'), x, -h, -y);
  const xc = (r, len, lm, sk, seg = 32) =>
    draw(new THREE.CylinderGeometry(r, r, len, seg).rotateZ(PI / 2), lm, true, sk);
  const bore = (sp, hs) => {
    (hs || []).forEach(([x, y, r]) => {
      const p = new THREE.Path();
      p.absarc(x, y, r, 0, TAU, true);
      sp.holes.push(p);
    });
    return sp;
  };
  const head = (r, th) => {
    const sp = new THREE.Shape();
    sp.absarc(0, 0, r, 0, TAU, false);
    const p = new THREE.Path();
    p.moveTo(-0.8 * r, -0.13 * r);
    p.lineTo(0.8 * r, -0.13 * r);
    p.lineTo(0.8 * r, 0.13 * r);
    p.lineTo(-0.8 * r, 0.13 * r);
    p.closePath();
    sp.holes.push(p);
    const fl = new THREE.Shape();
    fl.absarc(0, 0, r, 0, TAU, false);
    return mergeGeometries([ext(fl, th * 0.55), ext(sp, th * 0.45).translate(0, th * 0.55, 0)]);
  };
  const flat = (pts, th, lm, fill, sk, hs) => draw(ext(bore(poly(pts), hs), th), lm, fill, sk);
  // positions read off the maker's plan view
  const R = 3.05,
    B = { x: 0.708, y: 1.416 },
    CW = { x: 1.851, y: 0.02 },
    CK = { x: -0.436, y: 2.069 },
    T3 = { x: -1.002, y: 0.468 },
    T4 = { x: -1.666, y: 0.022 },
    ES = { x: -1.797, y: -0.675 },
    BA = { x: -0.73, y: -1.634 };
  const EPHI = Math.atan2(BA.y - ES.y, BA.x - ES.x),
    escRad = (0.056 * 15) / 2 + 0.09,
    FK = { x: ES.x + Math.cos(EPHI) * (escRad + 0.3), y: ES.y + Math.sin(EPHI) * (escRad + 0.3) };
  const POS = [B, { x: 0, y: 0 }, T3, T4, ES],
    dst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const TR = [
      { N: 48, n: 0, th: 0.06 },
      { N: 64, n: 12, spokes: 5 },
      { N: 60, n: 8, spokes: 5 },
      { N: 70, n: 8, spokes: 5 },
      { N: 15, n: 7, esc: true },
    ],
    LY = [0.05, 0.34, 0.27, 0.19, 0.12],
    arb = [];
  TR.forEach((d, i) => {
    d.m = i < 4 ? (dst(POS[i], POS[i + 1]) * 2) / (d.N + TR[i + 1].n) : 0.056;
  });
  {
    let ratio = 1,
      phase = 0;
    TR.forEach((d, i) => {
      if (i) {
        const pv = TR[i - 1],
          phi = Math.atan2(POS[i].y - POS[i - 1].y, POS[i].x - POS[i - 1].x),
          A = arb[i - 1],
          stA = TAU / pv.N,
          fA = fr((phi - A.rot0) / stA - 0.5),
          stB = TAU / d.n;
        ratio *= -pv.N / d.n;
        phase = phi + PI + fA * stB;
      }
      arb.push({ x: POS[i].x, y: POS[i].y, rot0: phase, ratio, base: LY[i] });
    });
    const e = arb[4].ratio;
    arb.forEach((a) => (a.ratio /= e));
  }

  // under the three small dials: where their arbors stand, what turns them, where their feet go
  const SUBS = [[-1.074, 0.02], [1.152, 0.076], [0.01, 1.149]], ring = ([x, y], r, d) => [x + Math.cos(d * PI / 180) * r, y + Math.sin(d * PI / 180) * r];
  const FEET = [[ring(SUBS[0], 0.57, 110), ring(SUBS[0], 0.57, 300)], [ring(SUBS[1], 0.57, 70), ring(SUBS[1], 0.57, 135)], [ring(SUBS[2], 0.57, 0), ring(SUBS[2], 0.57, 180)]];
  // the third point of a triangle: r0 from p, r1 from q, on the side sg
  const tri3 = (p, q, r0, r1, sg) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy), a = (r0 * r0 - r1 * r1 + d * d) / 2 / d, h = Math.sqrt(Math.max(0, r0 * r0 - a * a)) * sg; return [p[0] + (dx * a - dy * h) / d, p[1] + (dy * a + dx * h) / d]; };
  const MS = 0.025, SEC = { f: [T4.x, T4.y], i: tri3([T4.x, T4.y], SUBS[0], MS * 20.02, MS * 20.02, -1) }, DAY = { i: tri3([0, 0], SUBS[2], MS * 19.02, MS * 27.02, 1) };
  const RP = (() => { const [x, y] = SUBS[1], l = Math.hypot(B.x - x, B.y - y); return [x + (B.x - x) / l * 0.5405, y + (B.y - y) / l * 0.5405]; })();
  // teeth of the second wheel stand in the gaps of the first
  const mesh2 = (p, Na, ra, q, Nb) => { const f = Math.atan2(q[1] - p[1], q[0] - p[0]), u = (f - ra) / (TAU / Na) - 0.5; return f + PI + (u - Math.floor(u)) * TAU / Nb; };

  // I · main plate (pos. 1): Incabloc below the balance, dial fasteners, five jewels
  const plateG = new THREE.Group();
  {
    const hs = [[0, 0, 0.06], [T3.x, T3.y, 0.06], [T4.x, T4.y, 0.06], [ES.x, ES.y, 0.06], [FK.x, FK.y, 0.05], [BA.x, BA.y, 0.1], [B.x, B.y, 0.08], [1.416, -0.926, 0.042], [1.72, -1.3, 0.042]];
    const a = Math.asin(0.21 / R), sa = new THREE.Shape();
    sa.moveTo(Math.cos(a) * R, Math.sin(a) * R);
    sa.absarc(0, 0, R, a, TAU - a, false);
    sa.lineTo(1.22, -0.21);
    sa.lineTo(1.22, 0.21);
    sa.closePath();
    const sb = new THREE.Shape(), a1 = Math.asin(0.115 / R);
    sb.moveTo(Math.cos(a1) * R, Math.sin(a1) * R);
    sb.absarc(0, 0, R, a1, TAU - a1, false);
    for (const [x, y] of [[2.08, -0.115], [2.08, -0.2], [1.3, -0.2], [1.3, 0.2], [2.08, 0.2], [2.08, 0.115]]) sb.lineTo(x, y);
    sb.closePath();
    const notch = () => {
      const q = new THREE.Shape();
      q.moveTo(Math.cos(a) * R, Math.sin(a) * R);
      q.absarc(0, 0, R, a, TAU - a, false);
      q.lineTo(1.22, -0.21);
      q.lineTo(1.22, 0.21);
      q.closePath();
      return q;
    };
    const wells = [[B.x, B.y, 1.3], [BA.x, BA.y, 1.08], [T4.x, T4.y, 0.79]]; // no hole may cross the edge of a well
    bore(sb, [...hs.filter(([x, y, r]) => !wells.some(([a, b, c]) => Math.hypot(a - x, b - y) < c + r + 0.01)), ...wells]);
    plateG.add(
      at(draw(ext(bore(notch(), hs), 0.13), LW, true, 'perl'), 0, -0.2, 0),
      at(draw(ext(bore(notch(), hs), 0.035), LW, true, 'perl'), 0, -0.07, 0),
      at(draw(ext(sb, 0.038), LW, true, 'perl'), 0, -0.035, 0)
    );
    // where the small dials stand: a sleeve for every foot, a jewel under every arbor
    for (const f of FEET.flat()) plateG.add(at(draw(disc(0.075, 0.07, 0.034, 0.008), LO, false, 'gold'), f[0], -0.268, -f[1]));
    for (const [x, y] of [...SUBS, SEC.i, SEC.f, RP]) if (x !== T4.x) plateG.add(at(draw(disc(x > 1.1 ? 0.062 : 0.08, 0.03, 0.036, 0.004), LO, false, 'ruby'), x, -0.226, -y));
    plateG.sunk = (x, y) => [[B, 1.5], [BA, 1.28], [T4, 1.1]].some(([c, r]) => Math.hypot(x - c.x, y - c.y) < r) || (x > 1.1 && Math.abs(y) < 0.4);
  }
  const pPlate = part('Main plate', 'brass, circular-grained', plateG, 1);
  [
    [0, 0, 'centre wheel'],
    [T3.x, T3.y, 'third wheel'],
    [T4.x, T4.y, 'fourth wheel'],
    [ES.x, ES.y, 'escape wheel'],
    [FK.x, FK.y, 'pallet fork'],
  ].forEach(([x, y, n], i) =>
    part(
      'Jewel',
      n,
      at(new THREE.Group().add(draw(disc(0.085, 0.04, 0.03), LO, false, 'ruby')), x, -0.205, -y),
      1,
      2 + i,
      0.03,
      0.08
    )
  );
  {
    const o = at(new THREE.Group(), BA.x, -0.215, -BA.y);
    o.add(
      draw(disc(0.2, 0.05, 0.12), LO, false, 'gold'),
      at(draw(disc(0.11, 0.03, 0.03), LO, false, 'ruby'), 0, -0.01, 0),
      at(draw(disc(0.09, 0.02), LO, false, 'ruby'), 0, -0.03, 0)
    );
    part('Shock absorber', 'lower Incabloc: jewel and endstone on a spring', o, 1, 7, 0.03, 0.1);
  }
  [
    [1.688, -2.1],
    [-1.938, 1.677],
  ].forEach(([x, y], i) =>
    part(
      'Dial fastener',
      'holds a dial foot',
      at(new THREE.Group().add(draw(disc(0.1, 0.08, 0.03), LW, false, 'gold')), x, -0.24, -y),
      1,
      7.5 + i * 0.5,
      0.03,
      0.08
    )
  );

  // II · time-setting mechanism (pos. 2 to 11), dial side
  const SY = -0.1,
    stemG = at(new THREE.Group(), 2.45, SY, 0),
    stem = new THREE.Group();
  stemG.add(stem);
  { // turned from one bar: pivot, square, journal, the groove for the setting lever, a polished shaft, a cut thread
    const X = 2.45, pf = [[1.3, 0], [1.3, 0.034], [1.315, 0.045], [1.42, 0.045], [1.42, 0.06], [1.74, 0.06], [1.74, 0.07], [1.75, 0.08], [2.0, 0.08], [2.0, 0.086], [2.009, 0.095], [2.07, 0.095], [2.079, 0.086], [2.079, 0.056], [2.18, 0.056], [2.18, 0.086], [2.189, 0.095], [2.9, 0.095], [2.92, 0.086], [2.92, 0.056], [2.98, 0.056]];
    for (let i = 0; i < pf.length - 1; i++) stem.add(draw(new THREE.LatheGeometry([pf[i], pf[i + 1]].map(([x, r]) => new THREE.Vector2(r, X - x)), 48).rotateZ(PI / 2), LW, false, 'polish'));
    stem.add(at(draw(new THREE.CylinderGeometry(0.079, 0.079, 0.3, 4).rotateY(PI / 4).rotateZ(PI / 2).toNonIndexed(), LW, true, 'steel'), 1.58 - X, 0, 0));
    const x0 = 2.98, L = 0.5, pt = 0.036, NA = 40, NX = Math.round(L / pt * 8), pos = [], ix = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { const x = i / NX * L, a = j / NA * TAU, w = x / pt - j / NA, u = Math.abs((w - Math.floor(w)) * 2 - 1), e = Math.min(1, x / 0.04, (L - x) / 0.03), r = 0.056 + 0.026 * clamp((u - 0.12) / 0.7, 0, 1) * e - (1 - e) * 0.006; pos.push(x0 + x - X, Math.cos(a) * r, Math.sin(a) * r); if (i < NX && j < NA) { const k = i * (NA + 1) + j, m = k + NA + 1; ix.push(k, k + 1, m, k + 1, m + 1, m); } }
    for (let j = 1; j < NA; j++) ix.push(NX * (NA + 1), NX * (NA + 1) + j, NX * (NA + 1) + j + 1);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(ix); q.computeVertexNormals(); stem.add(draw(q, LW, false, 'steelS'));
  }
  // a toothed sleeve on the stem, with a hole through it
  const sleeve = (N, r, len, bore, x) => { const q = gear(N, r / (N / 2 + 1), { th: len, bore }); q.rotateZ(-PI / 2).translate(x, 0, 0); return draw(q, LW, true, 'steel'); };
  const DS = (pts, name, note, k, y = -0.222, th = 0.022, sk = 'steel', hs) => {
    const o = at(new THREE.Group(), 0, y, 0);
    o.add(flat(pts, th, LW, true, sk === 'steel' ? 'lever' : sk, hs));
    return part(name, note, o, 2, k, 0.014, 0.12);
  };
  DS(
    [
      [1.3, -0.8],
      [1.52, -0.82],
      [1.56, -1.02],
      [1.42, -1.08],
      [2.18, -0.42],
      [2.34, -0.2],
      [2.2, -0.1],
      [2.06, -0.34],
      [1.3, -0.96],
    ].slice(0, 8),
    'Setting lever',
    'pulled by the stem to set the time',
    0
  );
  {
    const o = at(new THREE.Group(), 1.85, SY, 0),
      w = new THREE.Group();
    o.add(w);
    w.add(sleeve(16, 0.15, 0.2, 0.0815, -0.1));
    o.w = w;
    part('Winding pinion', 'turns the crown wheel above it', o, 2, 3, 0.014, 0.12);
    stemG.wp = w;
  }
  {
    const o = at(new THREE.Group(), 1.5, SY, 0),
      w = new THREE.Group();
    o.add(w);
    w.add(sleeve(14, 0.13, 0.09, 0.0855, -0.13), sleeve(14, 0.13, 0.09, 0.0855, 0.04), at(draw(disc(0.1, 0.08, 0.0855, 0.002).rotateZ(-PI / 2), LD, false, 'steel'), -0.04, 0, 0));
    o.w = w;
    part('Sliding pinion', 'engages winding or setting', o, 2, 1.5, 0.014, 0.12);
    stemG.sp = w;
  }
  const pStem = part('Winding stem', 'thread S1.20', stemG, 2, 6.5, 0.014, 0.12);
  DS(
    [
      [2.28, -0.98],
      [2.5, -0.82],
      [2.38, -0.6],
      [1.72, -0.24],
      [1.535, -0.12],
      [1.535, 0.035],
      [1.465, 0.035],
      [1.465, -0.15],
      [1.6, -0.32],
      [2.16, -0.72],
    ],
    'Yoke',
    'shifts the sliding pinion',
    6,
    -0.2446
  );
  {
    const o = at(new THREE.Group(), 0, -0.217, 0),
      p = [];
    for (let i = 0; i < 26; i++) {
      const a0 = -0.5 + i * 0.085,
        a1 = a0 + 0.085;
      p.push(
        V(1.75 + Math.cos(a0) * 0.95, 0, -(-0.1 + Math.sin(a0) * 0.75)),
        V(1.75 + Math.cos(a1) * 0.95, 0, -(-0.1 + Math.sin(a1) * 0.75))
      );
    }
    o.add(wire(p));
    part('Yoke spring', 'returns the yoke', o, 2, 7.5, 0.014, 0.12);
  }
  const dwheel = (x, y, h, geo, ch, k, name, note) => {
    const o = at(new THREE.Group(), x, h, -y),
      w = new THREE.Group();
    o.add(w);
    geo.forEach(([q, dy, sk]) => w.add(at(draw(q, LW, true, sk || 'brass'), 0, dy, 0)));
    o.w = w;
    return [part(name, note, o, ch, k, 0.014, 0.12), w];
  };
  const SW1 = { x: 1.514, y: -0.27 },
    SW2 = { x: 1.176, y: -0.484 },
    MW = { x: 0.381, y: -0.773 },
    mM = (dst(MW, { x: 0, y: 0 }) * 2) / 48,
    mH = (dst(MW, { x: 0, y: 0 }) * 2) / 50;
  const [, sw1] = dwheel(
    SW1.x,
    SW1.y,
    -0.222,
    [[gear(11, mM, { th: 0.022, bore: 0.03 }), 0, 'steel']],
    2,
    9,
    'Setting wheel',
    'first of two'
  );
  const [, sw2] = dwheel(
    SW2.x,
    SW2.y,
    -0.222,
    [[gear(11, mM, { th: 0.022, bore: 0.03 }), 0, 'steel']],
    2,
    10.5,
    'Setting wheel',
    'second, identical'
  );
  const [, minW] = dwheel(
    MW.x,
    MW.y,
    -0.24,
    [
      [gear(36, mM, { th: 0.04, bore: 0.04, spokes: 4 }), 0],
      [gear(10, mH, { th: 0.11, bore: 0.03 }), -0.11, 'steel'],
    ],
    2,
    12,
    'Minute wheel',
    '36 and 10 teeth'
  );
  DS(
    [
      [0.78, -1.58],
      [1.62, -1.74],
      [2.5, -1.22],
      [2.56, -0.58],
      [1.92, -0.46],
      [1.74, -0.62],
      [1.2, -0.9],
      [0.9, -0.7],
    ],
    'Setting lever jumper',
    'holds the stem in each position',
    11.4,
    -0.29,
    0.045,
    'steel',
    [[1.416, -0.926, 0.042], [1.72, -1.3, 0.042]]
  );
  [
    [1.416, -0.926, 'setting lever'],
    [1.72, -1.3, 'setting lever jumper'],
  ].forEach(([x, y, n], i) => {
    const o = at(new THREE.Group(), x, -0.33, -y),
      s = new THREE.Group();
    o.add(s);
    s.add(
      draw(head(0.09, 0.04), LW, false, 'blue')
    );
    part('Screw', 'for the ' + n, o, 2, 15 + i, 0.014, 0.08).spin = s;
  });
  const crownG = at(new THREE.Group(), R + 0.44, SY, 0),
    crown = new THREE.Group();
  crownG.add(crown);
  crown.scale.setScalar(1.34);
  crownG.position.x = R + 0.56;
  {
    const s0 = new THREE.Shape(), NF = 40, NS = 480;
    for (let i = 0; i <= NS; i++) { const t = (i / NS) * TAU, r = 0.29 - 0.018 * Math.pow(Math.abs(Math.sin(NF * t / 2)), 3); i ? s0.lineTo(Math.cos(t) * r, Math.sin(t) * r) : s0.moveTo(Math.cos(t) * r, Math.sin(t) * r); }
    const q = new THREE.ExtrudeGeometry(s0, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 3 });
    q.translate(0, 0, -0.1); q.rotateY(PI / 2); q.clearGroups();
    crown.add(draw(q, LW, true, 'steelS'), draw(new THREE.LatheGeometry([[0.225, 0.12], [0.2, 0.148], [0.12, 0.164], [0, 0.168]].map(([r, y]) => new THREE.Vector2(r, y)), 48).rotateZ(-PI / 2), LW, true, 'polish'), at(draw(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 24).rotateZ(PI / 2), LW, true, 'steelS'), -0.2, 0, 0));
    const tx = label([['A', '600 760px "Cormorant Garamond",serif', 0.54]], 0.22, 0.22, 0x33363c); tx.rotation.y = PI / 2; crown.add(at(tx, 0.171, 0, 0));
  }
  const pCrown = part('Crown', 'here, it answers to you', crownG, 2, 17, 0.014, 0.12);

  // III · going train (pos. 12 to 16)
  const mk = (i) => {
    const d = TR[i],
      a = arb[i],
      hold = at(new THREE.Group(), a.x, a.base, -a.y),
      w = new THREE.Group();
    hold.add(w);
    w.add(
      draw(
        gear(d.N, d.m, {
          spokes: d.spokes,
          esc: d.esc,
          th: d.th || 0.04,
          tip: d.esc ? 1.6 : 1,
          bore: i ? 0.04 : 0.1,
        }),
        d.esc ? LO : LW,
        true,
        d.esc ? 'steel' : 'brass'
      )
    );
    if (d.n) {
      const pin = draw(gear(d.n, TR[i - 1].m, { th: 0.09, bore: 0.02 }), LW, true, 'steel');
      w.add(at(draw(disc(0.11, 0.02, 0.03), LW, true, 'steel'), 0, d.th || 0.04, 0));
      pin.position.y = LY[i - 1] - LY[i] - 0.03;
      w.add(pin);
    }
    w.add(at(draw(disc(0.03, 0.5), LD, false, 'steel'), 0, -a.base - 0.1, 0));
    a.w = w;
    return hold;
  };
  const pE = part('Escape wheel', '15 teeth · one turn every six seconds', mk(4), 4, 0, 0.05);
  const p3 = part('Third wheel', '60 teeth', mk(2), 4, 1.5, 0.05);
  const p4 = part('Fourth wheel', '70 teeth · one turn each minute', mk(3), 4, 2.4, 0.05);
  p3.lane = 3.4;
  const pC = part('Centre wheel', '64 teeth · one turn each hour', mk(1), 4, 3.2, 0.05);
  const BRY = 0.4,
    BRT = 0.14,
    RM = 2.94,
    d2r = PI / 180,
    screwPos = [];
  const jewelTop = (o, x, y, chaton) => {
    if (chaton) o.add(at(draw(disc(0.17, 0.02, 0.1), LO, false, 'gold'), x, BRT - 0.022, -y));
    o.add(at(draw(disc(0.1, 0.02, 0.03), LO, false, 'ruby'), x, BRT - 0.02, -y));
  };
  const CB = 0.04;
  const bridgeOf = (pts, jw, sc, ang, xh = []) => {
    const o = at(new THREE.Group(), 0, BRY, 0);
    o.add(
      draw(ext(bore(poly(pts), [...sc.map(([x, y]) => [x, y, 0.05]), ...jw.map(([x, y]) => [x, y, 0.04]), ...xh]), BRT - CB), 0, 0, 'plate'),
      at(draw(ext(bore(poly(pts), [...sc.map(([x, y]) => [x, y, 0.135]), ...jw.map(([x, y, c]) => [x, y, c ? 0.185 : 0.115]), ...xh]), CB, 0.017), 0, 0, 'stripe'), 0, BRT - CB, 0)
    );
    jw.forEach((j) => jewelTop(o, ...j));
    sc.forEach(([x, y]) => {
      screwPos.push([x, y, BRY + BRT - CB]);
      o.add(post(x, y, 0.23, BRY));
    });
    return o;
  };
  const trainPts = [
    [-1.96, 2.19],
    [-1.819, 1.884],
    [-0.839, 0.871],
    [-0.555, 0.49],
    [-0.555, -0.054],
    [-1.056, -0.621],
    [-1.47, -1.089],
    [-1.742, -1.688],
    ...arcP(222.9 * d2r, 131.8 * d2r, RM, 24),
  ];
  const scr = (k0, ch) => {
    while (scr.i < screwPos.length) {
      const [x, y, h] = screwPos[scr.i],
        o = at(new THREE.Group(), x, h, -y),
        s = new THREE.Group();
      o.add(s);
      s.add(
        draw(head(0.12, 0.035), LW, false, 'blue')
      );
      part(
        'Bridge screw',
        'blued, turned home',
        o,
        ch,
        k0 + (scr.i - scr.b) * 0.8,
        0.022,
        0.08
      ).spin = s;
      scr.i++;
    }
    scr.b = scr.i;
  };
  scr.i = scr.b = 0;
  part(
    'Train wheel bridge',
    'three jewels, Geneva stripes',
    bridgeOf(
      trainPts,
      [
        [T3.x, T3.y],
        [T4.x, T4.y],
        [ES.x, ES.y],
      ],
      [
        [-2.124, 1.437],
        [-2.363, -1.143],
      ],
      0.5
    ),
    4,
    4,
    0.05
  );
  scr(15, 4);

  // IV · barrel complete (pos. 17) and its bridge (pos. 18)
  const pBarrel = part(
    'Barrel',
    '48 teeth, drum for the mainspring',
    (() => {
      const h = mk(0);
      arb[0].w.add(
        at(
          draw(disc(1.2, 0.11, 1.13), LD, true, 'brass'),
          0,
          0.06,
          0
        )
      );
      return h;
    })(),
    3
  );
  const springG = at(new THREE.Group(), B.x, 0.212, -B.y),
    SPN = 420;
  const ribGeo = new THREE.BufferGeometry();
  ribGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SPN + 1) * 6), 3));
  {
    const ix = [];
    for (let j = 0; j < SPN; j++) ix.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2);
    ribGeo.setIndex(ix);
  }
  { const m = MAT.blue.clone(); m.side = THREE.DoubleSide; m.roughness = 0.24; const rib = new THREE.Mesh(ribGeo, m); rib.frustumCulled = false; rib.castShadow = rib.receiveShadow = true; const rp = ribGeo.attributes.position; for (let j = 0; j <= SPN; j++) { const s = j / SPN, a = s * TAU * 10, r = 0.16 + s * 0.95; rp.setXYZ(2 * j, Math.cos(a) * r, 0, Math.sin(a) * r); rp.setXYZ(2 * j + 1, Math.cos(a) * r, -0.095, Math.sin(a) * r); } springG.add(rib); }
  const pSpring = part('Mainspring', 'the reserve of power', springG, 3, 1.5);
  part(
    'Barrel arbor',
    'the spring hooks onto it',
    at(
      new THREE.Group().add(
        at(draw(disc(0.135, 0.173), LW, true, 'steel'), 0, 0.087, 0),
        at(draw(disc(0.07, 0.64), LW, true, 'steel'), 0, 0, 0)
      ),
      B.x,
      0.03,
      -B.y
    ),
    3,
    3.2
  );
  part(
    'Barrel cover',
    'closes the drum',
    at(new THREE.Group().add(draw(disc(1.2, 0.03, 0.14), LD, false, 'brass')), B.x, 0.22, -B.y),
    3,
    5.4
  );
  const barrelPts = [
    [-1.519, 2.517],
    [-1.579, 1.775],
    [-0.686, 0.947],
    [-0.381, 0.577],
    [-0.381, -0.076],
    [-0.142, -0.621],
    [0.926, -1.655],
    ...arcP(-32.9 * d2r, 121.1 * d2r, RM, 44),
  ];
  part(
    'Barrel bridge',
    'carries the winding wheels and the centre jewel',
    bridgeOf(
      barrelPts,
      [[0, 0, 1]],
      [
        [-1.285, 2.015],
        [2.374, 1.143],
        [1.928, -1.274],
      ],
      0.5,
      [[B.x, B.y, 0.1]]
    ),
    4,
    8
  );
  {const tx=label([['AUREVAL  ·  SEVENTEEN JEWELS','500 46px "Inter Tight",sans-serif',.5]],1.5,.15,0x7a6a45);tx.rotation.x=-PI/2;const bp=parts[parts.length-1];bp.o.add(at(tx,1.45,BRT+.004,.98));}
  scr(19, 4);

  // V · winding wheels on top of the barrel bridge (pos. 19 to 23)
  const TOP = BRY + BRT + 0.005;
  part(
    'Crown wheel ring',
    'the crown wheel turns on it',
    at(new THREE.Group().add(draw(disc(0.3, 0.03, 0.16), LW, true, 'steel')), CW.x, TOP, -CW.y),
    5,
    0
  );
  const cwG = at(new THREE.Group(), CW.x, TOP + 0.03, -CW.y),
    cwheel = new THREE.Group();
  cwG.add(cwheel);
  cwheel.add(
    draw(gear(28, 0.05, { th: 0.05, bore: 0.16 }), LW, true, 'steel'),
    at(draw(disc(0.42, 0.012, 0.2, 0.004), 0, 0, 'steelS'), 0, 0.05, 0)
  );
  const pCw = part('Crown wheel', '28 teeth', cwG, 5, 1);
  const csw = (x, y, h, r, k, note) => {
    const o = at(new THREE.Group(), x, h, -y),
      s = new THREE.Group();
    o.add(s);
    s.add(
      draw(head(r, 0.05), LW, true, 'steel')
    );
    part('Screw', note, o, 5, k, 0.035, 0.08).spin = s;
  };
  csw(CW.x, CW.y, TOP + 0.08, 0.2, 2, 'for the crown wheel, left-handed thread');
  {
    const o = at(new THREE.Group(), 0, TOP, 0),
      p = [];
    for (let i = 0; i < 18; i++) {
      const a0 = 1.2 + i * 0.11,
        a1 = a0 + 0.11;
      p.push(
        V(CK.x - 0.05 + Math.cos(a0) * 0.5, 0.012, -(CK.y - 0.35 + Math.sin(a0) * 0.5)),
        V(CK.x - 0.05 + Math.cos(a1) * 0.5, 0.012, -(CK.y - 0.35 + Math.sin(a1) * 0.5))
      );
    }
    o.add(wire(p));
    part('Click spring', 'presses the click into the teeth', o, 5, 3);
  }
  const clickG = at(new THREE.Group(), CK.x, TOP, -CK.y),
    click = new THREE.Group();
  clickG.add(click);
  clickG.rotation.y = Math.atan2(B.y - CK.y, B.x - CK.x);
  click.add(
    flat(
      [
        [-0.2, -0.2],
        [0.06, -0.22],
        [0.13, 0.02],
        [0.155, 0.2],
        [0.2125, 0.3405],
        [0.315, 0.331],
        [0.328, 0.369],
        [0.242, 0.425],
        [0, 0.36],
        [-0.2, 0.2],
        [-0.3, 0],
      ],
      0.05,
      LO,
      true,
      'steel',
      [[0, 0, 0.045]]
    )
  );
  const pClick = part('Click', 'holds every turn you give it', clickG, 5, 4);
  csw(CK.x, CK.y, TOP + 0.05, 0.1, 5, 'for the click');
  const ratG = at(new THREE.Group(), B.x, TOP, -B.y),
    ratchet = new THREE.Group();
  ratG.add(ratchet);
  ratchet.add(
    draw(gear(44, 0.05, { th: 0.05, bore: 0.16 }), LW, true, 'steel'),
    at(draw(disc(0.72, 0.012, 0.3, 0.004), 0, 0, 'steelS'), 0, 0.05, 0)
  );
  const pRat = part('Ratchet wheel', '44 teeth, on the barrel arbor', ratG, 5, 6);
  csw(B.x, B.y, TOP + 0.05, 0.21, 7, 'for the ratchet wheel');

  // VI · pallet fork (pos. 25) and its bridge (pos. 26)
  const forkG = at(new THREE.Group(), FK.x, 0.15, -FK.y),
    fork = new THREE.Group();
  forkG.add(fork);
  fork.add(
    flat(
      [
        [-0.34, 0.3],
        [-0.26, 0.34],
        [-0.04, 0.06],
        [0.34, 0.03],
        [0.4, 0.09],
        [0.45, 0.09],
        [0.43, 0],
        [0.45, -0.09],
        [0.4, -0.09],
        [0.34, -0.03],
        [-0.04, -0.06],
        [-0.26, -0.34],
        [-0.34, -0.3],
        [-0.14, 0],
      ],
      0.03,
      LO,
      true,
      'steel'
    )
  );
  for (const y of [-0.3, 0.3])
    fork.add(at(draw(new THREE.BoxGeometry(0.07, 0.05, 0.04), LO, true, 'ruby'), -0.31, 0.015, -y));
  const pF = part('Pallet fork', 'two ruby pallets', forkG, 6, 0);
  {
    const a = [FK.x + Math.cos(EPHI + PI / 2) * 0.42, FK.y + Math.sin(EPHI + PI / 2) * 0.42],
      b = [FK.x - Math.cos(EPHI + PI / 2) * 0.42, FK.y - Math.sin(EPHI + PI / 2) * 0.42],
      o = at(new THREE.Group(), 0, 0.2, 0);
    o.add(
      flat(cap2(a[0], a[1], b[0], b[1], 0.14), 0.06, LD, false, 'stripe', [[a[0], a[1], 0.074], [b[0], b[1], 0.074], [FK.x, FK.y, 0.03]]),
      at(draw(disc(0.07, 0.02, 0.025), LO, false, 'ruby'), FK.x, 0.062, -FK.y),
      post(a[0], a[1], 0.11, 0.2),
      post(b[0], b[1], 0.11, 0.2)
    );
    part('Pallet bridge', 'one jewel', o, 6, 2.5);
    [a, b].forEach((q, i) => {
      const s0 = at(new THREE.Group(), q[0], 0.249, -q[1]),
        s = new THREE.Group();
      s0.add(s);
      s.add(
        draw(head(0.07, 0.03), LW, false, 'blue')
      );
      part('Screw', 'for the pallet bridge', s0, 6, 4.5 + i, 0.035, 0.08).spin = s;
    });
  }

  // VII · balance with hairspring (pos. 27) and the balance bridge, assembled (pos. 28)
  const balG = at(new THREE.Group(), BA.x, 0.285, -BA.y),
    bal = new THREE.Group(),
    hair = new THREE.Group();
  balG.add(bal, hair);
  {
    const s = new THREE.Shape();
    s.absarc(0, 0, 1, 0, TAU, false);
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Path(),
        a0 = i * 2.0944 + 0.1,
        a1 = (i + 1) * 2.0944 - 0.1;
      p.absarc(0, 0, 0.87, a0, a1, false);
      p.absarc(0, 0, 0.13, a1, a0, true);
      p.closePath();
      s.holes.push(p);
    }
    bal.scale.set(0.9, 1, 0.9);
    bal.add(
      draw(ext(s, 0.05), LO, true, 'gold'),
      at(draw(disc(0.2, 0.03), LO, true, 'steel'), 0, -0.09, 0),
      at(draw(disc(0.04, 0.36), LD, true, 'steel'), 0, -0.2, 0),
      at(draw(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), LO, true, 'ruby'), 0.17, -0.07, 0)
    );
    const hm = MAT.blueS.clone(); hm.side = THREE.DoubleSide; const hs = new THREE.Mesh(spiral(0.09, 0.59, 11, 0.045), hm); hs.position.y = 0.05; hs.castShadow = true; hair.add(hs);
  }
  const pBal = part('Balance and hairspring', 'three arms, flat spring, impulse jewel', balG, 7, 0);
  {
    const FT = [0.545, -2.505],
      cp = cap2(BA.x, BA.y, FT[0], FT[1], 0.3),
      o = at(new THREE.Group(), 0, BRY + 0.02, 0),
      an = Math.atan2(FT[1] - BA.y, FT[0] - BA.x);
    o.add(
      draw(ext(bore(poly(cp), [[FT[0], FT[1], 0.05], [BA.x, BA.y, 0.04]]), 0.08), 0, 0, 'plate'),
      at(draw(ext(bore(poly(cp), [[FT[0], FT[1], 0.135], [BA.x, BA.y, 0.04]]), 0.04, 0.017), 0, 0, 'stripe'), 0, 0.08, 0),
      post(FT[0], FT[1], 0.27, BRY + 0.02),
      at(draw(disc(0.2, 0.03, 0.1), LO, false, 'gold'), BA.x, 0.12, -BA.y),
      at(draw(disc(0.1, 0.02), LO, false, 'ruby'), BA.x, 0.14, -BA.y)
    );
    const reg = (a, l, r) => cap2(BA.x, BA.y, BA.x + Math.cos(a) * l, BA.y + Math.sin(a) * l, r);
    o.add(
      at(flat(reg(an + 2.5, 0.62, 0.055), 0.025, LW, true, 'steel'), 0, 0.125, 0),
      at(flat(reg(an - 2.3, 0.56, 0.07), 0.025, LW, true, 'steel'), 0, 0.15, 0)
    );
    screwPos.push([FT[0], FT[1], BRY + 0.1]);
    part('Balance bridge', 'upper Incabloc, stud support, regulator', o, 7, 3);
    scr(6, 7);
  }

  // VIII is the passage from drawing to metal: no new parts
  // IX · motion works (pos. 24 and 29): with the minute wheel, twelve to one
  const [, cannon] = dwheel(
    0,
    0,
    -0.27,
    [
      [gear(12, mM, { th: 0.05, bore: 0.04 }), 0, 'steel'],
      [disc(0.08, 0.32, 0.04, 0.008), -0.32, 'steel'],
    ],
    9,
    0,
    'Cannon pinion',
    '12 teeth, carries the minute hand'
  );
  const [, hourW] = dwheel(
    0,
    0,
    -0.36,
    [
      [gear(40, mH, { th: 0.04, bore: 0.12, spokes: 5 }), 0],
      [disc(0.124, 0.2, 0.09, 0.008), -0.2],
      [gear(16, 0.025, { th: 0.03, bore: 0.11 }), -0.05, 'steel'],
    ],
    9,
    3,
    'Hour wheel',
    '40 teeth · one turn in twelve hours'
  );

  // what turns the three small hands: arbors that rise through the small dials
  const arbor = (w, y0, yw, r = 0.03) => w.add(at(draw(disc(r * 0.8, 0.05), LD, false, 'polish'), 0, -0.2 - y0, 0), at(draw(disc(r * 1.9, -0.215 + 0.43, 0, 0.006), LD, false, 'steel'), 0, -0.43 - y0, 0), at(draw(disc(r, 0.08, 0, 0.006), LD, false, 'polish'), 0, -0.503 - y0, 0));
  const min0 = mesh2([0, 0], 12, 0, [MW.x, MW.y], 36), hour0 = mesh2([MW.x, MW.y], 10, min0, [0, 0], 40), sw20 = mesh2([MW.x, MW.y], 36, min0, [SW2.x, SW2.y], 11), sw10 = mesh2([SW2.x, SW2.y], 11, sw20, [SW1.x, SW1.y], 11);
  const YS = -0.29, YR = -0.306, YD = -0.41, r4 = 0, ri = mesh2(SEC.f, 16, r4, SEC.i, 24), rs = mesh2(SEC.i, 24, ri, SUBS[0], 16);
  const [, sFw] = dwheel(T4.x, T4.y, YS, [[gear(16, MS, { th: 0.03, bore: 0.02 }), 0], [disc(0.07, 0.05, 0.02), 0.02, 'steel'], [disc(0.036, 0.1), -0.01, 'polish']], 9, 6, 'Seconds driver', 'pressed on the fourth wheel');
  const [, sIw] = dwheel(...SEC.i, YS, [[gear(24, MS, { th: 0.03, bore: 0.02, spokes: 4 }), 0], [disc(0.06, 0.07, 0.02), 0, 'steel'], [disc(0.034, 0.1), -0.01, 'polish']], 9, 8, 'Seconds idler', 'keeps the hand turning the right way');
  const [, sSw] = dwheel(...SUBS[0], YS, [[gear(16, MS, { th: 0.03, bore: 0.02 }), 0]], 9, 10, 'Seconds arbor', 'carries the small seconds hand'); arbor(sSw, YS);
  const [, rPw] = dwheel(...RP, YR - 0.01, [[gear(8, 0.03, { th: 0.05, bore: 0.02 }), 0, 'steel'], [disc(0.07, 0.07, 0.02), 0.045, 'steel'], [disc(0.036, 0.13), -0.012, 'polish']], 9, 12, 'Reserve pinion', 'comes up from the barrel');
  const [, rRw] = dwheel(...SUBS[1], YR, [[gear(28, 0.03, { th: 0.03, bore: 0.02, spokes: 5 }), 0]], 9, 14, 'Reserve arbor', 'follows the mainspring'); arbor(rRw, YR);
  const rPi = mesh2(SUBS[1], 28, 0, RP, 8);
  const dRot = mesh2([0, 0], 16, hour0, DAY.i, 22), dDot = mesh2(DAY.i, 22, dRot, SUBS[2], 32);
  const [, dDw] = dwheel(...SUBS[2], YD, [[gear(32, MS, { th: 0.03, bore: 0.02, spokes: 5 }), 0]], 9, 16, 'Day arbor', 'one turn while the hour wheel makes two'); arbor(dDw, YD);
  const dIw = new THREE.Group();
  {
    const o = at(new THREE.Group(), 0, -0.432, 0), [hx, hy] = DAY.i, P1 = [-0.54, 0.72], P2 = [0.54, 0.72], r = 0.1, pts = [];
    const arm = (P, sg) => { const an = Math.atan2(hy - P[1], hx - P[0]); return { an, lo: an - sg * PI / 2, up: an + sg * PI / 2 }; }, A = arm(P1, 1), C = arm(P2, -1);
    const arc = (c, a0, a1, n = 12) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } };
    arc(P1, A.up, A.up + PI); arc([hx, hy], A.lo, C.lo, 8); arc(P2, C.lo, C.lo + PI);
    pts.push([hx, hy + r / Math.cos(A.an)]);
    o.add(flat(pts, 0.018, LW, true, 'lever', [[P1[0], P1[1], 0.064], [P2[0], P2[1], 0.064], [hx, hy, 0.034]]));
    for (const P of [P1, P2]) { o.add(at(draw(disc(0.09, 0.214, 0.03, 0.006), LW, false, 'steel'), P[0], 0.018, -P[1])); const h = at(draw(head(0.06, 0.018), LO, false, 'blue'), P[0], 0.0005, -P[1]); h.rotation.y = P[0] * 1.3; o.add(h); }
    o.add(at(draw(disc(0.033, 0.01, 0.014, 0.002), LO, false, 'ruby'), hx, 0.004, -hy));
    dIw.position.set(hx, YD + 0.432, -hy); dIw.add(draw(gear(22, MS, { th: 0.03, bore: 0.02, spokes: 4 }), LW, true, 'brass'), at(draw(disc(0.05, 0.012, 0.02), LW, false, 'steel'), 0, 0.028, 0), at(draw(disc(0.02, 0.05), LW, false, 'polish'), 0, -0.012, 0)); o.add(dIw);
    part('Day bridge', 'holds the wheel between hours and days', o, 9, 19, 0.014, 0.12);
  }

  // X · dial: silvered, printed, three sunk registers
  const dialG = new THREE.Group(), DY = -0.5, SR = 0.705;
  const INKC = '#16191f'; let catcher; const day0 = () => (window.__day || new Date().getDate());
  const print = (x, z, y, size, px, fn, parent = dialG) => {
    const c = canvasOf(px, px), q = c.getContext('2d'), k = px / size;
    q.translate(px / 2, px / 2); q.scale(k, k); q.fillStyle = q.strokeStyle = INKC; q.textAlign = 'center'; q.textBaseline = 'middle';
    fn(q);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.redraw = (f) => { f(q); t.needsUpdate = true; };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.5, metalness: 0.2, envMapIntensity: 0.4 }));
    m.rotation.x = PI / 2; m.position.set(x, y, z); m.renderOrder = 1; m.receiveShadow = true; parent.add(m); return t;
  };
  const text = (q, s, x, y, px, font, sp = 0) => { q.save(); q.translate(x, y); q.scale(0.01, 0.01); q.font = font.replace('$', px * 100); q.letterSpacing = sp * 100 + 'px'; q.fillText(s, sp * 50, 0); q.restore(); };
  const tick = (q, a, r0, r1, w) => { q.save(); q.rotate(a); q.fillRect(-w / 2, -r1, w, r1 - r0); q.restore(); };
  // the date disc: thirty-one numbers that pass under the window
  const da = (136.7 * PI) / 180, WX = Math.sin(da) * 1.93, WZ = Math.cos(da) * 1.93, dateG = at(new THREE.Group(), 0, DY + 0.062, 0), dateR = new THREE.Group(); dateG.add(dateR);
  {
    const q = new THREE.Shape(), H = new THREE.Path(), N = 31; q.absarc(0, 0, 2.27, 0, TAU, false);
    for (let i = 0; i < N * 4; i++) { const a = -(i + 0.5) / (N * 4) * TAU, r = i % 4 < 2 ? 1.63 : 1.56; i ? H.lineTo(Math.cos(a) * r, Math.sin(a) * r) : H.moveTo(Math.cos(a) * r, Math.sin(a) * r); } H.closePath(); q.holes.push(H);
    dateR.add(draw(ext(q, 0.008, 0.002), 0, 0, 'ring'));
    print(0, 0, -0.0035, 4.6, small ? 1024 : 2048, (c) => { for (let n = 1; n <= N; n++) { const a = da - (n - 1) / N * TAU; c.save(); c.translate(Math.sin(a) * 1.93, -Math.cos(a) * 1.93); c.rotate(a - da); text(c, String(n), 0, 0.01, 0.245, '600 $px "Inter Tight",sans-serif'); c.restore(); } }, dateR);
  }
  const dateNum = dateR.children[dateR.children.length - 1], dateN = new THREE.Group(); dateNum.receiveShadow = false; dateG.add(dateN); dateN.add(dateNum); // only the numbers pass under the window: the plain disc keeps the light of its photograph
  part('Date disc', 'thirty-one days, one jump at midnight', dateG, 10, 0, 0.1).len = 0.36;
  {
    const ds = new THREE.Shape(); ds.absarc(0, 0, R, 0, TAU, false);
    // plan y of the shape is local -z, so the window is cut at -WZ
    const cut = new THREE.Path(); { const w = 0.23, h = 0.185; cut.moveTo(WX - w, -WZ - h); cut.lineTo(WX - w, -WZ + h); cut.lineTo(WX + w, -WZ + h); cut.lineTo(WX + w, -WZ - h); cut.closePath(); }
    bore(ds, SUBS.map(([x, y]) => [x, y, SR])); bore(ds, [[0, 0, 0.13]]); ds.holes.push(cut);
    dialG.add(at(draw(ext(ds, 0.05, 0.007), 0, 0, 'dial'), 0, DY, 0));
  }
  dialG.add(at(draw(disc(R, 0.25, R - 0.09), 0, 0, 'plate'), 0, DY + 0.05, 0));
  const PXD = small ? 1024 : 2048;
  print(0, 0, DY - 0.004, 4.2, PXD, (q) => { text(q, 'CALIBRE 01', 0, -1.17, 0.078, '500 $px "Inter Tight",sans-serif', 0.024); });
  { // under the living hands: catches their shadows, nothing else
    const sh = (g, y, x = 0, z = 0) => { const c = new THREE.Mesh(g.rotateX(PI / 2), new THREE.ShadowMaterial({ opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })); c.receiveShadow = true; c.position.set(x, y, z); c.renderOrder = -1; dialG.add(c); return c; };
    const q = new THREE.Shape(); q.absarc(0, 0, 3.03, 0, TAU, false); for (const [x, y] of SUBS) { const p = new THREE.Path(); p.absarc(x, y, SR - 0.01, 0, TAU, true); q.holes.push(p); sh(new THREE.CircleGeometry(SR - 0.012, 48), DY + 0.0325, x, -y); }
    const c = sh(new THREE.ShapeGeometry(q, 48), DY - 0.017); catcher = c; }
  const pDial = part('Dial', 'silvered, brushed from the centre', dialG, 10, 2.2, 0.1); pDial.len = 0.44;

  // XI · three registers and the scale
  const fI = '500 $px "Inter Tight",sans-serif', regs = [
    ['Seconds register', 'sixty small steps', (q) => {
      for (let i = 0; i < 60; i++) tick(q, i / 60 * TAU, i % 5 ? 0.61 : 0.57, 0.655, i % 5 ? 0.006 : 0.012);
      [['60', 0], ['15', 1], ['30', 2], ['45', 3]].forEach(([s, i]) => text(q, s, Math.sin(i * PI / 2) * 0.46, -Math.cos(i * PI / 2) * 0.46, 0.13, fI)); }],
    ['Reserve register', '46 hours', (q) => {
      for (let i = 0; i <= 12; i++) tick(q, (-120 + i * 20) * PI / 180, i % 3 ? 0.61 : 0.56, 0.655, i % 3 ? 0.007 : 0.013);
      q.lineWidth = 0.03; q.strokeStyle = '#a02c1a'; q.beginPath(); q.arc(0, 0, 0.635, (-120 - 90) * PI / 180, (-84 - 90) * PI / 180); q.stroke();
      text(q, '46', 0.33, 0.24, 0.13, fI); text(q, '0', -0.36, 0.24, 0.13, fI); text(q, 'RESERVE', 0, 0.42, 0.066, fI, 0.014); }],
    ['Day register', 'one turn a day', (q) => {
      for (let i = 0; i < 24; i++) tick(q, i / 24 * TAU, i % 6 ? 0.61 : 0.57, 0.655, i % 6 ? 0.007 : 0.013);
      [['24', 0], ['6', 1], ['12', 2], ['18', 3]].forEach(([s, i]) => text(q, s, Math.sin(i * PI / 2) * 0.46, -Math.cos(i * PI / 2) * 0.46, 0.13, fI)); }]];
  const pReg = SUBS.map(([x, y], i) => { const o = at(new THREE.Group(), x, DY + 0.034, -y); o.add(at(draw(disc(SR - 0.007, 0.018, 0.045, 0.003), 0, 0, 'dial2'), 0, 0.0035, 0));
    for (const f of FEET[i]) o.add(at(draw(disc(0.031, 0.205, 0, 0.006), 0, 0, 'gold'), f[0] - x, 0.0215, -(f[1] - y)), at(draw(disc(0.055, 0.012, 0, 0.003), 0, 0, 'gold'), f[0] - x, 0.0213, -(f[1] - y))); print(0, 0, -0.0015, 1.4, 512, regs[i][2], o); const p = part(regs[i][0], regs[i][1], o, 11, i * 1.55, 0.11); p.len = 0.36; return p; });
  const scaleG = at(new THREE.Group(), 0, DY - 0.014, 0);
  scaleG.add(draw(disc(R, 0.014, 2.62, 0.004), 0, 0, 'ring'));
  for (let i = 0; i < 12; i++) for (const r of [-0.08, 0.08]) for (const x of i ? [0] : [-0.075, 0.075]) { const a = i / 12 * TAU, q = R - 0.265 + r; scaleG.add(at(draw(new THREE.CylinderGeometry(0.017, 0.017, 0.002, 12), 0, 0, 'dark'), Math.sin(a) * q + Math.cos(a) * x, -0.0012, Math.cos(a) * q - Math.sin(a) * x)); }
  print(0, 0, -0.0025, 2 * R, PXD, (q) => {
    for (let i = 0; i < 60; i++) if (i % 5) tick(q, i / 60 * TAU, 2.86, 2.96, 0.016);
    for (let i = 0; i < 300; i++) if (i % 5) tick(q, i / 300 * TAU, 2.91, 2.96, 0.006);
    q.lineWidth = 0.008; q.beginPath(); q.arc(0, 0, 2.965, 0, TAU); q.stroke();
  }, scaleG);
  part('Scale ring', 'three hundred fifths of a second', scaleG, 11, 5.0, 0.11).len = 0.4;

  // applied markers: faceted, blued
  const baton = (w, l, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h * 0.55); s.lineTo(0, h); s.lineTo(-w / 2, h * 0.55); s.closePath(); const q = new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }); q.translate(0, 0, -l / 2); q.rotateZ(PI); q.clearGroups(); return q; };
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, o = at(new THREE.Group(), Math.sin(a) * (R - 0.265), DY - 0.013, Math.cos(a) * (R - 0.265)); o.rotation.y = a;
    for (const z of [-0.08, 0.08]) for (const x of i ? [0] : [-0.075, 0.075]) o.add(at(draw(new THREE.CylinderGeometry(0.014, 0.011, 0.07, 10), 0, 0, 'brassS'), x, 0.035, z));
    if (i) o.add(draw(baton(0.105, 0.28, 0.06), 0, 0, 'blue')); else o.add(at(draw(baton(0.095, 0.28, 0.06), 0, 0, 'blue'), -0.075, 0, 0), at(draw(baton(0.095, 0.28, 0.06), 0, 0, 'blue'), 0.075, 0, 0));
    { const p = part('Hour marker', i ? `${i} o’clock, two feet` : 'twelve, a pair', o, 12, i ? 4.4 + i : 0, 0.036); p.len = i ? 0.26 : 0.36; }
  }

  // the emblem: letters cut from one blued sheet
  {
    const L = [["M",[[-0.0988,1.7922]]],["L",[[-0.0916,1.8062]]],["L",[[0.0652,1.8062]]],["L",[[0.0692,1.7922]]],["Z",[]],["M",[[0.1991,1.6617]]],["Q",[[0.2013,1.6617],[0.2013,1.655],[0.1991,1.655]]],["Q",[[0.1823,1.655],[0.147,1.6572],[0.1308,1.6572]]],["Q",[[0.1123,1.6572],[0.0848,1.655],[0.068,1.655]]],["Q",[[0.0658,1.655],[0.0658,1.6617],[0.068,1.6617]]],["Q",[[0.0932,1.6617],[0.1033,1.6796],[0.0899,1.706]]],["L",[[-0.0272,1.944]]],["L",[[-0.0042,1.9815]]],["L",[[-0.1151,1.7317]]],["Q",[[-0.1296,1.6976],[-0.1022,1.6617],[-0.0692,1.6617]]],["Q",[[-0.0664,1.6617],[-0.0664,1.655],[-0.0692,1.655]]],["Q",[[-0.086,1.655],[-0.114,1.6572],[-0.1352,1.6572]]],["Q",[[-0.1565,1.6572],[-0.1817,1.655],[-0.2002,1.655]]],["Q",[[-0.2024,1.655],[-0.2024,1.6617],[-0.2002,1.6617]]],["Q",[[-0.1851,1.6617],[-0.1632,1.674],[-0.142,1.7071],[-0.1291,1.7368]]],["L",[[-0.0087,2.0084]]],["Q",[[-0.0076,2.01],[0.0003,2.01],[0.0008,2.0084]]],["L",[[0.138,1.7317]]],["Q",[[0.1509,1.7048],[0.1711,1.674],[0.189,1.6617],[0.1991,1.6617]]],["Z",[]],["M",[[-0.6169,1.3655]]],["L",[[-0.6141,1.3709]]],["L",[[-0.5539,1.3709]]],["L",[[-0.5524,1.3655]]],["Z",[]],["M",[[-0.5025,1.3154]]],["Q",[[-0.5017,1.3154],[-0.5017,1.3128],[-0.5025,1.3128]]],["Q",[[-0.509,1.3128],[-0.5225,1.3137],[-0.5288,1.3137]]],["Q",[[-0.5359,1.3137],[-0.5464,1.3128],[-0.5529,1.3128]]],["Q",[[-0.5537,1.3128],[-0.5537,1.3154],[-0.5529,1.3154]]],["Q",[[-0.5432,1.3154],[-0.5393,1.3223],[-0.5445,1.3324]]],["L",[[-0.5894,1.4238]]],["L",[[-0.5806,1.4382]]],["L",[[-0.6232,1.3423]]],["Q",[[-0.6288,1.3292],[-0.6182,1.3154],[-0.6055,1.3154]]],["Q",[[-0.6045,1.3154],[-0.6045,1.3128],[-0.6055,1.3128]]],["Q",[[-0.612,1.3128],[-0.6227,1.3137],[-0.6309,1.3137]]],["Q",[[-0.6391,1.3137],[-0.6487,1.3128],[-0.6558,1.3128]]],["Q",[[-0.6567,1.3128],[-0.6567,1.3154],[-0.6558,1.3154]]],["Q",[[-0.65,1.3154],[-0.6417,1.3201],[-0.6335,1.3328],[-0.6285,1.3442]]],["L",[[-0.5823,1.4485]]],["Q",[[-0.5819,1.4491],[-0.5789,1.4491],[-0.5787,1.4485]]],["L",[[-0.526,1.3423]]],["Q",[[-0.521,1.3319],[-0.5133,1.3201],[-0.5064,1.3154],[-0.5025,1.3154]]],["Z",[]],["M",[[-0.3248,1.421]]],["Q",[[-0.3248,1.4321],[-0.3349,1.4446],[-0.3443,1.4446]]],["Q",[[-0.3448,1.4446],[-0.3448,1.4472],[-0.3443,1.4472]]],["Q",[[-0.339,1.4472],[-0.328,1.4465],[-0.3216,1.4465]]],["Q",[[-0.316,1.4465],[-0.305,1.4472],[-0.3005,1.4472]]],["Q",[[-0.3001,1.4472],[-0.3001,1.4446],[-0.3005,1.4446]]],["Q",[[-0.3091,1.4446],[-0.3181,1.4321],[-0.3181,1.421]]],["L",[[-0.3181,1.3608]]],["Q",[[-0.3181,1.3451],[-0.3312,1.3223],[-0.3549,1.3098],[-0.3708,1.3098]]],["Q",[[-0.3865,1.3098],[-0.411,1.3221],[-0.4245,1.3448],[-0.4245,1.3605]]],["L",[[-0.4245,1.4298]]],["Q",[[-0.4245,1.436],[-0.4269,1.4422],[-0.434,1.4446],[-0.4409,1.4446]]],["Q",[[-0.4415,1.4446],[-0.4415,1.4472],[-0.4409,1.4472]]],["Q",[[-0.4355,1.4472],[-0.422,1.4465],[-0.4144,1.4465]]],["Q",[[-0.4065,1.4465],[-0.3932,1.4472],[-0.3878,1.4472]]],["Q",[[-0.3871,1.4472],[-0.3871,1.4446],[-0.3878,1.4446]]],["Q",[[-0.3949,1.4446],[-0.4018,1.442],[-0.4041,1.4356],[-0.4041,1.4293]]],["L",[[-0.4041,1.3681]]],["Q",[[-0.4041,1.3418],[-0.3824,1.3173],[-0.3637,1.3173]]],["Q",[[-0.3454,1.3173],[-0.3248,1.3399],[-0.3248,1.3605]]],["Z",[]],["M",[[-0.1262,1.3128]]],["Q",[[-0.1294,1.3128],[-0.1444,1.3292],[-0.1657,1.3599],[-0.1788,1.3812]]],["L",[[-0.1616,1.3863]]],["Q",[[-0.1442,1.3603],[-0.1195,1.3292],[-0.1004,1.3154],[-0.0916,1.3154]]],["Q",[[-0.0911,1.3154],[-0.0911,1.3128],[-0.0916,1.3128]]],["Q",[[-0.1051,1.3128],[-0.1221,1.3128],[-0.1262,1.3128]]],["Z",[]],["M",[[-0.175,1.4478]]],["Q",[[-0.1563,1.4478],[-0.1358,1.433],[-0.1358,1.4201]]],["Q",[[-0.1358,1.4078],[-0.1498,1.3885],[-0.172,1.3777],[-0.1846,1.3777]]],["Q",[[-0.1872,1.3777],[-0.1932,1.378],[-0.1956,1.3782]]],["L",[[-0.1956,1.3302]]],["Q",[[-0.1956,1.324],[-0.1935,1.3175],[-0.1864,1.3154],[-0.1795,1.3154]]],["Q",[[-0.1788,1.3154],[-0.1788,1.3128],[-0.1795,1.3128]]],["Q",[[-0.1849,1.3128],[-0.1982,1.3132],[-0.2061,1.3132]]],["Q",[[-0.2137,1.3132],[-0.2274,1.3128],[-0.2328,1.3128]]],["Q",[[-0.2335,1.3128],[-0.2335,1.3154],[-0.2328,1.3154]]],["Q",[[-0.2257,1.3154],[-0.2188,1.3175],[-0.2163,1.324],[-0.2163,1.3302]]],["L",[[-0.2163,1.4298]]],["Q",[[-0.2163,1.436],[-0.2186,1.4422],[-0.2255,1.4446],[-0.2326,1.4446]]],["Q",[[-0.233,1.4446],[-0.233,1.4472],[-0.2326,1.4472]]],["Q",[[-0.2272,1.4472],[-0.2137,1.4465],[-0.2061,1.4465]]],["Q",[[-0.1993,1.4465],[-0.1821,1.4478],[-0.175,1.4478]]],["Z",[]],["M",[[-0.1571,1.4126]]],["Q",[[-0.1571,1.425],[-0.1629,1.4386],[-0.1733,1.4437],[-0.1801,1.4437]]],["Q",[[-0.1885,1.4437],[-0.1956,1.4375],[-0.1956,1.4293]]],["L",[[-0.1956,1.384]]],["Q",[[-0.1926,1.3835],[-0.1857,1.3831],[-0.1831,1.3831]]],["Q",[[-0.1687,1.3831],[-0.1571,1.3975],[-0.1571,1.4126]]],["Z",[]],["M",[[0.0636,1.3128]]],["L",[[-0.0297,1.3128]]],["Q",[[-0.0303,1.3128],[-0.0303,1.3154],[-0.0297,1.3154]]],["Q",[[-0.0226,1.3154],[-0.0157,1.3175],[-0.0133,1.324],[-0.0133,1.3302]]],["L",[[-0.0133,1.4298]]],["Q",[[-0.0133,1.436],[-0.0157,1.4422],[-0.0226,1.4446],[-0.0297,1.4446]]],["Q",[[-0.0303,1.4446],[-0.0303,1.4472],[-0.0297,1.4472]]],["L",[[0.0598,1.4472]]],["Q",[[0.0619,1.4472],[0.0619,1.4453]]],["L",[[0.0623,1.4173]]],["Q",[[0.0623,1.4169],[0.0602,1.4167],[0.0598,1.4173]]],["Q",[[0.0574,1.4296],[0.0424,1.4416],[0.0301,1.4416]]],["L",[[0.0213,1.4416]]],["Q",[[0.0159,1.4416],[0.0097,1.4392],[0.0071,1.4339],[0.0071,1.4293]]],["L",[[0.0071,1.3311]]],["Q",[[0.0071,1.3266],[0.0095,1.3208],[0.0146,1.3184],[0.0193,1.3184]]],["L",[[0.0299,1.3184]]],["Q",[[0.0445,1.3184],[0.0626,1.3324],[0.0664,1.3461]]],["Q",[[0.0666,1.3468],[0.069,1.3464],[0.069,1.3459]]],["Q",[[0.0682,1.3399],[0.0669,1.3231],[0.0669,1.316]]],["Q",[[0.0669,1.3128],[0.0636,1.3128]]],["Z",[]],["M",[[0.0516,1.3614]]],["Q",[[0.0516,1.3704],[0.0396,1.3799],[0.0275,1.3799]]],["L",[[-0.0026,1.3799]]],["L",[[-0.0026,1.3855]]],["L",[[0.0277,1.3855]]],["Q",[[0.0398,1.3855],[0.0514,1.3937],[0.0514,1.4014]]],["Q",[[0.0514,1.402],[0.0537,1.402],[0.0537,1.4014]]],["Q",[[0.0537,1.3945],[0.0535,1.3868],[0.0535,1.3827]]],["Q",[[0.0535,1.3775],[0.0542,1.3674],[0.0542,1.3614]]],["Q",[[0.0542,1.361],[0.0516,1.361],[0.0516,1.3614]]],["Z",[]],["M",[[0.2771,1.4472]]],["Q",[[0.2777,1.4472],[0.2777,1.4446],[0.2771,1.4446]]],["Q",[[0.2696,1.4446],[0.2567,1.433],[0.2526,1.422]]],["L",[[0.2107,1.313]]],["Q",[[0.2104,1.3122],[0.2064,1.3122],[0.2059,1.313]]],["L",[[0.1515,1.4293]]],["Q",[[0.1479,1.4371],[0.1401,1.4446],[0.1345,1.4446]]],["Q",[[0.1339,1.4446],[0.1339,1.4472],[0.1345,1.4472]]],["Q",[[0.1373,1.4472],[0.141,1.4468],[0.1464,1.4465],[0.1509,1.4465]]],["Q",[[0.1612,1.4465],[0.1743,1.4468],[0.1831,1.4472],[0.1866,1.4472]]],["Q",[[0.1872,1.4472],[0.1872,1.4446],[0.1866,1.4446]]],["Q",[[0.1775,1.4446],[0.1713,1.4356],[0.1754,1.4272]]],["L",[[0.2169,1.3373]]],["L",[[0.2081,1.3225]]],["L",[[0.2468,1.4229]]],["Q",[[0.2504,1.4326],[0.244,1.4446],[0.233,1.4446]]],["Q",[[0.2324,1.4446],[0.2324,1.4472],[0.233,1.4472]]],["Q",[[0.2388,1.4472],[0.2496,1.4465],[0.2582,1.4465]]],["Q",[[0.2642,1.4465],[0.2717,1.4472],[0.2771,1.4472]]],["Z",[]],["M",[[0.3697,1.3655]]],["L",[[0.3725,1.3709]]],["L",[[0.4327,1.3709]]],["L",[[0.4342,1.3655]]],["Z",[]],["M",[[0.4841,1.3154]]],["Q",[[0.485,1.3154],[0.485,1.3128],[0.4841,1.3128]]],["Q",[[0.4776,1.3128],[0.4641,1.3137],[0.4579,1.3137]]],["Q",[[0.4508,1.3137],[0.4402,1.3128],[0.4338,1.3128]]],["Q",[[0.4329,1.3128],[0.4329,1.3154],[0.4338,1.3154]]],["Q",[[0.4435,1.3154],[0.4473,1.3223],[0.4422,1.3324]]],["L",[[0.3972,1.4238]]],["L",[[0.4061,1.4382]]],["L",[[0.3635,1.3423]]],["Q",[[0.3579,1.3292],[0.3684,1.3154],[0.3811,1.3154]]],["Q",[[0.3822,1.3154],[0.3822,1.3128],[0.3811,1.3128]]],["Q",[[0.3747,1.3128],[0.3639,1.3137],[0.3557,1.3137]]],["Q",[[0.3476,1.3137],[0.3379,1.3128],[0.3308,1.3128]]],["Q",[[0.3299,1.3128],[0.3299,1.3154],[0.3308,1.3154]]],["Q",[[0.3366,1.3154],[0.345,1.3201],[0.3532,1.3328],[0.3581,1.3442]]],["L",[[0.4043,1.4485]]],["Q",[[0.4048,1.4491],[0.4078,1.4491],[0.408,1.4485]]],["L",[[0.4607,1.3423]]],["Q",[[0.4656,1.3319],[0.4733,1.3201],[0.4802,1.3154],[0.4841,1.3154]]],["Z",[]],["M",[[0.5827,1.4296]]],["L",[[0.5827,1.3311]]],["Q",[[0.5827,1.3257],[0.5849,1.3201],[0.5909,1.3184],[0.5967,1.3184]]],["L",[[0.6096,1.3184]]],["Q",[[0.6249,1.3184],[0.646,1.3356],[0.6494,1.3498]]],["Q",[[0.6496,1.3504],[0.6518,1.35],[0.6518,1.3494]]],["Q",[[0.6511,1.3427],[0.6498,1.324],[0.6498,1.316]]],["Q",[[0.6498,1.3128],[0.6466,1.3128]]],["L",[[0.546,1.3128]]],["Q",[[0.5455,1.3128],[0.5455,1.3154],[0.546,1.3154]]],["Q",[[0.5529,1.3154],[0.56,1.3175],[0.5623,1.324],[0.5623,1.3302]]],["L",[[0.5623,1.4298]]],["Q",[[0.5623,1.436],[0.56,1.4422],[0.5529,1.4446],[0.546,1.4446]]],["Q",[[0.5455,1.4446],[0.5455,1.4472],[0.546,1.4472]]],["Q",[[0.5511,1.4472],[0.5649,1.4465],[0.5724,1.4465]]],["Q",[[0.5804,1.4465],[0.5939,1.4472],[0.5991,1.4472]]],["Q",[[0.5997,1.4472],[0.5997,1.4446],[0.5991,1.4446]]],["Q",[[0.5922,1.4446],[0.5851,1.4422],[0.5827,1.4358],[0.5827,1.4296]]],["Z",[]]], o = at(new THREE.Group(), 0, DY - 0.002, 0), cs = []; let sh = null;
    for (const [c, p] of L) { if (c === 'M') { sh = new THREE.Shape(); cs.push(sh); sh.moveTo(...p[0]); } else if (c === 'L') sh.lineTo(...p[0]); else if (c === 'Q') { for (let i = 0; i < p.length - 1; i++) { const e = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; sh.quadraticCurveTo(...p[i], ...e); } } }
    const AR = cs.map((c) => THREE.ShapeUtils.area(c.getPoints(5))), big = AR.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0), solid = cs.filter((_, i) => AR[i] * big > 0), box = (c) => new THREE.Box2().setFromPoints(c.getPoints(5));
    cs.forEach((c, i) => { if (AR[i] * big < 0) { const b = box(c), h = solid.find((x) => box(x).containsBox(b)); if (h) h.holes.push(c); } });
    const q = new THREE.ExtrudeGeometry(solid, { depth: 0.022, bevelEnabled: false, curveSegments: 6 }); q.rotateX(PI / 2); q.clearGroups();
    o.add(draw(q, 0, 0, 'blue')); part('Emblem', 'cut from blued steel', o, 12, 18.3, 0.036).len = 0.32;
  }

  // XII · hands: blued leaves, a ridge down the middle
  const hand = (len, w, tail) => {
    const leaf = w >= 0.05, o = new THREE.Group();
    const half = leaf ? [[-tail, 0.034], [len * 0.13, 0.03], [len * 0.45, w], [len, 0.004]] : [[-tail, w], [len, w * 0.5]], P3 = [], tri = (a, b, c) => P3.push(...a, ...b, ...c), h = leaf ? 0.034 : 0.016;
    // roof: ridge at the centre line, falling to both edges, plus a flat underside
    for (let i = 0; i < half.length - 1; i++) { const [y0, a] = half[i], [y1, b] = half[i + 1], r0 = [0, -h, y0], r1 = [0, -(i === half.length - 2 ? h * 0.4 : h), y1]; for (const s of [-1, 1]) { const e0 = [s * a, 0, y0], e1 = [s * b, 0, y1]; if (s > 0) { tri(r0, e0, e1); tri(r0, e1, r1); } else { tri(r0, e1, e0); tri(r0, r1, e1); } tri(s > 0 ? e1 : e0, s > 0 ? e0 : e1, [0, 0, y0]); tri([0, 0, y0], s > 0 ? [0, 0, y1] : e1, s > 0 ? e1 : [0, 0, y1]); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); q.computeVertexNormals();
    const m = draw(q, 0, 0, 'blue'); m.children[0].material = HAND; o.add(m);
    o.add(at(draw(new THREE.CylinderGeometry(leaf ? 0.09 : 0.055, leaf ? 0.09 : 0.055, 0.035, 32), 0, 0, 'blue'), 0, -0.016, 0), at(draw(new THREE.CylinderGeometry(leaf ? 0.045 : 0.026, leaf ? 0.045 : 0.026, 0.02, 24), 0, 0, 'polish'), 0, -0.036, 0));
    return o;
  };
  const HAND = MAT.blue.clone(); HAND.side = THREE.DoubleSide; HAND.roughness = 0.16;
  const mkHand = (x, z, y, len, w, tail, parent) => { const o = at(new THREE.Group(), x, y, z), h = new THREE.Group(); o.add(h); h.add(hand(len, w, tail)); o.h = h; if (parent) parent.add(o); return o; };
  const hR = mkHand(SUBS[1][0], -SUBS[1][1], DY + 0.012, 0.5, 0.02, 0.12), hD = mkHand(SUBS[2][0], -SUBS[2][1], DY + 0.012, 0.5, 0.02, 0.12);
  const hH = mkHand(0, 0, DY - 0.075, 1.36, 0.125, 0.2), hM = mkHand(0, 0, DY - 0.125, 2.28, 0.115, 0.26), hS = mkHand(SUBS[0][0], -SUBS[0][1], DY + 0.012, 0.52, 0.02, 0.14), hC = mkHand(0, 0, DY - 0.17, 2.6, 0.017, 0.62);
  hC.h.add(at(draw(new THREE.TorusGeometry(0.075, 0.017, 10, 28).rotateX(PI / 2), 0, 0, 'blue'), 0, -0.008, -0.55));
  const pHs = part('Seconds hand', 'running, at nine', hS, 13, 0, 0.1), pHr = part('Reserve hand', 'what the spring still holds', hR, 13, 1.1, 0.1), pHd = part('Day hand', 'one turn a day', hD, 13, 2.1, 0.1);
  const pHh = part('Hour hand', 'pressed on the hour wheel', hH, 13, 3.5, 0.1), pHm = part('Minute hand', 'over the hour hand', hM, 13, 4.7, 0.1);
  const pHc = part('Sweep hand', 'the chronograph, centre', hC, 13, 5.9, 0.1); for (const p of [pHs, pHr, pHd, pHh, pHm, pHc]) p.len = 0.36;

  // XII · case: the lugs grow out of the middle, the strap follows the curve of the case
  const lathe = (pts, sk, seg = 160) => draw(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), 0, 0, sk);
  // a lathe with hard edges: every step of the profile is its own band
  const bands = (g0, pts, sks) => { for (let i = 0; i < pts.length - 1; i++) { const m = lathe([pts[i], pts[i + 1]], sks[i % sks.length]); m.children[0].material = TWO(sks[i % sks.length]); g0.add(m); } };
  const dsc = {}; const TWO = (k) => dsc[k] || (dsc[k] = (() => { const m = MAT[k].clone(); m.side = THREE.DoubleSide; return m; })());
  const caseG = new THREE.Group(), RC = R + 0.27;
  bands(caseG, [[R + 0.05, -0.7], [RC - 0.05, -0.7], [RC, -0.65]], ['brushed', 'polish']); bands(caseG, [[RC, 0.36], [RC - 0.07, 0.48], [R + 0.05, 0.64]], ['polish', 'brushed']);
  { // the two walls with a round hole at three o'clock, a bore between them and the tube the crown turns in
    const HR = 0.175, aw = 0.1;
    const wall = (r, y0, y1) => {
      const l = new THREE.LatheGeometry([new THREE.Vector2(r, y0), new THREE.Vector2(r, y1)], 156, PI / 2 + aw, TAU - 2 * aw); const m = draw(l, 0, 0, 'brushed'); m.children[0].material = TWO('brushed'); caseG.add(m);
      const pos = [], ix = [], uv = [], K = 6, W = aw * r, AN = [...Array(72).keys()].map((i) => i / 72 * TAU).concat([[W, y1 - SY], [-W, y1 - SY], [-W, y0 - SY], [W, y0 - SY]].map(([u, v]) => (Math.atan2(v, u) + TAU) % TAU)).sort((u, v) => u - v), N = AN.length; AN.push(TAU);
      for (let i = 0; i <= N; i++) { const a = AN[i], c = Math.cos(a), s = Math.sin(a), k = Math.min(W / Math.max(1e-6, Math.abs(c)), (s > 0 ? y1 - SY : SY - y0) / Math.max(1e-6, Math.abs(s))); for (let j = 0; j <= K; j++) { const q = lerp(HR, k, Math.pow(j / K, 1.5)), t = c * q / r, y = SY + s * q; pos.push(Math.cos(t) * r, y, Math.sin(t) * r); uv.push(0.25 + t / TAU, (y - y0) / (y1 - y0)); if (i < N && j < K) { const e = i * (K + 1) + j, f = e + K + 1; ix.push(e, f, e + 1, e + 1, f, f + 1); } } }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals();
      { const nm = q.attributes.normal, p = q.attributes.position; for (let i = 0; i < p.count; i++) { const l2 = Math.hypot(p.getX(i), p.getZ(i)); nm.setXYZ(i, p.getX(i) / l2, 0, p.getZ(i) / l2); } }
      const m2 = draw(q, 0, 0, 'brushed'); m2.children[0].material = TWO('brushed'); caseG.add(m2);
    };
    wall(R + 0.05, -0.7, 0.64); wall(RC, -0.65, 0.36);
    const tube = [[0.175, R + 0.03], [0.175, RC + 0.12], [0.19, RC + 0.13], [0.2, RC + 0.13], [0.21, RC + 0.12], [0.24, RC - 0.04]];
    for (let i = 0; i < tube.length - 1; i++) { const m = draw(new THREE.LatheGeometry([tube[i], tube[i + 1]].map(([r, y]) => new THREE.Vector2(r, y)), 48).rotateZ(-PI / 2), 0, 0, 'polish'); m.children[0].material = TWO('polish'); caseG.add(at(m, 0, SY, 0)); }
  }
  const ZB = [RC + 0.4, 0.2]; // the spring bar: how far out, and how deep
  // one lug: six long faces, each with its own hard edge
  const lug = (sx, sz) => {
    const xi = 1.75, xo = 2.36, z1 = R + 0.86, c = 0.07, NS = 26, faces = { b: [], p: [] };
    const sec = (s) => {
      const top = -0.62 + 0.5 * Math.pow(s, 1.5) + 0.34 * Math.pow(s, 7), bot = lerp(0.36, 0.56, sm(0, 1, s)), xoo = xo - 0.15 * s, zz = (x) => lerp(Math.sqrt((RC - 0.1) ** 2 - x * x), z1 - 0.18 * Math.pow(Math.max(0, 0), 2), s);
      const P = [[xi, top + c], [xi + c, top], [xoo - c, top], [xoo, top + c], [xoo, bot - c], [xoo - c, bot], [xi + c, bot], [xi, bot - c]];
      return P.map(([x, y]) => [x * sx, y, zz(x) * sz]);
    };
    const S = []; for (let i = 0; i <= NS; i++) S.push(sec(i / NS));
    const strip = (k, to) => { const base = to.length ? to.pos.length / 3 : 0; };
    const mk = (ks, mat) => {
      const pos = [], ix = [], uv = [];
      for (const k of ks) { const b = pos.length / 3, k2 = (k + 1) % 8; for (let i = 0; i <= NS; i++) { pos.push(...S[i][k], ...S[i][k2]); uv.push(0, i / NS * 0.4, 1, i / NS * 0.4); if (i < NS) { const a = b + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals();
      const m = draw(q, 0, 0, mat); m.children[0].material = TWO(mat); caseG.add(m);
    };
    mk([1, 3, 5, 7], 'brushed'); mk([0, 2, 4, 6], 'polish');
    // the tip
    const E = S[NS], pos = []; for (let i = 1; i < 7; i++) pos.push(...E[0], ...E[i], ...E[i + 1]);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); const t = draw(q, 0, 0, 'polish'); t.children[0].material = TWO('polish'); caseG.add(t);
    // spring bar end
    caseG.add(at(draw(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24).rotateZ(PI / 2), 0, 0, 'polish'), sx * 2.315, ZB[1], sz * ZB[0]), at(draw(new THREE.CylinderGeometry(0.04, 0.04, 0.034, 6).rotateZ(PI / 2), 0, 0, 'dark'), sx * 2.319, ZB[1], sz * ZB[0]));
  };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) lug(sx, sz);
  for (const sz of [-1, 1]) caseG.add(at(draw(new THREE.CylinderGeometry(0.05, 0.05, 3.9, 16).rotateZ(PI / 2), 0, 0, 'steelS'), 0, ZB[1], sz * ZB[0]));
  for (const sg of [-1, 1]) {
    const pu = new THREE.Group(), an = 0.52;
    pu.add(lathePusher());
    pu.position.set(Math.cos(an) * (RC - 0.04), SY, sg * Math.sin(an) * (RC - 0.04)); pu.rotation.y = -sg * an; caseG.add(pu);
  }
  function lathePusher() { const g0 = new THREE.Group(), pr = [[0.17, -0.05], [0.17, 0.08], [0.14, 0.11], [0.095, 0.11], [0.095, 0.27], [0.19, 0.27], [0.21, 0.29], [0.21, 0.4], [0.185, 0.43], [0, 0.44]]; for (let i = 0; i < pr.length - 1; i++) g0.add(draw(new THREE.LatheGeometry([pr[i], pr[i + 1]].map(([r, y]) => new THREE.Vector2(r, y)), 40).rotateZ(-PI / 2), 0, 0, i === 6 ? 'brushed' : 'polish')); return g0; }
  const pCase = part('Case', 'brushed steel, polished edges', caseG, 14);
  const crystalG = new THREE.Group();
  bands(crystalG, [[R - 0.05, -0.53], [R + 0.01, -0.94], [R + 0.05, -0.98], [R + 0.15, -0.98], [RC + 0.02, -0.86], [RC + 0.03, -0.73], [RC - 0.02, -0.7]], ['brushed', 'polish', 'brushed', 'polish', 'polish', 'polish']);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(6.4, 72, 14, 0, TAU, 0, 0.5).scale(1, 0.3, 1), new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 1, roughness: 0.015, metalness: 0, specularIntensity: 0.55, envMapIntensity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  glass.rotation.x = PI; glass.renderOrder = 4; glass.name = 'glass'; crystalG.add(at(glass, 0, 0.725, 0));
  part('Crystal', 'domed sapphire', crystalG, 14, 12);

  const LTH = MAT.leather, strapG = [];
  const strap = (sgn, buckle) => {
    const o = new THREE.Group(), r0 = 0.255, Zc = ZB[0] - r0, len = buckle ? 9.4 : 13.4, NL = 84, NX = 18; // the end is folded round the bar and cut straight
    const wAt = (l) => { const w = 1.71 - 0.24 * (l / 13.4); return !buckle && l > len - 1.05 ? w * Math.sqrt(Math.max(0.02, 1 - Math.pow((l - len + 1.05) / 1.05, 2.4))) : w; };
    const lAt = (i) => (i <= 12 ? r0 * (1 - Math.cos(i / 12 * PI / 2)) : r0 + Math.pow((i - 12) / (NL - 12), 1.3) * (len - r0));
    const yc = (l) => lerp(ZB[1] - 0.01, 0.565, sm(0.2, 2.6, l)), th = (l) => (l < r0 ? 2 * Math.sqrt(Math.max(1e-5, r0 * r0 - (r0 - l) ** 2)) : lerp(2 * r0, 0.17, sm(r0 + 0.25, 3.5, l))), zAt = (x, l) => l + Zc;
    const topY = (f, l) => yc(l) - th(l) / 2 + th(l) * 0.3 * Math.pow(Math.abs(f), 7) + 0.02 * Math.exp(-(((Math.abs(f) * wAt(l) - (wAt(l) - 0.17)) / 0.05) ** 2));
    const grid = (nx, fn) => { const pos = [], uv = [], ix = []; for (let i = 0; i <= NL; i++) { const l = lAt(i); for (let j = 0; j <= nx; j++) { const [x, y, z] = fn(j / nx, l); pos.push(x, y, -z); uv.push(x, z); if (i < NL && j < nx) { const a = i * (nx + 1) + j, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return q; };
    const put = (q, sk) => { const m = draw(q, 0, 0, sk); m.children[0].material = TWO(sk); o.add(m); return m; };
    put(grid(NX, (t, l) => { const f = -Math.cos(t * PI), x = f * wAt(l); return [x, topY(f, l), zAt(x, l)]; }), 'leather');
    for (const s of [-1, 1]) put(grid(3, (t, l) => { const x = s * wAt(l), y0 = topY(1, l), y1 = yc(l) + th(l) / 2; return [x + s * 0.025 * Math.sin(t * PI), lerp(y0, y1, t), zAt(x, l)]; }), 'leatherE');
    put(grid(1, (t, l) => { const x = (t * 2 - 1) * wAt(l); return [x, yc(l) + th(l) / 2, zAt(x, l)]; }), 'leatherE');
    // stitches: real thread, one small capsule each
    const L0 = 0.62, L1 = len - (buckle ? 0.9 : 1.15), n = Math.floor((L1 - L0) / 0.27), st = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.022, 0.13, 3, 8).rotateX(PI / 2), MAT.thread, n * 2), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) for (const s of [0, 1]) { const l = L0 + i * 0.27, f = (s ? 1 : -1) * (1 - 0.17 / wAt(l)), x = f * wAt(l), y = topY(f, l), y2 = topY(f, l + 0.1); d.position.set(x, y - 0.004, -zAt(x, l)); d.rotation.set(Math.atan2(y2 - y, 0.1), (s ? 1 : -1) * 0.14, 0); d.updateMatrix(); st.setMatrixAt(i * 2 + s, d.matrix); }
    st.castShadow = st.receiveShadow = true; o.add(st);
    if (!buckle) for (let i = 0; i < 6; i++) { const l = 5.6 + i * 1.0; o.add(at(draw(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 28), 0, 0, 'dark'), 0, topY(0, l) - 0.002, -(l + Zc)), at(draw(new THREE.TorusGeometry(0.12, 0.018, 8, 28).rotateX(PI / 2), 0, 0, 'leatherE'), 0, topY(0, l) - 0.002, -(l + Zc))); }
    else {
      const keep = (l) => { const w = wAt(l) + 0.09, s = new THREE.Shape(), h = 0.17, r = 0.09, H = new THREE.Path(); const rr = (p, a, b, q) => { p.moveTo(-a + q, -b); p.lineTo(a - q, -b); p.quadraticCurveTo(a, -b, a, -b + q); p.lineTo(a, b - q); p.quadraticCurveTo(a, b, a - q, b); p.lineTo(-a + q, b); p.quadraticCurveTo(-a, b, -a, b - q); p.lineTo(-a, -b + q); p.quadraticCurveTo(-a, -b, -a + q, -b); }; rr(s, w, h, r); rr(H, w - 0.07, h - 0.07, 0.04); s.holes.push(H); const q = new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 3, curveSegments: 6 }); q.translate(0, 0, -0.18); q.clearGroups(); o.add(at(draw(q, 0, 0, 'leather'), 0, yc(l) - 0.02, -(l + Zc))); };
      keep(3.6); keep(5.6);
      // buckle: a rounded steel frame, a tongue, a bar inside the folded end
      const zc = len + Zc + 0.32, w = wAt(len), fr0 = new THREE.CatmullRomCurve3([V(-w + 0.1, 0, -0.62), V(-w - 0.16, 0, -0.5), V(-w - 0.2, 0, 0.1), V(-w - 0.02, 0, 0.5), V(-w + 0.4, 0, 0.62), V(w - 0.4, 0, 0.62), V(w + 0.02, 0, 0.5), V(w + 0.2, 0, 0.1), V(w + 0.16, 0, -0.5), V(w - 0.1, 0, -0.62)], true, 'catmullrom', 0.2);
      const fm = draw(new THREE.TubeGeometry(fr0, 120, 0.115, 14, true).scale(1, 0.85, 1), 0, 0, 'polish'); fm.rotation.y = PI; o.add(at(fm, 0, 0.5, -zc));
      o.add(at(draw(new THREE.CapsuleGeometry(0.07, 1.16, 4, 14).rotateX(PI / 2), 0, 0, 'polish'), 0, 0.4, -(zc - 0.02)));
      o.add(at(draw(new THREE.CylinderGeometry(0.15, 0.15, 2 * w, 24).rotateZ(PI / 2), 0, 0, 'leather'), 0, 0.53, -(zc - 0.52)));
    }
    o.rotation.y = sgn > 0 ? 0 : PI; strapG.push(o); return o;
  };
  part('Strap', 'hand-stitched leather', strap(-1, true), 14, 15);
  part('Strap', 'six positions', strap(1, false), 14, 17);

  pBal.slide = [0.08, 0.2]; pF.slide = [0.14, 0.14];
  const NP = parts.length;
  {
    const AX = { Jewel: 0.9, 'Shock absorber': 0.9, 'Dial fastener': 0.9, Mainspring: 1.1, 'Barrel arbor': 1.3, 'Barrel cover': 1.3, Case: 3.4, Crystal: 2.6 }, FLAT = new Set(['Winding stem', 'Crown', 'Strap']);
    for (const p of parts) {
      if (p.spin) {
        p.axial = 1; p.drop = 1.25; p.len = 0.62; const L = 0.17, pf = [[0, 0]]; for (let i = 0; i <= 9; i++) pf.push([0.036, i * L / 9.5], [0.027, (i + 0.5) * L / 9.5]); pf.push([0, L]);
        const sk = draw(new THREE.LatheGeometry(pf.map(([r, y]) => new THREE.Vector2(r, y)), 20), 0, 0, 'steelS'); sk.position.y = p.under ? 0 : -L; p.spin.add(sk); p.thread = L; if (p.under) p.bb.max.y += L; else p.bb.min.y -= L;
      } else if (AX[p.name]) { p.axial = 1; p.drop = AX[p.name]; } else if (FLAT.has(p.name)) { p.hover = 0; p.gate = p.name === 'Strap' ? 2.4 : 1.7; }
      if (p.name === 'Case' || p.name === 'Crystal' || p.name === 'Strap') p.lane = 0;
      p.quiet = /Screw|screw|Jewel|marker|fastener|Shock/.test(p.name);
    }
  }
  const laneStep = {}; { const by = {}; [...parts].sort((a, b) => a.s0 - b.s0).forEach((p) => (p.ln = (by[p.ch] = (by[p.ch] || 0) + 1) - 1)); for (const c in by) laneStep[c] = clamp(3.4 / by[c], 0.2, 0.6); }
  layBench(parts);

  const bench = buildBench(); scene.add(bench);

  let dateSet = 1, ribDone = 0, power = 0.82, wind = 0, turn = 0, beats = 0, escFree = 0, amp = 0, lag = 0, spinW = 0, curP = 0, ticks = 0, idle = 9;
  for (const o of [hH, hM, hS]) o.set = 1;
  return {
    scene, parts, NP, g, laneStep, key, bench, glass, top: 0, LTH, live: [hH, hM, hS, hC, hR, hD, dateNum], swing: [bal, hair], catcher, movers: [...arb.map((a) => a.w), fork, bal, hair, crown, stem, stemG.wp, stemG.sp, ratchet, cwheel, click, cannon, minW, hourW, sw1, sw2, sFw, sIw, sSw, rPw, rRw, dDw, dIw, dateR, dateN, ...[hH, hM, hS, hC, hR, hD].map((o) => o.h)], alive: [ribGeo],
    onScroll(dy, vh) { if (dy > 0 && pRat.seated && pCw.seated && pClick.seated && pSpring.seated) { power = Math.min(1, power + (dy / vh) * 0.32); if (curP > 4.4 && curP < 5.7) { wind += dy * 0.012; idle = 0; } } },
    get state() { return { power, beats, ticking: ticks, wind }; },
    // the exact pose a photograph was taken in: nothing swings, nothing runs. Put everything back with a normal update.
    still(P) { const keep = [power, wind, beats, escFree, amp, spinW, ticks]; amp = beats = escFree = spinW = wind = 0; this.update(P, 0, 1e6, 1); [power, wind, beats, escFree, amp, spinW, ticks] = keep; },
    update(P, t, dt, still = 0) {
      g.rotation.x = PI * (1 - sm(2.14, 2.42, P)) + PI * sm(8.0, 8.36, P);
      curP = P;
      if (!still && P > 8.4) power = Math.max(0.45, power); if (!still && P > 14.6 && power < 0.86) power += dt * 0.1;
      {
        let lo = 0, hi = 0, any = 0;
        for (const p of parts) if (p.seated) { const b = p.bb; lo = any ? Math.min(lo, b.min.y) : b.min.y; hi = any ? Math.max(hi, b.max.y) : b.max.y; any = 1; }
        const c = Math.cos(g.rotation.x), sn = Math.abs(Math.sin(g.rotation.x)), low = Math.min(c * lo, c * hi) - 3.15 * sn;
        this.top = Math.max(c * lo, c * hi);
        g.position.y += ((any ? TABLE + 0.01 - low : 0) - g.position.y) * (still ? 1 : 1 - Math.exp(-dt * 12));
      }
      // the stem leaves the movement completely, the case comes down past it, and it goes home through the hole in the case wall
      const pull = sm(pCase.s0 - 0.2, pCase.s0 + 0.04, P) * (1 - sm(pCase.s0 + 0.42, pCase.s0 + 0.64, P)) * 2.7;
      if (pCrown.seated) crownG.position.x = pCrown.home.x + pull;
      if (pStem.seated) stemG.position.x = pStem.home.x + pull;
      const train = pBarrel.seated && pSpring.seated && pC.seated && p3.seated && p4.seated, locked = pF.seated && pE.seated, ticking = train && locked && pBal.seated && power > 0, free = train && !locked && power > 0;
      if (!pSpring.seated) power = 0;
      ticks = ticking;
      if (!still) spinW += ((free ? 28 * Math.min(1, power * 3) : 0) - spinW) * 0.08;
      if (!still) escFree += spinW * dt;
      if (still) { beats = 0; amp = 0; } else if (free) power = Math.max(0, power - dt / 6);
      if (ticking && !still) { beats += dt * 5; power = Math.max(0, power - dt / 240); }
      if (!still) amp += ((ticking ? 1.4 + 0.8 * power : 0) - amp) * 0.05;
      const nb = Math.floor(beats), fb = beats - nb, esc = escFree + (nb + sm(0, 0.28, fb)) * (PI / 15);
      arb.forEach((a) => (a.w.rotation.y = a.rot0 + a.ratio * esc));
      fork.rotation.y = EPHI + 0.13 * ((nb % 2 ? 1 : -1) * (sm(0, 0.22, fb) * 2 - 1));
      const ba = amp * Math.sin(PI * beats);
      bal.rotation.y = ba; hair.rotation.y = ba * 0.4; { const s = 1 + 0.03 * amp * Math.sin(PI * beats); hair.scale.set(s, 1, s); }
      if (!still && (idle += dt) > 0.12) { const q = TAU / 44 / 0.38; wind += (Math.floor(wind / q + 0.135) * q - wind) * (1 - Math.exp(-dt * 16)); } // the ratchet falls back until the click holds it
      { // one tooth of the crown looks like the next: it turns within a tooth, so its photographed side stays in view, and at rest it stands as photographed
        turn = still ? 0 : turn + ((idle < 0.3 ? 1 : 0) - turn) * (1 - Math.exp(-dt * 10)); const in1 = (n) => (wind - Math.round(wind * n / TAU) * TAU / n) * turn;
        crown.rotation.x = in1(40); stem.rotation.x = in1(4); stemG.wp.rotation.x = in1(16); stemG.sp.rotation.x = in1(14); }
      ratchet.rotation.y = -wind * 0.38; cwheel.rotation.y = wind * 0.6 + 0.11; { // the beak climbs a tooth, stands on its tip, snaps into the next gap
        const u = fr(wind * 0.38 * 44 / TAU + 1e-6); click.rotation.y = 0.235 * clamp((u - 0.085) / 0.41, 0, 1) * (1 - sm(0.865, 0.9, u)); }
      if (P < 5.3 && !ribDone) { ribDone = 1; // the mainspring breathes only while it can be seen
        const rp = ribGeo.attributes.position, kk = 1.5;
        for (let j = 0; j <= SPN; j++) { const s = j / SPN, a = s * TAU * 10 + wind * 0.2, r = 0.16 + Math.pow(s, kk) * 0.95; rp.setXYZ(2 * j, Math.cos(a) * r, 0, Math.sin(a) * r); rp.setXYZ(2 * j + 1, Math.cos(a) * r, -0.095, Math.sin(a) * r); }
        rp.needsUpdate = true; ribGeo.computeVertexNormals();
      }
      // the hands show the viewer's own time; they stop with the movement and catch up when it runs again
      const now = new Date(), sec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
      const ts = sec, aM = (ts / 3600) * TAU, aH = (ts / 43200) * TAU;
      for (const [p, o, ang] of [[pHh, hH, aH], [pHm, hM, aM], [pHs, hS, (Math.floor(ts * 5) / 5 / 60) * TAU], [pHc, hC, (Math.floor(ts * 5) / 5 / 60) * TAU], [pHd, hD, ts / 86400 * TAU], [pHr, hR, (-120 + 240 * power) * PI / 180]]) { if (!still) o.set = p.seated ? Math.min(1, (o.set || 0) + dt / 1.3) : 0; o.h.rotation.y = still ? 0 : (((ang + PI) % TAU) - PI) * out(o.set || 0); }
      const k = still ? 0 : out(hM.set || 0), am = (aM % TAU) * k;
      cannon.rotation.y = am; const hr = (aH % TAU) * k; minW.rotation.y = min0 - am / 3; hourW.rotation.y = hour0 + hr; sw2.rotation.y = sw20 + (am * 36) / 11 / 3; sw1.rotation.y = sw10 - (am * 36) / 11 / 3;
      { // the small hands' own wheels
        const s4 = arb[3].w.rotation.y - arb[3].rot0, z = still ? 0 : 1, rv = hR.h.rotation.y, hd = hr / 2;
        sFw.rotation.y = r4 + s4 * z; sIw.rotation.y = ri - s4 * z * 16 / 24; sSw.rotation.y = rs + s4 * z;
        rRw.rotation.y = rv; rPw.rotation.y = rPi - rv * 28 / 8; dIw.rotation.y = dRot - hd * 2 * 16 / 22; dDw.rotation.y = dDot + hd;
      }
      { // the date wheel runs from the first to today once the dial is on, and rests there
        if (!still) dateSet = pDial.seated ? Math.min(1, dateSet + dt / 2.4) : 0;
        const n = (day0() - 1) * sm(0.1, 1, dateSet), m = Math.floor(n + 1e-6), z = Math.min(m + sm(0.4, 1, n - m), day0() - 1); dateN.rotation.y = still ? 0 : z / 31 * TAU; }
    },
  };
}
