import { THREE, v3, clamp, seg, ease, lerp, COL } from '/engine/lowpoly/lib.js';
import { Dust, Sparks } from '/engine/lowpoly/world.js';


import { loadBeat, caps, huge, shade, flash, Fig } from '/engine/beat/beat.js';
const VO = await loadBeat('/episodes/sample-beat/voice/vo.json'), BAR = VO.bar, KEYS = VO.keys;
export const CONFIG = { order: KEYS, lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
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

function setupBase(L) {
  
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
  const lit = ex.lit ?? (day ? 0 : 1); K.cityMat.emissiveIntensity = 0.9 * lit; K.faceM.emissiveIntensity = (m === 'night' ? 2.3 : 1.2) * lit;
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


// ---------- beat text: words land on 16th/8th notes; {r:..}/{y:..}/{g:..}/{o:..} colours; '|' = new line ----------
function words() {}
function src(L, s, t) { L.tag(s, 540, 1580, 26, '#c9d6e3', seg(t, 0.1, 0.3), 'rgba(8,12,18,0.6)'); }
// camera: move from A to B across the shot, with a small punch-in that settles on the first beat
function shot(L, t, E0, E1, A0, A1, f0, f1) { const u = clamp(t / BAR), k = 1 - Math.pow(1 - u, 1.6), pu = 5 * Math.pow(1 - clamp(t / 0.22), 2); cam(L, v3(...E0).lerp(v3(...E1), k), v3(...A0).lerp(v3(...A1), k), lerp(f0, f1, k) - pu); }
function map(L, t0, t, turn) {   // t0: progress window; schematic hurricane track
  const c = L.ctx, X = (lo) => 70 + (lo + 82) / 22 * 940, Y = (la) => 1240 - (la - 25) / 21 * 1000;
  c.fillStyle = '#12304a'; c.fillRect(0, 0, 1080, 1920); c.strokeStyle = 'rgba(111,211,255,0.10)'; c.lineWidth = 3; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(0, i * 100); c.lineTo(1080, i * 100); c.moveTo(i * 100, 0); c.lineTo(i * 100, 1920); c.stroke(); }
  const coast = [[-80.4, 25], [-80.1, 27], [-81.2, 30.4], [-80.9, 32], [-79, 33.6], [-77.9, 34], [-76.5, 34.7], [-75.5, 35.3], [-76, 36.9], [-75.4, 38.1], [-74.9, 38.9], [-74.2, 39.6], [-74, 40.5], [-73.4, 40.7], [-72, 41], [-70.6, 41.6], [-70.2, 42.1], [-70.8, 42.6], [-70.6, 43.2], [-69, 44], [-67, 44.8], [-66.5, 47]];
  c.fillStyle = '#4e6b4c'; c.beginPath(); c.moveTo(-20, 1240); coast.forEach(([lo, la]) => c.lineTo(X(lo), Y(la))); c.lineTo(X(-66.5), -20); c.lineTo(-20, -20); c.closePath(); c.fill(); c.strokeStyle = '#a8c8a4'; c.lineWidth = 6; c.beginPath(); coast.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.stroke();
  const nx = X(-74), ny = Y(40.7), pr = (t % 0.45) / 0.45; c.strokeStyle = `rgba(255,210,63,${1 - pr})`; c.lineWidth = 6; c.beginPath(); c.arc(nx, ny, 20 + 60 * pr, 0, 7); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(nx, ny, 18, 0, 7); c.fill();
  L.text('NEW YORK', nx - 30, ny - 34, 44, '#ffd23f', 1, 'right', 'JetBrains Mono', 8);
  const tr = [[-73.2, 28.5], [-73.9, 31.0], [-74.0, 33.2], [-73.0, 35.2], [-70.4, 37.0], [-67.2, 38.8], [-63.5, 40.8], [-58, 43]], fr = clamp(t0) * 7, k = Math.min(6, Math.floor(fr)), q = fr - k, cx = X(lerp(tr[k][0], tr[k + 1][0], q)), cy = Y(lerp(tr[k][1], tr[k + 1][1], q));
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.setLineDash([18, 14]); c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= k; i++) c.lineTo(X(tr[i][0]), Y(tr[i][1])); c.lineTo(cx, cy); c.stroke(); c.setLineDash([]);
  if (!turn) { const dx = nx - cx, dy = ny - cy, d = Math.hypot(dx, dy); L.arrow(cx + dx / d * 110, cy + dy / d * 110, cx + dx / d * Math.max(130, d - 50), cy + dy / d * Math.max(130, d - 50), '#ff4b3a', 0.55 + 0.45 * Math.sin(t * 14), 10); }
  c.translate(cx, cy); c.rotate(-t * 5); c.fillStyle = 'rgba(255,75,58,0.25)'; c.beginPath(); c.arc(0, 0, 100, 0, 7); c.fill(); c.strokeStyle = '#ff4b3a'; c.lineWidth = 16; c.lineCap = 'round'; for (let a = 0; a < 2; a++) { c.beginPath(); for (let i = 0; i < 30; i++) { const an = a * Math.PI + i * 0.18, r = 8 + i * 3; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.stroke(); } c.restore();
}
const weldJ = (tb, i) => { const J = K.joints; const j = J[(((Math.floor(tb * 2.5) * 7 + (i % 3) * 11) % J.length) + J.length) % J.length]; return { p: j.clone(), fwd: v3(1, 0, 0), side: v3(0, 0, 1) }; };
const calc = (L, t) => { const c = L.ctx; c.save(); c.translate(540, 660); c.rotate(-0.04); c.fillStyle = '#f3ecd8'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.fillRect(-330, -330, 660, 640); c.shadowBlur = 0; c.strokeStyle = '#b9c7d6'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-300, -260 + i * 66); c.lineTo(300, -260 + i * 66); c.stroke(); }
  c.fillStyle = '#26364a'; c.textAlign = 'left'; c.font = '700 44px "JetBrains Mono"'; ['WIND, FACE-ON', 'WIND, CORNER-ON', 'BRACE FORCE', 'JOINT FORCE'].forEach((s, i) => { if (t > i * 0.225) c.fillText(s, -290, -200 + i * 130); });
  c.strokeStyle = '#1f9e57'; c.lineWidth = 12; c.lineCap = 'round'; if (t > 0.45) { c.beginPath(); c.moveTo(220, -218); c.lineTo(240, -194); c.lineTo(285, -245); c.stroke(); } c.strokeStyle = '#d33b2c'; [1, 2, 3].forEach((i) => { if (t > 0.45 + i * 0.225) { const y = -218 + i * 130; c.beginPath(); c.moveTo(225, y - 24); c.lineTo(280, y + 24); c.moveTo(280, y - 24); c.lineTo(225, y + 24); c.stroke(); } }); c.restore(); };

