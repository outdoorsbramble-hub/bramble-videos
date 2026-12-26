// ep24 low-poly: Why do padlocks have a tiny hole?
// No person (owner 2026-12-24). A laminated padlock on a frosty garden-gate hasp, filling the frame (ep20/ep22 IG lesson: a hand-sized
// object visibly breaking at frame 0, a new hit about every second for ~10 s).
// Hook ("what if", made clear by "Imagine one without it"): x-ray padlock at dawn, the water trapped inside has frozen: CRACK! at frame 0,
// another at ~0.9 s, ice squeezing out of the keyway at ~1.6 s; s1 the key goes in and won't turn. Then a TIME-LAPSE REWIND (new device:
// clock + sky cycle dusk rain -> night frost -> dawn) shows how it happened, and the drain hole pays it off.
// Facts (sources.md): the bottom hole is a drain (Monroe Engineering; House Digest; allpadlocks); trapped water rusts the insides (Monroe;
// House Digest); trapped water can freeze inside (allpadlocks; kenyans.co.ke) and ice expansion can break the internal parts (kenyans citing
// Family Handyman); freezing can jam a lock (Master Lock); water grows ~9 % on freezing (UIUC Physics Van; InspectAPedia); lubricant can be
// sprayed in through the hole to free a stuck lock (Monroe; allpadlocks).
// New look (unlike ep21-ep23: valley + train, night storm city, golden silo terminal): a frosty macro garden gate, a cut-away padlock
// with pins, springs and latch, a time-lapse clock, water freezing and growing inside, rust, an oil spray.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.1, tail: 0.25, epno: 24,
  extra: { h: 0.45, s1: 0.5, s2: 0.6, s3: 0.6, s4: 0.5, s5: 0.4, s6: 1.3, s7: 0.9, s8: 1.0 },
  music: { mood: 'tension' },
  hot: ['tiny', 'hole?', 'without', 'frozen', 'solid.', 'crack!', "won't", 'turn!', 'overnight.', 'rain', 'shackle,', 'gap.', 'no', 'way', 'out,', 'pools',
        'drops.', '9%', 'freezes,', 'pushes', 'everything:', 'pins,', 'springs,', 'latch.', 'jam', 'break', 'rusts', 'steel.', 'drain!', 'straight', 'back', 'out.',
        'puddle,', 'ice,', 'rust.', 'oil.', 'spray', 'free', 'frozen', 'shut.', 'pops', 'open.', 'reason.', 'how', 'many', 'holes', 'number!', 'next:', 'coins', 'ridges'],
  sfx: (L) => {
    const r = []; const T = L.T;
    CRACKS.forEach(([k, tc, g]) => { r.push([k, tc, 'ice', g]); r.push([k, tc, 'crack', 0.35 * g]); });
    r.push(['h', 0, 'wind', 0.25], ['h', 1.55, 'creak', 0.5], ['s1', 0, 'wind', 0.2]);
    r.push(['s1', KEYIN + 0.55, 'clank', 0.55], ['s1', L.P('s1', 4, 0.2), 'clank', 0.4], ['s1', L.P('s1', 4, 0.6), 'clank', 0.4]);
    r.push(['s2', 0.05, 'whoosh', 0.45], ['s2', 1.0, 'rain', 0.5], ['s2', L.P('s2', 4, 0.2), 'squelch', 0.18]);
    r.push(['s3', 0.05, 'whoosh', 0.35], ['s3', 0.5, 'wind', 0.3], ['s3', L.P('s3', 1, 0.6), 'creak', 0.4], ['s3', L.P('s3', 2, 0.5), 'creak', 0.5]);
    r.push(['s4', L.P('s4', 0, 0.6), 'clank', 0.5], ['s4', L.P('s4', 2, 0.1), 'whoosh', 0.2]);
    r.push(['s5', L.P('s5', 1, 0.2), 'whoosh', 0.35], ['s5', L.P('s5', 2, 0), 'ping', 0.35], ['s5', L.P('s5', 3, 0), 'rain', 0.35]);
    r.push(['s6', L.P('s6', 1, 0.3), 'hiss', 0.5], ['s6', S6OPEN - 0.1, 'click', 0.8]);
    r.push(['s7', S7JAM, 'clank', 0.45], ['s7', S7OPEN - 0.1, 'click', 0.8], ['s7', L.P('s7', 4, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s8', L.P('s8', 3, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 3, 'SOURCES: Monroe Engineering · House Digest'],
  ['s3', 1, 'SOURCES: UIUC Physics Van · InspectAPedia'],
  ['s4', 0, 'SOURCES: Master Lock · Family Handyman via Kenyans.co.ke'],
  ['s4', 2, 'SOURCES: Monroe Engineering · House Digest'],
  ['s5', 2, 'SOURCES: Monroe Engineering · allpadlocks · House Digest'],
  ['s6', 1, 'SOURCES: Monroe Engineering · allpadlocks'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// ---------- the padlock (1 unit = 5 cm; body 1.0 wide x 0.85 tall x 0.5 deep, centred on its own origin) ----------
const BW = 1.0, BH = 0.85, BD = 0.5, NPL = 9, PIN_Y = [-0.29, -0.17, -0.05, 0.07], PLUG_X = 0.06, HOLE_X = -0.3;
class Padlock {
  constructor(parent, hasHole) {
    this.g = new THREE.Group(); parent.add(this.g);          // pivot = top of the shackle (hangs on the hasp)
    this.b = new THREE.Group(); this.g.add(this.b); this.b.position.y = -1.13;   // shackle's inner top rests on the staple
    this.hasHole = hasHole;
    // laminated plates (transparent material so the body can go x-ray)
    this.plM = [0x9aa4ad, 0x8a949d].map((c) => mat(c, { metalness: 0.55, roughness: 0.38, transparent: true, opacity: 1 }));
    const ph = BH / NPL;
    for (let i = 0; i < NPL; i++) { const p = add(this.b, new THREE.BoxGeometry(BW, ph - 0.006, BD), this.plM[i % 2], 0, -BH / 2 + ph * (i + 0.5), 0); p.renderOrder = 3; }
    this.rivM = mat(0xc9d0d6, { metalness: 0.7, roughness: 0.3, transparent: true });
    for (const [x, z] of [[-0.42, 0.17], [0.42, 0.17], [-0.42, -0.17], [0.42, -0.17]]) { const r = add(this.b, new THREE.CylinderGeometry(0.035, 0.035, BH + 0.012, 8), this.rivM, x, 0, z); r.renderOrder = 3; }
    // bottom face: keyway slot + (maybe) the drain hole
    this.slot = add(this.b, new THREE.BoxGeometry(0.035, 0.012, 0.2), mat(0x111418), PLUG_X, -BH / 2 - 0.002, 0);
    add(this.b, new THREE.CylinderGeometry(0.12, 0.12, 0.01, 18), mat(0xc79a3a, { metalness: 0.6, roughness: 0.35 }), PLUG_X, -BH / 2 - 0.001, 0);
    this.hole = add(this.b, new THREE.CylinderGeometry(0.04, 0.04, 0.014, 12), mat(0x050607), HOLE_X, -BH / 2 - 0.003, 0); this.hole.visible = hasHole;
    // shackle: two legs + half torus, lifts when opened
    this.sh = new THREE.Group(); this.b.add(this.sh);
    const shM = mat(0xdfe5ea, { metalness: 0.85, roughness: 0.22 });
    add(this.sh, new THREE.CylinderGeometry(0.07, 0.07, 0.7, 12), shM, -0.3, 0.55, 0);
    add(this.sh, new THREE.CylinderGeometry(0.07, 0.07, 0.55, 12), shM, 0.3, 0.625, 0);
    const arc = add(this.sh, new THREE.TorusGeometry(0.3, 0.07, 10, 20, Math.PI), shM, 0, 0.9, 0);
    // insides (seen in x-ray)
    this.ins = new THREE.Group(); this.b.add(this.ins);
    add(this.ins, new THREE.BoxGeometry(0.92, 0.78, 0.02), mat(0x1a2230, { roughness: 1 }), 0, 0, -0.2);
    const brass = mat(0xd7a640, { metalness: 0.6, roughness: 0.32 }), steel = mat(0xb8c2ca, { metalness: 0.7, roughness: 0.3 });
    add(this.ins, new THREE.CylinderGeometry(0.12, 0.12, 0.56, 18), brass, PLUG_X, -0.14, 0);
    this.pins = []; this.springs = [];
    PIN_Y.forEach((y, i) => {
      const pg = new THREE.Group(); pg.position.set(0.25, y, 0); this.ins.add(pg);
      const a = add(pg, new THREE.CylinderGeometry(0.03, 0.03, 0.065, 10), brass, -0.035, 0, 0); a.rotation.z = Math.PI / 2;
      const c = add(pg, new THREE.CylinderGeometry(0.03, 0.03, 0.065, 10), brass, 0.035, 0, 0); c.rotation.z = Math.PI / 2;
      this.pins.push({ g: pg, a, c });
      const pts = []; for (let k = 0; k <= 48; k++) { const u = k / 48, an = u * Math.PI * 2 * 6; pts.push(v3(0.32 + 0.12 * u, y + 0.03 * Math.sin(an), 0.03 * Math.cos(an))); }
      this.springs.push(add(this.ins, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.007, 5), steel));
    });
    this.latch = add(this.ins, new THREE.BoxGeometry(0.46, 0.06, 0.12), steel, 0, 0.24, 0);
    for (const x of [-0.235, 0.235]) add(this.ins, new THREE.SphereGeometry(0.045, 10, 8), steel, x, 0.24, 0);
    // water, ice, crystals, ice spike from the keyway
    this.waterM = new THREE.MeshStandardMaterial({ color: 0x2e8fd8, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.72, emissive: 0x0a3a66, emissiveIntensity: 0.4 });
    this.water = add(this.ins, new THREE.BoxGeometry(0.88, 1, 0.36), this.waterM); this.water.renderOrder = 1;
    this.iceM = mat(0xdff6ff, { roughness: 0.25, metalness: 0.05, emissive: 0x6fb4d8, emissiveIntensity: 0.35, transparent: true, opacity: 0.93 });
    this.ice = add(this.ins, new THREE.BoxGeometry(0.88, 1, 0.36), this.iceM); this.ice.renderOrder = 1;
    this.nc = 34; this.cry = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035, 0), mat(0xf4fcff, { emissive: 0x9fd8f2, emissiveIntensity: 0.4 }), this.nc); this.cry.frustumCulled = false; this.ins.add(this.cry);
    this.spike = add(this.b, new THREE.ConeGeometry(0.05, 1, 5), this.iceM, PLUG_X, -BH / 2, 0); this.spike.rotation.x = Math.PI;
    // rust spots on pins and springs
    this.nr = 46; this.rust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.014, 0), mat(0xa4521f, { roughness: 1 }), this.nr); this.rust.frustumCulled = false; this.ins.add(this.rust);
    // frost specks on the outside (front, top, sides)
    this.nf = 320; this.frost = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0065, 0), mat(0xffffff, { roughness: 0.6, emissive: 0xbfdcef, emissiveIntensity: 0.3 }), this.nf); this.frost.frustumCulled = false; this.b.add(this.frost);
    const d = new THREE.Object3D(); this.frostPts = [];
    for (let i = 0; i < this.nf; i++) { const f = hash(i, 1); let p;
      if (f < 0.55) p = v3((hash(i, 2) - 0.5) * BW, (hash(i, 3) - 0.5) * BH, BD / 2 + 0.004);
      else if (f < 0.75) p = v3((hash(i, 2) - 0.5) * BW, BH / 2 + 0.004, (hash(i, 3) - 0.5) * BD);
      else p = v3((f < 0.87 ? -1 : 1) * (BW / 2 + 0.004), (hash(i, 3) - 0.5) * BH, (hash(i, 2) - 0.5) * BD);
      this.frostPts.push(p); }
    // key (enters from below into the keyway)
    this.key = new THREE.Group(); this.b.add(this.key);
    const kM = mat(0xc9a24a, { metalness: 0.7, roughness: 0.3 });
    add(this.key, new THREE.BoxGeometry(0.03, 0.4, 0.12), kM, 0, 0.2, 0);
    for (let k = 0; k < 4; k++) add(this.key, new THREE.BoxGeometry(0.03, 0.05, 0.04), kM, 0, 0.08 + k * 0.08, 0.075 + 0.015 * (k % 2));
    const bow = add(this.key, new THREE.TorusGeometry(0.13, 0.05, 8, 16), kM, 0, -0.14, 0); bow.rotation.y = Math.PI / 2;
    add(this.key, new THREE.BoxGeometry(0.05, 0.06, 0.16), kM, 0, -0.01, 0);
    this.update(0, {});
  }
  update(t, st) {
    const xr = st.xray ?? 0;
    this.plM.forEach((m) => { m.opacity = 1 - 0.72 * xr; m.depthWrite = xr < 0.05; });
    this.rivM.opacity = 1 - 0.6 * xr; this.rivM.depthWrite = xr < 0.05;
    this.ins.visible = xr > 0.02;
    this.g.rotation.z = st.swing ?? 0.02 * Math.sin(t * 1.3);
    this.g.position.set(st.x ?? 0, 1.025 + (st.y ?? 0), st.z ?? 0); this.g.visible = st.vis ?? true;
    this.sh.position.y = 0.2 * (st.open ?? 0);
    // water + ice: water level w (0..1 of 0.3 units), ice fraction f from the bottom, growth g (+9 %)
    const w = (st.water ?? 0) * 0.3, f = st.ice ?? 0, gr = 1 + 0.09 * (st.grow ?? 0);
    const hi = w * f * gr, hw = w * (1 - f);
    const y0 = -BH / 2 + 0.03;
    this.ice.visible = hi > 0.002; this.ice.scale.set(1 + 0.02 * (st.grow ?? 0), Math.max(0.001, hi), 1 + 0.03 * (st.grow ?? 0)); this.ice.position.set(0, y0 + hi / 2, 0);
    this.water.visible = hw > 0.002; this.water.scale.set(1, Math.max(0.001, hw), 1); this.water.position.set(0, y0 + hi + hw / 2 + 0.002 * Math.sin(t * 9), 0);
    const d = new THREE.Object3D(); const cs = f > 0.05 ? (0.4 + 0.8 * f) * (st.ice ?? 0) : 0;
    for (let i = 0; i < this.nc; i++) { d.position.set((hash(i, 11) - 0.5) * 0.84, y0 + hi + 0.005, (hash(i, 12) - 0.5) * 0.32); d.rotation.set(hash(i, 13) * 3, hash(i, 14) * 3, 0);
      d.scale.setScalar(cs * (0.5 + hash(i, 15)) * (hw > 0.01 ? 0 : 1)); d.updateMatrix(); this.cry.setMatrixAt(i, d.matrix); }
    this.cry.instanceMatrix.needsUpdate = true;
    const sp = st.spike ?? 0; this.spike.visible = sp > 0.01; this.spike.scale.set(1, 0.001 + 0.14 * sp, 1); this.spike.position.y = -BH / 2 - 0.07 * sp;
    // broken pin (stack 1 splits apart), ice pushing the pins/springs
    const br = st.broken ?? 0, push = 0.015 * (st.grow ?? 0);
    this.pins.forEach((p, i) => { p.g.position.y = PIN_Y[i] + push * (i < 2 ? 1 : 0.4);
      if (i === 1) { p.a.position.set(-0.035 - 0.03 * br, 0.02 * br, 0); p.a.rotation.set(0, 0, Math.PI / 2 + 0.5 * br); p.c.position.set(0.035 + 0.02 * br, -0.015 * br, 0); p.c.rotation.set(0, 0, Math.PI / 2 - 0.3 * br); } });
    this.springs.forEach((s, i) => { s.position.y = push * (i < 2 ? 1 : 0.4); });
    const ru = st.rust ?? 0;
    for (let i = 0; i < this.nr; i++) { const k = i % 4, on = hash(i, 21) < ru;
      d.position.set(0.2 + 0.26 * hash(i, 22), PIN_Y[k] + (hash(i, 23) - 0.5) * 0.05, (hash(i, 24) - 0.5) * 0.06); d.rotation.set(0, 0, 0);
      d.scale.setScalar(on ? (0.6 + 0.9 * hash(i, 25)) * clamp((ru - hash(i, 21)) * 6) : 0); d.updateMatrix(); this.rust.setMatrixAt(i, d.matrix); }
    this.rust.instanceMatrix.needsUpdate = true;
    const fr = (st.frost ?? 0) * (1 - 0.75 * xr);
    this.frostPts.forEach((p, i) => { d.position.copy(p); d.rotation.set(hash(i, 4) * 3, hash(i, 5) * 3, 0); d.scale.set(1.6, 0.4, 1.6).multiplyScalar(hash(i, 6) < fr ? 0.7 + 1.2 * hash(i, 7) : 0); d.updateMatrix(); this.frost.setMatrixAt(i, d.matrix); });
    this.frost.instanceMatrix.needsUpdate = true;
    const k = st.key; this.key.visible = !!k;
    if (k) { this.key.position.set(PLUG_X, -BH / 2 - 0.42 + 0.36 * (k.in ?? 0), 0); this.key.rotation.set(0, (k.turn ?? 0), 0); }
  }
  world(x, y, z) { this.g.updateMatrixWorld(true); return this.b.localToWorld(v3(x, y, z)); }
}

