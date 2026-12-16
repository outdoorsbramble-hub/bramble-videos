// ep04 low-poly: Why do train tracks have gaps? — thermal expansion, sun kinks, welded + stressed rail, bridge joints.
// New for this episode: dry summer farmland (world.js Fields), a railway kit (rails/sleepers/ballast as instanced meshes that
// follow a buckle shape), a freight train that derails by following ONE derail curve (cars can't clip into each other),
// dust puffs, a "heat-vision" rail tint and an on-screen thermometer as the recurring device.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields, Clouds, Gulls, Debris, Dust, mountains, car1940, mat } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 'q', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.12, tail: 0.3,
  extra: { h: 0.35, s2: 0.2, s8: 1.2 },
  hot: ['rail', 'bending', 'heat', 'gaps', 'new', 'grows', 'hot', '12', 'millimetres', '20', 'hotter', 'gap', 'clickety-clack', 'close',
        'sideways', 'sun', 'kink', 'real', 'buckled', 'derailed', '60', 'no', 'welded', 'buckle', 'stretch', 'clamp', '27', 'pulls', 'pushes',
        'sleepers', 'stones', 'white', 'cooler', 'bridges', 'teeth', 'slide', 'bent', 'stretch,', 'reason', 'yes', 'comments', 'can\'t'],
  sfx: (L) => {   // [scene, seconds into scene, kind, gain] -> engine/lowpoly/mix_lowpoly.py
    const s = [['h', 0.05, 'horn', 0.5], ['h', 1.3, 'screech', 0.55], ['h', 1.32, 'crash', 0.9], ['h', 2.0, 'crash', 0.6], ['h', 2.7, 'thud', 0.4],
      ['s2', L.P('s2', 6, 0.3), 'creak', 0.4], ['s2', L.P('s2', 7, 0), 'thud', 0.5], ['s3', 0.1, 'thud', 0.35],
      ['s4', L.P('s4', 1, 0.1), 'fizz', 0.35], ['s4', L.P('s4', 4, 0.2), 'clank', 0.5], ['s4', L.P('s4', 4, 0.5), 'clank', 0.4],
      ['s7', 0.05, 'thud', 0.35], ['s7', L.P('s7', 4, 0.45), 'thud', 0.5]];
    for (const [k, t] of CLACKS) s.push([k, t, 'clack', 0.45]);
    return s;
  },
};
export const SRC = [['h', 0, 'SOURCES: Network Rail · Practical Engineering'], ['s1', 1, 'SOURCES: OpenStax Physics · Practical Engineering'],
  ['s1', 3, 'SOURCES: Network Rail · ITV News'], ['s2', 0, 'SOURCES: Wikipedia (Rail joint) · Practical Engineering'],
  ['s2', 4, 'SOURCES: Wikipedia (Rail stressing) · Network Rail'], ['s3', 1, 'SOURCES: NTSB · Associated Press'],
  ['s4', 0, 'SOURCES: Wikipedia (Rail joint) · Practical Engineering'], ['s4', 3, 'SOURCES: Wikipedia (Rail stressing) · Practical Eng.'],
  ['s4', 5, 'SOURCES: Network Rail · Met Office · ITV News'], ['s5', 4, 'SOURCES: Network Rail · Practical Engineering'],
  ['s5', 5, 'SOURCES: Network Rail · ITV News'], ['s6', 0, 'SOURCES: Wikipedia (Expansion joint) · TxDOT · OpenStax']];
const CLACKS = [];   // filled in setup (wheel-over-joint times in s2 and s8)

// ---------- railway kit ----------
const RAIL_Y = 0.73, HG = 0.75, XMIN = -520, XMAX = 520, ZB = -70;   // ZB: the old jointed line, parallel to the main line
const KHALF = 12, XD = -3;                                            // buckle spans x = -12..12, derail starts at x = -3
let R = null, TR = null, WD = null, BR = null, JB = null;
const kinkZ = (x, A) => { const u = (x + KHALF) / (2 * KHALF); return u <= 0 || u >= 1 ? 0 : -A * Math.sin(Math.PI * u) ** 2 * (1 + 0.25 * Math.sin(2 * Math.PI * u)); };
const kinkSlope = (x, A) => (kinkZ(x + 0.05, A) - kinkZ(x - 0.05, A)) / 0.1;

