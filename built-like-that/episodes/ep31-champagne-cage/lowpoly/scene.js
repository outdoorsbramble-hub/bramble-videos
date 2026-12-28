// ep31 Why does champagne have a little wire cage? — music-hook format (owner 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (60 frames = 2.0 s, 120 BPM, 'break' drums, pluck lead, G minor). Drop at 6.0 s (bar 3): keeps the ~6 s drop under test (ep29-ep31).
// HOOK LAB change vs ep28-ep30: STAGING SCALE. Frame 0 is a MACRO of a hand-sized thing people own (a champagne bottle filling the frame, its cork already
// firing) with the party guests flinching right behind it — the old-format IG winner (bottle/padlock/coin) inside the new music hook.
// Sets: PARTY at the origin (New Year's living room), STUDIO at x +40 (warm cream, x-ray bottle), CELLAR at x -40 (candlelit chalk cellar, sepia).
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep31-champagne-cage/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const STU = v3(40, 0, 0), CEL = v3(-40, 0, 0);
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.8, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
const cam = (L, E, T, fov = 50) => L.look(E, T, fov);
const lath = (pts, seg = 40) => new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg);

// ================= the bottle (local: base centre on y 0, 0.30 m tall; cork + cage at the top) =================
const LIP = 0.292, NECK = 0.0145;
const PROF = [[0.001, 0.012], [0.02, 0.018], [0.03, 0.004], [0.043, 0.0], [0.045, 0.02], [0.045, 0.185], [0.041, 0.212], [0.03, 0.236], [0.019, 0.252], [0.0155, 0.265], [NECK, 0.282], [0.0172, 0.287], [0.0175, 0.297], [0.0118, 0.299]];
class Bottle {
  constructor(par, pos, o = {}) {
    const g = (this.g = new THREE.Group()); g.position.copy(pos); par.add(g); this.base = pos.clone();
    this.gM = mat(o.glass ?? 0x1d5a34, { roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.94, side: THREE.DoubleSide });
    this.glass = add(g, lath(PROF), this.gM);
    // label (turns with the bottle) + neck foil collar
    if (o.label !== false) { const lt = tex(512, 128, (q, w, h) => { q.fillStyle = '#f4ead2'; q.fillRect(0, 0, w, h); q.fillStyle = '#b8902e'; q.fillRect(0, 10, w, 6); q.fillRect(0, h - 16, w, 6); for (let i = 0; i < 2; i++) { q.fillStyle = '#3a2a1a'; q.font = 'bold 44px serif'; q.textAlign = 'center'; q.fillText('CUVÉE', 128 + i * 256, 82); } });
      this.lab = add(g, new THREE.CylinderGeometry(0.0455, 0.0455, 0.07, 40, 1, true), mat(0xffffff, { map: lt, roughness: 0.7 }), 0, 0.11, 0); this.lab.castShadow = false; }
    // x-ray contents: liquid + bubbles (only when xray > 0)
    this.liqM = mat(0xf2cf63, { transparent: true, opacity: 0.55, emissive: 0x6a4a10, roughness: 0.15, depthWrite: false });
    this.liq = add(g, lath([[0.001, 0.016], [0.028, 0.01], [0.041, 0.006], [0.042, 0.185], [0.038, 0.21], [0.027, 0.234], [0.016, 0.25], [0.012, 0.258], [0.001, 0.258]], 32), this.liqM); this.liq.castShadow = false;
    const bg = new THREE.IcosahedronGeometry(1, 1); this.bub = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0x7a6430, roughness: 0.1 }), 140); this.bub.castShadow = false; this.bub.frustumCulled = false; g.add(this.bub);
    // cork: plug in the neck + mushroom top
    const ck = (this.corkM = mat(0xc99a62, { roughness: 0.9 }));
    this.cork = new THREE.Group(); g.add(this.cork); add(this.cork, new THREE.CylinderGeometry(0.0108, 0.0104, 0.034, 20), ck, 0, 0.283, 0);
    add(this.cork, lath([[0.001, 0.3], [0.0155, 0.3], [0.0162, 0.31], [0.0158, 0.318], [0.012, 0.322], [0.001, 0.3235]], 24), ck);
    // cage: plaque, 4 legs, ring under the lip, twist loop
    const wire = (this.wireM = mat(0xc9ccd2, { roughness: 0.3, metalness: 0.25 })), gold = (this.capM = mat(0xe0b44a, { roughness: 0.3, metalness: 0.2 }));
    this.plaque = add(this.cork, new THREE.CylinderGeometry(0.0158, 0.0158, 0.0022, 28), gold, 0, 0.3245, 0);
    this.cage = new THREE.Group(); g.add(this.cage); this.legs = [];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, P = (r, y) => v3(Math.cos(a) * r, y, Math.sin(a) * r);
      const leg = add(this.cage, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(0.0145, 0.3245), P(0.0172, 0.316), P(0.0183, 0.302), P(0.0186, 0.292), P(0.0158, 0.2855)]), 16, 0.0007, 6), wire); leg.castShadow = false; this.legs.push(leg); }
    this.ring = add(this.cage, new THREE.TorusGeometry(0.0156, 0.0008, 6, 40), wire, 0, 0.2855, 0); this.ring.rotation.x = Math.PI / 2;
    this.loop = new THREE.Group(); this.loop.position.set(0.0175, 0.2855, 0); this.cage.add(this.loop);
    const lp = add(this.loop, new THREE.TorusGeometry(0.0035, 0.0008, 6, 16), wire, 0.0035, 0, 0); lp.castShadow = false;
    // hand-tied string (cellar)
    const hemp = mat(0xc9ad7a, { roughness: 0.95 }); this.str = new THREE.Group(); this.str.position.y = 0.2855; g.add(this.str);
    add(this.str, new THREE.TorusGeometry(0.0153, 0.0011, 6, 36), hemp).rotation.x = Math.PI / 2;
    for (const a of [0.3, 0.3 + Math.PI / 2]) { const P = (s, r, y) => v3(Math.cos(a) * r * s, y, Math.sin(a) * r * s);
      add(this.str, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(1, 0.0153, 0), P(1, 0.0185, 0.016), P(1, 0.016, 0.033), P(0.5, 0.012, 0.0385), P(-0.5, 0.012, 0.0385), P(-1, 0.016, 0.033), P(-1, 0.0185, 0.016), P(-1, 0.0153, 0)]), 30, 0.0011, 6), hemp).castShadow = false; }
    this.set({});
  }
  set(o = {}) {
    const x = o.xray ?? 0; this.gM.opacity = 0.94 - 0.72 * x; this.gM.depthWrite = x < 0.05; this.liq.visible = this.bub.visible = x > 0.05; if (this.lab) this.lab.visible = x < 0.5;
    this.cork.visible = !o.noCork; this.cork.position.y = o.lift ?? 0; this.cork.rotation.z = (o.wob ?? 0) * 0.04 * Math.sin((o.t ?? 0) * 55);
    const c = o.cage ?? 1; this.cage.visible = c > 0.001 && !o.noCork; this.plaque.visible = (o.cap ?? c) > 0.001 && !o.noCork;
    this.cage.position.y = (o.lift ?? 0) * 0.15; this.legs.forEach((l) => (l.scale.set(1, 1, 1))); this.ring.visible = this.loop.visible = c > 0.999;
    this.legs.forEach((l, i) => (l.visible = c > 0.2 + i * 0.15));
    this.str.visible = !!o.string && !o.noCork; this.str.scale.y = 1 + (o.lift ?? 0) / 0.03;
    this.g.rotation.order = 'ZYX'; this.g.rotation.set(o.rx ?? 0, o.spin ?? 0, o.rz ?? 0); this.g.position.copy(this.base); if (o.shake) this.g.position.x += 0.0025 * Math.sin((o.t ?? 0) * 77) * o.shake;
    if (this.bub.visible) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), t = o.t ?? 0, sp = o.fizz ?? 1;
      for (let i = 0; i < 140; i++) { const h = 0.245, y = 0.02 + ((hash(i, 1) * h + t * (0.05 + 0.06 * hash(i, 2)) * sp) % h), rmax = y < 0.185 ? 0.037 : lerp(0.037, 0.009, clamp((y - 0.185) / 0.06)), r = rmax * Math.sqrt(hash(i, 3)), a = hash(i, 4) * 7 + 0.4 * Math.sin(t * 3 + i);
        p.set(Math.cos(a) * r, y, Math.sin(a) * r); s.setScalar(0.0012 + 0.0022 * hash(i, 5) * (0.7 + 0.6 * y / h)); m.compose(p, q, s); this.bub.setMatrixAt(i, m); } this.bub.instanceMatrix.needsUpdate = true; }
  }
  W(x, y, z) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v3(x, y, z)); }
  top() { return this.W(0, 0.325, 0); }
}
// a loose flying cork (mushroom) for the pops
function flyingCork(par) { const g = new THREE.Group(); par.add(g); const ck = mat(0xc99a62, { roughness: 0.9 }); add(g, new THREE.CylinderGeometry(0.0108, 0.0104, 0.034, 16), ck, 0, -0.017, 0); add(g, new THREE.CylinderGeometry(0.0158, 0.0158, 0.02, 20), ck, 0, 0.01, 0); g.visible = false; return g; }
function flute(par, pos) { const g = new THREE.Group(); g.position.copy(pos); par.add(g); const m = mat(0xe8f4ff, { transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  add(g, lath([[0.001, 0], [0.032, 0.002], [0.033, 0.006], [0.004, 0.01], [0.003, 0.11], [0.012, 0.12], [0.026, 0.17], [0.03, 0.24], [0.029, 0.245]], 24), m).castShadow = false;
  const w = add(g, lath([[0.001, 0.122], [0.012, 0.125], [0.024, 0.17], [0.027, 0.21], [0.001, 0.21]], 20), mat(0xf2cf63, { transparent: true, opacity: 0.7, emissive: 0x5a3a08, depthWrite: false })); w.castShadow = false; return g; }

// ================= particles: foam, glass shards, confetti =================
class Foam { constructor(scene, n = 220) { this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0x8a8070, roughness: 0.4, transparent: true, opacity: 0.92 }), n); this.m.frustumCulled = false; scene.add(this.m); this.n = n; this.src = []; }
  reset() { this.src = []; } emit(p, dir, t0, n = 30, sp = 1) { this.src.push({ p, dir, t0, n, sp }); }
  update(t) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(); let k = 0;
    for (const e of this.src) for (let i = 0; i < e.n && k < this.n; i++) { const tb = e.t0 + i * 0.012, u = t - tb; if (u < 0 || u > 1.3) continue; const a = hash(i, 7) * 7, spd = e.sp * (0.5 + 0.7 * hash(i, 8));
        p.set(e.p.x + (e.dir.x * spd + Math.cos(a) * 0.12) * u, e.p.y + (e.dir.y * spd + 0.05) * u - 1.6 * u * u, e.p.z + (e.dir.z * spd + Math.sin(a) * 0.12) * u); if (p.y < e.p.y - 0.3) continue;
        s.setScalar(0.004 + 0.01 * hash(i, 9) * (0.6 + u)); M.compose(p, q, s); this.m.setMatrixAt(k++, M); }
    s.setScalar(0); M.compose(p.set(0, -50, 0), q, s); for (; k < this.n; k++) this.m.setMatrixAt(k, M); this.m.instanceMatrix.needsUpdate = true; } }
