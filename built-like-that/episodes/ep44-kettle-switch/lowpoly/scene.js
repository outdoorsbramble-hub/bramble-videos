// ep44 Why does your kettle switch itself off? THE KETTLE RACE. Renders ONLY the 3D shots (no captions):
// hook 0-5.2 (H1 the kettle roaring, its lid flips open and knocks his mug out of his hand / H2 steam fills the kitchen, everyone waving and coughing /
// H3 the kettle rattling on its base, his hand lunging for the switch), black 5.2-5.35, calm kettle 5.35-6.4;
// DROP 6.4: three kettles on an island (A normal, B lid open, C empty) + three flatmates betting; the race (switch on 13.0, C off 15.6, A off 23.75),
// B keeps boiling, quiet dip 38.4-44.8 (its water level falling), DROP 2 44.8 B clicks off (boil-dry switch); morning b27, slogan b28, question b29-31.
// render.py draws the race tracker, blueprint cut-ins, label-tape captions, logo and question. Set: an invented kitchen (no brands). People: engine/beat/rider.js (new kit).
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
import { Rider, act, mat, add, rbox, tex, nz, hash } from '/engine/beat/rider.js';
const VO = await loadBeat('/episodes/ep44-kettle-switch/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
let K = {}, LL = null;
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
const TOP = 0.92;                                   // island worktop height
export const DROP = 3 * BAR, DIP0 = 18 * BAR, DROP2 = 21 * BAR;
export const ON = [13.0, 13.27, 13.53], OFF = [23.75, 44.8, 15.6];   // A, B, C switch on / off times
const KX = [-0.36, 0, 0.36], KZ = 0.16;
// ================= textures =================
function tileTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#c9ccc4'; c.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * 64 + (r % 2) * 32, y = r * 32; c.fillStyle = `rgb(${244 - 6 * hash(r, k)},${244 - 6 * hash(k, r)},${238})`; c.fillRect(x + 2, y + 2, 60, 28); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(x + 4, y + 4, 56, 4); } }); }
function woodTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) { c.fillStyle = `rgba(120,80,40,${0.08 + 0.08 * hash(k, 7)})`; c.fillRect(0, k * 32, w, 2); }
  for (let k = 0; k < 70; k++) { c.strokeStyle = `rgba(110,70,35,${0.12 + 0.18 * hash(k, 1)})`; c.lineWidth = 1 + 1.5 * hash(k, 2); c.beginPath(); const y = hash(k, 3) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 6 * (hash(k, 4) - 0.5), w * 0.6, y + 8 * (hash(k, 5) - 0.5), w, y + 5 * (hash(k, 6) - 0.5)); c.stroke(); } }); }
