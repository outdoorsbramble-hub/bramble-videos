// ep18 low-poly: Why are cars built to crumple?
// Hook ("what if", made clear by the script: "Imagine one built like a tank"): an indoor crash-test hall. At frame 0 a grey car with NO crumple
// zone is hitting the chevron barrier at 40 mph: BANG, it stops dead and bounces back without a dent, while the crash dummy inside whips forward;
// the test engineer behind the yellow line jumps back (never hurt; nobody is in the car but a dummy).
// Then: slow-mo replay (not a dent / the dummy takes the whole hit) -> the red car BUILT to crumple hits the same wall: the front folds like an
// accordion, the dummy just rocks forward -> LIVE FORCE GRAPH (new device): the tank's tall narrow spike vs the crumple car's low wide hump with
// the same area ("same shove"), 4x longer = 1/4 force -> X-RAY: the crumple zones front and rear glow orange, the rigid cyan safety cell keeps its
// shape -> "it's real": SEPTEMBER 2009 archive card, a 1959-style car and a 2009-style car crash head-on offset; the old car's cabin caves in,
// POOR stamp -> callback: the crumpled red car, dummy upright, engineer thumbs up, logo slam -> end card: "what year is yours? comment the year",
// NEXT plane wings. Generic cars, no makes, badges or logos. Sources: episodes/ep18-crumple-zones/sources.md. No on-screen disclaimer tags.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Dust, Debris } from '/engine/lowpoly/world.js';

// person (a different, unnamed person every episode): middle-aged man, bald, glasses, pale skin, hi-vis jacket over navy, navy trousers, tall
export const PERSON = { seed: 1801, over: { hair: 'bald', hairCol: 0x6b4a2e, beard: false, glasses: true, skin: 0xeac3a0, top: 'jacket', topCol: 0xd4e43a, inner: 0x1f2c44,
  bottom: 'trousers', bottomCol: 0x1c2433, shoeCol: 0x2a2421, scarf: null, height: 1.84, build: 1.08 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25, epno: 18,
  extra: { h: 0.45, s1: 1.0, s2: 1.2, s3: 0.6, s4: 0.6, s5: 1.4, s6: 0.8, s7: 1.2 },
  music: { mood: 'tension' },
  hot: ['crumple?', 'tank.', 'bang:', 'dent!', 'dummy', 'whole', 'hit.', 'crumple.', 'wall,', 'speed.', 'folds', 'rocks', 'forward.', 'why.', '40', 'mph',
        'shove', 'instant.', 'stretches', 'stop', '4', 'longer,', 'force', 'quarter!', 'ends', 'rigid', 'safety', 'cell,', 'shape.', 'real.', '2009,', '1959',
        '2009', 'head-on,', 'cabin', 'caved', 'poor,', 'every', "isn't", 'broken.', 'job.', 'reason.', 'year', 'yours?', 'comment', 'next:', 'bend.'],
  sfx: (L) => [
    ['h', 0.0, 'crunch', 0.9], ['h', 0.02, 'thud', 0.8], ['h', 0.05, 'clank', 0.5], ['h', 0.3, 'creak', 0.3], ['h', 0.0, 'hum', 0.12],
    ['s1', 0.0, 'whoosh', 0.3], ['s1', S1_IMP, 'thud', 0.9], ['s1', S1_IMP + 0.02, 'clank', 0.6], ['s1', L.P('s1', 2, 0), 'clank', 0.25],
    ['s1', S1_IMP2, 'thud', 0.6], ['s1', S1_IMP2 + 0.05, 'creak', 0.35],
    ['s2', 0.0, 'beep', 0.35], ['s2', L.P('s2', 1, 0), 'road', 0.35], ['s2', S2_IMP, 'crunch', 1.0], ['s2', S2_IMP + 0.4, 'creak', 0.5], ['s2', S2_IMP + 0.9, 'glass', 0.18],
    ['s3', 0.0, 'whoosh', 0.3], ['s3', L.P('s3', 2, 0.3), 'thud', 0.6], ['s3', L.P('s3', 3, 0.2), 'crunch', 0.5],
    ['s4', 0.0, 'hum', 0.2], ['s4', L.P('s4', 0, 0.4), 'crunch', 0.45], ['s4', L.P('s4', 1, 0.3), 'clank', 0.4],
    ['s5', 0.0, 'whoosh', 0.35], ['s5', L.P('s5', 2, 0.2), 'road', 0.3], ['s5', S5_IMP, 'crunch', 1.0], ['s5', S5_IMP + 0.05, 'crash', 0.6], ['s5', S5_IMP + 0.3, 'glass', 0.35],
    ['s5', L.P('s5', 4, 0.1), 'creak', 0.5], ['s5', L.P('s5', 5, 0.1), 'slam', 0.6],
    ['s6', 0.0, 'hum', 0.15], ['s6', L.P('s6', 2, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'whoosh', 0.35], ['s7', L.P('s7', 3, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s3', 1, 'SOURCES: HowStuffWorks · Wikipedia'],
  ['s4', 0, 'SOURCES: HowStuffWorks · Wikipedia'],
  ['s5', 1, 'SOURCES: IIHS · Open Culture · Wikipedia'],
];

// ---------- helpers ----------
let K = null, S1_IMP = 2.2, S1_IMP2 = 4.3, S2_IMP = 3.9, S5_IMP = 6.2;
const V = 17.9, X5 = -24;   // 40 mph in m/s
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.04, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const h3 = (x, y, z) => (((Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453) % 1) + 1) % 1;
const alpha = (s) => (s <= 0 ? 0 : s * Math.exp(1 - s));   // fast rise, slow fall, peak 1 at s = 1
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };   // ease-out (decelerating)
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rodIn(parent, a, b, r, m) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), m); const d = b.clone().sub(a); const Ln = d.length() || 0.001;
  o.position.copy(a).addScaledVector(d, 0.5); o.scale.set(1, Ln, 1); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(Ln)); parent.add(o); return o; }

