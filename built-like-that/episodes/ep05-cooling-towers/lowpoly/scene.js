// ep05 low-poly: Why are cooling towers this shape? — Ferrybridge C, 1 Nov 1965: three of eight towers blown down.
// New for this episode: a cooling-tower kit (shell = instanced concrete panels on a waisted profile, so the SAME panels can
// wobble, glow, crack, implode and settle into rubble with no pop), steam plumes, big collapse dust, wind streaks that flow
// AROUND towers (never through them), a storm/clear sky switch, 2D rain, a "towers standing" counter, a twisting-rods
// hyperboloid demo and a gust-vs-average wind chart. Grey November Yorkshire world (Fields kit with a custom palette).
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields, Clouds, Gulls, mat } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 'q', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], lead: 0.12, tail: 0.22,
  extra: { h: 0.55, s1: 0.5, s9: 1.0 },
  hot: ['tower', 'wind', 'ripping', 'shape', 'win', 'ferrybridge', '1965', '85', 'gale', 'falls', 'another', 'third', 'crazy', '5', 'inches',
        '115', 'metres', 'thin', 'curve', 'two', 'round', 'waist', 'stiff', 'wait', 'straight', 'lines', 'sticks', 'exact', 'fall', 'close',
        'squeezed', 'swirled', 'back', 'back-row', 'three', 'average', 'minute', 'gusts', 'fix', 'rebuilt', 'stronger', 'extra', 'concrete',
        'remember', 'reason', 'steam', 'smoke', 'comment', 'ball', 'skyscraper', 'too'],
  sfx: (L) => [   // [scene, seconds into scene, kind, gain] -> engine/lowpoly/mix_lowpoly.py
    ['h', 0.0, 'wind', 0.6], ['h', 1.15, 'creak', 0.5], ['h', 1.25, 'crash', 0.8], ['h', 1.6, 'rumble', 0.9],
    ['q', 0.6, 'wind', 0.45],
    ['s1', 0.2, 'wind', 0.5], ['s1', L.P('s1', 4, 0), 'rumble', 0.8], ['s1', L.P('s1', 5, 0), 'rumble', 0.75], ['s1', L.P('s1', 6, 0), 'rumble', 0.85],
    ['s1', L.P('s1', 6, 0) + 0.1, 'crash', 0.5],
    ['s2', L.P('s2', 1, 0), 'clank', 0.35], ['s3', L.P('s3', 1, 0), 'wind', 0.4],
    ['s4', 0.3, 'creak', 0.35], ['s4', L.P('s4', 1, 0), 'clank', 0.3],
    ['s5', L.P('s5', 2, 0), 'wind', 0.55], ['s5', L.P('s5', 3, 0), 'rumble', 0.5],
    ['s6', L.P('s6', 1, 0), 'wind', 0.55], ['s6', L.P('s6', 1, 0) + 0.9, 'wind', 0.5],
    ['s7', 0.3, 'clank', 0.35], ['s7', L.P('s7', 2, 0) + 0.2, 'clank', 0.3],
    ['s8', 0.05, 'rumble', 0.45], ['s8', L.P('s8', 1, 0), 'thud', 0.3],
  ],
};
export const SRC = [
  ['s1', 0, 'SOURCES: Wikipedia (Ferrybridge) · Grace\'s Guide'], ['s1', 4, 'SOURCES: Wikipedia · Grace\'s Guide · Hansard'],
  ['s2', 1, 'SOURCES: Hansard 1965 · powerstations.uk'], ['s2', 2, 'SOURCES: Wikipedia · Grace\'s Guide'],
  ['s3', 2, 'SOURCES: Wikipedia (Hyperboloid) · Designing Buildings'], ['s4', 0, 'SOURCES: Wikipedia (Hyperboloid) · CR4 engineers'],
  ['s5', 1, 'SOURCES: Wikipedia · Grace\'s Guide · powerstations.uk'], ['s5', 4, 'SOURCES: powerstations.uk · IASS 2024 paper'],
  ['s6', 0, 'SOURCES: Wikipedia (Ferrybridge) · Grace\'s Guide'], ['s7', 1, 'SOURCES: Wikipedia · Grace\'s Guide'],
  ['s7', 2, 'SOURCES: Hansard 1966 · powerstations.uk'],
];

