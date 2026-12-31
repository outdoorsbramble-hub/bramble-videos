// ep40 Why won't your washing machine door open? HYBRID #3: TELESTRATOR REPLAY. Renders ONLY the 3D shots (no captions):
// hook 0-6.9 s, rewind + annotated slow-motion replay 7.47-18.67 s (blueprint ink drawn over the 3D here), the wait + click + payoff 37.33-55.4 s, question bg 55.4 s-end.
// render.py (cairo) draws the lock cutaway + water beat (18.67-37.33), the picture-in-picture in the wait, karaoke captions, logo and question.
// Set: a bright daytime launderette (invented, no brands). People: ep38 Rider + ep39 act().
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep40-washer-lock/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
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
// ================= standing act() pose (ep39): walk, hold things, react, phone =================
// o: {t, walk (phase rad) / walkAmt, react 0..1 (step back, arms up), hop 0..1, phone 0..1 (head down to a phone), hold: [[sx, sz, ex] right, [..] left], look, pitch, lean, fear, smile}
function act(r, o) {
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
// ================= washing machine =================
function dispTex() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.cv = cv; return t; }
function drawDisp(t, mode, T = 0) { const c = t.cv.getContext('2d'); c.fillStyle = '#0c1a16'; c.fillRect(0, 0, 256, 112); if (mode === 'off') { t.needsUpdate = true; return; }
  c.fillStyle = '#7dffd0'; c.font = 'bold 58px "JetBrains Mono"'; c.textAlign = 'left';
  if (mode === 'spin') { c.fillText('1600', 14, 74); c.save(); c.translate(214, 56); c.rotate(T * 9); c.strokeStyle = '#7dffd0'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 26, 0.3, 5.2); c.stroke(); c.restore(); }
  else { c.fillText('END', 14, 74); }
  if (mode === 'spin' || mode === 'end') { c.save(); c.translate(184, 24); c.fillStyle = '#ffb35a'; c.fillRect(-12, 6, 24, 18); c.strokeStyle = '#ffb35a'; c.lineWidth = 4; c.beginPath(); c.arc(0, 6, 8, Math.PI, 0); c.stroke(); c.restore(); }
  t.needsUpdate = true; }
function drumTex(seed) { return tex(256, 256, (c, w, h) => { c.fillStyle = '#26303a'; c.fillRect(0, 0, w, h); const cols = ['#d9483a', '#2f6fb8', '#f2f2ee', '#f2b633', '#3f9b6c', '#6a4fb0', '#e98fb0'];
  for (let k = 0; k < 26; k++) { const a = hash(seed, k) * 6.28, r = 30 + 90 * hash(seed, k + 40); c.save(); c.translate(128 + Math.cos(a) * r * 0.6, 128 + Math.sin(a) * r * 0.6); c.rotate(a + 1.4); c.fillStyle = cols[k % cols.length]; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, 0, 22 + 26 * hash(seed, k + 9), 10 + 10 * hash(seed, k + 19), 0, 0, 6.28); c.fill(); c.restore(); }
  const g = c.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); }
function buildWasher(par, x, seed, hero) {
  const g = new THREE.Group(); g.position.set(x, 0, 0); par.add(g); const W = {};
  const wh = mat(0xf3f4f2, { roughness: 0.35 }), grey = mat(0xc9ced2, { roughness: 0.4, metalness: 0.15 }), dark = mat(0x2a2f35, { roughness: 0.6 }), chrome = mat(0xdfe4e8, { roughness: 0.18, metalness: 0.6 });
  add(g, rbox(0.6, 0.8, 0.6, 0.035), wh, 0, 0.45, 0); add(g, rbox(0.61, 0.035, 0.61, 0.012), mat(0xe7e9ea, { roughness: 0.5 }), 0, 0.865, 0);
  add(g, new THREE.BoxGeometry(0.56, 0.05, 0.02), dark, 0, 0.075, 0.3);
  [[-0.25, 0.25], [0.25, 0.25], [-0.25, -0.25], [0.25, -0.25]].forEach(([a, b]) => add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10), dark, a, 0.025, b));
  add(g, rbox(0.58, 0.12, 0.02, 0.01), grey, 0, 0.785, 0.3);                                        // control strip
  add(g, rbox(0.17, 0.085, 0.03, 0.012), wh, -0.19, 0.785, 0.31); add(g, new THREE.BoxGeometry(0.09, 0.012, 0.01), dark, -0.19, 0.765, 0.327);   // detergent drawer + grip
  const dial = add(g, new THREE.CylinderGeometry(0.042, 0.045, 0.035, 24), chrome, 0.17, 0.785, 0.322); dial.rotation.x = PI / 2; add(g, new THREE.BoxGeometry(0.008, 0.03, 0.01), dark, 0.17, 0.8, 0.342);
  W.dt = dispTex(); drawDisp(W.dt, hero ? 'spin' : (seed % 3 ? 'spin' : 'end'), seed);
  add(g, new THREE.PlaneGeometry(0.13, 0.057), new THREE.MeshBasicMaterial({ map: W.dt }), 0.02, 0.785, 0.313);
  for (let k = 0; k < 3; k++) add(g, new THREE.CylinderGeometry(0.011, 0.011, 0.01, 10), dark, 0.075 + k * 0.03, 0.758, 0.312).rotation.x = PI / 2;
  // porthole: recess ring, drum, water, door
  add(g, new THREE.TorusGeometry(0.205, 0.022, 10, 40), grey, 0, 0.43, 0.3);
  const cav = add(g, new THREE.CylinderGeometry(0.19, 0.19, 0.14, 32, 1, true), mat(0x3a4048, { side: THREE.DoubleSide, roughness: 0.4, metalness: 0.4 }), 0, 0.43, 0.23); cav.rotation.x = PI / 2;
  W.drum = add(g, new THREE.CircleGeometry(0.19, 40), new THREE.MeshStandardMaterial({ map: drumTex(seed), roughness: 0.6 }), 0, 0.43, 0.165);
  W.water = add(g, new THREE.PlaneGeometry(0.38, 0.2), mat(0x6fb8e0, { transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.33, 0.25); W.water.castShadow = false;
  W.lock = add(g, rbox(0.03, 0.06, 0.02, 0.006), dark, 0.248, 0.43, 0.305);
  if (hero) for (let k = 0; k < 6; k++) { const l = add(g, new THREE.SphereGeometry(0.075, 12, 8), mat([0x2f6fb8, 0xe98fb0, 0xf2f2ee, 0x3f9b6c, 0xf2b633, 0xd9483a][k], { roughness: 0.95 }), -0.11 + k * 0.045, 0.34 + 0.03 * hash(k, 2), 0.25 + 0.03 * hash(k, 3)); l.scale.set(1.2, 0.55, 0.8); }                        // the door lock slot (where the hook goes in)
  const door = new THREE.Group(); door.position.set(-0.235, 0.43, 0.33); g.add(door); W.door = door;
  add(door, new THREE.TorusGeometry(0.2, 0.038, 12, 44), hero ? chrome : wh, 0.235, 0, 0);
  add(door, new THREE.TorusGeometry(0.165, 0.012, 8, 40), dark, 0.235, 0, 0.01);
  const gl = add(door, new THREE.SphereGeometry(0.17, 32, 12, 0, PI * 2, 0, 0.6), mat(0xbfe2f2, { transparent: true, opacity: 0.28, roughness: 0.02, metalness: 0.1 }), 0.235, 0, -0.1); gl.rotation.x = PI / 2; gl.castShadow = false;
  add(door, rbox(0.035, 0.13, 0.035, 0.012), hero ? dark : grey, 0.445, 0, 0.025);                 // handle
  add(door, new THREE.BoxGeometry(0.02, 0.025, 0.05), chrome, 0.452, 0, -0.03);                      // the hook
  W.spin = hero ? 3.1 : 0.4 + hash(seed, 3) * 0.9; W.ph = hash(seed, 4) * 6; W.g = g; return W; }
// ================= cloth (flapping laundry) =================
function cloth(par, col, w, h, stripe) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, side: THREE.DoubleSide });
  if (stripe) m.map = tex(64, 64, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.fillStyle = stripe; for (let k = 0; k < 4; k++) c.fillRect(0, 6 + k * 16, 64, 6); });
  const geo = new THREE.PlaneGeometry(w, h, 8, 8); const o = new THREE.Mesh(geo, m); o.castShadow = true; par.add(o); o.base = Float32Array.from(geo.attributes.position.array); return o; }
