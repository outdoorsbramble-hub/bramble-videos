// ep21 low-poly: Why do bullet trains have such long noses?
// No person (owner 24 Dec default). Three new sets, unlike ep18-ep20 (crash hall, sky + cabin, kitchen counter):
//  VALLEY  - a Japanese-style rural valley: a tunnel portal in a forested mountain, a white bullet train, a village of tiled-roof houses, paddy fields.
//  CUT     - the same kind of mountain sliced open like a cake, so the tunnel is visible side-on: the pressure wave races ahead of the nose.
//  POND    - a reed pond with a low-poly kingfisher on a branch (the bird is scaled up 10x so the whole set is in metres).
// Hook: frame 0 = the tunnel BOOM already blasting out of the portal (shock dome, dust, trees whipped, birds scatter, houses rattle) BEFORE the train,
// which bursts out ~2 s later. Real phenomenon (tunnel boom / micro-pressure wave), shown schematically, no people.
// Facts (sources.md): tunnel boom = compression wave pushed ahead of the nose, travels at the speed of sound and bursts out of the far portal
// (jrpass.com; Trellis/GreenBiz; Gigazine; Wikipedia Tunnel boom); heard up to ~400 m away (jrpass; Trellis); the boom depends on the pressure
// GRADIENT (how sudden), shaped by the nose (RTRI Quarterly Report 64(2); Wikipedia); Eiji Nakatsu, engineer and birdwatcher, kingfisher dives with
// little splash (jrpass; Trellis; Gigazine); 500 Series, March 1997, 300 km/h (Wikipedia 500 Series; Trellis; Gigazine); ~10% faster and ~15% less
// energy (Gigazine; Wikipedia; jrpass "15% more efficient").
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { mountains, Clouds, Dust } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], lead: 0.1, tail: 0.25, epno: 21,
  extra: { h: 0.35, s1: 0.5, s2: 0.4, s3: 0.25, s4: 0.4, s5: 0.4, s6: 0.4, s7: 0.6, s8: 0.9, s9: 1.0 },
  music: { mood: 'wonder' },
  hot: ['long', 'noses?', 'boom!', 'tunnel,', 'before', 'faster,', '400', 'metres', 'piston.', 'pressure', 'wave,', 'speed', 'sound,', 'bursts', 'weird',
        'how', 'suddenly.', 'blunt', 'slams', 'once.', 'birdwatcher.', 'kingfisher', 'barely', 'splash,', 'pointed', 'beak.', '1997:', '500', 'series,', '300',
        'km/h.', 'squeezes', 'bit', 'weaker.', 'faster,', 'less', 'power.', 'slam.', 'gentle', 'squeeze.', 'looks.', 'reason.', 'denser', 'number!',
        'next:', 'skyscraper', 'stilts?'],
  sfx: (L) => {
    const r = [];
    r.push(['h', 0, 'boom', 1.0], ['h', 0.05, 'thud', 0.5], ['h', 1.5, 'boom', 0.4]);
    r.push(['s1', 0.02, 'boom', 0.55], ['s1', S1TRAIN - 0.75, 'rush', 1.0]);
    r.push(['s2', 0.0, 'rush', 0.9], ['s2', S2BOOM, 'boom', 0.85], ['s2', S2BOOM + 2.2, 'boom', 0.25]);
    r.push(['s3', 0.3, 'roll', 0.25], ['s3', S3IN - 0.1, 'thud', 0.35], ['s3', L.P('s3', 3, 0) - 0.1, 'whoosh', 0.35], ['s3', S3OUT, 'boom', 0.9]);
    r.push(['s4', 0.2, 'roll', 0.2], ['s4', S4IN, 'thud', 0.6], ['s4', L.P('s4', 3, 0.3), 'boom', 0.5]);
    r.push(['s5', 0.2, 'whoosh', 0.15], ['s5', S5DIVE, 'whoosh', 0.3], ['s5', S5DIVE + 0.62, 'splash', 0.18], ['s5', S5STONE + 0.52, 'splash', 0.8]);
    r.push(['s6', 0.25, 'whoosh', 0.2], ['s6', L.P('s6', 4, 0) - 0.2, 'whoosh', 0.3], ['s6', S6OUT, 'wind', 0.3], ['s6', L.P('s6', 6, 0) - 0.3, 'rush', 0.8]);
    r.push(['s7', S7A, 'boom', 1.0], ['s7', S7B, 'wind', 0.35]);
    r.push(['s8', 0.3, 'rush', 0.6], ['s8', L.P('s8', 1, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s9', 0.2, 'splash', 0.08], ['s9', L.P('s9', 3, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 1, 'SOURCES: JRPass · Trellis (GreenBiz)'],
  ['s3', 2, 'SOURCES: Wikipedia · Gigazine · JRPass'],
  ['s4', 1, 'SOURCES: RTRI Quarterly Report · Wikipedia'],
  ['s5', 1, 'SOURCES: JRPass · Trellis · Gigazine'],
  ['s6', 1, 'SOURCES: Wikipedia · Trellis · Gigazine'],
];

// ---------- timeline constants (scene-relative seconds; set in setup from the voice timing) ----------
let S1TRAIN = 2.2, S2BOOM = 2.0, S3IN = 2.6, S3OUT = 7.0, S4IN = 4.3, S5DIVE = 3.6, S5STONE = 5.6, S6OUT = 10.0, S7A = 0.6, S7B = 2.9;
const PX = -30;                       // VALLEY: x of the tunnel's exit portal face (trains run +x)
const CUT = v3(6000, 0, 0), POND = v3(-6000, 0, 0);
const TUN = 125;                      // CUT: tunnel runs x -TUN..TUN (local), interior y 0..9.5, z -4.5..4.5 (front cut at z=+4.5)

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }

// ---------- the bullet train: one mesher for the nose (morphs blunt -> beak) and the cars ----------
// Cross-section = superellipse (half width A, half height B) in the (z, y) plane; the train points +x, local y = 0 is the rail top.
const A = 1.7, B = 1.8, CY = 2.6, NE = 3.2, M = 40;
const C_WHITE = new THREE.Color(0xf3f5f6), C_BLUE = new THREE.Color(0x1f5fbf), C_WIN = new THREE.Color(0x18222e), C_SKIRT = new THREE.Color(0x8b939a);
function prof(k) { const th = (k / M) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / NE), Math.sign(s) * Math.pow(Math.abs(s), 2 / NE)]; }
const PROF = Array.from({ length: M }, (_, k) => prof(k));    // [zn, yn] in -1..1
// rings: [{x, s, cy, sy, nose (0..1 position along nose or -1 for a car)}]
function tubeGeom(rings, cockpit) {
  const pos = [], col = [], idx = [];
  rings.forEach((r) => {
    for (let k = 0; k < M; k++) {
      const [zn, yn] = PROF[k]; pos.push(r.x, r.cy + r.s * r.sy * B * yn, r.s * A * zn);
      let c = C_WHITE;
      if (yn < -0.84) c = C_SKIRT; else if (yn > -0.52 && yn < -0.34) c = C_BLUE;
      else if (r.nose < 0 && yn > 0.16 && yn < 0.46 && Math.abs(zn) > 0.72) c = C_WIN;
      else if (r.nose >= 0 && r.nose > cockpit[0] && r.nose < cockpit[1] && yn > 0.3) c = C_WIN;
      col.push(c.r, c.g, c.b);
    }
  });
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < M; k++) {
    const a = i * M + k, b = i * M + ((k + 1) % M), c = (i + 1) * M + k, d = (i + 1) * M + ((k + 1) % M);
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
function capGeom(x, sgn) {   // flat end cap of a car (rear of the last car)
  const pos = [];
  for (let k = 0; k < M; k++) { const [z0, y0] = PROF[k], [z1, y1] = PROF[(k + 1) % M];
    if (sgn > 0) pos.push(x, CY, 0, x, CY + B * y1, A * z1, x, CY + B * y0, A * z0); else pos.push(x, CY, 0, x, CY + B * y0, A * z0, x, CY + B * y1, A * z1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const CAR = 24, GAP = 0.9;
class Train {
  constructor(parent, cars = 4) {
    this.g = new THREE.Group(); parent.add(this.g);
    this.m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.4, metalness: 0.15, side: THREE.DoubleSide });
    this.nose = new THREE.Mesh(new THREE.BufferGeometry(), this.m); this.nose.castShadow = true; this.g.add(this.nose);
    this.body = new THREE.Group(); this.g.add(this.body); this.cars = cars; this.n = -1; this.setNose(0);
  }
  noseLen(n) { return lerp(5.5, 15, n); }
  setNose(n) {
    if (Math.abs(n - this.n) < 1e-4) return; this.n = n; const Ln = this.noseLen(n), KN = 26, rings = [];
    for (let k = 0; k <= KN; k++) {
      const v = k / KN, u = 1 - Math.pow(1 - v, 1.7);
      const sBl = Math.pow(Math.max(0, 1 - Math.pow(u, 2.4)), 0.5), sBk = Math.pow(1 - u, 0.85) * (1 + 0.35 * u * (1 - u));
      const s = lerp(sBl, sBk, n), cy = CY - 1.2 * Math.pow(u, lerp(2.6, 1.25, n)), sy = lerp(1, 0.72, n * u);
      rings.push({ x: -Ln * (1 - u), s: Math.max(s, 0), cy, sy, nose: u });
    }
    this.nose.geometry.dispose(); this.nose.geometry = tubeGeom(rings, n < 0.5 ? [0.38, 0.72] : [0.42, 0.66]);
    // cars behind the nose
    this.body.clear(); let x = -Ln;
    for (let c = 0; c < this.cars; c++) {
      const x1 = x - CAR; const car = new THREE.Mesh(tubeGeom([{ x, s: 1, cy: CY, sy: 1, nose: -1 }, { x: x1, s: 1, cy: CY, sy: 1, nose: -1 }], [0, 0]), this.m); car.castShadow = true; this.body.add(car);
      for (const bx of [x - 3.5, x1 + 3.5]) { const bg = new THREE.Mesh(BOGIE, BOGM); bg.position.set(bx, 0.55, 0); this.body.add(bg); }
      if (c < this.cars - 1) { const bel = new THREE.Mesh(BELLOWS, BELM); bel.position.set(x1 - GAP / 2, CY - 0.1, 0); this.body.add(bel); }
      else { const cap = new THREE.Mesh(capGeom(x1, -1), mat(0xe8eaec)); this.body.add(cap); }
      x = x1 - GAP;
    }
    // pantograph on car 2
    const px = -Ln - CAR - GAP - 8; const pan = new THREE.Group(); pan.position.set(px, CY + B * 0.98, 0); this.body.add(pan);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), BOGM); r1.position.set(0.4, 0.75, 0); r1.rotation.z = 0.5; pan.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.12), BOGM); r2.position.set(0, 1.45, 0); r2.rotation.y = Math.PI / 2; pan.add(r2);
  }
  place(x, y, z, yaw = 0) { this.g.position.set(x, y, z); this.g.rotation.y = yaw; }
}
let BOGIE, BOGM, BELLOWS, BELM;

