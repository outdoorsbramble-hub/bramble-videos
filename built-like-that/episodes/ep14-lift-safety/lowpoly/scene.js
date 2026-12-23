// ep14 low-poly: Why don't lifts fall?
// Hook ("what if", made clear by the script: "Imagine every rope snaps"): a CUTAWAY tower — the front of the building sliced off like a doll's
// house, so we see into the lift shaft and the office floors either side. A woman with a coffee rides the lift at floor 40; at frame 0 every
// hoist rope is already parting (SNAP!), the car drops ~1.5 floors, the safety jaws bite the rails (sparks) and it stops by ~1.5 s.
// Accuracy: the drop is kept short on purpose (an overspeed trip happens within a second or so), not a long plunge.
// Then: a slow-motion REPLAY of the same snap from the safety gear (new device) -> 1854 New York Crystal Palace in sepia: Otis's platform on a
// tower with toothed rails, the rope is cut, it drops a few inches and holds -> close-up of the wagon spring held bowed by the rope; cut, it snaps
// open and its ends lock into the teeth -> today: the governor in the machine room spins with the car, too fast -> flyweights fly out, grab the
// governor rope, which yanks the safety jaws onto the rails -> wide x-ray: the car hangs on several ropes -> night, Chicago 16 Nov 2018: one of
// seven ropes breaks, the six others hold, the car is lowered and stops (no people shown) -> pit buffers -> callback: snap again, she just stops,
// thumbs up, logo slam -> pull back to the dusk tower: guess how many ropes, comment a number, NEXT chimneys.
// Sources: episodes/ep14-lift-safety/sources.md. No on-screen disclaimer tags (owner 2026-12-22).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Gulls } from '/engine/lowpoly/world.js';

