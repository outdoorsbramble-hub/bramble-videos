// ep13 low-poly: Why are giant dams curved? (arch dams)
// Hook (SIMULATION): a young hiker takes a selfie at a canyon-rim viewpoint; behind him a thin STRAIGHT dam is already cracked and spurting at frame 0,
// bursts at ~0.4 s, the lake blasts through, spray mist drifts up and he startles (never hurt). Then: rewind, the same thin wall curved -> holds.
// Plan view (top-down): water pushes on the whole wall; a straight wall bends like a plank, its back is stretched (red), it cracks -> an arch bridge
// standing over the gorge tips onto its side and becomes the curved dam: the push runs round the curve into the rock (cyan flow), every bit squeezed.
// Real (schematic, night, no people): Malpasset, France, 2 Dec 1959: rock under one side gave way, the thin arch lost its grip, flood reached Fréjus,
// more than 400 people died -> arch dams only where the rock is strong. Comparison: straight gravity dam (huge wedge, holds by weight) vs Hoover-style
// arch + weight (200 m thick base). Callback: same selfie, curved wall holds, BUILT LIKE THAT logo slam. End: guess Hoover's crest thickness, NEXT lifts.
// New set (unlike ep10-ep12: stream bridge, autumn railway, airliner cabin): a desert red-rock canyon with a turquoise reservoir; new devices: a
// block-built dam that can bow / burst / curve / thicken, stateless water-jet particles, an arch bridge tipping into a dam plan.
// Person (owner 2026-12-21: unnamed, different every episode): young man, curly black hair, brown skin, cobalt jacket, khaki shorts, phone (selfie).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Gulls, boat, Dust } from '/engine/lowpoly/world.js';

