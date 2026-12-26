// ep25 low-poly: Why do coins have ridges on the edge?
// No person (owner 2026-12-24). A silver coin filling the frame on a candlelit 1600s workbench (ep20/ep23 IG lesson: a hand-sized object
// visibly breaking at frame 0 + a new hit about every 0.55 s for the first ~9 s: SNIP, SNIP, SNIP as shears clip slivers off the edge).
// Facts (sources.md): clipping = shaving precious metal off a coin's edge (Royal Mint Museum; Royal Mint; Reader's Digest; APS News); it cut
// the coin's weight and value (APS News; Royal Mint); clipping was high treason, punishable by death (Royal Mint; APS News; Britannia Coin Co;
// Royal Mint Old Bailey cases); by the late 1600s most old hammered silver was clipped (Britannia Coin Co; Wikipedia Great Recoinage; Newton
// Project); machine-struck coins with milled edges from Feb 1662 (Royal Mint Museum; Wikipedia Great Recoinage; Royal Mint "from the 1660s");
// a ridged edge shows a clip at once (Mental Floss; Reader's Digest); Newton Warden of the Mint 1696, the Great Recoinage swapped hammered
// coins for milled ones (Newton Project Oxford; APS News; Wikipedia); ridges help visually impaired people tell coins apart (Mental Floss;
// Reader's Digest; Wikipedia Reeding); US quarter 119 reeds (Mental Floss citing US Mint specs; Reader's Digest) - answer only in the description.
// New look (unlike ep22-ep24: storm city, golden silo terminal, frosty gate): a dark candlelit workbench, procedurally clipped coins
// (straight chord cuts that wipe out ridges), tin shears, crucible + ingot pour, balance scale, a 1600s screw press, a mint furnace.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], lead: 0.1, tail: 0.25, epno: 25,
  extra: { h: 0.25, s1: 0.4, s2: 0.35, s3: 0.45, s4: 0.5, s5: 0.7, s6: 0.4, s7: 0.35, s8: 1.0, s9: 1.0 },
  music: { mood: 'tension' },
  hot: ['ridges', 'edge?', 'sliver', 'melt', 'shavings,', 'nothing', 'happened!', 'clipping.', 'real', 'silver,', 'metal', 'free', 'money.', '1600s,', 'clipped.',
        'lighter', 'less', 'high', 'treason.', 'death.', 'plain', 'edge', 'hides', 'trim.', '1662,', 'machine,', 'ridges', 'vanish,', 'everyone', 'see', 'it!', '1696,',
        'isaac', 'newton', 'royal', 'mint,', 'ridged', 'ones.', "aren't", 'stayed,', 'blind', 'touch.', 'cut.', 'away.', 'reason.', 'guess:', 'how', 'many', 'quarter?',
        'number!', 'next:', 'jeans', 'studs.'],
  sfx: (L) => {
    const r = [];
    SNIPS.forEach(([tc, phi, sc]) => { const [k, t] = tc < L.T.h ? ['h', tc] : ['s1', tc - L.T.h]; if (t >= 0) r.push([k, t, 'snip', 0.9]); });
    SNIPS.forEach(([tc], i) => { const tl = tc + 0.5; if (i % 2 === 0) { const [k, t] = tl < L.T.h ? ['h', tl] : ['s1', tl - L.T.h]; if (t >= 0 && t < L.T[k]) r.push([k, t, 'clink', 0.25]); } });
    r.push(['s1', L.P('s1', 2, 0) + 0.3, 'hiss', 0.5], ['s1', L.P('s1', 2, 0) + 0.2, 'whoosh', 0.3], ['s1', S1DROP + 0.55, 'clink', 0.7]);
    r.push(['s2', L.P('s2', 3, 0) + 0.2, 'fizz', 0.35], ['s2', L.P('s2', 3, 0.5), 'hiss', 0.4]);
    r.push(['s3', 0.1, 'clink', 0.4], ['s3', L.P('s3', 2, 0), 'creak', 0.45], ['s3', L.P('s3', 4, 0.3), 'slam', 0.9], ['s3', L.P('s3', 5, 0.3), 'whoosh', 0.25]);
    r.push(['s4', S4CUT, 'snip', 0.6], ['s4', L.P('s4', 2, 0), 'whoosh', 0.3]);
    STRIKES.forEach((t) => { r.push(['s4', t, 'clank', 0.8], ['s4', t + 0.02, 'thud', 0.5]); });
    r.push(['s4', STRIKES[1] + 0.5, 'clink', 0.5]);
    r.push(['s5', S5CUT, 'snip', 1.0], ['s5', S5CUT + 0.45, 'clink', 0.3], ['s5', L.P('s5', 2, 0), 'ping', 0.3]);
    r.push(['s6', 0.2, 'rumble', 0.35], ['s6', 1.2, 'clink', 0.35], ['s6', 2.6, 'clink', 0.35], ['s6', 4.2, 'clink', 0.35], ['s6', 5.6, 'clink', 0.35]);
    r.push(['s7', 0.2, 'clink', 0.4]);
    r.push(['s8', S8CUT[0], 'snip', 0.8], ['s8', S8CUT[1], 'snip', 0.9], ['s8', L.P('s8', 2, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s9', 0.1, 'clink', 0.3], ['s9', L.P('s9', 3, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 0, 'SOURCES: Royal Mint Museum · Reader\'s Digest'],
  ['s3', 1, 'SOURCES: Britannia Coin Co · APS News'],
  ['s3', 4, 'SOURCES: Royal Mint · APS News'],
  ['s4', 2, 'SOURCES: Royal Mint Museum · Wikipedia'],
  ['s5', 1, 'SOURCES: Mental Floss · Reader\'s Digest'],
  ['s6', 0, 'SOURCES: Newton Project (Oxford) · APS News'],
  ['s7', 3, 'SOURCES: Mental Floss · Reader\'s Digest'],
];

// ---------- helpers ----------
let K = null;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.03, ...o });
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
const GA = 2.39996;