// person (owner: a different, unnamed person every episode): woman, bun, dark skin, glasses, rust coat over cream, navy trousers, coffee cup
export const PERSON = { seed: 1401, over: { hair: 'bun', hairCol: 0x1d1a18, beard: false, glasses: true, skin: 0x7a4e32, top: 'coat', topCol: 0xc8643a, inner: 0xe9d7b0,
  bottom: 'trousers', bottomCol: 0x2e3b55, shoeCol: 0x2a2421, scarf: null, height: 1.68, build: 0.96 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.1, tail: 0.25,
  extra: { h: 1.7, s1: 0.3, s2: 0.3, s3: 0.3, s4: 0.4, s5: 0.3, s6: 0.2, s7: 0.8, s8: 0.9 },
  music: { mood: 'tension' },
  hot: ['fall?', 'every', 'snaps,', 'forty', 'drops,', 'sparks,', 'stops.', 'grabbed', '1854.', 'otis', 'rope', 'cut.', 'inches,', 'secret:', 'wagon', 'spring',
        'pull.', 'snaps', 'open,', 'toothed', 'speed.', 'governor', 'fast,', 'weights', 'second', 'safety', 'jaws', 'several', 'more', 'chicago,', '2018:', 'seven',
        'broke', 'six', 'held,', 'safely.', 'shock', 'absorbers', 'bottom.', 'stops?', 'just', 'reason.', 'guess', 'number!', 'chimneys', 'spirals.'],
  sfx: (L) => [
    ['h', 0.0, 'snap', 0.9], ['h', 0.08, 'whoosh', 0.5], ['h', 0.72, 'screech', 0.75], ['h', 0.75, 'grind', 0.55], ['h', 1.5, 'clank', 0.6], ['h', 1.55, 'thud', 0.45], ['h', 2.2, 'creak', 0.25],
    ['s1', 0.0, 'whoosh', 0.3], ['s1', L.P('s1', 0, 0.75), 'snap', 0.75], ['s1', L.P('s1', 3, 0), 'grind', 0.5], ['s1', L.P('s1', 3, 0.1), 'screech', 0.45], ['s1', L.P('s1', 4, 0.2), 'clank', 0.5],
    ['s2', 0.0, 'whoosh', 0.35], ['s2', L.P('s2', 1, 0), 'crowd', 0.35], ['s2', L.P('s2', 5, 0.75), 'snap', 0.7], ['s2', L.P('s2', 6, 0.15), 'clack', 0.8], ['s2', L.P('s2', 7, 0.2), 'crowd', 0.55],
    ['s3', 0.05, 'whoosh', 0.3], ['s3', L.P('s3', 2, 0.3), 'creak', 0.3], ['s3', L.P('s3', 3, 0.5), 'snap', 0.6], ['s3', L.P('s3', 4, 0.1), 'clank', 0.5], ['s3', L.P('s3', 5, 0.35), 'clack', 0.8],
    ['s4', 0.0, 'hum', 0.3], ['s4', L.P('s4', 2, 0), 'whoosh', 0.35], ['s4', L.P('s4', 3, 0.1), 'clank', 0.4], ['s4', L.P('s4', 4, 0.2), 'clank', 0.55], ['s4', L.P('s4', 5, 0.25), 'grind', 0.5], ['s4', L.P('s4', 5, 0.3), 'screech', 0.4],
    ['s5', 0.05, 'whoosh', 0.3], ['s5', L.P('s5', 3, 0) - 0.3, 'whoosh', 0.35], ['s5', L.P('s5', 5, 0.45), 'snap', 0.6], ['s5', L.P('s5', 6, 0.2), 'creak', 0.3],
    ['s6', 0.0, 'whoosh', 0.35], ['s6', L.P('s6', 1, 0.3), 'thud', 0.35],
    ['s7', 0.0, 'hum', 0.2], ['s7', L.P('s7', 1, 0.15), 'snap', 0.7], ['s7', L.P('s7', 1, 0.15) + 0.45, 'grind', 0.4], ['s7', L.P('s7', 1, 0.15) + 1.3, 'clank', 0.45], ['s7', L.P('s7', 3, 0.5) + 0.16, 'slam', 0.9],
    ['s8', 0.0, 'whoosh', 0.35], ['s8', L.P('s8', 2, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s2', 1, 'SOURCES: ASME · Guinness World Records · Wikipedia'],
  ['s3', 0, 'SOURCES: ASME · TIME'],
  ['s4', 1, 'SOURCES: Elevator World · TK Elevator · HowStuffWorks'],
  ['s5', 1, 'SOURCES: HowStuffWorks · Otis · Elevator World'],
  ['s5', 3, 'SOURCES: ABC7 Chicago · Elevator World'],
  ['s6', 1, 'SOURCES: Otis · Elevator World'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.04, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rod(parent, r, col, sides = 6) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, sides), col.isMaterial ? col : mat(col)); m.castShadow = true; parent.add(m); return m; }
function setRod(m, a, b) { const d = b.clone().sub(a); const Ln = d.length() || 0.001; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Ln, 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(Ln)); m.visible = true; }

// ---------- tower geometry ----------
const FH = 3.6, NF = 46, TOPY = NF * FH;             // floor height, floors, machine-room floor
const RX = 1.47, RZ = 0.1;                            // guide-rail blade centre (x = +-RX), car centre line z
const HX = 800;                                       // the 1854 hall sits 800 m away along x
const F40 = 40 * FH;

// sparks (ep07 kit, deterministic, world space)
class Sparks {
  constructor(scene, n = 260) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a }), n);
    this.m.frustumCulled = false; scene.add(this.m); this.o = new THREE.Object3D(); this.hide();
  }
  hide() { this.o.scale.set(0, 0, 0); this.o.updateMatrix(); for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, this.o.matrix); this.m.instanceMatrix.needsUpdate = true; }
  update(t, src, on, { life = 0.42, speed = 1, size = 1 } = {}) {
    const o = this.o, vel = v3(0, 0, 0), pos = v3(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const ph = (i * 0.6180339) % 1, u = ((t / life + ph) % 1) * life, tb = t - u, h = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 997) / 997;
      const I = on(tb);
      if (I <= 0 || h > I) { o.scale.set(0, 0, 0); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); continue; }
      const s = src(tb, i);
      vel.copy(s.fwd).multiplyScalar(-(0.5 + 4.5 * h2) * speed).addScaledVector(s.side, (0.3 + 2.6 * ((i * 0.377) % 1)) * speed).add(v3(0, (0.6 + 2.4 * h) * speed, 0));
      pos.copy(s.p).addScaledVector(vel, u); pos.y -= 4.9 * u * u;
      const vNow = vel.clone(); vNow.y -= 9.8 * u;
      o.position.copy(pos); o.lookAt(pos.clone().add(vNow)); const f = 1 - u / life;
      o.scale.set(0.012 * size, 0.012 * size, ((0.05 + 0.1 * h) * f + 0.01) * (0.6 + 0.4 * size)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

function plateTex(n) { return canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#20262c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9edf0'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#ffffff'; g.font = '800 64px "JetBrains Mono"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 4); }); }

function buildTower(G) {
  const conc = mat(0x8f8b84), concD = mat(0x6f6b66), steel = mat(0x9aa3ab, { metalness: 0.5, roughness: 0.45 }), railM = mat(0x5d656e, { metalness: 0.6, roughness: 0.35 });
  const HT = TOPY + 1.6;
  // shaft: back wall, side walls, pit
  add(G, new THREE.BoxGeometry(4.1, HT + 3.2, 0.3), concD, 0, HT / 2 - 1.6, -1.15);
  for (const sd of [-1, 1]) add(G, new THREE.BoxGeometry(0.3, HT + 3.2, 3.0), conc, sd * 1.9, HT / 2 - 1.6, 0.1);
  add(G, new THREE.BoxGeometry(3.5, 0.3, 3.0), concD, 0, -1.75, 0.1);
  // guide rails: blade (faces +-z, the jaws clamp it) + foot on the side wall, brackets every floor
  for (const sd of [-1, 1]) {
    add(G, new THREE.BoxGeometry(0.14, HT + 1.6, 0.03), railM, sd * RX, HT / 2 - 0.8, RZ);
    add(G, new THREE.BoxGeometry(0.03, HT + 1.6, 0.16), railM, sd * (RX + 0.085), HT / 2 - 0.8, RZ);
  }
  const brG = new THREE.BoxGeometry(0.2, 0.08, 0.2), brI = new THREE.InstancedMesh(brG, concD, NF * 2 * 2); const m4 = new THREE.Matrix4(); let k = 0;
  for (let f = 0; f < NF; f++) for (const sd of [-1, 1]) for (const dy of [0.9, 2.7]) { m4.makeTranslation(sd * 1.68, f * FH + dy, RZ); brI.setMatrixAt(k++, m4); }
  G.add(brI);
  // landing doors + frames + floor plates on the back wall
  const doorM = mat(0xb9c0c6, { metalness: 0.45, roughness: 0.4 }), frameM = mat(0x3b4148, { metalness: 0.3 });
  const dI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 2.1, 0.05), doorM, NF * 2), fI = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 2.35, 0.04), frameM, NF);
  const sI = new THREE.InstancedMesh(new THREE.BoxGeometry(3.5, 0.22, 0.12), concD, NF);
  for (let f = 0; f < NF; f++) {
    const y = f * FH; m4.makeTranslation(0, y + 1.17, -0.98); fI.setMatrixAt(f, m4);
    for (const sd of [-1, 1]) { m4.makeTranslation(sd * 0.285, y + 1.05, -0.95); dI.setMatrixAt(f * 2 + (sd > 0 ? 1 : 0), m4); }
    m4.makeTranslation(0, y - 0.11, -0.96); sI.setMatrixAt(f, m4);
  }
  G.add(dI, fI, sI);
  K.plates = [];
  for (let f = 1; f < NF; f++) { const pm = new THREE.MeshBasicMaterial({ map: plateTex(f) }); const p = add(G, new THREE.PlaneGeometry(0.5, 0.375), pm, -1.15, f * FH + 1.85, -0.99); p.castShadow = false; K.plates[f] = p; }
  // office floors either side (cut open at the front): slabs, lit back walls with windows, ceiling lights, desks
  const winTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = '#ffe7b0'; g.fillRect(8 + i * 41, 10, 30, 40); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(8 + i * 41, 10, 30, 6); } });
  const slabI = new THREE.InstancedMesh(new THREE.BoxGeometry(14, 0.32, 6.8), conc, NF * 2 + 2), wallI = new THREE.InstancedMesh(new THREE.BoxGeometry(14, FH - 0.32, 0.2), new THREE.MeshStandardMaterial({ map: winTex, emissiveMap: winTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.9 }), NF * 2);
  const lightI = new THREE.InstancedMesh(new THREE.BoxGeometry(10, 0.05, 0.25), new THREE.MeshBasicMaterial({ color: 0xfff4d8 }), NF * 2);
  const deskI = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.75, 0.7), mat(0xe8e2d6), NF * 2 * 3), chairI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), mat(0x2d3640), NF * 2 * 3);
  let n = 0, nd = 0;
  for (let f = 0; f <= NF; f++) for (const sd of [-1, 1]) {
    const y = f * FH; m4.makeTranslation(sd * 9.05, y - 0.16, -1.8); slabI.setMatrixAt(n, m4);
    if (f < NF) {
      m4.makeTranslation(sd * 9.05, y + FH / 2, -5.1); wallI.setMatrixAt(n, m4); m4.makeTranslation(sd * 9.05, y + FH - 0.36, -2); lightI.setMatrixAt(n, m4);
      for (let q = 0; q < 3; q++) { const x = sd * (4 + q * 3.6 + hash(f, q) * 1.2); m4.makeTranslation(x, y + 0.38, -3.6 + hash(q, f) * 0.6); deskI.setMatrixAt(nd, m4); m4.makeTranslation(x + 0.3, y + 0.45, -2.6); chairI.setMatrixAt(nd, m4); nd++; }
    }
    n++;
  }
  [slabI, wallI, deskI, chairI].forEach((o) => { o.castShadow = false; o.receiveShadow = true; G.add(o); }); G.add(lightI);
  // outer columns at the cut face (reads as a building section) + roof + machine room
  for (const x of [-16, -2.05, 2.05, 16]) add(G, new THREE.BoxGeometry(0.6, TOPY, 0.6), conc, x, TOPY / 2, 1.3);
  add(G, new THREE.BoxGeometry(32.6, 0.5, 7.2), concD, 0, TOPY - 0.05, -1.8);
  add(G, new THREE.BoxGeometry(0.3, 3.6, 3.0), conc, -2.2, TOPY + 1.8, 0.1); add(G, new THREE.BoxGeometry(0.3, 3.6, 3.0), conc, 2.6, TOPY + 1.8, 0.1);
  add(G, new THREE.BoxGeometry(5.1, 0.3, 3.0), concD, 0.2, TOPY + 3.6, 0.1); add(G, new THREE.BoxGeometry(5.1, 3.6, 0.3), concD, 0.2, TOPY + 1.8, -1.35);
  // traction machine: motor + sheave the hoist ropes run over
  add(G, new THREE.BoxGeometry(1.2, 0.9, 0.9), mat(0x2f5f8f), -1.2, TOPY + 0.7, -0.5);
  const sh = add(G, new THREE.CylinderGeometry(0.55, 0.55, 0.5, 20), steel, 0, TOPY + 0.95, RZ); sh.rotation.x = Math.PI / 2; K.sheave = sh;
  // governor (axis along x): wheel with two flyweights on the right, on a stand; tension sheave in the pit
  const gov = new THREE.Group(); gov.position.set(1.62, TOPY + 1.0, RZ + 0.1); G.add(gov); K.gov = gov;
  add(gov, new THREE.BoxGeometry(0.12, 1.0, 0.25), mat(0x3b4148), 0.18, -0.5, 0);
  const wheel = new THREE.Group(); gov.add(wheel); K.govWheel = wheel;
  const wg = new THREE.CylinderGeometry(0.32, 0.32, 0.07, 24); wg.rotateZ(Math.PI / 2); add(wheel, wg, mat(0xd8a640, { metalness: 0.4, roughness: 0.4 }));
  const sp = new THREE.BoxGeometry(0.03, 0.6, 0.05); add(wheel, sp, mat(0x6a5a30), -0.05); const sp2 = add(wheel, sp, mat(0x6a5a30), -0.05); sp2.rotation.x = Math.PI / 2;
  K.fly = [1, -1].map((sd) => { const arm = new THREE.Group(); arm.position.set(-0.07, 0, sd * 0.06); wheel.add(arm);
    const bar = add(arm, new THREE.BoxGeometry(0.03, 0.03, 0.22), mat(0x444a50), 0, 0, sd * 0.11); const w = add(arm, new THREE.BoxGeometry(0.1, 0.1, 0.1), mat(0xe0412e, { emissive: 0x5a1008, emissiveIntensity: 0.3 }), 0, 0, sd * 0.13); return { arm, sd, bar, w }; });
  { const ml = new THREE.PointLight(0xfff0d8, 3.0, 9, 1); ml.position.set(0.2, TOPY + 3.0, 1.0); G.add(ml); }
  K.govGrip = add(gov, new THREE.BoxGeometry(0.14, 0.16, 0.12), mat(0xff8a3d, { emissive: 0x6a2a08, emissiveIntensity: 0.4 }), 0, -0.36, 0.5);
  const ts = add(G, new THREE.CylinderGeometry(0.32, 0.32, 0.07, 20), steel, 1.62, -1.1, RZ + 0.1); ts.rotation.z = Math.PI / 2;
  { const pl = new THREE.PointLight(0xdfeaff, 2.5, 8, 1); pl.position.set(0.3, 0.6, 1.3); G.add(pl); }
  // pit buffers (hydraulic: cylinder + plunger + head)
  K.buffers = [];
  for (const sd of [-1, 1]) { const b = new THREE.Group(); b.position.set(sd * 0.6, -1.6, RZ); G.add(b);
    add(b, new THREE.CylinderGeometry(0.16, 0.18, 0.8, 12), mat(0xd8b23a, { metalness: 0.3 }), 0, 0.4, 0); const pl = add(b, new THREE.CylinderGeometry(0.08, 0.08, 0.5, 10), steel, 0, 1.0, 0);
    const hd = add(b, new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), mat(0x1c1c1c), 0, 1.27, 0); K.buffers.push({ b, pl, hd }); }
  // governor rope: two strands (car side z = RZ + 0.42, return z = RZ - 0.22) from the pit sheave to the governor wheel, with beads that show it moving
  const gm = mat(0x2a2a2a); K.govRope = [rod(G, 0.012, gm, 5), rod(G, 0.012, gm, 5)];
  setRod(K.govRope[0], v3(1.62, -1.1, RZ + 0.42), v3(1.62, TOPY + 1.0, RZ + 0.42)); setRod(K.govRope[1], v3(1.62, -1.1, RZ - 0.22), v3(1.62, TOPY + 1.0, RZ - 0.22));
  K.govRope.forEach((r) => (r.castShadow = false));
  K.beads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0xffd23f }), 160); K.beads.frustumCulled = false; G.add(K.beads);
}