// ---------- boom: shock dome + ground ring bursting out of a portal ----------
class Boom {
  constructor(parent) {
    this.g = new THREE.Group(); parent.add(this.g);
    this.d1 = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), new THREE.MeshBasicMaterial({ color: 0xfff6e6, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    this.d2 = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide }));
    const rg = new THREE.TorusGeometry(1, 0.035, 4, 64); rg.rotateX(Math.PI / 2);
    this.ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }));
    this.g.add(this.d1, this.d2, this.ring); this.hide();
  }
  hide() { this.d1.visible = this.d2.visible = this.ring.visible = false; }
  // p = mouth position; strength 0..1; dur seconds
  update(t, t0, p, strength = 1, size = 1) {
    const u = t - t0; if (u < 0 || u > 1.8 || strength <= 0) { this.hide(); return; }
    const r1 = size * (3 + 62 * Math.pow(u, 0.55)), r2 = size * (2 + 40 * Math.pow(Math.max(0, u - 0.12), 0.55));
    this.d1.visible = this.d2.visible = this.ring.visible = true;
    this.d1.position.copy(p); this.d1.scale.set(r1 * 1.15, r1 * 0.8, r1); this.d1.material.opacity = 0.32 * strength * Math.pow(1 - u / 1.8, 1.5);
    this.d2.position.copy(p); this.d2.scale.set(r2 * 1.1, r2 * 0.75, r2); this.d2.material.opacity = (u > 0.12 ? 0.3 : 0) * strength * Math.pow(1 - u / 1.8, 2);
    this.ring.position.set(p.x, 0.4 + (p.y - 5), p.z); const rr = size * (4 + 90 * Math.pow(u, 0.6)); this.ring.scale.set(rr, 1, rr); this.ring.material.opacity = 0.9 * strength * Math.max(0, 1 - u / 0.9);
  }
}

// ---------- birds that scatter from the trees ----------
class Birds {
  constructor(scene, n, home) {
    const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.3, 0, 0, -0.2, 0, 1.3], 3)); wing.computeVertexNormals();
    const wm = new THREE.MeshStandardMaterial({ color: 0x23262b, side: THREE.DoubleSide, flatShading: true });
    this.list = [];
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 5), wm); b.rotation.z = -Math.PI / 2; g.add(b);
      const l = new THREE.Mesh(wing, wm), r = new THREE.Mesh(wing, wm); r.scale.z = -1; g.add(l, r);
      const a = hash(i, 3) * Math.PI * 2;
      g.userData = { l, r, p0: home.clone().add(v3((hash(i, 1) - 0.5) * 40, 10 + hash(i, 2) * 14, (hash(i, 4) - 0.5) * 50)), dir: v3(Math.cos(a) * 0.8 + 0.6, 0.55 + 0.3 * hash(i, 5), Math.sin(a)).normalize(), sp: 14 + 10 * hash(i, 6), ph: hash(i, 7) * 6 };
      g.scale.setScalar(1.6); scene.add(g); this.list.push(g);
    }
  }
  update(t, t0) {   // before t0 hidden (perched in the trees); after, they burst out and fly away
    this.list.forEach((g, i) => { const d = g.userData, u = t - t0 - 0.12 * hash(i, 8);
      if (u < 0) { g.visible = false; return; } g.visible = true;
      g.position.copy(d.p0).addScaledVector(d.dir, d.sp * u + 3 * u * u);
      g.rotation.set(0, Math.atan2(-d.dir.z, d.dir.x), 0.3); const f = 0.9 * Math.sin(t * 16 + d.ph); d.l.rotation.x = f; d.r.rotation.x = -f; });
  }
  set visible(v) { this.list.forEach((g) => (g.visible = v)); }
}

