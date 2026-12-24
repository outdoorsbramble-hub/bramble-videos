// ep17 low-poly: Why do cranes carry giant concrete blocks?
// Hook ("what if", made clear by the script: "Imagine a tower crane without them"): a sunny city street, a young woman with a coffee on the
// pavement; behind the site fence a tower crane with an EMPTY short arm is already leaning at frame 0 with a load of steel beams hanging off the
// long arm (CREAK!, the base pad tearing out of the ground, NO BLOCKS? tag). It keeps tipping through the first ~6.5 s, the load hits the yard, the
// jib slams down, the mast follows, dust; she jumps back and drops her coffee (never hurt; it falls away from her into the empty yard).
// Then: SIDE-ON SEE-SAW (new device): the crane drawn as a beam on a pivot, the blocks drop onto the short arm one by one and the jib levels
// -> trolley runs out: a live PULL gauge climbs with distance (10 m / 20 m / 30 m ticks), heavy load near the tower vs ~10 t at 30 m
// -> load limiter: the trolley runs out with a heavy load, the gauge hits the red line, STOP, cab lamp red
// -> WAIT, WHAT: dusk, the brake comes off and the whole top swings round with the wind like a weathervane; locked broadside in a storm it shudders
// -> callback: same street, same lift, blocks on, it stands, she sips her coffee, thumbs up, logo slam -> end card: the blocks glow, "how heavy?
// comment a number in tonnes" (answer only in the YouTube description), NEXT crumple zones.
// Sources: episodes/ep17-crane-counterweights/sources.md. No on-screen disclaimer tags (owner 2026-12-22).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Clouds, Gulls, Dust, Debris } from '/engine/lowpoly/world.js';

