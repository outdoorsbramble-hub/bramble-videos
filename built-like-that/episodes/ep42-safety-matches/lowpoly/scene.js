// ep42 Why do matches only light on the box? TRY-FAIL RELAY ON THE DROP. Renders ONLY the 3D shots (no captions):
// hook 0-5.2 (H1 pocket flare / H2 dropped box flares at her feet / H3 loose matches flare along the table), calm box on the log 5.4-7.2,
// DROP 7.2: the relay (rock 7.2-8.9, jeans 8.9-10.1, log pile 10.1-11.4, the box 11.4-13.4 = flame), macro on the flame 13.4-15.6,
// the campfire whooshing up 51.2-55.0, the cowboy payoff 55.0-57.1, question background 57.1-end.
// render.py (cairo) draws the blueprint sections, the sepia replay of the hook (dip), the relay scoreboard, sticker captions, logo and question.
// Set: an invented campsite at dusk (no brands). People: engine/beat/rider.js.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
import { Rider, act, mat, add, rbox, capsule, tex, nz, hash } from '/engine/beat/rider_v1.js';
const VO = await loadBeat('/episodes/ep42-safety-matches/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
let K = {}, LL = null;
const W = new THREE.Vector3();
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
// ================= flames =================
function Flame(par, s = 1) {
  const g = new THREE.Group(); par.add(g);
  const mk = (c, r, h, o, y) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.y = y; g.add(m); return m; };
  const a = mk(0xff6a1a, 0.5, 1.6, 0.75, 0.8), b = mk(0xffb030, 0.34, 1.2, 0.8, 0.6), c = mk(0xfff3b0, 0.18, 0.7, 0.9, 0.35);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); ball.position.y = 0.2; g.add(ball);
  g.scale.setScalar(0.0001); return { g, s, parts: [a, b, c], ball, set(t, amt, seed = 0) { const k = amt * s; if (k <= 0.001) { g.visible = false; return; } g.visible = true;
    const f = 1 + 0.18 * nz(t * 9, seed) + 0.1 * nz(t * 17, seed + 3); g.scale.set(k * (1 + 0.08 * nz(t * 11, seed + 1)), k * f, k * (1 + 0.08 * nz(t * 13, seed + 2))); g.rotation.z = 0.08 * nz(t * 6, seed + 4); } };
}
// ================= sparks (instanced) =================
const _o = new THREE.Object3D();
function sparks(n) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd070 }), n); m.frustumCulled = false; m.castShadow = false; m.count = n; LL.scene.add(m); return m; }
function setSparks(m, P, bursts, t, sc = 1) { let j = 0;
  bursts.forEach(([t0, n, pw]) => { const a = t - t0; for (let i = 0; i < n && j < m.count; i++, j++) { const life = 0.3 + 0.5 * hash(i + t0 * 10, 1);
    if (a < 0 || a > life) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.0001); }
    else { const th = hash(i, 2) * PI * 2, ph = hash(i, 3) * 1.2, sp = pw * (0.5 + 1.2 * hash(i, 4)); _o.position.set(P.x + Math.cos(th) * Math.sin(ph) * sp * a, P.y + (0.6 + Math.cos(ph)) * sp * a * 0.8 - 3.5 * a * a, P.z + Math.sin(th) * Math.sin(ph) * sp * a);
      _o.scale.setScalar(sc * 0.004 * (1 - a / life) + 0.0006); }
    _o.updateMatrix(); m.setMatrixAt(j, _o.matrix); } });
  for (; j < m.count; j++) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.0001); _o.updateMatrix(); m.setMatrixAt(j, _o.matrix); } m.instanceMatrix.needsUpdate = true; }
// ================= props =================
function boxTex() { return tex(512, 256, (c, w, h) => { c.fillStyle = '#1f5a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4e3b0'; c.fillRect(18, 18, w - 36, h - 36); c.fillStyle = '#1f5a8a'; c.fillRect(30, 30, w - 60, h - 60);
  c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(150, 190); c.bezierCurveTo(95, 150, 130, 95, 150, 60); c.bezierCurveTo(165, 100, 205, 120, 190, 165); c.quadraticCurveTo(180, 192, 150, 190); c.fill();
  c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(152, 185); c.bezierCurveTo(125, 165, 140, 135, 150, 115); c.bezierCurveTo(160, 140, 178, 150, 170, 172); c.quadraticCurveTo(165, 186, 152, 185); c.fill();
  c.fillStyle = '#f4e3b0'; c.font = 'bold 44px "JetBrains Mono"'; c.fillText('SAFETY', 240, 118); c.fillText('MATCHES', 240, 170); }); }
