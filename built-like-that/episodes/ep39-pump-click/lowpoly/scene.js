// ep39 How does the petrol pump know your tank is full? — HYBRID #2 (owner 31 Dec: 3D story with detailed, always-moving people + blueprint cut-ins).
// This file renders ONLY the 3D shots (no captions): hook 0-6.85 s, payoff 41.9-49.3 s, question background 54.9-63 s.
// render.py (cairo) draws the blueprint cut-ins (myths busted, the hole, the level race, the diaphragm/latch) and captions/logo/question over these frames.
// Set: a petrol station at night (white canopy lights, wet tarmac, lit shop), invented FUEL fascia, no brands. People: ep38 Rider + a standing act() pose.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep39-pump-click/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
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
// ================= props =================
function wheel(par, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g);
  const ty = add(g, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 28), mat(0x1b1b1d, { roughness: 0.9 })); ty.rotation.x = PI / 2;
  const tw = add(g, new THREE.TorusGeometry(0.29, 0.035, 8, 28), mat(0x232325, { roughness: 0.9 }), 0, 0, Math.sign(z) * 0.11);
  const rim = add(g, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), mat(0xb9bec4, { roughness: 0.35, metalness: 0.2 }), 0, 0, Math.sign(z) * 0.115); rim.rotation.x = PI / 2;
  for (let k = 0; k < 5; k++) { const sp = add(g, new THREE.BoxGeometry(0.035, 0.17, 0.015), mat(0x8d939a, { roughness: 0.4, metalness: 0.2 }), 0, 0, Math.sign(z) * 0.127); sp.rotation.z = (k / 5) * PI * 2; sp.geometry.translate(0, 0.08, 0); }
  add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), mat(0x5a5f66), 0, 0, Math.sign(z) * 0.13).rotation.x = PI / 2; return g; }
function buildCar(par, col, x, z, yaw, o = {}) {   // hatchback, front +x local; o.flap opens the fuel flap on the left rear
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; par.add(g);
  const paint = mat(col, { roughness: 0.32, metalness: 0.15 }), dark = mat(0x16181c, { roughness: 0.5 }), glass = mat(0x1d2a38, { roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.88 }), trim = mat(0x2b2d31, { roughness: 0.6 });
  add(g, rbox(4.0, 0.6, 1.74, 0.14), paint, 0, 0.58, 0);
  add(g, rbox(4.06, 0.18, 1.78, 0.06), trim, 0, 0.34, 0);                                     // bumpers/sills band
  const prof = new THREE.Shape(); prof.moveTo(-1.86, 0); prof.lineTo(1.05, 0); prof.quadraticCurveTo(0.65, 0.5, 0.25, 0.58); prof.lineTo(-1.45, 0.6); prof.quadraticCurveTo(-1.85, 0.5, -1.92, 0.12); prof.lineTo(-1.86, 0);
  const cg = new THREE.ExtrudeGeometry(prof, { depth: 1.42, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }); cg.translate(0, 0, -0.71); add(g, cg, glass, 0, 0.86, 0);
  add(g, rbox(1.75, 0.06, 1.48, 0.03), paint, -0.6, 1.47, 0);                                   // roof
  [0.58, -0.55, -1.5].forEach((px, i) => [-1, 1].forEach((d) => { const p = add(g, new THREE.BoxGeometry(0.1, 0.58, 0.06), paint, px, 1.15, d * 0.72); p.rotation.z = i === 0 ? 0.75 : i === 2 ? -0.35 : 0; }));
  [-1, 1].forEach((d) => { add(g, new THREE.BoxGeometry(0.012, 0.5, 0.01), dark, 0.42, 0.6, d * 0.875); add(g, new THREE.BoxGeometry(0.012, 0.5, 0.01), dark, -0.62, 0.6, d * 0.875);
    add(g, new THREE.BoxGeometry(0.14, 0.025, 0.02), trim, 0.15, 0.78, d * 0.88); add(g, new THREE.BoxGeometry(0.14, 0.025, 0.02), trim, -0.9, 0.78, d * 0.88);
    const mi = add(g, rbox(0.12, 0.09, 0.16, 0.02), paint, 0.72, 0.97, d * 0.95); add(g, new THREE.BoxGeometry(0.01, 0.07, 0.12), mat(0x9fb6c8, { roughness: 0.1 }), 0.66, 0.97, d * 0.96);
    add(g, rbox(0.1, 0.14, 0.42, 0.03), mat(0xf4f1e6, { emissive: 0xbfb9a0, emissiveIntensity: 0.6 }), 1.98, 0.66, d * 0.58);   // headlights
    add(g, rbox(0.06, 0.16, 0.34, 0.03), mat(0xc0221c, { emissive: 0x7a0c08, emissiveIntensity: 0.9 }), -2.0, 0.72, d * 0.62); });  // tail lights
  add(g, rbox(0.06, 0.18, 0.9, 0.04), dark, 2.0, 0.45, 0);                                       // grille
  add(g, new THREE.BoxGeometry(0.02, 0.11, 0.5), mat(0xf2f2ee), 2.03, 0.33, 0); add(g, new THREE.BoxGeometry(0.02, 0.11, 0.5), mat(0xf2d23a), -2.03, 0.52, 0);   // plates (blank)
  [[1.3, 0.78], [1.3, -0.78], [-1.3, 0.78], [-1.3, -0.78]].forEach(([wx, wz]) => { wheel(g, wx, 0.32, wz); const a = add(g, new THREE.TorusGeometry(0.37, 0.05, 6, 20, PI), trim, wx, 0.36, wz * 1.13); });
  if (o.flap) { const f = new THREE.Group(); f.position.set(-1.25, 0.8, -0.875); g.add(f);
    add(f, new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), dark, 0, 0, -0.005).rotation.x = PI / 2;                       // filler neck hole
    add(f, new THREE.TorusGeometry(0.06, 0.012, 6, 16), mat(0x3a3d42), 0, 0, -0.012);
    const door = new THREE.Group(); door.position.set(0.1, 0, -0.01); f.add(door); door.rotation.y = -1.6; add(door, new THREE.CylinderGeometry(0.1, 0.1, 0.012, 20), paint, -0.1, 0, 0).rotation.x = PI / 2; }
  return g; }
