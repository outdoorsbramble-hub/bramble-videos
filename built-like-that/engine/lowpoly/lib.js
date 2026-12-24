// Built Like That — low-poly 3D engine (owner pivot 2026-12-15: low-poly 3D art style instead of blueprint).
// Runs in headless Chromium (WebGL via SwiftShader) driven by render.js. An episode provides scene.js:
//   export const CONFIG = { order: [...keys], extra: {key: seconds}, hot: [...words], lead, tail }
//   export function setup(L)          -> called once, build the world with the helpers below
//   export const SCENES = { key: (L, t, T) => {...} }   -> move things + camera, draw 2D overlays with L.ui
//   export const SRC = [[key, phraseIndex, "SOURCES: ..."], ...]
import * as THREE from 'three';
export { THREE };

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => (b > a ? ease((t - a) / (b - a)) : (t >= a ? 1 : 0));
export const lerp = (a, b, u) => a + (b - a) * u;
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// palette: stormy morning, warm accents
export const COL = {
  skyTop: '#3b5a7a', skyHorizon: '#c9d3d6', fog: 0xb7c3c8,
  water: 0x2c6e7a, waterDeep: 0x1f4f5c, foam: 0xe8f4f2,
  hill: 0x4f7a4a, hillDark: 0x35583a, rock: 0x7d7a70, tree: 0x2f5d3a, trunk: 0x5a4030,
  steel: 0x5e8c7c, steelDark: 0x3f6658, road: 0x4a4f55, line: 0xf2d16b, concrete: 0xa9a59b,
  car: 0xd6372b, carDark: 0x8e2119, glass: 0x22303a, tyre: 0x1c1c1c,
  accent: '#ff8a3d', cyan: '#6fd3ff', ink: '#ffffff',
};

