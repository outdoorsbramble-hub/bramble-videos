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
  ['hook', 0, 5.4], ['trek', 5.4, 12.6], ['probe', 12.6, 18.5], ['dig', 18.5, 25.0],
  ['science', 25.0, 31.8], ['vent', 31.8, 38.0], ['inside', 38.0, 46.4], ['night', 46.4, 52.6],
  ['hoof', 52.6, 58.2], ['morning', 58.2, 66.0]];
const VO = {
  hook: [0.4, 4.5, "This is Bramble. Tonight, he's sleeping inside a pile of snow. In a blizzard."],
  trek: [5.8, 6.44, 'Sounds mad, but fresh snow is up to ninety five percent trapped air. That makes it a brilliant insulator.'],
  probe: [12.9, 5.23, "Rule one: you need at least five feet of snow. Bramble's probe says ten. Perfect."],
  dig: [18.9, 4.93, 'Dig the door low, tunnel upward, and keep the walls and roof at least a foot thick.'],
  science: [25.4, 5.82, 'Why low? Warm air rises and stays up by the bed. Cold air sinks and drains out the door.'],
  vent: [32.1, 5.73, 'Then poke an air vent. Without one, your own breath fills the cave with carbon dioxide.'],
  inside: [38.4, 5.39, "A good snow cave can stay around freezing inside, even when it's minus forty outside."],
  forgot: [44.3, 1.7, 'But Bramble forgot one rule.'],
  night: [46.8, 5.66, 'At two in the morning, Gerald the moose wandered past. To him, the cave was just a snowdrift.'],
  whoa: [52.95, 1.06, 'WHOA! GERALD!'],
  moose: [54.4, 2.1, "Gerald's hoof went straight through the roof."],
  morning: [58.6, 5.43, 'The rule? Always mark your snow cave, so nobody walks on the roof. Would you sleep in one?'],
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
  head.add(box(0.16, 0.045, 0.03, 0x5a2410, 0, 0.12, 0.275));
  head.add(box(0.46, 0.22, 0.46, HAT, 0, 0.5, 0));
  head.add(box(0.48, 0.1, 0.48, HAT2, 0, 0.41, 0));
  head.add(mesh(new THREE.IcosahedronGeometry(0.11, 0), M(HAT2), 0, 0.68, 0));
  head.add(box(0.06, 0.06, 0.02, 0x1b1b1b, -0.1, 0.28, 0.215)); head.add(box(0.06, 0.06, 0.02, 0x1b1b1b, 0.1, 0.28, 0.215));
  head.add(box(0.12, 0.035, 0.03, BEARD, -0.1, 0.36, 0.215)); head.add(box(0.12, 0.035, 0.03, BEARD, 0.1, 0.36, 0.215));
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
  return { root, legL, legR, upper, head, armL, armR, pack, bag };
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
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.42);
  head.add(box(0.4, 0.34, 0.36, G, 0, 0, 0)); head.add(box(0.3, 0.14, 0.04, Wt, 0, -0.02, 0.18));
  head.add(box(0.22, 0.16, 0.2, Wt, 0, -0.08, 0.26)); head.add(box(0.09, 0.07, 0.06, 0x111111, 0, -0.03, 0.37));
  head.add(box(0.1, 0.03, 0.04, 0x111111, 0, -0.15, 0.36));
  for (const s of [-1, 1]) {
    head.add(box(0.08, 0.08, 0.02, 0x59c4ff, s * 0.1, 0.06, 0.19)); head.add(box(0.04, 0.05, 0.02, 0x101010, s * 0.1, 0.06, 0.2));
    const ear = mesh(new THREE.ConeGeometry(0.08, 0.2, 4), M(G), s * 0.12, 0.25, -0.03); ear.rotation.y = Math.PI / 4; head.add(ear);
  }
  head.add(box(0.26, 0.04, 0.03, Wt, 0, 0.12, 0.185));
  root.add(head);
  const tail = new THREE.Group(); tail.position.set(0, 0.72, -0.38); tail.add(box(0.1, 0.32, 0.1, G, 0, 0.14, 0)); const tip = box(0.11, 0.14, 0.1, Wt, 0, 0.32, 0.06); tail.add(tip); tail.rotation.x = -0.5; root.add(tail);
  return { root, legs, head, tail };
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
  sun.castShadow = true;
}
function setEntrance(k) { hole.visible = rim.visible = ramp.visible = k > 0.01; hole.scale.setScalar(Math.max(k, 0.01)); rim.scale.setScalar(Math.max(k, 0.01)); }
function placeMan(x, z, ry, sink = 0.25) { man.root.position.set(x, groundH(x, z) - sink, z); man.root.rotation.y = ry; }

