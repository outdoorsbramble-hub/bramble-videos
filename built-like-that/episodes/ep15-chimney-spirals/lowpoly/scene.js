// ep15 low-poly: Why do tall chimneys wear spirals?
// Hook ("what if", made clear by the script: "Imagine a plain steel chimney, on a steady breeze"): a breezy spring park beside a small works. A man
// flying a kite faces the camera; behind him a PLAIN steel chimney is already swinging side to side at frame 0 (CLANG!), it buckles low down at
// ~0.6 s and the top section topples sideways into the empty yard (dust by ~2.5 s). He has let go of the kite line, hands on head (never hurt).
// Then: rewind, high shot downwind: the kite streams towards us (wind THIS way) while the chimney swings ACROSS the wind -> straight down over the
// chimney top: air peels off left, right, left as swirls (a Karman street drawn in 3D-anchored lines), each swirl tugs it sideways -> back on the
// ground: the tugs land in time with its own sway rhythm (sway meter climbs, trail of the top grows) -> REAL: Cedar Point, Ohio, January 2002, a
// theme park shut for winter, three tall steel ride towers in the snow; one swings and snaps (no people) -> 1957 card, the spiral fins grow up the
// chimney -> slices at different heights: swirls out of step, tug arrows fight, the meter stays low -> twin comparison: plain swings, spiral barely
// moves -> callback: same park, steady breeze, the spiral chimney stands still, thumbs up, logo slam -> orbit round the finned top: count the fins
// (answer only in the YouTube description), NEXT oil tankers.
// Sources: episodes/ep15-chimney-spirals/sources.md. No on-screen disclaimer tags (owner 2026-12-22).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
import { Gulls, Hills, Clouds, Fields, Dust, Debris, Sparks } from '/engine/lowpoly/world.js';

// person (a different, unnamed person every episode): man, short black hair, light-tan skin, red hoodie, jeans, white trainers, kite line
export const PERSON = { seed: 1501, over: { hair: 'short', hairCol: 0x1d1a18, beard: false, glasses: false, skin: 0xe8b894, top: 'hoodie', topCol: 0xb5302c, inner: 0xf2efe8,
  bottom: 'jeans', bottomCol: 0x3d5a80, shoeCol: 0xf0efe9, scarf: null, height: 1.78, build: 1.0 } };
