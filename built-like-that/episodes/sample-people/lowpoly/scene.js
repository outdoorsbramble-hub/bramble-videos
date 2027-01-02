// sample-people: turnaround sheet for the people kit (engine/beat/rider.js). Never post. b00 lineup, b01 faces, b02 three-quarter close, b03 walking/reacting.
import { THREE, v3, clamp, seg, ease, lerp } from '/engine/lowpoly/lib.js';
import { Rider, act } from '/engine/beat/rider.js';
export const CONFIG = { order: ['b00', 'b01', 'b02', 'b03', 'b04'], lead: 0, tail: 0, extra: {}, music: null, sfx: () => [] };
export const SRC = [];
let P = [], LL;
const LOOKS = [
  { style: 0, skin: 0xe8b894, top: 0x2f6fb8, bot: 0x3a3a3a, hair: 0x6b4426, short: true },
  { style: 1, skin: 0xf2c9a8, top: 0xd94a3a, bot: 0x2b3a55, hair: 0xc9a25e, short: false },
  { style: 2, skin: 0x7a4b30, top: 0xf2b633, bot: 0x6a4fb0, hair: 0x111111, short: false },
  { style: 3, skin: 0xd9a07a, top: 0x6a4fb0, bot: 0x4a4f58, hair: 0xdddddd, short: false },
  { style: 4, skin: 0xa86f4c, top: 0x3f9b6c, bot: 0x1f2a3a, hair: 0x2a1c14, short: true },
];
export function setup(L) {
  LL = L; L.caption = () => {}; L.brand = () => {}; L.sky('#cfd8e6', '#eef1f5', 40, 120); L.camera.near = 0.01; L.camera.updateProjectionMatrix();
  L.scene.add(new THREE.HemisphereLight(0xf4f0ea, 0x8a8070, 1.2));
  const k = new THREE.DirectionalLight(0xfff2e0, 2.0); k.position.set(2, 4, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -4, right: 4, top: 4, bottom: -1 }); L.scene.add(k);
  const r = new THREE.DirectionalLight(0xbfd4ff, 0.8); r.position.set(-3, 3, -4); L.scene.add(r);
  const f = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; L.scene.add(f);
  P = LOOKS.map((o, i) => { const p = new Rider(L.scene, 5100 + i * 17, o); p.r.position.set((i - 2) * 0.62, 0, 0); return p; });
}
function pose(T, mode) { P.forEach((p, i) => { p.r.rotation.set(0, mode === 'turn' ? (i - 2) * 0.35 : 0, 0);
  if (mode === 'walk') { p.r.rotation.y = i % 2 ? 0.6 : -0.6; act(p, { t: T + i, walk: T * 6 + i, react: i === 2 ? seg(T, 1.0, 1.3) : 0, smile: 0.4 }); }
  else act(p, { t: T + i, smile: i % 2 ? 0.5 : 0, fear: i === 3 ? 0.7 : 0, look: 0 }); }); }
export const SCENES = {
  b00: (L, t) => { pose(t, 'stand'); L.look(v3(0, 1.0, 5.6), v3(0, 0.95, 0), 38); },
  b01: (L, t) => { pose(t, 'stand'); const x = (Math.min(4, Math.floor(t * 5 / 3)) - 2) * 0.62; L.look(v3(x + 0.12, 1.62, 1.1), v3(x, 1.6, 0), 28); },
  b02: (L, t) => { pose(t, 'turn'); L.look(v3(0.5, 1.6, 0.9), v3(0.0, 1.57, 0), 34); },
  b04: (L, t) => { P.forEach((p, i) => { p.r.rotation.set(0, 0, 0); act(p, { t: t + i, react: i === 1 ? 0.9 : 0, fear: i === 1 ? 1 : 0, smile: i === 3 ? 0.9 : 0 }); }); L.look(v3(0.1, 1.55, 2.6), v3(0, 1.45, 0), 34); },
  b03: (L, t) => { pose(t, 'walk'); L.look(v3(0, 1.1, 4.2), v3(0, 0.95, 0), 40); },
};
