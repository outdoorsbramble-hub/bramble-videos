// ep03 low-poly (owner pivot 2026-12-15): Why are big bridges so thick? — Tacoma Narrows, 1940.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Sea, Hills, mountains, Clouds, Gulls, Flag, Boats, Debris, car1940, seaHeight } from '/engine/lowpoly/world.js';
let WD = null;   // world kit objects (v2: finer, animated, busy)

export const CONFIG = {
  order: ['h', 'q', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], lead: 0.15, tail: 0.4,
  extra: { h: 0.2, s5: 0.2, s8: 1.1 },
  hot: ['car', 'road', 'ribbon', 'tearing', 'months', 'thick', 'this', 'galloping', 'gertie', 'bounced', 'thin', '25', '8', 'solid',
        '40', 'slipped', 'twisting', 'up', 'down', 'resonance', 'wrong', 'flutter', 'harder', 'itself', '600', '33', 'open', 'wind',
        'tunnel', 'steady', 'reason', 'comments', 'yes', 'no', 'fell', 'twist'],
};
export const SRC = [['h', 2, 'SOURCES: APS News · Wikipedia'], ['q', 2, 'SOURCES: WSDOT · Live Science'], ['s1', 0, 'SOURCES: APS News · Wikipedia'],
  ['s2', 1, 'SOURCES: APS News · Wikipedia'], ['s3', 1, 'SOURCES: Live Science · Wikipedia'], ['s3', 3, 'SOURCES: APS News · Live Science · WSDOT'],
  ['s4', 0, 'SOURCES: APS News · Wikipedia'], ['s5', 0, 'SOURCES: WSDOT · APS News · Live Science'], ['s5', 2, 'SOURCES: WSDOT eyewitness pages · Spokesman-Review'],
  ['s6', 0, 'SOURCES: WSDOT · APS News'], ['s6', 3, 'SOURCES: Live Science · Wikipedia']];

// ---------- the bridge model (units = feet / 10; 2,800 ft main span = 280; deck width exaggerated for readability) ----------
const BW = 9, DECK_Y = 19.5, TOP_Y = 44, SEGL = 2.5, OM = (2 * Math.PI) / 2.6;
const CUT = [-30, 30];                        // ~600 ft that fell
const CAR_X = 18;
let B = null;

function pose(x, t, tw, bo) {
  const u = (x + 140) / 280;
  if (u >= 0 && u <= 1) return [tw * Math.sin(2 * Math.PI * u) * Math.cos(OM * t), bo * Math.sin(3 * Math.PI * u) * Math.sin(4.5 * t)];
  return [0, -bo * 0.3 * Math.sin(Math.PI * (250 - Math.abs(x)) / 110) * Math.sin(4.5 * t)];
}
function ycable(x) {
  const ax = Math.abs(x);
  if (ax <= 140) return TOP_Y - 1 - (TOP_Y - 1 - DECK_Y - 2) * (1 - (x / 140) ** 2);
  return DECK_Y + 1 + (TOP_Y - 2 - DECK_Y) * ((250 - ax) / 110) ** 1.5;
}
function deckMatrix(x, th, yo) { // segment centre transform (twist about the deck's long axis)
  return new THREE.Matrix4().makeTranslation(x, DECK_Y + yo, 0).multiply(new THREE.Matrix4().makeRotationX(th));
}
function chunkMatrix(k, u) { // falling piece k (0..2), u seconds after the break
  const g = 26 * (1 + 0.12 * k), drop = 0.5 * g * u * u, phi = (0.5 + 0.3 * k) * u * (k % 2 ? 1 : -1), pitch = (k - 1) * 0.3 * u;
  const cx = CUT[0] + 10 + 20 * k;
  return new THREE.Matrix4().makeTranslation(cx, DECK_Y - drop, 0).multiply(new THREE.Matrix4().makeRotationZ(pitch))
    .multiply(new THREE.Matrix4().makeRotationX(phi)).multiply(new THREE.Matrix4().makeTranslation(-cx, -DECK_Y, 0));
}
export function fallHit(k) { return Math.sqrt(2 * DECK_Y / (26 * (1 + 0.12 * k))); }