// ---------- cars (generic, no makes, badges or liveries) ----------
// One deformable body per car: a subdivided box mapped onto a side profile, coloured per face (paint / roof / glass / lights / grille), with
// crush(c, cc): c = metres the front crumple zone has folded (accordion folds + bonnet buckling up), cc = 0..1 cabin collapse (old car only:
// firewall + A-pillars pushed back, roof dipping). Faces the +x direction, ground at y = 0.
const PROF = {
  modern: { L: 4.6, W: 1.82, y0: 0.24, belt: 1.0, wx: 1.45, R: 0.33, zone: 1.15, bp: -0.38,
    h: [[2.3, 0.7], [2.2, 0.86], [1.05, 0.99], [0.3, 1.42], [-1.1, 1.46], [-1.85, 1.12], [-2.22, 1.02], [-2.3, 0.8]] },
  old: { L: 5.3, W: 2.0, y0: 0.26, belt: 0.95, wx: 1.62, R: 0.36, zone: 1.3, bp: -0.3, fin: 0.3,
    h: [[2.65, 0.62], [2.55, 0.86], [0.95, 0.93], [0.42, 1.38], [-1.0, 1.4], [-1.5, 0.98], [-2.55, 0.95], [-2.65, 0.74]] },
};
function profH(P, x) { const a = P.h; if (x >= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (x >= a[i][0]) return lerp(a[i][1], a[i - 1][1], (x - a[i][0]) / (a[i - 1][0] - a[i][0])); return a[a.length - 1][1]; }
class Car {
  constructor(scene, { style = 'modern', color = 0xc8352b, roof = null, hole = false } = {}) {
    const P = PROF[style]; this.P = P; this.style = style;
    this.g = new THREE.Group(); scene.add(this.g); this.body = new THREE.Group(); this.g.add(this.body);
    const nx = 46, ny = 4, nz = 8;
    const box = new THREE.BoxGeometry(1, 1, 1, nx, ny, nz).toNonIndexed(); const p = box.attributes.position.array;
    const hb = (x) => Math.min(P.belt, profH(P, x));
    const H = (x, zn) => profH(P, x) + (P.fin ? P.fin * Math.pow(Math.abs(zn), 6) * seg(-x, 1.45, 2.5) * (x > -2.62 ? 1 : 0.6) : 0);
    for (let i = 0; i < p.length; i += 3) {
      const bx = p[i], by = p[i + 1], bz = p[i + 2]; const x = bx * P.L, zn = bz * 2, hh = H(x, zn), b0 = hb(x); const f = Math.round((by + 0.5) * ny);
      const y = f <= 2 ? lerp(P.y0, b0, f / 2) : lerp(b0, hh, (f - 2) / 2);
      const gfrac = hh > b0 + 0.05 ? clamp((y - b0) / (hh - b0)) : 0;
      let z = zn * P.W / 2 * (1 - 0.17 * gfrac) * (1 - 0.1 * Math.pow(Math.abs(x) / (P.L / 2), 8)) * (f === 0 ? 0.96 : 1);
      p[i] = x; p[i + 1] = y; p[i + 2] = z;
    }
    // classify faces by centroid + normal: paint / roof / glass / lights / grille / underside; cut the near-side (z < 0) side windows open if `hole`
    const keep = [], cols = []; const cPaint = new THREE.Color(color), cRoof = new THREE.Color(roof ?? color), cGlass = new THREE.Color(0x1a2632), cDark = new THREE.Color(0x15181b),
      cHead = new THREE.Color(0xfff4d8), cTail = new THREE.Color(0xd8261a), cChrome = new THREE.Color(0xc9ced3);
    const A = v3(0, 0, 0), B = v3(0, 0, 0), C = v3(0, 0, 0), N = v3(0, 0, 0);
    const cabF = style === 'modern' ? 0.72 : 0.5, cabR = style === 'modern' ? -1.25 : -1.0;
    for (let i = 0; i < p.length; i += 9) {
      A.set(p[i], p[i + 1], p[i + 2]); B.set(p[i + 3], p[i + 4], p[i + 5]); C.set(p[i + 6], p[i + 7], p[i + 8]);
      const e1 = B.clone().sub(A), e2 = C.clone().sub(A); N.copy(e1).cross(e2); const area = N.length(); if (area < 1e-7) continue; N.divideScalar(area);
      const cx = (A.x + B.x + C.x) / 3, cy = (A.y + B.y + C.y) / 3, cz = (A.z + B.z + C.z) / 3;
      const green = profH(P, cx) > P.belt + 0.12 && cy > hb(cx) + 0.015;
      let col = cPaint;
      if (N.y < -0.7) col = cDark;
      else if (green && N.y > 0.72) col = cRoof;
      else if (green) {
        col = cGlass; if (Math.abs(cx - P.bp) < 0.09 && Math.abs(N.z) > 0.5) col = cRoof;
        if (hole && N.z < -0.5 && cx > cabR + 0.06 && cx < cabF - 0.06) continue;
      } else if (N.x > 0.75 && cy > 0.5 && cy < 0.82 && Math.abs(cz) > 0.45 * P.W / 1.82) col = cHead;
      else if (N.x > 0.75 && cy > 0.3 && cy < 0.62 && Math.abs(cz) < 0.42) col = cDark;
      else if (N.x < -0.75 && cy > 0.7 && Math.abs(cz) > 0.5) col = cTail;
      else if (style === 'old' && Math.abs(N.z) > 0.6 && cy > 0.6 && cy < 0.68) col = cChrome;
      if (style === 'old' && green && N.y <= 0.72 && col === cGlass && Math.abs(N.z) > 0.5 && cy > profH(P, cx) - 0.06) col = cRoof;
      for (let k = 0; k < 9; k++) keep.push(p[i + k]);
      for (let k = 0; k < 3; k++) cols.push(col.r, col.g, col.b);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    this.geo = geo; this.base = Float32Array.from(keep);
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: style === 'old' ? 0.45 : 0.38, metalness: 0.28 });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.body.add(this.mesh);
    // wheels
    const tg = new THREE.CylinderGeometry(P.R, P.R, 0.24, 14); tg.rotateX(Math.PI / 2); const rg = new THREE.CylinderGeometry(P.R * 0.6, P.R * 0.6, 0.26, 10); rg.rotateX(Math.PI / 2);
    const tm = mat(0x17191c, { roughness: 0.9 }), rm = mat(style === 'old' ? 0xe6e9ec : 0x9aa2aa, { metalness: 0.6, roughness: 0.3 });
    this.wheels = [];
    for (const [x, z] of [[P.wx, -1], [P.wx, 1], [-P.wx, -1], [-P.wx, 1]]) {
      const w = new THREE.Group(); w.position.set(x, P.R, z * (P.W / 2 - 0.1)); this.g.add(w); const sp = new THREE.Group(); w.add(sp);
      add(sp, tg, tm); add(sp, rg, rm); add(sp, new THREE.BoxGeometry(P.R * 1.1, 0.05, 0.27), rm);
      this.wheels.push({ w, sp, x0: x, front: x > 0 });
    }
    // chrome bumpers (old style)
    this.bumpers = [];
    if (style === 'old') { const cm = mat(0xdfe3e7, { metalness: 0.85, roughness: 0.22 });
      for (const sd of [1, -1]) { const b = add(this.g, new THREE.BoxGeometry(0.16, 0.16, P.W * 0.98), cm, sd * (P.L / 2 + 0.04), 0.42, 0); this.bumpers.push({ b, sd }); } }
    // interior (seats + dash + wheel) so open windows don't show an empty shell
    const im = mat(0x2b2f36, { roughness: 0.95 });
    add(this.g, new THREE.BoxGeometry(1.4, 0.06, P.W * 0.9), im, -0.3, 0.3, 0);
    this.dash = add(this.g, new THREE.BoxGeometry(0.3, 0.22, P.W * 0.86), im, style === 'modern' ? 0.62 : 0.42, 0.86, 0);
    this.sw = new THREE.Group(); this.sw.position.set(style === 'modern' ? 0.2 : 0.1, 0.95, -0.38); this.sw.rotation.z = 0.5; this.g.add(this.sw);
    const swm = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 16), mat(0x1c1f24)); swm.rotation.y = Math.PI / 2; this.sw.add(swm);
    rodIn(this.g, v3(this.sw.position.x + 0.02, 0.95, -0.38), v3(this.sw.position.x + 0.4, 0.8, -0.38), 0.025, mat(0x1c1f24));
    for (const z of [-0.38, 0.38]) { add(this.g, new THREE.BoxGeometry(0.5, 0.12, 0.46), im, -0.45, 0.42, z); const bk = add(this.g, new THREE.BoxGeometry(0.1, 0.62, 0.46), im, -0.74, 0.74, z); bk.rotation.z = 0.2; }
    this.c = 0; this.cc = 0; this.dist = 0;
    // x-ray overlays (s4): rigid cage (cyan) + crumple zones (orange), hidden by default
    this.xray = new THREE.Group(); this.g.add(this.xray); this.xray.visible = false;
    const cyM = new THREE.MeshStandardMaterial({ color: 0x6fd3ff, emissive: 0x2aa8e0, emissiveIntensity: 1.2, flatShading: true }); this.cyM = cyM;
    const xa = P.L / 2 - P.zone, xb = -P.L / 2 + 0.75, zc = P.W / 2 - 0.12;
    const pts = { a0: v3(xa, 0.3, 0), a1: v3(xa, 0.99, 0), r0: v3(xb, 0.3, 0), r1: v3(xb, 1.05, 0), ta: v3(0.3, 1.38, 0), tb: v3(-1.1, 1.42, 0) };
    for (const sd of [-1, 1]) { const Z = (q) => q.clone().setZ(sd * zc);
      [['a0', 'r0'], ['a0', 'a1'], ['r0', 'r1'], ['a1', 'ta'], ['ta', 'tb'], ['tb', 'r1'], ['a1', 'r1']].forEach(([u, w]) => rodIn(this.xray, Z(pts[u]), Z(pts[w]), 0.035, cyM));
      rodIn(this.xray, Z(v3(P.bp, 0.3, 0)), Z(v3(P.bp, 1.42, 0)), 0.035, cyM); }
    ['a0', 'a1', 'r0', 'r1', 'ta', 'tb'].forEach((u) => rodIn(this.xray, pts[u].clone().setZ(-zc), pts[u].clone().setZ(zc), 0.03, cyM));
    const orM = new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff6a1a, emissiveIntensity: 0.9, transparent: true, opacity: 0.38, depthWrite: false }); this.orM = orM;
    this.zf = add(this.xray, new THREE.BoxGeometry(P.zone, 0.62, P.W * 0.92), orM, P.L / 2 - P.zone / 2, 0.62, 0);
    this.zr = add(this.xray, new THREE.BoxGeometry(0.72, 0.62, P.W * 0.92), orM, -P.L / 2 + 0.38, 0.7, 0);
    this.zf.castShadow = this.zr.castShadow = false;
  }
  crush(c = 0, cc = 0) {
    if (Math.abs(c - this.c) < 1e-5 && Math.abs(cc - this.cc) < 1e-5 && this._done) return; this._done = true; this.c = c; this.cc = cc;
    const P = this.P, p = this.geo.attributes.position.array, B = this.base, xf = P.L / 2, xs = xf - P.zone, cl = 1.6, k = 1 - c / P.zone, a = c / P.zone;
    for (let i = 0; i < p.length; i += 3) {
      let x = B[i], y = B[i + 1], z = B[i + 2]; const x0 = x, y0 = y;
      if (x0 > xs && a > 0) { const u = (x0 - xs) / P.zone; const n1 = h3(x0, y0, z), n2 = h3(z, x0, y0);
        x = xs + (x0 - xs) * k + a * 0.06 * (n1 - 0.5);
        y = y0 + a * (0.12 * Math.sin(u * Math.PI * 3) * (y0 > 0.55 ? 1 : 0.45) + (y0 > 0.72 ? 0.2 * Math.sin(Math.PI * u) : 0)) + a * 0.05 * (n2 - 0.5);
        z = z * (1 + a * 0.07 * Math.sin(u * 9 + 1)); }
      if (cc > 0) { const v = clamp((x0 - (xs - cl)) / cl); x -= cc * 0.5 * Math.pow(v, 1.5);
        if (y0 > P.belt - 0.05) y -= cc * 0.24 * Math.sin(Math.PI * clamp(v * 1.1)) * clamp((y0 - P.belt + 0.05) / 0.4);
        z *= 1 + cc * 0.05 * Math.sin(Math.PI * v); }
      p[i] = x; p[i + 1] = y; p[i + 2] = z;
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeBoundingSphere();
    const push = c * 0.45 + cc * 0.5;
    this.wheels.forEach((w) => { if (w.front) { w.w.position.x = w.x0 - push; w.w.rotation.y = 0.12 * a * (w.w.position.z > 0 ? 1 : -1); } });
    this.bumpers.forEach(({ b, sd }) => { if (sd > 0) { b.position.x = xf + 0.04 - c - cc * 0.5; b.rotation.y = 0.18 * a; b.position.y = 0.42 + 0.06 * a; } });
    this.dash.position.x = (this.style === 'modern' ? 0.62 : 0.42) - cc * 0.3;
  }
  front() { return this.P.L / 2 - this.c - this.cc * 0.5; }   // local x of the (crushed) nose
  place(x, z = 0, yaw = 0, dist = null) { this.g.position.set(x, 0, z); this.g.rotation.set(0, yaw, 0); const d = dist ?? x;
    this.wheels.forEach((w) => { w.sp.rotation.z = -d / this.P.R; }); }
  xrayOn(on, op = 0.3) { this.xray.visible = on; this.mat.transparent = on; this.mat.opacity = on ? op : 1; this.mat.depthWrite = !on; this.mat.needsUpdate = true; }
}

