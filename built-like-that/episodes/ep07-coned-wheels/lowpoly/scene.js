// ep07 low-poly: Why are train wheels cones? — solid axle, outer rail longer, coned treads steer, self-centring, BART, hunting.
// New for this episode (deliberately unlike ep04-ep06, which were all daylight/dusk exteriors):
// - a dark curved METRO TUNNEL (instanced horseshoe ring panels, wall lamps, cable trays) — first underground set on the channel;
// - a bright "test lab" STUDIO (grid floor, straight + curved test track) for the explanation, so the mechanism reads cleanly;
// - lathe-built wheelsets whose tread taper can MORPH live (flat -> cone) and that roll, drift, roll over (wheelsetPose);
// - a world-space SPARK system (InstancedMesh, deterministic, sparks trail behind the moving contact point);
// - an on-screen path TRACE (projected axle path) for self-centring and hunting.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10'], lead: 0.1, tail: 0.28,
  extra: { h: 0.9, s5: 0.2, s10: 1.2 },
  music: { mood: 'tension' },
  hot: ['cones', 'cones?', 'flat', 'grind', 'slip', 'scream', 'solid', 'axle', 'together', 'outer', 'longer', 'skids', 'flange', 'fix', 'slopes',
        '1', '20', 'outward', 'fat', 'thin', 'bigger', 'further', 'steers', 'itself', 'middle', 'less', 'real', 'bart', 'cylinder', 'squealed',
        '2016', 'taper', 'half', 'wait', 'dark', 'fast', 'hunting', 'derail', 'sparks', 'fight', 'reason', 'screeches', 'comments', 'tyres', 'grooves'],
  sfx: (L) => [
    ['h', 0.0, 'squeal', 0.55], ['h', 0.0, 'grind', 0.45], ['h', 0.0, 'roll', 0.5],
    ['s1', 0.0, 'roll', 0.45], ['s1', 0.05, 'grind', 0.5], ['s1', L.P('s1', 1, 0), 'squeal', 0.5], ['s1', L.P('s1', 3, 0), 'squeal', 0.6],
    ['s2', L.P('s2', 1, 0.6), 'clank', 0.35],
    ['s3', L.P('s3', 2, 0), 'grind', 0.45], ['s3', L.P('s3', 3, 0.2), 'squeal', 0.4],
    ['s4', L.P('s4', 1, 0.1), 'clank', 0.4],
    ['s7', 0.0, 'roll', 0.4], ['s7', L.P('s7', 3, 0), 'squeal', 0.5],
    ['s8', L.P('s8', 6, 0), 'clank', 0.5], ['s8', L.P('s8', 6, 0.5), 'clank', 0.45],
    ['s9', 0.0, 'squeal', 0.45], ['s9', 0.0, 'grind', 0.35], ['s9', L.P('s9', 2, 0), 'roll', 0.4],
    ['s10', 0.0, 'roll', 0.35],
  ],
};
export const SRC = [
  ['s1', 0, 'SOURCES: Wikipedia (Wheelset) · Practical Engineering'],
  ['s2', 0, 'SOURCES: Practical Engineering · Naked Scientists'],
  ['s4', 1, 'SOURCES: Wikipedia (Wheelset) · Practical Engineering'],
  ['s5', 0, 'SOURCES: Naked Scientists · Practical Engineering'],
  ['s6', 0, 'SOURCES: Naked Scientists · Practical Eng. · Wikipedia'],
  ['s7', 1, 'SOURCES: BART (31 Aug 2016) · Railway Age · Wikipedia'],
  ['s8', 2, 'SOURCES: Wikipedia (Hunting oscillation) · Practical Eng.'],
];

// ---------- dimensions ----------
const R0 = 0.46, RAIL_TOP = 0.36, RZ = 0.752;            // wheel radius at the contact, rail-top height, rail centre from track centre
const RC = 70;                                           // tunnel curve radius (m)
const SZ = 1500;                                         // studio sits far from the tunnel (camera far = 600, so never both)
const CS = v3(0, 0, SZ + 40), RS = 10;                   // studio test curve: centre + radius (schematic)
const TUN = { a0: 0.072, aEnd: 0.15, fb: 0.68 };         // real-ish wheel: contact 72 mm from flange back, flange back 680 mm from centre
const STU = { a0: 0.152, aEnd: 0.24, fb: 0.60 };         // studio model: wider tread + flangeway so drift is visible (labelled EXAGGERATED)
const KREAL = 1 / 20, KSTU = 0.5;

// tunnel curve: s = arc length, z = lateral (+ = towards the centre of the bend), y = height
const P = (s, z = 0, y = 0) => { const th = s / RC, r = RC - z; return v3(r * Math.cos(th), y, r * Math.sin(th)); };
const yawAt = (s) => { const th = s / RC; return Math.atan2(-Math.cos(th), -Math.sin(th)); };
const tang = (s) => { const th = s / RC; return v3(-Math.sin(th), 0, Math.cos(th)); };
const outw = (s) => { const th = s / RC; return v3(Math.cos(th), 0, Math.sin(th)); };
// studio curve (angle a): radius RS + d outward
const PC = (a, d = 0, y = 0) => v3(CS.x + (RS + d) * Math.cos(a), y, CS.z + (RS + d) * Math.sin(a));
const yawC = (a) => Math.atan2(-Math.cos(a), -Math.sin(a));

let K = null;   // everything built in setup
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.05, ...o });
const box = (w, h, d, c, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o)); return m; };

// ---------- wheels ----------
function wheelPts(k, P_) {
  const r = (a) => R0 + (P_.a0 - a) * k;
  return [[0.09, 0], [0.515, 0], [0.522, 0.01], [0.515, 0.022], [0.49, 0.032], [r(0.04) + 0.006, 0.036], [r(0.04), 0.04], [r(P_.aEnd), P_.aEnd],
    [r(P_.aEnd) - 0.03, P_.aEnd + 0.008], [0.09, P_.aEnd + 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
}
function wheelGeo(k, P_) { const g = new THREE.LatheGeometry(wheelPts(k, P_), 44); g.rotateX(Math.PI / 2); return g; }
function makeWheelset(k, P_, col = 0x9aa2a9) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin);
  const wm = mat(col, { metalness: 0.3, roughness: 0.42 });
  const axleM = mat(0x5c646c, { metalness: 0.3, roughness: 0.5 });
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2 * P_.fb + 0.3, 16), axleM); axle.rotation.x = Math.PI / 2; spin.add(axle);
  const wheels = [];
  for (const sd of [1, -1]) {
    const w = new THREE.Group(); w.position.z = sd * P_.fb; if (sd < 0) w.rotation.y = Math.PI;
    const m = new THREE.Mesh(wheelGeo(k, P_), wm); m.castShadow = true; w.add(m);
    for (const ang of [0, Math.PI]) { const mk = box(0.05, 0.26, 0.012, 0xf4f1e8); mk.position.set(0.24 * Math.sin(ang), 0.24 * Math.cos(ang), P_.aEnd + 0.012); mk.rotation.z = -ang; w.add(mk); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), mat(0x3c4248)); hub.rotation.x = Math.PI / 2; hub.position.z = P_.aEnd + 0.01; w.add(hub);
    spin.add(w); wheels.push({ w, m, sd });
  }
  g.userData = { spin, axle, axleM, wheels, k, P: P_ };
  return g;
}
function setTaper(ws, k) {
  const u = ws.userData; if (Math.abs(u.k - k) < 1e-4) return; u.k = k;
  for (const { m } of u.wheels) { m.geometry.dispose(); m.geometry = wheelGeo(k, u.P); }
}
// pose a wheelset: pos = track-centre point at rail-top level (y ignored), yaw, lateral drift d (+ = local +z), distance rolled
function wheelsetPose(ws, pos, yaw, d, dist) {
  const u = ws.userData, k = u.k, rp = R0 + d * k, rm = R0 - d * k;
  ws.position.set(pos.x, RAIL_TOP + (rp + rm) / 2, pos.z); ws.rotation.set(0, yaw, 0);
  ws.translateZ(d); ws.rotateX(-Math.atan((rp - rm) / (2 * RZ)));
  u.spin.rotation.z = -dist / R0;
  return { rp, rm };
}