function dogWalk(d, ph, amt = 0.6) { d.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * amt); }
function dogReset(d) { d.legs.forEach(l => l.rotation.set(0, 0, 0)); d.head.rotation.set(0, 0, 0); d.tail.rotation.set(-0.5, 0, 0); d.root.rotation.set(0, 0, 0); d.root.scale.setScalar(1); }
// ---------------- scenes ----------------
const S = {};
S.hook = (u, t) => {
  mood('dusk', V(0, 0, 2)); world.visible = cave.visible = man.root.visible = shovel2.visible = true;
  setEntrance(1); spoilL.visible = spoilR.visible = true; spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0); vent.visible = true;
  hole.material = B(0xffb35c); glow.intensity = 9; glow.position.set(0, 0.7, 5.3);
  placeMan(1.65, 5.0, -0.35, 0.2); pose(man, { aL: 0.1, aR: -0.2, hy: 0.25 });
  dog.root.visible = true; dogReset(dog); dog.root.position.set(2.7, -0.12, 5.5); dog.root.rotation.y = -0.6; dog.tail.rotation.z = Math.sin(t * 12) * 0.35; dog.head.rotation.set(-0.1, 0.3, 0);
  const k = ease(u / 5.0);
  look(V(lerp(9.5, 4.3, k), lerp(7.5, 2.0, k), lerp(20, 11.2, k)), V(lerp(0, 0.6, k), lerp(1.5, 1.5, k), lerp(0, 3.4, k)), 50);
  shake(0.02, t);
  snowPts.visible = streaks.visible = true; updateSnow(t, camera.position.clone().add(V(-2, 0, -8)), { wind: 9, fall: 2.5, box: 26, h: 18 });
};
S.trek = (u, t) => {
  mood('day', V(-7, 0, 15)); world.visible = cave.visible = man.root.visible = sled.visible = rope.visible = true;
  hole.material = holeMat;
  const P0 = V(-10.5, 0, 21), P1 = V(-5.2, 0, 12.6), dir = P1.clone().sub(P0).normalize();
  const sp = u / 7.2; const pos = P0.clone().lerp(P1, sp); pos.y = groundH(pos.x, pos.z);
  const ry = Math.atan2(dir.x, dir.z);
  const ph = u * 5.2;
  man.root.position.set(pos.x, pos.y - 0.3 + Math.abs(Math.sin(ph)) * 0.06, pos.z); man.root.rotation.y = ry;
  pose(man, { lL: Math.sin(ph) * 0.55, lR: -Math.sin(ph) * 0.55, aL: -Math.sin(ph) * 0.4, aR: Math.sin(ph) * 0.4 - 0.25, lean: 0.22, hx: -0.1 });
  const sp2 = pos.clone().sub(dir.clone().multiplyScalar(2.3)); sp2.y = groundH(sp2.x, sp2.z) - 0.05; sled.position.copy(sp2); sled.rotation.y = ry;
  const hip = man.root.position.clone().add(V(0, 0.95, 0)).sub(dir.clone().multiplyScalar(0.2)); const sf = sp2.clone().add(dir.clone().multiplyScalar(0.75)).add(V(0, 0.2, 0));
  ropeGeo.setFromPoints([hip, sf]);
  const right = V(dir.z, 0, -dir.x);
  for (let i = 0; i < prints.length; i++) {
    const d = (i + 1) * 0.42; const q = pos.clone().sub(dir.clone().multiplyScalar(d)).add(right.clone().multiplyScalar(i % 2 ? 0.17 : -0.17));
    const along_ = P0.distanceTo(pos) - d; prints[i].visible = along_ > -6; q.y = groundH(q.x, q.z) + 0.02; prints[i].position.copy(q);
  }
  dog.root.visible = true; dogReset(dog); const dp = pos.clone().add(dir.clone().multiplyScalar(1.3)).add(right.clone().multiplyScalar(1.0)); dp.y = groundH(dp.x, dp.z) - 0.12;
  dog.root.position.copy(dp); dog.root.position.y += Math.abs(Math.sin(u * 9)) * 0.05; dog.root.rotation.y = ry; dogWalk(dog, u * 9, 0.7); dog.tail.rotation.z = Math.sin(t * 10) * 0.3; dog.head.rotation.set(-0.1, Math.sin(u * 1.3) * 0.4, 0);
  const camPos = pos.clone().add(dir.clone().multiplyScalar(4.6)).add(right.clone().multiplyScalar(-3.4)).add(V(0, 1.4 + u * 0.08, 0));
  look(camPos, pos.clone().add(V(0, 1.1, 0)).add(dir.clone().multiplyScalar(-0.6)), 52);
  snowPts.visible = true; updateSnow(t, pos.clone().add(V(0, 2, 0)), { wind: 2, fall: 1.5, n: 1800, box: 22, h: 14 });
};
S.probe = (u, t) => {
  mood('day', V(0, 0, 5)); world.visible = cave.visible = man.root.visible = probe.visible = true; hole.material = holeMat;
  placeMan(-1.6, 7.2, 0.5, 0.2);
  const push = ease((u - 0.9) / 2.6); const bob = Math.sin(u * 9) * 0.05 * (push > 0 && push < 1 ? 1 : 0);
  pose(man, { aL: -0.75 - push * 0.15 + bob, aR: -0.75 - push * 0.15 - bob, aLz: 0.25, aRz: -0.25, lean: 0.12 + push * 0.25, hx: 0.35 });
  const fwd = V(Math.sin(0.5), 0, Math.cos(0.5));
  const pp = man.root.position.clone().add(fwd.clone().multiplyScalar(0.62)); probe.position.set(pp.x, 0.02 - push * 2.75 + 0.35 * (1 - sstep(0.3, 0.9, u)), pp.z);
  dog.root.visible = true; dogReset(dog); dog.root.position.set(pp.x - 0.95, -0.1, pp.z - 0.35); dog.root.rotation.y = 1.9; dog.head.rotation.set(0.45 + Math.sin(u * 14) * 0.06, 0, 0); dog.tail.rotation.z = Math.sin(t * 11) * 0.3;
  const k = ease(u / 5.9);
  look(V(lerp(2.4, 1.5, k), lerp(1.9, 1.5, k), lerp(12.6, 11.6, k)), V(-1.1, lerp(1.0, 0.7, k), 7.3), 48);
  snowPts.visible = true; updateSnow(t, V(-1, 2, 8), { wind: 2, fall: 1.4, n: 1600, box: 20, h: 14 });
};
const DIG_PERIOD = 0.55;
S.dig = (u, t) => {
  mood('day', V(0, 0, 4)); world.visible = cave.visible = man.root.visible = true; hole.material = holeMat;
  const prog = sstep(0.2, 5.3, u); setEntrance(0.15 + prog * 0.85); spoilL.visible = spoilR.visible = true;
  spoilL.scale.set(0.3 + prog, 0.15 + prog * 0.65, 0.3 + prog * 0.8); spoilR.scale.set(0.3 + prog * 0.9, 0.15 + prog * 0.6, 0.3 + prog * 0.7);
  shovel.visible = true; shovel.rotation.x = 0.9;
  const crawl = sstep(5.55, 6.45, u);
  const ph = (u / DIG_PERIOD) * Math.PI * 2; const sw = (Math.sin(ph) + 1) / 2;
  man.root.position.set(0.15, -0.15 - crawl * 0.9, lerp(6.0 - prog * 0.6, 3.8, crawl)); man.root.rotation.y = Math.PI + 0.12 * Math.sin(ph * 0.5);
  if (crawl > 0) { pose(man, { lean: 1.2, aL: -2.6, aR: -2.6, lL: Math.sin(u * 12) * 0.3, lR: -Math.sin(u * 12) * 0.3 }); shovel.visible = false; }
  else pose(man, { aL: lerp(-0.5, -1.5, sw), aR: lerp(-0.5, -1.6, sw), aLz: 0.3, aRz: -0.2, lean: lerp(0.55, 0.15, sw), twist: lerp(0.2, -0.25, sw), lL: 0.2, lR: -0.15 });
  // chunks thrown at each swing top
  const nThrow = Math.floor(u / DIG_PERIOD);
  let ci = 0;
  for (let k = Math.max(0, nThrow - 2); k <= nThrow && u < 5.5; k++) {
    const tk = k * DIG_PERIOD + DIG_PERIOD * 0.25; const dt = u - tk; const side = k % 2 ? 1 : -1;
    for (let j = 0; j < 5 && ci < chunks.length; j++, ci++) {
      const c = chunks[ci]; if (dt < 0 || dt > 1.1) { c.visible = false; continue; }
      const vx = side * (2.6 + hash(k, j) * 1.8), vy = 3.2 + hash(j, k) * 1.6, vz = 0.8 + hash(k + 3, j) * 1.4;
      const y = 1.3 + vy * dt - 4.9 * dt * dt; c.visible = y > 0;
      c.position.set(0.2 + vx * dt, Math.max(y, 0), 5.0 + vz * dt); c.rotation.set(dt * 5 + j, dt * 4, 0); c.scale.setScalar(0.7 + hash(j, k + 1) * 0.8);
    }
  }
  dog.root.visible = true; dogReset(dog); dog.root.position.set(-1.7, -0.1, 6.3); dog.root.rotation.y = 2.6; dog.root.rotation.x = 0.25;
  dog.legs[0].rotation.x = -1.0 + Math.sin(u * 22) * 0.6; dog.legs[1].rotation.x = -1.0 - Math.sin(u * 22) * 0.6; dog.head.rotation.set(0.4, 0, 0); dog.tail.rotation.z = Math.sin(t * 14) * 0.4;
  const k = ease(u / 6.5);
  look(V(lerp(6.2, 4.4, k), lerp(2.6, 1.9, k), lerp(10.0, 9.4, k)), V(lerp(0.4, 0.1, k), 1.0, 4.9), 50);
  snowPts.visible = true; updateSnow(t, V(0, 2, 7), { wind: 2.5, fall: 1.5, n: 1500, box: 20, h: 14 });
};
S.science = (u, t) => {
  mood('studio', V(1, 0, 1.5)); dio.visible = true; sun.castShadow = true;
  const m = dioMan; m.root.position.set(-0.45, -0.5, 1.5); m.root.rotation.set(0, Math.PI / 2, 0); m.bag.visible = true; m.legL.visible = m.legR.visible = false; m.pack.visible = false;
  pose(m, { lean: -1.42, aL: 0, aR: 0, hy: -0.3 + Math.sin(u) * 0.1 });
  dioDog.root.position.set(-0.6, -0.09, 0.55); dioDog.root.rotation.y = Math.PI / 2; dioDog.head.rotation.set(0.2, 0, 0);
  dioCandle.position.set(1.1, 0.25, 0.6); const fl = 1 + Math.sin(t * 23) * 0.12 + Math.sin(t * 37) * 0.08; dioCandle.flame.scale.set(1, fl, 1);
  candleL.position.set(1.1, 0.8, 1.0); candleL.intensity = 4.5 * fl;
  const wv = sstep(0.7, 1.5, u), cv = sstep(3.0, 3.8, u);
  warmDots.forEach((d, i) => { const s = (i / warmDots.length + u * 0.12) % 1; const a = s * Math.PI * 2; d.visible = wv > 0; d.scale.setScalar(wv);
    d.position.set(0.05 + Math.cos(a) * 1.25, 1.15 + Math.sin(a) * 0.42 + Math.sin(i) * 0.06, 0.6 + (i % 4) * 0.55); });
  coldDots.forEach((d, i) => { const s = (i / coldDots.length + u * 0.17) % 1; const [x, y] = along(coldPath, s); d.visible = cv > 0; d.scale.setScalar(cv); d.position.set(x, y, 0.7 + (i % 4) * 0.5); });
  const zin = ease(u / 1.1), pan = ease((u - 2.8) / 1.5), wide = ease((u - 5.4) / 1.3);
  const cx = lerp(lerp(0.3, 3.3, pan), 0.4, wide), cz = lerp(lerp(26, 12.5, zin), 27, wide);
  look(V(cx, lerp(3.4, 2.4, zin), cz), V(cx, lerp(0.6, 0.35, zin), 1.2), 44);
};
S.vent = (u, t) => {
  mood('day', V(0, 2, 0)); world.visible = cave.visible = true; setEntrance(1); hole.material = holeMat; spoilL.visible = spoilR.visible = true;
  spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0);
  const pokes = [0.9, 1.6, 2.3]; let tip = 0, grow = 0;
  pokes.forEach((p, i) => { const d = u - p; if (d > 0 && d < 0.5) tip = Math.max(tip, Math.sin(d / 0.5 * Math.PI)); if (d > 0.15) grow = (i + 1) / 3; });
  vent.visible = grow > 0; vent.scale.setScalar(0.4 + grow * 0.8);
  probe.visible = tip > 0.01; const vp = vent.position; probe.position.set(vp.x, vp.y - 3.6 + tip * 0.9, vp.z); probe.rotation.set(0, 0, 0.05);
  let ci = 0;
  pokes.forEach((p, k) => { const dt = u - p - 0.12; for (let j = 0; j < 6; j++, ci++) { const c = chunks[ci]; if (dt < 0 || dt > 0.8) { c.visible = false; continue; }
    const a = j / 6 * 6.28 + k; const y = vp.y + 2.2 * dt - 4.9 * dt * dt; c.visible = y > vp.y - 0.4; c.scale.setScalar(0.35);
    c.position.set(vp.x + Math.cos(a) * dt * 1.4, y, vp.z + Math.sin(a) * dt * 1.4); } });
  // steam puff from the vent
  puffs.forEach((c, j) => { const s = ((u - 2.8) * 0.45 + j / 10) % 1; c.visible = u > 2.8; c.material.opacity = 0.6 * (1 - s) * sstep(2.8, 3.3, u);
    c.position.set(vp.x + Math.sin(j * 2 + u) * 0.3 * s, vp.y + 0.1 + s * 1.6, vp.z + s * 0.5); c.scale.setScalar(0.6 + s * 2.2); });
  const k = ease(u / 5);
  look(V(lerp(2.2, 3.0, k), lerp(3.5, 3.6, k), lerp(3.9, 5.2, k)), V(0.35, lerp(3.1, 3.3, k), 0.3), 46);
  snowPts.visible = true; updateSnow(t, V(0, 4, 3), { wind: 2.5, fall: 1.4, n: 1500, box: 18, h: 12 });
};
function interiorBase(t, lit = 1) {
  mood('cave', V(0, 0, 0)); inner.visible = true; sun.castShadow = false;
  const fl = 1 + Math.sin(t * 23) * 0.1 + Math.sin(t * 37) * 0.07 + Math.sin(t * 7) * 0.05; inCandle.flame.scale.set(1, fl, 1);
  candleL.position.set(-0.8, 1.05, 1.15); candleL.intensity = 8 * fl * lit;
  dome.visible = true; domeHoled.visible = false; rimChunks.visible = false; hoofLeg.visible = false; peekHead.visible = false;
  return fl;
}
S.inside = (u, t) => {
  interiorBase(t); const m = inMan; mug.visible = true;
  m.root.position.set(-0.3, -0.55, -0.4); m.root.rotation.set(0, 0.8, 0); m.bag.visible = true; m.legL.visible = m.legR.visible = false; m.pack.visible = false;
  const sip = sstep(2.7, 3.2, u) - sstep(3.9, 4.4, u); lensMat.opacity = 0.85 * (sstep(2.9, 3.3, u) - sstep(4.8, 5.8, u));
  const shock = sstep(6.1, 6.4, u);
  pose(m, { aR: -1.15 - sip * 0.6, aRz: 0.15, aL: -0.4, hx: 0.05 - sip * 0.2, hy: lerp(0.25, 0.05, shock) });
  inDog.root.position.set(-1.25, -0.1, 0.45); inDog.root.rotation.set(0, 1.2, 0); inDog.legs.forEach(l => l.visible = false); inDog.root.scale.setScalar(1);
  inDog.head.rotation.set(lerp(0.25, -0.15, shock), lerp(0, 0.5, shock), 0); inDog.tail.rotation.set(-0.5, 0, Math.sin(t * 6) * 0.2);
  const mp = new THREE.Vector3(); mug.getWorldPosition(mp);
  steam.forEach((s, i) => { const k = (u * 0.5 + i / steam.length) % 1; s.visible = true; s.position.set(mp.x + Math.sin(i * 3 + u * 2) * 0.06, mp.y + 0.12 + k * 0.7, mp.z); s.scale.setScalar(0.6 + k * 1.5); s.material.opacity = 0.45 * (1 - k); });
  const k = ease(u / 6), z = ease((u - 6.0) / 0.5);
  look(V(lerp(lerp(2.05, 1.8, k), 1.2, z), lerp(lerp(0.95, 0.9, k), 1.15, z), lerp(lerp(1.7, 1.5, k), 1.0, z)), V(lerp(-0.4, -0.3, z), lerp(0.7, 1.05, z), lerp(-0.5, -0.4, z)), lerp(70, 58, z));
};
S.night = (u, t) => {
  mood('night', V(0, 0, 2)); world.visible = cave.visible = moose.root.visible = true; setEntrance(1); vent.visible = true; vent.scale.setScalar(1.2);
  spoilL.visible = spoilR.visible = true; spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0);
  hole.material = B(0xffa14a); glow.intensity = 14; glow.position.set(0, 0.6, 5.4);
  // moose path: walks in from the left and climbs onto the roof
  const s = clamp(u / 5.6); const x = lerp(-13, 0.0, s), z = lerp(3.0, -0.2, s);
  const ground = Math.max(groundH(x, z), moundH(x, z) - 0.15);
  moose.root.position.set(x, ground - 0.1, z); moose.root.rotation.set(-Math.atan2(moundH(x + 0.6, z) - moundH(x - 0.6, z), 1.2) * 0.6 * (x > -4.6 ? 1 : 0), Math.PI / 2 - 0.25, 0);
  mooseWalk(moose, u * 4.2, u < 5.6 ? 0.45 : 0.05); moose.head.rotation.set(Math.sin(u * 2) * 0.06 + (u > 5.6 ? 0.35 : 0), 0, 0);
  const k = ease(u / 6.2);
  look(V(lerp(6.5, 5.0, k), lerp(1.3, 1.7, k), lerp(14.5, 12.0, k)), V(lerp(-2.5, -0.2, k), lerp(2.2, 3.2, k), 1.5), 52);
  snowPts.visible = streaks.visible = true; updateSnow(t, V(0, 3, 7), { wind: 6, fall: 2.0, box: 24, h: 16 });
};
S.hoof = (u, t) => {
  const fl = interiorBase(t, 0.85); const m = inMan; mug.visible = false;
  const broke = u > 0.22; dome.visible = !broke; domeHoled.visible = broke; rimChunks.visible = broke;
  m.root.position.set(-0.05, -0.55, 0.65); m.root.rotation.set(0, 0.45, 0); m.bag.visible = true; m.legL.visible = m.legR.visible = false; m.pack.visible = false;
  const sit = easeOut((u - 0.3) / 0.35);
  pose(m, { lean: lerp(-1.42, -0.15, sit), aL: lerp(0, -2.3, sit), aR: lerp(0, -2.1, sit), aLz: lerp(0.08, 0.6, sit), aRz: lerp(-0.08, -0.6, sit), hx: lerp(0, -0.55, sit) });
  inDog.legs.forEach(l => l.visible = true); inDog.root.scale.setScalar(1); const bark = u > 0.35 ? Math.max(0, Math.sin(u * 14)) : 0;
  inDog.root.position.set(-1.15, bark * 0.08, 0.15); inDog.root.rotation.set(0, 0.9, 0); inDog.head.rotation.set(-0.5 - bark * 0.2, -0.3, 0); inDog.tail.rotation.set(-0.9, 0, 0);
  // hoof punches down, pauses, pulls out
  const down = easeOut((u - 0.18) / 0.12) - ease((u - 1.7) / 0.5);
  hoofLeg.visible = u > 0.15 && u < 2.3; hoofLeg.position.set(0.12, lerp(holeY + 0.6, holeY - 1.05, down), -0.05); hoofLeg.rotation.set(0.1, 0, Math.sin(u * 30) * 0.03 * (u < 1.7 ? 1 : 0));
  let ci = 0;
  for (let j = 0; j < 22; j++, ci++) { const c = chunks[ci]; const dt = u - 0.22 - hash(j, 9) * 0.25; c.material = M(0xe2edf8, { emissive: 0x4a5a70 });
    if (dt < 0 || dt > 1.4) { c.visible = false; continue; }
    const a = j * 2.4; const y = holeY - 4.9 * dt * dt; c.visible = true;
    c.position.set(0.1 + Math.cos(a) * (0.25 + dt * 0.5), Math.max(y, 0.05 + hash(j, 2) * 0.05), -0.05 + Math.sin(a) * (0.25 + dt * 0.5)); c.scale.setScalar(0.5 + hash(j, 4)); c.rotation.set(dt * 6, j, 0); }
  // the moose peeks down through the hole
  const peek = easeOut((u - 2.6) / 0.7);
  peekHead.visible = u > 2.6; peekHead.position.set(0.05, holeY + 1.6 - peek * 0.95, -0.1);
  peekLight.intensity = u > 2.6 ? 5 : 0; peekLight.position.set(0.1, holeY - 0.5, 0.1);
  // snowflakes drifting through the hole
  snowPts.visible = broke; updateSnow(t, V(0.1, holeY - 0.9, -0.05), { wind: 0.2, fall: 0.9, n: 70, box: 1.0, h: 2.2 });
  const up = sstep(2.1, 2.6, u);
  if (up < 0.5) look(V(1.9, 0.6, 1.9), V(-0.1, 1.2, -0.1), 76);
  else look(V(0.95, 0.5, -1.7), V(0.05, holeY - 0.1, -0.15), 70);
  if (u > 2.6) peekHead.lookAt(camera.position);
  if (u > 0.2 && u < 1.2) shake(0.035 * (1 - (u - 0.2)), t);
};
S.morning = (u, t) => {
  mood('dawn', V(0, 0, 3)); world.visible = cave.visible = man.root.visible = moose.root.visible = shovel2.visible = true; setEntrance(1); hole.material = holeMat;
  spoilL.visible = spoilR.visible = true; spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0); vent.visible = true; patch.visible = true;
  const out_ = ease(u / 1.6), stand = ease((u - 1.5) / 0.8), stretch = sstep(2.9, 3.3, u) - sstep(3.9, 4.3, u), wave = sstep(4.6, 5.0, u);
  poles.visible = u > 2.0; poles.scale.setScalar(Math.max(0.01, pop(u - 2.0)));
  dog.root.visible = true; dogReset(dog); const dg = ease((u - 0.8) / 1.2); dog.root.position.set(lerp(0.1, 1.15, dg), lerp(-0.5, -0.1, dg), lerp(4.0, 6.5, dg)); dog.root.rotation.y = lerp(0, 0.5, dg);
  if (dg > 0 && dg < 1) dogWalk(dog, u * 12, 0.7); dog.tail.rotation.z = Math.sin(t * 12) * 0.4; dog.head.rotation.set(-0.15, 0.4 * dg, 0);
  man.root.position.set(0.1, lerp(-0.9, -0.15, out_), lerp(3.9, 6.2, out_)); man.root.rotation.set(0, lerp(0, -0.25, stand), 0);
  pose(man, { lean: lerp(1.2, 0, stand), aL: lerp(-2.6, 0, stand) - stretch * 2.9, aR: lerp(-2.6, 0, stand) - stretch * 2.9 - wave * 2.6 + wave * Math.sin(u * 10) * 0.25,
    aLz: 0.08 + stretch * 0.3, aRz: -0.08 - stretch * 0.3 - wave * 0.4, lL: (1 - stand) * Math.sin(u * 10) * 0.3, lR: -(1 - stand) * Math.sin(u * 10) * 0.3, hx: -stretch * 0.3 });
  const ms = u * 0.12; moose.root.position.set(lerp(-14, -19, ms), groundH(-16, -14) - 0.1, lerp(-12, -17, ms)); moose.root.rotation.set(0, Math.PI + 0.75, 0); mooseWalk(moose, u * 3.5);
  const k = ease((u - 0.3) / 7.3);
  look(V(lerp(2.0, 7.0, k), lerp(0.9, 4.8, k), lerp(9.3, 15.5, k)), V(lerp(0.2, -1.5, k), lerp(0.9, 1.5, k), lerp(4.8, 1.0, k)), 50);
};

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
const HIL = new Set(['BRAMBLE.', 'BLIZZARD.', 'NINETY', 'FIVE', 'PERCENT', 'AIR.', 'INSULATOR.', 'FEET', 'TEN.', 'FOOT', 'THICK.', 'VENT.', 'CARBON', 'DIOXIDE.', 'FORTY', 'FORGOT', 'RULE.', 'GERALD', 'GERALD!', "GERALD'S", 'MARK', 'SNOWDRIFT.', 'ROOF.', 'FREEZING', 'NINETY', 'MILE', 'NO', 'TENT.', 'SHOVEL.', 'DEEPEST', 'TEN', 'FEET', 'PERFECT.', 'LOW,', 'DOME.', 'WARM', 'RISES', 'COLD', 'SINKS', 'AIR', 'HOLE', 'NOT', 'OPTIONAL.', 'CANDLE,', 'FREEZING', 'MINUS', 'TWENTY.', 'TWO', 'ROOF.', 'MOOSE.', 'HOOF', 'CEILING.', 'SUNRISE.', 'WHOA!']);
const CAP = [];
for (const k in VO) {
  const [t0, d, s] = VO[k]; const words = s.toUpperCase().split(' '); const chunksW = []; let cur = [];
  for (const w of words) { cur.push(w); const len = cur.join(' ').length; if (cur.length >= 3 || len > 13 || /[.,?!]$/.test(w)) { chunksW.push(cur); cur = []; } }
  if (cur.length) chunksW.push(cur);
  const tot = chunksW.reduce((a, c) => a + c.join(' ').length + 3, 0); let tt = t0;
  for (const c of chunksW) { const dd = d * (c.join(' ').length + 3) / tot; CAP.push([tt, tt + dd, c, k === 'whoa']); tt += dd; }
}
let vign;
function vignette() {
  if (!vign) { vign = document.createElement('canvas'); vign.width = W; vign.height = H; const x = vign.getContext('2d'); const g = x.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.48, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  ctx.drawImage(vign, 0, 0);
}
function captions(t) {
  for (const [a, b, words, loud] of CAP) {
    if (t < a || t >= b) continue;
    const sc_ = pop(t - a); const size = loud ? 104 : 82;
    ctx.save(); ctx.font = `${size}px ${FONT}`;
    const parts = words.map(w => ({ w, wd: ctx.measureText(w + ' ').width })); const total = parts.reduce((s, p) => s + p.wd, 0) - ctx.measureText(' ').width;
    ctx.restore();
    ctx.save(); ctx.translate(W / 2, 1330); ctx.scale(sc_, sc_);
    let x = -total / 2;
    for (const p of parts) { txt(p.w, x, 0, size, loud ? '#ff5a3c' : (HIL.has(p.w) ? '#ffd23f' : '#ffffff'), { align: 'left', stroke: size * 0.2 }); x += p.wd; }
    ctx.restore();
  }
}
const OV = {};
OV.hook = (u) => {
  const p = 1 + Math.sin(u * 5) * 0.02;
  txt('SLEEPING IN A', W / 2, 250, 78, '#ffffff', { scale: p });
  txt('SNOW CAVE', W / 2, 380, 168, '#ffffff', { scale: p, stroke: 30 });
  txt('IN A BLIZZARD', W / 2, 510, 92, '#7fd3ff', { scale: p });
  chip('EPISODE 1', W / 2 - 200, 650, 54, '#14857f', '#fff', { rot: -0.05 });
  if (u > 0.4) { const [x, y] = proj(man.root.position.clone().add(V(0, 2.9, 0))); chip('BRAMBLE', clamp(x, 220, 860), y - 40, 50, '#c8312a', '#fff', { scale: pop(u - 0.4) }); }
};
OV.trek = (u) => { if (u > 1.0) chip('SNOW = UP TO 95% AIR', W / 2, 300, 58, '#2f7fc1', '#fff', { scale: pop(u - 3.2 > 0 ? u - 3.2 : -1) }); };
OV.probe = (u) => {
  const push = ease((u - 0.9) / 2.6); const x = 920, y0 = 470, y1 = 1080;
  chip('SNOW DEPTH', x - 30, 400, 40, '#2f7fc1');
  ctx.save(); ctx.fillStyle = 'rgba(10,20,40,0.55)'; roundRect(x - 34, y0, 68, y1 - y0, 20); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#0b0f1a'; ctx.stroke();
  ctx.fillStyle = '#7fd3ff'; const fh = (y1 - y0 - 12) * push; roundRect(x - 28, y0 + 6, 56, Math.max(fh, 1), 16); ctx.fill(); ctx.restore();
  for (let i = 0; i <= 10; i += 2) txt(`${i}`, x - 70, y0 + 20 + (y1 - y0 - 40) * i / 10, 34, '#fff', { align: 'right' });
  const y5 = y0 + 20 + (y1 - y0 - 40) * 0.5; ctx.save(); ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - 50, y5); ctx.lineTo(x + 50, y5); ctx.stroke(); ctx.restore();
  if (u > 0.6) chip('MIN 5 FT', x - 210, y5, 40, '#e8362d', '#fff', { scale: pop(u - 0.6) });
  txt(`${Math.round(push * 10)} FT`, x, y0 + 6 + fh + 50, 52, '#ffd23f');
  if (u > 4.9) chip('PERFECT!', W / 2 - 120, 560, 84, '#2fae5f', '#fff', { rot: -0.08, scale: pop(u - 4.9) });
};
OV.dig = (u) => {
  if (u > 0.3) { chip('TIMELAPSE', 230, 260, 46, '#e8362d', '#fff', { scale: pop(u - 0.3) }); const h = clamp(u / 6.5) * 3; txt(`+${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')} HRS`, 230, 350, 56, '#ffffff', { alpha: sstep(0.3, 0.6, u) }); }
  if (u > 0.8) chip('DOOR LOW', 760, 470, 54, '#2f7fc1', '#fff', { scale: pop(u - 0.8), rot: 0.04 });
  if (u > 3.0) chip('WALLS + ROOF 1 FT THICK', W / 2, 590, 54, '#14857f', '#fff', { scale: pop(u - 3.0) });
};
OV.science = (u) => {
  chip('HOW IT WORKS', W / 2, 250, 56, '#2f7fc1', '#fff', { scale: pop(u - 0.1) });
  if (u > 0.8) { const [x, y] = proj(V(0.05, 2.1, 1.5)); chip('WARM AIR STAYS UP', clamp(x, 300, 780), y - 110, 48, '#ff8a2a', '#fff', { scale: pop(u - 0.8) }); }
  if (u > 3.2) { const [x, y] = proj(V(3.6, -0.6, 2.4)); chip('COLD AIR SINKS OUT', clamp(x, 300, 780), y - 190, 48, '#2a9cff', '#fff', { scale: pop(u - 3.2) }); }
};
OV.vent = (u) => {
  if (u > 2.4) {
    const [x, y] = proj(vent.position.clone().add(V(0, 0.1, 0))); const s = pop(u - 2.4);
    ctx.save(); ctx.globalAlpha = Math.min(1, s); ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 230, y - 300); ctx.lineTo(x + 40, y - 50); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    chip('AIR VENT', x + 250, y - 360, 64, '#ffd23f', '#0b0f1a', { scale: s, rot: 0.05 });
  }
  if (u > 3.9) chip('LETS CO2 ESCAPE', W / 2, 300, 56, '#e8362d', '#fff', { scale: pop(u - 3.9) });
};
OV.inside = (u) => {
  if (u > 6.0) { chip('HE FORGOT ONE RULE...', W / 2, 300, 62, '#e8362d', '#fff', { scale: pop(u - 6.1), rot: -0.04 }); return; }
  if (u > 2.2) chip('INSIDE  ~32°F / 0°C', W / 2, 260, 54, '#ff8a2a', '#fff', { scale: pop(u - 2.2) });
  if (u > 4.2) chip('OUTSIDE  -40°F / -40°C', W / 2, 380, 54, '#2a9cff', '#fff', { scale: pop(u - 4.2) });
  if (u > 3.0 && u < 5.4) chip('*GLASSES FOG*', 300, 560, 40, '#ffffff', '#0b0f1a', { scale: pop(u - 3.0), rot: -0.08 });
};
OV.night = (u) => {
  const blink = Math.floor(u * 2) % 2 ? ':' : ' ';
  if (u > 0.25) { const s = pop(u - 0.25); chip(`2${blink}00 AM`, W / 2, 300, 96, '#101828', '#ff4d4d', { scale: s }); }
  if (u > 1.6) { const [x, y] = proj(moose.root.position.clone().add(V(0, 3.9, 0))); chip('GERALD', clamp(x, 200, 880), clamp(y, 450, 1500) - 30, 58, '#6b3f22', '#fff', { scale: pop(u - 1.6) }); }
};
OV.hoof = (u) => {
  if (u > 0.22 && u < 2.2) { const j = (u < 1.2 ? 1 : 0.3); txt('GERALD!!', W / 2 + Math.sin(u * 70) * 10 * j, 330 + Math.sin(u * 53) * 8 * j, 180, '#ffd23f', { rot: -0.08, scale: pop(u - 0.22), stroke: 34 }); }
  if (u > 0.5 && u < 2.0) chip('WOOF! WOOF!', 300, 700, 50, '#ffffff', '#0b0f1a', { rot: -0.1, scale: pop(u - 0.5) });
};
OV.morning = (u) => {
  if (u > 2.0 && u < 4.8) {
    const [x, y] = proj(poles.position.clone().add(V(0, 1.6, 0)));
    chip('MARK YOUR ROOF!', clamp(x, 300, 780), y - 120, 66, '#ff6a13', '#fff', { scale: pop(u - 2.0), rot: -0.04 });
  }
  if (u > 4.8) { const s = pop(u - 4.8); txt('WOULD YOU', W / 2, 460, 110, '#fff', { scale: s }); txt('SLEEP IN ONE?', W / 2, 590, 120, '#ffd23f', { scale: s }); chip('FOLLOW FOR EP 2', W / 2, 740, 50, '#c8312a', '#fff', { scale: pop(u - 5.3) }); }
};

