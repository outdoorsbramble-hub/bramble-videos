// ep22 low-poly: Why does this skyscraper stand on stilts? (Citicorp Center, New York, 1977; the 1978 wind crisis)
// No person (owner default). New look, unlike ep19-ep21 (sky + cabin, kitchen macro, valley + train): a low-poly Midtown block at NIGHT IN A STORM
// (rain, lightning, lit windows), the same block by day, an x-ray mode that shows the stacked V braces inside the tower, a 2D magnifier on one
// bolted joint (bolts shear and fly; later a steel plate is welded over it), a schematic hurricane-track map and a wind-tunnel lab.
// Hook: frame 0 = the tower already bending in a corner-on hurricane while bolts shear out of a joint (SNAP!). Clearly a "picture this" what-if:
// the tower never leaned or failed. Real facts only in the rest (sources.md): 59 storeys, 915 ft, 1977; a church owned the corner, so four columns sit
// at the middle of each side and one corner overhangs the new church (PBS Building Big, NIST, Engineers Ireland, Wikipedia); chevron braces; quartering
// winds +40% in some braces, bolts instead of welds -> +160% at those joints; with the damper unpowered a toppling storm ~1 in 16 years; ~200 joints,
// 2-inch plates welded at night, Aug-Oct 1978; Hurricane Ella 1 Sept 1978 turned out to sea; secret until the 1995 New Yorker article; NIST study
// (Park, Duthinh, Simiu, Yeo 2019) found corner winds load a similar tower less than face winds.
import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Dust, Sparks } from '/engine/lowpoly/world.js';

export const CONFIG = {
  order: ['h', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11'], lead: 0.1, tail: 0.2, epno: 22,
  extra: { h: 0.1, s1: 0.1, s2: 0.2, s3: 0.2, s4: 0.2, s5: 0.2, s6: 0.2, s7: 0.2, s8: 0.3, s9: 0.2, s10: 0.8, s11: 1.0 },
  music: { mood: 'storm' },
  hot: ['stilts?', 'hurricane', 'corner-on.', 'bolts', 'snap.', 'joints', 'tear.', 'lean.', '1978,', 'own', 'really', 'stilts.', 'church', "wouldn't", 'sell.',
        'over', 'four', 'legs', 'middle', 'v-shaped', 'braces', 'weight', 'student', 'corners.', '40%', 'welds', 'cheaper', 'bolts.', '160%.', 'power', 'damper',
        '16', 'years.', 'secret,', 'every', 'night,', '2-inch', 'plates', '200', 'ella', 'new', 'york,', 'sea.', '1995.', 'twist?', 'similar', 'never', 'worst',
        'church.', 'storm.', 'reason.', 'tall', 'feet?', 'number!', 'next:', 'grain', 'silos', 'explode?'],
  sfx: (L) => {
    const r = [];
    r.push(['h', 0, 'ping', 0.9], ['h', 0.02, 'thunder', 0.9], ['h', 0.05, 'rain', 0.5], ['h', 0.55, 'ping', 0.6], ['h', 1.1, 'ping', 0.7], ['h', 1.5, 'creak', 0.5], ['h', 1.7, 'wind', 0.6]);
    r.push(['s1', 0.0, 'rain', 0.45], ['s1', 0.2, 'wind', 0.6], ['s1', L.P('s1', 1, 0.1), 'ping', 0.8], ['s1', L.P('s1', 1, 0.55), 'ping', 0.7], ['s1', L.P('s1', 2, 0.1), 'snap', 0.6],
      ['s1', L.P('s1', 3, 0), 'creak', 0.8], ['s1', L.P('s1', 3, 0.2), 'thunder', 0.7], ['s1', 4.0, 'rain', 0.4]);
    r.push(['s2', 0.05, 'whoosh', 0.6], ['s2', L.P('s2', 0, 0.3), 'slam', 0.5]);
    r.push(['s3', S3LAND - 0.05, 'thud', 1.0], ['s3', S3LAND, 'rumble', 0.4], ['s3', S3DROP, 'whoosh', 0.5]);
    r.push(['s4', 0.2, 'hum', 0.15]);
    r.push(['s5', 0.2, 'wind', 0.5], ['s5', L.P('s5', 2, 0.3), 'creak', 0.5], ['s5', L.P('s5', 3, 0.5), 'clank', 0.4], ['s5', L.P('s5', 5, 0), 'creak', 0.8], ['s5', L.P('s5', 5, 0.3), 'beep', 0.4]);
    r.push(['s6', 0.0, 'wind', 0.6], ['s6', L.P('s6', 0, 0.25), 'zap', 0.35], ['s6', L.P('s6', 1, 0.7), 'thunder', 0.6]);
    r.push(['s7', 0.3, 'fizz', 0.5], ['s7', 2.0, 'fizz', 0.45], ['s7', 3.6, 'fizz', 0.5], ['s7', 5.0, 'fizz', 0.4]);
    r.push(['s8', 0.1, 'wind', 0.5], ['s8', L.P('s8', 2, 0), 'whoosh', 0.4], ['s8', L.P('s8', 3, 0.3), 'slam', 0.5]);
    r.push(['s9', 0.2, 'aeolian', 0.25], ['s9', L.P('s9', 3, 0), 'whoosh', 0.3]);
    r.push(['s10', 0.3, 'whoosh', 0.3], ['s10', L.P('s10', 2, 0.5) + 0.16, 'slam', 0.9]);
    r.push(['s11', L.P('s11', 4, 0) - 0.2, 'whoosh', 0.3]);
    return r;
  },
};
export const SRC = [
  ['s2', 0, 'SOURCES: NIST · Wikipedia · Engineers Ireland'],
  ['s3', 2, 'SOURCES: PBS Building Big · NIST · Engineers Ireland'],
  ['s5', 0, 'SOURCES: Wikipedia · Engineers Ireland · NIST'],
  ['s6', 0, 'SOURCES: Wikipedia · Engineers Ireland'],
  ['s7', 0, 'SOURCES: PBS Building Big · Engineers Ireland'],
  ['s8', 0, 'SOURCES: Wikipedia · NIST · Engineers Ireland'],
  ['s9', 1, 'SOURCES: NIST · J. Structural Engineering (2019)'],
];

// ---------- constants ----------
let S3DROP = 4.2, S3LAND = 5.4;
const HW = 24, LEG = 36, TOP = 250, CROWN = 40, TIERS = 8;   // tower: 48 m square shaft from y 36 (on legs) to 250, sloped crown to 290
const LAB = v3(5000, 0, 0);
let K = null, U = null;
const hash = (i, k) => (((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) + 1) % 1;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, metalness: 0.05, ...o });
function add(parent, g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
function canvasTex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx; }
function gradTex(top, hor) { return canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }); }

