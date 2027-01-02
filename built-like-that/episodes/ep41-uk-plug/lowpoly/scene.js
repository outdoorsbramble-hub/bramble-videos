// ep41 Why is the British plug so big? WILDCARD: COUNTDOWN OF SECRETS. Renders ONLY the 3D shots (no captions):
// hook 0-5.35 s, calm plug 5.55-7.6, secret 4 macro (the plug pulled half out) 7.6-13.2, secret 3 macro (the longer earth pin) 17.73-22.8,
// the calm room + the lamp cable 31.8-35.47 and 38.0-42.9 (the dip), the exploded plug on a turntable 50.67-58.27, the payoff + question background 58.27-end.
// render.py (cairo) draws the blueprint sections (sleeves, shutters, ring, fuse), the countdown tracker, captions, logo and the question.
// Set: an invented open-plan kitchen-living room at night (no brands). People: engine/beat/rider.js.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { loadBeat } from '/engine/beat/beat.js';
import { Rider, act, mat, add, rbox, capsule, tex, nz, hash } from '/engine/beat/rider_v1.js';
const VO = await loadBeat('/episodes/ep41-uk-plug/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
const PI = Math.PI;
const box = (par, w, h, d, m, x, y, z) => add(par, new THREE.BoxGeometry(w, h, d), m, x, y, z);
let K = {}, LL = null;
const proj = (p) => { const v = p.clone().project(LL.camera); return [(v.x + 1) * 540, (1 - v.y) * 960, v.z]; };
// ================= the British plug (BS 1363 proportions, metres; pins point along local -z) =================
const PINM = () => mat(0xd8c07a, { metalness: 0.85, roughness: 0.28 });
function buildPlug(par, o = {}) {
  const g = new THREE.Group(); par.add(g); const body = mat(o.col ?? 0xf3f3ef, { roughness: 0.42 }), dk = mat(0x1b1d20, { roughness: 0.5 });
  const base = new THREE.Group(); g.add(base);                    // pin face half
  add(base, rbox(0.05, 0.056, 0.014, 0.004), body, 0, 0, 0.007);
  const cover = new THREE.Group(); g.add(cover);                  // back half (lifts off in the exploded view)
  add(cover, rbox(0.05, 0.056, 0.016, 0.006), body, 0, 0, 0.022);
  add(cover, new THREE.CylinderGeometry(0.0045, 0.0045, 0.002, 16), mat(0xbfc3c6, { metalness: 0.8, roughness: 0.3 }), 0, 0.004, 0.0305).rotation.x = PI / 2;   // centre screw
  add(cover, new THREE.BoxGeometry(0.0055, 0.0008, 0.0005), dk, 0, 0.004, 0.0316);
  for (let k = 0; k < 7; k++) add(cover, new THREE.BoxGeometry(0.034, 0.0012, 0.0012), mat(0xe2e2dc), 0, -0.012 - k * 0.0028, 0.0306);   // grip ribs
  add(base, new THREE.BoxGeometry(0.05, 0.0012, 0.0006), mat(0xd9d9d2), 0, 0, 0.0142);   // seam line
  // pins: earth (top, vertical 4 x 8 mm, 22.3 long), line + neutral (6.35 x 4 mm, 17.7 long, black sleeves on the first 9 mm)
  const pins = new THREE.Group(); g.add(pins); const pm = PINM();
  const e = add(pins, new THREE.BoxGeometry(0.004, 0.008, 0.0223), pm, 0, 0.011, -0.0111); K.earthPins = K.earthPins || []; K.earthPins.push(e);
  [-1, 1].forEach((d) => { const p = add(pins, new THREE.BoxGeometry(0.00635, 0.004, 0.0087), pm, d * 0.0111, -0.011, -0.0177 + 0.00435);
    const sl = add(pins, new THREE.BoxGeometry(0.0067, 0.0043, 0.009), dk, d * 0.0111, -0.011, -0.0045); });
  // fuse carrier on the pin face, between line and neutral
  add(base, rbox(0.014, 0.008, 0.002, 0.0008), mat(0x2a2c30), 0, -0.002, -0.0005);
  // internals (seen in the exploded view): fuse cartridge + clips, terminals, three coloured wires
  const inn = new THREE.Group(); g.add(inn); inn.position.z = 0.015;
  const fuse = new THREE.Group(); inn.add(fuse); fuse.position.set(0.004, -0.004, 0.002);
  add(fuse, new THREE.CylinderGeometry(0.0032, 0.0032, 0.019, 18), mat(0xf6f1e6, { roughness: 0.6 })).rotation.z = PI / 2;
  [-1, 1].forEach((d) => add(fuse, new THREE.CylinderGeometry(0.0034, 0.0034, 0.004, 18), mat(0xd8d8d8, { metalness: 0.9, roughness: 0.25 }), d * 0.0105, 0, 0).rotation.z = PI / 2);
  K.fuseBand = add(fuse, new THREE.CylinderGeometry(0.00325, 0.00325, 0.004, 18), mat(0xd94a3a, { roughness: 0.5 }), 0, 0, 0); K.fuseBand.rotation.z = PI / 2;
  const wires = [[0x8a5a2b, -0.0111, -0.011], [0x2f6fb8, 0.0111, -0.011], [0x3f9b3c, 0, 0.011]];
  wires.forEach((w, i) => { const cv = new THREE.CatmullRomCurve3([v3(w[1], w[2], 0.002), v3(w[1] * 0.6, -0.008 + 0.004 * i, 0.004), v3(0.0015 * (i - 1), -0.022, 0.004), v3(0.0015 * (i - 1), -0.03, 0.004)]);
    add(inn, new THREE.TubeGeometry(cv, 16, 0.0014, 8), mat(w[0], { roughness: 0.55 })); });
  [[-0.0111, -0.011], [0.0111, -0.011], [0, 0.011]].forEach((a) => add(inn, new THREE.CylinderGeometry(0.0022, 0.0022, 0.004, 10), mat(0xd8c07a, { metalness: 0.8, roughness: 0.3 }), a[0], a[1], 0.002).rotation.x = PI / 2);
  // cable out of the bottom
  const cab = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(o.cable ?? [v3(0, -0.026, 0.016), v3(0, -0.05, 0.02), v3(0, -0.09, 0.045)]), 24, 0.0032, 10), mat(o.cableCol ?? 0xf1f1ec, { roughness: 0.6 }));
  return { g, base, cover, pins, inn, fuse, cab };
}
// the imaginary plug with none of its tricks: small, two bare pins, thin cable
function buildBadPlug(par) {
  const g = new THREE.Group(); par.add(g); add(g, rbox(0.034, 0.03, 0.018, 0.005), mat(0x2b2d31, { roughness: 0.5 }), 0, 0, 0.009);
  [-1, 1].forEach((d) => add(g, new THREE.CylinderGeometry(0.0022, 0.0022, 0.019, 10), PINM(), d * 0.0095, 0, -0.0095).rotation.x = PI / 2);
  return g;
}
// double wall socket (146 x 86 mm) facing +z; outlet 0 is the left one
function buildSocket(par, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const w = mat(0xf6f6f2, { roughness: 0.35 }), sl = mat(0x141517, { roughness: 0.9 });
  add(g, rbox(0.146, 0.086, 0.01, 0.004), w, 0, 0, 0.005);
  [-1, 1].forEach((d) => { const cx = d * 0.036;
    box(g, 0.0042, 0.0084, 0.0015, sl, cx, 0.011 - 0.006, 0.0103); [-1, 1].forEach((s) => box(g, 0.0068, 0.0044, 0.0015, sl, cx + s * 0.0111, -0.011 - 0.006, 0.0103));
    add(g, rbox(0.012, 0.018, 0.005, 0.0015), w, cx + d * 0.026, 0.02, 0.012);                                    // rocker switch
    box(g, 0.004, 0.0035, 0.0006, mat(0xd94a3a, { emissive: 0xd94a3a, emissiveIntensity: 0.4 }), cx + d * 0.026, 0.027, 0.0148); });
  [-1, 1].forEach((d) => add(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.001, 14), mat(0xdcdcd6, { metalness: 0.5 }), d * 0.066, 0, 0.0105).rotation.x = PI / 2);
  return g;
}
// a macro hand (the pull in secret 4)
function buildHand(par, skinC) {
  const g = new THREE.Group(); par.add(g); const sk = mat(skinC, { roughness: 0.55 }), nail = mat(0xf2d6c8, { roughness: 0.3 });
  add(g, rbox(0.085, 0.024, 0.09, 0.011), sk, 0, 0, 0.045);
  K.fing = [];
  [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => { const f = new THREE.Group(); f.position.set(k * 0.02, 0, 0.0); g.add(f); const L = [0.036, 0.024, 0.019][0] * (i === 0 || i === 3 ? 0.9 : 1);
    const s1 = new THREE.Group(); f.add(s1); capsule(s1, 0.0095, 0.0088, L, sk).rotation.x = -PI / 2;
    const s2 = new THREE.Group(); s2.position.z = -L; s1.add(s2); capsule(s2, 0.0088, 0.008, 0.024, sk).rotation.x = -PI / 2;
    const s3 = new THREE.Group(); s3.position.z = -0.024; s2.add(s3); capsule(s3, 0.008, 0.0072, 0.018, sk).rotation.x = -PI / 2; add(s3, new THREE.BoxGeometry(0.011, 0.002, 0.012), nail, 0, 0.0075, -0.012);
    K.fing.push([s1, s2, s3]); });
  const th = new THREE.Group(); th.position.set(0.045, -0.006, 0.05); g.add(th); th.rotation.set(0, 0.5, 0.4); capsule(th, 0.011, 0.0095, 0.03, sk).rotation.x = -PI / 2;
  const th2 = new THREE.Group(); th2.position.z = -0.03; th.add(th2); capsule(th2, 0.0095, 0.0085, 0.024, sk).rotation.x = -PI / 2; K.thumb = [th, th2];
  const slv = add(g, new THREE.CylinderGeometry(0.045, 0.048, 0.2, 18), mat(0x3f9b6c, { roughness: 0.85 }), 0, 0, 0.17); slv.rotation.x = PI / 2; slv.scale.set(1, 1, 0.6);
  return g;
}
// ================= set: open-plan kitchen-living room at night =================
function woodTex() { return tex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#8a5a36', '#93623c', '#7f5231', '#9a6a42'][i % 4]; c.fillRect(0, (i * h) / 8, w, h / 8);
  c.strokeStyle = 'rgba(40,20,10,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, (i * h) / 8); c.lineTo(w, (i * h) / 8); c.stroke(); const o = (hash(i, 3) * w) | 0; c.beginPath(); c.moveTo(o, (i * h) / 8); c.lineTo(o, ((i + 1) * h) / 8); c.stroke();
  for (let k = 0; k < 20; k++) { c.strokeStyle = 'rgba(60,30,15,0.12)'; c.beginPath(); const y = (i * h) / 8 + hash(i, k) * (h / 8); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); c.stroke(); } } }); }
function tileTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#e9eef0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9c4c9'; c.lineWidth = 3; for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); const off = (y / 32) % 2 ? 32 : 0; for (let x = off; x <= w; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }); }
function rugTex() { return tex(256, 256, (c, w, h) => { c.fillStyle = '#2f5b6b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9c46a'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.strokeStyle = '#d96c4a'; c.lineWidth = 4; c.strokeRect(34, 34, w - 68, h - 68);
  for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(w / 2, h / 2, 14 + k * 14, 0, PI * 2); c.strokeStyle = k % 2 ? '#e9c46a' : '#f4efe2'; c.lineWidth = 3; c.stroke(); } }); }
function nightTex() { return tex(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1633'); g.addColorStop(1, '#1d2f5a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(255,${200 + 40 * hash(k, 2)},140,${0.5 + 0.5 * hash(k, 3)})`; c.fillRect(hash(k, 4) * w, h * 0.55 + hash(k, 5) * h * 0.4, 6 + 8 * hash(k, 6), 8 + 10 * hash(k, 7)); }
  for (let k = 0; k < 30; k++) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(hash(k, 8) * w, hash(k, 9) * h * 0.45, 2, 2); } }); }
function buildSet(R) {
  const wall = mat(0xd9c9b0, { roughness: 0.9 }), wall2 = mat(0x3f5a78, { roughness: 0.9 }), cab = mat(0x2f4f4a, { roughness: 0.55 }), top = mat(0xe8e2d6, { roughness: 0.35 }), wood = mat(0xffffff, { map: woodTex(), roughness: 0.6 });
  wood.map.wrapS = wood.map.wrapT = THREE.RepeatWrapping; wood.map.repeat.set(3, 3);
  add(R, new THREE.PlaneGeometry(10, 9), wood, 0, 0, 3.0).rotation.x = -PI / 2;
  add(R, new THREE.PlaneGeometry(10, 2.7), wall, 0, 1.35, 0);
  const lw = add(R, new THREE.PlaneGeometry(9, 2.7), wall2, -3.6, 1.35, 3.5); lw.rotation.y = PI / 2;
  box(R, 10, 0.1, 0.02, mat(0xf4f0e6), 0, 0.05, 0.01);
  // kitchen run: base units, doors with handles, worktop, tiled splashback, wall units, hob, sink, window over the sink
  for (let i = 0; i < 6; i++) { const x = -1.5 + i * 0.6; add(R, rbox(0.58, 0.82, 0.58, 0.01), cab, x, 0.49, 0.3); box(R, 0.18, 0.02, 0.02, mat(0xc9c9c9, { metalness: 0.8, roughness: 0.3 }), x, 0.8, 0.6);
    add(R, rbox(0.58, 0.7, 0.34, 0.01), cab, x, 1.92, 0.17); box(R, 0.02, 0.16, 0.02, mat(0xc9c9c9, { metalness: 0.8, roughness: 0.3 }), x + 0.22, 1.66, 0.35); }
  box(R, 3.64, 0.06, 0.2, mat(0x1c2a28), 0.0, 0.04, 0.5);
  add(R, rbox(3.7, 0.04, 0.64, 0.008), top, 0.0, 0.92, 0.32);
  const tl = mat(0xffffff, { map: tileTex(), roughness: 0.3 }); tl.map.wrapS = tl.map.wrapT = THREE.RepeatWrapping; tl.map.repeat.set(7, 1.2); add(R, new THREE.PlaneGeometry(3.7, 0.62), tl, 0, 1.25, 0.002);
  box(R, 0.6, 0.012, 0.5, mat(0x1a1a1a, { roughness: 0.2 }), 1.2, 0.946, 0.3);
  [[1.05, 0.2], [1.35, 0.2], [1.05, 0.42], [1.35, 0.42]].forEach((p) => add(R, new THREE.TorusGeometry(0.07, 0.008, 6, 20), mat(0x555555, { metalness: 0.6 }), p[0], 0.955, p[1]).rotation.x = PI / 2);
  box(R, 0.5, 0.02, 0.4, mat(0xc8ccd0, { metalness: 0.8, roughness: 0.25 }), -0.95, 0.935, 0.3);
  const tap = add(R, new THREE.TorusGeometry(0.09, 0.012, 8, 16, PI), mat(0xd0d4d8, { metalness: 0.9, roughness: 0.2 }), -0.95, 1.05, 0.12); tap.rotation.y = PI / 2;
  // window above the sink
  const win = add(R, new THREE.PlaneGeometry(0.9, 0.8), mat(0xffffff, { map: nightTex(), emissive: 0x223355, emissiveIntensity: 0.6, roughness: 0.2 }), -2.55, 1.6, 0.004);
  box(R, 0.95, 0.04, 0.06, mat(0xf4f0e6), -2.55, 1.2, 0.03); box(R, 0.95, 0.04, 0.06, mat(0xf4f0e6), -2.55, 2.0, 0.03); box(R, 0.04, 0.8, 0.06, mat(0xf4f0e6), -2.55, 1.6, 0.03);
  // kettle, toaster, fruit bowl, mugs
  const kt = new THREE.Group(); kt.position.set(0.2, 0.94, 0.33); R.add(kt); K.kettle = kt;
  add(kt, new THREE.CylinderGeometry(0.085, 0.1, 0.018, 24), mat(0x1c1c1c), 0, 0.009, 0);
  add(kt, new THREE.CylinderGeometry(0.075, 0.092, 0.2, 24), mat(0xd94a3a, { roughness: 0.3, metalness: 0.3 }), 0, 0.12, 0);
  add(kt, new THREE.SphereGeometry(0.075, 20, 10, 0, PI * 2, 0, PI / 2), mat(0xd94a3a, { roughness: 0.3, metalness: 0.3 }), 0, 0.22, 0).scale.y = 0.4;
  add(kt, new THREE.TorusGeometry(0.07, 0.014, 8, 16, PI), mat(0x1c1c1c), 0.09, 0.14, 0).rotation.z = -PI / 2;
  add(kt, new THREE.ConeGeometry(0.02, 0.07, 10), mat(0xd94a3a, { roughness: 0.3, metalness: 0.3 }), -0.1, 0.19, 0).rotation.z = PI / 2.6;
  add(R, rbox(0.26, 0.18, 0.16, 0.02), mat(0xc9ccd0, { metalness: 0.7, roughness: 0.3 }), 0.95 - 0.6, 1.03, 0.2);
  add(R, new THREE.SphereGeometry(0.12, 18, 10, 0, PI * 2, PI / 2, PI / 2), mat(0xf4efe2), -0.35, 1.06, 0.4);
  [[-0.4, 0.38, 0xf2b633], [-0.3, 0.42, 0x3f9b6c], [-0.34, 0.33, 0xd9483a]].forEach((a) => add(R, new THREE.SphereGeometry(0.04, 12, 8), mat(a[2]), a[0], 1.0, a[1]));
  // living side: sofa, cushions, armchair, coffee table, rug, floor lamp, TV unit, shelves, plant, frames
  const rug = add(R, new THREE.PlaneGeometry(1.8, 2.6), mat(0xffffff, { map: rugTex(), roughness: 0.95 }), -0.7, 0.004, 2.7); rug.rotation.x = -PI / 2;
  const sofa = new THREE.Group(); sofa.position.set(-1.9, 0, 2.6); sofa.rotation.y = PI / 2.6; R.add(sofa); const sm = mat(0xc56b3e, { roughness: 0.85 });
  add(sofa, rbox(1.9, 0.42, 0.85, 0.06), sm, 0, 0.21, 0); add(sofa, rbox(1.9, 0.5, 0.22, 0.08), sm, 0, 0.62, -0.32); [-1, 1].forEach((d) => add(sofa, rbox(0.2, 0.62, 0.85, 0.08), sm, d * 0.95, 0.31, 0));
  [-0.45, 0.45].forEach((x) => add(sofa, rbox(0.86, 0.14, 0.62, 0.06), mat(0xd47d4f, { roughness: 0.85 }), x, 0.48, 0.06));
  add(sofa, rbox(0.36, 0.34, 0.12, 0.06), mat(0xe9c46a, { roughness: 0.9 }), -0.62, 0.66, -0.16).rotation.z = 0.2;
  K.sofa = sofa;
  const ac = new THREE.Group(); ac.position.set(1.75, 0, 2.9); ac.rotation.y = -PI / 2.2; R.add(ac); const am = mat(0x3f6b8a, { roughness: 0.85 }); K.arm = ac;
  add(ac, rbox(0.85, 0.42, 0.8, 0.06), am, 0, 0.21, 0); add(ac, rbox(0.85, 0.55, 0.2, 0.08), am, 0, 0.65, -0.3); [-1, 1].forEach((d) => add(ac, rbox(0.16, 0.6, 0.8, 0.07), am, d * 0.42, 0.3, 0));
  add(R, rbox(0.55, 0.06, 1.0, 0.02), mat(0x6b4a2e, { roughness: 0.5 }), -0.45, 0.42, 2.75); [-1, 1].forEach((d) => [-1, 1].forEach((e) => box(R, 0.04, 0.4, 0.04, mat(0x4a3220), -0.45 + d * 0.22, 0.2, 2.75 + e * 0.45)));
  add(R, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14), mat(0xf4efe2), -0.4, 0.5, 2.6); add(R, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 14), mat(0x2a2a2a), -0.5, 0.46, 2.95);
  // floor lamp (warm) at the sofa's end, its cable across the floor
  const fl = new THREE.Group(); fl.position.set(-2.6, 0, 3.75); R.add(fl); add(fl, new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20), mat(0x2a2a2a), 0, 0.015, 0);
  add(fl, new THREE.CylinderGeometry(0.012, 0.012, 1.5, 8), mat(0x2a2a2a, { metalness: 0.6 }), 0, 0.77, 0); add(fl, new THREE.CylinderGeometry(0.14, 0.24, 0.3, 20, 1, true), mat(0xf6e2b8, { emissive: 0xffc27a, emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 1.6, 0);
  K.lampL = new THREE.PointLight(0xffb468, 7, 7, 1.6); K.lampL.position.set(-2.6, 1.55, 3.75); R.add(K.lampL);
  K.cableC = new THREE.CatmullRomCurve3([v3(-2.6, 0.008, 3.75), v3(-1.95, 0.008, 3.7), v3(-1.35, 0.008, 3.05), v3(-1.15, 0.008, 2.3), v3(-1.0, 0.008, 1.5), v3(-1.2, 0.008, 0.8), v3(-1.9, 0.008, 0.3), v3(-2.2, 0.2, 0.02)]);
  K.cable = add(R, new THREE.TubeGeometry(K.cableC, 80, 0.0045, 8), mat(0xf1f1ec, { roughness: 0.6 }));
  K.hot = add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(-1.32, 0.008, 2.95), v3(-1.22, 0.008, 2.6), v3(-1.15, 0.008, 2.3), v3(-1.1, 0.008, 2.05)]), 30, 0.0058, 8), mat(0x3a2a20, { emissive: 0xff5a1a, emissiveIntensity: 0, roughness: 0.6 }));
  // TV unit + TV, shelf, plant, frames on the back wall right of the kitchen
  add(R, rbox(1.4, 0.45, 0.4, 0.02), mat(0x6b4a2e, { roughness: 0.5 }), 3.1, 0.23, 0.35); add(R, rbox(1.1, 0.64, 0.05, 0.01), mat(0x0c0d10, { roughness: 0.2, emissive: 0x1a2a4a, emissiveIntensity: 0.5 }), 3.1, 0.9, 0.3);
  add(R, new THREE.CylinderGeometry(0.16, 0.12, 0.3, 14), mat(0xd96c4a), 2.15, 0.15, 0.4); for (let k = 0; k < 9; k++) { const lf = add(R, new THREE.SphereGeometry(0.11, 8, 6), mat(0x3f8b4c, { roughness: 0.8 }), 2.15 + 0.12 * Math.cos(k * 2.4), 0.45 + 0.08 * k % 0.5, 0.4 + 0.12 * Math.sin(k * 2.4)); lf.scale.set(1, 1.6, 0.5); }
  [[2.6, 1.75, 0xe9c46a], [3.3, 1.9, 0x6fd3ff], [3.8, 1.6, 0xd96c4a]].forEach((f) => { add(R, rbox(0.4, 0.5, 0.03, 0.005), mat(0x2a2420), f[0], f[1], 0.02); add(R, new THREE.PlaneGeometry(0.32, 0.42), mat(f[2], { roughness: 0.8 }), f[0], f[1], 0.037); });
  // ceiling pendant over the worktop
  [-0.6, 0.6].forEach((x) => { add(R, new THREE.CylinderGeometry(0.003, 0.003, 0.7, 6), mat(0x222222), x, 2.35, 0.9); add(R, new THREE.ConeGeometry(0.13, 0.16, 18, 1, true), mat(0x1f3a3a, { side: THREE.DoubleSide, emissive: 0xffc27a, emissiveIntensity: 0.15 }), x, 1.98, 0.9); });
}
// ================= sparks + smoke =================
const _o = new THREE.Object3D();
function sparks(n) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1a8 }), n); m.frustumCulled = false; m.castShadow = false; m.count = n; LL.scene.add(m); return m; }
function setSparks(m, P, bursts, t, sc = 1) { let j = 0;
  bursts.forEach(([t0, n, pw]) => { const a = t - t0; for (let i = 0; i < n && j < m.count; i++, j++) { const life = 0.25 + 0.45 * hash(i + t0 * 10, 1);
    if (a < 0 || a > life) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.0001); }
    else { const th = hash(i, 2) * PI * 2, ph = hash(i, 3) * 0.9, sp = pw * (0.6 + 1.4 * hash(i, 4)); _o.position.set(P.x + Math.cos(th) * Math.sin(ph + 0.4) * sp * a, P.y + Math.cos(ph) * sp * a * 0.6 - 4.9 * a * a + 0.6 * a, P.z + Math.abs(Math.sin(th)) * sp * a * 0.8 + 0.6 * sp * a);
      _o.scale.setScalar(sc * 0.0022 * (1 - a / life) + 0.0004); }
    _o.updateMatrix(); m.setMatrixAt(j, _o.matrix); } });
  for (; j < m.count; j++) { _o.position.set(0, -50, 0); _o.scale.setScalar(0.0001); _o.updateMatrix(); m.setMatrixAt(j, _o.matrix); } m.instanceMatrix.needsUpdate = true; }
