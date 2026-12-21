// ep10 low-poly: Why is concrete full of steel? — FIRST NORM EPISODE (owner direction 2026-12-21: someone gets affected, from frame 0).
// Hook: Norm, mug in hand, steps onto a plain concrete footbridge over a stream; it cracks from underneath and snaps into the water at ~0.9 s;
// he hops back onto the bank (startled, splashed, never hurt). Then: squeeze vs pull lab test (~10x weaker in tension) -> x-ray: a bent slab is
// squeezed on top, stretched underneath, the crack starts at the bottom -> steel bars at the bottom, same thermal growth -> 1867 garden (Monier's
// iron-mesh planters) -> the Pantheon (no steel, a dome is squeezed almost everywhere) -> callback: Norm crosses the reinforced bridge, it holds.
// New sets (unlike ep07-ep09: tunnel/lab, rainy motorway, winter pylons): a spring-morning stream with a cottage, ducks and birds; a materials
// lab; a sepia 1860s garden; a sunny Roman piazza with a cutaway dome. Kits: deformable slab + bars, snap halves, Drops (splash/chips), lathe tubs.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields, Clouds, Gulls } from '/engine/lowpoly/world.js';
import { Norm } from '/engine/lowpoly/norm.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.3,
  extra: { h: 1.3, s1: 0.2, s2: 0.6, s3: 0.3, s5: 0.4, s6: 0.6, s7: 1.0 },
  music: { mood: 'wonder' },
  hot: ['steel?', 'steel', 'none', 'squeeze', 'squeezed', 'pull', 'pulled', 'ten', 'weaker', 'bends', 'top', 'bottom', 'stretched', 'stretch', 'crack',
        'underneath', 'once', 'hide', 'heat', 'same', 'locked', 'gardener', '1867', 'monier', 'iron', 'mesh', 'breaking', 'pantheon', 'no', '1,900',
        'dome', 'alone', 'holds', 'reason', 'concrete', 'brick', 'wood', 'one', 'word', 'stones'],
  sfx: (L) => [
    ['h', 0.25, 'creak', 0.45], ['h', 0.62, 'creak', 0.55], ['h', 0.88, 'crack', 0.9], ['h', 1.2, 'splash', 0.8], ['h', 1.25, 'thud', 0.35],
    ['s1', 0.0, 'splash', 0.15], ['s1', L.P('s1', 1, 0.2), 'clank', 0.35], ['s1', L.P('s1', 1, 0.5), 'creak', 0.3], ['s1', L.P('s1', 2, 0), 'clank', 0.3], ['s1', L.P('s1', 2, 0.9), 'crack', 0.8],
    ['s2', L.P('s2', 0, 0.3), 'creak', 0.35], ['s2', L.P('s2', 3, 0), 'creak', 0.5], ['s2', L.P('s2', 5, 0.25), 'crack', 0.85], ['s2', L.P('s2', 5, 0.25) + 0.35, 'splash', 0.7],
    ['s3', 0.1, 'clank', 0.3], ['s3', 0.5, 'clank', 0.25], ['s3', L.P('s3', 0, 0.6), 'rumble', 0.25], ['s3', L.P('s3', 3, 0), 'whoosh', 0.3],
    ['s4', 0.0, 'wind', 0.2], ['s4', L.P('s4', 4, 0.3), 'crack', 0.6], ['s4', L.P('s4', 4, 0.45), 'thud', 0.35],
    ['s5', 0.0, 'wind', 0.25], ['s5', L.P('s5', 3, 0), 'whoosh', 0.3],
    ['s6', L.P('s6', 2, 0.1), 'thud', 0.3], ['s6', L.P('s6', 2, 0.5), 'thud', 0.25],
    ['s7', 0.0, 'wind', 0.15],
  ],
};
export const SRC = [
  ['s1', 1, 'SOURCES: American Concrete Institute · Practical Engineering'],
  ['s2', 1, 'SOURCES: Designing Buildings Wiki · Practical Engineering'],
  ['s3', 0, 'SOURCES: Designing Buildings Wiki · Wikipedia'],
  ['s3', 4, 'SOURCES: Wikipedia · US FHWA'],
  ['s4', 2, 'SOURCES: Wikipedia · EBSCO'],
  ['s5', 1, 'SOURCES: Wikipedia · IET · Mental Floss'],
  ['s5', 3, 'SOURCES: Wikipedia · Monolithic Dome Institute'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0.03, ...o });
function rngf(seed) { let s = seed % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(top, hor) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.7, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// ---------- stream set geometry ----------
const BANK = 0.9, EDGE = 2.1, WATER = 0.58, SL = 4.6, ST = 0.2, SW = 1.1;   // bank top, bank edge |z|, water level, slab length/thick/width
const SLAB_Y = BANK;            // slab bottom
function bankGeo(len) {
  const s = new THREE.Shape(); s.moveTo(EDGE - 0.55, -0.2); s.lineTo(EDGE - 0.1, BANK * 0.7); s.lineTo(EDGE, BANK); s.lineTo(26, BANK); s.lineTo(38, -0.05); s.lineTo(EDGE - 0.55, -0.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, steps: Math.round(len / 6) }); g.rotateY(-Math.PI / 2); g.translate(len / 2, 0, 0); return g;
}
// deformable box/cylinder along z: bend b (m) at midspan between the supports (|z| < EDGE), plus an optional split mask
function deformable(mesh) { mesh.userData.base = mesh.geometry.attributes.position.array.slice(); return mesh; }
function bendTo(mesh, b) {
  const p = mesh.geometry.attributes.position.array, base = mesh.userData.base; const zo = mesh.position.z;
  for (let i = 0; i < p.length; i += 3) { const z = base[i + 2] + zo; const f = Math.max(0, 1 - (z / EDGE) ** 2); p[i] = base[i]; p[i + 1] = base[i + 1] - b * f; p[i + 2] = base[i + 2]; }
  mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.computeVertexNormals();
}

// world-space droplets / chips with gravity (splash, concrete chips, soil)
class Drops {
  constructor(parent, n, geo, material) { this.im = new THREE.InstancedMesh(geo, material, n); this.im.frustumCulled = false; this.im.castShadow = true; parent.add(this.im); this.n = n; this.b = []; }
  reset() { this.b = []; }
  burst(p, t0, n = 40, spd = 3, size = 1, up = 1, floor = 0, spread = 1) { this.b.push({ p: p.clone(), t0, n, spd, size, up, floor, spread }); }
  update(t) {
    const o = new THREE.Object3D(); let k = 0;
    for (const B of this.b) {
      const u = t - B.t0; if (u < 0) continue;
      for (let i = 0; i < B.n && k < this.n; i++) {
        const life = 0.6 + 0.7 * hash(i, 3 + B.t0); if (u > life) continue;
        const th = hash(i, 1 + B.t0) * Math.PI * 2, sp = B.spd * (0.3 + hash(i, 4)) * B.spread, vy = B.spd * B.up * (0.6 + 0.8 * hash(i, 2));
        const y = B.p.y + vy * u - 4.9 * u * u; if (y < B.floor) continue;
        o.position.set(B.p.x + Math.cos(th) * sp * u, y, B.p.z + Math.sin(th) * sp * u); o.rotation.set(u * 7 * hash(i, 6), u * 5, 0);
        o.scale.setScalar(B.size * (0.5 + hash(i, 5)) * (1 - 0.6 * u / life)); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix);
      }
    }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
  }
}