function buildCar(G) {
  const car = new THREE.Group(); G.add(car); K.car = car;
  const wall = mat(0xb7bcc2, { metalness: 0.35, roughness: 0.5 }), dark = mat(0x34383e), frame = mat(0x2f3a46, { metalness: 0.4 });
  add(car, new THREE.BoxGeometry(2.3, 0.14, 1.5), mat(0x3a3a40), 0, -0.07, RZ);                       // floor
  add(car, new THREE.BoxGeometry(2.3, 2.5, 0.06), wall, 0, 1.25, RZ - 0.75);                           // back wall
  for (const sd of [-1, 1]) add(car, new THREE.BoxGeometry(0.06, 2.5, 1.5), wall, sd * 1.15, 1.25, RZ);  // side walls
  add(car, new THREE.BoxGeometry(2.3, 0.1, 1.5), mat(0xdfe3e6), 0, 2.55, RZ);                          // ceiling
  const lp = add(car, new THREE.BoxGeometry(1.4, 0.03, 0.7), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), 0, 2.49, RZ); lp.castShadow = false;
  add(car, new THREE.BoxGeometry(1.9, 0.05, 0.05), mat(0xd8d0b8, { metalness: 0.6 }), 0, 0.95, RZ - 0.68); // handrail
  add(car, new THREE.BoxGeometry(0.06, 2.5, 0.1), frame, -1.13, 1.25, RZ + 0.72); add(car, new THREE.BoxGeometry(0.06, 2.5, 0.1), frame, 1.13, 1.25, RZ + 0.72);
  add(car, new THREE.BoxGeometry(2.3, 0.12, 0.1), frame, 0, 2.48, RZ + 0.72);
  const panel = add(car, new THREE.BoxGeometry(0.16, 0.5, 0.03), dark, 1.0, 1.3, RZ + 0.66);
  K.front = add(car, new THREE.BoxGeometry(2.26, 2.4, 0.05), mat(0xa9b0b7, { metalness: 0.4 }), 0, 1.2, RZ + 0.74); K.front.visible = false;   // closed doors (Chicago: no people shown)
  // sling: uprights, crosshead, plank; safety gear at the bottom of each upright, guide shoes
  for (const sd of [-1, 1]) add(car, new THREE.BoxGeometry(0.12, 3.25, 0.16), frame, sd * 1.3, 1.25, RZ);
  add(car, new THREE.BoxGeometry(2.9, 0.22, 0.26), frame, 0, 2.85, RZ); add(car, new THREE.BoxGeometry(2.9, 0.24, 0.3), frame, 0, -0.3, RZ);
  K.jaws = []; K.gear = [];
  for (const sd of [-1, 1]) {
    const g = add(car, new THREE.BoxGeometry(0.3, 0.36, 0.34), mat(0x2b2f35, { metalness: 0.4 }), sd * 1.42, -0.32, RZ); K.gear.push(g);
    for (const zs of [-1, 1]) { const j = add(car, new THREE.BoxGeometry(0.13, 0.22, 0.05), mat(0xff8a3d, { emissive: 0xff5a10, emissiveIntensity: 0 }), sd * RX, -0.12, RZ + zs * 0.07); K.jaws.push({ j, sd, zs }); }
    for (const y of [2.85, -0.3]) add(car, new THREE.BoxGeometry(0.1, 0.16, 0.12), dark, sd * (RX - 0.1), y + (y > 0 ? 0.18 : -0.2), RZ);
  }
  // safety lever on the right upright, pulled by the governor rope
  K.lever = new THREE.Group(); K.lever.position.set(1.6, -0.15, RZ + 0.42); car.add(K.lever);
  add(K.lever, new THREE.BoxGeometry(0.05, 0.05, 0.5), mat(0xffd23f, { emissive: 0x5a4a08, emissiveIntensity: 0.3 }), 0, 0, -0.2);
  // interior light
  const pl = new THREE.PointLight(0xfff0d0, 2.2, 7, 1); pl.position.set(0, 2.2, RZ + 0.3); car.add(pl);
  // person + coffee
  K.person = new Person(car, { spec: personSpec(PERSON.seed, PERSON.over), mug: true });
  // hoist ropes: up to 7 per car; each = lower piece (on the car) + upper piece (to the sheave)
  const rm = mat(0x3d4247, { metalness: 0.6, roughness: 0.4 }); K.ropeM = rm;
  K.ropes = Array.from({ length: 7 }, () => ({ lo: rod(G, 0.022, rm.clone(), 6), up: rod(G, 0.022, rm.clone(), 6) }));
}

