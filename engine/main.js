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
  ['hook', 0, 4.7], ['why', 4.7, 12.0], ['squash', 12.0, 17.5], ['biscuit', 17.5, 23.3], ['pad', 23.3, 28.4], ['fix', 28.4, 37.0], ['end', 37.0, 43.6]];
const VO = {
  hook: [0.2, 4.33, "Minus fifteen on the ridge, and Bramble is shaking in a winter bag. Why?"],
  why: [4.8, 6.98, "He's lying right on the snow. Touching cold ground drains body heat, and the ground is way bigger than he is."],
  squash: [12.1, 5.24, "Worse, his weight squashes the bag's filling flat underneath him, so it barely keeps him warm."],
  biscuit: [17.6, 5.54, "Biscuit? Fast asleep. His tail wraps over his face, so he breathes air warmed in his fur."],
  pad: [23.4, 4.25, "So out comes the foam pad, and Biscuit claims it in one second flat."],
  fix: [28.5, 8.2, "Pads are rated by R-value. On snow, aim for five or more. And R-values add up, so stack a foam pad and an inflatable."],
  end: [37.1, 5.89, "Dawn. Warm, rested, and wearing one husky. What's the coldest night you've camped? Tell us below."],
};
// transition into each scene: flash | whip | dip | none
const TRANS = { why: 'flash', squash: 'none', biscuit: 'whip', pad: 'none', fix: 'flash', end: 'dip' };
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
  if (typeof kitHide === 'function') kitHide(); if (typeof kitHide7 === 'function') kitHide7();
  mugO.visible = false; collar.visible = true; camp.visible = pot.visible = bowl.visible = bottle.visible = pour.visible = snowball.visible = false;
  forest.visible = mapM.visible = cloth.visible = whistle.visible = false; if (typeof mossKit !== 'undefined') mossKit.visible = compass.visible = false; torches.forEach(g => g.visible = false); if (typeof headlamp === 'function') headlamp(0);
  plinth.visible = waterSlab.visible = false; slices.forEach(m => m.visible = false); pot.scale.setScalar(1); snowball.scale.setScalar(1); man.root.scale.setScalar(1); dog.root.scale.setScalar(1); man.walkAmt = 0.15; inMan.walkAmt = 0.15; dog.root.position.y = 0;
}
// face rig: blinks, talking mouth when Bramble speaks, hat-bobble follow-through
const TALK = Object.entries(VO).filter(([k]) => k.startsWith('b_')).map(([, v]) => [v[0], v[0] + v[1]]);
function faceAnim(p, t, off) {
  const ph = (t + off) % 3.7; const bl = ph < 0.07 ? 1 - ph / 0.07 * 0.85 : ph < 0.15 ? 0.15 + (ph - 0.07) / 0.08 * 0.85 : 1;
  p.eyes.forEach(e => e.scale.y = Math.max(0.12, bl));
  const talk = TALK.some(([a, b]) => t >= a && t < b);
  const open = talk ? Math.abs(Math.sin(t * 15)) * (0.55 + 0.45 * Math.sin(t * 4.3)) : 0;
  p.mouth.scale.set(talk ? 0.8 : 1, 1 + open * 2.6 + (p.chatter ? Math.abs(Math.sin(t * 38)) * 1.6 * p.chatter : 0), 1);
  p.brows.forEach(b => b.position.y = 0.36 + (talk ? 0.012 + 0.012 * Math.sin(t * 3.1) : 0));
  const a = p.walkAmt || 0; p.bob.position.set(Math.sin(t * 6.5) * 0.03 * a, 0.68 + Math.abs(Math.sin(t * 6.5)) * 0.035 * a, Math.cos(t * 6.5) * 0.02 * a);
}
function dogBlink(d, t, off) { if (d.sleep) { d.eyes.forEach(e => e.scale.y = 0.12); return; } const ph = (t + off) % 4.3; const k = ph < 0.12 ? 0.15 : 1; d.eyes.forEach(e => e.scale.y = k); }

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

