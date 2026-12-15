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
  ['hook', 0, 4.9], ['rewind', 4.9, 13.2], ['measure', 13.2, 21.4], ['chart', 21.4, 27.3], ['mistake', 27.3, 34.4],
  ['stop', 34.4, 40.8], ['inlet', 40.8, 47.6], ['dog', 47.6, 53.9], ['end', 53.9, 59.8]];
const VO = {
  hook: [0.3, 4.21, "Biscuit just refused to take one more step on this ice. And he was right."],
  rewind: [5.1, 7.89, "Rewind. Bramble wants a shortcut across a frozen lake. Rule one: there is no such thing as a hundred percent safe ice."],
  measure: [13.4, 5.51, "So he checks. New, clear ice needs at least four inches to walk on. He's got five."],
  b_easy: [19.2, 1.51, "Five inches. Easy!"],
  chart: [21.6, 5.42, "But white, cloudy ice is only about half as strong. On white ice, double every number."],
  mistake: [27.5, 4.2, "Here's his mistake. He checked once, at the shore, and trusted the whole lake."],
  b_tea: [31.9, 2.03, "Shortcut! Home in time for tea."],
  stop: [34.6, 5.95, "Biscuit stopped dead. Ice can be two feet thick in one spot, and one inch thick a few yards away."],
  inlet: [41.0, 3.53, "And where a stream flows in, the moving water keeps the ice thin."],
  b_good: [44.75, 2.61, "Okay. Good boy, Biscuit. We're going back."],
  dog: [47.8, 5.91, "Keep your dog on a leash near ice. If a dog falls through, call for help. Don't go in after it."],
  end: [54.1, 4.99, "Check the ice often, and steer clear of inlets. Would you have crossed? Tell us below."],
};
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
  const leg = (x) => { const g = new THREE.Group(); g.position.set(x, 0.95, 0); g.add(box(0.24, 0.9, 0.28, PANTS, 0, -0.45, 0)); g.add(box(0.28, 0.2, 0.42, BOOT, 0, -0.88, 0.05)); return g; };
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
  const arm = (x) => { const g = new THREE.Group(); g.position.set(x, 0.72, 0); g.add(pbox(0.2, 0.66, 0.22, 0, -0.3, 0)); g.add(box(0.23, 0.2, 0.25, MITT, 0, -0.68, 0)); return g; };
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
  p.legL.rotation.set(o.lL || 0, 0, 0); p.legR.rotation.set(o.lR || 0, 0, 0);
  p.armL.rotation.set(o.aL || 0, 0, o.aLz || 0.08); p.armR.rotation.set(o.aR || 0, 0, o.aRz || -0.08);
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
const shovel = makeShovel(); shovel.position.set(0, -0.68, 0); man.armR.add(shovel);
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
  const legs = []; for (const [x, z] of [[-0.13, 0.26], [0.13, 0.26], [-0.13, -0.26], [0.13, -0.26]]) { const l = new THREE.Group(); l.position.set(x, 0.42, z); l.add(box(0.12, 0.42, 0.13, Wt, 0, -0.21, 0)); root.add(l); legs.push(l); }
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.42); const eyes = [];
  head.add(box(0.4, 0.34, 0.36, G, 0, 0, 0)); head.add(box(0.3, 0.14, 0.04, Wt, 0, -0.02, 0.18));
  head.add(box(0.22, 0.16, 0.2, Wt, 0, -0.08, 0.26)); head.add(box(0.09, 0.07, 0.06, 0x111111, 0, -0.03, 0.37));
  head.add(box(0.1, 0.03, 0.04, 0x111111, 0, -0.15, 0.36));
  for (const s of [-1, 1]) {
    const e1 = box(0.08, 0.08, 0.02, 0x59c4ff, s * 0.1, 0.06, 0.19), e2 = box(0.04, 0.05, 0.02, 0x101010, s * 0.1, 0.06, 0.2); head.add(e1, e2); eyes.push(e1, e2);
    const ear = mesh(new THREE.ConeGeometry(0.08, 0.2, 4), M(G), s * 0.12, 0.25, -0.03); ear.rotation.y = Math.PI / 4; head.add(ear);
  }
  head.add(box(0.26, 0.04, 0.03, Wt, 0, 0.12, 0.185));
  root.add(head);
  const tail = new THREE.Group(); tail.position.set(0, 0.72, -0.38); tail.add(box(0.1, 0.32, 0.1, G, 0, 0.14, 0)); const tip = box(0.11, 0.14, 0.1, Wt, 0, 0.32, 0.06); tail.add(tip); tail.rotation.x = -0.5; root.add(tail);
  return { root, legs, head, tail, eyes };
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
const mug = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), M(0x2f6f9e), 0, -0.78, 0.12, false); inMan.armR.add(mug);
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

