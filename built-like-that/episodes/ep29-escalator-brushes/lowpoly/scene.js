// ep29 Why do escalators have brushes on the sides? — music-hook format (owner 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (60 frames = 2.0 s, 120 BPM, half-time drums). HOOK LAB change vs ep28: the DROP lands EARLIER, at 6.0 s (bar 3) instead of 7.47 s.
// Hook over the pre-drop (bars 0-2): no-brush escalator drags a lace in a busy station, the stop button, the crowd lurches, black, calm brushes.
// DROP bar 3 (bright x-ray studio). Quiet dip bars 19-21 (something wedges in the top comb), second drop bar 22 (the switch stops it).
// Sets: STATION atrium (origin) with an up + down escalator and a mezzanine; LAB bright white studio with one x-ray escalator at x +150.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep29-escalator-brushes/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const LAB = v3(150, 0, 0);
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.8, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
function cam(L, E, T, fov = 50) { L.look(E, T, fov); }
function shot(L, t, E0, E1, A0, A1, f0, f1, pun = 3) { const u = clamp(t / BAR), k = 1 - Math.pow(1 - u, 1.6), pu = pun * Math.pow(1 - clamp(t / 0.2), 2); cam(L, E0.clone().lerp(E1, k), A0.clone().lerp(A1, k), lerp(f0, f1, k) - pu); }

// ================= escalator geometry (local: lower comb at x = X0, steps run +x up a 30° incline, width 1 m centred on z = 0) =================
const K30 = Math.tan(Math.PI / 6), RISE = 4.0, RUN = RISE / K30, RF = 0.8;
const sp = (u) => (u < -RF ? 0 : u > RF ? u : (u + RF) ** 2 / (4 * RF));
const yAt = (x) => K30 * (sp(x) - sp(x - RUN));
const X0 = -1.0, X1 = RUN + 1.0, PITCH = 0.4, NST = 24, LOOP = NST * PITCH;
const yStep = (x) => yAt(x) - 0.6 * Math.max(0, X0 - x) - 0.6 * Math.max(0, x + PITCH - X1);
function ribbon(x0, x1, n, f, uvLen = 1) {
  const P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; for (let j = 0; j < 2; j++) { const p = f(x, j); P.push(p.x, p.y, p.z); U.push((x - x0) * uvLen, j); } }
  for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const treadTex = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#8a9199'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = '#50565e'; g.fillRect(0, i * 8 + 5, w, 3); g.fillStyle = '#b4bbc3'; g.fillRect(0, i * 8, w, 2); } }, [1, 6]);
