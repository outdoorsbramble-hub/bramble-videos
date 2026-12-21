// ep09 low-poly: Why do power lines sag? — a tight line snaps in the cold, sag vs pull, 1998 ice storm, 2003 blackout (sagged into trees),
// engineers pick the sag between the coldest/iciest night and the hottest day.
// New for this episode (deliberately unlike ep06-ep08: skyscraper interior, metro tunnel/lab, rainy motorway):
// - a WINTER BLUE-HOUR valley (snow fields, dark evergreens, snowy ridges, 2D snowfall) and an ICE-STORM row (grey, freezing rain);
// - lattice PYLONS built from instanced members (legs, bracing, three crossarms, insulator strings), split at the waist so they can crumple;
// - live CATENARY conductors (tube rebuilt per frame from a sag value), ice sleeves + icicles, a SNAP with two halves whipping to the ground;
// - world-space SPARKS + a flash light; a SUMMER DUSK corridor with overgrown trees and a city whose lights go out in a wave;
// - 2D HUD: pull gauge, thermometer, sag dimension, current pulses along a projected line, a sag-design diagram.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.3,
  extra: { h: 1.0, s1: 0.3, s3: 0.5, s4: 0.6, s7: 1.2 },
  music: { mood: 'tension' },
  hot: ['sag', 'sag?', 'tight', 'froze', 'shrinks', 'cold', 'harder', 'snapped', 'purpose', 'less', 'more', 'pull', 'droopy', 'slack', 'lifts',
        'ice', 'weight', '1998', 'freezing', 'rain', 'days', '1,000', 'pylons', 'crumpled', 'millions', 'weeks', 'heat', 'stretches', '2003', 'hot',
        'huge', 'currents', 'trees', '50', 'million', 'loose', 'coldest', 'iciest', 'hottest', 'snap', 'droop', 'reason', 'wires', 'number', 'concrete', 'steel'],
  sfx: (L) => [
    ['h', 0.0, 'hum', 0.45], ['h', 0.0, 'wind', 0.3], ['h', 0.35, 'creak', 0.4], ['h', 0.9, 'crash', 0.75], ['h', 0.92, 'zap', 0.7], ['h', 2.05, 'thud', 0.4], ['h', 2.05, 'fizz', 0.35],
    ['s1', 0.0, 'hum', 0.35], ['s1', L.P('s1', 1, 0), 'wind', 0.35], ['s1', L.P('s1', 3, 0), 'creak', 0.45], ['s1', L.P('s1', 4, 0.5), 'creak', 0.5],
    ['s1', L.P('s1', 5, 0.35), 'crash', 0.75], ['s1', L.P('s1', 5, 0.37), 'zap', 0.7], ['s1', L.P('s1', 5, 0.35) + 1.1, 'thud', 0.35],
    ['s2', 0.0, 'hum', 0.3], ['s2', L.P('s2', 1, 0), 'whoosh', 0.3], ['s2', L.P('s2', 3, 0), 'wind', 0.3],
    ['s3', 0.0, 'rain', 0.4], ['s3', 3.0, 'rain', 0.4], ['s3', L.P('s3', 0, 0.3), 'creak', 0.4], ['s3', 6.0, 'rain', 0.4],
    ['s3', L.P('s3', 3, 0.1), 'rumble', 0.7], ['s3', L.P('s3', 3, 0.1) + 0.5, 'crash', 0.45], ['s3', L.P('s3', 3, 0.1) + 1.1, 'crash', 0.4], ['s3', L.P('s3', 3, 0.1) + 1.7, 'rumble', 0.5],
    ['s4', 0.0, 'hum', 0.4], ['s4', 3.9, 'hum', 0.45], ['s4', L.P('s4', 6, 0.3), 'zap', 0.9], ['s4', L.P('s4', 6, 0.3) + 0.15, 'crash', 0.4],
    ['s4', L.P('s4', 7, 0), 'whoosh', 0.35], ['s4', L.P('s4', 7, 0.3), 'thud', 0.3],
    ['s5', 0.0, 'whoosh', 0.25],
    ['s6', 0.0, 'hum', 0.35], ['s6', 0.0, 'wind', 0.3], ['s6', L.P('s6', 2, 0.4), 'clank', 0.3],
    ['s7', 0.0, 'hum', 0.3], ['s7', 3.8, 'hum', 0.3], ['s7', L.P('s7', 2, 0), 'clank', 0.25],
  ],
};
export const SRC = [
  ['s1', 2, 'SOURCES: Electrical Technology · HowEverythingWorks'],
  ['s2', 1, 'SOURCES: Electrical Easy · Electrical Technology'],
  ['s3', 1, 'SOURCES: Wikipedia · CBC · Hydro-Québec'],
  ['s4', 1, 'SOURCES: HowEverythingWorks · Electrical Technology'],
  ['s4', 2, 'SOURCES: Wikipedia · Scientific American · CBS'],
  ['s5', 0, 'SOURCES: Electrical Easy · US Bureau of Reclamation'],
];

// ---------- layout ----------
const SPAN = 150;                 // metres between pylons
const XS = 2600;                  // ice-storm row (far along the same flat strip; winter fog hides it)
const SX = -9000;                 // summer set origin
const ARMS = [[18, 5.5], [23.5, 6.8], [29, 5.0]];   // [arm height, arm reach]
const INS = 2.5;                  // insulator string length
const HERO = 0;                   // wire index: lowest arm, +z (camera) side
const R_C = 0.16, R_E = 0.1;      // drawn conductor radius (exaggerated for visibility), earth wire
const SAG_T = 0.7, SAG_N = 5.0;   // tight (simulation) / normal sag on a 150 m span

