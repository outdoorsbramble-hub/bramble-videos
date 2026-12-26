// Built Like That low-poly WORLD KIT v2 (after owner feedback 2026-12-15: smaller polys, smoother, much more life on screen).
// Everything here animates: choppy faceted sea with whitecaps, swaying trees, drifting clouds, bobbing boats with wakes,
// flapping gulls, a whipping flag, debris bursts. Detail is "low poly but fine": small facets, smooth silhouettes.
import * as THREE from 'three';
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function mat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8, metalness: 0.05, ...o }); }
function shade(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function rng(seed) { let s = (seed * 9301 + 49297) % 233280 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ---------- sea ----------
export function seaHeight(x, z, t, amp = 1) {   // shared by the sea mesh, boats, splashes
  return amp * (0.9 * Math.sin(x * 0.045 + t * 1.25) + 0.6 * Math.sin(z * 0.06 + t * 1.6 + x * 0.012)
    + 0.35 * Math.sin((x + z) * 0.11 - t * 2.3) + 0.18 * Math.sin(x * 0.23 - z * 0.17 + t * 3.1));
}
export class Sea {
  constructor(scene, { size = 1500, segs = 190, color = 0x2c6e7a, deep = 0x1d4e5b, foam = 0xe9f5f2, amp = 1.1 } = {}) {
    const g = new THREE.PlaneGeometry(size, size, segs, segs).toNonIndexed(); g.rotateX(-Math.PI / 2);
    this.base = g.attributes.position.array.slice(); this.g = g; this.amp = amp;
    this.cols = new Float32Array(g.attributes.position.count * 3); g.setAttribute('color', new THREE.BufferAttribute(this.cols, 3));
    this.c0 = new THREE.Color(color); this.c1 = new THREE.Color(deep); this.cf = new THREE.Color(foam);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.35, metalness: 0.15 }));
    this.mesh.receiveShadow = true; scene.add(this.mesh);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: deep, roughness: 0.4 }));
    far.position.y = -1.6; scene.add(far); this.far = far;   // (ep16) kept so x-ray scenes can hide it
  }
  update(t, amp = this.amp, cam = null) {   // cam: no foam on facets near the lens (big pale near-camera triangles read as glitches)
    const p = this.g.attributes.position.array, b = this.base, c = this.cols, tmp = new THREE.Color();
    const cx = cam ? cam.position.x : 1e9, cz = cam ? cam.position.z : 1e9;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = seaHeight(b[i], b[i + 2], t, amp);
    for (let f = 0; f < p.length; f += 9) {          // colour per triangle: deep in troughs, foam on crests
      const h = (p[f + 1] + p[f + 4] + p[f + 7]) / 3 / amp;
      tmp.copy(this.c1).lerp(this.c0, clamp((h + 1.6) / 2.2)); if (h > 1.45) { const d = Math.hypot(p[f] - cx, p[f + 2] - cz); tmp.lerp(this.cf, clamp((h - 1.45) / 0.5) * 0.35 * clamp((d - 120) / 200)); }   // subtle crest foam (big pale near-camera triangles looked like glitches)
      for (let k = 0; k < 3; k++) { c[f + 3 * k] = tmp.r; c[f + 3 * k + 1] = tmp.g; c[f + 3 * k + 2] = tmp.b; }
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.color.needsUpdate = true;
  }
}