const bristleTex = () => tex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1c1e22'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++) g.clearRect(x, h * (0.72 + 0.28 * hash(x, 9)), 1, h); for (let i = 0; i < 260; i++) { const x = hash(i, 3) * w, l = h * (0.7 + 0.3 * hash(i, 4)); g.strokeStyle = `rgba(${18 + 30 * hash(i, 5)},${18 + 30 * hash(i, 5)},${24 + 30 * hash(i, 5)},1)`; g.lineWidth = 1.5 + hash(i, 6) * 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (hash(i, 7) - 0.5) * 6, l); g.stroke(); } g.fillStyle = '#1a1c20'; g.fillRect(0, 0, w, 10); });
class Esc {
  constructor(par, o = {}) {
    const g = (this.g = new THREE.Group()); par.add(g); g.position.copy(o.pos ?? v3(0, 0, 0)); this.dir = o.dir ?? 1; this.d = 0; this.xray = false;
    const tr = mat(0xffffff, { map: treadTex(), roughness: 0.5, metalness: 0.12 }), rs = mat(0x6a7078, { roughness: 0.55, metalness: 0.12 }), yel = mat(0xf2c230, { roughness: 0.5 });
    const steel = (this.steel = mat(0xdde2e8, { roughness: 0.32, metalness: 0.22, side: THREE.DoubleSide })), dark = mat(0x16181c, { roughness: 0.6 });
    this.steps = [];
    const tg = new THREE.BoxGeometry(PITCH - 0.01, 0.04, 1.0); tg.translate(PITCH / 2, -0.02, 0); const rg = new THREE.BoxGeometry(0.025, 1, 1.0); rg.translate(0.0125, -0.5, 0);
    for (let i = 0; i < NST; i++) { const s = new THREE.Group(); g.add(s); const t = add(s, tg, tr); const r = add(s, rg, rs); for (const z of [-0.465, 0.465]) box(s, PITCH - 0.02, 0.006, 0.04, yel, PITCH / 2, 0.001, z); box(s, 0.035, 0.006, 0.9, yel, PITCH - 0.03, 0.001, 0); this.steps.push({ s, r }); }
    const XA = X0 - 1.6, XB = X1 + 1.6, n = 90;
    this.skirt = [-1, 1].map((d) => add(g, ribbon(XA, XB, n, (x, j) => v3(x, yAt(x) - 0.14 + j * 0.44, d * 0.512)), steel));
    this.gapM = glow(0xff3b2a, 0); this.gap = [-1, 1].map((d) => { const m = add(g, ribbon(XA + 0.6, XB - 0.6, n, (x, j) => v3(x, yAt(x) - 0.03 + j * 0.035, d * 0.507)), this.gapM); m.castShadow = false; return m; });
    // brushes: aluminium carrier + two rows of bristles reaching in over the gap
    const bt = bristleTex(); bt.wrapS = THREE.RepeatWrapping; const bm = (this.brushM = new THREE.MeshStandardMaterial({ map: bt, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9 })); bt.repeat.set(1, 1);
    const al = mat(0xb9c0c8, { roughness: 0.35, metalness: 0.2 }); this.br = [];
    for (const d of [-1, 1]) {
      const base = add(g, ribbon(XA + 0.5, XB - 0.5, n, (x, j) => v3(x, yAt(x) + 0.12 + j * 0.045, d * 0.5105)), al);
      const r1 = add(g, ribbon(XA + 0.5, XB - 0.5, n, (x, j) => v3(x, yAt(x) + 0.155 - j * 0.035, d * (0.51 - j * 0.11)), 6), bm);
      const r2 = add(g, ribbon(XA + 0.5, XB - 0.5, n, (x, j) => v3(x, yAt(x) + 0.135 - j * 0.05, d * (0.51 - j * 0.1)), 6), bm);
      r1.castShadow = r2.castShadow = false; this.br.push(base, r1, r2);
    }
    this.glassM = mat(0xbfe3ff, { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
    this.glass = [-1, 1].map((d) => { const m = add(g, ribbon(XA + 0.15, XB - 0.15, n, (x, j) => v3(x, yAt(x) + 0.33 + j * 0.63, d * 0.565)), this.glassM); m.castShadow = false; return m; });
    this.deck = [-1, 1].map((d) => add(g, ribbon(XA, XB, n, (x, j) => v3(x, yAt(x) + 0.3, d * (0.512 + j * 0.11)), steel)));
    this.cladM = mat(o.clad ?? 0xe7e3dc, { roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    this.clad = [-1, 1].map((d) => add(g, ribbon(XA, XB, n, (x, j) => v3(x, yAt(x) - 1.15 + j * 1.45, d * 0.622)), this.cladM));
    this.clad.push(add(g, ribbon(XA, XB, n, (x, j) => v3(x, yAt(x) - 1.15, j ? 0.622 : -0.622)), this.cladM));
    const rail = mat(0x111214, { roughness: 0.55 });
    this.rails = [-1, 1].map((d) => { const pts = [v3(XA + 0.25, 0.55, 0), v3(XA - 0.05, 0.8, 0), v3(XA + 0.1, 0.98, 0)]; for (let i = 0; i <= 40; i++) { const x = XA + 0.35 + ((XB - XA - 0.7) * i) / 40; pts.push(v3(x, yAt(x) + 0.98, 0)); } pts.push(v3(XB - 0.1, RISE + 0.98, 0), v3(XB + 0.05, RISE + 0.8, 0), v3(XB - 0.25, RISE + 0.55, 0)); pts.forEach((p) => (p.z = d * 0.585));
      return add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.042, 8, false), rail); });
    // landing plates + combs (teeth mesh with the tread grooves)
    const plate = mat(0x8c939c, { roughness: 0.4, metalness: 0.25, map: tex(64, 64, (q, w, h) => { q.fillStyle = '#8c939c'; q.fillRect(0, 0, w, h); q.fillStyle = '#6d747c'; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) q.fillRect(i * 16 + ((k % 2) * 8), k * 16 + 6, 6, 3); }, [8, 4]) });
    box(g, 1.35, 0.04, 1.02, plate, X0 - 0.95, -0.01, 0); box(g, 1.35, 0.04, 1.02, plate, X1 + 0.95, RISE - 0.01, 0);
    const comb = mat(0xf2c230, { roughness: 0.45, metalness: 0.3 }); this.combs = [];
    for (const [cx, cy, sg] of [[X0, 0, 1], [X1, RISE, -1]]) {
      const cb = new THREE.Group(); g.add(cb); cb.position.set(cx, cy, 0); box(cb, 0.28, 0.03, 1.0, comb, -sg * 0.14, 0.005, 0);
      const tg2 = new THREE.BoxGeometry(0.07, 0.012, 0.0045); tg2.translate(sg * 0.035, 0, 0); const im = new THREE.InstancedMesh(tg2, comb, 90); const M = new THREE.Matrix4();
      for (let i = 0; i < 90; i++) { M.makeRotationZ(-sg * 0.25); M.setPosition(0, 0.006, -0.445 + i * 0.01); im.setMatrixAt(i, M); } im.castShadow = true; cb.add(im); this.combs.push(cb);
    }
    // stop-button post at the lower end (right side, z +)
    this.post = new THREE.Group(); g.add(this.post); this.post.position.set(X0 - 1.85, 0, 0.62); box(this.post, 0.16, 0.9, 0.16, steel, 0, 0.45, 0); box(this.post, 0.165, 0.2, 0.165, yel, 0, 0.78, 0);
    this.btn = add(this.post, new THREE.CylinderGeometry(0.045, 0.05, 0.035, 20), mat(0xe0261b, { roughness: 0.35, emissive: 0x440000 }), 0, 0.9, 0); this.btnGlow = add(this.post, new THREE.SphereGeometry(0.09, 14, 10), glow(0xff3b2a, 0), 0, 0.92, 0); this.btnGlow.castShadow = false;
    this.lamp = add(g, new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshBasicMaterial({ color: 0x5fe08a }), X1 + 0.3, RISE + 0.36, 0.6);
  }
  set(o = {}) {
    if (o.d !== undefined) this.d = o.d;
    this.steps.forEach((st, i) => { let s = (((i * PITCH + this.dir * this.d) % LOOP) + LOOP) % LOOP; const x = X0 - 0.8 + s; const yt = yStep(x + PITCH / 2), yb = yStep(x - PITCH / 2);
      st.s.visible = x > X0 - 0.75 && x < X1 + 0.35; st.s.position.set(x, yt, 0); st.r.scale.y = Math.max(0.004, Math.min(0.3, yt - yb + 0.03)); });
    const br = o.brush ?? 1; this.br.forEach((m, k) => { m.visible = br > 0; if (br > 0 && br < 1) m.geometry.setDrawRange(0, 6 * Math.floor(90 * br)); else m.geometry.setDrawRange(0, Infinity); });
    this.gapM.opacity = o.gap ?? 0; this.glass.forEach((m) => (m.visible = !o.noGlass)); this.cladM.opacity = o.clad ?? 1; this.cladM.depthWrite = (o.clad ?? 1) > 0.95;
    this.btnGlow.material.opacity = o.btn ?? 0; this.steel.emissive.set(o.skirtHi ? 0x5a4400 : 0x000000); this.lamp.material.color.set(o.stop ? 0xff3b2a : 0x5fe08a); this.combs[1].position.y = RISE + (o.lift ?? 0);
  }
  W(x, y, z) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v3(x, y, z)); }
  P(x, dy = 0, z = 0) { return this.W(x, yAt(x) + dy, z); }
}

// ================= people =================
function stand(f, p, yaw, o = {}) { f.r.visible = true; f.r.position.copy(p); f.r.rotation.set(0, yaw, 0); f.pose('walk', 0); f.b.position.y = 0;
  if (o.rail) { const a = f.ar[o.rail > 0 ? 1 : 0]; a.s.rotation.set(-0.35, 0, a.d * 0.55); a.e.rotation.x = -0.45; }
  if (o.lean) f.b.rotation.x = o.lean; if (o.tilt) f.b.rotation.z = o.tilt; if (o.head) f.hd.rotation.y = o.head; if (o.down) f.hd.rotation.x = o.down; if (o.phone) { const a = f.ar[1]; a.s.rotation.set(-0.5, 0, 0.05); a.e.rotation.x = -1.4; f.hd.rotation.x = 0.35; } }
