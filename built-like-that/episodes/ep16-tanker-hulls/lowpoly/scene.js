// ep16 low-poly: Why do oil tankers have two hulls?
// Hook ("what if", made clear by the script: "Imagine a tanker with just one steel skin"): a cold sound at dawn, shingle beach, a woman in a
// teal raincoat walks towards camera; behind her a single-hull tanker is already grinding over a reef at frame 0 (CRUNCH!), black oil bursts
// out of its side by ~0.5 s and a slick spreads; she spins round, hands on head (never hurt).
// Then: UNDERWATER under the keel (new device): the rock rips the bottom open, black oil plumes rise past a fish shoal -> NEXT MORNING: black
// waves lap the shingle at her boots, she steps back -> X-RAY CUTAWAY in the bay seen from a pier with her on it (new device): one wall of steel,
// oil right behind it, a rock tears it and the oil pours out -> a second hull drops in, same rock, only the gap floods, oil stays in -> REAL:
// Alaska, 24 March 1989, night, the single-hull Exxon Valdez (generic tanker, no markings) on Bligh Reef, slick spreading, 11 MILLION GALLONS
// counter (no people, no wildlife shown) -> the next year: US law, then worldwide, an old single hull sails off, a double hull sails in (day)
// -> side-by-side cutaways (single pours, double floods the gap) -> callback: same beach, sunny, the double-hull tanker scrapes the reef,
// only spray, thumbs up, logo slam -> end card: the gap glows, "how wide is the gap? comment a number in metres" (answer only in the YouTube
// description), NEXT cranes.
// Sources: episodes/ep16-tanker-hulls/sources.md. No on-screen disclaimer tags (owner 2026-12-22).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Gulls, Hills, Clouds, Sea, seaHeight, mountains, Debris, Boats } from '/engine/lowpoly/world.js';

// person (a different, unnamed person every episode): older woman, long grey hair, teal raincoat, dark-green trousers, wellies, scarf
export const PERSON = { seed: 1601, over: { hair: 'long', hairCol: 0xc9c4bc, beard: false, glasses: false, skin: 0xd9a27c, top: 'coat', topCol: 0x1f8a8a, inner: 0xe9d7b0,
  bottom: 'trousers', bottomCol: 0x34463a, shoeCol: 0x2f4a32, scarf: 0xd9583a, height: 1.64, build: 1.0 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25, epno: 16,
  extra: { h: 0.45, s1: 0.5, s2: 0.3, s3: 0.4, s4: 0.8, s5: 0.3, s6: 0.9, s7: 1.0 },
  music: { mood: 'tension' },
  hot: ['two', 'hulls?', 'one', 'steel', 'skin.', 'rips', 'pours', 'morning,', 'beach.', 'inside.', 'thin', 'wall', 'cargo.', 'tear', 'nothing', 'back.',
        'second', 'hull', 'gap', 'outer', 'stays', 'real.', 'alaska,', '1989.', 'single-hull', 'bligh', 'reef,', '11', 'million', 'gallons.', 'law.', 'world',
        'phased', 'out.', 'single', 'double', 'hit.', 'reason.', 'guess:', 'wide', 'number,', 'metres!', 'cranes', 'concrete', 'blocks.'],
  sfx: (L) => [
    ['h', 0.0, 'grind', 0.8], ['h', 0.02, 'crash', 0.55], ['h', 0.0, 'creak', 0.5], ['h', 0.45, 'splash', 0.6], ['h', 0.5, 'squelch', 0.5], ['h', 0.4, 'gush', 0.55], ['h', 1.0, 'horn', 0.35], ['h', 0.1, 'wind', 0.3],
    ['s1', 0.0, 'rumble', 0.5], ['s1', 0.15, 'grind', 0.55], ['s1', L.P('s1', 1, 0), 'creak', 0.5], ['s1', L.P('s1', 1, 0.6), 'gush', 0.6], ['s1', L.P('s1', 3, 0) - 0.1, 'whoosh', 0.35], ['s1', L.P('s1', 3, 0.3), 'spray', 0.3],
    ['s2', 0.0, 'whoosh', 0.35], ['s2', L.P('s2', 4, 0), 'grind', 0.55], ['s2', L.P('s2', 4, 0.3), 'crack', 0.5], ['s2', L.P('s2', 5, 0), 'gush', 0.55],
    ['s3', L.P('s3', 1, 0), 'clank', 0.6], ['s3', L.P('s3', 1, 0.5), 'thud', 0.45], ['s3', L.P('s3', 3, 0), 'grind', 0.55], ['s3', L.P('s3', 3, 0.4), 'crack', 0.45], ['s3', L.P('s3', 4, 0), 'splash', 0.35],
    ['s4', 0.0, 'wind', 0.4], ['s4', L.P('s4', 3, 0), 'grind', 0.5], ['s4', L.P('s4', 3, 0.5), 'rumble', 0.5], ['s4', L.P('s4', 4, 0), 'squelch', 0.35],
    ['s5', 0.0, 'whoosh', 0.35], ['s5', L.P('s5', 0, 0.3), 'clank', 0.5], ['s5', L.P('s5', 1, 0.6), 'clank', 0.5], ['s5', L.P('s5', 2, 0), 'horn', 0.35],
    ['s6', 0.0, 'whoosh', 0.3], ['s6', L.P('s6', 1, 0), 'grind', 0.5], ['s6', L.P('s6', 2, 0), 'gush', 0.5], ['s6', L.P('s6', 4, 0), 'grind', 0.5], ['s6', L.P('s6', 4, 0.4), 'splash', 0.3],
    ['s6', L.P('s6', 5, 0), 'grind', 0.45], ['s6', L.P('s6', 5, 0.2), 'spray', 0.4], ['s6', L.P('s6', 6, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'whoosh', 0.35], ['s7', L.P('s7', 4, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s4', 1, 'SOURCES: NOAA · History.com · Alaska DEC'],
  ['s5', 0, 'SOURCES: NOAA · IMO · Alaska DEC'],
  ['s3', 0, 'SOURCES: IMO · Transport Canada'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.04, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rod(parent, r, col, sides = 5) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, sides), col.isMaterial ? col : mat(col)); m.castShadow = true; parent.add(m); return m; }
function setRod(m, a, b) { const d = b.clone().sub(a); const Ln = d.length() || 0.001; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Ln, 1); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(Ln)); m.visible = true; }

// ---------- layout ----------
const RX = -15, RZ = 210;                      // reef (world, waterline)
const SEA_AMP = 0.25;
const beachY = (z) => (z > -30 ? -0.12 * (z + 3) : 3.24 + (-30 - z) * 0.12);   // waterline at z = -3; she stands 1.26 m above the sea (waves never reach her)
const PPOS = v3(3.2, beachY(-8.5), -8.5);      // her spot on the shingle
const PIERX = 60, PIER_END = 40, PIER_Y = 1.9; // pier from the beach out into the bay at x = 60
const CUTX = 50, CUTZ = 92;                    // x-ray cutaway ship: cut face at z = CUTZ, centre x = CUTX
const HEAD = 0.25;                             // hook tanker heading (rotation.y): bow towards camera-left

// ---------- TANKER kit (ep16): low-poly crude tanker, waterline at y = 0, bow along local +x. Red bottom, navy topsides, green deck with
// pipes, white accommodation block aft, funnel, bow mast, night lights. No names or company marks. ----------
class Tanker {
  constructor(parent, { Lh = 220, B = 36, F = 7, T = 12, top = 0x1f2c3d, bottom = 0x9c2a22, rust = false } = {}) {
    this.g = new THREE.Group(); parent.add(this.g); this.Lh = Lh; this.B = B; this.F = F; this.T = T;
    const b = B / 2, L2 = Lh / 2, sh = new THREE.Shape();
    sh.moveTo(-L2, -b + 4); sh.quadraticCurveTo(-L2, -b, -L2 + 4, -b); sh.lineTo(L2 - 36, -b); sh.quadraticCurveTo(L2 - 6, -b, L2, 0);
    sh.quadraticCurveTo(L2 - 6, b, L2 - 36, b); sh.lineTo(-L2 + 4, b); sh.quadraticCurveTo(-L2, b, -L2, b - 4); sh.closePath();
    const ex = (d) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g; };
    this.mTop = mat(top, { roughness: 0.6, metalness: 0.15 }); this.mBot = mat(bottom, { roughness: 0.7 });
    add(this.g, ex(T + 0.6), this.mBot, 0, -T, 0);
    add(this.g, ex(F - 0.6), this.mTop, 0, 0.6, 0);
    if (rust) for (let i = 0; i < 14; i++) add(this.g, new THREE.BoxGeometry(2 + hash(i, 1) * 4, 1 + hash(i, 2) * 3, 0.2), mat(0x7a4a2a), -L2 + 20 + i * 13, 2 + hash(i, 3) * 3, (i % 2 ? 1 : -1) * (b + 0.05));
    const dg = new THREE.ShapeGeometry(sh, 6); dg.rotateX(-Math.PI / 2); const deck = add(this.g, dg, mat(0x5a7a5c), 0, F + 0.05, 0); deck.scale.set(0.985, 1, 0.94);
    // deck pipes + catwalk + manifold
    const pm = mat(0xd9d4c8); [-3, -1.5, 0, 1.5, 3].forEach((z) => { const p = rod(this.g, 0.35, pm, 6); setRod(p, v3(-L2 + 34, F + 0.8, z), v3(L2 - 30, F + 0.8, z)); });
    add(this.g, new THREE.BoxGeometry(Lh - 70, 0.4, 2), mat(0xb8b2a4), -2, F + 2.4, 5);
    add(this.g, new THREE.BoxGeometry(4, 3, B - 8), mat(0xc84a32), 0, F + 1.5, 0);
    // accommodation block aft (white), bridge wings, windows, funnel
    const wm = mat(0xf1efe8), win = mat(0x22303e, { emissive: 0x000000 }); this.win = win;
    const ax = -L2 + 14;
    [[0, 22, 30, 6], [6, 20, 28, 5], [11, 18, 26, 5], [16, 16, 34, 4]].forEach(([y, w, d, h]) => add(this.g, new THREE.BoxGeometry(w, h, d), wm, ax, F + y + h / 2, 0));
    add(this.g, new THREE.BoxGeometry(16.2, 1.6, 34.2), win, ax + 0.2, F + 18, 0);
    for (let k = 0; k < 3; k++) add(this.g, new THREE.BoxGeometry(0.2, 1.2, 24), win, ax + 11.1, F + 2.5 + k * 5.2, 0);
    add(this.g, new THREE.BoxGeometry(7, 12, 8), mat(0xd9dcd8), ax - 9, F + 22, 0); add(this.g, new THREE.BoxGeometry(7.2, 2.4, 8.2), mat(0x1c1f23), ax - 9, F + 29, 0);
    const mast = rod(this.g, 0.4, 0xe0ddd5, 6); setRod(mast, v3(L2 - 18, F, 0), v3(L2 - 18, F + 14, 0));
    const rm = rod(this.g, 0.25, 0xe0ddd5, 5); setRod(rm, v3(ax + 4, F + 20, 0), v3(ax + 4, F + 30, 0));
    // night lights (mast heads, deck)
    this.lights = []; const lm = new THREE.MeshBasicMaterial({ color: 0xfff2c0 });
    [[L2 - 18, F + 14.4, 0], [ax + 4, F + 30.4, 0], [ax + 6, F + 18, 17.2], [ax + 6, F + 18, -17.2], [-20, F + 3, 0], [40, F + 3, 0]].forEach(([x, y, z]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.7, 6, 4), lm); s.position.set(x, y, z); this.g.add(s); this.lights.push(s); });
  }
  night(on) { this.lights.forEach((s) => (s.visible = on)); this.win.emissive.set(on ? 0x6a5a30 : 0x000000); }
  // (ep16) torn side plating: a jagged black hole at the waterline on the -z side, centred on local x = hx; grows with u (0 hidden)
  hole(u, hx = -64) {
    if (!this._hole) { const sh = new THREE.Shape(); const n = 14; sh.moveTo(-6, 0);
      for (let i = 0; i <= n; i++) sh.lineTo(-6 + 12 * i / n, 1.4 + 0.9 * Math.sin(i * 2.7) * (i % 2 ? 1 : 0.4));
      for (let i = n; i >= 0; i--) sh.lineTo(-6 + 12 * i / n, -1.3 - 0.6 * Math.sin(i * 1.9) * (i % 2 ? 0.5 : 1));
      this._hole = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0x0a0a0b, side: THREE.DoubleSide })); this._hole.rotation.y = Math.PI; this.g.add(this._hole);
      const rim = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: 0xb8bcc0, side: THREE.DoubleSide })); rim.scale.set(1.12, 1.35, 1); rim.position.z = 0.05; this._hole.add(rim); }   // torn bare-steel edge so the hole reads on a dark hull (orange read as fire)
    this._hole.visible = u > 0.01; this._hole.position.set(hx, 0.4, -this.B / 2 - 0.12); this._hole.scale.set(Math.max(0.01, u), 0.4 + 0.6 * u, 1);
  }
  // place by world position of the hull centre at the waterline, heading (rotation.y), small roll/pitch, t for bobbing
  place(p, head, t, { roll = 0, pitch = 0, bob = 1 } = {}) {
    this.g.position.set(p.x, bob * 0.25 * Math.sin(t * 0.9) + (p.y || 0), p.z); this.g.rotation.set(0, head, 0); this.g.rotateX(roll + bob * 0.004 * Math.sin(t * 0.7)); this.g.rotateZ(pitch);
  }
  toWorld(lp) { this.g.updateWorldMatrix(true, false); return this.g.localToWorld(lp.clone()); }
}