// crash-test dummy, seated behind the wheel (near side), belted; pose(a, b): torso forward lean, head whip (radians)
class Dummy {
  constructor(car, sx = -0.45, sz = -0.38) {
    const Y = mat(0xf0c03a, { roughness: 0.6 }), D = mat(0x2a2d33, { roughness: 0.7 }), Bt = mat(0x1d2025, { roughness: 0.9 });
    this.g = new THREE.Group(); car.g.add(this.g); this.g.position.set(sx, 0.5, sz);
    for (const sd of [-1, 1]) { add(this.g, new THREE.BoxGeometry(0.46, 0.14, 0.14), Y, 0.2, 0.04, sd * 0.1); add(this.g, new THREE.BoxGeometry(0.13, 0.42, 0.13), Y, 0.44, -0.16, sd * 0.1);
      add(this.g, new THREE.IcosahedronGeometry(0.075, 0), D, 0.43, 0.04, sd * 0.1); }
    this.tor = new THREE.Group(); this.g.add(this.tor); this.tor.position.set(0, 0.06, 0);
    add(this.tor, new THREE.BoxGeometry(0.24, 0.46, 0.36), Y, 0, 0.25, 0);
    add(this.tor, new THREE.BoxGeometry(0.2, 0.08, 0.3), D, 0, 0.02, 0);
    const belt = add(this.tor, new THREE.BoxGeometry(0.03, 0.56, 0.07), Bt, 0.13, 0.24, 0); belt.rotation.x = -0.75;
    add(this.tor, new THREE.BoxGeometry(0.03, 0.07, 0.34), Bt, 0.13, 0.04, 0);
    this.neck = new THREE.Group(); this.tor.add(this.neck); this.neck.position.set(0, 0.5, 0);
    add(this.neck, new THREE.CylinderGeometry(0.045, 0.05, 0.08, 6), D, 0, 0.03, 0);
    this.head = add(this.neck, new THREE.IcosahedronGeometry(0.115, 1), Y, 0.015, 0.15, 0);
    const tx = canvasTex(64, 64, (g) => { g.fillStyle = '#f0c03a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; g.beginPath(); g.moveTo(32, 32); g.arc(32, 32, 28, 0, Math.PI / 2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(32, 32); g.arc(32, 32, 28, Math.PI, Math.PI * 1.5); g.closePath(); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.stroke(); });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ map: tx })); disc.position.set(0.015, 0.15, -0.118); disc.rotation.y = Math.PI; this.neck.add(disc);
    this.arms = [];
    for (const sd of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.0, 0.43, sd * 0.215); this.tor.add(sh); add(sh, new THREE.BoxGeometry(0.09, 0.28, 0.09), Y, 0, -0.13, 0);
      const el = new THREE.Group(); el.position.set(0, -0.27, 0); sh.add(el); add(el, new THREE.BoxGeometry(0.08, 0.26, 0.08), Y, 0, -0.12, 0); this.arms.push({ sh, el }); }
    this.pose(0, 0);
  }
  pose(a, b) {
    this.tor.rotation.z = 0.2 - a; this.neck.rotation.z = -b;
    this.arms.forEach(({ sh, el }) => { sh.rotation.z = -1.05 + 0.25 * a; el.rotation.z = -0.55 + 0.4 * a; });
  }
}

// ---------- the test hall ----------
function chevTex() { return canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181c';
  for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 32 + 128, h); g.lineTo(i * 64 + 128, h); g.closePath(); g.fill(); } }); }
