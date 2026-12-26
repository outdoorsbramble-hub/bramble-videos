// ep23 low-poly: Why do grain silos explode? (grain-dust explosions; Westwego, Louisiana, 22 Dec 1977; explosion vents)
// No person (owner default). New look, unlike ep20-ep22 (kitchen macro, valley + train, night storm city): a GOLDEN-HOUR grain terminal on a river in
// wheat country, a half-cut-away silo full of floating dust, a cut-open bucket elevator, a dusty conveyor gallery tunnel, a dusk aftermath shot and a
// side-by-side vented / unvented silo test.
// Hook: frame 0 = the nearest silo's roof already blowing off in a fireball; the blast chains silo to silo along the gallery (a new BOOM about every
// 0.5 s, ep20/ep22 IG lesson) and ends at the headhouse. Generic terminal, no date or place on it (not presented as a real event). Real event later,
// schematic, no people, with its date card. Facts (sources.md): airborne fine dust burns fast (OSU Extension, U. Arkansas Extension); confinement is
// one of the elements (OSU, e2g); many/most primary blasts start in bucket elevator legs, hot bearings / sparks (OSU, UAEX); the first blast shakes
// settled dust loose for a worse secondary (OSU, UAEX, Dust Safety Science); Westwego 22 Dec 1977: 36 died, dozens of silos destroyed/tops blown off,
// the main ~250 ft tower collapsed (64 Parishes, WWL-TV); dust extraction + bearing heat sensors (OSU, 64 Parishes, Dust Safety Science); explosion
// vents are weak panels that open first so pressure escapes before the structure fails (Wikipedia Explosion vent, e2g, OSU/UAEX relief panels);
// 1/8 inch (~3 mm) housekeeping limit (OSHA 1910.272 interpretation, UAEX) — answer only in the YouTube description.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Fields, Sparks, Debris, Gulls, Fireballs } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11'], lead: 0.1, tail: 0.2, epno: 23,
  extra: { h: 0.15, s1: 0.1, s2: 0.1, s3: 0.1, s4: 0.2, s5: 0.1, s6: 0.3, s7: 0.5, s8: 0.1, s9: 0.3, s10: 0.8, s11: 1.0 },
  music: { mood: 'tension' },
  hot: ['explode?', 'food.', 'fuel.', 'gas.', 'grain.', 'dust.', 'fine', 'dust,', 'air.', 'pile', 'barely', 'cloud', 'once,', 'split', 'second.', 'seal', 'concrete',
        'tube,', 'pressure', 'nowhere', 'bucket', 'elevator.', 'hot', 'bearing', 'spark', 'cruel', 'first', 'small.', 'loose', 'every', 'ledge,', 'second', 'worse.',
        'louisiana,', '22', 'december', '1977.', 'dozens', 'tops,', 'tower', 'fell,', '36', 'fans', 'sensors', 'heat.', 'panels', 'weakest', 'part.', 'burst', 'sky,',
        'walls.', 'weak', 'spot,', 'purpose.', 'reason.', 'thick', 'millimetres!', 'next:', 'padlocks', 'tiny', 'hole?'],
  sfx: (L) => {
    const r = [];
    // hook: a BOOM about every half second down the row (scene-relative times match HOOK below)
    r.push(['h', 0, 'boom', 1.0], ['h', 0.02, 'whoomph', 0.8], ['h', 0.5, 'whoomph', 0.6], ['h', 0.55, 'crash', 0.35], ['h', 1.0, 'whoomph', 0.6], ['h', 1.45, 'boom', 0.55], ['h', 1.9, 'whoomph', 0.6]);
    r.push(['s1', 0.25, 'whoomph', 0.5], ['s1', 0.7, 'whoomph', 0.45], ['s1', 1.15, 'boom', 0.5], ['s1', 1.65, 'whoomph', 0.6], ['s1', 1.8, 'rumble', 0.6], ['s1', 2.6, 'crash', 0.3], ['s1', 3.2, 'wind', 0.4]);
    r.push(['s2', 0.2, 'gravel', 0.5], ['s2', 1.6, 'gravel', 0.45], ['s2', 3.0, 'gravel', 0.4], ['s2', 4.4, 'gravel', 0.35]);
    r.push(['s3', 0.5, 'fizz', 0.25], ['s3', L.P('s3', 1, 0.75), 'whoomph', 0.9]);
    r.push(['s4', 0.4, 'whoomph', 0.6], ['s4', L.P('s4', 1, 0.2), 'creak', 0.8], ['s4', L.P('s4', 1, 0.6), 'crack', 0.8], ['s4', L.P('s4', 1, 0.85), 'crack', 0.6]);
    r.push(['s5', 0.1, 'clack', 0.3], ['s5', 1.2, 'clack', 0.3], ['s5', L.P('s5', 1, 0.1), 'grind', 0.5], ['s5', L.P('s5', 1, 0.7), 'zap', 0.5], ['s5', L.P('s5', 1, 0.8), 'whoomph', 0.6]);
    r.push(['s6', L.P('s6', 0, 0.45), 'whoomph', 0.45], ['s6', L.P('s6', 1, 0.3), 'rumble', 0.35], ['s6', L.P('s6', 3, 0.1), 'boom', 0.9], ['s6', L.P('s6', 3, 0.15), 'whoomph', 1.0], ['s6', L.P('s6', 3, 0.5), 'rumble', 0.7]);
    r.push(['s7', 0.3, 'wind', 0.3], ['s7', 4.5, 'wind', 0.25]);
    r.push(['s8', 0.3, 'hum', 0.25], ['s8', L.P('s8', 1, 0), 'whoosh', 0.4], ['s8', L.P('s8', 2, 0.5), 'beep', 0.35]);
    r.push(['s9', L.P('s9', 3, 0.4), 'whoomph', 0.5], ['s9', L.P('s9', 4, 0.1), 'pop', 0.7], ['s9', L.P('s9', 4, 0.15), 'whoomph', 0.8], ['s9', L.P('s9', 5, 0.6), 'crash', 0.6], ['s9', L.P('s9', 5, 0.62), 'boom', 0.7]);
    r.push(['s10', 0.3, 'whoosh', 0.3], ['s10', L.P('s10', 2, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s11', L.P('s11', 2, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 2, 'SOURCES: OSU Extension · U. of Arkansas Ext.'],
  ['s3', 0, 'SOURCES: U. of Arkansas Ext. · OSU Extension'],
  ['s4', 0, 'SOURCES: OSU Extension · e2g'],
  ['s5', 0, 'SOURCES: OSU Extension · U. of Arkansas Ext.'],
  ['s6', 1, 'SOURCES: OSU Ext. · U. of Arkansas · Dust Safety Science'],
  ['s7', 0, 'SOURCES: 64 Parishes · WWL-TV · Dust Safety Science'],
  ['s8', 1, 'SOURCES: OSU Extension · 64 Parishes'],
  ['s9', 1, 'SOURCES: e2g · Wikipedia · OSU Extension'],
];

// ---------- constants ----------
const R = 5, HS = 38, NA = 8, NB = 7;                 // silo radius, height; row A (z = 0) and row B (z = -10.5)
const HH = v3(52, 0, -5), HHH = 64;                   // headhouse
const CUT = v3(-1700, 0, 0), LEGS = v3(-1700, 0, 240), CMP = v3(-1700, 0, -300), GAL = v3(1700, 0, 0);
const HOOK = [-0.15, 0.5, 1.0, 1.45, 1.9, 2.4 + 0.0, 2.85, 3.3];  // row A blast times (global hook clock), nearest first (i = 0 at x = -38.5)
const HOOKB = [0.75, 1.2, 1.7, 2.15, 2.6, 3.05, 3.5];             // row B
const HHT = 3.75;                                                  // headhouse blast
let K = null;
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0.05, ...o });
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function gradTex(top, hor) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
const siloX = (row, i) => (row === 0 ? -38.5 + 11 * i : -33 + 11 * i);
const siloZ = (row) => (row === 0 ? 0 : -10.5);

export function setup(L) {
  K = {};
  L.sky('#5a83b5', '#f2d6a0', 600, 2800); L.lights(v3(-0.75, 0.5, 0.45), 120); L.camera.near = 0.3; L.camera.far = 6000;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight);
  K.bg = { gold: L.scene.background, dusk: gradTex('#262443', '#c0745a'), tunnel: gradTex('#111', '#222') };
  K.fogCol = { gold: new THREE.Color('#f2d6a0'), dusk: new THREE.Color('#9a6656'), tunnel: new THREE.Color('#222') };

  // ===== ground: wheat country + river =====
  K.fields = new Fields(L.scene, { size: 2400, segs: 140, cell: 80, flatR: 115, seed: 23, hedgeTrees: 500, pal: [0xd9b65a, 0xe3c36a, 0xcfa94b, 0xb9a04e, 0x9fae5a, 0xd8b862, 0x8f9a4f] });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(2400, 300), mat(0x3d6f86, { roughness: 0.35, metalness: 0.2 })); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.6, 205); river.receiveShadow = true; L.scene.add(river);
  add(L.scene, new THREE.BoxGeometry(240, 2.2, 6), mat(0x8c8880), 0, 0.5, 54);                // quay wall
  const pad = add(L.scene, new THREE.BoxGeometry(170, 0.5, 100), mat(0x9b968c), 8, 0.25, 4); pad.castShadow = false;
  // a barge at the quay + a few lorries
  const barge = new THREE.Group(); L.scene.add(barge); barge.position.set(-10, 0.6, 72);
  add(barge, new THREE.BoxGeometry(60, 3, 12), mat(0x2f3e52)); add(barge, new THREE.BoxGeometry(56, 1.2, 10), mat(0xc9a24a), 0, 1.9, 0);
  for (let i = 0; i < 3; i++) { const tr = new THREE.Group(); L.scene.add(tr); tr.position.set(-60 + i * 9, 0.5, 30 + (i % 2) * 3); tr.rotation.y = 0.2;
    add(tr, new THREE.BoxGeometry(2.6, 2.6, 2.6), mat([0xd6372b, 0x2f6fb0, 0xe8e2d0][i]), 0, 1.8, 3.2); add(tr, new THREE.BoxGeometry(2.6, 2.8, 7), mat(0xb8b2a4), 0, 1.9, -2); }

  // ===== the terminal: two rows of silos, gallery on top, headhouse =====
  const conc = new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#d8d0bf'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,110,95,0.25)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 2); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,80,70,${0.05 + 0.08 * hash(i, 1)})`; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 2, 8 + 30 * hash(i, 4)); } }), flatShading: false, roughness: 0.9 });
  K.conc = conc; K.lidM = mat(0x9c958a); K.scorch = mat(0x2a2522);
  const bodyG = new THREE.CylinderGeometry(R, R, HS, 28, 1, true), lidG = new THREE.CylinderGeometry(R + 0.15, R + 0.15, 0.9, 28), ringG = new THREE.TorusGeometry(R - 0.1, 0.45, 5, 28); ringG.rotateX(Math.PI / 2);
  const bodyM = conc.clone(); bodyM.side = THREE.DoubleSide;
  K.silos = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < (row ? NB : NA); i++) {
    const x = siloX(row, i), z = siloZ(row);
    const body = add(L.scene, bodyG, bodyM, x, HS / 2, z);
    const lid = add(L.scene, lidG, K.lidM, x, HS + 0.45, z);
    const ring = add(L.scene, ringG, K.scorch, x, HS, z); ring.visible = false;
    K.silos.push({ row, i, x, z, body, lid, ring });
  }
  K.gal = add(L.scene, new THREE.BoxGeometry(92, 3.2, 4.2), mat(0xc9c1b0), 0.5, HS + 1.9, -5.2);
  add(L.scene, new THREE.BoxGeometry(92, 0.5, 4.6), mat(0x7a7468), 0.5, HS + 3.6, -5.2);
  // headhouse (group so it can collapse in the wreck shot)
  K.hh = new THREE.Group(); L.scene.add(K.hh); K.hh.position.copy(HH);
  const hm = conc.clone(); hm.map = conc.map.clone(); hm.map.needsUpdate = true;
  add(K.hh, new THREE.BoxGeometry(16, HHH, 18), hm, 0, HHH / 2, 0);
  add(K.hh, new THREE.BoxGeometry(12, 8, 14), mat(0xbdb5a5), 0, HHH + 4, 0);
  for (let y = 8; y < HHH; y += 7) for (const s of [-1, 1]) add(K.hh, new THREE.BoxGeometry(2.2, 1.6, 0.3), mat(0x2b3440), s * 4, y, 9.05);
  // bucket elevator casing up the front + dust cyclone on the roof + duct
  K.legBox = add(K.hh, new THREE.BoxGeometry(2.4, HHH + 10, 2.4), mat(0x8e9aa3, { metalness: 0.3 }), -5.5, (HHH + 10) / 2, 10.4);
  K.cyc = new THREE.Group(); K.hh.add(K.cyc); K.cyc.position.set(3, HHH + 8, 2);
  add(K.cyc, new THREE.CylinderGeometry(2.2, 2.2, 4, 14), mat(0xb7c0c7, { metalness: 0.4 }), 0, 4, 0); add(K.cyc, new THREE.ConeGeometry(2.2, 4, 14), mat(0xb7c0c7, { metalness: 0.4 }), 0, 0, 0).rotation.x = Math.PI;
  const duct = L.rod(0.7, 0x9aa5ad, 10); L.setRod(duct, v3(-5.5, HHH + 9, 10.4), v3(1.5, HHH + 12, 2)); K.hh.add(duct);
  K.rubble = new THREE.Group(); L.scene.add(K.rubble); K.rubble.visible = false;
  for (let i = 0; i < 40; i++) { const b = add(K.rubble, new THREE.BoxGeometry(2 + 5 * hash(i, 1), 1.5 + 3 * hash(i, 2), 2 + 5 * hash(i, 3)), mat(i % 3 ? 0xb3ab9b : 0x77706a), HH.x - 18 + 36 * hash(i, 4), 1 + 4 * hash(i, 5) * (1 - Math.abs(hash(i, 4) - 0.5)), HH.z - 14 + 28 * hash(i, 6)); b.rotation.set(hash(i, 7) * 2, hash(i, 8) * 3, hash(i, 9)); }

  K.fb = new Fireballs(L.scene, 26, 320); K.deb = new Debris(L.scene, 90);
  K.sparks = new Sparks(L.scene, 200);
  K.gulls = new Gulls(L.scene, { n: 8, centre: v3(-60, 70, 60), radius: 140, seed: 3 });

  // ===== CUT: half-cut-away silo full of dust =====
  K.cut = new THREE.Group(); L.scene.add(K.cut); K.cut.position.copy(CUT);
  const floor = add(K.cut, new THREE.BoxGeometry(120, 1, 120), mat(0x9b968c), 0, -0.5, 0); floor.castShadow = false;
  const wallM = mat(0xd3cab8, { side: THREE.DoubleSide });
  add(K.cut, new THREE.CylinderGeometry(8, 8, 30, 32, 1, true, Math.PI / 2, Math.PI), wallM, 0, 15, 0);
  for (const s of [-1, 1]) add(K.cut, new THREE.BoxGeometry(0.7, 30, 0.7), mat(0xff8a3d), s * 8, 15, 0);   // section edges
  const roofH = new THREE.Mesh(new THREE.CircleGeometry(8.2, 32, Math.PI, Math.PI), mat(0x9c958a, { side: THREE.DoubleSide })); roofH.rotation.x = -Math.PI / 2; roofH.position.y = 30; K.cut.add(roofH); K.cutRoof = roofH;
  add(K.cut, new THREE.BoxGeometry(2, 3, 2), mat(0x8e9aa3), 0, 31.5, -3);
  K.pile = add(K.cut, new THREE.ConeGeometry(7.6, 1, 32, 1, false, Math.PI / 2, Math.PI), mat(0xd9b04f, { side: THREE.DoubleSide }), 0, 0, 0);
  K.stream = L.rod(0.35, 0xe0bb5c, 6); K.cut.add(K.stream);
  K.glow = add(K.cut, new THREE.CylinderGeometry(7.6, 7.6, 1, 32, 1, false, Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: 0xff7a22, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0); K.glow.castShadow = false;
  // floating dust specks (instanced): positions inside the silo, drifting
  K.nd = 700; K.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xe8d6a8, transparent: true, opacity: 0.7, roughness: 1, emissive: 0x3a2e10 }), K.nd);
  K.dust.frustumCulled = false; K.dust.castShadow = false; K.cut.add(K.dust);

  // ===== LEGS: cut-open bucket elevator =====
  K.leg = new THREE.Group(); L.scene.add(K.leg); K.leg.position.copy(LEGS);
  add(K.leg, new THREE.BoxGeometry(120, 1, 120), mat(0x9b968c), 0, -0.5, 0).castShadow = false;
  const casM = mat(0xc3ccd3, { metalness: 0.15, side: THREE.DoubleSide, emissive: 0x1a1d20 });
  add(K.leg, new THREE.BoxGeometry(6, 40, 0.3), casM, 0, 20, -1.6); for (const s of [-1, 1]) add(K.leg, new THREE.BoxGeometry(0.3, 40, 3.2), casM, s * 3, 20, 0);
  add(K.leg, new THREE.BoxGeometry(6.4, 0.3, 3.4), casM, 0, 40, 0);
  for (const s of [-1, 1]) add(K.leg, new THREE.BoxGeometry(0.15, 38, 1.2), mat(0x1f2328), s * 1.75, 20, 0);   // belt runs
  K.head = add(K.leg, new THREE.CylinderGeometry(1.8, 1.8, 1.4, 18), mat(0x50585f, { metalness: 0.4 }), 0, 37.5, 0); K.head.rotation.x = Math.PI / 2;
  add(K.leg, new THREE.CylinderGeometry(1.8, 1.8, 1.4, 18), mat(0x50585f), 0, 2.5, 0).rotation.x = Math.PI / 2;
  K.bearingM = mat(0x6b6f73, { emissive: 0xff3300, emissiveIntensity: 0, metalness: 0.5 });
  K.bearing = add(K.leg, new THREE.CylinderGeometry(0.7, 0.7, 1.0, 14), K.bearingM, 0, 37.5, 1.4); K.bearing.rotation.x = Math.PI / 2;
  add(K.leg, new THREE.BoxGeometry(0.4, 0.4, 1.6), mat(0x3a3f44), 0, 37.5, 2.1);
  K.nb = 44; K.buckets = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.55, 0.9), mat(0xd9a03a), K.nb); K.buckets.castShadow = true; K.buckets.frustumCulled = false; K.leg.add(K.buckets);
  K.grains = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.2, 0.7), mat(0xe3c36a), K.nb); K.grains.frustumCulled = false; K.leg.add(K.grains);
  K.legDust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xe8d6a8, transparent: true, opacity: 0.55, roughness: 1 }), 160); K.legDust.frustumCulled = false; K.leg.add(K.legDust);

  // ===== GAL: conveyor gallery tunnel (closed box, lit inside) =====
  K.galG = new THREE.Group(); L.scene.add(K.galG); K.galG.position.copy(GAL);
  const corr = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#8e8b84'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(40,38,34,0.35)'; g.fillRect(x, 0, 5, h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 7, 0, 3, h); } });
  corr.wrapS = corr.wrapT = THREE.RepeatWrapping; corr.repeat.set(30, 2);
  const tun = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 150), new THREE.MeshStandardMaterial({ map: corr, side: THREE.BackSide, roughness: 0.9 })); tun.position.set(0, 3, -70); K.galG.add(tun);
  add(K.galG, new THREE.BoxGeometry(8, 0.2, 150), mat(0x6e6a62), 0, 0.1, -70).castShadow = false;
  add(K.galG, new THREE.BoxGeometry(1.8, 0.4, 150), mat(0x26282b), 0, 1.0, -70); add(K.galG, new THREE.BoxGeometry(2.2, 0.8, 150), mat(0x55606a), 0, 0.5, -70);
  K.ledges = []; K.layers = [];
  const layerM = mat(0xd9c48f);
  for (let k = 0; k < 20; k++) {
    const z = -4 - k * 7;
    add(K.galG, new THREE.BoxGeometry(8, 0.45, 0.45), mat(0x6b7178, { metalness: 0.3 }), 0, 5.0, z);
    for (const s of [-1, 1]) { add(K.galG, new THREE.BoxGeometry(0.4, 5, 0.4), mat(0x6b7178), s * 3.7, 2.5, z); }
    for (const s of [-1, 1]) { const ly = add(K.galG, new THREE.BoxGeometry(1.2, 0.18, 6.6), layerM, s * 3.3, 2.6, z - 3.5); K.layers.push({ m: ly, z: z - 3.5, s, y: 2.6 }); add(K.galG, new THREE.BoxGeometry(1.2, 0.2, 6.6), mat(0x6b7178), s * 3.3, 2.42, z - 3.5); }
    const beamLayer = add(K.galG, new THREE.BoxGeometry(7.6, 0.14, 0.42), layerM, 0, 5.3, z); K.layers.push({ m: beamLayer, z, s: 0, y: 5.3 });
    if (k % 2 === 0) add(K.galG, new THREE.BoxGeometry(0.8, 0.12, 0.8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 0, 5.9, z - 3.5);
  }
  K.galLight = new THREE.PointLight(0xffe2b0, 60, 60, 1.4); K.galLight.position.set(0, 4.5, -10); K.galG.add(K.galLight);
  K.ngd = 420; K.galDust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xe0cc98, transparent: true, opacity: 0.65, roughness: 1 }), K.ngd); K.galDust.frustumCulled = false; K.galG.add(K.galDust);
  K.wave = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide })); K.galG.add(K.wave);

  // ===== CMP: vented vs unvented silos =====
  K.cmp = new THREE.Group(); L.scene.add(K.cmp); K.cmp.position.copy(CMP);
  add(K.cmp, new THREE.BoxGeometry(140, 1, 140), mat(0x9b968c), 0, -0.5, 0).castShadow = false;
  K.cmpL = { low: add(K.cmp, new THREE.CylinderGeometry(R, R, 12, 28), conc, -8, 6, 0), up: add(K.cmp, new THREE.CylinderGeometry(R, R, 14, 28), conc, -8, 19, 0), lid: add(K.cmp, lidG, K.lidM, -8, 26.45, 0) };
  add(K.cmp, new THREE.CylinderGeometry(R, R, 26, 28), conc, 8, 13, 0); add(K.cmp, lidG, K.lidM, 8, 26.45, 0);
  K.vents = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, px = 8 + Math.cos(a) * 2.6, pz = Math.sin(a) * 2.6;
    const hinge = new THREE.Group(); hinge.position.set(px + Math.cos(a) * 1.0, 26.95, pz + Math.sin(a) * 1.0); hinge.rotation.y = -a; K.cmp.add(hinge);
    const pan = add(hinge, new THREE.BoxGeometry(2.0, 0.2, 2.0), mat(0xff8a3d, { emissive: 0x5a2000 }), -1.0, 0, 0);
    add(K.cmp, new THREE.BoxGeometry(2.3, 0.12, 2.3), mat(0x1c1c1c), px, 26.92, pz).rotation.y = -a;
    K.vents.push({ hinge, a });
  }
}