// ---------- tunnel ----------
function buildTunnel(L) {
  const S = L.scene, s0 = -70, s1 = 230, ds = 0.6, nR = Math.floor((s1 - s0) / ds);
  // horseshoe cross-section polyline (u = lateral, y)
  const sec = []; const Rw = 2.7, Yw = 2.5;
  sec.push([-Rw, 0], [-Rw, Yw * 0.5], [-Rw, Yw]);
  for (let i = 1; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; sec.push([Rw * Math.cos(a), Yw + Rw * Math.sin(a)]); }
  sec.push([Rw, Yw * 0.5], [Rw, 0]);
  const nP = sec.length - 1;
  const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0xffffff, { roughness: 0.95 }), nR * nP);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let k = 0;
  for (let i = 0; i < nR; i++) {
    const s = s0 + (i + 0.5) * ds, yaw = yawAt(s), rib = i % 9 === 0;
    for (let j = 0; j < nP; j++) {
      const [u0, y0] = sec[j], [u1, y1] = sec[j + 1], um = (u0 + u1) / 2, ym = (y0 + y1) / 2, len = Math.hypot(u1 - u0, y1 - y0);
      const p = P(s, -um, ym); e.set(Math.atan2(y1 - y0, u1 - u0) * 0 , yaw, 0, 'YXZ');
      // orient: local x along track, local y = panel normal-ish, local z along the section
      const obj = new THREE.Object3D(); obj.position.copy(p); obj.rotation.set(0, yaw, 0); obj.rotateX(Math.atan2(-(y1 - y0), -(u1 - u0)));
      obj.scale.set(ds * 1.02, rib ? 0.3 : 0.16, len * 1.04); obj.updateMatrix(); pm.setMatrixAt(k, obj.matrix);
      const n = ((i * 37 + j * 11) % 17) / 17;
      c.set(rib ? 0x3b4249 : 0x56606a).offsetHSL(0, 0, (n - 0.5) * 0.05 + (j < 2 || j > nP - 3 ? -0.03 : 0)); pm.setColorAt(k, c); k++;
    }
  }
  pm.receiveShadow = false; S.add(pm);
  // floor slab (sector of a ring)
  const fl = new THREE.Mesh(new THREE.RingGeometry(RC - 2.75, RC + 2.75, 160, 1, s0 / RC, (s1 - s0) / RC), mat(0x1f2428, { side: THREE.DoubleSide }));
  fl.rotation.x = -Math.PI / 2; fl.scale.y = -1; fl.position.y = 0.0; S.add(fl);
  // walkway on the outer side + cable trays + lamps
  const nW = Math.floor((s1 - s0) / 1.0);
  const walk = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.5, 0.9), mat(0x6a727a), nW);
  const tray = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.08, 0.22), mat(0x30363c), nW * 3);
  for (let i = 0; i < nW; i++) {
    const s = s0 + i + 0.5, o = new THREE.Object3D(); o.position.copy(P(s, -2.2, 0.25)); o.rotation.y = yawAt(s); o.updateMatrix(); walk.setMatrixAt(i, o.matrix);
    for (let j = 0; j < 3; j++) { const sd = j === 2 ? 1 : -1; o.position.copy(P(s, sd * 2.55, 1.6 + j * 0.28 - (j === 2 ? 0.3 : 0))); o.updateMatrix(); tray.setMatrixAt(i * 3 + j, o.matrix); }
  }
  S.add(walk); S.add(tray);
  const lampM = new THREE.MeshBasicMaterial({ color: 0xffe2a8 });
  K.lamps = [];
  for (let s = s0 + 4; s < s1; s += 9) for (const sd of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.1), lampM); l.position.copy(P(s, sd * 2.6, 2.35)); l.rotation.y = yawAt(s); S.add(l);
  }
  // rails (1 m pieces, colour per piece for the heat trail) + polished heads + concrete sleepers
  const nRl = Math.floor(s1 - s0);
  const railM = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.45, metalness: 0.2 });
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.15, 0.07), railM, nRl * 2);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.012, 0.06), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.3 }), nRl * 2);
  for (let i = 0; i < nRl; i++) for (const sd of [-1, 1]) {
    const s = s0 + i + 0.5, o = new THREE.Object3D(); o.position.copy(P(s, sd * RZ, RAIL_TOP - 0.075)); o.rotation.y = yawAt(s); o.updateMatrix();
    const j = 2 * i + (sd > 0 ? 1 : 0); rails.setMatrixAt(j, o.matrix); rails.setColorAt(j, new THREE.Color(0x7d838a));
    o.position.y = RAIL_TOP - 0.004; o.updateMatrix(); heads.setMatrixAt(j, o.matrix); heads.setColorAt(j, new THREE.Color(0xd9dde0));
  }
  S.add(rails); S.add(heads);
  const nSl = Math.floor((s1 - s0) / 0.65);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.2, 2.5), mat(0x4e4b46), nSl);
  for (let i = 0; i < nSl; i++) { const s = s0 + i * 0.65, o = new THREE.Object3D(); o.position.copy(P(s, 0, 0.1)); o.rotation.y = yawAt(s); o.updateMatrix(); sl.setMatrixAt(i, o.matrix); }
  S.add(sl);
  K.trk = { rails, heads, s0, nRl };
}
const HEAD = new THREE.Color(0xd9dde0), HOTC = new THREE.Color(0xff7a2a), _c = new THREE.Color();
function railHeat(fn) {   // fn(s, side) -> 0..1 heat glow on the rail head (outer rail = side -1)
  const { heads, s0, nRl } = K.trk;
  for (let i = 0; i < nRl; i++) for (const sd of [-1, 1]) { const s = s0 + i + 0.5; heads.setColorAt(2 * i + (sd > 0 ? 1 : 0), _c.copy(HEAD).lerp(HOTC, clamp(fn(s, sd)))); }
  heads.instanceColor.needsUpdate = true;
}