function buildHall(G2) {   // 1854: New York exhibition hall (schematic iron-and-glass dome), Otis's tower, platform, crowd
  const wood = mat(0x8a5a32), woodL = mat(0xb07a48), iron = mat(0x3d3a36, { metalness: 0.4 });
  add(G2, new THREE.CylinderGeometry(42, 42, 0.4, 40), mat(0x9c7a52), 0, -0.2, 0);
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(30, 0.3, 5, 40, Math.PI), iron); r.rotation.y = (i / 10) * Math.PI; G2.add(r); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(30, 0.5, 5, 60), iron); ring.rotation.x = Math.PI / 2; ring.position.y = 0.5; G2.add(ring);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(29.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4e2bc, transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false })); G2.add(gl);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(G2, new THREE.CylinderGeometry(0.35, 0.4, 9, 8), iron, Math.cos(a) * 22, 4.5, Math.sin(a) * 22); }
  // bunting
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const f = add(G2, new THREE.ConeGeometry(0.5, 1.0, 3), mat([0xb8432f, 0xe9d7b0, 0x2f5f8f][i % 3]), Math.cos(a) * 21.5, 9.2, Math.sin(a) * 21.5); f.rotation.x = Math.PI; }
  // tower: two posts with toothed ratchet bars on their inner faces, top beam with a pulley
  const T = new THREE.Group(); G2.add(T); K.otower = T;
  for (const sd of [-1, 1]) { add(T, new THREE.BoxGeometry(0.3, 13, 0.3), wood, sd * 1.75, 6.5, 0); add(T, new THREE.BoxGeometry(0.1, 12, 0.22), iron, sd * 1.55, 6.6, 0);
    for (const z of [-1.2, 1.2]) { const br = add(T, new THREE.BoxGeometry(0.2, 4, 0.2), wood, sd * 1.75, 2, z * 0.6); br.rotation.x = z > 0 ? 0.35 : -0.35; } }
  const tooth = new THREE.CylinderGeometry(0, 0.09, 0.2, 3); const tI = new THREE.InstancedMesh(tooth, iron, 2 * 46); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
  for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) { q.setFromEuler(new THREE.Euler(0, 0, sd * Math.PI / 2 + sd * 0.0)); m4.compose(v3(sd * 1.43, 1.2 + i * 0.25, 0), q, v3(1, 1, 1.6)); tI.setMatrixAt(k++, m4); }
  T.add(tI); add(T, new THREE.BoxGeometry(4.0, 0.35, 0.4), wood, 0, 13.1, 0);
  const pu = add(T, new THREE.CylinderGeometry(0.3, 0.3, 0.16, 14), iron, 0, 12.6, 0); pu.rotation.x = Math.PI / 2;
  // platform (local y = 0 at its deck) with crates, a barrel, rails; the wagon spring on a frame above it
  const P = new THREE.Group(); T.add(P); K.plat = P;
  add(P, new THREE.BoxGeometry(2.7, 0.16, 2.0), woodL, 0, -0.08, 0);
  for (const [x, z, s] of [[-0.8, -0.5, 0.6], [-0.75, 0.2, 0.5], [0.85, -0.55, 0.45]]) add(P, new THREE.BoxGeometry(s, s, s), mat(0xa87a4a), x, s / 2, z);
  add(P, new THREE.CylinderGeometry(0.25, 0.25, 0.6, 10), mat(0x6a4a2a), 0.8, 0.3, 0.4);
  for (const sd of [-1, 1]) { add(P, new THREE.BoxGeometry(0.1, 2.3, 0.1), wood, sd * 1.25, 1.15, 0); }
  add(P, new THREE.BoxGeometry(2.6, 0.12, 0.14), wood, 0, 2.3, 0);
  // wagon spring: 12 segments along an arc whose rise (bow) shrinks the span; pawl tips at the ends
  K.spring = []; const sm = mat(0x4a4a4e, { metalness: 0.5, roughness: 0.4 });
  for (let i = 0; i < 12; i++) K.spring.push(add(P, new THREE.BoxGeometry(1, 0.07, 0.24), sm));
  K.pawls = [1, -1].map(() => add(P, new THREE.ConeGeometry(0.07, 0.2, 4), mat(0xff8a3d, { emissive: 0x6a2a08, emissiveIntensity: 0.4 })));
  K.oPerson = new Person(P, { spec: personSpec(1854, { hair: 'short', hairCol: 0x3b2a20, beard: false, glasses: false, skin: 0xf0c8a8, top: 'coat', topCol: 0x2d3640, inner: 0xe2ddd2, bottom: 'trousers', bottomCol: 0x3a3f47, shoeCol: 0x2a2421, scarf: null, height: 1.8, build: 1.0 }) });
  const hat = new THREE.Group(); K.oPerson.head.add(hat); hat.position.set(0, 0.2, -0.005);
  add(hat, new THREE.CylinderGeometry(0.105, 0.11, 0.2, 14), mat(0x1b1d22), 0, 0.08, 0); add(hat, new THREE.CylinderGeometry(0.17, 0.17, 0.015, 16), mat(0x1b1d22), 0, -0.02, 0);
  K.oRope = [rod(G2, 0.03, 0xc8b48a, 6), rod(G2, 0.03, 0xc8b48a, 6)];
  // crowd: simple figures in period colours
  K.crowd = []; const cols = [0x2d3640, 0x5a3a2a, 0x3f5a45, 0x6a3a4a, 0x4b4f6a, 0x7a6a50];
  for (let i = 0; i < 70; i++) { const a = -0.2 + (i / 70) * Math.PI * 1.4 + hash(i, 2) * 0.1, r = 4.2 + hash(i, 3) * 7;
    const f = new THREE.Group(); f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r + 1.5); G2.add(f); const h = 1.55 + hash(i, 4) * 0.25;
    add(f, new THREE.CapsuleGeometry(0.2, h - 0.6, 3, 8), mat(cols[i % cols.length]), 0, (h - 0.2) / 2, 0); add(f, new THREE.SphereGeometry(0.13, 8, 6), mat(0xe8c4a0), 0, h - 0.05, 0);
    if (i % 3 === 0) add(f, new THREE.CylinderGeometry(0.1, 0.1, 0.18, 8), mat(0x1b1d22), 0, h + 0.12, 0);
    const arm = new THREE.Group(); arm.position.set(0.2, h - 0.4, 0); f.add(arm); add(arm, new THREE.CapsuleGeometry(0.05, 0.4, 2, 6), mat(cols[(i + 2) % cols.length]), 0, -0.22, 0);
    K.crowd.push({ f, arm, ph: hash(i, 9) * 6 }); }
}

function buildCity(L) {
  let s = 77; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const tex = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#3c4450'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const lit = R() < 0.55; g.fillStyle = lit ? (R() < 0.75 ? '#ffcf7a' : '#d8ecff') : '#262c33'; g.fillRect(c * 8 + 2, r * 5 + 2, 5, 3); } });
  const n = 900, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.8, flatShading: true }), n);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
  for (let tries = 0; tries < n * 3 && k < n; tries++) {
    const x = (R() - 0.5) * 1800, z = -60 - R() * 900; if (Math.abs(x) < 40 && z > -100) continue;
    const tall = R() < 0.1, w = 14 + R() * 20, d = 14 + R() * 20, h = tall ? 70 + R() * 110 : 12 + R() * 45;
    m4.compose(v3(x, 0, z), new THREE.Quaternion(), v3(w, h, d)); mesh.setMatrixAt(k, m4); col.setHSL(0.6, 0.06, 0.5 + R() * 0.3); mesh.setColorAt(k, col); k++;
  }
  mesh.count = k; L.scene.add(mesh); K.city = mesh;
  const gs = new THREE.Shape([new THREE.Vector2(-3000, -3000), new THREE.Vector2(3000, -3000), new THREE.Vector2(3000, 3000), new THREE.Vector2(-3000, 3000)]);
  gs.holes.push(new THREE.Path([new THREE.Vector2(-16.3, -1.7), new THREE.Vector2(-16.3, 5.5), new THREE.Vector2(16.3, 5.5), new THREE.Vector2(16.3, -1.7)]));   // no ground over the pit
  const ground = new THREE.Mesh(new THREE.ShapeGeometry(gs).rotateX(-Math.PI / 2), mat(0x2a302e, { side: THREE.DoubleSide })); ground.position.y = -0.4; ground.receiveShadow = true; L.scene.add(ground); K.ground = ground;
  // street in front of the tower with a few cars
  add(L.scene, new THREE.BoxGeometry(400, 0.1, 14), mat(0x30343a), 0, -0.3, 14);
  K.cars = []; for (let i = 0; i < 6; i++) { const c = add(L.scene, new THREE.BoxGeometry(4.2, 1.4, 1.9), mat([0xd6372b, 0xe8e2d6, 0x2f6f8f, 0xd9a441][i % 4]), 0, 0.4, i % 2 ? 11 : 17); K.cars.push(c); }
}

export function setup(L) {
  L.lights(v3(-0.35, 0.6, 0.75), 25); K = {}; L.camera.near = 0.03; L.camera.far = 5000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { dusk: skyTex([[0, '#1d3356'], [0.55, '#6a6f9a'], [1, '#f0a070']]), night: skyTex([[0, '#060b1c'], [0.7, '#141f3e'], [1, '#22305a']]), sepia: skyTex([[0, '#c9a46e'], [1, '#ecd5a8']]) };
  L.scene.fog = new THREE.Fog(0xf0a070, 300, 2200);
  const G = new THREE.Group(); L.scene.add(G); K.G = G; buildTower(G); buildCar(G); buildCity(L);
  const G2 = new THREE.Group(); G2.position.set(HX, 0, 0); L.scene.add(G2); K.G2 = G2; buildHall(G2);
  K.sparks = new Sparks(L.scene, 420);
  K.birds = new Gulls(L.scene, { n: 6, centre: v3(-40, 120, -30), radius: 60, seed: 14 });
  K.birds.list.forEach((g) => g.traverse((o) => { if (o.isMesh) o.material = mat(0x22252a); }));
}

// ---------- per-frame state ----------
function mode(L, m) {   // 'dusk' | 'night' | 'sepia'
  L.scene.background = K.bg[m];
  const F = { dusk: [0xf0a070, 300, 2200], night: [0x1a2448, 250, 1800], sepia: [0xe8cf9e, 40, 160] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { dusk: [0xe6ecff, 0x5a4a50, 1.15, 0xffd8b0, 1.9], night: [0x6f84c8, 0x1a1a2a, 0.55, 0xa8c0ff, 0.7], sepia: [0xffe8c0, 0x6a5038, 1.25, 0xffe2b0, 2.0] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.sparks.hide(); K.front.visible = false; K.person.root.visible = true; K.G.visible = m !== 'sepia'; K.G2.visible = m === 'sepia'; K.city.visible = m !== 'sepia';
  K.ground.visible = m !== 'sepia'; K.birds.visible = m === 'dusk';
  K.jaws.forEach(({ j }) => (j.material.emissiveIntensity = 0)); K.govGrip.position.z = 0.5; K.lever.rotation.x = 0;
  K.ropes.forEach((r) => { r.lo.material.color.set(0x3d4247); r.up.material.color.set(0x3d4247); r.lo.material.emissive.set(0); r.up.material.emissive.set(0); });
}
function cam(L, E, T, fov = 50) { L.camera.up.set(0, 1, 0); L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.35, 0.6, 0.75).multiplyScalar(200)); }
function life(L, t) { K.birds.update(t, L.camera); K.cars.forEach((c, i) => { const sp = (i % 2 ? 1 : -1) * (9 + i); c.position.x = ((i * 70 + sp * t) % 400 + 600) % 400 - 200; }); }