function buildTrack(L) {
  const S = L.scene, nR = (XMAX - XMIN), nS = Math.floor((XMAX - XMIN) / 0.65);
  const ballastShape = new THREE.Shape(); ballastShape.moveTo(-3.1, 0); ballastShape.lineTo(-2.0, 0.35); ballastShape.lineTo(2.0, 0.35); ballastShape.lineTo(3.1, 0); ballastShape.lineTo(-3.1, 0);
  const mkBallast = (z) => { const g = new THREE.ExtrudeGeometry(ballastShape, { depth: XMAX - XMIN, bevelEnabled: false }); g.rotateY(Math.PI / 2); const m = new THREE.Mesh(g, L.mat(0x8f887c)); m.position.set(XMIN, 0, z); m.receiveShadow = true; S.add(m); return m; };
  mkBallast(0); mkBallast(ZB);
  const stoneG = new THREE.IcosahedronGeometry(0.16, 0), nSt = 5000; const stones = new THREE.InstancedMesh(stoneG, L.mat(0xa39b8d), nSt);
  const m4 = new THREE.Matrix4(); let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < nSt; i++) {
    const z0 = i % 2 ? 0 : ZB, x = XMIN + rnd() * (XMAX - XMIN), side = rnd() > 0.5 ? 1 : -1, w = 1.9 + rnd() * 1.1;
    m4.compose(v3(x, 0.35 - (w - 2.0) * 0.3 + 0.05, z0 + side * w), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, 0)), v3(1, 0.7 + rnd() * 0.6, 1).multiplyScalar(0.6 + rnd() * 0.8));
    stones.setMatrixAt(i, m4);
  }
  stones.receiveShadow = true; S.add(stones);
  // main (welded) line: rails in 1 m instanced pieces that follow the buckle; sleepers move with them
  const railG = new THREE.BoxGeometry(1.02, 0.18, 0.09), railM = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.45, metalness: 0.15 });   // low metalness: no env map, so metallic rails rendered near-black
  const rails = new THREE.InstancedMesh(railG, railM, nR * 2); rails.castShadow = true; S.add(rails);
  const slG = new THREE.BoxGeometry(0.26, 0.2, 2.6), sleepers = new THREE.InstancedMesh(slG, new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.9 }), nS);
  sleepers.receiveShadow = true; sleepers.castShadow = true; S.add(sleepers);
  for (let i = 0; i < nS; i++) sleepers.setColorAt(i, new THREE.Color(0xb7b2a6));
  const clipG = new THREE.BoxGeometry(0.22, 0.12, 0.16), nC = 4 * 130; const clips = new THREE.InstancedMesh(clipG, L.mat(0x2c3a46), nC); S.add(clips);
  // poles along the line
  for (let x = XMIN + 20; x < XMAX; x += 45) {
    const p = L.box(0.25, 7, 0.25, 0x6b5035); p.position.set(x, 3.5, 6.5); S.add(p); const cb = L.box(0.15, 0.15, 1.6, 0x6b5035); cb.position.set(x, 6.6, 6.5); S.add(cb);
  }
  // the old jointed line: separate 18 m rails with gaps + fishplates
  const jr = [];
  for (let x = XMIN; x < XMAX; x += 18) for (const sd of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(1, 0.18, 0.09), railM.clone()); r.material.color.set(0x9a9ea2); r.castShadow = true; r.userData = { x0: x, sd }; S.add(r); jr.push(r);
    for (const fz of [-0.07, 0.07]) { const fp = L.box(0.7, 0.11, 0.03, 0x4c4f52); fp.position.set(x, 0.62, ZB + sd * HG + fz); S.add(fp); }
  }
  const jsl = new THREE.InstancedMesh(slG, L.mat(0x6e5540), nS);
  for (let i = 0; i < nS; i++) { m4.makeTranslation(XMIN + i * 0.65 + 0.2, 0.45, ZB); jsl.setMatrixAt(i, m4); } jsl.receiveShadow = true; S.add(jsl);
  return { rails, sleepers, clips, nR, nS, jr };
}
// per-frame rail state. opts: A (buckle), heat(x) 0..1, white(x) 0..1, blue 0..1, clipsOn 0..1, glowSleepers 0..1
const _c = new THREE.Color(), STEEL = new THREE.Color(0x80858a), HOT = new THREE.Color(0xff6a1f), WHITE = new THREE.Color(0xffffff), BLUE = new THREE.Color(0x5ab4ff), CYAN = new THREE.Color(0x7fe3ff), SLP = new THREE.Color(0xb7b2a6);
function trackUpdate({ A = 0, heat = () => 0, white = () => 0, blue = 0, clipsOn = 0, glowSleepers = 0 } = {}) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < R.nR; i++) {
    const x = XMIN + i + 0.5, z = kinkZ(x, A), yaw = -Math.atan(kinkSlope(x, A)); e.set(0, yaw, 0); q.setFromEuler(e);
    _c.copy(STEEL).lerp(HOT, clamp(heat(x))).lerp(WHITE, clamp(white(x))).lerp(BLUE, blue);
    for (const sd of [-1, 1]) {
      const j = 2 * i + (sd > 0 ? 1 : 0); m.compose(v3(x - Math.sin(yaw) * sd * HG * 0, 0.64, z + sd * HG / Math.cos(yaw)), q, v3(1 / Math.cos(yaw), 1, 1));
      R.rails.setMatrixAt(j, m); R.rails.setColorAt(j, _c);
    }
  }
  R.rails.instanceMatrix.needsUpdate = true; R.rails.instanceColor.needsUpdate = true;
  for (let i = 0; i < R.nS; i++) {
    const x = XMIN + i * 0.65 + 0.2; e.set(0, -Math.atan(kinkSlope(x, A)), 0); q.setFromEuler(e); m.compose(v3(x, 0.45, kinkZ(x, A)), q, v3(1, 1, 1)); R.sleepers.setMatrixAt(i, m);
    if (glowSleepers > 0 || R._g) R.sleepers.setColorAt(i, _c.copy(SLP).lerp(CYAN, glowSleepers * (0.6 + 0.4 * Math.sin(i * 0.7))));
  }
  R._g = glowSleepers > 0; R.sleepers.instanceMatrix.needsUpdate = true; if (R.sleepers.instanceColor) R.sleepers.instanceColor.needsUpdate = true;
  let k = 0;   // rail clips on the 130 sleepers around x = -200 (the "clamp it down" close-up)
  for (let i = 0; i < 130; i++) {
    const x = -240 + i * 0.65 + 0.2, sc = clamp(clipsOn * 1.6 - (i % 13) * 0.04) * 1;
    for (const sd of [-1, 1]) for (const o of [-0.13, 0.13]) { m.compose(v3(x, 0.6, sd * HG + o), q.identity(), v3(sc || 0.001, sc || 0.001, sc || 0.001)); R.clips.setMatrixAt(k++, m); }
  }
  R.clips.instanceMatrix.needsUpdate = true;
}
function jointUpdate(gap = 0.14, heat = 0) {   // old line: gap at every joint (exaggerated for the camera), rails grow with heat
  for (const r of R.jr) { const len = 18 - gap; r.scale.x = len; r.position.set(r.userData.x0 + 9, 0.64, ZB + r.userData.sd * HG); r.material.color.copy(STEEL).lerp(HOT, heat); }
}

