// ep12 low-poly: Why do plane windows have tiny holes? (the breather / bleed hole)
// Hook (SIMULATION): an older passenger in a window seat at cruise, tea in hand; the outer pane of his window cracks from frame 0 (crack runs,
// CRACK!), he flinches and spills a little tea, then realises nothing else happens. Real: 2 May 2018 a jet from Chicago landed early with one
// cracked window pane and the cabin never lost pressure (PBS, ABC7). Then: an exploded three-pane window in a dark studio (scratch pane / middle
// pane with the hole / outer pane = the real wall) -> pressure dots: dense cabin air vs thin outside air, the hole lets cabin air into the gap,
// middle pane balanced (feels nothing), outer pane takes the whole push -> outer pane breaks, the spare middle pane takes over -> bonus: no hole
// fogs up vs hole stays clear -> callback (same seat: cracked pane, he sips his tea, BUILT LIKE THAT logo slam) -> sunset close-up of the hole:
// look for it on your next flight, comment FOUND IT, NEXT dams.
// New sets (unlike ep09-ep11: winter pylons, spring stream, autumn railway): an airliner cabin interior with a window row and a cloud deck
// streaming past, an exterior jet above the clouds, and a dark navy "exploded view" studio.
// Person (owner 2026-12-21: unnamed, different every episode): older man, grey hair + beard, glasses, light skin, teal sweater, seated.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';

