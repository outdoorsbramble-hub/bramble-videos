// ep26 low-poly: Why do jeans have tiny metal studs?
// No person (owner 2026-12-24). Hand-sized object people own, breaking at frame 0 (ep20/ep24/ep25 IG lesson): a work-trousers pocket loaded
// with an iron wedge, the corner stitches POPPING one after another (~every 0.42 s) until the corner rips and the wedge drops to the floor.
// Facts (sources.md): Jacob Davis, Reno tailor, c.1870 (late 1870 per LS&Co / Jan 1871 per National Archives): a woman asked for strong trousers for
// her husband, a woodcutter (ipwatchdog; Nevada Magazine "chopping wood"); copper rivets he used on horse blankets (LS&Co PDF; Nevada Magazine;
// National Archives); rivets at the pocket corners stop the seam ripping (National Archives; ipwatchdog; LS&Co fab facts) = stress points (History.com;
// Levi's blog); couldn't afford the patent (Nevada Magazine "$68 needed"; History.com "lacked the money", Strauss paid) and wrote to his fabric supplier
// Levi Strauss (Levi's blog; History.com); US patent 139,121, 20 May 1873 (National Archives; ipwatchdog; LS&Co); back-pocket rivets scratched saddles
// and furniture, covered in 1937 (LS&Co 80-year cover-up; denimhunters). First pair $3 (LS&Co PDF; ipwatchdog) = answer only in the description.
// New look (unlike ep23-ep25: golden silo terminal, frosty gate time-lapse, candlelit workbench): a sunlit log cabin with a pine window, an 1870s tailor's
// shop with a desert window, off-white duck trousers (Davis's first riveted pants were cotton duck), a horse blanket on a rack.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], lead: 0.1, tail: 0.25, epno: 26,
  extra: { h: 0.2, s1: 0.4, s2: 0.4, s3: 0.4, s4: 0.6, s5: 0.6, s6: 0.4, s7: 0.4, s8: 1.0, s9: 1.0 },
  music: { mood: 'bright' },
  hot: ['metal', 'studs?', 'heavy', 'rips', 'stitch!', 'stress', 'point.', 'snap.', '1870', 'reno,', 'jacob', 'davis,', 'woodcutter.', 'copper', 'rivets,',
        'horse', 'blankets.', 'riveted', 'corners!', 'metal', 'strain', "can't", 'rip.', 'holds!', 'patent,', 'levi', 'strauss.', '1873,', 'together.',
        'back', 'scratched', 'saddles', 'furniture.', '1937,', 'hidden', 'alone', 'rip.', 'rivet', 'reason.', 'guess:', 'cost?', 'price!', 'next:', 'food', 'cans', 'ridges.'],
  sfx: (L) => {
    const r = []; const put = (tc, kind, g) => { const [k, t] = tc < L.T.h ? ['h', tc] : ['s1', tc - L.T.h]; if (t >= 0 && t < L.T[k]) r.push([k, t, kind, g]); };
    POPS.forEach((tc, i) => put(tc, 'pop', 0.55 + 0.1 * (i % 2)));
    POPS.forEach((tc, i) => { if (i % 3 === 1) put(tc + 0.03, 'snap', 0.18); });
    put(RIP, 'rip', 1.0); put(RIP + 0.3, 'whoosh', 0.3); put(FLOOR, 'clank', 0.9); put(FLOOR + 0.01, 'thud', 0.9); put(FLOOR + 0.1, 'clink', 0.5);
    r.push(['s2', L.P('s2', 2, 0.3), 'creak', 0.4]); S2POPS.forEach((t) => r.push(['s2', t, 'pop', 0.7]));
    r.push(['s3', 0.1, 'snip', 0.35], ['s3', 1.6, 'snip', 0.35], ['s3', L.P('s3', 5, 0.2), 'thud', 0.35]);
    r.push(['s4', L.P('s4', 0, 0.6), 'clink', 0.5]); S4HITS.forEach((t) => r.push(['s4', t, 'clank', 0.85], ['s4', t + 0.01, 'thud', 0.4]));
    r.push(['s5', S5DROP[0], 'clank', 0.75], ['s5', S5DROP[0] + 0.01, 'thud', 0.6], ['s5', S5DROP[1], 'clank', 0.65], ['s5', S5DROP[1] + 0.01, 'thud', 0.5], ['s5', L.P('s5', 3, 0), 'ping', 0.3]);
    r.push(['s6', 0.15, 'whoosh', 0.25], ['s6', L.P('s6', 3, 0.1), 'slam', 0.6], ['s6', L.P('s6', 4, 0.2), 'thud', 0.4]);
    r.push(['s7', L.P('s7', 1, 0), 'grind', 0.35], ['s7', L.P('s7', 2, 0.2), 'whoosh', 0.3]);
    r.push(['s8', S8RIP, 'rip', 0.9], ['s8', S8RIP + 0.55, 'clank', 0.6], ['s8', L.P('s8', 2, 0.5) + 0.16, 'slam', 0.9]);
    S8POPS.forEach((t) => r.push(['s8', t, 'pop', 0.5]));
    r.push(['s9', 0.15, 'clank', 0.35], ['s9', L.P('s9', 3, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 1, 'SOURCES: History.com · Levi Strauss & Co.'],
  ['s3', 0, 'SOURCES: Levi Strauss & Co. · Nevada Magazine · ipwatchdog'],
  ['s4', 0, 'SOURCES: Levi Strauss & Co. · National Archives'],
  ['s5', 1, 'SOURCES: National Archives · ipwatchdog'],
  ['s6', 0, 'SOURCES: Nevada Magazine · History.com'],
  ['s6', 3, 'SOURCES: National Archives · ipwatchdog'],
  ['s7', 0, 'SOURCES: Levi Strauss & Co. · Denim Hunters'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function clothTex(base, dark, light, rep = 1, hem = false) {
  const tx = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = -h; i < w; i += 6) { c.strokeStyle = i % 12 ? dark : light; c.globalAlpha = 0.35; c.lineWidth = 2.2; c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); }
    c.globalAlpha = 1; for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + 0.06 * hash(i, 3)})`; c.fillRect(hash(i, 1) * w, hash(i, 2) * h, 2 + 6 * hash(i, 4), 1.5); }
    if (hem) { c.strokeStyle = '#e8962e'; c.lineWidth = 7; c.setLineDash([22, 12]); for (const y of [26, 52]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.setLineDash([]);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, w, 10); }
  });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rep, rep); return tx;
}
const EPS = 0.045;

// ---------- trousers (1 unit ~ 10 cm; waist top at local y 0, front face z = +0.25; pocket patch on the right hip, opening at the top) ----------
const PW = 1.7, PH = 1.9, PX = 1.15, PY = -0.55 - PH / 2, PZ = 0.262, NR = 16, NB = 12, NS = NR * 2 + NB;
function deform(u, v, s) {
  let x = (u - 0.5) * PW, y = (v - 0.5) * PH, z = 0;
  const b = s.load * 0.36 * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.08 + 0.75 * v)); z += b; y -= s.load * 0.06 * Math.sin(Math.PI * u);
  if (s.tf > 0 || s.open > 0) {
    const d = v - (1 - s.tf); let f = ease(clamp((u - 0.4) / 0.6)) * ease(clamp(d / 0.22 + 0.5)) * ease(clamp(s.tf * 3 + s.open));
    z += f * (0.26 + 0.5 * s.tf + 0.55 * s.open); y -= f * (0.16 * s.tf + 0.6 * s.open); x += f * (0.1 + 0.12 * s.tf + 0.25 * s.open);
  }
  return v3(PX + x, PY + y, PZ + z);
}
function stitchUV(i) { if (i < NR) return [1 - EPS, 1 - (i + 0.5) / NR * (1 - EPS), 1]; if (i < 2 * NR) return [EPS, 1 - (i - NR + 0.5) / NR * (1 - EPS), 1]; return [(i - 2 * NR + 0.5) / NB, EPS, 0]; }
class Trousers {
  constructor(parent, { duck = false, riveted = false } = {}) {
    this.g = new THREE.Group(); parent.add(this.g); this.riveted = riveted;
    const tx = duck ? clothTex('#e6dcc4', '#bfb293', '#fff8e8') : clothTex('#2f5384', '#1d3558', '#5b7fb0');
    const ptx = duck ? clothTex('#ece3cc', '#bfb293', '#fff8e8', 1, true) : clothTex('#36598c', '#1d3558', '#6488b8', 1, true);
    this.m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }); this.pm = new THREE.MeshStandardMaterial({ map: ptx, roughness: 0.95, side: THREE.DoubleSide });
    const seam = mat(duck ? 0xb98a4a : 0xe8962e, { roughness: 0.7 });
    add(this.g, new THREE.BoxGeometry(4.4, 0.45, 0.56), this.m, 0, -0.225, 0);
    add(this.g, new THREE.BoxGeometry(4.3, 3.0, 0.5), this.m, 0, -1.95, 0);
    for (const s of [-1, 1]) { const l = add(this.g, new THREE.BoxGeometry(2.05, 7.0, 0.46), this.m, s * 1.1, -6.9, 0); l.rotation.z = s * 0.025;
      add(this.g, new THREE.BoxGeometry(0.05, 9.8, 0.02), seam, s * 2.12, -5.4, 0.25); }
    for (const x of [-1.9, -0.7, 0.7, 1.9]) add(this.g, new THREE.BoxGeometry(0.22, 0.6, 0.62), this.m, x, -0.22, 0);   // belt loops
    add(this.g, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), mat(0x9aa0a6, { metalness: 0.8, roughness: 0.3 }), 0, -0.23, 0.31).rotation.x = Math.PI / 2;   // waist button
    add(this.g, new THREE.BoxGeometry(0.04, 2.4, 0.02), seam, -0.15, -1.6, 0.255);   // fly stitch
    this.inner = add(this.g, new THREE.PlaneGeometry(PW * 0.97, PH * 0.97), new THREE.MeshBasicMaterial({ color: 0x0a0f18 }), PX, PY, PZ - 0.006); this.inner.castShadow = false;
    this.pg = new THREE.PlaneGeometry(PW, PH, 14, 16); this.patch = add(this.g, this.pg, this.pm, 0, 0, 0);
    this.st = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.075, 0.035), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), NS);
    this.st.frustumCulled = false; this.st.castShadow = false; this.g.add(this.st);
    for (let i = 0; i < NS; i++) this.st.setColorAt(i, new THREE.Color(duck ? 0xb98a4a : 0xe8962e));
    const rm = mat(0xc8743a, { metalness: 0.75, roughness: 0.28, emissive: 0x3a1a08, emissiveIntensity: 0.3 }); this.rm = rm;
    const dome = new THREE.SphereGeometry(0.085, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(Math.PI / 2);
    this.rv = [0, 1].map(() => add(this.g, dome, rm));
    // tools in the pocket: an iron wedge + a file with a wooden handle
    this.wedge = new THREE.Group(); this.g.add(this.wedge);
    const ws = new THREE.Shape(); ws.moveTo(-0.3, 0.65); ws.lineTo(0.3, 0.65); ws.lineTo(0.06, -0.65); ws.lineTo(-0.06, -0.65); ws.closePath();
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); wg.translate(0, 0, -0.13);
    add(this.wedge, wg, mat(0x8d949c, { metalness: 0.55, roughness: 0.35, emissive: 0x202428, emissiveIntensity: 0.5 })); add(this.wedge, new THREE.BoxGeometry(0.66, 0.06, 0.34), mat(0x6a5a4a, { metalness: 0.4, roughness: 0.6 }), 0, 0.66, 0);
    this.file = new THREE.Group(); this.g.add(this.file);
    add(this.file, new THREE.CylinderGeometry(0.075, 0.09, 0.6, 8), mat(0x8a5a32), 0, 0.3, 0); add(this.file, new THREE.BoxGeometry(0.12, 1.0, 0.04), mat(0x6d737a, { metalness: 0.7, roughness: 0.4 }), 0, -0.5, 0);
    this.s = { load: 1, tf: 0, open: 0 }; this.pops = []; this.update(0, { load: 1, tf: 0, open: 0 }, [], 0);
  }
  pt(u, v) { return deform(u, v, this.s); }
  world(p) { this.g.updateMatrixWorld(true); return this.g.localToWorld(p.clone()); }
  // s: {load, tf, open}; pops: [[stitchIndex, t0]]; t: time; hot: corner stitches glowing red (0..1)
  update(t, s, pops, hot = 0) {
    this.s = s; const p = this.pg.attributes.position, nx = 15, ny = 17;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = i / 14, v = 1 - j / 16, q = deform(u, v, s); p.setXYZ(j * nx + i, q.x, q.y, q.z); }
    p.needsUpdate = true; this.pg.computeVertexNormals();
    const d = new THREE.Object3D(), pm = new Map(pops);
    for (let i = 0; i < NS; i++) {
      const [u, v, vert] = stitchUV(i); const t0 = pm.get(i); let q = deform(u, v, s); q.z += 0.02;
      d.rotation.set(0, 0, vert ? 0 : Math.PI / 2); d.scale.setScalar(1);
      if (t0 !== undefined && t >= t0) {   // popped: the stitch flies off, spinning, then is gone
        const a = t - t0; if (a > 0.8) d.scale.setScalar(0);
        else { const sd = i * 1.7; q.x += (0.6 + 0.8 * hash(i, 1)) * a; q.z += (1.4 + hash(i, 2)) * a; q.y += (0.9 + hash(i, 3)) * a - 5 * a * a; d.rotation.set(a * 12 + sd, a * 9, a * 15); d.scale.setScalar(1.3); }
      }
      d.position.copy(q); d.updateMatrix(); this.st.setMatrixAt(i, d.matrix);
      const corner = i < NR && i < 5 ? 1 - i / 5 : (i >= NR && i < NR + 2 ? 0.5 : 0);
      const c = new THREE.Color(this.base || (this.base = this.st.instanceColor ? new THREE.Color().fromArray(this.st.instanceColor.array, 0) : new THREE.Color(0xe8962e)));
      c.lerp(new THREE.Color(0xff2a1a), clamp(hot * corner * 1.2)); this.st.setColorAt(i, c);
    }
    this.st.instanceMatrix.needsUpdate = true; if (this.st.instanceColor) this.st.instanceColor.needsUpdate = true;
    this.rv.forEach((r, k) => { r.visible = this.riveted; r.position.copy(deform(k ? 1 - EPS * 1.4 : EPS * 1.4, 1 - EPS * 1.6, s)); r.position.z += 0.012; });
  }
  tools(w, f) {   // w/f: {pos, rot, vis}
    for (const [o, st] of [[this.wedge, w], [this.file, f]]) { o.visible = st.vis !== false; if (st.pos) o.position.copy(st.pos); o.rotation.set(...(st.rot || [0, 0, 0])); }
  }
}
const W_IN = v3(PX + 0.05, -1.05, PZ + 0.17), F_IN = v3(PX - 0.45, -0.95, PZ + 0.12);

// ---------- world ----------
let POPS = [], RIP = 0, FLOOR = 0, S2POPS = [], S4HITS = [], S5DROP = [], S8POPS = [], S8RIP = 0;
const FLOORY = -11.2, SHOP = v3(80, 0, 0), SEAT = v3(-80, 0, 0);
export function setup(L) {
  L.lights(v3(-0.7, 0.8, 0.9), 14); K = {}; L.camera.near = 0.05; L.camera.far = 600;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.near = 1; K.sun.shadow.camera.far = 80; K.sun.shadow.bias = -0.0004; K.sun.shadow.camera.updateProjectionMatrix();
  L.scene.fog = new THREE.Fog(0xe8d8b8, 30, 90);
  const T = L.T;
  RIP = T.h + L.P('s1', 2, 0.35); FLOOR = RIP + 0.85;
  POPS = []; const stp = (RIP - 0.1 + 2.1) / NR; for (let i = 0; i < NR; i++) POPS.push(-2.1 + i * stp);
  S2POPS = [L.P('s2', 3, 0.15), L.P('s2', 3, 0.45), L.P('s2', 3, 0.75)];
  S4HITS = [L.P('s4', 2, 0.35), L.P('s4', 2, 0.85)];
  S5DROP = [L.P('s5', 0, 0.55), L.P('s5', 2, 0.3)];
  S8POPS = [0.05, 0.25, 0.45, 0.65, 0.85, 1.0].map((x) => L.P('s8', 0, 0) + x); S8RIP = L.P('s8', 0, 0.95) + 0.1;

  // --- sunlit log cabin (origin): plank wall, peg, window onto pines, floor with logs + axe ---
  const planks = canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 16; i++) { const x = i * 64; c.fillStyle = `rgb(${150 + 30 * hash(i, 1)},${102 + 22 * hash(i, 2)},${62 + 14 * hash(i, 3)})`; c.fillRect(x, 0, 64, h);
      c.fillStyle = 'rgba(60,35,18,0.55)'; c.fillRect(x, 0, 4, h); for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(90,55,28,${0.2 + 0.25 * hash(i, k)})`; c.lineWidth = 1.5; c.beginPath(); const xx = x + 8 + 50 * hash(i, k + 5); c.moveTo(xx, 0); c.bezierCurveTo(xx + 6, h * 0.3, xx - 6, h * 0.6, xx + 3, h); c.stroke(); }
      if (hash(i, 9) > 0.55) { c.fillStyle = 'rgba(70,40,20,0.6)'; c.beginPath(); c.ellipse(x + 32, h * hash(i, 8), 6, 9, 0, 0, 7); c.fill(); } } });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(3, 2);
  K.cabin = new THREE.Group(); L.scene.add(K.cabin);
  add(K.cabin, new THREE.PlaneGeometry(44, 30), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.9 }), 0, -1, -0.62);
  const fl = planks.clone(); fl.needsUpdate = true; fl.repeat.set(4, 3);
  const floor = add(K.cabin, new THREE.PlaneGeometry(44, 24), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.9, color: 0xc9a27a }), 0, FLOORY, 10); floor.rotation.x = -Math.PI / 2;
  add(K.cabin, new THREE.BoxGeometry(44, 0.5, 0.5), mat(0x6a4426), 0, FLOORY + 0.25, -0.4);
  // peg + hanging loop
  const pegM = mat(0x5a3a20); const peg = add(K.cabin, new THREE.CylinderGeometry(0.14, 0.17, 1.2, 8), pegM, 0, 0.55, -0.05); peg.rotation.x = Math.PI / 2;
  for (const x of [-5.5, 5.5]) { const p2 = add(K.cabin, new THREE.CylinderGeometry(0.14, 0.17, 1.2, 8), pegM, x, 0.55, -0.05); p2.rotation.x = Math.PI / 2; }
  // window (left) onto a pine slope + sun
  const view = canvasTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb6e6'); g.addColorStop(0.6, '#d8ecf6'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9fb7a0'; c.beginPath(); c.moveTo(0, h * 0.55); for (let x = 0; x <= w; x += 32) c.lineTo(x, h * (0.45 + 0.1 * Math.sin(x * 0.02))); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    for (let i = 0; i < 40; i++) { const x = hash(i, 1) * w, y = h * (0.55 + 0.4 * hash(i, 2)), s = 30 + 50 * hash(i, 3); c.fillStyle = i % 2 ? '#2f5d3a' : '#3c6e45'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.35, y); c.lineTo(x - s * 0.35, y); c.fill(); } });
  add(K.cabin, new THREE.PlaneGeometry(4.2, 4.8), new THREE.MeshBasicMaterial({ map: view }), -6.2, -1.6, -0.6).castShadow = false;
  const fr = mat(0x5a3a20); for (const [w, h, x, y] of [[4.6, 0.3, -6.2, 0.85], [4.6, 0.3, -6.2, -4.05], [0.3, 5.2, -8.35, -1.6], [0.3, 5.2, -4.05, -1.6], [0.16, 4.8, -6.2, -1.6], [4.2, 0.16, -6.2, -1.6]]) add(K.cabin, new THREE.BoxGeometry(w, h, 0.25), fr, x, y, -0.5);
  K.beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.4, 14, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
  K.beam.position.set(-3.2, -4.5, 3.5); K.beam.rotation.set(0.9, 0, -0.75); K.cabin.add(K.beam);
  K.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.02, 0), new THREE.MeshBasicMaterial({ color: 0xfff2cf, transparent: true, opacity: 0.7 }), 80); K.dust.frustumCulled = false; K.cabin.add(K.dust);
  // logs + axe on the floor
  const logM = mat(0x7a5232), endM = mat(0xd9b27a);
  for (let i = 0; i < 7; i++) { const lg = new THREE.Group(); lg.position.set(4.2 + (i % 3) * 1.15 + (i > 2 ? 0.55 : 0) + (i > 5 ? 0.55 : 0), FLOORY + 0.55 + (i > 2 ? 0.95 : 0) + (i > 5 ? 0.95 : 0), 1.2); K.cabin.add(lg);
    add(lg, new THREE.CylinderGeometry(0.55, 0.58, 3.2, 8), logM).rotation.x = Math.PI / 2; const e = add(lg, new THREE.CylinderGeometry(0.5, 0.5, 0.02, 8), endM, 0, 0, 1.61); e.rotation.x = Math.PI / 2; }
  K.axe = new THREE.Group(); K.axe.position.set(-3.0, FLOORY, 0.2); K.axe.rotation.z = 0.25; K.cabin.add(K.axe);
  add(K.axe, new THREE.CylinderGeometry(0.08, 0.1, 7, 6), mat(0xb98a52), 0, 3.5, 0); add(K.axe, new THREE.BoxGeometry(0.9, 0.7, 0.14), mat(0x6d737a, { metalness: 0.7, roughness: 0.35 }), 0.35, 6.8, 0);
  // nails that spill out with the wedge
  K.nails = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 5), mat(0x8a8f96, { metalness: 0.7, roughness: 0.4 }), 10); K.nails.frustumCulled = false; K.nails.castShadow = true; K.cabin.add(K.nails);
  K.puff = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: 0xf2e6cc, transparent: true, opacity: 0.35, depthWrite: false }), 16); K.puff.frustumCulled = false; K.cabin.add(K.puff);
  // the hero trousers + the two for the comparison
  K.T = new Trousers(K.cabin); K.T.g.position.set(0, 0, 0);
  K.TA = new Trousers(K.cabin); K.TB = new Trousers(K.cabin, { riveted: true });

  // --- 1870s tailor's shop at SHOP: cutting bench (top at y 0), desert window, bolts of cloth, duck trousers, rivet tin, horse blanket ---
  K.shop = new THREE.Group(); K.shop.position.copy(SHOP); L.scene.add(K.shop);
  const bench = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#9a6a3c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(70,40,18,${0.2 + 0.3 * hash(i, 3)})`; c.lineWidth = 1 + 2 * hash(i, 4); c.beginPath(); const y = hash(i, 5) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y); c.stroke(); } });
  bench.wrapS = bench.wrapT = THREE.RepeatWrapping; bench.repeat.set(3, 2);
  add(K.shop, new THREE.BoxGeometry(30, 0.5, 16), new THREE.MeshStandardMaterial({ map: bench, roughness: 0.8 }), 0, -0.25, 0);
  const wall = add(K.shop, new THREE.PlaneGeometry(60, 30), mat(0xe8dcc4, { roughness: 1 }), 0, 6, -8); wall.receiveShadow = true;
  const desert = canvasTex(512, 384, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fa2dc'); g.addColorStop(0.7, '#f0e2c4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b99a74'; c.beginPath(); c.moveTo(0, h * 0.6); for (let x = 0; x <= w; x += 24) c.lineTo(x, h * (0.5 + 0.12 * Math.sin(x * 0.015 + 1) + 0.04 * Math.sin(x * 0.07))); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.fillStyle = '#d8c09a'; c.fillRect(0, h * 0.78, w, h * 0.22); for (let i = 0; i < 40; i++) { c.fillStyle = '#8a9a6a'; c.beginPath(); c.arc(hash(i, 1) * w, h * (0.8 + 0.18 * hash(i, 2)), 6 + 8 * hash(i, 3), 0, 7); c.fill(); } });
  add(K.shop, new THREE.PlaneGeometry(9, 6.5), new THREE.MeshBasicMaterial({ map: desert }), -4, 5.5, -7.9).castShadow = false;
  for (const [w, h, x, y] of [[9.6, 0.4, -4, 8.9], [9.6, 0.4, -4, 2.1], [0.4, 7.2, -8.7, 5.5], [0.4, 7.2, 0.7, 5.5], [0.2, 6.5, -4, 5.5]]) add(K.shop, new THREE.BoxGeometry(w, h, 0.3), fr, x, y, -7.8);
  K.shopBeam = new THREE.Mesh(new THREE.CylinderGeometry(3, 5, 16, 4, 1, true), K.beam.material); K.shopBeam.position.set(-3, 3, -2); K.shopBeam.rotation.set(-0.7, 0, 0.2); K.shop.add(K.shopBeam);
  const boltM = [clothTex('#2f5384', '#1d3558', '#5b7fb0', 2), clothTex('#e6dcc4', '#bfb293', '#fff8e8', 2), clothTex('#7a5a3a', '#5a3a20', '#9a7a5a', 2)];
  [[-9, 0.9, -5.2, 0], [-9, 2.7, -5.2, 1], [-9, 4.5, -5.2, 2], [9.5, 0.9, -5.2, 1]].forEach(([x, y, z, k]) => { const b = add(K.shop, new THREE.CylinderGeometry(0.9, 0.9, 5, 14), new THREE.MeshStandardMaterial({ map: boltM[k], roughness: 0.95 }), x, y, z); b.rotation.z = Math.PI / 2; });
  K.D = new Trousers(K.shop, { duck: true }); K.D.g.rotation.x = -Math.PI / 2; K.D.g.position.set(0.6, 0.27, -4.6);
  // tools on the bench: shears (open/close), thread spool, chalk, rivet tin with copper rivets, hammer
  K.shears = new THREE.Group(); K.shears.position.set(4.8, 0.05, 0.8); K.shop.add(K.shears);
  const steel = mat(0xc9d0d6, { metalness: 0.7, roughness: 0.3 });
  K.bl = [0, 1].map((k) => { const g = new THREE.Group(); K.shears.add(g); add(g, new THREE.BoxGeometry(2.6, 0.05, 0.16), steel, 1.3, 0.03 * k, 0); add(g, new THREE.TorusGeometry(0.28, 0.07, 6, 14), mat(0x2a2a2a), -0.45, 0.03 * k, 0).rotation.x = Math.PI / 2; return g; });
  add(K.shop, new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12), mat(0xe8962e), 6.8, 0.4, -2.2); add(K.shop, new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), mat(0x8a5a32), 6.8, 0.04, -2.2);
  add(K.shop, new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), mat(0x8a5a32), 6.8, 0.84, -2.2);
  K.tin = new THREE.Group(); K.tin.position.set(-3.8, 0, 1.2); K.shop.add(K.tin);
  add(K.tin, new THREE.CylinderGeometry(0.9, 0.9, 0.5, 18, 1, true), mat(0x8a8f96, { metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide }), 0, 0.25, 0); add(K.tin, new THREE.CylinderGeometry(0.9, 0.9, 0.03, 18), mat(0x6a6f76), 0, 0.02, 0);
  const rd = new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  K.tinR = new THREE.InstancedMesh(rd, K.T.rm, 40); K.tinR.frustumCulled = false; K.tin.add(K.tinR);
  { const d = new THREE.Object3D(); for (let i = 0; i < 40; i++) { const a = i * 2.39996, r = 0.75 * Math.sqrt(i / 40); d.position.set(Math.cos(a) * r, 0.32 + 0.06 * hash(i, 2), Math.sin(a) * r); d.rotation.set(hash(i, 3) * 2, 0, hash(i, 4) * 2); d.updateMatrix(); K.tinR.setMatrixAt(i, d.matrix); } }
  K.ham = new THREE.Group(); K.shop.add(K.ham);
  add(K.ham, new THREE.BoxGeometry(1.7, 0.16, 0.2), mat(0xb98a52), 0.85, 0.32, 0); add(K.ham, new THREE.BoxGeometry(0.3, 0.6, 0.32), mat(0x4a4f56, { metalness: 0.7, roughness: 0.35 }), 1.7, 0.32, 0);
  // horse blanket over a rack, strap fixed with copper rivets
  K.rack = new THREE.Group(); K.rack.position.set(-9.5, 0, 2.2); K.shop.add(K.rack);
  const plaid = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a2a22'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(30,30,30,0.5)'; for (let i = 0; i < w; i += 64) { c.fillRect(i, 0, 18, h); c.fillRect(0, i, w, 18); } c.fillStyle = 'rgba(230,200,120,0.6)'; for (let i = 30; i < w; i += 64) { c.fillRect(i, 0, 4, h); c.fillRect(0, i, w, 4); } });
  const plM = new THREE.MeshStandardMaterial({ map: plaid, roughness: 1 });
  add(K.rack, new THREE.BoxGeometry(4.2, 0.3, 0.3), mat(0x6a4426), 0, 3.0, 0); for (const x of [-1.9, 1.9]) add(K.rack, new THREE.BoxGeometry(0.3, 3.0, 0.3), mat(0x6a4426), x, 1.5, 0);
  add(K.rack, new THREE.BoxGeometry(3.8, 0.12, 2.2), plM, 0, 3.2, 0); for (const z of [-1.1, 1.1]) add(K.rack, new THREE.BoxGeometry(3.8, 2.4, 0.12), plM, 0, 2.05, z);
  add(K.rack, new THREE.BoxGeometry(0.5, 2.6, 0.06), mat(0x5a3418, { roughness: 0.6 }), 0.6, 2.1, 1.18);
  K.rackR = [2.9, 1.3].map((y) => { const r = add(K.rack, new THREE.SphereGeometry(0.11, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), K.T.rm, 0.6, y, 1.22); r.rotation.x = Math.PI / 2; return r; });
  // letter, envelope, patent sheet
  const letter = canvasTex(512, 680, (c, w, h) => { c.fillStyle = '#efe3c6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a4a'; c.lineWidth = 3;
    for (let l = 0; l < 15; l++) { const y = 90 + l * 36; let x = 50 + (l === 0 ? 0 : 20 * hash(l, 1)); c.beginPath(); c.moveTo(x, y); while (x < w - 60 - 60 * hash(l, 2)) { x += 7; c.lineTo(x, y + 6 * Math.sin(x * 0.45 + l) * (0.5 + hash(l, x))); } c.stroke(); }
    c.font = '700 34px "Space Grotesk"'; c.fillStyle = '#2a2a4a'; c.fillText('Reno, Nev.', 300, 60); });
  K.letter = add(K.shop, new THREE.PlaneGeometry(3.0, 4.0), new THREE.MeshStandardMaterial({ map: letter, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.02, 0.4); K.letter.rotation.set(-Math.PI / 2, 0, 0.08);
  const env = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#e2d3ae'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,90,40,0.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke();
    c.font = '700 40px "Space Grotesk"'; c.fillStyle = '#2a2a4a'; c.textAlign = 'center'; c.fillText('San Francisco', w / 2, h * 0.8); c.fillStyle = '#9a2a22'; c.fillRect(w - 90, 20, 60, 70); });
  K.env = add(K.shop, new THREE.PlaneGeometry(3.2, 1.9), new THREE.MeshStandardMaterial({ map: env, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.04, 0); K.env.rotation.set(-Math.PI / 2, 0, -0.05);
  const pat = canvasTex(512, 700, (c, w, h) => { c.fillStyle = '#f2ead6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; c.strokeRect(24, 24, w - 48, h - 48);
    c.font = '700 40px "Space Grotesk"'; c.fillStyle = '#2a2a2a'; c.textAlign = 'center'; c.fillText('FASTENING', w / 2, 90); c.fillText('POCKET-OPENINGS', w / 2, 136);
    c.lineWidth = 5; c.beginPath(); c.moveTo(130, 200); c.lineTo(380, 200); c.lineTo(400, 560); c.lineTo(270, 560); c.lineTo(256, 330); c.lineTo(242, 560); c.lineTo(110, 560); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(150, 250); c.quadraticCurveTo(200, 290, 220, 230); c.moveTo(362, 250); c.quadraticCurveTo(312, 290, 292, 230); c.stroke();
    c.fillStyle = '#c8743a'; for (const [x, y] of [[150, 250], [220, 230], [362, 250], [292, 230]]) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }
    c.font = '700 30px "JetBrains Mono"'; c.fillStyle = '#2a2a2a'; c.fillText('No. 139,121', w / 2, 630); });
  K.pat = add(K.shop, new THREE.PlaneGeometry(3.0, 4.1), new THREE.MeshStandardMaterial({ map: pat, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.03, 0); K.pat.rotation.set(-Math.PI / 2, 0, -0.06);
  K.quill = new THREE.Group(); K.shop.add(K.quill); add(K.quill, new THREE.ConeGeometry(0.12, 3.2, 6), mat(0xf4f0e6), 0, 1.6, 0); add(K.quill, new THREE.CylinderGeometry(0.03, 0.01, 0.5, 5), mat(0x2a2a2a), 0, -0.2, 0);

  // --- the seat (s7): varnished wooden chair seat with scratches that build up, a back-pocket swatch with rivets sliding over it ---
  K.seat = new THREE.Group(); K.seat.position.copy(SEAT); L.scene.add(K.seat);
  K.scratchCv = document.createElement('canvas'); K.scratchCv.width = 1024; K.scratchCv.height = 512; K.scratchTx = new THREE.CanvasTexture(K.scratchCv); K.scratchTx.colorSpace = THREE.SRGBColorSpace; K.nScr = -1;
  K.seatTop = add(K.seat, new THREE.BoxGeometry(8, 0.5, 4), [mat(0x5a2a14), mat(0x5a2a14), new THREE.MeshStandardMaterial({ map: K.scratchTx, roughness: 0.25, metalness: 0.1 }), mat(0x5a2a14), mat(0x6a3218), mat(0x5a2a14)], 0, -0.25, 0);
  for (const x of [-3.6, 3.6]) for (const z of [-1.6, 1.6]) add(K.seat, new THREE.BoxGeometry(0.4, 6, 0.4), mat(0x5a2a14), x, -3.4, z);
  add(K.seat, new THREE.PlaneGeometry(60, 30), mat(0xe8dcc4, { roughness: 1 }), 0, 4, -8);
  add(K.seat, new THREE.BoxGeometry(40, 0.2, 30), mat(0xb08a5a), 0, -6.4, 0);
  K.sw = new THREE.Group(); K.seat.add(K.sw);
  add(K.sw, new THREE.BoxGeometry(2.6, 0.1, 2.8), new THREE.MeshStandardMaterial({ map: clothTex('#2f5384', '#1d3558', '#5b7fb0'), roughness: 0.95 }), 0, 0, 0);
  add(K.sw, new THREE.BoxGeometry(1.1, 0.04, 1.3), new THREE.MeshStandardMaterial({ map: clothTex('#36598c', '#1d3558', '#6488b8', 1, true), roughness: 0.95 }), 0, -0.07, 0.45);
  K.swR = [-0.47, 0.47].map((x) => { const r = add(K.sw, new THREE.SphereGeometry(0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe08a4a, { metalness: 0.6, roughness: 0.3, emissive: 0x8a4010, emissiveIntensity: 0.7 }), x, -0.11, 1.1); r.rotation.x = Math.PI; return r; });
  K.swCover = [-0.47, 0.47].map((x) => add(K.sw, new THREE.SphereGeometry(0.23, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: clothTex('#36598c', '#1d3558', '#6488b8', 0.3), roughness: 0.95 }), x, -0.1, 1.1));
  K.swCover.forEach((c) => (c.rotation.x = Math.PI));
}

// ---------- light, camera, modes ----------
function light(L, m) {
  const P = {
    cabin: { bg: 0xe8d8b8, fog: [0xe8d8b8, 30, 90], hemi: [0xfff2dc, 0x7a5a3a, 1.1], sun: [0xffe2b0, 2.4], dir: v3(-0.7, 0.8, 0.9) },
    shop: { bg: 0xe8dcc4, fog: [0xe8dcc4, 30, 90], hemi: [0xfff4e2, 0x8a6a4a, 1.25], sun: [0xfff0d0, 2.3], dir: v3(-0.4, 1, 0.5) },
  }[m];
  L.scene.background = new THREE.Color(P.bg); L.scene.fog.color.setHex(P.fog[0]); L.scene.fog.near = P.fog[1]; L.scene.fog.far = P.fog[2];
  K.hemi.color.setHex(P.hemi[0]); K.hemi.groundColor.setHex(P.hemi[1]); K.hemi.intensity = P.hemi[2]; K.sun.color.setHex(P.sun[0]); K.sun.intensity = P.sun[1]; K.sunDir = P.dir;
}
function cam(L, E, T, fov = 40) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(K.sunDir.clone().multiplyScalar(25)); }
function mode(L) {
  K.T.g.visible = true; K.TA.g.visible = K.TB.g.visible = false; K.T.riveted = false; K.T.g.position.set(0, 0, 0); K.T.g.rotation.set(0, 0, 0); K.T.g.scale.setScalar(1);
  K.letter.visible = K.env.visible = K.pat.visible = K.quill.visible = false; K.ham.visible = false; K.nails.visible = false; K.puff.visible = false; K.D.riveted = false;
}
function dust(t) { const d = new THREE.Object3D(); for (let i = 0; i < 80; i++) { d.position.set(-6 + 7 * hash(i, 1) + 0.2 * Math.sin(t * 0.4 + i), -9 + 11 * ((hash(i, 2) + t * 0.02 * (0.5 + hash(i, 3))) % 1), 0.6 + 4 * hash(i, 4)); d.updateMatrix(); K.dust.setMatrixAt(i, d.matrix); } K.dust.instanceMatrix.needsUpdate = true; }
function sway(o, t, a = 0.012) { o.rotation.z = a * Math.sin(t * 1.3); }
// hook chain state at chain time tc: pops along the right edge, tear front, rip, the wedge + file + nails falling to the floor
function hookState(tc) {
  const pops = []; let n = 0; POPS.forEach((t0, i) => { if (i < NR) { pops.push([i, t0]); if (tc >= t0) n = i + 1 + clamp((tc - t0) / 0.12) - 1; } });
  const np = POPS.filter((t0) => tc >= t0).length; const last = POPS[np - 1] ?? -9;
  const tf = clamp(0.12 + (np - 1 + ease(clamp((tc - last) / 0.12))) / NR * 0.7);
  const open = ease(clamp((tc - RIP) / 0.3));
  return { pops, s: { load: 1 - 0.85 * seg(tc, RIP + 0.1, RIP + 0.4), tf: tf + 0.15 * open, open: Math.max(open, 0.3 + 0.25 * clamp(tc / RIP)) }, np };
}
function wedgeAt(tc) {   // in the pocket until RIP, out through the torn corner, then free fall to the floor
  if (tc < RIP) { const j = 0.04 * Math.sin(tc * 23) * (tc > -2 ? 1 : 0); return { pos: W_IN.clone().add(v3(0, -0.03 * clamp((tc + 1.3) / 6) + j * 0.3, 0)), rot: [0.08, 0, 0.05 + j] }; }
  const a = tc - RIP; const out = ease(clamp(a / 0.3)); const p = W_IN.clone().add(v3(0.55 * out, -0.25 * out, 0.55 * out));
  const fa = Math.max(0, a - 0.25); p.y -= 0.5 * 26 * fa * fa * (1 + fa); p.x += 0.4 * fa;
  if (p.y < FLOORY + 0.32) p.y = FLOORY + 0.32;
  const landed = p.y <= FLOORY + 0.33; return { pos: p, rot: landed ? [Math.PI / 2, 0.4, 0.15] : [0.08 + 3 * fa, 0, 0.05 + out * 0.6 + 2 * fa] };
}
function fileAt(tc) { if (tc < RIP + 0.12) return { pos: F_IN.clone(), rot: [0.05, 0, -0.1] }; const a = tc - RIP - 0.12, p = F_IN.clone().add(v3(0.3 * ease(clamp(a / 0.3)), 0, 0.5 * ease(clamp(a / 0.3))));
  const fa = Math.max(0, a - 0.2); p.y -= 0.5 * 26 * fa * fa * (1 + fa); p.x += 0.9 * fa; if (p.y < FLOORY + 0.12) p.y = FLOORY + 0.12; const landed = p.y <= FLOORY + 0.13; return { pos: p, rot: landed ? [Math.PI / 2, 0, 1.2] : [3 * fa, 0, -0.1 - 4 * fa] }; }
