// PERSON — the everyday person the failure happens to (owner 2026-12-21 evening, after ep10: no name, never introduced, a DIFFERENT person every
// episode, better-looking than ep10's "Norm", smoother animation). Replaces norm.js for new episodes (norm.js stays for ep10 re-renders).
// Usage in a scene.js:
//   import { Person, personSpec } from '/engine/lowpoly/person.js';
//   const p = new Person(group, { spec: personSpec(1003, { top: 'coat' }), mug: true });   // feet at y = 0, faces +z locally
//   p.update(t, { pos, yaw, walk, walkAmt, react: { kind, u }, expr, look: [yaw, pitch], drop });
//   walk = p.phaseFor(distanceWalked) keeps the feet planted (no sliding).
// personSpec(seed, overrides): skin, height (1.58-1.9 m), build, hair (short|long|bun|ponytail|curly|bald|cap|beanie), hairCol, beard, glasses,
//   top (jacket|hoodie|coat|sweater|shirt), topCol, inner (shirt colour under an open jacket/coat), bottom (jeans|trousers|skirt|shorts), bottomCol, shoeCol, scarf.
// react kinds (optionally with react.prev = {kind, u} to chain smoothly, ep15): flinch, jumpBack, lookUp, shrug, thumbsUp, point, arms, squint, wave, handsHead. expr: calm, happy, shock, worried, squint.
// Animation: proper gait (hip swing, knee flex in swing phase, ankle keeps the foot flat then toes off, pelvis bob/yaw, shoulder counter-rotation,
// elbow swing), idle weight shift + breathing + blinks, reactions blended with an overshooting ease, hair/ponytail/scarf lag behind the motion.
import { THREE, v3, clamp, ease, lerp } from './lib.js';