const S = [];
// ===== quiet opening: the whole story in one breath =====
S[0] = (L, t) => { mode(L, 'night'); shot(L, t + 0.22, [-215, 60, 262], [-205, 58, 250], [0, 122, 0], [0, 122, 0], 54, 53); return () => { shade(L); words(L, 'In y:1978, an engineer|feared his skyscraper', t, { step: 0.16, y: 1270, t0: -0.17 }); }; };
S[1] = (L, t) => { const b = 34 * Math.pow(clamp((t - 0.1) / 1.6), 1.5); mode(L, 'storm', { rain: true, bend: b }); rain(L, t, 0.7); shot(L, t + 0.22, [-205, 40, 250], [-190, 26, 232], [6, 125, 0], [14, 120, 0], 56, 60); return () => { lightning(L, 0.42, t, 250, 3); shade(L); words(L, 'could', t, { y: 1165 });  }; };
S[2] = (L, t) => { mode(L, 'night'); shot(L, t + 0.22, [-62, 150, 74], [-54, 156, 64], [0, 160, 0], [0, 164, 0], 50, 46); return () => { shade(L); words(L, 'The people inside', t, { step: 0.15, y: 1270 }); words(L, "r:weren't r:told.", t, { step: 0.225, y: 1420, size: 124, t0: 0.675 }); if (t > 1.7) { L.ctx.fillStyle = '#05080d'; L.ctx.fillRect(0, 0, 1080, 1920); } }; };
// ===== the hit =====
S[3] = (L, t) => { mode(L, 'day'); shot(L, t, [-330, 160, 400], [-265, 105, 315], [0, 135, 0], [0, 130, 0], 52, 50); return () => { shade(L); flash(L, t, 0.9); huge(L, '1977', 400, 330, CO.y, t); words(L, 'New York City', t, { t0: 0.45, y: 1300, size: 124 }); src(L, 'CITICORP CENTER · 59 STOREYS', t); }; };
S[4] = (L, t) => { mode(L, 'day', { legsHot: true }); shot(L, t, [-74, 3, 92], [-56, 4, 70], [-4, 34, 4], [-2, 30, 2], 64, 60); return () => { shade(L); words(L, 'It stood on o:stilts.', t, { size: 124 }); }; };
S[5] = (L, t) => { mode(L, 'day', { drop: 500 }); shot(L, t, [-64, 10, 74], [-50, 12, 60], [-14, 14, 14], [-15, 14, 15], 50, 46); return () => { shade(L); words(L, 'A y:church owned|the corner.', t); }; };
S[6] = (L, t) => { const d = 0.9, dr = 420 * (1 - Math.pow(clamp(t / d), 2.2)); mode(L, 'day', { drop: dr, legsHot: t > d }); for (const [x, z] of [[-20, 20], [20, -20], [-20, -20], [20, 20]]) K.dust.emit(v3(x, 0, z), d, d + 0.3, 26, 4); K.dust.update(t); const sh = t > d ? 2.2 * Math.exp(-(t - d) * 7) * Math.sin(t * 70) : 0; shot(L, t, [-104, 16, 122], [-118, 20, 138], [0, 44, 0], [0, 54 + sh, 0], 62, 64); return () => { shade(L); words(L, 'So they built|o:over it.', t, { step: 0.225 }); }; };
S[7] = (L, t) => { mode(L, 'day', { xray: seg(t, 0, 0.3), legsHot: true }); shot(L, t, [-190, 40, 215], [-140, 60, 165], [0, 95, 0], [0, 105, 0], 58, 58); return () => { flow(L, t, seg(t, 0.2, 0.5)); shade(L); words(L, 'Hidden o:braces|held it up.', t); }; };
S[8] = (L, t) => { mode(L, 'day'); shot(L, t, [-170, 330, 200], [-120, 380, 140], [0, 200, 0], [0, 200, 0], 50, 48); return () => { plan(L, 540, 560, 240, 1, lerp(0, Math.PI / 4, seg(t, 0.9, 1.35)), false); shade(L); words(L, 'Then a student asked|about y:corner_winds.', t); }; };
S[9] = (L, t) => { mode(L, 'dusk'); shot(L, t, [-230, 120, 260], [-215, 118, 240], [0, 130, 0], [0, 130, 0], 48, 46); return () => { L.ctx.fillStyle = 'rgba(8,14,24,.55)'; L.ctx.fillRect(0, 0, 1080, 1920); calc(L, t); shade(L); words(L, 'The engineer|y:checked y:again.', t); }; };
S[10] = (L, t) => { mode(L, 'dusk', { xray: 1, hotOn: true, hot: 0.7 + 0.5 * Math.exp(-((t % 0.45) / 0.1)) }); shot(L, t, [-150, 120, 175], [-105, 140, 125], [0, 135, 0], [0, 145, 0], 52, 50); return () => { shade(L); huge(L, '+40%', 480, 300, CO.y, t); words(L, 'force in some y:braces.', t, { t0: 0.225 }); src(L, 'SOURCES: Wikipedia · Engineers Ireland', t); }; };
S[11] = (L, t) => { mode(L, 'dusk', { xray: 0.9 }); shot(L, t, [-95, 150, 110], [-85, 152, 98], [0, 150, 0], [0, 150, 0], 48, 46); const wv = 1 - seg(t, 0.8, 1.0); return () => { L.ctx.fillStyle = 'rgba(8,14,24,.45)'; L.ctx.fillRect(0, 0, 1080, 1920); joint(L, 540, 640, 380, 1, { t, weld: wv, ring: wv > 0.5 ? CO.g : CO.y }); shade(L); words(L, 'And g:welds had become|cheaper y:bolts.', t); }; };
S[12] = (L, t) => { mode(L, 'storm', { xray: 1, hotOn: true, hot: 1.2, bend: 1.6 * Math.sin(t * 14) }); shot(L, t, [-90, 130, 105], [-62, 150, 72], [0, 140, 0], [0, 152, 0], 52, 50); return () => { shade(L); huge(L, '+160%', 480, 300, CO.r, t); words(L, 'force at r:those r:joints.', t, { t0: 0.225 }); src(L, 'SOURCES: Wikipedia · Engineers Ireland', t); }; };
S[13] = (L, t) => { const off = t > 0.45 ? 1 : 0; mode(L, 'dusk', { rain: true, lit: 1 - off, bend: 2 * Math.sin(t * 5) }); rain(L, t, 0.6); shot(L, t, [-240, 150, 280], [-215, 145, 250], [0, 140, 0], [0, 140, 0], 52, 50); return () => { lightning(L, 0.40, t, 800, 5); shade(L); words(L, 'If a storm also|cut the r:power...', t); }; };
S[14] = (L, t) => { mode(L, 'storm', { rain: true, bend: 6 + 20 * seg(t, 0.3, 1.8), lit: 0 }); rain(L, t, 0.8); shot(L, t, [-150, 10, 180], [-175, 30, 205], [0, 90, 0], [8, 110, 0], 60, 60); return () => { joint(L, 540, 560, 300, 1, { t, snap: [0, 0.45, 0.9, 1.125, 0.225, 1.35, 0.675, 1.5], tear: seg(t, 0.9, 1.8), ring: CO.y }); shade(L); words(L, 'the joints could r:tear.', t); }; };
S[15] = (L, t) => { mode(L, 'storm', { rain: true, lit: 0, bend: 24 + 2 * Math.sin(t * 4) }); rain(L, t, 0.8); shot(L, t, [-290, 130, 330], [-270, 125, 305], [6, 130, 0], [6, 130, 0], 52, 50); return () => { const c = L.ctx; c.fillStyle = 'rgba(8,14,24,.35)'; c.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 16; i++) { const on = t > 0.04 * i, x = 150 + (i % 4) * 200, y = 290 + Math.floor(i / 4) * 200; if (!on) continue; const hot = i === 10 && t > 0.9; c.fillStyle = hot ? CO.r : 'rgba(61,88,114,.92)'; const q = hot ? 10 * Math.exp(-((t - 0.9) / 0.12)) + 4 : 0; c.beginPath(); c.roundRect(x - q, y - q, 176 + 2 * q, 176 + 2 * q, 22); c.fill(); L.text(hot ? 'STORM' : 'YEAR ' + (i + 1), x + 88, y + 102, hot ? 48 : 34, '#ffffff', hot ? 1 : 0.6, 'center', 'JetBrains Mono', 0); } shade(L); words(L, 'His odds: r:1_in_16,|every year.', t); src(L, "LEMESSURIER'S 1978 ESTIMATE", t); }; };
S[16] = (L, t) => { mode(L, 'night'); shot(L, t, [-240, 20, 290], [-215, 24, 262], [0, 118, 0], [0, 120, 0], 54, 52); return () => { shade(L); words(L, 'So they fixed it|in y:secret.', t, { size: 116 }); }; };
S[17] = (L, t) => { mode(L, 'night', { xray: 0.8 }); K.sparks.update(t + 3, weldJ, () => 0.9, { life: 0.45, speed: 2.5, size: 3.4 }); shot(L, t, [-120, 120, 140], [-92, 140, 108], [0, 140, 0], [0, 150, 0], 54, 52); return () => { shade(L); words(L, 'Welders worked|y:every y:night.', t, { size: 116 }); }; };
S[18] = (L, t) => { mode(L, 'night', { xray: 0.8 }); K.sparks.update(t + 5, weldJ, () => 0.9, { life: 0.45, speed: 2.5, size: 3.4 }); shot(L, t, [-88, 150, 100], [-80, 152, 90], [0, 150, 0], [0, 150, 0], 50, 48); return () => { joint(L, 540, 600, 340, 1, { t, plate: seg(t, 0, 1.6), ring: CO.y }); shade(L); words(L, `Steel plates on|y:${Math.round(200 * clamp(t / 1.35))} joints.`, t, { size: 116 }); src(L, 'SOURCES: PBS · Engineers Ireland', t); }; };
// ===== it goes quiet =====
S[19] = (L, t) => { mode(L, 'gold'); shot(L, t + 0.22, [-120, 8, 150], [-112, 9, 140], [0, 62, 0], [0, 66, 0], 60, 58); return () => { shade(L); words(L, 'Every morning, office|workers came y:back.', t, { step: 0.16 }); }; };
S[20] = (L, t) => { mode(L, 'storm'); cam(L, v3(-400, 500, 500), v3(0, 100, 0), 50); return () => { map(L, lerp(0.02, 0.2, t / BAR), t, false); shade(L, 0.8); words(L, 'Then a r:hurricane', t, { step: 0.225, size: 124 }); src(L, 'HURRICANE ELLA · SEPTEMBER 1978', t); }; };
S[21] = (L, t) => { mode(L, 'storm'); cam(L, v3(-400, 500, 500), v3(0, 100, 0), 50); return () => { map(L, lerp(0.2, 0.38, t / BAR), t + BAR, false); shade(L, 0.8); words(L, 'headed for r:New_York.', t, { step: 0.225, size: 116 }); src(L, 'HURRICANE ELLA · SEPTEMBER 1978', t); }; };
S[22] = (L, t) => { mode(L, 'storm', { rain: true, xray: 0.85, hotOn: true, bend: 1.5 * Math.sin(t * 6) }); rain(L, t, 0.8); shot(L, t + 0.22, [-175, 90, 205], [-140, 110, 165], [0, 125, 0], [0, 130, 0], 54, 50); return () => { lightning(L, 0.9, t, 780, 8); shade(L); words(L, 'The repairs were only', t, { step: 0.16, y: 1250 });  if (t > 1.7) { L.ctx.fillStyle = '#05080d'; L.ctx.fillRect(0, 0, 1080, 1920); } }; };
// ===== second hit =====
S[23] = (L, t) => { mode(L, 'storm'); cam(L, v3(-400, 500, 500), v3(0, 100, 0), 50); return () => { map(L, 0.38 + 0.57 * ease(t / 1.5), t, true); flash(L, t, 0.9); shade(L, 0.8);  src(L, 'SOURCES: Wikipedia · NIST', t); }; };
S[24] = (L, t) => { mode(L, 'gold'); shot(L, t, [-300, 60, 350], [-255, 80, 300], [0, 125, 0], [0, 130, 0], 52, 50); return () => { shade(L); words(L, 'Out to sea.|g:Missed g:the g:city.', t, { size: 116 }); }; };
S[25] = (L, t) => { mode(L, 'day', { xray: 1 - 0.95 * seg(t, 0.7, 1.4) }); shot(L, t, [-130, 130, 155], [-170, 115, 200], [0, 140, 0], [0, 135, 0], 50, 52); return () => { const c = L.ctx, n = K.joints.length; for (let i = 0; i < n; i += 2) if (t > (i / n) * 0.9) { const q = L.project(K.joints[i]); if (q) { c.fillStyle = CO.g; c.beginPath(); c.arc(q[0], q[1], 11, 0, 7); c.fill(); } } shade(L); words(L, 'They g:finished|the job.', t, { size: 116 }); }; };
S[26] = (L, t) => { mode(L, 'dusk'); shot(L, t, [-240, 70, 290], [-225, 80, 270], [0, 130, 0], [0, 130, 0], 50, 48); return () => { shade(L); huge(L, String(1978 + Math.round(17 * clamp(t / 1.35))), 440, 320, CO.y, t); words(L, 'The public had no idea|for y:17 y:years.', t, { size: 110 }); }; };
S[27] = (L, t) => { mode(L, 'day'); shot(L, t, [-230, 120, 260], [-220, 120, 250], [0, 130, 0], [0, 130, 0], 48, 46); return () => { const c = L.ctx; c.fillStyle = 'rgba(8,14,24,.55)'; c.fillRect(0, 0, 1080, 1920); const k = 1 - Math.pow(1 - clamp(t / 0.4), 3); c.save(); c.translate(540, 640); c.rotate(-0.05 + 3 * (1 - k)); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 50; c.fillStyle = '#f5f0e4'; c.fillRect(-350, -430, 700, 860); c.shadowBlur = 0; c.fillStyle = '#1c232b'; c.textAlign = 'center'; c.font = '64px Anton'; c.fillText('MAY 1995', 0, -340); c.fillRect(-310, -310, 620, 8); c.font = '96px Anton'; c.fillText('THE SECRET', 0, -190); c.fillText('IS OUT', 0, -75, 620); c.fillStyle = '#51606e'; c.fillRect(-60, -20, 120, 300); c.beginPath(); c.moveTo(-60, -20); c.lineTo(60, -20); c.lineTo(60, -50); c.closePath(); c.fill(); c.fillStyle = '#b9b1a0'; for (let i = 0; i < 9; i++) { c.fillRect(-310, 0 + i * 40, 220, 14); c.fillRect(90, 0 + i * 40, 220, 14); } c.restore(); shade(L); words(L, 'Until a y:magazine|told the story.', t); }; };
S[28] = (L, t) => { mode(L, 'lab'); K.model.rotation.y = lerp(0, Math.PI / 4, seg(t, 0.2, 1.4)); shot(L, t, [LAB.x - 30, 17, LAB.z + 34], [LAB.x - 24, 20, LAB.z + 28], [LAB.x, 12, LAB.z], [LAB.x, 12, LAB.z], 50, 48); return () => { const c = L.ctx; c.strokeStyle = 'rgba(111,211,255,.75)'; c.lineWidth = 6; for (let k = 0; k < 9; k++) { const y0 = 330 + k * 100; c.beginPath(); for (let x = 0; x < 1090; x += 12) { const d = (y0 - 700) / 160, b = Math.exp(-Math.pow((x - 540) / 170, 2)) * 90 * Math.sign(d || 1) * Math.exp(-d * d * 0.4); (((x - t * 420) % 90 + 90) % 90 < 58) ? c.lineTo(x, y0 + b) : c.moveTo(x, y0 + b); } c.stroke(); } shade(L); words(L, 'Decades later, new tests|c:questioned c:the c:danger.', t, { size: 98 }); src(L, 'NIST · J. STRUCTURAL ENGINEERING (2019)', t); }; };
S[29] = (L, t) => { mode(L, 'night'); shot(L, t, [-150, 215, 175], [-120, 235, 142], [0, 225, 0], [0, 235, 0], 50, 48); return () => { shade(L); words(L, 'But in y:1978,|nobody knew that.', t, { size: 110 }); }; };
S[30] = (L, t) => { mode(L, 'gold'); shot(L, t, [-60, 4, 76], [-90, 40, 112], [-6, 26, 8], [0, 80, 0], 60, 60); return () => { shade(L); words(L, 'The tower|g:still g:stands.', t, { size: 124 }); }; };
S[31] = (L, t) => { mode(L, 'gold', { legsHot: true }); shot(L, t, [-90, 40, 112], [-190, 120, 225], [0, 80, 0], [0, 140, 0], 60, 56); return () => { shade(L); words(L, 'On its o:stilts.', t, { size: 124 }); }; };
S[32] = (L, t) => { mode(L, 'gold'); shot(L, t, [-190, 120, 225], [-245, 135, 290], [0, 140, 0], [0, 142, 0], 56, 54); return () => { shade(L); words(L, 'Held by a y:secret.', t, { size: 116, step: 0.225 }); }; };
S[33] = (L, t) => { mode(L, 'gold'); cam(L, v3(-245 - 6 * t, 135, 290 + 7 * t), v3(0, 142, 0), 54); return () => { L.logoSlam(-0.16, t, 540, 700, 520); }; };
S[34] = (L, t) => { mode(L, 'gold'); const q = t + BAR; cam(L, v3(-245 - 6 * q, 135, 290 + 7 * q), v3(0, 142, 0), 54); return () => { L.logoSlam(-9, t, 540, 700, 520); shade(L, 0.5 + 0.0 * t); words(L, 'Would you have|y:told y:them?', t, { size: 110 }); }; };