// ---------- world ----------
let CRACKS = [], KEYIN = 0, S6OPEN = 0, S7JAM = 0, S7OPEN = 0;
const HASP_X = [0, -0.85, 0.85];
export function setup(L) {
  L.lights(v3(0.6, 0.7, 0.9), 6); K = {}; L.camera.near = 0.03; L.camera.far = 900;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.near = 1; K.sun.shadow.camera.far = 60;
  K.sun.shadow.bias = -0.0005; K.sun.shadow.camera.updateProjectionMatrix();
  K.skies = {
    dawn: skyTex([[0, '#3f6fa8'], [0.55, '#e7a3a0'], [0.8, '#f6c99a'], [1, '#f8dcc0']]),
    dusk: skyTex([[0, '#2f3d52'], [0.6, '#5d6b7c'], [1, '#7f8a96']]),
    night: skyTex([[0, '#070d1e'], [0.6, '#14234a'], [1, '#22355e']]),
    day: skyTex([[0, '#5a9be0'], [0.6, '#b9d9f2'], [1, '#e6f1f8']]),
  };
  L.scene.fog = new THREE.Fog(0xf3d2bb, 14, 160);
  const T = L.T;
  KEYIN = L.P('s1', 4, 0) - 0.9;
  CRACKS = [['h', 0, 1.0], ['h', 0.9, 0.85], ['s1', L.P('s1', 3, 0), 1.0], ['s1', 1.1, 0.6], ['s3', L.P('s3', 2, 0.6), 0.7], ['s3', L.P('s3', 5, 0.2), 0.9], ['s4', L.P('s4', 1, 0.3), 0.9]];
  S6OPEN = L.P('s6', 1, 1) + 0.45; S7JAM = L.P('s7', 1, 0); S7OPEN = L.P('s7', 3, 0.15);

  // gate: vertical boards + cross rail, frost speckles
  const woodTex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#8a6a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(60,40,25,${0.1 + 0.15 * hash(i, 1)})`; c.lineWidth = 1 + 3 * hash(i, 2); c.beginPath(); const x = hash(i, 3) * w; c.moveTo(x, 0); c.bezierCurveTo(x + 10 * (hash(i, 4) - 0.5), h * 0.3, x - 8, h * 0.6, x + 6 * (hash(i, 5) - 0.5), h); c.stroke(); }
    c.fillStyle = 'rgba(240,248,255,0.55)'; for (let i = 0; i < 500; i++) { c.beginPath(); c.arc(hash(i, 6) * w, hash(i, 7) * h, 0.8 + 1.8 * hash(i, 8), 0, 7); c.fill(); } });
  const woodM = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 });
  for (let i = -4; i <= 4; i++) add(L.scene, new THREE.BoxGeometry(1.97, 40, 0.3), woodM, i * 2.0, -4, -0.75);
  add(L.scene, new THREE.BoxGeometry(18, 40, 0.05), mat(0x2a1f16), 0, -4, -0.95);
  add(L.scene, new THREE.BoxGeometry(18, 1.6, 0.3), woodM, 0, -2.4, -0.45);
  // hasps: plate on the gate + staple loop the shackle hangs through
  K.hasps = HASP_X.map((x) => { const h = new THREE.Group(); h.position.x = x; L.scene.add(h);
    const hm = mat(0x6b7178, { metalness: 0.6, roughness: 0.45 });
    add(h, new THREE.BoxGeometry(0.62, 1.9, 0.05), hm, 0, 1.05, -0.57);
    for (const yy of [0.35, 1.75]) add(h, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 8), mat(0x3a3f44), 0, yy, -0.53).rotation.x = Math.PI / 2;
    const path = new THREE.CurvePath(); path.add(new THREE.LineCurve3(v3(0, 0.98, -0.56), v3(0, 0.98, 0.0)));
    path.add(new THREE.QuadraticBezierCurve3(v3(0, 0.98, 0.0), v3(0, 1.15, 0.26), v3(0, 1.32, 0.0))); path.add(new THREE.LineCurve3(v3(0, 1.32, 0.0), v3(0, 1.32, -0.56)));
    add(h, new THREE.TubeGeometry(path, 40, 0.045, 8), mat(0xaab2ba, { metalness: 0.75, roughness: 0.3 }));
    return h; });
  // the garden behind: snowy lawn, hedge, trees, a house with a lit window, a fence
  add(L.scene, new THREE.BoxGeometry(800, 1, 800), mat(0xeef3f7, { roughness: 1 }), 0, -25, -300);
  K.trees = [];
  for (let i = 0; i < 9; i++) { const tr = new THREE.Group(); tr.position.set(-90 + i * 22 + 8 * hash(i, 1), -24.5, -60 - 50 * hash(i, 2)); L.scene.add(tr);
    add(tr, new THREE.CylinderGeometry(1.2, 1.8, 14, 6), mat(0x4a3628), 0, 7, 0);
    const cr = add(tr, new THREE.ConeGeometry(8 + 3 * hash(i, 3), 26, 7), mat(i % 2 ? 0x2f5a44 : 0x3a6a4c), 0, 24, 0); add(tr, new THREE.ConeGeometry(5.5, 9, 7), mat(0xf4f8fb), 0, 33, 0); K.trees.push(tr); }
  const house = new THREE.Group(); house.position.set(40, -24.5, -140); L.scene.add(house);
  add(house, new THREE.BoxGeometry(60, 40, 30), mat(0xb5755a), 0, 20, 0); const roof = add(house, new THREE.ConeGeometry(45, 22, 4), mat(0x3d3f4a), 0, 51, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.55);
  add(house, new THREE.BoxGeometry(62, 2, 32), mat(0xf4f8fb), 0, 40.5, 0);
  K.winM = mat(0xffd27a, { emissive: 0xffb84a, emissiveIntensity: 0.6 });
  for (const [x, y] of [[-15, 12], [15, 12], [-15, 30], [15, 30]]) add(house, new THREE.BoxGeometry(9, 9, 0.6), K.winM, x, y, 15.2);
  for (let i = 0; i < 30; i++) add(L.scene, new THREE.BoxGeometry(1.4, 12, 0.6), mat(0x7c5f45), -120 + i * 8, -19, -40);
  // stars + moon (night)
  K.stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 120); K.stars.frustumCulled = false; L.scene.add(K.stars);
  const d = new THREE.Object3D(); for (let i = 0; i < 120; i++) { d.position.set((hash(i, 31) - 0.5) * 500, 10 + hash(i, 32) * 260, -300); d.scale.setScalar(0.5 + hash(i, 33)); d.updateMatrix(); K.stars.setMatrixAt(i, d.matrix); }
  K.moon = add(L.scene, new THREE.SphereGeometry(12, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf2f4ff }), -80, 150, -290);
  // rain streaks + water drops (around the lock)
  K.nr = 220; K.rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.28, 0.008), new THREE.MeshBasicMaterial({ color: 0xcfe2f2, transparent: true, opacity: 0.55 }), K.nr); K.rain.frustumCulled = false; L.scene.add(K.rain);
  K.nd = 40; K.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8fc8f0, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 }), K.nd); K.drops.frustumCulled = false; L.scene.add(K.drops);
  // oil can + mist
  K.can = new THREE.Group(); L.scene.add(K.can);
  add(K.can, new THREE.CylinderGeometry(0.28, 0.28, 1.0, 16), mat(0xc8352b, { metalness: 0.3, roughness: 0.4 }), 0, -0.5, 0);
  add(K.can, new THREE.CylinderGeometry(0.2, 0.28, 0.14, 16), mat(0xd9dde2, { metalness: 0.7, roughness: 0.3 }), 0, 0.07, 0);
  add(K.can, new THREE.BoxGeometry(0.12, 0.1, 0.12), mat(0x222222), 0, 0.19, 0);
  add(K.can, new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), mat(0xd0352b), 0, 0.5, 0);
  K.nm = 50; K.mist = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.02, 0), new THREE.MeshStandardMaterial({ color: 0xe8c66a, transparent: true, opacity: 0.7, roughness: 0.3 }), K.nm); K.mist.frustumCulled = false; L.scene.add(K.mist);
  // padlocks: 0 = no hole (the what-if), 1 = with hole, 2 = second no-hole for the comparison
  K.A = new Padlock(L.scene, false); K.B = new Padlock(L.scene, true); K.C = new Padlock(L.scene, false);
}

