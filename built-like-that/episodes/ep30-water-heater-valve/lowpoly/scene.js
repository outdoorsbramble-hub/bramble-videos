// ep30 Why does your water heater have this little valve? — music-hook format (owner 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (58 frames = 1.933 s, 124 BPM, four-on-the-floor). Drop at 5.8 s (bar 3) — keeps ep29's earlier drop (~6 s) so it can be judged on 3 reels.
// HOOK LAB change vs ep28/ep29: frame 0 is a HARD, CLOSE BREAK (a garage roof bursting open with a tank blasting out) instead of a slow hazard (rings, a snag).
// Hook over the pre-drop (bars 0-2): back-garden party, the garage roof bursts, the water heater rockets up, people look up; black before it comes down;
// calm garage, the real heater, push in to its little valve. DROP bar 3 (bright pale-blue studio, x-ray heater). Quiet dip bars 17-19 (dim red: pressure +
// heat climbing), second drop bar 20 (the valve pops). Sets: GARDEN at the origin (house, garage, lawn, party), STUDIO at x +150.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { Dust, Debris } from '/engine/lowpoly/world.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep30-water-heater-valve/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const LAB = v3(150, 0, 0);
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.8, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
const cam = (L, E, T, fov = 50) => L.look(E, T, fov);

// ================= the water heater (local: floor centre; valve on the +x side near the top; discharge pipe down to 15 cm above the floor) =================
class Heater {
  constructor(par, pos) {
    const g = (this.g = new THREE.Group()); g.position.copy(pos); par.add(g); const R = (this.R = 0.3), H = (this.H = 1.5);
    this.jM = mat(0xeee8dc, { roughness: 0.42, side: THREE.DoubleSide, transparent: true, opacity: 1 });
    this.jacket = add(g, new THREE.CylinderGeometry(R, R, H, 40, 1, true), this.jM, 0, H / 2 + 0.08, 0);
    const top = add(g, new THREE.SphereGeometry(R, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.jM, 0, H + 0.08, 0); top.scale.y = 0.22;
    box(g, 0.1, 0.03, 0.002, mat(0x3a7bd5), 0, 1.0, R + 0.001).visible = false;
    add(g, new THREE.CylinderGeometry(R * 1.02, R * 1.04, 0.08, 40), mat(0x8e959c, { roughness: 0.5 }), 0, 0.04, 0);
    const plate = add(g, new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshStandardMaterial({ map: tex(128, 84, (q, w, h) => { q.fillStyle = '#f7f3ea'; q.fillRect(0, 0, w, h); q.fillStyle = '#c23a2b'; q.fillRect(0, 0, w, 16); q.fillStyle = '#333'; for (let i = 0; i < 5; i++) q.fillRect(10, 26 + i * 11, 70 + 30 * hash(i, 2), 4); }), roughness: 0.6 }), 0, 1.05, R + 0.003);
    plate.castShadow = false; this.plate = plate;
    const cu = (this.cu = mat(0xc98552, { roughness: 0.38, metalness: 0.2 }));
    for (const dx of [-0.13, 0.13]) add(g, new THREE.CylinderGeometry(0.019, 0.019, 1.2, 10), cu, dx, H + 0.08 + 0.6, 0);
    // inside (x-ray): steel liner, water, two heating elements, thermostat, the valve's temperature probe
    this.inM = mat(0xb4c0cc, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, roughness: 0.4 });
    this.liner = add(g, new THREE.CylinderGeometry(R * 0.86, R * 0.86, H * 0.93, 32, 1, true), this.inM, 0, H / 2 + 0.08, 0); this.liner.castShadow = false;
    this.wM = mat(0x3d9be0, { transparent: true, opacity: 0.62, roughness: 0.2, depthWrite: false, emissive: 0x0a2a44 });
    this.water = add(g, new THREE.CylinderGeometry(R * 0.84, R * 0.84, H * 0.86, 32), this.wM, 0, H * 0.45 + 0.1, 0); this.water.castShadow = false;
    this.eM = mat(0x6a4a3a, { emissive: 0xff5a14, emissiveIntensity: 0, roughness: 0.5 }); this.el = [];
    for (const y of [0.38, 1.12]) { const e = add(g, new THREE.TorusGeometry(0.09, 0.016, 8, 24, Math.PI * 1.7), this.eM, 0, y, 0.12); e.rotation.x = Math.PI / 2; e.castShadow = false; this.el.push(e); }
    this.probe = add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), mat(0xd4a64a, { roughness: 0.35 }), R - 0.15, H - 0.12, 0); this.probe.rotation.z = Math.PI / 2;
    // thermostat panel (always visible) with a status lamp
    this.th = box(g, 0.13, 0.19, 0.03, mat(0xdcd5c7, { roughness: 0.5 }), 0, 0.5, R + 0.004);
    this.lamp = add(g, new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: 0x5fe08a }), 0.035, 0.55, R + 0.025); this.lamp.castShadow = false;
    // the T&P valve: brass body out of the side, test lever on top, discharge pipe bending down to 15 cm above the floor
    const brass = (this.brass = mat(0xd9aa48, { roughness: 0.32, metalness: 0.22 })), vy = (this.vy = H - 0.12);
    const vg = (this.vg = new THREE.Group()); vg.position.set(R, vy, 0); g.add(vg);
    const body = add(vg, new THREE.CylinderGeometry(0.042, 0.042, 0.15, 18), brass, 0.075, 0, 0); body.rotation.z = Math.PI / 2;
    add(vg, new THREE.CylinderGeometry(0.03, 0.036, 0.09, 16), brass, 0.11, 0.07, 0);
    add(vg, new THREE.CylinderGeometry(0.026, 0.026, 0.07, 16), brass, 0.11, -0.05, 0);
    this.lever = new THREE.Group(); this.lever.position.set(0.085, 0.118, 0); vg.add(this.lever);
    box(this.lever, 0.11, 0.012, 0.028, mat(0x2a2c30, { roughness: 0.5 }), 0.055, 0, 0);
    const pts = [v3(R + 0.11, vy - 0.08, 0), v3(R + 0.11, vy - 0.2, 0), v3(R + 0.11, 0.6, 0), v3(R + 0.11, 0.15, 0)];
    add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.019, 10, false), cu);
    this.outL = v3(R + 0.11, 0.15, 0);
    this.stM = mat(0x8fd0ff, { transparent: true, opacity: 0.75, emissive: 0x2a6fa0, roughness: 0.1 });
    this.stream = add(g, new THREE.CylinderGeometry(0.014, 0.024, 0.15, 10), this.stM, R + 0.11, 0.075, 0); this.stream.castShadow = false;
    this.drip = add(g, new THREE.SphereGeometry(0.02, 12, 8), mat(0x8fd0ff, { emissive: 0x2a6fa0, roughness: 0.1 }), R + 0.11, 0.13, 0); this.drip.castShadow = false; this.pud = add(g, new THREE.CircleGeometry(0.09, 20), mat(0x3f7fb0, { roughness: 0.08, transparent: true, opacity: 0.9, emissive: 0x10304a }), R + 0.11, 0.004, 0); this.pud.rotation.x = -Math.PI / 2; this.pud.castShadow = false;
    this.inside = [this.liner, this.water, ...this.el, this.probe];
  }
  set(o = {}) {
    const x = o.xray ?? 0; this.jM.opacity = 1 - 0.88 * x; this.jM.depthWrite = x < 0.05; this.inside.forEach((m) => (m.visible = x > 0.05)); this.plate.visible = x < 0.5;
    this.eM.emissiveIntensity = 2.6 * (o.heat ?? 0); this.eM.color.set((o.heat ?? 0) > 0.2 ? 0xff8a3d : 0x6a4a3a);
    const hot = o.hot ?? 0; this.wM.color.setRGB(lerp(0.2, 0.95, hot), lerp(0.6, 0.38, hot), lerp(0.95, 0.22, hot)); this.wM.emissive.copy(this.wM.color).multiplyScalar(0.38 + 0.3 * hot);
    this.lamp.material.color.set(o.stuck ? 0xff3b2a : 0x5fe08a); this.lever.rotation.z = 0.95 * (o.open ?? 0) + (o.tremble ?? 0) * 0.05 * Math.sin((o.t ?? 0) * 60);
    const b = 1 + 0.035 * (o.bulge ?? 0); this.jacket.scale.set(b, 1, b); this.g.position.x = this.base.x + (o.shake ?? 0) * 0.006 * Math.sin((o.t ?? 0) * 71);
    this.stream.visible = (o.flow ?? 0) > 0.02; this.stream.scale.set(1, 1, 1); this.stM.opacity = 0.75 * (o.flow ?? 0);
    const d = o.drip; this.pud.visible = d !== undefined; this.drip.visible = d !== undefined && d >= 0; if (this.drip.visible) { const u = d % 1.2; this.drip.position.y = u < 0.7 ? 0.13 : 0.13 - 4.9 * (u - 0.7) ** 2 * 1.8; this.drip.scale.setScalar(u < 0.7 ? 0.5 + u * 0.7 : 1); if (this.drip.position.y < 0.0) this.drip.visible = false; }
  }
  W(x, y, z) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v3(x, y, z)); }
  valveW(dx = 0.08, dy = 0, dz = 0) { return this.W(this.R + dx, this.vy + dy, dz); }
  outW() { return this.W(this.outL.x, this.outL.y, this.outL.z); }
}