// ---------- land ----------
export class Hills {
  // a shoreline ridge with height-coloured faces (sand → grass → forest → rock) and instanced swaying pines
  constructor(scene, { x0, x1, z0, z1, height = 60, seed = 1, trees = 500, side = 1 }) {
    const nx = 90, nz = 70, R = rng(seed);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position.array, W = x1 - x0, D = z1 - z0;
    for (let i = 0; i < p.length; i += 3) {
      const u = (p[i] + W / 2) / W, w = (p[i + 2] + D / 2) / D;
      const shore = side > 0 ? u : 1 - u;                         // 0 at the water's edge
      const rise = Math.pow(clamp(shore * 1.6), 0.8);
      const n = 0.5 * Math.sin(w * 11 + seed) + 0.3 * Math.sin(w * 27 + u * 9 + seed * 2) + 0.2 * Math.sin(u * 23 - w * 13);
      p[i + 1] = -4 + rise * height * (0.75 + 0.25 * n) + (R() - 0.5) * 2.5;
    }
    const ng = g.toNonIndexed(); const q = ng.attributes.position.array; const cols = new Float32Array(q.length);
    const sand = new THREE.Color(0xc9b98a), grass = new THREE.Color(0x6c9a4f), forest = new THREE.Color(0x3f6b3c), rock = new THREE.Color(0x8a877c), tmp = new THREE.Color();
    for (let f = 0; f < q.length; f += 9) {
      const h = (q[f + 1] + q[f + 4] + q[f + 7]) / 3;
      if (h < 1.2) tmp.copy(sand); else if (h < height * 0.25) tmp.copy(grass).lerp(forest, (h - 1.2) / (height * 0.25)); else if (h < height * 0.8) tmp.copy(forest); else tmp.copy(forest).lerp(rock, clamp((h - height * 0.8) / (height * 0.3)));
      tmp.offsetHSL(0, 0, (R() - 0.5) * 0.04);
      for (let k = 0; k < 3; k++) { cols[f + 3 * k] = tmp.r; cols[f + 3 * k + 1] = tmp.g; cols[f + 3 * k + 2] = tmp.b; }
    }
    ng.setAttribute('color', new THREE.BufferAttribute(cols, 3)); ng.computeVertexNormals();
    this.mesh = shade(new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 })));
    this.mesh.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); scene.add(this.mesh);
    // instanced pines (two cone tiers + trunk), placed on forest heights
    const crown = new THREE.ConeGeometry(2.4, 7, 7); crown.translate(0, 6.5, 0);
    const crown2 = new THREE.ConeGeometry(1.7, 5, 7); crown2.translate(0, 9.5, 0);
    const trunk = new THREE.CylinderGeometry(0.35, 0.45, 3.5, 6); trunk.translate(0, 1.75, 0);
    this.crowns = new THREE.InstancedMesh(crown, mat(0x2f5d3a), trees); this.crowns2 = new THREE.InstancedMesh(crown2, mat(0x3a6e44), trees);
    this.trunks = new THREE.InstancedMesh(trunk, mat(0x5a4030), trees);
    [this.crowns, this.crowns2, this.trunks].forEach((m) => { m.castShadow = true; scene.add(m); });
    this.trees = []; let n = 0; const pos = g.attributes.position.array;
    for (let tries = 0; tries < trees * 6 && n < trees; tries++) {
      const k = Math.floor(R() * (pos.length / 3)) * 3; const h = pos[k + 1];
      if (h < 3 || h > height * 0.85) continue;
      this.trees.push({ x: pos[k] + this.mesh.position.x, y: h - 0.5, z: pos[k + 2] + this.mesh.position.z, s: 0.7 + R() * 0.8, ph: R() * 6 }); n++;
    }
    this.n = n; this.crowns.count = this.crowns2.count = this.trunks.count = n; this.update(0, 0);
  }
  update(t, wind = 0.6) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
    this.trees.forEach((tr, i) => {
      e.set(0.06 * wind * Math.sin(t * 2.2 + tr.ph) + 0.03 * wind, tr.ph, 0.05 * wind * Math.sin(t * 1.7 + tr.ph * 1.3));
      q.setFromEuler(e); s.setScalar(tr.s); m.compose(v3(tr.x, tr.y, tr.z), q, s);
      this.crowns.setMatrixAt(i, m); this.crowns2.setMatrixAt(i, m); this.trunks.setMatrixAt(i, m);
    });
    this.crowns.instanceMatrix.needsUpdate = this.crowns2.instanceMatrix.needsUpdate = this.trunks.instanceMatrix.needsUpdate = true;
  }
}
export function mountains(scene, { radius = 2400, n = 26, seed = 4, color = 0x5d7182 } = {}) {
  const R = rng(seed), m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }), snow = new THREE.MeshStandardMaterial({ color: 0xf1f4f6, flatShading: true });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + R() * 0.2, h = 180 + R() * 320, r = 160 + R() * 200;
    const g = new THREE.ConeGeometry(r, h, 7, 3); const p = g.attributes.position.array;
    for (let k = 0; k < p.length; k += 3) if (p[k + 1] > -h / 2 + 1) { p[k] += (R() - 0.5) * r * 0.25; p[k + 2] += (R() - 0.5) * r * 0.25; }
    g.computeVertexNormals(); const mm = new THREE.Mesh(g, m); mm.position.set(Math.cos(a) * radius, h / 2 - 20, Math.sin(a) * radius); scene.add(mm);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.2, h * 0.2, 7), snow); cap.position.set(mm.position.x, h - 20 - h * 0.1 + 1, mm.position.z); scene.add(cap);
  }
}

