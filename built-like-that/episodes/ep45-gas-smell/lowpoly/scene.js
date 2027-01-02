// ep45 Why does gas smell like rotten eggs? CCTV + GAS VISION (WILDCARD). Renders ONLY the 3D shots (no captions, no HUD text):
// hook 0-3.2 (H1 a birthday party: he lights the hob and a WHOOMPH of gas flame knocks him back into her tray, glasses fly / H2 wide: the glow swells out of the
// kitchen, everyone ducks), black 3.2-3.35, calm daylight hob knobs 3.35-6.0; DROP 6.0: CCTV CAM 1 KITCHEN in false-colour GAS VISION: she puts her shopping bag down,
// it knocks a hob knob (7.85), green gas pours out; CAM 2 LOUNGE she sits with headphones while the cloud spreads along the ceiling; CAM 1 wide full cloud;
// CAM 2 she walks to the light switch and her hand reaches (cut at 19.6). Blueprints 20-42 are render.py. REPLAY 42-56 with the stink (yellow cloud): she smells it at 1 %,
// opens the window, walks past the switch, turns the knob off, leaves; the cloud drains out. 56-64 empty airing lounge behind the question.
// Set: an invented flat (no brands). People: engine/beat/rider.js. The gas is drawn in the overlay from 3D particle paths (proj) so both cameras agree.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
import { Rider, act, mat, add, rbox, tex, nz, hash } from '/engine/beat/rider.js';
const VO = await loadBeat('/episodes/ep45-gas-smell/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
let K = {}, LL = null;
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
const wp = (o, x = 0, y = 0, z = 0) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld); };
const TOP = 0.92, CEIL = 2.6, BZ = -2.5, HOB = v3(-1.9, TOP + 0.03, -2.2), KNOB = v3(-1.75, 0.84, -1.885), SWITCH = v3(3.47, 1.2, -0.35), LWIN = 2.45;
// gas in the air (%) : the same tables drive the meter in render.py
const G1 = [[7.85, 0], [12, 1.2], [15.2, 3.0], [18.0, 4.8], [19.9, 5.4]], G2 = [[42.85, 0], [43.9, 1.0], [47.0, 1.6], [49.5, 1.9], [51.9, 1.5], [54.0, 0.7], [56.5, 0.15], [64, 0.0]];
const tab = (A, T) => { if (T <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (T <= A[i][0]) { const u = (T - A[i - 1][0]) / (A[i][0] - A[i - 1][0]); return lerp(A[i - 1][1], A[i][1], u); } return A[A.length - 1][1]; };
export const gas = (T) => (T < 20 ? tab(G1, T) : T >= 42 ? tab(G2, T) : 0);
// ================= textures =================
function floorTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#b98a5a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 8; k++) { c.fillStyle = `rgba(${90 + 30 * hash(k, 1)},${60 + 20 * hash(k, 2)},35,0.18)`; c.fillRect(0, k * 32, w, 31); c.fillStyle = 'rgba(60,40,20,0.5)'; c.fillRect(0, k * 32 + 31, w, 1); c.fillRect(((k * 97) % 256), k * 32, 1, 32); }
  for (let k = 0; k < 60; k++) { c.strokeStyle = `rgba(100,65,35,${0.1 + 0.12 * hash(k, 3)})`; c.beginPath(); const y = hash(k, 4) * h; c.moveTo(0, y); c.bezierCurveTo(80, y + 3, 160, y - 3, w, y + 2); c.stroke(); } }); }
function tileTex() { return tex(256, 128, (c, w, h) => { c.fillStyle = '#dfe7ea'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let k = -1; k < 5; k++) { const x = k * 64 + (r % 2) * 32; c.fillStyle = `rgb(${236 - 8 * hash(r, k)},${242 - 6 * hash(k, r)},245)`; c.fillRect(x + 2, r * 32 + 2, 60, 28); } }); }
function artTex(seed) { return tex(128, 160, (c, w, h) => { c.fillStyle = '#f4efe4'; c.fillRect(0, 0, w, h); const cols = ['#e2725b', '#3b8ea5', '#f2c14e', '#5b8c5a', '#8e6bbf'];
  for (let k = 0; k < 5; k++) { c.fillStyle = cols[(k + seed) % 5]; c.beginPath(); c.arc(20 + 90 * hash(k, seed), 20 + 120 * hash(seed, k), 14 + 24 * hash(k, seed + 3), 0, 7); c.fill(); } c.strokeStyle = '#333'; c.lineWidth = 8; c.strokeRect(0, 0, w, h); }); }
function skyTex(night) { return tex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); if (night) { g.addColorStop(0, '#0b1433'); g.addColorStop(1, '#2a2f5a'); } else { g.addColorStop(0, '#8cc8ff'); g.addColorStop(1, '#e3f1ff'); }
  c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = night ? '#1a1f3a' : '#9bb3c4'; for (let k = 0; k < 6; k++) c.fillRect(k * 22, 150 + 50 * hash(k, 2), 18, 120); if (night) { c.fillStyle = '#ffd98a'; for (let k = 0; k < 14; k++) c.fillRect(4 + 22 * (k % 6) + 4 * hash(k, 1), 170 + 14 * Math.floor(k / 6) + 30 * hash(k, 3), 4, 5); } }); }