// ---------------- frame ----------------
window.renderAt = (t) => {
  let sc_ = SCENES.find(s => t >= s[1] && t < s[2]) || SCENES[SCENES.length - 1];
  const [name, a] = sc_; const u = t - a;
  hideAll(); S[name](u, t);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  vignette();
  if (OV[name]) OV[name](u);
  captions(t);
  if (name !== 'hook') {
    const f = u * 30; let al = 0, col = '255,255,255';
    if (name === 'night' || name === 'science') col = name === 'night' ? '0,0,0' : '255,255,255';
    al = Math.max(0, 1 - f / 6) * (name === 'night' ? 1 : 0.8);
    if (al > 0) { ctx.fillStyle = `rgba(${col},${al})`; ctx.fillRect(0, 0, W, H); }
  }
  if (name === 'morning' && u > 7.4) { ctx.fillStyle = `rgba(0,0,0,${(u - 7.4) / 0.4})`; ctx.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', 0.92);
};
window.renderThumb = () => {
  const bw = 1280, bh = 720; renderer.setSize(bw, bh, false); out.width = bw; out.height = bh; camera.aspect = bw / bh;
  hideAll(); mood('night', V(0, 0, 2)); world.visible = cave.visible = moose.root.visible = man.root.visible = dog.root.visible = true; setEntrance(1);
  spoilL.visible = spoilR.visible = true; spoilL.scale.set(1.3, 0.8, 1.1); spoilR.scale.set(1.2, 0.75, 1.0);
  hole.material = B(0xffa14a); glow.intensity = 16; glow.position.set(0, 0.8, 5.6);
  moose.root.position.set(-0.6, moundH(-0.6, 0) - 0.25, 0); moose.root.rotation.set(0, Math.PI / 2 - 0.5, 0); mooseWalk(moose, 1.2, 0.35); moose.head.rotation.set(0.25, 0.35, 0);
  placeMan(2.6, 5.4, 0.5, 0.15); pose(man, { aL: -2.9, aR: -2.9, aLz: 0.5, aRz: -0.5, hx: -0.35, hy: -0.5 }); hemi.intensity = 1.7; lensMat.opacity = 0;
  dogReset(dog); dog.root.position.set(3.7, -0.1, 5.6); dog.root.rotation.y = -0.4; dog.head.rotation.set(-0.5, 0, 0);
  snowPts.visible = true; look(V(6.2, 2.4, 13.2), V(-1.6, 2.4, 2.6), 44); updateSnow(3, V(2, 3, 8), { wind: 3, fall: 2, box: 20, h: 14, n: 1500 });
  renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0);
  const T = (s_, x, y, size, fill, sw, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = sw; ctx.strokeStyle = '#0b0f1a'; ctx.strokeText(s_, 0, 0); ctx.fillStyle = fill; ctx.fillText(s_, 0, 0); ctx.restore(); };
  T('MOOSE', 40, 470, 150, '#ffd23f', 26, -0.05); T('ON MY ROOF!', 50, 600, 96, '#ffffff', 20, -0.05);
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