// fall profile after every rope snaps: free fall to ~0.75 s, then the jaws bite and it stops by 1.5 s (~1.5 floors)
const TB = 0.75, TS = 1.5;
function drop(tau) {
  if (tau <= 0) return 0; const g = 9.8;
  if (tau < TB) return 0.5 * g * tau * tau;
  const d0 = 0.5 * g * TB * TB, v0 = g * TB, a = v0 / (TS - TB), u = Math.min(tau, TS) - TB;
  return d0 + v0 * u - 0.5 * a * u * u;
}
// ropes: n visible; snapped = time since snap (<0 = intact); colours per rope
function ropes(carY, n, snapTau = -1, opts = {}) {
  const { red = -1, redSnap = -1, glow = 0 } = opts;
  const yTop = TOPY + 0.4, yCar = carY + 2.96;
  K.ropes.forEach((r, i) => {
    if (i >= n) { r.lo.visible = r.up.visible = false; return; }
    const x = (i - (n - 1) / 2) * 0.12, z = RZ;
    const broken = i === red ? redSnap : snapTau;
    if (broken < 0) { setRod(r.lo, v3(x, yCar, z), v3(x, yTop, z)); r.up.visible = false; }
    else {
      const yb = yCar + 0.45 + (i === red ? 0 : drop(broken));             // break point, just above the crosshead (fixed in the shaft)
      const flop = Math.min(1, broken * 1.4), lenLo = Math.max(0.25, yb - yCar - 0.1);
      const tip = v3(x + Math.sin(i * 2.1) * 0.9 * flop, yCar + lenLo * (1 - 0.35 * flop), z + Math.cos(i * 1.7) * 0.5 * flop);
      setRod(r.lo, v3(x, yCar, z), tip);
      const yUpBot = Math.min(yTop - 0.05, yb + 0.15 + 30 * broken * broken + 6 * broken);
      if (yUpBot >= yTop - 0.1) r.up.visible = false; else setRod(r.up, v3(x + 0.02, yUpBot, z), v3(x, yTop, z));
    }
    const c = i === red ? 0xe0412e : (glow > 0 ? 0x6fd3ff : 0x3d4247);
    r.lo.material.color.set(c); r.up.material.color.set(c); r.lo.material.emissive.set(i === red || glow > 0 ? c : 0); r.lo.material.emissiveIntensity = i === red ? 0.6 : 0.45 * glow; r.up.material.emissive.copy(r.lo.material.emissive); r.up.material.emissiveIntensity = r.lo.material.emissiveIntensity;
  });
}
function jaws(clampU) { K.jaws.forEach(({ j, sd, zs }) => { j.position.set(sd * RX, -0.12 + 0.08 * clampU, RZ + zs * lerp(0.075, 0.042, clampU)); j.material.emissiveIntensity = 0.9 * clampU; }); }
function beads(sCar, sRet) {   // governor-rope markers: car strand moves with the car, return strand the other way
  const o = new THREE.Object3D(); const span = TOPY + 2.1; let k = 0;
  for (let i = 0; i < 80; i++) {
    const y1 = (((i * span / 80) + sCar) % span + span) % span - 1.1, y2 = (((i * span / 80) - sRet) % span + span) % span - 1.1;
    o.position.set(1.62, y1, RZ + 0.42); o.updateMatrix(); K.beads.setMatrixAt(k++, o.matrix); o.position.set(1.62, y2, RZ - 0.22); o.updateMatrix(); K.beads.setMatrixAt(k++, o.matrix);
  }
  K.beads.instanceMatrix.needsUpdate = true;
}
function govern(spin, out, grip) { K.govWheel.rotation.x = spin; K.fly.forEach(({ sd, bar, w }) => { w.position.z = sd * (0.13 + 0.15 * out); bar.position.z = sd * (0.065 + 0.075 * out); bar.scale.z = 0.6 + 0.7 * out; w.material.emissiveIntensity = 0.3 + 0.9 * out; }); K.govGrip.position.z = lerp(0.5, 0.36, grip); K.govGrip.material.emissiveIntensity = 0.4 + 0.8 * grip; }
function carAt(y) { K.car.position.set(0, y, 0); }
function sparkAt(t, on) {   // sparks at the four jaws of the car, thrown up and out
  const cy = K.car.position.y;
  K.sparks.update(t, (tb, i) => { const sd = i % 2 ? 1 : -1; return { p: v3(sd * RX, cy - 0.05, RZ + (i % 4 < 2 ? 0.06 : -0.06)), fwd: v3(0, -1, 0), side: v3(sd * 0.6, 0, i % 4 < 2 ? 0.7 : -0.5) }; }, on, { life: 0.4, speed: 1.1, size: 1.2 });
}
function her(t, st = {}) { K.person.update(t, { pos: v3(0.42, 0, RZ + 0.05), yaw: -0.15, ...st }); }
// her coffee after every rope snaps, in car-local space: she lets go; in free fall it floats beside her hand (car and cup fall together), when the jaws
// bite the car slows at ~1 g so the cup drops onto the floor at ~2 g relative, then it lies there. Call AFTER her() with the same tau.
const CUP0 = v3(0.2, 1.0, RZ + 0.42);
function cupAt(tau) {
  const m = K.person.mug; if (!m || tau <= 0.02) return;
  const up = 0.35 * Math.min(tau, TB);                                              // small upward drift as she flinches
  let y = CUP0.y + up, f = Math.max(0, Math.min(tau, 3) - TB); y -= 0.5 * 19.6 * f * f; const landed = y <= 0.045;
  if (landed) y = 0.045; const k = landed ? 1 : clamp(tau / 1.2);
  m.position.set(CUP0.x - 0.12 * k, y, CUP0.z + 0.18 * k); m.rotation.set(landed ? Math.PI / 2 : tau * 5, 0, landed ? 0.5 : tau * 3);
}

// ---------- 2D overlay helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text("Why don't lifts", 540, 245, 84, '#ffffff', a); L.text('FALL?', 540, 385, 140, COL.accent, a); }
function glow(L, p, r, a, col = '111,211,255') { if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${col},${0.75 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }
function ringAt(L, p, r, a, col = '#ffd23f') { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.stroke(); c.restore(); }
function card(L, l1, l2, a, y = 330) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * 0.9; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(140, y - 80, 800, 190, 26); c.fill(); c.restore();
  L.text(l1, 540, y, 66, '#ffd23f', a, 'center', 'Space Grotesk', 0); L.text(l2, 540, y + 78, 46, '#ffffff', a, 'center', 'Space Grotesk', 0); }
