// (ep16) Frame a ship-on-a-reef shot by numbers: node engine/lowpoly/shipframe.mjs '[heading, RX, RZ, [E], [T], fov, [person feet], gashLocalX]'
// prints screen x/y of bow, stern, accommodation block, gash and the person (head = feet + 1.64 m). Off-frame: <0 or >1080 / >1920.
import * as THREE from './node_modules/three/build/three.module.js';
const [h, RX, RZ, E, T, fov, P, gx = -10] = JSON.parse(process.argv[2]);
const c = new THREE.PerspectiveCamera(fov, 1080/1920, 0.1, 5000); c.position.set(...E); c.lookAt(new THREE.Vector3(...T)); c.updateMatrixWorld(); c.updateProjectionMatrix();
const rot = (l) => l.clone().applyAxisAngle(new THREE.Vector3(0,1,0), h);
const rest = new THREE.Vector3(RX,0,RZ).sub(rot(new THREE.Vector3(gx,-1,-18.2))); rest.y=0;
const pr = (n,p) => { const q = p.clone().project(c); console.log(n, Math.round((q.x+1)/2*1080), Math.round((1-q.y)/2*1920)); };
pr('bow', rest.clone().add(rot(new THREE.Vector3(110,7,0)))); pr('stern', rest.clone().add(rot(new THREE.Vector3(-110,7,0)))); pr('block', rest.clone().add(rot(new THREE.Vector3(-96,37,0))));
pr('gash', new THREE.Vector3(RX,0,RZ)); pr('herFeet', new THREE.Vector3(...P)); pr('herHead', new THREE.Vector3(P[0],P[1]+1.64,P[2]));
console.log('rest', rest.toArray().map(Math.round));
