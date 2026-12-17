// ep06 low-poly: Why is there a giant ball inside this skyscraper? — Taipei 101's 660-tonne tuned mass damper, Typhoon Soudelor (Aug 2015).
// New for this episode (distinct from ep03–ep05, which all opened outdoors on a collapse and craned up):
// - first INTERIOR hook: the damper hall ~90 floors up, the gold ball swinging past a foreground railing while the city tilts
//   behind rain-streaked glass; the room is a child of the swaying tower, so the camera rolls with the building like real footage;
// - one continuous pull-out through the glass to the whole tower bending in the typhoon (the top section turns to x-ray glass so
//   the ball stays visible inside);
// - a dusk storm city kit (instanced lit buildings, river, dark hills), a tower kit with per-section bending (sway(y) = S·(y/H)²),
//   a 41-plate ball that can assemble plate by plate, cables + hydraulic dampers re-aimed every frame;
// - HUD devices: spirit-level "seasick" bubble, energy bars on a side-by-side NO BALL / WITH BALL comparison.
// Sway in exterior shots is exaggerated for visibility and labelled "sway exaggerated" on screen.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Clouds } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 'q', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.12, tail: 0.22,
  extra: { h: 0.45, q: 0.9, s1: 0.3, s8: 1.0 },
  hot: ['swing', '660-tonne', '660', 'tonnes', 'steel', 'ball', 'skyscraper', 'giant', 'taipei', '2015', 'typhoon', 'soudelor', '100', 'metre',
        'full', 'sway', 'skinny', 'pushes', 'leans', 'springs', 'back', '101', '508', 'top', 'seasick', '90', 'floors', 'hung', '41', 'plates',
        'pendulum', 'wait', 'stop', 'time', 'other', 'fights', 'energy', '40', 'percent', 'remember', 'job', 'bends', 'reason', 'terrifying',
        'awesome', 'comment', 'train', 'wheels', 'cones'],
  sfx: (L) => [   // [scene, seconds into scene, kind, gain] -> engine/lowpoly/mix_lowpoly.py
    ['h', 0.0, 'rain', 0.5], ['h', 0.0, 'wind', 0.55], ['h', 0.9, 'creak', 0.6], ['h', 2.6, 'creak', 0.5], ['h', 3.4, 'wind', 0.45],
    ['q', 0.2, 'whoosh', 0.6], ['q', 0.9, 'wind', 0.6],
    ['s1', 0.0, 'rain', 0.4], ['s1', L.P('s1', 2, 0), 'wind', 0.6], ['s1', L.P('s1', 3, 0), 'wind', 0.6], ['s1', L.P('s1', 4, 0) - 0.2, 'creak', 0.6],
    ['s2', L.P('s2', 3, 0), 'wind', 0.5], ['s2', L.P('s2', 5, 0), 'creak', 0.35],
    ['s3', 0.2, 'wind', 0.35], ['s3', L.P('s3', 2, 0), 'creak', 0.4],
    ['s4', L.P('s4', 3, 0), 'clank', 0.35], ['s4', L.P('s4', 3, 0.5), 'clank', 0.3], ['s4', L.P('s4', 4, 0), 'thud', 0.5], ['s4', L.P('s4', 5, 0), 'creak', 0.4],
    ['s5', 0.1, 'whoosh', 0.35], ['s5', L.P('s5', 3, 0), 'wind', 0.45], ['s5', L.P('s5', 4, 0), 'creak', 0.45],
    ['s6', 0.2, 'wind', 0.55], ['s6', L.P('s6', 1, 0), 'thud', 0.35],
    ['s7', 0.0, 'rain', 0.45], ['s7', 0.3, 'creak', 0.5], ['s7', L.P('s7', 2, 0), 'whoosh', 0.4], ['s7', L.P('s7', 4, 0.4), 'thud', 0.4],
  ],
};
export const SRC = [
  ['h', 1, 'SOURCES: Wikipedia (Taipei 101) · Business Insider'],
  ['s1', 0, 'SOURCES: Wikipedia (Taipei 101) · ArchDaily · Gizmodo'], ['s1', 3, 'SOURCES: ArchDaily · Business Insider'],
  ['s1', 4, 'SOURCES: Wikipedia · ArchDaily · Gizmodo'],
  ['s2', 1, 'SOURCES: Business Insider · Practical Engineering'],
  ['s3', 0, 'SOURCES: Wikipedia (Taipei 101) · Business Insider'], ['s3', 2, 'SOURCES: Business Insider · Wikipedia (Tuned mass damper)'],
  ['s4', 1, 'SOURCES: Wikipedia · Gizmodo · ArchDaily'], ['s4', 3, 'SOURCES: Wikipedia (Taipei 101) · Business Insider'],
  ['s5', 2, 'SOURCES: Business Insider · Wikipedia (Tuned mass damper)'],
  ['s6', 0, 'SOURCES: Practical Engineering · Wikipedia (TMD)'], ['s6', 1, 'SOURCES: Wikipedia (Taipei 101) · Business Insider'],
];

