// beat.js — kit for the music-hook format (owner approved 2026-12-27). Reference build: episodes/sample-beat/lowpoly/scene.js.
//   import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
//   const VO = await loadBeat('/episodes/epNN-slug/voice/vo.json');        // VO.bar, VO.bars, VO.keys -> CONFIG.order (lead 0, tail 0)
//   one scene per bar (b00, b01, ...); in each overlay: shade(L); caps(L, VO, barIndex * VO.bar + t);
// caps() pops each word as he says it, one short line at a time, auto-fits the width (900 px, x 90-990, since ep30: 940 reached x 1010, into the Shorts buttons), and KEEPS THE QUESTION UP TO THE LAST FRAME. Never draw the
// logo stamp, a pill or a fade over the question. Captions sit at y 1430: keep people and action above y ~1350.
// Fig(parent, seed): smooth toy-like person (no close-ups of the face). pose('run'|'walk'|'look'|'type'|'slide', phase, opts). Feet at y 0, faces +z.
import { THREE, v3, clamp, lerp } from '/engine/lowpoly/lib.js';
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
export async function loadBeat(url) { const ff = new FontFace('Anton', 'url(/fonts/Anton-Regular.ttf)'); await ff.load(); document.fonts.add(ff); const v = await (await fetch(url)).json(); v.keys = Array.from({ length: v.bars }, (_, i) => 'b' + String(i).padStart(2, '0')); return v; }
const CO = { r: '#ff4b3a', y: '#ffd23f', g: '#5fe08a', o: '#ff8a3d', c: '#6fd3ff', w: '#ffffff' };
function capLine(L, s, t, o) {
  const c = L.ctx, size = o.size ?? 104, y0 = o.y ?? 1290, step = o.step ?? 0.1125, t0 = o.t0 ?? 0, lh = size * 1.2; let n = 0;
  const lines = s.split('|').map((ln) => ln.trim().split(/\s+/).map((w) => { const m = w.match(/^([rygocw]):(.+)$/); return { w: (m ? m[2] : w).replace(/_/g, ' '), col: CO[m ? m[1] : 'w'], big: !!m && o.pump }; }));
  lines.forEach((ln, li) => {
    c.font = `${size}px Anton`; const sp = size * 0.26, ws = ln.map((q) => c.measureText(q.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
    let x = 540 - tw / 2; const y = y0 + li * lh;
    ln.forEach((q, i) => { const u = t - o.w[n]; n++; if (u >= 0) {
      const k = 1 + 0.28 * Math.pow(1 - clamp(u / 0.13), 2); c.save(); c.globalAlpha = clamp(u / 0.05 + 0.3); c.translate(x + ws[i] / 2, y - size * 0.36 + 16 * (1 - clamp(u / 0.13))); c.scale(k, k);
      c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = size * 0.17; c.strokeStyle = 'rgba(6,10,16,0.95)'; c.strokeText(q.w, 0, size * 0.36); c.fillStyle = q.col; c.fillText(q.w, 0, size * 0.36); c.restore(); }
      x += ws[i] + sp; });
  });
}
export function huge(L, s, y, size, col, t, t0 = 0) { const u = t - t0; if (u < 0) return; const c = L.ctx, k = 1 + 0.5 * Math.pow(1 - clamp(u / 0.16), 2), p = 1 + 0.035 * Math.exp(-((u % 0.45) / 0.1)); c.save(); c.translate(540, y); c.scale(k * p, k * p); c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.11; c.strokeStyle = 'rgba(6,10,16,0.95)'; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
export function shade(L, a = 0.6) { const c = L.ctx, g = c.createLinearGradient(0, 1050, 0, 1920); g.addColorStop(0, 'rgba(6,10,16,0)'); g.addColorStop(0.45, `rgba(6,10,16,${a})`); g.addColorStop(1, `rgba(6,10,16,${a})`); c.fillStyle = g; c.fillRect(0, 1050, 1080, 870); }
export function flash(L, t, a = 0.5, col = '255,255,255') { const q = a * (1 - clamp(t / 0.16)); if (q > 0) { L.ctx.fillStyle = `rgba(${col},${q})`; L.ctx.fillRect(0, 0, 1080, 1920); } }

export function caps(L, V, T, y = 1430) { const A = V.lines; for (let i = 0; i < A.length; i++) { const v = A[i], nx = A[i + 1]; let end = Math.min(nx ? nx.t0 - 0.05 : 1e9, v.t1 + 0.55); if (v.q) end = 1e9;
    if (T < v.t0 - 0.05 || T >= end) continue; const fit = (cap) => { const c = L.ctx, p = cap.replace(/(^|\s)[rygocw]:/g, '$1').replace(/_/g, ' ').split(' '); c.font = '104px Anton'; return Math.min(104, 104 * 900 / (p.reduce((q, w) => q + c.measureText(w).width, 0) + 27 * (p.length - 1))); };
    if (v.q) { const Q = A.filter((x) => x.q), sz = Math.min(...Q.map((x) => fit(x.cap))) * 1.0; Q.forEach((x, j) => { if (T >= x.t0 - 0.05) capLine(L, x.cap, T, { w: x.w, size: sz, y: y - 60 + (j - (Q.length - 1) / 2) * 135 }); }); return; }
    capLine(L, v.cap, T, { w: v.w, size: fit(v.cap), y }); return; } }
const sm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, metalness: 0.02, ...o });
const SK = [0xf1c9a8, 0xe0ab84, 0xc68a5e, 0x9a6442, 0x6d4430], HA = [0x2a1d16, 0x15120f, 0x6a4526, 0xb98a4a, 0x8a8a8a, 0x8f3f24], TP = [0xe8553d, 0x2f7fc1, 0xf2b633, 0x3f9b6c, 0xf3efe6, 0x7b56a8, 0x26425f, 0xe98aa0], BT = [0x26324a, 0x3a3f49, 0x6d5a45, 0x1f2530];
function cap(par, r, len, m, y = 0) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, -len / 2, 0); const o = new THREE.Mesh(g, m); o.position.y = y; o.castShadow = true; par.add(o); return o; }
export class Fig {
  constructor(par, i) {
    const q = (a, k) => a[Math.floor(hash(i + 3, k) * a.length) % a.length]; const skin = sm(q(SK, 1)), top = sm(q(TP, 2)), bot = sm(q(BT, 3)), hair = sm(q(HA, 4), { roughness: 0.8 }), shoe = sm(0x1c1c20), fem = hash(i, 5) < 0.5;
    this.r = new THREE.Group(); par.add(this.r); this.b = new THREE.Group(); this.r.add(this.b); this.b.scale.setScalar(0.94 + 0.12 * hash(i, 6));
    const pr = [[0.001, 0], [0.13, 0.01], [0.15, 0.08], [fem ? 0.125 : 0.145, 0.24], [0.175, 0.42], [0.17, 0.5], [0.1, 0.57], [0.05, 0.6], [0.001, 0.6]].map((a) => new THREE.Vector2(a[0], a[1]));
    this.sp = new THREE.Group(); this.sp.position.y = 0.84; this.b.add(this.sp); const tor = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(24), 20), top); tor.scale.z = 0.72; tor.castShadow = true; this.sp.add(tor);
    if (false) { const g = new THREE.CylinderGeometry(0.14, 0.25, 0.42, 20, 1, true); g.translate(0, -0.17, 0); const k = new THREE.Mesh(g, sm(q(TP, 2), { side: THREE.DoubleSide })); k.scale.z = 0.8; this.sp.add(k); }
    this.hd = new THREE.Group(); this.hd.position.y = 0.6; this.sp.add(this.hd); const nk = cap(this.hd, 0.05, 0.06, skin, 0.06);
    const he = new THREE.Mesh(new THREE.SphereGeometry(0.128, 24, 18), skin); he.scale.set(0.92, 1.1, 0.98); he.position.y = 0.17; he.castShadow = true; this.hd.add(he);
    const hr = new THREE.Mesh(new THREE.SphereGeometry(0.139, 24, 16, 0, 7, 0, 1.55), hair); hr.scale.set(0.95, 1.08, 1.02); hr.position.set(0, 0.185, -0.014); hr.rotation.x = -0.28; hr.castShadow = true; this.hd.add(hr);
    if (fem) { const hb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), hair); hb.scale.set(1.02, 1.25, 0.62); hb.position.set(0, 0.11, -0.075); this.hd.add(hb); if (hash(i, 8) < 0.4) { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), hair); bn.position.set(0, 0.32, -0.07); this.hd.add(bn); } }
    const dk = sm(0x1a1a1e, { roughness: 0.3 }); this.eye = [-1, 1].map((d) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0165, 10, 8), dk); e.position.set(d * 0.045, 0.175, 0.119); e.scale.set(1, 1.3, 0.5); this.hd.add(e); return e; });
    // (ep31, owner: "add way more detail to the people") eye whites, brows, nose, ears; expr(k) 0 calm .. 1 shock
    const wh = sm(0xfbfbf8, { roughness: 0.35 }); [-1, 1].forEach((d) => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.025, 14, 10), wh); w.position.set(d * 0.045, 0.176, 0.111); w.scale.set(1, 1.2, 0.42); this.hd.add(w); });
    const brc = sm(q(HA, 4), { roughness: 0.8 }); this.brow = [-1, 1].map((d) => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 4, 8), brc); b.rotation.z = Math.PI / 2 + d * 0.12; b.position.set(d * 0.046, 0.214, 0.122); this.hd.add(b); return b; });
    const no = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), skin); no.position.set(0, 0.145, 0.128); no.scale.set(0.85, 1.05, 0.9); this.hd.add(no);
    [-1, 1].forEach((d) => { const ea = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), skin); ea.position.set(d * 0.118, 0.165, 0.0); ea.scale.set(0.45, 1, 0.75); this.hd.add(ea); });
    this.mo = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), sm(0x5a1f1f)); this.mo.position.set(0, 0.108, 0.116); this.mo.scale.set(1, 1.2, 0.4); this.hd.add(this.mo);
    this.lg = [-1, 1].map((d) => { const h = new THREE.Group(); h.position.set(d * 0.075, 0.86, 0); this.b.add(h); cap(h, 0.07, 0.34, bot); const k = new THREE.Group(); k.position.y = -0.4; h.add(k); cap(k, 0.056, 0.32, bot); const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), shoe); f.scale.set(0.85, 0.6, 1.6); f.position.set(0, -0.4, 0.05); k.add(f); return { h, k, d }; });
    this.ar = [-1, 1].map((d) => { const s = new THREE.Group(); s.position.set(d * 0.185, 0.48, 0); this.sp.add(s); cap(s, 0.05, 0.22, top); const e = new THREE.Group(); e.position.y = -0.26; s.add(e); cap(e, 0.042, 0.17, top); const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), skin); h.position.y = -0.24; e.add(h); return { s, e, d }; });
  }
  expr(k = 0) { this.mo.visible = true; this.mo.scale.set(1 + 0.5 * k, 0.5 + 1.6 * k, 0.4); this.brow.forEach((b, i) => { b.position.y = 0.214 + 0.014 * k; b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * (0.12 - 0.3 * k); }); }
  // m: run | walk | look | type | slide ; ph = phase
  pose(m, ph, o = {}) {
    const A = m === 'run' ? 1 : m === 'walk' ? 0.5 : 0; this.b.position.set(0, 0, 0); this.b.rotation.set(0, 0, 0); this.sp.rotation.set(0, 0, 0); this.hd.rotation.set(0, 0, 0); this.mo.visible = m === 'run' || m === 'look' || m === 'slide'; this.mo.scale.set(1, 1.2, 0.4); this.brow.forEach((b, i) => { b.position.y = 0.214; b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * 0.12; });
    this.lg.forEach((l) => { const p = ph + (l.d > 0 ? 0 : Math.PI), s = Math.sin(p), c = Math.cos(p); l.h.rotation.set(-0.95 * s * A - (m === 'run' ? 0.15 : 0), 0, 0); l.k.rotation.set((0.15 + 1.5 * Math.max(0, c)) * A, 0, 0); });
    this.ar.forEach((a) => { const p = ph + (a.d > 0 ? Math.PI : 0), s = Math.sin(p); a.s.rotation.set(-0.9 * s * A, 0, a.d * 0.12); a.e.rotation.set(m === 'run' ? -1.5 : m === 'walk' ? -0.35 : -0.15, 0, 0); });
    if (m === 'run') { this.sp.rotation.x = 0.24; this.sp.rotation.y = 0.16 * Math.sin(ph); this.b.position.y = 0.07 * Math.abs(Math.cos(ph)); this.hd.rotation.x = -0.15; if (o.back) this.hd.rotation.y = o.back; }
    if (m === 'walk') { this.b.position.y = 0.02 * Math.abs(Math.cos(ph)); }
    if (m === 'look') { this.hd.rotation.x = -0.5; this.sp.rotation.x = -0.12; const u = o.u ?? 1; this.ar.forEach((a) => { a.s.rotation.set(-2.5 * u, 0, a.d * 0.35 * u); a.e.rotation.x = -1.5 * u; }); }
    if (m === 'type') { this.lg.forEach((l) => { l.h.rotation.x = -1.5; l.k.rotation.x = 1.5; }); this.b.position.y = -0.38; this.sp.rotation.x = 0.06; this.ar.forEach((a) => { a.s.rotation.set(-0.75, 0, 0); a.e.rotation.x = -0.85 + 0.07 * Math.sin(ph * 6 + a.d); }); this.hd.rotation.x = 0.1; }
    if (m === 'slide') { const w = Math.sin(ph * 2.2); this.b.rotation.z = o.z ?? 0; this.sp.rotation.set(-0.25, 0.3 * w, 0); this.ar.forEach((a) => { a.s.rotation.set(-1.9 + 0.7 * Math.sin(ph * 3 + a.d), 0, a.d * 1.1); a.e.rotation.x = -0.5; }); this.lg.forEach((l) => { l.h.rotation.set(-0.7 + 0.5 * Math.sin(ph * 3 + l.d * 1.6), 0, l.d * 0.2); l.k.rotation.x = 0.8; }); }
  }
}