// ================= people (new, smooth toy figures; no close-ups of faces) =================
const sm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, metalness: 0.02, ...o });
const SK = [0xf1c9a8, 0xe0ab84, 0xc68a5e, 0x9a6442, 0x6d4430], HA = [0x2a1d16, 0x15120f, 0x6a4526, 0xb98a4a, 0x8a8a8a, 0x8f3f24], TP = [0xe8553d, 0x2f7fc1, 0xf2b633, 0x3f9b6c, 0xf3efe6, 0x7b56a8, 0x26425f, 0xe98aa0], BT = [0x26324a, 0x3a3f49, 0x6d5a45, 0x1f2530];
function cap(par, r, len, m, y = 0) { const g = new THREE.CapsuleGeometry(r, len, 6, 14); g.translate(0, -len / 2, 0); const o = new THREE.Mesh(g, m); o.position.y = y; o.castShadow = true; par.add(o); return o; }
let CR = null, OF = null;
const OFF = v3(-9000, 0, 0);
function buildPeople(L) {
  CR = { g: new THREE.Group(), f: [] }; L.scene.add(CR.g); for (let i = 0; i < 26; i++) CR.f.push(new Fig(CR.g, i * 7 + 2));
  CR.p = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.21), new THREE.MeshStandardMaterial({ color: 0xf4f1e8, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x333333 }), 160); CR.p.frustumCulled = false; L.scene.add(CR.p);
  // taxi + kerb
  CR.taxi = [0, 1, 2].map((k) => { const t = new THREE.Group(); const y = sm([0xf2b92c, 0xf2b92c, 0xb8402f][k], { roughness: 0.35 }), gl = sm(0x1d2a36, { roughness: 0.15 }), bk = sm(0x15161a); const bx = (w, h, d, m, x, yy, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 2, 2, 2), m); o.position.set(x, yy, z); o.castShadow = true; t.add(o); return o; }; bx(1.85, 0.55, 4.6, y, 0, 0.62, 0); bx(1.6, 0.52, 2.3, gl, 0, 1.14, -0.2); bx(1.62, 0.06, 2.1, y, 0, 1.42, -0.2); if (k < 2) bx(0.5, 0.16, 0.25, sm(0xffffff, { emissive: 0xffe9a8, emissiveIntensity: 0.8 }), 0, 1.53, -0.2); for (const [x, z] of [[0.85, 1.45], [-0.85, 1.45], [0.85, -1.45], [-0.85, -1.45]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), bk); w.rotation.z = Math.PI / 2; w.position.set(x, 0.34, z); t.add(w); } for (const x of [0.65, -0.65]) bx(0.32, 0.16, 0.05, sm(0xffffff, { emissive: 0xfff2c8, emissiveIntensity: 1.2 }), x, 0.68, 2.31); CR.g.add(t); return t; });
  // office: a room that can tilt
  OF = new THREE.Group(); OF.position.copy(OFF); L.scene.add(OF); const R = (OF.room = new THREE.Group()); OF.add(R); const bx = (w, h, d, c, x, y, z, par = R, o = {}) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sm(c, o)); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; par.add(e); return e; };
  bx(16, 0.2, 14, 0x6f7f8f, 0, -0.1, -2); bx(16, 0.2, 14, 0xe9e6dd, 0, 3.3, -2, R, { emissive: 0x6a675f, emissiveIntensity: 0.7 }); bx(0.2, 3.4, 14, 0xc9b79c, -8, 1.6, -2); bx(0.2, 3.4, 14, 0xc9b79c, 8, 1.6, -2);
  bx(16, 0.9, 0.2, 0xe9e4d8, 0, 0.45, -8); bx(16, 0.5, 0.2, 0xe9e4d8, 0, 3.0, -8); for (let i = 0; i <= 8; i++) bx(0.14, 2, 0.24, 0xe9e4d8, -8 + i * 2, 1.8, -8);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) bx(1.8, 0.06, 0.7, 0xffffff, -4.5 + i * 4.5, 3.18, -4.5 + k * 4, R, { emissive: 0xfff4d8, emissiveIntensity: 1.3 });
  const sk = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb4e6'); gr.addColorStop(1, '#f5e6c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 44; i++) { const x = hash(i, 1) * w, ww = 30 + 50 * hash(i, 2), hh = 90 + 230 * hash(i, 3); g.fillStyle = `hsl(210,14%,${48 + 24 * hash(i, 4)}%)`; g.fillRect(x, h - hh, ww, hh); g.fillStyle = 'rgba(40,55,75,.45)'; for (let y = h - hh + 8; y < h; y += 14) for (let xx = x + 5; xx < x + ww - 6; xx += 10) g.fillRect(xx, y, 5, 7); } });
  OF.sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: sk, fog: false })); OF.sky.position.set(0, 3, -22); OF.add(OF.sky);
  OF.desk = []; OF.ppl = []; const spots = [[-3.0, -5.4], [0.1, -6.0], [3.2, -5.2], [-1.25, -2.6], [1.45, -2.2]];
  spots.forEach(([x, z], i) => { const d = new THREE.Group(); d.position.set(x, 0, z); R.add(d); bx(1.7, 0.07, 0.8, 0xa9713f, 0, 0.74, 0, d); for (const q of [-0.78, 0.78]) bx(0.06, 0.72, 0.7, 0x6f4a2a, q, 0.37, 0, d); bx(0.46, 0.22, 0.36, 0x59606a, 0.1, 0.88, 0.05, d); bx(0.36, 0.24, 0.03, 0xf7f4ea, 0.1, 1.1, 0.16, d); bx(0.24, 0.05, 0.3, 0xf2efe6, -0.55, 0.8, 0, d); const l = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.17, 20, 1, true), sm(0x2f8f6a, { side: THREE.DoubleSide, emissive: 0x14402f })); l.position.set(0.65, 1.14, 0); d.add(l); bx(0.03, 0.36, 0.03, 0x333333, 0.65, 0.94, 0, d);
    const f = new Fig(R, i * 5 + 41); const ch = new THREE.Group(); R.add(ch); bx(0.46, 0.07, 0.46, 0x26313d, 0, 0.44, 0, ch); bx(0.44, 0.5, 0.06, 0x26313d, 0, 0.78, -0.25, ch); bx(0.06, 0.42, 0.06, 0x15181c, 0, 0.21, 0, ch); OF.desk.push({ d, x, z, ch }); OF.ppl.push(f); });
  OF.walk = [new Fig(R, 91), new Fig(R, 133)];
  OF.lt = new THREE.PointLight(0xfff0d0, 9, 30, 1.2); OF.lt.position.set(0, 1.9, 3.2); OF.add(OF.lt); OF.visible = false; CR.g.visible = CR.p.visible = false;
}
function hidePeople() { if (!CR) return; CR.g.visible = CR.p.visible = false; OF.visible = false; K.tower.rotation.set(0, 0, 0); L_near(0.5); }
let LL = null; const L_near = (n) => { if (LL.camera.near !== n) { LL.camera.near = n; LL.camera.updateProjectionMatrix(); } };
function papers(t, c, sx, sy, sz, wind = 3, seed = 0) { const o = new THREE.Object3D(); CR.p.visible = true; for (let i = 0; i < 160; i++) { const y = ((hash(i, 1 + seed) * sy - t * (1.6 + 1.6 * hash(i, 2))) % sy + sy) % sy, x = (((hash(i, 3) * sx + wind * t * (0.6 + hash(i, 6))) % sx) + sx) % sx - sx / 2, z = (hash(i, 4) - 0.5) * sz; o.position.set(c.x + x + 0.4 * Math.sin(t * 3 + i), c.y + y, c.z + z); o.rotation.set(t * 3 + i, t * 2.2 + i * 2, i); o.updateMatrix(); CR.p.setMatrixAt(i, o.matrix); } CR.p.instanceMatrix.needsUpdate = true; }
// topple the whole tower about its foot towards the camera side (-x, +z)
const TD = v3(-0.65, 0, 0.76).multiplyScalar(0.42).add(v3(-0.76, 0, -0.65).multiplyScalar(0.9)).normalize(), TAX = v3(0, 1, 0).cross(TD).normalize();
const TD2 = v3(-0.65, 0, 0.76).multiplyScalar(0.80).add(v3(-0.76, 0, -0.65).multiplyScalar(0.62)).normalize(), TAX2 = v3(0, 1, 0).cross(TD2).normalize();
function topple(a, two) { const D = two ? TD2 : TD; K.tower.quaternion.setFromAxisAngle(two ? TAX2 : TAX, a); U.uDir.value.set(D.x, D.z); }
// street: E = eye, crowd runs from the tower towards (and past) the camera
const ST = v3(-150, 0, 175), RD = v3(-0.65, 0, 0.76).normalize(), SIDE = v3(RD.z, 0, -RD.x);
function crowd(t, o = {}) { CR.g.visible = true; const v = 5.4; CR.f.forEach((f, i) => { const late = i % 5 === 0 && o.look; const lane = (hash(i, 11) - 0.5) * (i < 16 ? 6.4 : 24), d0 = -3.6 - (i < 16 ? i * 0.95 : 12 + (i - 16) * 2.4) , tt = late ? Math.max(0, t - o.look - hash(i, 9) * 0.3) : t; const s = d0 + (o.adv ?? 0) + v * (0.85 + 0.3 * hash(i, 12)) * tt; const p = ST.clone().addScaledVector(RD, s).addScaledVector(SIDE, lane + (Math.abs(lane) < 0.7 ? 1.3 * Math.sign(lane || 1) : 0)); f.r.position.copy(p); const run = !late || t > o.look; f.r.rotation.y = Math.atan2(RD.x, RD.z) + (run ? 0 : Math.PI); f.r.visible = s < -1.2; run ? f.pose('run', tt * 11 + i * 1.7, { back: i % 4 === 1 ? 0.9 : 0 }) : f.pose('look', 0, { u: 1 }); });
  CR.taxi.forEach((c, k) => { const s = [-13, -24, -19][k], l = [-4.6, 5.0, 8.5][k]; c.position.copy(ST).addScaledVector(RD, s).addScaledVector(SIDE, l); c.rotation.y = Math.atan2(RD.x, RD.z) + [0.35, -0.2, 1.2][k]; }); }
