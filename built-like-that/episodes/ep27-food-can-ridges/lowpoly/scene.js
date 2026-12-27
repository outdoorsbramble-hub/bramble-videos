// ep27 low-poly: Why do food cans have ridges?
// No person (owner 2026-12-24). Hand-sized object people own, breaking at frame 0 (IG lesson ep20/ep24/ep25/ep26): a pallet stack of SMOOTH food cans
// in a cannery warehouse at night ("imagine them smooth"), a can wall caving into flat panels every ~0.48 s until the front of the stack topples.
// Facts (sources.md): food cans are vacuum-sealed (air removed: US Army MD0708; CFIA closure vacuum; Food Republic) -> outside air pushes in; heat-processed
// ("retorting") under outside pressure to sterilise (CFIA; Sciencing; Food Republic); stacked on pallets (Sciencing; Food Republic); thin smooth walls
// collapse into flat vertical panels = "panelling" (CFIA defects manual: causes closure vacuum, external pressure in processing/cooling, thin plate);
// body beads give panelling strength (US patent 5,137,171; US Army MD0708) and resist denting (CFIA; Sciencing), like corrugated cardboard (Food Republic;
// Sciencing); first tin cans 1810 (Sciencing: Durand; Food Republic: iron can by 1810), thick wrought iron, opened with a hammer and chisel (Smithsonian;
// Wikipedia "Can opener"); walls got thinner (Wikipedia; Smithsonian ~1858 thinner steel); soda cans smooth because the fizz pressure stiffens them
// (Food Republic; Sciencing), empty they crumple (Sciencing). Guess answer only in the description: the can opener came almost 50 years later
// (Smithsonian; Wikipedia: Yeates 1855, Warner 1858).
// New look (unlike ep24-ep26: frosty gate time-lapse, candlelit workbench, sunlit cabin): a COOL BLUE night cannery warehouse with sodium lamps, a dark x-ray
// lab, a steaming pressure-cooker retort, a sepia 1810 table.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10'], lead: 0.1, tail: 0.25, epno: 27,
  extra: { h: 0.15, s1: 0.5, s2: 0.3, s3: 0.3, s4: 0.4, s5: 0.4, s6: 0.4, s7: 0.4, s8: 0.4, s9: 1.0, s10: 1.0 },
  music: { mood: 'tension' },
  hot: ['ridges?', 'smooth.', 'cave', 'vacuum', 'inside.', 'outside', 'pushes', 'pressure', 'cookers', 'outside.', 'stacked', 'pallets.', "can't", 'flat', 'dents.',
        'panelling.', '1810,', 'thick', 'iron.', 'hammer', 'chisel!', 'thinner.', 'rings', 'stiff', 'hoop,', 'cardboard.', 'round,', 'holds!', 'fizzy', 'smooth?',
        'fizz', 'stiff.', 'empty,', 'crush', 'ridges', 'hold.', 'reason.', 'guess:', 'opener?', 'number!', 'follow', 'microwave', 'mesh.'],
  sfx: (L) => {
    const r = []; const put = (tc, kind, g) => { const [k, t] = tc < L.T.h ? ['h', tc] : ['s1', tc - L.T.h]; if (t >= 0 && t < L.T[k]) r.push([k, t, kind, g]); };
    CHAIN.forEach((e, i) => { put(e.t, 'dent', 0.75 + 0.15 * (i % 2)); if (i % 3 === 0) put(e.t + 0.02, 'crunch', 0.22); });
    FALLS.forEach((f, i) => { put(f.land, i % 2 ? 'clank' : 'clink', 0.6); if (i % 2 === 0) put(f.land + 0.01, 'thud', 0.5); });
    put(COLL, 'creak', 0.5); put(COLL + 0.2, 'whoosh', 0.3);
    r.push(['s2', L.P('s2', 3, 0.3), 'creak', 0.35], ['s2', S2DENT, 'dent', 0.9]);
    r.push(['s3', 0.3, 'clank', 0.5], ['s3', RDOOR, 'slam', 0.6], ['s3', RDOOR + 0.3, 'hiss', 0.7], ['s3', RDOOR + 1.2, 'hiss', 0.5], ['s3', L.P('s3', 2, 0) - 0.15, 'whoosh', 0.3]);
    S4DENTS.forEach((t, i) => r.push(['s4', t, 'dent', 0.85 - 0.1 * i]));
    r.push(['s4', L.P('s4', 3, 0.3), 'slam', 0.5]);
    S5HITS.forEach((t) => r.push(['s5', t, 'clank', 0.95], ['s5', t + 0.01, 'ping', 0.35]));
    r.push(['s6', L.P('s6', 2, 0), 'grind', 0.35], ['s6', L.P('s6', 2, 0.6), 'grind', 0.3]);
    r.push(['s7', L.P('s7', 0, 0.5), 'creak', 0.3], ['s7', L.P('s7', 3, 0), 'ping', 0.35]);
    r.push(['s8', L.P('s8', 1, 0), 'hiss', 0.6], ['s8', S8CRUSH, 'crunch', 0.6], ['s8', S8CRUSH + 0.05, 'dent', 0.6]);
    S9DENTS.forEach((t) => r.push(['s9', t, 'dent', 0.7])); r.push(['s9', L.P('s9', 2, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s10', L.P('s10', 3, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 1, 'SOURCES: CFIA · U.S. Army MD0708 · Food Republic'],
  ['s3', 0, 'SOURCES: CFIA · Sciencing · Food Republic'],
  ['s4', 0, 'SOURCES: CFIA (Metal can defects)'],
  ['s5', 0, 'SOURCES: Smithsonian · Wikipedia · Sciencing'],
  ['s6', 0, 'SOURCES: Wikipedia · Smithsonian'],
  ['s6', 2, 'SOURCES: U.S. Patent 5,137,171 · U.S. Army MD0708'],
  ['s6', 4, 'SOURCES: Food Republic · Sciencing'],
  ['s7', 1, 'SOURCES: U.S. Army MD0708 · CFIA'],
  ['s8', 1, 'SOURCES: Food Republic · Sciencing'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const wrapA = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };

// ---------- the can (1 unit ~ 7.5 cm; radius 0.5, height 1.45; centre at local origin) ----------
const CR = 0.5, CH = 1.45, NA = 44, NV = 60;
const LABELS = [[0xd2452f, 0xf2e6c8], [0x2f7d4a, 0xf4d35e], [0xe08a2e, 0x7a2a1a], [0x2f5d9c, 0xf2f2f2], [0xb83a5a, 0xf2e6c8], [0x6a8a2a, 0xf2f2e2]];
function bead(v) { if (v < 0.16 || v > 0.84) return 0; const ph = (v - 0.16) / 0.68 * 7; return Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * ph), 1.6); }
class Can {
  constructor(parent, { label = -1, soda = false, xray = false, iron = false } = {}) {
    this.g = new THREE.Group(); parent.add(this.g); this.soda = soda;
    this.R = soda ? 0.42 : iron ? 0.56 : CR; this.H = soda ? 1.62 : iron ? 1.25 : CH;
    const geo = new THREE.CylinderGeometry(this.R, this.R, this.H, NA, NV, true); this.geo = geo; const p = geo.attributes.position;
    this.base = []; const col = new Float32Array(p.count * 3); const steel = new THREE.Color(soda ? 0xd8dde2 : iron ? 0x6a625a : 0xc4cad2);
    const [lc, sc] = label >= 0 ? LABELS[label % LABELS.length] : [0, 0];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(x, z), v = y / this.H + 0.5; this.base.push([a, v]);
      let c = steel; if (soda) c = new THREE.Color(v > 0.12 && v < 0.88 ? (Math.abs(wrapA(a - 0.6)) < 0.5 ? 0xf2f2f2 : 0xc8261e) : 0xd8dde2);
      else if (label >= 0 && v > 0.1 && v < 0.9) c = new THREE.Color(v > 0.47 && v < 0.55 ? sc : lc);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.col0 = col.slice();
    this.m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, metalness: iron ? 0.3 : 0.45, roughness: iron ? 0.7 : 0.33, side: THREE.DoubleSide, transparent: xray, opacity: 1 });
    this.wall = add(this.g, geo, this.m);
    const rimM = mat(iron ? 0x8a8278 : 0xd6dbe2, { metalness: 0.6, roughness: 0.3 }); this.rimM = rimM;
    const topR = soda ? this.R * 0.82 : this.R;
    this.rims = [[this.H / 2, topR], [-this.H / 2, this.R * (soda ? 0.8 : 1)]].map(([y, r]) => { const o = add(this.g, new THREE.TorusGeometry(r, iron ? 0.05 : 0.035, 6, NA), rimM, 0, y, 0); o.rotation.x = Math.PI / 2; return o; });
    this.lids = [[this.H / 2 - 0.02, topR], [-this.H / 2 + 0.02, this.R * (soda ? 0.8 : 1)]].map(([y, r]) => add(this.g, new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.02, NA), rimM, 0, y, 0));
    if (!iron && !soda) [0.75, 0.5].forEach((f) => { const o = add(this.g, new THREE.TorusGeometry(this.R * f, 0.012, 4, NA), rimM, 0, this.H / 2 - 0.01, 0); o.rotation.x = Math.PI / 2; });
    if (soda) { const tab = add(this.g, new THREE.BoxGeometry(0.18, 0.02, 0.1), rimM, 0.08, this.H / 2 + 0.005, 0); this.tab = tab; }
    if (iron) { add(this.g, new THREE.BoxGeometry(0.05, this.H * 0.98, 0.04), mat(0x8a8070, { metalness: 0.5, roughness: 0.5 }), 0, 0, this.R + 0.005); }   // soldered side seam
    this.key = ''; this.s = { rib: 0, panels: [], squash: 0, crush: 0 }; this.update(this.s);
  }
  // s: {rib 0..1, panels: [[angle, amount 0..1, half-width rad]], squash 0..1 (height loss), crush 0..1 (empty soda crumple)}
  update(s) {
    const key = JSON.stringify(s); if (key === this.key) return; this.key = key; this.s = s;
    const p = this.geo.attributes.position, R = this.R, H = this.H;
    for (let i = 0; i < p.count; i++) {
      const [a, v] = this.base[i]; let r = R; let dn = 0;
      if (this.soda) r *= 1 - 0.18 * ease(clamp((v - 0.9) / 0.1)) - 0.12 * ease(clamp((0.1 - v) / 0.1));
      r -= R * 0.05 * (s.rib || 0) * bead(v);
      const hz = ease(clamp((v - 0.07) / 0.16)) * ease(clamp((0.93 - v) / 0.16));
      const pl = s.crush ? [...(s.panels || []), [Math.PI / 2, 1.25 * s.crush, 1.0], [-Math.PI / 2, 1.25 * s.crush, 1.0], [0.25, 0.55 * s.crush, 0.45], [2.7, 0.5 * s.crush, 0.4], [-2.3, 0.55 * s.crush, 0.45]] : (s.panels || []);
      for (const [pa, amt, w = 0.55] of pl) { const d = Math.abs(wrapA(a - pa)); if (d > w) continue; const f = ease(clamp((w - d) / (w * 0.55))); r -= amt * R * 0.55 * f * hz; dn = Math.max(dn, amt * f * hz); }
      if (s.crush) r -= s.crush * R * 0.06 * hz * Math.sin(a * 9 + v * 23) * Math.sin(v * 17 + a * 3);
      let y = (v - 0.5) * H; if (s.crush) y *= 1 - 0.12 * s.crush * hz + 0.02 * s.crush * Math.sin(a * 7) * hz;
      y *= 1 - 0.1 * (s.squash || 0) * hz;
      p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r);
      const sh = 1 - 0.62 * clamp(dn * 1.2); const cc = this.geo.attributes.color; cc.setXYZ(i, this.col0[i * 3] * sh, this.col0[i * 3 + 1] * sh, this.col0[i * 3 + 2] * sh);
    }
    p.needsUpdate = true; this.geo.attributes.color.needsUpdate = true; this.geo.computeVertexNormals();
    const top = (H / 2) * (1 - 0.1 * (s.squash || 0)) * (s.crush ? 1 - 0.3 * s.crush : 1); this.rims[0].position.y = top; this.lids[0].position.y = top - 0.02;
    if (this.tab) this.tab.position.y = top + 0.005; this.rims[1].position.y = -top; this.lids[1].position.y = -top + 0.02;
  }
  h() { return this.H * (1 - 0.1 * (this.s.squash || 0)); }
  xray(a) { this.m.opacity = 1 - 0.68 * a; this.m.depthWrite = a < 0.05; }
  world(lp) { this.g.updateMatrixWorld(true); return this.g.localToWorld(lp.clone()); }
}

