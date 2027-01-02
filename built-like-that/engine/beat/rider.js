// rider.js — detailed, always-moving people for the hybrid format. REDESIGNED 2 Jan 2027 (owner: "they are so ugly"); the original is rider_v1.js (ep38-ep43).
//   import { Rider, act, mat, add, rbox, capsule, tex, nz, hash } from '/engine/beat/rider.js';
//   const r = new Rider(parent, seed, { style 0-4, skin, top, bot, hair, short, shoe });  r.r = root group (feet at y 0 standing; pelvis at 0 seated)
//   seated: r.ride({t, flail, cheer, lurch, fear, wind, look, smile}) with r.r.position.y = seat height; standing: act(r, {t, walk, walkAmt, react, hop, phone, hold, look, pitch, lean, fear, smile})
//   hold = [[sx, sz, ex] for ar[0], [..] for ar[1]] (shoulder pitch, shoulder spread, elbow); attach props to r.ar[i].h (hand groups).
import { THREE, clamp, lerp } from '/engine/lowpoly/lib.js';
const PI = Math.PI;
export const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
export function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
export const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
export function rbox(w, h, d, r = 0.04) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g; }
export function capsule(par, r1, r2, len, m) { const g = new THREE.CylinderGeometry(r2, r1, len, 14, 1); g.translate(0, -len / 2, 0); const o = add(par, g, m); const a = add(par, new THREE.SphereGeometry(r1, 14, 10), m); const b = add(par, new THREE.SphereGeometry(r2, 14, 10), m, 0, -len, 0); return o; }
export function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
export const nz = (t, s) => 0.5 * Math.sin(t * 1.3 + s) + 0.3 * Math.sin(t * 2.7 + s * 2.1) + 0.2 * Math.sin(t * 4.3 + s * 3.7);   // smooth noise -1..1
const SKIN = [0xf2c9a8, 0xd9a07a, 0xa86f4c, 0x7a4b30, 0xe8b894, 0x5c3a26], HAIRC = [0x2a1c14, 0x6b4426, 0xc9a25e, 0x111111, 0x8a3b1f, 0x3d2b20];
const TOPS = [0x2f6fb8, 0xd94a3a, 0x3f9b6c, 0xf2b633, 0x6a4fb0, 0xeeeeee, 0x27313f], BOTS = [0x2b3a55, 0x3a3a3a, 0x6b5a44, 0x1f2a3a, 0x4a4f58];
// ================= detailed person (REDESIGNED 2 Jan 2027, owner: "they are so ugly") =================
// One sculpted head (no separate jaw ball), big friendly eyes with iris + pupil + catch-light and lids that open and close (eyes(k)), soft nose, lips that part and smile,
// cheeks, ears, sculpted hair with clumps, a proper neck, a shaped torso (male / female profile), tapered arms and legs, hands with a palm, four fingers and a thumb,
// sleeves, collars, hems, trouser cuffs and sneakers. Fabric has a fine weave bump. Joint names and lengths are unchanged, so ride() / stand() / act() poses still work.
let _weave = null;
function weave() { if (_weave) return _weave; _weave = tex(128, 128, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = 118 + ((x + y) % 4 ? 18 : -18) + 20 * (hash(x, y) - 0.5); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 2, 2); } });
  _weave.wrapS = _weave.wrapT = THREE.RepeatWrapping; _weave.repeat.set(6, 6); _weave.colorSpace = THREE.NoColorSpace; return _weave; }