// ---------- train ----------
function bogie(L, g, x) {
  const b = new THREE.Group(); b.position.x = x; g.add(b); const frame = L.box(3.2, 0.35, 2.1, 0x2a2d31); frame.position.y = 0.75; b.add(frame);
  const ws = [];
  for (const dx of [-0.95, 0.95]) for (const sd of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(dx, 0.46, sd * HG); const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 14), L.mat(0x3a3d40, { metalness: 0.6, roughness: 0.4 })); tyre.rotation.x = Math.PI / 2; w.add(tyre);
    const sp = L.box(0.7, 0.12, 0.16, 0x666a6e); w.add(sp); b.add(w); ws.push(w);
  }
  return ws;
}
function buildTrain(L) {
  const cars = [], wheels = [];
  const loco = new THREE.Group(); loco.userData.len = 18;
  const uf = L.box(17.6, 0.5, 2.8, 0x2a2d31); uf.position.y = 1.35; loco.add(uf);
  const body = L.box(13.4, 2.5, 2.7, 0xc8402c); body.position.set(-1.6, 2.85, 0); loco.add(body);
  const roof = L.box(13.4, 0.25, 2.5, 0x4d5358); roof.position.set(-1.6, 4.2, 0); loco.add(roof);
  for (let k = 0; k < 5; k++) { const gr = L.box(1.6, 0.3, 1.6, 0x3a3f44); gr.position.set(-6.5 + k * 2.6, 4.45, 0); loco.add(gr); }
  const cab = L.box(3.4, 3.0, 2.8, 0xc8402c); cab.position.set(7.0, 3.1, 0); loco.add(cab);
  const front = L.box(0.2, 1.4, 2.6, 0xf2c14e); front.position.set(8.75, 2.4, 0); loco.add(front);
  const win = L.box(0.22, 0.8, 2.3, 0x1b2733, { roughness: 0.2, metalness: 0.6 }); win.position.set(8.76, 3.7, 0); loco.add(win);
  for (const sd of [-1, 1]) { const sw = L.box(1.6, 0.7, 0.05, 0x1b2733); sw.position.set(7.3, 3.7, sd * 1.41); loco.add(sw); const st = L.box(13.2, 0.18, 0.04, 0xf2c14e); st.position.set(-1.6, 2.0, sd * 1.36); loco.add(st); }
  for (const sd of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), L.mat(0xfff6d8, { emissive: 0xfff0b0, emissiveIntensity: 2 })); hl.rotation.z = Math.PI / 2; hl.position.set(8.88, 1.95, sd * 0.85); loco.add(hl); }
  const hl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10), L.mat(0xfff6d8, { emissive: 0xfff0b0, emissiveIntensity: 2 })); hl2.rotation.z = Math.PI / 2; hl2.position.set(8.88, 4.35, 0); loco.add(hl2);
  wheels.push(...bogie(L, loco, 5.6), ...bogie(L, loco, -5.6)); cars.push(loco);
  const cols = [0x2f6fb0, 0x3f8a4f, 0xa5532e, 0xe9e4d6, 0x2f6fb0, 0xd6a23a];
  cols.forEach((c, i) => {
    const w = new THREE.Group(); w.userData.len = 14;
    const f = L.box(13.8, 0.4, 2.6, 0x2a2d31); f.position.y = 1.3; w.add(f);
    const cn = L.box(12.6, 2.6, 2.5, c); cn.position.y = 2.8; w.add(cn);
    for (let k = -5; k <= 5; k++) { const rib = L.box(0.12, 2.4, 2.56, new THREE.Color(c).multiplyScalar(0.8).getHex()); rib.position.set(k * 1.1, 2.8, 0); w.add(rib); }
    wheels.push(...bogie(L, w, 4.6), ...bogie(L, w, -4.6)); cars.push(w);
  });
  cars.forEach((c) => { c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); L.scene.add(c); });
  return { cars, wheels };
}
// lateral path a bogie at x follows. derailed: past XD the train leaves the rails and runs off along ONE curve (every car follows it)
function pathPt(x, A, derailed, zBase = 0) {
  if (!derailed || x <= XD) return { z: zBase + kinkZ(x, A), y: RAIL_Y, roll: 0 };
  const d = x - XD, z0 = kinkZ(XD, A), z = z0 + (-6.8 - z0) * ease(d / 26), az = Math.abs(z);
  const y = az < 1.6 ? lerp(RAIL_Y, 0.5, clamp(d / 2)) : lerp(0.5, 0.02, clamp((az - 1.6) / 1.8));
  return { z, y: y + 0.18 * Math.exp(-((az - HG - 0.1) ** 2) * 30), roll: -0.2 * seg(az, 1.6, 4.5) + 0.03 * Math.sin(d * 1.7) * seg(az, 1, 3) * (1 - seg(d, 18, 26)) };
}
function trainUpdate(s, { A = 0, derailed = false, zBase = 0, visible = true, wheelT = 0 } = {}) {
  let off = 0;
  TR.cars.forEach((c, i) => {
    c.visible = visible; const len = c.userData.len, bo = i === 0 ? 5.6 : 4.6;
    const xc = s - off - len / 2; off += len + 1.0;
    const f = pathPt(xc + bo, A, derailed, zBase), r = pathPt(xc - bo, A, derailed, zBase);
    const yaw = Math.atan2(-(f.z - r.z), 2 * bo), pitch = Math.atan2(f.y - r.y, 2 * bo);
    c.position.set(xc, (f.y + r.y) / 2, (f.z + r.z) / 2); c.rotation.set((f.roll + r.roll) / 2, yaw, pitch, 'YZX');
  });
  TR.wheels.forEach((w) => (w.rotation.z = -wheelT / 0.46));
}
// hook train motion: front at s(t); the front bogie reaches XD at t = 1.3 s at 24 m/s, then brakes at 13 m/s² to a stop
const V0 = 24, ACC = 13, THIT = 1.3, S_HIT = XD + 3.4;
const hookS = (t) => { if (t < THIT) return S_HIT + V0 * (t - THIT); const u = Math.min(t - THIT, V0 / ACC); return S_HIT + V0 * u - 0.5 * ACC * u * u; };
const HOOK_A = (t) => 0.8 + 0.5 * seg(t, 0, 1.15);

// ---------- road bridge over the line (s6) ----------
function buildBridge(L) {
  const g = new THREE.Group(); g.position.set(140, 0, 0); L.scene.add(g);
  const deck = new THREE.Group(); g.add(deck);
  const slab = L.box(11, 1.2, 40, 0x9c978c); slab.position.set(0, 6.4, 2); deck.add(slab);
  const road = L.box(8, 0.06, 40, 0x3d4247); road.position.set(0, 7.03, 2); deck.add(road);
  for (let z = -17; z <= 21; z += 3) { const ln = L.box(0.18, 0.02, 1.6, 0xf2f0e6); ln.position.set(0, 7.07, z); deck.add(ln); }
  for (const sd of [-1, 1]) { const par = L.box(0.4, 1.1, 40, 0xb5b0a4); par.position.set(sd * 5.3, 7.55, 2); deck.add(par); }
  for (const [z0, z1] of [[-100, -18.5], [22.5, 100]]) {   // long embankments so traffic never pops in/out of view
    const ab = L.box(13, 7, z1 - z0, 0xa8a297); ab.position.set(0, 3.5, (z0 + z1) / 2); g.add(ab); const r2 = L.box(8, 0.06, z1 - z0, 0x3d4247); r2.position.set(0, 7.03, (z0 + z1) / 2); g.add(r2);
    for (const sd of [-1, 1]) { const par = L.box(0.4, 1.1, z1 - z0, 0xb5b0a4); par.position.set(sd * 5.3, 7.55, (z0 + z1) / 2); g.add(par); }
  }
  for (const sd of [-1, 1]) { const pier = L.box(1.4, 5.8, 1.4, 0xa8a297); pier.position.set(sd * 3.5, 2.9, 8); g.add(pier); }
  // finger joint at z = -18 between the abutment (fixed teeth) and the deck (moving teeth)
  const fixed = new THREE.Group(), moving = new THREE.Group(); g.add(fixed); deck.add(moving);
  const tm = L.mat(0xd3d9de, { metalness: 0.1, roughness: 0.35 });
  for (let k = 0; k < 16; k++) {
    const x = -3.75 + k * 0.5;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 1.1), tm); a.position.set(x, 7.08, -18.5 + 0.55 - 0.2); fixed.add(a);   // fixed comb on the abutment
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 1.1), tm); b.position.set(x + 0.25, 7.08, -18 - 0.55 + 0.2); moving.add(b); // moving comb on the deck
  }
  const plateF = L.box(8, 0.1, 0.5, 0x6f767d); plateF.position.set(0, 7.06, -19.2); fixed.add(plateF); const plateM = L.box(8, 0.1, 0.5, 0x6f767d); plateM.position.set(0, 7.06, -17.3); moving.add(plateM);
  const cars = [0xd6372b, 0x2f7fd6, 0xf2c14e, 0xe8e4d8].map((c) => { const m = car1940(c); m.scale.setScalar(0.62); g.add(m); return m; });
  return { g, deck, moving, cars };
}

