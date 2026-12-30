// ep36 Why do plane oxygen masks run out so fast? STORY STYLE #2 (cine kit). Experiment: SPLIT-SCREEN RACE — the cabin and the
// cockpit / the diving plane share the screen, with one ALTITUDE tracker racing down to a green 10,000 ft line.
// Timings come from voice/vo.json (bar 2.0 s, drop 8.0 s, quiet dip 40-46 s, second drop 46.0 s).
import {THREE,Hero,mat,glow,sky,lights,mesh,rbox,V,cl,ea,sg,mix,rnd,W,H} from '/engine/cine/cine.js';
const EP='/episodes/ep36-oxygen-masks';
const VO=await (await fetch(EP+'/voice/vo.json')).json(),BJ=await (await fetch(EP+'/voice/beat.json')).json();
export const DUR=VO.end;
const PARTS=[];{let k=0,b=-1;BJ.lines.forEach((l,i)=>{if(l.blk||i==0)b++;for(const p of l.cap.split('|')){const r=VO.lines[k++];let c='w',s=p.trim();const m=s.match(/^([rg]):(.*)$/);if(m){c=m[1];s=m[2]}PARTS.push({s,c,t0:b==0&&i==0?-1:r.t0,b,q:r.q})}})}
export default async function(K){
  const x=K.x,cam=(f=36)=>new THREE.PerspectiveCamera(f,.5625,.03,900),aim=(c,p,q)=>{c.position.set(...p);c.lookAt(...q)};
  const logo=new Image();logo.src='/brand/avatar_800.png';await logo.decode();const o3=new THREE.Object3D();
  // ---------------- materials ----------------
  const wallM=mat(0xe6e8ee,{rim:0x8fb8ff,k:.25,roughness:.8,side:THREE.DoubleSide}),binM=mat(0xf2f3f6,{rim:0x9fc4ff,k:.3,roughness:.6}),trimM=mat(0x2a2e3a,{rim:0x6a8aff,k:.25,roughness:.6}),
    seatM=mat(0x1f3f8a,{rim:0x7fb0ff,k:.4,roughness:.85}),seatD=mat(0x172c60,{rim:0x5a8aff,k:.3,roughness:.9}),headM=mat(0xe8e4da,{rim:0xffffff,k:.2}),
    carpet=mat(0x30323e,{rim:0x5a6aa0,k:.15,roughness:.95}),chrome=mat(0xb8bccc,{rim:0xffffff,k:.4,roughness:.25,metalness:.6}),
    yel=mat(0xffc21a,{rim:0xffe9a0,k:.5,roughness:.45}),tubeM=mat(0xe8f2ff,{rim:0xbfe0ff,k:.5,roughness:.3,transparent:true,opacity:.75}),
    bagM=new THREE.MeshStandardMaterial({color:0xdff3ff,roughness:.15,metalness:.1,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide}),
    yelF=mat(0xe8a812,{rim:0xffd870,k:.25,roughness:.55}),stripM=glow(0xdfeaff,1.4),winM=glow(0xffc27a,1.5),o2M=glow(0x5fd8ff,2.2),fireM=glow(0xff8a2a,2.6),hotM=mat(0x8a8f9c,{rim:0xff8a3a,k:.8,roughness:.35,metalness:.5,emissive:0xff4010,emissiveIntensity:0});
  // ================= CABIN =================
  const C={s:new THREE.Scene(),c:cam(40)};C.s.background=new THREE.Color(0x0b1020);C.L=lights(C.s,{key:0xf0f4ff,ki:1.25,pos:[-.4,2.3,2.6],rimL:0xffa848,rimR:0x58a8ff,ri:4,amb:0x7a88b8,ai:1.3});C.L.k.target.position.set(.6,1.1,-1.8);{const f=new THREE.PointLight(0xffe2c8,.55,4,1.2);f.position.set(.2,1.5,-.4);C.s.add(f)}
  const fus=mesh(new THREE.CylinderGeometry(1.95,1.95,16,48,1,true,Math.PI*.62,Math.PI*1.76),wallM,C.s,0,.85,-4);fus.rotation.x=Math.PI/2;fus.receiveShadow=true;fus.castShadow=false;
  mesh(new THREE.BoxGeometry(3.6,.06,16),carpet,C.s,0,-.03,-4);mesh(new THREE.BoxGeometry(.5,.012,16),mat(0x5a2a3a,{rim:0xff8a6a,k:.2,roughness:.95}),C.s,0,.005,-4,false);
  mesh(rbox(3.7,2.6,.12,.04),wallM,C.s,0,1.25,3.2);mesh(rbox(.9,1.9,.05,.03),trimM,C.s,0,.95,3.12);// front bulkhead + curtain
  const ceil=mesh(new THREE.BoxGeometry(.62,.04,16),binM,C.s,0,2.32,-4);
  for(const d of[-1,1]){const bin=mesh(rbox(.78,.42,16,.08),binM,C.s,d*1.36,2.12,-4);bin.rotation.z=d*.28;mesh(new THREE.BoxGeometry(.03,.02,16),stripM,C.s,d*.33,2.29,-4,false);
    for(let k=-1;k<10;k++){mesh(new THREE.BoxGeometry(.012,.3,.012),trimM,C.s,d*1.0,2.1,-k*.8+.4,false)}
    mesh(new THREE.BoxGeometry(.9,.03,16),mat(0xdfe2ea,{rim:0x9fc4ff,k:.2}),C.s,d*1.05,1.86,-4)}
  // windows (glowing sky) + light patches
  const wins=[];for(const d of[-1,1])for(let k=-1;k<10;k++){const g=new THREE.Group();g.position.set(d*1.82,1.18,-k*.8+.1);g.rotation.y=-d*Math.PI/2;C.s.add(g);const fr=mesh(new THREE.TorusGeometry(.17,.035,8,28),binM,g,0,0,0,false);fr.scale.set(.75,1.05,1);const p=mesh(new THREE.CircleGeometry(.165,24),winM,g,0,0,-.01,false);p.scale.set(.75,1.05,1);wins.push(p)}
  // seats: 3 + 3 per row, facing +z; rows at z = -k*0.8
  const SX=[-1.51,-1.03,-.55,.55,1.03,1.51],ROWS=10;
  const seatAt=(sx,z)=>{const g=new THREE.Group();g.position.set(sx,0,z);C.s.add(g);mesh(rbox(.46,.13,.47,.05),seatM,g,0,.44,0);const b=mesh(rbox(.47,.8,.12,.05),seatM,g,0,.88,-.27);b.rotation.x=-.14;mesh(rbox(.36,.22,.02,.02),headM,g,0,1.18,-.21);
    mesh(rbox(.42,.5,.03,.02),seatD,g,0,.82,-.34);mesh(rbox(.24,.16,.012,.01),glow(0x3a6aa8,.8),g,0,.98,-.355,false);for(const a of[-.25,.25])mesh(rbox(.05,.05,.42,.02),trimM,g,a,.66,-.02);mesh(rbox(.42,.05,.04,.02),chrome,g,0,.3,.2);return g};
  for(let k=0;k<ROWS;k++)for(const sx of SX)seatAt(sx,-k*.8);
  // passengers
  const P=[];const pal=[[0x6a3f2a,0x1a1010,0xd94a2a,0x2a2a3a],[0xf0c8a0,0xc89a4a,0x2a8a5a,0x26324a],[0xc68a5e,0x2a1810,0x7a4ab8,0x30303a],[0x8a5a3a,0x101010,0xe8e0d0,0x3a3a4a],[0xf2d0b0,0x6a4020,0x3a6ad0,0x222230],[0x5a3a2a,0x2a1a10,0xf0a020,0x1a2a40],[0xe0b090,0x8a8a8a,0x9a2a4a,0x303040],[0xb07a52,0x3a2010,0x2a9aa0,0x262632]];
  const addP=(sx,row,i,o={})=>{const p=pal[i%pal.length];const h=new Hero(C.s,{skin:p[0],hair:p[1],top:p[2],leg:p[3],glove:p[0],shoe:0x202028,trim:0xffe0a0,rim:0xffa860,long:i%3!=1,...o});h.home=V(sx,-.37,-row*.8-.02);h.r.position.copy(h.home);h.sx=sx;h.row=row;h.i=i;P.push(h);return h};
  const her=addP(.55,2,0,{skin:0xa86a44,hair:0x1a0f0a,top:0xff5a3a,leg:0x1f2a44,glove:0xa86a44,trim:0xfff0c0,long:true});
  const man=addP(1.03,2,1,{skin:0xf0c8a0,hair:0x8a6a4a,top:0x2a8a5a,leg:0x2a2a36,glove:0xf0c8a0,long:false});
  const others=[addP(-.55,1,2),addP(-1.03,1,3,{long:false}),addP(1.51,1,5,{long:false}),addP(-.55,3,6),addP(-1.51,3,7,{long:false}),addP(.55,3,1),addP(-.55,2,5),addP(-1.03,4,3),addP(1.03,4,0,{long:false}),addP(-1.03,0,2)];
  // a mask on a face: cup + bag + band, parented to the head
  const faceMask=(h)=>{const g=new THREE.Group();g.position.set(0,.13,.135);h.hd.add(g);const c=mesh(new THREE.CylinderGeometry(.05,.04,.06,24,1,true),yelF,g,0,0,0,false);c.rotation.x=Math.PI/2;mesh(new THREE.CircleGeometry(.04,20),yelF,g,0,0,.03,false);
    const b=mesh(new THREE.SphereGeometry(1,20,14),bagM,g,0,-.12,.05,false);b.scale.set(.055,.08,.018);const band=mesh(new THREE.TorusGeometry(.15,.004,6,40),mat(0x30303a,{k:.1}),g,0,.04,-.13,false);band.rotation.x=Math.PI/2;g.visible=false;return{g,b}};
  for(const h of P)h.fm=faceMask(h);
  // dangling masks: one hatch per seat-group per row, 3 masks (one per seat) hanging in front of the faces
  const M3=[];const tubeG=(a,b)=>{const d=b.clone().sub(a),q=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,1,8),tubeM);q.position.copy(a).add(b).multiplyScalar(.5);q.scale.y=d.length();q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
  for(let k=0;k<6;k++)for(const d of[-1,1]){const hz=-k*.8+.38,hx=d*1.03;const hatch=mesh(rbox(1.15,.02,.24,.01),binM,C.s,hx,1.83,hz,false);
    for(const sx of[.55,1.03,1.51]){const m={x:d*sx,z:hz-.03,row:k,cup:new THREE.Group(),tube:null,ph:rnd(k*7+sx*13,3)*6.28,seat:d*sx};m.cup.add(mesh(new THREE.CylinderGeometry(.08,.062,.1,20,1,true),yel,m.cup,0,0,0,false));mesh(new THREE.CircleGeometry(.062,20),yel,m.cup,0,-.05,0,false).rotation.x=Math.PI/2;m.cup.children[0].rotation.x=Math.PI/2;
      const bg=mesh(new THREE.SphereGeometry(1,16,12),bagM,m.cup,0,-.15,0,false);bg.scale.set(.07,.1,.025);C.s.add(m.cup);m.hatch=hatch;M3.push(m)}}
  const tubes=new THREE.Group();C.s.add(tubes);
  function masks(T,t0,{taken=[],still=0,hold=null}={}){tubes.clear();for(const m of M3){const u=T-t0-.012*m.row*(m.x>0?1:1.3);if(u<0){m.cup.visible=false;m.hatch.rotation.x=0;continue}
      if(taken.includes(m.seat+'_'+m.row)){m.cup.visible=false;continue}
      m.cup.visible=true;m.hatch.rotation.x=0;const Lh=.5*(1-Math.exp(-u*7)*Math.cos(u*16)),sw=(1-still)*(.14*Math.exp(-u*.35)+.03)*Math.sin(u*4.2+m.ph);
      const p=hold&&hold.k==m.seat+'_'+m.row?hold.p:V(m.x+sw*.4,1.83-Lh,m.z+sw);m.cup.position.copy(p);m.cup.rotation.set(sw*.8,0,sw*.5);tubes.add(tubeG(V(m.x*.98,1.83,m.z),p))}}
  // fog of the decompression + flying paper / cups
  const FN=260,fog=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xe6f0ff,transparent:true,opacity:.09,depthWrite:false}),FN);fog.frustumCulled=false;C.s.add(fog);
  function doFog(T,camr,amt){const cp=camr.position;for(let i=0;i<FN;i++){const z=1.5-((rnd(i,2)*11+T*(2.5+3*rnd(i,4)))%11),px=(rnd(i)-.5)*3.2,py=.3+rnd(i,1)*1.9+.15*Math.sin(T*2+i);const near=Math.hypot(px-cp.x,py-cp.y,z-cp.z)<.9;
      o3.position.set(px,py,z);o3.scale.setScalar(amt>0&&!near?(.25+.35*rnd(i,5))*amt:1e-4);o3.updateMatrix();fog.setMatrixAt(i,o3.matrix)}fog.instanceMatrix.needsUpdate=true}
  const DN=14,deb=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.003,.18),mat(0xffffff,{rim:0xbfe0ff,k:.4,side:THREE.DoubleSide}),DN);deb.frustumCulled=false;C.s.add(deb);
  function doDeb(T,on){for(let i=0;i<DN;i++){const u=T,z=.6-u*(2.5+2*rnd(i,1))-rnd(i,3)*2,px=(rnd(i)-.5)*2.4+.3*Math.sin(u*3+i),py=1.0+rnd(i,2)*.9+.4*Math.sin(u*5+i);o3.position.set(px,py,z);o3.rotation.set(u*(4+i%3),u*3,u*(2+i%4));o3.scale.setScalar(on?1:1e-4);o3.updateMatrix();deb.setMatrixAt(i,o3.matrix)}deb.instanceMatrix.needsUpdate=true}
  const cupF=new THREE.Group();C.s.add(cupF);mesh(new THREE.CylinderGeometry(.04,.03,.1,18),mat(0xffffff,{rim:0xbfe0ff,k:.3}),cupF);
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),mat(0x7a4a2a,{rim:0xffb070,k:.6,roughness:.2}),30);drops.frustumCulled=false;C.s.add(drops);
  // seated poses
  function seat(h,o={}){const {lean=0,fear=0,arms='rest',t=0,hair=0,shut=0,lx=0,ly=0,hy=0,nod=0,mask=false,u=0,wob=0}=o;h.r.position.copy(h.home);h.r.position.y+=.02*wob*Math.sin(t*9+h.i);
    h.leg(0,-1.45,.08,1.15);h.leg(1,-1.4,.12,1.1);h.sp.rotation.set(-.12+lean+.03*wob*Math.sin(t*7+h.i),0,.03*wob*Math.sin(t*5+h.i));h.hd.rotation.set(-.3*lean+nod,hy,0);h.face(fear,shut,lx,ly);h.float(t,hair*.4);h.fm.g.visible=mask;h.fm.b.scale.set(.055,.08,o.bag??.018);
    const w=Math.sin(t*8+h.i*2);
    if(arms=='rest'){h.arm(0,-.55,.12,.9);h.arm(1,-.5,.1,.95)}
    else if(arms=='up'){h.arm(0,-2.6+.15*w,.25,.3);h.arm(1,-2.75-.15*w,.18,.25)}
    else if(arms=='flail'){h.arm(0,-1.9+.35*w,.7,.6+.3*w);h.arm(1,-2.1-.35*w,.75,.5)}
    else if(arms=='shield'){h.arm(0,-1.55,-.05,2.0);h.arm(1,-1.65,-.02,2.1)}
    else if(arms=='face'){h.arm(0,-1.2,-.12,2.15);h.arm(1,-1.25,-.18,2.1)}
    else if(arms=='pull'){h.arm(1,-.55,.12,.9);h.arm(0,mix(-2.75,-1.5,u),.05,mix(.15,1.3,u))}
    else if(arms=='help'){h.arm(0,-1.2,-.12,2.15);h.arm(1,-1.3,-.55,.6)}
    else if(arms=='fumble'){h.arm(0,-1.0+.15*w,-.1,1.8+.2*w);h.arm(1,-1.1-.15*w,-.15,1.9)}
    else if(arms=='thumb'){h.arm(0,-.55,.12,.9);h.arm(1,-1.4,.2,1.6)}
    else if(arms=='laugh'){h.arm(0,-.7,.15,1.4);h.arm(1,-.8,.2,1.5)}}
  function crowd(T,mode){others.forEach((h,j)=>{const ph=T+j*.37;if(mode=='panic')seat(h,{fear:1,arms:['up','flail','shield','up','flail','shield'][j%6],t:ph,hair:.25,wob:1,hy:.4*Math.sin(j)});
    else if(mode=='masked')seat(h,{fear:.5,arms:j%3==0?'face':'rest',mask:true,t:ph,lx:.2*Math.sin(j),hy:.15*Math.sin(j*2)});
    else if(mode=='sniff')seat(h,{fear:.6,arms:j%2?'face':'rest',mask:true,t:ph,hy:.5*Math.sin(j*3),ly:.5});
    else if(mode=='calm')seat(h,{fear:0,arms:j%4==0?'thumb':'rest',t:ph,hy:.3*Math.sin(j*2),lx:.3,nod:-.05});
    else seat(h,{t:ph})})}
  const dC=(T,c,o={})=>{doFog(T,c,o.fog??0);K.shot(C.s,c,o.y||0,o.h||H,o.bloom??.7,o.shake||0,T)};
  // ================= COCKPIT =================
  const P2={s:new THREE.Scene(),c:cam(38)};P2.s.background=sky('#3a5ab8','#ffc890');P2.L=lights(P2.s,{key:0xfff0dc,ki:1.0,pos:[0,2.4,-1.5],rimL:0xffb060,rimR:0x7ab8ff,ri:4,amb:0x8090c0,ai:1.2});P2.L.k.target.position.set(0,1.1,.8);
  const pitG=new THREE.Group();P2.s.add(pitG);mesh(new THREE.BoxGeometry(3,.05,4),mat(0x2a2e3a,{k:.1}),pitG,0,0,0);
  const panel=mesh(rbox(2.4,.5,.4,.06),mat(0x2a2f3a,{rim:0x7ab8ff,k:.3,roughness:.6}),pitG,0,.95,1.2);mesh(rbox(2.5,.12,.6,.05),mat(0x1a1d26,{rim:0x5a78ff,k:.2}),pitG,0,1.25,1.15);
  mesh(rbox(.5,.4,.9,.05),mat(0x2a2f3a,{k:.2}),pitG,0,.6,.6);
  const scrC=Object.assign(document.createElement('canvas'),{width:512,height:256}),scrT=new THREE.CanvasTexture(scrC);scrT.colorSpace=THREE.SRGBColorSpace;const sx2=scrC.getContext('2d');
  const scrM=new THREE.MeshBasicMaterial({map:scrT,toneMapped:false});for(const sx of[-.85,-.42,.42,.85]){const q=mesh(new THREE.PlaneGeometry(.38,.3),scrM,pitG,sx,1.0,.99,false);q.rotation.y=Math.PI;q.rotation.x=.2}
  function screen(pitch,alt){const g=sx2;g.fillStyle='#000';g.fillRect(0,0,512,256);g.save();g.translate(256,128);g.rotate(0);g.translate(0,pitch*260);g.fillStyle='#2a7ad8';g.fillRect(-400,-400,800,400);g.fillStyle='#8a5a2a';g.fillRect(-400,0,800,400);g.fillStyle='#fff';g.fillRect(-400,-2,800,4);g.restore();
    g.fillStyle='#ffcf30';g.fillRect(186,124,140,8);g.fillStyle='#111';g.fillRect(400,60,108,136);g.fillStyle='#fff';g.font='bold 34px Anton, sans-serif';g.textAlign='center';g.fillText(Math.round(alt/100)*100+'',454,140);scrT.needsUpdate=true}
  const yokes=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.4,.55,.85);pitG.add(g);mesh(new THREE.CylinderGeometry(.03,.03,.5,10),trimM,g,0,.25,0);const w=mesh(new THREE.TorusGeometry(.13,.02,8,24,Math.PI),trimM,g,0,.52,0);w.rotation.z=Math.PI;return g});
  for(const d of[-1,1]){const g=new THREE.Group();g.position.set(d*.4,0,-.05);pitG.add(g);mesh(rbox(.5,.13,.5,.05),mat(0x3a3a46,{rim:0xffa860,k:.3}),g,0,.46,0);const b=mesh(rbox(.52,.85,.13,.05),mat(0x3a3a46,{rim:0xffa860,k:.3}),g,0,.92,-.28);b.rotation.x=-.12}
  // window frame + sky outside (clouds)
  for(const[a,b]of[[-1.15,.3],[1.15,-.3]]){const q=mesh(new THREE.BoxGeometry(.08,.9,.08),mat(0x2a2e3a,{k:.2}),pitG,a*.62,1.75,1.45);q.rotation.z=b}
  mesh(new THREE.BoxGeometry(2.6,.1,.1),mat(0x2a2e3a,{k:.2}),pitG,0,2.25,1.4);mesh(new THREE.BoxGeometry(.06,.9,.08),mat(0x2a2e3a,{k:.2}),pitG,0,1.75,1.5);
  const pil=[-1,1].map((d,i)=>{const h=new Hero(pitG,{skin:i?0x6a4430:0xf0c8a0,hair:i?0x101010:0x6a4a2a,top:0xf4f4f8,leg:0x1a2240,glove:i?0x6a4430:0xf0c8a0,trim:0xffcf50,long:false,rim:0xffb060});h.home=V(d*.4,-.37,-.03);h.i=i;h.fm=faceMask(h);h.fm.g.children[0].material=mat(0x50555f,{rim:0xbfe0ff,k:.4});return h});
  const cloudM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffe0c0,emissiveIntensity:.35,transparent:true,opacity:.92});
  const CL=160,clouds=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),cloudM,CL);clouds.frustumCulled=false;
  // ================= EXTERIOR (plane + clouds) =================
  const X={s:new THREE.Scene(),c:cam(34)};X.s.background=sky('#24307a','#ffb26a');X.s.fog=new THREE.Fog(0xffc890,150,700);X.L=lights(X.s,{key:0xffe0b8,ki:1.3,pos:[40,30,30],rimL:0xff8a4a,rimR:0x7ab8ff,ri:5,amb:0x8a90c0,ai:1.3});X.L.k.distance=200;X.L.k.angle=.5;X.L.k.decay=0;X.L.k.intensity=4;X.L.k.target.position.set(0,0,0);
  const sun=new THREE.DirectionalLight(0xffd8a8,2.2);sun.position.set(30,40,20);X.s.add(sun);
  const plane=new THREE.Group();X.s.add(plane);const body=mat(0xf2f4f8,{rim:0xffb070,k:.5,roughness:.45}),belly=mat(0xc8ccd6,{rim:0xffb070,k:.4}),blue=mat(0x1f4fb0,{rim:0x9fc8ff,k:.5,roughness:.4});
  {const pr=[[.001,19],[.9,18.4],[1.7,16.6],[2.0,14],[2.0,-10],[1.6,-15],[.9,-18.5],[.3,-20]].map(a=>new THREE.Vector2(...a));const f=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40),36),body,plane);f.rotation.x=Math.PI/2;f.rotation.z=0;
   const st=mesh(new THREE.CylinderGeometry(2.01,2.01,24,36,1,true,Math.PI*.62,.5),blue,plane,0,0,2);st.rotation.x=Math.PI/2;
   for(let i=0;i<26;i++)for(const d of[-1,1])mesh(new THREE.SphereGeometry(.13,8,6),glow(0xffd8a0,1.4),plane,d*1.93,.55,13-i*.9,false);
   mesh(rbox(.9,.5,.08,.1),mat(0x1a2030,{k:.4}),plane,0,.95,17.8,false).rotation.x=-.8;
   for(const d of[-1,1]){const s=new THREE.Shape();s.moveTo(0,4);s.lineTo(17,-3);s.lineTo(17,-5);s.lineTo(0,-3);s.lineTo(0,4);const w=mesh(new THREE.ExtrudeGeometry(s,{depth:.35,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2}),body,plane);w.rotation.x=Math.PI/2;w.scale.x=d;w.position.set(d*1.2,-.75,2);
     const t=mesh(new THREE.CylinderGeometry(.06,.06,.01,4),body,plane);const e=mesh(new THREE.CylinderGeometry(1.1,.95,4.4,28),belly,plane,d*6,-1.7,4.2);e.rotation.x=Math.PI/2;mesh(new THREE.CircleGeometry(.95,24),mat(0x20242e,{k:.3}),plane,d*6,-1.7,6.41,false);
     const s2=new THREE.Shape();s2.moveTo(0,1.5);s2.lineTo(6,-2);s2.lineTo(6,-3);s2.lineTo(0,-2);const h2=mesh(new THREE.ExtrudeGeometry(s2,{depth:.2,bevelEnabled:false}),body,plane);h2.rotation.x=Math.PI/2;h2.scale.x=d;h2.position.set(d*.8,.4,-15)}
   const s3=new THREE.Shape();s3.moveTo(0,0);s3.lineTo(4.5,0);s3.lineTo(7.5,7);s3.lineTo(5.6,7);s3.lineTo(0,0);const fin=mesh(new THREE.ExtrudeGeometry(s3,{depth:.3,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2}),blue,plane);fin.rotation.y=Math.PI/2;fin.position.set(-.15,1.2,-11.2);}
  X.s.add(clouds);
  let CULL=null;
  function sky3(T,vy,vz,spread=1){for(let i=0;i<CL;i++){const g=i%8,c=Math.floor(i/8);const bx=(rnd(c,1)-.5)*260,by=(rnd(c,2)-.5)*120-30,bz=(rnd(c,3)-.2)*500;
      let z=((bz-T*vz)%500+500)%500-150,y=((by+T*vy)%160+160)%160-90;o3.position.set(bx+(rnd(i,4)-.5)*22,y+(rnd(i,5)-.5)*5,z+(rnd(i,6)-.5)*22);o3.scale.set(9+rnd(i,7)*10,4+rnd(i,8)*4,9+rnd(i,9)*10);o3.scale.multiplyScalar(spread);if(CULL&&(o3.position.distanceTo(CULL)<45||(Math.abs(o3.position.y-CULL.y)>40&&false)))o3.scale.setScalar(1e-4);o3.updateMatrix();clouds.setMatrixAt(i,o3.matrix)}clouds.instanceMatrix.needsUpdate=true}
  // ================= CANISTER (cutaway macro) =================
  const Q={s:new THREE.Scene(),c:cam(36)};Q.s.background=sky('#060a1a','#1a1030');Q.L=lights(Q.s,{key:0xffe0c0,ki:1.4,pos:[2,2.5,5],rimL:0xff8a3a,rimR:0x5ab8ff,ri:6,amb:0x3a4a8a,ai:1.0});
  const gen=new THREE.Group();Q.s.add(gen);const shell=mesh(new THREE.CylinderGeometry(.42,.42,2.4,40,1,true,Math.PI*.15,Math.PI*1.7),hotM,gen);shell.rotation.z=Math.PI/2;shell.material.side=THREE.DoubleSide;
  for(const a of[-1.2,1.2]){const r=mesh(new THREE.TorusGeometry(.42,.035,10,40),chrome,gen,a,0,0);r.rotation.y=Math.PI/2}const capR=mesh(new THREE.CircleGeometry(.42,40),hotM,gen,1.2,0,0);capR.rotation.y=Math.PI/2;
  const core=mesh(new THREE.CylinderGeometry(.3,.3,2.2,32),mat(0xd8d0c0,{rim:0xffffff,k:.3,roughness:.9}),gen);core.rotation.z=Math.PI/2;
  const burnt=mesh(new THREE.CylinderGeometry(.305,.305,1,32),mat(0x3a3236,{rim:0xff6a2a,k:.5,roughness:1}),gen);burnt.rotation.z=Math.PI/2;
  const front=mesh(new THREE.CylinderGeometry(.33,.33,.08,32),fireM,gen);front.rotation.z=Math.PI/2;const fl=new THREE.PointLight(0xff8a2a,0,6,1.5);gen.add(fl);
  const pinG=new THREE.Group();pinG.position.set(-1.35,0,0);gen.add(pinG);mesh(new THREE.CylinderGeometry(.05,.05,.25,12),chrome,pinG).rotation.z=Math.PI/2;const pin=mesh(new THREE.CylinderGeometry(.025,.025,.4,10),mat(0xff3a3a,{rim:0xffb0a0,k:.6}),pinG,-.05,-.2,0);
  const lan=new THREE.Group();Q.s.add(lan);
  const ON=90,o2=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),o2M,ON);o2.frustumCulled=false;Q.s.add(o2);
  const outT=[V(1.2,.0,0),V(1.6,-.2,0),V(1.8,-1.2,.2),V(1.7,-3,.4)],outC=new THREE.CatmullRomCurve3(outT);mesh(new THREE.TubeGeometry(outC,30,.045,8),tubeM,Q.s);
  const sparks=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),glow(0xffc060,1.8),50);sparks.frustumCulled=false;Q.s.add(sparks);
  function canister(T,{burn=0,lit=0,hot=0,flow=0,pinOut=0,spark=-9}={}){const xb=mix(-1.1,1.1,burn);front.visible=lit>0&&burn<1;front.position.x=xb;front.material.color.setRGB(1,.54,.16).multiplyScalar(2.6*lit*(1+.15*Math.sin(T*30)));
    burnt.scale.y=Math.max(.001,xb+1.1);burnt.position.x=(-1.1+xb)/2;core.visible=burn<1;fl.intensity=6*lit*(burn<1?1:0);fl.position.set(xb,0,.5);hotM.emissiveIntensity=.6*hot;
    pinG.position.x=-1.35-.9*ea(pinOut);pin.rotation.z=pinOut*1.2;for(let i=0;i<ON;i++){const u=((i/ON+T*.6)%1),p=outC.getPoint(u);o2.setMatrixAt(i,(o3.position.copy(p),o3.scale.setScalar(flow?.055:1e-4),o3.updateMatrix(),o3.matrix))}o2.instanceMatrix.needsUpdate=true;
    const s=T-spark;for(let i=0;i<50;i++){const a=rnd(i)*6.28,v=.5+1.4*rnd(i,1);o3.position.set(-1.1+Math.cos(a)*v*s*.5,Math.sin(a)*v*s,.3+rnd(i,3)*.3);o3.scale.setScalar(s>0&&s<.45?.015*(1-s/.45):1e-4);o3.updateMatrix();sparks.setMatrixAt(i,o3.matrix)}sparks.instanceMatrix.needsUpdate=true}
  // ================= 2D helpers =================
  const words=(T,y=230)=>{let b=-1;for(const p of PARTS)if(p.t0<=T+.02)b=p.b;if(b<0)return;K.words(PARTS.filter(p=>p.b==b).map(p=>[p.s,p.c,p.t0]),T,y)};
  const black=(a=1)=>{x.fillStyle=`rgba(3,2,8,${a})`;x.fillRect(0,0,W,H)};
  const AT=[[0,35000],[17.2,35000],[24,30000],[33,25000],[37,22000],[40.4,20000],[42.4,15000],[44.3,11500],[46.06,10000]];const alt=T=>{if(T<=17.2)return 35000;for(let i=1;i<AT.length;i++)if(T<AT[i][0])return mix(AT[i-1][1],AT[i][1],(T-AT[i-1][0])/(AT[i][0]-AT[i-1][0]));return 10000};
  function tracker(y,a,T,{lab='ALTITUDE'}={}){const h=H-y;x.save();x.fillStyle='#070b1c';x.globalAlpha=.9;x.fillRect(0,y,W,h);x.globalAlpha=1;const safe=a<=10050,col=safe?'#5fe08a':a<20000?'#ffcf70':'#ff4d5a';
    if(!safe){const g=x.createRadialGradient(540,y+h/2,60,540,y+h/2,620);g.addColorStop(0,'rgba(255,40,60,0)');g.addColorStop(1,`rgba(255,40,60,${col=='#ff4d5a'?.22+.12*Math.sin(T*10):.08})`);x.fillStyle=g;x.fillRect(0,y,W,h)}
    const L=110,R=970,yy=y+h*.62,px=mix(L,R,cl((35000-a)/25000));x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<=25;i++)x.fillRect(L+(R-L)*i/25-1,yy-(i%5?10:22),2,i%5?20:44);
    x.fillStyle='#5fe08a';x.shadowColor='#5fe08a';x.shadowBlur=24;x.fillRect(R-3,yy-46,6,92);x.font='34px Anton';x.textAlign='right';x.fillText('BREATHE',R+4,yy+84);x.textAlign='left';x.fillStyle='rgba(255,255,255,.55)';x.shadowBlur=0;x.fillText('35,000',L-6,yy+84);
    x.shadowColor=col;x.shadowBlur=26;x.fillStyle=col;x.fillRect(L,yy-3,px-L,6);x.save();x.translate(px,yy);x.rotate(.35);x.beginPath();x.moveTo(30,0);x.lineTo(-20,-16);x.lineTo(-12,0);x.lineTo(-20,16);x.closePath();x.fill();x.restore();x.shadowBlur=0;
    x.font='50px Anton';x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle=col;x.fillText(safe?'SAFE AIR':lab,L,y+h*.3);x.textAlign='right';x.fillStyle='#fff';x.font='64px Anton';x.fillText(Math.round(a/100)*100>=1000?(Math.round(a/100)*100).toLocaleString('en-GB')+' FT':'',R+20,y+h*.3);x.restore();K.line(y)}
  function stamp(t,x0,y0,h){if(t<0)return;const k=t<.16?mix(2.6,1,ea(t/.16)):1,sq=t<.16?1:1-.14*Math.exp(-(t-.16)*14);x.save();x.translate(x0,y0);x.rotate(-.1);x.scale(k*(2-sq),k*sq);x.globalAlpha=cl(t/.06);x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=30;x.drawImage(logo,-h/2,-h/2,h,h);x.restore();
    if(t>.16&&t<.7){const u=(t-.16)/.54;x.save();x.strokeStyle=`rgba(255,207,112,${1-u})`;x.lineWidth=10*(1-u);x.beginPath();x.arc(x0,y0,h*.5+u*220,0,7);x.stroke();x.restore()}}
  function burst(u,x0,y0,s=1){if(u<0||u>.35)return;const k=u/.35;x.save();x.translate(x0,y0);x.strokeStyle=`rgba(255,240,200,${1-k})`;x.lineWidth=8*(1-k);for(let i=0;i<10;i++){const a=i/10*6.28;x.beginPath();x.moveTo(Math.cos(a)*40*s*(1+k),Math.sin(a)*40*s*(1+k));x.lineTo(Math.cos(a)*110*s*(1+k),Math.sin(a)*110*s*(1+k));x.stroke()}x.restore()}
  const pj=(v,c,y0=0,h=H)=>{const p=v.clone().project(c);return[(p.x+1)/2*W,y0+(1-p.y)/2*h]};
  // plane attitude over the story: pitch (nose down = +), roll
  const pitchAt=T=>T<17.6?0:T<46?.32*sg(T,17.6,19.2)*(1-.25*sg(T,40,46)):.24*(1-sg(T,46,48.5));
  function pit(T,{mask=true}={}){const p=pitchAt(T);pitG.rotation.x=0;screen(p,alt(T));yokes.forEach(g=>g.rotation.x=.35*sg(T,17.4,18.4)*(1-sg(T,46,48)));
    pil.forEach((h,i)=>{seat(h,{t:T,mask,fear:.3,arms:'rest',lx:i?-.2:.2});h.arm(0,-1.05,.1,.75);h.arm(1,-1.05,.1,.75);h.sp.rotation.x=-.05});
    // sky outside the windows: clouds moving up as they dive
    if(!P2.s.children.includes(clouds))P2.s.add(clouds);CULL=null;sky3(T,30*p/.32,60,.5);clouds.position.set(0,-20,40);clouds.rotation.x=-p}
  function ext(T,{p=pitchAt(T),vz=80,vy=null,roll=0}={}){plane.rotation.set(p,0,roll);if(!X.s.children.includes(clouds))X.s.add(clouds);clouds.position.set(0,0,0);clouds.rotation.x=0;CULL=X.c.position;sky3(T,vy??60*p/.32,vz)}
  const CAB=()=>{if(!C.s.children.includes(clouds)){} };
  // ================= THE FILM =================
  return T=>{x.globalAlpha=1;x.filter='none';C.c.fov=40;Q.c.fov=36;C.c.up.set(0,1,0);drops.visible=false;cupF.visible=false;deb.visible=false;
    const seated=(o)=>{seat(her,o.her||{t:T});seat(man,o.man||{t:T})};
    if(T<7.6){ // HOOK: the cabin loses its air. Bang, fog, masks drop and smack into faces, everyone moving
      masks(T,-.2,{});deb.visible=T<4.5;doDeb(T,T<4.5);crowd(T,'panic');
      if(T<2.0){const hit=sg(T,.22,.32);seated({her:{fear:1,arms:T<.3?'flail':'shield',t:T,hair:.35,wob:1,hy:-.2},man:{fear:1,arms:'up',t:T+1,hair:.3,wob:1,hy:.3}});
        cupF.visible=true;const cu=Math.max(0,T-.05);cupF.position.set(.8-.2*cu,1.05+1.6*cu-2.2*cu*cu,-1.35-1.8*cu);cupF.rotation.set(cu*7,0,cu*4);
        aim(C.c,[-.02,1.82,.05-.1*T],[.6,1.2,-1.8]);C.c.fov=46;dC(T,C.c,{fog:1,shake:T>.3&&T<.65?.03*(1-(T-.3)/.35):.008});const [hx,hy]=pj(V(.55,1.33,-1.25),C.c);burst(T-.3,hx,hy,1.1);K.flash(T-.3,'255,250,235',.4,.18)}
      else if(T<4.0){const q=T-2;seated({her:{fear:1,arms:'up',t:T,hair:.45,wob:1,hy:-.15,ly:.6},man:{fear:1,arms:'flail',t:T,hair:.3,wob:1}});aim(C.c,[.22,1.42,-.45-.08*q],[.6,1.3,-1.62]);C.c.fov=40;dC(T,C.c,{fog:1,shake:.008})}
      else if(T<5.8){const q=T-4;seated({her:{fear:.9,arms:'up',t:T,hair:.3,wob:1},man:{fear:1,arms:'up',t:T,wob:1}});aim(C.c,[-.1,2.05,1.0-.2*q],[.2,1.2,-3.2]);C.c.fov=46;dC(T,C.c,{fog:.8,shake:.006})}
      else{const q=T-5.8;seated({her:{fear:.85,arms:'face',mask:true,t:T,hair:.2,ly:-.6,lx:-.3},man:{fear:1,arms:'fumble',t:T,wob:1}});masks(T,0,{taken:['0.55_2']});aim(C.c,[.3,1.52,-.62],[.57,1.42,-1.62]);C.c.fov=36;dC(T,C.c,{fog:.7,h:1560});tracker(1560,35000,T,{lab:'THIN AIR'})}
      K.grade(T);words(T);if(T>7.45)black(sg(T,7.45,7.6))}
    else if(T<8.0){black()}
    else if(T<10.0){ // DROP: she pulls hers down — bright, low angle up at the ceiling
      const q=T-8;crowd(T,'masked');seated({her:{fear:.7,arms:'pull',u:sg(q,.05,.45),t:T,ly:.8,hy:.1},man:{fear:.9,arms:'fumble',t:T}});C.s.updateMatrixWorld(true);const hp=her.S[0].el.localToWorld(V(0,-.3,.03));masks(T,0,{hold:{k:'0.55_2',p:hp}});
      aim(C.c,[-.22,1.38,-1.0],[.55,1.52,-1.6]);C.c.fov=52;C.L.k.intensity=34;dC(T,C.c,{fog:.35,bloom:1.0,shake:.02*Math.exp(-q*4)});C.L.k.intensity=28*1.15;K.grade(T,.45);K.flash(q,'255,220,160',.55,.3);if(T>=8.4)words(T)}
    else if(T<12.0){ // the pull fires the pin: inside the canister a fire starts
      const q=T-10;canister(T,{burn:.02+.03*q,lit:sg(q,.45,.7),pinOut:sg(q,.15,.5),spark:10.55,flow:q>.9});aim(Q.c,[mix(-2.6,-1.6,ea(q/2)),.9,3.2],[-.6,0,0]);K.shot(Q.s,Q.c,0,H,.95,q>.5&&q<.8?.02:0,T);K.grade(T);if(q>.5)K.flash(q-.5,'255,150,60',.45,.25);words(T)}
    else if(T<14.4){ // split: the canister burns and oxygen flows (top) / she breathes (bottom)
      const q=T-12;canister(T,{burn:.1+.03*q,lit:1,flow:1,hot:.3});aim(Q.c,[.1,.5,2.7],[.3,-.35,0]);K.shot(Q.s,Q.c,0,960,.95);
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.5,arms:'face',mask:true,t:T,ly:.5,shut:.2},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.15,1.35,-.95],[.58,1.28,-1.62]);C.c.fov=34;dC(T,C.c,{y:960,h:960,fog:.25});K.line(960);K.grade(T);words(T)}
    else if(T<16.0){ // it can't be stopped: glowing hot, close
      const q=T-14.4;canister(T,{burn:.18+.03*q,lit:1,flow:1,hot:.6});aim(Q.c,[-1.2,.6,1.7],[-.3,0,0]);Q.c.fov=40;K.shot(Q.s,Q.c,0,H,1.05);K.grade(T);words(T)}
    else if(T<17.1){ // so why only minutes? her face, looking up
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.8,arms:'rest',mask:true,t:T,ly:1,lx:.2,nod:.12},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.28,1.45,-.58],[.56,1.32,-1.62]);C.c.fov=30;dC(T,C.c,{fog:.2});K.grade(T);words(T)}
    else if(T<19.9){ // COCKPIT: the pilots, masks on, push the nose down
      const q=T-17.1;pit(T);aim(P2.c,[0,1.72,-1.95],[0,1.25,1.2]);P2.c.fov=46;K.shot(P2.s,P2.c,0,H,.8,.004,T);K.grade(T);words(T)}
    else if(T<22.6){ // split: the plane diving (top) / the tracker racing
      const q=T-19.9;aim(X.c,[-70+4*q,16,-52],[0,-2,2]);ext(T);X.c.fov=34;K.shot(X.s,X.c,0,1500,.85);K.grade(T);tracker(1500,alt(T),T,{lab:'DIVING'});words(T)}
    else if(T<25.1){ // the race: her (top) / the cockpit (bottom)
      const q=T-22.6;masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.5,arms:'face',mask:true,t:T,ly:-.2,lx:.4},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.12,1.45,-.95],[.62,1.25,-1.62]);C.c.fov=40;dC(T,C.c,{h:960,fog:.15});
      pit(T);aim(P2.c,[-.85,1.62,1.25],[-.25,1.25,-.1]);P2.c.fov=40;K.shot(P2.s,P2.c,960,960,.8);K.line(960);K.grade(T);words(T)}
    else if(T<26.6){ // her bag stays flat: close on the mask
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.7,arms:'rest',mask:true,bag:.012,t:T,ly:-.8,nod:.25},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.25,1.38,-.92],[.56,1.12,-1.52]);C.c.fov=42;dC(T,C.c);K.grade(T);words(T)}
    else if(T<28.0){ // is it broken? her eyes
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:1,arms:'face',mask:true,t:T,ly:-.7,lx:-.2},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.47,1.36,-1.0],[.55,1.33,-1.62]);C.c.fov=26;dC(T,C.c);K.grade(T);words(T)}
    else if(T<30.0){ // x-ray: oxygen still flows into the mask (blue), bag flat
      const q=T-28;canister(T,{burn:.32,lit:1,flow:1,hot:.4});aim(Q.c,[2.7,-.5,3.0],[1.35,-1.0,0]);Q.c.fov=40;K.shot(Q.s,Q.c,0,960,.95);
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.4,arms:'rest',mask:true,t:T,ly:-.4,shut:.3},man:{fear:.8,arms:'fumble',t:T}});aim(C.c,[.1,1.3,-1.1],[.58,1.2,-1.6]);C.c.fov=34;dC(T,C.c,{y:960,h:960});K.line(960);K.grade(T);words(T)}
    else if(T<32.0){ // a smell like burning: wide, people sniff and look up, haze glows amber over the panels
      masks(T,0,{taken:['0.55_2']});crowd(T,'sniff');seated({her:{fear:.6,arms:'rest',mask:true,t:T,ly:.8,hy:.3},man:{fear:.8,arms:'fumble',t:T}});C.L.a.intensity=4;aim(C.c,[-.1,1.6,1.0],[.2,1.3,-3]);C.c.fov=44;dC(T,C.c,{fog:.3,bloom:.9});C.L.a.intensity=2;
      x.save();x.globalCompositeOperation='screen';const g=x.createLinearGradient(0,300,0,900);g.addColorStop(0,'rgba(255,140,50,.28)');g.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=g;x.fillRect(0,300,W,600);x.restore();K.grade(T);words(T)}
    else if(T<33.4){ // that's normal too: the canister glowing, burning steadily
      const q=T-32;canister(T,{burn:.42,lit:1,flow:1,hot:.9});aim(Q.c,[.2,1.4,2.6],[.3,-.1,0]);Q.c.fov=40;K.shot(Q.s,Q.c,0,H,1.0);K.grade(T);words(T)}
    else if(T<35.5){ // the man beside her can't get his on
      const q=T-33.4;masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.6,arms:'face',mask:true,t:T,hy:.5,lx:.6},man:{fear:.4,arms:'fumble',t:T,shut:.3+.3*sg(q,.5,2),nod:.15*sg(q,.5,2)}});aim(C.c,[.5,1.38,-.75],[1.05,1.25,-1.62]);C.c.fov=32;dC(T,C.c);K.grade(T);words(T)}
    else if(T<37.1){ // you don't have long: split her face (top) / tracker
      masks(T,0,{taken:['0.55_2']});crowd(T,'masked');seated({her:{fear:.9,arms:'face',mask:true,t:T,hy:.45,lx:.8},man:{fear:.3,arms:'rest',t:T,shut:.6,nod:.2}});aim(C.c,[.3,1.32,-.85],[.62,1.42,-1.62]);C.c.fov=36;dC(T,C.c,{h:1500});tracker(1500,alt(T),T,{lab:'DIVING'});K.grade(T,.9);words(T)}
    else if(T<40.0){ // hers first, then his: she pulls his mask on
      const q=T-37.1,u=sg(q,.2,1.2);masks(T,0,{taken:['0.55_2',...(q>1.2?['1.03_2']:[])]});crowd(T,'masked');seated({her:{fear:.4,arms:'help',mask:true,t:T,hy:.5,lx:.8},man:{fear:.2,arms:'rest',mask:q>1.2,t:T,shut:mix(.6,.1,sg(q,1.4,2.4)),nod:.2*(1-sg(q,1.4,2.4))}});
      aim(C.c,[.08,1.42,-.7],[.82,1.27,-1.62]);C.c.fov=40;dC(T,C.c);K.grade(T);words(T)}
    else if(T<46.0){ // QUIET DIP: near-black, altitude counting down
      const q=T-40;if(T<42){aim(X.c,[44,-6,-56],[0,0,2]);ext(T);X.c.fov=36;K.shot(X.s,X.c,0,1500,.9);black(.55)}
      else if(T<44){pit(T);aim(P2.c,[.2,1.3,.2],[.45,1.0,1.0]);P2.c.fov=38;K.shot(P2.s,P2.c,0,1500,1.0);black(.6)}
      else{masks(T,0,{taken:['0.55_2','1.03_2']});crowd(T,'masked');seated({her:{fear:.5,arms:'rest',mask:true,t:T,shut:.9},man:{fear:.2,arms:'rest',mask:true,t:T,shut:.5}});aim(C.c,[.1,1.4,-.75],[.8,1.28,-1.62]);C.c.fov=38;dC(T,C.c,{h:1500,bloom:.9});black(.62)}
      K.grade(T,.6);words(T);tracker(1500,alt(T),T,{lab:'DIVING'})}
    else if(T<47.6){ // SECOND DROP: out of the cloud into sunlight, level
      const q=T-46;aim(X.c,[-52,6,48-4*q],[0,0,0]);ext(T,{vy:0});X.c.fov=38;K.shot(X.s,X.c,0,1500,.8,.02*Math.exp(-q*4),T);K.grade(T);K.flash(q,'255,235,200',.5,.3);tracker(1500,10000,T);words(T)}
    else if(T<49.4){ // they can breathe: masks off, relief
      const q=T-47.6;masks(T,0,{taken:['0.55_2','1.03_2'],still:.6});crowd(T,'calm');seated({her:{fear:0,arms:'laugh',t:T,hy:.5,lx:.8,ly:.2},man:{fear:0,arms:'thumb',t:T,hy:-.4,lx:-.8}});C.L.k.intensity=36;aim(C.c,[.0,1.45,-.55],[.7,1.3,-1.62]);C.c.fov=44;dC(T,C.c,{bloom:.8});C.L.k.intensity=28*1.15;K.grade(T,.45);words(T)}
    else if(T<51.9){ // it's built like that for a reason: wide sunlit cabin + logo stamp
      masks(T,0,{taken:['0.55_2','1.03_2'],still:.8});crowd(T,'calm');seated({her:{fear:0,arms:'rest',t:T,hy:.3,lx:.5},man:{fear:0,arms:'rest',t:T,hy:-.3,lx:-.5}});aim(C.c,[-.05,1.75,1.4],[.3,1.15,-3]);C.c.fov=44;dC(T,C.c,{bloom:.8});K.grade(T,.45);words(T);stamp(T-50.46,540,1300,420)}
    else if(T<54.4){ // the canister burns out
      const q=T-51.9;canister(T,{burn:mix(.82,1,sg(q,.4,1.8)),lit:1-sg(q,1.4,2.0),flow:q<1.8,hot:.6*(1-sg(q,.5,2.4))});aim(Q.c,[-.3,1.1,3.0],[.4,-.1,0]);Q.c.fov=40;K.shot(Q.s,Q.c,0,H,.95);K.grade(T);words(T)}
    else if(T<56.6){ // nobody needs it now: masks hang still in the sun
      masks(T,0,{taken:[],still:1});crowd(T,'calm');seated({her:{fear:0,arms:'rest',t:T,hy:-.2,ly:.6},man:{fear:0,arms:'rest',t:T,shut:.2}});aim(C.c,[.2,1.55,-.1],[.9,1.6,-2.6]);C.c.fov=40;dC(T,C.c,{bloom:.85});K.grade(T,.45);words(T)}
    else { // QUESTION alone over the plane cruising level into the sunset
      const q=T-56.6;aim(X.c,[78-2*q,22,-88],[0,7,0]);ext(T,{p:0,vy:0,vz:12});clouds.position.y=-45;sky3(T,0,12);X.c.fov=34;K.shot(X.s,X.c,0,H,.8);K.grade(T,.6);black(.25);words(T,300)}
  }}