// ---------- cooling-tower kit ----------
const HT = 115, LEG = 9, NS = 48, NR = 28, TH0 = 0.13;            // 115 m tall, legs to 9 m, 5-inch (0.13 m) shell
const rad = (y) => 26 * Math.sqrt(1 + ((y - 88) / 62.2) ** 2);     // waisted profile: ~45 m base radius, ~26 m throat
// two staggered rows; wind from the west (-x). Back row (x = +55) is leeward. Fallen: B1, B2, B3 (indices 5, 4, 6).
const TW = [[-55, -180], [-55, -60], [-55, 60], [-55, 180], [55, 0], [55, -120], [55, 120], [55, 240]].map(([x, z], k) => ({ x, z, k, back: x > 0 }));
const HOOK = 4, B1 = 5, B3 = 6, F2 = 2;
let K = null, WD = null, SKY = null, RD = null, PUFF = null, DUST = null, STRK = null;
function rngf(seed) { let s = seed % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const angDist = (a, b) => { let d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; };

function buildTowers(L) {
  const n = TW.length * NS * NR, R = rngf(17);
  const g = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.92 }), n);
  mesh.castShadow = true; mesh.receiveShadow = true; L.scene.add(mesh);
  const P = [];
  for (const tw of TW) for (let j = 0; j < NR; j++) for (let i = 0; i < NS; i++) {
    const y0 = LEG + (HT - LEG) * j / NR, y1 = LEG + (HT - LEG) * (j + 1) / NR, r0 = rad(y0), r1 = rad(y1), th = (i + 0.5) / NS * Math.PI * 2;
    const rm = (r0 + r1) / 2, ym = (y0 + y1) / 2;
    const t = v3(-Math.sin(th), 0, Math.cos(th)), m = v3((r1 - r0) * Math.cos(th), y1 - y0, (r1 - r0) * Math.sin(th)).normalize(), nn = new THREE.Vector3().crossVectors(t, m);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, m, nn));
    const w = 2 * Math.PI * rm / NS * 1.05, h = Math.hypot(y1 - y0, r1 - r0) * 1.03;
    const ax = v3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
    P.push({ k: tw.k, i, j, th, rm, ym, q, w, h, ax, rnd: R(), rnd2: R(), shade: 0.9 + 0.12 * R() });
  }
  // raker legs: 24 V-pairs per tower (instanced), and a dark inner floor (the cooling pond) seen through the legs
  const legG = new THREE.CylinderGeometry(0.55, 0.55, 1, 6), legs = new THREE.InstancedMesh(legG, L.mat(0x9d978b), TW.length * 48);
  legs.castShadow = true; L.scene.add(legs);
  const m4 = new THREE.Matrix4(); let li = 0; const legInfo = [];
  for (const tw of TW) for (let i = 0; i < 24; i++) for (const s of [-1, 1]) {
    const a = (i + 0.5) / 24 * Math.PI * 2, rb = rad(LEG) - 0.6, a0 = a + s * 0.07;
    const A = v3(tw.x + Math.cos(a0 + s * 0.06) * (rb + 1.5), 0, tw.z + Math.sin(a0 + s * 0.06) * (rb + 1.5)), B = v3(tw.x + Math.cos(a) * rb, LEG + 0.3, tw.z + Math.sin(a) * rb);
    const d = B.clone().sub(A), len = d.length(); m4.compose(A.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()), v3(1, len, 1));
    legs.setMatrixAt(li, m4); legInfo.push({ k: tw.k, m: m4.clone() }); li++;
  }
  for (const tw of TW) { const pond = new THREE.Mesh(new THREE.CylinderGeometry(rad(LEG) - 1, rad(LEG) - 1, 0.4, 36), L.mat(0x34444c, { roughness: 0.3 })); pond.position.set(tw.x, 0.2, tw.z); L.scene.add(pond); tw.pond = pond; }
  // rubble heap that grows under a fallen tower (keeps the ground covered where panels settle)
  for (const tw of TW) { const hg = new THREE.ConeGeometry(40, 9, 18, 2); const hp = hg.attributes.position.array; const RR = rngf(tw.k + 3); for (let i = 0; i < hp.length; i += 3) if (hp[i + 1] > -4) { hp[i] += (RR() - 0.5) * 6; hp[i + 2] += (RR() - 0.5) * 6; hp[i + 1] += (RR() - 0.5) * 2; } hg.computeVertexNormals();
    const heap = new THREE.Mesh(hg, L.mat(0x8e887c)); heap.position.set(tw.x, 4.5, tw.z); heap.receiveShadow = heap.castShadow = true; heap.visible = false; L.scene.add(heap); tw.heap = heap; }
  return { mesh, P, legs, legInfo };
}
// per-frame tower state. st[k] = { u: seconds since its collapse began (undefined = standing), wob, stress, build (0..1),
// cut: [a0, a1] wedge removed (radians), thick: fn(y)->metres, hide }
const CONC = new THREE.Color(0xc3bdb0), HOTC = new THREE.Color(0xff6a1f), NEWC = new THREE.Color(0xf1ead8), _c = new THREE.Color();
const G = 16, RUB = new THREE.Color(0x8f8a80), TILT = new THREE.Vector3(0.35, 0, 1).normalize();
function panelFall(p, u, tw) {   // returns {x,y,z,rot,landed} for a collapsing panel u seconds after its own start
  const vin = 5 + p.rnd * 7, vy0 = p.ym > 60 ? -2 - 3 * p.rnd : -0.5, yl = 0.8 + 7.5 * (1 - clamp((p.rm * 0.45) / 42)) * (0.5 + 0.5 * p.rnd2);
  const ul = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * Math.max(0.1, p.ym - yl))) / G, uu = Math.min(u, ul);
  const r = Math.max(2 + 30 * p.rnd2 * (p.ym / HT), p.rm - vin * uu), y = Math.max(yl, p.ym + vy0 * uu - 0.5 * G * uu * uu);
  return { x: tw.x + Math.cos(p.th) * r + 2.2 * uu, y, z: tw.z + Math.sin(p.th) * r, rot: (1.5 + 2.5 * p.rnd) * uu, landed: u >= ul };
}
function towers(st = {}, t = 0) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), pos = new THREE.Vector3(), sc = new THREE.Vector3();
  K.P.forEach((p, idx) => {
    const tw = TW[p.k], s = st[p.k] || {};
    let visible = !s.hide;
    if (s.build !== undefined && p.j / NR > s.build) visible = false;
    if (s.cut && angDist(p.th, s.cut[0]) < s.cut[1] && p.ym < (s.cutTop ?? 999)) visible = false;
    if (!visible) { m4.makeScale(0, 0, 0); K.mesh.setMatrixAt(idx, m4); return; }
    const crack = Math.exp(-(angDist(p.th, Math.PI) ** 2) / 0.35) * Math.exp(-(((p.ym - 62) / 34) ** 2));   // windward face, mid-height
    const th = s.thick ? s.thick(p.ym) : TH0;
    _c.copy(CONC).multiplyScalar(p.shade);
    if (s.newc) _c.lerp(NEWC, clamp(s.newc(p.ym)));
    // collapse model (v2, after the 0.1 s motion check showed a hovering cloud of tiles): the windward face rips open
    // (crack panels fall inward), then the upper shell sinks into itself as one body, leaning downwind, while the lower
    // shell bursts outward just ahead of it; anything that reaches the ground disappears into the dust and rubble heap.
    let mode = 'stand', uP = 0;
    if (s.u !== undefined) {
      const tau = s.u - 0.35, YB = 45;
      if (crack > 0.5 && p.ym > 35 && p.ym < 92) { uP = s.u - 0.35 * (1 - crack) - 0.08 * p.rnd; if (uP > 0) mode = 'in'; }
      else if (p.ym >= YB) { if (tau > 0) mode = 'body'; }
      else { const tc = Math.sqrt(2 * (YB - p.ym) / G); uP = tau - tc; if (uP > 0) mode = 'out'; }
      if (mode === 'body') {
        const d = 0.5 * G * tau * tau, a = Math.min(0.42, 0.1 * tau * tau);
        const rel = v3(Math.cos(p.th) * p.rm - 0, p.ym - YB, Math.sin(p.th) * p.rm); rel.applyAxisAngle(TILT, -a);
        pos.set(tw.x - 28 + rel.x + 28 * Math.cos(a), YB + rel.y - d, tw.z + rel.z);
        if (pos.y < 2.5) { m4.makeScale(0, 0, 0); K.mesh.setMatrixAt(idx, m4); return; }
        qa.setFromAxisAngle(TILT, -a); q.copy(qa).multiply(p.q); const j = new THREE.Quaternion().setFromAxisAngle(p.ax, 0.25 * tau * p.rnd); q.multiply(j);
        sc.set(p.w, p.h, Math.max(th, 0.35)); m4.compose(pos, q, sc); _c.lerp(RUB, clamp(tau / 4));
      }
    }
    if (mode === 'stand') {
      const wob = (s.wob || 0) * crack * Math.sin(t * 2 * Math.PI * 0.6 + p.ym * 0.03) + (s.u !== undefined ? 2.5 * crack * clamp(s.u * 2) : 0);
      const r = p.rm - wob; pos.set(tw.x + Math.cos(p.th) * r, p.ym, tw.z + Math.sin(p.th) * r); sc.set(p.w, p.h, th);
      m4.compose(pos, p.q, sc); _c.lerp(HOTC, clamp((s.stress || 0) * crack * 1.3 + (s.u !== undefined ? crack : 0)));
    } else if (mode === 'in') {
      const f = panelFall(p, uP, tw); pos.set(f.x, f.y, f.z); qa.setFromAxisAngle(p.ax, f.rot); q.copy(qa).multiply(p.q);
      sc.set(p.w * 0.9, p.h * 0.9, Math.max(th, 0.5)); m4.compose(pos, q, sc); _c.lerp(HOTC, 0.5 * (1 - clamp(uP)));
    } else if (mode === 'out') {   // lower shell bursting outward just ahead of the sinking body
      const yl = 0.6 + 1.2 * p.rnd2, ul = Math.sqrt(2 * Math.max(0.1, p.ym - yl) / G), uu = Math.min(uP, ul);
      const r = p.rm + (4 + 6 * p.rnd) * uu; pos.set(tw.x + Math.cos(p.th) * r + 2 * uu, Math.max(yl, p.ym - 0.5 * G * uu * uu), tw.z + Math.sin(p.th) * r);
      qa.setFromAxisAngle(p.ax, (1.2 + 2 * p.rnd) * uu); q.copy(qa).multiply(p.q); sc.set(p.w * 0.85, p.h * 0.85, Math.max(th, 0.5)); m4.compose(pos, q, sc); _c.lerp(RUB, clamp(uP / 2));
    }
    K.mesh.setMatrixAt(idx, m4); K.mesh.setColorAt(idx, _c);
  });
  K.mesh.instanceMatrix.needsUpdate = true; if (K.mesh.instanceColor) K.mesh.instanceColor.needsUpdate = true;
  const z = new THREE.Matrix4().makeScale(0, 0, 0);
  K.legInfo.forEach((l, i) => { const s = st[l.k] || {}; const gone = s.hide || (s.u !== undefined && s.u > 1.6) || (s.build !== undefined && s.build <= 0.001); K.legs.setMatrixAt(i, gone ? z : l.m); });
  K.legs.instanceMatrix.needsUpdate = true;
  TW.forEach((tw) => { const s = st[tw.k] || {}; tw.heap.visible = s.u !== undefined && s.u > 1.2; if (tw.heap.visible) tw.heap.scale.set(1, clamp((s.u - 1.2) / 2.5) * 0.9 + 0.1, 1); tw.pond.visible = !(s.u > 1.2) && !s.hide; });
}
const standing = (st, k) => !(st[k] && (st[k].u !== undefined || st[k].hide || st[k].build !== undefined));