function buildBridge(L, { depth = 8 / 39 * BW, truss = false, color = COL.steel, name = 'b' } = {}) {
  const S = L.scene, grp = new THREE.Group(); S.add(grp);
  const segs = [];
  const roadM = L.mat(COL.road), steelM = L.mat(color), lineM = L.mat(COL.line, { emissive: 0x332200 });
  for (let x = -250; x < 250; x += SEGL) {
    const g = new THREE.Group(); g.matrixAutoUpdate = false;
    const road = new THREE.Mesh(new THREE.BoxGeometry(SEGL + 0.02, 0.5, BW), roadM); road.castShadow = road.receiveShadow = true; g.add(road);
    for (const s of [-1, 1]) {
      if (truss) {  // open truss: chords + diagonals
        for (const yy of [-0.3, -depth]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(SEGL, 0.5, 0.5), steelM); ch.position.set(0, yy, s * BW / 2); ch.castShadow = true; g.add(ch); }
        const L2 = Math.hypot(SEGL, depth); const dg = new THREE.Mesh(new THREE.BoxGeometry(0.35, L2, 0.35), steelM);
        dg.position.set(0, -depth / 2, s * BW / 2); dg.rotation.z = Math.atan2(SEGL, depth) * (((x / SEGL) | 0) % 2 ? 1 : -1); dg.castShadow = true; g.add(dg);
      } else {      // solid plate girder
        const pl = new THREE.Mesh(new THREE.BoxGeometry(SEGL + 0.02, depth, 0.35), steelM); pl.position.set(0, -depth / 2 + 0.25, s * BW / 2); pl.castShadow = true; g.add(pl);
      }
      const rail = new THREE.Mesh(new THREE.BoxGeometry(SEGL, 0.6, 0.15), steelM); rail.position.set(0, 0.55, s * (BW / 2 - 0.2)); g.add(rail);
    }
    if (((x / SEGL) | 0) % 2 === 0) { const ln = new THREE.Mesh(new THREE.BoxGeometry(SEGL * 0.6, 0.06, 0.25), lineM); ln.position.y = 0.28; g.add(ln); }
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.9, 0.15), steelM); post.position.set(0, 0.7, s * (BW / 2 - 0.2)); g.add(post); }
    if (Math.round(x / SEGL) % 8 === 0 && !(x > 22 && x < 75)) for (const s of [-1, 1]) {   // no lamp right beside the hook camera const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), steelM); lp.position.set(0, 2.3, s * (BW / 2 - 0.4)); g.add(lp);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), L.mat(0xfff0c0, { emissive: 0xffd27a, emissiveIntensity: 0.6 })); lamp.position.set(0, 4.5, s * (BW / 2 - 0.8)); g.add(lamp); }
    g.userData.x = x + SEGL / 2; grp.add(g); segs.push(g);
  }
  // towers
  for (const tx of [-140, 140]) {
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, TOP_Y + 4, 8), L.mat(color)); leg.castShadow = true; leg.position.set(tx, (TOP_Y + 4) / 2 - 2, s * (BW / 2 + 1)); grp.add(leg); }
    for (const [y0, y1] of [[17, 31], [33, 44]]) for (const d of [-1, 1]) { const br = L.rod(0.35, color, 6); L.setRod(br, v3(tx, y0, d * (BW / 2 + 1)), v3(tx, y1, -d * (BW / 2 + 1))); grp.add(br); }
    for (const yb of [TOP_Y + 1, 33, 15]) { const cb = L.box(1.8, 1.6, BW + 4.4, color); cb.position.set(tx, yb, 0); grp.add(cb); }
    const pier = L.box(8, 6, BW + 8, COL.concrete); pier.position.set(tx, 0.5, 0); grp.add(pier);
  }
  for (const ax of [-252, 252]) { const an = L.box(10, 24, BW + 6, COL.concrete); an.position.set(ax, 9, 0); grp.add(an); }
  // cables (static) + hangers (follow the deck)
  const cabM = steelM;
  for (const s of [-1, 1]) for (let x = -250; x < 250; x += 5) {
    const r = L.rod(0.45, color, 10); L.setRod(r, v3(x, ycable(x), s * BW / 2), v3(x + 5, ycable(x + 5), s * BW / 2)); grp.add(r);
  }
  const hangers = [];
  for (const s of [-1, 1]) for (let x = -247.5; x <= 247.5; x += 5) {
    if (Math.abs(Math.abs(x) - 140) < 3) continue;
    const r = L.rod(0.12, color, 6); grp.add(r); hangers.push({ r, x, s });
  }
  return { grp, segs, hangers, depth };
}

function buildCar(L, color = 0xd6372b) {   // 1940s sedan (world kit), faces +x, wheels touch y = 0
  const g = new THREE.Group(); g.matrixAutoUpdate = false; const c = car1940(color); g.add(c); g.userData.wheels = c.userData.wheels;
  L.scene.add(g); return g;
}

// update the bridge for time t. tbr = time the centre piece breaks (or null)
function updateBridge(br, t, tw, bo, tbr = null, car = null) {
  const broken = tbr !== null && t >= tbr;
  for (const g of br.segs) {
    const x = g.userData.x; const inCut = x > CUT[0] && x < CUT[1];
    if (broken && inCut) {
      const k = Math.min(2, Math.floor((x - CUT[0]) / 20)); const u = t - tbr; const [th, yo] = pose(x, tbr, tw, bo);
      g.matrix.copy(chunkMatrix(k, u).multiply(deckMatrix(x, th, yo)));
      g.visible = g.matrix.elements[13] > -6;
    } else { const [th, yo] = pose(x, t, tw, bo); g.matrix.copy(deckMatrix(x, th, yo)); g.visible = true; }
    g.matrixWorldNeedsUpdate = true;
  }
  for (const h of br.hangers) {
    const top = v3(h.x, ycable(h.x), h.s * BW / 2);
    if (broken && h.x > CUT[0] - 4 && h.x < CUT[1] + 4) {
      const sw = 0.5 * Math.sin(t * 5 + h.x); h.r.visible = true;
      window.__L.setRod(h.r, top, v3(h.x + 3 * Math.sin(sw), top.y - 6, top.z + 2 * Math.cos(sw)));
    } else {
      const [th, yo] = pose(h.x, t, tw, bo);
      const e = v3(0, 0, h.s * BW / 2).applyMatrix4(deckMatrix(h.x, th, yo)); window.__L.setRod(h.r, top, e);
    }
  }
  if (car) car.matrix.copy(carMatrix(t, tw, bo, tbr)), car.matrixWorldNeedsUpdate = true, car.visible = car.matrix.elements[13] > -4;
}
// The abandoned car (parked, facing away from the hook camera, i.e. toward -x). Before the break it creeps toward the low
// side as the road tilts (max 1.2 units). After the break: it slides to the low edge on its own slab, pivots DOWN around
// that edge (outside the slab, so it can never pass through it) and falls with the slab into the water.
const CAR_HALF_W = 1.6;
function carMatrix(t, tw, bo, tbr) {
  const broken = tbr !== null && t >= tbr, tt = broken ? tbr : t;
  const [th, yo] = pose(CAR_X, tt, tw, bo);
  const creep = clamp(-1.2 * Math.sin(th) * clamp(tt / 1.0), -1.2, 1.2);
  const yaw = new THREE.Matrix4().makeRotationY(Math.PI + 0.06 * Math.sin(th));
  const base = deckMatrix(CAR_X, th, yo).multiply(new THREE.Matrix4().makeTranslation(0, 0.25, creep));
  if (!broken) return base.multiply(yaw);
  const u = t - tbr, k = Math.min(2, Math.floor((CAR_X - CUT[0]) / 20)), low = th >= 0 ? -1 : 1;
  const edge = low * (BW / 2), z = creep + low * 0.5 * 30 * u * u;          // slides with ~30 units/s² toward the low edge
  const out = low * (z - edge);                                             // how far the car's centre is past the edge
  let local;
  if (out < -CAR_HALF_W) local = new THREE.Matrix4().makeTranslation(0, 0.25, z);      // still fully on the slab
  else {                                                                    // tipping over the edge: pivot at the edge line
    const roll = low * clamp((out + CAR_HALF_W) * 0.55, 0, 2.2);
    local = new THREE.Matrix4().makeTranslation(0, 0.25, edge).multiply(new THREE.Matrix4().makeRotationX(roll)).multiply(new THREE.Matrix4().makeTranslation(0, 0, z - edge));
  }
  return chunkMatrix(k, u).multiply(deckMatrix(CAR_X, th, yo)).multiply(local).multiply(yaw);
}

