// ep28 Why do microwave doors have a mesh? — FIRST MUSIC-HOOK EPISODE (owner format 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (56 frames = 1.867 s, 128.6 BPM). Hook over the pre-drop (bars 0-3), DROP on bar 4 (bright x-ray lab), quiet dip bars 18-20,
// second drop bar 21 (the door swings open, the waves stop), slogan + logo bar 33, held question bars 34-37.
// Sets (each far from the others): KIT office kitchen (origin), LAB bright x-ray studio, MESH 1 unit = 1 cm macro set, OLD sepia 1940s radar lab.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep28-microwave-mesh/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const LAB = v3(100, 0, 0), MESH = v3(200, 0, 0), OLD = v3(300, 0, 0), GLS = v3(500, 0, 0);
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.05, ...o });
const glow = (c, op = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.8, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
function cam(L, E, T, fov = 50) { L.look(E, T, fov); }
// a camera move across one bar with a little punch-in on the first frames (the beat)
function shot(L, t, E0, E1, A0, A1, f0, f1, pun = 3) { const u = clamp(t / BAR), k = 1 - Math.pow(1 - u, 1.6), pu = pun * Math.pow(1 - clamp(t / 0.2), 2); cam(L, E0.clone().lerp(E1, k), A0.clone().lerp(A1, k), lerp(f0, f1, k) - pu); }

// ================= the microwave (local: bottom centre, front face z = +0.2, 0.52 x 0.31 x 0.40 m) =================
const MW = 0.52, MH = 0.31, MD = 0.40;
function keypad() { return tex(160, 320, (g, w, h) => { g.fillStyle = '#2b3038'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b1410'; g.fillRect(16, 18, w - 32, 56); g.fillStyle = '#4c5560';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.roundRect(20 + c * 42, 100 + r * 40, 34, 28, 6); g.fill(); } g.fillStyle = '#3f8f5f'; g.beginPath(); g.roundRect(20, 270, 120, 32, 8); g.fill(); }); }
function meshTex(rep) { return tex(64, 64, (g, w, h) => { g.fillStyle = 'rgba(18,20,24,0.92)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 9.5, 0, 7); g.fill(); } }, rep); }
function makeMicro(par, o = {}) {
  const M = { g: new THREE.Group() }; par.add(M.g); const body = mat(o.body ?? 0xe9ebee, { roughness: 0.4, metalness: 0.25 }), inner = mat(0xf2e6c4, { roughness: 0.6, emissive: 0x000000 }), dark = mat(0x1d2127, { roughness: 0.5 });
  M.inner = inner;
  M.top = box(M.g, MW, 0.02, MD, body, 0, MH - 0.01, 0); M.bot = box(M.g, MW, 0.02, MD, body, 0, 0.01, 0); M.left = box(M.g, 0.02, MH, MD, body, -MW / 2 + 0.01, MH / 2, 0);
  M.back = box(M.g, MW, MH, 0.02, body, 0, MH / 2, -MD / 2 + 0.01); M.right = box(M.g, 0.02, MH, MD, body, MW / 2 - 0.01, MH / 2, 0);
  // cavity lining (cream) + divider wall with the waveguide port
  box(M.g, 0.35, 0.005, 0.36, inner, -0.0625, 0.022, 0); box(M.g, 0.35, 0.005, 0.36, inner, -0.0625, MH - 0.022, 0); box(M.g, 0.005, 0.27, 0.36, inner, -MW / 2 + 0.022, MH / 2, 0); box(M.g, 0.35, 0.27, 0.005, inner, -0.0625, MH / 2, -MD / 2 + 0.022);
  M.div = box(M.g, 0.006, 0.27, 0.36, inner, 0.115, MH / 2, 0); M.port = box(M.g, 0.004, 0.05, 0.08, dark, 0.112, 0.22, 0.02);
  // feet
  for (const x of [-0.22, 0.22]) for (const z of [-0.16, 0.16]) box(M.g, 0.04, 0.012, 0.04, dark, x, -0.006, z);
  // control panel (front plate) on the right
  M.ctrl = box(M.g, 0.14, MH - 0.004, 0.014, new THREE.MeshStandardMaterial({ map: keypad(), roughness: 0.5 }), 0.19, MH / 2, MD / 2 + 0.007);
  M.disp = tex(256, 96, () => {}); M.dispCv = M.disp.image; M.dispM = new THREE.MeshBasicMaterial({ map: M.disp, fog: false });
  const dp = (M.dp = add(M.g, new THREE.PlaneGeometry(0.106, 0.04), M.dispM, 0.19, MH - 0.052, MD / 2 + 0.0145)); dp.castShadow = false;
  // magnetron + waveguide (seen in the x-ray cutaway)
  M.mag = new THREE.Group(); M.g.add(M.mag); M.mag.position.set(0.19, 0.2, -0.02);
  const cu = mat(0xc77a3e, { metalness: 0.7, roughness: 0.35 }), fin = mat(0xb8bfc8, { metalness: 0.6, roughness: 0.4 });
  M.magCore = add(M.mag, new THREE.CylinderGeometry(0.032, 0.032, 0.07, 18), cu, 0, 0, 0);
  for (let i = 0; i < 6; i++) box(M.mag, 0.1, 0.004, 0.1, fin, 0, -0.03 + i * 0.012, 0);
  for (const y of [-0.045, 0.045]) add(M.mag, new THREE.CylinderGeometry(0.04, 0.04, 0.014, 18), mat(0x5b5f66, { metalness: 0.5 }), 0, y, 0);
  M.ant = add(M.mag, new THREE.CylinderGeometry(0.006, 0.006, 0.04, 8), cu, 0, 0.06, 0);
  M.guide = box(M.g, 0.075, 0.05, 0.08, mat(0xaab2bb, { metalness: 0.6, roughness: 0.4 }), 0.155, 0.27 - 0.025 - 0.005, 0.02);
  M.magGlow = add(M.mag, new THREE.SphereGeometry(0.06, 16, 12), glow(0xff7a2a, 0), 0, 0, 0); M.magGlow.castShadow = false;
  M.mag.visible = M.guide.visible = false;
  // turntable + bowl of soup
  M.tt = new THREE.Group(); M.g.add(M.tt); M.tt.position.set(-0.0625, 0.03, 0);
  add(M.tt, new THREE.CylinderGeometry(0.14, 0.14, 0.006, 40), new THREE.MeshStandardMaterial({ color: 0xcfe9ef, transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.003, 0);
  const bp = [[0.001, 0], [0.04, 0], [0.058, 0.02], [0.07, 0.05], [0.066, 0.052], [0.054, 0.024], [0.001, 0.01]].map((a) => new THREE.Vector2(a[0], a[1]));
  add(M.tt, new THREE.LatheGeometry(bp, 28), mat(o.bowl ?? 0x3f7fc1, { roughness: 0.35 }), 0, 0.006, 0);
  M.soupM = mat(0xd9822b, { roughness: 0.4, emissive: 0x000000 }); M.soup = add(M.tt, new THREE.CylinderGeometry(0.06, 0.06, 0.004, 28), M.soupM, 0, 0.048, 0);
  for (let i = 0; i < 5; i++) { const a = i * 1.3; box(M.tt, 0.012, 0.006, 0.012, mat([0x5fa046, 0xf2d06b, 0xc0452c][i % 3]), Math.cos(a) * 0.03, 0.052, Math.sin(a) * 0.03); }
  // door: hinge on the left edge, opens towards the left. Frame of four bars around the window + the window screen
  M.door = new THREE.Group(); M.g.add(M.door); M.door.position.set(-MW / 2, 0, MD / 2 + 0.011); const df = mat(o.door ?? 0x2a2e35, { roughness: 0.35, metalness: 0.3 });
  const DW = 0.384; M.doorParts = new THREE.Group(); M.door.add(M.doorParts);
  box(M.doorParts, DW, 0.05, 0.02, df, DW / 2, 0.025, 0); box(M.doorParts, DW, 0.06, 0.02, df, DW / 2, MH - 0.03, 0); box(M.doorParts, 0.05, MH, 0.02, df, 0.025, MH / 2, 0); box(M.doorParts, 0.06, MH, 0.02, df, DW - 0.03, MH / 2, 0);
  M.handle = box(M.door, 0.016, 0.17, 0.03, mat(0x8a929c, { metalness: 0.7, roughness: 0.3 }), DW - 0.02, MH / 2, 0.022);
  M.meshM = new THREE.MeshStandardMaterial({ map: meshTex([26, 19]), transparent: true, roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide, depthWrite: false });
  M.glassM = new THREE.MeshStandardMaterial({ color: 0xa9d8e6, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  M.win = add(M.door, new THREE.PlaneGeometry(DW - 0.11, MH - 0.11), M.meshM, 0.025 + (DW - 0.11) / 2 + 0.025, 0.05 + (MH - 0.11) / 2, 0.004); M.win.castShadow = false; M.win.renderOrder = 2;
  M.glassL = add(M.door, new THREE.PlaneGeometry(DW - 0.11, MH - 0.11), M.glassM, M.win.position.x, M.win.position.y, 0.011); M.glassL.castShadow = false; M.glassL.renderOrder = 3;
  M.lamp = new THREE.PointLight(0xffe2a8, 0, 0.9, 1.5); M.lamp.position.set(-0.06, 0.24, 0.02); M.g.add(M.lamp);
  M.set = (s) => { // s: { on, glass, open (rad), t, cut, disp }
    M.win.material = s.glass ? M.glassM : M.meshM; M.glassL.visible = !s.glass; M.door.rotation.y = -(s.open ?? 0);
    const on = s.on ?? 0; M.lamp.intensity = 1.6 * on; inner.emissive.setRGB(0.32 * on, 0.27 * on, 0.15 * on); M.tt.rotation.y = (s.t ?? 0) * 0.6 * (on > 0 ? 1 : 0) + (s.rot ?? 0);
    const cut = !!s.cut; M.mag.visible = M.guide.visible = cut; M.ctrl.visible = M.dp.visible = !cut; M.right.visible = !cut; M.door.visible = !cut || (s.door ?? false); M.top.visible = !(s.noTop);
    M.magGlow.material.opacity = cut ? 0.55 * (s.mag ?? 0) : 0; M.magCore.material.emissive.setRGB(0.6 * (s.mag ?? 0), 0.2 * (s.mag ?? 0), 0);
    M.soupM.emissive.setRGB(0.45 * (s.heat ?? 0), 0.12 * (s.heat ?? 0), 0);
    const g = M.dispCv.getContext('2d'); g.fillStyle = '#07100b'; g.fillRect(0, 0, 256, 96); g.fillStyle = on ? '#5fe08a' : '#2f6b48'; g.font = 'bold 64px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(s.disp ?? '1:30', 128, 72); M.disp.needsUpdate = true;
  };
  return M;
}
// world position of a microwave-local point
const mwp = (M, x, y, z) => { M.g.updateMatrixWorld(true); return M.g.localToWorld(v3(x, y, z)); };

// ================= kitchen (office break room, origin) =================
function buildKitchen(L) {
  const R = (K.kit = new THREE.Group()); L.scene.add(R);
  const tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#c9c3b6'; g.fillRect(0, 0, w, h); g.fillStyle = '#b5ae9f'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = '#9a9384'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); g.fillRect(0, h / 2, w, 3); g.fillRect(w / 2, 0, 3, h); }, [12, 12]);
  const fl = add(R, new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.8 }), 0, 0, 3); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const wallT = tex(512, 256, (g, w, h) => { g.fillStyle = '#e8e1d3'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#dfe9ec' : '#eef4f5'; g.fillRect(x * 32 + 1, 150 + y * 18 + 1, 30, 16); } }, [3, 1]);
  box(R, 14, 3, 0.12, new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 }), 0, 1.5, -1.36);
  box(R, 0.12, 3, 10, mat(0xd9d2c4, { roughness: 0.9 }), -3.4, 1.5, 3); box(R, 14, 0.1, 10, mat(0xf2efe9, { emissive: 0x6d6a62 }), 0, 2.85, 3);
  for (const x of [-1.6, 0, 1.6]) { const p = box(R, 1.0, 0.03, 0.4, mat(0xffffff, { emissive: 0xfff3d8, emissiveIntensity: 1.2 }), x, 2.79, 0.6); p.castShadow = false; }
  // right wall with a big window (bright day outside)
  box(R, 0.12, 3, 10, mat(0xd9d2c4, { roughness: 0.9 }), 3.4, 1.5, 3); box(R, 7, 3, 0.12, new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9 }), 0, 1.5, 6.2);
  const sk = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb4e6'); gr.addColorStop(1, '#e8f1f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#8fa9b8'; for (let i = 0; i < 9; i++) g.fillRect(i * 30, h - 60 - 80 * hash(i, 2), 24, 200); });
  K.winSky = new THREE.MeshBasicMaterial({ map: sk, fog: false }); const ws = add(R, new THREE.PlaneGeometry(3.2, 1.5), K.winSky, 3.33, 1.6, 1.6); ws.rotation.y = -Math.PI / 2; ws.castShadow = false;
  // counter, cabinets, fridge, kettle, coffee machine, mugs, plant
  const cab = tex(256, 128, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c2b4'; g.lineWidth = 3; for (let i = 0; i < 4; i++) g.strokeRect(i * 64 + 4, 6, 56, h - 12); g.fillStyle = '#8a8f96'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 26, 18, 12, 4); }, [3, 1]);
  box(R, 5.2, 0.88, 0.62, new THREE.MeshStandardMaterial({ map: cab, roughness: 0.7 }), 0, 0.44, -1.0);
  box(R, 5.3, 0.04, 0.68, mat(0x3a3f47, { roughness: 0.4 }), 0, 0.9, -1.0);
  const up = box(R, 5.2, 0.72, 0.34, new THREE.MeshStandardMaterial({ map: cab, roughness: 0.7 }), 0, 1.92, -1.16);
  box(R, 0.72, 1.86, 0.66, mat(0xeeeeef, { roughness: 0.35, metalness: 0.2 }), -2.95, 0.93, -0.98); box(R, 0.03, 0.5, 0.04, mat(0x9aa1a9), -2.68, 1.25, -0.63);
  K.kettle = add(R, new THREE.CylinderGeometry(0.08, 0.1, 0.22, 16), mat(0xc44536, { roughness: 0.4 }), 1.05, 1.03, -1.05);
  box(R, 0.26, 0.34, 0.3, mat(0x2a2d33), 1.55, 1.09, -1.1); box(R, 0.12, 0.02, 0.12, mat(0x8a8f96), 1.55, 0.95, -0.97);
  K.mugs = [];
  for (let i = 0; i < 3; i++) K.mugs.push(add(R, new THREE.CylinderGeometry(0.042, 0.038, 0.1, 14), mat([0xf2c14e, 0x5aa9e6, 0xffffff][i], { roughness: 0.5 }), 0.62 + i * 0.13, 0.97, -0.88));
  const pot = add(R, new THREE.CylinderGeometry(0.1, 0.08, 0.18, 12), mat(0xb56a43), -1.0, 1.01, -1.1); for (let i = 0; i < 7; i++) { const l = add(R, new THREE.ConeGeometry(0.05, 0.32, 5), mat(0x3f8f4f), -1.0 + 0.06 * Math.cos(i), 1.25, -1.1 + 0.06 * Math.sin(i)); l.rotation.set(0.5 * Math.cos(i * 2), 0, 0.5 * Math.sin(i * 2)); }
  // the microwave on the counter
  K.mw = makeMicro(R); K.mw.g.position.set(-0.15, 0.92, -0.98);
  // router on a little shelf (left)
  box(R, 0.6, 0.03, 0.22, mat(0x9a6b43), -1.75, 1.42, -1.22); K.router = box(R, 0.26, 0.05, 0.16, mat(0x22262c, { roughness: 0.4 }), -1.75, 1.46, -1.2);
  for (const x of [-0.09, 0.09]) { const a = add(R, new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), mat(0x22262c), -1.75 + x, 1.56, -1.26); a.rotation.z = x * 2; }
  K.rLed = add(R, new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x5fe08a }), -1.66, 1.465, -1.115);
  // table + laptop + chairs (right, near the window)
  const wood = mat(0xb0773f, { roughness: 0.6 }); box(R, 1.3, 0.05, 0.8, wood, 1.6, 0.74, 1.3); for (const x of [-0.58, 0.58]) for (const z of [-0.34, 0.34]) box(R, 0.05, 0.72, 0.05, mat(0x3a3f47), 1.6 + x, 0.36, 1.3 + z);
  K.lap = new THREE.Group(); R.add(K.lap); K.lap.position.set(1.45, 0.765, 1.32); K.lap.rotation.y = 0.35; box(K.lap, 0.34, 0.015, 0.23, mat(0x9aa1a9, { metalness: 0.5 }), 0, 0.008, 0);
  K.scrT = tex(256, 160, () => {}); const scr = box(K.lap, 0.34, 0.22, 0.01, mat(0x9aa1a9, { metalness: 0.5 }), 0, 0.12, -0.115); scr.rotation.x = -0.25;
  K.scr = add(K.lap, new THREE.PlaneGeometry(0.31, 0.19), new THREE.MeshBasicMaterial({ map: K.scrT, fog: false }), 0, 0.122, -0.108); K.scr.rotation.x = -0.25; K.scr.castShadow = false;
  K.chair = new THREE.Group(); R.add(K.chair); K.chair.position.set(1.42, 0, 1.92); box(K.chair, 0.44, 0.05, 0.44, mat(0x2f6f8f), 0, 0.46, 0); box(K.chair, 0.44, 0.5, 0.05, mat(0x2f6f8f), 0, 0.72, 0.22); box(K.chair, 0.05, 0.46, 0.05, mat(0x3a3f47), 0, 0.23, 0);
  // people
  K.P = [15, 38, 4, 61, 23, 52].map((s) => new Fig(R, s));
  // hook kit: rings of microwaves pouring out of a glass door, a beam, steam
  K.rings = []; for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 6, 64), glow(0xff8a3d, 0.7)); r.castShadow = false; r.renderOrder = 5; R.add(r); K.rings.push(r); }
  K.beamL = new THREE.PointLight(0xff7a2a, 0, 6, 1.4); R.add(K.beamL);
  K.steam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }), 60); K.steam.frustumCulled = false; K.steam.castShadow = false; R.add(K.steam);
  K.handMug = add(R, new THREE.CylinderGeometry(0.042, 0.038, 0.1, 14), mat(0xe8553d, { roughness: 0.5 }), 0, 0, 0);
  K.leak = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 6, 4), glow(0xff8a3d, 0.9), 90); K.leak.frustumCulled = false; R.add(K.leak);
}
const W0 = () => mwp(K.mw, -0.06, 0.155, 0.23);          // centre of the door window (world)
function rings(t, amt, range = 4.6, speed = 1.5) {
  const c = W0(); K.rings.forEach((r, i) => { const d = ((t * speed + i * range / K.rings.length) % range); r.visible = amt > 0; r.position.copy(c).add(v3(0.08 * Math.sin(i * 1.7) * d, 0.05 * d, d)); r.scale.setScalar(0.13 + 0.42 * d); r.material.opacity = amt * 0.85 * Math.pow(1 - d / range, 1.3) * clamp(d / 0.12); });
  K.beamL.position.copy(c).add(v3(0, 0.15, 0.9)); K.beamL.intensity = 4 * amt * (0.85 + 0.15 * Math.sin(t * 31));
}
function steamAt(t, pts, amt) { const o = new THREE.Object3D(); let n = 0; for (const p of pts) for (let i = 0; i < 20; i++, n++) { const u = ((t * 0.7 + hash(i, n) ) % 1); o.position.copy(p).add(v3(0.03 * Math.sin(i * 2 + t * 3) + (hash(i, 3) - 0.5) * 0.04, 0.06 + u * 0.4, (hash(i, 4) - 0.5) * 0.04)); o.scale.setScalar(amt * (0.5 + 1.6 * u) * (1 - u)); o.updateMatrix(); K.steam.setMatrixAt(n, o.matrix); } for (; n < 60; n++) { o.scale.setScalar(0); o.updateMatrix(); K.steam.setMatrixAt(n, o.matrix); } K.steam.instanceMatrix.needsUpdate = true; K.steam.visible = amt > 0; }
// people helpers: face the microwave (-z) unless told; lean back = negative x tilt
function person(f, x, z, yaw, m, ph, o = {}) { f.r.visible = true; f.r.position.set(x, o.y ?? 0, z); f.r.rotation.set(0, yaw, 0); f.pose(m, ph, o); if (o.lean) f.b.rotation.x = o.lean; if (o.arm) { const a = f.ar[1]; a.s.rotation.x = o.arm[0]; a.e.rotation.x = o.arm[1]; } if (o.armL) { const a = f.ar[0]; a.s.rotation.x = o.armL[0]; a.e.rotation.x = o.armL[1]; } if (o.head) f.hd.rotation.y = o.head; }
function mugIn(f) { f.r.updateMatrixWorld(true); const h = f.ar[1].e.children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry'); const p = h.getWorldPosition(v3(0, 0, 0)); K.handMug.position.copy(p).add(v3(0, 0.04, 0)); K.handMug.visible = true; return K.handMug.position.clone().add(v3(0, 0.05, 0)); }
function kitchenPeople(t, s) { // s: 'queue' calm | 'panic' (u 0..1) | 'hidden'
  const P = K.P; const u = s.u ?? 0, back = s.back ?? 0;
  // P0 woman with a mug, near the microwave; P1 man waiting in front of it; P2..P4 queue / chatting; P5 seated at the laptop
  person(P[0], -0.75 + 0.1 * back, -0.25 + 0.6 * back, Math.PI + 0.5, u > 0.2 ? 'look' : 'walk', u > 0.2 ? 0 : t * 0.0, { u: 0.55 * u, lean: -0.22 * u, arm: [-1.0, -1.1] });
  person(P[1], 0.02, 0.15 + 0.9 * back, Math.PI, u > 0.2 ? 'look' : 'walk', 0, { u: u, lean: -0.3 * u });
  person(P[2], 0.4, 1.0 + 0.5 * back, Math.PI - 0.35, s.chat ? 'walk' : u > 0.2 ? 'look' : 'walk', s.chat ? 0 : 0, { u: 0.8 * u, lean: -0.25 * u, head: s.chat ? 0.5 : 0 });
  person(P[3], -1.25, 0.9 + 0.6 * back, Math.PI + 0.6, u > 0.2 ? 'look' : 'walk', 0, { u: 0.7 * u, lean: -0.2 * u, head: s.chat ? -0.5 : 0 });
  person(P[4], 0.25, 1.45 + 0.5 * back, Math.PI - 0.1, u > 0.3 ? 'look' : 'walk', 0, { u: 0.6 * u, lean: -0.15 * u });
  person(P[5], 1.42, 1.92, Math.PI, 'type', t * 1.2, {});
  if (s.walkers) { const q = s.walkers; person(P[4], -2.2 + 0.9 * q, 1.9, Math.PI / 2, 'walk', q * 7, {}); }
}

// ================= LAB: bright x-ray studio with a 4x microwave =================
function buildLab(L) {
  const R = (K.lab = new THREE.Group()); R.position.copy(LAB); L.scene.add(R);
  const gt = tex(256, 256, (g, w, h) => { g.fillStyle = '#dfe7ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9c7d6'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [20, 20]);
  const fl = add(R, new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  box(R, 3.4, 0.6, 2.4, mat(0xf4f6f8, { roughness: 0.5 }), 0, 0.3, 0);
  K.big = makeMicro(R, { body: 0xf0f2f4, door: 0x2a2e35 }); K.big.g.position.set(0, 0.6, 0); K.big.g.scale.setScalar(4);
  K.labL = new THREE.PointLight(0xffd9a8, 0, 4, 1.2); K.labL.position.set(-0.24, 1.3, 0.4); R.add(K.labL);
  // water molecules above the soup (O red + 2 H white)
  K.mol = []; const om = mat(0xe04a3a, { roughness: 0.3 }), hm = mat(0xffffff, { roughness: 0.3 });
  for (let i = 0; i < 22; i++) { const g = new THREE.Group(); R.add(g); add(g, new THREE.SphereGeometry(0.022, 12, 8), om); for (const s of [-1, 1]) add(g, new THREE.SphereGeometry(0.014, 10, 6), hm, 0.022 * s, 0.016, 0); K.mol.push(g); }
  K.labSteam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }), 40); K.labSteam.frustumCulled = false; R.add(K.labSteam);
}
function molecules(t, amt) { const c = K.big.tt.localToWorld(v3(0, 0.05, 0)).sub(LAB); K.mol.forEach((g, i) => { const a = i * 2.39, r = 0.04 + 0.16 * Math.sqrt(hash(i, 1)); g.visible = amt > 0; g.position.set(c.x + Math.cos(a) * r, c.y + 0.03 + 0.06 * hash(i, 2), c.z + Math.sin(a) * r); g.rotation.set(0.5 * Math.sin(t * 37 + i), (1.3 * Math.sin(t * 29 + i * 2)) * amt + i, 0.6 * Math.sin(t * 43 + i * 3) * amt); g.scale.setScalar(1.3); }); }
function labSteam(t, amt) { const o = new THREE.Object3D(), c = K.big.tt.localToWorld(v3(0, 0.05, 0)).sub(LAB); for (let i = 0; i < 40; i++) { const u = (t * 0.45 + hash(i, 7)) % 1; o.position.set(c.x + (hash(i, 1) - 0.5) * 0.3 + 0.05 * Math.sin(t * 2 + i), c.y + 0.05 + u * 0.6, c.z + (hash(i, 2) - 0.5) * 0.3); o.scale.setScalar(amt * (0.4 + 1.4 * u) * (1 - u) * 1.4); o.updateMatrix(); K.labSteam.setMatrixAt(i, o.matrix); } K.labSteam.instanceMatrix.needsUpdate = true; K.labSteam.visible = amt > 0; }