function skyTex() { return tex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fc0ff'); g.addColorStop(0.7, '#d9ecff'); g.addColorStop(1, '#a8d08a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(40, 70, 34, 12, 0, 0, 7); c.ellipse(70, 64, 26, 10, 0, 0, 7); c.fill(); c.fillStyle = '#6d9a5a'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(k * 16, 225 + 8 * hash(k, 1), 18, 0, 7); c.fill(); } }); }
function clockTex() { return tex(128, 128, (c, w, h) => { c.fillStyle = '#fbfaf4'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#333'; c.lineWidth = 6; c.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; c.lineWidth = k % 3 ? 2 : 4; c.beginPath(); c.moveTo(64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44); c.lineTo(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 26, 64 - 10); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 - 8, 64 - 44); c.stroke(); }); }
function caddyTex(s, col) { return tex(128, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 48, w, 34); c.fillStyle = '#333'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.fillText(s, 64, 74); }); }
// ================= the kettle =================
// jug kettle, ~0.29 m tall: lathe body with a real opening, hinged lid + knob, spout, handle with a steam channel, water window with level, switch + light, power base
function Kettle(par, col) {
  const g = new THREE.Group(); par.add(g); const body = mat(col, { roughness: 0.32, metalness: 0.05 }), dark = mat(0x2a2d33, { roughness: 0.5 }), chrome = mat(0xdfe3e8, { roughness: 0.18, metalness: 0.85 });
  const base = add(g, new THREE.CylinderGeometry(0.102, 0.108, 0.024, 40), dark, 0, 0.012, 0); add(g, new THREE.TorusGeometry(0.104, 0.004, 8, 48), chrome, 0, 0.024, 0).rotation.x = PI / 2;
  const cab = add(g, new THREE.CylinderGeometry(0.005, 0.005, 0.25, 8), dark, 0.0, 0.006, -0.2); cab.rotation.x = PI / 2;
  const kb = new THREE.Group(); kb.position.y = 0.026; g.add(kb);            // the jug (lifts / jiggles on the base)
  const P = [[0, 0], [0.086, 0], [0.091, 0.012], [0.092, 0.05], [0.089, 0.13], [0.083, 0.2], [0.077, 0.236], [0.072, 0.25], [0.066, 0.25], [0.064, 0.24], [0.066, 0.2], [0.072, 0.14], [0.076, 0.05], [0.074, 0.012], [0, 0.012]].map(([r, y]) => new THREE.Vector2(r, y));
  const bm = add(kb, new THREE.LatheGeometry(P, 48), body); bm.material.side = THREE.DoubleSide;
  add(kb, new THREE.TorusGeometry(0.0905, 0.003, 8, 56), chrome, 0, 0.012, 0).rotation.x = PI / 2;     // chrome foot ring
  add(kb, new THREE.TorusGeometry(0.0735, 0.0035, 8, 56), chrome, 0, 0.242, 0).rotation.x = PI / 2;    // rim trim
  const water = add(kb, new THREE.CylinderGeometry(0.071, 0.07, 1, 32), mat(0x9fd8ff, { transparent: true, opacity: 0.82, roughness: 0.05 }), 0, 0.5, 0); water.scale.y = 0.001;
  const el = add(kb, new THREE.TorusGeometry(0.045, 0.006, 8, 30), mat(0x8a8f96, { metalness: 0.7, roughness: 0.35, emissive: 0xff5a1a, emissiveIntensity: 0 }), 0, 0.02, 0); el.rotation.x = PI / 2;   // element (under the floor)
  // spout (left, -x)
  const ss = new THREE.Shape(); ss.moveTo(0, 0); ss.lineTo(-0.05, 0.034); ss.lineTo(-0.056, 0.042); ss.lineTo(0, 0.045); ss.lineTo(0, 0);
  const sp = new THREE.Mesh(new THREE.ExtrudeGeometry(ss, { depth: 0.05, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), body); sp.position.set(-0.064, 0.2, -0.025); sp.castShadow = true; kb.add(sp);
  add(kb, rbox(0.004, 0.03, 0.036, 0.002), mat(0x333840), -0.108, 0.232, 0).rotation.z = 0.6;   // limescale filter slot
  // handle (right, +x) with its steam channel inside
  const hc = new THREE.CubicBezierCurve3(v3(0.072, 0.232, 0), v3(0.175, 0.24, 0), v3(0.175, 0.03, 0), v3(0.088, 0.045, 0));
  add(kb, new THREE.TubeGeometry(hc, 28, 0.017, 12, false), body);
  add(kb, new THREE.TubeGeometry(new THREE.CubicBezierCurve3(v3(0.075, 0.224, 0.0), v3(0.166, 0.232, 0.0), v3(0.166, 0.045, 0.0), v3(0.09, 0.052, 0)), 24, 0.0175, 10, false), mat(0x2a2d33, { roughness: 0.6 })).scale.set(1, 1, 0.55);   // grip insert
  // switch + light at the bottom of the handle
  const sw = new THREE.Group(); sw.position.set(0.13, 0.05, 0); kb.add(sw); const rk = add(sw, rbox(0.034, 0.02, 0.028, 0.006), mat(0xf4f4f0, { roughness: 0.4 }), 0, 0, 0);
  const lt = add(kb, new THREE.SphereGeometry(0.007, 12, 8), mat(0x102030, { emissive: 0x3aa8ff, emissiveIntensity: 0 }), 0.118, 0.074, 0.02);
  const pl = new THREE.PointLight(0x5ab8ff, 0, 0.25, 2); pl.position.set(0.12, 0.08, 0.05); kb.add(pl);
  // water window on the front (+z) with a level strip and marks
  const wf = add(kb, rbox(0.03, 0.15, 0.006, 0.01), mat(0x1c2a36, { roughness: 0.2, transparent: true, opacity: 0.85 }), 0.035, 0.125, 0.089); wf.rotation.y = 0.38;
  const wl = add(kb, new THREE.PlaneGeometry(0.022, 1), mat(0x6fd3ff, { emissive: 0x2a9fe0, emissiveIntensity: 0.5, roughness: 0.1 }), 0.0352, 0.05, 0.0925); wl.rotation.y = 0.38; wl.scale.y = 0.001;
  for (let k = 0; k < 4; k++) { const m = add(kb, new THREE.PlaneGeometry(0.01, 0.002), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), 0.043, 0.07 + 0.035 * k, 0.0932); m.rotation.y = 0.38; }
  // hinged lid (pivot at the handle side) with a knob
  const lp = new THREE.Group(); lp.position.set(0.066, 0.25, 0); kb.add(lp);
  const lid = add(lp, new THREE.CylinderGeometry(0.068, 0.07, 0.012, 40), body, -0.066, 0.004, 0); add(lp, new THREE.SphereGeometry(0.056, 32, 10, 0, PI * 2, 0, 0.5), body, -0.066, -0.037, 0);
  add(lp, rbox(0.03, 0.016, 0.02, 0.006), mat(0x2a2d33), -0.03, 0.02, 0); add(lp, new THREE.CylinderGeometry(0.012, 0.014, 0.012, 16), chrome, -0.066, 0.026, 0);
  const k = { g, kb, water, wl, el, lp, rk, lt, pl, level: 0, lid: 0 };
  k.set = (o) => { if (o.level !== undefined) { k.level = o.level; const h = Math.max(0.001, 0.21 * o.level); water.scale.y = h; water.position.y = 0.012 + h / 2; water.visible = o.level > 0.01; wl.scale.y = Math.max(0.001, 0.14 * o.level); wl.position.y = 0.052 + 0.07 * o.level; wl.visible = o.level > 0.01; }
    if (o.lid !== undefined) lp.rotation.z = -o.lid;   // + opens upward (toward the handle)
    if (o.on !== undefined) { lt.material.emissiveIntensity = 3 * o.on; pl.intensity = 0.03 * o.on; rk.rotation.z = lerp(0.25, -0.15, o.on); }
    if (o.heat !== undefined) el.material.emissiveIntensity = 1.4 * o.heat; };
  return k;
}
function Mug(par, col) { const g = new THREE.Group(); par.add(g); const m = mat(col, { roughness: 0.35 }); const P = [[0, 0], [0.036, 0], [0.04, 0.01], [0.042, 0.095], [0.038, 0.095], [0.036, 0.012], [0, 0.012]].map(([r, y]) => new THREE.Vector2(r, y));
  add(g, new THREE.LatheGeometry(P, 28), m).material.side = THREE.DoubleSide; const h = add(g, new THREE.TorusGeometry(0.024, 0.006, 8, 16, PI), m, 0.042, 0.05, 0); h.rotation.z = -PI / 2; add(g, new THREE.CircleGeometry(0.037, 20), mat(0x6b3a1c), 0, 0.08, 0).rotation.x = -PI / 2; return g; }
// ================= the kitchen =================
function buildKitchen(R) {
  const mint = mat(0x8fcfb8, { roughness: 0.55 }), mintD = mat(0x7bbba4, { roughness: 0.55 }), chrome = mat(0xd8dde2, { metalness: 0.8, roughness: 0.2 }), white = mat(0xf6f5f0, { roughness: 0.5 }), wood = mat(0xffffff, { map: woodTex(), roughness: 0.6 });
  add(R, new THREE.PlaneGeometry(14, 10), mat(0xe7d8c0, { roughness: 0.9, map: tex(128, 128, (c, w, h) => { c.fillStyle = '#e3d3b8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,120,90,0.35)'; c.lineWidth = 2; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32, h); c.moveTo(0, k * 32); c.lineTo(w, k * 32); c.stroke(); } }) }), 0, 0, 0).rotation.x = -PI / 2;
  R.children[R.children.length - 1].material.map.wrapS = R.children[R.children.length - 1].material.map.wrapT = THREE.RepeatWrapping; R.children[R.children.length - 1].material.map.repeat.set(14, 10);
  // back wall: tiles above the worktop, paint above, window with the garden
  const BZ = -2.5; const tt = tileTex(); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(12, 2.2);
  add(R, new THREE.PlaneGeometry(8, 3.2), mat(0xf3efe3, { roughness: 0.9 }), 0, 1.6, BZ - 0.01);
  add(R, new THREE.PlaneGeometry(6, 0.7), mat(0xffffff, { map: tt, roughness: 0.35 }), 0, 1.27, BZ);
  const sky = add(R, new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: skyTex() }), -0.2, 1.95, BZ + 0.005); K.win = sky;
  [[0, 0.5, 1.4, 0.06], [0, -0.5, 1.46, 0.08], [0, 0, 0.05, 1.0]].forEach(([a, b, w, h]) => add(R, new THREE.BoxGeometry(w, h, 0.06), white, -0.2 + a, 1.95 + b, BZ + 0.03));
  [-1, 1].forEach((d) => add(R, new THREE.BoxGeometry(0.06, 1.06, 0.06), white, -0.2 + d * 0.68, 1.95, BZ + 0.03));
  add(R, new THREE.BoxGeometry(1.5, 0.04, 0.18), white, -0.2, 1.43, BZ + 0.09);   // sill
  [[-0.6, 0x3f8a4a], [0.15, 0x5aa05a]].forEach(([x, c], i) => { add(R, new THREE.CylinderGeometry(0.06, 0.045, 0.1, 14), mat(0xd87a4a), x, 1.5, BZ + 0.1); for (let k = 0; k < 6; k++) { const l = add(R, new THREE.SphereGeometry(0.045, 8, 6), mat(c, { roughness: 0.8 }), x + 0.05 * Math.cos(k * 1.1), 1.6 + 0.04 * hash(k, i), BZ + 0.1 + 0.04 * Math.sin(k * 1.1)); l.scale.set(0.6, 1.4, 0.6); l.rotation.z = 0.4 * Math.cos(k); } });
  // back run of units: base cabinets, worktop, upper cabinets, hob, sink, props
  for (let i = 0; i < 6; i++) { const x = -2.5 + i * 0.6 + 0.3; add(R, rbox(0.58, 0.82, 0.58, 0.02), i % 2 ? mint : mintD, x, 0.47, BZ + 0.31); add(R, new THREE.BoxGeometry(0.16, 0.018, 0.02), chrome, x, 0.78, BZ + 0.61); }
  add(R, new THREE.BoxGeometry(3.7, 0.08, 0.64), wood, -0.75, 0.92, BZ + 0.32); add(R, new THREE.BoxGeometry(3.7, 0.1, 0.5), mat(0x3a3f46), -0.75, 0.05, BZ + 0.3);
  for (let i = 0; i < 4; i++) { const x = -2.3 + i * 0.62; if (i === 2 || i === 1) continue; add(R, rbox(0.6, 0.72, 0.34, 0.02), mint, x, 2.2, BZ + 0.17); add(R, new THREE.BoxGeometry(0.02, 0.16, 0.02), chrome, x + 0.24, 2.0, BZ + 0.35); }
  add(R, rbox(0.56, 0.02, 0.44, 0.01), mat(0x222226, { roughness: 0.2 }), -1.9, 0.965, BZ + 0.32); [[-2.0, BZ + 0.22], [-1.78, BZ + 0.22], [-2.0, BZ + 0.42], [-1.78, BZ + 0.42]].forEach(([x, z]) => add(R, new THREE.TorusGeometry(0.06, 0.005, 6, 24), mat(0x555a60), x, 0.98, z).rotation.x = PI / 2);
  add(R, rbox(0.5, 0.02, 0.4, 0.02), chrome, 0.9, 0.968, BZ + 0.32); const tap = add(R, new THREE.TorusGeometry(0.1, 0.012, 8, 20, PI), chrome, 0.9, 1.08, BZ + 0.12); tap.rotation.y = PI / 2;
  add(R, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), chrome, 0.9, 1.0, BZ + 0.05);
  // wall clock, shelf with jars, tea towel rail, fridge on the right
  const clk = add(R, new THREE.CylinderGeometry(0.16, 0.16, 0.03, 32), mat(0xffffff, { map: clockTex() }), 1.35, 2.15, BZ + 0.02); clk.rotation.x = PI / 2; clk.rotation.y = PI / 2; clk.rotation.set(PI / 2, 0, 0);
  add(R, new THREE.BoxGeometry(0.9, 0.03, 0.2), wood, 1.35, 1.75, BZ + 0.1); [['TEA', '#2f6f5b'], ['COFFEE', '#7a4a2a'], ['SUGAR', '#c9503a']].forEach(([s, c], k) => add(R, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 18), mat(0xffffff, { map: caddyTex(s, c) }), 1.05 + k * 0.3, 1.85, BZ + 0.1));
  const fr = add(R, rbox(0.75, 1.9, 0.66, 0.04), mat(0xeeeeea, { roughness: 0.35 }), 2.35, 0.95, BZ + 0.36); add(R, new THREE.BoxGeometry(0.03, 0.5, 0.03), chrome, 2.03, 1.25, BZ + 0.71);
  [0xf2c230, 0xd8453a, 0x3f9b6c].forEach((c, k) => add(R, rbox(0.08, 0.06, 0.01, 0.01), mat(c), 2.2 + 0.1 * k, 1.5 - 0.08 * k, BZ + 0.7));
  // the island: cabinets + overhanging wooden top, stools on the camera side are left out so the view stays clear
  add(R, rbox(1.7, 0.86, 0.8, 0.03), mat(0x2f5d6b, { roughness: 0.6 }), 0, 0.45, -0.12); add(R, rbox(1.9, 0.055, 1.0, 0.012), wood, 0, TOP - 0.0275, -0.1);
  for (let k = 0; k < 3; k++) add(R, new THREE.BoxGeometry(0.2, 0.015, 0.02), chrome, -0.55 + 0.55 * k, 0.78, 0.29);
  add(R, new THREE.BoxGeometry(1.66, 0.006, 0.004), mat(0x244a55), 0, 0.6, 0.285);
  // island props: bread board + loaf, fruit bowl, tea caddy, spoon, sugar bowl
  add(R, rbox(0.34, 0.02, 0.22, 0.02), wood, -0.72, TOP + 0.01, -0.35); const lf = add(R, new THREE.SphereGeometry(0.1, 18, 12), mat(0xc88a4a, { roughness: 0.8 }), -0.72, TOP + 0.06, -0.35); lf.scale.set(1.3, 0.55, 0.7);
  add(R, new THREE.SphereGeometry(0.12, 20, 10, 0, PI * 2, PI / 2, PI / 2), mat(0xf4f1e8, { side: THREE.DoubleSide }), 0.72, TOP + 0.12, -0.4);
  [[0.68, 0xf2a02a], [0.77, 0xd84a3a], [0.72, 0x7dbf4a]].forEach(([x, c], k) => add(R, new THREE.SphereGeometry(0.04, 12, 10), mat(c, { roughness: 0.5 }), x, TOP + 0.06 + 0.02 * k, -0.42 + 0.04 * k));
  K.mugs = [Mug(R, 0xf6f5f0), Mug(R, 0x3f7fd0), Mug(R, 0xf2c230)]; K.mugs.forEach((m, i) => m.position.set(-0.45 + 0.45 * i, TOP, -0.38));
}
// ================= setup =================
export function setup(L) {
  L.caption = () => {};   // render.py paints the captions
  LL = L; L.sky('#cfe4f7', '#f5efe3', 30, 90); L.camera.far = 80; L.camera.near = 0.01; L.camera.updateProjectionMatrix();
  K.hemi = new THREE.HemisphereLight(0xfff4e6, 0x9c8a74, 1.05); L.scene.add(K.hemi);
  K.sun = new THREE.DirectionalLight(0xffe3b8, 1.9); K.sun.position.set(-2.5, 4.2, 2.8); K.sun.castShadow = true; K.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(K.sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -1, near: 0.5, far: 14 }); K.sun.shadow.bias = -0.0004; K.sun.shadow.normalBias = 0.015; L.scene.add(K.sun);
  K.fill = new THREE.DirectionalLight(0xcfe2ff, 0.55); K.fill.position.set(3, 2.5, 3); L.scene.add(K.fill);
  K.rim = new THREE.DirectionalLight(0xffffff, 0.5); K.rim.position.set(0, 3, -4); L.scene.add(K.rim);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildKitchen(R);
  K.k = [0xd8453a, 0x2aa6a0, 0xf2c230].map((c, i) => { const k = Kettle(R, c); k.g.position.set(KX[i], TOP, KZ); return k; });
  K.M = new Rider(R, 4401, { style: 0, skin: 0x5a3a28, top: 0x2f8f5f, bot: 0x2b3a55, hair: 0x151010, short: true, shoe: 0xf0f0ea });       // green hoodie, picks A
  K.W = new Rider(R, 4413, { style: 1, skin: 0xf2c9a8, top: 0xd94a3a, bot: 0x2a2a2a, hair: 0xc9a25e, short: false, shoe: 0xeeeeee });      // red top, ponytail, picks B
  K.Z = new Rider(R, 4427, { style: 4, skin: 0xa86f4c, top: 0x7a5cc4, bot: 0x3a3f4a, hair: 0x2a1c14, short: true, shoe: 0x2a2a2a });        // purple top, bob, picks C
  K.hmug = Mug(R, 0x3f7fd0);
  K.towel = add(R, new THREE.PlaneGeometry(0.28, 0.42, 4, 6), mat(0xe8e4dc, { side: THREE.DoubleSide, roughness: 0.95, map: tex(64, 64, (c, w, h) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d94a3a'; for (let y = 6; y < h; y += 16) c.fillRect(0, y, w, 4); }) }));
}
// ================= poses =================
function point(r, side, amt, t) { const a = r.ar[side]; a.s.rotation.set(lerp(a.s.rotation.x, -1.05 + 0.05 * Math.sin(t * 3), amt), 0, lerp(a.s.rotation.z, a.d * 0.18, amt)); a.e.rotation.set(lerp(a.e.rotation.x, -0.1, amt), 0, 0); }
function cheer(r, amt, t) { r.ar.forEach((a, i) => { a.s.rotation.set(lerp(a.s.rotation.x, -2.75 + 0.2 * Math.sin(t * 9 + i), amt), 0, lerp(a.s.rotation.z, a.d * 0.35, amt)); a.e.rotation.set(lerp(a.e.rotation.x, -0.35, amt), 0, 0); }); }
function reset() {
  [K.M, K.W, K.Z].forEach((r) => { r.r.visible = true; r.r.quaternion.identity(); r.r.scale.setScalar(1); });
  K.k.forEach((k, i) => { k.g.visible = true; k.g.position.set(KX[i], TOP, KZ); k.g.rotation.set(0, 0, 0); k.kb.position.set(0, 0.026, 0); k.kb.rotation.set(0, 0, 0); k.set({ level: i === 2 ? 0 : 0.78, lid: i === 1 ? 1.75 : 0, on: 0, heat: 0 }); });
  K.hmug.visible = false; K.towel.visible = false; K.mugs.forEach((m, i) => { m.visible = true; m.position.set(-0.45 + 0.45 * i, TOP, -0.38); m.rotation.set(0, 0, 0); });
  K.sun.intensity = 1.9; K.hemi.intensity = 1.05; K.fill.intensity = 0.55;
}
const cam = (L, E, T0, fov, T, amp = 1) => { const j = v3(0.006 * nz(T * 1.1, 1), 0.005 * nz(T * 1.3, 2), 0.005 * nz(T * 0.9, 3)).multiplyScalar(amp); L.look(E.clone().add(j), T0.clone().add(j.multiplyScalar(0.6)), fov); };
const behind = (r, x, z = -0.72, yaw = 0) => { r.r.position.set(x, 0, z); r.r.rotation.set(0, yaw, 0); };
// race state of kettle i at time T
export function raceState(i, T) {
  const on = T >= ON[i] && T < OFF[i] ? 1 : 0, run = clamp((T - ON[i]) / (OFF[i] - ON[i]));
  let level = i === 2 ? 0 : 0.78, boil = 0, heat = 0;
  if (i === 2) heat = T >= ON[i] ? (T < OFF[i] ? clamp((T - ON[i]) / 2.0) : Math.exp(-(T - OFF[i]) * 0.6)) : 0;
  else { boil = T >= ON[i] ? seg(T, 19.0, 21.0) * (T < OFF[i] ? 1 : Math.exp(-(T - OFF[i]) * 1.6)) : 0; heat = on * 0.25; }
  if (i === 1) level = 0.78 - 0.74 * seg(T, 36.0, 44.6);
  if (i === 1 && T >= OFF[1]) { level = 0.04; }
  return { on, run, level, boil, heat };
}
function applyRace(T) { K.k.forEach((k, i) => { const s = raceState(i, T); k.set({ on: s.on, level: s.level, heat: s.heat }); if (s.boil > 0.3) { k.kb.position.x = 0.0015 * Math.sin(T * 61 + i); k.kb.rotation.z = 0.004 * Math.sin(T * 47 + i); } }); }
function bets(T, u = 1) {   // the three flatmates behind the island, each watching their pick
  behind(K.M, -0.5, -0.78, 0.08); behind(K.W, 0.0, -0.8, 0); behind(K.Z, 0.5, -0.78, -0.08);
  act(K.M, { t: T, look: 0.05, pitch: 0.28, smile: 0.2 }); act(K.W, { t: T + 1, look: 0, pitch: 0.28, smile: 0.25 }); act(K.Z, { t: T + 2, look: -0.05, pitch: 0.28, smile: 0.2 });
}
// ================= the film =================
function shot(L, T) {
  reset(); let ov = null;
  if (T < 5.2) {   // ---------- the hook: the kettle that never switches off ----------
    K.k[0].g.visible = true; K.k[1].g.visible = false; K.k[2].g.visible = false; const kt = K.k[0]; kt.g.position.set(0, TOP, 0.1); kt.g.rotation.y = -0.35;
    const rattle = 0.004 * Math.sin(T * 53) + 0.003 * Math.sin(T * 37); kt.kb.position.set(rattle, 0.026 + Math.abs(0.004 * Math.sin(T * 29)), 0); kt.kb.rotation.z = 0.02 * Math.sin(T * 41);
    const lidU = T < 0.2 ? 0.08 * Math.abs(Math.sin(T * 70)) : clamp((T - 0.2) / 0.1) * (1.9 + 0.08 * Math.sin(T * 30) * Math.exp(-(T - 0.3) * 4));
    kt.set({ level: 0.55, lid: lidU, on: 1, heat: 0.3 });
    const M = K.M, W = K.W, Z = K.Z;
    // him: leaning in beside the kettle with a mug over the lid; the lid flips up into the mug at 0.3 s
    const poseM = (t) => { M.r.position.set(0.36, 0, -0.3); M.r.rotation.set(0, -0.95, 0); const re = seg(t, 0.3, 0.45) * (1 - 0.5 * seg(t, 1.6, 2.4));
      act(M, { t, react: re, fear: Math.max(0.3, re), lean: 0.2 * (1 - re), pitch: 0.38 - 0.45 * re, look: 0.1, hold: [[-0.75, 0.05, -1.55], null] }); };
    poseM(0.3); const hit = wp(M.ar[0].h, 0, -0.07, 0.04); const face = wp(M.hd, 0, 0.08, 0.09); poseM(T);
    K.hmug.visible = true;
    if (T < 0.3) { const p = wp(M.ar[0].h, 0, -0.07, 0.04); K.hmug.position.copy(p).add(v3(0, -0.05, 0)); K.hmug.rotation.set(0, 0.5, 0); }
    else { const a = T - 0.3; const P = hit.clone().add(v3(-0.35 * a, -0.05 + 1.1 * a - 4.9 * a * a, 0.42 * a)); const land = TOP; if (P.y < land) { P.y = land; } K.hmug.position.copy(P); K.hmug.rotation.set(Math.min(a * 9, PI / 2 + 0.1), 0.5, Math.min(a * 5, 0.6)); }
    W.r.position.set(-0.45, 0, -1.0); W.r.rotation.set(0, 0.3, 0); act(W, { t: T + 1, react: seg(T, 0.35, 0.6) * 0.8, fear: 0.7, look: 0.3, lean: -0.1 });
    Z.r.position.set(-0.95, 0, -1.1); Z.r.rotation.set(0, 0.45, 0); act(Z, { t: T + 2, walk: T * 6, walkAmt: 1 - seg(T, 0.8, 1.2), react: seg(T, 0.6, 0.9) * 0.7, fear: 0.6, look: 0.1 });
    if (T < 2.13) {   // H1: medium shot, the kettle large left of frame, him right, the lid flips into his mug
      cam(L, v3(-0.55, 1.42, 1.8), v3(0.1, 1.2, -0.2), 44, T, 1.5);
      ov = (L) => { const s = proj(wp(kt.kb, -0.02, 0.27, 0)); steam(L.ctx, s[0], s[1], T, 1.4, 1.9, 1); const sp = proj(wp(kt.kb, -0.11, 0.25, 0)); steam(L.ctx, sp[0], sp[1], T, 0.8, 1.0, 2);
        const h = proj(face); jet(L.ctx, s[0], s[1], h[0], h[1], T); if (T > 0.28 && T < 0.65) impact(L, h[0], h[1], T - 0.3); const mh = proj(hit); if (T > 0.3 && T < 0.6) impact(L, mh[0], mh[1], T - 0.32, 0.6); };
      return ov; }
    if (T < 3.73) {   // H2: wide: the kitchen full of steam; she waves a tea towel at it, he coughs and backs off, the third flatmate arrives
      const t2 = T - 2.13; K.towel.visible = true; const wv = Math.sin(T * 11);
      W.ar[0].s.rotation.set(-2.2 + 0.7 * wv, 0, -0.5); W.ar[0].e.rotation.set(-0.6, 0, 0); K.towel.position.copy(wp(W.ar[0].h, 0, -0.18, 0)); K.towel.rotation.set(0.3 * wv, 0.4, 0.5 * wv);
      M.r.position.set(0.55 + 0.15 * t2, 0, -0.35 + 0.1 * t2); act(M, { t: T, walk: T * 5, walkAmt: 0.5, react: 0.5, fear: 0.6, pitch: -0.1, look: -0.4 }); M.ar[1].s.rotation.set(-1.6, 0, 0.6); M.ar[1].e.rotation.set(-1.9, 0, 0);
      Z.r.position.set(-0.05 + 0.2 * t2, 0, -1.4 + 0.3 * t2);
      cam(L, v3(1.35, 1.75, 2.05), v3(0.0, 1.15, -0.45), 48, T, 1.6);
      ov = (L) => { const s = proj(wp(kt.kb, 0, 0.27, 0)); steam(L.ctx, s[0], s[1], T, 1.2, 2.6, 3); fog(L.ctx, 0.35 + 0.1 * Math.sin(T * 2)); };
      return ov; }
    // H3: close and low on the rattling kettle; his hand lunges in for the switch (cut to black before it lands)
    const t3 = T - 3.73; M.r.position.set(0.5, 0, -0.2); M.r.rotation.set(0, -1.1, 0); act(M, { t: T, lean: 0.35, react: 0.2, fear: 0.8, pitch: 0.4, look: 0 });
    M.ar[0].s.rotation.set(-1.15 - 0.2 * seg(t3, 0, 1.2), 0, -0.1); M.ar[0].e.rotation.set(-0.2, 0, 0); W.r.visible = false; Z.r.visible = false; K.hmug.visible = false;
    kt.g.rotation.y = -0.6; cam(L, v3(-0.2, 1.1, 0.95), v3(0.1, 1.05, 0.0), 42, T, 2.2);
    ov = (L) => { const s = proj(wp(kt.kb, -0.02, 0.27, 0)); steam(L.ctx, s[0], s[1], T, 1.2, 1.6, 4); const sp = proj(wp(kt.kb, -0.11, 0.25, 0)); steam(L.ctx, sp[0], sp[1], T, 1.0, 1.2, 5); fog(L.ctx, 0.18); };
    return ov; }
  if (T < 5.35) { L.look(v3(0, -50, 0), v3(0, -60, 0), 40); return (L) => { L.ctx.fillStyle = '#000'; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  if (T < DROP) {   // calm: the same kettle, quiet, switch off, morning light; slow push
    K.k[1].g.visible = false; K.k[2].g.visible = false; const kt = K.k[0]; kt.g.position.set(0, TOP, 0.1); kt.g.rotation.y = -0.35; kt.set({ level: 0.55, lid: 0, on: 0 });
    K.M.r.visible = K.W.r.visible = K.Z.r.visible = false; const u = (T - 5.35) / 1.05;
    cam(L, v3(-0.05, 1.12 + 0.02 * u, 0.78 - 0.08 * u), v3(0.02, 1.06, 0.1), 38, T, 0.3); return null; }
  applyRace(T);
  const M = K.M, W = K.W, Z = K.Z;
  if (T < 8.53) {   // ---------- DROP: the three kettles + the three flatmates ----------
    bets(T); cam(L, v3(0.0, 1.32, 2.35), v3(0.0, 1.17, -0.25), 40, T, 0.8); return null; }
  if (T < 10.67) {   // dolly along the three: normal, lid open, empty (see the empty window)
    bets(T); const u = ease((T - 8.53) / 2.14); const x = lerp(-0.42, 0.42, u);
    cam(L, v3(x + 0.05, 1.2, KZ + 0.62), v3(x, 1.03, KZ), 38, T, 0.5); return null; }
  if (T < 12.8) {   // the bets: low from in front of the kettles, each flatmate points at a pick
    bets(T); const p = seg(T, 10.9, 11.3); point(M, 0, p, T); point(W, 1, seg(T, 11.1, 11.5), T); point(Z, 0, seg(T, 11.3, 11.7), T);
    M.smile(0.5); W.smile(0.6); Z.smile(0.5);
    cam(L, v3(0.05, 1.22, 1.3), v3(0.0, 1.36, -0.75), 50, T, 0.6); return null; }
  if (T < 14.93) {   // switches on: close on the three switch lights coming on in turn
    bets(T); cam(L, v3(1.0, 1.2, 0.62), v3(-0.2, 0.99, KZ - 0.02), 38, T, 0.4);
    return (L) => { K.k.forEach((k, i) => { if (T > ON[i] && T < ON[i] + 0.35) { const s = proj(wp(k.kb, 0.118, 0.074, 0.02)); impact(L, s[0], s[1], T - ON[i], 0.6); } }); }; }
  if (T < 17.07) {   // the race, wide from low left; C clicks off first at 15.6 and she cheers
    bets(T); const c = seg(T, 15.65, 15.9); cheer(Z, c, T); Z.smile(c); act(M, { t: T, react: 0.3 * c, fear: 0.5 * c, pitch: 0.2 }); act(W, { t: T + 1, react: 0.35 * c, fear: 0.6 * c, pitch: 0.2 });
    cam(L, v3(-0.42, 1.15, 2.25), v3(0.2, 1.16, -0.25), 42, T, 0.7);
    return (L) => { const s = proj(wp(K.k[2].kb, 0.118, 0.074, 0.02)); if (T > 15.6 && T < 16.0) impact(L, s[0], s[1], T - 15.6, 1.1); heatShimmer(L.ctx, K.k[2], T); }; }
  if (T < 23.47 && T >= 21.33) {   // A and B both boiling
    bets(T); cam(L, v3(-0.18, 1.16, 1.38), v3(-0.18, 1.07, KZ), 36, T, 0.6);
    return (L) => { boilSteam(L, T); }; }
  if (T < 25.6 && T >= 23.47) {   // A's switch snaps off (macro)
    bets(T); const u = (T - 23.47) / 2.13; cam(L, v3(-0.14 + 0.03 * u, 1.0, KZ + 0.42 - 0.05 * u), v3(-0.24, 0.98, KZ + 0.02), 32, T, 0.4);
    return (L) => { boilSteam(L, T); const s = proj(wp(K.k[0].kb, 0.118, 0.074, 0.02)); if (T > OFF[0] && T < OFF[0] + 0.4) impact(L, s[0], s[1], T - OFF[0], 1.2); }; }
  if (T < 27.73 && T >= 25.6) {   // B keeps going; she (who picked B) looks pleased, then less sure
    bets(T); W.smile(0.7 - 0.5 * seg(T, 26.6, 27.3)); act(W, { t: T + 1, fear: 0.5 * seg(T, 26.6, 27.3), pitch: 0.25, look: 0 }); W.smile(0.6 * (1 - seg(T, 26.6, 27.3)));
    cam(L, v3(0.42, 1.36, 0.95), v3(0.0, 1.25, -0.4), 44, T, 0.6);
    return (L) => { boilSteam(L, T); }; }
  if (T < DIP0 && T >= 36.27) {   // lid open: the steam escapes up and away (render.py inks the arrows)
    bets(T); cam(L, v3(0.16, 1.2, KZ + 0.78), v3(0.02, 1.17, KZ), 38, T, 0.4);
    return (L) => { boilSteam(L, T); const u = seg(T, 36.5, 36.8); if (u <= 0) return; const o = proj(wp(K.k[1].kb, -0.02, 0.28, 0)), c = L.ctx; c.save(); c.strokeStyle = c.fillStyle = `rgba(255,138,61,${u})`; c.lineWidth = 8; c.lineCap = 'round';
      [-1, 0, 1].forEach((d, k) => { const ph = (T * 0.8 + k * 0.33) % 1, x0 = o[0] + d * 40, y0 = o[1] - 30 - 60 * ph, x1 = x0 + d * 90, y1 = y0 - 190; c.globalAlpha = u * (0.5 + 0.5 * Math.sin(PI * ph)); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
        const g = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - 28 * Math.cos(g - 0.45), y1 - 28 * Math.sin(g - 0.45)); c.lineTo(x1 - 28 * Math.cos(g + 0.45), y1 - 28 * Math.sin(g + 0.45)); c.fill(); });
      const hb = proj(wp(K.k[1].kb, 0.15, 0.13, 0)); c.globalAlpha = u * seg(T, 37.2, 37.5); c.strokeStyle = 'rgba(255,82,66,1)'; c.lineWidth = 10; c.beginPath(); c.moveTo(hb[0] - 34, hb[1] - 34); c.lineTo(hb[0] + 34, hb[1] + 34); c.moveTo(hb[0] + 34, hb[1] - 34); c.lineTo(hb[0] - 34, hb[1] + 34); c.stroke(); c.restore(); }; }
  if (T < DROP2 && T >= DIP0) {   // ---------- quiet dip: B alone, its water level falling; they lean in ----------
    K.sun.intensity = 0.9; K.hemi.intensity = 0.6; K.fill.intensity = 0.25; bets(T);
    [M, W, Z].forEach((r, i) => { act(r, { t: T + i, lean: 0.25, pitch: 0.45, fear: 0.35 }); });
    const b = Math.floor((T - DIP0) / BAR), u = (T - DIP0 - b * BAR) / BAR;
    if (b === 1) cam(L, v3(0.02, 1.02, 0.9), v3(0.0, 1.45, -0.78), 46, T, 0.4);          // their faces, past B's steam
    else cam(L, v3(0.1 + 0.02 * u, 1.08, KZ + 0.62 - 0.05 * u - 0.06 * b), v3(0.02, 1.04, KZ), 32, T, 0.3);   // B's water window
    return (L) => { boilSteam(L, T); const g = L.ctx.createRadialGradient(540, 960, 300, 540, 960, 1100); g.addColorStop(0, 'rgba(0,0,10,0)'); g.addColorStop(1, 'rgba(0,0,10,0.55)'); L.ctx.fillStyle = g; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  if (T < DROP2 + BAR && T >= DROP2) {   // ---------- DROP 2: B clicks off at last; they cheer ----------
    bets(T); const c = seg(T, DROP2 + 0.5, DROP2 + 0.8); cheer(W, c, T); W.smile(c); cheer(M, 0.6 * c, T + 1); M.smile(c); Z.smile(0.8 * c);
    if (T < DROP2 + 0.9) { const u = (T - DROP2) / 0.9; cam(L, v3(0.34 - 0.03 * u, 1.13, KZ + 0.66 - 0.06 * u), v3(0.05, 1.03, KZ), 36, T, 0.3); }
    else cam(L, v3(0.55, 1.35, 2.2), v3(0.0, 1.22, -0.3), 42, T, 0.5);
    return (L) => { boilSteam(L, T); const s = proj(wp(K.k[1].kb, 0.118, 0.074, 0.02)); if (T < DROP2 + 0.4) impact(L, s[0], s[1], T - DROP2, 1.3); }; }
  // ---------- b27-b31: morning tea, the slogan, then the question background ----------
  [0, 1, 2].forEach((i) => K.k[i].set({ level: i === 1 ? 0.6 : 0.5, lid: 0, on: 0 }));
  const cl = seg(T, 58.3, 58.32); K.k[0].set({ on: T > 57.6 && T < 58.3 ? 1 : 0 });
  K.mugs.forEach((m, i) => m.visible = false);
  [[M, -0.5, 0], [W, 0.0, 1], [Z, 0.5, 2]].forEach(([r, x, i]) => { behind(r, x, -0.72, 0); act(r, { t: T + i, smile: 0.7, pitch: 0.12, look: (i - 1) * -0.2, hold: [[-0.95, 0.1, -1.35], null] }); const m = K.mugs[i]; m.visible = true; m.position.copy(wp(r.ar[0].h, 0, -0.08, 0.05)).add(v3(0, -0.05, 0)); m.rotation.set(0, 0, 0); });
  if (T < 59.73) { cam(L, v3(-1.0, 1.75, 2.25), v3(0.05, 1.2, -0.3), 42, T, 0.6); return (L) => { const s = proj(wp(K.k[0].kb, -0.02, 0.27, 0)); if (T < 58.5) steam(L.ctx, s[0], s[1], T, 0.6 * (1 - seg(T, 58.2, 58.5)), 1.0, 7); }; }
  cam(L, v3(0.0, 1.45, 2.6), v3(0.0, 1.2, -0.25), 40, T, 0.5); return null;
}
// ================= overlay helpers =================
function steam(c, x, y, T, k, s = 1, seed = 0) {   // 2D rising steam wisps from a screen point
  if (k <= 0) return; c.save();
  for (let i = 0; i < 22; i++) { const p = (hash(i, seed + 1) + T * (0.55 + 0.3 * hash(i, seed + 2))) % 1; const rr = (18 + 80 * p) * s, dx = (hash(i, seed + 3) - 0.5) * 60 * s + 40 * s * p * Math.sin(T * 1.3 + i) , dy = -p * 330 * s;
    const a = 0.32 * k * Math.sin(Math.PI * Math.min(1, p * 1.2)) ; const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + dx, y + dy, rr, 0, PI * 2); c.fill(); }
  c.restore(); }
function jet(c, x0, y0, x1, y1, T) {   // the burst of steam from the flipped lid into his face (0.2-0.9 s)
  const u = (T - 0.2) / 0.7; if (u < 0 || u > 1) return; c.save();
  for (let i = 0; i < 16; i++) { const p = clamp(u * 1.6 - i * 0.04); if (p <= 0) continue; const x = lerp(x0, x1, p) + 30 * Math.sin(i * 2.1 + T * 8), y = lerp(y0, y1, p) + 25 * Math.cos(i * 1.7 + T * 7), r = 45 + 110 * p;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.85 * (1 - u * u)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
  c.restore(); }
function fog(c, a) { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, `rgba(245,248,250,${a})`); g.addColorStop(0.6, `rgba(245,248,250,${a * 0.6})`); g.addColorStop(1, 'rgba(245,248,250,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }
function boilSteam(L, T) { K.k.forEach((k, i) => { const s = raceState(i, T); if (s.boil <= 0.02) return; if (i === 1) { const p = proj(wp(k.kb, 0, 0.27, 0)); steam(L.ctx, p[0], p[1], T, s.boil * 1.1 * (s.level > 0.06 ? 1 : 0.3), 1.5 * Math.min(1.4, 0.5 / Math.max(0.3, p[2] > 0 ? 1 : 1)), 10 + i); }
  else { const p = proj(wp(k.kb, -0.11, 0.25, 0)); steam(L.ctx, p[0], p[1], T, s.boil * 0.9, 0.9, 10 + i); } }); }
function heatShimmer(c, k, T) { const s = raceState(2, T); if (s.heat < 0.1 || T > OFF[2] + 1.2) return; const p = proj(wp(k.kb, 0, 0.27, 0)); c.save(); c.strokeStyle = `rgba(255,140,60,${0.5 * s.heat})`; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) { c.beginPath(); for (let y = 0; y < 90; y += 6) { const xx = p[0] - 30 + 30 * i + 8 * Math.sin(y * 0.15 + T * 10 + i); (y ? c.lineTo(xx, p[1] - y - 10) : c.moveTo(xx, p[1] - y - 10)); } c.stroke(); } c.restore(); }
function impact(L, x, y, u, s = 1) { if (u < 0 || u > 0.35) return; const c = L.ctx, k = 1 - u / 0.35, R = 70 * s * (0.6 + 0.8 * ease(u / 0.12)); c.save(); c.strokeStyle = `rgba(255,236,150,${k})`; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + 0.3, e = i % 2 ? 1 : 0.7; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