function buildHall(L) {
  const G = new THREE.Group(); L.scene.add(G);
  const fl = add(G, new THREE.PlaneGeometry(260, 260), mat(0x4a5058, { roughness: 0.92 })); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const lane = add(G, new THREE.PlaneGeometry(70, 3.6), mat(0x666c74, { roughness: 0.85 }), -35, 0.005, 0); lane.rotation.x = -Math.PI / 2; lane.castShadow = false;
  const ym = mat(0xf2c230, { roughness: 0.6 }), wm = mat(0xe8ecef, { roughness: 0.6 });
  for (const z of [-1.8, 1.8]) { const s = add(G, new THREE.PlaneGeometry(70, 0.12), ym, -35, 0.01, z); s.rotation.x = -Math.PI / 2; s.castShadow = false; }
  const slot = add(G, new THREE.PlaneGeometry(70, 0.1), mat(0x1a1d21), -35, 0.012, 0); slot.rotation.x = -Math.PI / 2; slot.castShadow = false;
  for (let i = 1; i < 12; i++) { const tk = add(G, new THREE.PlaneGeometry(0.12, 0.9), wm, -i * 5, 0.012, -1.3); tk.rotation.x = -Math.PI / 2; tk.castShadow = false; }
  // yellow safety line where the engineer stands + hatching
  for (const z of [-2.35, 2.35]) { const sl = add(G, new THREE.PlaneGeometry(26, 0.16), ym, -9, 0.012, z); sl.rotation.x = -Math.PI / 2; sl.castShadow = false; }
  // barrier: concrete block with a chevron face (the -x face) + a heavy reaction block behind
  const cm = mat(0xa9a59b, { roughness: 1 }), chev = new THREE.MeshStandardMaterial({ map: chevTex(), roughness: 0.7 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(3, 1.8, 5.2), [cm, chev, cm, cm, chev, chev]); bar.position.set(1.5, 0.9, 0); bar.castShadow = bar.receiveShadow = true; G.add(bar); K.barrier = bar;
  K.block = add(G, new THREE.BoxGeometry(4, 4.2, 9), mat(0x8c8a84, { roughness: 1 }), 5, 2.1, 0);
  // walls, ceiling, light banks
  const wallM = mat(0x2c3644, { roughness: 0.95 });
  const back = add(G, new THREE.PlaneGeometry(220, 34), wallM, -20, 17, 24); back.rotation.y = Math.PI; back.castShadow = false;
  const right = add(G, new THREE.PlaneGeometry(80, 34), wallM, 28, 17, 0); right.rotation.y = -Math.PI / 2; right.castShadow = false;
  const left = add(G, new THREE.PlaneGeometry(80, 34), wallM, -80, 17, 0); left.rotation.y = Math.PI / 2; left.castShadow = false;
  const ceil = add(G, new THREE.PlaneGeometry(220, 80), mat(0x1c222a, { side: THREE.DoubleSide }), -20, 20, 0); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
  K.lampM = new THREE.MeshStandardMaterial({ color: 0xfff6e2, emissive: 0xfff2d8, emissiveIntensity: 1.4, flatShading: true });
  for (let i = 0; i < 9; i++) { const s = add(G, new THREE.BoxGeometry(14, 0.2, 0.7), K.lampM, -70 + i * 11, 19.8, i % 2 ? -6 : 6); s.castShadow = false; }
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { const s = add(G, new THREE.BoxGeometry(3.2, 1.6, 0.1), K.lampM, -52 + i * 7, 9 + j * 5, 23.8); s.castShadow = false; }
  // control-room window on the back wall
  const cw = add(G, new THREE.BoxGeometry(14, 2.2, 0.1), new THREE.MeshStandardMaterial({ color: 0x6a9ec8, emissive: 0x3a6a98, emissiveIntensity: 0.9 }), -14, 4.2, 23.8); cw.castShadow = false;
  // flood-lamp stands both sides of the impact point (flash at impact) + high-speed cameras on tripods
  const pm = mat(0x2a2e34), hs = mat(0x3a3f46, { metalness: 0.4 });
  K.flood = [];
  for (const [x, z] of [[-3.5, -10], [0.5, -10.5], [-3.5, 5], [0.5, 5.5], [3.5, -10], [3.5, 4.5]]) {
    rodIn(G, v3(x, 0, z), v3(x, 3.1, z), 0.05, pm); const head = add(G, new THREE.BoxGeometry(0.6, 0.42, 0.3), pm, x, 3.2, z); head.lookAt(-1, 0.6, 0); K.flood.push(head);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.3, 0.04), K.lampM); face.position.z = 0.16; head.add(face);
    for (let k = 0; k < 3; k++) { const an = k * 2.094; rodIn(G, v3(x, 1.2, z), v3(x + Math.cos(an) * 0.6, 0, z + Math.sin(an) * 0.6), 0.03, pm); }
  }
  for (const [x, z] of [[-1.5, -11], [-1.5, 6.2]]) { rodIn(G, v3(x, 0, z), v3(x, 1.5, z), 0.04, pm); const cb = add(G, new THREE.BoxGeometry(0.4, 0.3, 0.3), hs, x, 1.65, z);
    const ln = add(G, new THREE.CylinderGeometry(0.08, 0.1, 0.2, 8), mat(0x111418), x, 1.65, z + (z > 0 ? -0.22 : 0.22)); ln.rotation.x = Math.PI / 2; cb.lookAt(-1, 1, 0); }
  // overhead high-speed camera gantry
  const gm = mat(0x3b4048, { metalness: 0.3 });
  rodIn(G, v3(-1.5, 6, 0), v3(-1.5, 20, 0), 0.08, gm);
  add(G, new THREE.BoxGeometry(0.4, 0.35, 0.4), hs, -1.5, 5.7, 0);
  // amber beacon
  K.beaconM = new THREE.MeshStandardMaterial({ color: 0xffa020, emissive: 0xff8a10, emissiveIntensity: 1, flatShading: true });
  rodIn(G, v3(-6, 0, 4.5), v3(-6, 2.4, 4.5), 0.05, pm); K.beacon = add(G, new THREE.CylinderGeometry(0.14, 0.16, 0.25, 8), K.beaconM, -6, 2.5, 4.5);
  // cones + a parked tow trolley
  const om = mat(0xf06a20);
  for (const [x, z] of [[-6, 2.6], [-12, 2.6], [-18, 2.6]]) add(G, new THREE.ConeGeometry(0.18, 0.5, 8), om, x, 0.25, z);
  add(G, new THREE.BoxGeometry(1.6, 0.5, 1.0), mat(0x3a5a8a), -14, 0.4, 7); add(G, new THREE.BoxGeometry(0.1, 1.0, 1.0), pm, -13.2, 0.9, 7);
  return G;
}