// ================= MESH: macro set, 1 unit = 1 cm. Inside of the oven is -z (warm), outside +z. The door sheet is the plane z = 0 =================
const PITCH = 0.16; // hole centres 1.6 mm apart, holes 1 mm across (tile 0.32 cm with two holes)
function buildMesh(L) {
  const R = (K.mesh = new THREE.Group()); R.position.copy(MESH); L.scene.add(R);
  const t = tex(64, 64, (g, w, h) => { g.fillStyle = '#8d949c'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa1a9'; g.fillRect(0, 0, w, 6); g.globalCompositeOperation = 'destination-out'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } }, [60 / 0.32, 30 / 0.32]);
  K.sheetM = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.55, roughness: 0.35 });
  K.sheet = add(R, new THREE.PlaneGeometry(60, 30), K.sheetM, 0, 15, 0); K.sheet.castShadow = false;
  K.sheetSolid = add(R, new THREE.PlaneGeometry(60, 30), mat(0x8d949c, { metalness: 0.55, roughness: 0.35, side: THREE.DoubleSide, transparent: true, opacity: 0 }), 0, 15, 0.02); K.sheetSolid.castShadow = false;
  // inside: warm cream oven wall far behind, glow; outside: cool kitchen blur
  const ins = add(R, new THREE.PlaneGeometry(200, 120), new THREE.MeshBasicMaterial({ color: 0xf0c98a, fog: false }), 0, 15, -60); ins.castShadow = false;
  const out = add(R, new THREE.PlaneGeometry(200, 120), new THREE.MeshBasicMaterial({ color: 0x24344a, fog: false }), 0, 15, 70); out.rotation.y = Math.PI; out.castShadow = false;
  const side = add(R, new THREE.PlaneGeometry(200, 120), new THREE.MeshBasicMaterial({ map: grad('#2a3b52', '#c99a5e'), fog: false }), 90, 15, 0); side.rotation.y = -Math.PI / 2; side.castShadow = false;
  K.meshIn = new THREE.PointLight(0xffc27a, 60, 80, 1.2); K.meshIn.position.set(0, 18, -18); R.add(K.meshIn);
  // the 12 cm wave: a glowing sine tube 3 wavelengths long along +z, clipped to the inside (z < 0); the reflection is its mirror image
  const pts = []; for (let i = 0; i <= 360; i++) { const z = (i / 360) * 36; pts.push(v3(0, 3.2 * Math.sin((2 * Math.PI * z) / 12), z)); }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.42, 10, false);
  const clip = [new THREE.Plane(v3(0, 0, -1), 0)];
  const wm = (op = 1) => new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff6a1a, emissiveIntensity: 0.9, roughness: 0.4, side: THREE.DoubleSide, clippingPlanes: clip, transparent: op < 1, opacity: op });
  K.wIn = add(R, geo, wm(), 0, 15, 0); K.wOut = add(R, geo, wm(), 0, 15, 0); K.wOut.scale.z = -1; K.wIn.castShadow = K.wOut.castShadow = false;
  // glass test (its own set): a glass pane; the same wave passes straight through (no clipping)
  const G = (K.gls = new THREE.Group()); G.position.copy(GLS); L.scene.add(G);
  K.glassP = add(G, new THREE.BoxGeometry(30, 22, 0.8), new THREE.MeshStandardMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false }), 0, 15, 0); K.glassP.castShadow = false;
  box(G, 30.6, 0.8, 1.6, mat(0x5b6470), 0, 3.6, 0); box(G, 30.6, 0.8, 1.6, mat(0x5b6470), 0, 26.4, 0);
  K.wG = add(G, geo, new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff6a1a, emissiveIntensity: 0.9, roughness: 0.4 }), 0, 15, 0); K.wG.castShadow = false;
  const gb = add(G, new THREE.PlaneGeometry(300, 160), new THREE.MeshBasicMaterial({ map: grad('#1d2b3f', '#5a7896'), fog: false }), -80, 15, 0); gb.rotation.y = Math.PI / 2; gb.castShadow = false;
  // light: tiny glowing streaks that travel out through the holes
  K.light = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6).rotateX(Math.PI / 2), glow(0xfff1a0, 0.95), 120); K.light.frustumCulled = false; R.add(K.light);
}
// hole centre (sheet-local x,y) nearest to (x,y)
function hole(i, j, b = false) { return b ? [-30 + i * 0.32 + 0.24, j * 0.32 + 0.08] : [-30 + i * 0.32 + 0.08, j * 0.32 + 0.24]; }
function lightStreaks(t, amt, cx, cy, n = 120) { const o = new THREE.Object3D(); for (let k = 0; k < 120; k++) { const i = Math.floor((cx + 30) / 0.32) + Math.floor((hash(k, 1) - 0.5) * 12), j = Math.floor(cy / 0.32) + Math.floor((hash(k, 2) - 0.5) * 9), two = hash(k, 3) < 0.5; const [x, y] = hole(i, j, two); const z = -3 + ((t * 2.2 + hash(k, 4) * 6) % 6); o.position.set(x, y, z); o.scale.setScalar(k < n ? amt : 0); o.updateMatrix(); K.light.setMatrixAt(k, o.matrix); } K.light.instanceMatrix.needsUpdate = true; K.light.visible = amt > 0; }
// wave head position: incoming moves +z with speed v; head at -2 + v (t - t0)
function wave(head) { K.wIn.position.z = head - 36; K.wOut.position.z = -(head - 36); K.wIn.visible = K.wOut.visible = true; }