export const PERSON = { seed: 12, over: { hair: 'short', hairCol: 0xb9b6b0, beard: false, glasses: true, skin: 0xf0c8a8, top: 'sweater', topCol: 0x2f7f7a, inner: 0xf2efe8, bottom: 'trousers', bottomCol: 0x3a3f47, shoeCol: 0x6a4a30, scarf: null, height: 1.78, build: 1.04 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7'], lead: 0.1, tail: 0.25,
  extra: { h: 1.3, s1: 0.1, s2: 0.2, s3: 0.2, s4: 0.4, s5: 0.3, s6: 0.7, s7: 0.9 },
  music: { mood: 'tension' },
  hot: ['holes?', 'hole', 'hole.', 'cracked!', 'fine.', 'really', '2018,', 'chicago', 'pressure.', 'three!', 'scratch', 'middle', 'outer', 'wall.', 'quarter', 'hard.',
        'gap', 'same', 'nothing.', 'whole', 'spare,', 'reserve.', 'breaks,', 'over.', 'bonus', 'damp', 'clear', 'fogging', 'crack?', 'held,', 'tea.', 'reason.',
        'bottom', 'found', 'dams', 'curved.'],
  sfx: (L) => [
    ['h', 0.0, 'cabin', 0.35], ['h', 0.04, 'glass', 0.85], ['h', 0.5, 'glass', 0.55], ['h', 1.2, 'creak', 0.18],
    ['s1', 0.0, 'wind', 0.35], ['s1', L.P('s1', 2, 0) - 0.3, 'whoosh', 0.3], ['s1', L.P('s1', 2, 0), 'cabin', 0.3], ['s1', L.P('s1', 3, 0) - 0.2, 'whoosh', 0.3], ['s1', L.P('s1', 4, 0), 'wind', 0.25], ['s1', L.P('s1', 7, 0) - 0.3, 'whoosh', 0.35],
    ['s2', 0.05, 'whoosh', 0.3], ['s2', L.P('s2', 1, 0), 'clank', 0.3], ['s2', L.P('s2', 2, 0.2), 'clank', 0.2], ['s2', L.P('s2', 4, 0.2), 'clank', 0.2], ['s2', L.P('s2', 7, 0.1), 'clank', 0.25],
    ['s3', L.P('s3', 2, 0.3), 'wind', 0.3], ['s3', L.P('s3', 4, 0.2), 'whoosh', 0.3], ['s3', L.P('s3', 7, 0.1), 'creak', 0.3],
    ['s4', L.P('s4', 2, 0.4), 'glass', 0.8], ['s4', L.P('s4', 3, 0.2), 'clank', 0.3],
    ['s5', 0.0, 'cabin', 0.25], ['s5', L.P('s5', 1, 0.2), 'whoosh', 0.2],
    ['s6', 0.0, 'cabin', 0.3], ['s6', L.P('s6', 4, 0.5) + 0.16, 'slam', 0.9],
    ['s7', 0.0, 'cabin', 0.25], ['s7', L.P('s7', 2, 0), 'whoosh', 0.25], ['s7', L.P('s7', 4, 0) - 0.25, 'whoosh', 0.35], ['s7', L.P('s7', 4, 0), 'wind', 0.25],
  ],
};
export const SRC = [
  ['s1', 4, 'SOURCES: PBS NewsHour · ABC7 (2 May 2018)'],
  ['s2', 0, 'SOURCES: ScienceAlert · Mental Floss'],
  ['s3', 1, 'SOURCES: ScienceAlert · Mental Floss'],
  ['s4', 0, 'SOURCES: ScienceAlert · Mental Floss'],
  ['s5', 1, 'SOURCES: TIME / Travel+Leisure · ScienceAlert'],
  ['s7', 1, 'SOURCES: TIME / Travel+Leisure · AOL'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function skyTex(stops) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([u, c]) => gr.addColorStop(u, c)); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function rrect(s, w, h, r, cx = 0, cy = 0) {   // rounded rectangle path into a Shape / Path
  const x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const rrShape = (w, h, r) => rrect(new THREE.Shape(), w, h, r);
function ringGeo(w, h, r, t, depth) { const s = rrShape(w + 2 * t, h + 2 * t, r + t); s.holes.push(rrect(new THREE.Path(), w, h, r)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }); }

// crack texture: rays from an impact point that grow with u (0..1), plus ring segments once u > 0.45. Redrawn only when u changes.
class Crack {
  constructor(w = 512, h = 704, cx = 0.44, cy = 0.4, seed = 3) {
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.u = -1; this.cx = cx * w; this.cy = cy * h; this.seed = seed;
    this.rays = []; for (let i = 0; i < 11; i++) { const a0 = (i / 11) * Math.PI * 2 + (hash(i, seed) - 0.5) * 0.4; const pts = []; let a = a0, x = 0, y = 0;
      for (let k = 0; k < 9; k++) { a += (hash(i * 9 + k, seed + 1) - 0.5) * 0.55; const L = (38 + 40 * hash(i * 9 + k, seed + 2)) * (0.7 + 0.5 * hash(i, 7)); x += Math.cos(a) * L; y += Math.sin(a) * L; pts.push([x, y]); }
      this.rays.push(pts); }
  }
  set(u) {
    u = clamp(u); if (Math.abs(u - this.u) < 0.004) return; this.u = u; const g = this.g, w = this.cv.width, h = this.cv.height; g.clearRect(0, 0, w, h);
    if (u <= 0) { this.tex.needsUpdate = true; return; }
    g.lineCap = 'round'; g.lineJoin = 'round';
    const draw = (lw, col) => { g.strokeStyle = col; g.lineWidth = lw;
      this.rays.forEach((pts, i) => { const n = pts.length * clamp(u * (0.8 + 0.4 * hash(i, 5))); g.beginPath(); g.moveTo(this.cx, this.cy);
        for (let k = 0; k < Math.floor(n); k++) g.lineTo(this.cx + pts[k][0], this.cy + pts[k][1]);
        const f = n % 1, k = Math.floor(n); if (k < pts.length && f > 0) { const p0 = k ? pts[k - 1] : [0, 0]; g.lineTo(this.cx + lerp(p0[0], pts[k][0], f), this.cy + lerp(p0[1], pts[k][1], f)); }
        g.stroke(); });
      const ru = clamp((u - 0.45) / 0.55); if (ru > 0) for (let r = 0; r < 3; r++) { const R = 55 + r * 70; g.beginPath();
        for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + 0.15 * hash(i, r); if (hash(i, r + 9) < 0.35 || i / 11 > ru) continue; g.moveTo(this.cx + Math.cos(a) * R, this.cy + Math.sin(a) * R); g.lineTo(this.cx + Math.cos(a + 0.5) * R * 1.04, this.cy + Math.sin(a + 0.5) * R * 1.04); } g.stroke(); } };
    draw(17, 'rgba(20,30,40,0.6)'); draw(8, 'rgba(255,255,255,0.97)');
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(this.cx, this.cy, 22 * Math.min(1, u * 4), 0, 7); g.fill(); const gr = g.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, 120 * u); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(this.cx, this.cy, 120 * u, 0, 7); g.fill();
    this.tex.needsUpdate = true;
  }
}
function fogTex() { return canvasTex(256, 352, (g, w, h) => { g.fillStyle = 'rgba(235,242,248,0.78)'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = hash(i, 31) * w, y = hash(i, 32) * h, r = 2 + hash(i, 33) * 7; g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(150,170,190,0.5)'; g.beginPath(); g.arc(x + r * 0.3, y + r * 0.3, r * 0.5, 0, 7); g.fill(); }
  for (let i = 0; i < 7; i++) { const x = hash(i, 41) * w, y0 = hash(i, 42) * h * 0.6; g.strokeStyle = 'rgba(190,210,225,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 4, y0 + 60 + 90 * hash(i, 43)); g.stroke(); } }); }

// cloud deck: instanced flattened blobs that stream in -x (the plane flies +x)
class Deck {
  constructor(parent, { n = 420, cx = 0, cy = -45, z0 = -60, z1 = -1500, span = 1400, col = 0xf4f6f8 } = {}) {
    this.im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(col, { roughness: 1 }), n); this.im.frustumCulled = false; this.im.receiveShadow = true; parent.add(this.im);
    this.b = []; for (let i = 0; i < n; i++) this.b.push({ x: hash(i, 1) * span, y: cy + (hash(i, 2) - 0.5) * 10, z: lerp(z0, z1, Math.pow(hash(i, 3), 0.8)), s: 14 + 26 * hash(i, 4), q: hash(i, 5) });
    this.span = span; this.cx = cx; this.o = new THREE.Object3D();
  }
  update(t, v = 70) { this.b.forEach((c, i) => { const x = (((c.x - v * t) % this.span) + this.span) % this.span - this.span / 2 + this.cx;
    this.o.position.set(x, c.y, c.z); this.o.scale.set(c.s * 1.7, c.s * 0.42, c.s); this.o.rotation.set(0, c.q * 3, 0); this.o.updateMatrix(); this.im.setMatrixAt(i, this.o.matrix); });
    this.im.instanceMatrix.needsUpdate = true; }
}
// tea droplets (world space, gravity)
class Drops {
  constructor(parent, n, geo, material) { this.im = new THREE.InstancedMesh(geo, material, n); this.im.frustumCulled = false; parent.add(this.im); this.n = n; this.b = []; }
  reset() { this.b = []; }
  burst(p, t0, n = 20, spd = 1, size = 1, dir = v3(0, 1, 0)) { this.b.push({ p: p.clone(), t0, n, spd, size, dir }); }
  update(t, floor = 0.5) {
    const o = new THREE.Object3D(); let k = 0;
    for (const B of this.b) { const u = t - B.t0; if (u < 0) continue;
      for (let i = 0; i < B.n && k < this.n; i++) { if (u > 0.9) continue; const th = hash(i, 1 + B.t0) * Math.PI * 2, sp = B.spd * (0.3 + hash(i, 4));
        const vx = B.dir.x * B.spd + Math.cos(th) * sp * 0.5, vz = B.dir.z * B.spd + Math.sin(th) * sp * 0.5, vy = B.dir.y * B.spd * (0.6 + 0.8 * hash(i, 2));
        const y = B.p.y + vy * u - 4.9 * u * u; if (y < floor) continue;
        o.position.set(B.p.x + vx * u, y, B.p.z + vz * u); o.scale.setScalar(B.size * (0.5 + hash(i, 5))); o.updateMatrix(); this.im.setMatrixAt(k++, o.matrix); } }
    this.im.count = k; this.im.instanceMatrix.needsUpdate = true;
  }
}
function jet() {   // generic twin-engine airliner (white, no livery, from ep08), faces +x
  const g = new THREE.Group(); const w = mat(0xeef1f3, { roughness: 0.45 }), bel = mat(0x9aa6b1, { roughness: 0.5 }), dk = mat(0x22282e);
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 30, 16), w); fus.rotation.z = Math.PI / 2; fus.position.y = 4.1; g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), w); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.6, 1); nose.position.set(15, 4.1, 0); g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2, 8, 16), w); tail.rotation.z = Math.PI / 2; tail.position.set(-19, 4.6, 0); tail.scale.set(1, 1, 0.9); g.add(tail);
  const ws = new THREE.Shape(); ws.moveTo(3, 0); ws.lineTo(-3, 0); ws.lineTo(-8.5, 16); ws.lineTo(-6.6, 16.4); ws.lineTo(3, 2.2);
  for (const sd of [1, -1]) {
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.35, bevelEnabled: false }); const wm = new THREE.Mesh(wg, w); wm.rotation.x = sd * Math.PI / 2; wm.position.set(0, 3.0 + (sd > 0 ? 0.35 : 0), 0); g.add(wm);
    const en = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 4, 12), bel); en.rotation.z = Math.PI / 2; en.position.set(1.2, 1.9, sd * 6.2); g.add(en);
    const hs = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 6), w); hs.position.set(-19.5, 5.2, sd * 3.4); hs.rotation.y = sd * 0.35; g.add(hs);
    for (let i = 0; i < 26; i++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.08), dk); wn.position.set(11 - i * 1.0, 4.85, sd * 1.93); g.add(wn); }
  }
  const fin = new THREE.Shape(); fin.moveTo(-13, 0); fin.lineTo(-21, 0); fin.lineTo(-23, 7.5); fin.lineTo(-20, 7.5);
  const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.35, bevelEnabled: false }), mat(0x2f7f9a, { roughness: 0.5 })); fm.position.set(0, 5.5, -0.17); g.add(fm);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 3.0), dk); cw.position.set(15.4, 5.2, 0); cw.rotation.z = -0.5; g.add(cw);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ---------- cabin geometry (aisle along x, window wall at z = WZ, hero window at x = 0) ----------
