// NORM — the channel's recurring character (owner direction 2026-12-21: "a default character that gets affected every time").
// Original low-poly design: chunky rounded body, orange beanie with a pompom, navy jacket, big readable face. Never hurt.
// Usage in a scene.js:
//   import { Norm } from '/engine/lowpoly/norm.js';
//   const n = new Norm(parentGroup, { mug: true });           // ~1.8 m tall, faces +z locally, feet at y = 0
//   n.update(t, { pos: v3(x, y, z), yaw, walk: phase, walkAmt: 0..1, react: { kind, u }, expr, look: [yaw, pitch], drop: {t0, ground, vel} | {t0, rest: v3} });
// (drop.rest = where an earlier scene's dropped mug lies, so separately rendered scenes agree.)
// react kinds (u 0..1 blends in): 'flinch' (lean back, hands up), 'jumpBack' (hop backwards, arms flung up), 'lookUp', 'shrug',
//   'thumbsUp', 'point' (right arm forward), 'arms' (measuring with both arms out), 'squint' (leans in, hand on chin).
// expr: 'calm' | 'happy' | 'shock' | 'worried' | 'squint'. Idle breathing + blinks come from t automatically.
// The mug (optional) sits in the right hand with steam; `drop` detaches it at t0 and lets it fall and tumble to `ground` (world y).
import { THREE, v3, clamp, ease, lerp } from './lib.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.78, metalness: 0.02, ...o });
const PAL = { skin: 0xeab38c, jacket: 0x1f3a63, jacketDark: 0x172b4a, zip: 0xd8dee6, trousers: 0x3b414a, boot: 0x4a3324, beanie: 0xff7a1f,
  beanieDark: 0xd9601a, eye: 0xffffff, pupil: 0x16181c, brow: 0x5a3a22, mouth: 0x5a1f1a, mug: 0xf2efe6, tea: 0x8a5a32 };

function mesh(g, m, parent, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; }
function cap(r, len, m, parent, y) { const o = mesh(new THREE.CapsuleGeometry(r, len, 4, 8), m, parent, 0, y, 0); return o; }

