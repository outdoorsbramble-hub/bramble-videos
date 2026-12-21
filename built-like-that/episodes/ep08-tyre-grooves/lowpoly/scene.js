// ep08 low-poly: Why do tyres have grooves? — aquaplaning, water wedge, grooves as escape routes, slicks vs wets, NASA runway grooving, wear + 20p test.
// New for this episode (deliberately unlike ep05-ep07: tower collapse, skyscraper interior, metro tunnel + studio):
// - a RAINY MOTORWAY set (3 lanes + hard shoulder, central barrier, wet asphalt sheen, standing-water puddle, falling rain streaks);
// - a modern hatchback with swappable SLICK / GROOVED tyres (instanced tread blocks that can wear down live: setDepth);
// - a deterministic SPRAY particle system (world-space, trails behind the contact patch; jets back + sideways);
// - a 2D water-wedge cross-section and tyre footprint flow diagram;
// - a RACE TRACK set (generic open-wheeler, slicks swap to wets as the rain starts) and a GROOVED RUNWAY set (generic jet landing roll);
// - a tyre LAB (hero tyre at 3x size with a heptagonal coin for the 20p test).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's6', 's7', 's8', 's9', 's10'], lead: 0.1, tail: 0.3,
  extra: { h: 1.0, s1: 0.2, s10: 1.2 },
  music: { mood: 'storm' },
  hot: ['grooves', 'grooves?', 'watch', 'standing', 'water', 'straight', 'aquaplaning', "aren't", 'touching', 'surfing', 'smooth', "can't", 'wedge',
        'lifts', 'escape', 'routes', 'long', 'back', 'side', 'sideways', 'tens', 'litres', 'second', 'wait', 'slicks', 'no', 'dry', 'rubber', 'grip',
        'rains', 'wets', 'nasa', '1960s', 'runways', 'crashes', '85%', 'wear', 'out', '8', '1.6', 'legal', 'less', 'slide', 'wet', 'road', 'reason',
        '20p', 'outer', 'band', 'pass', 'fail', 'power', 'lines', 'sag'],
  sfx: (L) => [
    ['h', 0.0, 'road', 0.5], ['h', 0.0, 'spray', 0.8], ['h', 0.0, 'rain', 0.35],
    ['s1', 0.0, 'road', 0.45], ['s1', 0.0, 'spray', 0.7], ['s1', 2.2, 'spray', 0.6], ['s1', L.P('s1', 3, 0), 'whoosh', 0.35], ['s1', L.P('s1', 4, 0), 'spray', 0.5],
    ['s1', 0.0, 'rain', 0.3],
    ['s2', 0.0, 'spray', 0.55], ['s2', 2.3, 'spray', 0.5], ['s2', 0.0, 'rain', 0.25],
    ['s3', L.P('s3', 3, 0), 'thud', 0.25],
    ['s4', 0.0, 'road', 0.35], ['s4', L.P('s4', 1, 0), 'spray', 0.6], ['s4', L.P('s4', 2, 0), 'spray', 0.6], ['s4', L.P('s4', 3, 0), 'whoosh', 0.3],
    ['s6', 0.0, 'road', 0.45], ['s6', L.P('s6', 5, 0), 'rain', 0.45], ['s6', L.P('s6', 6, 0), 'clank', 0.3],
    ['s7', 0.0, 'rumble', 0.3], ['s7', 0.4, 'spray', 0.5], ['s7', L.P('s7', 3, 0), 'whoosh', 0.3], ['s7', L.P('s7', 3, 0), 'rain', 0.3],
    ['s8', 0.0, 'spray', 0.35], ['s8', L.P('s8', 3, 0), 'spray', 0.2],
    ['s9', 0.0, 'spray', 0.6], ['s9', 0.0, 'road', 0.4], ['s9', L.P('s9', 1, 0), 'whoosh', 0.3], ['s9', L.P('s9', 1, 0), 'spray', 0.6],
    ['s10', L.P('s10', 0, 0.2), 'clank', 0.25],
  ],
};
export const SRC = [
  ['s1', 0, 'SOURCES: Continental Tyres · Pirelli (aquaplaning)'],
  ['s2', 0, 'SOURCES: Continental Tyres · Pirelli'],
  ['s3', 1, 'SOURCES: Pirelli · Continental · Wikipedia (Racing slick)'],
  ['s4', 1, 'SOURCES: Pirelli · Wikipedia (Racing slick)'],
  ['s4', 3, 'SOURCES: Continental (up to 30 L/s) · Pirelli (25-65 L/s)'],
  ['s6', 1, 'SOURCES: Wikipedia (Racing slick · Wet tyre) · Pirelli'],
  ['s7', 1, 'SOURCES: NASA Spinoff · Space Foundation'],
  ['s8', 1, 'SOURCES: Continental · RAC · Kwik Fit'],
  ['s10', 0, 'SOURCES: RAC · Kwik Fit (20p test)'],
];

// ---------- set locations (fog far ~420 m, so sets never see each other) ----------
const ZR = 2600;    // race track
const ZW = -2600;   // runway
const ZS = 5200;    // tyre lab
const HS = 3;       // lab tyre scale
const PUD = { x: 62, z: -0.6, rx: 78, rz: 4.4 };   // standing water on the motorway

let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.05, ...o });
const box = (w, h, d, c, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o)); m.castShadow = m.receiveShadow = true; return m; };
const hash = (i, k) => (((i * k) % 997) / 997);

// ---------- tyres: carcass + instanced tread blocks (ribs x blocks), live wear ----------
function makeTyre({ R = 0.32, W = 0.22, depth = 0.012, slick = false, ribs = 4, gw = 0.02, nB = 42, gapA = 0.22, rimCol = 0xb9c0c6 } = {}) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const rub = mat(0x1c1e21, { roughness: 0.92 });
  const rc = slick ? R : R - depth;
  const core = new THREE.Mesh(new THREE.CylinderGeometry(rc, rc, W, 44), rub); core.rotation.x = Math.PI / 2; core.castShadow = true; spin.add(core);
  const wall = new THREE.Mesh(new THREE.TorusGeometry(rc - W * 0.18, W * 0.2, 6, 40), rub); wall.position.z = W * 0.32; spin.add(wall);
  let blocks = null;
  if (!slick) {
    const ribW = (W - (ribs - 1) * gw) / ribs, arc = 2 * Math.PI * R / nB * (1 - gapA);
    blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, arc, ribW), rub, ribs * nB); blocks.castShadow = true; spin.add(blocks);
  }
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(rc * 0.62, rc * 0.62, W + 0.012, 24), mat(rimCol, { metalness: 0.6, roughness: 0.35 })); rim.rotation.x = Math.PI / 2; spin.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rc * 0.14, rc * 0.14, W + 0.03, 10), mat(0x50575e)); hub.rotation.x = Math.PI / 2; spin.add(hub);
  for (let i = 0; i < 5; i++) { const sp = box(rc * 0.5, rc * 0.1, 0.02, 0x7d858c); const a = i * 2 * Math.PI / 5; sp.position.set(Math.cos(a) * rc * 0.33, Math.sin(a) * rc * 0.33, W / 2 + 0.012); sp.rotation.z = a; spin.add(sp); }
  g.userData = { spin, blocks, R, W, depth, ribs, gw, nB, slick, k: -1 };
  setDepth(g, 1); return g;
}
function setDepth(ty, k) {
  const u = ty.userData; if (!u.blocks || Math.abs(u.k - k) < 1e-4) return; u.k = k;
  const o = new THREE.Object3D(), ribW = (u.W - (u.ribs - 1) * u.gw) / u.ribs; let i = 0; const d = Math.max(u.depth * k, 1e-4), rcen = u.R - u.depth + d / 2;
  for (let b = 0; b < u.nB; b++) for (let r = 0; r < u.ribs; r++) {
    const a = (b + 0.5 + (r % 2) * 0.5) / u.nB * 2 * Math.PI;
    o.position.set(Math.cos(a) * rcen, Math.sin(a) * rcen, -u.W / 2 + ribW / 2 + r * (ribW + u.gw)); o.rotation.set(0, 0, a); o.scale.set(d, 1, 1); o.updateMatrix(); u.blocks.setMatrixAt(i++, o.matrix);
  }
  u.blocks.instanceMatrix.needsUpdate = true;
}
const tyreR = (ty) => (ty.userData.slick ? ty.userData.R : ty.userData.R - ty.userData.depth + ty.userData.depth * Math.max(ty.userData.k, 0));