// ---------- setup ----------
export function setup(L) {
  window.__L = L;
  L.sky('#3f7fc4', '#f3e6c8', 380, 1700); L.lights(v3(0.35, 1, -0.55), 70);
  L.sun.color.set(0xfff0d6); L.sun.intensity = 2.6;
  WD = { fields: new Fields(L.scene, {}), clouds: new Clouds(L.scene, { n: 12, y: 260, radius: 1300 }), gulls: new Gulls(L.scene, { n: 8, centre: v3(-40, 38, -60), radius: 140 }),
    debris: new Debris(L.scene, 90), dust: new Dust(L.scene, 90) };
  mountains(L.scene, { radius: 2200, color: 0x7a8ea0 });
  R = buildTrack(L); TR = buildTrain(L); BR = buildBridge(L);
  // sparks for the weld (s4)
  JB = { sparks: [] }; const sm = L.mat(0xffc04a, { emissive: 0xff9a20, emissiveIntensity: 2 });
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.07), sm); m.visible = false; L.scene.add(m); JB.sparks.push(m); }
  JB.weld = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), L.mat(0xffb030, { emissive: 0xff7a10, emissiveIntensity: 2 })); L.scene.add(JB.weld);
  JB.tensor = [0, 1].map(() => { const t = new THREE.Group(); const b = L.box(0.5, 0.5, 2.3, 0xf2c14e); b.position.y = 0.95; t.add(b); const c = L.box(0.3, 0.2, 0.3, 0x2a2d31); c.position.set(0, 0.7, -HG); t.add(c); const c2 = c.clone(); c2.position.z = HG; t.add(c2); L.scene.add(t); return t; });
  JB.trolley = new THREE.Group(); const tb = L.box(1.6, 0.9, 2.2, 0xf2c14e); tb.position.y = 1.25; JB.trolley.add(tb); const tk = L.box(0.6, 0.6, 0.6, 0xe8e8e8); tk.position.set(-0.2, 1.95, 0); JB.trolley.add(tk); L.scene.add(JB.trolley);
  // wheel-over-joint clack times for the passes over the old line (s2: camera joint at x = ZJ)
  let off = 0; const axles = [];
  TR.cars.forEach((c, i) => { const len = c.userData.len, bo = i === 0 ? 5.6 : 4.6; const xc = -off - len / 2; off += len + 1; for (const b of [bo, -bo]) for (const dx of [0.95, -0.95]) axles.push(xc + b + dx); });
    for (const a of axles) { const t = L.P('s2', 1, 0) + (-2.45 - a) / 16; if (t > 0.1 && t < L.P('s2', 2, 0)) CLACKS.push(['s2', t]); }
  for (const a of axles) { const t = (S8J - a - S8_0) / 9; if (t > 0 && t < L.T.s8 - 0.2) CLACKS.push(['s8', t]); }
}
const ZJ = 2, JX2 = -124, S8J = -124, S8_0 = -150;   // joints sit at -520 + 18k   // joint in front of the s2 camera; joint watched in s8; s8 train start

function sunAt(L, tgt) { L.sun.target.position.copy(tgt); L.sun.position.copy(tgt).add(v3(0.35, 1, -0.55).multiplyScalar(300)); }
function cam(L, E, T, fov = 50, up = v3(0, 1, 0)) { L.camera.up.copy(up); L.look(E, T, fov); sunAt(L, T); }
function camPath(L, keys, t, up) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) a = keys[i]; if (keys[i][0] >= t) { b = keys[i]; break; } b = keys[i]; }
  const u = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 0;
  cam(L, a[1].clone().lerp(b[1], u), a[2].clone().lerp(b[2], u), lerp(a[3], b[3], u), up);
}
function world(L, t) { WD.fields.update(t, 0.35); WD.clouds.update(t); WD.gulls.update(t, L.camera); WD.debris.update(t); WD.dust.update(t); }
function show({ train = true, bridge = false, weld = false, tensor = false, trolley = false } = {}) {
  TR.cars.forEach((c) => (c.visible = train)); BR.g.visible = bridge; JB.weld.visible = weld; JB.sparks.forEach((s) => (s.visible = false)); JB.tensor.forEach((x) => (x.visible = tensor)); JB.trolley.visible = trolley;
}