class Shards { constructor(scene, n = 160) { this.m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, emissive: 0x4a6a80, roughness: 0.05, transparent: true, opacity: 0.85 }), n); this.m.frustumCulled = false; scene.add(this.m); this.n = n; this.src = []; }
  reset() { this.src = []; } burst(p, t0, n = 40, sp = 1.6, size = 1, col = null, floor = null) { this.src.push({ p, t0, n, sp, size, floor: floor ?? p.y - 0.12 }); }
  update(t) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e3 = new THREE.Euler(); let k = 0;
    for (const e of this.src) for (let i = 0; i < e.n && k < this.n; i++) { const u = t - e.t0; if (u < 0) continue; const a = hash(i, 3) * 7, el = 0.2 + 0.9 * hash(i, 4), v = e.sp * (0.4 + 0.8 * hash(i, 5)), tt = Math.min(u, 0.9);
        p.set(e.p.x + Math.cos(a) * Math.cos(el) * v * tt, Math.max(e.floor, e.p.y + Math.sin(el) * v * tt - 4.9 * tt * tt), e.p.z + Math.sin(a) * Math.cos(el) * v * tt);
        e3.set(u * 9 * hash(i, 6), u * 7, 0); q.setFromEuler(e3); s.set(1, 0.3, 0.7).multiplyScalar(e.size * (0.004 + 0.009 * hash(i, 7))); M.compose(p, q, s); this.m.setMatrixAt(k++, M); }
    s.setScalar(0); M.compose(p.set(0, -50, 0), q, s); for (; k < this.n; k++) this.m.setMatrixAt(k, M); this.m.instanceMatrix.needsUpdate = true; } }
class Confetti { constructor(par, n = 260) { const C = [0xffd23f, 0xe8e8f0, 0xff7aa8, 0x6fd3ff, 0xf2b633]; this.list = C.map((c) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.022), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.25, roughness: 0.6 }), Math.ceil(n / 5)); m.frustumCulled = false; par.add(m); return m; }); }
  update(t, on = 1) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    this.list.forEach((m, c) => { for (let i = 0; i < m.count; i++) { const j = i * 5 + c, sp = 0.35 + 0.25 * hash(j, 1), y = 3.0 - ((hash(j, 2) * 3.2 + t * sp) % 3.2);
      p.set(-3.5 + 7 * hash(j, 3) + 0.15 * Math.sin(t * 1.5 + j), y, -3.4 + 3.2 * hash(j, 4) + 0.15 * Math.cos(t * 1.3 + j)); e.set(t * (2 + 3 * hash(j, 5)) + j, t * 2 + j, 0); q.setFromEuler(e); s.setScalar(on); M.compose(p, q, s); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; }); } }

// ================= people =================
function stand(f, p, yaw, o = {}) { f.r.visible = true; f.r.position.copy(p); f.r.rotation.set(0, yaw, 0); f.pose('walk', 0); f.b.position.y = 0;
  if (o.cup) { const a = f.ar[1]; a.s.rotation.set(-0.5, 0, 0.1); a.e.rotation.x = -1.35; }
  if (o.wave) { const a = f.ar[0]; a.s.rotation.set(-0.6 - 0.25 * Math.sin(o.wave), 0, -0.2); a.e.rotation.x = -0.9; }
  if (o.lean) f.b.rotation.x = o.lean; if (o.head) f.hd.rotation.y = o.head; f.b.rotation.z = (o.sway ?? 0) * 0.03; }
// guests: [x, z, seed]; table at the origin, guests around the back and sides
const GU = [[-1.3, -1.3, 512], [-0.45, -1.55, 527], [0.4, -1.45, 542], [1.25, -1.25, 557], [-2.0, -0.2, 572], [2.0, -0.3, 587], [-1.0, -2.6, 602], [1.1, -2.7, 617], [0.0, -3.1, 632], [2.6, -1.9, 647]];
function guests(t, m) { guests0(t, m); K.gu.forEach(upright); }
function guests0(t, m) { K.gu.forEach((f, i) => { const [x, z] = GU[i], p = v3(x, 0, z); f.r.visible = true;
    if (m === 'calm') { const yaw = Math.atan2(-x, -z + 0.3) + (i > 5 ? 0.4 * Math.sin(i) : 0); stand(f, p, yaw, { cup: i % 2 === 0, wave: i === 6 || i === 3 ? t * 3 + i : null, sway: Math.sin(t * 1.3 + i), head: 0.3 * Math.sin(t * 0.7 + i * 2) }); return; }
    if (m === 'toast') { stand(f, p, Math.atan2(-x, -z + 0.3), { cup: true, sway: Math.sin(t * 1.3 + i) }); const a = f.ar[1]; a.s.rotation.x = -1.2 - 0.25 * Math.sin(t * 2 + i); return; }
    // hook: flinch back from the table, hands up, lean away
    const u = clamp((t + 0.4 + 0.12 * i) / 0.5); f.r.position.copy(p).add(v3(0.12 * Math.sign(x) * u, 0, -0.25 * u)); f.r.rotation.set(0, Math.atan2(-x, -z + 0.3) + 0.2 * (hash(i, 3) - 0.5), 0);
    f.pose('look', t * 4 + i, { u: (0.55 + 0.45 * hash(i, 4)) * u }); f.b.rotation.x = -0.16 * u; f.hd.rotation.x = -0.15 - 0.2 * hash(i, 5); }); }

