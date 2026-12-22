// ep11 low-poly: Why do train tracks sit on stones? (railway ballast)
// Hook (SIMULATION): a regional train rolls along a track laid straight on wet ground (no stones). Every sleeper plunges into the mud and
// squirts slurry up ("mud pumping", a real trackbed fault); the rails dip under the wheels; a person on the footpath beside the line jumps
// back from the spray (startled, muddy shoes, never hurt). Then: ballast cross-section (load fans out) -> water drains through the gaps vs
// soaks in and turns to mud -> round pebbles roll like marbles, sharp stones lock (track pushed sideways) -> tamping machine re-levels a
// sunk sleeper -> callback (same moment on ballast: nothing happens) -> sepia harbour end card: "ballast" is a ship word.
// New sets (unlike ep08-ep10: rainy motorway, winter pylons, spring stream): an autumn branch line after rain (orange/red trees, puddles,
// grey-gold sky); a cutaway diorama of the trackbed; a sepia 19th-century quay with a sailing ship and a wagonway.
// Person (owner 2026-12-21: unnamed, different every episode): personSpec(37, ponytail, mustard rain coat, dark skin, jeans).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Clouds, Gulls } from '/engine/lowpoly/world.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';

export const PERSON = { seed: 37, over: { hair: 'ponytail', hairCol: 0x1d1a18, top: 'coat', topCol: 0xd9a441, inner: 0x2a2e33, bottom: 'jeans', bottomCol: 0x2e4466, skin: 0x8a5a3c, glasses: false, beard: false, scarf: null, shoeCol: 0xf0efe9, height: 1.7 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25,
  extra: { h: 1.5, s1: 0.1, s2: 0.2, s4: 0.2, s5: 0.4, s6: 0.6, s7: 0.9 },
  music: { mood: 'tension' },
  hot: ['stones?', 'stones', 'without', 'sinks', 'mud', 'pumping', 'real', 'ballast', 'guess', 'end', 'weight', 'rail', 'sleeper', 'wider', 'water', 'rain',
        'gaps', 'soaks', 'sharp', 'ugly', 'round', 'marbles', 'lock', 'grip', 'sideways', 'tamping', 'levels', 'drains', 'put', 'reason', 'ship', 'balance',
        'newcastle', 'plane', 'holes'],
  sfx: (L) => [
    ['h', 0.0, 'roll', 0.32], ['h', 0.35, 'squelch', 0.4], ['h', 0.95, 'squelch', 0.55], ['h', 1.25, 'creak', 0.25], ['h', 2.1, 'squelch', 0.6], ['h', 2.6, 'horn', 0.25],
    ['s1', 0.0, 'roll', 0.3], ['s1', L.P('s1', 1, 0.5), 'squelch', 0.6], ['s1', L.P('s1', 2, 0.2), 'squelch', 0.85], ['s1', L.P('s1', 2, 0.6), 'squelch', 0.7], ['s1', L.P('s1', 3, 0.2), 'squelch', 0.5],
    ['s2', 0.05, 'gravel', 0.5], ['s2', L.P('s2', 6, 0), 'thud', 0.35], ['s2', L.P('s2', 8, 0), 'whoosh', 0.25],
    ['s3', 0.0, 'rain', 0.5], ['s3', L.P('s3', 3, 0.3), 'squelch', 0.4], ['s3', L.P('s3', 6, 0.1), 'squelch', 0.6],
    ['s4', L.P('s4', 2, 0.3), 'gravel', 0.55], ['s4', L.P('s4', 3, 0.3), 'clank', 0.4], ['s4', L.P('s4', 4, 0.1), 'gravel', 0.3],
    ['s5', 0.0, 'rumble', 0.2], ['s5', L.P('s5', 1, 0.2), 'gravel', 0.4], ['s5', L.P('s5', 1, 0.55), 'gravel', 0.35], ['s5', L.P('s5', 1, 0.85), 'clank', 0.3],
    ['s6', 0.0, 'roll', 0.28], ['s6', L.P('s6', 4, 0.4), 'clack', 0.3],
    ['s7', 0.0, 'wind', 0.2], ['s7', L.P('s7', 3, 0.3), 'gravel', 0.35],
  ],
};
export const SRC = [
  ['s1', 3, 'SOURCES: Univ. of Southampton · Univ. of Wollongong'],
  ['s2', 4, 'SOURCES: Wikipedia · Mental Floss · Science ABC'],
  ['s3', 2, 'SOURCES: Mental Floss · Science ABC'],
  ['s4', 2, 'SOURCES: Wikipedia · Mental Floss · Science ABC'],
  ['s5', 1, 'SOURCES: Wikipedia · Network Rail'],
  ['s7', 2, 'SOURCES: Wikipedia · RailScot'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0.03, ...o });
function rngf(seed) { let s = seed % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(top, hor) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.7, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// world-space droplets / chips with gravity (rebuilt every frame from deterministic bursts)
class Drops {
  constructor(parent, n, geo, material) { this.im = new THREE.InstancedMesh(geo, material, n); this.im.frustumCulled = false; this.im.castShadow = true; parent.add(this.im); this.n = n; this.b = []; }
  reset() { this.b = []; }
  burst(p, t0, n = 40, spd = 3, size = 1, up = 1, floor = 0, spread = 1, dir = null) { this.b.push({ p: p.clone(), t0, n, spd, size, up, floor, spread, dir }); }
  update(t) {
    const o = new THREE.Object3D(); let k = 0;
    for (const B of this.b) {
      const u = t - B.t0; if (u < 0) continue;
      for (let i = 0; i < B.n && k < this.n; i++) {
        const life = 0.55 + 0.6 * hash(i, 3 + B.t0); if (u > life) continue;
        const th = B.dir != null ? B.dir + (hash(i, 1 + B.t0) - 0.5) * 1.3 : hash(i, 1 + B.t0) * Math.PI * 2;
        const sp = B.spd * (0.3 + hash(i, 4)) * B.spread, vy = B.spd * B.up * (0.6 + 0.8 * hash(i, 2));
        const y = B.p.y + vy * u - 4.9 * u * u; if (y < B.floor) continue;
        o.position.set(B.p.x + Math.cos(th) * sp * u, y, B.p.z + Math.sin(th) * sp * u); o.rotation.set(u * 7 * hash(i, 6), u * 5, 0);
        o.scale.setScalar(B.size * (0.5 + hash(i, 5)) * (1 - 0.5 * u / life)); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix);
      }
    }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
  }
}
function tree(parent, x, z, s, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  add(g, new THREE.CylinderGeometry(0.16, 0.26, 2.6, 6), mat(0x5a4030), 0, 1.3, 0);
  const cm = mat(col); add(g, new THREE.IcosahedronGeometry(1.5, 1), cm, 0, 3.3, 0); add(g, new THREE.IcosahedronGeometry(1.1, 1), cm, 0.8, 2.8, 0.3); add(g, new THREE.IcosahedronGeometry(1.0, 1), cm, -0.7, 2.9, -0.2);
  return g;
}

// ---------- railway geometry (track along x, centre z = 0) ----------
const GA = 0.72, SLP = 0.65, SLEN = 2.6, SW = 0.26, SH = 0.16, RH = 0.15, BED = 0.42;   // half gauge, sleeper pitch/len/width/height, rail height, ballast bed top
const NS = 260, X0 = -110;                       // sleepers from X0
const sx = (i) => X0 + i * SLP;
// train: 2 cars, nose at X; axles (offset behind the nose)
const CAR = 16.2, AX = [1.9, 4.3, 12.1, 14.5].flatMap((a) => [a, a + CAR + 0.6]);
const BOG = [[0, 3.1, 13.3], [1, 3.1 + CAR + 0.6, 13.3 + CAR + 0.6]];

function makeTrain(parent) {
  const g = new THREE.Group(); parent.add(g); const cars = [];
  const body = mat(0x6b3a5a), cream = mat(0xe9e1cf), glass = mat(0x1d2a36, { roughness: 0.25, metalness: 0.3 }), dark = mat(0x22262b), yel = mat(0xf2c53a), lamp = mat(0xfff4c8, { emissive: 0xfff0b0, emissiveIntensity: 1.2 });
  for (let c = 0; c < 2; c++) {
    const car = new THREE.Group(); g.add(car); const bodyG = new THREE.Group(); car.add(bodyG);
    // car local frame: x = 0 at the car's front end, body extends along -x
    add(bodyG, new THREE.BoxGeometry(CAR, 2.2, 2.75), body, -CAR / 2, 1.85, 0);
    add(bodyG, new THREE.BoxGeometry(CAR, 0.55, 2.77), cream, -CAR / 2, 0.95, 0);
    add(bodyG, new THREE.BoxGeometry(CAR - 1.2, 0.75, 2.79), glass, -CAR / 2, 2.15, 0);
    const roof = new THREE.CylinderGeometry(1.42, 1.42, CAR, 14, 1, false, -Math.PI / 2, Math.PI); roof.rotateZ(Math.PI / 2); roof.scale(1, 0.28, 1); add(bodyG, roof, mat(0x8c8f93), -CAR / 2, 2.95, 0);
    for (let d = 0; d < 2; d++) add(bodyG, new THREE.BoxGeometry(1.2, 1.9, 2.8), mat(0x4e2a43), -4.2 - d * 7.8, 1.7, 0);
    if (c === 0) {   // cab nose
      const ns = new THREE.Shape(); ns.moveTo(0, 0.7); ns.lineTo(0.95, 0.72); ns.lineTo(1.05, 1.55); ns.lineTo(0.5, 2.95); ns.lineTo(0, 3.05); ns.lineTo(0, 0.7);
      const ng = new THREE.ExtrudeGeometry(ns, { depth: 2.75, bevelEnabled: false }); ng.translate(0, 0, -1.375); add(bodyG, ng, body);
      const ys = new THREE.Shape(); ys.moveTo(0.02, 0.7); ys.lineTo(0.97, 0.72); ys.lineTo(1.07, 1.55); ys.lineTo(0.02, 1.55); const yg = new THREE.ExtrudeGeometry(ys, { depth: 2.79, bevelEnabled: false }); yg.translate(0, 0, -1.395); add(bodyG, yg, yel);
      const ws = add(bodyG, new THREE.BoxGeometry(0.06, 1.25, 2.4), glass, 0.8, 2.25, 0); ws.rotation.z = 0.37;
      for (const sd of [-1, 1]) add(bodyG, new THREE.BoxGeometry(0.1, 0.18, 0.32), lamp, 1.02, 1.0, sd * 0.9);
      const hl = new THREE.PointLight(0xfff0c0, 3, 18, 1.5); hl.position.set(2.5, 1.0, 0); bodyG.add(hl);
    }
    add(car, new THREE.BoxGeometry(CAR - 2, 0.5, 2.2), dark, -CAR / 2, 0.55, 0);
    const wheels = [];
    for (const bx of [3.1, 13.3]) {
      add(car, new THREE.BoxGeometry(3.2, 0.42, 2.0), dark, -bx, 0.5, 0);
      for (const ax of [-1.2, 1.2]) for (const sd of [-1, 1]) { const wg = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14); wg.rotateX(Math.PI / 2); const w = add(car, wg, mat(0x3a3d42, { metalness: 0.4 }), -bx + ax, 0.42, sd * GA); wheels.push(w); }
    }
    cars.push({ car, bodyG, wheels });
  }
  return { g, cars };
}