function dogWalk(d, ph, amt = 0.6) { d.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * amt); }
function dogReset(d) { d.legs.forEach(l => l.rotation.set(0, 0, 0)); d.head.rotation.set(0, 0, 0); d.tail.rotation.set(-0.5, 0, 0); d.root.rotation.set(0, 0, 0); d.root.scale.setScalar(1); }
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
  const a = p.armL.localToWorld(V(0, -0.7, 0.05)), b = d.root.localToWorld(V(0, 0.72, 0.36));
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
const mugO = mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 8), M(0x14857f), 0, -0.78, 0.12, false); man.armR.add(mugO);
// slabs for the ice-strength chart
const slabClear = mesh(new THREE.BoxGeometry(1.6, 1, 1.4), new THREE.MeshPhongMaterial({ color: 0x7fc0e6, transparent: true, opacity: 0.78, shininess: 90, specular: 0x99aabb, flatShading: true }), 0, 0, 0); scene.add(slabClear);
const slabWhite = mesh(jitter(new THREE.BoxGeometry(1.6, 1, 1.4, 3, 2, 2), 0.02, false), M(0xe9eff5), 0, 0, 0); scene.add(slabWhite);
const water = mesh(new THREE.BoxGeometry(9, 0.5, 3.2), new THREE.MeshPhongMaterial({ color: 0x1f4a66, shininess: 60, flatShading: true }), 0, -0.25, 0); scene.add(water);
function hideExtra() {
  lake.visible = auger.visible = fire.visible = slabClear.visible = slabWhite.visible = water.visible = false; leash.forEach(l => l.visible = false);
  mugO.visible = false; collar.visible = true; man.walkAmt = 0.15; inMan.walkAmt = 0.15; dog.root.position.y = 0;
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
S.hook = (u, t) => {
  lakeBase('overcast', BSTOP); updateWater(t);
  const ry = faceTo(BSTOP, DSTOP); man.root.visible = true; man.root.position.set(BSTOP.x, -0.02, BSTOP.z); man.root.rotation.y = ry;
  const wob = Math.sin(u * 7) * 0.05 * (1 - sstep(1.5, 3, u));
  pose(man, { aL: -0.95, aLz: 0.1, aR: -0.3, aRz: -1.1 + wob, lean: -0.18 + wob, hx: 0.25, lL: 0.25, lR: -0.15 });
  dog.root.visible = true; dogReset(dog); dog.root.position.set(DSTOP.x, -0.02, DSTOP.z); dog.root.rotation.y = faceTo(DSTOP, BSTOP) + Math.PI; dogBrace(dog, u, 1);
  dog.root.rotation.x = -0.12 + Math.sin(u * 9) * 0.02;
  setLeash(man, dog, 0.02);
  showCracks(BSTOP.x + 0.1, BSTOP.z - 0.2, 0.6 + easeOut(u / 2.6) * 3.2);
  const mid = BSTOP.clone().add(DSTOP).multiplyScalar(0.5), side = V(ROUTE2.z, 0, -ROUTE2.x);
  const k = ease(u / 4.9);
  look(mid.clone().add(side.clone().multiplyScalar(lerp(6.4, 5.4, k))).add(ROUTE2.clone().multiplyScalar(-0.3)).add(V(0, lerp(1.9, 1.6, k), 0)), mid.clone().add(V(0, 1.05, 0)).add(BSTOP.clone().sub(DSTOP).multiplyScalar(0.12)), 52);
  shake(0.012, t);
  snowPts.visible = true; updateSnow(t, mid.clone().add(V(0, 2, 0)), { wind: 1.2, fall: 1.0, n: 700, box: 16, h: 10 });
};
S.rewind = (u, t) => {
  lakeBase('day', R0); updateWater(t);
  const A = V(4.2, 0, 18.4), k = ease(u / 4.2); const pos = A.clone().lerp(R0, k);
  const dir = R0.clone().sub(A).normalize(); const walking = k > 0.02 && k < 0.98;
  man.root.visible = true; const bob = walking ? walker(man, u, 1) : 0;
  if (!walking) { pose(man, { aL: -0.55, aR: u > 4.6 ? -2.4 : 0, aRz: u > 4.6 ? -0.3 : -0.08, hx: u > 4.6 ? 0.05 : 0, hy: u > 4.6 ? Math.sin(u * 0.9) * 0.4 : 0 }); }
  man.root.position.set(pos.x, lakeH(pos.x, pos.z) - 0.25 + bob, pos.z); man.root.rotation.y = faceTo(A, R0) * (1 - sstep(4.3, 5, u)) + faceTo(R0, INLET) * sstep(4.3, 5, u);
  dog.root.visible = true; dogReset(dog); const side = V(dir.z, 0, -dir.x);
  const dp = pos.clone().add(side.clone().multiplyScalar(-1.1)).add(dir.clone().multiplyScalar(0.6)); const dk = walking ? dogTrot(dog, u) : 0;
  dog.root.position.set(dp.x, lakeH(dp.x, dp.z) - 0.1 + dk, dp.z); dog.root.rotation.y = faceTo(A, R0);
  if (!walking) { dog.head.rotation.set(-0.15, Math.sin(u * 1.5) * 0.35, 0); dog.tail.rotation.z = Math.sin(t * 9) * 0.35; }
  setLeash(man, dog, 0.2);
  const k2 = ease(u / 8.3);
  look(V(lerp(9.5, 6.8, k2), lerp(5.2, 3.6, k2), lerp(24.5, 20.5, k2)), V(lerp(1.0, -3.0, k2), lerp(1.0, 0.2, k2), lerp(12, 2, k2)), 50);
  snowPts.visible = true; updateSnow(t, R0.clone().add(V(0, 2, 2)), { wind: 1.5, fall: 1.0, n: 900, box: 20, h: 12 });
};
S.measure = (u, t) => {
  lakeBase('day', R0i); updateWater(t);
  const hp = drillHole.position; const drill = u < 4.2; const lift = sstep(4.2, 4.8, u);
  drillHole.visible = slush.visible = u > 1.0; slush.scale.setScalar(0.3 + sstep(1.0, 4, u) * 0.7);
  man.root.visible = true; man.root.position.set(hp.x - 0.15, -0.02, hp.z + 0.68); man.root.rotation.y = Math.PI + 0.2;
  const tw = drill ? Math.sin(u * 7) : 0; const thumbs = sstep(6.0, 6.3, u);
  pose(man, { aL: lerp(-1.05, -0.6, lift) + tw * 0.08, aR: lerp(-1.05, -0.2, lift) - tw * 0.08 - thumbs * 2.3, aLz: 0.35, aRz: -0.35 + thumbs * 0.1, lean: drill ? 0.32 : lerp(0.32, 0.05, lift), twist: tw * 0.12, hx: drill ? 0.45 : lerp(0.45, 0.1, lift) });
  auger.visible = true; auger.position.set(hp.x, lerp(-0.28 * sstep(0.4, 4, u), 0.6, lift), hp.z); auger.rotation.set(0, drill ? u * 9 : 0, lift * 0.25);
  let ci = 0;
  for (let j = 0; j < 30 && drill; j++, ci++) { const c = chunks[ci]; const s = (u * 1.6 + j / 30) % 1; c.visible = u > 0.4; c.material = M(0xf6f9fd);
    const a = j * 2.39 + u * 3; c.position.set(hp.x + Math.cos(a) * (0.15 + s * 0.45), 0.05 + Math.sin(s * Math.PI) * 0.18, hp.z + Math.sin(a) * (0.15 + s * 0.45)); c.scale.setScalar(0.22 + hash(j, 7) * 0.2); }
  dog.root.visible = true; dogReset(dog); dog.root.position.set(hp.x - 0.95, -0.02, hp.z + 0.35); dog.root.rotation.y = 1.6;
  dog.head.rotation.set(0.5, 0, Math.sin(u * 1.7) * 0.3 * sstep(4.5, 5, u)); dog.tail.rotation.z = Math.sin(t * 10) * 0.35; dog.legs.forEach((l, i) => l.rotation.x = i < 2 ? -0.2 : 0.9); dog.root.rotation.x = -0.35; dog.root.position.y = -0.12;
  setLeash(man, dog, 0.25);
  const k = ease(u / 8.2);
  look(V(hp.x + lerp(1.0, 0.8, k), lerp(1.6, 1.45, k), hp.z - lerp(3.6, 3.1, k)), V(hp.x + 0.2, lerp(0.75, 0.85, k), hp.z + 0.3), 50);
  snowPts.visible = true; updateSnow(t, hp.clone().add(V(0, 2, 1)), { wind: 1.5, fall: 1.0, n: 700, box: 14, h: 10 });
};
S.chart = (u, t) => {
  mood('studio', V(0, 0.8, 0)); water.visible = true; slabClear.visible = true;
  const cIn = easeOut(u / 0.5), wIn = easeOut((u - 0.9) / 0.5), dbl = ease((u - 3.9) / 0.7);
  const hC = 0.8 * cIn, hW = (0.8 + 0.8 * dbl) * wIn;
  slabClear.scale.set(1, Math.max(hC, 0.01), 1); slabClear.position.set(-1.1, hC / 2 - 0.15, 0);
  slabWhite.visible = wIn > 0.01; slabWhite.scale.set(1, Math.max(hW, 0.01), 1); slabWhite.position.set(1.1, hW / 2 - 0.15, 0);
  man.root.visible = true; man.root.scale.setScalar(0.42); man.root.position.set(-1.1, hC - 0.15, 0.1); man.root.rotation.y = 0.35; pose(man, { aR: -2.6 * sstep(0.5, 0.8, u), aRz: -0.3, hy: 0.4 });
  dog.root.visible = wIn > 0.5; dogReset(dog); dog.root.scale.setScalar(0.6); dog.root.position.set(1.1, hW - 0.15, 0.1); dog.root.rotation.y = -0.5; dog.tail.rotation.z = Math.sin(t * 10) * 0.4;
  const k = ease(u / 5.9);
  look(V(lerp(0.2, -0.1, k), lerp(2.3, 2.1, k), lerp(9.6, 9.0, k)), V(0, lerp(1.0, 1.05, k), 0), 42);
};
S.mistake = (u, t) => {
  lakeBase('day', R1); updateWater(t);
  const k = u / 7.1; const pos = R0i.clone().lerp(R1, k); const ry = faceTo(R0i, R1);
  man.root.visible = true; const pointing = sstep(4.5, 4.8, u) - sstep(6.5, 6.9, u);
  const bob = walker(man, u, 1.1); pose(man, { lL: Math.sin(u * 6) * 0.55, lR: -Math.sin(u * 6) * 0.55, aL: -0.5, aR: Math.sin(u * 6) * 0.45 * (1 - pointing) - pointing * 1.55, aRz: -0.1, lean: 0.1, hx: -0.08 });
  man.root.position.set(pos.x, -0.02 + bob, pos.z); man.root.rotation.y = ry;
  dog.root.visible = true; dogReset(dog); const side = V(ROUTE.z, 0, -ROUTE.x); const dp = pos.clone().add(side.clone().multiplyScalar(-1.0)).add(ROUTE.clone().multiplyScalar(0.9));
  dog.root.position.set(dp.x, -0.02 + dogTrot(dog, u), dp.z); dog.root.rotation.y = ry; dog.head.rotation.set(-0.1, Math.sin(u * 1.2) * 0.25, 0);
  setLeash(man, dog, 0.2);
  const cam = pos.clone().add(ROUTE.clone().multiplyScalar(4.6)).add(side.clone().multiplyScalar(-3.4)).add(V(0, 1.55, 0));
  look(cam, pos.clone().add(V(0, 1.0, 0)).add(ROUTE.clone().multiplyScalar(0.4)), 50);
  snowPts.visible = true; updateSnow(t, pos.clone().add(V(0, 2, 0)), { wind: 1.5, fall: 1.0, n: 800, box: 18, h: 10 });
};
S.stop = (u, t) => {
  lakeBase('overcast', DSTOP); updateWater(t);
  const ry = faceTo(R1, BSTOP);
  // Biscuit trots until 1.2 s, then plants his paws
  const dk = sstep(0, 1.2, u) * 0.9 + u * 0.08 * (u < 1.2 ? 1 : 0); const dStart = R1.clone().add(ROUTE2.clone().multiplyScalar(0.9));
  const dpos = dStart.clone().lerp(DSTOP, clamp(u / 1.25)); const planted = u > 1.25;
  dog.root.visible = true; dogReset(dog); dog.root.rotation.y = ry;
  if (!planted) dog.root.position.set(dpos.x, -0.02 + dogTrot(dog, u), dpos.z); else { dog.root.position.set(DSTOP.x, -0.02, DSTOP.z); dogBrace(dog, u, sstep(1.25, 1.5, u)); dog.head.rotation.y = Math.sin(u * 3) * 0.15; }
  // Bramble walks past, the leash goes taut, he jerks to a stop and turns back
  const bk = ease(clamp(u / 2.1)); const bStart = R1.clone().sub(ROUTE2.clone().multiplyScalar(0.4)); const bpos = bStart.clone().lerp(BSTOP, bk);
  man.root.visible = true; const turn = ease((u - 2.4) / 0.6);
  man.root.position.set(bpos.x, -0.02, bpos.z); man.root.rotation.y = ry + Math.PI * turn;
  if (u < 2.1) { const bob = walker(man, u, 1.1); man.root.position.y += bob; pose(man, { lL: Math.sin(u * 6) * 0.5, lR: -Math.sin(u * 6) * 0.5, aL: -0.4 + sstep(1.6, 2.1, u) * 0.7, aR: Math.sin(u * 6) * 0.4, lean: 0.1 - sstep(1.8, 2.1, u) * 0.25 }); }
  else { const jolt = Math.exp(-(u - 2.1) * 6) * Math.sin((u - 2.1) * 30) * 0.12; man.walkAmt = 1 - sstep(2.1, 3.0, u); pose(man, { aL: lerp(0.3, -0.9, turn), aR: lerp(-0.2, -0.4, turn), aRz: lerp(-0.08, -1.0, turn), lean: -0.15 + jolt, hx: 0.15 + 0.25 * turn, lL: 0.2 * turn, lR: -0.12 * turn }); }
  setLeash(man, dog, lerp(0.3, 0.02, sstep(1.4, 2.0, u)));
  showCracks(BSTOP.x + 0.1, BSTOP.z - 0.2, (u > 2.25 ? 0.2 + easeOut((u - 2.25) / 2.2) * 3.4 : 0));
  const k = ease(u / 6.4); const back = DSTOP.clone().sub(ROUTE2.clone().multiplyScalar(lerp(5.8, 4.4, k))).add(V(ROUTE2.z, 0, -ROUTE2.x).multiplyScalar(lerp(3.8, 3.0, k)));
  look(back.add(V(0, lerp(2.4, 2.0, k), 0)), DSTOP.clone().add(ROUTE2.clone().multiplyScalar(1.2)).add(V(0, 0.55, 0)), 52);
  if (u > 2.25 && u < 3.2) shake(0.02 * (1 - (u - 2.25)), t);
  snowPts.visible = true; updateSnow(t, DSTOP.clone().add(V(0, 2, 0)), { wind: 1.2, fall: 1.0, n: 800, box: 16, h: 10 });
};
S.inlet = (u, t) => {
  lakeBase('overcast', INLET); updateWater(t);
  const back = u > 3.9; const w = clamp((u - 4.1) / 2.7);
  const home = V(0.6, 0, 6.5); const bpos = BSTOP.clone().lerp(home, w * 0.35);
  man.root.visible = true; dog.root.visible = true; dogReset(dog);
  showCracks(BSTOP.x + 0.1, BSTOP.z - 0.2, 3.6);
  if (!back) {
    man.root.position.set(BSTOP.x, -0.02, BSTOP.z); man.root.rotation.y = faceTo(BSTOP, DSTOP); pose(man, { aL: -0.9, aR: -0.4, aRz: -1.0, lean: -0.15, hx: 0.3 });
    dog.root.position.set(DSTOP.x, -0.02, DSTOP.z); dog.root.rotation.y = faceTo(R1, BSTOP); dogBrace(dog, u, 1);
    const k = ease(u / 3.9);
    look(V(lerp(3.5, 2.5, k), lerp(17, 14.5, k), lerp(6.0, 4.5, k)), V(lerp(-6.4, -6.6, k), 0, lerp(-7.8, -8.4, k)), 46);
  } else {
    const ry = faceTo(BSTOP, home); man.root.position.set(bpos.x, -0.02, bpos.z); man.root.rotation.y = ry;
    if (w > 0) { const bob = walker(man, u, 0.7); man.root.position.y += bob; pose(man, { lL: Math.sin(u * 5.6) * 0.35, lR: -Math.sin(u * 5.6) * 0.35, aL: -0.55, aR: -0.2 + Math.sin(u * 5.6) * 0.2, lean: 0.05, hx: -0.05, hy: -0.35 }); }
    else pose(man, { aL: -0.55, aR: -0.9, aRz: -0.2, lean: 0.35, hx: 0.5, hy: -0.2 });
    const side = V(Math.cos(ry), 0, -Math.sin(ry)); const dp = bpos.clone().add(V(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(0.7)).add(side.clone().multiplyScalar(0.85));
    dog.root.position.set(dp.x, -0.02 + (w > 0 ? dogTrot(dog, u, 0.8) : 0), dp.z); dog.root.rotation.y = ry; dog.head.rotation.set(-0.35, 0.5, 0); dog.tail.rotation.z = Math.sin(t * 12) * 0.45;
    const fwd = V(Math.sin(ry), 0, Math.cos(ry));
    look(bpos.clone().add(fwd.clone().multiplyScalar(3.4)).add(side.clone().multiplyScalar(-1.2)).add(V(0, 1.4, 0)), bpos.clone().add(V(0, 0.95, 0)).add(side.clone().multiplyScalar(0.35)), 50);
  }
  setLeash(man, dog, 0.22);
  snowPts.visible = true; updateSnow(t, back ? bpos.clone().add(V(0, 2, 0)) : INLET.clone().add(V(0, 6, 4)), { wind: 1.2, fall: 1.0, n: 900, box: back ? 14 : 22, h: back ? 10 : 18 });
};
S.dog = (u, t) => {
  lakeBase('golden', R0); updateWater(t);
  const P = V(3.4, 0, 14.6); const gy = lakeH(P.x, P.z);
  man.root.visible = true; man.root.position.set(P.x, gy - 0.25, P.z); man.root.rotation.y = -2.2;
  const pat = sstep(0.3, 0.8, u); const ps = Math.sin(u * 6) * pat;
  pose(man, { lean: 0.62 * pat, aR: -0.9 * pat + ps * 0.12, aRz: -0.1, aL: -0.45, hx: 0.25 * pat });
  dog.root.visible = true; dogReset(dog); const dp = V(P.x - 0.95, 0, P.z - 0.55);
  dog.root.position.set(dp.x, lakeH(dp.x, dp.z) - 0.16, dp.z); dog.root.rotation.y = 0.85; dog.legs.forEach((l, i) => l.rotation.x = i < 2 ? -0.15 : 1.0); dog.root.rotation.x = -0.32;
  dog.head.rotation.set(-0.45 + ps * 0.04, -0.2, Math.sin(u * 2) * 0.1); dog.tail.rotation.z = Math.sin(t * 14) * 0.5;
  setLeash(man, dog, 0.3);
  const k = ease(u / 6.3);
  look(V(P.x + lerp(-3.0, -2.6, k), gy + lerp(1.6, 1.45, k), P.z + lerp(4.0, 3.4, k)), V(P.x - 0.47, gy + 0.85, P.z - 0.27), 50);
  snowPts.visible = true; updateSnow(t, P.clone().add(V(0, 2, 0)), { wind: 1.0, fall: 0.8, n: 500, box: 12, h: 8 });
};
S.end = (u, t) => {
  lakeBase('dusk', R0); updateWater(t);
  const F = V(5.6, 0, 15.0); const fy = lakeH(F.x, F.z) - 0.05; fire.visible = true; fire.position.set(F.x, fy, F.z);
  const fl = 1 + Math.sin(t * 21) * 0.15 + Math.sin(t * 33) * 0.1;
  flames.forEach((f, i) => { f.scale.set(1, fl * (1 + i * 0.1 * Math.sin(t * 17 + i)), 1); f.position.y = 0.15 + f.h0 * f.scale.y / 2; f.rotation.y = t * (i + 1); });
  glow.intensity = 9 * fl; glow.position.set(F.x, fy + 0.8, F.z);
  const P = V(F.x - 1.25, 0, F.z + 0.35); man.root.visible = true; man.root.position.set(P.x, lakeH(P.x, P.z) - 0.25, P.z); man.root.rotation.y = 1.35;
  mugO.visible = true; const sip = sstep(1.0, 1.4, u) - sstep(2.2, 2.6, u); lensMat.opacity = 0.85 * (sstep(1.3, 1.6, u) - sstep(3.4, 4.4, u));
  pose(man, { aR: -1.15 - sip * 0.6, aRz: 0.15, aL: -0.2, hx: 0.05 - sip * 0.2, hy: 0.2 });
  dog.root.visible = true; dogReset(dog); collar.visible = true; const D = V(F.x - 0.6, 0, F.z + 1.25);
  dog.root.position.set(D.x, lakeH(D.x, D.z) - 0.3, D.z); dog.root.rotation.y = -2.4; dog.legs.forEach(l => l.visible = false); dog.head.rotation.set(0.15, Math.sin(u * 0.8) * 0.3, 0); dog.tail.rotation.set(-1.3, Math.sin(t * 8) * 0.4, 0);
  const smk = puffs; smk.forEach((c, j) => { const s = (u * 0.3 + j / smk.length) % 1; c.visible = true; c.material.opacity = 0.25 * (1 - s); c.position.set(F.x + Math.sin(j * 2 + u) * 0.25 * s, fy + 0.8 + s * 2.6, F.z - s * 0.4); c.scale.setScalar(0.8 + s * 3); });
  const a = lerp(0.7, 1.15, ease(u / 5.9));
  look(V(F.x - 0.6 + Math.sin(a) * 4.2, lakeH(F.x, F.z) + 1.7, F.z + Math.cos(a) * 4.2), V(F.x - 0.8, lakeH(F.x, F.z) + 0.95, F.z + 0.3), 50);
  if (u > 5.4) { const f_ = (u - 5.4) / 0.5; ctxFade = f_; }
  snowPts.visible = true; updateSnow(t, F.clone().add(V(0, 2, 0)), { wind: 0.8, fall: 0.7, n: 500, box: 12, h: 8 });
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
const HIL = new Set(['BISCUIT', 'REFUSED', 'RIGHT.', 'SHORTCUT', 'FROZEN', 'LAKE.', 'NO', 'HUNDRED', 'PERCENT', 'SAFE', 'FOUR', 'INCHES', 'FIVE.', 'FIVE', 'EASY!', 'WHITE,', 'HALF', 'STRONG.', 'DOUBLE', 'MISTAKE.', 'ONCE,', 'WHOLE', 'STOPPED', 'DEAD.', 'TWO', 'FEET', 'ONE', 'INCH', 'STREAM', 'MOVING', 'THIN.', 'LEASH', 'HELP.', "DON'T", 'OFTEN,', 'INLETS.', 'CROSSED?', 'TEA.', 'BACK.']);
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
OV.hook = (u) => {
  const p = 1 + Math.sin(u * 5) * 0.015;
  txt("WHY WON'T BISCUIT", W / 2, 260, 84, '#ffffff', { scale: p });
  txt('CROSS THE ICE?', W / 2, 390, 132, '#7fd3ff', { scale: p, stroke: 26 });
  if (u > 0.5) { const [x, y] = proj(dog.root.position.clone().add(V(0, 1.45, 0))); chip('BISCUIT', clamp(x, 200, 880), clamp(y, 560, 1200), 54, '#14857f', '#fff', { scale: pop(u - 0.5), rot: -0.05 }); }
  if (u > 1.0) { const [x, y] = proj(man.root.position.clone().add(V(0, 2.55, 0))); chip('BRAMBLE', clamp(x, 200, 880), clamp(y, 560, 1200), 46, '#c8312a', '#fff', { scale: pop(u - 1.0), rot: 0.04 }); }
};
OV.rewind = (u) => {
  if (u < 0.9) { const a = 1 - sstep(0.6, 0.9, u); ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.fillStyle = '#fff'; for (let i = 0; i < 9; i++) ctx.fillRect(0, ((i * 241 + u * 2600) % H), W, 6 + (i % 3) * 4); ctx.restore();
    chip('◀◀ REWIND', W / 2, 300, 72, '#101828', '#ffffff', { scale: pop(u), alpha: a }); }
  if (u > 4.3) chip('NO ICE IS 100% SAFE', W / 2, 330, 60, '#e8362d', '#fff', { scale: pop(u - 4.3), rot: -0.03 });
};
OV.measure = (u) => {
  if (u < 0.3) return;
  const x = 200, y0 = 470, y1 = 1010, fill = ease((u - 3.4) / 1.4) * 5; const s = pop(u - 0.3);
  chip('ICE CHECK', x + 20, 400, 44, '#2f7fc1', '#fff', { scale: s });
  ctx.save(); ctx.globalAlpha = Math.min(1, s); ctx.fillStyle = 'rgba(10,20,40,0.6)'; roundRect(x - 40, y0, 80, y1 - y0, 22); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  const per = (y1 - y0 - 40) / 6; const fh = per * fill; ctx.fillStyle = '#9fdcff'; roundRect(x - 32, y0 + 8, 64, Math.max(fh, 1), 16); ctx.fill(); ctx.restore();
  for (let i = 0; i <= 6; i += 1) txt(`${i}"`, x + 62, y0 + 20 + per * i, 34, '#fff', { align: 'left', alpha: Math.min(1, s) });
  if (u > 2.0) { const y4 = y0 + 20 + per * 4; ctx.save(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 56, y4); ctx.lineTo(x + 56, y4); ctx.stroke(); ctx.restore();
    chip('4" = WALK', x + 250, y4, 46, '#ffd23f', '#0b0f1a', { scale: pop(u - 2.0) }); }
  if (u > 3.4) txt(`${fill.toFixed(0)}"`, x, y0 + 8 + fh + 52, 60, '#ffffff');
  if (u > 1.0 && u < 3.2) chip('CLEAR ICE', W / 2, 300, 50, '#7fc0e6', '#0b0f1a', { scale: pop(u - 1.0), rot: -0.05 });
};
OV.chart = (u) => {
  chip('SAME STRENGTH', W / 2, 250, 54, '#2f7fc1', '#fff', { scale: pop(u - 0.1) });
  const [xl, yl] = proj(V(-1.1, -0.5, 0.8)); chip('CLEAR ICE', clamp(xl, 220, 860), Math.min(yl + 40, 1180), 46, '#7fc0e6', '#0b0f1a', { scale: pop(u - 0.3) });
  if (u > 0.4) txt('4"', clamp(xl, 220, 860), Math.min(yl + 120, 1250), 72, '#ffffff', { scale: pop(u - 0.4) });
  if (u > 1.0) { const [xr, yr] = proj(V(1.1, -0.5, 0.8)); chip('WHITE ICE', clamp(xr, 220, 860), Math.min(yr + 40, 1180), 46, '#f2f6fa', '#0b0f1a', { scale: pop(u - 1.0) });
    txt(u > 4.0 ? '8"' : '4"', clamp(xr, 220, 860), Math.min(yr + 120, 1250), 72, u > 4.0 ? '#ffd23f' : '#ffffff', { scale: u > 4.0 ? pop(u - 4.0) : 1 }); }
  if (u > 2.3 && u < 4.0) chip('½ AS STRONG', W / 2 + 170, 520, 52, '#e8362d', '#fff', { scale: pop(u - 2.3), rot: 0.05 });
  if (u > 4.0) chip('DOUBLE IT  x2', W / 2 + 150, 520, 58, '#ffd23f', '#0b0f1a', { scale: pop(u - 4.0), rot: 0.05 });
};
OV.mistake = (u) => {
  if (u > 0.3) chip('THE MISTAKE:', W / 2, 270, 58, '#e8362d', '#fff', { scale: pop(u - 0.3), rot: -0.03 });
  if (u > 1.2) chip('CHECKED ONCE, AT THE SHORE', W / 2, 375, 46, '#101828', '#fff', { scale: pop(u - 1.2) });
};
OV.stop = (u) => {
  if (u > 1.3 && u < 2.6) { const [x, y] = proj(dog.root.position.clone().add(V(0, 1.4, 0))); chip('!', clamp(x, 120, 960), clamp(y, 450, 1250), 90, '#ffd23f', '#0b0f1a', { scale: pop(u - 1.3), rot: Math.sin(u * 20) * 0.08 }); }
  if (u > 2.6) { const [x, y] = proj(DSTOP.clone().sub(ROUTE2.clone().multiplyScalar(2.2))); chip('2 FT HERE', clamp(x, 220, 860), clamp(y, 450, 1200), 52, '#2fae5f', '#fff', { scale: pop(u - 2.6), rot: -0.04 }); }
  if (u > 4.1) { const [x, y] = proj(BSTOP.clone().add(V(0, 0, 0))); chip('1 IN THERE', clamp(x, 220, 860), clamp(y - 40, 450, 1200), 52, '#e8362d', '#fff', { scale: pop(u - 4.1), rot: 0.05 }); }
};
OV.inlet = (u) => {
  if (u < 3.9) {
    const [x, y] = proj(INLET.clone()); const s = pop(u - 0.4);
    if (u > 0.4) { arrow(clamp(x + 280, 200, 900), clamp(y - 200, 420, 1300), x + 50, y - 30, Math.min(1, s)); chip('STREAM INLET', clamp(x + 260, 240, 840), clamp(y - 265, 400, 1300), 54, '#ffd23f', '#0b0f1a', { scale: s, rot: 0.04 }); }
    if (u > 1.9) chip('MOVING WATER = THIN ICE', W / 2, 250, 50, '#e8362d', '#fff', { scale: pop(u - 1.9) });
  } else if (u < 4.6) chip('GOOD BOY!', W / 2, 330, 70, '#2fae5f', '#fff', { scale: pop(u - 3.95), rot: -0.04 });
};
OV.dog = (u) => {
  if (u > 0.4) chip('LEASH NEAR ICE', W / 2, 270, 60, '#14857f', '#fff', { scale: pop(u - 0.4), rot: -0.03 });
  if (u > 2.4) chip('DOG FELL IN?', W / 2, 400, 54, '#101828', '#fff', { scale: pop(u - 2.4) });
  if (u > 3.3) chip('CALL FOR HELP', W / 2 - 150, 520, 50, '#2fae5f', '#fff', { scale: pop(u - 3.3), rot: -0.04 });
  if (u > 4.3) chip("DON'T GO IN", W / 2 + 170, 620, 50, '#e8362d', '#fff', { scale: pop(u - 4.3), rot: 0.04 });
};
OV.end = (u) => {
  if (u > 0.3 && u < 2.9) { chip('CHECK OFTEN', W / 2 - 160, 280, 50, '#2f7fc1', '#fff', { scale: pop(u - 0.3), rot: -0.04 }); if (u > 1.3) chip('AVOID INLETS', W / 2 + 150, 380, 50, '#e8362d', '#fff', { scale: pop(u - 1.3), rot: 0.04 }); }
  if (u > 1.6 && u < 3.0) chip('*GLASSES FOG*', 280, 600, 40, '#ffffff', '#0b0f1a', { scale: pop(u - 1.6), rot: -0.08 });
  if (u > 3.0) { const s = pop(u - 3.0); txt('WOULD YOU', W / 2, 300, 104, '#fff', { scale: s }); txt('HAVE CROSSED?', W / 2, 425, 104, '#ffd23f', { scale: s }); chip('FOLLOW BRAMBLE + BISCUIT', W / 2, 560, 44, '#c8312a', '#fff', { scale: pop(u - 3.5) }); }
};

// ---------------- frame ----------------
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
  if (name !== 'hook') {
    const f = u * 30; const col = name === 'rewind' ? '255,255,255' : name === 'end' ? '0,0,0' : '255,255,255';
    const al = Math.max(0, 1 - f / 6) * (name === 'end' ? 1 : name === 'rewind' ? 0.9 : 0.55);
    if (al > 0) { ctx.fillStyle = `rgba(${col},${al})`; ctx.fillRect(0, 0, W, H); }
  }
  if (ctxFade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, ctxFade)})`; ctx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.renderThumb = () => {
  const bw = 1280, bh = 720; renderer.setSize(bw, bh, false); out.width = bw; out.height = bh; camera.aspect = bw / bh;
  hideAll(); S.hook(2.6, 2.6); faceAnim(man, 1, 0);
  const mid = BSTOP.clone().add(DSTOP).multiplyScalar(0.5), side = V(ROUTE2.z, 0, -ROUTE2.x);
  look(mid.clone().add(side.clone().multiplyScalar(5.6)).add(ROUTE2.clone().multiplyScalar(0.3)).add(V(0, 1.3, 0)), mid.clone().add(V(0, 1.15, 0)).add(side.clone().multiplyScalar(-1.6)).add(ROUTE2.clone().multiplyScalar(0.6)), 40);
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  const T = (s_, x, y, size, fill, sw, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s_, 0, 0); ctx.fillStyle = fill; ctx.fillText(s_, 0, 0); ctx.restore(); };
  T('THIN ICE!', 40, 110, 140, '#ffd23f', 26, -0.04); T('BISCUIT SAID NO', 50, 230, 72, '#ffffff', 16, -0.04);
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