// ================= people =================
function stand(f, p, yaw, o = {}) { f.r.visible = true; f.r.position.copy(p); f.r.rotation.set(0, yaw, 0); f.pose('walk', 0); f.b.position.y = 0;
  if (o.cup) { const a = f.ar[1]; a.s.rotation.set(-0.45, 0, 0.1); a.e.rotation.x = -1.3; }
  if (o.wave) { const a = f.ar[0]; a.s.rotation.set(-0.6 - 0.25 * Math.sin(o.wave), 0, -0.2); a.e.rotation.x = -0.9; }
  if (o.lean) f.b.rotation.x = o.lean; if (o.head) f.hd.rotation.y = o.head; if (o.down) f.hd.rotation.x = o.down; f.b.rotation.z = (o.sway ?? 0) * 0.03; }
// party guests: [x, z, seed, calm yaw (towards the table), hook reaction]
const TBL = v3(1.4, 0, 7.2), BBQ = v3(-2.6, 0, 6.2);
const GU = [[0.2, 6.3, 311, 'look'], [2.7, 6.5, 326, 'look'], [0.6, 8.4, 341, 'run'], [2.4, 8.3, 356, 'look'], [-2.6, 7.2, 371, 'look'], [4.2, 7.6, 386, 'run'], [-1.0, 9.6, 401, 'look'], [3.6, 9.9, 416, 'look']];
function guests(t, m) { K.gu.forEach((f, i) => { const [x, z, , re] = GU[i]; const p = v3(x, 0, z); f.r.visible = true;
    if (m === 'calm') { const at = i === 4 ? BBQ : TBL; const yaw = Math.atan2(at.x - x, at.z - z); stand(f, p, yaw, { cup: i % 3 === 1, wave: i % 4 === 0 ? t * 3 + i : null, sway: Math.sin(t * 1.3 + i), head: 0.25 * Math.sin(t * 0.7 + i * 2) }); return; }
    const yaw = Math.atan2(-x, -z);
    if (re === 'run') { const u = clamp((t + 0.6) / 2.5); p.add(v3(Math.sign(x - 1) * 1.4 * u, 0, 1.6 * u)); f.r.position.copy(p); f.r.rotation.set(0, yaw + Math.PI, 0); f.pose('run', (t + i) * 9, { back: 0.9 * (i % 2 ? 1 : -1) }); return; }
    f.r.position.copy(p); f.r.rotation.set(0, yaw + 0.15 * (hash(i, 3) - 0.5), 0); f.pose('look', t * 4 + i, { u: 0.55 + 0.45 * hash(i, 4) }); f.b.rotation.x = -0.1; }); }