function tree(parent, x, z, s, y = 0, col = 0x4f8a3a) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  add(g, new THREE.CylinderGeometry(0.18, 0.28, 2.4, 6), mat(0x6a4a32), 0, 1.2, 0);
  const cm = mat(col); add(g, new THREE.IcosahedronGeometry(1.5, 1), cm, 0, 3.2, 0); add(g, new THREE.IcosahedronGeometry(1.1, 1), cm, 0.8, 2.7, 0.3); add(g, new THREE.IcosahedronGeometry(1.0, 1), cm, -0.7, 2.8, -0.2);
  return g;
}
function cottage(parent, x, y, z, yaw) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; parent.add(g);
  add(g, new THREE.BoxGeometry(7, 3.6, 5), mat(0xf1ece0), 0, 1.8, 0);
  const roof = new THREE.Shape(); roof.moveTo(-3.9, 0); roof.lineTo(0, 2.6); roof.lineTo(3.9, 0); roof.lineTo(-3.9, 0);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 5.8, bevelEnabled: false }); rg.translate(0, 3.6, -2.9); add(g, rg, mat(0x8e3b2a));
  add(g, new THREE.BoxGeometry(0.7, 1.8, 0.6), mat(0x9a8e80), 2, 6.0, 0);
  const win = mat(0xffd98c, { emissive: 0xffc060, emissiveIntensity: 0.35 });
  for (const wx of [-2.2, 2.2]) add(g, new THREE.BoxGeometry(1.1, 1, 0.1), win, wx, 2.0, 2.52);
  add(g, new THREE.BoxGeometry(1, 2, 0.1), mat(0x2f5a7a), 0, 1, 2.52);
  return g;
}
function duck(parent) {
  const g = new THREE.Group(); parent.add(g);
  add(g, new THREE.IcosahedronGeometry(0.16, 1), mat(0x6b5a44), 0, 0, 0).scale.set(1.5, 0.8, 1);
  add(g, new THREE.IcosahedronGeometry(0.08, 1), mat(0x2f6b3a), 0.2, 0.13, 0);
  add(g, new THREE.ConeGeometry(0.03, 0.08, 4), mat(0xe8a33a), 0.3, 0.12, 0).rotation.z = -Math.PI / 2;
  return g;
}
// a lathe tub (planter) — whole, or one of n broken pieces
function tubGeo(phiStart = 0, phiLen = Math.PI * 2, segs = 18) {
  const pts = [[0, 0], [0.5, 0], [0.56, 0.06], [0.64, 0.72], [0.7, 0.74], [0.7, 0.8], [0.57, 0.8], [0.5, 0.12], [0.001, 0.12]].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, segs, phiStart, phiLen);
}