function sky(L, m, u = 0) {   // time-of-day presets
  const P = {
    dawn: { bg: 'dawn', fog: 0xf3d2bb, hemi: [0xffe6d6, 0x8a98b0, 1.25], sun: [0xffc89a, 2.4], win: 0.25, stars: false },
    dusk: { bg: 'dusk', fog: 0x7f8a96, hemi: [0xb8c4d2, 0x4a5260, 1.0], sun: [0xc8d4e6, 0.9], win: 0.9, stars: false },
    night: { bg: 'night', fog: 0x1c2b4c, hemi: [0x6f88c0, 0x1a2236, 0.75], sun: [0x9fb8ff, 0.8], win: 1.0, stars: true },
    day: { bg: 'day', fog: 0xe6f1f8, hemi: [0xf0f6ff, 0x8a9aa8, 1.35], sun: [0xfff4e0, 2.6], win: 0.0, stars: false },
  }[m];
  L.scene.background = K.skies[P.bg]; L.scene.fog.color.setHex(P.fog);
  K.hemi.color.setHex(P.hemi[0]); K.hemi.groundColor.setHex(P.hemi[1]); K.hemi.intensity = P.hemi[2];
  K.sun.color.setHex(P.sun[0]); K.sun.intensity = P.sun[1]; K.winM.emissiveIntensity = P.win; K.stars.visible = K.moon.visible = P.stars;
}
function cam(L, E, T, fov = 36) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(0.6, 0.7, 0.9).multiplyScalar(12)); }
function mode(L) {
  K.A.g.visible = K.B.g.visible = K.C.g.visible = false; K.hasps.forEach((h, i) => (h.visible = i === 0));
  K.rain.visible = false; K.drops.visible = false; K.can.visible = false; K.mist.visible = false;
}
function life(t) { K.trees.forEach((tr, i) => (tr.rotation.z = 0.01 * Math.sin(t * 0.9 + i))); }
function rain(L, t, a = 1, cx = 0, cz = 0.4) {
  K.rain.visible = a > 0.01; if (!K.rain.visible) return; const d = new THREE.Object3D();
  for (let i = 0; i < K.nr; i++) { const sp = 7 + 3 * hash(i, 41); const y = 3 - ((t * sp + hash(i, 42) * 6) % 6);
    d.position.set(cx + (hash(i, 43) - 0.5) * 5, y, cz + (hash(i, 44) - 0.5) * 4 - 0.5); d.rotation.set(0, 0, 0.12); d.scale.setScalar(hash(i, 45) < a ? 1 : 0); d.updateMatrix(); K.rain.setMatrixAt(i, d.matrix); }
  K.rain.instanceMatrix.needsUpdate = true;
}
// drops: 'in' = sliding down the shackle legs into the body; 'out' = falling from the drain hole
function drops(L, P, t, kind, a = 1) {
  K.drops.visible = a > 0.01; if (!K.drops.visible) return; const d = new THREE.Object3D();
  for (let i = 0; i < K.nd; i++) { let p;
    const u = (t * (kind === 'out' ? 0.9 : 0.55) + hash(i, 51)) % 1;
    if (kind === 'in') { const sd = hash(i, 52) < 0.5 ? -1 : 1, lx = sd * 0.37;
      p = u < 0.5 ? P.world(lx, lerp(1.15, BH / 2, u / 0.5), 0.03) : P.world(lx * 0.85, lerp(BH / 2, -BH / 2 + 0.05, (u - 0.5) / 0.5), 0.03);
      if (i % 3 === 0) p = P.world((hash(i, 54) - 0.5) * 0.9, lerp(BH / 2 + 0.01, -BH / 2 + 0.05, u), BD / 2 + 0.03);   // trickling into the seams on the front
    } else { const y = -BH / 2 - 0.05 - u * u * 3.2; p = P.world(HOLE_X, y, 0); }
    d.position.copy(p); d.scale.set(1, kind === 'out' ? 1.4 : 1.1, 1).multiplyScalar(hash(i, 55) < a ? 0.8 + 0.4 * hash(i, 56) : 0); d.updateMatrix(); K.drops.setMatrixAt(i, d.matrix); }
  K.drops.instanceMatrix.needsUpdate = true;
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do padlocks have a', 540, 245, 74, '#ffffff', a); L.text('TINY HOLE?', 540, 375, 124, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function burst(L, p, t0, t, r = 90) { const u = t - t0; if (!p || u < 0 || u > 0.35) return; const c = L.ctx; c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 1 - u / 0.35;
  for (let i = 0; i < 12; i++) { const a = Math.PI * 2 * i / 12, d0 = r * (0.6 + u * 2), d1 = d0 + 40; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1); c.stroke(); } c.restore(); }