function phoneTex() { return tex(64, 128, (c, w, h) => { c.fillStyle = '#10141c'; c.fillRect(0, 0, w, h); c.fillStyle = '#3aa0ff'; c.fillRect(6, 10, w - 12, 30); c.fillStyle = '#e8eef5'; for (let k = 0; k < 5; k++) c.fillRect(6, 50 + k * 14, (w - 12) * (0.5 + 0.5 * hash(k, 2)), 6); }); }
// ================= the flat =================
function buildFlat(R) {
  const wall = mat(0xe9e2d6, { roughness: 0.92 }), wallB = mat(0xcfe0dc, { roughness: 0.92 }), white = mat(0xf7f6f2, { roughness: 0.5 }), chrome = mat(0xd8dde2, { metalness: 0.8, roughness: 0.2 }), wood = mat(0xb98a5a, { roughness: 0.6 });
  const ft = floorTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3, 3);
  add(R, new THREE.PlaneGeometry(8, 6), mat(0xffffff, { map: ft, roughness: 0.75 }), 0, 0, 0.5).rotation.x = -PI / 2;
  const ce = add(R, new THREE.PlaneGeometry(8, 6), mat(0xf4f2ee, { roughness: 1, side: THREE.DoubleSide }), 0, CEIL, 0.5); ce.rotation.x = PI / 2; ce.castShadow = false;
  // back wall with two windows (kitchen over the sink, lounge behind the sofa) cut as separate panels
  const bw = (x0, x1, y0, y1, m) => add(R, new THREE.PlaneGeometry(x1 - x0, y1 - y0), m, (x0 + x1) / 2, (y0 + y1) / 2, BZ);
  bw(-3.5, -1.35, 0, CEIL, wall); bw(-0.45, 1.95, 0, CEIL, wall); bw(2.95, 3.5, 0, CEIL, wallB); bw(-1.35, -0.45, 0, 1.3, wall); bw(-1.35, -0.45, 2.2, CEIL, wall); bw(1.95, 2.95, 0, 1.05, wallB); bw(1.95, 2.95, 2.25, CEIL, wallB);
  add(R, new THREE.PlaneGeometry(1.5, CEIL), wallB, 2.2, CEIL / 2, BZ + 0.002).scale.x = 0.5;
  K.skyK = add(R, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: skyTex(false) }), -0.9, 1.75, BZ - 0.3); K.skyL = add(R, new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshBasicMaterial({ map: skyTex(false) }), 2.45, 1.65, BZ - 0.3);
  K.nightK = skyTex(true); K.dayK = K.skyK.material.map;
  [[-0.9, 1.75, 0.9, 0.9], [2.45, 1.65, 1.0, 1.2]].forEach(([x, y, w, h]) => { [[0, h / 2], [0, -h / 2]].forEach(([a, b]) => add(R, new THREE.BoxGeometry(w + 0.1, 0.06, 0.1), white, x + a, y + b, BZ + 0.02)); [-1, 1].forEach((d) => add(R, new THREE.BoxGeometry(0.06, h, 0.1), white, x + d * w / 2, y, BZ + 0.02)); });
  // lounge window sash (slides up in the replay)
  K.sash = new THREE.Group(); K.sash.position.set(LWIN, 1.35, BZ + 0.05); R.add(K.sash); add(K.sash, new THREE.BoxGeometry(1.0, 0.05, 0.05), white, 0, 0.3, 0); add(K.sash, new THREE.BoxGeometry(1.0, 0.05, 0.05), white, 0, -0.3, 0);
  add(K.sash, new THREE.PlaneGeometry(0.95, 0.58), mat(0xcfe8ff, { transparent: true, opacity: 0.25, roughness: 0.05 }), 0, 0, 0);
  add(R, new THREE.PlaneGeometry(6, CEIL), wall, -3.5, CEIL / 2, -0.5).rotation.y = PI / 2;
  const rw = add(R, new THREE.PlaneGeometry(6, CEIL), wallB, 3.5, CEIL / 2, 0.5); rw.rotation.y = -PI / 2;
  // right wall: door + light switch
  add(R, rbox(0.9, 2.05, 0.05, 0.01), mat(0xf2efe8, { roughness: 0.5 }), 3.47, 1.03, 0.55).rotation.y = -PI / 2; add(R, new THREE.SphereGeometry(0.03, 12, 8), chrome, 3.43, 1.0, 0.2);
  [[0, 2.08, 1.0, 0.06], [-0.48, 1.03, 0.06, 2.1], [0.48, 1.03, 0.06, 2.1]].forEach(([dz, y, w, h]) => { const f = add(R, new THREE.BoxGeometry(0.06, h, w), white, 3.47, y, 0.55 + dz); });
  add(R, rbox(0.09, 0.09, 0.02, 0.01), white, SWITCH.x, SWITCH.y, SWITCH.z).rotation.y = -PI / 2; K.rock = add(R, rbox(0.035, 0.05, 0.02, 0.006), mat(0xe8e6e0), SWITCH.x - 0.012, SWITCH.y, SWITCH.z); K.rock.rotation.y = -PI / 2;
  // kitchen run: base units, worktop, hob + knobs, sink + tap, upper cabinets, fridge
  const sage = mat(0x6f8f83, { roughness: 0.55 }), sageD = mat(0x627f74, { roughness: 0.55 });
  for (let i = 0; i < 5; i++) { const x = -3.1 + i * 0.6 + 0.3; add(R, rbox(0.58, 0.82, 0.58, 0.02), i % 2 ? sage : sageD, x, 0.47, BZ + 0.31); add(R, new THREE.BoxGeometry(0.16, 0.018, 0.02), chrome, x, 0.74, BZ + 0.61); }
  add(R, new THREE.BoxGeometry(3.1, 0.06, 0.64), mat(0x2c2f33, { roughness: 0.35 }), -1.55, TOP - 0.03, BZ + 0.32);
  const tt = tileTex(); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(5, 1.2); add(R, new THREE.PlaneGeometry(3.1, 0.38), mat(0xffffff, { map: tt, roughness: 0.3 }), -1.55, TOP + 0.19, BZ + 0.003);
  add(R, rbox(0.6, 0.02, 0.5, 0.02), mat(0x16181b, { roughness: 0.15, metalness: 0.2 }), HOB.x, TOP + 0.005, HOB.z);
  K.burners = [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.12], [0.14, 0.12]].map(([dx, dz]) => { add(R, new THREE.CylinderGeometry(0.06, 0.07, 0.02, 20), mat(0x3a3d42, { metalness: 0.5, roughness: 0.4 }), HOB.x + dx, TOP + 0.02, HOB.z + dz);
    add(R, new THREE.TorusGeometry(0.085, 0.008, 6, 20), mat(0x222428), HOB.x + dx, TOP + 0.035, HOB.z + dz).rotation.x = PI / 2; return v3(HOB.x + dx, TOP + 0.04, HOB.z + dz); });
  K.knobs = [-0.27, -0.09, 0.09, 0.27].map((dx, i) => { const g = new THREE.Group(); g.position.set(HOB.x + dx, 0.84, BZ + 0.615); R.add(g); const k = add(g, new THREE.CylinderGeometry(0.03, 0.034, 0.035, 20), mat(0xe9e9e4, { roughness: 0.35 }), 0, 0, 0.017); k.rotation.x = PI / 2;
    add(g, new THREE.BoxGeometry(0.008, 0.045, 0.008), mat(0x222222), 0, 0.0, 0.037); return g; });
  add(R, new THREE.BoxGeometry(1.2, 0.02, 0.02), chrome, HOB.x, 0.9, BZ + 0.62);
  add(R, rbox(0.55, 0.02, 0.42, 0.02), chrome, -0.9, TOP + 0.005, BZ + 0.3); const tap = add(R, new THREE.TorusGeometry(0.1, 0.012, 8, 20, PI), chrome, -0.9, TOP + 0.12, BZ + 0.1); tap.rotation.y = PI / 2;
  for (let i = 0; i < 4; i++) { const x = -3.0 + i * 0.62; if (i === 2) continue; add(R, rbox(0.6, 0.7, 0.34, 0.02), sage, x + 0.25, 2.0, BZ + 0.17); }
  add(R, new THREE.BoxGeometry(0.62, 0.3, 0.42), mat(0x9aa0a6, { metalness: 0.6, roughness: 0.3 }), HOB.x, 2.05, BZ + 0.21);   // hood
  add(R, rbox(0.7, 1.9, 0.66, 0.04), mat(0xeeeeea, { roughness: 0.35 }), -3.1, 0.95, -1.5).rotation.y = PI / 2;
  // kitchen props: kettle, fruit, knife block, plant
  add(R, new THREE.CylinderGeometry(0.08, 0.09, 0.22, 20), mat(0xd8453a, { roughness: 0.3 }), -2.7, TOP + 0.11, BZ + 0.25);
  [[-0.35, 0xf2a02a], [-0.28, 0x7dbf4a], [-0.31, 0xd84a3a]].forEach(([x, c], k) => add(R, new THREE.SphereGeometry(0.045, 12, 10), mat(c), x + 0.06 * k, TOP + 0.05, BZ + 0.35));
  add(R, new THREE.CylinderGeometry(0.07, 0.05, 0.12, 14), mat(0xd87a4a), -0.55, 1.36, BZ + 0.1); for (let k = 0; k < 6; k++) { const l = add(R, new THREE.SphereGeometry(0.045, 8, 6), mat(0x4f9a52, { roughness: 0.8 }), -0.55 + 0.05 * Math.cos(k * 1.1), 1.47, BZ + 0.1 + 0.04 * Math.sin(k)); l.scale.set(0.6, 1.5, 0.6); }
  // lounge: sofa, cushions, coffee table, rug, lamp, TV unit, pictures, plant
  const sofaM = mat(0x3f5a8a, { roughness: 0.85 }), sofaD = mat(0x344c77, { roughness: 0.85 });
  add(R, rbox(2.0, 0.42, 0.9, 0.08), sofaM, 1.9, 0.3, -1.95); add(R, rbox(2.0, 0.55, 0.22, 0.08), sofaD, 1.9, 0.72, -2.32); [-1, 1].forEach((d) => add(R, rbox(0.2, 0.62, 0.9, 0.07), sofaD, 1.9 + d * 0.98, 0.4, -1.95));
  [[1.35, 0xf2c14e], [2.45, 0xe2725b]].forEach(([x, c]) => { const q = add(R, rbox(0.42, 0.38, 0.14, 0.06), mat(c, { roughness: 0.9 }), x, 0.72, -2.15); q.rotation.x = -0.25; });
  add(R, new THREE.CylinderGeometry(1.2, 1.2, 0.01, 40), mat(0xd9c9a8, { roughness: 1 }), 1.9, 0.005, -0.9).scale.z = 0.6;
  add(R, rbox(1.0, 0.05, 0.55, 0.02), wood, 1.9, 0.42, -0.95); [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]].forEach(([dx, dz]) => add(R, new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), wood, 1.9 + dx, 0.2, -0.95 + dz));
  add(R, new THREE.CylinderGeometry(0.04, 0.05, 0.1, 12), mat(0xf4f4f0), 1.7, 0.49, -0.95); add(R, rbox(0.3, 0.02, 0.22, 0.01), mat(0xe2725b), 2.15, 0.455, -0.9);
  add(R, new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8), mat(0x222222), 3.15, 0.75, -2.2); K.lampShade = add(R, new THREE.CylinderGeometry(0.14, 0.2, 0.25, 20, 1, true), mat(0xf6e7c8, { side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0.2 }), 3.15, 1.55, -2.2);
  add(R, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16), mat(0x222222), 3.15, 0.01, -2.2);
  [[0.35, 1.7, 0], [1.05, 1.55, 1]].forEach(([x, y, s]) => add(R, new THREE.PlaneGeometry(0.5, 0.62), mat(0xffffff, { map: artTex(s) }), x, y, BZ + 0.01));
  add(R, new THREE.CylinderGeometry(0.18, 0.14, 0.35, 14), mat(0xf4f1e8), 0.0, 0.18, -2.15); for (let k = 0; k < 9; k++) { const l = add(R, new THREE.SphereGeometry(0.12, 8, 6), mat(0x3f8a4a, { roughness: 0.8 }), 0.12 * Math.cos(k * 0.7), 0.55 + 0.35 * hash(k, 2), -2.15 + 0.12 * Math.sin(k * 0.7)); l.scale.set(0.5, 1.6, 0.5); l.rotation.z = 0.5 * Math.cos(k * 1.3); }
  // party dressing (hook only): bunting, balloons, cake, tray + glasses
  K.party = new THREE.Group(); R.add(K.party);
  const bunt = new THREE.CatmullRomCurve3([v3(-3.2, 2.35, -2.4), v3(-1.5, 2.15, -2.35), v3(0.3, 2.3, -2.4), v3(2.0, 2.12, -2.38), v3(3.3, 2.35, -2.4)]);
  for (let k = 0; k < 30; k++) { const p = bunt.getPoint(k / 29); const f = add(K.party, new THREE.ConeGeometry(0.07, 0.16, 3), mat([0xe2725b, 0xf2c14e, 0x3b8ea5, 0x8e6bbf][k % 4], { roughness: 0.8 }), p.x, p.y - 0.08, p.z + 0.04); f.rotation.x = PI; f.castShadow = false; }
  K.balloons = [[-0.2, 2.0, -1.6, 0xe2725b], [0.3, 1.9, -1.2, 0xf2c14e], [1.2, 2.1, -1.5, 0x3b8ea5], [2.6, 2.0, -1.2, 0x8e6bbf], [-0.5, 2.15, -0.6, 0x5b8c5a]].map(([x, y, z, c]) => { const g = new THREE.Group(); g.position.set(x, y, z); K.party.add(g);
    const b = add(g, new THREE.SphereGeometry(0.17, 20, 14), mat(c, { roughness: 0.25 }), 0, 0, 0); b.scale.y = 1.2; add(g, new THREE.CylinderGeometry(0.003, 0.003, 0.9, 4), mat(0xeeeeee), 0, -0.6, 0); return g; });
  add(K.party, new THREE.CylinderGeometry(0.16, 0.16, 0.14, 24), mat(0xf6e7d8), 1.9, 0.52, -0.95); add(K.party, new THREE.CylinderGeometry(0.165, 0.165, 0.03, 24), mat(0xe2725b), 1.9, 0.6, -0.95);
  for (let k = 0; k < 5; k++) add(K.party, new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), mat([0x3b8ea5, 0xf2c14e][k % 2]), 1.9 + 0.09 * Math.cos(k * 1.26), 0.65, -0.95 + 0.09 * Math.sin(k * 1.26));
  K.tray = new THREE.Group(); R.add(K.tray); add(K.tray, new THREE.CylinderGeometry(0.2, 0.2, 0.015, 28), mat(0xc0c4c8, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0);
  K.glasses = [0, 1, 2].map((i) => { const g = new THREE.Group(); R.add(g); add(g, new THREE.CylinderGeometry(0.035, 0.028, 0.12, 14, 1, true), mat(0xdff2ff, { transparent: true, opacity: 0.55, roughness: 0.05, side: THREE.DoubleSide }), 0, 0.06, 0);
    add(g, new THREE.CylinderGeometry(0.031, 0.027, 0.07, 14), mat([0xf2a02a, 0xd84a3a, 0xf6e27a][i], { transparent: true, opacity: 0.85 }), 0, 0.04, 0); return g; });
  K.lighter = new THREE.Group(); R.add(K.lighter); add(K.lighter, new THREE.CylinderGeometry(0.009, 0.009, 0.24, 8), mat(0xd8453a), 0, -0.12, 0); add(K.lighter, new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8), chrome, 0, 0.03, 0);
  // her shopping bag (hits the knob), phone, headphones
  K.bag = new THREE.Group(); R.add(K.bag); add(K.bag, rbox(0.34, 0.32, 0.18, 0.03), mat(0xe9d9b8, { roughness: 0.95 }), 0, 0.16, 0); add(K.bag, new THREE.TorusGeometry(0.08, 0.008, 6, 16, PI), mat(0xb89a6a), 0, 0.32, 0);
  add(K.bag, new THREE.SphereGeometry(0.06, 10, 8), mat(0x7dbf4a), 0.08, 0.33, 0.02); add(K.bag, new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10), mat(0xf4f4f0), -0.08, 0.36, 0);
  K.phone = add(R, rbox(0.075, 0.15, 0.01, 0.01), mat(0xffffff, { map: phoneTex(), emissive: 0x3070c0, emissiveIntensity: 0.25 }));
  K.cans = new THREE.Group(); add(K.cans, new THREE.TorusGeometry(0.11, 0.015, 6, 20, PI), mat(0x222428)); [-1, 1].forEach((d) => add(K.cans, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 14), mat(0xf2c14e), d * 0.11, -0.01, 0).rotation.z = PI / 2);
}
// ================= setup =================
export function setup(L) {
  L.caption = () => {}; L.brand = () => {};   // render.py paints captions + the CCTV HUD
  LL = L; L.sky('#cfe4f7', '#f5efe3', 30, 90); L.camera.far = 60; L.camera.near = 0.02; L.camera.updateProjectionMatrix();
  K.hemi = new THREE.HemisphereLight(0xfff4e6, 0x8c7a64, 1.0); L.scene.add(K.hemi);
  K.sun = new THREE.DirectionalLight(0xffe8c8, 1.2); K.sun.position.set(-1.0, 2.4, 3.5); K.sun.castShadow = true; K.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(K.sun.shadow.camera, { left: -4, right: 4, top: 3, bottom: -1, near: 0.5, far: 12 }); K.sun.shadow.bias = -0.0004; K.sun.shadow.normalBias = 0.02; L.scene.add(K.sun); K.sun.target.position.set(0, 0.5, -1.5); L.scene.add(K.sun.target);
  K.fill = new THREE.DirectionalLight(0xcfe2ff, 0.5); K.fill.position.set(3, 2.2, 3); L.scene.add(K.fill);
  K.flame = new THREE.PointLight(0xff8a3d, 0, 9, 1.6); K.flame.position.copy(HOB).add(v3(0, 0.4, 0.3)); L.scene.add(K.flame);
  K.lamp = new THREE.PointLight(0xffc27a, 0, 7, 1.5); K.lamp.position.set(3.0, 1.9, -1.9); L.scene.add(K.lamp);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildFlat(R);
  K.A = new Rider(R, 4501, { style: 2, skin: 0x8a5a3c, top: 0xf2c230, bot: 0x2b3a55, hair: 0x1a120c, shoe: 0xf0f0ea });             // the hero: yellow top, bun (CCTV morning + party)
  K.M = new Rider(R, 4507, { style: 0, skin: 0xf0c8a4, top: 0x2f8f8f, bot: 0x3a3a40, hair: 0x7a4a24, short: true, shoe: 0x2a2a2a });  // teal shirt, lights the hob
  K.W = new Rider(R, 4519, { style: 4, skin: 0xc68a62, top: 0xd94a6a, bot: 0x2a2a2a, hair: 0x2a1c14, short: false, shoe: 0xeeeeee }); // pink top, bob, carries the tray
  K.Z = new Rider(R, 4523, { style: 3, skin: 0x5a3a28, top: 0x7a5cc4, bot: 0x3a3f4a, hair: 0xb0b0b0, short: true, shoe: 0x2a2a2a });   // older man, purple, glasses
}
// ================= helpers =================
function reset(night = false) {
  [K.A, K.M, K.W, K.Z].forEach((r) => { r.r.visible = true; r.r.quaternion.identity(); r.r.position.set(0, -20, 0); });
  K.party.visible = night; K.tray.visible = false; K.glasses.forEach((g) => (g.visible = false)); K.lighter.visible = false; K.bag.visible = false; K.phone.visible = false; K.cans.visible = false;
  K.knobs.forEach((k) => k.rotation.set(0, 0, 0)); K.sash.position.y = 1.35; K.rock.rotation.set(0, -PI / 2, 0); K.flame.intensity = 0;
  K.skyK.material.map = night ? K.nightK : K.dayK; K.skyL.material.map = night ? K.nightK : K.dayK;
  if (night) { K.sun.intensity = 0.25; K.hemi.intensity = 0.45; K.fill.intensity = 0.15; K.lamp.intensity = 2.2; K.lampShade.material.emissiveIntensity = 1.2; }
  else { K.sun.intensity = 1.2; K.hemi.intensity = 1.0; K.fill.intensity = 0.5; K.lamp.intensity = 0; K.lampShade.material.emissiveIntensity = 0.15; }
}
const cam = (L, E, T0, fov, T, amp = 1) => { const j = v3(0.006 * nz(T * 1.1, 1), 0.005 * nz(T * 1.3, 2), 0.005 * nz(T * 0.9, 3)).multiplyScalar(amp); L.look(E.clone().add(j), T0.clone().add(j.multiplyScalar(0.6)), fov); };
const place = (r, x, z, yaw) => { r.r.position.set(x, 0, z); r.r.rotation.set(0, yaw, 0); };
const faceTo = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
function walkTo(r, P, T, t0, t1, tt) {   // P = [[x,z],...] path; walk along it between t0 and t1
  const u = clamp((T - t0) / (t1 - t0)); const n = P.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
  const x = lerp(P[i][0], P[i + 1][0], k), z = lerp(P[i][1], P[i + 1][1], k), yaw = faceTo(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]);
  place(r, x, z, yaw); const moving = T > t0 && T < t1; act(r, Object.assign({ t: T, walk: T * 7.2, walkAmt: moving ? 1 : 0 }, tt || {})); return moving; }