export const PERSON = { seed: 71, over: { hair: 'curly', hairCol: 0x1d1a18, beard: false, glasses: false, skin: 0xb07850, top: 'jacket', topCol: 0x3557c8, inner: 0xf2efe8,
  bottom: 'shorts', bottomCol: 0x8a7a66, shoeCol: 0x2a2421, scarf: null, height: 1.76, build: 1.0 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25,
  extra: { h: 1.5, s1: 0.2, s2: 0.3, s3: 0.3, s4: 0.4, s5: 0.3, s6: 0.8, s7: 0.9 },
  music: { mood: 'storm' },
  hot: ['curved?', 'straight', 'through', 'curve', 'holds.', 'changed?', 'above.', 'whole', 'bends,', 'plank,', 'stretched.', 'hates', 'cracks.',
        'arch', 'bridge,', 'side.', 'rock', 'squeezed,', 'loves', 'squeezed.', 'hold.', '1959,', 'france,', 'malpasset', 'gave', 'way.', 'grip,', 'fréjus.',
        'strong.', 'weight', 'concrete.', 'both:', 'curved,', '200', 'burst?', 'reason.', '1.5', 'guess', 'number!', 'lifts'],
  sfx: (L) => [
    ['h', 0.0, 'creak', 0.4], ['h', 0.02, 'crack', 0.7], ['h', 0.38, 'rumble', 0.6], ['h', 0.42, 'crash', 0.45], ['h', 0.5, 'torrent', 0.55], ['h', 0.6, 'splash', 0.6], ['h', 2.2, 'rumble', 0.4],
    ['s1', 0.0, 'torrent', 0.6], ['s1', L.P('s1', 2, 0) - 0.3, 'whoosh', 0.35], ['s1', L.P('s1', 3, 0), 'creak', 0.3], ['s1', L.P('s1', 4, 0), 'wind', 0.25],
    ['s2', 0.05, 'whoosh', 0.3], ['s2', L.P('s2', 1, 0.2), 'wind', 0.25], ['s2', L.P('s2', 2, 0.3), 'creak', 0.35], ['s2', L.P('s2', 6, 0.1), 'crack', 0.7],
    ['s3', 0.05, 'wind', 0.25], ['s3', L.P('s3', 1, 0.1), 'whoosh', 0.35], ['s3', L.P('s3', 1, 0.9), 'thud', 0.4], ['s3', L.P('s3', 3, 0.3), 'clank', 0.25], ['s3', L.P('s3', 4, 0.2), 'clank', 0.2],
    ['s4', 0.05, 'wind', 0.3], ['s4', L.P('s4', 3, 0.5), 'rumble', 0.7], ['s4', L.P('s4', 4, 0.1), 'crash', 0.45], ['s4', L.P('s4', 4, 0.5), 'torrent', 0.6], ['s4', L.P('s4', 7, 0) - 0.3, 'whoosh', 0.3],
    ['s5', 0.05, 'whoosh', 0.3], ['s5', L.P('s5', 1, 0.3), 'thud', 0.35], ['s5', L.P('s5', 3, 0) - 0.2, 'whoosh', 0.3], ['s5', L.P('s5', 5, 0.3), 'clank', 0.25],
    ['s6', 0.0, 'wind', 0.25], ['s6', L.P('s6', 3, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'wind', 0.2], ['s7', L.P('s7', 2, 0), 'whoosh', 0.25], ['s7', L.P('s7', 3, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s2', 1, 'SOURCES: Practical Engineering · Wikipedia (arch dam)'],
  ['s3', 2, 'SOURCES: PBS Building Big · Practical Engineering'],
  ['s4', 1, 'SOURCES: Wikipedia · damfailures.org · UWE (Malpasset)'],
  ['s4', 7, 'SOURCES: Wikipedia (arch dam) · Practical Engineering'],
  ['s5', 0, 'SOURCES: PBS Building Big · Practical Engineering'],
  ['s5', 3, 'SOURCES: USBR · NPS · ASCE (Hoover Dam)'],
  ['s7', 0, 'SOURCES: Wikipedia · Cornell (Malpasset)'],
];

// ---------- helpers ----------
let K = null, L_ = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// ---------- canyon geometry ----------
const H = 40, RIM = 42, WL = 37.5;                         // crest height, canyon rim, normal lake level
const hw = (y) => 18 + 14 * clamp(y, -2, 44) / 42;          // canyon half-width at height y
const VIEW = v3(36.5, RIM, 46);                              // the viewpoint on the right rim (downstream)

// crack texture (from ep12): rays + rings growing with u
class Crack {
  constructor(w = 512, h = 512, cx = 0.5, cy = 0.55, seed = 5) {
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.u = -1; this.cx = cx * w; this.cy = cy * h;
    this.rays = []; for (let i = 0; i < 10; i++) { const a0 = (i / 10) * Math.PI * 2 + (hash(i, seed) - 0.5) * 0.5; const pts = []; let a = a0, x = 0, y = 0;
      for (let k = 0; k < 8; k++) { a += (hash(i * 9 + k, seed + 1) - 0.5) * 0.7; const L = (26 + 34 * hash(i * 9 + k, seed + 2)); x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]); }
      this.rays.push(pts); }
  }
  set(u) {
    u = clamp(u); if (Math.abs(u - this.u) < 0.004) return; this.u = u; const g = this.g, w = this.cv.width, h = this.cv.height; g.clearRect(0, 0, w, h);
    if (u > 0) { g.lineCap = 'round'; g.lineJoin = 'round';
      const draw = (lw, col) => { g.strokeStyle = col; g.lineWidth = lw;
        this.rays.forEach((pts, i) => { const n = pts.length * clamp(u * (0.8 + 0.4 * hash(i, 5))); g.beginPath(); g.moveTo(this.cx, this.cy);
          for (let k = 0; k < Math.floor(n); k++) g.lineTo(this.cx + pts[k][0], this.cy + pts[k][1]); g.stroke(); }); };
      draw(16, 'rgba(25,20,18,0.85)'); draw(6, 'rgba(60,40,30,0.95)'); }
    this.tex.needsUpdate = true;
  }
}

// DAM: two layers (upstream / downstream half) of instanced blocks, ny rows x nx columns, spanning the canyon at that height.
// st: { c: curve 0..1, th0: crest thickness, thB: base thickness, bow: downstream bulge (m), burst: seconds since burst (<0 none),
//       breach: 'mid' | 'left', colF / colB: THREE.Color for the two layers, split: crack opening at the middle (m) }
class Dam {
  constructor(parent, nx = 26, ny = 11) {
    this.nx = nx; this.ny = ny; this.n = nx * ny * 2;
    this.im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.9 }), this.n);
    this.im.castShadow = this.im.receiveShadow = true; this.im.frustumCulled = false; parent.add(this.im);
    this.o = new THREE.Object3D(); this.col = new THREE.Color();
    for (let i = 0; i < this.n; i++) this.im.setColorAt(i, this.col.set(0xbab4a8));
  }
  // centre-line point (x, z), slope and thickness at row height ym, column param u in [-1, 1]
  geo(st, u, ym) {
    const hwj = hw(ym) + 2.2, S = 0.42 * hwj, c = st.c ?? 0;
    const x = u * hwj; let z = -c * S * (1 - u * u); let dz = (c * S * 2 * u) / hwj;
    const bw = (st.bow || 0) * (0.45 + 0.55 * (1 - ym / H)); z += bw * (1 - u * u); dz += (-bw * 2 * u) / hwj;
    const th = lerp(st.thB ?? 3, st.th0 ?? 3, ym / H);
    return { x, z, dz, th, hwj };
  }
  faceZ(st, u, y, side = -1) {   // z of the upstream (side -1) or downstream (+1) face at (u, y) (approx, ignores slope)
    const g = this.geo(st, u, y); const th0 = st.th0 ?? 3; return g.z + (g.th - th0) / 2 + side * g.th / 2;
  }
  update(st) {
    const { nx, ny } = this; let k = 0; const o = this.o;
    for (let j = 0; j < ny; j++) {
      const y0 = (j * H) / ny, hgt = H / ny, ym = y0 + hgt / 2;
      for (let i = 0; i < nx; i++) {
        const u = ((i + 0.5) / nx) * 2 - 1; const g = this.geo(st, u, ym);
        const len = ((2 * g.hwj) / nx) * Math.sqrt(1 + g.dz * g.dz) * 1.04;
        const nl = Math.sqrt(1 + g.dz * g.dz), Nx = -g.dz / nl, Nz = 1 / nl;     // downstream normal
        const off = (g.th - (st.th0 ?? 3)) / 2;                                    // keep the upstream face flat (gravity-dam wedge grows downstream)
        for (const L of [-1, 1]) {
          let px = g.x + Nx * (off + (L * g.th) / 4), py = ym, pz = g.z + Nz * (off + (L * g.th) / 4);
          let rx = 0, ry = -Math.atan(g.dz), rz = 0, sc = 1;
          if (st.split) { px += Math.sign(u) * st.split * (L > 0 ? 1 : 0.3) * (Math.abs(u) < 0.3 ? 1 : 0.3); }
          const b = st.burst ?? -1;
          if (b >= 0) {
            let inB = false, d = 0;
            if ((st.breach || 'mid') === 'mid') { inB = Math.abs(u) < 0.5 + 0.12 * (1 - ym / H); d = 0.02 + 0.3 * Math.abs(u) / 0.6 + 0.12 * hash(i * 31 + j, 3) + 0.08 * (ym / H); }
            else { inB = u < 0.55; d = 0.05 + 0.9 * ((u + 1) / 1.55) + 0.15 * hash(i * 31 + j, 4) + 0.1 * (ym / H); }
            const a = b - d;
            if (inB && a > 0) {
              const h1 = hash(i * 17 + j * 5 + L, 1), h2 = hash(i * 7 + j * 13 + L, 2), h3 = hash(i + j * 29 + L, 3);
              const vx = (st.breach === 'left' ? 3 : u * 5) + (h1 - 0.5) * 4, vy = 1.5 + 4 * h2, vz = 12 + 11 * h3;
              px += vx * a; pz += vz * a; py += vy * a - 4.9 * a * a;
              if (py < 0.6) { py = 0.6 + 0.3 * h1; }
              rx = a * (1.5 + 3 * h2) * (h1 > 0.5 ? 1 : -1); rz = a * (1 + 2 * h3);
              sc = a > 3 ? Math.max(0, 1 - (a - 3) / 1.2) : 1;
            }
          }
          o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); o.scale.set(len * sc, hgt * 1.02 * sc, (g.th / 2) * 1.02 * sc); o.updateMatrix();
          this.im.setMatrixAt(k, o.matrix);
          this.im.setColorAt(k, L < 0 ? (st.colF || this.col.set(0xbab4a8)) : (st.colB || this.col.set(0xb2ab9f)));
          k++;
        }
      }
    }
    this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true;
  }
}

