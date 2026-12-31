// ep38 Why do roller coasters click? — HYBRID (owner 31 Dec ~10:00: "the chair video... good combination of the animation... plus the blueprints...
// way more detail on the figures... more fluid... more real life looking"; and "you explain the whole thing in the hook already").
// This file renders ONLY the 3D story shots (no captions): hook 0-7.0 s, the calm climb 9.2-11.1 s, the ending 52.2-62.7 s.
// render.py (cairo) draws the blueprint cut-ins and puts captions, labels, the logo and the question over these frames.
// People: Rider (new, detailed): smaller head, jaw, eyelids that blink, irises, lips, ears, collar + placket + cuffs + belt, hands with
// thumbs and fingers, shoes with soles, 5 hair styles with sway; motion = layered smooth noise + springs (lurch, head lag, hair follow-through).
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep38-coaster-clicks/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI, TH = 0.44;                       // lift angle ~25 deg
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function rbox(w, h, d, r = 0.04) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g; }
function capsule(par, r1, r2, len, m) { const g = new THREE.CylinderGeometry(r2, r1, len, 14, 1); g.translate(0, -len / 2, 0); const o = add(par, g, m); const a = add(par, new THREE.SphereGeometry(r1, 14, 10), m); const b = add(par, new THREE.SphereGeometry(r2, 14, 10), m, 0, -len, 0); return o; }
function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const nz = (t, s) => 0.5 * Math.sin(t * 1.3 + s) + 0.3 * Math.sin(t * 2.7 + s * 2.1) + 0.2 * Math.sin(t * 4.3 + s * 3.7);   // smooth noise -1..1
let K = {}, LL = null;
// ================= detailed person =================
const SKIN = [0xf2c9a8, 0xd9a07a, 0xa86f4c, 0x7a4b30, 0xe8b894, 0x5c3a26], HAIRC = [0x2a1c14, 0x6b4426, 0xc9a25e, 0x111111, 0x8a3b1f, 0x3d2b20];
const TOPS = [0x2f6fb8, 0xd94a3a, 0x3f9b6c, 0xf2b633, 0x6a4fb0, 0xeeeeee, 0x27313f], BOTS = [0x2b3a55, 0x3a3a3a, 0x6b5a44, 0x1f2a3a, 0x4a4f58];
class Rider {
  constructor(par, i, o = {}) {
    const q = (a, k) => a[Math.floor(hash(i + 7, k) * a.length) % a.length];
    const skin = mat(o.skin ?? q(SKIN, 1), { roughness: 0.55 }), top = mat(o.top ?? q(TOPS, 2), { roughness: 0.8 }), topD = mat(new THREE.Color(o.top ?? q(TOPS, 2)).multiplyScalar(0.7), { roughness: 0.85 });
    const bot = mat(o.bot ?? q(BOTS, 3), { roughness: 0.85 }), hairM = mat(o.hair ?? q(HAIRC, 4), { roughness: 0.75 }), shoe = mat(o.shoe ?? 0xf4f4f0, { roughness: 0.5 }), sole = mat(0x2a2a2a);
    this.style = o.style ?? (i % 5); this.seed = i * 1.37; this.fem = this.style === 1 || this.style === 2 || this.style === 4;
    this.r = new THREE.Group(); par.add(this.r);
    this.pel = new THREE.Group(); this.r.add(this.pel);                                  // pelvis: origin of the seated pose
    add(this.pel, new THREE.SphereGeometry(0.14, 16, 12), bot).scale.set(1.05, 0.7, 0.85);
    this.sp = new THREE.Group(); this.sp.position.y = 0.06; this.pel.add(this.sp);
    const pr = [[0.001, 0], [0.135, 0.0], [0.14, 0.06], [this.fem ? 0.118 : 0.128, 0.2], [this.fem ? 0.15 : 0.16, 0.36], [0.17, 0.46], [0.15, 0.52], [0.07, 0.56], [0.001, 0.565]].map((a) => new THREE.Vector2(a[0], a[1]));
    const tor = add(this.sp, new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(28), 24), top); tor.scale.z = 0.66;
    add(this.sp, new THREE.TorusGeometry(0.135, 0.016, 8, 24), mat(0x2a2420), 0, 0.02, 0).rotation.x = PI / 2;          // belt
    add(this.sp, new THREE.BoxGeometry(0.035, 0.018, 0.02), mat(0xc9c2a8, { metalness: 0.5, roughness: 0.3 }), 0, 0.02, 0.092);
    add(this.sp, new THREE.BoxGeometry(0.012, 0.3, 0.01), topD, 0, 0.36, 0.104).rotation.x = -0.12;                    // placket / zip
    const col = add(this.sp, new THREE.TorusGeometry(0.068, 0.02, 8, 20), topD, 0, 0.55, 0.0); col.rotation.x = PI / 2 - 0.25; col.scale.set(1, 0.85, 1);   // collar
    add(this.sp, new THREE.BoxGeometry(0.07, 0.06, 0.01), topD, 0.07, 0.42, 0.098).rotation.x = -0.25;               // chest pocket
    // head
    this.nk = new THREE.Group(); this.nk.position.y = 0.56; this.sp.add(this.nk); capsule(this.nk, 0.048, 0.044, 0.07, skin).rotation.x = PI;
    this.hd = new THREE.Group(); this.hd.position.y = 0.075; this.nk.add(this.hd);
    const sk = add(this.hd, new THREE.SphereGeometry(0.102, 28, 20), skin, 0, 0.1, -0.005); sk.scale.set(0.9, 1.08, 1.0);
    const jaw = add(this.hd, new THREE.SphereGeometry(0.08, 22, 16), skin, 0, 0.045, 0.022); jaw.scale.set(0.92, 0.85, 0.95);
    add(this.hd, new THREE.SphereGeometry(0.016, 12, 8), skin, 0, 0.088, 0.1).scale.set(0.8, 1.15, 1.0);           // nose
    [-1, 1].forEach((d) => { const e = add(this.hd, new THREE.SphereGeometry(0.024, 12, 8), skin, d * 0.09, 0.09, -0.005); e.scale.set(0.4, 1, 0.75); });
    const wh = mat(0xfbfbf8, { roughness: 0.3 }), ir = mat(0x2a1a10, { roughness: 0.2 });
    this.lid = []; this.irs = [];
    [-1, 1].forEach((d) => { const w = add(this.hd, new THREE.SphereGeometry(0.019, 14, 10), wh, d * 0.037, 0.112, 0.082); w.scale.set(1.15, 0.9, 0.5);
      const iri = add(this.hd, new THREE.SphereGeometry(0.0105, 12, 8), ir, d * 0.037, 0.112, 0.091); iri.scale.set(1, 1, 0.4); this.irs.push(iri);
      const l = add(this.hd, new THREE.SphereGeometry(0.0205, 14, 8, 0, PI * 2, 0, PI / 2), skin, d * 0.037, 0.113, 0.083); l.scale.set(1.2, 1, 0.62); this.lid.push(l); });
    const brc = mat(o.hair ?? q(HAIRC, 4), { roughness: 0.8 });
    this.brow = [-1, 1].map((d) => { const b = add(this.hd, new THREE.CapsuleGeometry(0.0055, 0.028, 4, 8), brc, d * 0.038, 0.14, 0.093); b.rotation.z = PI / 2 + d * 0.1; return b; });
    this.mo = add(this.hd, new THREE.SphereGeometry(0.02, 14, 10), mat(0x5a1f22), 0, 0.052, 0.088); this.mo.scale.set(1.2, 0.35, 0.5);
    this.lip = add(this.hd, new THREE.TorusGeometry(0.02, 0.0055, 6, 16), mat(0xb5605a, { roughness: 0.5 }), 0, 0.052, 0.09); this.lip.scale.set(1.2, 0.5, 0.6);
    // hair
    const hc = add(this.hd, new THREE.SphereGeometry(0.11, 24, 16, 0, PI * 2, 0, 1.45), hairM, 0, 0.112, -0.012); hc.scale.set(0.95, 1.02, 1.06); hc.rotation.x = -0.3;
    this.tail = [];
    if (this.style === 1) { for (let k = 0; k < 5; k++) { const g = new THREE.Group(); (k ? this.tail[k - 1] : this.hd).add(g); g.position.set(0, k ? -0.05 : 0.13, k ? -0.008 : -0.105); add(g, new THREE.SphereGeometry(0.034 - k * 0.004, 12, 8), hairM).scale.set(1, 1.5, 1); this.tail.push(g); } }
    if (this.style === 2) { const b = add(this.hd, new THREE.SphereGeometry(0.115, 20, 14), hairM, 0, 0.07, -0.03); b.scale.set(1.0, 1.05, 0.9); const f = add(this.hd, new THREE.SphereGeometry(0.07, 16, 10), hairM, 0, 0.175, 0.06); f.scale.set(1.3, 0.45, 0.6); this.tail.push(b); }
    if (this.style === 3) { for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2, e = 0.35 + 0.5 * hash(i, k); add(this.hd, new THREE.SphereGeometry(0.036, 10, 8), hairM, Math.cos(a) * 0.09 * Math.cos(e), 0.12 + 0.07 * Math.sin(e), Math.sin(a) * 0.09 - 0.01); } }
    if (this.style === 4) { const g = new THREE.Group(); g.position.set(0, 0.2, -0.07); this.hd.add(g); add(g, new THREE.SphereGeometry(0.052, 14, 10), hairM); this.tail.push(g); }
    if (this.style === 0) { const f = add(this.hd, new THREE.SphereGeometry(0.06, 14, 8), hairM, 0.02, 0.19, 0.055); f.scale.set(1.4, 0.4, 0.8); }
    // arms: shoulder ball, sleeve, elbow, forearm (skin if short sleeves), cuff, hand with thumb + fingers
    const short = o.short ?? hash(i, 9) < 0.5;
    this.ar = [-1, 1].map((d) => { const s = new THREE.Group(); s.position.set(d * 0.175, 0.47, 0); this.sp.add(s); add(s, new THREE.SphereGeometry(0.056, 14, 10), top);
      capsule(s, 0.05, 0.043, 0.27, top); const e = new THREE.Group(); e.position.y = -0.27; s.add(e);
      capsule(e, 0.041, 0.034, 0.24, short ? skin : top); if (!short) add(e, new THREE.TorusGeometry(0.036, 0.008, 6, 14), topD, 0, -0.23, 0).rotation.x = PI / 2; else add(e, new THREE.TorusGeometry(0.045, 0.01, 6, 14), topD, 0, 0.0, 0).rotation.x = PI / 2;
      const h = new THREE.Group(); h.position.y = -0.255; e.add(h);
      const palm = add(h, new THREE.SphereGeometry(0.042, 14, 10), skin, 0, -0.035, 0); palm.scale.set(0.55, 1.0, 0.95);
      const fg = add(h, new THREE.SphereGeometry(0.036, 12, 8), skin, 0, -0.085, 0.01); fg.scale.set(0.5, 0.95, 0.85);
      const th = new THREE.Group(); th.position.set(-d * 0.0, -0.03, 0.035); h.add(th); th.rotation.x = 0.6; capsule(th, 0.013, 0.011, 0.04, skin);
      return { s, e, h, d }; });
    // legs
    this.lg = [-1, 1].map((d) => { const h = new THREE.Group(); h.position.set(d * 0.085, 0, 0); this.pel.add(h); capsule(h, 0.072, 0.056, 0.42, bot); const k = new THREE.Group(); k.position.y = -0.42; h.add(k); capsule(k, 0.054, 0.042, 0.4, bot);
      const f = new THREE.Group(); f.position.y = -0.43; k.add(f); add(f, rbox(0.09, 0.07, 0.24, 0.03), shoe, 0, 0.0, 0.05); add(f, rbox(0.095, 0.02, 0.25, 0.008), sole, 0, -0.04, 0.05); return { h, k, f, d }; });
    this.capM = null;
  }
  expr(k, t = 0) { this.mo.scale.set(1.2 + 0.4 * k, 0.35 + 1.5 * k, 0.5); this.lip.scale.set(1.2 + 0.35 * k, 0.5 + 1.25 * k, 0.6); this.brow.forEach((b, i) => { b.position.y = 0.14 + 0.016 * k; b.rotation.z = PI / 2 + (i ? 1 : -1) * (0.1 - 0.32 * k); });
    const bl = (t + this.seed) % 3.7 < 0.12 && k < 0.6 ? 1 : 0; this.lid.forEach((l) => { l.scale.y = bl ? 1.9 : 1 - 0.55 * k; l.position.y = 0.113 + (bl ? -0.004 : 0.004 * k); }); }
  smile(k) { this.mo.scale.set(1.4, 0.35 + 0.5 * k, 0.5); this.lip.scale.set(1.45, 0.5 + 0.3 * k, 0.6); this.lip.position.y = 0.052 + 0.004 * k; }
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
// ================= track (piecewise pitch, integrated) =================
const S0 = -40, S1 = 96, DS = 0.05, TP = [];
function pitch(s) { if (s < 0) return 0; if (s < 3) return TH * ease(s / 3); if (s < 58) return TH; if (s < 70) return lerp(TH, -0.75, ease((s - 58) / 12)); return -0.75; }
{ let x = 0, y = 0.6; for (let s = S0; s <= S1 + 1e-6; s += DS) { TP.push([x, y, pitch(s)]); const p = pitch(s); x += Math.cos(p) * DS; y += Math.sin(p) * DS; } const ox = TP[Math.round(-S0 / DS)][0]; TP.forEach((a) => { a[0] -= ox; }); }
function tp(s) { const f = (clamp(s, S0, S1) - S0) / DS, i = Math.floor(f), u = f - i, a = TP[i], b = TP[Math.min(i + 1, TP.length - 1)]; return { p: v3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0), a: lerp(a[2], b[2], u) }; }
function place(o, s, up = 0, side = 0) { const { p, a } = tp(s); o.position.set(p.x - Math.sin(a) * up, p.y + Math.cos(a) * up, side); o.rotation.set(0, 0, 0); o.rotation.order = 'YXZ'; o.rotation.y = PI / 2; o.rotation.x = -a; }
function buildTrack(R) {
  const rail = mat(0x2f6fb8, { roughness: 0.35, metalness: 0.4 }), steel = mat(0x8a96a3, { roughness: 0.4, metalness: 0.5 }), dark = mat(0x3a3f46, { roughness: 0.6 }), tie = mat(0x5a6470, { roughness: 0.5, metalness: 0.3 });
  const n = Math.round((S1 - S0) / 0.2), ig = (g, m, cnt) => { const im = new THREE.InstancedMesh(g, m, cnt); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; R.add(im); return im; };
  const railG = new THREE.CylinderGeometry(0.055, 0.055, 0.21, 10); railG.rotateX(PI / 2);
  const rails = ig(railG, rail, n * 2), spine = ig(new THREE.BoxGeometry(0.22, 0.22, 0.21), rail, n), m4 = new THREE.Matrix4(), dummy = new THREE.Object3D();
  for (let k = 0; k < n; k++) { const s = S0 + k * 0.2; [-0.55, 0.55].forEach((z, j) => { place(dummy, s, 0, z); dummy.updateMatrix(); rails.setMatrixAt(k * 2 + j, dummy.matrix); }); place(dummy, s, -0.42, 0); dummy.updateMatrix(); spine.setMatrixAt(k, dummy.matrix); }
  const nt = Math.round((S1 - S0) / 0.8), ties = ig(new THREE.BoxGeometry(1.25, 0.08, 0.1), tie, nt), braces = ig(new THREE.BoxGeometry(0.06, 0.46, 0.06), tie, nt * 2);
  for (let k = 0; k < nt; k++) { const s = S0 + k * 0.8; place(dummy, s, -0.12, 0); dummy.updateMatrix(); ties.setMatrixAt(k, dummy.matrix); [-0.5, 0.5].forEach((z, j) => { place(dummy, s, -0.3, z * 0.8); dummy.rotateZ(z > 0 ? 0.5 : -0.5); dummy.updateMatrix(); braces.setMatrixAt(k * 2 + j, dummy.matrix); }); }
  // chain trough + teeth strip (anti-rollback) on the lift section
  const nteeth = Math.round(58 / 0.25), tg = new THREE.BufferGeometry(); { const sh = new THREE.Shape(); sh.moveTo(-0.125, 0); sh.lineTo(0.125, 0.06); sh.lineTo(0.125, 0); sh.lineTo(-0.125, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }); g.translate(0, 0, -0.07); g.rotateY(PI / 2); tg.copy(g); }
  const teeth = ig(tg, steel, nteeth); for (let k = 0; k < nteeth; k++) { place(dummy, 0.5 + k * 0.25, -0.2, 0.22); dummy.updateMatrix(); teeth.setMatrixAt(k, dummy.matrix); }
  const trough = ig(new THREE.BoxGeometry(0.32, 0.05, 0.25), dark, nteeth); for (let k = 0; k < nteeth; k++) { place(dummy, 0.5 + k * 0.25, -0.26, 0); dummy.updateMatrix(); trough.setMatrixAt(k, dummy.matrix); }
  const NL = Math.round(58 / 0.12); K.links = ig(new THREE.TorusGeometry(0.05, 0.018, 6, 10), mat(0x9aa2ab, { metalness: 0.6, roughness: 0.35 }), NL); K.NL = NL;
  // support columns
  const col = mat(0x2f6fb8, { roughness: 0.4, metalness: 0.35 });
  for (let s = 2; s < 80; s += 5) { const { p } = tp(s); [-0.9, 0.9].forEach((z) => { const h = p.y - 0.4; if (h < 0.5) return; add(R, new THREE.CylinderGeometry(0.12, 0.16, h, 10), col, p.x, h / 2, z); }); const { p: p2 } = tp(s); if (p2.y > 3) for (let y = 3; y < p2.y - 1; y += 3.2) { const b = box(R, 0.06, 0.06, 1.8, col, p2.x, y, 0); } }
}
function chain(T, run, brk) {   // links along the lift; run = metres moved; brk = {s, u} snapped at s, u seconds ago
  const d = new THREE.Object3D();
  for (let k = 0; k < K.NL; k++) { let s = 0.5 + ((k * 0.12 + run) % (K.NL * 0.12)); let up = -0.24, side = 0, rx = 0, ry = 0, rz = 0;
    if (brk && brk.u > 0 && Math.abs(s - brk.s) < 1.6) { const u = brk.u, w = Math.sign(s - brk.s + 0.001), a = (s - brk.s) * 1.7; up += 2.2 * u * (1 - Math.abs(a) / 3) - 4.9 * u * u * 0.6; side = w * (0.6 + 0.3 * hash(k, 1)) * u * 3; s += w * u * 1.5; rx = u * 9 * hash(k, 2); ry = u * 7; if (up < -1.5) up = -1.5; }
    place(d, s, up, side); d.rotateY(PI / 2); d.rotateX((k % 2) * PI / 2 + rx); d.rotateZ(rz + ry); d.updateMatrix(); K.links.setMatrixAt(k, d.matrix); }
  K.links.instanceMatrix.needsUpdate = true;
}
// ================= train =================
const CARS = [2.25, 0, -2.25];        // car centres relative to the train position (metres along the track), 0 = front
function buildCar(R, i) {
  const g = new THREE.Group(); R.add(g); const body = mat([0xd94a3a, 0xf2b633, 0xd94a3a][i], { roughness: 0.35, metalness: 0.15 }), trim = mat(0x1d2128, { roughness: 0.5 }), seat = mat(0x22262d, { roughness: 0.7 }), bar = mat(0xffd23f, { roughness: 0.35 }), chrome = mat(0xc9d0d8, { metalness: 0.6, roughness: 0.25 });
  const shell = add(g, rbox(1.5, 0.55, 1.9, 0.1), body, 0, 0.55, 0); shell.scale.set(1, 1, 1);
  box(g, 1.52, 0.06, 1.92, trim, 0, 0.33, 0); box(g, 1.54, 0.04, 1.6, chrome, 0, 0.62, 0.0).scale.set(1, 1, 1);
  [-1, 1].forEach((d) => { box(g, 0.02, 0.06, 1.7, mat(0xffffff, { roughness: 0.4 }), d * 0.76, 0.66, 0); });
  // seats: buckets + tall backs with headrests, for two riders side by side
  [-0.36, 0.36].forEach((x) => { add(g, rbox(0.56, 0.12, 0.55, 0.05), seat, x, 0.82, -0.12); add(g, rbox(0.56, 0.85, 0.12, 0.05), seat, x, 1.2, -0.42).rotation.x = -0.12; add(g, rbox(0.34, 0.2, 0.14, 0.06), seat, x, 1.72, -0.5).rotation.x = -0.12;
    // lap bar (yellow) in front of the rider
    const lb = new THREE.Group(); lb.position.set(x, 0.95, 0.32); g.add(lb); const tg = new THREE.TorusGeometry(0.2, 0.035, 8, 18, PI); const t = add(lb, tg, bar); t.rotation.set(-PI / 2 + 0.6, 0, 0); add(lb, new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), chrome, 0, -0.12, 0.08); });
  if (i === 0) { const nose = add(g, new THREE.SphereGeometry(0.78, 24, 16), body, 0, 0.55, 0.85); nose.scale.set(0.98, 0.42, 0.55); add(g, new THREE.SphereGeometry(0.08, 12, 8), mat(0xfff1c0, { emissive: 0x554422 }), 0.45, 0.62, 1.22); add(g, new THREE.SphereGeometry(0.08, 12, 8), mat(0xfff1c0, { emissive: 0x554422 }), -0.45, 0.62, 1.22); }
  // number decal
  const num = tex(128, 128, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.fillStyle = '#1d2128'; c.font = 'bold 76px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 64, 68); });
  [-1, 1].forEach((d) => { const p = add(g, new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({ map: num, transparent: true, roughness: 0.5 }), d * 0.77, 0.5, 0.45); p.rotation.y = d * PI / 2; p.castShadow = false; });
  // wheel bogies
  [-0.62, 0.62].forEach((z) => [-0.55, 0.55].forEach((x) => { box(g, 0.12, 0.3, 0.42, trim, x * 1.05, 0.12, z); const w = add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16), mat(0x3a3a3a), x * 1.22, 0.07, z); w.rotation.z = PI / 2; const w2 = add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.06, 14), mat(0x3a3a3a), x * 0.92, -0.12, z); w2.rotation.z = PI / 2; }));
  box(g, 0.08, 0.08, 0.5, trim, 0, 0.2, -1.1);   // coupling
  return g;
}
// ================= park: ground, trees, station, a Ferris wheel far away =================
function buildPark(R) {
  const gt = tex(512, 512, (c, w, h) => { c.fillStyle = '#6f9e55'; c.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { c.fillStyle = `rgba(${40 + 40 * Math.random()},${90 + 50 * Math.random()},${40 + 30 * Math.random()},0.35)`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 40);
  const gr = add(R, new THREE.PlaneGeometry(600, 600), mat(0xffffff, { map: gt, roughness: 0.95 }), 0, 0, 0); gr.rotation.x = -PI / 2; gr.castShadow = false;
  const path = add(R, new THREE.PlaneGeometry(60, 6), mat(0xd8c9a8, { roughness: 0.95 }), -20, 0.01, 6); path.rotation.x = -PI / 2; path.castShadow = false;
  const trunk = mat(0x6b4a30), leaf = [mat(0x2f6b3a), mat(0x3f7f45), mat(0x2a5a33)];
  for (let k = 0; k < 70; k++) { const a = hash(k, 1) * PI * 2, r = 18 + 70 * hash(k, 2), x = Math.cos(a) * r + 10, z = Math.sin(a) * r - 10; if (Math.abs(z) < 6 && x > -30 && x < 80) continue; const h = 4 + 4 * hash(k, 3);
    add(R, new THREE.CylinderGeometry(0.18, 0.25, h * 0.4, 8), trunk, x, h * 0.2, z); const c = add(R, new THREE.SphereGeometry(h * 0.32, 12, 10), leaf[k % 3], x, h * 0.62, z); c.scale.y = 1.2; }
  // station (left, at the bottom of the hill): platform beside the track, roof on posts, railings, a sign
  const st = (K.st = new THREE.Group()); R.add(st); const conc = mat(0xb9b2a6, { roughness: 0.9 }), post = mat(0x2f6fb8, { roughness: 0.4 }), roof = mat(0xd94a3a, { roughness: 0.5 });
  box(st, 14, 0.9, 3.2, conc, -9, 0.45, 2.4); box(st, 14, 0.9, 2.2, conc, -9, 0.45, -2.1);
  K.posts = []; for (const x of [-15.5, -11, -6.5, -2.5]) for (const z of [3.7, -2.9]) K.posts.push(add(st, new THREE.CylinderGeometry(0.1, 0.1, 3.6, 10), post, x, 2.7, z));
  K.roof = [box(st, 15, 0.25, 8, roof, -9, 4.55, 0.4), box(st, 15.2, 0.12, 8.2, mat(0xffffff), -9, 4.4, 0.4)];
  for (let x = -15.5; x < -2; x += 0.9) add(st, new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), mat(0xdddddd, { metalness: 0.5 }), x, 1.4, 3.95);
  box(st, 13.6, 0.05, 0.05, mat(0xdddddd, { metalness: 0.5 }), -9, 1.9, 3.95);
  const sign = tex(512, 128, (c) => { c.fillStyle = '#1d2128'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#ffd23f'; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOARDING', 256, 68); });
  const sp = add(st, new THREE.PlaneGeometry(3, 0.75), new THREE.MeshStandardMaterial({ map: sign }), -6, 3.9, 4.05); sp.castShadow = false; K.posts.push(sp);
  // Ferris wheel in the distance
  const fw = new THREE.Group(); fw.position.set(-40, 0, -60); R.add(fw); const fm = mat(0xeeeeee, { roughness: 0.4 });
  const rim = add(fw, new THREE.TorusGeometry(16, 0.35, 8, 48), fm, 0, 19, 0); for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2; const sp2 = box(fw, 0.18, 16, 0.18, fm, Math.cos(a) * 8, 19 + Math.sin(a) * 8, 0); sp2.rotation.z = a + PI / 2; add(fw, new THREE.SphereGeometry(0.9, 10, 8), mat([0xd94a3a, 0xf2b633, 0x2f6fb8, 0x3f9b6c][k % 4]), Math.cos(a) * 16, 19 + Math.sin(a) * 16 - 1, 0); }
  [-1, 1].forEach((d) => { const l = box(fw, 0.4, 21, 0.4, fm, d * 5, 9.5, 0); l.rotation.z = d * 0.25; });
}
// ================= setup =================
export function setup(L) {
  LL = L; L.sky('#5f9fe0', '#dcecf6', 120, 520); L.lights(v3(0.5, 1, 0.65), 40); L.camera.far = 900; L.camera.near = 0.1; L.camera.updateProjectionMatrix();
  K.sun = L.sun; K.sun.shadow.bias = -0.0004; K.sun.shadow.normalBias = 0.03;
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildPark(R); buildTrack(R);
  K.cars = CARS.map((_, i) => buildCar(R, i));
  // riders: two per car (left -0.36, right +0.36), varied on purpose: age, skin, hair, clothes
  const spec = [{ style: 0, skin: 0xd9a07a, top: 0x2f6fb8 }, { style: 1, skin: 0xf2c9a8, top: 0xd94a3a, hair: 0xc9a25e }, { style: 3, skin: 0x7a4b30, top: 0xf2b633, hair: 0x111111 },
    { style: 2, skin: 0xa86f4c, top: 0x3f9b6c, hair: 0x2a1c14 }, { style: 4, skin: 0xe8b894, top: 0x6a4fb0, hair: 0x8a3b1f }, { style: 0, skin: 0x5c3a26, top: 0xeeeeee, hair: 0x111111 }];
  K.riders = spec.map((o, k) => { const r = new Rider(K.cars[Math.floor(k / 2)], 3800 + k * 17, o); r.r.position.set(k % 2 ? 0.36 : -0.36, 0.95, -0.12); return r; });
  // the front-left rider's orange cap (flies off in the hook)
  K.cap = new THREE.Group(); R.add(K.cap); const cm = mat(0xff8a3d, { roughness: 0.5 }); add(K.cap, new THREE.SphereGeometry(0.115, 18, 10, 0, PI * 2, 0, PI / 2), cm).scale.set(1, 0.75, 1.05); const br = add(K.cap, new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16), cm, 0, 0.005, 0.1); br.scale.set(0.9, 1, 0.8);
  K.phone = box(R, 0.075, 0.15, 0.012, mat(0x1d2128, { roughness: 0.3 }), 0, 0, 0); add(K.phone, new THREE.PlaneGeometry(0.065, 0.13), mat(0x6fd3ff, { emissive: 0x2a6a88 }), 0, 0, 0.007);
  // queue on the platform
  K.queue = [0, 1, 2, 3, 4].map((k) => { const r = new Rider(K.R, 3900 + k * 23, { style: [2, 0, 4, 3, 1][k], short: k % 2 === 0 }); return r; });
  K.flyL = [];
}
// ---------- train placement ----------
function setTrain(s, T, o = {}) {
  K.cars.forEach((g, i) => { const cs = s + CARS[i]; place(g, cs, 0.12, 0); });
  K.R.updateMatrixWorld(true);
  K.riders.forEach((r, k) => r.ride({ t: T, ...(o.fn ? o.fn(k) : o) }));
}
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
function headW(k) { const h = K.riders[k].hd; h.updateMatrixWorld(true); return h.localToWorld(v3(0, 0.1, 0.08)); }
function handW(k, side) { const a = K.riders[k].ar[side].h; a.updateMatrixWorld(true); return a.localToWorld(v3(0, -0.06, 0)); }
function burst(L, x, y, u, r = 90, col = '255,138,61') { if (u < 0 || u > 0.45) return; const c = L.ctx, k = 1 - u / 0.45, R = r * (0.6 + 0.8 * ease(u / 0.15)); c.save(); c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2, e = i % 2 ? 1 : 0.75; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
function streaks(L, T, a = 0.35, n = 9) { const c = L.ctx; c.save(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; for (let k = 0; k < n; k++) { const y = 180 + ((k * 211) % 1100), x = ((T * 2600 + k * 397) % 1500) - 200; c.beginPath(); c.moveTo(1080 - x, y + 0.47 * x - 300); c.lineTo(1080 - x - 120, y + 0.47 * (x + 120) - 300); c.stroke(); } c.restore(); }
// ---------- hook motion ----------
const SH = (T) => 26 - 0.2 * T - 0.4 * T * T;           // the train rolling back after the snap (front car position)
const lurchH = (T) => 0.45 * Math.exp(-T * 3.2) * Math.sin(T * 8 + 0.4) + 0.12;
function queue(T, active) {
  const X = [-5.0, -4.3, -3.6, -2.9, -5.6], R0 = [5.15, 5.45, 5.3, 5.7, 5.55];
  K.queue.forEach((q, k) => { q.r.visible = true; const r = active ? seg(T, R0[k], R0[k] + 0.35) : 0; q.r.position.set(X[k] - 0.5 * r, 0.9, [1.45, 2.4, 1.6, 2.6, 2.9][k] + 0.25 * r); q.r.rotation.set(0, PI / 2 - 0.25 + 0.15 * Math.sin(k * 1.7) - r * (2.2 + 0.3 * (k % 2)), 0);
    q.stand({ t: T + k * 3, react: r, duck: k === 2 ? r : 0, look: 0.8 - 0.4 * r }); });
}
// ================= shots (global time T) =================
function shot(L, T) {
  K.cap.visible = false; K.phone.visible = false; K.roof.forEach((m) => (m.visible = true)); K.posts.forEach((m) => (m.visible = true)); K.queue.forEach((q) => (q.r.visible = false));
  let ov = null;
  if (T < 2.75) {   // H1: chain snaps under car 2, the train lurches back; the front rider's cap flies off and hits the rider behind
    const s = SH(T); setTrain(s, T, { fn: (k) => ({ flail: clamp(0.3 + T / 0.3), lurch: lurchH(T), fear: 1, wind: 0.6 }) });
    chain(T, 0, { s: 22 + CARS[1] + 0.4 + 4, u: T + 0.05 });
    const E = tp(s + 5.0).p.add(v3(-0.2, 1.95, 2.9)), Tg = tp(s + 0.4).p.add(v3(0, 1.0, 0)); L.look(E, Tg, 46);
    // cap: from rider 0's head to rider 2's face (the rider behind on the same side), then bounces away
    const h0 = headW(0).add(v3(0, 0.08, 0)), h2 = headW(2); let cp;
    if (T < 0.1) cp = h0; else if (T < 0.36) { const u = ease((T - 0.1) / 0.26); cp = h0.clone().lerp(h2, u); cp.y += 0.35 * Math.sin(u * PI); } else { const w = T - 0.36; cp = h2.clone().add(v3(-0.4 * w, 1.6 * w - 4.9 * w * w, 1.2 * w)); }
    K.cap.visible = true; K.cap.position.copy(cp); K.cap.rotation.set(T * 6, T * 9, 0);
    if (T > 0.36) K.riders[2].nk.rotation.x -= 0.6 * Math.exp(-(T - 0.36) * 4) * Math.sin(clamp((T - 0.36) * 8) * PI);
    ov = (L) => { const hp = proj(h2); burst(L, hp[0], hp[1], T - 0.36, 90); const cp2 = proj(tp(26 + CARS[1] + 0.4).p.add(v3(0, 0.0, 0))); burst(L, cp2[0], cp2[1], T - 0.02, 120); streaks(L, T, 0.25, 6); };
  } else if (T < 4.65) {   // H2: close on the riders' faces; a phone flies out of rider 1's hand and knocks rider 3's shoulder
    const s = SH(T); setTrain(s, T, { fn: (k) => ({ flail: 1, lurch: 0.1 + 0.05 * Math.sin(T * 7 + k), fear: 1, wind: 1 }) });
    chain(T, 0, { s: 22 + CARS[1] + 0.4 + 4, u: T + 0.05 });
    const E = tp(s + 3.6).p.add(v3(-0.6, 2.25, 1.3)), Tg = tp(s + 0.9).p.add(v3(0, 1.35, 0)); L.look(E, Tg, 44);
    const q = T - 2.75, a0 = handW(1, 1), sh3 = headW(3).add(v3(0, -0.22, 0.05)); let pp;
    if (q < 0.42) { const u = ease(q / 0.42); pp = a0.clone().lerp(sh3, u); pp.y += 0.4 * Math.sin(u * PI); } else { const w = q - 0.42; pp = sh3.clone().add(v3(-0.8 * w, 1.0 * w - 4.9 * w * w, 1.4 * w)); }
    K.phone.visible = q < 1.8; K.phone.position.copy(pp); K.phone.rotation.set(q * 11, q * 7, q * 5);
    if (q > 0.42) K.riders[3].sp.rotation.z += 0.25 * Math.exp(-(q - 0.42) * 4) * Math.sin(clamp((q - 0.42) * 6) * PI);
    ov = (L) => { const p = proj(sh3); burst(L, p[0], p[1], q - 0.42, 80); streaks(L, T, 0.4, 10); };
  } else if (T < 7.0) {    // H3: wide from the station: the train racing back down at the queue, who react one by one; black before it arrives
    const s = SH(T); setTrain(s, T, { fn: (k) => ({ flail: 1, lurch: 0.1, fear: 1, wind: 1 }) });
    chain(T, 0, { s: 22 + CARS[1] + 0.4 + 4, u: T + 0.05 }); queue(T, true);
    K.roof.forEach((m) => (m.visible = false)); K.posts.forEach((m) => (m.visible = false)); const E = v3(-14.5, 1.8, 7.2), Tg = v3(4.0, 4.6, 0); L.look(E.clone().add(v3(0.04 * Math.sin(T * 30) * seg(T, 5.6, 6.9), 0, 0)), Tg, 44);
    ov = (L) => { streaks(L, T, 0.2, 5); };
  } else if (T < 7.6) {
    L.look(v3(0, 5, 20), v3(0, 5, 0), 40);
  } else if (T < 11.2) {  // the calm climb: smiling riders, the chain pulling them up
    const s = 14 + 1.6 * (T - 9.2); setTrain(s, T, { fn: (k) => ({ cheer: k === 0 || k === 3 ? 0.8 : 0, smile: 1, fear: 0, lurch: 0.05 }) }); chain(T, 1.6 * T, null);
    const E = tp(s + 4.2).p.add(v3(-1.2, 2.4, 4.4)), Tg = tp(s - 0.6).p.add(v3(0, 1.1, 0)); L.look(E, Tg, 52);
  } else if (T < 57.6) {  // the ending: held all the way up; then the crest + logo
    if (T < 55.3) { const s = 40 + 1.6 * (T - 52.2); setTrain(s, T, { fn: (k) => ({ cheer: k % 3 === 0 ? 0.9 : k === 4 ? 0.6 : 0, smile: 1, fear: 0, lurch: 0.05 }) }); chain(T, 1.6 * T, null);
      const E = tp(s + 3.4).p.add(v3(-0.5, 2.0, -3.6)), Tg = tp(s - 0.4).p.add(v3(0, 1.25, 0)); L.look(E, Tg, 44); }
    else { const s = 52.5 + 1.6 * (T - 55.3); setTrain(s, T, { fn: (k) => ({ cheer: 1, smile: 1, fear: 0, lurch: 0.05 }) }); chain(T, 1.6 * T, null);
      const E = tp(s - 9).p.add(v3(0, -4, 13)), Tg = tp(s + 3).p.add(v3(0, 3.5, 0)); L.look(E, Tg, 50); }
  } else {               // question background: the crest, wide
    const s = 56.2 + 1.6 * (T - 57.6); setTrain(s, T, { fn: (k) => ({ cheer: 0.6, smile: 1, fear: 0 }) }); chain(T, 1.6 * T, null);
    const E = tp(50).p.add(v3(0, -4, 15)), Tg = tp(60).p.add(v3(0, 3.5, 0)); L.look(E, Tg, 50);
  }
  return ov;
}
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