const WZ = -1.6, WY = 1.12, WW = 0.30, WH = 0.42, WR = 0.12, PITCH = 0.53, HX = -0.2;   // HX: the hero window, right beside his head
const WXS = Array.from({ length: 21 }, (_, i) => (i - 10) * PITCH + HX);
const HOLE = v3(HX, WY - 0.165, WZ - 0.042);           // breather hole in the hero window's middle pane
// studio (exploded window): window plane x-y, cabin side +z
const OL = v3(-4000, 0, 0), PW = 1.0, PH = 1.4, PR = 0.38, LHOLE = v3(0, -0.55, 0);
const PZ = { inner: 0.5, mid: 0, outer: -0.5 };
const OX = v3(4000, 0, 0);                            // exterior jet set

export function setup(L) {
  L.lights(v3(-0.3, 0.8, -0.55), 6); K = {}; L.camera.near = 0.03;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { day: skyTex([[0, '#2f6fb8'], [0.55, '#8fc0e8'], [1, '#e6f1f8']]), sunset: skyTex([[0, '#3a3f78'], [0.5, '#d9826a'], [1, '#f7d39a']]), lab: skyTex([[0, '#0a1a30'], [1, '#17355a']]) };
  L.scene.fog = new THREE.Fog(0xe6f1f8, 120, 1500);
  K.tea = new Drops(L.scene, 80, new THREE.IcosahedronGeometry(0.008, 0), mat(0x8a5a2a, { roughness: 0.25 }));

  // ===== CABIN =====
  const C = new THREE.Group(); L.scene.add(C); K.cab = C;
  const wallM = mat(0xe9e6df, { roughness: 0.7 }), trimM = mat(0xcfccc5), seatM = mat(0x2b3d63), seatM2 = mat(0x3a5180), headM = mat(0xd9dde3), floorM = mat(0x55606e, { roughness: 1 });
  { const s = new THREE.Shape(); s.moveTo(-6, 0.35); s.lineTo(6, 0.35); s.lineTo(6, 1.95); s.lineTo(-6, 1.95); s.lineTo(-6, 0.35);
    WXS.forEach((x) => s.holes.push(rrect(new THREE.Path(), WW, WH, WR, x, WY)));
    const w = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), wallM); w.position.z = WZ; w.receiveShadow = true; C.add(w);
    // lower sidewall (dado) curving in to the floor + ceiling bins
    add(C, new THREE.BoxGeometry(12, 0.4, 0.12), trimM, 0, 0.2, WZ + 0.1);
    add(C, new THREE.BoxGeometry(12, 0.05, 4), floorM, 0, 0.0, 0);
    const bin = add(C, new THREE.BoxGeometry(12, 0.42, 0.62), mat(0xf1efea), 0, 2.15, WZ + 0.38); bin.rotation.x = -0.18;
    add(C, new THREE.BoxGeometry(12, 0.06, 0.66), mat(0xbfc4cc), 0, 1.92, WZ + 0.42);
    add(C, new THREE.BoxGeometry(12, 0.1, 3.4), mat(0xf4f3ef), 0, 2.5, 0);
    for (let i = 0; i < 12; i++) add(C, new THREE.BoxGeometry(0.5, 0.03, 0.08), mat(0xfff6dc, { emissive: 0xfff0c8, emissiveIntensity: 0.8 }), -5.5 + i, 1.89, WZ + 0.7); }
  K.bezels = []; K.panes = { scratch: [], mid: [], outer: [] };
  const scratchM = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.12, roughness: 0.1, depthWrite: false });
  const midM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false });
  const outM = new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false });
  K.crack = new Crack(); K.crackM = new THREE.MeshBasicMaterial({ map: K.crack.tex, transparent: true, depthWrite: false });
  K.fogM = new THREE.MeshBasicMaterial({ map: fogTex(), transparent: true, opacity: 0, depthWrite: false });
  const holeM = mat(0x0e1218, { roughness: 0.3 }), holeRimM = mat(0x9fb4c8, { roughness: 0.3 });
  WXS.forEach((x, i) => {
    const bz = add(C, ringGeo(WW, WH, WR, 0.07, 0.06), trimM, x, WY, WZ); bz.castShadow = false;
    const shade = add(C, new THREE.BoxGeometry(WW + 0.02, 0.03, 0.05), mat(0xdedbd3), x, WY + WH / 2 + 0.01, WZ + 0.02); shade.castShadow = false;
    const sp = add(C, new THREE.ShapeGeometry(rrShape(WW, WH, WR), 6), scratchM, x, WY, WZ + 0.03); sp.castShadow = false;
    const mp = add(C, new THREE.ShapeGeometry(rrShape(WW + 0.04, WH + 0.04, WR + 0.02), 6), midM, x, WY, WZ - 0.04); mp.castShadow = false;
    const op = add(C, new THREE.ShapeGeometry(rrShape(WW + 0.06, WH + 0.06, WR + 0.03), 6), outM, x, WY, WZ - 0.08); op.castShadow = false;
    const h = add(C, new THREE.CircleGeometry(0.0075, 12), holeM, x, HOLE.y, WZ - 0.0395); h.castShadow = false;
    const hr = add(C, new THREE.RingGeometry(0.0075, 0.011, 14), holeRimM, x, HOLE.y, WZ - 0.0397); hr.castShadow = false;
    if (Math.abs(x - HX) < 0.01) { const ck = add(C, new THREE.PlaneGeometry(WW + 0.06, WH + 0.06), K.crackM, x, WY, WZ - 0.078); ck.castShadow = false; ck.renderOrder = 2; K.heroCrack = ck; }
    if (Math.abs(x - HX + PITCH) < 0.01) { const fg = add(C, new THREE.ShapeGeometry(rrShape(WW, WH, WR), 6), K.fogM, x, WY, WZ - 0.06); fg.castShadow = false; fg.renderOrder = 3; K.fogPane = fg; K.fogHole = h; K.fogHoleRim = hr; }
  });
  // seats: rows at x = 0 (his), -0.82, -1.64 ... (forward is +x); window seat z = -1.17, middle -0.7, aisle -0.23; other side of the aisle at +0.9..+1.8
  K.rowAhead = new THREE.Group(); C.add(K.rowAhead); K.seats = new THREE.Group(); C.add(K.seats);
  const seat = (parent, x, z, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    add(g, new THREE.BoxGeometry(0.5, 0.14, 0.44), col, 0.02, 0.43, 0); const bk = add(g, new THREE.BoxGeometry(0.12, 0.8, 0.44), col, -0.26, 0.86, 0); bk.rotation.z = -0.1;
    add(g, new THREE.BoxGeometry(0.06, 0.2, 0.4), headM, -0.27, 1.2, 0).rotation.z = -0.1; add(g, new THREE.BoxGeometry(0.08, 0.36, 0.36), mat(0x30343a), 0.0, 0.2, 0);
    for (const sd of [-1, 1]) add(g, new THREE.BoxGeometry(0.42, 0.05, 0.05), mat(0x5a606a), -0.02, 0.64, sd * 0.235); return g; };
  for (let r = -6; r <= 2; r++) { const par = r === 1 ? K.rowAhead : K.seats; if (r === 2) continue; for (const z of [-1.17, -0.7, -0.23]) seat(par, r * 0.82, z, r % 2 ? seatM : seatM2); for (const z of [0.95, 1.42]) seat(par, r * 0.82, z, seatM); }
  // a few other passengers further back (backs of heads), for life
  K.others = [];
  [[-1.64, -0.23, 23], [-2.46, -1.17, 41], [-3.28, -0.7, 57], [-1.64, 1.42, 66]].forEach(([x, z, sd]) => { const p = new Person(C, { spec: personSpec(sd) }); K.others.push({ p, x, z, sd }); });
  // the passenger
  K.person = new Person(C, { spec: personSpec(PERSON.seed, PERSON.over), mug: true });
  K.deckC = new Deck(L.scene, { cx: 0, cy: -60, z0: -90, z1: -1400 });

  // ===== EXTERIOR =====
  const X = new THREE.Group(); X.position.copy(OX); L.scene.add(X); K.ext = X;
  K.jet = jet(); X.add(K.jet);
  K.deckX = new Deck(L.scene, { cx: OX.x, cy: -40, z0: 400, z1: -1400, n: 520, span: 1600 });

  // ===== STUDIO (exploded window) =====
  const S = new THREE.Group(); S.position.copy(OL); L.scene.add(S); K.lab = S;
  const panesG = new THREE.Group(); S.add(panesG); K.lp = {};
  const glass = (col, op) => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.15, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.15 });
  for (const [k, col, op, ring] of [['inner', 0xf2f6ff, 0.18, 0xe9edf2], ['mid', 0x7fd3ff, 0.22, 0x6fd3ff], ['outer', 0xffa860, 0.22, 0xff8a3d]]) {
    const g = new THREE.Group(); panesG.add(g); const gm = glass(col, op);
    const pane = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(PW, PH, PR), { depth: 0.04, bevelEnabled: false, curveSegments: 8 }), gm); pane.position.z = -0.02; pane.renderOrder = 1; g.add(pane);
    const rim = add(g, ringGeo(PW, PH, PR, 0.035, 0.05), mat(ring, { emissive: ring, emissiveIntensity: 0.35 }), 0, 0, -0.025);
    K.lp[k] = { g, pane, gm, rim };
  }
  { const hg = new THREE.Group(); hg.position.copy(LHOLE); K.lp.mid.g.add(hg); add(hg, new THREE.CircleGeometry(0.035, 16), mat(0x0a0f16), 0, 0, 0.025); add(hg, new THREE.RingGeometry(0.035, 0.055, 18), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }), 0, 0, 0.026); K.lhole = hg; }
  K.labCrack = new Crack(512, 704, 0.55, 0.42, 8); { const ck = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: K.labCrack.tex, transparent: true, depthWrite: false })); ck.position.z = 0.03; ck.renderOrder = 3; K.lp.outer.g.add(ck); }
  // floor grid
  { const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#0f2440'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(111,211,255,0.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
    gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(10, 10); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1.3; fl.receiveShadow = true; S.add(fl); }
  // air molecules: cabin side (dense), inside gap (fills through the hole), outside (sparse)
  K.air = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.022, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fdcff, emissiveIntensity: 0.6, roughness: 0.4 }), 900); K.air.frustumCulled = false; S.add(K.air);
  K.airB = []; const R = (i, k) => hash(i, k);
  for (let i = 0; i < 420; i++) K.airB.push({ r: 'cab', x: (R(i, 1) - 0.5) * 1.5, y: (R(i, 2) - 0.5) * 1.8, z: 0.08 + R(i, 3) * 1.25 });
  for (let i = 0; i < 150; i++) K.airB.push({ r: 'gap', x: (R(i, 11) - 0.5) * 0.9, y: (R(i, 12) - 0.5) * 1.25, z: -0.06 - R(i, 13) * 0.38, tb: R(i, 14) });
  for (let i = 0; i < 95; i++) K.airB.push({ r: 'out', x: (R(i, 21) - 0.5) * 1.6, y: (R(i, 22) - 0.5) * 1.9, z: -0.56 - R(i, 23) * 1.3 });
}