function dress(f, leg, shoe) { f.lg.forEach((l) => { l.h.traverse((o) => { if (o.isMesh) { const isShoe = o.geometry.type === 'SphereGeometry'; o.material = o.material.clone(); o.material.color.set(isShoe ? shoe : leg); } }); }); }
const closeCam = (L, fw, o = {}) => cam(L, fw.clone().add(v3(o.ax ?? 0.45, o.up ?? 0.42, o.z ?? -0.45)), fw.clone().add(v3(0.0, o.ty ?? 0.06, 0.05)), o.fov ?? 48);
function footW(f, d) { f.r.updateMatrixWorld(true); const l = f.lg[d > 0 ? 1 : 0]; const m = l.k.children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry'); return m.getWorldPosition(v3(0, 0, 0)); }
// riders on the up escalator: [travel position s0 (m from X0, on the step grid: 0.2 + 0.4 n), z, seed]; down riders on their own grid (DOFF + 0.4 n)
const DOFF = (RUN + 2.6) % 0.4;
const RID = [[0.6, 0.22, 3], [1.4, -0.12, 17], [2.2, 0.25, 29], [3.0, 0.3, 8], [3.8, -0.15, 44], [4.6, 0.2, 61], [5.4, 0.18, 12], [6.2, -0.1, 77], [7.0, 0.22, 90], [-1.4, 0.2, 95], [9.4, -0.1, 99]];
const DRID = [[DOFF + 0.4, 0.2, 21], [DOFF + 2.4, -0.15, 35], [DOFF + 4.0, 0.22, 52], [DOFF + 6.0, 0.1, 66], [DOFF + 8.8, 0.15, 71]];
const RIDE = X1 - X0 - 0.4;
function riderAt(E, f, s, z, o = {}, ex = {}) { const yaw = E.dir > 0 ? Math.PI / 2 : -Math.PI / 2, x = E.dir > 0 ? X0 + s : X1 - s;
  if (s >= 0 && s <= RIDE) { stand(f, E.W(x, yStep(x), z), yaw, { rail: z > 0 ? -1 : 1, ...ex }); return; }
  const top = (E.dir > 0) === (s > RIDE); f.r.visible = true; f.r.position.copy(E.W(x, top ? RISE : 0, z)); f.r.rotation.set(0, yaw, 0); f.pose('walk', s * 6); }
function riders(E, RS, list, d, o = {}) { RS.forEach((f, i) => { const [s0, z] = list[i]; const s = ((((s0 + d + 3) % 14) + 14) % 14) - 3;
  if (o.hide && o.hide.includes(i)) { f.r.visible = false; return; } riderAt(E, f, s, z, o, o.each ? o.each(i, f) : {}); }); }
function walkers(t, on = true) { K.walk.forEach((w, i) => { const f = w.f; if (!on) { f.r.visible = false; return; } const L0 = w.len, s = (((w.s0 + w.v * t) % L0) + L0) % L0; const p = w.a.clone().lerp(w.b, s / L0); f.r.visible = true; f.r.position.copy(p); f.r.rotation.set(0, w.yaw, 0); f.pose('walk', s * 5.2 + i); }); }

// ================= sets =================
function buildStation(L) {
  const R = (K.st = new THREE.Group()); L.scene.add(R);
  const tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#d9d3c8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.fillStyle = `hsl(38,${10 + 6 * hash(i, k)}%,${78 + 6 * hash(k, i)}%)`; g.fillRect(i * 64 + 1, k * 64 + 1, 62, 62); } }, [30, 30]);
  const fl = add(R, new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35, metalness: 0.1 }), 4, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  K.up = new Esc(R, { pos: v3(0, 0, 0), dir: 1 }); K.dn = new Esc(R, { pos: v3(0, 0, 1.36), dir: -1 });
  // mezzanine slab + glass railing, columns, back wall with shopfronts, departure board, ceiling light strips
  const slabM = mat(0xece7df, { roughness: 0.5 }); box(R, 18, 0.45, 26, slabM, X1 + 9, RISE - 0.225, 0);
  const rg = mat(0xbfe3ff, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), rl = mat(0x9aa3ad, { metalness: 0.25, roughness: 0.3 });
  for (const [z0, z1] of [[-12, -0.68], [2.05, 12]]) { const m = box(R, 0.03, 1.0, z1 - z0, rg, X1 + 0.05, RISE + 0.5, (z0 + z1) / 2); m.castShadow = false; box(R, 0.06, 0.05, z1 - z0, rl, X1 + 0.05, RISE + 1.02, (z0 + z1) / 2); }
  const shop = tex(1024, 256, (g, w, h) => { g.fillStyle = '#3b4552'; g.fillRect(0, 0, w, h); const cols = ['#ffcf6e', '#9fd8ff', '#ffb0a0', '#c9f2b0', '#ffe7b8'];
    for (let i = 0; i < 5; i++) { const x = i * 204 + 8; g.fillStyle = '#1d232b'; g.fillRect(x, 20, 190, 46); g.fillStyle = cols[i]; g.globalAlpha = 0.85; g.fillRect(x + 6, 80, 178, 168); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.fillText(['CAFE', 'BOOKS', 'NOODLES', 'FLOWERS', 'BAKERY'][i], x + 20, 53); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 4; k++) g.fillRect(x + 20 + k * 42, 150, 26, 98); } }, [1, 1]);
  const sm = new THREE.MeshStandardMaterial({ map: shop, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.18, emissiveMap: shop });
  add(R, new THREE.PlaneGeometry(26, 3.6), sm, -2, 1.8, -7.5).castShadow = false; const up = add(R, new THREE.PlaneGeometry(18, 3.4), sm, X1 + 9, RISE + 1.7, -7.5); up.castShadow = false;
  box(R, 60, 14, 0.3, mat(0xd8d2c6), 4, 7, -7.8); box(R, 0.3, 14, 30, mat(0xd2ccc0), X1 + 17.5, 7, 0); box(R, 0.3, 14, 30, mat(0xd2ccc0), -13, 7, 0);
  const board = tex(512, 256, (g, w, h) => { g.fillStyle = '#0d1520'; g.fillRect(0, 0, w, h); g.font = 'bold 30px monospace'; const rows = [['12:34', 'PLATFORM 2', 'ON TIME'], ['12:41', 'PLATFORM 5', 'ON TIME'], ['12:48', 'PLATFORM 1', 'DELAYED'], ['12:55', 'PLATFORM 4', 'ON TIME'], ['13:02', 'PLATFORM 3', 'ON TIME']];
    g.fillStyle = '#ffd23f'; g.fillText('DEPARTURES', 20, 40); rows.forEach((r, i) => { g.fillStyle = '#ffffff'; g.fillText(r[0], 20, 90 + i * 36); g.fillText(r[1], 140, 90 + i * 36); g.fillStyle = r[2] === 'DELAYED' ? '#ff8a3d' : '#5fe08a'; g.fillText(r[2], 360, 90 + i * 36); }); });
  const bd = add(R, new THREE.PlaneGeometry(4.2, 2.1), new THREE.MeshBasicMaterial({ map: board }), X1 + 17.3, RISE + 3.2, 0.6); bd.rotation.y = -Math.PI / 2; bd.castShadow = false;
  for (const [x, z] of [[-6, -4], [-6, 5], [X1 + 4, -4], [X1 + 4, 5], [X1 + 11, -4], [X1 + 11, 5]]) add(R, new THREE.CylinderGeometry(0.32, 0.32, 14, 16), mat(0xe9e4da), x, 7, z);
  box(R, 60, 0.3, 30, mat(0xf2efe8, { side: THREE.DoubleSide }), 4, 11.5, 0); K.strips = [];
  for (let i = 0; i < 7; i++) { const m = box(R, 0.25, 0.05, 20, new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), -8 + i * 4.5, 11.3, 0); m.castShadow = false; K.strips.push(m); }
  // people: riders + walkers (lower concourse and mezzanine)
  K.ru = RID.map((r) => new Fig(R, r[2])); K.rd = DRID.map((r) => new Fig(R, r[2]));
  K.walk = []; const W = (a, b, v, s0, seed) => K.walk.push({ f: new Fig(R, seed), a, b, v, s0, len: a.distanceTo(b), yaw: Math.atan2(b.x - a.x, b.z - a.z) });
  W(v3(-8, 0, -3.2), v3(-3.5, 0, 5), 1.2, 0, 101); W(v3(-2.6, 0, 5.5), v3(-9, 0, -2), 1.1, 2, 113); W(v3(-5, 0, -5.2), v3(5, 0, -5.4), 1.3, 1, 127); W(v3(6, 0, 4.5), v3(-4, 0, 4.0), 1.15, 3, 139);
  W(v3(X1 + 2, RISE, -3), v3(X1 + 12, RISE, -2), 1.2, 0, 151); W(v3(X1 + 11, RISE, 3.5), v3(X1 + 2.5, RISE, 4.5), 1.1, 2, 163); W(v3(X1 + 3, RISE, 6.5), v3(X1 + 10, RISE, -6), 1.0, 1, 177);
  K.hero = new Fig(R, 205); K.presser = new Fig(R, 230); K.cleaner = new Fig(R, 250); dress(K.hero, 0x7d9cc4, 0xf4f4f2); dress(K.cleaner, 0xc9b48c, 0xf4f4f2);
  // the hero's lace + a soft clog for later shots
  K.laceM = mat(0xff3b2a, { roughness: 0.6, emissive: 0x401008 }); K.lace = add(L.scene, new THREE.BufferGeometry(), K.laceM); K.lace.castShadow = false;
}
function setLace(pts, on = true) { K.lace.visible = on; if (!on) return; K.lace.geometry.dispose(); K.lace.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, K.laceR || 0.0075, 6, false); K.laceR = 0; }
function makeClog(par) { const g = new THREE.Group(); par.add(g); const m = mat(0xff7a2a, { roughness: 0.55 }); const s = add(g, new THREE.SphereGeometry(1, 22, 14), m); s.scale.set(0.055, 0.04, 0.13); s.position.y = 0.02;
  const sole = add(g, new THREE.CylinderGeometry(1, 1, 1, 20), mat(0xe65f17, { roughness: 0.7 })); sole.scale.set(0.058, 0.014, 0.135); for (let i = 0; i < 6; i++) { const h = add(g, new THREE.SphereGeometry(0.007, 8, 6), mat(0x8a2e06)); h.position.set((i % 2 ? 1 : -1) * 0.02, 0.05, 0.03 + Math.floor(i / 2) * 0.03); }
  const strap = add(g, new THREE.TorusGeometry(0.05, 0.008, 8, 18, Math.PI), m); strap.rotation.y = Math.PI / 2; strap.position.set(0, 0.03, -0.07); return g; }