// person (a different, unnamed person every episode): young woman, dark-brown skin, black ponytail, mustard jacket, black jeans, white trainers, coffee
export const PERSON = { seed: 1701, over: { hair: 'ponytail', hairCol: 0x1d1a18, beard: false, glasses: false, skin: 0x7a4e33, top: 'jacket', topCol: 0xd9a23a, inner: 0xf2efe8,
  bottom: 'jeans', bottomCol: 0x23262d, shoeCol: 0xf0efe9, scarf: null, height: 1.68, build: 0.98 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25, epno: 17,
  extra: { h: 0.4, s1: 1.6, s2: 0.5, s3: 0.6, s4: 1.0, s5: 1.0, s6: 1.0, s7: 1.0 },
  music: { mood: 'tension' },
  hot: ['concrete', 'blocks?', 'without', 'them.', 'balances', 'long', 'arm,', 'over', 'goes!', 'see-saw.', 'load', 'short', 'blocks', 'pull', 'back',
        'catch:', 'further', 'harder', 'pulls.', 'heaviest', 'near', 'tower.', '10', 'tonnes,', '30', 'metres', 'limiter', 'stops', 'trolley', 'far.',
        'night?', 'brake', 'off,', 'spins', 'free', 'weathervane!', 'lock', 'storm,', 'down.', 'tips.', 'stands.', 'reason.', 'guess:', 'heavy', 'number,',
        'tonnes!', 'next:', 'crumple.'],
  sfx: (L) => [
    ['h', 0.0, 'creak', 0.7], ['h', 0.1, 'rumble', 0.45], ['h', 0.35, 'crack', 0.6], ['h', 0.4, 'gravel', 0.45], ['h', 1.4, 'creak', 0.6], ['h', 0.0, 'road', 0.2],
    ['s1', 0.0, 'creak', 0.6], ['s1', 0.6, 'rumble', 0.5], ['s1', L.P('s1', 1, 0.3), 'snap', 0.5], ['s1', K_LAND - L.T.h, 'thud', 0.7], ['s1', K_GC - L.T.h, 'crash', 0.9],
    ['s1', K_GC - L.T.h + 0.9, 'crash', 0.7], ['s1', K_GC - L.T.h + 0.95, 'rumble', 0.6], ['s1', K_GC - L.T.h + 0.3, 'glass', 0.25],
    ['s2', 0.0, 'whoosh', 0.35], ['s2', L.P('s2', 2, 0.1), 'clank', 0.6], ['s2', L.P('s2', 2, 0.35), 'clank', 0.6], ['s2', L.P('s2', 2, 0.6), 'clank', 0.6], ['s2', L.P('s2', 2, 0.85), 'clank', 0.6],
    ['s2', L.P('s2', 3, 0.2), 'creak', 0.35],
    ['s3', 0.0, 'whoosh', 0.3], ['s3', L.P('s3', 1, 0), 'roll', 0.4], ['s3', L.P('s3', 3, 0), 'roll', 0.35], ['s3', L.P('s3', 4, 0), 'roll', 0.35],
    ['s4', 0.0, 'roll', 0.4], ['s4', L.P('s4', 1, 0.5), 'clank', 0.6], ['s4', L.P('s4', 1, 0.55), 'horn', 0.25],
    ['s5', 0.0, 'wind', 0.5], ['s5', L.P('s5', 1, 0.3), 'clank', 0.45], ['s5', L.P('s5', 2, 0), 'creak', 0.35], ['s5', L.P('s5', 4, 0), 'wind', 0.7], ['s5', L.P('s5', 4, 0.2), 'clank', 0.5],
    ['s5', L.P('s5', 5, 0), 'creak', 0.6], ['s5', L.P('s5', 5, 0.5), 'rumble', 0.4],
    ['s6', 0.0, 'creak', 0.5], ['s6', 1.2, 'crash', 0.6], ['s6', L.P('s6', 2, 0), 'whoosh', 0.3], ['s6', L.P('s6', 4, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'whoosh', 0.35], ['s7', L.P('s7', 4, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s2', 2, 'SOURCES: HowStuffWorks · Heavy Equipment College'],
  ['s3', 1, 'SOURCES: HowStuffWorks · ScienceABC'],
  ['s4', 0, 'SOURCES: HowStuffWorks · ScienceABC'],
  ['s5', 1, 'SOURCES: HSE (UK) · HSE Research Report 1172'],
];

// ---------- helpers ----------
let K = null, K_GC = 9, K_LAND = 6;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.04, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rodM(parent, r, m, sides = 4) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, sides), m); o.castShadow = true; parent.add(o); return o; }
function setRod(m, a, b) { const d = b.clone().sub(a); const Ln = d.length() || 0.001; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Ln, 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(Ln)); m.visible = true; }
function strut(parent, a, b, r, m) { const o = rodM(parent, r, m); setRod(o, a, b); return o; }

// ---------- crane ----------
const MH = 44, JL = 50, CJ = 16, YEL = 0xf2c230;
class Crane {
  constructor(scene, { blocks = 5, lamp = true } = {}) {
    const my = mat(YEL, { roughness: 0.55, metalness: 0.2 }), md = mat(0x3a3f46), mc = mat(0x9c9a92, { roughness: 0.95 }), mg = mat(0x26405a, { roughness: 0.2, metalness: 0.5 });
    this.my = my;
    this.root = new THREE.Group(); scene.add(this.root);
    this.pivot = new THREE.Group(); this.root.add(this.pivot); this.pivot.position.set(4.5, 0, 0);
    this.body = new THREE.Group(); this.pivot.add(this.body); this.body.position.set(-4.5, 0, 0);
    // concrete pad (bolted base)
    this.pad = add(this.body, new THREE.BoxGeometry(9, 1.6, 9), mat(0xa9a59b, { roughness: 1 }), 0, -0.7, 0);
    add(this.body, new THREE.BoxGeometry(3.2, 0.6, 3.2), md, 0, 0.3, 0);
    // lattice mast
    const w = 1.0, sg = 3.0, r = 0.09;
    const cs = [[-w, -w], [w, -w], [w, w], [-w, w]];
    cs.forEach(([x, z]) => strut(this.body, v3(x, 0.4, z), v3(x, MH, z), 0.14, my));
    for (let y = 0.4; y < MH - 0.1; y += sg) {
      for (let f = 0; f < 4; f++) { const [x0, z0] = cs[f], [x1, z1] = cs[(f + 1) % 4];
        strut(this.body, v3(x0, y, z0), v3(x1, y, z1), r, my);
        strut(this.body, v3(x0, y, z0), v3(x1, Math.min(MH, y + sg), z1), r * 0.8, my); }
    }
    // slewing head
    const hd = this.head = new THREE.Group(); hd.position.y = MH; this.body.add(hd);
    add(hd, new THREE.BoxGeometry(3.0, 1.2, 3.0), md, 0, 0.6, 0);
    add(hd, new THREE.CylinderGeometry(1.6, 1.6, 0.4, 14), my, 0, 0.1, 0);
    const cab = add(hd, new THREE.BoxGeometry(2.4, 2.3, 2.0), mat(0xf4f1e8), 2.0, -0.4, 1.9);
    add(hd, new THREE.BoxGeometry(0.1, 1.4, 1.7), mg, 3.22, -0.2, 1.9);
    add(hd, new THREE.BoxGeometry(2.0, 1.2, 0.1), mg, 2.1, -0.2, 2.92);
    this.lampM = new THREE.MeshStandardMaterial({ color: 0x5a1010, emissive: 0x000000, roughness: 0.4 });
    this.lamp = add(hd, new THREE.SphereGeometry(0.35, 8, 6), this.lampM, 2.0, 1.1, 1.9);
    // apex (tower head)
    const AP = v3(0, 10, 0); this.AP = AP;
    [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].forEach(([x, z]) => strut(hd, v3(x, 1.2, z), AP, 0.13, my));
    strut(hd, v3(-1.2, 4.5, -0.6), v3(1.2, 4.5, -0.6), 0.08, my); strut(hd, v3(-1.2, 4.5, 0.6), v3(1.2, 4.5, 0.6), 0.08, my);
    this.redM = new THREE.MeshStandardMaterial({ color: 0xff2a1a, emissive: 0xff2a1a, emissiveIntensity: 0.3 });
    add(hd, new THREE.SphereGeometry(0.3, 6, 4), this.redM, 0, 10.3, 0);
    // jib (triangular lattice along +x), pinned at the head
    const jb = this.jib = new THREE.Group(); jb.position.set(1.5, 1.2, 0); hd.add(jb);
    const jh = 1.7, jw = 0.85, js = 2.5;
    strut(jb, v3(0, 0, -jw), v3(JL, 0, -jw * 0.6), 0.12, my); strut(jb, v3(0, 0, jw), v3(JL, 0, jw * 0.6), 0.12, my); strut(jb, v3(0, jh, 0), v3(JL, jh * 0.5, 0), 0.12, my);
    for (let x = 0; x < JL - 0.1; x += js) {
      const k0 = 1 - 0.4 * x / JL, k1 = 1 - 0.4 * Math.min(JL, x + js) / JL, x1 = Math.min(JL, x + js);
      strut(jb, v3(x, 0, -jw * k0), v3(x, 0, jw * k0), 0.06, my);
      strut(jb, v3(x, 0, -jw * k0), v3(x1, jh * (0.5 + 0.5 * k1) - jh * 0.0, 0).setY(jh * (1 - 0.5 * x1 / JL)), 0.06, my);
      strut(jb, v3(x, 0, jw * k0), v3(x1, jh * (1 - 0.5 * x1 / JL), 0), 0.06, my);
    }
    add(jb, new THREE.SphereGeometry(0.28, 6, 4), this.redM, JL, 0.9, 0);
    this.tieJ = new THREE.Object3D(); this.tieJ.position.set(32, jh * (1 - 0.5 * 32 / JL), 0); jb.add(this.tieJ);
    this.tieA = rodM(hd, 0.07, md); this.tieA2 = rodM(hd, 0.07, md);
    // counter-jib with machinery + blocks
    const cj = this.cj = new THREE.Group(); cj.position.set(-1.5, 1.2, 0); hd.add(cj);
    [-1.1, 1.1].forEach((z) => add(cj, new THREE.BoxGeometry(CJ, 0.55, 0.3), my, -CJ / 2, 0, z));
    add(cj, new THREE.BoxGeometry(CJ - 1, 0.1, 2.2), mat(0x6c727a), -CJ / 2 - 0.5, 0.3, 0);
    for (let x = -1; x > -CJ; x -= 2) { strut(cj, v3(x, 0.3, 1.15), v3(x, 1.3, 1.15), 0.04, my); strut(cj, v3(x, 0.3, -1.15), v3(x, 1.3, -1.15), 0.04, my); }
    strut(cj, v3(-0.5, 1.3, 1.15), v3(-CJ + 1, 1.3, 1.15), 0.04, my); strut(cj, v3(-0.5, 1.3, -1.15), v3(-CJ + 1, 1.3, -1.15), 0.04, my);
    add(cj, new THREE.BoxGeometry(3.2, 1.8, 1.8), mat(0x52606c), -6.5, 1.2, 0);       // winch house
    add(cj, new THREE.CylinderGeometry(0.6, 0.6, 1.6, 12), md, -9.2, 1.0, 0).rotation.x = Math.PI / 2;
    this.blocks = []; this.blockM = mat(0x9a978e, { roughness: 1 });
    for (let i = 0; i < blocks; i++) {
      const b = add(cj, new THREE.BoxGeometry(0.85, 3.4, 2.5), this.blockM.clone(), -CJ + 0.6 + i * 0.92, -1.2, 0);
      b.material.color.offsetHSL(0, 0, (hash(i, 3) - 0.5) * 0.06); b.userData.home = b.position.clone(); this.blocks.push(b);
    }
    this.tieC = new THREE.Object3D(); this.tieC.position.set(-CJ + 0.5, 0.3, 0); cj.add(this.tieC);
    this.tieB = rodM(hd, 0.07, md); this.tieB2 = rodM(hd, 0.07, md);
    // trolley (rides the jib's bottom chords)
    const tr = this.trolley = new THREE.Group(); jb.add(tr);
    add(tr, new THREE.BoxGeometry(1.8, 0.5, 2.0), md, 0, -0.25, 0);
    add(tr, new THREE.BoxGeometry(0.4, 0.3, 2.1), my, 0.7, -0.5, 0);
  }
  // pose: yaw (root), theta (tip about the pad edge), slew (head), droop (jib), fold (extra jib hinge), d (trolley), blocks (0..n, can be fractional = dropping in)
  pose({ pos = v3(0, 0, 45), yaw = 0, theta = 0, slew = 0, droop = 0, fold = 0, d = 20, blocks = 5, lamp = 0, sway = 0, swayAx = 0 } = {}) {
    this.root.position.copy(pos); this.root.rotation.y = yaw;
    this.pivot.rotation.set(swayAx, 0, -theta - sway);
    this.head.rotation.y = slew;
    this.jib.rotation.z = -droop + fold;
    this.trolley.position.set(d, 0, 0);
    this.blocks.forEach((b, i) => { const u = clamp(blocks - i); b.visible = u > 0; b.position.copy(b.userData.home); b.position.y += 14 * Math.pow(1 - ease(u), 2); });
    this.lampM.emissive.setHex(lamp > 0 ? 0xff2010 : 0x000000); this.lampM.emissiveIntensity = lamp;
    this.root.updateMatrixWorld(true);
    const AP = this.AP, tj = this.head.worldToLocal(this.tieJ.getWorldPosition(v3(0, 0, 0))), tc = this.head.worldToLocal(this.tieC.getWorldPosition(v3(0, 0, 0)));
    setRod(this.tieA, AP.clone().setZ(0.25), tj.clone().setZ(0.25)); setRod(this.tieA2, AP.clone().setZ(-0.25), tj.clone().setZ(-0.25));
    setRod(this.tieB, AP.clone().setZ(0.5), tc.clone().setZ(1.0)); setRod(this.tieB2, AP.clone().setZ(-0.5), tc.clone().setZ(-1.0));
    this.root.updateMatrixWorld(true);
  }
  trolleyWorld() { return this.trolley.localToWorld(v3(0, -0.6, 0)); }
  jibRootWorld() { return this.jib.localToWorld(v3(0, 0, 0)); }
  jibTipWorld() { return this.jib.localToWorld(v3(JL, 0, 0)); }
  apexWorld() { return this.head.localToWorld(this.AP.clone()); }
  cjEndWorld() { return this.cj.localToWorld(v3(-CJ + 2.4, -1.2, 0)); }
  baseWorld() { return this.body.localToWorld(v3(0, 0, 0)); }
}

// load: a bundle of orange steel beams on a hook block, hanging from the trolley on the cable (world space, so it can land and stay)
class Load {
  constructor(scene, n = 12) {
    this.g = new THREE.Group(); scene.add(this.g); const mo = mat(0xd9542c, { roughness: 0.6, metalness: 0.25 }), mk = mat(0x22262c); this.beams = [];
    for (let i = 0; i < n; i++) { const b = new THREE.Group(); this.g.add(b); this.beams.push(b); const x = ((i % 3) - 1) * 0.55, y = -3.1 - Math.floor(i / 3) * 0.45;
      add(b, new THREE.BoxGeometry(0.42, 0.06, 9), mo, x, y + 0.18, 0); add(b, new THREE.BoxGeometry(0.42, 0.06, 9), mo, x, y - 0.18, 0); add(b, new THREE.BoxGeometry(0.06, 0.36, 9), mo, x, y, 0); }
    this.hook = add(this.g, new THREE.BoxGeometry(0.9, 1.1, 0.5), mat(YEL, { roughness: 0.5 }), 0, 0, 0);
    add(this.g, new THREE.BoxGeometry(0.92, 0.25, 0.52), mk, 0, -0.45, 0);
    this.slings = [[-0.9, -3.2, -3.2], [0.9, -3.2, -3.2], [-0.9, -3.2, 3.2], [0.9, -3.2, 3.2]].map((p) => strut(this.g, v3(0, -0.6, 0), v3(...p), 0.03, mk));
    this.cable = rodM(scene, 0.035, mk);
  }
  place(top, hookPos, yaw = 0, tilt = 0, roll = 0) { this.g.position.copy(hookPos); this.g.rotation.set(tilt, yaw, roll); this.g.visible = true; setRod(this.cable, top, hookPos.clone().add(v3(0, 0.5, 0))); }
  hide() { this.g.visible = false; this.cable.visible = false; }
  layers(k) { this.beams.forEach((b, i) => { b.visible = Math.floor(i / 3) < Math.round(k); }); }
}

// ---------- city street + building site ----------
const C0 = v3(0, 0, 45);                       // crane base
const FALL = -2.705;                            // root yaw: the jib (local +x) points towards (-0.906, 0, 0.423), into the empty yard
const SIDE = Math.PI - FALL;                    // head slew that puts the jib along world -x (side views)
function buildCity(G, L) {
  // ground: site dirt, pavement, road
  const gm = add(G, new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), mat(0x8f9a78, { roughness: 1 }), 0, -0.05, 0); gm.castShadow = false;
  add(G, new THREE.BoxGeometry(260, 0.1, 150), mat(0xa48a66, { roughness: 1 }), -10, 0, 72).castShadow = false;            // site yard
  add(G, new THREE.BoxGeometry(400, 0.14, 13), mat(0xbdb8ad, { roughness: 1 }), 0, 0, -9.5).castShadow = false;           // pavement
  add(G, new THREE.BoxGeometry(400, 0.08, 14), mat(0x3d4148, { roughness: 0.9 }), 0, 0, -23).castShadow = false;          // road
  for (let x = -200; x < 200; x += 6) add(G, new THREE.BoxGeometry(3, 0.1, 0.25), mat(0xf2efe6), x, 0.06, -23).castShadow = false;
  // kerb + paving lines
  add(G, new THREE.BoxGeometry(400, 0.25, 0.4), mat(0x9d9a92), 0, 0.1, -16);
  // Heras-style fence along the site edge (thin frames + see-through mesh)
  const fm = mat(0xc9ccd0, { metalness: 0.5, roughness: 0.4 }), mm = new THREE.MeshStandardMaterial({ color: 0xb8bec4, transparent: true, opacity: 0.28, roughness: 0.6, side: THREE.DoubleSide, depthWrite: false });
  for (let x = -120; x < 120; x += 3.5) { const p = add(G, new THREE.PlaneGeometry(3.4, 1.9), mm, x + 1.75, 1.05, -3); p.castShadow = false;
    strut(G, v3(x, 0, -3), v3(x, 2.0, -3), 0.03, fm); strut(G, v3(x, 2.0, -3), v3(x + 3.5, 2.0, -3), 0.03, fm); add(G, new THREE.BoxGeometry(0.7, 0.15, 0.3), mat(0x3a3f46), x, 0.08, -3); }
  // site: concrete frame going up (right of the crane), portacabins, brick stacks, pallets, a skip
  const cm = mat(0xc4c0b6, { roughness: 1 });
  for (let f = 0; f < 5; f++) { add(G, new THREE.BoxGeometry(24, 0.4, 16), cm, 30, 3.6 * f + 3.4, 82);
    for (let ix = 0; ix < 5; ix++) for (let iz = 0; iz < 3; iz++) add(G, new THREE.BoxGeometry(0.5, 3.6, 0.5), cm, 19 + ix * 5.5, 3.6 * f + 1.6, 75 + iz * 7); }
  for (let i = 0; i < 18; i++) strut(G, v3(19 + (i % 6) * 4.4, 21.4, 75 + Math.floor(i / 6) * 7), v3(19 + (i % 6) * 4.4, 23, 75 + Math.floor(i / 6) * 7), 0.04, mat(0x6a4a3a));
  [[34, 0, 22, 0x3f6fa8], [34, 2.8, 22, 0x3f6fa8], [44, 0, 22, 0xe0e0d8]].forEach(([x, y, z, c]) => { add(G, new THREE.BoxGeometry(9, 2.7, 3), mat(c), x, y + 1.4, z);
    add(G, new THREE.BoxGeometry(1.2, 0.8, 0.05), mat(0x22324a), x - 2, y + 1.7, z - 1.53); add(G, new THREE.BoxGeometry(1.2, 0.8, 0.05), mat(0x22324a), x + 2, y + 1.7, z - 1.53); });
  for (let i = 0; i < 10; i++) add(G, new THREE.BoxGeometry(1.2, 1.0, 1.0), mat(i % 2 ? 0xb4553a : 0xa94e35), 12 + (i % 5) * 1.5, 0.55 + Math.floor(i / 5) * 1.0, 12);
  for (let i = 0; i < 4; i++) add(G, new THREE.BoxGeometry(1.2, 0.15, 1.2), mat(0xb08a55), 8 + i * 1.6, 0.1, 16);
  add(G, new THREE.BoxGeometry(5, 1.6, 2.4), mat(0xe0a020), -30, 0.85, 20);
  // street trees on the pavement
  const tm = mat(0x4f7a3a), tk = mat(0x6a4a30);
  [-60, -36, -12, 30, 54, 80].forEach((x, i) => { add(G, new THREE.CylinderGeometry(0.15, 0.22, 3, 6), tk, x, 1.5, -14.5); const cr = add(G, new THREE.IcosahedronGeometry(2.2, 0), tm, x, 4.3, -14.5); cr.scale.set(1, 1.2, 1); });
  // lamp posts
  [-48, -24, 0, 24, 48].forEach((x) => { strut(G, v3(x, 0, -15.4), v3(x, 6, -15.4), 0.08, mat(0x2c3138)); add(G, new THREE.BoxGeometry(0.7, 0.2, 0.4), mat(0xf6f0d0, { emissive: 0x000000 }), x, 6, -15.1); });
  // city blocks around (instanced, window texture), kept clear of the side-view sightline
  const wt = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6a7a'; for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 14) g.fillRect(x, y, 8, 9); });
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 4);
  const bm = new THREE.MeshStandardMaterial({ map: wt, flatShading: true, roughness: 0.9 }); K.winM = bm;
  const pal = [0xe0d6c6, 0xc6cfd6, 0xd9c8b0, 0xaebccb, 0xcdb9a2, 0xe6dfd2, 0x9fb3bf];
  const spots = []; let s = 7;
  for (let i = 0; i < 260 && spots.length < 120; i++) {
    const a = hash(i, 1) * Math.PI * 2, r = 150 + hash(i, 2) * 320, x = C0.x + Math.cos(a) * r, z = C0.z + Math.sin(a) * r;
    if (z < -30 && Math.abs(x + 17) < 150) continue;   // side-view sightline + street foreground
    if (z < 0) continue;
    spots.push([x, z, 10 + hash(i, 3) * 34, 16 + hash(i, 4) * 18, 14 + hash(i, 5) * 16, pal[i % pal.length]]);
  }
  // a row behind the camera side of the street (seen in side views only at the far ends)
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bm, spots.length); const M4 = new THREE.Matrix4();
  spots.forEach(([x, z, h, w, d, c], i) => { M4.compose(v3(x, h / 2, z), new THREE.Quaternion(), v3(w, h, d)); im.setMatrixAt(i, M4); im.setColorAt(i, new THREE.Color(c)); });
  im.castShadow = true; im.receiveShadow = true; G.add(im); K.city = im;
}