// ================= OLD: 1940s radar lab (sepia) + the first oven =================
function buildOld(L) {
  const R = (K.old = new THREE.Group()); R.position.copy(OLD); L.scene.add(R);
  const wd = tex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(28,38%,${30 + 8 * hash(i, 1)}%)`; g.fillRect(0, i * 32, w, 31); } }, [6, 6]);
  const fl = add(R, new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: wd, roughness: 0.8 }), 0, 0, 2); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const br = tex(256, 256, (g, w, h) => { g.fillStyle = '#6d4a36'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(14,${32 + 10 * hash(x, y)}%,${30 + 10 * hash(y, x)}%)`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); } }, [5, 3]);
  box(R, 16, 4, 0.2, new THREE.MeshStandardMaterial({ map: br, roughness: 0.95 }), 0, 2, -1.6);
  // bench + radar cabinet with dials + the magnetron
  const wood = mat(0x7a5232); box(R, 2.4, 0.06, 0.8, wood, 0.2, 0.9, -0.9); for (const x of [-0.9, 1.3]) box(R, 0.06, 0.88, 0.7, wood, x, 0.44, -0.9);
  const dial = tex(256, 256, (g, w, h) => { g.fillStyle = '#4b5a4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = 64 + (i % 2) * 128, y = 64 + Math.floor(i / 2) * 120; g.fillStyle = '#e8e0c8'; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 28 * Math.cos(-0.7 - i), y + 28 * Math.sin(-0.7 - i)); g.stroke(); } g.fillStyle = '#2a2a2a'; g.fillRect(30, 200, 196, 30); });
  box(R, 1.0, 1.6, 0.7, new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6 }), -1.8, 0.8, -1.1);
  K.oldMag = new THREE.Group(); R.add(K.oldMag); K.oldMag.position.set(0.3, 1.08, -0.95); const cu = mat(0xc77a3e, { metalness: 0.7, roughness: 0.35 });
  K.oldCore = add(K.oldMag, new THREE.CylinderGeometry(0.09, 0.09, 0.2, 18), cu); for (let i = 0; i < 7; i++) box(K.oldMag, 0.28, 0.01, 0.28, mat(0xb8bfc8, { metalness: 0.6 }), 0, -0.09 + i * 0.03, 0);
  add(K.oldMag, new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), cu, 0, 0.17, 0); K.oldGlow = add(K.oldMag, new THREE.SphereGeometry(0.2, 16, 12), glow(0xff8a3d, 0.3)); K.oldGlow.castShadow = false;
  const cab = add(R, new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), mat(0x222222), -0.9, 1.3, -1.1); cab.rotation.z = 1.2;
  K.bulb = new THREE.PointLight(0xffc27a, 6, 6, 1.3); K.bulb.position.set(0, 2.6, 0.4); R.add(K.bulb); add(R, new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 0, 2.65, 0.4);
  K.eng = new Fig(R, 4);  // seed 4: light top (lab coat look)
  // the first microwave oven (nearly as tall as a person)
  K.rr = new THREE.Group(); R.add(K.rr); K.rr.position.set(3.2, 0, -0.9); const rb = mat(0xb9b7ad, { roughness: 0.5, metalness: 0.3 });
  box(K.rr, 0.68, 1.75, 0.68, rb, 0, 0.875, 0); box(K.rr, 0.5, 0.36, 0.02, mat(0x2b2f36), 0, 1.25, 0.35); box(K.rr, 0.42, 0.26, 0.01, mat(0x6f88a0, { roughness: 0.1 }), 0, 1.25, 0.362);
  for (let i = 0; i < 4; i++) add(K.rr, new THREE.CylinderGeometry(0.025, 0.025, 0.02, 12), mat(0x222222), -0.18 + i * 0.12, 1.55, 0.35).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) box(K.rr, 0.5, 0.012, 0.01, mat(0x8a887e), 0, 0.3 + i * 0.07, 0.345);
  K.rrMan = new Fig(R, 91);
}

