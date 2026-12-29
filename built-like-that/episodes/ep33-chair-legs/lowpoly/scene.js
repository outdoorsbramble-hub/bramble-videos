// ep33 Why does your office chair have five legs? — music-hook format (owner 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (54 frames = 1.8 s, 133.3 BPM, NEW 'skip' drums + NEW 'marimba' lead, A minor). Drop at 7.2 s (bar 4).
// HOOK LAB change vs ep32: DROP TIME back to ~7.2 s (4 bars) — the ~6 s drop is 0 for 3 on Instagram (ep29-ep31) while ep28's 7.5 s drop held 1.2k;
// the first line stays the curiosity question about an object people own (ep32's test, judged on ep32-ep34).
// Frame 0 (owner 2026-12-28): a man on a FOUR-legged office chair is already tipping back; at 0.3 s the backrest knocks the mug out of a passing
// colleague's hand and the coffee splashes her; everyone in the office moves and reacts; black before he reaches the floor.
// Sets: OFFICE at the origin (old office: 4-leg chairs / new office: 5-leg chairs), STUDIO at x +300 (peach), LAB at x -300 (grey test lab).
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep33-chair-legs/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const STU = v3(300, 0, 0), LAB = v3(-300, 0, 0), PI = Math.PI;
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
const cam = (L, E, T, fov = 50) => L.look(E, T, fov);
const UP = v3(0, 1, 0);

// ================= the chair (local: faces +z, floor y 0). n legs of reach R from the hub; legs at angle a: foot (R sin a, 0, R cos a); back = a PI =================
const LR = 0.34, SEAT = 0.545;
class Chair {
  constructor(par, n, col, o = {}) {
    // (ep33, owner: "add way more detail") moulded, padded chair: rounded cushions with piping seams, curved backrest on a plastic shell, T-armrests,
    // seat mechanism + lever, gas-lift bellows, tapered ribbed legs with end caps, twin-wheel hooded castors
    this.n = n; this.R = o.R ?? LR; const r = (this.r = new THREE.Group()); par.add(r);
    this.piv = new THREE.Group(); r.add(this.piv); this.body = new THREE.Group(); this.piv.add(this.body);
    const old = !!o.base, legM = old ? mat(0xc4cad2, { roughness: 0.22, metalness: 0.3 }) : mat(0x1d1f23, { roughness: 0.42 }), chrome = mat(0xc4cad2, { roughness: 0.22, metalness: 0.3 });
    const cush = (this.cush = mat(col, { roughness: 0.85 })), blk = mat(0x17181b, { roughness: 0.5 }), shell = mat(0x222428, { roughness: 0.38 }), seam = mat(new THREE.Color(col).multiplyScalar(0.55), { roughness: 0.9 }), tyre = mat(0x2a2b2f, { roughness: 0.7 });
    this.legs = [];
    for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.y = 0.115; this.body.add(g); const rod = new THREE.Group(); g.add(rod);
      const lg = new THREE.CylinderGeometry(0.018, 0.026, 1, 10, 1); lg.rotateX(PI / 2); lg.translate(0, 0, 0.5); const m = add(rod, lg, legM); m.scale.set(1.25, 0.85, 1); m.rotation.x = 0.04;
      if (!old) add(rod, new THREE.BoxGeometry(0.01, 0.03, 0.8), legM, 0, 0.018, 0.5).rotation.x = 0.04;
      const cg = new THREE.Group(); g.add(cg); add(cg, new THREE.CylinderGeometry(0.03, 0.026, 0.03, 14), legM, 0, -0.005, 0);
      add(cg, new THREE.CylinderGeometry(0.009, 0.009, 0.03, 8), chrome, 0, -0.03, 0); const hood = add(cg, new THREE.CylinderGeometry(0.036, 0.036, 0.045, 18, 1, false, 0, PI), blk, 0, -0.072, -0.018); hood.rotation.z = PI / 2;
      for (const s of [-1, 1]) { const w = add(cg, new THREE.CylinderGeometry(0.03, 0.03, 0.016, 18), tyre, s * 0.014, -0.077, -0.018); w.rotation.z = PI / 2; const hb = add(cg, new THREE.CylinderGeometry(0.012, 0.012, 0.018, 10), chrome, s * 0.014, -0.077, -0.018); hb.rotation.z = PI / 2; }
      this.legs.push({ g, rod, cg }); }
    add(this.body, new THREE.CylinderGeometry(0.05, 0.075, 0.07, 20), legM, 0, 0.12, 0); add(this.body, new THREE.CylinderGeometry(0.03, 0.03, 0.02, 16), chrome, 0, 0.16, 0);
    for (let k = 0; k < 5; k++) add(this.body, new THREE.CylinderGeometry(0.038 - 0.002 * k, 0.04 - 0.002 * k, 0.04, 16), blk, 0, 0.19 + k * 0.042, 0); // bellows
    add(this.body, new THREE.CylinderGeometry(0.022, 0.022, 0.12, 12), chrome, 0, 0.4, 0);
    const top = (this.top = new THREE.Group()); this.body.add(top);
    box(top, 0.2, 0.05, 0.22, shell, 0, 0.445, 0.0); const lev = add(top, new THREE.CylinderGeometry(0.007, 0.007, 0.16, 8), chrome, 0.15, 0.44, 0.05); lev.rotation.z = PI / 2 - 0.25; add(top, new THREE.SphereGeometry(0.016, 10, 8), blk, 0.23, 0.46, 0.05);
    const rr = (w, d, rad) => { const s = new THREE.Shape(), x = w / 2 - rad, z = d / 2 - rad; s.moveTo(-x, -d / 2); s.lineTo(x, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -z); s.lineTo(w / 2, z); s.quadraticCurveTo(w / 2, d / 2, x, d / 2); s.lineTo(-x, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, z); s.lineTo(-w / 2, -z); s.quadraticCurveTo(-w / 2, -d / 2, -x, -d / 2); return s; };
    const pad = (w, d, th, b, m) => { const g = new THREE.ExtrudeGeometry(rr(w - 2 * b, d - 2 * b, 0.06), { depth: th, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 10 }); g.rotateX(-PI / 2); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
    const pipe = (w, d, m) => { const s = rr(w, d, 0.07), pts = s.getPoints(40).map((p) => v3(p.x, 0, -p.y)); return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.0055, 6, true), m); };
    const ps = add(top, new THREE.BoxGeometry(0.47, 0.02, 0.45), shell, 0, 0.475, 0.01); // seat pan shell
    this.seat = pad(0.5, 0.48, 0.035, 0.025, cush); this.seat.position.set(0, 0.485, 0.01); this.seat.castShadow = this.seat.receiveShadow = true; top.add(this.seat);
    const sp1 = pipe(0.5, 0.48, seam); sp1.position.set(0, 0.52, 0.01); top.add(sp1); const sp2 = pipe(0.36, 0.34, seam); sp2.position.set(0, 0.546, 0.01); sp2.scale.y = 1; top.add(sp2);
    add(top, new THREE.CylinderGeometry(0.03, 0.03, 0.46, 14), cush, 0, 0.51, 0.24).rotation.z = PI / 2; // waterfall front edge
    // T armrests
    for (const s of [-1, 1]) { box(top, 0.03, 0.22, 0.05, shell, s * 0.255, 0.6, -0.04); box(top, 0.04, 0.03, 0.2, shell, s * 0.255, 0.49, -0.02); const ap = pad(0.07, 0.25, 0.012, 0.012, blk); ap.position.set(s * 0.258, 0.705, -0.02); ap.castShadow = true; top.add(ap); }
    const bk = (this.bk = new THREE.Group()); bk.position.set(0, 0.5, -0.22); top.add(bk);
    // curved backrest: rounded pad bent round a vertical cylinder + lumbar bulge, on a dark shell with a spine
    const bend = (g, k = 0.9, lum = 0.018) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) + k * x * x + lum * Math.exp(-Math.pow((y + 0.08) / 0.1, 2))); } p.needsUpdate = true; g.computeVertexNormals(); return g; };
    const bpG = new THREE.ExtrudeGeometry(rr(0.4, 0.5, 0.09), { depth: 0.035, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 5, curveSegments: 10 }); bpG.translate(0, 0, 0); // shape in xy (y up), depth along z
    const shp = new THREE.Shape(); bend(bpG); this.back = new THREE.Mesh(bpG, cush); this.back.position.set(0, 0.47, -0.04); this.back.castShadow = true; bk.add(this.back);
    const shG = bend(new THREE.ExtrudeGeometry(rr(0.47, 0.56, 0.1), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 })); const sh = new THREE.Mesh(shG, shell); sh.position.set(0, 0.47, -0.065); sh.castShadow = true; bk.add(sh);
        box(bk, 0.07, 0.34, 0.03, shell, 0, 0.1, -0.075); box(bk, 0.07, 0.04, 0.24, shell, 0, -0.04, 0.06);
    this.setLegs(Array.from({ length: n }, (_, i) => (o.phase ?? PI / n) + (i * 2 * PI) / n));
  }
  setLegs(ang, lens) { this.ang = ang; this.lens = ang.map((_, i) => (lens ? lens[i] : this.R)); this.legs.forEach((l, i) => { const v = i < ang.length && this.lens[i] > 0.01; l.g.visible = v; if (!v) return; l.g.rotation.y = ang[i]; l.rod.scale.z = this.lens[i]; l.cg.position.z = this.lens[i]; l.cg.rotation.y = 0.4 * Math.sin(i * 2.1); }); }
  footsL() { return this.ang.map((a, i) => v3(this.lens[i] * Math.sin(a), 0, this.lens[i] * Math.cos(a))); }
  feet() { this.r.updateMatrixWorld(true); return this.footsL().map((p) => this.body.localToWorld(p.clone())); }
  hub() { this.r.updateMatrixWorld(true); return this.body.localToWorld(v3(0, 0, 0)); }
  W(x, y, z) { this.r.updateMatrixWorld(true); return this.body.localToWorld(v3(x, y, z)); }
  T(x, y, z) { this.r.updateMatrixWorld(true); return this.top.localToWorld(v3(x, y, z)); }
  // distance from the hub to the support edge, looking along local direction angle a (0 = +z front, PI = back)
  edge(a) { const P = this.footsL(), u = [Math.sin(a), Math.cos(a)]; let best = 9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ex = q.x - p.x, ez = q.z - p.z, den = u[0] * ez - u[1] * ex; if (Math.abs(den) < 1e-6) continue; const t = (p.x * ez - p.z * ex) / den, s = (p.x * u[1] - p.z * u[0]) / den; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.min(best, t); } return best; }
  // tip by th over the support edge in direction a (local), recline the back, swivel the seat
  set(o = {}) { const a = o.dir ?? PI, th = o.tip ?? 0, d = this.edge(a), u = v3(Math.sin(a), 0, Math.cos(a));
    this.piv.position.copy(u).multiplyScalar(d); this.body.position.copy(u).multiplyScalar(-d); this.piv.quaternion.setFromAxisAngle(UP.clone().cross(u).normalize(), th);
    this.top.rotation.y = o.swivel ?? 0; this.bk.rotation.x = -(o.recline ?? 0.12); this.top.visible = o.top ?? true; }
}
// seated person on a chair (parented to the chair's swivel top); lean = spine back, flail = arms windmill, kick = legs up
function sit(f, ch, o = {}) { if (f.r.parent !== ch.top) ch.top.add(f.r); f.r.visible = true; f.r.position.set(0, SEAT - 0.48, -0.05); f.r.rotation.set(0, 0, 0); f.pose('type', o.ph ?? 0); f.b.position.y = -0.38;
  const ln = o.lean ?? 0, fl = o.flail ?? 0, kk = o.kick ?? 0, T = o.t ?? 0; f.sp.rotation.x = -ln; f.hd.rotation.x = 0.1 - 0.4 * fl + (o.look ?? 0); f.hd.rotation.y = o.turn ?? 0;
  if (o.type) f.ar.forEach((a) => { a.s.rotation.set(-0.75, 0, 0); a.e.rotation.x = -0.85 + 0.07 * Math.sin(T * 9 + a.d); });
  else if (!fl) f.ar.forEach((a, k) => { a.s.rotation.set(-0.35 + (o.arms ?? 0), 0, a.d * 0.12); a.e.rotation.x = -1.0; });
  if (fl) f.ar.forEach((a, k) => { const w = T * 13 + k * 2.4; a.s.rotation.set(lerp(-0.4, -2.3 + 0.75 * Math.sin(w), fl), 0, a.d * lerp(0.12, 0.85 + 0.25 * Math.cos(w), fl)); a.e.rotation.x = lerp(-0.9, -0.35 - 0.3 * Math.sin(w + 1), fl); });
  f.lg.forEach((l, k) => { const w = T * 11 + k * 2.2; l.h.rotation.x = -1.5 - 0.55 * kk + 0.25 * kk * Math.sin(w); l.k.rotation.x = lerp(1.5, 0.45 + 0.3 * Math.sin(w + 1), kk); });
  f.expr(o.expr ?? 0.05); }