function stripTex() { return tex(256, 32, (c, w, h) => { c.fillStyle = '#5a2e22'; c.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(${120 + 80 * hash(k, 1) | 0},${50 + 30 * hash(k, 2) | 0},40,0.8)`; c.fillRect(hash(k, 3) * w, hash(k, 4) * h, 2, 2); } }); }
function buildBox(par) {   // kitchen matchbox, 11 x 6 x 2.2 cm; label on top, brown striker on both long sides
  const g = new THREE.Group(); par.add(g);
  const top = mat(0xffffff, { map: boxTex(), roughness: 0.7 }), side = mat(0x1f5a8a, { roughness: 0.7 }), st = mat(0xffffff, { map: stripTex(), roughness: 1 });
  add(g, new THREE.BoxGeometry(0.11, 0.022, 0.06), [st, st, top, side, side, side], 0, 0.011, 0);
  // the two striker strips are the +x/-x faces? make them the long sides (+z/-z): rebuild with correct material order
  g.children[0].material = [side, side, top, side, st, st];
  return g;
}
function Match(par) { const g = new THREE.Group(); par.add(g); add(g, new THREE.BoxGeometry(0.003, 0.05, 0.003), mat(0xe8cf9a, { roughness: 0.8 }), 0, 0.025, 0);
  const hd = add(g, new THREE.SphereGeometry(0.0034, 10, 8), mat(0xc0392b, { roughness: 0.6 }), 0, 0.051, 0); hd.scale.set(1, 1.4, 1); const fl = Flame(g, 0.03); fl.g.position.y = 0.052; return { g, hd, fl }; }
function groundTex() { return tex(1024, 1024, (c, w, h) => { c.fillStyle = '#5b6b3a'; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 2600; k++) { const x = hash(k, 1) * w, y = hash(k, 2) * h; c.fillStyle = ['#4f6033', '#6a7a44', '#7a6a48', '#556b38', '#8a7a52'][k % 5]; c.fillRect(x, y, 3 + 10 * hash(k, 3), 2 + 4 * hash(k, 4)); }
  const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.2); gr.addColorStop(0, 'rgba(120,96,70,0.95)'); gr.addColorStop(1, 'rgba(120,96,70,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); }
function pine(par, x, z, h, sd) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); add(g, new THREE.CylinderGeometry(0.06 * h, 0.09 * h, 0.3 * h, 7), mat(0x4a3322), 0, 0.15 * h, 0);
  const cols = [0x1f4a34, 0x24553b, 0x1b3f2e]; for (let k = 0; k < 4; k++) { const m = add(g, new THREE.ConeGeometry(0.42 * h * (1 - k * 0.2), 0.45 * h, 8), mat(cols[(k + sd) % 3], { roughness: 0.9, flatShading: true }), 0, 0.35 * h + k * 0.2 * h, 0); m.rotation.y = hash(sd, k) * 3; } return g; }
function tent(par, x, z, ry, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; par.add(g); const m = mat(col, { roughness: 0.8, side: THREE.DoubleSide });
  const W2 = 0.85, Hh = 1.1, D = 2.0; [-1, 1].forEach((d) => { const p = add(g, new THREE.PlaneGeometry(D, Math.hypot(W2, Hh)), m, d * W2 / 2, Hh / 2, 0); p.rotation.set(0, PI / 2, 0); p.rotateX(-d * Math.atan2(W2, Hh)); });
  const sh = new THREE.Shape(); sh.moveTo(-W2, 0); sh.lineTo(0, Hh); sh.lineTo(W2, 0); sh.lineTo(-W2, 0); const back = add(g, new THREE.ShapeGeometry(sh), m, 0, 0, -D / 2);
  const dm = mat(new THREE.Color(col).multiplyScalar(0.45), { side: THREE.DoubleSide }); const sh2 = new THREE.Shape(); sh2.moveTo(-0.35, 0); sh2.lineTo(0, 0.8); sh2.lineTo(0.35, 0); add(g, new THREE.ShapeGeometry(sh2), dm, 0, 0.01, D / 2 + 0.005);
  [[-W2, D / 2 + 0.3], [W2, D / 2 + 0.3], [-W2, -D / 2 - 0.3], [W2, -D / 2 - 0.3]].forEach((p) => add(g, new THREE.CylinderGeometry(0.01, 0.01, 0.15, 5), mat(0x999999), p[0], 0.05, p[1]));
  add(g, new THREE.CylinderGeometry(0.012, 0.012, D + 0.1, 6), mat(0x777777), 0, Hh, 0).rotation.x = PI / 2; return g; }
function buildSet(R) {
  const gm = mat(0xffffff, { map: groundTex(), roughness: 1 }); add(R, new THREE.CircleGeometry(40, 48), gm, 0, 0, 0).rotation.x = -PI / 2;
  // hills far away, dusk purple
  for (let k = 0; k < 9; k++) { const a = -0.9 + k * 0.45, r = 55 + 10 * hash(k, 1); const m = add(R, new THREE.ConeGeometry(18 + 10 * hash(k, 2), 12 + 10 * hash(k, 3), 7), mat(0x3b3558, { roughness: 1, flatShading: true }), Math.sin(a) * r, 5, -Math.cos(a) * r); m.castShadow = false; }
  // pines ring
  for (let k = 0; k < 46; k++) { const a = hash(k, 5) * PI * 2, r = 6.5 + 12 * hash(k, 6); if (Math.cos(a) > 0.55 && r < 11) continue; pine(R, Math.sin(a) * r, -Math.cos(a) * r, 3 + 4 * hash(k, 7), k); }
  K.tentA = tent(R, -2.7, -2.9, 0.35, 0xe8823a); K.tentB = tent(R, 2.6, -3.3, -0.4, 0x2a9d8f);
  // fire ring: stones + a teepee of logs (unlit until the payoff)
  const stone = mat(0x7d7a74, { roughness: 0.9, flatShading: true }), wood = mat(0x7a5232, { roughness: 0.85 }), bark = mat(0x4a3322, { roughness: 0.95 });
  for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; const s = add(R, new THREE.DodecahedronGeometry(0.11 + 0.03 * hash(k, 8), 0), stone, Math.cos(a) * 0.48, 0.07, Math.sin(a) * 0.48); s.scale.y = 0.7; s.rotation.set(hash(k, 1), hash(k, 2), 0); }
  for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; const lg = add(R, new THREE.CylinderGeometry(0.035, 0.045, 0.7, 7), bark, Math.cos(a) * 0.12, 0.27, Math.sin(a) * 0.12); lg.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); }
  add(R, new THREE.CircleGeometry(0.4, 20), mat(0x2a2420, { roughness: 1 }), 0, 0.005, 0).rotation.x = -PI / 2;
  // log seat behind the fire
  const ls = add(R, new THREE.CylinderGeometry(0.2, 0.22, 1.8, 12), bark, 0, 0.2, -1.35); ls.rotation.z = PI / 2; [-1, 1].forEach((d) => add(R, new THREE.CircleGeometry(0.2, 12), wood, d * 0.901, 0.2, -1.35).rotation.y = d * PI / 2);
  // camping table + lantern + mugs + a pot
  const tb = new THREE.Group(); tb.position.set(1.75, 0, 0.5); tb.rotation.y = -0.35; R.add(tb); K.table = tb;
  add(tb, rbox(1.0, 0.03, 0.6, 0.01), mat(0xd9d2c0, { roughness: 0.6 }), 0, 0.72, 0); [-1, 1].forEach((d) => [-1, 1].forEach((e) => { const l = add(tb, new THREE.CylinderGeometry(0.012, 0.012, 0.74, 6), mat(0x8a8f96, { metalness: 0.3 }), d * 0.45, 0.36, e * 0.25); l.rotation.z = d * 0.08; }));
  const ln = new THREE.Group(); ln.position.set(0.32, 0.735, -0.12); tb.add(ln); add(ln, new THREE.CylinderGeometry(0.05, 0.06, 0.03, 12), mat(0x2a2a2a), 0, 0.015, 0);
  add(ln, new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12), mat(0xfff0c0, { emissive: 0xffc060, emissiveIntensity: 1.2, transparent: true, opacity: 0.9 }), 0, 0.09, 0); add(ln, new THREE.CylinderGeometry(0.02, 0.055, 0.04, 12), mat(0x2a2a2a), 0, 0.17, 0); add(ln, new THREE.TorusGeometry(0.035, 0.004, 6, 14, PI), mat(0x555555), 0, 0.2, 0);
  K.lantern = new THREE.PointLight(0xffc27a, 2.2, 4, 1.6); K.lantern.position.set(0, 0.12, 0); ln.add(K.lantern); K.ln = ln;
  [[-0.3, 0.1, 0xd94a3a], [-0.18, -0.12, 0xf4efe2]].forEach((m) => { add(tb, new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), mat(m[2], { roughness: 0.4 }), m[0], 0.78, m[1]); add(tb, new THREE.TorusGeometry(0.022, 0.006, 6, 10), mat(m[2]), m[0] + 0.04, 0.78, m[1]).rotation.y = PI / 2; });
  add(tb, new THREE.CylinderGeometry(0.09, 0.08, 0.1, 14), mat(0x9aa0a6, { metalness: 0.4, roughness: 0.35 }), 0.05, 0.785, 0.12);
  // the loose matches on the table (H3): 14 sticks
  K.tm = []; for (let k = 0; k < 14; k++) { const m = Match(tb); m.g.position.set(-0.42 + 0.05 * k + 0.01 * hash(k, 1), 0.738, 0.16 + 0.05 * (hash(k, 2) - 0.5)); m.g.rotation.set(PI / 2, 0, 0.5 + 0.5 * hash(k, 3)); m.g.scale.setScalar(1.8); K.tm.push(m); }
  // rocks, a backpack, a log pile against a pine, the big boulder (placed in setup)
  [[-3.4, 1.2, 0.3], [3.6, 1.5, 0.25], [-1.9, -0.6, 0.18]].forEach((p, k) => { const r = add(R, new THREE.DodecahedronGeometry(p[2], 0), stone, p[0], p[2] * 0.5, p[1]); r.rotation.set(k, k * 2, 0); });
  const bp = new THREE.Group(); bp.position.set(-0.9, 0, -1.7); bp.rotation.y = 0.4; R.add(bp); add(bp, rbox(0.34, 0.5, 0.22, 0.06), mat(0xb5443a, { roughness: 0.8 }), 0, 0.25, 0); add(bp, rbox(0.26, 0.18, 0.08, 0.03), mat(0x8a3028), 0, 0.2, 0.13);
  K.ground = stone; K.bark = bark; K.wood = wood;
}
// ================= setup =================
export function setup(L) {
  L.caption = () => {};   // render.py paints the captions
  LL = L; L.sky('#1d2a55', '#e58a5c', 18, 70); L.camera.far = 120; L.camera.near = 0.004; L.camera.updateProjectionMatrix();
  K.hemi = new THREE.HemisphereLight(0x8fa0d8, 0x4a3a2a, 1.05); L.scene.add(K.hemi);
  const key = new THREE.DirectionalLight(0xffb27a, 1.6); key.position.set(-6, 3.2, -4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; L.scene.add(key); L.scene.add(key.target); K.key = key;
  K.fill = new THREE.DirectionalLight(0x9fb4ff, 0.6); K.fill.position.set(4, 5, 6); L.scene.add(K.fill);
  K.fireL = new THREE.PointLight(0xff9a40, 0, 9, 1.4); K.fireL.position.set(0, 0.5, 0); L.scene.add(K.fireL);
  K.flashL = new THREE.PointLight(0xffb050, 0, 3, 1.5); L.scene.add(K.flashL);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildSet(R);
  K.A = new Rider(R, 4201, { style: 0, skin: 0xa86f4c, top: 0x2f6fb8, bot: 0x34466b, hair: 0x2a1c14, short: false, shoe: 0x6b4426 });
  K.B = new Rider(R, 4219, { style: 2, skin: 0xf2c9a8, top: 0x2a9d8f, bot: 0x3a3a3a, hair: 0x8a3b1f, short: false, shoe: 0xf4f4f0 });
  K.C = new Rider(R, 4237, { style: 3, skin: 0x5c3a26, top: 0xd94a3a, bot: 0x4a4f58, hair: 0x111111, short: false, shoe: 0x2a2a2a });
  // A's match (right hand) + box (left hand)
  K.m = Match(K.A.ar[0].h); K.m.g.position.set(0, -0.09, 0.03); K.m.g.rotation.set(1.2, 0, 0);
  K.hbox = buildBox(K.A.ar[1].h); K.hbox.position.set(0, -0.1, 0.03); K.hbox.rotation.set(0.3, PI / 2, 0); K.hbox.scale.setScalar(0.9);
  K.pbox = buildBox(K.A.sp); K.pbox.position.set(0.07, 0.42, 0.1); K.pbox.rotation.set(PI / 2 - 0.2, 0, 0); K.pbox.scale.setScalar(0.55);   // the box in his chest pocket (H1)
  K.pfl = Flame(K.A.sp, 0.13); K.pfl.g.position.set(0.07, 0.45, 0.13);
  K.dbox = buildBox(R); K.dfl = Flame(R, 0.16);                    // B's dropped box (H2)
  K.lbox = buildBox(R); K.lbox.position.set(0.55, 0.402, -1.35); K.lbox.rotation.y = 0.3;   // the calm box on the log seat
  K.tfl = K.tm.map((m) => { m.g.updateMatrix(); const p = new THREE.Vector3(0, 0.051, 0).applyMatrix4(m.g.matrix); const f = Flame(K.table, 0.07); f.g.position.set(p.x, p.y + 0.004, p.z); return f; });
  K.camp = []; for (let k = 0; k < 5; k++) { const f = Flame(R, 0.5 - 0.06 * k); f.g.position.set(0.12 * Math.cos(k * 2.1), 0.08, 0.12 * Math.sin(k * 2.1)); K.camp.push(f); }
  // place the boulder and the log pile at A's strike hand (so the match really meets them)
  K.PA1 = v3(-1.0, 0, 1.35); K.PA3 = v3(1.2, 0, 1.55);
  const at = (P, yaw) => { K.A.r.visible = true; K.A.r.position.copy(P); K.A.r.rotation.set(0, yaw, 0); strikePose(0.5, 0, 0); K.R.updateMatrixWorld(true); return wp(K.A.ar[0].h, 0, -0.09, 0.03); };
  const h1 = at(K.PA1, 0.55); const bd = add(R, new THREE.DodecahedronGeometry(0.45, 1), mat(0x8a857c, { roughness: 0.95, flatShading: true }), h1.x, h1.y - 0.46, h1.z); bd.scale.set(1.1, 1, 0.9); K.boulder = bd; K.rockTop = h1.clone();
  const h3 = at(K.PA3, -0.6); const pile = new THREE.Group(); pile.position.set(h3.x, 0, h3.z); R.add(pile); K.pileTop = h3.clone();
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - r; k++) { const lg = add(pile, new THREE.CylinderGeometry(0.1, 0.1, 0.7, 10), K.bark, (k - (3 - r) / 2) * 0.21, 0.1 + r * 0.18, -0.3); lg.rotation.x = PI / 2; lg.scale.y = 1; add(pile, new THREE.CircleGeometry(0.1, 10), K.wood, (k - (3 - r) / 2) * 0.21, 0.1 + r * 0.18, 0.051); }
  pile.position.y = h3.y - (0.1 + 3 * 0.18) - 0.0; pile.position.z = h3.z - 0.0; K.pile = pile;
  K.sp = sparks(200);
}
// ================= poses =================
function strikePose(u, T, fear) {   // A reaches down-forward with the match in his right hand; u = stroke 0..1 (hand sweeps outward)
  const A = K.A; act(A, { t: T, lean: 0.42, hold: [[-0.62, 0.0, -0.35], [-0.5, 0.15, -0.9]], look: 0.1, pitch: 0.35, fear });
  A.ar[0].s.rotation.set(-0.62 - 0.08 * u, 0, -(0.02 + 0.32 * u)); A.ar[0].e.rotation.set(-0.35 + 0.1 * u, 0, 0);
}
function hideAll() { K.m.fl.set(0, 0); K.pfl.set(0, 0); K.dfl.set(0, 0); K.tfl.forEach((f) => f.set(0, 0)); K.camp.forEach((f) => f.set(0, 0)); K.fireL.intensity = 0; K.flashL.intensity = 0; setSparks(K.sp, v3(0, -50, 0), [], 0);
  K.pbox.visible = false; K.hbox.visible = false; K.m.g.visible = false; K.dbox.visible = false; K.lbox.visible = true; }
function bgPeople(T, o = {}) {   // B at the table side, C on the log seat, idle (unless posed later)
  const B = K.B, C = K.C;
  B.r.position.set(2.45, 0, 0.15); B.r.rotation.set(0, -1.35, 0); act(B, { t: T, look: o.bLook ?? 0.2, react: o.bRe ?? 0, smile: o.bSmile ?? 0.3, hold: [[-0.5, 0.1, -1.2], null] });
  C.r.position.set(-0.35, 0.42, -1.3); C.r.rotation.set(0, 0.2, 0); C.ride({ t: T + 3, look: o.cLook ?? -0.2, fear: o.cFear ?? 0, cheer: o.cCheer ?? 0 }); if (o.cSmile) C.smile(o.cSmile);
  if (!o.cCheer) C.ar.forEach((q) => { q.s.rotation.set(-0.7, 0, q.d * 0.15); q.e.rotation.set(-1.1, 0, 0); });
}
const _q = new THREE.Quaternion();
function upright(fl) { fl.g.rotation.set(0, 0, 0); fl.g.parent.updateWorldMatrix(true, false); fl.g.parent.getWorldQuaternion(_q); fl.g.quaternion.copy(_q.invert()); }
const cam = (L, E, T0, fov, T, amp = 1) => { const j = v3(0.012 * nz(T * 1.1, 1), 0.01 * nz(T * 1.3, 2), 0.01 * nz(T * 0.9, 3)).multiplyScalar(amp); L.look(E.clone().add(j), T0.clone().add(j.multiplyScalar(0.6)), fov); };   // handheld
// ================= the hook =================
function shot(L, T) {
  L._t = T; let ov = null; hideAll(); K.boulder.visible = K.pile.visible = T >= 7.2 && T < 13.4; K.A.r.visible = K.B.r.visible = K.C.r.visible = true; K.key.intensity = 1.6; K.hemi.intensity = 1.05; K.lantern.intensity = 2.2;
  if (T < 2.2) {   // H1: the box in A's chest pocket flares; he jolts back, arms up; C on the log turns, B startles
    const A = K.A, re = seg(T, 0.05, 0.3) * (1 - 0.3 * seg(T, 1.4, 2.2)); A.r.position.set(0.55, 0, 0.05 - 0.2 * seg(T, 0.05, 0.6)); A.r.rotation.set(0, -0.35, 0);
    act(A, { t: T, react: re, hop: 0.4 * Math.sin(clamp((T - 0.05) / 0.5) * PI), fear: Math.max(re, 0.2), pitch: -0.25 * re + 0.35 * seg(T, 0.9, 1.4) });
    K.pbox.visible = true; const amt = (0.55 + 0.45 * seg(T, -0.2, 0.15)) * (1 - 0.6 * seg(T, 1.0, 2.2)); K.pfl.set(T, amt, 1);
    const P = wp(K.A.sp, 0.07, 0.46, 0.13); setSparks(K.sp, P, [[-0.15, 70, 1.5], [0.35, 40, 1.0], [1.0, 30, 0.8]], T, 1.5); K.flashL.position.copy(P).add(v3(0, 0.05, 0.2)); K.flashL.intensity = 6 * amt;
    bgPeople(T, { bRe: seg(T, 0.35, 0.6) * 0.8, bLook: -0.6, cLook: 0.7 * seg(T, 0.25, 0.6), cFear: seg(T, 0.25, 0.5) });
    cam(L, v3(1.55, 1.45, 2.05 - 0.15 * T / 2.2), v3(0.45, 1.2, 0.0), 44, T, 1.5);
    ov = (L) => { const S = proj(P); glow2(L, S[0], S[1], 210, 0.55 * amt); if (T < 0.5) burst(L, S[0], S[1], T + 0.1, 200); };
    return ov; }
  if (T < 3.9) {   // H2: B drops her matchbox; it hits the stone at her feet and flares; she jumps back
    const B = K.B, t2 = T - 2.2, hit = 0.33, re = seg(t2, hit, hit + 0.18); B.r.position.set(-1.35, 0, 0.75 - 0.18 * re); B.r.rotation.set(0, 0.25, 0);
    act(B, { t: T, react: re * 0.9, hop: 0.5 * Math.sin(clamp((t2 - hit) / 0.45) * PI), fear: Math.max(0.2, re), pitch: 0.3 * (1 - re) + 0.2 * re, look: -0.1 });
    const F = v3(-1.3, 0, 1.05); K.dbox.visible = true; const y = t2 < hit ? 0.62 - 4.9 * (t2 + 0.02) * (t2 + 0.02) * 1.15 : 0.011; K.dbox.position.set(F.x, Math.max(0.0, y), F.z); K.dbox.rotation.set(t2 < hit ? t2 * 6 : 0.0, 0.4 + (t2 < hit ? t2 * 3 : hit * 3), t2 < hit ? t2 * 4 : 0);
    const amt = seg(t2, hit, hit + 0.08) * (1 - 0.35 * seg(t2, 0.9, 1.7)); K.dfl.g.position.set(F.x, 0.02, F.z); K.dfl.set(T, amt, 2);
    setSparks(K.sp, v3(F.x, 0.03, F.z), [[2.2 + hit, 90, 1.8], [2.2 + hit + 0.5, 40, 1.0]], T, 1.3); K.flashL.position.set(F.x, 0.3, F.z + 0.2); K.flashL.intensity = 7 * amt;
    K.A.r.position.set(0.6, 0, -0.3); K.A.r.rotation.set(0, -0.7, 0); act(K.A, { t: T, react: 0.4 * seg(t2, hit + 0.15, hit + 0.4), look: -0.5, fear: 0.5 });
    K.C.r.visible = false; K.B.r.visible = true;
    cam(L, v3(-0.25, 1.2, 3.7), v3(-1.3, 0.88, 0.85), 52, T, 1.6);
    ov = (L) => { const S = proj(v3(F.x, 0.04, F.z)); glow2(L, S[0], S[1], 260, 0.6 * amt); burst(L, S[0], S[1], t2 - hit, 220); };
    return ov; }
  if (T < 5.2) {   // H3: C reaches across the table; his sleeve sweeps the loose matches; they flare one after another; he recoils
    const C = K.C, t3 = T - 3.9, re = seg(t3, 0.2, 0.42); C.r.position.set(1.95, 0, -0.05 - 0.15 * re); C.r.rotation.set(0, -0.15, 0);
    act(C, { t: T, lean: 0.3 * (1 - re), react: re, hold: [[-1.2 + 0.2 * seg(t3, 0, 0.2), 0.1, -0.4], null], fear: Math.max(0.15, re), pitch: 0.35 * (1 - re), hop: 0.3 * Math.sin(clamp((t3 - 0.2) / 0.4) * PI) });
    K.tfl.forEach((f, k) => { const t0 = 0.12 + 0.045 * k; f.set(T, seg(t3, t0, t0 + 0.06) * (1 - 0.3 * seg(t3, 0.9, 1.3)), k); });
    const P = wp(K.table, 0.13, 0.75, 0.02); setSparks(K.sp, P, [[3.9 + 0.12, 60, 1.0], [3.9 + 0.5, 50, 0.9]], T, 1.0); K.flashL.position.copy(P).add(v3(0, 0.2, 0)); K.flashL.intensity = 6 * seg(t3, 0.12, 0.3);
    K.B.r.visible = false; K.A.r.visible = false;
    cam(L, v3(1.25, 1.55, 2.75), v3(1.85, 1.1, 0.2), 50, T, 1.4);
    ov = (L) => { const S = proj(P); glow2(L, S[0], S[1], 300, 0.55 * seg(t3, 0.12, 0.3)); burst(L, S[0] - 60, S[1], t3 - 0.15, 160); burst(L, S[0] + 80, S[1] + 10, t3 - 0.55, 140); };
    return ov; }
  if (T < 7.2) {   // calm: the real box on the log seat, slow push-in (dusk)
    bgPeople(T); K.A.r.position.set(0.9, 0, 0.2); K.A.r.rotation.set(0, -1.2, 0); act(K.A, { t: T, look: 0.3, smile: 0.3 });
    const u = (T - 5.4) / 1.8; cam(L, v3(0.72 - 0.05 * u, 0.56 - 0.03 * u, -0.95 - 0.08 * u), v3(0.55, 0.41, -1.35), 30, T, 0.4); return null; }
  // ================= the relay =================
  if (T < 13.4) {
    K.lbox.visible = false; K.m.g.visible = true; K.hbox.visible = true; bgPeople(T, { bSmile: T > 10.2 ? 0.8 : 0.3, cSmile: T > 9.2 ? 0.6 : 0, cLook: 0.4 });
    let P0, yaw, ts, surf = null, lit = false;
    if (T < 8.9) { P0 = K.PA1; yaw = 0.55; ts = 8.15; surf = K.rockTop; }
    else if (T < 10.1) { P0 = v3(0.0, 0, 1.6); yaw = 0.2; ts = 9.35; }
    else if (T < 11.4) { P0 = K.PA3; yaw = -0.6; ts = 10.65; surf = K.pileTop; }
    else { P0 = v3(-0.2, 0, 1.5); yaw = 0.1; ts = 12.05; lit = true; }
    const A = K.A; A.r.position.copy(P0); A.r.rotation.set(0, yaw, 0); const u = seg(T, ts - 0.12, ts + 0.12);
    if (T < 8.9 || (T >= 10.1 && T < 11.4)) { strikePose(u, T, 0.1); }
    else if (T < 10.1) {   // jeans: the right hand sweeps down the back of his thigh
      act(A, { t: T, hold: [[0.15 - 0.55 * (1 - u) * seg(T, 8.95, 9.2), -0.05, -0.2 - 0.6 * (1 - u) * seg(T, 8.95, 9.2)], [-0.6, 0.1, -1.0]], look: 0.0, pitch: 0.3, lean: 0.12, smile: 0.2 }); }
    else {   // the box: both hands up at chest height, the match swept along the striker
      act(A, { t: T, hold: [[-1.05, -0.05, -1.25 + 0.35 * u], [-0.95, 0.05, -1.35]], look: 0.0, pitch: 0.28 - 0.18 * seg(T, 12.1, 12.5), lean: 0.05, smile: 0.5 * seg(T, 12.3, 12.8) });
      A.ar[0].s.rotation.z = -(0.2 * u); }
    const H = wp(A.ar[0].h, 0, -0.09 + 0.0, 0.03); const mh = wp(K.m.g, 0, 0.052, 0);
    if (lit) { const amt = seg(T, 12.05, 12.15); K.m.fl.set(T, amt * (1 + 0.6 * Math.exp(-Math.max(0, T - 12.05) * 6)), 5); upright(K.m.fl); K.flashL.position.copy(mh).add(v3(0, 0.05, 0.15)); K.flashL.intensity = 3.5 * amt; setSparks(K.sp, mh, [[12.05, 50, 0.6]], T, 0.5); }
    else setSparks(K.sp, H, [[ts, 10, 0.25]], T, 0.5);
    // cameras: medium shots that keep his face and the strike point in frame
    const hd = wp(A.hd, 0, 0.1, 0), mid = hd.clone().lerp(H, 0.5), fw = v3(Math.sin(yaw), 0, Math.cos(yaw)), sd = v3(Math.cos(yaw), 0, -Math.sin(yaw));
    const fr = (d, s2, up, fov, tgt = mid, amp = 1) => cam(L, tgt.clone().add(fw.clone().multiplyScalar(d)).add(sd.clone().multiplyScalar(s2)).add(v3(0, up, 0)), tgt, fov, T, amp);
    if (T < 8.9) fr(2.0, -0.9, 0.2, 46);
    else if (T < 10.1) fr(1.9, -1.1, 0.0, 48, mid.clone().add(v3(0, -0.1, 0)));
    else if (T < 11.4) fr(2.0, 1.0, 0.25, 46);
    else fr(1.1, -0.35, 0.0, 38, hd.clone().lerp(H, 0.55), 0.6);
    ov = (L) => { if (!lit) { if (T > ts && T < ts + 0.4) { const S = proj(H); dust(L, S[0], S[1], T - ts); } } else { const S = proj(mh); const amt = seg(T, 12.05, 12.15); glow2(L, S[0], S[1], 240, 0.6 * amt); burst(L, S[0], S[1], T - 12.05, 150, '255,220,140'); } };
    return ov; }
  if (T < 15.6) {   // macro on the burning match, slow push into the flame
    K.lbox.visible = false; K.m.g.visible = true; bgPeople(T); const A = K.A; A.r.position.set(-1.0, 0, 0.6); A.r.rotation.set(0, 0.25, 0);
    act(A, { t: T, hold: [[-1.15, -0.05, -1.1], [-0.6, 0.1, -1.0]], look: 0.0, pitch: 0.2, smile: 0.5 }); A.ar[0].h.rotation.set(-0.6, 0, 0);
    const mh = wp(K.m.g, 0, 0.055, 0); K.m.fl.set(T, 1, 5); upright(K.m.fl); K.flashL.position.copy(mh).add(v3(0, 0.05, 0.12)); K.flashL.intensity = 3.2;
    const u = ease(clamp((T - 13.4) / 2.2)); const fw = v3(Math.sin(0.25), 0, Math.cos(0.25)), sd = v3(Math.cos(0.25), 0, -Math.sin(0.25));
    const E = mh.clone().add(fw.clone().multiplyScalar(0.12)).add(sd.clone().multiplyScalar(-(0.34 - 0.22 * u))).add(v3(0, 0.2 - 0.12 * u, 0));
    cam(L, E, mh.clone().add(v3(0, 0.01, 0)), 34 - 6 * u, T, 0.2);
    ov = (L) => { const S = proj(mh.clone().add(v3(0, 0.015, 0))); glow2(L, S[0], S[1], 260 + 500 * u, 0.5 + 0.3 * u); };
    return ov; }
  // ================= payoff (3D after 51.2) =================
  if (T < 55.0) {   // the campfire whooshes up; B and C cheer
    const A = K.A, lit = seg(T, 51.45, 51.75); A.r.position.set(-0.55, 0, 0.6); A.r.rotation.set(0, 2.35, 0);
    act(A, { t: T, lean: 0.45 * (1 - seg(T, 51.7, 52.3)), react: 0.35 * seg(T, 51.5, 51.8) * (1 - seg(T, 52.2, 53)), hold: [[-0.7, 0.0, -0.3], null], look: 0, smile: 0.7 * seg(T, 52, 52.6), pitch: 0.2 });
    K.m.g.visible = T < 51.6; K.m.fl.set(T, T < 51.6 ? 1 : 0, 5); upright(K.m.fl);
    K.camp.forEach((f, k) => f.set(T, lit * (1 + 0.35 * Math.exp(-Math.max(0, T - 51.5) * 3)) * (0.9 + 0.1 * nz(T * 3, k)), k + 7)); K.fireL.intensity = 9 * lit * (1 + 0.1 * nz(T * 8, 2));
    const B = K.B; B.r.position.set(1.05, 0, -0.5); B.r.rotation.set(0, -1.1, 0); act(B, { t: T, react: 0.0, hold: [[-2.6 + 0.2 * Math.sin(T * 7), 0.35, -0.4], [-2.6 + 0.2 * Math.sin(T * 7 + 1), 0.35, -0.4]].map((h) => seg(T, 51.8, 52.2) > 0.5 ? h : [-0.3, 0.1, -0.6]), smile: 0.9 * seg(T, 51.8, 52.2), look: -0.2 });
    const C = K.C; C.r.position.set(-0.35, 0.42, -1.3); C.r.rotation.set(0, 0.2, 0); C.ride({ t: T + 3, cheer: seg(T, 51.9, 52.3), look: 0.0 }); C.smile(0.9 * seg(T, 51.9, 52.3));
    setSparks(K.sp, v3(0, 0.5, 0), [[51.55, 60, 1.2], [52.6, 30, 0.8], [53.6, 30, 0.8]], T, 1.2);
    cam(L, v3(0.4, 1.6, 3.9), v3(0.12, 0.8, -0.2), 50, T, 0.8);
    ov = (L) => { const S = proj(v3(0, 0.45, 0)); glow2(L, S[0], S[1], 520, 0.45 * lit); };
    return ov; }
  // cowboy payoff (55.0-57.1) + question background (57.1-end)
  K.camp.forEach((f, k) => f.set(T, 1 + 0.08 * nz(T * 3, k), k + 7)); K.fireL.intensity = 9 * (1 + 0.1 * nz(T * 8, 2));
  const A = K.A; A.r.position.set(0.95, 0, 0.55); A.r.rotation.set(0, -0.2, 0); K.m.g.visible = T < 57.1;
  const B = K.B; B.r.position.set(-0.45, 0, -0.1); B.r.rotation.set(0, 0.6, 0);
  if (T < 57.1) { const u = seg(T, 56.0, 56.25);
    act(A, { t: T, hold: [[0.15 - 0.55 * (1 - u) * seg(T, 55.3, 55.8), -0.05, -0.2 - 0.6 * (1 - u) * seg(T, 55.3, 55.8)], [-0.2, 0.2, -0.4]], look: 0.0, pitch: 0.15, lean: -0.05, smile: 0.6 * (1 - seg(T, 56.3, 56.6)) + 0.2 });
    act(B, { t: T, smile: 0.9 * seg(T, 56.4, 56.8), look: 0.3, hold: [[-0.9, 0.15, -1.6], null], pitch: -0.1 * seg(T, 56.4, 56.8) });
    K.C.r.position.set(-0.35, 0.42, -1.3); K.C.r.rotation.set(0, 0.2, 0); K.C.ride({ t: T + 3, look: 0.4 * Math.sin(T * 5) * seg(T, 56.4, 56.6), fear: 0 }); K.C.smile(0.6 * seg(T, 56.4, 56.8)); K.C.ar.forEach((q) => { q.s.rotation.set(-0.7, 0, q.d * 0.15); q.e.rotation.set(-1.1, 0, 0); });
    const H = wp(A.ar[0].h, 0, -0.09, 0.03); setSparks(K.sp, H, [[56.1, 8, 0.25]], T, 0.5);
    const hd = wp(A.hd, 0, 0.1, 0); cam(L, v3(hd.x + 0.2, hd.y - 0.3, hd.z + 2.5), v3(hd.x - 0.05, hd.y - 0.42, hd.z), 44, T);
    ov = (L) => { if (T > 56.1 && T < 56.5) { const S = proj(H); dust(L, S[0], S[1], T - 56.1); } const S = proj(v3(0, 0.45, 0)); glow2(L, S[0], S[1], 420, 0.35); };
    return ov; }
  act(A, { t: T, smile: 0.5, look: -0.3 }); act(B, { t: T, smile: 0.6, look: 0.4 }); K.C.r.position.set(-0.35, 0.42, -1.3); K.C.ride({ t: T + 3, look: 0 });
  cam(L, v3(1.6, 1.55, 3.6), v3(0.05, 0.75, -0.35), 46, T, 0.5); return null;
}
// ================= overlay helpers =================
function burst(L, x, y, u, r = 90, col = '255,236,150') { if (u < 0 || u > 0.45) return; const c = L.ctx, k = 1 - u / 0.45, R = r * (0.6 + 0.8 * ease(u / 0.15)); c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, R * 1.2); g.addColorStop(0, `rgba(${col},${0.8 * k})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.2, 0, PI * 2); c.fill();
  c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2 + 0.2, e = i % 2 ? 1 : 0.7; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
function glow2(L, x, y, r, a) { if (a <= 0) return; const c = L.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,170,70,${a})`); g.addColorStop(0.4, `rgba(255,120,40,${a * 0.4})`); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
function dust(L, x, y, u) { const c = L.ctx, k = 1 - u / 0.4; for (let i = 0; i < 9; i++) { const a = hash(i, 1) * PI * 2, r = 10 + 60 * u * (0.5 + hash(i, 2)); c.fillStyle = `rgba(200,190,170,${0.55 * k})`; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - 30 * u, 6 + 10 * u, 0, PI * 2); c.fill(); } }
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