// ---------- metro train (generic: no real livery or logos) ----------
function buildTrain(L) {
  const S = L.scene, cars = [], bogies = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const body = box(16, 2.75, 2.85, 0xc5cbd1, { metalness: 0.25, roughness: 0.45 }); body.position.y = 2.775; g.add(body);
    const roof = box(15.6, 0.22, 2.5, 0x8e959c); roof.position.y = 4.26; g.add(roof);
    for (const sd of [-1, 1]) {
      const win = box(13.6, 0.75, 0.04, 0x16202a, { roughness: 0.2, metalness: 0.5 }); win.position.set(0, 3.15, sd * 1.44); g.add(win);
      const st = box(15.9, 0.16, 0.04, 0xff8a3d); st.position.set(0, 2.0, sd * 1.44); g.add(st);
      for (const dx of [-4.2, 4.2]) { const dr = box(1.3, 2.1, 0.05, 0x9aa2aa); dr.position.set(dx, 2.55, sd * 1.445); g.add(dr); const dw = box(0.9, 0.7, 0.06, 0x16202a); dw.position.set(dx, 3.15, sd * 1.45); g.add(dw); }
    }
    const under = box(7.2, 0.3, 2.2, 0x2a2f35); under.position.y = 1.25; g.add(under);
    if (i === 0) {
      const face = box(0.1, 2.5, 2.7, 0x23292f); face.position.set(8.02, 2.8, 0); g.add(face);
      const ws = box(0.12, 1.0, 2.2, 0x101820, { roughness: 0.15, metalness: 0.6 }); ws.position.set(8.06, 3.35, 0); g.add(ws);
      const hm = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
      for (const sd of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 14), hm); hl.rotation.z = Math.PI / 2; hl.position.set(8.1, 1.95, sd * 0.95); g.add(hl); }
      const stp = box(0.06, 0.2, 2.6, 0xff8a3d); stp.position.set(8.08, 2.35, 0); g.add(stp);
    }
    if (i === 2) { const rm = new THREE.MeshBasicMaterial({ color: 0xff3a2a }); for (const sd of [-1, 1]) { const tl = box(0.08, 0.16, 0.3, 0xff3a2a); tl.material = rm; tl.position.set(-8.04, 1.95, sd * 0.95); g.add(tl); } }
    S.add(g); cars.push(g);
    for (const bx of [5.5, -5.5]) {
      const b = new THREE.Group();
      for (const sd of [-1, 1]) { const sf = box(2.9, 0.32, 0.12, 0x23282d); sf.position.set(0, R0 + 0.06, sd * 1.0); b.add(sf); const spr = box(0.4, 0.3, 0.3, 0x3a4046); spr.position.set(0, R0 + 0.38, sd * 1.0); b.add(spr); }
      const tr = box(0.5, 0.3, 2.0, 0x23282d); tr.position.y = R0 + 0.06; b.add(tr);
      b.ws = [1.05, -1.05].map((ax) => { const w = makeWheelset(0, TUN, 0x7c838a); w.userData.ax = ax; b.add(w); return w; });
      S.add(b); bogies.push({ b, car: i, bx });
    }
  }
  return { cars, bogies };
}
const CAR_PITCH = 16.6;
function placeTrain(sFront, k = 0) {
  K.train.cars.forEach((g, i) => {
    const sc = sFront - 8 - i * CAR_PITCH, pf = P(sc + 5.5), pr = P(sc - 5.5);
    g.position.copy(pf).add(pr).multiplyScalar(0.5); g.rotation.set(0, Math.atan2(-(pf.z - pr.z), pf.x - pr.x), 0);
  });
  K.train.bogies.forEach(({ b, car, bx }) => {
    const sb = sFront - 8 - car * CAR_PITCH + bx; b.position.copy(P(sb, 0, RAIL_TOP)); b.rotation.set(0, yawAt(sb), 0);
    b.ws.forEach((w) => { setTaper(w, k); w.position.set(w.userData.ax, R0, 0); w.rotation.set(0, 0, 0); w.userData.spin.rotation.z = -(sb + w.userData.ax) / R0; });
  });
}
const contactS = (sFront) => sFront - 8 + 5.5 + 1.05 + 0.12;   // leading outer wheel's flange contact (front bogie, leading axle)

// ---------- sparks (deterministic, world space) ----------
class Sparks {
  constructor(scene, n = 260) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a }), n);
    this.m.frustumCulled = false; scene.add(this.m); this.o = new THREE.Object3D(); this.hide();
  }
  hide() { this.o.scale.set(0, 0, 0); this.o.updateMatrix(); for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, this.o.matrix); this.m.instanceMatrix.needsUpdate = true; }
  // src(tb) -> {p, fwd, side}; on(tb) -> 0..1 share of sparks alive
  update(t, src, on, { life = 0.42, speed = 1, size = 1 } = {}) {
    const o = this.o, vel = v3(0, 0, 0), pos = v3(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const ph = (i * 0.6180339) % 1, u = ((t / life + ph) % 1) * life, tb = t - u, h = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 997) / 997;
      const I = on(tb);
      if (I <= 0 || h > I) { o.scale.set(0, 0, 0); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); continue; }
      const s = src(tb);
      vel.copy(s.fwd).multiplyScalar(-(0.5 + 4.5 * h2) * speed).addScaledVector(s.side, (0.3 + 2.6 * ((i * 0.377) % 1)) * speed).add(v3(0, (0.6 + 2.4 * h) * speed, 0));
      pos.copy(s.p).addScaledVector(vel, u); pos.y -= 4.9 * u * u; if (pos.y < 0.02) pos.y = 0.02;
      const vNow = vel.clone(); vNow.y -= 9.8 * u;
      o.position.copy(pos); o.lookAt(pos.clone().add(vNow)); const f = 1 - u / life;
      o.scale.set(0.011 * size, 0.011 * size, ((0.04 + 0.09 * h) * f + 0.01) * (0.6 + 0.4 * size)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// ---------- studio ----------
function gridTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#d9dee2'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(70,110,150,0.22)'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 51.2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  g.strokeStyle = 'rgba(40,80,130,0.4)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function buildStudio(L) {
  const S = L.scene, g = new THREE.Group(); S.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, SZ + 20); fl.receiveShadow = true; g.add(fl);
  const railM = mat(0x8a9197, { metalness: 0.2, roughness: 0.4 }), headM = mat(0xe4e7ea, { metalness: 0.3, roughness: 0.25 });
  // straight test track along x (z = SZ)
  for (const sd of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(120, 0.15, 0.07), railM); r.position.set(0, RAIL_TOP - 0.075, SZ + sd * RZ); r.castShadow = r.receiveShadow = true; g.add(r); const h = new THREE.Mesh(new THREE.BoxGeometry(120, 0.012, 0.06), headM); h.position.set(0, RAIL_TOP - 0.004, SZ + sd * RZ); g.add(h); }
  const nSl = 180, sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.2, 2.4), mat(0x5d6670), nSl), o = new THREE.Object3D();
  for (let i = 0; i < nSl; i++) { o.position.set(-60 + i * 0.66, 0.1, SZ); o.updateMatrix(); sl.setMatrixAt(i, o.matrix); } sl.receiveShadow = sl.castShadow = true; g.add(sl);
  // curved test track (radius RS) as instanced 0.25 m pieces so each rail can be tinted
  const nC = 260, a0 = -0.15 * Math.PI, a1 = 1.15 * Math.PI, da = (a1 - a0) / nC;
  const cr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.15, 0.07), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.4, metalness: 0.2 }), nC * 2);
  for (let i = 0; i < nC; i++) for (const sd of [-1, 1]) {
    const a = a0 + (i + 0.5) * da, rr = RS - sd * RZ; o.position.copy(PC(a, -sd * RZ, RAIL_TOP - 0.075)); o.rotation.set(0, yawC(a), 0); o.scale.set(rr * da * 1.03, 1, 1); o.updateMatrix();
    const j = 2 * i + (sd > 0 ? 1 : 0); cr.setMatrixAt(j, o.matrix); cr.setColorAt(j, new THREE.Color(0x9aa1a7));
  }
  cr.castShadow = true; g.add(cr);
  const nCS = 110, csl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.2, 2.4), mat(0x5d6670), nCS);
  for (let i = 0; i < nCS; i++) { const a = a0 + (i + 0.5) * (a1 - a0) / nCS; o.position.copy(PC(a, 0, 0.1)); o.rotation.set(0, yawC(a), 0); o.scale.set(1, 1, 1); o.updateMatrix(); csl.setMatrixAt(i, o.matrix); }
  csl.receiveShadow = true; g.add(csl);
  // skid streaks on the inner rail head (s3)
  const skid = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.006, 0.045), new THREE.MeshBasicMaterial({ color: 0x1a1d20 }), 90); g.add(skid);
  // contact dots (s5)
  const dots = [0, 1].map((i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: i ? 0x6fd3ff : 0xff8a3d })); g.add(d); return d; });
  K.stu = { g, cr, nC, a0, da, skid, dots };
  K.wsF = makeWheelset(0, STU); K.wsC = makeWheelset(KSTU, STU); S.add(K.wsF); S.add(K.wsC);
}
function curveTint(fn) { const { cr, nC, a0, da } = K.stu; for (let i = 0; i < nC; i++) for (const sd of [-1, 1]) cr.setColorAt(2 * i + (sd > 0 ? 1 : 0), _c.set(fn(a0 + (i + 0.5) * da, sd))); cr.instanceColor.needsUpdate = true; }