function flap(o, t, k) { const p = o.geometry.attributes.position, b = o.base; for (let i = 0; i < p.count; i++) { const x = b[3 * i], y = b[3 * i + 1]; p.setZ(i, k * (0.06 * Math.sin(x * 9 + t * 11) + 0.05 * Math.sin(y * 7 + t * 8) + 0.04 * Math.sin((x + y) * 13 + t * 15))); } p.needsUpdate = true; o.geometry.computeVertexNormals(); }
// ================= water =================
const WAT = () => mat(0x9fd4f0, { roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.55, emissive: 0x1a3a50, emissiveIntensity: 0.3 });
function drops(n, r = 0.016) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), WAT(), n); m.frustumCulled = false; m.castShadow = false; m.count = n; LL.scene.add(m); return m; }
const _o = new THREE.Object3D();
function setDrops(m, list) { for (let i = 0; i < m.count; i++) { const p = list[i]; if (p) { _o.position.copy(p.p); _o.scale.setScalar(p.s ?? 1); } else { _o.position.set(0, -50, 0); _o.scale.setScalar(0.001); } _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); } m.instanceMatrix.needsUpdate = true; }
const PORT = v3(0, 0.43, 0.36);
function sprayList(Th, n) { const L = []; if (Th < -0.06) return L;
  for (let i = 0; i < n; i++) { const per = 0.5, t0 = -0.06; const a = ((Th - t0) + hash(i, 1) * per) % per, born = Th - a; if (born < t0) continue; if (born > 1.6 + 2.2 * hash(i, 9)) continue;   // the gush thins out
    const an = hash(i, 2) * PI * 2, rr = 0.17 * Math.sqrt(hash(i, 3)); const P = v3(PORT.x + Math.cos(an) * rr, PORT.y + Math.sin(an) * rr, PORT.z);
    const k = born < 0.6 ? 1.0 : 0.6; const v = v3(Math.cos(an) * 1.4 * k + (hash(i, 4) - 0.5) * 1.2, Math.sin(an) * 1.1 * k + 0.6 * hash(i, 5), (1.6 + 2.6 * hash(i, 6)) * k);
    const y = P.y + v.y * a - 4.9 * a * a; if (y < 0.01) continue; L.push({ p: v3(P.x + v.x * a, y, P.z + v.z * a), s: 0.6 + 0.9 * hash(i, 7) }); } return L; }
function splashList(Th, P, ts, n, k = 1) { const L = []; const a = Th - ts; if (a < 0 || a > 0.8) return L;
  for (let i = 0; i < n; i++) { const an = hash(i + ts * 10, 6) * PI * 2, sp = (0.6 + 1.6 * hash(i, 7)) * k, up = (1.0 + 1.6 * hash(i, 8)) * k; const y = up * a - 4.9 * a * a; if (y < 0) continue; L.push({ p: v3(P.x + Math.cos(an) * sp * a, P.y + y, P.z + Math.sin(an) * sp * a), s: 0.6 + 0.6 * hash(i, 9) }); } return L; }
function buildPuddles() { const g = new THREE.Group(); LL.scene.add(g); const m = WAT(); m.opacity = 0.42; m.depthWrite = false; K.pud = [];
  const add1 = (x, z, t0, dur, r, sx = 1, sz = 1) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), m); d.rotation.x = -PI / 2; d.position.set(x, 0.006 + K.pud.length * 0.0003, z); d.receiveShadow = true; g.add(d); K.pud.push({ d, t0, dur, r, sx, sz }); };
  add1(0, 0.7, -0.02, 0.6, 0.7, 1.3, 1.0); add1(0, 1.3, 0.2, 0.8, 0.8, 1.4, 1.1);
  for (let k = 0; k <= 12; k++) { const u = k / 12; add1(lerp(-0.4, -3.0, u), lerp(1.1, 1.8, u) + 0.12 * Math.sin(u * 7), 0.3 + 2.3 * u, 0.6, 0.42 + 0.14 * hash(k, 3), 1.3, 0.9); }   // the flood reaching the bench by ~2.6 s
  for (let k = 0; k < 9; k++) { const u = k / 8; add1(lerp(0.4, 2.4, u), lerp(1.2, 1.9, u), 0.4 + 2.0 * u, 0.7, 0.45 + 0.1 * hash(k, 4), 1.2, 0.9); }
  for (let k = 0; k < 8; k++) add1(-1.2 + hash(k, 5) * 2.6, 1.6 + hash(k, 6) * 1.6, 1.6 + 2.6 * hash(k, 7), 1.3, 0.6 + 0.5 * hash(k, 8), 1.3, 1.0);
  return g; }