export function setup(L) {
  L.lights(v3(-0.5, 0.8, 0.6), 22); K = {};
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { st: skyTex('#4f8fd0', '#f4e6c8'), lab: skyTex('#d8dde2', '#eef1f3'), gd: skyTex('#c8ab78', '#f3e3c0'), pn: skyTex('#3f86d6', '#f1dcb8') };
  L.scene.fog = new THREE.Fog(0xf4e6c8, 60, 520);
  K.drops = new Drops(L.scene, 220, new THREE.IcosahedronGeometry(0.035, 0), mat(0xdff2f6, { roughness: 0.3, transparent: true, opacity: 0.8 }));
  K.chips = new Drops(L.scene, 120, new THREE.BoxGeometry(0.07, 0.05, 0.06), mat(0xa8a499));

  // ===== STREAM (spring morning) =====
  const S = new THREE.Group(); L.scene.add(S); K.st = S;
  K.fields = new Fields(S, { size: 1400, segs: 120, cell: 60, flatR: 45, seed: 21, hedgeTrees: 700, verge: null, pal: [0x86b552, 0x93c05c, 0x77a84a, 0xa9c968, 0x6d9c42, 0xd9cf55] });
  const grass = mat(0x7fb04e), earth = mat(0x7a5f45);
  for (const sd of [1, -1]) { const b = add(S, bankGeo(700), [earth, grass]); b.scale.z = sd; b.material = [grass, grass]; b.receiveShadow = true; }
  add(S, new THREE.PlaneGeometry(700, 3.6).rotateX(-Math.PI / 2), mat(0x5a4b3a), 0, 0.02, 0);
  // pebbles on the bed and rocks along the edges
  { const R = rngf(4); const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 0), mat(0x8d8a82), 500); const o = new THREE.Object3D();
    for (let i = 0; i < 500; i++) { const edge = i < 260; const z = edge ? (R() < 0.5 ? -1 : 1) * (EDGE - 0.35 + R() * 0.3) : (R() - 0.5) * 3.2; o.position.set((R() - 0.5) * 120, edge ? 0.35 + R() * 0.45 : 0.05, z); o.scale.setScalar(edge ? 1 + R() * 1.6 : 0.5 + R()); o.rotation.set(R() * 3, R() * 3, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.castShadow = im.receiveShadow = true; S.add(im); }
  // water
  { const g = new THREE.PlaneGeometry(700, 3.9, 280, 6); g.rotateX(-Math.PI / 2); K.water = add(S, g, mat(0x3f93ad, { transparent: true, opacity: 0.88, roughness: 0.55, metalness: 0.0 }), 0, WATER, 0); K.water.castShadow = false; K.waterBase = g.attributes.position.array.slice(); }
  // grass tufts + flowers on the banks
  { const R = rngf(9); const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.28, 3), mat(0x5f9a3a), 1400), fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), mat(0xffffff), 500), fy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), mat(0xffd84a), 400); const o = new THREE.Object3D();
    let a = 0, b = 0, c = 0; for (let i = 0; i < 2300; i++) { const z = (R() < 0.5 ? -1 : 1) * (EDGE + 0.15 + Math.pow(R(), 1.6) * 14), x = (R() - 0.5) * 70; o.position.set(x, BANK + 0.1, z); o.rotation.set((R() - 0.5) * 0.5, R() * 3, (R() - 0.5) * 0.5); o.scale.setScalar(0.7 + R() * 0.8); o.updateMatrix();
      if (i < 1400) tuft.setMatrixAt(a++, o.matrix); else if (i < 1900) { o.position.y = BANK + 0.08; o.updateMatrix(); fl.setMatrixAt(b++, o.matrix); } else { o.position.y = BANK + 0.08; o.updateMatrix(); fy.setMatrixAt(c++, o.matrix); } }
    [tuft, fl, fy].forEach((m) => S.add(m)); }
  for (const [x, z, s] of [[-7, -6, 1.2], [9, -9, 1.4], [-14, 7, 1.3], [6, 11, 1.1], [16, 5, 1.5], [-22, -12, 1.6], [24, -16, 1.3], [-4, 16, 1.4]]) tree(S, x, z, s, BANK, z > 0 ? 0x4f8a3a : 0x5a9440);
  cottage(S, -12, BANK, -20, 0.35);
  K.clouds = new Clouds(S, { n: 12, y: 160, radius: 700, seed: 3 });
  K.birds = new Gulls(S, { n: 6, centre: v3(0, 22, -40), radius: 40, seed: 8 }); K.birds.list.forEach((g) => g.scale.setScalar(0.35));
  K.ducks = [duck(S), duck(S)];
  // the bridge: whole deformable slab + hidden steel bars (x-ray), and two halves for the snap (pivots on the bank edges)
  K.slabM = mat(0xb1ada2, { transparent: true, opacity: 1 });
  K.slab = deformable(add(S, new THREE.BoxGeometry(SW, ST, SL, 2, 2, 46), K.slabM, 0, SLAB_Y + ST / 2, 0));
  K.bars = []; const barM = mat(0xc4622d, { emissive: 0x7a2a08, emissiveIntensity: 0.5, roughness: 0.5, metalness: 0.4 });
  for (const bx of [-0.4, -0.13, 0.13, 0.4]) { const g = new THREE.CylinderGeometry(0.03, 0.03, SL - 0.2, 6, 46); g.rotateX(Math.PI / 2); const b = deformable(add(S, g, barM, bx, SLAB_Y + 0.045, 0)); b.visible = false; K.bars.push(b); }
  K.topCrack = add(S, new THREE.BoxGeometry(SW + 0.01, 0.012, 0.04), mat(0x2a2622), 0, SLAB_Y + ST + 0.002, 0.15); K.topCrack.visible = false;
  K.halves = [-1, 1].map((sd) => { const p = new THREE.Group(); p.position.set(0, SLAB_Y, sd * EDGE); S.add(p); const len = SL / 2;
    const m = add(p, new THREE.BoxGeometry(SW, ST, len, 1, 1, 4), K.slabM, 0, ST / 2, -sd * (len / 2 - (SL / 2 - EDGE))); p.visible = false; return { p, m, sd }; });
  // crack (dark sliver on the near (+x) face), grows from the bottom
  K.crack = add(S, new THREE.BoxGeometry(0.02, 1, 0.055), mat(0x2a2622), SW / 2 + 0.006, SLAB_Y, 0.15); K.crack.visible = false;
  K.crack2 = add(S, new THREE.BoxGeometry(0.02, 1, 0.03), mat(0x2a2622), SW / 2 + 0.006, SLAB_Y, 0.05); K.crack2.visible = false;
  // formwork (s3): two timber side boards
  K.form = new THREE.Group(); S.add(K.form); K.form.visible = false;
  for (const sd of [1, -1]) add(K.form, new THREE.BoxGeometry(0.05, 0.3, SL), mat(0xc9a46a), sd * (SW / 2 + 0.03), SLAB_Y + 0.12, 0);
  K.norm = new Norm(S, { mug: true });
  K.norm2 = null;

  // ===== LAB =====
  const LB = new THREE.Group(); LB.position.x = 600; L.scene.add(LB); K.lab = LB;
  const grid = canvasTex(256, 256, (g) => { g.fillStyle = '#dfe3e6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c3c9ce'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
  grid.wrapS = grid.wrapT = THREE.RepeatWrapping; grid.repeat.set(30, 30);
  add(LB, new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.9 }), 0, 0, 0);
  add(LB, new THREE.BoxGeometry(40, 8, 0.3), mat(0xe9edf0), 0, 4, -4.5); add(LB, new THREE.BoxGeometry(40, 0.5, 0.32), mat(0xff8a3d), 0, 1.6, -4.45);
  for (let i = -3; i <= 3; i++) add(LB, new THREE.BoxGeometry(1.6, 0.15, 0.5), mat(0xfafafa, { emissive: 0xffffff, emissiveIntensity: 0.6 }), i * 3, 6.5, -4.2);
  const steelM = mat(0x5b6f84, { metalness: 0.35, roughness: 0.5 }), darkM = mat(0x2f3a46, { metalness: 0.3 }), concM = mat(0xb5b1a6);
  // press (left)
  K.press = new THREE.Group(); K.press.position.set(-1.05, 0, 0); LB.add(K.press);
  add(K.press, new THREE.BoxGeometry(1.2, 0.9, 0.9), steelM, 0, 0.45, 0);
  for (const sx of [-0.45, 0.45]) add(K.press, new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), darkM, sx, 2.0, 0);
  add(K.press, new THREE.BoxGeometry(1.2, 0.28, 0.5), steelM, 0, 3.1, 0); add(K.press, new THREE.BoxGeometry(0.6, 0.05, 0.6), darkM, 0, 0.925, 0);
  K.ram = new THREE.Group(); K.press.add(K.ram); add(K.ram, new THREE.CylinderGeometry(0.16, 0.16, 1.2, 10), darkM, 0, 0.6, 0); add(K.ram, new THREE.BoxGeometry(0.6, 0.05, 0.6), darkM, 0, 0, 0);
  K.cyl = add(K.press, new THREE.CylinderGeometry(0.22, 0.22, 0.56, 14), concM, 0, 0.95 + 0.28, 0);
  // pull rig (right)
  K.pull = new THREE.Group(); K.pull.position.set(1.05, 0, 0); LB.add(K.pull);
  add(K.pull, new THREE.BoxGeometry(1.6, 0.9, 0.7), steelM, 0, 0.45, 0); add(K.pull, new THREE.BoxGeometry(1.5, 0.08, 0.2), darkM, 0, 0.94, 0);
  K.grips = [-1, 1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.5, 1.12, 0); K.pull.add(g); add(g, new THREE.BoxGeometry(0.26, 0.3, 0.3), darkM); add(g, new THREE.BoxGeometry(0.1, 0.12, 0.34), steelM, sd * 0.1, 0.2, 0);
    const half = add(g, new THREE.BoxGeometry(0.42, 0.12, 0.12), concM, -sd * 0.29, 0, 0); return { g, half, sd }; });
  K.normLab = new Norm(LB, { mug: false });
  K.labChips = new Drops(LB, 60, new THREE.BoxGeometry(0.04, 0.03, 0.04), concM);

  // ===== 1860s GARDEN =====
  const GD = new THREE.Group(); GD.position.x = -600; L.scene.add(GD); K.gd = GD;
  add(GD, new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), mat(0x8faa5c), 0, 0, 0);
  add(GD, new THREE.BoxGeometry(60, 0.02, 2.4), mat(0xd9c9a3), 0, 0.01, 1.2);
  { const R = rngf(12); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.18, 0.2), mat(0xa4573a), 900); const o = new THREE.Object3D(); let k = 0;
    for (let row = 0; row < 8; row++) for (let i = 0; i < 110; i++) { o.position.set(-22 + i * 0.41 + (row % 2) * 0.2, 0.09 + row * 0.19, -3.4); o.scale.set(1, 1, 1 + (R() - 0.5) * 0.05); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
    im.count = k; im.castShadow = im.receiveShadow = true; GD.add(im); }
  for (const x of [-9, -5.5, 5.5, 9]) tree(GD, x, -6.5, 1.3, 0, 0x5d8a3e);
  for (const x of [-12, -3.5, 3.5, 12]) add(GD, new THREE.IcosahedronGeometry(0.9, 1), mat(0x4e7a38), x, 0.7, -2.2).scale.set(1.6, 0.8, 0.9);
  const tubM = mat(0xb9b3a6), soilM = mat(0x4a3526), leafM = mat(0x4f8a3a), flM = mat(0xd84a4a);
  K.tubs = [];
  for (const [x, z, s] of [[2.2, -0.4, 1], [4.2, -0.8, 0.9], [-4.2, -0.6, 0.9], [6.4, -1.2, 0.85]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); GD.add(g); add(g, tubGeo(), tubM); add(g, new THREE.CylinderGeometry(0.6, 0.6, 0.04, 16), soilM, 0, 0.74, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.26; add(g, new THREE.IcosahedronGeometry(0.22, 0), leafM, Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3); add(g, new THREE.IcosahedronGeometry(0.07, 0), flM, Math.cos(a) * 0.3, 1.13, Math.sin(a) * 0.3); }
  }
  // hero tub (x-ray: iron mesh) at the centre
  K.hero = new THREE.Group(); GD.add(K.hero); K.heroM = mat(0xb9b3a6, { transparent: true, opacity: 1 });
  add(K.hero, tubGeo(0, Math.PI * 2, 24), K.heroM); add(K.hero, new THREE.CylinderGeometry(0.6, 0.6, 0.04, 16), soilM, 0, 0.74, 0);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; add(K.hero, new THREE.IcosahedronGeometry(0.24, 0), leafM, Math.cos(a) * 0.32, 0.98, Math.sin(a) * 0.32); add(K.hero, new THREE.IcosahedronGeometry(0.075, 0), mat(0xffc93a), Math.cos(a) * 0.32, 1.17, Math.sin(a) * 0.32); }
  K.mesh = new THREE.Group(); K.hero.add(K.mesh); K.mesh.visible = false;
  { const iron = mat(0x3a2a22, { metalness: 0.4, roughness: 0.6 }); const ring = (y, r) => { const m = add(K.mesh, new THREE.TorusGeometry(r, 0.012, 4, 28), iron, 0, y, 0); m.rotation.x = Math.PI / 2; };
    for (let i = 0; i < 6; i++) { const y = 0.1 + i * 0.12; ring(y, lerp(0.53, 0.63, y / 0.75)); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const A = v3(Math.sin(a) * 0.535, 0.1, Math.cos(a) * 0.535), B = v3(Math.sin(a) * 0.6, 0.76, Math.cos(a) * 0.6); const d = B.clone().sub(A); const b = add(K.mesh, new THREE.CylinderGeometry(0.011, 0.011, d.length(), 4), iron); b.position.copy(A).add(B).multiplyScalar(0.5); b.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
  }
  // the plain pot that breaks: 3 lathe pieces
  K.plain = new THREE.Group(); K.plain.position.set(-1.7, 0, 0.5); GD.add(K.plain);
  K.pieces = [0, 1, 2].map((i) => { const ps = i * (Math.PI * 2 / 3) + 0.3, pl = Math.PI * 2 / 3 - 0.02; const g = new THREE.Group(); K.plain.add(g); add(g, tubGeo(ps, pl, 8), tubM).material = mat(0xb4ad9f, { side: THREE.DoubleSide }); const mid = ps + pl / 2; return { g, mid }; });
  K.plainSoil = add(K.plain, new THREE.CylinderGeometry(0.52, 0.5, 0.62, 12), mat(0x6e4c33), 0, 0.43, 0);
  K.gdChips = new Drops(GD, 60, new THREE.IcosahedronGeometry(0.05, 0), soilM);

  // ===== PANTHEON (Rome) =====
  const PN = new THREE.Group(); PN.position.x = 3000; L.scene.add(PN); K.pn = PN;
  const trav = mat(0xd8cdb8), lead = mat(0x8e959a, { roughness: 0.6, metalness: 0.2 }), cob = mat(0xc4b49a);
  add(PN, new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), cob, 0, 0, 0);
  const DR = 28, DH = 22;   // drum radius / height
  const front = new THREE.Group(), back = new THREE.Group(); PN.add(front, back); K.pnFront = front;
  const brick = mat(0xc9a07a);
  add(back, new THREE.CylinderGeometry(DR, DR, DH, 40, 1, true, Math.PI / 2, Math.PI), brick, 0, DH / 2, 0);
  add(front, new THREE.CylinderGeometry(DR, DR, DH, 40, 1, true, -Math.PI / 2, Math.PI), brick, 0, DH / 2, 0);
  for (const [y, r] of [[DH, DR - 0.5], [DH + 2.2, DR - 2], [DH + 4.4, DR - 3.6]]) { add(back, new THREE.CylinderGeometry(r, r + 0.4, 2.2, 40, 1, true, Math.PI / 2, Math.PI), trav, 0, y + 1.1, 0); add(front, new THREE.CylinderGeometry(r, r + 0.4, 2.2, 40, 1, true, -Math.PI / 2, Math.PI), trav, 0, y + 1.1, 0); }
  const domeY = DH + 4.4, oc = 0.16;
  const domeG = (ph0) => { const g = new THREE.SphereGeometry(DR - 4, 40, 14, ph0, Math.PI, oc, Math.PI / 2 - oc); g.scale(1, 0.62, 1); return g; };
  add(back, domeG(Math.PI), lead, 0, domeY, 0);
  add(front, domeG(0), lead, 0, domeY, 0);
  // interior (back half only, seen in the cutaway): coffered inner dome + floor
  const coff = canvasTex(256, 256, (g) => { g.fillStyle = '#cbbfa8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#a99a80'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) g.fillRect(i * 32 + 6, j * 32 + 6, 20, 20); });
  coff.wrapS = coff.wrapT = THREE.RepeatWrapping; coff.repeat.set(14, 5);
  K.inner = add(back, new THREE.SphereGeometry(DR - 6.2, 40, 14, Math.PI, Math.PI, oc * 1.6, Math.PI / 2 - oc * 1.6), new THREE.MeshStandardMaterial({ map: coff, side: THREE.BackSide, roughness: 0.9, flatShading: true }), 0, DH + 0.5, 0);
  K.inner.scale.y = 0.95;
  add(back, new THREE.CylinderGeometry(DR - 6.2, DR - 6.2, DH, 40, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0xd6cbb4, side: THREE.BackSide, flatShading: true }), 0, DH / 2 + 0.5, 0);
  add(PN, new THREE.CylinderGeometry(DR - 6.2, DR - 6.2, 0.4, 40), mat(0xb9a98e), 0, 0.2, 0);
  // the cut faces (thick wall + dome section) as a flat ring in the z = 0 plane
  { const s = new THREE.Shape(); const ro = (a) => [Math.sin(a) * (DR - 4), domeY + Math.cos(a) * (DR - 4) * 0.62], ri = (a) => [Math.sin(a) * (DR - 6.2), DH + 0.5 + Math.cos(a) * (DR - 6.2) * 0.95];
    s.moveTo(-DR, 0); s.lineTo(-DR, domeY); for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (Math.PI / 2 - oc) * (i / 24); const [x, y] = ro(a); s.lineTo(x, y); }
    for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + (Math.PI / 2 - oc * 1.6) * (i / 24); const [x, y] = ri(a); s.lineTo(x, y); } s.lineTo(-(DR - 6.2), 0); s.lineTo(-DR, 0);
    const g = new THREE.ShapeGeometry(s); const cut = mat(0xfff1d6, { side: THREE.DoubleSide, emissive: 0xffe2b0, emissiveIntensity: 0.35 });
    K.cutL = add(PN, g, cut, 0, 0, 0.05); K.cutR = add(PN, g.clone().scale(-1, 1, 1), cut, 0, 0, 0.05); K.cutL.visible = K.cutR.visible = false; }
  // portico
  { const P = new THREE.Group(); P.position.z = DR + 2; front.add(P);
    add(P, new THREE.BoxGeometry(34, DH - 2, 8), trav, 0, (DH - 2) / 2, 2);
    for (let i = 0; i < 8; i++) for (const zz of [14, 9.5]) add(P, new THREE.CylinderGeometry(0.75, 0.85, 12.5, 12), trav, -13.1 + i * 3.75, 6.25 + 0.6, zz);
    add(P, new THREE.BoxGeometry(32, 0.6, 12), trav, 0, 0.3, 11.5);
    add(P, new THREE.BoxGeometry(32, 2.4, 12), trav, 0, 13.9, 11.5);
    const tri = new THREE.Shape(); tri.moveTo(-16.3, 0); tri.lineTo(0, 6); tri.lineTo(16.3, 0); tri.lineTo(-16.3, 0);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 12.4, bevelEnabled: false }); tg.translate(0, 15.1, 5.3); add(P, tg, trav);
    const rf = new THREE.Shape(); rf.moveTo(-16.6, 0); rf.lineTo(0, 6.3); rf.lineTo(16.6, 0); rf.lineTo(-16.6, 0);
    const rg = new THREE.ExtrudeGeometry(rf, { depth: 12.6, bevelEnabled: false }); rg.translate(0, 15.3, 5.2); add(P, rg, lead).scale.set(1, 1, 1); }
  // piazza: buildings round the square + fountain with obelisk
  { const R = rngf(31); const cols = [0xe0b46a, 0xd38b5a, 0xead6a8, 0xc9765a, 0xe6c38a];
    const win = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4636'; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) g.fillRect(c * 10 + 3, r * 10 + 3, 5, 6); });
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; if (Math.abs(Math.sin(a)) > 0.55 && Math.cos(a) > 0) continue; const rr = 120 + R() * 40; const w = 16 + R() * 14, h = 14 + R() * 12;
      const m = new THREE.MeshStandardMaterial({ color: cols[i % cols.length], map: win, flatShading: true, roughness: 0.9 }); const b = add(PN, new THREE.BoxGeometry(w, h, 14), m, Math.sin(a) * rr, h / 2, Math.cos(a) * rr * 0.8 + 40); b.lookAt(0, h / 2, 40); }
    add(PN, new THREE.CylinderGeometry(6, 6.5, 1.2, 16), trav, 0, 0.6, 92); add(PN, new THREE.CylinderGeometry(5.2, 5.2, 0.3, 16), mat(0x4fa7c4, { roughness: 0.2 }), 0, 1.15, 92);
    add(PN, new THREE.BoxGeometry(1.4, 2.5, 1.4), trav, 0, 2.4, 92); add(PN, new THREE.CylinderGeometry(0.25, 0.75, 9, 4), mat(0xd9b9a0), 0, 8, 92).rotation.y = Math.PI / 4; }
  K.pnClouds = new Clouds(PN, { n: 10, y: 180, radius: 600, seed: 9 });
}