// ---------- the pallet stack (front row z = 0 faces the camera at +z) ----------
const COLS = [-2, -1, 0, 1, 2], ROWS = 5, DEPTH = [0, -1], SP = 1.02, PALY = 0, FLOORY = -0.72;
const ORDER = [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [2, 0], [-1, 1], [-2, 0], [0, 2], [1, 2], [-1, 2], [2, 1], [-1, 3], [1, 3], [0, 3]];
let CHAIN = [], FALLS = [], COLL = 0, S2DENT = 0, RDOOR = 0, S4DENTS = [], S5HITS = [], S8CRUSH = 0, S9DENTS = [];
class Stack {
  constructor(parent, ridged, lab0 = 0) {
    this.g = new THREE.Group(); parent.add(this.g); this.cans = {}; this.ridged = ridged;
    const boardM = mat(0xb08a58, { roughness: 0.95 }), darkB = mat(0x8a6a40, { roughness: 0.95 });
    for (let i = 0; i < 7; i++) add(this.g, new THREE.BoxGeometry(5.6, 0.12, 0.6), boardM, 0, -0.06, 0.55 - i * 0.42 + 0.2);
    for (const x of [-2.5, 0, 2.5]) add(this.g, new THREE.BoxGeometry(0.5, 0.5, 2.9), darkB, x, -0.42, -0.5);
    for (let i = 0; i < 3; i++) add(this.g, new THREE.BoxGeometry(5.6, 0.12, 0.5), boardM, 0, -0.72 + 0.06, 0.6 - i * 1.15);
    let n = 0; for (const d of DEPTH) for (const c of COLS) for (let r = 0; r < ROWS; r++) { const can = new Can(this.g, { label: lab0 + (n++ * 7 + r * 3) % 6 }); this.cans[`${c},${r},${d}`] = can; }
  }
  // tc: chain time; events: [{c, r, t, panels}], falls: [{c, r, t0, land, dx}]
  pose(tc, events, falls) {
    const sq = {}; const pan = {};
    for (const e of events) { const u = tc - e.t; if (u < 0) continue; const k = `${e.c},${e.r}`; const a = ease(clamp(u / 0.12)) * (1 + 0.15 * clamp((u - 0.12) / 2)); pan[k] = e.panels.map(([pa, w], j) => [pa, clamp(a * (j ? 0.8 : 1.0), 0, 1.15), w]); sq[k] = clamp(a); }
    const fm = new Map(falls.map((f) => [`${f.c},${f.r}`, f]));
    for (const d of DEPTH) for (const c of COLS) { let y = PALY;
      for (let r = 0; r < ROWS; r++) { const can = this.cans[`${c},${r},${d}`], k = `${c},${r}`;
        const yaw = (c * 0.7 + r * 1.3 + 3) % 0.6;
        const s = { rib: this.ridged ? 1 : 0, panels: d === 0 ? (pan[k] || []).map(([pa, a, w]) => [pa - yaw + 0.3, a, w]) : [], squash: d === 0 ? (sq[k] || 0) * 0.9 : 0 };
        can.update(s); const h = can.h(); const cy = y + h / 2; y += h + 0.006;
        const f = d === 0 ? fm.get(k) : null;
        if (f && tc > f.t0) {   // tips forward about its front-bottom edge, drops clear in front of the stack, lands lying down and slides a little
          const u = tc - f.t0; let ang = Math.min(Math.PI / 2, 6 * u * u + 1.2 * u); const yb = cy - h / 2; const fl = Math.sqrt(Math.max(0, yb - FLOORY) / 11);
          const fall = Math.max(0, u - 0.3); const landed = fall >= fl; const fe = Math.min(fall, fl);
          let py = yb - 11 * fe * fe, pz = CR + 0.9 * Math.min(u, 0.6) + 2.2 * fe; let bounce = 0;
          if (landed) { ang = Math.PI / 2; py = FLOORY; const a = fall - fl; pz += 0.5 * (1 - Math.exp(-a * 3)); bounce = 0.1 * Math.abs(Math.sin(a * 14)) * Math.exp(-a * 5); }
          const off = v3(0, h / 2, -CR).applyAxisAngle(v3(1, 0, 0), ang);
          can.g.position.set(c * SP + f.dx * fe, py + off.y + bounce, pz + off.z); can.g.rotation.set(ang, yaw, f.dx * 0.5 * fe); continue; }
        can.g.rotation.set(0, yaw, 0);
        can.g.position.set(c * SP, cy, d * SP);
      } }
  }
}