function puddles(Th, on) { K.pud.forEach((p) => { const u = on ? ease((Th - p.t0) / p.dur) : 0; p.d.visible = u > 0.01; p.d.scale.set(p.r * p.sx * u, p.r * p.sz * u, 1); }); }
// ================= set =================
function buildSet(R) {
  const floorT = tex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e9f1ee' : '#2f8f88'; c.fillRect(i * 64, j * 64, 64, 64); } c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3.5, 3.5);
  const fl = add(R, new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.25, metalness: 0.05 }), 0, 0, 3); fl.rotation.x = -PI / 2; fl.castShadow = false;
  const tileT = tex(256, 256, (c, w, h) => { c.fillStyle = '#f6f7f5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9d3d2'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(6, 1.2);
  const tiles = new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.3 }), coral = mat(0xf08a6b, { roughness: 0.9 }), teal = mat(0x3fb0a6, { roughness: 0.9 });
  add(R, new THREE.PlaneGeometry(8, 1.2), tiles, 0, 0.6, -0.34); add(R, new THREE.PlaneGeometry(8, 1.7), coral, 0, 2.05, -0.34);
  add(R, new THREE.BoxGeometry(8, 0.06, 0.04), mat(0x2f8f88), 0, 1.2, -0.32);
  const rw = add(R, new THREE.PlaneGeometry(7, 2.9), teal, 3.6, 1.45, 3.1); rw.rotation.y = -PI / 2;
  const ceil = add(R, new THREE.PlaneGeometry(8, 7), mat(0xf4f4f0), 0, 2.9, 3); ceil.rotation.x = PI / 2; ceil.castShadow = false;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) add(R, new THREE.BoxGeometry(1.3, 0.03, 0.35), new THREE.MeshBasicMaterial({ color: 0xffffff }), -2 + i * 2, 2.88, 0.6 + j * 2.2);
  // left wall with a big shop window onto a sunny street
  const lw = add(R, new THREE.PlaneGeometry(7, 2.9), teal, -3.8, 1.45, 3.1); lw.rotation.y = PI / 2;
  const street = tex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fd0f5'); g.addColorStop(1, '#e6f5ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    ['#e8c39e', '#c97b5a', '#f1e3c8', '#9fb7c9', '#d9a5a5'].forEach((cl, k) => { c.fillStyle = cl; c.fillRect(k * 104, 40 + (k % 2) * 30, 100, h); c.fillStyle = 'rgba(40,60,80,0.55)'; for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) c.fillRect(k * 104 + 12 + q * 30, 70 + (k % 2) * 30 + r * 40, 18, 24); });
    c.fillStyle = '#7a7f86'; c.fillRect(0, 210, w, 46); c.fillStyle = '#4f9a52'; c.beginPath(); c.arc(390, 150, 50, 0, 6.28); c.fill(); c.fillStyle = '#6b4a2e'; c.fillRect(384, 190, 12, 30); });
  const win = add(R, new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshBasicMaterial({ map: street }), -3.79, 1.55, 2.0); win.rotation.y = PI / 2; win.castShadow = false;
  [0.2, 2.0, 3.8].forEach((z) => add(R, new THREE.BoxGeometry(0.08, 1.7, 0.08), mat(0x2a2f35), -3.76, 1.55, z)); [0.72, 2.38].forEach((y) => add(R, new THREE.BoxGeometry(0.08, 0.08, 3.7), mat(0x2a2f35), -3.76, y, 2.0));
  // machines
  K.W = [-2.1, -1.4, -0.7, 0, 0.7, 1.4].map((x, i) => buildWasher(R, x, 40 + i, x === 0)); K.H = K.W[3];
  // shelf with invented detergent boxes, a sign, a clock, posters
  add(R, new THREE.BoxGeometry(4.4, 0.04, 0.3), mat(0xd9dcdf), -0.35, 1.55, -0.18);
  for (let k = 0; k < 14; k++) { const cl = [0xf2b633, 0x2f6fb8, 0xd94a3a, 0x3f9b6c, 0xffffff, 0xe98fb0][k % 6]; add(R, rbox(0.14, 0.2 + 0.08 * hash(k, 1), 0.1, 0.015), mat(cl, { roughness: 0.6 }), -2.4 + k * 0.3, 1.67 + 0.04 * hash(k, 1), -0.18); }
  const sign = tex(512, 96, (c) => { c.fillStyle = '#123a4a'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#ffffff'; c.font = 'bold 52px "Space Grotesk"'; c.textAlign = 'center'; c.fillText('WASH · DRY · FOLD', 256, 66); });
  add(R, new THREE.PlaneGeometry(1.9, 0.36), new THREE.MeshBasicMaterial({ map: sign }), -0.4, 2.25, -0.33);
  K.clockT = tex(128, 128, () => {}); const ck = add(R, new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ map: K.clockT }), 1.0, 2.3, -0.33); add(R, new THREE.TorusGeometry(0.2, 0.02, 8, 32), mat(0x2a2f35), 1.0, 2.3, -0.33);
  [[2.7, 1.75, '#f2b633', '#d94a3a'], [-2.9, 1.95, '#6fd3ff', '#2f6fb8']].forEach(([x, y, a, b]) => { const p = tex(128, 180, (c) => { c.fillStyle = a; c.fillRect(0, 0, 128, 180); c.fillStyle = b; c.beginPath(); c.arc(64, 70, 40, 0, 6.28); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(16, 130, 96, 12); c.fillRect(16, 150, 70, 10); }); add(R, new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshBasicMaterial({ map: p }), x, y, -0.33); });
  // folding table with stacks of folded towels (right)
  add(R, rbox(1.3, 0.05, 0.7, 0.02), mat(0xd8cbb4, { roughness: 0.7 }), 2.55, 0.9, 0.9); [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(([a, b]) => add(R, new THREE.CylinderGeometry(0.025, 0.025, 0.88, 8), mat(0x6b6f75), 2.55 + a, 0.44, 0.9 + b));
  for (let s = 0; s < 3; s++) for (let k = 0; k < 3 + s; k++) add(R, rbox(0.32, 0.05, 0.24, 0.02), mat([0xe98fb0, 0x6fd3ff, 0xf4f4f0, 0xf2b633][(s + k) % 4], { roughness: 0.95 }), 2.15 + s * 0.38, 0.95 + k * 0.052, 0.85);
  // bench (left)
  add(R, rbox(0.45, 0.06, 1.7, 0.02), mat(0xb5854f, { roughness: 0.7 }), -3.3, 0.45, 1.8); [1.1, 2.5].forEach((z) => add(R, new THREE.BoxGeometry(0.4, 0.43, 0.05), mat(0x2a2f35), -3.3, 0.215, z));
  // a laundry basket on the floor by the hero machine
  K.bask = basket(R, 0xffffff); K.bask.position.set(-0.75, 0, 0.75);
}
function basket(par, col) { const g = new THREE.Group(); par.add(g); const m = mat(col, { roughness: 0.6 });
  add(g, new THREE.BoxGeometry(0.5, 0.02, 0.36), m, 0, 0.01, 0); [[0, 0.13, 0.18, 0.5, 0.26, 0.02], [0, 0.13, -0.18, 0.5, 0.26, 0.02], [0.25, 0.13, 0, 0.02, 0.26, 0.36], [-0.25, 0.13, 0, 0.02, 0.26, 0.36]].forEach(([x, y, z, a, b, c]) => add(g, new THREE.BoxGeometry(a, b, c), m, x, y, z));
  for (let k = 0; k < 5; k++) { const l = add(g, new THREE.SphereGeometry(0.11, 12, 8), mat([0x2f6fb8, 0xe98fb0, 0xf2f2ee, 0x3f9b6c, 0xf2b633][k], { roughness: 0.95 }), -0.15 + k * 0.075, 0.2 + 0.03 * hash(k, 2), (hash(k, 3) - 0.5) * 0.16); l.scale.set(1.0, 0.5, 0.9); }
  return g; }