function nozzleMesh(par, col) {   // handle + guard + spout, origin at the spout tip, spout along +z local
  const g = new THREE.Group(); par.add(g); const blk = mat(0x1a1b1e, { roughness: 0.55 }), c = mat(col, { roughness: 0.45 }), steel = mat(0xb8bdc2, { roughness: 0.3, metalness: 0.25 });
  const sp = add(g, new THREE.CylinderGeometry(0.014, 0.016, 0.24, 12), steel, 0, 0, -0.12); sp.rotation.x = PI / 2;
  const body = add(g, rbox(0.08, 0.11, 0.2, 0.025), c, 0, 0.03, -0.32); add(g, rbox(0.06, 0.05, 0.26, 0.02), blk, 0, 0.09, -0.48);   // body + grip
  const guard = add(g, new THREE.TorusGeometry(0.07, 0.01, 6, 16, PI), blk, 0, 0.01, -0.47); guard.rotation.set(0, PI / 2, PI);
  g.trig = add(g, new THREE.BoxGeometry(0.018, 0.012, 0.13), mat(0x9a9fa6, { metalness: 0.2, roughness: 0.4 }), 0, 0.02, -0.46);
  add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), blk, 0, 0.1, -0.64).rotation.x = PI / 2; return g; }
function hose(par, pts, r = 0.022) { const cu = new THREE.CatmullRomCurve3(pts); return add(par, new THREE.TubeGeometry(cu, 40, r, 8), mat(0x141518, { roughness: 0.7 })); }
let SCREENS = [];
function screenTex() { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.cv = cv; return t; }
function drawScreen(t, pounds, litres) { const c = t.cv.getContext('2d'); c.fillStyle = '#0b1a14'; c.fillRect(0, 0, 320, 240); c.fillStyle = '#7dffb0'; c.font = 'bold 24px "JetBrains Mono"'; c.fillText('TO PAY £', 18, 40); c.fillText('LITRES', 18, 150);
  c.font = 'bold 62px "JetBrains Mono"'; c.textAlign = 'right'; c.fillText(pounds.toFixed(2), 302, 104); c.font = 'bold 50px "JetBrains Mono"'; c.fillText(litres.toFixed(2), 302, 210); c.textAlign = 'left'; t.needsUpdate = true; }