let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.05, ...o });
function rngf(seed) { let s = seed % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;

// ---------- pylon: instanced lattice members, split at the waist (y = 12) so it can crumple ----------
const WAIST = 12;
function hw(y) { return y <= 30 ? lerp(4.2, 1.2, y / 30) : lerp(1.2, 0.35, (y - 30) / 4); }
function pylonMembers() {
  const M = [], add = (a, b, th) => M.push([a, b, th]);
  const ys = [0, 3, 6, 9, 12, 15, 18, 20.75, 23.5, 26.25, 29, 31.5, 34];
  const cor = (y) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sx, sz]) => v3(sx * hw(y), y, sz * hw(y)));
  for (let i = 0; i + 1 < ys.length; i++) {
    const y0 = ys[i], y1 = ys[i + 1], c0 = cor(y0), c1 = cor(y1), th = y1 <= WAIST ? 0.34 : 0.24;
    for (let k = 0; k < 4; k++) {
      add(c0[k], c1[k], th);                                     // leg
      const n = (k + 1) % 4; add(c1[k], c1[n], 0.12);            // horizontal
      if (y1 <= 31.5) { add(c0[k], c1[n], 0.09); add(c0[n], c1[k], 0.09); }   // X bracing
    }
  }
  for (const [y, Z] of ARMS) for (const sd of [1, -1]) {
    const tip = v3(0, y, sd * Z), h = hw(y), ht = hw(y + 1.6);
    add(v3(h, y, sd * h), tip, 0.15); add(v3(-h, y, sd * h), tip, 0.15);
    add(v3(0, y + 1.6, sd * ht), tip, 0.13); add(v3(ht, y + 1.6, sd * ht), v3(0, y, sd * (h + (Z - h) * 0.5)), 0.08); add(v3(-ht, y + 1.6, sd * ht), v3(0, y, sd * (h + (Z - h) * 0.5)), 0.08);
    add(tip, tip.clone().add(v3(0, -INS, 0)), 0.07);              // insulator string core
  }
  add(v3(0, 34, 0), v3(0, 35.2, 0), 0.12);
  return M;
}
const MEMBERS = pylonMembers();
const ATTACH = []; for (const sd of [1, -1]) for (const [y, Z] of ARMS) ATTACH.push(v3(0, y - INS, sd * Z));   // wire order: +z low, mid, top, -z low, mid, top
ATTACH.push(v3(0, 35.2, 0));                                                                                 // 6 = earth wire
function instMembers(list, material, origin) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, list.length); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(), up = v3(0, 1, 0);
  list.forEach(([a, b, th], i) => { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).add(b).multiplyScalar(0.5).sub(origin); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(th, l, th); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  return im;
}
function makePylon(parent, x, z, steelM, discM, yaw = 0) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = yaw; parent.add(G);
  const lower = new THREE.Group(), upper = new THREE.Group(); upper.position.y = WAIST; G.add(lower, upper);
  const lo = MEMBERS.filter(([a, b]) => Math.max(a.y, b.y) <= WAIST + 0.01), hi = MEMBERS.filter(([a, b]) => Math.max(a.y, b.y) > WAIST + 0.01);
  lower.add(instMembers(lo, steelM, v3(0, 0, 0))); upper.add(instMembers(hi, steelM, v3(0, WAIST, 0)));
  // insulator discs (glass/porcelain caps) on every string
  const disc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 8), discM, 6 * 7); let k = 0; const o = new THREE.Object3D();
  for (const sd of [1, -1]) for (const [y, Z] of ARMS) for (let j = 0; j < 7; j++) { o.position.set(0, y - 0.35 - j * 0.3 - WAIST, sd * Z); o.updateMatrix(); disc.setMatrixAt(k++, o.matrix); }
  upper.add(disc);
  return { G, lower, upper };
}
function poseCollapse(p, u, dir = 1) {   // u 0..1: legs crumple, the top folds over along the line (x) and comes to rest near the ground
  const s = 1 - 0.88 * ease(u); p.lower.scale.y = s; p.lower.rotation.z = -dir * 0.12 * ease(u);
  p.upper.position.set(dir * 1.6 * ease(u), WAIST * s, 0); p.upper.rotation.z = -dir * 1.45 * Math.pow(clamp(u), 1.5);
}
function attachW(p, i) { p.G.updateMatrixWorld(true); return p.upper.localToWorld(ATTACH[i].clone().sub(v3(0, WAIST, 0))); }

// ---------- wires ----------
function spanPts(a, b, sag, n = 36, ground = 0.18) {
  const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; const p = a.clone().lerp(b, u); p.y -= 4 * sag * u * (1 - u); p.y = Math.max(ground, p.y); pts.push(p); }
  return pts;
}
function setTube(m, pts, r) {
  if (m.geometry) m.geometry.dispose();
  m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 6, false); m.visible = true;
}
function tubeMesh(parent, material) { const m = new THREE.Mesh(new THREE.BufferGeometry(), material); m.castShadow = true; parent.add(m); return m; }
function makeRow(parent, xs, z, mats, { ice = false } = {}) {
  const row = { parent, pylons: xs.map((x) => makePylon(parent, x, z, mats.steel, mats.disc)), spans: [] };
  for (let s = 0; s + 1 < xs.length; s++) {
    const ws = []; for (let w = 0; w < 7; w++) ws.push({ m: tubeMesh(parent, mats.wire), ice: ice ? tubeMesh(parent, mats.ice) : null });
    row.spans.push(ws);
  }
  return row;
}
function updateRow(row, sagOf, iceOf = null) {   // sagOf(spanIdx, wire) -> metres (or null to skip), iceOf -> extra radius
  row.spans.forEach((ws, s) => ws.forEach((w, i) => {
    const sag = sagOf(s, i); if (sag === null) return;
    const a = attachW(row.pylons[s], i), b = attachW(row.pylons[s + 1], i);
    const pts = spanPts(a, b, sag, 36).map((p) => row.parent.worldToLocal(p)); const r = i === 6 ? R_E : R_C; setTube(w.m, pts, r);
    if (w.ice) { const ir = iceOf ? iceOf(s, i) : 0; if (ir > 0.005) setTube(w.ice, pts, r + ir); else w.ice.visible = false; }
  }));
}
// the snapped line: two halves fall from the break, whip and come to rest hanging from the insulator and lying on the snow
function halfPts(att, brk, tau, dirSign, n = 30) {
  const Lh = att.distanceTo(brk), hA = att.y - 0.18, pts = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n; const o = att.clone().lerp(brk.clone().add(v3(0, SAG_T, 0)), s); o.y -= 4 * SAG_T * (s * 0.5) * (1 - s * 0.5);
    const l = s * Lh; const tgt = l < hA ? v3(att.x, att.y - l, att.z) : v3(att.x + dirSign * (l - hA) * 0.97, 0.18, att.z + 0.6 * Math.sin(s * 5));
    const w = ease(clamp(tau * (0.55 + 0.9 * s) / 1.35));
    const p = o.lerp(tgt, w); p.z += 1.6 * s * Math.sin(tau * 9) * Math.exp(-2.2 * tau) * (tau > 0 ? 1 : 0); p.y = Math.max(0.18, p.y); pts.push(p);
  }
  return pts;
}