// ================= setup =================
export function setup(L) {
  LL = L; L.sky('#cfe8f6', '#eef6fb', 40, 120); L.camera.far = 120; L.camera.near = 0.04; L.camera.updateProjectionMatrix();
  L.scene.add(new THREE.HemisphereLight(0xf4f8ff, 0x9aa7a4, 1.55));
  const key = new THREE.DirectionalLight(0xfff1dc, 2.0); key.position.set(-9, 7, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; L.scene.add(key); L.scene.add(key.target); key.target.position.set(0, 0, 1.5); L.sun = key;
  const fill = new THREE.PointLight(0xffffff, 9, 12, 1.4); fill.position.set(0.6, 2.6, 3.4); L.scene.add(fill);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildSet(R);
  K.wom = new Rider(R, 4011, { style: 2, skin: 0x7a4b30, top: 0xd9486a, bot: 0x2b3a55, hair: 0x111111, short: true, shoe: 0xf4f4f0 });
  K.man = new Rider(R, 4023, { style: 0, skin: 0xe8b894, top: 0x3f9b6c, bot: 0x6b5a44, hair: 0x8a3b1f, short: false, shoe: 0x2a2a2a });
  K.rdr = new Rider(R, 4037, { style: 3, skin: 0x5c3a26, top: 0x6a4fb0, bot: 0x3a3a3a, hair: 0xd8d8d8, short: false, shoe: 0x6b4426 });
  K.wlk = new Rider(R, 4049, { style: 1, skin: 0xf2c9a8, top: 0xf2b633, bot: 0x1f2a3a, hair: 0xc9a25e, short: true, shoe: 0xeeeeee });
  // the reader's magazine (two open pages in his right hand), the folder's shirt, the walker's basket
  const mg = new THREE.Group(); K.rdr.ar[1].h.add(mg); mg.position.set(-0.12, -0.09, 0.05); K.mag = mg;
  [-1, 1].forEach((d) => { const p = add(mg, new THREE.PlaneGeometry(0.2, 0.27), mat(d > 0 ? 0xf4efe2 : 0xe8f0f4, { side: THREE.DoubleSide, roughness: 0.9 }), d * 0.1, 0, 0); p.rotation.y = d * 0.35; });
  K.shirt = add(K.man.ar[0].h, rbox(0.3, 0.03, 0.22, 0.012), mat(0x6fd3ff, { roughness: 0.95 }), 0.14, -0.1, 0.06);
  K.wbask = basket(R, 0x6fd3ff); K.wbask.scale.setScalar(0.85);
  // flying laundry: [colour, w, h, stripe, launch, land, end point]
  K.cl = [[0xd9483a, 0.62, 0.38, '#f2f2ee', -0.04, 0.3, null], [0x2f6fb8, 0.42, 0.5, null, 0.0, 0.75, v3(-0.9, 0.02, 1.7)], [0xf4f4f0, 0.12, 0.3, null, 0.05, 0.55, v3(-0.35, 0.02, 1.35)],
    [0x34465e, 0.36, 0.62, null, 0.12, 0.9, v3(0.45, 0.02, 2.0)], [0xf2b633, 0.5, 0.34, null, 0.2, 1.05, v3(-1.7, 0.02, 1.4)], [0x3f9b6c, 0.4, 0.44, null, 0.3, 1.0, v3(1.3, 0.02, 1.5)], [0xe98fb0, 0.3, 0.3, null, 0.38, 0.95, v3(0.1, 0.02, 2.4)]]
    .map((a, i) => ({ o: cloth(R, a[0], a[1], a[2], a[3]), t0: a[4], t1: a[5], end: a[6], i }));
  buildPuddles(); K.spray = drops(700, 0.012); K.spl = drops(200, 0.013);
  K.gush = add(LL.scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.06, 0.12, 0.18, 0.24, 0.3].map((a) => v3(0, 0.32 - 0.1 * a - 4.9 * a * a, 0.36 + 1.8 * a))), 20, 0.05, 8), WAT()); K.gush.castShadow = false;
}
// ================= helpers =================
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
function burst(L, x, y, u, r = 90, col = '255,255,255') { if (u < 0 || u > 0.45) return; const c = L.ctx, k = 1 - u / 0.45, R = r * (0.6 + 0.8 * ease(u / 0.15)); c.save(); c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2, e = i % 2 ? 1 : 0.75; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
function place(r, x, z, yaw, y = 0) { r.r.position.set(x, y, z); r.r.rotation.set(0, yaw, 0); }
const yawTo = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
const FACE = v3(0.86, 1.69, 1.0);   // where the folder's face is at Th 0.3 (the towel's target)
function drawClock(T) { const c = K.clockT.image.getContext ? K.clockT.image.getContext('2d') : null; if (!c) return; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#2a2f35'; c.lineWidth = 4;
  for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; c.beginPath(); c.moveTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke(); }
  const s = T * (PI * 2 / 60); c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(-PI / 2 + 2.2) * 30, 64 + Math.sin(-PI / 2 + 2.2) * 30); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(-PI / 2 + 0.9 + T * 0.01) * 46, 64 + Math.sin(-PI / 2 + 0.9 + T * 0.01) * 46); c.stroke();
  c.strokeStyle = '#d9483a'; c.lineWidth = 2; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(-PI / 2 + s) * 52, 64 + Math.sin(-PI / 2 + s) * 52); c.stroke(); K.clockT.needsUpdate = true; }