export function setup(L) {
  L.lights(v3(-0.5, 0.8, -0.45), 130); K = {}; L.camera.near = 0.1; L.camera.far = 6000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { day: skyTex([[0, '#3d7ccc'], [0.6, '#8fc0ea'], [1, '#eaf2f5']]), dusk: skyTex([[0, '#0c1630'], [0.55, '#3a3a66'], [0.85, '#c26a52'], [1, '#e8a060']]),
    storm: skyTex([[0, '#1b2230'], [0.7, '#3a4452'], [1, '#56606c']]) };
  L.scene.fog = new THREE.Fog(0xeaf2f5, 300, 2600);
  const G = new THREE.Group(); L.scene.add(G); K.G = G; buildCity(G, L);
  K.crane = new Crane(L.scene, { blocks: 5 }); K.far = new Crane(L.scene, { blocks: 5 }); K.far.root.scale.setScalar(0.9);
  K.load = new Load(L.scene);
  K.dust = new Dust(L.scene, 160, 0xc8b08a); K.debris = new Debris(L.scene, 60);
  K.clouds = new Clouds(L.scene, { n: 12, y: 260, radius: 1100, seed: 5 }); K.gulls = new Gulls(L.scene, { n: 7, centre: v3(-10, 60, 40), radius: 70, seed: 3 });
  const sp = personSpec(PERSON.seed, PERSON.over); K.person = new Person(G, { spec: sp, mug: true });
  // hook timing (global time from frame 0 of h): jib contact on "over it goes"
  K_GC = L.T.h + L.P('s1', 2, 0.15);
  K.landAt = null; for (let G2 = 0; G2 < K_GC; G2 += 0.02) { const p = hookPose(G2); if (p.hook.y < 3.6) { K.landAt = { G: G2, pos: p.hook.clone().setY(3.55), top: p.top }; break; } }
  K_LAND = K.landAt ? K.landAt.G : K_GC - 1;
}