function sit(r, T, o = {}) {   // on the sofa, facing +z
  place(r, o.x ?? 2.05, -1.95, 0); r.ride({ t: T, look: o.look ?? 0, fear: o.fear ?? 0 }); r.pel.position.y = 0.42 + (o.up ?? 0);
  r.lg.forEach((l) => { l.h.rotation.set(-1.45, 0, l.d * 0.08); l.k.rotation.set(1.45, 0, 0); }); r.ar.forEach((a) => { a.s.rotation.set(-0.5, 0, a.d * 0.1); a.e.rotation.set(-1.2, 0, 0); });
  if (o.phone) { r.nk.rotation.x = 0.45; const p = wp(r.ar[1].h, 0, -0.08, 0.05); K.phone.visible = true; K.phone.position.copy(p); K.phone.rotation.set(-0.9, 0, 0); }
  if (o.cans !== undefined && o.cans > 0) { K.cans.visible = true; K.cans.position.copy(wp(r.hd, 0, 0.13 + 0.25 * (1 - o.cans), 0)); K.cans.rotation.set(0, 0, 0); }
}
// ================= the gas (overlay) =================
// particles born at the hob: rise to the ceiling, then spread across the flat under the ceiling, the layer getting deeper as the level rises
function gasDraw(c, T, level, stink, drain = 0) {
  const lv = clamp(level / 5.4); if (lv <= 0.003) return; c.save(); c.globalCompositeOperation = 'lighter';
  const N = 150, col = stink ? [225, 255, 70] : [90, 255, 140];
  for (let i = 0; i < N; i++) {
    if (hash(i, 7) > 0.2 + 0.8 * Math.sqrt(lv)) continue;
    const ph = (hash(i, 1) + T * (0.05 + 0.05 * hash(i, 2))) % 1; const ang = hash(i, 3) * PI * 2, reach = 0.6 + 4.2 * hash(i, 4) * (0.35 + 0.65 * lv);
    let p;
    if (ph < 0.25) { const u = ph / 0.25; p = HOB.clone().add(v3(0.25 * Math.sin(i + T * 2) * u, u * (CEIL - 0.15 - HOB.y), 0.15 * u)); }
    else { const u = (ph - 0.25) / 0.75; const depth = 0.2 + (1.9 * lv) * hash(i, 5); p = v3(HOB.x + Math.cos(ang) * reach * u + (2.5 + 4.0 * lv) * u * hash(i, 6), CEIL - 0.1 - depth * Math.min(1, u * 1.5), HOB.z + 0.3 + Math.abs(Math.sin(ang)) * reach * u * 0.9); }
    if (drain > 0) { p.lerp(v3(LWIN, 1.7, BZ - 0.5), drain * hash(i, 9)); }
    p.x = clamp(p.x, -3.4, 3.4); p.z = clamp(p.z, -2.45, 2.0);
    const s = proj(p); if (s[2] > 1 || s[2] < -1) continue; const d = LL.camera.position.distanceTo(p); const r = (200 + 260 * hash(i, 8)) / Math.max(0.8, d);
    const a = 0.3 * Math.min(1, ph / 0.08) * Math.min(1, (1 - ph) / 0.2) * (0.55 + 0.45 * lv) * (1 - 0.85 * drain);
    const g = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); c.fillStyle = g; c.beginPath(); c.arc(s[0], s[1], r, 0, PI * 2); c.fill(); }
  c.restore(); }
