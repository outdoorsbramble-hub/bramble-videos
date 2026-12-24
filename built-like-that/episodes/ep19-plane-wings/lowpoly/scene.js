// ep19 low-poly: Why do plane wings bend?
// Hook (real behaviour, exaggerated for clarity): above the clouds, turbulence. Frame 0 = the classic window-seat view along the wing, the wing
// already whipping up like a diving board (BUMP!); cut to the cabin: a young man in a window seat jolts, his drink jumps out of the cup, shocked.
// Then "Imagine a wing that couldn't bend" ("what if", made clear by the script): the same wing turns stiff grey, the same bump hits, nothing
// gives, the whole jolt slams into the cabin (drink flies up), strain glows at the wing root until it CRACKS (stops at the crack: nobody hurt,
// no break-up). Explanation: front view of the jet: lift holds the whole plane up so the wings curve upward; a gust hits, the wing flexes and soaks
// it up (cabin JOLT gauge stays green) "like a crumple zone" (callback to ep18). Real: March 2010, a brand-new airliner's wings bent upward in a
// test rig by about 25 ft (7.6 m) at 150% of the worst forces expected in service, and it held (Boeing release 28 Mar 2010; FAA 14 CFR 25.303 via
// migflug; AIN). Comparison stiff -> CRACK vs bendy -> bounces back, callback in the cabin (he relaxes, logo slam), sunset end card: window or aisle?
// New sets (unlike ep16-ep18: dawn beach, sunny street, crash hall): sky above a cloud deck from a window-seat camera, a head-on flying view, and a
// dark static-test hangar. Generic airliner, no livery, no makes on screen.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';

// person (a different, unnamed person every episode): young man, curly black hair, brown skin, purple hoodie, jeans, white trainers
export const PERSON = { seed: 1901, over: { hair: 'curly', hairCol: 0x1d1a18, beard: false, glasses: false, skin: 0xa86f48, top: 'hoodie', topCol: 0x7a4f8a,
  inner: 0xe2ddd2, bottom: 'jeans', bottomCol: 0x2e4466, shoeCol: 0xf0efe9, scarf: null, height: 1.8, build: 1.0 } };

const HC = 1.25;                    // hook: cut from the wing to the cabin
let G2 = 0, CRK = 0, S5C = 0;       // set in sfx() from phrase times (s2 gust, s2 crack, s5 crack)
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25, epno: 19,
  extra: { h: 1.0, s1: 0.3, s2: 0.5, s3: 0.4, s4: 0.5, s5: 0.9, s6: 0.8, s7: 1.0 },
  music: { mood: 'storm' },
  hot: ['bend?', 'wing,', 'diving', 'board!', 'terrifying?', 'meant', "couldn't", 'bend.', 'bump', 'nothing', 'gives.', 'jolt', 'cabin.', 'strain', 'root,', 'cracks.',
        'springs.', 'whole', 'plane', 'upward.', 'gust', 'flexes,', 'soaks', 'crumple', 'zone,', 'you.', 'lot.', '2010,', 'test', 'rig:', '25', 'feet!', '150%', 'worst',
        'held.', 'stiff', 'bendy', 'bounces', 'back.', 'wobbles,', 'relax.', 'reason.', 'window', 'aisle?', 'w', 'a!', 'next:', 'fizzy', 'bottoms.'],
  sfx: (L) => { G2 = L.P('s2', 1, 0.35); CRK = L.P('s2', 5, 0.45); S5C = L.P('s5', 0, 0.6); return [
    ['h', 0.0, 'bump', 0.95], ['h', 0.0, 'cabin', 0.35], ['h', 0.05, 'creak', 0.35], ['h', 0.95, 'bump', 0.6], ['h', HC + 0.08, 'clank', 0.3],
    ['s1', 0.0, 'wind', 0.4], ['s1', L.P('s1', 1, 0.2), 'bump', 0.5], ['s1', L.P('s1', 1, 0.4), 'creak', 0.3], ['s1', L.P('s1', 2, 0) - 0.1, 'cabin', 0.3], ['s1', L.P('s1', 3, 0) - 0.25, 'whoosh', 0.3],
    ['s2', 0.0, 'cabin', 0.3], ['s2', 0.4, 'whoosh', 0.25], ['s2', G2, 'bump', 1.0], ['s2', G2 + 0.04, 'clank', 0.45], ['s2', L.P('s2', 3, 0) - 0.05, 'bump', 0.9],
    ['s2', L.P('s2', 3, 0.05), 'crash', 0.3], ['s2', L.P('s2', 4, 0.2), 'creak', 0.55], ['s2', CRK, 'crack', 0.95], ['s2', CRK + 0.03, 'snap', 0.35],
    ['s3', 0.0, 'wind', 0.3], ['s3', L.P('s3', 4, 0), 'wind', 0.45], ['s3', L.P('s3', 4, 0.5), 'bump', 0.3], ['s3', L.P('s3', 8, 0) - 0.15, 'cabin', 0.3],
    ['s4', 0.0, 'hum', 0.12], ['s4', L.P('s4', 2, 0.1), 'creak', 0.4], ['s4', L.P('s4', 3, 0), 'creak', 0.45], ['s4', L.P('s4', 4, 0.2), 'creak', 0.3], ['s4', L.P('s4', 5, 0.1), 'slam', 0.55],
    ['s5', 0.0, 'wind', 0.3], ['s5', S5C - 0.25, 'bump', 0.5], ['s5', S5C, 'crack', 0.9], ['s5', L.P('s5', 1, 0) - 0.15, 'whoosh', 0.3], ['s5', L.P('s5', 1, 0.3), 'bump', 0.35],
    ['s6', 0.0, 'cabin', 0.3], ['s6', L.P('s6', 2, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'wind', 0.3], ['s7', L.P('s7', 2, 0) - 0.2, 'whoosh', 0.3],
  ]; },
};
export const SRC = [
  ['s1', 3, 'SOURCES: Mental Floss · SlashGear'],
  ['s2', 3, 'SOURCES: SlashGear · Mental Floss'],
  ['s3', 0, 'SOURCES: Mental Floss · Airways Magazine'],
  ['s4', 1, 'SOURCES: Boeing (28 Mar 2010) · AIN'],
  ['s4', 4, 'SOURCES: FAA 14 CFR 25.303 · Boeing'],
];

// ---------- helpers ----------
let K = null, L_ = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rrect(s, w, h, r, cx = 0, cy = 0) {
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const rrShape = (w, h, r) => rrect(new THREE.Shape(), w, h, r);
function ringGeo(w, h, r, t, depth) { const s = rrShape(w + 2 * t, h + 2 * t, r + t); s.holes.push(rrect(new THREE.Path(), w, h, r)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }); }