export function setup(L) {
  L.lights(v3(-0.55, 0.75, 0.5), 24); K = {};
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { rw: skyTex('#7f97ad', '#ead7b8'), cut: skyTex('#2a3644', '#4b5a68'), sea: skyTex('#b89a6a', '#eedcb4') };
  L.scene.fog = new THREE.Fog(0xead7b8, 50, 420);
  K.mud = new Drops(L.scene, 700, new THREE.IcosahedronGeometry(0.05, 0), mat(0x5a3f26, { roughness: 0.35 }));
  K.wet = new Drops(L.scene, 200, new THREE.IcosahedronGeometry(0.03, 0), mat(0xbfd6de, { roughness: 0.2, transparent: true, opacity: 0.75 }));

  // ===== RAILWAY (autumn branch line after rain) =====
  const R = new THREE.Group(); L.scene.add(R); K.rw = R;
  add(R, new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), mat(0x7d8a4a), 0, -0.02, 0);
  // far fields: autumn stubble + hedgerows
  { const R2 = rngf(5); const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(0xb8642c), 700); const o = new THREE.Object3D(); const cols = [0xc8692e, 0xd99a2b, 0x9e3d22, 0xb87a2a, 0x6f7a32];
    for (let i = 0; i < 700; i++) { const sdz = R2() < 0.5 ? -1 : 1; o.position.set((R2() - 0.5) * 600, 2.2 + R2() * 2, sdz * (14 + R2() * 220)); o.scale.set(2 + R2() * 3, 2 + R2() * 2.5, 2 + R2() * 3); o.rotation.set(R2(), R2() * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(cols[i % 5])); }
    im.castShadow = true; R.add(im); }
  for (const [x, z, s, c] of [[-9, -7, 1.3, 0xd2772e], [6, -8.5, 1.5, 0xc4452a], [-20, -9, 1.4, 0xe0a63a], [16, -7.5, 1.2, 0xb8642c], [-4, 9.5, 1.4, 0xd99a2b], [12, 10.5, 1.6, 0xc8692e], [-16, 8.5, 1.3, 0x9e3d22], [26, 9, 1.5, 0xe0a63a], [-30, -8, 1.5, 0xc8692e], [34, -8, 1.3, 0xd2772e]]) tree(R, x, z, s, c);
  // mud strip (no-ballast track) and ballast bed (two versions of the same line)
  K.mudBed = add(R, new THREE.BoxGeometry(260, 0.06, 4.2), mat(0x5e4630, { roughness: 0.5 }), -20, 0.0, 0);
  K.puddles = new THREE.Group(); R.add(K.puddles);
  { const pm = mat(0x9fb2bf, { roughness: 0.1, metalness: 0.2 }); for (let i = 0; i < 40; i++) { const p = add(K.puddles, new THREE.CircleGeometry(0.4 + hash(i, 2) * 0.6, 10).rotateX(-Math.PI / 2), pm, -30 + i * 1.6 + hash(i, 3), 0.04, (hash(i, 4) - 0.5) * 3.6); p.scale.x = 1.6; p.castShadow = false; } }
  { const s = new THREE.Shape(); s.moveTo(-2.7, 0); s.lineTo(-1.75, BED); s.lineTo(1.75, BED); s.lineTo(2.7, 0); s.lineTo(-2.7, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 260, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-150, 0, 0);
    const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8a8680'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 90 + Math.floor(hash(i, 7) * 90); c.fillStyle = `rgb(${v},${v - 4},${v - 8})`; c.beginPath(); c.arc(hash(i, 8) * w, hash(i, 9) * h, 3 + hash(i, 1) * 5, 0, 7); c.fill(); } });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.6, 0.6);
    K.bed = add(R, g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, flatShading: true }), 0, 0, 0); }
  // instanced stones near the action (|x| < 14): sharp (dodecahedra) and round (spheres) share the same matrices
  { const n = 5200; const Rr = rngf(17); K.stoneBase = []; const o = new THREE.Object3D();
    K.sharp = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.075, 0), mat(0x9a958c), n); K.round = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.062, 2), mat(0xb7a58a, { roughness: 0.35, flatShading: false }), n);
    const sc = [0x8d8a84, 0xa39d93, 0x7b7872, 0xb2ada3, 0x6f6c68];
    for (let i = 0; i < n; i++) { const x = (Rr() - 0.5) * 30; const z = (Rr() - 0.5) * 5.3; const az = Math.abs(z); const y = az < 1.75 ? BED : BED * (1 - (az - 1.75) / 0.95);
      const p = v3(x, Math.max(0.02, y) + 0.02, z); K.stoneBase.push(p); o.position.copy(p); o.rotation.set(Rr() * 3, Rr() * 3, Rr() * 3); o.scale.set(0.8 + Rr() * 0.6, 0.6 + Rr() * 0.5, 0.8 + Rr() * 0.6); o.updateMatrix();
      K.sharp.setMatrixAt(i, o.matrix); K.round.setMatrixAt(i, o.matrix); K.sharp.setColorAt(i, new THREE.Color(sc[i % 5])); }
    K.stoneRot = Array.from({ length: n }, (_, i) => [hash(i, 11) * 3, hash(i, 12) * 3, hash(i, 13) * 3]);
    K.sharp.castShadow = K.sharp.receiveShadow = K.round.castShadow = K.round.receiveShadow = true; R.add(K.sharp, K.round); K.round.visible = false; }
  // sleepers (instanced) + rails (deformable)
  K.sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(SW, SH, SLEN), mat(0xa7a197), NS); K.sleepers.castShadow = K.sleepers.receiveShadow = true; R.add(K.sleepers);
  K.rails = [-1, 1].map((sd) => { const g = new THREE.BoxGeometry(260, RH, 0.07, 800, 1, 1); g.translate(-20, RH / 2, 0); const m = add(R, g, mat(0x6d6a66, { metalness: 0.5, roughness: 0.45 }), 0, 0, sd * GA); m.userData.base = g.attributes.position.array.slice(); return m; });
  K.railTop = [-1, 1].map((sd) => add(R, new THREE.BoxGeometry(260, 0.012, 0.05), mat(0xd6d8da, { metalness: 0.7, roughness: 0.25 }), -20, 0, sd * GA));
  K.railTop.forEach((m) => { m.visible = false; });
  // footpath + fence on the +z side
  add(R, new THREE.BoxGeometry(300, 0.05, 1.4), mat(0xa08a68), 0, 0.01, 3.6);
  { const fm = mat(0x7a5a3c); for (let i = -60; i <= 60; i++) add(R, new THREE.BoxGeometry(0.09, 1.0, 0.09), fm, i * 2.5, 0.5, -4.6); for (const y of [0.45, 0.85]) add(R, new THREE.BoxGeometry(300, 0.06, 0.04), fm, 0, y, -4.6); }
  // leaves on the ground
  { const im = new THREE.InstancedMesh(new THREE.CircleGeometry(0.07, 5).rotateX(-Math.PI / 2), mat(0xd2772e, { side: THREE.DoubleSide }), 1500); const o = new THREE.Object3D(); const cols = [0xd2772e, 0xe0a63a, 0xb8452a, 0xc8692e];
    for (let i = 0; i < 1500; i++) { o.position.set((hash(i, 21) - 0.5) * 60, 0.05, (hash(i, 22) < 0.5 ? -1 : 1) * (2.8 + hash(i, 23) * 6)); o.rotation.set(0, hash(i, 24) * 6, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(cols[i % 4])); }
    R.add(im); }
  K.clouds = new Clouds(R, { n: 12, y: 150, radius: 650, seed: 6 });
  K.birds = new Gulls(R, { n: 7, centre: v3(-10, 26, -50), radius: 45, seed: 4 }); K.birds.list.forEach((g) => g.scale.setScalar(0.35));
  K.train = makeTrain(R);
  K.person = new Person(R, { spec: personSpec(PERSON.seed, PERSON.over) });
  // tamping machine (s5): yellow body + four tines either side of one sleeper
  K.tamp = new THREE.Group(); R.add(K.tamp); K.tamp.visible = false;
  { const y = mat(0xf2b82a), d = mat(0x2d3036), gl = mat(0x22303a, { roughness: 0.3 });
    add(K.tamp, new THREE.BoxGeometry(11, 1.9, 2.7), y, 0, 2.15, 0); add(K.tamp, new THREE.BoxGeometry(2.6, 1.3, 2.75), y, -4.2, 3.6, 0); add(K.tamp, new THREE.BoxGeometry(2.0, 0.6, 2.8), gl, -4.2, 3.7, 0);
    add(K.tamp, new THREE.BoxGeometry(11, 0.5, 2.2), d, 0, 0.9, 0); add(K.tamp, new THREE.BoxGeometry(0.4, 0.3, 2.9), mat(0xff5a3a, { emissive: 0xff3a10, emissiveIntensity: 0.6 }), -5.3, 4.35, 0);
    for (const bx of [-3.8, 3.8]) for (const sd of [-1, 1]) { const wg = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12); wg.rotateX(Math.PI / 2); add(K.tamp, wg, d, bx, 0.6, sd * GA); }
    K.tines = []; for (const sd of [-1, 1]) for (const side of [-1, 1]) { const tg = new THREE.Group(); K.tamp.add(tg); tg.position.set(side * 0.32, 1.2, sd * GA); add(tg, new THREE.BoxGeometry(0.08, 1.3, 0.22), mat(0x9aa0a6, { metalness: 0.5 }), 0, -0.65, 0); add(tg, new THREE.BoxGeometry(0.25, 0.3, 0.35), d, 0, 0.1, 0); K.tines.push({ tg, side }); } }

  // ===== CUTAWAY DIORAMA (track runs along z here; cut face at z = 0) =====
  const C = new THREE.Group(); C.position.x = 600; L.scene.add(C); K.cut = C;
  add(C, new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), mat(0x3a4550), 0, -3.02, 0);
  K.soilTop = add(C, new THREE.BoxGeometry(9, 1.0, 7), mat(0x8a6a48), 0, -0.5, -3.5);
  add(C, new THREE.BoxGeometry(9, 2.0, 7), mat(0x6a4e36), 0, -2.0, -3.5);
  add(C, new THREE.BoxGeometry(9.02, 0.04, 7.02), mat(0x7a9a4a), 0, 0.0, -3.5).visible = false;
  for (const sd of [-1, 1]) add(C, new THREE.BoxGeometry(2.3, 0.08, 7), mat(0x7a8a46), sd * 3.35, 0.02, -3.5);   // grass verges
  K.cutBall = new THREE.Group(); C.add(K.cutBall);
  { const s = new THREE.Shape(); s.moveTo(-2.25, 0); s.lineTo(-1.6, 0.5); s.lineTo(1.6, 0.5); s.lineTo(2.25, 0); s.lineTo(-2.25, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false }); g.translate(0, 0, -7); add(K.cutBall, g, mat(0x5b5853), 0, 0, 0);
    const n = 1500, im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.085, 0), mat(0x9a958c), n), o = new THREE.Object3D(); let k = 0; const sc = [0x8d8a84, 0xa39d93, 0x7b7872, 0xb2ada3, 0x6f6c68];
    for (let i = 0; i < 4000 && k < n; i++) { const face = i < 900; const x = (hash(i, 31) - 0.5) * 4.6, y = face ? hash(i, 32) * 0.5 : 0.5, z = face ? -hash(i, 33) * 0.06 : -hash(i, 33) * 7;
      const half = lerp(2.25, 1.6, y / 0.5); if (Math.abs(x) > half) continue; o.position.set(x, y + (face ? 0 : 0.01), z + (face ? 0.02 : 0)); o.rotation.set(hash(i, 34) * 3, hash(i, 35) * 3, 0); o.scale.setScalar(0.8 + hash(i, 36) * 0.5); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, new THREE.Color(sc[k % 5])); k++; }
    im.count = k; im.castShadow = true; K.cutBall.add(im); }
  K.cutSleepers = []; for (let i = 0; i < 11; i++) K.cutSleepers.push(add(C, new THREE.BoxGeometry(2.6, 0.16, 0.26), mat(0xa7a197), 0, 0.58, -0.25 - i * 0.65));
  K.cutRails = [-1, 1].map((sd) => add(C, new THREE.BoxGeometry(0.07, 0.15, 7), mat(0x6d6a66, { metalness: 0.5 }), sd * GA, 0.735, -3.5));
  K.cutMud = add(C, new THREE.BoxGeometry(8.9, 0.06, 6.9), mat(0x4a3420, { roughness: 0.25 }), 0, 0.0, -3.5); K.cutMud.visible = false;
  K.cutPool = add(C, new THREE.BoxGeometry(8.9, 0.05, 6.9), mat(0x6f8a99, { roughness: 0.1, transparent: true, opacity: 0.7 }), 0, 0.03, -3.5); K.cutPool.visible = false;

  // ===== SEPIA QUAY (end card: ballast was a ship word) =====
  const Q = new THREE.Group(); Q.position.x = -600; L.scene.add(Q); K.sea = Q;
  const sep = (c) => mat(c);
  { const g = new THREE.PlaneGeometry(500, 300, 120, 40); g.rotateX(-Math.PI / 2); K.seaW = add(Q, g, sep(0x6f7f78), 0, 0, -150); K.seaW.castShadow = false; K.seaBase = g.attributes.position.array.slice(); }
  add(Q, new THREE.BoxGeometry(80, 1.6, 30), sep(0x9a8a6e), 0, -0.3, 16);   // quay (top y = 0.5)
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.5, 0.6), sep(0x8a7a5e), 160); const o = new THREE.Object3D(); for (let i = 0; i < 160; i++) { o.position.set(-40 + (i % 80) * 1.0 + (Math.floor(i / 80) % 2) * 0.5, 0.15 - Math.floor(i / 80) * 0.5, 1.2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } Q.add(im); }
  // ship
  K.ship = new THREE.Group(); K.ship.position.set(0, 1.1, -7); Q.add(K.ship);
  { const s = new THREE.Shape(); s.moveTo(-11, 2.6); s.quadraticCurveTo(-10, -1.2, -6, -1.6); s.lineTo(7, -1.6); s.quadraticCurveTo(11, -1.2, 12.5, 3.0); s.lineTo(-11, 2.6);
    const g = new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false }); g.translate(0, 0, -2.5); add(K.ship, g, sep(0x7a5a3e)); add(K.ship, new THREE.BoxGeometry(22.6, 0.35, 5.1), sep(0xd8c8a0), 0.6, 1.9, 0);
    add(K.ship, new THREE.BoxGeometry(20, 0.2, 4.6), sep(0xb89a70), 0, 1.4, 0);
    for (const [x, h] of [[-4, 15], [4, 17]]) { add(K.ship, new THREE.CylinderGeometry(0.18, 0.25, h, 8), sep(0x4a3626), x, 2.3 + h / 2, 0); add(K.ship, new THREE.CylinderGeometry(0.1, 0.1, 7, 6), sep(0x4a3626), x, 2.3 + h * 0.62, 0).rotation.z = Math.PI / 2;
      const sail = add(K.ship, new THREE.CylinderGeometry(0.35, 0.35, 6.6, 8), sep(0xe6dcc4), x, 2.3 + h * 0.62 - 0.35, 0); sail.rotation.z = Math.PI / 2; }
    // stones in the hold (cutaway: deck hatch open)
    const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.28, 0), sep(0x8f8a7e), 220), o = new THREE.Object3D();
    for (let i = 0; i < 220; i++) { o.position.set((hash(i, 41) - 0.5) * 12, 2.7 + hash(i, 42) * 0.5, (hash(i, 43) - 0.5) * 3.6); o.rotation.set(hash(i, 44) * 3, hash(i, 45) * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    K.hold = im; K.ship.add(im); }
  // pile of stones on the quay + wooden wagonway with a chaldron wagon
  { const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.3, 0), sep(0x8f8a7e), 260), o = new THREE.Object3D();
    for (let i = 0; i < 260; i++) { const r = Math.sqrt(hash(i, 51)) * 3.2, a = hash(i, 52) * 6.28; o.position.set(-9 + Math.cos(a) * r, 0.5 + (3.2 - r) * 0.55 + hash(i, 53) * 0.2, 8 + Math.sin(a) * r * 0.7); o.rotation.set(hash(i, 54) * 3, hash(i, 55) * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    Q.add(im); }
  for (const sd of [-1, 1]) add(Q, new THREE.BoxGeometry(60, 0.18, 0.16), sep(0x6a5038), 10, 0.6, 4.5 + sd * 0.7);
  for (let i = 0; i < 50; i++) add(Q, new THREE.BoxGeometry(0.25, 0.1, 2.0), sep(0x5a4430), -15 + i * 1.2, 0.52, 4.5);
  K.wagon = new THREE.Group(); Q.add(K.wagon);
  { const s = new THREE.Shape(); s.moveTo(-1.2, 0); s.lineTo(-1.6, 1.4); s.lineTo(1.6, 1.4); s.lineTo(1.2, 0); s.lineTo(-1.2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }); g.translate(0, 0, -0.8); add(K.wagon, g, sep(0x6a5038), 0, 0.5, 0);
    for (const bx of [-0.8, 0.8]) for (const sd of [-1, 1]) { const wg = new THREE.CylinderGeometry(0.35, 0.35, 0.12, 10); wg.rotateX(Math.PI / 2); add(K.wagon, wg, sep(0x3a2c20), bx, 0.35, sd * 0.7); }
    const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 0), sep(0x8f8a7e), 40), o = new THREE.Object3D(); for (let i = 0; i < 40; i++) { o.position.set((hash(i, 61) - 0.5) * 2.6, 1.85 + hash(i, 62) * 0.35, (hash(i, 63) - 0.5) * 1.3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } K.wagon.add(im); }
  K.gulls = new Gulls(Q, { n: 6, centre: v3(0, 24, -20), radius: 30, seed: 3 }); K.gulls.list.forEach((g) => g.scale.setScalar(0.4));
}