// ---------- tower kit ----------
const HR = 449, BR = 2.75, ROOM_Y = 380;                     // roof height, ball radius (5.5 m), damper hall floor (local origin)
const SQ = Math.SQRT1_2;
const PROFILE = [[0, 90, 62, 50]];                           // [y0, y1, side bottom, side top]
for (let i = 0; i < 8; i++) PROFILE.push([90 + 32 * i, 122 + 32 * i, 40, 51]);   // eight flared stacked sections
PROFILE.push([346, 380, 36, 33], [380, 415, 31, 31], [415, 449, 26, 22]);
const ROOMSEG = 10;                                           // index of [380, 415]
const swayX = (S, y) => S * (y / HR) ** 2, swayA = (S, y) => Math.atan(S * 2 * y / (HR * HR));
let TA = null, TB = null, CITY = null, CL = null, SKY = null, STRK = null;
function rngf(seed) { let s = seed % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; }
function facadeTex(seed) {
  const R = rngf(seed);
  return canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = '#2f5f61'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) {
      const lit = R() < 0.42; g.fillStyle = lit ? (R() < 0.7 ? '#ffd890' : '#cfe8ff') : (R() < 0.5 ? '#3d7476' : '#29514f');
      g.fillRect(c * 8 + 1, r * 8 + 2, 6, 5);
    }
    g.fillStyle = '#1d3c3c'; for (let r = 0; r < 16; r++) g.fillRect(0, r * 8, w, 1);
  });
}
function buildTower(L, x0, z0, seed) {
  const root = new THREE.Group(); root.position.set(x0, 0, z0); L.scene.add(root);
  const base = facadeTex(seed); const segs = [];
  PROFILE.forEach(([y0, y1, s0, s1], i) => {
    const h = y1 - y0, tx = base.clone(); tx.needsUpdate = true; tx.repeat.set(4, h / 34);
    const m = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.15, flatShading: true });
    const g = new THREE.CylinderGeometry(s1 * SQ, s0 * SQ, h, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, h / 2, 0);
    const grp = new THREE.Group(); root.add(grp);
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; grp.add(mesh);
    if (i >= 1 && i <= 8) {   // a dark ledge at the bottom of each flared section (reads as the stacked "pagoda" rhythm)
      const lg = new THREE.CylinderGeometry(s0 * SQ + 0.6, s0 * SQ + 0.6, 1.4, 4); lg.rotateY(Math.PI / 4); const ledge = new THREE.Mesh(lg, L.mat(0x1f3a3b)); ledge.position.y = 0.7; grp.add(ledge);
    }
    segs.push({ grp, y0, mesh, m });
  });
  const sp = new THREE.Group(); root.add(sp);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.2, 59, 8), L.mat(0x9aa6ab)); spire.position.y = 29.5; sp.add(spire);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff5040, emissive: 0xff3020, emissiveIntensity: 1 })); tip.position.y = 59; sp.add(tip);
  segs.push({ grp: sp, y0: HR, mesh: spire });
  const T = { root, segs, S: 0 };
  T.sway = (S) => { T.S = S; for (const s of segs) { s.grp.position.set(swayX(S, s.y0), s.y0, 0); s.grp.rotation.z = -swayA(S, s.y0); } root.updateMatrixWorld(true); };
  T.xray = (a) => {   // 0 = solid glass, 1 = see-through top section (ball visible inside)
    const s = segs[ROOMSEG]; s.m.transparent = a > 0; s.m.opacity = Math.max(0.15, 1 - 0.62 * a); s.m.depthWrite = a < 0.5; s.m.needsUpdate = true;
  };
  T.sway(0); return T;
}
// ---------- damper hall (child of the [380,415] section, so it rolls with the tower) ----------
function buildHall(L, T, withShell) {
  const grp = T.segs[ROOMSEG].grp; const hall = new THREE.Group(); grp.add(hall);
  const shell = new THREE.Group(), mech = new THREE.Group(); hall.add(shell); hall.add(mech);
  const nm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.7, metalness: 0.1, ...o });
  const add = (parent, geo, m, x, y, z) => { const ms = new THREE.Mesh(geo, m); ms.position.set(x, y, z); parent.add(ms); return ms; };
  if (withShell) {
    add(shell, new THREE.BoxGeometry(30, 0.6, 30), nm(0x3b4248), 0, -0.3, 0);                 // floor
    add(shell, new THREE.BoxGeometry(30, 0.8, 30), nm(0x2a3036), 0, 25.4, 0);                 // ceiling
    for (let i = -3; i <= 3; i++) add(shell, new THREE.BoxGeometry(0.5, 0.9, 30), nm(0x4d555c), i * 4, 24.6, 0);   // ceiling beams
    // gallery ring at y = 9 (square slab with a round hole) + railing; the viewer stands here
    const sh = new THREE.Shape(); sh.moveTo(-15, -15); sh.lineTo(15, -15); sh.lineTo(15, 15); sh.lineTo(-15, 15); sh.lineTo(-15, -15);
    const hole = new THREE.Path(); hole.absarc(0, 0, 8.5, 0, Math.PI * 2, true); sh.holes.push(hole);
    const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 40 }); gg.rotateX(-Math.PI / 2);
    const tile = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#353b41'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f464d'; g.fillRect(3, 3, w - 6, h - 6); g.fillStyle = 'rgba(255,220,170,0.06)'; g.fillRect(3, 3, w - 6, 14); }); tile.repeat.set(0.4, 0.4);
    add(shell, gg, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35, metalness: 0.2 }), 0, 8.5, 0);
    const rail = add(shell, new THREE.TorusGeometry(8.6, 0.09, 6, 64), nm(0xc8ccd0, { metalness: 0.5, roughness: 0.3 }), 0, 10.1, 0); rail.rotation.x = Math.PI / 2;
    const rail2 = add(shell, new THREE.TorusGeometry(8.6, 0.05, 6, 64), nm(0xc8ccd0, { metalness: 0.5 }), 0, 9.6, 0); rail2.rotation.x = Math.PI / 2;
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; add(shell, new THREE.CylinderGeometry(0.05, 0.05, 1.1, 5), nm(0xc8ccd0), Math.cos(a) * 8.6, 9.55, Math.sin(a) * 8.6); }
    // glass walls: mullions + spandrels + a faint pane
    const mull = nm(0x2b3238), span = nm(0x1f252b), glass = new THREE.MeshStandardMaterial({ color: 0xa8c8d0, transparent: true, opacity: 0.1, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const along = nx !== 0 ? 'z' : 'x';
      for (let k = -6; k <= 6; k++) { const m = add(shell, new THREE.BoxGeometry(0.25, 25, 0.25), mull, 0, 12.5, 0); m.position[along] = k * 2.5; if (nx) m.position.x = 15 * nx; else m.position.z = 15 * nz; }
      for (const [y, h] of [[0.4, 0.8], [9.0, 1.2], [17.5, 0.5], [24.6, 0.9]]) { const b = add(shell, new THREE.BoxGeometry(nx ? 0.3 : 30, h, nx ? 30 : 0.3), span, 15 * nx, y, 15 * nz); }
      const pane = add(shell, new THREE.PlaneGeometry(30, 25), glass, 15 * nx, 12.5, 15 * nz); pane.rotation.y = nx ? -Math.PI / 2 * nx : (nz > 0 ? Math.PI : 0);
    }
    const lamp = new THREE.PointLight(0xffe0b0, 2.2, 0, 0); lamp.position.set(0, 20, -4); shell.add(lamp);
    const lamp2 = new THREE.PointLight(0xbfd8ff, 0.9, 0, 0); lamp2.position.set(0, 4, 10); shell.add(lamp2);
    shell.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  }
  const shellMats = new Set(); shell.traverse((o) => { if (o.material) shellMats.add(o.material); }); shellMats.forEach((m) => (m.userData.o0 = m.opacity));
  // the ball: 41 stacked plates (spherical outline), cradle ring, cables up to the ceiling, 8 hydraulic dampers to the floor, bumper ring
  const ball = new THREE.Group(); mech.add(ball); const plates = [];
  const gold1 = nm(0xe0b03a, { roughness: 0.35, metalness: 0.3, emissive: 0x3a2806 }), gold2 = nm(0xc99a2a, { roughness: 0.35, metalness: 0.3, emissive: 0x2e1f04 });
  for (let i = 0; i < 41; i++) {
    const y = -BR + (i + 0.5) * (2 * BR / 41), r = Math.sqrt(Math.max(0.02, BR * BR - y * y)) + 0.02;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2 * BR / 41 * 0.94, 32), i % 2 ? gold1 : gold2); p.position.y = y; ball.add(p); plates.push(p);
  }
  const steel = nm(0x5d666e, { metalness: 0.4, roughness: 0.45 });
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(BR + 0.12, 0.16, 6, 40), steel); cradle.rotation.x = Math.PI / 2; ball.add(cradle);
  const cables = []; for (let i = 0; i < 8; i++) { const c = L.rod(0.07, 0x9aa3aa, 5); mech.add(c); cables.push(c); }
  const dampers = []; for (let i = 0; i < 8; i++) { const d = L.rod(0.22, 0x6f8aa0, 6); mech.add(d); dampers.push(d); }
  const bump = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.22, 6, 40), steel); bump.rotation.x = Math.PI / 2; bump.position.y = 7.4; mech.add(bump);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const pst = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7.4, 6), steel); pst.position.set(Math.cos(a) * 3.6, 3.7, Math.sin(a) * 3.6); mech.add(pst); }
  mech.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  const H = { hall, shell, mech, ball, plates, cables, dampers, cradle, bx: 0, CY: 11 };
  H.fade = (a) => shellMats.forEach((m) => { m.transparent = a < 1 || m.userData.o0 < 1; m.opacity = m.userData.o0 * a; m.depthWrite = a > 0.95 && m.userData.o0 >= 1; });
  H.set = (bx, assemble = 41) => {     // bx = ball displacement along x (room-local metres), assemble = plates shown
    const Lc = 18 - BR, by = Lc - Math.sqrt(Lc * Lc - bx * bx);
    ball.position.set(bx, H.CY + by, 0); ball.rotation.z = Math.atan2(bx, Lc) * 0.3;
    plates.forEach((p, i) => { p.visible = i < assemble; });
    const full = assemble >= 41; cradle.visible = full;
    cables.forEach((c, i) => { const a = (i >> 1) / 4 * Math.PI * 2 + Math.PI / 4 + (i & 1 ? 0.12 : -0.12); c.visible = full;
      L.setRod(c, v3(bx + Math.cos(a) * (BR + 0.1), H.CY + by, Math.sin(a) * (BR + 0.1)), v3(Math.cos(a) * (BR + 0.6), 25, Math.sin(a) * (BR + 0.6))); });
    dampers.forEach((d, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; d.visible = full;
      L.setRod(d, v3(bx + Math.cos(a) * 1.4, H.CY + by - BR + 0.5, Math.sin(a) * 1.4), v3(Math.cos(a) * 5.6, 0.3, Math.sin(a) * 5.6)); });
  };
  H.set(0); return H;
}
// ---------- city, hills, river ----------
function buildCity(L) {
  const R = rngf(5);
  const tex = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#4a5157'; g.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const lit = R() < 0.5; g.fillStyle = lit ? (R() < 0.75 ? '#ffcf7a' : '#d8ecff') : '#2b3136'; g.fillRect(c * 8 + 2, r * 5 + 2, 5, 3); } });
  const n = 2400, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.8, flatShading: true }), n);
  mesh.receiveShadow = true; mesh.castShadow = true; const m4 = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
  for (let tries = 0; tries < n * 3 && k < n; tries++) {
    const x = (R() - 0.5) * 3000, z = (R() - 0.5) * 3000, d = Math.hypot(x, z);
    if (d > 1500 || d < 55 || Math.hypot(x + 170, z) < 50 || Math.abs(z - 260 - 60 * Math.sin(x / 260)) < 35) continue;   // keep the towers' plots and the river clear
    const tall = R() < 0.06, w = 14 + R() * 22, dd = 14 + R() * 22, h = tall ? 80 + R() * 120 : 12 + R() * 45 * (1 - d / 2200);
    m4.compose(v3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), (R() < 0.5 ? 0 : 0.05)), v3(w, h, dd)); mesh.setMatrixAt(k, m4);
    col.setHSL(0.58 + R() * 0.06, 0.08, 0.55 + R() * 0.3); mesh.setColorAt(k, col); k++;
  }
  mesh.count = k; L.scene.add(mesh);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), L.mat(0x262e2c)); ground.receiveShadow = true; L.scene.add(ground);
  const rv = []; for (let x = -1700; x <= 1700; x += 40) rv.push(new THREE.Vector2(x, 260 + 60 * Math.sin(x / 260)));
  const pts = []; rv.forEach((p) => pts.push(v3(p.x, 0.3, p.y - 28))); rv.slice().reverse().forEach((p) => pts.push(v3(p.x, 0.3, p.y + 28)));
  const rs = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, -p.z))); const rg = new THREE.ShapeGeometry(rs); rg.rotateX(-Math.PI / 2);
  const river = new THREE.Mesh(rg, L.mat(0x1d3440, { roughness: 0.25, metalness: 0.3 })); river.position.y = 0.3; L.scene.add(river);
  // the basin's dark green hills (no snow), ring around the city
  const RR = rngf(9), hm = new THREE.MeshStandardMaterial({ color: 0x2f4a3a, flatShading: true, roughness: 1 });
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2 + RR() * 0.15, h = 220 + RR() * 300, r = 300 + RR() * 260;
    const g = new THREE.ConeGeometry(r, h, 8, 3); const p = g.attributes.position.array; for (let q = 0; q < p.length; q += 3) if (p[q + 1] > -h / 2 + 1) { p[q] += (RR() - 0.5) * r * 0.3; p[q + 2] += (RR() - 0.5) * r * 0.3; }
    g.computeVertexNormals(); const mm = new THREE.Mesh(g, hm); mm.position.set(Math.cos(a) * 2300, h / 2 - 30, Math.sin(a) * 2300); L.scene.add(mm); }
  return mesh;
}
function mkSky(top, hor) { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.72, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return { tx, fog: new THREE.Color(hor) }; }