// ---------- world ----------
const LAB = v3(60, 0, 0), RET = v3(-60, 0, 0), OLD = v3(0, 0, 90);
export function setup(L) {
  L.lights(v3(-0.6, 0.9, 0.7), 16); K = {}; L.camera.near = 0.05; L.camera.far = 700;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.near = 1; K.sun.shadow.camera.far = 90; K.sun.shadow.bias = -0.0004; K.sun.shadow.camera.updateProjectionMatrix();
  L.scene.fog = new THREE.Fog(0x0e1a2c, 25, 80);
  const T = L.T;
  // hook chain (chain time tc: h then s1): a dent every 0.48 s from before frame 0, front of the stack topples at "one after another"
  CHAIN = ORDER.map(([c, r], i) => ({ c, r, t: (i === 0 ? -0.7 : -0.25) + Math.max(0, i - 1) * 0.47 + (i ? 0 : 0), panels: [[(hash(i, 1) - 0.5) * 0.5, 0.55], [(i % 2 ? 1 : -1) * (1.1 + 0.3 * hash(i, 2)), 0.45]] }));
  COLL = T.h + L.P('s1', 3, 0.1);
  FALLS = [[0, 4, 0], [1, 4, 0.12], [-1, 4, 0.22], [0, 3, 0.3], [1, 3, 0.4], [2, 4, 0.48], [-1, 3, 0.55], [0, 2, 0.62]].map(([c, r, d], i) => ({ c, r, t0: COLL + d, dx: (hash(i, 5) - 0.5) * 0.6, land: 0 }));
  FALLS.forEach((f) => { f.land = f.t0 + 0.3 + Math.sqrt((f.r * CH * 0.97 - FLOORY) / 11); });
  S2DENT = L.P('s2', 4, 0.5); RDOOR = L.P('s3', 0, 0.55);
  S4DENTS = [L.P('s4', 2, 0.05), L.P('s4', 2, 0.4), L.P('s4', 2, 0.75)];
  S5HITS = [L.P('s5', 4, 0.15), L.P('s5', 4, 0.5), L.P('s5', 4, 0.85)];
  S8CRUSH = L.P('s8', 4, 0.15); S9DENTS = [0.15, 0.55, 0.95].map((x) => L.P('s9', 0, 0) + x * 0.8);

  // --- night cannery warehouse (origin): concrete floor, steel racking with more pallets of cans, sodium lamps ---
  const conc = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#6f7680'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},${0.03 + 0.05 * hash(i, 2)})`; c.fillRect(hash(i, 3) * w, hash(i, 4) * h, 2 + 10 * hash(i, 5), 2 + 10 * hash(i, 6)); }
    c.strokeStyle = 'rgba(30,34,40,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); c.fillStyle = '#e8c03a'; c.fillRect(0, h * 0.82, w, 14); });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(8, 8);
  K.wh = new THREE.Group(); L.scene.add(K.wh);
  const fl = add(K.wh, new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: conc, roughness: 0.85 }), 0, FLOORY, 0); fl.rotation.x = -Math.PI / 2;
  add(K.wh, new THREE.PlaneGeometry(140, 50), mat(0x2a3646, { roughness: 1 }), 0, 15, -22);
  const up = mat(0xe0752a, { roughness: 0.6 }), beam = mat(0x2f5d9c, { roughness: 0.6 });
  for (let i = -4; i <= 4; i++) add(K.wh, new THREE.BoxGeometry(0.35, 14, 0.35), up, i * 7, FLOORY + 7, -12);
  for (const y of [2.5, 6.8, 11.1]) add(K.wh, new THREE.BoxGeometry(60, 0.45, 0.4), beam, 0, FLOORY + y, -12);
  // background pallets of cans on the racks (instanced plain cylinders, labelled colours)
  const bg = new THREE.InstancedMesh(new THREE.CylinderGeometry(CR, CR, CH, 14), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.35 }), 600); bg.frustumCulled = false; K.wh.add(bg);
  { const d = new THREE.Object3D(); let n = 0; for (const ly of [0, 4.3, 8.6]) for (let bay = -4; bay < 4; bay++) for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) { if (n >= 600) break;
      d.position.set(bay * 7 + 1.5 + c * 1.02 + 0.5, FLOORY + ly + 0.25 + CH / 2 + r * CH, -12.6); d.updateMatrix(); bg.setMatrixAt(n, d.matrix); bg.setColorAt(n, new THREE.Color(LABELS[(n * 7) % 6][0])); n++; } bg.count = n; }
  K.lamps = []; for (let i = -3; i <= 3; i++) { const l = add(K.wh, new THREE.CylinderGeometry(0.9, 1.4, 0.5, 10), new THREE.MeshBasicMaterial({ color: 0xffd28a }), i * 9, 16, -4); l.castShadow = false; K.lamps.push(l); }
  K.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 7, 17, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })); K.cone.position.set(0, 7.5, -4); K.wh.add(K.cone);
  // a forklift parked to the right
  K.fork = new THREE.Group(); K.fork.position.set(8.5, FLOORY, -3.5); K.fork.rotation.y = -0.6; K.wh.add(K.fork);
  add(K.fork, new THREE.BoxGeometry(2.4, 1.4, 3.6), mat(0xe8b02a, { roughness: 0.5 }), 0, 1.2, 0); add(K.fork, new THREE.BoxGeometry(2.2, 0.15, 2.4), mat(0x2a2a2a), 0, 3.4, 0.2);
  for (const x of [-1, 1]) add(K.fork, new THREE.BoxGeometry(0.12, 3.2, 0.12), mat(0x3a3a3a), x, 2.0, 1.2), add(K.fork, new THREE.BoxGeometry(0.25, 3.8, 0.25), mat(0x3a3a3a), x * 0.9, 2.3, 1.9);
  for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.1], [1.2, 1.1]]) { const w = add(K.fork, new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12), mat(0x1a1a1a), x, 0.5, z); w.rotation.z = Math.PI / 2; }
  // dust specks in the lamp light
  K.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.018, 0), new THREE.MeshBasicMaterial({ color: 0xffe6b8, transparent: true, opacity: 0.6 }), 70); K.dust.frustumCulled = false; K.wh.add(K.dust);
  // the hero stack (smooth) and the ridged stack used for the comparison + end card
  K.A = new Stack(K.wh, false); K.B = new Stack(K.wh, true, 2);

  // --- dark x-ray lab at LAB: grid floor, a pedestal, one can at a time; side pads that squeeze (s8 crush) ---
  K.lab = new THREE.Group(); K.lab.position.copy(LAB); L.scene.add(K.lab);
  const grid = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#0e2747'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(111,211,255,0.25)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.strokeStyle = 'rgba(111,211,255,0.55)'; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); });
  grid.wrapS = grid.wrapT = THREE.RepeatWrapping; grid.repeat.set(10, 10);
  const lf = add(K.lab, new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.9 }), 0, 0, 0); lf.rotation.x = -Math.PI / 2;
  add(K.lab, new THREE.PlaneGeometry(80, 40), mat(0x0b1d36, { roughness: 1 }), 0, 15, -14);
  K.ped = add(K.lab, new THREE.CylinderGeometry(1.0, 1.1, 1.0, 24), mat(0x3a4a60, { metalness: 0.4, roughness: 0.4 }), 0, 0.5, 0);
  K.smooth = new Can(K.lab, { xray: true }); K.smooth.g.position.set(0, 1.0 + CH / 2, 0);
  K.ribbed = new Can(K.lab, { xray: true }); K.ribbed.g.position.set(0, 1.0 + CH / 2, 0);
  K.soda = new Can(K.lab, { soda: true, xray: true }); K.soda.g.position.set(0, 1.0 + 1.62 / 2, 0);
  K.food = add(K.lab, new THREE.CylinderGeometry(CR * 0.9, CR * 0.9, CH * 0.78, 30), new THREE.MeshStandardMaterial({ color: 0xd2452f, roughness: 0.7, transparent: true, opacity: 0.9 }), 0, 1.0 + 0.04 + CH * 0.39, 0); K.food.castShadow = false;
  K.bub = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 1), new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.85 }), 60); K.bub.frustumCulled = false; K.lab.add(K.bub);
  K.pads = [-1, 1].map((s) => add(K.lab, new THREE.BoxGeometry(0.4, 1.6, 1.4), mat(0x8a96a8, { metalness: 0.5, roughness: 0.35 }), s * 2, 1.9, 0));
  K.rollers = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 1.05, 1.0 + CH / 2, 0); K.lab.add(g); const rm = mat(0x9aa4b2, { metalness: 0.7, roughness: 0.3 });
    add(g, new THREE.CylinderGeometry(0.42, 0.42, CH * 0.8, 20), rm); for (let k = 0; k < 7; k++) { const o = add(g, new THREE.TorusGeometry(0.42, 0.04, 6, 20), mat(0xc8d0dc, { metalness: 0.8, roughness: 0.2 }), 0, (0.16 + (k + 0.5) / 7 * 0.68 - 0.5) * CH, 0); o.rotation.x = Math.PI / 2; }
    add(g, new THREE.CylinderGeometry(0.08, 0.08, CH * 1.6, 8), mat(0x4a5260), 0, 0, 0); return g; });

  // --- retort at RET: a giant horizontal pressure cooker, its round door swinging shut, a basket of cans on rails, steam ---
  K.ret = new THREE.Group(); K.ret.position.copy(RET); L.scene.add(K.ret);
  const tf = add(K.ret, new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: conc, roughness: 0.85 }), 0, 0, 0); tf.rotation.x = -Math.PI / 2;
  add(K.ret, new THREE.PlaneGeometry(90, 40), mat(0x34404e, { roughness: 1 }), 0, 15, -12);
  const steelM = mat(0x8f9aa8, { metalness: 0.55, roughness: 0.35 });
  const vessel = add(K.ret, new THREE.CylinderGeometry(3.2, 3.2, 12, 32, 1, true), mat(0x8f9aa8, { metalness: 0.55, roughness: 0.35, side: THREE.DoubleSide }), 0, 3.8, -6); vessel.rotation.x = Math.PI / 2;
  const back = add(K.ret, new THREE.SphereGeometry(3.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), steelM, 0, 3.8, -12); back.rotation.x = -Math.PI / 2;
  add(K.ret, new THREE.CylinderGeometry(3.05, 3.05, 0.1, 32, 1, true), mat(0x1a2028, { side: THREE.DoubleSide }), 0, 3.8, -0.1).rotation.x = Math.PI / 2;
  const flange = add(K.ret, new THREE.TorusGeometry(3.25, 0.22, 8, 36), mat(0x6a7584, { metalness: 0.6, roughness: 0.35 }), 0, 3.8, 0); flange.rotation.set(0, 0, 0);
  for (const x of [-2.2, 2.2]) add(K.ret, new THREE.BoxGeometry(0.6, 1.4, 10), mat(0x4a5260), x, 0.7, -6);
  for (let i = 0; i < 6; i++) add(K.ret, new THREE.TorusGeometry(3.25, 0.1, 6, 36), mat(0x6a7584, { metalness: 0.6, roughness: 0.35 }), 0, 3.8, -1.5 - i * 1.8);
  K.door = new THREE.Group(); K.door.position.set(3.3, 3.8, 0.1); K.ret.add(K.door);
  const dd = add(K.door, new THREE.SphereGeometry(5.95, 28, 10, 0, Math.PI * 2, 0, 0.588), steelM, -3.3, 0, 0.15 - 4.95); dd.rotation.x = Math.PI / 2;
  add(K.door, new THREE.CylinderGeometry(3.3, 3.3, 0.25, 32), mat(0x6a7584, { metalness: 0.6, roughness: 0.35 }), -3.3, 0, 0.05).rotation.x = Math.PI / 2;
  add(K.door, new THREE.TorusGeometry(0.8, 0.12, 6, 18), mat(0xd2452f, { roughness: 0.5 }), -3.3, 0, 0.6);
  add(K.door, new THREE.BoxGeometry(0.4, 1.2, 0.4), mat(0x3a4250), 0, 0, 0);
  // basket of cans on a trolley (rolls in on rails)
  K.bask = new THREE.Group(); K.ret.add(K.bask);
  const wire = mat(0x7a8696, { metalness: 0.6, roughness: 0.4 });
  for (const x of [-1.9, 1.9]) for (const y of [0.6, 4.4]) add(K.bask, new THREE.BoxGeometry(0.08, 0.08, 4), wire, x, y, 0);
  for (const z of [-1.95, 1.95]) for (const x of [-1.9, 1.9]) add(K.bask, new THREE.BoxGeometry(0.08, 3.8, 0.08), wire, x, 2.5, z);
  for (let i = -4; i <= 4; i++) add(K.bask, new THREE.BoxGeometry(0.05, 3.8, 0.05), wire, i * 0.47, 2.5, 1.95);
  const bc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12), mat(0xc4cad2, { metalness: 0.45, roughness: 0.33 }), 200); bc.frustumCulled = false; K.bask.add(bc);
  { const d = new THREE.Object3D(); let n = 0; for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) for (let z = 0; z < 5; z++) { if (n >= 200) break; d.position.set(-1.65 + x * 0.47, 0.95 + y * 0.66, -1.6 + z * 0.8); d.updateMatrix(); bc.setMatrixAt(n++, d.matrix); } }
  for (const x of [-1.6, 1.6]) for (const z of [-1.5, 1.5]) { const w = add(K.bask, new THREE.CylinderGeometry(0.25, 0.25, 0.2, 10), mat(0x2a2a2a), x, 0.25, z); w.rotation.z = Math.PI / 2; }
  for (const x of [-1.6, 1.6]) { add(K.ret, new THREE.BoxGeometry(0.15, 0.1, 24), mat(0x5a6270, { metalness: 0.6 }), x, 1.0, 1); for (const z of [2, 6, 10]) add(K.ret, new THREE.BoxGeometry(0.15, 1.0, 0.15), mat(0x4a5260), x, 0.5, z); }
  K.steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 2), new THREE.MeshBasicMaterial({ color: 0xf4f6fa, transparent: true, opacity: 0.1, depthWrite: false }), 90); K.steam.frustumCulled = false; K.ret.add(K.steam);
  // pressure gauge on the vessel
  K.dial = new THREE.Group(); K.dial.position.set(-2.4, 6.9, -1.4); K.ret.add(K.dial);
  add(K.dial, new THREE.CylinderGeometry(0.7, 0.7, 0.2, 24), mat(0xf2f2f2, { roughness: 0.5 }), 0, 0, 0).rotation.x = Math.PI / 2;
  add(K.dial, new THREE.TorusGeometry(0.72, 0.07, 6, 24), mat(0x3a4250, { metalness: 0.6 }), 0, 0, 0.05);
  K.needle = new THREE.Group(); K.needle.position.set(0, 0, 0.13); K.dial.add(K.needle); add(K.needle, new THREE.BoxGeometry(0.06, 0.55, 0.03), mat(0xd2452f), 0, 0.25, 0);
  add(K.dial, new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), mat(0x6a7584), 0, -0.9, -0.1);

  // --- 1810 table at OLD: rough planks, thick iron can, hammer + chisel ---
  K.old = new THREE.Group(); K.old.position.copy(OLD); L.scene.add(K.old);
  const oak = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#8a6038'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(60,34,14,${0.2 + 0.3 * hash(i, 3)})`; c.lineWidth = 1 + 2 * hash(i, 4); c.beginPath(); const y = hash(i, 5) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y); c.stroke(); }
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(40,22,10,0.6)'; c.fillRect(0, i * 64, w, 3); } });
  oak.wrapS = oak.wrapT = THREE.RepeatWrapping; oak.repeat.set(2, 2);
  add(K.old, new THREE.BoxGeometry(16, 0.5, 10), new THREE.MeshStandardMaterial({ map: oak, roughness: 0.85 }), 0, -0.25, 0);
  add(K.old, new THREE.PlaneGeometry(50, 30), mat(0x6a5038, { roughness: 1 }), 0, 8, -6);
  K.iron = new Can(K.old, { iron: true }); K.iron.g.position.set(0, 1.25 / 2, 0);
  K.slot = add(K.old, new THREE.BoxGeometry(0.06, 0.03, 0.5), new THREE.MeshBasicMaterial({ color: 0x0a0806 }), 0.25, 1.26, 0); K.slot.castShadow = false;
  K.chisel = new THREE.Group(); K.old.add(K.chisel);
  add(K.chisel, new THREE.BoxGeometry(0.12, 0.9, 0.12), mat(0x6d737a, { metalness: 0.7, roughness: 0.35 }), 0, 0.45, 0); add(K.chisel, new THREE.CylinderGeometry(0.11, 0.11, 0.5, 8), mat(0x7a5232), 0, 1.15, 0);
  K.ham = new THREE.Group(); K.old.add(K.ham);
  add(K.ham, new THREE.BoxGeometry(1.8, 0.14, 0.18), mat(0x9a6a3a), -0.9, 0, 0); add(K.ham, new THREE.BoxGeometry(0.3, 0.55, 0.32), mat(0x4a4f56, { metalness: 0.7, roughness: 0.35 }), -1.8, 0, 0);
  K.candle = add(K.old, new THREE.CylinderGeometry(0.18, 0.2, 1.4, 10), mat(0xf2e6c8), -3.2, 0.7, -1.6); K.flame = add(K.old, new THREE.ConeGeometry(0.1, 0.35, 8), new THREE.MeshBasicMaterial({ color: 0xffc04a }), -3.2, 1.6, -1.6); K.flame.castShadow = false;
  for (let i = 0; i < 3; i++) add(K.old, new THREE.CylinderGeometry(0.56, 0.56, 1.25, 16), mat(0x3a3430, { metalness: 0.3, roughness: 0.7 }), 2.4 + i * 1.25, 0.625, -2.2 - (i % 2) * 0.6);
}

