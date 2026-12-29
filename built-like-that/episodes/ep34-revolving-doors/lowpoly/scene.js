// ep34 Why do tall buildings have revolving doors? — music-hook format (owner 2026-12-27; kit engine/beat). 52 frames/bar (1.733 s, 138.5 BPM), NEW 'twostep' drums + NEW 'square' lead, B minor.
// Drop at 6.93 s (bar 4). INNOVATION experiment: the story after the drop is a quiz (two wrong guesses busted: NOPE / CLOSER), the real answer (the tower is a chimney)
// by ~17.6 s, the slogan + logo moved to the MIDDLE (39 s) with a second story after it (fire: the wings fold flat), and the question straight after the MIT side-door fact.
// Frame 0 (owner 2026-12-28): a gale is already blasting into a winter lobby through a normal door; at 0.3 s the door slams onto a courier's parcels, they fly, everyone reacts.
// One set: a glass TOWER at the origin (lobby = ground floor, z < 0 inside, street z > 0), x-ray mode for the chimney story.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep34-revolving-doors/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (par, r0, r1, h, m, x, y, z, n = 20) => add(par, new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
const cam = (L, E, T, fov = 50) => L.look(E, T, fov);

// ================= materials =================
const M = {};
function mats() {
  M.steel = mat(0x9aa3ad, { roughness: 0.3, metalness: 0.25 }); M.dark = mat(0x2a2f36, { roughness: 0.45, metalness: 0.15 }); M.brass = mat(0xc9a45a, { roughness: 0.28, metalness: 0.25 });
  M.glass = new THREE.MeshStandardMaterial({ color: 0xbfe0ee, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  M.glassD = new THREE.MeshStandardMaterial({ color: 0x9fc8da, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  M.snow = mat(0xeef3f8, { roughness: 0.95 }); M.road = mat(0x3a3f47, { roughness: 0.9 }); M.kerb = mat(0xb8bcc2, { roughness: 0.8 });
  M.floor = new THREE.MeshStandardMaterial({ map: tex(512, 512, (g, w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d2c9b8' : '#e2dbcd'; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(150,140,125,0.25)'; g.lineWidth = 1.5; g.beginPath(); const x0 = i * 128 + hash(i * 9 + j, k) * 128; g.moveTo(x0, j * 128); g.bezierCurveTo(x0 + 30, j * 128 + 40, x0 - 20, j * 128 + 90, x0 + 15, j * 128 + 128); g.stroke(); } } }, [9, 8]), roughness: 0.25, metalness: 0.05 });
  M.wall = new THREE.MeshStandardMaterial({ map: tex(256, 256, (g, w, h) => { g.fillStyle = '#c8b89c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(110,90,60,${0.08 + 0.1 * hash(k, 3)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(0, k * 6.4 + 3 * Math.sin(k)); g.bezierCurveTo(80, k * 6.4 + 8, 170, k * 6.4 - 6, 256, k * 6.4 + 2); g.stroke(); } g.strokeStyle = 'rgba(80,60,40,0.4)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [6, 2]), roughness: 0.5 });
  M.lift = new THREE.MeshStandardMaterial({ map: tex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9aa2aa'); gr.addColorStop(0.5, '#c9d0d6'); gr.addColorStop(1, '#8f979f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#5a626b'; g.fillRect(w / 2 - 1, 0, 2, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(255,255,255,${0.04 * hash(y, 1)})`; g.fillRect(0, y, w, 1); } }), roughness: 0.3, metalness: 0.3 });
  M.ceil = mat(0xe8e2d6, { roughness: 0.8 }); M.lamp = new THREE.MeshBasicMaterial({ color: 0xfff1cf }); M.lampB = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  M.desk = mat(0x3b2a22, { roughness: 0.35 }); M.deskTop = mat(0xf2ede4, { roughness: 0.3 }); M.plant = mat(0x2f6b3d, { roughness: 0.8, flatShading: true }); M.pot = mat(0x30343a, { roughness: 0.5 });
  M.box = mat(0xb98a55, { roughness: 0.85 }); M.tape = mat(0xd9c69a, { roughness: 0.6 }); M.paper = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide });
  M.mat = mat(0x24282e, { roughness: 0.95 });
  // facade: curtain wall with lit and dark windows (one floor = 4 m, panes 1.5 m)
  const fac = (lit) => tex(512, 512, (g, w, h) => { g.fillStyle = '#16202c'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const r = hash(i * 13 + j * 7, lit ? 2 : 5); g.fillStyle = r < (lit ? 0.62 : 0.2) ? `rgb(${235 + 20 * r | 0},${190 + 40 * r | 0},${120 + 40 * r | 0})` : r < 0.85 ? '#27384c' : '#31465e'; g.fillRect(i * 64 + 5, j * 64 + 10, 54, 46); if (r < 0.62 && lit) { g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(i * 64 + 5 + 54 * hash(i, j), j * 64 + 30, 10, 26); } } g.fillStyle = '#58687a'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 64, w, 7); for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 4, h); });
  M.facade = new THREE.MeshStandardMaterial({ map: fac(true), emissive: 0xffffff, emissiveMap: fac(true), emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.1 });
  M.city = new THREE.MeshStandardMaterial({ map: fac(false), emissive: 0xffffff, emissiveMap: fac(false), emissiveIntensity: 0.45, roughness: 0.5 });
  M.facade.map.wrapS = M.facade.map.wrapT = M.facade.emissiveMap.wrapS = M.facade.emissiveMap.wrapT = THREE.RepeatWrapping;
  M.city.map.wrapS = M.city.map.wrapT = M.city.emissiveMap.wrapS = M.city.emissiveMap.wrapT = THREE.RepeatWrapping;
  M.xray = new THREE.MeshStandardMaterial({ color: 0x7fb8e0, roughness: 0.2, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  M.slab = new THREE.MeshStandardMaterial({ color: 0xbfd7ea, roughness: 0.6, transparent: true, opacity: 0.32, depthWrite: false });
  M.core = new THREE.MeshStandardMaterial({ color: 0xff9a4a, emissive: 0xff7a2a, emissiveIntensity: 0.25, roughness: 0.6, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
}

// ================= the revolving door (centre at the origin of its group, axis y, wings at angle a: direction (cos a, 0, -sin a)) =================
const RR = 1.5, DH = 2.45;
class Revolver {
  constructor(par) {
    const g = (this.g = new THREE.Group()); par.add(g);
    // drum: two curved glass walls (left and right), bronze edge posts, canopy with downlights and a fascia, floor ring + mat
    for (const s of [-1, 1]) {
      const a0 = s > 0 ? -PI / 4 : (3 * PI) / 4; const wall = new THREE.Mesh(new THREE.CylinderGeometry(RR + 0.04, RR + 0.04, DH, 40, 1, true, a0 + PI / 2, PI / 2), M.glassD); wall.position.y = DH / 2; g.add(wall);
      for (const e of [0, 1]) { const a = a0 + e * PI / 2; cyl(g, 0.045, 0.045, DH, M.brass, (RR + 0.04) * Math.cos(a), DH / 2, -(RR + 0.04) * Math.sin(a), 12); }
      for (const y of [0.04, 0.95, DH - 0.04]) { const rail = new THREE.Mesh(new THREE.TorusGeometry(RR + 0.045, 0.022, 6, 30, PI / 2), M.brass); rail.position.y = y; g.add(rail); rail.rotation.set(-PI / 2, 0, a0); }
    }
    this.top = new THREE.Group(); g.add(this.top); cyl(this.top, RR + 0.12, RR + 0.12, 0.32, M.dark, 0, DH + 0.16, 0, 48); cyl(this.top, RR + 0.135, RR + 0.135, 0.12, M.brass, 0, DH + 0.06, 0, 48);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + PI / 8; const l = add(g, new THREE.CircleGeometry(0.07, 14), M.lamp, 0.95 * Math.cos(a), DH - 0.001, 0.95 * Math.sin(a)); l.rotation.x = PI / 2; }
    const ring = add(g, new THREE.RingGeometry(RR - 0.05, RR + 0.1, 48), M.steel, 0, 0.012, 0); ring.rotation.x = -PI / 2; const mt = add(g, new THREE.CircleGeometry(RR - 0.05, 48), M.mat, 0, 0.01, 0); mt.rotation.x = -PI / 2;
    // central shaft
    cyl(g, 0.09, 0.09, DH, M.brass, 0, DH / 2, 0, 18); cyl(g, 0.13, 0.13, 0.08, M.brass, 0, 0.04, 0, 18);
    // wings: glass pane in a bronze frame, rubber sweep at the outer edge, brush at the bottom, push bar
    this.w = [];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Group(); g.add(p); const L = RR - 0.12, x0 = 0.1, cx = x0 + L / 2;
      const pane = add(p, new THREE.BoxGeometry(L - 0.06, DH - 0.24, 0.02), M.glass, cx, DH / 2, 0); pane.castShadow = false;
      box(p, L, 0.07, 0.06, M.brass, cx, 0.1, 0); box(p, L, 0.07, 0.06, M.brass, cx, DH - 0.06, 0); box(p, 0.06, DH - 0.1, 0.07, M.brass, x0 + L, DH / 2, 0); box(p, 0.05, DH - 0.1, 0.06, M.brass, x0 + 0.02, DH / 2, 0);
      box(p, 0.03, DH - 0.12, 0.05, M.dark, x0 + L + 0.045, DH / 2, 0); box(p, L, 0.05, 0.04, M.dark, cx, 0.045, 0);
      for (const s of [-1, 1]) { const bar = add(p, new THREE.CylinderGeometry(0.018, 0.018, L * 0.7, 10), M.steel, cx + 0.05, 1.05, s * 0.07); bar.rotation.z = PI / 2; for (const e of [-1, 1]) box(p, 0.02, 0.02, 0.06, M.steel, cx + 0.05 + e * L * 0.33, 1.05, s * 0.04); }
      this.w.push(p);
    }
    this.set(0, 0);
  }
  // th: rotation; fold 0..1 (book-fold: the four wings swing flat along the z axis, two openings appear left and right)
  set(th, fold = 0) { this.th = th; this.w.forEach((p, i) => { const a = th + PI / 4 + (i * PI) / 2; const tg = i < 2 ? PI / 2 : (3 * PI) / 2; let d = tg - (PI / 4 + (i * PI) / 2); p.rotation.y = lerp(a, PI / 4 + (i * PI) / 2 + d, ease(fold)); }); }
}

// ================= a normal glass swing door (hinge at the origin of its group, leaf along +x when shut, opens outward = rotation.y negative swings towards +z) =================
function swingDoor(par, w = 1.2, flip = 1) {
  const h = new THREE.Group(); par.add(h); const leaf = new THREE.Group(); leaf.scale.x = flip; h.add(leaf); const H2 = 2.6;
  const pane = add(leaf, new THREE.BoxGeometry(w - 0.14, H2 - 0.2, 0.02), M.glass, w / 2, H2 / 2, 0); pane.castShadow = false;
  box(leaf, 0.08, H2, 0.06, M.dark, 0.04, H2 / 2, 0); box(leaf, 0.08, H2, 0.06, M.dark, w - 0.04, H2 / 2, 0); box(leaf, w, 0.1, 0.06, M.dark, w / 2, 0.05, 0); box(leaf, w, 0.08, 0.06, M.dark, w / 2, H2 - 0.04, 0);
  for (const s of [-1, 1]) { cyl(leaf, 0.02, 0.02, 1.1, M.steel, w - 0.16, 1.15, s * 0.09, 10); for (const e of [-1, 1]) box(leaf, 0.02, 0.02, 0.07, M.steel, w - 0.16, 1.15 + e * 0.45, s * 0.05); }
  box(leaf, w * 0.6, 0.05, 0.02, M.steel, w / 2, 1.0, -0.04); // push plate (inside)
  return h;
}

// ================= the set =================
const TOP = 158;           // roof height
function lamps(par, xs, zs, y) { for (const x of xs) for (const z of zs) { const l = add(par, new THREE.CircleGeometry(0.16, 16), M.lamp, x, y - 0.01, z); l.rotation.x = PI / 2; l.castShadow = false; box(par, 0.42, 0.02, 0.42, M.steel, x, y - 0.005, z).castShadow = false; } }
function plant(par, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); cyl(g, 0.32, 0.26, 0.62, M.pot, 0, 0.31, 0, 18); cyl(g, 0.3, 0.3, 0.03, mat(0x3a2a1c), 0, 0.6, 0, 18);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 + 0.12 * hash(i, 4); const b = add(g, new THREE.IcosahedronGeometry(0.22 + 0.08 * hash(i, 2), 1), M.plant, r * Math.cos(a), 0.85 + 0.55 * hash(i, 3), r * Math.sin(a)); b.scale.y = 1.3; } return g; }
function figTex(s, bg = '#0e2747', fg = '#eaf2ff') { return new THREE.MeshBasicMaterial({ map: tex(512, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '700 64px "Space Grotesk"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 4); }) }); }
function buildTower(L) {
  const T = (K.tw = new THREE.Group()); L.scene.add(T);
  // ---- lobby floor, ceiling, walls ----
  const fl = add(T, new THREE.PlaneGeometry(18, 16), M.floor, 0, 0.002, -8); fl.rotation.x = -PI / 2; fl.castShadow = false;
  const ce = add(T, new THREE.PlaneGeometry(18, 16), M.ceil, 0, 6, -8); ce.rotation.x = PI / 2; ce.castShadow = false;
  const CL = (K.cl = new THREE.Group()); T.add(CL); lamps(CL, [-6.75, -3.75, -0.75, 2.25, 5.25, 7.5], [-2.5, -6, -9.5, -13.5], 6);
  for (const [x, z, ry] of [[-9.03, -8, -PI / 2], [9.03, -8, PI / 2], [0, -16.03, PI]]) { const w = add(T, new THREE.PlaneGeometry(z === -16.03 ? 18 : 16, 6), M.wall, x, 3, z); w.rotation.y = ry; w.castShadow = false; }
  for (const x of [-9, 9]) { const w = add(T, new THREE.PlaneGeometry(16, 6), M.wall, x, 3, -8); w.rotation.y = x < 0 ? PI / 2 : -PI / 2; }
  const bw = add(T, new THREE.PlaneGeometry(18, 6), M.wall, 0, 3, -16); bw.castShadow = false;
  // core with three lifts
  box(T, 6.4, 6, 6, M.wall, 0, 3, -13);
  for (let i = -1; i <= 1; i++) { const x = i * 1.9; box(T, 1.12, 2.3, 0.04, M.lift, x, 1.15, -9.98); box(T, 1.34, 0.1, 0.08, M.brass, x, 2.35, -9.97); for (const s of [-1, 1]) box(T, 0.1, 2.4, 0.08, M.brass, x + s * 0.67, 1.2, -9.97);
    const ind = add(T, new THREE.PlaneGeometry(0.5, 0.16), figTex(['12', 'G', '27'][i + 1], '#111', '#ffb347'), x, 2.62, -9.96); ind.castShadow = false; }
  for (const x of [-0.95, 0.95]) { box(T, 0.12, 0.26, 0.03, M.steel, x, 1.15, -9.97); add(T, new THREE.SphereGeometry(0.025, 8, 6), M.lampB, x, 1.2, -9.94); }
  // reception desk with monitor, phone, papers, a lamp; name plate
  const D = new THREE.Group(); D.position.set(-5, 0, -6.6); T.add(D); box(D, 3.6, 1.05, 0.8, M.desk, 0, 0.525, 0); box(D, 3.8, 0.06, 0.95, M.deskTop, 0, 1.08, 0.05); box(D, 3.62, 0.04, 0.02, M.brass, 0, 0.8, 0.41);
  box(D, 0.62, 0.38, 0.04, M.dark, -0.7, 1.42, -0.1); add(D, new THREE.PlaneGeometry(0.56, 0.32), new THREE.MeshBasicMaterial({ color: 0x9fd0ff }), -0.7, 1.42, -0.078).castShadow = false; box(D, 0.08, 0.2, 0.06, M.dark, -0.7, 1.18, -0.1);
  box(D, 0.24, 0.06, 0.18, M.dark, 0.4, 1.14, 0.1); box(D, 0.32, 0.05, 0.24, M.paper, 0.95, 1.135, 0.12); cyl(D, 0.07, 0.09, 0.03, M.brass, 1.5, 1.12, 0); cyl(D, 0.012, 0.012, 0.4, M.brass, 1.5, 1.33, 0, 8); cyl(D, 0.12, 0.16, 0.14, mat(0xf4e6c8, { emissive: 0xffd28a, emissiveIntensity: 0.6 }), 1.5, 1.56, 0);
  add(D, new THREE.PlaneGeometry(1.4, 0.3), figTex('TOWER ONE'), 0, 0.62, 0.42).castShadow = false; K.desk = D;
  // columns, plants, bench, turnstiles, leaflet stand, directory board, entrance mats
  for (const [x, z] of [[-5.6, -3.2], [5.6, -3.2], [-5.6, -12.4], [5.6, -12.4]]) { cyl(T, 0.36, 0.36, 6, M.wall, x, 3, z, 24); cyl(T, 0.42, 0.42, 0.14, M.brass, x, 0.07, z, 24); cyl(T, 0.42, 0.42, 0.1, M.brass, x, 5.95, z, 24); }
  plant(T, 7.9, -1.2); plant(T, -7.9, -1.4); plant(T, 3.6, -14.8, 1.2); plant(T, -3.6, -14.8, 1.2);
  const bn = new THREE.Group(); bn.position.set(8.2, 0, -7); T.add(bn); box(bn, 0.6, 0.08, 2.6, M.desk, 0, 0.45, 0); for (const z of [-1.1, 1.1]) box(bn, 0.5, 0.42, 0.06, M.steel, 0, 0.21, z);
  for (let i = 0; i < 4; i++) { const x = 1.2 + i * 1.1; box(T, 0.2, 1.0, 1.1, M.steel, x, 0.5, -8.6); box(T, 0.22, 0.03, 1.12, M.dark, x, 1.01, -8.6); add(T, new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x5fe08a }), x, 1.04, -8.2);
    if (i < 3) { const fl2 = box(T, 0.5, 0.5, 0.02, M.glassD, x + 0.36, 0.8, -8.6); fl2.castShadow = false; } }
  const st = new THREE.Group(); st.position.set(-2.6, 0, -1.6); st.rotation.y = 0.5; T.add(st); box(st, 0.5, 1.15, 0.3, M.dark, 0, 0.575, 0); for (let i = 0; i < 3; i++) box(st, 0.44, 0.03, 0.2, M.steel, 0, 0.55 + i * 0.25, 0.08);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = box(st, 0.18, 0.24, 0.01, mat([0xffd23f, 0x6fd3ff, 0xff8a3d][i], { roughness: 0.7 }), -0.1 + j * 0.2, 0.68 + i * 0.25, 0.13); p.rotation.x = -0.25; }
  K.stand = st;
  const dir = add(T, new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({ map: tex(256, 320, (g, w, h) => { g.fillStyle = '#10202f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd98a'; g.font = '700 26px "Space Grotesk"'; g.fillText('DIRECTORY', 20, 40); g.fillStyle = '#c9d6e3'; g.font = '700 15px "JetBrains Mono"'; for (let i = 0; i < 14; i++) g.fillText(`${38 - i * 2}  ............  ${['LAW', 'BANK', 'MEDIA', 'LABS', 'STUDIO', 'TRAVEL', 'CLINIC'][i % 7]}`, 20, 80 + i * 17); }) }), -8.97, 2.0, -9.5);
  dir.rotation.y = PI / 2; dir.castShadow = false;
  const mt = add(T, new THREE.PlaneGeometry(4.6, 2.4), M.mat, 0, 0.006, -1.4); mt.rotation.x = -PI / 2; mt.castShadow = false;
  // ---- front glass wall (z = 0), entrance canopy ----
  const FW = (K.fw = new THREE.Group()); T.add(FW);
  const xs = [-9, -7.5, -6, -4.5, -3, -1.5, 1.5, 3, 4.5, 6, 7.5, 9];
  for (const x of xs) box(FW, 0.12, 6, 0.22, M.dark, x, 3, 0);
  K.fwTop = []; for (const y of [0.05, 2.95, 5.95]) { const a = box(FW, 7.5, 0.12, 0.24, M.dark, -5.25, y, 0), b = box(FW, 7.5, 0.12, 0.24, M.dark, 5.25, y, 0); if (y > 2) K.fwTop.push(a, b); } K.fwTop.push(box(FW, 3, 0.18, 0.26, M.dark, 0, 2.95, 0)); K.fwTop.push(box(FW, 3, 0.12, 0.24, M.dark, 0, 5.95, 0));
  for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x0 === -1.5) { const p = add(FW, new THREE.PlaneGeometry(3, 2.9), M.glass, 0, 4.45, 0); p.castShadow = false; continue; }
    for (const [y0, y1] of [[0.1, 2.9], [3.0, 5.9]]) { if (x0 === 3 && y0 < 1) continue; const p = add(FW, new THREE.PlaneGeometry(x1 - x0 - 0.1, y1 - y0), M.glass, (x0 + x1) / 2, (y0 + y1) / 2, 0); p.castShadow = false; } }
  // the side door (a normal swing door, beside the revolving door in the 'rev' layout)
  K.side = swingDoor(FW, 1.4, 1); K.side.position.set(3.05, 0, 0.0); box(FW, 1.5, 0.12, 0.24, M.dark, 3.75, 2.66, 0); add(FW, new THREE.PlaneGeometry(1.4, 0.22), figTex('PUSH', '#10161e', '#ffffff'), 3.75, 1.55, -0.05).rotation.y = PI;
  // the hook's normal double doors
  const SW = (K.sw = new THREE.Group()); FW.add(SW); K.dl = swingDoor(SW, 1.2, 1); K.dl.position.set(-1.2, 0, 0); K.dr = swingDoor(SW, 1.2, -1); K.dr.position.set(1.2, 0, 0);
  for (const s of [-1, 1]) { box(SW, 0.3, 2.6, 0.02, M.glass, s * 1.35, 1.3, 0).castShadow = false; box(SW, 0.08, 2.75, 0.2, M.dark, s * 1.21, 1.37, 0); } box(SW, 3.0, 0.16, 0.22, M.dark, 0, 2.68, 0);
  // the revolving door
  K.rev = new Revolver(FW);
  // canopy over the entrance + lit sign
  const CN = (K.can = new THREE.Group()); T.add(CN); box(CN, 7.2, 0.25, 2.6, M.dark, 0.6, 3.55, 1.3); box(CN, 7.3, 0.06, 2.7, M.brass, 0.6, 3.42, 1.3); lamps(CN, [-2, -0.6, 0.8, 2.2, 3.6], [1.0, 2.0], 3.42);
  add(CN, new THREE.PlaneGeometry(3.2, 0.42), figTex('TOWER ONE', '#0e1622', '#ffd98a'), 0, 4.2, 0.13).castShadow = false;
  // ---- tower above the lobby: solid curtain wall, and the x-ray version ----
  const TS = (K.ts = new THREE.Group()); T.add(TS); const Hh = TOP - 6;
  const face = (w, x, z, ry) => { const m = M.facade.clone(); m.map = M.facade.map.clone(); m.emissiveMap = M.facade.emissiveMap.clone(); [m.map, m.emissiveMap].forEach((t) => { t.repeat.set(w / 12, Hh / 32); t.needsUpdate = true; }); const p = add(TS, new THREE.PlaneGeometry(w, Hh), m, x, 6 + Hh / 2, z); p.rotation.y = ry; p.castShadow = false; };
  face(18, 0, 0.02, 0); face(18, 0, -16.02, PI); face(16, 9.02, -8, PI / 2); face(16, -9.02, -8, -PI / 2);
  box(TS, 18.4, 0.5, 16.4, M.dark, 0, 6.1, -8); box(TS, 18.6, 1.6, 16.6, M.dark, 0, TOP + 0.8, -8); box(TS, 8, 3, 6, M.steel, -2, TOP + 3, -9); box(TS, 3, 2, 3, M.steel, 4, TOP + 2.6, -5); cyl(TS, 0.25, 0.25, 18, M.steel, 0, TOP + 10, -8, 8);
  add(TS, new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3a2a }), 0, TOP + 19.2, -8).castShadow = false;
  for (let i = 0; i < 4; i++) box(TS, 0.25, Hh, 0.6, M.dark, [-9, 9][i % 2], 6 + Hh / 2, i < 2 ? 0 : -16);
  const XR = (K.xr = new THREE.Group()); T.add(XR);
  for (const [w, d, x, z] of [[18, 0.05, 0, 0], [18, 0.05, 0, -16], [0.05, 16, 9, -8], [0.05, 16, -9, -8]]) add(XR, new THREE.BoxGeometry(w, Hh, d), M.xray, x, 6 + Hh / 2, z).castShadow = false;
  const slabG = new THREE.BoxGeometry(18, 0.3, 16), slabs = new THREE.InstancedMesh(slabG, M.slab, 39), m4 = new THREE.Matrix4(); for (let i = 0; i < 39; i++) { m4.makeTranslation(0, 6 + i * 4, -8); slabs.setMatrixAt(i, m4); } slabs.frustumCulled = false; XR.add(slabs);
  const edgeG = new THREE.EdgesGeometry(new THREE.BoxGeometry(18, Hh + 6, 16)); const ed = new THREE.LineSegments(edgeG, new THREE.LineBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.75 })); ed.position.set(0, (Hh + 6) / 2, -8); XR.add(ed);
  K.coreX = add(XR, new THREE.BoxGeometry(6.4, Hh + 6, 6), M.core, 0, (Hh + 6) / 2, -13); K.coreX.castShadow = false;
  const ce2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4, Hh + 6, 6)), new THREE.LineBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.8 })); ce2.position.set(0, (Hh + 6) / 2, -13); XR.add(ce2);
  K.cars = [0, 1, 2].map((i) => box(XR, 1.4, 2.4, 1.6, mat(0xffd9a8, { emissive: 0xffa040, emissiveIntensity: 0.5 }), -1.9 + i * 1.9, 20, -13));
  box(XR, 18.6, 1.6, 16.6, M.dark, 0, TOP + 0.8, -8);
}
function buildStreet(L) {
  const S = (K.st = new THREE.Group()); L.scene.add(S);
  const g0 = add(S, new THREE.PlaneGeometry(900, 900), M.snow, 0, -0.02, 0); g0.rotation.x = -PI / 2; g0.castShadow = false;
  const pv = add(S, new THREE.PlaneGeometry(60, 6), new THREE.MeshStandardMaterial({ map: tex(256, 64, (g, w, h) => { g.fillStyle = '#c9ced4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a9b0b8'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); } for (let k = 0; k < 140; k++) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(hash(k, 1) * w, hash(k, 2) * h, 2 + 6 * hash(k, 3), 0, 7); g.fill(); } }, [10, 1]), roughness: 0.85 }), 0, 0.005, 3); pv.rotation.x = -PI / 2; pv.castShadow = false;
  box(S, 60, 0.16, 0.3, M.kerb, 0, 0.08, 6.1);
  const rd = add(S, new THREE.PlaneGeometry(60, 8), new THREE.MeshStandardMaterial({ map: tex(512, 128, (g, w, h) => { g.fillStyle = '#353b44'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(235,240,246,0.85)'; for (let k = 0; k < 400; k++) g.fillRect(hash(k, 4) * w, hash(k, 5) * h, 3, 2); g.fillStyle = '#e9e2c0'; for (let i = 0; i < 16; i++) g.fillRect(i * 32 + 4, h / 2 - 2, 18, 4); g.fillStyle = 'rgba(20,24,30,0.7)'; for (const y of [24, 44, 84, 104]) g.fillRect(0, y, w, 7); }, [4, 1]), roughness: 0.6 }), 0, 0.003, 10.2); rd.rotation.x = -PI / 2; rd.castShadow = false;
  box(S, 60, 0.16, 0.3, M.kerb, 0, 0.08, 14.3); const pv2 = add(S, new THREE.PlaneGeometry(60, 4), M.kerb, 0, 0.004, 16.3); pv2.rotation.x = -PI / 2;
  // snow banks along the kerb, bollards, lamp posts, bin, bike rack, bus shelter
  for (let i = 0; i < 26; i++) { const b = add(S, new THREE.IcosahedronGeometry(0.5, 1), M.snow, -26 + i * 2.1 + hash(i, 1), 0.05, 5.6 + 0.2 * hash(i, 2)); b.scale.set(1.6, 0.42, 0.8); }
  for (const x of [-5, -3, 3, 5, 7]) { cyl(S, 0.1, 0.1, 0.9, M.dark, x, 0.45, 5.2, 12); add(S, new THREE.SphereGeometry(0.1, 10, 6), M.snow, x, 0.92, 5.2); }
  K.lights = [];
  for (const x of [-8, 8]) { cyl(S, 0.08, 0.12, 6, M.dark, x, 3, 5.4, 10); const arm = box(S, 0.08, 0.08, 1.4, M.dark, x, 5.95, 4.8); box(S, 0.5, 0.18, 0.7, M.dark, x, 5.85, 4.2); add(S, new THREE.BoxGeometry(0.42, 0.04, 0.6), M.lampB, x, 5.75, 4.2).castShadow = false;
    const pl = new THREE.PointLight(0xffc77a, 18, 16, 1.6); pl.position.set(x, 5.4, 4.2); S.add(pl); K.lights.push(pl); }
  cyl(S, 0.3, 0.26, 0.9, mat(0x2c4a3a), -4, 0.45, 4.8, 14); add(S, new THREE.SphereGeometry(0.31, 12, 6, 0, 7, 0, 1.3), M.snow, -4, 0.88, 4.8);
  for (let i = 0; i < 4; i++) { const r = add(S, new THREE.TorusGeometry(0.4, 0.03, 6, 16, PI), M.steel, 5.6 + i * 0.5, 0, 4.6); r.rotation.y = PI / 2; }
  const bs = new THREE.Group(); bs.position.set(-13, 0, 5.2); S.add(bs); for (const x of [-1.6, 1.6]) box(bs, 0.08, 2.4, 0.08, M.dark, x, 1.2, 0); box(bs, 3.5, 0.1, 1.4, M.dark, 0, 2.45, -0.5); add(bs, new THREE.BoxGeometry(3.4, 0.08, 1.3), M.snow, 0, 2.54, -0.5);
  box(bs, 3.2, 2.0, 0.03, M.glass, 0, 1.3, -1.1).castShadow = false; box(bs, 1.2, 1.7, 0.05, mat(0xfff0d0, { emissive: 0xffe2b0, emissiveIntensity: 0.8 }), 1.0, 1.2, -1.08);
  // buildings across the street (shopfronts + floors above) and the city around
  for (let i = 0; i < 6; i++) { const w = 9 + 4 * hash(i, 1), h = 14 + 12 * hash(i, 2), x = -30 + i * 11; const m = M.city.clone(); m.map = M.city.map.clone(); m.emissiveMap = M.city.emissiveMap.clone(); [m.map, m.emissiveMap].forEach((t) => { t.repeat.set(w / 12, h / 32); t.offset.set(hash(i, 3), 0); t.needsUpdate = true; });
    const b = add(S, new THREE.BoxGeometry(w, h, 10), m, x, h / 2, 24); add(S, new THREE.BoxGeometry(w - 0.6, 3.2, 0.1), mat(0xffe0a8, { emissive: 0xffcc80, emissiveIntensity: 0.9 }), x, 1.7, 18.96).castShadow = false; box(S, w, 0.4, 1.4, mat([0xa23a2a, 0x2f6b8f, 0x3f7a4a, 0x7a3f8a][i % 4]), x, 3.6, 18.4); add(S, new THREE.BoxGeometry(w, 0.3, 10.2), M.snow, x, h + 0.15, 24); }
  const cg = new THREE.BoxGeometry(1, 1, 1); cg.translate(0, 0.5, 0); const N = 150, ci = new THREE.InstancedMesh(cg, M.city, N), m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 400 && n < N; i++) { const a = hash(i, 7) * 2 * PI, r = 45 + 260 * hash(i, 8), x = r * Math.cos(a), z = r * Math.sin(a) - 20; if (z > 15 && Math.abs(x) < 40) continue; let h = 25 + 110 * Math.pow(hash(i, 9), 1.6); const w = 14 + 14 * hash(i, 10); if (x > -40 && z > -10) h = Math.min(h, 24);
    m4.compose(v3(x, 0, z), new THREE.Quaternion(), v3(w, h, w * (0.7 + 0.5 * hash(i, 11)))); ci.setMatrixAt(n++, m4); }
  ci.count = n; ci.frustumCulled = false; S.add(ci); K.cityI = ci;
}
// ---- snow (instanced), papers, parcels ----
function buildFx(L) {
  const N = 900; K.flake = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.028, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), N); K.flake.frustumCulled = false; K.flake.castShadow = false; L.scene.add(K.flake);
  K.papers = []; for (let i = 0; i < 26; i++) { const p = add(L.scene, new THREE.PlaneGeometry(0.21, 0.29), i % 5 === 0 ? mat([0xffd23f, 0x6fd3ff, 0xff8a3d][i % 3], { side: THREE.DoubleSide }) : M.paper); p.visible = false; K.papers.push(p); }
  K.boxes = [0, 1, 2].map((i) => { const g = new THREE.Group(); L.scene.add(g); const s = [0.5, 0.42, 0.34][i]; box(g, s, s * 0.7, s * 0.8, M.box, 0, 0, 0); box(g, s + 0.005, 0.05, s * 0.8 + 0.005, M.tape, 0, s * 0.35, 0); add(g, new THREE.PlaneGeometry(0.16, 0.1), M.paper, 0.05, 0, s * 0.4 + 0.004).castShadow = false; g.userData.s = s; return g; });
  K.hat = new THREE.Group(); L.scene.add(K.hat); cyl(K.hat, 0.2, 0.2, 0.02, mat(0x2a2a30), 0, 0, 0, 20); cyl(K.hat, 0.12, 0.13, 0.14, mat(0x2a2a30), 0, 0.07, 0, 20); cyl(K.hat, 0.131, 0.131, 0.03, mat(0x8a2a2a), 0, 0.03, 0, 20);
  K.smoke = []; for (let i = 0; i < 40; i++) { const s = add(L.scene, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x55504c, transparent: true, opacity: 0.35, depthWrite: false, roughness: 1 })); s.castShadow = false; s.visible = false; K.smoke.push(s); }
  // air particles for the x-ray (warm up the core, cold in at the bottom) and the doorway (cold rushing in)
  K.air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 700); K.air.frustumCulled = false; K.air.castShadow = false; K.air.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(700 * 3), 3); L.scene.add(K.air);
}