// ================= sets =================
function buildParty(L) {
  const R = (K.pa = new THREE.Group()); L.scene.add(R);
  const wood = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a4f32'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = `hsl(24,${38 + 10 * hash(i, 1)}%,${24 + 8 * hash(i, 2)}%)`; g.fillRect(0, i * 32 + 1, w, 30); } }, [6, 6]);
  const fl = add(R, new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.7 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const wall = mat(0x3c3f6e, { roughness: 0.9, side: THREE.DoubleSide }); box(R, 14, 3.2, 0.1, wall, 0, 1.6, -4.2); box(R, 0.1, 3.2, 10, wall, -5.5, 1.6, 0.6); box(R, 0.1, 3.2, 10, wall, 5.5, 1.6, 0.6);
  const ceil = add(R, new THREE.PlaneGeometry(14, 10), mat(0x2a2c4a, { side: THREE.DoubleSide }), 0, 3.2, 0.6); ceil.rotation.x = Math.PI / 2; ceil.castShadow = false;
  // night windows with city lights
  const city = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#283a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const bx = i * 30, bh = 60 + 110 * hash(i, 1); g.fillStyle = '#0d1328'; g.fillRect(bx, h - bh, 26, bh); for (let k = 0; k < 14; k++) if (hash(i, k + 3) > 0.45) { g.fillStyle = hash(i, k) > 0.5 ? '#ffd88a' : '#9fc4ff'; g.fillRect(bx + 4 + (k % 3) * 7, h - bh + 8 + Math.floor(k / 3) * 14, 4, 6); } } });
  for (const x of [-3, 3]) { const wnd = add(R, new THREE.PlaneGeometry(2.0, 1.7), new THREE.MeshBasicMaterial({ map: city }), x, 1.75, -4.14); wnd.castShadow = false; box(R, 2.15, 0.08, 0.06, mat(0xf4f1ea), x, 0.88, -4.12); box(R, 2.15, 0.08, 0.06, mat(0xf4f1ea), x, 2.62, -4.12); box(R, 0.06, 1.8, 0.06, mat(0xf4f1ea), x, 1.75, -4.12); }
  const ban = tex(1024, 160, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); g.font = 'bold 118px Anton, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffd23f'; g.strokeStyle = '#6a4a10'; g.lineWidth = 8; g.strokeText('HAPPY NEW YEAR', w / 2, 128); g.fillText('HAPPY NEW YEAR', w / 2, 128); });
  const bn = add(R, new THREE.PlaneGeometry(2.6, 0.4), new THREE.MeshBasicMaterial({ map: ban, transparent: true }), 0, 2.72, -4.13); bn.castShadow = false;
  // fairy lights (two alternating sets) and balloons
  K.fairy = [new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })];
  for (let i = 0; i < 70; i++) { const u = i / 69, x = -5.2 + 10.4 * u, y = 3.0 - 0.35 * Math.abs(Math.sin(u * Math.PI * 4)); add(R, new THREE.SphereGeometry(0.03, 8, 6), K.fairy[i % 2], x, y, -4.08).castShadow = false; }
  const BC = [0xffd23f, 0xd8d8e4, 0xff7aa8, 0x6fd3ff]; for (let i = 0; i < 9; i++) { const b = add(R, new THREE.SphereGeometry(0.2, 18, 14), mat(BC[i % 4], { roughness: 0.25, metalness: 0.15 }), (i < 5 ? -4.9 : 4.9) + 0.3 * hash(i, 1), 2.6 + 0.3 * hash(i, 2), -3.6 + 0.6 * (i % 5)); b.scale.y = 1.18; }
  // sofa + plant for depth
  box(R, 2.4, 0.45, 0.9, mat(0x8a3b4a), -3.4, 0.25, -3.3); box(R, 2.4, 0.6, 0.25, mat(0x8a3b4a), -3.4, 0.6, -3.7);
  add(R, new THREE.CylinderGeometry(0.2, 0.16, 0.4, 14), mat(0xd9cbb5), 4.4, 0.2, -3.3); add(R, new THREE.IcosahedronGeometry(0.55, 1), mat(0x3f7a36, { flatShading: true }), 4.4, 0.95, -3.3);
  // the table
  const cloth = mat(0xf7f3ec, { roughness: 0.85 }); box(R, 2.6, 0.06, 1.1, cloth, 0, 0.73, 0); box(R, 2.62, 0.3, 1.12, cloth, 0, 0.6, 0); for (const [dx, dz] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) box(R, 0.06, 0.45, 0.06, mat(0x5a3a26), dx, 0.225, dz);
  K.bt = [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0].map((x, i) => new Bottle(R, v3(x, 0.76, i % 2 ? -0.1 : 0.15)));
  K.bt.forEach((b) => (b.home = b.base.clone()));
  K.fl = [[-0.8, 0.3], [-0.4, 0.33], [0.42, 0.32], [0.82, 0.3], [0.0, -0.3], [-0.35, -0.28]].map(([x, z]) => flute(R, v3(x, 0.76, z)));
  K.bucket = new THREE.Group(); K.bucket.position.set(0.95, 0.76, 0.28); R.add(K.bucket); add(K.bucket, lath([[0.001, 0], [0.075, 0], [0.09, 0.2], [0.094, 0.21], [0.086, 0.21], [0.072, 0.012], [0.001, 0.012]], 32), mat(0xd7dce2, { roughness: 0.25, metalness: 0.25, side: THREE.DoubleSide }));
  for (let i = 0; i < 16; i++) { const a = i * 2.399, r = 0.05 + 0.02 * hash(i, 1); const c = box(K.bucket, 0.03, 0.028, 0.03, mat(0xdff3ff, { transparent: true, opacity: 0.8, roughness: 0.05, emissive: 0x3a5a70 }), Math.cos(a) * r, 0.17 + 0.03 * hash(i, 2), Math.sin(a) * r); c.rotation.set(hash(i, 3), hash(i, 4), 0); c.castShadow = false; }
  K.bucket.visible = false; K.ib = new Bottle(K.bucket, v3(0, 0.02, 0)); K.ib.g.rotation.z = 0.25;
  // the host's hands for the safety close-ups (simple toy hands like the Figs': palm + fingers + sleeve)
  const skin = mat(0xe0ab84, { roughness: 0.6 }), slv = mat(0x2f7fc1, { roughness: 0.7 });
  K.hands = [0, 1].map((k) => { const h = new THREE.Group(); R.add(h); const palm = add(h, new THREE.SphereGeometry(0.05, 18, 14), skin); palm.scale.set(1, 0.55, 1.15);
    for (let i = 0; i < 4; i++) { const f = add(h, new THREE.CapsuleGeometry(0.011, 0.04, 4, 8), skin, -0.03 + i * 0.02, -0.02, 0.055); f.rotation.x = 1.0; }
    const s = add(h, new THREE.CylinderGeometry(0.045, 0.05, 0.4, 16), slv, 0, 0.04, -0.24); s.rotation.x = Math.PI / 2; h.visible = false; return h; });
  K.gu = GU.map((g) => new Fig(R, g[2])); K.host = new Fig(R, 661);
  // (round 3, owner: more detail on the people) party costume: striped cone hats, a flute in the right hand
  const HC = ['#ff4b8a', '#ffd23f', '#3fb6ff', '#7b56ff', '#36d17a'];
  K.gu.forEach((f, i) => { if (i !== 8) { const ht = tex(64, 64, (g, w, h) => { g.fillStyle = HC[i % 5]; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) g.fillRect(0, k * 16 + 4, w, 5); });
      const hat = add(f.hd, new THREE.ConeGeometry(0.075, 0.2, 18), mat(0xffffff, { map: ht, roughness: 0.6 }), 0.02, 0.37, -0.01); hat.rotation.z = -0.12 + 0.2 * hash(i, 1); add(f.hd, new THREE.SphereGeometry(0.022, 10, 8), mat(0xffffff), 0.03, 0.475, -0.01); }
    f.cupG = flute(f.ar[1].e, v3(0, -0.3, 0.035)); f.cupG.rotation.x = 0.0; f.cupG.scale.setScalar(1.15); });
  K.party = { lamp: new THREE.PointLight(0xffc98a, 0, 9, 1.3), lamp2: new THREE.PointLight(0xff9ad0, 0, 8, 1.4) }; K.party.lamp.position.set(-1.5, 2.6, 1.2); K.party.lamp2.position.set(2.2, 2.4, -2.5); R.add(K.party.lamp, K.party.lamp2);
  K.fly = flute(R, v3(0, 0, 0)); K.fly.visible = false; K.conf = new Confetti(R); K.cork = [0, 1, 2, 3, 4, 5].map(() => flyingCork(L.scene));
}
function buildStudio(L) {
  const R = (K.st = new THREE.Group()); R.position.copy(STU); L.scene.add(R);
  const tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#fbeedb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8cfa2'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [40, 40]);
  const fl = add(R, new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.55 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  add(R, new THREE.CylinderGeometry(0.16, 0.17, 0.62, 40), mat(0xffffff, { roughness: 0.4 }), 0, 0.31, 0); add(R, new THREE.CylinderGeometry(0.11, 0.16, 0.62, 30), mat(0xffffff, { roughness: 0.4 }), 1.6, 0.31, -0.6);
  K.sb = new Bottle(R, v3(0, 0.62, 0)); K.sf = flute(R, v3(1.6, 0.62, -0.6)); K.sf.scale.setScalar(1.6);
}
function buildCellar(L) {
  const R = (K.ce = new THREE.Group()); R.position.copy(CEL); L.scene.add(R);
  const chalk = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8b994'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + 60 * hash(i, 1)},${80 + 50 * hash(i, 2)},${50 + 40 * hash(i, 3)},0.18)`; g.fillRect(hash(i, 4) * w, hash(i, 5) * h, 3 + 8 * hash(i, 6), 2 + 5 * hash(i, 7)); } }, [6, 2]);
  const cm = new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.95, side: THREE.DoubleSide });
  const vg = new THREE.CylinderGeometry(2.4, 2.4, 14, 32, 1, true, Math.PI / 2, Math.PI); vg.rotateX(Math.PI / 2); const vault = add(R, vg, cm, 0, 1.0, -2); vault.castShadow = false; box(R, 0.1, 1.0, 14, cm, -2.4, 0.5, -2); box(R, 0.1, 1.0, 14, cm, 2.4, 0.5, -2);
  const fl = add(R, new THREE.PlaneGeometry(6, 14), mat(0x7a6a52, { roughness: 1 }), 0, 0, -2); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  // racks: bottles lying on their sides, necks pointing out from the left wall
  const rk = mat(0x6b4a2e, { roughness: 0.9 }); K.rack = [];
  for (let r = 0; r < 4; r++) { box(R, 0.5, 0.04, 8, rk, -1.75, 0.3 + r * 0.32, -3); for (let i = 0; i < 18; i++) { const b = new Bottle(R, v3(-1.85, 0.36 + r * 0.32, -6.6 + i * 0.4), { label: false, glass: 0x173f25 }); b.g.rotation.z = -Math.PI / 2; b.set({ string: true, cage: 0, rz: -Math.PI / 2 }); b.base = b.g.position.clone(); K.rack.push(b); } }
  // workbench, candle, the worker
  box(R, 1.6, 0.06, 0.7, rk, 0.6, 0.85, -1.2); for (const [dx, dz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) box(R, 0.06, 0.85, 0.06, rk, 0.6 + dx, 0.42, -1.2 + dz);
  K.cb = new Bottle(R, v3(0.35, 0.88, -1.3), { label: false, glass: 0x173f25 });
  K.spool = add(R, new THREE.CylinderGeometry(0.05, 0.05, 0.08, 16), mat(0xc9ad7a, { roughness: 0.95 }), 0.85, 0.92, -1.15);
  K.candle = [v3(1.15, 0.88, -1.3), v3(-1.2, 1.6, -4.5), v3(-1.2, 1.6, -8.5)].map((p) => { add(R, new THREE.CylinderGeometry(0.025, 0.025, 0.14, 12), mat(0xf4ead2), p.x, p.y + 0.07, p.z); add(R, new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc15a }), p.x, p.y + 0.16, p.z).castShadow = false; const l = new THREE.PointLight(0xffa04a, 0, 5, 1.4); l.position.set(p.x, p.y + 0.25, p.z); R.add(l); return l; });
  K.worker = new Fig(R, 707);
}