// ---------- sky ----------
export class Clouds {
  constructor(scene, { n = 14, y = 230, radius = 1100, seed = 2 } = {}) {
    const R = rng(seed), g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, flatShading: true, roughness: 1 });
    this.list = [];
    for (let i = 0; i < n; i++) {
      const grp = new THREE.Group(); const parts = 5 + Math.floor(R() * 4);
      for (let j = 0; j < parts; j++) { const b = new THREE.Mesh(g, m); const s = 10 + R() * 16; b.scale.set(s * 1.5, s * 0.75, s * 1.1); b.position.set((j - parts / 2) * 14 + R() * 6, R() * 7, R() * 12 - 6); grp.add(b); }
      const a = R() * Math.PI * 2, r = radius * (0.55 + 0.45 * R());
      grp.position.set(Math.cos(a) * r, y + R() * 90, Math.sin(a) * r); grp.userData.v = 3 + R() * 4; scene.add(grp); this.list.push(grp);
    }
  }
  update(t) { this.list.forEach((c) => { c.position.x = ((c.userData.x0 ??= c.position.x) + t * c.userData.v + 1600) % 3200 - 1600; }); }
  set visible(v) { this.list.forEach((c) => (c.visible = v)); }
}
export class Gulls {
  constructor(scene, { n = 10, centre = v3(0, 45, 0), radius = 120, seed = 5 } = {}) {
    const R = rng(seed), wing = new THREE.BufferGeometry();
    wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 1.4, -2.6, 0, 0.5], 3)); wing.computeVertexNormals();
    const wm = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, side: THREE.DoubleSide, flatShading: true }), bm = mat(0xe8e8e4);
    this.list = [];
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 5), bm); body.rotation.z = Math.PI / 2; g.add(body);
      const l = new THREE.Mesh(wing, wm), r = new THREE.Mesh(wing, wm); r.scale.z = -1; g.add(l, r); g.userData = { l, r, ph: R() * 6, rad: radius * (0.5 + R() * 0.6), h: centre.y + R() * 25, sp: 0.25 + R() * 0.2, dir: R() > 0.5 ? 1 : -1 };
      g.scale.setScalar(1.2); scene.add(g); this.list.push(g);
    }
    this.c = centre;
  }
  update(t, cam = null) {   // cam: hide any gull closer than 45 units (a gull right by the lens reads as a big white glitch)
    this.list.forEach((g) => {
      const u = g.userData, a = u.ph + t * u.sp * u.dir;
      g.position.set(this.c.x + Math.cos(a) * u.rad, u.h + 3 * Math.sin(t * 0.7 + u.ph), this.c.z + Math.sin(a) * u.rad * 0.6);
      g.rotation.y = -a - (u.dir > 0 ? 0 : Math.PI); const f = 0.6 * Math.sin(t * 9 + u.ph);
      u.l.rotation.x = f; u.r.rotation.x = -f;
      if (cam && this.on !== false) g.visible = g.position.distanceTo(cam.position) > 45;
    });
  }
  set visible(v) { this.on = v; this.list.forEach((g) => (g.visible = v)); }
}
export class Flag {
  constructor(scene, pos, color = 0xc9302c) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6, 6), mat(0xdddddd)); pole.position.copy(pos).add(v3(0, 3, 0)); scene.add(pole);
    this.g = new THREE.PlaneGeometry(5, 3, 12, 4); this.base = this.g.attributes.position.array.slice();
    this.m = new THREE.Mesh(this.g, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, flatShading: true })); this.m.position.copy(pos).add(v3(0, 4.6, 2.5)); this.m.rotation.y = Math.PI / 2; scene.add(this.m);
    this.pole = pole;
  }
  set visible(v) { this.pole.visible = v; this.m.visible = v; }
  update(t, wind = 1) {
    const p = this.g.attributes.position.array, b = this.base;
    for (let i = 0; i < p.length; i += 3) { const u = (b[i] + 2.5) / 5; p[i + 2] = wind * u * (0.6 * Math.sin(b[i] * 1.6 - t * 9) + 0.3 * Math.sin(b[i + 1] * 2 - t * 7)); }
    this.g.attributes.position.needsUpdate = true;
  }
}