// ---------- 2D helpers ----------
function thermo(L, x, y, temp, label, a = 1, h = 360, lo = 0, hi = 55, col = null) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a;
  const f = clamp((temp - lo) / (hi - lo)), fill = col || (temp > 35 ? '#ff5a2a' : temp > 20 ? '#ff9a3d' : '#5ab4ff');
  c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 34, y - h - 20, 68, h + 40, 34); c.fill(); c.beginPath(); c.arc(x, y + 40, 52, 0, 7); c.fill();
  c.fillStyle = '#eef3f6'; c.beginPath(); c.roundRect(x - 20, y - h, 40, h + 20, 20); c.fill(); c.beginPath(); c.arc(x, y + 40, 40, 0, 7); c.fill();
  c.fillStyle = fill; c.beginPath(); c.arc(x, y + 40, 30, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - 11, y - h * f, 22, h * f + 30, 11); c.fill();
  c.restore();
  L.text(`${Math.round(temp)}°C`, x, y - h - 50, 58, fill === '#5ab4ff' ? '#9fd4ff' : '#ffffff', a);
  if (label) L.tag(label, x, y + 150, 34, '#ffffff', a);
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round';
  const path = () => { c.beginPath(); if (ok) { c.moveTo(x - 40 * s, y); c.lineTo(x - 8 * s, y + 32 * s); c.lineTo(x + 44 * s, y - 34 * s); } else { c.moveTo(x - 34 * s, y - 34 * s); c.lineTo(x + 34 * s, y + 34 * s); c.moveTo(x + 34 * s, y - 34 * s); c.lineTo(x - 34 * s, y + 34 * s); } };
  path(); c.lineWidth = 26 * s; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.stroke(); path(); c.lineWidth = 14 * s; c.strokeStyle = ok ? '#5fe08a' : '#ff4b3a'; c.stroke(); c.restore();
}
function glow(L, p3, r, a, col = '255,120,40') {
  const p = L.project(p3); if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${col},${0.75 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill();
}
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 64) { const u = t - t0; if (u < 0 || u > 0.45) return; const k = 1 + 0.5 * (1 - ease(u / 0.15)); L.text(s, x, y, size * k, col, 1 - seg(u, 0.25, 0.45)); }
function title(L) { L.text('Why do train tracks', 540, 245, 88, '#ffffff'); L.text('have GAPS?', 540, 380, 142, COL.accent); }
function hookWreck(L, t) {   // the hook's derailment at time t (used by h, q and the s7 callback)
  WD.dust.reset(); WD.debris.reset();
  WD.dust.emit((tb) => { const s = hookS(tb); return v3(s - 3, 0.2, pathPt(s - 3, HOOK_A(tb), true).z); }, THIT, THIT + 1.9, 22, 1.1);
  WD.dust.emit((tb) => { const s = hookS(tb) - 19 - 2; return v3(s, 0.2, pathPt(s, HOOK_A(tb), true).z); }, THIT + 0.9, THIT + 1.9, 14, 0.9);
  WD.debris.burst(v3(XD + 2, 0.6, -1), THIT, 30, 9); WD.debris.burst(v3(XD + 8, 0.6, -3), THIT + 0.5, 25, 8);
  trackUpdate({ A: HOOK_A(t), heat: (x) => (Math.abs(x) < 16 ? 0.9 * (1 - Math.abs(x) / 16) : 0) });
  trainUpdate(hookS(t), { A: HOOK_A(t), derailed: true, wheelT: hookS(t) });
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // HOOK: rail-level, the welded rail bends sideways in the heat; the freight train can't stop and leaves the rails
    show(); hookWreck(L, t);
    const loco = TR.cars[0].position;
    if (t < 1.5) cam(L, v3(24, 3.4, 7), v3(-14, 0.8, -1), 50);
    else camPath(L, [[1.5, v3(24, 3.4, 7), v3(-14, 0.8, -1), 50], [2.8, v3(22, 3.2, 12), v3(8, 1.4, -3), 52], [T, v3(34, 14, 24), v3(4, 0.5, -3), 50]], t);
    if (t >= 1.5 && t < 2.8) { const k = seg(t, 1.5, 2.6); L.look(L.camera.position.clone(), v3(-14, 0.8, -1).lerp(v3(loco.x - 2, 1.4, loco.z), k), L.camera.fov); }
    world(L, t);
    return (L) => {
      title(L);
      const a0 = (1 - seg(t, 1.2, 1.4));
      glow(L, v3(-2, 0.7, -0.8), 260, a0 * (0.6 + 0.3 * Math.sin(t * 9)));
      if (a0 > 0) { const p = L.project(v3(-2, 0.7, -1.0)); if (p) { L.arrow(p[0] + 230, p[1] - 220, p[0] + 40, p[1] - 40, COL.accent, a0 * seg(t, 0.1, 0.3)); L.tag('RAIL BENDING IN THE HEAT', 540, p[1] - 260, 36, COL.accent, a0 * seg(t, 0.1, 0.3)); } }
      L.stamp('DERAILED!', 540, 600, '#ff8a3d', seg(t, 1.45, 1.65) * (1 - seg(t, L.P('h', 2, 0.6), L.P('h', 2, 0.9))), 76);
    };
  },
  q(L, t, T) {   // the wreck from above, the question
    show(); hookWreck(L, 6 + t);
    camPath(L, [[0, v3(34, 14, 24), v3(4, 0.5, -3), 50], [T, v3(36, 30, 4), v3(2, 0, -2), 48]], t); world(L, 6 + t);
    return (L) => {
      title(L);
      const k = L.project(v3(0, 0.8, kinkZ(0, 1.2)));
      if (k) { const a = seg(t, 0.2, 0.5); L.tag('SUN KINK', clamp(k[0], 200, 880), k[1] + 120, 40, COL.accent, a); }
      L.stamp('OLD: GAPS', 300, 1150, '#d6e4f0', seg(t, 0.4, 0.7), 50, -0.05); L.stamp('NEW: NONE?', 780, 1150, '#6fd3ff', seg(t, L.P('q', 1, 0), L.P('q', 1, 0.3)), 50, 0.05);
    };
  },
  s1(L, t, T) {  // steel grows: heat-vision rail, 1 km = +12 mm per °C, rail vs air
    show({ train: false });
    const t1 = L.P('s1', 1, 0), t3 = L.P('s1', 3, 0);
    const temp = t < t1 ? 15 + 25 * seg(t, 0.2, t1) : t < t3 ? 40 : 50 * seg(t, t3, t3 + 0.8) + 30 * (1 - seg(t, t3, t3 + 0.8));
    const heat = clamp((temp - 15) / 35);
    trackUpdate({ A: 0, heat: () => heat });
    if (t < t1) camPath(L, [[0, v3(-150, 1.5, 2.6), v3(-166, 0.62, 0.4), 44], [t1, v3(-151, 1.4, 2.4), v3(-166, 0.62, 0.4), 44]], t);
    else if (t < t3) camPath(L, [[t1, v3(-640, 95, 40), v3(-60, 0, 0), 46], [t3, v3(-620, 120, 30), v3(-40, 0, 0), 46]], t);
    else camPath(L, [[t3, v3(-158, 1.2, 3.2), v3(-150, 0.7, 0), 48], [T, v3(-156, 1.6, 3.6), v3(-148, 0.7, 0), 48]], t);
    world(L, t);
    return (L) => {
      if (t < t1) { L.stamp('STEEL GROWS WHEN HOT', 540, 330, '#ff8a3d', seg(t, 0.1, 0.3), 58); thermo(L, 150, 1150, temp, 'RAIL', 1); }
      else if (t < t3) {
        const pa = L.project(v3(-500, 0.7, 4)), pb = L.project(v3(500, 0.7, 4)), a = seg(t, t1 + 0.1, t1 + 0.5);
        if (pa && pb) { L.arrow((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 40, pa[0], pa[1] + 40, '#ffffff', a, 7); L.arrow((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2 + 40, pb[0], pb[1] + 40, '#ffffff', a, 7); }
        L.tag('1 KM OF RAIL', 540, 1110, 48, '#ffffff', a);
        L.stamp('+12 MM PER °C', 540, 1235, '#ff8a3d', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)), 70);
      } else {
        const a = seg(t, t3, t3 + 0.3); thermo(L, 230, 1120, 30, 'AIR', a, 300, 0, 55, '#ff9a3d'); thermo(L, 850, 1120, 30 + 20 * seg(t, L.P('s1', 4, 0), L.P('s1', 4, 0.5)), 'RAIL', a, 300);
        L.stamp('UP TO +20°C', 540, 420, '#ff8a3d', seg(t, L.P('s1', 4, 0.3), L.P('s1', 4, 0.55)), 72);
      }
    };
  },
  s2(L, t, T) {  // the old jointed line: clickety-clack, gaps close in the heat; then no gap -> it shoves sideways -> SUN KINK
    const t2 = L.P('s2', 2, 0), t4 = L.P('s2', 4, 0);
    if (t < t4) {
      const hot = seg(t, t2, L.P('s2', 3, 0.8)); jointUpdate(0.16 * (1 - hot) + 0.005, hot * 0.8);
      show(); trackUpdate({ A: 0 });
      const t1 = L.P('s2', 1, 0), s = ZJ + 2.45 + 16 * (t - t1); trainUpdate(s, { zBase: ZB, wheelT: s });   // first axle hits the joint at t1
      if (t < t1 - 0.45) camPath(L, [[0, v3(ZJ + 1.4, 1.25, ZB + 3.4), v3(ZJ - 0.4, 0.6, ZB + 0.75), 42], [t1, v3(ZJ + 1.2, 1.15, ZB + 3.3), v3(ZJ - 0.4, 0.6, ZB + 0.75), 42]], t);   // cut before the loco enters the close-up
      else if (t < t2) camPath(L, [[t1 - 0.45, v3(ZJ + 6, 2.2, ZB + 13), v3(ZJ - 2, 1.4, ZB), 46], [t2, v3(ZJ + 8, 2.4, ZB + 13), v3(ZJ, 1.4, ZB), 46]], t);
      else camPath(L, [[t2, v3(JX2 + 0.9, 2.3, ZB + 1.7), v3(JX2, 0.62, ZB + 0.75), 40], [t4, v3(JX2 + 0.8, 2.1, ZB + 1.6), v3(JX2, 0.62, ZB + 0.75), 38]], t);   // a joint the train has already passed
      world(L, t);
      return (L) => {
        const p = L.project(v3(ZJ, 0.75, ZB + HG)); const a = seg(t, 0.2, 0.5) * (1 - seg(t, L.P('s2', 1, 0) - 0.65, L.P('s2', 1, 0) - 0.45));
        if (p) { L.arrow(p[0] - 200, p[1] - 260, p[0] - 10, p[1] - 30, COL.cyan, a); }
        L.tag('GAP BETWEEN RAILS', 540, 420, 44, COL.cyan, a);
        CLACKS.filter((c) => c[0] === 's2').forEach(([k, tc], i) => pop(L, i % 2 ? 'CLACK!' : 'CLICK!', [300, 780, 540][i % 3], [600, 700, 520][i % 3], tc, t));
        if (t >= t2) { thermo(L, 160, 1130, 18 + 30 * seg(t, t2, L.P('s2', 3, 0.8)), 'RAIL', seg(t, t2, t2 + 0.3), 320); L.stamp('GAP CLOSES', 600, 420, '#ff8a3d', seg(t, L.P('s2', 3, 0.3), L.P('s2', 3, 0.6)), 64); }
      };
    }
    // no gap: top-down on the welded line, the rail pushes from both ends and snakes sideways
    show({ train: false }); const A = 0.3 * seg(t, t4, L.P('s2', 6, 0)) + 1.1 * seg(t, L.P('s2', 6, 0), L.P('s2', 7, 0.2));   // starts creeping at once (no static stretch)
    trackUpdate({ A, heat: (x) => 0.85 * (1 - clamp(Math.abs(x) / 30)) + 0.1 });
    { const z = lerp(34, 26, seg(t, t4, T)); cam(L, v3(0.3, z, -2.5), v3(0, 0, -2.5), 42, v3(1, 0, 0)); } world(L, t);
    return (L) => {
      const a = seg(t, t4, t4 + 0.3);
      for (const [x0, dir] of [[-8, 1], [8, -1]]) { const p0 = L.project(v3(x0 - dir * 4, 0.7, 2.2)), p1 = L.project(v3(x0, 0.7, 2.2)); if (p0 && p1) L.arrow(p0[0], p0[1], p1[0], p1[1], COL.accent, a * (0.7 + 0.3 * Math.sin(t * 10)), 12); }
      L.tag('NO GAP: NOWHERE TO GO', 540, 420, 44, COL.accent, a * (1 - seg(t, L.P('s2', 7, 0), L.P('s2', 7, 0.2))));
      glow(L, v3(0, 0.7, kinkZ(0, A)), 200, seg(t, L.P('s2', 6, 0), L.P('s2', 6, 0.5)));
      L.stamp('SUN KINK!', 540, 420, '#ff8a3d', seg(t, L.P('s2', 7, 0), L.P('s2', 7, 0.25)), 92);
    };
  },
  s3(L, t, T) {  // it's real: July 2002, near Washington (schematic buckled track, no train shown)
    show({ train: false }); WD.dust.reset(); WD.debris.reset();
    trackUpdate({ A: 1.0, heat: (x) => (Math.abs(x) < 20 ? 0.5 * (1 - Math.abs(x) / 20) : 0) });
    camPath(L, [[0, v3(-60, 30, -38), v3(-4, 0, -1), 44], [T, v3(-8, 10, -24), v3(2, 0, -1), 44]], t);   // from the side away from the poles world(L, t);
    return (L) => {
      L.stamp("IT'S REAL", 540, 300, '#ff8a3d', seg(t, 0.05, 0.25), 70);
      const a = seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.3));
      if (a > 0) { const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.88)'; c.beginPath(); c.roundRect(120, 410, 840, 230, 24); c.fill(); c.restore();
        L.text('29 JULY 2002', 540, 500, 72, '#ffffff', a); L.text('KENSINGTON, MARYLAND, USA', 540, 580, 40, COL.cyan, seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.3)), 'center', 'JetBrains Mono', 6); }
      thermo(L, 160, 1140, 35, 'MID-90s °F', seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.3)), 260);
      const b = seg(t, L.P('s3', 4, 0), L.P('s3', 4, 0.2));
      L.tag('BUCKLED TRACK', 600, 1100, 46, COL.accent, b); L.tag('PASSENGER TRAIN DERAILED · 60 MPH', 600, 1190, 34, '#ffffff', seg(t, L.P('s3', 4, 0.4), L.P('s3', 4, 0.6)));
    };
  },
  s4(L, t, T) {  // modern welded rail: no gaps, the weld, stretched then clamped, relaxed at 27 °C (UK)
    const t1 = L.P('s4', 1, 0), t3 = L.P('s4', 3, 0), t4 = L.P('s4', 4, 0), t5 = L.P('s4', 5, 0);
    const stretch = seg(t, t3, t3 + 0.9) * (1 - seg(t, t5, t5 + 0.6)), clipsOn = seg(t, t4, t4 + 0.9);
    show({ train: false, weld: t >= t1 && t < t3, tensor: t >= t3 && t < t5 + 0.6 });
    trackUpdate({ A: 0, blue: 0.55 * stretch, clipsOn: t >= t4 ? clipsOn : 0, heat: () => (t >= t1 && t < t3 ? 0 : 0) });
    JB.weld.position.set(-200, 0.64, HG); JB.weld.material.emissiveIntensity = 1.5 + Math.sin(t * 20) * 0.5;
    if (t >= t1 && t < t3) JB.sparks.forEach((m, i) => { const u = ((t * 1.7 + i * 0.137) % 1); m.visible = true; const a = i * 2.399; m.position.set(-200 + Math.cos(a) * 0.8 * u, 0.75 + 0.9 * u - 1.6 * u * u, HG + Math.sin(a) * 0.8 * u); m.rotation.set(a, a * 2, 0); });
    JB.tensor[0].position.set(-203.2 - 0.25 * stretch, 0, 0); JB.tensor[1].position.set(-196.8 + 0.25 * stretch, 0, 0);
    if (t < t1) camPath(L, [[0, v3(-260, 1.3, 2.6), v3(-120, 0.6, 0), 46], [t1, v3(-230, 1.6, 3.0), v3(-120, 0.6, 0), 46]], t);
    else if (t < t3) camPath(L, [[t1, v3(-197.6, 1.15, 2.6), v3(-200, 0.6, HG), 42], [t3, v3(-197.2, 1.3, 2.9), v3(-200, 0.6, HG), 42]], t);
    else if (t < t5) camPath(L, [[t3, v3(-195, 4.2, 6.5), v3(-200, 0.6, 0), 46], [t5, v3(-193, 3.2, 6.0), v3(-200, 0.6, 0), 44]], t);
    else camPath(L, [[t5, v3(-205, 6, 7.5), v3(-200, 0.6, 0), 46], [T, v3(-210, 5, 7.5), v3(-200, 0.6, 0), 46]], t);
    world(L, t);
    return (L) => {
      L.stamp('NO GAPS!', 540, 340, '#6fd3ff', seg(t, 0.05, 0.25) * (1 - seg(t, t1 - 0.2, t1)), 80);
      if (t >= t1 && t < t3) { L.stamp('WELDED INTO ONE PIECE', 540, 340, '#ff8a3d', seg(t, t1, t1 + 0.25) * (1 - seg(t, L.P('s4', 2, 0) - 0.25, L.P('s4', 2, 0))), 58); L.stamp('SO WHY NO KINK?', 540, 340, '#d6e4f0', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0) + 0.25), 64); }
      if (t >= t3 && t < t5 + 0.3) {
        for (const [x, d] of [[-203.2, -1], [-196.8, 1]]) { const p0 = L.project(v3(x - 0.25 * stretch, 1.4, 0)), p1 = L.project(v3(x + d * 3, 1.4, 0)); if (p0 && p1) L.arrow(p0[0], p0[1], p1[0], p1[1], COL.cyan, seg(t, t3, t3 + 0.3), 12); }
        L.stamp('1. STRETCH IT', 540, 340, '#6fd3ff', seg(t, t3, t3 + 0.25), 64);
        L.stamp('2. CLAMP IT DOWN', 540, 470, '#ffd23f', seg(t, t4, t4 + 0.25), 64);
      }
      if (t >= t5) { thermo(L, 170, 1140, 27, null, seg(t, t5, t5 + 0.3), 300); L.stamp('RELAXED AT 27°C', 600, 380, '#5fe08a', seg(t, L.P('s4', 6, 0.3), L.P('s4', 6, 0.6)), 66); L.tag('UK STRESS-FREE TEMPERATURE', 600, 500, 32, '#ffffff', seg(t, L.P('s4', 6, 0.5), L.P('s4', 6, 0.8))); }
    };
  },
  s5(L, t, T) {  // colder pulls, hotter pushes; sleepers + stones hold it; white paint = cooler
    const t2 = L.P('s5', 2, 0), t4 = L.P('s5', 4, 0), t5 = L.P('s5', 5, 0);
    const temp = t < t2 ? 27 - 22 * seg(t, 0, 0.6) : t < t4 ? 5 + 40 * seg(t, t2, t2 + 0.6) : t < t5 ? 45 : 45 - 8 * seg(t, L.P('s5', 6, 0), L.P('s5', 6, 0.6));
    const paintX = -140 + 26 * seg(t, t5, T);
    show({ train: false, trolley: t >= t5 - 0.3 }); JB.trolley.position.set(paintX + 1, 0, 0);
    trackUpdate({ A: 0, heat: () => clamp((temp - 27) / 30), blue: t < t2 ? 0.6 * seg(t, 0, 0.6) : 0, glowSleepers: seg(t, t4, t4 + 0.3) * (1 - seg(t, t5 - 0.3, t5)), white: (x) => (t >= t5 - 0.3 && x < paintX ? 1 : 0) });
    if (t < t4) camPath(L, [[0, v3(-128, 7, 9), v3(-140, 0.6, 0), 46], [t4, v3(-124, 6, 10), v3(-138, 0.6, 0), 46]], t);
    else if (t < t5) camPath(L, [[t4, v3(-131, 2.2, 3.6), v3(-140, 0.4, 0.2), 46], [t5, v3(-133, 2.0, 3.2), v3(-141, 0.4, 0.2), 46]], t);
    else camPath(L, [[t5, v3(-128, 2.6, 5.0), v3(-142, 0.6, 0), 46], [T, v3(-110, 2.4, 5.0), v3(-122, 0.6, 0), 46]], t);
    world(L, t);
    return (L) => {
      thermo(L, 150, 1140, temp, null, 1, 300);
      if (t < t4) {
        const pull = t < t2, a = pull ? seg(t, 0.1, 0.4) : seg(t, t2, t2 + 0.3);
        for (const d of [-1, 1]) for (const zz of [-HG, HG]) {
          const pc = L.project(v3(-140, 0.7, zz)), pe = L.project(v3(-140 + d * 6, 0.7, zz)); if (!pc || !pe) continue;
          if (pull) L.arrow(pe[0], pe[1], pc[0] + (pe[0] - pc[0]) * 0.25, pc[1] + (pe[1] - pc[1]) * 0.25, '#5ab4ff', a, 10); else L.arrow(pc[0] + (pe[0] - pc[0]) * 0.25, pc[1] + (pe[1] - pc[1]) * 0.25, pe[0], pe[1], COL.accent, a, 10);
        }
        L.stamp(pull ? 'COLD: IT PULLS' : 'HOT: IT PUSHES', 600, 360, pull ? '#6fd3ff' : '#ff8a3d', a, 64);
      } else if (t < t5) { L.stamp('HELD IN LINE', 600, 360, '#6fd3ff', seg(t, t4, t4 + 0.25), 64); L.tag('HEAVY SLEEPERS + STONES', 600, 480, 38, '#ffffff', seg(t, t4 + 0.2, t4 + 0.5)); }
      else { L.stamp('PAINTED WHITE', 600, 360, '#ffffff', seg(t, t5, t5 + 0.25), 64); L.stamp('5–10°C COOLER', 600, 490, '#5fe08a', seg(t, L.P('s5', 6, 0), L.P('s5', 6, 0.3)), 62); }
    };
  },
  s6(L, t, T) {  // bridges keep the gap: finger joint, deck slides with the seasons, cars drive over it (UK: keep left)
    show({ train: false, bridge: true }); trackUpdate({ A: 0 });
    const cyc = 0.5 - 0.5 * Math.cos(t * 1.6); BR.deck.position.z = -0.45 + 0.9 * cyc;   // exaggerated movement
    BR.cars.forEach((c, i) => {
      const dir = i % 2 ? -1 : 1, sp = 9, z = dir > 0 ? -60 + ((t * sp + i * 26) % 150) : 70 - ((t * sp + i * 26) % 150);
      c.position.set(dir > 0 ? 1.9 : -1.9, 7.06, z); c.rotation.set(0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      c.userData.wheels.forEach((w) => (w.rotation.z = -(t * sp + i * 22) / 0.62));
    });
    if (t < L.P('s6', 3, 0)) camPath(L, [[0, v3(170, 22, -70), v3(140, 4, 0), 44], [L.P('s6', 3, 0), v3(160, 16, -50), v3(140, 6, -12), 44]], t);
    else camPath(L, [[L.P('s6', 3, 0), v3(146.6, 11.6, -23.2), v3(140.8, 7.05, -18.4), 40], [T, v3(146.4, 11.4, -23.6), v3(139.6, 7.0, -18.2), 46]], t);
    world(L, t);
    return (L) => {
      L.stamp('BRIDGES GROW TOO', 540, 340, '#ff8a3d', seg(t, 0.05, 0.25) * (1 - seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.15))), 64);
      L.stamp('SO THEY KEEP THE GAP', 540, 340, '#6fd3ff', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.25)), 60);
      if (t >= L.P('s6', 3, 0)) {
        const a = seg(t, L.P('s6', 3, 0), L.P('s6', 3, 0.15)); L.tag('EXPANSION JOINT', 540, 1120, 46, COL.cyan, a);
        L.tag(cyc > 0.5 ? 'HOT: DECK GROWS → GAP CLOSES' : 'COLD: DECK SHRINKS → GAP OPENS', 540, 1210, 32, cyc > 0.5 ? COL.accent : '#9fd4ff', a);
        thermo(L, 150, 900, 5 + 35 * cyc, null, a, 240);
      }
    };
  },
  s7(L, t, T) {  // callback: the wreck ✗, then healthy white welded track with a train flying past ✓, slogan
    const t1 = L.P('s7', 1, 0);
    if (t < t1) {
      show(); hookWreck(L, 9 + t); camPath(L, [[0, v3(36, 30, 4), v3(2, 0, -2), 48], [t1, v3(30, 26, 10), v3(3, 0, -2), 48]], t); world(L, 9 + t);
      return (L) => { L.text('REMEMBER THIS?', 540, 330, 84, COL.accent, seg(t, 0, 0.2)); mark(L, 540, 1100, false, seg(t, 0.3, 0.5), 2); };
    }
    show(); trackUpdate({ A: 0, white: (x) => (x < -150 ? 1 : 0) });
    const s = -330 + 30 * (t - t1); trainUpdate(s, { wheelT: s });
    camPath(L, [[t1, v3(-248, 2.2, 9), v3(-290, 1.5, -1), 46], [T, v3(-246, 3.5, 10), v3(-262, 1.5, -1), 50]], t); world(L, t);
    return (L) => {
      [['GAPS', 1], ['STRETCH', 2], ['WHITE PAINT', 3]].forEach(([s_, i], j) => { const a = seg(t, L.P('s7', i, 0), L.P('s7', i, 0.25)) * (1 - seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.2))); L.tag(`✓ ${s_}`, 540, 330 + j * 95, 52, '#5fe08a', a); });
      L.stamp('BUILT LIKE THAT', 540, 380, '#ff8a3d', seg(t, L.P('s7', 4, 0.45), L.P('s7', 4, 0.75)), 80);
    };
  },
  s8(L, t, T) {  // question + next: a train on the old jointed line clicking over the joints
    show(); jointUpdate(0.12, 0); trackUpdate({ A: 0 });
    const s = S8_0 + 9 * t; trainUpdate(s, { zBase: ZB, wheelT: s });
    camPath(L, [[0, v3(S8J + 8, 2.6, ZB + 12), v3(S8J - 6, 1.6, ZB), 46], [T, v3(S8J + 12, 3.4, ZB + 13), v3(S8J - 2, 1.6, ZB), 46]], t); world(L, t);
    return (L) => {
      L.stamp('BUILT LIKE THAT', 540, 300, '#ff8a3d', seg(t, 0, 0.3), 56);
      L.text('CLICKETY-CLACK?', 540, 900 + 8 * Math.sin(t * 3), 96, COL.accent, seg(t, 0.1, 0.4));
      const yn = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3));
      [['YES', '#5fe08a', 330], ['NO', '#ff4b3a', 750]].forEach(([s_, col, x], i) => { if (!yn) return; const c = L.ctx; const p = 1 + 0.06 * Math.sin(t * 6 + i * 3); c.save(); c.translate(x, 1060); c.scale(p, p); c.globalAlpha = yn; c.fillStyle = col; c.beginPath(); c.roundRect(-140, -60, 280, 110, 24); c.fill(); c.restore(); L.text(s_, x, 1082, 70, '#10161e', yn, 'center', 'Space Grotesk', 0); });
      L.tag('💬 COMMENT BELOW', 540, 1200, 40, '#ffffff', seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.4)));
      L.tag('NEXT: THE TOWERS THE WIND KNOCKED DOWN', 540, 1300, 34, COL.accent, seg(t, L.LEAD + L.data.dur.s8 + 0.2, L.LEAD + L.data.dur.s8 + 0.6));
      CLACKS.filter((c) => c[0] === 's8').forEach(([k, tc], i) => pop(L, 'CLACK', [300, 780, 540][i % 3], 700, tc, t, '#ffffff', 50));
    };
  },
};
