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
  ['hook', 0, 5.6], ['q1', 5.6, 12.9], ['a1', 12.9, 19.3], ['q2', 19.3, 23.8], ['a2', 23.8, 31.85],
  ['q3', 31.85, 36.5], ['a3', 36.5, 47.9], ['bright', 47.9, 53.0], ['end', 53.0, 59.0]];
const VO = {
  hook: [0.2, 5.37, "Bramble and Biscuit are lost, and the sun is going down. Three choices. Would you survive?"],
  b_way: [5.7, 2.6, "The trail's this way, Biscuit. I'm sure of it!"],
  q1: [8.4, 3.49, "Choice one. Hurry on to find the trail, or stop right here?"],
  a1: [13.0, 6.15, "Stop. Forest rangers say panic is your greatest enemy. So: Stop. Think. Observe. Plan."],
  q2: [19.4, 3.32, "Choice two. It's getting dark. Keep searching, or stay put?"],
  a2: [23.9, 7.82, "Stay put, especially at nightfall. Rescuers say if you keep moving, they may have to search the same ground two or three times."],
  q3: [31.95, 3.53, "Choice three. How do you call for help? Shout, or blow a whistle?"],
  a3: [36.6, 6.44, "The whistle. It carries much further than your voice, for far less effort. Three quick blasts means you need help."],
  b_three: [45.6, 2.06, "Three blasts. Good boy, Biscuit!"],
  a3b: [48.0, 4.79, "Anything done three times is a call for help. And hang something bright in the trees."],
  end: [53.1, 5.18, "Before any hike, tell someone where you're going and when you'll be back. How many did you get right?"],
};
// transition into each scene: flash | whip | dip | none
const TRANS = { q1: 'whip', a1: 'flash', q2: 'whip', a2: 'flash', q3: 'dip', a3: 'flash', bright: 'whip', end: 'dip' };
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
const flames = [[0xff7a1a, 0.2, 0.6, 0, 0], [0xffb02e, 0.14, 0.45, 0.08, 0.05], [0xffe07a, 0.08, 0.3, -0.06, -0.03]].map(([c, r, h, x, z]) => { const m = mesh(new THREE.ConeGeometry(r, h, 6), B(c), x, 0.15 + h / 2, z, false); fire.add(m); m.h0 = h; return m; });
const mugO = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), M(0x14857f), 0, -0.44, 0.12, false); man.armR.fore.add(mugO);
// slabs for the ice-strength chart
const slabClear = mesh(new THREE.BoxGeometry(1.6, 1, 1.4), new THREE.MeshPhongMaterial({ color: 0x7fc0e6, transparent: true, opacity: 0.78, shininess: 90, specular: 0x99aabb, flatShading: true }), 0, 0, 0); scene.add(slabClear);
const slabWhite = mesh(jitter(new THREE.BoxGeometry(1.6, 1, 1.4, 3, 2, 2), 0.02, false), M(0xe9eff5), 0, 0, 0); scene.add(slabWhite);
const water = mesh(new THREE.BoxGeometry(9, 0.5, 3.2), new THREE.MeshPhongMaterial({ color: 0x1f4a66, shininess: 60, flatShading: true }), 0, -0.25, 0); scene.add(water);
function hideExtra() {
  lake.visible = auger.visible = fire.visible = slabClear.visible = slabWhite.visible = water.visible = false; leash.forEach(l => l.visible = false);
  mugO.visible = false; collar.visible = true; camp.visible = pot.visible = bowl.visible = bottle.visible = pour.visible = snowball.visible = false;
  forest.visible = mapM.visible = cloth.visible = whistle.visible = false; torches.forEach(g => g.visible = false); if (typeof headlamp === 'function') headlamp(0);
  plinth.visible = waterSlab.visible = false; slices.forEach(m => m.visible = false); pot.scale.setScalar(1); snowball.scale.setScalar(1); man.root.scale.setScalar(1); dog.root.scale.setScalar(1); man.walkAmt = 0.15; inMan.walkAmt = 0.15; dog.root.position.y = 0;
}
// face rig: blinks, talking mouth when Bramble speaks, hat-bobble follow-through
const TALK = Object.entries(VO).filter(([k]) => k.startsWith('b_')).map(([, v]) => [v[0], v[0] + v[1]]);
function faceAnim(p, t, off) {
  const ph = (t + off) % 3.7; const bl = ph < 0.07 ? 1 - ph / 0.07 * 0.85 : ph < 0.15 ? 0.15 + (ph - 0.07) / 0.08 * 0.85 : 1;
  p.eyes.forEach(e => e.scale.y = Math.max(0.12, bl));
  const talk = TALK.some(([a, b]) => t >= a && t < b);
  const open = talk ? Math.abs(Math.sin(t * 15)) * (0.55 + 0.45 * Math.sin(t * 4.3)) : 0;
  p.mouth.scale.set(talk ? 0.8 : 1, 1 + open * 2.6, 1);
  p.brows.forEach(b => b.position.y = 0.36 + (talk ? 0.012 + 0.012 * Math.sin(t * 3.1) : 0));
  const a = p.walkAmt || 0; p.bob.position.set(Math.sin(t * 6.5) * 0.03 * a, 0.68 + Math.abs(Math.sin(t * 6.5)) * 0.035 * a, Math.cos(t * 6.5) * 0.02 * a);
}
function dogBlink(d, t, off) { const ph = (t + off) % 4.3; const k = ph < 0.12 ? 0.15 : 1; d.eyes.forEach(e => e.scale.y = k); }