// ---------- vehicles ----------
export function car1940(color = 0xd6372b) {
  // rounded 1940s sedan: extruded side profile with bevels, chrome bumpers, round lamps, 12-sided wheels with hubcaps.
  // Faces +x. Ground contact at y = 0.
  const g = new THREE.Group(); const body = mat(color, { roughness: 0.45, metalness: 0.25 }), chrome = mat(0xd9dde0, { metalness: 0.9, roughness: 0.25 });
  const lower = new THREE.Shape();             // fenders, hood and boot
  lower.moveTo(-3.3, 0.55); lower.lineTo(3.3, 0.55); lower.quadraticCurveTo(3.6, 0.6, 3.5, 1.25); lower.quadraticCurveTo(3.3, 1.7, 2.0, 1.8);
  lower.lineTo(-2.3, 1.8); lower.quadraticCurveTo(-3.3, 1.75, -3.45, 1.2); lower.quadraticCurveTo(-3.5, 0.6, -3.3, 0.55);
  const eg = new THREE.ExtrudeGeometry(lower, { depth: 2.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 3, curveSegments: 10 });
  eg.translate(0, 0, -1.25); g.add(shade(new THREE.Mesh(eg, body)));
  const cab = new THREE.Shape();               // greenhouse (glass), slightly narrower than the body
  cab.moveTo(1.15, 1.75); cab.quadraticCurveTo(0.7, 2.7, -0.3, 2.75); cab.quadraticCurveTo(-1.5, 2.75, -2.05, 1.75); cab.lineTo(1.15, 1.75);
  const cg = new THREE.ExtrudeGeometry(cab, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1, curveSegments: 10 });
  cg.translate(0, 0, -1.1); g.add(shade(new THREE.Mesh(cg, mat(0x1f2d38, { roughness: 0.15, metalness: 0.5 }))));
  const roof = new THREE.Shape();               // body-coloured roof cap
  roof.moveTo(0.55, 2.55); roof.quadraticCurveTo(0.2, 2.86, -0.3, 2.88); roof.quadraticCurveTo(-1.1, 2.88, -1.55, 2.5); roof.lineTo(0.55, 2.55);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: 2.34, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1, curveSegments: 8 });
  rg.translate(0, 0.02, -1.17); g.add(shade(new THREE.Mesh(rg, body)));
  for (const z of [-1.16, 1.16]) for (const [x, h, r] of [[0.95, 0.9, -0.55], [-0.45, 0.95, 0], [-1.85, 0.85, 0.6]]) {   // A/B/C pillars
    const pl = shade(new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.1), body)); pl.position.set(x, 2.2, z); pl.rotation.z = r; g.add(pl);
  }
  for (const x of [-3.6, 3.6]) { const bp = shade(new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.3, 2.9), chrome)); bp.position.set(x, 0.75, 0); g.add(bp); }
  for (const z of [-0.85, 0.85]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.15, 10), mat(0xfff4cf, { emissive: 0xffe39a, emissiveIntensity: 0.9 })); hl.rotation.z = Math.PI / 2; hl.position.set(3.55, 1.28, z); g.add(hl);
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8), mat(0xff3020, { emissive: 0xaa1000 })); tl.rotation.z = Math.PI / 2; tl.position.set(-3.55, 1.25, z); g.add(tl);
  }
  g.userData.wheels = [];
  for (const [x, z] of [[-2.1, -1.35], [2.1, -1.35], [-2.1, 1.35], [2.1, 1.35]]) {
    const w = new THREE.Group(); w.position.set(x, 0.62, z);
    const tyre = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 14), mat(0x1b1b1b))); tyre.rotation.x = Math.PI / 2; w.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 10), chrome); hub.rotation.x = Math.PI / 2; w.add(hub);
    g.add(w); g.userData.wheels.push(w);
  }
  return g;
}
export function boat(color = 0xf1ede3, accent = 0xb8432f, size = 1) {
  const g = new THREE.Group(); const hs = new THREE.Shape();
  hs.moveTo(-4, -1.2); hs.lineTo(3, -1.2); hs.quadraticCurveTo(5.2, -1, 5.6, 0); hs.quadraticCurveTo(5.2, 1, 3, 1.2); hs.lineTo(-4, 1.2); hs.lineTo(-4, -1.2);
  const hull = new THREE.ExtrudeGeometry(hs, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 1, curveSegments: 6 });
  hull.rotateX(Math.PI / 2); hull.translate(0, 1.4, 0);
  g.add(shade(new THREE.Mesh(hull, mat(color)))); const stripe = shade(new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.3, 2.6), mat(accent))); stripe.position.y = 0.2; g.add(stripe);
  const cab = shade(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 1.8), mat(0xe9e4d6))); cab.position.set(-1.2, 2.3, 0); g.add(cab);
  const roof = shade(new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 2.1), mat(accent))); roof.position.set(-1.2, 3.25, 0); g.add(roof);
  const mast = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5, 6), mat(0x8a6a4a))); mast.position.set(1.4, 3.6, 0); g.add(mast);
  g.scale.setScalar(size); return g;
}
export class Boats {
  constructor(scene, list) {  // list: [{x, z, heading, speed, size, color}]
    this.items = list.map((b) => { const m = boat(b.color, b.accent, b.size); scene.add(m); return { m, ...b }; });
    const fm = new THREE.MeshStandardMaterial({ color: 0xf4faf8, transparent: true, opacity: 0.8, flatShading: true });
    this.wake = []; for (let i = 0; i < list.length * 10; i++) { const w = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), fm); scene.add(w); this.wake.push(w); }
  }
  update(t, amp = 1.1) {
    this.items.forEach((b, j) => {
      const x = b.x + Math.cos(b.heading) * b.speed * t, z = b.z - Math.sin(b.heading) * b.speed * t;
      const y = seaHeight(x, z, t, amp), yf = seaHeight(x + 3, z, t, amp), ys = seaHeight(x, z + 2, t, amp);
      b.m.position.set(x, y - 0.6 * b.size, z); b.m.rotation.set(Math.atan2(ys - y, 2) * 0.8, b.heading, Math.atan2(yf - y, 3) * 0.8, 'YXZ');
      for (let i = 0; i < 10; i++) {
        const w = this.wake[j * 10 + i], d = 6 + i * 2.2, sp = 0.4 + i * 0.25;
        w.position.set(x - Math.cos(b.heading) * d * b.size + Math.sin(b.heading) * sp * (i % 2 ? 1 : -1), seaHeight(x, z, t, amp) + 0.1, z + Math.sin(b.heading) * d * b.size + Math.cos(b.heading) * sp * (i % 2 ? 1 : -1));
        w.scale.setScalar(b.size * (1 - i / 12)); w.visible = b.speed > 0.5;
      }
    });
  }
  set visible(v) { this.items.forEach((b) => (b.m.visible = v)); this.wake.forEach((w) => (w.visible = v)); }
}