export class Engine {
  constructor(canvas3d, canvas2d, data) {
    this.data = data;                               // {dur, ph, cfg}
    this.renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setSize(W * data.scale3d, H * data.scale3d, false);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.5, 4000);
    this.ctx = canvas2d.getContext('2d');
    this.c2 = canvas2d; this.c3 = canvas3d;
    const c = data.cfg;
    this.LEAD = c.lead ?? 0.15; this.TAIL = c.tail ?? 0.4;
    this.T = {}; for (const k of c.order) this.T[k] = this.LEAD + data.dur[k] + this.TAIL + (c.extra?.[k] || 0);
    this.hot = new Set((c.hot || []).map((w) => w.toLowerCase()));
    this.chunks = {}; for (const k of c.order) this.chunks[k] = this._chunks(k);
  }
  P(key, i, f = 0) { const [a, b] = this.data.ph[key][i]; return this.LEAD + a + (b - a) * f; }

  // ---------- world helpers ----------
  sky(top = COL.skyTop, horizon = COL.skyHorizon, fogNear = 250, fogFar = 1400) {
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 256;
    const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top); gr.addColorStop(0.75, horizon); gr.addColorStop(1, horizon);
    g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = tex;
    this.scene.fog = new THREE.Fog(new THREE.Color(horizon), fogNear, fogFar);
  }
  lights(sunDir = v3(-0.5, 1, -0.6), box = 180) {
    this.scene.add(new THREE.HemisphereLight(0xdfe9f0, 0x4a5a40, 1.3));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sun.position.copy(sunDir.clone().multiplyScalar(300)); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 10, far: 900 });
    sun.shadow.bias = -0.0008; this.scene.add(sun); this.sun = sun;
    this.scene.add(sun.target);
  }
  mat(color, opts = {}) { return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0.05, ...opts }); }
  box(w, h, d, color, opts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.mat(color, opts)); m.castShadow = m.receiveShadow = true; return m;
  }
  // animated faceted sea
  sea(size = 2400, segs = 70, color = COL.water) {
    const g = new THREE.PlaneGeometry(size, size, segs, segs); g.rotateX(-Math.PI / 2);
    const base = g.attributes.position.array.slice();
    const m = new THREE.Mesh(g, this.mat(color, { roughness: 0.55, metalness: 0.1 })); m.receiveShadow = true;
    this.scene.add(m); this._sea = { g, base };
    return m;
  }
  seaUpdate(t, amp = 0.9) {
    if (!this._sea) return; const { g, base } = this._sea; const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = base[i], z = base[i + 2];
      p[i + 1] = amp * (Math.sin(x * 0.05 + t * 1.3) + Math.sin(z * 0.07 + t * 1.7 + x * 0.01) * 0.7);
    }
    g.attributes.position.needsUpdate = true;
  }
  // low-poly hill ridge (a displaced strip) with pine trees
  hills(x0, x1, z0, z1, height, seed = 1, trees = 60) {
    const nx = 24, nz = 16; const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position.array; let s = seed * 999;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < p.length; i += 3) {
      const u = (p[i] + (x1 - x0) / 2) / (x1 - x0), w = (p[i + 2] + (z1 - z0) / 2) / (z1 - z0);
      const ridge = Math.sin(Math.PI * clamp(u * 1.15)) * (0.55 + 0.45 * Math.sin(w * 9 + seed));
      p[i + 1] = Math.max(-3, height * ridge + (rnd() - 0.5) * height * 0.25 - 3);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, this.mat(COL.hill)); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = m.castShadow = true;
    this.scene.add(m);
    const coneG = new THREE.ConeGeometry(2.6, 9, 6), treeM = this.mat(COL.tree);
    for (let i = 0; i < trees; i++) {
      const k = Math.floor(rnd() * (p.length / 3)) * 3; if (p[k + 1] < 4) continue;
      const tr = new THREE.Mesh(coneG, treeM); const sc = 0.7 + rnd() * 0.9;
      tr.scale.setScalar(sc); tr.position.set(p[k] + m.position.x, p[k + 1] + 4 * sc, p[k + 2] + m.position.z); tr.castShadow = true;
      this.scene.add(tr);
    }
    return m;
  }
  clouds(n = 9, y = 120, spread = 700) {
    const g = new THREE.IcosahedronGeometry(1, 0), m = this.mat(0xeef2f4, { roughness: 1 });
    this._clouds = [];
    for (let i = 0; i < n; i++) {
      const grp = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const b = new THREE.Mesh(g, m); const s = 14 + ((i * 7 + j * 5) % 10) * 2.2;
        b.scale.set(s * 1.8, s * 0.55, s * 1.2); b.position.set(j * 18 - 27, (j % 2) * 5, (j * 13) % 10); grp.add(b);
      }
      const ang = i * 2.399, rad = spread * (0.75 + 0.25 * ((i * 0.618) % 1));   // a ring far from the action
      grp.position.set(Math.cos(ang) * rad, y + (i % 3) * 25, Math.sin(ang) * rad);
      this.scene.add(grp); this._clouds.push(grp);
    }
  }
  cloudsUpdate(t) { (this._clouds || []).forEach((c, i) => { c.position.x += 0; c.rotation.y = 0.02 * Math.sin(t * 0.2 + i); }); }
  // a thin cylinder between two points (cables, hangers)
  rod(radius, color, sides = 5) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, sides), this.mat(color)); m.castShadow = true; return m;
  }
  setRod(m, a, b) {
    const d = b.clone().sub(a); const L = d.length() || 0.001;
    m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.divideScalar(L));
  }
  // particle splash pool
  splashInit(n = 60) {
    const g = new THREE.IcosahedronGeometry(1, 0); const m = this.mat(COL.foam, { roughness: 0.4 });
    this._spl = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(g, m); b.visible = false; this.scene.add(b); this._spl.push(b); }
    const rg = new THREE.TorusGeometry(1, 0.12, 4, 24); rg.rotateX(Math.PI / 2);
    this._rings = []; for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(rg, this.mat(COL.foam, { transparent: true, opacity: 0.8 })); r.visible = false; this.scene.add(r); this._rings.push(r); }
    this._splashes = [];
  }
  splash(x, z, t0, size = 1) { this._splashes.push({ x, z, t0, size }); }
  splashUpdate(t) {
    let pi = 0, ri = 0;
    for (const s of this._splashes) {
      const u = t - s.t0; if (u < 0 || u > 2.2) continue;
      const per = Math.floor(this._spl.length / Math.max(1, this._splashes.length));
      for (let i = 0; i < per && pi < this._spl.length; i++, pi++) {
        const b = this._spl[pi]; const a = i * 2.399, sp = (6 + (i % 5) * 3) * s.size, up = (14 + (i % 7) * 4) * s.size;
        const y = up * u - 16 * u * u; if (y < -1) { b.visible = false; continue; }
        b.visible = true; b.position.set(s.x + Math.cos(a) * sp * u, y, s.z + Math.sin(a) * sp * u);
        b.scale.setScalar((0.35 + (i % 3) * 0.25) * s.size * (1 - u / 2.6));
      }
      for (let k = 0; k < 2 && ri < this._rings.length; k++, ri++) {
        const r = this._rings[ri]; const uu = u - k * 0.25; if (uu < 0 || uu > 1.3) { r.visible = false; continue; }
        r.visible = true; r.position.set(s.x, 0.6, s.z); r.scale.setScalar((1.5 + 5 * uu) * s.size); r.material.opacity = 0.7 * (1 - uu / 1.3);
      }
    }
    for (; pi < this._spl.length; pi++) this._spl[pi].visible = false;
    for (; ri < this._rings.length; ri++) this._rings[ri].visible = false;
  }
  look(E, T, fov = 50) { this.camera.position.copy(E); this.camera.fov = fov; this.camera.updateProjectionMatrix(); this.camera.lookAt(T); }
  camPath(keys, t) { // keys: [[time, E, T, fov]]
    let a = keys[0], b = keys[0];
    for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) a = keys[i]; if (keys[i][0] >= t) { b = keys[i]; break; } b = keys[i]; }
    const u = b[0] > a[0] ? ease((t - a[0]) / (b[0] - a[0])) : 0;
    this.look(a[1].clone().lerp(b[1], u), a[2].clone().lerp(b[2], u), lerp(a[3], b[3], u));
  }
  project(p) { const q = p.clone().project(this.camera); return q.z > 1 ? null : [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }

  // ---------- 2D overlay (captions, titles, labels, source tags) ----------
  _chunks(key) {
    const res = [];
    for (const [a, b, ph] of this.data.ph[key]) {
      const words = ph.split(' '); const out = []; let cur = [];
      for (const w of words) { cur.push(w); if (cur.join(' ').length >= 14) { out.push(cur); cur = []; } }
      if (cur.length) { if (out.length && cur.join(' ').length < 6) out[out.length - 1].push(...cur); else out.push(cur); }
      const tot = out.reduce((s, x) => s + x.join(' ').length + 2, 0); let acc = 0;
      for (const ch of out) { const l = ch.join(' ').length + 2; res.push([this.LEAD + a + (b - a) * acc / tot, ch]); acc += l; }
    }
    return res.map(([s, ch], i) => [s, i + 1 < res.length ? res[i + 1][0] : s + 1.2, ch]);
  }
  font(size, face = 'Space Grotesk', weight = 700) { this.ctx.font = `${weight} ${size}px "${face}"`; }
  text(s, x, y, size, color = COL.ink, a = 1, anchor = 'center', face = 'Space Grotesk', stroke = 10) {
    if (a <= 0) return; const c = this.ctx; this.font(size, face); c.textAlign = anchor; c.textBaseline = 'alphabetic';
    c.globalAlpha = a; c.lineJoin = 'round'; c.lineWidth = stroke; c.strokeStyle = 'rgba(10,18,28,0.9)';
    if (stroke) c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y); c.globalAlpha = 1;
  }
  tag(s, x, y, size, color, a = 1, bg = 'rgba(10,18,28,0.82)') {
    if (a <= 0) return; const c = this.ctx; this.font(size, 'JetBrains Mono', 800);
    const w = c.measureText(s).width; c.globalAlpha = a; c.fillStyle = bg;
    c.beginPath(); c.roundRect(x - w / 2 - 18, y - size * 0.95, w + 36, size * 1.4, 12); c.fill();
    c.fillStyle = color; c.textAlign = 'center'; c.fillText(s, x, y); c.globalAlpha = 1;
  }
  stamp(s, x, y, color, p, size = 60, rot = -0.06) {   // same argument order as the old engine's stamp()
    if (p <= 0) return; const c = this.ctx; c.save(); c.translate(x, y); c.rotate(rot); const sc = 1.35 - 0.35 * p; c.scale(sc, sc);
    this.font(size); const w = c.measureText(s).width + 60; c.globalAlpha = p;
    c.fillStyle = color; c.beginPath(); c.roundRect(-w / 2, -size * 0.95, w, size * 1.35, 16); c.fill();
    c.fillStyle = '#10161e'; c.textAlign = 'center'; c.fillText(s, 0, size * 0.18); c.restore(); c.globalAlpha = 1;
  }
  // (owner 2026-12-22 after ep11) the BUILT LIKE THAT logo slammed down like a rubber stamp on the slogan line. Same design as brand/avatar_800.png
  // (plane-window badge: navy, cyan ring, stacked BUILT / LIKE / THAT with THAT in orange). Call from the overlay with the slogan time t0:
  // L.logoSlam(t0, t, x, y, h) — falls in from 2.6x over 0.16 s, squashes on impact, ink ring + specks burst out, then holds (tilted, slight settle).
  // Pair it with the 'slam' SFX at t0 + 0.16 in CONFIG.sfx. Draws nothing before t0. Keep h <= 560 and the badge inside y 150-1350.
  logoSlam(t0, t, x = 540, y = 760, h = 520, a = 1) {
    const u = t - t0; if (u < 0 || a <= 0) return; const c = this.ctx; const T = 0.16;
    const fall = clamp(u / T), hit = u - T;
    let sc = hit < 0 ? lerp(2.6, 1, fall * fall) : 1, sx = 1, sy = 1;
    if (hit >= 0) { const k = Math.exp(-hit * 14) * Math.cos(hit * 45); sx = 1 + 0.09 * k; sy = 1 - 0.09 * k; }
    const rot = -0.1 + (hit < 0 ? -0.12 * (1 - fall) : 0), al = a * (hit < 0 ? 0.35 + 0.65 * fall : 1);
    const w = h * 0.8, r = w * 0.42;
    // impact: ink ring + specks (behind the badge)
    if (hit >= 0 && hit < 0.6) {
      const q = hit / 0.6; c.save(); c.globalAlpha = a * (1 - q) * 0.9; c.strokeStyle = '#6fd3ff'; c.lineWidth = 14 * (1 - q) + 2;
      c.beginPath(); c.roundRect(x - (w / 2) * (1 + 0.35 * q), y - (h / 2) * (1 + 0.35 * q), w * (1 + 0.35 * q), h * (1 + 0.35 * q), r * (1 + 0.35 * q)); c.stroke();
      c.fillStyle = '#ff8a3d';
      for (let i = 0; i < 18; i++) { const an = i * 2.399 + 0.3, d = (w * 0.55 + 40 * ((i * 7) % 5)) * (0.6 + 0.7 * Math.sqrt(q)); c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d * 1.25, 9 * (1 - q) + 2, 0, 7); c.fill(); }
      c.restore();
    }
    c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); c.scale(sc * sx, sc * sy);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = hit < 0 ? 40 : 18; c.shadowOffsetY = hit < 0 ? 30 : 10;
    c.fillStyle = '#0e2747'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = h * 0.045; c.strokeStyle = '#6fd3ff'; c.beginPath(); c.roundRect(-w / 2 + c.lineWidth / 2, -h / 2 + c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth, r * 0.95); c.stroke();
    c.lineWidth = h * 0.012; c.strokeStyle = 'rgba(111,211,255,0.55)'; const ins = h * 0.1; c.beginPath(); c.roundRect(-w / 2 + ins, -h / 2 + ins, w - 2 * ins, h - 2 * ins, r * 0.78); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; this.font(Math.round(h * 0.2));
    c.fillStyle = '#eaf2ff'; c.fillText('BUILT', 0, -h * 0.2); c.fillText('LIKE', 0, 0); c.fillStyle = '#ff8a3d'; c.fillText('THAT', 0, h * 0.2);
    c.restore(); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
  }
  arrow(x1, y1, x2, y2, color, a = 1, lw = 8) {
    const c = this.ctx; c.globalAlpha = a; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    const an = Math.atan2(y2 - y1, x2 - x1), h = lw * 3.2;
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(an - 0.45), y2 - h * Math.sin(an - 0.45));
    c.lineTo(x2 - h * Math.cos(an + 0.45), y2 - h * Math.sin(an + 0.45)); c.closePath(); c.fill(); c.globalAlpha = 1;
  }
  caption(key, t) {
    for (const [a, b, ch] of this.chunks[key]) {
      if (!(a <= t && t < b)) continue;
      const c = this.ctx; const pop = 0.86 + 0.14 * ease((t - a) / 0.12); const size = 76 * pop; this.font(size);
      const sp = c.measureText(' ').width; const ws = ch.map((w) => c.measureText(w).width); const tw = ws.reduce((s, x) => s + x, 0) + sp * (ch.length - 1);
      let x = W / 2 - tw / 2; const y = 1440; c.textAlign = 'left'; c.lineJoin = 'round';
      ch.forEach((w, i) => {
        const hot = this.hot.has(w.toLowerCase().replace(/[.,?:!'"]/g, ''));
        c.lineWidth = 14; c.strokeStyle = 'rgba(8,12,18,0.95)'; c.strokeText(w, x, y);
        c.fillStyle = hot ? '#ffd23f' : '#ffffff'; c.fillText(w, x, y); x += ws[i] + sp;
      });
      return;
    }
  }
  sourceTag(key, t, SRC) {
    const tags = SRC.filter((s) => s[0] === key);
    tags.forEach(([k, i, s], j) => {
      const a = this.P(key, i, 0), b = j + 1 < tags.length ? this.P(key, tags[j + 1][1], 0) : this.T[key];
      if (a <= t && t < b) {
        const al = seg(t, a, a + 0.25) * (1 - seg(t, b - 0.25, b)); const c = this.ctx; this.font(28, 'JetBrains Mono', 700);
        const w = c.measureText(s).width; c.globalAlpha = al; c.fillStyle = 'rgba(8,12,18,0.75)';
        c.beginPath(); c.roundRect(58, 1497, w + 28, 46, 8); c.fill(); c.fillStyle = '#d6e4f0'; c.textAlign = 'left'; c.fillText(s, 72, 1530); c.globalAlpha = 1;
      }
    });
  }
  // (ep08) brand on a dark pill: plain outlined text looked garbled over light skies and studio backgrounds
  // (ep16) optional episode number on the brand pill (CONFIG.epno): series identity test for follows; left edge kept at x≈60
  brand() { const n = this.data.cfg.epno, s = n ? `BUILT LIKE THAT · #${n}` : 'BUILT LIKE THAT'; this.font(26, 'JetBrains Mono', 800);
    const w = this.ctx.measureText(s).width; this.tag(s, 78 + w / 2, 112, 26, '#ffffff', 0.9, 'rgba(10,18,28,0.55)'); }

  // (ep17) live horizontal gauge (e.g. PULL ON THE TOWER): v 0..1 green -> yellow -> red, red limit line at `red`; panel centred at y
  gauge(v, a = 1, label = 'LEVEL', red = 0.82, y = 520) {
    if (a <= 0) return; const c = this.ctx, x0 = 140, x1 = 940, h = 46; c.save(); c.globalAlpha = a;
    c.fillStyle = 'rgba(10,18,28,0.78)'; c.beginPath(); c.roundRect(x0 - 20, y - 70, x1 - x0 + 40, h + 96, 18); c.fill();
    const vv = clamp(v), col = vv < 0.55 ? '#5fe08a' : vv < red ? '#ffd23f' : '#ff5a4a'; c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(x0, y, x1 - x0, h, 10); c.fill();
    c.fillStyle = col; c.beginPath(); c.roundRect(x0, y, Math.max(12, (x1 - x0) * vv), h, 10); c.fill();
    c.strokeStyle = '#ff5a4a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x0 + (x1 - x0) * red, y - 10); c.lineTo(x0 + (x1 - x0) * red, y + h + 10); c.stroke(); c.restore();
    this.text(label, 540, y - 22, 36, '#ffffff', a, 'center', 'JetBrains Mono', 6);
  }

  // ---------- frame ----------
  frame(key, t, SCENES, SRC) {
    const overlay = SCENES[key](this, t, this.T[key]);   // scene moves the world + camera, returns a 2D overlay fn
    this.renderer.render(this.scene, this.camera);
    const c = this.ctx; c.clearRect(0, 0, W, H); c.drawImage(this.c3, 0, 0, W, H);
    if (overlay) overlay(this);
    this.brand(); this.caption(key, t); this.sourceTag(key, t, SRC);
  }
}