// ---------- steam plumes, collapse dust, wind streaks ----------
function buildFx(L) {
  const pg = new THREE.IcosahedronGeometry(1, 1);
  PUFF = []; TW.forEach((tw) => { for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0xf4f6f7, flatShading: true, transparent: true, opacity: 0.7, roughness: 1, depthWrite: false })); L.scene.add(m); PUFF.push({ m, k: tw.k, i }); } });
  DUST = []; for (let i = 0; i < 150; i++) { const m = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0xa49e92, flatShading: true, transparent: true, opacity: 0.6, roughness: 1, depthWrite: false })); m.visible = false; L.scene.add(m); DUST.push(m); }
  const sg = new THREE.BoxGeometry(9, 0.25, 0.25); STRK = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 260); L.scene.add(STRK);
}
function steam(st, t, wind = 1, on = true) {
  PUFF.forEach(({ m, k, i }) => {
    const tw = TW[k]; if (!on || !standing(st, k) && !(st[k] && st[k].u !== undefined && st[k].u < 0.4)) { m.visible = false; return; }
    const u = ((t * 0.16 + i / 16 + k * 0.37) % 1);
    m.visible = true; m.position.set(tw.x + u * 60 * wind + Math.sin(i * 2.3) * 6 * u, HT + 4 + u * (40 - 25 * wind) + Math.sin(t + i) * 1.5, tw.z + Math.cos(i * 1.7) * 10 * u);
    m.scale.setScalar(9 + 18 * u); m.material.opacity = 0.75 * Math.min(1, u * 6) * (1 - u);
  });
}
function dust(st, t) {   // big grey cloud surging out from the base of each collapsing tower
  let n = 0; const per = 50;
  for (const tw of TW) {
    const s = st[tw.k]; if (!s || s.u === undefined) continue;
    for (let i = 0; i < per && n < DUST.length; i++) {
      const m = DUST[n++]; const tb = 0.6 + (i % 10) * 0.18, u = s.u - tb; if (u < 0 || u > 7) { m.visible = false; continue; }
      const a = i * 2.399, sp = 9 + (i % 7) * 2.2, r = 30 + sp * Math.min(u, 4) * (1 - 0.1 * Math.min(u, 4));
      m.visible = true; m.position.set(tw.x + Math.cos(a) * r + 6 * u, 4 + (i % 5) * 4 + 5 * Math.sqrt(u), tw.z + Math.sin(a) * r);
      m.scale.setScalar(8 + 5 * u + (i % 4) * 2); m.material.opacity = 0.62 * Math.min(1, u * 3) * (1 - u / 7);
    }
  }
  for (; n < DUST.length; n++) DUST[n].visible = false;
}
function deflect(x, y, z, st) {   // push a wind streak out of any standing tower so it flows around (never through) the shell
  for (const tw of TW) {
    if (!standing(st, tw.k) && !(st[tw.k] && st[tw.k].u !== undefined && st[tw.k].u < 0.8)) continue;
    if (y > HT + 2) continue; const dx = x - tw.x, dz = z - tw.z, d = Math.hypot(dx, dz), r = (y < LEG ? rad(LEG) : rad(y)) + 4;
    if (d < r) { const k = r / Math.max(0.01, d); x = tw.x + dx * k; z = tw.z + dz * k; }
  }
  return [x, z];
}
function streaks(st, t, { cam = null, on = true, speed = 55, area = [-260, 260, -300, 320], yr = [3, 100], op = 0.35 } = {}) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); STRK.material.opacity = op;
  for (let i = 0; i < 260; i++) {
    if (!on) { m4.makeScale(0, 0, 0); STRK.setMatrixAt(i, m4); continue; }
    const R = rngf(i * 7 + 3); const w = area[1] - area[0];
    const x0 = area[0] + ((R() * w + t * speed * (0.8 + 0.4 * R())) % w), z0 = area[2] + R() * (area[3] - area[2]), y = yr[0] + R() * (yr[1] - yr[0]);
    const [x, z] = deflect(x0, y, z0, st), [xb, zb] = deflect(x0 - 3, y, z0, st);
    q.setFromAxisAngle(v3(0, 1, 0), -Math.atan2(z - zb, Math.max(0.01, x - xb)));
    let fade = clamp((x0 - area[0]) / 40) * clamp((area[1] - x0) / 40);
    if (cam && cam.position.distanceTo(v3(x, y, z)) < 40) fade = 0;   // nothing flies past the lens
    m4.compose(v3(x, y, z), q, v3(fade, 1, 1)); STRK.setMatrixAt(i, m4);
  }
  STRK.instanceMatrix.needsUpdate = true;
}