// ---------- CUTAWAY kit (ep16): a tanker sliced across, cut face towards -z, body running back along +z. Single or double hull, oil inside
// (level can drop), sea water that floods the gap, a reef rock that rises under the keel. Reusable for ship sections, tanks, pipes. ----------
function uPts(hw, yb, yt, r, n = 7) {   // U outline from top-left down round the bilges to top-right
  const p = [v3(-hw, yt, 0)];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (Math.PI / 2) * i / n; p.push(v3(-hw + r + Math.cos(a) * r, yb + r + Math.sin(a) * r, 0)); }
  for (let i = 0; i <= n; i++) { const a = 1.5 * Math.PI + (Math.PI / 2) * i / n; p.push(v3(hw - r + Math.cos(a) * r, yb + r + Math.sin(a) * r, 0)); }
  p.push(v3(hw, yt, 0)); return p;
}
function shapeOf(pts) { const s = new THREE.Shape(); s.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i].x, pts[i].y); s.closePath(); return s; }
function wallShape(hw, yb, yt, r, w) { return shapeOf([...uPts(hw, yb, yt, r), ...uPts(hw - w, yb + w, yt, Math.max(0.3, r - w)).reverse()]); }
const HW = 18, YB = -12, YT = 8, RB = 4, WO = 0.7, GAP = 2.2, WI = 0.6, OIL = 5;
const IHW = HW - WO - GAP, IYB = YB + WO + GAP, IRB = 1.8;
class Cutaway {
  constructor(parent, { Lc = 150, double = false } = {}) {
    this.g = new THREE.Group(); parent.add(this.g); this.double = double;
    const ex = (s, d = Lc) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 4 });
    const cutM = mat(0xff9a52, { emissive: 0x3a1a05 }), hullM = mat(0x1f2c3d, { roughness: 0.6 }), innerCut = mat(0x7fd8ff, { emissive: 0x0a3040 }), innerM = mat(0x8e98a2);
    this.outer = add(this.g, ex(wallShape(HW, YB, YT, RB, WO)), [cutM, hullM]);
    add(this.g, new THREE.BoxGeometry(HW * 2, 0.6, Lc), mat(0x5a7a5c), 0, YT + 0.3, Lc / 2);
    const pm = mat(0xd9d4c8); [-3, 0, 3].forEach((x) => { const p = rod(this.g, 0.35, pm, 6); setRod(p, v3(x, YT + 1, 0.5), v3(x, YT + 1, Lc - 25)); });
    // aft block at the far end so it reads as a ship
    add(this.g, new THREE.BoxGeometry(30, 22, 14), mat(0xf1efe8), 0, YT + 11, Lc - 10); add(this.g, new THREE.BoxGeometry(7, 12, 6), mat(0xd9dcd8), 0, YT + 26, Lc - 6);
    // inner hull (double): its own group so it can drop in
    this.inner = new THREE.Group(); this.g.add(this.inner);
    add(this.inner, ex(wallShape(IHW, IYB, YT, IRB, WI)), [innerCut, innerM]);
    this.inner.visible = double;
    // oil: fills whatever hull is innermost, bottom at the inside of the hull; scale.y lowers the level
    this.oilM = mat(0x0b0c0e, { roughness: 0.18, metalness: 0.5 });
    const mkOil = (hw, yb, r) => { const g = ex(shapeOf(uPts(hw, yb, OIL, r))); g.translate(0, -yb, 0); const m = add(this.g, g, this.oilM, 0, yb, 0); m.userData.yb = yb; return m; };
    this.oil1 = mkOil(HW - WO - 0.02, YB + WO + 0.02, RB - WO);
    this.oil2 = mkOil(IHW - WI - 0.02, IYB + WI + 0.02, IRB - WI > 0.3 ? IRB - WI : 0.3);
    // sea water flooding the gap (double): between outer and inner hull, up to the waterline
    const gs = shapeOf([...uPts(HW - WO - 0.02, YB + WO + 0.02, 0, RB - WO), ...uPts(IHW + 0.02, IYB - 0.02, 0, IRB).reverse()]);
    const gg = ex(gs, 40); gg.translate(0, -(YB + WO), 0);
    this.flood = add(this.g, gg, mat(0x3fa9d8, { transparent: true, opacity: 0.85, emissive: 0x0a2a3a }), 0, YB + WO, 0.05); this.flood.castShadow = false;
    // reef rock under the keel (rises to tear the bottom), a little in front of the cut face so it reads over it
    this.rock = new THREE.Group(); this.g.add(this.rock);
    const rm = mat(0x3e3a36, { roughness: 1 });
    [[0, 0, 0, 3.2, 1.6], [-3, -2.5, 1, 3.6, 1.1], [3.5, -3, 0.5, 3.4, 1.0], [0.5, -6, 1.5, 5, 1.2]].forEach(([x, y, z, s, sy]) => { const m = add(this.rock, new THREE.IcosahedronGeometry(s, 0), rm, x, y, z); m.scale.set(1, sy, 1); });
    const tip = add(this.rock, new THREE.ConeGeometry(1.6, 5, 5), rm, 0, 3.5, 0.3);
    this.rock.position.set(6, -40, -2.5);
  }
  // u: tear progress 0..1 (rock tip from below the keel up to its final height); lvl: oil level 0..1; fl: flood 0..1
  pose({ inner = this.double, innerDrop = 1, tear = 0, lvl = 1, fl = 0 } = {}) {
    this.inner.visible = inner; this.inner.position.y = (1 - ease(innerDrop)) * 30;
    const useInner = inner && innerDrop > 0.98;
    this.oil1.visible = !inner; this.oil2.visible = inner;
    const o = useInner || inner ? this.oil2 : this.oil1; o.scale.y = 0.08 + 0.92 * lvl; o.position.y = o.userData.yb + (inner ? (1 - ease(innerDrop)) * 30 : 0);
    this.rock.position.y = lerp(-20.5, -15.6, ease(tear));      // rock tip: y + 3.5 + 2.5 -> from -14.5 (below keel) to -9.6 (through the outer skin, short of the inner)
    this.flood.visible = inner && fl > 0.01; this.flood.scale.y = Math.max(0.01, fl);
  }
  tearPoint() { this.g.updateWorldMatrix(true, false); return this.g.localToWorld(v3(6, YB + 0.2, 0.2)); }
}