function lathe(par, prof, m, zs = 1, seg = 22) {   // prof: [[radius, y], ...] from top (y 0) downwards
  if (prof[0][1] > prof[prof.length - 1][1]) prof = prof.slice().reverse();   // lathe wants the profile bottom-up (outward normals)
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y)), seg); g.computeVertexNormals(); const o = add(par, g, m); o.scale.z = zs; return o; }
function headGeo() {   // egg-shaped skull with cheeks, a narrower chin and a flatter back
  const g = new THREE.SphereGeometry(0.1, 48, 36), p = g.attributes.position;
  for (let k = 0; k < p.count; k++) { let x = p.getX(k) / 0.1, y = p.getY(k) / 0.1, z = p.getZ(k) / 0.1;
    let sx = 0.92, sy = 1.06, sz = 1.0;
    if (y < 0) { const t = Math.pow(-y, 1.8); sx *= 1 - 0.2 * t; sz *= 1 - 0.08 * t; if (z > 0) z += 0.08 * t * z; }
    if (z < -0.4) sz *= 0.94;
    if (z > 0.35 && y > -0.55 && y < 0.15) sx *= 1.03;
    if (y > 0.2 && z > 0.5) z -= 0.05 * (y - 0.2);   // forehead slopes back a touch
    p.setXYZ(k, x * 0.1 * sx, y * 0.1 * sy, z * 0.1 * sz); }
  g.computeVertexNormals(); return g; }
