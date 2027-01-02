// ep43 Why does your smoke alarm chirp at 3 a.m.? ONE NIGHT, ONE SHOT. Renders ONLY the 3D shots (no captions):
// hook 0-5.4 (H1 man on a chair swatting the chirping alarm, its cover drops on his forehead / H2 woman in bed yanks the pillow over her head /
// H3 grandad comes up the stairs and bumps the chair), black 5.4-5.55, calm alarm close-up 5.55-6.8;
// DROP 6.8: ONE UNBROKEN SHOT of the cutaway house from 23:00 to 03:00 (time-lapse: lights go off, heating off, frost creeps, people turn over),
// the camera creeping from the whole house to the landing ceiling; quiet dip 31.7-38.53 near-black; DROP 2 38.53 the chirp (macro) + his eyes open;
// morning payoff 55.0-60.9 (battery swapped, test), question background 60.9-end. render.py draws HUD, inset, blueprint, captions, logo and question.
// Set: an invented terraced house (no brands). People: engine/beat/rider.js.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
import { Rider, act, mat, add, rbox, capsule, tex, nz, hash } from '/engine/beat/rider_v1.js';
const VO = await loadBeat('/episodes/ep43-smoke-alarm/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
let K = {}, LL = null;
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
const F1 = 2.8, F2 = 5.6;                        // first floor and loft floor levels
const ALARM = v3(1.25, F1 + 2.56, -1.55);        // landing ceiling
export const DROP = 3 * BAR, DIP0 = 14 * BAR, DROP2 = 17 * BAR, MORN = 55.0, QST = 60.9;
// ---------- clock used by both the 3D and render.py (minutes after 22:00) ----------
const CK = [[6.8, 58], [13.4, 120], [29.2, 240], [35.0, 299], [DROP2, 300]];
export function clockMin(T) { if (T <= CK[0][0]) return CK[0][1]; for (let i = 1; i < CK.length; i++) if (T <= CK[i][0]) return lerp(CK[i - 1][1], CK[i][1], (T - CK[i - 1][0]) / (CK[i][0] - CK[i - 1][0])); return 300; }
// ================= props =================
function woodTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#b08a5e'; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.strokeStyle = `rgba(90,60,30,${0.15 + 0.2 * hash(k, 1)})`; c.lineWidth = 1 + 2 * hash(k, 2); c.beginPath(); c.moveTo(0, hash(k, 3) * h); c.bezierCurveTo(w * 0.3, hash(k, 4) * h, w * 0.6, hash(k, 5) * h, w, hash(k, 6) * h); c.stroke(); } }); }
function wallTex(col, stripe) { return tex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); if (stripe) { c.fillStyle = stripe; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 10, h); } }); }
function frostTex() { return tex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h);
  for (let k = 0; k < 90; k++) { const e = k % 4, x = e === 0 ? 0 : e === 1 ? w : hash(k, 1) * w, y = e === 2 ? h : e === 3 ? h * 0.95 : hash(k, 2) * h; c.strokeStyle = 'rgba(235,245,255,0.85)'; c.lineWidth = 1.5;
    let px = x, py = y; c.beginPath(); c.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (w / 2 - px) * 0.12 + (hash(k, s + 3) - 0.5) * 30; py += (h / 2 - py) * 0.12 + (hash(k, s + 9) - 0.5) * 30; c.lineTo(px, py); } c.stroke(); }
  const g = c.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.7); g.addColorStop(0, 'rgba(230,240,255,0)'); g.addColorStop(1, 'rgba(230,240,255,0.75)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
function dayTex() { return tex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fc6ff'); g.addColorStop(1, '#e8f2ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(40, 90, 30, 12, 0, 0, 7); c.fill(); }); }
function nightTex() { return tex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1433'); g.addColorStop(1, '#27366a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(hash(k, 1) * w, hash(k, 2) * h * 0.7, 1.5, 1.5); } }); }
function Alarm(par) {   // ceiling smoke alarm: base plate + cover with vent slots, test button, LED
  const g = new THREE.Group(); par.add(g); const wh = mat(0xf4f3ee, { roughness: 0.45 });
  add(g, new THREE.CylinderGeometry(0.075, 0.075, 0.012, 32), wh, 0, -0.006, 0);
  const cov = new THREE.Group(); g.add(cov); add(cov, new THREE.CylinderGeometry(0.068, 0.072, 0.034, 32), wh, 0, -0.03, 0);
  for (let k = 0; k < 3; k++) { const r = add(cov, new THREE.TorusGeometry(0.068 - 0.001 * k, 0.0025, 6, 40), mat(0xb8b8b0), 0, -0.02 - 0.008 * k, 0); r.rotation.x = PI / 2; }
  add(cov, new THREE.CylinderGeometry(0.026, 0.026, 0.008, 24), mat(0xe6e5de, { roughness: 0.3 }), 0, -0.05, 0);
  const led = add(cov, new THREE.SphereGeometry(0.005, 10, 8), mat(0x220000, { emissive: 0xff2010, emissiveIntensity: 0 }), 0.04, -0.047, 0.015);
  return { g, cov, led };
}
function Chair(par) { const g = new THREE.Group(); par.add(g); const w = mat(0xffffff, { map: woodTex(), roughness: 0.7 });
  add(g, rbox(0.44, 0.04, 0.42, 0.015), w, 0, 0.46, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => add(g, new THREE.CylinderGeometry(0.018, 0.016, 0.46, 8), w, a * 0.19, 0.23, b * 0.18));
  for (let k = 0; k < 3; k++) add(g, new THREE.BoxGeometry(0.02, 0.42, 0.02), w, -0.15 + 0.15 * k, 0.69, -0.19); add(g, rbox(0.42, 0.07, 0.03, 0.01), w, 0, 0.9, -0.19); return g; }
function Bed(par, x, z, len, wid, col) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); const wd = mat(0x6b4a32, { roughness: 0.7 });
  add(g, rbox(len, 0.3, wid, 0.03), wd, 0, 0.2, 0); add(g, rbox(len - 0.06, 0.18, wid - 0.06, 0.06), mat(0xf2efe8, { roughness: 0.9 }), 0, 0.42, 0);
  add(g, rbox(0.08, 1.0, wid + 0.04, 0.03), wd, -len / 2 - 0.02, 0.5, 0);
  return g; }
function Duvet(par, len, wid, col) { const m = mat(col, { roughness: 0.95 }); const d = add(par, rbox(len, 0.14, wid, 0.065), m); return d; }
function Pillow(par, x, y, z) { const p = add(par, new THREE.SphereGeometry(0.2, 16, 10), mat(0xffffff, { roughness: 0.9 }), x, y, z); p.scale.set(0.9, 0.35, 1.3); return p; }
function Lamp(par, x, y, z, col = 0xffd9a0) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); add(g, new THREE.CylinderGeometry(0.06, 0.08, 0.03, 16), mat(0x3a3a3a), 0, 0.015, 0); add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), mat(0x8a8a8a), 0, 0.17, 0);
  const sh = add(g, new THREE.CylinderGeometry(0.09, 0.14, 0.17, 20, 1, true), mat(0xf6e8cc, { emissive: col, emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.8 }), 0, 0.36, 0);
  const l = new THREE.PointLight(col, 2.2, 5, 1.5); l.position.set(0, 0.34, 0); g.add(l); return { g, sh, l, set(k) { l.intensity = 2.2 * k; sh.material.emissiveIntensity = 0.9 * k; } }; }