function buildSmoke(n) { K.smoke = []; for (let i = 0; i < n; i++) { const s = add(LL.scene, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8d8f94, transparent: true, opacity: 0.3, depthWrite: false, roughness: 1 })); s.castShadow = s.receiveShadow = false; K.smoke.push(s); } }
function setSmoke(Ts, amt, src) { K.smoke.forEach((s, i) => { const per = 2.2, ph = (Ts * 0.9 + i / K.smoke.length * per) % per, u = ph / per; const p = src[i % src.length];
  s.visible = false; s.position.set(p.x + 0.12 * Math.sin(i * 2.1 + Ts) * u, p.y + 0.02 + 0.9 * u, p.z + 0.1 * Math.cos(i * 1.7 + Ts) * u); s.scale.setScalar(0.02 + 0.07 * u); s.material.opacity = 0.22 * amt * Math.sin(u * PI); }); }
// ================= setup =================
export function setup(L) {
  L.caption = () => {};   // render.py paints the captions (the engine's own would ghost under them)
  LL = L; L.sky('#0b1430', '#15244a', 40, 120); L.camera.far = 60; L.camera.near = 0.004; L.camera.updateProjectionMatrix();
  K.hemi = new THREE.HemisphereLight(0xcfd8ff, 0x5a4636, 1.0); L.scene.add(K.hemi);
  const key = new THREE.DirectionalLight(0xffe2bd, 1.5); key.position.set(3, 5, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; L.scene.add(key); L.scene.add(key.target); key.target.position.set(0, 0, 1.5); K.key = key;
  K.pend = new THREE.PointLight(0xffd29a, 6, 5, 1.5); K.pend.position.set(0, 1.9, 0.9); L.scene.add(K.pend);
  K.rim = new THREE.PointLight(0x6f9bff, 5, 8, 1.5); K.rim.position.set(-2.5, 2.0, 0.5); L.scene.add(K.rim);
  K.flash = new THREE.PointLight(0xfff0b0, 0, 3, 1.6); L.scene.add(K.flash);
  const R = (K.R = new THREE.Group()); L.scene.add(R); buildSet(R);
  K.man = new Rider(R, 4111, { style: 0, skin: 0xd9a07a, top: 0x3f9b6c, bot: 0x2b3a55, hair: 0x2a1c14, short: false, shoe: 0x9a9a9a });
  K.wom = new Rider(R, 4127, { style: 1, skin: 0x7a4b30, top: 0xf2b633, bot: 0x3a3a3a, hair: 0x111111, short: true, shoe: 0xf4f4f0 });
  K.old = new Rider(R, 4139, { style: 3, skin: 0xf2c9a8, top: 0x6a4fb0, bot: 0x6b5a44, hair: 0xd8d8d8, short: false, shoe: 0x6b4426 });
  const pp = new THREE.Group(); K.wom.ar[0].h.add(pp); add(pp, rbox(0.075, 0.15, 0.009, 0.008), mat(0x1a1a1a, { roughness: 0.3 }), 0, -0.08, 0.04); add(pp, new THREE.PlaneGeometry(0.066, 0.135), mat(0x9fd4f0, { emissive: 0x6fa8d0, emissiveIntensity: 0.8 }), 0, -0.08, 0.0447); K.phone = pp;
  const np = new THREE.Group(); K.old.ar[1].h.add(np); np.position.set(-0.13, -0.09, 0.06); [-1, 1].forEach((d) => { const p = add(np, new THREE.PlaneGeometry(0.24, 0.32), mat(0xe8e4da, { side: THREE.DoubleSide, roughness: 0.9 }), d * 0.12, 0, 0); p.rotation.y = d * 0.3; });
  // the man's grab pose -> where his right hand is -> the socket goes there (on the splashback)
  K.MX = 0.55; K.MZ = 0.8; const hp = new THREE.Vector3();
  for (let it = 0; it < 3; it++) { manPose(-0.3, 0); K.man.r.updateMatrixWorld(true); K.man.ar[0].h.getWorldPosition(hp); K.MZ += 0.05 - hp.z; }
  console.log('man base', K.MX.toFixed(3), K.MZ.toFixed(3), 'hand', hp.x.toFixed(3), hp.y.toFixed(3), hp.z.toFixed(3));
  K.SOCK = v3(hp.x + 0.036, hp.y - 0.02, 0.0);
  K.sock = buildSocket(R, K.SOCK.x, K.SOCK.y, 0.0);
  K.sock2 = buildSocket(R, -2.2, 0.32, 0.0);                                                           // low socket by the sofa (the lamp's)
  K.bad = buildBadPlug(R);
  add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(K.SOCK.x - 0.036, K.SOCK.y - 0.03, 0.03), v3(K.SOCK.x - 0.04, K.SOCK.y - 0.12, 0.06), v3(0.3, 0.955, 0.2), v3(0.26, 0.955, 0.3)]), 30, 0.0025, 8), mat(0x2b2d31));
  K.plug = buildPlug(R, { cable: [v3(0, -0.026, 0.016), v3(0, -0.07, 0.03), v3(0.01, -0.15, 0.08), v3(0.05, -0.2, 0.2)] });
  K.floorPlug = buildPlug(R, { col: 0x1d1f22, cableCol: 0x1d1f22, cable: [v3(0, -0.026, 0.016), v3(0, -0.06, 0.02), v3(0.06, -0.12, 0.02), v3(0.3, -0.18, 0.02)] });
  K.floorPlug.g.position.set(0.07, 0.033, 3.15); K.floorPlug.g.rotation.set(PI / 2, 0, 0.6);   // lying on its back, pins up
  K.hand = buildHand(R, 0xd9a07a); K.hand.visible = false;
  K.sp = sparks(220); buildSmoke(26);
  // studio for the exploded turntable: a dark disc + a big warm rim
  const st = (K.studio = new THREE.Group()); st.position.set(0, -40, 0); L.scene.add(st);
  add(st, new THREE.CylinderGeometry(0.22, 0.24, 0.02, 48), mat(0x14233a, { roughness: 0.4, metalness: 0.3 }), 0, -0.06, 0);
  add(st, new THREE.SphereGeometry(6, 24, 16), mat(0x0a1426, { side: THREE.BackSide, roughness: 1 }), 0, 0, 0);
  K.tplug = buildPlug(st, { cable: [v3(0, -0.026, 0.016), v3(0, -0.05, 0.02), v3(0, -0.08, 0.02)] }); K.tplug.g.position.set(0, 0.01, 0);
  const sk1 = new THREE.SpotLight(0xffd2a0, 9, 3, 0.6, 0.5, 1.2); sk1.position.set(0.5, 0.6, 0.6); sk1.target = K.tplug.g; st.add(sk1);
  const sk2 = new THREE.PointLight(0x6fd3ff, 3, 2, 1.2); sk2.position.set(-0.4, 0.2, -0.3); st.add(sk2); const sk3 = new THREE.PointLight(0xffffff, 1.5, 2, 1.2); sk3.position.set(0, 0.3, 0.5); st.add(sk3);
}
// ================= people poses =================
function manPose(Th, re) {   // at the worktop, right arm reaching the socket; re = recoil
  const m = K.man, Y = PI - 0.6, bk = 0.025 * seg(Th, -0.3, 0.06) + 0.18 * re; m.r.position.set(K.MX - Math.sin(Y) * bk + 0.01 * nz(Th, 1), 0, K.MZ - Math.cos(Y) * bk); m.r.rotation.set(0, Y, 0);
  act(m, { t: Th, lean: 0.22 * (1 - re) - 0.12 * re, react: 0.25 * re, hold: [[-1.45 + 0.05 * Math.sin(Th * 3), -0.05, -0.12], [-0.25, 0.1, -0.6]], look: 0.15 + 0.35 * re, pitch: 0.15 * (1 - re) - 0.25 * re * (1 - seg(Th, 0.5, 1.2)), fear: Math.max(re, 0.05), hop: 0.25 * Math.sin(clamp((Th - 0.08) / 0.45) * PI) * (re > 0 ? 1 : 0) });
  const a0 = m.ar[0], a1 = m.ar[1];   // recoil: the stung hand snaps back to his chest, the other hand comes up to it
  a0.s.rotation.set(lerp(-1.45, -0.55 + 0.1 * nz(Th * 6, 2), re), 0, lerp(-0.05, -0.35, re)); a0.e.rotation.set(lerp(-0.12, -2.1, re), 0, 0); a0.h.rotation.set(0.4 * re, 0, 0);
  a1.s.rotation.set(lerp(-0.25, -0.75, re), 0, lerp(0.1, 0.45, re)); a1.e.rotation.set(lerp(-0.6, -1.7, re), 0, 0);
}
function womPose(Th, lift, fear, look) {
  const w = K.wom, s = K.sofa, r = s.rotation.y; w.r.position.set(s.position.x + 0.45 * Math.cos(r) + 0.08 * Math.sin(r), 0.52, s.position.z - 0.45 * Math.sin(r) + 0.08 * Math.cos(r)); w.r.rotation.set(0, r, 0);
  w.ride({ t: Th + 5, look: look, fear: fear });
  w.lg.forEach((l) => { l.h.rotation.x = -1.45 - 0.6 * lift; l.k.rotation.x = 1.3 - 0.9 * lift + 0.05 * nz(Th * 2, l.d); });
  const ph = 1 - lift;
  w.ar[0].s.rotation.set(-0.85 * ph - 0.2 * lift, 0, -0.15 - 0.45 * lift); w.ar[0].e.rotation.set(-1.2 * ph - 0.3 * lift, 0, 0);
  w.ar[1].s.rotation.set(-0.5 * ph - 0.1 * lift, 0, 0.2 + 0.4 * lift); w.ar[1].e.rotation.set(-0.9 * ph - 0.3 * lift, 0, 0);
  w.sp.rotation.x = -0.1 - 0.25 * lift; w.nk.rotation.x = 0.35 * ph * (1 - seg(fear, 0.2, 0.6)) + 0.3 * seg(look, -0.4, -1) ;
}
function oldPose(Th, start) {
  const o = K.old, a = K.arm; o.r.position.set(a.position.x, 0.46, a.position.z); o.r.rotation.set(0, a.rotation.y, 0);
  o.ride({ t: Th + 11, look: -0.6 * start + 0.1 * nz(Th, 3), fear: start * 0.8 });
  o.ar.forEach((q) => { q.s.rotation.set(-0.9 - 0.4 * start, 0, q.d * 0.15); q.e.rotation.set(-1.15 + 0.4 * start, 0, 0); });
}
function hidePeople(v) { K.man.r.visible = K.wom.r.visible = K.old.r.visible = v; }
// ================= the hook at hook-time Th (also replayed in slow motion in the close-up) =================
const HOT = [v3(-1.28, 0.01, 2.8), v3(-1.18, 0.01, 2.45), v3(-1.11, 0.01, 2.12)];
function hookAt(Th) {
  hidePeople(true); K.studio.visible = false; K.R.visible = true; K.hand.visible = false;
  const re = seg(Th, 0.08, 0.26) * (1 - 0.45 * seg(Th, 1.6, 3.0));
  manPose(Th, re);
  // the bad plug: in his hand until the spark, then left hanging half out of the socket
  K.plug.g.visible = false; K.bad.visible = true;
  const out = 0.004 + 0.016 * seg(Th, -0.3, 0.06);
  K.bad.position.set(K.SOCK.x - 0.036, K.SOCK.y - 0.017, out + 0.0105 + (Th > 0.08 ? 0.002 * Math.sin(clamp((Th - 0.08) * 20) * PI) : 0)); K.bad.rotation.set(0.05 * seg(Th, 0.08, 0.2), 0, 0.08 * seg(Th, 0.08, 0.3));
  const S = v3(K.SOCK.x - 0.036, K.SOCK.y - 0.017, 0.014);
  setSparks(K.sp, S, [[-0.02, 110, 1.6], [1.25, 50, 1.0], [2.9, 30, 0.8], [4.6, 30, 0.8]], Th, 1.6);
  K.flash.position.copy(S).add(v3(0, 0, 0.08)); K.flash.intensity = 14 * (Math.exp(-Math.max(0, Th + 0.02) * 9) * (Th > -0.02 ? 1 : 0) + 0.6 * Math.exp(-Math.max(0, Th - 1.25) * 12) * (Th > 1.25 ? 1 : 0));
  // the thin lamp cable cooking by the sofa: glows, smokes
  const hot = seg(Th, -0.5, 2.6); K.hot.material.emissiveIntensity = 0.4 + 2.2 * hot * (0.85 + 0.15 * Math.sin(Th * 13)); setSmoke(Th, 0.35 + 0.65 * hot, HOT);
  womPose(Th, seg(Th, 2.45, 2.85), Math.max(seg(Th, 2.2, 2.6), 0.35 * seg(Th, 0.1, 0.3)), -0.25 * seg(Th, 0.1, 0.35) + 0.6 * seg(Th, 2.2, 2.5));
  oldPose(Th, seg(Th, 0.12, 0.35));
  K.phone.visible = true;
  if (K.H3) { K.man.r.visible = false; K.hand.visible = true; const P = K.bad.position, r2 = seg(Th, 0.08, 0.2);
    K.hand.position.set(P.x + 0.003, P.y + 0.04 + 0.05 * r2, P.z + 0.03 + 0.13 * r2); K.hand.rotation.set(0.55 - 0.5 * r2, -0.15, 0.1 * r2);
    K.fing.forEach((f) => { f[0].rotation.x = 0.35 - 0.3 * r2; f[1].rotation.x = 0.9 - 0.6 * r2; f[2].rotation.x = 0.55 - 0.4 * r2; }); }
}
function hookCam(L, Th) {
  if (Th < 2.0) { const u = Th / 2, tx = 0.3 * K.SOCK.x + 0.7 * K.MX, tz = 0.3 * 0.05 + 0.7 * K.MZ, ty = 1.3; L.look(v3(tx + 1.2 - 0.1 * u, ty + 0.15, tz + 2.3 - 0.1 * u), v3(tx - 0.1, ty - 0.05, tz - 0.2), 48); }                         // H1: the man at the socket (sparks), the armchair man turning
  else if (Th < 4.05) { const u = (Th - 2) / 2.05; L.look(v3(0.9 - 0.08 * u, 1.6, 3.2 + 0.05 * u), v3(-1.3, 0.45, 2.35), 50); }                 // H2: low along the floor: the cable smoking at her feet
  else { L.look(v3(K.SOCK.x + 0.55, K.SOCK.y + 0.18, 0.72), v3(K.SOCK.x - 0.08, K.SOCK.y + 0.1, 0.1), 40); }                         // H3: close: his hand at the socket
}
// ================= the calm, real plug + the secrets (global time T) =================
function calmRoom(T, o = {}) {   // the room, calm: everyone back to normal; the real plug in the worktop socket
  hidePeople(true); K.studio.visible = false; K.R.visible = true; K.bad.visible = false; K.plug.g.visible = true; K.hand.visible = false; setSparks(K.sp, v3(0, -50, 0), [], 0); K.flash.intensity = 0;
  K.plug.g.position.set(K.SOCK.x - 0.036, K.SOCK.y - 0.006, 0.0105 + (o.out ?? 0)); K.plug.g.rotation.set(0, 0, 0);
  const m = K.man; m.r.position.set(1.2, 0, 1.35); m.r.rotation.set(0, -0.6, 0); act(m, { t: T, hold: [[-0.9, 0.2, -1.5], null], look: 0.2, smile: 0.4 });
  womPose(T, 0, 0, 0.1 * nz(T, 2)); oldPose(T, 0);
  K.hot.material.emissiveIntensity = o.hot ?? 0; setSmoke(T, o.smoke ?? 0, HOT);
}
const DROP = 3 * BAR, QS = 60.7, DROP2 = 17 * BAR;
function shot(L, T) {
  L._t = T; let ov = null; K.hemi.intensity = 1.0; K.key.intensity = 1.5; K.pend.intensity = 6; K.lampL.intensity = 7;
  if (T < 5.55) { const Th = T < 4.05 ? T : lerp(-0.12, 0.42, (T - 4.05) / 1.3); K.H3 = T >= 4.05; hookAt(Th); hookCam(L, T < 4.05 ? T : 4.5);
    ov = (L) => { const S = proj(v3(K.SOCK.x - 0.036, K.SOCK.y - 0.017, 0.02)); if (T < 2) { burst(L, S[0], S[1], T + 0.06, 230, '255,236,150'); glowC(L, S[0], S[1], 260, 0.5 * Math.exp(-T * 4)); burst(L, S[0], S[1], T - 1.25, 120, '255,236,150'); } if (T >= 4.05) burst(L, S[0], S[1], (T - 4.05) * 0.42 - 0.04, 200, '255,236,150');
      if (T >= 2 && T < 4.05) { const H = proj(HOT[1]); glowC(L, H[0], H[1], 200, 0.45 * seg(T, 2, 2.6)); smoke2D(L, H[0], H[1], T, 0.8); } }; return ov; }
  if (T < DROP) {   // calm: the real plug in the socket, slow push-in
    calmRoom(T); const u = (T - 5.55) / (DROP - 5.55); L.look(v3(K.SOCK.x + 0.22 - 0.06 * u, K.SOCK.y + 0.05, 0.42 - 0.12 * u), v3(K.SOCK.x - 0.036, K.SOCK.y - 0.01, 0.0), 34); return null; }
  if (T < 10.1) {   // SECRET 4: a hand pulls it half out
    const out = 0.0095 * seg(T, 8.3, 9.9); calmRoom(T, { out }); const P = K.plug.g.position;
    if (T < 10.1) { hidePeople(false); K.man.r.visible = true; const m = K.man, Y = PI - 0.6, bk = 0.6 * out; m.r.position.set(K.MX - Math.sin(Y) * bk, 0, K.MZ - Math.cos(Y) * bk); m.r.rotation.set(0, Y, 0);
      act(m, { t: T, lean: 0.22, hold: [[-1.45 + 0.02 * Math.sin(T * 3), -0.05, -0.12], [-0.25, 0.1, -0.6]], look: 0.15, pitch: 0.15, smile: 0.2 });
      const u = (T - DROP) / (10.1 - DROP); L.look(v3(K.SOCK.x + 0.55 - 0.1 * u, K.SOCK.y + 0.12, 0.75 - 0.15 * u), v3(K.SOCK.x - 0.02, K.SOCK.y - 0.02, 0.05), 38); }
    else { hidePeople(false); const u = (T - 10.1) / 3.2; L.look(v3(P.x - 0.22 + 0.02 * u, P.y - 0.03, 0.021), v3(P.x, P.y - 0.011, 0.015), 20); }
    if (T > 10.6) ov = (L) => { const A = proj(v3(P.x + 0.0111, P.y - 0.011, 0.0135)); ringLabel(L, A[0], A[1], 62, 'SLEEVE', seg(T, 11.7, 12.1), '111,211,255'); const B = proj(v3(P.x + 0.0111, P.y - 0.011, 0.004)); ringLabel(L, B[0], B[1], 0, T > 10.1 ? 'LIVE' : '', seg(T, 10.2, 10.5) * (1 - seg(T, 11.5, 11.7)), '255,138,61'); };
    return ov; }
  if (T < 17.73) { calmRoom(T); L.look(v3(0.5, 1.5, 3), v3(0, 1, 0), 40); return null; }     // (blueprint sleeves 10.1-17.73)
  if (T < 22.8) {   // SECRET 3: the plug held up in the kitchen; the earth pin is longer
    calmRoom(T); hidePeople(false); const P = K.plug.g, u = (T - 17.73) / 5.07;
    P.position.set(0.9, 0.971, 0.38); P.rotation.set(PI / 2, 0, 0.35);      // a spare plug lying on the worktop, pins up
    L.look(v3(0.9 + 0.16 - 0.03 * u, 1.02 + 0.004 * u, 0.38 + 0.17 + 0.02 * u), v3(0.9, 0.99, 0.38), 27);
    ov = (L) => { P.updateMatrixWorld(true); const tipE = proj(new THREE.Vector3(0, 0.011, -0.0223).applyMatrix4(P.matrixWorld)), tipL = proj(new THREE.Vector3(0.0111, -0.011, -0.0177).applyMatrix4(P.matrixWorld));
      ringLabel(L, tipE[0], tipE[1], 44, T < 20.6 ? 'LONGER' : 'EARTH \u00b7 IN FIRST', seg(T, 18.6, 19.0), T < 20.6 ? '255,138,61' : '111,211,255'); ringLabel(L, tipL[0], tipL[1], 30, '', seg(T, 18.9, 19.3) * (1 - seg(T, 20.4, 20.6)), '234,242,255'); };
    return ov; }
  if (T < 31.8) { calmRoom(T); L.look(v3(0.5, 1.5, 3), v3(0, 1, 0), 40); return null; }     // (blueprint)
  if (T < 35.47) {   // the calm room: she reads, the lamp cable on the floor
    calmRoom(T); const u = (T - 31.8) / 3.67; L.look(v3(0.9 - 0.1 * u, 1.25 - 0.1 * u, 2.0), v3(-1.5, 0.45, 2.3), 46); return null; }
  if (T < 38.0) { calmRoom(T); L.look(v3(0.5, 1.5, 3), v3(0, 1, 0), 40); return null; }     // (blueprint ring)
  if (T < 43.07) {   // the dip: the thin cable warming, the room going dark
    const h = seg(T, 38.2, 42.2); calmRoom(T, { hot: 2.6 * h, smoke: 0.7 * seg(T, 39.5, 42.4) });
    womPose(T, 0.5 * seg(T, 40.6, 41.4), seg(T, 40.2, 41.0), 0.55 * seg(T, 39.8, 40.5));
    const dk = 1 - 0.75 * seg(T, 40.8, 42.8); K.hemi.intensity = 1.0 * dk; K.key.intensity = 1.5 * dk; K.pend.intensity = 6 * dk; K.lampL.intensity = 7 * dk;
    const u = (T - 38) / 5; if (T < 40.53) L.look(v3(0.6 - 0.1 * u, 1.7, 1.2), v3(-1.4, 0.3, 2.5), 50); else L.look(v3(0.4, 1.0, 2.15), v3(-1.6, 0.72, 2.3), 44);
    ov = (L) => { const H = proj(HOT[1]); if (T < 40.53) glowC(L, H[0], H[1], 240, 0.45 * h); smoke2D(L, H[0], H[1], T, 0.8 * seg(T, 39.5, 41.0)); }; return ov; }
  if (T < 50.67) { calmRoom(T); L.look(v3(0.5, 1.5, 3), v3(0, 1, 0), 40); return null; }    // (blueprint fuse)
  if (T < 58.27) {   // the exploded plug on a turntable
    hidePeople(false); K.R.visible = false; K.studio.visible = true; const P = K.tplug, ex = seg(T, 51.0, 53.2) * (1 - 0.0 * seg(T, 57, 58));
    K.studio.rotation.y = 0; P.g.rotation.set(0.2, 2.5 + 0.3 * (T - 50.67), 0);
    P.cover.position.set(0, 0.0, 0.05 * ex); P.inn.position.z = 0.015 + 0.028 * ex; P.fuse.position.set(0.004 + 0.035 * ex, -0.004 + 0.012 * ex, 0.002); P.pins.position.z = -0.03 * ex;
    L.look(v3(0.0, -40 + 0.06, 0.34 - 0.03 * seg(T, 50.67, 58.27)), v3(0, -40 + 0.0, 0), 30); return null; }
  // payoff: he steps on a plug lying pins-up and hops; question background after 60.7
  calmRoom(T); K.floorPlug.g.visible = true;
  const m = K.man, tw = T - 58.27;
  if (T < QS) { const z = 1.55 + Math.min(tw, 0.95) * 1.7, hopA = seg(T, 59.2, 59.35) * (1 - seg(T, 60.4, 60.7));
    m.r.position.set(0.15 + 0.02 * Math.sin(tw * 9) * hopA, 0.05 * Math.abs(Math.sin(tw * 9)) * hopA, z); m.r.rotation.set(0, 0.0, 0.05 * Math.sin(tw * 9) * hopA);
    act(m, { t: T, walk: T < 59.2 ? tw * 7 : undefined, walkAmt: 1, react: 0.6 * hopA, fear: 0.9 * hopA, hop: 0.6 * hopA * Math.abs(Math.sin(tw * 9)), smile: 0.3 * (1 - hopA) });
    if (hopA > 0) { m.lg[1].h.rotation.x = -0.9; m.lg[1].k.rotation.x = 1.6; m.ar[1].s.rotation.set(-0.9, 0, 0.3); m.ar[1].e.rotation.set(-1.0, 0, 0); }
    womPose(T, 0, 0, -0.3 + 0.2 * hopA); K.wom.smile(0.9 * seg(T, 59.4, 59.8)); oldPose(T, 0); if (T > 59.4) K.old.smile(0.7);
    L.look(v3(0.35, 1.0, 5.7), v3(0.1, 0.75, 3.0), 46);
    ov = (L) => { if (T > 59.2 && T < 59.7) { const F = proj(v3(0.07, 0.05, 3.15)); burstC(L, F[0], F[1], T - 59.2, 110, '255,255,255'); } }; return ov; }
  K.floorPlug.g.visible = false; m.r.position.set(0.9, 0, 2.2); m.r.rotation.set(0, -0.5, 0); act(m, { t: T, smile: 0.5, look: -0.3 });
  L.look(v3(1.9, 1.5, 5.2), v3(-0.4, 0.9, 1.8), 48); return null;
}
// ================= overlay helpers (drawn into the 3D frame) =================
function burst(L, x, y, u, r = 90, col = '255,255,255') { if (u < 0 || u > 0.45) return; const c = L.ctx, k = 1 - u / 0.45, R = r * (0.6 + 0.8 * ease(u / 0.15)); c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, R * 1.2); g.addColorStop(0, `rgba(${col},${0.8 * k})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.2, 0, PI * 2); c.fill();
  c.strokeStyle = `rgba(${col},${k})`; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2 + 0.2, e = i % 2 ? 1 : 0.7; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4); c.lineTo(x + Math.cos(a) * R * e, y + Math.sin(a) * R * e); c.stroke(); } c.restore(); }
const burstC = burst;
function smoke2D(L, x, y, T, a) { if (a <= 0) return; const c = L.ctx; for (let i = 0; i < 10; i++) { const u = ((T * 0.45 + i / 10) % 1), px = x + 60 * Math.sin(i * 2.3 + T * 1.3) * u + (hash(i, 1) - 0.5) * 60, py = y - 20 - 420 * u, r = 40 + 130 * u;
  const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(120,118,115,${0.28 * a * Math.sin(u * PI)})`); g.addColorStop(1, 'rgba(120,118,115,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, PI * 2); c.fill(); } }
function glowC(L, x, y, r, a) { if (a <= 0) return; const c = L.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,110,40,${a})`); g.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
function ringLabel(L, x, y, r, s, a, col) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.lineWidth = 7; c.strokeStyle = `rgb(${col})`;
  if (r > 0) { c.beginPath(); c.arc(x, y, r * (0.9 + 0.1 * a), 0, PI * 2); c.stroke(); }
  if (s) { c.font = '800 46px "JetBrains Mono"'; const w = c.measureText(s).width, ly = y - (r || 30) - 70; c.fillStyle = 'rgba(8,20,36,0.85)'; c.fillRect(x - w / 2 - 16, ly - 44, w + 32, 60); c.fillStyle = `rgb(${col})`; c.textAlign = 'center'; c.fillText(s, x, ly);
    c.beginPath(); c.moveTo(x, ly + 16); c.lineTo(x, y - (r || 0) - 4); c.stroke(); } c.restore(); }
function bracket(L, x1, y, x2, s, a) { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgb(255,138,61)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x1, y + 20); c.lineTo(x1, y); c.lineTo(x2, y); c.lineTo(x2, y + 20); c.stroke();
  c.font = '800 46px "JetBrains Mono"'; const w = c.measureText(s).width, mx = (x1 + x2) / 2; c.fillStyle = 'rgba(8,20,36,0.85)'; c.fillRect(mx - w / 2 - 16, y - 76, w + 32, 60); c.fillStyle = 'rgb(255,138,61)'; c.textAlign = 'center'; c.fillText(s, mx, y - 32); c.restore(); }
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t) => shot(L, i * BAR + t)]));