export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.1, tail: 0.25,
  extra: { h: 1.9, s1: 0.3, s2: 0.3, s3: 0.3, s4: 0.8, s5: 0.3, s6: 0.3, s7: 0.8, s8: 1.0 },
  music: { mood: 'tension' },
  hot: ['spirals?', 'plain', 'steady', 'storm.', 'this', 'that', 'side!', 'above.', 'swirl,', 'left,', 'right,', 'left.', 'sideways.', 'rhythm,', 'tug',
        'time,', 'swing.', 'higher,', 'higher.', 'real.', 'ohio,', '2002.', 'winter.', 'swinging,', 'snapped.', 'fix?', '1957,', 'scruton,', 'fins', 'spiral.',
        'different', 'heights,', 'moments.', 'fight', 'never', 'swings.', 'spiral:', 'barely', 'notice.', 'reason.', 'count', 'number!', 'oil', 'tankers', 'hulls.'],
  sfx: (L) => [
    ['h', 0.0, 'aeolian', 0.55], ['h', 0.02, 'clank', 0.7], ['h', 0.3, 'creak', 0.5], ['h', TB_H, 'snap', 0.85], ['h', TB_H + 0.05, 'crack', 0.6], ['h', TB_H + 0.3, 'whoosh', 0.35],
    ['h', TB_H + UH_H, 'thud', 0.8], ['h', TB_H + UH_H, 'rumble', 0.7],
    ['s1', 0.0, 'wind', 0.35], ['s1', 0.2, 'aeolian', 0.3], ['s1', L.P('s1', 4, 0) - 0.2, 'aeolian', 0.4], ['s1', L.P('s1', 5, 0), 'creak', 0.35],
    ['s2', 0.0, 'whoosh', 0.4], ['s2', L.P('s2', 1, 0.2), 'wind', 0.3], ['s2', L.P('s2', 3, 0), 'whoosh', 0.18], ['s2', L.P('s2', 4, 0), 'whoosh', 0.18], ['s2', L.P('s2', 5, 0), 'whoosh', 0.18],
    ['s3', 0.0, 'aeolian', 0.35], ['s3', L.P('s3', 1, 0), 'creak', 0.35], ['s3', L.P('s3', 3, 0), 'creak', 0.45], ['s3', L.P('s3', 4, 0), 'aeolian', 0.45], ['s3', L.P('s3', 4, 0.3), 'creak', 0.55],
    ['s4', 0.0, 'wind', 0.45], ['s4', L.P('s4', 5, 0), 'aeolian', 0.35], ['s4', L.P('s4', 5, 0.6), 'creak', 0.45], ['s4', L.P('s4', 6, 0.0), 'snap', 0.75], ['s4', L.P('s4', 6, 0.0) + 1.6, 'rumble', 0.6], ['s4', L.P('s4', 6, 0.0) + 1.6, 'thud', 0.6],
    ['s5', 0.0, 'whoosh', 0.35], ['s5', L.P('s5', 4, 0), 'clank', 0.35], ['s5', L.P('s5', 4, 0.5), 'clank', 0.3], ['s5', L.P('s5', 5, 0), 'clank', 0.3],
    ['s6', 0.0, 'whoosh', 0.35], ['s6', L.P('s6', 0, 0.2), 'wind', 0.3],
    ['s7', 0.0, 'aeolian', 0.3], ['s7', L.P('s7', 0, 0.5), 'creak', 0.4], ['s7', L.P('s7', 4, 0) - 0.15, 'whoosh', 0.35], ['s7', L.P('s7', 5, 0), 'wind', 0.3], ['s7', L.P('s7', 7, 0.5) + 0.16, 'slam', 0.9],
    ['s8', 0.0, 'whoosh', 0.35], ['s8', L.P('s8', 3, 0) - 0.2, 'whoosh', 0.3],
  ],
};
export const SRC = [
  ['s2', 1, 'SOURCES: Wikipedia · helicalstrakes.com'],
  ['s3', 0, 'SOURCES: Wikipedia · helicalstrakes.com'],
  ['s4', 1, 'SOURCES: Wikipedia · PointBuzz · Coasterpedia'],
  ['s5', 1, 'SOURCES: Wikipedia · helicalstrakes.com · US patent 3076533'],
  ['s6', 0, 'SOURCES: helicalstrakes.com · Wikipedia'],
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
const CZ = 95, CH = 56, CR = 1.75;          // chimney base (0, 0, CZ), height, mean radius (D = 3.5 m)
const C2X = 40;                              // twin plain chimney for the comparison, 40 m to +x (screen left from the -z side)
const OX = 1600;                             // the 2002 winter park sits 1.6 km away along x
const TB_H = 0.5, UH_H = 1.75;              // hook: break time, time from break to the top section hitting the yard
const PER = 1.6;                             // sway period (s), readable on screen

// ---------- CHIMNEY kit (ep15): a tapered steel stack built from stacked segments that bend in its first sway mode, can buckle low down and
// topple as a rigid column, and can grow three-start helical strakes (Scruton fins) up its top half. Reusable for masts, towers, risers.
class Chimney {
  constructor(parent, { H = CH, r0 = 1.9, r1 = 1.6, n = 28, base = v3(0, 0, 0), bands = true, fins = true, finFrom = 0.42, pitch = 17.5 } = {}) {
    this.H = H; this.n = n; this.h = H / n; this.g = new THREE.Group(); this.g.position.copy(base); parent.add(this.g);
    add(this.g, new THREE.BoxGeometry(7.5, 1.2, 7.5), mat(0x9a968c), 0, 0.6, 0);
    add(this.g, new THREE.CylinderGeometry(r0 + 0.45, r0 + 0.6, 0.5, 18), mat(0x6c7075, { metalness: 0.3 }), 0, 1.35, 0);
    const DS = { side: THREE.DoubleSide }, steel = mat(0x8d9399, { metalness: 0.25, roughness: 0.6, ...DS }), steel2 = mat(0x7f858b, { metalness: 0.25, roughness: 0.6, ...DS }), red = mat(0xc23b30, DS), white = mat(0xeeeeea, DS), ring = mat(0x5a5f66, { metalness: 0.3 });
    this.segs = [];
    const rAt = (y) => lerp(r0, r1, y / H); this.rAt = rAt;
    for (let i = 0; i < n; i++) {
      const s = new THREE.Group(); this.g.add(s); const y0 = i * this.h;
      const m = bands && i >= n - 4 ? (i % 2 ? white : red) : (i % 2 ? steel : steel2);
      add(s, new THREE.CylinderGeometry(rAt(y0 + this.h), rAt(y0), this.h * 1.01, 20, 1, true).translate(0, this.h / 2, 0), m);
      if (i % 4 === 0) add(s, new THREE.TorusGeometry(rAt(y0) + 0.02, 0.07, 4, 20).rotateX(Math.PI / 2), ring, 0, 0.02, 0);
      if (i === n - 1) add(s, new THREE.TorusGeometry(rAt(H) - 0.05, 0.16, 5, 20).rotateX(Math.PI / 2), mat(0x2b2d31), 0, this.h, 0);
      if (i === n - 1) add(s, new THREE.CircleGeometry(rAt(H) - 0.1, 20).rotateX(-Math.PI / 2), mat(0x141518, { side: THREE.DoubleSide }), 0, this.h - 0.3, 0);
      s.userData = { y0, fins: [] }; this.segs.push(s);
    }
    // ladder up one side (helps read the bending)
    this.ladder = [];
    // fins: three starts, 120 degrees apart, protruding ~0.1 D, pitch ~5 D, over the top part
    this.fins = []; this.finMat = mat(0x9aa1a8, { metalness: 0.3, roughness: 0.55, emissive: 0x000000 });
    if (fins) {
      const fg = new THREE.BoxGeometry(0.36, 1, 0.07), y0 = finFrom * H;
      for (let st = 0; st < 3; st++) {
        for (let y = y0; y < H - 0.3; y += 0.45) {
          const r = rAt(y), phi = st * 2 * Math.PI / 3 + 2 * Math.PI * (y - y0) / pitch;
          const rr = v3(Math.cos(phi), 0, Math.sin(phi)), tt = v3(-Math.sin(phi), 0, Math.cos(phi));
          const d = tt.clone().multiplyScalar(2 * Math.PI * r).add(v3(0, pitch, 0)).normalize();
          const zz = rr.clone().cross(d).normalize(); const len = 0.45 / d.y * 1.08;
          const i = Math.min(n - 1, Math.floor(y / this.h)), s = this.segs[i];
          const f = new THREE.Mesh(fg, this.finMat); f.castShadow = true;
          f.matrix.makeBasis(rr, d, zz); f.matrix.scale(v3(1, len, 1)); f.matrix.setPosition(rr.x * (r + 0.17), y - s.userData.y0, rr.z * (r + 0.17));
          f.matrixAutoUpdate = false; f.userData = { y, st }; s.add(f); this.fins.push(f);
        }
      }
    }
    this.debris = null;
  }
  // xt: sideways offset of the top (m, along x). brk: { tb, t, yb, uh, end } -> top part topples as a rigid column about the break edge.
  // grow: 0..1 shows the fins spiralling up; finsOn false hides them.
  pose(xt, { brk = null, grow = 1, finsOn = true } = {}) {
    const H = this.H, f = (s) => 1.5 * s * s - 0.5 * s * s * s, df = (s) => 3 * s - 1.5 * s * s;
    let pv = null, th0 = 0, th = 0;
    if (brk && brk.t >= brk.tb) {
      const sb = brk.yb / H; pv = v3(brk.xb * f(sb), brk.yb, 0); th0 = Math.atan(brk.xb * df(sb) / H);
      const u = brk.t - brk.tb, uh = brk.uh, end = brk.end;
      if (brk.dropTo !== undefined) { const q = Math.pow(clamp(u / uh), 2); pv.y = lerp(brk.yb, brk.dropTo, q); pv.x -= 2.8 * Math.sqrt(q); }   // the broken end falls too (long sections)
      th = u < uh ? th0 + (end - th0) * Math.pow(u / uh, 2.1) : end - 0.035 * Math.exp(-(u - uh) * 5) * Math.abs(Math.sin((u - uh) * 13));
    }
    for (const s of this.segs) {
      const y0 = s.userData.y0;
      if (pv && y0 >= brk.yb - 0.01) {
        const d = y0 - brk.yb, ps = brk.psi || 0, dv = v3(Math.cos(ps), 0, Math.sin(ps));
        s.position.set(pv.x + dv.x * Math.sin(th) * d, pv.y + Math.cos(th) * d, dv.z * Math.sin(th) * d); s.quaternion.setFromAxisAngle(v3(Math.sin(ps), 0, -Math.cos(ps)), th);
      } else {
        const xs = pv ? brk.xb * Math.exp(-(brk.t - brk.tb) * 2.5) * Math.cos((brk.t - brk.tb) * 6) * 0.3 : xt;   // stump springs back
        const sN = y0 / H; s.position.set(xs * f(sN), y0, 0); s.rotation.set(0, 0, -Math.atan(xs * df(sN) / H));   // (rotation.set also resets the quaternion)
      }
    }
    const gy = this.fins.length ? (this.fins[0].userData.y + (H - this.fins[0].userData.y) * grow) : 0;
    this.fins.forEach((m) => (m.visible = finsOn && m.userData.y <= gy + 0.01));
    return th;
  }
  topWorld(xt) { const p = this.g.position; return v3(p.x + xt, p.y + this.H, p.z); }
}

// ---------- kite kit (ep15): diamond kite with sticks and a bow tail, line sagging from the hand ----------
function buildKite(parent) {
  const k = new THREE.Group(); parent.add(k);
  const sh = new THREE.BufferGeometry();
  sh.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.9, 0, -0.6, 0.2, 0, 0, -1.1, 0, 0, 0.9, 0, 0, -1.1, 0, 0.6, 0.2, 0], 3)); sh.computeVertexNormals();
  const halves = [mat(0xff8a3d, { side: THREE.DoubleSide }), mat(0x3fb7e8, { side: THREE.DoubleSide })];
  const a = new THREE.Mesh(sh, halves[0]); const g2 = sh.clone(); const b = new THREE.Mesh(g2, halves[1]);
  a.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0.9, 0, -0.6, 0.2, 0, 0, -1.1, 0], 3)); a.geometry.computeVertexNormals();
  b.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0.9, 0, 0, -1.1, 0, 0.6, 0.2, 0], 3)); b.geometry.computeVertexNormals();
  k.add(a, b);
  const st = rod(k, 0.025, 0x3a2a1a, 4); setRod(st, v3(0, 0.9, 0.02), v3(0, -1.1, 0.02)); const st2 = rod(k, 0.025, 0x3a2a1a, 4); setRod(st2, v3(-0.6, 0.2, 0.02), v3(0.6, 0.2, 0.02));
  const tail = []; for (let i = 0; i < 7; i++) { const bw = add(k, new THREE.BoxGeometry(0.28, 0.12, 0.02), mat(i % 2 ? 0xffd23f : 0xff8a3d, { side: THREE.DoubleSide })); tail.push(bw); }
  k.scale.setScalar(1.15);
  const line = []; for (let i = 0; i < 16; i++) line.push(rod(parent, 0.012, 0xf4f1ea, 3));
  return { k, tail, line };
}
function kiteAt(t, hand, free = -1) {   // kite flies downwind (-z) of the hand; free >= 0: seconds since he let go (kite + line drift away)
  const KT = K.kite; const bob = v3(1.6 * Math.sin(t * 0.7) + 0.5 * Math.sin(t * 1.9), 1.0 * Math.sin(t * 0.9 + 1), 0);
  const kp = v3(-3.5, 15.5, -17).add(bob).add(free >= 0 ? v3(0.6 * free, 1.4 * free, -6.5 * free) : v3(0, 0, 0)).add(K.personPos);
  KT.k.position.copy(kp); KT.k.rotation.set(-0.5 + 0.08 * Math.sin(t * 1.3), Math.PI, 0.25 * Math.sin(t * 0.8));
  KT.tail.forEach((b, i) => { b.position.set(0.25 * Math.sin(t * 3 - i * 0.8), -1.25 - i * 0.32, -0.05 * i); b.rotation.z = 0.5 * Math.sin(t * 4 - i); });
  const end = free >= 0 ? hand.clone().add(v3(0.4 * free, 3.8 * free * free + 1.2 * free, -4.5 * free)) : hand;
  const pts = []; for (let i = 0; i <= KT.line.length; i++) { const u = i / KT.line.length; const p = end.clone().lerp(kp, u); p.y -= (free >= 0 ? 3.2 : 1.8) * Math.sin(Math.PI * u); pts.push(p); }
  KT.line.forEach((r, i) => setRod(r, pts[i], pts[i + 1]));
  return kp;
}