function buildPump(par, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0.2, z); par.add(g); const body = mat(0xe9edf0, { roughness: 0.45 }), band = mat(0x13806f, { roughness: 0.5 }), dark = mat(0x22262b);
  add(g, rbox(0.9, 1.9, 0.52, 0.05), body, 0, 0.95, 0); add(g, rbox(0.94, 0.22, 0.56, 0.04), band, 0, 1.98, 0); add(g, rbox(0.94, 0.12, 0.56, 0.03), dark, 0, 0.06, 0);
  add(g, new THREE.BoxGeometry(0.92, 0.16, 0.54), mat(0xffffff, { emissive: 0xdff6f0, emissiveIntensity: 0.9 }), 0, 2.1, 0);
  const tx = screenTex(); drawScreen(tx, 0, 0); SCREENS.push(tx);
  [-1, 1].forEach((d) => { const sc = add(g, new THREE.PlaneGeometry(0.42, 0.315), new THREE.MeshBasicMaterial({ map: tx }), 0, 1.45, d * 0.265); if (d < 0) sc.rotation.y = PI;
    add(g, rbox(0.5, 0.4, 0.02, 0.02), dark, 0, 1.45, d * 0.255);
    add(g, rbox(0.3, 0.2, 0.03, 0.02), mat(0x30353b), 0.2, 1.05, d * 0.27);                                   // keypad / card reader
    for (let k = 0; k < 9; k++) add(g, new THREE.BoxGeometry(0.05, 0.035, 0.01), mat(0xd7dbe0), 0.13 + (k % 3) * 0.07, 1.0 + Math.floor(k / 3) * 0.05, d * 0.29);
    [-0.28, 0.0, 0.28].forEach((hx, j) => { add(g, rbox(0.14, 0.2, 0.08, 0.02), dark, hx, 0.75, d * 0.3); add(g, new THREE.BoxGeometry(0.12, 0.05, 0.01), mat([0x2e9a4a, 0x111111, 0xd8b23a][j], { emissive: [0x0c3a18, 0, 0x403410][j] }), hx, 0.92, d * 0.27); }); });
  return g; }
// ================= petrol =================
const PET = () => mat(0xd8a640, { roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.45, emissive: 0x3a2508, emissiveIntensity: 0.45 });
function drops(n, r = 0.016) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), PET(), n); m.frustumCulled = false; m.castShadow = false; m.count = n; LL.scene.add(m); return m; }
const _o = new THREE.Object3D();
function setDrops(m, list) { for (let i = 0; i < m.count; i++) { const p = list[i]; if (p) { _o.position.copy(p.p); _o.scale.setScalar(p.s ?? 1); } else { _o.position.set(0, -50, 0); _o.scale.setScalar(0.001); } _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); } m.instanceMatrix.needsUpdate = true; }
function pourList(T, M, out, n, t0) {   // overflow gushing out of the filler neck: ballistic droplets, looped
  const L = []; if (T < t0) return L;
  for (let i = 0; i < n; i++) { const per = 0.55, a = ((T - t0) + hash(i, 1) * per) % per; const v = out.clone().multiplyScalar(0.55 + 0.35 * hash(i, 2)); v.x += (hash(i, 3) - 0.5) * 0.35; v.y += 0.25 * hash(i, 4);
    const y = M.y + v.y * a - 4.9 * a * a; if (y < 0.01) continue; L.push({ p: v3(M.x + v.x * a, y, M.z + v.z * a), s: 0.7 + 0.8 * hash(i, 5) }); } return L; }