// ================= setup + modes =================
function setupBase(L) {
  LL = L; L.renderer.localClippingEnabled = true;
  L.sky('#9cc3e6', '#e8eef2', 30, 200); L.lights(v3(0.6, 0.9, 0.5), 8); L.camera.far = 600;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { kit: grad('#cfd8de', '#e8e2d6'), lab: grad('#bcd3ea', '#f4f7fa'), mesh: grad('#2a3b52', '#c99a5e'), old: grad('#2a1a10', '#5a3a22'), dark: grad('#0b0d12', '#2a1a14') };
  buildKitchen(L); buildLab(L); buildMesh(L); buildOld(L);
}
function mode(L, m) {
  const S = L.scene, base = { kit: v3(0, 0, 0), dark: v3(0, 0, 0), eve: v3(0, 0, 0), lab: LAB, mesh: MESH, gls: GLS, old: OLD }[m];
  S.background = K.bg[m === 'eve' || m === 'dark' ? 'kit' : m === 'gls' ? 'mesh' : m] || K.bg.kit; S.fog.near = 30; S.fog.far = 400; S.fog.color.set(0xdde3e8);
  K.sun.target.position.copy(base); K.sun.position.copy(base).add(v3(2.5, 6, 3)); const sc = K.sun.shadow.camera, b = m === 'lab' ? 3 : m === 'mesh' || m === 'gls' ? 40 : 5; if (sc.right !== b) { sc.left = -b; sc.right = b; sc.top = b; sc.bottom = -b; sc.near = 0.1; sc.far = 40; sc.updateProjectionMatrix(); }
  const I = { kit: [1.25, 1.6], dark: [0.35, 0.25], eve: [0.9, 0.9], lab: [1.6, 2.0], mesh: [0.7, 0.9], gls: [1.0, 1.4], old: [0.55, 0.7] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1];
  K.sun.color.set(m === 'old' ? 0xffd2a0 : 0xfff1dc);
  K.rings.forEach((r) => (r.visible = false)); K.beamL.intensity = 0; K.steam.visible = false; K.handMug.visible = false; K.leak.visible = false;
  K.mol.forEach((g) => (g.visible = false)); K.big.door.position.z = MD / 2 + 0.011; K.big.glassL.position.z = 0.011; K.labSteam.visible = false; K.labL.intensity = 0; K.wIn.visible = K.wOut.visible = false; K.light.visible = false; K.sheetSolid.material.opacity = 0;
  K.big.set({ on: 0, cut: true }); K.mw.set({ on: 0 }); K.P.forEach((f) => (f.r.visible = false)); K.eng.r.visible = K.rrMan.r.visible = false; K.winSky.color.set(0xffffff);
  near(m === 'mesh' ? 0.05 : 0.03);
}
const setup0 = setupBase; export function setup(L) { setup0(L); }