function mode(L, m) {   // 'cab' | 'ext' | 'lab'
  K.cab.visible = m === 'cab' || m === 'sun'; K.ext.visible = m === 'ext'; K.lab.visible = m === 'lab';
  K.deckC.im.visible = m === 'cab' || m === 'sun'; K.deckX.im.visible = m === 'ext';
  L.scene.background = K.bg[m === 'lab' ? 'lab' : (m === 'sun' ? 'sunset' : 'day')];
  const F = { cab: [0xe6f1f8, 120, 1500], sun: [0xf2c890, 120, 1500], ext: [0xe6f1f8, 150, 1700], lab: [0x17355a, 10, 60] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { cab: [0xf4f7fb, 0x6a6258, 1.55, 0xfff4e2, 2.2], sun: [0xffe6cf, 0x5a4a50, 1.4, 0xffc890, 2.3], ext: [0xe9f2fb, 0x8a96a2, 1.5, 0xfff6e8, 2.4], lab: [0xdbe8f8, 0x1a2a40, 1.5, 0xffffff, 1.6] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.tea.reset(); K.rowAhead.visible = true; K.seats.visible = true; K.person.root.visible = true; K.others.forEach((o) => (o.p.root.visible = true)); K.crack.set(0); K.fogM.opacity = 0; K.fogHole.visible = K.fogHoleRim.visible = true;
}
function cam(L, E, T, fov = 50) {
  L.camera.up.set(0, 1, 0); L.look(E, T, fov);
  K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.3, 0.8, -0.55).multiplyScalar(40));
}
// seated pose on top of Person.update: thighs forward, shins down; optional sip (mug to mouth)
const SEAT = v3(-0.13, 0, -1.17);
function seated(p, t, st = {}, sip = 0) {
  const k = p.k; p.update(t, { pos: v3(st.x ?? SEAT.x, 0.5 - 0.86 * k, st.z ?? SEAT.z), yaw: Math.PI / 2, ...st });
  const jl = st.react && st.react.kind === 'flinch' ? 0.25 * Math.sin(Math.PI * clamp(st.react.u)) : 0;
  p.legs.forEach((Lg) => { Lg.hip.rotation.set(-1.42 + jl, 0, Lg.sd * 0.06); Lg.knee.rotation.set(1.45 - jl, 0, 0); Lg.ankle.rotation.set(-0.05, 0, 0); });
  p.spine.rotation.x += -0.06 - 0.07 * (st.jolt || 0); p.head.rotation.x -= 0.18 * (st.jolt || 0);
  if (st.jolt) { const a = p.arms[0]; a.sh.rotation.x -= 0.5 * st.jolt; a.el.rotation.x -= 0.9 * st.jolt; }
  if (sip > 0) { const a = p.arms[1]; a.sh.rotation.x = lerp(a.sh.rotation.x, -1.05, sip); a.sh.rotation.z = lerp(a.sh.rotation.z, -0.35, sip); a.el.rotation.x = lerp(a.el.rotation.x, -2.25, sip); p.head.rotation.x += 0.12 * sip; }
}
function others(t) { K.others.forEach(({ p, x, z, sd }, i) => { p.update(t + i * 1.7, { pos: v3(x + 0.13, 0.5 - 0.86 * p.k, z), yaw: Math.PI / 2, look: [0.2 * Math.sin(t * 0.4 + i), 0], blinkOff: i });
  p.legs.forEach((Lg) => { Lg.hip.rotation.set(-1.42, 0, 0); Lg.knee.rotation.set(1.45, 0, 0); }); }); }