// ================= people =================
function scarf(f, col) { const m = mat(col, { roughness: 0.9 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.04, 8, 16), m); r.rotation.x = PI / 2; r.position.y = 0.6; f.sp.add(r); const tail = new THREE.Group(); tail.position.set(0.05, 0.58, 0.09); f.sp.add(tail); box(tail, 0.08, 0.3, 0.025, m, 0, -0.15, 0); f.tail = tail; }
function beanie(f, col) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.142, 18, 12, 0, 7, 0, 1.45), mat(col, { roughness: 0.95 })); b.position.y = 0.2; b.scale.set(0.98, 1.05, 1.02); f.hd.add(b); add(f.hd, new THREE.SphereGeometry(0.045, 10, 8), mat(0xf2f2f2), 0, 0.34, 0); }
function coat(f, col) { const g = new THREE.CylinderGeometry(0.16, 0.24, 0.5, 18, 1, true); g.translate(0, -0.12, 0); const m = new THREE.Mesh(g, mat(col, { roughness: 0.85, side: THREE.DoubleSide })); m.scale.z = 0.75; f.sp.add(m); }
function buildPeople(L) {
  const P = (n, seed) => { const f = new Fig(L.scene, seed); f.r.visible = false; K[n] = f; return f; };
  P('A', 3401); P('B', 3417); P('C', 3433); P('D', 3452); P('E', 3468); P('G', 3486); P('F', 3503); P('H', 3521); P('I', 3540); P('J', 3557);
  scarf(K.G, 0xc0392b); beanie(K.G, 0x2f6b8f); coat(K.G, 0x3a4652); scarf(K.B, 0xf2b633); coat(K.B, 0x7a3f5a); coat(K.C, 0x2b2f38); scarf(K.F, 0x3f9b6c); coat(K.F, 0x5a4636); beanie(K.H, 0xd35a3a); coat(K.H, 0x26425f); scarf(K.I, 0x7b56a8); coat(K.J, 0x6d5a45); beanie(K.J, 0x444444);
  // courier: hi-vis vest
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.34, 16, 1, true), mat(0xd8f03a, { roughness: 0.7, side: THREE.DoubleSide })); v.position.y = 0.3; v.scale.z = 0.78; K.A.sp.add(v);
  for (const y of [0.22, 0.34]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.176 + (y - 0.22) * 0.05, 0.18, 0.025, 16, 1, true), mat(0xd9dde0, { roughness: 0.3, side: THREE.DoubleSide })); s.position.y = y; s.scale.z = 0.79; K.A.sp.add(s); }
}
const PEOPLE = () => ['A', 'B', 'C', 'D', 'E', 'G', 'F', 'H', 'I', 'J'].map((k) => K[k]);
function hidePeople() { PEOPLE().forEach((f) => { f.r.visible = false; f.r.rotation.set(0, 0, 0); }); K.papers.forEach((p) => (p.visible = false)); K.boxes.forEach((b) => (b.visible = false)); K.hat.visible = false; K.smoke.forEach((s) => (s.visible = false)); }
function at(f, x, z, yaw) { f.r.visible = true; f.r.position.set(x, 0, z); f.r.rotation.set(0, yaw, 0); }
function walk(f, x0, z0, x1, z1, u, ph0 = 0) { const x = lerp(x0, x1, u), z = lerp(z0, z1, u); at(f, x, z, Math.atan2(x1 - x0, z1 - z0)); f.pose('walk', ph0 + Math.hypot(x - x0, z - z0) * 4.4); if (f.tail) f.tail.rotation.x = -0.4; }
function idle(f, t, i = 0) { f.pose('walk', 0); f.b.position.y = 0.01 * Math.sin(t * 2 + i); f.hd.rotation.y = 0.15 * Math.sin(t * 0.7 + i); f.ar.forEach((a) => { a.s.rotation.x = -0.08; a.e.rotation.x = -0.2; }); }
function recoil(f, u, t) { const e = ease(u); f.pose('walk', 0); f.b.rotation.x = -0.18 * e; f.sp.rotation.x = -0.32 * e; f.hd.rotation.x = -0.55 * e * (1 - 0.3 * clamp(u - 1)); f.hd.rotation.y = 0.25 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(lerp(-1.0, -2.75, e), 0, (k ? -1 : 1) * 0.25); a.e.rotation.x = lerp(-0.5, -2.2, e) + 0.1 * Math.sin(t * 20 + k) * e; }); f.lg[0].h.rotation.x = 0.45 * e; f.lg[0].k.rotation.x = 0.3 * e; f.expr(e); }
function cover(f, u, t) { const e = ease(u); f.pose('walk', 0); f.sp.rotation.x = 0.35 * e; f.b.rotation.x = 0.1 * e; f.sp.rotation.y = 0.5 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(-2.5 * e, 0, (k ? -1 : 1) * 0.15); a.e.rotation.x = -2.3 * e + 0.08 * Math.sin(t * 17 + k); }); f.hd.rotation.x = 0.4 * e; f.expr(e); }
function brace(f, u, t, lean = 0.35) { const e = ease(u); f.pose('walk', 0); f.b.rotation.x = lean * e; f.lg[0].h.rotation.x = -0.6 * e; f.lg[0].k.rotation.x = 0.5 * e; f.lg[1].h.rotation.x = 0.35 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(-1.45 * e - 0.05 * Math.sin(t * 23 + k), 0, (k ? -1 : 1) * 0.12); a.e.rotation.x = -0.25 * e; }); f.hd.rotation.x = -0.25 * e; f.expr(0.75 * e); if (f.tail) f.tail.rotation.set(-1.2 - 0.3 * Math.sin(t * 19), 0, 0.4 * Math.sin(t * 13)); }
function carry(f) { f.ar.forEach((a, k) => { a.s.rotation.set(-1.15, 0, (k ? -1 : 1) * 0.2); a.e.rotation.x = -1.0; }); }
// a person walking through the revolving door: straight in, round the drum with the wings (radius 0.9), straight out. Door turns at OM rad/s (th = OM*T + TH0)
const OM = 0.55;
const thAt = (T) => OM * T;
function through(f, T, tin, out = false, ph = 0) {  // tin = time the compartment faces the street (compartment centre at +z); out=true walks the other way
  const ang0 = -PI / 2;  // +z in the (cos a, -sin a) convention
  const dur = PI / OM, u = T - tin, v = 1.0; let x, z, yaw;
  if (u < 0) { x = 0; z = 0.9 - u * v; yaw = PI; }
  else if (u < dur) { const a = ang0 + OM * u, r = 0.88; x = r * Math.cos(a); z = -r * Math.sin(a); yaw = Math.atan2(-Math.sin(a), -Math.cos(a)); }
  else { x = 0; z = -0.9 - (u - dur) * v; yaw = PI; }
  if (out) { z = -z; x = -x; yaw += PI; }
  at(f, x, z, yaw); f.pose('walk', ph + T * 4.4 * v * 0.75); if (f.tail) f.tail.rotation.x = -0.3;
}
// ================= particles =================
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function snow(T, o = {}) { K.snowArgs = [T, o]; K.flake.visible = true; }
function doSnow() { if (!K.snowArgs) return; const [T, o] = K.snowArgs; K.snowArgs = null; const C = LL.camera.position; const F = K.flake, N = 900, gale = o.gale ?? 0, c = o.c ?? v3(0, 0, 5), R = o.R ?? 16, H = o.H ?? 9, sz = o.size ?? 1, gx = o.gx ?? 0;
  for (let i = 0; i < N; i++) { let x, y, z;
    if (gale > 0 && i < 520) { const s = (hash(i, 1) + T * 0.45 * (0.7 + 0.6 * hash(i, 2))) % 1; const P0 = v3(-6 + 12 * hash(i, 3), 0.3 + 4 * hash(i, 4), 10), P1 = v3(gx + (hash(i, 3) - 0.5) * (o.gw ?? 2.2), 0.25 + 2.2 * hash(i, 4), 0.0), P2 = v3((hash(i, 3) - 0.5) * 11, 0.15 + 2.6 * hash(i, 5), -9);
      const q = s < 0.5 ? P0.lerp(P1, s * 2) : P1.lerp(P2, (s - 0.5) * 2); x = q.x + 0.15 * Math.sin(T * 9 + i); y = q.y + 0.1 * Math.sin(T * 7 + i * 3); z = q.z; }
    else { x = c.x - R + 2 * R * hash(i, 6); z = c.z - R * 0.6 + 1.2 * R * hash(i, 7); if (o.outside !== false && z < 0.25) z = 0.25 + (0.25 - z) * 0.5 + hash(i, 9) * 3; y = H - (((T * 0.9 * (0.6 + 0.6 * hash(i, 8)) + H * hash(i, 5)) % H)); x += 0.3 * Math.sin(T * 0.8 + i) + gale * 2.5 * ((T * 1.7 + hash(i, 2) * 5) % 5);  }
    _p.set(x, y + (o.y0 ?? 0), z); const dc = _p.distanceTo(C); _m.compose(_p, _q.identity(), _s.setScalar(dc < 2.2 ? 0 : sz * (0.7 + 0.6 * hash(i, 4)) * Math.min(1, (dc - 2.2) / 1.5) * (o.far ? clamp(dc / 90, 0.1, 1) : 1))); F.setMatrixAt(i, _m); }
  F.instanceMatrix.needsUpdate = true; F.visible = true; }