const fallSky = (L, dim) => { L.scene.background = K.bg.fall || (K.bg.fall = gradTex('#3d5270', '#b9a48c')); L.scene.fog.color.set(0x8d8a86); K.hemi.intensity = lerp(2.3, 1.1, dim); K.sun.intensity = lerp(2.2, 0.7, dim); K.sun.color.set(0xffe2c0); };
function office(L, t, tilt, slide) { OF.visible = true; L_near(0.05); OF.room.rotation.z = -tilt; K.hemi.intensity = 1.25; K.sun.intensity = 0.9;
  OF.desk.forEach((q, i) => { const s = slide * (0.7 + 0.5 * hash(i, 21)); const lim = 7 - (i % 3) * 0.9, x = Math.min(q.x + s * 5.2, lim); q.d.position.set(x, 0, q.z); q.d.rotation.y = 0.5 * slide * (hash(i, 22) - 0.5); q.ch.position.set(Math.min(q.x + s * 7, 7.4), 0, q.z - 0.72); q.ch.rotation.z = slide > 0.15 ? -1.2 * clamp((slide - 0.15) * 3) : 0; const f = OF.ppl[i]; if (slide <= 0) { f.r.position.set(q.x, 0, q.z - 0.7); f.r.rotation.set(0, 0, 0); f.pose('type', t + i); } else { f.r.position.set(Math.min(q.x + s * 6.3 + 0.3, 7.2), 0.02, q.z + 0.75); f.r.rotation.set(0, 0.2 - 0.4 * hash(i, 23), 0); f.pose('slide', t * 2.4 + i, { z: 0.35 + 0.5 * clamp(slide * 2) }); } });
  OF.walk.forEach((f, i) => { const s = slide > 0; f.r.visible = true; if (!s) { const x = i ? 3.4 - 0.9 * t : -4.6 + 1.0 * t; f.r.position.set(x, 0, i ? -3.6 : -0.6); f.r.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; f.pose('walk', t * 5.5 + i); } else { f.r.position.set(Math.min(-4 + i * 5 + slide * 7, 6.8), 0.02, i ? -3.6 : -0.7); f.r.rotation.y = 0.2; f.pose('slide', t * 2.6 + i * 2, { z: 0.8 }); } }); }