// ---------------- scenes ----------------
function crouchAt(p, at, ry, o = {}) { p.root.visible = true; p.root.position.set(at.x, -0.43, at.z); p.root.rotation.y = ry; crouch(p, o); }
const B0 = V(0, 0, 0), RY0 = Math.PI / 2;        // Bramble's hips; lying with his head to -x, feet to +x
const D0 = V(-0.9, 0, -1.25), DRY = -0.8;                     // Biscuit's sleeping spot, behind Bramble's head
const PK = V(-1.75, 0, 0.35), PAD = V(1.0, 0, -1.15);   // pack by his head; where the foam pad goes (camera side)
const head0 = () => { man.root.updateMatrixWorld(true); return man.head.localToWorld(V(0, 0.25, 0)); };
function campRidge(md) {
  ridgeBase(md, B0); pack7.visible = true; pack7.position.set(PK.x, ridgeH(PK.x, PK.z), PK.z); pack7.rotation.set(-0.15, 0.9, 0);
}
function dogAt(d, at, ry) { d.root.visible = true; dogReset(d); d.root.position.set(at.x, ridgeH(at.x, at.z), at.z); d.root.rotation.y = ry; }
S.hook = (u, t) => {
  campRidge('ridge');
  sleeper(man, B0, RY0, 0, { shiver: 1, hx: 0.45 + 0.1 * Math.sin(u * 1.3), hy: 0.25 * Math.sin(u * 0.9) }); breath2(man, t, 1.6, 0.3, 1);
  dogAt(dog, D0, DRY); curlDog(dog);
  shots(u, [[0, { from: [V(7.5, 4.6, 14.5), V(0, 0.6, -1)], to: [V(5.6, 3.4, 11.0), V(0, 0.5, -0.5)], fov: 50 }],
    [1.9, { from: [V(4.6, 1.7, 1.5), V(-0.7, 0.45, -0.05)], to: [V(4.0, 1.55, 1.25), V(-0.7, 0.45, -0.05)], fov: 34 }]], 4.7);
};
S.why = (u, t) => {
  campRidge('ridge');
  sleeper(man, B0, RY0, 0, { shiver: 0.8, hx: 0.4 }); breath2(man, t, 1.7, 0.9, 0.9);
  dogAt(dog, D0, DRY); curlDog(dog);
  shots(u, [[0, { from: [V(5.2, 4.4, 0.4), V(-0.2, 0.9, 0)], to: [V(4.6, 3.9, 0.3), V(-0.3, 0.9, 0)], fov: 44 }],
    [3.6, { from: [V(-0.6, 0.9, 5.4), V(-0.1, 0.9, 0)], to: [V(0.4, 0.85, 5.0), V(-0.1, 0.9, 0)], fov: 42 }]], 7.3);
};
S.squash = (u, t) => {
  campRidge('ridge');
  sleeper(man, B0, RY0, 0, { shiver: 0.9, hx: 0.5, hy: -0.35 * sstep(2.5, 3.2, u) }); breath2(man, t, 1.7, 0.2, 0.9);
  dogAt(dog, D0, DRY); curlDog(dog);
  shots(u, [[0, { from: [V(1.9, 0.4, 4.4), V(0.1, 0.75, 0)], to: [V(1.2, 0.4, 4.2), V(-0.2, 0.75, 0)], fov: 40 }],
    [2.6, { arc: { c: V(0, 0, 0), r: 5.2, h: 1.6, a0: 0.55, a1: 0.25 }, tgt: V(-0.3, 0.9, 0), fov: 42 }]], 5.5);
};
S.biscuit = (u, t) => {
  campRidge('ridge');
  sleeper(man, B0, RY0, 0, { shiver: 0.7, hx: 0.2, hy: lerp(0, 0.9, sstep(2.4, 3.0, u)) }); breath2(man, t, 1.8, 0.6, 0.8);
  dogAt(dog, D0, DRY); curlDog(dog); dog.root.scale.y *= 1 + 0.03 * Math.sin(t * 2.2);
  shots(u, [[0, { from: [V(-0.5, 2.0, 2.8), V(-0.9, 0.3, -1.25)], to: [V(-0.6, 1.8, 2.3), V(-0.9, 0.3, -1.25)], fov: 34 }],
    [2.4, { from: [V(0.9, 1.5, 3.8), V(-0.9, 0.45, -0.6)], to: [V(0.7, 1.45, 3.4), V(-0.9, 0.45, -0.6)], fov: 38 }],
    [4.0, { from: [V(1.8, 2.6, 4.6), V(-0.5, 0.3, -0.4)], to: [V(1.5, 2.3, 4.1), V(-0.5, 0.3, -0.4)], fov: 44 }]], 5.8);
};
// the gag: he sits up, digs the foam roll out of his pack, unrolls it beside him, and Biscuit is on it before he can lie down
S.pad = (u, t) => {
  campRidge('ridge');
  const sit = ease(clamp(u / 0.8)); const tw = sstep(0.8, 1.3, u) * (1 - sstep(2.1, 2.5, u));
  sleeper(man, B0, RY0, sit, { hx: 0.15, hy: 0.0, shiver: 0.3 });
  man.upper.rotation.y += -0.9 * tw; man.upper.rotation.x += 0.25 * tw;
  const pk = pack7.position.clone().add(V(0.1, 0.55, 0.1));
  const unroll = ease(clamp((u - 1.9) / 0.7)); foam.visible = u > 1.2; foam.position.set(PAD.x, ridgeH(PAD.x, PAD.z) + 0.01, PAD.z); foam.rotation.y = RY0;
  if (u < 1.9) { foam.position.copy(handPos(man, 'R').add(V(0, -0.05, 0))); foam.rotation.set(0, RY0, 0); foamState(0); foam.flat.visible = false; }
  else foamState(unroll);
  if (u < 1.9) reach(man, 'R', u < 1.3 ? pk : lerp(0, 1, sstep(1.3, 1.9, u)) > 0 ? pk.clone().lerp(PAD.clone().add(V(-0.3, 0.45, 0)), sstep(1.3, 1.9, u)) : pk);
  else reach(man, 'R', PAD.clone().add(V(lerp(-0.7, 0.7, unroll), 0.25 + 0.1 * (1 - unroll), 0)));
  man.armL.rotation.set(-0.4, 0, 0.3); man.armL.fore.rotation.set(-0.8, 0, 0);
  // Biscuit: asleep, wakes at the sound, then one hop and he's curled up on the pad
  const wake = sstep(2.3, 2.6, u), hop = clamp((u - 2.75) / 0.45);
  if (u < 2.75) { dogAt(dog, D0, DRY); curlDog(dog, wake); if (wake > 0.5) { sitDog(dog); dog.head.rotation.set(-0.1, 0.4, 0); dogFace(dog, 0, 1); } }
  else { const pDog = D0.clone().lerp(PAD.clone().add(V(0.2, 0, 0)), easeOut(hop)); dogAt(dog, pDog, hop < 1 ? Math.PI / 2 : lerp(Math.PI / 2, -0.2, clamp((u - 3.2) / 0.25)));
    if (hop < 1) { dog.root.position.y += 0.06 + Math.sin(Math.PI * hop) * 0.55; dogWalk(dog, hop * 5, 0.9); dog.root.rotation.x = -0.25 + 0.5 * hop; }
    else { curlDog(dog); dog.root.position.y += 0.05 * Math.exp(-(u - 3.2) * 6); } }
  if (u > 3.2) { man.head.rotation.y += -0.6 * sstep(3.2, 3.5, u); man.head.rotation.x += 0.15 * sstep(3.2, 3.5, u); }
  shots(u, [[0, { from: [V(1.6, 2.1, 6.4), V(0.0, 0.7, -0.3)], to: [V(1.3, 2.0, 6.0), V(0.0, 0.7, -0.3)], fov: 46 }],
    [3.55, { from: [V(3.8, 1.7, 3.0), V(0.6, 0.8, -0.6)], to: [V(3.5, 1.65, 2.7), V(0.6, 0.8, -0.6)], fov: 40 }]], 5.1);
};
S.fix = (u, t) => {
  campRidge('ridge');
  sleeper(man, B0, RY0, 1, { hx: 0.25, hy: -0.35 });
  foam.visible = true; foam.position.set(PAD.x, ridgeH(PAD.x, PAD.z) + 0.01, PAD.z); foam.rotation.set(0, RY0, 0); foamState(1);
  dogAt(dog, PAD.clone().add(V(0.2, 0, 0)), -0.2); curlDog(dog); dog.root.position.y += 0.04;
  // he blows up the air pad: held up in front of him, growing with each breath
  const inf = sstep(0.3, 4.2, u); air.visible = true; airState(inf);
  man.upper.rotation.y += -0.6; const hp = B0.clone().add(V(0.95, 0.95, 0.15)); air.position.copy(hp); air.rotation.set(-Math.PI / 2 + 0.35, 0, 0);
  reach(man, 'L', hp.clone().add(V(-0.25, 0.25, 0))); reach(man, 'R', hp.clone().add(V(0.25, 0.25, 0)));
  breath2(man, t, 0.9, 0, 0.8);
  shots(u, [[0, { from: [V(1.8, 1.5, 6.0), V(0.2, 1.8, -0.3)], to: [V(1.4, 1.5, 5.5), V(0.2, 1.8, -0.3)], fov: 44 }],
    [4.4, { arc: { c: V(0.3, 0, -0.4), r: 6.0, h: 2.0, a0: 0.7, a1: 0.45 }, tgt: V(0.3, 1.9, -0.4), fov: 44 }]], 8.6);
};
// dawn: bag on the stacked pads, Biscuit curled on his legs, sun on the peaks
S.end = (u, t) => {
  campRidge('ridgeDawn');
  const g0 = ridgeH(B0.x, B0.z);
  foam.visible = air.visible = true; foam.position.set(B0.x + 0.1, g0 + 0.01, B0.z); foam.rotation.set(0, RY0, 0); foamState(1);
  air.position.set(B0.x + 0.1, g0 + 0.055, B0.z); air.rotation.set(0, RY0, 0); airState(1);
  const sit = ease(sstep(0.4, 1.6, u)); const str = sstep(1.6, 2.1, u) * (1 - sstep(3.2, 3.8, u));
  sleeper(man, B0, RY0, sit, { base: g0 + 0.15, hx: lerp(0.3, -0.1 * str, sit), hy: 0.1 * Math.sin(u * 0.7) });
  if (sit > 0.35) { man.armL.rotation.set(-0.3 - 2.5 * str, 0, 0.3 + 0.3 * str); man.armR.rotation.set(-0.3 - 2.5 * str, 0, -0.3 - 0.3 * str); man.armL.fore.rotation.set(-0.9 + 0.7 * str, 0, 0); man.armR.fore.rotation.set(-0.9 + 0.7 * str, 0, 0); }
  dogAt(dog, B0.clone().add(V(1.0, 0, -0.05)), -0.3); curlDog(dog, sstep(3.0, 3.4, u) * 0); dog.root.position.y = g0 + 0.28;
  if (u > 3.3) { dog.head.rotation.y = lerp(1.05, 0.5, sstep(3.3, 3.8, u)); }
  breath2(man, t, 2.6, 0.4, 0.5);
  shots(u, [[0, { from: [V(9.0, 4.2, 13.0), V(0, 0.8, -1)], to: [V(6.4, 3.0, 9.4), V(0, 0.7, -0.6)], fov: 50 }],
    [2.0, { from: [V(3.6, 2.0, 4.8), V(0.4, 1.2, -0.2)], to: [V(3.2, 1.9, 4.3), V(0.4, 1.25, -0.2)], fov: 40 }]], 6.6);
  if (u > 6.0) ctxFade = (u - 6.0) / 0.6;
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
const HIL = new Set(['MINUS', 'FIFTEEN', 'SHAKING', 'WHY?', 'SNOW.', 'COLD', 'GROUND', 'DRAINS', 'HEAT,', 'SQUASHES', 'FLAT', 'BARELY', 'BISCUIT?', 'TAIL', 'FACE,', 'WARMED', 'FUR.',
  'FOAM', 'PAD,', 'CLAIMS', 'SECOND', 'R-VALUE.', 'FIVE', 'MORE.', 'R-VALUES', 'ADD', 'UP,', 'STACK', 'INFLATABLE.', 'DAWN.', 'WARM,', 'HUSKY.', 'COLDEST', 'BELOW.']);
const NBAR = { hook: [0.0, 0.06, '11:40 PM'], why: [0.08, 0.13, '12:15 AM'], squash: [0.14, 0.2, '1:05 AM'], biscuit: [0.28, 0.34, '2:10 AM'], pad: [0.35, 0.37, '2:14 AM'], fix: [0.38, 0.42, '2:20 AM'] };
function nb(name, u, d) { const [k0, k1, c] = NBAR[name]; nightBar(lerp(k0, k1, clamp(u / d)), c); }
OV.hook = (u) => {
  nb('hook', u, 4.7); const p = 1 + Math.sin(u * 5) * 0.015;
  txt('-15°C ON THE RIDGE', W / 2, 395, 84, '#ffffff', { scale: p });
  txt('FREEZING?!', W / 2, 520, 140, ICE, { scale: p, stroke: 26 });
  chip('CAN HE LAST TILL DAWN?', W / 2, 650, 50, '#ffd23f', '#0b0f1a', { scale: pop(u - 0.6), rot: -0.03 });
  if (u > 0.5 && u < 1.9) { const [x, y] = proj(dog.root.position.clone().add(V(0, 0.9, 0))); chip('BISCUIT', clamp(x, 200, 880), clamp(y, 760, 1200), 48, '#14857f', '#fff', { scale: pop(u - 0.5), rot: -0.05 }); }
};
OV.why = (u) => {
  nb('why', u, 7.3);
  bagSection(u, { heat: sstep(1.2, 1.6, u) }, 0.1, 6.9);
  if (u > 0.4) chip('LYING RIGHT ON SNOW', W / 2, 390, 50, '#101828', '#fff', { scale: pop(u - 0.4), rot: -0.02 });
  if (u > 1.4) chip('COLD GROUND DRAINS HEAT', W / 2, 870, 50, HEATC, '#fff', { scale: pop(u - 1.4), rot: 0.02 });
};
OV.squash = (u) => {
  nb('squash', u, 5.5);
  bagSection(u, { heat: 1, sq: sstep(0.6, 1.8, u), weight: sstep(0.3, 0.7, u) }, 0.0, 5.1);
  if (u > 1.9) chip('SQUASHED FLAT = BARELY WARM', W / 2, 870, 46, '#2f6f9e', '#fff', { scale: pop(u - 1.9), rot: -0.02 });
};
OV.biscuit = (u) => {
  nb('biscuit', u, 5.8);
  if (u < 2.4) { const [x, y] = proj(dog.root.position.clone().add(V(0.1, 0.75, 0)));
    for (let i = 0; i < 3; i++) { const s = ((u * 0.6 + i / 3) % 1); txt('Z', x + 60 + s * 90 + i * 8, y - 40 - s * 160, 46 + i * 10, '#fff', { alpha: Math.sin(Math.PI * s), stroke: 9 }); }
    if (u > 0.3) chip('BISCUIT', clamp(x - 40, 200, 880), clamp(y + 40, 700, 1150), 52, '#14857f', '#fff', { scale: pop(u - 0.3), rot: -0.05 });
    if (u > 1.4) chip('TAIL OVER NOSE = WARM AIR', W / 2, 400, 48, '#101828', '#fff', { scale: pop(u - 1.4), rot: 0.02 }); }
  if (u > 4.0) chip('HE HAS A PLAN...', W / 2, 400, 54, '#101828', '#ffd23f', { scale: pop(u - 4.0), rot: -0.02 });
};
OV.pad = (u) => {
  nb('pad', u, 5.1);
  if (u > 1.2 && u < 2.9) chip('FOAM PAD!', W / 2, 400, 62, '#e8c23a', '#0b0f1a', { scale: pop(u - 1.2), rot: -0.04 });
  if (u > 3.0) stamp('BISCUIT!', W / 2, 430, 120, '#14857f', u - 3.0, -0.08);
  if (u > 3.7) headChip(man, '?!', 1.75, 72, '#ffd23f', '#0b0f1a', u - 3.7, 0.08, -60);
};
OV.fix = (u) => {
  nb('fix', u, 8.6);
  bagSection(u, { heat: 1, sq: 1, foam: ease(clamp((u - 4.1) / 0.4)), air: ease(clamp((u - 5.4) / 0.4)) }, 0.0, 8.2);
  if (u > 0.2 && u < 4.1) chip('R-VALUE: HIGHER = WARMER', W / 2, 390, 48, '#101828', '#fff', { scale: pop(u - 0.2), rot: -0.02 });
  if (u > 2.0 && u < 4.1) stamp('R 5+ ON SNOW', W / 2, 870, 76, '#1f9a50', u - 2.0, -0.05);
  if (u > 4.1) chip('FOAM  R 2', 300, 870, 44, '#e8c23a', '#0b0f1a', { scale: pop(u - 4.1), rot: -0.04 });
  if (u > 5.4) chip('+ AIR PAD  R 3.5', 740, 870, 44, '#e8642c', '#fff', { scale: pop(u - 5.4), rot: 0.04 });
  if (u > 6.3) { chip('= R 5.5  WARM!', W / 2, 390, 60, '#1f9a50', '#fff', { scale: pop(u - 6.3), rot: -0.02 }); chip('EXAMPLE', 870, 300 + 32, 30, '#ffffff', '#0b0f1a', { scale: pop(u - 6.4), rot: 0.06 }); }
};
OV.end = (u) => {
  nightBar(lerp(0.95, 1, clamp(u / 1)), '7:02 AM', 1 - sstep(3.0, 3.3, u));
  if (u > 0.5 && u < 3.1) stamp('MADE IT!', W / 2, 420, 120, '#1f9a50', u - 0.5, -0.07);
  if (u > 3.2) { const s = pop(u - 3.2); txt('COLDEST NIGHT', W / 2, 270, 90, '#fff', { scale: s }); txt("YOU'VE CAMPED?", W / 2, 385, 96, ICE, { scale: s, stroke: 22 });
    if (u > 3.7) chip('TELL US BELOW', W / 2, 510, 50, '#ffd23f', '#0b0f1a', { scale: pop(u - 3.7) });
    if (u > 4.6) chip('FOLLOW BRAMBLE + BISCUIT', W / 2, 620, 44, '#101828', '#fff', { scale: pop(u - 4.6) }); }
};

// ---------------- frame ----------------
let whipC;
window.renderAt = (t) => {
  let sc_ = SCENES.find(s => t >= s[1] && t < s[2]) || SCENES[SCENES.length - 1];
  const [name, a] = sc_; const u = t - a;
  hideAll(); ctxFade = 0; camStill = false; camShake = 1; T_ = t; S[name](u, t);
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
  for (const [n, r] of Object.entries(bx)) { if (r[2] < 0 || r[0] > W || r[3] < 0 || r[1] > H) w.push(n + ' off screen'); else if (r[3] - r[1] > H * 0.8) w.push(`${n} fills ${Math.round((r[3] - r[1]) / H * 100)}% of the frame height`); }
  return w;
};
window.renderThumb = () => {
  const bw = 1280, bh = 720; renderer.setSize(bw, bh, false); out.width = bw; out.height = bh; camera.aspect = bw / bh;
  hideAll(); S.hook(3.0, 3.0); faceAnim(man, 1, 0);
  look(V(3.6, 1.6, 2.4), V(-0.2, 0.5, -0.4), 40); T_ = 3.0;
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  const T = (s_, x, y, size, fill, sw, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s_, 0, 0); ctx.fillStyle = fill; ctx.fillText(s_, 0, 0); ctx.restore(); };
  T('-15°C', 760, 150, 140, '#ffffff', 28, -0.04); T('FREEZING?!', 560, 310, 130, '#8fd3ff', 28, -0.04);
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
