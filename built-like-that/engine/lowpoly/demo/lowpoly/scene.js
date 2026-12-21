// Character check harness (2026-12-21): `node render.js engine/lowpoly/demo/lowpoly stills a:0.4 a:1.2 b:0.5 ...`
// a = line-up of six different people (walking / idle / reactions) in a neutral studio; b = close-up of two faces. Not an episode.
import { THREE, v3 } from '/engine/lowpoly/lib.js';
import { Person, personSpec } from '/engine/lowpoly/person.js';
export const CONFIG = { order: ['a', 'b', 'c'], lead: 0, tail: 0, hot: [] };
export const SRC = [];
let P = [];
export function setup(L) {
  L.sky('#9fc3e6', '#eef1f3', 40, 200); L.lights(v3(-0.4, 0.9, 0.7), 8);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), L.mat(0xd9dcd6)); fl.receiveShadow = true; L.scene.add(fl);
  const seeds = [11, 23, 37, 41, 58, 64];
  P = seeds.map((s, i) => new Person(L.scene, { spec: personSpec(s), mug: i === 2 }));
}
const RX = ['walk', 'idle', 'idle', 'jumpBack', 'thumbsUp', 'walk'];
export const SCENES = {
  a(L, t) {
    P.forEach((p, i) => { const x = (i - 2.5) * 0.85; const w = RX[i] === 'walk';
      p.update(t, { pos: v3(x, 0, w ? -0.6 + 1.2 * t / 4 : 0), yaw: 0, walk: w ? p.phaseFor(1.2 * t / 4 * 4) : 0, walkAmt: w ? 1 : 0, expr: ['calm', 'happy', 'calm', 'shock', 'happy', 'worried'][i],
        react: RX[i] === 'jumpBack' ? { kind: 'jumpBack', u: (t % 2) / 1.2 } : RX[i] === 'thumbsUp' ? { kind: 'thumbsUp', u: t } : null }); });
    L.look(v3(0, 1.6, 9.5), v3(0, 0.95, 0), 50);
  },
  c(L, t) {   // side view of one person walking past (gait check)
    P.forEach((p, i) => p.update(t, { pos: v3(i === 0 ? 0 : 50 + i, 0, i === 0 ? -1.2 + 0.6 * t : 0), yaw: 0, walk: P[0].phaseFor(0.6 * t * 2.2), walkAmt: 1 }));
    L.look(v3(4.2, 1.1, 0), v3(0, 0.95, 0), 40);
  },
  b(L, t) {
    P.forEach((p, i) => p.update(t, { pos: v3((i - 2.5) * 0.85, 0, 0), expr: i === 1 ? 'shock' : 'happy', react: i === 1 ? { kind: 'flinch', u: 1 } : null }));
    L.look(v3(-0.4, 1.62, 1.25), v3(-0.4, 1.52, 0), 40);
  },
};