function leader(L, p, x, y, s, a, col = '#ffffff', size = 44) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y + 14); c.stroke(); c.restore(); L.tag(s, x, y, size, col, a); }
const W3 = (x, y, z) => v3(x, y, z), H3 = (x, y, z) => v3(HX + x, y, z);

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: every rope parting at frame 0, she drops ~1.5 floors, sparks, stops by 1.5 s
    mode(L, 'dusk'); const tau = t + 0.12, y = F40 - drop(tau); carAt(y);
    ropes(y, 6, tau); jaws(seg(tau, TB - 0.05, TB + 0.1)); sparkAt(tau, (tb) => (tb > TB - 0.03 && tb < TS + 0.05 ? 1 : 0));
    const st = tau < TS ? 'shock' : 'worried';
    her(t, { expr: st, react: { kind: 'handsHead', u: seg(tau, 0.1, 0.45) * (1 - 0.7 * seg(tau, 2.3, 3.0)) }, look: [0, tau < TS ? 0.25 : -0.4], drop: tau > 0.02 ? { t0: -99, rest: CUP0 } : null }); cupAt(tau);
    beads(-y, -y); govern(t * 3, 0, 0);
    const lag = 1.8 * seg(tau, 0, 0.6) * (1 - seg(tau, 1.3, 2.4));   // camera lags the drop, then catches up
    const cy = y + lag + 1.55 - 0.15 * seg(t, 1.8, T);
    const jolt = tau > TS ? 0.06 * Math.exp(-(tau - TS) * 5) * Math.sin((tau - TS) * 38) : 0;
    cam(L, W3(1.7 - 0.5 * seg(t, 0, T), cy + 0.7 + jolt, 8.4 - 1.4 * seg(t, 1.7, T)), W3(0.15, cy + jolt, RZ), 52); life(L, t);
    return (L) => {
      title(L);
      { const bp = L.project(W3(0, y + 3.45, RZ)); glow(L, bp, 150 * (1 - seg(tau, 0.1, 0.6)), 1 - seg(tau, 0.1, 0.6), '255,210,63'); }
      pop(L, 'SNAP!', 820, 560, 0.0, t, '#ffd23f', 100, 0.8);
      pop(L, 'SCREECH!', 760, 1240, TB - 0.04, t, '#ffd23f', 84, 0.9);
      pop(L, 'STOPPED.', 540, 560, TS + 0.1, t, '#5fe08a', 92, 1.7);
    };
  },
  s1(L, t, T) {   // slow-motion REPLAY from the safety gear: intact -> snaps (P0) -> 40 floors up (P1) -> drops (P2) -> sparks (P3) -> stops (P4) -> what grabbed it? (P5)
    mode(L, 'dusk'); const ts = L.P('s1', 0, 0.75), p3 = L.P('s1', 3, 0), p4 = L.P('s1', 4, 0.3), p5 = L.P('s1', 5, 0) - 0.1;
    let tau; if (t < ts) tau = -1 + (t / ts) * 0.9; else if (t < p3) tau = (t - ts) / (p3 - ts) * (TB - 0.02); else if (t < p4) tau = TB - 0.02 + (t - p3) / (p4 - p3) * (TS - TB + 0.02); else tau = TS + (t - p4);
    const y = F40 - drop(tau); carAt(y); ropes(y, 6, tau); jaws(seg(tau, TB - 0.05, TB + 0.1));
    const slow = t < p4 ? 0.3 : 1; sparkAt(ts + (t - ts) * slow, (tb) => (t > p3 - 0.05 && t < p4 + 0.15 ? 1 : 0));
    her(t, { expr: tau > 0 ? 'shock' : 'calm', react: tau > 0 ? { kind: 'handsHead', u: seg(tau, 0.1, 0.5) } : null, look: [0, 0.1], drop: tau > 0.02 ? { t0: -99, rest: CUP0 } : null }); cupAt(tau);
    beads(-y, -y); govern(t * 2, 0, 0);
    let E, Tg, fov = 50;
    if (t < L.P('s1', 1, 0) - 0.1) { const u = seg(t, 0, ts + 0.6); E = W3(1.1 - 0.2 * u, y + 3.1 + 0.2 * u, 5.4 - 0.4 * u); Tg = W3(0.05, y + 2.7 + 0.25 * u, RZ); fov = 50; }            // ropes above the car
    else if (t < L.P('s1', 2, 0) - 0.1) { const u = seg(t, L.P('s1', 1, 0) - 0.1, L.P('s1', 2, 0)); E = W3(0.75 - 0.1 * u, y + 1.62, 2.7 - 0.3 * u); Tg = W3(0.4, y + 1.45, RZ); fov = 46; }   // her face, floor 40
    else { const u = seg(t, L.P('s1', 2, 0) - 0.1, T); E = W3(0.1 + 0.2 * u, y + 1.3 - 0.2 * u, 4.3 - 0.5 * u); Tg = W3(RX - 0.5, y + 0.62 - 0.2 * u, RZ); fov = 52 - 6 * seg(t, p5, T); }   // the right safety gear
    cam(L, E, Tg, fov); life(L, t);
    return (L) => {
      L.tag('REPLAY', 160, 210, 36, '#ff6a5a', seg(t, 0.05, 0.3), 'rgba(10,18,28,0.75)');
      pop(L, 'SNAP!', 540, 560, ts, t, '#ffd23f', 100, 0.9);
      L.tag('FLOOR 40', 540, 330, 64, '#ffffff', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)) * (1 - seg(t, L.P('s1', 2, 0) - 0.2, L.P('s1', 2, 0))));
      L.stamp('STOPPED', 540, 360, '#5fe08a', seg(t, L.P('s1', 4, 0.2), L.P('s1', 4, 0.5)) * (1 - seg(t, p5 - 0.15, p5)), 76);
      const jp = L.project(W3(RX, y - 0.1, RZ + 0.07));
      if (t > p5) { glow(L, jp, 170, 0.55 + 0.2 * Math.sin(t * 8)); ringAt(L, jp, 120, seg(t, p5, p5 + 0.25)); L.text('WHAT GRABBED IT?', 540, 360, 84, '#ffd23f', seg(t, p5, p5 + 0.25)); }
    };
  },
  s2(L, t, T) {   // 1854: the exhibition hall, Otis on his platform high above the crowd; the rope is cut, it drops a few inches and holds
    mode(L, 'sepia'); K.person.root.visible = false;
    const pc = L.P('s2', 5, 0.75), PY = 5.5, dropU = seg(t, pc, pc + 0.22), py = PY - 0.13 * dropU;
    K.plat.position.set(0, py, 0); springBow(t < pc ? 1 : 1 - seg(t, pc, pc + 0.12));
    K.oPerson.update(t, { pos: v3(0.45, 0, 0.35), yaw: 0.2, expr: 'happy', react: t < L.P('s2', 4, 0) ? { kind: 'wave', u: seg(t, L.P('s2', 3, 0.3), L.P('s2', 3, 0.7)) } : (t < pc ? null : { kind: 'arms', u: seg(t, L.P('s2', 7, 0), L.P('s2', 7, 0.6)) }), look: [0, 0.2] });
    hallRope(t, pc, py);
    K.crowd.forEach(({ arm, ph }) => (arm.rotation.x = t > L.P('s2', 7, 0) ? -2.6 - 0.3 * Math.sin(t * 9 + ph) : -0.1 * Math.sin(t * 2 + ph)));
    let E, Tg, fov = 50;
    if (t < L.P('s2', 3, 0)) { const u = seg(t, 0, L.P('s2', 3, 0)); E = H3(lerp(-6, -3, u), lerp(2.2, 4, u), lerp(22, 17, u)); Tg = H3(0, lerp(7, 8.5, u), 0); }              // crowd level, looking up at the tower
    else if (t < L.P('s2', 4, 0)) { const u = seg(t, L.P('s2', 3, 0), L.P('s2', 4, 0)); E = H3(lerp(-2, 1.5, u), PY + 1.6, lerp(7.5, 6.5, u)); Tg = H3(0.2, PY + 1.3, 0); }   // up at the platform: Otis tips his hat
    else if (t < L.P('s2', 6, 0) - 0.15) { const u = seg(t, L.P('s2', 4, 0), L.P('s2', 6, 0)); E = H3(lerp(3.5, 4.5, u), PY + 3.2, lerp(5.5, 6.5, u)); Tg = H3(0, lerp(PY - 2.5, PY + 0.5, u), 0); }   // past him, down to the crowd, then the rope
    else { const u = seg(t, L.P('s2', 6, 0) - 0.15, T); E = H3(lerp(-3.5, -3, u), PY + 1.2, lerp(6.5, 6, u)); Tg = H3(0, PY + 0.3, 0); }                   // side view: the drop + the catch
    cam(L, E, Tg, fov);
    return (L) => {
      card(L, 'NEW YORK · 1854', 'Exhibition at the Crystal Palace', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.4)) * (1 - seg(t, L.P('s2', 3, 0.05), L.P('s2', 3, 0.3))), 360);
      L.tag('ELISHA OTIS', 540, 360, 60, '#ffffff', seg(t, L.P('s2', 3, 0.4), L.P('s2', 3, 0.7)) * (1 - seg(t, L.P('s2', 5, 0) - 0.2, L.P('s2', 5, 0))));
      pop(L, 'CUT!', 540, 520, pc, t, '#ffd23f', 110, 0.9);
      L.stamp('A FEW INCHES', 540, 360, '#ffd23f', seg(t, L.P('s2', 6, 0.2), L.P('s2', 6, 0.5)) * (1 - seg(t, L.P('s2', 7, 0) - 0.1, L.P('s2', 7, 0))), 70);
      L.stamp('STOPPED', 540, 360, '#5fe08a', seg(t, L.P('s2', 7, 0), L.P('s2', 7, 0.3)), 80);
    };
  },
  s3(L, t, T) {   // the wagon spring: held bowed by the rope's pull; cut -> it snaps open, the pawl ends lock into the teeth
    mode(L, 'sepia'); K.person.root.visible = false;
    const pc = L.P('s3', 3, 0.5), PY = 5.5, lockY = seg(t, pc + 0.12, pc + 0.35);
    K.plat.position.set(0, PY - 0.18 * lockY, 0); springBow(t < pc ? 1 + 0.04 * Math.sin(t * 3) : 1 - ease(clamp((t - pc) / 0.14)) * 1.0);
    K.oPerson.update(t, { pos: v3(0.45, 0, 0.35), yaw: 0.2, expr: 'calm' }); hallRope(t, pc, K.plat.position.y);
    K.crowd.forEach(({ arm, ph }) => (arm.rotation.x = -0.1 * Math.sin(t * 2 + ph)));
    const u = seg(t, 0, T); cam(L, H3(lerp(0.6, 0.2, u), PY + 3.1, lerp(6.4, 5.8, u)), H3(0, PY + 2.45, 0), 56);
    return (L) => {
      const sp = L.project(H3(0, K.plat.position.y + 2.55 + 0.35 * K.bow, 0));
      leader(L, sp ? [sp[0], sp[1] + 30] : null, 540, 1180, 'WAGON SPRING', seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.3)) * (1 - seg(t, L.P('s3', 3, 0) - 0.2, L.P('s3', 3, 0))), '#ffd23f');
      if (sp && t < pc) L.arrow(sp[0], sp[1] - 40, sp[0], sp[1] - 210, '#6fd3ff', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.3)), 12);
      L.tag("ROPE'S PULL", 540, 330, 58, '#6fd3ff', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.3)) * (1 - seg(t, pc - 0.2, pc)));
      pop(L, 'CUT!', 540, 520, pc, t, '#ffd23f', 110, 0.8);
      L.stamp('SNAPS OPEN', 540, 360, '#ffd23f', seg(t, L.P('s3', 4, 0), L.P('s3', 4, 0.3)) * (1 - seg(t, L.P('s3', 5, 0.3), L.P('s3', 5, 0.5))), 72);
      for (const sd of [-1, 1]) { const tp = L.project(H3(sd * 1.42, K.plat.position.y + 2.55, 0)); glow(L, tp, 110, seg(t, L.P('s3', 5, 0.3), L.P('s3', 5, 0.5)), '255,138,61'); }
      L.tag('TOOTHED RAILS', 540, 330, 58, '#ff8a3d', seg(t, L.P('s3', 5, 0.4), L.P('s3', 5, 0.6)));
      L.stamp('LOCKED', 540, 1180, '#5fe08a', seg(t, L.P('s3', 5, 0.55), L.P('s3', 5, 0.75)), 80);
    };
  },
  s4(L, t, T) {   // today: the governor spins with the car; too fast -> weights fly out -> grab the governor rope -> it pulls the lever -> jaws clamp the rails
    mode(L, 'dusk');
    const p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0.1), p4 = L.P('s4', 4, 0.2), p5 = L.P('s4', 5, 0.15), stopT = p5 + 0.5;
    // car: going down at 2.5 m/s, speeding up after "Too fast", jaws bite at p5, stopped by stopT
    const Y0 = 30 * FH; let y, v;
    const yv = (tt) => { if (tt < p2) return [Y0 - 2.5 * tt, 2.5]; const a = 0.55, d1 = 2.5 * p2, ua = Math.min(Math.min(tt, p5) - p2, p3 - p2), uc = Math.max(0, Math.min(tt, p5) - p3);   // speeds up to ~120 % of 2.5 m/s, the governor trips, it holds that speed until the jaws bite
      let yy = Y0 - d1 - 2.5 * ua - 0.5 * a * ua * ua, vv = 2.5 + a * ua; yy -= vv * uc;
      if (tt > p5) { const w = Math.min(tt, stopT) - p5, dec = vv / (stopT - p5); yy -= vv * w - 0.5 * dec * w * w; vv = Math.max(0, vv - dec * w); } return [yy, vv]; };
    [y, v] = yv(t); carAt(y); ropes(y, 6); const clampU = seg(t, p5 - 0.05, p5 + 0.12); jaws(clampU);
    sparkAt(t, (tb) => (tb > p5 && tb < stopT ? 1 : 0));
    K.lever.rotation.x = -0.7 * seg(t, p4 + 0.05, p5);
    // governor: spins at car speed; flyweights fly out at p3; grip at p4; rope stops from then on
    let spin = 0; { const N = 60; for (let i = 0; i < N; i++) { const tt = (i + 0.5) / N * t; spin += yv(tt)[1] / 0.32 * (t / N) * (tt < p4 ? 1 : 0); } }
    govern(spin, seg(t, p3 - 0.1, p3 + 0.25), seg(t, p4 - 0.1, p4 + 0.1));
    const sRope = t < p4 ? -y : -yv(p4)[0]; beads(sRope, sRope);
    her(t, { expr: t < p2 ? 'calm' : (t < stopT ? 'worried' : 'shock'), react: t > p5 ? { kind: 'flinch', u: seg(t, p5, p5 + 0.3) * (1 - seg(t, stopT + 0.4, T)) } : null, look: [0.3, 0] });
    let E, Tg, fov = 48; const G0 = W3(1.62, TOPY + 1.0, RZ + 0.1);
    if (t < p5 - 0.25) { const u = seg(t, 0, p5); E = G0.clone().add(v3(lerp(-1.7, -1.3, u), lerp(0.9, 0.6, u), lerp(2.3, 1.8, u))); Tg = G0.clone().add(v3(0, -0.15, 0)); fov = 50; }   // machine room: the governor
    else { const u = seg(t, p5 - 0.25, T); E = W3(lerp(0.1, 0.3, u), y + 1.1, lerp(4.0, 3.5, u)); Tg = W3(RX - 0.45, y + 0.3, RZ); fov = 48; }     // down at the car: the jaws
    cam(L, E, Tg, fov); life(L, t);
    return (L) => {
      const gp = L.project(G0);
      if (t < p5 - 0.25) {
        leader(L, gp ? [gp[0], gp[1] + 60] : null, 540, 1180, 'GOVERNOR', seg(t, L.P('s4', 1, 0.2), L.P('s4', 1, 0.5)) * (1 - seg(t, p4 - 0.25, p4)), '#ffd23f');
        L.tag(`${v.toFixed(1)} m/s`, 540, 330, 62, t < p2 ? '#ffffff' : '#ff6a5a', seg(t, 0.1, 0.4));
        L.stamp('TOO FAST!', 540, 470, '#ff6a5a', seg(t, p2, p2 + 0.25), 74);
        const gr = L.project(G0.clone().add(v3(0, -0.36, 0.42))); if (t > p4) { glow(L, gr, 120, 0.8, '255,138,61'); L.tag('2ND ROPE', 540, 1180, 56, '#ff8a3d', seg(t, p4, p4 + 0.2)); }
      } else {
        L.tag('SAFETY JAWS', 540, 330, 64, '#ff8a3d', seg(t, p5 - 0.2, p5 + 0.1));
        const jp = L.project(W3(RX, y - 0.1, RZ + 0.07)); glow(L, jp, 150, 0.6 * clampU, '255,138,61');
        L.stamp('CLAMPED', 540, 470, '#5fe08a', seg(t, stopT, stopT + 0.25), 74);
      }
    };
  },
  s5(L, t, T) {   // several ropes, far more than needed -> night, Chicago 16 Nov 2018: 1 of 7 breaks, the six others hold, the car is lowered and stops (no people shown)
    const p3 = L.P('s5', 3, 0) - 0.15, pb = L.P('s5', 5, 0.45), p6 = L.P('s5', 6, 0), p7 = L.P('s5', 7, 0);
    if (t < p3) {
      mode(L, 'dusk'); const y = 22 * FH - 1.2 * t; carAt(y); ropes(y, 6, -1, { glow: seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.4)) }); jaws(0);
      her(t, { expr: 'calm', look: [0.2, 0.3] }); beads(-y, -y); govern(t * 4, 0, 0);
      const u = seg(t, 0, p3); cam(L, W3(lerp(2.0, 3.2, u), y + lerp(6, 9, u), lerp(9, 16, u)), W3(0, y + lerp(5, 7, u), RZ), 50); life(L, t);
      return (L) => {
        for (let i = 0; i < 6; i++) { const p = L.project(W3((i - 2.5) * 0.12, y + 9, RZ)); if (p) L.text(String(i + 1), p[0] + (i - 2.5) * 48, p[1] - 20, 52, '#6fd3ff', seg(t, L.P('s5', 1, 0.3 + i * 0.08), L.P('s5', 1, 0.4 + i * 0.08))); }
        L.tag('SEVERAL STEEL ROPES', 540, 330, 54, '#6fd3ff', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.3)) * (1 - seg(t, L.P('s5', 2, 0) - 0.2, L.P('s5', 2, 0))));
        L.stamp('FAR MORE THAN IT NEEDS', 540, 360, '#ffd23f', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.3)), 60);
      };
    }
    mode(L, 'night'); K.front.visible = true; K.person.root.visible = false;
    const lower = seg(t, p6, p7 + 1.2), y = 20 * FH - 1.0 - 2.2 * FH * lower; carAt(y);
    const sn = t > pb ? t - pb : -1; ropes(y, 7, -1, { red: 3, redSnap: sn > 0 ? Math.min(sn, 0.6) : -1, glow: seg(t, p6, p6 + 0.3) }); jaws(0); beads(-y, -y); govern(0, 0, 0);
    const u = seg(t, p3, T); cam(L, W3(lerp(-4.5, -3.2, u), y + lerp(7, 5.5, u), lerp(12, 10, u)), W3(0, y + lerp(4.5, 3.6, u), RZ), 50); life(L, t);
    return (L) => {
      card(L, 'CHICAGO · 16 NOV 2018', 'An express lift, seven ropes', seg(t, p3 + 0.1, p3 + 0.4) * (1 - seg(t, L.P('s5', 5, 0.3), L.P('s5', 5, 0.45))), 330);
      const rp = L.project(W3(0, y + 7.2, RZ)); if (t > pb) { glow(L, rp, 130, 0.7 * (1 - seg(t, pb + 1.2, pb + 2)), '224,65,46'); }
      pop(L, 'SNAP!', 760, 560, pb, t, '#ff6a5a', 90, 0.8);
      L.tag('1 OF 7 BROKE', 540, 330, 62, '#ff6a5a', seg(t, pb, pb + 0.25) * (1 - seg(t, p6 - 0.15, p6)));
      L.tag('THE OTHER 6 HELD', 540, 330, 62, '#6fd3ff', seg(t, p6, p6 + 0.25));
      L.stamp('ALL 6 PEOPLE SAFE', 540, 520, '#5fe08a', seg(t, L.P('s5', 7, 0.3), L.P('s5', 7, 0.6)), 64);
    };
  },
  s6(L, t, T) {   // the pit: shock absorbers waiting at the very bottom
    mode(L, 'dusk'); carAt(3 * FH); ropes(3 * FH, 6); jaws(0); her(t, { expr: 'calm' }); beads(-3 * FH, -3 * FH); govern(0, 0, 0);
    K.buffers.forEach(({ pl, hd }, i) => { const k = 0.06 * Math.max(0, Math.sin((t - L.P('s6', 1, 0.3)) * 5 - i)) * seg(t, L.P('s6', 1, 0.3), L.P('s6', 1, 0.5)); pl.position.y = 1.0 - k; hd.position.y = 1.27 - k; });
    const u = seg(t, 0, T); cam(L, W3(lerp(1.2, 0.9, u), lerp(9, -0.05, seg(t, 0, L.P('s6', 1, 0.2))), lerp(3.4, 2.7, u)), W3(0, lerp(10, -0.9, seg(t, 0, L.P('s6', 1, 0.3))), RZ - 0.2), 50); life(L, t);
    return (L) => {
      for (const sd of [-1, 1]) glow(L, L.project(W3(sd * 0.6, -0.4, RZ)), 140, seg(t, L.P('s6', 1, 0.2), L.P('s6', 1, 0.5)) * (0.6 + 0.2 * Math.sin(t * 6)));
      L.tag('SHOCK ABSORBERS', 540, 330, 62, '#6fd3ff', seg(t, L.P('s6', 1, 0.2), L.P('s6', 1, 0.5)));
      L.text('STILL NOT ENOUGH?', 540, 360, 74, '#ffd23f', seg(t, 0.1, 0.35) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))));
    };
  },
  s7(L, t, T) {   // callback: same shot as the hook, every rope snaps again — she just stops, thumbs up; logo slam
    mode(L, 'dusk'); const ts = L.P('s7', 1, 0.15), tau = t - ts, y = F40 - drop(tau); carAt(y);
    ropes(y, 6, tau); jaws(seg(tau, TB - 0.05, TB + 0.1)); sparkAt(tau, (tb) => (tb > TB - 0.03 && tb < TS + 0.05 ? 1 : 0));
    const after = tau > TS + 0.3;
    her(t, { expr: tau < 0 ? 'calm' : (after ? 'happy' : 'shock'), react: after ? { kind: 'shrug', u: seg(tau, TS + 0.3, TS + 0.7) } : (tau > 0 ? { kind: 'handsHead', u: seg(tau, 0.1, 0.4) } : null), look: [0, 0.05] });
    beads(-y, -y); govern(t * 3, 0, 0);
    const lag = 1.2 * seg(tau, 0, 0.6) * (1 - seg(tau, 1.3, 2.2)), cy = y + lag + 1.55;
    cam(L, W3(1.4, cy + 0.7, 7.6 + 0.8 * seg(t, L.P('s7', 3, 0), T)), W3(0.15, cy, RZ), 52); life(L, t);
    return (L) => {
      pop(L, 'SNAP!', 820, 560, ts, t, '#ffd23f', 90, 0.7);
      L.stamp('JUST STOPS', 540, 360, '#5fe08a', seg(t, L.P('s7', 2, 0.3), L.P('s7', 2, 0.6)) * (1 - seg(t, L.P('s7', 3, 0.3), L.P('s7', 3, 0.45))), 76);
      L.logoSlam(L.P('s7', 3, 0.5), t, 330, 560, 440);
    };
  },
  s8(L, t, T) {   // pull out of the shaft to the dusk tower: guess how many ropes; comment a number; NEXT chimneys
    mode(L, 'dusk'); const y = 25 * FH - 0.8 * t; carAt(y); ropes(y, 6, -1, { glow: 0.6 }); jaws(0); her(t, { expr: 'happy', look: [0.1, 0.2] }); beads(-y, -y); govern(t * 3, 0, 0);
    const u = seg(t, 0, T), e = ease(u);
    cam(L, W3(lerp(2.5, 60, e), lerp(y + 4, 95, e), lerp(9, 300, e)), W3(0, lerp(y + 4.5, 80, e), lerp(RZ, -2, e)), 50); life(L, t);
    return (L) => {
      L.text('HOW MANY ROPES?', 540, 330, 86, '#ffd23f', seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))));
      L.text('?', 540, 640, 260 * (1 + 0.04 * Math.sin(t * 6)), '#ffffff', seg(t, 0.3, 0.6) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))));
      L.stamp('COMMENT A NUMBER', 540, 1180, '#ffd23f', seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))), 66);
      const a = seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.4)); L.tag('NEXT', 540, 300, 48, '#10161e', a, '#ffd23f');
      L.text('Why do tall chimneys', 540, 400, 72, '#ffffff', a); L.text('wear SPIRALS?', 540, 490, 80, '#ff8a3d', a);
    };
  },
};