// ================= the hook at hook-time Th (also used for the rewind and the slow-motion replay) =================
function hookAt(Th) {
  const H = K.H, op = Th < -0.08 ? 0 : 1.95 * ease((Th + 0.08) / 0.16) + 0.08 * Math.exp(-Math.max(0, Th - 0.08) * 6) * Math.sin(Math.max(0, Th - 0.08) * 30);
  H.door.rotation.y = -op; H.drum.rotation.z = -Th * (Th < 0.2 ? 14 : 14 * Math.exp(-(Th - 0.2) * 1.5)); H.water.visible = Th < 0.3; H.water.position.y = 0.33 - 0.08 * seg(Th, -0.05, 0.4);
  drawDisp(H.dt, 'spin', Th); H.g.position.x = 0.004 * Math.sin(Th * 90) * (Th < 0.2 ? 1 : 0); H.g.position.z = 0.003 * Math.sin(Th * 77);
  K.W.forEach((w, i) => { if (w !== H) w.drum.rotation.z = -(Th + 20) * w.spin + w.ph; });
  puddles(Th, true); K.gush.visible = Th > -0.02 && Th < 2.4; if (K.gush.visible) K.gush.scale.set(1, 1, 0.5 + 0.5 * seg(Th, -0.02, 0.2));
  setDrops(K.spray, sprayList(Th, 700));
  const legW = v3(-0.5, 0.35, 0.95), legM = v3(0.9, 0.3, 0.95);
  setDrops(K.spl, [...splashList(Th, legW, 0.12, 70, 0.9), ...splashList(Th, FACE.clone().add(v3(0.04, -0.05, 0.04)), 0.3, 70, 0.7), ...splashList(Th, v3(-2.95, 0.02, 1.75), 2.6, 50, 0.6)]);
  // laundry flying out
  K.cl.forEach((q) => { const o = q.o; if (Th < q.t0) { o.visible = false; return; } o.visible = true; const a = Th - q.t0;
    if (q.end === null) {   // the red towel: into his face at Th 0.3, then slides down him and drops at his feet
      const dt = 0.3 - q.t0, P0 = PORT.clone(), P1 = FACE.clone().add(v3(0.05, 0, 0.05)); const v = P1.clone().sub(P0).multiplyScalar(1 / dt); v.y += 4.9 * dt;
      if (Th <= 0.3) { o.position.set(P0.x + v.x * a, P0.y + v.y * a - 4.9 * a * a, P0.z + v.z * a); o.rotation.set(-0.3 + 2.5 * a, 0.9 + 1.5 * a, 0.6 * a); flap(o, Th, 1.4); }
      else { const u = seg(Th, 0.42, 1.25); o.position.set(lerp(P1.x, 0.75, u), lerp(P1.y, 0.03, u * u), lerp(P1.z, 1.12, u)); o.rotation.set(lerp(-0.3 + 0.65, -PI / 2, u), lerp(0.9 + 0.45, 0.5, u), 0.18); flap(o, Th, 0.6 * (1 - u) + 0.1); }
      return; }
    const dt = q.t1 - q.t0, P1 = q.end, P0 = PORT.clone().add(v3((hash(q.i, 1) - 0.5) * 0.2, (hash(q.i, 2) - 0.5) * 0.2, 0));
    if (a < dt) { const v = P1.clone().sub(P0).multiplyScalar(1 / dt); v.y += 4.9 * dt; o.position.set(P0.x + v.x * a, P0.y + v.y * a - 4.9 * a * a, P0.z + v.z * a); o.rotation.set(a * (5 + 3 * hash(q.i, 3)), a * (4 + 2 * hash(q.i, 4)), a * 3); flap(o, Th + q.i, 1.5); }
    else { o.position.copy(P1); o.position.y = 0.012 + 0.002 * q.i; o.rotation.set(-PI / 2, 0, hash(q.i, 5) * 3); flap(o, q.t1 + q.i, 0.12); } });
  // people
  const wr = seg(Th, 0.1, 0.32), wb = 0.45 * seg(Th, 0.1, 0.7);   // her: leaning to read the display, then splashed and jumps back
  place(K.wom, -0.55 - 0.45 * wb, 0.9 + 0.3 * wb, PI / 2 - 0.55 + 0.4 * wr); act(K.wom, { t: Th, lean: 0.05, react: wr * (1 - 0.35 * seg(Th, 2.0, 3.2)), hop: Math.sin(clamp((Th - 0.12) / 0.38) * PI) * 0.8, hold: wr < 0.5 ? [[-0.35 + 0.25 * Math.sin(Th * 5), 0.2, -1.3], null] : null, pitch: 0.05, look: 0.25 * (1 - wr), smile: 0.6 * (1 - wr), fear: wr });
  const mr = seg(Th, 0.3, 0.42), mb = 0.5 * seg(Th, 0.3, 1.0);   // the folder: towel in the face at 0.3, head snaps back, staggers
  place(K.man, 0.95 + 0.4 * mb, 0.95 + 0.25 * mb, -PI / 2 + 0.5 + 0.5 * mr); act(K.man, { t: Th + 3, hold: mr < 0.3 ? [[-0.55 + 0.15 * Math.sin(Th * 4), 0.2, -1.35], [-0.55 + 0.15 * Math.sin(Th * 4 + 1), 0.2, -1.35]] : null, smile: 0.5 * (1 - mr), react: mr * (1 - 0.3 * seg(Th, 1.5, 2.5)), pitch: -0.45 * mr * (1 - seg(Th, 0.6, 1.2)), lean: -0.25 * mr * (1 - seg(Th, 0.7, 1.4)), fear: Math.max(mr, 0.1) });
  K.shirt.visible = mr < 0.3;
  const rr = seg(Th, 2.45, 2.75);   // the reader: water reaches the bench at 2.6, he lifts his feet
  place(K.rdr, -3.12, 1.8, PI / 2, 0.47); K.rdr.ride({ t: Th + 6, look: -0.2 + 0.5 * seg(Th, 1.0, 1.6), fear: Math.max(rr, 0.4 * seg(Th, 1.0, 1.5)) });
  K.rdr.lg.forEach((l) => { l.h.rotation.x = -1.45 - 0.55 * rr; l.k.rotation.x = 1.35 - 1.0 * rr; });
  K.rdr.ar.forEach((a) => { a.s.rotation.set(-0.9 - 0.6 * rr, 0, a.d * 0.15); a.e.rotation.set(-1.1 + 0.3 * rr, 0, 0); });
  const ws = seg(Th, 1.6, 2.0);   // the walker with a basket: walking in, stops, backs off
  const wx = 3.0 - 0.9 * Math.min(Th + 0.5, 2.1) / 2.1 + 0.4 * seg(Th, 2.0, 4.0);
  place(K.wlk, wx, 2.2, yawTo(3, 2.2, 0, 1.2), 0); act(K.wlk, { t: Th + 9, walk: Th * 6.5, walkAmt: 1 - ws, react: 0.7 * seg(Th, 1.9, 2.2), hold: [[-0.85, 0.12, -0.75], [-0.85, 0.12, -0.75]], fear: ws });
  K.wbask.visible = true; { const h = new THREE.Vector3(); K.wlk.ar[0].h.getWorldPosition(h); K.wlk.r.updateMatrixWorld(true); K.wlk.ar[0].h.getWorldPosition(h); const h2 = new THREE.Vector3(); K.wlk.ar[1].h.getWorldPosition(h2); K.wbask.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - 0.2, (h.z + h2.z) / 2); K.wbask.rotation.y = K.wlk.r.rotation.y; }
  K.bask.position.set(-0.75, 0, 0.75); drawClock(Th);
}
// ================= telestrator ink (drawn over the 3D replay) =================
const INK = { c: '111,211,255', o: '255,138,61', r: '255,75,58', w: '255,255,255' };
function stroke(c, col, a, w, fn) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = a; c.strokeStyle = 'rgba(8,20,36,0.85)'; c.lineWidth = w + 6; fn(); c.stroke(); c.strokeStyle = `rgb(${col})`; c.lineWidth = w; fn(); c.stroke(); c.restore(); }
function inkCircle(L, x, y, rx, ry, u, col, a = 1) { if (u <= 0) return; const c = L.ctx; stroke(c, col, a, 8, () => { c.beginPath(); for (let k = 0; k <= 48 * u; k++) { const t = -1.2 + (k / 48) * PI * 2.15, wob = 1 + 0.04 * Math.sin(k * 0.9); const px = x + Math.cos(t) * rx * wob, py = y + Math.sin(t) * ry * wob; k ? c.lineTo(px, py) : c.moveTo(px, py); } }); }
function inkArrow(L, x1, y1, x2, y2, u, col, a = 1) { if (u <= 0) return; const c = L.ctx, x = lerp(x1, x2, u), y = lerp(y1, y2, u), g = Math.atan2(y2 - y1, x2 - x1);
  stroke(c, col, a, 8, () => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x) / 2 + 20, (y1 + y) / 2 - 20, x, y); if (u > 0.95) { c.moveTo(x, y); c.lineTo(x - 30 * Math.cos(g - 0.5), y - 30 * Math.sin(g - 0.5)); c.moveTo(x, y); c.lineTo(x - 30 * Math.cos(g + 0.5), y - 30 * Math.sin(g + 0.5)); } }); }