const WARM = new THREE.Color(0xff9a3a), COLD = new THREE.Color(0x5fc8ff);
// x-ray air: warm rises up the core and leaks out at the top; cold sucked in at the bottom. k = speed (pull), sz = particle size
function airX(T, k = 1, sz = 1.4, show = { warm: 1, leak: 1, cold: 1 }) { const A = K.air; let n = 0; const Hh = TOP - 2;
  for (let i = 0; i < 700; i++) { let p, col, s = sz;
    if (i < 300) { if (!show.warm) continue; const y = ((hash(i, 1) * Hh + T * 9 * k) % Hh) + 1; p = v3(-2.8 + 5.6 * hash(i, 2), y, -15.6 + 5.2 * hash(i, 3)); col = WARM; }
    else if (i < 420) { if (!show.leak) continue; const u = (hash(i, 1) + T * 0.35 * k) % 1, side = i % 3, y = TOP - 3 - 22 * hash(i, 4); const st = v3(-2 + 4 * hash(i, 2), y, -13);
      const en = side === 0 ? v3(-9 - 14 * u, y + 4 * u, -13 + 6 * (hash(i, 5) - 0.5)) : side === 1 ? v3(9 + 14 * u, y + 4 * u, -13 + 6 * (hash(i, 5) - 0.5)) : v3(-6 + 12 * hash(i, 5), y + 4 * u, 0 + 14 * u); p = u < 0.4 ? st.lerp(en.clone().setX(clamp(en.x, -8.8, 8.8)).setZ(clamp(en.z, -15.8, -0.2)), u / 0.4) : en; col = WARM; s = sz * (1 - 0.6 * clamp((u - 0.4) / 0.6)); }
    else { if (!show.cold) continue; const u = (hash(i, 1) + T * 0.32 * k) % 1, gx = (hash(i, 2) - 0.5) * 2.4; const P0 = v3(-16 + 32 * hash(i, 3), 0.6 + 3.5 * hash(i, 4), 26), P1 = v3(gx, 0.4 + 2 * hash(i, 4), 0.2), P2 = v3(-2.5 + 5 * hash(i, 5), 2.5, -11.5), P3 = v3(-2.5 + 5 * hash(i, 5), 14, -13);
      p = u < 0.45 ? P0.lerp(P1, u / 0.45) : u < 0.8 ? P1.lerp(P2, (u - 0.45) / 0.35) : P2.lerp(P3, (u - 0.8) / 0.2); col = COLD; }
    _m.compose(p, _q.identity(), _s.setScalar(s)); A.setMatrixAt(n, _m); A.setColorAt(n, col); n++; }
  A.count = n; A.instanceMatrix.needsUpdate = true; A.instanceColor.needsUpdate = true; A.visible = true; }