// ---------- effects ----------
export class Debris {   // chunks of concrete + steel thrown from a break, with gravity; spray where they hit the water
  constructor(scene, n = 90) {
    const g = new THREE.IcosahedronGeometry(1, 0), mc = mat(0x8d8a82), ms = mat(0x5e8c7c), mf = new THREE.MeshStandardMaterial({ color: 0xf4faf8, flatShading: true, transparent: true, opacity: 0.9 });
    this.p = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(i % 3 ? g : new THREE.BoxGeometry(1, 0.3, 2.4), i % 3 ? mc : ms); m.castShadow = true; m.visible = false; scene.add(m); this.p.push(m); }
    this.spray = []; for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mf); m.visible = false; scene.add(m); this.spray.push(m); }
    this.bursts = []; this.splashes = [];
  }
  reset() { this.bursts = []; this.splashes = []; }
  burst(origin, t0, n = 30, speed = 14) { this.bursts.push({ o: origin, t0, n, speed }); }
  splash(x, z, t0, size = 1) { this.splashes.push({ x, z, t0, size }); }
  update(t) {
    let k = 0;
    for (const b of this.bursts) {
      for (let i = 0; i < b.n && k < this.p.length; i++, k++) {
        const m = this.p[k], u = t - b.t0; if (u < 0 || u > 3) { m.visible = false; continue; }
        const a = i * 2.399, el = 0.3 + (i % 5) * 0.18, sp = b.speed * (0.5 + (i % 7) / 7);
        const y = b.o.y + sp * Math.sin(el) * u - 11 * u * u; if (y < -1) { m.visible = false; continue; }
        m.visible = true; m.position.set(b.o.x + Math.cos(a) * sp * Math.cos(el) * u * 0.6, y, b.o.z + Math.sin(a) * sp * Math.cos(el) * u);
        m.rotation.set(u * (3 + i % 4), u * (2 + i % 3), 0); m.scale.setScalar(0.12 + (i % 4) * 0.07);
      }
    }
    for (; k < this.p.length; k++) this.p[k].visible = false;
    let s = 0; const per = Math.floor(this.spray.length / Math.max(1, this.splashes.length));
    for (const sp of this.splashes) {
      const u = t - sp.t0;
      for (let i = 0; i < per && s < this.spray.length; i++, s++) {
        const m = this.spray[s]; if (u < 0 || u > 1.5) { m.visible = false; continue; }
        const a = i * 2.399, r = (2.5 + (i % 6) * 1.2) * sp.size, up = (9 + (i % 8) * 2.2) * sp.size;
        const y = up * u - 14 * u * u; if (y < -0.5) { m.visible = false; continue; }
        m.visible = true; m.position.set(sp.x + Math.cos(a) * r * u * 1.4, y, sp.z + Math.sin(a) * r * u * 1.4);
        m.scale.setScalar((0.22 + (i % 4) * 0.1) * sp.size * (1 - u / 1.8));
      }
    }
    for (; s < this.spray.length; s++) this.spray[s].visible = false;
  }
}