export function setup(L) {
  K = {}; L.lights(v3(-0.35, 1, -0.55), 30); L.camera.near = 0.05; L.camera.far = 600;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { hall: skyTex([[0, '#0b1017'], [1, '#27313d']]), archive: skyTex([[0, '#1a1712'], [1, '#3a342a']]) };
  L.scene.fog = new THREE.Fog(0x1e2630, 40, 170);
  K.G = buildHall(L);
  K.tank = new Car(L.scene, { style: 'modern', color: 0x6f7780, roof: 0x5d646c, hole: true }); K.tankD = new Dummy(K.tank);
  K.red = new Car(L.scene, { style: 'modern', color: 0xc8352b, hole: true }); K.redD = new Dummy(K.red);
  K.old = new Car(L.scene, { style: 'old', color: 0x7cc4b4, roof: 0xf1ead8 });
  K.neu = new Car(L.scene, { style: 'modern', color: 0x8aa6c2 });
  K.dust = new Dust(L.scene, 120, 0xb8b4aa); K.debris = new Debris(L.scene, 40);
  const sp = personSpec(PERSON.seed, PERSON.over); K.person = new Person(K.G, { spec: sp, mug: false });
  // timings keyed to the voice
  S1_IMP = L.P('s1', 1, 0.1); S1_IMP2 = L.P('s1', 3, 0.15); S2_IMP = L.P('s2', 3, 0.05); S5_IMP = L.P('s5', 2, 0.83);
}

// ---------- per-frame state ----------
function mode(L, m) {   // 'hall' | 'archive'
  L.scene.background = K.bg[m];
  const F = { hall: [0x1e2630, 40, 170], archive: [0x3a342a, 40, 170] }[m]; L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { hall: [0xdfe8f5, 0x3a3f45, 1.15, 0xfff4e4, 2.0], archive: [0xf2e6cc, 0x4a4238, 1.25, 0xffe8c0, 2.1] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.lampM.emissiveIntensity = 1.4; K.dust.reset(); K.dust.update(-99); K.debris.reset(); K.debris.update(-99);
  for (const c of [K.tank, K.red, K.old, K.neu]) { c.g.visible = false; c.xrayOn(false); c.crush(0, 0); }
  K.barrier.visible = K.block.visible = true; K.person.root.visible = true;
}
function cam(L, E, T, fov = 50) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.35, 1, -0.55).multiplyScalar(120)); }
function life(L, t, flash = -9) { K.beacon.rotation.y = t * 6; K.beaconM.emissiveIntensity = 0.5 + 0.9 * Math.max(0, Math.sin(t * 6));
  const f = t - flash; const fl = f > 0 && f < 0.25 ? 1 - f / 0.25 : 0; K.lampM.emissiveIntensity = 1.4 + 2.5 * fl; K.hemi.intensity += 0.5 * fl; }
const PPOS = v3(-3.0, 0, 3.4), PYAW = 2.5;
function him(t, st = {}) { const p = K.person; p.update(t, { pos: st.pos || PPOS, yaw: st.yaw ?? PYAW, ...st }); return p; }

// crash states, tau = real seconds since the nose touched the wall (negative = still driving in at 40 mph)
function tankAt(tau) {
  const c = K.tank, xf = c.P.L / 2; let x;
  if (tau < 0) x = -xf + V * tau; else x = -xf - 0.55 * (1 - Math.exp(-tau / 0.12));
  c.g.visible = true; c.crush(0, 0); c.place(x, 0, 0, Math.min(x, -xf));
  K.tankD.pose(0.78 * alpha(tau / 0.07) * (tau < 0 ? 0 : 1), 0.7 * alpha((tau - 0.015) / 0.08));
  return x;
}
function redAt(tau) {
  const c = K.red, xf = c.P.L / 2; let x, cr = 0;
  if (tau < 0) x = -xf + V * tau; else { cr = 0.8 * eo(tau / 0.11); x = -xf + cr - 0.08 * seg(tau, 0.11, 0.4); }
  c.g.visible = true; c.crush(cr, 0); c.place(x, 0, 0, Math.min(x, -xf));
  const a = 0.4 * Math.sin(Math.PI * clamp(tau / 0.34)) * (tau < 0 ? 0 : 1) + 0.04 * seg(tau, 0.2, 0.5), b = 0.18 * Math.sin(Math.PI * clamp((tau - 0.03) / 0.36));
  K.redD.pose(a, b);
  return x;
}
function impactFx(tImp, pos, n = 16) { K.debris.burst(pos, tImp, n, 5); }

// ---------- 2D overlay helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why are cars built', 540, 245, 84, '#ffffff', a); L.text('to CRUMPLE?', 540, 375, 124, COL.accent, a); }
function leader(L, p, x, y, s, a, col = '#ffffff', size = 44) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y + 14); c.stroke(); c.restore(); L.tag(s, x, y, size, col, a); }
function check(L, x, y, a, ok = true) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ok ? '#5fe08a' : '#ff5a4a'; c.beginPath();
  if (ok) { c.moveTo(x - 34, y); c.lineTo(x - 8, y + 28); c.lineTo(x + 40, y - 30); } else { c.moveTo(x - 30, y - 30); c.lineTo(x + 30, y + 30); c.moveTo(x + 30, y - 30); c.lineTo(x - 30, y + 30); } c.stroke(); c.restore(); }
function ring(L, p, r, a, col = '255,90,74') { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = `rgb(${col})`; c.lineWidth = 9; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.stroke();
  const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${col},0.35)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.restore(); }
function bracket(L, a, b, lab, al, col = '#ff8a3d') { if (!a || !b || al <= 0) return; const c = L.ctx, y = Math.min(a[1], b[1]) - 30; c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(a[0], y + 26); c.lineTo(a[0], y); c.lineTo(b[0], y); c.lineTo(b[0], y + 26); c.stroke(); c.restore(); L.tag(lab, Math.min(880, Math.max(200, (a[0] + b[0]) / 2)), y - 22, 42, col, al); }
function speedLines(L, a, dir = 1, y0 = 900, y1 = 1250) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * 0.55; c.strokeStyle = '#ffffff'; c.lineWidth = 4;
  for (let i = 0; i < 12; i++) { const y = y0 + hash(i, 3) * (y1 - y0), x = 100 + hash(i, 5) * 800, l = 80 + hash(i, 7) * 160; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dir * l, y); c.stroke(); } c.restore(); }