// ================= 2D helpers =================
function sepia(L, a = 1) { const c = L.ctx; c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.75 * a; c.fillStyle = '#a07040'; c.fillRect(0, 0, 1080, 1920); c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(540, 820, 300, 540, 820, 1150); g.addColorStop(0, 'rgba(30,18,8,0)'); g.addColorStop(1, `rgba(30,18,8,${0.55 * a})`); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
// sine wave drawn along a 3D polyline: offsets in 3D along `nrm` (amp, world units); λ world units; head = arc length drawn so far
function wave3(L, pts, lam, amp, nrm, ph, head, a = 1, col = '#ff8a3d', w = 9) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = 26; c.beginPath(); let s = 0, first = true;
  for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], len = A.distanceTo(B), n = Math.max(2, Math.ceil((len / lam) * 28)); const N = nrm || v3(-(B.y - A.y), B.x - A.x, 0).normalize();
    for (let k = 0; k <= n; k++) { const q = s + (len * k) / n; if (q > head) break; const p = A.clone().lerp(B, k / n).addScaledVector(N, amp * Math.sin((2 * Math.PI * q) / lam - ph)); const sp = L.project(p); if (!sp) continue; if (first) { c.moveTo(sp[0], sp[1]); first = false; } else c.lineTo(sp[0], sp[1]); }
    s += len; if (s > head) break; }
  c.stroke(); c.restore();
}
function wifi(L, x, y, s, bars, a = 1, bad = false) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(8,12,18,0.7)'; c.beginPath(); c.arc(x, y - 30 * s, 78 * s, 0, 7); c.fill(); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { c.strokeStyle = i < bars ? '#ffffff' : 'rgba(255,255,255,0.22)'; c.lineWidth = 11 * s; c.beginPath(); c.arc(x, y, (22 + i * 22) * s, -Math.PI * 0.75, -Math.PI * 0.25); c.stroke(); }
  c.fillStyle = bars > 0 ? '#ffffff' : 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.fill();
  if (bad) { c.strokeStyle = '#ff4b3a'; c.lineWidth = 12 * s; c.beginPath(); c.moveTo(x - 50 * s, y - 70 * s); c.lineTo(x + 50 * s, y + 10 * s); c.stroke(); } c.restore(); }
function rings2(L, x, y, t, col, a = 1, r0 = 30) { if (a <= 0) return; const c = L.ctx; c.save(); for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; c.globalAlpha = a * (1 - u); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r0 + u * 170, 0, 7); c.stroke(); } c.restore(); }
function bracket(L, p0, p1, s, a, col = '#ffd23f', off = 40) { if (a <= 0 || !p0 || !p1) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(p0[0], p0[1] - off + 16); c.lineTo(p0[0], p0[1] - off); c.lineTo(p1[0], p1[1] - off); c.lineTo(p1[0], p1[1] - off + 16); c.stroke(); c.restore(); L.text(s, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - off - 18, 56, col, a, 'center', 'Space Grotesk', 10); }
function cutBlack(L, t, t0, t1) { const c = L.ctx; const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { c.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; c.fillRect(0, 0, 1080, 1920); } }

// ================= shots =================
const S = [];
const KT = (x, y, z) => v3(x, y, z);
const mwC = () => mwp(K.mw, -0.06, 0.15, 0.2);
// ---- HOOK (pre-drop): glass door, microwaves pour out over the queue ----
S[0] = (L, t) => { mode(L, 'dark'); const T = t + 0.6; K.mw.set({ on: 1, glass: true, t: T, disp: '2:00' }); rings(T, 1); kitchenPeople(T, { u: clamp(0.55 + t * 0.4), back: 0.15 + 0.25 * t / BAR });
  const pm = mugIn(K.P[0]); steamAt(T, [pm, ...K.mugs.map((m) => m.position.clone().add(v3(0, 0.05, 0)))], clamp(0.5 + t)); K.winSky.color.set(0x8a7a70);
  const sh = 0.012 * Math.sin(t * 41); shot(L, t, KT(1.35, 1.45 + sh, 1.45), KT(1.2, 1.4, 1.25), KT(-0.3, 1.0, -0.45), KT(-0.28, 1.0, -0.5), 58, 54, 0);
  return () => { wifi(L, 300, 470, 0.9, 0, 1, true); }; };
S[1] = (L, t) => { mode(L, 'dark'); const T = t + 2.5; K.mw.set({ on: 1, glass: true, t: T, disp: '1:58' }); rings(T, 1); kitchenPeople(T, { u: 1, back: 0.4 + 0.3 * t / BAR });
  const pm = mugIn(K.P[0]); steamAt(T, [pm], 1.6); const sh = 0.01 * Math.sin(t * 47);
  // over the microwave's shoulder: the waves rush at the people
  shot(L, t, KT(-0.15 + sh, 1.62, -1.08), KT(-0.13, 1.6, -1.0), KT(0.1, 1.05, 1.1), KT(0.1, 1.08, 1.2), 64, 60);
  return () => { wifi(L, 820, 520, 0.8, 1, 1, true); }; };