// ---------- park set ----------
function buildPark(G) {
  K.ground = new Fields(G, { size: 2400, segs: 150, cell: 110, flatR: 150, seed: 15, hedgeTrees: 700, verge: null, pal: [0x86ac52, 0x7aa24a, 0x93b85e, 0x6f9a45, 0xc9b25c, 0x9c7a52] });
  // grass park disc + paths + works yard
  add(G, new THREE.CircleGeometry(150, 40).rotateX(-Math.PI / 2), mat(0x7fae4e), 0, 0.03, 0).castShadow = false;
  add(G, new THREE.PlaneGeometry(3, 160).rotateX(-Math.PI / 2), mat(0xd8cba8), -9, 0.06, 20).castShadow = false;
  add(G, new THREE.PlaneGeometry(130, 3).rotateX(-Math.PI / 2), mat(0xd8cba8), 0, 0.06, -14).castShadow = false;
  add(G, new THREE.PlaneGeometry(110, 60).rotateX(-Math.PI / 2), mat(0x8e8f8c), 25, 0.05, CZ + 4).castShadow = false;
  // works: brick sheds with saw-tooth roofs + a fence
  const brick = mat(0xa5523a), roof = mat(0x4b5560), win = mat(0x2b3a48, { emissive: 0x111a22 });
  [[-22, 0, CZ + 8, 22, 9, 14], [-5, 0, CZ + 20, 18, 7, 12], [24, 0, CZ + 26, 26, 10, 14]].forEach(([x, y, z, w, h, d]) => {
    add(G, new THREE.BoxGeometry(w, h, d), brick, x, h / 2, z);
    for (let i = 0; i < 3; i++) add(G, new THREE.CylinderGeometry(0.01, d / 2, w / 3, 3).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), roof, x - w / 3 + i * w / 3, h + 1.2, z).rotation.set(0, 0, 0);
    for (let i = 0; i < Math.floor(w / 3); i++) add(G, new THREE.BoxGeometry(1.4, 1.8, 0.1), win, x - w / 2 + 1.8 + i * 3, h * 0.55, z - d / 2 - 0.05);
  });
  for (let i = 0; i < 40; i++) { add(G, new THREE.BoxGeometry(0.12, 2, 0.12), mat(0x3e4a40), -50 + i * 2.6, 1, CZ - 22); }
  const rail = rod(G, 0.05, 0x3e4a40, 4); setRod(rail, v3(-50, 1.8, CZ - 22), v3(54, 1.8, CZ - 22));
  // park trees (round crowns), benches, lamp posts — kept off the line between the cameras and the chimney
  const crown = new THREE.IcosahedronGeometry(2.6, 1), trunkG = new THREE.CylinderGeometry(0.25, 0.35, 3, 6);
  K.ptrees = [];
  [[-30, 18], [-38, 40], [-26, 62], [34, 10], [44, 36], [52, 58], [-60, -10], [62, -6], [-48, -40], [40, -44], [18, -60], [-20, -70], [70, 70], [-70, 75]].forEach(([x, z], i) => {
    const tr = new THREE.Group(); tr.position.set(x, 0, z); G.add(tr); add(tr, trunkG, mat(0x5a4030), 0, 1.5, 0);
    const c = add(tr, crown, mat([0x4d7a3a, 0x5b8a40, 0x3f6e35][i % 3]), 0, 4.6, 0); c.scale.setScalar(1 + (i % 3) * 0.25); K.ptrees.push({ c, ph: i });
  });
  [[-12, -8], [6, -18], [-16, 26]].forEach(([x, z]) => { const b = new THREE.Group(); b.position.set(x, 0, z); G.add(b); add(b, new THREE.BoxGeometry(1.8, 0.1, 0.5), mat(0x8a5a34), 0, 0.5, 0); add(b, new THREE.BoxGeometry(1.8, 0.4, 0.08), mat(0x8a5a34), 0, 0.85, -0.25); add(b, new THREE.BoxGeometry(0.1, 0.5, 0.5), mat(0x2a2d30), -0.8, 0.25, 0); add(b, new THREE.BoxGeometry(0.1, 0.5, 0.5), mat(0x2a2d30), 0.8, 0.25, 0); });
  new Hills(G, { x0: -900, x1: 900, z0: 500, z1: 800, height: 70, seed: 15, trees: 300 });
  K.clouds = new Clouds(G, { n: 14, y: 220, radius: 900, seed: 15 });
  K.birds = new Gulls(G, { n: 7, centre: v3(-30, 70, 40), radius: 70, seed: 15 });
  K.birds.list.forEach((g) => g.traverse((o) => { if (o.isMesh) o.material = mat(0x23262b, { side: THREE.DoubleSide }); }));
  K.chim = new Chimney(G, { base: v3(0, 0, CZ), fins: true });
  K.twin = new Chimney(G, { base: v3(C2X, 0, CZ), fins: false }); K.twin.g.visible = false;
  add(K.twin.g, new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), mat(0x8e8f8c), 0, 0.04, 4).castShadow = false;
}