function dress(f, legC, shoeC) { f.lg.forEach((l) => l.h.traverse((o) => { if (o.isMesh) o.material = mat(o.geometry.type === 'SphereGeometry' ? shoeC : legC, { roughness: 0.7 }); })); }

// ================= the office =================
const BX = 0, BZ = -1.1; // the passer-by's path (behind the hero's chair)
let DI = 0;
function desk(R, x, z, ry, o = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; R.add(g); const top = mat(0xf2efe8, { roughness: 0.5 }), leg = mat(0x5a606a, { roughness: 0.4 }), di = DI++, mx = o.mx ?? 0;
  box(g, 1.4, 0.035, 0.72, top, 0, 0.745, 0); box(g, 1.4, 0.012, 0.72, mat(0xb9b4aa), 0, 0.722, 0); for (const sx of [-0.66, 0.66]) { box(g, 0.05, 0.72, 0.05, leg, sx, 0.36, -0.3); box(g, 0.05, 0.72, 0.05, leg, sx, 0.36, 0.3); box(g, 0.05, 0.05, 0.6, leg, sx, 0.04, 0); }
  box(g, 1.3, 0.3, 0.02, leg, 0, 0.55, -0.33); // modesty panel
  const ped = box(g, 0.42, 0.6, 0.55, mat(0xd9dce1, { roughness: 0.5 }), 0.42, 0.31, -0.02); for (let k = 0; k < 3; k++) { box(g, 0.4, 0.005, 0.005, mat(0x9aa0a8), 0.42, 0.21 + k * 0.17, 0.255); box(g, 0.12, 0.018, 0.02, mat(0x5a606a), 0.42, 0.25 + k * 0.17, 0.27); }
  // monitor with a UI on screen, stand, keyboard with keys, mouse + mat, phone, papers, pen pot, sticky notes, cable
  const scr = tex(256, 144, (c, w, h) => { c.fillStyle = '#eaf2fb'; c.fillRect(0, 0, w, h); c.fillStyle = ['#2f7fc1', '#3f9b6c', '#e8553d', '#7b56a8'][di % 4]; c.fillRect(0, 0, w, 16); c.fillStyle = '#c9d6e3'; c.fillRect(0, 16, 46, h);
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(40,60,90,0.55)'; c.fillRect(56, 26 + i * 16, 60 + 120 * hash(di, i), 6); } c.fillStyle = ['#ffd23f', '#6fd3ff', '#5fe08a'][di % 3]; for (let i = 0; i < 6; i++) { const bh = 20 + 50 * hash(di + 7, i); c.fillRect(150 + i * 15, 130 - bh, 10, bh); } });
  box(g, 0.58, 0.35, 0.025, mat(0x1b1e24, { roughness: 0.35 }), mx, 1.02, -0.2); const sc = add(g, new THREE.PlaneGeometry(0.54, 0.31), new THREE.MeshStandardMaterial({ map: scr, emissive: 0xffffff, emissiveMap: scr, emissiveIntensity: 0.55, roughness: 0.3 }), mx, 1.02, -0.186); sc.castShadow = false;
  box(g, 0.05, 0.2, 0.04, mat(0x2b2e34), mx, 0.85, -0.23); box(g, 0.24, 0.012, 0.18, mat(0x2b2e34), mx, 0.768, -0.22);
  const kt = tex(256, 80, (c, w, h) => { c.fillStyle = '#2b2e34'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4f58'; for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) c.fillRect(4 + k * 16.6, 4 + r * 15, 13, 12); c.fillRect(60, 64, 120, 12); });
  add(g, new THREE.BoxGeometry(0.44, 0.022, 0.15), [mat(0x2b2e34), mat(0x2b2e34), new THREE.MeshStandardMaterial({ map: kt, roughness: 0.6 }), mat(0x2b2e34), mat(0x2b2e34), mat(0x2b2e34)], mx, 0.774, 0.06);
  box(g, 0.22, 0.004, 0.19, mat(0x34495e, { roughness: 0.9 }), mx + 0.36, 0.765, 0.07); const ms = add(g, new THREE.SphereGeometry(0.03, 14, 10), mat(0xe9ecef, { roughness: 0.35 }), mx + 0.36, 0.775, 0.07); ms.scale.set(0.75, 0.45, 1.15);
  const pa = mat(0xfbfbf8, { roughness: 0.85 }); for (let k = 0; k < 3; k++) { const p = box(g, 0.21, 0.004, 0.297, pa, mx - 0.42 + 0.02 * k, 0.766 + k * 0.004, 0.08 - 0.01 * k); p.rotation.y = 0.2 * (hash(di, k) - 0.5); }
  add(g, new THREE.CylinderGeometry(0.035, 0.032, 0.1, 14), mat(0x3a3f49), mx + 0.58, 0.812, -0.22); for (let k = 0; k < 4; k++) { const pn = add(g, new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), mat([0x2f7fc1, 0xe8553d, 0x111111, 0xf2b633][k]), mx + 0.58 + 0.012 * Math.cos(k * 1.6), 0.86, -0.22 + 0.012 * Math.sin(k * 1.6)); pn.rotation.z = 0.15 * Math.cos(k * 2); }
  if (di % 2 === 0) { box(g, 0.18, 0.05, 0.2, mat(0x2b2e34), mx - 0.5, 0.78, -0.15).rotation.x = -0.25; box(g, 0.05, 0.03, 0.17, mat(0x1b1e24), mx - 0.56, 0.81, -0.15); }
  [['#ffd23f', -0.24, 1.14], ['#ff9fb2', 0.25, 0.9], ['#9be7c4', 0.24, 1.12]].slice(0, 1 + (di % 3)).forEach(([c, dx, y]) => box(g, 0.06, 0.06, 0.002, mat(c), mx + dx, y, -0.183));
  const cab = add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.75, 6), mat(0x15161a), mx + 0.05, 0.38, -0.31); cab.rotation.z = 0.05; if (o.plant) add(g, new THREE.IcosahedronGeometry(0.12, 1), mat(0x3f8a46, { flatShading: true }), 0.55, 0.9, -0.15);
  if (o.mug) { add(g, new THREE.CylinderGeometry(0.04, 0.035, 0.09, 14), mat(o.mug), -0.45, 0.805, 0.05); } return g; }
function buildOffice(L) {
  const R = (K.of = new THREE.Group()); L.scene.add(R);
  const carpet = tex(256, 256, (g, w, h) => { g.fillStyle = '#7f8b99'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '255,255,255' : '20,30,40'},0.06)`; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 2, 2); } g.strokeStyle = 'rgba(30,40,50,0.25)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [24, 24]);
  const fl = add(R, new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }), 0, 0, 0); fl.rotation.x = -PI / 2; fl.castShadow = false;
  const wall = mat(0xe9e4da, { roughness: 0.9 }); box(R, 24, 3.4, 0.2, wall, 0, 1.7, -5.2); box(R, 0.2, 3.4, 24, wall, -6, 1.7, 0); box(R, 24, 0.2, 24, mat(0xf4f2ee, { roughness: 0.9 }), 0, 3.45, 0).castShadow = false;
  for (let i = 0; i < 5; i++) { box(R, 2.0, 1.8, 0.06, mat(0xbfe3f7, { emissive: 0x9ccbe6, emissiveIntensity: 0.6, roughness: 0.1 }), -4 + i * 2.4, 1.75, -5.08); box(R, 2.1, 0.08, 0.12, mat(0xffffff), -4 + i * 2.4, 0.82, -5.04); }
  for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8, y = 1.1 + 0.25 * hash(i, 4); box(R, 1.0, y * 0.5, 0.05, mat(0x8fb0c4, { emissive: 0x5a7d92, emissiveIntensity: 0.5 }), x, 0.7 + y * 0.25, -5.06); }
  for (let i = 0; i < 6; i++) box(R, 1.2, 0.04, 0.4, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.9 }), -3 + (i % 3) * 3, 3.33, -3 + Math.floor(i / 3) * 3.5).castShadow = false;
  box(R, 24, 0.1, 0.03, mat(0xbdb6a9), 0, 0.05, -5.09); box(R, 0.03, 0.1, 24, mat(0xbdb6a9), -5.89, 0.05, 0);
  for (const [z, c] of [[-3.0, ['#2f7fc1', '#f2b633']], [-0.6, ['#e8553d', '#3f9b6c']], [1.9, ['#7b56a8', '#ffd23f']]]) { const pic = tex(128, 96, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = c[0]; g.beginPath(); g.arc(44, 54, 26, 0, 7); g.fill(); g.fillStyle = c[1]; g.fillRect(70, 22, 40, 56); });
    box(R, 0.04, 0.62, 0.82, mat(0x2b2e34), -5.88, 1.75, z); const pp = add(R, new THREE.PlaneGeometry(0.74, 0.54), new THREE.MeshStandardMaterial({ map: pic, roughness: 0.6 }), -5.855, 1.75, z); pp.rotation.y = PI / 2; }
  const clk = tex(128, 128, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.fillStyle = '#222'; g.fillRect(64 + 48 * Math.sin(a) - 2, 64 - 48 * Math.cos(a) - 6, 4, 12); } g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 28); g.moveTo(64, 64); g.lineTo(92, 76); g.stroke(); });
  add(R, new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ map: clk, roughness: 0.5 }), 0.6, 2.75, -5.09);
  const nb = tex(256, 160, (g, w, h) => { g.fillStyle = '#b98a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = ['#fbfbf8', '#ffd23f', '#9be7c4', '#ff9fb2'][i % 4]; g.save(); g.translate(20 + (i % 3) * 80 + 10 * hash(i, 1), 14 + Math.floor(i / 3) * 48); g.rotate(0.12 * (hash(i, 2) - 0.5)); g.fillRect(0, 0, 60, 40); g.restore(); } });
  box(R, 1.3, 0.82, 0.03, mat(0x6a4a2a), -2.2, 1.8, -5.08); add(R, new THREE.PlaneGeometry(1.24, 0.76), new THREE.MeshStandardMaterial({ map: nb, roughness: 0.9 }), -2.2, 1.8, -5.06);
  for (let i = 0; i < 8; i++) box(R, 0.03, 0.03, 24, mat(0xd8d4cc), -5 + i * 1.4, 3.42, 0).castShadow = false; // ceiling grid
  add(R, new THREE.CylinderGeometry(0.16, 0.16, 0.38, 16), mat(0xbfe3f7, { transparent: true, opacity: 0.7, roughness: 0.1 }), 5.1, 1.3, -2.2); box(R, 0.36, 1.1, 0.34, mat(0xeef0f2), 5.1, 0.55, -2.2); // water cooler
  box(R, 1.8, 1.0, 0.04, mat(0xfbfbfb, { roughness: 0.3 }), 3.6, 1.55, -5.05); for (let i = 0; i < 4; i++) box(R, 0.7 + 0.5 * hash(i, 7), 0.03, 0.01, mat([0x2f7fc1, 0xe8553d, 0x3f9b6c, 0x2f7fc1][i]), 3.3 + 0.2 * hash(i, 8), 1.85 - i * 0.18, -5.02);
  for (const [x, z] of [[-5.3, -4.4], [5.2, -4.3], [-5.3, 2.2]]) { add(R, new THREE.CylinderGeometry(0.22, 0.17, 0.42, 12), mat(0xd9d3c7), x, 0.21, z); for (let k = 0; k < 4; k++) add(R, new THREE.IcosahedronGeometry(0.28 - k * 0.04, 1), mat(0x3f8a46, { flatShading: true }), x + 0.05 * Math.sin(k * 2), 0.6 + k * 0.28, z + 0.05 * Math.cos(k * 2)); }
  box(R, 0.7, 0.9, 0.55, mat(0xd8dce2), -4.6, 0.45, -2.2); box(R, 0.6, 0.12, 0.45, mat(0x3a3f49), -4.6, 0.96, -2.2); // printer
  // desks: the hero's desk to his right; rows behind
  K.desks = [desk(R, -0.95, 0.15, PI / 2, { mx: 0.1, mug: 0x2f7fc1, plant: true }), desk(R, 1.9, -0.1, -PI / 2, { mug: 0xe8553d }), desk(R, -1.9, -2.5, 0, { plant: true }), desk(R, 0.2, -2.5, 0), desk(R, 2.3, -2.5, 0, { mug: 0xf2b633 }), desk(R, -3.4, 0.9, PI / 2), desk(R, 3.6, 1.0, -PI / 2, { plant: true })];
  // chairs: every slot has an old 4-leg chair and a new 5-leg chair (mode decides which)
  const SL = [[0, 0, 0], [1.25, -0.1, PI / 2], [-1.9, -1.85, PI], [0.2, -1.85, PI], [2.3, -1.85, PI], [-2.75, 0.9, -PI / 2], [3.0, 1.0, PI / 2]];
  K.c4 = SL.map(([x, z, ry], i) => { const c = new Chair(R, 4, [0xc8473a, 0x6a7380, 0x6a7380, 0xc8473a, 0x6a7380, 0x6a7380, 0xc8473a][i], { base: 0x3a3d44 }); c.r.position.set(x, 0, z); c.r.rotation.y = ry; return c; });
  K.c5 = SL.map(([x, z, ry], i) => { const c = new Chair(R, 5, [0x2f6fb8, 0x2c3440, 0x2c3440, 0x2f6fb8, 0x2c3440, 0x2c3440, 0x2f6fb8][i]); c.r.position.set(x, 0, z); c.r.rotation.y = ry; return c; });
  // people: hero (A, on the slot-0 chair), passer-by B with mug + papers, C chatting (standing), D typing (slot 3), E at the printer, F + G chatting at the whiteboard
  K.A = new Fig(R, 1201); K.B = new Fig(R, 1219); K.C = new Fig(R, 1236); K.D = new Fig(R, 1254); K.E = new Fig(R, 1270); K.F = new Fig(R, 1288); K.G = new Fig(R, 1305);
  dress(K.A, 0x3a4a63, 0x1c1c20); dress(K.B, 0x2c2f3a, 0x7a3b2a);
  K.mug = new THREE.Group(); R.add(K.mug); add(K.mug, new THREE.CylinderGeometry(0.042, 0.036, 0.1, 16), mat(0xf6f3ec, { roughness: 0.4 })); add(K.mug, new THREE.CylinderGeometry(0.036, 0.036, 0.005, 16), mat(0x4a2a16), 0, 0.044, 0);
  const hd = add(K.mug, new THREE.TorusGeometry(0.026, 0.008, 6, 12, PI), mat(0xf6f3ec)); hd.position.x = 0.042; hd.rotation.z = -PI / 2;
  const NS = 46, sg = new THREE.SphereGeometry(1, 8, 6); K.drops = new THREE.InstancedMesh(sg, mat(0x5a3418, { roughness: 0.25 }), NS); K.drops.frustumCulled = false; R.add(K.drops);
  K.dv = Array.from({ length: NS }, (_, i) => ({ v: v3(0.6 * (hash(i, 1) - 0.5) + 0.3, 1.6 + 1.6 * hash(i, 2), -0.9 - 1.6 * hash(i, 3)), s: 0.012 + 0.022 * hash(i, 4) }));
  K.paper = Array.from({ length: 6 }, (_, i) => { const p = add(R, new THREE.PlaneGeometry(0.21, 0.297), mat(0xfbfbf8, { side: THREE.DoubleSide, roughness: 0.8 })); p.castShadow = false; return p; });
  K.stack = box(R, 0.22, 0.04, 0.3, mat(0xfbfbf8), 0, 0, 0);
}
// ---- hook timeline (global T, seconds) ----
const TH = 0.3, TF = 3.55, TB = 5.28; // backrest knocks the mug; he goes over; black
const tipA = (T) => (T < TH ? lerp(0.3, 0.5, ease(T / TH)) : T < TF ? 0.5 + 0.06 * Math.sin((T - TH) * 7.5) * Math.exp(-(T - TH) * 0.1) - 0.04 * seg(T, TH, TH + 0.4) : 0.46 + 0.9 * Math.pow(clamp((T - TF) / (TB - TF)), 1.8));
function bPos(T) { const st = seg(T, TH + 0.08, 1.6); return v3(lerp(-1.25, -0.12, clamp(T / (TH + 0.08))) - 0.6 * st, 0, BZ - 0.22 * st); } // she walks +x along z BZ, staggers back and aside after the knock
function stand(f) { if (f.r.parent !== K.of) K.of.add(f.r); }
function poseB(T) { const B = K.B; stand(B); const bp = bPos(T); B.r.visible = true; B.r.position.copy(bp); B.r.rotation.set(0, PI / 2 - 0.5 * seg(T, TH + 0.05, TH + 0.4), 0); const re = seg(T, TH + 0.03, TH + 0.33);
  B.pose('walk', bp.x * 4.4); if (re > 0) { B.b.rotation.x = -0.2 * re; B.sp.rotation.x = -0.3 * re; B.hd.rotation.x = -0.4 * re; B.hd.rotation.y = 0.3 * re; B.ar.forEach((a, k) => { a.s.rotation.set(lerp(-0.4, -2.3, re), 0, (k ? -1 : 1) * lerp(0.1, -0.55, re)); a.e.rotation.x = lerp(-0.3, -2.0, re); }); }
  else { B.ar[0].s.rotation.set(-0.55, 0, -0.45); B.ar[0].e.rotation.x = -1.35; B.ar[1].s.rotation.set(-0.3, 0, 0.1); B.ar[1].e.rotation.x = -1.4; }
  B.expr(re > 0 ? 1 : 0.1); B.r.updateMatrixWorld(true); return { bp, hand: B.ar[0].e.localToWorld(v3(0, -0.24, 0.02)) }; }
function hookOffice(T, o = {}) {
  officeMode('old'); const A = K.A, B = K.B, C = K.C, D = K.D, E = K.E, F = K.F, G = K.G, ch = K.c4[0];
  const th = o.calm ? 0 : tipA(T); ch.set({ tip: th, recline: 0.2 + 0.15 * clamp(th), swivel: 0 });
  sit(A, ch, { t: T, lean: 0.08 + 0.1 * clamp(th), flail: o.calm ? 0 : clamp(0.3 + T / 0.25), kick: o.calm ? 0 : clamp(0.4 + T / 0.3), expr: o.calm ? 0.05 : 0.95, look: -0.1 });
  // B: walking past behind, mug in her chair-side hand; knocked at TH: recoil + hands to face, papers fly
  if (!K.m0) K.m0 = poseB(TH - 0.001).hand.add(v3(0, 0.03, 0));
  const { bp, hand } = poseB(T), mg = K.mug; mg.visible = true;
  if (T < TH) { mg.position.copy(hand).add(v3(0, 0.03, 0)); mg.rotation.set(0, 0, 0); }
  else { const u = T - TH, p0 = K.m0 || hand; mg.position.set(p0.x + 0.5 * u, Math.max(0.05, p0.y + 2.2 * u - 4.9 * u * u), p0.z - 1.1 * u); mg.rotation.set(-u * 9, 0, u * 5); if (mg.position.y <= 0.05) mg.rotation.set(PI / 2, 0, 0.6); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); K.dv.forEach((d, i) => { const u = T - TH - 0.02 * hash(i, 5); let s = 0; const p = v3(0, -9, 0);
    if (u > 0 && u < 0.75) { const p0 = K.m0 || hand; p.set(p0.x + d.v.x * u, p0.y + 0.05 + d.v.y * 0.6 * u - 4.9 * u * u, Math.max(bp.z + 0.12, p0.z + d.v.z * u * 0.6)); s = d.s * (1 - 0.6 * u); if (p.y < 0.01 || (p.z <= bp.z + 0.121 && u > 0.12)) s = 0; }
    m4.compose(p, q, v3(s, s * 0.8, s)); K.drops.setMatrixAt(i, m4); }); K.drops.instanceMatrix.needsUpdate = true; K.drops.visible = !o.calm;
  K.stack.visible = T < TH; const h2 = B.ar[1].e.localToWorld(v3(0, -0.2, 0.06)); K.stack.position.copy(h2); K.stack.rotation.set(0, PI / 2, 0);
  K.paper.forEach((p, i) => { const u = T - TH - 0.05; p.visible = u > 0 && !o.calm; if (!p.visible) return; const fall = Math.min(1.05, 0.9 * u - 0.06 * u * u); p.position.set(h2.x + (0.25 + 0.35 * hash(i, 1)) * Math.min(u, 1.6) + 0.06 * Math.sin(u * 4 + i), Math.max(0.01, h2.y + 0.45 * Math.sin(Math.min(u, 0.5) * PI) * (0.6 + hash(i, 2)) - fall * 0.9), h2.z - (0.2 + 0.5 * hash(i, 3)) * Math.min(u, 1.6)); p.rotation.set(-PI / 2 + 1.2 * Math.sin(u * 3 + i), u * (1 + i * 0.4), 0.8 * Math.sin(u * 2.5 + i * 2)); });
  // C: was chatting (standing at his desk), lunges to grab the chair at ~0.5 s
  const lg = o.calm ? 0 : seg(T, 0.35, 1.2); stand(C); C.r.visible = true; C.r.position.set(lerp(1.25, 0.62, lg), 0, lerp(0.05, -0.42, lg)); C.r.rotation.set(0, -PI / 2 - 0.15 - 0.35 * lg, 0); C.pose(lg > 0 && lg < 1 ? 'walk' : 'walk', lg * 9);
  if (lg > 0) { C.sp.rotation.x = 0.35 * lg; C.ar.forEach((a, k) => { a.s.rotation.set(-1.45 * lg - 0.2 * Math.sin(T * 9 + k), 0, (k ? -1 : 1) * 0.15); a.e.rotation.x = -0.25; }); C.hd.rotation.x = 0.15; C.expr(0.95); }
  else { C.ar[1].s.rotation.set(-0.6 - 0.3 * Math.sin(T * 5), 0, -0.2); C.ar[1].e.rotation.x = -1.2; C.hd.rotation.y = 0.15 * Math.sin(T * 2); C.expr(0.15); }
  // D typing at the desk behind, turns and jolts; E at the printer jumps; F + G at the whiteboard turn, hands up
  const dr = o.calm ? 0 : seg(T, 0.45, 0.8); const d4 = K.c4[3]; d4.set({}); sit(D, d4, { t: T, type: dr < 0.5, arms: -1.6 * dr, expr: 0.1 + 0.85 * dr, turn: 1.4 * dr, lean: -0.1 * dr }); if (dr > 0.5) D.ar.forEach((a) => { a.s.rotation.set(-1.9, 0, a.d * 0.5); a.e.rotation.x = -1.7; });
  const er = o.calm ? 0 : seg(T, 0.55, 0.95); stand(E); E.r.visible = true; E.r.position.set(-4.0, 0, -2.0); E.r.rotation.set(0, 1.1 + 0.6 * er, 0); E.pose('walk', 0); E.b.position.y = 0.08 * Math.sin(er * PI); E.ar.forEach((a, k) => { a.s.rotation.set(-0.2 - 2.0 * er, 0, (k ? -1 : 1) * 0.4 * er); a.e.rotation.x = -0.3 - 0.9 * er; }); E.expr(0.1 + 0.9 * er);
  [[F, 3.0, -4.2, -0.4, 0.5], [G, 4.2, -4.0, 0.5, 0.62]].forEach(([f, x, z, ry, t0]) => { const r = o.calm ? 0 : seg(T, t0, t0 + 0.35); stand(f); f.r.visible = true; f.r.position.set(x, 0, z); f.r.rotation.set(0, ry + (x < 3.5 ? 0.9 : -1.0) * r + 0.3, 0); f.pose('walk', 0); f.b.position.y = 0.02 * Math.abs(Math.sin(T * 3 + x));
    f.ar.forEach((a, k) => { a.s.rotation.set(lerp(-0.4 - 0.3 * Math.sin(T * 4 + x + k), -2.1, r), 0, (k ? -1 : 1) * lerp(0.2, 0.3, r)); a.e.rotation.x = lerp(-1.0, -1.8, r); }); f.hd.rotation.x = -0.1 * r; f.expr(0.1 + 0.85 * r); });
}
function officeMode(m) { const old = m === 'old'; K.c4.forEach((c) => (c.r.visible = old)); K.c5.forEach((c) => (c.r.visible = !old)); }
function hidePeople() { [K.A, K.B, K.C, K.D, K.E, K.F, K.G].forEach((f) => (f.r.visible = false)); K.mug.visible = false; K.drops.visible = false; K.paper.forEach((p) => (p.visible = false)); K.stack.visible = false; }

// ================= studio + lab =================
function buildStudio(L) { const R = (K.st = new THREE.Group()); R.position.copy(STU); L.scene.add(R);
  const fl = add(R, new THREE.CircleGeometry(14, 48), mat(0xf6dccb, { roughness: 0.9 }), 0, 0, 0); fl.rotation.x = -PI / 2; fl.castShadow = false;
  const gridT = tex(512, 512, (g, w, h) => { g.strokeStyle = 'rgba(160,90,70,0.18)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [10, 10]);
  const gr = add(R, new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ map: gridT, transparent: true }), 0, 0.002, 0); gr.rotation.x = -PI / 2; gr.castShadow = false; gr.receiveShadow = false;
  K.s4 = new Chair(R, 4, 0xc8473a, { base: 0x3a3d44 }); K.s5 = new Chair(R, 5, 0x2f6fb8); K.s6 = new Chair(R, 6, 0x3f9b6c); K.s3 = new Chair(R, 3, 0xf2b633);
  K.sf = new Fig(R, 1322); dress(K.sf, 0x2c2f3a, 0x1c1c20); }
function buildLab(L) { const R = (K.lb = new THREE.Group()); R.position.copy(LAB); L.scene.add(R);
  const fl = add(R, new THREE.PlaneGeometry(30, 30), mat(0x8d9096, { roughness: 0.92 }), 0, 0, 0); fl.rotation.x = -PI / 2; fl.castShadow = false;
  box(R, 14, 5, 0.2, mat(0x5f666f, { roughness: 0.9 }), 0, 2.5, -3.2); for (let i = 0; i < 6; i++) box(R, 0.05, 5, 0.05, mat(0xf2c632), -5 + i * 2, 2.5, -3.08);
  box(R, 3.2, 0.12, 2.6, mat(0x3a3f49, { roughness: 0.6 }), 0, 0.06, 0); const st = mat(0x2a6fb8, { roughness: 0.45 });
  for (const x of [-1.0, 1.0]) { box(R, 0.1, 1.9, 0.1, st, x, 1.05, 1.6); } box(R, 2.1, 0.1, 0.1, st, 0, 2.0, 1.6); box(R, 0.08, 1.1, 0.08, st, 0, 1.45, 1.6); // rig frame in front
  K.ram = new THREE.Group(); R.add(K.ram); add(K.ram, new THREE.CylinderGeometry(0.05, 0.05, 0.8, 12), mat(0xc0c6ce, { roughness: 0.3, metalness: 0.2 }), 0, 0, 0.4).rotation.x = PI / 2; add(K.ram, new THREE.CylinderGeometry(0.09, 0.09, 0.3, 14), mat(0x2b2e34), 0, 0, 0.85).rotation.x = PI / 2; box(K.ram, 0.12, 0.12, 0.03, mat(0x15161a), 0, 0, 0);
    K.lc = new Chair(R, 5, 0x5a626e); K.lc.r.position.set(0, 0.12, 0); K.l4 = new Chair(R, 4, 0xc8473a, { base: 0x3a3d44 }); K.l4.r.position.set(0, 0.12, 0);
  K.disk = Array.from({ length: 6 }, () => add(R, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 24), mat(0x2b2e34, { roughness: 0.4 }))); }
function disks(ch, n, tipK = 0) { K.disk.forEach((d, i) => { const vis = i < n; d.visible = vis; if (!vis) return; const u = clamp(n - i); const p = ch.T(0, SEAT + 0.03 + i * 0.052 + 0.5 * (1 - u), -0.02 - 0.0); d.position.copy(K.lb.worldToLocal(p)); d.rotation.set(ch.piv.rotation.x, 0, 0); }); }

// ================= setup + modes =================
export function setup(L) {
  LL = L; L.sky('#7fb6ea', '#d8ecf8', 60, 300); L.lights(v3(0.35, 1, 0.55), 8); L.camera.far = 400;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.bias = -0.0003; K.sun.shadow.normalBias = 0.02;
  K.bg = { off: grad('#e9e4da', '#e9e4da'), stu: grad('#f7d9c6', '#fbeee5'), lab: grad('#3a4048', '#6a7078'), dim: grad('#3a2220', '#6a3a32') };
  buildOffice(L); buildStudio(L); buildLab(L);
}
function mode(L, m) {
  const S = L.scene; S.background = K.bg[m === 'calm' ? 'off' : m]; S.fog.color.set({ off: 0xe9e4da, calm: 0xece6dc, stu: 0xfbeee5, lab: 0x6a7078, dim: 0x3a1a16 }[m]); S.fog.near = 25; S.fog.far = 90;
  const I = { off: [1.3, 2.0], calm: [1.15, 1.7], stu: [1.45, 2.1], lab: [1.0, 2.0], dim: [0.8, 1.3] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1];
  K.sun.color.set(m === 'dim' ? 0xff9a7a : m === 'calm' ? 0xffe2b8 : 0xfff4e4); K.hemi.color.set(m === 'dim' ? 0xff8a70 : 0xffffff);
  const office = m === 'off' || m === 'calm'; K.of.visible = office; K.st.visible = m === 'stu'; K.lb.visible = m === 'lab' || m === 'dim';
  const base = m === 'stu' ? STU : m === 'lab' || m === 'dim' ? LAB : v3(0, 0, 0); K.sun.target.position.copy(base); K.sun.position.copy(base).add(v3(3.5, 12, 6.5));
  const sc = K.sun.shadow.camera; if (sc.right !== 8) { sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 0.5; sc.far = 40; sc.updateProjectionMatrix(); }
  hidePeople(); [K.s3, K.s4, K.s5, K.s6, K.lc, K.l4].forEach((c) => { c.r.visible = false; c.set({}); }); [K.s3, K.s4, K.s5, K.s6].forEach((c) => { c.r.position.set(0, 0, 0); c.r.rotation.set(0, 0, 0); });
  K.s4.setLegs(A4); morph(K.s5, 1); K.s3.setLegs([0, 1, 2].map((i) => PI / 3 + (i * 2 * PI) / 3)); K.s6.setLegs([0, 1, 2, 3, 4, 5].map((i) => PI / 6 + (i * PI) / 3)); K.sf.r.visible = false; K.disk.forEach((d) => (d.visible = false));
  K.c4.forEach((c) => c.set({})); K.c5.forEach((c) => c.set({})); near(0.03);
}

// ================= 2D helpers =================
const pt = (L, p) => L.project(p);
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function fadeIn(L, t, d = 0.14) { if (t < d) { L.ctx.fillStyle = `rgba(4,6,10,${1 - t / d})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function ring(L, p, r, col, a, w = 8) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function dot(L, p, col, r, a = 1) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.strokeStyle = 'rgba(8,12,18,0.9)'; c.lineWidth = 6; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); c.stroke(); c.restore(); }
function line(L, a, b, col, al = 1, w = 8, dash) { const p = pt(L, a), q = pt(L, b); if (!p || !q || al <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; if (dash) c.setLineDash(dash); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 6; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.restore(); }
// support polygon through the feet; hot = index of an edge to paint red
function poly(L, ch, a, o = {}) { if (a <= 0) return; const F = ch.feet().map((p) => p.setY(0.012)); const c = L.ctx, P = F.map((p) => pt(L, p)); if (P.some((q) => !q)) return;
  c.save(); c.globalAlpha = a * 0.28; c.fillStyle = o.fill ?? '#5fe08a'; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.restore();
  for (let i = 0; i < F.length; i++) line(L, F[i], F[(i + 1) % F.length], o.hot === i ? '#ff4b3a' : o.col ?? '#ffd23f', a, o.hot === i ? 12 : 9); if (o.dots !== false) F.forEach((p) => dot(L, p, '#ffffff', 13, a)); }
function reach(L, ch, a, col = 'rgba(255,255,255,0.9)') { if (a <= 0) return; const h = ch.hub().setY(0.012), N = 64; for (let i = 0; i < N; i += 2) { const a0 = (i / N) * 2 * PI, a1 = ((i + 1) / N) * 2 * PI; line(L, h.clone().add(v3(LR * Math.sin(a0), 0, LR * Math.cos(a0))), h.clone().add(v3(LR * Math.sin(a1), 0, LR * Math.cos(a1))), col, a, 5); } }
function tick(L, x, y, a, col = '#5fe08a', s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 22 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y); c.lineTo(x - 12 * s, y + 40 * s); c.lineTo(x + 60 * s, y - 50 * s); c.stroke(); c.restore(); }
function cross(L, x, y, a, s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ff4b3a'; c.lineWidth = 22 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y - 50 * s); c.lineTo(x + 50 * s, y + 50 * s); c.moveTo(x + 50 * s, y - 50 * s); c.lineTo(x - 50 * s, y + 50 * s); c.stroke(); c.restore(); }
function tint(L, col, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.globalAlpha = a; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function impact(L, p, u, g = 1) { if (u < 0 || u > 0.3) return; const q = pt(L, p); if (!q) return; const c = L.ctx, k = u / 0.3; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 10 * g; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2, r0 = 30 + 130 * k, r1 = r0 + 55 * g * (1 - k * 0.5); c.beginPath(); c.moveTo(q[0] + Math.cos(a) * r0, q[1] + Math.sin(a) * r0); c.lineTo(q[0] + Math.cos(a) * r1, q[1] + Math.sin(a) * r1); c.stroke(); } c.restore(); }
function streak(L, a, b, al = 0.8) { const p = pt(L, a), q = pt(L, b); if (!p || !q) return; const c = L.ctx, g = c.createLinearGradient(q[0], q[1], p[0], p[1]); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${al})`); c.save(); c.strokeStyle = g; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); c.restore(); }
// a document / quote card
function card(L, a, head, big, sub, col = '#1b2a3a') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(540, 620 + 30 * (1 - a)); c.rotate(-0.025); c.fillStyle = '#fbf7ee'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.fillRect(-370, -250, 740, 500); c.shadowColor = 'transparent';
  c.fillStyle = col; c.textAlign = 'center'; c.font = '800 30px "JetBrains Mono"'; head.forEach((s, i) => c.fillText(s, 0, -170 + i * 42)); c.font = '800 46px "JetBrains Mono"'; big.forEach((s, i) => c.fillText(s, 0, -20 + i * 62)); c.fillStyle = '#7a8591'; c.font = '700 26px "JetBrains Mono"'; (sub || []).forEach((s, i) => c.fillText(s, 0, 170 + i * 36)); c.restore(); }
function pct(L, s, x, y, col, a, size = 150) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.font = `${size}px Anton`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.11; c.strokeStyle = 'rgba(6,10,16,0.95)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
function gauge(L, v, a, lab) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,14,20,0.8)'; c.beginPath(); c.roundRect(140, 250, 800, 120, 20); c.fill(); c.fillStyle = '#2a3340'; c.fillRect(180, 320, 720, 26); const g = c.createLinearGradient(180, 0, 900, 0); g.addColorStop(0, '#5fe08a'); g.addColorStop(0.6, '#ffd23f'); g.addColorStop(1, '#ff4b3a'); c.fillStyle = g; c.fillRect(180, 320, 720 * clamp(v), 26); c.restore(); L.text(lab, 540, 305, 34, '#ffffff', a, 'center', 'JetBrains Mono', 5); }

// ================= THE HOOK (pre-drop, bars 0-3) =================
const S = [];
const shk = (T) => (T > TH ? Math.exp(-(T - TH) * 6) * 0.03 : 0);
// b00: front 3/4 at seated height: he is already tipping; the backrest knocks her mug at 0.3 s and the coffee splashes her
S[0] = (L, t) => { mode(L, 'off'); const T = t; hookOffice(T); const k = ease(t / BAR), s = shk(T), j = v3(s * Math.sin(T * 61), s * Math.sin(T * 47), 0);
  cam(L, v3(lerp(1.75, 1.55, k), lerp(1.3, 1.25, k), lerp(2.35, 2.1, k)).add(j), v3(-0.25, 0.85, -0.45), 46);
  return () => { impact(L, K.m0 || v3(0, 1, -0.8), T - TH, 1.1); if (T >= TH) flash(L, T - TH, 0.25); if (T > TH && T < TH + 0.5) streak(L, K.mug.position, K.mug.position.clone().add(v3(-0.25, -0.4, 0.5)), 0.7); }; };
// b01: wide over the office: everyone reacting (C lunging, D turning, E jumping, F + G at the whiteboard), papers in the air, he teeters on two castors
S[1] = (L, t) => { mode(L, 'off'); const T = BAR + t; hookOffice(T); const k = ease(t / BAR);
  cam(L, v3(lerp(-2.9, -2.6, k), lerp(2.35, 2.2, k), lerp(3.6, 3.3, k)), v3(0.35, 0.75, -0.9), 52); return () => {}; };
// b02: low, behind him: the chair goes over towards us, feet in the air, C's hands just miss; black before he reaches the floor
S[2] = (L, t) => { mode(L, 'off'); const T = 2 * BAR + t; hookOffice(T); const k = ease(t / BAR);
  cam(L, v3(lerp(1.15, 1.0, k), lerp(0.42, 0.36, k), lerp(-2.25, -2.05, k)), v3(-0.05, lerp(0.75, 0.55, k), 0.0), 54);
  return () => { cutBlack(L, T, TB - 0.12, TB - 0.03); }; };
// b03: calm. Same office, five-legged chairs: he leans right back, feet up, and nothing happens; push in to the base
S[3] = (L, t) => { mode(L, 'calm'); officeMode('new'); const T = 3 * BAR + t, ch = K.c5[0]; ch.set({ recline: 0.32 });
  sit(K.A, ch, { t: T, lean: 0.4, kick: 0.25, arms: -0.2, expr: 0.0, look: 0.05 }); K.A.ar.forEach((a) => { a.s.rotation.set(-2.6, 0, a.d * 0.6); a.e.rotation.x = -2.2; });
  const d5 = K.c5[3]; d5.set({}); sit(K.D, d5, { t: T, type: true, expr: 0.05 }); const C = K.C; C.r.visible = true; C.r.position.set(1.15, 0, 0.55); C.r.rotation.set(0, -PI / 2 - 0.35, 0); C.pose('walk', 0); C.expr(0.1); C.ar[1].s.rotation.set(-0.7 - 0.2 * Math.sin(T * 3), 0, -0.2); C.ar[1].e.rotation.x = -1.3;
  const k = ease(t / BAR); cam(L, v3(lerp(1.7, 0.9, k), lerp(1.0, 0.45, k), lerp(2.0, 1.05, k)), v3(0, lerp(0.6, 0.12, k), lerp(-0.2, 0, k)), lerp(48, 44, k));
  return () => { fadeIn(L, t); ring(L, ch.W(0, 0.04, 0), 150 + 6 * Math.sin(t * 8), '#5fe08a', seg(t, 0.9, 1.2)); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= DROP: studio =================
const sp = (x, y, z) => STU.clone().add(v3(x, y, z));
function only(...cs) { cs.forEach((c) => { c.r.visible = true; }); }
const top = (L, h = 1.9, fov = 40, x = 0, z = 0) => cam(L, sp(x, h, z + 0.0015), sp(x, 0, z), fov);
// b04: THE DROP — bright studio, the red four-legged chair turns on the floor
S[4] = (L, t) => { mode(L, 'stu'); only(K.s4); K.s4.r.rotation.y = 0.6 + 0.5 * t; const k = ease(t / BAR); cam(L, sp(lerp(1.9, 1.6, k), lerp(1.3, 1.2, k), lerp(2.2, 1.9, k)), sp(0, 0.45, 0), 46 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); }; };
// b05: from above: the base alone; the line between two feet lights up
S[5] = (L, t) => { mode(L, 'stu'); only(K.s4); K.s4.r.rotation.y = 0; K.s4.set({ top: false }); top(L, lerp(1.95, 1.85, ease(t / BAR)));
  return () => { poly(L, K.s4, seg(t, 0.1, 0.4), { hot: seg(t, 0.7, 0.75) > 0 ? 1 : -1 }); label(L, 'THE EDGE', 540, 380, seg(t, 0.75, 1.0), '#ff4b3a'); }; };
// side view with a seated person: weight dot + plumb line inside the base
function sideSit(L, t, lean, o = {}) { if (!o.keep) mode(L, 'stu'); const ch = o.ch ?? K.s4; only(ch); ch.r.rotation.y = PI / 2; ch.set({ tip: o.tip ?? 0, recline: 0.12 + 0.6 * lean }); sit(K.sf, ch, { t, lean, kick: o.kick ?? 0, flail: o.flail ?? 0, expr: o.expr ?? 0.05, arms: -0.3 });
  const k = ease(t / BAR), z = o.far ? 3.4 : 2.75; cam(L, sp(-0.15 * (o.far ? 1 : 0), 0.72, lerp(z, z - 0.15, k)), sp(o.far ? -0.25 : 0, 0.55, 0), 42); }
const com = (ch, lean) => ch.W(0, 0.0, 0).add(v3(0, 0, 0)).copy(ch.T(0, 0.78, -0.02 - 0.62 * Math.sin(lean)));
function plumb(L, ch, lean, a, col) { const c = com(ch, lean), f = c.clone().setY(0.01); line(L, c, f, col, a, 5, [14, 12]); dot(L, c, col, 22, a); dot(L, f, col, 10, a); }
function baseBar(L, ch, a, colB = '#5fe08a') { const b = ch.W(0, 0.01, 0); const back = b.clone().add(v3(0, 0, 0)), d = ch.edge(PI), w = ch.edge(0);
  // the chair faces +x here (yaw PI/2): back edge at -x d, front edge at +x w
  line(L, b.clone().add(v3(-d, 0, 0)), b.clone().add(v3(w, 0, 0)), colB, a, 14); dot(L, b.clone().add(v3(-d, 0, 0)), '#ffd23f', 12, a); }
S[6] = (L, t) => { const ln = 0.05; sideSit(L, t, ln); return () => { baseBar(L, K.s4, seg(t, 0.1, 0.35)); plumb(L, K.s4, ln, seg(t, 0.3, 0.55), '#5fe08a'); label(L, 'YOUR WEIGHT', 540, 380, seg(t, 0.3, 0.55), '#5fe08a'); tick(L, 540, 1130, seg(t, 1.0, 1.2)); }; };
S[7] = (L, t) => { const ln = lerp(0.05, 0.62, seg(t, 0.1, 1.5)); sideSit(L, t, ln); return () => { baseBar(L, K.s4, 1); plumb(L, K.s4, ln, 1, ln > 0.45 ? '#ffd23f' : '#5fe08a'); label(L, 'LEAN BACK', 540, 380, seg(t, 0.1, 0.35), '#ffd23f'); }; };
S[8] = (L, t) => { const ln = 0.62 + 0.1 * seg(t, 0, 0.4), tp = 0.9 * Math.pow(seg(t, 0.35, 1.5), 1.6); sideSit(L, t, ln, { tip: tp, flail: seg(t, 0.4, 0.7), kick: seg(t, 0.4, 0.8), expr: 0.95, far: true });
  return () => { if (tp < 0.05) plumb(L, K.s4, ln, 1, '#ff4b3a'); cross(L, 540, 420, seg(t, 0.55, 0.75)); cutBlack(L, t, BAR - 0.12, BAR - 0.03); }; };
// b09-b10: from above, the 4-leg base with its reach circle; the edge behind is only 71 % of the way out
function edgeArrow(L, ch, a, col, ang = PI) { const h = ch.hub().setY(0.012), d = ch.edge(ang), e = h.clone().add(v3(d * Math.sin(ang), 0, d * Math.cos(ang))); const p = pt(L, h), q = pt(L, e); if (p && q) L.arrow(p[0], p[1], q[0], q[1], col, a, 10); return e; }
S[9] = (L, t) => { mode(L, 'stu'); only(K.s4); K.s4.set({ top: false }); top(L, 1.9); return () => { reach(L, K.s4, seg(t, 0.05, 0.3)); poly(L, K.s4, 1, { hot: 1 }); edgeArrow(L, K.s4, seg(t, 0.4, 0.7), '#ff4b3a'); label(L, 'BEHIND YOU', 540, 1150, seg(t, 0.5, 0.75), '#ff4b3a', 42); }; };
S[10] = (L, t) => { mode(L, 'stu'); only(K.s4); K.s4.set({ top: false }); top(L, lerp(1.9, 1.7, ease(t / BAR))); return () => { reach(L, K.s4, 1); poly(L, K.s4, 1, { hot: 1 }); edgeArrow(L, K.s4, 1, '#ff4b3a'); pct(L, '71%', 540, 470, '#ff4b3a', seg(t, 0.05, 0.25)); label(L, 'OF THE WAY TO THE FEET', 540, 560, seg(t, 0.3, 0.55), '#ffffff', 34); src(L, 'Geometry: 0.71 = cos 45° · Flexispot engineering explainer'); }; };
// b11-b13: it swivels: the seat turns on the base, and the direction you lean (your back) sweeps round; in a gap the edge comes close
const sw = (T) => 0.9 * Math.sin((T - 11 * BAR) * 1.15);
function swivelTop(L, t, ch) { mode(L, 'stu'); only(ch); const T = 11 * BAR + t, a = sw(T); ch.set({ swivel: a, top: false }); top(L, 1.95, 40); return a; }
// the seat seen from above as a ghost (2D), turned by the swivel angle, with its backrest edge thick
function ghostSeat(L, ch, a, al = 1) { const h = ch.hub(), P = [[-0.25, -0.24], [0.25, -0.24], [0.25, 0.25], [-0.25, 0.25]].map(([x, z]) => pt(L, h.clone().add(v3(x * Math.cos(a) + z * Math.sin(a), 0.012, -x * Math.sin(a) + z * Math.cos(a))))); if (P.some((q) => !q)) return;
  const c = L.ctx; c.save(); c.globalAlpha = 0.32 * al; c.fillStyle = '#ffffff'; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.globalAlpha = 0.9 * al; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.setLineDash([16, 12]); c.stroke(); c.setLineDash([]);
  c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.stroke(); c.restore(); }
function backArrow(L, ch, a, al) { const ang = PI + a, d = ch.edge(ang), close = d < 0.78 * LR; const e = edgeArrow(L, ch, al, close ? '#ff4b3a' : '#ffd23f', ang); return close; }
S[11] = (L, t) => { const a = swivelTop(L, t, K.s4); return () => { poly(L, K.s4, 1); ghostSeat(L, K.s4, a); backArrow(L, K.s4, a, seg(t, 0.2, 0.45)); label(L, 'IT SWIVELS', 540, 380, seg(t, 0.1, 0.35), '#ffd23f'); }; };
S[12] = (L, t) => { const a = swivelTop(L, BAR + t, K.s4); return () => { poly(L, K.s4, 1); ghostSeat(L, K.s4, a); const c = backArrow(L, K.s4, a, 1); label(L, c ? 'GAP!' : 'LEG', 540, 380, 1, c ? '#ff4b3a' : '#ffd23f'); }; };
S[13] = (L, t) => { mode(L, 'stu'); only(K.s4); K.s4.r.rotation.y = 0; K.s4.set({}); sit(K.sf, K.s4, { t, lean: 0.35, arms: -0.2 }); const k = ease(t / BAR); cam(L, sp(lerp(-1.3, -1.1, k), lerp(1.3, 1.15, k), lerp(-1.9, -1.6, k)), sp(0, 0.35, 0), 46);
  return () => { const h = K.s4.hub().setY(0.012), F = K.s4.feet(); const c = L.ctx, P = [h, h.clone().lerp(F[1].setY(0.012), 1.3), h.clone().lerp(F[2].setY(0.012), 1.3)].map((p) => pt(L, p)); if (P.every((q) => q)) { c.save(); c.globalAlpha = 0.7 * seg(t, 0.2, 0.5) * (0.8 + 0.2 * Math.sin(t * 12)); c.fillStyle = '#ff4b3a'; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.restore(); }
    label(L, 'THE GAP BEHIND YOU', 540, 380, seg(t, 0.3, 0.55), '#ff4b3a', 42); }; };
// b14: add a fifth leg (the legs spread from four to five, the new one grows in)
const A4 = [1, 3, 5, 7].map((i) => (i * PI) / 4), A5 = [0, 1, 2, 3, 4].map((i) => PI + (i * 2 * PI) / 5);
function morph(ch, u) { const a4 = [A4[2], A4[3], A4[0], A4[1]]; // order 225, 315, 45, 135 deg -> match five targets 180, 252, 324, 36, 108
  const tg = [PI, PI + 0.4 * PI, PI + 0.8 * PI, PI + 1.2 * PI, PI + 1.6 * PI].map((a) => a % (2 * PI)); const src4 = [A4[2], A4[3] - 0.0, A4[3] + 0.0, A4[0], A4[1]];
  const ang = tg.map((a, i) => { let s = src4[i], d = a - s; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return s + d * ease(u); }); const lens = tg.map((_, i) => (i === 2 ? LR * ease(clamp(u * 1.3 - 0.2)) : LR)); ch.setLegs(ang, lens); }
S[14] = (L, t) => { mode(L, 'stu'); only(K.s5); morph(K.s5, seg(t, 0.15, 1.2)); K.s5.set({ top: false }); top(L, 1.9); return () => { poly(L, K.s5, seg(t, 1.2, 1.5)); huge(L, '+1', 420, 220, '#5fe08a', t, 0.3); }; };
S[15] = (L, t) => { mode(L, 'stu'); only(K.s5); morph(K.s5, 1); K.s5.set({ top: false }); top(L, lerp(1.9, 1.75, ease(t / BAR))); return () => { reach(L, K.s5, 1); poly(L, K.s5, 1); edgeArrow(L, K.s5, 1, '#5fe08a', PI + 0.2 * PI); pct(L, '81%', 540, 470, '#5fe08a', seg(t, 0.15, 0.35)); label(L, 'WAS 71%', 540, 560, seg(t, 0.5, 0.75), '#ff4b3a', 34); src(L, 'Geometry: 0.81 = cos 36° · Flexispot engineering explainer'); }; };
// b16: side view on five legs: lean the same amount back and the weight dot stays inside
S[16] = (L, t) => { const ln = lerp(0.1, 0.62, seg(t, 0.1, 1.3)); mode(L, 'stu'); K.s5.setLegs(A5.map((a) => a + PI / 5)); sideSit(L, t, ln, { ch: K.s5, keep: true }); return () => { baseBar(L, K.s5, 1); plumb(L, K.s5, ln, 1, '#5fe08a'); label(L, 'MORE ROOM', 540, 380, seg(t, 0.6, 0.85), '#5fe08a'); }; };
// b17: five legs swivelling: the edge behind you stays far out whichever way you face
S[17] = (L, t) => { const a = swivelTop(L, t, K.s5); return () => { poly(L, K.s5, 1); ghostSeat(L, K.s5, a); backArrow(L, K.s5, a, 1); label(L, 'SMALLER GAPS', 540, 380, seg(t, 0.2, 0.45), '#5fe08a'); }; };

// ================= the test lab: bar 18 intro, quiet dip 19-21 (dim), SECOND DROP 22 =================
const lp = (x, y, z) => LAB.clone().add(v3(x, y, z));
function rig(L, t, o = {}) { mode(L, o.dim ? 'dim' : 'lab'); const ch = K.lc; ch.r.visible = true; ch.r.rotation.y = 0; morph(ch, 1); const lift = o.lift ?? 0; ch.set({ dir: PI, tip: lift, recline: 0.1 });
  disks(ch, o.n ?? 6); const top6 = ch.T(0, SEAT + 0.03 + 5 * 0.052, 0.17); K.ram.position.copy(K.lb.worldToLocal(top6.clone().add(v3(0, 0, 0.02 + (o.ram ?? 0.8)))));  K.ram.visible = true; }
S[18] = (L, t) => { rig(L, t, { n: 6, ram: 0.6 }); const k = ease(t / BAR); cam(L, lp(lerp(2.6, 2.3, k), lerp(1.5, 1.4, k), lerp(2.6, 2.3, k)), lp(0, 0.7, 0), 46); return () => { label(L, 'STABILITY TEST', 540, 380, seg(t, 0.4, 0.7), '#ffd23f'); src(L, 'ANSI/BIFMA X5.1 office seating · rear stability test'); }; };
S[19] = (L, t) => { const n = clamp(1 + t * 3.2, 0, 6); rig(L, t, { dim: true, n, ram: 0.6 }); const k = ease(t / BAR); cam(L, lp(lerp(1.5, 1.35, k), lerp(1.0, 0.95, k), lerp(1.4, 1.2, k)), lp(0, 0.75, 0), 44); return () => { label(L, `${Math.floor(n) * 10} KG`, 540, 380, seg(t, 0.2, 0.4), '#ffffff'); src(L, 'BIFMA X5.1 test report: six 10 kg disks on the seat'); }; };
S[20] = (L, t) => { const r = 0.6 - 0.6 * seg(t, 0, 0.5); rig(L, t, { dim: true, ram: Math.max(0, r) }); const k = ease(t / BAR); cam(L, lp(lerp(2.3, 2.1, k), 1.0, lerp(0.9, 0.8, k)), lp(0, 0.75, 0), 42); return () => { gauge(L, 0.25 + 0.4 * seg(t, 0.4, 1.8), seg(t, 0, 0.2), 'PUSH'); }; };
S[21] = (L, t) => { const lift = 0.035 * seg(t, 0.2, 1.2) + 0.006 * Math.sin(t * 30) * seg(t, 0.2, 1.2); rig(L, t, { dim: true, ram: 0, lift }); const k = ease(t / BAR); cam(L, lp(lerp(1.9, 1.6, k), lerp(0.5, 0.4, k), lerp(1.2, 1.0, k)), lp(0.05, 0.3, 0.1), lerp(40, 36, k));
  return () => { gauge(L, 0.65 + 0.3 * seg(t, 0, 1.4), 1, 'PUSH'); ring(L, K.lc.feet()[0].clone().add(v3(0, 0, 0)), 0, '#000', 0); tint(L, '#ff8a70', 0.25); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };
S[22] = (L, t) => { const lift = 0.03 * Math.exp(-t * 5) * Math.cos(t * 20); rig(L, t, { ram: 0, lift: Math.max(0, lift) }); const k = ease(t / BAR); cam(L, lp(lerp(2.4, 2.2, k), lerp(1.3, 1.2, k), lerp(2.1, 1.9, k)), lp(0, 0.65, 0), 46);
  return () => { flash(L, t, 0.6, '220,255,230'); L.stamp('NO TIP', 540, 470, '#5fe08a', seg(t, 0.1, 0.3), 86, -0.06); }; };
// b23: the rule card: it must not tip; five legs are not demanded
S[23] = (L, t) => { rig(L, t, { ram: 0 }); cam(L, lp(-2.0, 1.4, 2.6), lp(0, 0.7, 0), 48); return () => { card(L, seg(t, 0.05, 0.35), ['ANSI/BIFMA X5.1', 'REAR STABILITY'], ['THE CHAIR SHALL', 'NOT TIP OVER'], ['five legs: not required']); src(L, 'BIFMA X5.1 test report · Rabbit Hole via Laughing Squid'); }; };
// b24-b25: four legs could pass with longer legs (reaching the same 81 %), but five legs do it at normal length
const LONG = LR * Math.cos(PI / 5) / Math.cos(PI / 4);
S[24] = (L, t) => { mode(L, 'stu'); only(K.s4); const u = seg(t, 0.4, 1.4); K.s4.setLegs(A4, A4.map(() => lerp(LR, LONG, u))); K.s4.set({ top: false }); top(L, 2.05); return () => { reach(L, K.s4, 1); poly(L, K.s4, 1, { col: u > 0.5 ? '#ff8a3d' : '#ffd23f' }); label(L, 'FOUR? LONGER LEGS', 540, 380, seg(t, 0.4, 0.65), '#ff8a3d', 42); }; };
S[25] = (L, t) => { mode(L, 'stu'); only(K.s5); morph(K.s5, 1); K.s5.set({ top: false }); top(L, 2.05); return () => { reach(L, K.s5, 1); poly(L, K.s5, 1); label(L, 'FIVE: NORMAL LEGS', 540, 380, seg(t, 0.05, 0.3), '#5fe08a', 42); tick(L, 540, 1130, seg(t, 0.6, 0.85)); src(L, 'Rabbit Hole via Laughing Squid · BIFMA X5.1'); }; };
// b26-b27: OSHA: four or fewer legs = prone to tipping (old office chair, red ring)
S[26] = (L, t) => { mode(L, 'off'); officeMode('old'); const k = ease(t / BAR); cam(L, v3(lerp(1.6, 1.3, k), lerp(1.4, 1.2, k), lerp(2.2, 1.9, k)), v3(0, 0.45, 0), 46); return () => { card(L, seg(t, 0.05, 0.35), ['US OSHA (WORKPLACE SAFETY)', 'COMPUTER WORKSTATIONS: CHAIRS'], ['FOUR OR FEWER LEGS:', 'PRONE TO TIPPING'], ['use a five-leg base']); src(L, 'OSHA eTool: Computer Workstations, Chairs'); }; };
S[27] = (L, t) => { mode(L, 'off'); officeMode('old'); const k = ease(t / BAR); cam(L, v3(lerp(0.9, 0.75, k), lerp(0.75, 0.65, k), lerp(1.3, 1.1, k)), v3(0, 0.2, 0), 46); return () => { ring(L, K.c4[0].W(0, 0.05, 0), 190, '#ff4b3a', seg(t, 0.0, 0.3)); label(L, 'TIPPING RISK', 540, 380, seg(t, 0.0, 0.3), '#ff4b3a'); }; };
// b28: the US military's design standard says five
S[28] = (L, t) => { mode(L, 'off'); officeMode('new'); const k = ease(t / BAR); cam(L, v3(lerp(1.6, 1.4, k), lerp(1.3, 1.2, k), lerp(2.0, 1.8, k)), v3(0, 0.45, 0), 46); return () => { card(L, seg(t, 0.05, 0.35), ['US DEPT OF DEFENSE', 'MIL-STD-1472 DESIGN CRITERIA'], ['OFFICE CHAIR BASE:', 'FIVE LEGS'], ['DoD Ergonomics Working Group, 2003'], '#2a3a2a'); src(L, 'DoD Ergonomics Working Group News, Feb 2003'); }; };
// b29: six legs: 87 %
S[29] = (L, t) => { mode(L, 'stu'); only(K.s6); K.s6.set({ top: false }); top(L, 1.9); return () => { reach(L, K.s6, 1); poly(L, K.s6, seg(t, 0.0, 0.25)); pct(L, '87%', 540, 470, '#ffd23f', seg(t, 0.5, 0.7)); label(L, 'SIX?', 540, 560, seg(t, 0.1, 0.35), '#ffffff', 40); }; };
// b30-b31: the line-up 3 / 4 / 5 / 6 from above: 50 / 71 / 81 / 87 %, five lit as the sweet spot
function lineup(L, t, hi) { mode(L, 'stu'); const C = [K.s3, K.s4, K.s5, K.s6]; C.forEach((c, i) => { c.r.visible = true; c.r.position.set(i % 2 ? 0.45 : -0.45, 0, i < 2 ? -0.45 : 0.45); c.set({ top: false }); });
  cam(L, sp(0.0, 4.2, 0.25 + 0.003), sp(0, 0, 0.25), 40); }
function lineupOv(L, t, hi) { const C = [K.s3, K.s4, K.s5, K.s6], P = ['50%', '71%', '81%', '87%']; C.forEach((c, i) => { poly(L, c, 1, { dots: false, col: i === 2 && hi ? '#5fe08a' : '#ffd23f' }); const q = pt(L, c.hub()); if (q) L.tag(P[i], q[0], q[1] + 16, 48, i === 2 && hi ? '#5fe08a' : '#ffffff', 1); }); }
S[30] = (L, t) => { lineup(L, t); return () => { lineupOv(L, t, seg(t, 1.0, 1.1) > 0.5); label(L, 'MORE LEGS, LESS GAIN', 540, 250, seg(t, 0.1, 0.35), '#ffd23f', 40); }; };
S[31] = (L, t) => { lineup(L, t); return () => { lineupOv(L, t, true); const q = pt(L, K.s5.hub()); if (q) ring(L, K.s5.hub(), 150, '#5fe08a', 1); label(L, 'SWEET SPOT', 540, 250, 1, '#5fe08a', 46); src(L, 'Flexispot · Rabbit Hole via Laughing Squid'); }; };
// b32: got four legs? don't lean back — someone on an old four-legged chair sits up straight
S[32] = (L, t) => { mode(L, 'off'); officeMode('old'); const ch = K.c4[0]; ch.set({ recline: 0.05 }); sit(K.A, ch, { t, lean: -0.08, arms: 0.1, expr: 0.15 }); K.A.ar.forEach((a) => { a.s.rotation.set(-0.5, 0, a.d * 0.1); a.e.rotation.x = -0.9; });
  const d4 = K.c4[3]; sit(K.D, d4, { t, type: true }); const k = ease(t / BAR); cam(L, v3(lerp(1.5, 1.3, k), lerp(1.05, 0.95, k), lerp(2.1, 1.85, k)), v3(-0.1, 0.5, -0.2), 46);
  return () => { ring(L, ch.W(0, 0.05, 0), 190, '#ff4b3a', seg(t, 0.3, 0.55)); label(L, "DON'T LEAN BACK", 540, 1150, seg(t, 0.5, 0.75), '#ff4b3a', 46); src(L, 'OSHA eTool · Emory University chair safety toolbox'); }; };
// slogan + logo, then the held question: the new office, everyone on five legs, he leans back happily
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 640, 480, a); }
function endOffice(T) { officeMode('new'); const ch = K.c5[0]; ch.set({ recline: 0.3 }); sit(K.A, ch, { t: T, lean: 0.38, kick: 0.2, expr: 0.0 }); K.A.ar.forEach((a) => { a.s.rotation.set(-2.6, 0, a.d * 0.6); a.e.rotation.x = -2.2; });
  const c1 = K.c5[1]; c1.set({ recline: 0.2, swivel: 0.4 * Math.sin(T * 0.7) }); sit(K.C, c1, { t: T, lean: 0.2, expr: 0.05, arms: -0.4 }); const d5 = K.c5[3]; sit(K.D, d5, { t: T, type: true }); const e5 = K.c5[2]; sit(K.E, e5, { t: T, type: true, ph: 1 });
  const B = K.B; stand(B); B.r.visible = true; const x = lerp(-3.2, 3.2, clamp((T - 57) / 11)); B.r.position.set(x, 0, BZ - 0.15); B.r.rotation.set(0, PI / 2, 0); B.pose('walk', x * 4.4); B.ar[0].s.rotation.set(-0.55, 0, -0.1); B.ar[0].e.rotation.x = -1.35; B.expr(0.1); B.r.updateMatrixWorld(true);
  K.mug.visible = true; K.mug.rotation.set(0, 0, 0); K.mug.position.copy(B.ar[0].e.localToWorld(v3(0, -0.24, 0.02))).add(v3(0, 0.03, 0)); }
function wide(L, T, k) { mode(L, 'calm'); endOffice(T); cam(L, v3(lerp(2.6, 2.3, k), lerp(2.0, 1.85, k), lerp(3.4, 3.1, k)), v3(-0.1, 0.75, -0.6), 50); }
S[33] = (L, t) => { const T = 33 * BAR + t; wide(L, T, 0.15 * t / BAR); return () => { logo(L, T); }; };
for (let i = 34; i < KEYS.length; i++) S[i] = (L, t) => { const T = i * BAR + t; wide(L, T, 0.15 + 0.85 * clamp((T - 34 * BAR) / ((KEYS.length - 34) * BAR))); return () => { logo(L, T); }; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 4 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