export function setup(L) {
  window.__L = L;
  L.sky('#1b2530', '#5b6870', 500, 2600); L.lights(v3(-0.5, 1, -0.7), 320);
  L.sun.intensity = 1.1; L.sun.color.set(0xcfdbe4); L.sun.shadow.mapSize.set(4096, 4096);
  SKY = { storm: mkSky('#1b2530', '#5b6870'), calm: mkSky('#25456f', '#e0a273') };
  CITY = buildCity(L);
  CL = new Clouds(L.scene, { n: 22, y: 560, radius: 1500, seed: 3 }); CL.list[0].children[0].material.color.set(0x59636b);
  TA = buildTower(L, 0, 0, 7); TA.hall = buildHall(L, TA, true);
  TB = buildTower(L, -170, 0, 8); TB.hall = buildHall(L, TB, false); TB.root.visible = false;
  // 3D wind streaks (thin white bars flowing +x, hidden near the lens)
  STRK = new THREE.InstancedMesh(new THREE.BoxGeometry(30, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false }), 200); L.scene.add(STRK);
}
function setSky(L, which) { const s = SKY[which]; L.scene.background = s.tx; L.scene.fog.color.copy(s.fog); L.sun.intensity = which === 'calm' ? 2.0 : 1.1; L.sun.color.set(which === 'calm' ? 0xffd2a8 : 0xcfdbe4); CL.list[0].children[0].material.color.set(which === 'calm' ? 0xe9c9b0 : 0x59636b); }
function sunAt(L, tgt) { L.sun.target.position.copy(tgt); L.sun.position.copy(tgt).add(v3(-0.5, 1, -0.7).multiplyScalar(700)); L.sun.shadow.camera.far = 1800; L.sun.shadow.camera.updateProjectionMatrix(); }
function cam(L, E, T, fov = 50, up = v3(0, 1, 0)) { L.camera.up.copy(up); L.look(E, T, fov); sunAt(L, T.clone().setY(0)); }
function camPath(L, keys, t) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) a = keys[i]; if (keys[i][0] >= t) { b = keys[i]; break; } b = keys[i]; }
  const u = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 0;
  cam(L, a[1].clone().lerp(b[1], u), a[2].clone().lerp(b[2], u), lerp(a[3], b[3], u));
}
// camera inside the hall, in room-local coordinates (it rolls with the building)
const W2 = (Tw, p) => Tw.hall.hall.localToWorld(p.clone());
function camRoom(L, Tw, E, Tg, fov = 50) {
  const q = new THREE.Quaternion(); Tw.hall.hall.getWorldQuaternion(q);
  L.camera.up.copy(v3(0, 1, 0).applyQuaternion(q)); L.look(W2(Tw, E), W2(Tw, Tg), fov); sunAt(L, v3(0, 0, 0));
}
// one sway cycle: tower displacement S(t) = A sin(wt); the ball (room-local) moves the opposite way
const W = 2 * Math.PI / 3.6;
function world(L, t, { S = 0, bx = 0, sky = 'storm', interior = false, xray = 0, wind = 1, B = null, assemble = 41, fade = 1 } = {}) {
  setSky(L, sky); TA.sway(S); TA.hall.set(bx, assemble);
  TA.hall.shell.visible = interior && fade > 0.02; TA.hall.fade(fade); TA.segs[ROOMSEG].mesh.visible = !interior; TA.xray(interior ? 0 : xray);
  TA.hall.mech.visible = interior || xray > 0.05;
  if (B) { TB.root.visible = true; TB.sway(B.S); TB.hall.set(B.bx); TB.xray(1); TB.hall.mech.visible = true; } else TB.root.visible = false;
  CL.list.forEach((c) => { c.position.x = ((c.userData.x0 ??= c.position.x) + t * (6 + 55 * wind) + 1600) % 3200 - 1600; });
  const m4 = new THREE.Matrix4(), R = rngf(3), cp = L.camera.position;
  for (let i = 0; i < 200; i++) {
    const x = ((R() * 2400 + t * 140 * (0.8 + 0.4 * R())) % 2400) - 1200, y = 30 + R() * 520, z = (R() - 0.5) * 1600;
    const near = Math.hypot(x - cp.x, y - cp.y, z - cp.z) < 120 || Math.hypot(x, z) < 40;
    m4.compose(v3(x, y, z), new THREE.Quaternion(), wind > 0.5 && !interior && !near ? v3(1, 1, 1) : v3(0, 0, 0)); STRK.setMatrixAt(i, m4);
  }
  STRK.instanceMatrix.needsUpdate = true;
}

