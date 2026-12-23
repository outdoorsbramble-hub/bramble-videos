// (ep15) Frame shots by numbers before rendering stills: where do points land on the 1080x1920 frame?
//   node engine/lowpoly/proj.mjs '[[Ex,Ey,Ez],[Tx,Ty,Tz],fov,[x,y,z],[x,y,z],...]'   -> one line per point: [x,y,z] screenX screenY
// Matches lib.js look(): PerspectiveCamera(fov, 1080/1920) at E looking at T, up +y. Off-frame values (<0, >1080, >1920) mean the point is out of shot.
import * as THREE from './node_modules/three/build/three.module.js';
const [E, T, fov, ...pts] = JSON.parse(process.argv[2]);
const c = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 5000); c.position.set(...E); c.lookAt(new THREE.Vector3(...T)); c.updateMatrixWorld(); c.updateProjectionMatrix();
for (const p of pts) { const q = new THREE.Vector3(...p).project(c); console.log(JSON.stringify(p), Math.round((q.x + 1) / 2 * 1080), Math.round((1 - q.y) / 2 * 1920)); }