function buildLab(L) {
  const R = (K.lab = new THREE.Group()); R.position.copy(LAB); L.scene.add(R);
  const grid = tex(256, 256, (g, w, h) => { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d6dde5'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [24, 24]);
  const fl = add(R, new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.6 }), 3, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  K.lx = new Esc(R, { pos: v3(0, 0, 0), dir: 1, clad: 0xdfe6ee }); box(R, 3.2, RISE - 0.03, 2.4, mat(0xffffff, { roughness: 0.7 }), X1 + 1.1, (RISE - 0.03) / 2, 0); box(R, 3.0, 0.03, 2.4, mat(0xffffff), X0 - 1.5, -0.03, 0);
  K.labL = new THREE.PointLight(0xff3b2a, 0, 6, 1.5); K.labL.position.set(X1 - 0.4, RISE + 0.8, 0.4); R.add(K.labL);
  K.lf = new Fig(R, 270); dress(K.lf, 0xc9b48c, 0xf4f4f2); K.clog = makeClog(R); K.clogFig = makeClog(R);
  K.obj = makeClog(R);
}

// ================= setup + modes =================
function setupBase(L) {
  LL = L; L.sky('#eef0f2', '#f4efe6', 40, 260); L.lights(v3(0.4, 1, 0.55), 14); L.camera.far = 400;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { st: grad('#f3efe6', '#e9e2d6'), rush: grad('#2a2622', '#5a4a3c'), lab: grad('#dde9f5', '#f7f9fb'), dim: grad('#07090d', '#1a1012') };
  buildStation(L); buildLab(L);
}
function mode(L, m) {
  const S = L.scene, base = m === 'lab' || m === 'dim' ? LAB : v3(0, 0, 0); S.background = K.bg[m]; S.fog.color.set(m === 'dim' ? 0x0b0c10 : m === 'rush' ? 0x3a3129 : m === 'lab' ? 0xf4f7fa : 0xece6dc); S.fog.near = 30; S.fog.far = 140;
  K.sun.target.position.copy(base).add(v3(3, 2, 0)); K.sun.position.copy(base).add(v3(3 + 4, 2 + 12, 7)); const sc = K.sun.shadow.camera; if (sc.right !== 11) { sc.left = -11; sc.right = 11; sc.top = 11; sc.bottom = -11; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix(); }
  const I = { st: [1.35, 1.7], rush: [1.0, 2.0], lab: [1.7, 1.8], dim: [0.22, 0.25] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1]; K.sun.color.set(m === 'rush' ? 0xffc890 : 0xfff3e2);
  K.st.visible = !(m === 'lab' || m === 'dim'); K.lab.visible = !K.st.visible; K.labL.intensity = 0; K.lace.visible = false;
  [K.hero, K.presser, K.cleaner, K.lf].forEach((f) => (f.r.visible = false)); K.clog.visible = K.clogFig.visible = K.obj.visible = false;
  K.up.set({ brush: 1, gap: 0, btn: 0 }); K.dn.set({ brush: 1 }); K.lx.set({ brush: 1, gap: 0, noGlass: true, clad: 0.28, lift: 0 }); near(0.03);
}
const setup0 = setupBase; export function setup(L) { setup0(L); }

// ================= 2D helpers =================
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function pt(L, p) { return L.project(p); }
function arrowTo(L, x, y, p, col, a, dx = 0, dy = -30) { const q = pt(L, p); if (q) L.arrow(x, y, q[0] + dx, q[1] + dy, col, a, 7); }
function ring(L, p, r, col, a, w = 7) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function xmark(L, x, y, s, a, col = '#ff4b3a') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore(); }
function shoeIcon(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 26 * s, 12 * s, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 10 * s, y - 8 * s, 14 * s, 10 * s, 0, 0, 7); c.fill(); }
function dimAll(L, a) { L.ctx.fillStyle = `rgba(6,10,16,${a})`; L.ctx.fillRect(0, 0, 1080, 1920); }
function line2(L, a, b, col, al, w = 8, dash = null) { const p = pt(L, a), q = pt(L, b); if (!p || !q || al <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 16; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.restore(); }

// ================= shots =================
const S = [];
const V = 0.5; // m/s step speed
const up = (T) => K.up.set({ d: V * T }), dn = (T) => K.dn.set({ d: V * T });
// --- HOOK (pre-drop). No brushes. The hero's lace is dragged into the side gap; someone slams the stop button; the crowd lurches; black; calm brushes.
const HS = 2.6; // hero's travel position (m from X0) at the start of the hook (on the step grid)
function heroHook(d, T, pull, o = {}) { const x = X0 + HS + d, z = 0.3 + 0.07 * pull; const p = K.up.W(x, yStep(x), z); stand(K.hero, p, Math.PI / 2, { rail: -1, tilt: -0.1 * pull, lean: (o.lurch ?? 0) * 0.3, down: 0.45 });
  const f = K.hero, l = f.lg[0]; l.h.rotation.z = -0.32 * pull; l.h.rotation.x = 0.1; l.k.rotation.x = 0.15; const a = f.ar[1]; a.s.rotation.set(-1.2 - 0.4 * Math.sin(T * 9), 0, 0.9); a.e.rotation.x = -0.8;
  const fw = footW(f, -1), gp = K.up.W(x - 0.05 + 0.01 * Math.sin(T * 30), yStep(x) - 0.01, 0.506);
  const mid = fw.clone().lerp(gp, 0.5).add(v3(0, -0.02 - 0.06 * (1 - pull), 0)); K.laceR = 0.011; setLace([fw.clone().add(v3(0.03, 0.03, 0)), fw.clone().add(v3(0.06, 0.0, 0.02)), mid, gp.clone().add(v3(0, 0.015, -0.004)), gp.clone().add(v3(0.02, -0.03, 0.002))]); return { fw, gp, x }; }
function hookRiders(d, lurch = 0) { riders(K.up, K.ru, RID, d, { hide: lurch > 0 ? [] : [3, 4, 5], each: (i) => ({ lean: lurch * (0.2 + 0.1 * hash(i, 2)), down: i < 3 ? 0.35 : 0.15, head: i < 3 ? 0.25 * (i % 2 ? 1 : -1) : i > 3 ? -0.35 * (1 - lurch) : 0.3 }) }); riders(K.dn, K.rd, DRID, d, { each: () => ({ head: 0.8, lean: -0.1 * lurch }) }); }
S[0] = (L, t) => { mode(L, 'rush'); const d = V * t; K.up.set({ d, brush: 0 }); K.dn.set({ d }); hookRiders(d, 0); walkers(t + 5);
  const { gp, x } = heroHook(d, t, clamp(0.45 + t / 1.6)); const sh = 0.006 * Math.sin(t * 43), k = ease(t / BAR);
  cam(L, K.up.W(x + 1.75, yStep(x + 1.75) + 1.35 + sh, lerp(-0.22, -0.15, k)), K.up.W(x - 0.25, yStep(x) + 0.45, 0.22), 58 - 4 * k);
  return () => { ring(L, gp, 46 + 6 * Math.sin(t * 14), '#ff4b3a', 0.9); huge(L, 'SNAG!', 380, 150, '#ff4b3a', t, 0.0); }; };
S[1] = (L, t) => { if (t >= 1.0) { calmShot(L, t - 1.0); return () => { const c = L.ctx; c.fillStyle = `rgba(4,6,10,${1 - clamp((t - 1.0) / 0.2)})`; c.fillRect(0, 0, 1080, 1920); }; }
  mode(L, 'rush'); const T = t + BAR, d = V * Math.min(T, BAR + 0.55), lur = seg(t, 0.55, 0.85); K.up.set({ d, brush: 0, btn: seg(t, 0.4, 0.55) }); K.dn.set({ d }); hookRiders(d, lur); walkers(T + 5);
  heroHook(d, T, 1, { lurch: lur }); const pp = K.up.W(X0 - 2.15, 0, 0.62); stand(K.presser, pp, Math.PI / 2, {}); const a = K.presser.ar[1]; const r = seg(t, 0.25, 0.5); a.s.rotation.set(-0.3 - 1.0 * r, 0, -0.15); a.e.rotation.x = -0.6 + 0.4 * r; K.presser.b.rotation.x = 0.15 * r;
  const sh = 0.03 * lur * Math.sin(t * 60); cam(L, v3(X0 - 4.0 + sh, 1.65, 2.6), v3(X0 + 1.4, 1.25 + 0.3 * t, 0.2), 54);
  return () => { if (t > 0.45) huge(L, 'STOP!', 380, 150, '#ff4b3a', t, 0.47); if (t > 0.25) ring(L, K.up.W(X0 - 1.85, 0.92, 0.62), 40, '#ffd23f', seg(t, 0.25, 0.45)); cutBlack(L, t, 0.86, 0.95); }; };
// calm: the real thing, with brushes, a camera gliding low along the bristles while feet ride past
function calmShot(L, u) { mode(L, 'st'); const d = V * u + 0.4; up(0); K.up.set({ d }); K.dn.set({ d }); riders(K.up, K.ru, RID, d, { hide: [2, 3, 4, 5] }); riders(K.dn, K.rd, DRID, d); walkers(20 + u);
  const k = ease(u / (BAR * 2)); const x = X0 + 3.6 + 0.8 * d; cam(L, K.up.W(x, yAt(x) + lerp(1.05, 1.5, k), lerp(-0.12, 0.08, k)), K.up.W(x - lerp(1.5, 2.1, k), yAt(x - 1.8) + 0.1, 0.05), lerp(54, 58, k)); }
S[2] = (L, t) => { calmShot(L, t + 1.0); return () => { cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };
// --- DROP: bright x-ray studio. Steps move, the side wall doesn't.
const LX = (x, dy = 0, z = 0) => K.lx.P(x, dy, z);
const labD = (T) => K.lx.set({ d: V * T });
S[3] = (L, t) => { mode(L, 'lab'); const T = 3 * BAR + t; labD(T); K.lx.set({ brush: 0, clad: 0.22, skirtHi: t > 1.0 }); const k = ease(t / BAR);
  cam(L, LX(lerp(0.6, 0.9, k), lerp(1.9, 1.75, k), lerp(2.3, 2.0, k)), LX(2.5, 0.1, 0.15), 50 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); const a = seg(t, 0.35, 0.6), b = seg(t, 1.05, 1.3); label(L, 'STEPS MOVE', 380, 560, a, '#6fd3ff'); arrowTo(L, 380, 590, LX(2.5, 0.05, -0.1), '#6fd3ff', a, 0, 0); label(L, 'SIDE WALL: STILL', 700, 1180, b, '#ffd23f'); arrowTo(L, 700, 1150, LX(2.6, 0.12, 0.512), '#ffd23f', b, 0, 0);
    const p = (1.0 + (T * V) % 0.8); line2(L, LX(p, 0.06, 0), LX(p + 0.6, 0.06, 0), '#6fd3ff', a * 0.9, 9); }; };
S[4] = (L, t) => { mode(L, 'lab'); const T = 4 * BAR + t; labD(T); K.lx.set({ brush: 0, clad: 0.22, gap: seg(t, 0.9, 1.3) * (0.75 + 0.25 * Math.sin(t * 9)) }); const k = ease(t / BAR); const x = 1.9 + 0.3 * k;
  cam(L, LX(x - 0.4, 0.62, -0.12), LX(x + 0.2, 0.0, 0.5), lerp(50, 42, k));
  return () => { label(L, 'TINY GAP', 760, 1180, seg(t, 1.0, 1.25), '#ff4b3a'); arrowTo(L, 760, 1150, LX(x + 0.4, -0.01, 0.507), '#ff4b3a', seg(t, 1.0, 1.25), 0, 0); src(L, 'Technical Safety BC · Maryland DLLR', seg(t, 1.0, 1.3)); }; };
// macro: a lace end drifting into the gap and getting dragged along by the step
function laceMacro(T, u) { const x = 2.4 + V * (T - 10) * 0.25; const gp = LX(x + 0.1 * u, -0.012, 0.507), top = LX(x - 0.35, 0.45, 0.25); setLace([top, LX(x - 0.25, 0.12, 0.33), LX(x - 0.08, 0.01 - 0.01 * u, 0.44), gp.clone().add(v3(0, 0.01, -0.004)), gp.clone().add(v3(0.05 * u, -0.04 * u, 0.002))]); return gp; }
S[5] = (L, t) => { mode(L, 'lab'); const T = 5 * BAR + t; labD(T); K.lx.set({ brush: 0, clad: 0.22, gap: 0.6 }); const u = seg(t, 0.2, 1.4); const gp = laceMacro(T, u);
  cam(L, gp.clone().add(v3(-0.3, 0.24, -0.24)), gp.clone().add(v3(-0.03, 0.02, -0.02)), 44);
  return () => { huge(L, u > 0.6 ? 'PULLED IN!' : 'LACE', 400, 120, '#ff4b3a', t, u > 0.6 ? 0.9 : 0.1); }; };
// macro: a soft clog's side squeezes into the gap
S[6] = (L, t) => { mode(L, 'lab'); const T = 6 * BAR + t; labD(T); K.lx.set({ brush: 0, clad: 0.22, gap: 0.7 }); const x = 2.6, u = seg(t, 0.15, 1.2); K.clog.visible = true; const p = LX(x, 0.0, 0.44); K.clog.position.copy(p).sub(LAB); K.clog.rotation.set(0, Math.PI / 2 - 0.12, 0.18 * u); K.clog.scale.set(1 + 0.18 * u, 1 - 0.1 * u, 1); K.clog.children[0].scale.x = 0.055 * (1 + 0.25 * u);
  cam(L, p.clone().add(v3(-0.5, 0.33, -0.35)), p.clone().add(v3(0.02, 0.0, 0.05)), 44);
  return () => { huge(L, 'SOFT SHOE', 400, 120, '#ff8a3d', t, 0.1); ring(L, p.clone().add(v3(0, 0.0, 0.065)), 55, '#ff4b3a', seg(t, 0.8, 1.1)); src(L, 'US CPSC · Maryland DLLR · Mental Floss'); }; };
// stats over the dimmed station
function statsBg(L, T) { mode(L, 'st'); up(T); dn(T); riders(K.up, K.ru, RID, V * T); riders(K.dn, K.rd, DRID, V * T); walkers(T); cam(L, v3(X0 - 5.5, 2.2, 6.8), v3(X0 + 3.4, 2.0, 0.4), 54); }
function stats(L, n, a, tint) { const c = L.ctx; dimAll(L, 0.62 * a); c.save(); c.globalAlpha = a; for (let i = 0; i < n; i++) { const col = i % 11, row = Math.floor(i / 11); shoeIcon(c, 150 + col * 78, 760 + row * 62, 0.95, tint(i)); } c.restore(); }
S[7] = (L, t) => { const T = 7 * BAR + t; statsBg(L, T); return () => { const n = Math.floor(77 * seg(t, 0.2, 1.9)); stats(L, n, seg(t, 0, 0.25), () => '#e9eef4'); huge(L, String(n), 520, 230, '#ffd23f', t, 0.05); label(L, 'ENTRAPMENTS REPORTED · 2006–2008', 540, 660, seg(t, 0.3, 0.6), '#ffffff', 36); src(L, 'US CPSC (May 2008) · OHS Online'); }; };
S[8] = (L, t) => { const T = 8 * BAR + t; statsBg(L, T); return () => { stats(L, 77, 1, () => '#e9eef4'); huge(L, '77', 520, 230, '#ffd23f', t + 1); label(L, 'IN JUST OVER 2 YEARS', 540, 660, 1, '#ffffff', 36); src(L, 'US CPSC (May 2008) · OHS Online'); }; };
// the culprit: soft, bendy clogs (no count shown: that's the question)
S[9] = (L, t) => { mode(L, 'lab'); const T = 9 * BAR + t; labD(T); K.lx.set({ brush: 0, clad: 0.22, gap: 0.5 }); K.clog.visible = true; const p = LAB.clone().add(v3(X0 - 1.4, 0.35, 0.0)); K.clog.position.copy(p).sub(LAB); K.clog.scale.setScalar(1); K.clog.children[0].scale.set(0.055, 0.04, 0.13);
  const bend = Math.sin(t * 5) * 0.5 + 0.5; K.clog.rotation.set(0.2 * bend, 0.9 + t * 0.35, 0); K.clog.scale.set(1, 1 - 0.12 * bend, 1 + 0.06 * bend);
  cam(L, p.clone().add(v3(0.38, 0.2, 0.22)), p.clone().add(v3(0, 0.02, 0)), 42);
  return () => { flash(L, t, 0.25); huge(L, 'SOFT & BENDY', 400, 120, '#ff8a3d', t, 0.1); label(L, 'CLOGS & SLIDES', 540, 1180, seg(t, 0.3, 0.6), '#ff8a3d'); src(L, 'US CPSC · OHS Online'); }; };
// --- the brushes arrive
function stLow(L, T, o = {}) { mode(L, 'st'); const d = o.d ?? V * T; K.up.set({ d }); K.dn.set({ d }); riders(K.up, K.ru, RID, d, { hide: o.hide }); riders(K.dn, K.rd, DRID, d); walkers(T); return d; }
S[10] = (L, t) => { const T = 10 * BAR + t; stLow(L, T, { d: V * t }); const g = seg(t, 0.6, 1.9); K.up.set({ brush: Math.max(0.02, g) }); const k = ease(t / BAR);
  cam(L, v3(X0 - 1.9, lerp(1.0, 1.25, k), lerp(0.95, 0.85, k)), K.up.W(X0 + 3.4, yAt(X0 + 3.4) + 0.1, 0.4), 50);
  return () => { flash(L, t, 0.15); if (g > 0.05) { const xg = X0 - 1.1 + (X1 - X0 + 2.2) * g; const q = pt(L, K.up.W(xg, yAt(xg) + 0.13, 0.48)); label(L, 'BRUSHES', 700, 520, seg(t, 0.8, 1.0), '#ffd23f'); if (q && q[1] > 560 && q[1] < 1350) L.arrow(700, 550, q[0], q[1] - 10, '#ffd23f', seg(t, 0.8, 1.0), 7); } src(L, 'Elevator World · Mental Floss'); }; };
// close: a shoe nudges the bristles and is pushed back (2D: CLEAN? ✗ / PUSH AWAY ✓)
const CS = 1.8; // close-up rider's step (travel position at d = 0); riders 1 + 2 are hidden around him
function edgeRider(f, d, z, o = {}) { const x = X0 + CS + d; const p = K.up.W(x, yStep(x), z); stand(f, p, Math.PI / 2, { rail: -1, down: 0.2, ...o }); return x; }
S[11] = (L, t) => { const T = 11 * BAR + t; const d = stLow(L, T, { d: V * t, hide: [1, 2] });
  const nud = Math.sin(clamp(t / 1.4) * Math.PI) * 0.6; edgeRider(K.hero, d, 0.28); const l = K.hero.lg[0]; l.h.rotation.z = -0.28 * nud;
  const fw = footW(K.hero, -1); closeCam(L, fw);
  return () => { const q = pt(L, fw.clone().add(v3(0, 0.05, 0.12))); label(L, 'CLEAN SHOES?', 300, 520, seg(t, 0.1, 0.3) * (1 - seg(t, 1.2, 1.4)), '#ffffff'); xmark(L, 300, 640, 50, seg(t, 0.6, 0.75) * (1 - seg(t, 1.2, 1.4)));
    if (q) { L.arrow(q[0] + 30, q[1], q[0] - 120, q[1] - 30, '#5fe08a', seg(t, 1.0, 1.2), 9); } label(L, 'PUSH AWAY', 700, 520, seg(t, 1.25, 1.45), '#5fe08a'); }; };
// x-ray: the brush row covers the gap (red line hidden behind the bristles)
S[12] = (L, t) => { mode(L, 'lab'); const T = 12 * BAR + t; labD(T); const g = seg(t, 0.3, 1.2); K.lx.set({ brush: Math.max(0.02, g), clad: 0.22, gap: 0.9 }); const k = ease(t / BAR); const x = 2.1;
  cam(L, LX(x - 0.4, 0.62, -0.12), LX(x + 0.2, 0.0, 0.5), lerp(50, 44, k));
  return () => { label(L, 'GAP', 800, 1180, 1 - g, '#ff4b3a'); label(L, 'COVERED', 760, 520, seg(t, 1.1, 1.35), '#5fe08a'); }; };
// a rider's foot drifts out, brushes the bristles, pulls back
S[13] = (L, t) => { const T = 13 * BAR + t; const d = stLow(L, T, { d: V * t, hide: [1, 2] }); const nud = seg(t, 0.2, 0.75) * (1 - seg(t, 0.85, 1.25)); const x = edgeRider(K.hero, d, 0.26, { down: 0.3 }); const l = K.hero.lg[0]; l.h.rotation.z = -0.34 * nud; K.hero.b.rotation.z = 0.06 * seg(t, 0.85, 1.2);
  const fw = footW(K.hero, -1); closeCam(L, fw, { ax: 0.85, up: 1.0, z: -0.45, ty: 0.08, fov: 46 });
  return () => { if (t > 0.75 && t < 1.6) huge(L, 'TICKLE!', 380, 130, '#ffd23f', t, 0.78); const q = pt(L, fw); if (q) L.arrow(q[0], q[1] - 20, q[0] + (q[0] > 540 ? -150 : 150), q[1] - 40, '#5fe08a', seg(t, 0.9, 1.1), 9); }; };
S[14] = (L, t) => { const T = 14 * BAR + t; const d = stLow(L, T, { d: V * t, hide: [1, 2] }); const x = edgeRider(K.hero, d, 0.2, { down: 0.1, head: -0.5 }); const fw = footW(K.hero, -1);
  // loose lace lying on the bristles, kept off the gap
  const g1 = K.up.W(x + 0.08, yStep(x) + 0.13, 0.47), g2 = K.up.W(x + 0.2, yStep(x) + 0.12, 0.49); setLace([fw.clone().add(v3(0.03, 0.03, 0)), fw.clone().add(v3(0.1, -0.01, 0.06)), g1, g2.clone().add(v3(0.02, -0.01 + 0.005 * Math.sin(t * 8), 0))]);
  closeCam(L, fw, { ax: 0.5, up: 0.45, z: -0.4, fov: 46 });
  return () => { label(L, 'LACE: KEPT OFF THE GAP', 540, 520, seg(t, 0.95, 1.2), '#5fe08a', 40); src(L, 'Mental Floss · Schindler (via Jalopnik)'); }; };
// plan view: the brushes move the 'edge' in
S[15] = (L, t) => { const T = 15 * BAR + t; stLow(L, T); const k = ease(t / BAR); const c = K.up.W(X0 + 4.2, yAt(X0 + 4.2), 0.68);
  cam(L, c.clone().add(v3(-1.3, 5.2, 0.01)), c, lerp(58, 54, k));
  return () => { const a = seg(t, 0.3, 0.6); for (const z of [0.51, -0.51]) line2(L, K.up.P(X0 + 1.6, 0.05, z), K.up.P(X0 + 6.8, 0.05, z), '#ff4b3a', a * (1 - seg(t, 1.0, 1.4)), 7, [18, 14]);
    for (const z of [0.43, -0.43]) line2(L, K.up.P(X0 + 1.6, 0.13, z), K.up.P(X0 + 6.8, 0.13, z), '#ffd23f', seg(t, 1.0, 1.4), 8); label(L, 'THE EDGE MOVES IN', 540, 470, seg(t, 1.1, 1.4), '#ffd23f', 44); }; };
S[16] = (L, t) => { const T = 16 * BAR + t; stLow(L, T); const k = ease(t / BAR);
  cam(L, v3(lerp(X0 - 4.2, X0 - 3.6, k), lerp(1.75, 1.9, k), lerp(0.6, 0.55, k)), v3(X0 + 4.2, 3.0, 0.55), 46);
  return () => { const a = seg(t, 0.2, 0.5); label(L, 'RIDE IN THE MIDDLE', 540, 470, a, '#5fe08a', 44); }; };
// the top: steps slide into the comb
S[17] = (L, t) => { mode(L, 'lab'); const T = 17 * BAR + t; labD(T); K.lx.set({ brush: 1, clad: 0.22 }); const k = ease(t / BAR); const c = LAB.clone().add(v3(X1, RISE, 0));
  cam(L, c.clone().add(v3(lerp(-1.2, -0.8, k), lerp(0.75, 0.55, k), lerp(0.9, 0.7, k))), c.clone().add(v3(0.05, 0, 0)), 46);
  return () => { flash(L, t, 0.12); label(L, 'METAL COMB', 540, 560, seg(t, 0.8, 1.05), '#ffd23f'); arrowTo(L, 540, 590, c.clone().add(v3(0, 0.03, 0)), '#ffd23f', seg(t, 0.8, 1.05), 0, -10); }; };
S[18] = (L, t) => { mode(L, 'lab'); const T = 18 * BAR + t; K.lx.set({ d: V * T * 0.35, brush: 1, clad: 0.22 }); const c = LAB.clone().add(v3(X1, RISE, 0.1));
  cam(L, c.clone().add(v3(-0.32, 0.07, 0.3)), c.clone().add(v3(0.0, 0.0, 0.08)), 38);
  return () => { label(L, 'TEETH IN THE GROOVES', 540, 520, seg(t, 0.3, 0.6), '#ffd23f', 42); }; };
// --- QUIET DIP: something wedges at the comb (a soft shoe's toe), slow motion, warning
function dipTop(L, T, u, camK) { mode(L, 'dim'); const d = 18 * BAR * V * 0.35 + 0.45 * u; K.lx.set({ d, brush: 1, clad: 0.22, lift: 0.012 * seg(u, 0.75, 1) }); K.labL.intensity = 3 * seg(u, 0.4, 1); K.obj.visible = true;
  const x = X1 - 0.42 + 0.36 * u; const p = LAB.clone().add(v3(x, RISE + 0.005, 0.12)); K.obj.position.copy(p).sub(LAB); K.obj.rotation.set(0, Math.PI / 2, 0.06 * seg(u, 0.7, 1)); K.obj.scale.set(1, 1 - 0.1 * seg(u, 0.75, 1), 1);
  const c = LAB.clone().add(v3(X1, RISE, 0.1)); return { c, p }; }
S[19] = (L, t) => { const { c } = dipTop(L, 19 * BAR + t, seg(t, 0, BAR) * 0.45); cam(L, c.clone().add(v3(-0.75, 0.42, 0.62)), c.clone().add(v3(-0.1, 0.02, 0.06)), 46); return null; };
S[20] = (L, t) => { const u = 0.45 + 0.35 * seg(t, 0, BAR); const { c, p } = dipTop(L, 20 * BAR + t, u); cam(L, c.clone().add(v3(-0.34, 0.1, 0.34)), c.clone().add(v3(0, 0.01, 0.1)), 40);
  return () => { ring(L, LAB.clone().add(v3(X1, RISE + 0.01, 0.12)), 60 + 10 * Math.sin(t * 6), '#ff4b3a', 0.4 + 0.4 * seg(t, 0.5, 1.8)); }; };
S[21] = (L, t) => { const u = 0.8 + 0.2 * seg(t, 0, BAR - 0.1); const { c } = dipTop(L, 21 * BAR + t, u); const k = ease(t / BAR); cam(L, c.clone().add(v3(lerp(-0.26, -0.2, k), lerp(0.06, 0.045, k), lerp(0.26, 0.2, k))), c.clone().add(v3(0, 0.01, 0.1)), 38 - 4 * k);
  return () => { ring(L, LAB.clone().add(v3(X1, RISE + 0.01, 0.12)), 70, '#ff4b3a', 0.85); if (t > 1.2) huge(L, '!', 380, 220, '#ff4b3a', t, 1.2); }; };
// --- SECOND DROP: the switch trips, the whole escalator stops
S[22] = (L, t) => { mode(L, 'lab'); K.lx.set({ d: 18 * BAR * V * 0.35 + 0.45, brush: 1, clad: 0.22, lift: 0.012, stop: true }); K.obj.visible = true; K.labL.intensity = 2.0; const k = ease(t / BAR); const c = LAB.clone().add(v3(X1 - 1.5, RISE - 0.6, 0));
  cam(L, c.clone().add(v3(lerp(-3.2, -2.7, k), lerp(1.1, 1.3, k), lerp(4.0, 3.5, k))), c, 52 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.6, '255,80,60'); huge(L, 'STOP', 420, 210, '#ff4b3a', t, 0.05); label(L, 'COMB SWITCH TRIPPED', 540, 1180, seg(t, 0.4, 0.7), '#ffd23f', 40); src(L, 'Maryland DLLR · US Patent 5,307,918'); }; };