// ---------- per-frame state ----------
function mode(L, m) {   // 'day' | 'dusk' | 'storm'
  L.scene.background = K.bg[m];
  const F = { day: [0xeaf2f5, 300, 2600], dusk: [0x3a3a5a, 200, 2200], storm: [0x4a5260, 120, 1500] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { day: [0xe6f0ff, 0x6a7a50, 1.25, 0xfff0d6, 2.3], dusk: [0x7a84b8, 0x2a2630, 0.9, 0xffa070, 1.1], storm: [0x9aa4b4, 0x3a3e44, 1.0, 0xc8d0dc, 0.8] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.crane.redM.emissiveIntensity = m === 'day' ? 0.3 : 2.5; K.far.redM.emissiveIntensity = m === 'day' ? 0.3 : 2.5;
  K.winM.color.set(m === 'day' ? 0xffffff : 0x8088a0);
  K.crane.blocks.forEach((b) => { b.material.emissiveIntensity = 0; });
  K.dust.reset(); K.dust.update(-99); K.debris.reset(); K.debris.update(-99); K.load.hide();
  K.person.root.visible = true; K.gulls.visible = m === 'day'; K.clouds.visible = true;
}
function cam(L, E, T, fov = 50) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.5, 0.8, -0.45).multiplyScalar(300)); }
function life(L, t) { K.clouds.update(t); K.gulls.update(t, L.camera);
  K.far.pose({ pos: v3(-170, 0, 330), yaw: 0.4, slew: 0.6 + 0.08 * t, d: 26, blocks: 5 }); }