// ---------- added ep04 (2026-12-16): dry-land kit for non-sea episodes ----------
export class Fields {
  // patchwork farmland ground (wheat gold / pasture greens / ploughed brown) with hedgerow trees along field edges.
  // Flat at y = 0 near the action (|z| < flat), gently rolling further out. Vertex-coloured, fine facets.
  constructor(scene, { size = 2400, segs = 160, cell = 90, flat = 30, seed = 11, hedgeTrees = 900, pal = null, verge = 0x8a8570, flatR = 0 } = {}) {
    // (ep05) pal: custom field colours; verge: null = no track-side strip; flatR > 0: flat disc of that radius round the origin
    // (a power station site) instead of the flat |z| < flat strip, with no hedge trees inside it.
    const R = rng(seed), g = new THREE.PlaneGeometry(size, size, segs, segs); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position.array;
    const roll = (x, z) => (flatR > 0 ? clamp((Math.hypot(x, z) - flatR) / 150) : clamp((Math.abs(z) - flat) / 120)) * (3 * Math.sin(x * 0.012 + z * 0.02) + 2 * Math.sin(z * 0.035 - x * 0.02));
    for (let i = 0; i < p.length; i += 3) p[i + 1] = roll(p[i], p[i + 2]) + ((flatR > 0 ? Math.hypot(p[i], p[i + 2]) > flatR : Math.abs(p[i + 2]) > flat) ? (R() - 0.5) * 0.4 : 0);
    const ng = g.toNonIndexed(); const q = ng.attributes.position.array; const cols = new Float32Array(q.length);
    pal = (pal || [0xd9b65a, 0xcfa94b, 0x7fa64e, 0x96b85c, 0x6b8f43, 0x9c7a52, 0xe0c46e]).map((c) => new THREE.Color(c)); const tmp = new THREE.Color();
    const cellOf = (x, z) => { const cx = Math.floor((x + 7) / cell), cz = Math.floor((z + 13) / (cell * 0.7)); return Math.abs((cx * 7349 + cz * 1931 + seed * 31) % pal.length); };
    for (let f = 0; f < q.length; f += 9) {
      const x = (q[f] + q[f + 3] + q[f + 6]) / 3, z = (q[f + 2] + q[f + 5] + q[f + 8]) / 3;
      tmp.copy(pal[cellOf(x, z)]); if (verge !== null && flatR <= 0 && Math.abs(z) < 4.5) tmp.set(verge);         // track-side verge
      tmp.offsetHSL(0, 0, (R() - 0.5) * 0.05);
      for (let k = 0; k < 3; k++) { cols[f + 3 * k] = tmp.r; cols[f + 3 * k + 1] = tmp.g; cols[f + 3 * k + 2] = tmp.b; }
    }
    ng.setAttribute('color', new THREE.BufferAttribute(cols, 3)); ng.computeVertexNormals();
    this.mesh = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
    this.mesh.receiveShadow = true; scene.add(this.mesh); this.roll = roll;
    // hedgerow trees (round low-poly crowns) along field boundaries, kept clear of the track corridor
    const crown = new THREE.IcosahedronGeometry(2.6, 1); crown.translate(0, 4.6, 0);
    const trunk = new THREE.CylinderGeometry(0.3, 0.4, 3, 6); trunk.translate(0, 1.5, 0);
    this.crowns = new THREE.InstancedMesh(crown, mat(0x4d7a3a), hedgeTrees); this.trunks = new THREE.InstancedMesh(trunk, mat(0x5a4030), hedgeTrees);
    [this.crowns, this.trunks].forEach((m) => { m.castShadow = true; scene.add(m); });
    this.trees = [];
    for (let i = 0; i < hedgeTrees; i++) {
      const alongX = R() > 0.5; let x, z;
      if (alongX) { x = (R() - 0.5) * size * 0.8; z = (Math.round((R() - 0.5) * size * 0.8 / (cell * 0.7)) * cell * 0.7) - 13; }
      else { z = (R() - 0.5) * size * 0.8; x = Math.round((R() - 0.5) * size * 0.8 / cell) * cell - 7; }
      if (flatR > 0 ? Math.hypot(x, z) < flatR * 0.95 : Math.abs(z) < 16) continue;
      this.trees.push({ x, z, y: roll(x, z) - 0.3, s: 0.7 + R() * 0.7, ph: R() * 6 });
    }
    this.crowns.count = this.trunks.count = this.trees.length; this.update(0, 0);
  }
  update(t, wind = 0.3) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
    this.trees.forEach((tr, i) => {
      e.set(0.04 * wind * Math.sin(t * 1.8 + tr.ph), tr.ph, 0.04 * wind * Math.sin(t * 1.3 + tr.ph)); q.setFromEuler(e);
      s.set(tr.s, tr.s * (0.9 + 0.2 * Math.sin(tr.ph)), tr.s); m.compose(v3(tr.x, tr.y, tr.z), q, s); this.crowns.setMatrixAt(i, m); this.trunks.setMatrixAt(i, m);
    });
    this.crowns.instanceMatrix.needsUpdate = this.trunks.instanceMatrix.needsUpdate = true;
  }
}
export class Dust {   // soft puffs that swell and fade (derailments, brakes, ballast kicked up)
  constructor(scene, n = 80, color = 0xcbb58e) {
    this.p = []; const g = new THREE.IcosahedronGeometry(1, 1);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, flatShading: true, transparent: true, opacity: 0.7, roughness: 1, depthWrite: false })); m.visible = false; scene.add(m); this.p.push(m); }
    this.src = [];
  }
  reset() { this.src = []; }
  // emitter: position fn(t) -> Vector3 or fixed Vector3, active between t0 and t1, `rate` puffs per second
  emit(pos, t0, t1, rate = 20, size = 1) { this.src.push({ pos, t0, t1, rate, size }); }
  update(t) {
    let k = 0;
    for (const s of this.src) {
      const n = Math.ceil((s.t1 - s.t0) * s.rate);
      for (let i = 0; i < n && k < this.p.length; i++) {
        const tb = s.t0 + i / s.rate, u = t - tb; if (u < 0 || u > 2.4) continue;
        const m = this.p[k++]; const o = typeof s.pos === 'function' ? s.pos(tb) : s.pos; const a = i * 2.399;
        m.visible = true; m.position.set(o.x + Math.cos(a) * 1.6 * u, o.y + 0.6 + 1.3 * u, o.z + Math.sin(a) * 1.6 * u);
        m.scale.setScalar(s.size * (0.5 + 1.4 * u)); m.material.opacity = 0.45 * (1 - u / 2.4);
      }
    }
    for (; k < this.p.length; k++) this.p[k].visible = false;
  }
}