// ---------- sparks (world space) + flash light ----------
class Sparks {
  constructor(parent, n = 160) {
    this.im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: 0xffd27a }), n); this.im.frustumCulled = false; parent.add(this.im); this.n = n; this.b = [];
    this.light = new THREE.PointLight(0xffc070, 0, 120, 1.6); parent.add(this.light);
  }
  reset() { this.b = []; }
  burst(p, t0, n = 60, spd = 9, size = 1) { this.b.push({ p: p.clone(), t0, n, spd, size }); }
  update(t) {
    const o = new THREE.Object3D(); let k = 0, flash = 0, fp = null;
    for (const B of this.b) {
      const u = t - B.t0; if (u < 0) continue; if (u < 0.35) { const f = (1 - u / 0.35) ** 2; if (f > flash) { flash = f; fp = B.p; } }
      for (let i = 0; i < B.n && k < this.n; i++) {
        const life = 0.7 + 0.8 * hash(i, 3); if (u > life) continue;
        const th = hash(i, 1) * Math.PI * 2, ph = (hash(i, 2) - 0.3) * Math.PI * 0.9, sp = B.spd * (0.4 + hash(i, 4));
        const vx = Math.cos(th) * Math.cos(ph) * sp, vy = Math.sin(ph) * sp, vz = Math.sin(th) * Math.cos(ph) * sp;
        const y = B.p.y + vy * u - 4.9 * u * u; if (y < 0.05) continue;
        o.position.set(B.p.x + vx * u, y, B.p.z + vz * u); o.scale.setScalar(B.size * (1 - u / life) * (0.6 + hash(i, 5))); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix);
      }
    }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
    this.light.intensity = flash * 900; if (fp) this.light.position.copy(fp);
    return { flash, fp };
  }
}

// ---------- city (summer set): instanced lit blocks in distance bands so the lights can go out in a wave ----------
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function buildCity(parent) {
  const R = rngf(7), tex = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#3e454b'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const lit = R() < 0.6; g.fillStyle = lit ? (R() < 0.8 ? '#ffd28a' : '#e2f0ff') : '#262b30'; g.fillRect(c * 8 + 2, r * 5 + 2, 5, 3); } });
  const dark = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#3a4046'; g.fillRect(0, 0, w, h); g.fillStyle = '#23272b'; for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) g.fillRect(c * 8 + 2, r * 5 + 2, 5, 3); });
  const NB = 6, bands = [];
  for (let b = 0; b < NB; b++) {
    const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.8, flatShading: true });
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), m, 400); im.count = 0; parent.add(im); bands.push(im); im.userData = { on: tex, off: dark };
  }
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  for (let tries = 0; tries < 6000; tries++) {
    const x = (R() - 0.5) * 2400, z = -560 - R() * 1300, d = Math.hypot(x * 0.8, z + 560);
    const b = Math.min(NB - 1, Math.floor(d / 230)), im = bands[b]; if (im.count >= 400) continue;
    const tall = R() < 0.07, w = 14 + R() * 24, dd = 14 + R() * 24, h = tall ? 70 + R() * 110 : 10 + R() * 34;
    m4.compose(v3(x, 0, z), new THREE.Quaternion(), v3(w, h, dd)); im.setMatrixAt(im.count, m4); col.setHSL(0.6, 0.06, 0.5 + R() * 0.35); im.setColorAt(im.count, col); im.count++;
  }
  return bands;
}

// ---------- background ridges (no peaks on the +x side, where the ice-storm row stands) ----------
function ridges(parent, cx, radius, seed, col, snowCap) {
  const R = rngf(seed), m = mat(col, { roughness: 1 }), sm = mat(0xf2f5f8);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + R() * 0.2; if (Math.cos(a) > 0.55) continue;
    const h = 140 + R() * 260, r = 200 + R() * 220, g = new THREE.ConeGeometry(r, h, 7, 3), p = g.attributes.position.array;
    for (let k = 0; k < p.length; k += 3) if (p[k + 1] > -h / 2 + 1) { p[k] += (R() - 0.5) * r * 0.3; p[k + 2] += (R() - 0.5) * r * 0.3; }
    g.computeVertexNormals(); const mm = new THREE.Mesh(g, m); mm.position.set(cx + Math.cos(a) * radius, h / 2 - 20, Math.sin(a) * radius); parent.add(mm);
    if (snowCap) { const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, h * 0.32, 7), sm); cap.position.set(mm.position.x, h - 20 - h * 0.16, mm.position.z); parent.add(cap); }
  }
}

function skyTex(top, hor) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.7, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

export function setup(L) {
  L.lights(v3(-0.4, 0.5, 0.8), 140); K = {};
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { win: skyTex('#0f1c3c', '#c3b2c8'), storm: skyTex('#59626c', '#b2bac0'), sum: skyTex('#34507e', '#f0b07a') };
  const steel = mat(0x8d979e, { metalness: 0.35, roughness: 0.55 }), disc = mat(0x6f8a96, { roughness: 0.3, metalness: 0.2 });
  const wire = mat(0x2e3338, { metalness: 0.5, roughness: 0.45 }), ice = mat(0xe4f3fb, { roughness: 0.15, transparent: true, opacity: 0.88, emissive: 0x30404a, emissiveIntensity: 0.4 });
  const mats = { steel, disc, wire, ice }; K.mats = mats;
  // WINTER (hero row at z = 0 around x 0..150) + ICE-STORM row further along the same flat strip
  K.win = new THREE.Group(); L.scene.add(K.win);
  K.fw = new Fields(K.win, { size: 9000, segs: 230, cell: 110, flat: 30, seed: 5, hedgeTrees: 2600, verge: null, pal: [0xeef3f7, 0xe3eaf0, 0xf6f8fa, 0xd9e2ea, 0xe8edf2] });
  K.fw.crowns.material.color.set(0x24402f); K.fw.mesh.material.roughness = 0.9;
  ridges(K.win, 0, 1500, 3, 0x4c5e74, true);
  K.row = makeRow(K.win, [-300, -150, 0, 150, 300, 450], 0, mats, { ice: true });
  K.halfA = tubeMesh(K.win, wire); K.halfB = tubeMesh(K.win, wire);
  K.storm = makeRow(K.win, [XS - 225, XS - 75, XS + 75, XS + 225, XS + 375, XS + 525], 0, mats, { ice: true });
  // icicles under the ice-storm close-up span (storm span 1, wire HERO)
  K.icicles = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 1, 5).translate(0, -0.5, 0).rotateX(0), ice, 60); K.icicles.count = 0; K.win.add(K.icicles);
  // SUMMER corridor + city
  K.sum = new THREE.Group(); K.sum.position.x = SX; L.scene.add(K.sum);
  K.fs = new Fields(K.sum, { size: 5000, segs: 160, cell: 90, flat: 30, seed: 12, hedgeTrees: 1400, verge: null });
  K.srow = makeRow(K.sum, [-300, -150, 0, 150, 300, 450], 0, mats);
  K.trees = []; const crownG = new THREE.IcosahedronGeometry(3.2, 1), trunkG = new THREE.CylinderGeometry(0.35, 0.5, 5, 6);
  const cm = mat(0x3f6e34), tm = mat(0x5a4030);
  for (const [x, z, s] of [[75, 5.8, 0.85], [50, -8, 0.9], [96, -6, 0.85], [-80, 7, 0.95], [-60, -6, 0.9], [220, 6, 1.0], [240, -7, 0.9], [-200, 8, 0.85], [110, -8, 0.95], [30, -9, 0.9]]) {
    const g = new THREE.Group(); const c = new THREE.Mesh(crownG, cm); c.position.y = 6.2; c.scale.set(1.1, 1, 1.1); c.castShadow = true; const tr = new THREE.Mesh(trunkG, tm); tr.position.y = 2.5;
    g.add(c, tr); g.position.set(x, 0, z); g.scale.setScalar(s); K.sum.add(g); K.trees.push(g);
  }
  K.city = buildCity(K.sum);
  K.sparks = new Sparks(L.scene);
  L.scene.fog = new THREE.Fog(0x9fb2d0, 200, 1100);
}

