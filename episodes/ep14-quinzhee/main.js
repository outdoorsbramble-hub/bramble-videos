import * as THREE from './node_modules/three/build/three.module.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const out = document.createElement('canvas'); out.width = W; out.height = H;
const ctx = out.getContext('2d');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 700);

// ---------------- timeline ----------------
export const SCENES = [
  ['hook', 0, 4.6], ['why', 4.6, 11.8], ['fix', 11.8, 17.0], ['gag', 17.0, 21.0], ['dig', 21.0, 28.4], ['end', 28.4, 35.4]];
const L14 = {
 "hook": "Bramble's snow hut just caved in, and it's nearly dark. What went wrong?",
 "why": "He dug it out right after piling it. Shoveled snow needs an hour or more to freeze back into one solid mass.",
 "fix": "Try two. Pile it, shape a dome, and push foot-long sticks in all over it.",
 "gag": "Biscuit! Those are measuring sticks, not fetch sticks.",
 "dig": "An hour later, he digs it out. Hit a stick? Stop. That wall is a foot thick. Then poke a vent in the roof.",
 "end": "Keep the bed higher than the door, to hold the warm air. Biscuit took the bed. Would you sleep in one?"
};
const VO = { hook: [0.15, 4.15, L14.hook], why: [4.72, 6.83, L14.why], fix: [11.92, 4.3, L14.fix], gag: [17.12, 2.78, L14.gag], dig: [21.12, 6.54, L14.dig], end: [28.52, 5.83, L14.end] };
// transition into each scene: flash | whip | dip | none
const TRANS = { why: 'flash', fix: 'whip', gag: 'whip', dig: 'dip', end: 'dip' };
window.TIMELINE = { SCENES, VO };

// ---------------- helpers ----------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const matCache = {};
function M(c, o = {}) { const k = c + JSON.stringify(o); return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o })); }
function B(c, o = {}) { return new THREE.MeshBasicMaterial({ color: c, ...o }); }
function mesh(g, m, x = 0, y = 0, z = 0, cast = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; }
function box(w, h, d, c, x = 0, y = 0, z = 0) { return mesh(new THREE.BoxGeometry(w, h, d), M(c), x, y, z); }
function jitter(g, amt, keepY0 = true) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k1 = Math.round(x * 100), k2 = Math.round(y * 100), k3 = Math.round(z * 100);
    const h1 = hash(k1 + k3 * 0.37, k2), h2 = hash(k2 + 11.3, k3 + k1 * 0.11), h3 = hash(k3 - 7.1, k1 + k2 * 0.7);
    p.setXYZ(i, x + (h1 - 0.5) * 2 * amt, (keepY0 && Math.abs(y) < 1e-4) ? y : y + (h2 - 0.5) * 2 * amt, z + (h3 - 0.5) * 2 * amt);
  }
  const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
}
function gradTex(top, mid, bot) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot);
  x.fillStyle = gr; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------- colours ----------------
const SNOW = 0xeef4fb, JACKET = 0xc8312a, PANTS = 0x3b4a3a, BOOT = 0x3a2a20, SKIN = 0xeab48e, BEARD = 0xc4601f,
  HAT = 0x14857f, HAT2 = 0xf4ead2, MITT = 0x3a3f4a, PACK = 0x4f6b3a, BAG = 0x2f6f9e;
const plaid = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#c8312a'; x.fillRect(0, 0, 32, 32); x.fillStyle = 'rgba(20,10,10,0.85)';
  x.fillRect(0, 10, 32, 6); x.fillRect(10, 0, 6, 32); x.fillStyle = 'rgba(20,10,10,0.35)'; x.fillRect(0, 26, 32, 2); x.fillRect(26, 0, 2, 32);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const lensMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
const PLAID = new THREE.MeshLambertMaterial({ map: plaid, flatShading: true });
function pbox(w, h, d, x = 0, y = 0, z = 0) { return mesh(new THREE.BoxGeometry(w, h, d), PLAID, x, y, z); }

// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 120;
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const glow = new THREE.PointLight(0xffa64d, 0, 14, 1.6); scene.add(glow);
const candleL = new THREE.PointLight(0xffa850, 0, 9, 1.4); scene.add(candleL);

// ---------------- world ----------------
const world = new THREE.Group(); scene.add(world);
function groundH(x, z) {
  const r = Math.hypot(x, z);
  let h = -0.15 * clamp(r - 8, 0, 34);
  h += ((vnoise(x * 0.06, z * 0.06) - 0.5) * 3.2 + (vnoise(x * 0.17 + 5, z * 0.17) - 0.5) * 0.9) * sstep(9, 22, r);
  h += Math.max(0, r - 48) * 0.45 * (0.5 + vnoise(x * 0.04, z * 0.04));
  return h;
}
{
  const g = new THREE.PlaneGeometry(300, 300, 110, 110); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundH(x, z) + (hash(x, z) - 0.5) * 0.12); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color();
  for (let i = 0; i < n.attributes.position.count; i += 3) {
    const x = n.attributes.position.getX(i), z = n.attributes.position.getZ(i);
    c.set(SNOW).lerp(new THREE.Color(0xd6e3f2), vnoise(x * 0.3, z * 0.3) * 0.6);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false);
  world.add(m);
}
// mountains
for (let i = 0; i < 16; i++) {
  const a = i / 16 * Math.PI * 2 + rnd() * 0.3, r = 95 + rnd() * 40, h = 30 + rnd() * 30, rad = 20 + rnd() * 14;
  let g = new THREE.ConeGeometry(rad, h, 7, 4); g = jitter(g, 2.2, false);
  const col = new Float32Array(g.attributes.position.count * 3); const c = new THREE.Color();
  for (let j = 0; j < g.attributes.position.count; j += 3) {
    const y = (g.attributes.position.getY(j) + g.attributes.position.getY(j + 1) + g.attributes.position.getY(j + 2)) / 3;
    const ny = (y + h / 2) / h; c.set(ny > 0.45 + hash(j, i) * 0.2 ? 0xf4f8fc : 0x6c7a8e);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (j + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  world.add(mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), x, groundH(x, z) + h / 2 - 4, z, false));
}
// trees
const treeG = [new THREE.ConeGeometry(1.4, 2.2, 6), new THREE.ConeGeometry(1.1, 1.9, 6), new THREE.ConeGeometry(0.75, 1.6, 6)];
const capG = [new THREE.ConeGeometry(0.75, 0.9, 6), new THREE.ConeGeometry(0.6, 0.8, 6), new THREE.ConeGeometry(0.42, 0.7, 6)];
const trunkG = new THREE.CylinderGeometry(0.18, 0.24, 1.2, 5);
function tree(x, z, s) {
  const t = new THREE.Group(); t.add(mesh(trunkG, M(0x5a3d2b), 0, 0.5, 0));
  for (let k = 0; k < 3; k++) { t.add(mesh(treeG[k], M(0x2d5a3f), 0, 1.6 + k * 1.15, 0)); t.add(mesh(capG[k], M(0xf2f7fc), 0, 2.15 + k * 1.15, 0, false)); }
  t.position.set(x, groundH(x, z) - 0.2, z); t.scale.setScalar(s); t.rotation.y = rnd() * 6; return t;
}
for (let i = 0; i < 110; i++) {
  const a = rnd() * Math.PI * 2, r = 14 + rnd() * 70; const x = Math.cos(a) * r, z = Math.sin(a) * r;
  // keep the trek corridor and the front of the cave clear
  if (x < 2 && x > -16 && z > 5 && z < 30) continue;
  if (Math.abs(x) < 7 && z > 0 && z < 22) continue;
  world.add(tree(x, z, 0.9 + rnd() * 0.9));
}

// ---------------- snow drift / cave exterior ----------------
const RX = 4.6, RY = 2.8, RZ = 4.2;
function moundH(x, z) { const q = 1 - (x / RX) ** 2 - (z / RZ) ** 2; return q > 0 ? RY * Math.sqrt(q) : 0; }
const cave = new THREE.Group(); world.add(cave);
{
  let g = new THREE.SphereGeometry(1, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(RX, RY, RZ);
  g = jitter(g, 0.14); cave.add(mesh(g, M(0xf3f7fc)));
}
const holeMat = B(0x1d2a40);
const hole = mesh(new THREE.CircleGeometry(1.0, 14, 0, Math.PI), holeMat, 0, 0.02, 4.48, false); cave.add(hole);
let rimG = new THREE.TorusGeometry(1.0, 0.2, 5, 10, Math.PI); const rim = mesh(rimG, M(0xf6f9fd), 0, 0.02, 4.48); cave.add(rim);
const ramp = mesh(new THREE.BoxGeometry(2.0, 0.05, 2.2), M(0xd5e2f0), 0, 0.01, 5.5, false); cave.add(ramp);
const spoilG = jitter(new THREE.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0.08);
const spoilL = mesh(spoilG, M(0xe9f0f8), -2.4, 0, 5.4), spoilR = mesh(spoilG, M(0xe9f0f8), 2.5, 0, 5.2); cave.add(spoilL, spoilR);
const vent = mesh(new THREE.CircleGeometry(0.16, 8), B(0x1a2436), 0.35, moundH(0.35, 0.3) + 0.04, 0.3, false); vent.rotation.x = -Math.PI / 2; cave.add(vent);
const patch = mesh(jitter(new THREE.SphereGeometry(0.7, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0.05), M(0xffffff), -0.2, moundH(-0.2, -0.1) - 0.15, -0.1); patch.scale.y = 0.4; cave.add(patch);
const shovelStuck = new THREE.Group(); cave.add(shovelStuck);
const poles = new THREE.Group(); cave.add(poles);
for (const sgn of [-1, 1]) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), M(0x9aa3ad), 0, 0.9, 0)); g.add(box(0.5, 0.32, 0.03, 0xff6a13, 0.27, 1.62, 0)); g.rotation.z = sgn * 0.42; poles.add(g); }
poles.position.set(0.2, moundH(0.2, 0.6) - 0.3, 0.6);

// ---------------- person ----------------
function makePerson() {
  const root = new THREE.Group();
  // two-part legs: thigh -> knee -> shin -> ankle (boot stays level)
  const leg = (x) => { const g = new THREE.Group(); g.position.set(x, 0.95, 0); g.add(box(0.25, 0.5, 0.29, PANTS, 0, -0.23, 0));
    const knee = new THREE.Group(); knee.position.set(0, -0.45, 0); knee.add(box(0.23, 0.4, 0.27, PANTS, 0, -0.18, 0)); g.add(knee);
    const ank = new THREE.Group(); ank.position.set(0, -0.38, 0); ank.add(box(0.28, 0.2, 0.42, BOOT, 0, -0.05, 0.05)); knee.add(ank); g.knee = knee; g.ank = ank; return g; };
  const legL = leg(-0.15), legR = leg(0.15);
  const upper = new THREE.Group(); upper.position.set(0, 0.95, 0);
  upper.add(pbox(0.64, 0.8, 0.42, 0, 0.4, 0));
  upper.add(box(0.52, 0.14, 0.38, 0x2b2b2b, 0, 0.84, 0));
  upper.add(box(0.05, 0.62, 0.02, 0x1d1d1d, 0, 0.42, 0.215));
  const head = new THREE.Group(); head.position.set(0, 0.88, 0);
  head.add(box(0.42, 0.44, 0.42, SKIN, 0, 0.22, 0));
  head.add(box(0.47, 0.3, 0.16, BEARD, 0, 0.07, 0.19)); head.add(box(0.3, 0.12, 0.1, BEARD, 0, -0.1, 0.2));
  head.add(box(0.06, 0.2, 0.44, BEARD, -0.215, 0.24, 0)); head.add(box(0.06, 0.2, 0.44, BEARD, 0.215, 0.24, 0));
  const mouth = box(0.16, 0.045, 0.03, 0x5a2410, 0, 0.12, 0.275); head.add(mouth);
  head.add(box(0.46, 0.22, 0.46, HAT, 0, 0.5, 0));
  head.add(box(0.48, 0.1, 0.48, HAT2, 0, 0.41, 0));
  const bob = mesh(new THREE.IcosahedronGeometry(0.11, 0), M(HAT2), 0, 0.68, 0); head.add(bob);
  const eyes = [box(0.06, 0.06, 0.02, 0x1b1b1b, -0.1, 0.28, 0.215), box(0.06, 0.06, 0.02, 0x1b1b1b, 0.1, 0.28, 0.215)]; eyes.forEach(e => head.add(e));
  const brows = [box(0.12, 0.035, 0.03, BEARD, -0.1, 0.36, 0.215), box(0.12, 0.035, 0.03, BEARD, 0.1, 0.36, 0.215)]; brows.forEach(e => head.add(e));
  for (const gx of [-0.1, 0.1]) { const r = mesh(new THREE.TorusGeometry(0.075, 0.016, 4, 10), M(0x1b1b1b), gx, 0.28, 0.235, false); head.add(r); }
  head.add(box(0.06, 0.02, 0.02, 0x1b1b1b, 0, 0.29, 0.235));
  for (const gx of [-0.1, 0.1]) head.add(mesh(new THREE.CircleGeometry(0.068, 10), lensMat, gx, 0.28, 0.238, false));
  head.add(box(0.09, 0.1, 0.07, 0xd98a6e, 0, 0.2, 0.25));
  head.add(box(0.07, 0.05, 0.02, 0xe98f80, -0.17, 0.19, 0.215)); head.add(box(0.07, 0.05, 0.02, 0xe98f80, 0.17, 0.19, 0.215));
  upper.add(head);
  // two-part arms: upper arm -> elbow -> forearm + mitt (props attach to .fore)
  const arm = (x) => { const g = new THREE.Group(); g.position.set(x, 0.72, 0); g.add(pbox(0.2, 0.4, 0.22, 0, -0.15, 0));
    const fore = new THREE.Group(); fore.position.set(0, -0.34, 0); fore.add(pbox(0.19, 0.3, 0.21, 0, -0.13, 0)); fore.add(box(0.23, 0.2, 0.25, MITT, 0, -0.34, 0)); g.add(fore); g.fore = fore; return g; };
  const armL = arm(-0.42), armR = arm(0.42);
  upper.add(armL, armR);
  const pack = new THREE.Group(); pack.add(box(0.54, 0.68, 0.3, PACK, 0, 0.42, -0.36));
  const roll = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.7, 7), M(0x8b5a2b), 0, 0.85, -0.36); roll.rotation.z = Math.PI / 2; pack.add(roll);
  upper.add(pack);
  root.add(legL, legR, upper);
  const bag = new THREE.Group(); bag.add(box(0.72, 0.42, 1.8, BAG, 0, 0.21, 0.75)); bag.add(box(0.74, 0.12, 0.5, 0xa33a26, 0, 0.42, 0.2));
  bag.position.set(0, 0.0, 0); bag.visible = false; root.add(bag);
  return { root, legL, legR, upper, head, armL, armR, pack, bag, eyes, mouth, brows, bob, walkAmt: 0 };
}
function pose(p, o = {}) {
  const lL = o.lL || 0, lR = o.lR || 0, aL = o.aL || 0, aR = o.aR || 0;
  p.legL.rotation.set(lL, 0, 0); p.legR.rotation.set(lR, 0, 0);
  // knees: given, or a natural bend on the trailing leg; ankles keep the boots level
  const kL = o.kL != null ? o.kL : 0.06 + Math.max(0, lL) * 0.9, kR = o.kR != null ? o.kR : 0.06 + Math.max(0, lR) * 0.9;
  p.legL.knee.rotation.x = kL; p.legR.knee.rotation.x = kR; p.legL.ank.rotation.x = -(lL + kL) * 0.85; p.legR.ank.rotation.x = -(lR + kR) * 0.85;
  p.armL.rotation.set(aL, 0, o.aLz || 0.08); p.armR.rotation.set(aR, 0, o.aRz || -0.08);
  // elbows: given, or a relaxed bend that grows as the arm swings forward
  p.armL.fore.rotation.set(o.eL != null ? o.eL : -0.18 + Math.min(0, aL) * 0.25, 0, 0); p.armR.fore.rotation.set(o.eR != null ? o.eR : -0.18 + Math.min(0, aR) * 0.25, 0, 0);
  p.upper.rotation.set(o.lean || 0, o.twist || 0, 0); p.head.rotation.set(o.hx || 0, o.hy || 0, 0);
}
const man = makePerson(); scene.add(man.root);
// shovel (held in right hand)
function makeShovel() {
  const s = new THREE.Group();
  s.add(box(0.06, 0.06, 1.35, 0x6d4a2e, 0, 0, 0.55));
  s.add(box(0.22, 0.06, 0.06, 0x222222, 0, 0, -0.12));
  const blade = box(0.42, 0.04, 0.46, 0xd83b2c, 0, -0.02, 1.38); s.add(blade); return s;
}
const shovel = makeShovel(); shovel.position.set(0, -0.34, 0); man.armR.fore.add(shovel);
const shovel2 = makeShovel(); shovel2.rotation.x = -Math.PI / 2 + 0.25; shovel2.position.set(2.35, 0.6, 4.9); world.add(shovel2);
// probe
const probe = new THREE.Group(); world.add(probe);
for (let i = 0; i < 12; i++) probe.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 6), M(i % 2 ? 0xd23b2b : 0xd9dde3), 0, i * 0.3 + 0.15, 0));
// sled + rope
const sled = new THREE.Group(); sled.add(box(0.75, 0.18, 1.5, 0xe8642c, 0, 0.09, 0)); sled.add(box(0.6, 0.4, 0.9, 0x3a5d86, 0, 0.38, -0.1)); sled.add(box(0.62, 0.2, 0.3, 0x8b5a2b, 0, 0.66, 0.2)); world.add(sled);
const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const rope = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0x333333 })); world.add(rope);
const prints = []; const printG = new THREE.CircleGeometry(0.17, 6); printG.rotateX(-Math.PI / 2);
for (let i = 0; i < 30; i++) { const m = mesh(printG, B(0xbccbe0), 0, 0, 0, false); world.add(m); prints.push(m); }
// snow chunks pool
const chunkG = new THREE.IcosahedronGeometry(0.16, 0); const chunks = [];
for (let i = 0; i < 40; i++) { const m = mesh(chunkG, M(0xf6f9fd), 0, 0, 0, true); scene.add(m); chunks.push(m); }

// ---------------- Biscuit (husky pup) ----------------
function makeDog() {
  const root = new THREE.Group(); const G = 0x7d8a9c, Wt = 0xf3f1ec;
  root.add(box(0.42, 0.36, 0.78, G, 0, 0.55, 0)); root.add(box(0.36, 0.14, 0.7, Wt, 0, 0.38, 0.02));
  // two-part legs: upper -> joint (.lower) -> shin + paw, so trots fold at the knee/hock instead of swinging stiff blocks
  const legs = []; for (const [x, z] of [[-0.13, 0.26], [0.13, 0.26], [-0.13, -0.26], [0.13, -0.26]]) { const l = new THREE.Group(); l.position.set(x, 0.42, z);
    l.add(box(0.13, 0.23, 0.14, z < 0 ? G : Wt, 0, -0.1, 0)); const lo = new THREE.Group(); lo.position.set(0, -0.2, 0); lo.add(box(0.11, 0.19, 0.12, Wt, 0, -0.09, 0)); lo.add(box(0.13, 0.06, 0.17, Wt, 0, -0.19, 0.025)); l.add(lo); l.lower = lo; root.add(l); legs.push(l); }
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.42); const eyes = [], ears = [];
  head.add(box(0.4, 0.34, 0.36, G, 0, 0, 0)); head.add(box(0.3, 0.14, 0.04, Wt, 0, -0.02, 0.18));
  head.add(box(0.22, 0.11, 0.2, Wt, 0, -0.055, 0.26)); head.add(box(0.09, 0.07, 0.06, 0x111111, 0, -0.03, 0.37));
  // hinged jaw (open for howls/barks/panting) with a dark mouth and pink tongue behind it
  const jaw = new THREE.Group(); jaw.position.set(0, -0.11, 0.17); jaw.add(box(0.2, 0.05, 0.2, Wt, 0, -0.02, 0.09)); jaw.add(box(0.12, 0.02, 0.13, 0xe0707a, 0, 0.01, 0.08)); head.add(jaw);
  head.add(box(0.17, 0.06, 0.16, 0x2a1416, 0, -0.11, 0.25));
  for (const s of [-1, 1]) {
    const e1 = box(0.08, 0.08, 0.02, 0x59c4ff, s * 0.1, 0.06, 0.19), e2 = box(0.04, 0.05, 0.02, 0x101010, s * 0.1, 0.06, 0.2); head.add(e1, e2); eyes.push(e1, e2);
    const ear = new THREE.Group(); ear.position.set(s * 0.12, 0.16, -0.03); const ec = mesh(new THREE.ConeGeometry(0.08, 0.2, 4), M(G), 0, 0.09, 0); ec.rotation.y = Math.PI / 4; ear.add(ec); ear.add(box(0.06, 0.1, 0.01, 0xf0c8c0, 0, 0.07, 0.035)); head.add(ear); ears.push(ear);
  }
  head.add(box(0.26, 0.04, 0.03, Wt, 0, 0.12, 0.185));
  root.add(head);
  const tail = new THREE.Group(); tail.position.set(0, 0.72, -0.38); tail.add(box(0.1, 0.32, 0.1, G, 0, 0.14, 0)); const tip = box(0.11, 0.14, 0.1, Wt, 0, 0.32, 0.06); tail.add(tip); tail.rotation.x = -0.5; root.add(tail);
  return { root, legs, head, tail, eyes, jaw, ears };
}
const dog = makeDog(); scene.add(dog.root);
const stump = new THREE.Group(); stump.add(mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.8, 7), M(0x6b4a33), 0, 0.4, 0)); stump.add(mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 7), M(0xf4f8fc), 0, 0.82, 0)); scene.add(stump);

// ---------------- moose ----------------
function makeMoose() {
  const root = new THREE.Group(); const C = 0x4a2f20, D = 0x2a1b13, A = 0xcbb08a;
  root.add(box(1.1, 1.15, 2.3, C, 0, 2.05, 0)); root.add(box(0.95, 0.55, 0.95, C, 0, 2.72, 0.6));
  const legs = [];
  for (const [x, z] of [[-0.36, 0.85], [0.36, 0.85], [-0.36, -0.85], [0.36, -0.85]]) {
    const g = new THREE.Group(); g.position.set(x, 1.55, z); g.add(box(0.22, 1.5, 0.26, D, 0, -0.75, 0)); g.add(box(0.27, 0.16, 0.32, 0x15100c, 0, -1.47, 0.02)); root.add(g); legs.push(g);
  }
  const neck = box(0.55, 0.75, 0.65, C, 0, 2.5, 1.3); neck.rotation.x = -0.6; root.add(neck);
  const head = new THREE.Group(); head.position.set(0, 2.55, 1.65);
  head.add(box(0.52, 0.55, 0.75, C, 0, 0, 0.3)); head.add(box(0.48, 0.46, 0.55, 0x3b261a, 0, -0.1, 0.82));
  head.add(box(0.1, 0.42, 0.14, D, 0, -0.5, 0.35));
  head.add(box(0.06, 0.07, 0.04, 0x0b0b0b, -0.27, 0.08, 0.5)); head.add(box(0.06, 0.07, 0.04, 0x0b0b0b, 0.27, 0.08, 0.5));
  for (const s of [-1, 1]) {
    head.add(box(0.12, 0.3, 0.08, C, s * 0.3, 0.32, 0.05));
    const an = new THREE.Group(); an.position.set(s * 0.28, 0.3, 0.1);
    an.add(box(0.45, 0.08, 0.1, A, s * 0.22, 0.02, 0));
    const palm = box(0.75, 0.07, 0.5, A, s * 0.62, 0.12, 0); palm.rotation.z = s * 0.35; an.add(palm);
    for (let k = 0; k < 4; k++) an.add(box(0.07, 0.22, 0.07, A, s * (0.4 + k * 0.17), 0.33 + k * 0.05, -0.15 + k * 0.08));
    head.add(an);
  }
  root.add(head); return { root, legs, head };
}
const moose = makeMoose(); scene.add(moose.root);
function mooseWalk(m, ph, amt = 0.45) { m.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * amt); }

// ---------------- cutaway diorama ----------------
const dio = new THREE.Group(); scene.add(dio);
{
  const s = new THREE.Shape();
  s.moveTo(-6, -1.5); s.lineTo(6.2, -1.5); s.lineTo(6.2, 0); s.lineTo(4.95, 0); s.lineTo(4.65, -0.9); s.lineTo(1.6, -0.9); s.lineTo(1.6, 0.25); s.lineTo(-1.9, 0.25);
  for (let i = 0; i <= 18; i++) { const a = Math.PI - (Math.PI - 0.432) * i / 18; s.lineTo(0.05 + 1.95 * Math.cos(a), 0.25 + 1.55 * Math.sin(a)); }
  s.lineTo(2.6, 0.0); s.lineTo(4.0, 0.0);
  const a0 = Math.acos(4.02 / 4.8);
  for (let i = 0; i <= 22; i++) { const a = a0 + (Math.PI - a0) * i / 22; s.lineTo(4.8 * Math.cos(a), 2.9 * Math.sin(a)); }
  s.lineTo(-6, 0); s.lineTo(-6, -1.5);
  let g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }); g.computeVertexNormals();
  { const m_ = new THREE.Mesh(g, [M(0x9ec3e8), M(0xf3f7fc)]); m_.castShadow = m_.receiveShadow = true; dio.add(m_); }
  const s2 = new THREE.Shape(); s2.moveTo(-6, -1.5); s2.lineTo(6.2, -1.5); s2.lineTo(6.2, 0);
  for (let i = 0; i <= 22; i++) { const a = (Math.PI) * i / 22; s2.lineTo(4.8 * Math.cos(a), 2.9 * Math.sin(a)); }
  s2.lineTo(-6, 0);
  const g2 = new THREE.ExtrudeGeometry(s2, { depth: 0.6, bevelEnabled: false }); const back = mesh(g2, M(0xb8cde6)); back.position.z = -0.6; dio.add(back);
  dio.add(box(12.6, 0.7, 3.8, 0x6b4d3a, 0.1, -1.85, 1.1));
  dio.add(box(13, 0.25, 4.2, 0x3b2a20, 0.1, -2.3, 1.1));
}
const dioMan = makePerson(); dio.add(dioMan.root);
const dioDog = makeDog(); dio.add(dioDog.root); dioDog.legs.forEach(l => l.visible = false);
const warmDots = [], coldDots = [];
for (let i = 0; i < 26; i++) { const m = mesh(new THREE.OctahedronGeometry(0.075, 0), B(0xff9a3c), 0, 0, 0, false); dio.add(m); warmDots.push(m); }
for (let i = 0; i < 26; i++) { const m = mesh(new THREE.OctahedronGeometry(0.075, 0), B(0x4fb3ff), 0, 0, 0, false); dio.add(m); coldDots.push(m); }
const coldPath = [[1.2, 0.45], [1.9, 0.2], [2.05, -0.45], [2.5, -0.62], [4.5, -0.62], [5.0, -0.2], [5.9, 0.25]];
function along(path, s) {
  const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(d); tot += d; }
  let d = s * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const f = d / L[i]; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; } d -= L[i]; }
  return path[path.length - 1];
}

// ---------------- candle (shared by diorama and interior) ----------------
function makeCandle() {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.22, 7), M(0xf7efd8), 0, 0.11, 0));
  const f = mesh(new THREE.ConeGeometry(0.05, 0.16, 6), B(0xffc75a), 0, 0.3, 0, false); g.add(f); g.flame = f; return g;
}
const dioCandle = makeCandle(); dio.add(dioCandle);

// ---------------- interior ----------------
const inner = new THREE.Group(); scene.add(inner);
const DR = 3.0, DY = 0.9;
const domeMat = new THREE.MeshLambertMaterial({ color: 0xc6dbf0, flatShading: true, side: THREE.BackSide });
let domeG = new THREE.SphereGeometry(DR, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2); domeG.scale(1, DY, 1); domeG = jitter(domeG, 0.07);
const dome = mesh(domeG, domeMat, 0, 0, 0, false); inner.add(dome);
let domeHG = new THREE.SphereGeometry(DR, 16, 9, 0, Math.PI * 2, 0.32, Math.PI / 2 - 0.32); domeHG.scale(1, DY, 1); domeHG = jitter(domeHG, 0.07);
const domeHoled = mesh(domeHG, domeMat, 0, 0, 0, false); inner.add(domeHoled);
const holeR = DR * Math.sin(0.32), holeY = DR * Math.cos(0.32) * DY;
const rimChunks = new THREE.Group(); inner.add(rimChunks);
for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; const m = mesh(new THREE.IcosahedronGeometry(0.08 + hash(i, 3) * 0.05, 0), M(0xe8f0fa, { emissive: 0x3a4658 }), Math.cos(a) * holeR, holeY - 0.03, Math.sin(a) * holeR, false); m.rotation.set(i, i * 2, 0); rimChunks.add(m); }
{
  let fg = new THREE.CircleGeometry(DR + 0.05, 16); fg.rotateX(-Math.PI / 2); fg = jitter(fg, 0.04, false); inner.add(mesh(fg, M(0xd7e6f5), 0, 0, 0, false));
  const door = mesh(new THREE.CircleGeometry(0.6, 10, 0, Math.PI), B(0x0c1424), -2.1, 0.0, 2.1, false); door.lookAt(0, 0, 0); inner.add(door);
  inner.add(box(0.6, 0.45, 0.5, 0xd2e2f2, -1.05, 0.22, 0.85));
  inner.add(box(0.55, 0.3, 0.45, 0x3a5d86, -1.6, 0.15, -1.5));
  inner.add(box(0.3, 0.42, 0.3, 0x3e6e45, 1.4, 0.21, -1.7));
}
const inCandle = makeCandle(); inCandle.position.set(-1.05, 0.45, 0.85); inner.add(inCandle);
const inMan = makePerson(); inner.add(inMan.root);
const inDog = makeDog(); inner.add(inDog.root);
const mug = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), M(0x2f6f9e), 0, -0.44, 0.12, false); inMan.armR.fore.add(mug);
const steam = []; for (let i = 0; i < 8; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.06, 0), B(0xffffff, { transparent: true, opacity: 0.5 }), 0, 0, 0, false); inner.add(m); steam.push(m); }
const hoofLeg = new THREE.Group(); hoofLeg.add(box(0.26, 2.2, 0.3, 0x2a1b13, 0, 1.1, 0)); hoofLeg.add(box(0.32, 0.2, 0.36, 0x15100c, 0, 0.05, 0.02)); inner.add(hoofLeg);
const peekHead = makeMoose().head; inner.add(peekHead);
peekHead.add(box(0.08, 0.1, 0.04, 0x0b0b0b, -0.12, -0.12, 1.1)); peekHead.add(box(0.08, 0.1, 0.04, 0x0b0b0b, 0.12, -0.12, 1.1));
peekHead.add(box(0.1, 0.1, 0.06, 0xffffff, -0.27, 0.1, 0.52)); peekHead.add(box(0.1, 0.1, 0.06, 0xffffff, 0.27, 0.1, 0.52));
peekHead.add(box(0.06, 0.07, 0.08, 0x0b0b0b, -0.27, 0.1, 0.55)); peekHead.add(box(0.06, 0.07, 0.08, 0x0b0b0b, 0.27, 0.1, 0.55));
const peekLight = new THREE.PointLight(0xffb878, 0, 5, 1.0); inner.add(peekLight);
peekHead.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = o.material.color.clone().multiplyScalar(0.55); } }); peekHead.scale.setScalar(1.15);

const puffs = []; for (let i = 0; i < 10; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.12, 1), B(0xffffff, { transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0, false); scene.add(m); puffs.push(m); }
// ---------------- snowfall + wind streaks ----------------
const NS = 3200; const sBase = new Float32Array(NS * 3); for (let i = 0; i < NS * 3; i++) sBase[i] = rnd();
const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const snowPts = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, map: dot, transparent: true, depthWrite: false })); snowPts.frustumCulled = false; scene.add(snowPts);
const NW = 160; const wBase = new Float32Array(NW * 4); for (let i = 0; i < NW * 4; i++) wBase[i] = rnd();
const wGeo = new THREE.BufferGeometry(); wGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NW * 6), 3));
const streaks = new THREE.LineSegments(wGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })); streaks.frustumCulled = false; scene.add(streaks);
function updateSnow(t, center, o) {
  const p = sGeo.attributes.position.array; const S = o.box || 26, Hh = o.h || 18;
  for (let i = 0; i < NS; i++) {
    if (i >= (o.n || NS)) { p[i * 3 + 1] = -999; continue; }
    const bx = sBase[i * 3], by = sBase[i * 3 + 1], bz = sBase[i * 3 + 2];
    const sp = 0.6 + bx * 0.8;
    let x = (bx * S + o.wind * t * sp + Math.sin(t * 2 + by * 20) * 0.3) % S; if (x < 0) x += S;
    let y = (by * Hh - o.fall * t * sp) % Hh; if (y < 0) y += Hh;
    let z = (bz * S + (o.windz || 0) * t) % S; if (z < 0) z += S;
    p[i * 3] = center.x + x - S / 2; p[i * 3 + 1] = center.y + y - Hh / 2; p[i * 3 + 2] = center.z + z - S / 2;
  }
  sGeo.attributes.position.needsUpdate = true;
  const w = wGeo.attributes.position.array;
  for (let i = 0; i < NW; i++) {
    const a = wBase[i * 4], b = wBase[i * 4 + 1], c = wBase[i * 4 + 2], d = wBase[i * 4 + 3];
    let x = (a * 30 + o.wind * 4 * t * (0.7 + d)) % 30; if (x < 0) x += 30;
    const L = 1 + d * 2.5;
    const X = center.x + x - 15, Y = center.y + b * 10 - 4, Z = center.z + c * 22 - 11;
    w.set([X, Y, Z, X - L * Math.sign(o.wind || 1), Y + 0.05, Z], i * 6);
  }
  wGeo.attributes.position.needsUpdate = true;
}

// ---------------- moods ----------------
const MOODS = {
  dusk: { bg: gradTex('#3c5577', '#7c93b3', '#a9bbd1'), fog: [0x8aa0bc, 6, 70], hemi: [0xa9bcd8, 0x4b5a72, 1.7], sun: [0xc9d8f0, 1.1, [-12, 18, 10]] },
  day: { bg: gradTex('#7d9cc0', '#bccde0', '#dfe7f0'), fog: [0xd2dde9, 25, 190], hemi: [0xeef3fa, 0x8496b0, 2.1], sun: [0xfff2dc, 2.0, [18, 26, 14]] },
  night: { bg: gradTex('#070c18', '#142039', '#233452'), fog: [0x1c2a45, 6, 55], hemi: [0x4a5f8a, 0x0e1526, 0.9], sun: [0x9fb6e6, 0.55, [-10, 20, 6]] },
  dawn: { bg: gradTex('#5d7fb4', '#f0b48a', '#ffd7a8'), fog: [0xf3c9a3, 30, 200], hemi: [0xffe2c8, 0x7a7fa0, 1.9], sun: [0xffb070, 2.6, [-30, 9, 6]] },
  studio: { bg: gradTex('#14243d', '#2d4b73', '#5b7fa8'), fog: [0xc8d6e6, 40, 120], hemi: [0xf2f6fc, 0x8a9ab4, 1.9], sun: [0xffffff, 1.8, [8, 14, 16]] },
  overcast: { bg: gradTex('#7f8ea2', '#aeb9c7', '#ccd5de'), fog: [0xbfc9d4, 18, 150], hemi: [0xe8edf3, 0x76849a, 2.0], sun: [0xeef0ff, 1.25, [10, 22, 12]] },
  golden: { bg: gradTex('#6286b8', '#e6b48c', '#f7d3a8'), fog: [0xeccaa8, 30, 190], hemi: [0xffe6cc, 0x7d86a8, 1.8], sun: [0xffc184, 2.4, [-22, 11, 14]] },
  cave: { bg: gradTex('#050810', '#0a1020', '#0f1628'), fog: [0x0f1628, 30, 60], hemi: [0x86a6d8, 0x3a4a6a, 1.1], sun: [0x000000, 0, [0, 10, 0]] },
};
function mood(k, focus) {
  const m = MOODS[k]; scene.background = m.bg; scene.fog = new THREE.Fog(...m.fog);
  hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2];
  sun.color.set(m.sun[0]); sun.intensity = m.sun[1];
  sun.position.set(focus.x + m.sun[2][0], focus.y + m.sun[2][1], focus.z + m.sun[2][2]); sun.target.position.copy(focus);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function look(pos, tgt, fov = 50) { camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(tgt); }
function shake(a, t) { camera.position.x += Math.sin(t * 61) * a; camera.position.y += Math.sin(t * 47 + 1) * a; }
function hideAll() {
  steam.forEach(s_ => s_.visible = false);
  world.visible = cave.visible = dio.visible = inner.visible = man.root.visible = moose.root.visible = false;
  sled.visible = rope.visible = probe.visible = shovel2.visible = false; prints.forEach(p => p.visible = false); chunks.forEach(c => { c.visible = false; c.material = M(0xf6f9fd); });
  dog.root.visible = false; stump.visible = false; poles.visible = false; lensMat.opacity = 0; snowPts.visible = streaks.visible = false; puffs.forEach(p => p.visible = false); glow.intensity = 0; candleL.intensity = 0; shovel.visible = false;
  hole.visible = rim.visible = ramp.visible = spoilL.visible = spoilR.visible = vent.visible = patch.visible = false;
  man.bag.visible = false; man.legL.visible = man.legR.visible = man.pack.visible = true; man.root.rotation.set(0, 0, 0); man.root.scale.setScalar(1);
  sun.castShadow = true; hideExtra();
}
function setEntrance(k) { hole.visible = rim.visible = ramp.visible = k > 0.01; hole.scale.setScalar(Math.max(k, 0.01)); rim.scale.setScalar(Math.max(k, 0.01)); }
function placeMan(x, z, ry, sink = 0.25) { man.root.position.set(x, groundH(x, z) - sink, z); man.root.rotation.y = ry; }

// trot: diagonal pairs; the lower leg folds while the leg swings forward (lift), stays straight while it pushes back
function dogWalk(d, ph, amt = 0.6) { d.legs.forEach((l, i) => { const p = ph + (i === 0 || i === 3 ? 0 : Math.PI); l.rotation.x = Math.sin(p) * amt;
  const lift = Math.max(0, -Math.cos(p)); l.lower.rotation.x = (i < 2 ? 1.1 : -0.9) * lift * amt * 1.4; }); }
// jaw 0..1 open; ears -1 (flat back) .. 0 (up) .. 1 (perked forward)
function dogFace(d, jaw = 0, ears = 0) { d.jaw.rotation.x = 0.55 * jaw; d.ears.forEach((e, i) => e.rotation.set(ears > 0 ? 0.25 * ears : 0.7 * ears, 0, (i ? -1 : 1) * 0.25 * Math.max(0, -ears))); }
function dogReset(d) { d.legs.forEach(l => { l.rotation.set(0, 0, 0); l.lower.rotation.set(0, 0, 0); }); d.head.rotation.set(0, 0, 0); dogFace(d, 0, 0); d.tail.rotation.set(-0.5, 0, 0); d.root.rotation.set(0, 0, 0); d.root.scale.setScalar(1); }
// ---------------- frozen lake set (reusable location) ----------------
const lake = new THREE.Group(); scene.add(lake);
const LK = { cx: 0, cz: -2, rx: 16, rz: 14 };
const INLET = new THREE.Vector3(-8.6, 0, -11.2), STREAM_DIR = new THREE.Vector3(-0.6, 0, -0.8).normalize();
const STREAM_A = new THREE.Vector3(-9.4, 0, -12.6), STREAM_B = STREAM_A.clone().add(STREAM_DIR.clone().multiplyScalar(40));
const lakeE = (x, z) => Math.hypot((x - LK.cx) / LK.rx, (z - LK.cz) / LK.rz);
function segDist(x, z, a, b) {
  const abx = b.x - a.x, abz = b.z - a.z; const k = clamp(((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz));
  return Math.hypot(x - (a.x + abx * k), z - (a.z + abz * k));
}
function lakeH(x, z) {
  const e = lakeE(x, z), out = Math.max(0, (e - 1) * 15);
  let h = -0.4 + sstep(-0.04, 0.07, e - 1) * 0.66 + Math.min(out, 30) * 0.07;
  h += ((vnoise(x * 0.09, z * 0.09) - 0.5) * 2.4 + (vnoise(x * 0.3 + 3, z * 0.3) - 0.5) * 0.4) * sstep(1.1, 1.8, e);
  h += Math.max(0, out - 45) * 0.4 * (0.5 + vnoise(x * 0.04, z * 0.04));
  const sd = segDist(x, z, STREAM_A.clone().sub(STREAM_DIR.clone().multiplyScalar(3)), STREAM_B);
  if (e > 0.9) h = lerp(-0.55, h, sstep(1.6, 4.8, sd));
  return h;
}
const greyK = (x, z) => 1 - sstep(3.5, 11, Math.hypot(x - INLET.x, z - INLET.z));
{
  const g = new THREE.PlaneGeometry(260, 260, 190, 190); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, lakeH(x, z) + (hash(x, z) - 0.5) * 0.1); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color();
  for (let i = 0; i < n.attributes.position.count; i += 3) {
    const x = n.attributes.position.getX(i), z = n.attributes.position.getZ(i), y = n.attributes.position.getY(i);
    c.set(SNOW).lerp(new THREE.Color(0xd3e0ef), vnoise(x * 0.3, z * 0.3) * 0.6);
    if (y < -0.2) c.set(0x6f7f8c);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  lake.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // ice sheet
  const ig = new THREE.PlaneGeometry(2 * LK.rx + 4, 2 * LK.rz + 4, 90, 80); ig.rotateX(-Math.PI / 2);
  const ip = ig.attributes.position;
  for (let i = 0; i < ip.count; i++) { const x = ip.getX(i) + LK.cx, z = ip.getZ(i) + LK.cz; ip.setY(i, lakeE(x, z) > 1.07 ? -1.2 : (hash(x * 3, z * 3) - 0.5) * 0.015); }
  const inn = ig.toNonIndexed(); inn.computeVertexNormals();
  const ic = new Float32Array(inn.attributes.position.count * 3); const cc = new THREE.Color();
  for (let i = 0; i < inn.attributes.position.count; i += 3) {
    const x = inn.attributes.position.getX(i) + LK.cx, z = inn.attributes.position.getZ(i) + LK.cz;
    cc.set(0x86b2cf).lerp(new THREE.Color(0x9ec7df), vnoise(x * 0.5, z * 0.5));
    const sn = sstep(0.52, 0.7, vnoise(x * 0.22 + 9, z * 0.22)); cc.lerp(new THREE.Color(0xe4edf5), sn * 0.85);
    cc.lerp(new THREE.Color(0x66737c), greyK(x, z) * 0.85);
    for (let k = 0; k < 3; k++) ic.set([cc.r, cc.g, cc.b], (i + k) * 3);
  }
  inn.setAttribute('color', new THREE.BufferAttribute(ic, 3));
  const ice = mesh(inn, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 70, specular: 0x5a6a7a }), LK.cx, 0, LK.cz, false); lake.add(ice);
  // open water at the inlet + stream
  const ow = mesh(new THREE.CircleGeometry(1.9, 11).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x1a3243, shininess: 90, specular: 0x8899aa, flatShading: true }), INLET.x, 0.012, INLET.z, false); lake.add(ow);
  const sg = new THREE.PlaneGeometry(5.2, 44); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 22);
  const st = mesh(sg, new THREE.MeshPhongMaterial({ color: 0x23404f, shininess: 90, specular: 0x8899aa }), STREAM_A.x + 1.2 * STREAM_DIR.x, -0.36, STREAM_A.z + 1.2 * STREAM_DIR.z, false);
  st.rotation.y = Math.atan2(STREAM_DIR.x, STREAM_DIR.z); lake.add(st);
  // mountains
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2 + rnd() * 0.3, r = 100 + rnd() * 30, h = 32 + rnd() * 30, rad = 20 + rnd() * 14;
    let mg = new THREE.ConeGeometry(rad, h, 7, 4); mg = jitter(mg, 2.2, false);
    const mc = new Float32Array(mg.attributes.position.count * 3);
    for (let j = 0; j < mg.attributes.position.count; j += 3) {
      const y = (mg.attributes.position.getY(j) + mg.attributes.position.getY(j + 1) + mg.attributes.position.getY(j + 2)) / 3;
      c.set((y + h / 2) / h > 0.45 + hash(j, i + 40) * 0.2 ? 0xf4f8fc : 0x6c7a8e); for (let k = 0; k < 3; k++) mc.set([c.r, c.g, c.b], (j + k) * 3);
    }
    mg.setAttribute('color', new THREE.BufferAttribute(mc, 3));
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    lake.add(mesh(mg, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), x, lakeH(x, z) + h / 2 - 4, z, false));
  }
  // shore trees, rocks
  for (let i = 0; i < 170; i++) {
    const a = rnd() * Math.PI * 2, r = 1.12 + rnd() * 2.6; const x = LK.cx + Math.cos(a) * LK.rx * r, z = LK.cz + Math.sin(a) * LK.rz * r;
    if (segDist(x, z, STREAM_A, STREAM_B) < 3.2) continue;
    if (x > -3 && x < 9 && z > 11 && z < 24) continue;
    const t_ = tree(x, z, 0.9 + rnd() * 1.0); t_.position.y = lakeH(x, z) - 0.2; lake.add(t_);
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = 1.04 + rnd() * 0.25; const x = LK.cx + Math.cos(a) * LK.rx * r, z = LK.cz + Math.sin(a) * LK.rz * r;
    const rk = mesh(jitter(new THREE.IcosahedronGeometry(0.3 + rnd() * 0.45, 0), 0.06, false), M(0x7b8794), x, lakeH(x, z) + 0.05, z); rk.scale.y = 0.6; rk.rotation.y = rnd() * 6; lake.add(rk);
    lake.add(mesh(new THREE.IcosahedronGeometry(0.01, 0), M(SNOW), x, 0, z, false));
  }
}
// flowing water streaks + ripples at the inlet
const flow = []; for (let i = 0; i < 26; i++) { const m = mesh(new THREE.BoxGeometry(0.06, 0.01, 0.7), B(0xbfd6e6, { transparent: true, opacity: 0.6 }), 0, 0, 0, false); lake.add(m); flow.push(m); }
const ripples = []; for (let i = 0; i < 4; i++) { const m = mesh(new THREE.RingGeometry(0.9, 1.0, 20).rotateX(-Math.PI / 2), B(0xcfe2ef, { transparent: true, opacity: 0.5, depthWrite: false }), INLET.x, 0.02, INLET.z, false); lake.add(m); ripples.push(m); }
function updateWater(t) {
  flow.forEach((m, i) => { const s = (hash(i, 1) + t * 0.09) % 1; const along = 14 - s * 15.5, side = (hash(i, 2) - 0.5) * 2.0;
    const p = STREAM_A.clone().add(STREAM_DIR.clone().multiplyScalar(along)).add(V(STREAM_DIR.z, 0, -STREAM_DIR.x).multiplyScalar(side * (along < 0 ? 0.6 : 1)));
    m.position.set(p.x, along < 0 ? 0.03 : -0.3, p.z); m.rotation.y = Math.atan2(STREAM_DIR.x, STREAM_DIR.z); m.material.opacity = 0.55 * sstep(0, 0.1, s) * (1 - sstep(0.85, 1, s)); });
  ripples.forEach((m, i) => { const s = (t * 0.35 + i / 4) % 1; m.scale.setScalar(0.3 + s * 1.5); m.material.opacity = 0.45 * (1 - s); });
}
// hand ice auger
const auger = new THREE.Group(); scene.add(auger);
{
  auger.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 6), M(0x9aa3ad), 0, 0.6, 0));
  const th = box(0.55, 0.05, 0.05, 0x2a2a2a, 0, 1.18, 0); auger.add(th); auger.add(box(0.05, 0.16, 0.05, 0xd83b2c, 0.26, 1.25, 0));
  auger.add(box(0.05, 0.05, 0.3, 0x2a2a2a, 0, 0.92, 0.15)); auger.add(box(0.05, 0.14, 0.05, 0xd83b2c, 0, 0.98, 0.3));
  for (let i = 0; i < 6; i++) { const f = box(0.2, 0.025, 0.06, 0xb9c2cb, 0, 0.05 + i * 0.07, 0); f.rotation.y = i * 1.05; auger.add(f); }
}
const drillHole = mesh(new THREE.CircleGeometry(0.12, 10).rotateX(-Math.PI / 2), B(0x0e2232), 0, 0.016, 0, false); lake.add(drillHole);
const slush = mesh(new THREE.RingGeometry(0.12, 0.42, 12).rotateX(-Math.PI / 2), M(0xf2f7fb), 0, 0.014, 0, false); lake.add(slush);
// leash: a thin rod with a slight sag, from Bramble's hand to Biscuit's collar
const leashMat = M(0xd83b2c); const leash = [0, 1].map(() => { const m = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 5), leashMat, 0, 0, 0, false); scene.add(m); return m; });
const collar = mesh(new THREE.TorusGeometry(0.15, 0.035, 4, 10), M(0xd83b2c), 0, 0.76, 0.33, false); collar.rotation.x = Math.PI / 2 + 0.35; dog.root.add(collar);
const _up = V(0, 1, 0);
function rod(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(_up, d.normalize()); m.visible = true; }
function setLeash(p, d, sag = 0.15) {
  p.root.updateMatrixWorld(true); d.root.updateMatrixWorld(true);
  const a = p.armL.fore.localToWorld(V(0, -0.36, 0.05)), b = d.root.localToWorld(V(0, 0.72, 0.36));
  const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= sag; rod(leash[0], a, mid); rod(leash[1], mid, b);
}
// ice cracks: branching flat segments, revealed by radius
const crackG = new THREE.BoxGeometry(0.035, 0.004, 1); crackG.translate(0, 0, 0.5);
const crackMat = B(0xf4fbff); const cracks = [];
function buildCracks(cx, cz, sd) {
  let s_ = sd; const r_ = () => { s_ = (s_ * 16807) % 2147483647; return (s_ - 1) / 2147483646; };
  const segs = [];
  const grow = (x, z, ang, dist, depth, n) => { for (let i = 0; i < n; i++) { const L = 0.3 + r_() * 0.45; ang += (r_() - 0.5) * 0.9; segs.push([x, z, ang, L, dist]);
      x += Math.sin(ang) * L; z += Math.cos(ang) * L; dist += L; if (depth < 2 && r_() < 0.35) grow(x, z, ang + (r_() < 0.5 ? 0.9 : -0.9), dist, depth + 1, 2 + Math.floor(r_() * 2)); } };
  for (let k = 0; k < 6; k++) grow(cx, cz, k / 6 * Math.PI * 2 + r_() * 0.6, 0, 0, 4 + Math.floor(r_() * 3));
  return segs;
}
const CRACKS = buildCracks(0, 0, 4242);
for (let i = 0; i < CRACKS.length; i++) { const m = mesh(crackG, crackMat, 0, 0, 0, false); lake.add(m); cracks.push(m); }
function showCracks(cx, cz, r) {
  CRACKS.forEach((c, i) => { const [x, z, ang, L, d] = c; const m = cracks[i]; const k = clamp((r - d) / L); m.visible = k > 0.01;
    m.position.set(cx + x, 0.02, cz + z); m.rotation.set(0, ang, 0); m.scale.set(1, 1, k * L); });
}
// campfire + mug for the outdoor Bramble
const fire = new THREE.Group(); scene.add(fire);
{ const l1 = box(0.9, 0.14, 0.14, 0x5a3d2b, 0, 0.07, 0); l1.rotation.y = 0.5; const l2 = box(0.9, 0.14, 0.14, 0x4a3022, 0, 0.12, 0); l2.rotation.y = -0.6; fire.add(l1, l2);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; fire.add(mesh(new THREE.DodecahedronGeometry(0.13, 0), M(0x6d757e), Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55)); } }
fire.rocks = fire.children.slice(2, 9);
const flames = [[0xff7a1a, 0.2, 0.6, 0, 0], [0xffb02e, 0.14, 0.45, 0.08, 0.05], [0xffe07a, 0.08, 0.3, -0.06, -0.03]].map(([c, r, h, x, z]) => { const m = mesh(new THREE.ConeGeometry(r, h, 6), B(c), x, 0.15 + h / 2, z, false); fire.add(m); m.h0 = h; return m; });
const mugO = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), M(0x14857f), 0, -0.44, 0.12, false); man.armR.fore.add(mugO);
// slabs for the ice-strength chart
const slabClear = mesh(new THREE.BoxGeometry(1.6, 1, 1.4), new THREE.MeshPhongMaterial({ color: 0x7fc0e6, transparent: true, opacity: 0.78, shininess: 90, specular: 0x99aabb, flatShading: true }), 0, 0, 0); scene.add(slabClear);
const slabWhite = mesh(jitter(new THREE.BoxGeometry(1.6, 1, 1.4, 3, 2, 2), 0.02, false), M(0xe9eff5), 0, 0, 0); scene.add(slabWhite);
const water = mesh(new THREE.BoxGeometry(9, 0.5, 3.2), new THREE.MeshPhongMaterial({ color: 0x1f4a66, shininess: 60, flatShading: true }), 0, -0.25, 0); scene.add(water);
function hideExtra() {
  lake.visible = auger.visible = fire.visible = slabClear.visible = slabWhite.visible = water.visible = false; leash.forEach(l => l.visible = false);
  if (typeof kitHide === 'function') kitHide(); if (typeof kitHide7 === 'function') kitHide7(); if (typeof kitHide8 === 'function') kitHide8(); if (typeof kitHide9 === 'function') kitHide9(); if (typeof kitHide10 === 'function') kitHide10(); if (typeof kitHide11 === 'function') kitHide11(); if (typeof kitHide12 === 'function') kitHide12(); if (typeof kitHide13 === 'function') kitHide13(); if (typeof kitHide14 === 'function') kitHide14();
  mugO.visible = false; collar.visible = true; camp.visible = pot.visible = bowl.visible = bottle.visible = pour.visible = snowball.visible = false;
  forest.visible = mapM.visible = cloth.visible = whistle.visible = false; if (typeof mossKit !== 'undefined') mossKit.visible = compass.visible = false; torches.forEach(g => g.visible = false); if (typeof headlamp === 'function') headlamp(0);
  plinth.visible = waterSlab.visible = false; slices.forEach(m => m.visible = false); pot.scale.setScalar(1); snowball.scale.setScalar(1); man.root.scale.setScalar(1); dog.root.scale.setScalar(1); man.walkAmt = 0.15; inMan.walkAmt = 0.15; dog.root.position.y = 0;
}
// face rig: blinks, talking mouth when Bramble speaks, hat-bobble follow-through
const TALK = Object.entries(VO).filter(([k]) => k.startsWith('b_')).map(([, v]) => [v[0], v[0] + v[1]]);
function faceAnim(p, t, off) {
  const ph = (t + off) % 3.7; const bl = ph < 0.07 ? 1 - ph / 0.07 * 0.85 : ph < 0.15 ? 0.15 + (ph - 0.07) / 0.08 * 0.85 : 1;
  p.eyes.forEach(e => e.scale.y = Math.max(0.12, bl) * (1 - 0.72 * (p.squint || 0)));   // squint (ep11): eyes narrow, brows drop
  const talk = TALK.some(([a, b]) => t >= a && t < b);
  const open = talk ? Math.abs(Math.sin(t * 15)) * (0.55 + 0.45 * Math.sin(t * 4.3)) : 0;
  p.mouth.scale.set(talk ? 0.8 : 1, 1 + open * 2.6 + (p.chatter ? Math.abs(Math.sin(t * 38)) * 1.6 * p.chatter : 0), 1);
  p.brows.forEach((b, i) => { b.position.y = 0.36 + (talk ? 0.012 + 0.012 * Math.sin(t * 3.1) : 0) - 0.035 * (p.squint || 0); b.rotation.z = (i ? -1 : 1) * 0.25 * (p.squint || 0); });
  const a = p.walkAmt || 0; p.bob.position.set(Math.sin(t * 6.5) * 0.03 * a, 0.68 + Math.abs(Math.sin(t * 6.5)) * 0.035 * a, Math.cos(t * 6.5) * 0.02 * a);
}
function dogBlink(d, t, off) { if (d.sleep) { d.eyes.forEach(e => e.scale.y = 0.12); return; } const ph = (t + off) % 4.3; const k = (ph < 0.12 ? 0.15 : 1) * (1 - 0.7 * (d.squint || 0)); d.eyes.forEach(e => e.scale.y = Math.max(0.1, k)); }

// ---------------- life + camera (2026-12-21 owner feedback: smoother, less robotic, more dynamic camera) ----------------
// life(): small always-on secondary motion layered on top of every pose: breathing, idle head drift, arm sway, dog breathing,
// ear flicks and tail lift. Additive, so scene poses and reach() still decide the big shapes.
function life(t) {
  if (man.root.visible) { const b = Math.sin(t * 1.9); man.upper.rotation.x += 0.018 * b; man.upper.rotation.y += 0.02 * Math.sin(t * 0.37);
    man.head.rotation.x += 0.012 * Math.sin(t * 1.9 + 0.8) + 0.02 * Math.sin(t * 0.53); man.head.rotation.y += 0.035 * Math.sin(t * 0.41 + 1) + 0.015 * Math.sin(t * 1.3);
    man.armL.rotation.z += 0.022 * Math.sin(t * 1.9 + 0.5); man.armR.rotation.z -= 0.022 * Math.sin(t * 1.9 + 0.7); }
  if (dog.root.visible) { dog.root.scale.y *= 1 + 0.015 * Math.sin(t * 3.1); dog.head.rotation.y += 0.05 * Math.sin(t * 0.7 + 2); dog.head.rotation.z += 0.03 * Math.sin(t * 0.9);
    const fl = (t * 0.37) % 1; if (fl < 0.08) dog.ears[1].rotation.z -= Math.sin(fl / 0.08 * Math.PI) * 0.35; dog.tail.rotation.x += 0.08 * Math.sin(t * 2.3); }
}
// camLife(): a slow handheld drift on every shot so no frame is locked off. Set camStill = true in a scene to switch it off.
let camStill = false, camShake = 1;
function camLife(t) { if (camStill || camShake <= 0) return; const a = 0.006 * camShake;
  camera.rotateX(a * (Math.sin(t * 0.9) + 0.5 * Math.sin(t * 2.3 + 1))); camera.rotateY(a * (Math.sin(t * 0.7 + 2) + 0.5 * Math.sin(t * 1.9))); camera.rotateZ(a * 0.5 * Math.sin(t * 0.5 + 3)); }
// shots(): several camera set-ups inside one scene (hard cuts between them), each one moving. Entry: [t0, shot], shot =
//   { from: [pos, target], to: [pos, target], fov, fov1, ease }  (dolly / push / crane: positions are lerped)
//   { arc: { c, r, h, a0, a1 }, tgt, fov, ease }                 (orbit round c from angle a0 to a1, radius r, height h)
// Mix sizes: an establishing wide that shows the landscape (pos 10-16 m out, 4-6 m up, fov 48-55), a medium on the action,
// a low angle or a close-up for the reaction. Returns the index of the active shot (use it to time overlays).
function shots(u, list, end) {
  let i = 0; while (i + 1 < list.length && u >= list[i + 1][0]) i++;
  const [t0, s_] = list[i]; const t1 = i + 1 < list.length ? list[i + 1][0] : end; const k = (s_.ease || ease)(clamp((u - t0) / Math.max(0.01, t1 - t0)));
  let pos, tgt;
  if (s_.arc) { const { c, r, h, a0, a1 } = s_.arc; const a = lerp(a0, a1, k); pos = c.clone().add(V(Math.sin(a) * r, h, Math.cos(a) * r)); tgt = s_.tgt; }
  else { pos = s_.from[0].clone().lerp(s_.to ? s_.to[0] : s_.from[0], k); tgt = s_.from[1].clone().lerp(s_.to ? s_.to[1] : s_.from[1], k); }
  look(pos, tgt, lerp(s_.fov || 42, s_.fov1 || s_.fov || 42, k)); return i;
}
// ---------------- scenes ----------------
const S = {};
const R0 = V(2.2, 0, 13.6), R0i = V(1.6, 0, 10.4), R1 = V(-1.4, 0, 1.2), DSTOP = V(-3.6, 0, -3.6), BSTOP = V(-4.5, 0, -5.3);
const ROUTE = R1.clone().sub(R0i).normalize(), ROUTE2 = DSTOP.clone().sub(R1).normalize();
function lakeBase(md, focus) { mood(md, focus); lake.visible = true; drillHole.position.set(R0i.x + 0.5, 0.016, R0i.z - 0.4); slush.position.copy(drillHole.position); }
function walker(p, u, speed, phase = 5.6, carry = 0) {
  // walk cycle with counter-swinging arms, hip sway, shoulder twist and a head that stays level (ep06 feedback: less robotic)
  const ph = u * phase; p.walkAmt = 1; const s_ = Math.sin(ph), c_ = Math.cos(ph);
  pose(p, { lL: s_ * 0.5 * speed, lR: -s_ * 0.5 * speed, aL: carry ? -0.55 - carry : -s_ * 0.4 * speed, aR: s_ * 0.4 * speed, aLz: 0.12, aRz: -0.12,
    lean: 0.1 + 0.03 * Math.abs(c_) * speed, hx: -0.05 - 0.02 * Math.abs(c_) * speed, twist: -s_ * 0.12 * speed, hy: s_ * 0.1 * speed });
  p.root.rotation.z = s_ * 0.035 * speed;
  return Math.abs(s_) * 0.05 * speed;
}
function dogTrot(d, u, k = 1) { dogWalk(d, u * 10, 0.65 * k); d.tail.rotation.z = Math.sin(u * 11) * 0.3; return Math.abs(Math.sin(u * 10)) * 0.04 * k; }
function dogBrace(d, u, k) {
  d.legs[0].rotation.x = -0.55 * k; d.legs[1].rotation.x = -0.55 * k; d.legs[2].rotation.x = -0.15 * k; d.legs[3].rotation.x = -0.15 * k;
  d.root.rotation.x = -0.12 * k; d.head.rotation.set(0.15 * k, 0, 0); d.tail.rotation.set(-0.5 + 0.9 * k, 0, 0);
}
function faceTo(from, to) { return Math.atan2(to.x - from.x, to.z - from.z); }
// ---------------- winter camp kit (ep03): pot, bottle, bowl, grate, log seat, tent, yellow/dark snow ----------------
const camp = new THREE.Group(); scene.add(camp);
const F = V(0, 0, 6.0);
const metal = new THREE.MeshPhongMaterial({ color: 0x66707c, shininess: 70, specular: 0x777777, flatShading: true });
function makePot() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.26, 12, 1, true), metal); body.position.y = 0.13; body.castShadow = true; g.add(body);
  const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.205, 0.26, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0x23272d, side: THREE.BackSide })); ins.position.y = 0.13; g.add(ins);
  g.add(mesh(new THREE.CircleGeometry(0.21, 12).rotateX(-Math.PI / 2), M(0x23272d), 0, 0.006, 0, false));
  const rimT = mesh(new THREE.TorusGeometry(0.24, 0.014, 4, 14), metal, 0, 0.26, 0, false); rimT.rotation.x = Math.PI / 2; g.add(rimT);
  const bail = mesh(new THREE.TorusGeometry(0.24, 0.011, 4, 12, Math.PI), M(0x2a2a2a), 0, 0.26, 0, false); g.add(bail); g.bail = bail;
  const fill = mesh(new THREE.CircleGeometry(0.215, 12).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x3f7fae, shininess: 90, specular: 0x99aabb, flatShading: true }), 0, 0.03, 0, false); g.add(fill); g.fill = fill;
  const heap = mesh(jitter(new THREE.SphereGeometry(0.22, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0.025), M(0xf6f9fd), 0, 0.22, 0); g.add(heap); g.heap = heap;
  g.bub = []; for (let i = 0; i < 12; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.03, 0), B(0xdff2ff), 0, 0, 0, false); g.add(b); g.bub.push(b); }
  return g;
}
// level: water height in pot (0..0.24), snow: heap amount (0..1), boil: 0..1
function potState(p, level, snow, boil, t) {
  p.fill.visible = level > 0.005; p.fill.position.y = Math.max(level, 0.01);
  p.heap.visible = snow > 0.02; p.heap.scale.set(Math.min(1, 0.6 + snow * 0.4), Math.max(snow, 0.01), Math.min(1, 0.6 + snow * 0.4)); p.heap.position.y = Math.max(level, 0.05) + 0.0;
  p.bub.forEach((b, i) => { const ph = (t * (1.6 + hash(i, 3)) + hash(i, 1)) % 1; const a = i * 2.4 + t * 0.5, r = 0.04 + hash(i, 2) * 0.14;
    b.visible = boil > 0.05 && level > 0.05; b.position.set(Math.cos(a) * r, level + 0.01, Math.sin(a) * r); b.scale.setScalar(boil * (0.5 + Math.sin(ph * Math.PI) * 1.3)); });
}
const pot = makePot(); scene.add(pot);
const bottle = new THREE.Group(); bottle.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 8), M(0x2f7fc1), 0, 0, 0)); bottle.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 8), M(0x1d1d1d), 0, 0.17, 0));
man.armL.fore.add(bottle); bottle.position.set(0, -0.42, 0.12);
const pour = mesh(new THREE.CylinderGeometry(0.018, 0.012, 1, 6), B(0x9fd6ff, { transparent: true, opacity: 0.85 }), 0, 0, 0, false); scene.add(pour);
const snowball = mesh(new THREE.IcosahedronGeometry(0.12, 0), M(0xf6f9fd), 0, -0.42, 0.1); man.armR.fore.add(snowball);
const bowl = new THREE.Group(); bowl.add(mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.09, 10), metal, 0, 0.045, 0)); bowl.add(mesh(new THREE.CircleGeometry(0.15, 10).rotateX(-Math.PI / 2), M(0x4f93c4), 0, 0.08, 0, false)); scene.add(bowl);
const grate = new THREE.Group(); grate.add(box(0.62, 0.03, 0.5, 0x2a2a2a, 0, 0.5, 0)); for (const [x, z] of [[-0.28, -0.22], [0.28, -0.22], [-0.28, 0.22], [0.28, 0.22]]) grate.add(box(0.03, 0.5, 0.03, 0x2a2a2a, x, 0.25, z)); camp.add(grate); grate.position.copy(F);
{ const lg = mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.6, 7), M(0x6b4a33), 0, 0, 0); lg.rotation.z = Math.PI / 2; const seat = new THREE.Group(); seat.add(lg); lg.position.y = 0.2;
  seat.add(mesh(new THREE.CircleGeometry(0.2, 7), M(0xc79a6a), 0.81, 0.2, 0, false)); seat.children[1].rotation.y = Math.PI / 2;
  seat.position.set(F.x - 1.35, 0, F.z + 0.35); seat.rotation.y = 1.25; camp.add(seat);
  // tent
  const sh = new THREE.Shape(); sh.moveTo(-1.0, 0); sh.lineTo(1.0, 0); sh.lineTo(0, 1.25); sh.lineTo(-1.0, 0);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: 2.1, bevelEnabled: false }); tg.translate(0, 0, -1.05);
  const tent = new THREE.Group(); tent.add(mesh(tg, M(0xe8642c))); const door = mesh(new THREE.ShapeGeometry((() => { const d = new THREE.Shape(); d.moveTo(-0.42, 0); d.lineTo(0.42, 0); d.lineTo(0, 0.85); d.lineTo(-0.42, 0); return d; })()), B(0x3a1f12), 0, 0.01, 1.06, false); tent.add(door);
  tent.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 2.3), M(0x2a2a2a), 0, 1.25, 0));
  tent.position.set(-3.2, 0, 3.4); tent.rotation.y = 0.55; camp.add(tent);
  // firewood pile + pack
  for (let i = 0; i < 5; i++) { const w = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 6), M(i % 2 ? 0x6b4a33 : 0x5a3d2b), 0, 0, 0); w.rotation.z = Math.PI / 2; w.rotation.y = 0.2 * i; w.position.set(1.7 + (i % 3) * 0.05, 0.07 + Math.floor(i / 3) * 0.13, 4.9 + (i % 3) * 0.15); camp.add(w); }
  const pk = box(0.5, 0.65, 0.32, PACK, 1.55, 0.3, 6.9); pk.rotation.set(-0.25, 0.4, 0); camp.add(pk);
}
const YEL = V(2.5, 0, 8.8), DARK = V(3.5, 0, 8.1);
const yellowP = new THREE.Group(); yellowP.add(mesh(new THREE.CircleGeometry(0.36, 9).rotateX(-Math.PI / 2), M(0xe4c64a), 0, 0.07, 0, false)); yellowP.add(mesh(new THREE.CircleGeometry(0.17, 7).rotateX(-Math.PI / 2), M(0xcfa52a), 0.05, 0.075, 0.03, false)); yellowP.scale.z = 0.7; yellowP.position.copy(YEL); camp.add(yellowP);
const darkP = mesh(new THREE.CircleGeometry(0.42, 9).rotateX(-Math.PI / 2), M(0x6f6a64), DARK.x, 0.07, DARK.z, false); darkP.scale.z = 0.6; camp.add(darkP);
const rl = (p, v) => { p.root.updateMatrixWorld(true); return p.root.localToWorld(v); }, hl = (p, v) => { p.root.updateMatrixWorld(true); return p.head.localToWorld(v); };
const _v = new THREE.Vector3(), _m4 = new THREE.Matrix4();
// IK-lite: aim an arm so the mitt lands on a world point (bends the elbow when the point is close)
function reach(p, side, target, extra = {}) {
  const arm = side === 'L' ? p.armL : p.armR; p.root.updateMatrixWorld(true);
  const lt = target.clone().applyMatrix4(_m4.copy(arm.parent.matrixWorld).invert()); const d = lt.sub(arm.position);
  const dist = d.length(); d.normalize(); const sc = p.root.scale.x || 1; const L = 0.34;
  const b = Math.acos(clamp((2 * L * L - dist * dist) / (2 * L * L), -1, 1)); const bend = Math.PI - b;
  arm.rotation.set(Math.atan2(-d.z, -d.y) + bend / 2, 0, Math.asin(clamp(d.x, -1, 1)) + (extra.z || 0));
  arm.fore.rotation.set(-bend, 0, 0);
}
function handPos(p, side) { const f = (side === 'L' ? p.armL : p.armR).fore; p.root.updateMatrixWorld(true); return f.localToWorld(V(0, -0.36, 0.04)); }
function fireFx(t, u, on = 1, capped = false, at = F) {
  fire.visible = true; fire.position.copy(at); const fl = 1 + Math.sin(t * 21) * 0.15 + Math.sin(t * 33) * 0.1;
  flames.forEach((f, i) => { const sy = Math.max(0.01, on * fl * (1 + i * 0.1 * Math.sin(t * 17 + i))); f.scale.set(on * (capped ? 1.4 : 1), capped ? Math.min(sy, 0.55) : sy, on * (capped ? 1.4 : 1)); f.position.y = 0.15 + f.h0 * f.scale.y / 2; f.rotation.y = t * (i + 1); f.visible = on > 0.02; });
  glow.intensity = 7 * fl * on; glow.position.set(at.x, at.y + 0.8, at.z);
  puffs.forEach((c, j) => { const s = (t * 0.3 + j / puffs.length) % 1; c.visible = on > 0.5; c.material.opacity = 0.22 * (1 - s); c.position.set(at.x + Math.sin(j * 2 + t) * 0.25 * s, at.y + 0.9 + s * 2.6, at.z - s * 0.5); c.scale.setScalar(0.8 + s * 3); });
}
function campBase(md, focus) { mood(md, focus); world.visible = true; camp.visible = true; }
function crouch(p, o = {}) { pose(p, { lL: -1.3, lR: -1.25, kL: 2.2, kR: 2.15, lean: 0.35, ...o }); }
function sitDog(d) { d.legs.forEach((l, i) => { l.rotation.x = i < 2 ? 0.15 : -0.75; l.lower.rotation.x = i < 2 ? 0.2 : 1.7; }); d.root.rotation.x = -0.35; }
function lieDog(d) { d.legs.forEach((l, i) => { l.rotation.x = i < 2 ? -1.35 : 1.35; l.lower.rotation.x = i < 2 ? 0.2 : -0.3; }); d.root.rotation.x = 0; }
const breath = (p, t, every = 2.2, off = 0) => { const ph = ((t + off) % every) / 1.1; if (ph > 1) return; p.root.updateMatrixWorld(true); const m = p.head.localToWorld(V(0, 0.12, 0.45 + ph * 0.5));
  steam.slice(0, 4).forEach((s_, i) => { s_.visible = true; s_.parent !== scene && scene.attach(s_); s_.position.copy(m).add(V((i - 1.5) * 0.05 * ph, i * 0.03, 0)); s_.scale.setScalar(1 + ph * 2.5); s_.material.opacity = 0.22 * (1 - ph); }); };

// studio props (ep03): 12 slices of snow, plinth, water slab
const slices = []; for (let i = 0; i < 12; i++) { const m = mesh(jitter(new THREE.BoxGeometry(1.3, 0.1, 1.1, 3, 1, 3), 0.015, false), M(0xf3f7fc), 0, 0, 0); scene.add(m); slices.push(m); }
const plinth = box(5.2, 0.4, 2.6, 0x35587f, 0, -0.2, 0); scene.add(plinth);
const waterSlab = mesh(new THREE.BoxGeometry(1.3, 0.1, 1.1), new THREE.MeshPhongMaterial({ color: 0x3f8fcf, shininess: 90, specular: 0x99aabb, transparent: true, opacity: 0.9, flatShading: true }), 0, 0, 0); scene.add(waterSlab);
const H0 = V(-1.4, 0, 8.6);
// ---------------- dusk forest kit (ep04): dense pines, big pine with a low branch, log, headlamp, whistle, map, bright cloth, searchers' torches ----------------
const forest = new THREE.Group(); scene.add(forest);
const P = V(0, 0, 4);                      // where Bramble gets lost
const BIG = V(-1.7, 0, 2.6), LOGP = V(1.15, 0, 3.55);
{
  const spots = [[-4.2, -1.5, 1.5], [-2.6, -4.0, 1.7], [0.4, -3.2, 1.4], [2.8, -2.4, 1.6], [4.6, -0.2, 1.3], [-5.6, 2.2, 1.6], [5.8, 3.0, 1.5], [-0.9, -7.5, 1.9],
    [3.6, -6.8, 1.8], [-4.8, -6.0, 1.7], [7.2, -3.6, 1.9], [-7.6, -2.4, 1.8], [1.9, -10.5, 2.0], [-3.2, -11.0, 2.1], [6.0, -9.0, 2.0], [-8.0, 5.6, 1.7], [8.4, 6.4, 1.6],
    [-6.4, 9.6, 1.6], [6.8, 10.4, 1.7], [9.5, 0.5, 1.8], [-9.8, 0.8, 1.9], [0.0, -14.0, 2.2], [4.4, -13.0, 2.1], [-6.0, -13.5, 2.2]];
  for (const [x, z, k] of spots) forest.add(tree(x, z, k));
  // big pine: tall bare trunk so Bramble can sit against it; one low branch stub for the bright cloth
  const bp = new THREE.Group(); bp.add(mesh(new THREE.CylinderGeometry(0.26, 0.38, 3.4, 7), M(0x5a3d2b), 0, 1.7, 0));
  for (let k = 0; k < 4; k++) { bp.add(mesh(new THREE.ConeGeometry(2.3 - k * 0.45, 2.3, 7), M(0x2a5339), 0, 3.4 + k * 1.3, 0)); bp.add(mesh(new THREE.ConeGeometry(1.2 - k * 0.22, 1.0, 7), M(0xf2f7fc), 0, 3.95 + k * 1.3, 0, false)); }
  const br = mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.1, 5), M(0x5a3d2b), 0.55, 1.95, 0.25); br.rotation.z = -1.15; br.rotation.y = -0.4; bp.add(br);
  bp.position.copy(BIG); forest.add(bp);
  // fallen log to sit on + a few rocks and shrubs
  const lg = mesh(new THREE.CylinderGeometry(0.24, 0.27, 2.2, 7), M(0x6b4a33), 0, 0.22, 0); lg.rotation.z = Math.PI / 2; const lw = new THREE.Group(); lw.add(lg);
  lw.add(mesh(new THREE.BoxGeometry(2.0, 0.07, 0.36), M(0xf2f7fc), 0, 0.47, 0, false)); lw.position.copy(LOGP); lw.rotation.y = -0.35; forest.add(lw);
  for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 2.8 + hash(i, 7) * 5; const x = P.x + Math.cos(a) * r, z = P.z - Math.abs(Math.sin(a)) * r;
    const sh = mesh(jitter(new THREE.IcosahedronGeometry(0.3 + hash(i, 8) * 0.3, 0), 0.05, false), M(i % 3 ? 0x2f5a40 : 0x7b8794), x, 0.12, z); sh.scale.y = 0.65; forest.add(sh); }
}
// headlamp on the hat brim + its beam
const lampBox = box(0.13, 0.09, 0.05, 0x1b1b1b, 0, 0.44, 0.245); man.head.add(lampBox);
const lampLens = mesh(new THREE.CircleGeometry(0.035, 8), B(0xfff4c8), 0, 0.44, 0.272, false); man.head.add(lampLens);
const lamp = new THREE.SpotLight(0xfff0cc, 0, 22, 0.42, 0.55, 1.0); lamp.position.set(0, 0.44, 0.27); man.head.add(lamp);
const lampT = new THREE.Object3D(); lampT.position.set(0, -0.1, 4); man.head.add(lampT); lamp.target = lampT;
const beamM = B(0xfff2c0, { transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
const beam = mesh(new THREE.ConeGeometry(0.9, 4.5, 12, 1, true), beamM, 0, 0.44 - 0.05, 2.5, false); beam.rotation.x = -Math.PI / 2 - 0.02; man.head.add(beam);
function headlamp(on) { lamp.intensity = 45 * on; beamM.opacity = 0.1 * on; beam.visible = lampLens.visible = on > 0.01; lampLens.material.color.set(on > 0.01 ? 0xfff4c8 : 0x666666); }
// whistle (right mitt) on a lanyard, folded map, bright orange cloth
const whistle = new THREE.Group(); whistle.add(box(0.07, 0.06, 0.15, 0xff7a12, 0, 0, 0)); whistle.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 8), M(0xff7a12), 0, 0, -0.06));
whistle.position.set(0, -0.36, 0.13); man.armR.fore.add(whistle);
const mapM = new THREE.Group(); { const m1 = box(0.32, 0.01, 0.26, 0xe9dcb4, -0.16, 0, 0); m1.rotation.z = 0.15; const m2 = box(0.32, 0.01, 0.26, 0xe2d3a6, 0.16, 0, 0); m2.rotation.z = -0.15; mapM.add(m1, m2);
  const l1 = box(0.22, 0.012, 0.02, 0x3a8a55, -0.17, 0.006, 0.04); const l2 = box(0.02, 0.012, 0.18, 0x2f7fc1, 0.12, 0.006, 0.0); const l3 = box(0.15, 0.012, 0.015, 0xc8312a, 0.15, 0.006, -0.06); mapM.add(l1, l2, l3); }
scene.add(mapM);
const cloth = new THREE.Group(); { const c1 = box(0.5, 0.42, 0.02, 0xff5a12, 0, -0.21, 0); cloth.add(c1); cloth.add(box(0.12, 0.1, 0.03, 0xff5a12, 0, 0.02, 0)); } scene.add(cloth);
const torches = []; for (let i = 0; i < 2; i++) { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), B(0xfff6d0), 0, 0, 0, false));
  const bm = mesh(new THREE.ConeGeometry(1.1, 7, 12, 1, true), B(0xfff2c0, { transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 3.5, false); bm.rotation.x = -Math.PI / 2; g.add(bm); scene.add(g); torches.push(g); }
MOODS.moon = { bg: gradTex('#0a1224', '#1a2846', '#2c3f63'), fog: [0x22314f, 7, 58], hemi: [0x7088b8, 0x1a2338, 1.45], sun: [0xa8c0f0, 0.95, [-10, 20, 8]] };
MOODS.blue = { bg: gradTex('#1c2b4a', '#3d5577', '#6b7f9d'), fog: [0x4a5d7c, 5, 48], hemi: [0x7f93b8, 0x2a3550, 1.25], sun: [0x8ea6d0, 0.6, [-12, 16, 8]] };
MOODS.sunset = { bg: gradTex('#38507e', '#d9876a', '#f4b07c'), fog: [0xc99a86, 8, 75], hemi: [0xffd2b0, 0x5a5f80, 1.55], sun: [0xff9a5a, 2.2, [-26, 6, -14]] };
function forestBase(md, focus) { mood(md, focus); world.visible = true; forest.visible = true; }
function stand(p, o = {}) { pose(p, { aL: -0.05, aR: -0.05, ...o }); }
function lookAround(u, sp = 1) { return Math.sin(u * 1.6 * sp) * 0.7; }

// ---------------- moss kit (ep05): moss on the big pine (all round, thickest on the shady north), split boulder with moss in its crack, baseplate compass ----------------
const MOSSC = [0x4f8a2e, 0x62a038, 0x3d7226, 0x78b043];
const mossKit = new THREE.Group(); scene.add(mossKit);
{
  const trunkR = y => 0.38 - 0.12 * y / 3.4;
  // a = angle round the trunk (0 = +z = NORTH in this set, sun comes from -z); the shady north gets denser patches
  for (let i = 0; i < 96; i++) {
    const north = i < 46; const a = north ? (hash(i, 3) - 0.5) * 2.2 : hash(i, 5) * Math.PI * 2;   // this set's north = +z (open side, towards camera)
    const y = 0.12 + hash(i, 9) * (north ? 2.0 : 1.7); const s = (north ? 0.075 : 0.055) + hash(i, 11) * 0.035;
    const m = mesh(jitter(new THREE.IcosahedronGeometry(1, 0), 0.18, false), M(MOSSC[i % 4]), 0, 0, 0, false);
    const r = trunkR(y) + 0.015; m.position.set(BIG.x + Math.sin(a) * r, y, BIG.z + Math.cos(a) * r); m.rotation.y = a; m.scale.set(s * 1.5, s * 1.5, s * 0.32);
    mossKit.add(m);
  }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; const m = mesh(jitter(new THREE.IcosahedronGeometry(0.17, 0), 0.04, false), M(MOSSC[(i + 1) % 4]), BIG.x + Math.sin(a) * 0.43, 0.03, BIG.z + Math.cos(a) * 0.43, false); m.scale.y = 0.35; mossKit.add(m); }
}
const ROCK = V(-0.5, 0, 1.7);   // south-east of the big pine, crack facing the sunny south
{
  const g = new THREE.Group(); g.position.copy(ROCK); g.rotation.y = 2.19;
  const h1 = mesh(jitter(new THREE.IcosahedronGeometry(0.55, 1), 0.07, false), M(0x8a8f96), -0.31, 0.32, 0); h1.scale.set(0.9, 0.78, 1.1);
  const h2 = mesh(jitter(new THREE.IcosahedronGeometry(0.5, 1), 0.07, false), M(0x7d838b), 0.31, 0.28, 0.05); h2.scale.set(0.85, 0.72, 1.05);
  g.add(h1, h2);
  for (let i = 0; i < 8; i++) g.add(mesh(jitter(new THREE.IcosahedronGeometry(0.09 + hash(i, 2) * 0.05, 0), 0.03, false), M(MOSSC[i % 4]), (hash(i, 4) - 0.5) * 0.08, 0.1 + i * 0.065, 0.32 + (hash(i, 6) - 0.5) * 0.35, false));  // moss packed in the crack, on the SUNNY side
  g.add(mesh(new THREE.IcosahedronGeometry(0.2, 0), M(0xf2f7fc), -0.35, 0.7, -0.12, false));
  mossKit.add(g);
}
// baseplate compass: clear plate, bezel, white dial, red north needle (stays pointing north whatever the hand does)
const compass = new THREE.Group();
{
  compass.add(mesh(new THREE.BoxGeometry(0.17, 0.012, 0.26), new THREE.MeshLambertMaterial({ color: 0xbfe6f2, transparent: true, opacity: 0.8 }), 0, 0, 0.03, false));
  compass.add(mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.03, 16), M(0x1b1b1b), 0, 0.015, 0, false));
  compass.add(mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.032, 16), B(0xf6f2e6), 0, 0.017, 0, false));
  compass.add(box(0.014, 0.014, 0.09, 0xc8312a, 0, 0.01, 0.115));
  const nd = new THREE.Group(); nd.position.y = 0.036; nd.add(box(0.018, 0.012, 0.058, 0xe0201a, 0, 0, -0.029)); nd.add(box(0.018, 0.012, 0.058, 0x555555, 0, 0, 0.029)); compass.add(nd); compass.needle = nd;
}
compass.scale.setScalar(1.7); scene.add(compass);
function mossBase(md, focus) { mood(md, focus); const sp = MOODS[md].sun[2]; sun.position.set(focus.x + sp[0], focus.y + sp[1], focus.z - Math.abs(sp[2])); world.visible = true; forest.visible = true; mossKit.visible = true; }   // sun always from the south (-z)
// hold the compass flat-ish in the left mitt in front of the chest, tilted towards the camera; needle swings then settles on north
function holdCompass(p, u0, local = V(-0.12, 1.28, 0.42), tilt = 0.55) {
  compass.visible = true; const c = rl(p, local.clone()); compass.position.copy(c); compass.rotation.set(0, 0, 0); compass.rotation.y = p.root.rotation.y; compass.rotateX(tilt);
  const sw = u0 < 0 ? 0 : Math.sin(u0 * 9) * 1.4 * Math.exp(-u0 * 2.2); compass.needle.rotation.y = Math.PI - p.root.rotation.y + sw;
  reach(p, 'L', c.clone().add(V(0, -0.1, -0.04)));
}
function holdMap(p, k, local = V(0.05, 1.22, 0.5)) {
  mapM.visible = k > 0.01; if (!mapM.visible) return; const c = rl(p, local.clone()); mapM.position.copy(c); mapM.rotation.set(0, p.root.rotation.y, 0); mapM.rotateX(0.85); mapM.scale.setScalar(k);
  return c;
}
const NB = BIG.clone().add(V(0.7, 0, 0.75));   // Bramble's spot on the north (+z) side of the big pine
const DB = BIG.clone().add(V(-0.8, 0, 1.15));   // Biscuit's spot, other side of the trunk
const camAt = (o, x, y, z) => o.clone().add(V(x, y, z));
// ---------------- fire-on-snow kit (ep06): snow drift with a melt pit, meltwater puddle, steam, snowy pine with a dumping bough, raft of wet logs ----------------
const FS = F.clone(), DRH = 0.55, HR = 0.48;           // first fire: built on a deep drift at the camp's fire spot (drift height, pit radius)
const drift = new THREE.Group(); scene.add(drift); drift.position.copy(FS);
const plug = mesh(new THREE.CylinderGeometry(HR - 0.004, HR - 0.004, 1, 14), M(0xe3ecf7), 0, 0, 0, false);
const puddle = mesh(new THREE.CircleGeometry(HR - 0.01, 14).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x24506f, shininess: 90, specular: 0x8899aa, flatShading: true }), 0, 0, 0, false);
{
  drift.add(mesh(jitter(new THREE.CylinderGeometry(0.66, 0.92, DRH, 14, 2, true), 0.03, true), M(0xeef4fb), 0, DRH / 2, 0));
  drift.add(mesh(new THREE.RingGeometry(HR, 0.665, 14, 1).rotateX(-Math.PI / 2), M(0xf4f8fd), 0, DRH, 0, false));
  drift.add(mesh(new THREE.CylinderGeometry(HR, HR, DRH, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xa9bfd8, side: THREE.BackSide, flatShading: true }), 0, DRH / 2, 0, false));
  drift.add(mesh(new THREE.RingGeometry(HR, HR + 0.09, 14, 1).rotateX(-Math.PI / 2), M(0x8a8f99), 0, DRH + 0.004, 0, false));   // sooty, slushy rim
  drift.add(plug, puddle);
}
// k = 0 (fire sits on top) .. 1 (sunk to the bottom); returns the height the fire now rests at
function driftState(k) { const top = lerp(DRH, 0.1, k); plug.scale.y = top; plug.position.y = top / 2; puddle.visible = k > 0.04; puddle.position.y = top + 0.012; return top; }
const vapor = []; for (let i = 0; i < 12; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.11, 1), B(0xf4f8ff, { transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0, false); scene.add(m); vapor.push(m); }
function vaporFx(t, at, amt, spread = 0.3) {
  vapor.forEach((c, j) => { const s = (t * 0.55 + j / vapor.length) % 1; c.visible = amt > 0.02; c.material.opacity = Math.min(0.75, 0.45 * amt) * (1 - s) * Math.min(1, s * 6);
    c.position.set(at.x + Math.sin(j * 2.3 + t * 0.8) * spread * (0.3 + s), at.y + 0.1 + s * 1.6 * Math.min(1.4, 0.6 + amt * 0.5), at.z + Math.cos(j * 1.7) * spread * 0.6 * s); c.scale.setScalar(0.6 + s * 2.2 * Math.min(1.6, 0.5 + amt * 0.6)); });
}
function snowFire(t, u, k, on) { const top = driftState(k); const at = V(FS.x, top - 0.03, FS.z); fireFx(t, u, on, false, at); fire.rocks.forEach(r => r.visible = false); fire.rotation.set(0.12 * k, 0, -0.16 * k); return at; }
// snowy pine with one long, low, loaded bough
const SP = V(-3.0, 0, 8.6), TP = V(-1.7, 0, 8.75);
const spine = new THREE.Group(); scene.add(spine); spine.position.copy(SP);
const bough = new THREE.Group(); bough.position.set(0.15, 2.05, 0.1); spine.add(bough);
const boughSnow = mesh(jitter(new THREE.BoxGeometry(1.25, 0.2, 0.62, 4, 1, 2), 0.04, false), M(0xf6f9fd), 1.3, 0.2, 0);
{
  spine.add(mesh(new THREE.CylinderGeometry(0.2, 0.3, 3.0, 7), M(0x5a3d2b), 0, 1.5, 0));
  for (let k = 0; k < 4; k++) { spine.add(mesh(new THREE.ConeGeometry(1.75 - k * 0.36, 2.0, 7), M(0x2a5339), 0, 3.3 + k * 1.1, 0)); spine.add(mesh(new THREE.ConeGeometry(0.95 - k * 0.19, 0.9, 7), M(0xf2f7fc), 0, 3.85 + k * 1.1, 0, false)); }
  const br = mesh(new THREE.CylinderGeometry(0.04, 0.09, 2.1, 6), M(0x5a3d2b), 1.0, 0, 0); br.rotation.z = Math.PI / 2 + 0.06; bough.add(br);
  const nd = mesh(jitter(new THREE.BoxGeometry(1.7, 0.16, 0.8, 4, 1, 2), 0.05, false), M(0x2f5f40), 1.15, 0.03, 0); bough.add(nd);
  bough.add(boughSnow);
}
const clump = new THREE.Group(); scene.add(clump);
for (let i = 0; i < 6; i++) clump.add(mesh(jitter(new THREE.IcosahedronGeometry(0.16 + hash(i, 4) * 0.1, 0), 0.03, false), M(0xf6f9fd), (hash(i, 1) - 0.5) * 0.5, (hash(i, 2) - 0.5) * 0.2, (hash(i, 3) - 0.5) * 0.35));
const heap = mesh(jitter(new THREE.SphereGeometry(0.42, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0.05), M(0xf6f9fd), 0, 0, 0); scene.add(heap);
const powder = []; for (let i = 0; i < 16; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.07, 0), B(0xffffff, { transparent: true, opacity: 0.8, depthWrite: false }), 0, 0, 0, false); scene.add(m); powder.push(m); }
function powderFx(at, a) { powder.forEach((p, i) => { p.visible = a > 0 && a < 1.1; if (!p.visible) return; const an = i / 16 * Math.PI * 2 + hash(i, 5); const v = 1.2 + hash(i, 6) * 1.6;
  p.position.set(at.x + Math.cos(an) * v * a, at.y + 0.1 + (1.4 + hash(i, 7)) * a - 2.2 * a * a, at.z + Math.sin(an) * v * a * 0.7); p.material.opacity = 0.85 * (1 - a / 1.1); p.scale.setScalar(1 + a * 2.5); }); }
// armful of firewood carried across the chest
const armful = new THREE.Group(); for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.75, 6), M(i % 2 ? 0x6b4a33 : 0x5a3d2b), 0, (i % 2) * 0.1, (i - 1) * 0.1); w.rotation.z = Math.PI / 2; armful.add(w); } scene.add(armful);
function carry(p) { armful.visible = true; const c = rl(p, V(0, 1.02, 0.42)); armful.position.copy(c); armful.rotation.set(0, p.root.rotation.y, 0);
  const side = V(0.3, 0, 0).applyAxisAngle(_up, p.root.rotation.y); reach(p, 'R', c.clone().add(side).add(V(0, -0.06, 0))); reach(p, 'L', c.clone().sub(side).add(V(0, -0.06, 0))); }
// raft of wet logs: 5 along z, then 4 across on top ("the thicker the better")
const F2 = V(0.4, 0, 8.0);
const wetM = [new THREE.MeshPhongMaterial({ color: 0x4a3324, shininess: 40, specular: 0x4a4a4a, flatShading: true }), new THREE.MeshPhongMaterial({ color: 0x3b291d, shininess: 40, specular: 0x4a4a4a, flatShading: true })];
const raft = []; for (let i = 0; i < 9; i++) { const top = i >= 5; const m = mesh(new THREE.CylinderGeometry(0.085, 0.095, top ? 1.0 : 1.15, 7), wetM[i % 2], 0, 0, 0); scene.add(m);
  m.home = top ? V(F2.x, 0.265, F2.z + (i - 6.5) * 0.21) : V(F2.x + (i - 2) * 0.19, 0.09, F2.z); m.rot = top ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]; raft.push(m); }
function raftState(u, t0, dt) { let last = null; raft.forEach((m, i) => { const a = u - (t0 + i * dt) - (i >= 5 ? 0.3 : 0); m.visible = a > 0; if (!m.visible) return; const k = easeOut(clamp(a / 0.28));
  m.position.copy(m.home).add(V(-0.4 * (1 - k), 0.55 * (1 - k), 0.3 * (1 - k))); m.rotation.set(...m.rot); if (k < 1) last = m.position.clone(); }); return last; }
const RAFT_TOP = 0.33;
function kitHide() { if (SEAT) SEAT.visible = true; drift.visible = spine.visible = clump.visible = heap.visible = armful.visible = false; boughSnow.visible = true; bough.rotation.set(0, 0, 0);
  vapor.forEach(v => v.visible = false); powder.forEach(p => p.visible = false); raft.forEach(r => r.visible = false); fire.rocks.forEach(r => r.visible = true); fire.rotation.set(0, 0, 0); }
const SEAT = camp.children.find(c => c.isGroup && Math.abs(c.position.x - (F.x - 1.35)) < 0.01);
function campEp(md, focus) { campBase(md, focus); if (SEAT) SEAT.visible = false; grate.visible = yellowP.visible = darkP.visible = false; drift.visible = true; spine.visible = true; }

// ---------------- mountain-ridge kit (ep07): high snowy ridge above a sea of cloud, rocks, sastrugi, stars + moon ----------------
const ridge = new THREE.Group(); scene.add(ridge);
function ridgeH(x, z) {
  const cx = 1.2 * Math.sin(z * 0.07) * sstep(6, 20, Math.abs(z));   // the crest wanders away from the camp shelf
  const ax = Math.abs(x - cx);
  let h = -Math.pow(Math.max(0, ax - 3.4), 1.3) * 0.75;
  h += Math.max(0, -z - 7) * 0.34 - Math.max(0, z - 12) * 0.2;       // rises to a summit behind, falls away in front
  h += (vnoise(x * 0.3 + 3, z * 0.3) - 0.5) * 1.1 * sstep(3, 7, ax) + (vnoise(x * 0.5, z * 0.5) - 0.5) * 0.16;
  return h;
}
{
  const g = new THREE.PlaneGeometry(220, 220, 170, 170); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, ridgeH(x, z) + (hash(x, z) - 0.5) * 0.08); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color(); const P_ = n.attributes.position;
  const a_ = new THREE.Vector3(), b_ = new THREE.Vector3(), c_ = new THREE.Vector3();
  for (let i = 0; i < P_.count; i += 3) {
    a_.fromBufferAttribute(P_, i); b_.fromBufferAttribute(P_, i + 1); c_.fromBufferAttribute(P_, i + 2);
    const ny = b_.clone().sub(a_).cross(c_.clone().sub(a_)).normalize().y; const x = a_.x, z = a_.z;
    if (Math.abs(ny) < 0.62 + hash(Math.round(x * 3), Math.round(z * 3)) * 0.12) c.set(hash(Math.round(x), Math.round(z)) > 0.5 ? 0x4e5664 : 0x5e6776);   // steep faces: bare rock
    else c.set(SNOW).lerp(new THREE.Color(0xc9d9ee), vnoise(x * 0.25, z * 0.25) * 0.7);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ridge.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // a sea of cloud filling the valleys
  let cg = new THREE.PlaneGeometry(1000, 1000, 70, 70); cg.rotateX(-Math.PI / 2); const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setY(i, (vnoise(cp.getX(i) * 0.02, cp.getZ(i) * 0.02) - 0.5) * 7);
  cg = cg.toNonIndexed(); cg.computeVertexNormals();
  ridge.add(mesh(cg, new THREE.MeshLambertMaterial({ color: 0xe6edf7, flatShading: true }), 0, -26, 0, false));
  // distant peaks poking out of the cloud
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + rnd() * 0.2, r = 75 + rnd() * 110, h = 60 + rnd() * 45, rad = 18 + rnd() * 16;
    let pg = new THREE.ConeGeometry(rad, h, 7, 5); pg = jitter(pg, 2.4, false);
    const pc = new Float32Array(pg.attributes.position.count * 3);
    for (let j = 0; j < pg.attributes.position.count; j += 3) {
      const y = (pg.attributes.position.getY(j) + pg.attributes.position.getY(j + 1) + pg.attributes.position.getY(j + 2)) / 3;
      c.set((y + h / 2) / h > 0.5 + hash(j, i) * 0.25 ? 0xf2f6fb : 0x58616f); for (let k = 0; k < 3; k++) pc.set([c.r, c.g, c.b], (j + k) * 3);
    }
    pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    ridge.add(mesh(pg, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), Math.cos(a) * r, -62 + h / 2, Math.sin(a) * r, false));
  }
  // rock outcrops with snow caps along the crest (foreground depth for wides)
  const rockAt = [[-3.0, -3.2, 0.9], [-3.4, -1.6, 0.6], [3.1, -2.6, 1.1], [3.5, 1.8, 0.7], [-3.2, 4.4, 0.8], [2.6, 6.8, 0.9], [-1.8, -7.5, 1.4], [1.9, -8.8, 1.2], [-2.6, 9.6, 0.7], [0.6, -12.5, 1.8]];
  for (const [x, z, s] of rockAt) {
    const g2 = new THREE.Group(); g2.position.set(x, ridgeH(x, z) - 0.15 * s, z); g2.rotation.y = hash(x, z) * 6;
    for (let k = 0; k < 3; k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.22), 0), 0.08 * s, false), M(k % 2 ? 0x4b5361 : 0x5b6472), (k - 1) * 0.45 * s, 0.35 * s * (1 - k * 0.2), (hash(k, x) - 0.5) * 0.4 * s); r_.scale.y = 0.75; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.42 * s, 0), 0.05 * s, false), M(0xf4f8fd), -0.1 * s, 0.68 * s, 0, false); cap.scale.y = 0.32; g2.add(cap);
    ridge.add(g2);
  }
  // sastrugi: wind-carved ripples on the shelf
  for (let i = 0; i < 18; i++) { const x = (hash(i, 21) - 0.5) * 6, z = (hash(i, 22) - 0.5) * 18; if (Math.abs(x) < 1.6 && Math.abs(z) < 2.2) continue;
    const s_ = mesh(jitter(new THREE.BoxGeometry(1.4, 0.1, 0.32, 3, 1, 1), 0.03, false), M(0xf6f9fd), x, ridgeH(x, z) + 0.03, z); s_.rotation.y = 0.5 + hash(i, 23) * 0.3; ridge.add(s_); }
}
// stars + moon (night only; no fog so they read through it)
const starG = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 700; i++) { const th = hash(i, 31) * Math.PI * 2, el = Math.asin(0.05 + hash(i, 32) * 0.95); a.push(Math.cos(el) * Math.cos(th) * 420, Math.sin(el) * 420, Math.cos(el) * Math.sin(th) * 420); } starG.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 })); stars.frustumCulled = false; scene.add(stars);
const moon = new THREE.Group(); { moon.add(mesh(new THREE.CircleGeometry(11, 24), new THREE.MeshBasicMaterial({ color: 0xf6f2dc, fog: false }), 0, 0, 0, false));
  moon.add(mesh(new THREE.CircleGeometry(19, 24), new THREE.MeshBasicMaterial({ color: 0xbfd0ff, fog: false, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0, -0.5, false));
  const d = V(0.32, 0.34, -1).normalize().multiplyScalar(380); moon.position.copy(d); moon.lookAt(0, 0, 0); } scene.add(moon);
MOODS.ridge = { bg: gradTex('#040916', '#13224a', '#2c4675'), fog: [0x22345e, 40, 360], hemi: [0x8aa2d2, 0x1a2340, 1.55], sun: [0xb8cbf2, 1.2, [-12, 20, 6]] };
MOODS.ridgeDawn = { bg: gradTex('#4f74ad', '#f0a47a', '#ffdcaa'), fog: [0xf2c7a4, 50, 380], hemi: [0xffe2c8, 0x6f78a0, 1.85], sun: [0xffa860, 2.6, [-30, 7, 9]] };
function ridgeBase(md, focus) { mood(md, focus); ridge.visible = true; stars.visible = moon.visible = md === 'ridge'; }

// ---------------- sleeping kit (ep07): mummy bag that rides on Bramble's rig (lie down / sit up), foam pad (roll + flat), inflatable pad ----------------
const BAGC = 0x2f6f9e, BAGD = 0x2a6592;
const sbag = { low: new THREE.Group(), up: new THREE.Group(), hood: new THREE.Group() };
{
  // legs part: rides on the root at hip height, runs to the feet along +z
  let lg = new THREE.CylinderGeometry(0.24, 0.35, 1.4, 10); lg.rotateX(Math.PI / 2); lg.translate(0, 0, 0.66); lg = jitter(lg, 0.012, false);
  const legs = mesh(lg, M(BAGC), 0, 0, 0); legs.scale.y = 0.62; sbag.low.add(legs);
  const foot = mesh(new THREE.SphereGeometry(0.24, 10, 6), M(BAGC), 0, 0, 1.36); foot.scale.set(1, 0.62, 0.7); sbag.low.add(foot);
  for (let i = 0; i < 6; i++) { const z = 0.12 + i * 0.22, r = lerp(0.35, 0.25, (z) / 1.4); const bf = mesh(new THREE.TorusGeometry(r, 0.018, 4, 14), M(BAGD), 0, 0, z, false); bf.scale.y = 0.63; sbag.low.add(bf); }
  sbag.low.position.set(0, 0.95, 0); man.root.add(sbag.low);
  // torso part: rides on the upper body, so it follows lying down / sitting up
  const tg = mesh(jitter(new THREE.CylinderGeometry(0.42, 0.37, 0.98, 10), 0.012, false), M(BAGC), 0, 0.42, 0); tg.scale.z = 0.7; sbag.up.add(tg);
  for (let i = 0; i < 3; i++) { const bf = mesh(new THREE.TorusGeometry(0.4 - i * 0.012, 0.018, 4, 14), M(BAGD), 0, 0.12 + i * 0.3, 0, false); bf.rotation.x = Math.PI / 2; bf.scale.y = 0.7; sbag.up.add(bf); }
  const zip = box(0.03, 0.8, 0.03, 0xd9a520, 0.2, 0.45, 0.27); zip.rotation.z = 0.05; sbag.up.add(zip);
  man.upper.add(sbag.up);
  // hood: a puffy ring round the face + a back panel, so the teal hat still shows on top
  const ring = mesh(new THREE.TorusGeometry(0.31, 0.085, 6, 14), M(BAGC), 0, 0.22, 0.13, false); ring.scale.set(1.05, 1.15, 1); sbag.hood.add(ring);
  sbag.hood.add(box(0.62, 0.62, 0.14, BAGC, 0, 0.2, -0.26)); sbag.hood.add(box(0.12, 0.6, 0.44, BAGC, -0.31, 0.2, -0.04)); sbag.hood.add(box(0.12, 0.6, 0.44, BAGC, 0.31, 0.2, -0.04));
  const cord = mesh(new THREE.TorusGeometry(0.3, 0.012, 3, 14), M(0xd9a520), 0, 0.22, 0.2, false); cord.scale.set(1.05, 1.15, 1); sbag.hood.add(cord);
  man.head.add(sbag.hood);
}
// sit: 0 = lying on his back (head towards local -z), 1 = sitting up in the bag. Legs/pack hidden, arms out only when sitting.
function sleeper(p, at, ry, sit = 0, o = {}) {
  p.root.visible = true; p.legL.visible = p.legR.visible = false; p.pack.visible = false;
  sbag.low.visible = sbag.up.visible = sbag.hood.visible = true;
  const base = (o.base == null ? ridgeH(at.x, at.z) : o.base);
  p.root.position.set(at.x, base - 0.95 + 0.2, at.z); p.root.rotation.y = ry;
  const lean = lerp(-1.48, 0.08, sit);
  pose(p, { lean, hx: o.hx != null ? o.hx : lerp(0.35, 0.05, sit), hy: o.hy || 0, aL: o.aL != null ? o.aL : -0.25, aR: o.aR != null ? o.aR : -0.25, aLz: 0.25, aRz: -0.25, eL: -0.9, eR: -0.9 });
  p.armL.visible = p.armR.visible = sit > 0.35 || !!o.arms;
  const sh = o.shiver || 0; if (sh > 0) { p.root.position.x += Math.sin(T_ * 47) * 0.01 * sh; p.root.position.z += Math.sin(T_ * 41 + 1) * 0.01 * sh; p.upper.rotation.z += Math.sin(T_ * 39) * 0.025 * sh; p.head.rotation.y += Math.sin(T_ * 53) * 0.04 * sh; p.chatter = sh; }
}
let T_ = 0;   // global time of the frame being drawn (set in renderAt)
// foam pad: yellow, ridged; .roll is the rolled-up version; unroll(k) 0..1
const FOAM = 0xe8c23a, FOAMD = 0xc9a42a, AIRC = 0xe8642c, AIRD = 0xc24f1d;
const foam = new THREE.Group(); { const f = new THREE.Group(); f.add(box(0.58, 0.035, 1.85, FOAM, 0, 0.018, 0)); for (let i = 0; i < 12; i++) f.add(box(0.56, 0.02, 0.05, FOAMD, 0, 0.045, -0.85 + i * 0.155)); foam.add(f); foam.flat = f;
  const r = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.58, 12), M(FOAM), 0, 0.13, 0); r.rotation.z = Math.PI / 2; foam.add(r); foam.roll = r;
  const strap = mesh(new THREE.TorusGeometry(0.135, 0.012, 3, 12), M(0x222222), 0, 0, 0, false); strap.rotation.y = Math.PI / 2; r.add(strap); } scene.add(foam);
function foamState(k) { const L = 1.85; foam.flat.scale.z = Math.max(0.02, k); foam.flat.position.z = -L / 2 * (1 - k); const rr = lerp(0.13, 0.03, k); foam.roll.scale.set(1, 1, 1); foam.roll.position.set(0, rr, -L / 2 + L * k); foam.roll.visible = k < 0.97; foam.roll.scale.set(rr / 0.13, 1, rr / 0.13); foam.flat.visible = k > 0.02; }
const air = new THREE.Group(); { const a = mesh(new THREE.BoxGeometry(0.6, 0.085, 1.8, 1, 1, 1), M(AIRC, { emissive: 0x5a1e08 }), 0, 0.043, 0); air.add(a); for (let i = 0; i < 9; i++) air.add(box(0.61, 0.02, 0.025, AIRD, 0, 0.086, -0.8 + i * 0.2)); air.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.07, 8), M(0x222222), 0.22, 0.09, -0.86)); } scene.add(air);
function airState(k) { air.scale.set(1, Math.max(0.15, k), 1); }
const pack7 = new THREE.Group(); { pack7.add(box(0.54, 0.7, 0.32, PACK, 0, 0.35, 0)); pack7.add(box(0.46, 0.2, 0.12, 0x3f5830, 0, 0.3, 0.2)); pack7.add(box(0.5, 0.1, 0.3, 0x3f5830, 0, 0.72, 0)); } scene.add(pack7);
// curled-up sleeping husky: lying, head turned round, a long fluffy tail wrapped over the nose
const curlTail = new THREE.Group(); { for (let i = 0; i < 7; i++) { const ph = lerp(Math.PI, 0.55, i / 6); const x = 0.42 * Math.sin(ph), z = 0.5 * Math.cos(ph);
  const tx = 0.42 * Math.cos(ph), tz = -0.5 * Math.sin(ph); const s = box(0.17 - i * 0.008, 0.14, 0.2, i > 4 ? 0xf3f1ec : 0x7d8a9c, x, 0.3 + 0.07 * Math.sin(i / 6 * Math.PI), z); s.rotation.y = Math.atan2(-tx, -tz); curlTail.add(s); } }
dog.root.add(curlTail);
function curlDog(d, wake = 0) { lieDog(d); d.root.position.y += -0.1; d.tail.visible = wake > 0.5; curlTail.visible = wake <= 0.5; d.head.rotation.set(lerp(0.45, 0.05, wake), lerp(1.05, 0, wake), lerp(0.25, 0, wake)); d.head.position.set(lerp(0.08, 0, wake), lerp(0.62, 0.86, wake), lerp(0.34, 0.42, wake)); d.sleep = wake < 0.5; }
// breath (ep07, backlog #6): small separate puffs that drift forward and fade instead of one white smear
const breathP = []; for (let i = 0; i < 9; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.03, 1), B(0xffffff, { transparent: true, opacity: 0.5, depthWrite: false }), 0, 0, 0, false); scene.add(m); breathP.push(m); }
function breath2(p, t, every = 2.4, off = 0, amt = 1) {
  const ph = (t + off) % every; p.root.updateMatrixWorld(true); const m0 = p.head.localToWorld(V(0, 0.12, 0.32)); const fwd = p.head.localToWorld(V(0, 0.2, 1.3)).sub(m0).normalize();
  breathP.forEach((b, i) => { const age = ph - i * 0.045, life = 1.2; b.visible = age > 0 && age < life; if (!b.visible) return; const k = age / life;
    b.position.copy(m0).addScaledVector(fwd, 0.05 + k * 0.5 + hash(i, 1) * 0.04).add(V((hash(i, 2) - 0.5) * 0.16 * k, k * 0.16 + (hash(i, 3) - 0.5) * 0.06 * k, (hash(i, 4) - 0.5) * 0.16 * k));
    b.scale.setScalar(1 + k * 2.6); b.material.opacity = 0.38 * amt * (1 - k) * Math.min(1, k * 8); });
}
function kitHide7() { ridge.visible = stars.visible = moon.visible = false; foam.visible = air.visible = pack7.visible = false; sbag.low.visible = sbag.up.visible = sbag.hood.visible = false;
  curlTail.visible = false; dog.tail.visible = true; dog.head.position.set(0, 0.86, 0.42); dog.sleep = false; man.chatter = 0; man.armL.visible = man.armR.visible = true; breathP.forEach(b => b.visible = false); }

// ---------------- frozen-marsh + night-sky kit (ep08): open snowy marsh, frozen pond, reeds, birch stands, real constellations ----------------
// North is -z, east is +x. The clearing around the origin is flat; the sky stays open to the N-NE (Big Dipper + Polaris) and to the SE (Sirius).
const D2R = Math.PI / 180;
const marsh = new THREE.Group(); scene.add(marsh);
const azOf = (x, z) => ((Math.atan2(x, -z) / D2R) + 360) % 360;
const inWin = (az) => (az > 325 || az < 65) || (az > 112 && az < 168);
function marshH(x, z) {
  const r = Math.hypot(x, z + 4);
  let h = sstep(18, 70, r) * (1.2 + 5.5 * vnoise(x * 0.035 + 2, z * 0.035));
  h += (vnoise(x * 0.4, z * 0.4) - 0.5) * 0.14 * sstep(4, 9, r);
  return h;
}
const PO = V(-5.5, 0, -7.0), POR = [5.2, 3.0];      // frozen pond (centre, radii)
{
  const g = new THREE.PlaneGeometry(280, 280, 150, 150); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, marshH(x, z) + (hash(x, z) - 0.5) * 0.06); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color();
  for (let i = 0; i < n.attributes.position.count; i += 3) {
    const x = n.attributes.position.getX(i), z = n.attributes.position.getZ(i);
    c.set(SNOW).lerp(new THREE.Color(0xc6d6ec), vnoise(x * 0.22, z * 0.22) * 0.75);
    if (vnoise(x * 0.9 + 7, z * 0.9) > 0.78 && Math.hypot(x, z) > 3) c.lerp(new THREE.Color(0xb7b29a), 0.35);   // dead grass poking through
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  marsh.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // frozen pond: dark glossy ice with drifted snow patches and a pale rim
  const sh = new THREE.Shape(); for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, k = 1 + (hash(i % 28, 3) - 0.5) * 0.12; const x = Math.cos(a) * POR[0] * k, y = Math.sin(a) * POR[1] * k; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const ice = mesh(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x5f82a6, shininess: 80, specular: 0x8fa8c8, flatShading: true }), PO.x, 0.035, PO.z, false); ice.receiveShadow = true; marsh.add(ice);
  for (let i = 0; i < 7; i++) { const d = mesh(new THREE.CircleGeometry(0.5 + hash(i, 5) * 0.9, 7).rotateX(-Math.PI / 2), M(0xdfe9f5), PO.x + (hash(i, 6) - 0.5) * 7, 0.045, PO.z + (hash(i, 7) - 0.5) * 3.6, false); d.scale.z = 0.5; marsh.add(d); }
  // reeds + cattails around the pond edge
  const reedM = [M(0xb59a5e), M(0x9a8048), M(0xc9b27a)], headM = M(0x5a3a22);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + hash(i, 9) * 0.2, k = 1.02 + hash(i, 10) * 0.12; const cx = PO.x + Math.cos(a) * POR[0] * k, cz = PO.z + Math.sin(a) * POR[1] * k;
    const cl = new THREE.Group(); cl.position.set(cx, 0, cz);
    const nR = 5 + Math.floor(hash(i, 11) * 5);
    for (let j = 0; j < nR; j++) { const h = 0.55 + hash(i, j + 20) * 0.7; const r_ = mesh(new THREE.BoxGeometry(0.025, h, 0.025), reedM[j % 3], (hash(i, j) - 0.5) * 0.4, h / 2, (hash(j, i) - 0.5) * 0.4);
      r_.rotation.set((hash(i, j + 40) - 0.5) * 0.35, 0, (hash(i, j + 50) - 0.5) * 0.35); cl.add(r_);
      if (j % 3 === 0) { const hd = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 6), headM, 0, h / 2 - 0.08, 0); r_.add(hd); } }
    marsh.add(cl);
  }
}
// birch: white trunk with dark marks, bare upward branches with twigs
const birchTrunkM = M(0xe9e5da), birchMarkM = M(0x2a2522), twigM = M(0x6b625c);
function birch(x, z, s, seed_) {
  const g = new THREE.Group(); const H = 6.5 * s;
  const tr = mesh(new THREE.CylinderGeometry(0.08 * s, 0.16 * s, H, 6), birchTrunkM, 0, H / 2, 0); g.add(tr);
  for (let i = 0; i < 9; i++) { const y = 0.3 + hash(seed_, i) * H * 0.85, a = hash(i, seed_) * 6.28, r = lerp(0.16, 0.08, y / H) * s;
    const m_ = box(0.12 * s, 0.035 + hash(i, seed_ + 1) * 0.04, 0.03, 0x2a2522, Math.sin(a) * r, y, Math.cos(a) * r); m_.material = birchMarkM; m_.rotation.y = a; g.add(m_); }
  for (let i = 0; i < 7; i++) { const y = H * (0.45 + 0.07 * i), a = i * 2.4 + seed_, L = (1.6 - i * 0.12) * s;
    const b = mesh(new THREE.CylinderGeometry(0.015 * s, 0.035 * s, L, 4), twigM, 0, 0, 0); b.geometry.translate(0, L / 2, 0);
    b.position.set(0, y, 0); b.rotation.set(0, a, 0.75 + hash(i, seed_) * 0.35); g.add(b);
    const tw = mesh(new THREE.CylinderGeometry(0.008 * s, 0.015 * s, L * 0.5, 3), twigM, 0, 0, 0); tw.geometry.translate(0, L * 0.25, 0); tw.position.y = L * 0.7; tw.rotation.z = -0.6; b.add(tw); }
  g.position.set(x, marshH(x, z) - 0.1, z); g.rotation.y = hash(seed_, 2) * 6; return g;
}
const darkSpruceM = M(0x1c3326), spruceSnowM = M(0xdfe8f3);
function spruce(x, z, s) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { g.add(mesh(new THREE.ConeGeometry((1.5 - k * 0.3) * s, 2.0 * s, 6), darkSpruceM, 0, (1.4 + k * 1.15) * s, 0, false)); g.add(mesh(new THREE.ConeGeometry((0.7 - k * 0.12) * s, 0.7 * s, 6), spruceSnowM, 0, (1.95 + k * 1.15) * s, 0, false)); }
  g.position.set(x, marshH(x, z) - 0.2, z); return g; }
{
  let n = 0; for (let i = 0; n < 46 && i < 600; i++) {
    const a = hash(i, 61) * 6.28, r = 8.5 + hash(i, 62) * 26; const x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (inWin(azOf(x, z)) || Math.hypot(x - PO.x, z - PO.z) < 6.5 || Math.hypot(x, z + 18) < 6) continue;
    const cl = 1 + Math.floor(hash(i, 63) * 3);
    for (let j = 0; j < cl; j++) marsh.add(birch(x + (hash(i, j + 70) - 0.5) * 2.2, z + (hash(j, i + 70) - 0.5) * 2.2, 0.8 + hash(i, j + 80) * 0.55, i * 7 + j));
    n++;
  }
  for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28 + hash(i, 64) * 0.05, r = 48 + hash(i, 65) * 40; const x = Math.sin(a) * r, z = -Math.cos(a) * r;
    const lowWin = inWin(azOf(x, z)); marsh.add(spruce(x, z, (lowWin ? 0.9 : 1.6) + hash(i, 66) * (lowWin ? 0.4 : 1.2))); }
  // foreground dressing: snow-capped rocks + a fallen birch log
  for (const [x, z, s] of [[2.6, 2.2, 0.8], [-2.4, 1.6, 0.6], [3.9, -2.8, 0.9], [-1.6, 4.8, 0.7], [5.2, 3.8, 1.0], [-4.4, -1.6, 0.5]]) {
    const g2 = new THREE.Group(); g2.position.set(x, marshH(x, z) - 0.12 * s, z); g2.rotation.y = hash(x, z) * 6;
    for (let k = 0; k < 2; k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.5 * s * (1 - k * 0.3), 0), 0.07 * s, false), M(k ? 0x56606e : 0x66707e), (k - 0.5) * 0.5 * s, 0.28 * s, 0); r_.scale.y = 0.7; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.4 * s, 0), 0.04 * s, false), M(0xf4f8fd), -0.1 * s, 0.52 * s, 0, false); cap.scale.y = 0.3; g2.add(cap); marsh.add(g2);
  }
  const lg = mesh(new THREE.CylinderGeometry(0.17, 0.2, 3.0, 7), birchTrunkM, 0, 0.18, 0); lg.rotation.z = Math.PI / 2; const lw = new THREE.Group(); lw.add(lg);
  for (let i = 0; i < 5; i++) { const m_ = box(0.035, 0.12, 0.3, 0x2a2522, -1.2 + i * 0.55, 0.18, 0); m_.material = birchMarkM; m_.rotation.x = hash(i, 4) * 3; lw.add(m_); }
  lw.add(mesh(new THREE.BoxGeometry(2.7, 0.06, 0.26), M(0xf2f7fc), 0, 0.37, 0, false)); lw.position.set(-3.4, 0, 3.0); lw.rotation.y = 0.5; marsh.add(lw);
}
// night sky: real constellations on a sky sphere (radius 400). Polaris at 40° up due north (mid-northern latitudes), the Big Dipper low in the
// north-north-east, Sirius low in the south-east (a December evening). sky8 + stars rotate together about Polaris for timelapses.
const SKYR = 400, POL = V(0, Math.sin(40 * D2R), -Math.cos(40 * D2R));
const SKE = V(1, 0, 0), SKU = new THREE.Vector3().crossVectors(SKE, POL).normalize();
function skyDir(a, b) { return POL.clone().addScaledVector(SKE, Math.tan(a * D2R)).addScaledVector(SKU, Math.tan(b * D2R)).normalize(); }
function azAlt(az, alt) { return V(Math.cos(alt * D2R) * Math.sin(az * D2R), Math.sin(alt * D2R), -Math.cos(alt * D2R) * Math.cos(az * D2R)); }
const sky8 = new THREE.Group(); scene.add(sky8);
const STAR = {};
function addStar(name, dir, deg, col = 0xffffff, halo = 0) {
  const g = new THREE.Group(); g.position.copy(dir).multiplyScalar(SKYR); g.lookAt(0, 0, 0);
  const r = SKYR * Math.tan(deg * D2R);
  g.add(mesh(new THREE.CircleGeometry(r, 12), new THREE.MeshBasicMaterial({ color: col, fog: false }), 0, 0, 0, false));
  if (halo) { g.add(mesh(new THREE.CircleGeometry(r * halo, 18), new THREE.MeshBasicMaterial({ color: col, fog: false, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, -0.5, false));
    g.add(mesh(new THREE.CircleGeometry(r * halo * 0.55, 16), new THREE.MeshBasicMaterial({ color: col, fog: false, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, -0.3, false)); }
  g.children.forEach(m => { m.renderOrder = -1; }); sky8.add(g); STAR[name] = g; return g;
}
{ const th = -60 * D2R, d = [Math.cos(th), Math.sin(th)], p = [-Math.sin(th), Math.cos(th)];
  const DS = 0.72;   // stylised: the Dipper drawn at 72 % size so it and Polaris fit a portrait frame (the 5x pointer ratio is kept)
  const L = (x, y) => skyDir(DS * (x * d[0] + y * p[0]), DS * (x * d[1] + y * p[1]));
  addStar('Polaris', POL, 0.26, 0xfff6e0, 2.4);
  const DIP = [['Dubhe', 25, 0, 0.21, 0xffe2b8], ['Merak', 30, 0, 0.19, 0xffffff], ['Phecda', 30.8, 7.8, 0.18, 0xffffff], ['Megrez', 25.8, 8.6, 0.14, 0xffffff],
    ['Alioth', 25.2, 13.4, 0.2, 0xffffff], ['Mizar', 26.8, 17.2, 0.19, 0xffffff], ['Alkaid', 30.5, 22.5, 0.19, 0xdfe8ff]];
  for (const [n_, x, y, s, c] of DIP) addStar(n_, L(x, y), s * 1.25, c, 2.0);
  addStar('Kochab', L(-3, 15.5), 0.16, 0xffd9b0, 1.6); addStar('Pherkad', L(-0.5, 19.5), 0.12, 0xffffff, 1.4);
  addStar('Sirius', azAlt(140, 16), 0.5, 0xeaf3ff, 3.4);
  const sp = new THREE.Group(); for (let k = 0; k < 2; k++) { const r_ = mesh(new THREE.PlaneGeometry(SKYR * Math.tan(4.6 * D2R), SKYR * Math.tan(0.09 * D2R)), new THREE.MeshBasicMaterial({ color: 0xeaf3ff, fog: false, transparent: true, opacity: 0.8, depthWrite: false }), 0, 0, 0.2, false); r_.rotation.z = k * Math.PI / 2; sp.add(r_); }
  STAR.Sirius.add(sp); STAR.Sirius.spark = sp;
  // Orion's belt up and to the right of Sirius (helps it read as a real sky)
  [[127, 28], [125.5, 29.3], [124, 30.5]].forEach(([az, al], i) => addStar('Belt' + i, azAlt(az, al), 0.15, 0xe6eeff, 1.5));
  addStar('Betelgeuse', azAlt(112, 38), 0.17, 0xffb27a, 1.6); addStar('Rigel', azAlt(136, 24), 0.18, 0xd8e6ff, 1.7);
}
function skyTurn(ang) { const q = new THREE.Quaternion().setFromAxisAngle(POL, ang); sky8.quaternion.copy(q); stars.quaternion.copy(q); }
function starPos(n) { sky8.updateMatrixWorld(true); return STAR[n].getWorldPosition(V(0, 0, 0)); }
function twinkle(t) { const s = STAR.Sirius; const k = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29 + 1); s.scale.setScalar(k); s.spark.rotation.z = 0.15 * Math.sin(t * 0.8); s.spark.scale.setScalar(0.85 + 0.3 * Math.abs(Math.sin(t * 7.3))); }
MOODS.marsh = { bg: gradTex('#02061a', '#0c1838', '#233a66'), fog: [0x1a2a50, 40, 230], hemi: [0x9ab0dc, 0x1e2848, 1.75], sun: [0xc0d2f6, 1.2, [-12, 18, 10]] };
function marshBase(md, focus) { mood(md, focus); marsh.visible = true; stars.visible = sky8.visible = true; stars.material.size = 3.0; twinkle(T_); }
// phone in Bramble's right mitt (screen faces his eyes; dead = black)
const phone = new THREE.Group(); phone.add(box(0.09, 0.17, 0.022, 0x1b1b1b, 0, 0, 0)); const phoneScr = mesh(new THREE.PlaneGeometry(0.074, 0.145), B(0xaee4ff), 0, 0, 0.0125, false); phone.add(phoneScr); scene.add(phone);
const phoneL = new THREE.PointLight(0x9fd8ff, 0, 2.2, 1.5); scene.add(phoneL);
function holdPhone(p, on, up = 1) {
  phone.visible = true; const hd = hl(p, V(0, 0.28, 0.2)); const tgt = rl(p, V(0.1, 1.35 + 0.15 * up, 0.42));
  reach(p, 'R', tgt); phone.position.copy(handPos(p, 'R')).add(V(0, 0.07, 0)); phone.lookAt(hd);
  phoneScr.material.color.set(on > 0.5 ? 0xaee4ff : 0x0a0d12); phoneL.position.copy(phone.position).add(hd.clone().sub(phone.position).multiplyScalar(0.3)); phoneL.intensity = 2.2 * on;
}
function placeM(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, marshH(x, z) - 0.1, z); p.root.rotation.y = ry; }
function dogM(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, marshH(x, z), z); d.root.rotation.y = ry; }
function kitHide8() { marsh.visible = sky8.visible = phone.visible = false; phoneL.intensity = 0; stars.quaternion.identity(); sky8.quaternion.identity(); stars.material.size = 2.4; }

// ---------------- summit-hill kit (ep09): snowy hill with a switchback trail, rocky summit + cairn, valley trailhead, frozen river ----------------
// Summit plateau at the origin (height 0); the trail climbs from the trailhead TH9 on the valley floor (south, +z) to the top.
const hill = new THREE.Group(); scene.add(hill);
function hillH(x, z) {
  const r = Math.hypot(x, z);
  let h = -16 * sstep(3, 48, r);
  h += (vnoise(x * 0.06 + 3, z * 0.06) - 0.5) * 3.2 * sstep(5, 22, r) * (1 - sstep(50, 70, r));
  h += (vnoise(x * 0.45, z * 0.45) - 0.5) * 0.16 * sstep(1.5, 4, r);
  h += sstep(95, 170, r) * (10 + 34 * vnoise(x * 0.02 + 9, z * 0.02));
  return h;
}
const trailX = (z) => 1.4 * Math.sin(z * 0.16) + 0.4;     // the trail wiggles along +z
const TH9 = V(trailX(50), 0, 50);                           // trailhead on the valley floor
{
  const g = new THREE.PlaneGeometry(380, 380, 170, 170); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hillH(x, z) + (hash(x, z) - 0.5) * 0.05); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color(); const nr = n.attributes.normal;
  for (let i = 0; i < n.attributes.position.count; i += 3) {
    const x = n.attributes.position.getX(i), z = n.attributes.position.getZ(i);
    c.set(SNOW).lerp(new THREE.Color(0xc9d7ea), vnoise(x * 0.2, z * 0.2) * 0.7);
    const ny = nr.getY(i); if (ny < 0.8 && vnoise(x * 0.35 + 4, z * 0.35) > 0.5) c.lerp(new THREE.Color(0x7a7680), 0.55);   // rock shows on steep faces
    if (Math.abs(x - trailX(z)) < 0.55 && z > 1.5 && z < 56) c.lerp(new THREE.Color(0xb9c6d8), 0.55);                         // trodden trail
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  hill.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // frozen river across the valley
  const rv = mesh(new THREE.PlaneGeometry(300, 5, 60, 1).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x8fb4d2, shininess: 70, specular: 0x9fb8d8, flatShading: true }), 0, 0, 0, false);
  const rp = rv.geometry.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i); rp.setZ(i, rp.getZ(i) + 66 + 6 * Math.sin(x * 0.03)); rp.setY(i, hillH(x, 66) + 0.06); }
  rv.geometry.computeVertexNormals(); hill.add(rv);
}
// snowy pines: tiers + snow caps + trunk
const pineM = [M(0x1f4630), M(0x2a5339), M(0x234a34)], pineSnowM = M(0xeef4fb), trunkM9 = M(0x4e3626);
function pine9(x, z, s, seed_) {
  const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.0 * s, 5), trunkM9, 0, 0.5 * s, 0, false));
  for (let k = 0; k < 3; k++) { const r_ = (1.35 - k * 0.36) * s; g.add(mesh(new THREE.ConeGeometry(r_, 1.9 * s, 7), pineM[(seed_ + k) % 3], 0, (1.5 + k * 1.05) * s, 0, true));
    g.add(mesh(new THREE.ConeGeometry(r_ * 0.62, 0.75 * s, 7), pineSnowM, 0, (2.0 + k * 1.05) * s, 0, false)); }
  g.position.set(x, hillH(x, z) - 0.15, z); g.rotation.y = hash(seed_, 3) * 6; return g;
}
{
  let n = 0; for (let i = 0; n < 120 && i < 900; i++) {
    const a = hash(i, 91) * 6.28, r = 11 + Math.pow(hash(i, 92), 0.7) * 70; const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.abs(x - trailX(z)) < 3.2 && z > 0 && z < 60) continue;                       // keep the trail clear
    if (Math.abs(z - 66) < 5) continue;                                                     // and the river
    if (Math.hypot(x - TH9.x, z - TH9.z) < 5.5) continue;                                   // and the trailhead
    if (r < 20 && hash(i, 93) > 0.45) continue;                                             // thinner near the top
    hill.add(pine9(x, z, 0.8 + hash(i, 94) * 0.7 + sstep(20, 70, r) * 0.4, i)); n++;
  }
  // distant snowy peaks
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + hash(i, 95) * 0.2, r = 175 + hash(i, 96) * 50, h = 32 + hash(i, 97) * 46;
    const x = Math.sin(a) * r, z = Math.cos(a) * r, y0 = hillH(x, z) - 4; const cg = jitter(new THREE.ConeGeometry(h * 0.85, h, 6, 2), h * 0.05, true);
    const pk = mesh(cg, M(0x7b8ba6), x, y0 + h / 2, z, false); hill.add(pk);
    const cap = mesh(new THREE.ConeGeometry(h * 0.85 * 0.38, h * 0.38, 6), M(0xf4f8fd), x, y0 + h - h * 0.19 + 0.2, z, false); cap.rotation.y = pk.rotation.y; hill.add(cap); }
  // summit: snow-capped rocks round the plateau edge + a stone cairn
  const rock = (x, z, s, k = 0) => { const g2 = new THREE.Group(); g2.position.set(x, hillH(x, z) - 0.15 * s, z); g2.rotation.y = hash(x, z) * 6;
    const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.55 * s, 0), 0.08 * s, false), M(k ? 0x5b5f6b : 0x6a6e79), 0, 0.3 * s, 0); r_.scale.y = 0.75; g2.add(r_);
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.42 * s, 0), 0.04 * s, false), M(0xf4f8fd), 0.05 * s, 0.6 * s, 0, false); cap.scale.y = 0.3; g2.add(cap); hill.add(g2); return g2; };
  [[3.2, -1.2, 1.1], [-3.4, -0.4, 0.9], [2.4, 3.4, 0.7], [-2.6, 3.0, 0.8], [0.6, -3.6, 1.2], [-1.4, -3.3, 0.7], [4.2, 1.6, 0.6], [-4.4, 2.0, 1.0]].forEach(([x, z, s], i) => rock(x, z, s, i % 2));
  const cairn = new THREE.Group(); cairn.position.set(-3.9, hillH(-3.9, -0.4), -0.4);
  for (let k = 0; k < 6; k++) { const s = 0.42 - k * 0.055; const st = mesh(jitter(new THREE.IcosahedronGeometry(s, 0), s * 0.12, false), M(k % 2 ? 0x5e626d : 0x777b86), (hash(k, 1) - 0.5) * 0.06, 0.18 + k * 0.27, 0); st.scale.y = 0.55; st.rotation.y = k; cairn.add(st); }
  cairn.add(mesh(new THREE.IcosahedronGeometry(0.12, 0), M(0xf4f8fd), 0, 1.8, 0, false)); hill.add(cairn);
  // trailhead: wooden signpost with two arrow boards + a log bench + rocks along the valley trail
  const post = new THREE.Group(); post.position.set(TH9.x - 1.7, hillH(TH9.x - 1.7, TH9.z - 1.0), TH9.z - 1.0);
  post.add(box(0.14, 2.0, 0.14, 0x6b4a33, 0, 1.0, 0)); const b1 = box(1.0, 0.24, 0.06, 0x8a6240, 0.35, 1.7, 0); b1.rotation.z = 0.04; post.add(b1);
  const b2 = box(0.9, 0.22, 0.06, 0x7d5636, -0.3, 1.38, 0.02); b2.rotation.z = -0.05; post.add(b2); post.add(box(0.2, 0.08, 0.18, 0xf4f8fd, 0, 2.03, 0)); post.rotation.y = 0.5; hill.add(post);
  const bench = new THREE.Group(); bench.position.set(TH9.x + 2.4, hillH(TH9.x + 2.4, TH9.z - 2.2), TH9.z - 2.2); bench.rotation.y = -0.4;
  const lg = mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.8, 7), M(0x6b4a33), 0, 0.32, 0); lg.rotation.z = Math.PI / 2; bench.add(lg); bench.add(box(1.6, 0.07, 0.3, 0xf2f7fc, 0, 0.53, 0)); hill.add(bench);
  [[TH9.x - 3.4, TH9.z + 2.4, 0.8], [TH9.x + 3.8, TH9.z + 1.2, 0.6], [TH9.x + 1.8, TH9.z - 6, 0.9], [trailX(14) + 2.6, 14, 0.8], [trailX(9) - 2.4, 9, 0.7], [trailX(22) - 2.8, 22, 1.0]].forEach(([x, z, s], i) => rock(x, z, s, i % 2));
}
MOODS.hill = { bg: gradTex('#4c74ad', '#c9b7a8', '#f6d2a6'), fog: [0xe8d2bd, 45, 260], hemi: [0xfff0dc, 0x7d88aa, 1.85], sun: [0xffc58a, 2.3, [-16, 12, -18]] };   // late-afternoon summit
MOODS.hillAM = { bg: gradTex('#6b95cf', '#bcd3ea', '#e6eef7'), fog: [0xdce6f1, 45, 260], hemi: [0xf2f6fc, 0x8496b0, 2.05], sun: [0xfff4e2, 2.0, [14, 18, 20]] };   // bright morning
function hillBase(md, focus) { mood(md, focus); hill.visible = true; }
function placeH(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, hillH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dogH(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, hillH(x, z), z); d.root.rotation.y = ry; }
// ---------------- outfits (ep09): swap Bramble's jacket for a cotton hoodie (darkens as it soaks), a navy base layer or an orange fleece ----------------
const hoodM = new THREE.MeshLambertMaterial({ color: 0x9ca3ad, flatShading: true }), hoodPatchM = new THREE.MeshLambertMaterial({ color: 0x9ca3ad, flatShading: true });
const CLOTH = { plaid: PLAID, hoodie: hoodM, base: M(0x26375e), fleece: M(0xe2762b) };
man.cloth = []; man.upper.traverse(m => { if (m.isMesh && m.material === PLAID) man.cloth.push(m); });
const zipper9 = man.upper.children[2];
const hood = new THREE.Group(); man.upper.add(hood);
hood.add(mesh(new THREE.BoxGeometry(0.5, 0.32, 0.2), hoodM, 0, 0.88, -0.27)); hood.add(mesh(new THREE.BoxGeometry(0.4, 0.17, 0.035), hoodPatchM, 0, 0.2, 0.225));   // hood + front pocket
hood.add(box(0.025, 0.2, 0.02, 0xf2f2f2, -0.08, 0.68, 0.225)); hood.add(box(0.025, 0.17, 0.02, 0xf2f2f2, 0.08, 0.69, 0.225));                                     // drawstrings
const sweat = []; for (const [x, y, z, w, h] of [[0, 0.58, 0.214, 0.34, 0.26], [0, 0.78, 0.214, 0.42, 0.08], [-0.33, 0.55, 0, 0.02, 0.22], [0.33, 0.55, 0, 0.02, 0.22]]) {
  const m = mesh(new THREE.BoxGeometry(w, h, x ? 0.18 : 0.012), new THREE.MeshLambertMaterial({ color: 0x3b4048, flatShading: true, transparent: true, opacity: 0 }), x, y, z, false); man.upper.add(m); sweat.push(m); }
const waist = new THREE.Group(); man.upper.add(waist);    // fleece tied round the waist
waist.add(box(0.7, 0.13, 0.48, 0xe2762b, 0, 0.04, 0)); waist.add(box(0.16, 0.24, 0.08, 0xd06a25, -0.07, -0.06, 0.26)); waist.add(box(0.16, 0.22, 0.08, 0xd06a25, 0.08, -0.07, 0.26));
function outfit(p, kind, wet = 0, tied = false) {
  for (const m of p.cloth) m.material = CLOTH[kind];
  hoodM.color.set(0x9ca3ad).lerp(new THREE.Color(0x5a6069), wet * 0.8); hoodPatchM.color.copy(hoodM.color).multiplyScalar(0.92);
  hood.visible = kind === 'hoodie'; zipper9.visible = kind === 'plaid' || kind === 'fleece'; waist.visible = tied;
  sweat.forEach(s => { s.visible = kind === 'hoodie' && wet > 0.05; s.material.opacity = 0.75 * clamp(wet * 1.4 - 0.2); });
}
function shiver(p, k, t) { if (k <= 0) return; p.root.position.x += Math.sin(t * 47) * 0.012 * k; p.root.position.z += Math.sin(t * 41 + 1) * 0.01 * k;
  p.upper.rotation.z += Math.sin(t * 39) * 0.03 * k; p.head.rotation.y += Math.sin(t * 53) * 0.04 * k; p.chatter = k; }
// arms wrapped round the body (cold), thumbs-up, arms-up pull-over (taking a top off)
function hug(p, o = {}) { pose(p, { aL: -0.7, aR: -0.75, aLz: 0.42, aRz: -0.42, eL: -1.45, eR: -1.4, lean: 0.12, hx: 0.1, ...o }); p.armL.fore.rotation.z = 0.75; p.armR.fore.rotation.z = -0.75; }
const snowHat = new THREE.Group(); for (let i = 0; i < 5; i++) snowHat.add(mesh(jitter(new THREE.IcosahedronGeometry(0.09 + hash(i, 4) * 0.05, 0), 0.02, false), M(0xf6f9fd), (hash(i, 1) - 0.5) * 0.36, 0.62 + hash(i, 2) * 0.08, (hash(i, 3) - 0.5) * 0.3, false)); man.head.add(snowHat);
const snowArm = mesh(jitter(new THREE.IcosahedronGeometry(0.13, 0), 0.02, false), M(0xf6f9fd), 0, 0.1, 0.12, false); snowArm.scale.y = 0.5; man.armL.add(snowArm);
function kitHide9() { hill.visible = false; outfit(man, 'plaid', 0, false); snowHat.visible = snowArm.visible = false; man.chatter = 0; }

// ---------------- woodland-clearing kit (ep10): snowy clearing at sunrise ringed by pines + birches, frozen creek, small camp ----------------
// Clearing centre CC; camp at the south edge (+z); two animal trails leave camp to the north (-z): fox trail A (dead straight, NE) and
// Biscuit's trail B (zigzags round stumps and bushes, NW). North is -z, east is +x (the low sun is in the east).
const wood = new THREE.Group(); scene.add(wood);
const CC = V(0, 0, -5);
const creekZ = (x) => -22 + 2.2 * Math.sin(x * 0.12 + 0.6);
function woodH(x, z) {
  const r = Math.hypot(x - CC.x, z - CC.z);
  let h = (vnoise(x * 0.05 + 2, z * 0.05) - 0.5) * 1.1;
  h += (vnoise(x * 0.2, z * 0.2 + 4) - 0.5) * 0.3 * sstep(15, 24, r);
  h += sstep(26, 62, r) * (3 + 9 * vnoise(x * 0.03, z * 0.03));
  h += sstep(85, 160, r) * (14 + 32 * vnoise(x * 0.015 + 5, z * 0.015));
  h -= 0.55 * (1 - sstep(1.1, 2.8, Math.abs(z - creekZ(x))));          // creek channel
  return h;
}
{
  const g = new THREE.PlaneGeometry(360, 360, 180, 180); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x - CC.x, z - CC.z); p.setY(i, woodH(x, z) + (hash(x, z) - 0.5) * 0.08 * sstep(24, 30, r)); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color(); const nr = n.attributes.normal;
  for (let i = 0; i < n.attributes.position.count; i += 3) {
    const x = n.attributes.position.getX(i), z = n.attributes.position.getZ(i);
    c.set(SNOW).lerp(new THREE.Color(0xd3dfee), vnoise(x * 0.25, z * 0.25) * 0.65);
    if (nr.getY(i) < 0.78 && vnoise(x * 0.3 + 4, z * 0.3) > 0.55) c.lerp(new THREE.Color(0x76727c), 0.5);
    if (Math.hypot(x - 0.2, z - 4.6) < 3.2) c.lerp(new THREE.Color(0xc8d4e4), 0.35);              // trampled snow round camp
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  wood.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // frozen creek: a glossy blue-grey ribbon in the channel with drifted snow patches
  const cg = new THREE.PlaneGeometry(160, 2.0, 80, 2).rotateX(-Math.PI / 2); const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i) + creekZ(x); cp.setZ(i, z); cp.setY(i, woodH(x, creekZ(x)) + 0.06); }
  cg.computeVertexNormals();
  wood.add(mesh(cg, new THREE.MeshPhongMaterial({ color: 0x92b6d3, shininess: 80, specular: 0xa8c0dc, flatShading: true }), 0, 0, 0, false));
  for (let i = 0; i < 12; i++) { const x = -40 + i * 7 + hash(i, 3) * 4; const d = mesh(new THREE.CircleGeometry(0.5 + hash(i, 4) * 0.6, 7).rotateX(-Math.PI / 2), M(0xe3ecf6), x, woodH(x, creekZ(x)) + 0.075, creekZ(x) + (hash(i, 5) - 0.5) * 0.8, false); d.scale.z = 0.45; wood.add(d); }
}
// ---- trails: polylines + walk-along helpers ----
function polyline(fn, n) { const pts = []; for (let i = 0; i <= n; i++) pts.push(fn(i / n)); const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, cum, len: cum[cum.length - 1] }; }
function atLen(pl, d) { d = clamp(d, 0, pl.len); let i = 1; while (i < pl.cum.length - 1 && pl.cum[i] < d) i++;
  const k = (d - pl.cum[i - 1]) / Math.max(1e-6, pl.cum[i] - pl.cum[i - 1]); const p = pl.pts[i - 1].clone().lerp(pl.pts[i], k); const tg = pl.pts[i].clone().sub(pl.pts[i - 1]).normalize();
  return { p, tg, n: V(-tg.z, 0, tg.x), ry: Math.atan2(tg.x, tg.z) }; }
const A0 = V(2.7, 0, 2.6), A1 = V(8.8, 0, -12.6), dirA = A1.clone().sub(A0).normalize(), nA = V(-dirA.z, 0, dirA.x);
const plA = polyline(s => A0.clone().lerp(A1, s), 8);
const plA2 = polyline(s => A0.clone().lerp(A1, s).addScaledVector(nA, 0.5), 8);                  // Bramble walks just east of the fox line
const B0 = V(1.7, 0, 2.6), B1 = V(-8.0, 0, -14.4), dirB = B1.clone().sub(B0).normalize(), nB = V(-dirB.z, 0, dirB.x);
const wigB = (s) => (1.55 * Math.sin(s * Math.PI * 5) + 0.45 * Math.sin(s * Math.PI * 13 + 1)) * sstep(0, 0.1, s) * (1 - sstep(0.92, 1, s));
const plB = polyline(s => B0.clone().lerp(B1, s).addScaledVector(nB, wigB(s)), 220);
const LOG = A1.clone().addScaledVector(dirA, 0.75), FOXS = A1.clone().addScaledVector(dirA, 1.4);
const dirC = V(1, 0, -0.3).normalize(), plC = polyline(s => FOXS.clone().addScaledVector(dirC, s * 16), 4);
const DOGE = B1.clone();
// ---- persistent prints (ep10, backlog #4): paw / boot prints drawn once into textures, laid along a trail as instances, revealed by distance ----
function drawPaw(x, cx, cy, s, kind, col) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = col;
  const ov = (a, b, rx, ry, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, Math.PI * 2); x.fill(); };
  if (kind === 'fox') {          // narrow, toes bunched forward: the whole print fits in a diamond
    ov(0, 0.36, 0.2, 0.16); ov(-0.11, -0.42, 0.1, 0.16, 0.1); ov(0.11, -0.42, 0.1, 0.16, -0.1); ov(-0.27, -0.08, 0.09, 0.14, 0.35); ov(0.27, -0.08, 0.09, 0.14, -0.35);
    ov(-0.12, -0.7, 0.035, 0.05); ov(0.12, -0.7, 0.035, 0.05);
  } else if (kind === 'dog') {   // rounder and wider, big heel pad, toes splayed
    ov(0, 0.33, 0.34, 0.26); ov(-0.17, -0.42, 0.15, 0.17, 0.15); ov(0.17, -0.42, 0.15, 0.17, -0.15); ov(-0.47, -0.08, 0.13, 0.16, 0.5); ov(0.47, -0.08, 0.13, 0.16, -0.5);
    ov(-0.2, -0.7, 0.045, 0.06); ov(0.2, -0.7, 0.045, 0.06); ov(-0.6, -0.32, 0.04, 0.05); ov(0.6, -0.32, 0.04, 0.05);
  } else {                       // boot: sole with tread bars
    x.beginPath(); x.ellipse(0, -0.3, 0.32, 0.42, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(0, 0.52, 0.26, 0.3, 0, 0, Math.PI * 2); x.fill(); x.fillRect(-0.24, -0.05, 0.48, 0.5);
  }
  x.restore();
}
function pawTex(kind) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.shadowColor = 'rgba(52,82,124,0.9)'; x.shadowBlur = 7; drawPaw(x, 64, 64, 52, kind, 'rgba(70,104,150,0.82)');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function printsAlong(pl, step, side, o = {}) {
  const L = []; let i = 0;
  for (let d = o.start || 0.2; d < pl.len - (o.end || 0); d += step, i++) {
    const a = atLen(pl, d); const sd = (i % 2 ? 1 : -1) * side + (o.jit ? (hash(i, 7 + (o.seed || 0)) - 0.5) * o.jit : 0);
    const p = a.p.clone().addScaledVector(a.n, sd); const ang = Math.atan2(-a.tg.x, -a.tg.z) + (o.turn ? (i % 2 ? 1 : -1) * o.turn : 0) + (o.jit ? (hash(i, 3) - 0.5) * 0.25 : 0);
    L.push({ x: p.x, z: p.z, ang, d });
    if (o.double) { const q = p.clone().addScaledVector(a.tg, o.double).addScaledVector(a.n, (hash(i, 9) - 0.5) * 0.1); L.push({ x: q.x, z: q.z, ang: ang + (hash(i, 8) - 0.5) * 0.35, d: d + 0.01 }); }
  }
  return L;
}
const _o3 = new THREE.Object3D();
function printMesh(kind, list, size) {
  const g = new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: pawTex(kind), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), list.length);
  m.list = list; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; wood.add(m); showPrints(m, 1e9); return m;
}
function showPrints(m, d1, d0 = -1e9) {
  m.list.forEach((q, i) => { const on = q.d <= d1 && q.d >= d0; _o3.position.set(q.x, woodH(q.x, q.z) + 0.03, q.z); _o3.rotation.set(0, q.ang, 0); _o3.scale.setScalar(on ? 1 : 1e-4); _o3.updateMatrix(); m.setMatrixAt(i, _o3.matrix); });
  m.instanceMatrix.needsUpdate = true;
}
// soft trodden groove under a trail so it still reads as a line in wide shots
function groove(pl, w, op) {
  const pos = []; const P = (d, s) => { const a = atLen(pl, d); const q = a.p.clone().addScaledVector(a.n, s * w / 2); return [q.x, woodH(q.x, q.z) + 0.018, q.z]; };
  const n = Math.ceil(pl.len / 0.25);
  for (let i = 0; i < n; i++) { const d0 = i / n * pl.len, d1 = (i + 1) / n * pl.len; const a = P(d0, -1), b = P(d0, 1), c = P(d1, 1), e = P(d1, -1); pos.push(...a, ...b, ...c, ...a, ...c, ...e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xaec0d8, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.receiveShadow = true; wood.add(m); return m;
}
const foxA = printMesh('fox', printsAlong(plA, 0.33, 0.018, { jit: 0.03, start: 0.1 }), 0.2);
const dogB = printMesh('dog', printsAlong(plB, 0.27, 0.1, { double: 0.08, jit: 0.07, turn: 0.18, seed: 2 }), 0.27);
const foxC = printMesh('fox', printsAlong(plC, 0.33, 0.018, { jit: 0.03, start: 0.6, seed: 5 }), 0.2);
const bootA = printMesh('boot', printsAlong(plA2, 0.4, 0.15, { start: 0.3 }), 0.36);
const grooveA = groove(plA, 0.32, 0.38), grooveB = groove(plB, 0.42, 0.38), grooveC = groove(plC, 0.3, 0.32);
// ---- trees, bushes, stumps, rocks ----
function segNear(x, z, pl, r) { for (let i = 0; i < pl.pts.length; i += Math.max(1, Math.floor(pl.pts.length / 60))) if (Math.hypot(x - pl.pts[i].x, z - pl.pts[i].z) < r) return true; return false; }
function bush(x, z, s, sd) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const r_ = (0.32 + hash(sd, i) * 0.2) * s;
    const b = mesh(jitter(new THREE.IcosahedronGeometry(r_, 0), 0.05 * s, false), M(i % 2 ? 0x34502f : 0x45603a), (hash(i, sd) - 0.5) * 0.7 * s, r_ * 0.8, (hash(sd + 1, i) - 0.5) * 0.6 * s); g.add(b);
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(r_ * 0.75, 0), 0.03 * s, false), M(0xf2f6fb), b.position.x, b.position.y + r_ * 0.45, b.position.z, false); cap.scale.y = 0.45; g.add(cap); }
  g.position.set(x, woodH(x, z) - 0.05, z); g.rotation.y = hash(sd, 9) * 6; wood.add(g); return g; }
function stump10(x, z, s) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.3 * s, 0.38 * s, 0.6 * s, 7), M(0x6b4a33), 0, 0.3 * s, 0)); g.add(mesh(new THREE.CylinderGeometry(0.32 * s, 0.32 * s, 0.1 * s, 7), M(0xf4f8fc), 0, 0.63 * s, 0, false));
  g.add(mesh(new THREE.CylinderGeometry(0.24 * s, 0.24 * s, 0.02, 7), M(0xc9a27a), 0, 0.6 * s, 0, false)); g.position.set(x, woodH(x, z) - 0.05, z); wood.add(g); return g; }
function rock10(x, z, s, k = 0) { const g = new THREE.Group(); g.position.set(x, woodH(x, z) - 0.12 * s, z); g.rotation.y = hash(x, z) * 6;
  const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.5 * s, 0), 0.08 * s, false), M(k ? 0x5f6470 : 0x6e7280), 0, 0.25 * s, 0); r_.scale.y = 0.7; g.add(r_);
  const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.38 * s, 0), 0.04 * s, false), M(0xf4f8fd), 0.04 * s, 0.52 * s, 0, false); cap.scale.y = 0.3; g.add(cap); wood.add(g); return g; }
{
  let n = 0; for (let i = 0; n < 150 && i < 1400; i++) {
    const a = hash(i, 191) * 6.28, r = 12.5 + Math.pow(hash(i, 192), 0.8) * 58; const x = CC.x + Math.sin(a) * r, z = CC.z + Math.cos(a) * r;
    if (segNear(x, z, plA, 2.6) || segNear(x, z, plB, 2.6) || segNear(x, z, plC, 2.2)) continue;
    if (Math.abs(z - creekZ(x)) < 2.6) continue;
    if (Math.hypot(x - 0.5, z - 5) < 6.5) continue;                                     // camp
    if (Math.hypot(x - 1.5, z - 14) < 9) continue;                                      // keep the camera side open to the south
    const birchy = hash(i, 193) > 0.68;
    const tr = birchy ? birch(x, z, 0.75 + hash(i, 194) * 0.45, i) : pine9(x, z, 0.85 + hash(i, 194) * 0.7 + sstep(25, 60, r) * 0.4, i);
    tr.position.y = woodH(x, z) - 0.15; wood.add(tr); n++;
  }
  // the big spruce where Biscuit ends up (end of trail B), a few bushes round it
  const big = pine9(DOGE.x - 1.7, DOGE.z - 3.0, 1.75, 3); big.position.y = woodH(DOGE.x - 1.7, DOGE.z - 3.0) - 0.15; wood.add(big);
  bush(DOGE.x + 1.8, DOGE.z - 1.0, 1.0, 1); bush(DOGE.x - 2.4, DOGE.z + 0.6, 0.9, 2);
  // trail B loops round a stump or a bush at every bend
  for (let k = 1; k < 5; k++) { const s = 0.1 + k * 0.2; const base = B0.clone().lerp(B1, s); const sg = Math.sign(Math.sin(s * Math.PI * 5)) || 1; const q = base.addScaledVector(nB, sg * 0.35 + wigB(s) * 0.35);
    if (k % 2) stump10(q.x, q.z, 1.0); else bush(q.x, q.z, 0.85, 10 + k); }
  // fallen log across the end of the fox trail
  const lg = new THREE.Group(); lg.position.set(LOG.x, woodH(LOG.x, LOG.z), LOG.z); lg.rotation.y = Math.atan2(dirA.x, dirA.z) + Math.PI / 2;
  const trunk = mesh(new THREE.CylinderGeometry(0.24, 0.27, 3.4, 8), M(0x5e4130), 0, 0.22, 0); trunk.rotation.x = Math.PI / 2; trunk.rotation.z = 0; lg.add(trunk); trunk.rotation.set(0, 0, Math.PI / 2);
  lg.add(box(3.0, 0.1, 0.36, 0xf3f7fc, 0, 0.47, 0)); lg.add(mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 8), M(0xc9a27a), 1.71, 0.22, 0, false)); lg.children[2].rotation.z = Math.PI / 2;
  const br = box(0.08, 0.6, 0.08, 0x5e4130, -0.9, 0.55, 0.05); br.rotation.z = 0.6; lg.add(br); wood.add(lg);
  // foreground dressing: rocks + bushes round the clearing edge so wides have depth
  [[-5.5, 5.5, 0.9], [6.5, 4.2, 0.7], [-3.8, -4.5, 0.6], [4.6, -3.0, 0.5], [11.5, -6.5, 1.1], [-11, -3.5, 1.0], [12.0, -15.5, 0.8], [-4.4, -17, 0.7]].forEach(([x, z, s], i) => rock10(x, z, s, i % 2));
  [[-6.5, 2.5, 1.0], [7.2, 1.0, 0.9], [-10, -8.5, 1.1], [12.5, -10, 1.0], [3.4, -15.6, 0.8]].forEach(([x, z, s], i) => bush(x, z, s, 30 + i));
  // distant snowy peaks beyond the woods
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28 + hash(i, 195) * 0.2, r = 180 + hash(i, 196) * 50, h = 34 + hash(i, 197) * 44;
    const x = Math.sin(a) * r, z = Math.cos(a) * r, y0 = woodH(x, z) - 6; const pk = mesh(jitter(new THREE.ConeGeometry(h * 0.85, h, 6, 2), h * 0.05, true), M(0x7f8fab), x, y0 + h / 2, z, false); wood.add(pk);
    const cap = mesh(new THREE.ConeGeometry(h * 0.85 * 0.38, h * 0.38, 6), M(0xf6f3f2), x, y0 + h - h * 0.19 + 0.2, z, false); wood.add(cap); }
}
// ---- camp: tent with fairy lights, cold fire ring, Biscuit's empty bed + bowl ----
const T10 = V(-2.3, 0, 4.0), FR10 = V(0.2, 0, 6.0), BED = V(2.3, 0, 3.6);
{
  const tent = new THREE.Group(); tent.position.set(T10.x, woodH(T10.x, T10.z), T10.z); tent.rotation.y = 0.35;
  for (const s of [-1, 1]) { const w = box(0.06, 1.75, 2.4, 0xe8642c, s * 0.62, 0.72, 0); w.rotation.z = s * 0.62; tent.add(w); }
  const door = mesh(new THREE.CircleGeometry(0.55, 3), B(0x3a1f12), 0, 0.42, 1.21, false); door.rotation.z = Math.PI / 2; door.scale.set(1.2, 1, 1); tent.add(door);
  tent.add(box(0.1, 0.1, 2.5, 0xb84a1c, 0, 1.43, 0)); tent.add(box(1.4, 0.1, 2.1, 0xf3f7fc, 0, 1.48, 0)); tent.children[tent.children.length - 1].scale.set(0.3, 1, 1);
  const lc = [0xff4a3a, 0xffd23f, 0x3ad16f, 0x4fb3ff, 0xff8ad8];
  for (let i = 0; i < 9; i++) tent.add(mesh(new THREE.IcosahedronGeometry(0.045, 0), B(lc[i % 5]), 0, 1.38 - 0.06 * Math.sin(i / 8 * Math.PI * 4) ** 2, -1.15 + i * 0.29, false));
  wood.add(tent);
  const fr = new THREE.Group(); fr.position.set(FR10.x, woodH(FR10.x, FR10.z), FR10.z);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; fr.add(mesh(new THREE.DodecahedronGeometry(0.15, 0), M(0x6d727c), Math.cos(a) * 0.55, 0.07, Math.sin(a) * 0.55)); }
  const c1 = box(0.8, 0.12, 0.12, 0x2b211c, 0, 0.07, 0); c1.rotation.y = 0.6; const c2 = box(0.8, 0.12, 0.12, 0x33261e, 0, 0.12, 0); c2.rotation.y = -0.7; fr.add(c1, c2);
  fr.add(mesh(new THREE.CircleGeometry(0.45, 8).rotateX(-Math.PI / 2), M(0x8a8a8f), 0, 0.02, 0, false)); wood.add(fr);
  const bed = new THREE.Group(); bed.position.set(BED.x, woodH(BED.x, BED.z), BED.z); bed.rotation.y = 0.2;
  bed.add(box(1.0, 0.08, 0.7, 0x2f6f9e, 0, 0.04, 0)); bed.add(box(1.0, 0.14, 0.1, 0x285f88, 0, 0.09, -0.32)); bed.add(box(0.1, 0.14, 0.7, 0x285f88, -0.48, 0.09, 0));
  bed.add(mesh(new THREE.CircleGeometry(0.22, 9).rotateX(-Math.PI / 2), M(0x24577e), 0.1, 0.085, 0.05, false));            // the dent where he slept
  const bowl10 = mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.09, 9), M(0xc8312a), 0.75, 0.05, 0.25); bed.add(bowl10); wood.add(bed);
}
MOODS.woodSun = { bg: gradTex('#5a83bf', '#e7b79e', '#ffdcbc'), fog: [0xe6e3ea, 42, 240], hemi: [0xe8eef9, 0x8898b8, 1.8], sun: [0xffb878, 2.6, [24, 9, -5]] };
function woodBase(md, focus) { mood(md, focus); wood.visible = true; }
function placeW(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, woodH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dogW(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, woodH(x, z), z); d.root.rotation.y = ry; }
// ---- the fox: Biscuit's rig, re-coloured and re-proportioned (orange coat, black socks + ear backs, amber eyes, big white-tipped brush) ----
function makeFox() {
  const f = makeDog(); const OR = 0xd2652a;
  f.root.traverse(o => { if (!o.isMesh) return; const c = o.material.color.getHex(); if (c === 0x7d8a9c) o.material = M(OR); else if (c === 0x59c4ff) o.material = M(0xf2a516); });
  f.legs.forEach(l => { l.children[0].material = M(OR); l.lower.children.forEach(m => m.material = M(0x2b1e18)); });
  f.ears.forEach(e => { e.children[0].material = M(0x3a2418); e.scale.set(1.15, 1.35, 1.15); });
  f.tail.children[0].material = M(OR); f.tail.scale.set(1.9, 1.5, 1.9); f.root.scale.set(0.8, 0.88, 1.0); f.head.scale.set(0.82, 0.82, 1.22);
  return f;
}
const fox = makeFox(); scene.add(fox.root);
function foxReset(f) { dogReset(f); f.root.scale.set(0.8, 0.88, 1.0); f.tail.rotation.set(-1.25, 0, 0); }
function foxW(x, z, ry) { fox.root.visible = true; foxReset(fox); fox.root.position.set(x, woodH(x, z), z); fox.root.rotation.y = ry; }
// ---- Christmas sausages hanging from Biscuit's mouth ----
const sausages = new THREE.Group(); dog.head.add(sausages); sausages.position.set(0, -0.15, 0.32);
for (let i = 0; i < 5; i++) { const s = mesh(new THREE.CapsuleGeometry(0.038, 0.1, 3, 6), M(i % 2 ? 0xa4482e : 0xb5553a), 0, 0, 0, false); s.rotation.z = Math.PI / 2; sausages.add(s); }
function sausageSwing(t, k = 1) { sausages.visible = true; sausages.children.forEach((s, i) => { const side = i - 2; const sw = Math.sin(t * 5 + i) * 0.03 * k;
  s.position.set(side * 0.15, -0.1 * side * side + 0.02 + sw, 0.02 * Math.abs(side)); s.rotation.set(0, 0, Math.PI / 2 + side * 0.55); }); }
// ---- new poses (ep10, backlog #9): kneel on one knee (reads side-on) and a sit-down fall ----
function kneel(p, o = {}) { pose(p, { lL: -1.35, kL: 1.45, lR: 0.15, kR: 1.55, lean: 0.12, ...o }); p.root.position.y -= 0.42; }
function sitFall(p, k, o = {}) {   // k 0 = crouched, 1 = sat down in the snow, legs out, hands behind
  pose(p, { lL: lerp(-1.3, -1.5, k), lR: lerp(-1.25, -1.45, k), kL: lerp(2.2, 0.3, k), kR: lerp(2.15, 0.45, k), lean: lerp(0.35, -0.32, k),
    aL: lerp(-0.2, 0.75, k), aR: lerp(-0.2, 0.7, k), aLz: lerp(0.08, 0.3, k), aRz: lerp(-0.08, -0.3, k), eL: lerp(-0.3, -0.05, k), eR: lerp(-0.3, -0.05, k), ...o });
  p.root.position.y -= lerp(0.43, 0.8, k);
}
function kitHide10() { wood.visible = false; fox.root.visible = false; sausages.visible = false; }

function crouchK(p, k, o = {}) { pose(p, { lL: -1.3 * k, lR: -1.25 * k, kL: 0.06 + 2.14 * k, kR: 0.06 + 2.09 * k, lean: 0.06 + 0.29 * k, ...o }); p.root.position.y -= 0.43 * k; }
function kneelK(p, k, o = {}) { pose(p, { lL: -1.35 * k, kL: 0.06 + 1.39 * k, lR: 0.15 * k, kR: 0.06 + 1.49 * k, lean: 0.12 * k, aL: -0.05, aR: -0.05, ...o }); p.root.position.y -= 0.42 * k; }
// ---------------- glacier kit (ep11): sunny high glacier between rock walls, marker wands, mountain hut on a knoll, sun disc + snow glints ----------------
// Route runs up-glacier from the origin towards the hut (-z). North is -z. The low winter sun is ahead-left (south-west of the route... just "ahead").
const glac = new THREE.Group(); scene.add(glac);
const RTX = z => 1.6 * Math.sin(z * 0.045);                 // route x at z
const HUT = V(RTX(-68) + 3.2, 0, -68);
function glacH(x, z) {
  const ax = Math.abs(x - RTX(z) * 0.5);
  let h = -z * 0.055;
  h += (vnoise(x * 0.06 + 7, z * 0.06) - 0.5) * 1.4 + (vnoise(x * 0.25, z * 0.25 + 3) - 0.5) * 0.22;
  h += Math.min(38, Math.pow(Math.max(0, ax - 27), 1.3) * 0.42 * (0.7 + 0.6 * vnoise(x * 0.03, z * 0.03)));   // valley walls
  h += 2.6 * Math.exp(-((x - HUT.x) ** 2 + (z - HUT.z) ** 2) / 90);                                                 // the hut's knoll
  return h;
}
const gG = (v, dy = 0) => V(v.x, glacH(v.x, v.z) + dy, v.z);
const SUND = V(-0.42, 0.5, -0.9).normalize();
{
  const g = new THREE.PlaneGeometry(420, 420, 200, 200); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 40; p.setZ(i, z); p.setY(i, glacH(x, z) + (hash(x, z) - 0.5) * 0.06); }
  const n = g.toNonIndexed(); n.computeVertexNormals();
  const col = new Float32Array(n.attributes.position.count * 3); const c = new THREE.Color(); const P_ = n.attributes.position;
  const a_ = new THREE.Vector3(), b_ = new THREE.Vector3(), c_ = new THREE.Vector3();
  for (let i = 0; i < P_.count; i += 3) {
    a_.fromBufferAttribute(P_, i); b_.fromBufferAttribute(P_, i + 1); c_.fromBufferAttribute(P_, i + 2);
    const ny = b_.clone().sub(a_).cross(c_.clone().sub(a_)).normalize().y; const x = a_.x, z = a_.z;
    if (Math.abs(ny) < 0.6 + hash(Math.round(x * 2), Math.round(z * 2)) * 0.12) c.set(hash(Math.round(x * 0.7), Math.round(z * 0.7)) > 0.5 ? 0x535b68 : 0x646d7b);   // rock walls
    else { c.set(0xf7fbff).lerp(new THREE.Color(0xd5e4f4), vnoise(x * 0.2, z * 0.2) * 0.55);
      if (vnoise(x * 0.32, z * 0.025) > 0.64) c.lerp(new THREE.Color(0xbcd5ee), 0.45);                // flow bands along the glacier
      if (Math.abs(x - RTX(z)) < 0.55 && z < 8 && z > -64) c.lerp(new THREE.Color(0xc9d8ea), 0.5); }   // the trodden track
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  glac.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // crevasse fields off to the sides: dark blue slots with white lips
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (9 + hash(i, 41) * 8), z = -8 - hash(i, 42) * 60; const L = 2.5 + hash(i, 43) * 3;
    const s_ = mesh(new THREE.BoxGeometry(L, 0.06, 0.28), M(0x2c5f93), x, glacH(x, z) + 0.03, z, false); s_.rotation.y = 0.15 * (hash(i, 44) - 0.5); glac.add(s_);
    const lip = mesh(new THREE.BoxGeometry(L * 1.05, 0.09, 0.12), M(0xffffff), x, glacH(x, z) + 0.05, z + 0.2, false); lip.rotation.y = s_.rotation.y; glac.add(lip); }
  // seracs: blue-white ice blocks near the walls
  for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1, x = side * (17 + hash(i, 51) * 4), z = -10 - hash(i, 52) * 70;
    const s_ = mesh(jitter(new THREE.BoxGeometry(2 + hash(i, 53) * 2, 2.5 + hash(i, 54) * 3, 2), 0.25, false), M(hash(i, 55) > 0.5 ? 0xd7ecfb : 0xa9d0ef), x, glacH(x, z) + 1, z); s_.rotation.set(0.1, hash(i, 56) * 3, 0.12); glac.add(s_); }
  // big peaks all round, a giant one behind the hut
  const peak = (x, z, rad, h, sn = 0.42) => { let pg = new THREE.ConeGeometry(rad, h, 7, 6); pg = jitter(pg, rad * 0.09, false);
    const pc = new Float32Array(pg.attributes.position.count * 3);
    for (let j = 0; j < pg.attributes.position.count; j += 3) { const y = (pg.attributes.position.getY(j) + pg.attributes.position.getY(j + 1) + pg.attributes.position.getY(j + 2)) / 3;
      c.set((y + h / 2) / h > sn + hash(j, x) * 0.22 ? 0xf6f9fd : (hash(j, z) > 0.5 ? 0x4f5866 : 0x5f6977)); for (let k = 0; k < 3; k++) pc.set([c.r, c.g, c.b], (j + k) * 3); }
    pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    glac.add(mesh(pg, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), x, glacH(x, z) + h / 2 - 8, z, false)); };
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + hash(i, 61) * 0.2, r = 120 + hash(i, 62) * 70; peak(Math.cos(a) * r, Math.sin(a) * r - 40, 26 + hash(i, 63) * 16, 70 + hash(i, 64) * 50); }
  peak(18, -175, 46, 135, 0.35); peak(-34, -150, 30, 95); peak(52, -128, 28, 88);
  // boulders with snow caps (foreground depth)
  const rockAt = [[-3.4, 2.5, 0.8], [3.8, -4, 0.9], [-4.6, -12, 1.2], [4.2, -19, 0.7], [-3.6, -27, 0.9], [5.2, -35, 1.3], [-4.4, -44, 0.8], [3.6, -52, 1.0], [-2.8, -60, 1.1], [7.5, -63, 1.4]];
  for (const [x0, z, s] of rockAt) { const x = RTX(z) + x0; const g2 = new THREE.Group(); g2.position.set(x, glacH(x, z) - 0.15 * s, z); g2.rotation.y = hash(x, z) * 6;
    for (let k = 0; k < 3; k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.22), 0), 0.08 * s, false), M(k % 2 ? 0x4b5361 : 0x5b6472), (k - 1) * 0.45 * s, 0.35 * s * (1 - k * 0.2), (hash(k, x) - 0.5) * 0.4 * s); r_.scale.y = 0.75; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.42 * s, 0), 0.05 * s, false), M(0xf4f8fd), -0.1 * s, 0.68 * s, 0, false); cap.scale.y = 0.32; g2.add(cap); glac.add(g2); }
}
// marker wands along the route (bamboo + orange flag); one stands right where the gag happens
const WANDS = []; const GAGZ = -31;
function wand(x, z) { const w = new THREE.Group(); w.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.7, 5), M(0xc9a35a), 0, 0.85, 0));
  const f = mesh(new THREE.BoxGeometry(0.02, 0.17, 0.24), M(0xff6a1a), 0, 1.58, 0.12); w.add(f); w.flag = f; w.position.set(x, glacH(x, z) - 0.05, z); glac.add(w); WANDS.push(w); return w; }
for (let z = 6; z > -62; z -= 7) if (Math.abs(z - GAGZ) > 3) wand(RTX(z) + 1.35, z);
const GW = wand(RTX(GAGZ) + 0.55, GAGZ);
// mountain hut on the knoll: red timber walls, snowy roof, chimney, lit window, bench, signpost
const hut = new THREE.Group(); glac.add(hut); hut.position.copy(gG(HUT, -0.1)); hut.rotation.y = 0.25;
{
  hut.add(box(4.4, 0.5, 3.8, 0x5e6470, 0, 0.25, 0));
  hut.add(box(4.0, 2.4, 3.4, 0xa8302a, 0, 1.7, 0));
  for (let i = 0; i < 6; i++) hut.add(box(4.04, 0.04, 3.44, 0x7d231f, 0, 0.75 + i * 0.4, 0));
  hut.add(box(0.9, 1.7, 0.08, 0x3b2418, -0.9, 1.35, 1.72)); hut.add(box(0.07, 0.07, 0.06, 0xd8b04a, -0.6, 1.35, 1.77));
  hut.add(box(0.9, 0.7, 0.06, 0xffd98a, 0.9, 1.9, 1.72)); hut.add(box(1.04, 0.1, 0.1, 0xf2efe6, 0.9, 1.5, 1.75)); hut.add(box(0.06, 0.7, 0.07, 0xf2efe6, 0.9, 1.9, 1.75));
  for (const s of [-1, 1]) { const r = box(4.6, 0.16, 2.3, 0x40291c, 0, 3.35, s * 0.95); r.rotation.x = s * 0.55; hut.add(r);
    const sn = box(4.7, 0.18, 2.3, 0xf6f9fd, 0, 3.47, s * 0.95); sn.rotation.x = s * 0.55; hut.add(sn); }
  hut.add(box(0.45, 1.1, 0.45, 0x5e6470, 1.3, 4.0, -0.5)); hut.add(box(0.55, 0.12, 0.55, 0xf6f9fd, 1.3, 4.6, -0.5));
  const post = new THREE.Group(); post.position.set(-3.4, 0.5, 3.6); hut.add(post); post.add(box(0.12, 2.3, 0.12, 0x6d4a2e, 0, 1.15, 0));
  post.add(box(1.1, 0.26, 0.06, 0xf2c037, 0.45, 1.95, 0.08)); const b2 = box(1.0, 0.26, 0.06, 0xf2c037, -0.4, 1.55, 0.08); b2.rotation.y = 0.5; post.add(b2);
}
hut.updateMatrixWorld(true); const BENCH = gG(hut.localToWorld(V(0.6, 0, 2.5)));
const bench = new THREE.Group(); glac.add(bench); bench.position.copy(BENCH); bench.rotation.y = hut.rotation.y;
bench.add(box(2.0, 0.1, 0.5, 0x7a5232, 0, 0.45, 0)); bench.add(box(0.1, 0.5, 0.4, 0x5a3d26, -0.85, 0.2, 0)); bench.add(box(0.1, 0.5, 0.4, 0x5a3d26, 0.85, 0.2, 0));
// the sun: a disc with a soft halo far out along SUND (no fog so it reads through the haze)
const sunDisc = new THREE.Group(); scene.add(sunDisc);
{ sunDisc.add(mesh(new THREE.CircleGeometry(10, 28), new THREE.MeshBasicMaterial({ color: 0xfffbe8, fog: false }), 0, 0, 0, false));
  for (const [r, o] of [[20, 0.35], [38, 0.16], [70, 0.07]]) sunDisc.add(mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0xfff2c4, fog: false, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0, -0.2, false)); }
MOODS.glacier = { bg: gradTex('#0f3c8a', '#4a8bd6', '#c4e2f8'), fog: [0xd4e6f6, 70, 430], hemi: [0xffffff, 0xa6bad6, 2.25], sun: [0xfffaf0, 2.7, [SUND.x * 30, SUND.y * 30, SUND.z * 30]] };
// snow glints (engine, ep11): sparkle points scattered on the snow round the focus, each flashing briefly in turn
const GLN = 320, glintG = new THREE.BufferGeometry(); glintG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(GLN * 3), 3)); glintG.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(GLN * 3), 3));
const glints = new THREE.Points(glintG, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glints.frustumCulled = false; scene.add(glints);
function glintFx(t, c, r = 9, k = 1, hf = glacH) {
  glints.visible = k > 0; const P_ = glintG.attributes.position, C_ = glintG.attributes.color;
  for (let i = 0; i < GLN; i++) { const a = hash(i, 71) * Math.PI * 2, rr = Math.sqrt(hash(i, 72)) * r; const x = Math.round((c.x + Math.cos(a) * rr) * 4) / 4, z = Math.round((c.z + Math.sin(a) * rr) * 4) / 4;
    P_.setXYZ(i, x, hf(x, z) + 0.03, z); const f = Math.pow(Math.max(0, Math.sin(t * (2.2 + hash(i, 73) * 3) + hash(i, 74) * 40)), 26) * k; C_.setXYZ(i, f, f, f * 0.95); }
  P_.needsUpdate = C_.needsUpdate = true;
}
function glacBase(focus, gl = 1) { mood('glacier', focus); glac.visible = sunDisc.visible = true; sunDisc.position.copy(camera.position).addScaledVector(SUND, 400); glintFx(T_, focus, 9, gl); }
function placeG(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, glacH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dogG(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, glacH(x, z), z); d.root.rotation.y = ry; }
// ---- eyewear (engine, ep11): wraparound shades (on the eyes / pushed up on the hat, can fog), cardboard slit goggles, Biscuit's doggles ----
const shadesM = new THREE.MeshPhongMaterial({ color: 0x15181f, specular: 0x8fb4ff, shininess: 90, flatShading: true });
const shades = new THREE.Group(); man.head.add(shades);
{ const lens = mesh(new THREE.BoxGeometry(0.5, 0.11, 0.03), shadesM, 0, 0, 0.258, false); shades.add(lens); shades.add(box(0.53, 0.025, 0.035, 0x0b0d12, 0, 0.06, 0.258));
  for (const s of [-1, 1]) { const a = box(0.02, 0.035, 0.27, 0x0b0d12, s * 0.252, 0.02, 0.12); shades.add(a); } }
const SNACK = 0xf2b134;
const slitG = new THREE.Group(); man.head.add(slitG);
{ slitG.add(box(0.5, 0.12, 0.025, 0xc9934e, 0, 0.285, 0.262)); slitG.add(box(0.5, 0.03, 0.027, 0xc8312a, 0, 0.33, 0.262));
  for (const s of [-1, 1]) { slitG.add(box(0.12, 0.014, 0.01, 0x0b0d12, s * 0.1, 0.282, 0.276)); slitG.add(box(0.015, 0.02, 0.26, 0x3a2a20, s * 0.235, 0.285, 0.13)); } }
const doggles = new THREE.Group(); dog.head.add(doggles);
{ doggles.add(box(0.36, 0.1, 0.04, 0x15181f, 0, 0.065, 0.2)); doggles.add(box(0.42, 0.03, 0.3, 0x2f6f9e, 0, 0.07, 0.05)); }
const snackDog = new THREE.Group(); dog.head.add(snackDog); snackDog.position.set(0, -0.13, 0.36);
const snackHand = new THREE.Group(); man.armR.fore.add(snackHand); snackHand.position.set(0, -0.44, 0.12);
for (const g of [snackDog, snackHand]) { g.add(box(0.24, 0.08, 0.17, SNACK)); g.add(box(0.245, 0.03, 0.175, 0xc8312a, 0, 0.01, 0)); }
let fog11 = 0;
function eyewear(p, kind, fog = 0) {   // 'none' | 'shades' | 'up' | 'slit'
  shades.visible = kind === 'shades' || kind === 'up'; slitG.visible = kind === 'slit';
  if (kind === 'up') { shades.position.set(0, 0.53, 0.0); shades.rotation.x = -0.12; } else { shades.position.set(0, 0.285, 0); shades.rotation.x = 0; }
  shadesM.color.set(0x15181f).lerp(new THREE.Color(0xdde5ee), fog); shadesM.shininess = lerp(90, 5, fog); fog11 = fog;
}
function kitHide11() { glac.visible = sunDisc.visible = glints.visible = false; shades.visible = slitG.visible = doggles.visible = snackDog.visible = snackHand.visible = false; man.squint = 0; dog.squint = 0; GW.rotation.set(0, 0, 0); }
function sitBench(p, k, o = {}) { pose(p, { lL: -1.5 * k, lR: -1.45 * k, kL: 0.06 + 1.5 * k, kR: 0.06 + 1.45 * k, lean: 0.06 - 0.08 * k, ...o }); p.root.position.y -= 0.47 * k; }
// ---------------- birch-wood kit (ep12): snowy birch wood at sunset -> blue hour, fire spot on a stick raft, spruce with dead lower twigs, fallen birch ----------------
// Fire spot FP at the origin; the camera mostly looks from +z towards -z. Sun low in the west (-x).
const bw = new THREE.Group(); scene.add(bw);
function bwH(x, z) {
  const r = Math.hypot(x, z + 2);
  let h = (vnoise(x * 0.07 + 3, z * 0.07) - 0.5) * 0.9 * sstep(3.5, 9, r) + (vnoise(x * 0.3, z * 0.3 + 5) - 0.5) * 0.08;
  h += sstep(16, 55, r) * (2 + 7 * vnoise(x * 0.03, z * 0.03 + 2));
  h += sstep(70, 150, r) * (10 + 25 * vnoise(x * 0.012 + 1, z * 0.012));
  return h;
}
const gB = (v, dy = 0) => V(v.x, bwH(v.x, v.z) + dy, v.z);
const FP = V(0, 0, 0), SPR = V(-3.3, 0, -2.7), FB = V(2.9, 0, -2.5);
{
  const g = new THREE.PlaneGeometry(320, 320, 160, 160); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, bwH(x, z) + (hash(x, z) - 0.5) * 0.04); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); const P_ = n.attributes.position;
  const col = new Float32Array(P_.count * 3); const c = new THREE.Color();
  for (let i = 0; i < P_.count; i += 3) { const x = P_.getX(i), z = P_.getZ(i);
    c.set(0xf6f8fc).lerp(new THREE.Color(0xd9e2f0), vnoise(x * 0.25, z * 0.25) * 0.6);
    const ds = Math.hypot(x - SPR.x, z - SPR.z); if (ds < 1.5) c.lerp(new THREE.Color(0x8d7b66), 0.55 * (1 - ds / 1.5));        // needle litter under the spruce
    if (Math.hypot(x, z + 0.5) < 1.6) c.lerp(new THREE.Color(0xc9cfd9), 0.45);                                                // trampled round the fire
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  bw.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // birches all round (kept out of the clearing and the camera corridor on +z), spruces behind for dark contrast
  let nb = 0; for (let i = 0; nb < 150 && i < 900; i++) {
    const a = hash(i, 81) * 6.28, r = 4.8 + Math.pow(hash(i, 82), 0.8) * 44, x = Math.sin(a) * r, z = -2 + Math.cos(a) * r;
    if (z > 1.2 && z < 16 && Math.abs(x) < 6 + z * 0.45) continue; if (Math.hypot(x - SPR.x, z - SPR.z) < 2.2 || Math.hypot(x - FB.x, z - FB.z) < 2.4 || Math.hypot(x - 3.4, z + 0.2) < 2.6 || Math.hypot(x - SPR.x - 2.4, z - SPR.z - 5) < 2.2) continue;
    const t_ = birch(x, z, 0.85 + hash(i, 83) * 0.55, i); t_.position.y = bwH(x, z) - 0.1; t_.rotation.z = (hash(i, 84) - 0.5) * 0.08; bw.add(t_); nb++; }
  for (let i = 0; i < 34; i++) { const a = hash(i, 91) * 6.28, r = 11 + hash(i, 92) * 40, x = Math.sin(a) * r, z = -2 + Math.cos(a) * r; if (z > 1.2 && z < 20 && Math.abs(x) < 9 + z * 0.5) continue;
    const s_ = spruce(x, z, 1.0 + hash(i, 93) * 0.8); s_.position.y = bwH(x, z) - 0.2; bw.add(s_); }
  // rocks + snowy bushes for foreground depth
  for (const [x, z, s] of [[-2.2, 2.6, 0.7], [2.4, 1.9, 0.5], [-5.2, -0.6, 1.0], [5.6, 0.8, 0.8], [-1.6, -5.2, 0.6], [4.8, -5.0, 0.9]]) {
    const g2 = new THREE.Group(); g2.position.set(x, bwH(x, z) - 0.12 * s, z);
    for (let k = 0; k < 3; k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.45 * s * (1 - k * 0.22), 0), 0.07 * s, false), M(k % 2 ? 0x59606b : 0x6a717c), (k - 1) * 0.38 * s, 0.28 * s, (hash(k, x) - 0.5) * 0.3 * s); r_.scale.y = 0.7; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.38 * s, 0), 0.04 * s, false), M(0xf6f9fd), -0.05 * s, 0.52 * s, 0, false); cap.scale.y = 0.3; g2.add(cap); bw.add(g2); }
  for (const [x, z] of [[-3.6, 1.4], [3.4, 3.0], [-6.5, 2.5], [6.8, -2.6], [1.2, -6.2]]) { const b_ = new THREE.Group(); b_.position.set(x, bwH(x, z), z);
    for (let k = 0; k < 4; k++) { const tw = mesh(new THREE.CylinderGeometry(0.008, 0.02, 0.9, 3), twigM, 0, 0, 0, false); tw.geometry.translate(0, 0.45, 0); tw.rotation.set((hash(k, x) - 0.5) * 1.2, k * 1.6, (hash(k, z) - 0.5) * 1.2); b_.add(tw); }
    const sn = mesh(jitter(new THREE.IcosahedronGeometry(0.42, 0), 0.06, false), M(0xf2f6fc), 0, 0.2, 0, false); sn.scale.set(1.2, 0.45, 1); b_.add(sn); bw.add(b_); }
}
// hero spruce: bare lower trunk with dead grey twigs ("dead limbs still hanging in trees"), green tiers above
const deadM = M(0x7a6e62), deadDkM = M(0x5e544b);
const heroSp = new THREE.Group(); bw.add(heroSp); heroSp.position.copy(gB(SPR, -0.05));
const DEADTW = [];
{ heroSp.add(mesh(new THREE.CylinderGeometry(0.1, 0.19, 7.5, 7), M(0x5b4434), 0, 3.75, 0));
  for (let i = 0; i < 22; i++) { const y = 0.75 + (i / 22) * 1.6, a = i * 2.39 + 0.3, L = 0.4 + hash(i, 7) * 0.45;
    const tw = mesh(new THREE.CylinderGeometry(0.013, 0.03, L, 4), i % 3 ? deadM : deadDkM, 0, 0, 0); tw.geometry.translate(0, L / 2, 0);
    tw.position.set(Math.sin(a) * 0.12, y, Math.cos(a) * 0.12); tw.rotation.set(0, a, 0); tw.rotateZ(-(1.2 + hash(i, 8) * 0.5)); heroSp.add(tw); DEADTW.push(tw);
    const sub = mesh(new THREE.CylinderGeometry(0.005, 0.01, L * 0.45, 3), deadM, 0, L * 0.6, 0, false); sub.geometry.translate(0, L * 0.22, 0); sub.rotation.z = 0.7; tw.add(sub); }
  for (let k = 0; k < 5; k++) { heroSp.add(mesh(new THREE.ConeGeometry(1.6 - k * 0.28, 1.9, 7), M(0x24452f), 0, 3.25 + k * 1.0, 0)); heroSp.add(mesh(new THREE.ConeGeometry(0.88 - k * 0.16, 0.8, 7), M(0xeef3fa), 0, 3.8 + k * 1.0, 0, false)); }
}
// the twig he snaps off (sticks out towards +x/+z at hand height)
const snapTw = mesh(new THREE.CylinderGeometry(0.014, 0.03, 0.6, 4), deadM, 0, 0, 0); snapTw.geometry.translate(0, 0.275, 0); heroSp.add(snapTw);
snapTw.position.set(0.1, 1.42, 0.06); snapTw.rotation.set(0, -0.93, 0); snapTw.rotateZ(-1.35);
// fallen birch along x with loose, curling bark; one strip peels off
const fallen = new THREE.Group(); bw.add(fallen); fallen.position.copy(gB(FB, 0.16)); fallen.rotation.y = 0.12;
const peel = new THREE.Group();
{ const lg = mesh(new THREE.CylinderGeometry(0.17, 0.2, 3.4, 8), birchTrunkM, 0, 0, 0); lg.rotation.z = Math.PI / 2; fallen.add(lg);
  for (let i = 0; i < 12; i++) { const x = -1.5 + i * 0.27, a = hash(i, 3) * 6.28; const m_ = box(0.1, 0.03, 0.03, 0x2a2522, x, Math.sin(a) * 0.185, Math.cos(a) * 0.185); m_.rotation.x = -a; m_.material = birchMarkM; fallen.add(m_); }
  { const m_ = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 8), M(0xc9ab84), 1.71, 0, 0); m_.rotation.z = Math.PI / 2; fallen.add(m_); }
  const snowT = mesh(jitter(new THREE.BoxGeometry(3.0, 0.08, 0.2, 6, 1, 1), 0.02, false), M(0xf6f9fd), -0.1, 0.19, -0.02, false); fallen.add(snowT);
  const stub = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.5, 5), twigM, -0.9, 0.3, 0.05); stub.rotation.z = 0.5; fallen.add(stub);
  // loose curls hanging off the log (decor) + the peel strip on the near (-z... front) face
  const curlG = new THREE.CylinderGeometry(0.06, 0.06, 0.22, 7, 1, true, 0, 4.2);
  for (const [x, a] of [[-1.2, 0.3], [-0.5, -0.4], [0.9, 0.2], [1.3, -0.6]]) { const c_ = mesh(curlG, M(0xf1ece0, { side: THREE.DoubleSide }), x, -0.08, -0.2, false); c_.rotation.set(0, 0, Math.PI / 2 + a); fallen.add(c_); }
  const strip = mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.38, 8, 1, true, Math.PI * 0.55, 1.3), M(0xf6f1e6, { side: THREE.DoubleSide }), 0, 0, 0, false); strip.rotation.z = Math.PI / 2; peel.add(strip);
  peel.position.set(0.25, 0, 0); fallen.add(peel); }
// stick raft (thumb-thick) on the snow, the bad pile of thick snowy sticks on top, then the good teepee + bark nest
const fireSet = new THREE.Group(); bw.add(fireSet); fireSet.position.copy(gB(FP));
const badPile = new THREE.Group(), teepee = [], nest = new THREE.Group(); fireSet.add(badPile, nest);
{ for (let i = 0; i < 7; i++) { const m_ = mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.72, 5), M(i % 2 ? 0x6b4a33 : 0x5e412d), (i - 3) * 0.075, 0.035, 0, false); m_.rotation.x = Math.PI / 2; fireSet.add(m_); }
  for (const [x, z, ry, r] of [[-0.08, 0.05, 0.4, 0.085], [0.1, -0.06, -0.5, 0.075], [0.0, 0.1, 1.4, 0.07], [0.02, -0.08, 2.4, 0.09]]) { const s_ = mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.78, 7), wetM[(x > 0) | 0], x, 0.07 + r + (ry > 1 ? 0.12 : 0), z); s_.rotation.set(0, ry, Math.PI / 2 + 0.08); badPile.add(s_);
    const sn = mesh(jitter(new THREE.IcosahedronGeometry(0.06, 0), 0.015, false), M(0xf6f9fd), x + 0.05, 0.16 + r * 2 + (ry > 1 ? 0.12 : 0), z, false); sn.scale.y = 0.5; badPile.add(sn); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + 0.2, L = 0.46, th = i % 2 ? 0.012 : 0.02; const s_ = mesh(new THREE.CylinderGeometry(th * 0.7, th, L, 4), i % 3 ? deadM : M(0x7d6a55), 0, 0, 0); s_.geometry.translate(0, L / 2, 0);
    s_.position.set(Math.sin(a) * 0.2, 0.07, Math.cos(a) * 0.2); s_.rotation.set(0, a, 0); s_.rotateX(-0.42); fireSet.add(s_); teepee.push(s_); }
  for (let i = 0; i < 3; i++) { const c_ = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 7, 1, true, 0, 4.4), M(0xf3eee2, { side: THREE.DoubleSide }), (i - 1) * 0.05, 0.12, (i % 2) * 0.04, false); c_.rotation.set(0.3 * i, i * 1.1, Math.PI / 2); nest.add(c_); } }
function teepeeK(k) { teepee.forEach((s_, i) => { const a = clamp(k * teepee.length - i); s_.visible = a > 0; s_.scale.setScalar(Math.max(0.01, easeOut(a))); }); }
// hand props: match (right mitt) + matchbox (left mitt), a thick wet stick, the snap-test twig, a bundle of thin twigs, a bark curl, the giant branch
const matchG = new THREE.Group(); man.armR.fore.add(matchG); matchG.position.set(0.02, -0.44, 0.13);
const matchHead = box(0.028, 0.028, 0.03, 0xc8312a, 0, 0, 0.1); matchG.add(box(0.014, 0.014, 0.2, 0xe6cf9a, 0, 0, 0.02)); matchG.add(matchHead);
const mflame = [mesh(new THREE.ConeGeometry(0.035, 0.11, 6), B(0xff8a1f), 0, 0.055, 0.11, false), mesh(new THREE.ConeGeometry(0.018, 0.065, 6), B(0xffe27a), 0, 0.04, 0.11, false)]; mflame.forEach(m => matchG.add(m));
const matchL = new THREE.PointLight(0xffa040, 0, 4, 1.8); scene.add(matchL);
const mbox = new THREE.Group(); man.armL.fore.add(mbox); mbox.position.set(0, -0.44, 0.1); mbox.add(box(0.12, 0.04, 0.08, 0xf2c037)); mbox.add(box(0.122, 0.042, 0.03, 0xc8312a, 0, 0, 0));
function matchFx(t, k, burnt = false) {   // k 0..1 flame size
  matchG.visible = true; matchHead.material = M(burnt || k > 0.05 ? 0x241a14 : 0xc8312a);
  const fl = k * (1 + 0.18 * Math.sin(t * 31) + 0.12 * Math.sin(t * 47));
  mflame.forEach((m, i) => { m.visible = k > 0.02; m.scale.set(Math.max(0.01, fl), Math.max(0.01, fl * (1 + 0.15 * Math.sin(t * 23 + i))), Math.max(0.01, fl)); });
  man.root.updateMatrixWorld(true); matchL.position.copy(matchG.localToWorld(V(0, 0.08, 0.11))); matchL.intensity = 3.2 * fl;
}
const thickHand = mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.7, 7), wetM[0], 0, 0, 0); man.armR.fore.add(thickHand); thickHand.position.set(0, -0.44, 0.15); thickHand.rotation.z = Math.PI / 2;
const drops = []; for (let i = 0; i < 6; i++) { const d_ = mesh(new THREE.IcosahedronGeometry(0.018, 0), B(0x9fd8ff), 0, 0, 0, false); scene.add(d_); drops.push(d_); }
function dripFx(t, from, k = 1) { drops.forEach((d_, i) => { const ph = (t * 1.3 + i / drops.length) % 1; d_.visible = k > 0; d_.position.copy(from).add(V((i - 2.5) * 0.09, -ph * 0.6, 0.02 * Math.sin(i))); d_.scale.set(1, 1.6, 1); }); }
const snapT = new THREE.Group(); scene.add(snapT); const half = [0, 1].map(s => { const h = new THREE.Group(); const m_ = mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.3, 5), deadM, 0, 0.15, 0); h.add(m_); h.m = m_; snapT.add(h); return h; });
function snapState(wet, bend, gap) {   // wet twig bows, dry twig breaks into two halves that separate (tips rise by 0.2 sin(bend))
  half.forEach((h, i) => { const s = i ? 1 : -1; h.m.material = wet ? M(0x7d8f3a) : M(0xc4b6a2); h.rotation.set(0, 0, -s * (Math.PI / 2 - bend)); h.position.set(s * gap, gap * 0.4, 0); });
}
const bundle = new THREE.Group(); man.armR.fore.add(bundle); bundle.position.set(0, -0.45, 0.12);
for (let i = 0; i < 7; i++) { const s_ = mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.5, 4), i % 2 ? deadM : deadDkM, (hash(i, 1) - 0.5) * 0.05, (hash(i, 2) - 0.5) * 0.04, 0, false); s_.rotation.set(0.1 * (hash(i, 3) - 0.5), 0, Math.PI / 2 + 0.15 * (hash(i, 4) - 0.5)); bundle.add(s_); }
const barkHand = new THREE.Group(); man.armR.fore.add(barkHand); barkHand.position.set(0, -0.45, 0.13);
{ const m_ = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 8, 1, true, 0, 4.6), M(0xf6f1e6, { side: THREE.DoubleSide }), 0, 0, 0, false); m_.rotation.z = Math.PI / 2; barkHand.add(m_); }
const bigB = new THREE.Group(); dog.head.add(bigB); bigB.position.set(0, -0.1, 0.36);
{ const main_ = mesh(new THREE.CylinderGeometry(0.035, 0.07, 2.3, 6), M(0x5e4634), 0, 0, 0); main_.geometry.translate(0, -1.15, 0); main_.rotation.x = Math.PI / 2 - 0.34; main_.position.x = -0.26; bigB.add(main_); bigB.main = main_;
  for (let i = 0; i < 5; i++) { const L = 0.55 + hash(i, 5) * 0.4; const f_ = mesh(new THREE.CylinderGeometry(0.012, 0.03, L, 4), M(0x6b5240), 0, -0.4 - i * 0.38, 0, false); f_.geometry.translate(0, -L / 2, 0); f_.rotation.set(0, 0, (i % 2 ? 1 : -1) * (0.7 + hash(i, 6) * 0.4)); main_.add(f_); }
  bigB.add(box(0.5, 0.05, 0.05, 0x5e4634, 0, 0, 0)); }
MOODS.bwSun = { bg: gradTex('#4a64a0', '#e39a7d', '#ffcf9c'), fog: [0xd9b9b2, 26, 190], hemi: [0xe8eaf6, 0x7c84a8, 1.7], sun: [0xffa868, 2.5, [-24, 8, 6]] };
MOODS.bwDusk = { bg: gradTex('#1b284c', '#4f5584', '#b9807f'), fog: [0x4e5070, 12, 110], hemi: [0x8a9acb, 0x262c4a, 1.15], sun: [0xff9a70, 0.55, [-24, 5, 6]] };
function pileStick(on) { badPile.children[0].visible = badPile.children[1].visible = on; }
function bwBase(md, focus, snow = 1) { mood(md, focus); bw.visible = true; bw.updateMatrixWorld(true); if (snow > 0) { snowPts.visible = true; updateSnow(T_, V(focus.x, focus.y + 3, focus.z - 4), { wind: 0.25, fall: 0.6, n: Math.round(600 * snow), box: 12, h: 9 }); } }
function placeBW(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, bwH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dogBW(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, bwH(x, z), z); d.root.rotation.y = ry; }
function kitHide12() { bw.visible = false; matchG.visible = mbox.visible = thickHand.visible = snapT.visible = bundle.visible = barkHand.visible = bigB.visible = false; matchL.intensity = 0;
  drops.forEach(d_ => d_.visible = false); badPile.visible = true; nest.visible = false; teepeeK(0); peel.visible = true; snapTw.visible = true; fire.children.slice(0, 2).forEach(l => l.visible = true); fire.scale.setScalar(1); }
function dogShiver(d, k, t) { d.root.position.x += Math.sin(t * 43) * 0.008 * k; d.head.rotation.z += Math.sin(t * 51) * 0.05 * k; d.ears.forEach(e => e.rotation.x -= 0.25 * k); }
// ---------------- lakeshore camp kit (ep13): frozen lake at dawn, granite boulders, spruces, a dome tent that glows at night, a log seat ----------------
// Camp at the origin; the frozen lake lies to -z (shore ~9 m away), so cameras on +z looking -z get the lake + far hills behind the characters.
const shore = new THREE.Group(); scene.add(shore);
const LC13 = { x: -4, z: -26, rx: 38, rz: 17 };
const e13 = (x, z) => Math.hypot((x - LC13.x) / LC13.rx, (z - LC13.z) / LC13.rz);
function shoreH(x, z) {
  const r = Math.hypot(x, z), e = e13(x, z);
  let h = (vnoise(x * 0.08 + 7, z * 0.08) - 0.5) * 0.7 * sstep(3, 8, r) + (vnoise(x * 0.35, z * 0.35 + 2) - 0.5) * 0.05;
  h += sstep(1.6, 2.6, e) * (2 + 6 * vnoise(x * 0.03 + 4, z * 0.03));
  h += sstep(80, 170, r) * (14 + 30 * vnoise(x * 0.012 + 1, z * 0.012));
  return lerp(-0.45, h, sstep(0.94, 1.06, e));
}
const g13 = (v, dy = 0) => V(v.x, shoreH(v.x, v.z) + dy, v.z);
const LG = V(1.0, 0, 0.45), SEATP = V(0.72, 0, 0.45), DGP = V(-0.45, 0, 1.05), TN = V(-2.5, 0, -1.9), BOOTG = V(2.1, 0, 1.3);
{
  const g = new THREE.PlaneGeometry(340, 340, 170, 170); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, shoreH(x, z) + (hash(x, z) - 0.5) * 0.04); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); const P_ = n.attributes.position;
  const col = new Float32Array(P_.count * 3); const c = new THREE.Color();
  for (let i = 0; i < P_.count; i += 3) { const x = P_.getX(i), z = P_.getZ(i), y = P_.getY(i);
    c.set(0xf5f8fc).lerp(new THREE.Color(0xd6e0ee), vnoise(x * 0.25, z * 0.25) * 0.6);
    if (Math.hypot(x - 0.3, z - 0.4) < 2.2) c.lerp(new THREE.Color(0xc8d0dc), 0.4 * (1 - Math.hypot(x - 0.3, z - 0.4) / 2.2));   // trampled camp
    if (y < -0.3) c.set(0x9fb3c4);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  shore.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // lake ice: pale blue with wind-blown snow patches and darker clear-ice windows, a little shine for the low sun
  const ig = new THREE.CircleGeometry(1, 64, 0, Math.PI * 2); const sub = new THREE.PlaneGeometry(2, 2, 70, 70); sub.rotateX(-Math.PI / 2);
  const sp = sub.attributes.position; const keep = [];
  const icol = []; const cc = new THREE.Color(); const ni = sub.toNonIndexed(); const ip = ni.attributes.position;
  for (let i = 0; i < ip.count; i++) { const x = LC13.x + ip.getX(i) * LC13.rx * 1.02, z = LC13.z + ip.getZ(i) * LC13.rz * 1.02; ip.setXYZ(i, x, -0.36 + (hash(x * 3, z * 3) - 0.5) * 0.01, z); }
  for (let i = 0; i < ip.count; i += 3) { const x = ip.getX(i), z = ip.getZ(i);
    cc.set(0x8fb3cc).lerp(new THREE.Color(0xa9c6da), vnoise(x * 0.4, z * 0.4));
    cc.lerp(new THREE.Color(0xf0f5fa), sstep(0.58, 0.72, vnoise(x * 0.15 + 9, z * 0.15)) * 0.7);
    cc.lerp(new THREE.Color(0x5d84a3), sstep(0.55, 0.75, vnoise(x * 0.2 + 3, z * 0.2 + 7)) * 0.7);
    for (let k = 0; k < 3; k++) icol.push(cc.r, cc.g, cc.b); }
  ni.setAttribute('color', new THREE.Float32BufferAttribute(icol, 3)); ni.computeVertexNormals();
  const ice = new THREE.Mesh(ni, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 70, specular: 0x8a8a8a })); ice.receiveShadow = true; shore.add(ice);
  // spruces round the camp (kept out of the +z camera corridor and the lake), more along the far shore
  let ns = 0; for (let i = 0; ns < 70 && i < 900; i++) {
    const a = hash(i, 131) * 6.28, r = 6 + Math.pow(hash(i, 132), 0.7) * 50, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (e13(x, z) < 1.12) continue; if (z > 1 && z < 22 && Math.abs(x) < 4 + z * 0.55) continue; if (Math.hypot(x - TN.x, z - TN.z) < 3) continue;
    const s_ = spruce(x, z, 0.8 + hash(i, 133) * 0.9); s_.position.y = shoreH(x, z) - 0.2; s_.rotation.y = hash(i, 134) * 6; shore.add(s_); ns++; }
  for (let i = 0; i < 110; i++) { const a = -Math.PI * 0.95 + (i / 110) * Math.PI * 0.9, rr = 1.12 + hash(i, 141) * 0.5; const x = LC13.x + Math.cos(a) * LC13.rx * rr, z = LC13.z + Math.sin(a) * LC13.rz * rr;
    if (z > -12) continue; const s_ = spruce(x, z, 1.1 + hash(i, 142) * 1.1); s_.position.y = shoreH(x, z) - 0.2; shore.add(s_); }
  // granite boulders: along the shoreline + a few in the camp foreground for depth
  const GR = [0x8d8590, 0x9d949c, 0x7a737e];
  for (const [x, z, s] of [[-5.5, -7.6, 1.3], [-3.2, -8.4, 0.8], [2.6, -8.2, 1.1], [5.8, -7.4, 1.6], [8.4, -6.0, 1.0], [-8.2, -6.2, 1.4], [0.4, -8.9, 0.6],
    [-1.9, 2.8, 0.55], [5.4, 3.6, 0.7], [-4.6, 0.6, 0.9], [4.6, -1.6, 0.8], [-0.8, -4.6, 0.5]]) {
    const g2 = new THREE.Group(); g2.position.set(x, shoreH(x, z) - 0.15 * s, z); g2.rotation.y = hash(x, z) * 6;
    for (let k = 0; k < 2 + (s > 1 ? 1 : 0); k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.25), 1), 0.08 * s, false), M(GR[k % 3]), (k - 0.6) * 0.55 * s, 0.32 * s * (1 - k * 0.2), (hash(k, x) - 0.5) * 0.4 * s); r_.scale.y = 0.62; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.42 * s, 1), 0.04 * s, false), M(0xf6f9fd), -0.15 * s, 0.6 * s, 0, false); cap.scale.y = 0.28; g2.add(cap); shore.add(g2); }
}
// dome tent (mustard fly, dark poles, frost cap, guy lines); tentGlow(k) lights it from inside at night
const tentM = new THREE.MeshLambertMaterial({ color: 0xd99a1e, flatShading: true, emissive: 0x000000 });
const tentDoorM = new THREE.MeshBasicMaterial({ color: 0x2a1a10 });
const tent13 = new THREE.Group(); shore.add(tent13); tent13.position.copy(g13(TN, -0.03)); tent13.rotation.y = 0.45;
const tentL = new THREE.PointLight(0xffb060, 0, 7, 1.5); scene.add(tentL);
{ const dome = mesh(new THREE.SphereGeometry(1.15, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), tentM, 0, 0, 0); dome.scale.set(1.2, 0.92, 1.4); tent13.add(dome);
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const pole = mesh(new THREE.TorusGeometry(1.17, 0.025, 4, 18, Math.PI), M(0x2c2f36), 0, 0, 0, false); pole.rotation.y = a; pole.scale.set(1.2, 0.92, 1.0); tent13.add(pole); }
  const fr = mesh(new THREE.SphereGeometry(1.17, 10, 3, 0, Math.PI * 2, 0, 0.62), M(0xf4f8fc), 0, 0, 0, false); fr.scale.set(1.2, 0.92, 1.4); tent13.add(fr);
  const door = mesh(new THREE.CircleGeometry(0.42, 14), tentDoorM, 0, 0.44, 1.5, false); door.scale.set(1, 1.15, 1); door.rotation.x = -0.32; tent13.add(door);
  const flap = box(0.5, 0.06, 0.22, 0xb9801a, 0, 0.96, 1.33); flap.rotation.x = -0.5; tent13.add(flap);
  for (const [x, z] of [[1.9, 1.3], [-1.9, 1.3], [1.9, -1.4], [-1.9, -1.4]]) { const a_ = V(x * 0.45, 0.62, z * 0.62), b_ = V(x, 0.02, z); const d = b_.clone().sub(a_);
    const gl = mesh(new THREE.CylinderGeometry(0.006, 0.006, d.length(), 3), M(0xe8e2d0), 0, 0, 0, false); gl.position.copy(a_).addScaledVector(d, 0.5); gl.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); tent13.add(gl);
    tent13.add(box(0.03, 0.14, 0.03, 0x8a8f99, x, 0.04, z)); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; const sn = mesh(jitter(new THREE.IcosahedronGeometry(0.22, 0), 0.05, false), M(0xf2f6fb), Math.sin(a) * 1.35, 0.02, Math.cos(a) * 1.55, false); sn.scale.y = 0.35; tent13.add(sn); } }
function tentGlow(k) { tentM.emissive.setHex(0xff9a3a).multiplyScalar(0.5 * k); tentDoorM.color.setHex(k > 0.1 ? 0xffc27a : 0x2a1a10); tentL.intensity = 5 * k; tent13.updateMatrixWorld(true); tentL.position.copy(tent13.localToWorld(V(0, 0.8, 0.4))); }
// log seat (along x) with a frosted top, a pack leaning on it, a little stove with a pot
const log13 = new THREE.Group(); shore.add(log13); log13.position.copy(g13(LG, 0.21));
{ const lg = mesh(new THREE.CylinderGeometry(0.21, 0.23, 2.3, 8), M(0x5a3d2b), 0, 0, 0); lg.rotation.z = Math.PI / 2; log13.add(lg);
  for (const s of [-1, 1]) { const end = mesh(new THREE.CircleGeometry(0.21, 8), M(0xc9a27a), s * 1.151, 0, 0, false); end.rotation.y = s * Math.PI / 2; log13.add(end); }
  for (let i = 0; i < 7; i++) log13.add(box(0.18, 0.03, 0.05, 0x3f2a1d, -0.95 + i * 0.32, Math.sin(i * 2) * 0.2, Math.cos(i * 2) * 0.2));
  const sn = mesh(jitter(new THREE.BoxGeometry(0.5, 0.06, 0.24, 2, 1, 1), 0.015, false), M(0xf6f9fd), -0.85, 0.21, 0, false); log13.add(sn);
  const sn2 = sn.clone(); sn2.position.x = 0.95; log13.add(sn2); }
const stove13 = new THREE.Group(); shore.add(stove13); stove13.position.copy(g13(V(2.55, 0, 0.9)));
{ stove13.add(box(0.5, 0.03, 0.4, 0x7d8a9c, 0, 0.015, 0)); stove13.add(mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 8), M(0x2f6f9e), 0, 0.11, 0)); stove13.add(mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.17, 10), metal, 0, 0.29, 0));
  stove13.add(mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 10), M(0x4a525c), 0, 0.385, 0)); }
// boots: a prop pair that can stand in the snow, hang from a mitt, ride in a plastic bag. bootFrost(k) rimes them up (bootMat13 is shared)
const bootMat13 = new THREE.MeshLambertMaterial({ color: 0x5a3a24, flatShading: true });
const frostM13 = new THREE.MeshLambertMaterial({ color: 0xeef6ff, flatShading: true, emissive: 0x334455 });
const bootsAll = [];
function makeBoot13() {
  const g = new THREE.Group();
  g.add(box(0.27, 0.06, 0.46, 0x1e1a17, 0, 0.03, 0.04)); const ft = mesh(new THREE.BoxGeometry(0.25, 0.17, 0.42), bootMat13, 0, 0.14, 0.03); g.add(ft);
  g.add(box(0.245, 0.1, 0.12, 0x2a201a, 0, 0.1, 0.2)); const sh = mesh(new THREE.BoxGeometry(0.24, 0.27, 0.25), bootMat13, 0, 0.33, -0.05); g.add(sh);
  g.add(box(0.27, 0.06, 0.27, 0xd9c9a8, 0, 0.48, -0.05)); g.add(box(0.12, 0.22, 0.04, 0x4a2f1d, 0, 0.36, 0.085));
  for (let i = 0; i < 4; i++) g.add(box(0.15, 0.018, 0.02, 0xe0b23a, 0, 0.2 + i * 0.075, 0.1 + (i < 1 ? 0.07 : 0)));
  const fr = new THREE.Group(); g.add(fr); g.frost = fr;
  for (let i = 0; i < 26; i++) { const f = i % 3, s = 0.016 + hash(i, 5) * 0.02;
    const pos = f === 0 ? V((hash(i, 1) - 0.5) * 0.24, 0.23, -0.15 + hash(i, 2) * 0.33) : f === 1 ? V((hash(i, 1) > 0.5 ? 1 : -1) * 0.125, 0.08 + hash(i, 2) * 0.4, (hash(i, 3) - 0.5) * 0.3) : V((hash(i, 1) - 0.5) * 0.22, 0.12 + hash(i, 2) * 0.35, 0.13);
    fr.add(mesh(new THREE.IcosahedronGeometry(s, 0), frostM13, pos.x, pos.y, pos.z, false)); }
  fr.add(mesh(new THREE.BoxGeometry(0.28, 0.025, 0.28), frostM13, 0, 0.515, -0.05, false)); fr.add(mesh(new THREE.BoxGeometry(0.26, 0.02, 0.14), frostM13, 0, 0.155, 0.2, false));
  for (let i = 0; i < 5; i++) { const ic = mesh(new THREE.ConeGeometry(0.012, 0.06 + hash(i, 9) * 0.05, 4), frostM13, -0.1 + i * 0.05, 0.43, 0.09, false); ic.rotation.x = Math.PI; fr.add(ic); }
  bootsAll.push(g); return g;
}
function bootFrost(k) { bootMat13.color.setHex(0x5a3a24).lerp(new THREE.Color(0xa9b9c8), 0.55 * k); bootsAll.forEach(b => { b.frost.visible = k > 0.03; b.frost.scale.setScalar(Math.max(0.01, 0.4 + 0.6 * k)); }); }
const bootG = makeBoot13(), bootG2 = makeBoot13(); scene.add(bootG, bootG2);
const bootHR = makeBoot13(); man.armR.fore.add(bootHR); bootHR.position.set(0, -0.92, 0.02);
const bootHL = makeBoot13(); man.armL.fore.add(bootHL); bootHL.position.set(0, -0.92, 0.02);
// socks: the boot boxes on the feet swap to damp grey wool or dry red wool
const sockGrey = M(0x8f8a84), sockRed = M(0xc23a2e), bootFootM = M(BOOT);
function feet13(p, kind) { const m_ = kind === 'grey' ? sockGrey : kind === 'red' ? sockRed : bootFootM; [p.legL, p.legR].forEach(l => { l.ank.children[0].material = m_; l.ank.children[0].scale.set(kind === 'boots' ? 1 : 0.9, kind === 'boots' ? 1 : 0.75, kind === 'boots' ? 1 : 0.9); }); }
// dry socks rolled up in Biscuit's mouth / Bramble's mitt
function sockRoll() { const g = new THREE.Group(); g.add(box(0.2, 0.08, 0.11, 0xc23a2e, 0, 0, 0)); g.add(box(0.205, 0.082, 0.03, 0xf1e6cf, 0, 0, 0.03)); g.add(box(0.18, 0.07, 0.1, 0xb33227, 0.03, 0.06, -0.02)); return g; }
const sockDog = sockRoll(); dog.head.add(sockDog); sockDog.position.set(0, -0.13, 0.37);
const sockHand = sockRoll(); man.armL.fore.add(sockHand); sockHand.position.set(0, -0.45, 0.1);
// clear plastic bag with the pair of boots inside (right mitt)
const bagHand = new THREE.Group(); man.armR.fore.add(bagHand); bagHand.position.set(0, -0.5, 0.08);
{ const bag = mesh(jitter(new THREE.BoxGeometry(0.46, 0.5, 0.36, 2, 2, 2), 0.025, false), new THREE.MeshLambertMaterial({ color: 0xe6eef6, transparent: true, opacity: 0.42, flatShading: true, depthWrite: false }), 0, -0.3, 0, false); bagHand.add(bag);
  bagHand.add(mesh(new THREE.IcosahedronGeometry(0.05, 0), M(0xe6eef6), 0, -0.03, 0, false));
  for (const s of [-1, 1]) { const b_ = makeBoot13(); bootsAll.pop(); b_.frost.visible = false; b_.scale.setScalar(0.78); b_.position.set(s * 0.11, -0.52, -0.02); b_.traverse(m_ => { if (m_.isMesh && m_.material === bootMat13) m_.material = M(0x5a3a24); }); bagHand.add(b_); } }
// ice chips knocked off the boots (pale blue shards in a parabola)
const chips13 = []; for (let i = 0; i < 14; i++) { const m_ = mesh(new THREE.IcosahedronGeometry(0.028, 0), B(0xd8ecff), 0, 0, 0, false); scene.add(m_); chips13.push(m_); }
function chipFx(at, a) { chips13.forEach((c, i) => { c.visible = a > 0 && a < 0.9; if (!c.visible) return; const an = i / 14 * 6.28 + hash(i, 3); const v = 0.6 + hash(i, 4) * 0.9;
  c.position.set(at.x + Math.cos(an) * v * a, at.y + (1.6 + hash(i, 5)) * a - 4.2 * a * a, at.z + Math.sin(an) * v * a * 0.8); c.rotation.set(a * 9 + i, a * 7, 0); }); }
MOODS.shoreDawn = { bg: gradTex('#41609c', '#e9a08a', '#ffd6a6'), fog: [0xe8c3ae, 34, 230], hemi: [0xffe6d4, 0x7a80a6, 1.85], sun: [0xffa864, 2.5, [22, 8, 9]] };
MOODS.shoreNight = { bg: gradTex('#050a18', '#132048', '#29406f'), fog: [0x1b2a4c, 16, 130], hemi: [0x7f95c8, 0x161e36, 1.35], sun: [0xa8c0f0, 0.75, [-10, 20, 8]] };
MOODS.shoreAM = { bg: gradTex('#5a8bd0', '#b5d0ee', '#f1e4d4'), fog: [0xdde6f0, 45, 250], hemi: [0xf6f8fc, 0x8a9ab4, 2.0], sun: [0xfff0d8, 2.45, [18, 14, 12]] };
function shoreBase(md, focus) { mood(md, focus); shore.visible = true; stars.visible = md === 'shoreNight'; if (stars.visible) { stars.material.size = 2.6; } }
function place13(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, shoreH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dog13(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, shoreH(x, z), z); d.root.rotation.y = ry; }
function kitHide13() { shore.visible = false; tentGlow(0); bootG.visible = bootG2.visible = bootHR.visible = bootHL.visible = false; sockDog.visible = sockHand.visible = bagHand.visible = false;
  chips13.forEach(c => c.visible = false); feet13(man, 'boots'); bootFrost(1); }
function playBow(d, k) { d.legs[0].rotation.x = d.legs[1].rotation.x = -1.0 * k; d.legs[0].lower.rotation.x = d.legs[1].lower.rotation.x = 0.9 * k; d.root.rotation.x = 0.32 * k; d.root.position.y -= 0.16 * k; d.head.rotation.x -= 0.3 * k; d.tail.rotation.x = -0.5 - 0.6 * k; }
// ---------------- scenes (ep13: frozen boots at a lakeshore camp) ----------------
function seat(o = {}) { place13(man, SEATP.x, SEATP.z, 0); sitBench(man, 1, o); }
function footPos(p, side) { p.root.updateMatrixWorld(true); return (side === 'L' ? p.legL : p.legR).ank.localToWorld(V(0, -0.1, 0.06)); }
const knockY = (u, hits) => { let y = 1; for (const h of hits) y = Math.min(y, Math.pow(clamp(Math.abs(u - h) / 0.32), 1.4)); return y; };
// ---------------- river-valley kit (ep14): snowy valley floor, frozen river, far bank rising to a rock headwall with a frozen waterfall ----------------
// Camp at the origin (quinzhee, door to +z). The frozen river crosses behind at z ~ -9, a frozen stream runs from it up to the icefall FW on the
// headwall (z ~ -31), valley walls rise at |x| > 22. Cameras on +z looking -z get dome + river + icefall; look ±x for the valley walls.
const rv = new THREE.Group(); scene.add(rv);
const rivZ = (x) => -9 + 1.6 * Math.sin(x * 0.07 + 0.4) + 0.6 * Math.sin(x * 0.19);
const strX = (z) => 3 + 1.1 * Math.sin(z * 0.22 + 1);
const FW = V(3, 0, -31);
function rvH(x, z) {
  const r = Math.hypot(x, z), dr = z - rivZ(x);
  let h = (vnoise(x * 0.09 + 3, z * 0.09) - 0.5) * 0.6 * sstep(5, 10, r) + (vnoise(x * 0.4, z * 0.4 + 5) - 0.5) * 0.05;
  h -= 0.55 * (1 - sstep(1.9, 3.2, Math.abs(dr)));
  if (z < -11 && z > -29.5) h -= 0.3 * (1 - sstep(0.7, 1.6, Math.abs(x - strX(z))));
  h += sstep(13, 28.5, -z) * (8 + 4 * vnoise(x * 0.05, z * 0.05 + 2));
  h += sstep(29.2, 31.6, -z) * (13 + 3 * vnoise(x * 0.08 + 6, 0.5));
  h += sstep(22, 55, Math.abs(x)) * (10 + 16 * vnoise(x * 0.04 + 1, z * 0.04));
  h += sstep(18, 60, z) * 6 + sstep(90, 170, r) * (14 + 30 * vnoise(x * 0.012 + 1, z * 0.012));
  return h;
}
const g14 = (v, dy = 0) => V(v.x, rvH(v.x, v.z) + dy, v.z);
{
  const g = new THREE.PlaneGeometry(340, 340, 210, 210); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, rvH(x, z) + (hash(x, z) - 0.5) * 0.04); }
  const n = g.toNonIndexed(); n.computeVertexNormals(); const P_ = n.attributes.position, N_ = n.attributes.normal;
  const col = new Float32Array(P_.count * 3); const c = new THREE.Color(), ice = new THREE.Color(0x9cc0d8), rock = new THREE.Color(0x6c6772);
  for (let i = 0; i < P_.count; i += 3) { const x = (P_.getX(i) + P_.getX(i + 1) + P_.getX(i + 2)) / 3, z = (P_.getZ(i) + P_.getZ(i + 1) + P_.getZ(i + 2)) / 3;
    const ny = (N_.getY(i) + N_.getY(i + 1) + N_.getY(i + 2)) / 3;
    c.set(0xf5f8fc).lerp(new THREE.Color(0xd3deec), vnoise(x * 0.25, z * 0.25) * 0.6);
    const r0 = Math.hypot(x, z - 2.6); if (r0 < 4.5) c.lerp(new THREE.Color(0xc9d2de), 0.35 * (1 - r0 / 4.5));   // trodden round the camp
    if (Math.abs(z - rivZ(x)) < 2.1) c.copy(ice).lerp(new THREE.Color(0xeef4fa), sstep(0.6, 0.75, vnoise(x * 0.3 + 4, z * 0.3)) * 0.8).lerp(new THREE.Color(0x6f98b8), sstep(0.6, 0.8, vnoise(x * 0.2 + 1, z * 0.6)) * 0.6);
    if (z < -11 && z > -29.5 && Math.abs(x - strX(z)) < 0.85) c.copy(ice).lerp(new THREE.Color(0xeef4fa), 0.3 * vnoise(x, z));
    if (ny < 0.55) c.copy(rock).lerp(new THREE.Color(0x857f8a), vnoise(x * 0.5, z * 0.5)).lerp(new THREE.Color(0xf2f6fb), ny > 0.4 ? 0.5 : 0);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
  n.setAttribute('color', new THREE.BufferAttribute(col, 3));
  rv.add(mesh(n, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, false));
  // glassy sheen on the frozen river: a thin shiny ribbon just above the ice
  const rg = new THREE.PlaneGeometry(220, 3.6, 220, 1); const rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i) - 20, w = rp.getY(i); rp.setXYZ(i, x, 0, rivZ(x) + w); }
  for (let i = 0; i < rp.count; i++) rp.setY(i, rvH(rp.getX(i), rp.getZ(i)) + 0.03);
  const rib = new THREE.Mesh(rg, new THREE.MeshPhongMaterial({ color: 0xa8c8de, shininess: 90, specular: 0x9a9a9a, transparent: true, opacity: 0.55, flatShading: true, side: THREE.DoubleSide, depthWrite: false })); rib.receiveShadow = true; rv.add(rib);
  // headwall rocks (skip the icefall) + side crags
  const RK = [0x5d5864, 0x6c6772, 0x4e4a55];
  for (let i = 0; i < 170; i++) { const x = -34 + hash(i, 301) * 70, y = 7 + hash(i, 302) * 15, s = 0.9 + hash(i, 303) * 2.0; if (Math.abs(x - FW.x) < 3.2 && y < 21) continue;
    const z = -30.2 - hash(i, 304) * 1.6 + (y - 7) * -0.05; const r_ = mesh(jitter(new THREE.IcosahedronGeometry(s, 0), 0.25 * s, false), M(RK[i % 3]), x, y + rvH(x, -27) * 0 , z, false);
    r_.scale.set(1.3, 0.8, 0.6); r_.rotation.set(hash(i, 5), hash(i, 6) * 6, hash(i, 7)); rv.add(r_);
    if (hash(i, 308) > 0.55) { const cap = mesh(jitter(new THREE.IcosahedronGeometry(s * 0.8, 0), 0.08 * s, false), M(0xf3f7fc), x, y + s * 0.55, z + 0.25, false); cap.scale.set(1.3, 0.28, 0.7); rv.add(cap); } }
  // the frozen waterfall: a curtain of blue-white icicle columns down the gap, a fat central column, an ice cone at its foot
  const iceM = new THREE.MeshLambertMaterial({ color: 0xbfe2f4, flatShading: true, emissive: 0x16303f }), iceM2 = new THREE.MeshLambertMaterial({ color: 0x8fc3e0, flatShading: true, emissive: 0x10263a });
  const top = rvH(FW.x, -33.5), bot = rvH(FW.x, -29.2);
  for (let i = 0; i < 46; i++) { const x = FW.x + (hash(i, 311) - 0.5) * 5.6, len = (top - bot) * (0.35 + hash(i, 312) * 0.65), r_ = 0.22 + hash(i, 313) * 0.55;
    const ic = mesh(new THREE.ConeGeometry(r_, len, 6), i % 3 ? iceM : iceM2, x, top - len / 2 + 0.3, -30.6 + hash(i, 314) * 0.6 - Math.abs(x - FW.x) * 0.15, false); ic.rotation.x = Math.PI; rv.add(ic); }
  const col_ = mesh(jitter(new THREE.CylinderGeometry(1.0, 1.5, top - bot, 7, 4), 0.18, false), iceM, FW.x, (top + bot) / 2, -30.3, false); rv.add(col_);
  const cone = mesh(jitter(new THREE.IcosahedronGeometry(2.4, 1), 0.3, false), iceM, FW.x, bot + 0.2, -29.4, false); cone.scale.set(1.4, 0.75, 0.9); rv.add(cone);
  // spruces on the slopes, kept out of the +z camera corridor, the camp, the river/stream and the view up to the icefall
  let ns = 0; for (let i = 0; ns < 150 && i < 2400; i++) {
    const a = hash(i, 321) * 6.28, r = 8 + Math.pow(hash(i, 322), 0.8) * 62, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > -4 && z < 26 && Math.abs(x) < 7 + z * 0.8) continue; if (z > -4 && r < 15) continue; if (Math.abs(z - rivZ(x)) < 3.6) continue; if (z < -27.5 && z > -33) continue;
    if (Math.abs(x - FW.x) < 7 && z < -10 && z > -29) continue; if (z < -11 && z > -29 && Math.abs(x - strX(z)) < 2.5) continue;
    const s_ = spruce(x, z, 0.8 + hash(i, 323) * 1.0); s_.position.y = rvH(x, z) - 0.2; s_.rotation.y = hash(i, 324) * 6; rv.add(s_); ns++; }
  // boulders: in and along the river, a few in the camp foreground for depth
  const GR = [0x7f7984, 0x928b96, 0x6d6874];
  for (const [x, z, s] of [[-6.5, -8.0, 1.2], [-2.8, -10.4, 0.7], [1.9, -7.4, 0.9], [6.2, -9.6, 1.4], [9.5, -8.2, 0.8], [-10, -9.5, 1.5], [12, -10.8, 1.1],
    [-4.4, 4.8, 0.7], [4.9, 6.6, 0.6], [-5.6, -1.4, 1.0], [5.6, -3.2, 0.9], [-2.2, 9.5, 0.5], [7.4, 1.4, 0.8]]) {
    const g2 = new THREE.Group(); g2.position.set(x, rvH(x, z) - 0.15 * s, z); g2.rotation.y = hash(x, z) * 6;
    for (let k = 0; k < 2 + (s > 1 ? 1 : 0); k++) { const r_ = mesh(jitter(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.25), 1), 0.08 * s, false), M(GR[k % 3]), (k - 0.6) * 0.55 * s, 0.32 * s * (1 - k * 0.2), (hash(k, x) - 0.5) * 0.4 * s); r_.scale.y = 0.62; g2.add(r_); }
    const cap = mesh(jitter(new THREE.IcosahedronGeometry(0.42 * s, 1), 0.04 * s, false), M(0xf6f9fd), -0.15 * s, 0.6 * s, 0, false); cap.scale.y = 0.28; g2.add(cap); rv.add(g2); }
  // a fallen snowy log in the left foreground
  const lg = new THREE.Group(); lg.position.set(-3.6, rvH(-3.6, 6.2) + 0.2, 6.2); lg.rotation.y = 0.5; rv.add(lg);
  { const t_ = mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 8), M(0x5a3d2b), 0, 0, 0); t_.rotation.z = Math.PI / 2; lg.add(t_); const sn = mesh(jitter(new THREE.BoxGeometry(2.8, 0.09, 0.3, 3, 1, 1), 0.02, false), M(0xf6f9fd), 0, 0.22, 0, false); lg.add(sn); }
}
MOODS.rvDusk = { bg: gradTex('#34508e', '#e7906e', '#ffcf96'), fog: [0xd6b6bc, 40, 260], hemi: [0xf6e2dc, 0x8a90b8, 1.8], sun: [0xff9c5a, 2.45, [-24, 7, 6]] };
MOODS.rvBlue = { bg: gradTex('#17264d', '#3d5a96', '#8ea3cf'), fog: [0x6f86b4, 30, 220], hemi: [0xb4c6ea, 0x3a4a72, 1.7], sun: [0xa9c0ee, 1.0, [-14, 16, 10]] };
MOODS.rvNight = { bg: gradTex('#040815', '#0f1c40', '#233a66'), fog: [0x16264a, 22, 160], hemi: [0x7489c0, 0x141c34, 1.25], sun: [0x9fb8ee, 0.7, [-10, 20, 8]] };
function rvBase(md, focus) { mood(md, focus); rv.visible = true; qz.visible = true; stars.visible = md === 'rvNight'; if (stars.visible) stars.material.size = 2.6; }
function place14(p, x, z, ry) { p.root.visible = true; p.root.position.set(x, rvH(x, z) - 0.08, z); p.root.rotation.y = ry; }
function dog14(d, x, z, ry) { d.root.visible = true; dogReset(d); d.root.position.set(x, rvH(x, z), z); d.root.rotation.y = ry; }

// ---------------- quinzhee kit (ep14): a piled-snow dome that grows while it is shovelled up, sags + caves in, gets a door, depth sticks, a vent, and glows at night ----------------
const QR = 2.6, QH = 2.3;
const qz = new THREE.Group(); rv.add(qz);
const qzM = new THREE.MeshLambertMaterial({ color: 0xf1f6fc, flatShading: true, emissive: 0x000000 });
const qzG = new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2);
{ const p = qzG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = hash(Math.round(x * 40), Math.round(z * 40) + Math.round(y * 40) * 7);
  const k = 1 + (n - 0.5) * 0.05 * Math.min(1, y * 6); p.setXYZ(i, x * k, y * (1 + (n - 0.5) * 0.04), z * k); } }
const qzBase = Float32Array.from(qzG.attributes.position.array);
const qzDome = mesh(qzG, qzM, 0, 0, 0); qzDome.scale.set(QR, QH, QR); qzDome.frustumCulled = false; qz.add(qzDome);
let qzKey = '';
function qzShape(build = 1, sag = 0) {   // build 0..1 = pile growing (rough, low) -> full smooth dome; sag 0..1 = roof slumps into a crater
  const key = build.toFixed(3) + '|' + sag.toFixed(3); if (key === qzKey) return; qzKey = key;
  const p = qzG.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = qzBase[i * 3], y = qzBase[i * 3 + 1], z = qzBase[i * 3 + 2];
    const n = hash(Math.round(x * 40) + 3, Math.round(z * 40) + Math.round(y * 40) * 7);
    const sc = lerp(0.62, 1, build); y = y * lerp(0.5, 1, build) * (1 + (1 - build) * 0.25 * (n - 0.5)); x *= sc; z *= sc;
    if (sag > 0) { const d = sag * 0.85 * sstep(0.35, 1, y); y = y - d + sag * 0.08 * (n - 0.5) * sstep(0.3, 0.8, y); const b = 1 + 0.08 * sag * (1 - y); x *= b; z *= b; }
    p.setXYZ(i, x, Math.max(0, y), z); }
  p.needsUpdate = true;
}
const qzDoorM = new THREE.MeshBasicMaterial({ color: 0x0e1626 });
const qzDoor = new THREE.Group(); qz.add(qzDoor); qzDoor.position.set(0, 0, QR + 0.06); qzDoor.rotation.x = -0.22;
{ qzDoor.add(mesh(new THREE.CircleGeometry(0.72, 18, 0, Math.PI), qzDoorM, 0, 0, 0, false));
  const hood = mesh(new THREE.TorusGeometry(0.8, 0.13, 5, 14, Math.PI), M(0xe9f0f8), 0, 0, 0.02, false); qzDoor.add(hood); }
const qzTrench = mesh(jitter(new THREE.BoxGeometry(1.5, 0.05, 1.3, 3, 1, 3), 0.02, false), M(0xb9c6d8), 0, 0.01, QR + 0.6, false); qz.add(qzTrench);
const qzSpoil = []; for (const s of [-1, 1]) { const m_ = mesh(jitter(new THREE.IcosahedronGeometry(0.7, 1), 0.12, false), M(0xeaf1f9), s * 1.75, 0.05, QR + 1.0, true); m_.scale.set(1.2, 0.45, 1.0); qz.add(m_); qzSpoil.push(m_); }
function qzDig(k) { qzDoor.visible = qzTrench.visible = k > 0.03; qzDoor.scale.setScalar(Math.max(0.05, k)); qzSpoil.forEach(m_ => { m_.visible = k > 0.08; m_.scale.set(1.2 * k, 0.45 * k, 1.0 * k); }); }
// depth sticks: foot-long sticks pushed in all over the dome (outer ends show); QST = the one Biscuit steals (front-right, low)
const qzSticks = []; const stickM = M(0x6b4a2e);
const QSTD = [[0.55, 0.3], [1.15, 0.32], [1.75, 0.35], [2.45, 0.3], [3.1, 0.34], [-2.5, 0.32], [-1.8, 0.33], [-1.15, 0.3], [-0.55, 0.32], [0.0, 0.75], [1.0, 0.8], [2.0, 0.75], [3.0, 0.8], [-2.0, 0.78], [-1.0, 0.8], [1.6, 1.15], [-1.6, 1.15]];
function qzSurf(az, el, out = 0) { const p = V(QR * Math.cos(el) * Math.sin(az), QH * Math.sin(el), QR * Math.cos(el) * Math.cos(az)); const n = V(p.x / (QR * QR), p.y / (QH * QH), p.z / (QR * QR)).normalize(); return { p: p.addScaledVector(n, out), n }; }
for (const [az, el] of QSTD) { const { p, n } = qzSurf(az, el, 0.1); const s_ = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.5, 5), stickM, p.x, p.y, p.z, false); s_.quaternion.setFromUnitVectors(V(0, 1, 0), n); qz.add(s_); qzSticks.push(s_); }
const QST = 0;
function qzStickN(n) { qzSticks.forEach((s_, i) => s_.visible = i < n); }
const qzVent = mesh(new THREE.CircleGeometry(0.13, 10), qzDoorM, 0, 0, 0, false); qz.add(qzVent);
{ const { p, n } = qzSurf(1.45, 0.95, 0.012); qzVent.position.copy(p); qzVent.lookAt(p.clone().add(n)); }
const QVENT = qzSurf(1.45, 0.95, 0).p;
// collapse rubble on the crater floor
const qzRub = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + hash(i, 41), r = 0.3 + hash(i, 42) * 1.4; const m_ = mesh(jitter(new THREE.IcosahedronGeometry(0.18 + hash(i, 43) * 0.22, 0), 0.05, false), M(0xeef3fa), Math.sin(a) * r, 0, Math.cos(a) * r, true); qz.add(m_); qzRub.push(m_); }
function qzRubble(k) { qzRub.forEach((m_, i) => { m_.visible = k > 0.05; const r = Math.hypot(m_.position.x, m_.position.z); m_.position.y = lerp(QH * 0.9, QH * (0.16 + 0.25 * sstep(0.6, 1.6, r)) + 0.1, k); m_.rotation.set(i + k * 3, i * 2, 0); }); }
const qzL = new THREE.PointLight(0xffa050, 0, 9, 1.5); scene.add(qzL);
function qzGlow(k) { qzM.emissive.setHex(0xff8a3a).multiplyScalar(0.2 * k); qzDoorM.color.setHex(k > 0.1 ? 0xffb868 : 0x0e1626); qzL.intensity = 6 * k; qzL.position.set(0, 0.7, QR + 1.2); }
// props: a stick in Bramble's right mitt, the stolen stick across Biscuit's mouth
const stickHand = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.75, 5), stickM, 0, -0.62, 0.06, false); man.armR.fore.add(stickHand);
const stickDog = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.5, 5), stickM, 0, -0.12, 0.36, false); stickDog.rotation.z = Math.PI / 2; dog.head.add(stickDog);
function kitHide14() { rv.visible = qz.visible = false; qzGlow(0); stickHand.visible = stickDog.visible = false; qzVent.visible = false; qzRubble(0); man.root.rotation.order = 'XYZ'; }
// prone: lying face down along the facing direction ry (feet at the root). Used for the head-in-the-door dig and the belly-flop dive
function prone(p, k, ry, o = {}) { p.root.rotation.order = 'YXZ'; p.root.rotation.set(Math.PI / 2 * k, ry, 0); p.root.position.y += 0.22 * k; pose(p, { aL: -2.7 * k, aR: -2.7 * k, aLz: 0.25, aRz: -0.25, hx: -0.6 * k, ...o }); }
function chunkArc(i, from, to, a) {   // snow chunk i flying from -> to on a parabola, a 0..1
  const c = chunks[i]; c.visible = a > 0 && a < 1; if (!c.visible) return; c.position.copy(from).lerp(to, a); c.position.y += 1.2 * Math.sin(a * Math.PI); c.rotation.set(a * 7 + i, a * 5, 0); c.scale.setScalar(0.9 + 0.3 * hash(i, 1)); }

// ---------------- scenes (ep14: the quinzhee that caved in, river valley at sunset -> blue hour -> night) ----------------
const DOORZ = QR + 0.06;
S.hook = (u, t) => {
  rvBase('rvDusk', V(0, 0, 2)); qzDig(0.9); qzStickN(0);
  const sag = 0.5 + 0.5 * easeOut(clamp(u / 0.45)); qzShape(1, sag); qzRubble(0.45 + 0.55 * sstep(0, 0.5, u));
  if (u < 1.2) powderFx(V(0, QH * 0.75, 0.4), 0.15 + u * 0.9);
  if (u < 0.4) shake(0.05 * (1 - u / 0.4), t);
  if (u < 2.4) {   // head and shoulders inside the hut, legs kicking out of the door; then he wriggles out backwards
    const out = sstep(1.45, 2.3, u); place14(man, 0.05, DOORZ + 1.75 + 1.7 * out, 0); prone(man, 1, Math.PI, { lL: 0.25 * Math.sin(u * 15) * (u < 1.4 ? 1 : 0.4), lR: -0.25 * Math.sin(u * 15) * (u < 1.4 ? 1 : 0.4) });
    snowHat.visible = out > 0.6;
    dog14(dog, 2.2, 2.9, -1.4); sitDog(dog); dog.head.rotation.set(-0.1, 0.2, 0.35 * Math.sin(u * 2.2)); dogFace(dog, u > 0.4 && u < 1.2 ? 0.3 : 0, u > 0.4 && u < 1.0 ? -0.9 : 0.6);
    shots(u, [[0, { from: [V(7.4, 2.0, 8.2), V(0.2, 1.1, 2.0)], to: [V(6.8, 1.9, 7.6), V(0.2, 1.1, 2.1)], fov: 46 }]], 2.4);
  } else {         // wide: sat in the snow next to the caved-in hut, valley + frozen waterfall + sunset behind
    const k = u - 2.4; place14(man, 0.5, DOORZ + 2.4, 0.35); sitFall(man, 1, { hy: 0.35 * Math.sin(k * 9) * (1 - sstep(0.6, 1.0, k)) - 0.4 * sstep(1.0, 1.4, k), hx: 0.1 });
    snowHat.visible = k < 0.9; if (k > 0.3 && k < 1.3) powderFx(man.head.localToWorld(V(0, 0.7, 0)), (k - 0.3) * 1.1);
    const w = sstep(0.4, 1.4, k); const dp = V(2.2, 0, 2.9).lerp(V(1.6, 0, DOORZ + 2.7), w);
    dog14(dog, dp.x, dp.z, lerp(-1.2, -0.9, w)); if (w > 0 && w < 1) dog.root.position.y += dogTrot(dog, k, 0.7); else if (w >= 1) sitDog(dog);
    dog.head.rotation.set(-0.15, 0.2, 0.3); dogFace(dog, 0.2, 0.6); dog.tail.rotation.z = 0.5 * Math.sin(t * 11);
    shots(u, [[2.4, { from: [V(2.8, 4.8, 16.0), V(1.2, 3.6, -10)], to: [V(2.4, 4.0, 14.2), V(1.0, 3.2, -10)], fov: 50 }]], 4.6);
  }
  breath2(man, t, 2.3, 0.4, 0.6);
};
S.why = (u, t) => {
  rvBase('rvDusk', V(0, 0, 2)); qzDig(0.9); qzStickN(0); qzShape(1, 1); qzRubble(1);
  const MP = V(0.5, 0, DOORZ + 2.4);
  if (u < 3.6) {   // gets up, pats the snow off his sleeves, turns to the crater and scratches his head
    const up1 = sstep(0.3, 0.9, u), up2 = sstep(0.9, 1.5, u); const ry = lerp(0.35, Math.PI - 0.25, sstep(2.0, 2.8, u));
    place14(man, MP.x, MP.z, ry);
    if (up1 < 1) sitFall(man, 1 - up1); else crouchK(man, 1 - up2, { aL: -0.4 - 0.5 * Math.max(0, Math.sin(u * 14)) * sstep(1.5, 1.7, u) * (1 - sstep(1.9, 2.0, u)), aR: -0.6, eR: -1.4 });
    if (u > 1.5 && u < 2.0) reach(man, 'R', man.armL.fore.localToWorld(V(0.15, -0.15, 0.15)));
    if (u > 2.8) { reach(man, 'R', man.head.localToWorld(V(0.18, 0.55, 0.05))); man.armR.fore.rotation.z += 0.25 * Math.sin(u * 16); man.head.rotation.x -= 0.15; }
    man.head.rotation.y += 0.25 * sstep(1.8, 2.2, u) * (1 - sstep(2.8, 3.0, u));
    dog14(dog, -1.0, DOORZ + 1.9, 1.0); sitDog(dog); dog.head.rotation.set(-0.15, 0.25 * Math.sin(u * 0.9), 0.3); dogFace(dog, 0.2, 0.5);
    shots(u, [[0, { from: [V(3.2, 2.0, 13.6), V(0.4, 2.3, 4.4)], to: [V(2.8, 2.0, 12.8), V(0.4, 2.3, 4.4)], fov: 42 }]], 3.6);
  } else {         // high arc round the slumped dome: Biscuit sniffs the rubble, Bramble crouches and peers in
    const k = u - 3.6; place14(man, 2.3, 2.6, faceTo(V(2.3, 0, 2.6), V(0, 0, 0.6))); crouchK(man, 0.8, { hx: 0.35 });
    reach(man, 'R', rl(man, V(0.3, 0.9, 0.5))); reach(man, 'L', rl(man, V(-0.3, 0.85, 0.5)));
    dog14(dog, -1.1, DOORZ + 0.6, Math.PI - 0.4); dog.head.rotation.x = 0.4 + 0.1 * Math.sin(k * 9); dog.tail.rotation.z = 0.4 * Math.sin(t * 9); dogFace(dog, 0, 0.4);
    if (k > 1.6 && k < 2.6) { dog.head.rotation.x -= 0.6 * Math.sin((k - 1.6) * Math.PI); }
    shots(u, [[3.6, { arc: { c: V(0, 0, 1.8), r: 9.0, h: 4.4, a0: -0.5, a1: -0.25 }, tgt: V(1.1, 1.2, 1.9), fov: 46 }]], 7.2);
  }
  breath2(man, t, 2.4, 0.1, 0.6);
};
S.fix = (u, t) => {
  rvBase('rvDusk', V(0, 0, 2)); qzDig(0); qzRubble(0);
  dog14(dog, u < 2.6 ? 0.3 : 0.6, u < 2.6 ? DOORZ + 2.2 : DOORZ + 1.8, u < 2.6 ? 0.6 : 0.4); sitDog(dog); dog.tail.rotation.z = 0.4 * Math.sin(t * 9);
  if (u < 2.6) {   // try two: shovels a fresh pile up, scoop -> toss, chunks land on the growing mound
    qzShape(sstep(-0.4, 2.6, u), 0); qzStickN(0); shovel.visible = true;
    const MP = V(3.6, 0, 1.2); place14(man, MP.x, MP.z, faceTo(MP, V(0, 0, 0)));
    const ph = (u % 0.85) / 0.85, sw = ph < 0.45 ? ease(ph / 0.45) : 1 - ease((ph - 0.45) / 0.55);
    pose(man, { lL: -0.25, lR: 0.25, kL: 0.35, kR: 0.2, lean: lerp(0.55, -0.05, sw), aR: lerp(-0.4, -1.9, sw), aL: lerp(-0.5, -1.6, sw), eR: -0.3, eL: -0.6, hx: lerp(0.3, -0.1, sw) });
    for (let j = 0; j < 4; j++) { const t0 = j * 0.85 + 0.38; const a = (u - t0) / 0.55; for (let q = 0; q < 3; q++) chunkArc(j * 3 + q, handPos(man, 'R').add(V(0, 0, 0)), V(-0.4 + q * 0.4, QH * 0.7, 0.2 - q * 0.3), a - q * 0.08); }
    dog.head.rotation.set(-0.1, 0.35 * Math.sin(u * 4.5), 0.2); dogFace(dog, 0.3, 0.6);
    shots(u, [[0, { from: [V(1.6, 1.9, 8.4), V(2.4, 1.3, 0.9)], to: [V(1.8, 1.8, 7.8), V(2.4, 1.3, 0.9)], fov: 44 }]], 2.6);
  } else {         // shapes the dome, then pushes foot-long sticks in all over it
    const k = u - 2.6; qzShape(1, 0); const n = Math.min(QSTD.length - 2, 3 + Math.floor(k / 0.32)); qzStickN(n);
    const MP = V(3.5, 0, 0.5); place14(man, MP.x, MP.z, faceTo(MP, V(0, 0, 0)));
    const ph = (k % 0.32) / 0.32; const nx = qzSurf(1.45, 0.45, 0.25 + 0.2 * (1 - sstep(0, 0.6, ph))).p;
    stand(man, { hx: -0.1, lean: 0.15 }); reach(man, 'R', nx); stickHand.visible = ph < 0.6; reach(man, 'L', rl(man, V(-0.3, 1.0, 0.45)));
    dog.head.rotation.set(-0.15, 0.3, 0.2); dogFace(dog, 0.2, 0.5);
    shots(u, [[2.6, { from: [V(2.2, 1.8, 8.0), V(2.5, 1.35, 0.5)], to: [V(2.4, 1.7, 7.4), V(2.5, 1.35, 0.5)], fov: 42 }]], 5.2);
  }
  breath2(man, t, 2.2, 0.2, 0.6);
};
S.gag = (u, t) => {
  rvBase('rvDusk', V(0, 0, 2)); qzDig(0); qzRubble(0); qzShape(1, 0);
  const pop_ = 1.45; qzStickN(QSTD.length - 2); qzSticks[QST].visible = u < pop_;
  const st = qzSurf(QSTD[QST][0], QSTD[QST][1], 0.35); const nh = V(st.n.x, 0, st.n.z).normalize();
  const grab = st.p.clone().addScaledVector(nh, 0.78); grab.y = 0;
  const d0 = V(0.6, 0, DOORZ + 1.8), away = V(-0.5, 0, DOORZ + 2.4);
  if (u < 0.8) { const w = sstep(0, 0.8, u); const dp = d0.clone().lerp(grab, w); dog14(dog, dp.x, dp.z, faceTo(d0, grab) * (1 - w) + Math.atan2(-nh.x, -nh.z) * w); dog.root.position.y += dogTrot(dog, u, 0.8); dogFace(dog, 0.2, 0.6); }
  else if (u < pop_) { const tug = Math.max(0, Math.sin((u - 0.8) * 10)); const dp = grab.clone().addScaledVector(nh, 0.12 * tug); dog14(dog, dp.x, dp.z, Math.atan2(-nh.x, -nh.z)); dogBrace(dog, u, 0.8 * tug); dog.head.rotation.x = 0.3; dogFace(dog, 0.15, -0.3); stickDog.visible = false; }
  else { const k = u - pop_; const w = sstep(0.1, 1.1, k); const from = grab.clone().addScaledVector(nh, 0.3); const dp = from.clone().lerp(away, w);
    dog14(dog, dp.x, dp.z, w < 1 ? faceTo(from, away) : lerp(faceTo(from, away), 1.9, sstep(1.1, 1.5, k))); stickDog.visible = true;
    if (w < 1) { dog.root.position.y += dogTrot(dog, k, 1.1) + 0.12 * Math.max(0, Math.sin(k * 7)); dog.tail.rotation.x = -1.0; } else { playBow(dog, sstep(1.2, 1.5, k)); }
    dog.tail.rotation.z = 0.8 * Math.sin(t * 16); dogFace(dog, 0.12, 0.9); dog.head.rotation.x -= 0.15;
    if (k < 0.5) powderFx(st.p, k * 1.6); }
  // Bramble: still pushing sticks, turns (head first), dives after Biscuit and belly-flops in the snow
  const MP = V(3.5, 0, 0.5), dir = faceTo(MP, away);
  if (u < 1.9) { const turn = sstep(1.3, 1.85, u); place14(man, MP.x, MP.z, lerp(faceTo(MP, V(0, 0, 0)), dir, turn)); stand(man, { hy: 0.6 * sstep(1.1, 1.4, u) * (1 - turn), lean: 0.15 - 0.1 * turn });
    if (turn < 0.3) reach(man, 'R', qzSurf(1.45, 0.45, 0.3).p); else pose(man, { aL: -0.4, aR: -0.6, lean: 0.05, hy: 0.15 }); stickHand.visible = u < 1.3; }
  else { const k = u - 1.9; const f = easeOut(clamp(k / 0.55)); const at = MP.clone().add(V(Math.sin(dir), 0, Math.cos(dir)).multiplyScalar(1.6 * f));
    place14(man, at.x, at.z, dir); if (f < 1) { prone(man, f * f, dir, { lL: 0.4 * (1 - f), lR: -0.2, kL: 0.4 * (1 - f), kR: 0.5 * (1 - f) }); man.root.position.y += 0.6 * Math.sin(f * Math.PI) * (1 - f * 0.5); }
    else { prone(man, 1, dir, { hx: -0.6 - 0.35 * sstep(0.9, 1.3, k), lL: 0.15 * Math.sin(k * 4), aR: -2.7 + 1.2 * sstep(1.2, 1.6, k) }); }
    if (k > 0.5 && k < 1.6) powderFx(at.clone().setY(rvH(at.x, at.z) + 0.1).add(V(Math.sin(dir), 0, Math.cos(dir)).multiplyScalar(1.0)), (k - 0.5) * 1.0); if (k > 0.5 && k < 0.7) shake(0.03, t); }
  shots(u, [[0, { from: [V(7.2, 2.4, 13.2), V(1.5, 0.9, 2.4)], to: [V(6.8, 2.3, 12.4), V(1.0, 0.8, 2.8)], fov: 48 }]], 4.0);
  breath2(man, t, 2.1, 0.2, 0.6);
};
S.dig = (u, t) => {
  rvBase('rvBlue', V(0, 0, 2)); qzShape(1, 0); qzRubble(0); qzStickN(QSTD.length - 2); qzSticks[QST].visible = false;
  dog14(dog, -2.0, DOORZ + 1.9, 0.9); lieDog(dog); dog.root.position.y -= 0.28; stickDog.visible = true; dog.head.rotation.set(0.25 + 0.08 * Math.sin(t * 7), 0.2, 0.25 * Math.sin(t * 3)); dogFace(dog, 0.15 + 0.1 * Math.sin(t * 7), 0.4);
  if (u < 2.6) {   // kneels at the door and digs in, snow flying out to the spoil heaps
    qzDig(sstep(0, 2.4, u) * 0.85 + 0.15); shovel.visible = true; place14(man, 0.15, DOORZ + 1.05, Math.PI); kneelK(man, 1, { lean: 0.45, hx: 0.25 });
    const ph = (u % 0.7) / 0.7, th = ph < 0.5 ? ease(ph / 0.5) : 1 - ease((ph - 0.5) / 0.5); reach(man, 'R', rl(man, V(0.2, lerp(0.75, 1.15, th), lerp(0.85, 0.35, th)))); reach(man, 'L', rl(man, V(-0.15, lerp(0.8, 1.1, th), lerp(0.8, 0.4, th))));
    for (let j = 0; j < 4; j++) { const a = (u - (j * 0.7 + 0.45)) / 0.5; for (let q = 0; q < 2; q++) chunkArc(j * 2 + q, V(0.1, 0.4, DOORZ + 0.3), V((j % 2 ? 1 : -1) * 1.8, 0.3, DOORZ + 1.0), a - q * 0.1); }
    shots(u, [[0, { from: [V(7.0, 1.5, 5.0), V(0.0, 1.0, 3.2)], to: [V(6.6, 1.45, 4.7), V(0.0, 1.0, 3.2)], fov: 42 }]], 2.6);
  } else if (u < 5.2) {   // inside digging: legs out of the door again, but this time the roof holds; the section panel shows the stick rule
    const k = u - 2.6; qzDig(1); place14(man, 0.05, DOORZ + 1.75, 0); prone(man, 1, Math.PI, { lL: 0.2 * Math.sin(k * 9), lR: -0.2 * Math.sin(k * 9) });
    for (let j = 0; j < 3; j++) { const a = (k - (j * 0.75 + 0.2)) / 0.45; chunkArc(10 + j, V(0.3, 0.3, DOORZ), V(1.3 - j * 0.9, 0.25, DOORZ + 1.3), a); }
    shots(u, [[2.6, { from: [V(1.4, 1.7, 11.8), V(0.2, 1.3, 0.8)], to: [V(1.2, 1.6, 10.8), V(0.2, 1.3, 0.8)], fov: 46 }]], 5.2);
  } else {         // pokes the vent hole near the top with a stick
    const k = u - 5.2; qzDig(1); qzVent.visible = k > 0.9; const MP = V(3.2, 0, 0.35); place14(man, MP.x, MP.z, faceTo(MP, V(0, 0, 0)));
    const jab = k > 0.4 && k < 1.2 ? Math.sin((k - 0.4) / 0.8 * Math.PI) : 0; stand(man, { lean: 0.2, hx: -0.35 });
    stickHand.visible = true; reach(man, 'R', QVENT.clone().add(V(0.75 - 0.3 * jab, 0.45 - 0.15 * jab, 0.1))); man.armR.fore.rotation.x -= 0.5; reach(man, 'L', rl(man, V(-0.3, 1.1, 0.45)));
    if (k > 0.8 && k < 1.6) powderFx(QVENT, (k - 0.8) * 1.2);
    shots(u, [[5.2, { from: [V(4.8, 2.2, 8.2), V(1.9, 1.8, 0.3)], to: [V(4.5, 2.1, 7.6), V(1.9, 1.8, 0.3)], fov: 44 }]], 7.4);
  }
  breath2(man, t, 2.4, 0.3, 0.6);
};
S.end = (u, t) => {
  rvBase('rvNight', V(0, 0, 2)); qzShape(1, 0); qzRubble(0); qzDig(1); qzStickN(QSTD.length - 2); qzSticks[QST].visible = false; qzVent.visible = true; qzGlow(1);
  if (u < 5.0) {   // Bramble kneels at the glowing door; Biscuit's head pops out: he has the bed
    place14(man, 1.7, DOORZ + 0.7, -1.75); kneelK(man, 1, { lean: 0.1 });
    const shrug = sstep(3.6, 4.0, u); if (u < 3.2) { reach(man, 'R', rl(man, V(0.3, 0.75, 0.45))); reach(man, 'L', rl(man, V(-0.3, 0.75, 0.45))); man.head.rotation.y -= 0.3; }
    else pose(man, { lL: -1.35, kL: 1.45, lR: 0.15, kR: 1.55, aL: -0.5 * shrug, aR: -0.5 * shrug, aLz: 0.9 * shrug, aRz: -0.9 * shrug, eL: -1.4 * shrug, eR: -1.4 * shrug, hx: 0.15, hy: 0.25 * Math.sin(u * 3) });
    const pk = sstep(3.25, 3.6, u); dog14(dog, 0.0, DOORZ - 0.75 + 0.5 * pk, 0); lieDog(dog); dog.root.position.y -= 0.28; dog.root.visible = u > 3.2; dog.head.rotation.set(-0.1, 0.25 * Math.sin(u * 1.5), 0.2); dogFace(dog, 0.25, 0.7); dog.squint = 0.4;
    shots(u, [[0, { from: [V(1.9, 1.6, 12.4), V(0.9, 2.2, 1.0)], to: [V(1.7, 1.5, 11.4), V(0.9, 2.1, 1.2)], fov: 46 }],
      [3.2, { from: [V(-2.4, 1.2, DOORZ + 6.8), V(0.8, 0.85, DOORZ + 0.3)], to: [V(-2.2, 1.15, DOORZ + 6.2), V(0.8, 0.85, DOORZ + 0.3)], fov: 42 }]], 5.0);
  } else {         // wide crane up: the glowing hut under the stars, icefall above the river
    const k = u - 5.0; place14(man, 1.7, DOORZ + 0.7, -1.75); kneelK(man, 1, { lean: 0.1 }); reach(man, 'R', rl(man, V(0.3, 0.75, 0.45))); reach(man, 'L', rl(man, V(-0.3, 0.75, 0.45)));
    dog14(dog, 0.0, DOORZ - 0.25, 0); lieDog(dog); dog.root.position.y -= 0.28; dogFace(dog, 0.2, 0.6);
    shots(u, [[5.0, { from: [V(4.0, 1.9, 12.5), V(0.5, 1.6, -2)], to: [V(6.2, 5.6, 17.5), V(0.8, 2.4, -6)], fov: 48, fov1: 52 }]], 7.0);
  }
  breath2(man, t, 2.6, 0.6, 0.5);
};


let ctxFade = 0;

// ---------------- overlay ----------------
const FONT = '"Luckiest Guy", "Arial Black", sans-serif';
function txt(s, x, y, size, fill = '#fff', o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.scale) ctx.scale(o.scale, o.scale);
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.lineWidth = o.stroke == null ? size * 0.18 : o.stroke; ctx.strokeStyle = o.strokeColor || '#0b0f1a'; if (ctx.lineWidth > 0) ctx.strokeText(s, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(s, 0, 0); ctx.restore();
}
function chip(s, x, y, size, bg, fg = '#fff', o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); const sc_ = o.scale == null ? 1 : o.scale; ctx.scale(sc_, sc_); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.font = `${size}px ${FONT}`; const w = ctx.measureText(s).width + size * 0.9, h = size * 1.35;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(-w / 2 + 6, -h / 2 + 8, w, h, h * 0.3); ctx.fill();
  ctx.fillStyle = bg; roundRect(-w / 2, -h / 2, w, h, h * 0.3); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * 0.06); ctx.restore(); return w;
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const pop = (d) => d < 0 ? 0 : d < 0.12 ? lerp(0.4, 1.15, d / 0.12) : d < 0.22 ? lerp(1.15, 1, (d - 0.12) / 0.1) : 1;
function proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
const CAP = [];
for (const k in VO) {
  const [t0, d, s] = VO[k]; const words = s.toUpperCase().split(' '); const chunksW = []; let cur = [];
  for (const w of words) { cur.push(w); const len = cur.join(' ').length; if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w)) { chunksW.push(cur); cur = []; } }
  if (cur.length) chunksW.push(cur);
  const tot = chunksW.reduce((a, c) => a + c.join(' ').length + 3, 0); let tt = t0;
  for (const c of chunksW) { const dd = d * (c.join(' ').length + 3) / tot; CAP.push([tt, tt + dd, c, k.startsWith('b_')]); tt += dd; }
}
let vign;
function vignette() {
  if (!vign) { vign = document.createElement('canvas'); vign.width = W; vign.height = H; const x = vign.getContext('2d'); const g = x.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.48, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  ctx.drawImage(vign, 0, 0);
}
function captions(t) {
  for (const [a, b, words, loud] of CAP) {
    if (t < a || t >= b) continue;
    const sc_ = pop(t - a); const size = loud ? 88 : 82;
    ctx.save(); ctx.font = `${size}px ${FONT}`;
    const parts = words.map(w => ({ w, wd: ctx.measureText(w + ' ').width })); const total = parts.reduce((s, p) => s + p.wd, 0) - ctx.measureText(' ').width;
    ctx.restore();
    ctx.save(); ctx.translate(W / 2, 1330); ctx.scale(sc_, sc_);
    let x = -total / 2;
    for (const p of parts) { txt(p.w, x, 0, size, loud ? '#ffc58a' : (HIL.has(p.w) ? '#ffd23f' : '#ffffff'), { align: 'left', stroke: size * 0.2 }); x += p.wd; }
    ctx.restore();
  }
}
const OV = {};
function arrow(x0, y0, x1, y1, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.stroke();
  const an = Math.atan2(y1 - y0, x1 - x0); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(an) * 26, y1 + Math.sin(an) * 26);
  ctx.lineTo(x1 + Math.cos(an + 2.4) * 30, y1 + Math.sin(an + 2.4) * 30); ctx.lineTo(x1 + Math.cos(an - 2.4) * 30, y1 + Math.sin(an - 2.4) * 30); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.fill(); ctx.restore();
}
function stamp(s, x, y, size, col, u0, rot = -0.12) {
  if (u0 < 0) return; const sc_ = u0 < 0.14 ? lerp(2.4, 0.95, u0 / 0.14) : u0 < 0.24 ? lerp(0.95, 1, (u0 - 0.14) / 0.1) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc_, sc_); ctx.globalAlpha = Math.min(1, u0 / 0.08);
  ctx.font = `${size}px ${FONT}`; const w = ctx.measureText(s).width + size * 0.7, h = size * 1.25;
  ctx.lineWidth = size * 0.11; ctx.strokeStyle = col; roundRect(-w / 2, -h / 2, w, h, h * 0.18); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = size * 0.05; roundRect(-w / 2 + size * 0.12, -h / 2 + size * 0.12, w - size * 0.24, h - size * 0.24, h * 0.14); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, size * 0.06); ctx.restore();
}
function thermo(u, x, y0, y1, lvl, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,20,40,0.6)'; roundRect(x - 36, y0, 72, y1 - y0, 36); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y1 + 20, 56, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,20,40,0.6)'; ctx.fill(); ctx.stroke();
  const col = lvl > 0.62 ? '#e8362d' : lvl > 0.4 ? '#ff9a3c' : '#59b8ff'; ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, y1 + 20, 42, 0, Math.PI * 2); ctx.fill(); const top = y1 - (y1 - y0 - 30) * lvl; roundRect(x - 22, top, 44, y1 + 10 - top, 20); ctx.fill(); ctx.restore();
}
function dial(x, y, r, k, label, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,20,40,0.65)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.closePath(); ctx.fillStyle = '#ff9a3c'; ctx.fill(); ctx.restore();
  txt(label, x, y + 4, r * 0.62, '#fff', { alpha: a });
}

// ---------------- quiz overlays (ep04 "Would you survive?") ----------------
// progress pips: which of the 3 choices we're on (filled = answered)
function pips(done, cur, a = 1) {
  for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 74, y = 1490; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fillStyle = i < done ? '#1f9a50' : i === cur ? '#ffd23f' : 'rgba(10,15,26,0.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
    if (i < done) txt('✓', x, y + 2, 30, '#fff', { stroke: 0 }); }
}
// two answer cards; state: 'ask' (pulse), or reveal with k (0..1) where `right` is 'A'|'B'
function card(letter, label, x, y, col, o = {}) {
  const s_ = o.scale == null ? 1 : o.scale; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s_, s_); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  const w = 420, h = 150; ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 34); ctx.fill();
  ctx.fillStyle = col; roundRect(-w / 2, -h / 2, w, h, 34); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(-w / 2 + 6, -h / 2 + 6, 44, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s_, s_); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.font = `52px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#0b0f1a'; ctx.fillText(letter, -w / 2 + 6, -h / 2 + 10);
  const lines = label.split('\n'); lines.forEach((l, i) => txt(l, 18, (i - (lines.length - 1) / 2) * 56 + 4, lines.length > 1 ? 50 : 60, '#fff', { stroke: 10 }));
  if (o.mark) txt(o.mark, w / 2 - 20, -h / 2 + 4, 96, o.mark === '✓' ? '#7dff9b' : '#ff5a4f', { stroke: 14 });
  ctx.restore();
}
function ask(u, t0, A, B, n) {
  const a = u - t0; if (a < 0) return;
  card('A', A, 285, 400, '#2f6f9e', { scale: pop(a) * (1 + Math.sin(u * 7) * 0.015), rot: -0.035 });
  card('B', B, 795, 440, '#c8312a', { scale: pop(a - 0.25) * (1 + Math.sin(u * 7 + 1) * 0.015), rot: 0.035 });
  chip(`CHOICE ${n} OF 3`, W / 2, 250, 48, '#101828', '#ffd23f', { scale: pop(a), rot: -0.02 });
}
function countdown(u, t0, d) {
  const a = u - t0; if (a < 0) return; const k = clamp(a / d); const x = W / 2, y = 610, r = 72;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,15,26,0.7)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.lineWidth = 18; ctx.strokeStyle = k > 0.66 ? '#ff5a4f' : '#ffd23f'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  txt(String(3 - Math.min(2, Math.floor(k * 3))), x, y + 6, 80, '#fff', { scale: pop((a * 3) % 1) });
  txt('PICK ONE!', W / 2, 1180, 64, '#ffd23f', { scale: pop(a), rot: -0.03 });
}
function reveal(u, A, B, right) {
  const s_ = u < 1.5 ? 1 : 1 - ease((u - 1.5) / 0.35); if (s_ <= 0.01) return;
  const okA = right === 'A';
  card('A', A, 285, 400, okA ? '#1f9a50' : '#6b6f78', { scale: (okA ? 1.08 : 0.88) * s_, rot: -0.035, alpha: okA ? 1 : 0.75, mark: u > 0.1 ? (okA ? '✓' : '✗') : null });
  card('B', B, 795, 440, !okA ? '#1f9a50' : '#6b6f78', { scale: (!okA ? 1.08 : 0.88) * s_, rot: 0.035, alpha: !okA ? 1 : 0.75, mark: u > 0.1 ? (!okA ? '✓' : '✗') : null });
}
// ---------------- myth-vs-fact overlays (ep05 moss) ----------------
const MOSSG = '#7fc94a';
function blob(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#3d7226'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.3) * r * 0.45, y + Math.sin(i * 2.1) * r * 0.35, r * (0.55 + 0.1 * (i % 2)), 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = MOSSG; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.7 + 1) * r * 0.35, y + Math.sin(i * 1.9) * r * 0.3 - 3, r * 0.38, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
function sunIcon(x, y, r, t, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 0.6); ctx.strokeStyle = '#ffb21f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 1.25); ctx.lineTo(Math.cos(an) * r * 1.6, Math.sin(an) * r * 1.6); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); }
function panelBg(x0, y0, w, h, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.3)'; roundRect(x0 + 8, y0 + 10, w, h, 34); ctx.fill(); ctx.fillStyle = 'rgba(236,241,230,0.95)'; roundRect(x0, y0, w, h, 34); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); }
// plan view of a trunk: sun from the south, shade to the north, then moss turning up on every side
function trunkMap(u, a0) {
  const a = u - a0; if (a < 0) return; const al = Math.min(1, a / 0.25); const cx = W / 2, cy = 520, x0 = cx - 300, y0 = 240;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pop(a), pop(a)); ctx.translate(-cx, -cy);
  panelBg(x0, y0, 600, 560, al);
  ctx.save(); ctx.globalAlpha = al * 0.35; ctx.fillStyle = '#1c2a44'; ctx.beginPath(); ctx.moveTo(cx - 78, cy); ctx.lineTo(cx - 120, y0 + 60); ctx.lineTo(cx + 120, y0 + 60); ctx.lineTo(cx + 78, cy); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(cx, cy, 80, 0, Math.PI * 2); ctx.fillStyle = '#8a5a3a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 50, 0, Math.PI * 2); ctx.strokeStyle = '#6b4329'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  txt('N', cx, y0 + 40, 50, '#fff', { alpha: al, stroke: 10 }); txt('S', cx, y0 + 520, 50, '#fff', { alpha: al, stroke: 10 });
  txt('E', x0 + 572, cy - 60, 50, '#fff', { alpha: al, stroke: 10 }); txt('W', x0 + 35, cy, 50, '#fff', { alpha: al, stroke: 10 });
  sunIcon(cx + 190, y0 + 470, 34, u, al);
  blob(cx, cy - 104, 40, al);                                                    // shady north: the classic spot
  const spot = (t0, x, y, label, lx, ly, icon) => { const d = a - t0; if (d < 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(d), pop(d)); ctx.translate(-x, -y); if (icon) icon(); blob(x, y, 34); ctx.restore(); txt(label, lx, ly, 34, '#0b0f1a', { stroke: 0, scale: pop(d) }); };
  spot(0.35, cx + 110, cy - 20, "ROCK'S SHADOW", cx + 150, cy - 105, () => { ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.ellipse(cx + 190, cy + 10, 42, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); });
  spot(1.1, cx - 20, cy + 105, 'CRACK', cx - 120, cy + 150, null);
  spot(1.7, cx - 110, cy + 10, 'DRIP', cx - 200, cy - 60, () => { ctx.fillStyle = '#59b8ff'; ctx.beginPath(); ctx.moveTo(cx - 160, cy - 30); ctx.quadraticCurveTo(cx - 140, cy, cx - 160, cy + 8); ctx.quadraticCurveTo(cx - 180, cy, cx - 160, cy - 30); ctx.fill(); });
  ctx.restore();
}
// globe: north half -> moss on the north side, south half -> it flips
function globe(u, a0, flipAt) {
  const a = u - a0; if (a < 0) return; const fade = 1 - sstep(4.75, 5.05, u); if (fade <= 0) return; const al = Math.min(1, a / 0.25) * fade; const cx = W / 2, cy = 500, r = 230;
  ctx.save(); ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#2f6f9e'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = '#5fae5a'; ctx.beginPath(); ctx.ellipse(cx - 90, cy - 90, 80, 60, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + 70, cy + 110, 60, 70, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.setLineDash([22, 14]); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  txt('EQUATOR', cx + r - 10, cy - 34, 34, '#ffd23f', { alpha: al, align: 'right', stroke: 8 });
  const mini = (x, y, mossUp, d) => { if (d < 0) return; const s = pop(d); ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fillStyle = '#8a5a3a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blob(0, mossUp ? -58 : 58, 26, al); ctx.restore(); };
  mini(cx + 40, cy - 115, true, a - 0.3); txt('MOSS: NORTH SIDE', cx, cy - r - 40, 44, '#fff', { alpha: al * Math.min(1, Math.max(0, (a - 0.3) * 4)), stroke: 10 });
  const f = u - flipAt; mini(cx - 40, cy + 115, false, f);
  if (f > 0) { txt('FLIPS: SOUTH SIDE', cx, cy + r + 44, 44, MOSSG, { alpha: al, scale: pop(f), stroke: 10 }); arrow(cx + 175, cy - 60, cx + 175, cy + 70, al * Math.min(1, f / 0.2)); }
}
// ---------------- fire-on-snow overlays (ep06) ----------------
const FIRE_O = '#ff9a3c';
function flameIcon(x, y, s, a = 1) { if (s <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5a3d2b'; ctx.save(); ctx.rotate(0.25); ctx.fillRect(-60, -10, 120, 20); ctx.restore(); ctx.save(); ctx.rotate(-0.25); ctx.fillRect(-60, -10, 120, 20); ctx.restore();
  const fl = (c, w, h) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -10 - h); ctx.quadraticCurveTo(w, -10 - h * 0.35, w * 0.6, -6); ctx.quadraticCurveTo(0, 6, -w * 0.6, -6); ctx.quadraticCurveTo(-w, -10 - h * 0.35, 0, -10 - h); ctx.fill(); };
  fl('#e8362d', 46, 110); fl(FIRE_O, 34, 80); fl('#ffd23f', 20, 48); ctx.restore(); }
// cross-section: fire on snow -> heat down -> meltwater pocket -> fire sinks -> out
function crossSection(u) {
  const a = u - 0.15; if (a < 0) return; const fade = 1 - sstep(6.3, 6.7, u); if (fade <= 0) return; const al = Math.min(1, a / 0.25) * fade;
  const x0 = 120, y0 = 230, w = 840, h = 560, cx = W / 2; ctx.save(); const s0 = pop(a); ctx.translate(cx, y0 + h / 2); ctx.scale(s0, s0); ctx.translate(-cx, -(y0 + h / 2));
  panelBg(x0, y0, w, h, al);
  ctx.save(); ctx.globalAlpha = al; roundRect(x0, y0, w, h, 34); ctx.clip();
  const sy = y0 + 250, gy = y0 + h - 50;
  ctx.fillStyle = '#dfeaf6'; ctx.fillRect(x0, sy, w, gy - sy); ctx.fillStyle = '#6b4a33'; ctx.fillRect(x0, gy, w, 60);
  ctx.strokeStyle = '#9fb7d2'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x0, sy + 60 + i * 70); ctx.lineTo(x0 + w, sy + 60 + i * 70); ctx.stroke(); }
  const melt = sstep(2.3, 4.6, u), drop = sstep(3.3, 5.0, u), out = sstep(5.1, 5.4, u);
  const depth = 40 + 170 * melt, pw = 170 + 40 * melt;
  ctx.fillStyle = '#0b0f1a'; ctx.globalAlpha = al * 0.25; ctx.fillRect(cx - pw / 2 - 6, sy, pw + 12, depth * melt + 6); ctx.globalAlpha = al;
  if (melt > 0.01) { ctx.fillStyle = '#2f6f9e'; roundRect(cx - pw / 2, sy - 2, pw, Math.max(10, depth * melt), 22); ctx.fill(); ctx.fillStyle = '#5aa6d8'; ctx.fillRect(cx - pw / 2 + 8, sy + Math.max(0, depth * melt * 0.55 - 10), pw - 16, 8); }
  ctx.restore();
  txt('SNOW', x0 + 120, sy + 95, 54, '#4a6f96', { alpha: al, stroke: 0 });
  const fy = sy - 4 + drop * (depth * melt * 0.7);
  flameIcon(cx, fy, 1.0, al * (1 - out));
  if (u > 2.3 && u < 4.8) { const p = (u * 2) % 1; [-60, 0, 60].forEach((dx, i) => arrow(cx + dx, fy + 18 + p * 20, cx + dx, fy + 80 + p * 20, al * Math.min(1, (u - 2.3) * 4) * (1 - sstep(4.4, 4.8, u)))); txt('HEAT', cx + 220, sy - 70, 58, FIRE_O, { alpha: al * Math.min(1, (u - 2.3) * 4), stroke: 12 }); }
  if (u > 3.4) txt('MELTWATER', cx + 250, sy + 120, 46, '#2f6f9e', { alpha: al, stroke: 0, scale: pop(u - 3.4) });
  if (out > 0) for (let i = 0; i < 4; i++) { const s = ((u - 5.1) * 0.9 + i * 0.25) % 1; ctx.save(); ctx.globalAlpha = al * (1 - s) * 0.85; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + (i - 1.5) * 40 + Math.sin(u * 3 + i) * 10, fy - 20 - s * 170, 22 + s * 30, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.restore();
  if (u > 0.5 && u < 2.3) chip('BUILT RIGHT ON SNOW', cx, y0 + 80, 50, '#101828', '#fff', { scale: pop(u - 0.5), rot: -0.02, alpha: al });
  if (u > 5.25) stamp('FIRE OUT!', cx, y0 + 110, 110, '#d7261e', u - 5.25, -0.08);
}
function headChip(p, s, dy, size, bg, fg, u0, rot = 0.05, dx = 0) { const [x, y] = proj(p.root.position.clone().add(V(0, dy, 0))); ctx.save(); ctx.font = `${size}px ${FONT}`; const hw = (ctx.measureText(s).width + size * 0.9) / 2 + 30; ctx.restore(); chip(s, clamp(x + dx, hw, W - hw), clamp(y, 640, 1200), size, bg, fg, { scale: pop(u0), rot }); }
// ---------------- cold-night overlays (ep07) ----------------
const ICE = '#8fd3ff', HEATC = '#ff6a3c';
// moon -> sun progress bar: the open question "can he last till dawn?" stays on screen all night
function nightBar(k, clock, a = 1) {
  const x0 = 250, x1 = 830, y = 205; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(10,15,26,0.66)'; roundRect(x0 - 100, y - 44, x1 - x0 + 200, 88, 44); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  const gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#34528f'); gr.addColorStop(1, '#ffae5e'); ctx.fillStyle = gr; roundRect(x0, y - 9, x1 - x0, 18, 9); ctx.fill();
  ctx.fillStyle = '#f6f2dc'; ctx.beginPath(); ctx.arc(x0 - 48, y, 25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a2133'; ctx.beginPath(); ctx.arc(x0 - 37, y - 9, 21, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); sunIcon(x1 + 50, y, 17, T_, a);
  const mx = lerp(x0, x1, k); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(mx, y, 20, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
  chip(clock, clamp(mx, 190, 890), y + 74, 38, '#101828', '#fff', { alpha: a });
}
// cross-section through Bramble's chest: bag fill above and below him, snow underneath, optional pads
function bagSection(u, st, a0 = 0.1, a1 = 99) {
  const a = u - a0; if (a < 0) return; const fade = 1 - sstep(a1, a1 + 0.35, u); if (fade <= 0) return; const al = Math.min(1, a / 0.25) * fade;
  const x0 = 110, y0 = 330, w = 860, h = 500, cx = W / 2; ctx.save(); const s0 = pop(a); ctx.translate(cx, y0 + h / 2); ctx.scale(s0, s0); ctx.translate(-cx, -(y0 + h / 2));
  panelBg(x0, y0, w, h, al);
  ctx.save(); ctx.globalAlpha = al; roundRect(x0, y0, w, h, 34); ctx.clip();
  const sy = y0 + 345; ctx.fillStyle = '#1c2a48'; ctx.fillRect(x0, y0, w, sy - y0);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x0 + 30 + hash(i, 1) * (w - 60), y0 + 20 + hash(i, 2) * 120, 4, 4); }
  ctx.fillStyle = '#e4eef9'; ctx.fillRect(x0, sy, w, y0 + h - sy); ctx.strokeStyle = '#a9c1dc'; ctx.lineWidth = 4;
  for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x0, sy + 50 + i * 55); ctx.lineTo(x0 + w, sy + 50 + i * 55); ctx.stroke(); }
  const sq = st.sq || 0, kf = st.foam || 0, ka = st.air || 0;
  const fh = 26 * kf, ah = 40 * ka, padH = fh + ah, fb = lerp(55, 10, sq), R = 66, ft = 70;
  const by = sy - padH - fb - R;
  if (kf > 0.01) { ctx.fillStyle = '#e8c23a'; ctx.fillRect(cx - 290 + 290 * (1 - kf), sy - fh, 580 * kf, fh); ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 4; ctx.strokeRect(cx - 290 + 290 * (1 - kf), sy - fh, 580 * kf, fh); }
  if (ka > 0.01) { ctx.fillStyle = '#e8642c'; roundRect(cx - 280, sy - fh - ah, 560, ah, 14); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#c24f1d'; for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(cx - 280 + i * 70, sy - fh - ah + 6); ctx.lineTo(cx - 280 + i * 70, sy - fh - 6); ctx.stroke(); } }
  // bag: puffy top half, bottom half squashed
  ctx.beginPath(); ctx.ellipse(cx, by, 235, R + ft, 0, Math.PI, 0); ctx.ellipse(cx, by, 235, R + fb, 0, 0, Math.PI); ctx.closePath();
  ctx.fillStyle = '#6fa6db'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(30,70,110,0.55)'; ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 66, by - R - ft); ctx.lineTo(cx + i * 66, by + R + fb); ctx.stroke(); } ctx.restore();
  ctx.beginPath(); ctx.arc(cx, by, R, 0, Math.PI * 2); ctx.fillStyle = '#c8312a'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = 'rgba(20,10,10,0.6)'; ctx.fillRect(cx - R + 10, by - 8, 2 * R - 20, 14); ctx.fillRect(cx - 7, by - R + 10, 14, 2 * R - 20);
  ctx.restore();
  txt('SNOW', x0 + 110, sy + 85, 50, '#5a7ea6', { alpha: al, stroke: 0 });
  // heat leaking down into the snow (blocked once the pads are in)
  const block = clamp((kf + ka) / 1.5);
  if (st.heat) { const p = (u * 1.8) % 1; const yA = by + R + 6, yB = lerp(sy + 110, sy - padH + 4, block);
    [-110, 0, 110].forEach(dx => { const y1 = lerp(yA, yB, 0.35 + 0.65 * p); arrow(cx + dx, yA + 8, cx + dx, y1, al * st.heat * (1 - 0.6 * block) * (1 - Math.max(0, p - 0.8) * 5)); }); }
  if (st.weight) { const k = st.weight; arrow(cx, y0 + 40, cx, by - R - ft - 10, al * k); txt('WEIGHT', cx + 150, y0 + 64, 46, '#fff', { alpha: al * k, stroke: 10 }); }
  ctx.restore();
}
// ---------------- north-star overlays (ep08) ----------------
const GOLD = '#ffd23f', SKYB = '#9fd8ff', BAD = '#e8362d', GOOD = '#1f9a50';
function projV(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, ok: p.z < 1 && p.x > -1.3 && p.x < 1.3 && p.y > -1.3 && p.y < 1.3 }; }
const sp_ = (n) => projV(starPos(n));
function ring(x, y, r, col, a = 1, lw = 7) { ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = lw + 6; ctx.strokeStyle = '#0b0f1a'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
function seg(a, b, col, a_ = 1, lw = 6, dash = null) { ctx.save(); ctx.globalAlpha = a_; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.lineWidth = lw + 6; ctx.strokeStyle = 'rgba(11,15,26,0.8)'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
const DIPL = [['Alkaid', 'Mizar'], ['Mizar', 'Alioth'], ['Alioth', 'Megrez'], ['Megrez', 'Dubhe'], ['Dubhe', 'Merak'], ['Merak', 'Phecda'], ['Phecda', 'Megrez']];
function dipper(a, hiPointers = 0) { const P_ = {}; for (const l of DIPL) for (const n of l) P_[n] = P_[n] || sp_(n);
  DIPL.forEach(([m, n], i) => { const k = clamp(a * DIPL.length - i); if (k <= 0) return; const A = P_[m], Bq = P_[n]; seg(A, { x: lerp(A.x, Bq.x, k), y: lerp(A.y, Bq.y, k) }, (m === 'Dubhe' && n === 'Merak') && hiPointers ? GOLD : 'rgba(170,205,255,0.9)', 1, (m === 'Dubhe' && n === 'Merak') && hiPointers ? 9 : 5); });
  return P_; }
function battery(x, y, lvl, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#101828'; roundRect(x - 70, y - 34, 140, 68, 14); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 70, y - 14, 14, 28); ctx.fillStyle = lvl > 0.02 ? '#3ad16f' : BAD; ctx.fillRect(x - 58, y - 22, Math.max(10, 116 * lvl), 44); ctx.restore();
  txt(lvl > 0.02 ? Math.round(lvl * 100) + '%' : '0%', x, y + 72, 46, lvl > 0.02 ? '#fff' : BAD, { alpha: a, stroke: 10 }); }
function compassN(x, y, ang, a = 1) {   // little compass: needle points to screen angle `ang` (radians, 0 = up)
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.fillStyle = 'rgba(16,24,40,0.85)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.rotate(ang); ctx.fillStyle = BAD; ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8eef6'; ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(16, 0); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fill();
  ctx.restore(); }
function screenDir(from, to) { const a = projV(from), b = projV(to); return { a, b, ang: Math.atan2(b.x - a.x, -(b.y - a.y)) }; }
// ---------------- cotton-hoodie overlays (ep09) ----------------
const WATERC = '#3fa0ff';
function fabric(u, x0, y0, w, h, fill, a = 1) {   // magnified cotton: wavy fibres with air pockets between them that fill with water
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); roundRect(x0, y0, w, h, 26); ctx.clip();
  ctx.fillStyle = '#e9e2d4'; ctx.fillRect(x0, y0, w, h);
  const rows = 5, cols = 7;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = x0 + (c + 0.5 + (r % 2) * 0.5) * w / cols - w / cols * 0.25, cy = y0 + (r + 0.5) * h / rows, rr = Math.min(w / cols, h / rows) * 0.33;
    const ord = hash(r, c), k = clamp((fill - ord * 0.75) / 0.25);
    ctx.fillStyle = k > 0 ? `rgba(63,160,255,${0.35 + 0.65 * k})` : 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(cx, cy + Math.sin(u * 3 + r + c) * 2, rr * (1 - 0.1 * k), 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(11,15,26,0.35)'; ctx.stroke();
  }
  ctx.lineCap = 'round';
  for (let r = 0; r <= rows; r++) { ctx.lineWidth = 16; ctx.strokeStyle = '#a7967a'; ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const x = x0 + i / 40 * w, y = y0 + r * h / rows + Math.sin(i / 40 * 12 + r * 1.7) * 14; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#c9b99c'; ctx.stroke(); }
  ctx.restore(); ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; roundRect(x0, y0, w, h, 26); ctx.stroke(); ctx.restore();
}
function heatArrows(x, y, n, len, lw, a = 1, u = 0) {   // heat leaving a warm body to the right
  for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * lw * 1.6, ph = ((u * 1.6 + i * 0.27) % 1);
    ctx.save(); ctx.globalAlpha = a * Math.min(1, (1 - ph) * 3); ctx.lineCap = 'round'; const x1 = x + len * (0.55 + 0.45 * ph);
    ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = lw + 8; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x1, yy); ctx.stroke();
    ctx.strokeStyle = '#ff7a3c'; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#ff7a3c'; ctx.beginPath(); ctx.moveTo(x1 + lw * 1.3, yy); ctx.lineTo(x1 - lw * 0.3, yy - lw * 1.1); ctx.lineTo(x1 - lw * 0.3, yy + lw * 1.1); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function thermoIcon(x, y, lvl, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#101828'; roundRect(x - 22, y - 70, 44, 110, 22); ctx.fill(); ctx.beginPath(); ctx.arc(x, y + 50, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKYB; ctx.beginPath(); ctx.arc(x, y + 50, 24, 0, Math.PI * 2); ctx.fill(); roundRect(x - 10, y + 40 - 100 * lvl, 20, 100 * lvl + 10, 10); ctx.fill(); ctx.restore(); }
// ---------------- fox-tracks overlays (ep10) ----------------
const FOXO = '#e8762b', BLUE = '#2f6f9e';
function badge(s, x, y, r, col, sc = 1, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(5, 7, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); txt(s, x, y + r * 0.08, r * 1.15, '#fff', { scale: sc, stroke: r * 0.2, alpha: a }); }
function paw2D(x, y, s, kind, col, a = 1, rot = 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 6; drawPaw(ctx, 0, 0, s, kind, col); ctx.restore(); }
function dashShape(pts, col, a, k = 1) { ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([18, 12]); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath();
  const n = Math.max(2, Math.floor(pts.length * k)); pts.slice(0, n).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
// ---------------- snow-blindness overlays (ep11) ----------------
const UVP = '#8b3fd9';
function uvMeter(lvl, a = 1, label = null) {   // horizontal "UV ON YOUR EYES" gauge across the top
  if (a <= 0) return; const x0 = 250, x1 = 900, y = 214;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,20,40,0.55)'; roundRect(x0 - 175, y - 38, x1 - x0 + 215, 76, 38); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#2fbf5a'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#e8362d');
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(x0, y - 16, x1 - x0, 32, 16); ctx.fill();
  ctx.save(); roundRect(x0, y - 16, x1 - x0, 32, 16); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x0, y - 16, (x1 - x0) * clamp(lvl), 32); ctx.restore();
  ctx.restore(); sunIco(x0 - 120, y, 24, a); txt('UV', x0 - 62, y + 3, 40, '#fff', { alpha: a, stroke: 7 });
  if (label) chip(label, clamp(x0 + (x1 - x0) * lvl, 330, 830), y + 70, 34, lvl > 0.6 ? BAD : GOOD, '#fff', { alpha: a, rot: -0.02 });
}
function sunIco(x, y, r, a = 1, sc = 1) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sc, sc); ctx.strokeStyle = '#0b0f1a'; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + T_ * 0.6; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 1.3, Math.sin(an) * r * 1.3); ctx.lineTo(Math.cos(an) * r * 1.85, Math.sin(an) * r * 1.85); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = r * 0.25; ctx.stroke(); ctx.strokeStyle = '#0b0f1a'; }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = r * 0.22; ctx.stroke(); ctx.restore(); }
function glare(k, at = null) {   // bright wash + bloom when bare eyes face the snow
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,252,240,${0.09 * k})`; ctx.fillRect(0, 0, W, H);
  const c = at || { x: W * 0.8, y: H * 0.12 }; const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 700); g.addColorStop(0, `rgba(255,250,225,${0.5 * k})`); g.addColorStop(1, 'rgba(255,250,225,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function uvArrow(x0, y0, x1, y1, k, a = 1) {   // wavy purple UV ray drawn on from (x0,y0) to (x1,y1)
  if (k <= 0) return; const n = 40, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; const pts = [];
  for (let i = 0; i <= n * k; i++) { const s = i / n, w = Math.sin(s * L / 26 - T_ * 9) * 9; pts.push([x0 + dx * s + nx * w, y0 + dy * s + ny * w]); }
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = ctx.lineJoin = 'round'; for (const [lw, col] of [[16, '#0b0f1a'], [8, UVP]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
  if (k >= 1) { const an = Math.atan2(dy, dx); ctx.fillStyle = UVP; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(an) * 24, y1 + Math.sin(an) * 24); ctx.lineTo(x1 + Math.cos(an + 2.4) * 28, y1 + Math.sin(an + 2.4) * 28); ctx.lineTo(x1 + Math.cos(an - 2.4) * 28, y1 + Math.sin(an - 2.4) * 28); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.fill(); }
  ctx.restore(); }
function cardStrip(cx, cy, w, h, slits, a = 1, ivory = false) {   // the goggle strip: snack-box cardboard (or a carved ivory/bone pair) with slits cut in
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(8, 10, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ivory ? '#efe2c2' : '#c9934e'; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  if (!ivory) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#c8312a'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.22); ctx.restore(); }
  else { ctx.beginPath(); ctx.moveTo(-w * 0.04, h * 0.5); ctx.quadraticCurveTo(0, h * 0.05, w * 0.04, h * 0.5); ctx.fillStyle = '#d9c9a0'; ctx.fill(); }
  ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { const k = clamp(slits[i]); if (k <= 0) continue; const sx = (i ? 1 : -1) * w * 0.24; ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = h * 0.12; ctx.beginPath(); ctx.moveTo(sx - w * 0.13, 0); ctx.lineTo(sx - w * 0.13 + w * 0.26 * k, 0); ctx.stroke(); }
  ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w * 0.75, h * 0.3, -w * 0.8, h * 0.9); ctx.moveTo(w / 2, 0); ctx.quadraticCurveTo(w * 0.75, h * 0.3, w * 0.8, h * 0.9); ctx.stroke();
  ctx.restore(); }
const headP = () => projV(man.head.localToWorld(V(0, 0.29, 0.25)));
// ---------------- fire-that-won't-catch overlays (ep12) ----------------
const EMBER = '#ff8a2a';
// running stakes gauge: three matches across the top; burnt ones go black and bent
function matchBar(burnt, a = 1, flash = 0) {
  if (a <= 0) return; const x0 = 300, y = 215; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(10,15,26,0.62)'; roundRect(x0 - 150, y - 50, 630, 100, 50); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 3; i++) { const x = x0 + 30 + i * 105, b = i < burnt; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(b ? 0.5 : 0.15);
    const sc_ = i === burnt - 1 && flash > 0 ? pop(flash) : 1; ctx.scale(sc_, sc_);
    ctx.fillStyle = '#0b0f1a'; ctx.fillRect(-12, -38, 24, 84); ctx.fillStyle = b ? '#6e6a66' : '#f2dca8'; ctx.fillRect(-7, -30, 14, 72);
    ctx.beginPath(); ctx.ellipse(0, -34, 14, 18, 0, 0, Math.PI * 2); ctx.fillStyle = b ? '#1c1a19' : BAD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); }
  const left = 3 - burnt; txt(left + ' LEFT', x0 + 395, y + 4, 54, left <= 1 ? '#ff5a4f' : '#ffffff', { alpha: a, stroke: 10, scale: flash > 0 ? pop(flash) : 1 });
}
function ladder(k, a = 1) {   // stick sizes: match < KINDLING < pencil
  if (a <= 0) return; panelBg(110, 300, 860, 420, a); txt('KINDLING SIZE', W / 2, 360, 54, '#0b0f1a', { alpha: a, stroke: 0 });
  const row = (i, w, col, label, ok) => { const y = 450 + i * 92, d = k - i * 0.35; if (d < 0) return; const s = pop(d); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 - 60, y); ctx.scale(s, s);
    ctx.fillStyle = '#0b0f1a'; roundRect(-250, -w / 2 - 5, 500, w + 10, (w + 10) / 2); ctx.fill(); ctx.fillStyle = col; roundRect(-245, -w / 2, 490, w, w / 2); ctx.fill(); ctx.restore();
    txt(label, W / 2 + 300, y + 2, 40, ok ? GOOD : '#0b0f1a', { alpha: a * Math.min(1, d * 4), stroke: 0, align: 'center' }); };
  row(0, 10, '#e6cf9a', 'MATCH', false); row(1, 22, '#8c8176', '✓ THIS', true); row(2, 34, '#f2c037', 'PENCIL', false);
}
function beads(u, a = 1) {   // birch bark sheds water: drops land, bead up and roll off
  if (a <= 0) return; panelBg(130, 300, 820, 400, a);
  const x0 = 240, x1 = 840, y = 560; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f6f1e6'; roundRect(x0, y - 30, x1 - x0, 60, 26); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = '#2a2522'; for (let i = 0; i < 7; i++) ctx.fillRect(x0 + 40 + i * 80 + hash(i, 2) * 20, y - 12 + hash(i, 3) * 18, 38, 7);
  for (let i = 0; i < 5; i++) { const ph = (u * 0.8 + i / 5) % 1, x = x0 + 80 + i * 115; let yy, xx = x;
    if (ph < 0.4) yy = lerp(330, y - 44, ph / 0.4); else { yy = y - 44 - 30 * Math.sin((ph - 0.4) / 0.6 * Math.PI) ; xx = x + (ph - 0.4) * 160; }
    ctx.globalAlpha = a * (ph > 0.9 ? (1 - ph) * 10 : 1); ctx.beginPath(); ctx.arc(xx, yy, 17, 0, Math.PI * 2); ctx.fillStyle = WATERC; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(xx - 5, yy - 6, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  txt('BIRCH BARK', W / 2, 650, 50, '#0b0f1a', { alpha: a, stroke: 0 });
}
// ---------------- frozen-boots overlays (ep13) ----------------
const FROSTC = '#9fd8ff', WARMC = '#ff8a2a';
// TOES gauge (running stakes): blue = numb, orange = warm; the marker slides as the story goes
function toesBar(lvl, a = 1, label = null) {
  if (a <= 0) return; const x0 = 300, x1 = 860, y = 210; ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(10,15,26,0.66)'; roundRect(x0 - 200, y - 44, x1 - x0 + 250, 88, 44); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  const gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#5aa9ff'); gr.addColorStop(0.5, '#d9e6f2'); gr.addColorStop(1, WARMC); ctx.fillStyle = gr; roundRect(x0, y - 11, x1 - x0, 22, 11); ctx.fill();
  ctx.restore(); txt('TOES', x0 - 105, y + 3, 46, '#fff', { alpha: a, stroke: 9 });
  const mx = lerp(x0, x1, clamp(lvl)); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = lvl < 0.4 ? '#5aa9ff' : lvl > 0.7 ? WARMC : '#f2f6fb'; ctx.beginPath(); ctx.arc(mx, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
  if (label) chip(label, clamp(mx, 200, 880), y + 76, 36, lvl < 0.4 ? '#1d4f8f' : '#b5531a', '#fff', { alpha: a });
}
function drop2D(x, y, r, col, a) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); }
function flake2D(x, y, r, a, rot = 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  for (const [lw, col] of [[r * 0.5, '#0b0f1a'], [r * 0.24, FROSTC]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); } } ctx.restore(); }
// side view of a boot as a 2D shape (for the panel)
function boot2D(cx, by, s, fill, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, by); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-70, -210); ctx.lineTo(40, -210); ctx.lineTo(45, -95); ctx.quadraticCurveTo(150, -80, 175, -30); ctx.lineTo(180, 0); ctx.lineTo(-85, 0); ctx.lineTo(-80, -120); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 8 / s; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.fillStyle = '#1e1a17'; ctx.fillRect(-85, -14, 265, 14); ctx.fillStyle = '#d9c9a8'; ctx.fillRect(-74, -226, 118, 22); ctx.strokeRect(-74, -226, 118, 22); ctx.restore(); }
// why panel: 250,000 sweat glands -> all day the sweat soaks in -> overnight it freezes
function sweatPanel(u, a) {
  if (a <= 0) return; panelBg(110, 290, 860, 520, a);
  if (u < 2.6) { const s = pop(u - 0.1); txt('250,000', W / 2, 420, 140, GOLD, { alpha: a, scale: s, stroke: 26 }); txt('SWEAT GLANDS', W / 2, 545, 72, '#0b0f1a', { alpha: a, stroke: 0, scale: pop(u - 0.35) });
    txt('IN YOUR FEET', W / 2, 625, 54, '#5a6475', { alpha: a, stroke: 0, scale: pop(u - 0.6) });
    for (let i = 0; i < 6; i++) { const ph = (u * 0.9 + i / 6) % 1; drop2D(220 + i * 128, 690 + ph * 70, 13, WATERC, a * (1 - ph) * sstep(0.5, 0.9, u)); }
    return; }
  const night = sstep(5.0, 5.4, u), k = u - 2.6; const fill = night > 0.5 ? '#8fa6b8' : '#6b4630';
  boot2D(W / 2 - 40, 760, 1.55, fill, a);
  if (night < 0.5) { sunIcon(250, 380, 30, T_, a); txt('ALL DAY', 470, 380, 70, '#0b0f1a', { alpha: a, stroke: 0, scale: pop(k - 0.1) });
    for (let i = 0; i < 7; i++) { const ph = (u * 0.8 + i / 7) % 1; drop2D(W / 2 - 120 + i * 30, lerp(430, 700, ph), 12, WATERC, a * Math.min(1, (1 - ph) * 3)); } }
  else { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f6f2dc'; ctx.beginPath(); ctx.arc(250, 380, 30, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(236,241,230,1)'; ctx.beginPath(); ctx.arc(263, 370, 26, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    txt('OVERNIGHT', 500, 380, 70, '#0b0f1a', { alpha: a, stroke: 0, scale: pop(u - 5.0) });
    for (let i = 0; i < 9; i++) flake2D(W / 2 - 150 + (i % 5) * 75 + (i > 4 ? 35 : 0), 560 + (i > 4 ? 90 : 0) + Math.sin(u * 2 + i) * 6, 22, a * sstep(5.0 + i * 0.06, 5.3 + i * 0.06, u), u + i);
    if (u > 5.6) stamp('FREEZES!', W / 2 + 180, 470, 84, '#2a7fd0', u - 5.6, 0.1); }
}
// night panel: top view of the sleeping bag, boots in a bag at the foot, liners + insoles inside
function bagPlan(u, a) {
  if (a <= 0) return; panelBg(110, 280, 860, 560, a); const cx = W / 2, top = 360, bot = 790;
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(cx - 120, top + 30); ctx.quadraticCurveTo(cx, top - 40, cx + 120, top + 30); ctx.lineTo(cx + 175, top + 170); ctx.lineTo(cx + 120, bot); ctx.quadraticCurveTo(cx, bot + 30, cx - 120, bot); ctx.lineTo(cx - 175, top + 170); ctx.closePath();
  ctx.fillStyle = '#2f6f9e'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.strokeStyle = 'rgba(15,40,70,0.55)'; ctx.lineWidth = 4; for (let i = 1; i < 7; i++) { const y = top + 40 + i * 58; ctx.beginPath(); ctx.moveTo(cx - 150, y); ctx.lineTo(cx + 150, y); ctx.stroke(); }
  ctx.fillStyle = SKIN13; ctx.beginPath(); ctx.arc(cx, top + 45, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#14857f'; ctx.beginPath(); ctx.arc(cx, top + 30, 40, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.restore();
  const k1 = u - 0.3; if (k1 > 0) { const s = pop(k1); ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, bot - 95); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(230,238,246,0.85)'; roundRect(-95, -60, 190, 120, 26); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore();
    boot2D(cx - 45, bot - 50, 0.32 * s, '#6b4630', a); boot2D(cx + 25, bot - 45, 0.32 * s, '#6b4630', a);
    chip('BOOTS IN A BAG', cx + 260, bot - 95, 40, WARMC, '#fff', { alpha: a, scale: pop(k1 - 0.2), rot: 0.03 }); }
  const k2 = u - 1.6; if (k2 > 0) { const s = pop(k2); ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, top + 210); ctx.scale(s, s); ctx.fillStyle = '#d9c9a8'; ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 5;
    for (const dx of [-55, 55]) { roundRect(dx - 30, -70, 60, 140, 28); ctx.fill(); ctx.stroke(); } ctx.restore();
    chip('LINERS + INSOLES', cx - 220, top + 210, 38, '#101828', '#fff', { alpha: a, scale: pop(k2 - 0.15), rot: -0.04 }); }
  txt('SLEEPING BAG', cx, 315, 44, '#0b0f1a', { alpha: a, stroke: 0 });
}
const SKIN13 = '#eab48e';
const toesAt = (t) => t < 14.4 ? lerp(0.5, 0.3, sstep(1, 14, t)) : t < 21.5 ? lerp(0.3, 0.15, sstep(14.4, 17, t)) : lerp(0.15, 0.75, sstep(23.5, 25.5, t));
// ---- ep14 overlays: snow-crystal bonding panel, quinzhee cross-section (stick rule / bed above the door) ----
function grain(x, y, r, a, broken = false, rot = 0) {   // a snow grain: whole = rounded hexagon, broken = jagged shard
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  const n = broken ? 5 : 6; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, rr = r * (broken ? (i % 2 ? 0.55 : 1.0) : 1); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); }
  ctx.closePath(); ctx.fillStyle = '#e8f4ff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2d5b85'; ctx.stroke(); ctx.restore();
}
function crystalPanel(u, a) {   // left: just piled (broken, loose grains) -> right: an hour+ later (grains joined by necks = one solid mass)
  if (a <= 0) return; const x0 = 90, y0 = 235, w = 900, h = 450; panelBg(x0, y0, w, h, a);
  txt('JUST PILED', x0 + 225, y0 + 62, 50, '#0b0f1a', { alpha: a, stroke: 0 }); txt('1 HOUR+', x0 + 675, y0 + 62, 50, GOOD, { alpha: a, stroke: 0 });
  const G = [[-90, -40], [-10, -70], [70, -30], [-60, 40], [20, 20], [95, 60], [-110, 110], [-20, 110], [60, 130]];
  const jig = Math.sin(u * 9) * 3;
  G.forEach(([gx, gy], i) => grain(x0 + 225 + gx * 1.05 + jig * (i % 2 ? 1 : -1), y0 + 250 + gy * 0.95, 26, a, true, i * 0.7 + u * 0.3));
  const bond = sstep(1.0, 3.2, u);
  // necks between neighbouring grains on the right grow with time
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const d = Math.hypot(G[i][0] - G[j][0], G[i][1] - G[j][1]); if (d > 105) continue;
    const ax = x0 + 675 + G[i][0] * 0.82, ay = y0 + 250 + G[i][1] * 0.82, bx = x0 + 675 + G[j][0] * 0.82, by = y0 + 250 + G[j][1] * 0.82;
    ctx.lineWidth = 6 + 22 * bond; ctx.strokeStyle = '#2d5b85'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.lineWidth = 2 + 18 * bond; ctx.strokeStyle = '#e8f4ff'; ctx.stroke(); }
  ctx.restore();
  G.forEach(([gx, gy], i) => grain(x0 + 675 + gx * 0.82, y0 + 250 + gy * 0.82, 26 + 4 * bond, a, false, i * 0.5));
  arrow(x0 + 400, y0 + 250, x0 + 500, y0 + 250, a);
  txt(bond > 0.6 ? 'ONE SOLID MASS' : 'BONDING...', x0 + 675, y0 + 410, 40, bond > 0.6 ? GOOD : '#2d5b85', { alpha: a, stroke: 0 }); txt('LOOSE', x0 + 225, y0 + 410, 40, BAD, { alpha: a, stroke: 0 });
}
function qzSection(u, mode, a) {   // cross-section of the hut: 'stick' = dig until you hit a stick (wall 30 cm); 'bed' = bed above the door, warm air stays, cold sinks out
  if (a <= 0) return; const x0 = 90, y0 = 230, w = 900, h = 560; panelBg(x0, y0, w, h, a);
  const cx = x0 + w / 2, gy = y0 + h - 95, R = 330, Hh = 330, wall = 56;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#dfe9f4'; ctx.fillRect(x0 + 20, gy, w - 40, 70);
  ctx.beginPath(); ctx.ellipse(cx, gy, R, Hh, 0, Math.PI, 2 * Math.PI); ctx.fillStyle = '#f4f8fc'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, gy, R - wall, Hh - wall, 0, Math.PI, 2 * Math.PI); ctx.fillStyle = mode === 'bed' ? '#3a2a3a' : '#1c2c48'; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  // sticks through the wall
  for (const an of [0.35, 0.75, 1.2, 1.6, 2.0, 2.4, 2.8]) { const ca = Math.cos(an), sa = Math.sin(an);
    const o = [cx - ca * (R + 34), gy - sa * (Hh + 34)], i_ = [cx - ca * (R - wall - 2), gy - sa * (Hh - wall - 2)];
    ctx.lineWidth = 11; ctx.strokeStyle = '#6b4a2e'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...o); ctx.lineTo(...i_); ctx.stroke(); }
  if (mode === 'stick') {
    // the shovel scrapes outward until it touches a stick tip
    const an = 1.2, k = sstep(0.2, 1.3, u); const ca = Math.cos(an), sa = Math.sin(an);
    const tip = [cx - ca * (R - wall - 2), gy - sa * (Hh - wall - 2)], st = [cx - ca * 110, gy - sa * 110];
    const p = [lerp(st[0], tip[0], k), lerp(st[1], tip[1], k)];
    ctx.lineWidth = 9; ctx.strokeStyle = '#8a5a34'; ctx.beginPath(); ctx.moveTo(cx, gy - 30); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(p[1] - gy + 30, p[0] - cx)); ctx.fillStyle = '#d83b2c'; ctx.fillRect(-6, -26, 34, 52); ctx.lineWidth = 4; ctx.strokeStyle = '#0b0f1a'; ctx.strokeRect(-6, -26, 34, 52); ctx.restore();
    if (k > 0.98) { ring(tip[0], tip[1], 30 + 6 * Math.sin(u * 12), GOLD, 1, 7); }
    // wall thickness dimension on the right side
    const a2 = 2.4, c2 = Math.cos(a2), s2 = Math.sin(a2); const o2 = [cx - c2 * (R + 6), gy - s2 * (Hh + 6)], i2 = [cx - c2 * (R - wall - 6), gy - s2 * (Hh - wall - 6)];
    ctx.lineWidth = 6; ctx.strokeStyle = BAD; ctx.beginPath(); ctx.moveTo(...o2); ctx.lineTo(...i2); ctx.stroke();
    ctx.restore(); txt('30 cm', o2[0] + 90, o2[1] - 30, 46, BAD, { alpha: a, stroke: 10 }); txt('= 1 FOOT', o2[0] + 90, o2[1] + 18, 36, '#0b0f1a', { alpha: a, stroke: 0 });
    if (k > 0.98) stamp('STOP!', cx, gy - 140, 92, BAD, u - 1.3, -0.08);
  } else {
    // door tunnel low on the left, bed platform raised on the right, vent at the top
    ctx.fillStyle = '#1c2c48'; ctx.fillRect(cx - R - 40, gy - 85, 150, 85); ctx.fillStyle = '#f4f8fc'; ctx.fillRect(cx + 10, gy - 120, 260, 120); ctx.lineWidth = 4; ctx.strokeStyle = '#0b0f1a'; ctx.strokeRect(cx + 10, gy - 120, 260, 120);
    ctx.fillStyle = '#c8312a'; ctx.fillRect(cx + 30, gy - 150, 220, 30);
    ctx.fillStyle = '#1c2c48'; ctx.fillRect(cx - 12, gy - Hh - 4, 24, wall + 8);
    ctx.restore();
    // warm air (orange) rising and pooling in the dome, cold air (blue) sinking out of the low door
    for (let i = 0; i < 3; i++) { const ph = (u * 0.7 + i / 3) % 1; heatWave(cx + 60 + i * 70, gy - 160 - ph * 110, a * Math.sin(ph * Math.PI), WARMC); }
    for (let i = 0; i < 3; i++) { const ph = (u * 0.6 + i / 3) % 1; const x = lerp(cx - 120, cx - R - 30, ph), y = gy - 40 + 10 * Math.sin(ph * 6); ctx.save(); ctx.globalAlpha = a * Math.sin(ph * Math.PI); ctx.fillStyle = FROSTC; ctx.beginPath(); ctx.arc(x, y, 14, 0, 6.28); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0b0f1a'; ctx.stroke(); ctx.restore(); }
    txt('BED', cx + 140, gy - 60, 44, '#0b0f1a', { alpha: a, stroke: 0 }); txt('DOOR', cx - R + 30, gy + 40, 40, '#0b0f1a', { alpha: a, stroke: 0 });
    txt('WARM AIR STAYS UP', cx, y0 + 50, 46, WARMC, { alpha: a, stroke: 10 }); txt('COLD AIR OUT', cx - R + 70, gy - 125, 38, FROSTC, { alpha: a, stroke: 9 });
    if (u > 1.4) chip('BED ABOVE THE DOOR', cx, y0 + h + 50, 50, GOOD, '#fff', { scale: pop(u - 1.4), rot: -0.02 });
  }
}
function heatWave(x, y, a, col) { ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#0b0f1a'; const path = () => { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y + 40 - k * 8, xx = x + 10 * Math.sin(k * 0.9); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } };
  path(); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = col; path(); ctx.stroke(); ctx.restore(); }
OV.hook = (u) => {
  if (u < 2.4) { const p = 1 + Math.sin(u * 5) * 0.015; txt('CAVED', W / 2, 390, 150, '#ffffff', { scale: p * pop(u + 0.3), stroke: 28 }); txt('IN!', W / 2, 530, 170, BAD, { scale: p * pop(u + 0.2), stroke: 30 });
    if (u > 0.7) { const q = projV(dog.root.position.clone().add(V(0, 1.25, 0))); chip('BISCUIT', clamp(q.x, 200, 880), clamp(q.y, 680, 1180), 50, '#14857f', '#fff', { scale: pop(u - 0.7), rot: 0.05 }); } }
  else { const k = u - 2.4; chip('NEARLY DARK', W / 2, 400, 64, '#101828', GOLD, { scale: pop(k), rot: -0.03 }); }
};
OV.why = (u) => { crystalPanel(u, Math.min(1, (u - 0.3) * 5) * (1 - sstep(6.6, 6.9, u))); if (u > 0.3 && u < 3.6) chip('DUG TOO SOON', W / 2, 760, 54, BAD, '#fff', { scale: pop(u - 0.4), rot: -0.03 }); };
OV.fix = (u) => {
  if (u < 2.6) { if (u > 0.1) chip('TRY TWO', W / 2, 390, 70, GOOD, '#fff', { scale: pop(u - 0.1), rot: -0.03 }); }
  else { const k = u - 2.6; chip('FOOT-LONG STICKS', W / 2, 390, 62, '#101828', GOLD, { scale: pop(k - 0.05), rot: -0.03 }); if (k > 0.5) chip('= DEPTH GAUGES', W / 2, 480, 48, '#ffffff', '#0b0f1a', { scale: pop(k - 0.5), rot: 0.02 }); }
};
OV.gag = (u) => {
  if (u > 1.5 && u < 3.0) { const q = projV(dog.head.localToWorld(V(0, 0.45, 0))); chip('FETCH?!', clamp(q.x, 200, 880), clamp(q.y - 70, 560, 1150), 52, GOLD, '#0b0f1a', { scale: pop(u - 1.5), rot: 0.06 }); }
  if (u > 2.45) stamp('SPLAT!', W / 2, 420, 130, BAD, u - 2.45, -0.12);
};
OV.dig = (u) => {
  if (u < 2.6) chip('1 HOUR LATER', W / 2, 390, 66, '#101828', GOLD, { scale: pop(u - 0.05), rot: -0.03 });
  else if (u < 5.2) { const k = u - 2.6; qzSection(k, 'stick', Math.min(1, k * 5) * (1 - sstep(2.4, 2.6, k))); txt('HIT A STICK?', W / 2, 895, 70, '#ffffff', { scale: pop(k - 0.1), stroke: 16 }); }
  else { const k = u - 5.2; if (k > 0.9) { const q = projV(QVENT.clone()); chip('VENT HOLE', clamp(q.x - 60, 200, 880), clamp(q.y - 120, 500, 1100), 54, GOOD, '#fff', { scale: pop(k - 0.9), rot: -0.04 }); } }
};
OV.end = (u) => {
  if (u < 3.2) qzSection(u, 'bed', Math.min(1, u * 5) * (1 - sstep(3.0, 3.2, u)));
  else if (u < 5.0) { const k = u - 3.2; if (k > 0.45) { const q = projV(dog.head.localToWorld(V(0, 0.5, 0))); chip("BISCUIT'S BED NOW", clamp(q.x, 260, 820), clamp(q.y - 90, 520, 1100), 52, '#14857f', '#fff', { scale: pop(k - 0.45), rot: 0.04 }); } }
  else { const s = pop(u - 5.1); txt('WOULD YOU', W / 2, 390, 92, '#fff', { scale: s }); txt('SLEEP IN ONE?', W / 2, 505, 100, GOLD, { scale: s, stroke: 22 }); chip('TELL US BELOW', W / 2, 630, 50, '#ffffff', '#0b0f1a', { scale: pop(u - 5.4) }); }
};
const HIL = new Set(['SNOW', 'HUT', 'CAVED', 'IN,', 'DARK.', 'DUG', 'RIGHT', 'PILING', 'HOUR', 'MORE', 'FREEZE', 'SOLID', 'MASS.', 'TWO.', 'DOME,', 'FOOT-LONG', 'STICKS',
  'BISCUIT!', 'MEASURING', 'FETCH', 'STICKS.', 'LATER,', 'STICK?', 'STOP.', 'FOOT', 'THICK.', 'VENT', 'ROOF.', 'BED', 'HIGHER', 'DOOR,', 'WARM', 'AIR.', 'BISCUIT', 'BED.', 'SLEEP', 'ONE?']);


// ---------------- frame ----------------
let whipC;
window.renderAt = (t) => {
  let sc_ = SCENES.find(s => t >= s[1] && t < s[2]) || SCENES[SCENES.length - 1];
  const [name, a] = sc_; const u = t - a;
  hideAll(); ctxFade = 0; camStill = false; camShake = 1; T_ = t; S[name](u, t);
  if (sunDisc.visible) { sunDisc.position.copy(camera.position).addScaledVector(SUND, 400); sunDisc.lookAt(camera.position); }
  life(t); camLife(t); faceAnim(man, t, 0.4); dogBlink(dog, t, 1.9);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  vignette();
  if (OV[name]) OV[name](u);
  captions(t);
  const tr = TRANS[name] || 'none', f = u * 30;
  if (tr === 'flash' && f < 6) { ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - f / 6)})`; ctx.fillRect(0, 0, W, H); }
  if (tr === 'dip' && f < 8) { ctx.fillStyle = `rgba(0,0,0,${1 - f / 8})`; ctx.fillRect(0, 0, W, H); }
  if (tr === 'whip' && f < 7) {  // whip pan: the new shot slides in fast with a motion smear
    if (!whipC) { whipC = document.createElement('canvas'); whipC.width = W; whipC.height = H; }
    const wx = whipC.getContext('2d'); wx.drawImage(out, 0, 0); const off = Math.pow(1 - f / 7, 2) * W * 0.45;
    ctx.fillStyle = '#0b0f1a'; ctx.fillRect(0, 0, W, H);
    for (let k = 4; k >= 0; k--) { ctx.globalAlpha = k ? 0.22 : 1; ctx.drawImage(whipC, off + k * off * 0.18, 0); ctx.drawImage(whipC, off + k * off * 0.18 - W, 0); } ctx.globalAlpha = 1;
  }
  if (ctxFade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, ctxFade)})`; ctx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', 0.92);
};
// staging check (ep05): screen boxes of Bramble and Biscuit from their visible meshes; flags Biscuit covering Bramble, anyone off screen or filling the frame
const _bb = new THREE.Box3(), _bt = new THREE.Box3();
function screenBox(o) { _bb.makeEmpty(); o.updateMatrixWorld(true); o.traverseVisible(m => { if (!m.isMesh) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _bt.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); _bb.union(_bt); });
  // corners behind the camera (z > 1 after projection) are skipped: they used to blow the box up to "fills 389 %" in close shots (ep07)
  const r = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < 8; i++) { const q = V(i & 1 ? _bb.max.x : _bb.min.x, i & 2 ? _bb.max.y : _bb.min.y, i & 4 ? _bb.max.z : _bb.min.z).project(camera); if (q.z > 1) continue;
    const x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * H; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); } return r; }
window.staging = () => {
  const w = []; const vis = [['Bramble', man.root], ['Biscuit', dog.root]].filter(([, o]) => o.visible);
  const bx = Object.fromEntries(vis.map(([n, o]) => [n, screenBox(o)]));
  if (bx.Bramble && bx.Biscuit) { const a = bx.Bramble, b = bx.Biscuit; const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const ov = ix * iy / Math.max(1, (a[2] - a[0]) * (a[3] - a[1])); if (ov > 0.12 && camera.position.distanceTo(dog.root.position) < camera.position.distanceTo(man.root.position)) w.push(`Biscuit covers ${Math.round(ov * 100)}% of Bramble`); }
  if (man.root.visible) { const ry = man.root.rotation.y, f = V(Math.sin(ry), 0, Math.cos(ry)), c = camera.position.clone().sub(man.root.position).setY(0).normalize();
    if (f.dot(c) < -0.35) w.push(`Bramble faces away from camera (${Math.round(Math.acos(clamp(f.dot(c), -1, 1)) * 57.3)}°)`); }
  for (const [n, r] of Object.entries(bx)) { if (r[2] < 0 || r[0] > W || r[3] < 0 || r[1] > H) w.push(n + ' off screen'); else if (r[3] - r[1] > H * 0.8) w.push(`${n} fills ${Math.round((r[3] - r[1]) / H * 100)}% of the frame height`);
    // ep12 (backlog -5): a character sliced by the left/right frame edge reads as a mistake in portrait; flag when more than 25 % of the box is outside
    else if (n === 'Bramble' && r[1] < -12 && r[3] > H * 0.25) w.push(`Bramble's hat cropped (${Math.round(-r[1])} px above frame)`);
    else { const wd = Math.max(1, r[2] - r[0]), cut = (Math.max(0, -r[0]) + Math.max(0, r[2] - W)) / wd; if (cut > 0.25) w.push(`${n} cut off ${Math.round(cut * 100)}% at the frame edge`); } }
  return w;
};
window.renderThumb = () => {
  const bw_ = 1280, bh = 720; renderer.setSize(bw_, bh, false); out.width = bw_; out.height = bh; camera.aspect = bw_ / bh;
  T_ = 0.7; hideAll(); S.hook(0.7, 0.7); faceAnim(man, 1, 0);
  look(V(5.6, 1.9, 8.4), V(-0.6, 1.0, 1.6), 44);
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  const T = (s_, x, y, size, fill, sw, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s_, 0, 0); ctx.fillStyle = fill; ctx.fillText(s_, 0, 0); ctx.restore(); };
  T('CAVED', 40, 120, 130, '#ffffff', 26, -0.04); T('IN?!', 40, 265, 150, '#e8362d', 28, -0.04);
  return out.toDataURL('image/jpeg', 0.92);
};
window.renderBrand = (kind) => {
  const bw = kind === 'banner' ? 2560 : 800, bh = kind === 'banner' ? 1440 : 800;
  renderer.setSize(bw, bh, false); out.width = bw; out.height = bh; camera.aspect = bw / bh;
  hideAll(); mood('dawn', V(0, 0, 4)); world.visible = cave.visible = true; setEntrance(1); hole.material = B(0xffb35c); glow.intensity = 6; glow.position.set(0, 0.7, 5.3);
  spoilL.visible = spoilR.visible = true; spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0); vent.visible = true;
  man.root.visible = true; dog.root.visible = true;
  if (kind === 'avatar') {
    mood('day', V(0, 0, 8)); cave.visible = false; glow.intensity = 0;
    placeMan(-0.1, 8.0, 0.18, 0.0); pose(man, { aR: 0.05, aL: -0.3, aLz: -2.3, hy: 0.15, hx: -0.08 });
    stump.visible = true; stump.position.set(0.85, 0, 8.45);
    dog.root.position.set(0.85, 0.85, 8.45); dog.root.rotation.y = -0.35; dog.head.rotation.set(-0.2, 0.2, 0.15);
    look(V(0.45, 1.6, 11.6), V(0.3, 1.85, 8.2), 37);
  } else {
    placeMan(-3.0, 6.2, 0.35, 0.05); man.root.scale.setScalar(1.25); pose(man, { aL: 0.05, aR: -0.3, aRz: 2.3, hy: 0.2 });
    dog.root.position.set(-1.8, 0, 6.9); dog.root.rotation.y = 0.3; dog.root.scale.setScalar(1.35); dog.head.rotation.set(-0.15, -0.2, 0.1); dog.tail.rotation.x = -0.8;
    moose.root.visible = true; moose.root.position.set(6.4, groundH(6.4, 2.5), 2.5); moose.root.rotation.y = -1.25; moose.root.scale.setScalar(0.95); mooseWalk(moose, 0.6, 0.25); moose.head.rotation.set(0.2, -0.25, 0);
    look(V(0.2, 2.4, 20.5), V(0.2, 1.75, 4.2), 30);
  }
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  if (kind === 'banner') {
    const T = (s, x, y, size, fill, sw) => { ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore(); };
    T('BRAMBLE', 1430, 640, 150, '#ffffff', 26); T('OUTDOORS', 1430, 775, 120, '#ffb347', 22);
    ctx.save(); ctx.font = `46px ${FONT}`; const tag = 'REAL SURVIVAL SKILLS  •  NEW ADVENTURES'; const tw = ctx.measureText(tag).width + 60;
    ctx.fillStyle = '#c8312a'; roundRect(1430 - tw / 2, 860, tw, 62, 18); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, 1430, 893); ctx.restore();
  }
  return out.toDataURL('image/png');
};
const ff = new FontFace('Luckiest Guy', 'url(./node_modules/@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2)');
ff.load().then(f => { document.fonts.add(f); window.READY = true; });