function life(L, t, v = 70) { K.deckC.update(t, v); K.deckX.update(t, v * 0.9); K.tea.update(t, 0.45); }
function airUpdate(t, gapFill = 1, gapLeak = 0, outerPush = 0) {
  const o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < K.airB.length; i++) { const b = K.airB[i]; const j = 0.05;
    let x = b.x + j * Math.sin(t * (2 + hash(i, 7) * 3) + i), y = b.y + j * Math.cos(t * (1.6 + hash(i, 8) * 3) + i * 2), z = b.z + 0.03 * Math.sin(t * 2.5 + i * 3);
    if (b.r === 'gap') { const born = clamp((gapFill - b.tb * 0.9) / 0.1); if (born <= 0) continue;   // each dot flows in through the hole, then drifts to its spot
      const fly = clamp((gapFill - b.tb * 0.9) / 0.25); const hx = LHOLE.x, hy = LHOLE.y; x = lerp(hx, x, ease(fly)); y = lerp(hy, y, ease(fly)); z = lerp(-0.02, z, ease(fly));
      if (gapLeak > 0) { const lk = clamp((gapLeak - hash(i, 9) * 0.6) / 0.4); if (lk >= 1) continue; z -= lk * 1.6; } }
    if (b.r === 'out') { x *= 1; }
    o.position.set(x, y, z); o.scale.setScalar(b.r === 'out' ? 0.9 : 1); o.updateMatrix(); K.air.setMatrixAt(k++, o.matrix); }
  K.air.count = k; K.air.instanceMatrix.needsUpdate = true;
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do plane windows', 540, 245, 78, '#ffffff', a); L.text('HAVE TINY HOLES?', 540, 375, 112, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function ring2D(L, p, r, a, col = '#ff8a3d', t = 0) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 9; const rr = r * (1 + 0.08 * Math.sin(t * 8)); c.beginPath(); c.arc(p[0], p[1], rr, 0, 7); c.stroke(); c.restore(); }
function altTag(L, t, a) { L.tag('ALTITUDE 35,000 FT', 540, 1250, 40, '#ffffff', a); }
const LP = (x, y, z) => L_.project(OL.clone().add(v3(x, y, z)));
let L_ = null;
function labPanes(t, gap = 0.5) { K.lp.inner.g.position.z = PZ.inner * gap * 2; K.lp.mid.g.position.z = 0; K.lp.outer.g.position.z = PZ.outer * gap * 2; }