// ================= setup + modes =================
export function setup(L) {
  LL = L; L.sky('#0b1020', '#1a1e30', 60, 260); L.lights(v3(0.5, 1, 0.65), 6); L.camera.far = 200;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.bias = -0.0002; K.sun.shadow.normalBias = 0.002;
  K.bg = { party: grad('#16183a', '#2a2c50'), stu: grad('#ffe3bd', '#fff6ea'), cel: grad('#120c06', '#2a1c10'), dim: grad('#060404', '#140806') };
  buildParty(L); buildStudio(L); buildCellar(L); K.foam = new Foam(L.scene); K.shards = new Shards(L.scene);
}
function mode(L, m, o = {}) {
  const S = L.scene, base = m === 'stu' ? STU.clone().add(v3(0, 0.6, 0)) : m === 'cel' || m === 'dim' ? CEL.clone().add(v3(0, 0.8, -1.5)) : v3(0, 0.8, 0); S.background = K.bg[m];
  S.fog.color.set({ party: 0x22243f, stu: 0xfff3e2, cel: 0x1c140c, dim: 0x0a0605 }[m]); S.fog.near = 12; S.fog.far = 60;
  K.sun.target.position.copy(base); K.sun.position.copy(base).add(m === 'stu' ? v3(2.5, 5, 3.5) : m === 'party' ? v3(1.5, 5, 3) : v3(1.5, 4, 2.5)); const sc = K.sun.shadow.camera, bx = m === 'party' ? 5 : 3; if (sc.right !== bx) { sc.left = -bx; sc.right = bx; sc.top = bx; sc.bottom = -bx; sc.near = 0.5; sc.far = 20; sc.updateProjectionMatrix(); }
  const I = { party: [0.75, 1.1], stu: [1.7, 1.7], cel: [0.45, 0.35], dim: [0.12, 0.12] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1];
  K.hemi.color.set(m === 'stu' ? 0xfff1dc : m === 'party' ? 0xffd9b0 : 0xffc890); K.sun.color.set(m === 'party' ? 0xffd2a0 : m === 'stu' ? 0xfff4e4 : 0xffb070);
  K.pa.visible = m === 'party'; K.st.visible = m === 'stu'; K.ce.visible = m === 'cel' || m === 'dim';
  K.party.lamp.intensity = m === 'party' ? 6 : 0; K.party.lamp2.intensity = m === 'party' ? 4 : 0; K.candle.forEach((l, i) => (l.intensity = m === 'cel' ? (i ? 3 : 2.2) : m === 'dim' ? (i ? 0.8 : 1.2) : 0));
  K.foam.reset(); K.shards.reset(); K.cork.forEach((c) => (c.visible = false)); K.hands.forEach((h) => (h.visible = false)); K.bucket.visible = false; K.host.r.visible = false; K.worker.r.visible = false;
  K.bt.forEach((b) => { b.base.copy(b.home); b.g.visible = true; b.set({}); }); K.fl.forEach((f) => (f.visible = true)); K.sb.set({ xray: 1 }); K.sf.visible = true; K.cb.set({ string: true, cage: 0 }); K.rack.forEach((b) => { b.g.visible = true; b.set({ string: true, cage: 0, rz: -Math.PI / 2 }); });
  K.conf.update(0, 0); K.foam.update(0); K.shards.update(0); near(0.01);
}
function life(t) { K.fairy[0].color.setScalar(0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 5))).multiply(new THREE.Color(0xffe2a0)); K.fairy[1].color.setScalar(0.6 + 0.4 * (0.5 + 0.5 * Math.sin(t * 5 + 3))).multiply(new THREE.Color(0xffe2a0)); }
function particles(t) { K.foam.update(t); K.shards.update(t); }

// ================= the hook: corks firing on their own (party, no cages) =================
// pops: [bottle, time, velocity]; corks fly up and away from the front camera (never at the lens)
// (round 3, owner 28 Dec: "everyone's standing still ... I want the cork hitting someone ... no POP word") — the hook is a moving party that turns to chaos:
// frame 0 a cork is already in the air heading for a man's forehead while everyone dances; it smacks him at 0.2 s (head snaps back, flute flies);
// a second cork shatters a woman's flute in her hand at 0.6 s; then cork after cork, people duck, flee, cover their faces; nobody is shown injured.
const HP = [[-1.25, -0.9], [-0.25, -0.95], [0.3, -0.9], [1.15, -0.95], [-1.85, 0.05], [1.8, 0.1], [-0.9, -2.0], [0.8, -2.1], [0.0, -2.5], [1.9, -1.7]];
const REACT = ['duck', 'hitglass', 'hit', 'duck', 'flee', 'flee', 'cover', 'cover', 'cover', 'flee'];
const TA = 0.2, TBG = 0.6, THIT = 2.56, HITGLASS = 2;
const POPS = [[3, -0.18, 'A'], [1, 0.42, 'B'], [4, 0.9, v3(0.5, 3.2, -2.6)], [0, 1.36, v3(-0.4, 3.0, -2.4)], [5, 1.86, v3(0.9, 3.6, -1.4)], [2, 2.32, 'G']];
function celebrate(f, t, i) { const w = t * 6.5 + i * 1.7; f.pose('walk', 0); f.b.position.y = 0.035 * Math.abs(Math.sin(w)); f.b.rotation.z = 0.06 * Math.sin(w * 0.5); f.sp.rotation.z = 0.07 * Math.sin(w * 0.5 + 1);
  f.ar[1].s.rotation.set(i === 2 ? -1.05 - 0.15 * Math.sin(w) : -2.2 - 0.3 * Math.sin(w), 0, -0.25); f.ar[1].e.rotation.x = -0.35; f.ar[0].s.rotation.set(-0.9 - 0.6 * Math.sin(w + 1), 0, 0.35); f.ar[0].e.rotation.x = -1.0;
  f.lg.forEach((l, k) => { l.h.rotation.x = -0.22 * Math.max(0, Math.sin(w * 0.5 + k * Math.PI)); l.k.rotation.x = 0.4 * Math.max(0, Math.sin(w * 0.5 + k * Math.PI)); }); f.hd.rotation.z = 0.12 * Math.sin(w * 0.5); f.expr(0.15); }