// ---------- 2D helpers ----------
function rain(L, t, a = 0.3, slant = 16) { const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#dfe8ef'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 110; i++) { const R = rngf(i + 1); const x = ((R() * 1300 + t * 520) % 1300) - 100, y = ((R() * 2000 + t * 1800 * (0.8 + 0.4 * R())) % 2000) - 40; c.moveTo(x, y); c.lineTo(x - slant, y + 46); } c.stroke(); c.restore(); }
function glassDrops(L, t, a = 0.5) {   // drops running down the window (interior shots)
  const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(220,235,245,0.55)'; c.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const R = rngf(i + 50); const x = R() * 1080, sp = 120 + R() * 260, y = ((R() * 2200 + t * sp) % 2200) - 200, l = 30 + R() * 70; c.lineWidth = 2 + R() * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4 * Math.sin(y * 0.02), y + l); c.stroke(); }
  c.restore();
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round';
  const path = () => { c.beginPath(); if (ok) { c.moveTo(x - 40 * s, y); c.lineTo(x - 8 * s, y + 32 * s); c.lineTo(x + 44 * s, y - 34 * s); } else { c.moveTo(x - 34 * s, y - 34 * s); c.lineTo(x + 34 * s, y + 34 * s); c.moveTo(x + 34 * s, y - 34 * s); c.lineTo(x - 34 * s, y + 34 * s); } };
  path(); c.lineWidth = 26 * s; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.stroke(); path(); c.lineWidth = 14 * s; c.strokeStyle = ok ? '#5fe08a' : '#ff4b3a'; c.stroke(); c.restore();
}
function poly(L, pts3, col, a, lw = 8, dash = null) {
  if (a <= 0) return; const c = L.ctx; const ps = pts3.map((p) => L.project(p)); c.save(); c.globalAlpha = a; c.lineJoin = c.lineCap = 'round';
  for (const [w, s] of [[lw + 8, 'rgba(8,12,18,0.85)'], [lw, col]]) { c.lineWidth = w; c.strokeStyle = s; if (dash) c.setLineDash(dash); c.beginPath(); let pen = false; for (const p of ps) { if (!p) { pen = false; continue; } if (pen) c.lineTo(p[0], p[1]); else { c.moveTo(p[0], p[1]); pen = true; } } c.stroke(); }
  c.restore();
}
function title(L, a = 1) { L.text('Why is there a giant', 540, 225, 78, '#ffffff', a); L.text('BALL', 540, 375, 150, COL.accent, a); L.text('inside this skyscraper?', 540, 465, 70, '#ffffff', a); }
function exag(L, a) { L.tag('SWAY EXAGGERATED', 770, 1335, 24, '#c9d3d9', a * 0.9); }
function axis(L, Tw, S, col, a, lw = 7) {   // the tower's bent centreline (rest line dashed)
  const x0 = Tw.root.position.x, z0 = Tw.root.position.z; const pts = [], rest = [];
  for (let y = 0; y <= HR + 50; y += 12) { pts.push(v3(x0 + swayX(S, y), y, z0)); rest.push(v3(x0, y, z0)); }
  poly(L, rest, '#c9d3d9', a * 0.6, 3, [10, 12]); poly(L, pts, col, a, lw);
}
function level(L, x, y, off, a) {   // spirit level HUD: the bubble slides with the tilt
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 230, y - 70, 460, 140, 30); c.fill();
  c.fillStyle = '#c8f06a'; c.beginPath(); c.roundRect(x - 190, y - 28, 380, 56, 28); c.fill();
  c.strokeStyle = '#10161e'; c.lineWidth = 4; for (const d of [-36, 36]) { c.beginPath(); c.moveTo(x + d, y - 28); c.lineTo(x + d, y + 28); c.stroke(); }
  c.fillStyle = '#f6ffe0'; c.beginPath(); c.ellipse(x + off * 150, y, 34, 20, 0, 0, 7); c.fill(); c.restore();
}
function motion(L, Tw, bx, v, a) {   // curved arrow under the ball pointing the way it is swinging (strength = speed)
  const p = L.project(W2(Tw, v3(bx, 11 - 0.45 * BR, -BR - 0.2))); if (!p) return; const c = L.ctx, s = Math.sign(v) || 1, k = Math.abs(v);
  // room +x is screen LEFT when looking +z
  const x0 = p[0] + 120 * s, x1 = p[0] - 120 * s; c.save(); c.globalAlpha = a * (0.25 + 0.75 * k); c.lineCap = 'round';
  for (const [w, col] of [[22, 'rgba(8,12,18,0.85)'], [12, '#ffd23f']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x0, p[1] - 20); c.quadraticCurveTo(p[0], p[1] + 40, x1, p[1] - 20); c.stroke(); }
  c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x1 - 30 * s, p[1] - 30); c.lineTo(x1 + 8 * s, p[1] - 48); c.lineTo(x1 + 4 * s, p[1] + 2); c.closePath(); c.fill(); c.restore();
}
function bar(L, x, y, v, col, label, a) {   // vertical energy bar
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 50, y - 300, 100, 320, 18); c.fill();
  c.fillStyle = col; const h = 280 * clamp(v); c.beginPath(); c.roundRect(x - 34, y - h, 68, h, 10); c.fill(); c.restore();
  L.text(label, x, y + 70, 30, '#ffffff', a, 'center', 'JetBrains Mono', 6);
}
const HALL_CAM = [v3(1.6, 10.9, -10.8), v3(-0.2, 10.4, 0), 66];   // on the gallery, railing in the foreground, glass wall behind the ball
const swing = (t, A = 1, ph = 0) => A * Math.sin(W * t + ph);