// ---------- setup ----------
export function setup(L) {
  window.__L = L; K = {};
  L.camera.near = 0.03; L.camera.far = 600; L.camera.updateProjectionMatrix();
  L.renderer.toneMapping = THREE.ACESFilmicToneMapping; L.renderer.toneMappingExposure = 1.05;
  const S = L.scene;
  // lights: tunnel set + studio set, toggled by mode()
  K.tl = {
    hemi: new THREE.HemisphereLight(0x7f93ab, 0x161a1e, 0.32),
    fill: new THREE.PointLight(0xcfdcff, 9, 30, 1.6),
    head: new THREE.PointLight(0xfff0d0, 38, 50, 1.6),
    spark: new THREE.PointLight(0xff8a30, 0, 10, 1.6),
    lampA: new THREE.PointLight(0xffd9a0, 18, 18, 1.5), lampB: new THREE.PointLight(0xffd9a0, 18, 18, 1.5),
  };
  Object.values(K.tl).forEach((l) => S.add(l));
  K.sl = { hemi: new THREE.HemisphereLight(0xf3f6fa, 0x8f8a80, 1.5), sun: new THREE.DirectionalLight(0xfff6e6, 2.3) };
  K.sl.sun.castShadow = true; K.sl.sun.shadow.mapSize.set(2048, 2048); Object.assign(K.sl.sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); K.sl.sun.shadow.bias = -0.0006;
  S.add(K.sl.hemi); S.add(K.sl.sun); S.add(K.sl.sun.target);
  L.renderer.shadowMap.enabled = true;
  const bg = (a, b) => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  K.bgT = bg('#05080c', '#0b1016'); K.bgS = bg('#c9d6e2', '#eef0ee');
  buildTunnel(L); K.train = buildTrain(L); buildStudio(L);
  K.sparks = new Sparks(S, 420); K.sparks2 = new Sparks(S, 160);
}
function mode(L, m) {
  const T = m === 'tunnel';
  L.scene.background = T ? K.bgT : K.bgS;
  L.scene.fog = T ? new THREE.Fog(0x0b1016, 18, 95) : new THREE.Fog(0xe8ecee, 60, 260);
  Object.values(K.tl).forEach((l) => (l.visible = T)); K.sl.hemi.visible = K.sl.sun.visible = !T;
  K.train.cars.forEach((c) => (c.visible = T)); K.train.bogies.forEach(({ b }) => (b.visible = T));
  K.wsF.visible = K.wsC.visible = false; K.sparks.hide(); K.sparks2.hide(); K.stu.dots.forEach((d) => (d.visible = false));
  hideSkid();
}
function hideSkid() { const o = new THREE.Object3D(); o.scale.set(0, 0, 0); o.updateMatrix(); for (let i = 0; i < 90; i++) K.stu.skid.setMatrixAt(i, o.matrix); K.stu.skid.instanceMatrix.needsUpdate = true; }
function cam(L, E, T, fov = 50, up = v3(0, 1, 0)) { L.camera.up.copy(up); L.look(E, T, fov); K.tl.fill.position.copy(E).add(v3(0, 0.6, 0)); }
function camPath(L, keys, t, up) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) a = keys[i]; if (keys[i][0] >= t) { b = keys[i]; break; } b = keys[i]; }
  const u = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 0;
  cam(L, a[1].clone().lerp(b[1], u), a[2].clone().lerp(b[2], u), lerp(a[3], b[3], u), up);
}
function studioSun(T) { K.sl.sun.target.position.copy(T); K.sl.sun.position.copy(T).add(v3(-14, 30, 18)); }

// ---------- tunnel action ----------
const V = 11;                                   // train speed in the bend (m/s)
const sF = (t, s0 = 20) => s0 + V * t;          // front of the train
function tunnelFrame(L, t, { s0 = 20, k = 0, sparks = true, heat = true, flick = 1, size = 1 } = {}) {
  const sf = sF(t, s0); placeTrain(sf, k);
  const csrc = (tb) => { const cs = contactS(sF(tb, s0)); return { p: P(cs, -0.712, RAIL_TOP - 0.025), fwd: tang(cs), side: outw(cs) }; };
  if (sparks) K.sparks.update(t, csrc, () => 1, { size, speed: 1.2 }); else K.sparks.hide();
  const cs = contactS(sf), cp = P(cs, -0.6, RAIL_TOP + 0.05);
  K.tl.spark.position.copy(cp); K.tl.spark.intensity = sparks ? (22 + 10 * Math.sin(t * 47) + 7 * Math.sin(t * 31)) * flick : 0;
  K.tl.head.position.copy(P(sf + 4, 0, 1.8));
  const ln = Math.round((sf - 4) / 9) * 9 + 4; K.tl.lampA.position.copy(P(ln - 9, -2.3, 2.2)); K.tl.lampB.position.copy(P(ln + 9, 2.3, 2.2));
  railHeat((s, sd) => (heat && sd < 0 && s < cs && s > cs - 14 ? 0.85 * (1 - (cs - s) / 14) : 0));
  return { sf, cs, cp };
}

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
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.7) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why are train wheels', 540, 250, 84, '#ffffff', a); L.text('CONES?', 540, 400, 156, COL.accent, a); }
function small(L, s, x, y, a, col = '#d6e4f0') { L.tag(s, x, y, 26, col, a, 'rgba(8,12,18,0.7)'); }
function trace(L, pts, col, a, lw = 7) {   // polyline of projected 3D points
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round';
  for (const [w, s] of [[lw + 6, 'rgba(8,12,18,0.8)'], [lw, col]]) { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); let st = false; for (const p3 of pts) { const p = L.project(p3); if (!p) continue; if (!st) { c.moveTo(p[0], p[1]); st = true; } else c.lineTo(p[0], p[1]); } c.stroke(); }
  c.restore();
}
function panel(L, x, y, w, h, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function meter(L, x, y, lvl, a, label) {   // vertical noise meter, lvl 0..1
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 50, y - 420, 100, 460, 20); c.fill();
  for (let i = 0; i < 12; i++) { const on = i / 12 < lvl; c.fillStyle = on ? (i > 8 ? '#ff4b3a' : i > 5 ? '#ffb43d' : '#5fe08a') : 'rgba(255,255,255,0.12)'; c.fillRect(x - 32, y - 20 - i * 33, 64, 26); }
  c.restore(); L.tag(label, x, y + 90, 30, '#ffffff', a);
}