// ---------- state ----------
function pal(L, p, target = v3(0, 0, 0)) {
  L.scene.background = K.bg[p]; L.scene.fog.color.copy(K.fogCol[p]);
  const dir = p === 'dusk' ? v3(-0.85, 0.22, 0.4) : v3(-0.75, 0.5, 0.45);
  L.sun.target.position.copy(target); L.sun.position.copy(target).addScaledVector(dir.normalize(), 300);
  L.sun.color.set(p === 'dusk' ? 0xff9a66 : 0xffe2b4); L.sun.intensity = p === 'dusk' ? 1.2 : p === 'tunnel' ? 0.0 : 2.3;
  K.hemi.intensity = p === 'dusk' ? 0.75 : p === 'tunnel' ? 0.55 : 1.25;
  L.scene.fog.near = p === 'tunnel' ? 40 : 600; L.scene.fog.far = p === 'tunnel' ? 160 : 2800;
  K.galLight.intensity = p === 'tunnel' ? 60 : 0;
  K.fb.reset(); K.fb.update(-999); K.deb.reset(); K.deb.update(-999); K.sparks.hide(); K.gulls.visible = p === 'gold';
}
// silo blasts at global times: tb(row, i) -> t0 or null; lids fly, scorched ring after; fireballs added by the caller
function silos(t, tb, wreck = null) {
  for (const s of K.silos) {
    const t0 = tb ? tb(s.row, s.i) : null; const gone = wreck ? wreck(s) : false;
    if (gone) { s.lid.visible = false; s.ring.visible = true; continue; }
    if (t0 === null || t < t0) { s.lid.visible = true; s.lid.position.set(s.x, HS + 0.45, s.z); s.lid.rotation.set(0, 0, 0); s.ring.visible = false; continue; }
    const u = t - t0; s.ring.visible = true;
    const y = HS + 0.45 + 26 * u - 9.8 * u * u; const out = v3(s.x - 10, 0, s.z - 3).normalize();
    s.lid.visible = y > -3 && u < 5; s.lid.position.set(s.x + out.x * 5 * u, y, s.z + out.z * 5 * u); s.lid.rotation.set(u * (2 + s.i % 3), 0, u * (1.5 + s.row));
  }
}
function headhouse(fall) {   // 0 standing, 1 collapsed (tilted, sunk, rubble)
  K.hh.rotation.set(0, 0, 0.62 * fall); K.hh.position.set(HH.x + 10 * fall, -26 * fall, HH.z); K.rubble.visible = fall > 0.5;
}
function hookTimes(row, i) { return row === 0 ? HOOK[i] : HOOKB[i]; }
function hookBlasts(tc) {
  K.fb.reset(); K.deb.reset();
  for (const s of K.silos) { const t0 = hookTimes(s.row, s.i); K.fb.add(v3(s.x, HS + 2, s.z), t0, s.row ? 6.5 : 7.5, { smoke: 6, smokeLife: 7 }); if (s.row === 0 && s.i < 3) K.deb.burst(v3(s.x, HS + 1, s.z), t0, 14, 18); }
  K.fb.add(v3(HH.x, HHH + 6, HH.z), HHT, 12, { smoke: 10, smokeLife: 7 }); K.deb.burst(v3(HH.x, HHH + 4, HH.z), HHT, 30, 22);
  K.fb.update(tc); K.deb.update(tc);
}
function cam(L, E, T, fov = 50) { L.look(E, T, fov); }

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why do grain silos', 540, 250, 78, '#ffffff', a); L.text('EXPLODE?', 540, 390, 140, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineWidth = 16 * s; c.lineCap = 'round'; c.strokeStyle = ok ? '#5fe08a' : '#ff5a4a'; c.beginPath();
  if (ok) { c.moveTo(x - 34 * s, y); c.lineTo(x - 8 * s, y + 26 * s); c.lineTo(x + 38 * s, y - 30 * s); } else { c.moveTo(x - 30 * s, y - 30 * s); c.lineTo(x + 30 * s, y + 30 * s); c.moveTo(x + 30 * s, y - 30 * s); c.lineTo(x - 30 * s, y + 30 * s); }
  c.stroke(); c.restore();
}
function flash(L, a, col = '255,236,200') { if (a <= 0) return; const c = L.ctx; c.save(); c.fillStyle = `rgba(${col},${clamp(a)})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function crackLines(L, pts, u, col = '#1d1a17', lw = 6) {   // jagged 2D crack growing along a projected polyline
  if (u <= 0) return; const c = L.ctx; const n = Math.max(2, Math.ceil(pts.length * u)); c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
  pts.slice(0, n).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.restore();
}
function thermo(L, x, y, v, a, okCol = '#5fe08a') {   // little thermometer icon, v 0..1
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.85)'; c.beginPath(); c.roundRect(x - 34, y - 110, 68, 170, 30); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.roundRect(x - 9, y - 92, 18, 110, 9); c.fill();
  const col = v < 0.5 ? okCol : v < 0.8 ? '#ffd23f' : '#ff5a4a'; c.fillStyle = col; c.beginPath(); c.roundRect(x - 9, y + 18 - 110 * clamp(v), 18, 110 * clamp(v), 9); c.fill();
  c.beginPath(); c.arc(x, y + 28, 20, 0, 7); c.fill(); c.restore();
}
function padlock(L, x, y, s, a, hole = 0) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#c9ced3'; c.lineWidth = 26; c.beginPath(); c.arc(0, -60, 70, Math.PI, 0); c.lineTo(70, 0); c.moveTo(-70, -60); c.lineTo(-70, 0); c.stroke();
  c.fillStyle = '#d9a63a'; c.beginPath(); c.roundRect(-110, -20, 220, 190, 26); c.fill(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-110, 120, 220, 50);
  c.fillStyle = '#3a2a10'; c.beginPath(); c.arc(0, 50, 18, 0, 7); c.fill(); c.fillRect(-6, 50, 12, 40);
  c.fillStyle = '#111'; c.beginPath(); c.arc(60, 170, 7, 0, 7); c.fill();
  if (hole > 0) { c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.globalAlpha = a * hole; c.beginPath(); c.arc(60, 170, 28 + 8 * Math.sin(hole * 6), 0, 7); c.stroke(); }
  c.restore();
}
function bracket(L, x, y, s, a) { if (a <= 0) return; L.tag(s, x, y, 64, '#ffd23f', a); }

// ---------- per-set animation ----------
function cutDust(t, dens, fire = 0, fy = 0) {   // floating specks inside the cutaway silo; dens 0..1 how many are shown
  const o = new THREE.Object3D();
  for (let i = 0; i < K.nd; i++) {
    const show = hash(i, 1) < dens; const r = 7.3 * Math.sqrt(hash(i, 2)), a = Math.PI / 2 + Math.PI * hash(i, 3) + 0.05 * t * (hash(i, 6) - 0.5);
    let y = 1.5 + 27.5 * hash(i, 4) + 0.6 * Math.sin(t * 0.7 + i); if (fire > 0 && y < fy) y += 0;
    o.position.set(r * Math.sin(a) + 0.4 * Math.sin(t * 0.5 + i * 0.3), y, r * Math.cos(a) * 0.9 + 0.5);
    const sc = show && !(fire > 0 && y < fy) ? 0.09 + 0.14 * hash(i, 5) : 0; o.scale.setScalar(sc); o.rotation.set(i, t + i, 0); o.updateMatrix(); K.dust.setMatrixAt(i, o.matrix);
  }
  K.dust.instanceMatrix.needsUpdate = true;
}
function cutSet(t, pileH, pour, dens, fireY = 0) {
  K.pile.scale.set(1, pileH, 1); K.pile.position.y = pileH / 2;
  K.stream.visible = pour; if (pour) L_setRod(K.stream, v3(0, 30, -3), v3(0, pileH, -0.5));
  cutDust(t, dens, fireY > 0 ? 1 : 0, fireY);
  K.glow.visible = fireY > 0.01; K.glow.scale.set(1, Math.max(0.01, fireY), 1); K.glow.position.y = fireY / 2; K.glow.material.opacity = 0.55 + 0.1 * Math.sin(t * 30);
}
let L_ = null; function L_setRod(m, a, b) { L_.setRod(m, a, b); }
function legSet(t, heat = 0) {
  const o = new THREE.Object3D(), L0 = 35, loop = 2 * L0 + 2 * Math.PI * 1.9;
  for (let i = 0; i < K.nb; i++) {
    const s = ((i / K.nb) * loop + t * 4.0) % loop; let x, y, rz = 0, full = false;
    if (s < L0) { x = 2.25; y = 2.5 + s; full = true; }
    else if (s < L0 + Math.PI * 1.9) { const a = (s - L0) / 1.9; x = 2.25 * Math.cos(a); y = 37.5 + 2.25 * Math.sin(a); rz = a; }
    else if (s < 2 * L0 + Math.PI * 1.9) { x = -2.25; y = 37.5 - (s - L0 - Math.PI * 1.9); rz = Math.PI; }
    else { const a = Math.PI + (s - 2 * L0 - Math.PI * 1.9) / 1.9; x = 2.25 * Math.cos(a); y = 2.5 + 2.25 * Math.sin(a); rz = a; full = a > 1.7 * Math.PI; }
    o.position.set(x, y, 0.2); o.rotation.set(0, 0, rz * 0); o.scale.setScalar(1); o.updateMatrix(); K.buckets.setMatrixAt(i, o.matrix);
    o.position.y += 0.32; o.scale.setScalar(full ? 1 : 0); o.updateMatrix(); K.grains.setMatrixAt(i, o.matrix);
  }
  K.buckets.instanceMatrix.needsUpdate = K.grains.instanceMatrix.needsUpdate = true;
  K.head.rotation.y = t * 2.1;
  K.bearingM.emissiveIntensity = heat * (1.4 + 0.3 * Math.sin(t * 12)); K.bearingM.color.setRGB(0.42 + 0.5 * heat, 0.44 - 0.2 * heat, 0.45 - 0.3 * heat);
  for (let i = 0; i < 160; i++) { const a = hash(i, 1) * 6.28; o.position.set(-2.6 + 5.2 * hash(i, 2), 1 + 38 * ((hash(i, 3) + t * 0.03 * (0.5 + hash(i, 4))) % 1), -1.2 + 2.6 * hash(i, 5)); o.scale.setScalar(0.05 + 0.08 * hash(i, 6)); o.rotation.set(a, t, 0); o.updateMatrix(); K.legDust.setMatrixAt(i, o.matrix); }
  K.legDust.instanceMatrix.needsUpdate = true;
}
// gallery: wave from the far end; each ledge's dust layer lifts off as the wave passes (tw = time the wave passes z)
function galSet(t, tb1, vw, tb2) {
  const zw = -136 + vw * (t - tb1);
  K.wave.visible = t > tb1 && zw < 2; K.wave.position.set(0, 3, zw); K.wave.material.opacity = 0.18 + 0.08 * Math.sin(t * 40);
  for (const ly of K.layers) { const tp = tb1 + (ly.z + 136) / vw; ly.m.scale.y = t < tp ? 1 : Math.max(0.01, 1 - (t - tp) / 0.4); }
  const o = new THREE.Object3D();
  for (let i = 0; i < K.ngd; i++) {
    const ly = K.layers[i % K.layers.length]; const tp = tb1 + (ly.z + 136) / vw, u = t - tp;
    if (u < 0) { o.scale.setScalar(0); o.updateMatrix(); K.galDust.setMatrixAt(i, o.matrix); continue; }
    const a = hash(i, 1) * 6.28, sp = 1 + 2 * hash(i, 2), x0 = ly.s ? ly.s * 3.3 : (hash(i, 3) - 0.5) * 7, z0 = ly.z + (hash(i, 4) - 0.5) * 6;
    const k = 1 - Math.exp(-u * 1.6);
    o.position.set(clamp(x0 + Math.cos(a) * sp * k * 1.2 - ly.s * 1.5 * k, -3.6, 3.6), clamp(ly.y + (hash(i, 5) - 0.4) * 3 * k + 0.3 * Math.sin(t * 2 + i), 0.3, 5.7), z0 + Math.sin(a) * sp * k);
    o.scale.setScalar((0.08 + 0.12 * hash(i, 6)) * (0.6 + k)); o.rotation.set(i, t, 0); o.updateMatrix(); K.galDust.setMatrixAt(i, o.matrix);
  }
  K.galDust.instanceMatrix.needsUpdate = true;
  K.fb.reset();
  K.fb.add(v3(GAL.x, 2.5, -136), tb1, 2.2, { smoke: 3, up: 0.1 });
  if (tb2 !== null) for (let k = 0; k < 22; k++) { const z = -136 + k * 6.5; K.fb.add(v3(GAL.x + (hash(k, 1) - 0.5) * 2, 3, z), tb2 + k * 0.075, 3.6, { smoke: 0, up: 0.05, life: 1.6 }); }
  K.fb.update(t);
}
function cmpSet(t, tI, tV, tB) {   // vented (right) vs unvented (left)
  const uv = clamp((t - tV) / 0.25);
  K.vents.forEach((v, k) => { v.hinge.rotation.z = -1.9 * ease(uv) * (0.9 + 0.1 * k); });
  const burst = t > tB; K.cmpL.up.visible = !burst; K.cmpL.lid.visible = !burst || t < tB + 0.05;
  K.fb.reset(); K.deb.reset();
  if (t > tI) { // vented: flames go straight up out of the roof
    for (let k = 0; k < 10; k++) K.fb.add(v3(CMP.x + 8, 27 + k * 0.5, CMP.z), tV + 0.1 + k * 0.12, 3.6, { smoke: 2, up: 3.2, life: 1.2, smokeLife: 4 });
    K.fb.add(v3(CMP.x - 8, 18, CMP.z), tB, 10, { smoke: 8, up: 0.4, smokeLife: 5 });
    K.deb.burst(v3(CMP.x - 8, 19, CMP.z), tB, 60, 20);
  }
  K.fb.update(t); K.deb.update(t);
}

export const SCENES = {
  h(L, t, T) {   // frame 0: the nearest silo's roof is already blowing off; the blast chains down the row towards the headhouse
    L_ = L; pal(L, 'gold'); headhouse(0); silos(t, hookTimes); hookBlasts(t); K.fields.update(t); K.gulls.update(t, L.camera);
    const u = seg(t, 0, T + 2); cam(L, v3(lerp(-92, -98, u), lerp(60, 63, u), lerp(66, 72, u)), v3(lerp(-32, -12, u), 34, -4), 50);
    return (L) => {
      title(L);
      pop(L, 'BOOM!', 300, 1180, -0.05, t, '#ffd23f', 120, 0.7); pop(L, 'BOOM!', 560, 1080, 0.5, t, '#ffd23f', 96, 0.6); pop(L, 'BOOM!', 720, 1000, 1.0, t, '#ffd23f', 86, 0.6); pop(L, 'BOOM!', 820, 940, 1.45, t, '#ffd23f', 80, 0.6);
      flash(L, 0.35 * (1 - seg(t, 0, 0.25)));
    };
  },
  s1(L, t, T) {   // crane up: the chain reaches the headhouse; smoke over the whole terminal; "full of food"
    L_ = L; const tc = L.T.h + t; pal(L, 'gold'); headhouse(0); silos(tc, hookTimes); hookBlasts(tc); K.fields.update(tc); K.gulls.update(tc, L.camera);
    const u = seg(t, 0, T); cam(L, v3(lerp(-98, -128, u), lerp(63, 95, u), lerp(72, 140, u)), v3(lerp(-12, 14, u), lerp(34, 30, u), -4), lerp(50, 52, u));
    return (L) => {
      pop(L, 'BOOM!', 740, 760, HHT - L.T.h, t, '#ff5a4a', 120, 0.8);
      L.tag('FULL OF FOOD', 540, 330, 56, '#ffffff', seg(t, 0.1, 0.4));
      const p1 = L.P('s1', 1, 0), p2 = L.P('s1', 2, 0), p3 = L.P('s1', 3, 0);
      L.tag('NOT FUEL', 360, 470, 48, '#ffffff', seg(t, p1, p1 + 0.2)); mark(L, 590, 455, false, seg(t, p1 + 0.1, p1 + 0.3), 0.8);
      L.tag('NOT GAS', 360, 570, 48, '#ffffff', seg(t, p2, p2 + 0.2)); mark(L, 590, 555, false, seg(t, p2 + 0.1, p2 + 0.3), 0.8);
      L.tag('JUST GRAIN', 400, 670, 52, '#ffd23f', seg(t, p3, p3 + 0.2));
    };
  },
  s2(L, t, T) {   // cutaway silo: grain pours in, fine dust rises and fills the air
    L_ = L; pal(L, 'gold', CUT); cutSet(t, lerp(5, 8.5, seg(t, 0, T)), true, lerp(0.05, 1, seg(t, L.P('s2', 1, 0), T)));
    const u = seg(t, 0, T); cam(L, CUT.clone().add(v3(lerp(3, 0, u), lerp(17, 15, u), lerp(50, 54, u))), CUT.clone().add(v3(0, lerp(14, 15, u), -1)), 50);
    return (L) => {
      L.tag('DUST', 540, 330, 72, '#ffd23f', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.3)));
      const q = L.project(CUT.clone().add(v3(4.5, 20, 0))); if (q) { const a = seg(t, L.P('s2', 2, 0.3), L.P('s2', 2, 0.6)); L.tag('FINE DUST IN THE AIR', 540, 440, 44, '#ffffff', a); L.arrow(560, 470, q[0], q[1], '#ffffff', a, 7); }
    };
  },
  s3(L, t, T) {   // 2D magnifier over the dusty silo: a pile smoulders; the same flour as a cloud burns all at once
    L_ = L; pal(L, 'gold', CUT); cutSet(t + 5, 8.5, false, 1);
    cam(L, CUT.clone().add(v3(0, 15, 54)), CUT.clone().add(v3(0, 15, -1)), 50);
    const p1 = L.P('s3', 1, 0), fl = L.P('s3', 1, 0.75);
    return (L) => {
      const c = L.ctx; panel(L, 90, 470, 900, 860, 1, 'rgba(14,20,30,0.9)');
      // left: pile with a lazy little flame
      const pa = 1 - seg(t, p1 - 0.2, p1 + 0.1);
      if (pa > 0) {
        c.save(); c.globalAlpha = pa; c.fillStyle = '#efe4c8'; c.beginPath(); c.moveTo(280, 1120); c.quadraticCurveTo(540, 760, 800, 1120); c.closePath(); c.fill();
        const fh = 70 + 10 * Math.sin(t * 9); c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(510, 900); c.quadraticCurveTo(540, 900 - fh * 1.6, 570, 900); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(525, 900); c.quadraticCurveTo(540, 900 - fh, 555, 900); c.fill(); c.restore();
        L.tag('PILE', 540, 590, 60, '#ffffff', pa); L.tag('BARELY BURNS', 540, 1240, 52, '#9fd7ff', pa * seg(t, 0.8, 1.1));
      }
      // right: the same flour blown into a cloud, then the flame front races through it
      const ca = seg(t, p1 - 0.1, p1 + 0.2);
      if (ca > 0) {
        const spread = seg(t, p1 - 0.1, p1 + 0.9), burn = seg(t, fl - 0.05, fl + 0.35);
        c.save(); c.globalAlpha = ca;
        for (let i = 0; i < 520; i++) {
          const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 330 * (0.25 + 0.75 * spread), x = 540 + Math.cos(a) * r * 1.15, y = 930 + Math.sin(a) * r * 0.95 + 120 * (1 - spread);
          const d = Math.hypot(x - 540, y - 1060) / 520, lit = burn > d;
          c.fillStyle = lit ? (hash(i, 3) < 0.5 ? '#ffd23f' : '#ff7a22') : '#efe4c8'; const s = lit ? 7 + 9 * hash(i, 4) : 4 + 4 * hash(i, 4);
          c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
        }
        c.restore();
        L.tag('CLOUD', 540, 590, 60, '#ffffff', ca * (1 - seg(t, fl, fl + 0.2)));
        L.tag('ALL AT ONCE', 540, 590, 64, '#ff8a3d', seg(t, fl, fl + 0.2));
        flash(L, 0.55 * seg(t, fl + 0.1, fl + 0.3) * (1 - seg(t, fl + 0.3, fl + 0.9)), '255,190,90');
        L.tag('SPLIT SECOND', 540, 1240, 56, '#ffd23f', seg(t, L.P('s3', 2, 0), L.P('s3', 2, 0.2)));
      }
    };
  },
  s4(L, t, T) {   // sealed concrete tube: the dust ignites inside, pressure climbs, the walls crack
    L_ = L; pal(L, 'gold', CUT); const ti = 0.3, fy = 30 * seg(t, ti, ti + 1.3);
    cutSet(t + 10, 8.5, false, 1, fy); K.cutRoof.position.y = 30 + 0.8 * seg(t, L.P('s4', 1, 0.5), T) + 0.15 * Math.sin(t * 40) * seg(t, L.P('s4', 1, 0.4), T);
    const u = seg(t, 0, T), sh = 0.25 * seg(t, L.P('s4', 1, 0.5), T) * Math.sin(t * 47);
    cam(L, CUT.clone().add(v3(sh, lerp(15, 16, u), lerp(56, 50, u))), CUT.clone().add(v3(0, 16.5, -1)), 50);
    return (L) => {
      L.tag('SEALED', 540, 330, 60, '#ffffff', seg(t, 0.2, 0.5) * (1 - seg(t, L.P('s4', 1, 0) - 0.2, L.P('s4', 1, 0))));
      L.tag('NOWHERE TO GO', 540, 330, 60, '#ff5a4a', seg(t, L.P('s4', 1, 0.3), L.P('s4', 1, 0.5)));
      L.gauge(seg(t, ti, T - 0.1) * 1.02, seg(t, 0.4, 0.7), 'PRESSURE', 0.8, 470);
      const cu = seg(t, L.P('s4', 1, 0.6), T);
      for (const s of [-1, 1]) { const pts = []; for (let k = 0; k < 9; k++) { const q = L.project(CUT.clone().add(v3(s * 7.7, 26 - k * 2.6, -1.5 - hash(k, s + 3) * 1.5))); if (q) pts.push([q[0] + (hash(k, s + 5) - 0.5) * 30, q[1]]); } crackLines(L, pts, cu, '#1d1a17', 7); }
      pop(L, 'CRACK!', 540, 1250, L.P('s4', 1, 0.6), t, '#ffd23f', 100, 0.8);
    };
  },
  s5(L, t, T) {   // the bucket elevator: buckets lift grain; the head bearing glows hot; a spark
    L_ = L; pal(L, 'gold', LEGS); const p1 = L.P('s5', 1, 0), sp = L.P('s5', 1, 0.7);
    legSet(t, seg(t, p1, sp)); const bp = LEGS.clone().add(v3(0, 37.5, 1.9));
    K.sparks.update(t, () => ({ p: bp, fwd: v3(-1, 0, 0), side: v3(0, 0, 1) }), (tb) => (tb > sp - 0.6 && tb < T ? 0.8 : 0), { life: 0.5, speed: 3, size: 2 });
    K.fb.reset(); K.fb.add(bp, sp + 0.1, 2.4, { smoke: 3, up: 0.3 }); K.fb.update(t);
    if (t < 1.8) { const u = seg(t, 0, 1.8); cam(L, LEGS.clone().add(v3(4, lerp(10, 26, u), 20)), LEGS.clone().add(v3(0, lerp(14, 32, u), 0)), 56); }
    else { const u = seg(t, 1.8, T); cam(L, LEGS.clone().add(v3(lerp(4, 3, u), lerp(26, 33, u), lerp(20, 11, u))), LEGS.clone().add(v3(0, lerp(32, 36, u), 0)), 54); }
    return (L) => {
      L.tag('BUCKET ELEVATOR', 540, 330, 54, '#ffffff', seg(t, 0.3, 0.6) * (1 - seg(t, p1 - 0.2, p1)));
      const q = L.project(bp); const ha = seg(t, p1, p1 + 0.3);
      L.tag('HOT BEARING', 540, 330, 58, '#ff5a4a', ha);
      if (q) { thermo(L, 880, 640, seg(t, p1, sp), ha); L.arrow(840, 720, q[0] + 30, q[1] - 20, '#ffffff', ha, 7); }
      pop(L, 'SPARK!', 540, 1250, sp, t, '#ffd23f', 96, 0.8); flash(L, 0.4 * seg(t, sp + 0.1, sp + 0.2) * (1 - seg(t, sp + 0.2, sp + 0.7)), '255,180,90');
    };
  },
  s6(L, t, T) {   // the conveyor gallery: a small first blast far away; its shock lifts the dust off every ledge; the second blast races at us
    L_ = L; pal(L, 'tunnel', GAL); const tb1 = L.P('s6', 0, 0.45), tb2 = L.P('s6', 3, 0.1);
    galSet(t, tb1, 30, tb2);
    const u = seg(t, 0, T), sh = 0.06 * seg(t, tb2 + 0.8, T) * Math.sin(t * 50);
    cam(L, GAL.clone().add(v3(1.2 + sh, 2.8, lerp(0, -12, u))), GAL.clone().add(v3(0, 2.6, -100)), 62);
    return (L) => {
      L.tag('BLAST 1: SMALL', 540, 330, 56, '#ffd23f', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.2)) * (1 - seg(t, L.P('s6', 2, 0) - 0.2, L.P('s6', 2, 0))));
      L.tag('DUST SHAKEN LOOSE', 540, 330, 54, '#ffffff', seg(t, L.P('s6', 2, 0.2), L.P('s6', 2, 0.4)) * (1 - seg(t, tb2 - 0.2, tb2)));
      L.tag('BLAST 2: FAR WORSE', 540, 330, 58, '#ff5a4a', seg(t, tb2 + 0.1, tb2 + 0.3));
      pop(L, 'pop', 540, 900, tb1, t, '#ffd23f', 60, 0.6);
      flash(L, seg(t, tb2 + 1.4, tb2 + 1.75) * (1 - seg(t, T - 0.05, T)) * 0.85, '255,220,170');
    };
  },
  s7(L, t, T) {   // dusk, the real event (schematic, no people): silos without tops, the main tower down, smoke; date card
    L_ = L; pal(L, 'dusk'); headhouse(1); silos(0, null, (s) => s.row === 0 || hash(s.i, 7) < 0.7); K.deb.reset(); K.deb.update(0); K.fields.update(t, 0.1);
    K.fb.reset(); for (const s of K.silos) if (s.i % 2 === 0) for (let j = 0; j < 10; j++) K.fb.add(v3(s.x, HS, s.z), -6 + j * 1.6 + hash(s.i, s.row) , 4, { fire: false, smoke: 2, up: 0.8, smokeLife: 7 });
    for (let j = 0; j < 10; j++) K.fb.add(v3(HH.x + 6, 8, HH.z), -6 + j * 1.6, 7, { fire: false, smoke: 3, up: 0.8, smokeLife: 7 });
    K.fb.update(t); K.gulls.visible = false;
    const u = seg(t, 0, T); cam(L, v3(lerp(-95, -60, u), lerp(34, 30, u), lerp(170, 150, u)), v3(lerp(-5, 15, u), 22, 0), 46);
    return (L) => {
      const a1 = seg(t, 0.2, 0.6);
      L.text('22 DECEMBER 1977', 540, 330, 70, '#ffffff', a1 * seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.2)) + 0 * a1);
      L.tag('WESTWEGO, LOUISIANA', 540, 420, 44, '#ffd23f', a1);
      L.tag('DOZENS OF SILOS LOST THEIR TOPS', 540, 540, 38, '#ffffff', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.2)));
      L.tag('THE MAIN TOWER FELL', 540, 620, 40, '#ffffff', seg(t, L.P('s7', 3, 0), L.P('s7', 3, 0.2)));
      L.tag('36 PEOPLE DIED', 540, 720, 52, '#ffffff', seg(t, L.P('s7', 4, 0), L.P('s7', 4, 0.25)));
    };
  },
  s8(L, t, T) {   // day: fans pull the dust away through ducts to the cyclone; sensors watch the bearings
    L_ = L; pal(L, 'gold'); headhouse(0); silos(0, null); K.fb.reset(); K.fb.update(0); K.deb.reset(); K.deb.update(0); K.fields.update(t); K.gulls.visible = true; K.gulls.update(t, L.camera);
    const u = seg(t, 0, T); cam(L, v3(lerp(16, 10, u), lerp(70, 74, u), lerp(52, 46, u)), v3(HH.x - 2, lerp(68, 71, u), HH.z + 4), 50);
    const p1 = L.P('s8', 1, 0), p2 = L.P('s8', 2, 0);
    return (L) => {
      L.tag('FIGHT BACK', 540, 330, 60, '#5fe08a', seg(t, 0.2, 0.5) * (1 - seg(t, p1 - 0.2, p1)));
      const d = L.project(v3(HH.x - 5.5, HHH + 9, HH.z + 10.4)), cy = L.project(v3(HH.x + 3, HHH + 12, HH.z + 2));
      const a1 = seg(t, p1, p1 + 0.3); L.tag('FANS: DUST OUT', 540, 330, 56, '#6fd3ff', a1 * (1 - seg(t, p2 - 0.1, p2 + 0.1)));
      if (d && cy && a1 > 0) for (let k = 0; k < 4; k++) { const f = ((t * 0.9 + k / 4) % 1); const x = lerp(d[0], cy[0], f), y = lerp(d[1], cy[1], f); L.arrow(x - 30, y + 10, x + 10, y - 6, '#6fd3ff', a1 * Math.sin(f * Math.PI), 8); }
      const lb = L.project(v3(HH.x - 5.5, HHH + 6, HH.z + 11.6)); const a2 = seg(t, p2, p2 + 0.3);
      L.tag('HEAT SENSORS', 540, 330, 56, '#5fe08a', a2);
      if (lb) { thermo(L, 880, 760, 0.3 + 0.05 * Math.sin(t * 3), a2); L.arrow(845, 800, lb[0] + 20, lb[1], '#ffffff', a2, 7); mark(L, 880, 920, true, seg(t, p2 + 0.6, p2 + 0.9), 0.7); }
    };
  },
  s9(L, t, T) {   // test: vent panels burst first and the blast goes up; the unvented silo's walls burst
    L_ = L; pal(L, 'gold', CMP); const tI = L.P('s9', 3, 0.4), tV = L.P('s9', 4, 0.1), tB = L.P('s9', 5, 0.65);
    cmpSet(t, tI, tV, tB);
    const p1 = L.P('s9', 1, 0);
    if (t < tI - 0.6) { const u = seg(t, 0, tI - 0.6); cam(L, CMP.clone().add(v3(lerp(15, 13, u), lerp(37, 35, u), lerp(14, 22, u))), CMP.clone().add(v3(8, 26.5, 0)), 50); }
    else { const u = seg(t, tI - 0.6, tI + 0.3); cam(L, CMP.clone().add(v3(lerp(13, 0, u), lerp(35, 20, u), lerp(22, 66, u))), CMP.clone().add(v3(0, lerp(26.5, 20, u), 0)), lerp(50, 52, u)); }
    return (L) => {
      L.tag('VENT PANELS', 540, 330, 60, '#ff8a3d', seg(t, 0.2, 0.5) * (1 - seg(t, tI - 0.8, tI - 0.6)));
      L.tag('THE WEAKEST PART, ON PURPOSE', 540, 430, 42, '#ffffff', seg(t, p1 + 0.3, p1 + 0.6) * (1 - seg(t, tI - 0.8, tI - 0.6)));
      const ab = seg(t, tI - 0.3, tI);
      L.tag('NO VENTS', 300, 330, 46, '#ff5a4a', ab); L.tag('VENTS', 780, 330, 46, '#5fe08a', ab);
      // two mini pressure bars
      const pv = seg(t, tI, tV) * 0.45 * (1 - 0.7 * seg(t, tV, tV + 0.8)), pu = seg(t, tI, tB) * 1.0;
      for (const [x, v] of [[300, pu], [780, pv]]) { if (ab <= 0) continue; const c = L.ctx; c.save(); c.globalAlpha = ab; c.fillStyle = 'rgba(10,18,28,0.8)'; c.beginPath(); c.roundRect(x - 120, 380, 240, 46, 12); c.fill(); c.fillStyle = v < 0.55 ? '#5fe08a' : v < 0.85 ? '#ffd23f' : '#ff5a4a'; c.beginPath(); c.roundRect(x - 112, 388, Math.max(8, 224 * v), 30, 8); c.fill(); c.restore(); }
      L.tag('BLAST GOES UP', 780, 1270, 46, '#ffd23f', seg(t, L.P('s9', 4, 0.5), L.P('s9', 4, 0.8)));
      L.tag('WALLS BURST', 300, 1270, 46, '#ff5a4a', seg(t, tB + 0.1, tB + 0.3));
      mark(L, 300, 1150, false, seg(t, tB + 0.4, tB + 0.6), 0.9); mark(L, 780, 1150, true, seg(t, tB + 0.4, tB + 0.6), 0.9);
    };
  },
  s10(L, t, T) {   // golden hour, the terminal standing whole; logo slam
    L_ = L; pal(L, 'gold'); headhouse(0); silos(0, null); K.fb.reset(); K.fb.update(0); K.deb.reset(); K.deb.update(0); K.fields.update(t); K.gulls.visible = true; K.gulls.update(t, L.camera);
    const u = seg(t, 0, T); cam(L, v3(lerp(-75, -55, u), lerp(20, 24, u), lerp(165, 160, u)), v3(lerp(0, 8, u), 34, -4), 44);
    return (L) => {
      L.tag('A WEAK SPOT, ON PURPOSE', 540, 330, 48, '#ffffff', seg(t, 0.2, 0.5) * (1 - seg(t, L.P('s10', 2, 0.3), L.P('s10', 2, 0.5))));
      L.logoSlam(L.P('s10', 2, 0.5), t, 540, 640, 480);
    };
  },
  s11(L, t, T) {   // dust layer on a gallery ledge with a ruler: guess the limit in mm; NEXT: padlocks
    L_ = L; pal(L, 'tunnel', GAL); galSet(-10, 100, 30, null); K.fb.reset(); K.fb.update(0);
    const u = seg(t, 0, T); cam(L, GAL.clone().add(v3(lerp(1.5, 1.7, u), 2.8, -6.0)), GAL.clone().add(v3(3.3, 2.6, -9.5)), 34);
    const pn = L.P('s11', 2, 0) - 0.15;
    return (L) => {
      const a = 1 - seg(t, pn - 0.2, pn);
      if (a > 0) {
        const c = L.ctx; panel(L, 150, 520, 780, 640, a, 'rgba(14,20,30,0.88)'); c.save(); c.globalAlpha = a;
        c.fillStyle = '#6b7178'; c.fillRect(230, 930, 520, 70); c.fillStyle = '#545a61'; c.fillRect(230, 1000, 520, 22);           // steel ledge
        const dh = 8 + 26 * seg(t, 0.2, 4.2); /* the layer builds up while the question is asked */ c.fillStyle = '#e3cf98'; c.beginPath(); c.moveTo(230, 930);
        for (let x = 230; x <= 750; x += 20) c.lineTo(x, 930 - dh - 6 * Math.sin(x * 0.07)); c.lineTo(750, 930); c.closePath(); c.fill();   // dust layer
        for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(227,207,152,0.7)'; c.beginPath(); c.arc(240 + 500 * hash(i, 1), 930 - dh - 10 - ((120 * hash(i, 2) + 40 * t) % 130), 4 + 4 * hash(i, 3), 0, 7); c.fill(); }
        c.fillStyle = '#ffd23f'; c.fillRect(790, 660, 34, 380); c.fillStyle = '#10161e'; for (let k = 0; k <= 19; k++) c.fillRect(790, 1040 - k * 20, k % 5 ? 14 : 26, 3);   // ruler
        c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.beginPath(); c.moveTo(770, 930 - dh - 4); c.lineTo(760, 930 - dh - 4); c.lineTo(760, 930); c.lineTo(770, 930); c.stroke(); c.restore();
        bracket(L, 540, 760, '? mm', a); L.text('DUST ON A LEDGE', 490, 1110, 44, '#ffffff', a, 'center', 'JetBrains Mono', 6);
      }
      L.tag('HOW THICK BEFORE YOU MUST CLEAN?', 540, 330, 38, '#ffffff', a * seg(t, 0.2, 0.5));
      L.tag('COMMENT YOUR GUESS', 540, 1260, 50, '#ffd23f', a * seg(t, L.P('s11', 1, 0), L.P('s11', 1, 0.2)));
      const na = seg(t, pn, pn + 0.3);
      panel(L, 90, 300, 900, 1060, na, 'rgba(14,20,30,0.94)');
      L.text('NEXT:', 540, 440, 70, '#ffd23f', na); L.text('Why do padlocks have', 540, 540, 64, '#ffffff', na); L.text('A TINY HOLE?', 540, 640, 92, COL.accent, na);
      padlock(L, 540, 860, 1.3, na, seg(t, pn + 0.8, T));
    };
  },
};