S[23] = (L, t) => { mode(L, 'st'); const T = 23 * BAR; up(T); dn(T); K.up.set({ stop: true }); riders(K.up, K.ru, RID, V * T, { each: (i) => ({ head: i % 2 ? 0.3 : -0.2 }) }); riders(K.dn, K.rd, DRID, V * T); walkers(T + t);
  const k = ease(t / BAR); cam(L, v3(lerp(X0 - 4.6, X0 - 4.2, k), 1.8, lerp(-2.4, -2.1, k)), v3(X0 + 2.5, 1.6, 0.6), 50);
  return () => { label(L, 'STOPPED', 540, 470, seg(t, 0.1, 0.3), '#ff4b3a', 44); }; };
// the red stop button, top and bottom
S[24] = (L, t) => { mode(L, 'st'); const T = 24 * BAR + t; up(T); dn(T); riders(K.up, K.ru, RID, V * T); riders(K.dn, K.rd, DRID, V * T); walkers(T); K.up.set({ btn: 0.4 + 0.3 * Math.sin(t * 7) }); const b = K.up.W(X0 - 1.85, 0.92, 0.62), k = ease(t / BAR);
  cam(L, b.clone().add(v3(lerp(-0.9, -0.7, k), lerp(0.45, 0.35, k), lerp(0.75, 0.6, k))), b.clone().add(v3(0.2, -0.05, -0.1)), 48);
  return () => { label(L, 'EMERGENCY STOP', 540, 520, seg(t, 0.1, 0.4), '#ff4b3a'); label(L, 'TOP & BOTTOM', 540, 1180, seg(t, 0.5, 0.8), '#ffffff', 40); src(L, 'Maryland DLLR · US CPSC'); }; };