// stateless water particles: emitters fire blobs on parabolic paths; blobs that reach the canyon floor slide on downstream
class Water {
  constructor(parent, n = 1800) {
    this.im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat(0xeaf6f6, { roughness: 0.35, emissive: 0x6fb8c0, emissiveIntensity: 0.12 }), n);
    this.im.frustumCulled = false; this.im.castShadow = false; parent.add(this.im); this.n = n; this.e = []; this.o = new THREE.Object3D();
  }
  reset() { this.e = []; }
  emit(o) { this.e.push({ x0: -4, x1: 4, y0: 5, y1: 25, z0: 2, vx: 3, vy: [0, 4], vz: [14, 22], rate: 200, size: 1.2, life: 3.2, seed: this.e.length + 1, ...o }); }
  update(t) {
    let k = 0; const o = this.o;
    for (const E of this.e) {
      const nmax = Math.ceil((E.t1 - E.t0) * E.rate);
      for (let i = 0; i < nmax && k < this.n; i++) {
        const tb = E.t0 + i / E.rate, a = t - tb; if (a < 0 || a > E.life) continue;
        const r1 = hash(i, E.seed), r2 = hash(i, E.seed + 10), r3 = hash(i, E.seed + 20), r4 = hash(i, E.seed + 30);
        let x = lerp(E.x0, E.x1, r1) + (r2 - 0.5) * 2 * E.vx * a, y = lerp(E.y0, E.y1, r2) + lerp(E.vy[0], E.vy[1], r3) * a - 4.9 * a * a, z = E.z0 + lerp(E.vz[0], E.vz[1], r4) * a;
        if (y < 0.8) { y = 0.8 + 1.6 * r3; x = clamp(x, -hw(0) + 1.5, hw(0) - 1.5); }
        o.position.set(x, y, z); o.rotation.set(r1 * 6, r2 * 6, a * 2); o.scale.setScalar(E.size * (0.55 + 0.8 * r4) * (1 + a * 0.55)); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix);
      }
    }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
  }
}

function buildCanyon(G) {
  // walls: one mesh per side, grid along z x profile points across
  const prof = (s) => [[hw(-2) - 1, -2], [hw(0), 0], [hw(9), 9], [hw(19), 19], [hw(28), 28], [hw(36), 36], [hw(RIM), RIM], [hw(RIM) + 7, RIM + 0.3], [hw(RIM) + 40, RIM + 1.5], [hw(RIM) + 130, RIM + 3], [520, RIM + 6]];
  const strata = ['#9c4a2e', '#b8603a', '#c97c4a', '#a85636', '#d39a62', '#b96a3e', '#8f4429'].map((c) => new THREE.Color(c)), top = new THREE.Color('#c9a26b'), top2 = new THREE.Color('#b8925c');
  for (const sd of [-1, 1]) {
    const P = prof(sd), NZ = 110, z0 = -900, z1 = 900, pos = [], colA = [], idx = [];
    for (let iz = 0; iz <= NZ; iz++) {
      const z = lerp(z0, z1, iz / NZ);
      P.forEach(([x, y], ip) => {
        const wallPt = ip >= 1 && ip <= 6; const nz = hash(iz * 3 + ip, sd + 7) - 0.5, nz2 = hash(iz * 5 + ip * 3, sd + 9) - 0.5;
        const xx = (x + (wallPt ? nz * 3.2 : nz * 6)) * sd, yy = y + (ip >= 7 ? nz2 * 2.2 : (wallPt && ip < 6 ? nz2 * 1.5 : 0));
        pos.push(xx, yy, z + (ip >= 7 ? nz * 4 : 0));
        let c; if (ip >= 7) c = (hash(iz, ip + sd) > 0.5 ? top : top2); else c = strata[Math.floor((yy + 40 + 3 * Math.sin(z * 0.01)) / 5.5) % strata.length];
        colA.push(c.r, c.g, c.b);
      });
    }
    const np = P.length;
    for (let iz = 0; iz < NZ; iz++) for (let ip = 0; ip < np - 1; ip++) { const a = iz * np + ip, b = a + 1, c = a + np, d = c + 1; if (sd > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colA, 3)); g.setIndex(idx);
    const g2 = g.toNonIndexed(); g2.computeVertexNormals();
    const m = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 })); m.receiveShadow = m.castShadow = true; G.add(m);
  }
  // floor + river
  add(G, new THREE.BoxGeometry(2 * hw(0) + 4, 1, 1800), mat(0xc8a777), 0, -0.5, 0);
  const river = add(G, new THREE.BoxGeometry(7, 0.3, 700), mat(0x3aa3a8, { roughness: 0.3 }), 2, 0.1, 352); river.castShadow = false;
  // shrubs + boulders on the rims and floor
  const sh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat(0x6b7a3a), 360), o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < 360; i++) { const sd = hash(i, 1) > 0.5 ? 1 : -1, x = sd * (hw(RIM) + 6 + 230 * Math.pow(hash(i, 2), 1.5)), z = (hash(i, 3) - 0.5) * 1200;
    if (sd > 0 && Math.abs(z - VIEW.z) < 14 && x < VIEW.x + 14) continue; o.position.set(x, RIM + 1.2 + 1.5 * (Math.abs(x) - hw(RIM)) / 130, z); o.scale.set(1.4 + 2 * hash(i, 4), 0.9 + 1.2 * hash(i, 5), 1.4 + 2 * hash(i, 6)); o.updateMatrix(); sh.setMatrixAt(k++, o.matrix); }
  sh.count = k; sh.castShadow = true; G.add(sh);
  const bo = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat(0x9a5a3a), 80); k = 0;
  for (let i = 0; i < 80; i++) { o.position.set((hash(i, 11) - 0.5) * 2 * (hw(0) - 3), 0.6, 30 + hash(i, 12) * 500); o.scale.setScalar(0.8 + 2.2 * hash(i, 13)); o.rotation.set(hash(i, 14) * 3, hash(i, 15) * 3, 0); o.updateMatrix(); bo.setMatrixAt(k++, o.matrix); }
  bo.castShadow = true; G.add(bo);
  // far mesas on the horizon
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3, r = 900 + 200 * hash(i, 21); const m = add(G, new THREE.CylinderGeometry(70 + 60 * hash(i, 22), 110 + 60 * hash(i, 23), 60 + 50 * hash(i, 24), 7), mat(0xb0623e)); m.position.set(Math.cos(a) * r, RIM + 20, Math.sin(a) * r); m.castShadow = false; }
  // viewpoint: railing on the right rim
  const rail = mat(0x4a4f55), wood = mat(0x8a6a4a);
  for (let i = 0; i < 6; i++) add(G, new THREE.CylinderGeometry(0.06, 0.06, 1.05, 6), rail, VIEW.x - 2.6, RIM + 0.52, VIEW.z - 5 + i * 2);
  add(G, new THREE.BoxGeometry(0.08, 0.08, 10.2), rail, VIEW.x - 2.6, RIM + 1.05, VIEW.z); add(G, new THREE.BoxGeometry(0.06, 0.06, 10.2), rail, VIEW.x - 2.6, RIM + 0.6, VIEW.z);
  add(G, new THREE.BoxGeometry(4.6, 0.25, 11), mat(0xbfa27a), VIEW.x - 0.3, RIM + 0.05, VIEW.z);
  const sign = add(G, new THREE.BoxGeometry(0.1, 0.8, 1.3), wood, VIEW.x + 1.6, RIM + 1.3, VIEW.z + 4.2); add(G, new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), wood, VIEW.x + 1.6, RIM + 0.55, VIEW.z + 4.2);
}