function mode(L, m) {   // 'rw' | 'cut' | 'sea'
  K.rw.visible = m === 'rw'; K.cut.visible = m === 'cut'; K.sea.visible = m === 'sea'; K.mode = m;
  L.scene.background = K.bg[m];
  const F = { rw: [0xead7b8, 50, 420], cut: [0x3a4550, 40, 160], sea: [0xe6d2a8, 60, 400] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { rw: [0xf2e6d2, 0x5a5a3a, 1.35, 0xffe2b8, 2.0], cut: [0xe8eef4, 0x3a4048, 1.5, 0xfff4e6, 1.9], sea: [0xf3e2bf, 0x6a5a3a, 1.35, 0xffe0a8, 2.1] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.mud.reset(); K.wet.reset(); K.tamp.visible = false;
}
function cam(L, E, T, fov = 50) {
  L.camera.up.set(0, 1, 0); L.look(E, T, fov);
  const g = T.clone(); g.y = 0; K.sun.target.position.copy(g); K.sun.position.copy(g).add(v3(-0.55, 0.75, 0.5).multiplyScalar(60));
}
// ---------- track state ----------
// ballast: true -> bed + stones visible, sleepers sit on the bed; false -> mud strip, sleepers on the mud and they pump.
// nose: train nose x (null = no train); sinkAmp: how far a sleeper plunges under an axle; settle: permanent settlement left behind
function trackState(t, { ballast, nose = null, sinkAmp = 0.1, settle = 0.07, shift = null, round = false, sunk = null, hideTrain = false }) {
  K.bed.visible = ballast; K.sharp.visible = ballast && !round; K.round.visible = ballast && round; K.mudBed.visible = !ballast; K.puddles.visible = !ballast;
  const base = ballast ? BED : 0.0;
  const axles = nose == null ? [] : AX.map((a) => nose - a);
  const sinkAt = (x) => { let d = 0; for (const a of axles) d = Math.max(d, Math.exp(-(((x - a) / 1.15) ** 2))); let s = sinkAmp * d; if (!ballast && nose != null && x < nose - 1.9) s += settle * clamp((nose - 1.9 - x) / 6); if (sunk) s += sunk(x); return s; };
  const shiftAt = (x) => (shift ? shift(x) : 0);
  const o = new THREE.Object3D();
  for (let i = 0; i < NS; i++) { const x = sx(i); o.position.set(x, base + SH / 2 - sinkAt(x), shiftAt(x)); o.rotation.set(0, 0, 0); o.updateMatrix(); K.sleepers.setMatrixAt(i, o.matrix); }
  K.sleepers.instanceMatrix.needsUpdate = true;
  K.rails.forEach((m) => { const p = m.geometry.attributes.position.array, b = m.userData.base; for (let i = 0; i < p.length; i += 3) { const x = b[i]; p[i + 1] = b[i + 1] + base + SH - sinkAt(x); p[i + 2] = b[i + 2] + shiftAt(x); } m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); });
  // train
  K.train.g.visible = nose != null && !hideTrain;
  if (nose != null) K.train.cars.forEach((c, ci) => {
    const front = nose - ci * (CAR + 0.6); const bA = front - 3.1, bB = front - 13.3; const sA = sinkAt(bA), sB = sinkAt(bB);
    c.car.position.set(front, base + SH + RH - 0.42 + 0.42 - (sA + sB) / 2, 0); c.car.rotation.z = Math.atan2(sA - sB, 10.2) * -1;
    c.bodyG.rotation.x = ballast ? 0 : 0.018 * Math.sin(t * 5.3 + ci) * clamp(sinkAmp * 10); c.bodyG.position.y = ballast ? 0.01 * Math.sin(t * 9) : 0.04 * Math.sin(t * 6.1 + ci);
    c.wheels.forEach((w) => { w.rotation.z = -front / 0.42; });
  });
  return { sinkAt, axles, base };
}
// mud squirts: one burst per sleeper end each time a leading axle of a bogie crosses it (deterministic from the nose path X(t) = x0 + v t)
function mudBursts(t, x0, v, xmin, xmax, k = 1, nk = 1) {
  const leads = [AX[0], AX[2], AX[4], AX[6]];
  for (let i = 0; i < NS; i++) { const x = sx(i); if (x < xmin || x > xmax) continue;
    for (const a of leads) { const tc = (x + a - x0) / v; if (tc > t || t - tc > 1.4) continue;
      for (const sd of [-1, 1]) { K.mud.burst(v3(x + 0.33, 0.06, sd * (0.95 + 0.25 * hash(i, sd + 2))), tc, Math.round(9 * k * nk), 2.2 * k, 1.1, 1.4, 0.02, 0.7, sd > 0 ? Math.PI / 2 : -Math.PI / 2); }
      if (nk > 1) K.mud.burst(v3(x + 0.33, 0.08, 1.7), tc + 0.04, Math.round(8 * nk), 1.9, 1.3, 1.6, 0.02, 0.5, Math.PI / 2);
      K.wet.burst(v3(x + 0.33, 0.05, 0), tc + 0.05, 6, 1.6, 1, 1.2, 0.02, 0.6); } }
}
function life(L, t) { K.clouds.update(t); K.birds.update(t, L.camera); K.mud.update(t); K.wet.update(t); }
function rain2D(L, t, a, n = 140) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = 0.45 * a; c.strokeStyle = '#dfe8ee'; c.lineWidth = 2.5;
  for (let i = 0; i < n; i++) { const x = hash(i, 71) * 1180 - 50, sp = 1500 + hash(i, 72) * 700, y = ((hash(i, 73) * 2200 + t * sp) % 2200) - 140; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 46); c.stroke(); }
  c.restore();
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do train tracks', 540, 245, 80, '#ffffff', a); L.text('SIT ON STONES?', 540, 380, 120, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function poly(L, pts, fill, a) { if (a <= 0 || pts.some((p) => !p)) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.restore(); }
function levelLine(L, x0, x1, y, z, a, col) { const A = L.project(v3(x0, y, z)), B = L.project(v3(x1, y, z)); if (!A || !B || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 6; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.restore(); }

// ---------- scenes ----------
const PP = v3(-6.0, 0.05, 3.25);                    // where the person stands on the footpath
const HOOK_E = (t) => v3(PP.x + 6.9 - 0.3 * t, 2.15 - 0.05 * t, 7.8 - 0.25 * t), HOOK_T = v3(PP.x - 3.2, 1.05, 0.9);
const V_H = 6.5, X0_H = -10.5;                      // hook train: nose at X0_H + V_H t
export const SCENES = {
  h(L, t, T) {   // HOOK: train on a no-stone track; sleepers plunge and squirt mud; the person on the path jumps back from the spray
    mode(L, 'rw'); const nose = X0_H + V_H * t;
    trackState(t, { ballast: false, nose, sinkAmp: 0.13, settle: 0.08 });
    mudBursts(t, X0_H, V_H, -14, 8, 1.35);
    const tJ = 0.95;   // big squirt at the sleeper next to the person -> jump back
    K.mud.burst(v3(PP.x - 0.4, 0.08, 1.2), tJ - 0.05, 46, 3.6, 1.4, 1.1, 0.02, 1.0, Math.PI / 2 - 0.25);
    const d = 1.05 * Math.min(t, 0.8);
    K.person.update(t, { pos: v3(PP.x - 0.9 + d, PP.y, PP.z), yaw: Math.PI / 2 + 0.95 * seg(t, 0.7, 1.0), walk: K.person.phaseFor(d), walkAmt: t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) * 6), expr: t < tJ ? 'worried' : (t < 2.6 ? 'shock' : 'worried'), look: [0.15, 0.05],
      react: t >= 0.35 && t < tJ ? { kind: 'flinch', u: seg(t, 0.35, tJ) * 0.4 } : (t >= tJ ? { kind: 'jumpBack', u: seg(t, tJ, tJ + 0.8) } : null) });
    cam(L, HOOK_E(t), HOOK_T.clone().add(v3(0, -0.1 * seg(t, 1.2, 2.2), 0)), 50);
    life(L, t);
    return (L) => {
      rain2D(L, t, 0.6, 90);
      title(L);
      small(L, 'SIMULATION: TRACK WITH NO STONES', 540, 1360, seg(t, 0.05, 0.25));
      pop(L, 'SPLAT!', 760, 1010, tJ, t, '#ffd23f', 110, 1.2);
      pop(L, 'IT SINKS!', 360, 820, 1.7, t, '#ff4b3a', 92, 1.6);
    };
  },
  s1(L, t, T) {  // slow motion close-up: a bogie rolls over the sleepers, each plunges and pumps slurry; MUD PUMPING; it's real
    mode(L, 'rw'); const v = 1.6, x0 = -4.6; const nose = x0 + v * t;
    const st = trackState(t, { ballast: false, nose, sinkAmp: 0.16, settle: 0.1 });
    mudBursts(t, x0, v, -9, 9, 1.15, 2.4);
    K.person.update(t, { pos: v3(60, 0, 3.2), yaw: 0 });
    const u = seg(t, 0, T); cam(L, v3(lerp(0.4, 1.0, u), lerp(1.55, 1.45, u), lerp(4.7, 4.4, u)), v3(lerp(-1.4, -0.6, u), 0.05, 0.2), 50);
    life(L, t);
    return (L) => {
      rain2D(L, t, 0.35, 70);
      small(L, 'SIMULATION · SLOW MOTION · SINK EXAGGERATED', 540, 1360, 1);
      L.tag('NO STONES: SLEEPERS ON WET SOIL', 540, 330, 40, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s1', 1, 0) - 0.2, L.P('s1', 1, 0))));
      // depth arrows under the sinking sleeper ends
      const a1 = seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)) * (1 - seg(t, L.P('s1', 3, 0) - 0.2, L.P('s1', 3, 0)));
      if (a1 > 0) { levelLine(L, -8, 6, SH, 1.45, a1, '#ffd23f'); const ax = st.axles.find((a) => a > -3 && a < 3) ?? 0; const A = L.project(v3(ax, SH + 0.35, 1.35)), B = L.project(v3(ax, SH - st.sinkAt(ax) + 0.02, 1.35)); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#ff4b3a', a1, 12); L.tag('SINKS', 540, 330, 56, '#ff6a5a', a1); }
      pop(L, 'SQUIRT!', 700, 760, L.P('s1', 2, 0.55), t, '#ffd23f', 104, 1.0);
      L.stamp('MUD PUMPING', 540, 340, COL.accent, seg(t, L.P('s1', 3, 0.3), L.P('s1', 3, 0.6)), 90);
      L.tag('A REAL FAULT ON WET TRACKBEDS', 540, 480, 38, '#ffd23f', seg(t, L.P('s1', 4, 0), L.P('s1', 4, 0.3)));
    };
  },
  s2(L, t, T) {  // ballast drops in; guess panel; cutaway: rail -> sleeper -> stones -> ground, the load fans out
    const pC = L.P('s2', 4, 0);
    if (t < pC - 0.1) {
      mode(L, 'rw'); const fall = seg(t, 0, 0.9);
      trackState(t, { ballast: true });
      K.sharp.position.y = (1 - fall) * 1.6; K.bed.position.y = 0;
      K.person.update(t, { pos: v3(60, 0, 3.2), yaw: 0 });
      const u = seg(t, 0, pC); cam(L, v3(lerp(7.5, 5.5, u), lerp(3.2, 2.4, u), lerp(6.5, 5.0, u)), v3(-1.5, 0.4, 0), 50);
      life(L, t);
      return (L) => {
        L.stamp('BALLAST', 540, 340, COL.accent, seg(t, 0.2, 0.5), 110);
        const g = seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.5));
        panel(L, 90, 930, 900, 330, g); L.text('QUICK GUESS:', 540, 1010, 46, '#ffd23f', g);
        L.text('WHERE DOES THE WORD', 540, 1085, 50, '#ffffff', g); L.text('"BALLAST" COME FROM?', 540, 1150, 50, '#ffffff', g);
        L.tag('ANSWER AT THE END', 540, 1225, 36, COL.accent, seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.3)));
      };
    }
    K.sharp.position.y = 0;
    mode(L, 'cut'); const O = v3(600, 0, 0);
    const p6 = L.P('s2', 6, 0), p7 = L.P('s2', 7, 0), p8 = L.P('s2', 8, 0);
    K.cutBall.visible = true; K.cutMud.visible = K.cutPool.visible = false; K.soilTop.material.color.set(0x8a6a48); K.cutSleepers.forEach((s) => (s.position.y = 0.58));
    const u = seg(t, pC, T); cam(L, O.clone().add(v3(lerp(-3.2, 1.6, u), lerp(2.4, 1.9, u), lerp(7.2, 6.4, u))), O.clone().add(v3(0, lerp(0.1, -0.35, u), -1.0)), 48);
    return (L) => {
      L.stamp('JOB 1: SPREAD THE WEIGHT', 540, 330, '#ffd23f', seg(t, pC, pC + 0.3), 62);
      const P = (x, y) => L.project(O.clone().add(v3(x, y, 0.05)));
      const k = 0.5 + 0.5 * Math.sin(t * 6);
      const aR = seg(t, p6, p6 + 0.3), aS = seg(t, p7, p7 + 0.3), aG = seg(t, p8, p8 + 0.4);
      // pressure fans: rail foot (narrow, deep red) -> sleeper -> bottom of the stones -> ground (wide, pale)
      if (aR > 0) { const W = P(GA, 1.6), B = P(GA, 0.82); if (W && B) L.arrow(W[0], W[1], B[0], B[1], '#ffffff', aR, 16); L.tag('TRAIN WHEEL', W ? W[0] : 540, W ? W[1] - 30 : 600, 36, '#ffffff', aR); }
      poly(L, [P(GA - 0.08, 0.66), P(GA + 0.08, 0.66), P(GA + 0.55, 0.5), P(GA - 0.55, 0.5)], '#ff3b2a', 0.7 * aS);
      poly(L, [P(-GA - 0.08, 0.66), P(-GA + 0.08, 0.66), P(-GA + 0.55, 0.5), P(-GA - 0.55, 0.5)], '#ff3b2a', 0.7 * aS);
      poly(L, [P(-1.3, 0.5), P(1.3, 0.5), P(2.0 + 0.05 * k, 0.0), P(-2.0 - 0.05 * k, 0.0)], '#ff8a3d', 0.45 * aG);
      poly(L, [P(-2.0, 0.0), P(2.0, 0.0), P(3.3 + 0.1 * k, -0.9), P(-3.3 - 0.1 * k, -0.9)], '#ffd23f', 0.32 * aG);
      const lab = (s, x, y, a, col) => { const p = P(x, y); if (p) L.tag(s, p[0], p[1], 32, col, a); };
      lab('RAIL', -GA - 0.4, 1.05, aR, '#ffffff'); lab('SLEEPER', 2.2, 0.75, aS, '#ffffff'); lab('STONES', -2.4, 0.3, aS, '#ffffff'); lab('GROUND', 2.4, -0.6, aG, '#ffffff');
      L.tag('SAME WEIGHT, MUCH WIDER PATCH', 540, 1200, 40, '#ffd23f', seg(t, L.P('s2', 8, 0.5), L.P('s2', 8, 0.8)));
      small(L, 'CUTAWAY · SCHEMATIC', 540, 1360, 1);
    };
  },
  s3(L, t, T) {  // water: rain drains through the stones; without them it soaks in, the soil turns to mud and the sleepers sink
    mode(L, 'cut'); const O = v3(600, 0, 0); const p3 = L.P('s3', 3, 0), p5 = L.P('s3', 5, 0), p6 = L.P('s3', 6, 0);
    const noB = t >= p3 - 0.1; K.cutBall.visible = !noB; K.cutMud.visible = noB; K.cutPool.visible = noB && t > L.P('s3', 4, 0);
    const wetU = seg(t, L.P('s3', 4, 0), p6); K.soilTop.material.color.setRGB(lerp(0.54, 0.29, wetU), lerp(0.42, 0.2, wetU), lerp(0.28, 0.12, wetU));
    const sink = noB ? 0.42 * 0 + lerp(0, 0.16, seg(t, p6 - 0.2, p6 + 0.8)) : 0;
    K.cutSleepers.forEach((s) => (s.position.y = noB ? 0.08 - sink : 0.58)); K.cutRails.forEach((r) => (r.position.y = noB ? 0.235 - sink : 0.735));
    K.cutPool.scale.y = 1; K.cutPool.position.y = 0.03 + 0.02 * wetU;
    const u = seg(t, 0, T); cam(L, O.clone().add(v3(lerp(1.4, -1.2, u), lerp(1.9, 1.7, u), lerp(6.6, 6.0, u))), O.clone().add(v3(0, lerp(-0.3, -0.1, u), -1.0)), 48);
    return (L) => {
      const P = (x, y) => L.project(O.clone().add(v3(x, y, 0.06)));
      rain2D(L, t, 1, 160);
      L.stamp(t < p3 ? 'JOB 2: WATER' : 'NO STONES', 540, 330, t < p3 ? '#6fd3ff' : '#ff4b3a', t < p3 ? seg(t, 0, 0.3) : seg(t, p3, p3 + 0.3), 80);
      const c = L.ctx;
      if (!noB) {   // drops falling through the gaps, then out sideways along the formation to the ditches
        const a = seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0) + 0.3);
        c.save(); c.globalAlpha = a; c.fillStyle = '#5fc8ff';
        for (let i = 0; i < 46; i++) { const ph = (t * 0.55 + hash(i, 81)) % 1; const x0 = (hash(i, 82) - 0.5) * 3.2; let x, y;
          if (ph < 0.55) { x = x0 + 0.08 * Math.sin(ph * 30 + i); y = 1.2 - ph / 0.55 * 1.2; } else { const q = (ph - 0.55) / 0.45; x = x0 + Math.sign(x0 || 1) * q * 2.8; y = -0.04 - q * 0.3; }
          const p = P(x, y); if (p) { c.beginPath(); c.arc(p[0], p[1], 9, 0, 7); c.fill(); } }
        c.restore();
        L.tag('DRAINS THROUGH THE GAPS', 540, 1200, 42, '#6fd3ff', a);
        for (const sd of [-1, 1]) { const A = P(sd * 1.4, -0.08), B = P(sd * 3.6, -0.4); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#6fd3ff', a, 10); }
        mark(L, 880, 600, true, seg(t, L.P('s3', 2, 0.6), L.P('s3', 2, 0.9)), 0.9);
      } else {
        const a = seg(t, L.P('s3', 4, 0), L.P('s3', 4, 0.3));
        L.tag('SOAKS IN', 540, 1080, 46, '#6fd3ff', a * (1 - seg(t, p5 - 0.1, p5)));
        L.tag('SOIL → MUD', 540, 1080, 50, '#ffb03a', seg(t, p5, p5 + 0.3) * (1 - seg(t, p6 - 0.1, p6)));
        L.tag('TRACK SINKS', 540, 1080, 54, '#ff6a5a', seg(t, p6, p6 + 0.3));
        mark(L, 880, 600, false, seg(t, p6, p6 + 0.3), 0.9);
      }
      small(L, 'CUTAWAY · SCHEMATIC', 540, 1360, 1);
    };
  },
  s4(L, t, T) {  // round pebbles roll like marbles (the track shoves sideways) vs sharp stones lock (it barely moves)
    mode(L, 'rw'); const p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0), p4 = L.P('s4', 4, 0);
    const round = t >= p2 - 0.1 && t < p3 - 0.1;
    const push = round ? seg(t, p2 + 0.2, p3 - 0.3) : (t >= p3 ? 0.04 * seg(t, p3 + 0.5, p3 + 1.3) * (1 + 0.3 * Math.sin(t * 30) * (t < p3 + 1.5 ? 1 : 0)) : 0);
    const shiftF = (x) => 0.95 * push * Math.exp(-((x / 3.0) ** 2));
    trackState(t, { ballast: true, round, shift: shiftF });
    // stones on the pushed side roll out of the way (round only)
    { const o = new THREE.Object3D(); const im = round ? K.round : K.sharp;
      for (let i = 0; i < K.stoneBase.length; i++) { const b = K.stoneBase[i]; if (Math.abs(b.x) > 5 || b.z < 0.9) continue; const r = K.stoneRot[i];
        const d = round ? shiftF(b.x) * (1.4 + hash(i, 91)) : 0; o.position.set(b.x + (round ? 0.15 * push * (hash(i, 92) - 0.5) : 0), Math.max(0.02, b.y - (round ? d * 0.25 : 0)), b.z + d);
        o.rotation.set(r[0] + d * 8, r[1], r[2] + d * 6); o.scale.set(0.9, 0.8, 0.9); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.instanceMatrix.needsUpdate = true; }
    K.person.update(t, { pos: v3(60, 0, 3.2), yaw: 0 });
    if (t < p2 - 0.1) { const u = seg(t, 0, p2); cam(L, v3(lerp(3.0, 2.4, u), lerp(2.6, 2.2, u), lerp(5.6, 5.0, u)), v3(0, 0.35, 0.6), 48); }
    else { const u = seg(t, p2, T); cam(L, v3(lerp(2.3, 1.8, u), 2.2, lerp(5.0, 5.2, u)), v3(0, 0.35, 0.8), 48); }
    life(L, t);
    return (L) => {
      L.stamp('WHY SHARP, UGLY STONES?', 540, 340, COL.accent, seg(t, 0.05, 0.35) * (1 - seg(t, p2 - 0.2, p2)), 64);
      const pa = L.project(v3(-0.4, BED + SH + 0.35, -1.3)), pb = L.project(v3(-0.4, BED + SH + 0.35, 0.0));
      const aP = (round ? seg(t, p2, p2 + 0.3) : seg(t, p3 + 0.3, p3 + 0.6)) * (t > p2 ? 1 : 0);
      if (pa && pb && aP > 0) { L.arrow(pa[0], pa[1], pb[0], pb[1], '#ff8a3d', aP, 18); L.tag('SIDEWAYS SHOVE', clamp(pa[0], 260, 820), pa[1] - 40, 34, '#ff8a3d', aP); }
      if (round) { L.stamp('ROUND PEBBLES', 540, 340, '#ffb03a', seg(t, p2, p2 + 0.3), 72); L.tag('ROLL LIKE MARBLES → TRACK SLIDES', 540, 1200, 36, '#ff6a5a', seg(t, p2 + 0.8, p2 + 1.1)); mark(L, 880, 560, false, seg(t, p3 - 0.8, p3 - 0.5), 0.9); }
      if (t >= p3) { L.stamp('SHARP STONES', 540, 340, '#5fe08a', seg(t, p3, p3 + 0.3), 72); L.tag('LOCK TOGETHER → GRIP', 540, 1200, 40, '#5fe08a', seg(t, p3 + 0.8, p3 + 1.1)); mark(L, 880, 560, true, seg(t, p4, p4 + 0.3), 0.9); L.tag('TRACK STAYS PUT', 540, 470, 44, '#ffffff', seg(t, p4, p4 + 0.3)); }
      small(L, 'SIMULATION · SHOVE EXAGGERATED', 540, 1360, 1);
    };
  },
  s5(L, t, T) {  // tamping machine: tines plunge either side of a sunk sleeper, squeeze stones under it, the track comes back up to level
    mode(L, 'rw'); const p1 = L.P('s5', 1, 0); const xs = sx(Math.round((0 - X0) / SLP));
    const dive = seg(t, p1 + 0.2, p1 + 0.9) * (1 - seg(t, p1 + 3.2, p1 + 3.8)), squeeze = seg(t, p1 + 1.0, p1 + 2.2), lift = seg(t, p1 + 1.2, p1 + 2.6);
    const sunkF = (x) => 0.2 * (1 - lift) * Math.exp(-(((x - xs) / 1.6) ** 2));
    trackState(t, { ballast: true, sunk: sunkF });
    K.tamp.visible = true; K.tamp.position.set(xs + lerp(-6, 0, seg(t, 0, p1 + 0.1)), BED + SH + RH, 0);
    K.tines.forEach(({ tg, side }) => { tg.position.y = 1.2 - 1.05 * dive; tg.position.x = side * (0.38 - 0.13 * squeeze) + (dive > 0.9 ? 0.012 * Math.sin(t * 70) : 0); });
    K.person.update(t, { pos: v3(60, 0, 3.2), yaw: 0 });
    if (dive > 0.8) { for (let k = 0; k < 5; k++) K.wet.burst(v3(xs + (hash(k, 3) - 0.5) * 0.6, BED + 0.05, (k % 2 ? 1 : -1) * (GA + 0.2)), p1 + 0.9 + k * 0.35, 6, 1.0, 1.4, 0.8, BED, 0.5); }
    { const u = seg(t, 0, T); cam(L, v3(xs + lerp(2.9, 2.3, u), lerp(1.75, 1.6, u), lerp(4.6, 4.1, u)), v3(xs - 0.2, 0.45, 0.4), 50); }
    life(L, t);
    return (L) => {
      levelLine(L, xs - 6, xs + 6, BED + SH + RH + 0.01, GA + 0.05, 1, lift > 0.95 ? '#5fe08a' : '#ffd23f');
      L.tag(lift > 0.95 ? 'LEVEL AGAIN' : 'SUNK SLEEPER', 540, 470, 46, lift > 0.95 ? '#5fe08a' : '#ffd23f', seg(t, 0.1, 0.4));
      L.stamp('TAMPING MACHINE', 540, 340, '#ffd23f', seg(t, p1, p1 + 0.3), 72);
      { const A = L.project(v3(xs, BED + SH + 0.5, GA + 0.45)), B = L.project(v3(xs, BED + SH - sunkF(xs) + 0.02, GA + 0.45)); const a = (1 - lift) * seg(t, 0.1, 0.4); if (A && B && a > 0) L.arrow(A[0], A[1], B[0], B[1], '#ff4b3a', a, 12); const C = L.project(v3(xs, BED + SH - 0.05, GA + 0.45)), D = L.project(v3(xs, BED + SH + 0.45, GA + 0.45)); if (C && D && lift > 0.05) L.arrow(C[0], C[1], D[0], D[1], '#5fe08a', seg(lift, 0.05, 0.3) * (1 - seg(t, p1 + 3.4, p1 + 3.8)), 12); }
      L.tag('SQUEEZES STONES UNDER THE SLEEPER', 540, 1200, 34, '#ffffff', seg(t, p1 + 1.0, p1 + 1.3));
      small(L, 'SCHEMATIC · SINK EXAGGERATED', 540, 1360, 1);
    };
  },
  s6(L, t, T) {  // callback: same moment, now on ballast: the train rolls through, nothing squirts, the person smiles and waves
    mode(L, 'rw'); K.tamp.visible = false; const nose = X0_H + V_H * (t + 0.4);
    trackState(t, { ballast: true, nose, sinkAmp: 0.006 });
    const d6 = 0.45 * Math.min(t, L.P('s6', 3, 0));
    K.person.update(t, { pos: v3(PP.x - 1.2 + d6, PP.y, PP.z), yaw: Math.PI / 2 + 0.8 * seg(t, L.P('s6', 3, 0) - 0.3, L.P('s6', 3, 0.5)), walk: K.person.phaseFor(d6), walkAmt: t < L.P('s6', 3, 0) ? 1 : 0, expr: t > L.P('s6', 1, 0) ? 'happy' : 'calm', look: [0.15, 0.05],
      react: t > L.P('s6', 4, 0) - 0.3 ? { kind: 'thumbsUp', u: seg(t, L.P('s6', 4, 0) - 0.3, L.P('s6', 4, 0.2)) } : (t > L.P('s6', 1, 0.3) ? { kind: 'wave', u: seg(t, L.P('s6', 1, 0.3), L.P('s6', 2, 0)) * (1 - seg(t, L.P('s6', 3, 0.5), L.P('s6', 4, 0) - 0.3)) } : null) });
    cam(L, HOOK_E(0.4 + 0.4 * seg(t, 0, T)), HOOK_T, 50);
    life(L, t);
    return (L) => {
      rain2D(L, t, 0.3, 60);
      L.text('REMEMBER THIS TRACK?', 540, 330, 66, COL.accent, seg(t, 0, 0.2) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))));
      L.tag('STONES UNDERNEATH', 540, 330, 58, '#ffffff', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)) * (1 - seg(t, L.P('s6', 4, 0) - 0.2, L.P('s6', 4, 0))));
      mark(L, 860, 640, true, seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)) * (1 - seg(t, L.P('s6', 4, 0) - 0.1, L.P('s6', 4, 0))), 1.0);
      L.tag('NO SINK · NO SPLASH', 540, 1200, 44, '#5fe08a', seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)) * (1 - seg(t, L.P('s6', 4, 0) - 0.1, L.P('s6', 4, 0))));
      L.stamp('BUILT LIKE THAT', 540, 300, COL.accent, seg(t, L.P('s6', 4, 0.4), L.P('s6', 4, 0.75)), 84);
    };
  },
  s7(L, t, T) {  // sepia quay: ballast = ship stones; a wagonway wagon full of stones; guess reveal + comment ask + NEXT
    mode(L, 'sea'); const O = v3(-600, 0, 0);
    { const p = K.seaW.geometry.attributes.position.array, b = K.seaBase; for (let i = 0; i < p.length; i += 3) p[i + 1] = 0.12 * Math.sin(b[i] * 0.4 + t * 1.6) + 0.08 * Math.sin(b[i + 2] * 0.5 - t * 1.2); K.seaW.geometry.attributes.position.needsUpdate = true; }
    K.ship.rotation.x = 0.025 * Math.sin(t * 1.1); K.ship.position.y = 1.1 + 0.12 * Math.sin(t * 1.3);
    K.wagon.position.set(lerp(-2, 12, seg(t, L.P('s7', 3, 0.3), L.P('s7', 4, 0.4))), 0.5, 4.5);
    K.wagon.children.forEach((c) => { if (c.geometry && c.geometry.type === 'CylinderGeometry') c.rotation.y = 0; });
    K.gulls.update(t, L.camera);
    const u = seg(t, 0, T); cam(L, O.clone().add(v3(lerp(24, 15, u), lerp(11, 10, u), lerp(24, 20, u))), O.clone().add(v3(lerp(1, -1, u), 4.0, -6)), 46);
    return (L) => {
      // sepia wash
      const c = L.ctx; c.save(); c.globalAlpha = 0.18; c.fillStyle = '#a07840'; c.fillRect(0, 0, 1080, 1920); c.restore();
      const aA = seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3));
      L.stamp('A SHIP WORD!', 540, 330, '#ffd23f', aA * (1 - seg(t, L.P('s7', 4, 0) - 0.2, L.P('s7', 4, 0))), 84);
      L.tag('BALLAST: STONES THAT KEPT SHIPS STEADY', 540, 470, 32, '#ffffff', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.15)) * (1 - seg(t, L.P('s7', 4, 0) - 0.2, L.P('s7', 4, 0))));
      L.tag('EARLY WAGONWAYS · TYNESIDE', 540, 1200, 38, '#ffd23f', seg(t, L.P('s7', 3, 0.35), L.P('s7', 3, 0.55)) * (1 - seg(t, L.P('s7', 4, 0) - 0.2, L.P('s7', 4, 0))));
      const q = seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3));
      panel(L, 90, 930, 900, 330, q); L.text('DID YOU GUESS "SHIPS"?', 540, 1030, 54, '#ffffff', q);
      L.tag('COMMENT YOUR GUESS ↓', 540, 1150, 46, '#ffd23f', seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.3)) * (0.92 + 0.08 * Math.sin(t * 6)));
      L.tag('NEXT: WHY PLANE WINDOWS HAVE TINY HOLES', 540, 330, 34, COL.accent, seg(t, L.P('s7', 6, 0), L.P('s7', 6, 0.5)));
      small(L, 'SCHEMATIC · 1800s', 540, 1360, 1);
    };
  },
};