// cloud deck (from ep12): instanced flattened blobs streaming in -x (the plane flies +x)
class Deck {
  constructor(parent, { n = 420, cx = 0, cy = -45, z0 = -60, z1 = -1500, span = 1400, col = 0xf4f6f8 } = {}) {
    this.im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(col, { roughness: 1 }), n); this.im.frustumCulled = false; this.im.receiveShadow = true; parent.add(this.im);
    this.b = []; for (let i = 0; i < n; i++) this.b.push({ x: hash(i, 1) * span, y: cy + (hash(i, 2) - 0.5) * 10, z: lerp(z0, z1, Math.pow(hash(i, 3), 0.8)), s: 14 + 26 * hash(i, 4), q: hash(i, 5) });
    this.span = span; this.cx = cx; this.o = new THREE.Object3D();
  }
  update(t, v = 70) { this.b.forEach((c, i) => { const x = (((c.x - v * t) % this.span) + this.span) % this.span - this.span / 2 + this.cx;
    this.o.position.set(x, c.y, c.z); this.o.scale.set(c.s * 1.7, c.s * 0.42, c.s); this.o.rotation.set(0, c.q * 3, 0); this.o.updateMatrix(); this.im.setMatrixAt(i, this.o.matrix); });
    this.im.instanceMatrix.needsUpdate = true; }
}
// drink droplets (world space, gravity), from ep12
class Drops {
  constructor(parent, n, geo, material) { this.im = new THREE.InstancedMesh(geo, material, n); this.im.frustumCulled = false; parent.add(this.im); this.n = n; this.b = []; }
  reset() { this.b = []; }
  burst(p, t0, n = 20, spd = 1, size = 1, dir = v3(0, 1, 0), life = 0.9) { this.b.push({ p: p.clone(), t0, n, spd, size, dir, life }); }
  update(t, floor = 0.5) {
    const o = new THREE.Object3D(); let k = 0;
    for (const B of this.b) { const u = t - B.t0; if (u < 0) continue;
      for (let i = 0; i < B.n && k < this.n; i++) { if (u > B.life) continue; const th = hash(i, 1 + B.t0) * Math.PI * 2, sp = B.spd * (0.3 + hash(i, 4));
        const vx = B.dir.x * B.spd + Math.cos(th) * sp * 0.5, vz = B.dir.z * B.spd + Math.sin(th) * sp * 0.5, vy = B.dir.y * B.spd * (0.6 + 0.8 * hash(i, 2));
        const y = B.p.y + vy * u - 4.9 * u * u; if (y < floor) continue;
        o.position.set(B.p.x + vx * u, Math.min(y, 2.3), B.p.z + vz * u); o.scale.setScalar(B.size * (0.5 + hash(i, 5))); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix); } }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
  }
}

// ===== BENDABLE WING (new kit, ep19) =====
// Spanwise strip of N stations; each station = 4 points (leading edge, upper crest, trailing edge, lower crest). Bending moves every station up by
// w(s) = D * ((s - S0) / (S1 - S0))^2 (cantilever-like curve: flat at the root, steepest at the tip). Faces z = sd * s (sd = +1 / -1 side).
const S0 = 1.5, S1 = 16.4, WY0 = 3.0;
const LEf = (s) => (s < 2.2 ? 3 : 3 - ((s - 2.2) / 14.2) * 9.6), TEf = (s) => -3 - (s / 16.4) * 5.5;
const wOf = (D, s) => D * Math.pow(clamp((s - S0) / (S1 - S0)), 2), wSlope = (D, s) => (2 * D * clamp((s - S0) / (S1 - S0))) / (S1 - S0);
class Wing {
  constructor(parent, sd, mWhite, mStiff) {
    this.sd = sd; this.mW = mWhite; this.mS = mStiff; const N = 16; this.N = N;
    this.st = []; for (let i = 0; i <= N; i++) { const s = S0 + ((S1 - S0) * i) / N, le = LEf(s), te = TEf(s), c = le - te, th = 0.085 * c;
      this.st.push({ s, P: [[le, 0], [le - 0.3 * c, th], [te, 0.02], [le - 0.3 * c, -0.35 * th]] }); }
    const tri = []; const q = (a, b, c2, d) => { tri.push(a, b, c2, a, c2, d); };
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; q([i, k], [i + 1, k], [i + 1, k2], [i, k2]); }
    tri.push([N, 0], [N, 1], [N, 2], [N, 0], [N, 2], [N, 3]);
    this.rec = tri; this.pos = new Float32Array(tri.length * 3); this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    if (sd < 0) { for (let i = 0; i < tri.length; i += 3) { const t2 = tri[i + 1]; tri[i + 1] = tri[i + 2]; tri[i + 2] = t2; } }
    this.mesh = new THREE.Mesh(this.geo, mWhite); this.mesh.castShadow = this.mesh.receiveShadow = true; parent.add(this.mesh);
    // engine (nacelle + pylon) at s = 6.2 and a winglet at the tip ride on the bent wing
    this.eng = new THREE.Group(); parent.add(this.eng); const bel = mat(0x9aa6b1, { roughness: 0.5 }), dk = mat(0x23292f);
    const nac = add(this.eng, new THREE.CylinderGeometry(1.1, 1.0, 4, 14), bel, 0, -1.1, 0); nac.rotation.z = Math.PI / 2;
    const inl = add(this.eng, new THREE.CircleGeometry(0.95, 14), dk, 2.01, -1.1, 0); inl.rotation.y = Math.PI / 2;
    add(this.eng, new THREE.BoxGeometry(2.6, 0.9, 0.3), mWhite, 0.4, -0.35, 0); this.engS = 6.2;
    this.wl = new THREE.Group(); parent.add(this.wl); const wls = new THREE.Shape(); wls.moveTo(0, 0); wls.lineTo(-1.6, 0); wls.lineTo(-2.3, 2.0); wls.lineTo(-1.5, 2.0);
    this.wlm = add(this.wl, new THREE.ExtrudeGeometry(wls, { depth: 0.12, bevelEnabled: false }), mWhite, 0, 0, -0.06);
    this.set(0);
  }
  pt(D, i, k, y0 = WY0) { const S = this.st[i]; const [x, y] = S.P[k]; return v3(x, y0 + y + wOf(D, S.s), this.sd * S.s); }
  set(D, stiff = false) {
    this.D = D; const p = this.pos; let j = 0;
    for (const [i, k] of this.rec) { const S = this.st[i]; const [x, y] = S.P[k]; p[j++] = x; p[j++] = WY0 + y + wOf(D, S.s); p[j++] = this.sd * S.s; }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere();
    const m = stiff ? this.mS : this.mW; this.mesh.material = m; this.wlm.material = m;
    const s = this.engS, le = LEf(s); this.eng.position.set(le - 1.2, WY0 + wOf(D, s), this.sd * s); this.eng.rotation.x = -this.sd * Math.atan(wSlope(D, s));
    this.wl.position.set(LEf(S1) + 0.2, WY0 + wOf(D, S1) + 0.05, this.sd * S1); this.wl.rotation.x = -this.sd * Math.atan(wSlope(D, S1));
  }
  // world point on the wing (top surface) at span s, chord fraction f (0 = leading edge, 1 = trailing edge)
  world(s, f = 0.4, up = 0.12) { const x = lerp(LEf(s), TEf(s), f); return this.mesh.parent.localToWorld(v3(x, WY0 + up + wOf(this.D, s), this.sd * s)); }
}
// generic twin-engine airliner (white, no livery) with two bendable wings, faces +x (fuselage from ep12's jet())
class Jet {
  constructor(parent, { windowsLit = false } = {}) {
    const g = new THREE.Group(); parent.add(g); this.g = g; const w = mat(0xe2e7ec, { roughness: 0.45 }), dk = mat(0x22282e);
    this.mW = w; this.mS = mat(0x7d858e, { roughness: 0.6, metalness: 0.2 });
    const fus = add(g, new THREE.CylinderGeometry(2, 2, 30, 18), w, 0, 4.1, 0); fus.rotation.z = Math.PI / 2;
    const nose = add(g, new THREE.SphereGeometry(2, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), w, 15, 4.1, 0); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.6, 1);
    const tail = add(g, new THREE.ConeGeometry(2, 8, 18), w, -19, 4.6, 0); tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, 0.9);
    for (const sd of [1, -1]) {
      const hs = add(g, new THREE.BoxGeometry(3, 0.25, 6), w, -19.5, 5.2, sd * 3.4); hs.rotation.y = sd * 0.35;
      for (let i = 0; i < 26; i++) add(g, new THREE.BoxGeometry(0.42, 0.55, 0.08), dk, 11 - i * 1.0, 4.85, sd * 1.93);
    }
    const fin = new THREE.Shape(); fin.moveTo(-13, 0); fin.lineTo(-21, 0); fin.lineTo(-23, 7.5); fin.lineTo(-20, 7.5);
    const fm = add(g, new THREE.ExtrudeGeometry(fin, { depth: 0.35, bevelEnabled: false }), mat(0x2f7f9a, { roughness: 0.5 }), 0, 5.5, -0.17);
    const cw = add(g, new THREE.BoxGeometry(1.2, 0.5, 3.0), dk, 15.4, 5.2, 0); cw.rotation.z = -0.5;
    const belly = add(g, new THREE.BoxGeometry(9, 0.6, 3.2), mat(0xd9dde2), 0, 2.35, 0);
    this.wings = [new Wing(g, 1, w, this.mS), new Wing(g, -1, w, this.mS)];
  }
  set(D, stiff = false, D2 = D) { this.wings[0].set(D, stiff); this.wings[1].set(D2, stiff); }
}
// turbulence: damped wing oscillation after each bump (t0, amplitude), on top of the steady 1 g upward curve D0
function flex(t, bumps, D0 = 0.9, f = 1.4, k = 1.6) { let D = D0; for (const [t0, A] of bumps) { const u = t - t0; if (u >= 0) D += A * Math.exp(-k * u) * Math.cos(2 * Math.PI * f * u); } return D; }
function bob(t, bumps, A = 0.25) { let y = 0; for (const [t0, a] of bumps) { const u = t - t0; if (u >= 0) y += A * a * Math.exp(-4 * u) * Math.sin(2 * Math.PI * 1.6 * u); } return y; }