function mode(L, m) {   // 'win' | 'storm' | 'sum'
  K.win.visible = m !== 'sum'; K.sum.visible = m === 'sum'; K.mode = m;
  L.scene.background = K.bg[m];
  if (m === 'win') { L.scene.fog.color.set(0xc3b2c8); L.scene.fog.near = 220; L.scene.fog.far = 1100; K.hemi.color.set(0xc4d4f2); K.hemi.groundColor.set(0x56647c); K.hemi.intensity = 1.25; K.sun.color.set(0xcad8ff); K.sun.intensity = 1.25; }
  if (m === 'storm') { L.scene.fog.color.set(0xa6afb6); L.scene.fog.near = 90; L.scene.fog.far = 700; K.hemi.color.set(0xe0e6ea); K.hemi.groundColor.set(0x6a727a); K.hemi.intensity = 1.5; K.sun.color.set(0xeef2f6); K.sun.intensity = 0.7; }
  if (m === 'sum') { L.scene.fog.color.set(0xe4ac82); L.scene.fog.near = 300; L.scene.fog.far = 2700; K.hemi.color.set(0xffe2c6); K.hemi.groundColor.set(0x4c5a3e); K.hemi.intensity = 1.2; K.sun.color.set(0xffbf80); K.sun.intensity = 2.3; }
  K.halfA.visible = K.halfB.visible = false; K.icicles.count = 0; K.sparks.reset();
}
function cam(L, E, T, fov = 50) {
  L.camera.up.set(0, 1, 0); L.look(E, T, fov);
  const g = T.clone(); g.y = 0; K.sun.target.position.copy(g);
  const dir = K.mode === 'sum' ? v3(-0.75, 0.32, 0.55) : (K.mode === 'storm' ? v3(-0.3, 1, 0.4) : v3(-0.45, 0.42, 0.78));
  K.sun.position.copy(g).add(dir.multiplyScalar(260));
}
function finish(L, t) { if (K.mode === 'sum') K.fs.update(t, 0.25); else K.fw.update(t, K.mode === 'storm' ? 0.9 : 0.4); return K.sparks.update(t); }