export class Norm {
  constructor(parent, { mug = false, scale = 1 } = {}) {
    const mt = {}; for (const k in PAL) mt[k] = M(PAL[k]); this.mt = mt;
    mt.eye.roughness = 0.3; mt.pupil.roughness = 0.3;
    const root = new THREE.Group(); root.scale.setScalar(scale); parent.add(root); this.root = root; this.parent = parent;
    const hips = new THREE.Group(); hips.position.y = 0.92; root.add(hips); this.hips = hips;
    // legs: hip pivot -> thigh -> knee pivot -> shin -> boot
    this.legs = [1, -1].map((sd) => {
      const hip = new THREE.Group(); hip.position.set(sd * 0.13, 0, 0); hips.add(hip);
      cap(0.1, 0.3, mt.trousers, hip, -0.2);
      const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
      cap(0.09, 0.3, mt.trousers, knee, -0.19);
      const boot = mesh(new THREE.BoxGeometry(0.2, 0.12, 0.32), mt.boot, knee, 0, -0.42, 0.06);
      return { hip, knee, boot, sd };
    });
    // torso (lean pivot at the hips)
    const torso = new THREE.Group(); hips.add(torso); this.torso = torso;
    const body = cap(0.29, 0.34, mt.jacket, torso, 0.36); body.scale.set(1, 1, 0.82); this.body = body;
    mesh(new THREE.BoxGeometry(0.035, 0.52, 0.02), mt.zip, torso, 0, 0.36, 0.24);
    const collar = mesh(new THREE.TorusGeometry(0.17, 0.06, 6, 14), mt.jacketDark, torso, 0, 0.74, 0); collar.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), mt.jacketDark, torso, 0.15, 0.22, 0.235);   // pocket flaps
    mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), mt.jacketDark, torso, -0.15, 0.22, 0.235);
    // arms: shoulder pivot -> upper arm -> elbow pivot -> forearm -> hand
    this.arms = [1, -1].map((sd) => {
      const sh = new THREE.Group(); sh.position.set(sd * 0.33, 0.62, 0); torso.add(sh);
      cap(0.085, 0.2, mt.jacket, sh, -0.15);
      const el = new THREE.Group(); el.position.y = -0.32; sh.add(el);
      cap(0.078, 0.18, mt.jacket, el, -0.13);
      const hand = mesh(new THREE.IcosahedronGeometry(0.08, 1), mt.skin, el, 0, -0.3, 0);
      const thumb = mesh(new THREE.CapsuleGeometry(0.025, 0.06, 2, 6), mt.skin, hand, -sd * 0.05, 0.03, 0.04); thumb.visible = false;
      return { sh, el, hand, thumb, sd };
    });
    // head
    const neck = new THREE.Group(); neck.position.y = 0.8; torso.add(neck); this.neck = neck;
    const head = mesh(new THREE.IcosahedronGeometry(0.25, 2), mt.skin, neck, 0, 0.24, 0); head.scale.set(1, 1.04, 0.94); this.head = head;
    mesh(new THREE.IcosahedronGeometry(0.06, 1), mt.skin, neck, 0.245, 0.22, 0).scale.set(0.5, 1, 0.8);   // ears
    mesh(new THREE.IcosahedronGeometry(0.06, 1), mt.skin, neck, -0.245, 0.22, 0).scale.set(0.5, 1, 0.8);
    const bean = mesh(new THREE.SphereGeometry(0.262, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mt.beanie, neck, 0, 0.3, -0.01); bean.scale.set(1, 1.05, 1);
    const rim = mesh(new THREE.TorusGeometry(0.255, 0.055, 6, 18), mt.beanieDark, neck, 0, 0.31, -0.01); rim.rotation.x = Math.PI / 2;
    this.pom = mesh(new THREE.IcosahedronGeometry(0.075, 1), mt.beanie, neck, 0, 0.6, -0.01);
    // face (on +z)
    const face = new THREE.Group(); neck.add(face); this.face = face;
    this.eyes = [1, -1].map((sd) => {
      const g = new THREE.Group(); g.position.set(sd * 0.09, 0.25, 0.2); face.add(g);
      const w = mesh(new THREE.IcosahedronGeometry(0.058, 2), mt.eye, g); w.scale.set(1, 1.15, 0.6);
      const p = mesh(new THREE.IcosahedronGeometry(0.03, 1), mt.pupil, g, 0, -0.005, 0.03);
      return { g, w, p, sd };
    });
    this.brows = [1, -1].map((sd) => { const b = mesh(new THREE.BoxGeometry(0.1, 0.024, 0.03), mt.brow, face, sd * 0.09, 0.34, 0.215); return { b, sd }; });
    mesh(new THREE.IcosahedronGeometry(0.045, 1), M(0xdc9c76), face, 0, 0.19, 0.245);   // nose
    this.smile = mesh(new THREE.TorusGeometry(0.065, 0.016, 5, 12, Math.PI), mt.mouth, face, 0, 0.115, 0.225); this.smile.rotation.z = Math.PI;
    this.oMouth = mesh(new THREE.IcosahedronGeometry(0.05, 1), mt.mouth, face, 0, 0.1, 0.215); this.oMouth.scale.set(0.8, 1.15, 0.35);
    this.flat = mesh(new THREE.BoxGeometry(0.1, 0.018, 0.02), mt.mouth, face, 0, 0.11, 0.232);
    // mug in the right hand (+ steam)
    this.mug = null;
    if (mug) {
      const g = new THREE.Group(); const R = this.arms[1].hand; R.add(g); g.position.set(0, -0.02, 0.09);
      mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 10), mt.mug, g);
      mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.01, 10), mt.tea, g, 0, 0.06, 0);
      const h = mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 10), mt.mug, g, 0.065, 0, 0); h.rotation.y = 0;
      this.mug = g; this.mugHome = { parent: R, pos: g.position.clone() };
      this.steam = []; const sm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1, flatShading: true });
      for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03, 0), sm.clone()); g.add(s); this.steam.push(s); }
    }
  }
  worldOf(obj, p = v3(0, 0, 0)) { obj.updateWorldMatrix(true, false); return obj.localToWorld(p.clone()); }
  headWorld() { return this.worldOf(this.head, v3(0, 0.05, 0)); }
  handWorld(right = true) { return this.worldOf(this.arms[right ? 1 : 0].hand); }

  update(t, st = {}) {
    const { pos = v3(0, 0, 0), yaw = 0, walk = 0, walkAmt = 0, react = null, expr = 'calm', look = [0, 0], drop = null, blinkOff = 0 } = st;
    const R = this.root; R.position.copy(pos); R.rotation.y = yaw;
    const br = Math.sin(t * 2.4) * 0.5 + 0.5;                       // breathing
    // ---- walk cycle ----
    const s = Math.sin(walk), c = Math.cos(walk), wa = clamp(walkAmt);
    this.legs.forEach((L) => {
      const ph = L.sd > 0 ? s : -s;
      L.hip.rotation.x = -0.55 * ph * wa; L.knee.rotation.x = 0.75 * Math.max(0, L.sd > 0 ? -c : c) * wa;
      L.hip.rotation.z = 0;
    });
    this.hips.position.y = 0.92 + 0.035 * Math.abs(c) * wa - 0.03 * wa;
    this.torso.rotation.set(0.06 * wa, 0.08 * s * wa, 0); this.torso.position.y = 0.006 * br;
    const armSw = 0.45 * wa;
    const A = this.arms; const pose = { L: [armSw * s, 0.12, 0.25], R: [-armSw * s, -0.12, 0.25] };   // [shoulder x, shoulder z, elbow]
    if (this.mug && !this._dropped) pose.R = [-0.55, -0.1, 1.15];       // holding the mug up in front
    let lean = 0, jump = 0, back = 0, headP = look[1], headY = look[0];
    // ---- reactions ----
    if (react) {
      const u = clamp(react.u), e = ease(u);
      switch (react.kind) {
        case 'flinch': lean = -0.28 * e; pose.L = [lerp(pose.L[0], -1.5, e), lerp(pose.L[1], 0.5, e), lerp(pose.L[2], 1.3, e)];
          if (!this.mug || this._dropped) pose.R = [lerp(pose.R[0], -1.5, e), lerp(pose.R[1], -0.5, e), lerp(pose.R[2], 1.3, e)]; headP -= 0.12 * e; break;
        case 'jumpBack': { const h = Math.sin(Math.PI * clamp(u * 1.25)); jump = 0.32 * h; back = -0.9 * ease(clamp(u * 1.2)); lean = -0.32 * Math.sin(Math.PI * clamp(u));
          const up = ease(clamp(u * 3)) * (1 - 0.75 * ease(clamp((u - 0.55) / 0.45)));   // arms fling up, then settle half-raised ("whoa")
          pose.L = [lerp(pose.L[0], -2.6, up), lerp(pose.L[1], 0.7, up), 0.3 + 0.6 * (1 - up)]; if (!this.mug || this._dropped) pose.R = [lerp(pose.R[0], -2.6, up), lerp(pose.R[1], -0.7, up), 0.3 + 0.6 * (1 - up)];
          this.legs.forEach((L) => { L.hip.rotation.x += -0.6 * h; L.knee.rotation.x += 1.0 * h; }); break; }
        case 'lookUp': headP -= 0.5 * e; lean = -0.08 * e; break;
        case 'shrug': pose.L = [-0.25 * e, 0.55 * e, 1.6 * e]; pose.R = [-0.25 * e, -0.55 * e, 1.6 * e]; this.neck.position.y = 0.8 - 0.05 * e; headY += 0.12 * e; break;
        case 'thumbsUp': pose.R = [lerp(pose.R[0], -0.75, e), lerp(pose.R[1], -0.45, e), lerp(pose.R[2], 1.25, e)]; A[1].thumb.visible = u > 0.3; A[1].thumb.rotation.z = 0; break;
        case 'point': pose.R = [lerp(pose.R[0], -1.45, e), lerp(pose.R[1], -0.1, e), lerp(pose.R[2], 0.1, e)]; break;
        case 'arms': pose.L = [-1.4 * e, 1.1 * e, 0.1]; pose.R = [-1.4 * e, -1.1 * e, 0.1]; break;
        case 'squint': lean = 0.16 * e; pose.L = [lerp(pose.L[0], -1.9, e), lerp(pose.L[1], -0.35, e), lerp(pose.L[2], 2.3, e)]; headP += 0.08 * e; break;
      }
    }
    this.torso.rotation.x += lean; this.hips.position.y += jump; R.position.addScaledVector(v3(Math.sin(yaw), 0, Math.cos(yaw)), back);
    A.forEach((a, i) => { const p = i === 0 ? pose.L : pose.R; a.sh.rotation.set(p[0], 0, p[1] + (i === 0 ? 0.04 : -0.04) * br); a.el.rotation.set(-p[2], 0, 0); });
    this.neck.rotation.set(headP, headY, 0);
    if (!react || react.kind !== 'shrug') this.neck.position.y = 0.8;
    this.pom.position.x = 0.012 * Math.sin(t * 3.1); this.pom.position.y = 0.6 + jump * 0.08;
    // ---- face ----
    const blinkT = (t + blinkOff) % 3.7; const blink = blinkT < 0.12 ? Math.sin(Math.PI * blinkT / 0.12) : 0;
    const E = { calm: [1, 0, 0, 0.0], happy: [1, 0.04, 0, 0.0], shock: [1.35, 0.06, 0, 0.0], worried: [1.05, 0.02, 0.35, 0.0], squint: [0.45, -0.02, -0.25, 0.0] }[expr] || [1, 0, 0, 0];
    this.eyes.forEach((e) => { e.g.scale.set(E[0], E[0] * (1 - 0.92 * blink), E[0]); e.p.scale.setScalar(expr === 'shock' ? 0.7 : 1); e.p.position.x = 0.012 * Math.sin(headY); });
    this.brows.forEach((b) => { b.b.position.y = 0.34 + E[1] + (expr === 'shock' ? 0.02 : 0); b.b.rotation.z = b.sd * (E[2] * 0.6) * (expr === 'worried' ? -1 : 1); });
    this.smile.visible = expr === 'calm' || expr === 'happy'; this.smile.scale.set(expr === 'happy' ? 1.35 : 0.9, expr === 'happy' ? 1.3 : 0.7, 1);
    this.oMouth.visible = expr === 'shock'; this.flat.visible = expr === 'worried' || expr === 'squint';
    // ---- mug: steam, and the drop ----
    if (this.mug) {
      this.steam.forEach((p, i) => { const u = ((t * 0.55 + i / 6) % 1); p.position.set(0.02 * Math.sin(t * 2 + i * 2), 0.08 + 0.32 * u, 0.01 * Math.cos(t * 1.7 + i)); p.scale.setScalar(0.6 + 1.6 * u); p.material.opacity = 0.45 * (1 - u) * (this._dropped ? 0 : 1); });
      if (drop && t >= drop.t0) {
        if (!this._dropped) { this._dropped = true; }
        if (this.mug.parent !== this.parent) { this.parent.add(this.mug); }
        if (drop.rest) { this.mug.position.copy(drop.rest); this.mug.rotation.set(Math.PI / 2, 0, 0.4); this.steam.forEach((p) => (p.material.opacity = 0)); A[1].thumb.visible = !!(react && react.kind === 'thumbsUp' && react.u > 0.3); return; }
        const u = t - drop.t0; const h0 = this._dropFrom || (this._dropFrom = this.handWorld(true));
        const vel = drop.vel || v3(0.4, 1.2, 0.6); const y = Math.max(drop.ground + 0.065, h0.y + vel.y * u - 4.9 * u * u);
        if (this.mug.parent !== this.parent) { this.parent.add(this.mug); }
        const landed = y <= drop.ground + 0.066;
        const tl = landed ? (this._tl ??= u) : u;
        this.mug.position.set(h0.x + vel.x * tl, y, h0.z + vel.z * tl); this.mug.rotation.set(landed ? Math.PI / 2 : u * 9, 0, landed ? 0.4 : u * 5);
      } else if (this._dropped && (!drop || t < drop.t0)) {   // scrubbing backwards (stills): put the mug back in the hand
        this._dropped = false; this._dropFrom = null; this._tl = undefined; this.mugHome.parent.add(this.mug); this.mug.position.copy(this.mugHome.pos); this.mug.rotation.set(0, 0, 0);
      }
    }
    A[1].thumb.visible = !!(react && react.kind === 'thumbsUp' && react.u > 0.3);
  }
}