// ---------- cabin geometry (from ep12: aisle along x, window wall at z = WZ) ----------
const WZ = -1.6, WY = 1.12, WW = 0.30, WH = 0.42, WR = 0.12, PITCH = 0.53, HX = -0.2;
const WXS = Array.from({ length: 21 }, (_, i) => (i - 10) * PITCH + HX);
const OX = v3(4000, 0, 0);           // flying jet set
const OL = v3(-4000, 0, 0);          // static-test hangar
const SEAT = v3(-0.13, 0, -1.17);

export function setup(L) {
  L.lights(v3(-0.3, 0.8, -0.55), 30); K = {}; L.camera.near = 0.03; L_ = L;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { day: skyTex([[0, '#2a5f9e'], [0.55, '#86b6df'], [1, '#e3eef6']]), storm: skyTex([[0, '#334a63'], [0.55, '#8a9bab'], [1, '#d5dde3']]),
    sunset: skyTex([[0, '#3a3f78'], [0.5, '#d9826a'], [1, '#f7d39a']]), hall: skyTex([[0, '#0b1420'], [1, '#1d2a38']]) };
  L.scene.fog = new THREE.Fog(0xd5dde3, 150, 1600);
  K.drink = new Drops(L.scene, 120, new THREE.IcosahedronGeometry(0.0055, 0), mat(0x7a4a22, { roughness: 0.25 }));

  // ===== CABIN =====
  const C = new THREE.Group(); L.scene.add(C); K.cab = C;
  const wallM = mat(0xe9e6df, { roughness: 0.7 }), trimM = mat(0xcfccc5), seatM = mat(0x3b3f6e), seatM2 = mat(0x4a5090), headM = mat(0xd9dde3), floorM = mat(0x55606e, { roughness: 1 });
  { const s = new THREE.Shape(); s.moveTo(-6, 0.35); s.lineTo(6, 0.35); s.lineTo(6, 1.95); s.lineTo(-6, 1.95); s.lineTo(-6, 0.35);
    WXS.forEach((x) => s.holes.push(rrect(new THREE.Path(), WW, WH, WR, x, WY)));
    const w = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), wallM); w.position.z = WZ; w.receiveShadow = true; C.add(w);
    add(C, new THREE.BoxGeometry(12, 0.4, 0.12), trimM, 0, 0.2, WZ + 0.1);
    add(C, new THREE.BoxGeometry(12, 0.05, 4), floorM, 0, 0.0, 0);
    K.bin = add(C, new THREE.BoxGeometry(12, 0.42, 0.62), mat(0xf1efea), 0, 2.15, WZ + 0.38); K.bin.rotation.x = -0.18;
    add(C, new THREE.BoxGeometry(12, 0.06, 0.66), mat(0xbfc4cc), 0, 1.92, WZ + 0.42);
    add(C, new THREE.BoxGeometry(12, 0.1, 3.4), mat(0xf4f3ef), 0, 2.5, 0);
    K.strip = mat(0xfff6dc, { emissive: 0xfff0c8, emissiveIntensity: 0.8 });
    for (let i = 0; i < 12; i++) add(C, new THREE.BoxGeometry(0.5, 0.03, 0.08), K.strip, -5.5 + i, 1.89, WZ + 0.7);
    // seatbelt sign panels above the row (lit amber in turbulence)
    K.belt = mat(0x4a4a4a, { emissive: 0xffb020, emissiveIntensity: 0 });
    for (const x of [-1.6, 0.05]) add(C, new THREE.BoxGeometry(0.16, 0.05, 0.1), K.belt, x, 1.87, WZ + 0.95); }
  WXS.forEach((x) => {
    const bz = add(C, ringGeo(WW, WH, WR, 0.07, 0.06), trimM, x, WY, WZ); bz.castShadow = false;
    const shade = add(C, new THREE.BoxGeometry(WW + 0.02, 0.03, 0.05), mat(0xdedbd3), x, WY + WH / 2 + 0.01, WZ + 0.02); shade.castShadow = false;
    const sp = add(C, new THREE.ShapeGeometry(rrShape(WW, WH, WR), 6), new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false }), x, WY, WZ + 0.03); sp.castShadow = false;
  });
  K.rowAhead = new THREE.Group(); C.add(K.rowAhead); K.seats = new THREE.Group(); C.add(K.seats);
  const seat = (parent, x, z, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    add(g, new THREE.BoxGeometry(0.5, 0.14, 0.44), col, 0.02, 0.43, 0); const bk = add(g, new THREE.BoxGeometry(0.12, 0.8, 0.44), col, -0.26, 0.86, 0); bk.rotation.z = -0.1;
    add(g, new THREE.BoxGeometry(0.06, 0.2, 0.4), headM, -0.27, 1.2, 0).rotation.z = -0.1; add(g, new THREE.BoxGeometry(0.08, 0.36, 0.36), mat(0x30343a), 0.0, 0.2, 0);
    for (const sd of [-1, 1]) add(g, new THREE.BoxGeometry(0.42, 0.05, 0.05), mat(0x5a606a), -0.02, 0.64, sd * 0.235); return g; };
  for (let r = -6; r <= 1; r++) { const par = r === 1 ? K.rowAhead : K.seats; for (const z of [-1.17, -0.7, -0.23]) seat(par, r * 0.82, z, r % 2 ? seatM : seatM2); for (const z of [0.95, 1.42]) seat(par, r * 0.82, z, seatM); }
  K.others = [];
  [[-1.64, -0.23, 23], [-2.46, -1.17, 41], [-3.28, -0.7, 57], [-1.64, 1.42, 66], [-0.82, 0.95, 88]].forEach(([x, z, sd]) => { const p = new Person(C, { spec: personSpec(sd) }); K.others.push({ p, x, z, sd }); });
  K.person = new Person(C, { spec: personSpec(PERSON.seed, PERSON.over), mug: true });
  K.deckC = new Deck(L.scene, { cx: 0, cy: -60, z0: -90, z1: -1400 });
  // the wing seen through the windows (same kit), root just outside the wall, behind and below his row
  K.cabWingG = new THREE.Group(); K.cabWingG.position.set(-2.0, -2.5, WZ - 0.6); C.add(K.cabWingG);
  K.cabWing = new Wing(K.cabWingG, -1, mat(0xeef1f3, { roughness: 0.45 }), mat(0x7d858e, { roughness: 0.6 }));

  // ===== FLYING JET =====
  const X = new THREE.Group(); X.position.copy(OX); L.scene.add(X); K.ext = X;
  K.jetG = new THREE.Group(); X.add(K.jetG); K.jet = new Jet(K.jetG);
  K.deckX = new Deck(L.scene, { cx: OX.x, cy: -110, z0: 500, z1: -1400, n: 560, span: 1600 });

  // ===== STATIC-TEST HANGAR =====
  const H = new THREE.Group(); H.position.copy(OL); L.scene.add(H); K.hall = H;
  { const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a323c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,210,63,0.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
    gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(12, 12); const fl = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; H.add(fl); }
  const wallH = mat(0x3a4552, { roughness: 1 });
  add(H, new THREE.BoxGeometry(2, 40, 140), wallH, -40, 20, 0);
  add(H, new THREE.BoxGeometry(140, 40, 2), wallH, 0, 20, -45);
  K.jetH = new Jet(H);
  const yel = mat(0xe8b923, { roughness: 0.6 }), steel = mat(0x5d6873, { roughness: 0.5, metalness: 0.3 });
  for (const x of [-12, 12]) for (const sd of [1, -1]) add(H, new THREE.BoxGeometry(1.2, 2.1, 1.2), yel, x * 0.6, 1.05, sd * 0.0 + (x < 0 ? 0 : 0));
  add(H, new THREE.BoxGeometry(1.6, 2.1, 1.6), yel, 0, 1.05, 0); add(H, new THREE.BoxGeometry(1.4, 2.6, 1.4), yel, -16, 1.3, 0);
  // overhead gantry with pull rods to the wing (both sides)
  K.rods = []; const GY = 15;
  for (const sd of [1, -1]) {
    add(H, new THREE.BoxGeometry(14, 0.8, 0.8), yel, -3, GY, sd * 9.5); add(H, new THREE.BoxGeometry(0.8, 0.8, 16), yel, -9, GY, sd * 9.5);
    for (const zz of [3, 16.5]) add(H, new THREE.BoxGeometry(0.8, GY, 0.8), yel, -10.5, GY / 2, sd * zz);
    add(H, new THREE.BoxGeometry(0.8, 0.8, 14), yel, -10.5, GY, sd * 9.8); add(H, new THREE.BoxGeometry(12, 0.8, 0.8), yel, -4.5, GY, sd * 16.5);
    for (const s of [5.5, 9.5, 13.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 6), steel); r.castShadow = true; H.add(r); K.rods.push({ r, s, sd }); }
  }
  // tip ruler (yellow/black pole) beside the right-hand wing tip
  { const pole = new THREE.Group(); pole.position.set(-8.2, 0, 18.4); H.add(pole);
    for (let i = 0; i < 9; i++) add(pole, new THREE.BoxGeometry(0.35, 1, 0.35), i % 2 ? mat(0x1b1d22) : yel, 0, 0.5 + i, 0); K.pole = pole; }
  // hangar lights
  K.hallLamps = mat(0xfff4d8, { emissive: 0xfff0c8, emissiveIntensity: 1.2 });
  for (let i = 0; i < 4; i++) for (const zz of [-20, 0, 20]) add(H, new THREE.BoxGeometry(3, 0.2, 0.8), K.hallLamps, -30 + i * 14, 24, zz);
}