// ---------- twisting straight rods (s4): a ring of straight sticks becomes a hyperboloid ----------
const RODX = -420, RODZ = -260, RR = 20, RL = 45, NROD = 36;
function buildRods(L) {
  const g = new THREE.Group(); g.position.set(RODX, 0, RODZ); L.scene.add(g);
  const rods = []; for (let i = 0; i < NROD; i++) { const r = L.rod(0.45, i % 2 ? 0xff8a3d : 0xf2f0e8, 6); g.add(r); rods.push(r); }
  const ring = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(RR, 0.7, 6, 48), L.mat(0x3d4650)); m.rotation.x = Math.PI / 2; g.add(m); return m; };
  const base = ring(), top = ring();
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(RR + 6, RR + 6, 0.6, 40), L.mat(0x9d978b)); pad.position.y = -0.2; pad.receiveShadow = true; g.add(pad);
  const ghost = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0xd9d3c6, flatShading: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); g.add(ghost);
  return { g, rods, base, top, ghost, phi: -1 };
}
function rodsUpdate(phi, ghostA) {
  const h = Math.sqrt(RL * RL - (2 * RR * Math.sin(phi / 2)) ** 2);
  RD.rods.forEach((r, i) => { const a = i / NROD * Math.PI * 2; RD_set(r, v3(Math.cos(a) * RR, 0.4, Math.sin(a) * RR), v3(Math.cos(a + phi) * RR, h, Math.sin(a + phi) * RR)); });
  RD.top.position.y = h; RD.top.rotation.z = phi;
  if (Math.abs(phi - RD.phi) > 1e-4) {   // rebuild the ghost surface: r(y) of the hyperboloid traced by the rods
    const rw = RR * Math.cos(phi / 2), pts = [];
    for (let k = 0; k <= 24; k++) { const y = h * k / 24, s = (y - h / 2) / (h / 2); pts.push(new THREE.Vector2(Math.sqrt(rw * rw + (RR * RR - rw * rw) * s * s), y)); }
    RD.ghost.geometry.dispose(); RD.ghost.geometry = new THREE.LatheGeometry(pts, 48); RD.phi = phi;
  }
  RD.ghost.material.opacity = ghostA * 0.55; RD.ghost.visible = ghostA > 0.01;
  return h;
}
let RD_set = null, S7E = { eA: 0, up: 0 };

// ---------- setup ----------
export function setup(L) {
  window.__L = L; RD_set = (m, a, b) => L.setRod(m, a, b);
  L.sky('#3a4654', '#a9b1b6', 300, 1500); L.lights(v3(-0.4, 1, -0.5), 340);
  L.sun.intensity = 1.6; L.sun.color.set(0xe8eef2); L.sun.shadow.mapSize.set(4096, 4096);
  const mk = (top, hor) => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { tx, fog: new THREE.Color(hor) }; };
  SKY = { storm: mk('#2f3a47', '#9ea7ad'), calm: mk('#3f78b8', '#f2d9b4') };
  WD = { fields: new Fields(L.scene, { size: 2600, flatR: 300, seed: 5, hedgeTrees: 1100, pal: [0x6f8a4e, 0x5d7a44, 0x7c9354, 0x8a7a5a, 0x6b6249, 0x879a5c, 0x546e3f] }),
    clouds: new Clouds(L.scene, { n: 18, y: 230, radius: 1300 }), gulls: new Gulls(L.scene, { n: 8, centre: v3(-160, 60, 200), radius: 160 }) };
  WD.clouds.list.forEach((c) => c.children.forEach((b) => (b.material = b.material.clone())));
  // power station block + two chimneys + a pylon line (generic, no logos)
  const st = new THREE.Group(); st.position.set(190, 0, -60); L.scene.add(st);
  const hall = L.box(70, 42, 46, 0x8c8a86); hall.position.y = 21; st.add(hall); const roof = L.box(72, 2, 48, 0x5c6066); roof.position.y = 43; st.add(roof);
  const bunk = L.box(70, 30, 18, 0x7a7874); bunk.position.set(0, 15, 33); st.add(bunk);
  for (const dz of [-14, 14]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.5, 170, 16), L.mat(0xa29e96)); ch.position.set(48, 85, dz); ch.castShadow = true; st.add(ch); const band = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 5, 16), L.mat(0xb24a3a)); band.position.set(48, 166, dz); st.add(band); }
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.position.set(260 + i * 120, 0, 120 + i * 40); const lt = L.box(1.2, 48, 1.2, 0x8d939a); lt.position.y = 24; p.add(lt); const arm = L.box(16, 1, 1, 0x8d939a); arm.position.y = 44; p.add(arm); L.scene.add(p); }
  // the site: a grey concrete apron under the towers
  const apron = new THREE.Mesh(new THREE.CircleGeometry(300, 64), L.mat(0x7e8076)); apron.rotation.x = -Math.PI / 2; apron.position.y = 0.05; apron.receiveShadow = true; L.scene.add(apron);
  K = buildTowers(L); buildFx(L); RD = buildRods(L);
}
function setSky(L, which) { const s = SKY[which]; L.scene.background = s.tx; L.scene.fog.color.copy(s.fog); L.sun.intensity = which === 'calm' ? 2.4 : 1.6; L.sun.color.set(which === 'calm' ? 0xffe2b8 : 0xe8eef2); WD.clouds.list.forEach((c) => c.children.forEach((b) => b.material.color.set(which === 'calm' ? 0xf6eee4 : 0x8d959c))); }
function sunAt(L, tgt) { L.sun.target.position.copy(tgt); L.sun.position.copy(tgt).add(v3(-0.4, 1, -0.5).multiplyScalar(600)); L.sun.shadow.camera.far = 1500; L.sun.shadow.camera.updateProjectionMatrix(); }
function cam(L, E, T, fov = 50) { L.camera.up.set(0, 1, 0); L.look(E, T, fov); sunAt(L, T.clone().setY(0)); }
function camPath(L, keys, t) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) a = keys[i]; if (keys[i][0] >= t) { b = keys[i]; break; } b = keys[i]; }
  const u = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 0;
  cam(L, a[1].clone().lerp(b[1], u), a[2].clone().lerp(b[2], u), lerp(a[3], b[3], u));
}
function world(L, t, st, { wind = 1, sky = 'storm', streak = {}, rods = false, puff = true } = {}) {
  setSky(L, sky); towers(st, t); steam(st, t, wind, puff); dust(st, t); streaks(st, t, { cam: L.camera, on: wind > 0.5, ...streak });
  WD.fields.update(t, 0.4 + 1.4 * wind); WD.clouds.list.forEach((c) => { c.position.x = ((c.userData.x0 ??= c.position.x) + t * (8 + 40 * wind) + 1600) % 3200 - 1600; });
  WD.gulls.visible = wind < 0.5; WD.gulls.update(t, L.camera); RD.g.visible = rods;
}