// ---------- light, camera, modes ----------
function light(L, m) {
  const P = {
    wh: { bg: 0x0e1a2c, fog: [0x0e1a2c, 25, 80], hemi: [0x9ab8e8, 0x2a2a34, 0.9], sun: [0xffd8a0, 2.6], dir: v3(-0.5, 0.9, 0.75) },
    lab: { bg: 0x0b1d36, fog: [0x0b1d36, 25, 70], hemi: [0xbfd8ff, 0x1a2a44, 1.0], sun: [0xffffff, 2.5], dir: v3(-0.6, 0.9, 0.8) },
    ret: { bg: 0x2a3440, fog: [0x56606c, 18, 70], hemi: [0xdde6f2, 0x3a3a3a, 1.1], sun: [0xfff0dc, 2.2], dir: v3(0.5, 0.9, 0.8) },
    old: { bg: 0x3a2a1a, fog: [0x3a2a1a, 20, 60], hemi: [0xffe2b8, 0x5a3a22, 1.0], sun: [0xffd8a0, 2.4], dir: v3(-0.6, 0.9, 0.6) },
  }[m];
  L.scene.background = new THREE.Color(P.bg); L.scene.fog.color.setHex(P.fog[0]); L.scene.fog.near = P.fog[1]; L.scene.fog.far = P.fog[2];
  K.hemi.color.setHex(P.hemi[0]); K.hemi.groundColor.setHex(P.hemi[1]); K.hemi.intensity = P.hemi[2]; K.sun.color.setHex(P.sun[0]); K.sun.intensity = P.sun[1]; K.sunDir = P.dir;
}
function cam(L, E, T, fov = 40) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(K.sunDir.clone().multiplyScalar(25)); }
function mode(L) {
  K.A.g.visible = true; K.B.g.visible = false; K.A.g.position.set(0, 0, 0); K.B.g.position.set(0, 0, 0);
  for (const c of [K.smooth, K.ribbed, K.soda]) { c.g.visible = false; c.xray(0); c.g.rotation.set(0, 0, 0); }
  K.food.visible = false; K.bub.visible = false; K.pads.forEach((p) => (p.visible = false)); K.rollers.forEach((r) => (r.visible = false)); K.ped.visible = true;
  K.smooth.g.position.set(0, 1.0 + CH / 2, 0); K.ribbed.g.position.set(0, 1.0 + CH / 2, 0);
}
function dust(t) { const d = new THREE.Object3D(); for (let i = 0; i < 70; i++) { d.position.set(-4 + 8 * hash(i, 1) + 0.2 * Math.sin(t * 0.4 + i), FLOORY + 9 * ((hash(i, 2) + t * 0.015 * (0.5 + hash(i, 3))) % 1), -1 + 5 * hash(i, 4)); d.updateMatrix(); K.dust.setMatrixAt(i, d.matrix); } K.dust.instanceMatrix.needsUpdate = true; }
function bubbles(can, t, a, rise = 1) {   // fizz bubbles inside the soda can (x-ray)
  K.bub.visible = a > 0.02; if (!K.bub.visible) return; const d = new THREE.Object3D(); const c = can.g.position;
  for (let i = 0; i < 60; i++) { const an = hash(i, 1) * 6.283, r = 0.34 * Math.sqrt(hash(i, 2)); const v = (hash(i, 3) + t * 0.25 * rise * (0.5 + hash(i, 4))) % 1;
    d.position.set(c.x + Math.cos(an) * r, c.y - 0.72 + 1.35 * v, c.z + Math.sin(an) * r); d.scale.setScalar(a * (0.6 + 0.8 * hash(i, 5))); d.updateMatrix(); K.bub.setMatrixAt(i, d.matrix); }
  K.bub.instanceMatrix.needsUpdate = true;
}
function steam(t, a) { const d = new THREE.Object3D(); for (let i = 0; i < 90; i++) { const u = (hash(i, 1) + t * 0.3) % 1; const an = hash(i, 2) * 6.283; d.position.set(Math.cos(an) * 3.3 + 0.8 * u, 3.8 + Math.sin(an) * 3.3 + 5 * u, 0.4 + 1.5 * u * hash(i, 4)); d.scale.setScalar(a * (0.8 + 2.8 * u) * (1 - u * 0.6)); d.updateMatrix(); K.steam.setMatrixAt(i, d.matrix); } K.steam.instanceMatrix.needsUpdate = true; }

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.5) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.12)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.15, dur)); }
function title(L, a = 1) { L.text('Why do food cans', 540, 245, 80, '#ffffff', a); L.text('have RIDGES?', 540, 375, 124, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function burst(L, p, t0, t, r = 50, col = '#ffffff') { const u = t - t0; if (!p || u < 0 || u > 0.3) return; const c = L.ctx; c.save(); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha = 1 - u / 0.3;
  for (let i = 0; i < 9; i++) { const a = Math.PI * 2 * i / 9 + 0.2, d0 = r * (0.6 + u * 2), d1 = d0 + 30; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1); c.stroke(); } c.restore(); }
function year(L, s, a, y = 560, size = 130, w = 460) { if (a <= 0) return; const c = L.ctx; const sc = 1 + 0.4 * (1 - ease(clamp(a * 1.6))); c.save(); c.globalAlpha = clamp(a * 2); c.translate(540, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(-w / 2, -110, w, 160, 26); c.fill(); c.restore(); L.text(s, 540, y + 8 * sc, size * sc, '#ffd23f', clamp(a * 2), 'center', 'Space Grotesk', 0); }
// arrows all round a can pointing in (squeeze, orange) or out (fizz, cyan); held a little off the wall, wobbling with the beat
function squeeze(L, can, t, a, out = false, col = '#ff8a3d') {
  if (a <= 0) return; const c0 = can.world(v3(0, 0, 0)); const pc = L.project(c0); if (!pc) return;
  const edge = L.project(can.world(v3(can.R, 0, 0))), top = L.project(can.world(v3(0, can.H / 2, 0)));
  const rx = Math.abs(edge[0] - pc[0]), ry = Math.abs(top[1] - pc[1]);
  const pts = [[-1, -0.55], [-1, 0], [-1, 0.55], [1, -0.55], [1, 0], [1, 0.55], [0, -1.25]];
  for (const [sx, sy] of pts) { const w = 6 * Math.sin(t * 8 + sx * 2 + sy * 3); let x1, y1, x2, y2;
    if (sx) { const y = pc[1] + sy * ry * 0.8; const inner = pc[0] + sx * (rx + 18), outer = pc[0] + sx * (rx + 150); [x1, y1, x2, y2] = out ? [inner - sx * 30, y, outer + sx * w, y] : [outer + sx * w, y, inner, y]; }
    else { const x = pc[0]; const inner = pc[1] - ry - 22, outer = pc[1] - ry - 150; [x1, y1, x2, y2] = out ? [x, inner, x, outer - w] : [x, outer - w, x, inner]; }
    L.arrow(x1, y1, x2, y2, col, a, 11); }
}
function ellipseRing(L, can, v, a, col = '#6fd3ff') {   // a glowing hoop round the can at height fraction v
  if (a <= 0) return; const c = L.ctx; const y = (v - 0.5) * can.H; const N = 28; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 7; c.beginPath();
  for (let i = 0; i <= N; i++) { const an = i / N * Math.PI * 2; const p = L.project(can.world(v3(Math.sin(an) * can.R * 1.02, y, Math.cos(an) * can.R * 1.02))); if (!p) continue; i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
  c.stroke(); c.restore();
}
function plan(L, x, y, r, dent, a, ok) {   // 2D plan view of the can wall: a circle that flattens into panels
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(x - r - 40, y - r - 70, 2 * r + 80, 2 * r + 110, 22); c.fill();
  c.font = '800 26px "JetBrains Mono"'; c.fillStyle = '#9cc4ff'; c.textAlign = 'center'; c.fillText('FROM ABOVE', x, y - r - 30);
  c.strokeStyle = ok ? '#6fd3ff' : '#ffffff'; c.lineWidth = 8; c.beginPath();
  for (let i = 0; i <= 90; i++) { const an = i / 90 * Math.PI * 2; let rr = r; for (const pa of [Math.PI / 2, Math.PI / 2 + 1.2, Math.PI / 2 - 1.2]) { const d = Math.abs(wrapA(an - pa)); if (d < 0.6) rr -= dent * r * 0.32 * ease(clamp((0.6 - d) / 0.33)); }
    const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.stroke(); c.restore();
}
function cardboard(L, x, y, a) {   // folded card: a zig-zag between two flat sheets
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(x - 230, y - 90, 460, 180, 22); c.fill();
  c.strokeStyle = '#d9a86a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 190, y - 45); c.lineTo(x + 190, y - 45); c.moveTo(x - 190, y + 45); c.lineTo(x + 190, y + 45); c.stroke();
  c.beginPath(); for (let i = 0; i <= 12; i++) { const px = x - 190 + i * 380 / 12, py = y + (i % 2 ? -42 : 42); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore();
}
function sepia(L, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = 0.16 * a; c.fillStyle = '#8a5a2a'; c.fillRect(0, 0, 1080, 1920); c.restore(); }

// framing on the stack: front-right 3/4, low
function stackCam(L, dist, ty, yaw = 0.32, dy = 0.4, fov = 42, x0 = 0) { const tg = v3(x0, ty, 0.3); cam(L, v3(tg.x + Math.sin(yaw) * dist, ty + dy, tg.z + Math.cos(yaw) * dist), tg, fov); }
function chainDraw(L, stack, t, base) {
  CHAIN.forEach((e, i) => { const tl = e.t - base; if (t - tl > 0.6 || t < tl) return; const can = stack.cans[`${e.c},${e.r},0`]; const p = L.project(can.world(v3(0, 0, CR * 0.8)));
    burst(L, p, tl, t, 40); pop(L, i % 2 ? 'DENT!' : 'CRUNCH!', i % 2 ? 300 : 770, i % 2 ? 1230 : 1130, tl, t, '#ffd23f', 82, 0.45); });
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // frame 0: a pallet stack of smooth cans, a wall already caving in; a new dent every 0.48 s
    mode(L); light(L, 'wh'); dust(t); K.A.pose(t, CHAIN, FALLS);
    const u = seg(t, 0, T); stackCam(L, lerp(8.6, 8.1, u), 1.9, lerp(0.34, 0.28, u), 0.7, 42, 0.1);
    return (L) => { title(L); chainDraw(L, K.A, t, 0); };
  },
  s1(L, t, T) {   // more dents climbing the stack; at "one after another" the front topples, cans fall and roll; camera pulls back to reveal
    mode(L); light(L, 'wh'); const tc = L.T.h + t; dust(tc); K.A.pose(tc, CHAIN, FALLS);
    const c0 = COLL - L.T.h; const k = seg(t, c0 - 0.6, c0 + 1.4);
    const u = seg(t, 0, c0 - 0.6);
    stackCam(L, lerp(lerp(8.1, 8.6, u), 12.0, k), lerp(lerp(1.9, 2.4, u), 2.6, k), lerp(0.28, 0.4, k), lerp(0.7, 1.4, k), 42, lerp(0.1, 0.4, k));
    return (L) => {
      chainDraw(L, K.A, t, L.T.h);
      L.tag('IMAGINE THEM SMOOTH', 540, 300, 54, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s1', 2, 0) - 0.2, L.P('s1', 2, 0))));
      L.tag('ONE AFTER ANOTHER', 540, 300, 56, '#ffd23f', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.2)));
      FALLS.forEach((f, i) => { const tl = f.land - L.T.h; pop(L, i % 2 ? 'CLANG!' : 'CLATTER!', i % 2 ? 330 : 760, i % 2 ? 1180 : 1080, tl, t, '#ff8a3d', 84, 0.45); });
    };
  },
  s2(L, t, T) {   // THE CAUSE: one smooth can on the lab pedestal, goes x-ray: food + empty headspace = VACUUM; arrows push in from every side; a panel caves in
    mode(L); light(L, 'lab'); K.A.g.visible = false; const C = K.smooth; C.g.visible = true; K.food.visible = true;
    const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p3 = L.P('s2', 3, 0); const xr = seg(t, p1 + 0.3, p1 + 1.0) * (1 - seg(t, S2DENT - 0.45, S2DENT - 0.1)); C.xray(xr); K.food.material.opacity = 0.9 * xr * (1 - seg(t, S2DENT - 0.3, S2DENT)); K.food.visible = K.food.material.opacity > 0.02;
    const press = seg(t, p3, S2DENT); const d = seg(t, S2DENT - 0.05, S2DENT + 0.1);
    C.update({ rib: 0, panels: [[0.2, d * 0.95 + 0.04 * press * Math.sin(t * 30) * (1 - d), 0.6]], squash: 0 }); C.g.rotation.y = 0.3 * Math.sin(t * 0.3);
    const u = seg(t, 0, T); cam(L, LAB.clone().add(v3(lerp(1.4, 0.9, u), lerp(2.3, 2.1, u), lerp(5.4, 4.8, u))), LAB.clone().add(v3(0, 1.75, 0)), 40);
    return (L) => {
      L.tag('THE CAUSE?', 540, 300, 62, '#ffffff', seg(t, 0.05, 0.25) * (1 - seg(t, p1 - 0.15, p1)));
      L.tag('SEALED WITH THE AIR PUSHED OUT', 540, 300, 42, '#ffffff', seg(t, p1, p1 + 0.25) * (1 - seg(t, p2 - 0.2, p2)));
      const hs = L.project(C.world(v3(0, CH * 0.43, 0)));
      if (hs) { L.tag('VACUUM', hs[0], hs[1] - 6, 46, '#6fd3ff', seg(t, p2, p2 + 0.25)); }
      L.tag('LESS PUSHING BACK', 540, 300, 52, '#6fd3ff', seg(t, p2 + 0.2, p2 + 0.45) * (1 - seg(t, p3 - 0.2, p3)));
      squeeze(L, C, t, seg(t, p3, p3 + 0.3));
      L.tag('AIR PUSHES IN', 540, 300, 60, '#ff8a3d', seg(t, p3, p3 + 0.25));
      L.gauge(clamp(0.2 + 0.75 * seg(t, p3, S2DENT)), seg(t, p3 - 0.1, p3 + 0.2), 'WALL BENDING IN', 0.82, 470);
      const pd = L.project(C.world(v3(0, 0, CR * 0.8))); burst(L, pd, S2DENT, t, 50, '#ffd23f'); pop(L, 'CRUNCH!', 760, 1180, S2DENT, t, '#ffd23f', 96);
    };
  },
  s3(L, t, T) {   // the retort: a basket of cans rolls into a giant pressure cooker, the door swings shut, steam, dial climbs; then: stacked high on pallets
    mode(L); const p2 = L.P('s3', 2, 0); const W = t < p2 - 0.1;
    if (W) { light(L, 'ret'); K.A.g.visible = false;
      const bz = lerp(6.5, -5.5, ease(clamp((t - 0.2) / (RDOOR - 0.6)))); K.bask.position.set(0, 0.95, bz);
      const sh = seg(t, RDOOR - 0.5, RDOOR); K.door.rotation.y = lerp(1.9, 0, sh); steam(t, seg(t, RDOOR, RDOOR + 0.6)); K.steam.visible = t > RDOOR;
      K.needle.rotation.z = lerp(1.9, -1.4, seg(t, RDOOR + 0.2, p2 - 0.2)) + 0.05 * Math.sin(t * 20) * (t > RDOOR ? 1 : 0);
      const u = seg(t, 0, p2); cam(L, RET.clone().add(v3(lerp(11.5, 10.0, u), lerp(5.5, 6.2, u), lerp(14.5, 13.0, u))), RET.clone().add(v3(-0.5, 3.6, -2.5)), 46); }
    else { light(L, 'wh'); K.B.g.visible = false; K.A.pose(-5, [], []);
      const u = seg(t, p2 - 0.1, T); cam(L, v3(lerp(6, 4, u), lerp(10.5, 9.5, u), lerp(14, 12, u)), v3(0, 3.2, -6), 44); }
    return (L) => {
      L.tag('GIANT PRESSURE COOKER', 540, 300, 50, '#ffffff', W ? seg(t, 0.05, 0.3) : 0);
      L.tag('TO KILL GERMS', 540, 380, 44, '#ffd23f', W ? seg(t, L.P('s3', 0, 0.6), L.P('s3', 0, 0.8)) : 0);
      if (W) { const pc = L.project(RET.clone().add(v3(0, 3.8, 0.4))); const a = seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.3));
        if (pc && a > 0) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) L.arrow(pc[0] + dx * 300, pc[1] + dy * 300, pc[0] + dx * 120, pc[1] + dy * 120, '#ff8a3d', a, 12);
        L.tag('SQUEEZED FROM OUTSIDE', 540, 1180, 48, '#ff8a3d', seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.3))); pop(L, 'CLUNK!', 760, 1060, RDOOR, t, '#ffd23f', 90); }
      if (!W) { L.tag('STACKED HIGH', 540, 300, 62, '#ffd23f', seg(t, p2, p2 + 0.25)); const top = L.project(v3(0, 8.5, 0.5)), bot = L.project(v3(0, 1.2, 0.8));
        if (top && bot) L.arrow(top[0], top[1] - 60, bot[0], bot[1] - 200, '#ff8a3d', seg(t, p2 + 0.3, p2 + 0.6), 14);
        L.tag('WEIGHT', 540, 1180, 52, '#ff8a3d', seg(t, p2 + 0.4, p2 + 0.7)); }
    };
  },
  s4(L, t, T) {   // macro: a smooth can's wall buckles into flat panels, one, two, three; plan view inset; PANELLING stamp
    mode(L); light(L, 'lab'); K.A.g.visible = false; const C = K.smooth; C.g.visible = true;
    const n = S4DENTS.map((x) => seg(t, x - 0.04, x + 0.1)); const pre = 0.04 * Math.sin(t * 28) * seg(t, 0.8, S4DENTS[0]) * (1 - n[0]);
    C.update({ rib: 0, panels: [[0.0, 1.1 * n[0] + pre, 0.55], [1.15, n[1], 0.5], [-1.2, n[2], 0.5]], squash: 0.6 * n[2] });
    C.g.rotation.y = lerp(-0.35, 0.5, seg(t, S4DENTS[0], T));
    const u = seg(t, 0, T); cam(L, LAB.clone().add(v3(lerp(0.6, 1.0, u), lerp(2.0, 2.3, u), lerp(3.3, 3.9, u))), LAB.clone().add(v3(0, 1.72, 0)), 40);
    return (L) => {
      L.tag('THIN + SMOOTH', 540, 300, 60, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, S4DENTS[0] - 0.15, S4DENTS[0])));
      S4DENTS.forEach((x, i) => { pop(L, i === 1 ? 'DENT!' : 'CRUNCH!', [770, 310, 770][i], [1150, 1230, 1150][i], x, t, '#ffd23f', 90); });
      plan(L, 840, 600, 80, n[0] * 0.34 + n[1] * 0.33 + n[2] * 0.33, seg(t, S4DENTS[0] - 0.3, S4DENTS[0]), false);
      L.tag('FLAT DENTS', 540, 300, 64, '#ff8a3d', seg(t, S4DENTS[0], S4DENTS[0] + 0.2) * (1 - seg(t, L.P('s4', 3, 0) - 0.1, L.P('s4', 3, 0.1))));
      L.stamp('PANELLING', 540, 1140, '#d33b2c', seg(t, L.P('s4', 3, 0.3), L.P('s4', 3, 0.5)), 100, -0.07);
    };
  },
  s5(L, t, T) {   // 1810: a thick iron can on a rough table; hammer + chisel bang the lid open (CLANK x3)
    mode(L); light(L, 'old'); K.A.g.visible = false; K.flame.scale.set(1, 1 + 0.15 * Math.sin(t * 17), 1);
    const p4 = L.P('s5', 4, 0); const cut = S5HITS.filter((x) => t >= x).length; K.slot.scale.set(1, 1, 0.01 + cut / 3); K.slot.visible = cut > 0;
    const ch = cut >= 3 ? 1 : 0; K.chisel.visible = t > p4 - 0.4; K.ham.visible = t > p4 - 0.4;
    K.chisel.position.set(0.25 + 0.03 * cut, 1.28 - 0.04 * cut, 0.1 + 0.15 * cut); K.chisel.rotation.set(-0.15, 0, -0.25);
    const nh = S5HITS.find((x) => x > t - 0.12) ?? S5HITS[2] + 9; const ph = t - nh; const upA = ph < -0.3 ? 0.9 : ph < 0 ? 0.9 * (1 - ease(clamp((ph + 0.3) / 0.3))) : 0.9 * ease(clamp(ph / 0.25));
    K.ham.position.set(0.25 + 0.03 * cut + 1.9, 2.75 - 0.04 * cut, 0.1 + 0.15 * cut); K.ham.rotation.set(0, 0.2, -upA + 0.1 * ch);
    const u = seg(t, 0, T); const near = seg(t, p4 - 0.6, p4);
    cam(L, OLD.clone().add(v3(lerp(lerp(2.6, 1.6, u), 2.2, near), lerp(lerp(2.8, 2.4, u), 3.2, near), lerp(lerp(5.5, 4.6, u), 5.6, near))), OLD.clone().add(v3(lerp(0, 0.7, near), lerp(0.75, 1.75, near), 0)), 40);
    return (L) => {
      sepia(L, 1); year(L, '1810', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.4)) * (1 - seg(t, p4 - 0.3, p4 - 0.1)), 560);
      L.tag('THE FIRST TIN CANS', 540, 300, 54, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s5', 2, 0) - 0.2, L.P('s5', 2, 0))));
      L.tag('THICK IRON', 540, 300, 64, '#ffb27a', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.2)) * (1 - seg(t, p4 - 0.3, p4 - 0.1)));
      L.tag('HAMMER + CHISEL', 540, 300, 60, '#ffd23f', seg(t, p4, p4 + 0.2));
      const tip = L.project(OLD.clone().add(K.chisel.position).add(v3(0, -0.02, 0))); S5HITS.forEach((x, i) => { burst(L, tip, x, t, 36, '#ffd23f'); pop(L, i === 1 ? 'BANG!' : 'CLANK!', i === 1 ? 310 : 770, i === 1 ? 1220 : 1130, x, t, '#ffd23f', 92); });
    };
  },
  s6(L, t, T) {   // modern can: wall thickness bar shrinks (THICK IRON -> THIN STEEL); beading rollers press rings in as it spins; hoops glow; cardboard inset
    mode(L); light(L, 'lab'); K.A.g.visible = false; const C = K.ribbed; C.g.visible = true;
    const p2 = L.P('s6', 2, 0), p3 = L.P('s6', 3, 0), p4 = L.P('s6', 4, 0); const rib = seg(t, p2 + 0.4, L.P('s6', 2, 1) + 0.2);
    C.update({ rib, panels: [], squash: 0 }); C.g.rotation.y = t * 2.2 * (t < p3 ? 1 : 0.3);
    const rin = seg(t, p2 - 0.3, p2 + 0.4) * (1 - seg(t, p3 - 0.1, p3 + 0.3)); K.rollers.forEach((r, i) => { r.visible = rin > 0.01; r.position.x = (i ? 1 : -1) * lerp(2.4, 0.95, rin); r.rotation.y = -t * 5; });
    const u = seg(t, 0, T); cam(L, LAB.clone().add(v3(lerp(0.4, 1.0, u), lerp(2.2, 2.0, u), lerp(4.4, 3.8, u))), LAB.clone().add(v3(0, 1.72, 0)), 40);
    return (L) => {
      const a = seg(t, 0.05, 0.3) * (1 - seg(t, p2 - 0.3, p2 - 0.05));
      if (a > 0) { panel(L, 160, 1080, 760, 260, a); const th = lerp(70, 10, seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.8)));
        L.text('WALL THICKNESS', 540, 1150, 40, '#9cc4ff', a, 'center', 'JetBrains Mono', 0); const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = th > 35 ? '#8a7a6a' : '#c4cad2'; c.fillRect(260, 1240 - th / 2, 560, th); c.restore();
        L.text(th > 35 ? 'THICK IRON' : 'THIN STEEL', 540, 1318, 40, th > 35 ? '#ffb27a' : '#ffffff', a, 'center', 'JetBrains Mono', 0); }
      L.tag('ADD RINGS', 540, 300, 64, '#6fd3ff', seg(t, p2, p2 + 0.2) * (1 - seg(t, p3 - 0.1, p3)));
      for (let k = 0; k < 7; k++) ellipseRing(L, C, 0.16 + (k + 0.5) / 7 * 0.68, seg(t, p3 + 0.12 * k, p3 + 0.12 * k + 0.2) * (1 - 0.6 * seg(t, p4 + 0.4, p4 + 0.8)));
      L.tag('EACH RIDGE = A STIFF HOOP', 540, 300, 46, '#6fd3ff', seg(t, p3, p3 + 0.2) * (1 - seg(t, p4 - 0.1, p4)));
      cardboard(L, 540, 1200, seg(t, p4, p4 + 0.3)); L.tag('LIKE FOLDED CARDBOARD', 540, 300, 48, '#d9a86a', seg(t, p4, p4 + 0.2));
    };
  },
  s7(L, t, T) {   // the ridged can in x-ray, same squeeze arrows as s2; gauge stays green; IT HOLDS
    mode(L); light(L, 'lab'); K.A.g.visible = false; const C = K.ribbed; C.g.visible = true; K.food.visible = true; C.xray(0.85); K.food.material.opacity = 0.75;
    C.update({ rib: 1, panels: [[0.2, 0.012 * Math.sin(t * 30) * seg(t, 0.3, 1.0) * (1 - seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.3))), 0.6]], squash: 0 }); C.g.rotation.y = 0.3 * Math.sin(t * 0.3);
    const u = seg(t, 0, T); cam(L, LAB.clone().add(v3(lerp(0.9, 1.3, u), lerp(2.2, 2.3, u), lerp(5.0, 5.3, u))), LAB.clone().add(v3(0, 1.75, 0)), 40);
    return (L) => {
      L.tag('SQUEEZE IT AGAIN', 540, 300, 58, '#ffffff', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s7', 1, 0) - 0.15, L.P('s7', 1, 0))));
      squeeze(L, C, t, seg(t, 0.2, 0.5));
      for (let k = 0; k < 7; k++) ellipseRing(L, C, 0.16 + (k + 0.5) / 7 * 0.68, 0.8 * seg(t, L.P('s7', 1, 0) + 0.08 * k, L.P('s7', 1, 0) + 0.08 * k + 0.2));
      L.tag('RINGS KEEP IT ROUND', 540, 300, 56, '#6fd3ff', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.2)));
      L.gauge(clamp(0.2 + 0.12 * seg(t, 0.3, 2.0)), seg(t, 0.4, 0.7), 'WALL BENDING IN', 0.82, 470);
      L.tag('IT HOLDS!', 540, 1180, 72, '#5fe08a', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.2))); mark(L, 540, 1010, true, seg(t, L.P('s7', 3, 0.2), L.P('s7', 3, 0.5)));
    };
  },
  s8(L, t, T) {   // a fizzy drink can: x-ray bubbles, arrows push OUT; then EMPTY: grey pads squeeze it and it crumples
    mode(L); light(L, 'lab'); K.A.g.visible = false; const C = K.soda; C.g.visible = true;
    const p1 = L.P('s8', 1, 0), p3 = L.P('s8', 3, 0); const full = t < p3 - 0.1; const xr = seg(t, p1 - 0.2, p1 + 0.4) * (1 - seg(t, p3 - 0.5, p3 - 0.1)); C.xray(xr); bubbles(C, t, xr);
    const cr = seg(t, S8CRUSH - 0.05, S8CRUSH + 0.35); C.update({ rib: 0, panels: [], squash: 0, crush: cr });
    K.pads.forEach((p, i) => { p.visible = t > p3 - 0.2; p.position.set((i ? 1 : -1) * lerp(lerp(1.6, 0.62, seg(t, p3, S8CRUSH)) - 0.3 * cr, 2.0, seg(t, S8CRUSH + 0.4, S8CRUSH + 0.8)), 1.0 + 0.81, 0); });
    if (C.tab) C.tab.visible = true; C.g.rotation.y = 0.4 + 0.2 * Math.sin(t * 0.4);
    const u = seg(t, 0, T); cam(L, LAB.clone().add(v3(lerp(1.0, 0.7, u), lerp(2.3, 2.2, u), lerp(5.4, 5.0, u))), LAB.clone().add(v3(0, 1.8, 0)), 40);
    return (L) => {
      L.tag('FIZZY DRINK CAN: SMOOTH', 540, 300, 48, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.15, p1)));
      squeeze(L, C, t, seg(t, p1 + 0.2, p1 + 0.5) * (1 - seg(t, p3 - 0.5, p3 - 0.2)), true, '#6fd3ff');
      L.tag('FIZZ PUSHES OUT', 540, 300, 58, '#6fd3ff', seg(t, p1, p1 + 0.2) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      L.tag('= STIFF', 540, 380, 52, '#5fe08a', seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.2)) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      L.tag('EMPTY', 540, 300, 64, '#ff8a3d', seg(t, p3 - 0.1, p3 + 0.1));
      const pc = L.project(C.world(v3(0, 0, 0.5))); burst(L, pc, S8CRUSH, t, 60, '#ffd23f'); pop(L, 'CRUNCH!', 760, 1180, S8CRUSH, t, '#ffd23f', 100);
    };
  },
  s9(L, t, T) {   // hook framing, one after the other: smooth stack caves (3 dents) -> ridged stack holds; logo slam
    mode(L); light(L, 'wh'); dust(t + 20); const sw = L.P('s9', 1, 0) - 0.1; const A = t < sw;
    K.A.g.visible = A; K.B.g.visible = !A;
    if (A) { const ev = S9DENTS.map((x, i) => ({ c: ORDER[i][0], r: ORDER[i][1], t: x, panels: CHAIN[i].panels })); K.A.pose(t, ev, []); } else K.B.pose(0, [], []);
    const u = seg(t, 0, T); stackCam(L, lerp(8.8, 8.3, u), 1.9, 0.3, 0.7, 42, 0.1);
    return (L) => {
      L.tag('SMOOTH', 540, 300, 64, '#ff8a7a', A ? seg(t, 0.05, 0.2) : 0); mark(L, 540, 470, false, A ? seg(t, S9DENTS[1], S9DENTS[1] + 0.2) : 0, 0.9);
      S9DENTS.forEach((x, i) => pop(L, i % 2 ? 'DENT!' : 'CRUNCH!', i % 2 ? 300 : 770, i % 2 ? 1230 : 1130, x, t, '#ffd23f', 80, 0.4));
      const fade = 1 - seg(t, L.P('s9', 2, 0) - 0.2, L.P('s9', 2, 0.15));
      L.tag('RIDGED', 540, 300, 64, '#5fe08a', A ? 0 : seg(t, sw, sw + 0.15) * fade); mark(L, 540, 470, true, A ? 0 : seg(t, sw + 0.2, sw + 0.4) * fade, 0.9);
      L.logoSlam(L.P('s9', 2, 0.5), t, 540, 900, 440);
    };
  },
  s10(L, t, T) {   // end card: the ridged stack under the lamp, slow orbit; guess panel; FOLLOW + NEXT
    mode(L); light(L, 'wh'); dust(t + 40); K.A.g.visible = false; K.B.g.visible = true; K.B.pose(0, [], []);
    const u = seg(t, 0, T); stackCam(L, lerp(15.5, 14.0, u), 3.0, lerp(0.55, 0.25, u), 1.6, 42, 0.2);
    const p3 = L.P('s10', 3, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 100, 200, 880, 500, q); L.text('GUESS:', 540, 285, 52, '#ffffff', q); L.text('HOW MANY YEARS UNTIL', 540, 375, 58, COL.accent, q); L.text('THE CAN OPENER?', 540, 455, 62, COL.accent, q);
      const b = seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.3)) * (1 - seg(t, p3 - 0.2, p3)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 570); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-90, -55, 180, 110, 26); c.fill(); c.restore(); L.text('#?', 540, 600, 84, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT YOUR NUMBER ↓', 540, 665, 36, '#ffd23f', b);
      const f = seg(t, p3, p3 + 0.25); if (f > 0) { const c = L.ctx; c.save(); c.globalAlpha = f; c.translate(540, 470); c.scale(pulse, pulse); c.fillStyle = '#ff3b5c'; c.beginPath(); c.roundRect(-170, -58, 340, 116, 58); c.fill(); c.restore(); L.text('+ FOLLOW', 540, 492, 64, '#ffffff', f, 'center', 'Space Grotesk', 0); }
      L.tag('NEXT: WHY DO MICROWAVE', 540, 300, 46, COL.accent, seg(t, L.P('s10', 4, 0), L.P('s10', 4, 0.3)));
      L.tag('DOORS HAVE A MESH?', 540, 375, 50, COL.accent, seg(t, L.P('s10', 4, 0.2), L.P('s10', 4, 0.5)));
    };
  },
};