// ---------- winter theme park, January 2002 (generic: three tall steel ride towers by a frozen lake, no people) ----------
function buildWinter(G) {
  const g = new THREE.PlaneGeometry(900, 900, 60, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const d = Math.hypot(p[i], p[i + 2]); p[i + 1] = d > 90 ? (hash(i, 3) - 0.5) * 0.8 + 2 * Math.sin(p[i] * 0.02) * clamp((d - 90) / 100) : 0; }
  g.computeVertexNormals(); const gm = add(G, g, mat(0xeef2f6, { roughness: 1 })); gm.castShadow = false;
  add(G, new THREE.PlaneGeometry(900, 360).rotateX(-Math.PI / 2), mat(0x8aa1b4, { roughness: 0.5 }), 0, 0.15, 330).castShadow = false;   // frozen lake
  // three towers in a triangle, cable-less (ride removed for winter)
  K.wt = [];
  [[-16, -4], [16, -4], [0, 22]].forEach(([x, z], i) => { const c = new Chimney(G, { H: 81, r0: 1.25, r1: 0.95, n: 36, base: v3(x, 0, z), bands: false, fins: false }); K.wt.push(c);
    c.segs.forEach((s) => s.children.forEach((m) => { if (m.isMesh && m.geometry.type === 'CylinderGeometry') m.material = mat(i === 0 ? 0x5d7f9e : 0x6b8aa6, { metalness: 0.3, roughness: 0.55 }); })); });
  // closed ride station, fence, kiosks with snowy roofs, bare trees, lamp posts
  add(G, new THREE.CylinderGeometry(9, 9, 1, 18), mat(0x8c8a84), 0, 0.5, 6);
  add(G, new THREE.CylinderGeometry(9.4, 9.4, 0.3, 18), mat(0xf6f8fa), 0, 1.1, 6);
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; add(G, new THREE.BoxGeometry(0.1, 1.3, 0.1), mat(0x3d4550), Math.cos(a) * 30, 0.65, 6 + Math.sin(a) * 30); }
  [[-45, -30], [42, -36], [-55, 35], [58, 30]].forEach(([x, z]) => { add(G, new THREE.BoxGeometry(7, 4, 5), mat(0xc0473a), x, 2, z); add(G, new THREE.BoxGeometry(7.6, 0.6, 5.6), mat(0xf6f8fa), x, 4.3, z); });
  const twig = mat(0x4a3b30);
  for (let i = 0; i < 26; i++) { const x = (hash(i, 7) - 0.5) * 260, z = 40 + hash(i, 8) * 150; if (Math.abs(x) < 25 && z < 60) continue;
    const tr = new THREE.Group(); tr.position.set(x, 0, z); G.add(tr); add(tr, new THREE.CylinderGeometry(0.15, 0.3, 6, 5), twig, 0, 3, 0);
    for (let b = 0; b < 4; b++) { const br = rod(tr, 0.08, twig, 4); setRod(br, v3(0, 3.5 + b * 0.6, 0), v3(Math.cos(b * 1.7) * 2, 5.5 + b * 0.7, Math.sin(b * 1.7) * 2)); } }
  // snowfall: deterministic flakes around the camera area
  K.snow = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: 0xffffff }), 600); K.snow.frustumCulled = false; G.add(K.snow);
}
function snowAt(t, cx, cz) { const o = new THREE.Object3D(); for (let i = 0; i < 600; i++) { const x = (hash(i, 1) - 0.5) * 140, y = ((hash(i, 2) * 90 - t * (1.2 + hash(i, 4))) % 90 + 90) % 90, z = (hash(i, 3) - 0.5) * 140;
  o.position.set(cx + x + 0.8 * Math.sin(t + i), y, cz + z); o.rotation.set(t + i, i, 0); o.scale.setScalar(1 + hash(i, 5) * 1.5); o.updateMatrix(); K.snow.setMatrixAt(i, o.matrix); } K.snow.instanceMatrix.needsUpdate = true; }

export function setup(L) {
  L.lights(v3(-0.45, 0.75, -0.6), 160); K = {}; L.camera.near = 0.1; L.camera.far = 6000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { day: skyTex([[0, '#3f7cc2'], [0.6, '#8fbde6'], [1, '#e8f1f4']]), winter: skyTex([[0, '#8a96a3'], [0.7, '#c3cbd2'], [1, '#e2e6ea']]) };
  L.scene.fog = new THREE.Fog(0xe8f1f4, 400, 2600);
  const G = new THREE.Group(); L.scene.add(G); K.G = G; buildPark(G);
  const G2 = new THREE.Group(); G2.position.set(OX, 0, 0); L.scene.add(G2); K.G2 = G2; buildWinter(G2);
  K.personPos = v3(0, 0, 0);
  const sp = personSpec(PERSON.seed, PERSON.over); K.person = new Person(G, { spec: sp });
  K.kite = buildKite(G);
  K.dust = new Dust(L.scene, 90, 0xb9b2a4); K.debris = new Debris(L.scene, 70); K.sparks = new Sparks(L.scene, 200);
}

