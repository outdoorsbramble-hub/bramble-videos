// ep32 Why does your car bonnet have two catches? — music-hook format (owner 2026-12-27; kit engine/beat, reference episodes/sample-beat).
// One scene per bar (64 frames = 2.133 s, 112.5 BPM, NEW 'gallop' drums + NEW 'brass' lead, F# minor). Drop at 6.4 s (bar 3).
// HOOK LAB change vs ep29-ep31: FIRST LINE = the curiosity question about an object people own ("Why does your bonnet have two catches?"), like the old
// format's frame-0 title question (IG skip 18-26 %), instead of a line describing the danger. Frame 0: from the back seat, the bonnet is already flying up and
// slams into the windscreen at 0.2 s in front of the two people in the car (owner 2026-12-28: physical hit, everyone moving).
// Sets: MOTORWAY along +z at the origin (UK: we drive on the left, our lanes at +x), STUDIO at x +300, DRIVEWAY at x -300, CAR PARK at x -300 z +120.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/ep32-bonnet-catches/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const STU = v3(300, 0, 0), DRV = v3(-300, 0, 0), CPK = v3(-300, 0, 140);
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.05, ...o });
function add(par, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
function tex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } t.anisotropy = 8; return t; }
function grad(top, hor) { return tex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }
function quad(par, a, b, c, d, m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); par.add(o); return o; }
function rod(par, a, b, r, m) { const d = b.clone().sub(a), o = add(par, new THREE.CylinderGeometry(r, r, d.length(), 10), m); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return o; }
let K = {}, LL = null;
const near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
const cam = (L, E, T, fov = 50) => L.look(E, T, fov);