function inkLabel(L, s, x, y, u, col, size = 46) { if (u <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = clamp(u * 3); c.font = `800 ${size}px "JetBrains Mono"`; const w = c.measureText(s).width; const k = 1 + 0.25 * (1 - ease(clamp(u * 3))); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(8,20,36,0.86)'; c.fillRect(-w / 2 - 16, -size * 0.95, w + 32, size * 1.3); c.strokeStyle = `rgb(${col})`; c.lineWidth = 3; c.strokeRect(-w / 2 - 16, -size * 0.95, w + 32, size * 1.3); c.fillStyle = `rgb(${col})`; c.textAlign = 'center'; c.fillText(s, 0, 0); c.restore(); }
function spinArrows(L, x, y, r, T, a) { if (a <= 0) return; const c = L.ctx; for (let k = 0; k < 3; k++) { const s = T * 5 + (k / 3) * PI * 2; stroke(c, INK.c, a, 7, () => { c.beginPath(); c.arc(x, y, r, s, s + 1.3); }); const e = s + 1.3, hx = x + Math.cos(e) * r, hy = y + Math.sin(e) * r, g = e + PI / 2;
  stroke(c, INK.c, a, 7, () => { c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - 24 * Math.cos(g - 0.6), hy - 24 * Math.sin(g - 0.6)); c.moveTo(hx, hy); c.lineTo(hx - 24 * Math.cos(g + 0.6), hy - 24 * Math.sin(g + 0.6)); }); } }
function heat(L, x, y, r, a) { if (a <= 0) return; const c = L.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,120,40,${0.5 * a})`); g.addColorStop(0.6, `rgba(255,90,30,${0.22 * a})`); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function badge(L, T, s, col = INK.r) { const c = L.ctx; c.save(); c.font = '800 40px "JetBrains Mono"'; const w = c.measureText(s).width; c.fillStyle = 'rgba(8,20,36,0.8)'; c.fillRect(64, 190, w + 84, 66); c.fillStyle = `rgba(${col},${0.55 + 0.45 * Math.round((Math.sin(T * 6) + 1) / 2)})`; c.beginPath(); c.arc(100, 223, 13, 0, 6.28); c.fill(); c.fillStyle = '#ffffff'; c.fillText(s, 128, 237); c.restore(); }
function scan(L, a) { const c = L.ctx; c.save(); c.fillStyle = `rgba(30,60,110,${0.25 * a})`; c.fillRect(0, 0, 1080, 1920); c.fillStyle = `rgba(0,0,0,${0.22 * a})`; for (let y = 0; y < 1920; y += 6) c.fillRect(0, y, 1080, 2); for (let k = 0; k < 3; k++) { const y = (hash(k, Math.floor(LL._t * 30)) * 1920) | 0; c.fillStyle = `rgba(255,255,255,${0.18 * a})`; c.fillRect(0, y, 1080, 10 + k * 6); } c.restore(); }
// ================= the calm launderette after the wash (the wait, the click, the payoff) =================
function calmAt(T) {
  const H = K.H; K.cl.forEach((q) => (q.o.visible = false)); puddles(0, false); K.gush.visible = false; setDrops(K.spray, []); setDrops(K.spl, []); H.g.position.set(0, 0, 0); H.water.visible = false;
  K.W.forEach((w, i) => { if (w !== H) w.drum.rotation.z = -(T + 20) * w.spin + w.ph; }); H.drum.rotation.z = 0.4;
  const ck = T - 42.93, open = ck < 0 ? 0 : 0.1 * seg(ck, 0, 0.08) + 1.55 * seg(T, 43.7, 44.7);
  H.door.rotation.y = -open; drawDisp(H.dt, ck < 0 ? 'end' : 'open', T); drawClock(T);
  // her: waiting, fingers tapping on the top, then she opens the door and lifts the laundry out
  const reach = seg(T, 43.2, 43.7) * (1 - seg(T, 44.8, 45.4)), load = seg(T, 46.6, 47.2);
  const turn = seg(T, 47.0, 47.9), step = seg(T, 43.05, 43.6);   // waiting beside the machine (arms folded, glancing at the display), steps in on the click
  const yw = lerp(-0.45 + 0.35 * Math.max(0, Math.sin(T * 0.9)), PI + 0.15, step);
  place(K.wom, lerp(0.5, 0.5, step) + lerp(0, -0.6, turn), lerp(0.62, 0.86, step) + 0.25 * turn, lerp(yw, PI - 0.55, step) + (0.3 - PI + 0.55) * turn);
  const tap = 0.12 * Math.sin(T * 11) * (1 - seg(T, 42.9, 43.1));
  const fold = 1 - step; const hR = load > 0 ? [-0.85, 0.12, -0.75] : [lerp(lerp(-0.45, -0.55, step), -0.95, reach), lerp(lerp(0.55, 0.1, step), 0.05, reach), lerp(lerp(-1.75 + tap, -0.75, step), -0.4, reach)], hL = load > 0 ? [-0.85, 0.12, -0.75] : [lerp(-0.5, -0.1, step), lerp(0.55, 0.2, step), lerp(-1.7, -0.3, step)];
  act(K.wom, { t: T, lean: 0.08 + 0.15 * reach, hold: [hR, hL], pitch: 0.25 * (1 - turn) * step, look: (1 - step) * 0.5 * Math.max(0, Math.sin(T * 0.9)), smile: 0.35 * seg(T, 43.0, 43.5), fear: 0 });
  place(K.man, 2.55, 1.5, PI); act(K.man, { t: T + 3, hold: [[-0.9 + 0.25 * Math.sin(T * 2.2), 0.2, -1.2], [-0.9 + 0.25 * Math.sin(T * 2.2 + 1), 0.2, -1.2]], pitch: 0.35, smile: 0.3 }); K.shirt.visible = true;
  place(K.rdr, -3.12, 1.8, PI / 2, 0.47); K.rdr.ride({ t: T + 6, look: -0.25 + 0.1 * Math.sin(T * 0.5), smile: 0.25 }); K.rdr.ar.forEach((a) => { a.s.rotation.set(-0.9, 0, a.d * 0.15); a.e.rotation.set(-1.1, 0, 0); });
  place(K.wlk, 1.85, 1.75, -PI / 2 - 0.4); act(K.wlk, { t: T + 9, hold: [[-0.85, 0.12, -0.75], [-0.85, 0.12, -0.75]], smile: 0.3, look: 0.3 * Math.sin(T * 0.6) });
  { K.wlk.r.updateMatrixWorld(true); const h = new THREE.Vector3(), h2 = new THREE.Vector3(); K.wlk.ar[0].h.getWorldPosition(h); K.wlk.ar[1].h.getWorldPosition(h2); K.wbask.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - 0.2, (h.z + h2.z) / 2); K.wbask.rotation.y = K.wlk.r.rotation.y; }
  if (load > 0) { K.wom.r.updateMatrixWorld(true); const h = new THREE.Vector3(), h2 = new THREE.Vector3(); K.wom.ar[0].h.getWorldPosition(h); K.wom.ar[1].h.getWorldPosition(h2); K.bask.position.set((h.x + h2.x) / 2, (h.y + h2.y) / 2 - 0.2, (h.z + h2.z) / 2); K.bask.rotation.y = K.wom.r.rotation.y; }
  else { K.bask.position.set(-0.62, 0, 0.62); K.bask.rotation.y = 0; }
}
// ================= shots (global time T) =================
const DROP = 4 * BAR, RW1 = DROP + 0.63, CUT = 10 * BAR, DIP = 20 * BAR, DROP2 = 23 * BAR, QS = 55.4;
function hookCam(L, Th) {
  if (Th < 2.2) L.look(v3(0.15, 1.55, 5.4), v3(0.15, 1.05, 0.6), 48);                                                   // H1: her + the folder + the machine
  else if (Th < 4.4) { const u = (Th - 2.2) / 2.2; L.look(v3(-0.75 - 0.25 * u, 0.75, 4.4), v3(-3.0, 0.62, 1.75), 46); }    // H2: low, the flood racing to the bench
  else { const u = (Th - 4.4) / 2.5; L.look(v3(2.9 - 0.3 * u, 2.65, 4.6), v3(-0.55, 0.35, 0.8), 52); }                // H3: high wide, laundry everywhere
}
const RC = () => { LL.look(v3(0.42, 0.98, 1.75), v3(0.02, 0.6, 0.3), 42); };      // replay camera: the machine big, her at the left edge
function shot(L, T) {
  L._t = T; let ov = null;
  if (T < DROP) { const Th = T; hookAt(Th); hookCam(L, Th);
    ov = (L) => { const a = proj(FACE); burst(L, a[0], a[1], Th - 0.3, 120); const b = proj(v3(-0.5, 0.3, 0.95)); burst(L, b[0], b[1], Th - 0.12, 90, '160,220,255'); }; return ov; }
  if (T < RW1) { const u = (T - DROP) / (RW1 - DROP), Th = lerp(6.85, -0.8, ease(u)); hookAt(Th); hookCam(L, Th);
    ov = (L) => { scan(L, 1); badge(L, T, '\u25C0\u25C0 REWIND', INK.w); }; return ov; }
  if (T < CUT) {
    let Th, push = 0;
    if (T < 14.5) Th = lerp(-0.8, -0.12, (T - RW1) / (14.5 - RW1));
    else if (T < 16.3) Th = lerp(-0.12, 0.5, (T - 14.5) / 1.8);
    else if (T < 16.55) Th = lerp(0.5, -0.15, ease((T - 16.3) / 0.25));
    else { Th = -0.15 + 0.03 * (T - 16.55); push = ease((T - 16.55) / 1.6); }
    hookAt(Th); if (push > 0) L.look(v3(lerp(0.42, 0.62, push), lerp(0.98, 0.62, push), lerp(1.75, 1.05, push)), v3(lerp(0.02, 0.22, push), lerp(0.6, 0.45, push), 0.3), lerp(42, 36, push)); else RC();
    if (T >= 16.3 && T < 16.55) ov = (L) => { scan(L, 0.8); badge(L, T, '\u25C0\u25C0', INK.w); };
    else ov = (L) => {
      badge(L, T, T < 14.5 ? 'REPLAY' : T < 16.3 ? 'REPLAY  x0.1' : 'PAUSED', T >= 16.55 ? INK.c : INK.r);
      const C = proj(v3(0, 0.43, 0.36)), E = proj(v3(0.2, 0.43, 0.36)), r = Math.abs(E[0] - C[0]);
      if (T < 14.5) {
        inkCircle(L, C[0], C[1], r * 1.25, r * 1.25, seg(T, 9.15, 9.6), INK.c); spinArrows(L, C[0], C[1], r * 1.5, T, seg(T, 9.4, 9.8)); inkLabel(L, '1,600 RPM', C[0] - 40, C[1] - r * 1.95, seg(T, 10.2, 10.6), INK.c, 58);
        const W = proj(v3(0, 0.36, 0.38)); heat(L, C[0], C[1], r * 1.6, seg(T, 12.4, 13.0)); if (T > 12.3) { const c = L.ctx, u = seg(T, 12.3, 12.8); stroke(c, INK.c, 1, 7, () => { c.beginPath(); for (let k = 0; k <= 30 * u; k++) { const x = C[0] - r * 0.95 + (k / 30) * r * 1.9, y = W[1] + 8 * Math.sin(k * 0.8 + T * 6); k ? c.lineTo(x, y) : c.moveTo(x, y); } }); }
        inkLabel(L, 'HOT WATER', C[0], C[1] - r * 0.1, seg(T, 12.9, 13.3), INK.o, 56);
      } else if (T < 16.3) {
        inkLabel(L, 'IF IT OPENS...', 540, 330, seg(T, 14.6, 14.9), INK.r, 54);
        const tw = K.cl[0].o.position.clone(); if (K.cl[0].o.visible) { const P = proj(tw); inkCircle(L, P[0], P[1], 110, 80, seg(T, 15.0, 15.4), INK.r); }
      } else {
        const Lk = proj(v3(0.248, 0.43, 0.32)); heat(L, Lk[0], Lk[1], 170 * (0.85 + 0.15 * Math.sin(T * 9)), seg(T, 17.7, 18.1));
        inkCircle(L, Lk[0], Lk[1], 95, 120, seg(T, 16.7, 17.1), INK.c); inkLabel(L, 'DOOR LOCK', Lk[0] - 60, Lk[1] - 170, seg(T, 16.9, 17.2), INK.c, 50); inkLabel(L, 'HOT?!', Lk[0] - 40, Lk[1] + 200, seg(T, 17.75, 18.0), INK.o, 64);
      } };
    return ov; }
  if (T < DIP) { calmAt(T); RC(); return null; }   // (blueprint in render.py covers this)
  calmAt(T);
  if (T < DROP2) { const u = (T - DIP) / (DROP2 - DIP); L.look(v3(0.8 - 0.1 * u, 1.42, 3.5 - 0.15 * u), v3(0.2, 1.05, 0.4), 40); }          // W: over her shoulder, the display: END + lock, the clock behind
  else if (T < 44.8) { const u = (T - DROP2) / (44.8 - DROP2); L.look(v3(0.02 - 0.05 * u, 1.2, 1.75 - 0.1 * u), v3(0.02, 0.48, 0.3), 40); }               // P1: the door pops, she opens it
  else if (T < 52.3) { const u = (T - 44.8) / 7.5; L.look(v3(0.35 - 0.15 * u, 1.45, 4.5 - 0.25 * u), v3(0.0, 1.05, 0.8), 42); }                            // P2: calm, everyone at it
  else if (T < QS) { const u = (T - 52.3) / 3.1; L.look(v3(2.9 - 0.4 * u, 2.55, 4.8 - 0.3 * u), v3(-0.5, 0.6, 0.8), 50); }                       // P3: wide, calm launderette
  else L.look(v3(0.62, 0.95, 1.6), v3(0.02, 0.62, 0.3), 40);                                                                                       // Q: the open machine
  if (T >= DROP2 && T < 44.8) { const ck = T - 42.93; ov = (L) => { const a = proj(v3(0.248, 0.43, 0.32)); burst(L, a[0], a[1], ck, 80, '111,211,255'); }; }
  return ov;
}
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