function splashList(T, P, ts, n, k = 1) { const L = []; const a = T - ts; if (a < 0 || a > 0.8) return L;
  for (let i = 0; i < n; i++) { const an = hash(i + ts * 10, 6) * PI * 2, sp = (0.6 + 1.6 * hash(i, 7)) * k, up = (1.2 + 1.8 * hash(i, 8)) * k; const y = up * a - 4.9 * a * a; if (y < 0) continue; L.push({ p: v3(P.x + Math.cos(an) * sp * a, 0.03 + y, P.z + Math.sin(an) * sp * a), s: 0.6 + 0.6 * hash(i, 9) }); } return L; }
// puddles: discs that grow from their start time; a "river" is a chain of discs
function buildPuddles() { const g = new THREE.Group(); LL.scene.add(g); const m = PET(); m.opacity = 0.34; m.color.set(0xb88a30); m.depthWrite = false; K.pud = [];
  const add1 = (x, z, t0, dur, r, sx = 1, sz = 1) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1, 40), m); d.rotation.x = -PI / 2; d.position.set(x, 0.006 + K.pud.length * 0.0004, z); d.receiveShadow = true; g.add(d); K.pud.push({ d, t0, dur, r, sx, sz }); };
  add1(-0.45, 1.25, 0.0, 1.0, 0.55, 1.2, 1.0); add1(-0.3, 0.95, 0.25, 0.9, 0.5);                                         // under the flap + his shoes
  for (let k = 0; k <= 12; k++) { const u = k / 12; add1(lerp(-0.7, -3.6, u), lerp(1.15, 1.0, u) + 0.12 * Math.sin(u * 7), 0.35 + 2.65 * u, 0.6, 0.38 + 0.12 * hash(k, 3), 1.3, 0.9); }   // the river to her feet by 3.0 s
  for (let k = 0; k < 10; k++) { const u = k / 9; add1(lerp(0.2, 3.2, u), lerp(1.0, 0.85, u), 1.0 + 2.6 * u, 0.8, 0.42 + 0.1 * hash(k, 4), 1.2, 0.9); }           // towards the coffee man
  for (let k = 0; k < 8; k++) add1(-0.5 + (hash(k, 5) - 0.5) * 4.5, 1.6 + hash(k, 6) * 2.2, 2.6 + 2.2 * hash(k, 7), 1.4, 0.7 + 0.5 * hash(k, 8), 1.3, 1.0);   // spreading under the car(s)
  return g; }
