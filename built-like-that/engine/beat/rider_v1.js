// rider_v1.js — the ORIGINAL people (ep38-ep43). Kept only so those episodes re-render identically. New episodes import rider.js (redesigned 2 Jan 2027).
// rider.js — detailed, always-moving people for the hybrid format (ep38 Rider, ep39 act(); used in ep38, ep39, ep40). Folded into the kit 31 Dec (ep40 run).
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
// ================= detailed person =================
const SKIN = [0xf2c9a8, 0xd9a07a, 0xa86f4c, 0x7a4b30, 0xe8b894, 0x5c3a26], HAIRC = [0x2a1c14, 0x6b4426, 0xc9a25e, 0x111111, 0x8a3b1f, 0x3d2b20];
const TOPS = [0x2f6fb8, 0xd94a3a, 0x3f9b6c, 0xf2b633, 0x6a4fb0, 0xeeeeee, 0x27313f], BOTS = [0x2b3a55, 0x3a3a3a, 0x6b5a44, 0x1f2a3a, 0x4a4f58];
export class Rider {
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