// ---------- world ----------
const STUDIO = v3(0, 320, 0);           // floating "cut-away studio" above the clouds for the deck cross-section scenes
const FT = 12 / 39;                     // studio slice: 39 ft deck = 12 units
let S2 = null;
export function setup(L) {
  window.__L = L;
  L.sky('#4d6a86', '#d2d9d9', 300, 1500); L.lights(v3(-0.45, 1, -0.75), 200);
  WD = {
    sea: new Sea(L.scene, { size: 1500, segs: 150 }),
    hillsW: new Hills(L.scene, { x0: -620, x1: -238, z0: -520, z1: 520, height: 75, seed: 3, trees: 700, side: -1 }),
    hillsE: new Hills(L.scene, { x0: 238, x1: 620, z0: -520, z1: 520, height: 62, seed: 7, trees: 650, side: 1 }),
    clouds: new Clouds(L.scene, { n: 16, y: 230, radius: 1300 }),
    gulls: new Gulls(L.scene, { n: 12, centre: v3(-20, 40, -30), radius: 110 }),
    boats: new Boats(L.scene, [{ x: -150, z: -150, heading: 0.15, speed: 2.2, size: 1.1, color: 0xf1ede3, accent: 0x2f6fb0 },
      { x: 90, z: 120, heading: Math.PI + 0.3, speed: 1.6, size: 1.0, color: 0xe9e2cf, accent: 0xb8432f },
      { x: -60, z: -230, heading: 0, speed: 0, size: 1.3, color: 0xf5f2ea, accent: 0x3f8a4f },
      { x: 200, z: -90, heading: Math.PI * 0.8, speed: 1.2, size: 0.9, color: 0xf1ede3, accent: 0xd6a23a }]),
    debris: new Debris(L.scene, 90),
  };
  mountains(L.scene, { radius: 2300 });
  B = buildBridge(L); B.car = buildCar(L);
  WD.flags = [new Flag(L.scene, v3(-140, TOP_Y + 2, 0)), new Flag(L.scene, v3(140, TOP_Y + 2, 0))];
  B2 = buildBridge(L, { depth: 33 / 39 * BW, truss: true, color: 0x6d8fa3 }); B2.grp.position.z = 95;
  // traffic for the "Galloping Gertie" scene
  B.traffic = [0x2f7fd6, 0xf2c14e, 0x3fa34d, 0x7a4fb0, 0xe8e4d8, 0x2b2b2b].map((c) => buildCar(L, c));
  // wind streaks
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  B.wind = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 9), wm); L.scene.add(m); B.wind.push(m); }
  // studio slices: 1940 solid girder, 25 ft truss plan (ghost), 1950 deep open truss, wind-tunnel model
  S2 = { grp: new THREE.Group() }; S2.grp.position.copy(STUDIO); L.scene.add(S2.grp);
  S2.road = L.box(24, 0.5 * FT * 4, 12, COL.road); S2.grp.add(S2.road);
  const line = L.box(24, 0.05, 0.3, COL.line, { emissive: 0x332200 }); line.position.y = 0.35; S2.road.add(line);
  S2.girders = new THREE.Group(); S2.grp.add(S2.girders);
  for (const s of [-1, 1]) { const g = L.box(24, 8 * FT, 0.35, COL.steel); g.position.set(0, -4 * FT + 0.3, s * 6); S2.girders.add(g); }
  const ghostM = new THREE.MeshStandardMaterial({ color: 0x6fd3ff, transparent: true, opacity: 0.85, flatShading: true, emissive: 0x1a5070 });
  const trussMat = L.mat(0x6d8fa3);
  const makeTruss = (depthFt, m) => {
    const grp = new THREE.Group(); const d = depthFt * FT;
    for (const s of [-1, 1]) {
      for (const yy of [0, -d]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(24, 0.45, 0.45), m); ch.position.set(0, yy, s * 6); grp.add(ch); }
      for (let x = -12; x <= 12; x += 4) {
        const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, d, 0.3), m); v.position.set(x, -d / 2, s * 6); grp.add(v);
        if (x < 12) { const L2 = Math.hypot(4, d); const dg = new THREE.Mesh(new THREE.BoxGeometry(0.25, L2, 0.25), m); dg.position.set(x + 2, -d / 2, s * 6); dg.rotation.z = Math.atan2(4, d) * ((x / 4) % 2 ? 1 : -1); grp.add(dg); }
      }
    }
    for (let x = -12; x <= 12; x += 4) { const cb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 12), m); cb.position.set(x, -d, 0); grp.add(cb); }
    return grp;
  };
  S2.plan = makeTruss(25, ghostM); S2.grp.add(S2.plan);
  S2.truss = makeTruss(33, trussMat); S2.grp.add(S2.truss);
  S2.grates = []; for (const z of [-1.5, 1.5, 0]) { const g = L.box(24, 0.1, 0.9, 0x9fe6ff, { emissive: 0x2a7090 }); g.position.set(0, 0.32, z * 2.2); S2.grp.add(g); S2.grates.push(g); }
  // wind tunnel + fan + scale model
  S2.tunnel = new THREE.Group(); S2.grp.add(S2.tunnel);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.18, flatShading: true });
  const tb = new THREE.Mesh(new THREE.BoxGeometry(84, 20, 24), glass); tb.position.y = -4; S2.tunnel.add(tb);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(tb.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); edges.position.copy(tb.position); S2.tunnel.add(edges);
  S2.fan = new THREE.Group(); S2.fan.position.set(-40, -4, 0); S2.tunnel.add(S2.fan);
  for (let k = 0; k < 4; k++) { const bl = L.box(0.4, 7, 2, 0xdfe6ea); bl.position.y = 3.5; const arm = new THREE.Group(); arm.rotation.x = k * Math.PI / 2; arm.add(bl); S2.fan.add(arm); }
  S2.model = buildBridge(L, { depth: 33 / 39 * BW, truss: true, color: 0x6d8fa3 }); S2.model.grp.scale.setScalar(0.13);
  S2.model.grp.position.set(STUDIO.x + 4, STUDIO.y - 11, STUDIO.z); S2.model.grp.rotation.y = 0;
  // vortex rings for the flutter scene
  S2.vort = []; const vm = L.mat(0xff8a3d, { emissive: 0x7a3000 });
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.25, 4, 14), vm); S2.grp.add(r); S2.vort.push(r); }
  S2.wind = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 0.12), wm); S2.grp.add(m); S2.wind.push(m); }
}
let B2 = null;
function windUpdate(t, a = 0.35, speed = 60) {
  B.wind.forEach((m, i) => {
    const f = (i * 0.618) % 1; m.position.set(-220 + f * 440, 8 + ((i * 0.414) % 1) * 40, (((i * 0.7548 + t * speed / 220) % 1) * 220) - 110);
    m.material.opacity = a; m.visible = a > 0.01;
  });
}
function studioWind(t, on, through = false, d = 3) {   // streaks flowing across the slice (+z), bending around a solid deck
  S2.wind.forEach((m, i) => {
    m.visible = on; if (!on) return;
    const y = 6 - ((i * 0.414) % 1) * 16, x = -14 + ((i * 0.618) % 1) * 28; let z = (((i * 0.7548 + t * 0.9) % 1) * 50) - 25;
    let yy = y; if (!through && Math.abs(z) < 9 && y < 1.5 && y > -d - 1.5) yy = y > -d / 2 ? 2 + (y + d / 2) * 0.3 : -d - 2 + (y + d / 2) * 0.3;
    m.position.set(x, yy, z); m.rotation.y = Math.PI / 2;
  });
}
function show({ bridge = true, b2 = false, car = false, traffic = false, studio = false, girder = false, plan = false, truss = false, tunnel = false, vort = false }) {
  B.grp.visible = bridge; B.segs.forEach((g) => (g.visible = bridge && g.visible)); B2.grp.visible = b2; B.car.visible = car;
  B.traffic.forEach((c) => (c.visible = traffic));
  S2.grp.visible = studio; WD.clouds.visible = !studio; WD.gulls.visible = !studio; WD.flags.forEach((f) => (f.visible = bridge)); S2.road.visible = studio && !tunnel; S2.girders.visible = girder; S2.plan.visible = plan; S2.truss.visible = truss;
  S2.grates.forEach((g) => (g.visible = truss && !tunnel)); S2.tunnel.visible = tunnel; S2.model.grp.visible = tunnel; S2.vort.forEach((v) => (v.visible = vort));
}
function world(L, t, wind = 1) {
  WD.sea.update(t, undefined, window.__L.camera); WD.hillsW.update(t, wind); WD.hillsE.update(t, wind); WD.clouds.update(t); WD.gulls.update(t, window.__L.camera);
  WD.boats.update(t); WD.flags.forEach((f) => f.update(t, wind)); WD.debris.update(t);
}
function calendar(L, x, y, mon, day, year, a) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-0.05);
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-100, -95, 200, 200, 16); c.fill();
  c.fillStyle = '#e0452f'; c.beginPath(); c.roundRect(-100, -95, 200, 56, [16, 16, 0, 0]); c.fill();
  L.font(38, 'JetBrains Mono', 800); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(mon, 0, -54);
  L.font(92); c.fillStyle = '#1c2530'; c.fillText(day, 0, 52); L.font(28, 'JetBrains Mono', 800); c.fillText(year, 0, 90); c.restore();
}
function clock(L, x, y, r, hours, label, a = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#1c2530'; c.lineWidth = 8; c.stroke();
  for (let k = 0; k < 12; k++) { const q = k * Math.PI / 6; c.lineWidth = k % 3 ? 3 : 6; c.beginPath(); c.moveTo(0.78 * r * Math.cos(q), 0.78 * r * Math.sin(q)); c.lineTo(0.9 * r * Math.cos(q), 0.9 * r * Math.sin(q)); c.stroke(); }
  const mq = (hours % 1) * 2 * Math.PI - Math.PI / 2, hq = (hours % 12) / 12 * 2 * Math.PI - Math.PI / 2; c.lineCap = 'round';
  c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.5 * r * Math.cos(hq), 0.5 * r * Math.sin(hq)); c.stroke();
  c.strokeStyle = '#e0452f'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.8 * r * Math.cos(mq), 0.8 * r * Math.sin(mq)); c.stroke(); c.restore();
  if (label) L.tag(label, x, y + r + 60, 34, '#ffffff', a);
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineWidth = 16 * s; c.strokeStyle = 'rgba(8,12,18,0.9)';
  const path = () => { c.beginPath(); if (ok) { c.moveTo(x - 40 * s, y); c.lineTo(x - 8 * s, y + 32 * s); c.lineTo(x + 44 * s, y - 34 * s); } else { c.moveTo(x - 34 * s, y - 34 * s); c.lineTo(x + 34 * s, y + 34 * s); c.moveTo(x + 34 * s, y - 34 * s); c.lineTo(x - 34 * s, y + 34 * s); } };
  path(); c.lineWidth = 22 * s; c.stroke(); path(); c.lineWidth = 12 * s; c.strokeStyle = ok ? '#5fe08a' : '#ff4b3a'; c.stroke(); c.restore();
}
function dimLine(L, a3, b3, label, color, a) {
  const pa = L.project(a3), pb = L.project(b3); if (!pa || !pb || a <= 0) return;
  L.arrow((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, pa[0], pa[1], color, a, 6); L.arrow((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, pb[0], pb[1], color, a, 6);
  L.tag(label, (pa[0] + pb[0]) / 2 + 120, (pa[1] + pb[1]) / 2 + 14, 40, color, a);
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {
    // HOOK: behind the red car on the twisting road; the road ahead tears away at 1.2 s, the car goes with it
    const tbr = 1.2;
    WD.debris.reset(); for (let k = 0; k < 3; k++) WD.debris.splash(CUT[0] + 10 + 20 * k, 0, tbr + fallHit(k), 1.1);
    WD.debris.splash(CAR_X, 5, tbr + fallHit(2), 1.4);
    WD.debris.burst(v3(CUT[1], DECK_Y, 0), tbr, 35, 16); WD.debris.burst(v3(CUT[0], DECK_Y, 0), tbr, 30, 14);
    show({ car: true }); updateBridge(B, t, 0.72, 0, tbr, B.car); windUpdate(t);
    // camera rides just behind the car, then follows it over the edge, then cranes up to show the gap
    const carP = new THREE.Vector3().setFromMatrixPosition(B.car.matrix);
    const follow = seg(t, tbr + 0.1, tbr + 0.6) * (1 - seg(t, 2.6, 3.4));
    const tgt0 = v3(-10, 17, 0).lerp(v3(carP.x - 4, Math.max(carP.y, 1), carP.z), follow);
    if (t < 2.6) L.look(v3(46, 27.5, 0.5).lerp(v3(44, 31, -24), seg(t, tbr + 0.1, 2.2)), tgt0, 56);
    else L.camPath([[2.6, v3(44, 31, -24), v3(14, 3, 0), 56], [T, v3(125, 48, -62), v3(0, 14, 0), 46]], t);
    world(L, t);
    return (L) => {
      L.text('Why are big bridges', 540, 250, 92, '#ffffff');
      L.text('so THICK?', 540, 385, 142, COL.accent);
      if (t < tbr + 0.1) {
        const p = L.project(v3(CAR_X, DECK_Y + 4, 0));
        if (p) { const a = seg(t, 0.15, 0.35); L.arrow(Math.min(p[0] + 170, 900), p[1] - 170, p[0] + 30, p[1] - 40, COL.cyan, a); L.tag('A CAR LEFT ON THE BRIDGE', Math.min(p[0] + 150, 700), p[1] - 200, 34, COL.cyan, a); }
      }
      L.stamp("IT'S TEARING APART!", 540, 560, '#ff8a3d', seg(t, tbr + 0.05, tbr + 0.25) * (1 - seg(t, L.P('h', 1, 0), L.P('h', 1, 0.2))), 56);
      L.stamp('4 MONTHS OLD', 540, 560, '#6fd3ff', seg(t, L.P('h', 2, 0), L.P('h', 2, 0.25)), 56);
    };
  },

  q(L, t, T) {   // the wreck, the question, the date
    show({}); WD.debris.reset(); updateBridge(B, t + 30, 0.25, 0, -99); windUpdate(t, 0.25);
    L.camPath([[0, v3(125, 48, -62), v3(0, 14, 0), 46], [T, v3(60, 70, -150), v3(-20, 10, 0), 46]], t); world(L, t);
    return (L) => {
      L.text('Why are big bridges', 540, 250, 92, '#ffffff'); L.text('so THICK?', 540, 385, 142, COL.accent);
      calendar(L, 210, 1180, 'NOV', '7', '1940', seg(t, L.P('q', 2, 0), L.P('q', 2, 0.3)));
      const lb = seg(t, L.P('q', 1, 0), L.P('q', 1, 0.4));
      L.tag('TACOMA NARROWS BRIDGE', 660, 1150, 36, '#ffffff', lb); L.tag('WASHINGTON, USA', 660, 1220, 32, COL.cyan, lb);
    };
  },
  s1(L, t, T) {  // opening day, Galloping Gertie: the road rolls in waves with traffic on it
    show({ traffic: true }); WD.debris.reset();
    const bo = 1.0 + 2.4 * seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.5));
    updateBridge(B, t, 0, bo); windUpdate(t, 0.2 * seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.4)));
    B.traffic.forEach((car, i) => {
      const dir = i % 2 ? -1 : 1, speed = 14;                                          // dir +1 drives toward +x
      const x = -230 + (((180 + i * 40 * (dir > 0 ? 1 : 3) + dir * t * speed) % 460) + 460) % 460; const [th, yo] = pose(x, t, 0, bo);
      const lane = dir * BW / 4;                                                        // right-hand traffic: +x traffic on +z side
      const slope = Math.abs(x) < 140 ? bo * 3 * Math.PI / 280 * Math.cos(3 * Math.PI * (x + 140) / 280) * Math.sin(4.5 * t) : 0;
      car.matrix.copy(deckMatrix(x, th, yo).multiply(new THREE.Matrix4().makeTranslation(0, 0.25, lane)).multiply(new THREE.Matrix4().makeRotationZ(slope)).multiply(new THREE.Matrix4().makeRotationY(dir > 0 ? 0 : Math.PI)));
      car.matrixWorldNeedsUpdate = true; car.userData.wheels.forEach((w) => (w.rotation.z = -t * speed / 0.62));   // wheels roll forward
    });
    const lead = -50 + t * 14;   // chase the blue car (traffic 0, driving toward +x) along the rolling deck
    L.look(v3(lead - 22, 31, 2.25), v3(lead + 28, 18.5, 1.5), 54); world(L, t);   // in the blue car's lane, above the lamps
    return (L) => {
      calendar(L, 210, 380, 'JUL', '1', '1940', seg(t, 0, 0.3)); L.stamp('OPEN!', 560, 380, '#5fe08a', seg(t, L.P('s1', 0, 0.5), L.P('s1', 0, 0.7)), 64);
      const gg = seg(t, L.P('s1', 1, 0.5), L.P('s1', 1, 0.8)); L.text('GALLOPING GERTIE', 540, 600, 84, COL.accent, gg);
    };
  },
  s2(L, t, T) {  // cut-away: the deck that was planned vs the deck that was built
    const t1 = L.P('s2', 1, 0), tsq = L.P('s2', 2, 0.2);
    if (t < t1) {
      show({}); updateBridge(B, t, 0, 0.3); windUpdate(t, 0);
      L.camPath([[0, v3(-62, 30, -34), v3(-40, 18, 0), 40], [t1, v3(-52, 24, -20), v3(-40, 18, 0), 36]], t); world(L, t);
      return (L) => { const p = L.project(v3(-40, DECK_Y - 1, -BW / 2)); if (p) { L.arrow(p[0] + 220, p[1] - 260, p[0] + 20, p[1] - 30, COL.accent, 1); } L.stamp('THIS THIN?!', 540, 560, '#ff8a3d', seg(t, 0.1, 0.3), 72); };
    }
    const sq = seg(t, tsq, tsq + 0.8);
    show({ bridge: false, studio: true, girder: t >= tsq, plan: sq < 1 });
    S2.plan.scale.y = 1 - (1 - 8 / 25) * sq; S2.girders.scale.y = sq < 1 ? 0.001 + sq : 1;
    studioWind(t, false); world(L, t);
    L.camPath([[t1, v3(-30, 10, -42).add(STUDIO), v3(0, -3, 0).add(STUDIO), 40], [T, v3(-38, 6, -36).add(STUDIO), v3(0, -3, 0).add(STUDIO), 40]], t);
    return (L) => {
      L.text('CUT-AWAY: THE DECK', 540, 330, 44, '#ffffff', 1, 'center', 'JetBrains Mono', 8);
      if (sq < 1) { L.tag('THE PLAN: 25 FT TRUSS', 540, 1240, 44, COL.cyan, seg(t, t1 + 0.3, t1 + 0.6) * (1 - sq)); dimLine(L, v3(-12, 0, -7).add(STUDIO), v3(-12, -25 * FT, -7).add(STUDIO), '25 FT', COL.cyan, seg(t, t1 + 0.4, t1 + 0.8) * (1 - sq)); }
      else { L.tag('THEY BUILT: 8 FT SOLID GIRDERS', 540, 1240, 42, COL.accent, 1); dimLine(L, v3(-12, 0.3, -7).add(STUDIO), v3(-12, -8 * FT, -7).add(STUDIO), '8 FT', COL.accent, seg(t, L.P('s2', 3, 0), L.P('s2', 3, 0.3))); }
    };
  },
  s3(L, t, T) {  // 7 Nov: wind, the cable band slips, bounce turns into twist
    show({}); WD.debris.reset();
    const tsl = L.P('s3', 4, 0.55); const tw = 0.7 * seg(t, tsl, tsl + 1.4), bo = 1.8 * (1 - seg(t, tsl, tsl + 0.9));
    const wv = seg(t, L.P('s3', 1, 0), L.P('s3', 1, 0.4));
    updateBridge(B, t, tw, bo); windUpdate(t, 0.15 + 0.4 * wv, 60 + 60 * wv);
    L.camPath([[0, v3(-150, 55, -110), v3(-10, 16, 0), 44], [T, v3(-95, 40, -120), v3(-20, 17, 0), 44]], t); world(L, t);
    return (L) => {
      calendar(L, 210, 380, 'NOV', '7', '1940', seg(t, 0, 0.3));
      clock(L, 860, 370, 95, 9.5 + 0.6 * seg(t, 0.3, L.P('s3', 3, 0.6)), t >= L.P('s3', 3, 0.3) ? 'AFTER 10 AM' : null, seg(t, 0, 0.3));
      L.stamp('~40 MPH WIND', 540, 640, '#d6e4f0', wv * (1 - seg(t, L.P('s3', 3, 0), L.P('s3', 3, 0.2))), 56);
      if (t >= tsl - 0.3) {
        const p = L.project(v3(0, DECK_Y + 2, -BW / 2)); const k = seg(t, tsl - 0.3, tsl);
        if (p) { const c = L.ctx; const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 90); g.addColorStop(0, `rgba(255,138,61,${0.9 * k})`); g.addColorStop(1, 'rgba(255,138,61,0)'); c.fillStyle = g; c.beginPath(); c.arc(p[0], p[1], 90, 0, 7); c.fill(); }
        L.stamp('CABLE BAND SLIPS', 540, 640, '#ff8a3d', k * (1 - seg(t, L.P('s3', 5, 0), L.P('s3', 5, 0.2))), 50);
        L.stamp('BOUNCE → TWIST', 540, 640, '#ff8a3d', seg(t, L.P('s3', 5, 0.2), L.P('s3', 5, 0.5)) * (1 - seg(t, L.P('s3', 6, 0), L.P('s3', 6, 0.2))), 54);
      }
      for (let i = 0; i < 2; i++) {
        const v = seg(t, L.P('s3', 6 + i, 0), L.P('s3', 6 + i, 0.3)); if (!v) continue;
        for (const x of [-70, 70]) for (const s of [-1, 1]) {
          const [th] = pose(x, t, tw, 0); const e = v3(x, DECK_Y + s * BW / 2 * Math.sin(th), s * BW / 2 * Math.cos(th)); const up = s * th >= 0;
          const pe = L.project(e), pn = L.project(e.clone().add(v3(0, up ? 7 : -7, 0)));
          if (pe && pn && ((i === 0) === up)) L.arrow(pe[0], pe[1], pn[0], pn[1], up ? COL.accent : COL.cyan, v, 9);
        }
        L.text(i === 0 ? 'ONE SIDE UP' : 'OTHER SIDE DOWN', 540, 1180 + i * 80, 62, i === 0 ? COL.accent : COL.cyan, v);
      }
    };
  },
  s4(L, t, T) {  // flutter: the deck end-on in the wind, each twist feeding the next
    show({ bridge: false, studio: true, girder: true });
    const amp = 0.12 + 0.5 * seg(t, L.P('s4', 3, 0), T); const th = amp * Math.sin(t * 4.2);
    S2.girders.scale.y = 1; S2.road.rotation.x = th; S2.girders.rotation.x = th;
    studioWind(t, true, false, 8 * FT);
    S2.vort.forEach((r, i) => { const ph = (t * 0.6 + i / 4) % 1; r.visible = t > 0.2; r.position.set(0, (i % 2 ? 2 : -4) + Math.sin(t * 4.2), 7.5 + ph * 7); r.rotation.set(0, Math.PI / 2, t * 3 * (i % 2 ? 1 : -1)); r.scale.setScalar(0.5 + 0.6 * ph); });
    L.look(v3(-72, 0, 2).add(STUDIO), v3(0, -1, 2).add(STUDIO), 30); world(L, t);
    return (L) => {
      L.text('WIND TEST · DECK END-ON', 540, 470, 36, '#ffffff', 1, 'center', 'JetBrains Mono', 8);
      L.stamp('RESONANCE?', 540, 340, '#d6e4f0', seg(t, L.P('s4', 0, 0.3), L.P('s4', 0, 0.6)) * (1 - seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.2))), 64);
      mark(L, 540, 330, false, seg(t, L.P('s4', 1, 0), L.P('s4', 1, 0.15)) * (1 - seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.2))), 2.2);
      L.stamp('FLUTTER', 540, 340, '#ff8a3d', seg(t, L.P('s4', 2, 0), L.P('s4', 2, 0.25)), 84);
      const mt = seg(t, L.P('s4', 3, 0), L.P('s4', 3, 0.3));
      if (mt) { const c = L.ctx; c.globalAlpha = mt; c.fillStyle = 'rgba(8,12,18,0.8)'; c.beginPath(); c.roundRect(200, 1250, 680, 40, 12); c.fill(); c.fillStyle = '#ff8a3d'; c.beginPath(); c.roundRect(206, 1256, 668 * clamp(amp / 0.62), 28, 9); c.fill(); c.globalAlpha = 1; L.text('TWIST', 180, 1284, 34, '#ffffff', mt, 'right', 'JetBrains Mono', 6); }
      L.tag('TWIST → MORE WIND PUSH → BIGGER TWIST', 540, 1200, 32, COL.accent, seg(t, L.P('s4', 5, 0), L.P('s4', 5, 0.3)));
    };
  },
  s5(L, t, T) {  // 11:02 — the centre falls; the car goes too; no people died
    const tbr = L.P('s5', 1, 0.05);
    show({ car: true }); WD.debris.reset(); for (let k = 0; k < 3; k++) WD.debris.splash(CUT[0] + 10 + 20 * k, 0, tbr + 20 + fallHit(k), 1.4);
    WD.debris.splash(CAR_X, 5, tbr + 20 + fallHit(2), 1.5);
    WD.debris.burst(v3(CUT[1], DECK_Y, 0), tbr + 20, 35, 16); WD.debris.burst(v3(CUT[0], DECK_Y, 0), tbr + 20, 30, 14);
    updateBridge(B, t + 20, t < tbr ? 0.7 : 0.7 * (1 - seg(t, tbr, tbr + 3)), 0, tbr + 20, B.car); windUpdate(t, 0.3);
    L.camPath([[0, v3(-55, 7, -62), v3(8, 19, 0), 50], [T, v3(-46, 5, -58), v3(8, 13, 0), 50]], t); world(L, t + 20);
    return (L) => {
      clock(L, 860, 370, 95, 11 + 2 / 60, null, 1); L.stamp('11:02 AM', 300, 370, '#ff8a3d', seg(t, 0.05, 0.25), 70);
      dimLine(L, v3(CUT[0], DECK_Y + 8, -BW / 2), v3(CUT[1], DECK_Y + 8, -BW / 2), '≈600 FT', COL.accent, seg(t, tbr + 0.6, tbr + 0.9));
      L.tag('A CAR LEFT ON IT WENT DOWN TOO', 540, 1180, 38, COL.cyan, seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.3)) * (1 - seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.2))));
      L.text('NO PEOPLE DIED', 540, 1250, 62, '#ffffff', seg(t, L.P('s5', 3, 0), L.P('s5', 3, 0.3)));
    };
  },
  s6(L, t, T) {  // the 1950 fix, then the wind tunnel
    const tt0 = L.P('s6', 3, 0);
    if (t < tt0) {
      show({ bridge: false, studio: true, girder: t < 0.6, truss: true });
      S2.girders.scale.y = 1; S2.road.rotation.x = 0; S2.girders.rotation.x = 0;
      const grow = seg(t, 0.3, L.P('s6', 0, 0.8)); S2.truss.scale.y = 8 / 33 + (1 - 8 / 33) * grow;
      const gr = seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)); S2.grates.forEach((g) => (g.material.emissiveIntensity = 0.5 + 2.5 * gr * (0.6 + 0.4 * Math.sin(t * 6))));
      studioWind(t, true, true, 33 * FT);
      L.camPath([[0, v3(-32, 10, -44).add(STUDIO), v3(0, -5, 0).add(STUDIO), 42], [tt0, v3(-40, 5, -38).add(STUDIO), v3(0, -6, 0).add(STUDIO), 42]], t); world(L, t);
      return (L) => {
        L.stamp('1950: THE FIX', 540, 340, '#6fd3ff', seg(t, 0, 0.25), 66);
        dimLine(L, v3(-12, 0, -7).add(STUDIO), v3(-12, -33 * FT * S2.truss.scale.y, -7).add(STUDIO), '33 FT', COL.cyan, seg(t, L.P('s6', 0, 0.6), L.P('s6', 0, 0.9)));
        L.tag('OPEN GRATES LET WIND THROUGH', 540, 1180, 38, COL.cyan, seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.3)));
        L.tag('+ SHOCK ABSORBERS', 540, 1250, 38, '#ffffff', seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.3)));
      };
    }
    show({ bridge: false, studio: true, tunnel: true });
    S2.fan.rotation.x = t * 12; updateBridge(S2.model, t, 0.02, 0); studioWind(t, true, true, 0);
    L.camPath([[tt0, v3(-14, 4, -58).add(STUDIO), v3(0, -6, 0).add(STUDIO), 50], [T, v3(8, 2, -58).add(STUDIO), v3(0, -6, 0).add(STUDIO), 50]], t); world(L, t);
    return (L) => { L.tag('SCALE MODEL', 540, 1100, 36, COL.cyan, seg(t, tt0 + 0.3, tt0 + 0.6)); L.stamp('WIND TUNNEL TEST', 540, 380, '#ff8a3d', seg(t, tt0 + 0.1, tt0 + 0.35), 60); L.stamp('REQUIRED', 540, 1220, '#6fd3ff', seg(t, L.P('s6', 3, 0.5), L.P('s6', 3, 0.8)), 70); };
  },
  s7(L, t, T) {  // callback: same wind, 1940 deck twists, 1950 deck holds
    show({ b2: true }); WD.debris.reset();
    updateBridge(B, t, 0.7, 0); updateBridge(B2, t, 0.0, 0); windUpdate(t, 0.35, 90);
    L.camPath([[0, v3(-235, 95, -55), v3(0, 10, 48), 40], [T, v3(-215, 88, -75), v3(0, 10, 48), 40]], t); world(L, t);
    return (L) => {
      const hd = seg(t, 0, 0.2) * (1 - seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.2)));
      L.text('REMEMBER THAT TWIST?', 540, 300, 72, COL.accent, hd); L.tag('SAME WIND', 540, 390, 38, '#ffffff', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.3)) * hd);
      const p1 = L.project(v3(-20, DECK_Y + 6, 0)), p2 = L.project(v3(-20, DECK_Y + 10, 95));
      if (p1) { L.tag('1940 · 8 FT SOLID', clamp(p1[0], 220, 760), p1[1] - 40, 34, COL.accent, 1); mark(L, clamp(p1[0], 220, 760), p1[1] - 140, false, seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.2)), 0.9); }
      if (p2) { L.tag('1950 · 33 FT OPEN', clamp(p2[0], 220, 760), p2[1] - 40, 34, COL.cyan, seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.3))); mark(L, clamp(p2[0], 220, 760), p2[1] - 140, true, seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.2)), 0.9); }
      L.stamp('BUILT LIKE THAT', 540, 330, '#ff8a3d', seg(t, L.P('s7', 5, 0.4), L.P('s7', 5, 0.75)), 72);
    };
  },
  s8(L, t, T) {  // question + next
    show({ bridge: false, b2: true }); updateBridge(B2, t, 0, 0.5); windUpdate(t, 0);
    // arc stays clear of the towers (old orbit flew past the east tower's flag)
    const a = 0.2 + t * 0.05; L.look(v3(-20 + 190 * Math.sin(a), 55, 95 - 190 * Math.cos(a)), v3(0, 16, 95), 48); world(L, t);
    return (L) => {
      L.stamp('BUILT LIKE THAT', 540, 300, '#ff8a3d', seg(t, 0, 0.4), 60);
      L.text('?', 540, 980 + 10 * Math.sin(t * 3), 280, COL.accent, seg(t, 0.1, 0.5));
      const yn = seg(t, L.P('s8', 1, 0), L.P('s8', 1, 0.3));
      [['YES', '#5fe08a', 330], ['NO', '#ff4b3a', 750]].forEach(([s, col, x], i) => { if (!yn) return; const c = L.ctx; const pop = 1 + 0.06 * Math.sin(t * 6 + i * 3); c.save(); c.translate(x, 1090); c.scale(pop, pop); c.globalAlpha = yn; c.fillStyle = col; c.beginPath(); c.roundRect(-140, -60, 280, 110, 24); c.fill(); c.restore(); L.text(s, x, 1112, 70, '#10161e', yn, 'center', 'Space Grotesk', 0); });
      L.tag('💬 COMMENT BELOW', 540, 1230, 40, '#ffffff', seg(t, L.P('s8', 2, 0), L.P('s8', 2, 0.4)));
      const nx = seg(t, L.LEAD + L.data.dur.s8 + 0.3, L.LEAD + L.data.dur.s8 + 0.7);
      L.tag('NEXT: THE RAILS THAT BENT IN THE SUN', 540, 1330, 36, COL.accent, nx);
    };
  },
};