// ---------- coins (1 unit ~ 1.5 cm; R = 1, thickness 0.12; lies flat, origin at the centre of its bottom face) ----------
const CTH = 0.12;
function outlineR(th, R, N, rd, bites) {
  let r = N ? R - rd * (0.5 + 0.5 * Math.tanh(3 * Math.sin(N * th))) : R;
  for (const b of bites) { let d = th - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.5) r = Math.min(r, (R - b.d) / Math.cos(d)); }
  return r;
}
const GEO = new Map();
function coinGeo(R, N, bites, th = CTH) {
  const key = `${R}|${N}|${th}|` + bites.map((b) => b.a.toFixed(3) + ':' + b.d.toFixed(3)).join(',');
  if (GEO.has(key)) return GEO.get(key);
  const M = N ? N * 8 : 360, rd = 0.035 * R, sh = new THREE.Shape();
  for (let i = 0; i < M; i++) { const a = (i / M) * Math.PI * 2, r = outlineR(a, R, N, rd, bites); const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
  GEO.set(key, g); return g;
}
function faceTex(style) {
  return canvasTex(512, 512, (c, w) => {
    const m = w / 2; const P = {
      old: ['#b9bcbf', '#8d9195', '#5f6368', '#d9dcde'], new: ['#d3d7da', '#a9aeb2', '#6d7378', '#f1f3f4'],
      copper: ['#c27a4c', '#9a5733', '#6b3a20', '#e3a37a'], nickel: ['#c9cdd0', '#9ea3a7', '#646a6f', '#eceef0'],
    }[style];
    const gr = c.createRadialGradient(m * 0.8, m * 0.7, 20, m, m, m); gr.addColorStop(0, P[3]); gr.addColorStop(0.6, P[0]); gr.addColorStop(1, P[1]);
    c.fillStyle = gr; c.fillRect(0, 0, w, w);
    c.strokeStyle = P[2]; c.lineWidth = 6; c.beginPath(); c.arc(m, m, m * 0.86, 0, 7); c.stroke();
    c.fillStyle = P[2]; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; c.beginPath(); c.arc(m + Math.cos(a) * m * 0.93, m + Math.sin(a) * m * 0.93, 5, 0, 7); c.fill(); }
    if (style === 'old' || style === 'new') {   // original design: BUILT LIKE THAT legend round a crowned shield
      c.font = '700 46px "JetBrains Mono"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = '· BUILT · LIKE · THAT · BUILT · LIKE · THAT ';
      for (let i = 0; i < s.length; i++) { const a = -Math.PI / 2 + (i / s.length) * Math.PI * 2; c.save(); c.translate(m + Math.cos(a) * m * 0.72, m + Math.sin(a) * m * 0.72); c.rotate(a + Math.PI / 2); c.fillText(s[i], 0, 0); c.restore(); }
      c.beginPath(); c.moveTo(m - 80, m - 40); c.lineTo(m + 80, m - 40); c.lineTo(m + 80, m + 40); c.quadraticCurveTo(m + 80, m + 110, m, m + 140); c.quadraticCurveTo(m - 80, m + 110, m - 80, m + 40); c.closePath();
      c.lineWidth = 10; c.stroke(); c.beginPath(); c.moveTo(m, m - 40); c.lineTo(m, m + 135); c.moveTo(m - 80, m + 40); c.lineTo(m + 80, m + 40); c.stroke();
      c.beginPath(); c.moveTo(m - 70, m - 55); c.lineTo(m - 70, m - 120); c.lineTo(m - 35, m - 85); c.lineTo(m, m - 135); c.lineTo(m + 35, m - 85); c.lineTo(m + 70, m - 120); c.lineTo(m + 70, m - 55); c.closePath(); c.fill();
    } else { c.font = '700 190px "Space Grotesk"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(style === 'copper' ? '1' : '10', m, m + 10); }
    if (style === 'old') { c.fillStyle = 'rgba(40,40,40,0.18)'; for (let i = 0; i < 400; i++) { c.beginPath(); c.arc(hash(i, 1) * w, hash(i, 2) * w, 1 + 3 * hash(i, 3), 0, 7); c.fill(); } }
  });
}
class Coin {
  constructor(parent, { R = 1, N = 0, style = 'old', edge = 0x9fa4a8, th = CTH } = {}) {
    this.R = R; this.N = N; this.th = th; this.bites = null;
    const tx = faceTex(style); tx.repeat.set(1 / (2 * R), 1 / (2 * R)); tx.offset.set(0.5, 0.5);
    this.faceM = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.38, metalness: 0.55 });
    this.edgeM = new THREE.MeshStandardMaterial({ color: edge, roughness: 0.3, metalness: 0.75, flatShading: true });
    this.m = new THREE.Mesh(coinGeo(R, N, [], th), [this.faceM, this.edgeM]); this.m.castShadow = this.m.receiveShadow = true;
    this.g = new THREE.Group(); this.g.add(this.m); parent.add(this.g); this.setBites([]);
  }
  setBites(b) { const k = b.length; if (this.bites === k && this._last === b) return; this.bites = k; this._last = b; this.m.geometry = coinGeo(this.R, this.N, b, this.th); }
  world(x, y, z) { this.g.updateMatrixWorld(true); return this.g.localToWorld(v3(x, y, z)); }
  edgePt(phi, inset = 0) { return this.world(Math.cos(phi) * (this.R - inset), this.th / 2, Math.sin(phi) * (this.R - inset)); }
}
// sliver (the clipped-off segment), centred on its own middle; bite at local +x
function sliverGeo(d, R = 1) {
  const al = Math.acos((R - d) / R), sh = new THREE.Shape(); const c = R - d / 2;
  sh.moveTo((R - d) - c, -Math.sin(al) * R);
  for (let i = 0; i <= 16; i++) { const a = -al + (2 * al * i) / 16; sh.lineTo(Math.cos(a) * R - c, Math.sin(a) * R); }
  sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: CTH, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -CTH / 2, 0); return g;
}
// tin shears: pivot at the group origin, blades along +x, cut line in the local x-y plane at z = 0; local z = radial (outward from the coin)
class Shears {
  constructor(parent) {
    this.g = new THREE.Group(); parent.add(this.g);
    const steel = mat(0xdfe6ec, { metalness: 0.45, roughness: 0.3, emissive: 0x30363c, emissiveIntensity: 0.4 }), iron = mat(0x9a2a22, { metalness: 0.2, roughness: 0.55 });
    const blade = (sgn) => { const s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(2.1, 0); s.quadraticCurveTo(1.2, sgn * 0.1, 0.1, sgn * 0.3); s.lineTo(-0.1, sgn * 0.2); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); g.translate(0, 0, -0.025); return g; };
    this.up = new THREE.Group(); this.dn = new THREE.Group(); this.g.add(this.up, this.dn);
    add(this.up, blade(1), steel, 0, 0.004, 0.03); add(this.dn, blade(-1), steel, 0, -0.004, -0.03);
    for (const [grp, sgn] of [[this.up, -1], [this.dn, 1]]) {   // handle crosses over: the upper blade's handle runs below the pivot line
      const arm = add(grp, new THREE.BoxGeometry(1.5, 0.12, 0.07), iron, -0.8, sgn * 0.14, sgn * -0.03); arm.rotation.z = sgn * -0.12;
      const loop = add(grp, new THREE.TorusGeometry(0.26, 0.06, 8, 16), iron, -1.75, sgn * 0.3, sgn * -0.03);
    }
    add(this.g, new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), mat(0x8a6a3a, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0).rotation.x = Math.PI / 2;
  }
  // place on coin c at edge angle phi, cut chord at depth d, open angle o, pulled out by `out`
  place(c, phi, d, o, out = 0, vis = true) {
    this.g.visible = vis; if (!vis) return;
    const mid = c.world(Math.cos(phi) * (c.R - d + out), c.th / 2, Math.sin(phi) * (c.R - d + out));
    const pw = phi - c.g.rotation.y, tg = v3(Math.sin(pw), 0, -Math.cos(pw)), sc = c.g.scale.x; this.g.scale.setScalar(sc);
    this.g.position.copy(mid).addScaledVector(tg, -0.95 * sc); this.g.rotation.set(0, Math.PI / 2 - pw, 0);
    this.up.rotation.z = o; this.dn.rotation.z = -o;
  }
}
// snip choreography on one coin: snips = [[t, phi, d]], returns shears state + bites so far + flying slivers
function snipState(snips, t) {
  const bites = []; let phi = snips[0][1], o = 0.5, out = 0.3, k = -1;
  for (let i = 0; i < snips.length; i++) if (snips[i][0] <= t) { bites.push({ a: -snips[i][1], d: snips[i][2] }); k = i; }
  if (k < 0) { const [t0, p0] = snips[0]; phi = p0; o = 0.5 * (1 - seg(t, t0 - 0.13, t0)); out = 0.3 * (1 - seg(t, t0 - 0.4, t0 - 0.13)); }
  else if (k === snips.length - 1) { phi = snips[k][1]; o = 0.5 * seg(t, snips[k][0], snips[k][0] + 0.15); out = 0.4 * seg(t, snips[k][0] + 0.1, snips[k][0] + 0.5); }
  else { const [ta, pa] = snips[k], [tb, pb] = snips[k + 1]; let dp = pb - pa; dp = Math.atan2(Math.sin(dp), Math.cos(dp));
    phi = pa + dp * seg(t, ta + 0.14, tb - 0.14); o = 0.5 * seg(t, ta, ta + 0.13) * (1 - seg(t, tb - 0.12, tb));
    out = 0.3 * seg(t, ta + 0.05, ta + 0.2) * (1 - seg(t, tb - 0.25, tb - 0.1)); }
  return { phi, o, out, bites, k };
}