// (ep18) the LIVE FORCE GRAPH: force against time for the tank (tall narrow spike) and the crumple car (low wide hump, 4x longer, 1/4 the height,
// same area = same shove). pT, pC = 0..1 how much of each curve is drawn. Panel at y 480-980.
function forceGraph(L, a, pT, pC, opt = {}) {
  if (a <= 0) return; const c = L.ctx, X0 = 160, X1 = 940, Y0 = 930, Y1 = 560, s0 = 0.1, w = 0.1, Hh = 0.95;
  c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(90, 480, 900, 520, 26); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { const y = Y0 + (Y1 - Y0) * i / 4; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); }
  c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(X0, Y1 - 20); c.lineTo(X0, Y0); c.lineTo(X1 + 10, Y0); c.stroke(); c.restore();
  L.text('FORCE', X0 + 10, 535, 34, '#ffffff', a, 'left', 'JetBrains Mono', 6); L.text('TIME →', X1, Y0 + 50, 34, '#ffffff', a, 'right', 'JetBrains Mono', 6);
  const X = (s) => X0 + (X1 - X0) * s, Yf = (f) => Y0 + (Y1 - Y0) * f;
  const curve = (wd, hh, p, col, fill) => { if (p <= 0) return; const n = 80, sEnd = s0 + wd * p; c.save(); c.globalAlpha = a; c.beginPath(); c.moveTo(X(0), Y0); c.lineTo(X(s0), Y0);
    for (let i = 0; i <= n; i++) { const s = s0 + (sEnd - s0) * i / n, u = (s - s0) / wd; c.lineTo(X(s), Yf(hh * Math.pow(Math.sin(Math.PI * u), 2))); }
    c.lineTo(X(sEnd), Y0); c.closePath(); c.fillStyle = fill; c.fill(); c.beginPath(); c.moveTo(X(0), Y0); c.lineTo(X(s0), Y0);
    for (let i = 0; i <= n; i++) { const s = s0 + (sEnd - s0) * i / n, u = (s - s0) / wd; c.lineTo(X(s), Yf(hh * Math.pow(Math.sin(Math.PI * u), 2))); }
    if (p >= 1) c.lineTo(X(1), Y0); c.strokeStyle = col; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(); c.restore(); };
  curve(w, Hh, pT, '#c9d2dc', 'rgba(201,210,220,0.28)');
  curve(4 * w, Hh / 4, pC, '#ff8a3d', 'rgba(255,138,61,0.32)');
  if (pT > 0.6) L.tag('TANK', X(s0 + w / 2) + 120, Yf(Hh) + 40, 40, '#c9d2dc', a * seg(pT, 0.6, 1));
  if (pC > 0.6) L.tag('CRUMPLE', X(s0 + 2 * w) + 40, Yf(Hh / 4) - 40, 40, '#ff8a3d', a * seg(pC, 0.6, 1));
  if (opt.same > 0) L.tag('SAME SHOVE = SAME AREA', 540, 470, 40, '#ffd23f', a * opt.same);
  if (opt.longer > 0) { const y = Y0 - 22; c.save(); c.globalAlpha = a * opt.longer; L.arrow(X(s0), y, X(s0 + 4 * w), y, '#ffd23f', a * opt.longer, 6); c.restore();
    L.tag('4× LONGER', X(s0 + 2 * w) + 140, y - 6, 38, '#ffd23f', a * opt.longer); }
  if (opt.quarter > 0) { c.save(); c.globalAlpha = a * opt.quarter; c.setLineDash([14, 10]); c.strokeStyle = '#ffd23f'; c.lineWidth = 4;
    for (const f of [Hh, Hh / 4]) { c.beginPath(); c.moveTo(X0, Yf(f)); c.lineTo(X1, Yf(f)); c.stroke(); } c.restore();
    L.tag('¼ THE FORCE', 740, Yf(Hh / 4) - 34, 44, '#ffd23f', a * opt.quarter); }
}
function grain(L, t, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(120,90,40,0.14)'; c.fillRect(0, 0, 1080, 1920);
  const g = c.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,4,0.55)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  c.strokeStyle = 'rgba(255,245,220,0.12)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = (hash(Math.floor(t * 12), i + 1) * 1080); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 8, 1920); c.stroke(); } c.restore(); }