// ---------------- scenes ----------------
const S = {};
const R0 = V(2.2, 0, 13.6), R0i = V(1.6, 0, 10.4), R1 = V(-1.4, 0, 1.2), DSTOP = V(-3.6, 0, -3.6), BSTOP = V(-4.5, 0, -5.3);
const ROUTE = R1.clone().sub(R0i).normalize(), ROUTE2 = DSTOP.clone().sub(R1).normalize();
function lakeBase(md, focus) { mood(md, focus); lake.visible = true; drillHole.position.set(R0i.x + 0.5, 0.016, R0i.z - 0.4); slush.position.copy(drillHole.position); }
function walker(p, u, speed, phase = 5.6, carry = 0) {
  const ph = u * phase; p.walkAmt = 1;
  pose(p, { lL: Math.sin(ph) * 0.5 * speed, lR: -Math.sin(ph) * 0.5 * speed, aL: -0.55 - carry, aR: Math.sin(ph) * 0.4 * speed, lean: 0.12, hx: -0.05 });
  return Math.abs(Math.sin(ph)) * 0.05 * speed;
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
function fireFx(t, u, on = 1, capped = false) {
  fire.visible = true; fire.position.copy(F); const fl = 1 + Math.sin(t * 21) * 0.15 + Math.sin(t * 33) * 0.1;
  flames.forEach((f, i) => { const sy = Math.max(0.01, on * fl * (1 + i * 0.1 * Math.sin(t * 17 + i))); f.scale.set(on * (capped ? 1.4 : 1), capped ? Math.min(sy, 0.55) : sy, on * (capped ? 1.4 : 1)); f.position.y = 0.15 + f.h0 * f.scale.y / 2; f.rotation.y = t * (i + 1); });
  glow.intensity = 7 * fl * on; glow.position.set(F.x, 0.8, F.z);
  puffs.forEach((c, j) => { const s = (t * 0.3 + j / puffs.length) % 1; c.visible = on > 0.5; c.material.opacity = 0.22 * (1 - s); c.position.set(F.x + Math.sin(j * 2 + t) * 0.25 * s, 0.9 + s * 2.6, F.z - s * 0.5); c.scale.setScalar(0.8 + s * 3); });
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

S.hook = (u, t) => {
  forestBase('sunset', P);
  man.root.visible = true; const k = ease(u / 5.6);
  man.root.position.set(P.x, -0.06, P.z); man.root.rotation.y = 0.25 + Math.sin(u * 1.2) * 0.35;
  stand(man, { hy: lookAround(u + 0.6) , hx: -0.12, aR: -0.35, eR: -1.7, aRz: -0.35, lean: 0.03 });  // scratching his head
  reach(man, 'R', hl(man, V(0.12, 0.42, 0.05)));
  dog.root.visible = true; dogReset(dog); const dp = P.clone().add(V(1.0, 0, 0.55)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = -0.6; sitDog(dog);
  dog.head.rotation.set(-0.15, Math.sin(u * 1.3 + 1) * 0.6, Math.sin(u * 2.1) * 0.2); dogFace(dog, 0, -0.4); dog.tail.rotation.z = Math.sin(t * 2) * 0.1;
  look(P.clone().add(V(lerp(0.9, 0.6, k), lerp(1.55, 1.6, k), lerp(7.6, 6.9, k))), P.clone().add(V(0.35, 1.45, 0)), 41);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 1)), { wind: 0.2, fall: 0.35, n: 350, box: 12, h: 8 });
};
S.q1 = (u, t) => {
  forestBase('sunset', P);
  man.root.visible = true; dog.root.visible = true; dogReset(dog);
  // confident: points off into the trees, starts marching... then freezes when the question lands
  const go = sstep(0.4, 2.2, u) * (1 - sstep(2.6, 3.0, u)); const dist = ease(clamp((u - 0.8) / 2.0)) * 1.1;
  const dir = V(0.5, 0, -0.86); const mp = P.clone().add(dir.clone().multiplyScalar(dist)); man.root.position.set(mp.x, -0.06, mp.z); man.root.rotation.y = Math.atan2(dir.x, dir.z) + Math.PI * (1 - sstep(0.0, 0.6, u)) * 0.0;
  const walking = u > 0.8 && u < 2.8;
  if (walking) { const b = walker(man, u, 1.0); man.root.position.y += b; man.armR.rotation.set(-1.4, 0, -0.1); man.armR.fore.rotation.set(-0.1, 0, 0); }
  else { const turn = sstep(3.0, 3.6, u); man.root.rotation.y = Math.atan2(dir.x, dir.z) + turn * 2.6; stand(man, { aR: -1.4 * (1 - turn), eR: -0.1, hx: -0.05, hy: turn * 0.25 }); }
  const dp = P.clone().add(V(0.9, 0, 0.5)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = 2.6; sitDog(dog);  // Biscuit stays put, facing the other way
  dog.head.rotation.set(-0.1, Math.sin(u * 0.9) * 0.4 - 0.3, 0.25); dogFace(dog, 0, 0.6); dog.tail.rotation.z = Math.sin(t * 4) * 0.25;
  const k = ease(u / 7.3);
  look(P.clone().add(V(lerp(-0.4, -0.1, k), lerp(1.6, 1.7, k), lerp(6.8, 7.4, k))), P.clone().add(V(0.35, 1.4, -0.4)), 41);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 1)), { wind: 0.2, fall: 0.35, n: 350, box: 12, h: 8 });
};
S.a1 = (u, t) => {
  forestBase('dusk', P);
  man.root.visible = true; dog.root.visible = true; dogReset(dog);
  // sits on the log, slow breath, map out, looks around (observe), then points with a plan
  const sit = ease(clamp(u / 0.8)); const SP = LOGP.clone().add(V(-0.05, 0, 0.42));
  man.root.position.set(SP.x, lerp(-0.06, -0.42, sit), SP.z); man.root.rotation.y = -0.35 + 0.15;
  const mapOn = sstep(2.6, 3.0, u), obs = sstep(4.9, 5.2, u), plan = sstep(5.6, 5.9, u);
  pose(man, { lL: -1.45 * sit, lR: -1.4 * sit, kL: 1.45 * sit, kR: 1.5 * sit, lean: 0.1 + 0.15 * mapOn * (1 - obs), hx: 0.08 + 0.35 * mapOn * (1 - obs) - 0.05 * obs, hy: obs * (1 - plan) * Math.sin((u - 4.9) * 3) * 0.6 });
  breath(man, t, 1.6);
  mapM.visible = mapOn > 0.01;
  if (mapOn > 0.01) { const c = rl(man, V(0, 1.3, 0.55)); mapM.position.copy(c); mapM.rotation.set(0, man.root.rotation.y, 0); mapM.rotateX(0.75); mapM.scale.setScalar(mapOn);
    reach(man, 'L', c.clone().add(V(-0.2, 0, 0).applyAxisAngle(_up, man.root.rotation.y))); if (plan < 0.5) reach(man, 'R', c.clone().add(V(0.2, 0, 0).applyAxisAngle(_up, man.root.rotation.y))); }
  else { man.armL.rotation.set(-0.5, 0, 0.1); man.armR.rotation.set(-0.5, 0, -0.1); man.armL.fore.rotation.set(-0.8, 0, 0); man.armR.fore.rotation.set(-0.8, 0, 0); }
  if (plan >= 0.5) { man.armR.rotation.set(-1.45, 0, -0.25); man.armR.fore.rotation.set(-0.1, 0, 0); }
  const dp = SP.clone().add(V(0.95, 0, 0.3)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = -0.5; sitDog(dog);
  dog.head.rotation.set(-0.2, -0.4, 0.2 * Math.sin(u * 1.4)); dogFace(dog, 0.25 + 0.15 * Math.sin(t * 9), 0.3); dog.tail.rotation.z = Math.sin(t * 6) * 0.3;
  const k = ease(u / 6.4);
  look(SP.clone().add(V(lerp(-0.9, -0.6, k), lerp(1.45, 1.4, k), lerp(6.4, 5.7, k))), SP.clone().add(V(0.25, 1.2, 0)), 41);
  snowPts.visible = true; updateSnow(t, SP.clone().add(V(0, 2, 1)), { wind: 0.2, fall: 0.35, n: 300, box: 12, h: 8 });
};
S.q2 = (u, t) => {
  forestBase('blue', P);
  man.root.visible = true; dog.root.visible = true; dogReset(dog);
  man.root.position.set(P.x - 0.3, -0.06, P.z); man.root.rotation.y = 0.3 + Math.sin(u * 0.9) * 0.9;
  stand(man, { aR: -2.3, eR: -1.6, aRz: -0.5, hx: -0.12, hy: Math.sin(u * 2.0) * 0.3, lean: -0.03 });   // hand shading eyes, peering into the gloom
  breath(man, t, 2.0);
  const dp = P.clone().add(V(0.7, 0, 0.7)); dog.root.position.set(dp.x, 0, dp.z); dog.root.rotation.y = -0.4 + Math.sin(u * 0.9) * 0.5;
  dog.head.rotation.set(0.1, Math.sin(u * 1.7) * 0.5, 0); dogFace(dog, 0, -0.6); dog.tail.rotation.set(0.3, 0, 0);
  const k = ease(u / 4.5);
  look(P.clone().add(V(lerp(-0.6, -0.3, k), lerp(1.5, 1.6, k), lerp(7.2, 6.5, k))), P.clone().add(V(0.0, 1.45, 0.2)), 41);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 1)), { wind: 0.5, fall: 0.55, n: 600, box: 12, h: 8 });
};
S.a2 = (u, t) => {
  forestBase('blue', BIG);
  man.root.visible = true; dog.root.visible = true; dogReset(dog);
  // settles down against the big pine; Biscuit curls up against him
  const SP = BIG.clone().add(V(0.25, 0, 0.62)); const sit = ease(clamp(u / 1.0));
  man.root.position.set(SP.x, lerp(-0.06, -0.5, sit), SP.z); man.root.rotation.y = 0.45;
  pose(man, { lL: -1.45 * sit, lR: -1.35 * sit, kL: 1.3 * sit, kR: 1.5 * sit, lean: -0.08 * sit, aL: -0.45, eL: -1.0, aR: -0.55, eR: -1.1, aRz: -0.2, hx: 0.05, hy: 0.25 * Math.sin(u * 0.7) });
  breath(man, t, 2.1); headlamp(sstep(4.5, 5.0, u));
  const dp = SP.clone().add(V(0.72, 0, 0.18)); dog.root.position.set(dp.x, -0.18 * sstep(1.2, 2.0, u), dp.z); dog.root.rotation.y = 0.45 - 1.4;
  if (u > 1.4) lieDog(dog); dog.head.rotation.set(0.25, -0.3, 0.1); dogFace(dog, 0, -0.2); dog.tail.rotation.set(0.9, 0.6, 0);
  const k = ease(u / 8.0);
  look(SP.clone().add(V(lerp(0.7, 1.0, k), lerp(1.45, 1.4, k), lerp(6.4, 5.8, k))), SP.clone().add(V(0.4, 1.3, 0)), 41);
  snowPts.visible = true; updateSnow(t, SP.clone().add(V(0, 2, 1)), { wind: 0.4, fall: 0.5, n: 600, box: 12, h: 8 });
};
S.q3 = (u, t) => {
  forestBase('moon', P);
  man.root.visible = true; dog.root.visible = true; dogReset(dog); headlamp(1);
  man.root.position.set(P.x, -0.06, P.z); man.root.rotation.y = 0.15 + Math.sin(u * 0.8) * 0.4;
  stand(man, { hx: -0.15, hy: Math.sin(u * 1.1) * 0.25 });
  reach(man, 'L', hl(man, V(-0.14, 0.1, 0.3))); reach(man, 'R', hl(man, V(0.14, 0.1, 0.3)));   // hands cupped round his mouth, about to shout
  const dp = P.clone().add(V(0.95, 0, 0.45)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = -0.5; sitDog(dog);
  dog.head.rotation.set(-0.3, 0.4, 0.25); dogFace(dog, 0, 0.8); dog.tail.rotation.z = Math.sin(t * 3) * 0.2;
  const k = ease(u / 4.65);
  look(P.clone().add(V(lerp(0.4, 0.3, k), lerp(1.55, 1.65, k), lerp(7.2, 6.2, k))), P.clone().add(V(0.3, 1.5, 0)), 41);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 1)), { wind: 0.3, fall: 0.45, n: 500, box: 12, h: 8 });
};
const BLAST = [6.7, 7.1, 7.5];               // three quick blasts (seconds into a3)
const blowing = (u) => BLAST.some(b => u > b && u < b + 0.28);
S.a3 = (u, t) => {
  forestBase('moon', P);
  man.root.visible = true; dog.root.visible = true; dogReset(dog); headlamp(1);
  man.root.position.set(P.x, -0.06, P.z); man.root.rotation.y = 0.2;
  const up = sstep(0.2, 0.7, u) * (1 - sstep(8.2, 8.7, u)); const puff = blowing(u) ? 1 : 0;
  stand(man, { hx: -0.08 - puff * 0.06, hy: 0.0, lean: -puff * 0.04, aL: -0.15, eL: -0.5 });
  whistle.visible = true; const mouthP = hl(man, V(0.0, 0.1, 0.42)); const low = rl(man, V(0.3, 1.0, 0.3)); reach(man, 'R', low.lerp(mouthP, up));
  if (u > 8.8) { man.armL.rotation.set(-0.7, 0, 0.5); man.armL.fore.rotation.set(-0.6, 0, 0); }
  // Biscuit howls along after the blasts: head up, jaw open, three pulses
  const dp = P.clone().add(V(1.0, 0, 0.5)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = -0.45; sitDog(dog);
  const how = sstep(7.75, 8.1, u) * (1 - sstep(9.0, 9.3, u)); const pulse = how * (0.55 + 0.45 * Math.abs(Math.sin((u - 7.8) * Math.PI * 2.7)));
  dog.head.rotation.set(-0.15 - 0.85 * how, 0.3 * (1 - how), 0.2 * (1 - how)); dogFace(dog, pulse, how > 0.1 ? -0.5 : 0.7); dog.tail.rotation.z = Math.sin(t * (u > 9.2 ? 12 : 3)) * (u > 9.2 ? 0.5 : 0.2);
  const k = ease(u / 11.4);
  const cam = u < 6.3 ? P.clone().add(V(lerp(0.1, 0.0, k), lerp(1.65, 1.7, k), lerp(5.6, 5.0, k))) : P.clone().add(V(0.75, 1.5, 6.8));
  look(cam, P.clone().add(V(u < 6.3 ? 0.15 : 0.5, u < 6.3 ? 1.75 : 1.45, 0)), 41);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 1)), { wind: 0.3, fall: 0.45, n: 500, box: 12, h: 8 });
};
S.bright = (u, t) => {
  forestBase('moon', BIG);
  man.root.visible = true; dog.root.visible = true; dogReset(dog); headlamp(1);
  const SP = BIG.clone().add(V(1.65, 0, 0.95)); man.root.position.set(SP.x, -0.06, SP.z); man.root.rotation.y = -0.45;
  const BR = BIG.clone().add(V(1.0, 2.15, 0.45));   // tip of the low branch
  const tie = sstep(0.4, 1.6, u), done = sstep(2.4, 3.0, u);
  stand(man, { hx: -0.3 * (1 - done), lean: -0.03, hy: 0.35 * (1 - done) });
  cloth.visible = true;
  if (u < 2.4) { reach(man, 'L', rl(man, V(-0.35, 1.0, 0.35)).lerp(BR.clone().add(V(0.05, -0.12, 0.12)), tie)); cloth.position.copy(handPos(man, 'L')); }
  else { reach(man, 'L', BR.clone().add(V(0.05, -0.12, 0.12)).lerp(rl(man, V(-0.35, 0.95, 0.3)), done)); cloth.position.copy(BR).add(V(0, -0.06, 0.1)); }
  cloth.rotation.set(Math.sin(t * 3) * 0.12, 0.3, Math.sin(t * 2.3) * 0.08);
  man.armR.rotation.set(-0.2, 0, -0.12);
  const dp = SP.clone().add(V(0.85, 0, 0.45)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = -0.9; sitDog(dog);
  dog.head.rotation.set(-0.45, -0.2, 0.15 * Math.sin(u * 2)); dogFace(dog, 0.2, 0.7); dog.tail.rotation.z = Math.sin(t * 9) * 0.4;
  const k = ease(u / 5.1);
  look(SP.clone().add(V(lerp(0.2, 0.0, k), lerp(1.6, 1.55, k), lerp(7.2, 6.6, k))), SP.clone().add(V(-0.5, 1.6, 0)), 42);
  snowPts.visible = true; updateSnow(t, SP.clone().add(V(0, 2, 1)), { wind: 0.3, fall: 0.45, n: 500, box: 12, h: 8 });
};
S.end = (u, t) => {
  forestBase('moon', BIG);
  man.root.visible = true; dog.root.visible = true; dogReset(dog); headlamp(1);
  const SP = BIG.clone().add(V(0.25, 0, 0.62)); man.root.position.set(SP.x, -0.5, SP.z); man.root.rotation.y = 0.45;
  const wave = sstep(1.0, 1.4, u) * (1 - sstep(3.4, 3.8, u));
  pose(man, { lL: -1.45, lR: -1.35, kL: 1.3, kR: 1.5, lean: -0.08, aL: -0.45, eL: -1.0, aR: lerp(-0.55, -2.7, wave), eR: lerp(-1.1, -0.3, wave), aRz: lerp(-0.2, -0.35 + Math.sin(u * 9) * 0.25 * wave, wave), hx: -0.1, hy: 0.3 });
  cloth.visible = true; cloth.position.copy(BIG).add(V(1.0, 2.09, 0.55)); cloth.rotation.set(Math.sin(t * 3) * 0.12, 0.3, Math.sin(t * 2.3) * 0.08);
  const dp = SP.clone().add(V(0.72, 0, 0.18)); dog.root.position.set(dp.x, -0.12, dp.z); dog.root.rotation.y = 0.2; sitDog(dog);
  dog.head.rotation.set(-0.2, 0.25, 0); dogFace(dog, 0.3 + 0.2 * Math.sin(t * 10), 0.9); dog.tail.rotation.z = Math.sin(t * 13) * 0.55;
  // searchers' torches sweep in through the trees, homing on the whistle
  torches.forEach((g, i) => { g.visible = true; const a = (i ? 0.75 : -0.55) + Math.sin(t * 0.9 + i * 2) * 0.12, r = lerp(13, 9, ease(u / 6));
    g.position.set(SP.x + Math.sin(a) * r, 1.3, SP.z - Math.cos(a) * r); g.lookAt(SP.x, 0.7 + Math.sin(t * 1.7 + i) * 0.3, SP.z); });
  const a = lerp(0.35, 0.15, ease(u / 6));
  look(V(SP.x + 0.4 + Math.sin(a) * 6.6, 1.6, SP.z + Math.cos(a) * 6.6), SP.clone().add(V(0.4, 1.45, -0.6)), 42);
  if (u > 5.5) ctxFade = (u - 5.5) / 0.5;
  snowPts.visible = true; updateSnow(t, SP.clone().add(V(0, 2, 1)), { wind: 0.3, fall: 0.4, n: 450, box: 12, h: 8 });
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
const HIL = new Set(['LOST,', 'SUN', 'DOWN.', 'THREE', 'CHOICES.', 'SURVIVE?', 'STOP', 'STOP.', 'PANIC', 'GREATEST', 'ENEMY.', 'THINK.', 'OBSERVE.', 'PLAN.', 'STAY', 'PUT,', 'PUT?', 'NIGHTFALL.', 'MOVING,',
  'SAME', 'GROUND', 'TWO', 'TIMES.', 'WHISTLE.', 'WHISTLE?', 'FURTHER', 'LESS', 'EFFORT.', 'QUICK', 'BLASTS', 'HELP.', 'BRIGHT', 'TELL', 'SOMEONE', 'BACK.', 'RIGHT?', 'BISCUIT,', 'BISCUIT!', 'BISCUIT']);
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
OV.hook = (u) => {
  const p = 1 + Math.sin(u * 5) * 0.015;
  chip('WOULD YOU SURVIVE?', W / 2, 225, 54, '#101828', '#ffd23f', { scale: pop(u), rot: -0.03 });
  txt('LOST AT', W / 2, 360, 120, '#ffffff', { scale: p });
  txt('SUNSET', W / 2, 495, 150, '#ff9a5a', { scale: p, stroke: 28 });
  if (u > 0.5) { const [x, y] = proj(dog.root.position.clone().add(V(0, 1.2, 0))); chip('BISCUIT', clamp(x, 200, 880), clamp(y, 660, 1200), 52, '#14857f', '#fff', { scale: pop(u - 0.5), rot: -0.05 }); }
  if (u > 1.0 && u < 3.4) { const [x, y] = proj(man.root.position.clone().add(V(0, 2.4, 0))); chip('BRAMBLE', clamp(x, 200, 880), clamp(y, 640, 1200), 46, '#c8312a', '#fff', { scale: pop(u - 1.0), rot: 0.04 }); }
  if (u > 3.4) { const k = clamp((u - 3.4) / 2); ctx.save(); ctx.fillStyle = `rgba(255,150,80,${0.0})`; ctx.restore(); chip('3 CHOICES', W / 2, 630, 50, '#ffd23f', '#0b0f1a', { scale: pop(u - 3.4), rot: 0.03 }); }
  pips(0, -1, Math.min(1, u / 0.4));
};
OV.q1 = (u) => {
  if (u > 0.3 && u < 2.7) chip('"I\'M SURE OF IT!"', W / 2, 300, 54, '#ffc58a', '#0b0f1a', { scale: pop(u - 0.3), rot: -0.04 });
  ask(u, 2.8, 'HURRY ON', 'STOP', 1); countdown(u, 6.3, 1.0); pips(0, 0);
};
OV.a1 = (u) => {
  reveal(u, 'HURRY ON', 'STOP', 'B');
  if (u > 1.4 && u < 3.9) { stamp('PANIC = #1 ENEMY', W / 2, 300, 60, '#d7261e', u - 1.4, -0.04); chip('U.S. FOREST SERVICE', W / 2, 410, 38, '#101828', '#fff', { scale: pop(u - 1.8) }); }
  const W4 = [['S', 'STOP', 4.0], ['T', 'THINK', 4.55], ['O', 'OBSERVE', 5.1], ['P', 'PLAN', 5.6]];
  W4.forEach(([l, w, t0], i) => { if (u > t0) { const y = 250 + i * 112; chip(l, 150, y, 66, '#ffd23f', '#0b0f1a', { scale: pop(u - t0) }); txt(w, 215, y + 4, 66, '#ffffff', { align: 'left', scale: pop(u - t0) }); } });
  pips(u > 0.3 ? 1 : 0, 0);
};
OV.q2 = (u) => { ask(u, 0.15, 'KEEP\nSEARCHING', 'STAY PUT', 2); countdown(u, 3.5, 1.0); pips(1, 1); };
// top-down search map: stay put (one sweep finds you) vs keep moving (they sweep again and again)
function searchMap(u, a0) {
  const a = u - a0; if (a < 0) return; const al = Math.min(1, a / 0.3);
  const panel = (cx, title, moving) => {
    const x0 = cx - 230, y0 = 480, w = 460, h = 400; ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(232,238,228,0.93)'; roundRect(x0, y0, w, h, 30); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
    // trees
    for (let i = 0; i < 14; i++) { const tx = x0 + 40 + hash(i, cx) * (w - 80), ty = y0 + 90 + hash(cx, i) * (h - 130); ctx.fillStyle = '#3d7a52'; ctx.beginPath(); ctx.moveTo(tx, ty - 16); ctx.lineTo(tx + 12, ty + 10); ctx.lineTo(tx - 12, ty + 10); ctx.closePath(); ctx.fill(); }
    const cxp = cx, cyp = y0 + 225; let px = cxp, py = cyp;
    if (moving) { // wandering dotted path
      const k = clamp((a - 0.4) / 4.0); ctx.setLineDash([10, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#c8312a'; ctx.beginPath(); ctx.moveTo(cxp, cyp);
      for (let s = 0; s <= k; s += 0.02) { px = cxp + Math.sin(s * 9) * 60 + s * 150; py = cyp - Math.cos(s * 6) * 50 - s * 120 + 40 * s * s; ctx.lineTo(px, py); } ctx.stroke(); ctx.setLineDash([]); }
    // search sweeps
    const sweeps = moving ? 3 : 1;
    for (let i = 0; i < sweeps; i++) { const st = 0.6 + i * 1.6, sk = clamp((a - st) / 1.1); if (sk <= 0) continue; const rr = 60 + 55 * i + sk * 30;
      const sx = moving ? lerp(cxp, px, i / 2) : cxp, sy = moving ? lerp(cyp, py, i / 2) : cyp;
      ctx.beginPath(); ctx.arc(sx, sy, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sk); ctx.lineWidth = 7; ctx.strokeStyle = '#2f7fc1'; ctx.stroke();
      if (moving && sk >= 1) { ctx.font = `40px ${FONT}`; ctx.fillStyle = '#2f7fc1'; ctx.textAlign = 'center'; ctx.fillText('×' + (i + 1), sx + rr * 0.75, sy - rr * 0.75); } }
    ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.fillStyle = '#c8312a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
    ctx.restore(); txt(title, cx, y0 + 42, 46, moving ? '#ff5a4f' : '#7dff9b', { alpha: al, stroke: 10 });
    if (!moving && a > 2.0) txt('FOUND ✓', cx, y0 + h - 40, 50, '#1f9a50', { scale: pop(a - 2.0), stroke: 10 });
    if (moving && a > 5.0) txt('SEARCH AGAIN…', cx, y0 + h - 40, 46, '#ff5a4f', { scale: pop(a - 5.0), stroke: 10 });
  };
  panel(285, 'STAY PUT', false); panel(795, 'KEEP MOVING', true);
}
OV.a2 = (u) => {
  reveal(u, 'KEEP\nSEARCHING', 'STAY PUT', 'B');
  if (u > 1.5 && u < 3.6) chip('ESPECIALLY AT NIGHTFALL', W / 2, 300, 50, '#2f6f9e', '#fff', { scale: pop(u - 1.5), rot: -0.02 });
  if (u > 3.4) chip('WHAT RESCUERS SAY', W / 2, 420, 44, '#101828', '#ffd23f', { scale: pop(u - 3.4) });
  searchMap(u, 3.3); pips(u > 0.3 ? 2 : 1, 1);
};
OV.q3 = (u) => {
  ask(u, 1.2, 'SHOUT', 'WHISTLE', 3); countdown(u, 3.65, 1.0); pips(2, 2);
  if (u < 1.3) { const [x, y] = proj(man.root.position.clone().add(V(0.5, 2.2, 0))); chip('"HELLOOO?"', clamp(x + 60, 220, 860), clamp(y, 280, 1000), 50, '#ffc58a', '#0b0f1a', { scale: pop(u - 0.2), rot: 0.05 }); }
};
function rings(x, y, k, col, n = 3) { ctx.save(); for (let i = 0; i < n; i++) { const s = (k + i / n) % 1; ctx.globalAlpha = (1 - s) * 0.9; ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, 40 + s * 260, -0.9, 0.9); ctx.stroke(); } ctx.restore(); }
OV.a3 = (u) => {
  reveal(u, 'SHOUT', 'WHISTLE', 'B');
  if (u > 1.6 && u < 6.3) { const k = sstep(1.8, 3.2, u); const x0 = 140, y = 330;
    txt('VOICE', x0, y, 52, '#fff', { align: 'left' }); ctx.save(); ctx.fillStyle = '#ffc58a'; roundRect(x0 + 230, y - 24, 180 * k, 48, 20); ctx.fill(); ctx.restore();
    txt('WHISTLE', x0, y + 90, 52, '#fff', { align: 'left' }); ctx.save(); ctx.fillStyle = '#ff7a12'; roundRect(x0 + 230, y + 66, 560 * k, 48, 20); ctx.fill(); ctx.restore();
    if (u > 3.4) chip('CARRIES FURTHER, LESS EFFORT', W / 2, y + 200, 44, '#1f9a50', '#fff', { scale: pop(u - 3.4), rot: -0.02 }); }
  if (u > 6.3) { chip('3 QUICK BLASTS = HELP', W / 2, 270, 56, '#ff7a12', '#fff', { scale: pop(u - 6.3), rot: -0.03 });
    BLAST.forEach((b, i) => { if (u > b) chip('TWEET!', 260 + i * 280, 400, 50, '#fff', '#0b0f1a', { scale: pop(u - b), rot: (i - 1) * 0.08 }); });
    const [x, y] = proj(whistle.getWorldPosition(V(0, 0, 0))); if (blowing(u)) rings(x + 30, y, (u * 3) % 1, '#ffffff'); }
  if (u > 7.8 && u < 9.4) { const [x, y] = proj(dog.root.position.clone().add(V(0.1, 1.35, 0))); chip('AWOOO!', clamp(x + 60, 220, 880), clamp(y - 40, 500, 1150), 58, '#14857f', '#fff', { scale: pop(u - 7.8), rot: Math.sin(u * 9) * 0.06 }); }
  pips(u > 0.3 ? 3 : 2, 2);
};
OV.bright = (u) => {
  chip('BONUS', 180, 250, 52, '#ffd23f', '#0b0f1a', { scale: pop(u), rot: -0.08 });
  if (u > 0.3) chip('3 OF ANYTHING = HELP', W / 2 + 90, 360, 50, '#101828', '#fff', { scale: pop(u - 0.3), rot: 0.02 });
  if (u > 0.9) { ['🔥', '🔥', '🔥'].forEach((_, i) => { if (u > 0.9 + i * 0.25) chip('3', 0, 0, 1, '#000', '#000', { alpha: 0 }); }); txt('▲ ▲ ▲  FIRES', W / 2 + 40, 455, 44, '#ffb347', { scale: pop(u - 0.9) }); }
  if (u > 2.6) { chip('HANG SOMETHING BRIGHT', W / 2, 560, 54, '#ff5a12', '#fff', { scale: pop(u - 2.6), rot: -0.03 });
    const [x, y] = proj(cloth.getWorldPosition(V(0, 0, 0))); arrow(clamp(x + 170, 200, 900), y - 150, x + 40, y - 30, Math.min(1, (u - 2.8) / 0.2)); }
  pips(3, -1);
};
OV.end = (u) => {
  if (u < 3.4) { chip('BEFORE ANY HIKE', W / 2, 260, 50, '#101828', '#ffd23f', { scale: pop(u - 0.1) });
    if (u > 0.9) chip('TELL SOMEONE WHERE', W / 2, 375, 54, '#2f6f9e', '#fff', { scale: pop(u - 0.9), rot: -0.03 });
    if (u > 1.9) chip('+ WHEN YOU\'LL BE BACK', W / 2, 480, 54, '#1f9a50', '#fff', { scale: pop(u - 1.9), rot: 0.03 }); }
  if (u > 3.4) { const s = pop(u - 3.4); txt('HOW MANY', W / 2, 290, 104, '#fff', { scale: s }); txt('DID YOU GET?', W / 2, 410, 100, '#ffd23f', { scale: s });
    ['0/3', '1/3', '2/3', '3/3'].forEach((c, i) => { if (u > 3.7 + i * 0.15) chip(c, 195 + i * 230, 545, 56, i === 3 ? '#1f9a50' : '#2f6f9e', '#fff', { scale: pop(u - 3.7 - i * 0.15), rot: (i % 2 ? 0.05 : -0.05) }); });
    if (u > 4.6) chip('FOLLOW BRAMBLE + BISCUIT', W / 2, 670, 44, '#c8312a', '#fff', { scale: pop(u - 4.6) }); }
  pips(3, -1);
};

// ---------------- frame ----------------
let whipC;
window.renderAt = (t) => {
  let sc_ = SCENES.find(s => t >= s[1] && t < s[2]) || SCENES[SCENES.length - 1];
  const [name, a] = sc_; const u = t - a;
  hideAll(); ctxFade = 0; S[name](u, t);
  faceAnim(man, t, 0.4); dogBlink(dog, t, 1.9);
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
window.renderThumb = () => {
  const bw = 1280, bh = 720; renderer.setSize(bw, bh, false); out.width = bw; out.height = bh; camera.aspect = bw / bh;
  hideAll(); S.q3(2.0, 33.85); faceAnim(man, 1, 0);
  look(P.clone().add(V(-1.3, 1.5, 4.6)), P.clone().add(V(-1.15, 1.15, 0)), 36);
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  const T = (s_, x, y, size, fill, sw, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s_, 0, 0); ctx.fillStyle = fill; ctx.fillText(s_, 0, 0); ctx.restore(); };
  T('LOST?', 700, 140, 150, '#ffffff', 28, -0.04); T('3 CHOICES', 690, 310, 110, '#ffd23f', 24, -0.04);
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