// ---------- OIL kit (ep16) ----------
// Slick: a faceted sheet on the sea; each triangle is shown once the spreading front (ragged, stretched towards the shore) has reached it.
class Slick {
  constructor(scene, { size = 900, segs = 110 } = {}) {
    const g = new THREE.PlaneGeometry(size, size, segs, segs).toNonIndexed(); g.rotateX(-Math.PI / 2);
    this.base = g.attributes.position.array.slice(); this.g = g;
    this.m = new THREE.Mesh(g, mat(0x1d1712, { roughness: 0.32, metalness: 0.25 })); this.m.receiveShadow = true; this.m.frustumCulled = false; scene.add(this.m);
    const nt = this.base.length / 9; this.cen = new Float32Array(nt * 2);
    for (let f = 0, k = 0; f < this.base.length; f += 9, k++) { this.cen[2 * k] = (this.base[f] + this.base[f + 3] + this.base[f + 6]) / 3; this.cen[2 * k + 1] = (this.base[f + 2] + this.base[f + 5] + this.base[f + 8]) / 3; }
  }
  // src: world point where the oil comes out; r: front radius (m); shore: stretch towards -z (0..1); at: world centre of the sheet
  update(t, src, r, { shore = 0.5, at = src, amp = SEA_AMP, lift = 0.12 } = {}) {
    this.m.position.set(at.x, 0, at.z); const p = this.g.attributes.position.array, b = this.base;
    for (let f = 0, k = 0; f < p.length; f += 9, k++) {
      const x = this.cen[2 * k] + at.x, z = this.cen[2 * k + 1] + at.z, dx = x - src.x, dz = z - src.z, d = Math.hypot(dx, dz), an = Math.atan2(dz, dx);
      const rag = 1 + 0.28 * Math.sin(3 * an + 1.3) + 0.18 * Math.sin(7 * an + 0.4) + 0.1 * Math.sin(13 * an + 2.1) + 0.12 * (hash(k, 3) - 0.5);
      const reach = r * rag * (1 + shore * Math.max(0, -dz / (d + 1e-3)));
      const on = d < reach;
      if (on) for (let v = 0; v < 9; v += 3) { const wx = b[f + v] + at.x, wz = b[f + v + 2] + at.z; p[f + v] = b[f + v]; p[f + v + 2] = b[f + v + 2]; p[f + v + 1] = seaHeight(wx, wz, t, amp) + lift; }
      else for (let v = 0; v < 9; v += 3) { p[f + v] = b[f]; p[f + v + 1] = -60; p[f + v + 2] = b[f + 2]; }   // degenerate (invisible, also under an x-ray sea)
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); this.m.visible = r > 0.5;
  }
  hide() { this.m.visible = false; }
}
// Blobs: glossy black globs (or bubbles / fish) on paths. emitters: { t0, t1, rate, life, path(u, i, tb) -> Vector3, size }
class Blobs {
  constructor(scene, n = 500, color = 0x0b0c0e, opts = {}) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat(color, { roughness: 0.15, metalness: 0.45, ...opts }), n); this.m.frustumCulled = false; scene.add(this.m);
    this.o = new THREE.Object3D(); this.em = [];
  }
  reset() { this.em = []; }
  emit(e) { this.em.push(e); }
  update(t) {
    let k = 0; const o = this.o;
    for (const e of this.em) {
      const N = Math.ceil((e.t1 - e.t0) * e.rate);
      for (let i = 0; i < N && k < this.n; i++) {
        const tb = e.t0 + i / e.rate, u = (t - tb) / e.life; if (u < 0 || u > 1) continue;
        o.position.copy(e.path(u, i, tb)); o.rotation.set(i, u * 3 + i, 0); o.scale.setScalar((e.size || 1) * (0.5 + 0.5 * hash(i, 9)) * (e.grow ? (0.4 + 1.2 * u) : (1 - 0.6 * u)) * (e.sy ? 1 : 1));
        if (e.flat) o.scale.y *= 0.35;
        o.updateMatrix(); this.m.setMatrixAt(k++, o.matrix);
      }
    }
    o.scale.set(0, 0, 0); o.updateMatrix(); for (; k < this.n; k++) this.m.setMatrixAt(k, o.matrix);
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------- the bay (a cold sound): shingle beach, pine headlands, mountains, reef with a beacon, pier ----------
function buildBay(G, L) {
  K.sea = new Sea(L.scene, { size: 2200, segs: 170, color: 0x3c6f86, deep: 0x1d3d55, foam: 0xe9f5f2, amp: SEA_AMP });
  // beach + hinterland (vertex coloured: shingle -> grass)
  const g = new THREE.PlaneGeometry(1500, 520, 150, 60).toNonIndexed(); g.rotateX(-Math.PI / 2); g.translate(0, 0, -240);
  const p = g.attributes.position.array, cols = new Float32Array(p.length), shingle = new THREE.Color(0x8f877a), wet = new THREE.Color(0x5f5a52), grass = new THREE.Color(0x5f7f45), tmp = new THREE.Color();
  for (let i = 0; i < p.length; i += 3) { const z = p[i + 2], x = p[i]; p[i + 1] = beachY(z) + (z < -40 ? 2.5 * Math.sin(x * 0.02) * clamp((-40 - z) / 80) + (hash(i, 1) - 0.5) * 1.2 * clamp((-40 - z) / 40) : (hash(Math.round(x * 3), Math.round(z * 3)) - 0.5) * 0.06); }
  for (let f = 0; f < p.length; f += 9) { const y = (p[f + 1] + p[f + 4] + p[f + 7]) / 3; if (y < 0.15) tmp.copy(wet); else if (y < 3.2) tmp.copy(shingle); else tmp.copy(grass); tmp.offsetHSL(0, 0, (hash(f, 2) - 0.5) * 0.05);
    for (let k = 0; k < 3; k++) { cols[f + 3 * k] = tmp.r; cols[f + 3 * k + 1] = tmp.g; cols[f + 3 * k + 2] = tmp.b; } }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  K.landM = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }); K.land = add(G, g, K.landM); K.land.castShadow = false;
  // pebbles + driftwood near her
  for (let i = 0; i < 70; i++) { const x = (hash(i, 4) - 0.5) * 60, z = -20 + hash(i, 5) * 11; add(G, new THREE.IcosahedronGeometry(0.12 + hash(i, 6) * 0.25, 0), mat([0x9a9488, 0x6f6a62, 0xb7b0a2][i % 3]), x, beachY(z) + 0.05, z); }
  const dw = rod(G, 0.18, 0x8a7560, 6); setRod(dw, v3(-6, beachY(-16) + 0.15, -16), v3(-2.5, beachY(-15) + 0.2, -15));
  // headlands either side of the sound, mountains all round
  K.hills = [new Hills(G, { x0: 240, x1: 900, z0: -150, z1: 760, height: 90, seed: 16, trees: 450, side: 1 }), new Hills(G, { x0: -900, x1: -260, z0: -150, z1: 760, height: 80, seed: 61, trees: 450, side: -1 })];
  mountains(G, { radius: 1500, n: 22, seed: 16, color: 0x5d6f80 });
  // reef: dark rocks breaking the surface + a beacon
  const rm = mat(0x35322f, { roughness: 1 });
  for (let i = 0; i < 9; i++) { const m = add(G, new THREE.IcosahedronGeometry(2 + hash(i, 1) * 3, 0), rm, RX - 14 + hash(i, 2) * 26, -1.6 + hash(i, 3) * 1.6, RZ + 10 + hash(i, 4) * 22); m.scale.y = 0.5; }
  const BX = RX + 34, BZ = RZ - 40; const bp = rod(G, 0.5, 0x1d1d1f, 6); setRod(bp, v3(BX, 0, BZ), v3(BX, 11, BZ)); add(G, new THREE.ConeGeometry(1.4, 2.4, 4), mat(0xc23b30), BX, 12.2, BZ); add(G, new THREE.BoxGeometry(2.6, 2, 2.6), mat(0xc23b30), BX, 4, BZ);
  for (let i = 0; i < 4; i++) add(G, new THREE.IcosahedronGeometry(1.5 + hash(i, 9) * 2, 0), rm, BX - 4 + hash(i, 8) * 8, -0.8, BZ - 3 + hash(i, 7) * 6).scale.y = 0.5;
  // underwater seabed + the reef pinnacle the hook tanker rides over
  const sb = new THREE.PlaneGeometry(700, 700, 40, 40); sb.rotateX(-Math.PI / 2); const q = sb.attributes.position.array; for (let i = 0; i < q.length; i += 3) q[i + 1] = -34 + (hash(i, 7) - 0.5) * 3; sb.computeVertexNormals();
  K.bed = add(G, sb, mat(0x8a8270), RX, 0, RZ); K.bed.castShadow = false;
  K.pinn = new THREE.Group(); G.add(K.pinn); [[0, -20, 0, 7, 2.2], [3, -27, 3, 9, 1.4], [-4, -16, 0, 4, 1.6], [0, -13.5, -1, 2.6, 1.3]].forEach(([x, y, z, s, sy]) => { const m = add(K.pinn, new THREE.IcosahedronGeometry(s, 0), rm, x, y, z); m.scale.y = sy; });
  // pier (wooden deck on posts) out to the x-ray cutaway
  const wood = mat(0x7a5f45), post = mat(0x4a3a2c);
  add(G, new THREE.BoxGeometry(4, 0.35, PIER_END + 14), wood, PIERX, PIER_Y, (PIER_END - 14) / 2);
  for (let z = -10; z <= PIER_END; z += 6) [-1.8, 1.8].forEach((dx) => add(G, new THREE.BoxGeometry(0.4, 8, 0.4), post, PIERX + dx, PIER_Y - 4, z));
  for (let z = -8; z <= PIER_END; z += 3) [-1.9, 1.9].forEach((dx) => add(G, new THREE.BoxGeometry(0.1, 1, 0.1), post, PIERX + dx, PIER_Y + 0.6, z));
  [-1.9, 1.9].forEach((dx) => { const r = rod(G, 0.05, 0x4a3a2c, 4); setRod(r, v3(PIERX + dx, PIER_Y + 1.1, -8), v3(PIERX + dx, PIER_Y + 1.1, PIER_END)); });
  K.clouds = new Clouds(G, { n: 12, y: 260, radius: 1100, seed: 16 });
  K.gulls = new Gulls(G, { n: 7, centre: v3(-20, 40, 140), radius: 90, seed: 16 });
  K.boats = new Boats(G, [{ x: 420, z: 520, heading: Math.PI, speed: 2.2, size: 1.3, color: 0xf1ede3, accent: 0x2f6f8a }]);
}