// ---------- per-frame state ----------
function mode(L, m) {   // 'day' | 'winter'
  L.scene.background = K.bg[m];
  const F = { day: [0xe8f1f4, 400, 2600], winter: [0xd7dde3, 120, 900] }[m];
  L.scene.fog.color.set(F[0]); L.scene.fog.near = F[1]; L.scene.fog.far = F[2];
  const Lt = { day: [0xe6f0ff, 0x5a6a40, 1.25, 0xfff2dc, 2.3], winter: [0xe8eef5, 0x8a9098, 1.5, 0xf0f2f5, 0.9] }[m];
  K.hemi.color.set(Lt[0]); K.hemi.groundColor.set(Lt[1]); K.hemi.intensity = Lt[2]; K.sun.color.set(Lt[3]); K.sun.intensity = Lt[4];
  K.G.visible = m === 'day'; K.G2.visible = m === 'winter'; K.twin.g.visible = false; K.person.root.visible = m === 'day';
  K.kite.k.visible = m === 'day'; K.kite.line.forEach((r) => (r.visible = m === 'day'));
  K.dust.reset(); K.dust.update(-99); K.debris.reset(); K.debris.update(-99); K.sparks.hide(); K.chim.finMat.emissive.set(0x000000);
  K.wt.forEach((c) => c.pose(0));
}
function cam(L, E, T, fov = 50, up = null) { L.camera.up.copy(up || v3(0, 1, 0)); L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-0.45, 0.75, -0.6).multiplyScalar(260)); }
function life(L, t, wind = 0.8) {
  K.birds.update(t, L.camera); K.clouds.update(t); K.ground.update(t, wind);
  K.ptrees.forEach(({ c, ph }) => (c.rotation.set(0.05 * wind * Math.sin(t * 1.7 + ph), ph, 0.05 * wind * Math.sin(t * 1.3 + ph))));
}
function him(t, st = {}) {   // the kite flyer stands at the origin facing the camera side (-z), back to the wind... the wind blows towards -z, the kite flies downwind
  const p = K.person; p.update(t, { pos: K.personPos, yaw: st.yaw ?? Math.PI, ...st });
  return p.handWorld(true);
}
const swayAt = (t, A, ph = 0) => A * Math.sin(2 * Math.PI * t / PER + ph);

// ---------- 2D overlay helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do tall chimneys', 540, 245, 80, '#ffffff', a); L.text('wear SPIRALS?', 540, 375, 118, COL.accent, a); }
function card(L, l1, l2, a, y = 330) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a * 0.9; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(120, y - 80, 840, 190, 26); c.fill(); c.restore();
  L.text(l1, 540, y, 62, '#ffd23f', a, 'center', 'Space Grotesk', 0); L.text(l2, 540, y + 78, 44, '#ffffff', a, 'center', 'Space Grotesk', 0); }
function leader(L, p, x, y, s, a, col = '#ffffff', size = 44) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y + 14); c.stroke(); c.restore(); L.tag(s, x, y, size, col, a); }
function poly(L, pts, col, lw, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let on = false;
  for (const p of pts) { const q = L.project(p); if (!q) { on = false; continue; } if (!on) { c.moveTo(q[0], q[1]); on = true; } else c.lineTo(q[0], q[1]); } c.stroke(); c.restore(); }
function arrow3(L, a3, b3, col, a = 1, lw = 10) { const p = L.project(a3), q = L.project(b3); if (p && q) L.arrow(p[0], p[1], q[0], q[1], col, a, lw); }
// a swirl drawn in a horizontal plane at height y: centre c, radius r, spin sd (+1/-1), rot = current rotation
function swirl(L, c, r, sd, rot, a, col = '#ffffff', lw = 7) {
  if (a <= 0) return; const pts = [];
  for (let th = 0; th <= 2.6 * Math.PI; th += 0.22) { const rad = r * (0.12 + 0.88 * th / (2.6 * Math.PI)); const an = sd * th + rot; pts.push(v3(c.x + Math.cos(an) * rad, c.y, c.z + Math.sin(an) * rad)); }
  poly(L, pts, col, lw, a);
}
// wind streaks flowing towards -z, deflected round a cylinder at (cx, cz) of radius R
function windStreaks(L, t, { n = 34, y0 = 4, y1 = 60, x0 = -40, x1 = 40, z0 = 150, z1 = -40, cx = 0, cz = CZ, R = CR, U = 16, a = 0.55, len = 7, lw = 4, seed = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, hash(i, seed)), y = lerp(y0, y1, hash(i, seed + 1)), span = z0 - z1, z = z0 - ((hash(i, seed + 2) * span + U * t) % span);
    const pts = []; for (let k = 0; k <= 4; k++) { const zz = z + len * k / 4, dx = x - cx, dz = zz - cz, r2 = dx * dx + dz * dz; const push = r2 > 0.01 ? (R * R * 1.4) / Math.max(r2, R * R) : 0; pts.push(v3(x + dx * push, y, zz)); }
    const fade = seg(z, z1, z1 + 15) * (1 - seg(z, z0 - 15, z0));
    poly(L, pts, '#ffffff', lw, a * fade);
  }
}
function meter(L, v, a, label = 'SWAY') {   // vertical sway meter on the left: v 0..1, green -> red
  if (a <= 0) return; const c = L.ctx, x = 70, y0 = 1180, h = 520; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.75)'; c.beginPath(); c.roundRect(x - 10, y0 - h - 10, 70, h + 20, 14); c.fill();
  const vv = clamp(v), col = vv < 0.45 ? '#5fe08a' : vv < 0.75 ? '#ffd23f' : '#ff5a4a'; c.fillStyle = col; c.beginPath(); c.roundRect(x, y0 - h * vv, 50, h * vv, 8); c.fill(); c.restore();
  L.text(label, x + 25, y0 + 58, 34, '#ffffff', a, 'center', 'JetBrains Mono', 6);
}