// jagged crack that grows from a screen point (stays once grown)
function crack(L, p, t0, t, seed, len = 160, a = 1) { const u = seg(t, t0, t0 + 0.18); if (!p || u <= 0 || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let br = 0; br < 3; br++) { let x = p[0], y = p[1], an = hash(seed, br) * 6.283; c.beginPath(); c.moveTo(x, y); const n = Math.ceil(6 * u);
    for (let k = 0; k < n; k++) { an += (hash(seed + k, br + 7) - 0.5) * 1.3; const l = len / 6 * (br ? 0.6 : 1); x += Math.cos(an) * l; y += Math.sin(an) * l; c.lineTo(x, y); }
    c.strokeStyle = 'rgba(10,14,20,0.9)'; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#f4fbff'; c.lineWidth = 4; c.stroke(); } c.restore(); }
// analog clock HUD with a time label; h in hours (0..24)
function clock(L, x, y, r, h, label, a, rew = false) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,18,28,0.88)'; c.beginPath(); c.arc(x, y, r + 14, 0, 7); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#1a2230'; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; c.lineWidth = i % 3 ? 3 : 6; c.beginPath(); c.moveTo(x + Math.sin(an) * r * 0.8, y - Math.cos(an) * r * 0.8); c.lineTo(x + Math.sin(an) * r * 0.93, y - Math.cos(an) * r * 0.93); c.stroke(); }
  const ah = (h % 12) / 12 * Math.PI * 2, am = (h % 1) * Math.PI * 2;
  c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5); c.stroke();
  c.strokeStyle = '#d33b2c'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78); c.stroke();
  c.fillStyle = '#1a2230'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.restore();
  L.text(label, x, y + r + 62, 46, rew ? '#ffd23f' : '#ffffff', a, 'center', 'JetBrains Mono', 8);
}
function thermo(L, x, y, h, v, label, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 34, y - 20, 68, h + 80, 34); c.fill();
  c.fillStyle = '#eee'; c.beginPath(); c.roundRect(x - 12, y, 24, h, 12); c.fill(); const col = v < 0.35 ? '#5fb8ff' : '#e8402e'; c.fillStyle = col; const hh = h * clamp(v); c.beginPath(); c.roundRect(x - 12, y + h - hh, 24, hh + 10, 12); c.fill();
  c.beginPath(); c.arc(x, y + h + 22, 24, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 26, y + h * 0.65); c.lineTo(x + 26, y + h * 0.65); c.stroke(); c.restore();
  L.text('0°C', x - 70, y + h * 0.65 + 12, 30, '#ffffff', a, 'center', 'JetBrains Mono', 6); if (label) L.text(label, x, y + h + 100, 34, col, a, 'center', 'JetBrains Mono', 7); }
