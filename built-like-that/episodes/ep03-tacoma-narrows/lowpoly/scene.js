// ep03 low-poly (owner pivot 2026-12-15): Why are big bridges so thick? — Tacoma Narrows, 1940.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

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
const BW = 9, DECK_Y = 19.5, TOP_Y = 44, SEGL = 5, OM = (2 * Math.PI) / 2.6;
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
    if (((x / SEGL) | 0) % 2 === 0) { const ln = new THREE.Mesh(new THREE.BoxGeometry(SEGL * 0.55, 0.06, 0.25), lineM); ln.position.y = 0.28; g.add(ln); }
    g.userData.x = x + SEGL / 2; grp.add(g); segs.push(g);
  }
  // towers
  for (const tx of [-140, 140]) {
    for (const s of [-1, 1]) { const leg = L.box(2.4, TOP_Y + 4, 2.4, color); leg.position.set(tx, (TOP_Y + 4) / 2 - 2, s * (BW / 2 + 1)); grp.add(leg); }
    for (const yb of [TOP_Y + 1, 33, 15]) { const cb = L.box(1.8, 1.6, BW + 4.4, color); cb.position.set(tx, yb, 0); grp.add(cb); }
    const pier = L.box(8, 6, BW + 8, COL.concrete); pier.position.set(tx, 0.5, 0); grp.add(pier);
  }
  for (const ax of [-252, 252]) { const an = L.box(10, 24, BW + 6, COL.concrete); an.position.set(ax, 9, 0); grp.add(an); }
  // cables (static) + hangers (follow the deck)
  const cabM = steelM;
  for (const s of [-1, 1]) for (let x = -250; x < 250; x += 5) {
    const r = L.rod(0.45, color, 5); L.setRod(r, v3(x, ycable(x), s * BW / 2), v3(x + 5, ycable(x + 5), s * BW / 2)); grp.add(r);
  }
  const hangers = [];
  for (const s of [-1, 1]) for (let x = -245; x <= 245; x += 10) {
    if (Math.abs(Math.abs(x) - 140) < 4) continue;
    const r = L.rod(0.15, color, 4); grp.add(r); hangers.push({ r, x, s });
  }
  return { grp, segs, hangers, depth };
}

function buildCar(L) {
  const g = new THREE.Group(); g.matrixAutoUpdate = false;
  const body = L.box(6.4, 1.5, 3.0, COL.car); body.position.y = 1.3; g.add(body);
  const cab = L.box(3.6, 1.3, 2.7, COL.carDark); cab.position.set(-0.4, 2.65, 0); g.add(cab);
  const gl = L.box(3.65, 0.8, 2.75, COL.glass); gl.position.set(-0.4, 2.7, 0); g.add(gl);
  for (const [wx, wz] of [[-2, -1.5], [2, -1.5], [-2, 1.5], [2, 1.5]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 8), L.mat(COL.tyre)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.75, wz); w.castShadow = true; g.add(w);
  }
  for (const wz of [-1, 1]) { const hl = L.box(0.2, 0.4, 0.6, 0xfff3c4, { emissive: 0xffe08a, emissiveIntensity: 0.8 }); hl.position.set(3.25, 1.4, wz); g.add(hl); }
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
  if (car) {
    const tt = broken ? tbr : t; const [th, yo] = pose(CAR_X, tt, tw, bo);
    const sl = clamp(0.2 - 0.55 * Math.sin(th) * clamp(tt / 1.1), -0.62, 0.62) * BW / 2;   // slides toward the low edge
    let m = deckMatrix(CAR_X, th, yo).multiply(new THREE.Matrix4().makeTranslation(0, 0.25, sl)).multiply(new THREE.Matrix4().makeRotationY(Math.PI + 0.25 * Math.sin(th)));
    if (broken) {
      const u = t - tbr; const k = Math.min(2, Math.floor((CAR_X - CUT[0]) / 20));
      m = chunkMatrix(k, u).multiply(m).multiply(new THREE.Matrix4().makeRotationX(1.6 * u)).multiply(new THREE.Matrix4().makeRotationZ(0.9 * u));
      m.premultiply(new THREE.Matrix4().makeTranslation(0, -4 * u * u, 0));
    }
    car.matrix.copy(m); car.matrixWorldNeedsUpdate = true; car.visible = m.elements[13] > -6;
  }
}

// ---------- world ----------
export function setup(L) {
  window.__L = L;
  L.sky('#4d6a86', '#d2d9d9', 300, 1500); L.lights(v3(-0.45, 1, -0.75), 200);
  L.sea(2600, 80); L.splashInit(70); L.clouds(10, 130, 900);
  L.hills(-560, -250, -380, 380, 70, 3, 140); L.hills(250, 560, -380, 380, 60, 7, 140);
  B = buildBridge(L); B.car = buildCar(L);
  // wind streaks
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  B.wind = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 9), wm); L.scene.add(m); B.wind.push(m); }
}
function windUpdate(t, a = 0.35, speed = 60) {
  B.wind.forEach((m, i) => {
    const f = (i * 0.618) % 1; m.position.set(-200 + f * 400, 8 + ((i * 0.414) % 1) * 40, (((i * 0.7548 + t * speed / 200) % 1) * 200) - 100);
    m.material.opacity = a;
  });
}
function world(L, t) { L.seaUpdate(t); L.cloudsUpdate(t); L.splashUpdate(t); }

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {
    // HOOK: behind the red car on the twisting road; the road ahead tears away at 1.2 s, the car goes with it
    const tbr = 1.2;
    L._splashes = []; for (let k = 0; k < 3; k++) L.splash(CUT[0] + 10 + 20 * k, 0, tbr + fallHit(k), 1.2);
    L.splash(CAR_X, 0, tbr + fallHit(2) - 0.05, 1.6);
    updateBridge(B, t, 0.72, 0, tbr, B.car); windUpdate(t);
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
};
for (const k of CONFIG.order) if (!SCENES[k]) SCENES[k] = (L, t, T) => { updateBridge(B, t, 0, 0); L.look(v3(-200, 60, -150), v3(0, 15, 0), 50); world(L, t); };