// ================= the house =================
function buildHouse(R) {
  const sect = mat(0xe9e2d2, { roughness: 0.9 }), ext = mat(0x9a5a44, { roughness: 0.9 }), dark = mat(0x2a2320);
  const wallG = mat(0xffffff, { map: wallTex('#d8cfb8', '#cfc5ab'), roughness: 0.95 }), wallB = mat(0xffffff, { map: wallTex('#9fb4c8'), roughness: 0.95 }), wallL = mat(0xffffff, { map: wallTex('#e8dcc6'), roughness: 0.95 }), wallA = mat(0xffffff, { map: wallTex('#cfb9d9'), roughness: 0.95 });
  const carpet = mat(0x6d7f8f, { roughness: 1 }), boards = mat(0xffffff, { map: woodTex(), roughness: 0.8 });
  // ground + garden + pavement
  add(R, new THREE.PlaneGeometry(80, 60), mat(0x5e7a6a, { roughness: 1 }), 0, -0.02, -10).rotation.x = -PI / 2;
  add(R, new THREE.PlaneGeometry(80, 2.2), mat(0x8d9299, { roughness: 1 }), 0, -0.01, 4.5).rotation.x = -PI / 2;
  K.frostGround = add(R, new THREE.PlaneGeometry(80, 60), mat(0xeef4ff, { transparent: true, opacity: 0, roughness: 1 }), 0, 0.0, -10); K.frostGround.rotation.x = -PI / 2;
  // neighbours (dark terraced houses left and right)
  [-1, 1].forEach((d) => { const n = add(R, new THREE.BoxGeometry(4.6, 7.6, 3.8), ext, d * 4.95, 3.8, -1.8); const rf = add(R, new THREE.CylinderGeometry(0.01, 2.6, 2.6, 4, 1), mat(0x3b3f4a), d * 4.95, 8.9, -1.8); rf.rotation.y = PI / 4; rf.scale.set(1.25, 1, 1.03);
    for (let f = 0; f < 2; f++) add(R, new THREE.PlaneGeometry(1.1, 1.2), mat(0x1a2240, { emissive: 0x0, roughness: 0.3 }), d * 4.95 + (d > 0 ? -0.6 : 0.6), 1.6 + f * 2.8, 0.11); });
  // slabs (cut faces in 'section' cream), back wall, side walls, partition
  [[0, 0.12], [F1 - 0.2, 0.2], [F2 - 0.2, 0.2]].forEach(([y, h]) => add(R, new THREE.BoxGeometry(4.8, h, 3.8), sect, 0, y + h / 2 - (y === 0 ? 0.12 : 0), -1.8));
  add(R, new THREE.PlaneGeometry(4.6, 2.55), carpet, 0, 0.001, -1.8).rotation.x = -PI / 2;
  add(R, new THREE.PlaneGeometry(4.6, 3.6), boards, 0, F1 + 0.001, -1.8).rotation.x = -PI / 2;
  add(R, new THREE.PlaneGeometry(4.6, 3.6), carpet, 0, F2 + 0.001, -1.8).rotation.x = -PI / 2;
  add(R, new THREE.BoxGeometry(4.8, F2 + 0.1, 0.2), sect, 0, (F2 + 0.1) / 2, -3.7);
  add(R, new THREE.PlaneGeometry(4.6, 2.6), wallG, 0, 1.3, -3.599); add(R, new THREE.PlaneGeometry(2.6, 2.6), wallB, -1.0, F1 + 1.3, -3.599); add(R, new THREE.PlaneGeometry(2.0, 2.6), wallL, 1.3, F1 + 1.3, -3.599);
  [-1, 1].forEach((d) => { add(R, new THREE.BoxGeometry(0.2, F2 + 0.1, 3.8), sect, d * 2.4, (F2 + 0.1) / 2, -1.8); add(R, new THREE.PlaneGeometry(3.6, F2), d < 0 ? wallB : wallL, d * 2.299, F2 / 2, -1.8).rotation.y = -d * PI / 2; });
  add(R, new THREE.PlaneGeometry(3.6, 2.6), wallG, -2.29, 1.3, -1.8).rotation.y = PI / 2;
  // first-floor partition between bedroom (left) and landing (right), door gap near the front
  add(R, new THREE.BoxGeometry(0.12, 2.6, 2.75), sect, 0.3, F1 + 1.3, -2.225); add(R, new THREE.BoxGeometry(0.12, 0.5, 0.85), sect, 0.3, F1 + 2.35, -0.425);
  // loft: pitched roof (gable) + walls
  const sh = new THREE.Shape(); sh.moveTo(-2.5, 0); sh.lineTo(0, 2.7); sh.lineTo(2.5, 0); sh.lineTo(2.2, 0); sh.lineTo(0, 2.4); sh.lineTo(-2.2, 0); sh.lineTo(-2.5, 0);
  const gbl = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3.8, bevelEnabled: false }), sect); gbl.position.set(0, F2, -3.7); R.add(gbl);
  const sh2 = new THREE.Shape(); sh2.moveTo(-2.2, 0); sh2.lineTo(0, 2.4); sh2.lineTo(2.2, 0); add(R, new THREE.ShapeGeometry(sh2), wallA, 0, F2, -3.59);
  const tiles = mat(0x3b3f4a, { roughness: 0.9 }); [-1, 1].forEach((d) => { const p = add(R, new THREE.BoxGeometry(3.75, 0.08, 4.0), tiles, d * 1.25, F2 + 1.38, -1.8); p.rotation.z = -d * Math.atan2(2.7, 2.5); });
  add(R, new THREE.BoxGeometry(0.4, 1.2, 0.5), ext, 1.2, F2 + 2.6, -2.6);   // chimney
  // windows on the back wall (night view + frame + frost)
  K.frost = [];
  K.glass = []; K.nt = nightTex(); K.dt = dayTex();
  const win = (x, y, w, h) => { K.glass.push(add(R, new THREE.PlaneGeometry(w, h), mat(0xffffff, { map: K.nt, emissive: 0x18244a, emissiveIntensity: 0.5 }), x, y, -3.585));
    const fm = mat(0xf2f2ee); [[0, h / 2, w + 0.1, 0.06], [0, -h / 2, w + 0.16, 0.08], [0, 0, 0.05, h]].forEach(([a, b, ww, hh]) => add(R, new THREE.BoxGeometry(ww, hh === h ? h : hh, 0.05), fm, x + a, y + b, -3.57));
    [-1, 1].forEach((d) => add(R, new THREE.BoxGeometry(0.06, h + 0.1, 0.05), fm, x + d * w / 2, y, -3.57));
    const f = add(R, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: frostTex(), transparent: true, opacity: 0, depthWrite: false }), x, y, -3.58); K.frost.push(f); };
  win(-1.1, 1.5, 1.2, 1.1); win(-1.0, F1 + 1.5, 1.1, 1.1); win(1.4, F1 + 1.55, 0.8, 1.0); win(0, F2 + 1.0, 0.7, 0.7);
  // ---- ground floor: living room ----
  const sofaM = mat(0x46607a, { roughness: 0.9 });
  const ac = new THREE.Group(); ac.position.set(-1.35, 0, -1.9); ac.rotation.y = 0.9; R.add(ac); K.armchair = ac;
  add(ac, rbox(0.8, 0.42, 0.8, 0.08), sofaM, 0, 0.21, 0); add(ac, rbox(0.8, 0.55, 0.18, 0.07), sofaM, 0, 0.62, -0.33); [-1, 1].forEach((d) => add(ac, rbox(0.16, 0.25, 0.8, 0.06), sofaM, d * 0.35, 0.52, 0));
  const tvu = new THREE.Group(); tvu.position.set(1.6, 0, -2.6); tvu.rotation.y = -0.6; R.add(tvu); add(tvu, rbox(1.2, 0.45, 0.4, 0.03), mat(0x5a4636), 0, 0.225, 0);
  add(tvu, rbox(1.0, 0.6, 0.05, 0.02), mat(0x111111, { roughness: 0.3 }), 0, 0.8, 0); K.tvScreen = add(tvu, new THREE.PlaneGeometry(0.92, 0.52), mat(0x000000, { emissive: 0x6fa8ff, emissiveIntensity: 0 }), 0, 0.8, 0.027);
  K.tvL = new THREE.PointLight(0x8fb8ff, 0, 4, 1.5); K.tvL.position.set(0, 0.9, 0.6); tvu.add(K.tvL);
  K.rad = add(R, rbox(1.0, 0.5, 0.08, 0.02), mat(0xf0f0f0, { emissive: 0xff7a30, emissiveIntensity: 0 }), -1.1, 0.5, -3.5); K.radFirst = add(R, rbox(0.8, 0.45, 0.08, 0.02), mat(0xf0f0f0, { emissive: 0xff7a30, emissiveIntensity: 0 }), -1.0, F1 + 0.55, -3.5);
  add(R, new THREE.CylinderGeometry(0.5, 0.5, 0.01, 30), mat(0xb7553a, { roughness: 1 }), -0.2, 0.01, -1.6);   // rug
  K.lampG = Lamp(R, -2.0, 0.9, -3.1); add(R, new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8), mat(0x555555), -2.0, 0.45, -3.1); add(R, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 16), mat(0x3a3a3a), -2.0, 0.015, -3.1);
  // ---- first floor: bedroom (left) ----
  const bed = Bed(R, -1.25, -1.85, 2.0, 1.5); K.bed = bed;
  bed.position.y = F1; K.pil = [Pillow(R, -2.05, F1 + 0.62, -2.2), Pillow(R, -2.05, F1 + 0.62, -1.5)];
  add(R, rbox(0.4, 0.5, 0.4, 0.03), mat(0x6b4a32), -2.05, F1 + 0.25, -0.75); K.bedLamp = Lamp(R, -2.05, F1 + 0.5, -0.75);
  add(R, rbox(0.9, 1.8, 0.5, 0.03), mat(0xcdbfa8), -1.6, F1 + 0.9, -3.3);   // wardrobe
  // ---- first floor: landing (right) ----
  add(R, new THREE.BoxGeometry(1.0, 0.06, 1.0), dark, 1.75, F1 - 0.03, -3.05);   // stairwell opening (dark)
  const rail = mat(0xf4f1ea); add(R, new THREE.BoxGeometry(0.05, 0.9, 0.05), rail, 1.22, F1 + 0.45, -2.5); add(R, new THREE.BoxGeometry(1.1, 0.05, 0.06), rail, 1.75, F1 + 0.9, -2.5);
  for (let k = 0; k < 9; k++) add(R, new THREE.BoxGeometry(0.025, 0.85, 0.025), rail, 1.27 + k * 0.11, F1 + 0.43, -2.5);
  K.basket = new THREE.Group(); K.basket.position.set(1.95, F1, -0.7); R.add(K.basket); add(K.basket, new THREE.CylinderGeometry(0.24, 0.2, 0.42, 16, 1, true), mat(0xd8c49a, { side: THREE.DoubleSide, roughness: 1 }), 0, 0.21, 0);
  [0x4a8fd0, 0xe8e0d0, 0xd9604a].forEach((c, k) => add(K.basket, new THREE.SphereGeometry(0.14, 10, 8), mat(c, { roughness: 1 }), -0.06 + 0.06 * k, 0.4, 0.03 * k).scale.set(1, 0.5, 1));
  K.nightL = new THREE.PointLight(0xffc98a, 0.5, 3.2, 1.6); K.nightL.position.set(2.15, F1 + 0.3, -1.0); R.add(K.nightL); add(R, new THREE.SphereGeometry(0.03, 10, 8), mat(0xffd9a0, { emissive: 0xffc070, emissiveIntensity: 1 }), 2.27, F1 + 0.3, -1.0);
  add(R, rbox(0.03, 0.4, 0.3, 0.01), mat(0x7a5a3a), 2.28, F1 + 1.55, -1.9);   // picture
  K.landL = new THREE.PointLight(0xffe0b0, 0, 4, 1.5); K.landL.position.set(1.2, F1 + 2.3, -1.4); R.add(K.landL);
  // ---- loft: grandad's room ----
  const lb = Bed(R, -0.2, -2.3, 1.9, 0.95); lb.position.y = F2; K.loftPil = Pillow(R, -1.08, F2 + 0.6, -2.3); K.loftLamp = Lamp(R, 1.1, F2 + 0.6, -2.9);
  add(R, rbox(0.5, 0.6, 0.4, 0.03), mat(0x6b4a32), 1.1, F2 + 0.3, -2.9);
  // sky: moon + stars
  K.moon = add(R, new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf4f1dc }), -9, 16, -40);
  const st = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 160); st.frustumCulled = false; const o = new THREE.Object3D();
  for (let k = 0; k < 160; k++) { o.position.set((hash(k, 1) - 0.5) * 90, 8 + 30 * hash(k, 2), -45 - 10 * hash(k, 3)); o.scale.setScalar(0.5 + hash(k, 4)); o.updateMatrix(); st.setMatrixAt(k, o.matrix); } R.add(st);
}
// ================= setup =================
const LIE = new THREE.Matrix4().makeBasis(v3(0, 0, -1), v3(-1, 0, 0), v3(0, 1, 0)), LIEQ = new THREE.Quaternion().setFromRotationMatrix(LIE);
export function setup(L) {
  L.caption = () => {};   // render.py paints the captions
  LL = L; L.sky('#070c24', '#1f2d5c', 40, 140); L.camera.far = 200; L.camera.near = 0.01; L.camera.updateProjectionMatrix();
  K.hemi = new THREE.HemisphereLight(0x7f95d8, 0x2a2a3a, 0.75); L.scene.add(K.hemi);
  K.moonL = new THREE.DirectionalLight(0xa9bfff, 0.9); K.moonL.position.set(-6, 10, 8); K.moonL.castShadow = true; K.moonL.shadow.mapSize.set(2048, 2048);
  Object.assign(K.moonL.shadow.camera, { left: -7, right: 7, top: 10, bottom: -2, near: 1, far: 40 }); K.moonL.shadow.bias = -0.0005; K.moonL.shadow.normalBias = 0.02; L.scene.add(K.moonL);
  K.sun = new THREE.DirectionalLight(0xffe2b8, 0); K.sun.position.set(3, 6, 6); L.scene.add(K.sun);
  K.red = new THREE.PointLight(0xff2a1a, 0, 5, 1.4); K.red.position.copy(ALARM).add(v3(0, -0.15, 0)); L.scene.add(K.red);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildHouse(R);
  K.al = Alarm(R); K.al.g.position.copy(ALARM);
  K.cover = Alarm(R); K.cover.g.children[0].visible = false; K.cover.g.visible = false;     // a loose copy of the cover for the hook
  K.chair = new THREE.Group(); R.add(K.chair); Chair(K.chair);
  K.M = new Rider(R, 4301, { style: 0, skin: 0xe8b894, top: 0x2f6fb8, bot: 0x3a3a3a, hair: 0x6b4426, short: true, shoe: 0x27313f });     // dad: blue T-shirt, grey joggers, socks
  K.W = new Rider(R, 4313, { style: 2, skin: 0x7a4b30, top: 0xf2b633, bot: 0x6a4fb0, hair: 0x111111, short: false, shoe: 0xeeeeee });     // mum: yellow pyjama top
  K.G = new Rider(R, 4327, { style: 3, skin: 0xd9a07a, top: 0x6a4fb0, bot: 0x4a4f58, hair: 0xdddddd, short: false, shoe: 0x5a3a2a });     // grandad: purple dressing gown, grey curls
  K.paper = add(K.M.ar[0].h, new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), mat(0xe8e4d8, { roughness: 0.9 }), 0, -0.2, 0.02);
  K.mug = add(K.W.ar[0].h, new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), mat(0xd94a3a), 0, -0.08, 0.05);
  K.book = add(K.W.ar[0].h, new THREE.BoxGeometry(0.2, 0.02, 0.15), mat(0x2f6f5b), 0.08, -0.09, 0.05);
  K.batt = add(K.M.ar[1].h, new THREE.BoxGeometry(0.03, 0.05, 0.02), mat(0x2a2a2a, { metalness: 0.3 }), 0, -0.08, 0.02);
  K.ladder = new THREE.Group(); R.add(K.ladder); const lm = mat(0x9aa3ad, { metalness: 0.5, roughness: 0.4 });
  [-1, 1].forEach((d) => { const s = add(K.ladder, new THREE.BoxGeometry(0.04, 0.95, 0.04), lm, d * 0.22, 0.47, 0.1); s.rotation.x = -0.12; const b = add(K.ladder, new THREE.BoxGeometry(0.04, 0.95, 0.04), lm, d * 0.22, 0.47, -0.2); b.rotation.x = 0.12; });
  [0.3, 0.6].forEach((y) => add(K.ladder, new THREE.BoxGeometry(0.48, 0.03, 0.16), lm, 0, y, 0.08 - y * 0.1)); add(K.ladder, new THREE.BoxGeometry(0.5, 0.04, 0.32), lm, 0, 0.93, -0.05);
  K.duvD = Duvet(R, 1.55, 1.45, 0x3f9b6c); K.duvG = Duvet(R, 1.45, 0.9, 0xd94a3a);
}
// ================= poses =================
function lie(r, x, y, z, t, turn = 0, sleep = 1) {   // lying on the back, head towards -x, feet at (x)
  act(r, { t, pitch: -0.1 }); r.r.quaternion.copy(LIEQ); r.r.rotateY(turn * 0.5); r.r.position.set(x, y, z);
  r.ar.forEach((a) => { a.s.rotation.set(0.05, 0, a.d * 0.12); a.e.rotation.set(-0.15, 0, 0); });
  if (sleep) r.lid.forEach((l) => { l.scale.y = 1.9; l.position.y = 0.109; });
}
function sitBed(r, x, y, z, t, o = {}) {   // sitting up in bed, legs towards +x, back to the headboard
  r.r.quaternion.identity(); r.r.rotation.set(0, PI / 2, 0); r.r.position.set(x, y, z); r.ride({ t, look: o.look ?? 0, fear: o.fear ?? 0 });
  if (o.read) r.ar.forEach((a) => { a.s.rotation.set(-0.9, 0, a.d * 0.25); a.e.rotation.set(-1.2, 0, 0); });
  if (o.smile) r.smile(o.smile);
}
function duvets(T, mode) {   // place the duvets over whoever is in bed
  K.duvD.visible = true; K.duvD.position.set(-1.05, F1 + 0.76, -1.85); K.duvD.rotation.set(0, 0, 0.02 * nz(T, 1));
  K.duvG.visible = mode !== 'noG'; K.duvG.position.set(-0.05, F2 + 0.74, -2.3);
}
function reset() { [K.M, K.W, K.G].forEach((r) => { r.r.visible = true; r.r.quaternion.identity(); }); K.paper.visible = K.mug.visible = K.book.visible = K.batt.visible = false; K.ladder.visible = false; K.chair.visible = false; K.cover.g.visible = false;
  K.al.cov.visible = true; K.al.led.material.emissiveIntensity = 0; K.red.intensity = 0; K.sun.intensity = 0; K.moonL.intensity = 0.9; K.hemi.intensity = 0.75; K.hemi.color.set(0x7f95d8);
  K.lampG.set(0); K.bedLamp.set(0); K.loftLamp.set(0); K.landL.intensity = 0; K.nightL.intensity = 0.5; K.tvL.intensity = 0; K.tvScreen.material.emissiveIntensity = 0; K.rad.material.emissiveIntensity = 0; K.radFirst.material.emissiveIntensity = 0;
  K.frost.forEach((f) => (f.material.opacity = 0)); K.frostGround.material.opacity = 0; K.moon.visible = true; K.glass.forEach((g) => { g.material.map = K.nt; g.material.emissive.set(0x18244a); }); L_bg('#070c24', '#1f2d5c'); }