function ring(L, p, r, a, col = '#ffd23f', t = 0) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(p[0], p[1], r * (1 + 0.06 * Math.sin(t * 7)), 0, 7); c.stroke(); c.restore(); }
function pushArrows(L, P, a, len = 60) { if (a <= 0) return;
  for (const [x, y, dx, dy] of [[-0.3, -0.33, -1, 0], [0.3, -0.33, 1, 0], [-0.15, -0.3, 0, 1], [0.15, -0.3, 0, 1], [0, -0.38, 0, -1]]) {
    const p0 = L.project(P.world(x, y, 0.2)), p1 = L.project(P.world(x + dx * 0.1, y + dy * 0.1, 0.2)); if (!p0 || !p1) continue;
    const ddx = p1[0] - p0[0], ddy = p1[1] - p0[1], d = Math.hypot(ddx, ddy) || 1; L.arrow(p0[0], p0[1], p0[0] + ddx / d * len, p0[1] + ddy / d * len, COL.accent, a, 10); } }
function label(L, P, x, y, s, col, a, dx = 0, dy = -120) { const p = L.project(P.world(x, y, 0.1)); if (!p || a <= 0) return; L.arrow(p[0] + dx * 0.75, p[1] + dy * 0.75, p[0] + dx * 0.12, p[1] + dy * 0.12, col, a, 7); L.tag(s, p[0] + dx, p[1] + dy, 40, col, a); }

