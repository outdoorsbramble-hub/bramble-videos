// ep20 low-poly: Why do fizzy bottles have bumpy bottoms?
// No person (owner 2026-12-24: only if they look good). A sunny kitchen counter seen at bottle height, like a miniature world.
// Hook ("what if", made clear by "Imagine they were flat"): a row of flat-bottomed fizzy bottles; frame 0 = the nearest one's base already
// snapping out into a dome (POP!), it rocks and topples backwards; the next pops at ~1.1 s. s1 continues the chain (close-up on a base).
// Facts (sources.md): sealed fizzy drinks ~2.5-4 bar (chemedx 2.7-4.7 bar; hypertextbook 30-55 psi) vs car tyres ~30-40 psi (RAC; IPM);
// warmer = higher (chemedx; hypertextbook 34 C figure); a flat bottom under pressure everts into a hemisphere and can't stand (DuPont patent
// US3727783, 1973); a hemispherical bottom is the best shape for pressure, early plastic bottles had a separate glued-on base cup (Wikipedia
// Two-liter bottle; patent US5988416); footed base = feet projecting down from a curved bottom, straps between the lobes carry the pressure
// in tension (US3727783; US5988416).
// New set (unlike ep17-ep19: street + see-saw, crash hall + graph, sky + cabin): kitchen counter macro, a morphing bottle base, 2D pressure dials.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.1, tail: 0.25, epno: 20,
  extra: { h: 0.5, s1: 0.4, s2: 0.5, s3: 0.4, s4: 0.4, s5: 0.5, s6: 0.6, s7: 0.9, s8: 1.0 },
  music: { mood: 'bright' },
  hot: ['bumpy', 'bottoms?', 'flat.', 'pop!', 'bulges', 'ball.', 'rocks,', 'over', 'next!', 'sealed', 'car', 'tyre,', 'harder.', 'hot', 'higher.',
        'every', 'base.', "can't", 'outward,', 'dome.', 'strongest', 'round,', 'egg.', 'stand', 'up!', 'cup', 'glued', 'cleverer', 'trick.', 'keep', 'feet',
        'bumps', 'straps', 'push.', 'disguise.', 'topples.', 'firm.', 'decoration.', 'reason.', 'count', 'number!', 'next:', 'bullet', 'nose.'],
  sfx: (L) => {
    const r = []; const T = L.T;
    POPS.forEach(([i, tc]) => { if (tc < T.h) r.push(['h', Math.max(0, tc), 'pop', 1.0]); else if (tc < T.h + T.s1) r.push(['s1', tc - T.h, 'pop', 1.0]); });
    POPS.forEach(([i, tc, wb]) => { const tl = tc + (wb ?? 0.55) + 0.5; if (tl < T.h) r.push(['h', tl, 'thud', 0.45]); else if (tl < T.h + T.s1) r.push(['s1', tl - T.h, 'thud', 0.45]); });
    r.push(['h', 0, 'hiss', 0.25], ['s1', 0, 'hiss', 0.2]);
    r.push(['s2', 0.1, 'hiss', 0.3], ['s2', L.P('s2', 1, 0.3), 'creak', 0.25], ['s2', L.P('s2', 3, 0) - 0.1, 'hum', 0.15], ['s2', L.P('s2', 4, 0.3), 'creak', 0.35]);
    r.push(['s3', L.P('s3', 2, 0.2), 'creak', 0.45], ['s3', S3POP, 'pop', 1.0], ['s3', L.P('s3', 5, 0) - 0.15, 'whoosh', 0.25]);
    r.push(['s4', 0.2, 'roll', 0.12], ['s4', S4FALL + 0.55, 'thud', 0.5], ['s4', L.P('s4', 3, 0) + 0.1, 'whoosh', 0.3], ['s4', S4CUP, 'clank', 0.5]);
    r.push(['s5', 0.15, 'whoosh', 0.25], ['s5', L.P('s5', 2, 0), 'creak', 0.3], ['s5', L.P('s5', 3, 0.2), 'beep', 0.12], ['s5', T.s5 - 0.7, 'thud', 0.35]);
    r.push(['s6', S6POP, 'pop', 0.9], ['s6', S6POP + 0.35 + 0.5, 'thud', 0.45], ['s6', L.P('s6', 3, 0.3), 'clank', 0.25]);
    r.push(['s7', 0.1, 'hiss', 0.2], ['s7', L.P('s7', 1, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s8', 0.1, 'hiss', 0.15], ['s8', L.P('s8', 2, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 1, 'SOURCES: ChemEd X · Physics Factbook · RAC'],
  ['s2', 3, 'SOURCES: ChemEd X · Physics Factbook'],
  ['s3', 1, 'SOURCES: DuPont patent US3727783 (1973)'],
  ['s3', 5, 'SOURCES: US patent 5988416 · Wikipedia'],
  ['s4', 0, 'SOURCES: Wikipedia · US patent 5988416'],
  ['s5', 2, 'SOURCES: US patents 3727783 · 5988416'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// ---------- the bottle: a lathe-like mesh whose base is re-shaped every frame ----------
// base(s, th, P): height of the base at radius fraction s (0 centre .. 1 rim) and angle th. P = { b: bulge 0..1 (flat bottom everted into a
// dome), o: round (egg) bottom, p: petaloid feet }. Side profile starts at the rim at y = 0.012; everything below y = 0 is base.
const R = 0.05, NA = 40, NB = 9, FEET = 5;
const SIDE = [[0.012, 1.0], [0.035, 0.985], [0.05, 0.955], [0.065, 0.985], [0.085, 1.0], [0.175, 1.0], [0.2, 0.98], [0.232, 0.8], [0.258, 0.48], [0.276, 0.31], [0.288, 0.29], [0.3, 0.29]];
function baseY(s, th, P) {
  const flat = -0.04 * P.b * (1 - s * s);
  const round = -0.045 * Math.sqrt(Math.max(0, 1 - s * s));
  const F = Math.pow(Math.max(0, Math.cos(FEET * th)), 0.9), G = Math.pow(Math.sin(Math.PI * clamp((s - 0.12) / 0.86)), 0.75);
  const petal = -0.013 * (1 - s * s) - 0.03 * F * G;
  const w0 = clamp(1 - P.o - P.p);
  return w0 * flat + P.o * round + P.p * petal;
}
class Bottle {
  constructor(parent, liquidCol = 0xf07a12) {
    this.g = new THREE.Group(); parent.add(this.g);
    this.tilt = new THREE.Group(); this.g.add(this.tilt);       // rotation about the base centre
    this.P = { b: 0, o: 0, p: 0 };
    this.shell = this._mesh(1.0, null, new THREE.MeshStandardMaterial({ color: 0xd8f2ea, roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
    this.liq = this._mesh(0.9, 0.19, new THREE.MeshStandardMaterial({ color: liquidCol, roughness: 0.35, metalness: 0.0, emissive: 0x6a2a00, emissiveIntensity: 0.45 }));
    this.liq.mesh.renderOrder = 0; this.shell.mesh.renderOrder = 2; this.shell.mesh.castShadow = false;
    const labTex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#16a3c9'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, 14, w, 8); c.fillRect(0, h - 22, w, 8);
      for (let i = 0; i < 40; i++) { c.globalAlpha = 0.55; c.beginPath(); c.arc(hash(i, 1) * w, 30 + hash(i, 2) * (h - 60), 4 + 10 * hash(i, 3), 0, 7); c.fill(); } c.globalAlpha = 1; });
    this.label = add(this.tilt, new THREE.CylinderGeometry(R * 1.008, R * 1.008, 0.075, NA, 1, true), new THREE.MeshStandardMaterial({ map: labTex, roughness: 0.6 }), 0, 0.13, 0);
    this.cap = add(this.tilt, new THREE.CylinderGeometry(0.0165, 0.0165, 0.022, 14), mat(0x1d3d7a, { roughness: 0.5 }), 0, 0.311, 0);
    add(this.tilt, new THREE.CylinderGeometry(0.019, 0.019, 0.004, 14), mat(0x1d3d7a), 0, 0.296, 0);
    // fizz bubbles inside
    this.nb = 22; this.bub = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0017, 0), new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.2 }), this.nb);
    this.tilt.add(this.bub); this.update(0);
  }
  _mesh(rs, top, m) {
    const rings = NB + 1 + (top ? 0 : SIDE.length) + (top ? 2 : 1);
    const pos = new Float32Array(rings * (NA + 1) * 3), idx = [];
    for (let r = 0; r < rings - 1; r++) for (let a = 0; a < NA; a++) { const i = r * (NA + 1) + a, j = i + NA + 1; idx.push(i, j, i + 1, i + 1, j, j + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true; this.tilt.add(mesh);
    return { mesh, geo, pos, rs, top, rings };
  }
  _fill(M) {
    const { pos, rs, top } = M; let r = 0; const put = (rad, y, a) => { const th = (a / NA) * Math.PI * 2, k = (r * (NA + 1) + a) * 3; pos[k] = Math.sin(th) * rad; pos[k + 1] = y; pos[k + 2] = Math.cos(th) * rad; };
    const lift = top ? 0.004 : 0;
    for (let b = 0; b <= NB; b++, r++) { const s = (b / NB) * 0.96; for (let a = 0; a <= NA; a++) put(R * rs * s, baseY(s, (a / NA) * Math.PI * 2, this.P) * (top ? 0.92 : 1) + lift, a); }
    if (top) { for (let a = 0; a <= NA; a++) put(R * rs, top, a); r++; for (let a = 0; a <= NA; a++) put(0, top, a); r++; }
    else { for (const [y, f] of SIDE) { for (let a = 0; a <= NA; a++) put(R * rs * f, y, a); r++; } for (let a = 0; a <= NA; a++) put(0, 0.3, a); r++; }
    M.geo.attributes.position.needsUpdate = true; M.geo.computeVertexNormals(); M.geo.computeBoundingSphere();
  }
  // lowest point of the shell for the current tilt (keeps it sitting ON the counter, never through it)
  minY() {
    const q = this.tilt.quaternion; let m = 1e9; const v = new THREE.Vector3();
    const test = (x, y, z) => { v.set(x, y, z).applyQuaternion(q); m = Math.min(m, v.y); };
    for (let a = 0; a < NA; a += 2) { const th = (a / NA) * Math.PI * 2; for (const s of [0, 0.25, 0.5, 0.65, 0.8, 0.96]) test(Math.sin(th) * R * s, baseY(s, th, this.P), Math.cos(th) * R * s);
      for (const [y, f] of SIDE) test(Math.sin(th) * R * f, y, Math.cos(th) * R * f); }
    test(0, 0.322, 0.0165); test(0, 0.322, -0.0165); test(0.0165, 0.322, 0); test(-0.0165, 0.322, 0);
    return m;
  }
  update(t, st = {}) {
    Object.assign(this.P, { b: st.b ?? 0, o: st.o ?? 0, p: st.p ?? 0 });
    this._fill(this.shell); this._fill(this.liq);
    this.tilt.rotation.set(st.ax ?? 0, st.yaw ?? 0, st.az ?? 0, 'XYZ');   // spin about its own axis first, then tilt
    this.g.position.set(st.x ?? 0, 0, st.z ?? 0); this.g.visible = st.vis ?? true;
    this.tilt.updateMatrix();
    this.g.position.y = (st.lift ?? 0) - this.minY() + (st.y ?? 0);
    const d = new THREE.Object3D();
    for (let i = 0; i < this.nb; i++) {
      const sp = 0.05 + 0.05 * hash(i, 4), ph = (t * sp / 0.17 + hash(i, 5)) % 1, rr = R * 0.75 * Math.sqrt(hash(i, 6)), an = hash(i, 7) * 6.283 + t * 0.8;
      d.position.set(Math.sin(an) * rr, 0.01 + ph * 0.17, Math.cos(an) * rr); d.scale.setScalar(0.6 + 0.8 * hash(i, 8)); d.updateMatrix(); this.bub.setMatrixAt(i, d.matrix);
    }
    this.bub.instanceMatrix.needsUpdate = true;
  }
  world(x, y, z) { this.g.updateMatrixWorld(true); return this.tilt.localToWorld(v3(x, y, z)); }
}

// topple timeline of one flat bottle after its base pops at tp: snap (0.1 s), wobble on the dome (0.55 s), fall back (0.5 s), settle
function topple(t, tp, dir = -1, wb = 0.55) {
  const u = t - tp; if (u < 0) return { b: 0, ax: 0 };
  const b = clamp(u / 0.1);
  let ax = 0; const w1 = wb + 0.5;
  if (u < wb) ax = 0.13 * Math.sin(u * 15) * (1 - 0.7 * u / wb) * dir + 0.05 * dir * seg(u, wb - 0.2, wb);
  else if (u < w1) { const f = (u - wb) / 0.5; ax = dir * (0.05 + (Math.PI / 2 - 0.05) * f * f); }
  else ax = dir * (Math.PI / 2 - 0.05 * Math.exp(-(u - w1) * 8) * Math.abs(Math.sin((u - w1) * 20)));
  return { b, ax };
}

// ---------- world ----------
const ROW = [0.3, 0.15, 0, -0.15, -0.3, -0.45];
let POPS = [], S3POP = 0, S4CUP = 0, S4FALL = 0, S6POP = 0;
export function setup(L) {
  L.lights(v3(-0.55, 0.95, 0.6), 3); K = {}; L.camera.near = 0.01; L.camera.far = 80;
  L.renderer.localClippingEnabled = false;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.near = 0.5; K.sun.shadow.camera.far = 20;
  K.sun.shadow.bias = -0.0004; K.sun.shadow.camera.updateProjectionMatrix();
  L.scene.background = skyTex([[0, '#5fa6e0'], [0.6, '#bfe0f5'], [1, '#e9f4fb']]);
  L.scene.fog = new THREE.Fog(0xe9f4fb, 6, 40);
  const T = L.T;
  POPS = [[0, -0.06], [1, 1.05], [2, T.h + L.P('s1', 1, 0.1), L.P('s1', 4, 0.1) - L.P('s1', 1, 0.1)], [3, 2.05], [4, T.h + L.P('s1', 5, 0.25)], [5, T.h + L.P('s1', 6, 0.15)]];
  S3POP = L.P('s3', 3, 0.45); S4FALL = L.P('s4', 2, 0.45); S4CUP = L.P('s4', 3, 0.85); S6POP = L.P('s6', 1, 0.0);

  // counter + cabinets
  const woodTex = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#d7b385'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(120,80,40,${0.08 + 0.12 * hash(i, 1)})`; c.lineWidth = 1 + 3 * hash(i, 2); c.beginPath(); const y = hash(i, 3) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8 * (hash(i, 4) - 0.5), w * 0.6, y - 8, w, y + 6 * (hash(i, 5) - 0.5)); c.stroke(); } });
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(3, 1);
  K.top = add(L.scene, new THREE.BoxGeometry(3.2, 0.04, 0.82), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }), 0, -0.02, 0.01);
  const cab = mat(0x2f6b6e), cabD = mat(0x24545a), brass = mat(0xd9b15a, { metalness: 0.6, roughness: 0.3 });
  add(L.scene, new THREE.BoxGeometry(3.2, 0.86, 0.74), cab, 0, -0.47, -0.02);
  for (let i = -3; i <= 3; i++) { add(L.scene, new THREE.BoxGeometry(0.43, 0.8, 0.02), i % 2 ? cab : cabD, i * 0.45, -0.47, 0.36); add(L.scene, new THREE.BoxGeometry(0.12, 0.014, 0.02), brass, i * 0.45, -0.14, 0.38); }
  // tiled wall with a window
  const tileTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f3efe6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfc8b8'; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  const wallPiece = (x0, x1, y0, y1) => { const tx = tileTex.clone(); tx.needsUpdate = true; tx.repeat.set((x1 - x0) / 0.24, (y1 - y0) / 0.24); const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.4); m.receiveShadow = true; L.scene.add(m); };
  const WX0 = -0.15, WX1 = 0.75, WY0 = 0.24, WY1 = 1.0;
  wallPiece(-1.6, WX0, 0, 1.4); wallPiece(WX1, 1.6, 0, 1.4); wallPiece(WX0, WX1, 0, WY0); wallPiece(WX0, WX1, WY1, 1.4);
  const frameM = mat(0xfafafa, { roughness: 0.5 });
  add(L.scene, new THREE.BoxGeometry(WX1 - WX0 + 0.06, 0.04, 0.08), frameM, (WX0 + WX1) / 2, WY0, -0.38); add(L.scene, new THREE.BoxGeometry(WX1 - WX0 + 0.06, 0.04, 0.06), frameM, (WX0 + WX1) / 2, WY1, -0.4);
  add(L.scene, new THREE.BoxGeometry(0.04, WY1 - WY0, 0.06), frameM, WX0, (WY0 + WY1) / 2, -0.4); add(L.scene, new THREE.BoxGeometry(0.04, WY1 - WY0, 0.06), frameM, WX1, (WY0 + WY1) / 2, -0.4);
  add(L.scene, new THREE.BoxGeometry(0.025, WY1 - WY0, 0.04), frameM, (WX0 + WX1) / 2, (WY0 + WY1) / 2, -0.41);
  // garden outside
  add(L.scene, new THREE.BoxGeometry(14, 0.1, 10), mat(0x6fae4f), 0, -0.3, -6);
  add(L.scene, new THREE.BoxGeometry(9, 0.9, 0.6), mat(0x3f7f3e), 0, 0.15, -3.2);
  K.trees = [];
  for (let i = 0; i < 7; i++) { const tr = new THREE.Group(); tr.position.set(-4 + i * 1.4 + hash(i, 1), 0, -5.5 - 2 * hash(i, 2)); L.scene.add(tr);
    add(tr, new THREE.CylinderGeometry(0.06, 0.09, 1.0, 6), mat(0x6b4a30), 0, 0.3, 0); const cr = add(tr, new THREE.IcosahedronGeometry(0.55 + 0.25 * hash(i, 3), 0), mat(i % 2 ? 0x4c8f3f : 0x3e7a3a), 0, 1.15, 0); K.trees.push(cr); }
  K.clouds = [];
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); c.position.set(-3 + i * 2.2, 3.2 + 0.6 * hash(i, 4), -14); L.scene.add(c);
    for (let j = 0; j < 3; j++) add(c, new THREE.IcosahedronGeometry(0.6, 0), mat(0xffffff, { roughness: 1 }), j * 0.6 - 0.6, (j % 2) * 0.2, 0).scale.set(1.4, 0.7, 1); K.clouds.push(c); }
  // props: kettle with steam, fruit bowl, plant, chopping board
  const kettle = new THREE.Group(); kettle.position.set(-0.75, 0, -0.18); L.scene.add(kettle);
  add(kettle, new THREE.CylinderGeometry(0.075, 0.09, 0.2, 14), mat(0xd94c3d, { roughness: 0.4 }), 0, 0.1, 0);
  add(kettle, new THREE.CylinderGeometry(0.01, 0.018, 0.1, 6), mat(0xd94c3d), 0.1, 0.13, 0).rotation.z = -0.9;
  add(kettle, new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI), mat(0x222222), -0.03, 0.2, 0).rotation.z = 0.3;
  K.steam = []; for (let i = 0; i < 8; i++) { const s = add(L.scene, new THREE.IcosahedronGeometry(0.02, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1 })); s.castShadow = false; K.steam.push(s); }
  const bowl = add(L.scene, new THREE.SphereGeometry(0.12, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x3d5a99, { side: THREE.DoubleSide }), 0.78, 0.1, -0.15);
  for (let i = 0; i < 5; i++) add(L.scene, new THREE.IcosahedronGeometry(0.038, 1), mat(i % 2 ? 0xf29a2e : 0x9ccf3c), 0.78 + 0.06 * Math.cos(i * 1.3), 0.09 + 0.02 * (i % 2), -0.15 + 0.06 * Math.sin(i * 1.3));
  add(L.scene, new THREE.CylinderGeometry(0.05, 0.04, 0.09, 10), mat(0xc4673b), 0.55, 0.045, -0.3);
  for (let i = 0; i < 6; i++) add(L.scene, new THREE.ConeGeometry(0.02, 0.14, 4), mat(0x3f8f45), 0.55 + 0.02 * Math.cos(i), 0.15, -0.3 + 0.02 * Math.sin(i)).rotation.set(0.3 * Math.cos(i * 1.7), 0, 0.3 * Math.sin(i * 1.7));
  add(L.scene, new THREE.BoxGeometry(0.34, 0.016, 0.22), mat(0xb88a55), -0.62, 0.008, 0.16).rotation.y = 0.2;

  // bottles: 0-4 the row, 5 hero, 6 second hero (comparison)
  K.B = []; for (let i = 0; i < 7; i++) K.B.push(new Bottle(L.scene));
  // early base cup (black, glued on)
  K.cup = new THREE.Group(); L.scene.add(K.cup);
  add(K.cup, new THREE.CylinderGeometry(R * 1.04, R * 0.98, 0.058, NA, 1, true), mat(0x1b1b1f, { side: THREE.DoubleSide, roughness: 0.5 }), 0, 0.029, 0);
  add(K.cup, new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.006, NA), mat(0x1b1b1f), 0, 0.003, 0);
  for (let i = 0; i < 12; i++) add(K.cup, new THREE.BoxGeometry(0.004, 0.05, 0.006), mat(0x2a2a30), Math.sin(i / 12 * 6.283) * R * 1.035, 0.03, Math.cos(i / 12 * 6.283) * R * 1.035).rotation.y = i / 12 * 6.283;
}