const clothM = (c, k = 0.85) => mat(c, { roughness: k, bumpMap: weave(), bumpScale: 0.6 });
export class Rider {
  constructor(par, i, o = {}) {
    const q = (a, k) => a[Math.floor(hash(i + 7, k) * a.length) % a.length];
    const skinC = new THREE.Color(o.skin ?? q(SKIN, 1)), topC = new THREE.Color(o.top ?? q(TOPS, 2)), botC = new THREE.Color(o.bot ?? q(BOTS, 3)), hairC = new THREE.Color(o.hair ?? q(HAIRC, 4));
    const skin = mat(skinC, { roughness: 0.48, emissive: skinC.clone().multiplyScalar(0.07) });
    const skinD = mat(skinC.clone().multiplyScalar(0.82), { roughness: 0.55 });
    const lipC = skinC.clone().lerp(new THREE.Color(0xb0524a), 0.35).multiplyScalar(0.88);
    const top = clothM(topC), topD = clothM(topC.clone().multiplyScalar(0.72)), bot = clothM(botC, 0.9), botD = clothM(botC.clone().multiplyScalar(0.75), 0.9);
    const hairM = mat(hairC, { roughness: 0.6, metalness: 0.0 }), hairD = mat(hairC.clone().multiplyScalar(0.78), { roughness: 0.7 });
    const shoeC = new THREE.Color(o.shoe ?? 0xf4f4f0), shoe = mat(shoeC, { roughness: 0.45 }), sole = mat(0xf7f7f2, { roughness: 0.6 }), out = mat(0x2a2a2a, { roughness: 0.8 });
    this.style = o.style ?? (i % 5); this.seed = i * 1.37; this.fem = this.style === 1 || this.style === 2 || this.style === 4; const F = this.fem;
    this.r = new THREE.Group(); par.add(this.r);
    this.pel = new THREE.Group(); this.r.add(this.pel);
    add(this.pel, new THREE.SphereGeometry(0.14, 20, 14), bot, 0, 0.01, 0).scale.set(F ? 1.0 : 0.96, 0.6, 0.76);
    this.sp = new THREE.Group(); this.sp.position.y = 0.06; this.pel.add(this.sp);
    // torso: hips -> waist -> chest -> shoulders -> neck (profile differs for men and women)
    const tp = F ? [[0.001, 0.565], [0.07, 0.555], [0.13, 0.52], [0.155, 0.47], [0.152, 0.41], [0.158, 0.34], [0.135, 0.26], [0.118, 0.17], [0.135, 0.07], [0.148, 0.0], [0.001, 0.0]]
                 : [[0.001, 0.565], [0.075, 0.555], [0.15, 0.525], [0.178, 0.47], [0.172, 0.40], [0.162, 0.32], [0.142, 0.22], [0.13, 0.13], [0.135, 0.05], [0.138, 0.0], [0.001, 0.0]];
    lathe(this.sp, tp, top, 0.64, 28);
    add(this.sp, new THREE.TorusGeometry(F ? 0.146 : 0.137, 0.012, 8, 30), topD, 0, 0.01, 0).rotation.x = PI / 2;   // hem
    if (hash(i, 11) < 0.5) { const c = add(this.sp, new THREE.TorusGeometry(0.066, 0.013, 8, 24), topD, 0, 0.552, 0.005); c.rotation.x = PI / 2 - 0.18; c.scale.set(1.05, 0.8, 1); }   // crew neck
    else [-1, 1].forEach((d) => { const w = add(this.sp, new THREE.BoxGeometry(0.06, 0.008, 0.045), topD, d * 0.04, 0.55, 0.055); w.rotation.set(0.6, d * 0.5, d * 0.35); });   // shirt collar points
    // neck + head
    this.nk = new THREE.Group(); this.nk.position.y = 0.55; this.sp.add(this.nk);
    const ng = new THREE.CylinderGeometry(F ? 0.043 : 0.05, F ? 0.047 : 0.056, 0.085, 18); ng.translate(0, 0.03, 0); add(this.nk, ng, skin);
    this.hd = new THREE.Group(); this.hd.position.y = 0.03; this.nk.add(this.hd);
    add(this.hd, headGeo(), skin, 0, 0.1, 0.0);
    // ears
    [-1, 1].forEach((d) => { const e = add(this.hd, new THREE.SphereGeometry(0.022, 14, 10), skin, d * 0.088, 0.098, -0.008); e.scale.set(0.38, 1, 0.72); add(this.hd, new THREE.SphereGeometry(0.012, 10, 8), skinD, d * 0.093, 0.097, -0.004).scale.set(0.3, 0.8, 0.6); });
    // cheeks (rise when smiling)
    this.chk = [-1, 1].map((d) => { const c = add(this.hd, new THREE.SphereGeometry(0.02, 14, 10), skin, d * 0.047, 0.072, 0.058); c.scale.set(1, 0.8, 0.55); return c; });
    // eyes: sclera, iris, pupil, catch-light; upper lid on a pivot
    const wh = mat(0xfdfdfb, { roughness: 0.25 }), irM = mat(o.eyes ?? [0x4a2c18, 0x2f5f8a, 0x3d6b3a, 0x2a1a10][Math.floor(hash(i, 12) * 4)], { roughness: 0.2 }), pu = mat(0x0a0a0a, { roughness: 0.1 }), hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.lid = []; this.irs = []; this.lidR = -0.5;
    [-1, 1].forEach((d) => { const ex = d * 0.036, ey = 0.107, ez = 0.074;
      add(this.hd, new THREE.SphereGeometry(0.021, 20, 14), wh, ex, ey, ez);
      const ir = new THREE.Group(); ir.position.set(ex, ey, ez); this.hd.add(ir); this.irs.push(ir);
      add(ir, new THREE.SphereGeometry(0.0138, 18, 12), irM, 0, 0, 0.0142).scale.set(1, 1, 0.45);
      add(ir, new THREE.SphereGeometry(0.0068, 12, 8), pu, 0, 0, 0.0186).scale.set(1, 1, 0.4);
      add(ir, new THREE.SphereGeometry(0.0027, 8, 6), hl, 0.0045, 0.005, 0.0207);
      const lp = new THREE.Group(); lp.position.set(ex, ey, ez); this.hd.add(lp);
      add(lp, new THREE.SphereGeometry(0.0232, 20, 10, 0, PI * 2, 0, PI / 2), skin);
      add(lp, new THREE.TorusGeometry(0.0228, 0.0018, 6, 24, PI), mat(0x1a1410), 0, 0, 0).rotation.set(PI / 2, 0, 0);   // lash line on the lid edge
      this.lid.push(lp); });
    const brc = mat(hairC.clone().multiplyScalar(0.7), { roughness: 0.8 });
    this.brow = [-1, 1].map((d) => { const b = add(this.hd, new THREE.CapsuleGeometry(F ? 0.0042 : 0.0058, 0.03, 4, 10), brc, d * 0.037, 0.138, 0.091); b.rotation.z = PI / 2 + d * 0.12; return b; });
    // nose: bridge + soft tip + nostrils
    const br = add(this.hd, new THREE.CapsuleGeometry(0.007, 0.02, 4, 8), skin, 0, 0.094, 0.097); br.rotation.x = -0.35;
    add(this.hd, new THREE.SphereGeometry(0.0118, 14, 10), skin, 0, 0.081, 0.102).scale.set(1.05, 0.9, 0.95);
    [-1, 1].forEach((d) => add(this.hd, new THREE.SphereGeometry(0.0068, 10, 8), skin, d * 0.009, 0.077, 0.098));
    // mouth: dark inside that opens, upper + lower lip
    this.mg = new THREE.Group(); this.mg.position.set(0, 0.051, 0.093); this.hd.add(this.mg);
    this.mo = add(this.mg, new THREE.SphereGeometry(0.013, 16, 10), mat(0x3a1216, { roughness: 0.7 })); this.mo.scale.set(1.5, 0.12, 0.45);
    const lipM = mat(lipC, { roughness: 0.42 });
    this.lipU = add(this.mg, new THREE.CapsuleGeometry(0.0042, 0.02, 4, 10), lipM, 0, 0.0045, 0.002); this.lipU.rotation.z = PI / 2;
    this.lip = add(this.mg, new THREE.CapsuleGeometry(0.0052, 0.017, 4, 10), lipM, 0, -0.0048, 0.002); this.lip.rotation.z = PI / 2;
    this.crn = [-1, 1].map((d) => add(this.mg, new THREE.SphereGeometry(0.003, 8, 6), skinD, d * 0.0155, 0, -0.001));
    // hair
    this.tail = []; const cap = (r, th, m = hairM) => { const h = add(this.hd, new THREE.SphereGeometry(r, 36, 20, 0, PI * 2, 0, th), m, 0, 0.102, -0.006); h.scale.set(0.93, 1.1, 1.03); return h; };
    const clump = (x, y, z, sx, sy, sz, rx = 0, rz = 0, m = hairM) => { const c = add(this.hd, new THREE.SphereGeometry(0.03, 14, 10), m, x, y, z); c.scale.set(sx, sy, sz); c.rotation.set(rx, 0, rz); return c; };
    if (this.style === 0) {   // short side-part crop with a fringe swept to one side
      cap(0.107, 1.62).rotation.x = -0.32;
      clump(0.012, 0.188, 0.05, 1.9, 0.62, 1.25, -0.45, -0.18); clump(-0.03, 0.183, 0.052, 1.1, 0.5, 1.0, -0.4, 0.3); clump(0.045, 0.172, 0.045, 0.9, 0.55, 1.0, -0.3, -0.5);
    }
    if (this.style === 1) {   // long hair in a ponytail, with a hair tie
      cap(0.108, 1.7).rotation.x = -0.36; clump(-0.028, 0.178, 0.06, 1.5, 0.5, 0.9, -0.5, 0.45); clump(0.03, 0.18, 0.056, 1.0, 0.45, 0.9, -0.5, -0.4);
      add(this.hd, new THREE.TorusGeometry(0.018, 0.006, 6, 14), mat(0xd94a3a), 0, 0.15, -0.105).rotation.x = 0.4;
      for (let k = 0; k < 6; k++) { const g = new THREE.Group(); (k ? this.tail[k - 1] : this.hd).add(g); g.position.set(0, k ? -0.042 : 0.145, k ? -0.004 : -0.11); add(g, new THREE.SphereGeometry(0.026 - k * 0.0025, 12, 10), hairM, 0, -0.02, 0).scale.set(1, 1.7, 0.9); this.tail.push(g); }
    }
    if (this.style === 2) {   // hair pulled back into a big textured bun
      cap(0.107, 1.7).rotation.x = -0.45;
      const g = new THREE.Group(); g.position.set(0, 0.2, -0.07); this.hd.add(g); add(g, new THREE.SphereGeometry(0.055, 18, 14), hairM);
      for (let k = 0; k < 18; k++) { const a = hash(i, k + 30) * PI * 2, e = hash(i, k + 60) * PI - PI / 2; add(g, new THREE.SphereGeometry(0.018, 8, 6), hairD, Math.cos(a) * Math.cos(e) * 0.05, Math.sin(e) * 0.05, Math.sin(a) * Math.cos(e) * 0.05); }
      this.tail.push(g);
    }
    if (this.style === 3) {   // older: short curls round the sides and back, thinner on top
      for (let k = 0; k < 44; k++) { const a = PI * 0.3 + (k / 44) * PI * 1.4, rr = 0.09, row = k % 2; add(this.hd, new THREE.SphereGeometry(0.0135 + 0.004 * hash(i, k), 10, 8), hairM, Math.sin(a) * rr * 0.96, 0.05 + 0.026 * row + 0.01 * hash(i, k + 5), Math.cos(a) * rr - 0.008); }
      if (o.glasses !== false) { const gm = mat(0x2a2a2a, { roughness: 0.3, metalness: 0.4 }); [-1, 1].forEach((d) => { const r = add(this.hd, new THREE.TorusGeometry(0.02, 0.0025, 6, 20), gm, d * 0.036, 0.107, 0.102); r.scale.set(1.15, 0.9, 1); add(this.hd, new THREE.BoxGeometry(0.003, 0.003, 0.09), gm, d * 0.075, 0.11, 0.055); });
        add(this.hd, new THREE.BoxGeometry(0.02, 0.003, 0.003), gm, 0, 0.11, 0.104); }
    }
    if (this.style === 4) {   // shoulder-length bob that swings
      cap(0.108, 1.6).rotation.x = -0.35; clump(0.02, 0.2, 0.05, 2.0, 0.6, 1.2, -0.35, 0.2);
      const g = new THREE.Group(); g.position.set(0, 0.15, -0.01); this.hd.add(g);
      const bob = new THREE.LatheGeometry([[0.101, 0.0], [0.106, -0.05], [0.104, -0.1], [0.098, -0.14], [0.085, -0.16]].map(([r, y]) => new THREE.Vector2(r, y)), 28, PI * 0.28, PI * 1.44);
      add(g, bob, new THREE.MeshStandardMaterial({ color: hairC, roughness: 0.6, side: THREE.DoubleSide })).scale.set(0.95, 1, 1.05); this.tail.push(g);
    }
    // arms: small shoulder, tapered upper arm, elbow, forearm, sleeve edge / cuff, hand with palm, 4 fingers and a thumb
    const short = o.short ?? hash(i, 9) < 0.5;
    this.ar = [-1, 1].map((d) => { const s = new THREE.Group(); s.position.set(d * (F ? 0.158 : 0.172), 0.465, 0); this.sp.add(s);
      add(s, new THREE.SphereGeometry(F ? 0.046 : 0.051, 16, 12), top, -d * 0.006, -0.004, 0).scale.set(1, 0.92, 0.95);
      const R0 = F ? 0.92 : 1;
      if (short) { lathe(s, [[0.052 * R0, 0], [0.052 * R0, -0.08], [0.05 * R0, -0.15], [0.05 * R0, -0.155]], top); add(s, new THREE.TorusGeometry(0.048 * R0, 0.006, 6, 18), topD, 0, -0.152, 0).rotation.x = PI / 2;
        lathe(s, [[0.043 * R0, -0.12], [0.042 * R0, -0.19], [0.037 * R0, -0.25], [0.035 * R0, -0.27]], skin); }
      else lathe(s, [[0.05 * R0, 0], [0.049 * R0, -0.08], [0.045 * R0, -0.18], [0.04 * R0, -0.27]], top);
      const e = new THREE.Group(); e.position.y = -0.27; s.add(e); add(e, new THREE.SphereGeometry(0.039 * R0, 12, 10), short ? skin : top);
      lathe(e, [[0.039 * R0, 0], [0.041 * R0, -0.06], [0.034 * R0, -0.16], [0.027 * R0, -0.24]], short ? skin : top);
      if (!short) add(e, new THREE.TorusGeometry(0.031 * R0, 0.007, 6, 16), topD, 0, -0.225, 0).rotation.x = PI / 2;
      const h = new THREE.Group(); h.position.y = -0.255; e.add(h);
      add(h, rbox(0.026, 0.07, 0.056, 0.012), skin, 0, -0.03, 0.0);
      for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set(0, -0.064, -0.02 + 0.0135 * f); fg.rotation.x = 0.0; fg.rotation.z = -d * 0.12; h.add(fg); capsule(fg, 0.0072, 0.0062, 0.036 - 0.004 * Math.abs(f - 1.3), skin); }
      const th = new THREE.Group(); th.position.set(-d * 0.006, -0.02, 0.03); th.rotation.set(0.7, 0, -d * 0.35); h.add(th); capsule(th, 0.0085, 0.0072, 0.036, skin);
      return { s, e, h, d }; });
    // legs: tapered thigh, knee, calf, trouser hem, sneakers (upper, toe cap, white midsole, dark outsole, laces)
    this.lg = [-1, 1].map((d) => { const h = new THREE.Group(); h.position.set(d * (F ? 0.088 : 0.084), 0, 0); this.pel.add(h);
      lathe(h, [[0.076, 0.03], [0.074, -0.05], [0.066, -0.22], [0.056, -0.38], [0.053, -0.42]], bot);
      const k = new THREE.Group(); k.position.y = -0.42; h.add(k); add(k, new THREE.SphereGeometry(0.054, 14, 10), bot);
      lathe(k, [[0.053, 0], [0.055, -0.1], [0.048, -0.22], [0.045, -0.34], [0.05, -0.39], [0.051, -0.4]], bot);
      add(k, new THREE.TorusGeometry(0.049, 0.006, 6, 18), botD, 0, -0.396, 0).rotation.x = PI / 2;
      const f = new THREE.Group(); f.position.y = -0.43; k.add(f);
      add(f, rbox(0.088, 0.07, 0.2, 0.034), shoe, 0, 0.004, 0.02); const toe = add(f, new THREE.SphereGeometry(0.046, 16, 10), shoe, 0, -0.004, 0.115); toe.scale.set(0.95, 0.72, 0.9);
      add(f, rbox(0.096, 0.024, 0.262, 0.01), sole, 0, -0.034, 0.045); add(f, rbox(0.094, 0.01, 0.258, 0.004), out, 0, -0.049, 0.045);
      for (let l = 0; l < 3; l++) add(f, new THREE.BoxGeometry(0.04, 0.005, 0.008), mat(0xffffff), 0, 0.04 - 0.004 * l, 0.045 + 0.022 * l).rotation.x = -0.3;
      return { h, k, f, d }; });
    this.capM = null; this.eyes(1);
  }
  eyes(k) { const a = lerp(1.5, this.lidR, clamp(k)); this.lid.forEach((l) => l.rotation.set(a, 0, 0)); }   // k: 0 shut .. 1 open
  expr(k, t = 0) {   // 0 calm .. 1 shocked: brows up, eyes wide, mouth open; blinks on its own when calm
    this.mo.scale.set(1.5 + 0.3 * k, 0.12 + 1.7 * k, 0.45); this.lip.position.y = -0.0048 - 0.016 * k; this.lipU.position.y = 0.0045 + 0.002 * k; this.mg.scale.x = 1 - 0.15 * k;
    this.brow.forEach((b, i) => { b.position.y = 0.138 + 0.014 * k; b.rotation.z = PI / 2 + (i ? 1 : -1) * (0.12 - 0.3 * k); });
    const bl = (t + this.seed) % 3.7 < 0.12 && k < 0.6 ? 1 : 0; this.lidR = -0.5 - 0.3 * k; this.eyes(bl ? 0 : 1);
    this.chk.forEach((c) => (c.position.y = 0.072)); this.crn.forEach((c) => (c.position.y = 0)); }
  smile(k) { this.mg.scale.x = 1 + 0.18 * k; this.crn.forEach((c) => (c.position.y = 0.004 * k)); this.lip.position.y = -0.0048 - 0.004 * k; this.mo.scale.y = Math.max(this.mo.scale.y, 0.12 + 0.55 * k);
    this.chk.forEach((c) => (c.position.y = 0.072 + 0.007 * k)); }
  // seated ride pose. o: {t, flail 0..1, grip 0..1, cheer 0..1, lurch (rad, + forward), fear 0..1, wind 0..1, look}
  ride(o) {
    const t = o.t, s = this.seed, fl = o.flail ?? 0, ch = o.cheer ?? 0, lu = o.lurch ?? 0;
    this.pel.position.set(0, 0, 0);
    this.lg.forEach((l) => { l.h.rotation.set(-1.45 + 0.06 * nz(t * 2, s + l.d) * (fl + 0.3), 0, l.d * 0.08); l.k.rotation.set(1.35 + 0.1 * nz(t * 3, s + 2 * l.d) * fl, 0, 0); l.f.rotation.set(-0.1, 0, 0); });
    const sway = 0.04 * nz(t * 1.5, s) + 0.12 * fl * nz(t * 3.2, s + 1);
    this.sp.rotation.set(-0.12 + lu * 0.8 + 0.05 * nz(t * 2.2, s + 3) * (0.4 + fl), sway, 0.05 * nz(t * 1.8, s + 4) + 0.08 * fl * nz(t * 2.6, s + 5));
    // head lags the torso (follow-through) and looks around
    this.nk.rotation.set(-lu * 0.6 + 0.08 * nz(t * 2.5, s + 6) - 0.1 * fl, (o.look ?? 0) + 0.25 * nz(t * 0.9, s + 7) * (1 - fl * 0.5) + 0.25 * fl * nz(t * 3, s + 8), 0.05 * nz(t * 2, s + 9));
    this.ar.forEach((a) => { const sd = a.d, p = s + sd * 2.3;
      const gx = -0.55, gz = sd * 0.1, ge = -1.1;                                              // grip the lap bar
      const fx = -2.55 + 0.45 * nz(t * 3.1, p), fz = sd * (0.35 + 0.25 * nz(t * 2.6, p + 1)), fe = -0.35 + 0.35 * nz(t * 3.7, p + 2);   // flail
      const cx = -2.85 + 0.12 * nz(t * 2, p), cz = sd * 0.28, ce = -0.15 + 0.1 * nz(t * 2.4, p);  // cheer
      const g = clamp(1 - fl - ch);
      a.s.rotation.set(g * gx + fl * fx + ch * cx, 0, g * gz + fl * fz + ch * cz); a.e.rotation.set(g * ge + fl * fe + ch * ce, 0, 0); a.h.rotation.set(0.2 * nz(t * 4, p + 3) * fl, sd * 0.3 * fl, 0); });
    // hair follow-through
    this.tail.forEach((g, k) => { g.rotation.set(0.25 * nz(t * 3, s + k) * (0.3 + (o.wind ?? 0)) + lu * 0.6 - (o.wind ?? 0) * 0.5, 0.2 * nz(t * 2.2, s + k + 4), 0); });
    if (o.fear !== undefined) this.expr(o.fear, t); if (o.smile) this.smile(o.smile);
  }
  stand(o) {   // standing / reacting in the queue: o {t, react 0..1, back (m stepped back), duck}
    const t = o.t, s = this.seed, r = o.react ?? 0;
    this.pel.position.set(0, 0.92 - 0.25 * (o.duck ?? 0) + 0.01 * nz(t * 2, s), 0);
    this.lg.forEach((l) => { const step = r * (l.d > 0 ? 0.4 : -0.25); l.h.rotation.set(-step - 0.5 * (o.duck ?? 0), 0, l.d * 0.05); l.k.rotation.set(0.1 + 0.9 * (o.duck ?? 0) + 0.3 * r * (l.d > 0 ? 0 : 1), 0, 0); l.f.rotation.set(-0.0, 0, 0); });
    this.sp.rotation.set(0.03 * nz(t, s) - 0.25 * r + 0.4 * (o.duck ?? 0), 0.12 * nz(t * 0.8, s + 1), 0.03 * nz(t * 1.2, s + 2));
    this.nk.rotation.set(-0.1 * r + 0.05 * nz(t * 1.6, s + 3), (o.look ?? 0) + 0.2 * nz(t * 0.7, s + 4), 0);
    this.ar.forEach((a) => { const p = s + a.d; const up = r; a.s.rotation.set(lerp(0.05 * nz(t * 1.3, p) + (a.d > 0 ? -0.3 : 0.1), -2.3 + 0.3 * nz(t * 4, p), up), 0, a.d * lerp(0.1, 0.45, up)); a.e.rotation.set(lerp(a.d > 0 ? -1.1 : -0.2, -1.4, up), 0, 0); a.h.rotation.set(0, 0, 0); });
    this.tail.forEach((g, k) => g.rotation.set(0.15 * nz(t * 2, s + k), 0.1 * nz(t * 1.7, s + k + 2), 0));
    this.expr(r * 0.95, t);
  }
}
// ================= standing act() pose (ep39): walk, hold things, react, phone =================
// o: {t, walk (phase rad) / walkAmt, react 0..1 (step back, arms up), hop 0..1, phone 0..1 (head down to a phone), hold: [[sx, sz, ex] right, [..] left], look, pitch, lean, fear, smile}
export function act(r, o) {
  const t = o.t, s = r.seed, re = o.react ?? 0, ph = o.walk, wk = ph === undefined ? 0 : (o.walkAmt ?? 1), hop = o.hop ?? 0;
  r.pel.position.set(0, 0.92 + 0.008 * Math.sin(t * 2.1 + s) + (wk ? 0.025 * Math.abs(Math.cos(ph)) : 0) + 0.1 * hop, 0);
  r.lg.forEach((l) => { const pp = ph + (l.d > 0 ? 0 : PI); const sw = wk ? 0.42 * Math.sin(pp) * wk : 0, kb = wk ? 0.55 * Math.max(0, Math.sin(pp + 1.3)) * wk : 0;
    const back = re * (l.d > 0 ? -0.3 : 0.28);
    l.h.rotation.set(-sw + back - 0.45 * hop * (l.d > 0 ? 1 : 0.3), 0, l.d * (0.04 + 0.06 * re)); l.k.rotation.set(0.04 + kb + 0.8 * hop * (l.d > 0 ? 1 : 0.3), 0, 0); l.f.rotation.set(-0.04 * kb, 0, 0); });
  r.sp.rotation.set(0.03 * nz(t, s) - 0.25 * re + (o.lean ?? 0) + (wk ? 0.04 : 0), 0.08 * nz(t * 0.8, s + 1) + (o.twist ?? 0), 0.03 * nz(t * 1.2, s + 2) + 0.06 * re * nz(t * 5, s));
  const pn = o.phone ?? 0;
  r.nk.rotation.set(0.04 * nz(t * 1.6, s + 3) + 0.5 * pn - 0.2 * re + (o.pitch ?? 0), (o.look ?? 0) + 0.12 * nz(t * 0.7, s + 4) * (1 - pn), 0.04 * nz(t, s + 5));
  r.ar.forEach((a) => { const p = s + a.d * 2.3, side = a.d > 0 ? 1 : 0;
    let sx = 0.06 * nz(t * 1.3, p) + (wk ? 0.32 * Math.sin(ph + (a.d > 0 ? PI : 0)) * wk : 0), sz = a.d * 0.07, ex = -0.12 - 0.05 * nz(t, p);
    const hp = o.hold && o.hold[side]; if (hp) { sx = hp[0] + 0.03 * nz(t * 1.7, p); sz = a.d * hp[1]; ex = hp[2] + 0.04 * nz(t * 2.1, p + 1); }
    sx = lerp(sx, -1.95 + 0.3 * nz(t * 6, p), re); sz = lerp(sz, a.d * 0.55, re); ex = lerp(ex, -0.7 + 0.3 * nz(t * 7, p + 1), re);
    a.s.rotation.set(sx, 0, sz); a.e.rotation.set(ex, 0, 0); a.h.rotation.set(hp ? -0.3 : 0, 0, 0); });
  r.tail.forEach((g, k) => g.rotation.set(0.15 * nz(t * 2, s + k) + 0.5 * re * nz(t * 6, s + k), 0.1 * nz(t * 1.7, s + k + 2), 0));
  r.expr(Math.max(re * 0.95, o.fear ?? 0), t); if (o.smile) r.smile(o.smile);
}