const PPOS = v3(11.8, 0.07, -12.0);
function her(t, st = {}) { const p = K.person; p.update(t, { pos: st.pos || PPOS, yaw: st.yaw ?? 2.75, ...st }); return p; }

// the tip-over: theta(G) accelerates from a lean already visible at frame 0 to jib contact at K_GC, then the mast slams down; the jib folds on
// its pin so its tip never goes through the ground
function thetaAt(G) {
  if (G < K_GC) return 0.13 + 0.57 * Math.pow(clamp(G / K_GC), 1.4);
  const u = clamp((G - K_GC) / 1.05); return 0.70 + (1.47 - 0.70) * u * u - (u >= 1 ? 0.02 * Math.exp(-(G - K_GC - 1.05) * 6) * Math.sin((G - K_GC - 1.05) * 30) : 0);
}
function hookPose(G, cr = K.crane) {
  const th = thetaAt(G), droop = 0.04 + 0.03 * seg(G, 0, 3) + 0.025 * Math.sin(G * 6.5) * Math.exp(-0.25 * G);
  cr.pose({ pos: C0, yaw: FALL, theta: th, slew: 0, droop, fold: 0, d: 36, blocks: 0 });
  // fold: keep the jib tip at or above the ground
  const tip = cr.jibTipWorld(); let fold = 0;
  if (tip.y < 0.5) { const jr = cr.jibRootWorld(); const a = Math.asin(clamp((jr.y - 0.5) / JL, -1, 1)); fold = Math.max(0, th + droop - a); cr.pose({ pos: C0, yaw: FALL, theta: th, slew: 0, droop, fold, d: 36, blocks: 0 }); }
  const top = cr.trolleyWorld(), sw = 0.22 * Math.sin(G * 2.2 + 0.9) * (0.6 + 0.4 * seg(G, 0, 2));
  const dir = v3(-0.906, 0, 0.423), cable = 24;
  const hook = top.clone().add(dir.clone().multiplyScalar(Math.sin(sw) * cable)).add(v3(0, -Math.cos(sw) * cable, 0));
  return { th, top, hook, sw };
}
function hookScene(L, G, t) {   // shared by h, s1 and the s6 replay; returns overlay points
  const p = hookPose(G); const cr = K.crane;
  if (K.landAt && G >= K.landAt.G) { const lp = K.landAt.pos; const tp = cr.trolleyWorld(); K.load.place(tp, lp, 0.44, 0, 0.18 * seg(G, K.landAt.G, K.landAt.G + 0.3)); }
  else K.load.place(p.top, p.hook, 0.44, 0, p.sw * 0.6);
  // base pad tearing out: dust + clods at the front edge from frame 0
  const edge = cr.body.localToWorld(v3(4.5, 0, 0));
  K.dust.emit(v3(edge.x, 0, edge.z), -1, Math.min(G, K_GC + 3), 5, 1.2);
  if (K.landAt) { K.dust.emit(K.landAt.pos.clone().setY(0.5), K.landAt.G, K.landAt.G + 0.6, 14, 2.2); K.debris.burst(K.landAt.pos.clone().setY(0.5), K.landAt.G, 14, 9); }
  const tip0 = (() => { const q = v3(-0.906, 0, 0.423); return C0.clone().add(q.multiplyScalar(48)); })();
  K.dust.emit((tb) => tip0.clone().add(v3(-0.906 * (tb - K_GC) * 10, 0.3, 0.423 * (tb - K_GC) * 10)), K_GC, K_GC + 0.8, 14, 3.0);
  K.dust.emit(C0.clone().add(v3(-0.906 * 26, 0.4, 0.423 * 26)), K_GC + 0.95, K_GC + 1.8, 20, 3.6);
  K.debris.burst(C0.clone().add(v3(-0.906 * 30, 1, 0.423 * 30)), K_GC + 1.0, 30, 12);
  K.dust.update(G); K.debris.update(G);
  return p;
}

// ---------- 2D overlay helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do cranes carry', 540, 245, 84, '#ffffff', a); L.text('CONCRETE BLOCKS?', 540, 362, 100, COL.accent, a); }
function leader(L, p, x, y, s, a, col = '#ffffff', size = 44) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y + 14); c.stroke(); c.restore(); L.tag(s, x, y, size, col, a); }
function check(L, x, y, a, ok = true) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ok ? '#5fe08a' : '#ff5a4a'; c.beginPath();
  if (ok) { c.moveTo(x - 34, y); c.lineTo(x - 8, y + 28); c.lineTo(x + 40, y - 30); } else { c.moveTo(x - 30, y - 30); c.lineTo(x + 30, y + 30); c.moveTo(x + 30, y - 30); c.lineTo(x - 30, y + 30); } c.stroke(); c.restore(); }