// ---------- vehicles (all generic, no logos or liveries) ----------
function hatch(color) {   // modern hatchback, faces +x, ground at y = 0; two tyre sets (slick / grooved) toggled with setTyres
  const g = new THREE.Group(); const body = mat(color, { roughness: 0.35, metalness: 0.35 }), dark = mat(0x15181b);
  const s = new THREE.Shape(); s.moveTo(-2.1, 0.3); s.lineTo(-1.75, 0.3); s.absarc(-1.35, 0.3, 0.4, Math.PI, 0, true); s.lineTo(0.95, 0.3); s.absarc(1.35, 0.3, 0.4, Math.PI, 0, true);
  s.lineTo(2.05, 0.3); s.quadraticCurveTo(2.2, 0.32, 2.18, 0.6); s.lineTo(2.1, 0.82); s.quadraticCurveTo(1.9, 0.96, 1.2, 1.0); s.lineTo(-1.95, 1.03); s.quadraticCurveTo(-2.13, 1.0, -2.15, 0.75); s.lineTo(-2.12, 0.32);
  const eg = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2, curveSegments: 10 }); eg.translate(0, 0, -0.8);
  const bm = new THREE.Mesh(eg, body); bm.castShadow = bm.receiveShadow = true; g.add(bm);
  for (const x of [-1.35, 1.35]) { const ar = box(0.82, 0.42, 1.5, 0x0e1012); ar.position.set(x, 0.52, 0); g.add(ar); }
  const c = new THREE.Shape(); c.moveTo(1.18, 1.0); c.lineTo(0.38, 1.42); c.lineTo(-1.4, 1.45); c.lineTo(-1.98, 1.06); c.lineTo(-1.95, 1.0);
  const cg = new THREE.ExtrudeGeometry(c, { depth: 1.46, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 }); cg.translate(0, 0, -0.73);
  g.add(new THREE.Mesh(cg, mat(0x1b2733, { roughness: 0.12, metalness: 0.6 })));
  const rf = box(1.85, 0.07, 1.5, color, { roughness: 0.35, metalness: 0.35 }); rf.position.set(-0.5, 1.47, 0); g.add(rf);
  for (const z of [-0.58, 0.58]) {
    const hl = box(0.06, 0.1, 0.36, 0xfff6dc, { emissive: 0xfff0c8, emissiveIntensity: 1.2 }); hl.position.set(2.19, 0.74, z * 0.95); g.add(hl);
    const tl = box(0.06, 0.14, 0.36, 0xff2a1a, { emissive: 0xc01208, emissiveIntensity: 1.4 }); tl.position.set(-2.16, 0.86, z); g.add(tl);
    const mr = box(0.12, 0.08, 0.1, color); mr.position.set(0.95, 1.06, z * 1.55); g.add(mr);
  }
  const grill = box(0.05, 0.16, 1.0, 0x0e1012); grill.position.set(2.17, 0.5, 0); g.add(grill);
  g.userData.wheels = [];
  for (const [x, z] of [[1.35, -0.8], [1.35, 0.8], [-1.35, -0.8], [-1.35, 0.8]]) {
    const steer = new THREE.Group(); steer.position.set(x, 0.32, z); g.add(steer);
    const sl = makeTyre({ slick: true }), gr = makeTyre({});
    for (const ty of [sl, gr]) { if (z < 0) ty.rotation.y = Math.PI; steer.add(ty); }
    g.userData.wheels.push({ steer, sl, gr, front: x > 0, z });
  }
  setTyres(g, 'slick'); return g;
}
function setTyres(car, kind) { car.userData.wheels.forEach((w) => { w.sl.visible = kind === 'slick'; w.gr.visible = kind !== 'slick'; }); car.userData.kind = kind; }
function poseCar(car, x, z, yaw, steer, dist, lift = 0) {
  car.position.set(x, lift, z); car.rotation.set(0, yaw, 0);
  car.userData.wheels.forEach((w) => { w.steer.rotation.y = w.front ? steer : 0; for (const ty of [w.sl, w.gr]) ty.userData.spin.rotation.z = (w.z < 0 ? 1 : -1) * dist / 0.32; });
}
// world position of a wheel's contact patch
function wheelAt(car, i, dy = 0) { const w = car.userData.wheels[i]; const p = w.steer.position.clone(); p.y = dy; return p.applyMatrix4(car.matrixWorld); }

function racer() {   // generic open-wheel race car, faces +x
  const g = new THREE.Group(); const body = mat(0x13a39c, { roughness: 0.35, metalness: 0.3 }), wh = mat(0xf2f2ee, { roughness: 0.4 }), blk = mat(0x15181b);
  const s = new THREE.Shape(); s.moveTo(-2.4, 0.14); s.lineTo(2.7, 0.14); s.lineTo(2.75, 0.24); s.lineTo(1.0, 0.5); s.lineTo(0.1, 0.62); s.lineTo(-0.55, 1.0); s.lineTo(-1.5, 0.82); s.lineTo(-2.4, 0.6);
  const eg = new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }); eg.translate(0, 0, -0.28);
  const m = new THREE.Mesh(eg, body); m.castShadow = true; g.add(m);
  const sp = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 1.35), body); sp.position.set(-0.75, 0.36, 0); sp.castShadow = true; g.add(sp);
  const ck = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.5), blk); ck.position.set(0.35, 0.62, 0); g.add(ck);
  const fw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 1.95), wh); fw.position.set(2.5, 0.12, 0); g.add(fw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 1.05), wh); rw.position.set(-2.3, 0.98, 0); g.add(rw);
  for (const z of [-0.55, 0.55]) { const ep = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.04), body); ep.position.set(-2.3, 0.82, z); g.add(ep); const fe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.04), body); fe.position.set(2.5, 0.2, z * 1.75); g.add(fe); }
  g.userData.wheels = [];
  for (const [x, z] of [[1.75, -0.86], [1.75, 0.86], [-1.65, -0.86], [-1.65, 0.86]]) {
    const st = new THREE.Group(); st.position.set(x, 0.36, z); g.add(st);
    const sl = makeTyre({ R: 0.36, W: 0.36, slick: true, rimCol: 0x2a2d31 }), gr = makeTyre({ R: 0.36, W: 0.36, depth: 0.016, ribs: 5, gw: 0.022, nB: 36, rimCol: 0x2a2d31 });
    for (const ty of [sl, gr]) { if (z < 0) ty.rotation.y = Math.PI; st.add(ty); }
    g.userData.wheels.push({ steer: st, sl, gr, front: x > 0, z });
  }
  setTyres(g, 'slick'); return g;
}
function jet() {   // generic twin-engine airliner (white, no livery), faces +x, gear wheels touch y = 0 when the group sits at y = 0
  const g = new THREE.Group(); const w = mat(0xeef1f3, { roughness: 0.45 }), bel = mat(0x9aa6b1, { roughness: 0.5 }), dk = mat(0x22282e);
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 30, 14), w); fus.rotation.z = Math.PI / 2; fus.position.y = 4.1; fus.castShadow = true; g.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), w); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1.6, 1); nose.position.set(15, 4.1, 0); g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2, 8, 14), w); tail.rotation.z = Math.PI / 2; tail.position.set(-19, 4.6, 0); tail.scale.set(1, 1, 0.9); g.add(tail);
  const ws = new THREE.Shape(); ws.moveTo(3, 0); ws.lineTo(-3, 0); ws.lineTo(-8.5, 16); ws.lineTo(-6.6, 16.4); ws.lineTo(3, 2.2);
  for (const sd of [1, -1]) {
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.35, bevelEnabled: false }); const wm = new THREE.Mesh(wg, w); wm.rotation.x = sd * Math.PI / 2; wm.position.set(0, 3.0 + (sd > 0 ? 0.35 : 0), 0); wm.castShadow = true; g.add(wm);
    const en = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.0, 4, 12), bel); en.rotation.z = Math.PI / 2; en.position.set(1.2, 1.9, sd * 6.2); en.castShadow = true; g.add(en);
    const hs = new THREE.Mesh(new THREE.BoxGeometry(3, 0.25, 6), w); hs.position.set(-19.5, 5.2, sd * 3.4); hs.rotation.y = sd * 0.35; g.add(hs);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.4, 6), bel); leg.position.set(-1.5, 1.7, sd * 2.6); g.add(leg);
    for (const dz of [-0.35, 0.35]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 12), dk); wh.rotation.x = Math.PI / 2; wh.position.set(-1.5, 0.6, sd * 2.6 + dz); g.add(wh); }
    const win = new THREE.Mesh(new THREE.BoxGeometry(20, 0.35, 0.05), dk); win.position.set(1, 4.9, sd * 1.97); g.add(win);
  }
  const fin = new THREE.Shape(); fin.moveTo(-13, 0); fin.lineTo(-21, 0); fin.lineTo(-23, 7.5); fin.lineTo(-20, 7.5);
  const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.35, bevelEnabled: false }), w); fm.position.set(0, 5.5, -0.17); g.add(fm);
  const ng = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 6), bel); ng.position.set(11, 1.5, 0); g.add(ng);
  const nw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 10), dk); nw.rotation.x = Math.PI / 2; nw.position.set(11, 0.45, 0); g.add(nw);
  const cw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 3.0), dk); cw.position.set(15.4, 5.2, 0); cw.rotation.z = -0.5; g.add(cw);
  return g;
}