export function setup(L) {
  L.lights(v3(-0.5, 0.55, 0.7), 170); K = {}; L.camera.near = 0.1; L.camera.far = 7000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = {
    dawn: skyTex([[0, '#2c4a78'], [0.55, '#c98a8a'], [0.8, '#f2b47a'], [1, '#f6d6a8']]),
    day: skyTex([[0, '#3f7cc2'], [0.6, '#8fbde6'], [1, '#e8f1f4']]),
    night: skyTex([[0, '#05070d'], [0.7, '#0f1a2c'], [1, '#1d2a3c']]),
    under: skyTex([[0, '#0d3a4a'], [1, '#05161d']]),
  };
  L.scene.fog = new THREE.Fog(0xf2c9a0, 500, 3200);
  const G = new THREE.Group(); L.scene.add(G); K.G = G; buildBay(G, L);
  K.tk = new Tanker(L.scene, {}); K.tk2 = new Tanker(L.scene, { top: 0x2c5f4a, bottom: 0x8a2a22 }); K.tkOld = new Tanker(L.scene, { top: 0x3a3430, bottom: 0x7a2a22, rust: true });
  K.cut = new Cutaway(L.scene, { double: false }); K.cut2 = new Cutaway(L.scene, { double: true });
  K.slick = new Slick(L.scene, { size: 900, segs: 110 }); K.slick2 = new Slick(L.scene, { size: 260, segs: 60 });
  K.blobs = new Blobs(L.scene, 700); K.foam = new Blobs(L.scene, 260, 0xf2f6f6, { roughness: 0.5, metalness: 0 }); K.fish = new Blobs(L.scene, 40, 0xc9d3d8, { roughness: 0.3, metalness: 0.6 });
  K.debris = new Debris(L.scene, 40);
  const sp = personSpec(PERSON.seed, PERSON.over); K.person = new Person(G, { spec: sp });
  // black oil wash on the shingle (next morning): a ragged strip at the tide line
  const wg = new THREE.PlaneGeometry(220, 8, 110, 4).toNonIndexed(); wg.rotateX(-Math.PI / 2);
  const wp = wg.attributes.position.array; for (let i = 0; i < wp.length; i += 3) { const z = wp[i + 2] * 0.5 - 5.2 + (wp[i + 2] < -3 ? -1.5 * hash(Math.round(wp[i] * 2), 1) : 0); wp[i + 2] = z; wp[i + 1] = beachY(z) + 0.04 + 0.05 * hash(i, 4); }
  wg.computeVertexNormals(); K.wash = add(G, wg, mat(0x17120e, { roughness: 0.2, metalness: 0.5 }), 0, 0, 0); K.wash.castShadow = false;
}