function arrowDown(L, p, len, col, a, label) { if (!p || a <= 0) return; L.arrow(p[0], p[1] - 40 - len, p[0], p[1] - 40, col, a, 12); if (label) L.tag(label, Math.max(150, Math.min(930, p[0])), p[1] - 80 - len, 40, col, a); }
function gauge(L, v, a, label = 'PULL ON THE TOWER', red = 0.82) { L.gauge(v, a, label, red, 520); }   // (ep17) moved into lib.js
function pivotTri(L, p, a) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1] + 8); c.lineTo(p[0] - 34, p[1] + 62); c.lineTo(p[0] + 34, p[1] + 62); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function beam(L, a, b, col, w, al) { if (!a || !b || al <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); }
function windArrows(L, t, ang, a, col = 'rgba(220,235,255,0.85)', n = 7, speed = 420) {   // drifting dashed wind lines across the frame, heading `ang` (screen radians)
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < n; i++) { const off = ((t * speed + hash(i, 1) * 1400) % 1400) - 300, py = 600 + hash(i, 2) * 760, px = 540 + (hash(i, 3) - 0.5) * 300;
    const x = px + dx * (off - 500) - dy * (py - 980) * 0, y = py + dy * (off - 500); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * 140, y + dy * 140); c.stroke();
    c.beginPath(); c.moveTo(x + dx * 140, y + dy * 140); c.lineTo(x + dx * 110 - dy * 18, y + dy * 110 + dx * 18); c.moveTo(x + dx * 140, y + dy * 140); c.lineTo(x + dx * 110 + dy * 18, y + dy * 110 - dx * 18); c.stroke(); }
  c.restore();
}

// ---------- cameras ----------
const HOOK_E = v3(13, 0.45, -17), HOOK_T = v3(-11, 30, 45), HOOK_F = 62;
const SIDE_E = v3(-17, 12, -104), SIDE_T = v3(-17, 36, 45), SIDE_F = 50;