// cold air through an opening at x in [x0, x1] (z = 0), streaming into the lobby; k = rate
function airDoor(...a) { K.airArgs = a; }
function doAir() { if (!K.airArgs) return; const [T, x0, x1, k = 1, sz = 0.07, n0 = 400] = K.airArgs; K.airArgs = null; const A = K.air; let n = 0;
  for (let i = 0; i < n0; i++) { const u = (hash(i, 1) + T * 0.6 * k * (0.7 + 0.6 * hash(i, 6))) % 1, gx = lerp(x0, x1, hash(i, 2)); const P0 = v3(gx + (hash(i, 3) - 0.5) * 5, 0.3 + 2.4 * hash(i, 4), 7), P1 = v3(gx, 0.2 + 2.3 * hash(i, 4), 0), P2 = v3(gx + (hash(i, 5) - 0.5) * 9, 0.2 + 2.6 * hash(i, 4), -7);
    const p = u < 0.5 ? P0.lerp(P1, u * 2) : P1.lerp(P2, (u - 0.5) * 2); const dc = p.distanceTo(LL.camera.position); _m.compose(p, _q.identity(), _s.setScalar(sz * (0.6 + 0.8 * hash(i, 7)) * clamp((dc - 1.2) / 2))); A.setMatrixAt(n, _m); A.setColorAt(n, COLD); n++; }
  A.count = n; A.instanceMatrix.needsUpdate = true; A.instanceColor.needsUpdate = true; A.visible = true; }