function cam(L, E, T, fov = 40) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.55, 0.95, 0.6).multiplyScalar(4)); }
function life(t, heat = 0) {
  K.steam.forEach((s, i) => { const u = (t * 0.35 + i / 8) % 1; s.position.set(-0.64 + 0.05 * u + 0.02 * Math.sin(t * 2 + i), 0.24 + 0.3 * u, -0.18); s.scale.setScalar(0.6 + 1.6 * u); s.material.opacity = 0.45 * (1 - u); });
  K.trees.forEach((c, i) => { c.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
  K.clouds.forEach((c, i) => { c.position.x = -3 + i * 2.2 + 0.05 * t; });
  K.sun.intensity = 2.2 + 1.2 * heat; K.sun.color.setRGB(1, 0.95 - 0.08 * heat, 0.86 - 0.2 * heat);
}
function mode(L) { K.B.forEach((b) => (b.g.visible = false)); K.cup.visible = false; }
function row(t, n = 6) { for (let i = 0; i < n; i++) { const [_, tp, wb] = POPS[i]; const s = topple(t, tp, -1, wb ?? 0.55);
  if (i === 2 && t < tp && t > tp - 1.5) { const q = seg(t, tp - 1.5, tp); s.b = 0.14 * q; s.ax = 0.012 * q * Math.sin(t * 47); }   // (ep20) creaks and trembles before it pops
  (i < 5 ? K.B[i] : K.B[6]).update(t, { x: ROW[i], z: 0, ...s }); } }

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do fizzy bottles have', 540, 245, 74, '#ffffff', a); L.text('BUMPY BOTTOMS?', 540, 375, 116, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
// shock lines around a screen point (the moment a base pops)
function burst(L, p, t0, t, r = 90) { const u = t - t0; if (!p || u < 0 || u > 0.35) return; const c = L.ctx; c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 1 - u / 0.35;
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + 0.9 * i / 8), d0 = r * (0.6 + u * 2), d1 = d0 + 40; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0 * 0.8); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1 * 0.8); c.stroke(); } c.restore(); }
// round pressure dial: value v in bar on a 0..8 scale; band [b0,b1] shaded
function dial(L, x, y, r, v, band, label, sub, col, a) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,18,28,0.88)'; c.beginPath(); c.arc(x, y, r + 16, 0, 7); c.fill(); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25, ang = (b) => A0 + (A1 - A0) * clamp(b / 8);
  c.strokeStyle = col; c.globalAlpha = a * 0.45; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x, y, r * 0.78, ang(band[0]), ang(band[1])); c.stroke(); c.globalAlpha = a;
  c.strokeStyle = '#1a2230'; c.fillStyle = '#1a2230'; c.lineWidth = 4; c.textAlign = 'center'; c.font = `800 ${Math.round(r * 0.17)}px "JetBrains Mono"`;
  for (let b = 0; b <= 8; b++) { const an = ang(b); c.beginPath(); c.moveTo(x + Math.cos(an) * r * 0.88, y + Math.sin(an) * r * 0.88); c.lineTo(x + Math.cos(an) * r * 0.98, y + Math.sin(an) * r * 0.98); c.stroke();
    if (b % 2 === 0) c.fillText(String(b), x + Math.cos(an) * r * 0.64, y + Math.sin(an) * r * 0.64 + r * 0.06); }
  c.font = `800 ${Math.round(r * 0.13)}px "JetBrains Mono"`; c.fillText('BAR', x, y + r * 0.42);
  const an = ang(v); c.strokeStyle = '#d33b2c'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.cos(an) * r * 0.12, y - Math.sin(an) * r * 0.12); c.lineTo(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8); c.stroke();
  c.fillStyle = '#1a2230'; c.beginPath(); c.arc(x, y, r * 0.08, 0, 7); c.fill(); c.restore();
  L.text(label, x, y + r + 70, 44, '#ffffff', a, 'center', 'JetBrains Mono', 8); if (sub) L.text(sub, x, y + r + 118, 36, col, a, 'center', 'JetBrains Mono', 7);
}
function thermo(L, x, y, h, v, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 34, y - 20, 68, h + 80, 34); c.fill();
  c.fillStyle = '#eee'; c.beginPath(); c.roundRect(x - 12, y, 24, h, 12); c.fill(); c.fillStyle = '#e8402e'; const hh = h * clamp(v); c.beginPath(); c.roundRect(x - 12, y + h - hh, 24, hh + 10, 12); c.fill();
  c.beginPath(); c.arc(x, y + h + 22, 24, 0, 7); c.fill(); c.restore(); }