let _bgk = ''; function L_bg(a, b) { if (_bgk !== a + b) { LL.sky(a, b, 40, 140); _bgk = a + b; } }
const cam = (L, E, T0, fov, T, amp = 1) => { const j = v3(0.01 * nz(T * 1.1, 1), 0.008 * nz(T * 1.3, 2), 0.008 * nz(T * 0.9, 3)).multiplyScalar(amp); L.look(E.clone().add(j), T0.clone().add(j.multiplyScalar(0.6)), fov); };
function chirpAt(T, list) { let k = 0; list.forEach((c) => { const a = T - c; if (a >= 0 && a < 0.5) k = Math.max(k, Math.exp(-a * 7)); }); return k; }
// ================= the film =================
function shot(L, T) {
  reset(); let ov = null;
  const CH = [0.0, 2.55, 4.35], ch = chirpAt(T, CH);
  if (T < 5.4) {   // ---------- the hook: 3 a.m., everyone moving ----------
    K.nightL.intensity = 1.1; K.al.led.material.emissiveIntensity = 3 * ch; K.red.intensity = 5 * ch; K.hemi.intensity = 0.9; K.landL.intensity = 0.35; duvets(T, 'noG');
    const M = K.M, C = K.chair; C.visible = true; K.paper.visible = true;
    // chair under the alarm; it wobbles (hit + grandad's bump)
    const wob = 0.11 * Math.sin(T * 11) * Math.exp(-T * 1.2) * seg(T, 0.2, 0.35) + 0.13 * Math.sin((T - 4.55) * 12) * Math.exp(-Math.max(0, T - 4.55) * 2) * seg(T, 4.5, 4.6);
    C.position.set(ALARM.x - 0.05, F1, ALARM.z + 0.2); C.rotation.set(0, 0.3, wob); C.updateMatrixWorld(true);
    const re = seg(T, 0.26, 0.42) * (1 - 0.6 * seg(T, 1.2, 2.0)) + 0.9 * seg(T, 4.55, 4.7);
    M.r.position.copy(C.localToWorld(v3(0, 0.48, 0))); M.r.rotation.set(0, T < 4.0 ? 0.45 : -0.25, wob * 1.2);
    const sw = Math.sin(T * 14);   // swatting
    act(M, { t: T, react: 0, fear: Math.max(0.35, re), pitch: -0.28 + 0.3 * re, look: 0.0 });
    M.ar[0].s.rotation.set(-2.6 + 0.35 * sw * (1 - seg(T, 0.3, 0.5)) + 0.5 * re, 0, -0.25 - 0.3 * re); M.ar[0].e.rotation.set(-0.5 - 0.2 * sw, 0, 0);
    M.ar[1].s.rotation.set(lerp(-0.2, -1.8, re) + 0.3 * nz(T * 5, 2), 0, 0.5 + 0.2 * re); M.ar[1].e.rotation.set(-0.6 - 0.6 * re, 0, 0);
    M.nk.rotation.x += -0.35 * seg(T, 0.26, 0.34) * (1 - seg(T, 0.6, 1.2));   // head snaps back when the cover hits
    K.paper.visible = T < 4.65; K.paper.rotation.set(0.3, 0, 0);
    // the loose cover: popped off just before frame 0, drops onto his forehead at 0.27 s, then falls to the floor
    const hd = wp(M.hd, 0, 0.17, 0.08);
    if (T < 2.4) { K.al.cov.visible = false; K.cover.g.visible = true; const u = clamp(T / 0.27);
      let P = ALARM.clone().add(v3(0, -0.06, 0)).lerp(hd, u); if (T > 0.27) { const a = T - 0.27; P = hd.clone().add(v3(0.35 * a, 0.8 * a - 4.9 * a * a, 0.25 * a)); if (P.y < F1 + 0.03) P.y = F1 + 0.03; }
      K.cover.g.position.copy(P); K.cover.g.rotation.set(T * 9, T * 4, T * 6); }
    else K.al.cov.visible = false;
    if (T < 2.4) {   // H1: medium shot from the landing floor, looking up at him and the alarm
      K.W.r.visible = K.G.r.visible = false;
      cam(L, v3(ALARM.x + 0.75, F1 + 1.8, ALARM.z + 2.2), v3(ALARM.x - 0.05, F1 + 1.95, ALARM.z + 0.1), 50, T, 1.6);
      ov = (L) => { const S = proj(ALARM); rings(L, S[0], S[1], T, CH); const Hs = proj(hd); if (T > 0.25 && T < 0.6) impact(L, Hs[0], Hs[1], T - 0.27); };
      return ov; }
    if (T < 4.0) {   // H2: the bedroom: she sits up and yanks the pillow over her head; red pulses through the door
      const t2 = T - 2.4, W = K.W, u = seg(t2, 0.1, 0.35); K.hemi.intensity = 0.95; K.nightL.intensity = 0.9; sitBed(W, -1.95, F1 + 0.62, -2.15, T, { fear: 0.9, look: 0.3 * (1 - u) });
      W.sp.rotation.x = -0.35 + 0.5 * u; W.ar.forEach((a) => { a.s.rotation.set(lerp(-0.4, -2.75, u) + 0.15 * nz(T * 6, a.d), 0, a.d * lerp(0.2, 0.5, u)); a.e.rotation.set(lerp(-0.6, -1.9, u), 0, 0); });
      K.pil[0].position.copy(wp(W.hd, 0, 0.17 * u + 0.02, -0.02 * u)); if (u < 0.05) K.pil[0].position.set(-2.05, F1 + 0.62, -2.2); K.pil[0].rotation.set(0, 0, 0.6 * u);
      lie(K.M, -0.35, F1 + 0.68, -1.5, T, 0, 0); K.M.r.visible = false; K.G.r.visible = false; K.red.intensity = 9 * ch; K.red.position.set(0.0, F1 + 1.6, -0.5);
      cam(L, v3(-0.75, F1 + 1.5, 0.2), v3(-1.85, F1 + 1.15, -2.1), 50, T, 1.5);
      ov = (L) => { if (ch > 0.05) { L.ctx.fillStyle = `rgba(255,40,20,${0.18 * ch})`; L.ctx.fillRect(0, 0, 1080, 1920); } };
      K.pil[0].updateMatrixWorld(); return ov; }
    // H3: grandad comes up the stairs, bumps the chair; dad flails, the paper drops
    const t3 = T - 4.0, G = K.G; G.r.position.set(2.05 - 0.55 * seg(t3, 0.0, 0.6), F1, -2.05 + 0.5 * seg(t3, 0.0, 0.6)); G.r.rotation.set(0, -0.85, 0);
    act(G, { t: T, walk: T * 7, walkAmt: 1 - seg(t3, 0.5, 0.65), react: seg(t3, 0.58, 0.75), fear: 0.6, look: 0.2 });
    K.W.r.visible = false; K.red.intensity = 6 * ch;
    const pp = wp(M.ar[0].h, 0, -0.2, 0); if (T > 4.65) { K.paper.visible = true; }
    cam(L, v3(-0.05, F1 + 1.5, 1.6), v3(1.35, F1 + 1.25, -1.35), 54, T, 1.8);
    ov = (L) => { const S = proj(ALARM); rings(L, S[0], S[1], T, CH); };
    return ov; }
  if (T < 5.55) { L.look(v3(0, -50, 0), v3(0, -60, 0), 40); return (L) => { L.ctx.fillStyle = '#000'; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  if (T < DROP) {   // calm: the alarm on the ceiling, dark, LED ticking
    K.nightL.intensity = 0.9; K.hemi.intensity = 1.1; K.landL.intensity = 0.25; K.al.cov.visible = true; K.al.led.material.emissive.set(0x30ff60); K.al.led.material.emissiveIntensity = ((T * 1.2) % 1 < 0.08) ? 2 : 0; duvets(T, 'noG'); lie(K.M, -0.35, F1 + 0.68, -1.5, T); lie(K.W, -0.35, F1 + 0.68, -2.2, T + 2); K.G.r.visible = false;
    const u = (T - 5.55) / 1.25; cam(L, v3(ALARM.x + 0.25, F1 + 1.55 + 0.1 * u, ALARM.z + 0.7), ALARM.clone().add(v3(0, -0.02, 0)), 34 - 3 * u, T, 0.3); return null; }
  K.al.led.material.emissive.set(0xff2010);
  if (T < DROP2) {   // ---------- ONE UNBROKEN SHOT: the night as a time-lapse ----------
    const m = clockMin(T);   // minutes after 22:00
    const on = (a, b) => (m >= a && m < b ? 1 : 0);
    const cool = clamp((m - 120) / 170);   // 0 at midnight -> 1 at 02:50
    const dip = seg(T, DIP0, DIP0 + 1.2);
    K.lampG.set(on(0, 80)); K.tvScreen.material.emissiveIntensity = on(0, 85) * (0.8 + 0.3 * nz(T * 9, 3)); K.tvL.intensity = on(0, 85) * (1.2 + 0.6 * nz(T * 9, 3));
    K.loftLamp.set(on(86, 110)); K.bedLamp.set(on(0, 104)); K.landL.intensity = on(0, 75) * 1.6; K.nightL.intensity = 0.55 * (1 - 0.5 * dip);
    const heat = 1 - clamp((m - 120) / 14); K.rad.material.emissiveIntensity = 0.55 * heat; K.radFirst.material.emissiveIntensity = 0.55 * heat;
    K.frost.forEach((f, k) => (f.material.opacity = 0.9 * clamp(cool * 1.2 - 0.1 * k))); K.frostGround.material.opacity = 0.55 * cool;
    K.moonL.intensity = 0.9 * (1 - 0.75 * dip); K.hemi.intensity = lerp(0.75, 0.55, cool) * (1 - 0.7 * dip); K.hemi.color.setRGB(lerp(0.5, 0.42, cool), lerp(0.58, 0.55, cool), lerp(0.85, 0.98, cool));
    K.moon.position.set(-9 + 14 * (m - 58) / 242, 16 + 3 * Math.sin((m - 58) / 242 * PI), -40);
    // people: grandad in the armchair until 23:25, then the loft bed; dad crosses the landing until 23:20, then in bed; mum reads until 23:44
    const G = K.G, M = K.M, W = K.W; duvets(T, m < 86 ? 'noG' : '');
    if (m < 85) { G.r.position.set(-1.35, 0.44, -1.9); G.r.rotation.set(0, 0.9, 0); G.ride({ t: T * 3, look: 0.3 }); G.lid.forEach((l) => (l.scale.y = m > 70 ? 1.9 : 1)); }
    else lie(G, -0.05 + 0.8, F2 + 0.66, -2.3, T, 0.35 * Math.sin(m / 23) * (m > 150 ? 1 : 0));
    if (m < 80) { const u = clamp((m - 58) / 22); M.r.position.set(lerp(2.0, 0.6, u), F1, lerp(-1.4, -0.6, u)); M.r.rotation.set(0, -PI / 2 - 0.3, 0); act(M, { t: T * 3, walk: m * 1.3, smile: 0.2 }); K.mug.visible = false; }
    else lie(M, -0.35, F1 + 0.68, -1.5, T, m > 160 ? 0.6 * Math.sin(m / 17) : 0);
    if (m < 104) { sitBed(W, -1.95, F1 + 0.62, -2.2, T * 3, { read: true, look: 0.1 }); K.book.visible = true; W.nk.rotation.x = 0.35; }
    else lie(W, -0.35, F1 + 0.68, -2.2, T + 3, m > 140 ? -0.6 * Math.sin(m / 21 + 1) : 0);
    // the camera: one continuous move from the whole house to the landing ceiling (no cuts)
    const u = ease(clamp((T - DROP) / (DIP0 - DROP))), w = ease(clamp((T - DIP0) / (DROP2 - DIP0)));
    const E0 = v3(0.6, 3.9, 14.5), T0 = v3(0, 4.0, -1.8), E1 = v3(1.05, F1 + 1.25, 0.85), T1 = ALARM.clone().add(v3(-0.05, -0.55, -0.4)), E2 = v3(1.15, F1 + 1.75, -0.35), T2 = ALARM.clone();
    const E = E0.clone().lerp(E1, u).lerp(E2, w), Tt = T0.clone().lerp(T1, u).lerp(T2, w);
    E.y += 1.2 * Math.sin(u * PI) * 0.6;
    cam(L, E, Tt, lerp(40, 46, u) - 8 * w, T, 0.25);
    K.al.led.material.emissive.set(0x30ff60); K.al.led.material.emissiveIntensity = ((T * 1.2) % 1 < 0.08) ? 2.5 : 0;
    ov = (L) => { if (dip > 0) { L.ctx.fillStyle = `rgba(0,0,8,${0.62 * dip})`; L.ctx.fillRect(0, 0, 1080, 1920); }
      const S = proj(ALARM); if ((T * 1.2) % 1 < 0.08 && T > DIP0) { const g = L.ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], 60); g.addColorStop(0, 'rgba(80,255,120,0.7)'); g.addColorStop(1, 'rgba(80,255,120,0)'); L.ctx.fillStyle = g; L.ctx.fillRect(S[0] - 60, S[1] - 60, 120, 120); } };
    return ov; }
  if (T < 41.0) {   // ---------- DROP 2: the chirp ----------
    duvets(T, ''); lie(K.G, 0.75, F2 + 0.66, -2.3, T, 0.3); K.hemi.intensity = 0.7; K.moonL.intensity = 0.4; K.frost.forEach((f) => (f.material.opacity = 0.9)); K.frostGround.material.opacity = 0.55; K.nightL.intensity = 0.35;
    const CH2 = [DROP2, 40.55], c2 = chirpAt(T, CH2); K.al.led.material.emissiveIntensity = 4 * c2; K.red.intensity = 6 * c2;
    if (T < 39.8) { lie(K.M, -0.35, F1 + 0.68, -1.5, T); lie(K.W, -0.35, F1 + 0.68, -2.2, T + 2);
      const u = (T - DROP2) / 1.3; cam(L, v3(ALARM.x + 0.05, F1 + 2.18 - 0.03 * u, ALARM.z + 0.32), ALARM.clone().add(v3(0, 0.0, -0.02)), 40 - 4 * u, T, 0.5);
      ov = (L) => { const S = proj(ALARM.clone().add(v3(0.04, -0.047, 0.015))); rings(L, S[0], S[1], T, CH2, 1.6); };
      return ov; }
    // his eyes snap open
    const M = K.M; lie(M, -0.35, F1 + 0.68, -1.5, T, 0, 0); const o = seg(T, 39.95, 40.1); M.lid.forEach((l) => { l.scale.y = lerp(1.9, 0.6, o); l.position.y = 0.113; }); M.brow.forEach((b) => (b.position.y = 0.14 + 0.016 * o));
    lie(K.W, -0.35, F1 + 0.68, -2.2, T + 2); const hd = wp(M.hd, 0, 0.1, 0);
    cam(L, hd.clone().add(v3(0.55, 0.75, 0.45)), hd.clone().add(v3(0.0, 0, 0)), 34, T, 0.6);
    return (L) => { if (c2 > 0.05) { L.ctx.fillStyle = `rgba(255,40,20,${0.2 * c2})`; L.ctx.fillRect(0, 0, 1080, 1920); } }; }
  // ---------- MORNING: battery swapped + test, then the question background ----------
  L_bg('#8fc2ff', '#fde2b8'); K.sun.intensity = 1.6; K.moonL.intensity = 0; K.hemi.intensity = 1.2; K.hemi.color.set(0xfff0dd); K.nightL.intensity = 0; K.landL.intensity = 0.8; K.moon.visible = false; K.glass.forEach((g) => { g.material.map = K.dt; g.material.emissive.set(0x8fb0d0); });
  duvets(T, ''); K.duvD.position.y = F1 + 0.62; K.G.r.visible = false;
  const M = K.M; K.ladder.visible = true; K.ladder.position.set(ALARM.x - 0.02, F1, ALARM.z + 0.12); K.ladder.rotation.set(0, 0.25, 0);
  M.r.position.set(ALARM.x - 0.02, F1 + 0.62, ALARM.z + 0.2); M.r.rotation.set(0, -0.35, 0);
  const tt = T - MORN, put = seg(T, 58.9, 59.35), test = seg(T, 60.2, 60.4) * (1 - seg(T, 60.9, 61.2));
  act(M, { t: T, pitch: -0.42, look: 0, smile: 0.2 + 0.6 * seg(T, 60.5, 60.9) });
  const yawn = seg(T, 55.3, 55.7) * (1 - seg(T, 56.6, 57.0)); M.mo.scale.y += 1.4 * yawn; M.lid.forEach((l) => (l.scale.y = 1 + 0.6 * yawn));
  M.ar[0].s.rotation.set(-2.75 + 0.05 * Math.sin(T * 3), 0, -0.1); M.ar[0].e.rotation.set(-0.35, 0, 0);
  M.ar[1].s.rotation.set(lerp(-1.0, -2.7, seg(T, 58.3, 58.9)), 0, 0.2); M.ar[1].e.rotation.set(-0.6, 0, 0); K.batt.visible = T < 59.2;
  if (T > 60.1 && T < 60.9) { M.ar[0].s.rotation.set(-2.9, 0, 0.05); M.ar[0].e.rotation.set(-0.15, 0, 0); }
  K.al.cov.visible = T < 57.9 || T > 59.5; K.al.cov.position.y = -0.0; K.al.led.material.emissiveIntensity = 3 * test;
  const W = K.W; K.mug.visible = true; W.r.position.set(lerp(0.6, 1.75, seg(T, 55.0, 58.5)), F1, -2.15); W.r.rotation.set(0, PI / 2 - 0.2, 0); act(W, { t: T, walk: T * 6, walkAmt: 1 - seg(T, 58.2, 58.6), smile: 0.7, look: -0.9 * seg(T, 58.4, 58.9), hold: [[-0.9, 0.1, -1.4], null] });
  cam(L, v3(ALARM.x - 0.85, F1 + 1.55, ALARM.z + 2.4), v3(ALARM.x - 0.05, F1 + 1.85, ALARM.z - 0.1), 48, T, 0.6);
  ov = (L) => { if (test > 0.05) { const S = proj(ALARM); rings(L, S[0], S[1], T, [60.25], 1.0); } };
  return ov;
}
// ================= overlay helpers =================
function rings(L, x, y, T, list, s = 1) { const c = L.ctx; list.forEach((t0) => { const a = T - t0; if (a < 0 || a > 0.6) return; c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, 90 * s); g.addColorStop(0, `rgba(255,60,40,${0.8 * (1 - a / 0.6)})`); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 90 * s, 0, PI * 2); c.fill();
  for (let k = 0; k < 3; k++) { const u = a / 0.6 - k * 0.15; if (u < 0 || u > 1) continue; c.strokeStyle = `rgba(255,80,60,${1 - u})`; c.lineWidth = 8 * (1 - u) + 2; c.beginPath(); c.arc(x, y, (40 + 260 * u) * s, 0, PI * 2); c.stroke(); } c.restore(); }); }
function impact(L, x, y, u) { if (u < 0 || u > 0.35) return; const c = L.ctx, k = 1 - u / 0.35, R = 70 * (0.6 + 0.8 * ease(u / 0.12)); c.save(); c.strokeStyle = `rgba(255,236,150,${k})`; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + 0.3, e = i % 2 ? 1 : 0.7; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