function recoil(f, u, t) { const e = ease(u); f.pose('walk', 0); f.b.rotation.x = -0.18 * e; f.sp.rotation.x = -0.32 * e; f.hd.rotation.x = -0.55 * e * (1 - 0.3 * clamp(u - 1)); f.hd.rotation.y = 0.25 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(lerp(-1.0, -2.75, e), 0, (k ? -1 : 1) * 0.25); a.e.rotation.x = lerp(-0.5, -2.2, e) + 0.1 * Math.sin(t * 20 + k) * e; }); f.lg[0].h.rotation.x = 0.45 * e; f.lg[0].k.rotation.x = 0.3 * e; f.expr(e); }
function duck(f, u, t) { const e = ease(u); f.pose('walk', 0); f.b.position.y = -0.38 * e; f.lg.forEach((l) => { l.h.rotation.x = -1.25 * e; l.k.rotation.x = 2.0 * e; }); f.sp.rotation.x = 0.75 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(-2.9 * e, 0, (k ? -1 : 1) * 0.5 * e); a.e.rotation.x = -1.9 * e; }); f.hd.rotation.x = 0.45 * e; f.expr(e); }
function cover(f, u, t, i) { const e = ease(u); f.pose('walk', 0); f.r.rotation.y += 2.4 * e * (i % 2 ? 1 : -1) * 0.5; f.sp.rotation.x = 0.35 * e; f.b.rotation.x = 0.1 * e;
  f.ar.forEach((a, k) => { a.s.rotation.set(-2.5 * e, 0, (k ? -1 : 1) * 0.15); a.e.rotation.x = -2.3 * e; }); f.hd.rotation.x = 0.4 * e; f.expr(e); }
const _q = new THREE.Quaternion(); function upright(f) { if (!f.cupG) return; f.r.updateMatrixWorld(true); f.ar[1].e.getWorldQuaternion(_q); f.cupG.quaternion.copy(_q.invert()); }
const cupW = (f) => { f.r.updateMatrixWorld(true); return f.cupG.localToWorld(v3(0, 0.19, 0)); };
function hookPeople(T) { K.gu.forEach((f, i) => { const [x, z] = HP[i], re = REACT[i]; f.r.visible = true; f.cupG.visible = true; f.r.position.set(x, 0, z); f.r.rotation.set(0, Math.atan2(-x * 0.25, 1) + 0.15 * Math.sin(i), 0);
    const tr = re === 'hit' ? TA : re === 'hitglass' ? TBG : 0.28 + 0.09 * i + (i > 5 ? 0.15 : 0), u = (T - tr) / 0.24;
    if (u < 0) { celebrate(f, T, i); return; }
    if (re === 'hit' || re === 'hitglass') { recoil(f, u, T); f.r.position.z -= 0.35 * ease(u / 2); f.cupG.visible = false; return; }
    if (re === 'duck') { duck(f, u, T); return; }
    if (re === 'cover') { cover(f, u, T, i); return; }
    const k = clamp((T - tr) / 2.4), dir = Math.sign(x); f.pose('run', (T - tr) * 10, { back: 0.9 * dir }); f.expr(1); f.r.rotation.set(0, dir * 1.35, 0); f.r.position.set(x + dir * 2.4 * k, 0, z - 0.4 * k); }); K.gu.forEach(upright); }
// the man's forehead and the woman's flute, measured with their pose at the moment of impact
function targets() { hookPeople(TA); const f = K.gu[2]; f.r.updateMatrixWorld(true); const A = f.hd.localToWorld(v3(0, 0.205, 0.115)); hookPeople(TBG); const B = cupW(K.gu[1]); return { A, B }; }
function hook(L, T, pre) { if (!pre) { hook(L, T - 0.07, true); K.cork.forEach((k) => (k.userData.prev = k.visible ? k.position.clone() : null)); } mode(L, 'party'); life(T); const tg = targets(); K.tg = tg; hookPeople(T); K.bt.forEach((b) => b.set({ cage: 0, shake: 1, t: T + b.base.x }));
  const cupFly = [[2, TA], [1, TBG]];
  POPS.forEach(([bi, t0, v], k) => { const b = K.bt[bi], u = T - t0; if (u < -0.35) { b.set({ cage: 0, wob: 1, t: T, lift: 0.003 * clamp(1 + u / 0.35) }); return; } if (u < 0) { b.set({ cage: 0, wob: 1, t: T, lift: 0.006 * (1 + u / 0.35) }); return; }
    b.set({ cage: 0, noCork: true }); const p0 = b.W(0, 0.31, 0), c = K.cork[k]; c.visible = u < 2.2; K.foam.emit(p0, v3(0, 1, 0), Math.max(t0, -0.6), 70, 1.15);
    if (v === 'A' || v === 'B' || v === 'G') { const tg2 = v === 'A' ? tg.A : v === 'B' ? tg.B : K.fl[HITGLASS].position.clone().add(v3(0, 0.19, 0)), th = v === 'A' ? TA : v === 'B' ? TBG : THIT, d = th - t0;
      if (T < th) { const s2 = u / d; c.position.copy(p0).lerp(tg2, s2); c.position.y += 0.06 * Math.sin(Math.PI * s2); c.rotation.set(u * 25, u * 9, 0); }
      else { const w = T - th, dir = tg2.clone().sub(p0).normalize(); c.position.copy(tg2).add(v3(-dir.x * 0.9 * w, 1.6 * w - 4.9 * w * w, -dir.z * 0.9 * w)); c.position.y = Math.max(0.79, c.position.y); c.rotation.set(w * 30, w * 12, 0); } return; }
    c.position.set(p0.x + v.x * u, p0.y + v.y * u - 4.9 * u * u, p0.z + v.z * u); if (c.position.y < 0.03) c.position.y = 0.03; c.rotation.set(u * 22, u * 6, u * 11); });
  // flutes knocked out of hands: the man's spins to the floor, the woman's shatters in her hand
  const fa = K.fly; const ua = T - TA; if (ua >= 0 && ua < 2.5) { fa.visible = true; const p = tg.A.clone().add(v3(0.05, -0.35, 0.15)); fa.position.set(p.x + 0.5 * ua, Math.max(0.02, p.y + 1.2 * ua - 4.9 * ua * ua), p.z + 0.6 * ua); fa.rotation.set(ua * 9, 0, ua * 6); if (ua > 0.62) fa.visible = false; } else fa.visible = false;
  K.shards.burst(tg.B, TBG, 50, 1.3, 1, null, 0.765); K.shards.burst(tg.A.clone().add(v3(0.36, -1.55, 0.5)), TA + 0.62, 40, 1.2, 1, null, 0.02);
  K.fl[HITGLASS].visible = T < THIT; K.shards.burst(K.fl[HITGLASS].position.clone().add(v3(0, 0.15, 0)), THIT, 60, 1.5, 1, null, 0.765); particles(T); }