// ---------- kingfisher (built ~10x life size: 1.9 m long, so the pond set works in metres) ----------
class Kingfisher {
  constructor(parent) {
    this.g = new THREE.Group(); parent.add(this.g); this.p = new THREE.Group(); this.g.add(this.p);
    const blue = mat(0x1d8fd0, { roughness: 0.5 }), teal = mat(0x1a6f9e, { roughness: 0.5 }), orange = mat(0xe9772b, { roughness: 0.6 }), dark = mat(0x1b1b1e, { roughness: 0.4 }), white = mat(0xf4f1ea);
    const ico = new THREE.IcosahedronGeometry(1, 2);
    const body = add(this.p, ico, blue, 0, 0, 0); body.scale.set(0.62, 0.36, 0.36);
    const belly = add(this.p, ico, orange, 0.06, -0.1, 0); belly.scale.set(0.5, 0.29, 0.31);
    const head = add(this.p, ico, blue, 0.5, 0.16, 0); head.scale.set(0.3, 0.27, 0.27);
    for (const s of [-1, 1]) {
      const cheek = add(this.p, ico, orange, 0.56, 0.1, 0.2 * s); cheek.scale.set(0.12, 0.07, 0.07);
      const thr = add(this.p, ico, white, 0.62, 0.02, 0.15 * s); thr.scale.set(0.07, 0.05, 0.05);
      const eye = add(this.p, new THREE.IcosahedronGeometry(0.045, 1), dark, 0.66, 0.22, 0.2 * s);
      add(this.p, new THREE.IcosahedronGeometry(0.014, 0), white, 0.69, 0.24, 0.22 * s);
      const wing = add(this.p, ico, teal, -0.05, 0.05, 0.27 * s); wing.scale.set(0.45, 0.2, 0.08); wing.rotation.z = 0.1; (s < 0 ? (this.wl = wing) : (this.wr = wing));
      add(this.p, new THREE.BoxGeometry(0.04, 0.16, 0.04), mat(0xd4473a), 0.05, -0.38, 0.1 * s);
    }
    const back = add(this.p, ico, mat(0x47c7ee, { roughness: 0.4 }), -0.25, 0.22, 0); back.scale.set(0.3, 0.07, 0.12);   // bright back stripe
    const beak = add(this.p, new THREE.ConeGeometry(0.075, 0.78, 8), dark, 1.15, 0.12, 0); beak.rotation.z = -Math.PI / 2; beak.scale.set(1, 1, 0.8);
    const tail = add(this.p, new THREE.BoxGeometry(0.45, 0.05, 0.18), teal, -0.72, -0.06, 0); tail.rotation.z = 0.25;
  }
  // pos (world), pitch (rad, + = nose up), fold 0..1 (wings tucked for the dive), yaw
  set(pos, pitch, fold = 0, yaw = 0, t = 0) {
    this.g.position.copy(pos); this.g.rotation.set(0, yaw, pitch);
    const f = 1 - fold; this.wl.rotation.x = -0.12 * f * Math.sin(t * 3); this.wr.rotation.x = 0.12 * f * Math.sin(t * 3);
    this.wl.scale.set(0.45, 0.2, 0.08 - 0.02 * fold); this.wr.scale.copy(this.wl.scale);
  }
}

// ---------- terrain (VALLEY) ----------
function H(x, z) {
  let m = 150 * Math.exp(-(((x + 210) / 160) ** 2) - (z / 190) ** 2);
  if (x > PX) m *= Math.exp(-(((x - PX) / 34) ** 2));
  const ridges = 120 * Math.exp(-(((z + 430) / 150) ** 2)) + 100 * Math.exp(-(((z - 470) / 170) ** 2)) + 60 * Math.exp(-(((x - 650) / 140) ** 2));
  let h = Math.max(m, ridges * (0.75 + 0.25 * Math.sin(x * 0.011 + z * 0.004))) + 5 * Math.sin(x * 0.05) * Math.sin(z * 0.043) * clamp((m + ridges) / 40);
  if (x > PX - 2 && Math.abs(z) < 11) h = 0;            // the cutting in front of the portal + the track corridor
  if (h < 3) h = Math.max(0, h * 0.3);
  return h;
}