// standing crane in the side view: slewed so the jib runs along world -x (screen right)
function sideCrane({ d = 20, blocks = 5, droop = 0, lamp = 0, loadN = 1, t = 0 } = {}) {
  const cr = K.crane; cr.pose({ pos: C0, yaw: FALL, theta: 0, slew: SIDE, droop, d, blocks, lamp });
  const top = cr.trolleyWorld(), sw = 0.03 * Math.sin(t * 1.7), cable = 22;
  K.load.place(top, top.clone().add(v3(Math.sin(sw) * cable, -cable, 0)), 0, 0, 0);
  K.load.layers(loadN);
  return top;
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: no blocks on the short arm; the crane is already leaning with the load out on the long arm, the pad tearing out of the ground
    mode(L, 'day'); K.load.layers(2);
    hookScene(L, t, t);
    her(t, { expr: 'shock', yaw: 2.75, react: { kind: 'lookUp', u: seg(t, 0, 0.4) }, look: [0.55, 0.3] });
    const u = seg(t, 0, T + 7); cam(L, HOOK_E.clone().add(v3(0.4 * u, 0.1 * u, 1.2 * u)), HOOK_T, HOOK_F); life(L, t);
    return (L) => {
      title(L);
      const cp = L.project(K.crane.cjEndWorld()); leader(L, cp, 250, 560, 'NO BLOCKS', 1 - seg(t, T - 0.3, T), '#ff9a52', 46);
      const ap = L.project(K.crane.apexWorld()); if (ap) { pop(L, 'CREAK!', Math.min(880, Math.max(260, ap[0] + 220)), Math.max(560, ap[1] + 40), 0.0, t, '#ffd23f', 92, 1.1); }
      const bp = L.project(K.crane.body.localToWorld(v3(4.5, 0, 0))); if (bp) pop(L, 'CRACK!', Math.min(860, Math.max(220, bp[0] + 60)), Math.min(1330, bp[1] - 220), 0.35, t, '#ff8a3d', 84, 1.0);
    };
  },
  s1(L, t, T) {   // the fall continues: the load hits the yard, the jib slams down, the mast follows; dust; she jumps back and drops her coffee
    mode(L, 'day'); K.load.layers(2);
    const G = L.T.h + t; hookScene(L, G, t);
    const tj = K_GC - L.T.h;
    her(t + L.T.h, { expr: t > tj - 0.3 ? 'shock' : 'shock', yaw: 2.75, react: t > tj ? { kind: 'jumpBack', u: seg(t, tj, tj + 0.9), prev: { kind: 'lookUp', u: 1 } } : { kind: 'lookUp', u: 1 },
      look: [0.55 - 0.15 * seg(t, tj, tj + 1), 0.3 - 0.25 * seg(t, tj + 0.5, tj + 1.8)], drop: { t0: L.T.h + tj + 0.1, ground: 0.07, vel: v3(0.6, 1.0, 0.8) } });
    const u = seg(G, 0, L.T.h + 7), w = seg(t, tj - 1.3, tj + 1.0); cam(L, HOOK_E.clone().add(v3(0.4 * u, 0.1 * u + 1.2 * w, 1.2 * u)), HOOK_T.clone().lerp(v3(-22, 7, 58), w), HOOK_F + 4 * w); life(L, G);
    return (L) => {
      const jp = L.project(K.crane.jibTipWorld()); if (jp) pop(L, 'CRASH!', Math.min(860, Math.max(240, jp[0] - 120)), Math.min(1300, Math.max(600, jp[1] - 260)), tj, t, '#ff8a3d', 110, 1.3);
      if (K.landAt) { const lp = L.project(K.landAt.pos); if (lp) pop(L, 'THUD!', Math.min(860, Math.max(220, lp[0])), Math.min(1300, lp[1] - 180), K_LAND - L.T.h, t, '#ffd23f', 84, 0.9); }
      const cp = L.project(K.crane.cjEndWorld()); leader(L, cp, 250, 560, 'NOTHING BACK HERE', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)) * (1 - seg(t, tj - 0.2, tj)), '#ff9a52', 44);
    };
  },
  s2(L, t, T) {   // side-on see-saw: pivot on the tower; the load pulls the long arm down; blocks drop onto the short arm one by one and it levels
    mode(L, 'day');
    const b0 = L.P('s2', 2, 0), b1 = L.P('s2', 2, 1);
    const nb = 5 * clamp((t - b0) / (b1 - b0)), droop = 0.05 * (1 - clamp(nb / 5)) + 0.02 * Math.sin(t * 2) * (1 - clamp(nb / 5));
    sideCrane({ d: 30, blocks: nb, droop, t, loadN: 2 });
    her(t, { pos: v3(-6, 0.07, -82), yaw: 3.1, expr: 'calm', react: { kind: 'lookUp', u: 1 }, look: [0, 0.3] });
    K.person.root.visible = false;
    const u = seg(t, 0, T); cam(L, SIDE_E.clone().add(v3(0, 0, 6 * u)), SIDE_T, SIDE_F); life(L, t);
    return (L) => {
      const ap = L.project(K.crane.head.localToWorld(v3(0, 1.2, 0))), jt = L.project(K.crane.jibTipWorld()), ce = L.project(K.crane.cj.localToWorld(v3(-CJ, 0, 0)));
      const a1 = seg(t, 0.1, 0.5); beam(L, ce, jt, 'rgba(255,255,255,0.55)', 10, a1 * 0.8); pivotTri(L, ap ? [ap[0], ap[1] + 6] : null, a1);
      L.text('A GIANT SEE-SAW', 540, 330, 80, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s2', 1, 0) - 0.2, L.P('s2', 1, 0))));
      const lp = L.project(K.load.g.position.clone()); arrowDown(L, lp, 110, '#ff8a3d', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3)), 'LOAD');
      const cp = L.project(K.crane.cjEndWorld()); arrowDown(L, cp, 120, '#7fd8ff', seg(t, b0, b0 + 0.4), 'BLOCKS');
      if (cp) for (let i = 0; i < 4; i++) pop(L, 'CLANK', cp[0] + 40, cp[1] - 140, b0 + (i + 0.5) * (b1 - b0) / 5 + 0.15, t, '#ffffff', 50, 0.5);
      L.text('BALANCED', 540, 330, 86, '#5fe08a', seg(t, L.P('s2', 3, 0.3), L.P('s2', 3, 0.6))); check(L, 540, 440, seg(t, L.P('s2', 3, 0.5), L.P('s2', 3, 0.8)));
    };
  },
  s3(L, t, T) {   // the further out, the harder it pulls: trolley runs out, the PULL gauge climbs; heavy near the tower vs ~10 t at 30 m
    mode(L, 'day');
    const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 1), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0);
    let d, n;
    if (t < p3) { d = lerp(8, 44, seg(t, p1, p2 + 0.2)); n = 1; }
    else if (t < p4) { d = lerp(44, 8, seg(t, p3, p3 + 0.8)); n = t > p3 + 0.85 ? 3 : 1; }
    else { d = lerp(8, 30, seg(t, p4, p4 + 1.2)); n = t > p4 + 0.2 ? 1 : 3; }
    sideCrane({ d, blocks: 5, t, loadN: n });
    K.person.root.visible = false;
    const moment = n * d / 30 * 0.8;   // one layer at 30 m sits on the red line
    const u = seg(t, 0, T); cam(L, v3(-22, 14, -70 + 4 * u), v3(-22, 38, 45), 46); life(L, t);
    return (L) => {
      gauge(L, moment, seg(t, 0.1, 0.4));
      L.text("HERE'S THE CATCH", 540, 330, 76, '#ffd23f', seg(t, 0.05, 0.25) * (1 - seg(t, p1 - 0.2, p1)));
      [10, 20, 30, 40].forEach((m, i) => { const q = L.project(K.crane.jib.localToWorld(v3(m, -0.4, 0))); if (q) { const a = seg(t, p1 + i * 0.35, p1 + i * 0.35 + 0.25); L.tag(`${m} m`, q[0], q[1] + 60, 34, '#ffffff', a); } });
      L.text('FURTHER = HARDER', 540, 330, 76, '#ff8a3d', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.3)) * (1 - seg(t, p3 - 0.2, p3)));
      L.text('HEAVIEST LOADS: CLOSE IN', 540, 330, 62, '#5fe08a', seg(t, p3 + 0.5, p3 + 0.8) * (1 - seg(t, p4 - 0.2, p4)));
      const lp = L.project(K.load.g.position.clone().add(v3(0, -4, 0)));
      if (t > p4 + 0.5 && lp) L.tag('≈10 t AT 30 m', Math.min(820, Math.max(260, lp[0])), Math.min(1320, lp[1] + 90), 54, '#ffd23f', seg(t, p4 + 0.5, p4 + 0.8));
      L.text('ONE TYPICAL CRANE', 540, 330, 66, '#ffffff', seg(t, p4, p4 + 0.3));
    };
  },
  s4(L, t, T) {   // load limiter: heavy load runs out, the gauge hits the red line, STOP, cab lamp red
    mode(L, 'day');
    const ts = L.P('s4', 1, 0.45), dStop = 0.82 * 30 / (0.8 * 2);
    const d = t < ts ? lerp(5, dStop, seg(t, 0.2, ts)) : dStop + 0.6 * Math.exp(-(t - ts) * 5) * Math.sin((t - ts) * 18);
    const lamp = t > ts ? (Math.sin((t - ts) * 12) > 0 ? 2.5 : 0.6) : 0;
    sideCrane({ d, blocks: 5, t, loadN: 2, lamp });
    her(t, { pos: v3(-30, 0.07, -82), yaw: 3.1, expr: 'calm' }); K.person.root.visible = false;
    const u = seg(t, 0, T); cam(L, v3(-10 + 3 * u, 26, -34), v3(-12, 44, 45), 44); life(L, t);
    return (L) => {
      gauge(L, t > ts ? 0.83 : Math.min(2 * d / 30 * 0.8, 0.83), 1, 'PULL ON THE TOWER');
      L.text('LOAD LIMITER', 540, 330, 84, '#ffffff', seg(t, 0.1, 0.35) * (1 - seg(t, ts - 0.2, ts)));
      L.text('STOP!', 540, 330, 120, '#ff5a4a', seg(t, ts, ts + 0.12));
      const tp = L.project(K.crane.trolleyWorld()); if (tp) pop(L, 'CLICK', tp[0], tp[1] - 110, ts, t, '#ffffff', 64, 0.7);
    };
  },
  s5(L, t, T) {   // WAIT WHAT: dusk, brake off, the top weathervanes with the wind; then locked broadside in a storm it shudders
    const tl = L.P('s5', 4, 0);
    const storm = t > tl - 0.1; mode(L, storm ? 'storm' : 'dusk');
    const tb = L.P('s5', 1, 0.6);
    // wind heading (world): swings round; with the brake off the jib trails downwind like a vane (lagging)
    const wind = 0.9 * Math.sin(t * 0.55) + 0.6 * seg(t, tb, tl);
    const free = t > tb && !storm;
    const slew = storm ? SIDE - 1.3 : free ? SIDE - 0.4 + 1.6 * seg(t, tb, tb + 2.6) + 0.15 * Math.sin(t * 1.3) : SIDE - 0.4;
    const sway = storm ? 0.012 * Math.sin(t * 9) * seg(t, tl, tl + 0.6) + 0.03 * seg(t, L.P('s5', 5, 0), T) : 0;
    K.crane.pose({ pos: C0, yaw: FALL, theta: 0, slew, droop: storm ? 0.02 * Math.sin(t * 7) : 0, d: 6, blocks: 5, sway, swayAx: storm ? 0.02 * Math.sin(t * 6) : 0 });
    K.load.hide(); K.person.root.visible = false;
    const u = seg(t, 0, T); cam(L, v3(30 - 8 * u, 6, -40), v3(-6, 40, 45), 56); life(L, t);
    return (L) => {
      L.tag('NIGHT · OUT OF SERVICE', 540, 330, 50, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, tb - 0.6, tb - 0.32)));
      L.text('BRAKE OFF', 540, 330, 92, '#5fe08a', seg(t, tb - 0.3, tb) * (1 - seg(t, L.P('s5', 2, 0.3) - 0.25, L.P('s5', 2, 0.3) - 0.02)));
      L.text('FREE TO SPIN', 540, 330, 86, '#7fd8ff', seg(t, L.P('s5', 2, 0.3), L.P('s5', 2, 0.6)) * (1 - seg(t, tl - 0.25, tl - 0.05)));
      windArrows(L, t, free ? 0.15 + 0.5 * Math.sin(t * 0.55) : 0.1, storm ? 0 : 0.7);
      if (storm) { windArrows(L, t, 0.05, 0.9, 'rgba(255,255,255,0.9)', 12, 900); L.text('BRAKE LOCKED', 540, 330, 84, '#ff5a4a', seg(t, tl, tl + 0.2));
        check(L, 540, 450, seg(t, L.P('s5', 5, 0.3), L.P('s5', 5, 0.6)), false); }
      const jt = L.project(K.crane.jibTipWorld()); if (jt && free) L.tag('WIND ➜', Math.min(860, Math.max(220, jt[0])), Math.min(1300, Math.max(560, jt[1] + 80)), 40, '#ffffff', seg(t, tb + 0.4, tb + 0.8) * (1 - seg(t, tl - 0.4, tl - 0.1)));
    };
  },
  s6(L, t, T) {   // callback: "No blocks: it tips" (fast replay) -> "With them: it stands" (same street, same lift, she sips, thumbs up) + logo slam
    const tw = L.P('s6', 2, 0) - 0.1;
    mode(L, 'day'); K.load.layers(2);
    if (t < tw) {
      const G = (K_GC - 2.2) + (t / tw) * 3.6; hookScene(L, G, t);
      her(t, { expr: 'shock', react: { kind: 'lookUp', u: 1 }, look: [0.55, 0.3] });
      cam(L, HOOK_E.clone().add(v3(0.3, 0.05, 0.8)), HOOK_T, HOOK_F); life(L, t);
      return (L) => { L.tag('NO BLOCKS', 540, 330, 64, '#ff5a4a', seg(t, 0, 0.15)); check(L, 540, 450, seg(t, 0.2, 0.4), false); };
    }
    const cr = K.crane, sw = 0.05 * Math.sin(t * 1.6);
    cr.pose({ pos: C0, yaw: FALL, theta: 0, slew: 0, droop: 0, d: 36, blocks: 5 });
    const top = cr.trolleyWorld(); const dir = v3(-0.906, 0, 0.423); K.load.place(top, top.clone().add(dir.multiplyScalar(Math.sin(sw) * 24)).add(v3(0, -24 * Math.cos(sw), 0)), 0.44, 0, sw * 0.6);
    const tu = L.P('s6', 3, 0.3);
    her(t, { expr: t > tu ? 'happy' : 'calm', yaw: 2.75, react: t > tu ? { kind: 'thumbsUp', u: seg(t, tu, tu + 0.5) } : { kind: 'lookUp', u: 0.6 }, look: [0.45, 0.25] });
    cam(L, HOOK_E.clone().add(v3(0.3, 0.05, 0.8)), HOOK_T, HOOK_F); life(L, t);
    return (L) => {
      L.tag('WITH BLOCKS', 540, 330, 64, '#5fe08a', seg(t, tw, tw + 0.15) * (1 - seg(t, L.P('s6', 4, 0) - 0.2, L.P('s6', 4, 0))));
      check(L, 540, 450, seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)) * (1 - seg(t, L.P('s6', 4, 0) - 0.2, L.P('s6', 4, 0))));
      const cp = L.project(cr.cjEndWorld()); leader(L, cp, 260, 600, 'BLOCKS', seg(t, tw + 0.2, tw + 0.5) * (1 - seg(t, L.P('s6', 4, 0) - 0.2, L.P('s6', 4, 0))), '#7fd8ff', 46);
      L.logoSlam(L.P('s6', 4, 0.5), t, 700, 700, 460);
    };
  },
  s7(L, t, T) {   // end card: close orbit on the counterweight blocks, they glow; comment ask; NEXT
    mode(L, 'day');
    const cr = K.crane; cr.pose({ pos: C0, yaw: FALL, theta: 0, slew: SIDE - 0.5, droop: 0, d: 14, blocks: 5 });
    K.load.hide(); K.person.root.visible = false;
    const pulse = 0.35 + 0.35 * Math.sin(t * 5);
    cr.blocks.forEach((b) => { b.material.emissive.setHex(0xffb040); b.material.emissiveIntensity = pulse * seg(t, 0.3, 0.8); });
    const c = cr.cjEndWorld(); const a = 0.9 + 0.35 * t / T;
    const E = c.clone().add(v3(Math.cos(a) * 15, -5, -Math.sin(a) * 15 - 4)); cam(L, E, c.clone().add(v3(0, 1.5, 0)), 50); life(L, t);
    return (L) => {
      const tn = L.P('s7', 4, 0), out = 1 - seg(t, tn - 0.25, tn - 0.02);
      L.text('HOW HEAVY?', 540, 330, 112, '#ffd23f', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.2)) * out);
      L.tag('COMMENT A NUMBER · TONNES', 540, 470, 46, '#ffffff', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * out);
      L.text('NEXT:', 540, 300, 72, '#ffffff', seg(t, tn, tn + 0.3));
      L.text('Why are cars built', 540, 400, 76, '#ffffff', seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.3)));
      L.text('to CRUMPLE?', 540, 495, 96, COL.accent, seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.3)));
    };
  },
};