// motion trail behind each flying cork (2D, from where it was 0.07 s ago) so a 3 cm cork reads on a phone
// impact burst where the cork strikes (spiky ring, no text)
function impact(L, T) { const tg = K.tg; if (!tg) return; [[tg.A, TA, 1], [tg.B, TBG, 0.8]].forEach(([p, t0, g]) => { const u = T - t0; if (u < 0 || u > 0.3) return; const q = pt(L, p); if (!q) return; const c = L.ctx, k = u / 0.3; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 9 * g; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.3, r0 = 30 + 120 * k, r1 = r0 + 45 * g * (1 - k * 0.5); c.beginPath(); c.moveTo(q[0] + Math.cos(a) * r0, q[1] + Math.sin(a) * r0); c.lineTo(q[0] + Math.cos(a) * r1, q[1] + Math.sin(a) * r1); c.stroke(); } c.restore(); }); }
function streaks(L, T) { impact(L, T); const c = L.ctx; K.cork.forEach((k) => { if (!k.visible || !k.userData.prev) return; const a = pt(L, k.position), b = pt(L, k.userData.prev); if (!a || !b) return; const g = c.createLinearGradient(b[0], b[1], a[0], a[1]); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,0.85)'); c.save(); c.strokeStyle = g; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); c.restore(); }); }
const shakeAt = (T) => [[TA, 1], [TBG, 0.7], [THIT, 0.6]].reduce((s, [t0, a]) => s + (T > t0 ? a * Math.exp(-(T - t0) * 9) : 0), 0) * 0.035;
const S = [];
S[0] = (L, t) => { hook(L, t); const k = ease(t / BAR), sh = shakeAt(t), j = v3(sh * Math.sin(t * 61), sh * Math.sin(t * 47), 0);
  cam(L, v3(lerp(0.78, 0.95, k), lerp(1.12, 1.2, k), lerp(1.0, 1.3, k)).add(j), v3(lerp(0.2, 0.0, k), lerp(1.3, 1.25, k), -0.6), lerp(54, 58, k));
  return () => { streaks(L, t); }; };
S[1] = (L, t) => { const T = BAR + t; if (t >= 1.18) { calm(L, t - 1.18); return () => { L.ctx.fillStyle = `rgba(4,6,10,${1 - clamp((t - 1.18) / 0.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); }; }
  hook(L, T); const k = ease(t / 1.1), sh = shakeAt(T) + 0.006, j = v3(sh * Math.sin(T * 53), sh * Math.sin(T * 41), 0);
  cam(L, v3(lerp(0.6, 0.9, k), lerp(1.75, 1.85, k), lerp(3.0, 3.4, k)).add(j), v3(0.1, lerp(1.0, 1.05, k), -0.8), 56);
  return () => { streaks(L, T); if (T >= THIT) flash(L, T - THIT, 0.25); cutBlack(L, t, 1.04, 1.12); }; };
// calm: the same table, every bottle caged, guests chatting; push in to the nearest cage
function calm(L, u) { mode(L, 'party'); life(u + 4); guests(u + 4, 'calm'); K.conf.update(u + 4, 1); const k = ease(u / (BAR * 1.82)), c = K.bt[3].W(0, 0.3, 0);
  cam(L, c.clone().add(v3(lerp(0.5, 0.04, k), lerp(0.25, 0.14, k), lerp(1.2, 0.12, k))), c.clone().add(v3(lerp(-0.15, 0, k), lerp(-0.15, -0.01, k), lerp(-0.4, 0, k))), lerp(52, 46, k)); }
S[2] = (L, t) => { calm(L, t + 0.82); const c = K.bt[3].W(0, 0.305, 0); return () => { ring(L, c, 150 + 8 * Math.sin(t * 9), '#ffd23f', seg(t, 0.2, 0.5) * (1 - seg(t, 1.7, 1.9))); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= 2D helpers =================
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
const pt = (L, p) => L.project(p);
function arrowTo(L, x, y, p, col, a, dx = 0, dy = 0) { const q = pt(L, p); if (q && a > 0) L.arrow(x, y, q[0] + dx, q[1] + dy, col, a, 7); }
function ring(L, p, r, col, a, w = 7) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function sepia(L, a = 0.35) { const c = L.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(255,214,160,${a})`; c.fillRect(0, 0, 1080, 1920); c.restore(); }
// gas pushing UP on the underside of the cork (inside the neck), and the cage pinning it DOWN
function pushUp(L, B, a, t, k = 1) { if (a <= 0) return; for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.0075, w = 0.004 * Math.sin(t * 9 + i); const q0 = pt(L, B.W(x, 0.236 + w, 0.02)), q1 = pt(L, B.W(x, 0.262 + w + 0.004 * k, 0.02)); if (q0 && q1) L.arrow(q0[0], q0[1], q1[0], q1[1], '#ff5a4a', a, 9); } }
function pinDown(L, B, a, t) { if (a <= 0) return; for (const x of [-0.012, 0.012]) { const q0 = pt(L, B.W(x, 0.36, 0.02)), q1 = pt(L, B.W(x, 0.33, 0.02)); if (q0 && q1) L.arrow(q0[0], q0[1], q1[0], q1[1], '#5fe08a', a, 10); } }
function bars(L, a, g) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,18,28,0.8)'; c.beginPath(); c.roundRect(150, 330, 780, 330, 26); c.fill();
  const hb = lerp(0, 230, ease(g)), ht = lerp(0, 230 / 2.6, ease(clamp(g * 1.6))); c.fillStyle = '#ff5a4a'; c.fillRect(330 - 60, 610 - hb, 120, hb); c.fillStyle = '#9aa7b8'; c.fillRect(750 - 60, 610 - ht, 120, ht); c.restore();
  L.text('BOTTLE', 330, 645, 30, '#ffffff', a, 'center', 'JetBrains Mono', 5); L.text('CAR TYRE', 750, 645, 30, '#ffffff', a, 'center', 'JetBrains Mono', 5); L.text('PRESSURE', 540, 380, 34, '#ffd23f', a, 'center', 'JetBrains Mono', 5); }
function eye(L, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(540, 520); c.fillStyle = 'rgba(10,18,28,0.8)'; c.beginPath(); c.roundRect(-230, -130, 460, 260, 40); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-160, 0); c.quadraticCurveTo(0, -120, 160, 0); c.quadraticCurveTo(0, 120, -160, 0); c.fill(); c.fillStyle = '#3a7bd5'; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.fill(); c.fillStyle = '#10161e'; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(16, -16, 9, 0, 7); c.fill();
  c.strokeStyle = '#ff4b3a'; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 150, 0, 7); c.stroke(); c.restore(); }
function spinArrow(L, p, a, t) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd23f'; c.lineWidth = 10; c.lineCap = 'round'; const a0 = t * 2.2; c.beginPath(); c.ellipse(q[0], q[1], 190, 60, 0, a0, a0 + 4.2); c.stroke();
  const x = q[0] + 190 * Math.cos(a0 + 4.2), y = q[1] + 60 * Math.sin(a0 + 4.2), d = Math.atan2(60 * Math.cos(a0 + 4.2), -190 * Math.sin(a0 + 4.2)); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x + 26 * Math.cos(d), y + 26 * Math.sin(d)); c.lineTo(x + 18 * Math.cos(d + 2.2), y + 18 * Math.sin(d + 2.2)); c.lineTo(x + 18 * Math.cos(d - 2.2), y + 18 * Math.sin(d - 2.2)); c.fill(); c.restore(); }

// ================= STUDIO shots (drop) =================
const sb = () => K.sb;
const stu = (L, T, o = {}) => { mode(L, 'stu'); sb().set({ xray: 1, t: T, ...o }); };
const N = () => sb().W(0, 0.27, 0);
S[3] = (L, t) => { stu(L, t); const k = ease(t / BAR), c = sb().W(0, 0.15, 0);
  cam(L, c.clone().add(v3(lerp(0.2, 0.15, k), lerp(0.08, 0.05, k), lerp(0.42, 0.37, k))), c.clone().add(v3(0, 0.01, 0)), 50 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); label(L, 'BUBBLES INSIDE', 540, 380, seg(t, 0.8, 1.05), '#ffd23f'); }; };
S[4] = (L, t) => { stu(L, BAR + t); const k = ease(t / BAR), c = N();
  cam(L, c.clone().add(v3(lerp(-0.2, -0.14, k), lerp(-0.02, 0.0, k), lerp(0.3, 0.24, k))), c.clone().add(v3(0, -0.01, 0)), 46);
  return () => { label(L, 'SEALED IN', 540, 380, seg(t, 0.1, 0.35), '#ffffff'); }; };
S[5] = (L, t) => { stu(L, 2 * BAR + t, { fizz: 1.6, wob: 0.4 }); const k = ease(t / BAR), c = N();
  cam(L, c.clone().add(v3(lerp(0.12, 0.09, k), lerp(0.0, 0.01, k), lerp(0.17, 0.13, k))), c.clone().add(v3(0, 0.005, 0)), 44);
  return () => { pushUp(L, sb(), seg(t, 0.1, 0.35), t); label(L, 'GAS PUSHES UP', 540, 380, seg(t, 0.1, 0.35), '#ff5a4a'); }; };
S[6] = (L, t) => { stu(L, 3 * BAR + t, { fizz: 1.6, wob: 0.5 }); const k = ease(t / BAR), c = sb().W(0, 0.2, 0);
  cam(L, c.clone().add(v3(lerp(0.3, 0.36, k), lerp(0.02, 0.05, k), lerp(0.58, 0.66, k))), c.clone().add(v3(0, -0.04, 0)), 48);
  return () => { bars(L, seg(t, 0, 0.2), seg(t, 0.15, 1.1)); label(L, '2–3× A CAR TYRE', 540, 1140, seg(t, 0.8, 1.05), '#ffd23f', 44); src(L, 'AAO · BMJ (Univ. of Cambridge) · worldsteel'); }; };
// cage off -> the cork fires at 50 mph (slow-motion), then into a glass: smash
const TL = 0.35;
S[7] = (L, t) => { stu(L, 4 * BAR + t, { cage: 0, fizz: 1.8, wob: t < TL ? 1 : 0, noCork: t >= TL }); const c = K.cork[0], p0 = sb().W(0, 0.31, 0);
  if (t >= TL) { const u = (t - TL) * 0.3; c.visible = true; c.position.copy(p0).add(v3(0.9 * u, 2.1 * u - 0.8 * u * u, -0.35 * u)); c.rotation.set(u * 6, 0, -u * 4); K.foam.emit(p0, v3(0.15, 1, 0), TL, 50, 0.7); }
  particles(4 * BAR + t - (t >= TL ? 0 : 0)); K.foam.update(t); const k = ease(t / BAR), cc = sb().W(0.05, 0.35, 0);
  const cp = c.visible ? c.position.clone().lerp(cc, 0.45) : cc; cam(L, cp.clone().add(v3(0.25, -0.05, 0.75)), cp, 50);
  return () => { if (t >= TL) { flash(L, t - TL, 0.4); huge(L, '50 MPH', 400, 190, '#ff4b3a', t, TL + 0.1); } label(L, 'CAGE OFF', 540, 1140, seg(t, 0, 0.15) * (1 - seg(t, 0.5, 0.7)), '#ffffff'); }; };