// ---------- particles ----------
class Spray {   // deterministic world-space spray: each particle is born at an emitter at tb, flies, falls, fades
  constructor(scene, n = 700, color = 0xeef4f8, op = 0.42) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, transparent: true, opacity: op, roughness: 0.3, depthWrite: false }), n);
    this.m.frustumCulled = false; scene.add(this.m); this.o = new THREE.Object3D(); this.hide();
  }
  hide() { this.o.scale.set(0, 0, 0); this.o.updateMatrix(); for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, this.o.matrix); this.m.instanceMatrix.needsUpdate = true; }
  // ems: [{src(tb) -> {p, fwd, side}, on(tb) -> 0..1, back, sideV, sideBias, up, size}]
  update(t, ems, cam = null, life = 0.85, near = 2.2) {
    const o = this.o, vel = v3(0, 0, 0), pos = v3(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const e = ems[i % ems.length]; const ph = (i * 0.6180339) % 1, u = ((t / life + ph) % 1) * life, tb = t - u;
      const h = hash(i, 7919), h2 = hash(i, 104729), h3 = hash(i, 3571);
      const I = e ? e.on(tb) : 0; let hideIt = !e || I <= 0 || h > I;
      if (!hideIt) {
        const s = e.src(tb);
        vel.copy(s.fwd).multiplyScalar(-(e.back ?? 3) * (0.35 + 0.65 * h2)).addScaledVector(s.side, (h3 - 0.5) * 2 * (e.sideV ?? 2) + (e.sideBias ?? 0)).add(v3(0, (e.up ?? 2.5) * (0.4 + 0.6 * h), 0));
        pos.copy(s.p).addScaledVector(vel, u); pos.y -= 4.9 * u * u;
        if (pos.y < 0.01 || (cam && pos.distanceTo(cam) < near)) hideIt = true;
        else { const sz = (e.size ?? 1) * (0.012 + 0.026 * h2) * (1 + 1.6 * u / life); o.position.copy(pos); o.rotation.set(h * 6, h2 * 6, 0); o.scale.setScalar(sz); }
      }
      if (hideIt) o.scale.set(0, 0, 0);
      o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}
class Rain {   // streaks falling in a box round the camera; none within 1.6 m of the lens
  constructor(scene, n = 1600) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.4, 0.01), new THREE.MeshBasicMaterial({ color: 0xdfe8ef, transparent: true, opacity: 0.28, depthWrite: false }), n);
    this.m.frustumCulled = false; scene.add(this.m); this.o = new THREE.Object3D();
  }
  update(t, cam, on = 1) {
    const o = this.o;
    for (let i = 0; i < this.n; i++) {
      const hx = hash(i, 7919) - 0.5, hz = hash(i, 104729) - 0.5, hy = hash(i, 3571);
      const x = cam.x + hx * 34, z = cam.z + hz * 34, y = cam.y + 12 - ((t * 15 + hy * 24) % 24);
      if (hash(i, 31) > on || Math.hypot(x - cam.x, y - cam.y, z - cam.z) < 3.5 || y < 0) o.scale.set(0, 0, 0);
      else { o.position.set(x, y, z); o.rotation.set(0.12, 0, 0.12); o.scale.set(1, 1, 1); }
      o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------- textures ----------
function stripeTex(bg, fg, n = 1, frac = 0.18, w = 64) {   // repeating stripes (grooves, kerbs); mipmaps average them away at distance
  const cv = document.createElement('canvas'); cv.width = w; cv.height = 8; const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, 8); g.fillStyle = fg; for (let i = 0; i < n; i++) g.fillRect(i * w / n, 0, w / n * frac, 8);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function gridTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#d7dce0'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(70,110,150,0.22)'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 51.2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.strokeStyle = 'rgba(40,80,130,0.4)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- sets ----------
function buildMotorway(L) {
  const G = new THREE.Group(); L.scene.add(G);
  const fields = new Fields(G, { size: 3600, segs: 170, cell: 80, flat: 40, seed: 8, hedgeTrees: 900, verge: null, pal: [0x6f9450, 0x5f8644, 0x83a35a, 0x7a6a4c, 0x6b8f43, 0x91a866] });
  const asph = mat(0x2a2e33, { roughness: 0.28, metalness: 0.35 });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1400, 16.6), asph); road.rotation.x = -Math.PI / 2; road.position.set(200, 0.01, -1.1); road.receiveShadow = true; G.add(road);
  const road2 = new THREE.Mesh(new THREE.PlaneGeometry(1400, 14), asph); road2.rotation.x = -Math.PI / 2; road2.position.set(200, 0.01, 15.2); road2.receiveShadow = true; G.add(road2);
  const verge = new THREE.Mesh(new THREE.PlaneGeometry(1400, 6), mat(0x5d7d45, { roughness: 1 })); verge.rotation.x = -Math.PI / 2; verge.position.set(200, 0.006, -12.4); G.add(verge);
  const cres = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1.6), mat(0x55704a, { roughness: 1 })); cres.rotation.x = -Math.PI / 2; cres.position.set(200, 0.012, 8.0); G.add(cres);
  // markings: lane dashes, edge lines (instanced)
  const wm = mat(0xeeeeea, { roughness: 0.5 }); const o = new THREE.Object3D();
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 0.02, 0.15), wm, 2 * 80 + 2 * 80); let i = 0;
  for (const z of [-1.8, 1.8, 11.4, 15.0]) for (let k = 0; k < 80; k++) { o.position.set(-500 + k * 18, 0.02, z); o.updateMatrix(); dashes.setMatrixAt(i++, o.matrix); }
  G.add(dashes);
  for (const z of [-5.45, 5.6, 9.1, 21.6]) { const ln = new THREE.Mesh(new THREE.BoxGeometry(1400, 0.02, 0.2), wm); ln.position.set(200, 0.02, z); G.add(ln); }
  // central barrier (beam on posts) + verge-side barrier posts
  const beamM = mat(0xaab2b8, { metalness: 0.6, roughness: 0.35 });
  for (const y of [0.55, 0.75]) { const bm = new THREE.Mesh(new THREE.BoxGeometry(1400, 0.16, 0.08), beamM); bm.position.set(200, y, 8.0); bm.castShadow = true; G.add(bm); }
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), beamM, 350);
  for (let k = 0; k < 350; k++) { o.position.set(-500 + k * 4, 0.4, 8.0); o.updateMatrix(); posts.setMatrixAt(k, o.matrix); } G.add(posts);
  // lamp posts along the central reservation + gantry for scale
  const lampM = mat(0x8d969c, { metalness: 0.5 }); const lamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.12, 11, 6), lampM, 40), arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 2.4), lampM, 40);
  for (let k = 0; k < 40; k++) { o.position.set(-300 + k * 40, 5.5, 8.0); o.updateMatrix(); lamps.setMatrixAt(k, o.matrix); o.position.set(-300 + k * 40, 10.9, 6.9); o.updateMatrix(); arms.setMatrixAt(k, o.matrix); }
  G.add(lamps); G.add(arms);
  // standing water (pale, glossy, slightly bluish) + ripples
  const pud = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshStandardMaterial({ color: 0xa9cfe2, transparent: true, opacity: 0.72, roughness: 0.04, metalness: 0.45, depthWrite: false }));
  pud.rotation.x = -Math.PI / 2; pud.scale.set(PUD.rx, PUD.rz, 1); pud.position.set(PUD.x, 0.03, PUD.z); G.add(pud);
  // grooved highway section (s7): fine lateral grooves via a mip-mapped stripe texture
  const gt = stripeTex('#2a2e33', '#0f1113', 1, 0.35); gt.repeat.set(200 / 0.35, 1);
  const grooved = new THREE.Mesh(new THREE.PlaneGeometry(200, 16.6), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.4, metalness: 0.25 })); grooved.rotation.x = -Math.PI / 2; grooved.position.set(330, 0.015, -1.1); G.add(grooved);
  fields.trees = fields.trees.filter((tr) => tr.z < -22 || tr.z > 30); fields.crowns.count = fields.trunks.count = fields.trees.length; fields.update(0, 0);
  return { G, fields, pud };
}
function buildRace(L) {
  const G = new THREE.Group(); L.scene.add(G);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat(0x5f9147, { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, ZR); grass.receiveShadow = true; G.add(grass);
  const asph = mat(0x34383d, { roughness: 0.6, metalness: 0.1 }); K.raceAsph = asph;
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(1200, 14), asph); tr.rotation.x = -Math.PI / 2; tr.position.set(0, 0.01, ZR); tr.receiveShadow = true; G.add(tr);
  const kt = stripeTex('#d8382c', '#f4f4f0', 2, 0.5); kt.repeat.set(1200 / 2.4, 1);
  for (const z of [-7.6, 7.6]) { const kb = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.06, 1.2), new THREE.MeshStandardMaterial({ map: kt, roughness: 0.6 })); kb.position.set(0, 0.03, ZR + z); G.add(kb); }
  const wall = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.9, 10), mat(0x202326), 600); const o = new THREE.Object3D();
  for (let k = 0; k < 600; k++) { o.position.set(-600 + k * 2, 0.45, ZR - 16 - (k % 2) * 0.3); o.updateMatrix(); wall.setMatrixAt(k, o.matrix); } G.add(wall);
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(1200, 4), new THREE.MeshStandardMaterial({ color: 0x9aa3a8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); fence.position.set(0, 2.5, ZR + 16); G.add(fence);
  for (let k = 0; k < 6; k++) { const st = box(60, 10 + (k % 2) * 3, 14, 0x7c8790); st.position.set(-300 + k * 110, 5, ZR + 40); G.add(st); const rf = box(62, 0.6, 16, 0xd6dadd); rf.position.set(-300 + k * 110, 11 + (k % 2) * 3, ZR + 40); G.add(rf); }
  const line = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.02, 0.25), mat(0xf4f4f0)); line.position.set(0, 0.02, ZR - 6.9); G.add(line);
  const line2 = line.clone(); line2.position.z = ZR + 6.9; G.add(line2);
  return { G };
}
function buildRunway(L) {
  const G = new THREE.Group(); L.scene.add(G);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat(0x6d8f55, { roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, ZW); grass.receiveShadow = true; G.add(grass);
  const gt = stripeTex('#8a8e90', '#5a5e61', 1, 0.3); gt.repeat.set(1200 / 0.38, 1);   // grooves across the runway, about every 38 cm (schematic)
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1200, 45), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.35, metalness: 0.25 })); rw.rotation.x = -Math.PI / 2; rw.position.set(0, 0.01, ZW); rw.receiveShadow = true; G.add(rw);
  const wm = mat(0xf2f2ee); const o = new THREE.Object3D(); const cl = new THREE.InstancedMesh(new THREE.BoxGeometry(30, 0.02, 0.9), wm, 25);
  for (let k = 0; k < 25; k++) { o.position.set(-600 + k * 50, 0.02, ZW); o.updateMatrix(); cl.setMatrixAt(k, o.matrix); } G.add(cl);
  for (const z of [-21, 21]) { const e = new THREE.Mesh(new THREE.BoxGeometry(1200, 0.02, 0.9), wm); e.position.set(0, 0.02, ZW + z); G.add(e); }
  const lights = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.3, 0.4), mat(0xfff2c0, { emissive: 0xffe08a, emissiveIntensity: 1 }), 100);
  for (let k = 0; k < 100; k++) { o.position.set(-600 + k * 24, 0.15, ZW + (k % 2 ? 24 : -24)); o.updateMatrix(); lights.setMatrixAt(k, o.matrix); } G.add(lights);
  for (let k = 0; k < 4; k++) { const hg = box(70, 18, 40, 0x9aa4ab); hg.position.set(-250 + k * 160, 9, ZW - 190); G.add(hg); }
  const tower = box(8, 30, 8, 0xc9cfd3); tower.position.set(120, 15, ZW - 140); G.add(tower);
  const cab = box(12, 5, 12, 0x2a3a48); cab.position.set(120, 32, ZW - 140); G.add(cab);
  return { G };
}
function buildLab(L) {
  const G = new THREE.Group(); L.scene.add(G);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.85 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, ZS); fl.receiveShadow = true; G.add(fl);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), new THREE.MeshStandardMaterial({ color: 0x7fb2cc, transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.3, depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.set(-4, 0.01, ZS); G.add(water);
  const R = 0.32 * HS, W = 0.22 * HS;
  const ty = makeTyre({ R, W, depth: 0.008 * HS, ribs: 4, gw: 0.011 * HS, nB: 48, gapA: 0.2 }); ty.position.set(0, R, ZS); G.add(ty);
  // 20p-style coin: plain seven-sided disc with a raised outer band (no design), 21.4 mm across, scaled with the tyre
  const cr = 0.0107 * HS, coin = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.0017 * HS, 7), mat(0xc8c3b4, { metalness: 0.25, roughness: 0.45, emissive: 0x2a2824 })); face.rotation.x = Math.PI / 2; coin.add(face);
  const band = new THREE.Mesh(new THREE.TorusGeometry(cr * 0.88, cr * 0.1, 4, 7), mat(0xf4efe0, { metalness: 0.2, roughness: 0.35, emissive: 0x4a4638 })); band.position.z = 0.0009 * HS; coin.add(band);
  coin.visible = false; G.add(coin);
  return { G, ty, coin, R, W };
}