// the shoe-cleaning myth
function cleaner(T, d, rub) { const z = 0.3 + 0.05 * rub; edgeRider(K.cleaner, d, z, { down: 0.4 }); const l = K.cleaner.lg[0]; l.h.rotation.z = -0.36 * rub; l.h.rotation.x = rub * 0.35 * Math.sin(T * 11) + 0.1; l.k.rotation.x = 0.3 * rub; }
S[25] = (L, t) => { const T = 25 * BAR + t; const d = stLow(L, T, { d: V * t, hide: [1, 2] }); cleaner(T, d, seg(t, 0.2, 0.5)); const fw = footW(K.cleaner, -1);
  closeCam(L, fw, { ax: 0.85, up: 1.0, z: -0.45, ty: 0.08, fov: 46 });
  return () => { huge(L, 'SHOE CLEANER?', 400, 110, '#ffd23f', t, 0.6); }; };
S[26] = (L, t) => { mode(L, 'lab'); const T = 26 * BAR + t; K.lx.set({ d: 0, brush: 1, clad: 0.22, gap: 0.8 + 0.2 * Math.sin(t * 8) }); const x = X0 + CS; K.lf.r.visible = true; const p = K.lx.W(x, yStep(x), 0.35); stand(K.lf, p, Math.PI / 2, { rail: -1, down: 0.4 }); const l = K.lf.lg[0]; l.h.rotation.z = -0.36; l.h.rotation.x = 0.35 * Math.sin(T * 11) + 0.1; l.k.rotation.x = 0.3;
  const fw = footW(K.lf, -1); closeCam(L, fw, { ax: 0.6, up: 0.6, z: -0.6, ty: 0.05, fov: 50 });
  return () => { flash(L, t, 0.2); label(L, 'RIGHT BY THE GAP', 540, 520, seg(t, 0.3, 0.6), '#ff4b3a'); }; };