// ---------- scenes ----------
const HOOK_E = (t) => v3(0.8 - 0.05 * t, 1.34 - 0.01 * t, -0.7 - 0.04 * t), HOOK_T = v3(-0.13, 1.17, -1.34);
export const SCENES = {
  h(L, t, T) {   // HOOK: his window's outer pane cracks from frame 0; he flinches, spills a little tea, then stares at it
    mode(L, 'cab'); L_ = L; K.rowAhead.visible = false;
    const cu = 0.32 + 0.4 * seg(t, 0, 0.5) + 0.28 * seg(t, 0.6, 1.9); K.crack.set(cu);
    const tF = 0.12;
    if (t > tF) K.tea.burst(K.person.handWorld(true).add(v3(0, 0.05, 0)), tF + 0.05, 26, 1.1, 1, v3(0.15, 1, 0.2));
    seated(K.person, t, { expr: t < tF ? 'calm' : (t < 2.4 ? 'shock' : 'worried'), look: t < 0.5 ? [0.2, 0.05] : [lerp(0.2, 0.7, seg(t, 0.5, 0.9)), -0.05],
      jolt: Math.sin(Math.PI * clamp((t - tF) / 0.9)) * (t > tF ? 1 : 0) });
    others(t);
    const jolt = 0.006 * Math.exp(-(t - 0.05) * 6) * Math.sin(t * 70) * (t > 0.04 ? 1 : 0);
    cam(L, HOOK_E(t).add(v3(0, jolt, 0)), HOOK_T, 52);
    life(L, t);
    return (L) => {
      title(L);
      pop(L, 'CRACK!', 760, 700, 0.0, t, '#ffd23f', 104, 1.2);
      small(L, 'SIMULATION', 540, 1360, seg(t, 0.05, 0.25));
    };
  },
  s1(L, t, T) {  // exterior jet at 35,000 ft -> he's fine (cabin) -> real 2018 diversion card (exterior) -> push in on the tiny hole
    const p2 = L.P('s1', 2, 0) - 0.1, p3 = L.P('s1', 3, 0) - 0.1, p7 = L.P('s1', 7, 0) - 0.1; L_ = L;
    if (t < p2 || (t >= p3 && t < p7)) {
      mode(L, 'ext'); const first = t < p2; const u = first ? seg(t, 0, p2) : seg(t, p3, p7);
      K.jet.position.set(0, 0.6 * Math.sin(t * 0.7), 0); K.jet.rotation.set(0.01 * Math.sin(t * 0.9), 0, 0.012 * Math.sin(t * 0.5));
      if (first) cam(L, OX.clone().add(v3(lerp(30, 16, u), lerp(10, 7, u), lerp(54, 30, u))), OX.clone().add(v3(lerp(-1, 2, u), 4.4, 0)), 50);
      else cam(L, OX.clone().add(v3(lerp(-30, -18, u), lerp(-6, 2, u), lerp(52, 44, u))), OX.clone().add(v3(-2, 6, 0)), 50);
      life(L, t, 90);
      return (L) => {
        if (first) { L.tag('35,000 FT', 540, 330, 64, '#ffffff', seg(t, 0.1, 0.4)); const w = L.project(OX.clone().add(v3(7, 4.85, 1.95)));
          ring2D(L, w, 46, seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)), '#ff8a3d', t); if (w) pop(L, 'CRACK!', w[0], w[1] - 70, L.P('s1', 1, 0.6), t, '#ffd23f', 70, 1.0); small(L, 'SIMULATION', 540, 1360, 1); }
        else {
          const a = seg(t, p3, p3 + 0.3);
          L.stamp('IT REALLY HAPPENS', 540, 330, '#ffd23f', a, 70);
          const q = seg(t, L.P('s1', 4, 0), L.P('s1', 4, 0.3));
          panel(L, 110, 420, 860, 400, q);
          L.text('2 MAY 2018', 540, 505, 64, '#ffd23f', q);
          L.text('CHICAGO → NEWARK', 540, 580, 46, '#ffffff', seg(t, L.P('s1', 5, 0), L.P('s1', 5, 0.15)));
          L.text('ONE CRACKED PANE: LANDED EARLY', 540, 650, 38, '#ffffff', seg(t, L.P('s1', 5, 0.4), L.P('s1', 5, 0.6)));
          L.text('CABIN KEPT ITS PRESSURE ✓', 540, 735, 44, '#5fe08a', seg(t, L.P('s1', 6, 0), L.P('s1', 6, 0.3)));
          small(L, 'SCHEMATIC: NOT THE REAL AIRCRAFT', 540, 1360, 1);
        }
      };
    }
    mode(L, 'cab');
    if (t < p3) {   // "But he's fine."
      K.rowAhead.visible = false; K.crack.set(1); const u = seg(t, p2, p3);
      seated(K.person, t, { expr: 'worried', look: [lerp(0.9, 0.2, u), 0], react: { kind: 'shrug', u: seg(t, p2 + 0.2, p3) } });
      others(t); cam(L, HOOK_E(1.5).add(v3(0.05, 0, 0.05)), HOOK_T, 52); life(L, t);
      return (L) => { L.tag("HE'S FINE", 540, 330, 66, '#5fe08a', seg(t, p2 + 0.1, p2 + 0.3)); mark(L, 860, 500, true, seg(t, p2 + 0.2, p2 + 0.5), 0.9); small(L, 'SIMULATION', 540, 1360, 1); };
    }
    // "The reason? This tiny hole." -> macro push to the hole
    K.rowAhead.visible = false; K.crack.set(1); const u = seg(t, p7, T - 0.2);
    seated(K.person, t, { expr: 'calm', look: [1.0, -0.1] }); others(t);
    const E = v3(lerp(0.65, HX + 0.05, u), lerp(1.3, HOLE.y + 0.03, u), lerp(-0.6, WZ + 0.2, u)), Tg = v3(lerp(-0.1, HX, u), lerp(1.12, HOLE.y, u), WZ - 0.04);
    cam(L, E, Tg, lerp(52, 40, u)); life(L, t);
    return (L) => {
      const hp = L.project(HOLE); const a = seg(t, L.P('s1', 8, 0), L.P('s1', 8, 0.3));
      ring2D(L, hp, lerp(30, 90, u), a, '#ff8a3d', t);
      if (hp && a > 0) { L.arrow(hp[0] + 260, hp[1] - 260, hp[0] + 80, hp[1] - 80, '#ff8a3d', a, 14); L.tag('THIS TINY HOLE', 540, 330, 66, '#ff8a3d', a); }
    };
  },
  s2(L, t, T) {  // exploded view: three panes slide apart; labels in order
    mode(L, 'lab'); L_ = L; const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p3 = L.P('s2', 3, 0), p6 = L.P('s2', 6, 0), p8 = L.P('s2', 8, 0);
    labPanes(t, 0.06 + 0.44 * seg(t, p1 - 0.2, p1 + 0.6)); K.labCrack.set(0);
    K.lp.inner.gm.opacity = 0.18; K.lp.mid.gm.opacity = 0.22; K.lp.outer.gm.opacity = 0.22;
    K.lp.outer.gm.emissiveIntensity = 0.15 + 0.4 * seg(t, p8, p8 + 0.4) * (0.7 + 0.3 * Math.sin(t * 6));
    airUpdate(t, 0, 0); K.air.visible = false;
    const u = seg(t, 0, T); const ang = lerp(0.95, 0.75, u);
    cam(L, OL.clone().add(v3(Math.sin(ang) * 3.4, lerp(0.9, 0.6, u), Math.cos(ang) * 3.4)), OL.clone().add(v3(0, -0.1, -0.05)), 50);
    return (L) => {
      L.stamp('3 PANES', 540, 330, '#ffd23f', seg(t, p1, p1 + 0.3) * (1 - seg(t, p2 - 0.1, p2 + 0.2)), 96);
      const lab = (s, k, a, col, dy = 0) => { const pz = K.lp[k].g.position.z; const p = LP(0.62, 0.55 + dy, pz); if (p) L.tag(s, clamp(p[0], 280, 800), p[1], 34, col, a); };
      lab('1 · SCRATCH GUARD', 'inner', seg(t, p2, p2 + 0.3), '#ffffff', 0.32);
      lab('2 · MIDDLE PANE', 'mid', seg(t, p3, p3 + 0.3), '#6fd3ff', 0.05);
      const hp = LP(LHOLE.x, LHOLE.y, 0.02); ring2D(L, hp, 46, seg(t, L.P('s2', 5, 0), L.P('s2', 5, 0.3)), '#ff8a3d', t);
      if (hp) L.tag('THE HOLE', clamp(hp[0] + 150, 260, 820), hp[1] + 90, 34, '#ff8a3d', seg(t, L.P('s2', 5, 0), L.P('s2', 5, 0.3)));
      lab('3 · OUTER PANE', 'outer', seg(t, p6, p6 + 0.3), '#ff8a3d', -0.22);
      L.tag('THE REAL WALL', 540, 1220, 54, '#ff8a3d', seg(t, p8, p8 + 0.3));
      L.tag('← CABIN', 190, 1120, 32, '#ffffff', seg(t, 0.3, 0.6)); L.tag('OUTSIDE →', 890, 1120, 32, '#9fd3ff', seg(t, 0.3, 0.6));
      small(L, 'EXPLODED VIEW · SCHEMATIC · HOLE ENLARGED', 540, 1360, 1);
    };
  },
  s3(L, t, T) {  // pressure: dense cabin air vs thin outside air; the hole fills the gap; middle pane balanced; outer pane takes the push
    mode(L, 'lab'); L_ = L; labPanes(t, 0.5); K.labCrack.set(0); K.air.visible = true;
    const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0), p6 = L.P('s3', 6, 0), p7 = L.P('s3', 7, 0);
    const fill = seg(t, p4 + 0.3, p5 + 0.2); airUpdate(t, fill, 0);
    K.lp.outer.gm.emissiveIntensity = 0.15 + 0.6 * seg(t, p7, p7 + 0.4) * (0.7 + 0.3 * Math.sin(t * 7));
    K.lp.mid.gm.emissiveIntensity = 0.15 + 0.4 * seg(t, p5, p5 + 0.4) * (1 - seg(t, p7 - 0.2, p7));
    const u = seg(t, 0, T); const ang = lerp(1.12, 1.22, u);
    cam(L, OL.clone().add(v3(Math.sin(ang) * 5.0, lerp(0.8, 1.0, u), Math.cos(ang) * 5.0 - 0.15)), OL.clone().add(v3(0, -0.1, -0.15)), 50);
    return (L) => {
      const aO = seg(t, p1, p1 + 0.3);
      L.tag('CABIN AIR', 230, 560, 38, '#ffffff', seg(t, 0.1, 0.4));
      L.tag('OUTSIDE AIR', 830, 560, 38, '#9fd3ff', aO);
      L.tag('< 1/4 OF SEA-LEVEL PRESSURE', 540, 1210, 40, '#9fd3ff', aO * (1 - seg(t, p2 - 0.1, p2 + 0.1)));
      // cabin pushes out, hard
      const aP = seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.2, p4));
      for (const y of [0.45, 0, -0.45]) { const A = LP(0, y, 1.3), B = LP(0, y, 0.62); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#ff8a3d', aP, 14); }
      L.stamp('PUSHES OUT, HARD', 540, 330, COL.accent, seg(t, p2 + 0.2, p2 + 0.5) * (1 - seg(t, p4 - 0.2, p4)), 76);
      // the hole lets air into the gap
      const hp = LP(LHOLE.x, LHOLE.y, 0.02); const aH = seg(t, p4, p4 + 0.3) * (1 - seg(t, p5 - 0.1, p5 + 0.2));
      ring2D(L, hp, 42, aH, '#ff8a3d', t); if (hp && aH > 0) L.tag('AIR IN THROUGH THE HOLE', 540, 1210, 40, '#6fd3ff', aH);
      // same pressure both sides -> middle feels nothing
      const aB = seg(t, p5, p5 + 0.3) * (1 - seg(t, p7 - 0.2, p7));
      for (const y of [0.3, -0.2]) { const A = LP(0, y, 0.38), B = LP(0, y, 0.08), C = LP(0, y, -0.38), D = LP(0, y, -0.08); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#6fd3ff', aB, 11); if (C && D) L.arrow(C[0], C[1], D[0], D[1], '#6fd3ff', aB, 11); }
      L.stamp('SAME BOTH SIDES', 540, 330, '#6fd3ff', aB, 76);
      L.tag('MIDDLE PANE FEELS NOTHING', 540, 1210, 40, '#6fd3ff', seg(t, p6, p6 + 0.3) * (1 - seg(t, p7 - 0.2, p7)));
      // outer takes the whole push
      const aW = seg(t, p7, p7 + 0.3);
      for (const y of [0.45, 0, -0.45]) { const A = LP(0, y, -0.1), B = LP(0, y, -0.85); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#ff8a3d', aW, 18); }
      L.stamp('OUTER PANE TAKES IT ALL', 540, 330, COL.accent, aW, 68);
      small(L, 'SCHEMATIC · NOT TO SCALE', 540, 1360, 1);
    };
  },
  s4(L, t, T) {  // the spare: outer pane breaks, gap air escapes, the middle pane takes the push
    mode(L, 'lab'); L_ = L; labPanes(t, 0.5); K.air.visible = true;
    const p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0); const tb = p2 + 0.4;
    K.labCrack.set(seg(t, tb, tb + 0.5)); airUpdate(t, 1, seg(t, tb + 0.2, tb + 1.4));
    K.lp.outer.gm.emissiveIntensity = 0.15 + 0.5 * (1 - seg(t, tb, tb + 0.3));
    K.lp.mid.gm.emissiveIntensity = 0.15 + 0.7 * seg(t, p3, p3 + 0.4) * (0.75 + 0.25 * Math.sin(t * 6));
    K.lp.mid.rim.material.emissiveIntensity = 0.35 + 0.6 * seg(t, p3, p3 + 0.4);
    const u = seg(t, 0, T); const ang = lerp(1.35, 1.1, u);
    cam(L, OL.clone().add(v3(Math.sin(ang) * 3.6, lerp(0.8, 0.5, u), Math.cos(ang) * 3.6)), OL.clone().add(v3(0, -0.05, -0.1)), 50);
    return (L) => {
      L.stamp('THE SPARE', 540, 330, '#6fd3ff', seg(t, 0.05, 0.35) * (1 - seg(t, p2 - 0.2, p2)), 96);
      L.tag('KEPT IN RESERVE', 540, 1210, 44, '#6fd3ff', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, p2 - 0.2, p2)));
      pop(L, 'CRACK!', 760, 640, tb + 0.05, t, '#ffd23f', 96, 1.0);
      const aT = seg(t, p3, p3 + 0.3);
      for (const y of [0.45, 0, -0.45]) { const A = LP(0, y, 0.75), B = LP(0, y, 0.05); if (A && B) L.arrow(A[0], A[1], B[0], B[1], '#5fe08a', aT, 16); }
      L.stamp('MIDDLE PANE TAKES OVER', 540, 330, '#5fe08a', aT, 66);
      mark(L, 880, 520, true, seg(t, p3 + 0.4, p3 + 0.7), 0.9);
      small(L, 'SCHEMATIC', 540, 1360, 1);
    };
  },
  s5(L, t, T) {  // bonus: no hole -> the gap fogs up; with the hole -> clear (two neighbouring windows)
    mode(L, 'cab'); L_ = L; const p1 = L.P('s5', 1, 0), p2 = L.P('s5', 2, 0);
    K.fogM.opacity = 0.95 * seg(t, p1 + 0.3, p2 + 0.6); K.fogHole.visible = K.fogHoleRim.visible = false; K.rowAhead.visible = false;
    K.seats.visible = false; K.person.root.visible = false; K.others.forEach((o) => (o.p.root.visible = false));
    const u = seg(t, 0, T); cam(L, v3(HX + lerp(-0.18, -0.3, u), WY + 0.05, lerp(0.15, 0.0, u)), v3(HX - 0.265, WY - 0.02, WZ), 50);
    life(L, t);
    return (L) => {
      L.stamp('BONUS JOB', 540, 330, '#ffd23f', seg(t, 0.05, 0.35), 90);
      const A = L.project(v3(HX - PITCH, WY + WH / 2 + 0.06, WZ)), B = L.project(v3(HX, WY + WH / 2 + 0.06, WZ));
      const a = seg(t, p1, p1 + 0.3);
      if (A) L.tag('NO HOLE', A[0], A[1] - 10, 40, '#ff6a5a', a); if (B) L.tag('HOLE', B[0], B[1] - 10, 40, '#5fe08a', a);
      const A2 = L.project(v3(HX - PITCH, WY + 0.04, WZ)), B2 = L.project(v3(HX, WY + 0.04, WZ)); const b = seg(t, p2 + 0.4, p2 + 0.7);
      if (A2) { mark(L, A2[0], A2[1], false, b, 0.9); L.tag('FOGS UP', A2[0], A2[1] + 110, 34, '#ff6a5a', b); }
      if (B2) { mark(L, B2[0], B2[1], true, b, 0.9); L.tag('STAYS CLEAR', B2[0], B2[1] + 110, 34, '#5fe08a', b); }
      const hp = L.project(HOLE); ring2D(L, hp, 26, seg(t, p1, p1 + 0.3), '#ff8a3d', t);
      small(L, 'SIMULATION: SAME WINDOW WITHOUT THE HOLE (LEFT)', 540, 1360, 1);
    };
  },
  s6(L, t, T) {  // callback: same seat, cracked pane, he sips his tea; logo slam
    mode(L, 'cab'); L_ = L; K.rowAhead.visible = false; K.crack.set(1);
    const p3 = L.P('s6', 3, 0), p4 = L.P('s6', 4, 0);
    const sip = seg(t, p3, p3 + 0.5) * (1 - seg(t, p4 + 0.2, p4 + 0.7));
    seated(K.person, t, { expr: t > L.P('s6', 2, 0) ? 'happy' : 'calm', look: t < L.P('s6', 2, 0) ? [1.0, -0.05] : [0.15, 0.05] }, sip);
    others(t); cam(L, HOOK_E(0.6 + 0.6 * seg(t, 0, T)), HOOK_T, 52); life(L, t);
    return (L) => {
      L.text('REMEMBER THAT CRACK?', 540, 330, 64, COL.accent, seg(t, 0, 0.2) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))));
      L.tag('OUTER PANE BROKE', 540, 330, 56, '#ff8a3d', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)) * (1 - seg(t, L.P('s6', 2, 0) - 0.1, L.P('s6', 2, 0))));
      L.tag('THE SPARE HELD', 540, 330, 60, '#5fe08a', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)) * (1 - seg(t, p4 - 0.1, p4)));
      mark(L, 870, 520, true, seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)) * (1 - seg(t, p4 - 0.1, p4)), 0.9);
      L.logoSlam(L.P('s6', 4, 0.5), t, 660, 560, 420);
    };
  },
  s7(L, t, T) {  // sunset close-up of the hole: look for it on your next flight; FOUND IT; NEXT
    const p4s = L.P('s7', 4, 0) - 0.1;
    if (t >= p4s) {   // NEXT: the jet flies on into the sunset (exterior, warm light)
      mode(L, 'ext'); L_ = L; L.scene.background = K.bg.sunset; L.scene.fog.color.set(0xf2c890); K.sun.color.set(0xffc890); K.hemi.color.set(0xffe6cf);
      const u = seg(t, p4s, T); K.jet.position.set(0, 0.5 * Math.sin(t * 0.7), 0); K.jet.rotation.set(-0.06 * u, 0, 0.02 * Math.sin(t * 0.5));
      cam(L, OX.clone().add(v3(lerp(-34, -48, u), lerp(9, 12, u), lerp(30, 24, u))), OX.clone().add(v3(4, 4, 0)), 50); life(L, t, 90);
      return (L) => { L.tag('NEXT: WHY GIANT DAMS ARE CURVED', 540, 330, 40, COL.accent, seg(t, p4s + 0.1, p4s + 0.5)); };
    }
    mode(L, 'sun'); L_ = L; K.rowAhead.visible = false; K.person.root.visible = false; K.seats.visible = false; K.others.forEach((o) => (o.p.root.visible = false));
    const u = seg(t, 0, p4s); cam(L, v3(HX + lerp(0.3, 0.1, u), WY + 0.06, lerp(WZ + 1.3, WZ + 0.9, u)), v3(HX, WY + 0.04, WZ), 55);
    life(L, t, 60);
    return (L) => {
      const hp = L.project(HOLE); const a = seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.3));
      ring2D(L, hp, 70, a, '#ff8a3d', t);
      const p2 = L.P('s7', 2, 0), p4 = L.P('s7', 4, 0);
      L.tag('NEXT FLIGHT: FIND THE HOLE', 540, 330, 54, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('BOTTOM OF YOUR WINDOW', 540, 440, 40, '#ff8a3d', a * (1 - seg(t, p2 - 0.2, p2)));
      const q = seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.2, p4));
      panel(L, 150, 250, 780, 260, q); L.text('FOUND IT?', 540, 345, 70, '#ffffff', q);
      L.tag('COMMENT "FOUND IT" ↓', 540, 455, 44, '#ffd23f', q * seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.3)) * (0.92 + 0.08 * Math.sin(t * 6)));
      L.tag('NEXT: WHY GIANT DAMS ARE CURVED', 540, 330, 40, COL.accent, seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.5)));
    };
  },
};