// ---------- setup ----------
export function setup(L) {
  window.__L = L; K = {};
  L.camera.near = 0.05; L.camera.far = 900; L.camera.updateProjectionMatrix();
  L.renderer.toneMapping = THREE.ACESFilmicToneMapping; L.renderer.toneMappingExposure = 1.05;
  const S = L.scene;
  K.hemi = new THREE.HemisphereLight(0xdde6ee, 0x3d4a38, 1.5); S.add(K.hemi);
  K.sun = new THREE.DirectionalLight(0xf2f4f6, 1.5); K.sun.castShadow = true; K.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(K.sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 200 }); K.sun.shadow.bias = -0.0006; S.add(K.sun); S.add(K.sun.target);
  const bg = (a, b) => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  K.bg = { wet: bg('#4f5d6a', '#a9b4bb'), dry: bg('#5d8fc4', '#d6e6f0'), lab: bg('#c9d4de', '#eef0ee') };
  K.mw = buildMotorway(L); K.race = buildRace(L); K.run = buildRunway(L); K.lab = buildLab(L);
  K.car = hatch(0xd23a2a); S.add(K.car);
  K.traffic = [hatch(0x2f5f9e), hatch(0xe8e8e4), hatch(0x5b6168)]; K.traffic.forEach((c) => { setTyres(c, 'grooved'); S.add(c); });
  K.rc = racer(); S.add(K.rc);
  K.jet = jet(); S.add(K.jet);
  K.sheet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.34), new THREE.MeshStandardMaterial({ color: 0x6fc4ea, transparent: true, opacity: 0.6, roughness: 0.05, depthWrite: false })); K.sheet.visible = false; S.add(K.sheet);
  K.spray = new Spray(S, 1800); K.jets = new Spray(S, 900, 0xa8dcf2, 0.55); K.rain = new Rain(S, 1500);
}
function mode(L, m) {   // 'mw' | 'race' | 'raceWet' | 'run' | 'lab'
  K.mw.G.visible = m === 'mw'; K.race.G.visible = m.startsWith('race'); K.run.G.visible = m === 'run'; K.lab.G.visible = m === 'lab';
  K.car.visible = m === 'mw'; K.traffic.forEach((c) => (c.visible = false)); K.rc.visible = m.startsWith('race'); K.jet.visible = m === 'run';
  K.lab.coin.visible = false;
  const wet = m === 'mw' || m === 'run' || m === 'raceWet';
  L.scene.background = m === 'lab' ? K.bg.lab : (wet ? K.bg.wet : K.bg.dry);
  L.scene.fog = m === 'lab' ? new THREE.Fog(0xeef0ee, 40, 160) : (wet ? new THREE.Fog(0xa9b4bb, 40, 420) : new THREE.Fog(0xd6e6f0, 120, 700));
  K.hemi.intensity = wet ? 1.35 : 1.6; K.sun.intensity = wet ? 1.1 : 2.4; K.sun.color.set(wet ? 0xeef2f6 : 0xfff3e0);
  K.race.G && (K.raceAsph.roughness = m === 'raceWet' ? 0.2 : 0.6, K.raceAsph.metalness = m === 'raceWet' ? 0.4 : 0.1, K.raceAsph.color.set(m === 'raceWet' ? 0x2a2e33 : 0x34383d));
  K.spray.hide(); K.jets.hide(); K.rainOn = wet ? 1 : 0; if (K.sheet) K.sheet.visible = false;
}
function cam(L, E, T, fov = 50) { L.camera.up.set(0, 1, 0); L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(v3(-30, 60, -25)); }
function finish(L, t) { K.rain.update(t, L.camera.position, K.rainOn); K.mw.fields.update(t, 0.5); }

// ---------- the slide (hook + s1 + callback): smooth tyres hit standing water ----------
function slide(L, tt, tSteer) {
  const v0 = 31, dec = 1.45; const x = -6 + v0 * tt - dec * tt * tt, v = v0 - 2 * dec * tt;
  const z = -0.9 * seg(tt, 2.2, 9);
  const yaw = 0.05 * Math.sin(tt * 3.1) * seg(tt, 0.2, 1.0) + 0.45 * seg(tt, tSteer + 0.3, tSteer + 2.6);
  const steer = 0.42 * seg(tt, tSteer, tSteer + 0.45);
  setTyres(K.car, 'slick'); poseCar(K.car, x, z, yaw, steer, x, 0.02); K.car.updateMatrixWorld(true);
  return { x, z, v, yaw, steer };
}
const inPud = (p) => ((p.x - PUD.x) / PUD.rx) ** 2 + ((p.z - PUD.z) / PUD.rz) ** 2 < 1;
function carSpray(L, tAbs, stateAt, { grooved = false, k = 1 } = {}) {   // stateAt(tb) is pure: the car state at absolute time tb
  const ems = [];
  for (let wi = 0; wi < 4; wi++) {
    const src = (tb) => { const s = stateAt(tb); const fwd = v3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)), side = v3(Math.sin(s.yaw), 0, Math.cos(s.yaw));
      const w = K.car.userData.wheels[wi]; const lp = v3(w.steer.position.x - 0.25, 0.05, w.steer.position.z);
      const p = v3(s.x, 0, s.z).add(fwd.clone().multiplyScalar(lp.x)).add(side.clone().multiplyScalar(lp.z)); p.y = 0.06;
      return { p, fwd: v3(1, 0, 0).multiplyScalar(1), side: side.multiplyScalar(Math.sign(w.z)) }; };
    const on = (tb) => { const s = stateAt(tb); const pp = src(tb).p; return inPud(pp) ? clamp(s.v / 22) * k : 0; };
    ems.push({ src, on, back: grooved ? 6 : 5, sideV: 2.2, sideBias: grooved ? 3.2 : 2.6, up: 4.6, size: 1.6 });
  }
  K.spray.update(tAbs, ems, L.camera.position, 0.9, 6.0);
}
const slideState = (tSteer) => (tb) => { const x = -6 + 31 * tb - 1.45 * tb * tb; return { x, z: -0.9 * seg(tb, 2.2, 9), v: 31 - 2.9 * tb, yaw: 0.05 * Math.sin(tb * 3.1) * seg(tb, 0.2, 1.0) + 0.45 * seg(tb, tSteer + 0.3, tSteer + 2.6) }; };