const H = [];
H[0] = (L, t) => {   // the street: the tower is already going over, people run
  mode(L, 'storm', { lit: 0, bend: 10 + 10 * t }); fallSky(L, 0.25 * t / BAR); L_near(0.1); topple(0.10 + 0.09 * t + 0.05 * t * t); crowd(t, { look: 0.55 }); papers(t, ST.clone().addScaledVector(RD, -14), 26, 12, 22);
  const sh = 0.05 * Math.sin(t * 43) * (0.3 + t); cam(L, ST.clone().add(v3(0, 1.25 + sh, 0)), v3(0, 47 + 3 * t, 0).addScaledVector(TD, 22), 84); };
H[1] = (L, t) => {   // inside: the floor tips and everything slides
  mode(L, 'day'); const u = t / BAR, k = 0.10 + 0.36 * Math.pow(u, 1.3); office(L, t, k, 0.06 + 0.95 * Math.pow(u, 1.5)); papers(t * 1.3, OFF.clone().add(v3(0, 0.1, -2.5)), 13, 3, 7, 5, 3);
  const sh = 0.03 * Math.sin(t * 47); cam(L, OFF.clone().add(v3(-0.1 + sh + 0.7 * u, 1.75, 2.3)), OFF.clone().add(v3(0.5 + 1.4 * u, 0.62 - 0.45 * u, -3)), 66); L.camera.rotateZ(-0.35 * k); };