function puddles(T, on) { K.pud.forEach((p) => { const u = on ? ease((T - p.t0) / p.dur) : 0; p.d.visible = u > 0.01; p.d.scale.set(p.r * p.sx * u, p.r * p.sz * u, 1); }); }
// the sheet of petrol running down the car's side from the flap (scrolling streak texture)
function buildSheet() { const t = tex(64, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let k = 0; k < 18; k++) { const x = (k * 37) % w, a = 0.25 + 0.6 * ((k * 0.37) % 1); c.fillStyle = `rgba(255,220,140,${a})`; c.fillRect(x, (k * 53) % h, 3 + (k % 3), 60 + (k * 29) % 90); } c.fillStyle = 'rgba(214,164,60,0.55)'; c.fillRect(0, 0, w, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.05, metalness: 0.2, emissive: 0x3a2508, side: THREE.DoubleSide, depthWrite: false });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.62, 1, 1), m); LL.scene.add(s); s.position.set(-0.45, 0.5, 1.405); s.rotation.y = PI; K.sheet = s; K.sheetT = t; }
// ================= set =================
function buildSet(R) {
  const tar = tex(512, 512, (c, w, h) => { c.fillStyle = '#2b2e33'; c.fillRect(0, 0, w, h); for (let k = 0; k < 2600; k++) { const v = 30 + Math.floor(hash(k, 1) * 40); c.fillStyle = `rgb(${v},${v + 2},${v + 6})`; c.fillRect(hash(k, 2) * w, hash(k, 3) * h, 2, 2); } });
  tar.wrapS = tar.wrapT = THREE.RepeatWrapping; tar.repeat.set(16, 16);
  const gnd = add(R, new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: tar, roughness: 0.38, metalness: 0.08 })); gnd.rotation.x = -PI / 2; gnd.castShadow = false;
  const paintW = mat(0xe8e8e2, { roughness: 0.6 }), yel = mat(0xf2c230, { roughness: 0.6 });
  [-7.6, -2.6, 2.6, 7.6].forEach((x) => [3.35, -3.35].forEach((z) => { const l = add(R, new THREE.BoxGeometry(0.12, 0.004, 1.6), paintW, x, 0.003, z); l.castShadow = false; }));
  // islands (kerb with yellow/black nose) + pumps
  K.pumps = [];
  [-5.2, 0.0].forEach((ix) => { const k = add(R, rbox(3.6, 0.2, 0.9, 0.05), mat(0xb7b9b6, { roughness: 0.8 }), ix, 0.1, 0); [-1, 1].forEach((d) => { for (let s = 0; s < 3; s++) add(R, new THREE.BoxGeometry(0.12, 0.21, 0.92), s % 2 ? mat(0x1c1c1c) : yel, ix + d * (1.75 - s * 0.12), 0.1, 0); });
    K.pumps.push(buildPump(R, ix, 0)); add(R, new THREE.CylinderGeometry(0.06, 0.06, 1.0, 12), yel, ix + 1.55, 0.7, 0.3); add(R, new THREE.CylinderGeometry(0.06, 0.06, 1.0, 12), yel, ix - 1.55, 0.7, -0.3); });
  // canopy: slab, fascia with an invented FUEL band, light panels underneath, columns
  const can = add(R, new THREE.BoxGeometry(20, 0.5, 13), mat(0xf4f5f6, { roughness: 0.7 }), -1.5, 5.3, 0.5); can.castShadow = false;
  const fas = add(R, new THREE.BoxGeometry(20.2, 0.9, 13.2), mat(0x13806f, { roughness: 0.5 }), -1.5, 5.85, 0.5); fas.castShadow = false;
  const strip = add(R, new THREE.BoxGeometry(20.25, 0.14, 13.25), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }), -1.5, 5.45, 0.5); strip.castShadow = false;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const p = add(R, new THREE.BoxGeometry(1.6, 0.04, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff }), -8.5 + i * 4.6, 5.03, -3.6 + j * 4.0); p.castShadow = false; }
  [-7.6, 4.6].forEach((x) => { add(R, rbox(0.45, 5.0, 0.45, 0.05), mat(0xdfe2e4), x, 2.6, 0); });
  // shop behind: lit glass front with shelves
  const shelfT = tex(512, 160, (c, w, h) => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) { c.fillStyle = '#b9b2a2'; c.fillRect(0, 30 + r * 34, w, 4); for (let k = 0; k < 60; k++) { c.fillStyle = ['#d9483a', '#2f6fb8', '#f2b633', '#3f9b6c', '#ffffff', '#6a4fb0'][(k * 7 + r) % 6]; c.fillRect(k * 8.5 + 2, 12 + r * 34, 6, 18); } } });
  const shop = add(R, new THREE.BoxGeometry(16, 3.6, 6), mat(0xd9dcdf, { roughness: 0.8 }), -2, 1.8, -13); add(R, new THREE.PlaneGeometry(13, 2.2), new THREE.MeshBasicMaterial({ map: shelfT }), -2, 1.45, -9.98);
  add(R, new THREE.BoxGeometry(16.2, 0.6, 6.2), mat(0x13806f), -2, 3.9, -13);
  for (let k = 0; k < 6; k++) add(R, new THREE.BoxGeometry(0.08, 2.3, 0.08), mat(0x3a3f45), -8.4 + k * 2.6, 1.45, -9.95);
  // night background: distant lit buildings, street lamps, a hedge line
  for (let k = 0; k < 22; k++) { const bx = -40 + k * 3.9, bh = 4 + 9 * hash(k, 1); const b = add(R, new THREE.BoxGeometry(3.4, bh, 3), mat(0x1a2230, { roughness: 0.9 }), bx, bh / 2, -30 - 6 * hash(k, 2)); b.castShadow = false;
    for (let w = 0; w < 6; w++) if (hash(k, w + 10) < 0.45) add(R, new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ color: 0xffd98a }), bx - 1 + (w % 3) * 1.0, 1.5 + Math.floor(w / 3) * 2.2 + 3 * hash(k, w), -28.45 - 6 * hash(k, 2) + 0.0); }
  for (let k = 0; k < 5; k++) { add(R, new THREE.CylinderGeometry(0.07, 0.09, 6, 8), mat(0x30343a), 14 + k * 7, 3, 9 - k * 1.5); add(R, new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffc46b }), 14 + k * 7, 6.1, 9 - k * 1.5); }
  for (let k = 0; k < 30; k++) { const h = add(R, new THREE.SphereGeometry(1.2, 10, 8), mat(0x16241a, { roughness: 1 }), -30 + k * 2.2, 0.8, 16 + hash(k, 3)); h.scale.y = 0.8; }
}
// ================= setup =================
export function setup(L) {
  LL = L; L.sky('#050a16', '#1b2840', 30, 120); L.camera.far = 300; L.camera.near = 0.05; L.camera.updateProjectionMatrix();
  L.scene.add(new THREE.HemisphereLight(0xb6c4dc, 0x3a3530, 1.15));
  const key = new THREE.DirectionalLight(0xf4f8ff, 2.3); key.position.set(3, 30, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 5, far: 60 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; L.scene.add(key); L.scene.add(key.target); L.sun = key;
  const warm = new THREE.PointLight(0xffd39a, 18, 18, 1.6); warm.position.set(-2, 2.5, -8.5); L.scene.add(warm);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildSet(R);
  K.carA = buildCar(R, 0x2c5f9e, 0.8, 2.3, 0, { flap: true }); K.carB = buildCar(R, 0xb8372d, -5.6, 2.3, 0); K.carC = buildCar(R, 0xe8e6df, -5.0, -2.35, PI);
  // the nozzle in car A's filler neck, its hose up to the pump
  K.noz = nozzleMesh(R, 0x2e9a4a); K.noz.scale.setScalar(0.62); K.nozHome = { p: v3(-0.45, 0.8, 1.38), r: [0.55, 0, 0] };
  K.noz.position.copy(K.nozHome.p); K.noz.rotation.set(...K.nozHome.r);
  K.hoseA = hose(R, [v3(0.28, 0.95, 0.3), v3(0.3, 0.35, 0.65), v3(0.0, 0.22, 0.95), v3(-0.38, 0.7, 1.02), v3(-0.45, 0.96, 1.05)]);
  K.nozB = nozzleMesh(R, 0x111111); K.nozB.scale.setScalar(0.62); K.nozB.position.set(-5.32, 0.68, -0.32); K.nozB.rotation.set(-1.25, PI, 0);
  // people: driver (phone), woman at the next car, a man walking out of the shop with a coffee. Varied on purpose.
  K.drv = new Rider(R, 3911, { style: 0, skin: 0xa86f4c, top: 0x2f6fb8, bot: 0x2b3a55, hair: 0x1a1410, short: false, shoe: 0xf4f4f0 });
  K.wom = new Rider(R, 3927, { style: 1, skin: 0xf2c9a8, top: 0xd98a2b, bot: 0x3a3a3a, hair: 0x6b4426, short: false, shoe: 0x2a2a2a });
  K.cof = new Rider(R, 3949, { style: 3, skin: 0x5c3a26, top: 0x3f9b6c, bot: 0x4a4f58, hair: 0x111111, short: true, shoe: 0xeeeeee });
  K.phone = box(K.drv.ar[0].h, 0.072, 0.145, 0.011, mat(0x1d2128, { roughness: 0.3 }), 0, -0.1, 0.035); K.phone.rotation.x = -1.1; add(K.phone, new THREE.PlaneGeometry(0.062, 0.128), mat(0x6fd3ff, { emissive: 0x3a8ab0 }), 0, 0, 0.007);
  const cup = new THREE.Group(); K.cof.ar[1].h.add(cup); cup.position.set(0, -0.11, 0.045); add(cup, new THREE.CylinderGeometry(0.042, 0.032, 0.13, 16), mat(0xf4f1ea)); add(cup, new THREE.CylinderGeometry(0.045, 0.045, 0.018, 16), mat(0x5a3a24), 0, 0.07, 0); add(cup, new THREE.CylinderGeometry(0.0435, 0.0435, 0.04, 16), mat(0x8a5a36), 0, -0.01, 0);
  K.cup = cup; buildPuddles(); buildSheet(); K.pour = drops(600, 0.008); K.stream = add(LL.scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.08, 0.16, 0.24, 0.32, 0.4].map((a) => v3(-0.45 + 0.04 * a, 0.8 - 0.2 * a - 4.9 * a * a, 1.33 - 0.7 * a))), 20, 0.02, 8), PET()); K.stream.castShadow = false; K.spl = drops(160, 0.014);
}
// ================= helpers =================
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
function burst(L, x, y, u, r = 90, col = '255,190,90') { if (u < 0 || u > 0.45) return; const c = L.ctx, k = 1 - u / 0.45, R = r * (0.6 + 0.8 * ease(u / 0.15)); c.save(); c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.2, e = i % 2 ? 1 : 0.75; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.45, y + Math.sin(a) * R * 0.45); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
function place(r, x, z, yaw) { r.r.position.set(x, 0, z); r.r.rotation.set(0, yaw, 0); }
const yawTo = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
const PHONE = [[-0.42, -0.38, -1.45], null];
function people(T, mode) {
  // driver
  if (mode === 'hook') { const re = seg(T, 0.3, 0.62); const back = 0.55 * seg(T, 0.3, 0.9) + 0.25 * seg(T, 2.6, 4.2);
    place(K.drv, -0.02 + 0.3 * back, 0.9 - 0.3 * back, yawTo(-0.02, 0.9, -3.2, 0.5) + 0.3 * re); act(K.drv, { t: T, phone: 1 - re, react: re * (1 - 0.3 * seg(T, 2.0, 3.0)), hop: Math.sin(clamp((T - 0.32) / 0.35) * PI) * 0.9, hold: re < 0.5 ? PHONE : null, pitch: 0.35 * re, fear: re }); K.phone.visible = true;
    // woman: waiting at her car, looking at her pump; the river reaches her at 3.05 s
    const wr = seg(T, 3.05, 3.35), wb = 0.7 * seg(T, 3.05, 3.9);
    place(K.wom, -3.55 - 0.6 * wb, 1.05 - wb * 0.3, yawTo(-3.55, 1.05, -5.2, -0.2) + 1.9 * seg(T, 2.2, 3.0)); act(K.wom, { t: T + 5, react: wr, hop: Math.sin(clamp((T - 3.05) / 0.4) * PI), look: 0, pitch: 0.3 * seg(T, 2.5, 3.0), fear: Math.max(wr, 0.5 * seg(T, 2.3, 2.9)) });
    // coffee man: walking towards the pumps, stops and backs off as it spreads
    const st = seg(T, 3.6, 4.1), cx = 4.6 - 1.25 * Math.min(T, 3.6) - 0.3 * st + 0.6 * seg(T, 4.1, 6.5);
    place(K.cof, cx, 1.0, -PI / 2 + 0.4 * st); act(K.cof, { t: T + 9, walk: T * 6.2, walkAmt: 1 - st, react: 0.85 * st * (1 - 0.4 * seg(T, 4.6, 5.5)), hold: [null, [-0.6, 0.05, -1.45]], pitch: 0.4 * st, fear: st });
  } else {   // calm: everything dry
    const lookN = mode === 'click' ? seg(T, 42.0, 42.6) : 1;
    place(K.drv, -0.02, 0.85, lerp(yawTo(-0.02, 0.85, -3.2, 0.5), yawTo(-0.02, 0.85, -0.6, 1.4), lookN)); act(K.drv, { t: T, phone: 1 - lookN, hold: lookN < 0.5 ? PHONE : null, look: 0, pitch: 0.4 * lookN, smile: mode === 'click' ? seg(T, 43.15, 43.5) : 1 });
    K.phone.visible = lookN < 0.5;
    place(K.wom, -3.9, 0.9, yawTo(-3.9, 0.9, -1.0, 1.2)); act(K.wom, { t: T + 5, look: 0.1, smile: 0.8 });
    const cx = 5.2 - 1.2 * ((T - 41.9) % 12); place(K.cof, cx, 3.95, -PI / 2); act(K.cof, { t: T + 9, walk: T * 6.2, hold: [null, [-0.6, 0.05, -1.45]], smile: 0.4 });
  }
}
// ================= shots (global time T) =================
function shot(L, T) {
  let ov = null; K.stream.visible = false; K.drv.r.visible = true; setDrops(K.pour, []); setDrops(K.spl, []); puddles(T, false); K.sheet.visible = false;
  K.noz.position.copy(K.nozHome.p); K.noz.rotation.set(...K.nozHome.r); K.noz.trig.rotation.x = 0;
  if (T < 7.2) {
    people(T, 'hook'); puddles(T, true); K.sheet.visible = true; K.sheetT.offset.y = T * 2.2;
    const M = v3(-0.45, 0.8, 1.33); setDrops(K.pour, pourList(T, M, v3(0.1, -0.2, -1), 600, -0.6)); K.stream.visible = true; drawScreen(SCREENS[1], 52.4 + 7.3 * T, (52.4 + 7.3 * T) / 1.42);
    const shoe = v3(-0.18, 0, 1.0), her = v3(-3.55, 0, 1.05);
    setDrops(K.spl, [...splashList(T, shoe, 0.3, 80, 1.0), ...splashList(T, her, 3.05, 80, 0.9)]);
    if (T < 2.4) { L.look(v3(-3.1, 1.15, 0.62), v3(-0.25, 0.72, 1.12), 46); }                                       // H1: close: overflow, splash on his shoes at 0.3 s
    else if (T < 4.65) { const u = (T - 2.4) / 2.25; L.look(v3(-8.6 + 0.4 * u, 0.62, 0.95), v3(-2.6, 0.75, 1.1), 44); }   // H2: low, the river racing to her feet (3.05 s)
    else { const u = (T - 4.65) / 2.2; L.look(v3(-6.8 + 0.8 * u, 4.4, -3.0 + 0.4 * u), v3(-1.0, 0.0, 1.4), 50); }        // H3: high wide from the canopy, everyone backing off
    ov = (L) => { const a = proj(shoe.clone().add(v3(0, 0.1, 0))); burst(L, a[0], a[1], T - 0.3, 110); const b = proj(her.clone().add(v3(0, 0.1, 0))); burst(L, b[0], b[1], T - 3.05, 90); };
  } else if (T < 45.2) {   // P1: calm, dry; he looks up from his phone at the nozzle; it clicks off at 43.0 (the hold-open clip drops)
    people(T, 'click'); const ck = T - 43.0; { const p = Math.min(40, 36.2 + 3.8 * clamp((T - 41.9) / 1.1)); drawScreen(SCREENS[1], p, p / 1.42); }
    if (ck > 0) { K.noz.rotation.x = K.nozHome.r[0] + 0.05 * Math.exp(-ck * 9) * Math.sin(ck * 40); K.noz.trig.rotation.x = 0.25 * seg(ck, 0, 0.06); }
    L.look(v3(-2.6, 1.3, 0.55), v3(-0.3, 0.95, 1.1), 42);
    ov = (L) => { const a = proj(K.nozHome.p.clone().add(v3(0, 0.12, -0.35))); burst(L, a[0], a[1], ck, 70, '111,211,255'); };
  } else if (T < 54.9) {   // P2: wide, calm forecourt (logo lands over this in render.py)
    people(T, 'calm'); drawScreen(SCREENS[1], 40, 40 / 1.42); const u = (T - 45.2) / 4.1; L.look(v3(-7.5 + 0.9 * u, 2.2, 7.4), v3(-1.6, 1.0, 0.8), 48);
  } else {                 // Q: the pump display creeping up after the click (squeezing in a bit more)
    people(T, 'calm'); const q = T - 56.2; const p = 40 + (q > 0 ? Math.min(0.07, Math.floor(q / 0.55 + 1) * 0.01) : 0);
    drawScreen(SCREENS[1], p, p / 1.42); K.drv.r.visible = false;
    L.look(v3(0.02, 1.66, 1.9), v3(0.0, 1.62, 0.27), 30);
  }
  return ov;
}
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