export function setup(L) {
  K = {};
  L.sky('#4f86c6', '#f1e3c8', 400, 1700);
  L.lights(v3(-0.4, 0.8, 0.55), 160); K.sun = L.sun; L.camera.near = 0.3;
  K.clouds = new Clouds(L.scene, { n: 12, y: 260, radius: 1100 });
  mountains(L.scene, { radius: 1700, n: 24, seed: 9, color: 0x6a7f93 });
  BOGIE = new THREE.BoxGeometry(3.2, 0.9, 2.6); BOGM = mat(0x2b2f35); BELM = mat(0x666c73); BELLOWS = new THREE.BoxGeometry(GAP + 0.2, 2.6, 2.4);

  // ===== VALLEY =====
  const tg = new THREE.PlaneGeometry(1600, 1400, 160, 140); tg.rotateX(-Math.PI / 2);
  { const p = tg.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = H(p[i], p[i + 2]); }
  const ng = tg.toNonIndexed(); const q = ng.attributes.position.array, cols = new Float32Array(q.length);
  const paddy = [0x8fb85a, 0x7aa84b, 0xa8c46a, 0x6f9a45, 0xb9c77a].map((c) => new THREE.Color(c)), forest = new THREE.Color(0x3f6b3c), forest2 = new THREE.Color(0x355e35), rock = new THREE.Color(0x8b877b), tmp = new THREE.Color();
  for (let f = 0; f < q.length; f += 9) {
    const x = (q[f] + q[f + 3] + q[f + 6]) / 3, z = (q[f + 2] + q[f + 5] + q[f + 8]) / 3, h = (q[f + 1] + q[f + 4] + q[f + 7]) / 3;
    if (h < 1.2) { const ci = Math.floor((x + 1000) / 30) * 31 + Math.floor((z + 1000) / 22); tmp.copy(paddy[Math.floor(hash(ci, 1) * 5)]); if (Math.abs(z) < 12 && x > PX) tmp.set(0x9a927f); }
    else if (h < 110) tmp.copy(forest).lerp(forest2, hash(f, 2)); else tmp.copy(forest).lerp(rock, clamp((h - 110) / 40));
    tmp.offsetHSL(0, 0, (hash(f, 3) - 0.5) * 0.04);
    for (let v = 0; v < 3; v++) { cols[f + v * 3] = tmp.r; cols[f + v * 3 + 1] = tmp.g; cols[f + v * 3 + 2] = tmp.b; }
  }
  ng.setAttribute('color', new THREE.BufferAttribute(cols, 3)); ng.computeVertexNormals();
  K.terrain = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 })); K.terrain.receiveShadow = true; L.scene.add(K.terrain);
  // trees on the slopes (instanced, they sway and get whipped by the boom)
  const trN = 1700; K.trees = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 9, 6), mat(0x2d5a35), trN); K.treeP = []; K.trees.castShadow = true;
  for (let i = 0, k = 0; i < 9000 && k < trN; i++) {
    const x = -650 + 1300 * hash(i, 11), z = -600 + 1200 * hash(i, 12), h = H(x, z);
    if (h < 3.5 || h > 125 || (x > PX - 8 && x < PX + 40 && Math.abs(z) < 18)) continue;
    K.treeP.push([x, h + 3.6, z, 0.7 + 0.8 * hash(i, 13)]); k++;
  }
  K.trees.count = K.treeP.length; L.scene.add(K.trees);
  // track: slab, rails, catenary masts + wire, from just inside the portal to the far end of the valley
  const tr = new THREE.Group(); L.scene.add(tr);
  add(tr, new THREE.BoxGeometry(1300, 0.7, 8), mat(0xb3ad9f), PX + 640, 0.35, 0);
  for (const z of [-0.75, 0.75]) add(tr, new THREE.BoxGeometry(1300, 0.3, 0.2), mat(0x5b5f66, { metalness: 0.5 }), PX + 640, 0.85, z);
  for (let x = PX + 14; x < 1200; x += 50) { add(tr, new THREE.BoxGeometry(0.4, 8.5, 0.4), mat(0x9aa0a6), x, 4.6, 4.2); const arm = add(tr, new THREE.BoxGeometry(0.25, 0.25, 4.6), mat(0x9aa0a6), x, 7.6, 2.0); }
  add(tr, new THREE.BoxGeometry(1300, 0.06, 0.06), mat(0x3a3a3a), PX + 640, 6.9, 0);
  // portal facade with an arch hole + black inside
  const arch = (hw, hs, r) => { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(-hw, hs); s.absarc(0, hs, r, Math.PI, 0, true); s.lineTo(hw, 0); s.lineTo(-hw, 0); return s; };
  const face = new THREE.Shape(); face.moveTo(-16, 0); face.lineTo(16, 0); face.lineTo(16, 17); face.lineTo(-16, 17); face.lineTo(-16, 0);
  const hole = new THREE.Path(); hole.moveTo(-4.6, 0); hole.lineTo(-4.6, 5.6); hole.absarc(0, 5.6, 4.6, Math.PI, 0, true); hole.lineTo(4.6, 0); hole.lineTo(-4.6, 0); face.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(face, { depth: 2.2, bevelEnabled: false });
  K.portal = add(L.scene, fg, mat(0xc9c4b8), PX, 0, 0); K.portal.rotation.y = -Math.PI / 2;
  const cap = add(L.scene, new THREE.BoxGeometry(2.6, 0.8, 33), mat(0x8f8a80), PX - 1.1, 17.2, 0);
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(arch(4.6, 5.6, 4.6)), new THREE.MeshBasicMaterial({ color: 0x07080a, side: THREE.DoubleSide })); dark.position.set(PX - 0.04, 0, 0); dark.rotation.y = -Math.PI / 2; L.scene.add(dark);
  K.mouth = v3(PX + 1, 5, 0);
  // village: houses with dark tiled gable roofs, a few with red roofs; a little shrine gate
  K.houses = [];
  const wallC = [0xf1ead8, 0xe6dcc4, 0xf6f3ea, 0xd9cdb2], roofC = [0x3b4656, 0x434c58, 0x2f3a49, 0x7a3b2e];
  const near = [[55, -26, 0], [72, -38, 1], [50, 25, 1], [80, 27, 0], [95, -24, 1], [66, 48, 0], [40, -48, 1]];
  for (let i = 0, k = 0; i < 400 + near.length && k < 77; i++) {
    const nr = i < near.length ? near[i] : null;
    const side = hash(i, 22) > 0.5 ? 1 : -1; const x = nr ? nr[0] : 18 + 420 * hash(i, 21), z = nr ? nr[1] : side * (24 + 160 * hash(i, 23));
    if (H(x, z) > 0.5) continue; if (K.houses.some((h) => Math.hypot(h.position.x - x, h.position.z - z) < 16)) continue;
    const w = 7 + 4 * hash(i, 24), d = 6 + 3 * hash(i, 25), hh = 3.6 + 2.2 * hash(i, 26), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = (nr ? nr[2] : hash(i, 27) > 0.5) ? 0 : Math.PI / 2; g.rotation.y += 0.1 * (hash(i, 28) - 0.5);
    add(g, new THREE.BoxGeometry(w, hh, d), mat(wallC[Math.floor(hash(i, 29) * 4)]), 0, hh / 2, 0);
    const tri = new THREE.Shape(); tri.moveTo(-d / 2 - 0.8, 0); tri.lineTo(d / 2 + 0.8, 0); tri.lineTo(0, 2.4 + 0.6 * hash(i, 30)); tri.lineTo(-d / 2 - 0.8, 0);
    const rf = add(g, new THREE.ExtrudeGeometry(tri, { depth: w + 1.2, bevelEnabled: false }), mat(roofC[hash(i, 31) > 0.85 ? 3 : Math.floor(hash(i, 32) * 3)]), -w / 2 - 0.6, hh, 0); rf.rotation.y = Math.PI / 2;
    add(g, new THREE.BoxGeometry(w * 0.3, hh * 0.35, 0.1), mat(0x2a3340), w * 0.15, hh * 0.55, d / 2 + 0.05);
    L.scene.add(g); K.houses.push(g); k++;
  }
  const torii = new THREE.Group(); torii.position.set(120, 0, 70); L.scene.add(torii); const red = mat(0xc4392b);
  for (const s of [-1, 1]) add(torii, new THREE.CylinderGeometry(0.35, 0.4, 7, 8), red, 0, 3.5, s * 2.6);
  add(torii, new THREE.BoxGeometry(0.6, 0.5, 7.4), red, 0, 6.6, 0); add(torii, new THREE.BoxGeometry(0.7, 0.5, 8.6), mat(0x222222), 0, 7.3, 0);
  K.dust = new Dust(L.scene, 70, 0xd9cfb8);
  K.birds = new Birds(L.scene, 16, v3(PX - 20, H(PX - 20, 30) + 2, 25));
  K.train = new Train(L.scene, 4);
  K.boom = new Boom(L.scene); K.boom2 = new Boom(L.scene);

  // ===== CUT (a mountain sliced open) =====
  const C = new THREE.Group(); C.position.copy(CUT); L.scene.add(C); K.C = C;
  add(C, new THREE.PlaneGeometry(1400, 600).rotateX(-Math.PI / 2), mat(0x7fa957), 0, 0, -150).receiveShadow = true;
  add(C, new THREE.BoxGeometry(900, 0.7, 8), mat(0xb3ad9f), 0, 0.35, 0);
  for (const z of [-0.75, 0.75]) add(C, new THREE.BoxGeometry(900, 0.3, 0.2), mat(0x5b5f66, { metalness: 0.5 }), 0, 0.85, z);
  const prof2 = (x) => 10 + 78 * Math.pow(Math.max(0, 1 - (x / TUN) ** 2), 1.15) * (1 + 0.08 * Math.sin(x * 0.07));
  const ms = new THREE.Shape(); ms.moveTo(-TUN, 9.5); ms.lineTo(-TUN, 16); for (let x = -TUN + 10; x < TUN; x += 10) ms.lineTo(x, Math.max(16, prof2(x))); ms.lineTo(TUN, 16); ms.lineTo(TUN, 9.5); ms.lineTo(-TUN, 9.5);
  const strata = canvasTex(64, 512, (c, w, h) => { const cs = ['#9a7652', '#8a6849', '#a8835d', '#7f6045', '#93714f']; for (let i = 0; i < 16; i++) { c.fillStyle = cs[i % 5]; c.fillRect(0, i * h / 16, w, h / 16 + 1); } });
  strata.wrapS = strata.wrapT = THREE.RepeatWrapping; strata.repeat.set(1 / 60, 1 / 90);
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(ms, { depth: 16.5, bevelEnabled: false }), [new THREE.MeshStandardMaterial({ map: strata, roughness: 1 }), mat(0x4f7a46)]);
  front.position.set(0, 0, -12); front.castShadow = front.receiveShadow = true; C.add(front);
  const bs = new THREE.Shape(); bs.moveTo(-260, 0); for (let x = -250; x <= 250; x += 10) bs.lineTo(x, Math.max(0, 95 * Math.exp(-((x / 150) ** 2)) + 6 * Math.sin(x * 0.05) - 4)); bs.lineTo(260, 0); bs.lineTo(-260, 0);
  const backM = new THREE.Mesh(new THREE.ExtrudeGeometry(bs, { depth: 80, bevelEnabled: false }), [mat(0x8a6a4b), mat(0x4a7442)]); backM.position.set(0, 0, -92); C.add(backM);
  add(C, new THREE.BoxGeometry(TUN * 2, 9.5, 7.5), mat(0x4a4e55), 0, 4.75, -8.25);                  // tunnel back wall
  for (const s of [-1, 1]) add(C, new THREE.BoxGeometry(1.2, 6.5, 16.5), mat(0xc9c4b8), s * (TUN + 0.6), 12.75, -3.75);   // portal faces
  for (let i = 0; i < 60; i++) { const x = (hash(i, 41) - 0.5) * 240, y = prof2(x); if (y < 18) continue; const tc = add(C, new THREE.ConeGeometry(2.2, 8, 6), mat(0x2d5a35), x, y + 3, -4 - 7 * hash(i, 42)); tc.scale.setScalar(0.7 + 0.6 * hash(i, 43)); }
  for (let i = 0; i < 40; i++) { const x = (hash(i, 44) - 0.5) * 800; if (Math.abs(x) < 140) continue; add(C, new THREE.ConeGeometry(2.4, 9, 6), mat(0x2d5a35), x, 4, -20 - 60 * hash(i, 45)); }
  // the pressure wave: a glowing slab in the tunnel; two textures (sharp front for a blunt nose, gentle ramp for a beak)
  const waveTex = (sharp) => canvasTex(256, 8, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0);
    if (sharp) { gr.addColorStop(0, 'rgba(255,140,50,0)'); gr.addColorStop(0.75, 'rgba(255,150,60,0.55)'); gr.addColorStop(0.97, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); }
    else { gr.addColorStop(0, 'rgba(110,210,255,0)'); gr.addColorStop(0.5, 'rgba(110,210,255,0.3)'); gr.addColorStop(1, 'rgba(160,230,255,0.42)'); }
    c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  K.texSharp = waveTex(true); K.texSoft = waveTex(false);
  K.wave = new THREE.Mesh(new THREE.PlaneGeometry(1, 9.2), new THREE.MeshBasicMaterial({ map: K.texSharp, transparent: true, depthWrite: false, side: THREE.DoubleSide })); C.add(K.wave);
  K.boomC = new Boom(C);

  // ===== POND (kingfisher) =====
  const P = new THREE.Group(); P.position.copy(POND); L.scene.add(P); K.P = P;
  add(P, new THREE.CircleGeometry(300, 40).rotateX(-Math.PI / 2), mat(0x6c9a4f), 0, 0, 0);
  const water = add(P, new THREE.CircleGeometry(48, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2c7486, roughness: 0.25, metalness: 0.1 }), 6, 0.5, 0);
  add(P, new THREE.RingGeometry(47, 53, 48).rotateX(-Math.PI / 2), mat(0x8a7a5a), 6, 0.45, 0);
  for (let i = 0; i < 70; i++) { const a = hash(i, 51) * Math.PI * 2, r = 44 + 8 * hash(i, 52); const rd = add(P, new THREE.ConeGeometry(0.35, 5 + 6 * hash(i, 53), 4), mat(hash(i, 54) > 0.5 ? 0x5f8a3a : 0x7a9a45), 6 + Math.cos(a) * r, 3, Math.sin(a) * r); rd.rotation.z = 0.15 * (hash(i, 55) - 0.5); }
  for (let i = 0; i < 9; i++) { const pad = add(P, new THREE.CylinderGeometry(1.6 + hash(i, 56), 1.6 + hash(i, 56), 0.1, 9), mat(0x4f8a3c), 6 + (hash(i, 57) - 0.3) * 60, 0.56, (hash(i, 58) - 0.5) * 60); }
  for (let i = 0; i < 26; i++) { const a = hash(i, 61) * Math.PI * 2, r = 70 + 60 * hash(i, 62); const t = add(P, new THREE.ConeGeometry(6, 22, 7), mat(0x2f5d37), Math.cos(a) * r, 11, Math.sin(a) * r - 30); t.scale.setScalar(0.8 + 0.8 * hash(i, 63)); }
  for (let i = 0; i < 14; i++) { const a = hash(i, 64) * Math.PI * 2, r = 58 + 10 * hash(i, 65); add(P, new THREE.IcosahedronGeometry(5 + 3 * hash(i, 66), 0), mat(0x477a3e), Math.cos(a) * r, 3, Math.sin(a) * r); }
  K.branch = L.rod(0.32, 0x6b4a32, 6); P.add(K.branch); L.setRod(K.branch, v3(-26, 6, -3), v3(1.5, 10.2, 0));
  const tw = L.rod(0.18, 0x6b4a32, 5); P.add(tw); L.setRod(tw, v3(-12, 8.2, -1.5), v3(-8, 12, -4));
  for (let i = 0; i < 8; i++) { const lf = add(P, new THREE.IcosahedronGeometry(1.2, 0), mat(0x4e8a3a), -10 + i * 1.4 * Math.cos(i), 11 + 0.8 * Math.sin(i * 2), -3 + Math.sin(i) * 1.5); lf.scale.set(1.4, 0.4, 0.8); }
  K.bird = new Kingfisher(L.scene);
  K.stone = add(P, new THREE.IcosahedronGeometry(1.1, 1), mat(0x8c8a84), 0, -10, 0);
  L.splashInit(80);
  K.ripples = []; const rg = new THREE.TorusGeometry(1, 0.05, 4, 40); rg.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false })); r.visible = false; P.add(r); K.ripples.push(r); }

  // timeline constants from the voice
  S1TRAIN = L.P('s1', 2, 0.35); S2BOOM = L.P('s2', 1, 0.3); S3IN = L.P('s3', 2, 0.05); S3OUT = L.P('s3', 4, 0.05);
  S4IN = L.P('s4', 3, 0.35); S5DIVE = L.P('s5', 1, 0.45); S5STONE = L.P('s5', 1, 0.72); S6OUT = L.P('s6', 5, 0.15);
  S7A = L.P('s7', 1, 0.05); S7B = L.P('s7', 3, 0.15);
}