// ================= sets =================
const GAR = v3(0, 0, 0), GW = 4.2, GD = 4.6, GH = 2.6, RIDGE = 3.5; // garage: ridge along x, front (door) faces +z towards the garden
function gable(par, m, x) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x, GH, -GD / 2 - 0.1, x, GH, GD / 2 + 0.1, x, RIDGE, 0], 3)); g.computeVertexNormals(); return add(par, g, m); }
function buildGarden(L) {
  const R = (K.gd = new THREE.Group()); L.scene.add(R);
  const grass = tex(256, 256, (g, w, h) => { g.fillStyle = '#6aa84a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = `hsl(${92 + 14 * hash(i, 1)},${38 + 12 * hash(i, 2)}%,${34 + 14 * hash(i, 3)}%)`; g.fillRect(hash(i, 4) * w, hash(i, 5) * h, 2, 5); } for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, i * 32, w, 16); } }, [24, 24]);
  const fl = add(R, new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }), 0, 0, 10); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const pav = tex(256, 256, (g, w, h) => { g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.fillStyle = `hsl(35,${8 + 6 * hash(i, k)}%,${66 + 8 * hash(k, i)}%)`; g.fillRect(i * 64 + 2, k * 64 + 2, 60, 60); } }, [4, 3]);
  const pt = add(R, new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ map: pav, roughness: 0.8 }), 1.0, 0.01, 7.6); pt.rotation.x = -Math.PI / 2; pt.castShadow = false;
  // garage: siding walls, a big door opening at the front, roof halves that can be blown off
  const side = tex(128, 128, (g, w, h) => { g.fillStyle = '#9fbccd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = '#86a4b6'; g.fillRect(0, i * 16 + 13, w, 3); } }, [3, 2]);
  const wm = (K.wallM = new THREE.MeshStandardMaterial({ map: side, roughness: 0.7, side: THREE.DoubleSide })), trim = mat(0xf4f1ea);
  const G = (K.gar = new THREE.Group()); G.position.copy(GAR); R.add(G);
  box(G, GW, GH, 0.12, wm, 0, GH / 2, -GD / 2); box(G, 0.12, GH, GD, wm, -GW / 2, GH / 2, 0); box(G, 0.12, GH, GD, wm, GW / 2, GH / 2, 0);
  box(G, 0.7, GH, 0.12, wm, -GW / 2 + 0.35, GH / 2, GD / 2); box(G, 0.7, GH, 0.12, wm, GW / 2 - 0.35, GH / 2, GD / 2); box(G, GW, 0.45, 0.12, wm, 0, GH - 0.225, GD / 2);
  box(G, 2.9, 0.08, 0.16, trim, 0, GH - 0.45, GD / 2 + 0.02); for (const x of [-1.45, 1.45]) box(G, 0.08, GH - 0.45, 0.16, trim, x, (GH - 0.45) / 2, GD / 2 + 0.02);
  gable(G, wm, -GW / 2); gable(G, wm, GW / 2);
  const shing = tex(128, 128, (g, w, h) => { g.fillStyle = '#4f4542'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) { g.fillStyle = `hsl(10,${8 + 8 * hash(i, k)}%,${22 + 10 * hash(k, i)}%)`; g.fillRect(k * 22 + (i % 2) * 11, i * 16, 20, 14); } }, [3, 2]);
  const rm = mat(0xffffff, { map: shing, roughness: 0.85 }); const sl = Math.hypot(GD / 2 + 0.25, RIDGE - GH + 0.08), an = Math.atan2(RIDGE - GH + 0.08, GD / 2 + 0.25);
  K.roof = [1, -1].map((d) => { const p = new THREE.Group(); G.add(p); const m = box(p, GW + 0.4, 0.1, sl, rm, 0, 0, 0); p.userData = { y: (RIDGE + GH - 0.08) / 2 + 0.05, z: d * (GD / 2 + 0.25) / 2, rx: d * an }; return p; });
  // interior: ceiling bulb, shelf with tins, workbench, a bike-ish shape kept simple
  K.bulb = new THREE.PointLight(0xffe7c4, 0, 9, 1.4); K.bulb.position.set(0.3, GH - 0.2, -0.2); G.add(K.bulb);
  add(G, new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff3d8 }), 0.3, GH - 0.15, -0.2).castShadow = false;
  const wood = mat(0x9a6b42, { roughness: 0.8 }); box(G, 1.4, 0.06, 0.5, wood, -1.3, 0.9, -1.95); for (const x of [-1.9, -0.7]) box(G, 0.06, 0.9, 0.06, wood, x, 0.45, -1.8);
  box(G, 0.06, 1.4, 0.4, wood, 1.95, 1.4, -1.2); for (let i = 0; i < 3; i++) box(G, 0.4, 0.04, 1.4, wood, 1.85, 0.9 + i * 0.45, -1.2);
  for (let i = 0; i < 6; i++) add(G, new THREE.CylinderGeometry(0.07, 0.07, 0.16, 14), mat([0xd94f3a, 0x3f7fc1, 0xf2c230, 0x5fa86a][i % 4]), 1.85, 1.02 + Math.floor(i / 3) * 0.45, -1.6 + (i % 3) * 0.32);
  const flr = add(G, new THREE.PlaneGeometry(GW - 0.1, GD - 0.1), mat(0x9a958c, { roughness: 0.9 }), 0, 0.012, 0); flr.rotation.x = -Math.PI / 2; flr.castShadow = false;
  K.gh = new Heater(G, v3(-0.35, 0, -1.4)); K.gh.base = K.gh.g.position.clone();
  // the house next to it
  const hw = tex(256, 256, (g, w, h) => { g.fillStyle = '#efe4d2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { const x = 30 + i * 128, y = 40 + k * 120; g.fillStyle = '#ffffff'; g.fillRect(x - 6, y - 6, 80, 76); g.fillStyle = '#7fb2d6'; g.fillRect(x, y, 68, 64); g.fillStyle = '#ffffff'; g.fillRect(x + 32, y, 4, 64); g.fillRect(x, y + 30, 68, 4); } }, [2, 1]);
  const H0 = new THREE.Group(); H0.position.set(-8.4, 0, -1.5); R.add(H0); box(H0, 9, 5.2, 8, new THREE.MeshStandardMaterial({ map: hw, roughness: 0.8 }), 0, 2.6, 0);
  const hr = mat(0x6b4a3e, { roughness: 0.85 }); for (const d of [1, -1]) { const p = box(H0, 9.6, 0.14, 5.0, hr, 0, 6.3, d * 2.05); p.rotation.x = d * 0.62; }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute([4.5, 5.2, -4.1, 4.5, 5.2, 4.1, 4.5, 7.6, 0, -4.5, 5.2, 4.1, -4.5, 5.2, -4.1, -4.5, 7.6, 0], 3)); hg.computeVertexNormals(); add(H0, hg, mat(0xefe4d2, { side: THREE.DoubleSide }));
  box(H0, 1.4, 2.3, 0.1, mat(0x2f6b8a), 2.4, 1.15, 4.02);
  // fence, trees, the party (table with cloth, bbq, bunting)
  const fw = mat(0xb08a5e, { roughness: 0.85 }); for (let i = 0; i < 30; i++) box(R, 0.9, 1.8, 0.06, fw, -14 + i, 0.9, -6.5); for (let i = 0; i < 22; i++) { box(R, 0.06, 1.8, 0.9, fw, 12, 0.9, -6 + i); box(R, 0.06, 1.8, 0.9, fw, -14, 0.9, -6 + i); }
  const leaf = [0x4f8a3c, 0x5f9a44, 0x3f7a36], bark = mat(0x6b4a32);
  for (let i = 0; i < 16; i++) { const a = -1.4 + 2.8 * (i / 15), r = 20 + 9 * hash(i, 1), x = Math.sin(a) * r, z = -Math.cos(a) * r * 0.7 - 4; if (z > 2 && Math.abs(x) < 16) continue;
    const s = 1.2 + hash(i, 2); add(R, new THREE.CylinderGeometry(0.2 * s, 0.28 * s, 2.2 * s, 7), bark, x, 1.1 * s, z); const c = add(R, new THREE.IcosahedronGeometry(1.7 * s, 1), mat(leaf[i % 3], { flatShading: true, roughness: 0.9 }), x, 3.4 * s, z); c.scale.y = 1.2; }
  const cloth = tex(64, 64, (g, w, h) => { for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { g.fillStyle = (i + k) % 2 ? '#e8553d' : '#f7f2e8'; g.fillRect(i * 8, k * 8, 8, 8); } }, [3, 2]);
  box(R, 2.4, 0.06, 1.1, new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.8 }), TBL.x, 0.76, TBL.z); for (const [dx, dz] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) box(R, 0.05, 0.75, 0.05, mat(0xf4f1ea), TBL.x + dx, 0.375, TBL.z + dz);
  for (let i = 0; i < 7; i++) add(R, new THREE.CylinderGeometry(0.12, 0.1, 0.04, 14), mat(0xffffff), TBL.x - 0.9 + i * 0.3, 0.81, TBL.z + (i % 2 ? 0.25 : -0.25));
  add(R, new THREE.CylinderGeometry(0.05, 0.05, 0.25, 10), mat(0x3f9b6c), TBL.x + 0.2, 0.92, TBL.z); add(R, new THREE.CylinderGeometry(0.16, 0.12, 0.14, 14), mat(0xf2b633), TBL.x - 0.4, 0.86, TBL.z);
  add(R, new THREE.SphereGeometry(0.38, 18, 10, 0, 7, Math.PI / 2, Math.PI / 2), mat(0x24262a, { side: THREE.DoubleSide }), BBQ.x, 0.95, BBQ.z); for (let i = 0; i < 3; i++) { const l = box(R, 0.04, 0.95, 0.04, mat(0x24262a), BBQ.x + 0.25 * Math.cos(i * 2.1), 0.47, BBQ.z + 0.25 * Math.sin(i * 2.1)); }
  const bun = [0xe8553d, 0xf2b633, 0x3f9b6c, 0x2f7fc1]; for (let i = 0; i < 14; i++) { const x = 2.2 + i * 0.42, y = 2.35 - 0.25 * Math.sin((i / 13) * Math.PI); const f = add(R, new THREE.ConeGeometry(0.11, 0.24, 3), mat(bun[i % 4], { side: THREE.DoubleSide }), x, y, 5.2); f.rotation.x = Math.PI; f.castShadow = false; }
  K.gu = GU.map((g) => new Fig(R, g[2]));
  K.steam = new Dust(L.scene, 150, 0xf4f6f8); K.steam.p.forEach((m) => { m.material.emissive = new THREE.Color(0x9aa2ac); m.castShadow = false; }); K.smoke = new Dust(L.scene, 30, 0xb8b4ae); K.deb = new Debris(L.scene, 50);
  K.flyer = new Heater(L.scene, v3(0, 0, 0)); K.flyer.base = v3(0, 0, 0); K.flyer.g.visible = false;
}
function buildStudio(L) {
  const R = (K.lab = new THREE.Group()); R.position.copy(LAB); L.scene.add(R);
  const grid = tex(256, 256, (g, w, h) => { g.fillStyle = '#e6f1fa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9d3e8'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }, [30, 30]);
  const fl = add(R, new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.6 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  add(R, new THREE.CylinderGeometry(0.75, 0.8, 0.06, 40), mat(0xffffff, { roughness: 0.5 }), 0, 0.03, 0);
  K.sh = new Heater(R, v3(0, 0.06, 0)); K.sh.base = K.sh.g.position.clone();
  K.labL = new THREE.PointLight(0xff3b2a, 0, 5, 1.5); K.labL.position.set(0.6, 1.2, 0.9); R.add(K.labL);
}

// ================= setup + modes =================
export function setup(L) {
  LL = L; L.sky('#8cc4ec', '#e9f1f4', 60, 260); L.lights(v3(0.5, 1, 0.65), 16); L.camera.far = 500;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun;
  K.bg = { day: grad('#5ea8e0', '#e6f0f2'), lab: grad('#cfe6f7', '#f4f9fc'), dim: grad('#07090d', '#1c0e0e'), in: grad('#5ea8e0', '#e6f0f2') };
  buildGarden(L); buildStudio(L);
}
function mode(L, m) {
  const S = L.scene, base = m === 'lab' || m === 'dim' ? LAB : v3(0, 0, 3); S.background = K.bg[m]; S.fog.color.set(m === 'dim' ? 0x0b0c10 : m === 'lab' ? 0xf2f8fb : 0xe6f0f2); S.fog.near = 40; S.fog.far = 220;
  K.sun.target.position.copy(base); K.sun.position.copy(base).add(v3(9, 16, 11)); const sc = K.sun.shadow.camera; if (sc.right !== 14) { sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix(); }
  const I = { day: [1.25, 2.1], lab: [1.65, 1.6], dim: [0.2, 0.22], in: [1.25, 2.1] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1];
  K.gd.visible = !(m === 'lab' || m === 'dim'); K.lab.visible = !K.gd.visible; K.labL.intensity = 0; K.bulb.intensity = m === 'in' ? 7 : 0;
  K.roof.forEach((p) => { const u = p.userData; p.visible = true; p.position.set(0, u.y, u.z); p.rotation.set(u.rx, 0, 0); });
  K.steam.reset(); K.smoke.reset(); K.deb.reset(); K.flyer.g.visible = false; K.gh.g.visible = true;
  K.gh.set({}); K.sh.set({ xray: 1 }); near(0.03);
}
function partyLife(t) { K.smoke.emit(BBQ.clone().add(v3(0, 0.6, 0)), t - 2.4, t + 0.1, 5, 0.18); }
function particles(t) { K.steam.update(t); K.smoke.update(t); K.deb.update(t); }

// ================= the blast (garden): roof bursts at TB, tank rockets up trailing steam =================
const TB = 0.12, V0 = 21, GR = 9.8;
const tankY = (u) => (u <= 0 ? 0 : V0 * u - 0.5 * GR * u * u);
function blast(L, T, o = {}) { // T = time since the start of the hook timeline
  const u = T - TB, hp = K.gh.g.position.clone().add(GAR);
  if (u > 0) { K.gh.g.visible = false; K.flyer.g.visible = true; K.flyer.set({}); const y = tankY(u) + 0.15; K.flyer.g.position.set(hp.x + 0.25 * u, y, hp.z + 0.1 * u); K.flyer.g.rotation.set(0.25 * u, 0.6 * u, -0.18 * u); }
  else { K.gh.set({ shake: 1, t: T }); }
  // roof halves: lifting at frame 0, then thrown up and outwards
  K.roof.forEach((p, i) => { const d = i ? -1 : 1, ud = p.userData; const w = Math.max(0, u);
    p.position.set((i ? -1 : 1) * 3.4 * w, ud.y + 0.12 + 5.0 * w - 0.5 * GR * w * w + 0.05 * Math.sin(T * 40) * (u < 0 ? 1 : 0), ud.z + d * 0.35 * w); p.rotation.set(ud.rx + d * 0.25 + d * 1.1 * w, 0, (i ? 1 : -1) * 1.3 * w);
    if (p.position.y < 0.1) p.position.y = 0.1; });
  // steam: seeping from the roof seams before the burst, then a trail behind the tank
  K.steam.emit(v3(0, RIDGE + 0.1, 0), -2.2, TB + 0.25, 14, 0.7); K.steam.emit(v3(1.6, GH + 0.2, 1.8), -2.0, TB + 0.2, 5, 0.45); K.steam.emit(v3(-1.6, GH + 0.2, 1.8), -2.0, TB + 0.2, 5, 0.45);
  K.steam.emit((tb) => v3(hp.x + 0.25 * (tb - TB), tankY(tb - TB) - 1.2, hp.z), TB, TB + 1.5, 12, 0.6);
  K.deb.burst(v3(0, RIDGE, 0.3), TB, 34, 7.5);
}

// ================= 2D helpers =================
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
const pt = (L, p) => L.project(p);
function arrowTo(L, x, y, p, col, a, dx = 0, dy = 0) { const q = pt(L, p); if (q && a > 0) L.arrow(x, y, q[0] + dx, q[1] + dy, col, a, 7); }
function ring(L, p, r, col, a, w = 7) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function dimAll(L, a) { L.ctx.fillStyle = `rgba(6,10,16,${a})`; L.ctx.fillRect(0, 0, 1080, 1920); }
// thermometer on the right: v = fill 0..1, the 100°C mark at m
function thermo(L, v, a, m = 0.62) { if (a <= 0) return; const c = L.ctx, x = 935, y0 = 1120, y1 = 470, h = y0 - y1; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.8)'; c.beginPath(); c.roundRect(x - 52, y1 - 70, 104, h + 170, 30); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.roundRect(x - 16, y1, 32, h, 16); c.fill(); const vv = clamp(v), col = vv < m - 0.02 ? '#ffd23f' : '#ff5a4a';
  c.fillStyle = col; c.beginPath(); c.roundRect(x - 16, y0 - h * vv, 32, h * vv, 16); c.fill(); c.beginPath(); c.arc(x, y0 + 30, 34, 0, 7); c.fill();
  const ym = y0 - h * m; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 34, ym); c.lineTo(x + 34, ym); c.stroke(); c.restore();
  L.text('100°C', x - 60, ym + 12, 34, '#ffffff', a, 'right', 'JetBrains Mono', 6); L.text('°C', x, y1 - 20, 32, '#ffffff', a, 'center', 'JetBrains Mono', 5); }