// ================= the car (local: faces +z, ground y 0, 4.2 m long; UK right-hand drive: driver at x -0.37) =================
// bonnet hinged at the windscreen end (z 0.76) and opening at the FRONT; catch 1 = jaw on the slam panel holding a striker loop; catch 2 = safety hook
const HZ = 0.76, HY = 0.935, LIE = 2.72; // hinge; bonnet angle when flipped flat onto the windscreen (rad)
class Car {
  constructor(par, pos, o = {}) {
    const g = (this.g = new THREE.Group()); g.position.copy(pos); par.add(g); this.o = o;
    const paint = (this.paint = mat(o.color ?? 0xd8322a, { roughness: 0.35, metalness: 0.12 })), dark = mat(0x16181c, { roughness: 0.8 }), trim = mat(0x2a2d33, { roughness: 0.6 });
    const P = [[-2.08, 0.36], [2.06, 0.36], [2.12, 0.5], [2.1, 0.74], [2.0, 0.85], [HZ + 0.02, HY - 0.005], [HZ - 0.05, 0.99], [-1.92, 1.0], [-2.07, 0.95], [-2.12, 0.62]].map((p) => new THREE.Vector2(p[0], p[1]));
    const bg = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 1.72, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); bg.translate(0, 0, -0.86); bg.rotateY(-Math.PI / 2);
    this.body = add(g, bg, paint);
    // wheels + black arches
    this.wh = [];
    for (const [x, z] of [[0.83, 1.35], [-0.83, 1.35], [0.83, -1.3], [-0.83, -1.3]]) { const ar = add(g, new THREE.CylinderGeometry(0.37, 0.37, 1.74, 24), dark, 0, 0.33, z); ar.rotation.z = Math.PI / 2; ar.castShadow = false;
      const w = new THREE.Group(); w.position.set(x, 0.32, z); g.add(w); const ty = add(w, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 26), mat(0x1b1b1e, { roughness: 0.9 })); ty.rotation.z = Math.PI / 2;
      const hub = add(w, new THREE.CylinderGeometry(0.19, 0.19, 0.225, 8), mat(0xb9bfc7, { roughness: 0.35, metalness: 0.2 })); hub.rotation.z = Math.PI / 2; this.wh.push(w); }
    // glasshouse: windscreen, roof, rear + side glass, pillars
    const glass = (this.glassM = mat(0x23323f, { roughness: 0.08, metalness: 0.1, transparent: true, opacity: o.inside ? 0.12 : 0.55, side: THREE.DoubleSide, depthWrite: false }));
    const W0 = 0.74, W1 = 0.66, RZ = -0.28, RY = 1.43, BZ = -1.55;
    this.ws = quad(g, [-W0, 0.99, HZ - 0.04], [W0, 0.99, HZ - 0.04], [W1, RY, RZ], [-W1, RY, RZ], glass);
    quad(g, [-W1, RY, BZ], [W1, RY, BZ], [W0, 1.0, -1.97], [-W0, 1.0, -1.97], glass);
    for (const s of [-1, 1]) { const x = s * 0.77; quad(g, [x, 1.0, HZ - 0.06], [x, RY - 0.02, RZ], [x, RY - 0.02, BZ], [x, 1.0, -1.95], glass); }
    this.roof = box(g, 1.38, 0.05, BZ - RZ < 0 ? RZ - BZ : 1, paint, 0, RY + 0.02, (RZ + BZ) / 2);
    for (const s of [-1, 1]) { rod(g, v3(s * 0.75, 0.99, HZ - 0.05), v3(s * 0.67, RY, RZ), 0.035, paint); rod(g, v3(s * 0.77, 1.0, -0.72), v3(s * 0.7, RY, -0.72), 0.04, paint); rod(g, v3(s * 0.67, RY, BZ), v3(s * 0.75, 1.0, -1.96), 0.05, paint); }
    box(g, 1.3, 0.02, 1.25, mat(0x9a968c, { roughness: 0.95, emissive: 0x3a3832 }), 0, RY - 0.01, (RZ + BZ) / 2);
    for (const s of [-1, 1]) { box(g, 0.14, 0.1, 0.08, paint, s * 0.95, 1.06, HZ - 0.12); box(g, 0.1, 0.06, 0.06, trim, s * 0.86, 1.04, HZ - 0.12); }
    box(g, 1.84, 0.14, 0.1, trim, 0, 0.42, 2.12); box(g, 1.84, 0.14, 0.1, trim, 0, 0.44, -2.13); for (const s of [-1, 1]) box(g, 0.06, 0.1, 2.3, trim, s * 0.89, 0.42, 0);
    for (let i = 0; i < 3; i++) box(g, 0.86, 0.02, 0.02, mat(0x50545c), 0, 0.55 + i * 0.045, 2.16);
    // interior: dash, wheel, seats
    box(g, 1.46, 0.16, 0.42, mat(0x22252b), 0, 0.92, 0.5); this.swg = new THREE.Group(); this.swg.position.set(-0.37, 1.0, 0.27); this.swg.rotation.x = -0.45; g.add(this.swg);
    add(this.swg, new THREE.TorusGeometry(0.17, 0.022, 8, 28), mat(0x15161a)); add(this.swg, new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), mat(0x15161a)).rotation.x = Math.PI / 2;
    const seat = mat(0x3b3f48, { roughness: 0.9 }); for (const x of [-0.37, 0.37]) { box(g, 0.48, 0.12, 0.5, seat, x, 0.52, -0.38); box(g, 0.48, 0.62, 0.12, seat, x, 0.86, -0.66).rotation.x = -0.15; box(g, 0.24, 0.16, 0.1, seat, x, 1.24, -0.72); }
    box(g, 1.3, 0.12, 0.5, seat, 0, 0.52, -1.25); box(g, 1.3, 0.6, 0.12, seat, 0, 0.84, -1.52).rotation.x = -0.2;
    // lights, grille, plates
    this.head = mat(0xfff8e8, { emissive: 0xfff2d8, emissiveIntensity: 0.5 }); this.tail = mat(0x9a1010, { emissive: 0xff2020, emissiveIntensity: 0.3 });
    for (const s of [-1, 1]) { box(g, 0.36, 0.1, 0.06, this.head, s * 0.6, 0.72, 2.12); box(g, 0.3, 0.12, 0.06, this.tail, s * 0.62, 0.84, -2.13); }
    box(g, 0.9, 0.16, 0.05, trim, 0, 0.6, 2.13); box(g, 0.5, 0.11, 0.02, mat(0xf2f2ee), 0, 0.42, 2.14); box(g, 0.5, 0.11, 0.02, mat(0xf2c632), 0, 0.5, -2.15);
    // engine bay (seen when the bonnet is open): dark tray + a few caps
    const bay = (this.bay = new THREE.Group()); bay.position.set(0, 0.9, 1.39); bay.rotation.x = 0.0656; g.add(bay); add(bay, new THREE.BoxGeometry(1.62, 0.02, 1.2), mat(0x2b2e34, { roughness: 0.8 })).castShadow = false;
    box(bay, 0.7, 0.04, 0.5, mat(0x3c4048, { roughness: 0.7 }), -0.15, 0.02, -0.1); add(bay, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), mat(0xf2c632), 0.45, 0.02, -0.3); add(bay, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), mat(0x2f7fc1), -0.55, 0.02, -0.35);
    // ---- the bonnet ----
    const bon = (this.bon = new THREE.Group()); bon.position.set(0, HY, HZ); g.add(bon);
    const BP = [[0, 0.05], [0.6, 0.035], [1.24, -0.03], [1.25, -0.065], [0.6, 0.0], [0, 0.015]].map((p) => new THREE.Vector2(p[0], p[1]));
    const bnG = new THREE.ExtrudeGeometry(new THREE.Shape(BP), { depth: 1.64, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }); bnG.translate(0, 0, -0.82); bnG.rotateY(-Math.PI / 2);
    this.bonMesh = add(bon, bnG, this.bonM = mat(o.color ?? 0xd8322a, { roughness: 0.35, metalness: 0.12 }));
    const und = add(bon, new THREE.PlaneGeometry(1.5, 0.9), mat(0x4a4d55, { roughness: 0.95, side: THREE.DoubleSide }), 0, -0.004, 0.5); und.rotation.x = Math.PI / 2 + 0.034; und.castShadow = false;
    // catch parts: slam panel (body), striker loop + safety hook (bonnet), jaw (body)
    const steel = (this.steelM = mat(0x9aa2ad, { roughness: 0.35, metalness: 0.2 })), blk = mat(0x202226, { roughness: 0.6 });
    this.slam = box(g, 0.5, 0.05, 0.07, blk, 0, 0.79, 1.86); this.lip = box(g, 0.22, 0.012, 0.05, steel, 0.12, 0.811, 1.9);
    this.striker = new THREE.Group(); this.striker.position.set(-0.1, -0.045, 1.1); bon.add(this.striker);
    rod(this.striker, v3(0, 0.0, 0.018), v3(0, -0.056, 0.018), 0.006, steel); rod(this.striker, v3(0, 0.0, -0.018), v3(0, -0.056, -0.018), 0.006, steel); rod(this.striker, v3(0, -0.056, -0.024), v3(0, -0.056, 0.024), 0.006, steel);
    this.jawM = mat(0xf2b633, { roughness: 0.4, emissive: 0x3a2a00 }); this.jaw = new THREE.Group(); this.jaw.position.set(-0.1, 0.815, 1.82); g.add(this.jaw); box(this.jaw, 0.05, 0.036, 0.012, this.jawM, 0, 0.018, 0);
    box(this.jaw, 0.05, 0.012, 0.075, this.jawM, 0, 0.032, 0.033);
    // safety hook hangs in front of the slam panel; its tip curls back under the lip
    this.hook = new THREE.Group(); this.hook.position.set(0.12, -0.035, 1.19); bon.add(this.hook); this.hookM = mat(0x39c97a, { roughness: 0.4, emissive: 0x0c3a20 });
    box(this.hook, 0.03, 0.15, 0.012, this.hookM, 0, -0.075, 0); box(this.hook, 0.03, 0.012, 0.05, this.hookM, 0, -0.146, -0.022); box(this.hook, 0.07, 0.012, 0.02, this.hookM, 0.04, -0.01, 0.0);
    this.shell = g.children.filter((c) => c !== bon && c !== this.jaw && c !== this.slam && c !== this.lip);
    this.set({});
  }
  set(o = {}) {
    const cut = !!o.cut; this.shell.forEach((c) => (c.visible = !cut));
    this.bon.rotation.x = -(o.a ?? 0) + (o.shakeB ? 0.004 * Math.sin((o.t ?? 0) * 70) * o.shakeB : 0);
    this.jaw.rotation.x = -1.3 * (o.jaw ?? 0); this.hook.rotation.x = o.hook ?? 0;
    const x = o.xray ?? 0; for (const m of [this.paint, this.bonM]) { if (m.transparent !== x > 0) { m.transparent = x > 0; m.needsUpdate = true; } m.opacity = 1 - 0.88 * x; m.depthWrite = x < 0.05; } this.body.castShadow = this.bonMesh.castShadow = this.roof.castShadow = x < 0.05;
    this.tail.emissiveIntensity = o.brake ? 1.6 : 0.3; this.wh.forEach((w) => (w.rotation.x = (o.roll ?? 0)));
  }
  W(x, y, z) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v3(x, y, z)); }
  B(x, y, z) { this.g.updateMatrixWorld(true); return this.bon.localToWorld(v3(x, y, z)); }
}
// seated person: hands on the wheel or in the lap; react u 0..1 = head snaps back, hands up
function seat(f, car, x, o = {}) { f.r.visible = true; car.g.add(f.r); f.r.position.set(x, 0.1, -0.36); f.r.rotation.set(0, 0, 0); f.pose('type', 0); f.b.position.y = -0.38;
  const u = ease(o.react ?? 0), w = o.wheel;
  f.ar.forEach((a, k) => { if (w) { a.s.rotation.set(lerp(-1.35, -2.4, u), 0, (k ? -1 : 1) * lerp(-0.12, 0.3, u)); a.e.rotation.x = lerp(-0.25, -1.5, u); } else { a.s.rotation.set(lerp(-0.45, -2.5, u), 0, (k ? -1 : 1) * 0.2); a.e.rotation.x = lerp(-0.9, -1.9, u); } });
  f.sp.rotation.x = -0.12 * u + (o.lean ?? 0); f.hd.rotation.x = -0.45 * u + (o.look ?? 0); f.hd.rotation.y = (o.turn ?? 0); f.expr(0.1 + 0.9 * u); }