const TS = 1.55;
S[8] = (L, t) => { stu(L, 5 * BAR + t, { cage: 0, noCork: true }); const c = K.cork[0], g0 = K.sf.position.clone().add(STU).add(v3(0, 0.3, 0)), s0 = v3(STU.x + 0.2, 1.15, -0.1), u = clamp(t / TS);
  c.visible = t < TS + 0.05; c.position.copy(s0.clone().lerp(g0, u)).add(v3(0, 0.25 * Math.sin(u * Math.PI), 0)); c.rotation.set(t * 8, t * 3, t * 6); K.sf.visible = t < TS;
  K.shards.burst(g0, TS, 90, 1.8, 1.6, null, 0.63); particles(t); cam(L, v3(STU.x + 1.2, 1.08, 0.95), v3(STU.x + 1.5, 0.92, -0.6), 48);
  return () => { if (t >= TS) flash(L, t - TS, 0.45); src(L, 'American Academy of Ophthalmology · ScienceDaily'); }; };
S[9] = (L, t) => { stu(L, 6 * BAR + t, { cage: 0, noCork: true }); K.sf.visible = false; K.shards.burst(K.sf.position.clone().add(STU).add(v3(0, 0.3, 0)), -2, 90, 1.8, 1.6, null, 0.63); particles(t); const k = ease(t / BAR);
  cam(L, v3(STU.x + lerp(1.0, 0.8, k), lerp(1.3, 1.2, k), lerp(2.2, 1.9, k)), v3(STU.x + 1.0, 0.8, -0.5), 48);
  return () => { eye(L, seg(t, 0.05, 0.3)); label(L, 'EYE DOCTORS WARN', 540, 760, seg(t, 0.3, 0.55), '#ffd23f', 44); src(L, 'AAO · BMJ (Univ. of Cambridge)'); }; };
S[10] = (L, t) => { stu(L, 7 * BAR + t, { cage: 0, fizz: 1.4 }); const k = ease(t / BAR), c = N();
  cam(L, c.clone().add(v3(lerp(-0.1, -0.08, k), lerp(0.03, 0.04, k), lerp(0.22, 0.16, k))), c.clone().add(v3(0, 0.02, 0)), 46);
  return () => { pushUp(L, sb(), 0.9, t); huge(L, '?', 470, 260, '#6fd3ff', t, 0.4); }; };

// ================= CELLAR (history: string by hand, wine lost, bottles bursting) =================
function worker(t, tying) { const f = K.worker; f.r.visible = true; f.r.position.set(0.35, 0, -1.9); f.r.rotation.set(0, 0, 0); f.pose('walk', 0); f.b.position.y = 0; f.b.rotation.x = 0.18; f.hd.rotation.x = 0.35;
  f.ar.forEach((a, i) => { a.s.rotation.set(-1.05 + (tying ? 0.12 * Math.sin(t * 7 + i * 2) : 0), 0, (i ? -1 : 1) * 0.35); a.e.rotation.x = -0.75 + (tying ? 0.15 * Math.sin(t * 7 + i) : 0); }); }
const cel = (L, T, m = 'cel') => { mode(L, m); K.cb.set({ string: true, cage: 0, t: T }); };
S[11] = (L, t) => { const T = 11 * BAR + t; cel(L, T); worker(T, true); const k = ease(t / BAR), b = K.cb.top();
  cam(L, b.clone().add(v3(lerp(1.75, 1.6, k), lerp(0.55, 0.5, k), lerp(1.8, 1.6, k))), b.clone().add(v3(-0.1, 0.1, -0.35)), 50);
  return () => { sepia(L); label(L, 'STRING, BY HAND', 540, 380, seg(t, 0.3, 0.55), '#ffd23f'); src(L, 'Comité Champagne houses (UMC) · worldsteel'); }; };
S[12] = (L, t) => { const T = 12 * BAR + t; cel(L, T); const k = ease(t / BAR), b = K.cb.W(0, 0.3, 0);
  cam(L, b.clone().add(v3(lerp(0.12, 0.09, k), lerp(0.03, 0.02, k), lerp(0.2, 0.15, k))), b, 46);
  return () => { sepia(L); }; };
S[13] = (L, t) => { const T = 13 * BAR + t; cel(L, T); K.cb.set({ string: true, cage: 0, lift: 0.004 + 0.004 * seg(t, 0.2, 1.4), wob: 0.6, t: T }); const k = ease(t / BAR), b = K.cb.W(0, 0.29, 0);
  cam(L, b.clone().add(v3(lerp(-0.14, -0.1, k), lerp(0.0, 0.01, k), lerp(0.22, 0.17, k))), b, 46);
  return () => { sepia(L); label(L, 'HIT AND MISS', 540, 380, seg(t, 0.05, 0.3), '#ff8a3d'); label(L, 'WINE LOST', 540, 500, seg(t, 1.0, 1.25), '#ff5a4a'); src(L, 'worldsteel · UMC'); }; };
// the racks: wide; then (dip) a bottle bursts in the dark
const RB = 30, BI = 2 * 18 + 9;
function rack(L, T, m) { cel(L, T, m); K.rack.forEach((b, i) => b.set({ string: true, cage: 0, rz: -Math.PI / 2, shake: m === 'dim' ? 0.4 : 0, t: T + i })); const b = K.rack[BI]; if (T >= RB + 0.35) b.g.visible = false; else b.g.visible = true;
  const p = b.W(0, 0.15, 0); K.shards.burst(p, RB + 0.35, 90, 1.4, 1.4, null, CEL.y + 0.02); K.foam.emit(p, v3(1, 0.1, 0), RB + 0.35, 60, 1.1); particles(T); }
S[14] = (L, t) => { const T = 14 * BAR + t; rack(L, T, 'cel'); const k = ease(t / BAR); cam(L, v3(CEL.x + lerp(0.9, 0.7, k), lerp(1.2, 1.1, k), lerp(-0.4, -0.9, k)), v3(CEL.x - 1.8, 0.75, -4.0), 48);
  return () => { sepia(L); }; };
S[15] = (L, t) => { const T = 15 * BAR + t; rack(L, T, 'dim'); K.rack.forEach((b) => b.g.visible = b.g.visible); const k = ease(t / BAR), p = K.rack[BI].base.clone().add(CEL);
  cam(L, v3(p.x + 1.3, p.y + lerp(0.25, 0.2, k), p.z + lerp(0.9, 0.75, k)), p.clone().add(v3(0.1, -0.05, -0.1)), 48);
  return () => { sepia(L, 0.4); if (T >= RB + 0.35) flash(L, T - RB - 0.35, 0.35, '255,220,180'); }; };
function strain(L, T, u) { cel(L, T, 'dim'); K.cb.set({ string: true, cage: 0, lift: 0.004 + 0.012 * u, wob: 0.5 + u, t: T, shake: 0.3 * u }); K.candle[0].intensity = 1.0 + 0.3 * Math.sin(T * 13); }
S[16] = (L, t) => { const T = 16 * BAR + t; strain(L, T, (t / BAR) * 0.5); const b = K.cb.W(0, 0.3, 0), k = ease(t / BAR);
  cam(L, b.clone().add(v3(lerp(0.2, 0.16, k), 0.02, lerp(0.3, 0.24, k))), b.clone().add(v3(0, 0.005, 0)), 46); return () => { sepia(L, 0.3); pushUp(L, K.cb, 0.55 + 0.3 * k, T); }; };