function heatLines(L, x, y, t, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * 0.6; c.strokeStyle = '#ffd23f'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { c.beginPath(); for (let k = 0; k <= 12; k++) { const yy = y - k * 14, xx = x + (i - 1.5) * 70 + 10 * Math.sin(k * 0.9 + t * 6 + i); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } c.restore(); }
// arrows pushing out from a bottle's axis (2D, projected): heights hs (local y), length len px
function pushArrows(L, B, hs, len, col, a, base = true) {
  if (a <= 0) return;
  for (const y of hs) for (const sd of [-1, 1]) { const p0 = L.project(B.world(sd * R * 0.35, y, 0)), p1 = L.project(B.world(sd * R * 0.95, y, 0)); if (!p0 || !p1) continue;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy) || 1; L.arrow(p0[0], p0[1], p0[0] + dx / d * len, p0[1] + dy / d * len, col, a, 9); }
  if (base) for (const xx of [-0.5, 0, 0.5]) { const p0 = L.project(B.world(xx * R, 0.04, 0)), p1 = L.project(B.world(xx * R, -0.01, 0)); if (!p0 || !p1) continue;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy) || 1; L.arrow(p0[0], p0[1], p0[0] + dx / d * len, p0[1] + dy / d * len, col, a, 9); }
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // the row on the counter: the nearest bottle's flat base already popping at frame 0, the next at ~1.05 s
    mode(L); row(t); life(t);
    const u = seg(t, 0, T);
    cam(L, v3(lerp(0.86, 0.8, u), lerp(0.17, 0.16, u), lerp(0.92, 0.86, u)), v3(0.17, 0.12, -0.02), 40);
    return (L) => {
      title(L);
      const b0 = L.project(K.B[0].world(0, -0.02, 0)), b1 = L.project(K.B[1].world(0, -0.02, 0)), b3 = L.project(K.B[3].world(0, -0.02, 0));
      burst(L, b0, POPS[0][1], t, 80); burst(L, b1, POPS[1][1], t, 70); burst(L, b3, POPS[3][1], t, 60);
      pop(L, 'POP!', b3 ? clamp(b3[0], 200, 880) : 400, b3 ? b3[1] - 280 : 900, POPS[3][1], t, '#ffd23f', 90, 0.9);
      pop(L, 'POP!', b0 ? clamp(b0[0], 200, 880) : 760, b0 ? b0[1] - 330 : 900, 0, t, '#ffd23f', 120, 1.0);
      pop(L, 'POP!', b1 ? clamp(b1[0], 200, 880) : 500, b1 ? b1[1] - 300 : 900, POPS[1][1], t, '#ffd23f', 100, 0.9);
    };
  },
  s1(L, t, T) {   // close on the middle bottle's base: POP, it rocks and goes over; pull back: the next two pop
    mode(L); const tc = L.T.h + t; row(tc); life(tc);
    const p3 = L.P('s1', 3, 0), p5 = L.P('s1', 5, 0) - 0.2;
    if (t < p5) { const u = seg(t, 0, p5); cam(L, v3(lerp(0.17, 0.2, u), lerp(0.07, 0.1, u), lerp(0.5, 0.62, u)), v3(-0.01, lerp(0.08, 0.1, u), -0.03), 40); }
    else { const u = seg(t, p5, T); cam(L, v3(lerp(0.2, 0.1, u), lerp(0.26, 0.32, u), lerp(1.0, 1.1, u)), v3(-0.33, 0.08, -0.12), 40); }
    return (L) => {
      L.tag('IMAGINE: FLAT BOTTOMS', 540, 330, 48, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s1', 1, 0) - 0.1, L.P('s1', 1, 0) + 0.1)));
      const tp = POPS[2][1] - L.T.h; const bp = L.project(K.B[2].world(0, -0.02, 0));
      burst(L, bp, tp, t, 120); pop(L, 'POP!', 540, 560, tp, t, '#ffd23f', 140, 1.0);
      L.tag('BULGES LIKE A BALL', 540, 330, 46, COL.accent, seg(t, L.P('s1', 2, 0.3), L.P('s1', 2, 0.6)) * (1 - seg(t, p3 + 0.6, p3 + 0.8)));
      for (const k of [4, 5]) { const tq = POPS[k][1] - L.T.h; const q = L.project((k < 5 ? K.B[k] : K.B[6]).world(0, -0.02, 0)); burst(L, q, tq, t, 60); pop(L, 'POP!', q ? q[0] : 540, q ? q[1] - 260 : 800, tq, t, '#ffd23f', 96, 0.9); }
    };
  },
  s2(L, t, T) {   // one sealed flat bottle, x-ray arrows; dials: car tyre vs fizzy drink; then the sun heats it and the needle climbs
    mode(L); const p1 = L.P('s2', 1, 0), p4 = L.P('s2', 3, 0.3); const heat = seg(t, p4, p4 + 1.8);
    const B = K.B[5]; B.update(t, { x: 0, z: 0.05, b: 0.12 * heat + 0.03 * Math.sin(t * 3) * heat });
    life(t, heat); const u = seg(t, 0, T);
    cam(L, v3(0.0, lerp(0.22, 0.2, u), lerp(1.1, 1.0, u)), v3(0, 0.23, 0.05), 40);
    return (L) => {
      const a = seg(t, p1 - 0.3, p1 + 0.1); const pulse = 1 + 0.12 * Math.sin(t * 6);
      pushArrows(L, B, [0.06, 0.12, 0.18], (36 + 30 * heat) * pulse, heat > 0.3 ? COL.accent : COL.cyan, a);
      const fizz = 3.4 + 0.2 * Math.sin(t * 2) + 1.8 * heat;
      dial(L, 290, 470, 150, 2.4, [2.1, 2.8], 'CAR TYRE', '≈ 2–2.8 BAR', '#6fd3ff', seg(t, p1 + 0.2, p1 + 0.5));
      dial(L, 790, 470, 150, fizz, [2.5, 4.2], 'FIZZY DRINK', heat > 0.3 ? 'HOTTER = HIGHER' : '≈ 2.5–4 BAR', heat > 0.3 ? '#ff8a3d' : '#ffd23f', seg(t, p1 + 0.5, p1 + 0.8));
      L.tag('SEALED = PUSHING OUT', 540, 1640 - 380, 44, COL.cyan, seg(t, 0.1, 0.4) * (1 - seg(t, p1 + 0.1, p1 + 0.3)));
      thermo(L, 960, 790, 200, 0.35 + 0.6 * heat, heat); heatLines(L, 540, 860, t, heat);
    };
  },
  s3(L, t, T) {   // close side view of the base: arrows press down, the flat bottom bends, then POPs into a dome; round = strongest
    mode(L); const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p5 = L.P('s3', 5, 0);
    const bend = 0.32 * seg(t, p2, S3POP), b = t < S3POP ? bend : lerp(bend, 1, clamp((t - S3POP) / 0.1));
    const B = K.B[5]; B.update(t, { x: 0, z: 0.05, b, ax: 0 }); life(t, 0.3);
    const u = seg(t, 0, T); cam(L, v3(lerp(0.03, -0.03, u), 0.05, lerp(0.46, 0.42, u)), v3(0, 0.05, 0.05), 40);
    return (L) => {
      const a = seg(t, 0.1, 0.5) * (1 - seg(t, S3POP - 0.05, S3POP + 0.15));
      for (const xx of [-0.75, -0.4, 0, 0.4, 0.75]) { const p0 = L.project(B.world(xx * R, 0.06, 0)), p1 = L.project(B.world(xx * R, 0.015, 0)); if (p0 && p1) L.arrow(p0[0], p0[1], p1[0], p1[1], COL.accent, a, 11); }
      L.tag('PUSH ON EVERY BIT', 540, 330, 46, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, p1 - 0.1, p1 + 0.1)));
      L.tag("FLAT CAN'T HOLD IT", 540, 330, 46, COL.accent, seg(t, p1, p1 + 0.3) * (1 - seg(t, S3POP - 0.1, S3POP)));
      const bp = L.project(B.world(0, -0.03, 0)); burst(L, bp, S3POP, t, 140); pop(L, 'POP!', 540, 560, S3POP, t, '#ffd23f', 150, 0.9);
      // after the pop: arrows now push straight out of the dome everywhere; a ball outline traces it
      const q = seg(t, S3POP + 0.3, S3POP + 0.7);
      if (q > 0) { for (let i = 0; i <= 6; i++) { const s = -0.9 + 1.8 * i / 6, yy = baseY(Math.abs(s), 0, B.P); const nrm = v3(s * 0.6, -1, 0).normalize();
          const p0 = L.project(B.world(s * R, yy + 0.012, 0)), p1 = L.project(B.world(s * R + nrm.x * 0.018, yy + 0.012 + nrm.y * 0.018, 0)); if (p0 && p1) L.arrow(p0[0], p0[1], p1[0], p1[1], COL.cyan, q, 10); } }
      const ball = seg(t, p5 - 0.1, p5 + 0.6);
      if (ball > 0 && bp) { const c = L.ctx; const top = L.project(B.world(0, -0.04, 0)), side = L.project(B.world(R, 0, 0)); const rr = side ? Math.abs(side[0] - top[0]) * 1.05 : 250;
        c.save(); c.globalAlpha = ball; c.setLineDash([22, 16]); c.strokeStyle = '#6fd3ff'; c.lineWidth = 8; c.beginPath(); c.arc(top[0], top[1] - rr, rr, 0, Math.PI * 2 * ball); c.stroke(); c.restore();
        L.tag('ROUND = STRONGEST', 540, 330, 50, COL.cyan, ball); }
    };
  },
  s4(L, t, T) {   // early plastic bottle: round bottom like an egg, can't stand, rocks and falls; rights itself, a base cup slides under, it sits in
    mode(L); const p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0);
    const B = K.B[5]; let ax = 0;
    const r0 = 0.32 * Math.sin(S4FALL * 4.2) * (0.5 + 0.5 * seg(S4FALL, 0, p2));
    if (t < S4FALL) ax = 0.32 * Math.sin(t * 4.2) * (0.5 + 0.5 * seg(t, 0, p2));
    else if (t < p3) { const f = clamp((t - S4FALL) / 0.55); ax = lerp(r0, Math.PI / 2 - 0.02, f * f); }
    else ax = lerp(Math.PI / 2 - 0.02, 0, seg(t, p3, p3 + 0.5));
    const rise = seg(t, p3, p3 + 0.5) * (1 - seg(t, S4CUP - 0.45, S4CUP));
    B.update(t, { x: (t < S4FALL ? -0.045 * ax : 0), z: 0.03, o: 1, az: ax, lift: 0.1 * rise + (t > S4CUP - 0.45 ? 0.006 : 0) });
    K.cup.visible = t > p3 + 0.2; K.cup.position.set(lerp(0.4, 0, seg(t, p3 + 0.2, p3 + 0.75)), 0, 0.03);
    life(t); const u = seg(t, 0, T);
    cam(L, v3(lerp(0.06, -0.03, u), lerp(0.17, 0.18, u), lerp(1.0, 0.92, u)), v3(0, 0.15, 0.03), 40);
    return (L) => {
      L.tag('EARLY PLASTIC BOTTLES', 540, 330, 46, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('ROUND BOTTOM = STRONG', 540, 410, 40, COL.cyan, seg(t, L.P('s4', 0, 0.6), L.P('s4', 0, 0.9)) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag("…BUT IT CAN'T STAND!", 540, 330, 48, COL.accent, seg(t, p2, p2 + 0.2) * (1 - seg(t, p3 - 0.1, p3 + 0.1)));
      L.tag('+ GLUED-ON BASE CUP', 540, 330, 48, '#ffd23f', seg(t, p3 + 0.3, p3 + 0.6));
      L.tag('AN EXTRA PART TO MAKE AND GLUE', 540, 410, 36, '#ffffff', seg(t, S4CUP + 0.1, S4CUP + 0.4));
    };
  },
  s5(L, t, T) {   // the base morphs: dome keeps, feet grow out; inspect from below; straps carry the push; sets down
    mode(L); const p1 = L.P('s5', 1, 0), p2 = L.P('s5', 2, 0), p3 = L.P('s5', 3, 0), p4 = L.P('s5', 4, 0.5), p5 = L.P('s5', 6, 0);
    const grow = seg(t, p2, p2 + 1.0);
    const up = seg(t, 0.1, 0.8) * (1 - seg(t, T - 1.1, T - 0.3));
    const B = K.B[5]; B.update(t, { x: 0, z: 0.05, o: 1 - grow, p: grow, ax: 1.05 * up, yaw: 0.35 * t, lift: 0.12 * up });
    life(t);
    cam(L, v3(0.0, lerp(0.16, 0.08, up), lerp(0.8, 0.74, up)), v3(0, lerp(0.15, 0.17, up), 0.05), 40);
    return (L) => {
      L.tag('KEEP THE DOME…', 540, 330, 48, COL.cyan, seg(t, p1 - 0.1, p1 + 0.2) * (1 - seg(t, p2 - 0.1, p2 + 0.1)));
      L.tag('…GROW FEET OUT OF IT', 540, 330, 48, COL.accent, seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.25, p3 - 0.1)));
      // feet markers + straps (valleys) between them
      const fa = seg(t, p3 - 0.05, p3 + 0.3) * (1 - seg(t, p4 - 0.2, p4)); const sa = seg(t, p4, p4 + 0.4) * (1 - seg(t, T - 1.3, T - 0.9));
      for (let f = 0; f < FEET; f++) {
        const th = f * 2 * Math.PI / FEET, s = 0.6; const P = B.world(Math.sin(th) * R * s, baseY(s, th, B.P), Math.cos(th) * R * s); const q = L.project(P);
        if (q && fa > 0) { const c = L.ctx; c.save(); c.globalAlpha = fa; c.strokeStyle = '#ff8a3d'; c.lineWidth = 7; c.beginPath(); c.arc(q[0], q[1], 34 + 4 * Math.sin(t * 6 + f), 0, 7); c.stroke(); c.restore(); }
        const tv = th + Math.PI / FEET; const a0 = L.project(B.world(Math.sin(tv) * R * 0.2, baseY(0.2, tv, B.P), Math.cos(tv) * R * 0.2)), a1 = L.project(B.world(Math.sin(tv) * R * 0.85, baseY(0.85, tv, B.P), Math.cos(tv) * R * 0.85));
        if (a0 && a1 && sa > 0) L.arrow(a0[0], a0[1], a1[0], a1[1], COL.cyan, sa, 8);
      }
      L.tag('FEET TO STAND ON', 540, 330, 48, COL.accent, fa);
      L.tag('STRAPS TAKE THE PUSH', 540, 330, 48, COL.cyan, sa * (1 - seg(t, p5 - 0.2, p5)));
      L.tag('A DOME IN DISGUISE', 540, 330, 52, '#ffd23f', seg(t, p5, p5 + 0.3));
    };
  },
  s6(L, t, T) {   // side by side in the sun: flat pops and topples, bumpy stands firm
    mode(L); const p2 = L.P('s6', 2, 0);
    const s = topple(t, S6POP, -1, 0.35); K.B[5].update(t, { x: -0.085, z: 0.05, ...s });
    K.B[6].update(t, { x: 0.085, z: 0.05, p: 1 }); life(t, 0.6);
    const u = seg(t, 0, T); cam(L, v3(0, lerp(0.2, 0.18, u), lerp(1.0, 0.92, u)), v3(0, 0.14, 0.0), 40);
    return (L) => {
      const a = L.project(K.B[5].world(0, -0.02, 0)); burst(L, a, S6POP, t, 70); pop(L, 'POP!', 330, 760, S6POP, t, '#ffd23f', 100, 0.8);
      const fl = L.project(v3(-0.085, 0, 0.05)), bu = L.project(v3(0.085, 0, 0.05)), fu = L.project(v3(-0.085, 0.4, 0.05)), bt = L.project(v3(0.085, 0.4, 0.05));
      L.text('FLAT', fu[0], fu[1] + 150, 64, '#ffffff', seg(t, 0.1, 0.3)); L.text('BUMPY', bt[0], bt[1] + 150, 64, COL.accent, seg(t, p2 - 0.2, p2));
      mark(L, fu[0], fu[1], false, seg(t, S6POP + 0.6, S6POP + 0.9)); mark(L, bt[0], bt[1], true, seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.4)));
      heatLines(L, 540, 560, t, 0.5);
    };
  },
  s7(L, t, T) {   // the row again, all bumpy bottoms, standing in the sun; logo slam
    mode(L); for (let i = 0; i < 5; i++) K.B[i].update(t, { x: ROW[i], z: 0, p: 1 }); life(t, 0.4);
    const u = seg(t, 0, T); cam(L, v3(lerp(1.05, 0.92, u), lerp(0.2, 0.17, u), lerp(1.12, 1.0, u)), v3(0.0, 0.13, -0.04), 40);
    return (L) => {
      L.tag('NOT DECORATION', 540, 330, 50, '#ffffff', seg(t, L.P('s7', 0, 0.4), L.P('s7', 0, 0.8)) * (1 - seg(t, L.P('s7', 1, 0.3), L.P('s7', 1, 0.45))));
      L.logoSlam(L.P('s7', 1, 0.5), t, 540, 620, 440);
    };
  },
  s8(L, t, T) {   // end card: count your bottle's feet; NEXT
    mode(L); for (let i = 0; i < 5; i++) K.B[i].update(t, { x: ROW[i], z: 0, p: 1 }); life(t, 0.4);
    const u = seg(t, 0, T); cam(L, v3(lerp(0.75, 0.3, u), lerp(0.14, 0.2, u), lerp(0.82, 1.1, u)), v3(0.0, 0.1, -0.05), 42);
    const p2 = L.P('s8', 2, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.2, p2));
      panel(L, 140, 230, 800, 440, q); L.text('GRAB A FIZZY BOTTLE:', 540, 320, 52, '#ffffff', q); L.text('HOW MANY FEET?', 540, 410, 66, COL.accent, q);
      const b = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, p2 - 0.2, p2)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 520); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-90, -70, 180, 140, 30); c.fill(); c.restore(); L.text('#?', 540, 555, 96, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT THE NUMBER ↓', 540, 640, 40, '#ffd23f', b);
      L.tag('NEXT: WHY JAPAN\'S BULLET TRAIN', 540, 330, 40, COL.accent, seg(t, p2 + 0.1, p2 + 0.4));
      L.tag('HAS SUCH A LONG NOSE', 540, 400, 40, COL.accent, seg(t, p2 + 0.3, p2 + 0.6));
    };
  },
};