// ---------- per-frame helpers ----------
function cam(L, E, T, fov = 50) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.4, 0.8, 0.55).multiplyScalar(300)); }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), PV = new THREE.Vector3(), EU = new THREE.Euler();
function life(L, t, boomT = null, boomP = null, shake = 1) {
  K.clouds.update(t);
  K.treeP.forEach(([x, y, z, s], i) => {
    let lean = 0.03 * Math.sin(t * 1.1 + x * 0.05 + z * 0.03), dir = 0;
    if (boomT !== null) { const d = Math.hypot(x - boomP.x, z - boomP.z), u = t - boomT - d / 340; if (u > 0 && d < 260) { const k = shake * Math.exp(-u * 3) * Math.sin(u * 14) * (1 - d / 260); lean += 0.35 * k; dir = Math.atan2(z - boomP.z, x - boomP.x); } }
    EU.set(Math.sin(dir) * lean, 0, -Math.cos(dir) * lean); Q.setFromEuler(EU); SC.setScalar(s); PV.set(x, y, z); M4.compose(PV, Q, SC); K.trees.setMatrixAt(i, M4);
  });
  K.trees.instanceMatrix.needsUpdate = true;
  K.houses.forEach((h, i) => { h.position.y = 0; h.rotation.x = 0;
    if (boomT !== null) { const d = Math.hypot(h.position.x - boomP.x, h.position.z - boomP.z), u = t - boomT - d / 340; if (u > 0 && u < 0.8 && d < 420) { const k = shake * Math.exp(-u * 6) * (1 - d / 420); h.position.y = 0.12 * k * Math.sin(u * 70 + i); h.rotation.x = 0.012 * k * Math.sin(u * 55 + i * 2); } } });
}
function mode(L, set) {
  K.train.g.visible = false; K.boom.hide(); K.boom2.hide(); K.boomC.hide(); K.wave.visible = false; K.birds.visible = false; K.dust.reset(); K.dust.update(-99);
  K.bird.g.visible = set === 'pond'; K.stone.visible = false; K.ripples.forEach((r) => (r.visible = false)); L._splashes = [];
}
// train on the valley track: tip x at time t (speed v m/s from x0 at t0)
function valleyTrain(t, x0, v, n = 0, t0 = 0) { K.train.g.visible = true; K.train.setNose(n); K.train.place(x0 + v * (t - t0), 0.7, 0); return x0 + v * (t - t0); }
// cutaway train + wave. tIn = time the nose enters (x = -TUN); vt train speed; vw wave speed; sharp = blunt nose
function cutRun(L, t, tIn, vt, vw, n, sharp) {
  K.train.g.visible = true; K.train.setNose(n);
  const tip = -TUN + vt * (t - tIn); K.train.place(CUT.x + tip, CUT.y + 0.7, CUT.z);
  const front = -TUN + vw * (t - tIn), tOut = tIn + (2 * TUN) / vw;
  if (t > tIn && t < tOut + 0.1) {
    const back = Math.max(tip, -TUN), w = Math.max(0.5, Math.min(front, TUN) - back);
    K.wave.visible = true; K.wave.material.map = sharp ? K.texSharp : K.texSoft; K.wave.material.needsUpdate = true;
    K.wave.scale.set(w, 1, 1); K.wave.position.set(back + w / 2, 4.8, 2.2); K.wave.material.opacity = sharp ? 1 : 0.9;
  }
  return { tip, front, tOut };
}
function pondSplashRipples(t, list) {   // list of [t0, x, z, size]
  let k = 0; for (const [t0, x, z, s] of list) for (let j = 0; j < 2; j++) { const u = t - t0 - j * 0.35; const r = K.ripples[k++]; if (!r) continue;
    if (u < 0 || u > 2.2) { r.visible = false; continue; } r.visible = true; r.position.set(x, 0.58, z); const rr = s * (0.6 + 4 * u); r.scale.set(rr, 1, rr); r.material.opacity = 0.75 * (1 - u / 2.2); }
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do bullet trains have', 540, 250, 72, '#ffffff', a); L.text('SUCH LONG NOSES?', 540, 375, 110, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function shock(L, p, t0, t, r = 120, col = '#ffffff', dur = 0.6) {   // radiating shock lines + arcs round a screen point
  const u = t - t0; if (!p || u < 0 || u > dur) return; const c = L.ctx; c.save(); c.globalAlpha = 1 - u / dur; c.strokeStyle = col; c.lineCap = 'round';
  c.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = Math.PI * 2 * i / 12 + 0.2, d0 = r * (0.5 + u * 2.2), d1 = d0 + 50; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0 * 0.7); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1 * 0.7); c.stroke(); }
  c.lineWidth = 6; for (let j = 0; j < 2; j++) { const rr = r * (0.8 + (u - j * 0.12) * 4); if (rr > 0) { c.beginPath(); c.ellipse(p[0], p[1], rr, rr * 0.6, 0, 0, Math.PI * 2); c.stroke(); } } c.restore();
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
// pressure-at-the-exit graph: curves = [{kind: 'sharp'|'soft', p: progress 0..1, col, label}]
function graph(L, y0, curves, a, head = 'PRESSURE AT THE EXIT') {
  if (a <= 0) return; const c = L.ctx, x0 = 150, w = 780, h = 230; panel(L, x0 - 40, y0 - 80, w + 80, h + 140, a);
  c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y0 + h); c.lineTo(x0 + w, y0 + h); c.stroke();
  const f = (kind, u) => kind === 'sharp' ? clamp((u - 0.3) / 0.035) : ease(clamp((u - 0.2) / 0.5));
  for (const cv of curves) { if (cv.p <= 0) continue; c.strokeStyle = cv.col; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= 120 * cv.p; i++) { const u = i / 120, xx = x0 + 10 + (w - 20) * u, yy = y0 + h - 10 - (h - 40) * 0.85 * f(cv.kind, u); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.restore(); L.text(head, 540, y0 - 24, 36, '#ffffff', a, 'center', 'JetBrains Mono', 6); L.text('TIME →', x0 + w - 70, y0 + h + 44, 28, '#9fb3c8', a, 'center', 'JetBrains Mono', 0);
  curves.forEach((cv) => { if (cv.label && cv.la > 0) L.text(cv.label, cv.lx, cv.ly, 38, cv.col, a * cv.la, 'center', 'JetBrains Mono', 7); });
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // the boom already blasting out of the portal at frame 0; birds scatter, trees whip, houses rattle; the train isn't out yet
    mode(L, 'valley'); life(L, t, -0.05, K.mouth, 1.2);
    K.boom.update(t, -0.08, K.mouth, 1, 1); K.boom2.update(t, 1.5, K.mouth, 0.6, 0.8); K.birds.visible = true; K.birds.update(t, 0.15);
    K.dust.emit(v3(PX + 4, 0, 0), -0.1, 0.5, 30, 3.2); K.dust.emit(v3(PX + 4, 0, 0), 1.5, 1.8, 30, 2.6); K.dust.update(t);
    const u = seg(t, 0, T); cam(L, v3(lerp(112, 104, u), lerp(20, 18, u), lerp(30, 27, u)), v3(PX + 4, 8, -2), 50);
    return (L) => {
      title(L); const m = L.project(K.mouth);
      shock(L, m, -0.02, t, 110, '#ffffff', 0.7); shock(L, m, 1.5, t, 80, '#ffe3b0', 0.6); pop(L, 'boom…', 560, 700, 1.55, t, '#ffe3b0', 80, 1.2);
      pop(L, 'BOOM!', 560, 760, 0, t, '#ffd23f', 150, 1.4);
      const hs = K.houses[2] && L.project(K.houses[2].position.clone().add(v3(0, 6, 0)));
    };
  },
  s1(L, t, T) {   // second, smaller boom/echo; then the train bursts out of the portal
    mode(L, 'valley'); const tc = L.T.h + t; life(L, tc, -0.05, K.mouth, 1.2);
    K.boom.update(t, 0.0, K.mouth, 0.5, 0.7); K.birds.visible = true; K.birds.update(tc, 0.15);
    const x = valleyTrain(t, PX - 2, 62, 0, S1TRAIN);
    K.dust.emit(v3(PX + 4, 0, 0), -0.6, 0.0, 30, 3.0); K.dust.emit(v3(PX + 3, 0, 0), S1TRAIN, S1TRAIN + 0.3, 30, 2.0); K.dust.update(t);
    const u = seg(t, 0, T), f = seg(t, S1TRAIN, T); cam(L, v3(lerp(104, 78, u), lerp(18, 7, u), lerp(27, 22, u)), v3(lerp(PX + 4, Math.max(PX + 4, x - 10), f), lerp(8, 4, u), -2), 50);
    return (L) => {
      const m = L.project(K.mouth); shock(L, m, 0.0, t, 80, '#ffe3b0', 0.5);
      pop(L, 'BOOM!', 540, 600, 0.0, t, '#ffd23f', 110, 0.8);
      L.tag('…BEFORE THE TRAIN', 540, 330, 50, '#ffffff', seg(t, L.P('s1', 1, 0.6), L.P('s1', 2, 0)) * (1 - seg(t, S1TRAIN + 0.5, S1TRAIN + 0.8)));
      L.tag('THERE IT IS', 540, 330, 50, COL.accent, seg(t, S1TRAIN + 0.6, S1TRAIN + 0.9));
    };
  },
  s2(L, t, T) {   // a train rushes past low; then from above the portal: BOOM, and the sound ring spreads 400 m down the valley
    mode(L, 'valley'); const tc = L.T.h + L.T.s1 + t; const sw = L.P('s2', 1, 0) - 0.15;
    if (t < sw) {
      life(L, tc); valleyTrain(t, 60, 70, 0, 0.55);
      const u = seg(t, 0, sw); cam(L, v3(lerp(118, 112, u), 3.2, 15), v3(lerp(90, 70, u), 3.6, 0), 52);
      return (L) => { L.tag('FASTER TRAINS', 540, 330, 50, '#ffffff', seg(t, 0.1, 0.4)); };
    }
    life(L, tc, S2BOOM, K.mouth, 1.2); K.boom.update(t, S2BOOM, K.mouth, 1, 1.6);
    K.dust.emit(v3(PX + 4, 0, 0), S2BOOM, S2BOOM + 0.5, 30, 4); K.dust.update(t);
    const u = seg(t, sw, T); cam(L, v3(lerp(520, 580, u), lerp(230, 270, u), lerp(30, 45, u)), v3(lerp(120, 150, u), 0, 0), 50);
    return (L) => {
      const m = L.project(K.mouth); shock(L, m, S2BOOM, t, 90, '#ffffff', 0.6); pop(L, 'BOOM!', m ? m[0] + 60 : 540, m ? m[1] - 150 : 700, S2BOOM, t, '#ffd23f', 110, 0.9);
      // the sound ring on the ground, growing to 400 m
      const r = 400 * ease(clamp((t - S2BOOM) / (L.P('s2', 2, 0.7) - S2BOOM))); const ra = seg(t, S2BOOM, S2BOOM + 0.2);
      if (r > 5) { const c = L.ctx; c.save(); c.globalAlpha = ra; c.strokeStyle = COL.accent; c.lineWidth = 9; c.setLineDash([26, 16]); c.beginPath(); let first = true;
        for (let i = 0; i <= 96; i++) { const a = -Math.PI / 2 + Math.PI * i / 96, x = K.mouth.x + Math.cos(a) * r, z = Math.sin(a) * r; const p = L.project(v3(x, H(x, z) + 1.5, z)); if (!p) { first = true; continue; } first ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); first = false; }
        c.stroke(); c.restore();
        const lp = L.project(v3(K.mouth.x + r, 2, 0)); if (lp && r > 60) L.tag(`${Math.round(r / 10) * 10} m`, clamp(lp[0], 160, 920), clamp(lp[1] - 60, 450, 1300), 46, COL.accent, ra); }
      L.tag('HEARD 400 M AWAY', 540, 330, 50, COL.accent, seg(t, L.P('s2', 2, 0.6), L.P('s2', 2, 0.85)));
    };
  },
  s3(L, t, T) {   // the mountain sliced open: a blunt-nosed train rams in, the wave races ahead at the speed of sound and bursts out the far end
    mode(L, 'cut'); const VT = 16, VW = (2 * TUN) / (S3OUT - S3IN);
    const r = cutRun(L, t, S3IN, VT, VW, 0, true); K.boomC.update(t, S3OUT, v3(TUN + 1, 5, 0), 1, 0.9);
    const p2 = L.P('s3', 3, 0) - 0.3; const C = CUT;
    if (t < p2) { const u = seg(t, 0, p2); cam(L, v3(C.x - TUN - 80 + 40 * u, 12 + 3 * u, 40 + 4 * u), v3(C.x - TUN - 32 + 40 * u, 4.5, 0), 50); }
    else if (t < S3OUT - 0.6) { const u = seg(t, p2, S3OUT - 0.6); const fx = lerp(-TUN + 40, TUN - 40, u); cam(L, v3(C.x + fx - 30, 15, 46), v3(C.x + fx + 12, 5, 0), 50); }
    else { const u = seg(t, S3OUT - 0.6, T); cam(L, v3(C.x + TUN - 34 + 8 * u, 16, 58), v3(C.x + TUN + 8, 7, 0), 50); }
    return (L) => {
      const nose = L.project(v3(C.x + r.tip, 3, 2)); const fr = L.project(v3(C.x + Math.min(r.front, TUN), 9, 2));
      L.tag('THE NOSE = A PISTON', 540, 330, 50, '#ffffff', seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.3)) * (1 - seg(t, S3IN + 0.05, S3IN + 0.3)));
      if (t > S3IN && t < S3OUT) { L.tag('PRESSURE WAVE', 540, 330, 50, COL.accent, seg(t, S3IN + 0.35, S3IN + 0.6) * (1 - seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.2))));
        L.tag('→ SPEED OF SOUND', 540, 330, 50, '#ffd23f', seg(t, L.P('s3', 3, 0.1), L.P('s3', 3, 0.3)));
        if (fr) L.arrow(fr[0] - 90, fr[1] - 60, fr[0] + 40, fr[1] - 60, '#ffd23f', seg(t, S3IN + 0.4, S3IN + 0.7), 9); }
      const ex = L.project(v3(C.x + TUN + 2, 5, 0)); shock(L, ex, S3OUT, t, 100, '#ffffff', 0.7); pop(L, 'BOOM!', 540, 620, S3OUT, t, '#ffd23f', 140, 1.2);
    };
  },
  s4(L, t, T) {   // close on the blunt nose meeting the air in the tunnel mouth; graph: same squeeze, but SUDDEN
    mode(L, 'cut'); const VT = 9; const tIn = S4IN; const r = cutRun(L, t, tIn, VT, 60, 0, true);
    const C = CUT; const u = seg(t, 0, T);
    const fx = Math.min(r.tip + 4, -TUN + 2); cam(L, v3(C.x + fx - 30 + 4 * u, 10, 32 - 3 * u), v3(C.x + fx, 4, 0), 50);
    return (L) => {
      const ga = seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3));
      const pr = clamp((t - L.P('s4', 1, 0)) / (L.P('s4', 3, 0.6) - L.P('s4', 1, 0)));
      graph(L, 430, [{ kind: 'sharp', p: pr, col: '#ff7a3a', label: 'SUDDEN = BOOM', la: seg(t, L.P('s4', 3, 0.3), L.P('s4', 3, 0.6)), lx: 540, ly: 520 }], ga);
      L.tag("NOT HOW MUCH…", 540, 300, 44, '#ffffff', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, L.P('s4', 2, 0) - 0.1, L.P('s4', 2, 0))));
      L.tag('…HOW SUDDENLY', 540, 300, 44, '#ffd23f', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3)));
      const nose = L.project(v3(C.x + r.tip + 1, 3, 2)); shock(L, nose, tIn, t, 90, '#ffd9a0', 0.5);
      pop(L, 'SLAM!', 540, 1180, tIn, t, '#ff7a3a', 110, 0.9);
    };
  },
  s5(L, t, T) {   // the pond: kingfisher on its branch, dives into the water with barely a splash; a round stone makes a big one; close on the beak
    mode(L, 'pond'); const P = POND; const perch = v3(P.x - 1.2, P.y + 10.55, P.z);
    let bp = perch.clone(), pitch = 0.4, fold = 0; const td = S5DIVE, te = td + 0.62, entry = v3(P.x + 10, P.y + 0.5, P.z);
    const p2 = L.P('s5', 2, 0.4) - 0.1;
    if (t > td && t < te) { const u = (t - td) / (te - td); const hop = v3(lerp(perch.x, entry.x, u * u), lerp(perch.y, entry.y, u * u) + 3.2 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u), P.z);
      const du = 0.01, u2 = Math.min(1, u + du); const nx = v3(lerp(perch.x, entry.x, u2 * u2), lerp(perch.y, entry.y, u2 * u2) + 3.2 * Math.sin(Math.PI * Math.min(1, u2 * 1.4)) * (1 - u2), P.z);
      bp = hop; pitch = Math.atan2(nx.y - hop.y, nx.x - hop.x); fold = seg(u, 0.1, 0.4); }
    else if (t >= te && t < p2) { bp = v3(0, -50, 0); }
    K.bird.g.visible = true; K.bird.set(bp, pitch, fold, 0, t);
    const sp = [[te, entry.x - P.x, 0, 0.45]];
    if (t > S5STONE - 0.6) { K.stone.visible = true; const f = clamp((t - (S5STONE - 0.6)) / 1.1); K.stone.position.set(-6, lerp(26, 0.2, f * f), 6); if (f >= 1) K.stone.visible = false; sp.push([S5STONE + 0.5, -6, 6, 1.4]); L.splash(P.x - 6, P.z + 6, S5STONE + 0.5, 0.42); }
    L.splash(entry.x, entry.z, te, 0.05); L.splashUpdate(t); pondSplashRipples(t, sp);
    if (t < p2) { const u = seg(t, 0, p2); cam(L, v3(P.x + lerp(2, 4, u), P.y + lerp(9, 8, u), P.z + lerp(30, 34, u)), v3(P.x + lerp(-1, 2, u), P.y + lerp(9.5, 5, u), P.z), 50); }
    else { const u = seg(t, p2, T); cam(L, v3(P.x + lerp(1.9, 1.6, u), P.y + 11.2, P.z + lerp(4.8, 4.0, u)), v3(P.x - 0.25, P.y + 10.9, P.z), 50); }
    K.bird.g.updateMatrixWorld(true); const BT = K.bird.p.localToWorld(v3(1.52, 0.12, 0));
    return (L) => {
      L.tag('EIJI NAKATSU · ENGINEER', 540, 300, 44, '#ffffff', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.15)) * (1 - seg(t, td - 0.2, td)));
      L.tag('…AND BIRDWATCHER', 540, 370, 40, COL.cyan, seg(t, L.P('s5', 1, 0.08), L.P('s5', 1, 0.2)) * (1 - seg(t, td - 0.2, td)));
      L.tag('KINGFISHER', 540, 300, 50, COL.cyan, seg(t, td - 0.1, td + 0.1) * (1 - seg(t, te + 0.5, te + 0.7)));
      L.tag('BARELY A SPLASH', 540, 300, 50, COL.cyan, seg(t, te + 0.6, te + 0.8) * (1 - seg(t, S5STONE + 0.3, S5STONE + 0.45)));
      L.tag('BLUNT STONE: SPLASH!', 540, 300, 50, COL.accent, seg(t, S5STONE + 0.45, S5STONE + 0.6) * (1 - seg(t, p2 - 0.15, p2)));
      const tip = L.project(BT), base = tip;
      const ba = seg(t, p2 + 0.05, p2 + 0.3);
      if (tip && base && ba > 0) { L.tag('LONG, POINTED BEAK', 540, 300, 52, '#ffd23f', ba); L.arrow(tip[0] + 60, tip[1] - 260, tip[0] + 8, tip[1] - 40, '#ffd23f', ba, 10); }
    };
  },
  s6(L, t, T) {   // the nose morphs into a beak; 500 Series 1997; cutaway: the long nose squeezes the air gently; out in the valley: faster
    const p1 = L.P('s6', 1, 0), p4 = L.P('s6', 4, 0) - 0.25, p6 = L.P('s6', 6, 0) - 0.2;
    if (t < p4) {   // valley, beside the stopped... gliding train while the nose grows
      mode(L, 'valley'); life(L, t); const n = seg(t, 0.2, p1 + 0.3);
      const x = valleyTrain(t, 70, 4, n, 0);
      const u = seg(t, 0, p4); cam(L, v3(x + lerp(12, 9, u), lerp(4.2, 5, u), 16), v3(x - lerp(5, 8, u), 3.0, 0), 50);
      return (L) => {
        L.tag('BLUNT → BEAK', 540, 330, 50, '#ffffff', seg(t, 0.2, 0.5) * (1 - seg(t, p1 - 0.1, p1 + 0.1)));
        const a1 = seg(t, p1, p1 + 0.3); panel(L, 170, 240, 740, 290, a1);
        L.text('1997', 540, 345, 96, COL.accent, a1); L.text('500 SERIES', 540, 420, 52, '#ffffff', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)), 'center', 'JetBrains Mono', 6);
        L.text('300 km/h', 540, 495, 56, '#ffd23f', seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)), 'center', 'JetBrains Mono', 6);
      };
    }
    if (t < p6) {   // cutaway with the beak: a gentle, spread-out wave, a small puff at the far end
      mode(L, 'cut'); const tIn = p4 + 0.3, VT = 22, VW = (2 * TUN) / (S6OUT - tIn); const r = cutRun(L, t, tIn, VT, VW, 1, false);
      K.boomC.update(t, S6OUT, v3(TUN + 1, 5, 0), 0.3, 0.45); const C = CUT;
      const u = seg(t, p4, p6); const fx = lerp(-TUN + 20, TUN - 20, ease(u));
      cam(L, v3(C.x + fx - 28, 11, 40), v3(C.x + fx + 12, 4.5, 0), 50);
      return (L) => {
        L.tag('BIT BY BIT', 540, 330, 50, COL.cyan, seg(t, p4 + 0.5, p4 + 0.8) * (1 - seg(t, S6OUT - 0.4, S6OUT - 0.2)));
        L.tag('FAR WEAKER', 540, 330, 50, COL.cyan, seg(t, S6OUT - 0.2, S6OUT + 0.1));
        const ex = L.project(v3(C.x + TUN + 2, 5, 0)); shock(L, ex, S6OUT, t, 50, '#bfeaff', 0.5);
      };
    }
    mode(L, 'valley'); life(L, t); const x = valleyTrain(t, PX - 2, 80, 1, p6 + 0.05);
    const u = seg(t, p6, T); cam(L, v3(lerp(132, 126, u), 5, 12), v3(lerp(PX + 6, Math.min(x - 10, 60), seg(t, p6 + 0.2, T)), 4, 0), 50);
    return (L) => {
      L.tag('≈10% FASTER', 540, 300, 50, '#ffd23f', seg(t, L.P('s6', 6, 0.2), L.P('s6', 6, 0.5)));
      L.tag('≈15% LESS POWER', 540, 380, 50, COL.cyan, seg(t, L.P('s6', 7, 0), L.P('s6', 7, 0.3)));
    };
  },
  s7(L, t, T) {   // side by side at the exit: blunt = one big slam, beak = a gentle squeeze (graph builds both curves)
    mode(L, 'cut'); const C = CUT; K.boomC.update(t, t < S7B ? S7A : S7B, v3(TUN + 1, 5, 0), t < S7B ? 1 : 0.28, t < S7B ? 0.9 : 0.45);
    const u = seg(t, 0, T); cam(L, v3(C.x + TUN - 16 + 4 * u, 20, 62 - 4 * u), v3(C.x + TUN + 6, 11, 0), 50);
    return (L) => {
      const pa = clamp((t - 0.1) / (S7A + 0.6)), pb = clamp((t - L.P('s7', 2, 0)) / (S7B + 0.9 - L.P('s7', 2, 0)));
      graph(L, 430, [{ kind: 'sharp', p: pa, col: '#ff7a3a', label: 'BLUNT: SLAM', la: seg(t, S7A, S7A + 0.3), lx: 360, ly: 520 },
                     { kind: 'soft', p: pb, col: '#6fd3ff', label: 'BEAK: SQUEEZE', la: seg(t, S7B, S7B + 0.3), lx: 740, ly: 600 }], seg(t, 0, 0.3));
      const ex = L.project(v3(C.x + TUN + 2, 5, 0)); shock(L, ex, S7A, t, 100, '#ffffff', 0.7); shock(L, ex, S7B, t, 45, '#bfeaff', 0.5);
      pop(L, 'BOOM!', 540, 1180, S7A, t, '#ff7a3a', 120, 1.0); pop(L, 'whoosh', 540, 1180, S7B, t, '#bfeaff', 90, 1.0);
    };
  },
  s8(L, t, T) {   // golden valley: the beak-nosed train slides out of the portal; logo slam
    mode(L, 'valley'); life(L, t); const x = valleyTrain(t, PX + 2, 26, 1, 0.0);
    const u = seg(t, 0, T); cam(L, v3(lerp(60, 66, u), lerp(6, 7, u), lerp(15, 17, u)), v3(lerp(PX + 6, PX + 40, u), 6, 0), 50);
    return (L) => {
      L.tag('NOT FOR LOOKS', 540, 330, 50, '#ffffff', seg(t, L.P('s8', 0, 0.3), L.P('s8', 0, 0.7)) * (1 - seg(t, L.P('s8', 1, 0.3), L.P('s8', 1, 0.45))));
      L.logoSlam(L.P('s8', 1, 0.5), t, 540, 640, 440);
    };
  },
  s9(L, t, T) {   // end card at the pond: the kingfisher back on its branch; guess; NEXT
    mode(L, 'pond'); const P = POND; K.bird.set(v3(P.x - 1.2, P.y + 10.55, P.z), 0.4 + 0.05 * Math.sin(t * 2), 0, 0, t);
    pondSplashRipples(t, [[-0.5, 12, -6, 0.6]]);
    const u = seg(t, 0, T); cam(L, v3(P.x + lerp(4, 7, u), P.y + lerp(8, 9, u), P.z + lerp(22, 26, u)), v3(P.x + 0.5, P.y + 9, P.z), 50);
    const p3 = L.P('s9', 3, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 120, 230, 840, 450, q); L.text('WATER IS HOW MANY', 540, 320, 52, '#ffffff', q); L.text('TIMES DENSER THAN AIR?', 540, 395, 52, '#ffffff', q);
      const b = seg(t, L.P('s9', 2, 0), L.P('s9', 2, 0.3)) * (1 - seg(t, p3 - 0.2, p3)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 520); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-110, -70, 220, 140, 30); c.fill(); c.restore(); L.text('#?', 540, 555, 96, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT YOUR GUESS ↓', 540, 640, 40, '#ffd23f', b);
      L.tag('NEXT: WHY DOES THIS SKYSCRAPER', 540, 330, 40, COL.accent, seg(t, p3 + 0.1, p3 + 0.4));
      L.tag('STAND ON STILTS?', 540, 400, 44, COL.accent, seg(t, p3 + 0.3, p3 + 0.6));
    };
  },
};