S[17] = (L, t) => { const T = 17 * BAR + t; strain(L, T, 0.5 + (t / BAR) * 0.5); const b = K.cb.W(0, 0.31, 0), k = ease(t / BAR);
  cam(L, b.clone().add(v3(lerp(-0.1, -0.075, k), lerp(0.0, 0.004, k), lerp(0.15, 0.11, k))), b, 44);
  return () => { sepia(L, 0.3); ring(L, b, 120 + 10 * Math.sin(t * 11), '#ff4b3a', 0.4 + 0.5 * seg(t, 0.3, 1.6)); if (t > BAR - 0.1) cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= SECOND DROP (studio, bright): 1844 metal cap, then the steel cage =================
const st2 = (L, T, o) => { stu(L, T, { fizz: 1.2, ...o }); };
S[18] = (L, t) => { const T = 18 * BAR + t; const d = clamp(t / 0.22); st2(L, T, { cage: 0, cap: 1 }); sb().plaque.position.y = 0.3245 + 0.12 * (1 - d * d); const k = ease(t / BAR), c = sb().W(0, 0.31, 0);
  cam(L, c.clone().add(v3(lerp(0.17, 0.13, k), lerp(0.08, 0.06, k), lerp(0.28, 0.22, k))), c.clone().add(v3(0, 0.02, 0)), 46);
  return () => { flash(L, t, 0.6, '255,235,170'); huge(L, '1844', 400, 230, '#ffd23f', t, 0.22); label(L, 'METAL CAP', 540, 1140, seg(t, 0.9, 1.15), '#ffd23f'); src(L, 'UMC (Champagne houses) · worldsteel · Wikipedia'); }; };
S[19] = (L, t) => { const T = 19 * BAR + t; st2(L, T, { cage: 0.2 + 0.85 * seg(t, 0.15, 1.3) }); sb().plaque.position.y = 0.3245; const k = ease(t / BAR), c = sb().W(0, 0.3, 0);
  cam(L, c.clone().add(v3(lerp(0.13, -0.05, k), lerp(0.06, 0.05, k), lerp(0.22, 0.22, k))), c, 46);
  return () => { label(L, 'STEEL WIRE CAGE', 540, 380, seg(t, 0.4, 0.65), '#6fd3ff'); }; };
S[20] = (L, t) => { const T = 20 * BAR + t; st2(L, T, {}); const k = ease(t / BAR), c = sb().W(0.016, 0.287, 0);
  cam(L, c.clone().add(v3(lerp(0.09, 0.07, k), lerp(0.01, 0.0, k), lerp(0.1, 0.07, k))), c.clone().add(v3(-0.01, 0.006, 0)), 44);
  return () => { label(L, 'LOCKED ROUND THE NECK', 540, 380, seg(t, 0.1, 0.35), '#6fd3ff', 42); if (t > 0.9) pinDown(L, sb(), seg(t, 0.9, 1.2), t); }; };
S[21] = (L, t) => { const T = 21 * BAR + t; st2(L, T, { fizz: 1.8, wob: 0.15 }); const k = ease(t / BAR), c = sb().W(0, 0.29, 0);
  cam(L, c.clone().add(v3(lerp(0.12, 0.15, k), lerp(0.03, 0.04, k), lerp(0.2, 0.24, k))), c.clone().add(v3(0, 0.01, 0)), 46);
  return () => { pushUp(L, sb(), 0.9, t); pinDown(L, sb(), 1, t); label(L, 'HOLDS', 540, 1140, seg(t, 0.2, 0.45), '#5fe08a', 60); }; };

// ================= PARTY again: how to open it safely =================
// the host holds a caged bottle at 45 degrees, pointing at the empty corner (+x, away from the guests)
const HB = v3(1.75, 1.08, 1.05);
function holdBottle(T, o = {}) { const b = K.bt[5]; b.base = HB.clone(); b.set({ rz: -0.78, spin: o.spin ?? 0, cage: o.cage ?? 1, t: T, rx: 0 });
  // (round 2) one palm pressed flat on the cork, no sleeve: the first version's sleeves clipped across the close-ups
  const top = b.W(0, 0.338, 0), ax = b.W(0, 1, 0).sub(b.W(0, 0, 0)).normalize(), h = K.hands[0]; h.visible = true; h.children[h.children.length - 1].visible = false; h.position.copy(top);
  h.quaternion.setFromUnitVectors(v3(0, 1, 0), ax); }
function host(T) { const f = K.host; f.r.visible = true; f.r.position.set(HB.x - 0.45, 0, HB.z - 0.15); f.r.rotation.set(0, 1.25, 0); f.pose('walk', 0); f.b.position.y = 0; f.ar.forEach((a) => { a.s.rotation.set(-1.1, 0, 0); a.e.rotation.x = -0.5; }); f.hd.rotation.x = 0.25; }
function party(L, T, o = {}) { mode(L, 'party'); life(T); guests(T, o.toast ? 'toast' : 'calm'); K.conf.update(T, o.conf ?? 1); K.bt[5].g.visible = true; }
S[22] = (L, t) => { const T = 22 * BAR + t; party(L, T); const k = ease(t / BAR), c = K.bt[2].W(0, 0.2, 0);
  cam(L, c.clone().add(v3(lerp(0.5, 0.35, k), lerp(0.25, 0.15, k), lerp(1.0, 0.75, k))), c.clone().add(v3(0, lerp(0, 0.06, k), 0)), 48);
  return () => { flash(L, t, 0.15); }; };
S[23] = (L, t) => { const T = 23 * BAR + t; party(L, T); holdBottle(T, { cage: t < 0.5 ? 1 : 0 }); host(T); const k = ease(t / BAR), c = K.bt[5].W(0, 0.25, 0);
  cam(L, v3(lerp(0.55, 0.75, k), lerp(1.5, 1.45, k), lerp(1.95, 1.8, k)), c.clone().add(v3(0.05, 0.02, -0.05)), 44);
  return () => { ring(L, K.bt[5].W(0, 0.33, 0), 70, '#ffd23f', seg(t, 0.3, 0.55)); label(L, 'HAND ON THE CORK', 540, 380, seg(t, 0.3, 0.55), '#ffd23f'); src(L, 'American Academy of Ophthalmology'); }; };
S[24] = (L, t) => { const T = 24 * BAR + t; party(L, T); holdBottle(T, { cage: 0 }); host(T); const k = ease(t / BAR);
  cam(L, v3(lerp(0.7, 0.5, k), lerp(1.8, 1.9, k), lerp(4.6, 4.9, k)), v3(lerp(0.9, 1.0, k), 1.0, -0.2), 52);
  return () => { const a = pt(L, K.bt[5].W(0, 0.33, 0)); if (a) L.arrow(a[0], a[1], a[0] + 250, a[1] - 210, '#5fe08a', seg(t, 0.1, 0.4), 12); label(L, 'AWAY FROM PEOPLE', 540, 380, seg(t, 0.1, 0.35), '#5fe08a'); src(L, 'AAO · BMJ'); }; };
S[25] = (L, t) => { const T = 25 * BAR + t; party(L, T); holdBottle(T, { cage: 0, spin: -t * 1.6 }); const k = ease(t / BAR), c = K.bt[5].W(0, 0.15, 0);
  cam(L, c.clone().add(v3(lerp(-0.12, -0.08, k), lerp(0.5, 0.45, k), lerp(0.32, 0.28, k))), c.clone().add(v3(0.02, 0, 0)), 48);
  return () => { spinArrow(L, K.bt[5].W(0, 0.1, 0), seg(t, 0.1, 0.35), t); label(L, 'TURN THE BOTTLE', 540, 380, seg(t, 0.1, 0.35), '#ffd23f'); label(L, 'NOT THE CORK', 540, 500, seg(t, 0.55, 0.8), '#ffffff'); src(L, 'AAO · VinePair'); }; };
S[26] = (L, t) => { const T = 26 * BAR + t; party(L, T); K.bucket.visible = true; K.ib.set({ rz: 0.25, t: T }); K.ib.g.rotation.z = 0.25; const k = ease(t / BAR), c = K.bucket.position.clone().add(v3(0, 0.2, 0));
  cam(L, c.clone().add(v3(lerp(0.15, 0.08, k), lerp(0.18, 0.14, k), lerp(0.6, 0.48, k))), c.clone().add(v3(0, 0.03, 0)), 46);
  return () => { const g = L.ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, 'rgba(120,190,255,0.18)'); g.addColorStop(1, 'rgba(120,190,255,0.0)'); L.ctx.fillStyle = g; L.ctx.fillRect(0, 0, 1080, 1920); label(L, 'CHILL IT FIRST', 540, 380, seg(t, 0.1, 0.35), '#6fd3ff'); label(L, 'COLD = LESS PUSH', 540, 500, seg(t, 0.9, 1.15), '#ffffff', 40); src(L, 'AAO · BMJ (Univ. of Cambridge)'); }; };
// slogan + logo, then the held question over the calm party (glasses up, confetti)
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 640, 480, a); }
function wide(L, T, k) { party(L, T, { toast: true }); K.bucket.visible = true; cam(L, v3(lerp(1.4, 1.0, k), lerp(1.75, 1.65, k), lerp(4.2, 3.8, k)), v3(lerp(0.1, 0.0, k), lerp(1.25, 1.2, k), -0.9), 54); }
S[27] = (L, t) => { const T = 27 * BAR + t; wide(L, T, 0.15 * t / BAR); return () => { logo(L, T); }; };
for (let i = 28; i < KEYS.length; i++) S[i] = (L, t) => { const T = i * BAR + t; wide(L, T, 0.15 + 0.85 * clamp((T - 28 * BAR) / ((KEYS.length - 28) * BAR))); return () => { logo(L, T); }; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 3 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