// hero winter span: span index 2 (x 0..150). sagAll for the hero span wires; snap: tau >= 0 replaces the hero wire with two halves
const HS = 2, A0 = 0, B0 = SPAN;
function winter(L, { sag = SAG_N, snap = -1, frost = 0, hum = 0, t = 0 }) {
  updateRow(K.row, (s, i) => {
    if (s !== HS) return s === 0 || s === 4 ? SAG_N : SAG_N;                      // neighbouring spans: normal sag
    let sg = i === 6 ? sag * 0.85 : sag; if (i === HERO && hum > 0) sg += hum * 0.05 * Math.sin(t * 47);
    return sg;
  }, (s, i) => (s === HS ? frost : frost * 0.6));
  const hw_ = K.row.spans[HS][HERO];
  if (snap >= 0) {
    hw_.m.visible = false; if (hw_.ice) hw_.ice.visible = false;
    const a = attachW(K.row.pylons[HS], HERO), b = attachW(K.row.pylons[HS + 1], HERO), mid = a.clone().lerp(b, 0.5); mid.y -= SAG_T;
    setTube(K.halfA, halfPts(a, mid, snap, 1), R_C); setTube(K.halfB, halfPts(b, mid, snap, -1), R_C);
  }
}
const midHero = (sag) => { const a = attachW(K.row.pylons[HS], HERO), b = attachW(K.row.pylons[HS + 1], HERO); const m = a.clone().lerp(b, 0.5); m.y -= sag; return m; };
const tensionOf = (sag) => clamp(0.13 * SAG_N / sag, 0, 1.2);   // T ∝ 1/sag; normal sag -> 0.13 of the gauge... scaled below
const gaugeOf = (sag) => clamp(0.22 * SAG_N / sag * 0.65, 0, 1.08);   // 5 m -> 0.14 (safe), 0.7 m -> ~1.0 (red)

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do power lines', 540, 250, 84, '#ffffff', a); L.text('SAG?', 540, 420, 176, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function gauge(L, x, y, w, v, a, label = 'PULL ON THE WIRE', shake = 0, t = 0) {
  if (a <= 0) return; panel(L, x - 24, y - 70, w + 48, 150, a); const c = L.ctx; c.save(); c.globalAlpha = a;
  const zones = [[0, 0.55, '#2fae62'], [0.55, 0.8, '#f2b134'], [0.8, 1.0, '#e2402f']];
  for (const [p, q, col] of zones) { c.fillStyle = col; c.fillRect(x + w * p, y + 6, w * (q - p), 34); }
  const vv = clamp(v + shake * 0.02 * Math.sin(t * 53), 0, 1); const nx = x + w * vv;
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(nx, y + 2); c.lineTo(nx - 16, y - 24); c.lineTo(nx + 16, y - 24); c.closePath(); c.fill(); c.fillRect(nx - 4, y, 8, 46);
  c.restore();
  L.text(label, x, y - 30, 30, '#d6e4f0', a, 'left', 'JetBrains Mono', 6);
  const st = v < 0.55 ? ['SAFE', '#5fe08a'] : v < 0.8 ? ['HIGH', '#ffd23f'] : ['DANGER', '#ff4b3a'];
  L.text(st[0], x + w, y - 30, 32, st[1], a, 'right', 'JetBrains Mono', 6);
}
function thermo(L, x, y, h, v, a, lab = null) {   // v 0 (freezing) .. 1 (hot)
  if (a <= 0) return; panel(L, x - 50, y - 40, 100, h + 130, a); const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = '#e8eef2'; c.beginPath(); c.roundRect(x - 14, y, 28, h, 14); c.fill(); c.beginPath(); c.arc(x, y + h + 22, 30, 0, 7); c.fill();
  const col = v < 0.5 ? '#3aa6ff' : '#ff5a3a'; c.fillStyle = col; const fh = h * clamp(v * 0.9 + 0.05);
  c.beginPath(); c.roundRect(x - 8, y + h - fh, 16, fh + 10, 8); c.fill(); c.beginPath(); c.arc(x, y + h + 22, 22, 0, 7); c.fill(); c.restore();
  if (lab) L.text(lab, x, y - 54, 30, col, a, 'center', 'JetBrains Mono', 6);
}
function snow(L, t, a = 0.85, n = 110, wind = 30) {
  const c = L.ctx; c.save(); c.fillStyle = '#ffffff';
  for (let i = 0; i < n; i++) { const r0 = hash(i, 17), r1 = hash(i, 29), r2 = hash(i, 41); const sp = 70 + 110 * r2; const x = ((r0 * 1260 + t * wind + Math.sin(t * 1.3 + i) * 18) % 1260) - 90, y = ((r1 * 2000 + t * sp) % 2000) - 40; c.globalAlpha = a * (0.4 + 0.6 * r2); c.beginPath(); c.arc(x, y, 1.8 + 3.2 * r2, 0, 7); c.fill(); }
  c.restore();
}
function rain(L, t, a = 0.35, slant = 14) { const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#e6eef4'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 120; i++) { const x = ((hash(i, 7) * 1300 + t * 300) % 1300) - 100, y = ((hash(i, 13) * 2000 + t * 1700 * (0.8 + 0.4 * hash(i, 19))) % 2000) - 40; c.moveTo(x, y); c.lineTo(x - slant, y + 44); } c.stroke(); c.restore(); }
function poly(L, pts3, col, a, lw = 7, dash = null, off = 0) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round'; if (dash) { c.setLineDash(dash); c.lineDashOffset = off; }
  for (const [w, s] of [[lw + 6, 'rgba(8,12,18,0.75)'], [lw, col]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); let st = false; for (const p3 of pts3) { const p = L.project(p3); if (!p) continue; if (!st) { c.moveTo(p[0], p[1]); st = true; } else c.lineTo(p[0], p[1]); } c.stroke(); }
  c.restore();
}
function glow(L, p, r, a, col = '255,214,140') { if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(255,255,240,${a})`); g.addColorStop(0.3, `rgba(${col},${a * 0.7})`); g.addColorStop(1, `rgba(${col},0)`); c.save(); c.fillStyle = g; c.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); c.restore(); }
function pullArrows(L, a, t) {   // both ends pulling inward along the hero wire
  if (a <= 0) return; const A = L.project(attachW(K.row.pylons[HS], HERO)), B = L.project(attachW(K.row.pylons[HS + 1], HERO)); if (!A || !B) return;
  const k = 0.5 + 0.5 * Math.sin(t * 8);
  for (const [P, Q] of [[A, B], [B, A]]) { const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy) || 1; const sx = P[0] + dx / d * 50, sy = P[1] + dy / d * 50 - 60; L.arrow(sx + dx / d * 130, sy + dy / d * 130, sx - dx / d * (10 + 25 * k), sy - dy / d * (10 + 25 * k), COL.accent, a, 10); }
}

// ---------- scenes ----------
const HOOK_E = (t) => v3(34 + 1.6 * t, 5.5, 27), HOOK_T = v3(112, 16.5, 0);
export const SCENES = {
  h(L, t, T) {   // HOOK: a line strung TIGHT on a freezing blue-hour night snaps at 0.9 s, the halves whip down onto the snow
    mode(L, 'win'); const tS = 0.9;
    winter(L, { sag: SAG_T, snap: t >= tS ? t - tS : -1, frost: 0.05, hum: 1, t });
    cam(L, HOOK_E(t), HOOK_T, 56);
    const mid = midHero(SAG_T);
    K.sparks.burst(mid, tS, 90, 10, 1.4); K.sparks.burst(v3(A0 + 60, 0.4, 5.5), tS + 1.15, 40, 6, 1); K.sparks.burst(v3(B0 - 60, 0.4, 5.5), tS + 1.2, 40, 6, 1);
    const f = finish(L, t);
    return (L) => {
      snow(L, t);
      glow(L, f.fp ? L.project(f.fp) : null, 420, f.flash);
      title(L);
      gauge(L, 120, 1240, 560, t < tS ? 0.97 : 0, 1 - seg(t, tS, tS + 0.1), 'PULL ON THE WIRE', 1, t);
      L.tag('TOO TIGHT!', 540, 1110, 56, '#ff4b3a', 1 - seg(t, tS, tS + 0.1));
      pop(L, 'SNAP!', 560, 760, tS, t, '#ff4b3a', 130, 1.5);
      small(L, 'SIMULATION: A LINE STRUNG TIGHT', 540, 1360, seg(t, 0.1, 0.3));
    };
  },
  s1(L, t, T) {  // rewind: the tight line in the freezing night; metal shrinks, the pull climbs into the red, and it snaps (close, from below)
    mode(L, 'win'); const p1 = L.P('s1', 1, 0), tSn = L.P('s1', 5, 0.35);
    const cold = seg(t, p1, L.P('s1', 4, 1)); const sag = lerp(SAG_T, 0.42, cold);
    winter(L, { sag, snap: t >= tSn ? t - tSn : -1, frost: lerp(0.03, 0.08, cold), hum: 0.4 + cold, t });
    const mid = midHero(sag);
    if (t < p1) { const u = seg(t, 0, p1); cam(L, v3(lerp(20, 26, u), 24, 44), v3(100, 14, 0), 48); }
    else if (t < L.P('s1', 4, 0)) { const u = seg(t, p1, L.P('s1', 4, 0)); cam(L, v3(lerp(48, 56, u), lerp(8, 9, u), 30), v3(lerp(92, 88, u), 15, 3), 44); }
    else { const u = seg(t, tSn + 0.3, T); cam(L, v3(lerp(66, 70, u), lerp(6, 9, u), lerp(26, 28, u)), v3(lerp(80, 100, u), lerp(12, 1.0, u), 5), 52); }
    K.sparks.burst(midHero(0.42), tSn, 100, 11, 1.4); K.sparks.burst(v3(A0 + 60, 0.4, 5.5), tSn + 1.1, 40, 6, 1); K.sparks.burst(v3(B0 - 60, 0.4, 5.5), tSn + 1.2, 40, 6, 1);
    const f = finish(L, t);
    return (L) => {
      snow(L, t, 0.8);
      glow(L, f.fp ? L.project(f.fp) : null, 460, f.flash);
      L.stamp('REWIND', 540, 300, '#d6e4f0', seg(t, 0.02, 0.2) * (1 - seg(t, p1 - 0.2, p1)), 70);
      if (t < p1) {
        const A = attachW(K.row.pylons[HS], HERO), B = attachW(K.row.pylons[HS + 1], HERO);
        poly(L, [A, B], '#ffd23f', seg(t, 0.25, 0.5), 5, [22, 16]); L.tag('STRUNG TIGHT: ALMOST NO SAG', 540, 1250, 40, '#ffd23f', seg(t, 0.3, 0.55));
      }
      const aH = seg(t, p1, p1 + 0.3) * (1 - seg(t, tSn, tSn + 0.15));
      thermo(L, 930, 520, 380, lerp(0.45, 0.02, cold), aH, cold > 0.5 ? 'FREEZING' : 'COLD');
      L.tag('METAL SHRINKS', 400, 330, 54, '#6fd3ff', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)) * (1 - seg(t, tSn - 0.1, tSn + 0.1)));
      pullArrows(L, seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.3)) * (1 - seg(t, tSn - 0.1, tSn)), t);
      gauge(L, 100, 1250, 640, lerp(0.62, 1.0, seg(t, L.P('s1', 3, 0), tSn)), seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.3)) * (1 - seg(t, tSn, tSn + 0.1)), 'PULL ON THE WIRE', seg(t, L.P('s1', 4, 0), tSn), t);
      pop(L, 'SNAP!', 540, 700, tSn, t, '#ff4b3a', 140, 1.6);
      small(L, 'SIMULATION', 540, 1360, 1);
    };
  },
  s2(L, t, T) {  // the sag is on purpose: tight -> droopy, the pull drops into the green; cold shrinks it and it just lifts a little
    mode(L, 'win'); const m1 = seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.8)), m2 = seg(t, L.P('s2', 3, 0), L.P('s2', 4, 0.9));
    const sag = lerp(lerp(SAG_T, SAG_N, m1), 4.3, m2);
    winter(L, { sag, frost: 0.03 });
    { const u = seg(t, 0, T); cam(L, v3(lerp(-22, -16, u), lerp(9, 10, u), lerp(44, 40, u)), v3(lerp(84, 88, u), 11.5, 2), 42); }
    finish(L, t);
    return (L) => {
      snow(L, t, 0.6, 80);
      L.stamp('SAG = ON PURPOSE', 540, 330, '#5fe08a', seg(t, 0.05, 0.3), 76);
      const A = attachW(K.row.pylons[HS], HERO), B = attachW(K.row.pylons[HS + 1], HERO), M = midHero(sag), Mc = A.clone().lerp(B, 0.5);
      const aC = seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.2));
      poly(L, [A, B], '#ffffff', aC * 0.8, 4, [18, 14]);
      const pc = L.project(Mc), pm = L.project(M);
      if (pc && pm && pm[1] - pc[1] > 30) { L.arrow(pc[0], pc[1] + 6, pm[0], pm[1] - 14, '#ffd23f', aC, 7); L.tag('SAG', pc[0] + 110, (pc[1] + pm[1]) / 2 + 14, 44, '#ffd23f', aC); }
      gauge(L, 100, 1250, 640, gaugeOf(sag), seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.2)), 'PULL ON THE WIRE');
      L.tag('LESS SAG = MORE PULL', 540, 480, 46, '#ffffff', seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.6)) * (1 - seg(t, L.P('s2', 2, 0) - 0.2, L.P('s2', 2, 0))));
      L.tag('SLACK TO SPARE', 540, 480, 50, '#5fe08a', seg(t, L.P('s2', 2, 0), L.P('s2', 2, 0.3)) * (1 - seg(t, L.P('s2', 3, 0) - 0.2, L.P('s2', 3, 0))));
      thermo(L, 930, 660, 300, lerp(0.45, 0.04, m2), seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.3)), 'COLD');
      if (pm) L.arrow(pm[0], pm[1] - 30, pm[0], pm[1] - 130, '#6fd3ff', seg(t, L.P('s2', 4, 0), L.P('s2', 4, 0.3)), 9);
      L.tag('LIFTS A LITTLE · STILL SAFE', 540, 480, 46, '#6fd3ff', seg(t, L.P('s2', 4, 0), L.P('s2', 4, 0.3)));
      small(L, 'SCHEMATIC', 540, 1360, 1);
    };
  },
  s3(L, t, T) {  // ICE STORM: a line ices up and sags under the weight; JANUARY 1998; pylons crumple in a chain along the line
    mode(L, 'storm'); const p1 = L.P('s3', 1, 0), p3 = L.P('s3', 3, 0.1);
    const ice = lerp(0.04, 0.34, seg(t, 0, L.P('s3', 2, 1)));
    const col = (j) => seg(t, p3 + j * 0.6, p3 + j * 0.6 + 1.5);            // pylons 1..4 fall one after another
    const dirs = [1, 1, -1, 1, -1, 1];
    K.storm.pylons.forEach((p, j) => poseCollapse(p, j >= 1 && j <= 4 ? col(j - 1) : 0, dirs[j]));
    updateRow(K.storm, (s, i) => SAG_N * lerp(1, 1.35, seg(t, 0, L.P('s3', 2, 1))) * (i === 6 ? 0.85 : 1), () => ice);
    // icicles on the close-up span (span 1, hero wire)
    { const a = attachW(K.storm.pylons[1], HERO), b = attachW(K.storm.pylons[2], HERO), pts = spanPts(a, b, SAG_N * lerp(1, 1.35, seg(t, 0, L.P('s3', 2, 1))), 59);
      const o = new THREE.Object3D(); const grow = seg(t, 0.4, L.P('s3', 2, 1)); K.icicles.count = col(0) > 0.02 ? 0 : 60;
      for (let i = 0; i < 60; i++) { const p = pts[i]; o.position.set(p.x, p.y - R_C - ice * 0.6, p.z); o.scale.set(1.4, (0.25 + 0.9 * hash(i, 9)) * grow + 0.01, 1.4); o.updateMatrix(); K.icicles.setMatrixAt(i, o.matrix); }
      K.icicles.instanceMatrix.needsUpdate = true; }
    const xc = XS - 75 + 75;   // close-up span 1 midspan x
    if (t < p1) { const u = seg(t, 0, p1); cam(L, v3(xc - 16, lerp(12.5, 11.5, u), 20), v3(xc + 2, lerp(11.5, 10.5, u), 5), 42); }
    else if (t < L.P('s3', 3, 0)) { const u = seg(t, p1, L.P('s3', 3, 0)); cam(L, v3(lerp(XS - 190, XS - 95, u), lerp(8, 21, u), lerp(34, 52, u)), v3(lerp(XS - 20, XS + 70, u), lerp(17, 12, u), 0), 50); }
    else { const u = seg(t, L.P('s3', 3, 0), T); cam(L, v3(lerp(XS - 118, XS - 128, u), lerp(7, 22, u), lerp(40, 58, u)), v3(lerp(XS - 30, XS + 40, u), lerp(17, 5, u), -2), 54); }
    for (let j = 0; j < 4; j++) { const p = K.storm.pylons[j + 1]; K.sparks.burst(v3(p.G.position.x + dirs[j + 1] * 10, 1.2, 0), p3 + j * 0.6 + 1.2, 26, 5, 0.9); }
    finish(L, t);
    return (L) => {
      rain(L, t, 0.32);
      if (t < p1) { L.stamp('ICE = WEIGHT', 540, 330, '#6fd3ff', seg(t, 0.05, 0.3), 84); gauge(L, 100, 1250, 640, lerp(0.2, 0.68, seg(t, 0.2, p1)), seg(t, 0.1, 0.3), 'PULL ON THE WIRE'); }
      const aD = seg(t, p1, p1 + 0.3) * (1 - seg(t, L.P('s3', 3, 0) - 0.2, L.P('s3', 3, 0)));
      L.stamp('JANUARY 1998', 540, 330, '#ffffff', aD, 86); L.tag('CANADA', 540, 450, 50, '#ffd23f', aD);
      const day = 1 + Math.floor(4.99 * seg(t, L.P('s3', 2, 0), L.P('s3', 2, 1)));
      L.tag(`FREEZING RAIN · DAY ${day}`, 540, 1250, 44, '#6fd3ff', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.2)) * (1 - seg(t, L.P('s3', 3, 0) - 0.2, L.P('s3', 3, 0))));
      L.stamp('≈1,000 STEEL PYLONS DOWN', 540, 330, COL.accent, seg(t, L.P('s3', 3, 0.3), L.P('s3', 3, 0.55)), 60);
      L.tag('MILLIONS WITHOUT POWER', 540, 480, 52, '#ffffff', seg(t, L.P('s3', 4, 0), L.P('s3', 4, 0.3)));
      L.tag('SOME FOR WEEKS', 540, 570, 46, '#ffd23f', seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)));
      small(L, 'SCHEMATIC · ICE THICKNESS EXAGGERATED', 540, 1360, 1);
    };
  },
  s4(L, t, T) {  // HEAT: summer corridor; more sag? heat stretches; AUGUST 2003; current heats the line, it droops into a tree: flash; a city goes dark
    mode(L, 'sum'); const tc = L.P('s4', 6, 0.3), p7 = L.P('s4', 7, 0);
    const sagHot = Math.min(lerp(SAG_N, 6.4, seg(t, 0, L.P('s4', 1, 1))) + 1.6 * seg(t, L.P('s4', 3, 0), tc), 7.9);
    updateRow(K.srow, (s, i) => (s === HS ? (i === 6 ? sagHot * 0.85 : sagHot) : lerp(SAG_N, 7.2, seg(t, 0, tc))));
    const mid = (() => { const a = attachW(K.srow.pylons[HS], HERO), b = attachW(K.srow.pylons[HS + 1], HERO); const m = a.clone().lerp(b, 0.5); m.y -= sagHot; return m; })();
    const midW = mid.clone();
    K.sparks.burst(midW, tc, 80, 8, 1.2); K.sparks.burst(midW, tc + 0.45, 40, 6, 1);
    // city blackout wave: bands go dark one by one from p7
    K.city.forEach((b, i) => { const off = t >= p7 + 0.35 + i * 0.32; b.material.map = off ? b.userData.off : b.userData.on; b.material.emissiveMap = b.material.map; b.material.emissiveIntensity = off ? 0 : 1.0; });
    if (t >= p7) { K.sun.intensity = 1.0; K.hemi.intensity = 0.75; }
    if (t < L.P('s4', 2, 0)) { const u = seg(t, 0, L.P('s4', 2, 0)); cam(L, v3(SX + lerp(18, 26, u), 6, 42), v3(SX + 82, 13, 3), 48); }
    else if (t < p7) { const u = seg(t, L.P('s4', 2, 0), p7); cam(L, v3(SX + lerp(22, 48, u), lerp(11, 8, u), lerp(44, 28, u)), v3(SX + 76, lerp(11, 9, u), 5.5), lerp(48, 40, u)); }
    else { const u = seg(t, p7, T); cam(L, v3(SX + lerp(70, 40, u), lerp(30, 60, u), lerp(70, 110, u)), v3(SX + lerp(60, 0, u), 0, -900), 50); }
    const f = finish(L, t);
    return (L) => {
      if (t < p7) {
        glow(L, f.fp ? L.project(f.fp) : null, 520, f.flash);
        L.tag('MORE SAG?', 540, 330, 60, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s4', 1, 0) - 0.2, L.P('s4', 1, 0))));
        L.stamp('HEAT STRETCHES', 540, 330, '#ff6a3d', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, L.P('s4', 2, 0) - 0.2, L.P('s4', 2, 0))), 80);
        thermo(L, 930, 560, 320, lerp(0.5, 0.97, seg(t, L.P('s4', 1, 0), L.P('s4', 5, 1))), seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, tc, tc + 0.2)), 'HOT');
        const aD = seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3));
        L.stamp('AUGUST 2003', 540, 330, '#ffffff', aD, 86); L.tag('OHIO, USA', 540, 450, 50, '#ffd23f', aD);
        // current pulses running along the hero wire (heating it)
        const aP = seg(t, L.P('s4', 5, 0), L.P('s4', 5, 0.3)) * (1 - seg(t, tc, tc + 0.1));
        if (aP > 0) { const a = attachW(K.srow.pylons[HS], HERO), b = attachW(K.srow.pylons[HS + 1], HERO); const pts = spanPts(a, b, sagHot, 30); poly(L, pts, '#ffb03a', aP, 6, [30, 40], -t * 260); L.tag('HUGE CURRENT = HEAT', 540, 1250, 46, '#ffb03a', aP); }
        L.tag('OVERGROWN TREES', 300, 1110, 40, '#5fe08a', seg(t, L.P('s4', 6, 0), L.P('s4', 6, 0.2)) * (1 - seg(t, p7 - 0.3, p7)));
        pop(L, 'FLASH!', 560, 700, tc, t, '#ffd23f', 130, 1.4);
        small(L, 'SIMULATION', 540, 1360, 1);
      } else {
        L.stamp('BLACKOUT', 540, 330, '#ff4b3a', seg(t, p7 + 0.1, p7 + 0.35), 96);
        L.tag('ABOUT 50 MILLION PEOPLE', 540, 470, 56, '#ffd23f', seg(t, p7 + 0.3, p7 + 0.5));
        small(L, 'SCHEMATIC CITY', 540, 1360, 1);
      }
    };
  },
  s5(L, t, T) {  // engineers pick the sag: one span, two extremes (coldest iciest night: pull stays safe; hottest day: clears the trees)
    mode(L, 'sum'); updateRow(K.srow, () => SAG_N); K.city.forEach((b) => { b.material.map = b.material.emissiveMap = b.userData.on; b.material.emissiveIntensity = 1.0; });
    { const u = seg(t, 0, T); cam(L, v3(SX - 120 + 40 * u, 70, 160), v3(SX + 60, 5, -20), 50); }
    finish(L, t);
    return (L) => {
      panel(L, 40, 220, 1000, 1080, 1, 'rgba(10,18,28,0.82)'); const c = L.ctx;
      L.text('ENGINEERS PICK THE SAG', 540, 320, 58, COL.accent, seg(t, 0.05, 0.3));
      // diagram: two pylon icons, a tree, the hot curve (low) and the cold+ice curve (high); clearance line
      const xa = 150, xb = 930, ya = 520, gy = 1180; c.save(); c.globalAlpha = seg(t, 0.1, 0.4);
      c.strokeStyle = '#9aa6ae'; c.lineWidth = 8; for (const x of [xa, xb]) { c.beginPath(); c.moveTo(x - 40, gy); c.lineTo(x, ya - 40); c.lineTo(x + 40, gy); c.stroke(); c.beginPath(); c.moveTo(x - 60, ya); c.lineTo(x + 60, ya); c.stroke(); }
      c.fillStyle = '#3d4a3a'; c.fillRect(60, gy, 960, 14);
      c.fillStyle = '#3f8a3a'; c.beginPath(); c.arc(540, 1010, 95, 0, 7); c.fill(); c.fillStyle = '#5a4030'; c.fillRect(528, 1090, 24, 90);
      c.setLineDash([16, 14]); c.strokeStyle = '#5fe08a'; c.lineWidth = 4; c.beginPath(); c.moveTo(120, 860); c.lineTo(960, 860); c.stroke(); c.setLineDash([]);
      c.restore();
      L.text('SAFE CLEARANCE', 790, 900, 28, '#5fe08a', seg(t, 0.1, 0.4), 'center', 'JetBrains Mono', 5);
      const curve = (dip, col, a, lw = 9) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; const x = lerp(xa + 60, xb - 60, u), y = ya + 4 * dip * u * (1 - u); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); };
      const aC = seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.3)), aH = seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.3));
      curve(lerp(120, 170, seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.8))), '#bfe6ff', aC, 18); curve(lerp(120, 170, seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.8))), '#3aa6ff', aC, 8);
      curve(lerp(170, 300, aH), '#ff6a3d', aH, 9);
      L.tag('COLDEST, ICIEST NIGHT', 540, 470, 38, '#6fd3ff', aC); mark(L, 900, 640, true, seg(t, L.P('s5', 2, 0.5), L.P('s5', 2, 0.9)), 0.6);
      L.text('PULL: SAFE', 820, 720, 30, '#6fd3ff', seg(t, L.P('s5', 2, 0.5), L.P('s5', 2, 0.9)), 'center', 'JetBrains Mono', 5);
      L.tag('HOTTEST DAY', 300, 790, 38, '#ff8a5a', aH); mark(L, 250, 1010, true, seg(t, L.P('s5', 3, 0.5), L.P('s5', 3, 0.9)), 0.6);
      L.text('CLEARS THE TREES', 300, 1100, 28, '#ff8a5a', seg(t, L.P('s5', 3, 0.5), L.P('s5', 3, 0.9)), 'center', 'JetBrains Mono', 5);
      small(L, 'SCHEMATIC · NOT TO SCALE', 540, 1360, 1);
    };
  },
  s6(L, t, T) {  // callback: the same freezing night, a properly sagging line: the cold lifts it a little, and it holds
    mode(L, 'win'); const sag = lerp(SAG_N, 4.4, seg(t, 0.3, L.P('s6', 1, 1)));
    winter(L, { sag, frost: 0.07 });
    cam(L, HOOK_E(1.0 + t * 0.5), HOOK_T, 56);
    finish(L, t);
    return (L) => {
      snow(L, t);
      L.text('REMEMBER THAT SNAP?', 540, 330, 72, COL.accent, seg(t, 0, 0.2) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))));
      L.tag('THE DROOP STOPS IT', 540, 330, 60, '#5fe08a', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)) * (1 - seg(t, L.P('s6', 2, 0.3), L.P('s6', 2, 0.45))));
      mark(L, 540, 1100, true, seg(t, L.P('s6', 1, 0.2), L.P('s6', 1, 0.5)), 1.6);
      gauge(L, 100, 1250, 640, gaugeOf(sag), seg(t, 0.2, 0.5), 'PULL ON THE WIRE');
      L.stamp('BUILT LIKE THAT', 540, 380, COL.accent, seg(t, L.P('s6', 2, 0.45), L.P('s6', 2, 0.75)), 84);
    };
  },
  s7(L, t, T) {  // end card: slow arc round pylon B at blue hour; viewer action question; NEXT
    mode(L, 'win'); winter(L, { sag: SAG_N, frost: 0.05 });
    { const u = seg(t, 0, T); const a = lerp(0.35, 0.85, u); cam(L, v3(B0 + Math.cos(a) * -46, lerp(9, 12, u), Math.sin(a) * 46), v3(B0, 22, 0), 50); }
    finish(L, t);
    return (L) => {
      snow(L, t, 0.6, 70);
      const q = seg(t, L.P('s7', 0, 0), L.P('s7', 0, 0.3));
      if (q > 0) { panel(L, 110, 980, 860, 330, q); L.text('HOW MANY', 540, 1080, 84, '#ffffff', q); L.text('WIRES?', 540, 1180, 96, COL.accent, q); }
      L.tag('COMMENT THE NUMBER ↓', 540, 1270, 44, '#ffd23f', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * (0.92 + 0.08 * Math.sin(t * 6)));
      L.tag('NEXT: WHY CONCRETE IS FULL OF STEEL', 540, 330, 40, COL.accent, seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.5)));
    };
  },
};