// ---------- 2D helpers ----------
function glow(L, p3, r, a, col = '255,140,50') {
  const p = L.project(p3); if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${col},${0.7 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill();
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round';
  const path = () => { c.beginPath(); if (ok) { c.moveTo(x - 40 * s, y); c.lineTo(x - 8 * s, y + 32 * s); c.lineTo(x + 44 * s, y - 34 * s); } else { c.moveTo(x - 34 * s, y - 34 * s); c.lineTo(x + 34 * s, y + 34 * s); c.moveTo(x + 34 * s, y - 34 * s); c.lineTo(x - 34 * s, y + 34 * s); } };
  path(); c.lineWidth = 26 * s; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.stroke(); path(); c.lineWidth = 14 * s; c.strokeStyle = ok ? '#5fe08a' : '#ff4b3a'; c.stroke(); c.restore();
}
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do tyres have', 540, 250, 84, '#ffffff', a); L.text('GROOVES?', 540, 400, 156, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function panel(L, x, y, w, h, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.88)'; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function trace(L, pts, col, a, lw = 7, dash = null) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round'; if (dash) c.setLineDash(dash);
  for (const [w, s] of [[lw + 6, 'rgba(8,12,18,0.8)'], [lw, col]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); let st = false; for (const p3 of pts) { const p = L.project(p3); if (!p) continue; if (!st) { c.moveTo(p[0], p[1]); st = true; } else c.lineTo(p[0], p[1]); } c.stroke(); }
  c.restore();
}
// 2D water-wedge cross-section: tyre rolling on a water film; wedge grows and lifts the tyre (lift 0..1)
function wedgeDiagram(L, t, a, grow, lift, arrows) {
  if (a <= 0) return; const c = L.ctx; panel(L, 60, 470, 960, 760, a); c.save(); c.globalAlpha = a;
  const gy = 1080, cx = 560, R = 210, ly = 70 * lift; const cy = gy - R - 8 - ly;
  c.fillStyle = '#3a3f45'; c.fillRect(90, gy, 900, 110);   // road
  c.fillStyle = 'rgba(111,211,255,0.75)'; c.fillRect(90, gy - 26, 900, 26);   // water film
  // wedge in front of the tyre (to the right: the tyre moves right)
  const wx = cx + R * 0.15, wl = 260 * grow;
  c.beginPath(); c.moveTo(cx - R * 0.55, gy - 26); c.lineTo(cx - R * 0.55, gy - 8 - ly * 0.2); c.quadraticCurveTo(cx, cy + R + 2, wx + 40, cy + R * 0.9 - 30 * grow); c.lineTo(wx + wl, gy - 26); c.closePath();
  c.fillStyle = 'rgba(111,211,255,0.9)'; if (grow > 0.01) c.fill();
  // tyre
  c.fillStyle = '#16181b'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.fillStyle = '#9aa3aa'; c.beginPath(); c.arc(cx, cy, R * 0.58, 0, 7); c.fill();
  c.strokeStyle = '#5b636a'; c.lineWidth = 12; for (let i = 0; i < 5; i++) { const an = -t * 6 + i * 2 * Math.PI / 5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * R * 0.55, cy + Math.sin(an) * R * 0.55); c.stroke(); }
  // incoming water arrows (water rushing at the tyre, in the tyre's frame)
  c.strokeStyle = '#6fd3ff'; c.lineWidth = 6; for (let i = 0; i < 4; i++) { const xx = 990 - ((t * 260 + i * 110) % 300); c.globalAlpha = a * 0.8; c.beginPath(); c.moveTo(xx, gy - 13); c.lineTo(xx - 50, gy - 13); c.stroke(); }
  c.globalAlpha = a;
  if (arrows > 0) { c.globalAlpha = a * arrows; for (const dx of [-60, 0, 60]) L.arrow(cx + 40 + dx, gy - 30, cx + 40 + dx, gy - 30 - 70 - 40 * arrows, COL.accent, a * arrows, 9); }
  c.restore();
  L.text('TYRE', cx, cy - R - 26, 44, '#ffffff', a); L.text('ROAD', 200, gy + 70, 34, '#d6e4f0', a, 'center', 'JetBrains Mono', 6);
  L.text('WATER', 900, gy - 46, 34, COL.cyan, a, 'center', 'JetBrains Mono', 6);
  L.text('→ DIRECTION', 820, 560, 30, '#d6e4f0', a, 'center', 'JetBrains Mono', 6);
  if (lift > 0.05) { L.text(`GAP`, cx - R - 60, gy - 40, 34, '#ffd23f', a * lift, 'center', 'JetBrains Mono', 6); }
}
// 2D tyre footprint seen from below: smooth (k=0) vs grooved (k=1); water dots flow (in the tyre's frame) through the grooves
function footprint(L, t, x, y, w, h, a, grooved, label, labCol, dry = false) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = dry ? 'rgba(120,124,130,0.5)' : 'rgba(111,211,255,0.35)'; c.beginPath(); c.roundRect(x - 40, y - 40, w + 80, h + 80, 20); c.fill();
  c.fillStyle = '#17191c'; c.beginPath(); c.roundRect(x, y, w, h, 36); c.fill();
  const lanes = [0.25, 0.5, 0.75];
  if (grooved && dry) {
    c.fillStyle = '#7a7f86';
    for (const f of lanes) c.fillRect(x + w * f - 9, y, 18, h);
    for (let i = 1; i < 7; i++) { const yy = y + i * h / 7; c.fillRect(x, yy - 5, w * 0.25, 10); c.fillRect(x + w * 0.75, yy - 5, w * 0.25, 10); }
  } else if (dry) {
  } else if (grooved) {
    c.fillStyle = 'rgba(111,211,255,0.85)';
    for (const f of lanes) c.fillRect(x + w * f - 9, y, 18, h);
    for (let i = 1; i < 7; i++) { const yy = y + i * h / 7; c.save(); c.translate(x, yy); c.fillRect(0, -5, w * 0.25, 10); c.fillRect(w * 0.75, -5, w * 0.25, 10); c.restore(); }
    // dots: down the long grooves (out the back = down the screen) and out sideways
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 18; i++) { const f = lanes[i % 3], u = ((t * 1.1 + i * 0.137) % 1); c.beginPath(); c.arc(x + w * f, y + u * (h + 60) - 20, 7, 0, 7); c.fill(); }
    for (let i = 0; i < 12; i++) { const sd = i % 2 ? 1 : -1, row = 1 + (i % 6), u = ((t * 1.3 + i * 0.21) % 1); const yy = y + row * h / 7; const xx = sd > 0 ? x + w * 0.75 + u * (w * 0.25 + 60) : x + w * 0.25 - u * (w * 0.25 + 60); c.beginPath(); c.arc(xx, yy, 6, 0, 7); c.fill(); }
  } else {
    // water piles up at the front edge (top), nothing gets through
    c.fillStyle = 'rgba(111,211,255,0.9)'; const pile = 18 + 10 * Math.sin(t * 6); c.beginPath(); c.roundRect(x - 20, y - 30 - pile, w + 40, 34 + pile, 16); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const u = ((t * 1.2 + i * 0.1) % 1); c.beginPath(); c.arc(x + (i + 0.5) * w / 10, y - 40 - 120 * (1 - u), 6, 0, 7); c.fill(); }
  }
  c.restore();
  L.text(label, x + w / 2, y + h + 90, 40, labCol, a);
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: chase cam, smooth-tyred hatchback ploughs into standing water at motorway speed, sheets of spray, a twitch
    mode(L, 'mw'); const tS = 0.5;   // the wheels turn at 0.5 s; the car keeps going straight and starts to slide
    const s = slide(L, t, tS);
    const C = v3(s.x, 0, s.z);
    cam(L, C.clone().add(v3(-8.6, 2.7, 2.6)), C.clone().add(v3(1.6, 0.2, -0.1)), 44);
    carSpray(L, t, slideState(tS));
    finish(L, t);
    return (L) => {
      title(L);
      const p = L.project(wheelAt(K.car, 3, 0.35));
      if (p) { const a = seg(t, 0.15, 0.4); L.arrow(300, 1180, p[0] - 10, p[1] + 30, COL.accent, a); L.tag('SMOOTH TYRES', 300, 1250, 44, COL.accent, a); }
      L.tag('STANDING WATER', 760, 1330, 44, COL.cyan, seg(t, 0.5, 0.8));
      pop(L, 'SLIDING!', 760, 640, 1.2, t, '#ff4b3a', 92, 1.6);
      small(L, 'SIMULATION', 900, 540, seg(t, 0.1, 0.3));
    };
  },
  s1(L, t, T) {  // the slide: wheels turn, car goes straight on; front 3/4 close on the turned wheel; crane overhead with the path
    mode(L, 'mw'); const tt = L.T.h + t, tS = 0.5;
    const s = slide(L, tt, tS); const C = v3(s.x, 0, s.z);
    const c1 = L.P('s1', 3, 0) - 0.1, c2 = c1;   // (gate r2) the front close-up read badly once the car yaws early; crane carries both lines
    if (t < c1) { const u = seg(t, 0, c1); cam(L, C.clone().add(v3(lerp(-8.6, -7.0, u), lerp(2.7, 3.4, u), lerp(2.6, 4.6, u))), C.clone().add(v3(1.6, 0.2, -0.1)), 44); }
    else if (t < c2) { const fw = wheelAt(K.car, 0, 0.3); cam(L, fw.clone().add(v3(4.6, 0.55, -2.9)), fw.clone().add(v3(-0.3, 0.1, 0.4)), 38); }
    else { const u = seg(t, c2, T); cam(L, C.clone().add(v3(lerp(-6, -8, u), lerp(14, 18, u), lerp(7, 9, u))), C.clone().add(v3(lerp(0.5, 1.5, u), 0, -0.3)), 46); }
    carSpray(L, tt, slideState(tS));
    finish(L, tt);
    return (L) => {
      if (t < c1) {
        pop(L, 'SPLASH!', 330, 600, L.P('s1', 1, 0), t, '#6fd3ff', 100, 1.1);
        L.tag('MOTORWAY SPEED', 540, 330, 48, '#ffffff', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)));
      } else if (t < c2) {
        const fw = wheelAt(K.car, 0, 0.32); const p = L.project(fw);
        if (p) {
          const st = L.project(fw.clone().add(v3(Math.cos(s.yaw + s.steer) * 1.6, 0, -Math.sin(s.yaw + s.steer) * 1.6)));
          const a = seg(t, c1 + 0.2, c1 + 0.5); if (st) { L.arrow(p[0], p[1] - 40, p[0] + (st[0] - p[0]) * 1.6, p[1] - 40 + (st[1] - p[1]) * 1.6, COL.accent, a, 10); }
          L.tag('WHEELS: TURNED', 540, 330, 52, COL.accent, a);
        }
      } else {
        const pts = []; for (let tb = L.T.h + c2 - 3; tb <= tt + 2.5; tb += 0.1) { const q = slideState(tS)(tb); pts.push(v3(q.x, 0.05, q.z)); }
        trace(L, pts, '#ffd23f', seg(t, c2, c2 + 0.3), 9, [26, 16]);
        const nose = v3(s.x, 0.6, s.z), np = L.project(nose), nf = L.project(nose.clone().add(v3(Math.cos(s.yaw) * 5, 0, -Math.sin(s.yaw) * 5)));
        if (np && nf) L.arrow(np[0], np[1], nf[0], nf[1], COL.accent, seg(t, c2 + 0.2, c2 + 0.5), 9);
        L.tag('WHEELS: TURNED', 540, 330, 52, COL.accent, seg(t, c2, c2 + 0.3) * (1 - seg(t, L.P('s1', 4, 0) - 0.2, L.P('s1', 4, 0))));
        L.tag('CAR: STRAIGHT ON', 540, 330, 52, '#ffd23f', seg(t, L.P('s1', 4, 0), L.P('s1', 4, 0.3)));
        L.stamp('WHY?', 540, 960, COL.accent, seg(t, T - 0.6, T - 0.4), 140);
      }
      small(L, 'SIMULATION', 540, 1290, 1);
    };
  },
  s2(L, t, T) {  // side-on at road level: the tyre is up on a film of water — no contact
    mode(L, 'mw'); setTyres(K.car, 'slick');
    const x = 34 + 17 * t, lift = 0.075 * seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.6));
    poseCar(K.car, x, -0.4, 0, 0.18, x * 0.1, lift); K.car.updateMatrixWorld(true);
    const fw = wheelAt(K.car, 0, 0.3);
    { const u = seg(t, 0, T); cam(L, fw.clone().add(v3(lerp(1.2, 0.2, u), lerp(0.4, 0.02, u), lerp(-3.8, -2.4, u))), fw.clone().add(v3(-0.15, -0.05, 0)), 34); }
    K.sheet.visible = true; K.sheet.position.set(fw.x - 0.1, 0.035, fw.z); K.sheet.scale.set(1, lerp(0.3, 1, seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.6))), 1);
    carSpray(L, t, (tb) => ({ x: 34 + 17 * tb, z: -0.4, v: 17, yaw: 0 }));
    finish(L, t);
    return (L) => {
      const g = L.project(wheelAt(K.car, 0, 0.0)), tp = L.project(fw.clone().add(v3(0, 0.33, 0)));
      L.stamp('AQUAPLANING', 540, 330, COL.accent, seg(t, 0.05, 0.3), 84);
      if (g) {
        const a = seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.6)); const c = L.ctx;
        c.save(); c.globalAlpha = 0.75 * a; c.fillStyle = '#6fd3ff'; c.beginPath(); c.roundRect(g[0] - 240, g[1] - 26, 480, 30, 10); c.fill(); c.restore();
        L.tag('WATER', clamp(g[0] + 300, 160, 920), g[1] - 10, 40, COL.cyan, a);
        L.tag('NO CONTACT!', 540, clamp(g[1] + 170, 900, 1250), 60, '#ff4b3a', a);
      }
      L.stamp('SURFING ON WATER', 540, 470, '#6fd3ff', seg(t, L.P('s2', 2, 0), L.P('s2', 2, 0.3)), 66);
      small(L, 'GAP EXAGGERATED', 540, 1310, seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.6)));
    };
  },
  s3(L, t, T) {  // cross-section: water can't escape, piles into a wedge, lifts the tyre
    mode(L, 'mw'); setTyres(K.car, 'slick');
    const x = 30 + 12 * t; poseCar(K.car, x, -0.4, 0, 0.1, x * 0.1, 0.05); K.car.updateMatrixWorld(true);
    const fw = wheelAt(K.car, 0, 0.3); cam(L, fw.clone().add(v3(0.6, 0.15, -3.4)), fw.clone().add(v3(-0.2, 0.1, 0)), 34);
    finish(L, t);
    return (L) => {
      L.stamp("HERE'S WHY", 540, 330, '#d6e4f0', seg(t, 0.05, 0.25), 70);
      const a = seg(t, L.P('s3', 1, 0) - 0.3, L.P('s3', 1, 0));
      const grow = seg(t, L.P('s3', 1, 0.3), L.P('s3', 2, 0.6)), lift = seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.6));
      wedgeDiagram(L, t, a, grow, lift, seg(t, L.P('s3', 2, 0.4), L.P('s3', 3, 0.2)));
      L.tag("WATER CAN'T ESCAPE", 540, 540, 44, COL.cyan, seg(t, L.P('s3', 1, 0.3), L.P('s3', 1, 0.6)) * (1 - seg(t, L.P('s3', 2, 0) - 0.2, L.P('s3', 2, 0))));
      L.tag('WEDGE', 870, 980, 48, '#ffd23f', seg(t, L.P('s3', 2, 0.2), L.P('s3', 2, 0.5)));
      L.stamp('LIFT!', 260, 700, COL.accent, seg(t, L.P('s3', 3, 0.2), L.P('s3', 3, 0.5)), 90);
      small(L, 'SCHEMATIC · NOT TO SCALE', 540, 1220, a * 0.9);
    };
  },
  s4(L, t, T) {  // grooved tyres: jets out the back and sideways; footprint inset; tens of litres every second
    mode(L, 'mw'); setTyres(K.car, 'grooved');
    const x = 20 + 19 * t; poseCar(K.car, x, -0.4, 0, 0, x * 0.12); K.car.updateMatrixWorld(true);
    const fw = wheelAt(K.car, 0, 0.3);
    const u = seg(t, 0, T); cam(L, fw.clone().add(v3(lerp(-2.4, -3.0, u), lerp(0.42, 0.7, u), lerp(-2.2, -2.9, u))), fw.clone().add(v3(0.3, -0.05, 0.2)), 40);
    const st = (tb) => ({ x: 20 + 19 * tb, z: -0.4, v: 19, yaw: 0 });
    // back jets out of the long grooves (cyan) + sideways sheets from the side cuts (white)
    const ems = [], side = [];
    for (let wi = 0; wi < 4; wi++) {
      const w = K.car.userData.wheels[wi];
      const src = (tb) => { const s = st(tb); return { p: v3(s.x + w.steer.position.x - 0.28, 0.05, s.z + w.steer.position.z), fwd: v3(1, 0, 0), side: v3(0, 0, Math.sign(w.z)) }; };
      ems.push({ src, on: (tb) => (tb > L.P('s4', 1, 0) - 0.2 ? 1 : 0.3), back: 9, sideV: 0.5, sideBias: 0, up: 2.0, size: 0.9 });
      side.push({ src, on: (tb) => (tb > L.P('s4', 2, 0) - 0.2 ? 1 : 0.4), back: 2.5, sideV: 0.8, sideBias: 4.2, up: 2.6, size: 1.2 });
    }
    K.jets.update(t, ems, L.camera.position, 0.75, 1.4); K.spray.update(t, side, L.camera.position, 0.85, 1.4);
    finish(L, t);
    return (L) => {
      L.stamp('ESCAPE ROUTES!', 540, 330, '#6fd3ff', seg(t, 0.05, 0.3), 80);
      const fa = seg(t, 0.4, 0.8) * (1 - seg(t, L.P('s4', 3, 0) - 0.3, L.P('s4', 3, 0)));
      if (fa > 0) { panel(L, 300, 420, 480, 560, fa); footprint(L, t, 420, 480, 240, 360, fa, true, 'SEEN FROM BELOW', '#d6e4f0'); }
      L.tag('LONG GROOVES → OUT THE BACK', 540, 1080, 40, COL.cyan, seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, L.P('s4', 3, 0) - 0.3, L.P('s4', 3, 0))));
      L.tag('SIDE CUTS → SIDEWAYS', 540, 1170, 40, '#ffffff', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3)) * (1 - seg(t, L.P('s4', 3, 0) - 0.3, L.P('s4', 3, 0))));
      const b = seg(t, L.P('s4', 3, 0), L.P('s4', 3, 0.3));
      if (b > 0) {
        L.stamp('TENS OF LITRES', 540, 620, '#6fd3ff', b, 92); L.stamp('EVERY SECOND', 540, 790, '#ffd23f', seg(t, L.P('s4', 4, 0), L.P('s4', 4, 0.3)), 80);
        small(L, 'PER TYRE, AT SPEED, IN STANDING WATER', 540, 900, b);
      }
    };
  },
  s6(L, t, T) {  // race track: slicks in the dry (no grooves), more rubber; rain comes, wets go on
    const t5 = L.P('s6', 5, 0), t6 = L.P('s6', 6, 0) - 0.1, wet = t >= t5;
    mode(L, wet ? 'raceWet' : 'race'); setTyres(K.rc, t >= t6 ? 'grooved' : 'slick');
    const x = -80 + 42 * t; poseCar(K.rc, x, ZR - 1.5, 0, 0, x * 0.32 / 0.36 * 0.1); K.rc.position.y = 0; K.rc.updateMatrixWorld(true);
    const fw = wheelAt(K.rc, 0, 0.36);
    if (t < L.P('s6', 3, 0)) { const u = seg(t, 0, L.P('s6', 3, 0)); cam(L, fw.clone().add(v3(lerp(2.6, 1.7, u), lerp(0.45, 0.12, u), lerp(-2.8, -1.8, u))), fw.clone().add(v3(-0.3, 0.05, 0.2)), 40); }
    else { const u = seg(t, L.P('s6', 3, 0), T); cam(L, v3(x + lerp(6, 4, u), lerp(1.4, 1.2, u), ZR - lerp(6.5, 5, u)), v3(x - 0.5, 0.5, ZR - 1.2), 42); }
    if (t >= t6) { const ems = []; for (let wi = 0; wi < 4; wi++) { const w = K.rc.userData.wheels[wi]; ems.push({ src: (tb) => ({ p: v3(-80 + 42 * tb + w.steer.position.x - 0.32, 0.05, ZR - 1.5 + w.steer.position.z), fwd: v3(1, 0, 0), side: v3(0, 0, Math.sign(w.z)) }), on: (tb) => (tb > t6 ? 1 : 0), back: 9, sideV: 1.2, sideBias: 1.8, up: 3.4, size: 1.2 }); } K.spray.update(t, ems, L.camera.position, 0.9, 2.0); }
    K.rainOn = wet ? seg(t, t5, t5 + 0.6) : 0;
    finish(L, t);
    return (L) => {
      L.stamp('BUT WAIT…', 540, 330, '#d6e4f0', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))), 72);
      L.stamp('SLICKS', 540, 330, '#ffd23f', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)) * (1 - seg(t, L.P('s6', 3, 0) - 0.2, L.P('s6', 3, 0))), 96);
      L.tag('NO GROOVES AT ALL!', 540, 470, 52, COL.accent, seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)) * (1 - seg(t, L.P('s6', 3, 0) - 0.2, L.P('s6', 3, 0))));
      const a = seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.3)) * (1 - seg(t, t5 - 0.3, t5));
      if (a > 0) {
        L.tag('IN THE DRY', 540, 330, 50, '#ffd23f', a); panel(L, 90, 400, 900, 560, a);
        footprint(L, t, 190, 480, 240, 300, a, false, 'SLICK: ALL RUBBER', '#ffd23f', true); footprint(L, t, 650, 480, 240, 300, a, true, 'GROOVED', '#d6e4f0', true);
        L.tag('MORE RUBBER = MORE GRIP', 540, 1080, 46, '#5fe08a', seg(t, L.P('s6', 4, 0.2), L.P('s6', 4, 0.5)) * a);
        small(L, 'CONTACT PATCH, SEEN FROM BELOW · SCHEMATIC', 540, 1170, a);
      }
      L.stamp('WHEN IT RAINS?', 540, 330, '#6fd3ff', seg(t, t5, t5 + 0.25) * (1 - seg(t, t6 + 0.1, t6 + 0.3)), 72);
      L.stamp('GROOVED WETS ON', 540, 330, '#5fe08a', seg(t, t6 + 0.1, t6 + 0.35), 76);
      if (t >= t6) pop(L, 'SWAP!', 540, 560, t6, t, '#ffd23f', 100, 0.9);
    };
  },
  s7(L, t, T) {  // grooved runway (NASA, 1960s) with a jet's wet landing roll; then a grooved highway section with the crash bar chart
    const t3 = L.P('s7', 3, 0) - 0.1;
    if (t < t3) {
      mode(L, 'run'); const x = -120 + 52 * t - 2.6 * t * t; K.jet.position.set(x, 0, ZW + 2); K.jet.rotation.set(0, 0, 0); K.jet.updateMatrixWorld(true);
      const ems = [];
      for (const sd of [1, -1]) for (const dz of [-0.35, 0.35]) ems.push({ src: (tb) => ({ p: v3(-120 + 52 * tb - 2.6 * tb * tb - 1.9, 0.08, ZW + 2 + sd * 2.6 + dz), fwd: v3(1, 0, 0), side: v3(0, 0, sd) }), on: () => 1, back: 11, sideV: 1.5, sideBias: 2.2, up: 3.6, size: 3.2 });
      K.spray.update(t, ems, null, 1.1);
      const u = seg(t, 0, t3);
      if (t < L.P('s7', 2, 0.5)) cam(L, v3(x + lerp(55, 38, u), lerp(4.5, 3.2, u), ZW - 58), v3(x - 2, 4, ZW + 2), 40);
      else { const ux = seg(t, L.P('s7', 2, 0.5), t3); cam(L, v3(x + 20 + 6 * ux, lerp(1.6, 1.1, ux), ZW - 9), v3(x + 30, 0, ZW - 4), 44); }
      finish(L, t);
      return (L) => {
        L.stamp("IT'S NOT JUST TYRES", 540, 330, COL.accent, seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s7', 1, 0) - 0.2, L.P('s7', 1, 0))), 66);
        L.stamp('1960s', 540, 330, '#d6e4f0', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.3)), 96);
        L.tag('NASA LANGLEY RESEARCH', 540, 470, 48, '#ffffff', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)));
        L.tag('GROOVES CUT ACROSS THE RUNWAY', 540, 1200, 44, COL.cyan, seg(t, L.P('s7', 2, 0.4), L.P('s7', 2, 0.7)));
        small(L, 'GROOVE SPACING SCHEMATIC', 540, 1290, seg(t, L.P('s7', 2, 0.4), L.P('s7', 2, 0.7)));
      };
    }
    mode(L, 'mw'); setTyres(K.car, 'grooved'); K.car.visible = false;
    const tl = t - t3;
    K.traffic.forEach((c, i) => { c.visible = true; const xx = 330 + 22 * tl + i * 20 - (i === 1 ? 12 : 0), zz = [-3.6, 0, 3.6][i]; poseCar(c, xx, zz, 0, 0, xx); c.updateMatrixWorld(true); });
    const ems = []; K.traffic.forEach((c, i) => { for (let wi = 0; wi < 4; wi++) { const w = c.userData.wheels[wi]; const zz = [-3.6, 0, 3.6][i]; ems.push({ src: (tb) => ({ p: v3(330 + 22 * (tb - t3) + i * 20 - (i === 1 ? 12 : 0) + w.steer.position.x - 0.28, 0.05, zz + w.steer.position.z), fwd: v3(1, 0, 0), side: v3(0, 0, Math.sign(w.z)) }), on: (tb) => (tb > t3 ? 0.45 : 0), back: 6, sideV: 1, sideBias: 2, up: 2, size: 0.9 }); } });
    K.spray.update(t, ems, L.camera.position, 0.8);
    { const u = seg(t, t3, T); cam(L, v3(318 + 22 * tl, lerp(13, 10, u), -17), v3(352 + 22 * tl, 0, 0), 46); }
    finish(L, t);
    return (L) => {
      L.tag('GROOVED HIGHWAY DANGER SPOT', 540, 330, 44, COL.cyan, seg(t, t3, t3 + 0.3));
      const a = seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3));
      if (a > 0) {
        panel(L, 180, 480, 720, 600, a); const c = L.ctx; L.text('WET-WEATHER CRASHES', 540, 560, 46, '#ffffff', a);
        const hB = 380, f = seg(t, L.P('s7', 4, 0.3), L.P('s7', 4, 0.9));
        c.save(); c.globalAlpha = a; c.fillStyle = '#ff6a3d'; c.fillRect(300, 1010 - hB, 160, hB); c.fillStyle = '#5fe08a'; const hA = lerp(hB, hB * 0.15, f); c.fillRect(620, 1010 - hA, 160, hA); c.restore();
        L.text('BEFORE', 380, 1060, 34, '#d6e4f0', a, 'center', 'JetBrains Mono', 6); L.text('AFTER', 700, 1060, 34, '#d6e4f0', a, 'center', 'JetBrains Mono', 6);
        L.stamp('ABOUT −85%', 700, 820, '#5fe08a', seg(t, L.P('s7', 4, 0.7), L.P('s7', 4, 0.95)), 64);
      }
    };
  },
  s8(L, t, T) {  // lab: hero tyre (3x size) wears from 8 mm to 1.6 mm; spray from the tread shrinks
    mode(L, 'lab'); const ty = K.lab.ty; const k = lerp(1, 0.2, seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.7)));
    setDepth(ty, k); const R = tyreR(ty); ty.position.y = R; ty.userData.spin.rotation.z = -t * 2.2;
    const ems = [{ src: () => ({ p: v3(-R * 0.3, 0.05, ZS + 0.2), fwd: v3(1, 0, 0), side: v3(0, 0, 1) }), on: (tb) => (tb < L.P('s8', 3, 0) ? 1 : lerp(1, 0.2, seg(tb, L.P('s8', 3, 0), L.P('s8', 3, 0.5)))), back: 4, sideV: 1.5, sideBias: 2.4, up: 3.4, size: 2.0 }];
    K.jets.update(t, ems, L.camera.position, 0.8, 0.6);
    { const u = seg(t, 0, T); cam(L, v3(lerp(3.0, 2.4, u), lerp(1.9, 1.75, u), ZS + lerp(2.4, 1.6, u)), v3(0.2, 1.5, ZS + 0.05), 38); }
    finish(L, t);
    return (L) => {
      L.stamp('GROOVES WEAR OUT', 540, 330, COL.accent, seg(t, 0.05, 0.3), 74);
      const a = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3));
      if (a > 0) {   // depth gauge: ruler with a moving marker, 0-8 mm
        panel(L, 760, 460, 240, 640, a); const c = L.ctx; c.save(); c.globalAlpha = a;
        const y0 = 1040, y8 = 560, yy = (mm) => lerp(y0, y8, mm / 8); c.strokeStyle = '#d6e4f0'; c.lineWidth = 4;
        for (let mm = 0; mm <= 8; mm++) { c.beginPath(); c.moveTo(820, yy(mm)); c.lineTo(mm % 2 ? 850 : 870, yy(mm)); c.stroke(); }
        const cur = 8 * k; c.fillStyle = k > 0.5 ? '#5fe08a' : '#ff4b3a'; c.fillRect(890, yy(cur), 60, y0 - yy(cur)); c.restore();
        L.text(`${cur.toFixed(1)} mm`, 880, 520, 40, k > 0.5 ? '#5fe08a' : '#ff4b3a', a, 'center', 'JetBrains Mono', 6);
      }
      L.tag('NEW: ABOUT 8 mm', 400, 1180, 46, '#5fe08a', seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))));
      L.tag('UK LEGAL LIMIT: 1.6 mm', 420, 1180, 46, '#ff4b3a', seg(t, L.P('s8', 2, 0.5), L.P('s8', 2, 0.8)) * (1 - seg(t, L.P('s8', 3, 0) - 0.2, L.P('s8', 3, 0))));
      L.stamp('FAR LESS WATER CLEARED', 430, 1180, '#6fd3ff', seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.3)), 48);
      small(L, 'TYRE SHOWN 3x SIZE · DEPTHS TO SCALE', 540, 1300, a);
    };
  },
  s9(L, t, T) {  // callback: the slide again (✗), then grooved tyres take the same water and change lane cleanly (✓); slogan
    mode(L, 'mw'); const t1 = L.P('s9', 1, 0) - 0.1;
    if (t < t1) {
      const tt = 1.0 + t, tS = 1.2; const s = slide(L, tt, tS); const C = v3(s.x, 0, s.z);
      cam(L, C.clone().add(v3(-8.6, 2.7, 2.6)), C.clone().add(v3(1.6, 0.2, -0.1)), 44); carSpray(L, tt, slideState(tS)); finish(L, tt);
      return (L) => { L.text('REMEMBER THAT SLIDE?', 540, 330, 76, COL.accent, seg(t, 0, 0.2)); mark(L, 540, 1100, false, seg(t, 0.3, 0.5), 2); L.tag('SMOOTH: SURFS', 540, 1260, 44, '#ff4b3a', seg(t, 0.4, 0.7)); };
    }
    const tl = t - t1; setTyres(K.car, 'grooved');
    const st = (tb) => { const l = tb - t1; const x = -6 + 27 * l; const zz = lerp(0, -3.6, seg(l, 0.6, 2.6)); const dz = (lerp(0, -3.6, seg(l + 0.05, 0.6, 2.6)) - lerp(0, -3.6, seg(l - 0.05, 0.6, 2.6))) / 0.1; return { x, z: zz, v: 27, yaw: Math.atan2(-dz, 27) }; };
    const s = st(t); poseCar(K.car, s.x, s.z, s.yaw, s.yaw * 2.2, s.x); K.car.updateMatrixWorld(true);
    const C = v3(s.x, 0, s.z); cam(L, C.clone().add(v3(-8.6, 2.8, 3.0)), C.clone().add(v3(2.0, 0.2, -0.4)), 44);
    const ems = []; for (let wi = 0; wi < 4; wi++) { const w = K.car.userData.wheels[wi]; ems.push({ src: (tb) => { const q = st(tb); return { p: v3(q.x + w.steer.position.x - 0.28, 0.05, q.z + w.steer.position.z), fwd: v3(1, 0, 0), side: v3(0, 0, Math.sign(w.z)) }; }, on: (tb) => (inPud(v3(st(tb).x, 0, st(tb).z)) ? 1 : 0), back: 8, sideV: 1.0, sideBias: 3.5, up: 2.8, size: 1.2 }); }
    K.spray.update(t, ems, L.camera.position, 0.85, 2.6);
    finish(L, t);
    return (L) => {
      mark(L, 540, 1100, true, seg(t, t1 + 0.1, t1 + 0.3) * (1 - seg(t, L.P('s9', 3, 0.2), L.P('s9', 3, 0.4))), 2);
      L.tag('GROOVES: GRIP', 540, 1260, 44, '#5fe08a', seg(t, t1 + 0.2, t1 + 0.5) * (1 - seg(t, L.P('s9', 3, 0.2), L.P('s9', 3, 0.4))));
      L.tag('IN THE WET', 540, 330, 50, '#6fd3ff', seg(t, t1, t1 + 0.3) * (1 - seg(t, L.P('s9', 3, 0.2), L.P('s9', 3, 0.4))));
      L.stamp('BUILT LIKE THAT', 540, 380, COL.accent, seg(t, L.P('s9', 3, 0.45), L.P('s9', 3, 0.75)), 84);
      small(L, 'SIMULATION', 540, 1360, 1);
    };
  },
  s10(L, t, T) {  // 20p test close-up: coin in the outer groove; new tread hides the band (pass), worn tread shows it (check); question + next
    mode(L, 'lab'); const ty = K.lab.ty; const k = lerp(1, 0.12, seg(t, L.P('s10', 1, 0.2), L.P('s10', 1, 0.9)));
    setDepth(ty, k); const R = tyreR(ty); ty.position.y = R; ty.userData.spin.rotation.z = Math.PI / 2 - (2 * Math.PI) / 48 * 0.5;
    // coin stands in the outermost long groove at the top of the tyre, face toward +z (camera side)
    const u = ty.userData, ribW = (u.W - (u.ribs - 1) * u.gw) / u.ribs, gz = -u.W / 2 + ribW + u.gw / 2;   // first groove (tyre local z)
    const coin = K.lab.coin; coin.visible = true; const cr = 0.0107 * HS;
    const drop = seg(t, 0.05, 0.5); const base = u.R - u.depth;   // groove floor radius
    coin.position.set(0, ty.position.y + base + cr - 0.002 + (1 - drop) * 0.12, ZS - gz); coin.rotation.set(0, 0, 0);
    { const top = ty.position.y + base; const uu = seg(t, 0, T); cam(L, v3(lerp(-0.12, 0.12, uu), top + lerp(0.05, 0.036, uu), ZS - gz + lerp(0.78, 0.6, uu)), v3(0, top + 0.002, ZS - gz), 20); }
    finish(L, t);
    return (L) => {
      L.stamp('THE 20p TEST', 540, 300, '#ffd23f', seg(t, 0.05, 0.3), 80);
      const a1 = seg(t, 0.6, 0.9) * (1 - seg(t, L.P('s10', 1, 0.2), L.P('s10', 1, 0.4)));
      L.tag('BAND HIDDEN: TREAD OK', 540, 1250, 44, '#5fe08a', a1); mark(L, 540, 1140, true, a1, 1.3);
      const a2 = seg(t, L.P('s10', 1, 0.8), L.P('s10', 1, 1.0));
      L.tag('BAND SHOWING? GET THEM CHECKED', 540, 1250, 40, '#ff4b3a', a2 * (1 - seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.2))));
      const q = seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.3));
      if (q > 0) { panel(L, 120, 1040, 840, 300, q); L.text('PASS or FAIL?', 540, 1140, 92, '#ffffff', q); L.tag('💬 TELL ME BELOW', 540, 1270, 48, '#ffd23f', seg(t, L.P('s10', 3, 0), L.P('s10', 3, 0.3)) * (0.92 + 0.08 * Math.sin(t * 6))); }
      L.tag('NEXT: WHY POWER LINES SAG', 540, 470, 42, COL.accent, seg(t, L.P('s10', 4, 0), L.P('s10', 4, 0.4)));
      small(L, 'TYRE + COIN SHOWN 3x SIZE', 540, 400, seg(t, 0.3, 0.6));
    };
  },
};