// (ep07) 2D cut-through of BOTH wheels sitting on their rails, seen end-on (screen right = outside of the bend).
// shift px moves the wheelset outward; each tread is sloped, so the contact point slides and the axle tilts:
// outer wheel touches nearer its flange (bigger radius), inner wheel further out (smaller radius). Exaggerated, labelled.
function wheelPair(L, shift, a, showR = 0) {
  if (a <= 0) return; const c = L.ctx; panel(L, 70, 400, 940, 620, a); c.save(); c.globalAlpha = a; c.fillStyle = '#1a2430'; c.beginPath(); c.roundRect(70, 400, 940, 620, 24); c.fill();
  const RT = 860, R = 230, m = 0.6, u0 = 80;
  c.fillStyle = '#7d848b'; for (const rx of [300, 780]) { c.fillRect(rx - 22, RT, 44, 52); c.fillRect(rx - 10, RT + 50, 20, 6); }
  const wheel = (side) => {   // side +1 = outer (right), -1 = inner (left)
    const xFB = 540 + side * 160 + shift, uc = side * (side > 0 ? 780 - xFB : xFB - 300) * side;
    const rc = R + (u0 - uc) * m, yAx = RT - rc;
    const X = (u) => xFB + side * u, Y = (u) => yAx + R + (u0 - u) * m;
    c.beginPath(); c.moveTo(X(0), yAx - 30); c.lineTo(X(0), Y(16) + 34); c.lineTo(X(16), Y(16) + 34); c.lineTo(X(26), Y(26)); c.lineTo(X(150), Y(150)); c.lineTo(X(150), yAx - 30); c.closePath();
    c.fillStyle = '#9aa2a9'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1b232c'; c.stroke();
    return { x: X(uc), yAx, hub: X(75), rc };
  };
  const o = wheel(1), i = wheel(-1);
  c.strokeStyle = '#5c646c'; c.lineWidth = 22; c.beginPath(); c.moveTo(i.hub, i.yAx); c.lineTo(o.hub, o.yAx); c.stroke();
  c.restore();
  if (showR > 0) {
    c.save(); c.globalAlpha = a * showR; c.setLineDash([14, 10]); c.lineWidth = 8;
    [[o, COL.accent], [i, COL.cyan]].forEach(([w, col]) => { c.strokeStyle = col; c.beginPath(); c.moveTo(w.x, w.yAx); c.lineTo(w.x, RT); c.stroke(); });
    c.restore();
  }
  for (const [w, col] of [[o, '#ff8a3d'], [i, '#6fd3ff']]) { c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(w.x, RT, 13, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#10161e'; c.stroke(); c.restore(); }
  return { o, i };
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: inside the tunnel, a flat-wheeled train grinds round the bend toward us, sparks at the outer wheel
    mode(L, 'tunnel'); const { sf, cs } = tunnelFrame(L, t, { s0: 20, size: 3.2 });
    const gap = lerp(8.5, 6.5, seg(t, 0, T));
    const E = P(sf + gap, -1.95, 1.15), Tg = P(cs - 0.6, -0.35, 0.95);
    cam(L, E, Tg, 50);
    return (L) => {
      title(L);
      glow(L, P(cs, -0.712, RAIL_TOP), 230, 0.9 + 0.1 * Math.sin(t * 40));
      const p = L.project(P(cs, -0.75, RAIL_TOP));
      if (p) { const a = seg(t, 0.15, 0.4); L.arrow(clamp(p[0] - 260, 120, 900), p[1] - 330, p[0] - 40, p[1] - 60, COL.accent, a); L.tag('FLAT WHEELS', clamp(p[0] - 260, 200, 880), p[1] - 370, 44, COL.accent, a); }
      small(L, 'EFFECT EXAGGERATED', 540, 1360, seg(t, 0.1, 0.3));
    };
  },
  s1(L, t, T) {  // macro under the train: the flange grinding the outer rail, heat trail, GRIND / SLIP / SCREAM, then WHY?
    mode(L, 'tunnel'); const t0 = 3.0; const { sf, cs } = tunnelFrame(L, t0 + t, { s0: 20 });
    const sb = sf - 8 + 5.5;   // front bogie centre
    const e1 = L.P('s1', 1, 0);
    if (t < e1) { const E = P(sb + 2.6, -0.05, 0.6), Tg = P(sb + 1.15, -0.74, 0.34); cam(L, E.lerp(P(sb + 2.3, -0.15, 0.55), seg(t, 0, e1)), Tg, 50); }
    else { const k = seg(t, e1, T); cam(L, P(sb + lerp(2.3, 3.2, k), lerp(-0.15, 0.35, k), lerp(0.55, 0.75, k)), P(sb + 1.1, -0.72, 0.36), lerp(50, 56, k)); }
    return (L) => {
      glow(L, P(cs, -0.712, RAIL_TOP), 190, 0.85 + 0.15 * Math.sin(t * 37));
      const bl = [[1, 'GRIND!', 300, 560], [2, 'SLIP!', 760, 640], [3, 'SCREAM!', 540, 480]];
      bl.forEach(([i, s, x, y]) => pop(L, s, x, y, L.P('s1', i, 0), t, i === 3 ? COL.accent : '#ffd23f', i === 3 ? 110 : 92, 1.1));
      const p = L.project(P(cs, -0.72, RAIL_TOP)); if (p && t < e1) L.tag('FLANGE ON THE RAIL', clamp(p[0], 300, 780), clamp(p[1] + 170, 700, 1250), 38, '#ffffff', seg(t, 0.2, 0.5));
      L.stamp('WHY?', 540, 960, COL.accent, seg(t, T - 0.55, T - 0.35), 140);
    };
  },
  s2(L, t, T) {  // studio: one solid axle, both wheels turn together (synced markers)
    mode(L, 'studio'); const ws = K.wsF; ws.visible = true; setTaper(ws, 0);
    const x = -4 + 1.2 * t; wheelsetPose(ws, v3(x, 0, SZ), 0, 0, x);
    const glowA = seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.7)); ws.userData.axleM.color.set(0x5c646c).lerp(new THREE.Color(0xff8a3d), glowA); ws.userData.axleM.emissive = new THREE.Color(0xff6a10).multiplyScalar(glowA * 0.5);
    const Tg = v3(x, 0.8, SZ); studioSun(Tg);
    { const u = seg(t, 0, T); cam(L, v3(x + lerp(3.2, 2.4, u), lerp(1.6, 1.25, u), SZ + lerp(3.4, 2.9, u)), Tg, 40); }
    return (L) => {
      L.stamp('THE PROBLEM', 540, 330, '#d6e4f0', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s2', 1, 0) - 0.2, L.P('s2', 1, 0))), 70);
      const pa = L.project(v3(x, RAIL_TOP + R0, SZ));
      if (pa) { const a = seg(t, L.P('s2', 1, 0.3), L.P('s2', 1, 0.6)); L.arrow(pa[0] + 120, pa[1] - 330, pa[0] + 10, pa[1] - 60, COL.accent, a); L.tag('ONE SOLID AXLE', 540, pa[1] - 380, 52, COL.accent, a); }
      L.stamp('MUST TURN TOGETHER', 540, 1230, '#6fd3ff', seg(t, L.P('s2', 2, 0.2), L.P('s2', 2, 0.5)), 58);
      for (const sd of [1, -1]) { const p = L.project(v3(x, RAIL_TOP + R0 + 0.62, SZ + sd * 0.75)); if (p) { const a = seg(t, L.P('s2', 2, 0.2), L.P('s2', 2, 0.5)); const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#6fd3ff'; c.lineWidth = 9; c.beginPath(); c.arc(p[0], p[1], 46, Math.PI * 1.1 + t * 2, Math.PI * 2.6 + t * 2); c.stroke(); c.restore(); } }
    };
  },
  s3(L, t, T) {  // top-down: outer rail longer; flat wheelset crabs round, skids on the inner rail, grinds the outer
    mode(L, 'studio'); const t2 = L.P('s3', 2, 0);
    const lenA = seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.8));
    curveTint((a, sd) => (sd < 0 ? new THREE.Color(0x9aa1a7).lerp(new THREE.Color(0xff8a3d), lenA).getHex() : new THREE.Color(0x9aa1a7).lerp(new THREE.Color(0x6fd3ff), lenA).getHex()));
    const ws = K.wsF; const aNow = 0.05 * Math.PI + Math.max(0, t - t2 + 0.6) * 0.55;
    ws.visible = t > t2 - 0.6; setTaper(ws, 0);
    if (ws.visible) {
      const d = -0.07, yaw = yawC(aNow) + 0.1; wheelsetPose(ws, PC(aNow), yaw, d, aNow * RS);
      // skid streaks on the inner rail behind it, sparks at the outer flange
      const o = new THREE.Object3D(); const aS = 0.05 * Math.PI;
      for (let i = 0; i < 90; i++) { const a = aS + i * 0.012; if (a > aNow - 0.02 || i % 3 === 2) { o.scale.set(0, 0, 0); } else { o.position.copy(PC(a, RZ, RAIL_TOP + 0.004)); o.rotation.set(0, yawC(a), 0); o.scale.set(0.09, 1, 1); } o.updateMatrix(); K.stu.skid.setMatrixAt(i, o.matrix); }
      K.stu.skid.instanceMatrix.needsUpdate = true;
      const src = (tb) => { const ab = 0.05 * Math.PI + Math.max(0, tb - t2 + 0.6) * 0.55; return { p: PC(ab + 0.012, -RZ + 0.05, RAIL_TOP - 0.02), fwd: v3(-Math.sin(ab), 0, Math.cos(ab)), side: v3(Math.cos(ab), 0, Math.sin(ab)) }; };
      K.sparks2.update(t, src, (tb) => (tb > t2 - 0.4 ? 0.8 : 0), { speed: 0.7 });
    }
    const C = CS.clone(); studioSun(C);
    if (t < t2 - 0.6) camPath(L, [[0, v3(C.x, 44, C.z + 3), v3(C.x, 0, C.z + 3), 50], [t2 - 0.6, v3(C.x, 41, C.z + 3), v3(C.x, 0, C.z + 3), 50]], t, v3(0, 0, 1));
    else { const wp = PC(aNow); const E = PC(aNow - 0.35, -3.5, 3.6); cam(L, E, v3(wp.x, 0.4, wp.z), 46); }
    return (L) => {
      if (t < t2 - 0.6) {
        const arc = (d) => { const p = []; for (let a = -0.15 * Math.PI; a <= 1.15 * Math.PI; a += 0.04) p.push(PC(a, d, RAIL_TOP)); return p; };
        trace(L, arc(-RZ), COL.accent, lenA, 10); trace(L, arc(RZ), COL.cyan, seg(t, L.P('s3', 1, 0.4), L.P('s3', 1, 0.9)), 10);
        const po = L.project(PC(0.5 * Math.PI, -RZ - 1.2, 0)), pi = L.project(PC(0.5 * Math.PI, RZ + 2.2, 0));
        if (po) L.tag('OUTER RAIL: LONGER', 540, po[1] - 30, 46, COL.accent, lenA);
        if (pi) L.tag('INNER RAIL: SHORTER', 540, pi[1] + 40, 40, COL.cyan, seg(t, L.P('s3', 1, 0.4), L.P('s3', 1, 0.9)));
      } else {
        pop(L, 'SKID!', 300, 560, L.P('s3', 2, 0.3), t, '#ffd23f', 92, 1.0); pop(L, 'GRIND!', 760, 660, L.P('s3', 3, 0.3), t, COL.accent, 92, 1.2);
        L.tag('FLAT WHEELS', 540, 330, 44, COL.accent, 1);
      }
    };
  },
  s4(L, t, T) {  // end-on telephoto: the flat wheelset morphs into cones; slope 1 in 20 (exaggerated)
    mode(L, 'studio'); const ws = K.wsC; ws.visible = true;
    const k = KSTU * seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.8)); setTaper(ws, k); wheelsetPose(ws, v3(0, 0, SZ), 0, 0, t * 0.6);
    const Tg = v3(0, 0.62, SZ); studioSun(Tg);
    camPath(L, [[0, v3(14, 0.95, SZ + 0.5), Tg, 17.5], [T, v3(14, 0.8, SZ), Tg, 16.8]], t);
    return (L) => {
      L.stamp('THE FIX: CONES!', 540, 320, '#6fd3ff', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)), 76);
      const a = seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.3));
      // (ep07) 2D cut-through of one wheel: the flat tread morphs into a slope as the 3D wheels do (drawn exaggerated)
      const pa = seg(t, 0.1, 0.35);
      if (pa > 0) {
        const c = L.ctx, m = k / KSTU; panel(L, 140, 420, 800, 400, pa); c.save(); c.globalAlpha = pa;
        const prof = [[250, 790], [250, 470], [292, 468], [312, 520], [340, 548], [840, 548 + 120 * m], [840, 790]];
        c.beginPath(); prof.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
        c.fillStyle = '#9aa2a9'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#1b232c'; c.stroke();
        c.fillStyle = '#5c646c'; c.fillRect(250, 760, 590, 30);
        c.restore();
        L.text('FLANGE', 270, 455, 34, '#ffffff', pa, 'left', 'JetBrains Mono', 6); L.text('TREAD', 590, 690, 40, '#1b232c', pa, 'center', 'JetBrains Mono', 0);
        L.text('WHEEL, CUT THROUGH', 540, 810, 28, '#d6e4f0', pa, 'center', 'JetBrains Mono', 6);
        if (a > 0) { c.save(); c.globalAlpha = a; c.strokeStyle = COL.accent; c.lineWidth = 9; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(330, 548 - 120 * m * 0.02 - 2); c.lineTo(900, 548 + 120 * m * 1.12); c.stroke(); c.restore(); L.tag('SLOPE', 780, 560, 42, COL.accent, a); }
      }
      L.stamp('ABOUT 1 IN 20', 540, 1210, '#ffd23f', seg(t, L.P('s4', 2, 0.3), L.P('s4', 2, 0.6)), 74);
      small(L, 'SLOPE EXAGGERATED', 540, 1310, a);
    };
  },
  s5(L, t, T) {  // end-on: axle drifts outward, contact points move; circles inset; then top-down: it steers itself round the bend
    mode(L, 'studio'); const ws = K.wsC; ws.visible = true; setTaper(ws, KSTU);
    const t6 = L.P('s5', 6, 0);
    if (t < t6) {
      const d = -0.075 * seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.9));
      const { rp, rm } = wheelsetPose(ws, v3(0, 0, SZ), 0, d, t * 0.6);
      const Tg = v3(0, 0.66, SZ); studioSun(Tg); cam(L, v3(14, 0.8, SZ), Tg, 16.8);
      // contact dots: outer wheel (-z, screen right), inner wheel (+z)
      K.stu.dots.forEach((dot, i) => { dot.visible = t > L.P('s5', 2, 0); const sd = i ? 1 : -1; dot.position.set(0.25, RAIL_TOP + 0.005, SZ + sd * RZ); });
      return (L) => {
        const a1 = seg(t, L.P('s5', 0, 0), L.P('s5', 0, 0.5));
        L.tag('OUTSIDE OF THE BEND →', 540, 330, 46, '#ffffff', a1 * (1 - seg(t, L.P('s5', 4, 0) - 0.2, L.P('s5', 4, 0))));
        const dA = seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s5', 4, 0) - 0.25, L.P('s5', 4, 0)));
        const sh = 40 * seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.9));
        wheelPair(L, sh, dA, seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.4)));
        { const a = seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.3)) * dA; L.arrow(430, 450, 650, 450, COL.cyan, a, 12); L.tag('AXLE DRIFTS OUT', 540, 520, 40, COL.cyan, a * (1 - seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.2)))); }
        { const a = seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.3)) * dA; L.text('FAT PART', 780, 965, 44, COL.accent, a); L.text('= BIG CIRCLE', 780, 1000, 30, '#ffffff', a, 'center', 'JetBrains Mono', 5); }
        { const a = seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.3)) * dA; L.text('THIN PART', 300, 965, 44, COL.cyan, a); L.text('= SMALL CIRCLE', 300, 1000, 30, '#ffffff', a, 'center', 'JetBrains Mono', 5); }
        // inset: one turn of each wheel (sizes exaggerated)
        const b = seg(t, L.P('s5', 4, 0), L.P('s5', 4, 0.3));
        if (b > 0) {
          panel(L, 70, 300, 940, 560, b);
          const c = L.ctx; c.save(); c.globalAlpha = b; const rot = t * 3;
          [[300, 150, COL.cyan, 'INNER: SMALL'], [740, 205, COL.accent, 'OUTER: BIG']].forEach(([x, r, col, lab]) => {
            c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.arc(x, 560, r * 0.7, 0, 7); c.stroke();
            c.beginPath(); c.moveTo(x, 560); c.lineTo(x + Math.cos(rot) * r * 0.7, 560 + Math.sin(rot) * r * 0.7); c.stroke();
          });
          c.restore();
          L.text('INNER: SMALL', 300, 395, 40, COL.cyan, b); L.text('OUTER: BIG', 740, 395, 40, COL.accent, b);
          const f = seg(t, L.P('s5', 5, 0), L.P('s5', 5, 0.8));
          L.arrow(150, 790, 150 + 300 * f, 790, COL.cyan, f > 0 ? 1 : 0, 10); L.arrow(560, 790, 560 + 400 * f, 790, COL.accent, f > 0 ? 1 : 0, 10);
          L.tag('FURTHER PER TURN', 540, 1000, 46, '#ffd23f', seg(t, L.P('s5', 5, 0.3), L.P('s5', 5, 0.7)));
        }
        small(L, 'SCHEMATIC · EXAGGERATED', 540, 1290, a1);
      };
    }
    // it steers itself: chase cam over the cone wheelset rolling round the studio curve, aligned, no sparks
    curveTint(() => 0x9aa1a7);
    const aNow = 0.1 * Math.PI + (t - t6) * 0.6; wheelsetPose(ws, PC(aNow), yawC(aNow), -0.06, aNow * RS);
    const wp = PC(aNow); studioSun(wp); cam(L, PC(aNow - 0.4, -2.8, 3.2), v3(wp.x, 0.5, wp.z), 46);
    return (L) => { L.stamp('IT STEERS ITSELF!', 540, 340, '#5fe08a', seg(t, t6, t6 + 0.25), 76); mark(L, 540, 1150, true, seg(t, t6 + 0.2, t6 + 0.4), 1.6); };
  },
  s6(L, t, T) {  // straight track from above: it rolls back to the middle (trace), then the flange gap
    mode(L, 'studio'); const ws = K.wsC; ws.visible = true; setTaper(ws, KSTU);
    const t2 = L.P('s6', 2, 0);
    const dAt = (x) => { const u = x + 7; return u < 0 ? 0.075 : 0.075 * Math.exp(-u / 6) * Math.cos(u * 2 * Math.PI / 6); };
    const x = -9 + 2.6 * t; wheelsetPose(ws, v3(x, 0, SZ), Math.atan2(-(dAt(x + 0.05) - dAt(x - 0.05)) / 0.1, 1), dAt(x), x);
    studioSun(v3(x, 0, SZ));
    if (t < t2) cam(L, v3(x - 2.0, 8.0, SZ), v3(x - 2.0, 0, SZ), 46, v3(1, 0, 0));
    else cam(L, v3(x + 1.6, 0.72, SZ - 0.7), v3(x, 0.38, SZ - 0.72), 34);
    return (L) => {
      if (t < t2) {
        const pts = []; for (let xx = -12; xx <= x; xx += 0.1) pts.push(v3(xx, RAIL_TOP + 0.02, SZ + dAt(xx) * 3));
        trace(L, pts, COL.cyan, seg(t, 0.1, 0.4), 8);
        L.stamp('BACK TO THE MIDDLE', 540, 1180, '#6fd3ff', seg(t, L.P('s6', 1, 0.2), L.P('s6', 1, 0.5)), 64);
        L.tag('ON THE STRAIGHT', 540, 330, 44, '#ffffff', seg(t, 0, 0.3));
      } else {
        const p = L.project(v3(x, RAIL_TOP - 0.05, SZ - 0.68)); if (p) { glow(L, v3(x, RAIL_TOP - 0.05, SZ - 0.68), 110, 0.8, '111,211,255'); L.arrow(p[0] + 220, p[1] - 260, p[0] + 20, p[1] - 30, COL.cyan, seg(t, t2, t2 + 0.3)); }
        L.stamp('FLANGES TOUCH FAR LESS', 540, 360, '#5fe08a', seg(t, t2 + 0.1, t2 + 0.35), 58);
        L.tag('GAP', p ? clamp(p[0] + 240, 200, 880) : 700, p ? p[1] - 290 : 800, 46, COL.cyan, seg(t, t2, t2 + 0.3));
      }
      small(L, 'SCHEMATIC · EXAGGERATED', 540, 1290, 1);
    };
  },
  s7(L, t, T) {  // it's real: a metro in a tunnel bend squeals; BART card; 2016 taper; meter halves
    mode(L, 'tunnel'); const { sf, cs } = tunnelFrame(L, t, { s0: -10, sparks: false, heat: false });
    const k = seg(t, L.P('s7', 5, 0), L.P('s7', 5, 0.6)) * KREAL; placeTrain(sf, k);
    { const u = seg(t, 0, T); cam(L, P(sf + lerp(9, 12, u), 1.25, lerp(2.6, 3.2, u)), P(sf - 6, 0, 1.6), 54); }
    return (L) => {
      const off = 1 - seg(t, L.P('s7', 4, 0) - 0.2, L.P('s7', 4, 0));
      L.stamp("IT'S REAL", 540, 300, COL.accent, seg(t, 0.05, 0.25) * off, 72);
      const a = seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.25)) * off;
      panel(L, 110, 390, 860, 220, a); L.text('SAN FRANCISCO · BART', 540, 480, 58, '#ffffff', a); L.text('CYLINDER WHEELS', 540, 560, 42, COL.cyan, seg(t, L.P('s7', 1, 0.5), L.P('s7', 1, 0.8)) * off, 'center', 'JetBrains Mono', 6);
      const loud = seg(t, L.P('s7', 2, 0), L.P('s7', 3, 0.3)) * (1 - 0.5 * seg(t, L.P('s7', 6, 0), L.P('s7', 6, 0.8)));
      meter(L, 160, 1220, loud * (0.92 + 0.08 * Math.sin(t * 30)), seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)), 'NOISE');
      pop(L, 'SQUEAL!', 640, 760, L.P('s7', 3, 0), t, '#ffd23f', 110, 1.4);
      const b = seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.3));
      L.stamp('2016', 540, 420, '#d6e4f0', b, 90);
      L.tag('SLIGHT TAPER', 540, 560, 50, '#6fd3ff', seg(t, L.P('s7', 5, 0.2), L.P('s7', 5, 0.5)));
      L.stamp('COULD BE UP TO 50% QUIETER', 540, 720, '#5fe08a', seg(t, L.P('s7', 6, 0.2), L.P('s7', 6, 0.5)), 52);
    };
  },
  s8(L, t, T) {  // hunting: too fast, the cone wheelset snakes side to side, growing, flange slams, CAN DERAIL
    mode(L, 'studio'); const ws = K.wsC; ws.visible = true; setTaper(ws, KSTU);
    const t2 = L.P('s8', 2, 0), vx = (tt) => (tt < t2 ? 2 : 2 + 7 * seg(tt, t2, t2 + 1.2)) ;
    const xAt = (tt) => { let x = -40, d = 0.05; for (let u = 0; u < tt; u += d) x += vx(u) * d; return x; };
    const ampAt = (x) => clamp(0.012 + 0.075 * seg(x, -26, 6));
    const dAt = (x) => ampAt(x) * Math.sin(x * 2 * Math.PI / 6.5) * (x > -32 ? 1 : 0.3);
    const x = xAt(t), hitT = L.P('s8', 6, 0);
    wheelsetPose(ws, v3(x, 0, SZ), Math.atan2(-4 * (dAt(x + 0.05) - dAt(x - 0.05)) / 0.1, 1), dAt(x), x);
    studioSun(v3(x, 0, SZ));
    cam(L, v3(x - 3.2, 4.6, SZ + 0.01), v3(x + 0.6, 0.2, SZ), 46);
    const src = (tb) => { const xb = xAt(tb), sd = Math.sign(dAt(xb)) || 1; return { p: v3(xb + 0.1, RAIL_TOP - 0.02, SZ + sd * 0.64), fwd: v3(1, 0, 0), side: v3(0, 0, sd) }; };
    K.sparks2.update(t, src, (tb) => (tb > hitT - 0.1 && Math.abs(dAt(xAt(tb))) > 0.07 ? 1 : 0), { speed: 1 });
    return (L) => {
      L.stamp('BUT WAIT…', 540, 330, '#d6e4f0', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))), 72);
      L.tag('A DARK SIDE', 540, 450, 44, COL.accent, seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0))));
      L.tag('TOO FAST', 540, 330, 54, '#ffd23f', seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.3)) * (1 - seg(t, L.P('s8', 4, 0) - 0.2, L.P('s8', 4, 0))));
      const pts = []; for (let xx = x - 26; xx <= x; xx += 0.1) pts.push(v3(xx, RAIL_TOP + 0.02, SZ + dAt(xx) * 6));
      trace(L, pts, '#ff6a3d', seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.3)), 8);
      L.stamp('HUNTING', 540, 330, COL.accent, seg(t, L.P('s8', 4, 0), L.P('s8', 4, 0.25)), 96);
      L.stamp('CAN DERAIL A TRAIN', 540, 1180, '#ff4b3a', seg(t, L.P('s8', 6, 0), L.P('s8', 6, 0.3)), 66);
      small(L, 'SWING EXAGGERATED', 540, 1290, seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.3)));
    };
  },
  s9(L, t, T) {  // callback: the sparks again (✗), then the same bend with cones, quiet (✓); slogan
    mode(L, 'tunnel'); const t2 = L.P('s9', 2, 0);
    const cone = t >= t2 - 0.15;
    const { sf, cs } = tunnelFrame(L, t, { s0: cone ? 95 : 20, k: cone ? KREAL : 0, sparks: !cone, heat: !cone, size: 3.2 });
    if (!cone) { cam(L, P(sf + 7, -1.95, 1.15), P(cs - 0.6, -0.35, 0.95), 50); }
    else { const u = seg(t, t2, T); cam(L, P(sf + lerp(7, 13, u), lerp(-1.95, 0.2, u), lerp(1.15, 2.4, u)), P(sf - 3, -0.2, lerp(0.95, 1.8, u)), 54); }
    return (L) => {
      if (!cone) {
        glow(L, P(cs, -0.712, RAIL_TOP), 170, 0.9);
        L.text('REMEMBER THIS?', 540, 330, 84, COL.accent, seg(t, 0, 0.2)); mark(L, 540, 1100, false, seg(t, L.P('s9', 1, 0), L.P('s9', 1, 0.2)), 2);
        L.tag('FLAT: FIGHTS THE BEND', 540, 1270, 42, '#ff4b3a', seg(t, L.P('s9', 1, 0.2), L.P('s9', 1, 0.5)));
      } else {
        mark(L, 540, 1100, true, seg(t, t2, t2 + 0.2) * (1 - seg(t, L.P('s9', 3, 0.3), L.P('s9', 3, 0.5))), 2);
        L.tag('CONES: STEER THROUGH', 540, 1270, 42, '#5fe08a', seg(t, t2 + 0.1, t2 + 0.4) * (1 - seg(t, L.P('s9', 3, 0.3), L.P('s9', 3, 0.5))));
        L.stamp('BUILT LIKE THAT', 540, 380, COL.accent, seg(t, L.P('s9', 3, 0.45), L.P('s9', 3, 0.75)), 84);
      }
    };
  },
  s10(L, t, T) {  // question + next: the train glides away round the bend, tail lights
    mode(L, 'tunnel'); tunnelFrame(L, t, { s0: 140, k: KREAL, sparks: false, heat: false });
    cam(L, P(82 + 8 * t, 0.3, 1.7), P(100 + 8 * t, -0.6, 1.9), 54);
    return (L) => {
      L.stamp('BUILT LIKE THAT', 540, 300, COL.accent, seg(t, 0, 0.3), 56);
      L.text('Which train', 540, 560, 84, '#ffffff', seg(t, 0.05, 0.3)); L.text('SCREECHES', 540, 690, 120, COL.accent, seg(t, 0.15, 0.4)); L.text('worst near you?', 540, 800, 76, '#ffffff', seg(t, 0.25, 0.5));
      L.tag('💬 COMMENT BELOW', 540, 1000, 50, '#ffffff', seg(t, L.P('s10', 1, 0), L.P('s10', 1, 0.4)) * (0.92 + 0.08 * Math.sin(t * 6)));
      L.tag('NEXT: WHY TYRES HAVE GROOVES', 540, 1180, 40, COL.accent, seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.4)));
    };
  },
};