// ================= setup + modes =================
export function setup(L) {
  LL = L; mats(); L.sky('#071226', '#1d2f4a', 60, 420); L.lights(v3(-0.45, 1, 0.6), 30); L.camera.far = 1500;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.bias = -0.0004; K.sun.shadow.normalBias = 0.03;
  K.in = [v3(-4, 5.2, -6), v3(4, 5.2, -6), v3(0, 5.2, -12), v3(0, 3.0, -1.5)].map((p, i) => { const l = new THREE.PointLight(0xffd9a0, i === 3 ? 10 : 22, 16, 1.4); l.position.copy(p); L.scene.add(l); return l; });
  K.bg = { night: grad('#071226', '#1d2f4a'), x: grad('#040b18', '#15253c'), fire: grad('#1a0606', '#3a0f0a'), dusk: grad('#0b1a33', '#2c4466') };
  buildTower(L); buildStreet(L); buildFx(L); buildPeople(L);
}
// m: hook | calm | bright | street | xray | tower | fire | plan
function mode(L, m, o = {}) {
  const S = L.scene; hidePeople(); K.air.visible = false; K.flake.visible = false; near(o.near ?? 0.05);
  S.background = K.bg[m === 'xray' ? 'x' : m === 'fire' ? 'fire' : m === 'bright' ? 'dusk' : 'night'];
  S.fog.color.set(m === 'fire' ? 0x2a0b08 : m === 'xray' ? 0x0a1426 : 0x1d2f4a); S.fog.near = m === 'xray' || m === 'tower' ? 160 : 40; S.fog.far = m === 'xray' || m === 'tower' ? 900 : 260;
  const I = { hook: [0.55, 0.5, 20], calm: [0.6, 0.5, 22], bright: [1.5, 1.0, 48], street: [0.6, 0.55, 22], xray: [0.7, 0.6, 0], tower: [0.6, 0.6, 22], fire: [0.35, 0.25, 9], plan: [1.0, 0.9, 30] }[m];
  K.hemi.intensity = I[0]; K.hemi.color.set(m === 'fire' ? 0xff7a60 : 0xb9cce8); K.hemi.groundColor.set(0x3a3530); K.sun.intensity = I[1]; K.sun.color.set(m === 'fire' ? 0xff6a50 : 0xcfe0ff);
  K.in.forEach((l, i) => { l.intensity = i === 3 ? I[2] * 0.45 : I[2]; l.color.set(m === 'fire' ? 0xff4a3a : 0xffd9a0); }); K.lights.forEach((l) => (l.intensity = m === 'xray' ? 0 : 18));
  const base = o.sunAt ?? v3(0, 0, 0); K.sun.target.position.copy(base); K.sun.position.copy(base).add(v3(-14, 30, 18));
  const sc = K.sun.shadow.camera, bx = o.box ?? 22; if (sc.right !== bx) { sc.left = -bx; sc.right = bx; sc.top = bx; sc.bottom = -bx; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix(); }
  const x = m === 'xray'; K.ts.visible = !x; K.xr.visible = x; K.cityI.visible = true; M.city.emissiveIntensity = x ? 0.22 : 0.45; M.facade.emissiveIntensity = 0.55;
  const swing = o.swing ?? m === 'hook'; K.sw.visible = swing; K.rev.g.visible = !swing; K.rev.set(o.th ?? 0, o.fold ?? 0); K.dl.rotation.y = 0; K.dr.rotation.y = 0; K.side.rotation.y = 0; K.rev.top.visible = true; K.cl.visible = true; K.can.visible = true; K.fwTop.forEach((b) => (b.visible = true));
  K.cars.forEach((c, i) => (c.position.y = 3 + ((i * 47 + (o.T ?? 0) * 3) % 140)));
}

// ================= 2D helpers =================
const pt = (L, p) => L.project(p);
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function fadeIn(L, t, d = 0.14) { if (t < d) { L.ctx.fillStyle = `rgba(4,6,10,${1 - t / d})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function ring(L, p, r, col, a, w = 8) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function tick(L, x, y, a, col = '#5fe08a', s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 22 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y); c.lineTo(x - 12 * s, y + 40 * s); c.lineTo(x + 60 * s, y - 50 * s); c.stroke(); c.restore(); }
function cross(L, x, y, a, s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ff4b3a'; c.lineWidth = 22 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y - 50 * s); c.lineTo(x + 50 * s, y + 50 * s); c.moveTo(x + 50 * s, y - 50 * s); c.lineTo(x - 50 * s, y + 50 * s); c.stroke(); c.restore(); }
function tint(L, col, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.globalAlpha = a; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function impact(L, p, u, g = 1) { if (u < 0 || u > 0.3) return; const q = pt(L, p); if (!q) return; const c = L.ctx, k = u / 0.3; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 10 * g; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2, r0 = 30 + 130 * k, r1 = r0 + 55 * g * (1 - k * 0.5); c.beginPath(); c.moveTo(q[0] + Math.cos(a) * r0, q[1] + Math.sin(a) * r0); c.lineTo(q[0] + Math.cos(a) * r1, q[1] + Math.sin(a) * r1); c.stroke(); } c.restore(); }
// gale streaks: 2D white lines rushing from (x0,y0) direction
function gust(L, T, a = 1, dir = [1, 0.15], n = 26, seed = 0) { if (a <= 0) return; const c = L.ctx; c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = (hash(i, 1 + seed) + T * (1.1 + 0.8 * hash(i, 2))) % 1, y = 200 + 1100 * hash(i, 3), len = 120 + 220 * hash(i, 4), x = -300 + 1700 * u; c.globalAlpha = a * 0.5 * Math.sin(PI * u); c.strokeStyle = '#ffffff'; c.lineWidth = 3 + 5 * hash(i, 5);
    c.beginPath(); c.moveTo(dir[0] > 0 ? x : 1080 - x, y + dir[1] * x * 0.3); c.lineTo((dir[0] > 0 ? x : 1080 - x) - dir[0] * len, y + dir[1] * (x - len) * 0.3); c.stroke(); } c.restore(); }
function glint(L, p, t, a = 1, s = 1) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx, k = 0.5 + 0.5 * Math.sin(t * 9 + p.x * 3); c.save(); c.globalAlpha = a * k; c.fillStyle = '#fff6d8'; c.translate(q[0], q[1]); c.rotate(t * 1.5); c.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 * s : 34 * s * k; c.lineTo(r * Math.cos((i * PI) / 4), r * Math.sin((i * PI) / 4)); } c.closePath(); c.fill(); c.restore(); }
function card(L, a, head, big, sub, o = {}) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(540, (o.y ?? 640) + 30 * (1 - a)); c.rotate(o.rot ?? -0.025); c.fillStyle = o.bg ?? '#fbf7ee'; c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 30; c.fillRect(-380, -270, 760, 540); c.shadowColor = 'transparent';
  c.fillStyle = o.ink ?? '#1b2a3a'; c.textAlign = 'center'; c.font = '800 30px "JetBrains Mono"'; head.forEach((s, i) => c.fillText(s, 0, -190 + i * 42)); c.font = '800 48px "JetBrains Mono"'; big.forEach((s, i) => c.fillText(s, 0, -30 + i * 64)); c.fillStyle = o.sub ?? '#7a8591'; c.font = '700 27px "JetBrains Mono"'; (sub || []).forEach((s, i) => c.fillText(s, 0, 170 + i * 38)); if (o.draw) o.draw(c); c.restore(); }
// patent-style plan drawing of the door (drawn into the card)
function patent(c, u) { c.save(); c.translate(0, 30); c.strokeStyle = '#2a3340'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 120, -PI / 4 + PI, PI / 4 + PI); c.stroke(); c.beginPath(); c.arc(0, 0, 120, -PI / 4, PI / 4); c.stroke();
  for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2 + u; c.beginPath(); c.moveTo(0, 0); c.lineTo(118 * Math.cos(a), 118 * Math.sin(a)); c.stroke(); } c.beginPath(); c.arc(0, 0, 8, 0, 7); c.stroke(); c.setLineDash([8, 8]); c.beginPath(); c.moveTo(-200, -150); c.lineTo(-200, 150); c.moveTo(200, -150); c.lineTo(200, 150); c.stroke(); c.restore(); }
function bigTag(L, s, y, col, a, size = 120) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.font = `${size}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.12; c.strokeStyle = 'rgba(6,10,16,0.95)'; c.strokeText(s, 540, y); c.fillStyle = col; c.fillText(s, 540, y); c.restore(); }
function arrow3(L, a, b, col, al = 1, w = 12) { const p = pt(L, a), q = pt(L, b); if (p && q && al > 0) { L.ctx.save(); L.ctx.shadowColor = 'rgba(0,0,0,0.5)'; L.ctx.shadowBlur = 8; L.arrow(p[0], p[1], q[0], q[1], col, al, w); L.ctx.restore(); } }
function meter(L, v, a, lab, line, lineLab) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,14,20,0.82)'; c.beginPath(); c.roundRect(130, 230, 820, 170, 22); c.fill(); c.fillStyle = '#2a3340'; c.fillRect(170, 320, 740, 34);
  const g = c.createLinearGradient(170, 0, 910, 0); g.addColorStop(0, '#5fe08a'); g.addColorStop(0.55, '#ffd23f'); g.addColorStop(1, '#ff4b3a'); c.fillStyle = g; c.fillRect(170, 320, 740 * clamp(v), 34);
  if (line != null) { const x = 170 + 740 * line; c.fillStyle = '#ffffff'; c.fillRect(x - 3, 300, 6, 74); c.font = '800 24px "JetBrains Mono"'; c.textAlign = 'center'; c.fillText(lineLab, x, 392); } c.restore(); L.text(lab, 540, 290, 34, '#ffffff', a, 'center', 'JetBrains Mono', 5); }
function thermo(L, v, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,14,20,0.82)'; c.beginPath(); c.roundRect(850, 470, 140, 520, 22); c.fill(); c.fillStyle = '#2a3340'; c.fillRect(905, 510, 30, 380); c.beginPath(); c.arc(920, 920, 36, 0, 7); c.fill();
  c.fillStyle = '#5fc8ff'; const h = 380 * clamp(v); c.fillRect(909, 890 - h, 22, h + 10); c.beginPath(); c.arc(920, 920, 28, 0, 7); c.fill(); c.font = '800 26px "JetBrains Mono"'; c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.fillText('COLD', 920, 975); c.restore(); }