// ---------- 1854 helpers ----------
function springBow(b) {   // b = 1: bowed up by the rope (ends drawn in); b = 0: flat (ends out in the teeth)
  K.bow = b; const Ls = 2.84, rise = 0.55 * b, half = Ls / 2 - (8 / 3) * rise * rise / Ls / 2 * 2, y0 = 2.45, n = K.spring.length;
  const pt = (s) => { const x = lerp(-half, half, s); return v3(x, y0 + rise * (1 - (x / half) ** 2), 0); };
  K.spring.forEach((m, i) => { const a = pt(i / n), c = pt((i + 1) / n); const d = c.clone().sub(a); m.position.copy(a).add(c).multiplyScalar(0.5); m.scale.x = d.length() * 1.02; m.rotation.set(0, 0, Math.atan2(d.y, d.x)); });
  K.pawls.forEach((p, i) => { const sd = i === 0 ? 1 : -1; p.position.set(sd * (half + 0.06), y0, 0); p.rotation.set(0, 0, -sd * Math.PI / 2); });
}
function hallRope(t, pc, py) {   // rope from the pulley (12.6) down to the spring's centre; after the cut the lower piece falls slack onto the deck
  const top = H3(0, 12.45, 0), sc = H3(0, py + 2.45 + 0.55 * K.bow, 0), cut = H3(0, 11.0, 0);
  if (t < pc) { setRod(K.oRope[0], sc, top); K.oRope[1].visible = false; return; }
  const u = clamp((t - pc) / 0.5); setRod(K.oRope[1], cut.clone().add(v3(0, 0.3, 0)), top);
  const end = H3(0.4 * u, lerp(10.9, py + 2.6, u * u), 0.5 * u); setRod(K.oRope[0], sc, end);
}