function mode(L, m) {   // 'cab' | 'ext' | 'hall' | 'sun'
  const cab = m === 'cab', ext = m === 'ext' || m === 'sun';
  K.cab.visible = cab; K.ext.visible = ext; K.hall.visible = m === 'hall';
  K.deckC.im.visible = cab; K.deckX.im.visible = ext;
  L.scene.background = K.bg[{ cab: 'storm', ext: 'storm', hall: 'hall', sun: 'sunset' }[m]];
  const F = { cab: [0xd5dde3, 150, 1600], ext: [0xd5dde3, 150, 1700], hall: [0x1d2a38, 40, 160], sun: [0xf2c890, 150, 1700] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { cab: [0xeef2f6, 0x6a6258, 1.55, 0xfff4e2, 2.0], ext: [0xe3ebf3, 0x8a96a2, 1.45, 0xfff6e8, 2.4], hall: [0xdbe4ee, 0x2a323c, 1.2, 0xfff2dc, 2.2], sun: [0xffe6cf, 0x5a4a50, 1.4, 0xffc890, 2.3] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.drink.reset(); K.rowAhead.visible = false; K.belt.emissiveIntensity = 0; K.jetG.position.set(0, 0, 0); K.jetG.rotation.set(0, 0, 0);
}
function cam(L, E, T, fov = 50, roll = 0) {
  L.camera.up.set(Math.sin(roll), Math.cos(roll), 0); L.look(E, T, fov);
  K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.3, 0.8, -0.55).multiplyScalar(60));
}
function seated(p, t, st = {}, sip = 0) {   // from ep12 (seated pose on top of Person.update), plus grip = right hand on the armrest
  const k = p.k; p.update(t, { pos: v3(st.x ?? SEAT.x, 0.5 - 0.86 * k + (st.lift || 0), st.z ?? SEAT.z), yaw: Math.PI / 2, ...st });
  p.legs.forEach((Lg) => { Lg.hip.rotation.set(-1.42, 0, Lg.sd * 0.06); Lg.knee.rotation.set(1.45, 0, 0); Lg.ankle.rotation.set(-0.05, 0, 0); });
  p.spine.rotation.x += -0.06 - 0.12 * (st.jolt || 0); p.head.rotation.x -= 0.25 * (st.jolt || 0);
  if (st.jolt) { const a = p.arms[0]; a.sh.rotation.x -= 0.6 * st.jolt; a.el.rotation.x -= 0.9 * st.jolt; }
  if (sip > 0) { const a = p.arms[1]; a.sh.rotation.x = lerp(a.sh.rotation.x, -1.05, sip); a.sh.rotation.z = lerp(a.sh.rotation.z, -0.35, sip); a.el.rotation.x = lerp(a.el.rotation.x, -2.25, sip); p.head.rotation.x += 0.12 * sip; }
}
function others(t, jolt = 0) { K.others.forEach(({ p, x, z }, i) => { p.update(t + i * 1.7, { pos: v3(x + 0.13, 0.5 - 0.86 * p.k + 0.04 * jolt, z), yaw: Math.PI / 2, look: [0.2 * Math.sin(t * 0.4 + i), 0.1 * jolt], blinkOff: i, expr: jolt > 0.3 ? 'shock' : 'calm' });
  p.legs.forEach((Lg) => { Lg.hip.rotation.set(-1.42, 0, 0); Lg.knee.rotation.set(1.45, 0, 0); }); p.spine.rotation.x -= 0.1 * jolt; }); }