const SKIN = [0xf3cfb3, 0xe8b894, 0xd29a72, 0xb07850, 0x8a5a3c, 0x5e3b27];
const HAIR = [0x1d1a18, 0x3b2a20, 0x6b4a2e, 0xa8743f, 0xd8b26a, 0x8c8c8c, 0xb5452f];
const TOPS = [0x2f6f8f, 0x8f3b3b, 0x3f6b45, 0xd9a441, 0x4b4f8a, 0xe2ddd2, 0x2d3640, 0xc8643a, 0x7a4f8a, 0x5e8f9e];
const BOTT = [0x2e3b55, 0x3a3f47, 0x6b5a44, 0x1f2328, 0x8a7a66, 0x5a6b4a];
const HAIRS = ['short', 'long', 'bun', 'ponytail', 'curly', 'bald', 'cap', 'beanie'];
const TOPT = ['jacket', 'hoodie', 'coat', 'sweater', 'shirt'];
function rng(seed) { let s = (seed * 9301 + 49297) % 233280; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
const pick = (R, a) => a[Math.floor(R() * a.length) % a.length];

export function personSpec(seed, o = {}) {
  const R = rng(seed);
  const s = { skin: pick(R, SKIN), height: 1.6 + R() * 0.28, build: 0.92 + R() * 0.2, hair: pick(R, HAIRS), hairCol: pick(R, HAIR), beard: R() < 0.25,
    glasses: R() < 0.3, top: pick(R, TOPT), topCol: pick(R, TOPS), inner: pick(R, [0xf2efe8, 0xd8dde3, 0x2a2e33, 0xe9d7b0]), bottom: pick(R, ['jeans', 'trousers', 'trousers', 'skirt', 'shorts']),
    bottomCol: pick(R, BOTT), shoeCol: pick(R, [0x2a2421, 0xf0efe9, 0x6a4a30, 0x3a4a6a]), scarf: R() < 0.2 ? pick(R, [0xd9583a, 0xe0b23a, 0x3a8f7a]) : null, capCol: pick(R, TOPS) };
  if (s.bottom === 'jeans') s.bottomCol = pick(R, [0x3d5a80, 0x2e4466, 0x4f6f99]);
  return { ...s, ...o };
}
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.02, ...o });
function mesh(g, m, parent, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
// tapered limb segment hanging down from its pivot (rounded ends)
function limb(parent, r0, r1, len, m) {
  const g = new THREE.CylinderGeometry(r1, r0, len, 9, 2); g.translate(0, -len / 2, 0); mesh(g, m, parent);
  mesh(new THREE.SphereGeometry(r0 * 0.92, 9, 6), m, parent); return len;
}
const backOut = (u) => { u = clamp(u); const c = 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // overshooting ease

export class Person {
  constructor(parent, { spec = personSpec(1), mug = false } = {}) {
    const S = this.spec = spec, k = S.height / 1.75, b = S.build; this.k = k;
    const mt = { skin: M(S.skin), top: M(S.topCol), inner: M(S.inner), bottom: M(S.bottomCol), shoe: M(S.shoeCol), hair: M(S.hairCol, { roughness: 0.9 }),
      dark: M(0x1b1d22, { roughness: 0.4 }), white: M(0xffffff, { roughness: 0.3 }), lip: M(new THREE.Color(S.skin).multiplyScalar(0.72).getHex()) };
    this.mt = mt;
    const root = new THREE.Group(); parent.add(root); this.root = root; this.parent = parent;
    const body = new THREE.Group(); body.scale.setScalar(k); root.add(body);
    const LEG = 0.86; this.LEG = LEG;
    const hips = new THREE.Group(); hips.position.y = LEG; body.add(hips); this.hips = hips;
    const legMat = S.bottom === 'skirt' || S.bottom === 'shorts' ? mt.skin : mt.bottom;
    // pelvis
    const pel = mesh(new THREE.SphereGeometry(0.15, 10, 6), mt.bottom, hips, 0, 0.02, 0); pel.scale.set(1.05 * b, 0.62, 0.78);
    this.legs = [1, -1].map((sd) => {
      const hip = new THREE.Group(); hip.position.set(sd * 0.085 * b, -0.02, 0); hips.add(hip);
      const thighM = S.bottom === 'skirt' ? mt.skin : mt.bottom;
      limb(hip, 0.072 * b, 0.056, 0.42, thighM);
      if (S.bottom === 'shorts') { const g = new THREE.CylinderGeometry(0.068, 0.078 * b, 0.2, 9); g.translate(0, -0.1, 0); mesh(g, mt.bottom, hip); }
      const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee);
      limb(knee, 0.055, 0.042, 0.4, legMat);
      if (S.bottom === 'jeans' || S.bottom === 'trousers') { const g = new THREE.CylinderGeometry(0.052, 0.056, 0.36, 9); g.translate(0, -0.2, 0); mesh(g, mt.bottom, knee); }
      const ankle = new THREE.Group(); ankle.position.y = -0.4; knee.add(ankle);
      const shoe = mesh(new THREE.CapsuleGeometry(0.048, 0.13, 3, 8), mt.shoe, ankle, 0, -0.035, 0.05); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1, 0.75);
      return { hip, knee, ankle, sd };
    });
    if (S.bottom === 'skirt') { const g = new THREE.CylinderGeometry(0.15 * b, 0.25 * b, 0.4, 12, 1, true); g.translate(0, -0.2, 0); const sk = mesh(g, new THREE.MeshStandardMaterial({ color: S.bottomCol, flatShading: true, side: THREE.DoubleSide, roughness: 0.85 }), hips, 0, 0.04, 0); sk.scale.z = 0.8; this.skirt = sk; }
    // torso (lathe: waist -> chest -> shoulders), flattened front-to-back
    const spine = new THREE.Group(); spine.position.y = 0.04; hips.add(spine); this.spine = spine;
    const chest = new THREE.Group(); spine.add(chest); this.chest = chest;
    const prof = [[0.001, 0], [0.135, 0.0], [0.13, 0.1], [0.15, 0.24], [0.175, 0.38], [0.17, 0.45], [0.12, 0.51], [0.055, 0.535], [0.001, 0.54]].map(([r, y]) => new THREE.Vector2(r * b, y));
    const tor = mesh(new THREE.LatheGeometry(prof, 12), mt.top, chest); tor.scale.z = 0.68;
    const open = S.top === 'jacket' || S.top === 'coat';
    if (open) { const sh = mesh(new THREE.BoxGeometry(0.11 * b, 0.42, 0.02), mt.inner, chest, 0, 0.25, 0.112 * b); this.innerStrip = sh;
      for (const sd of [1, -1]) { const lap = mesh(new THREE.BoxGeometry(0.06, 0.2, 0.025), M(new THREE.Color(S.topCol).multiplyScalar(0.8).getHex()), chest, sd * 0.07 * b, 0.42, 0.105 * b); lap.rotation.z = sd * 0.35; } }
    if (S.top === 'coat') { const g = new THREE.CylinderGeometry(0.14 * b, 0.2 * b, 0.42, 12, 1, true); g.translate(0, -0.21, 0); const c = mesh(g, new THREE.MeshStandardMaterial({ color: S.topCol, flatShading: true, side: THREE.DoubleSide, roughness: 0.85 }), chest, 0, 0.06, 0); c.scale.z = 0.75; }
    if (S.top === 'hoodie') { const hood = mesh(new THREE.TorusGeometry(0.1, 0.045, 6, 12), mt.top, chest, 0, 0.51, -0.05); hood.rotation.x = Math.PI / 2 + 0.5; mesh(new THREE.BoxGeometry(0.18 * b, 0.1, 0.03), M(new THREE.Color(S.topCol).multiplyScalar(0.85).getHex()), chest, 0, 0.12, 0.1 * b); }
    if (S.top === 'sweater') { const rib = mesh(new THREE.TorusGeometry(0.06, 0.018, 5, 12), M(new THREE.Color(S.topCol).multiplyScalar(0.85).getHex()), chest, 0, 0.53, 0); rib.rotation.x = Math.PI / 2; }
    if (S.top === 'shirt') { for (const sd of [1, -1]) { const c = mesh(new THREE.BoxGeometry(0.07, 0.035, 0.05), mt.top, chest, sd * 0.045, 0.535, 0.03); c.rotation.z = sd * 0.4; } }
    if (S.scarf) { const sc = mesh(new THREE.TorusGeometry(0.075, 0.035, 6, 14), M(S.scarf), chest, 0, 0.535, 0); sc.rotation.x = Math.PI / 2; this.scarfTail = new THREE.Group(); this.scarfTail.position.set(0.04, 0.52, 0.06); chest.add(this.scarfTail); const g = new THREE.BoxGeometry(0.06, 0.24, 0.02); g.translate(0, -0.12, 0); mesh(g, M(S.scarf), this.scarfTail); }
    // arms
    const armM = S.top === 'shirt' ? mt.top : mt.top;
    this.arms = [1, -1].map((sd) => {
      const sh = new THREE.Group(); sh.position.set(sd * 0.168 * b, 0.425, 0); chest.add(sh);
      limb(sh, 0.056 * b, 0.046, 0.29, armM);
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
      limb(el, 0.046, 0.037, 0.25, armM);
      const wrist = new THREE.Group(); wrist.position.y = -0.25; el.add(wrist);
      const hand = mesh(new THREE.IcosahedronGeometry(0.045, 1), mt.skin, wrist, 0, -0.045, 0); hand.scale.set(0.75, 1.15, 0.95);
      const thumb = mesh(new THREE.CapsuleGeometry(0.014, 0.035, 2, 6), mt.skin, wrist, -sd * 0.03, -0.035, 0.03); thumb.rotation.z = sd * 0.5;
      return { sh, el, wrist, hand, thumb, sd };
    });
    // neck + head
    const neck = new THREE.Group(); neck.position.y = 0.53; chest.add(neck); this.neck = neck;
    mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.09, 8), mt.skin, neck, 0, 0.04, 0);
    const head = new THREE.Group(); head.position.y = 0.065; neck.add(head); this.head = head;
    const skull = mesh(new THREE.IcosahedronGeometry(0.108, 2), mt.skin, head, 0, 0.11, 0); skull.scale.set(0.9, 1.08, 0.98);
    const jaw = mesh(new THREE.IcosahedronGeometry(0.085, 1), mt.skin, head, 0, 0.055, 0.012); jaw.scale.set(0.95, 0.85, 1);
    for (const sd of [1, -1]) mesh(new THREE.IcosahedronGeometry(0.022, 1), mt.skin, head, sd * 0.098, 0.105, 0).scale.set(0.5, 1, 0.8);
    mesh(new THREE.ConeGeometry(0.016, 0.04, 5), mt.skin, head, 0, 0.1, 0.104).rotation.x = Math.PI / 2 - 0.4;   // nose
    this.eyes = [1, -1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.036, 0.124, 0.092); head.add(g); const e = mesh(new THREE.IcosahedronGeometry(0.013, 1), mt.dark, g); e.scale.set(1, 1.2, 0.6); const hl = mesh(new THREE.IcosahedronGeometry(0.004, 0), mt.white, g, 0.004, 0.005, 0.007); return { g, e, hl, sd }; });
    this.brows = [1, -1].map((sd) => ({ b: mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), M(S.hair === 'bald' ? new THREE.Color(S.skin).multiplyScalar(0.6).getHex() : S.hairCol), head, sd * 0.037, 0.152, 0.096), sd }));
    this.smile = mesh(new THREE.TorusGeometry(0.022, 0.0055, 4, 10, Math.PI), mt.lip, head, 0, 0.068, 0.094); this.smile.rotation.z = Math.PI;
    this.oMouth = mesh(new THREE.IcosahedronGeometry(0.016, 1), mt.dark, head, 0, 0.06, 0.09); this.oMouth.scale.set(0.85, 1.2, 0.4);
    this.flat = mesh(new THREE.BoxGeometry(0.036, 0.006, 0.008), mt.lip, head, 0, 0.066, 0.096);
    if (S.glasses) { const gm = M(0x222222, { roughness: 0.4 }); for (const sd of [1, -1]) { const r = mesh(new THREE.TorusGeometry(0.02, 0.004, 4, 12), gm, head, sd * 0.037, 0.124, 0.101); } mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), gm, head, 0, 0.126, 0.104); }
    if (S.beard && S.hair !== 'long') { const bd = mesh(new THREE.SphereGeometry(0.092, 10, 6, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.4), mt.hair, head, 0, 0.1, 0.008); bd.scale.set(0.98, 1.05, 1.05); }
    // hair styles
    this.swing = null; const hairCap = (th = 1.25, sc = [1, 1, 1], y = 0.115) => { const h = mesh(new THREE.SphereGeometry(0.114, 12, 8, 0, Math.PI * 2, 0, th), mt.hair, head, 0, y, -0.006); h.scale.set(...sc); return h; };
    switch (S.hair) {
      case 'short': hairCap(1.2, [0.94, 1.12, 1.04]); break;
      case 'long': { hairCap(1.4, [0.97, 1.12, 1.06]); const g = new THREE.CapsuleGeometry(0.075, 0.16, 3, 8); g.translate(0, -0.13, 0); g.scale(1.25, 1, 0.45); this.swing = new THREE.Group(); this.swing.position.set(0, 0.15, -0.07); head.add(this.swing); mesh(g, mt.hair, this.swing);
        for (const sd of [1, -1]) { const sg = new THREE.CapsuleGeometry(0.03, 0.12, 3, 6); const sm = mesh(sg, mt.hair, head, sd * 0.088, 0.07, -0.025); sm.scale.set(0.8, 1, 1.3); sm.rotation.z = sd * 0.12; } break; }
      case 'bun': hairCap(1.25, [0.95, 1.1, 1.04]); mesh(new THREE.IcosahedronGeometry(0.05, 1), mt.hair, head, 0, 0.215, -0.07); break;
      case 'ponytail': { hairCap(1.25, [0.95, 1.1, 1.04]); this.swing = new THREE.Group(); this.swing.position.set(0, 0.17, -0.1); head.add(this.swing); const g = new THREE.CapsuleGeometry(0.03, 0.16, 3, 6); g.translate(0, -0.1, 0); mesh(g, mt.hair, this.swing); break; }
      case 'curly': { const R = rng(Math.round(S.height * 1000)); for (let i = 0; i < 22; i++) { const a = R() * Math.PI * 2, el = 0.3 + R() * 1.1; mesh(new THREE.IcosahedronGeometry(0.04, 0), mt.hair, head, Math.sin(a) * Math.sin(el) * 0.105, 0.12 + Math.cos(el) * 0.11, Math.cos(a) * Math.sin(el) * 0.1 - 0.015); } break; }
      case 'cap': { hairCap(1.2, [0.94, 1.1, 1.04]); const cm = M(S.capCol); mesh(new THREE.SphereGeometry(0.118, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), cm, head, 0, 0.14, -0.005).scale.set(0.98, 0.85, 1.02); const br = mesh(new THREE.BoxGeometry(0.15, 0.01, 0.09), cm, head, 0, 0.15, 0.12); br.rotation.x = 0.12; break; }
      case 'beanie': { const cm = M(S.capCol); mesh(new THREE.SphereGeometry(0.12, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2), cm, head, 0, 0.14, -0.005).scale.set(0.97, 1.1, 1.0); const rim = mesh(new THREE.TorusGeometry(0.112, 0.018, 5, 16), cm, head, 0, 0.145, -0.005); rim.rotation.x = Math.PI / 2; break; }
      default: break;   // bald
    }
    // mug in the right hand (+ steam)
    this.mug = null;
    if (mug) {
      const g = new THREE.Group(); this.arms[1].wrist.add(g); g.position.set(0, -0.06, 0.06);
      mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 12), M(0xf2efe6), g); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 12), M(0x8a5a32), g, 0, 0.042, 0);
      mesh(new THREE.TorusGeometry(0.022, 0.007, 5, 10), M(0xf2efe6), g, 0.045, 0, 0);
      this.mug = g; this.mugHome = { parent: this.arms[1].wrist, pos: g.position.clone() };
      this.steam = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1 })); g.add(s); this.steam.push(s); }
    }
    this.stride = 0.72 * k;   // metres per half-cycle (one step)
  }
  phaseFor(dist) { return (dist / this.stride) * Math.PI; }
  worldOf(obj, p = v3(0, 0, 0)) { obj.updateWorldMatrix(true, false); return obj.localToWorld(p.clone()); }
  headWorld() { return this.worldOf(this.head, v3(0, 0.12, 0)); }
  handWorld(right = true) { return this.worldOf(this.arms[right ? 1 : 0].hand); }

  update(t, st = {}) {
    const { pos = v3(0, 0, 0), yaw = 0, walk = 0, walkAmt = 0, react = null, expr = 'calm', look = [0, 0], drop = null, blinkOff = 0 } = st;
    const R = this.root; R.position.copy(pos); R.rotation.y = yaw;
    const wa = ease(clamp(walkAmt)), s = Math.sin(walk), c = Math.cos(walk), br = Math.sin(t * 2.2);
    const idle = 1 - wa;
    // ---- legs: hip swing, knee flex in swing phase, ankle keeps the foot flat, toe-off ----
    this.legs.forEach((L) => {
      const ph = L.sd > 0 ? walk : walk + Math.PI, sp = Math.sin(ph), cp = Math.cos(ph);
      const hipA = -0.42 * sp * wa;
      const kneeA = (0.08 + 0.95 * Math.pow(Math.max(0, cp), 1.6)) * wa + 0.04 * idle;
      L.hip.rotation.set(hipA, 0, L.sd * 0.02);
      L.knee.rotation.set(kneeA, 0, 0);
      L.ankle.rotation.set(-(hipA + kneeA) * 0.85 + (sp > 0.6 && cp < 0 ? -0.25 * wa : 0), 0, 0);
    });
    // ---- pelvis + spine ----
    const bob = 0.022 * Math.cos(2 * walk) * wa - 0.012 * wa;
    this.hips.position.set(0.012 * Math.sin(t * 0.7) * idle, this.LEG + bob, 0);
    this.hips.rotation.set(0, 0.08 * s * wa, 0.03 * s * wa + 0.015 * Math.sin(t * 0.7) * idle);
    this.spine.rotation.set(0.05 * wa, -0.14 * s * wa, -0.025 * s * wa);
    this.chest.scale.set(1, 1 + 0.008 * br, 1 + 0.012 * br);
    // ---- arms (opposite to legs) ----
    const pose = { L: [0.38 * s * wa, 0.1, 0.25 + 0.25 * Math.max(0, s) * wa], R: [-0.38 * s * wa, -0.1, 0.25 + 0.25 * Math.max(0, -s) * wa] };   // [sh x, sh z, elbow]
    if (this.mug && !this._dropped) pose.R = [-0.45, -0.12, 1.35];
    let lean = 0, jump = 0, back = 0, headP = look[1], headY = look[0], headR = 0;
    const A = this.arms; let thumb = false;
    // (ep15) react.prev = { kind, u = 1 }: start the new reaction from the previous pose instead of snapping back to idle (smooth chains like
    // holding a kite line -> thumbs up). The previous kind is applied first, then the new one blends over it with the overshooting ease.
    const doReact = (kind, uu) => {
      const u = clamp(uu), e = backOut(u);
      const free = !this.mug || this._dropped;
      const setA = (side, tgt, w = e) => { const p = side === 'L' ? pose.L : pose.R; for (let i = 0; i < 3; i++) p[i] = lerp(p[i], tgt[i], w); };
      switch (kind) {
        case 'flinch': lean = -0.22 * e; setA('L', [-1.35, 0.45, 1.5]); if (free) setA('R', [-1.35, -0.45, 1.5]); headP -= 0.1 * e; headR = 0.08 * e; break;
        case 'jumpBack': { const h = Math.sin(Math.PI * clamp(u * 1.25)); jump = 0.28 * h; back = -0.85 * ease(clamp(u * 1.2)); lean = -0.28 * Math.sin(Math.PI * clamp(u));
          const up = ease(clamp(u * 3)) * (1 - 0.7 * ease(clamp((u - 0.55) / 0.45)));
          setA('L', [-2.3, 0.75, 0.5], up); if (free) setA('R', [-2.3, -0.75, 0.5], up);
          this.legs.forEach((L) => { L.hip.rotation.x += -0.55 * h; L.knee.rotation.x += 0.95 * h; L.ankle.rotation.x -= 0.3 * h; }); break; }
        case 'lookUp': headP -= 0.45 * e; lean = -0.06 * e; break;
        case 'shrug': setA('L', [-0.3, 0.5, 1.5]); setA('R', [-0.3, -0.5, 1.5]); headR = 0.12 * e; headY += 0.08 * e; break;
        case 'thumbsUp': setA('R', [-0.95, -0.35, 1.45]); thumb = u > 0.3; break;
        case 'point': setA('R', [-1.4, -0.15, 0.15]); break;
        case 'arms': setA('L', [-1.45, 1.05, 0.15]); setA('R', [-1.45, -1.05, 0.15]); break;
        case 'squint': lean = 0.12 * e; setA('L', [-1.25, -0.3, 2.35]); headP += 0.08 * e; headR = -0.06 * e; break;
        case 'wave': setA('L', [-0.4, 1.9 + 0.25 * Math.sin(t * 10), 1.2]); break;
        case 'handsHead': setA('L', [-2.6, 0.45, 2.3]); if (free) setA('R', [-2.6, -0.45, 2.3]); lean = -0.06 * e; break;
      }
    };
    if (react) { if (react.prev) doReact(react.prev.kind, react.prev.u ?? 1); doReact(react.kind, react.u); }
    this.spine.rotation.x += lean; this.hips.position.y += jump / this.k; R.position.addScaledVector(v3(Math.sin(yaw), 0, Math.cos(yaw)), back);
    A.forEach((a, i) => { const p = i === 0 ? pose.L : pose.R; a.sh.rotation.set(p[0], 0, p[1] + (i === 0 ? 1 : -1) * 0.02 * br * idle); a.el.rotation.set(-p[2], 0, 0); a.wrist.rotation.set(-0.1, 0, 0); });
    A[1].thumb.scale.setScalar(thumb ? 1.6 : 1); A[1].thumb.rotation.set(thumb ? -0.4 : 0, 0, thumb ? -2.2 : -0.5);
    this.neck.rotation.set(-0.5 * (this.spine.rotation.x) + headP * 0.4, headY * 0.4 + 0.1 * s * wa, headR * 0.5);
    this.head.rotation.set(headP * 0.6, headY * 0.6, headR * 0.5);
    // ---- secondary motion: hair/ponytail/scarf lag ----
    const sway = 0.25 * s * wa + 0.15 * (react ? Math.sin(Math.PI * clamp(react.u)) : 0);
    if (this.swing) this.swing.rotation.set(0.15 + 0.2 * Math.abs(c) * wa + 0.25 * (jump > 0 ? jump * 3 : 0), 0, sway * 0.6);
    if (this.scarfTail) this.scarfTail.rotation.set(0.25 * wa + 0.1 * Math.sin(t * 3), 0, sway * 0.4);
    if (this.skirt) this.skirt.rotation.set(0.04 * s * wa, 0, 0.03 * s * wa);
    // ---- face ----
    const bt = (t + blinkOff) % 3.3; const blink = bt < 0.13 ? Math.sin(Math.PI * bt / 0.13) : 0;
    const E = { calm: [1, 0, 0], happy: [0.85, 0.004, 0], shock: [1.45, 0.012, 0], worried: [1.05, 0.004, 0.35], squint: [0.5, -0.004, -0.3] }[expr] || [1, 0, 0];
    this.eyes.forEach((e) => e.g.scale.set(E[0], E[0] * (1 - 0.92 * blink), E[0]));
    this.brows.forEach((b) => { b.b.position.y = 0.152 + E[1]; b.b.rotation.z = b.sd * E[2] * (expr === 'worried' ? -0.6 : 0.6); });
    this.smile.visible = expr === 'calm' || expr === 'happy'; this.smile.scale.set(expr === 'happy' ? 1.3 : 0.85, expr === 'happy' ? 1.3 : 0.6, 1);
    this.oMouth.visible = expr === 'shock'; this.flat.visible = expr === 'worried' || expr === 'squint';
    // ---- mug ----
    if (this.mug) {
      this.steam.forEach((p, i) => { const u = (t * 0.55 + i / 6) % 1; p.position.set(0.015 * Math.sin(t * 2 + i * 2), 0.05 + 0.24 * u, 0); p.scale.setScalar(0.6 + 1.6 * u); p.material.opacity = 0.45 * (1 - u) * (this._dropped ? 0 : 1); });
      if (drop && t >= drop.t0) {
        this._dropped = true; if (this.mug.parent !== this.parent) this.parent.add(this.mug);
        if (drop.rest) { this.mug.position.copy(drop.rest); this.mug.rotation.set(Math.PI / 2, 0, 0.4); }
        else { const u = t - drop.t0; const h0 = this._dropFrom || (this._dropFrom = this.handWorld(true)); const vel = drop.vel || v3(0.4, 1.2, 0.6);
          const y = Math.max(drop.ground + 0.045, h0.y + vel.y * u - 4.9 * u * u); const landed = y <= drop.ground + 0.046; const tl = landed ? (this._tl ??= u) : u;
          this.mug.position.set(h0.x + vel.x * tl, y, h0.z + vel.z * tl); this.mug.rotation.set(landed ? Math.PI / 2 : u * 9, 0, landed ? 0.4 : u * 5); }
      } else if (this._dropped) { this._dropped = false; this._dropFrom = null; this._tl = undefined; this.mugHome.parent.add(this.mug); this.mug.position.copy(this.mugHome.pos); this.mug.rotation.set(0, 0, 0); }
    }
  }
}