// water pushing OUT on the tank walls (inside the tank, pointing outwards)
function presArrows(L, H, a, t) { if (a <= 0) return; for (let i = 0; i < 6; i++) { const an = (i / 6) * Math.PI * 2 + 0.3, y = 0.45 + (i % 3) * 0.4, k = 0.03 * Math.sin(t * 8 + i);
    const q0 = pt(L, H.W(Math.cos(an) * 0.08, y, Math.sin(an) * 0.08)), q1 = pt(L, H.W(Math.cos(an) * (0.27 + k), y, Math.sin(an) * (0.27 + k))); if (q0 && q1) L.arrow(q0[0], q0[1], q1[0], q1[1], '#ffd23f', a, 8); } }
// pressure pressing down on the water (keeps it from boiling)
function pressDown(L, H, a, t) { if (a <= 0) return; for (let i = 0; i < 5; i++) { const x = -0.18 + i * 0.09, k = 0.03 * Math.sin(t * 7 + i);
    const q0 = pt(L, H.W(x, 1.72 + k, 0.05)), q1 = pt(L, H.W(x, 1.45 + k, 0.05)); if (q0 && q1) L.arrow(q0[0], q0[1], q1[0], q1[1], '#ffd23f', a, 9); } }
function crackLine(L, H, u, a) { if (a <= 0 || u <= 0) return; const c = L.ctx, P = []; for (let i = 0; i <= 14; i++) { const y = 1.25 - i * 0.07, an = Math.PI / 2 + 0.35 + 0.12 * Math.sin(i * 2.7) + (hash(i, 9) - 0.5) * 0.18; P.push(pt(L, H.W(Math.cos(an) * H.R * 1.01, y, Math.sin(an) * H.R * 1.01))); }
  const n = Math.max(2, Math.floor(15 * clamp(u))); c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round'; for (const [w, col] of [[16, 'rgba(255,90,60,0.5)'], [7, '#1a0c08']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); P.slice(0, n).forEach((q, i) => { if (q) i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); } c.restore(); }
function cubes(L, a, g) { if (a <= 0) return; const c = L.ctx; dimAll(L, 0.55 * a); c.save(); c.globalAlpha = a; const s0 = 34, s1 = lerp(s0, 400, ease(g)), x0 = 250, x1 = 540 + 50, yb = 1080;
  c.fillStyle = '#3d9be0'; c.fillRect(x0 - s0 / 2, yb - s0, s0, s0); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.strokeRect(x0 - s0 / 2, yb - s0, s0, s0);
  c.fillStyle = 'rgba(244,246,248,0.92)'; c.fillRect(x1 - s1 / 2, yb - s1, s1, s1); c.strokeStyle = '#ff5a4a'; c.lineWidth = 6; c.strokeRect(x1 - s1 / 2, yb - s1, s1, s1); c.restore();
  label(L, 'WATER', x0, yb + 70, a, '#6fd3ff', 38); label(L, 'STEAM', x1, yb + 70, a * seg(g, 0.4, 0.8), '#ffffff', 38); }

// ================= shots =================
const S = [];
const gh = () => K.gh, sh = () => K.sh;
// --- HOOK (pre-drop): the roof bursts at a garden party, the tank rockets up, people look up; black; calm garage; the little valve
S[0] = (L, t) => { mode(L, 'day'); blast(L, t); guests(t, 'hook'); particles(t); const k = ease(t / BAR), sh2 = 0.05 * Math.exp(-Math.max(0, t - TB) * 3) * Math.sin(t * 50) * (t > TB ? 1 : 0);
  const ty = tankY(Math.max(0, t - TB)); cam(L, v3(2.6 + sh2, 1.35 + 0.8 * k, lerp(13.2, 19.5, k * k)), v3(0.4, Math.max(3.0, 2.5 + 0.5 * ty), 0), lerp(58, 64, k));
  return () => { if (t >= TB) flash(L, t - TB, 0.45); huge(L, t < TB ? 'HISS...' : 'BANG!', 380, 170, '#ff4b3a', t, t < TB ? 0 : TB); }; };
S[1] = (L, t) => { if (t >= 1.0) { calmGarage(L, t - 1.0); return () => { L.ctx.fillStyle = `rgba(4,6,10,${1 - clamp((t - 1.0) / 0.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  mode(L, 'day'); const T = BAR + t; blast(L, T); guests(T, 'hook'); particles(T); const tp = K.flyer.g.position;
  cam(L, tp.clone().add(v3(1.2 - 0.2 * t, 3.5, 2.5 - 0.3 * t)), tp.clone().lerp(TBL.clone().add(v3(0, 0, -2.0)), 0.14), 60);
  return () => { cutBlack(L, t, 0.86, 0.95); }; };
// calm: inside the (intact) garage, sunlit door behind, push in towards the heater's valve
function calmGarage(L, u) { mode(L, 'in'); guests(u + 4, 'calm'); partyLife(u + 4); particles(u + 4); const k = ease(u / (BAR * 1.9)), v = gh().valveW(0.08, -0.05, 0);
  cam(L, v.clone().add(v3(lerp(1.7, 0.55, k), lerp(0.05, 0.02, k), lerp(1.9, 0.62, k))), v.clone().add(v3(lerp(-0.25, 0, k), lerp(-0.25, -0.02, k), 0)), lerp(52, 44, k)); }
S[2] = (L, t) => { calmGarage(L, t + 0.93); const v = gh().valveW(0.09, 0.02, 0);
  return () => { ring(L, v, 70 + 6 * Math.sin(t * 9), '#ffd23f', seg(t, 0.15, 0.4)); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };
// --- DROP: bright studio, x-ray heater
const lab = (L, T, o = {}) => { mode(L, 'lab'); sh().set({ xray: 1, t: T, ...o }); };
S[3] = (L, t) => { lab(L, t, { heat: 0.3 }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 0.85, 0));
  cam(L, c.clone().add(v3(lerp(1.9, 1.6, k), lerp(0.7, 0.55, k), lerp(2.6, 2.3, k))), c, 50 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); const a = seg(t, 0.3, 0.55), b = seg(t, 0.9, 1.15); label(L, 'WATER', 260, 560, a, '#6fd3ff'); arrowTo(L, 260, 590, sh().W(-0.1, 1.0, 0.1), '#6fd3ff', a);
    label(L, 'HEATED', 800, 1150, b, '#ff8a3d'); arrowTo(L, 800, 1110, sh().W(0.05, 0.38, 0.2), '#ff8a3d', b); }; };
S[4] = (L, t) => { lab(L, t, { heat: 0.3 }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 0.85, 0));
  cam(L, c.clone().add(v3(lerp(1.6, 0.7, k), lerp(0.55, 0.9, k), lerp(2.3, 2.5, k))), c, 47);
  return () => { presArrows(L, sh(), seg(t, 0.1, 0.4), t); label(L, 'UNDER PRESSURE', 540, 520, seg(t, 0.15, 0.4), '#ffd23f'); src(L, 'InterNACHI · Watts'); }; };
S[5] = (L, t) => { lab(L, t, { heat: 0.3 * (1 - seg(t, 0.6, 1.0)), hot: 0.25 }); const th = sh().W(0, 0.5, sh().R), k = ease(t / BAR);
  cam(L, th.clone().add(v3(lerp(0.45, 0.35, k), 0.12, lerp(0.85, 0.7, k))), th.clone().add(v3(0, 0.05, 0)), 46);
  return () => { label(L, 'CONTROL', 540, 520, seg(t, 0.1, 0.3), '#ffffff'); label(L, 'HEAT OFF', 540, 640, seg(t, 0.65, 0.85), '#5fe08a'); ring(L, sh().W(0.035, 0.55, sh().R + 0.03), 34, '#5fe08a', seg(t, 0.6, 0.8)); thermo(L, 0.42, seg(t, 0.1, 0.3)); }; };
S[6] = (L, t) => { lab(L, t, { heat: seg(t, 0.15, 0.5), stuck: t > 0.15, hot: 0.3 + 0.2 * seg(t, 0.3, BAR) }); const th = sh().W(0, 0.5, sh().R), k = ease(t / BAR);
  cam(L, th.clone().add(v3(lerp(0.35, 0.9, k), lerp(0.12, 0.45, k), lerp(0.7, 1.5, k))), th.clone().add(v3(0, lerp(0.05, 0.25, k), 0)), 48);
  return () => { if (t >= 0.15) flash(L, t - 0.15, 0.25, '255,80,60'); huge(L, 'STUCK ON', 400, 130, '#ff4b3a', t, 0.15); thermo(L, 0.42 + 0.12 * seg(t, 0.3, BAR), 1); }; };
S[7] = (L, t) => { lab(L, t, { heat: 1, stuck: true, hot: 0.5 + 0.2 * seg(t, 0, BAR) }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 0.8, 0));
  cam(L, c.clone().add(v3(lerp(-1.2, -1.0, k), lerp(0.35, 0.25, k), lerp(1.9, 1.6, k))), c, 48);
  return () => { thermo(L, 0.54 + 0.16 * seg(t, 0, BAR * 0.8), 1); label(L, 'PAST 100°C', 400, 520, seg(t, 0.6, 0.8), '#ff5a4a'); }; };
S[8] = (L, t) => { lab(L, t, { heat: 1, stuck: true, hot: 0.7 + 0.1 * seg(t, 0, BAR) }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 1.35, 0));
  cam(L, c.clone().add(v3(lerp(-0.5, -0.35, k), lerp(0.9, 0.8, k), lerp(0.9, 0.7, k))), c, 46);
  return () => { thermo(L, 0.7 + 0.06 * seg(t, 0, BAR), 1); label(L, 'NO BOILING', 400, 520, seg(t, 0.1, 0.3), '#ffd23f'); }; };
S[9] = (L, t) => { lab(L, t, { heat: 1, stuck: true, hot: 0.85 }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 1.0, 0));
  cam(L, c.clone().add(v3(lerp(1.3, 1.1, k), lerp(1.3, 1.2, k), lerp(1.9, 1.7, k))), c, 48);
  return () => { pressDown(L, sh(), 1, t); label(L, 'PRESSURE HOLDS IT DOWN', 540, 520, seg(t, 0.1, 0.35), '#ffd23f', 40); thermo(L, 0.78, 1); }; };
// what if the tank splits: crack, pressure gone, flash to steam, 1,000x bigger
S[10] = (L, t) => { lab(L, t, { heat: 1, stuck: true, hot: 0.9, bulge: seg(t, 0, 0.6), shake: 1 }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 1.0, 0));
  cam(L, c.clone().add(v3(lerp(0.4, 0.3, k), lerp(0.25, 0.2, k), lerp(1.9, 1.5, k))), c.clone().add(v3(0, 0.05, 0)), 46);
  return () => { crackLine(L, sh(), seg(t, 0.55, 1.0), 1); if (t > 0.55) huge(L, 'CRACK!', 380, 150, '#ff4b3a', t, 0.6); }; };
S[11] = (L, t) => { lab(L, t, { heat: 0.6, stuck: true, hot: 0.9, bulge: 1 }); const k = ease(t / BAR), c = LAB.clone().add(v3(0, 1.0, 0));
  cam(L, c.clone().add(v3(lerp(0.3, 0.35, k), 0.2, lerp(1.5, 1.6, k))), c, 46);
  return () => { crackLine(L, sh(), 1, 1); L.gauge(lerp(0.75, 0, seg(t, 0.15, 0.35)), 1, 'PRESSURE', 0.9, 560); if (t > 0.4) huge(L, 'GONE!', 760, 140, '#ffd23f', t, 0.4); }; };
S[12] = (L, t) => { lab(L, t, { heat: 0, hot: 0.9, bulge: 1 }); K.steam.reset(); for (let i = 0; i < 4; i++) K.steam.emit(sh().W(0.1 * (i % 2 ? 1 : -1), -0.3 + i * 0.35, 0.3), -0.05 + i * 0.06, 1.9, 24, 0.55); K.steam.update(t);
  const k = ease(t / BAR), c = LAB.clone().add(v3(0, 1.1, 0)); cam(L, c.clone().add(v3(lerp(2.2, 2.8, k), lerp(0.9, 1.4, k), lerp(5.6, 7.0, k))), c.clone().add(v3(0, lerp(0.3, 1.0, k), 0)), 52);
  return () => { flash(L, t, 0.7); huge(L, 'STEAM!', 400, 160, '#ffffff', t, 0.05); }; };
S[13] = (L, t) => { lab(L, t, { hot: 0.9 }); K.steam.reset(); for (let i = 0; i < 4; i++) K.steam.emit(sh().W(0.1 * (i % 2 ? 1 : -1), -0.3 + i * 0.35, 0.3), -1.9 + i * 0.06, 0.2, 24, 0.55); K.steam.update(t + 1.9);
  const c = LAB.clone().add(v3(0, 1.7, 0)); cam(L, c.clone().add(v3(1.9, 1.1, 4.8)), c, 52);
  return () => { cubes(L, seg(t, 0, 0.2), seg(t, 0.2, 1.3)); label(L, 'OVER 1,000× BIGGER', 540, 520, seg(t, 0.9, 1.2), '#ff5a4a', 44); src(L, 'National Board (pressure vessels) · Wikipedia'); }; };
// that's what throws a tank through a roof: the blast again, high and wide
S[14] = (L, t) => { mode(L, 'day'); const T = t - 0.12; blast(L, T); guests(T + 0.5, 'hook'); particles(T); const k = ease(t / BAR), tp = K.flyer.g.position;
  cam(L, v3(lerp(15, 14, k), lerp(4.5, 5.0, k), 13.5), v3(lerp(0, 0.3, k), lerp(3.5, Math.max(4, tp.y * 0.6), k), 0), 52);
  return () => { if (T >= TB) flash(L, T - TB, 0.35); src(L, 'InspectAPedia · InterNACHI'); }; };
S[15] = (L, t) => { calmGarage(L, 0.3 + t * 0.4); return null; };
S[16] = (L, t) => { lab(L, t, { heat: 0.3 }); const v = sh().valveW(0.09, 0.02, 0), k = ease(t / BAR);
  cam(L, v.clone().add(v3(lerp(1.4, 0.75, k), lerp(0.3, 0.12, k), lerp(1.6, 0.85, k))), v.clone().add(v3(-0.1, -0.1, 0)), 48);
  return () => { flash(L, t, 0.15); label(L, 'A WAY OUT', 540, 520, seg(t, 0.2, 0.45), '#5fe08a'); arrowTo(L, 540, 560, v, '#5fe08a', seg(t, 0.2, 0.45)); }; };
// --- QUIET DIP (bars 17-19): dim red, the element glowing, pressure + heat climbing, push in to the valve, lever trembling
function dip(L, u) { mode(L, 'dim'); sh().set({ xray: 1, heat: 1, stuck: true, hot: 0.55 + 0.35 * u, bulge: 0.5 * u, tremble: seg(u, 0.75, 1), t: u * 9 }); K.labL.intensity = 1.5 + 2.5 * u; }
S[17] = (L, t) => { const u = (t / BAR) * 0.33; dip(L, u); const c = LAB.clone().add(v3(0, 0.9, 0)); cam(L, c.clone().add(v3(lerp(1.6, 1.4, u * 3), 0.5, lerp(2.4, 2.1, u * 3))), c, 50);
  return () => { L.gauge(0.5 + 0.3 * u, 1, 'PRESSURE', 0.9, 520); thermo(L, 0.55 + 0.3 * u, 0.9); }; };
S[18] = (L, t) => { const u = 0.33 + (t / BAR) * 0.33; dip(L, u); const v = sh().valveW(0.05, 0, 0); cam(L, v.clone().add(v3(1.0, 0.25, 1.1)), v.clone().add(v3(-0.25, -0.3, 0)), 50);
  return () => { L.gauge(0.5 + 0.3 * u, 1, 'PRESSURE', 0.9, 520); thermo(L, 0.55 + 0.3 * u, 0.9); }; };
S[19] = (L, t) => { const u = 0.66 + (t / BAR) * 0.34; dip(L, u); const v = sh().valveW(0.1, 0.06, 0), k = ease(t / BAR); cam(L, v.clone().add(v3(lerp(0.6, 0.42, k), lerp(0.15, 0.1, k), lerp(0.62, 0.45, k))), v, 44);
  return () => { L.gauge(0.5 + 0.4 * u, 1, 'PRESSURE', 0.9, 520); ring(L, v, 64 + 8 * Math.sin(t * 10), '#ff4b3a', 0.4 + 0.5 * seg(t, 0.3, 1.5)); if (t > BAR - 0.1) cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };
// --- SECOND DROP: POP, the valve opens, steam + hot water down the pipe
function venting(T, o = {}) { const H = sh(); K.steam.reset(); const v = H.valveW(0.11, 0.08, 0), out = H.outW(); K.steam.emit(out.clone().add(v3(0.04, -0.62, 0)), 0, 30, 18, 0.22); K.steam.update(T); }
S[20] = (L, t) => { lab(L, t, { heat: 0, hot: 0.85, open: seg(t, 0, 0.12), flow: 1, bulge: 0.5 * (1 - seg(t, 0, 0.6)) }); venting(t); const v = sh().valveW(0.1, 0.0, 0), k = ease(t / BAR);
  cam(L, v.clone().add(v3(lerp(1.5, 1.7, k), lerp(-0.35, -0.45, k), lerp(1.9, 2.2, k))), v.clone().add(v3(0, -0.62, 0)), 50);
  return () => { flash(L, t, 0.7, '120,255,160'); huge(L, 'POP!', 400, 210, '#5fe08a', t, 0.02); L.gauge(lerp(0.9, 0.55, seg(t, 0.1, BAR)), 1, 'PRESSURE', 0.9, 560); }; };
S[21] = (L, t) => { const T = BAR + t; lab(L, T, { heat: 0, hot: 0.8, open: 1, flow: 1 }); venting(T); const v = sh().valveW(0.08, 0.02, 0), k = ease(t / BAR);
  cam(L, v.clone().add(v3(lerp(0.55, 0.45, k), lerp(0.2, 0.15, k), lerp(0.55, 0.45, k))), v.clone().add(v3(-0.05, -0.02, 0)), 44);
  return () => { label(L, '150 PSI', 300, 520, seg(t, 0.35, 0.6), '#ffd23f', 52); label(L, '210°F', 760, 520, seg(t, 1.2, 1.45), '#ffd23f', 52); src(L, 'Watts · This Old House · InterNACHI'); }; };
S[22] = (L, t) => { const T = 2 * BAR + t; lab(L, T, { heat: 0, hot: 0.75, open: 1, flow: 1 }); venting(T); const v = sh().valveW(-0.1, 0, 0), k = ease(t / BAR);
  cam(L, v.clone().add(v3(lerp(0.2, 0.3, k), lerp(0.55, 0.6, k), lerp(0.75, 0.65, k))), v, 44);
  return () => { label(L, 'TEMPERATURE PROBE', 540, 520, seg(t, 0.05, 0.3), '#ff8a3d', 40); arrowTo(L, 540, 555, sh().W(sh().R - 0.2, sh().vy, 0), '#ff8a3d', seg(t, 0.05, 0.3)); label(L, 'PRESSURE SPRING', 540, 1150, seg(t, 0.6, 0.85), '#ffd23f', 40); arrowTo(L, 540, 1110, sh().valveW(0.11, 0.07, 0), '#ffd23f', seg(t, 0.6, 0.85)); src(L, 'This Old House · Watts'); }; };
S[23] = (L, t) => { const T = 3 * BAR + t; lab(L, T, { heat: 0, hot: 0.75 - 0.35 * seg(t, 0, BAR), open: 1, flow: 1 }); venting(T); const k = ease(t / BAR), c = LAB.clone().add(v3(0.25, 0.8, 0));
  cam(L, c.clone().add(v3(lerp(2.0, 1.7, k), lerp(0.4, 0.35, k), lerp(1.4, 1.9, k))), c, 50);
  return () => { L.gauge(lerp(0.5, 0.35, seg(t, 0, BAR)), 1, 'PRESSURE', 0.9, 520); thermo(L, lerp(0.7, 0.5, seg(t, 0, BAR)), 1); label(L, 'HOT WATER OUT', 470, 1150, seg(t, 0.4, 0.65), '#6fd3ff', 42); arrowTo(L, 470, 1110, sh().outW(), '#6fd3ff', seg(t, 0.4, 0.65)); }; };
S[24] = (L, t) => { const T = 4 * BAR + t; lab(L, T, { heat: 0, hot: 0.4, open: 1 - seg(t, 1.2, 1.7), flow: 1 - seg(t, 1.2, 1.7) }); venting(T); const k = ease(t / BAR), c = LAB.clone().add(v3(0.2, 0.9, 0));
  cam(L, c.clone().add(v3(lerp(1.7, 2.3, k), lerp(0.35, 0.6, k), lerp(1.9, 2.4, k))), c, 50);
  return () => { L.gauge(0.33, 1, 'PRESSURE', 0.9, 520); label(L, 'DANGER GONE', 540, 1150, seg(t, 0.5, 0.75), '#5fe08a'); }; };
// the pipe points down at the floor (garage)
function inGarage(L, T) { mode(L, 'in'); guests(T, 'calm'); partyLife(T); particles(T); }
S[25] = (L, t) => { const T = 25 * BAR + t; inGarage(L, T); const o = gh().outW(), k = ease(t / BAR);
  cam(L, o.clone().add(v3(lerp(0.9, 0.75, k), lerp(0.25, 0.3, k), lerp(0.9, 0.75, k))), o.clone().add(v3(0, lerp(0.35, 0.2, k), 0)), 50);
  return () => { const q = pt(L, o); if (q) L.arrow(q[0] + 40, q[1] - 260, q[0] + 6, q[1] + 30, '#5fe08a', seg(t, 0.1, 0.35), 10); label(L, 'POINTS DOWN', 540, 520, seg(t, 0.1, 0.35), '#5fe08a'); label(L, 'AWAY FROM YOU', 540, 640, seg(t, 0.8, 1.05), '#ffffff', 40); src(L, 'This Old House · InterNACHI'); }; };
S[26] = (L, t) => { const T = 26 * BAR + t; inGarage(L, T); const v = gh().valveW(0, -0.4, 0), k = ease(t / BAR);
  cam(L, v.clone().add(v3(lerp(1.6, 1.45, k), lerp(0.2, 0.25, k), lerp(2.3, 2.05, k))), v.clone().add(v3(-0.2, -0.1, 0)), 50);
  return () => { label(L, 'WAITING', 540, 520, seg(t, 0.8, 1.05), '#5fe08a'); }; };
S[27] = (L, t) => { const T = 27 * BAR + t; inGarage(L, T); gh().set({ drip: t + 0.4 }); const o = gh().outW(), k = ease(t / BAR);
  cam(L, o.clone().add(v3(lerp(0.55, 0.45, k), 0.05, lerp(0.55, 0.45, k))), o.clone().add(v3(0, -0.05, 0)), 44);
  return () => { ring(L, gh().W(gh().outL.x, 0.08, 0), 46, '#ff4b3a', 0.8); label(L, 'DRIPPING?', 540, 520, seg(t, 0.1, 0.3), '#ff4b3a', 52); label(L, 'GET IT CHECKED', 540, 640, seg(t, 0.9, 1.1), '#ffd23f', 44); src(L, 'Watts · This Old House'); }; };
S[28] = (L, t) => { const T = 28 * BAR + t; inGarage(L, T); gh().set({ drip: t + 1.0 }); const o = gh().outW(), k = ease(t / BAR);
  cam(L, o.clone().add(v3(lerp(0.45, 0.4, k), lerp(0.05, 0.12, k), lerp(0.45, 0.4, k))), o.clone().add(v3(0, -0.05, 0)), 44);
  return () => { label(L, 'GET IT CHECKED', 540, 640, 1, '#ffd23f', 44); }; };
// slogan + logo, then the held question over the calm garden party (same garden, nothing happens)
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 640, 480, a); }
function wide(L, T, k) { mode(L, 'day'); guests(T, 'calm'); partyLife(T); particles(T); cam(L, v3(lerp(6.5, 5.6, k), lerp(2.2, 2.0, k), lerp(15.5, 14.5, k)), v3(lerp(0.2, 0.4, k), lerp(2.3, 2.1, k), 1.5), 54); }
S[29] = (L, t) => { const T = 29 * BAR + t; wide(L, T, 0.15 * t / BAR); return () => { logo(L, T); }; };
for (let i = 30; i < KEYS.length; i++) S[i] = (L, t) => { const T = i * BAR + t; wide(L, T, 0.15 + 0.85 * clamp((T - 30 * BAR) / ((KEYS.length - 30) * BAR))); return () => { logo(L, T); }; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 3 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