S[2] = (L, t) => { if (t < 1.25) { mode(L, 'dark'); const T = t + 4.4; K.mw.set({ on: 1, glass: true, t: T, disp: '1:56' }); rings(T * 1.4, 1, 4.6, 2.2); kitchenPeople(T, { u: 1, back: 0.7 + 0.5 * t });
    mugIn(K.P[0]); K.P[1].r.position.x = 0.75; K.P[2].r.position.x = 1.35; K.P[4].r.visible = false; K.P[3].r.position.x = -1.5; const sh = 0.02 * Math.sin(t * 53) * (0.5 + t); shot(L, t, KT(0.35 + sh, 1.3, 2.3), KT(0.2, 1.2, 1.4), KT(-0.12, 1.07, -0.8), KT(-0.13, 1.07, -0.8), 56, 44, 0);
    return () => { const c = L.ctx; const g = c.createRadialGradient(540, 900, 50, 540, 900, 900); g.addColorStop(0, `rgba(255,140,60,${0.25 * t})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); cutBlack(L, t, 0.85, 1.12); }; }
  return calm(L, t - 1.25); };
function calm(L, t) { mode(L, 'kit'); K.mw.set({ on: 1, t: t + 8, disp: '1:28' }); kitchenPeople(t, { u: 0, chat: true }); K.P[0].r.position.set(-0.75, 0, -0.1); mugIn(K.P[0]); steamAt(t, [K.handMug.position.clone().add(v3(0, 0.05, 0))], 0.4);
  shot(L, t, KT(1.9, 1.4, 0.7), KT(1.6, 1.3, 0.4), KT(-0.3, 1.02, -0.5), KT(-0.2, 1.05, -0.7), 54, 50, 0); return null; }
S[3] = (L, t) => { const u = t + 0.62; mode(L, 'kit'); K.mw.set({ on: 1, t: u + 8, disp: '1:27' }); kitchenPeople(u, { u: 0, chat: true }); K.P[0].r.position.set(-0.75, 0, -0.1); mugIn(K.P[0]);
  // push into the mesh window: holes become visible
  const k = ease(t / BAR); cam(L, KT(lerp(1.6, -0.02, k), lerp(1.3, 1.08, k), lerp(0.4, -0.38, k)), KT(lerp(-0.2, -0.12, k), lerp(1.05, 1.07, k), -0.8), lerp(50, 38, k)); return () => cutBlack(L, t, BAR - 0.08, BAR - 0.02); };
// ---- DROP: the bright x-ray lab ----
const BW = (x, y, z) => { K.big.g.updateMatrixWorld(true); return K.big.g.localToWorld(v3(x, y, z)); };
const cavPath = () => [[0.11, 0.22, 0.05], [-0.235, 0.1, 0.06], [-0.05, 0.285, 0.07], [0.11, 0.12, 0.06], [-0.12, 0.03, 0.05], [-0.235, 0.2, 0.06], [0.0, 0.285, 0.07], [0.11, 0.06, 0.06], [-0.2, 0.03, 0.06]].map((p) => BW(...p));
function labOn(t, mag, heat = 0, o = {}) { K.big.set({ on: 1, cut: true, mag, heat, t, door: o.door, open: o.open ?? 1.9 }); K.labL.intensity = 1.5 * mag; }
S[4] = (L, t) => { mode(L, 'lab'); labOn(t, clamp(t / 0.3)); const k = ease(t / BAR);
  cam(L, LAB.clone().add(v3(lerp(1.5, 1.15, k), lerp(1.55, 1.45, k), lerp(3.4, 2.9, k))), LAB.clone().add(v3(0.25, 1.2, 0)), 50 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); wave3(L, cavPath(), 0.48, 0.07, null, t * 18, 2.2 * Math.max(0, t - 0.5), 1); label(L, 'MAGNETRON', 800, 520, seg(t, 0.6, 0.9), '#ffd23f'); const p = L.project(BW(0.19, 0.2, 0)); if (p) L.arrow(800, 545, p[0] + 10, p[1] - 30, '#ffd23f', seg(t, 0.6, 0.9), 7); src(L, 'MIT Engineering · HyperPhysics'); }; };
S[5] = (L, t) => { mode(L, 'lab'); const T = t + BAR; labOn(T, 1, 0.2 * t); const k = ease(t / BAR);
  cam(L, LAB.clone().add(v3(lerp(0.2, -0.05, k), lerp(1.6, 1.45, k), lerp(2.4, 2.05, k))), LAB.clone().add(v3(-0.25, 1.05, 0)), 46);
  return () => { wave3(L, cavPath(), 0.48, 0.07, null, T * 18, 99, 1); wave3(L, cavPath().reverse(), 0.48, 0.07, null, T * 18 + 1, 1.5 * t, 0.7, '#ffb36b', 7); label(L, '~12 cm WAVES', 540, 470, seg(t, 0.3, 0.6), '#ff8a3d'); }; };
S[6] = (L, t) => { mode(L, 'lab'); const T = t + 2 * BAR; labOn(T, 1, 0.3 + 0.35 * t / BAR); molecules(T, 1); const k = ease(t / BAR); const c = K.big.tt.localToWorld(v3(0, 0.05, 0));
  cam(L, c.clone().add(v3(lerp(0.15, 0.1, k), lerp(0.42, 0.36, k), lerp(0.95, 0.72, k))), c.clone().add(v3(0, 0.03, 0)), 50);
  return () => { label(L, 'WATER IN THE FOOD', 540, 470, seg(t, 0.2, 0.5), '#6fd3ff'); huge(L, 'SHAKE!', 330, 110, '#6fd3ff', t, 0.5); src(L, 'FDA · MIT Engineering'); }; };
S[7] = (L, t) => { mode(L, 'lab'); const T = t + 3 * BAR; labOn(T, 1, 0.7 + 0.3 * t / BAR); molecules(T, 0.6); labSteam(T, 1); const k = ease(t / BAR); const c = K.big.tt.localToWorld(v3(0, 0.05, 0));
  cam(L, c.clone().add(v3(lerp(0.6, 0.9, k), lerp(0.55, 0.7, k), lerp(1.4, 1.9, k))), c.clone().add(v3(0.1, 0.18, 0)), 50);
  return () => { huge(L, 'HEAT', 330, 130, '#ff8a3d', t, 0.1); }; };
S[8] = (L, t) => { mode(L, 'lab'); const T = t + 4 * BAR; labOn(T, 1, 1); labSteam(T, 0.6); const k = ease(t / BAR);
  cam(L, LAB.clone().add(v3(lerp(-0.6, -0.2, k), lerp(1.4, 1.3, k), lerp(2.6, 2.3, k))), LAB.clone().add(v3(-0.25, 1.2, 0)), 48);
  return () => { const P = cavPath(); wave3(L, P, 0.48, 0.07, null, T * 18, 1.0 + 2.2 * t, 1); for (const i of [1, 2, 4, 5]) { const p = L.project(P[i]); if (p && 2.2 * t + 1 > i * 0.55) { const c = L.ctx; c.save(); c.globalAlpha = 0.9 * (1 - clamp((2.2 * t + 1 - i * 0.55) / 1.2)); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p[0], p[1], 26, 0, 7); c.fill(); c.restore(); } } label(L, 'METAL REFLECTS', 540, 470, seg(t, 0.2, 0.5), '#ffd23f'); }; };
// glass test: the wave goes straight through a pane of glass
S[9] = (L, t) => { mode(L, 'gls'); const k = ease(t / BAR); K.wG.position.z = -36 - 8 + 26 * t; K.wG.visible = true;
  cam(L, GLS.clone().add(v3(lerp(34, 30, k), lerp(22, 20, k), lerp(30, 26, k))), GLS.clone().add(v3(0, 14, -4)), 54);
  return () => { label(L, 'GLASS', 540, 470, seg(t, 0.1, 0.4), '#6fd3ff'); if (t > 0.9) huge(L, 'STRAIGHT THROUGH', 1210, 92, '#ff4b3a', t, 0.95); src(L, 'FDA · MIT Engineering'); }; };
// the door, taken apart: glass + a metal sheet full of holes
S[10] = (L, t) => { mode(L, 'lab'); labOn(t, 0, 0, { door: true, open: 0 }); K.big.ctrl.visible = true; K.big.right.visible = true; K.big.mag.visible = K.big.guide.visible = false; const k = ease(t / BAR); const ex = ease(clamp((t - 0.2) / 1.1));
  K.big.door.position.z = MD / 2 + 0.011 + 0.12 * ex; K.big.glassL.position.z = 0.011 + 0.1 * ex; K.big.win.position.z = 0.004 - 0.0 * ex;
  cam(L, LAB.clone().add(v3(lerp(2.6, 2.3, k), lerp(2.0, 1.85, k), lerp(3.6, 3.2, k))), LAB.clone().add(v3(-0.2, 1.15, 0.7)), 46);
  return () => { const pg = L.project(BW(-0.06, 0.3, 0.33)), pm = L.project(BW(-0.15, 0.22, 0.3)); label(L, 'GLASS', 330, 560, seg(t, 0.6, 0.9), '#6fd3ff'); if (pg) L.arrow(330, 585, pg[0], pg[1], '#6fd3ff', seg(t, 0.6, 0.9), 6);
    label(L, 'METAL SHEET', 700, 1180, seg(t, 0.9, 1.2), '#ffd23f'); if (pm) L.arrow(700, 1140, pm[0], pm[1], '#ffd23f', seg(t, 0.9, 1.2), 6); src(L, 'MIT Engineering · Mental Floss'); }; };
// macro: the holes, 1 mm
function meshMode(L) { mode(L, 'mesh'); K.sheet.visible = true; }
S[11] = (L, t) => { meshMode(L); const k = ease(t / BAR); const [hx, hy] = hole(93, 47);
  cam(L, MESH.clone().add(v3(hx + lerp(0.2, 0.12, k), hy + 0.06, lerp(1.6, 1.25, k))), MESH.clone().add(v3(hx + 0.05, hy, 0)), 40);
  return () => { const p0 = L.project(MESH.clone().add(v3(hx - 0.05, hy, 0))), p1 = L.project(MESH.clone().add(v3(hx + 0.05, hy, 0))); bracket(L, p0, p1, '1 mm', seg(t, 0.4, 0.7), '#ffd23f', 70); src(L, 'HyperPhysics · Univ. of Illinois'); }; };
// pull back: the 12 cm wave arrives from inside
S[12] = (L, t) => { meshMode(L); const k = ease(t / BAR); wave(-14 + 7 * t);
  cam(L, MESH.clone().add(v3(lerp(14, 26, k), lerp(17, 19, k), lerp(-22, -34, k))), MESH.clone().add(v3(0, 15, lerp(-8, -12, k))), 50);
  return () => { const h = -14 + 7 * t, z0 = h - 21, p0 = L.project(MESH.clone().add(v3(0, 15 + 3.2, z0))), p1 = L.project(MESH.clone().add(v3(0, 15 + 3.2, z0 + 12))); bracket(L, p0, p1, '12 cm', seg(t, 0.5, 0.8), '#ff8a3d', 60); label(L, 'INSIDE', 330, 470, seg(t, 0.2, 0.5), '#ffc27a'); label(L, 'DOOR', 800, 470, seg(t, 0.2, 0.5), '#c9d6e3'); src(L, 'MIT Engineering · Mental Floss'); }; };
S[13] = (L, t) => { meshMode(L); const T = t + BAR; wave(-14 + 7 * T); const k = ease(t / BAR);
  cam(L, MESH.clone().add(v3(lerp(26, 22, k), lerp(19, 18, k), lerp(-34, -30, k))), MESH.clone().add(v3(0, 15, -8)), 50);
  return () => { if (t > 0.6) huge(L, 'TOO BIG!', 420, 110, '#ff4b3a', t, 0.7); }; };
S[14] = (L, t) => { meshMode(L); const T = t + 2 * BAR; wave(-14 + 7 * T); const k = ease(t / BAR);
  cam(L, MESH.clone().add(v3(lerp(22, 16, k), lerp(18, 17, k), lerp(-30, -28, k))), MESH.clone().add(v3(0, 15, -9)), 52);
  return () => { label(L, 'BOUNCES BACK IN', 540, 470, seg(t, 0.3, 0.6), '#ffd23f'); }; };
S[15] = (L, t) => { meshMode(L); const T = t + 3 * BAR; wave(-14 + 7 * T); const k = ease(t / BAR); K.sheetSolid.material.opacity = 0.85 * seg(t, 0.3, 0.9);
  cam(L, MESH.clone().add(v3(lerp(16, 30, k), lerp(17, 21, k), lerp(-28, -40, k))), MESH.clone().add(v3(0, 15, -9)), 52);
  return () => { label(L, 'TO THE WAVE: A WALL', 540, 470, seg(t, 0.5, 0.8), '#ff8a3d'); }; };
// light: tiny, it slips through the holes
S[16] = (L, t) => { meshMode(L); const [hx, hy] = hole(93, 47); lightStreaks(t, 1, hx, hy); const k = ease(t / BAR);
  cam(L, MESH.clone().add(v3(hx + lerp(2.2, 1.6, k), hy + 0.6, lerp(1.6, 1.2, k))), MESH.clone().add(v3(hx, hy, 0)), 44);
  return () => { label(L, 'LIGHT', 540, 470, seg(t, 0.2, 0.5), '#fff1a0'); }; };
S[17] = (L, t) => { meshMode(L); const [hx, hy] = hole(93, 47); lightStreaks(t + BAR, 1, hx, hy); const k = ease(t / BAR);
  cam(L, MESH.clone().add(v3(hx + lerp(1.2, 0.5, k), hy + 0.3, lerp(1.6, 2.6, k))), MESH.clone().add(v3(hx, hy, -0.5)), 44);
  return () => { if (t > 0.1) huge(L, 'THROUGH!', 420, 110, '#5fe08a', t, 0.15); }; };
// ---- quiet dip: someone reaches for the door mid-cook ----
S[18] = (L, t) => { mode(L, 'eve'); const T = t + 10; K.mw.set({ on: 1, t: T, disp: '0:45' }); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i !== 1 && i !== 5) f.r.visible = false; }); K.P[1].r.position.set(-0.1, 0, -0.35);
  const k = ease(t / BAR); cam(L, KT(lerp(0.85, 0.75, k), 1.5, lerp(0.45, 0.32, k)), KT(-0.25, 1.05, -0.8), 50); return () => {}; };
S[19] = (L, t) => { mode(L, 'eve'); const T = t + 10 + BAR; K.mw.set({ on: 1, t: T, disp: '0:43' }); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i !== 1 && i !== 5) f.r.visible = false; }); const f = K.P[1]; f.r.position.set(-0.05, 0, -0.35);
  const r = ease(clamp(t / 1.4)); f.ar[0].s.rotation.set(-1.25 * r, 0, -0.35 * r); f.ar[0].e.rotation.x = -0.3 * r;
  const k = ease(t / BAR); cam(L, KT(lerp(-0.85, -0.8, k), 1.32, lerp(-0.15, -0.25, k)), KT(0.0, 1.1, -0.8), 48);
  return () => { const p = L.project(mwp(K.mw, -MW / 2 + 0.364, 0.155, 0.24)); if (p) { const c = L.ctx; c.save(); c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 9); c.strokeStyle = '#ff4b3a'; c.lineWidth = 6; c.beginPath(); c.arc(p[0], p[1], 70, 0, 7); c.stroke(); c.restore(); } }; };
// x-ray: waves inside the closed door, the latch starts to move...
function doorWaves(L, t, a) { const P = [[0.11, 0.22, 0.05], [-0.235, 0.1, 0.06], [-0.05, 0.285, 0.07], [0.11, 0.12, 0.06], [-0.12, 0.03, 0.05], [-0.235, 0.2, 0.06]].map((p) => mwp(K.mw, ...p)); wave3(L, P, 0.12, 0.018, null, t * 18, 99, a, '#ff8a3d', 6); }
S[20] = (L, t) => { mode(L, 'eve'); const T = t + 10 + 2 * BAR; const o = 0.05 * ease(clamp((t - 0.3) / 1.4)); K.mw.set({ on: 1, t: T, disp: '0:41', open: o }); kitchenPeople(T, { u: 0 }); K.P.forEach((f) => (f.r.visible = false));
  const k = ease(t / BAR); cam(L, mwp(K.mw, lerp(0.42, 0.36, k), lerp(0.42, 0.36, k), lerp(0.75, 0.6, k)), mwp(K.mw, -0.02, 0.15, 0.15), 46);
  return () => { doorWaves(L, T, 0.85); cutBlack(L, t, BAR - 0.12, BAR - 0.08); }; };
// ---- SECOND DROP: the door swings open and the waves are already gone ----
S[21] = (L, t) => { mode(L, 'kit'); const o = 1.4 * ease(clamp(t / 0.35)); K.mw.set({ on: t < 0.02 ? 1 : 0.6, t: 12, disp: 'STOP', open: o }); kitchenPeople(t, { u: 0 }); K.P.forEach((f) => (f.r.visible = false));
  const k = ease(t / BAR); cam(L, mwp(K.mw, lerp(0.5, 0.6, k), lerp(0.4, 0.45, k), lerp(0.95, 1.2, k)), mwp(K.mw, -0.08, 0.13, 0.1), 50);
  return () => { flash(L, t, 0.6); huge(L, 'WAVES: OFF', 470, 120, '#5fe08a', t, 0.1); src(L, 'FDA · Oregon Health Authority'); }; };
// interlock diagram (2D) over a soft lab view
function interlock(L, t, fail) { const c = L.ctx; c.save(); c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(90, 330, 900, 820, 30); c.fill();
  const pull = ease(clamp((t - 0.25) / 0.6)); c.fillStyle = '#3a3f47'; c.fillRect(130, 400, 90, 700); // door edge
  for (const [k, y] of [[0, 520], [1, 860]]) { const hx = 220 + 260 * (1 - pull) * 0 + 140 - 150 * pull; c.fillStyle = '#c9d6e3'; c.fillRect(220, y - 18, hx - 220, 36); c.fillRect(hx - 30, y - 50, 30, 100);
    const pressed = pull < 0.35; const broken = fail && k === 0; const off = broken ? false : !pressed; c.fillStyle = '#59616b'; c.fillRect(520, y - 70, 190, 140); c.fillStyle = '#8a929c'; c.fillRect(500 - (pressed || broken ? 0 : 30), y - 14, 40, 28);
    c.fillStyle = off ? '#5fe08a' : broken ? '#ff4b3a' : '#ffd23f'; c.beginPath(); c.arc(790, y, 34, 0, 7); c.fill(); L.text(`SWITCH ${k + 1}`, 615, y - 90, 40, '#ffffff', 1, 'center', 'JetBrains Mono', 6); L.text(broken ? 'STUCK' : off ? 'CUT' : 'ON', 880, y + 14, 40, off ? '#5fe08a' : broken ? '#ff4b3a' : '#ffd23f', 1, 'left', 'JetBrains Mono', 6);
    if (broken && t > 0.6) { c.strokeStyle = '#ff4b3a'; c.lineWidth = 12; c.beginPath(); c.moveTo(540, y - 60); c.lineTo(690, y + 60); c.moveTo(690, y - 60); c.lineTo(540, y + 60); c.stroke(); } }
  const magOn = pull < 0.35; c.fillStyle = magOn ? '#ff8a3d' : '#2a2f36'; c.beginPath(); c.roundRect(300, 1010, 480, 90, 20); c.fill(); L.text(magOn ? 'MAGNETRON: ON' : 'MAGNETRON: OFF', 540, 1072, 44, magOn ? '#10161e' : '#5fe08a', 1, 'center', 'JetBrains Mono', 0);
  L.text('DOOR', 175, 380, 34, '#c9d6e3', 1, 'center', 'JetBrains Mono', 6); c.restore(); }
S[22] = (L, t) => { mode(L, 'lab'); labOn(0, 0, 0, { door: true, open: 0.9 }); K.big.ctrl.visible = true; K.big.right.visible = true; K.big.mag.visible = K.big.guide.visible = false;
  cam(L, LAB.clone().add(v3(1.4, 1.5, 2.8)), LAB.clone().add(v3(0, 1.2, 0)), 50); return () => { interlock(L, t, false); src(L, 'FDA · Oregon Health Authority'); }; };
S[23] = (L, t) => { mode(L, 'lab'); labOn(0, 0, 0, { door: true, open: 0.9 }); K.big.ctrl.visible = true; K.big.right.visible = true; K.big.mag.visible = K.big.guide.visible = false;
  cam(L, LAB.clone().add(v3(1.2, 1.45, 2.6)), LAB.clone().add(v3(0, 1.2, 0)), 50); return () => { interlock(L, t, true); }; };
// ---- 1940s radar lab: the melted candy bar ----
function eng(t, x, z, yaw, m = 'look', o = {}) { const f = K.eng; f.r.visible = true; f.r.position.set(OLD.x + x, 0, OLD.z + z); f.r.rotation.set(0, yaw, 0); f.pose(m, t * 4, o); f.r.position.sub(OLD); }
S[24] = (L, t) => { mode(L, 'old'); eng(t, -0.3 + 0.3 * t, 0.2, Math.PI - 0.3, 'walk'); K.eng.pose('walk', t * 5.5); K.oldGlow.material.opacity = 0.25 + 0.1 * Math.sin(t * 20); const k = ease(t / BAR);
  cam(L, OLD.clone().add(v3(lerp(1.7, 1.4, k), 1.5, lerp(2.9, 2.5, k))), OLD.clone().add(v3(-0.1, 1.05, -0.6)), 50); return () => { sepia(L); label(L, '1940s · RADAR LAB', 540, 470, seg(t, 0.1, 0.4), '#ffd9a0'); src(L, 'APS News · IEEE Spectrum'); }; };
S[25] = (L, t) => { mode(L, 'old'); eng(t, 0.25, -0.2, Math.PI + 0.15, 'walk'); K.eng.pose('walk', 0.4); K.oldGlow.material.opacity = 0.3 + 0.12 * Math.sin(t * 22); const k = ease(t / BAR);
  cam(L, OLD.clone().add(v3(lerp(1.2, 1.05, k), 1.4, lerp(0.7, 0.55, k))), OLD.clone().add(v3(0.15, 1.1, -0.8)), 50); return () => { sepia(L); label(L, 'MAGNETRON', 700, 560, seg(t, 0.2, 0.5), '#ffd9a0'); }; };
function candy(L, t, m) { const c = L.ctx, x = 540, y = 760, R = 290; c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = '#d8cdb6'; c.fill(); c.clip(); c.fillStyle = '#c9bca2'; for (let i = 0; i < 14; i++) c.fillRect(x - R, y - R + i * 44, 2 * R, 3);
  c.fillStyle = '#5a3620'; const w = 380, h = 150, sag = 60 * m; c.beginPath(); c.moveTo(x - w / 2, y - h / 2); c.lineTo(x + w / 2, y - h / 2); c.lineTo(x + w / 2, y + h / 2 - 10 * m);
  for (let i = 8; i >= 0; i--) { const xx = x - w / 2 + (w * i) / 8; c.lineTo(xx, y + h / 2 + sag * (0.5 + 0.5 * Math.sin(i * 2.1)) * (i % 2 ? 1 : 0.4)); } c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,15,5,0.6)'; c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w / 2 + (w * i) / 4, y - h / 2); c.lineTo(x - w / 2 + (w * i) / 4, y + h / 2 - 20 * m); c.stroke(); } c.restore();
  c.save(); c.lineWidth = 12; c.strokeStyle = '#f2e6cc'; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.restore(); }
S[26] = (L, t) => { mode(L, 'old'); eng(t, 0.25, -0.2, Math.PI + 0.15, 'walk'); K.eng.pose('walk', 0.4); K.oldGlow.material.opacity = 0.3; cam(L, OLD.clone().add(v3(-0.2, 1.2, 0.9)), OLD.clone().add(v3(0.25, 1.0, -0.2)), 46);
  return () => { sepia(L); candy(L, t, ease(clamp(t / 1.7)) * 0.6); label(L, 'IN HIS POCKET', 540, 400, seg(t, 0.1, 0.4), '#ffd9a0'); }; };
S[27] = (L, t) => { mode(L, 'old'); eng(t, 0.25, -0.2, Math.PI + 0.15, 'look', { u: 0 }); K.eng.hd.rotation.x = 0.6; K.oldGlow.material.opacity = 0.3; cam(L, OLD.clone().add(v3(-0.2, 1.2, 0.9)), OLD.clone().add(v3(0.25, 1.0, -0.2)), 46);
  return () => { sepia(L); candy(L, t, 0.6 + 0.4 * ease(clamp(t / 1.2))); if (t > 0.3) huge(L, 'MELTED', 1180, 110, '#ffd9a0', t, 0.35); }; };
S[28] = (L, t) => { mode(L, 'old'); const f = K.rrMan; f.r.visible = true; f.r.position.set(3.95, 0, -0.75); f.r.rotation.set(0, -0.4, 0); f.pose('look', 0, { u: 0 }); f.hd.rotation.x = -0.25; const k = ease(t / BAR);
  cam(L, OLD.clone().add(v3(lerp(3.4, 3.5, k), 1.05, lerp(3.4, 3.0, k))), OLD.clone().add(v3(3.5, 0.92, -0.8)), 48);
  return () => { sepia(L); const p0 = L.project(OLD.clone().add(v3(2.82, 0, -0.55))), p1 = L.project(OLD.clone().add(v3(2.82, 1.75, -0.55))); if (p0 && p1) { const c = L.ctx; c.save(); c.globalAlpha = seg(t, 0.3, 0.6); c.strokeStyle = '#ffd9a0'; c.lineWidth = 6; c.beginPath(); c.moveTo(p0[0] - 30, p0[1]); c.lineTo(p1[0] - 30, p1[1]); c.moveTo(p0[0] - 45, p0[1]); c.lineTo(p0[0] - 15, p0[1]); c.moveTo(p1[0] - 45, p1[1]); c.lineTo(p1[0] - 15, p1[1]); c.stroke(); c.restore(); }
    label(L, 'THE FIRST MICROWAVE OVEN', 540, 420, seg(t, 0.2, 0.5), '#ffd9a0', 40); src(L, 'APS News · IEEE Spectrum'); }; };
// ---- today: a tiny leak, far below the limit, on the Wi-Fi band ----
function leak(t, amt) { const o = new THREE.Object3D(); for (let i = 0; i < 90; i++) { const u = (t * 0.6 + hash(i, 1)) % 1, e = hash(i, 2), side = Math.floor(hash(i, 3) * 3); const lx = side === 0 ? -MW / 2 + 0.004 + 0.384 * e : side === 1 ? -MW / 2 + 0.384 : -MW / 2 + 0.384 * e, ly = side === 1 ? 0.02 + 0.27 * e : side === 0 ? MH - 0.002 : 0.004; const p = mwp(K.mw, lx, ly, MD / 2 + 0.025 + u * 0.09); o.position.copy(p); o.scale.setScalar(amt * (1 - u)); o.updateMatrix(); K.leak.setMatrixAt(i, o.matrix); } K.leak.instanceMatrix.needsUpdate = true; K.leak.visible = amt > 0; }
S[29] = (L, t) => { mode(L, 'kit'); const T = t + 30; K.mw.set({ on: 1, t: T, disp: '2:10' }); leak(T, 0.75); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i < 5) f.r.visible = false; }); const k = ease(t / BAR);
  cam(L, mwp(K.mw, lerp(0.45, 0.4, k), lerp(0.35, 0.3, k), lerp(0.85, 0.7, k)), mwp(K.mw, -0.02, 0.15, 0.2), 48); return () => { label(L, 'TINY LEAK', 540, 470, seg(t, 0.3, 0.6), '#ff8a3d'); }; };
S[30] = (L, t) => { mode(L, 'kit'); const T = t + 30 + BAR; K.mw.set({ on: 1, t: T, disp: '2:08' }); leak(T, 0.7); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i < 5) f.r.visible = false; });
  cam(L, mwp(K.mw, 0.55, 0.5, 1.15), mwp(K.mw, -0.02, 0.15, 0.2), 48); return () => { label(L, 'LEGAL LIMIT: 5 mW/cm² AT 5 cm', 540, 430, seg(t, 0.1, 0.4), '#ffffff', 40); label(L, 'FAR BELOW HARMFUL LEVELS', 540, 520, seg(t, 0.5, 0.8), '#5fe08a', 40); src(L, 'FDA · Oregon Health Authority'); }; };
S[31] = (L, t) => { mode(L, 'kit'); const T = t + 30 + 2 * BAR; K.mw.set({ on: 1, t: T, disp: '2:06' }); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i < 5) f.r.visible = false; }); K.rLed.material.color.set(Math.sin(T * 13) > 0 ? 0x5fe08a : 0x1b3a26); const k = ease(t / BAR);
  cam(L, KT(-0.9, lerp(1.5, 1.45, k), lerp(1.9, 1.7, k)), KT(-0.9, 1.25, -1.1), 70);
  return () => { const pr = L.project(KT(-1.75, 1.5, -1.2)), pm = L.project(mwC()); if (pr) { rings2(L, pr[0], pr[1], T, '#6fd3ff', 1); label(L, 'WI-FI · 2.4 GHz', clamp(pr[0], 270, 810), pr[1] - 120, seg(t, 0.2, 0.5), '#6fd3ff', 38); } if (pm) { rings2(L, pm[0], pm[1], T + 0.3, '#ff8a3d', 1); label(L, 'MICROWAVE · 2.4 GHz', clamp(pm[0], 300, 780), pm[1] + 170, seg(t, 0.5, 0.8), '#ff8a3d', 38); } src(L, 'Gizmodo · SlashGear'); }; };
function screen(T, bars, spin) { const g = K.scrT.image.getContext('2d'); g.fillStyle = '#20324a'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#e9eef3'; g.fillRect(14, 14, 228, 18); g.fillStyle = '#3d5878'; g.fillRect(14, 44, 140, 90); g.fillStyle = '#e9eef3';
  if (spin) { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(84, 89, 24, T * 7, T * 7 + 4.2); g.stroke(); } else { g.beginPath(); g.moveTo(70, 70); g.lineTo(110, 89); g.lineTo(70, 108); g.fill(); } K.scrT.needsUpdate = true; }
S[32] = (L, t) => { mode(L, 'kit'); const T = t + 30 + 3 * BAR; K.mw.set({ on: 1, t: T, disp: '0:09' }); kitchenPeople(T, { u: 0 }); K.P.forEach((f, i) => { if (i !== 5) f.r.visible = false; }); const stut = Math.floor(T * 3) % 3; screen(T, stut, t > 0.4); const k = ease(t / BAR);
  cam(L, KT(lerp(2.35, 2.2, k), 1.45, lerp(2.1, 1.9, k)), KT(1.45, 0.9, 1.3), 46); return () => { wifi(L, 540, 560, 1.1, t > 0.4 ? [1, 0, 2][stut] : 3, 1, false); if (t > 0.5) huge(L, 'BUFFERING...', 330, 90, '#ffd23f', t, 0.55); }; };
// slogan: ding, logo stamp over the whole kitchen
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 700, 500, a); }
S[33] = (L, t) => { mode(L, 'kit'); const T = 33 * BAR + t; const done = T > 63.0; K.mw.set({ on: done ? 0.4 : 1, t: T, disp: done ? 'END' : '0:0' + Math.max(0, Math.ceil(63 - T)), open: done ? 1.2 * ease(clamp((T - 63.3) / 0.5)) : 0 }); kitchenPeople(T, { u: 0, chat: true }); K.P[0].r.position.set(-0.75, 0, -0.1); mugIn(K.P[0]); screen(T, 3, false);
  const k = ease(t / BAR); cam(L, KT(lerp(2.3, 2.15, k), 1.6, lerp(1.5, 1.25, k)), KT(-0.3, 1.02, -0.5), 56); return () => { logo(L, T); }; };
function outro(L, t, i) { mode(L, 'kit'); const T = i * BAR + t; K.mw.set({ on: 0.4, t: 0, disp: '12:30', open: 1.2 }); kitchenPeople(T, { u: 0, chat: true }); K.P[0].r.position.set(-0.75, 0, -0.1); mugIn(K.P[0]); steamAt(T, [K.handMug.position.clone().add(v3(0, 0.05, 0))], 0.35); screen(T, 3, false);
  const k = (T - 34 * BAR) / (4 * BAR); cam(L, KT(lerp(2.1, 1.75, k), lerp(1.58, 1.45, k), lerp(1.2, 0.75, k)), KT(-0.3, 1.02, lerp(-0.5, -0.65, k)), 56); return () => { logo(L, T); }; }
for (let i = 34; i < KEYS.length; i++) S[i] = (L, t) => outro(L, t, i);

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 4 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