// ---------- world ----------
let SNIPS = [], S1DROP = 0, S4CUT = 0, S5CUT = 0, STRIKES = [], S8CUT = [];
const BLK = 0.5, PILE = v3(0.95, 0, 1.55), MINT = v3(60, 0, 0), DAY = v3(-60, 0, 0), CR = v3(-3.2, 0, -0.2);
export function setup(L) {
  L.lights(v3(0.5, 1, 0.7), 6); K = {}; L.camera.near = 0.03; L.camera.far = 600;
  K.hemi = L.scene.children.find((o) => o.isHemisphereLight); K.sun = L.sun; K.sun.shadow.camera.near = 1; K.sun.shadow.camera.far = 60; K.sun.shadow.bias = -0.0004; K.sun.shadow.camera.updateProjectionMatrix();
  L.scene.fog = new THREE.Fog(0x140d08, 12, 40);
  const T = L.T;
  SNIPS = [-0.55, 0.05, 0.6, 1.15, 1.7, 2.25, T.h + 0.35, T.h + 0.9, T.h + 1.45, T.h + 2.0].map((tc, i) => [tc, 0.6 + i * GA, 0.11 + 0.03 * hash(i, 9)]);
  S1DROP = L.P('s1', 3, 0.5); S4CUT = L.P('s4', 1, 0.2); S5CUT = L.P('s5', 0, 0.75); STRIKES = [L.P('s4', 3, 0.1), L.P('s4', 3, 0.75)]; S8CUT = [L.P('s8', 0, 0.35), L.P('s8', 1, 0.15)];

  // --- candlelit workbench (origin) ---
  const wood = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#4a2f1c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${20 + 30 * hash(i, 1)},${12 + 15 * hash(i, 2)},6,${0.25 + 0.3 * hash(i, 3)})`; c.lineWidth = 1 + 3 * hash(i, 4); c.beginPath(); const y = hash(i, 5) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 8 * (hash(i, 6) - 0.5), w * 0.6, y - 6, w, y + 5 * (hash(i, 7) - 0.5)); c.stroke(); }
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(20,10,4,0.5)'; c.fillRect(0, i * h / 6, w, 2); } });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(2, 2);
  K.bench = new THREE.Group(); L.scene.add(K.bench);
  K.tableM = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.75 });
  add(K.bench, new THREE.BoxGeometry(12, 0.4, 7), K.tableM, 0, -0.2, -0.5);
  const brick = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#24170f'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let q = 0; q < 8; q++) { c.fillStyle = `rgb(${70 + 30 * hash(r * 9 + q, 1)},${38 + 14 * hash(r * 9 + q, 2)},${26 + 10 * hash(r, q)})`; c.fillRect(q * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 2);
  add(K.bench, new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ map: brick, roughness: 1 }), 0, 4, -4);
  K.block = add(K.bench, new THREE.CylinderGeometry(0.5, 0.56, BLK, 14), mat(0x6a4a30), 0, BLK / 2, 0);
  // candle
  K.candle = new THREE.Group(); K.candle.position.set(-1.55, 0, -1.3); K.bench.add(K.candle);
  add(K.candle, new THREE.CylinderGeometry(0.4, 0.45, 0.06, 16), mat(0x8a6a3a, { metalness: 0.7, roughness: 0.35 }), 0, 0.03, 0);
  add(K.candle, new THREE.CylinderGeometry(0.15, 0.16, 1.1, 14), mat(0xeadcc0, { roughness: 0.6 }), 0, 0.6, 0);
  add(K.candle, new THREE.CylinderGeometry(0.012, 0.012, 0.12, 5), mat(0x111111), 0, 1.2, 0);
  K.flame = add(K.candle, new THREE.ConeGeometry(0.07, 0.3, 8), new THREE.MeshBasicMaterial({ color: 0xffc35a }), 0, 1.36, 0); K.flame.castShadow = false;
  K.flameIn = add(K.candle, new THREE.ConeGeometry(0.035, 0.15, 8), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 0, 1.3, 0); K.flameIn.castShadow = false;
  K.cl = new THREE.PointLight(0xffb060, 14, 14, 1.6); K.cl.position.set(-1.55, 1.45, -1.3); K.bench.add(K.cl);
  K.smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: 0x9a9a9a, transparent: true, opacity: 0.35 }), 30); K.smoke.frustumCulled = false; K.bench.add(K.smoke);
  // dust motes in the candlelight
  K.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.012, 0), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.6 }), 70); K.dust.frustumCulled = false; K.bench.add(K.dust);
  // props: purse, heap of coins (the clipped coin is spent into it), quill + inkpot
  add(K.bench, new THREE.SphereGeometry(0.5, 10, 8), mat(0x5a3a22), 2.6, 0.35, -1.6).scale.set(1, 0.75, 1);
  add(K.bench, new THREE.CylinderGeometry(0.18, 0.22, 0.35, 10), mat(0x15181c, { roughness: 0.3 }), -3.4, 0.17, -1.6);
  K.heap = []; for (let i = 0; i < 9; i++) { const c = new Coin(K.bench, { style: 'old' }); c.g.scale.setScalar(0.7); c.g.position.set(-1.2 + 0.45 * (hash(i, 1) - 0.5), 0.02 + 0.07 * (i % 4), 1.0 + 0.4 * (hash(i, 2) - 0.5)); c.g.rotation.set(0.06 * (hash(i, 3) - 0.5), hash(i, 4) * 6, 0.06 * (hash(i, 5) - 0.5)); c.setBites([{ a: hash(i, 6) * 6, d: 0.1 }, { a: hash(i, 7) * 6, d: 0.08 }]); K.heap.push(c); }
  // the hero coin + shears + slivers
  K.coin = new Coin(K.bench, { style: 'old' }); K.coin.g.position.set(0, BLK, 0);
  K.sh = new Shears(K.bench); K.sh2 = new Shears(K.bench);
  K.slG = sliverGeo(0.12); K.slM = mat(0xd2d6d9, { metalness: 0.8, roughness: 0.25 });
  K.sl = new THREE.InstancedMesh(K.slG, K.slM, 60); K.sl.frustumCulled = false; K.sl.castShadow = true; K.bench.add(K.sl);
  // crucible on a brazier + ingot mould
  K.cr = new THREE.Group(); K.cr.position.copy(CR); K.cr.scale.setScalar(1.6); K.bench.add(K.cr);
  add(K.cr, new THREE.CylinderGeometry(0.75, 0.5, 0.5, 12, 1, true), mat(0x2a2c30, { metalness: 0.5, side: THREE.DoubleSide }), 0, 0.25, 0);
  for (let i = 0; i < 3; i++) add(K.cr, new THREE.CylinderGeometry(0.05, 0.05, 0.4, 5), mat(0x2a2c30), Math.cos(i * 2.1) * 0.55, -0.0, Math.sin(i * 2.1) * 0.55);
  K.coalM = new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff5a10, emissiveIntensity: 1.2, flatShading: true });
  for (let i = 0; i < 14; i++) add(K.cr, new THREE.IcosahedronGeometry(0.13 + 0.05 * hash(i, 1), 0), K.coalM, (hash(i, 2) - 0.5) * 0.9, 0.45, (hash(i, 3) - 0.5) * 0.9);
  K.pot = new THREE.Group(); K.pot.position.set(0, 0.5, 0); K.cr.add(K.pot);
  add(K.pot, new THREE.CylinderGeometry(0.45, 0.3, 0.75, 12, 1, true), mat(0x8a5a3a, { roughness: 0.9, side: THREE.DoubleSide }), 0, 0.37, 0);
  add(K.pot, new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12), mat(0x8a5a3a), 0, 0.02, 0);
  K.moltenM = new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xff8a20, emissiveIntensity: 1.4, roughness: 0.2 });
  K.molten = add(K.pot, new THREE.CylinderGeometry(0.4, 0.4, 0.03, 16), K.moltenM, 0, 0.2, 0);
  K.crl = new THREE.PointLight(0xff7a2a, 6, 6, 1.8); K.crl.position.set(CR.x, 1.4, CR.z + 0.4); K.bench.add(K.crl);
  K.mould = add(K.bench, new THREE.BoxGeometry(1.0, 0.18, 0.5), mat(0x2a2c30, { metalness: 0.5 }), CR.x - 1.45, 0.09, CR.z);
  K.ingotM = new THREE.MeshStandardMaterial({ color: 0xdfe3e6, metalness: 0.85, roughness: 0.22, emissive: 0xff7a20, emissiveIntensity: 0 });
  K.ingot = add(K.bench, new THREE.BoxGeometry(0.8, 1, 0.32), K.ingotM, CR.x - 1.45, 0.19, CR.z);
  K.stream = add(K.bench, new THREE.CylinderGeometry(0.035, 0.05, 1, 6), K.moltenM, 0, 0, 0);
  // balance scale
  K.scale = new THREE.Group(); K.scale.position.set(0, 0, 0); K.bench.add(K.scale);
  const brass = mat(0xc79a3a, { metalness: 0.7, roughness: 0.35 });
  add(K.scale, new THREE.CylinderGeometry(0.45, 0.55, 0.12, 14), brass, 0, 0.06, 0); add(K.scale, new THREE.CylinderGeometry(0.05, 0.06, 2.1, 8), brass, 0, 1.1, 0);
  K.beam = new THREE.Group(); K.beam.position.set(0, 2.15, 0); K.scale.add(K.beam); add(K.beam, new THREE.BoxGeometry(2.3, 0.07, 0.07), brass, 0, 0, 0);
  add(K.beam, new THREE.ConeGeometry(0.06, 0.4, 6), brass, 0, 0.22, 0);
  K.pans = [-1, 1].map((s) => { const p = new THREE.Group(); K.scale.add(p); add(p, new THREE.CylinderGeometry(0.55, 0.45, 0.06, 16), brass, 0, 0, 0);
    for (let i = 0; i < 3; i++) { const r = L.rod(0.008, 0xb08a3a, 4); p.add(r); L.setRod(r, v3(Math.cos(i * 2.1) * 0.5, 0.03, Math.sin(i * 2.1) * 0.5), v3(0, 1.2, 0)); }
    const c = new Coin(p, { style: 'old' }); c.g.scale.setScalar(0.5); c.g.position.y = 0.03; p.userData.c = c; return p; });
  K.pans[1].userData.c.setBites([0.3, 1.5, 2.6, 3.7, 4.8, 5.9].map((a) => ({ a, d: 0.17 })));
  // spread of clipped coins (s3)
  K.spread = []; for (let i = 0; i < 14; i++) { const c = new Coin(K.bench, { style: 'old' }); const a = i * GA, rr = 0.6 + 1.6 * Math.sqrt(i / 14);
    c.g.position.set(Math.cos(a) * rr * 1.3, 0.01 + 0.004 * i, Math.sin(a) * rr * 0.9 + 0.2); c.g.rotation.y = hash(i, 3) * 6; c.g.scale.setScalar(0.62);
    const nb = 2 + Math.floor(hash(i, 4) * 4); c.setBites(Array.from({ length: nb }, (_, j) => ({ a: hash(i, j + 10) * 6.28, d: 0.07 + 0.1 * hash(i, j + 20) }))); K.spread.push(c); }
  // parchment warrant
  const parch = canvasTex(512, 640, (c, w, h) => { c.fillStyle = '#e8d7ae'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,80,30,0.25)'; for (let i = 0; i < 300; i++) { c.beginPath(); c.arc(hash(i, 1) * w, hash(i, 2) * h, 2 + 6 * hash(i, 3), 0, 7); c.fill(); }
    c.strokeStyle = '#3a2a18'; c.lineWidth = 3; for (let l = 0; l < 14; l++) { const y = 90 + l * 34; c.beginPath(); c.moveTo(50, y); for (let x = 50; x < w - 50; x += 14) c.lineTo(x, y + 5 * Math.sin(x * 0.3 + l) * hash(l, x)); c.stroke(); }
    c.font = '700 44px "Space Grotesk"'; c.fillStyle = '#2a1a0a'; c.textAlign = 'center'; c.fillText('WARRANT', w / 2, 60);
    c.fillStyle = '#9a1c16'; c.beginPath(); c.arc(w * 0.72, h - 90, 52, 0, 7); c.fill(); c.fillStyle = '#c33a2a'; c.beginPath(); c.arc(w * 0.72, h - 90, 34, 0, 7); c.fill(); });
  K.parch = add(K.bench, new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshStandardMaterial({ map: parch, roughness: 0.9, side: THREE.DoubleSide }), 0.35, 0.012, 0.55); K.parch.rotation.set(-Math.PI / 2, 0, 0.12);
  // the ridged (1662) coin, the plain coin for comparisons, and the spinning coin
  K.rc = new Coin(K.bench, { style: 'new', N: 90, edge: 0xb7bcc0 });
  K.pc = new Coin(K.bench, { style: 'old' });
  K.block2 = add(K.bench, new THREE.CylinderGeometry(0.5, 0.56, BLK, 14), mat(0x6a4a30), 0, BLK / 2, 0);

  // --- mint (screw press + furnace) at MINT ---
  K.mint = new THREE.Group(); K.mint.position.copy(MINT); L.scene.add(K.mint);
  add(K.mint, new THREE.BoxGeometry(30, 0.4, 20), mat(0x55504a, { roughness: 1 }), 0, -0.2, 0);
  add(K.mint, new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ map: brick, roughness: 1 }), 0, 7, -5);
  const ir = mat(0x2a2d31, { metalness: 0.55, roughness: 0.45 });
  add(K.mint, new THREE.BoxGeometry(2.6, 1.2, 1.6), mat(0x4a3a2a), 0, 0.6, 0);                    // timber base
  add(K.mint, new THREE.CylinderGeometry(0.5, 0.55, 0.25, 14), ir, 0, 1.32, 0);                    // anvil die
  for (const x of [-0.95, 0.95]) add(K.mint, new THREE.BoxGeometry(0.35, 3.0, 0.5), ir, x, 2.7, 0);
  add(K.mint, new THREE.BoxGeometry(2.6, 0.55, 0.6), ir, 0, 4.4, 0);
  K.screw = new THREE.Group(); K.mint.add(K.screw);
  add(K.screw, new THREE.CylinderGeometry(0.16, 0.16, 2.4, 10), mat(0x6d737a, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0);
  for (let i = 0; i < 9; i++) add(K.screw, new THREE.TorusGeometry(0.17, 0.035, 5, 10), mat(0x5a6066, { metalness: 0.7 }), 0, -1 + i * 0.25, 0).rotation.x = Math.PI / 2 + 0.25;
  add(K.screw, new THREE.BoxGeometry(4.6, 0.14, 0.14), ir, 0, 1.25, 0);
  for (const x of [-2.3, 2.3]) add(K.screw, new THREE.SphereGeometry(0.34, 12, 10), mat(0x3a3e44, { metalness: 0.6, roughness: 0.4 }), x, 1.25, 0);
  K.ram = add(K.mint, new THREE.CylinderGeometry(0.45, 0.45, 0.5, 14), ir, 0, 2.0, 0);
  K.blank = new Coin(K.mint, { R: 0.42, style: 'new', N: 0 }); K.newc = new Coin(K.mint, { R: 0.42, style: 'new', N: 90, edge: 0xb7bcc0 });
  K.tray = add(K.mint, new THREE.BoxGeometry(1.4, 0.15, 1.0), mat(0x5a4030), 2.0, 1.27, 0.5);
  K.trayCoins = []; for (let i = 0; i < 6; i++) { const c = new Coin(K.mint, { R: 0.42, style: 'new', N: 90, edge: 0xb7bcc0 }); c.g.position.set(1.75 + 0.5 * (i % 3), 1.36 + 0.05 * Math.floor(i / 3), 0.35 + 0.3 * Math.floor(i / 3)); c.g.rotation.y = i; K.trayCoins.push(c); }
  // furnace + chute + stacks (s6)
  K.furn = new THREE.Group(); K.furn.position.set(-4.5, 0, -1.2); K.mint.add(K.furn);
  add(K.furn, new THREE.BoxGeometry(3.0, 3.0, 2.0), new THREE.MeshStandardMaterial({ map: brick, roughness: 1 }), 0, 1.5, 0);
  add(K.furn, new THREE.BoxGeometry(0.9, 4, 0.9), new THREE.MeshStandardMaterial({ map: brick, roughness: 1 }), 0.6, 5, -0.3);
  K.mouthM = new THREE.MeshBasicMaterial({ color: 0xff8a2a }); add(K.furn, new THREE.PlaneGeometry(1.4, 1.1), K.mouthM, 0, 1.35, 1.01).castShadow = false;
  add(K.furn, new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), 0, 1.25, 1.02).castShadow = false;
  K.fl = new THREE.PointLight(0xff7a2a, 30, 14, 1.6); K.fl.position.set(-4.5, 1.5, 0.6); K.mint.add(K.fl);
  K.chute = add(K.mint, new THREE.BoxGeometry(0.9, 0.08, 3.2), mat(0x6a4a30), -4.5, 2.05, 1.5); K.chute.rotation.x = -0.32;
  K.old = []; for (let i = 0; i < 8; i++) { const c = new Coin(K.mint, { R: 0.38, style: 'old' }); c.setBites([{ a: hash(i, 1) * 6, d: 0.1 }, { a: hash(i, 2) * 6, d: 0.12 }, { a: hash(i, 3) * 6, d: 0.08 }]); K.old.push(c); }
  K.stack = []; for (let i = 0; i < 24; i++) { const c = new Coin(K.mint, { R: 0.38, style: 'new', N: 90, edge: 0xb7bcc0 }); c.g.position.set(-1.6 + 0.85 * (i % 3), 1.2 + 0.0, 1.6); K.stack.push(c); }
  add(K.mint, new THREE.BoxGeometry(2.8, 1.2, 1.2), mat(0x4a3a2a), -0.75, 0.6, 1.6);

  // --- today (light table) at DAY ---
  K.day = new THREE.Group(); K.day.position.copy(DAY); L.scene.add(K.day);
  add(K.day, new THREE.BoxGeometry(12, 0.4, 8), mat(0xd9c7a8, { roughness: 0.7 }), 0, -0.2, 0);
  add(K.day, new THREE.PlaneGeometry(30, 14), mat(0xe9eef2, { roughness: 1 }), 0, 5, -4);
  add(K.day, new THREE.BoxGeometry(2.2, 0.3, 1.2), mat(0x2f6f8f), 2.6, 0.15, -1.8);   // a phone-sized slab (no logo) + mug for scale/life
  add(K.day, new THREE.CylinderGeometry(0.5, 0.45, 1.0, 16), mat(0xf2f2f2, { roughness: 0.4 }), -2.6, 0.5, -1.6);
  K.cu = new Coin(K.day, { R: 0.78, style: 'copper', edge: 0xa0603a }); K.cu.g.position.set(-0.88, 0, 0.2);
  K.ni = new Coin(K.day, { R: 0.8, style: 'nickel', N: 80, edge: 0xa9aeb2 }); K.ni.g.position.set(0.88, 0, 0.2);
  K.steam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }), 16); K.steam.frustumCulled = false; K.day.add(K.steam);
}