// ================= THE HOOK (pre-drop, bars 0-3): imagine this tower with normal doors on a freezing day =================
const TH = 0.3, TB = 3 * BAR - 0.08;   // door hits the parcels; cut to black
const S = [];
const shk = (T) => (T > TH ? Math.exp(-(T - TH) * 6) * 0.05 : 0);
// left door: open outward at frame 0, the pressure slams it shut onto the courier's parcels at TH; right door: G pushes it open a crack, the gale shoves it back
const dlA = (T) => (T < TH ? lerp(-1.35, -0.5, Math.pow(T / TH, 2)) : -0.5 + 0.38 * (1 - Math.exp(-(T - TH) * 5)) + 0.03 * Math.sin(T * 30) * Math.exp(-(T - TH) * 3));
const drA = (T) => 0.32 + 0.18 * Math.sin(T * 2.3) + 0.05 * Math.sin(T * 17);
const BOX0 = [v3(-0.42, 1.12, 0.12), v3(-0.44, 1.48, 0.14), v3(-0.4, 1.77, 0.12)];
function hookLobby(T) {
  K.dl.rotation.y = dlA(T); K.dr.rotation.y = drA(T);
  // courier: stepping in through the left door with three parcels; door hits the parcels at TH, they fly, he staggers in and back
  const A = K.A, u = clamp((T - TH) / 0.9);
  at(A, lerp(-0.55, -0.15, ease(u)) + 0.04 * Math.sin(T * 9) * u, T < TH ? 0.55 - T * 0.5 : lerp(0.4, -0.85, ease(u)), PI + 0.35 * ease(u));
  if (T < TH) { A.pose('walk', T * 5); carry(A); A.expr(0.1); } else { recoil(A, clamp((T - TH) / 0.35), T); A.ar.forEach((a, k) => { a.s.rotation.x = lerp(-1.15, -2.6, clamp((T - TH) / 0.3)); }); }
  A.r.updateMatrixWorld(true);
  K.boxes.forEach((b, i) => { b.visible = true; const s = b.userData.s; const p0 = A.r.localToWorld(v3(0, BOX0[i].y, 0.42)); if (T < TH) { b.position.copy(p0); b.rotation.set(0, A.r.rotation.y, 0); return; }
    const d = T - TH;
    const vx = 1.6 + 0.7 * i, vy = 1.4 + 0.9 * i, vz = -1.8 - 0.8 * i; let y = BOX0[i].y + vy * d - 4.9 * d * d, x = -0.55 + vx * d, z = -0.02 + vz * d; const tl = (vy + Math.sqrt(vy * vy + 19.6 * (BOX0[i].y - s * 0.35))) / 9.8;
    if (d > tl) { x = -0.55 + vx * tl + 0.4 * vx * (1 - Math.exp(-(d - tl) * 3)) * 0.3; z = -0.02 + vz * tl + 0.4 * vz * (1 - Math.exp(-(d - tl) * 3)) * 0.3; y = s * 0.35; }
    b.position.set(x, y, z); const sp = Math.min(d, tl); b.rotation.set(sp * (4 + i * 2), sp * (2 + i), sp * (3 - i)); if (d > tl) { b.rotation.x = Math.round(b.rotation.x / (PI / 2)) * (PI / 2); b.rotation.z = Math.round(b.rotation.z / (PI / 2)) * (PI / 2); } });
  // G pushes the right door to get out, the gale shoves it back; scarf whipping
  const G = K.G; at(G, 0.55, -0.45, 0.15); brace(G, 1, T, 0.4);
  // B walks towards the door past the leaflet stand; a leaflet slaps into her face at ~0.75 s, she turns away
  const B = K.B; const ub = clamp((T - 0.75) / 0.3); at(B, -1.85, lerp(-2.9, -2.6, clamp(T / 0.7)), lerp(0.2, 2.6, ease(ub))); if (T < 0.75) { B.pose('walk', T * 5); B.expr(0.2); } else cover(B, ub, T);
  // C walking in from the left; the gale takes his hat at 0.55 s, he grabs after it
  const C = K.C; const uc = clamp((T - 0.55) / 0.3); at(C, lerp(-4.4, -3.9, clamp(T / 0.6)), -4.3, lerp(0.9, 0.3, ease(uc))); if (T < 0.55) { C.pose('walk', T * 5); } else { recoil(C, uc * 0.7, T); C.ar[1].s.rotation.set(-2.9, 0, -0.4); C.ar[1].e.rotation.x = -0.3; }
  C.r.updateMatrixWorld(true); const hp = C.hd.localToWorld(v3(0, 0.29, 0)); K.hat.visible = true; if (T < 0.55) { K.hat.position.copy(hp); K.hat.rotation.set(0, C.r.rotation.y, 0); } else { const d = T - 0.55; K.hat.position.set(hp.x - 0.9 * d, Math.max(0.03, hp.y + 1.2 * d - 2.2 * d * d), hp.z - 2.4 * d); K.hat.rotation.set(d * 5, d * 2, d * 7); if (K.hat.position.y <= 0.031) K.hat.rotation.set(0.1, d, 0); }
  // receptionist: papers off the desk, arms up; E near the lifts shields her face; F hugs a column
  const D = K.D; at(D, -5, -7.35, 0.2); recoil(D, clamp((T - 0.5) / 0.4), T); const E = K.E; at(E, 1.6, -7.4, PI * 0.85); cover(E, clamp((T - 0.9) / 0.4), T);
  const F = K.F; at(F, 4.4, -3.8, -2.3); brace(F, clamp((T - 0.4) / 0.4), T, -0.15);
  // leaflets and desk papers in the gale (some already flying at frame 0)
  K.papers.forEach((p, i) => { p.visible = true; const t0 = -1.2 + i * 0.16, d = T - t0; const fromDesk = i % 3 === 2; const s0 = fromDesk ? v3(-4.6 + 0.8 * hash(i, 1), 1.15, -6.5) : v3(-2.5 + 0.3 * hash(i, 1), 0.7 + 0.5 * hash(i, 2), -1.5);
    if (d < 0) { p.position.copy(s0); p.rotation.set(-PI / 2, 0, hash(i, 3)); p.visible = fromDesk; return; }
    const vx = (hash(i, 4) - 0.5) * 2.2 + (fromDesk ? -0.6 : 0.4), vz = fromDesk ? -1.2 - hash(i, 5) : -2.4 - 1.6 * hash(i, 5), vy = 1.6 + 1.2 * hash(i, 6); const y = s0.y + vy * d - 0.9 * d * d + 0.25 * Math.sin(d * 5 + i);
    p.position.set(s0.x + vx * d + 0.3 * Math.sin(d * 3 + i), Math.max(0.01, y), Math.max(-15.5, s0.z + vz * d)); p.rotation.set(d * (3 + 4 * hash(i, 7)), d * (2 + 3 * hash(i, 8)), d * 5 * hash(i, 9)); if (y <= 0.01) p.rotation.set(-PI / 2, 0, i); });
  // the one that hits B: from the stand into her face at 0.75 s, stays a moment, then drops
  { const p = K.papers[0]; B.r.updateMatrixWorld(true); const face = B.hd.localToWorld(v3(0, 0.17, 0.16)), s0 = v3(-2.5, 1.0, -1.45); const u = clamp((T - 0.4) / 0.35);
    if (T < 1.25) { p.position.copy(s0.clone().lerp(face, ease(u))).add(v3(0, 0.2 * Math.sin(PI * u), 0)); p.rotation.set(0, B.r.rotation.y, 0.3 + u * 2.5); if (T < 0.4) p.rotation.set(-0.4, 0.5, 0.2); } else { const d = T - 1.25; p.position.set(face.x - 0.3 * d, Math.max(0.01, face.y - 2.5 * d * d), face.z - 0.8 * d); p.rotation.set(d * 4, d * 2, d * 3); } }
}
// b00: inside, looking at the doors: the left door slams onto the courier's parcels at 0.3 s; B gets a leaflet in the face; G strains at the right door
S[0] = (L, t) => { const T = t; mode(L, 'hook', { T }); hookLobby(T); snow(T, { gale: 1, gx: -0.4, gw: 1.6 }); const s = shk(T), j = v3(s * Math.sin(T * 61), s * Math.sin(T * 47), 0); const k = ease(t / BAR);
  cam(L, v3(lerp(2.3, 2.0, k), lerp(1.6, 1.55, k), lerp(-4.6, -4.2, k)).add(j), v3(-0.75, 1.15, -0.4), 50);
  return () => { gust(L, T, 0.85, [-1, 0.1]); impact(L, v3(-0.5, 1.45, 0.25), T - TH, 1.2); if (T >= TH) flash(L, T - TH, 0.22); impact(L, v3(-1.85, 1.62, -2.4), T - 0.75, 0.6); }; };
// b01: wide from high in the corner: the whole lobby in the gale, parcels on the floor, leaflets everywhere
S[1] = (L, t) => { const T = BAR + t; mode(L, 'hook', { T }); hookLobby(T); snow(T, { gale: 1, gx: -0.4, gw: 1.6 }); const k = ease(t / BAR);
  cam(L, v3(lerp(6.6, 6.2, k), lerp(4.6, 4.3, k), lerp(-12.0, -11.4, k)), v3(-1.4, 0.6, -2.4), 52); return () => { gust(L, T, 0.7, [-1, 0.25], 30, 3); }; };
// b02: outside, through the glass: G leans into the right door and the gale shoves it back; snow pours past us into the gap; black
S[2] = (L, t) => { const T = 2 * BAR + t; mode(L, 'hook', { T }); hookLobby(T); snow(T, { gale: 1, gx: 0.9, gw: 0.8 }); const k = ease(t / BAR);
  cam(L, v3(lerp(1.9, 1.7, k), lerp(1.55, 1.5, k), lerp(3.4, 3.0, k)), v3(0.55, 1.25, -0.4), 46); return () => { gust(L, T, 0.8, [1, -0.1], 26, 7); cutBlack(L, T, TB - 0.1, TB - 0.02); }; };
// b03: calm. The same lobby with a revolving door: it turns, people stroll through, snow falls quietly. "This one never opens."
const SLOT = PI / (2 * OM), tinFor = (T, k) => SLOT * (4 * Math.floor((T + 3 - k * SLOT) / (4 * SLOT)) + k);
function calmPeople(T) { through(K.H, T, tinFor(T, 0)); through(K.I, T, tinFor(T, 2), false, 1.3); through(K.J, T, tinFor(T, 1), true, 2.1); at(K.D, -5, -7.35, 0); idle(K.D, T); K.D.ar.forEach((a) => { a.s.rotation.x = -0.7; a.e.rotation.x = -0.9; });
  walk(K.E, -7.5, -4.6, 6.5, -5.2, clamp((T - 3 * BAR + 2) / 14)); }