// shared: the hook framing (him on the right third, chimney behind on the left)
const HOOK_E = v3(1.4, 1.45, -6), HOOK_T = v3(-7, 19, 85), HOOK_F = 60, PSI = 1.0, YB = 4, ENDH = Math.PI / 2 + Math.asin(4 / 52);

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: the plain chimney already swinging hard at frame 0, buckles at TB_H, the top section topples sideways into the yard
    mode(L, 'day');
    const xb = 3.1, tsw = TB_H - PER / 4;            // sway peaks (+x) exactly at the break, so the fall carries on that way
    const xt = swayAt(t - tsw, xb);
    const th = K.chim.pose(xt, { brk: { tb: TB_H, t, yb: YB, xb, uh: UH_H, end: ENDH, psi: PSI }, finsOn: false });
    const dv = v3(Math.cos(PSI), 0, Math.sin(PSI));
    // dust + debris where the top section lands, sparks + chunks at the break
    const hitT = TB_H + UH_H, bp = v3(xb * 0.007, YB, CZ);
    K.sparks.update(t, (tb, i) => ({ p: bp.clone().add(v3(0.6 * Math.cos(i), 0, 0.6 * Math.sin(i))), fwd: v3(0, 0, 1), side: v3(1, 0, 0) }), (tb) => (tb > TB_H - 0.02 && tb < TB_H + 0.35 ? 1 : 0), { life: 0.6, speed: 3.5, size: 2.5 });
    K.debris.reset(); K.debris.burst(bp, TB_H, 20, 9);
    K.dust.reset(); for (let k = 0; k < 7; k++) K.dust.emit(v3(0, 0, CZ).addScaledVector(dv, 18 + k * 5.5), hitT - 0.1 + k * 0.03, hitT + 0.9, 6, 4.5); K.dust.emit(v3(0, 0.5, CZ), TB_H, TB_H + 0.5, 10, 2.5);
    K.dust.update(t); K.debris.update(t);
    const hand = him(t, { expr: 'shock', react: { kind: 'handsHead', u: 0.55 + 0.45 * seg(t, 0, 0.5) }, look: [0.35 * seg(t, 0.9, 1.6), 0.12], yaw: Math.PI - 0.35 * seg(t, 0.9, 1.7) });
    kiteAt(t, hand, t + 0.35);
    const sh = t > hitT ? 0.05 * Math.exp(-(t - hitT) * 4) * Math.sin((t - hitT) * 40) : 0;
    const u = seg(t, 0, T);
    cam(L, HOOK_E.clone().add(v3(0.3 * u, sh, -0.7 * u)), HOOK_T.clone().add(v3(0, sh * 3 - 2 * seg(t, 1.0, 2.6), 0)), HOOK_F); life(L, t, 1);
    return (L) => {
      title(L);
      pop(L, 'CLANG!', 300, 610, 0.0, t, '#ffd23f', 92, 0.75);
      const bq = L.project(bp); if (bq) pop(L, 'BANG!', Math.min(820, Math.max(260, bq[0])), Math.max(560, bq[1] - 150), TB_H, t, '#ffd23f', 104, 0.9);
      const hq = L.project(v3(0, 2, CZ).addScaledVector(v3(Math.cos(PSI), 0, Math.sin(PSI)), 38)); if (hq) pop(L, 'CRASH!', Math.min(800, Math.max(280, hq[0])), Math.max(620, hq[1] - 200), hitT, t, '#ff8a3d', 104, 1.3);
    };
  },
  s1(L, t, T) {   // rewind: high shot from downwind. Kite streams towards us (wind THIS way), the chimney swings ACROSS the wind
    mode(L, 'day');
    const A = lerp(0.3, 2.4, seg(t, L.P('s1', 1, 0), L.P('s1', 5, 0.5)));
    const xt = swayAt(t, A); K.chim.pose(xt, { finsOn: false });
    const hand = him(t, { expr: 'calm', react: { kind: 'point', u: 1 }, look: [0, 0.35] }); kiteAt(t, hand);
    const u = seg(t, 0, T); cam(L, v3(lerp(-2, 0, u), lerp(20, 21, u), lerp(-40, -37, u)), v3(2, lerp(17, 19, u), 60), 50); life(L, t, 1);
    return (L) => {
      L.tag('REWIND', 170, 210, 34, '#6fd3ff', seg(t, 0.05, 0.3) * (1 - seg(t, 1.6, 2.0)), 'rgba(10,18,28,0.75)');
      windStreaks(L, t, { a: 0.45 + 0.25 * seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.4)), y1: 50, x0: -30, x1: 30, z0: 140, z1: -30 });
      const wa = seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.3));
      if (wa > 0) { arrow3(L, v3(-5, 9, 100), v3(-5, 9, 50), '#ff8a3d', wa, 18); arrow3(L, v3(6, 9, 100), v3(6, 9, 50), '#ff8a3d', wa, 18); const q = L.project(v3(1, 9, 80)); if (q) L.tag('WIND', q[0], q[1] - 40, 56, '#ff8a3d', wa); }
      const sa = seg(t, L.P('s1', 4, 0), L.P('s1', 4, 0.3)), top = K.chim.topWorld(0).add(v3(0, 3, 0));
      if (sa > 0) { arrow3(L, top, top.clone().add(v3(9, 0, 0)), '#6fd3ff', sa, 14); arrow3(L, top, top.clone().add(v3(-9, 0, 0)), '#6fd3ff', sa, 14); const q = L.project(top.clone().add(v3(0, 6, 0))); if (q) L.tag('SWAY', q[0], q[1] - 20, 56, '#6fd3ff', sa); }
      L.text('NO STORM.', 540, 360, 84, '#ffffff', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)) * (1 - seg(t, L.P('s1', 3, 0) - 0.1, L.P('s1', 3, 0.2))));
      pop(L, 'SIDE TO SIDE!', 540, 380, L.P('s1', 5, 0), t, '#ffd23f', 90, 1.4);
    };
  },
  s2(L, t, T) {   // straight down over the chimney top: wind from the top of the frame, swirls peel off left, right, left (Karman street)
    mode(L, 'day');
    const B0 = L.P('s2', 3, 0), TP = 0.69, Y = CH + 0.5;
    const A = 0.55 * seg(t, 0.8, 2.2); const xt = A * Math.cos(Math.PI * (t - B0) / TP - 0.6); K.chim.pose(xt, { finsOn: false });
    him(t, { expr: 'calm', react: { kind: 'point', u: 1 }, look: [0, 0.35] }); kiteAt(t, K.person.handWorld(true));
    const zoom = seg(t, 0, 1.0); const E = v3(0, lerp(CH + 70, CH + 36, zoom), CZ - 4 + 0.01), Tg = v3(0, CH, CZ - 4);
    cam(L, E, Tg, 50, v3(0, 0, 1)); life(L, t, 1);
    return (L) => {
      const a0 = seg(t, 0.3, 1.0);
      windStreaks(L, t, { n: 26, y0: Y, y1: Y, x0: -11, x1: 11, z0: CZ + 22, z1: CZ - 30, U: 7, a: 0.5 * a0, len: 4, lw: 5, seed: 7 });
      // swirls: born every TP, alternating sides, drift downstream; first ones a little before "left"
      const top = v3(xt, Y, CZ); let newest = null;
      for (let k = -4; k < 12; k++) {
        const bt = B0 + k * TP, age = t - bt; if (age < 0 || age > 3.6 || bt < L.P('s2', 1, 0) - 0.2) continue;
        const sd = k % 2 === 0 ? 1 : -1, grow = Math.min(1, age / 0.5);
        const c = v3(top.x * 0.5 + sd * (CR * 1.05 + 0.9 * Math.min(age, 1)), Y, CZ - CR * 0.6 - 3.4 * age);
        swirl(L, c, CR * (0.35 + 0.55 * grow), sd, -sd * age * 5, a0 * (1 - seg(age, 2.6, 3.6)), '#ffffff', 8);
        if (age < 0.7) newest = { sd, age };
      }
      if (newest && t > L.P('s2', 1, 0)) { const k = Math.exp(-newest.age * 2.5); arrow3(L, top, top.clone().add(v3(newest.sd * (3 + 3 * k), 0, 0)), '#ff8a3d', 0.4 + 0.6 * k, 14); }
      pop(L, 'LEFT', 330, 1150, B0, t, '#ffd23f', 84, 0.65); pop(L, 'RIGHT', 750, 1150, B0 + TP, t, '#ffd23f', 84, 0.65); pop(L, 'LEFT', 330, 1150, B0 + 2 * TP, t, '#ffd23f', 84, 0.65);
      L.tag('LOOKING DOWN', 540, 330, 50, '#ffffff', seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3))));
      L.tag('WIND ↓', 540, 330, 50, '#ff8a3d', seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.5)) * (1 - seg(t, L.P('s2', 6, 0) - 0.2, L.P('s2', 6, 0))));
      L.text('EACH SWIRL TUGS IT', 540, 330, 66, '#ffd23f', seg(t, L.P('s2', 6, 0), L.P('s2', 6, 0.3)));
      L.text('SIDEWAYS', 540, 410, 76, '#ff8a3d', seg(t, L.P('s2', 6, 0.5), L.P('s2', 6, 0.75)));
    };
  },
  s3(L, t, T) {   // back on the ground: the tugs land in time with the chimney's own rhythm, the sway grows (meter + trail of the top)
    mode(L, 'day');
    const A = (t2) => 0.25 + 2.7 * seg(t2, 0.6, T - 0.3);
    const xt = swayAt(t, A(t)); K.chim.pose(xt, { finsOn: false });
    const hand = him(t, { expr: t > L.P('s3', 3, 0) ? 'worried' : 'calm', react: t > L.P('s3', 3, 0) ? { kind: 'squint', u: seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.6)), prev: { kind: 'point', u: 1 } } : { kind: 'point', u: 1 }, look: [-0.5, 0.2] });
    kiteAt(t, hand);
    const u = seg(t, 0, T); cam(L, v3(lerp(0.5, 0.9, u), lerp(1.6, 1.9, u), lerp(-7, -8.5, u)), v3(-6, 21, 85), 56); life(L, t, 1);
    return (L) => {
      // trail of the top over the last ~1.1 s
      const pts = []; for (let k = 0; k <= 22; k++) { const tt = t - 1.1 * k / 22; pts.push(K.chim.topWorld(swayAt(tt, A(tt)))); } poly(L, pts, '#6fd3ff', 7, 0.7 * seg(t, 0.5, 1.0));
      // tug arrows: each half period, a push in the direction the top is moving
      const ph = (t / PER) % 1, dir = Math.cos(2 * Math.PI * t / PER) >= 0 ? 1 : -1, pulse = Math.max(0, Math.cos(4 * Math.PI * t / PER));
      const top = K.chim.topWorld(xt).add(v3(0, -4, 0));
      if (t > L.P('s3', 1, 0)) arrow3(L, top.clone().add(v3(-dir * 3, 0, 0)), top.clone().add(v3(dir * (2 + 3 * pulse), 0, 0)), '#ff8a3d', 0.5 + 0.5 * pulse, 12);
      if (t > L.P('s3', 1, 0) && pulse > 0.97) { const q = L.project(top); if (q) L.text('TUG', q[0] + dir * -150, q[1] - 60, 56, '#ff8a3d', 1); }
      meter(L, A(t) / 3, seg(t, 0.2, 0.6));
      L.text('ITS OWN RHYTHM', 540, 330, 72, '#6fd3ff', seg(t, 0.2, 0.5) * (1 - seg(t, L.P('s3', 2, 0) - 0.2, L.P('s3', 2, 0))));
      L.text('LIKE PUSHING A SWING', 540, 330, 66, '#ffd23f', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.3)) * (1 - seg(t, L.P('s3', 3, 0) - 0.1, L.P('s3', 3, 0.1))));
      pop(L, 'HIGHER...', 540, 360, L.P('s3', 3, 0), t, '#ffffff', 86, 0.75); pop(L, 'AND HIGHER!', 540, 360, L.P('s3', 4, 0), t, '#ff5a4a', 96, 1.0);
    };
  },
  s4(L, t, T) {   // REAL: January 2002, a theme park in Ohio shut for winter: three tall steel ride towers in the snow; one swings and snaps (no people)
    mode(L, 'winter'); snowAt(t, OX, 0);
    const ts = L.P('s4', 6, 0.0), A = 0.15 + 2.8 * seg(t, L.P('s4', 5, 0), ts), tsw = ts - PER / 4;
    const xt = t < ts ? swayAt(t - tsw, A) : A;
    K.wt[0].pose(0.12 * Math.sin(t * 2.6)); K.wt[2].pose(0.12 * Math.sin(t * 2.2 + 1));
    K.wt[1].pose(xt, { brk: { tb: ts, t, yb: 20, xb: A, uh: 1.6, end: Math.PI / 2 + 0.02, dropTo: 1.2 }, finsOn: false });
    K.dust.reset(); for (let k = 0; k < 6; k++) K.dust.emit(v3(OX + 16 + 22 + k * 7, 0, -4), ts + 1.55 + k * 0.03, ts + 2.4, 6, 4.5); K.dust.update(t);
    const u = seg(t, 0, T); cam(L, v3(OX + lerp(-55, -40, u), lerp(8, 12, u), lerp(-120, -110, u)), v3(OX + lerp(6, 34, seg(t, ts, ts + 1.6)), lerp(42, 22, seg(t, ts, ts + 1.6)), 0), 50);
    return (L) => {
      L.text("IT'S REAL.", 540, 360, 92, '#ffd23f', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s4', 1, 0) - 0.15, L.P('s4', 1, 0))));
      card(L, 'OHIO, USA · JANUARY 2002', 'A theme park shut for winter', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.4)) * (1 - seg(t, L.P('s4', 5, 0) - 0.2, L.P('s4', 5, 0.1))), 340);
      const tp = L.project(v3(OX + 16, 70, -4)); leader(L, tp, 760, 640, 'RIDE TOWER · 81 m', seg(t, L.P('s4', 5, 0.1), L.P('s4', 5, 0.35)) * (1 - seg(t, ts - 0.2, ts)), '#ffffff', 40);
      L.text('STEADY WIND', 540, 340, 70, '#ffffff', seg(t, L.P('s4', 5, 0), L.P('s4', 5, 0.25)) * (1 - seg(t, ts - 0.2, ts)));
      pop(L, 'SNAP!', 700, 560, ts, t, '#ffd23f', 100, 0.9);
      L.stamp('SNAPPED', 540, 360, '#ff5a4a', seg(t, ts + 0.5, ts + 0.75), 80);
    };
  },
  s5(L, t, T) {   // the fix: 1957, Christopher Scruton (NPL, UK): the spiral fins grow up the chimney while he watches
    mode(L, 'day');
    const g0 = L.P('s5', 4, 0), g1 = L.P('s5', 5, 0.9), grow = seg(t, g0, g1);
    K.chim.pose(swayAt(t, 0.35 * (1 - grow) + 0.05), { grow, finsOn: t > g0 - 0.05 });
    K.chim.finMat.emissive.set(0x5a2a08).multiplyScalar(0.6 * Math.sin(Math.PI * grow));
    const hand = him(t, { expr: 'happy', react: { kind: 'point', u: 1 }, look: [-0.3, 0.45] }); kiteAt(t, hand);
    let E, Tg, fov = 50;
    if (t < g0 - 0.2) { const u = seg(t, 0, g0); E = v3(lerp(1.2, 1.8, u), lerp(1.4, 1.6, u), lerp(-6.5, -8, u)); Tg = v3(-7, lerp(21, 24, u), 85); fov = 58; }
    else { const u = seg(t, g0 - 0.2, T), a = lerp(-2.0, -1.2, u); E = v3(Math.cos(a) * 30, lerp(28, 46, u), CZ + Math.sin(a) * 30); Tg = v3(0, lerp(30, 44, u), CZ); fov = 52; }
    cam(L, E, Tg, fov); life(L, t, 1);
    return (L) => {
      L.text('THE FIX?', 540, 360, 96, '#ffd23f', seg(t, 0.05, 0.3) * (1 - seg(t, L.P('s5', 1, 0) - 0.15, L.P('s5', 1, 0))));
      card(L, '1957 · CHRISTOPHER SCRUTON', 'National Physical Laboratory, UK', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.4)) * (1 - seg(t, g0 - 0.35, g0 - 0.1)), 340);
      const fp = L.project(v3(0, lerp(26, 50, grow), CZ)); leader(L, fp, 300, 640, 'SPIRAL FINS', seg(t, L.P('s5', 5, 0), L.P('s5', 5, 0.4)), '#ff8a3d', 54);
    };
  },
  s6(L, t, T) {   // slices up the finned chimney: swirls at different heights, out of step; tug arrows fight; the meter stays low
    mode(L, 'day');
    K.chim.pose(0.06 * Math.sin(t * 3.1), { grow: 1 });
    const hand = him(t, { expr: 'calm', react: { kind: 'point', u: 1 }, look: [0, 0.35] }); kiteAt(t, hand);
    const u = seg(t, 0, T); cam(L, v3(lerp(-26, -21, u), lerp(37, 40, u), CZ - lerp(24, 20, u)), v3(0, 40, CZ), 52); life(L, t, 1);
    return (L) => {
      const levels = [27, 33, 39, 45, 51], a = seg(t, 0.2, 0.7);
      levels.forEach((y, j) => {
        const ph = j * 2.1 + 0.7, w = 2 * Math.PI / 0.9, s = Math.sin(w * t + ph), sd = s > 0 ? 1 : -1;
        const c = v3(sd * (CR + 1.0), y, CZ - CR - 1.2 - 0.6 * ((w * t + ph) % (2 * Math.PI)) / (2 * Math.PI));
        swirl(L, c, CR * 0.85, sd, -sd * t * 5 + j, a * 0.95, '#ffffff', 7);
        if (t > L.P('s6', 2, 0)) { const p0 = v3(0, y, CZ - CR - 0.3); arrow3(L, p0, p0.clone().add(v3(sd * (3.5 + 2 * Math.abs(s)), 0, 0)), '#ff8a3d', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)), 13); }
      });
      L.text('DIFFERENT HEIGHTS', 540, 330, 70, '#ffffff', seg(t, 0.2, 0.5) * (1 - seg(t, L.P('s6', 1, 0) - 0.1, L.P('s6', 1, 0.1))));
      L.text('DIFFERENT MOMENTS', 540, 330, 70, '#6fd3ff', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.25)) * (1 - seg(t, L.P('s6', 2, 0) - 0.1, L.P('s6', 2, 0.1))));
      L.text('THE TUGS CANCEL OUT', 540, 330, 68, '#ffd23f', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.25)));
      meter(L, 0.08 + 0.03 * Math.sin(t * 5), seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)));
    };
  },
  s7(L, t, T) {   // twin comparison (plain swings, spiral barely moves) -> callback: steady breeze, spiral chimney still, thumbs up, logo slam
    mode(L, 'day'); const tc = L.P('s7', 4, 0) - 0.1;
    if (t < tc) {
      K.twin.g.visible = true; K.twin.pose(swayAt(t, 2.6), { finsOn: false }); K.chim.pose(0.06 * Math.sin(t * 3.1), { grow: 1 });
      him(t, { expr: 'calm', react: { kind: 'point', u: 1 } }); kiteAt(t, K.person.handWorld(true));
      const u = seg(t, 0, tc); cam(L, v3(C2X / 2 + lerp(-4, 4, u), 24, -52), v3(C2X / 2, 29, CZ), 50); life(L, t, 1);
      return (L) => {
        const pa = L.project(K.twin.topWorld(0).add(v3(0, 6, 0))), pb = L.project(K.chim.topWorld(0).add(v3(0, 6, 0)));
        if (pa) { L.tag('PLAIN', pa[0], pa[1] - 10, 54, '#ff5a4a', seg(t, L.P('s7', 0, 0), L.P('s7', 0, 0.5))); }
        if (pb) { L.tag('SPIRAL', pb[0], pb[1] - 10, 54, '#5fe08a', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.5))); }
        pop(L, 'SWINGS', 330, 1180, L.P('s7', 1, 0), t, '#ff5a4a', 80, 1.6);
        if (t > L.P('s7', 3, 0)) L.text('BARELY MOVES', 750, 1180, 66, '#5fe08a', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.3)));
      };
    }
    K.chim.pose(0.05 * Math.sin(t * 3.1), { grow: 1 });
    const tu = L.P('s7', 6, 0);
    const hand = him(t, { expr: t > tu ? 'happy' : 'calm', react: t > tu ? { kind: 'thumbsUp', u: seg(t, tu, tu + 0.45), prev: { kind: 'point', u: 1 } } : { kind: 'point', u: 1 }, look: [0, t > tu ? 0 : 0.3] });
    kiteAt(t, t > tu ? K.person.handWorld(false) : hand);
    const u = seg(t, tc, T); cam(L, HOOK_E.clone().add(v3(0.3 * u, 0, -0.6 * u)), HOOK_T, HOOK_F); life(L, t, 1);
    return (L) => {
      windStreaks(L, t, { n: 18, a: 0.35, y1: 40, x0: -12, x1: 20, z0: 110, z1: -6, lw: 3 });
      L.text('STEADY BREEZE?', 540, 340, 80, '#ffffff', seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.3)) * (1 - seg(t, L.P('s7', 7, 0.3), L.P('s7', 7, 0.45))));
      L.logoSlam(L.P('s7', 7, 0.5), t, 690, 580, 420);
    };
  },
  s8(L, t, T) {   // orbit round the finned top: count the fins (answer only in the YouTube description); NEXT oil tankers
    mode(L, 'day'); K.chim.pose(0.05 * Math.sin(t * 3.1), { grow: 1 }); K.chim.finMat.emissive.set(0x6a3008).multiplyScalar(0.5 + 0.3 * Math.sin(t * 4));
    him(t, { expr: 'happy', react: { kind: 'point', u: 1 } }); kiteAt(t, K.person.handWorld(true));
    const a = -1.9 + 0.75 * t, u = seg(t, 0, T); cam(L, v3(Math.cos(a) * 34, lerp(50, 55, u), CZ + Math.sin(a) * 34), v3(0, lerp(46, 48, u), CZ), 50); life(L, t, 1);
    return (L) => {
      const n1 = L.P('s8', 3, 0);
      L.text('COUNT THE FINS', 540, 330, 86, '#ffd23f', seg(t, 0.1, 0.4) * (1 - seg(t, n1 - 0.2, n1)));
      L.text('HOW MANY SPIRALS?', 540, 420, 64, '#ffffff', seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, n1 - 0.2, n1)));
      L.stamp('COMMENT A NUMBER', 540, 1200, '#ffd23f', seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.3)) * (1 - seg(t, n1 - 0.2, n1)), 66);
      const na = seg(t, n1, n1 + 0.4); L.tag('NEXT', 540, 300, 48, '#10161e', na, '#ffd23f');
      L.text('Why do oil tankers', 540, 400, 72, '#ffffff', na); L.text('have TWO HULLS?', 540, 490, 82, '#ff8a3d', na);
    };
  },
};