// ---------- cameras ----------
const HOOK_E = v3(1.6, 1.9, -8.8), HOOK_T = v3(-2.0, 1.05, 0.4), HOOK_F = 46;

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: the tank car hits the wall at frame 0, stops dead, bounces back; dummy whips forward; engineer jumps back
    mode(L, 'hall'); const tau = t - 0.03; tankAt(tau);
    if (t > 0.0) impactFx(0.03, v3(-0.05, 0.6, 0), 14); K.dust.update(t); K.debris.update(t);
    him(t, { expr: t > 0.05 ? 'shock' : 'calm', react: { kind: 'jumpBack', u: seg(t, 0.06, 0.9) }, look: [0.1, 0.05] });
    const u = seg(t, 0, T); cam(L, HOOK_E.clone().add(v3(0.6 * u, -0.05 * u, 0.4 * u)), HOOK_T, HOOK_F); life(L, t, 0.03);
    return (L) => {
      title(L);
      const bp = L.project(v3(-0.1, 1.0, -0.8)); if (bp) { pop(L, 'BANG!', Math.max(240, bp[0] + 40), bp[1] - 170, -0.3, t, '#ffd23f', 120, 1.6); }
    };
  },
  s1(L, t, T) {   // slow-mo replay: built like a tank; BANG; not a dent; then close on the window: the dummy takes the whole hit
    mode(L, 'hall');
    const sm1 = 7;   // slow-motion factor
    if (t < S1_IMP2 - 0.35) {
      const tau = (t - S1_IMP) / sm1; tankAt(tau); if (t > S1_IMP) impactFx(S1_IMP, v3(-0.05, 0.6, 0), 14); K.dust.update(t); K.debris.update(t);
      him(t + L.T.h, { expr: 'shock', react: { kind: 'jumpBack', u: 1 }, look: [0.1, 0.05] }); K.person.root.visible = false;
      const fx = Math.min(K.tank.g.position.x + K.tank.P.L / 2, 0), u = seg(t, 0, S1_IMP2); cam(L, v3(fx - 4.6 - 0.8 * u, 0.9, -5.4 + 0.6 * u), v3(fx - 1.0, 0.75, 0), 46); life(L, t, S1_IMP);
      return (L) => {
        L.tag('BUILT LIKE A TANK', 540, 330, 58, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, S1_IMP - 0.2, S1_IMP)));
        L.tag('NO CRUMPLE ZONE', 540, 420, 44, '#ff9a52', seg(t, 0.5, 0.8) * (1 - seg(t, S1_IMP - 0.2, S1_IMP)));
        const bp = L.project(v3(-0.1, 1.0, -0.8)); if (bp) pop(L, 'BANG!', Math.max(240, bp[0] + 40), bp[1] - 160, S1_IMP, t, '#ffd23f', 120, 1.0);
        const fp = L.project(K.tank.g.localToWorld(v3(K.tank.front(), 0.75, -0.6))); leader(L, fp, 520, 380, 'NOT A DENT', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)) * (1 - seg(t, S1_IMP2 - 0.6, S1_IMP2 - 0.35)), '#5fe08a', 56);
        check(L, 540, 500, seg(t, L.P('s1', 2, 0.3), L.P('s1', 2, 0.6)) * (1 - seg(t, S1_IMP2 - 0.6, S1_IMP2 - 0.35)));
      };
    }
    // the dummy: super slow-mo at the open window
    const sm2 = 14, tau = (t - S1_IMP2) / sm2; const x = tankAt(tau);
    K.person.root.visible = false;
    const E = v3(x - 0.5, 1.35, -3.4), Tg = v3(x + 0.15, 0.98, -0.3); cam(L, E, Tg, 44); life(L, t, S1_IMP2);
    return (L) => {
      const hp = L.project(K.tankD.head.getWorldPosition(v3(0, 0, 0)));
      const hit = seg(t, S1_IMP2, S1_IMP2 + 0.4) * (1 - seg(t, T - 0.3, T));
      ring(L, hp, 120 + 30 * Math.sin(t * 12), hit);
      L.tag('THE WHOLE HIT', 540, 400, 64, '#ff5a4a', seg(t, L.P('s1', 3, 0.55), L.P('s1', 3, 0.75)));
      pop(L, 'WHAM!', 760, 640, S1_IMP2 + 0.15, t, '#ff5a4a', 96, 0.9);
    };
  },
  s2(L, t, T) {   // the red car built to crumple: same wall, same speed; the front folds (slow-mo), the dummy just rocks forward
    mode(L, 'hall');
    const sm = 10, appr = t < S2_IMP;
    // approach: real speed far out, slowing into slow-mo just before impact (distance continuous)
    let tau; if (appr) { const d = S2_IMP - t; tau = -(d < 1.0 ? d / sm : 1.0 / sm + (d - 1.0) / 2.2); } else tau = (t - S2_IMP) / sm;
    const x = redAt(tau); if (!appr) impactFx(S2_IMP, v3(-0.05, 0.6, 0), 20); K.dust.update(t); K.debris.update(t);
    const tr = L.P('s2', 4, 0) - 0.1;
    him(t, { expr: t > S2_IMP ? 'worried' : 'calm', react: { kind: 'squint', u: seg(t, 0.3, 1.2) }, look: [0.1, 0.05] });
    if (t < S2_IMP - 0.04) { K.person.root.visible = t > S2_IMP - 1.2; cam(L, v3(x - 6.2, 1.7, -2.3), v3(x + 3.5, 0.85, 0.3), 48); }
    else if (t < tr) { const u = seg(t, S2_IMP, tr); cam(L, HOOK_E.clone().add(v3(0.6 * u, 0.1, -0.4 * u)), HOOK_T, HOOK_F); }
    else { K.person.root.visible = false; cam(L, v3(x - 0.9, 1.6, -4.3), v3(x + 0.1, 0.95, -0.3), 44); }
    life(L, t, S2_IMP);
    return (L) => {
      L.tag('BUILT TO CRUMPLE', 540, 330, 58, '#ff8a3d', seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s2', 1, 0) - 0.2, L.P('s2', 1, 0))));
      L.tag('SAME WALL · SAME SPEED · 40 MPH', 540, 330, 44, '#ffffff', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3)) * (1 - seg(t, S2_IMP - 0.1, S2_IMP + 0.1)));
      if (appr) speedLines(L, seg(t, L.P('s2', 1, 0), L.P('s2', 2, 0)) * (1 - seg(t, S2_IMP - 0.8, S2_IMP)), 1, 950, 1250);
      const bp = L.project(v3(-0.1, 1.0, -0.8)); if (bp && t < tr) pop(L, 'CRUNCH!', Math.max(260, bp[0] + 60), bp[1] - 170, S2_IMP, t, '#ffd23f', 104, 1.2);
      if (t < tr && !appr) { const a = L.project(K.red.g.localToWorld(v3(K.red.front(), 1.2, -0.9))), b = L.project(K.red.g.localToWorld(v3(K.red.P.L / 2 - K.red.P.zone, 1.2, -0.9)));
        bracket(L, a, b, 'CRUMPLE ZONE', seg(t, S2_IMP + 0.3, S2_IMP + 0.6)); }
      if (t >= tr) { L.tag('JUST A PUSH', 540, 400, 64, '#5fe08a', seg(t, tr + 0.5, tr + 0.8)); check(L, 540, 520, seg(t, tr + 0.8, tr + 1.1)); }
    };
  },
  s3(L, t, T) {   // LIVE FORCE GRAPH over the replays: tank spike, crumple hump, same area, 4x longer, 1/4 force
    mode(L, 'hall');
    const p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0);
    let x;
    if (t < p3) { const ti = p2 + 0.35; tankAt(t < ti ? (t - ti) / 7 : (t - ti) / 3); }
    else { const ti = p3 + 0.4; redAt((t - ti) / 6); }
    const showTank = t < p3; K.tank.g.visible = showTank; K.red.g.visible = !showTank;
    him(t, { expr: 'calm', react: { kind: 'squint', u: 1 }, look: [0.1, 0.05] });
    cam(L, v3(-9.5, 2.8, -6.8), v3(-2.2, 2.6, 0), 50); life(L, t, showTank ? p2 + 0.35 : p3 + 0.4);
    return (L) => {
      L.text("HERE'S WHY", 540, 330, 92, '#ffd23f', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s3', 1, 0) - 0.2, L.P('s3', 1, 0))));
      const ga = seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.15));
      forceGraph(L, ga, seg(t, p2 + 0.35, p2 + 0.75), seg(t, p3 + 0.4, p3 + 1.6),
        { same: seg(t, p3 + 1.4, p3 + 1.7) * (1 - seg(t, p5 + 0.05, p5 + 0.25)),
          longer: seg(t, p4, p4 + 0.3), quarter: seg(t, p5 + 0.2, p5 + 0.5) });
      L.tag('40 MPH → 0', 540, 400, 46, '#ffffff', seg(t, L.P('s3', 1, 0.1), L.P('s3', 1, 0.3)) * (1 - seg(t, p2 - 0.1, p2)));
    };
  },
  s4(L, t, T) {   // X-RAY: crumple zones front + rear (orange) fold, the rigid cyan safety cell keeps its shape, dummy fine
    mode(L, 'hall'); const c = K.red; c.g.visible = true; c.xrayOn(true, 0.24); K.person.root.visible = false;
    const t0 = L.P('s4', 0, 0.35), cr = 0.75 * seg(t, t0, t0 + 0.7);
    c.crush(cr, 0); c.place(-c.P.L / 2 + cr, 0, 0, -c.P.L / 2); K.redD.pose(0.1 * Math.sin(Math.PI * seg(t, t0, t0 + 1.2)), 0.05);
    const pf = 0.6 + 0.4 * Math.sin(t * 6); c.orM.opacity = 0.22 + 0.25 * pf * seg(t, 0.1, 0.5) * (1 - 0.6 * seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)));
    c.cyM.emissiveIntensity = 0.6 + 1.6 * seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (0.75 + 0.25 * Math.sin(t * 8));
    const a = -2.35 + 0.5 * seg(t, 0, T); const ctr = v3(-1.9, 0.75, 0);
    cam(L, ctr.clone().add(v3(Math.cos(a) * 7.2, 3.4, Math.sin(a) * 7.2)), ctr, 46); life(L, t);
    return (L) => {
      const fp = L.project(c.g.localToWorld(v3(c.P.L / 2 - c.P.zone / 2, 0.95, 0))), rp = L.project(c.g.localToWorld(v3(-c.P.L / 2 + 0.38, 1.05, 0)));
      leader(L, fp, 300, 470, 'CRUMPLE ZONE', seg(t, 0.15, 0.45), '#ff8a3d', 42); leader(L, rp, 790, 560, 'CRUMPLE ZONE', seg(t, 0.35, 0.65), '#ff8a3d', 42);
      const cp = L.project(c.g.localToWorld(v3(-0.4, 1.5, 0))); leader(L, cp, 560, 360, 'RIGID SAFETY CELL', seg(t, L.P('s4', 1, 0.1), L.P('s4', 1, 0.4)), '#7fd8ff', 50);
      L.tag('CABIN KEEPS ITS SHAPE', 540, 1290, 44, '#5fe08a', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3))); check(L, 540, 1190, seg(t, L.P('s4', 2, 0.3), L.P('s4', 2, 0.6)));
    };
  },
  s5(L, t, T) {   // IT'S REAL: September 2009, a 1959-style car and a 2009-style car head-on offset at 40 mph; the old cabin caves in; POOR
    mode(L, 'archive'); K.barrier.visible = K.block.visible = false; K.person.root.visible = false;
    const tR = L.P('s5', 3, 0) - 0.1, tC = L.P('s5', 4, 0) - 0.1;
    // impact once at S5_IMP (slow-mo 6x); replay from a high angle during "at 40 mph"; the cabin view during "caved in"
    let tau; if (t < tR) tau = t < S5_IMP ? -(S5_IMP - t) / 12 : (t - S5_IMP) / 6;
    else if (t < tC) tau = (t - (tR + 0.6)) / 5; else tau = 0.6 + (t - tC) * 0.02;
    tau = Math.max(tau, -0.9);
    const o = K.old, n = K.neu; o.g.visible = n.g.visible = true;
    let cO = 0, ccO = 0, cN = 0, yO = 0, yN = Math.PI, xO, xN, sepO = 0;
    if (tau < 0) { xO = -o.P.L / 2 + V * tau; xN = n.P.L / 2 - V * tau; }
    else { cO = 0.72 * eo(tau / 0.12); ccO = eo((tau - 0.02) / 0.16); cN = 0.55 * eo(tau / 0.12); sepO = 0.35 * eo((tau - 0.12) / 0.6);
      xO = -o.P.L / 2 + cO + 0.5 * ccO - sepO; xN = n.P.L / 2 - cN + sepO; yO = 0.16 * eo((tau - 0.1) / 0.7); yN = Math.PI + 0.16 * eo((tau - 0.1) / 0.7); }
    o.crush(cO, ccO); n.crush(cN, 0); o.place(X5 + xO, 0.48, yO, Math.min(xO, -o.P.L / 2)); n.place(X5 + xN, -0.48, yN, -Math.max(xN, n.P.L / 2));
    if (t >= S5_IMP && t < tR) impactFx(S5_IMP, v3(X5, 0.7, 0), 22); else if (t >= tR + 0.6 && t < tC) impactFx(tR + 0.6, v3(X5, 0.7, 0), 22);
    K.dust.update(t); K.debris.update(t);
    if (t < tR) { const u = seg(t, 0.3, S5_IMP - 0.3); cam(L, v3(X5 - 20, 8, -8).lerp(v3(X5 - 3.5, 2.3, -10.5), u), v3(X5 - 2, 0.3, 0).lerp(v3(X5, 0.9, 0), u), 46); }
    else if (t < tC) cam(L, v3(X5 - 5.5, 7.5, -7.5), v3(X5, 0.6, 0), 46);
    else { const u = seg(t, tC, T); cam(L, v3(X5 - 2.4 - 0.6 * u, 1.6, -4.8), v3(X5 - 1.0, 1.0, 0.4), 48); }
    life(L, t, t < tR ? S5_IMP : tR + 0.6);
    return (L) => {
      grain(L, t, 1);
      L.stamp('SEPTEMBER 2009 · CRASH TEST', 540, 330, '#f2e6cc', seg(t, 0.05, 0.3) * (1 - seg(t, S5_IMP - 0.6, S5_IMP - 0.3)), 46, -0.03);
      if (t < tR) { const op = L.project(o.g.localToWorld(v3(-0.4, 1.9, 0))), np = L.project(n.g.localToWorld(v3(-0.4, 1.9, 0)));
        const la = seg(t, L.P('s5', 2, 0.2), L.P('s5', 2, 0.35)) * (1 - seg(t, tR - 0.3, tR));
        if (op) L.tag('1959', Math.min(900, Math.max(180, op[0])), Math.max(560, op[1] - 40), 60, '#f2e6cc', la); if (np) L.tag('2009', Math.min(900, Math.max(180, np[0])), Math.max(560, np[1] - 40), 60, '#8fd0ff', seg(t, L.P('s5', 2, 0.45), L.P('s5', 2, 0.6)) * (1 - seg(t, tR - 0.3, tR))); }
      const ip = L.project(v3(X5, 1.2, 0)); if (ip && t < tR) pop(L, 'CRUNCH!', Math.min(860, Math.max(240, ip[0])), ip[1] - 200, S5_IMP, t, '#ffd23f', 100, 1.1);
      if (t >= tR && t < tC) L.tag('HEAD-ON · 40 MPH', 540, 420, 56, '#ffffff', seg(t, tR, tR + 0.3));
      if (t >= tC) { L.tag('CABIN CAVED IN', 540, 420, 62, '#ff5a4a', seg(t, tC + 0.1, tC + 0.4));
        L.stamp('POOR', 540, 560, '#ff5a4a', seg(t, L.P('s5', 5, 0), L.P('s5', 5, 0.25)), 110, -0.08);
        L.tag('IN EVERY CATEGORY', 540, 700, 44, '#ffffff', seg(t, L.P('s5', 6, 0), L.P('s5', 6, 0.3))); }
    };
  },
  s6(L, t, T) {   // callback: the crumpled red car at the wall, dummy upright and fine, the engineer gives a thumbs up; logo slam
    mode(L, 'hall'); const c = K.red; c.g.visible = true; c.crush(0.8, 0); c.place(-c.P.L / 2 + 0.8 - 0.08, 0, 0); K.redD.pose(0.04, 0);
    const tu = L.P('s6', 1, 0.2);
    him(t, { pos: v3(-4.4, 0, -2.45), yaw: -2.25, expr: t > tu ? 'happy' : 'calm', react: t > tu ? { kind: 'thumbsUp', u: seg(t, tu, tu + 0.5) } : { kind: 'squint', u: 0.5 }, look: [0.4, -0.1] });
    const u = seg(t, 0, T); cam(L, v3(-7.5 + 0.5 * u, 1.75, -6.5 + 0.5 * u), v3(-2.2, 1.05, -0.6), 46); life(L, t);
    return (L) => {
      const fp = L.project(c.g.localToWorld(v3(c.front() - 0.3, 1.1, -0.9)));
      leader(L, fp, 300, 560, 'CRUMPLED = JOB DONE', seg(t, L.P('s6', 0, 0.3), L.P('s6', 0, 0.6)) * (1 - seg(t, L.P('s6', 2, 0) - 0.2, L.P('s6', 2, 0))), '#ff8a3d', 44);
      const dp = L.project(K.redD.head.getWorldPosition(v3(0, 0, 0))); leader(L, dp, 760, 700, 'DUMMY OK', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)) * (1 - seg(t, L.P('s6', 2, 0) - 0.2, L.P('s6', 2, 0))), '#5fe08a', 44);
      L.logoSlam(L.P('s6', 2, 0.5), t, 320, 640, 400);
    };
  },
  s7(L, t, T) {   // end card: slow orbit past the crumpled red front and the old car; "what year is yours? comment the year"; NEXT
    mode(L, 'hall'); const c = K.red; c.g.visible = true; c.crush(0.8, 0); c.place(-c.P.L / 2 + 0.72, 0, 0); K.redD.pose(0.04, 0);
    const o = K.old; o.g.visible = true; o.crush(0, 0); o.place(-9.5, 3.6, 0.1); K.person.root.visible = false;
    const a = -2.2 + 0.55 * t / T, ctr = v3(-3.6, 0.8, 1.2);
    cam(L, ctr.clone().add(v3(Math.cos(a) * 9, 2.4, Math.sin(a) * 9)), ctr, 50); life(L, t);
    return (L) => {
      const tn = L.P('s7', 3, 0), out = 1 - seg(t, tn - 0.25, tn - 0.02);
      L.text('OLD CAR OR NEW?', 540, 330, 92, '#ffd23f', seg(t, 0.05, 0.25) * out);
      L.text('WHAT YEAR IS YOURS?', 540, 450, 70, '#ffffff', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.2)) * out);
      L.tag('COMMENT THE YEAR', 540, 560, 50, '#ffffff', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * out);
      L.text('NEXT:', 540, 300, 72, '#ffffff', seg(t, tn, tn + 0.3));
      L.text('Why do plane wings', 540, 400, 76, '#ffffff', seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3)));
      L.text('BEND?', 540, 515, 120, COL.accent, seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3)));
    };
  },
};