function nailsAt(tc) {
  const d = new THREE.Object3D(); K.nails.visible = tc > RIP;
  for (let i = 0; i < 10; i++) { const a = tc - RIP - 0.05 - 0.04 * i; const p = v3(PX + 0.6, -1.1, PZ + 0.5);
    if (a < 0) { d.scale.setScalar(0); } else { d.scale.setScalar(1); p.x += (0.3 + 0.5 * hash(i, 1)) * a; p.z += (0.4 + 0.6 * hash(i, 2)) * a; p.y -= 0.5 * 26 * a * a * (1 + a); if (p.y < FLOORY + 0.03) { p.y = FLOORY + 0.03; p.x += 0.6 * (hash(i, 3) - 0.5); p.z += 0.5 * hash(i, 4); } }
    d.position.copy(p); d.rotation.set(p.y <= FLOORY + 0.04 ? Math.PI / 2 : a * 9 + i, i, a * 6); d.updateMatrix(); K.nails.setMatrixAt(i, d.matrix); }
  K.nails.instanceMatrix.needsUpdate = true;
  K.puff.visible = tc > FLOOR; if (K.puff.visible) { const u = clamp((tc - FLOOR) / 1.4); for (let i = 0; i < 16; i++) { const an = i * 2.4; d.position.set(PX + 1.1 + Math.cos(an) * (0.3 + 1.4 * u), FLOORY + 0.15 + 0.5 * u * hash(i, 1), PZ + 0.9 + Math.sin(an) * (0.3 + 1.0 * u)); d.scale.setScalar((0.4 + 1.0 * u) * (1 - u)); d.updateMatrix(); K.puff.setMatrixAt(i, d.matrix); } K.puff.instanceMatrix.needsUpdate = true; }
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.5) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.12)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.15, dur)); }
function title(L, a = 1) { L.text('Why do jeans have', 540, 245, 78, '#ffffff', a); L.text('METAL STUDS?', 540, 375, 124, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function burst(L, p, t0, t, r = 50, col = '#ffffff') { const u = t - t0; if (!p || u < 0 || u > 0.3) return; const c = L.ctx; c.save(); c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha = 1 - u / 0.3;
  for (let i = 0; i < 9; i++) { const a = Math.PI * 2 * i / 9 + 0.2, d0 = r * (0.6 + u * 2), d1 = d0 + 30; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1); c.stroke(); } c.restore(); }
function ring(L, p, r, a, col = '#ffd23f', t = 0) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(p[0], p[1], r * (1 + 0.06 * Math.sin(t * 7)), 0, 7); c.stroke(); c.restore(); }
function year(L, s, a, y = 560, size = 130, w = 460) { if (a <= 0) return; const c = L.ctx; const sc = 1 + 0.4 * (1 - ease(clamp(a * 1.6))); c.save(); c.globalAlpha = clamp(a * 2); c.translate(540, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(-w / 2, -110, w, 160, 26); c.fill(); c.restore(); L.text(s, 540, y + 8 * sc, size * sc, '#ffd23f', clamp(a * 2), 'center', 'Space Grotesk', 0); }
function flow(L, from, to, t, a, col = '#ff5a4a') { if (!from || !to || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col;   // dots streaming along a line (where the pull goes)
  for (let k = 0; k < 6; k++) { const u = (t * 0.9 + k / 6) % 1; c.beginPath(); c.arc(lerp(from[0], to[0], u), lerp(from[1], to[1], u), 9 + 6 * u, 0, 7); c.fill(); } c.restore(); }

// framing on the hanging trousers' pocket (pocket centre ~ (1.15, -1.5, 0.27))
function pocketCam(L, dist, dx = 0, dy = 0, tgt = v3(1.25, -1.05, 0.3), fov = 40, yaw = -0.08) { cam(L, v3(tgt.x + Math.sin(yaw) * dist + dx, tgt.y + 0.45 + dy, tgt.z + Math.cos(yaw) * dist), tgt, fov); }
function hookDraw(L, tc, t, base) {   // POP words + bursts at each pop in this scene's time
  POPS.forEach((t0, i) => { const tl = t0 - base; if (tl < -0.01 || i >= NR) return; const p = L.project(K.T.world(K.T.pt(1 - EPS, 1 - (i + 0.5) / NR * (1 - EPS))));
    burst(L, p, tl, t, 34); pop(L, 'POP!', i % 2 ? 300 : 790, i % 2 ? 1210 : 1120, tl, t, '#ffd23f', 84, 0.42); });
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // frame 0: the corner stitches of a loaded pocket are already popping; POP every 0.42 s, the flap peels
    mode(L); light(L, 'cabin'); dust(t); sway(K.T.g, t, 0.006);
    const hs = hookState(t); K.T.update(t, hs.s, hs.pops); K.T.tools(wedgeAt(t), fileAt(t)); nailsAt(t);
    const u = seg(t, 0, T); pocketCam(L, lerp(6.0, 5.5, u), 0.1, 0, v3(1.35, -1.05, 0.3), 40, lerp(0.26, 0.2, u));
    return (L) => { title(L); hookDraw(L, t, t, 0); };
  },
  s1(L, t, T) {   // more pops, the corner rips open, the wedge + file + nails fall; camera follows them down to the floor (CLANK)
    mode(L); light(L, 'cabin'); const tc = L.T.h + t; dust(tc); sway(K.T.g, tc, 0.006 + 0.03 * Math.exp(-Math.max(0, tc - RIP) * 2) * (tc > RIP ? 1 : 0));
    const hs = hookState(tc); K.T.update(tc, hs.s, hs.pops); K.T.tools(wedgeAt(tc), fileAt(tc)); nailsAt(tc);
    const r = RIP - L.T.h, f = FLOOR - L.T.h;
    const dn = seg(t, r + 0.25, f + 0.1);
    const E = v3(lerp(2.4, 2.2, dn), lerp(-0.6, FLOORY + 2.6, dn), lerp(5.2, 6.6, dn) - 0.6 * seg(t, f, T));
    const Tg = v3(lerp(1.35, 1.6, dn), lerp(-1.05, FLOORY + 1.2, dn), lerp(0.3, 0.8, dn)); const k = seg(t, f + 0.15, f + 0.75);
    cam(L, E.lerp(v3(2.0, -3.4, 18.0), k), Tg.lerp(v3(0.8, -4.9, 0.5), k), 40);
    return (L) => {
      hookDraw(L, tc, t, L.T.h);
      const pr = L.project(K.T.world(K.T.pt(0.9, 0.85))); pop(L, 'RIIIP!', 560, 1050, r, t, '#ff8a3d', 130, 0.8); burst(L, pr, r, t, 70, '#ffd23f');
      pop(L, 'CLANK!', 540, 980, f, t, '#ffd23f', 120, 0.7);
      L.tag('LOADED WITH TOOLS', 540, 300, 50, '#ffffff', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.2)) * (1 - seg(t, r - 0.2, r)));
      L.tag('STITCH… BY STITCH', 540, 300, 52, '#ffd23f', seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.2)));
    };
  },
  s2(L, t, T) {   // THE CAUSE: rewind to a fresh loaded pocket, straight on; the pull streams into the corner stitches (red), gauge climbs to red, 3 POPs
    mode(L); light(L, 'cabin'); dust(t + 7);
    const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0); const hot = seg(t, p1, p2 + 1.2);
    const pops = S2POPS.map((t0, i) => [i, t0]); const np = S2POPS.filter((x) => t >= x).length;
    K.T.update(t, { load: 1 + 0.08 * Math.sin(t * 6) * hot, tf: 0.06 * np, open: 0 }, pops, hot);
    K.T.tools({ pos: W_IN.clone().add(v3(0, -0.02 * Math.sin(t * 6) * hot, 0)), rot: [0.08, 0, 0.05] }, { pos: F_IN, rot: [0.05, 0, -0.1] });
    const u = seg(t, 0, T); cam(L, v3(lerp(1.5, 1.75, u), lerp(-0.8, -0.65, u), lerp(5.4, 4.7, u)), v3(lerp(1.3, 1.5, u), lerp(-1.1, -0.95, u), 0.3), 40);
    return (L) => {
      L.tag('THE CAUSE?', 540, 300, 62, '#ffffff', seg(t, 0.05, 0.25) * (1 - seg(t, p1 - 0.15, p1)));
      L.tag('STRESS POINT', 540, 300, 64, '#ff8a3d', seg(t, p1, p1 + 0.2));
      const c = L.project(K.T.world(K.T.pt(1 - EPS, 0.9))), w = L.project(K.T.world(W_IN.clone().add(v3(0, -0.3, 0.15))));
      ring(L, c, 85, seg(t, p1 + 0.1, p1 + 0.4), '#ff5a4a', t);
      if (w) { L.arrow(w[0], w[1] - 40, w[0], w[1] + 150, '#ffd23f', seg(t, 0.3, 0.6), 10); L.tag('WEIGHT', w[0] - 150, w[1] + 120, 36, '#ffd23f', seg(t, 0.4, 0.7)); }
      flow(L, w, c, t, seg(t, p2, p2 + 0.3), '#ff5a4a');
      L.gauge(clamp(0.2 + 0.85 * seg(t, p2, p2 + 2.0)), seg(t, p2 - 0.1, p2 + 0.2), 'PULL ON THE CORNER STITCHES', 0.82, 470);
      S2POPS.forEach((t0) => { burst(L, c, t0, t, 40); pop(L, 'SNAP!', 780, 1200, t0, t, '#ffd23f', 90); });
    };
  },
  s3(L, t, T) {   // RENO ~1870: the tailor's shop, sun through a desert window, a pair of off-white duck trousers on the cutting bench, shears snipping
    mode(L); light(L, 'shop'); K.T.g.visible = false;
    K.D.update(t, { load: 0, tf: 0, open: 0 }, []); K.D.tools({ vis: false }, { vis: false });
    const sn = (x) => 0.35 * Math.abs(Math.sin(x * 4)); K.bl[0].rotation.y = sn(t); K.bl[1].rotation.y = -sn(t);
    const p2 = L.P('s3', 2, 0), p4 = L.P('s3', 4, 0);
    const u = seg(t, 0, T); cam(L, SHOP.clone().add(v3(lerp(-3.5, 2.0, u), lerp(9.5, 8.2, u), lerp(11.5, 9.0, u))), SHOP.clone().add(v3(lerp(-2.0, 1.0, u), lerp(2.2, 0.4, u), lerp(-3.5, -2.8, u))), 42);
    return (L) => {
      year(L, 'c. 1870', seg(t, 0.05, 0.4) * (1 - seg(t, p2 - 0.2, p2)), 560, 110, 520);
      L.tag('RENO, NEVADA', 540, 300, 60, '#ffffff', seg(t, 0.2, 0.45));
      L.tag('TAILOR: JACOB DAVIS', 540, 405, 46, '#ffd23f', seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.3)));
      L.tag('FOR A WOODCUTTER', 540, 495, 46, '#ffb25a', seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)));
      L.tag('"TOUGH ENOUGH"', 540, 1180, 56, '#ffffff', seg(t, p4, p4 + 0.2) * (1 - seg(t, L.P('s3', 5, 0) - 0.2, L.P('s3', 5, 0))));
    };
  },
  s4(L, t, T) {   // copper rivets (tin, then the horse blanket strap), then the hammer sets a rivet into each pocket corner (CLANK, CLANK)
    mode(L); light(L, 'shop'); K.T.g.visible = false; K.D.tools({ vis: false }, { vis: false });
    const p1 = L.P('s4', 1, 0), p2 = L.P('s4', 2, 0); const set = S4HITS.filter((x) => t >= x - 0.02).length;
    K.D.riveted = set > 0; K.D.update(t, { load: 0, tf: 0, open: 0 }, []); if (set === 1) K.D.rv[0].visible = false;
    K.ham.visible = t > p2 - 0.3;
    if (K.ham.visible) {   // hammer pivots at its handle end; head comes down on the active corner
      const k = t < S4HITS[0] + 0.12 ? 1 : 0; const tgt = K.D.world(K.D.pt(k ? 1 - EPS * 1.4 : EPS * 1.4, 1 - EPS * 1.6)); K.shop.worldToLocal(tgt);
      const hit = S4HITS[k ? 0 : 1]; const ph = (t - hit); const up = ph < -0.28 ? 0.6 : ph < 0 ? 0.6 * (1 - ease(clamp((ph + 0.28) / 0.28))) : 0.6 * ease(clamp(ph / 0.35));
      K.ham.position.set(tgt.x - 1.7, tgt.y + 0.05, tgt.z); K.ham.rotation.set(0, 0, up);
    }
    let E, Tg;
    if (t < p1 - 0.1) { const u = seg(t, 0, p1); E = SHOP.clone().add(v3(lerp(-1.5, -2.2, u), lerp(3.4, 2.9, u), lerp(4.6, 4.1, u))); Tg = SHOP.clone().add(v3(-3.8, 0.3, 1.2)); }
    else if (t < p2 - 0.2) { const u = seg(t, p1 - 0.1, p1 + 0.5); E = SHOP.clone().add(v3(lerp(-2.2, -7.0, u), lerp(2.9, 3.4, u), lerp(4.1, 8.6, u))); Tg = SHOP.clone().add(v3(lerp(-3.8, -9.0, u), lerp(0.3, 2.1, u), lerp(1.2, 2.4, u))); }
    else { const c = K.D.world(K.D.pt(0.5, 0.97)); const u = seg(t, p2 - 0.2, p2 + 0.4); E = c.clone().add(v3(lerp(-3.0, -0.4, u), lerp(3.0, 4.4, u), lerp(7.2, 4.6, u))); Tg = c.clone().add(v3(0, 0, 0.2)); }
    cam(L, E, Tg, 40);
    return (L) => {
      L.tag('COPPER RIVETS', 540, 300, 62, '#ffb27a', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.15, p1)));
      L.tag('FROM HORSE BLANKETS', 540, 300, 54, '#ffffff', seg(t, p1 + 0.2, p1 + 0.45) * (1 - seg(t, p2 - 0.3, p2 - 0.1)));
      if (t > p1 && t < p2 - 0.2) K.rackR.forEach((r, i) => ring(L, L.project(r.getWorldPosition(v3(0, 0, 0))), 42, seg(t, p1 + 0.3 + 0.2 * i, p1 + 0.5 + 0.2 * i), '#ffd23f', t));
      S4HITS.forEach((h, i) => { const p = L.project(K.D.world(K.D.pt(i ? EPS * 1.4 : 1 - EPS * 1.4, 1 - EPS * 1.6))); burst(L, p, h, t, 40, '#ffd23f'); pop(L, 'CLANK!', i ? 330 : 750, 1120, h, t, '#ffd23f', 104); });
      L.tag('RIVET THE CORNERS', 540, 300, 54, '#ffd23f', seg(t, S4HITS[0] - 0.1, S4HITS[0] + 0.1));
    };
  },
  s5(L, t, T) {   // back in the cabin: riveted pocket, the wedge drops in (CLANK), then the file; the pull streams into the rivet, gauge stays green: IT HOLDS
    mode(L); light(L, 'cabin'); dust(t + 15); K.T.riveted = true;
    const d0 = S5DROP[0], d1 = S5DROP[1];
    const wy = t < d0 ? 1.8 * (1 - ease(clamp((t - d0 + 0.45) / 0.45))) : -0.06 * Math.exp(-(t - d0) * 6) * Math.cos((t - d0) * 30);
    const fy = t < d1 ? 2.0 * (1 - ease(clamp((t - d1 + 0.45) / 0.45))) + (t < d1 - 0.45 ? 9 : 0) : 0;
    const load = 0.2 + 0.6 * seg(t, d0 - 0.02, d0 + 0.1) + 0.25 * seg(t, d1 - 0.02, d1 + 0.1) + 0.06 * Math.exp(-Math.max(0, t - d0) * 5) * (t > d0 ? 1 : 0);
    K.T.update(t, { load, tf: 0, open: 0 }, []); K.T.tools({ pos: W_IN.clone().add(v3(0, wy, 0)), rot: [0.08, 0, 0.05] }, { pos: F_IN.clone().add(v3(0, fy, 0)), rot: [0.05, 0, -0.1], vis: t > d1 - 0.5 });
    sway(K.T.g, t, 0.006 + 0.02 * Math.exp(-Math.max(0, t - d0) * 3) * (t > d0 ? 1 : 0));
    const u = seg(t, 0, T); cam(L, v3(lerp(1.4, 1.9, u), lerp(-0.3, -0.55, u), lerp(6.0, 5.0, u)), v3(lerp(1.3, 1.55, u), lerp(-1.0, -0.95, u), 0.3), 40);
    return (L) => {
      L.tag('LOAD IT AGAIN', 540, 300, 60, '#ffffff', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s5', 1, 0) - 0.15, L.P('s5', 1, 0))));
      pop(L, 'CLANK!', 300, 1180, d0, t, '#ffd23f', 104); pop(L, 'CLANK!', 780, 1180, d1, t, '#ffd23f', 96);
      const r = L.project(K.T.rv[1].getWorldPosition(v3(0, 0, 0))), w = L.project(K.T.world(W_IN.clone().add(v3(0, -0.3, 0.15))));
      const a = seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.2)); flow(L, w, r, t, a, '#6fd3ff'); ring(L, r, 60, a, '#6fd3ff', t);
      if (r) L.tag('METAL TAKES THE PULL', 540, 300, 46, '#6fd3ff', a);
      L.gauge(clamp(0.18 + 0.12 * seg(t, d0, d1 + 0.5)), seg(t, L.P('s5', 1, 0.3), L.P('s5', 1, 0.6)), 'PULL ON THE STITCHES', 0.82, 470);
      L.tag('IT HOLDS!', 540, 1180, 72, '#5fe08a', seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.2))); mark(L, 540, 1010, true, seg(t, L.P('s5', 3, 0.2), L.P('s5', 3, 0.5)));
    };
  },
  s6(L, t, T) {   // the letter (quill), folded into an envelope to San Francisco; then the patent sheet: 20 MAY 1873, No. 139,121
    mode(L); light(L, 'shop'); K.T.g.visible = false; K.D.tools({ vis: false }, { vis: false }); K.D.riveted = true; K.D.update(t, { load: 0, tf: 0, open: 0 }, []);
    const p1 = L.P('s6', 1, 0), p3 = L.P('s6', 3, 0);
    const L0 = v3(4.6, 0, 4.3); K.letter.visible = t < p3 + 0.2; K.letter.position.copy(L0).add(v3(0, 0.02, 0));
    K.quill.visible = t < p1 + 0.3; K.quill.position.copy(L0).add(v3(-0.9 + 1.6 * ((t * 0.5) % 1), 0.05 + 0.05 * Math.abs(Math.sin(t * 9)), 0.6 - 0.36 * Math.floor((t * 0.5) % 6))); K.quill.rotation.set(-0.5, 0, -0.5);
    const ev = seg(t, p1 + 0.1, p1 + 0.6); K.env.visible = ev > 0 && t < p3 + 0.2; K.env.position.copy(L0).add(v3(lerp(5, 0, ev), 0.06, lerp(0.5, 0, ev)));
    const pt = seg(t, p3 - 0.15, p3 + 0.3); K.pat.visible = t > p3 - 0.15; K.pat.position.copy(L0).add(v3(0, 0.1 + 2.5 * (1 - pt), 0)); K.pat.rotation.set(-Math.PI / 2, 0, -0.06 + 0.4 * (1 - pt));
    const u = seg(t, 0, T); cam(L, SHOP.clone().add(L0).add(v3(lerp(0.4, 0.2, u), lerp(7.8, 7.0, u), lerp(2.6, 2.2, u))), SHOP.clone().add(L0).add(v3(0, 0, -0.1)), 42);
    return (L) => {
      L.tag("COULDN'T AFFORD THE PATENT", 540, 300, 44, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.1, p1 + 0.1)));
      L.tag('TO: LEVI STRAUSS', 540, 300, 56, '#ffd23f', seg(t, L.P('s6', 2, 0) - 0.2, L.P('s6', 2, 0)) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      L.tag('HIS CLOTH SUPPLIER · SAN FRANCISCO', 540, 380, 34, '#ffffff', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)) * (1 - seg(t, p3 - 0.3, p3 - 0.1)));
      year(L, '20 MAY 1873', seg(t, p3, p3 + 0.35), 320, 96, 700);
      L.stamp('PATENTED', 540, 1160, '#d33b2c', seg(t, p3 + 0.15, p3 + 0.32), 92, -0.08);
      L.tag('U.S. PATENT No. 139,121', 540, 1300, 44, '#ffffff', seg(t, L.P('s6', 4, 0.5), L.P('s6', 4, 0.8)));
    };
  },
  s7(L, t, T) {   // back-pocket rivets scrape a varnished chair seat (scratches build up), then 1937: the rivets disappear under denim
    mode(L); light(L, 'shop'); K.T.g.visible = false;
    const p1 = L.P('s7', 1, 0), p2 = L.P('s7', 2, 0);
    const slide = t < p2 ? Math.sin(t * 3.2) * 0.45 : Math.sin(p2 * 3.2) * 0.45 * (1 - seg(t, p2, p2 + 0.5));
    const lift = seg(t, p2 + 0.1, p2 + 0.7); K.sw.position.set(slide, 0.31 + 2.2 * lift, 0.6 * lift); K.sw.rotation.set(-2.3 * lift, 0, 0.04 * Math.sin(t * 3.2) * (1 - lift));
    const hidden = seg(t, L.P('s7', 2, 0.6), L.P('s7', 3, 0.2)); K.swR.forEach((r) => (r.scale.setScalar(1 - 0.6 * hidden))); K.swCover.forEach((c) => { c.visible = hidden > 0.01; c.scale.set(hidden, hidden, hidden); });
    const n = Math.floor(seg(t, 0.4, p2) * 26); if (n !== K.nScr) { K.nScr = n; const c = K.scratchCv.getContext('2d'), w = 1024, h = 512;
      c.fillStyle = '#7a3a1c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(40,16,6,${0.25 + 0.2 * hash(i, 1)})`; c.lineWidth = 2; c.beginPath(); const y = hash(i, 2) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8, w * 0.6, y - 8, w, y); c.stroke(); }
      const gl = c.createLinearGradient(0, 0, w, h); gl.addColorStop(0, 'rgba(255,240,220,0.18)'); gl.addColorStop(0.5, 'rgba(255,240,220,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) for (const zr of [0.83]) { c.strokeStyle = `rgba(255,236,206,${0.75 + 0.25 * hash(i, 5)})`; c.lineWidth = 3 + 3 * hash(i, 6); const y = h * (zr + 0.04 * (hash(i, 7) - 0.5)) + (zr > 0.34 ? 0 : 0); const x0 = w * (0.36 + 0.06 * hash(i, 8)), x1 = w * (0.58 + 0.06 * hash(i, 9));
        c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y + 6 * (hash(i, 10) - 0.5)); c.stroke(); }
      K.scratchTx.needsUpdate = true; }
    let E, Tg; const u = seg(t, 0, p2); E = SEAT.clone().add(v3(lerp(1.4, 0.9, u), lerp(0.92, 0.88, u), lerp(3.5, 3.3, u))); Tg = SEAT.clone().add(v3(0.1, 0.05, 0.9));
    const k = seg(t, p2 + 0.1, p2 + 0.8); K.seat.updateMatrixWorld(true); const rm = K.swR[0].getWorldPosition(v3(0, 0, 0)).add(K.swR[1].getWorldPosition(v3(0, 0, 0))).multiplyScalar(0.5).add(v3(0, -0.15, 0));
    E.lerp(rm.clone().add(v3(0.1, 0.9, 5.2)), k); Tg.lerp(rm, k);
    cam(L, E, Tg, 40);
    return (L) => {
      if (t < p2) K.swR.forEach((r, i) => ring(L, L.project(r.getWorldPosition(v3(0, 0, 0))), 70, seg(t, 0.3 + 0.2 * i, 0.6 + 0.2 * i) * (1 - seg(t, p2 - 0.3, p2)), '#ffd23f', t));
      L.tag('BACK-POCKET RIVETS', 540, 300, 54, '#ffb27a', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.1, p1)));
      L.tag('SCRATCHED SADDLES', 540, 300, 54, '#ffffff', seg(t, p1, p1 + 0.2) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('+ FURNITURE', 540, 380, 50, '#ffd23f', seg(t, L.P('s7', 1, 0.55), L.P('s7', 1, 0.75)) * (1 - seg(t, p2 - 0.2, p2)));
      if (t > p1 && t < p2) { const p = L.project(K.swR[0].getWorldPosition(v3(0, 0, 0))); if (p && Math.abs(Math.cos(t * 3.2)) > 0.4) { const c = L.ctx; c.save(); c.fillStyle = '#fff3c8'; for (let i = 0; i < 5; i++) { c.globalAlpha = 0.7 * hash(i, Math.floor(t * 20)); c.beginPath(); c.arc(p[0] + 40 * (hash(i, Math.floor(t * 20) + 3) - 0.5), p[1] + 20 * hash(i, 9), 4, 0, 7); c.fill(); } c.restore(); } }
      year(L, '1937', seg(t, p2, p2 + 0.35), 320);
      L.tag('HIDDEN UNDER THE DENIM', 540, 1180, 50, '#5fe08a', seg(t, L.P('s7', 3, 0.2), L.P('s7', 3, 0.45)));
    };
  },
  s8(L, t, T) {   // same load, one after the other (vertical frame): stitches only -> POP POP RIIIP, wedge drops; riveted -> holds; logo slam
    mode(L); light(L, 'cabin'); dust(t + 30); const sw = L.P('s8', 1, 0) - 0.12; K.T.g.visible = false; const A = t < sw;
    K.TA.g.visible = A; K.TB.g.visible = !A; K.TA.g.position.set(0, 0, 0); K.TB.g.position.set(0, 0, 0); K.TA.g.scale.setScalar(1); K.TB.g.scale.setScalar(1);
    const np = S8POPS.filter((x) => t >= x).length, open = ease(clamp((t - S8RIP) / 0.3));
    if (A) { K.TA.update(t, { load: 1 - 0.8 * open, tf: clamp(np / 6) * 0.75 + 0.15 * open, open }, S8POPS.map((x, i) => [i * 2, x]));
      const a = t - S8RIP, fa = Math.max(0, a - 0.2), wp = W_IN.clone().add(v3(0.5 * ease(clamp(a / 0.25)), -0.5 * 26 * fa * fa, 0.5 * ease(clamp(a / 0.25))));
      K.TA.tools({ pos: t < S8RIP ? W_IN : wp, rot: [0.08 + 3 * fa, 0, 0.05 + 2 * fa] }, { pos: F_IN, rot: [0.05, 0, -0.1], vis: t < S8RIP + 0.1 });
      sway(K.TA.g, t, 0.006 + 0.03 * (t > S8RIP ? Math.exp(-a * 2) : 0)); }
    else { K.TB.update(t, { load: 1 + 0.05 * Math.exp(-(t - sw) * 4), tf: 0, open: 0 }, []); K.TB.tools({ pos: W_IN, rot: [0.08, 0, 0.05] }, { pos: F_IN, rot: [0.05, 0, -0.1] }); sway(K.TB.g, t, 0.008); }
    const u = seg(t, 0, T); pocketCam(L, lerp(6.4, 6.0, u), 0.1, 0.2, v3(1.25, -1.25, 0.3), 40, -0.06);
    return (L) => {
      const fade = 1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0.15));
      L.tag('STITCHES ONLY', 540, 300, 56, '#ff8a7a', A ? seg(t, 0.05, 0.25) : 0);
      S8POPS.forEach((t0, i) => pop(L, 'POP!', i % 2 ? 300 : 790, i % 2 ? 1210 : 1120, t0, t, '#ffd23f', 80, 0.35));
      if (A) pop(L, 'RIIIP!', 560, 1050, S8RIP, t, '#ff8a3d', 120, 0.6); mark(L, 540, 470, false, A ? seg(t, S8RIP + 0.05, S8RIP + 0.2) : 0, 0.9);
      L.tag('RIVETED', 540, 300, 60, '#5fe08a', A ? 0 : seg(t, sw, sw + 0.15) * fade); mark(L, 540, 470, true, A ? 0 : seg(t, sw + 0.2, sw + 0.4) * fade, 0.9);
      L.logoSlam(L.P('s8', 2, 0.5), t, 540, 900, 440);
    };
  },
  s9(L, t, T) {   // end card: the riveted pair hangs, loaded, swaying a little; guess the first pair's price; NEXT
    mode(L); light(L, 'cabin'); dust(t + 40); K.T.riveted = true; sway(K.T.g, t, 0.01);
    K.T.update(t, { load: 1, tf: 0, open: 0 }, []); K.T.tools({ pos: W_IN, rot: [0.08, 0, 0.05] }, { pos: F_IN, rot: [0.05, 0, -0.1] });
    const u = seg(t, 0, T); cam(L, v3(lerp(1.6, 1.0, u), lerp(-1.0, -0.8, u), lerp(8.4, 7.6, u)), v3(0.9, -1.4, 0.3), 40);
    const p3 = L.P('s9', 3, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 110, 200, 860, 470, q); L.text('GUESS:', 540, 285, 52, '#ffffff', q); L.text('WHAT DID THE FIRST', 540, 375, 60, COL.accent, q); L.text('PAIR COST?', 540, 455, 66, COL.accent, q);
      const b = seg(t, L.P('s9', 2, 0), L.P('s9', 2, 0.3)) * (1 - seg(t, p3 - 0.2, p3)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 555); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-90, -55, 180, 110, 26); c.fill(); c.restore(); L.text('$?', 540, 585, 84, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT YOUR PRICE ↓', 540, 640, 38, '#ffd23f', b);
      L.tag('NEXT: WHY DO FOOD CANS', 540, 300, 46, COL.accent, seg(t, p3 + 0.1, p3 + 0.4));
      L.tag('HAVE RIDGES?', 540, 375, 50, COL.accent, seg(t, p3 + 0.3, p3 + 0.6));
    };
  },
};