function life(t, v = 70) { K.deckC.update(t, v); K.deckX.update(t, v * 0.9); K.drink.update(t, 0.45); }
const J = (x, y, z) => OX.clone().add(v3(x, y, z));
const HL = (x, y, z) => OL.clone().add(v3(x, y, z));
const jw = (p) => K.jetG.localToWorld(p.clone());
// window-seat view along the right wing (z+), camera rides with the jet body
function wingView(L, t, D, stiff, shake = 0, push = 0) {
  K.jet.set(D, stiff); K.jetG.updateMatrixWorld(true);
  const sh = v3(Math.sin(t * 53) * shake, Math.sin(t * 61 + 1) * shake, 0);
  const E = jw(v3(-7.6 + 0.4 * push, 4.45 + 0.15 * push, 2.3 + 1.6 * push)).add(sh), T = jw(v3(-5.8, 3.4 + 0.35 * D, 14.0));
  cam(L, E, T, 56 - 6 * push, 0.0);
}
// head-on view of the right wing from ahead
function frontView(L, D, stiff, u = 0, base = J) {
  const jet = base === J ? K.jet : K.jetH; jet.set(D, stiff);
  cam(L, base(lerp(36, 34, u), 3.7, lerp(8.4, 8.0, u)), base(0, lerp(4.9, 5.2, u), 7.9), 50);
}
function cabCam(L, t, shake = 0, close = 0) {
  const E0 = v3(0.85, 1.36, -0.62), T = v3(-0.13, 1.2, -1.3), E = E0.clone().lerp(T, 0.38 * close);
  E.x += Math.sin(t * 57) * shake; E.y += Math.sin(t * 49 + 2) * shake; cam(L, E, T, 52 - 6 * close);
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do plane wings', 540, 245, 84, '#ffffff', a); L.text('BEND?', 540, 385, 140, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
// motion streaks above/below the bouncing tip (shows the whip direction)
function whip(L, tip, vy, a) { if (!tip || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * clamp(Math.abs(vy) / 3); c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.lineCap = 'round';
  const d = -Math.sign(vy) * 1; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(tip[0] + i * 34, tip[1] + d * 40); c.lineTo(tip[0] + i * 34, tip[1] + d * (40 + 70 * clamp(Math.abs(vy) / 3))); c.stroke(); } c.restore(); }
// glowing crack across the wing root between two screen points (grows with u)
function crack2D(L, A, B, u, t) {
  if (!A || !B || u <= 0) return; const c = L.ctx; const n = 9, pts = [];
  for (let i = 0; i <= n; i++) { const f = i / n; pts.push([lerp(A[0], B[0], f) + (i % 2 ? 1 : -1) * 16 * (i > 0 && i < n ? 1 : 0), lerp(A[1], B[1], f) + (hash(i, 3) - 0.5) * 22]); }
  const m = Math.max(1, Math.floor(n * clamp(u)));
  const draw = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= m; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = '#ff8a3d'; c.shadowBlur = 30; draw(16, 'rgba(255,120,40,0.85)'); c.shadowBlur = 0; draw(6, '#fff4dc');
  // a few branch cracks
  for (let i = 2; i < m; i += 3) { c.strokeStyle = '#fff4dc'; c.lineWidth = 4; c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i][0] + 26, pts[i][1] - 30); c.stroke(); }
  c.restore();
}
function glow(L, p, r, a, col = '255,120,40') { if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${col},${0.75 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }
function upArrows(L, wing, ss, len, col, a, lw = 12, gap = 0.7) { if (a <= 0) return; for (const s of ss) { const top = wing.world(s, 0.45, -0.3 - gap), bot = top.clone().add(v3(0, -len, 0)); const A = L.project(bot), B = L.project(top); if (A && B) L.arrow(A[0], A[1], B[0], B[1], col, a, lw); } }

// ---------- scenes ----------
const HB = [[-0.12, 1.7], [0.95, 1.5]];          // hook bumps (already whipping at frame 0)
export const SCENES = {
  h(L, t, T) {
    if (t < HC) {   // window-seat view: the wing whipping up and down above the clouds
      mode(L, 'ext'); const D = flex(t, HB), D2 = flex(t + 0.02, HB);
      K.jetG.position.y = bob(t, HB); wingView(L, t, D, false, 0.03 * Math.exp(-3 * Math.max(0, t)));
      life(t, 85);
      return (L) => {
        title(L);
        const tip = L.project(K.jet.wings[0].world(16.2, 0.3, 0.2)); whip(L, tip, (D2 - D) / 0.02, 1);
        pop(L, 'BUMP!', 300, 1010, 0.0, t, '#ffd23f', 110, 1.0); pop(L, 'BUMP!', 760, 1080, 0.95, t, '#ffd23f', 90, 0.9);
      };
    }
    mode(L, 'cab'); const u = t - HC; K.belt.emissiveIntensity = 1.2;
    if (u >= 0) K.drink.burst(K.person.handWorld(true).add(v3(0, 0.08, 0)), HC + 0.04, 34, 1.4, 1, v3(0.2, 1, 0.25));
    const jt = Math.sin(Math.PI * clamp(u / 0.8));
    seated(K.person, t, { expr: 'shock', look: [lerp(0.4, 0.95, seg(u, 0.2, 0.6)), -0.05], jolt: jt, lift: 0.05 * jt });
    others(t, jt); K.cabWing.set(flex(t, HB)); cabCam(L, t, 0.012 * Math.exp(-u * 4)); life(t);
    return (L) => { title(L); pop(L, 'WHOA!', 800, 760, HC + 0.05, t, '#ffd23f', 92, 1.1); };
  },
  s1(L, t, T) {
    const p2 = L.P('s1', 2, 0) - 0.1, p3 = L.P('s1', 3, 0) - 0.1;
    const SB = [[-0.5, 1.6], [L.P('s1', 1, 0.2), 1.7]];
    if (t < p2) {   // closer on the tip: "flapping like a diving board"
      mode(L, 'ext'); const D = flex(t, SB), D2 = flex(t + 0.02, SB); K.jetG.position.y = bob(t, SB);
      const u = seg(t, 0, p2); wingView(L, t, D, false, 0, 0.6 + 0.4 * u); life(t, 85);
      return (L) => {
        const tip = L.project(K.jet.wings[0].world(16.2, 0.3, 0.2)); whip(L, tip, (D2 - D) / 0.02, 1);
        L.stamp('LIKE A DIVING BOARD!', 540, 330, '#ffd23f', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)), 66);
        if (tip) { const a = seg(t, 0.1, 0.4); L.tag('WING TIP', clamp(tip[0], 200, 880), tip[1] - 120, 38, '#ffffff', a * (1 - seg(t, L.P('s1', 1, 0) - 0.2, L.P('s1', 1, 0)))); }
      };
    }
    if (t < p3) {   // "Terrifying?" his worried face, close
      mode(L, 'cab'); K.belt.emissiveIntensity = 1.2; const u = seg(t, p2, p3);
      seated(K.person, t, { expr: 'worried', look: [0.45, -0.05], react: { kind: 'squint', u: seg(t, p2, p2 + 0.4) } });
      others(t, 0.2); K.cabWing.set(flex(t, SB)); cabCam(L, t, 0.004, 0.6 + 0.4 * u); life(t);
      return (L) => { L.text('TERRIFYING?', 540, 330, 92, '#ff6a5a', seg(t, p2 + 0.05, p2 + 0.3)); };
    }
    // "It's actually meant to do that": outside, the whole jet riding the bumps, wings flexing
    mode(L, 'ext'); const SB2 = [[p3 - 0.2, 1.4], [p3 + 0.9, 1.0]]; const u = seg(t, p3, T);
    K.jetG.position.y = bob(t, SB2, 0.4); K.jet.set(flex(t, SB2), false, flex(t - 0.05, SB2));
    cam(L, J(lerp(-30, -24, u), lerp(9, 8, u), lerp(46, 40, u)), J(-1, 4.5, 4), 50); life(t, 85);
    return (L) => { const a = seg(t, p3 + 0.1, p3 + 0.4); L.stamp('MEANT TO BEND', 540, 330, '#5fe08a', a, 80); mark(L, 870, 470, true, seg(t, p3 + 0.3, p3 + 0.6), 0.9); };
  },
  s2(L, t, T) {
    const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p3 = L.P('s2', 3, 0) - 0.1, p4 = L.P('s2', 4, 0) - 0.1;
    if (t < p3) {   // the wing turns stiff; the same bump hits; nothing gives (the whole jet jolts)
      mode(L, 'ext'); const st = seg(t, 0.3, 0.9);
      const D = lerp(flex(t, [[-0.8, 1.0]]), 0.9, st);
      const jolt = t > G2 ? 1.1 * Math.exp(-5 * (t - G2)) * Math.sin(2 * Math.PI * 2.2 * (t - G2)) : 0;
      K.jetG.position.y = jolt; K.jetG.rotation.x = 0.04 * jolt;
      wingView(L, t, D, st > 0.5, t > G2 ? 0.08 * Math.exp(-4 * (t - G2)) : 0); life(t, 85);
      return (L) => {
        const flash = st > 0 && st < 1 ? 0.5 * Math.sin(Math.PI * st) : 0; if (flash > 0) { L.ctx.fillStyle = `rgba(255,255,255,${flash})`; L.ctx.fillRect(0, 0, 1080, 1920); }
        L.text('IMAGINE:', 540, 250, 66, '#ffffff', seg(t, 0.15, 0.4));
        L.stamp('A STIFF WING', 540, 360, '#c9d1d9', seg(t, 0.5, 0.8), 84);
        // gust arrows from below
        const ga = seg(t, G2 - 0.5, G2 - 0.1) * (1 - seg(t, G2 + 0.6, G2 + 1.0));
        upArrows(L, K.jet.wings[0], [6, 10, 14], 6, '#ff8a3d', ga, 14, 0.9);
        if (ga > 0) L.tag('GUST', 300, 1180, 44, '#ff8a3d', ga);
        pop(L, 'BUMP!', 760, 1000, G2, t, '#ffd23f', 104, 0.9);
        L.tag("NOTHING GIVES", 540, 1250, 50, '#ff6a5a', seg(t, p2, p2 + 0.3));
      };
    }
    if (t < p4) {   // the whole jolt slams into the cabin: the drink flies up, everyone lurches
      mode(L, 'cab'); K.belt.emissiveIntensity = 1.2; const u = t - p3, ti = 0.15;
      if (u > ti) K.drink.burst(K.person.handWorld(true).add(v3(0, 0.08, 0)), p3 + ti + 0.02, 60, 2.6, 1.15, v3(0.15, 1, 0.3), 1.2);
      const jt = u > ti ? Math.exp(-2.2 * (u - ti)) * Math.abs(Math.sin(Math.PI * clamp((u - ti) / 0.5) + 0.0)) * 1.4 : 0;
      seated(K.person, t, { expr: u > ti ? 'shock' : 'worried', look: [0.6, 0.15 * jt], jolt: clamp(jt), lift: 0.09 * clamp(jt) });
      others(t, clamp(jt)); K.cabWing.set(0.9, true); K.bin.position.y = 2.15 + 0.03 * jt * Math.sin(t * 60);
      cabCam(L, t, u > ti ? 0.035 * Math.exp(-3 * (u - ti)) : 0, 0.15); life(t);
      return (L) => { pop(L, 'SLAM!', 780, 720, p3 + ti, t, '#ff6a5a', 120, 1.1); L.tag('THE WHOLE JOLT → CABIN', 540, 330, 48, '#ff6a5a', seg(t, p3 + 0.3, p3 + 0.6)); };
    }
    // the strain piles up at the root ... CRACK (close on the root, stiff wing)
    mode(L, 'ext'); const u = seg(t, p4, T);
    K.jet.set(0.9, true); K.jetG.position.y = 0.05 * Math.sin(t * 3);
    const shake = t > CRK ? 0.05 * Math.exp(-5 * (t - CRK)) : 0.006 * seg(t, p4, CRK);
    cam(L, J(lerp(-11, -10, u), lerp(8.0, 7.4, u), lerp(8.0, 7.2, u)).add(v3(Math.sin(t * 57) * shake, Math.sin(t * 43) * shake, 0)), J(-0.5, 3.4, 2.6), 46); life(t, 85);
    return (L) => {
      const w = K.jet.wings[0], A = L.project(w.world(2.6, 0.0, 0.25)), B = L.project(w.world(2.6, 1.0, 0.1)), M = L.project(w.world(2.6, 0.45, 0.2));
      const sa = seg(t, p4 + 0.1, CRK);
      glow(L, M, 120 + 120 * sa, sa * (0.75 + 0.25 * Math.sin(t * 9)));
      L.gauge(t < CRK ? 0.25 + 0.75 * sa : 1, seg(t, p4, p4 + 0.3), 'STRAIN AT THE ROOT', 0.85, 520);
      if (M) L.tag('ROOT', clamp(M[0], 200, 880), M[1] + 120, 40, '#ff8a3d', seg(t, p4 + 0.2, p4 + 0.5));
      crack2D(L, A, B, seg(t, CRK, CRK + 0.25), t);
      pop(L, 'CRACK!', 540, 1120, CRK, t, '#ffd23f', 120, 1.3);
      mark(L, 860, 760, false, seg(t, CRK + 0.35, CRK + 0.6), 1.0);
    };
  },
  s3(L, t, T) {
    const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0), p6 = L.P('s3', 6, 0), p7 = L.P('s3', 7, 0), p8 = L.P('s3', 8, 0) - 0.1;
    if (t >= p8) {   // "before it reaches you": calm cabin, he relaxes a bit
      mode(L, 'cab'); seated(K.person, t, { expr: 'calm', look: [0.7, 0.0] }); others(t, 0); K.cabWing.set(flex(t, [[p5, 0.8]])); cabCam(L, t, 0.002, 0.2); life(t);
      return (L) => { L.tag('...BEFORE IT REACHES YOU', 540, 330, 46, '#5fe08a', seg(t, p8 + 0.05, p8 + 0.3)); };
    }
    mode(L, 'ext'); const u = seg(t, 0, p8);
    // springs: a gentle bounce; in flight: the curve builds up (lift holds the plane); gust: the wing flexes up and rings down
    const D0 = lerp(0.1, 1.2, seg(t, p2, p3 + 0.6));
    const D = flex(t, [[0.2, 0.8], [p5 - 0.15, 1.8]], D0, 1.1, 1.3), D2 = flex(t + 0.02, [[0.2, 0.8], [p5 - 0.15, 1.8]], D0, 1.1, 1.3);
    K.jetG.position.y = 0.15 * bob(t, [[p5 - 0.15, 1]]); frontView(L, D, false, u); life(t, 85);
    return (L) => {
      const w = K.jet.wings[0];
      L.stamp('GIANT SPRINGS', 540, 330, '#6fd3ff', seg(t, 0.2, 0.5) * (1 - seg(t, p1 - 0.2, p1)), 84);
      const la = seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.3, p4));
      upArrows(L, w, [5, 9, 13], 4.5, '#6fd3ff', la, 13, 0.6);
      if (la > 0) L.tag('LIFT', 540, 1230, 50, '#6fd3ff', la);
      L.stamp('HOLDS THE WHOLE PLANE UP', 540, 330, '#6fd3ff', seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.1, p3 + 0.1)), 56);
      L.stamp('SO IT CURVES UP', 540, 330, '#ffd23f', seg(t, p3, p3 + 0.3) * (1 - seg(t, p4 - 0.2, p4)), 70);
      const ga = seg(t, p4, p4 + 0.25) * (1 - seg(t, p5 + 0.3, p5 + 0.6));
      upArrows(L, w, [7, 11, 15], 6, '#ff8a3d', ga, 15, 0.9); if (ga > 0) L.tag('GUST', 540, 1230, 50, '#ff8a3d', ga);
      const tip = L.project(w.world(16.2, 0.3, 0.2)); whip(L, tip, (D2 - D) / 0.02, seg(t, p5, p5 + 0.2));
      L.stamp('THE WING FLEXES', 540, 330, '#ffd23f', seg(t, p5, p5 + 0.25) * (1 - seg(t, p6 - 0.2, p6)), 76);
      const ja = seg(t, p6, p6 + 0.3);
      L.gauge(0.12 + 0.1 * Math.max(0, Math.sin((t - p6) * 4)) * Math.exp(-(t - p6)), ja, 'JOLT IN THE CABIN', 0.8, 520);
      L.tag('SOAKS IT UP', 540, 1230, 50, '#5fe08a', ja * (1 - seg(t, p7 - 0.2, p7)));
      L.tag('SAME TRICK AS A CRUMPLE ZONE', 540, 1230, 42, '#ffd23f', seg(t, p7, p7 + 0.3));
    };
  },
  s4(L, t, T) {   // March 2010 static test: wings pulled up ~25 ft (7.6 m) at 150% of the worst expected load; it held
    mode(L, 'hall'); const p1 = L.P('s4', 1, 0), p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0), p4 = L.P('s4', 4, 0), p5 = L.P('s4', 5, 0);
    const lu = seg(t, p2 + 0.2, p3 + 0.4);                       // load ramps to 150 %
    const DMAX = 4.1;                                         // 7.6 m of a ~30 m semi-span, scaled to this model's 14.9 m wing
    const D = 0.05 + (DMAX - 0.05) * lu + (lu >= 1 ? 0.03 * Math.sin(t * 2) : 0);
    K.jetH.set(D, false); K.jetH.g.updateMatrixWorld(true);
    K.rods.forEach(({ r, s, sd }) => { const w = K.jetH.wings[sd > 0 ? 0 : 1]; const a = w.world(s, 0.4, 0.1), b = a.clone(); b.y = OL.y + 15; L.setRod(r, a, b); });
    const u = seg(t, 0, T);
    cam(L, HL(lerp(46, 43, u), lerp(7.5, 8.5, u), lerp(15.0, 15.5, u)), HL(0, lerp(5.5, 7.0, lu), 13.0), 50);
    return (L) => {
      const q = seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.3, p3));
      panel(L, 170, 250, 740, 200, q); L.text('MARCH 2010', 540, 335, 72, '#ffd23f', q); L.text('BRAND-NEW AIRLINER · TEST RIG', 540, 405, 36, '#ffffff', q);
      L.tag('PULLED UP ↑', 540, 1230, 50, '#ffd23f', seg(t, p2 + 0.2, p2 + 0.5) * (1 - seg(t, p3 - 0.2, p3)));
      // ruler bracket at the right-hand tip: flat height -> bent height
      const w = K.jetH.wings[0]; const tipNow = w.world(16.4, 0.5, 0.0), tip0 = tipNow.clone(); tip0.y = OL.y + WY0 + 0.05;
      const A = L.project(tip0.clone().add(v3(0, 0, 1.6))), B = L.project(tipNow.clone().add(v3(0, 0, 1.6)));
      const ra = seg(t, p3, p3 + 0.3);
      if (A && B && ra > 0) { const c = L.ctx; c.save(); c.globalAlpha = ra; c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.beginPath(); c.moveTo(A[0] - 30, A[1]); c.lineTo(A[0] + 30, A[1]); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.moveTo(B[0] - 30, B[1]); c.lineTo(B[0] + 30, B[1]); c.stroke(); c.restore();
        L.text('≈ 25 FT', B[0] - 40, (A[1] + B[1]) / 2 - 10, 78, '#ffd23f', ra, 'right'); L.text('(7.6 M)', B[0] - 40, (A[1] + B[1]) / 2 + 60, 46, '#ffffff', ra, 'right'); }
      const ga = seg(t, p4, p4 + 0.3);
      L.gauge(lerp(0.55, 1.0, seg(t, p4, p4 + 1.6)), ga, 'LOAD: 150% OF THE WORST EXPECTED', 0.667, 520);
      if (ga > 0) L.text('100% ▲', 140 + 800 * 0.667, 620, 30, '#ff8a8a', ga, 'center', 'JetBrains Mono', 6);
      L.stamp('IT HELD', 540, 330, '#5fe08a', seg(t, p5, p5 + 0.25), 96); mark(L, 860, 760, true, seg(t, p5 + 0.15, p5 + 0.4), 1.0);
    };
  },
  s5(L, t, T) {   // stiff -> CRACK, bendy -> bounces back (same head-on framing, one after the other)
    const p1 = L.P('s5', 1, 0) - 0.1; mode(L, 'ext');
    if (t < p1) {
      const jolt = t > S5C - 0.15 ? 0.6 * Math.exp(-5 * (t - S5C + 0.15)) * Math.sin(2 * Math.PI * 2 * (t - S5C + 0.15)) : 0; K.jetG.position.y = jolt;
      frontView(L, 1.0, true, 0.3); life(t, 85);
      return (L) => { const w = K.jet.wings[0];
        upArrows(L, w, [7, 11, 15], 5, '#ff8a3d', seg(t, 0.1, 0.35) * (1 - seg(t, S5C, S5C + 0.3)), 14, 0.9);
        L.stamp('STIFF', 540, 330, '#c9d1d9', seg(t, 0.05, 0.3), 96);
        crack2D(L, L.project(w.world(2.6, 0.0, 0.3)), L.project(w.world(2.6, 1.0, 0.1)), seg(t, S5C, S5C + 0.2), t); pop(L, 'CRACK!', 540, 1100, S5C, t, '#ffd23f', 110, 0.9);
        mark(L, 860, 560, false, seg(t, S5C + 0.2, S5C + 0.45), 1.0); };
    }
    const B5 = [[p1 + 0.15, 1.8]]; const D = flex(t, B5, 1.2, 1.1, 1.2), D2 = flex(t + 0.02, B5, 1.2, 1.1, 1.2); K.jetG.position.y = 0.15 * bob(t, B5);
    frontView(L, D, false, 0.3); life(t, 85);
    return (L) => { const w = K.jet.wings[0];
      upArrows(L, w, [7, 11, 15], 5, '#ff8a3d', seg(t, p1, p1 + 0.15) * (1 - seg(t, p1 + 0.4, p1 + 0.7)), 14, 0.9);
      whip(L, L.project(w.world(16.2, 0.3, 0.2)), (D2 - D) / 0.02, 1);
      L.stamp('BENDY', 540, 330, '#ffffff', seg(t, p1, p1 + 0.25), 96);
      L.tag('BOUNCES BACK', 540, 1230, 54, '#5fe08a', seg(t, L.P('s5', 1, 0.5), L.P('s5', 1, 0.8)));
      mark(L, 860, 560, true, seg(t, L.P('s5', 1, 0.6), L.P('s5', 1, 0.9)), 1.0); };
  },
  s6(L, t, T) {   // callback: his window seat, a little wobble, he relaxes and sips; logo slam
    mode(L, 'cab'); const p1 = L.P('s6', 1, 0), p2 = L.P('s6', 2, 0);
    const sip = seg(t, p1 + 0.1, p1 + 0.6) * (1 - seg(t, p2 + 0.4, p2 + 0.9));
    const wob = 0.02 * Math.sin(t * 5) * Math.exp(-t * 0.6);
    seated(K.person, t, { expr: t > p1 ? 'happy' : 'calm', look: t < p1 ? [0.95, -0.05] : [0.2, 0.05], jolt: Math.max(0, wob * 6) }, sip);
    others(t, 0); K.cabWing.set(flex(t, [[0, 0.9]])); cabCam(L, t, wob * 0.1, 0.3 * seg(t, 0, T)); life(t);
    return (L) => {
      L.tag('A LITTLE WOBBLE = WORKING', 540, 330, 44, '#5fe08a', seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.1, p2 + 0.1)));
      L.logoSlam(L.P('s6', 2, 0.5), t, 700, 560, 420);
    };
  },
  s7(L, t, T) {   // sunset: the jet flies on; window or aisle? NEXT
    mode(L, 'sun'); const u = seg(t, 0, T); const p2 = L.P('s7', 2, 0);
    K.jetG.position.y = 0.4 * Math.sin(t * 0.8); K.jet.set(flex(t, [[0.3, 0.6], [3.5, 0.5]], 0.9));
    cam(L, J(lerp(-34, -46, u), lerp(9, 12, u), lerp(32, 26, u)), J(4, 4, 0), 50); life(t, 90);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.2, p2));
      panel(L, 140, 240, 800, 400, q); L.text('WINDOW SEAT OR AISLE?', 540, 330, 58, '#ffffff', q);
      const b = seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.3)) * (1 - seg(t, p2 - 0.2, p2)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      const btn = (s, x, col) => { if (b <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(x, 470); c.scale(pulse, pulse); c.fillStyle = col; c.beginPath(); c.roundRect(-110, -80, 220, 160, 30); c.fill(); c.restore(); L.text(s, x, 505, 110, '#10161e', b, 'center', 'Space Grotesk', 0); };
      btn('W', 380, '#6fd3ff'); btn('A', 700, '#ffd23f');
      L.tag('COMMENT W OR A ↓', 540, 610, 40, '#ffd23f', b);
      L.tag('NEXT: WHY FIZZY DRINK BOTTLES', 540, 330, 40, COL.accent, seg(t, L.P('s7', 2, 0.2), L.P('s7', 3, 0)));
      L.tag('HAVE BUMPY BOTTOMS', 540, 400, 40, COL.accent, seg(t, L.P('s7', 2, 0.4), L.P('s7', 3, 0.2)));
    };
  },
};