function light(L, m) {
  const P = {
    candle: { bg: 0x120b06, fog: [0x140d08, 12, 40], hemi: [0xffcf9a, 0x24160c, 0.45], sun: [0xffc27a, 0.9], dir: v3(-0.6, 1, 0.5) },
    dark: { bg: 0x080404, fog: [0x0a0505, 8, 30], hemi: [0xff8a6a, 0x140806, 0.2], sun: [0xff7a4a, 0.25], dir: v3(-0.6, 1, 0.5) },
    mint: { bg: 0x1a1410, fog: [0x1a1410, 18, 60], hemi: [0xd8c8b0, 0x2a2018, 0.9], sun: [0xe8dcc8, 1.4], dir: v3(0.6, 1, 0.8) },
    day: { bg: 0xe9eef2, fog: [0xe9eef2, 20, 80], hemi: [0xf4f8ff, 0x9a8a78, 1.4], sun: [0xfff4e0, 2.3], dir: v3(0.5, 1, 0.8) },
  }[m];
  L.scene.background = new THREE.Color(P.bg); L.scene.fog.color.setHex(P.fog[0]); L.scene.fog.near = P.fog[1]; L.scene.fog.far = P.fog[2];
  K.hemi.color.setHex(P.hemi[0]); K.hemi.groundColor.setHex(P.hemi[1]); K.hemi.intensity = P.hemi[2]; K.sun.color.setHex(P.sun[0]); K.sun.intensity = P.sun[1]; K.sunDir = P.dir;
}
function cam(L, E, T, fov = 40) { L.look(E, T, fov); K.sun.target.position.copy(T); K.sun.position.copy(T).add(K.sunDir.clone().multiplyScalar(12)); }
function mode(L) {
  [K.sh.g, K.sh2.g, K.scale, K.parch, K.rc.g, K.pc.g, K.block2, K.stream, K.ingot, K.blank.g, K.newc.g].forEach((o) => (o.visible = false));
  K.spread.forEach((c) => (c.g.visible = false)); K.coin.g.visible = true; K.block.visible = true; K.sl.visible = true; K.heap.forEach((c) => (c.g.visible = true));
  K.flame.visible = K.flameIn.visible = true; K.cl.intensity = 14; K.smoke.visible = false; K.moltenM.emissiveIntensity = 1.4; K.molten.scale.set(1, 1, 1); K.molten.visible = false; K.pot.rotation.set(0, 0, 0);
  K.coin.g.position.set(0, BLK, 0); K.coin.g.rotation.set(0, 0, 0); K.ingotM.emissiveIntensity = 0;
  for (const c of [K.rc, K.pc]) { c.g.rotation.order = 'XYZ'; c.g.rotation.set(0, 0, 0); } K.block.position.set(0, BLK / 2, 0); K.block.scale.set(1, 1, 1); K.rc.g.scale.setScalar(1); K.pc.g.scale.setScalar(1);
}
function candle(t, a = 1) {   // flicker + dust motes drifting in the light
  const f = 1 + 0.12 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29 + 1) + 0.05 * Math.sin(t * 43);
  K.flame.scale.set(1, f * a, 1); K.flameIn.scale.set(1, f * a, 1); K.flame.rotation.z = 0.06 * Math.sin(t * 5.3); K.cl.intensity = 14 * f * a;
  const d = new THREE.Object3D();
  for (let i = 0; i < 70; i++) { d.position.set(-2.5 + 5 * hash(i, 1) + 0.15 * Math.sin(t * 0.4 + i), 0.4 + 2.4 * ((hash(i, 2) + t * 0.03 * (0.5 + hash(i, 3))) % 1), -1.8 + 3 * hash(i, 4)); d.updateMatrix(); K.dust.setMatrixAt(i, d.matrix); }
  K.dust.instanceMatrix.needsUpdate = true;
}
// slivers: landed in the pile, or flying from their bite to the pile (chain time tc)
function slivers(tc, extra = []) {
  const d = new THREE.Object3D(); let n = 0; const all = SNIPS.concat(extra);
  all.forEach(([t0, phi, dd], i) => { if (tc < t0 || n >= 60) return; const u = clamp((tc - t0) / 0.5);
    const a = K.coin.world(Math.cos(phi) * (1 - dd / 2), CTH / 2, Math.sin(phi) * (1 - dd / 2)); K.bench.worldToLocal(a);
    const ang = i * GA, b = v3(PILE.x + 0.28 * Math.cos(ang) * Math.sqrt(i / 10), 0.02 + 0.02 * (i % 4), PILE.z + 0.2 * Math.sin(ang) * Math.sqrt(i / 10));
    d.position.lerpVectors(a, b, u); d.position.y += 0.9 * Math.sin(Math.PI * u) + 0.15 * (u < 1 ? 1 : 0) * (1 - u);
    d.rotation.set(u < 1 ? u * 7 + i : 0, -phi + (u >= 1 ? hash(i, 5) * 3 : u * 4), u < 1 ? u * 5 : 0.08 * (hash(i, 6) - 0.5)); d.scale.setScalar(1);
    d.updateMatrix(); K.sl.setMatrixAt(n++, d.matrix); });
  for (; n < 60; n++) { d.scale.setScalar(0); d.position.set(0, -5, 0); d.updateMatrix(); K.sl.setMatrixAt(n, d.matrix); }
  K.sl.instanceMatrix.needsUpdate = true;
}

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.55) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.12)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.15, dur)); }
function title(L, a = 1) { L.text('Why do coins have', 540, 245, 78, '#ffffff', a); L.text('RIDGES?', 540, 380, 140, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
function burst(L, p, t0, t, r = 70) { const u = t - t0; if (!p || u < 0 || u > 0.3) return; const c = L.ctx; c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.lineCap = 'round'; c.globalAlpha = 1 - u / 0.3;
  for (let i = 0; i < 10; i++) { const a = Math.PI * 2 * i / 10 + 0.2, d0 = r * (0.6 + u * 2), d1 = d0 + 36; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0); c.lineTo(p[0] + Math.cos(a) * d1, p[1] + Math.sin(a) * d1); c.stroke(); } c.restore(); }
function ring(L, p, r, a, col = '#ffd23f', t = 0) { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(p[0], p[1], r * (1 + 0.06 * Math.sin(t * 7)), 0, 7); c.stroke(); c.restore(); }
function year(L, s, a, y = 560) { if (a <= 0) return; const c = L.ctx; const sc = 1 + 0.4 * (1 - ease(clamp(a * 1.6))); c.save(); c.globalAlpha = clamp(a * 2); c.translate(540, y); c.scale(sc, sc); c.fillStyle = 'rgba(10,18,28,0.86)'; c.beginPath(); c.roundRect(-230, -110, 460, 160, 26); c.fill(); c.restore(); L.text(s, 540, y + 8 * sc, 130 * sc, '#ffd23f', clamp(a * 2), 'center', 'Space Grotesk', 0); }
// original outline (dashed) of a clipped coin + the missing silver shaded
function ghost(L, c, a, col = '#ffd23f') { if (a <= 0) return; const x = L.ctx; x.save(); x.globalAlpha = a; x.setLineDash([16, 12]); x.lineWidth = 6; x.strokeStyle = col; x.beginPath();
  for (let i = 0; i <= 72; i++) { const p = L.project(c.world(Math.cos(i / 72 * 6.283) * c.R, c.th, Math.sin(i / 72 * 6.283) * c.R)); if (!p) continue; if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke(); x.restore(); }
function bar(L, v, label, a, y = 560) { if (a <= 0) return; panel(L, 120, y - 80, 840, 150, a); const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.roundRect(160, y, 760, 44, 10); c.fill();
  c.fillStyle = v > 0.75 ? '#5fe08a' : v > 0.6 ? '#ffd23f' : '#ff5a4a'; c.beginPath(); c.roundRect(160, y, Math.max(14, 760 * v), 44, 10); c.fill(); c.restore(); L.text(label, 540, y - 22, 38, '#ffffff', a, 'center', 'JetBrains Mono', 6); }
function touch(L, p, t, a, col = '#6fd3ff') { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.strokeStyle = col; c.lineWidth = 6; for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k / 3) % 1); c.globalAlpha = a * (1 - u); c.beginPath(); c.arc(p[0], p[1], 40 + 110 * u, 0, 7); c.stroke(); } c.restore(); }