// ---------- per-frame state ----------
function mode(L, m) {   // 'dawn' | 'day' | 'night' | 'under' | 'xray'
  const sky = m === 'xray' ? 'dawn' : m; L.scene.background = K.bg[sky];
  const F = { dawn: [0xf2c9a0, 500, 3200], day: [0xe8f1f4, 600, 3600], night: [0x15202e, 200, 2600], under: [0x2a7286, 10, 150], xray: [0xf2c9a0, 500, 3200] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { dawn: [0xffd9c0, 0x4a4f5a, 1.15, 0xffc08a, 2.0], day: [0xe6f0ff, 0x5a6a40, 1.25, 0xfff2dc, 2.3], night: [0x5a74a8, 0x1a2436, 1.0, 0xb4c8f0, 0.9],
    under: [0x8fd8e0, 0x5aaab8, 1.8, 0x9fe0e0, 1.0], xray: [0xffd9c0, 0x4a4f5a, 1.25, 0xffc08a, 2.0] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  const sm = K.sea.mesh.material, xr = m === 'xray' || m === 'under';
  sm.transparent = xr; sm.opacity = m === 'xray' ? 0.34 : m === 'under' ? 0.9 : 1; sm.side = m === 'under' ? THREE.DoubleSide : THREE.FrontSide; sm.depthWrite = !xr; sm.needsUpdate = true;
  K.sea.far.visible = !xr; K.bed.visible = m === 'under' || m === 'xray'; K.pinn.visible = m === 'under';
  K.landM.color.set(m === 'night' ? 0x9aa4b4 : 0xffffff); K.cut2.flood.material.emissive.setHex(0x0a2a3a); K.bed.material.color.set(m === 'xray' ? 0x2a5a66 : 0x8a8270);
  K.tk.g.visible = false; K.tk2.g.visible = false; K.tkOld.g.visible = false; K.tk.night(m === 'night'); K.tk.hole(0); K.tk2.hole(0);
  K.cut.g.visible = false; K.cut2.g.visible = false; K.slick.hide(); K.slick2.hide(); K.wash.visible = false;
  K.blobs.reset(); K.blobs.update(-99); K.foam.reset(); K.foam.update(-99); K.fish.reset(); K.fish.update(-99); K.debris.reset(); K.debris.update(-99);
  K.person.root.visible = m !== 'night' && m !== 'under'; K.gulls.visible = m === 'dawn' || m === 'day' || m === 'xray'; K.clouds.visible = m !== 'under'; K.boats.visible = m === 'dawn' || m === 'day';
}
function cam(L, E, T, fov = 50) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.5, 0.55, 0.7).multiplyScalar(300)); }
function life(L, t) { K.sea.update(t, SEA_AMP, L.camera); K.clouds.update(t); K.gulls.update(t, L.camera); K.hills.forEach((h) => h.update(t, 0.5)); K.boats.update(t, SEA_AMP); }
function her(t, st = {}) { const p = K.person; p.update(t, { pos: st.pos || PPOS, yaw: st.yaw ?? Math.PI, ...st }); return p; }

// hook tanker: slides along its heading and stops with its side on the reef; the gash point (local) sits on the reef at rest
const GX = -60, GASH = v3(GX, -1, -18.2);   // gash near the stern so the white block shares the frame
function hookShip(t, tk = K.tk, { tStop = 1.25, v0 = 4.5, head = HEAD, list = 0.03 } = {}) {
  const bow = v3(Math.cos(head), 0, -Math.sin(head));
  const rest = v3(RX, 0, RZ).sub(GASH.clone().applyAxisAngle(v3(0, 1, 0), head)); rest.y = 0;
  const rem = t < tStop ? v0 * (tStop - t) * (tStop - t) / (2 * tStop) : 0;
  const pos = rest.clone().addScaledVector(bow, -rem);
  const jolt = t < tStop + 0.4 ? 0.006 * Math.sin(t * 31) * (1 - seg(t, tStop, tStop + 0.4)) : 0;
  tk.g.visible = true; tk.place(pos, head, t, { roll: list * seg(t, 0, tStop) + jolt, pitch: 0.008 * seg(t, 0, tStop) });
  return { pos, bow, rem };
}

// ---------- 2D overlay helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do oil tankers', 540, 245, 84, '#ffffff', a); L.text('have TWO HULLS?', 540, 372, 112, COL.accent, a); }
function card(L, l1, l2, a, y = 330) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * 0.9; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(110, y - 80, 860, 190, 26); c.fill(); c.restore();
  L.text(l1, 540, y, 62, '#ffd23f', a, 'center', 'Space Grotesk', 0); L.text(l2, 540, y + 78, 44, '#ffffff', a, 'center', 'Space Grotesk', 0); }
function leader(L, p, x, y, s, a, col = '#ffffff', size = 44) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y + 14); c.stroke(); c.restore(); L.tag(s, x, y, size, col, a); }
function check(L, x, y, a, ok = true) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = ok ? '#5fe08a' : '#ff5a4a'; c.beginPath();
  if (ok) { c.moveTo(x - 34, y); c.lineTo(x - 8, y + 28); c.lineTo(x + 40, y - 30); } else { c.moveTo(x - 30, y - 30); c.lineTo(x + 30, y + 30); c.moveTo(x + 30, y - 30); c.lineTo(x - 30, y + 30); } c.stroke(); c.restore(); }

// oil gushing out of a tear: globs jet out, fall to the water and spread
function gush(src, dir, t0, t1, rate = 40, size = 1.6, spread = 9) {
  K.blobs.emit({ t0, t1, rate, life: 1.6, size, path: (u, i) => { const a = (hash(i, 1) - 0.5) * 1.2, sp = spread * (0.6 + 0.6 * hash(i, 2)), d = dir.clone().applyAxisAngle(v3(0, 1, 0), a);
    const y = Math.max(0.15, src.y + 4 * u * 1.6 * (0.5 + hash(i, 3)) - 4.9 * (u * 1.6) * (u * 1.6)); return src.clone().addScaledVector(d, sp * u * 1.6).setY(y); } });
}