export const SCENES = {
  h(L, t, T) {   // HOOK: inside the damper hall in the typhoon — the gold ball swinging hard past the railing, city tilting behind the glass
    const S = swing(t, 13, 0.35), bx = -swing(t, 1.0, 0.35);
    world(L, t, { S, bx, interior: true });
    const u = t / T; camRoom(L, TA, HALL_CAM[0].clone().add(v3(-1.2 * u, -0.3 * u, 1.4 * u)), HALL_CAM[1], HALL_CAM[2] - 4 * u);
    return (L) => {
      glassDrops(L, t); title(L); motion(L, TA, bx, -Math.cos(W * t + 0.35), 1); exag(L, 1);
      L.tag('TYPHOON · ~90 FLOORS UP', 540, 560, 36, '#ffffff', seg(t, 0, 0.15) * (1 - seg(t, 1.2, 1.4)));
      L.stamp('660 TONNES', 540, 1250, '#ff8a3d', seg(t, L.P('h', 1, 0.2), L.P('h', 1, 0.45)) * (1 - seg(t, T - 0.3, T - 0.05)), 72);
    };
  },
  q(L, t, T) {   // pull out backwards through the glass into the storm; the top turns to x-ray glass so the ball stays visible; whole tower bending
    const S = swing(t + 5.7, 9, 0.35), bx = -swing(t + 5.7, 1.0, 0.35);
    const u = ease(clamp(t / (T - 0.3)));
    const E0 = HALL_CAM[0].clone(), Tg0 = HALL_CAM[1].clone();
    // room-local path for the first part, then a world-space path (so the far camera doesn't roll with the building)
    const inside = u < 0.3, fade = 1 - seg(u, 0.02, 0.26);
    world(L, t + 5.7, { S: swing(t + 5.7, 13, 0.35), bx, interior: inside, xray: 1, fade });
    const eL = E0.clone().lerp(v3(2, 14, -40), clamp(u / 0.35));
    const eWnear = W2(TA, eL), tWnear = W2(TA, Tg0);
    const eFar = v3(-60, 230, -720), tFar = v3(0, 250, 0);
    const k = ease(clamp((u - 0.25) / 0.75));
    if (u < 0.25) camRoom(L, TA, eL, Tg0, 56);
    else cam(L, eWnear.clone().lerp(eFar, k), tWnear.clone().lerp(tFar, k), lerp(56, 46, k));
    return (L) => {
      if (fade > 0.5) glassDrops(L, t, 0.5 * fade); else rain(L, t, 0.28);
      title(L);
      exag(L, seg(t, 1.6, 2.0));
      const bp = L.project(W2(TA, v3(bx, 11, 0)));
      if (bp && u > 0.55) { const tx = Math.min(840, bp[0] + 190), ty = Math.max(620, bp[1] + 110); L.tag('THE BALL', tx, ty, 34, '#ffd23f', seg(u, 0.55, 0.7)); L.arrow(tx - 60, ty - 40, bp[0] + 14, bp[1] + 10, '#ffd23f', seg(u, 0.55, 0.7), 6); }
    };
  },
  s1(L, t, T) {   // it's real: Taipei, Aug 2015, Typhoon Soudelor — aerial storm over the city, then back inside: a full metre of swing
    const t4 = L.P('s1', 4, 0) - 0.25;
    if (t < t4) {
      const S = swing(t + 2, 10);
      world(L, t + 9, { S, xray: 0, wind: 1.2 });
      camPath(L, [[0, v3(520, 140, -620), v3(0, 230, 0), 48], [t4, v3(380, 190, -700), v3(0, 300, 0), 46]], t);
      return (L) => {
        rain(L, t, 0.32);
        const c1 = seg(t, 0.05, 0.3);
        L.text('TAIPEI', 540, 300, 110, '#ffffff', c1);
        L.tag('AUGUST 2015', 540, 420, 50, '#ffffff', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.3)));
        L.stamp('TYPHOON SOUDELOR', 540, 560, '#ff8a3d', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.3)), 60);
        L.tag('WINDS 100+ MPH  →', 540, 1240, 46, '#ffffff', seg(t, L.P('s1', 3, 0), L.P('s1', 3, 0.25)));
        exag(L, 1);
      };
    }
    const tt = t - t4 + 1.0, S = swing(tt, 9, 0.35), bx = -swing(tt, 1.0, 0.35);
    world(L, t + 9, { S, bx, interior: true });
    camRoom(L, TA, v3(0.4, 11.4, -13.0), v3(0, 9.8, 0), 56);
    return (L) => {
      glassDrops(L, t); exag(L, 1);
      // measuring bar: centre line and the ball's swing, labelled 1 METRE at the extreme
      const YM = 10.2, ZM = -BR - 0.4; const c0 = L.project(W2(TA, v3(0, YM, ZM))), c1 = L.project(W2(TA, v3(1, YM, ZM))), cm = L.project(W2(TA, v3(-1, YM, ZM)));
      const cb = L.project(W2(TA, v3(bx, YM, ZM)));
      const a = seg(t, t4 + 0.1, t4 + 0.35);
      if (c0 && c1 && cm && cb) {
        const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.setLineDash([12, 10]);
        c.beginPath(); c.moveTo(c0[0], c0[1] - 50); c.lineTo(c0[0], c0[1] + 60); c.stroke(); c.setLineDash([]);
        for (const p of [c1, cm]) { c.strokeStyle = '#ff8a3d'; c.lineWidth = 6; c.beginPath(); c.moveTo(p[0], p[1] - 40); c.lineTo(p[0], p[1] + 30); c.stroke(); }
        c.restore();
        L.arrow(c0[0], c0[1], cb[0], cb[1], '#ff8a3d', a, 9);
      }
      L.stamp('1 METRE!', 540, 300, '#ff8a3d', seg(t, t4 + 0.4, t4 + 0.65), 92);
    };
  },
  s2(L, t, T) {   // why towers sway: telephoto side elevation; wind arrows push, the top leans, springs back, over and over
    const A = 16; const ph = W * 0.9;
    const tp = L.P('s2', 3, 0);
    const S = t < tp ? A * 0.35 * Math.sin(W * t) : A * Math.sin(W * 0.9 * (t - tp)) * (0.6 + 0.4 * seg(t, tp, tp + 1));
    world(L, t + 20, { S, wind: 1 });
    camPath(L, [[0, v3(-60, 230, -1000), v3(-20, 245, 0), 40], [T, v3(-40, 235, -940), v3(-20, 250, 0), 40]], t);
    return (L) => {
      rain(L, t, 0.22);
      axis(L, TA, S, COL.accent, seg(t, L.P('s2', 2, 0), L.P('s2', 2, 0.4)));
      const wA = seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.3));
      for (let i = 0; i < 3; i++) { const y = 520 + i * 90, x = 140 + ((t * 260 + i * 70) % 120); L.arrow(x - 80, y, x + 60, y, '#ffffff', wA * 0.9, 8); }
      L.tag('WIND PUSHES', 230, 470, 34, '#ffffff', wA);
      L.tag('TOP LEANS', 760, 360, 38, COL.accent, seg(t, L.P('s2', 4, 0), L.P('s2', 4, 0.3)) * (1 - seg(t, L.P('s2', 5, 0), L.P('s2', 5, 0.2))));
      L.tag('SPRINGS BACK', 760, 360, 38, '#6fd3ff', seg(t, L.P('s2', 5, 0), L.P('s2', 5, 0.3)) * (1 - seg(t, L.P('s2', 6, 0), L.P('s2', 6, 0.2))));
      L.stamp('OVER AND OVER', 540, 300, '#ff8a3d', seg(t, L.P('s2', 6, 0), L.P('s2', 6, 0.3)), 66);
      L.stamp('TALL + SKINNY = SWAY', 540, 1250, '#d6e4f0', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3)) * (1 - seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.2))), 54);
      exag(L, 1);
    };
  },
  s3(L, t, T) {   // 508 m: tilt up from street level with a height ruler; then the top rocking with a spirit-level bubble -> SEASICK
    const t1 = L.P('s3', 1, 0) - 0.15, S = swing(t + 1, 11);
    world(L, t + 30, { S, wind: 0.9 });
    if (t < t1) {
      const u = ease(t / t1);
      cam(L, v3(140, 40, -260).lerp(v3(170, 120, -420), u), v3(0, 60, 0).lerp(v3(0, 330, 0), u), lerp(62, 54, u));
    } else {
      const u = (t - t1) / (T - t1);
      cam(L, v3(70 + 10 * u, 410, -150 + 10 * u), v3(swayX(S, 395) * 0.5, 392, 0), 48);
    }
    return (L) => {
      rain(L, t, 0.25);
      if (t < t1) {
        const r = seg(t, 0.2, L.P('s3', 0, 0.8)), base = L.project(v3(-40, 0, -40)), top = L.project(v3(-40, 508 * r, -40));
        L.text(`${Math.round(508 * r)} m`, 540, 320, 130, COL.accent, seg(t, 0.2, 0.4));
        L.tag('TAIPEI 101', 540, 430, 44, '#ffffff', seg(t, 0.2, 0.4));
      } else {
        const tilt = Math.sin(W * (t + 1));
        level(L, 540, 330, -tilt, seg(t, t1 + 0.1, t1 + 0.4));
        L.tag('TOP FLOORS', 540, 460, 34, '#ffffff', seg(t, t1 + 0.1, t1 + 0.4));
        L.stamp('SEASICK!', 540, 1230, '#7ee05a', seg(t, L.P('s3', 2, 0.55), L.P('s3', 2, 0.8)), 84);
        exag(L, 1);
      }
    };
  },
  s4(L, t, T) {   // x-ray of the top: the 41 plates stack up, the ball hangs on its cables — 660 tonnes, a giant pendulum
    const ta = L.P('s4', 1, 0), tb = L.P('s4', 3, 1) + 0.1;
    const n = t < ta ? 0 : Math.min(41, Math.floor(41 * (t - ta) / (tb - ta)) + 1);
    const tp = L.P('s4', 5, 0);
    const bx = t > tp ? -swing(t - tp, 1.4) : 0, S = t > tp ? swing(t - tp, 4) : 0;
    world(L, t + 40, { S, bx, xray: 1.3, wind: 0.6, assemble: n });
    const ang = -1.75 + 0.55 * ease(t / T);
    const tgt = TA.hall.hall.localToWorld(v3(0, 11, 0));
    cam(L, v3(Math.cos(ang) * 32, 393 + 5 * ease(t / T), Math.sin(ang) * 32), tgt, 46);
    return (L) => {
      rain(L, t, 0.18);
      L.tag('~90 FLOORS UP', 540, 1240, 46, '#ffffff', seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.3)) * (1 - seg(t, L.P('s4', 4, 0) - 0.3, L.P('s4', 4, 0))));
      L.text(`${n}`, 540, 360, 150, COL.accent, seg(t, ta, ta + 0.15));
      L.tag('STEEL PLATES', 540, 440, 40, '#ffffff', seg(t, ta, ta + 0.15));
      L.stamp('660 TONNES', 540, 1240, '#ff8a3d', seg(t, L.P('s4', 4, 0), L.P('s4', 4, 0.3)), 76);
      L.tag('A GIANT PENDULUM', 540, 560, 44, '#ffd23f', seg(t, tp, tp + 0.3));
    };
  },
  s5(L, t, T) {   // the trick: x-ray side elevation of the top, slow; tower leans one way, ball swings the other (opposite arrows)
    const S = swing(t, 14, -0.6), bx = -swing(t, 3.4, -0.6), fx = swayX(S, 391);   // camera follows the tower sideways (no roll): the ball's swing reads relative to the building
    world(L, t + 50, { S, bx, xray: 1.3, wind: 0.6 });
    cam(L, v3(fx - 3, 395, -44), v3(fx, 391, 0), 48);
    return (L) => {
      L.stamp('WAIT…', 540, 320, '#d6e4f0', seg(t, 0, 0.2) * (1 - seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.2))), 80);
      L.tag('IN TIME WITH THE TOWER', 540, 330, 40, '#ffffff', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.3)) * (1 - seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.2))));
      const a = seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.3)), v = Math.cos(W * t - 0.6);   // velocity sign: which way things are moving now
      const dir = Math.sign(v) || 1;
      // screen right = -x (camera looks +z), so +x motion points LEFT on screen
      L.arrow(540 + 140 * dir, 330, 540 - 140 * dir, 330, COL.accent, a, 12); L.text('TOWER', 540, 290, 48, COL.accent, a);
      const b = seg(t, L.P('s5', 4, 0), L.P('s5', 4, 0.3));
      L.arrow(540 - 140 * dir, 1260, 540 + 140 * dir, 1260, '#6fd3ff', b, 12); L.text('BALL', 540, 1220, 48, '#6fd3ff', b);
      L.tag('OPPOSITE!', 540, 1340, 40, '#6fd3ff', seg(t, L.P('s5', 4, 0.6), L.P('s5', 4, 0.9)));
      exag(L, 1);
    };
  },
  s6(L, t, T) {   // side by side in the same gusts: NO BALL keeps swinging; WITH BALL sways up to 40% less; energy bars drain
    const A = 14 * (0.75 + 0.25 * Math.sin(t * 0.7));
    const SA = swing(t, A), SB = swing(t, A * 0.6);
    world(L, t + 60, { S: SA, xray: 0, wind: 1, B: { S: SB, bx: -swing(t, 1.6) } });
    cam(L, v3(-85, 260, -1080 + 20 * t), v3(-85, 250, 0), 40);
    return (L) => {
      rain(L, t, 0.18);
      const pA = L.project(v3(0, 540, 0)), pB = L.project(v3(-170, 540, 0));
      if (pA) L.tag('NO BALL', pA[0], 260, 40, COL.accent, seg(t, 0, 0.3));
      if (pB) L.tag('WITH BALL', pB[0], 260, 40, '#6fd3ff', seg(t, 0, 0.3));
      axis(L, TA, SA, COL.accent, seg(t, 0.2, 0.5), 6); axis(L, TB, SB, '#6fd3ff', seg(t, 0.2, 0.5), 6);
      const eA = 0.92 + 0.05 * Math.sin(t * 3), eB = 0.9 - 0.55 * seg(t, 0.4, L.P('s6', 0, 1));
      bar(L, 110, 1150, eA, COL.accent, 'ENERGY', seg(t, 0.3, 0.6)); bar(L, 970 - 0, 1150, eB, '#6fd3ff', 'ENERGY', seg(t, 0.3, 0.6));
      L.stamp('UP TO 40% LESS MOVEMENT', 540, 1290, '#6fd3ff', seg(t, L.P('s6', 1, 0.3), L.P('s6', 1, 0.6)), 50);
      exag(L, 1);
    };
  },
  s7(L, t, T) {   // callback: the hook shot again ("REMEMBER THIS?") -> the storm clears, tower standing at dusk; slogan
    const t2 = L.P('s7', 2, 0) - 0.1;
    if (t < t2) {
      const S = swing(t, 13, 0.35), bx = -swing(t, 1.0, 0.35);
      world(L, t, { S, bx, interior: true });
      camRoom(L, TA, HALL_CAM[0], HALL_CAM[1], HALL_CAM[2]);
      return (L) => {
        glassDrops(L, t); motion(L, TA, bx, -Math.cos(W * t + 0.35), 1); exag(L, 1);
        L.text('REMEMBER THIS?', 540, 300, 84, COL.accent, seg(t, 0, 0.2));
        L.stamp('THE BALL DOING ITS JOB', 540, 1240, '#5fe08a', seg(t, L.P('s7', 1, 0.3), L.P('s7', 1, 0.6)), 54);
      };
    }
    const u = (t - t2) / (T - t2), S = swing(t, 5 * (1 - 0.6 * u)), bx = -swing(t, 0.6);
    world(L, t + 70, { S, bx, xray: 0.6, sky: 'calm', wind: 0.3 });
    cam(L, v3(-260 + 60 * u, 200 + 40 * u, -640), v3(0, 280, 0), 46);
    return (L) => {
      L.tag('THE TOWER BENDS', 540, 300, 44, COL.accent, seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3)) * (1 - seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.2))));
      L.tag('THE BALL FIGHTS BACK', 540, 390, 44, '#6fd3ff', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.3)) * (1 - seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.2))));
      mark(L, 540, 1200, true, seg(t, L.P('s7', 3, 0.5), L.P('s7', 3, 0.8)) * (1 - seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.2))), 1.6);
      L.stamp('BUILT LIKE THAT', 540, 380, '#ff8a3d', seg(t, L.P('s7', 4, 0.45), L.P('s7', 4, 0.75)), 80);
    };
  },
  s8(L, t, T) {   // pick one: TERRIFYING or AWESOME? + next teaser; slow orbit of the calm tower top at dusk
    const ang = -1.9 + 0.3 * t / T, S = swing(t, 2);
    world(L, t + 80, { S, bx: -swing(t, 0.3), xray: 0.6, sky: 'calm', wind: 0.2 });
    cam(L, v3(Math.cos(ang) * 260, 330 + 10 * t / T, Math.sin(ang) * 260), v3(0, 380, 0), 52);
    return (L) => {
      L.stamp('BUILT LIKE THAT', 540, 270, '#ff8a3d', seg(t, 0, 0.3), 56);
      L.text('TOP FLOOR IN A TYPHOON?', 540, 500 + 8 * Math.sin(t * 3), 66, COL.accent, seg(t, 0.1, 0.4));
      const yn = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.6)), yn2 = seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.6));
      [['TERRIFYING', '#ff8a3d', 300, yn], ['AWESOME', '#6fd3ff', 780, yn2]].forEach(([s_, col, x, a], i) => { if (!a) return; const c = L.ctx; const p = 1 + 0.06 * Math.sin(t * 6 + i * 3); c.save(); c.translate(x, 660); c.scale(p, p); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(-215, -62, 430, 114, 24); c.fill(); c.restore(); L.text(s_, x, 684, 58, '#10161e', a, 'center', 'Space Grotesk', 0); });
      L.tag('COMMENT BELOW', 540, 810, 40, '#ffffff', seg(t, L.P('s8', 3, 0), L.P('s8', 3, 0.4)));
      L.tag('NEXT: WHY TRAIN WHEELS ARE CONES', 540, 1230, 36, COL.accent, seg(t, L.P('s8', 4, 0), L.P('s8', 4, 0.4)));
    };
  },
};