// framing on the hero coin (block at origin, coin top ~ y 0.62)
function coinCam(L, dist, el, yaw, tgt = v3(0, 0.45, 0), fov = 40) { cam(L, v3(tgt.x + Math.sin(yaw) * dist * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + Math.cos(yaw) * dist * Math.cos(el)), tgt, fov); }
function heroSnips(L, tc) {   // the hook's coin + shears + slivers at chain time tc
  const s = snipState(SNIPS, tc); K.coin.g.rotation.y = s.phi - Math.PI / 2; K.coin.setBites(s.bites); K.sh.place(K.coin, s.phi, SNIPS[Math.max(0, Math.min(SNIPS.length - 1, s.k + (s.o > 0.3 && s.k < SNIPS.length - 1 ? 1 : 0)))][2], s.o, s.out); slivers(tc); return s;
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // frame 0: the shears are biting a sliver off a silver coin; SNIP every 0.55 s, slivers fly into a glittering pile
    mode(L); light(L, 'candle'); candle(t);
    heroSnips(L, t);
    const u = seg(t, 0, T); coinCam(L, lerp(4.7, 4.4, u), lerp(0.64, 0.62, u), lerp(0.04, 0.1, u), v3(0.05, 0.62, 0.45), 40);
    return (L) => {
      title(L);
      SNIPS.forEach(([t0, phi], i) => { if (t0 < -0.1) return; const p = L.project(K.coin.edgePt(phi)); burst(L, p, t0, t, 60); pop(L, 'SNIP!', i % 2 ? 760 : 320, i % 2 ? 1180 : 1120, t0, t, '#ffd23f', 104); });
    };
  },
  s1(L, t, T) {   // more snips, pull back to the pile; MELT: slivers into the glowing crucible; SPEND: the clipped coin flips into the heap of coins
    mode(L); light(L, 'candle'); const tc = L.T.h + t; candle(tc);
    const p2 = L.P('s1', 2, 0), p3 = L.P('s1', 3, 0);
    const s = heroSnips(L, tc); if (t > p2 - 0.2) K.sh.place(K.coin, 0, 0.12, 0.5, 0, false);
    const melt = seg(t, p2, p2 + 1.0); K.molten.visible = true; K.molten.scale.set(lerp(0.2, 1, melt), 1, lerp(0.2, 1, melt)); K.molten.position.y = 0.35 + 0.3 * melt;
    if (t > p2) {   // slivers drop into the pot instead of the pile
      const d = new THREE.Object3D(); const pot = K.cr.localToWorld(v3(0, 0.9, 0)); K.bench.worldToLocal(pot);
      for (let i = 0; i < 60; i++) { const tt = (t - p2 - i * 0.03); if (i >= 22 || tt < 0 || tt > 0.6) { d.scale.setScalar(0); d.updateMatrix(); K.sl.setMatrixAt(i, d.matrix); continue; }
        const u = tt / 0.6; d.position.set(pot.x + 0.25 * (hash(i, 1) - 0.5), pot.y + 1.6 * (1 - u * u), pot.z + 0.25 * (hash(i, 2) - 0.5)); d.rotation.set(u * 6, i, u * 4); d.scale.setScalar(0.7); d.updateMatrix(); K.sl.setMatrixAt(i, d.matrix); }
      K.sl.instanceMatrix.needsUpdate = true;
    }
    if (t > p3) { const u = seg(t, S1DROP - 0.3, S1DROP + 0.5); const a = v3(0, BLK, 0), b = v3(-1.2, 0.32, 1.0);
      K.coin.g.position.lerpVectors(a, b, u); K.coin.g.position.y += 0.9 * Math.sin(Math.PI * u); K.coin.g.rotation.set(u * Math.PI * 2, 0, 0.3 * u); }
    let E, Tg;
    if (t < p2 - 0.1) { const u = seg(t, 0, p2 - 0.1); E = v3(lerp(1.3, 1.8, u), lerp(3.4, 3.9, u), lerp(5.4, 6.0, u)); Tg = v3(lerp(0.15, 0.45, u), 0.3, lerp(0.45, 0.6, u)); }
    else if (t < p3 + 0.15) { const u = seg(t, p2 - 0.1, p2 + 0.45); E = v3(lerp(1.8, CR.x + 0.9, u), lerp(3.9, 4.4, u), lerp(6.0, 5.6, u)); Tg = v3(lerp(0.45, CR.x + 0.1, u), lerp(0.3, 1.1, u), lerp(0.6, 0.1, u)); }
    else { const u = seg(t, p3 + 0.15, p3 + 0.7); E = v3(lerp(CR.x + 0.9, -0.3, u), lerp(4.4, 3.4, u), lerp(5.6, 5.0, u)); Tg = v3(lerp(CR.x + 0.1, -0.6, u), lerp(1.1, 0.3, u), lerp(0.1, 0.7, u)); }
    cam(L, E, Tg, 40);
    return (L) => {
      SNIPS.forEach(([t0, phi], i) => { const tl = t0 - L.T.h; if (tl < 0) return; const p = L.project(K.coin.edgePt(phi)); burst(L, p, tl, t, 55); pop(L, 'SNIP!', i % 2 ? 760 : 320, 600, tl, t, '#ffd23f', 96); });
      L.tag('A SLIVER OFF EVERY COIN', 540, 300, 46, '#ffffff', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.2)) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('MELT THE SHAVINGS', 540, 300, 50, '#ffb25a', seg(t, p2, p2 + 0.2) * (1 - seg(t, p3 - 0.1, p3 + 0.1)));
      L.tag('…SPEND THE COIN AS IF', 540, 300, 46, '#ffffff', seg(t, p3 + 0.1, p3 + 0.3));
      L.tag('NOTHING HAPPENED', 540, 380, 50, '#ffd23f', seg(t, p3 + 0.3, p3 + 0.5));
    };
  },
  s2(L, t, T) {   // CLIPPING: top view of the clipped coin, dashed original edge, missing silver; REAL SILVER glint; FREE MONEY: pour into an ingot
    mode(L); light(L, 'candle'); candle(t + 9);
    const p1 = L.P('s2', 1, 0), p2 = L.P('s2', 2, 0), p3 = L.P('s2', 3, 0);
    K.coin.setBites(snipState(SNIPS, 99).bites); K.coin.g.rotation.y = 0.35 * t; slivers(99); K.molten.visible = true;
    const pour = seg(t, p3 - 0.1, p3 + 0.7) * (1 - seg(t, p3 + 1.4, p3 + 1.8));
    K.pot.rotation.z = 1.15 * pour;
    const lip = K.pot.localToWorld(v3(-0.45, 0.75, 0)); K.bench.worldToLocal(lip); const ing = v3(CR.x - 1.45, 0.25, CR.z);
    K.stream.visible = pour > 0.6; if (K.stream.visible) L.setRod(K.stream, lip, ing);
    const fill = seg(t, p3 + 0.3, p3 + 1.6); K.ingot.visible = fill > 0.01; K.ingot.scale.set(1, 0.001 + 0.16 * fill, 1); K.ingot.position.y = 0.1 + 0.08 * fill; K.ingotM.emissiveIntensity = 0.9 * (1 - seg(t, p3 + 1.3, T));
    let E, Tg;
    if (t < p3 - 0.3) { const u = seg(t, 0, p3 - 0.3); E = v3(lerp(0.05, 0.4, u), lerp(4.1, 3.6, u), lerp(1.3, 1.9, u)); Tg = v3(0, 0.45, 0.05); }
    else { const u = seg(t, p3 - 0.3, p3 + 0.3); E = v3(lerp(0.4, CR.x - 0.5, u), lerp(3.6, 2.9, u), lerp(1.9, 5.6, u)); Tg = v3(lerp(0, CR.x - 0.7, u), lerp(0.45, 0.8, u), lerp(0.05, 0.0, u)); }
    cam(L, E, Tg, 40);
    return (L) => {
      const a = (1 - seg(t, p3 - 0.4, p3 - 0.2));
      ghost(L, K.coin, seg(t, 0.2, 0.5) * a);
      L.tag('CLIPPING', 540, 300, 72, '#ffd23f', seg(t, 0.05, 0.25) * (1 - seg(t, p1 - 0.15, p1)));
      L.tag('REAL SILVER', 540, 300, 64, '#e8eef2', seg(t, p1, p1 + 0.2) * (1 - seg(t, p2 - 0.1, p2)));
      L.tag('A COIN = ITS SILVER', 540, 300, 56, '#ffffff', seg(t, p2, p2 + 0.2) * a);
      if (t > p1 && t < p3) { const sw = ((t - p1) / 1.2) % 1; const p = L.project(K.coin.world(-1 + 2 * sw, CTH, -0.3 + 0.6 * sw)); if (p) { const c = L.ctx; c.save(); c.globalAlpha = 0.5 * a * Math.sin(Math.PI * sw); c.fillStyle = '#ffffff'; c.translate(p[0], p[1]); c.rotate(0.7); c.fillRect(-14, -260, 28, 520); c.restore(); } }
      L.tag('FREE SILVER', 540, 300, 64, '#ffd23f', seg(t, p3 + 0.4, p3 + 0.6));
    };
  },
  s3(L, t, T) {   // 1600s England: a spread of clipped coins; LIGHTER on the scale; worth less bar; HIGH TREASON stamp on a warrant; the candle goes out
    mode(L); const p1 = L.P('s3', 1, 0), p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0), p5 = L.P('s3', 5, 0);
    const dark = seg(t, p4 - 0.2, p4 + 0.4); light(L, dark > 0.5 ? 'dark' : 'candle');
    const snuff = seg(t, p5 + 0.2, p5 + 0.5); candle(t + 20, 1 - snuff); K.flame.visible = K.flameIn.visible = snuff < 0.98; K.cl.intensity *= (dark > 0.5 ? 0.9 : 1);
    K.coin.g.visible = false; K.block.visible = false; K.sl.visible = false; K.heap.forEach((c) => (c.g.visible = false));
    const phaseA = t < p2 - 0.15, phaseB = !phaseA && t < p4 - 0.2;
    K.spread.forEach((c, i) => { c.g.visible = phaseA; });
    K.scale.visible = phaseB; if (phaseB) { const tilt = 0.26 * ease(seg(t, p2, p2 + 0.9)) + 0.015 * Math.sin(t * 3) * seg(t, p2, p2 + 1);
      K.beam.rotation.z = tilt; K.pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 1.1 * Math.cos(tilt), 2.15 + s * 1.1 * Math.sin(tilt) - 1.2, 0); }); }
    K.parch.visible = !phaseA && !phaseB;
    K.smoke.visible = snuff > 0.05; if (K.smoke.visible) { const d = new THREE.Object3D(); for (let i = 0; i < 30; i++) { const u = ((t - p5 - 0.3) * 0.5 + i / 30) % 1; d.position.set(-1.55 + 0.15 * Math.sin(u * 8 + i), 1.4 + u * 1.6, -1.3 + 0.08 * Math.cos(u * 6 + i)); d.scale.setScalar((0.6 + u * 2) * (t > p5 + 0.3 ? 1 : 0)); d.updateMatrix(); K.smoke.setMatrixAt(i, d.matrix); } K.smoke.instanceMatrix.needsUpdate = true; }
    let E, Tg;
    if (phaseA) { const u = seg(t, 0, p2); E = v3(lerp(-1.2, 1.2, u), lerp(4.2, 3.9, u), lerp(4.6, 4.4, u)); Tg = v3(lerp(-0.4, 0.4, u), 0, 0.3); }
    else if (phaseB) { const u = seg(t, p2 - 0.15, p4); E = v3(lerp(0.3, 0.1, u), lerp(2.6, 2.5, u), lerp(8.6, 8.1, u)); Tg = v3(0, 1.4, 0); }
    else { const u = seg(t, p4 - 0.2, T); E = v3(lerp(0.0, -0.6, u), lerp(3.6, 3.0, u), lerp(4.6, 4.0, u)); Tg = v3(lerp(-0.2, -0.8, u), lerp(0.3, 0.7, u), lerp(0.0, -0.5, u)); }
    cam(L, E, Tg, 40);
    return (L) => {
      L.tag('ENGLAND, LATE 1600s', 540, 300, 48, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, p1 - 0.1, p1 + 0.1)));
      L.tag('MOST OLD SILVER: CLIPPED', 540, 300, 46, '#ffd23f', seg(t, p1, p1 + 0.25) * (1 - seg(t, p2 - 0.25, p2 - 0.1)));
      if (phaseB) { const a = L.project(K.pans[0].localToWorld(v3(0, 0.5, 0))), b = L.project(K.pans[1].localToWorld(v3(0, 0.5, 0)));
        if (a) L.tag('FULL COIN', a[0], a[1] - 60, 38, '#5fe08a', seg(t, p2, p2 + 0.3)); if (b) L.tag('CLIPPED', b[0], b[1] - 60, 38, '#ff8a3d', seg(t, p2, p2 + 0.3));
        L.tag('LIGHTER…', 540, 300, 56, '#ffffff', seg(t, p2 + 0.2, p2 + 0.4) * (1 - seg(t, p3 - 0.1, p3)));
        bar(L, 1 - 0.45 * seg(t, p3, p3 + 1.0), 'WORTH LESS AND LESS', seg(t, p3 - 0.1, p3 + 0.15) * (1 - seg(t, p4 - 0.3, p4 - 0.1)), 360); }
      L.stamp('HIGH TREASON', 540, 620, '#d33b2c', seg(t, p4 + 0.15, p4 + 0.32), 92, -0.08);
      L.tag('PUNISHABLE BY DEATH', 540, 300, 50, '#ff8a7a', seg(t, p5, p5 + 0.3));
    };
  },
  s4(L, t, T) {   // a plain edge hides a small trim -> 1662: the screw press strikes twice; macro of the new coin's ridged edge
    mode(L); const p1 = L.P('s4', 1, 0), p2 = L.P('s4', 2, 0), p3 = L.P('s4', 3, 0), p4 = L.P('s4', 4, 0);
    if (t < p2 - 0.1) {   // plain coin, one small fresh trim: hard to see
      light(L, 'candle'); candle(t + 30); K.sl.visible = false; K.coin.g.visible = false; K.pc.g.visible = true; K.pc.g.position.set(0, BLK, 0); K.pc.g.rotation.y = 0.25 * t;
      const PH4 = Math.PI / 2 + 0.25 * S4CUT; const sn = [[S4CUT, PH4, 0.06]]; const s = snipState(sn, t); K.pc.setBites(s.bites); K.sh.place(K.pc, s.phi, 0.06, s.o, s.out, t < S4CUT + 0.5);
      if (t > S4CUT + 0.5) K.sh.g.visible = false;
      const u = seg(t, 0, p2); coinCam(L, lerp(5.0, 4.4, u), 0.66, 0.12, v3(0, 0.6, 0.3), 40);
      return (L) => {
        L.tag('PLAIN EDGE', 540, 300, 56, '#ffffff', seg(t, 0.05, 0.3));
        L.tag('SPOT THE CUT?', 540, 380, 50, '#ffd23f', seg(t, S4CUT + 0.4, S4CUT + 0.6));
        const p = L.project(K.pc.edgePt(PH4)); if (t > S4CUT + 0.9) { L.text('?', p ? p[0] + 120 : 760, p ? p[1] - 60 : 900, 150, '#ffd23f', seg(t, S4CUT + 0.9, S4CUT + 1.1)); }
      };
    }
    light(L, 'mint'); K.fl.intensity = 12;
    const strike = (tt) => { let v = 0; for (const s of STRIKES) { const u = tt - (s - 0.35); if (u > 0 && u < 0.8) v = Math.max(v, u < 0.35 ? ease(u / 0.35) : 1 - ease((u - 0.35) / 0.45)); } return v; };
    const sv = strike(t); K.screw.position.set(0, 3.3 - 0.4 * sv, 0); K.screw.rotation.y = 1.3 * sv; K.ram.position.y = 2.0 - 0.4 * sv;
    const made = t > STRIKES[0]; K.blank.g.visible = !made; K.newc.g.visible = made; K.blank.g.position.set(0, 1.445, 0); K.newc.g.position.set(0, 1.445, 0);
    if (t > STRIKES[1] + 0.2) { const u = seg(t, STRIKES[1] + 0.2, STRIKES[1] + 0.6); K.newc.g.position.set(lerp(0, 1.75, u), 1.445 + 0.4 * Math.sin(Math.PI * u) - 0.05 * u, lerp(0, 0.95, u)); }
    let E, Tg;
    if (t < p4 - 0.1) { const u = seg(t, p2, p4); E = MINT.clone().add(v3(lerp(2.6, 1.8, u), lerp(3.0, 2.8, u), lerp(8.4, 7.6, u))); Tg = MINT.clone().add(v3(0.3, 2.3, 0)); }
    else { const u = seg(t, p4 - 0.1, T); E = MINT.clone().add(v3(lerp(2.3, 2.15, u), lerp(2.55, 2.35, u), lerp(3.2, 2.7, u))); Tg = MINT.clone().add(v3(1.75, 1.42, 0.95)); }
    cam(L, E, Tg, 40);
    return (L) => {
      year(L, '1662', seg(t, p2, p2 + 0.35) * (1 - seg(t, p4 - 0.3, p4 - 0.1)), 330);
      L.tag('MADE BY MACHINE', 540, 1180, 52, '#ffffff', seg(t, p3, p3 + 0.25) * (1 - seg(t, p4 - 0.3, p4 - 0.1)));
      STRIKES.forEach((s) => { pop(L, 'CLANK!', 540, 980, s, t, '#ffd23f', 110, 0.5); });
      L.tag('RIDGES ALL AROUND', 540, 300, 54, '#ffd23f', seg(t, p4, p4 + 0.25));
    };
  },
  s5(L, t, T) {   // now clip the ridged coin: one SNIP, the ridges vanish on that stretch -> ringed, SPOTTED
    mode(L); light(L, 'candle'); candle(t + 40); K.coin.g.visible = false; K.sl.visible = true; K.rc.g.visible = true; K.rc.g.position.set(0, BLK, 0);
    const PH = 0.35; const sn = [[S5CUT, PH, 0.13]]; const s = snipState(sn, t); K.rc.setBites(s.bites.map((b) => b)); K.sh.place(K.rc, s.phi, 0.13, s.o, s.out, t < S5CUT + 0.6);
    // the cut-off piece flies off to the right
    { const d = new THREE.Object3D(); const u = clamp((t - S5CUT) / 0.6); for (let i = 0; i < 60; i++) { if (i > 0 || t < S5CUT) { d.scale.setScalar(0); } else { const a = K.rc.world(Math.cos(PH) * 0.935, CTH / 2, Math.sin(PH) * 0.935); K.bench.worldToLocal(a); d.position.set(a.x + 1.2 * u, a.y + 0.8 * Math.sin(Math.PI * u) - 0.5 * u * u, a.z + 0.7 * u); d.rotation.set(u * 6, -PH, u * 3); d.scale.setScalar(1); } d.updateMatrix(); K.sl.setMatrixAt(i, d.matrix); } K.sl.instanceMatrix.needsUpdate = true; }
    const zoom = seg(t, S5CUT + 0.35, S5CUT + 1.1); const tg = v3(Math.cos(PH) * 0.6 * zoom, 0.55, Math.sin(PH) * 0.6 * zoom);
    coinCam(L, lerp(5.0, 2.4, zoom), lerp(0.7, 0.6, zoom), lerp(0.1, 0.45, zoom), tg.add(v3(0, 0.1 * (1 - zoom), 0.3 * (1 - zoom))), 40);
    return (L) => {
      L.tag('RIDGED EDGE', 540, 300, 56, '#ffffff', seg(t, 0.05, 0.3) * (1 - seg(t, S5CUT - 0.1, S5CUT)));
      const p = L.project(K.rc.edgePt(PH, 0.13)); burst(L, p, S5CUT, t, 60); pop(L, 'SNIP!', 330, 1150, S5CUT, t, '#ffd23f', 110);
      ring(L, p, 150, seg(t, S5CUT + 0.9, S5CUT + 1.1), '#ff5a4a', t);
      L.tag('RIDGES GONE', 540, 300, 60, '#ff8a3d', seg(t, L.P('s5', 1, 0), L.P('s5', 1, 0.2)) * (1 - seg(t, L.P('s5', 2, 0) - 0.1, L.P('s5', 2, 0))));
      L.tag('SPOTTED!', 540, 300, 72, '#5fe08a', seg(t, L.P('s5', 2, 0), L.P('s5', 2, 0.15)));
      mark(L, 540, 470, true, seg(t, L.P('s5', 2, 0.2), L.P('s5', 2, 0.4)), 1.0);
    };
  },
  s6(L, t, T) {   // 1696, Newton, the Royal Mint: clipped coins slide down the chute into the furnace, new ridged coins stack up
    mode(L); light(L, 'mint'); K.coin.g.visible = false; K.fl.intensity = 30 * (1 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 31));
    K.mouthM.color.setRGB(1, 0.5 + 0.06 * Math.sin(t * 11), 0.15);
    const top = MINT.clone().add(v3(-4.5, 2.55, 3.0)), bot = MINT.clone().add(v3(-4.5, 1.6, 0.0)); K.mint.worldToLocal(top); K.mint.worldToLocal(bot);
    K.old.forEach((c, i) => { const u = ((t * 0.32 + i / 8) % 1); c.g.position.lerpVectors(top, bot, u); c.g.position.y += 0.05; c.g.rotation.set(-0.32, i + u, 0); c.g.visible = u < 0.97; });
    const n = Math.floor(seg(t, 0.4, T - 0.6) * 24); K.stack.forEach((c, i) => { const col = i % 3, row = Math.floor(i / 3); c.g.visible = i < n; c.g.position.set(-1.6 + 0.85 * col, 1.2 + row * 0.125, 1.6); c.g.rotation.y = i * 0.7; });
    const u = seg(t, 0, T); cam(L, MINT.clone().add(v3(lerp(0.2, -0.6, u), lerp(4.6, 4.2, u), lerp(11.0, 10.2, u))), MINT.clone().add(v3(lerp(-3.3, -3.6, u), 1.9, 0.8)), 40);
    return (L) => {
      year(L, '1696', seg(t, 0.05, 0.4) * (1 - seg(t, L.P('s6', 1, 0) - 0.2, L.P('s6', 1, 0))), 330);
      L.tag('ISAAC NEWTON', 540, 280, 60, '#ffd23f', seg(t, L.P('s6', 1, 0), L.P('s6', 1, 0.2)));
      L.tag('WARDEN OF THE ROYAL MINT', 540, 360, 40, '#ffffff', seg(t, L.P('s6', 1, 0.2), L.P('s6', 1, 0.4)));
      const a = seg(t, L.P('s6', 2, 0), L.P('s6', 2, 0.15));
      const f = L.project(MINT.clone().add(v3(-4.5, 3.2, 0))), s = L.project(MINT.clone().add(v3(-0.75, 2.4, 1.6)));
      if (f) L.tag('CLIPPED → MELTED', f[0], f[1] - 20, 38, '#ff8a3d', a); if (s) L.tag('RIDGED COINS', s[0], s[1] - 20, 38, '#5fe08a', seg(t, L.P('s6', 2, 0.4), L.P('s6', 2, 0.55)));
    };
  },
  s7(L, t, T) {   // today: a copper coin and a ridged nickel coin on a kitchen table; macro of the edges; touch ripples
    mode(L); light(L, 'day'); K.coin.g.visible = false;
    const p1 = L.P('s7', 1, 0), p2 = L.P('s7', 2, 0), p3 = L.P('s7', 3, 0);
    const d = new THREE.Object3D(); for (let i = 0; i < 16; i++) { const u = (t * 0.25 + i / 16) % 1; d.position.set(-2.6 + 0.2 * Math.sin(u * 7 + i), 1.05 + u * 1.5, -1.6 + 0.15 * Math.cos(u * 5 + i)); d.scale.setScalar(0.5 + 2 * u); d.updateMatrix(); K.steam.setMatrixAt(i, d.matrix); } K.steam.instanceMatrix.needsUpdate = true;
    K.ni.g.rotation.y = 0.15 * t; K.cu.g.rotation.y = -0.1 * t;
    let E, Tg;
    if (t < p2 - 0.1) { const u = seg(t, 0, p2); E = DAY.clone().add(v3(lerp(0.4, 0.2, u), lerp(7.6, 7.2, u), lerp(6.2, 5.8, u))); Tg = DAY.clone().add(v3(0, 0.1, 0.35)); }
    else if (t < p3 - 0.1) { const u = seg(t, p2 - 0.1, p2 + 0.5); E = DAY.clone().add(v3(lerp(0.2, 1.5, u), lerp(7.2, 0.75, u), lerp(5.8, 2.3, u))); Tg = DAY.clone().add(v3(lerp(0, 0.88, u), lerp(0.1, 0.06, u), 0.2)); }
    else { const u = seg(t, p3 - 0.1, p3 + 0.6); E = DAY.clone().add(v3(lerp(1.5, 0.0, u), lerp(0.75, 6.4, u), lerp(2.3, 7.4, u))); Tg = DAY.clone().add(v3(lerp(0.88, 0, u), 0.08, 0.35)); }
    cam(L, E, Tg, 40);
    return (L) => {
      L.tag('TODAY', 540, 300, 60, '#ffffff', seg(t, 0.05, 0.25) * (1 - seg(t, p1 - 0.1, p1)));
      L.tag('NOT SILVER ANY MORE', 540, 300, 52, '#ffffff', seg(t, p1, p1 + 0.2) * (1 - seg(t, p2 - 0.15, p2)));
      L.tag('…BUT THE RIDGES STAYED', 540, 300, 48, '#ffd23f', seg(t, p2, p2 + 0.2) * (1 - seg(t, p3 - 0.15, p3)));
      const a = L.project(K.ni.edgePt(-1.2)), b = L.project(K.cu.edgePt(-1.9)); const ta = seg(t, p3 + 0.4, p3 + 0.7);
      touch(L, a, t, ta, '#6fd3ff'); touch(L, b, t + 0.3, ta, '#ffb27a');
      const pa = L.project(K.ni.world(0, 0.1, 0)), pb = L.project(K.cu.world(0, 0.1, 0));
      if (pa) L.tag('RIDGED', pa[0], pa[1] + 190, 40, '#6fd3ff', ta); if (pb) L.tag('SMOOTH', pb[0], pb[1] + 190, 40, '#ffb27a', ta);
      L.tag('TELL THEM APART BY TOUCH', 540, 300, 44, '#ffffff', seg(t, p3, p3 + 0.25));
    };
  },
  s8(L, t, T) {   // plain vs ridged side by side, each clipped once: the plain one hides it, the ridged one gives it away; logo slam
    mode(L); light(L, 'candle'); candle(t + 50); K.coin.g.visible = false; K.block.visible = true; K.block2.visible = true;
    K.block.position.set(-0.85, BLK / 2, 0); K.block2.position.set(0.85, BLK / 2, 0); K.block.scale.set(0.65, 1, 0.65); K.block2.scale.set(0.65, 1, 0.65);
    K.pc.g.visible = K.rc.g.visible = true; K.pc.g.position.set(-0.85, BLK, 0); K.rc.g.position.set(0.85, BLK, 0); K.pc.g.scale.setScalar(0.65); K.rc.g.scale.setScalar(0.65); K.pc.g.rotation.y = 0; K.rc.g.rotation.y = 0;
    const A = snipState([[S8CUT[0], 1.2, 0.1]], t), B = snipState([[S8CUT[1], 1.2, 0.1]], t);
    K.pc.setBites(A.bites); K.rc.setBites(B.bites); K.sh.place(K.pc, A.phi, 0.1, A.o, A.out, t < S8CUT[0] + 0.45); K.sh2.place(K.rc, B.phi, 0.1, B.o, B.out, t > S8CUT[0] + 0.2 && t < S8CUT[1] + 0.5);
    K.sl.visible = false;
    const u = seg(t, 0, T); cam(L, v3(0, lerp(4.6, 4.4, u), lerp(5.6, 5.3, u)), v3(0, 0.4, 0.3), 46);
    return (L) => {
      const a = L.project(K.pc.world(0, 0.1, 0)), b = L.project(K.rc.world(0, 0.1, 0)); const fade = 1 - seg(t, L.P('s8', 2, 0) - 0.2, L.P('s8', 2, 0.15));
      if (a) { L.text('PLAIN', a[0], a[1] - 200, 54, '#ffffff', seg(t, 0.05, 0.3) * fade); L.tag('CUT HIDDEN', a[0], a[1] + 200, 38, '#ff8a7a', seg(t, S8CUT[0] + 0.4, S8CUT[0] + 0.6) * fade); }
      if (b) { L.text('RIDGED', b[0], b[1] - 200, 54, COL.accent, seg(t, 0.05, 0.3) * fade); L.tag('CUT SHOWS', b[0], b[1] + 200, 38, '#5fe08a', seg(t, S8CUT[1] + 0.4, S8CUT[1] + 0.6) * fade); }
      const pa = L.project(K.pc.edgePt(1.2, 0.1)), pb = L.project(K.rc.edgePt(1.2, 0.1));
      burst(L, pa, S8CUT[0], t, 50); burst(L, pb, S8CUT[1], t, 50); ring(L, pb, 90, seg(t, S8CUT[1] + 0.35, S8CUT[1] + 0.5) * fade, '#5fe08a', t);
      L.logoSlam(L.P('s8', 2, 0.5), t, 540, 640, 440);
    };
  },
  s9(L, t, T) {   // end card: a ridged coin spinning on its edge; guess the quarter's ridges; NEXT
    mode(L); light(L, 'candle'); candle(t + 60); K.coin.g.visible = false; K.block.visible = false; K.sl.visible = true; slivers(99); K.rc.g.visible = true; K.rc.setBites([]);
    const w = 9 - 3 * seg(t, 0, T); K.rc.g.position.set(0, 0, 0.3); K.rc.g.rotation.set(0, 0, 0);
    K.rc.g.rotation.order = 'YXZ'; K.rc.g.rotation.set(Math.PI / 2 - 0.1, t * w, 0); K.rc.g.position.y = 1.0;   // standing on its edge, spinning
    K.rc.g.position.z = 0.3 + CTH / 2;
    const u = seg(t, 0, T); cam(L, v3(lerp(0.6, 0.3, u), lerp(2.9, 2.7, u), lerp(8.2, 7.6, u)), v3(0, 0.75, 0.3), 40);
    const p3 = L.P('s9', 3, 0);
    return (L) => {
      const q = seg(t, 0.1, 0.4) * (1 - seg(t, p3 - 0.2, p3));
      panel(L, 110, 200, 860, 470, q); L.text('GUESS:', 540, 285, 52, '#ffffff', q); L.text('HOW MANY RIDGES', 540, 375, 62, COL.accent, q); L.text('ON A US QUARTER?', 540, 455, 62, COL.accent, q);
      const b = seg(t, L.P('s9', 2, 0), L.P('s9', 2, 0.3)) * (1 - seg(t, p3 - 0.2, p3)); const pulse = 1 + 0.05 * Math.sin(t * 7);
      if (b > 0) { const c = L.ctx; c.save(); c.globalAlpha = b; c.translate(540, 555); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-90, -55, 180, 110, 26); c.fill(); c.restore(); L.text('#?', 540, 585, 84, '#10161e', b, 'center', 'Space Grotesk', 0); }
      L.tag('COMMENT YOUR GUESS ↓', 540, 640, 38, '#ffd23f', b);
      L.tag('NEXT: WHY DO JEANS HAVE', 540, 300, 44, COL.accent, seg(t, p3 + 0.1, p3 + 0.4));
      L.tag('TINY METAL STUDS?', 540, 375, 48, COL.accent, seg(t, p3 + 0.3, p3 + 0.6));
    };
  },
};