function mode(L, m) {   // 'st' | 'lab' | 'gd' | 'pn'
  K.st.visible = m === 'st'; K.lab.visible = m === 'lab'; K.gd.visible = m === 'gd'; K.pn.visible = m === 'pn'; K.mode = m;
  L.scene.background = K.bg[m];
  const F = { st: [0xf4e6c8, 60, 520], lab: [0xeef1f3, 30, 120], gd: [0xf3e3c0, 30, 200], pn: [0xf1dcb8, 200, 1300] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { st: [0xe9f2ff, 0x5a6a3a, 1.25, 0xfff0d8, 2.4], lab: [0xffffff, 0x8a9098, 1.6, 0xffffff, 1.3], gd: [0xffe9c4, 0x6a5a3a, 1.3, 0xffd8a0, 2.2], pn: [0xeaf2ff, 0x8a7a5a, 1.2, 0xfff0d6, 2.6] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.drops.reset(); K.chips.reset(); K.labChips.reset(); K.gdChips.reset();
  if (m === 'pn') { L.sun.shadow.camera.left = L.sun.shadow.camera.bottom = -120; L.sun.shadow.camera.right = L.sun.shadow.camera.top = 120; }
  else { L.sun.shadow.camera.left = L.sun.shadow.camera.bottom = -22; L.sun.shadow.camera.right = L.sun.shadow.camera.top = 22; }
  L.sun.shadow.camera.updateProjectionMatrix();
}
function cam(L, E, T, fov = 50) {
  L.camera.up.set(0, 1, 0); L.look(E, T, fov);
  const g = T.clone(); const off = { st: 0, lab: 600, gd: -600, pn: 3000 }[K.mode]; g.y = 0;
  K.sun.target.position.copy(g); const dir = K.mode === 'pn' ? v3(-0.45, 0.8, 0.55) : K.mode === 'lab' ? v3(0.3, 1, 0.6) : v3(-0.55, 0.75, 0.6);
  K.sun.position.copy(g).add(dir.multiplyScalar(K.mode === 'pn' ? 300 : 60));
}
function streamLife(L, t) {
  const p = K.water.geometry.attributes.position.array, b = K.waterBase;
  for (let i = 0; i < p.length; i += 3) p[i + 1] = 0.025 * Math.sin(b[i] * 1.6 - t * 3.2 + b[i + 2] * 2.1) + 0.015 * Math.sin(b[i] * 0.7 + t * 1.9);
  K.water.geometry.attributes.position.needsUpdate = true;
  K.ducks.forEach((d, i) => { const x = (i ? -9 : -15) + t * 0.35 + i * 2; d.position.set(x, WATER + 0.06 + 0.015 * Math.sin(t * 2 + i), i ? -0.9 : 0.8); d.rotation.y = 0.1 * Math.sin(t * 0.7 + i); });
  K.fields.update(t, 0.25); K.clouds.update(t); K.birds.update(t, L.camera);
  K.drops.update(t); K.chips.update(t);
}
// bridge state: 'whole' (bend, crack 0..1), 'broken' (fall u 0..1), x-ray (bars on, slab ghost)
function bridge({ bend = 0, crack = 0, broken = -1, xray = 0, bars = false, form = false, fill = 1 }) {
  const whole = broken < 0; K.slab.visible = whole; K.halves.forEach((h) => (h.p.visible = !whole));
  bendTo(K.slab, bend); K.bars.forEach((b) => { b.visible = bars; bendTo(b, bend); });
  K.slabM.opacity = 1 - 0.7 * xray; K.slabM.depthWrite = xray < 0.05;
  K.slab.scale.y = fill; K.slab.position.y = SLAB_Y + ST / 2 * fill;
  K.form.visible = form;
  K.crack.visible = whole && crack > 0; K.crack2.visible = whole && crack > 0.45; K.topCrack.visible = whole && crack > 0.3; K.topCrack.scale.x = clamp((crack - 0.3) / 0.6); K.topCrack.position.y = SLAB_Y + ST + 0.002 - bend * 0.98;
  if (crack > 0) { const h = ST * clamp(crack); K.crack.scale.y = h; K.crack.position.y = SLAB_Y + h / 2 - bend; const h2 = ST * clamp((crack - 0.45) / 0.55) * 0.7; K.crack2.scale.y = Math.max(0.001, h2); K.crack2.position.y = SLAB_Y + h2 / 2 - bend; }
  if (!whole) { const u = clamp(broken), a = 0.45 * (u < 0.7 ? (u / 0.7) ** 2 : 1 - 0.06 * Math.sin((u - 0.7) / 0.3 * Math.PI)); K.halves.forEach((h) => { h.p.rotation.x = h.sd < 0 ? a : -a; }); }
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why is concrete', 540, 250, 84, '#ffffff', a); L.text('FULL OF STEEL?', 540, 390, 118, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function meter(L, x, y, w, v, a, label, col) {
  if (a <= 0) return; panel(L, x - 20, y - 62, w + 40, 126, a); const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = '#2a3440'; c.beginPath(); c.roundRect(x, y, w, 36, 10); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(12, w * clamp(v)), 36, 10); c.fill(); c.restore();
  L.text(label, x, y - 18, 30, '#d6e4f0', a, 'left', 'JetBrains Mono', 6);
}
function thermo(L, x, y, h, v, a, lab = null) {
  if (a <= 0) return; panel(L, x - 50, y - 40, 100, h + 130, a); const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = '#e8eef2'; c.beginPath(); c.roundRect(x - 14, y, 28, h, 14); c.fill(); c.beginPath(); c.arc(x, y + h + 22, 30, 0, 7); c.fill();
  const col = v < 0.5 ? '#3aa6ff' : '#ff5a3a'; c.fillStyle = col; const fh = h * clamp(v * 0.9 + 0.05);
  c.beginPath(); c.roundRect(x - 8, y + h - fh, 16, fh + 10, 8); c.fill(); c.beginPath(); c.arc(x, y + h + 22, 22, 0, 7); c.fill(); c.restore();
  if (lab) L.text(lab, x, y - 54, 30, col, a, 'center', 'JetBrains Mono', 6);
}
// squeeze / stretch arrows along the slab: top pair pointing in (green), bottom pair pointing out (red); projected from 3D
function forceArrows(L, aTop, aBot, bend, t, botCol = '#ff4b3a', botLab = 'STRETCHED', topLab = 'SQUEEZED') {
  const yT = SLAB_Y + ST + 0.12, yB = SLAB_Y - 0.12, k = 0.5 + 0.5 * Math.sin(t * 7);
  const P = (z, y) => L.project(v3(SW / 2, y - bend * Math.max(0, 1 - (z / EDGE) ** 2), z));
  if (aTop > 0) for (const sd of [-1, 1]) { const A = P(sd * (1.9 + 0.1 * k), yT), B = P(sd * 0.35, yT); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#5fe08a', aTop, 11); }
  if (aBot > 0) for (const sd of [-1, 1]) { const A = P(sd * 0.3, yB), B = P(sd * (1.75 + 0.12 * k), yB); if (A && B) L.arrow(A[0], A[1], B[0], B[1], botCol, aBot, 11); }
  const pt = P(0, yT + 0.18), pb = P(0, yB - 0.22);
  if (pt) L.tag(topLab, pt[0], pt[1] - 20, 44, '#5fe08a', aTop);
  if (pb) L.tag(botLab, pb[0], pb[1] + 70, 44, botCol === '#ff4b3a' ? '#ff6a5a' : '#ffb03a', aBot);
}

// ---------- scenes ----------
const MUG_REST = v3(1.0, BANK + 0.065, -2.9);
const SIDE_E = v3(9.6, 1.4, 0), SIDE_T = v3(0, 1.05, 0);   // side-on from downstream: the whole span fits the vertical frame
// hook camera: low 3/4 front of Norm stepping onto the bridge from the -z bank (camera on the +x side, downstream)
const HOOK_E = (t) => v3(1.75 - 0.06 * t, 2.0 + 0.02 * t, 3.7 - 0.12 * t), HOOK_T = v3(0, 1.75, -1.7);   // looking back along the slab at Norm walking towards us
function normWalkIn(t, tStop) {  // Norm walks along +z from the bank onto the slab end; returns state
  const z = Math.min(-3.25 + 1.05 * t, -3.25 + 1.05 * tStop);
  return { pos: v3(0, z > -2.45 ? SLAB_Y + ST : BANK, z), yaw: 0, walk: t * 6.2, walkAmt: t < tStop ? 1 : Math.max(0, 1 - (t - tStop) * 6) };
}
export const SCENES = {
  h(L, t, T) {   // HOOK: Norm steps onto a plain concrete footbridge; crack from underneath at 0.3-0.85 s; snap at 0.88 s; he hops back, mug drops
    mode(L, 'st'); const tS = 0.88;
    const cr = 0.12 + 0.88 * seg(t, 0.15, 0.85);
    bridge({ crack: t < tS ? cr : 0, bend: t < tS ? 0.02 * cr : 0, broken: t >= tS ? (t - tS) / 0.42 : -1 });
    const w = normWalkIn(t, 0.78);
    K.norm.update(t, { ...w, expr: t < 0.55 ? 'calm' : (t < 2.4 ? 'shock' : 'worried'), react: t >= 0.55 ? { kind: t < tS ? 'flinch' : 'jumpBack', u: t < tS ? seg(t, 0.55, tS) * 0.5 : seg(t, tS, tS + 0.75) } : null,
      look: [0, t > 1.5 ? 0.4 * seg(t, 1.5, 2.0) : 0.12], drop: { t0: tS + 0.08, ground: BANK, vel: v3(0.9, 1.2, -0.55) } });
    if (t >= tS) { K.drops.burst(v3(0, WATER, -0.3), tS + 0.3, 80, 2.6, 1, 1.3, WATER - 0.05, 1.1); K.drops.burst(v3(0, WATER, 0.4), tS + 0.33, 60, 2.4, 0.9, 1.2, WATER - 0.05, 1.0); K.chips.burst(v3(SW / 2, SLAB_Y + 0.05, 0.1), tS, 30, 1.6, 1, 0.6, WATER, 1); }
    cam(L, HOOK_E(t), HOOK_T.clone().add(v3(0, -0.12 * seg(t, 1.0, 1.8), 0)), 50);
    streamLife(L, t);
    return (L) => {
      title(L);
      small(L, 'SIMULATION: A SLAB WITH NO STEEL', 540, 1360, seg(t, 0.05, 0.25));
      pop(L, 'CRACK!', 760, 1080, 0.55, t, '#ffd23f', 84, 0.5);
      pop(L, 'SNAP!', 540, 1000, tS, t, '#ff4b3a', 150, 1.6);
      L.tag('NORM', 540, 600, 40, '#ffb36b', seg(t, 0.15, 0.35) * (1 - seg(t, tS - 0.1, tS)));
    };
  },
  s1(L, t, T) {  // "Norm's bridge had none." (looking down at the halves in the stream, x-ray: nothing inside) -> LAB: squeeze holds, pull snaps
    const p1 = L.P('s1', 1, 0), p2 = L.P('s1', 2, 0), tSnap = L.P('s1', 2, 0.9);
    if (t < p1 - 0.05) {
      mode(L, 'st'); bridge({ broken: 1, xray: 0 });
      K.norm.update(t + 3, { pos: v3(0.1, BANK, -2.75), yaw: 0.25, expr: 'worried', look: [0.05, 0.42], react: { kind: 'squint', u: seg(t, 0, 0.5) * 0.7 }, drop: { t0: -5, rest: MUG_REST } });
      const u = seg(t, 0, p1); cam(L, v3(lerp(2.4, 2.1, u), lerp(2.6, 2.5, u), lerp(3.4, 3.0, u)), v3(0.1, lerp(1.2, 1.3, u), -2.0), 50);
      streamLife(L, t + 3);
      return (L) => { L.tag("NORM'S BRIDGE", 540, 1130, 54, '#ffffff', seg(t, 0.05, 0.25)); L.stamp('NO STEEL INSIDE', 540, 1260, '#ff4b3a', seg(t, 0.25, 0.5), 72); };
    }
    mode(L, 'lab');
    const sq = seg(t, L.P('s1', 1, 0.15), L.P('s1', 1, 0.6)), pu = seg(t, p2, tSnap);
    K.ram.position.y = lerp(2.4, 1.51, sq) - (sq >= 1 ? 0.004 * Math.sin(t * 40) : 0) + 0.0;
    K.grips.forEach((g) => { const brk = t >= tSnap; g.g.position.x = g.sd * (0.5 + 0.02 * pu + (brk ? 0.25 * ease(clamp((t - tSnap) / 0.3)) : 0)); g.half.rotation.z = brk ? g.sd * -0.25 * ease(clamp((t - tSnap) / 0.3)) : 0; });
    K.labChips.burst(v3(1.05, 1.13, 0), tSnap, 30, 1.6, 1, 0.8, 0.95, 1); K.labChips.update(t);
    K.normLab.update(t, { pos: v3(0, 0, -2.0), yaw: 0, expr: t < tSnap ? 'squint' : 'shock', look: [t < p2 ? -0.35 : 0.35, 0.18], react: t < tSnap ? { kind: 'squint', u: seg(t, p1, p1 + 0.5) } : { kind: 'flinch', u: seg(t, tSnap, tSnap + 0.3) } });
    if (t < p2) { const u = seg(t, p1, p2); cam(L, v3(600 + lerp(-0.6, -0.45, u), 2.3, lerp(5.0, 4.6, u)), v3(600 - 0.5, 1.4, -0.2), 46); }
    else { const u = seg(t, p2, T); cam(L, v3(600 + lerp(0.55, 0.75, u), 2.2, lerp(4.8, 4.4, u)), v3(600 + lerp(0.6, 0.75, u), 1.3, -0.2), 46); }
    return (L) => {
      meter(L, 110, 200, 380, lerp(0, 1, sq), seg(t, p1, p1 + 0.3), 'SQUEEZE', '#5fe08a');
      meter(L, 590, 200, 380, lerp(0, 0.1, pu), seg(t, p2, p2 + 0.25), 'PULL', '#ff4b3a');
      L.text('HOLDS', 300, 335, 44, '#5fe08a', seg(t, L.P('s1', 1, 0.6), L.P('s1', 1, 0.8)));
      pop(L, 'SNAP!', 760, 900, tSnap, t, '#ff4b3a', 120, 1.2);
      L.stamp('≈10× WEAKER WHEN PULLED', 540, 1270, COL.accent, seg(t, L.P('s1', 3, 0.1), L.P('s1', 3, 0.4)), 54);
      L.tag(t < p2 ? 'SQUEEZE TEST' : 'PULL TEST', 540, 1150, 50, '#ffffff', seg(t, p1, p1 + 0.3) * (1 - seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.1))));
      small(L, 'SCHEMATIC TEST RIGS', 540, 1360, 1);
    };
  },
  s2(L, t, T) {  // side-on x-ray: a load bends the slab; top squeezed (green, in), bottom stretched (red, out); crack from underneath; then it all goes
    mode(L, 'st'); const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p3 = L.P('s2', 3, 0), p4 = L.P('s2', 4, 0), tB = L.P('s2', 5, 0.25);
    const bend = 0.2 * seg(t, 0.2, 1.4);
    bridge({ bend: t < tB ? bend : 0, crack: seg(t, p3, p4 + 0.4), broken: t >= tB ? (t - tB) / 0.45 : -1, xray: 0 });
    K.norm.update(t, { pos: v3(-2.2, BANK, -2.45), yaw: 1.25, expr: t < tB ? 'squint' : 'shock', look: [0.45, 0.1], react: t < tB ? { kind: 'squint', u: seg(t, 0, 0.6) } : { kind: 'flinch', u: seg(t, tB, tB + 0.3) }, drop: { t0: -5, rest: MUG_REST } });
    if (t >= tB) { K.drops.burst(v3(0, WATER, -0.3), tB + 0.32, 80, 2.6, 1.2, 1.3, WATER - 0.05, 1.1); K.drops.burst(v3(0, WATER, 0.4), tB + 0.35, 60, 2.4, 1.1, 1.2, WATER - 0.05, 1.0); }
    // camera: side-on from downstream (whole span in frame); dips close and low to see the crack open underneath (p3-p4); wide for the break
    if (t < p3) { const u = seg(t, 0, p3); cam(L, SIDE_E.clone().add(v3(-0.6 * u, 0, 0)), SIDE_T, 50); }
    else if (t < tB - 0.3) { const u = seg(t, p3, p3 + 1.0); cam(L, SIDE_E.clone().lerp(v3(3.0, 0.78, 0.9), u), SIDE_T.clone().lerp(v3(0, 0.98, 0.1), u), lerp(50, 44, u)); }
    else { const u = seg(t, tB - 0.3, tB + 0.5); cam(L, v3(3.0, 0.78, 0.9).lerp(v3(7.5, 2.6, 1.4), u), v3(0, 0.98, 0.1).lerp(v3(0, 0.7, -0.3), u), lerp(44, 50, u)); }
    streamLife(L, t + 7);
    return (L) => {
      const loadA = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      const pc = L.project(v3(SW / 2, SLAB_Y + ST + 1.3, 0)), pd = L.project(v3(SW / 2, SLAB_Y + ST + 0.08 - bend, 0));
      if (pc && pd && loadA > 0) { L.arrow(pc[0], pc[1], pd[0], pd[1], '#ffffff', loadA, 16); L.tag('WEIGHT', pc[0], pc[1] - 30, 46, '#ffffff', loadA); }
      if (t < p1) L.stamp('BENDS = PULLED', 540, 330, COL.accent, seg(t, 0.15, 0.4), 78);
      forceArrows(L, seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.2, p3)), seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.2, p3)), bend, t);
      L.tag('THE CRACK STARTS UNDERNEATH', 540, 330, 46, '#ffd23f', seg(t, p3, p3 + 0.3) * (1 - seg(t, tB - 0.2, tB)));
      const cp = L.project(v3(SW / 2, SLAB_Y - bend, 0.15)); if (cp && t > p3 && t < tB) { const a = seg(t, p3 + 0.2, p3 + 0.5); const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.arc(cp[0], cp[1] - 10, 95, 0, 7); c.stroke(); c.restore(); }
      pop(L, 'ALL AT ONCE!', 540, 760, tB, t, '#ff4b3a', 110, 1.6);
      small(L, t < tB ? 'SIMULATION · BEND EXAGGERATED' : 'SIMULATION', 540, 1360, 1);
    };
  },
  s3(L, t, T) {  // the fix: steel bars laid at the bottom, concrete poured over; x-ray: concrete takes the squeeze, steel the stretch; heat: same growth
    mode(L, 'st'); const p1 = L.P('s3', 1, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0);
    const pour = seg(t, L.P('s3', 0, 0.35), L.P('s3', 0, 1) + 0.2);
    const bend = 0.08 * seg(t, p1, p1 + 0.8);
    bridge({ bend, xray: t < p1 ? 0 : seg(t, p1, p1 + 0.3), bars: true, form: t < p1, fill: t < L.P('s3', 0, 0.35) ? 0.0001 : Math.max(0.0001, pour) });
    if (t < L.P('s3', 0, 0.35)) K.slab.visible = false;
    K.norm.update(t, { pos: v3(-2.2, BANK, -2.45), yaw: 1.0, expr: t > p3 ? 'happy' : 'calm', look: [-0.25, 0.25], react: t < p1 ? { kind: 'point', u: seg(t, 0.3, 0.8) } : (t > L.P('s3', 5, 0) ? { kind: 'thumbsUp', u: seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)) } : null), drop: { t0: -5, rest: MUG_REST } });
    if (t < p1) { const u = seg(t, 0, p1); cam(L, v3(lerp(4.4, 4.0, u), lerp(3.0, 2.8, u), lerp(2.8, 2.5, u)), v3(-0.7, 1.05, -0.9), 50); }
    else if (t < p3) { const u = seg(t, p1, p3); cam(L, SIDE_E.clone().add(v3(-0.4 * u, 0, 0)), SIDE_T, 50); }
    else { const u = seg(t, p3, T); cam(L, SIDE_E.clone().lerp(v3(7.5, 2.6, 2.4), u), SIDE_T, 50); }
    streamLife(L, t + 15);
    return (L) => {
      if (t < p1) { L.stamp('STEEL GOES WHERE THE PULL IS', 540, 1110, COL.accent, seg(t, 0.1, 0.4), 52);
        const pb = L.project(v3(SW / 2, SLAB_Y + 0.035, 1.2)); if (pb) L.tag('STEEL BARS AT THE BOTTOM', 540, 1240, 42, '#ffb03a', seg(t, 0.4, 0.7)); }
      if (t >= p1 && t < p3) {
        forceArrows(L, seg(t, p1, p1 + 0.3), seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0) + 0.3), bend, t, '#ffb03a', 'STEEL: STRETCH', 'CONCRETE: SQUEEZE');
        mark(L, 540, 560, true, seg(t, L.P('s3', 2, 0.5), L.P('s3', 2, 0.8)), 1.1); L.tag('NO CRACK', 540, 680, 44, '#5fe08a', seg(t, L.P('s3', 2, 0.5), L.P('s3', 2, 0.8)));
        small(L, 'X-RAY VIEW · BEND EXAGGERATED', 540, 1360, 1);
      }
      if (t >= p3) {
        const h = seg(t, p4, L.P('s3', 4, 0.8)), a = seg(t, p3, p3 + 0.3);
        L.stamp('THE CLEVER BIT', 540, 330, '#ffd23f', a * (1 - seg(t, p4 - 0.1, p4 + 0.1)), 70);
        panel(L, 70, 560, 940, 560, seg(t, p4 - 0.2, p4 + 0.1));
        const a2 = seg(t, p4 - 0.2, p4 + 0.1); thermo(L, 170, 650, 300, lerp(0.35, 0.95, h), a2, 'HEAT');
        const c = L.ctx; c.save(); c.globalAlpha = a2; const len = lerp(520, 600, h);
        c.fillStyle = '#b1ada2'; c.fillRect(300, 700, len, 70); c.fillStyle = '#c4622d'; c.fillRect(300, 880, len, 34); c.restore();
        L.text('CONCRETE', 310, 680, 32, '#d6e4f0', a2, 'left', 'JetBrains Mono', 6); L.text('STEEL', 310, 865, 32, '#ffb03a', a2, 'left', 'JetBrains Mono', 6);
        if (h > 0.05) { L.arrow(300 + 520, 980, 300 + len + 4, 980, '#ffd23f', a2 * seg(h, 0.05, 0.3), 7); L.arrow(300 + 520, 800, 300 + len + 4, 800, '#ffd23f', a2 * seg(h, 0.05, 0.3), 7); }
        L.tag('ALMOST THE SAME GROWTH', 600, 1060, 40, '#ffd23f', seg(t, L.P('s3', 4, 0.6), L.P('s3', 4, 0.9)));
        L.stamp('LOCKED TOGETHER', 540, 470, '#5fe08a', seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)), 66);
        small(L, 'SCHEMATIC · GROWTH EXAGGERATED', 540, 1360, a2);
      }
    };
  },
  s4(L, t, T) {  // 1867 garden: who worked it out? a gardener; iron mesh inside the planter (x-ray); a plain pot cracks apart
    mode(L, 'gd'); const p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0), p4 = L.P('s4', 4, 0), tB = L.P('s4', 4, 0.3);
    const xr = seg(t, L.P('s4', 3, 0.35), L.P('s4', 3, 0.6)); K.heroM.opacity = 1 - 0.72 * xr; K.heroM.depthWrite = xr < 0.05; K.mesh.visible = xr > 0.02;
    const br = clamp((t - tB) / 0.6);
    K.pieces.forEach((p) => { const d = v3(Math.sin(p.mid), 0, Math.cos(p.mid)), ax = v3(Math.cos(p.mid), 0, -Math.sin(p.mid)); const a = t >= tB ? 1.25 * ease(br) : 0; p.g.quaternion.setFromAxisAngle(ax, a); p.g.position.copy(d.multiplyScalar(t >= tB ? 0.3 * ease(br) : 0)); });
    K.plainSoil.scale.set(t >= tB ? lerp(1, 1.25, ease(br)) : 1, t >= tB ? lerp(1, 0.3, ease(br)) : 1, t >= tB ? lerp(1, 1.25, ease(br)) : 1); K.plainSoil.position.y = 0.43 * K.plainSoil.scale.y;
    K.gdChips.burst(v3(-1.7, 0.7, 0.5), tB, 40, 1.5, 1.2, 0.9, 0.02, 1); K.gdChips.update(t);
    if (t < p3) { const u = seg(t, 0, p3); cam(L, v3(-600 + lerp(-3.5, -1.2, u), lerp(2.6, 1.9, u), lerp(7.5, 5.0, u)), v3(-600 + lerp(0.5, -0.2, u), 0.6, 0), 50); }
    else if (t < p4) { const u = seg(t, p3, p4); cam(L, v3(-600 + lerp(0.9, 0.5, u), lerp(1.9, 1.75, u), lerp(3.2, 2.8, u)), v3(-600, 0.55, 0), 48); }
    else { const u = seg(t, p4, T); cam(L, v3(-600 + lerp(-0.6, -1.0, u), lerp(2.0, 1.8, u), lerp(4.4, 4.0, u)), v3(-600 - 1.6, 0.45, 0.4), 48); }
    return (L) => {
      L.stamp('A GARDENER!', 540, 330, '#ffd23f', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, p2 - 0.1, p2 + 0.1)), 84);
      const aD = seg(t, p2, p2 + 0.3);
      L.stamp('1867', 540, 330, '#ffffff', aD, 110); L.tag('FRANCE · JOSEPH MONIER', 540, 470, 44, '#ffd23f', aD);
      L.tag('PATENT: IRON MESH IN CONCRETE PLANTERS', 540, 1180, 34, '#ffb03a', seg(t, L.P('s4', 3, 0.4), L.P('s4', 3, 0.7)) * (1 - seg(t, p4 - 0.1, p4 + 0.1)));
      L.tag('PLAIN CONCRETE POTS KEPT BREAKING', 540, 1180, 36, '#ff6a5a', seg(t, p4, p4 + 0.3));
      small(L, 'SCHEMATIC', 540, 1360, 1);
    };
  },
  s5(L, t, T) {  // Rome: the Pantheon, no steel at all, ~1,900 years; cutaway: a dome is squeezed almost everywhere
    mode(L, 'pn'); const p1 = L.P('s5', 1, 0), p2 = L.P('s5', 2, 0), p3 = L.P('s5', 3, 0);
    const cut = t >= p3 - 0.15; K.pnFront.visible = !cut; K.cutL.visible = K.cutR.visible = cut;
    K.pnClouds.update(t);
    const O = v3(3000, 0, 0);
    if (t < p3 - 0.15) { const u = seg(t, 0, p3 - 0.15); cam(L, O.clone().add(v3(lerp(-30, -55, u), lerp(4, 38, u), lerp(115, 120, u))), O.clone().add(v3(0, lerp(20, 24, u), 0)), lerp(52, 50, u)); }
    else { const u = seg(t, p3, T); cam(L, O.clone().add(v3(lerp(-8, 6, u), lerp(24, 26, u), lerp(105, 100, u))), O.clone().add(v3(0, 24, 0)), 50); }
    return (L) => {
      L.tag('BUT WAIT…', 540, 330, 66, '#ffffff', seg(t, 0, 0.15) * (1 - seg(t, p1 - 0.1, p1)));
      const aA = seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.3, p3 - 0.1));
      L.stamp('NO STEEL AT ALL', 540, 330, '#ff4b3a', aA, 80); L.tag('PANTHEON · ROME', 540, 470, 46, '#ffd23f', aA);
      L.tag('STOOD ≈1,900 YEARS', 540, 1170, 50, '#ffffff', seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      small(L, "STILL THE WORLD'S LARGEST UNREINFORCED CONCRETE DOME", 540, 1260, seg(t, p2 + 0.4, p2 + 0.7) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      if (cut) {
        const a = seg(t, p3, p3 + 0.35), k = 0.5 + 0.5 * Math.sin(t * 7), c = L.ctx;
        // squeeze arrows along the dome section: pairs pointing at each other along the curve
        for (const sd of [-1, 1]) for (const ang of [0.25, 0.62, 1.0, 1.32]) {
          const R0 = 24 - 1.1, y0 = 26.4, pt = (a_) => L.project(O.clone().add(v3(sd * Math.sin(a_) * R0, y0 + Math.cos(a_) * R0 * 0.62 - 0.6, 1)));
          const A = pt(ang - 0.14 - 0.02 * k), B = pt(ang - 0.04), C = pt(ang + 0.14 + 0.02 * k), D = pt(ang + 0.04);
          if (A && B && C && D) { L.arrow(A[0], A[1], B[0], B[1], '#5fe08a', a, 9); L.arrow(C[0], C[1], D[0], D[1], '#5fe08a', a, 9); }
        }
        for (const sd of [-1, 1]) { const A = L.project(O.clone().add(v3(sd * 25, 24, 1))), B = L.project(O.clone().add(v3(sd * 25, 8, 1))); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#5fe08a', a, 11); }
        L.stamp('SQUEEZED ALMOST EVERYWHERE', 540, 330, '#5fe08a', a, 54);
        const a2 = seg(t, L.P('s5', 4, 0), L.P('s5', 4, 0.3));
        panel(L, 120, 1010, 840, 230, a2); mark(L, 230, 1080, true, a2, 0.7); L.text('DOME: ALMOST ALL SQUEEZE', 300, 1100, 40, '#5fe08a', a2, 'left', 'JetBrains Mono', 6);
        mark(L, 230, 1180, false, a2, 0.7); L.text('FLAT SLAB: NEEDS STEEL', 300, 1200, 40, '#ff6a5a', a2, 'left', 'JetBrains Mono', 6);
        small(L, 'CUTAWAY · SCHEMATIC', 540, 1360, 1);
      }
    };
  },
  s6(L, t, T) {  // callback: same framing as the hook; steel inside (x-ray flash); Norm walks on, hops, it holds; thumbs up; BUILT LIKE THAT
    mode(L, 'st'); const p1 = L.P('s6', 1, 0), p2 = L.P('s6', 2, 0), p3 = L.P('s6', 3, 0);
    const xr = seg(t, p1, p1 + 0.3) * (1 - seg(t, p2 + 0.2, p2 + 0.5));
    const hop = (t >= p2 && t < p2 + 0.9) ? Math.sin(Math.PI * clamp((t - p2) / 0.45)) : 0;
    const z = Math.min(-3.25 + 1.05 * t, -1.6);
    const onSlab = z > -2.45; const land = t >= p2 + 0.42 && t < p2 + 0.75 ? Math.sin(Math.PI * (t - p2 - 0.42) / 0.33) : 0;
    bridge({ bend: 0.012 * (onSlab ? 1 : 0) + 0.02 * land, xray: xr, bars: xr > 0.02 });
    const walking = t < (1.65 / 1.05);
    K.norm.update(t, { pos: v3(0, (onSlab ? SLAB_Y + ST : BANK) + 0.35 * hop, z), yaw: walking ? 0 : lerp(0, 0.9, seg(t, p3 - 0.3, p3 + 0.2)), walk: t * 6.2, walkAmt: walking ? 1 : 0,
      expr: t > p2 + 0.3 ? 'happy' : 'calm', react: t >= p3 - 0.1 ? { kind: 'thumbsUp', u: seg(t, p3 - 0.1, p3 + 0.25) } : (hop > 0 ? { kind: 'arms', u: hop * 0.6 } : null), look: [0, 0.05], drop: { t0: -5, rest: MUG_REST } });
    { const u = seg(t, 0, T); cam(L, v3(lerp(2.0, 2.4, u), lerp(2.15, 2.2, u), lerp(4.3, 4.9, u)), v3(0, 1.85, lerp(-1.7, -1.5, u)), 50); }
    streamLife(L, t + 22);
    return (L) => {
      L.text("REMEMBER NORM'S BRIDGE?", 540, 330, 66, COL.accent, seg(t, 0, 0.2) * (1 - seg(t, p1 - 0.2, p1)));
      L.tag('STEEL INSIDE', 540, 330, 62, '#ffb03a', seg(t, p1, p1 + 0.25) * (1 - seg(t, p3 - 0.2, p3)));
      mark(L, 840, 640, true, seg(t, p2 + 0.1, p2 + 0.4) * (1 - seg(t, p3 - 0.1, p3)), 1.1);
      L.tag('IT HOLDS', 840, 770, 56, '#5fe08a', seg(t, p2 + 0.1, p2 + 0.4) * (1 - seg(t, p3 - 0.1, p3)));
      L.stamp('BUILT LIKE THAT', 540, 300, COL.accent, seg(t, L.P('s6', 3, 0.4), L.P('s6', 3, 0.75)), 84);
    };
  },
  s7(L, t, T) {  // end card: Norm on the bridge with a fresh mug; question; NEXT; camera eases back to the hook framing (loop)
    mode(L, 'st'); bridge({ bend: 0.012 });
    const back = seg(t, L.P('s7', 5, 0), T);
    K.norm.update(t, { pos: v3(0, SLAB_Y + ST, -1.6), yaw: lerp(0.6, 0, seg(t, L.P('s7', 4, 0.5), L.P('s7', 5, 0.5))), walk: 0, walkAmt: 0,
      expr: 'happy', react: t < L.P('s7', 4, 0) ? { kind: 'shrug', u: seg(t, L.P('s7', 0, 0.5), L.P('s7', 1, 0.3)) * (1 - seg(t, L.P('s7', 3, 0.5), L.P('s7', 4, 0))) } : null, look: [0, 0.05], drop: { t0: -5, rest: MUG_REST } });
    { const u = seg(t, L.P('s7', 4, 0.5), T); cam(L, v3(lerp(3.0, HOOK_E(0).x, u), lerp(1.6, HOOK_E(0).y, u), lerp(6.5, HOOK_E(0).z, u)), v3(0, lerp(1.25, HOOK_T.y, u), lerp(-0.6, HOOK_T.z, u)), 50); }
    streamLife(L, t + 30);
    return (L) => {
      const q = seg(t, L.P('s7', 0, 0), L.P('s7', 0, 0.3)) * (1 - seg(t, L.P('s7', 5, 0) - 0.2, L.P('s7', 5, 0)));
      if (q > 0) { panel(L, 90, 960, 900, 360, q); L.text('KNOCK ON THE NEAREST WALL', 540, 1040, 44, '#ffffff', q, 'center', 'Space Grotesk', 8);
        const opts = [['CONCRETE', 1], ['BRICK', 2], ['WOOD?', 3]]; opts.forEach(([s, i], j) => { const a = seg(t, L.P('s7', i, 0), L.P('s7', i, 0.3)) * q; L.tag(s, 220 + j * 320, 1150, 50, j === 0 ? COL.accent : '#ffffff', a); });
        L.tag('ONE WORD IN THE COMMENTS ↓', 540, 1260, 40, '#ffd23f', seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3)) * q * (0.92 + 0.08 * Math.sin(t * 6))); }
      L.tag('NEXT: WHY RAILWAY TRACKS SIT ON STONES', 540, 330, 38, COL.accent, seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.5)));
    };
  },
};