// (ep22 engine idea) bend any material in WORLD space in the vertex shader: offset xz by uDir * uBend * ((y - base) / height)^2, so the tower,
// its crown and the braces inside all bend as one cantilever without rebuilding geometry. Shared uniforms U.
function bendMat(m) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uBend; uniform vec2 uDir; uniform vec2 uOff;\n' + sh.vertexShader.replace('#include <project_vertex>',
      `vec4 wp = modelMatrix * vec4(transformed, 1.0);
       float hb = max(0.0, (wp.y - ${LEG.toFixed(1)}) / ${(TOP - LEG).toFixed(1)});
       wp.xz += uDir * uBend * hb * hb + uOff * step(0.5, hb);
       vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
  };
  return m;
}
// world position of a tower point under the current bend (for 2D overlays)
function bent(p) { const hb = Math.max(0, (p.y - LEG) / (TOP - LEG)); return v3(p.x + U.uDir.value.x * U.uBend.value * hb * hb, p.y, p.z + U.uDir.value.y * U.uBend.value * hb * hb).add(K.tower.position); }

export function setup(L) {
  S3DROP = L.P('s3', 3, 0.1); S3LAND = S3DROP + 1.0;
  K = {}; U = { uBend: { value: 0 }, uDir: { value: new THREE.Vector2(0.7071, 0.7071) }, uOff: { value: new THREE.Vector2(0, 0) } };
  L.sky('#4f86c6', '#e9e2d0', 500, 2400); L.lights(v3(-0.55, 0.8, 0.45), 260); L.camera.near = 0.5; L.camera.far = 5000;
  K.sun = L.sun; K.hemi = L.scene.children.find((o) => o.isHemisphereLight);
  K.bg = { day: L.scene.background, storm: gradTex('#141b27', '#4b5563'), night: gradTex('#070d18', '#1c2a40'), dusk: gradTex('#22263d', '#8a5a4e'), lab: gradTex('#14202d', '#2a3a4c'), gold: gradTex('#3f6fb0', '#f2c98f') };

  // ===== ground + streets =====
  const gtex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3c4046'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b5f66'; g.fillRect(0, 0, w, 22); g.fillRect(0, 0, 22, h);
    g.fillStyle = '#d9c46a'; for (let i = 0; i < 16; i++) { g.fillRect(i * 32 + 4, 9, 14, 3); g.fillRect(9, i * 32 + 4, 3, 14); } });
  gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200), new THREE.MeshStandardMaterial({ map: gtex, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; L.scene.add(ground);
  const plaza = add(L.scene, new THREE.BoxGeometry(66, 0.4, 66), mat(0x8d8a84), 0, 0.2, 0); plaza.castShadow = false;

  // ===== city: instanced towers with window textures (lit at night) =====
  const wtex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#9aa3ad'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { g.fillStyle = '#2a3440'; g.fillRect(x * 16 + 3, y * 16 + 4, 10, 9); } });
  const etex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { if (hash(x * 31 + y, 4) < 0.45) { g.fillStyle = hash(x + y * 7, 2) < 0.5 ? '#ffd58a' : '#fff1c9'; g.fillRect(x * 16 + 3, y * 16 + 4, 10, 9); } } });
  for (const t of [wtex, etex]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 5); }
  K.cityMat = new THREE.MeshStandardMaterial({ map: wtex, emissiveMap: etex, emissive: 0xffffff, emissiveIntensity: 0, flatShading: true, roughness: 0.7 });
  const spots = [];
  for (let gx = -12; gx <= 12; gx++) for (let gz = -12; gz <= 12; gz++) {
    const x = gx * 80, z = gz * 80; if (Math.abs(x) < 70 && Math.abs(z) < 70) continue;
    const d = Math.hypot(x, z); if (x < -30 && z > 30 && d < 520) continue;          // keep the camera side (-x, +z) open: a park / low plaza
    if (x > 60 && z > 60 && d < 260) continue;                                       // side view corridor (+x, +z) for the lean
    for (let k = 0; k < 2; k++) { const hh = 25 + Math.pow(hash(gx * 13 + gz, k + 1), 2) * (d < 300 ? 150 : 210); spots.push([x + (k ? 18 : -18), z + (hash(gx, gz + k) - 0.5) * 20, 30, hh, 34]); }
  }
  K.city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), K.cityMat, spots.length); const o = new THREE.Object3D(), cc = new THREE.Color();
  spots.forEach(([x, z, w, hh, dd], i) => { o.position.set(x, hh / 2, z); o.scale.set(w, hh, dd); o.updateMatrix(); K.city.setMatrixAt(i, o.matrix); cc.setHSL(0.58 + 0.06 * hash(i, 9), 0.08, 0.55 + 0.25 * hash(i, 8)); K.city.setColorAt(i, cc); });
  K.city.castShadow = K.city.receiveShadow = true; L.scene.add(K.city);
  // park trees on the open side
  const tg = new THREE.ConeGeometry(4, 11, 6); tg.translate(0, 8, 0); K.trees = new THREE.InstancedMesh(tg, mat(0x3b6a3f), 90);
  for (let i = 0; i < 90; i++) { const a = hash(i, 1) * 1.2 + 1.65, r = 90 + hash(i, 2) * 300; o.position.set(-Math.abs(Math.cos(a) * r) - 40, 0, Math.abs(Math.sin(a) * r) + 40); { const px = o.position.x, pz = o.position.z, q = clamp((px * -150 + pz * 175) / (150 * 150 + 175 * 175)), dd = Math.hypot(px + 150 * q, pz - 175 * q); if (dd < 45 || Math.hypot(px + 62, pz - 74) < 30) o.position.y = -40; } o.scale.setScalar(0.8 + hash(i, 3) * 0.6); o.rotation.set(0, 0, 0); o.updateMatrix(); K.trees.setMatrixAt(i, o.matrix); }
  K.trees.castShadow = true; L.scene.add(K.trees);

  // ===== the church on the corner (-x, +z) =====
  K.church = new THREE.Group(); L.scene.add(K.church);
  K.churchM = mat(0x77706a); add(K.church, new THREE.BoxGeometry(16, 13, 16), K.churchM, -15, 6.7, 15);
  const roof = add(K.church, new THREE.ConeGeometry(12.5, 15, 4), mat(0x4e4a47), -15, 20.5, 15); roof.rotation.y = Math.PI / 4;
  add(K.church, new THREE.BoxGeometry(3.4, 5, 0.4), mat(0x2b2620), -15, 2.7, 23.2); add(K.church, new THREE.BoxGeometry(0.4, 4, 2.6), mat(0x9fc3e0, { emissive: 0x332a10 }), -23.2, 8, 15);

  // ===== the tower (group moves for the 'steps over it' drop; materials bend in the shader) =====
  K.tower = new THREE.Group(); L.scene.add(K.tower);
  const ftex = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#e9ecef'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a5d70'; g.fillRect(0, 26, w, 26); g.fillStyle = '#c4ccd3'; g.fillRect(0, 52, w, 3); });
  ftex.wrapS = ftex.wrapT = THREE.RepeatWrapping; ftex.repeat.set(1, 50);
  const fetex = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b5a33'; g.fillRect(0, 26, w, 26); });
  fetex.wrapS = fetex.wrapT = THREE.RepeatWrapping; fetex.repeat.set(1, 50);
  K.faceM = bendMat(new THREE.MeshStandardMaterial({ map: ftex, emissiveMap: fetex, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.45, metalness: 0.35, transparent: true, opacity: 1 }));
  const shaft = add(K.tower, new THREE.BoxGeometry(HW * 2, TOP - LEG, HW * 2, 1, 24, 1), K.faceM, 0, (TOP + LEG) / 2, 0);
  const cs = new THREE.Shape([new THREE.Vector2(-HW, 0), new THREE.Vector2(HW, 0), new THREE.Vector2(-HW, CROWN)]);
  const cg = new THREE.ExtrudeGeometry(cs, { depth: HW * 2, bevelEnabled: false }); cg.rotateY(-Math.PI / 2); cg.translate(HW, TOP, 0);
  K.crownM = bendMat(mat(0xdfe3e6, { roughness: 0.4, metalness: 0.4, transparent: true, opacity: 1 })); add(K.tower, cg, K.crownM);
  K.legM = mat(0xcfd3d6, { roughness: 0.5 }); K.legs = [];
  for (const [x, z] of [[HW - 4, 0], [-(HW - 4), 0], [0, HW - 4], [0, -(HW - 4)]]) K.legs.push(add(K.tower, new THREE.BoxGeometry(8, LEG, 8), K.legM, x, LEG / 2, z));
  add(K.tower, new THREE.BoxGeometry(13, LEG, 13), mat(0xb9bec3), 0, LEG / 2, 0);
  // braces (x-ray only): on each face, a mid-face mast and a stack of V's from the corners down to the middle
  K.braceM = bendMat(mat(0xff8a3d, { emissive: 0x7a2c00, emissiveIntensity: 0.6, roughness: 0.5 })); K.hotM = bendMat(mat(0xff3b2f, { emissive: 0xb01000, emissiveIntensity: 0.9 }));
  K.braces = new THREE.Group(); K.tower.add(K.braces); K.joints = []; K.hotRods = [];
  const th = (TOP - LEG) / TIERS, inset = HW - 0.6;
  for (let f = 0; f < 4; f++) {
    const a = (f * Math.PI) / 2, n = v3(Math.cos(a), 0, Math.sin(a)), s = v3(-Math.sin(a), 0, Math.cos(a));
    const P = (u, y) => n.clone().multiplyScalar(inset).addScaledVector(s, u * inset).setY(y);
    const mast = L.rod(0.9, 0xff8a3d, 6); mast.material = K.braceM; L.setRod(mast, P(0, LEG), P(0, TOP)); K.braces.add(mast);
    for (let k = 0; k < TIERS; k++) {
      const y1 = TOP - k * th, y0 = y1 - th, hot = f < 2 && (k === 2 || k === 3 || k === 5 || k === 6);
      for (const sg of [-1, 1]) { const r = L.rod(0.7, 0xff8a3d, 6); r.material = hot ? K.hotM : K.braceM; L.setRod(r, P(sg, y1), P(0, y0)); K.braces.add(r); if (hot) K.hotRods.push(r); }
      const ring = L.rod(0.35, 0xff8a3d, 4); ring.material = K.braceM; L.setRod(ring, P(-1, y1), P(1, y1)); K.braces.add(ring);
      K.joints.push(P(0, y0), P(-1, y1), P(1, y1));
    }
  }
  K.braces.visible = false;
  K.damper = add(K.tower, new THREE.BoxGeometry(14, 5, 14), bendMat(mat(0x8f8a80)), 0, TOP + 4, -6); K.damper.visible = false;

  // ===== lab (wind tunnel) =====
  K.lab = new THREE.Group(); K.lab.position.copy(LAB); L.scene.add(K.lab);
  const lt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#22313f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3d5872'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } });
  lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(8, 8);
  const lf = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.9 })); lf.rotation.x = -Math.PI / 2; lf.receiveShadow = true; K.lab.add(lf);
  K.turn = add(K.lab, new THREE.CylinderGeometry(7, 7, 0.5, 40), mat(0x6c7a88), 0, 0.25, 0);
  K.model = new THREE.Group(); K.model.position.y = 0.5; K.lab.add(K.model);
  add(K.model, new THREE.BoxGeometry(4.8, 21.4, 4.8), mat(0xf1f3f5), 0, 3.6 + 10.7, 0);
  for (const [x, z] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) add(K.model, new THREE.BoxGeometry(0.8, 3.6, 0.8), mat(0xdcdfe2), x, 1.8, z);
  const mc = add(K.model, new THREE.ConeGeometry(3.4, 4, 4), mat(0xe0e3e6), 0, 25 + 1.2, 0); mc.rotation.y = Math.PI / 4; mc.scale.set(1, 1, 0.2);
  K.lab.visible = false;

  // ===== weather + effects =====
  const rg = new THREE.BoxGeometry(0.05, 2.2, 0.05); K.rain = new THREE.InstancedMesh(rg, new THREE.MeshBasicMaterial({ color: 0xb9cbe0, transparent: true, opacity: 0.45 }), 900); K.rain.frustumCulled = false; L.scene.add(K.rain);
  K.dust = new Dust(L.scene, 70, 0xb8b2a6); K.sparks = new Sparks(L.scene, 360);
}

// ---------- per-scene state ----------
function mode(L, m, ex = {}) {
  const day = m === 'day' || m === 'gold';
  L.scene.background = K.bg[m]; L.scene.fog.color.set({ day: 0xe9e2d0, gold: 0xf2c98f, storm: 0x4b5563, night: 0x1c2a40, dusk: 0x8a5a4e, lab: 0x2a3a4c }[m]);
  L.scene.fog.near = m === 'lab' ? 200 : day ? 500 : 250; L.scene.fog.far = m === 'lab' ? 600 : day ? 2400 : 1500;
  K.hemi.intensity = { day: 1.3, gold: 1.1, storm: 0.55, night: 0.35, dusk: 0.6, lab: 0.9 }[m]; K.sun.intensity = { day: 2.2, gold: 2.0, storm: 0.45, night: 0.35, dusk: 0.7, lab: 1.6 }[m];
  K.sun.color.set({ day: 0xfff1dc, gold: 0xffc98a, storm: 0xaabbd0, night: 0x9fb4d8, dusk: 0xffb38a, lab: 0xffffff }[m]);
  const lit = ex.lit ?? (day ? 0 : 1); K.cityMat.emissiveIntensity = 0.9 * lit; K.faceM.emissiveIntensity = 0.7 * lit;
  const xr = ex.xray ?? 0; K.braces.visible = xr > 0.01; K.faceM.opacity = 1 - 0.86 * xr; K.crownM.opacity = 1 - 0.8 * xr; K.faceM.depthWrite = K.crownM.depthWrite = xr < 0.5;
  K.damper.visible = !!ex.damper; K.hotM.emissiveIntensity = ex.hot ?? 0.9; K.hotRods.forEach((r) => (r.material = ex.hotOn ? K.hotM : K.braceM));
  K.lab.visible = m === 'lab'; K.tower.position.set(0, ex.drop ?? 0, 0); U.uBend.value = ex.bend ?? 0; U.uOff.value.set(0, 0);
  K.legs.forEach((g) => (g.material = ex.legsHot ? K.legHot || (K.legHot = mat(0xff8a3d, { emissive: 0x7a2c00, emissiveIntensity: 0.7 })) : K.legM));
  K.dust.reset(); K.dust.update(-99); K.sparks.hide(); K.rain.visible = !!ex.rain; L._splashes = [];
}
function rain(L, t, wind = 0.5) {
  const cp = L.camera.position, f = new THREE.Vector3(); L.camera.getWorldDirection(f); const c = cp.clone().addScaledVector(f, 22); const o = new THREE.Object3D();
  for (let i = 0; i < 900; i++) {
    const x = (hash(i, 1) - 0.5) * 60, z = (hash(i, 2) - 0.5) * 60, y0 = hash(i, 3) * 50, fall = ((y0 - t * 38) % 50 + 50) % 50 - 25;
    o.position.set(c.x + x + wind * fall * 0.4, c.y + fall, c.z + z); o.rotation.set(0, 0, -wind * 0.35); o.updateMatrix(); K.rain.setMatrixAt(i, o.matrix);
  }
  K.rain.instanceMatrix.needsUpdate = true;
}
function cam(L, E, T, fov = 50) { L.look(E, T, fov); }

// ---------- 2D helpers ----------
function pop(L, s, x, y, t0, t, col = '#ffd23f', size = 72, dur = 0.8) { const u = t - t0; if (u < 0 || u > dur) return; const k = 1 + 0.45 * (1 - ease(u / 0.14)); L.text(s, x, y, size * k, col, 1 - seg(u, dur - 0.2, dur)); }
function title(L, a = 1) { L.text('Why does this skyscraper', 540, 250, 74, '#ffffff', a); L.text('STAND ON STILTS?', 540, 372, 112, COL.accent, a); }
function panel(L, x, y, w, h, a, col = 'rgba(10,18,28,0.86)') { if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, 24); c.fill(); c.restore(); }
function lightning(L, t0, t, x = 300, seed = 1) {   // jagged bolt in the sky + a soft wash, 0.35 s
  const u = t - t0; if (u < 0 || u > 0.35) return; const c = L.ctx, a = u < 0.06 ? 1 : 1 - (u - 0.06) / 0.29; c.save();
  c.globalAlpha = 0.22 * a; c.fillStyle = '#dfe8ff'; c.fillRect(0, 0, 1080, 1920);
  c.globalAlpha = a; c.strokeStyle = '#f4f7ff'; c.lineWidth = 7; c.shadowColor = '#9fc0ff'; c.shadowBlur = 30; c.beginPath(); let px = x, py = 0; c.moveTo(px, py);
  for (let i = 0; i < 9; i++) { px += (hash(seed, i) - 0.5) * 110; py += 70 + 40 * hash(i, seed); c.lineTo(px, py); } c.stroke(); c.restore();
}
// magnifier on one bolted joint. o: { snap: [t per bolt], tear: 0..1, weld: 0..1 (bolts -> weld bead), plate: 0..1 (cover plate welded on), t }
function joint(L, cx, cy, r, a, o = {}) {
  if (a <= 0) return; const c = L.ctx, t = o.t ?? 0; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(10,18,28,0.9)'; c.beginPath(); c.arc(cx, cy, r + 14, 0, 7); c.fill(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  c.fillStyle = '#26323e'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  const tear = o.tear || 0, s = r / 170;
  // two steel members: a diagonal brace coming down into a joint on a vertical mast
  c.save(); c.translate(cx, cy); c.scale(s, s);
  c.fillStyle = '#6d7884'; c.fillRect(-46, -200, 92, 400);                                  // mast
  c.save(); c.translate(30 * tear, -22 * tear); c.rotate(-0.75 + 0.05 * tear);
  c.fillStyle = '#8a96a3'; c.fillRect(-40, -260, 80, 250); c.restore();                     // brace
  c.fillStyle = '#9aa6b2'; c.beginPath(); c.moveTo(-70, -120); c.lineTo(110, -170); c.lineTo(110, 40); c.lineTo(-70, 90); c.closePath(); c.fill();   // gusset
  const bolts = [[-30, -70], [20, -84], [70, -98], [-30, 0], [20, -14], [70, -28], [-30, 60], [20, 46]];
  const weld = o.weld ?? 0;
  bolts.forEach(([x, y], i) => {
    const ts = o.snap ? o.snap[i] : undefined; let bx = x, by = y, rot = 0, al = 1 - weld;
    if (ts !== undefined && t > ts) { const u = t - ts; bx += (60 + 40 * hash(i, 1)) * u * 6 * (i % 2 ? 1 : -0.6); by += -260 * u * 3 + 900 * u * u * 3; rot = u * 20; al *= clamp(1 - u * 1.4); if (u < 0.15) { c.strokeStyle = '#ffe08a'; c.lineWidth = 6; for (let k = 0; k < 6; k++) { const an = k * 1.05; c.beginPath(); c.moveTo(x + Math.cos(an) * 20, y + Math.sin(an) * 20); c.lineTo(x + Math.cos(an) * 46, y + Math.sin(an) * 46); c.stroke(); } } }
    if (al <= 0) { c.fillStyle = '#1c242c'; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); return; }
    c.save(); c.globalAlpha = a * al; c.translate(bx, by); c.rotate(rot); c.fillStyle = '#3d4650'; c.beginPath(); for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; c.lineTo(Math.cos(an) * 19, Math.sin(an) * 19); } c.closePath(); c.fill();
    c.fillStyle = '#58626d'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.restore();
  });
  if (weld > 0) { c.strokeStyle = '#ffb347'; c.lineWidth = 12; c.setLineDash([10, 6]); c.beginPath(); c.moveTo(-70, -120); c.lineTo(-70 + 180 * weld, -120 - 50 * weld); c.stroke(); c.beginPath(); c.moveTo(-70, 90); c.lineTo(-70 + 180 * weld, 90 - 50 * weld); c.stroke(); c.setLineDash([]); }
  const pl = o.plate ?? 0;
  if (pl > 0) {   // a thick cover plate slides on and is welded round its edge (glowing bead runs round)
    c.save(); c.globalAlpha = a * seg(pl, 0, 0.25); c.fillStyle = '#b3bec9'; c.beginPath(); c.roundRect(-62, -140 + 40 * (1 - seg(pl, 0, 0.25)), 168, 220, 10); c.fill();
    c.strokeStyle = '#ff9a3c'; c.lineWidth = 10; c.shadowColor = '#ffb347'; c.shadowBlur = 20; const per = seg(pl, 0.25, 1);
    c.beginPath(); const pts = [[-62, -140], [106, -140], [106, 80], [-62, 80], [-62, -140]]; let left = per * 4;
    c.moveTo(pts[0][0], pts[0][1]); for (let k = 0; k < 4 && left > 0; k++) { const q = Math.min(1, left); c.lineTo(lerp(pts[k][0], pts[k + 1][0], q), lerp(pts[k][1], pts[k + 1][1], q)); left -= 1; } c.stroke();
    if (per > 0 && per < 1) { const k = Math.floor(per * 4), q = per * 4 - k, x = lerp(pts[k][0], pts[k + 1][0], q), y = lerp(pts[k][1], pts[k + 1][1], q); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(x, y, 16 + 6 * Math.sin(t * 60), 0, 7); c.fill();
      c.strokeStyle = '#ffd27a'; c.lineWidth = 4; for (let j = 0; j < 8; j++) { const an = hash(j, Math.floor(t * 20)) * 6.28, d = 30 + 50 * hash(j, 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * d, y + Math.sin(an) * d); c.stroke(); } }
    c.restore();
  }
  c.restore(); c.restore();
  c.save(); c.globalAlpha = a; c.strokeStyle = o.ring || '#ffffff'; c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, r + 6, 0, 7); c.stroke(); c.restore();
}
function leader(L, from, p, a, col = '#ffffff') { if (!p || a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 5; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(p[0], p[1]); c.stroke(); c.setLineDash([]); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], 12, 0, 7); c.fill(); c.restore(); }
// plan view of the tower: square + 4 mid-side legs + church in one corner; wind arrows at angle ang (0 = face-on, PI/4 = corner-on)
function plan(L, cx, cy, s, a, ang = null, church = true, label = '') {
  if (a <= 0) return; const c = L.ctx; panel(L, cx - s - 50, cy - s - 50, 2 * s + 100, 2 * s + 100 + (label ? 60 : 0), a);
  c.save(); c.globalAlpha = a; c.strokeStyle = '#eaf2ff'; c.lineWidth = 6; c.strokeRect(cx - s * 0.62, cy - s * 0.62, s * 1.24, s * 1.24);
  if (church) { c.fillStyle = '#9b8f84'; c.fillRect(cx - s * 0.6, cy + s * 0.08, s * 0.52, s * 0.52); }
  c.fillStyle = COL.accent; for (const [x, y] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) { c.beginPath(); c.roundRect(cx + x * s - 13, cy + y * s - 13, 26, 26, 5); c.fill(); }
  c.restore();
  if (church) L.text('CHURCH', cx - s * 0.34, cy + s * 0.4, 24, '#ffffff', a, 'center', 'JetBrains Mono', 5);
  if (ang !== null) for (let k = -1; k <= 1; k++) { const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx; const x2 = cx - dx * s * 0.72 + px * k * s * 0.4, y2 = cy - dy * s * 0.72 + py * k * s * 0.4; L.arrow(x2 - dx * s * 0.6, y2 - dy * s * 0.6, x2, y2, '#6fd3ff', a, 9); }
  if (label) L.text(label, cx, cy + s + 50, 34, '#ffffff', a, 'center', 'JetBrains Mono', 6);
}
function mark(L, x, y, ok, a, s = 1) {
  if (a <= 0) return; const c = L.ctx; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineWidth = 16;
  c.fillStyle = ok ? '#1f9e57' : '#d33b2c'; c.beginPath(); c.arc(0, 0, 56, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.beginPath();
  if (ok) { c.moveTo(-24, 2); c.lineTo(-6, 22); c.lineTo(26, -18); } else { c.moveTo(-20, -20); c.lineTo(20, 20); c.moveTo(20, -20); c.lineTo(-20, 20); }
  c.stroke(); c.restore();
}
// load dots flowing down the braces of the two camera-facing faces into the legs
function flow(L, t, a) {
  if (a <= 0) return; const c = L.ctx, th = (TOP - LEG) / TIERS, inset = HW - 0.6; c.save(); c.globalAlpha = a; c.fillStyle = '#ffe36b';
  for (const f of [2]) { const an = (f * Math.PI) / 2, n = v3(Math.cos(an), 0, Math.sin(an)), s = v3(-Math.sin(an), 0, Math.cos(an));
    const P = (u, y) => n.clone().multiplyScalar(inset).addScaledVector(s, u * inset).setY(y);
    for (let k = 0; k < TIERS; k++) for (const sg of [-1, 1]) for (let j = 0; j < 3; j++) {
      const u = ((t * 0.9 + j / 3 + k * 0.13) % 1), y1 = TOP - k * th, p = P(sg * (1 - u), y1 - th * u); const q = L.project(bent(p)); if (q) { c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.fill(); } }
  }
  c.restore();
}
function lean(L, tc) {   // hook bend (metres at the top): already bending at frame 0, sways, then leans further in s1
  return 10 + 3 * Math.sin(tc * 2.4);
}

// ---------- scenes ----------
export const SCENES = {
  h(L, t, T) {   // storm, low camera at the stilts: the tower is bending and a bolted joint is shearing (SNAP!) at frame 0
    mode(L, 'storm', { rain: true, bend: lean(L, t) }); rain(L, t, 0.7);
    const jp = v3(-HW + 0.5, 150, 0); K.sparks.update(t, () => ({ p: bent(jp), fwd: v3(1, 0, 0), side: v3(0, 0, 1) }), (tb) => (tb > -0.2 && tb < 2.4 ? 0.5 : 0), { life: 0.5, speed: 3, size: 3 });
    const u = seg(t, 0, T); cam(L, v3(lerp(-152, -144, u), lerp(9, 11, u), lerp(178, 170, u)), v3(0, 78, 0), 62);
    return (L) => {
      lightning(L, -0.12, t, 250, 3); lightning(L, 1.75, t, 820, 5); title(L);
      const jq = L.project(bent(jp)); leader(L, [760, 930], jq, 1, '#ffd23f');
      joint(L, 780, 930, 170, 1, { t, snap: [-0.05, 0.55, 1.1, 1.6, 9, 9, 9, 9], ring: '#ffd23f' });
      pop(L, 'SNAP!', 780, 1170, -0.1, t, '#ffd23f', 110, 0.75); pop(L, 'PING!', 760, 1170, 1.1, t, '#ffd23f', 90, 0.7);
    };
  },
  s1(L, t, T) {   // pull back: corner-on hurricane, more bolts go, the joint tears, the whole tower leans
    const tc = L.T.h + t, lp = L.P('s1', 3, 0), b = lean(L, tc) + 22 * seg(t, lp - 0.6, T);
    mode(L, 'storm', { rain: true, bend: b }); rain(L, t, 0.8);
    const jp = v3(-HW + 0.5, 150, 0); K.sparks.update(t, () => ({ p: bent(jp), fwd: v3(1, 0, 0), side: v3(0, 0, 1) }), (tb) => (tb < L.P('s1', 2, 1) ? 0.5 : 0), { life: 0.5, speed: 3, size: 3 });
    const u = seg(t, 0, T); cam(L, v3(lerp(-144, -250, u), lerp(11, 70, u), lerp(170, 280, u)), v3(lerp(0, 20, u), lerp(78, 125, u), 0), lerp(62, 52, u));
    return (L) => {
      lightning(L, 0.15, t, 700, 7); lightning(L, lp + 0.2, t, 300, 9);
      const wa = seg(t, 0.1, 0.5) * (1 - seg(t, 2.6, 3.0)); for (let k = 0; k < 3; k++) { const y = 700 + k * 130, x = 110 + ((t * 420 + k * 160) % 260); L.arrow(x, y, x + 230, y + 70, '#6fd3ff', wa, 10); }
      L.tag('HURRICANE · CORNER-ON', 540, 330, 48, '#6fd3ff', wa);
      const ja = 1 - seg(t, L.P('s1', 2, 1), L.P('s1', 2, 1) + 0.3); const jq = L.project(bent(jp)); leader(L, [780, 930], jq, ja, '#ffd23f');
      joint(L, 780, 930, 170, ja, { t, snap: [-9, -9, -9, -9, L.P('s1', 1, 0.1), L.P('s1', 1, 0.55), L.P('s1', 2, 0.05), L.P('s1', 2, 0.2)], tear: seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.8)), ring: '#ffd23f' });
      L.tag('BOLTS SNAP', 540, 330, 54, '#ffd23f', seg(t, L.P('s1', 1, 0), L.P('s1', 1, 0.2)) * (1 - seg(t, L.P('s1', 2, 0) - 0.1, L.P('s1', 2, 0))));
      L.tag('JOINTS TEAR', 540, 330, 54, '#ff5a4a', seg(t, L.P('s1', 2, 0), L.P('s1', 2, 0.2)) * (1 - seg(t, lp - 0.1, lp)));
      pop(L, 'CRACK!', 720, 1180, L.P('s1', 2, 0.05), t, '#ff5a4a', 96, 0.7);
      // lean arrow at the top
      const top = L.project(bent(v3(0, TOP + 20, 0))), top0 = L.project(v3(0, TOP + 20, 0)); const la = seg(t, lp, lp + 0.4);
      if (top && top0 && la > 0) { L.arrow(top0[0], top0[1] - 40, top[0] + 30, top[1] - 40, '#ff5a4a', la, 12); }
      L.tag('59 STOREYS', 540, 330, 54, '#ff5a4a', la);
    };
  },
  s2(L, t, T) {   // rewind: the tower snaps back upright; 1978; its own engineer's sums
    const rw = 1 - ease(clamp(t / 1.1)); mode(L, 'storm', { rain: rw > 0.05, bend: 29 * rw }); if (rw > 0.05) rain(L, -t * 3, 0.8);
    const u = seg(t, 0, T); cam(L, v3(lerp(-250, -230, u), lerp(70, 60, u), lerp(280, 250, u)), v3(20, 125, 0), 52);
    return (L) => {
      if (rw > 0.02) { const c = L.ctx; c.save(); c.globalAlpha = 0.25 * rw; c.fillStyle = '#9fc0ff'; for (let y = (t * 900) % 24; y < 1920; y += 24) c.fillRect(0, y, 1080, 3); c.restore(); L.tag('◀◀ REWIND', 540, 330, 56, '#ffffff', rw); }
      L.stamp('1978', 540, 520, '#ffd23f', seg(t, L.P('s2', 0, 0.3), L.P('s2', 0, 0.6)), 120, -0.08);
      L.tag("ITS OWN ENGINEER'S SUMS", 540, 700, 44, '#ffffff', seg(t, L.P('s2', 1, 0), L.P('s2', 1, 0.2)));
      L.tag('COULD REALLY HAPPEN', 540, 790, 52, '#ff5a4a', seg(t, L.P('s2', 1, 0.6), L.P('s2', 1, 0.8)));
    };
  },
  s3(L, t, T) {   // day: the church on the corner; the tower steps down over it on four mid-side legs
    const p2 = L.P('s3', 2, 0), p3 = L.P('s3', 3, 0), p4 = L.P('s3', 4, 0);
    const drop = t < S3DROP ? 400 : 400 * (1 - Math.pow(clamp((t - S3DROP) / (S3LAND - S3DROP)), 2));
    const shown = t < p2 - 0.1 ? 0 : drop;        // first beat shows the finished stilts, then the empty corner, then the drop
    mode(L, 'day', { drop: shown, legsHot: t > p4 }); if (t > S3LAND - 0.05) { K.dust.emit(v3(-20, 0, 20), S3LAND, S3LAND + 0.3, 30, 4); K.dust.emit(v3(20, 0, -20), S3LAND, S3LAND + 0.3, 30, 4); K.dust.emit(v3(-20, 0, -20), S3LAND, S3LAND + 0.3, 30, 4); } K.dust.update(t);
    if (t < p2 - 0.1) { const u = seg(t, 0, p2); cam(L, v3(lerp(-58, -52, u), 3, lerp(72, 66, u)), v3(-4, 30, 4), 62); }
    else if (t < S3DROP + 0.15) { const u = seg(t, p2 - 0.1, S3DROP + 0.15); cam(L, v3(lerp(-62, -90, u), lerp(8, 16, u), lerp(70, 100, u)), v3(-12, lerp(14, 30, u), 12), 56); }
    else { const u = seg(t, S3DROP + 0.15, S3LAND + 1.2); cam(L, v3(lerp(-90, -112, u), lerp(16, 20, u), lerp(100, 132, u)), v3(0, lerp(30, 48, u), 0), lerp(56, 62, u)); }
    return (L) => {
      L.tag('THE STILTS', 540, 330, 54, COL.accent, seg(t, 0.6, 0.9) * (1 - seg(t, p2 - 0.3, p2 - 0.1)));
      const ch = L.project(v3(-15, 30, 15)); if (ch) { const a = seg(t, p2, p2 + 0.3) * (1 - seg(t, p4 - 0.3, p4)); L.tag('CHURCH', ch[0], ch[1] - 40, 46, '#ffffff', a); L.arrow(ch[0], ch[1] - 10, ch[0], ch[1] + 50, '#ffffff', a, 7); }
      L.tag("OWNED THE CORNER · WOULDN'T SELL", 540, 330, 40, '#ffffff', seg(t, p2 + 0.6, p2 + 0.9) * (1 - seg(t, p3 - 0.2, p3)));
      L.tag('STEP OVER IT', 540, 330, 52, COL.accent, seg(t, p3, p3 + 0.3) * (1 - seg(t, p4 - 0.2, p4)));
      if (t > p4) { const la = seg(t, p4, p4 + 0.3); for (const lg of [K.legs[1], K.legs[2]]) { const q = L.project(lg.position.clone().add(v3(0, 6, 0))); if (q && q[1] < 1390 && q[1] > 760) L.tag('LEG', q[0], q[1], 34, COL.accent, la); } }
      plan(L, 540, 640, 150, seg(t, p4 + 0.2, p4 + 0.6), null, true, 'LEGS: MIDDLE OF EACH SIDE');
    };
  },
  s4(L, t, T) {   // x-ray: stacked V braces carry everything down to the four legs
    const xr = seg(t, 0, 0.5); mode(L, 'day', { xray: xr, legsHot: true });
    const u = seg(t, 0, T); cam(L, v3(lerp(-165, -150, u), lerp(22, 28, u), lerp(190, 178, u)), v3(0, lerp(64, 72, u), 0), 62);
    return (L) => { flow(L, t, seg(t, 0.6, 1.0)); L.tag('V-SHAPED BRACES', 540, 330, 54, COL.accent, seg(t, 0.2, 0.5)); L.tag('WEIGHT → THE LEGS', 540, 1300, 44, '#ffe36b', seg(t, L.P('s4', 0, 0.55), L.P('s4', 0, 0.75))); };
  },
  s5(L, t, T) {   // the student's question: corner winds. +40% in some braces; bolts instead of welds; +160% at those joints
    const p1 = L.P('s5', 1, 0), p2 = L.P('s5', 2, 0), p3 = L.P('s5', 3, 0), p4 = L.P('s5', 4, 0), p5 = L.P('s5', 5, 0);
    const xr = seg(t, p1, p1 + 0.5); mode(L, 'day', { xray: xr, hotOn: t > p2, hot: 0.6 + 0.4 * Math.sin(t * 10) });
    const sway = t > p5 ? 1.5 * Math.sin(t * 9) * seg(t, p5, p5 + 0.3) : 0; U.uBend.value = sway;
    const u = seg(t, 0, T);
    if (t < p3) cam(L, v3(lerp(-190, -160, u * 2), lerp(70, 90, u * 2), lerp(210, 190, u * 2)), v3(0, 130, 0), 54);
    else { const w = seg(t, p3, T); cam(L, v3(lerp(-150, -95, w), lerp(95, 140, w), lerp(180, 115, w)), v3(-5, lerp(130, 150, w), 5), lerp(54, 48, w)); }
    return (L) => {
      // A: plan view, wind swings from face-on to corner-on
      const pa = seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.3, p2));
      plan(L, 540, 640, 160, pa, lerp(0, Math.PI / 4, seg(t, L.P('s5', 0, 0.45), L.P('s5', 0, 0.8))), false, t < L.P('s5', 0, 0.6) ? 'WIND: FACE-ON' : 'WIND: CORNER-ON');
      L.tag("A STUDENT'S QUESTION", 540, 330, 48, '#ffffff', seg(t, 0.2, 0.5) * (1 - seg(t, p1 - 0.2, p1)));
      L.tag('THE ENGINEER CHECKS', 540, 330, 48, '#ffffff', seg(t, p1, p1 + 0.3) * (1 - seg(t, p2 - 0.1, p2)));
      // B: gauge +40%
      const g1 = seg(t, p2, p2 + 0.3) * (1 - seg(t, p3 - 0.2, p3)); L.gauge(lerp(0.42, 0.59, seg(t, p2 + 0.2, p2 + 1.2)), g1, 'FORCE IN SOME BRACES', 0.82, 560);
      pop(L, '+40%', 540, 740, p2 + 1.1, t, '#ffd23f', 110, 1.0);
      // C: welds -> cheaper bolts
      const jc = seg(t, p3, p3 + 0.3) * (1 - seg(t, T - 0.3, T)), wv = 1 - seg(t, L.P('s5', 3, 0.35), L.P('s5', 3, 0.7));
      joint(L, 540, 840, 210, jc, { t, weld: wv, ring: wv > 0.5 ? '#5fe08a' : '#ffd23f' });
      L.tag(wv > 0.5 ? 'DESIGNED: WELDED' : 'BUILT: BOLTED (CHEAPER)', 540, 560, 46, wv > 0.5 ? '#5fe08a' : '#ffd23f', jc * (t < p4 ? 1 : 0));
      // D: +160%
      const g2 = seg(t, p4, p4 + 0.3); L.gauge(lerp(0.42, 1.0, seg(t, p5 - 0.2, p5 + 0.6)), g2, 'FORCE AT THOSE JOINTS', 0.82, 470);
      if (t > p5 + 0.5) { const bl = 0.6 + 0.4 * Math.sin(t * 14); L.text('+160%', 540, 1200, 150, '#ffd23f', (0.75 + 0.25 * bl) * seg(t, p5 + 0.3, p5 + 0.5), 'center', 'Space Grotesk', 16); }
    };
  },
  s6(L, t, T) {   // dusk storm: the power goes, the damper stops; a storm that strong ~1 in 16 years
    const p1 = L.P('s6', 1, 0), off = seg(t, L.P('s6', 0, 0.15), L.P('s6', 0, 0.45));
    mode(L, 'dusk', { rain: true, lit: 1 - off, xray: 0.75 * seg(t, L.P('s6', 0, 0.5), L.P('s6', 0, 0.7)), damper: true, bend: 3 * Math.sin(t * 2.2) }); rain(L, t, 0.6);
    const u = seg(t, 0, T); cam(L, v3(lerp(-150, -190, u), lerp(250, 270, u), lerp(170, 215, u)), v3(0, 240, 0), 50);
    return (L) => {
      L.tag('POWER CUT', 540, 330, 54, '#ff5a4a', seg(t, L.P('s6', 0, 0.2), L.P('s6', 0, 0.35)) * (1 - seg(t, p1 - 0.1, p1)));
      const dq = L.project(bent(v3(0, TOP + 8, -6))); const da = seg(t, L.P('s6', 0, 0.6), L.P('s6', 0, 0.8)) * (1 - seg(t, p1 + 0.4, p1 + 0.7));
      if (dq) { L.tag('SWAY DAMPER', dq[0], dq[1] - 110, 40, '#ffffff', da); L.tag('OFF', dq[0], dq[1] - 50, 44, '#ff5a4a', da); }
      const ca = seg(t, p1, p1 + 0.3); panel(L, 110, 470, 860, 300, ca);
      for (let i = 0; i < 16; i++) { const x = 160 + (i % 8) * 100, y = 510 + Math.floor(i / 8) * 110, on = seg(t, p1 + 0.1 + i * 0.12, p1 + 0.2 + i * 0.12); const last = i === 15;
        const c = L.ctx; c.save(); c.globalAlpha = ca * (0.3 + 0.7 * on); c.fillStyle = last && on > 0.5 ? '#ff5a4a' : '#3d5872'; c.beginPath(); c.roundRect(x, y, 80, 80, 12); c.fill(); c.restore();
        L.text(last && on > 0.5 ? 'STORM' : String(i + 1), x + 40, y + 52, last ? 22 : 32, '#ffffff', ca * on, 'center', 'JetBrains Mono', 0); }
      L.stamp('ABOUT 1 IN 16 YEARS', 540, 860, '#ffd23f', seg(t, L.P('s6', 1, 0.75), L.P('s6', 1, 0.95)), 64, -0.05);
    };
  },
  s7(L, t, T) {   // night, in secret: welders at the joints every night; plates welded over 200 joints
    mode(L, 'night', { xray: 0.8 }); const p3 = L.P('s7', 3, 0);
    const J = K.joints; K.sparks.update(t, (tb, i) => { const j = J[(((Math.floor(tb * 2.5) * 7 + (i % 3) * 11) % J.length) + J.length) % J.length]; return { p: j.clone(), fwd: v3(1, 0, 0), side: v3(0, 0, 1) }; }, () => 0.9, { life: 0.45, speed: 2.5, size: 3 });
    const u = seg(t, 0, T); cam(L, v3(lerp(-150, -120, u), lerp(130, 160, u), lerp(170, 140, u)), v3(0, lerp(140, 160, u), 0), 52);
    return (L) => {
      const c = L.ctx; c.save(); c.fillStyle = '#f4f1e2'; c.shadowColor = '#f4f1e2'; c.shadowBlur = 40; c.beginPath(); c.arc(880, 560, 44, 0, 7); c.fill(); c.restore();
      L.tag('IN SECRET', 540, 330, 54, '#ffffff', seg(t, L.P('s7', 1, 0), L.P('s7', 1, 0.3)) * (1 - seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.1))));
      L.tag('EVERY NIGHT', 540, 330, 54, '#ffd23f', seg(t, L.P('s7', 2, 0), L.P('s7', 2, 0.2)) * (1 - seg(t, p3, p3 + 0.1)));
      const ja = seg(t, p3, p3 + 0.3); joint(L, 540, 820, 200, ja, { t, plate: seg(t, p3 + 0.2, T - 0.4), ring: '#ffd23f' });
      L.tag('2-INCH STEEL PLATE', 540, 330, 50, '#ffd23f', ja);
      const n = Math.round(200 * seg(t, p3 + 0.3, T - 0.3)); L.tag(`${n} / 200 JOINTS`, 540, 1130, 50, '#ffffff', ja);
    };
  },
  s8(L, t, T) {   // schematic map: Hurricane Ella heads for New York, turns out to sea; then the secret until 1995
    const p1 = L.P('s8', 1, 0), p2 = L.P('s8', 2, 0), p3 = L.P('s8', 3, 0);
    if (t < p3 - 0.1) { mode(L, 'storm', { lit: 1 }); cam(L, v3(-400, 500, 500), v3(0, 100, 0), 50); }
    else { mode(L, 'day'); const u = seg(t, p3 - 0.1, T); cam(L, v3(lerp(-200, -230, u), lerp(80, 90, u), lerp(230, 260, u)), v3(0, 130, 0), 52); }
    return (L) => {
      const ma = seg(t, 0, 0.3) * (1 - seg(t, p3 - 0.3, p3 - 0.1)); if (ma > 0) {
        const c = L.ctx, X = (lo) => 120 + (lo + 82) / 22 * 840, Y = (la) => 1330 - (la - 25) / 21 * 900;
        c.save(); c.globalAlpha = ma; c.fillStyle = '#16324a'; c.beginPath(); c.roundRect(70, 330, 940, 1060, 26); c.fill(); c.clip();
        const coast = [[-80.4, 25], [-80.1, 27], [-81.2, 30.4], [-80.9, 32], [-79, 33.6], [-77.9, 34], [-76.5, 34.7], [-75.5, 35.3], [-76, 36.9], [-75.4, 38.1], [-74.9, 38.9], [-74.2, 39.6], [-74, 40.5], [-73.4, 40.7], [-72, 41], [-70.6, 41.6], [-70.2, 42.1], [-70.8, 42.6], [-70.6, 43.2], [-69, 44], [-67, 44.8], [-66.5, 46.5]];
        c.fillStyle = '#4e6b4c'; c.beginPath(); c.moveTo(0, Y(25)); coast.forEach(([lo, la]) => c.lineTo(X(lo), Y(la))); c.lineTo(0, Y(46.5)); c.closePath(); c.fill();
        c.strokeStyle = '#a8c8a4'; c.lineWidth = 4; c.beginPath(); coast.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.stroke();
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(X(-74), Y(40.7), 14, 0, 7); c.fill(); c.restore();
        L.text('NEW YORK', X(-74) - 20, Y(40.7) - 30, 36, '#ffd23f', ma, 'right', 'JetBrains Mono', 6);
        // track: north towards New York, then curving out to sea
        const tr = [[-73.5, 30.5], [-74.6, 33.2], [-74.4, 35.6], [-73.6, 37.4], [-71.6, 39.2], [-68.5, 40.8], [-64.5, 42.6], [-61, 44.5]];
        const prog = lerp(0, 0.45, seg(t, 0.2, p2 - 0.1)) + 0.55 * seg(t, p2, p3 - 0.5); const nseg = tr.length - 1, f = prog * nseg, k = Math.min(nseg - 1, Math.floor(f)), q = f - k;
        const cx = X(lerp(tr[k][0], tr[k + 1][0], q)), cy = Y(lerp(tr[k][1], tr[k + 1][1], q));
        c.save(); c.globalAlpha = ma; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([16, 12]); c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= k; i++) (i ? c.lineTo(X(tr[i][0]), Y(tr[i][1])) : c.moveTo(X(tr[i][0]), Y(tr[i][1]))); c.lineTo(cx, cy); c.stroke(); c.setLineDash([]);
        c.translate(cx, cy); c.rotate(-t * 5); c.strokeStyle = '#ff5a4a'; c.lineWidth = 12; for (let a = 0; a < 2; a++) { c.beginPath(); for (let i = 0; i < 30; i++) { const an = a * Math.PI + i * 0.18, r = 8 + i * 2.4; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.stroke(); } c.restore();
        L.tag('HURRICANE ELLA', cx + 40 > 760 ? cx - 140 : cx + 150, cy + 100, 36, '#ff5a4a', ma * seg(t, p1, p1 + 0.3));
        L.tag('SEPTEMBER 1978', 540, 420, 44, '#ffffff', ma);
        L.tag('OUT TO SEA', 760, 600, 48, '#5fe08a', ma * seg(t, p2 + 0.6, p2 + 0.9));
      }
      L.stamp('SECRET UNTIL 1995', 540, 640, '#ffd23f', seg(t, p3 + 0.2, p3 + 0.5), 72, -0.06);
    };
  },
  s9(L, t, T) {   // the twist: a later government study of a similar tower in wind-tunnel data
    mode(L, 'lab'); const p2 = L.P('s9', 2, 0), p3 = L.P('s9', 3, 0);
    K.model.rotation.y = lerp(0, Math.PI / 4, seg(t, p2 + 0.5, p3)); const u = seg(t, 0, T);
    cam(L, v3(LAB.x + lerp(-30, -26, u), lerp(16, 20, u), LAB.z + lerp(34, 30, u)), v3(LAB.x, 13, LAB.z), 50);
    return (L) => {
      const c = L.ctx, m = L.project(v3(LAB.x, 14, LAB.z)); if (m) { c.save(); c.strokeStyle = 'rgba(111,211,255,0.7)'; c.lineWidth = 5;
        for (let k = 0; k < 9; k++) { const y0 = 560 + k * 95; c.beginPath(); for (let x = 60; x < 1020; x += 12) { const d = (y0 - m[1]) / 140, bump = Math.exp(-Math.pow((x - m[0]) / 140, 2)) * 70 * Math.sign(d || 1) * Math.exp(-d * d * 0.4); const ph = ((x - t * 260) % 80 + 80) % 80 < 50; ph ? c.lineTo(x, y0 + bump) : c.moveTo(x, y0 + bump); } c.stroke(); } c.restore(); }
      L.tag('THE TWIST', 540, 330, 56, '#ffd23f', seg(t, 0.1, 0.4) * (1 - seg(t, p2 - 0.2, p2)));
      L.tag('LATER STUDY · A SIMILAR TOWER', 540, 330, 42, '#ffffff', seg(t, p2, p2 + 0.3));
      const ba = seg(t, p3, p3 + 0.3); panel(L, 150, 420, 780, 330, ba);
      L.text('LOAD ON THE TOWER', 540, 480, 34, '#ffffff', ba, 'center', 'JetBrains Mono', 0);
      const g = seg(t, p3 + 0.2, p3 + 1.2); c.save(); c.globalAlpha = ba; c.fillStyle = '#6fd3ff'; c.fillRect(380, 700 - 180 * g, 120, 180 * g); c.fillStyle = '#ffd23f'; c.fillRect(580, 700 - 130 * g, 120, 130 * g); c.restore();
      L.text('FACE-ON', 440, 735, 28, '#6fd3ff', ba, 'center', 'JetBrains Mono', 0); L.text('CORNER-ON', 640, 735, 28, '#ffd23f', ba, 'center', 'JetBrains Mono', 0);
    };
  },
  s10(L, t, T) {   // golden hour: crane up from the church to the crown; logo slam
    mode(L, 'gold'); const u = seg(t, 0, T - 0.6);
    cam(L, v3(lerp(-62, -210, u), lerp(5, 120, u), lerp(74, 240, u)), v3(lerp(-10, 0, u), lerp(22, 160, u), lerp(10, 0, u)), lerp(60, 54, u));
    return (L) => {
      L.tag('STILTS → CHURCH', 540, 330, 50, COL.accent, seg(t, 0.1, 0.4) * (1 - seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.2))));
      L.tag('PLATES → STORM', 540, 410, 50, '#ffd23f', seg(t, L.P('s10', 1, 0), L.P('s10', 1, 0.3)) * (1 - seg(t, L.P('s10', 2, 0), L.P('s10', 2, 0.2))));
      L.logoSlam(L.P('s10', 2, 0.5), t, 540, 700, 470);
    };
  },
  s11(L, t, T) {   // end card: the whole tower with a height bracket "? FT"; guess; NEXT
    mode(L, 'gold'); const u = seg(t, 0, T); cam(L, v3(lerp(-300, -320, u), lerp(130, 140, u), lerp(360, 380, u)), v3(0, 150, 0), 50);
    const p4 = L.P('s11', 4, 0);
    return (L) => {
      const a = seg(t, 0.1, 0.4) * (1 - seg(t, p4 - 0.2, p4)); const b0 = L.project(v3(40, 0, 40)), b1 = L.project(v3(40, TOP + CROWN, 40));
      if (b0 && b1) { const x = Math.max(b0[0], b1[0]) + 70; L.arrow(x, (b0[1] + b1[1]) / 2, x, b1[1], '#ffd23f', a, 8); L.arrow(x, (b0[1] + b1[1]) / 2, x, b0[1], '#ffd23f', a, 8);
        const bb = seg(t, L.P('s11', 1, 0), L.P('s11', 1, 0.3)) * (1 - seg(t, p4 - 0.2, p4)); const pulse = 1 + 0.05 * Math.sin(t * 7);
        if (bb > 0) { const c = L.ctx; c.save(); c.globalAlpha = bb; c.translate(Math.min(x + 40, 860), (b0[1] + b1[1]) / 2); c.scale(pulse, pulse); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-120, -70, 240, 140, 30); c.fill(); c.restore();
          L.text('? FT', Math.min(x + 40, 860), (b0[1] + b1[1]) / 2 + 34, 84, '#10161e', bb, 'center', 'Space Grotesk', 0); } }
      panel(L, 140, 240, 800, 200, a); L.text('HOW TALL IS IT,', 540, 320, 56, '#ffffff', a); L.text('IN FEET?', 540, 400, 56, '#ffd23f', a);
      L.tag('COMMENT YOUR GUESS ↓', 540, 1300, 44, '#ffd23f', seg(t, L.P('s11', 3, 0), L.P('s11', 3, 0.3)) * (1 - seg(t, p4 - 0.2, p4)));
      L.tag('NEXT: WHY DO GRAIN SILOS', 540, 330, 44, COL.accent, seg(t, p4 + 0.1, p4 + 0.4)); L.tag('EXPLODE?', 540, 405, 52, COL.accent, seg(t, p4 + 0.3, p4 + 0.6));
    };
  },
};