H[2] = (L, t) => {   // back outside: it comes down over the crowd, cut to black before it lands (t 0.88), then the calm office
  if (t < 0.9) { const q = t + 0.2; mode(L, 'storm', { lit: 0, bend: 26 + 14 * q }); fallSky(L, clamp(0.3 + 0.7 * q)); L_near(0.1); topple(0.36 + 0.30 * q + 0.26 * q * q, true); crowd(q, { adv: 3 }); papers(t + 4, ST.clone().addScaledVector(RD, -14), 26, 12, 22);
    const sh = 0.12 * Math.sin(t * 50); cam(L, ST.clone().add(v3(sh, 0.95, 0)), v3(0, 52, 0).addScaledVector(TD2, 26), 92); return () => { const c = L.ctx, a = Math.pow(clamp((t - 0.25) / 0.6), 1.6); c.fillStyle = `rgba(4,6,10,${a * 0.75})`; c.fillRect(0, 0, 1080, 1920); if (t > 0.86) { c.fillStyle = '#04060a'; c.fillRect(0, 0, 1080, 1920); } }; }
  return calm(L, t - 0.9); };
function calm(L, t) { mode(L, 'day'); office(L, t + 1, 0, 0); cam(L, OFF.clone().add(v3(-0.4 + 0.12 * t, 1.7, 2.5 - 0.22 * t)), OFF.clone().add(v3(0.1, 0.62, -3)), 64); return null; }
H[3] = (L, t) => { calm(L, t + 0.9); return () => { if (t > 1.68) { L.ctx.fillStyle = '#04060a'; L.ctx.fillRect(0, 0, 1080, 1920); } }; };
// office workers walking in under the tower in the morning
const morning = (L, t) => { mode(L, 'gold'); L_near(0.1); CR.g.visible = true; CR.taxi.forEach((c, k) => { c.position.set([-52, -41, -70][k], 0, [48, 66, 40][k]); c.rotation.y = [0.6, 2.4, 0.9][k]; }); const E = v3(-58, 1.75, 70), D = v3(0.65, 0, -0.76).normalize(), Q = v3(-D.z, 0, D.x); CR.f.forEach((f, i) => { const s = 3.2 + i * 1.25 + 1.4 * t, l = (hash(i, 31) - 0.5) * (3 + i * 0.5); f.r.visible = true; f.r.position.copy(E).setY(0.02).addScaledVector(D, s).addScaledVector(Q, l); f.r.rotation.y = Math.atan2(D.x, D.z); f.pose('walk', t * 5.6 + i * 1.3); }); cam(L, E.clone().addScaledVector(D, 0.3 * t), v3(-6, 17, 6), 66); };

const setup0 = setupBase; export function setup(L) { setup0(L); LL = L; buildPeople(L); }
const SH = [H[0], H[1], H[2], H[3], ...S.slice(3)]; SH[20] = morning; for (let i = 35; i < KEYS.length; i++) SH[i] = (L, t) => calm(L, t + (i - 35) * BAR);
export const SCENES = Object.fromEntries(KEYS.map((k, i) => [k, (L, t, T) => { hidePeople(); const ov = SH[i](L, t, T); return () => { if (i < 4 || i === 20 || i >= 35) shade(L, i < 4 ? 0.35 : 0.5); if (ov) ov(L); caps(L, VO, i * BAR + t); }; }]));