// ================= motorway =================
const SPD = 31; // 70 mph in m/s
function buildRoad(L) {
  const R = (K.rd = new THREE.Group()); L.scene.add(R);
  const asp = tex(256, 512, (g, w, h) => { g.fillStyle = '#4a4d52'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},${hash(i, 1) > 0.5 ? 255 : 0},0.05)`; g.fillRect(hash(i, 2) * w, hash(i, 3) * h, 2, 2); } }, [8, 200]);
  const road = add(R, new THREE.PlaneGeometry(32, 1600), new THREE.MeshStandardMaterial({ map: asp, roughness: 0.9 }), 0, 0, 600); road.rotation.x = -Math.PI / 2; road.castShadow = false;
  const lm = new THREE.MeshBasicMaterial({ color: 0xeeeeea });
  // lane dashes (instanced), edge lines
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 3), lm, 1200); dash.frustumCulled = false; const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); let k = 0;
  for (const x of [4.75, 8.25, -4.75, -8.25]) for (let z = -200; z < 1400 && k < 1200; z += 9) { M.compose(v3(x, 0.01, z), q, v3(1, 1, 1)); dash.setMatrixAt(k++, M); } dash.count = k; R.add(dash);
  for (const x of [1.4, 11.7, -1.4, -11.7]) { const e = add(R, new THREE.PlaneGeometry(0.2, 1600), lm, x, 0.012, 600); e.rotation.x = -Math.PI / 2; e.castShadow = false; }
  // central barrier + edge barriers, grass, trees, lamp posts
  const metal = mat(0xb8bcc2, { roughness: 0.4, metalness: 0.2 }); box(R, 0.6, 0.8, 1600, mat(0x9a9a94, { roughness: 0.9 }), 0, 0.4, 600);
  for (const s of [-1, 1]) { box(R, 0.1, 0.32, 1600, metal, s * 15.2, 0.62, 600); const gr = add(R, new THREE.PlaneGeometry(120, 1600), mat(0x5d8a3a, { roughness: 1 }), s * 76, -0.02, 600); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; }
  const tr = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, 5.5, 7), mat(0x2f5e2c, { flatShading: true, roughness: 0.9 }), 500), tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 1.4, 6), mat(0x5a3f2a), 500); tr.frustumCulled = tk.frustumCulled = false; k = 0;
  for (let i = 0; i < 500; i++) { const s = i % 2 ? 1 : -1, x = s * (19 + 30 * hash(i, 1) ** 1.6), z = -150 + (i / 500) * 1500 + 6 * hash(i, 2), sc = 0.7 + 0.7 * hash(i, 3); M.compose(v3(x, 1.4 + 2.75 * sc, z), new THREE.Quaternion(), v3(sc, sc, sc)); tr.setMatrixAt(i, M); M.compose(v3(x, 0.7, z), new THREE.Quaternion(), v3(sc, 1, sc)); tk.setMatrixAt(i, M); }
  R.add(tr, tk); K.trees = tr;
  for (let z = -100; z < 1400; z += 45) { rod(R, v3(0, 0.8, z), v3(0, 9, z), 0.12, metal); box(R, 5, 0.12, 0.3, metal, 0, 9, z); }
  // the hero + traffic + the people in the hero car
  K.car = new Car(L.scene, v3(6.5, 0, 0), { inside: true }); K.blue = new Car(L.scene, v3(6.5, 0, 0), { color: 0x2f6fd0 }); K.grey = new Car(L.scene, v3(3, 0, 0), { color: 0xc9ccd2 }); K.van = new Car(L.scene, v3(10, 0, 0), { color: 0xf2f2ee });
  K.opp = [0, 1, 2, 3].map((i) => new Car(L.scene, v3(-6.5, 0, 0), { color: [0x3a3f49, 0xf2b633, 0x2f8f5a, 0xe8e8e8][i] }));
  K.opp.forEach((c) => (c.g.rotation.y = Math.PI));
  K.drv = new Fig(K.car.g, 805); K.pas = new Fig(K.car.g, 820); K.bd = new Fig(K.blue.g, 845); K.bp = new Fig(K.blue.g, 860);
}
// hero motion during the hook (T = song time 0..4.3): flat out, bonnet flies at -0.15, brakes from 0.45, drifts left towards the hard shoulder
const zAt = (T) => { const b = 0.45, d = 6.5; return T < b ? 200 + SPD * T : 200 + SPD * b + SPD * (T - b) - 0.5 * d * (T - b) ** 2; };
const xAt = (T) => 6.5 + 4.0 * seg(T, 0.6, 3.6) + 0.35 * Math.sin(clamp((T - 0.3) / 1.2) * Math.PI * 2) * (1 - seg(T, 1.5, 2.5));
const angAt = (T) => { const u = (T + 0.08) / 0.28; return u < 1 ? lerp(0.15, LIE, u * u) : LIE - 0.05 * Math.exp(-(u - 1) * 3) * Math.sin((u - 1) * 9); };
function traffic(T, o = {}) { const z = o.z ?? zAt(T), x = o.x ?? xAt(T), c = K.car;
  c.g.position.set(x, 0, z); const dx = (o.x !== undefined ? 0 : xAt(T + 0.05) - x) / (0.05 * SPD); c.g.rotation.set(o.pitch ?? (T > 0.45 && o.hook !== false ? 0.012 : 0), dx, 0); c.set({ a: o.a ?? angAt(T), brake: T > 0.45 && o.hook !== false, roll: z / 0.32, t: T, shakeB: o.shakeB });
  const bz = o.bz ?? (z - 22 + (T > 0.9 ? 0.6 * (T - 0.9) ** 2 * 3.2 : 0)); K.blue.g.position.set(6.5, 0, bz); K.blue.g.rotation.x = T > 0.9 && o.hook !== false ? 0.02 : 0; K.blue.set({ brake: T > 0.9 && o.hook !== false, roll: bz / 0.32 });
  K.grey.g.position.set(3.0, 0, z + 14 + 6 * T); K.grey.set({ roll: z }); K.van.g.position.set(10.2, 0, z + 38 - 2 * T); K.van.set({ roll: z });
  K.opp.forEach((c2, i) => { const oz = z + 60 + i * 45 - 70 * ((T + i * 0.7) % 3.2); c2.g.position.set(i % 2 ? -3 : -6.5, 0, oz); c2.set({ roll: -oz }); });
  const r = o.react ?? clamp((T - 0.2) / 0.3); seat(K.drv, c, -0.37, { wheel: true, react: r * (1 - 0.6 * seg(T, 1.2, 2.2)) }); seat(K.pas, c, 0.37, { react: r, turn: 0.55 * seg(T, 0.9, 1.3) });
  const rb = o.hook === false ? 0 : seg(T, 1.0, 1.4); seat(K.bd, K.blue, -0.37, { wheel: true, react: rb * 0.8 }); seat(K.bp, K.blue, 0.37, { react: rb });
  K.sun.target.position.copy(c.g.position); K.sun.position.copy(c.g.position).add(v3(-6, 14, 8)); }

// ================= studio, driveway, car park =================
function buildStudio(L) {
  const R = (K.st = new THREE.Group()); R.position.copy(STU); L.scene.add(R);
  const tile = tex(256, 256, (g, w, h) => { g.fillStyle = '#e4f4ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c6e4d2'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [30, 30]);
  const fl = add(R, new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.55 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  add(R, new THREE.CylinderGeometry(3.0, 3.0, 0.06, 64), mat(0xffffff, { roughness: 0.4 }), 0, 0.03, 0).castShadow = false;
  K.sc = new Car(R, v3(0, 0.06, 0)); K.mech = new Fig(R, 880); K.mech.r.visible = false;
}
function buildDrive(L) {
  const R = (K.dv = new THREE.Group()); R.position.copy(DRV); L.scene.add(R);
  const grass = add(R, new THREE.PlaneGeometry(80, 80), mat(0x6c9a45, { roughness: 1 }), 0, 0, 0); grass.rotation.x = -Math.PI / 2; grass.castShadow = false;
  const pav = tex(256, 256, (g, w, h) => { g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a39b8e'; g.lineWidth = 3; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) g.strokeRect(j * 64 + (i % 2) * 32, i * 32, 64, 32); }, [3, 6]);
  const dr = add(R, new THREE.PlaneGeometry(4.2, 12), new THREE.MeshStandardMaterial({ map: pav, roughness: 0.9 }), 0, 0.01, 1); dr.rotation.x = -Math.PI / 2; dr.castShadow = false;
  const rd = add(R, new THREE.PlaneGeometry(80, 7), mat(0x4a4d52, { roughness: 0.9 }), 0, 0.005, 10.5); rd.rotation.x = -Math.PI / 2; rd.castShadow = false;
  const brick = tex(256, 256, (g, w, h) => { g.fillStyle = '#b5654a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8dccb'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); for (let j = 0; j < 8; j++) { const x = j * 32 + (i % 2) * 16; g.beginPath(); g.moveTo(x, i * 16); g.lineTo(x, i * 16 + 16); g.stroke(); } } }, [5, 3]);
  box(R, 14, 6, 0.3, new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 }), 1, 3, -5); box(R, 14.4, 0.3, 0.6, mat(0xf2f0ea), 1, 6.1, -4.9);
  box(R, 3.0, 2.3, 0.08, mat(0xf2f0ea), 0, 1.15, -4.82); for (let i = 0; i < 6; i++) box(R, 2.9, 0.03, 0.04, mat(0xd8d6cf), 0, 0.3 + i * 0.36, -4.77);
  box(R, 1.0, 2.1, 0.08, mat(0x2f5e8a), 3.4, 1.05, -4.82); for (const [x, y] of [[-3.8, 1.6], [-3.8, 4.4], [0, 4.4], [3.8, 4.4]]) { box(R, 1.6, 1.3, 0.06, mat(0xbfe0f2, { roughness: 0.1, emissive: 0x2a4a60 }), x, y, -4.82); box(R, 1.75, 0.08, 0.1, mat(0xf4f1ea), x, y - 0.68, -4.8); }
  for (let i = 0; i < 14; i++) add(R, new THREE.IcosahedronGeometry(0.55, 1), mat(0x3f7a36, { flatShading: true }), -2.6 - (i % 2) * 0.2, 0.45, -3.5 + i * 0.85);
  for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; add(R, new THREE.ConeGeometry(1.5, 4.5, 7), mat(0x2f5e2c, { flatShading: true }), x + 20 * (i > 2), 3.2, -14); }
  K.dc = new Car(R, v3(0, 0, 0.8)); K.ow = new Fig(R, 905); K.kid = new Fig(R, 931); K.pa2 = new Fig(R, 950); K.kid.b.scale.setScalar(0.62);
}
function buildPark(L) {
  const R = (K.pk = new THREE.Group()); R.position.copy(CPK); L.scene.add(R);
  const a = add(R, new THREE.PlaneGeometry(60, 60), mat(0x55585e, { roughness: 0.95 }), 0, 0, 0); a.rotation.x = -Math.PI / 2; a.castShadow = false;
  for (let i = 0; i < 9; i++) { const l = add(R, new THREE.PlaneGeometry(0.12, 5.2), new THREE.MeshBasicMaterial({ color: 0xeeeeea }), -10 + i * 2.6, 0.01, 0); l.rotation.x = -Math.PI / 2; }
  K.row = []; const C = [0x3a3f49, 0xe8e8e8, 0x2f6fd0, 0x8a8f98, 0x222429, 0xe8e8e8, 0x6a2a2a, 0x8a8f98];
  for (let i = 0; i < 8; i++) { const c = new Car(R, v3(-9.1 + i * 2.6, 0, 0), { color: C[i] }); K.row.push(c); }
}

// ================= setup + modes =================
export function setup(L) {
  LL = L; L.sky('#7fb6ea', '#d8ecf8', 120, 700); L.lights(v3(-0.4, 1, 0.5), 10); L.camera.far = 900;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.bias = -0.0003; K.sun.shadow.normalBias = 0.02;
  K.bg = { road: grad('#5f9fe0', '#d4e8f6'), dusk: grad('#2a1630', '#b8573c'), stu: grad('#d6f0e2', '#f4fbf6'), drv: grad('#79b4ea', '#e2f0f8'), dim: grad('#0c0606', '#3a1410') };
  buildRoad(L); buildStudio(L); buildDrive(L); buildPark(L);
}
function mode(L, m) {
  const S = L.scene; S.background = K.bg[m]; const fogC = { road: 0xcfe2f0, dusk: 0x6a3428, stu: 0xeef8f2, drv: 0xd8eaf4, dim: 0x2a0e0a, park: 0xd8eaf4 }[m];
  S.background = K.bg[m === 'park' ? 'drv' : m]; S.fog.color.set(fogC); S.fog.near = m === 'stu' ? 30 : 60; S.fog.far = m === 'stu' ? 120 : 520;
  const I = { road: [1.0, 2.6], dusk: [0.55, 1.2], stu: [1.5, 2.2], drv: [1.0, 2.5], dim: [0.5, 0.75], park: [1.0, 2.5] }[m]; K.hemi.intensity = I[0]; K.sun.intensity = I[1];
  K.sun.color.set(m === 'dusk' || m === 'dim' ? 0xff9a6a : 0xfff4e4); K.hemi.color.set(m === 'dim' ? 0xff8a70 : 0xffffff);
  const road = m === 'road' || m === 'dusk' || m === 'dim'; K.rd.visible = road; [K.car, K.blue, K.grey, K.van, ...K.opp].forEach((c) => (c.g.visible = road)); K.st.visible = m === 'stu'; K.dv.visible = m === 'drv'; K.pk.visible = m === 'park';
  const base = m === 'stu' ? STU : m === 'drv' ? DRV : m === 'park' ? CPK : null; if (base) { K.sun.target.position.copy(base); K.sun.position.copy(base).add(v3(-5, 12, 7)); }
  const sc = K.sun.shadow.camera; if (sc.right !== 9) { sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 0.5; sc.far = 40; sc.updateProjectionMatrix(); }
  L.scene.updateMatrixWorld(true); K.sc.set({}); K.dc.set({}); K.mech.r.visible = false; [K.ow, K.kid, K.pa2].forEach((f) => (f.r.visible = false)); near(0.02);
}

// ================= 2D helpers =================
const pt = (L, p) => L.project(p);
function src(L, s, a = 1) { if (a > 0) L.tag(s, 540, 1580, 25, '#c9d6e3', a, 'rgba(8,12,18,0.62)'); }
function label(L, s, x, y, a, col = '#ffffff', size = 46) { if (a > 0) L.tag(s, x, y, size, col, a, 'rgba(8,12,18,0.78)'); }
function cutBlack(L, t, t0, t1) { const a = clamp((t - t0) / (t1 - t0)); if (a > 0) { L.ctx.fillStyle = `rgba(4,6,10,${Math.min(1, a * 1.2)})`; L.ctx.fillRect(0, 0, 1080, 1920); } }
function ring(L, p, r, col, a, w = 8) { const q = pt(L, p); if (!q || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); c.restore(); }
function arrowAt(L, p, dx, dy, col, a, lw = 10) { const q = pt(L, p); if (q && a > 0) L.arrow(q[0] - dx, q[1] - dy, q[0], q[1], col, a, lw); }
function impact(L, p, u, g = 1) { if (u < 0 || u > 0.3) return; const q = pt(L, p); if (!q) return; const c = L.ctx, k = u / 0.3; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 10 * g; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2, r0 = 40 + 160 * k, r1 = r0 + 60 * g * (1 - k * 0.5); c.beginPath(); c.moveTo(q[0] + Math.cos(a) * r0, q[1] + Math.sin(a) * r0); c.lineTo(q[0] + Math.cos(a) * r1, q[1] + Math.sin(a) * r1); c.stroke(); } c.restore(); }
// cracks in the windscreen, radiating from where the bonnet's edge struck (grow in 0.12 s, then stay)
function cracks(L, p, u) { if (u < 0) return; const q = pt(L, p); if (!q) return; const c = L.ctx, k = clamp(u / 0.12); c.save(); c.strokeStyle = 'rgba(235,245,255,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { let x = q[0], y = q[1], a = i * 0.449 + 0.3 * hash(i, 1); const n = 5; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < n * k; s++) { a += (hash(i, s + 2) - 0.5) * 0.7; const d = (40 + 70 * hash(i, s + 9)) * (1 + s * 0.2); x += Math.cos(a) * d; y += Math.sin(a) * d; c.lineTo(x, y); } c.stroke(); }
  c.lineWidth = 2; c.strokeStyle = 'rgba(235,245,255,0.5)'; for (let r = 1; r <= 3; r++) { c.beginPath(); c.arc(q[0], q[1], 45 * r * k, 0, 7); c.stroke(); } c.restore(); }
// wind streaks flowing towards -z (the oncoming air), drawn between projected world points
function wind(L, base, t, a, n = 16) { if (a <= 0) return; const c = L.ctx; c.save(); c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const y = 0.6 + 1.2 * hash(i, 1), x = -1 + 2 * hash(i, 2), z = 6 - ((hash(i, 3) * 8 + t * 9) % 8); const p0 = pt(L, base.clone().add(v3(x, y, z))), p1 = pt(L, base.clone().add(v3(x, y, z + 0.9))); if (!p0 || !p1) continue;
    const g = c.createLinearGradient(p1[0], p1[1], p0[0], p0[1]); g.addColorStop(0, 'rgba(111,211,255,0)'); g.addColorStop(1, `rgba(111,211,255,${0.85 * a})`); c.strokeStyle = g; c.lineWidth = 12; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p0[0], p0[1]); c.stroke(); } c.restore(); }
function tick(L, x, y, a, col = '#5fe08a', s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 22 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y); c.lineTo(x - 12 * s, y + 40 * s); c.lineTo(x + 60 * s, y - 50 * s); c.stroke(); c.restore(); }
function cross(L, x, y, a, s = 1) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = '#ff4b3a'; c.lineWidth = 22 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 50 * s, y - 50 * s); c.lineTo(x + 50 * s, y + 50 * s); c.moveTo(x + 50 * s, y - 50 * s); c.lineTo(x - 50 * s, y + 50 * s); c.stroke(); c.restore(); }
function tint(L, col, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.globalAlpha = a; c.fillRect(0, 0, 1080, 1920); c.restore(); }
function speedo(L, v, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(540, 470); c.fillStyle = 'rgba(10,14,20,0.8)'; c.beginPath(); c.arc(0, 0, 170, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 6;
  for (let i = 0; i <= 8; i++) { const an = Math.PI * (0.75 + 1.5 * i / 8); c.beginPath(); c.moveTo(Math.cos(an) * 130, Math.sin(an) * 130); c.lineTo(Math.cos(an) * 152, Math.sin(an) * 152); c.stroke(); }
  const an = Math.PI * (0.75 + 1.5 * v / 80); c.strokeStyle = '#ff4b3a'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * 125, Math.sin(an) * 125); c.stroke(); c.restore();
  L.text(`${Math.round(v)}`, 540, 560, 70, '#ffffff', a, 'center', 'JetBrains Mono', 6); L.text('MPH', 540, 610, 30, '#ffd23f', a, 'center', 'JetBrains Mono', 4); }
// the law card (federal standard), drawn in 2D
function lawCard(L, a, t) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(540, 640 + 30 * (1 - a)); c.rotate(-0.03); c.fillStyle = '#fbf7ee'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.fillRect(-330, -300, 660, 600); c.shadowColor = 'transparent';
  c.fillStyle = '#1b2a3a'; c.textAlign = 'center'; c.font = '800 30px "JetBrains Mono"'; c.fillText('US FEDERAL MOTOR VEHICLE', 0, -220); c.fillText('SAFETY STANDARD No. 113', 0, -178); c.font = '800 42px "JetBrains Mono"'; c.fillText('HOOD LATCH SYSTEM', 0, -100);
  c.fillStyle = '#9aa3ad'; for (let i = 0; i < 5; i++) c.fillRect(-260, -40 + i * 40, 520 - 120 * (i === 4), 12); c.restore(); }
function stampAt(L, s, x, y, col, p, size = 70) { L.stamp(s, x, y, col, p, size, -0.08); }

// ================= the hook =================
const S = [];
const TH = 0.2; // the bonnet hits the windscreen
const shakeAt = (T) => (T > TH ? 1.0 * Math.exp(-(T - TH) * 7) : 0) * 0.03;
// b00: from the back seat. Frame 0 the bonnet is already flying up; it slams into the glass at 0.2 s right in front of them
const CUT0 = 0.6, CUT1 = 1.2;
S[0] = (L, t) => { mode(L, 'road'); traffic(t); const c = K.car, sh = shakeAt(t), j = v3(sh * Math.sin(t * 63), sh * Math.sin(t * 49), 0), br = 0.08 * seg(t, 0.45, 1.0), hit = c.W(-0.12, 1.2, 0.3);
  if (t < CUT0) { const k = ease(t / CUT0); cam(L, c.W(lerp(1.9, 1.75, k), lerp(1.55, 1.6, k), lerp(4.3, 3.9, k)).add(j.multiplyScalar(3)), c.W(0, 1.12, 0.1), 46);
    return () => { impact(L, c.W(0.0, 1.35, 0.0), t - TH, 1.3); if (t >= TH) flash(L, t - TH, 0.3); }; }
  if (t >= CUT1) { const k = ease((t - CUT1) / (BAR - CUT1)); cam(L, c.W(lerp(3.3, 3.0, k), lerp(1.45, 1.4, k), lerp(1.4, 0.8, k)), c.W(-0.1, 1.1, lerp(-0.1, -0.4, k)), 50); return () => {}; }
  near(0.02); cam(L, c.W(0.0, 1.3, -0.95).add(j), c.W(0.0, 1.12 - br, 3.0), 56);
  return () => { cracks(L, hit, t - TH); }; };
// b01: outside, ahead and to the left of the car: bonnet flat over the windscreen, both people recoiling, braking, the blue car behind brakes hard; black before it reaches us
S[1] = (L, t) => { const T = BAR + t; mode(L, 'road'); traffic(T); const c = K.car, p = c.g.position, k = ease(t / BAR);
  const kk = Math.pow(clamp((t - 1.3) / (BAR - 1.4)), 2); cam(L, v3(p.x + lerp(3.0, 2.4, k) - 0.8 * kk, lerp(1.2, 1.05, k), p.z + lerp(5.2, 3.9, k) - 1.6 * kk), v3(p.x - 0.2, 1.0, p.z - 0.4), 50);
  return () => { cutBlack(L, t, BAR - 0.22, BAR - 0.12); }; };
// b02: calm. The same car at home on the drive, bonnet shut; push in to the front edge where the second catch lives
function family(T) { const f = K.ow, k = K.kid, p = K.pa2; [f, k, p].forEach((x) => { x.r.visible = true; x.pose('walk', 0); x.b.position.y = 0.01 * Math.sin(T * 2); x.expr(0.05); });
  f.r.position.set(-1.35, 0, 1.6); f.r.rotation.set(0, 0.9, 0); f.hd.rotation.y = -0.3 + 0.2 * Math.sin(T * 0.8); f.ar[0].s.rotation.set(-0.4 - 0.25 * Math.sin(T * 3), 0, 0.3); f.ar[0].e.rotation.x = -1.1;
  k.r.position.set(-1.6, 0, 2.6); k.r.rotation.set(0, 2.2, 0); k.b.position.y = 0.05 * Math.abs(Math.sin(T * 5)); k.ar.forEach((a, i) => a.s.rotation.set(-0.6 - 0.5 * Math.sin(T * 5 + i * 3), 0, (i ? -1 : 1) * 0.3)); k.hd.rotation.x = -0.3;
  p.r.position.set(1.6, 0, -1.6); p.r.rotation.set(0, -0.5, 0); p.ar[1].s.rotation.set(-0.5 - 0.35 * Math.sin(T * 4), 0, -0.3); p.ar[1].e.rotation.x = -1.2; p.hd.rotation.y = 0.2 * Math.sin(T); }
S[2] = (L, t) => { mode(L, 'drv'); const T = 2 * BAR + t; family(T); const c = K.dc, k = ease(t / BAR), e = c.W(0.1, 0.9, 2.08);
  cam(L, e.clone().add(v3(lerp(1.8, 0.55, k), lerp(0.9, 0.55, k), lerp(3.4, 1.15, k))), e.clone().add(v3(0, lerp(0.15, -0.02, k), 0)), lerp(50, 42, k));
  return () => { if (t < 0.24) { L.ctx.fillStyle = `rgba(4,6,10,${1 - clamp((t - 0.12) / 0.12)})`; L.ctx.fillRect(0, 0, 1080, 1920); } ring(L, c.W(0.12, 0.88, 2.05), 110 + 8 * Math.sin(t * 9), '#5fe08a', seg(t, 0.6, 0.9)); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };

// ================= DROP: studio =================
const sc = () => K.sc;
const stu = (o = {}) => { sc().set({ ...o }); };
const SC = (x, y, z) => sc().W(x, y, z);
// b03: bright studio, the car on its turntable; the bonnet swings open from the FRONT, hinge at the windscreen
S[3] = (L, t) => { mode(L, 'stu'); const a = 0.95 * seg(t, 0.5, 1.6); stu({ a }); const k = ease(t / BAR);
  cam(L, STU.clone().add(v3(lerp(5.2, 4.6, k), lerp(2.3, 2.1, k), lerp(5.4, 4.8, k))), STU.clone().add(v3(0, 0.8, 0.6)), 48 - 3 * Math.pow(1 - clamp(t / 0.2), 2));
  return () => { flash(L, t, 0.55); ring(L, SC(0, HY, HZ), 46, '#ffd23f', seg(t, 0.9, 1.15)); label(L, 'HINGE', 540, 380, seg(t, 0.9, 1.15), '#ffd23f'); label(L, 'OPENS AT THE FRONT', 540, 1140, seg(t, 1.2, 1.45), '#ffffff', 42); }; };
// b04: side view, the oncoming air streaming at the front edge
S[4] = (L, t) => { mode(L, 'stu'); stu({ a: 0.95 * (1 - seg(t, 0, 0.6)) }); const k = ease(t / BAR);
  cam(L, STU.clone().add(v3(lerp(10.5, 10.0, k), 1.2, lerp(2.4, 2.0, k))), STU.clone().add(v3(0, 0.9, 1.4)), 40);
  return () => { wind(L, STU.clone().add(v3(0, 0, 0)), t, seg(t, 0.2, 0.6), 26); label(L, 'ONCOMING AIR', 540, 380, seg(t, 0.45, 0.7), '#6fd3ff'); }; };
// macro of the front edge (x-ray): the jaw (catch 1) holding the striker; the safety hook (catch 2) hanging in front of the slam panel
function macro(L, t, o = {}) { mode(L, 'stu'); stu({ cut: 1, ...o }); near(0.05); const c = SC(0.0, 0.82, 1.86), k = ease(t / BAR), d = o.d ?? 1.3;
  cam(L, c.clone().add(v3(d, lerp(-0.06, -0.04, k), lerp(0.42, 0.36, k))), c, lerp(19, 17, k)); }
S[5] = (L, t) => { macro(L, t); return () => { ring(L, SC(-0.1, 0.84, 1.86), 75, '#ffd23f', seg(t, 0.15, 0.4)); label(L, 'CATCH 1', 540, 380, seg(t, 0.15, 0.4), '#ffd23f'); src(L, 'Hyundai · Honda · Volvo owner manuals'); }; };
// b06: lever inside pulled -> the jaw swings open, the striker is free
S[6] = (L, t) => { const j = 1.0 * seg(t, 0.35, 0.65); macro(L, t, { jaw: j }); return () => { label(L, 'LEVER PULLED', 540, 380, seg(t, 0.05, 0.3), '#ffffff'); ring(L, SC(-0.1, 0.84, 1.86), 75, '#ff4b3a', seg(t, 0.55, 0.8)); label(L, 'LET GO', 540, 1140, seg(t, 0.7, 0.95), '#ff4b3a', 52); }; };
// b07: the bonnet pops up a little on its spring (front 3/4)
const POP = 0.04; // ~5 cm at the front edge
S[7] = (L, t) => { mode(L, 'stu'); const u = seg(t, 0.2, 0.45), a = POP * u * (1 + 0.25 * Math.sin(clamp((t - 0.45) / 0.5) * Math.PI) * (t > 0.45)); stu({ a, jaw: 1 }); const k = ease(t / BAR);
  cam(L, STU.clone().add(v3(lerp(3.2, 2.9, k), lerp(1.45, 1.35, k), lerp(4.6, 4.3, k))), STU.clone().add(v3(0, 0.85, 1.8)), 40);
  return () => { arrowAt(L, SC(0.5, 0.99, 2.0), 0, -110, '#ffd23f', seg(t, 0.3, 0.55)); label(L, 'POPS UP', 540, 380, seg(t, 0.3, 0.55), '#ffd23f'); }; };
// b08: macro: the safety hook rises and catches under the lip — held
S[8] = (L, t) => { macro(L, t, { a: POP * (0.55 + 0.45 * seg(t, 0.0, 0.12)), jaw: 1 }); return () => { if (t > 0.12) flash(L, t - 0.12, 0.25, '200,255,220'); ring(L, SC(0.12, 0.8, 1.9), 70, '#5fe08a', seg(t, 0.12, 0.3)); label(L, 'CATCH 2', 540, 380, seg(t, 0.12, 0.35), '#5fe08a'); src(L, 'Hyundai · Honda · Volvo owner manuals'); }; };
// b09-b10: someone at the front frees the hook by hand and lifts the bonnet
function mech(T, reach, lift) { const f = K.mech; f.r.visible = true; f.r.position.copy(K.st.worldToLocal(SC(0.25, 0, 2.62))).setY(0.06); f.r.rotation.set(0, Math.PI, 0); f.pose('walk', 0); f.b.position.y = 0;
  f.sp.rotation.x = 0.35 * reach - 0.1 * lift; f.ar.forEach((a, k) => { a.s.rotation.set(lerp(-0.2, -1.15 - 0.6 * lift, reach), 0, (k ? -1 : 1) * 0.15); a.e.rotation.x = lerp(-0.2, -0.35 - 0.6 * lift, reach); }); f.hd.rotation.x = 0.4 * reach - 0.3 * lift; f.expr(0.1); }
S[9] = (L, t) => { mode(L, 'stu'); const lf = seg(t, 1.0, 2.0), a = lerp(POP, 0.8, lf), hk = 0.9 * seg(t, 0.55, 0.85); stu({ a, jaw: 1, hook: hk }); mech(t, seg(t, 0.0, 0.5), lf); const k = ease(t / BAR);
  cam(L, STU.clone().add(v3(lerp(2.9, 2.6, k), lerp(1.5, 1.6, k), lerp(4.0, 4.3, k))), STU.clone().add(v3(0, 0.95, 2.0)), 44);
  return () => { ring(L, SC(0.12, 0.85, 1.95), 60, '#ffd23f', seg(t, 0.4, 0.6) * (1 - seg(t, 1.2, 1.4))); label(L, 'BY HAND', 540, 380, seg(t, 0.4, 0.65), '#ffd23f'); }; };
S[10] = (L, t) => { mode(L, 'stu'); stu({ a: 0.8 + 0.15 * seg(t, 0, 0.8), jaw: 1, hook: 0.9 }); mech(t, 1, 1 - 0.6 * seg(t, 0.8, 1.4)); const f = K.mech; if (t > 1.2) { f.ar[0].s.rotation.set(-0.3, 0, 0.5 * seg(t, 1.2, 1.5)); f.ar[1].s.rotation.set(-0.3, 0, -0.5 * seg(t, 1.2, 1.5)); f.ar.forEach((a) => (a.e.rotation.x = -1.6 * seg(t, 1.2, 1.5))); }
  const k = ease(t / BAR); cam(L, STU.clone().add(v3(lerp(5.0, 5.6, k), lerp(2.4, 2.6, k), lerp(5.8, 6.2, k))), STU.clone().add(v3(0, 0.9, 1.0)), 46); return () => {}; };
// b11: both catches lit: both have to fail
S[11] = (L, t) => { macro(L, t); return () => { ring(L, SC(-0.1, 0.84, 1.86), 70, '#ffd23f', seg(t, 0.1, 0.35)); ring(L, SC(0.12, 0.8, 1.9), 70, '#5fe08a', seg(t, 0.4, 0.65)); label(L, '1', 330, 380, seg(t, 0.1, 0.35), '#ffd23f', 60); label(L, '2', 750, 380, seg(t, 0.4, 0.65), '#5fe08a', 60); label(L, 'BOTH MUST FAIL', 540, 520, seg(t, 0.8, 1.05), '#ffffff'); }; };
// b12: the first catch released by accident (jaw flicks open on its own)
S[12] = (L, t) => { const j = seg(t, 0.5, 0.7); macro(L, t, { jaw: j, a: POP * 0.55 * seg(t, 0.6, 0.8) }); return () => { ring(L, SC(-0.1, 0.84, 1.86), 75, '#ff4b3a', seg(t, 0.55, 0.8)); label(L, 'BY ACCIDENT', 540, 380, seg(t, 0.3, 0.55), '#ff4b3a'); src(L, 'NHTSA · Cars.com · Mazda owner manual'); }; };

// ================= back on the motorway: the first catch gone at 70 (quiet dip, dusk), then the second hook holds =================
// T is shifted so these shots use the same traffic code with no flying bonnet (o.hook false)
const run = (T, a, o = {}) => traffic(T, { hook: false, a, react: 0, x: 6.5, z: 200 + SPD * T, bz: 200 + SPD * T - 24, ...o });
S[13] = (L, t) => { mode(L, 'road'); const T = 10 + t; run(T, POP * 0.6 * seg(t, 0.9, 1.0)); const c = K.car, p = c.g.position, k = ease(t / BAR);
  cam(L, v3(p.x + lerp(3.4, 3.0, k), 1.2, p.z + lerp(4.6, 3.6, k)), v3(p.x, 0.9, p.z + 0.6), 46);
  return () => { speedo(L, 70, seg(t, 0.2, 0.5) * (1 - seg(t, 1.5, 1.8))); }; };
S[14] = (L, t) => { mode(L, 'dusk'); const T = 13 + t; run(T, POP * (0.6 + 0.4 * seg(t, 0.4, 1.4)), { shakeB: 2 + 2 * t }); const c = K.car, k = ease(t / BAR), e = c.W(0.4, 0.95, 2.1);
  cam(L, e.clone().add(v3(lerp(1.3, 1.0, k), lerp(0.2, 0.15, k), lerp(1.6, 1.2, k))), e.clone().add(v3(-0.2, 0, -0.3)), 42); return () => { tint(L, '#ff9a80', 0.3); }; };
S[15] = (L, t) => { mode(L, 'dim'); const T = 16 + t; run(T, POP * (0.92 + 0.08 * Math.sin(t * 30)), { shakeB: 5 }); const c = K.car; near(0.02); seat(K.drv, c, -0.37, { wheel: true, react: 0.25 + 0.2 * seg(t, 0, 1.5), look: 0.1 }); K.drv.expr(0.9);
  const k = ease(t / BAR); cam(L, c.W(0.0, 1.3, -0.95), c.W(0.0, 1.1, 3.0), lerp(58, 50, k)); return () => { tint(L, '#ff7a60', 0.35); ring(L, c.B(0.0, 0.0, 1.2), 140 + 10 * Math.sin(t * 12), '#ff4b3a', 0.4 + 0.5 * seg(t, 0.3, 1.6)); cutBlack(L, t, BAR - 0.1, BAR - 0.03); }; };
// b16 SECOND DROP: macro, bright: the hook holds
S[16] = (L, t) => { macro(L, t, { jaw: 1, a: POP * (1 + 0.1 * Math.exp(-t * 6) * Math.sin(t * 40)) }); return () => { flash(L, t, 0.6, '220,255,230'); huge(L, 'HELD', 420, 200, '#5fe08a', t, 0.1); ring(L, SC(0.12, 0.8, 1.9), 70, '#5fe08a', 1); }; };
// b17: back seat view again: bonnet up a few cm, the road still in view; they relax
S[17] = (L, t) => { mode(L, 'road'); const T = 20 + t; run(T, POP); const c = K.car; seat(K.drv, c, -0.37, { wheel: true, react: 0.15 * (1 - seg(t, 0, 1)) }); seat(K.pas, c, 0.37, { react: 0, turn: -0.4 * seg(t, 0.6, 1.2) }); K.pas.expr(0.2);
  const k = ease(t / BAR); cam(L, c.W(0.12, 1.3, -1.12), c.W(0.0, 1.06, 3.0), 62); return () => { tick(L, 540, 470, seg(t, 0.5, 0.8)); }; };
// b18: the law (US standard 113), over the studio car
S[18] = (L, t) => { mode(L, 'stu'); stu({}); const k = ease(t / BAR); cam(L, STU.clone().add(v3(lerp(-4.5, -4.2, k), 1.6, lerp(5.0, 4.6, k))), STU.clone().add(v3(0, 0.8, 0.4)), 48);
  return () => { lawCard(L, seg(t, 0.1, 0.45), t); stampAt(L, 'THE LAW', 540, 900, '#ffd23f', seg(t, 0.75, 0.95), 74); src(L, 'US 49 CFR 571.113 (Cornell LII) · NHTSA'); }; };
// b19: from the driver's seat with the bonnet fully up: it blocks the view -> it needs a second catch
S[19] = (L, t) => { mode(L, 'stu'); stu({ a: LIE - 0.05 }); near(0.02); const c = sc(); const k = ease(t / BAR); cam(L, c.W(-0.37, 1.25, -0.4), c.W(-0.3, 1.1, 3), 64);
  return () => { label(L, 'BLOCKS YOUR VIEW', 540, 380, seg(t, 0.05, 0.3), '#ff4b3a'); label(L, '= SECOND CATCH', 540, 1140, seg(t, 0.75, 1.0), '#ffd23f', 50); src(L, 'NHTSA interpretation letter · 49 CFR 571.113'); }; };
// b20-b21: the 2021 recall: a row of cars, RECALLED
S[20] = (L, t) => { mode(L, 'park'); K.row.forEach((c) => c.set({})); const k = ease(t / BAR); cam(L, CPK.clone().add(v3(lerp(-7, -4, k), 2.6, lerp(9, 8, k))), CPK.clone().add(v3(lerp(-3, 0, k), 0.4, 0)), 50);
  return () => { huge(L, '2021', 420, 220, '#ffd23f', t, 0.15); src(L, 'NPR · Cars.com · NHTSA recall 21V-00B'); }; };
S[21] = (L, t) => { mode(L, 'park'); K.row.forEach((c) => c.set({})); const k = ease(t / BAR); cam(L, CPK.clone().add(v3(lerp(-1, 2, k), 2.2, 7)), CPK.clone().add(v3(lerp(0, 2, k), 0.4, 0)), 50);
  return () => { stampAt(L, 'RECALLED', 540, 470, '#ff4b3a', seg(t, 0.1, 0.3), 80); }; };
// b22: the misaligned hook misses the lip: might not catch
S[22] = (L, t) => { mode(L, 'stu'); macro(L, t, { jaw: 1, a: POP * 2.8 * seg(t, 0.2, 1.1), hook: 0.35 }); return () => { cross(L, 540, 420, seg(t, 0.8, 1.0)); ring(L, SC(0.12, 0.8, 1.9), 70, '#ff4b3a', seg(t, 0.3, 0.6)); src(L, 'NPR · Cars.com'); }; };
// b23: the fix: realign the latch (hook slides back into line), tick
S[23] = (L, t) => { const h = 0.35 * (1 - seg(t, 0.3, 0.9)); macro(L, t, { jaw: 1, a: POP, hook: h }); return () => { label(L, 'REALIGNED', 540, 380, seg(t, 0.9, 1.15), '#5fe08a'); tick(L, 540, 1110, seg(t, 1.0, 1.25)); src(L, 'NPR · NHTSA recall report'); }; };
// b24-b26: on the drive: lower it, let it drop from about 30 cm, check it's locked, never drive off with it up
function owner(T, o = {}) { const f = K.ow; f.r.visible = true; f.r.position.copy(K.dv.worldToLocal(K.dc.W(-0.25, 0, 2.62))).setY(0); f.r.rotation.set(0, Math.PI, 0); f.pose('walk', 0); f.b.position.y = 0;
  const r = o.reach ?? 1, h = o.hands ?? 0.5; f.sp.rotation.x = 0.4 * r; f.ar.forEach((a, k) => { a.s.rotation.set(-0.2 - (0.9 + 0.5 * h) * r, 0, (k ? -1 : 1) * 0.12); a.e.rotation.x = -0.25 - 0.4 * h * r; }); f.hd.rotation.x = 0.35 * r; f.expr(0.05); }
const DROP30 = 0.24; // bonnet angle with the front edge ~30 cm up
S[24] = (L, t) => { mode(L, 'drv'); const T = 24 * BAR + t, fall = seg(t, 1.2, 1.38), a = lerp(0.55, DROP30, seg(t, 0, 1.0)) * (1 - fall); K.dc.set({ a }); owner(T, { reach: t < 1.15 ? 1 : 1 - seg(t, 1.15, 1.5), hands: 1 });
  const k = ease(t / BAR); cam(L, K.dc.W(lerp(2.9, 2.6, k), lerp(1.7, 1.6, k), lerp(4.6, 4.2, k)), K.dc.W(-0.3, 1.0, 2.0), 46);
  return () => { if (t < 1.2) { const a0 = pt(L, K.dc.W(0.85, 0.9, 2.05)), a1 = pt(L, K.dc.B(0.85, 0.0, 1.24)); if (a0 && a1) { const c = L.ctx; c.save(); c.globalAlpha = seg(t, 0.6, 0.85); c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.beginPath(); c.moveTo(a0[0] + 40, a0[1]); c.lineTo(a1[0] + 40, a1[1]); c.stroke(); c.restore(); L.text('30 cm', a0[0] + 70, (a0[1] + a1[1]) / 2, 54, '#ffd23f', seg(t, 0.6, 0.85), 'left', 'Space Grotesk', 8); } }
    if (t > 1.38) flash(L, t - 1.38, 0.2); src(L, 'Honda owner manual · Mazda owner manual'); }; };
S[25] = (L, t) => { mode(L, 'drv'); K.dc.set({ a: 0.004 * Math.sin(t * 20) * (1 - seg(t, 0.8, 1.0)) }); owner(25 * BAR + t, { reach: 1, hands: 0.1 + 0.08 * Math.sin(t * 9) }); const k = ease(t / BAR);
  cam(L, K.dc.W(lerp(2.0, 1.8, k), lerp(1.75, 1.7, k), lerp(4.5, 4.2, k)), K.dc.W(-0.3, 1.0, 2.1), 44); return () => { label(L, 'CHECK IT', 540, 380, seg(t, 0.1, 0.35), '#5fe08a'); tick(L, 540, 1110, seg(t, 0.9, 1.15)); }; };
S[26] = (L, t) => { mode(L, 'drv'); K.dc.set({ a: POP * 0.8 }); K.ow.r.visible = false; const k = ease(t / BAR), e = K.dc.W(0.2, 0.95, 1.9);
  cam(L, e.clone().add(v3(lerp(1.8, 1.5, k), lerp(0.55, 0.45, k), lerp(1.9, 1.6, k))), e, 42); return () => { ring(L, K.dc.B(0.3, 0.0, 1.2), 110, '#ff4b3a', seg(t, 0.2, 0.45)); cross(L, 540, 1110, seg(t, 0.6, 0.85)); label(L, "DON'T DRIVE", 540, 380, seg(t, 0.6, 0.85), '#ff4b3a'); src(L, 'Volvo · Mazda owner manuals'); }; };
// slogan + logo, then the held question: the family heads off, bonnet properly shut
const sl = VO.lines.find((x) => x.cap.startsWith("It's built")), q0 = VO.lines.find((x) => x.q).t0, LOGO = sl.w[1];
function logo(L, T) { const a = 1 - seg(T, q0 - 0.45, q0 - 0.1); if (a > 0) L.logoSlam(LOGO, T, 540, 640, 480, a); }
function wide(L, T, k) { mode(L, 'drv'); family(T); K.dc.set({}); cam(L, DRV.clone().add(v3(lerp(5.5, 5.0, k), lerp(2.6, 2.4, k), lerp(9.5, 8.8, k))), DRV.clone().add(v3(-0.3, 1.2, -0.3)), 50); }
S[27] = (L, t) => { const T = 27 * BAR + t; wide(L, T, 0.15 * t / BAR); return () => { logo(L, T); }; };
for (let i = 28; i < KEYS.length; i++) S[i] = (L, t) => { const T = i * BAR + t; wide(L, T, 0.15 + 0.85 * clamp((T - 28 * BAR) / ((KEYS.length - 28) * BAR))); return () => { logo(L, T); }; };

export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => { const ov = S[i](L, t); return () => { shade(L, i < 3 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t, i * BAR + t >= q0 - 0.1 ? 1330 : 1430); }; }]));