function gasVision(c, T) {   // false colour: keep the light, lose the colour, tint it a deep teal, darken the corners, scanlines
  c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, 1080, 1920);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(70,150,160)'; c.fillRect(0, 0, 1080, 1920); c.globalCompositeOperation = 'source-over'; c.restore(); }
function cctv(c, T) {
  c.save(); const g = c.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = (Math.floor(T * 60) % 4); y < 1920; y += 4) c.fillRect(0, y, 1080, 1.5);
  const band = ((T * 0.35) % 1) * 2200 - 140; const bg = c.createLinearGradient(0, band, 0, band + 140); bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(0.5, 'rgba(255,255,255,0.05)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = bg; c.fillRect(0, band, 1080, 140);
  c.restore(); }
function bloom(c, x, y, r, a, col = '255,170,80') { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,230,${a})`); g.addColorStop(0.25, `rgba(${col},${0.85 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
// ================= camera positions =================
const CAM1 = [v3(0.55, 2.45, 0.75), v3(-1.75, 0.75, -2.0), 64];      // kitchen, high corner
const CAM1W = [v3(1.2, 2.5, 1.6), v3(-1.2, 1.0, -1.6), 66];         // kitchen + doorway wide
const CAM2 = [v3(-0.6, 2.45, 1.45), v3(2.55, 0.75, -1.05), 66];        // lounge, high corner: sofa, window, door + switch
// ================= the film =================
function shot(L, T) {
  // ---------------- HOOK: the party that never smelled the gas ----------------
  if (T < 3.2) {
    reset(true); const A = K.A, M = K.M, W = K.W, Z = K.Z; const hit = seg(T, 0.12, 0.36);
    // him at the hob with a long lighter; the flash blows him back at 0.12 s
    place(M, HOB.x + 0.62 + 0.4 * seg(T, 0.12, 0.7), HOB.z + 0.5, -PI / 2 - 0.35); act(M, { t: T, react: hit * (1 - 0.3 * seg(T, 1.2, 2.5)), fear: Math.max(0.2, hit), lean: 0.3 * (1 - hit), pitch: 0.3 - 0.5 * hit, hold: [[-1.1, 0.1, -0.5], null] });
    K.lighter.visible = T < 0.5; if (K.lighter.visible) { K.lighter.position.copy(wp(M.ar[0].h, 0, -0.08, 0.02)); K.lighter.rotation.set(-1.2 + 1.5 * hit, 0, 0); }
    // her behind him with the tray: he knocks into it, the glasses fly
    place(W, HOB.x + 1.35, HOB.z + 0.95, -PI / 2 - 0.2); act(W, { t: T + 1, react: seg(T, 0.33, 0.5) * 0.9, fear: 0.8 * seg(T, 0.3, 0.5), walk: T * 6, walkAmt: 1 - seg(T, 0.2, 0.35), hold: [[-1.25, 0.15, -1.1], [-1.25, 0.15, -1.1]] });
    const trayP = wp(W.ar[0].h, 0.0, -0.06, 0.12); K.tray.visible = true;
    if (T < 0.36) { K.tray.position.copy(trayP); K.tray.rotation.set(0, 0, 0); } else { const a = T - 0.36; K.tray.position.copy(trayP).add(v3(0.2 * a, Math.max(-trayP.y + 0.01, 0.5 * a - 4.9 * a * a), 0.5 * a)); K.tray.rotation.set(a * 7, 0, a * 4); }
    K.glasses.forEach((g, i) => { g.visible = true; const o = v3(-0.08 + 0.08 * i, 0.01, 0.02 * i); if (T < 0.36) { g.position.copy(trayP).add(o); g.rotation.set(0, 0, 0); }
      else { const a = T - 0.36; const P = trayP.clone().add(o).add(v3((0.4 + 0.5 * i - 0.5) * a, 1.6 * a - 4.9 * a * a, (0.6 + 0.3 * i) * a)); if (P.y < 0.02) P.y = 0.02; g.position.copy(P); g.rotation.set(a * (9 + 3 * i), a * 3, a * (6 - 4 * i)); } });
    // the others: dancing by the sofa, then they duck and turn away
    place(A, 1.1, -0.6, -0.7); act(A, { t: T + 2, react: seg(T, 0.45, 0.7), fear: 0.9 * seg(T, 0.4, 0.6), hop: (1 - seg(T, 0.3, 0.5)) * Math.abs(Math.sin(T * 7)), look: -0.3 });
    place(Z, 0.2, -0.2, -1.1); act(Z, { t: T + 3, react: seg(T, 0.55, 0.8), fear: 0.8 * seg(T, 0.5, 0.7), hop: (1 - seg(T, 0.4, 0.6)) * Math.abs(Math.sin(T * 6 + 1)), look: 0.2 });
    K.balloons.forEach((b, i) => { b.position.y = [2.0, 1.9, 2.1, 2.0, 2.15][i] + 0.04 * Math.sin(T * 2 + i); b.rotation.z = 0.15 * Math.sin(T * 3 + i) + 0.5 * seg(T, 0.3 + 0.1 * i, 0.9) * (i % 2 ? 1 : -1); });
    const fl = T < 0.12 ? 0 : (T < 2.0 ? 1 - 0.55 * seg(T, 0.5, 1.6) : 0.45 + 0.9 * seg(T, 2.2, 3.15)); K.flame.intensity = 60 * fl; K.flame.position.copy(HOB).add(v3(0, 0.6, 0.6 + 0.8 * seg(T, 2.0, 3.2)));
    if (T < 2.0) {   // H1: medium from the lounge side: the hob, him, the tray
      cam(L, v3(-2.85, 1.65, 0.45), v3(-1.45, 1.1, -1.8), 52, T, 1.4 + 6 * Math.exp(-Math.max(0, T - 0.12) * 6) * (T > 0.12 ? 1 : 0));
      return (L) => { const s = proj(HOB.clone().add(v3(0, 0.15, 0.15))); const u = T - 0.12; gasDraw(L.ctx, T + 14, 1.6 * (1 - seg(T, 0.12, 0.3)), false); if (T < 0.12) { const lp = proj(wp(K.lighter, 0, 0.08, 0)); bloom(L.ctx, lp[0], lp[1], 40, 0.95, '255,200,90'); }
        else { bloom(L.ctx, s[0], s[1], 250 + 1300 * ease(clamp(u / 0.35)), 0.95 * (1 - 0.6 * seg(T, 0.6, 1.9)));
          if (u < 0.2) { L.ctx.fillStyle = `rgba(255,240,210,${0.55 * (1 - u / 0.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } } }; }
    // H2: wide from the lounge: the glow swells out of the kitchen, everyone ducks; cut to black at 3.2
    [A, Z].forEach((r, i) => { act(r, { t: T + i, react: 0.6 + 0.3 * seg(T, 2.3, 2.9), fear: 0.95, lean: 0.35 * seg(T, 2.2, 2.8) }); r.pel.position.y -= 0.18 * seg(T, 2.3, 2.9); });
    place(M, HOB.x + 0.3, HOB.z + 1.3, PI * 0.8); act(M, { t: T, react: 1, fear: 1, lean: 0.3 }); M.pel.position.y -= 0.2 * seg(T, 2.2, 2.8);
    place(W, HOB.x + 0.9, HOB.z + 1.6, PI * 0.6); act(W, { t: T + 1, react: 1, fear: 1 }); K.tray.visible = false; K.glasses.forEach((g, i) => { g.visible = true; g.position.set(HOB.x + 0.6 + 0.3 * i, 0.03, HOB.z + 1.9 + 0.15 * i); g.rotation.set(PI / 2, i, 0); });
    cam(L, v3(3.1, 1.7, 1.7), v3(-1.0, 1.05, -1.7), 50, T, 2.0);
    return (L) => { const s = proj(HOB.clone().add(v3(0.3, 0.5, 0.6))); bloom(L.ctx, s[0], s[1], 500 + 900 * seg(T, 2.0, 3.2), 0.55 + 0.4 * seg(T, 2.3, 3.2)); if (T > 3.0) { L.ctx.fillStyle = `rgba(255,236,200,${seg(T, 3.0, 3.2) * 0.8})`; L.ctx.fillRect(0, 0, 1080, 1920); } }; }
  if (T < 3.35) { L.look(v3(0, -50, 0), v3(0, -60, 0), 40); return (L) => { L.ctx.fillStyle = '#000'; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  if (T < 6.0) {   // calm: daylight, the quiet hob knobs, a slow push
    reset(false); const u = (T - 3.35) / 2.65; cam(L, v3(-1.45 + 0.03 * u, 1.18, -0.95 - 0.15 * u), v3(-1.9, 0.9, -2.05), 42, T, 0.2); return null; }
  // ---------------- CCTV part 1: no smell ----------------
  const replay = T >= 40; const R0 = replay ? 42.85 - 7.85 : 0;   // the replay is the same morning, shifted by 35 s
  const t = T - R0; reset(false); if (replay) K.sash.position.y = 1.35 + 0.55 * seg(T, 49.4, 50.1); const A = K.A; const lev = gas(T); let ov = [];
  // her morning: walks in with the bag (6.0-7.6), sets it down (knocks the knob at 7.85), goes to the lounge (8.6-10.6), sits with headphones + phone
  const bagSpot = v3(-1.62, TOP, -2.18);
  if (t < 7.6) { walkTo(A, [[0.1, 0.1], [-0.7, -0.6], [-1.55, -1.45]], t, 6.0, 7.6, { hold: [[-0.35, 0.18, -0.5], null] }); K.bag.visible = true; K.bag.position.copy(wp(A.ar[0].h, 0, -0.34, 0.02)); K.bag.rotation.set(0, A.r.rotation.y, 0); }
  else if (t < 8.6) { place(A, -1.55, -1.45, PI); const u = seg(t, 7.6, 7.85); act(A, { t, lean: 0.35 * u * (1 - seg(t, 8.1, 8.5)), pitch: 0.35, hold: [[-0.9 * (1 - seg(t, 8.0, 8.4)), 0.15, -0.3], null] });
    K.bag.visible = true; const hb = wp(A.ar[0].h, 0, -0.34, 0.02); K.bag.position.copy(t < 7.85 ? hb.lerp(bagSpot, u) : bagSpot); K.bag.rotation.set(0, 0.1, 0); }
  else { K.bag.visible = true; K.bag.position.copy(bagSpot); K.bag.rotation.set(0, 0.1, 0); }
  K.knobs[1].rotation.z = -1.4 * seg(t, 7.8, 7.9) * (replay ? 1 - seg(T, 51.9, 52.2) : 1);   // knocked half on (turned back off in the replay)
  if (t >= 8.6 && t < 10.6) walkTo(A, [[-1.55, -1.45], [-0.2, -0.6], [1.4, -0.7], [2.05, -1.55]], t, 8.6, 10.6);
  // ---- part 1 shots ----
  if (!replay) {
    if (t >= 10.6 && t < 18.0) sit(A, t, { phone: true, cans: 1 });
    if (T < 11.2) { L.look(...CAM1); ov.push((L) => gasDraw(L.ctx, T, lev, false)); }
    else if (T < 15.2) { L.look(...CAM2); ov.push((L) => gasDraw(L.ctx, T, lev, false)); }
    else if (T < 18.0) { L.look(...CAM1W); ov.push((L) => gasDraw(L.ctx, T, lev, false)); }
    else {   // she gets up and walks to the light switch; her hand reaches; cut at 19.6
      if (T < 18.6) { sit(A, T, { cans: 1, up: 0.5 * seg(T, 18.0, 18.6) }); }
      else { const mv = walkTo(A, [[2.05, -1.4], [2.7, -0.9], [3.1, -0.45]], T, 18.6, 19.3); if (!mv) { place(A, 3.1, -0.45, PI / 2); act(A, { t: T, look: 0, pitch: 0.05 }); const u = seg(T, 19.2, 19.6); A.ar[1].s.rotation.set(-1.25 * u, 0, 0.1); A.ar[1].e.rotation.set(-0.35 * u, 0, 0); } }
      L.look(...CAM2); ov.push((L) => gasDraw(L.ctx, T, lev, false));
      if (T >= 19.6) return (L) => { L.ctx.fillStyle = '#000'; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  } else {
    // ---- replay shots: same morning, now it stinks ----
    if (T < 43.5) { L.look(...CAM1); ov.push((L) => gasDraw(L.ctx, T, lev, true)); }   // the knob is knocked again (42.85)
    else if (T < 45.5) {   // she smells it: head up, headphones off, nose wrinkles
      const s = seg(T, 43.9, 44.3); sit(A, t, { phone: s < 0.5, cans: 1 - seg(T, 44.4, 44.9), look: -0.6 * s, fear: 0.5 * s }); A.nk.rotation.x = lerp(0.45, -0.1, s);
      if (T > 44.4) { A.ar[0].s.rotation.set(-2.4 + 0.6 * seg(T, 44.9, 45.3), 0, -0.3); A.ar[0].e.rotation.set(-1.6, 0, 0); }
      L.look(...CAM2); ov.push((L) => gasDraw(L.ctx, T, lev, true)); }
    else if (T < 49.0) {   // five times below the line: she stands and looks towards the kitchen
      place(A, 1.7, -1.3, -2.2); act(A, { t: T, look: 0.2, fear: 0.45, walk: T * 6, walkAmt: T < 45.9 ? 1 : 0 }); L.look(...CAM1W); ov.push((L) => gasDraw(L.ctx, T, lev, true)); }
    else if (T < 51.8) {   // windows open; walks past the switch without touching it
      const mv = walkTo(A, [[2.1, -1.45], [LWIN, -1.55]], T, 49.0, 49.4); if (!mv && T < 50.3) { place(A, LWIN, -1.55, PI); act(A, { t: T, pitch: -0.1, hold: [[-2.1, 0.12, -0.6], [-2.1, 0.12, -0.6]] }); }
      if (T >= 50.3) walkTo(A, [[LWIN, -1.55], [3.0, -0.6], [2.6, 0.4], [1.0, 0.9]], T, 50.3, 51.8);
      L.look(...CAM2); ov.push((L) => gasDraw(L.ctx, T, lev, true, seg(T, 50.0, 56.0)));
      ov.push((L) => { if (T < 50.2) return; const s = proj(SWITCH.clone().add(v3(-0.03, 0, 0))); const a = seg(T, 50.2, 50.4); const c = L.ctx; c.save(); c.strokeStyle = `rgba(255,82,66,${a})`; c.lineWidth = 12; c.lineCap = 'round';
        c.beginPath(); c.arc(s[0], s[1], 46, 0, PI * 2); c.moveTo(s[0] - 32, s[1] - 32); c.lineTo(s[0] + 32, s[1] + 32); c.stroke(); c.restore(); }); }
    else if (T < 53.8) {   // gas off, then out of the door
      if (T < 52.6) { place(A, -1.75, -1.5, PI); act(A, { t: T, lean: 0.3, pitch: 0.35 }); A.ar[1].s.rotation.set(-0.9, 0, 0.2); A.ar[1].e.rotation.set(-0.5, 0, 0); }
      else walkTo(A, [[-1.75, -1.5], [0.0, -0.2], [1.2, 0.9]], T, 52.6, 53.8);
      L.look(...CAM1); ov.push((L) => gasDraw(L.ctx, T, lev, true, seg(T, 50.0, 56.0))); }
    else {   // empty flat airing out (slogan + question background)
      L.look(...CAM2); ov.push((L) => gasDraw(L.ctx, T, lev, true, seg(T, 50.0, 56.0))); K.sash.position.y = 1.9; }
  }
  return (L) => { gasVision(L.ctx, T); ov.forEach((f) => f(L)); cctv(L.ctx, T); };
}
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