// (ep14) Sparks moved into the shared kit (first written for ep07's flanges, reused for ep14's safety jaws). Deterministic, world space:
//   const sp = new Sparks(scene, 400); per frame: sp.update(t, (tb, i) => ({ p, fwd, side }), (tb) => 0..1 share alive, { life, speed, size }); sp.hide()
export class Sparks {
  constructor(scene, n = 260) {
    this.n = n; this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd27a }), n);
    this.m.frustumCulled = false; scene.add(this.m); this.o = new THREE.Object3D(); this.hide();
  }
  hide() { this.o.scale.set(0, 0, 0); this.o.updateMatrix(); for (let i = 0; i < this.n; i++) this.m.setMatrixAt(i, this.o.matrix); this.m.instanceMatrix.needsUpdate = true; }
  update(t, src, on, { life = 0.42, speed = 1, size = 1 } = {}) {
    const o = this.o, vel = v3(0, 0, 0), pos = v3(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const ph = (i * 0.6180339) % 1, u = ((t / life + ph) % 1) * life, tb = t - u, h = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 997) / 997;
      const I = on(tb);
      if (I <= 0 || h > I) { o.scale.set(0, 0, 0); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); continue; }
      const s = src(tb, i);
      vel.copy(s.fwd).multiplyScalar(-(0.5 + 4.5 * h2) * speed).addScaledVector(s.side, (0.3 + 2.6 * ((i * 0.377) % 1)) * speed).add(v3(0, (0.6 + 2.4 * h) * speed, 0));
      pos.copy(s.p).addScaledVector(vel, u); pos.y -= 4.9 * u * u;
      const vNow = vel.clone(); vNow.y -= 9.8 * u;
      o.position.copy(pos); o.lookAt(pos.clone().add(vNow)); const f = 1 - u / life;
      o.scale.set(0.012 * size, 0.012 * size, ((0.05 + 0.1 * h) * f + 0.01) * (0.6 + 0.4 * size)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

// (ep23) Fireballs: dust-explosion / blast fireballs that swell in ~0.25 s, rise and fade, leaving dark smoke that keeps rising and spreading.
// const fb = new Fireballs(scene); fb.reset(); fb.add(pos, t0, size, { smoke: 6, up: 1 }); fb.update(t). Pure basic materials (no lights) so it is
// cheap in SwiftShader; deterministic in t (any frame can be rendered alone). `size` ~ fireball radius in metres. { fire: false } = smoke only
// (lingering smoke columns: add a run of smoke-only entries with staggered t0).
export class Fireballs {
  constructor(scene, n = 14, smokeN = 140) {
    const g = new THREE.IcosahedronGeometry(1, 1);
    this.f = []; for (let i = 0; i < n * 3; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: [0xfff1a8, 0xffb23f, 0xff6a1f][i % 3], transparent: true, opacity: 1, depthWrite: false, fog: false })); m.visible = false; m.renderOrder = 5; scene.add(m); this.f.push(m); }
    this.s = []; for (let i = 0; i < smokeN; i++) { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: i % 2 ? 0x3a3631 : 0x57514a, flatShading: true, transparent: true, opacity: 0.8, roughness: 1, depthWrite: false })); m.visible = false; scene.add(m); this.s.push(m); }
    this.list = [];
  }
  reset() { this.list = []; }
  add(p, t0, size = 4, o = {}) { this.list.push({ p: p.clone(), t0, size, fire: o.fire ?? true, smoke: o.smoke ?? 6, up: o.up ?? 1, life: o.life ?? 1.3, smokeLife: o.smokeLife ?? 5 }); }
  update(t) {
    let fi = 0, si = 0; const h = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
    this.list.forEach((b, bi) => {
      const u = t - b.t0;
      for (let k = 0; k < 3 && fi < this.f.length; k++, fi++) {
        const m = this.f[fi]; if (u < 0 || u > b.life || !b.fire) { m.visible = false; continue; }
        const grow = 1 - Math.pow(1 - clamp(u / 0.28), 3), fade = 1 - clamp((u - b.life * 0.35) / (b.life * 0.65));
        const r = b.size * grow * [0.62, 0.85, 1.0][k] * (1 + 0.25 * u);
        m.visible = true; m.position.set(b.p.x + (h(bi, k) - 0.5) * b.size * 0.4, b.p.y + b.size * 0.3 * k * grow + b.up * 6 * u * u, b.p.z + (h(bi, k + 5) - 0.5) * b.size * 0.4);
        m.scale.set(r, r * (0.9 + 0.2 * k), r); m.rotation.set(u * 2 + k, u * 1.3, 0); m.material.opacity = fade * (k === 0 ? 1 : 0.9);
      }
      for (let k = 0; k < b.smoke && si < this.s.length; k++, si++) {
        const m = this.s[si], us = u - 0.15 - k * 0.12; if (us < 0 || us > b.smokeLife) { m.visible = false; continue; }
        const a = h(bi, k + 11) * 6.283, sp = b.size * (0.15 + 0.25 * h(bi, k + 3));
        m.visible = true; m.position.set(b.p.x + Math.cos(a) * sp * (1 + us), b.p.y + b.size * 0.5 + b.up * (3.5 + b.size * 0.5) * us, b.p.z + Math.sin(a) * sp * (1 + us));
        const r = b.size * (0.5 + 0.35 * us) * (0.7 + 0.5 * h(bi, k + 7)); m.scale.set(r, r * 0.8, r); m.material.opacity = 0.75 * (1 - us / b.smokeLife) * clamp(us / 0.3);
      }
    });
    for (; fi < this.f.length; fi++) this.f[fi].visible = false;
    for (; si < this.s.length; si++) this.s[si].visible = false;
  }
}
