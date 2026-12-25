// The watchmaker's bench: a stitched leather mat on a walnut top, tools around it, drawers and a lamp at the back.
// Only shapes live here. Their look comes from the photographs of this same scene (photo.js puts it back on the shapes).
import * as THREE from './lib/three.module.min.js';
import { PI, TAU, TABLE, mergeGeometries } from './kit.js?v=ffdc8c81';
export const MATC = [-1.2, 0], MATS = [25.4, 16.4];
export function buildBench() {
  const g = new THREE.Group(), put = {};
  const add = (name, geo, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0) => { const q = geo.index ? geo.toNonIndexed() : geo; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); q.clearGroups(); q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))); (put[name] ||= []).push(q); };
  const rr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, PI * 1.5); return s; };
  const T = TABLE - 0.012, TH = 0.3, W0 = T - TH, [cx, cz] = MATC, [mw, mh] = MATS, cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
  { const q = new THREE.ExtrudeGeometry(rr(mw - 0.06, mh - 0.06, 1.3), { depth: TH - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 14 }); q.rotateX(-PI / 2); add('mat', q, cx, W0 + 0.06, cz); }
  { // saddle stitch along the border
    const pts = rr(mw - 0.62, mh - 0.62, 0.8).getSpacedPoints(Math.round((mw + mh) * 4 / 0.56)), c = new THREE.CapsuleGeometry(0.052, 0.3, 3, 8).rotateX(PI / 2);
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; add('stitch', c.clone(), cx + (a.x + b.x) / 2, T + 0.012, cz + (a.y + b.y) / 2, Math.atan2(b.x - a.x, b.y - a.y) + 0.12); } }
  // walnut top: planks along x, a front edge
  for (let i = 0; i < 12; i++) { const w = 7.4, z = -31 + i * w; add(i % 2 ? 'wood' : 'woodB', new THREE.BoxGeometry(150, 1.6, w - 0.05), 0, W0 - 0.8, z); }
  // drawers and a shelf at the back, far out of focus
  add('drawer', new THREE.BoxGeometry(120, 13, 1), 0, W0 + 6.5, -38);
  for (let i = -6; i <= 6; i++) for (let j = 0; j < 3; j++) { add('drawer', new THREE.BoxGeometry(8.4, 3.7, 0.6), i * 9, W0 + 2.3 + j * 4.2, -37.3); add('tbrass', new THREE.SphereGeometry(0.42, 16, 12), i * 9, W0 + 2.3 + j * 4.2, -36.6); }
  add('drawer', new THREE.BoxGeometry(1, 13, 80), -52, W0 + 6.5, 0);
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 3; j++) { add('drawer', new THREE.BoxGeometry(0.6, 3.7, 8.4), -51.3, W0 + 2.3 + j * 4.2, i * 9); add('tbrass', new THREE.SphereGeometry(0.42, 16, 12), -50.6, W0 + 2.3 + j * 4.2, i * 9); }
  { // tweezers
    const s = new THREE.Shape(); s.moveTo(0, -0.05); s.lineTo(5.2, -0.36); s.lineTo(9.6, -0.05); s.lineTo(9.6, 0.02); s.lineTo(5.2, -0.2); s.lineTo(0, 0.05); for (const k of [-1, 1]) { const q = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); q.translate(0, 0, -0.25); add('tsteel', q, -11, T + 0.3, -14.35, 0.06, 0, k > 0 ? 0 : PI); } }
  // screwdrivers: knurled bodies, a coloured ring, a thin blade
  [['tred', 3.2, 14.25, 0.05], ['tblue', 10.4, 14.5, -0.03], ['tblack', -12.6, 14.4, 0.02]].forEach(([c, x, z, r]) => { const y = T + 0.26, L = (a, b, h, dx, n = 24) => { const q = cyl(a, b, h, n); q.rotateZ(PI / 2); q.translate(dx, 0, 0); return q; }; add('tsteel', L(0.26, 0.26, 3.6, 0, 28), x, y, z, r); add(c, L(0.272, 0.272, 0.7, 1.5, 28), x, y, z, r); add('tsteel', L(0.2, 0.26, 0.3, 2.1), x, y, z, r); add('tblack', L(0.24, 0.24, 0.3, -1.95), x, y, z, r); add('tsteel', L(0.075, 0.075, 1.7, -2.9, 12), x, y, z, r); });
  // a loupe standing on the mat
  { const lp = new THREE.LatheGeometry([[0.95, 0], [1.25, 0], [1.3, 0.12], [1.1, 1.0], [1.02, 1.9], [0.9, 1.94], [0.86, 1.8], [0.98, 0.9], [1.05, 0.1], [0.95, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 64); add('tblack', lp, 21.4, T, -13.4); add('tbrass', new THREE.TorusGeometry(1.03, 0.05, 10, 64).rotateX(PI / 2), 21.4, T + 1.55, -13.4); }
  // oil cups on a brass stand, on the wood
  { add('tbrass', cyl(1.9, 2.1, 0.5, 64), 13, W0 + 0.25, -21.5); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5; add(['tred', 'tblue', 'tgreen', 'tblack'][i], cyl(0.62, 0.62, 0.55, 40), 13 + Math.cos(a) * 1.1, W0 + 0.75, -21.5 + Math.sin(a) * 1.1); } }
  // a tin, a brush, a stack of paper
  add('tsteel', cyl(2.3, 2.3, 1.5, 64), -24, W0 + 0.75, -22); add('tbrass', cyl(2.36, 2.36, 0.4, 64), -24, W0 + 1.5, -22);
  { const q = cyl(0.42, 0.28, 7, 24); q.rotateZ(PI / 2); add('woodB', q, 0, W0 + 0.42, -20.4, 0.3); const b = cyl(0.4, 0.44, 1.5, 24); b.rotateZ(PI / 2); b.translate(-4.2, 0, 0); add('tblack', b, 0, W0 + 0.42, -20.4, 0.3); }
  add('paper', new THREE.BoxGeometry(9, 0.12, 12), 32, W0 + 0.06, 6, 0.12); add('paper', new THREE.BoxGeometry(9, 0.1, 12), 32.3, W0 + 0.17, 6.2, 0.05);
  { const q = cyl(0.2, 0.2, 9, 6); q.rotateX(PI / 2); add('tred', q, 31, W0 + 0.42, 6, 0.5); }
  // the lamp: a brass arm and a shade, its bulb is a warm spot far behind
  add('tbrass', cyl(2.4, 2.6, 0.5, 48), -34, W0 + 0.25, -27); add('tbrass', cyl(0.18, 0.18, 13, 16), -34, W0 + 6.5, -27); { const q = new THREE.ConeGeometry(3.4, 3.6, 48, 1, true); add('tgreen', q, -31.4, W0 + 13.4, -25, 0, 0.35); add('bulb', new THREE.SphereGeometry(1.1, 24, 16), -31.2, W0 + 12.2, -25); }
  for (const n in put) { const m = new THREE.Mesh(mergeGeometries(put[n]), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, side: THREE.DoubleSide })); m.material.name = n; m.name = 'bench-' + n; g.add(m); }
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(50, 32).rotateX(-PI / 2), new THREE.ShadowMaterial({ opacity: 0.6, depthWrite: false })); c.position.set(-1.2, TABLE - 0.006, 0); c.receiveShadow = true; c.renderOrder = -1; c.name = 'catch'; g.add(c); g.catcher = c; }
  return g;
}