// ---------- 2D helpers ----------
function rain(L, t, a = 0.3) { const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#dfe8ef'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 90; i++) { const R = rngf(i + 1); const x = ((R() * 1300 + t * 520) % 1300) - 100, y = ((R() * 2000 + t * 1700 * (0.8 + 0.4 * R())) % 2000) - 40; c.moveTo(x, y); c.lineTo(x - 16, y + 46); } c.stroke(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round';
  const path = () => { c.beginPath(); if (ok) { c.moveTo(x - 40 * s, y); c.lineTo(x - 8 * s, y + 32 * s); c.lineTo(x + 44 * s, y - 34 * s); } else { c.moveTo(x - 34 * s, y - 34 * s); c.lineTo(x + 34 * s, y + 34 * s); c.moveTo(x + 34 * s, y - 34 * s); c.lineTo(x - 34 * s, y + 34 * s); } };
  path(); c.lineWidth = 26 * s; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.stroke(); path(); c.lineWidth = 14 * s; c.strokeStyle = ok ? '#5fe08a' : '#ff4b3a'; c.stroke(); c.restore();
}
function glow(L, p3, r, a, col = '255,120,40') {
  const p = L.project(p3); if (!p || a <= 0) return; const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${col},${0.7 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill();
}
function poly(L, pts3, col, a, lw = 8, dash = null) {   // project a 3D polyline and stroke it (with a dark outline)
  if (a <= 0) return; const c = L.ctx; const ps = pts3.map((p) => L.project(p)); c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round';
  for (const [w, s] of [[lw + 8, 'rgba(8,12,18,0.85)'], [lw, col]]) { c.lineWidth = w; c.strokeStyle = s; if (dash) c.setLineDash(dash); c.beginPath(); let pen = false; for (const p of ps) { if (!p) { pen = false; continue; } if (pen) c.lineTo(p[0], p[1]); else { c.moveTo(p[0], p[1]); pen = true; } } c.stroke(); }
  c.restore();
}
function title(L, a = 1) { L.text('Why are cooling towers', 540, 240, 84, '#ffffff', a); L.text('this SHAPE?', 540, 375, 140, COL.accent, a); }
function counter(L, n, a, pulse = 0) {   // "TOWERS STANDING" device
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(300, 420, 480, 190, 26); c.fill(); c.restore();
  L.text('TOWERS STANDING', 540, 470, 34, '#d6e4f0', a, 'center', 'JetBrains Mono', 6);
  L.text(`${n} / 8`, 540, 585, 110 * (1 + 0.25 * pulse), n < 8 ? COL.accent : '#ffffff', a);
}
const TOP = (k, y = HT) => v3(TW[k].x, y, TW[k].z);
const cutEdge = (c0, w) => { const i0 = Math.ceil((c0 + w) / (2 * Math.PI / NS) - 0.5); return (i0 + 0.5) * 2 * Math.PI / NS - Math.PI / NS * 1.05; };
function wallSection(L, k, a, y0, y1, th, col, alpha, lw = 4) {   // outline the inner + outer face of a cut wall (makes a thin section readable)
  const tw = TW[k]; for (const d of [-th / 2 - 0.03, th / 2 + 0.03]) { const pts = []; for (let y = y0; y <= y1; y += 1) pts.push(v3(tw.x + Math.cos(a) * (rad(y) + d), y, tw.z + Math.sin(a) * (rad(y) + d))); poly(L, pts, col, alpha, lw); }
}

// ---------- scenes ----------
const HOOK_CAM = [v3(-205, 12, -22), v3(55, 60, 0), 50];
export const SCENES = {
  h(L, t, T) {   // HOOK: between the front-row towers, the back-row tower wobbles in the gale, its windward face tears and it implodes
    const st = { [HOOK]: t >= 1.2 ? { u: t - 1.2 } : { wob: 1.2, stress: 0.6 + 0.4 * seg(t, 0, 1.2) } };
    for (const k of [B1, B3]) st[k] = { wob: 0.8, stress: 0.3 };
    camPath(L, [[0, ...HOOK_CAM], [1.3, v3(-200, 12, -21), v3(55, 58, 0), 50], [T, v3(-212, 34, -16), v3(55, 38, 0), 50]], t);
    world(L, t, st, { streak: { area: [-200, 160, -90, 90], yr: [4, 110] } });
    return (L) => {
      rain(L, t); title(L);
      const a0 = 1 - seg(t, 1.1, 1.3); glow(L, v3(27, 62, 0), 300, a0 * (0.5 + 0.35 * Math.sin(t * 12)));
      L.tag('85 MPH GALE  →', 540, 520, 40, '#ffffff', seg(t, 0, 0.15) * (1 - seg(t, 1.6, 1.9)));
      L.stamp('IT GIVES WAY', 540, 1270, '#ff8a3d', seg(t, 1.3, 1.5) * (1 - seg(t, T - 0.4, T - 0.1)), 70);
    };
  },
  q(L, t, T) {   // crane up over the station: one tower gone into dust, seven steaming in the storm; the question
    const st = { [HOOK]: { u: t + 2.6 } }; for (const k of [B1, B3]) st[k] = { wob: 0.8, stress: 0.3 };
    camPath(L, [[0, v3(-212, 34, -16), v3(55, 38, 0), 50], [T, v3(-380, 200, -330), v3(20, 20, 20), 50]], t);
    world(L, t + 3, st, { streak: { yr: [4, 120] } });
    return (L) => {
      rain(L, t); title(L);
      L.stamp('WHY THIS SHAPE?', 540, 600, '#d6e4f0', seg(t, 0.2, 0.45), 58, -0.04);
      L.stamp('HOW DID THE WIND WIN?', 540, 1180, '#ff8a3d', seg(t, L.P('q', 1, 0), L.P('q', 1, 0.3)), 56, 0.04);
    };
  },
  s1(L, t, T) {   // it's real: Ferrybridge, 1 Nov 1965 — looking down the back row, the towers fall one after another; counter 8 -> 5
    const ta = L.P('s1', 4, 0) - 0.6, tb = L.P('s1', 5, 0) - 0.5, tc = L.P('s1', 6, 0) - 0.5;
    const st = {}; const sw = { wob: 1, stress: 0.5 };
    st[HOOK] = t >= ta ? { u: t - ta } : sw; st[B1] = t >= tb ? { u: t - tb } : sw; st[B3] = t >= tc ? { u: t - tc } : sw;
    camPath(L, [[0, v3(150, 70, -390), v3(30, 45, 40), 46], [T, v3(185, 58, -360), v3(40, 40, 40), 48]], t);
    world(L, t, st, { streak: { yr: [4, 120] } });
    const n = 8 - (t >= ta + 0.3) - (t >= tb + 0.3) - (t >= tc + 0.3);
    const pulse = Math.max(...[ta, tb, tc].map((x) => (t >= x + 0.3 ? 1 - seg(t, x + 0.3, x + 0.6) : 0)));
    return (L) => {
      rain(L, t, 0.25);
      const a = seg(t, 0.05, 0.3);
      if (a > 0) { const c = L.ctx; c.save(); c.globalAlpha = a * (1 - seg(t, L.P('s1', 4, 0) - 0.65, L.P('s1', 4, 0) - 0.4)); c.fillStyle = 'rgba(10,18,28,0.88)'; c.beginPath(); c.roundRect(110, 230, 860, 330, 26); c.fill(); c.restore();
        const b = 1 - seg(t, L.P('s1', 4, 0) - 0.65, L.P('s1', 4, 0) - 0.4);
        L.text('FERRYBRIDGE, ENGLAND', 540, 320, 60, '#ffffff', a * b);
        L.text('1 NOVEMBER 1965', 540, 410, 56, COL.cyan, seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)) * b, 'center', 'JetBrains Mono', 8);
        L.text('GALE: 85 MPH', 540, 505, 56, COL.accent, seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.3)) * b, 'center', 'JetBrains Mono', 8); }
      counter(L, n, seg(t, L.P('s1', 4, 0) - 0.4, L.P('s1', 4, 0) - 0.15), pulse);
      for (const [k, x] of [[HOOK, ta], [B1, tb], [B3, tc]]) { const p = L.project(TOP(k, 70)); if (p) mark(L, clamp(p[0], 120, 960), clamp(p[1], 700, 1250), false, seg(t, x + 0.5, x + 0.8), 1.2); }
    };
  },
  s2(L, t, T) {   // X-ray cut-away of a front-row tower: the wall is just 5 inches; then the full 115 m height
    const t2 = L.P('s2', 2, 0);
    const st = { [HOOK]: { u: 30 }, [B1]: { u: 30 }, [B3]: { u: 30 }, [F2]: { cut: [Math.PI * 1.25, 0.32], wob: 0.4 } };
    const F = TW[F2], edgeA = cutEdge(Math.PI * 1.25, 0.32), ey = 30, er = rad(ey);
    const edge = v3(F.x + Math.cos(edgeA) * er, ey, F.z + Math.sin(edgeA) * er);
    const out = v3(Math.cos(edgeA), 0, Math.sin(edgeA)), tan = v3(-Math.sin(edgeA), 0, Math.cos(edgeA));
    if (t < t2) camPath(L, [[0, edge.clone().addScaledVector(tan, -22).addScaledVector(out, 3).add(v3(0, -4, 0)), edge.clone(), 26],
      [t2, edge.clone().addScaledVector(tan, -16).addScaledVector(out, 2.2).add(v3(0, -3, 0)), edge.clone(), 24]], t);
    else camPath(L, [[t2, edge.clone().addScaledVector(tan, -60).addScaledVector(out, 60).add(v3(0, 10, 0)), v3(F.x, 50, F.z), 52], [T, edge.clone().addScaledVector(tan, -120).addScaledVector(out, 110).add(v3(0, 30, 0)), v3(F.x, 58, F.z), 54]], t);
    world(L, t + 10, st, { streak: { on: t >= t2, yr: [4, 120] } });
    return (L) => {
      rain(L, t, 0.18);
      L.tag('X-RAY VIEW', 540, 250, 36, COL.cyan, seg(t, 0, 0.2) * (1 - seg(t, t2 - 0.2, t2)));
      if (t < t2) {
        const pa = L.project(edge.clone().addScaledVector(out, -TH0 / 2)), pb = L.project(edge.clone().addScaledVector(out, TH0 / 2));
        const a = seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3)); wallSection(L, F2, edgeA, LEG + 1, 75, TH0, COL.accent, a, 3);
        if (pa && pb) { const mx = (pa[0] + pb[0]) / 2, my = Math.min(pa[1], pb[1]); L.arrow(mx - 200, my, Math.min(pa[0], pb[0]) - 10, my, '#ffffff', a, 9); L.arrow(mx + 200, my, Math.max(pa[0], pb[0]) + 10, my, '#ffffff', a, 9); }
        L.stamp('5 INCHES', 540, 470, '#ff8a3d', a, 100);
        L.tag('OF CONCRETE', 540, 590, 44, '#ffffff', seg(t, L.P('s2', 1, 0.4), L.P('s2', 1, 0.7)));
      } else {
        const a = seg(t, t2, t2 + 0.4), p0 = L.project(v3(F.x, 0, F.z).addScaledVector(out, rad(0) + 8)), p1 = L.project(v3(F.x, HT, F.z).addScaledVector(out, rad(HT) + 8));
        if (p0 && p1) { const x = Math.min(980, Math.max(p0[0], p1[0]) + 60); const yt = lerp(p0[1], p1[1], seg(t, t2, L.P('s2', 2, 0.6)));
          L.arrow(x, p0[1], x, yt, COL.cyan, a, 9); L.arrow(x, yt, x, p0[1], COL.cyan, a * seg(t, L.P('s2', 2, 0.5), L.P('s2', 2, 0.7)), 9); }
        L.stamp('115 METRES TALL', 540, 330, '#6fd3ff', seg(t, L.P('s2', 2, 0.1), L.P('s2', 2, 0.4)), 70);
        L.tag('WALL: 5 INCHES', 540, 450, 40, COL.accent, seg(t, L.P('s2', 2, 0.4), L.P('s2', 2, 0.7)));
      }
    };
  },
  s3(L, t, T) {   // the curve: orbit a front-row tower; orange hoop rings + the pinched profile drawn on; streaks bend around it
    const st = { [HOOK]: { u: 30 }, [B1]: { u: 30 }, [B3]: { u: 30 } };
    const F = TW[F2], ang = Math.PI - 0.22 + 0.36 * (t / T);
    cam(L, v3(F.x + Math.cos(ang) * 265, 48 + 14 * (t / T), F.z + Math.sin(ang) * 265), v3(F.x, 60, F.z), 48);
    world(L, t + 15, st, { streak: { yr: [4, 120], area: [-300, 200, -100, 220] } });
    return (L) => {
      rain(L, t, 0.12);
      L.stamp('THE CURVE!', 540, 300, '#ff8a3d', seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.25)) * (1 - seg(t, L.P('s3', 2, 0) - 0.2, L.P('s3', 2, 0))), 92);
      const ha = seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.5)); const camA = Math.atan2(L.camera.position.z - F.z, L.camera.position.x - F.x);   // "round": hoop rings (near half only)
      for (const y of [20, 50, 88, 110]) { const pts = []; for (let i = 0; i <= 32 * ha; i++) { const a = camA - 1.45 + 2.9 * i / 32; pts.push(v3(F.x + Math.cos(a) * (rad(y) + 0.5), y, F.z + Math.sin(a) * (rad(y) + 0.5))); } if (pts.length > 1) poly(L, pts, '#ffb347', ha, 6); }
      const pa = seg(t, L.P('s3', 4, 0), L.P('s3', 4, 0.6));   // "pinched": the profile on the near side
      for (const da of [-1.35, 1.35]) { const pts = []; for (let y = LEG; y <= HT; y += 3) pts.push(v3(F.x + Math.cos(camA + da) * (rad(y) + 0.6), y, F.z + Math.sin(camA + da) * (rad(y) + 0.6))); poly(L, pts.slice(0, Math.ceil(pts.length * pa) + 1), COL.cyan, pa, 9); }
      L.tag('ROUND', 540, 300, 46, '#ffb347', ha * (1 - seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.2))));
      L.tag('+ PINCHED WAIST', 540, 390, 46, COL.cyan, pa * (1 - seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.2))));
      L.stamp('THIN BUT STIFF', 540, 340, '#5fe08a', seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.3)), 76);
    };
  },
  s4(L, t, T) {   // wait — straight lines: twist the top ring of 36 straight sticks; the hyperboloid appears; ghost surface fades in
    const phi = 2.05 * seg(t, 0.25, L.P('s4', 2, 0.9)), ga = seg(t, L.P('s4', 3, 0), L.P('s4', 3, 0.6));
    const h = rodsUpdate(phi, ga);
    const ang = -1.0 + 0.7 * (t / T); const c = v3(RODX, h / 2 + 2, RODZ);
    cam(L, v3(RODX + Math.cos(ang) * 95, 22 + 8 * (t / T), RODZ + Math.sin(ang) * 95), c, 46);
    world(L, t, {}, { wind: 0.3, sky: 'storm', rods: true, puff: false });
    return (L) => {
      L.text('WAIT...', 540, 520, 96, '#ffffff', seg(t, 0, 0.15) * (1 - seg(t, L.P('s4', 1, 0) - 0.15, L.P('s4', 1, 0))));
      L.stamp('STRAIGHT LINES!', 540, 300, '#ff8a3d', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.25)), 84);
      L.tag(`TWIST: ${Math.round(phi * 180 / Math.PI)}°`, 540, 1150, 44, '#ffffff', seg(t, 0.3, 0.5));
      L.stamp('SAME SHAPE', 540, 430, '#6fd3ff', seg(t, L.P('s4', 3, 0.3), L.P('s4', 3, 0.6)), 64);
    };
  },
  s5(L, t, T) {   // plan view: the gale squeezes between the front row and swirls into the back row; the three back-row towers fall
    const t3 = L.P('s5', 3, 0);
    const st = {}; for (const k of [HOOK, B1, B3]) st[k] = t >= t3 - 0.4 ? { u: (t - t3 + 0.4) * 1.6 + 0.5 } : { wob: 1.2, stress: seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.6)) };
    camPath(L, [[0, v3(0, 640, 30.5), v3(0, 0, 30), 52], [T, v3(0, 600, 30.5), v3(0, 0, 30), 52]], t);
    L.camera.up.set(0, 0, -1); L.look(L.camera.position.clone(), L.camera.position.clone().setY(0), L.camera.fov);
    world(L, t + 20, st, { streak: { yr: [60, 70], speed: 70, op: 0.7, area: [-320, 280, -260, 320] }, puff: false });
    return (L) => {
      const cc = L.ctx;
      L.tag('VIEW FROM ABOVE', 540, 250, 36, COL.cyan, seg(t, 0, 0.2));
      const wa = seg(t, 0.1, 0.4); L.tag('WIND', 150, 330, 40, '#ffffff', wa); L.arrow(80, 390, 260, 390, '#ffffff', wa, 10);
      const sa = seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.5));   // swirls: from the gaps of the front row into the back row
      for (const z of [-120, 0, 120]) {
        const c0 = v3(5, 0, z); const pts = []; for (let i = 0; i <= 40; i++) { const a = t * 4 + i * 0.32, r = 4 + i * 0.75; pts.push(c0.clone().add(v3(Math.cos(a) * r, 0, Math.sin(a) * r))); }
        poly(L, pts, COL.accent, sa, 7);
        const p0 = L.project(v3(-55, 0, z)), p1 = L.project(v3(30, 0, z)); if (p0 && p1) L.arrow(p0[0], p0[1], p1[0], p1[1], COL.accent, sa, 11);
      }
      const fa = seg(t, L.P('s5', 1, 0.3), L.P('s5', 1, 0.7)) * (1 - seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.2)));
      for (const k of [0, 1, 2, 3]) { const p = L.project(v3(TW[k].x, 0, TW[k].z)); if (p) L.tag('FRONT', p[0], p[1] + 12, 30, '#d6e4f0', fa); }
      for (const k of [4, 5, 6, 7]) { const p = L.project(v3(TW[k].x, 0, TW[k].z)); if (p) L.tag('BACK', p[0], p[1] + 12, 30, COL.accent, fa); }
      const xa = seg(t, t3 + 0.3, t3 + 0.6); for (const k of [HOOK, B1, B3]) { const p = L.project(v3(TW[k].x, 0, TW[k].z)); if (p) mark(L, p[0], p[1], false, xa, 1.1); }
      for (const k of [0, 1, 2, 3, 7]) { const p = L.project(v3(TW[k].x, 0, TW[k].z)); if (p) mark(L, p[0], p[1], true, seg(t, L.P('s5', 4, 0.3), L.P('s5', 4, 0.6)) * 0.85, 0.8); }
      L.stamp('ALL 3: BACK ROW', 540, 1060, '#ff8a3d', seg(t, L.P('s5', 4, 0.2), L.P('s5', 4, 0.5)), 70);
      void cc;
    };
  },
  s6(L, t, T) {   // the design wind: a 1-minute AVERAGE (flat line) vs the real GUSTS (spikes) — the tower flinches on every spike
    const gust = (x) => 0.45 + 0.18 * Math.sin(x * 1.7) + 0.12 * Math.sin(x * 4.3 + 1) + 0.55 * Math.max(0, Math.sin(x * 2.1 - 1)) ** 6 + 0.4 * Math.max(0, Math.sin(x * 1.3 + 2)) ** 8;
    const now = gust(t * 2.2 + 3);
    const st = { [HOOK]: { wob: 0.6 + 1.8 * clamp((now - 0.6) * 2), stress: clamp((now - 0.55) * 1.8) } };
    camPath(L, [[0, v3(-215, 16, 150), v3(55, 50, 0), 50], [T, v3(-200, 20, 135), v3(55, 52, 0), 50]], t);
    world(L, t + 30, st, { streak: { yr: [4, 120], speed: 40 + 60 * now, op: 0.3 + 0.3 * now, area: [-260, 200, -150, 260] } });
    return (L) => {
      rain(L, t, 0.22);
      const c = L.ctx, x0 = 100, x1 = 980, y0 = 260, y1 = 640, a = seg(t, 0, 0.25);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x0 - 30, y0 - 80, x1 - x0 + 60, y1 - y0 + 130, 24); c.fill();
      const ys = (v) => y1 - v * (y1 - y0) / 1.3, avg = 0.62;
      c.setLineDash([18, 14]); c.lineWidth = 7; c.strokeStyle = COL.cyan; c.beginPath(); c.moveTo(x0, ys(avg)); c.lineTo(x1, ys(avg)); c.stroke(); c.setLineDash([]);
      const reveal = seg(t, 0.2, 1.4), spk = seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3));
      if (reveal > 0) { c.lineWidth = 6; c.strokeStyle = '#ffffff'; c.beginPath(); const n = 120; for (let i = 0; i <= n * reveal; i++) { const u = i / n, v = gust((t * 2.2 + 3) - (1 - u) * 6); i ? c.lineTo(x0 + u * (x1 - x0), ys(v)) : c.moveTo(x0 + u * (x1 - x0), ys(v)); } c.stroke();
        for (let i = 0; i <= n * reveal; i++) { const u = i / n, v = gust((t * 2.2 + 3) - (1 - u) * 6); if (v > 0.95 && spk > 0) { c.globalAlpha = a * spk; c.fillStyle = '#ff6a3a'; c.beginPath(); c.arc(x0 + u * (x1 - x0), ys(v), 9 + 5 * spk, 0, 7); c.fill(); c.globalAlpha = a; } } }
      c.restore();
      L.text('DESIGN: 1-MINUTE AVERAGE', 540, y0 - 28, 34, COL.cyan, a, 'center', 'JetBrains Mono', 6);
      L.text('REAL WIND', 540, y1 + 30, 40, '#ffffff', reveal * (1 - spk), 'center', 'JetBrains Mono', 6); L.text('GUSTS!', 540, y1 + 30, 44, '#ff8a3d', spk, 'center', 'JetBrains Mono', 6);
      glow(L, v3(27, 62, 0), 260, clamp((now - 0.8) * 2) * seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)));
      L.stamp('NOT THE GUSTS!', 540, 1150, '#ff8a3d', seg(t, L.P('s6', 1, 0.5), L.P('s6', 1, 0.8)), 76);
    };
  },
  s7(L, t, T) {   // the fix: B2 rebuilt ring by ring (slipform), then a standing tower gets extra concrete from the bottom up
    const t1 = L.P('s7', 1, 0), t2 = L.P('s7', 2, 0);
    const b = seg(t, 0.1, t2 - 0.2);
    const st = { [B1]: { u: 30 }, [B3]: { u: 30 } };
    if (t < t2) { st[HOOK] = { build: b * 0.999 }; camPath(L, [[0, v3(-20, 30, -250), v3(55, 45, 0), 50], [t2, v3(-5, 40, -235), v3(55, 55, 0), 50]], t); }
    else {
      const up = seg(t, t2 + 0.1, T - 0.3) * (HT + 6);
      st[HOOK] = {}; st[F2] = { cut: [Math.PI * 1.25, 0.32], thick: (y) => (y < up ? 0.6 : TH0), newc: (y) => (y < up ? 1 : 0) };
      const F = TW[F2], eA = cutEdge(Math.PI * 1.25, 0.32), o = v3(Math.cos(eA), 0, Math.sin(eA)), tn = v3(-Math.sin(eA), 0, Math.cos(eA)), e0 = v3(F.x + o.x * rad(30), 30, F.z + o.z * rad(30));
      camPath(L, [[t2, e0.clone().addScaledVector(tn, -45).addScaledVector(o, 14).add(v3(0, 6, 0)), e0.clone().add(v3(0, 4, 0)), 36], [T, e0.clone().addScaledVector(tn, -70).addScaledVector(o, 30).add(v3(0, 20, 0)), e0.clone().add(v3(0, 30, 0)), 48]], t); S7E = { eA, up };
    }
    world(L, t + 40, st, { wind: 0.4, sky: 'storm', puff: true });
    return (L) => {
      L.stamp('THE FIX', 540, 290, '#5fe08a', seg(t, 0, 0.2) * (1 - seg(t, t1 - 0.2, t1)), 84);
      if (t < t2) { L.stamp('REBUILT STRONGER', 540, 290, '#6fd3ff', seg(t, t1, t1 + 0.25), 70); L.tag('THE FALLEN THREE', 540, 410, 40, '#ffffff', seg(t, t1 + 0.2, t1 + 0.5));
        const p = L.project(v3(55, LEG + (HT - LEG) * b, 0)); if (p && b < 0.99) L.tag('▲ RISING', clamp(p[0] + 200, 200, 880), p[1], 32, '#ffd23f', 0.9); }
      else { wallSection(L, F2, S7E.eA, LEG + 1, Math.min(HT, S7E.up), 0.6, '#5fe08a', seg(t, t2, t2 + 0.3), 3); L.stamp('EXTRA CONCRETE', 540, 290, '#ff8a3d', seg(t, t2, t2 + 0.25), 76); L.tag('THE OTHER FIVE · ALL THE WAY UP', 540, 410, 36, '#ffffff', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.3))); }
    };
  },
  s8(L, t, T) {   // callback: the hook collapse ✗ -> all eight standing and steaming under a clearing evening sky ✓, slogan
    const t1 = L.P('s8', 1, 0);
    if (t < t1) {
      const st = { [HOOK]: { u: 0.3 + t * 1.2 } }; for (const k of [B1, B3]) st[k] = { wob: 0.8 };
      cam(L, ...HOOK_CAM); world(L, t + 1.3, st, { streak: { area: [-200, 160, -90, 90], yr: [4, 110] } });
      return (L) => { rain(L, t); L.text('REMEMBER THIS?', 540, 330, 84, COL.accent, seg(t, 0, 0.2)); mark(L, 540, 1080, false, seg(t, 0.3, 0.5), 2); };
    }
    const ang = 2.6 + 0.25 * (t - t1) / (T - t1);
    cam(L, v3(Math.cos(ang) * 420, 70 + 30 * (t - t1) / (T - t1), Math.sin(ang) * 420), v3(0, 45, 30), 50);
    world(L, t, {}, { wind: 0.3, sky: 'calm' });
    return (L) => {
      mark(L, 540, 1130, true, seg(t, t1 + 0.2, t1 + 0.4) * (1 - seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.2))), 2);
      L.tag('THE CURVE: STANDS UP', 540, 330, 44, '#5fe08a', seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3)) * (1 - seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.2))));
      L.tag('THE WIND: HOW THIN IS TOO THIN', 540, 420, 40, COL.accent, seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.3)) * (1 - seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.2))));
      L.stamp('BUILT LIKE THAT', 540, 380, '#ff8a3d', seg(t, L.P('s8', 3, 0.45), L.P('s8', 3, 0.75)), 80);
    };
  },
  s9(L, t, T) {   // pick one: STEAM or SMOKE? + next teaser; slow low orbit at sunset
    const ang = 2.85 + 0.2 * t / T;
    cam(L, v3(Math.cos(ang) * 330, 18 + 6 * t / T, Math.sin(ang) * 330), v3(0, 70, 20), 52);
    world(L, t + 9, {}, { wind: 0.3, sky: 'calm' });
    return (L) => {
      L.stamp('BUILT LIKE THAT', 540, 290, '#ff8a3d', seg(t, 0, 0.3), 56);
      L.text('WHAT COMES OUT?', 540, 520 + 8 * Math.sin(t * 3), 92, COL.accent, seg(t, 0.1, 0.4));
      const yn = seg(t, L.P('s9', 0, 0.3), L.P('s9', 0, 0.8));
      [['STEAM', '#6fd3ff', 300], ['SMOKE', '#c9c3b8', 780]].forEach(([s_, col, x], i) => { if (!yn) return; const c = L.ctx; const p = 1 + 0.06 * Math.sin(t * 6 + i * 3); c.save(); c.translate(x, 680); c.scale(p, p); c.globalAlpha = yn; c.fillStyle = col; c.beginPath(); c.roundRect(-190, -62, 380, 114, 24); c.fill(); c.restore(); L.text(s_, x, 704, 72, '#10161e', yn, 'center', 'Space Grotesk', 0); });
      L.tag('💬 COMMENT BELOW', 540, 830, 40, '#ffffff', seg(t, L.P('s9', 2, 0), L.P('s9', 2, 0.4)));
      L.tag('NEXT: THE GIANT BALL INSIDE A SKYSCRAPER', 540, 1230, 34, COL.accent, seg(t, L.P('s9', 3, 0), L.P('s9', 3, 0.4)));
    };
  },
};