function reservoirShape(st, dam) {   // lake polygon in x-z, ending at the dam's upstream face
  const lvl = st.level ?? WL, s = new THREE.Shape(), hwl = hw(lvl) + 6; const pts = [];
  for (let i = 0; i <= 24; i++) { const u = 1 - (i / 24) * 2; pts.push([u * hwl, dam.faceZ(st, clamp(u, -1, 1), lvl, -1) + 0.6]); }
  s.moveTo(hwl, -880); s.lineTo(hwl, pts[0][1]); pts.forEach(([x, z]) => s.lineTo(x, z)); s.lineTo(-hwl, -880); s.lineTo(hwl, -880);
  // shape y = -z after rotation
  const g = new THREE.ShapeGeometry(s, 4); const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 1]; p[i] = x; p[i + 1] = lvl; p[i + 2] = z; }
  g.computeVertexNormals(); return g;
}

export function setup(L) {
  L.lights(v3(-0.45, 0.85, 0.35), 160); K = {}; L.camera.near = 0.08; L.camera.far = 5000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.far = 1200;
  K.bg = { day: skyTex([[0, '#3f7fc4'], [0.6, '#9cc3e4'], [1, '#f0dcb8']]), night: skyTex([[0, '#070d22'], [0.7, '#16244a'], [1, '#243663']]), gold: skyTex([[0, '#4a6fb0'], [0.55, '#e7a77a'], [1, '#f6d6a0']]) };
  L.scene.fog = new THREE.Fog(0xf0dcb8, 350, 1800);
  const G = new THREE.Group(); L.scene.add(G); K.G = G; buildCanyon(G);
  K.dam = new Dam(G); K.st = {};
  K.lakeM = mat(0x2a9aa3, { roughness: 0.22, metalness: 0.1, side: THREE.DoubleSide }); K.lake = new THREE.Mesh(new THREE.BufferGeometry(), K.lakeM); K.lake.receiveShadow = true; G.add(K.lake);
  K.water = new Water(G);
  K.mist = new Dust(L.scene, 70, 0xf4fbfb);
  K.flood = add(G, new THREE.BoxGeometry(1, 1, 1), mat(0x4fb3b8, { roughness: 0.3 }), 0, 0, 0); K.flood.castShadow = false;
  K.foam = add(G, new THREE.BoxGeometry(1, 1, 1), mat(0xf2fbfb, { roughness: 0.6 }), 0, 0, 0); K.foam.castShadow = false;
  K.crack = new Crack(); K.crackM = new THREE.MeshBasicMaterial({ map: K.crack.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  K.crackP = add(G, new THREE.PlaneGeometry(30, 30), K.crackM, 0, 15, 2); K.crackP.castShadow = false; K.crackP.renderOrder = 3;
  // Malpasset: rock wedge at the left abutment
  K.wedge = add(G, new THREE.DodecahedronGeometry(1, 0), mat(0xc07a50, { emissive: 0x5a2a10, emissiveIntensity: 0.5 }), 0, 0, 0); K.wedge.scale.set(7, 12, 8);
  // arch bridge (voussoir ring) spanning the gorge at crest height: local x along the span, local y = rise
  K.arch = new THREE.Group(); G.add(K.arch); K.archM = mat(0xd8c6a2, { transparent: true, opacity: 1 });
  { const hwA = hw(H) + 2.2, S = 0.42 * hwA, n = 21;
    for (let i = 0; i < n; i++) { const u0 = (i / n) * 2 - 1, u1 = ((i + 1) / n) * 2 - 1, um = (u0 + u1) / 2; const x = um * hwA, y = S * (1 - um * um), dy = (-2 * S * um) / hwA;
      const len = ((u1 - u0) * hwA) * Math.sqrt(1 + dy * dy) * 0.97; const b = add(K.arch, new THREE.BoxGeometry(len, 3.2, 4), K.archM, x, y, 0); b.rotation.z = Math.atan(dy); }
    for (const sd of [-1, 1]) add(K.arch, new THREE.BoxGeometry(4, 5, 5), K.archM, sd * (hwA + 1), -1, 0); }
  // life: boat on the lake, birds over the canyon
  K.boat = boat(0xf1ede3, 0x2f6f8f, 0.7); G.add(K.boat);
  K.birds = new Gulls(L.scene, { n: 7, centre: v3(0, 70, 60), radius: 70, seed: 13 });
  K.birds.list.forEach((g) => g.traverse((o) => { if (o.isMesh) o.material = mat(0x2a2624); }));
  // person + phone
  K.person = new Person(G, { spec: personSpec(PERSON.seed, PERSON.over) });
  const ph = new THREE.Group(); K.person.arms[1].wrist.add(ph); ph.position.set(0, -0.1, 0.03);
  add(ph, new THREE.BoxGeometry(0.075, 0.15, 0.012), mat(0x15181d, { roughness: 0.3 })); add(ph, new THREE.BoxGeometry(0.065, 0.13, 0.002), mat(0x3a6fd8, { emissive: 0x3a6fd8, emissiveIntensity: 0.5 }), 0, 0, 0.007);
  K.phone = ph;
}

// ---------- per-frame state ----------
const C0 = new THREE.Color(0xbab4a8), C0b = new THREE.Color(0xb2ab9f), RED = new THREE.Color(0xe0412e), CY = new THREE.Color(0x4fc3e8), NIGHT = new THREE.Color(0x8d93a6);
function mode(L, m) {   // 'day' | 'night' | 'gold'
  L.scene.background = K.bg[m];
  const F = { day: [0xf0dcb8, 350, 1800], night: [0x1a2850, 200, 1400], gold: [0xf3cf9c, 350, 1800] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { day: [0xeaf2ff, 0x8a5a40, 1.25, 0xfff0d8, 2.5], night: [0x6f84c8, 0x1a1a2a, 0.75, 0xa8c0ff, 0.9], gold: [0xffe2c4, 0x7a4a3a, 1.2, 0xffc890, 2.4] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.water.reset(); K.mist.reset(); K.flood.visible = false; K.foam.visible = false; K.crackP.visible = false; K.crack.set(0); K.wedge.visible = false; K.arch.visible = false; K.archM.opacity = 1;
  K.person.root.visible = true; K.dam.im.visible = true; K.lake.visible = true; K.boat.visible = true; K.birds.visible = m !== 'night';
  K.lakeM.color.set(m === 'night' ? 0x1d4a66 : 0x2a9aa3); K.flood.material.color.set(0x4fb3b8);
}
function setDam(st) {
  K.st = st; K.dam.update(st);
  const key = [st.c, st.th0, st.thB, st.bow, st.level].map((x) => (x ?? 0).toFixed(3)).join(',');
  if (key !== K.lakeKey) { K.lake.geometry.dispose(); K.lake.geometry = reservoirShape(st, K.dam); K.lakeKey = key; }
}
function flood(t, tb, maxLen = 520, hgt = 5, foam = false) {   // flood sheet on the canyon floor downstream of the dam
  const a = t - tb; if (a <= 0.25) { K.flood.visible = false; return; }
  const len = Math.min(maxLen, 26 * (a - 0.25)), h = hgt * seg(a, 0.25, 2.2); K.flood.visible = true;
  K.flood.scale.set(2 * hw(0) + 1, Math.max(0.1, h), len); K.flood.position.set(0, h / 2, 2 + len / 2);
  K.foam.visible = foam && len < maxLen; K.foam.scale.set(2 * hw(0) + 1, h + 1.2, 7); K.foam.position.set(0, (h + 1.2) / 2, 2 + len);
}
function burstWater(tb, lvl = WL, opts = {}) {   // jets from the breach after a mid burst at tb
  K.water.emit({ t0: tb + 0.05, t1: tb + 6, rate: 260, x0: -12, x1: 12, y0: 2, y1: Math.min(lvl - 2, 30), z0: 3, vx: 2.5, vy: [0, 5], vz: [16, 26], size: 1.5, life: 2.8, ...opts });
}
function life(L, t, cam = true, off = 0) {   // t = simulation time (water, mist); off shifts only the background life
  const tl = t + off;
  K.boat.position.set(-8 + 0.6 * tl, WL + 0.1 + 0.15 * Math.sin(tl * 1.3), -150 + 0.8 * tl); K.boat.rotation.set(0.02 * Math.sin(tl * 1.1), 0.6, 0.02 * Math.sin(tl * 0.9));
  K.birds.update(tl + 20, cam ? L.camera : null); K.water.update(t); K.mist.update(t);
}
function cam(L, E, T, fov = 50) { L.camera.up.set(0, 1, 0); L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.45, 0.85, 0.35).multiplyScalar(400)); }
// the person at the viewpoint railing, facing away from the dam (selfie) or towards it
const DAMC = v3(0, 24, 0);
function stand(t, st = {}) {
  const p = K.person; const pos = st.pos || v3(VIEW.x - 1.2, RIM + 0.18, VIEW.z - 1.5);
  p.update(t, { pos, yaw: st.yaw ?? 0, ...st });
}
const PP = v3(VIEW.x - 1.2, RIM + 0.18, VIEW.z - 1.5);
const DD = v3(PP.x - DAMC.x, 0, PP.z - DAMC.z).normalize(), SD = v3(DD.z, 0, -DD.x);   // away from the dam, and sideways
const SELFIE_E = PP.clone().addScaledVector(DD, 4.6).addScaledVector(SD, -0.85).add(v3(0, 4.4, 0));
const SELFIE_YAW = Math.atan2(SELFIE_E.x - PP.x, SELFIE_E.z - PP.z);   // faces the camera (his back to the dam)
function selfieCam(L, t, dolly = 0, jolt = 0) {   // camera beyond him, looking past him at the dam: he sits right of centre, the dam left/centre
  const E = SELFIE_E.clone().addScaledVector(DD, -dolly).add(v3(0, jolt, 0));
  cam(L, E, v3(0, 12, -2), 52);
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why are giant dams', 540, 245, 80, '#ffffff', a); L.text('CURVED?', 540, 385, 132, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function glow(L, p, r, a, col = '111,211,255') { if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${col},${0.75 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }
function pushArrows(L, st, a, y = WL - 1, n = 7, len = 12, col = '#ff8a3d') {   // water push, normal to the upstream face
  if (a <= 0) return;
  for (let i = 0; i < n; i++) { const u = lerp(-0.8, 0.8, i / (n - 1)); const g = K.dam.geo(st, u, y); const nl = Math.sqrt(1 + g.dz * g.dz), Nx = -g.dz / nl, Nz = 1 / nl;
    const zf = K.dam.faceZ(st, u, y, -1); const B = v3(g.x - Nx * 1.5, y, zf - Nz * 1.5), A = v3(g.x - Nx * (1.5 + len), y, zf - Nz * (1.5 + len));
    const pa = L.project(A), pb = L.project(B); if (pa && pb) L.arrow(pa[0], pa[1], pb[0], pb[1], col, a, 12); }
}
function flowArrows(L, st, t, a, y = H - 1) {   // the push running round the arch into the rock, both halves
  if (a <= 0) return; const c = L.ctx;
  for (const sd of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const u = sd * (i / 16) * 0.98; const g = K.dam.geo(st, u, y); pts.push(L.project(v3(g.x, y + 1.5, g.z + (st.th0 ?? 3) * 0.0))); }
    const ge = K.dam.geo(st, sd * 0.98, y); pts.push(L.project(v3(ge.x + sd * 9, y + 1.5, ge.z + 4)));
    if (pts.some((p) => !p)) continue;
    c.save(); c.globalAlpha = a; c.strokeStyle = '#6fd3ff'; c.lineWidth = 14; c.lineCap = 'round'; c.setLineDash([34, 22]); c.lineDashOffset = -t * 120;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.forEach((p) => c.lineTo(p[0], p[1])); c.stroke(); c.restore();
    const p1 = pts[pts.length - 2], p2 = pts[pts.length - 1]; L.arrow(p1[0], p1[1], p2[0], p2[1], '#6fd3ff', a, 14);
  }
}
function dimLine(L, A, B, s, a, col = '#ffd23f') { const pa = L.project(A), pb = L.project(B); if (!pa || !pb || a <= 0) return; const c = L.ctx;
  c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke();
  const an = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) + Math.PI / 2; for (const p of [pa, pb]) { c.beginPath(); c.moveTo(p[0] + Math.cos(an) * 22, p[1] + Math.sin(an) * 22); c.lineTo(p[0] - Math.cos(an) * 22, p[1] - Math.sin(an) * 22); c.stroke(); }
  c.restore(); L.tag(s, 540, Math.min(pa[1], pb[1]) - 60, 44, col, a); }

// ---------- states ----------
const THIN = { th0: 2.6, thB: 3.4 };
const CURVED = { c: 1, ...THIN };
const HOOK_TB = 0.4;   // burst time in the hook
function hookDam(t) {   // straight, cracked from frame 0, bursts at HOOK_TB
  const bow = 1.4 + 0.5 * seg(t, 0, HOOK_TB);
  setDam({ c: 0, ...THIN, bow, burst: t >= HOOK_TB ? t - HOOK_TB : -1, level: WL - 5 * seg(t, HOOK_TB + 0.3, HOOK_TB + 6), colF: C0, colB: C0b });
  K.crackP.visible = t < HOOK_TB + 0.12; K.crack.set(0.55 + 0.45 * seg(t, 0, HOOK_TB)); K.crackP.position.set(0, 14, K.dam.faceZ(K.st, 0, 14, 1) + 0.3);
  // frame-0 jets through the crack, then the full breach
  K.water.emit({ t0: -1.2, t1: HOOK_TB + 0.1, rate: 55, x0: -4, x1: 4, y0: 8, y1: 20, z0: 2.5, vx: 2, vy: [1, 4], vz: [10, 15], size: 0.8, life: 1.8, seed: 3 });
  burstWater(HOOK_TB);
  flood(t, HOOK_TB);
  K.mist.emit(v3(0, 4, 26), HOOK_TB + 0.4, HOOK_TB + 6, 10, 9); K.mist.emit(v3(18, 30, 36), HOOK_TB + 0.6, HOOK_TB + 6, 6, 3.5);
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: selfie at the rim; the straight dam behind him is cracked and spurting at frame 0, bursts at 0.4 s; he startles
    mode(L, 'day'); L_ = L; hookDam(t);
    const r = t - HOOK_TB;
    const react = r < 0.05 ? { kind: 'point', u: 1 } : { kind: 'handsHead', u: seg(r, 0.05, 0.45) };
    stand(t, { yaw: SELFIE_YAW, expr: r < 0.05 ? 'happy' : (r < 1.6 ? 'shock' : 'worried'), react, look: r < 0.12 ? [0, 0] : [lerp(0, -0.9, seg(r, 0.12, 0.5)), 0.05] });
    K.phone.visible = true;
    const jolt = r > 0 ? 0.05 * Math.exp(-r * 3) * Math.sin(r * 40) : 0;
    selfieCam(L, t, 0.25 * seg(t, 0.6, T), jolt);
    life(L, t, true, 5);
    return (L) => {
      title(L);
      pop(L, 'CRACK!', 330, 560, 0.0, t, '#ffd23f', 92, 0.45);
      pop(L, 'BOOM!', 330, 600, HOOK_TB, t, '#ffd23f', 110, 1.3);
      small(L, 'SIMULATION: A STRAIGHT WALL', 540, 1360, seg(t, 0.0, 0.2));
    };
  },
  s1(L, t, T) {  // wide crane over the burst -> rewind: the same wall curved holds -> he squints at it
    L_ = L; const p2 = L.P('s1', 2, 0) - 0.15, p4 = L.P('s1', 4, 0) - 0.1;
    if (t < p2) {
      mode(L, 'day'); const tt = t + 1.4; hookDam(tt); stand(tt, { yaw: SELFIE_YAW - 0.9, expr: 'shock', react: { kind: 'handsHead', u: 1 } }); K.phone.visible = true;
      const u = seg(t, 0, p2); cam(L, v3(lerp(-30, -55, u), lerp(70, 95, u), lerp(120, 150, u)), v3(0, 14, 20), 50); life(L, tt, true, 5);
      return (L) => { L.tag('STRAIGHT WALL', 540, 330, 60, '#ff8a3d', seg(t, 0.1, 0.4)); mark(L, 870, 470, false, seg(t, 0.3, 0.6), 0.9); small(L, 'SIMULATION', 540, 1360, 1); };
    }
    mode(L, 'day');
    if (t < p4) {   // curve the same wall: morph straight -> arch, water pressing, it holds
      const u = seg(t, p2, p2 + 1.2); setDam({ ...THIN, c: u, bow: 0.9 * (1 - u), colF: C0, colB: C0b, level: WL });
      stand(t, { yaw: SELFIE_YAW - 2.6, expr: 'calm' }); K.phone.visible = false;
      const v = seg(t, p2, p4); cam(L, v3(lerp(-40, -20, v), lerp(85, 95, v), lerp(110, 100, v)), v3(0, 18, -4), 50); life(L, t);
      return (L) => {
        L.tag('SAME WALL, CURVED', 540, 330, 60, '#6fd3ff', seg(t, p2 + 0.1, p2 + 0.4));
        pushArrows(L, K.st, seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.3)), WL - 2, 7, 14);
        const a = seg(t, L.P('s1', 3, 0.3), L.P('s1', 3, 0.6)); L.stamp('HOLDS', 540, 470, '#5fe08a', a, 80); mark(L, 870, 470, true, a, 0.9);
        small(L, 'SIMULATION', 540, 1360, 1);
      };
    }
    // "So what changed?" he stands at the railing looking at the curved dam, squinting
    setDam({ ...CURVED, colF: C0, colB: C0b, level: WL });
    stand(t, { yaw: SELFIE_YAW + Math.PI, expr: 'squint', react: { kind: 'squint', u: seg(t, p4, p4 + 0.5) }, look: [0, -0.15] }); K.phone.visible = false;
    const v = seg(t, p4, T);
    cam(L, PP.clone().addScaledVector(DD, lerp(3.4, 4.0, v)).addScaledVector(SD, 0.6).add(v3(0, 3.0, 0)), v3(0, 18, -4), 52); life(L, t);
    return (L) => { L.text('WHAT CHANGED?', 540, 330, 86, '#ffd23f', seg(t, p4 + 0.1, p4 + 0.35)); };
  },
  s2(L, t, T) {  // plan view: water pushes on the whole wall; straight wall bends like a plank; back stretched (red); cracks
    mode(L, 'day'); L_ = L; K.person.root.visible = false; K.boat.visible = false;
    const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p4 = L.P('s2', 4, 0), p6 = L.P('s2', 6, 0);
    const bend = seg(t, p2, p2 + 1.4), stretch = seg(t, p4, p4 + 0.6);
    const colB = C0b.clone().lerp(RED, stretch * (0.75 + 0.25 * Math.sin(t * 7))), colF = C0.clone().lerp(CY, 0.5 * stretch);
    setDam({ c: 0, th0: 3.4, thB: 3.4, bow: 4.5 * bend + 0.6 * seg(t, p6, p6 + 0.3), split: 0.7 * seg(t, p6, p6 + 0.25), colF, colB, level: WL });
    const u = seg(t, 0, T);
    cam(L, v3(lerp(6, 2, u), lerp(190, 170, u), lerp(52, 40, u)), v3(0, 30, -2), 50); life(L, t, false);
    return (L) => {
      L.tag('VIEW FROM ABOVE', 540, 330, 54, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.2, p1)));
      L.tag('LAKE', 540, 520, 46, '#bfefff', seg(t, 0.2, 0.5)); L.tag('DOWNSTREAM', 540, 1240, 38, '#f0dcb8', seg(t, 0.2, 0.5));
      pushArrows(L, K.st, seg(t, p1, p1 + 0.3), H - 1, 7, 14);
      L.stamp('THE WHOLE WALL', 540, 330, '#ff8a3d', seg(t, p1 + 0.1, p1 + 0.4) * (1 - seg(t, p2 - 0.2, p2)), 70);
      L.stamp('BENDS LIKE A PLANK', 540, 330, '#ffd23f', seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.2, p4)), 64);
      const bk = L.project(v3(0, H, K.dam.faceZ(K.st, 0, H, 1) + 3));
      if (bk) L.tag('STRETCHED', bk[0], bk[1] + 110, 52, '#ff6a5a', stretch);
      L.stamp('CONCRETE HATES THAT', 540, 330, '#ff6a5a', seg(t, L.P('s2', 5, 0), L.P('s2', 5, 0.3)) * (1 - seg(t, p6 - 0.1, p6)), 62);
      if (bk) pop(L, 'CRACK!', bk[0], bk[1] - 40, p6 + 0.05, t, '#ffd23f', 100, 1.4);
      small(L, 'SCHEMATIC · BEND EXAGGERATED', 540, 1360, 1);
    };
  },
  s3(L, t, T) {  // an arch bridge stands over the gorge -> tips onto its side -> becomes the curved dam; flow round the arch into the rock; all squeezed
    mode(L, 'day'); L_ = L; K.person.root.visible = false;
    const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0);
    const tip = seg(t, p1 + 0.1, p1 + 1.3), damIn = seg(t, p1 + 1.2, p2 + 0.3);
    K.arch.visible = damIn < 1; K.arch.position.set(0, H + 1.6 - 1.6 * tip, 0); K.arch.rotation.set(-Math.PI / 2 * tip, 0, 0); K.archM.opacity = 1 - damIn; K.archM.transparent = damIn > 0;
    const sq = seg(t, p4, p4 + 0.5);
    setDam({ ...CURVED, th0: 3.4, thB: 3.4, colF: C0.clone().lerp(CY, sq), colB: C0b.clone().lerp(CY, sq), level: WL });
    K.dam.im.visible = damIn > 0; K.lake.visible = damIn > 0.25;
    // camera: oblique from downstream (bridge reads as a bridge) -> rises to the plan view
    const v = seg(t, p1 + 0.2, p2 + 0.4);
    cam(L, v3(lerp(-10, 2, v), lerp(62, 180, v), lerp(110, 46, v)), v3(0, lerp(36, 30, v), lerp(0, -6, v)), 50); life(L, t, false);
    return (L) => {
      L.tag('AN ARCH BRIDGE', 540, 330, 60, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, p1 - 0.1, p1)));
      L.stamp('TIP IT ON ITS SIDE', 540, 330, '#ffd23f', seg(t, p1, p1 + 0.3) * (1 - seg(t, p2 - 0.2, p2)), 66);
      pushArrows(L, K.st, seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.2, p4)), H - 1, 7, 14);
      flowArrows(L, K.st, t, seg(t, p2 + 0.4, p2 + 0.8));
      const ra = seg(t, p3, p3 + 0.3);
      for (const sd of [-1, 1]) { const g = K.dam.geo(K.st, sd, H - 1); const p = L.project(v3(g.x + sd * 9, H, g.z + 4)); glow(L, p, 120 * (1 + 0.1 * Math.sin(t * 8)), ra, '255,138,61'); }
      L.tag('INTO THE ROCK', 540, 330, 60, '#ff8a3d', ra * (1 - seg(t, p4 - 0.2, p4)));
      L.stamp('ALL SQUEEZED', 540, 330, '#6fd3ff', sq, 76);
      mark(L, 870, 470, true, seg(t, p5, p5 + 0.3), 0.9);
      if (t > p2) small(L, 'SCHEMATIC', 540, 1360, 1);
    };
  },
  s4(L, t, T) {  // Malpasset 1959 (night, schematic, no people): rock under one side slides, arch breaks from that side, flood towards Fréjus -> strong rock only
    L_ = L; const p1 = L.P('s4', 1, 0), p3 = L.P('s4', 3, 0), p4 = L.P('s4', 4, 0), p5 = L.P('s4', 5, 0), p6 = L.P('s4', 6, 0), p7 = L.P('s4', 7, 0) - 0.15;
    if (t >= p7) {   // back to day: strong rock walls glow
      mode(L, 'day'); K.person.root.visible = false; setDam({ ...CURVED, colF: C0, colB: C0b, level: WL });
      const u = seg(t, p7, T); cam(L, v3(lerp(-70, -50, u), lerp(60, 70, u), lerp(70, 90, u)), v3(0, 20, -4), 50); life(L, t);
      return (L) => { for (const sd of [-1, 1]) glow(L, L.project(v3(sd * (hw(20) + 4), 20, 0)), 170, seg(t, p7 + 0.3, p7 + 0.7) * (0.85 + 0.15 * Math.sin(t * 6)), '255,138,61');
        L.stamp('STRONG ROCK ONLY', 540, 330, '#5fe08a', seg(t, p7 + 0.2, p7 + 0.5), 72); };
    }
    mode(L, 'night'); K.person.root.visible = false; K.boat.visible = false;
    const tb = p3 + 1.0;   // the rock goes, then the arch
    const ws = seg(t, p3 + 0.3, p3 + 1.6);
    K.wedge.visible = true; K.wedge.position.set(-hw(16) - 1.5 + 4 * ws, 16 - 6 * ws * ws, 2 + 16 * ws); K.wedge.rotation.set(0.9 * ws, 0.3, -0.6 * ws);
    setDam({ c: 1, th0: 1.2, thB: 3.0, burst: t >= tb ? t - tb : -1, breach: 'left', colF: NIGHT, colB: NIGHT, level: WL - 8 * seg(t, tb + 0.4, tb + 5) });
    if (t >= tb - 0.1) { K.water.emit({ t0: tb + 0.2, t1: tb + 9, rate: 230, x0: -22, x1: 10, y0: 2, y1: 28, z0: -2, vx: 3, vy: [0, 4], vz: [14, 24], size: 1.5, life: 3.0, seed: 7 }); flood(t, tb, 700, 6, true); K.mist.emit(v3(-6, 4, 24), tb + 0.6, tb + 9, 8, 8); }
    K.lakeM.color.set(0x1d4a66); K.flood.material.color.set(0x3a7f9a);
    let E, Tg; if (t < p5) { const u = seg(t, 0, p5); E = v3(lerp(80, 62, u), lerp(70, 62, u), lerp(80, 95, u)); Tg = v3(-6, 18, 6); }
    else { const u = seg(t, p5, p5 + 2.5); E = v3(lerp(62, 25, u), lerp(62, 150, u), lerp(95, -60, u)); Tg = v3(0, 0, lerp(6, 230, u)); }
    cam(L, E, Tg, 50); life(L, t);
    return (L) => {
      const c1 = seg(t, p1, p1 + 0.3) * (1 - seg(t, p5 - 0.2, p5));
      L.tag('2 DECEMBER 1959', 540, 330, 58, '#ffffff', c1); L.tag('MALPASSET DAM, FRANCE', 540, 420, 44, '#bcd0ff', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3)) * (1 - seg(t, p5 - 0.2, p5)));
      L.tag('A THIN ARCH DAM', 540, 500, 36, '#bcd0ff', seg(t, L.P('s4', 2, 0.4), L.P('s4', 2, 0.8)) * (1 - seg(t, p3 + 0.2, p3 + 0.5)));
      const wp = L.project(v3(-hw(16) - 2, 18, 4)); const aW = seg(t, p3 + 0.2, p3 + 0.5) * (1 - seg(t, p4 + 0.5, p4 + 0.8));
      if (wp) { L.arrow(wp[0] - 10, wp[1] - 230, wp[0], wp[1] - 70, '#ff8a3d', aW, 12); L.tag('THE ROCK GAVE WAY', 540, 500, 44, '#ff8a3d', aW); }
      const fz = Math.min(700, 26 * Math.max(0, t - tb - 0.25)); const fp = L.project(v3(0, 6, 260));
      if (fp) L.tag('↓ TOWARDS FRÉJUS', fp[0], fp[1] - 40, 40, '#ffffff', seg(t, p5 + 0.6, p5 + 1.0) * (1 - seg(t, p6 + 0.6, p6 + 1)));
      const m = seg(t, p6, p6 + 0.4); panel(L, 120, 560, 840, 150, m * 0.95); L.text('MORE THAN 400 LIVES LOST', 540, 655, 52, '#ffffff', m);
      small(L, 'SCHEMATIC · NO PEOPLE SHOWN', 540, 1360, 1);
    };
  },
  s5(L, t, T) {  // straight gravity dam = huge wedge (holds by weight) -> Hoover-style arch + weight, 200 m base
    mode(L, 'day'); L_ = L; K.person.root.visible = false;
    const p3 = L.P('s5', 3, 0) - 0.1, p5 = L.P('s5', 5, 0);
    if (t < p3) {
      const g = seg(t, 0.1, 1.2); setDam({ c: 0, th0: 3.4, thB: lerp(3.4, 36, g), colF: C0, colB: C0b, level: WL });
      const u = seg(t, 0, p3); cam(L, v3(lerp(14, 8, u), lerp(52, 58, u), lerp(125, 135, u)), v3(0, 12, 10), 50); life(L, t);
      return (L) => {
        L.tag('STRAIGHT DAM', 540, 330, 60, '#ffffff', seg(t, 0.05, 0.3));
        L.stamp('HOLDS BY WEIGHT', 540, 450, '#ffd23f', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.3)), 64);
        const A = v3(0, 1, K.dam.faceZ(K.st, 0, 1, -1)), B = v3(0, 1, K.dam.faceZ(K.st, 0, 1, 1)); dimLine(L, A, B, 'FAR MORE CONCRETE', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.3)), '#ff8a3d');
        small(L, 'SCHEMATIC', 540, 1360, 1);
      };
    }
    const u = seg(t, p3, p3 + 1.2); setDam({ c: u, th0: 3.4, thB: 36, colF: C0, colB: C0b, level: WL });
    const v = seg(t, p3, T); const ang = lerp(0.55, 0.95, v);
    cam(L, v3(lerp(8, -8, v), lerp(58, 64, v), lerp(135, 130, v)), v3(0, 12, 8), 50); life(L, t);
    return (L) => {
      L.tag('HOOVER DAM-STYLE: BOTH', 540, 330, 54, '#ffffff', seg(t, p3 + 0.1, p3 + 0.4));
      L.stamp('CURVED', 300, 450, '#6fd3ff', seg(t, L.P('s5', 4, 0), L.P('s5', 4, 0.3)), 60);
      L.stamp('+ HEAVY', 760, 450, '#ffd23f', seg(t, p5, p5 + 0.3), 60);
      const A = v3(0, 1, K.dam.faceZ(K.st, 0, 1, -1)), B = v3(0, 1, K.dam.faceZ(K.st, 0, 1, 1)); dimLine(L, A, B, '200 m THICK AT THE BASE', seg(t, p5 + 0.2, p5 + 0.5));
      small(L, 'SCHEMATIC · NOT THE REAL DAM', 540, 1360, 1);
    };
  },
  s6(L, t, T) {  // callback: same selfie, curved thin wall holds; thumbs up; logo slam
    mode(L, 'day'); L_ = L; setDam({ ...CURVED, colF: C0, colB: C0b, level: WL });
    const p1 = L.P('s6', 1, 0), p3 = L.P('s6', 3, 0);
    stand(t, { yaw: SELFIE_YAW, expr: t > p1 ? 'happy' : 'calm', react: t < p3 ? { kind: 'point', u: 1 } : { kind: 'thumbsUp', u: seg(t, p3, p3 + 0.4) } });
    K.phone.visible = t < p3 + 0.2; selfieCam(L, t, 0.3 * seg(t, 0, T)); life(L, t, true, 8);
    return (L) => {
      L.text('REMEMBER THAT BURST?', 540, 330, 66, COL.accent, seg(t, 0, 0.2) * (1 - seg(t, p1 - 0.2, p1)));
      L.tag('CURVED: IT HOLDS', 540, 330, 60, '#5fe08a', seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.1, p3)));
      mark(L, 300, 470, true, seg(t, p1 + 0.2, p1 + 0.5) * (1 - seg(t, p3 - 0.1, p3)), 0.9);
      L.logoSlam(L.P('s6', 3, 0.5), t, 330, 620, 420);
    };
  },
  s7(L, t, T) {  // golden hour orbit: Malpasset 1.5 m top; guess Hoover's top; comment; NEXT lifts
    mode(L, 'gold'); L_ = L; K.person.root.visible = false; setDam({ ...CURVED, colF: C0, colB: C0b, level: WL });
    const p1 = L.P('s7', 1, 0), p2 = L.P('s7', 2, 0), p3 = L.P('s7', 3, 0) - 0.1;
    const u = seg(t, 0, T);
    cam(L, v3(lerp(-12, 10, u), lerp(52, 57, u), lerp(125, 112, u)), v3(0, 20, 0), 50); life(L, t);
    return (L) => {
      const a0 = seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.2, p1));
      panel(L, 140, 250, 800, 230, a0); L.text('MALPASSET', 540, 335, 60, '#ffffff', a0); L.text('TOP: JUST 1.5 m', 540, 430, 56, '#ffd23f', a0);
      const q = seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 120, 250, 840, 300, q); L.text('HOOVER DAM TOP:', 540, 340, 62, '#ffffff', q); L.text('? m', 540, 440, 84, '#ffd23f', q * (0.9 + 0.1 * Math.sin(t * 6)));
      L.tag('GUESS · COMMENT A NUMBER ↓', 540, 640, 44, '#ffd23f', seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.2, p3)));
      L.tag("NEXT: WHY DON'T LIFTS FALL?", 540, 330, 48, COL.accent, seg(t, p3, p3 + 0.4));
    };
  },
};