// standard framing: the lock body fills most of the width, sitting between title and captions
const LOOK_T = v3(0, -0.3, 0);
function front(t, T, dist = 4.0, yaw = 0.35, el = 0.12, tgt = LOOK_T) { const u = seg(t, 0, T);
  const d = dist * lerp(1, 0.94, u), a = yaw + 0.05 * u; return [v3(Math.sin(a) * d, tgt.y + el * d, Math.cos(a) * d), tgt]; }

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // dawn, x-ray: the lock is frozen solid; CRACK at 0, CRACK at 0.9, ice squeezes out of the keyway at ~1.5 s
    mode(L); sky(L, 'dawn'); life(t);
    K.A.update(t, { xray: 1, water: 1, ice: 1, grow: 1, frost: 0.9, spike: seg(t, 1.45, 2.1), broken: seg(t, 0.85, 1.0), swing: 0.03 * Math.sin(t * 9) * Math.exp(-t * 2) + 0.012 * Math.exp(-Math.max(0, t - 0.9) * 3) * Math.sin((t - 0.9) * 14) * (t > 0.9 ? 1 : 0) });
    const [E, Tg] = front(t, T, 5.2, 0.3, 0.06, v3(0, 0.3, 0)); cam(L, E, Tg, 36);
    return (L) => {
      title(L);
      const p0 = L.project(K.A.world(0.3, -0.33, 0.25)), p1 = L.project(K.A.world(0.25, PIN_Y[1], 0.1)), p2 = L.project(K.A.world(PLUG_X, -BH / 2 - 0.08, 0));
      crack(L, p0, -0.3, t, 3, 170); crack(L, p1, 0.9, t, 9, 150); burst(L, p0, 0, t, 70); burst(L, p1, 0.9, t, 60);
      pop(L, 'CRACK!', 330, 640, 0, t, '#ffd23f', 120, 1.0); pop(L, 'CRACK!', 760, 720, 0.9, t, '#ffd23f', 104, 0.9);
      L.tag('FROZEN SOLID', 540, 540, 46, '#bfe8ff', seg(t, 1.5, 1.8));
    };
  },
  s1(L, t, T) {   // outside view, frost: the key slides in from below, clunks, won't turn (jiggles); CRACK; ice + crack still visible in a half x-ray
    mode(L); sky(L, 'dawn'); const tc = L.T.h + t; life(tc);
    const kin = seg(t, KEYIN, KEYIN + 0.55), p4 = L.P('s1', 4, 0);
    const jig = t > p4 ? 0.12 * Math.sin((t - p4) * 26) * Math.exp(-((t - p4) % 0.8) * 3) : 0;
    const xr = 0.55 + 0.45 * seg(t, L.P('s1', 3, 0) - 0.3, L.P('s1', 3, 0));
    K.A.update(tc, { xray: xr, water: 1, ice: 1, grow: 1, frost: 1, spike: 1, broken: 1, key: { in: kin, turn: jig } });
    const u = seg(t, 0, T); const E = v3(lerp(1.5, 1.2, u), lerp(-1.0, -0.9, u), lerp(4.4, 4.1, u)); cam(L, E, v3(0, -0.25, 0), 36);
    return (L) => {
      L.tag('IMAGINE: NO HOLE', 540, 300, 50, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s1', 1, 0) - 0.1, L.P('s1', 1, 0) + 0.1)));
      const p1 = L.project(K.A.world(0.25, PIN_Y[1], 0.1)), p0 = L.project(K.A.world(0.3, -0.33, 0.25)), p3 = L.project(K.A.world(-0.3, -0.2, 0.25));
      crack(L, p0, -5, t, 3, 170, xr); crack(L, p1, -5, t, 9, 150, xr); crack(L, p3, CRACKS[3][1], t, 15, 140, xr);
      const tc3 = L.P('s1', 3, 0); const pp = L.project(K.A.world(-0.1, -0.25, 0.25)); crack(L, pp, tc3, t, 21, 190); burst(L, pp, tc3, t, 90);
      pop(L, 'CRACK!', 540, 560, tc3, t, '#ffd23f', 140, 1.0); pop(L, 'CRACK!', 300, 700, CRACKS[3][1], t, '#ffd23f', 90, 0.8);
      L.tag('FROZEN SOLID', 540, 300, 50, '#bfe8ff', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)) * (1 - seg(t, tc3 - 0.1, tc3)));
      L.tag("KEY WON'T TURN", 540, 300, 52, COL.accent, seg(t, p4, p4 + 0.25));
      if (t > p4) { const kp = L.project(K.A.world(PLUG_X, -BH / 2 - 0.25, 0)); if (kp) { const c = L.ctx; c.save(); c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.globalAlpha = 0.8; for (const sd of [-1, 1]) { c.beginPath(); c.arc(kp[0], kp[1], 120, -Math.PI / 2 + sd * 0.4, -Math.PI / 2 + sd * 1.1, sd < 0); c.stroke(); } c.restore(); } }
    };
  },
  s2(L, t, T) {   // REWIND: clock spins back to 6 PM, dusk rain; drops run down the shackle and into the seams; water pools inside (x-ray)
    mode(L); const p1 = L.P('s2', 1, 0), p3 = L.P('s2', 3, 0); const rew = seg(t, 0, 1.2);
    sky(L, t < 0.6 ? 'dawn' : 'dusk'); life(t);
    const lvl = seg(t, p1 + 0.5, T - 0.3);
    K.A.update(t, { xray: seg(t, p1 + 0.1, p1 + 0.6), water: lvl, frost: 0, key: null });
    rain(L, t, seg(t, 0.6, 1.2)); drops(L, K.A, t, 'in', seg(t, p1, p1 + 0.4));
    const [E, Tg] = front(t, T, 6.0, -0.3, 0.05, v3(0, 0.32, 0)); cam(L, E, Tg, 36);
    return (L) => {
      const hrs = 7.5 - 1.5 * rew + (t > 1.2 ? 0.25 * (t - 1.2) / (T - 1.2) : 0);
      const ra = (1 - seg(t, T - 0.4, T));
      if (t < 1.2) { const c = L.ctx; c.save(); c.globalAlpha = 0.18 * Math.sin(Math.PI * t / 1.2); c.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { const y = (hash(i, 61) * 1920 + t * 2600) % 1920; c.fillRect(0, y, 1080, 4); } c.restore(); }
      clock(L, 880, 330, 90, t < 1.2 ? 7.5 - rew * 13.5 : 18 + 0.25 * (t - 1.2) / (T - 1.2), t < 1.2 ? '◀◀ REWIND' : '6 PM', ra, t < 1.2);
      L.tag('THE NIGHT BEFORE', 360, 300, 46, '#ffffff', seg(t, 0.3, 0.6) * (1 - seg(t, p1 - 0.2, p1)));
      L.tag('RAIN RUNS IN', 360, 300, 48, COL.cyan, seg(t, p1, p1 + 0.3) * (1 - seg(t, p3 - 0.2, p3)));
      L.tag('NO WAY OUT', 360, 300, 50, COL.accent, seg(t, p3, p3 + 0.3));
      if (lvl > 0.1) label(L, K.A, -0.2, -0.33, 'WATER', COL.cyan, seg(t, p3 + 0.3, p3 + 0.6), -60, -300);
    };
  },
  s3(L, t, T) {   // night: clock to 3 AM, thermometer below 0; the water freezes from the bottom and grows; arrows push on pins, springs, latch
    mode(L); sky(L, 'night'); life(t);
    const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0);
    const f = seg(t, p1 - 0.2, p1 + 2.0), g = seg(t, p1 + 1.2, p2 + 0.6);
    K.A.update(t, { xray: 1, water: 1, ice: f, grow: g, frost: seg(t, 0.5, p2) });
    const u = seg(t, 0, T); cam(L, v3(lerp(-0.3, -0.15, u), lerp(0.05, 0.0, u), lerp(3.9, 3.5, u)), v3(0, -0.08, 0), 36);
    return (L) => {
      const tv = 1 - seg(t, 0.1, p1 + 0.3);
      clock(L, 880, 330, 90, 18.25 + 9 * seg(t, 0, p1), seg(t, 0, p1) > 0.95 ? '3 AM' : '', 1);
      thermo(L, 150, 240, 190, 0.2 + 0.6 * tv, tv < 0.3 ? 'BELOW 0°C' : '', seg(t, 0.1, 0.4));
      L.tag('+9% WHEN IT FREEZES', 540, 560, 50, '#bfe8ff', seg(t, p1 + 0.6, p1 + 0.9) * (1 - seg(t, p2 + 0.4, p2 + 0.7)));
      pushArrows(L, K.A, seg(t, p2, p2 + 0.4) * (0.75 + 0.25 * Math.sin(t * 8)), 70);
      label(L, K.A, 0.25, PIN_Y[2], 'PINS', '#ffd23f', seg(t, p3, p3 + 0.2), -260, -170);
      label(L, K.A, 0.42, PIN_Y[3], 'SPRINGS', '#ffd23f', seg(t, p4, p4 + 0.2), -40, -330);
      label(L, K.A, 0, 0.24, 'LATCH', '#ffd23f', seg(t, p5, p5 + 0.2), -200, -150);
      const c1 = CRACKS[4][1], c2 = CRACKS[5][1];
      const q1 = L.project(K.A.world(-0.2, -0.3, 0.2)), q2 = L.project(K.A.world(0.3, PIN_Y[0], 0.2));
      crack(L, q1, c1, t, 31, 120); burst(L, q1, c1, t, 60); pop(L, 'CRACK!', 300, 1180, c1, t, '#ffd23f', 84, 0.7);
      crack(L, q2, c2, t, 37, 120); burst(L, q2, c2, t, 60); pop(L, 'CRACK!', 780, 1180, c2, t, '#ffd23f', 84, 0.7);
    };
  },
  s4(L, t, T) {   // dawn x-ray: JAMMED + BROKEN pin; then it thaws (day) and the water just sits: rust spreads over pins and springs
    mode(L); const p1 = L.P('s4', 1, 0), p2 = L.P('s4', 2, 0);
    const thaw = seg(t, p2 - 0.4, p2 + 0.3); sky(L, thaw > 0.5 ? 'day' : 'dawn'); life(t);
    K.A.update(t, { xray: 1, water: 1, ice: 1 - thaw, grow: 1 - thaw, frost: 0.9 * (1 - thaw), broken: seg(t, CRACKS[6][1] - 0.05, CRACKS[6][1] + 0.1), rust: seg(t, p2 + 0.2, T - 0.2), swing: t < p1 ? 0.025 * Math.sin(t * 22) * Math.exp(-t * 2.5) : undefined });
    const u = seg(t, 0, T); cam(L, v3(lerp(0.45, 0.3, u), lerp(0.05, 0.0, u), lerp(3.7, 3.4, u)), v3(0.08, -0.08, 0), 36);
    return (L) => {
      L.tag('JAMMED SHUT', 540, 300, 52, COL.accent, seg(t, 0.1, 0.35) * (1 - seg(t, p1 - 0.1, p1 + 0.1)));
      const bp = L.project(K.A.world(0.25, PIN_Y[1], 0.1)); const tb = CRACKS[6][1];
      burst(L, bp, tb, t, 70); pop(L, 'CRACK!', 540, 640, tb, t, '#ffd23f', 110, 0.9); ring(L, bp, 80, seg(t, tb + 0.2, tb + 0.4) * (1 - seg(t, p2 - 0.3, p2)), '#ff5a4a', t);
      L.tag('BROKEN INSIDE', 540, 300, 52, '#ff5a4a', seg(t, p1, p1 + 0.3) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('…AND RUST', 540, 300, 54, '#e08a4a', seg(t, p2 + 0.3, p2 + 0.6));
      if (seg(t, p2 + 0.6, p2 + 1.0) > 0) label(L, K.A, 0.38, PIN_Y[2], 'RUST', '#e08a4a', seg(t, p2 + 0.8, p2 + 1.1), 40, -330);
    };
  },
  s5(L, t, T) {   // REVEAL: camera swoops under the lock with the hole (lock B), ring pulses; then x-ray in the rain: drops go in, run straight out
    mode(L); const p1 = L.P('s5', 1, 0), p2 = L.P('s5', 2, 0), p3 = L.P('s5', 3, 0), p4 = L.P('s5', 4, 0);
    const xr = seg(t, p3 - 0.3, p3 + 0.2); sky(L, t < p3 - 0.15 ? 'day' : 'dusk'); life(t);
    K.B.update(t, { xray: xr, water: 0, frost: 0 });
    rain(L, t, xr); drops(L, K.B, t, t < p3 ? 'out' : (Math.floor(t * 3) % 2 ? 'in' : 'out'), xr);
    if (t >= p3) { drops(L, K.B, t, 'out', xr); }
    let E, Tg;
    if (t < p3 - 0.15) { const u = seg(t, 0, p2); E = v3(lerp(1.6, 0.35, u), lerp(0.4, -1.2, u), lerp(5.2, 1.45, u)); Tg = v3(lerp(0, -0.12, u), lerp(0.35, -0.48, u), 0); }
    else { const u = seg(t, p3 - 0.15, T); E = v3(lerp(-0.7, -0.5, u), lerp(-0.3, -0.25, u), lerp(4.4, 4.1, u)); Tg = v3(-0.1, -0.3, 0); }
    cam(L, E, Tg, 36);
    return (L) => {
      const hp = L.project(K.B.world(HOLE_X, -BH / 2, 0));
      const ra = seg(t, p1, p1 + 0.25) * (1 - seg(t, p3 - 0.3, p3 - 0.15)); ring(L, hp, 70, ra, '#ffd23f', t);
      if (hp && ra > 0) { L.arrow(hp[0] + 170, hp[1] - 260, hp[0] + 45, hp[1] - 60, '#ffd23f', ra, 10); }
      L.tag('THAT TINY HOLE?', 540, 300, 52, '#ffffff', seg(t, p1, p1 + 0.2) * (1 - seg(t, p2 - 0.1, p2)));
      L.tag("IT'S A DRAIN!", 540, 300, 64, '#ffd23f', seg(t, p2, p2 + 0.2) * (1 - seg(t, p3 - 0.3, p3 - 0.15)));
      L.tag('IN… AND STRAIGHT OUT', 540, 300, 48, COL.cyan, seg(t, p3, p3 + 0.3) * (1 - seg(t, p4 - 0.2, p4)));
      const lp = L.project(K.B.world(0, -0.2, 0)); const ic = [[p4, 'NO PUDDLE'], [L.P('s5', 5, 0), 'NO ICE'], [L.P('s5', 6, 0), 'LESS RUST']];
      ic.forEach(([tt, s], i) => L.tag('✓ ' + s, 540, 300 + i * 80, 46, '#5fe08a', seg(t, tt, tt + 0.2)));
      if (xr > 0.5) label(L, K.B, HOLE_X, -BH / 2, 'DRAIN HOLE', '#ffd23f', seg(t, p3 + 0.2, p3 + 0.5) * (1 - seg(t, p4 - 0.2, p4)), 230, 120);
    };
  },
  s6(L, t, T) {   // the oil can comes up under the hole, a spray of oil mist goes in, the key turns and the shackle pops open
    mode(L); sky(L, 'day'); life(t); const p1 = L.P('s6', 1, 0);
    const spray = seg(t, p1 + 0.2, p1 + 0.5) * (1 - seg(t, p1 + 1.7, p1 + 2.0));
    const kin = seg(t, p1 + 1.9, p1 + 2.4), turn = seg(t, S6OPEN - 0.4, S6OPEN) * 1.3, op = t > S6OPEN ? Math.min(1, (t - S6OPEN) / 0.12) * (1 + 0.15 * Math.exp(-(t - S6OPEN) * 6) * Math.sin((t - S6OPEN) * 30)) : 0;
    K.B.update(t, { xray: 0.6 * spray, water: 0, frost: 0, key: kin > 0 ? { in: kin, turn } : null, open: op });
    K.can.visible = true; const hw = K.B.world(HOLE_X, -BH / 2, 0); const cu = seg(t, 0.2, p1 + 0.2) * (1 - seg(t, p1 + 1.8, p1 + 2.3));
    K.can.position.set(hw.x - 0.25, hw.y - 1.1 - 1.4 * (1 - cu), hw.z + 0.25); K.can.rotation.set(-0.15, 0, -0.2);
    K.mist.visible = spray > 0.01; const d = new THREE.Object3D(); const tip = K.can.localToWorld(v3(0, 0.8, 0));
    for (let i = 0; i < K.nm; i++) { const u = (t * 1.8 + hash(i, 71)) % 1; d.position.copy(tip).lerp(hw, u); d.position.x += (hash(i, 72) - 0.5) * 0.12 * u; d.position.z += (hash(i, 73) - 0.5) * 0.12 * u; d.scale.setScalar(spray * (0.6 + hash(i, 74))); d.updateMatrix(); K.mist.setMatrixAt(i, d.matrix); }
    K.mist.instanceMatrix.needsUpdate = true;
    const u = seg(t, p1 + 1.7, S6OPEN - 0.25), w = seg(t, 0, p1 + 1.7); cam(L, v3(lerp(lerp(1.2, 1.0, w), 0.8, u), lerp(-1.05, -0.35, u), lerp(lerp(4.5, 4.2, w), 4.6, u)), v3(lerp(-0.2, -0.1, u), lerp(-0.85, 0.3, u), 0), 38);
    return (L) => {
      L.tag('…AND THE WAY IN FOR OIL', 540, 300, 46, '#ffd23f', seg(t, 0.1, 0.4) * (1 - seg(t, p1 + 1.6, p1 + 1.9)));
      L.tag('STICKY LOCK? SPRAY IT', 540, 380, 40, '#ffffff', seg(t, p1, p1 + 0.3) * (1 - seg(t, p1 + 1.6, p1 + 1.9)));
      pop(L, 'CLICK!', 540, 600, S6OPEN, t, '#5fe08a', 120, 1.0);
      L.tag('FREE!', 540, 300, 64, '#5fe08a', seg(t, S6OPEN + 0.1, S6OPEN + 0.3));
    };
  },
  s7(L, t, T) {   // two locks on the gate at a frosty dawn: no hole (frozen, key jams) vs hole (key turns, pops open); logo slam
    mode(L); sky(L, 'dawn'); life(t); K.hasps.forEach((h, i) => (h.visible = i > 0));
    const kA = seg(t, 0.1, 0.5), jig = t > S7JAM ? 0.12 * Math.sin((t - S7JAM) * 26) * Math.exp(-(t - S7JAM) * 2) : 0;
    K.C.update(t, { x: HASP_X[1], xray: 0, water: 1, ice: 1, grow: 1, frost: 1, spike: 1, key: { in: kA, turn: jig } });
    const kB = seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0) + 0.4), turnB = seg(t, S7OPEN - 0.35, S7OPEN) * 1.3, opB = t > S7OPEN ? Math.min(1, (t - S7OPEN) / 0.12) : 0;
    K.B.update(t, { x: HASP_X[2], xray: 0, water: 0, frost: 0.12, key: { in: kB, turn: turnB }, open: opB });
    const u = seg(t, 0, T); cam(L, v3(lerp(0.1, 0.0, u), lerp(0.35, 0.3, u), lerp(7.9, 7.4, u)), v3(0, 0.2, 0), 38);
    return (L) => {
      const a = L.project(K.C.world(0, BH / 2 + 0.9, 0)), b = L.project(K.B.world(0, BH / 2 + 0.9, 0));
      const fade = 1 - seg(t, L.P('s7', 4, 0) - 0.2, L.P('s7', 4, 0.2));
      if (a) { L.text('NO HOLE', a[0], a[1] - 200, 56, '#ffffff', seg(t, 0.05, 0.3) * fade); mark(L, a[0], a[1] - 90, false, seg(t, S7JAM + 0.1, S7JAM + 0.4) * fade, 0.9); }
      if (b) { L.text('TINY HOLE', b[0], b[1] - 200, 56, COL.accent, seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * fade); mark(L, b[0], b[1] - 90, true, seg(t, S7OPEN + 0.1, S7OPEN + 0.4) * fade, 0.9); }
      pop(L, 'CLICK!', b ? b[0] : 760, 760, S7OPEN, t, '#5fe08a', 90, 0.8);
      L.logoSlam(L.P('s7', 4, 0.5), t, 540, 640, 440);
    };
  },
  s8(L, t, T) {   // end card: count the holes on your padlock; NEXT
    mode(L); sky(L, 'day'); life(t);
    K.B.update(t, { xray: 0, water: 0, frost: 0, swing: 0.06 * Math.sin(t * 1.6) });
    const u = seg(t, 0, T); cam(L, v3(lerp(0.9, 0.5, u), lerp(-1.2, -1.0, u), lerp(4.6, 5.0, u)), v3(-0.05, 0.75, 0), 38);
    const p3 = L.P('s8', 3, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 140, 220, 800, 450, q); L.text('CHECK YOUR PADLOCK:', 540, 310, 52, '#ffffff', q); L.text('HOW MANY HOLES?', 540, 400, 66, COL.accent, q);
      const b = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, p3 - 0.2, p3)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 515); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-90, -70, 180, 140, 30); c.fill(); c.restore(); L.text('#?', 540, 550, 96, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT THE NUMBER ↓', 540, 635, 40, '#ffd23f', b);
      L.tag('NEXT: WHY COINS HAVE', 540, 300, 44, COL.accent, seg(t, p3 + 0.1, p3 + 0.4));
      L.tag('RIDGES ON THE EDGE', 540, 375, 44, COL.accent, seg(t, p3 + 0.3, p3 + 0.6));
    };
  },
};