S[3] = (L, t) => { const T = 3 * BAR + t; mode(L, 'calm', { th: thAt(T), T }); calmPeople(T); snow(T, {}); const k = ease(t / BAR);
  cam(L, v3(lerp(3.4, 2.4, k), lerp(1.65, 1.55, k), lerp(7.6, 5.8, k)), v3(0, 1.3, 0), 46); return () => { fadeIn(L, t); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= DROP: the quiz =================
const T0 = (i, t) => i * BAR + t;
// b04-b05: GUESS 1: the brass door gleaming under the canopy (bright), camera circling
function goldDoor(L, i, t) { const T = T0(i, t); mode(L, 'bright', { th: thAt(T), T }); calmPeople(T); snow(T, {}); const u = (T - 4 * BAR) / (3 * BAR), a = 2.7 + 0.35 * u; cam(L, v3(4.2 * Math.sin(a), lerp(0.55, 0.9, u), 4.2 * Math.cos(a)), v3(0, 1.75, 0), 52); return T; }
const wingPts = () => K.rev.w.map((p) => p.localToWorld(v3(1.38, 2.3, 0)));
S[4] = (L, t) => { const T = goldDoor(L, 4, t); return () => { flash(L, t, 0.55); K.rev.g.updateMatrixWorld(true); wingPts().forEach((p, i) => glint(L, p, T + i, seg(t, 0.2, 0.5))); label(L, 'GUESS 1', 540, 300, seg(t, 0.55, 0.75), '#ffd23f', 56); }; };
S[5] = (L, t) => { const T = goldDoor(L, 5, t); return () => { K.rev.g.updateMatrixWorld(true); wingPts().forEach((p, i) => glint(L, p, T + i, 1 - seg(t, 0.3, 0.5))); label(L, 'GUESS 1', 540, 300, 1, '#ffd23f', 56); bigTag(L, 'FANCY?', 560, '#ffd23f', 1 - seg(t, 0.35, 0.45), 140);
  L.stamp('NOPE', 540, 600, '#ff4b3a', seg(t, 0.43, 0.6), 120, -0.08); }; };
// b06-b07: the 1888 patent: a 'storm-door structure' (card over the door from above)
function planCam(L, i, t, o = {}) { const T = T0(i, t); mode(L, o.mode ?? 'plan', { th: thAt(T), T, fold: o.fold ?? 0, swing: false }); if (!o.empty) calmPeople(T); cam(L, v3(0, o.h ?? 7.2, 0.01), v3(0, 0, 0), o.fov ?? 40); K.rev.top.visible = false; K.ts.visible = false; K.cl.visible = false; K.can.visible = false; K.fwTop.forEach((b) => (b.visible = false)); return T; }
const patCard = (L, a, t) => card(L, a, ['U.S. PATENT No. 387,571', 'T. VAN KANNEL · 7 AUG 1888'], ['', '', '"STORM-DOOR', ' STRUCTURE"'], [], { draw: (c) => { patent(c, t * 0.4); }, y: 660 });
S[6] = (L, t) => { const T = goldDoor(L, 6, t); return () => { tint(L, '#3a4a60', 0.5); patCard(L, seg(t, 0, 0.25), T); L.stamp('STORM DOOR', 540, 1060, '#ffd23f', seg(t, 1.0, 1.2), 70, -0.05); src(L, 'US patent 387,571 (1888) · Wikipedia · WBEZ Curious City'); }; };
// b07: out on the street: snow streaming sideways; GUESS 2: the wind?
function streetWind(L, i, t, o = {}) { const T = T0(i, t); mode(L, 'street', { th: thAt(T), T }); calmPeople(T); snow(T, { gale: 0.25, c: v3(0, 0, 8) });
  const u = (T - 7 * BAR) / (2 * BAR); walk(K.F, 1.0, 3.7, -5.5, 3.9, u * 0.55); K.F.b.rotation.x = 0.3; K.F.ar[0].s.rotation.set(-2.7, 0, 0.2); K.F.ar[0].e.rotation.x = -1.9; K.F.expr(0.5); if (K.F.tail) K.F.tail.rotation.set(-1.2, 0, 0.7 * Math.sin(T * 12));
  walk(K.G, 3.0, 3.1, -3.0, 3.3, u * 0.5, 1); K.G.b.rotation.x = 0.3; K.G.expr(0.4); if (K.G.tail) K.G.tail.rotation.set(-1.3, 0, 0.6 * Math.sin(T * 11));
  return T; }
S[7] = (L, t) => { const T = streetWind(L, 7, t); const k = ease(t / BAR); cam(L, v3(lerp(-12.5, -12, k), 1.5, lerp(4.6, 4.5, k)), v3(0, 1.9, 2.2), 44);
  return () => { if (t < 0.85) { tint(L, '#3a4a60', 0.5 * (1 - seg(t, 0.6, 0.85))); patCard(L, 1 - seg(t, 0.6, 0.85), T); L.stamp('STORM DOOR', 540, 1060, '#ffd23f', 1 - seg(t, 0.6, 0.85), 70, -0.05); } gust(L, T, seg(t, 0.8, 1.0) * 0.6, [-1, 0.05]);
    label(L, 'GUESS 2', 540, 300, seg(t, 0.95, 1.1), '#ffd23f', 56); }; };
S[8] = (L, t) => { const T = streetWind(L, 8, t); const k = ease(t / BAR); cam(L, v3(lerp(-10.5, -9.8, k), lerp(1.4, 1.5, k), lerp(5.4, 5.6, k)), v3(-1, 2.2, 2.0), 46);
  return () => { gust(L, T, 0.6, [-1, 0.05]); label(L, 'GUESS 2', 540, 300, 1, '#ffd23f', 56); bigTag(L, 'WIND?', 560, '#ffd23f', 1 - seg(t, 0.4, 0.5), 140); L.stamp('CLOSER!', 540, 600, '#5fe08a', seg(t, 0.5, 0.7), 110, -0.06); }; };
// b09: low on the pavement, looking up the whole tower: the draught comes from the building itself
S[9] = (L, t) => { const T = T0(9, t); mode(L, 'tower', { th: thAt(T), T }); calmPeople(T); snow(T, { c: v3(0, 0, 8) }); const k = ease(t / BAR);
  cam(L, v3(lerp(5.5, 6.5, k), lerp(1.2, 2.0, k), lerp(13, 15, k)), v3(0, lerp(40, 70, k), -6), lerp(62, 66, k)); return () => { label(L, 'THE BUILDING ITSELF', 540, 300, seg(t, 0.4, 0.7), '#ff4b3a', 46); }; };

// ================= the chimney: x-ray tower =================
function xr(L, i, t, o = {}) { const T = T0(i, t); mode(L, 'xray', { th: thAt(T), T, box: 120, sunAt: v3(0, 60, -8) }); airX(T, o.k ?? 1, o.sz ?? 1.4, o.show); snow(T, { c: v3(0, 20, 0), R: 90, H: 120, size: 20, outside: false, far: true }); return T; }
S[10] = (L, t) => { xr(L, 10, t, { show: { warm: 1, leak: 0, cold: 0 } }); const k = ease(t / BAR); cam(L, v3(lerp(78, 72, k), lerp(64, 70, k), lerp(104, 96, k)), v3(0, 80, -8), 64);
  return () => { flash(L, t, 0.4, '160,200,255'); label(L, 'WARM AIR RISES', 540, 300, seg(t, 0.4, 0.65), '#ff9a3a', 48); src(L, 'Energy Vanguard · NRC Canada Building Digest 107'); }; };
S[11] = (L, t) => { xr(L, 11, t, { show: { warm: 1, leak: 0, cold: 0 }, sz: 0.6 }); const k = ease(t / BAR); cam(L, v3(lerp(26, 24, k), lerp(60, 92, k), lerp(26, 24, k)), v3(0, lerp(70, 104, k), -12), 55);
  return () => { label(L, 'LIKE A CHIMNEY', 540, 300, seg(t, 0.1, 0.35), '#ff9a3a', 48); }; };
S[12] = (L, t) => { xr(L, 12, t, { show: { warm: 1, leak: 1, cold: 0 }, sz: 0.6 }); const k = ease(t / BAR); cam(L, v3(lerp(34, 30, k), lerp(150, 154, k), lerp(34, 30, k)), v3(0, 146, -10), 55);
  return () => { label(L, 'LEAKS OUT AT THE TOP', 540, 300, seg(t, 0.15, 0.4), '#ff9a3a', 46); }; };
S[13] = (L, t) => { xr(L, 13, t, { show: { warm: 1, leak: 1, cold: 1 }, sz: 0.13 }); const k = ease(t / BAR); cam(L, v3(lerp(9.5, 8.5, k), lerp(3.6, 3.3, k), lerp(9.5, 8.8, k)), v3(0, 1.4, -2.5), 58);
  return () => { label(L, 'SUCKED IN AT THE BOTTOM', 540, 300, seg(t, 0.4, 0.65), '#5fc8ff', 44); }; };
// b14-b15: taller + colder = harder pull: the tower grows, the thermometer drops, the PULL meter climbs
S[14] = (L, t) => { const u = seg(t, 0.1, 1.6); const T = xr(L, 14, t, { k: 1 + 0.8 * u, sz: 1.8 }); K.tw.scale.y = lerp(0.5, 1, ease(u)); cam(L, v3(105, 80, 145), v3(0, 78, -8), 62);
  return () => { meter(L, 0.25 + 0.35 * ease(u), 1, 'PULL'); label(L, 'TALLER', 540, 1150, seg(t, 0.2, 0.4), '#ffd23f', 44); }; };
S[15] = (L, t) => { const u = seg(t, 0, 1.4); xr(L, 15, t, { k: 1.8 + 0.8 * u, sz: 1.8 }); K.tw.scale.y = 1; cam(L, v3(105, 80, 145), v3(0, 78, -8), 62);
  return () => { meter(L, 0.6 + 0.35 * ease(u), 1, 'PULL'); thermo(L, 0.8 - 0.65 * ease(u), 1); label(L, 'COLDER', 540, 1150, seg(t, 0.1, 0.3), '#5fc8ff', 44); src(L, 'Energy Vanguard · NRC Canada Building Digest 107'); }; };

// ================= b16-b18: a normal lobby door against the pull =================
function pushScene(L, i, t) { const T = T0(i, t); mode(L, 'calm', { swing: true, T }); const u = T - 16 * BAR; const F = K.J; at(F, -0.62, -0.55, 0); brace(F, clamp(u / 0.5), T, 0.42 + 0.05 * Math.sin(T * 3)); F.expr(0.85);
  K.dl.rotation.y = -0.06 - 0.05 * Math.max(0, Math.sin(T * 2.2)); airDoor(T, -1.2, -1.0, 1.2, 0.025, 160); snow(T, {}); at(K.D, -5, -7.35, 0); idle(K.D, T); return T; }
S[16] = (L, t) => { pushScene(L, 16, t); const k = ease(t / BAR); cam(L, v3(lerp(2.2, 1.9, k), lerp(1.5, 1.45, k), lerp(-3.4, -3.0, k)), v3(-0.6, 1.15, -0.2), 50);
  return () => { flash(L, t, 0.35, '200,230,255'); label(L, 'NORMAL DOOR', 540, 300, seg(t, 0.2, 0.45), '#ffffff', 46); for (let j = 0; j < 4; j++) arrow3(L, v3(-0.2, 0.6 + j * 0.5, 1.5), v3(-0.5, 0.6 + j * 0.5, 0.1), '#5fc8ff', seg(t, 0.4, 0.7), 10); }; };
S[17] = (L, t) => { pushScene(L, 17, t); const k = ease(t / BAR); cam(L, v3(lerp(1.9, 1.7, k), lerp(1.35, 1.3, k), lerp(-1.0, -0.9, k)), v3(-0.7, 1.15, -0.3), 48);
  return () => { meter(L, 0.3 + 0.35 * seg(t, 0, 1.6), 1, 'FORCE NEEDED', 0.7, 'MOST PEOPLE'); }; };
S[18] = (L, t) => { pushScene(L, 18, t); const k = ease(t / BAR); cam(L, v3(lerp(-2.2, -2.0, k), lerp(1.4, 1.35, k), lerp(1.8, 1.6, k)), v3(-0.6, 1.25, -0.4), 46);
  return () => { meter(L, 0.65 + 0.3 * seg(t, 0, 0.8), 1, 'FORCE NEEDED', 0.7, 'MOST PEOPLE'); src(L, 'NRC Canada Building Digest 107 · WBEZ Curious City'); }; };

// ================= b19-b21: the revolving door is never open straight through =================
S[19] = (L, t) => { const T = T0(19, t); mode(L, 'calm', { th: thAt(T), T }); calmPeople(T); snow(T, {}); const k = ease(t / BAR); cam(L, v3(lerp(-2.6, -2.2, k), lerp(2.3, 2.1, k), lerp(-3.4, -3.0, k)), v3(0, 0.9, 0), 50);
  return () => { flash(L, t, 0.3, '255,240,200'); }; };
function compShade(L, th, a, outCol = 'rgba(95,200,255,0.32)', inCol = 'rgba(255,170,80,0.3)') { if (a <= 0) return; const c = L.ctx; K.rev.g.updateMatrixWorld(true);
  for (let i = 0; i < 4; i++) { const a0 = th + PI / 4 + (i * PI) / 2, mid = a0 + PI / 4, zc = -Math.sin(mid); const P = [v3(0, 0.02, 0)]; for (let k = 0; k <= 8; k++) { const q = a0 + (k / 8) * (PI / 2); P.push(v3(1.38 * Math.cos(q), 0.02, -1.38 * Math.sin(q))); }
    const Q = P.map((p) => pt(L, p)); if (Q.some((q) => !q)) continue; c.save(); c.globalAlpha = a; c.fillStyle = zc > 0.3 ? outCol : zc < -0.3 ? inCol : 'rgba(200,210,220,0.25)'; c.beginPath(); Q.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.restore(); }
  for (let i = 0; i < 4; i++) { const a0 = th + PI / 4 + (i * PI) / 2; const p = pt(L, v3(0, 2.45, 0)), q = pt(L, v3(1.4 * Math.cos(a0), 2.45, -1.4 * Math.sin(a0))); if (p && q) { c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd98a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.restore(); } } }
S[20] = (L, t) => { const T = planCam(L, 20, t, { h: 11, fov: 34 }); return () => { compShade(L, thAt(T), seg(t, 0.1, 0.4)); label(L, 'OUTSIDE', 540, 1240, seg(t, 0.1, 0.3), '#5fc8ff', 40); label(L, 'INSIDE', 540, 420, seg(t, 0.1, 0.3), '#ff9a3a', 40); label(L, 'ALWAYS A WING IN THE WAY', 540, 300, seg(t, 0.3, 0.55), '#ffd23f', 40); }; };
S[21] = (L, t) => { const T = planCam(L, 21, t, { h: 11, fov: 34 }); return () => { compShade(L, thAt(T), 1); label(L, 'OUTSIDE', 540, 1240, 1, '#5fc8ff', 40); label(L, 'INSIDE', 540, 420, 1, '#ff9a3a', 40);
  const u = seg(t, 0.0, 0.5); arrow3(L, v3(0.35, 0.05, 3.2), v3(0.35, 0.05, lerp(3.2, 1.05, u)), '#5fc8ff', 1, 16); if (u >= 1) cross(L, pt(L, v3(0.35, 0, 0.9))?.[0] ?? 540, pt(L, v3(0.35, 0, 0.9))?.[1] ?? 900, seg(t, 0.5, 0.65), 0.8); tick(L, 540, 300, seg(t, 0.8, 1.0)); src(L, 'Wikipedia: Revolving door · WBEZ Curious City'); }; };

// ================= b22-b23: the slogan + logo, in the MIDDLE =================
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), LOGO = sl.w[1];
S[22] = (L, t) => { const T = T0(22, t); mode(L, 'calm', { th: thAt(T), T }); calmPeople(T); snow(T, {}); walk(K.F, -10, 3.5, 2, 3.2, clamp((T - 22 * BAR) / 9)); const k = ease(t / BAR);
  cam(L, v3(lerp(-4.0, -3.6, k), lerp(2.0, 2.2, k), lerp(9.5, 9.0, k)), v3(0, 2.2, 0), 50); return () => { L.logoSlam(LOGO, T, 540, 620, 470, 1); }; };
S[23] = (L, t) => { const T = T0(23, t); mode(L, 'tower', { th: thAt(T), T }); calmPeople(T); snow(T, { c: v3(0, 0, 8) }); walk(K.F, -10, 3.5, 2, 3.2, clamp((T - 22 * BAR) / 9)); const k = ease(t / BAR);
  cam(L, v3(lerp(-3.6, -4.5, k), lerp(2.2, 9, k), lerp(9.0, 16, k)), v3(0, lerp(2.2, 26, k), 0), lerp(50, 58, k)); return () => { L.logoSlam(LOGO, T, 540, 620, 470, 1 - seg(t, 1.2, 1.6)); }; };

// ================= b24-b26 QUIET DIP: a fire alarm in the lobby (dim red, haze under the ceiling) =================
function fire(L, i, t) { const T = T0(i, t), u = T - 24 * BAR; mode(L, 'fire', { th: thAt(24 * BAR), T }); K.smoke.forEach((s, j) => { s.visible = true; s.position.set(-8 + 16 * hash(j, 1) + 0.3 * Math.sin(T * 0.3 + j), 5.1 + 0.6 * hash(j, 2) - 0.15 * u * hash(j, 3), -1.5 - 13 * hash(j, 4)); s.scale.setScalar(1.0 + 0.8 * hash(j, 5) + 0.12 * u); s.material.opacity = 0.18 + 0.05 * u; }); return T; }
const strobe = (L, T) => { const p = (T * 1.3) % 1; if (p < 0.12) { L.ctx.save(); L.ctx.globalAlpha = 0.22 * (1 - p / 0.12); L.ctx.fillStyle = '#ff3a2a'; L.ctx.fillRect(0, 0, 1080, 1920); L.ctx.restore(); } };
S[24] = (L, t) => { const T = fire(L, 24, t); const k = ease(t / BAR); cam(L, v3(lerp(5.5, 5.0, k), lerp(3.0, 2.8, k), lerp(-11, -10, k)), v3(-0.5, 1.6, -1), 54); return () => { strobe(L, T); label(L, 'FIRE ALARM', 540, 300, seg(t, 0.4, 0.7), '#ff4b3a', 46); }; };
S[25] = (L, t) => { const T = fire(L, 25, t); const k = ease(t / BAR); cam(L, v3(lerp(3.2, 2.6, k), lerp(2.2, 2.0, k), lerp(-6.5, -5.6, k)), v3(0, 1.3, 0), 52); return () => { strobe(L, T); }; };
S[26] = (L, t) => { const T = fire(L, 26, t); const k = ease(t / BAR); cam(L, v3(lerp(1.8, 1.3, k), lerp(1.7, 1.55, k), lerp(-4.2, -3.4, k)), v3(0, 1.2, 0), 50); return () => { strobe(L, T); label(L, 'OUT, FAST?', 540, 300, seg(t, 0.1, 0.35), '#ffffff', 50); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= b27 SECOND DROP: push hard and the wings fold flat like a book =================
const FTH = thAt(24 * BAR) - (thAt(24 * BAR) % (PI / 2));
S[27] = (L, t) => { const T = T0(27, t); mode(L, 'bright', { th: FTH, fold: seg(t, 0.35, 0.95), T }); snow(T, {}); const J = K.J; at(J, -0.75, -1.5, 0); brace(J, seg(t, 0.1, 0.4), T, 0.3); J.r.position.z = lerp(-1.55, -1.1, seg(t, 0.2, 0.6));
  const k = ease(t / BAR); cam(L, v3(lerp(3.0, 2.6, k), lerp(2.6, 2.5, k), lerp(-3.8, -3.4, k)), v3(0, 1.0, 0), 50);
  return () => { flash(L, t, 0.6, '220,255,230'); L.stamp('BOOK-FOLD', 540, 330, '#5fe08a', seg(t, 0.95, 1.15), 84, -0.05); }; };
S[28] = (L, t) => { const T = planCam(L, 28, t, { fold: 1, empty: true, h: 11, fov: 34, mode: 'bright' }); return () => { const u = seg(t, 0.1, 0.8); for (const x of [-0.75, 0.75]) arrow3(L, v3(x, 0.05, -2.6), v3(x, 0.05, lerp(-2.6, 2.4, u)), '#5fe08a', 1, 18); label(L, 'TWO WAYS OUT', 540, 300, seg(t, 0.3, 0.55), '#5fe08a', 48); src(L, 'Wikipedia: Revolving door · BNP Media / Boon Edam CE course'); }; };

// ================= b29-b31: 1942 (respectful card, no people, no flames) =================
const card42 = (L, a) => card(L, a, ['BOSTON · 28 NOVEMBER 1942', 'COCOANUT GROVE NIGHTCLUB FIRE'], ['MAIN DOOR:', 'ONE REVOLVING DOOR.', 'IT JAMMED.'], ['492 people died', 'new rules from 1943'], { bg: '#efe6d2', ink: '#2a1e14', y: 640 });
S[29] = (L, t) => { planCam(L, 29, t, { fold: 0, empty: true, h: 7, mode: 'fire' }); K.smoke.forEach((s) => (s.visible = false)); return () => { tint(L, '#4a3a2a', 0.65); card42(L, seg(t, 0.05, 0.35)); src(L, 'Wikipedia: Cocoanut Grove fire · BNP Media / Boon Edam CE course'); }; };
S[30] = (L, t) => { planCam(L, 30, t, { fold: 0, empty: true, h: 7, mode: 'fire' }); K.smoke.forEach((s) => (s.visible = false)); return () => { tint(L, '#4a3a2a', 0.65); card42(L, 1); src(L, 'Wikipedia: Cocoanut Grove fire · BNP Media / Boon Edam CE course'); }; };
S[31] = (L, t) => { planCam(L, 31, t, { fold: 0, empty: true, h: 7, mode: 'fire' }); K.smoke.forEach((s) => (s.visible = false)); return () => { tint(L, '#4a3a2a', 0.65); card42(L, 1 - seg(t, 1.45, 1.7)); src(L, 'Wikipedia: Cocoanut Grove fire · BNP Media / Boon Edam CE course'); }; };

// ================= b32-b33: now there's always a normal door beside it =================
function entrance(L, i, t, o = {}) { const T = T0(i, t); mode(L, 'calm', { th: thAt(T), T }); calmPeople(T); snow(T, {}); if (o.side) K.side.rotation.y = -o.side; return T; }
S[32] = (L, t) => { entrance(L, 32, t); const k = ease(t / BAR); cam(L, v3(lerp(1.0, 1.6, k), lerp(1.8, 1.7, k), lerp(8.0, 7.4, k)), v3(2.0, 1.4, 0), 48); return () => { ring(L, v3(3.75, 1.3, 0), 170, '#5fe08a', seg(t, 0.6, 0.9)); }; };
S[33] = (L, t) => { entrance(L, 33, t, { side: 1.2 * seg(t, 0.2, 0.7) }); walk(K.G, 3.4, 4.5, 3.6, -2.0, clamp((t - 0.1) / 2.4)); const k = ease(t / BAR); cam(L, v3(lerp(5.6, 5.3, k), 1.6, lerp(5.2, 4.8, k)), v3(3.2, 1.3, 0), 48);
  return () => { label(L, 'ALWAYS A NORMAL DOOR', 540, 300, seg(t, 0.0, 0.25), '#5fe08a', 44); }; };

// ================= b34-b36: MIT: a swing door lets in up to 8x more air; most people still took it =================
S[34] = (L, t) => { const T = entrance(L, 34, t, { side: 1.25 }); airDoor(T, 3.1, 4.4, 1.0, 0.03, 300); walk(K.G, 3.5, 3.5, 3.7, -3.0, clamp(t / 1.6)); const k = ease(t / BAR); cam(L, v3(lerp(5.3, 5.0, k), lerp(1.9, 1.85, k), lerp(-6.2, -5.8, k)), v3(3.5, 1.2, 0.5), 50);
  return () => { label(L, 'SWING DOOR', 540, 300, seg(t, 0.1, 0.35), '#5fc8ff', 46); }; };
function bars(L, a, u) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,14,20,0.85)'; c.beginPath(); c.roundRect(110, 330, 860, 640, 26); c.fill();
  c.font = '800 34px "JetBrains Mono"'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText('AIR LET IN (MIT, 2006)', 160, 400);
  const row = (y, lab, v, col, s) => { c.fillStyle = '#c9d6e3'; c.font = '800 30px "JetBrains Mono"'; c.fillText(lab, 160, y); c.fillStyle = '#2a3340'; c.fillRect(160, y + 22, 760, 70); c.fillStyle = col; c.fillRect(160, y + 22, 760 * v, 70); c.font = '60px Anton'; c.fillStyle = '#ffffff'; c.fillText(s, 180 + Math.max(760 * v, 0), y + 82); };
  row(500, 'REVOLVING DOOR', (1 / 8) * u, '#5fe08a', '1x'); row(700, 'SWING DOOR', 1.0 * u * 0.85, '#5fc8ff', ''); c.font = '90px Anton'; c.fillStyle = '#ffd23f'; c.textAlign = 'right'; c.fillText('UP TO 8x', 900, 870 + 0 * u); c.restore(); }
S[35] = (L, t) => { const T = entrance(L, 35, t, { side: 1.25 }); airDoor(T, 3.1, 4.4, 1.0, 0.03, 300); cam(L, v3(5.0, 1.85, -5.8), v3(3.5, 1.2, 0.5), 50); return () => { tint(L, '#3a4a60', 0.45); bars(L, seg(t, 0, 0.25), seg(t, 0.15, 0.8)); src(L, 'MIT "Resolve to Revolve" (2006 study) · Slate · Boon Edam'); }; };
// b36 + outro: people arriving; three take the side door, one the revolving door
function choose(T) { const u = T - 36 * BAR; const side = (f, d, x, ph) => { const v = clamp((u - d) / 5.2); if (v <= 0) { at(f, x, 7, PI); f.pose('walk', 0); return; } const z = lerp(7, -4.5, v); at(f, lerp(x, 3.75, clamp((7 - z) / 4)), z, PI); f.pose('walk', ph + z * 4.4); };
  K.side.rotation.y = -1.2 * clamp(Math.min(u / 0.5, (12 - u) / 0.5)); side(K.F, 0.0, 2.6, 0); side(K.G, 1.1, 5.2, 1); side(K.B, 2.3, 4.0, 2); through(K.H, T, Math.ceil((36 * BAR) / (PI / (2 * OM))) * (PI / (2 * OM)), false, 0.5); at(K.D, -5, -7.35, 0); idle(K.D, T); }
S[36] = (L, t) => { const T = entrance(L, 36, t); choose(T); const k = ease(t / BAR); cam(L, v3(lerp(-1.5, -1.0, k), lerp(5.0, 4.7, k), lerp(12.5, 12, k)), v3(1.6, 0.6, 0.5), 48);
  return () => { label(L, 'MOST TOOK THE SIDE DOOR', 540, 1180, seg(t, 0.2, 0.45), '#ffd23f', 42); }; };
const q0 = VO.lines.find((x) => x.q).t0;
for (let i = 37; i < KEYS.length; i++) S[i] = (L, t) => { const T = T0(i, t); entrance(L, i, t); choose(T); const k = clamp((T - 37 * BAR) / ((KEYS.length - 37) * BAR)); cam(L, v3(lerp(-1.0, -0.4, k), lerp(4.7, 4.2, k), lerp(12, 11, k)), v3(1.6, lerp(0.6, 1.2, k), 0.5), 48); return () => {}; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { K.tw.scale.y = 1; K.snowArgs = null; K.airArgs = null; const ov = S[i](L, t); doSnow(); doAir(); return () => { shade(L, i < 4 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