S[27] = (L, t) => { const T = 27 * BAR + t; const d = stLow(L, T, { d: V * t, hide: [1, 2] }); const z = lerp(0.32, 0.02, seg(t, 0.2, 0.9)); const x = edgeRider(K.cleaner, d, z, { head: 0, down: 0 });
  const k = ease(t / BAR); cam(L, K.up.W(x - 1.3, yAt(x) + 1.2, lerp(0.1, 0.0, k)), K.up.W(x + 0.4, yAt(x) + 0.6, 0.05), 52);
  return () => { const a = seg(t, 0.7, 1.0); line2(L, K.up.P(x - 0.6, 0.03, 0), K.up.P(x + 1.6, 0.03, 0), '#5fe08a', a * 0.8, 14); label(L, 'MIDDLE', 540, 470, a, '#5fe08a'); }; };
// slogan + logo, then the held question over a calm wide station
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 700, 500, a); }
function wide(L, T, k) { mode(L, 'st'); up(T); dn(T); riders(K.up, K.ru, RID, V * T); riders(K.dn, K.rd, DRID, V * T); walkers(T);
  cam(L, v3(lerp(X0 - 5.2, X0 - 4.4, k), lerp(2.3, 2.6, k), lerp(-3.0, -2.5, k)), v3(X0 + 3.0, 1.9, 0.7), 54); }
S[28] = (L, t) => { const T = 28 * BAR + t; wide(L, T, 0.15 * t / BAR); return () => { logo(L, T); }; };
for (let i = 29; i < KEYS.length; i++) S[i] = (L, t) => { const T = i * BAR + t; wide(L, T, 0.15 + 0.85 * clamp((T - 29 * BAR) / ((KEYS.length - 29) * BAR))); return () => { logo(L, T); }; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 3 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