// ---------- scenes ----------
const HOOK_E = v3(3.0, 2.0, -15.5), HOOK_T = v3(-14, 6, 210), HOOK_F = 50;   // framed with proj: gash centre, her on the right third
export const SCENES = {
  h(L, t, T) {   // HOOK: single-hull tanker already grinding over the reef at frame 0, oil bursts out of the side, slick spreads; she spins round
    mode(L, 'dawn');
    hookShip(t);
    const gw = v3(RX, 0.2, RZ), out = v3(-Math.sin(HEAD), 0, -Math.cos(HEAD));
    K.foam.emit({ t0: -1, t1: 1.4, rate: 60, life: 0.9, size: 2.4, path: (u, i) => gw.clone().add(v3((hash(i, 1) - 0.5) * 24, 5 * u * (0.5 + hash(i, 2)) - 4 * u * u, -6 * u * hash(i, 3))) });
    gush(gw.clone().add(out.clone().multiplyScalar(1.5)).setY(1.5), out, 0.25, T, 70, 5.0, 24);
    K.blobs.update(t); K.foam.update(t);
    K.slick.update(t, v3(RX - 6, 0, RZ - 6), 8 + 95 * clamp((t - 0.3) / (T + 0.5)), { shore: 0.6, at: v3(RX, 0, RZ - 120) });
    const r1 = 0.35, r2 = 1.05;
    her(t, { expr: 'shock', yaw: Math.PI - 0.5 * seg(t, r2 - 0.2, r2 + 0.6), react: { kind: 'handsHead', u: 0.55 + 0.45 * seg(t, 0, 0.45) }, look: [-0.8 * seg(t, 0.4, r2 + 0.3), 0.05] });
    K.tk.hole(seg(t, 0.15, 0.6));
    const u = seg(t, 0, T); cam(L, HOOK_E.clone().add(v3(0.2 * u, 0, 0.9 * u)), HOOK_T.clone().add(v3(0, -2 * u, 0)), HOOK_F); life(L, t);
    return (L) => {
      title(L);
      const q = L.project(gw); const qx = q ? Math.min(860, Math.max(220, q[0])) : 540, qy = q ? Math.max(600, q[1] - 170) : 640;
      pop(L, 'CRUNCH!', qx, qy, 0.0, t, '#ffd23f', 96, 0.8);
      pop(L, 'OIL!', qx + 40, qy + 20, 0.75, t, '#ff8a3d', 104, 1.3);
    };
  },
  s1(L, t, T) {   // A: close on the hull at the reef: the rock rips the side open, oil pours out, the slick rolls towards us. B: next morning, black wash at her boots
    const tB = L.P('s1', 3, 0) - 0.15;
    if (t < tB) {
      mode(L, 'dawn');
      const tr = L.P('s1', 1, 0), tk = K.tk; hookShip(1.25 + clamp(t - tr) * 0.0 + (t < tr ? -0.9 + 0.9 * t / tr : 0), tk);   // the last metres of the slide, stopping on "rips"
      tk.hole(seg(t, tr - 0.1, tr + 0.5));
      const out = v3(-Math.sin(HEAD), 0, -Math.cos(HEAD)), bow = v3(Math.cos(HEAD), 0, -Math.sin(HEAD)), hc = tk.toWorld(v3(GX - 4, 0.2, -18.4));
      gush(hc.clone().addScaledVector(out, 0.5), out, tr + 0.3, T, 40, 1.4, 16);
      K.foam.emit({ t0: -1, t1: tr + 0.4, rate: 50, life: 0.8, size: 1.1, path: (u, i) => v3(RX, 0.2, RZ).add(v3((hash(i, 1) - 0.5) * 12, 4 * u * (0.5 + hash(i, 2)) - 4 * u * u, -5 * u * hash(i, 3))) });
      K.blobs.update(t); K.foam.update(t);
      K.slick.update(t, hc.clone().addScaledVector(out, 2), 4 + 60 * seg(t, tr + 0.4, tB + 1.5), { shore: 0.9, at: hc.clone().addScaledVector(out, 120) });
      const u = seg(t, 0, tB); const E = hc.clone().addScaledVector(out, lerp(46, 36, u)).addScaledVector(bow, lerp(16, 12, u)).setY(lerp(5, 4, u)), Tg = hc.clone().addScaledVector(bow, -3).setY(3);
      cam(L, E, Tg, 52); life(L, t);
      return (L) => {
        const kp = L.project(tk.toWorld(v3(GX - 14, 3, -18.2)));
        leader(L, kp, 300, 560, 'ONE STEEL SKIN', seg(t, L.P('s1', 0, 0.3), L.P('s1', 0, 0.7)) * (1 - seg(t, tr - 0.1, tr + 0.1)), '#ffffff', 46);
        const hp = L.project(hc); if (hp) pop(L, 'RIIIP!', Math.min(820, Math.max(260, hp[0])), hp[1] - 220, tr, t, '#ff8a3d', 104, 1.0);
        const op = L.project(hc.clone().addScaledVector(out, 8)); leader(L, op, 760, 560, 'OIL', seg(t, L.P('s1', 2, 0.2), L.P('s1', 2, 0.5)), '#ffd23f', 60);
      };
    }
    mode(L, 'dawn'); const u = seg(t, tB, T);
    hookShip(9, K.tk);
    K.slick.update(t, v3(RX - 6, 0, RZ - 6), 520, { shore: 0.6, at: v3(0, 0, 60) });
    K.wash.visible = true; K.wash.position.z = 0.6 * Math.sin(t * 1.4); K.wash.position.y = -0.12 * K.wash.position.z + 0.08;
    // black globs on the shingle + rolling in on the wash
    K.blobs.emit({ t0: -9, t1: 0, rate: 4, life: 99, size: 0.22, flat: true, path: (u2, i) => v3((hash(i, 1) - 0.5) * 30, beachY(-7.5 - hash(i, 2) * 3) + 0.05, -7.5 - hash(i, 2) * 3) });
    K.blobs.update(t);
    const tb2 = tB + 0.5;
    her(t, { expr: 'worried', yaw: 0.6, react: { kind: 'jumpBack', u: seg(t, tb2, tb2 + 0.9) }, look: [0.1, 0.45 - 0.2 * seg(t, tb2 + 0.9, T)], pos: v3(0.5, beachY(-9.4), -9.4) });
    cam(L, v3(6.5 - 0.6 * u, 1.9, -6.4 - 0.3 * u), v3(0.2, 0.9, -9.2), 52); life(L, t);
    return (L) => {
      L.tag('NEXT MORNING', 540, 330, 52, '#ffffff', seg(t, tB + 0.05, tB + 0.3) * (1 - seg(t, T - 0.5, T - 0.2)));
    };
  },
  s2(L, t, T) {   // x-ray cutaway from the pier: one wall of steel, oil right behind it; the rock tears it and the oil pours out
    mode(L, 'xray');
    const C = K.cut; C.g.visible = true; C.g.position.set(CUTX, 0.15 * Math.sin(t * 0.8), CUTZ);
    const t0 = L.P('s2', 4, 0), tear = seg(t, t0, t0 + 0.7), leak = seg(t, t0 + 0.5, T + 3);
    C.pose({ inner: false, tear, lvl: 1 - 0.45 * leak });
    const tp = C.tearPoint();
    if (t > t0 + 0.4) {
      [-1, 1].forEach((sd) => K.blobs.emit({ t0: t0 + 0.4, t1: T, rate: 16, life: 2.6, size: 1.9, grow: true, path: (u, i) => {
        const x = lerp(tp.x, CUTX + sd * (HW + 3 + 4 * hash(i, 1)), clamp(u * 2.2)), y = u < 0.45 ? lerp(tp.y, -12, u / 0.45) : lerp(-12, 0.3, clamp((u - 0.45) / 0.4));
        return v3(x + sd * 6 * clamp((u - 0.85) / 0.15), y, tp.z - 1 - 3 * hash(i, 2)); } }));
      K.slick2.update(t, v3(CUTX, 0, CUTZ - 2), 30 * seg(t, t0 + 1.2, T + 2), { shore: 0.3, at: v3(CUTX, 0, CUTZ) });
    }
    K.blobs.update(t);
    her(t, { pos: v3(PIERX - 1.6, PIER_Y + 0.18, PIER_END - 7), yaw: -0.12, expr: t > t0 + 0.5 ? 'worried' : 'calm', react: t > t0 + 0.5 ? { kind: 'handsHead', u: seg(t, t0 + 0.5, t0 + 1), prev: { kind: 'point', u: 1 } } : { kind: 'point', u: seg(t, 0.4, 1.0) }, look: [0, 0.1] });
    const u = seg(t, 0, T); cam(L, v3(PIERX - 3.1 - 0.3 * u, 3.6, PIER_END - 17 + 0.8 * u), v3(CUTX + 1.5, -2, CUTZ), 62); life(L, t);
    return (L) => {
      L.text('LOOK INSIDE', 540, 330, 84, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s2', 1, 0) - 0.15, L.P('s2', 1, 0))));
      const wp = L.project(C.g.localToWorld(v3(-HW + 0.3, -6, 0))); leader(L, wp, 250, 520, 'ONE WALL OF STEEL', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.4)) * (1 - seg(t, t0 - 0.2, t0)), '#ff9a52', 44);
      const op = L.project(C.g.localToWorld(v3(4, 0, 0))); leader(L, op, 760, 470, 'OIL', seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.4)) * (1 - seg(t, t0 - 0.2, t0)), '#ffd23f', 60);
      const q = L.project(tp); if (q) pop(L, 'RIP!', q[0], q[1] + 130, t0 + 0.3, t, '#ff8a3d', 96, 0.9);
      L.text('NOTHING HOLDS IT BACK', 540, 330, 64, '#ff5a4a', seg(t, L.P('s2', 5, 0.1), L.P('s2', 5, 0.4)));
    };
  },
  s3(L, t, T) {   // a second hull drops in; the same rock tears only the outer skin, the gap floods, the oil stays in
    mode(L, 'xray');
    const C = K.cut2; C.g.visible = true; C.g.position.set(CUTX, 0.15 * Math.sin(t * 0.8), CUTZ);
    const d0 = L.P('s3', 1, 0), d1 = d0 + 0.9, t0 = L.P('s3', 3, 0), tear = seg(t, t0, t0 + 0.7), fl = seg(t, t0 + 0.5, t0 + 2.2);
    C.pose({ inner: true, innerDrop: seg(t, d0, d1), tear, lvl: 1, fl });
    her(t, { pos: v3(PIERX - 1.6, PIER_Y + 0.18, PIER_END - 7), yaw: -0.12, expr: t > L.P('s3', 5, 0) ? 'happy' : 'calm', react: t > L.P('s3', 5, 0) ? { kind: 'thumbsUp', u: seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.5)), prev: { kind: 'point', u: 1 } } : { kind: 'point', u: 1 }, look: [0, 0.1] });
    const u = seg(t, 0, T); cam(L, v3(PIERX - 3.1 - 0.2 * u, 3.6, PIER_END - 16.6 + 0.5 * u), v3(CUTX + 1.5, -2, CUTZ), 62); life(L, t);
    return (L) => {
      const ip = L.project(C.g.localToWorld(v3(-IHW + 0.3, -4, 0))); leader(L, ip, 250, 520, 'SECOND HULL', seg(t, d1 - 0.2, d1 + 0.2) * (1 - seg(t, L.P('s3', 2, 0) - 0.2, L.P('s3', 2, 0))), '#7fd8ff', 50);
      const gp = L.project(C.g.localToWorld(v3(HW - WO - GAP / 2, -6, 0))); leader(L, gp, 800, 560, 'GAP', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.4)) * (1 - seg(t, t0 - 0.2, t0)), '#ffd23f', 60);
      const tp = L.project(C.tearPoint()); if (tp) pop(L, 'RIP!', tp[0], tp[1] + 130, t0 + 0.3, t, '#ff8a3d', 96, 0.9);
      L.text('OIL STAYS IN', 540, 330, 86, '#5fe08a', seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)));
      check(L, 540, 450, seg(t, L.P('s3', 5, 0.3), L.P('s3', 5, 0.6)));
    };
  },
  s4(L, t, T) {   // REAL: Alaska, 24 March 1989, just after midnight: a single-hull tanker on the reef, slick spreading (no people, no wildlife)
    mode(L, 'night');
    hookShip(9, K.tk, { head: 0.9 }); K.tk.g.position.y -= 0.6; K.tk.night(true);
    K.slick.update(t, v3(RX - 4, 0, RZ - 4), 40 + 260 * seg(t, L.P('s4', 3, 0), T + 4), { shore: 0.15, at: v3(RX, 0, RZ) });
    const u = seg(t, 0, T); const a = -2.3 + 0.35 * u;
    cam(L, v3(RX + Math.cos(a) * lerp(260, 320, u), lerp(150, 230, u), RZ + Math.sin(a) * lerp(260, 320, u)), v3(RX + 10, 0, RZ + 10), 50); life(L, t);
    return (L) => {
      L.text("IT'S REAL.", 540, 360, 92, '#ffd23f', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s4', 1, 0) - 0.15, L.P('s4', 1, 0))));
      card(L, 'ALASKA · 24 MARCH 1989', 'Prince William Sound, at night', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.4)) * (1 - seg(t, L.P('s4', 3, 0) - 0.2, L.P('s4', 3, 0.1))), 340);
      const sp = L.project(K.tk.toWorld(v3(40, 12, 0))); leader(L, sp, 300, 560, 'SINGLE HULL', seg(t, L.P('s4', 3, 0.1), L.P('s4', 3, 0.35)) * (1 - seg(t, L.P('s4', 4, 0) - 0.2, L.P('s4', 4, 0))), '#ffffff', 46);
      const rp = L.project(v3(RX + 4, 0, RZ + 26)); leader(L, rp, 780, 700, 'BLIGH REEF', seg(t, L.P('s4', 3, 0.5), L.P('s4', 3, 0.8)) * (1 - seg(t, L.P('s4', 4, 0) - 0.2, L.P('s4', 4, 0))), '#ffd23f', 44);
      const ca = seg(t, L.P('s4', 4, 0), L.P('s4', 4, 0.3));
      if (ca > 0) { const k = 1 + 0.35 * (1 - ease(clamp((t - L.P('s4', 4, 0)) / 0.18))); L.text('11 MILLION', 540, 330, 108 * k, '#ff8a3d', ca); L.text('GALLONS OF OIL', 540, 420, 62, '#ffffff', ca); }
    };
  },
  s5(L, t, T) {   // the next year: US law, then the world: an old single hull sails off, a double hull sails in (day, same beach)
    mode(L, 'day');
    const u = seg(t, 0, T);
    K.tk2.g.visible = true; K.tk2.place(v3(-40 - 8 * t, 0, 260), Math.PI, t);   // the new double-hull tanker sails past, bow first (towards -x)
    her(t, { expr: 'happy', yaw: Math.PI - 0.35, look: [-0.5, 0.1] });
    cam(L, HOOK_E.clone().add(v3(0.3 * u, 0, 0.6 * u)), HOOK_T.clone().add(v3(15, 4, 0)), 50); life(L, t);
    return (L) => {
      L.stamp('1990 · US LAW', 540, 330, '#ffd23f', seg(t, L.P('s5', 0, 0.3), L.P('s5', 0, 0.6)) * (1 - seg(t, L.P('s5', 2, 0) - 0.2, L.P('s5', 2, 0))), 72);
      L.text('DOUBLE HULLS', 540, 440, 84, '#5fe08a', seg(t, L.P('s5', 1, 0.2), L.P('s5', 1, 0.5)) * (1 - seg(t, L.P('s5', 2, 0) - 0.2, L.P('s5', 2, 0))));
      L.stamp('WORLDWIDE', 540, 330, '#6fd3ff', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.4)), 72);
      L.text('SINGLE HULLS', 540, 450, 76, '#ffffff', seg(t, L.P('s5', 3, 0.1), L.P('s5', 3, 0.35)));
      if (t > L.P('s5', 3, 0.55)) L.stamp('PHASED OUT', 540, 560, '#ff5a4a', seg(t, L.P('s5', 3, 0.55), L.P('s5', 3, 0.8)), 72);
      const np = L.project(K.tk2.toWorld(v3(0, 16, 0))); leader(L, np, 760, 720, 'NEW: DOUBLE HULL', seg(t, L.P('s5', 1, 0.3), L.P('s5', 1, 0.6)) * (1 - seg(t, L.P('s5', 3, 0) - 0.2, L.P('s5', 3, 0))), '#5fe08a', 40);
    };
  },
  s6(L, t, T) {   // side by side (single pours, double floods the gap) -> callback: same beach, sunny, the double-hull tanker scrapes the reef: spray only
    const tc = L.P('s6', 5, 0) - 0.1;
    if (t < tc) {
      mode(L, 'xray');
      const ta = L.P('s6', 1, 0), tb = L.P('s6', 4, 0), sw = L.P('s6', 3, 0) - 0.1, dbl = t >= sw, C = dbl ? K.cut2 : K.cut;
      C.g.visible = true; C.g.position.set(CUTX, 0.15 * Math.sin(t * 0.8), CUTZ);
      if (!dbl) C.pose({ inner: false, tear: seg(t, ta, ta + 0.5), lvl: 1 - 0.45 * seg(t, ta + 0.4, ta + 4) }); else C.pose({ inner: true, tear: seg(t, tb, tb + 0.5), fl: seg(t, tb + 0.3, tb + 1.4) });
      const tp = C.tearPoint();
      if (!dbl) [-1, 1].forEach((sd) => K.blobs.emit({ t0: ta + 0.3, t1: T, rate: 18, life: 2.2, size: 1.9, grow: true, path: (u, i) => {
        const x = lerp(tp.x, CUTX + sd * (HW + 3 + 4 * hash(i, 1)), clamp(u * 2.2)), y = u < 0.45 ? lerp(tp.y, -12, u / 0.45) : lerp(-12, 0.3, clamp((u - 0.45) / 0.4));
        return v3(x, y, tp.z - 1 - 3 * hash(i, 2)); } }));
      K.blobs.update(t);
      her(t, { pos: v3(PIERX - 1.6, PIER_Y + 0.18, PIER_END - 7), yaw: -0.12, expr: dbl ? 'happy' : 'worried', react: { kind: 'point', u: 1 }, look: [0, 0.1] });
      const u = seg(t, 0, tc); cam(L, v3(PIERX - 3.1 - 0.3 * u, 3.6, PIER_END - 17 + 0.8 * u), v3(CUTX + 1.5, -2, CUTZ), 62); life(L, t);
      return (L) => {
        L.tag(dbl ? 'DOUBLE HULL' : 'SINGLE HULL', 540, 330, 64, dbl ? '#5fe08a' : '#ff5a4a', seg(t, dbl ? sw : 0, (dbl ? sw : 0) + 0.25));
        const q = L.project(tp); if (q) pop(L, 'RIP!', q[0], q[1] + 130, (dbl ? tb : ta) + 0.25, t, '#ff8a3d', 90, 0.8);
        if (!dbl) check(L, 540, 470, seg(t, L.P('s6', 2, 0.2), L.P('s6', 2, 0.5)), false); else check(L, 540, 470, seg(t, tb + 0.8, tb + 1.1), true);
      };
    }
    mode(L, 'day');
    const tt = t - tc + 0.1;   // the double-hull tanker grinds to a stop on the same reef: white spray, no oil
    hookShip(tt, K.tk2);
    K.foam.emit({ t0: 0, t1: 1.3, rate: 70, life: 0.9, size: 1.4, path: (u, i) => v3(RX, 0.2, RZ).add(v3((hash(i, 1) - 0.5) * 14, 5 * u * (0.5 + hash(i, 2)) - 4 * u * u, -6 * u * hash(i, 3))) });
    K.foam.update(tt);
    const tu = tc + 1.0;
    her(t, { expr: t > tu ? 'happy' : 'calm', yaw: Math.PI + 0.35, react: t > tu ? { kind: 'thumbsUp', u: seg(t, tu, tu + 0.45) } : null, look: [0.4 * (1 - seg(t, tu - 0.3, tu)), 0.05] });
    const u = seg(t, tc, T); cam(L, HOOK_E.clone().add(v3(0.2 * u, 0, 0.9 * u)), HOOK_T, HOOK_F); life(L, t);
    return (L) => {
      const q = L.project(v3(RX, 1, RZ)); if (q) pop(L, 'SCRAPE...', Math.min(820, Math.max(260, q[0])), Math.max(600, q[1] - 170), tc + 0.1, t, '#ffffff', 80, 1.0);
      if (q) L.text('NO OIL', Math.min(820, Math.max(260, q[0])), Math.max(600, q[1] - 170), 84, '#5fe08a', seg(t, tc + 1.1, tc + 1.4) * (1 - seg(t, L.P('s6', 6, 0.3), L.P('s6', 6, 0.45))));
      L.logoSlam(L.P('s6', 6, 0.5), t, 700, 600, 420);
    };
  },
  s7(L, t, T) {   // end card: the gap glows; "how wide is the gap?" (answer only in the YouTube description); NEXT cranes
    mode(L, 'xray');
    const C = K.cut2; C.g.visible = true; C.g.position.set(CUTX, 0.15 * Math.sin(t * 0.8), CUTZ); C.pose({ inner: true, fl: seg(t, 0.2, 0.9) });
    C.flood.material.emissive.setRGB(0.25 + 0.2 * Math.sin(t * 5), 0.2 + 0.15 * Math.sin(t * 5), 0.02);   // the gap glows and pulses
    her(t, { pos: v3(PIERX - 1.6, PIER_Y + 0.18, PIER_END - 7), yaw: -0.12, expr: 'happy', react: { kind: 'point', u: 1 }, look: [0, 0.1] });
    const u = ease(clamp(t / (L.P('s7', 4, 0) - 0.3))), u2 = seg(t, L.P('s7', 4, 0), T);   // push in on the gap, ease back out for NEXT
    const w = u * (1 - u2 * 0.6);
    cam(L, v3(lerp(CUTX + 2, CUTX + 13, w), lerp(5, 0.5, w), lerp(CUTZ - 78, CUTZ - 26, w)), v3(lerp(CUTX + 1.5, CUTX + 15, w), lerp(-3, -5, w), CUTZ), 50); life(L, t);
    return (L) => {
      const n1 = L.P('s7', 4, 0);
      // bracket across the gap on the right side
      const a = L.project(C.g.localToWorld(v3(HW - WO, -5, 0))), b = L.project(C.g.localToWorld(v3(IHW, -5, 0))), ga = seg(t, 0.2, 0.6) * (1 - seg(t, n1 - 0.2, n1));
      if (a && b && ga > 0) { L.arrow(b[0], b[1], a[0], a[1], '#ffd23f', ga, 12); L.arrow(a[0], a[1], b[0], b[1], '#ffd23f', ga, 12); L.text('?', (a[0] + b[0]) / 2, a[1] - 90, 150 + 20 * Math.sin(t * 6), '#ffd23f', ga); }
      L.text('HOW WIDE IS THE GAP?', 540, 330, 74, '#ffd23f', seg(t, 0.1, 0.4) * (1 - seg(t, n1 - 0.2, n1)));
      L.stamp('COMMENT A NUMBER (METRES)', 540, 1220, '#ffd23f', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * (1 - seg(t, n1 - 0.2, n1)), 52);
      const na = seg(t, n1, n1 + 0.4); L.tag('NEXT', 540, 300, 48, '#10161e', na, '#ffd23f');
      L.text('Why do cranes carry', 540, 400, 72, '#ffffff', na); L.text('giant CONCRETE BLOCKS?', 540, 490, 70, '#ff8a3d', na);
    };
  },
};
