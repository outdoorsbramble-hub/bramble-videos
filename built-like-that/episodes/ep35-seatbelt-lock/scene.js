// ep35 Why does your seatbelt lock? First STORY-STYLE Built Like That episode (cine kit). One emergency stop on a wet night road, told in slow motion,
// with macro cuts inside her belt reel and a live distance-to-the-lorry tracker. Timings come from voice/vo.json (bar 2.2 s, drop 6.6 s, second drop 44.0 s).
import {THREE,Hero,mat,glow,sky,lights,mesh,rbox,V,cl,ea,sg,mix,rnd,W,H} from '/engine/cine/cine.js';
const EP='/episodes/ep35-seatbelt-lock';
const VO=await (await fetch(EP+'/voice/vo.json')).json(),BJ=await (await fetch(EP+'/voice/beat.json')).json();
export const DUR=VO.end;
const PARTS=[];{let k=0,b=-1;BJ.lines.forEach((l,i)=>{if(l.blk||i==0)b++;for(const p of l.cap.split('|')){const r=VO.lines[k++];let c='w',s=p.trim();const m=s.match(/^([rg]):(.*)$/);if(m){c=m[1];s=m[2]}PARTS.push({s,c,t0:b==0&&i==0?-1:r.t0,b,q:r.q})}})}
export default async function(K){
  const x=K.x,cam=(f=34)=>new THREE.PerspectiveCamera(f,.5625,.03,400),aim=(c,p,q)=>{c.position.set(...p);c.lookAt(...q)};
  const logo=new Image();logo.src='/brand/avatar_800.png';await logo.decode();
  // ---------------- materials ----------------
  const paint=mat(0x1d6e86,{rim:0x7fe3ff,k:.55,roughness:.35,metalness:.2}),trimM=mat(0x16161e,{rim:0x5a78ff,k:.3,roughness:.5}),
    cabin=mat(0x2a2633,{rim:0xff8a4a,k:.3,roughness:.7}),seatM=mat(0x3a3242,{rim:0xff9a5a,k:.35,roughness:.8}),chrome=mat(0xb8bccc,{rim:0xffffff,k:.4,roughness:.25,metalness:.6}),
    tyre=mat(0x111116,{rim:0x5a6aa0,k:.25,roughness:.85}),glass=new THREE.MeshStandardMaterial({color:0x223048,roughness:.05,metalness:.3,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}),
    beltM=mat(0x2c3038,{rim:0x7fe3ff,k:.6,roughness:.7,side:THREE.DoubleSide,emissive:0x2fb8e8,emissiveIntensity:0}),
    lorryM=mat(0xc4c8d4,{rim:0x9fc8ff,k:.3,roughness:.6}),lorryD=mat(0x26232c,{rim:0xff5a4a,k:.3}),
    roadM=new THREE.MeshStandardMaterial({color:0x14141c,roughness:.22,metalness:.25}),lineM=glow(0xdcdce8,.9),
    tailM=glow(0xff2030,1.2),headM=glow(0xfff2d0,2.2),dialM=glow(0x5fd8ff,1.6),screenM=glow(0x7fa8ff,1.2),lampM=glow(0xffb050,2.4);
  const ribbon=(m,par)=>{const o=mesh(new THREE.BufferGeometry(),m,par,0,0,0,true);o.frustumCulled=false;return(pts,w=.055,up=V(0,0,1))=>{const c=new THREE.CatmullRomCurve3(pts),n=36,P=[],I=[];for(let i=0;i<=n;i++){const p=c.getPoint(i/n),t=c.getTangent(i/n),s=V().crossVectors(t,up).normalize().multiplyScalar(w/2);P.push(p.x+s.x,p.y+s.y,p.z+s.z,p.x-s.x,p.y-s.y,p.z-s.z);if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();o.geometry.dispose();o.geometry=g}};
  // ================= ROAD SCENE (car, her, lorry, rain) =================
  const R={s:new THREE.Scene(),c:cam(34)};R.s.background=sky('#0b0a1e','#2a1640');R.s.fog=new THREE.Fog(0x120d24,18,90);R.L=lights(R.s,{key:0xffd0a0,ki:1.2,pos:[-2.6,3.2,3.2],rimL:0xff3a4a,rimR:0x4aa8ff,ri:5,amb:0x4a4a8a,ai:1.0});
  const road=mesh(new THREE.PlaneGeometry(40,320),roadM,R.s,0,0,100);road.rotation.x=-Math.PI/2;
  const dash=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,.01,2.4),lineM,60),o3=new THREE.Object3D();dash.frustumCulled=false;R.s.add(dash);
  const edge=mesh(new THREE.BoxGeometry(.12,.01,320),lineM,R.s,1.85,.006,100,false);mesh(new THREE.BoxGeometry(.12,.01,320),lineM,R.s,-5.4,.006,100,false);
  const verge=mesh(new THREE.PlaneGeometry(30,320),mat(0x101a14,{rim:0x3a6a5a,k:.2}),R.s,17,-.02,100);verge.rotation.x=-Math.PI/2;
  const lamps=[...Array(9)].map(()=>{const g=new THREE.Group();R.s.add(g);mesh(new THREE.CylinderGeometry(.07,.1,7,10),trimM,g,0,3.5,0);const a=mesh(new THREE.BoxGeometry(1.6,.08,.08),trimM,g,-.8,7,0);mesh(rbox(.5,.12,.22,.04),lampM,g,-1.55,6.92,0,false);return g});
  const refl=[];for(let i=0;i<4;i++){const m=new THREE.MeshBasicMaterial({color:i<2?0xff3040:0xffb050,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false});const q=mesh(new THREE.PlaneGeometry(.5,6),m,R.s,0,.012,0,false);q.rotation.x=-Math.PI/2;refl.push(q)}
  const rain=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.32,.012),glow(0xbfd8ff,.9),700);rain.frustumCulled=false;R.s.add(rain);
  // --- the rig: car + her, pitches when braking ---
  R.L.a.position.set(-6,2.5,.5);R.L.b.position.set(6,3,.5);R.L.a.intensity=1.6;R.L.b.intensity=2.2;const rig=new THREE.Group();R.s.add(rig);const car=new THREE.Group();rig.add(car);
  const C={};C.floor=mesh(rbox(1.76,.08,3.0,.03),cabin,car,0,.16,-.2);
  C.doorL=mesh(rbox(.07,.62,2.9,.03),paint,car,-.88,.6,-.25);C.doorR=mesh(rbox(.07,.62,2.9,.03),paint,car,.88,.6,-.25);
  for(const d of[-1,1]){mesh(rbox(.02,.035,2.6,.01),chrome,car,d*.92,.78,-.25);mesh(rbox(.03,.04,.16,.015),chrome,car,d*.93,.72,.2)}
  const front=mesh(rbox(1.82,.56,1.32,.12),paint,car,0,.6,1.5);front.rotation.x=.05;mesh(rbox(1.7,.05,1.2,.02),paint,car,0,.9,1.45).rotation.x=.09;
  const rear=mesh(rbox(1.82,.64,.85,.12),paint,car,0,.63,-1.76);mesh(rbox(1.86,.2,.25,.08),trimM,car,0,.38,2.12);mesh(rbox(1.86,.2,.22,.08),trimM,car,0,.38,-2.16);mesh(rbox(1.0,.2,.05,.03),trimM,car,0,.58,2.17);
  const ctail=glow(0xff2030,1.2);for(const d of[-1,1]){mesh(rbox(.42,.12,.05,.04),headM,car,d*.62,.72,2.15,false);mesh(rbox(.36,.13,.05,.04),ctail,car,d*.64,.8,-2.18,false)}
  C.wh=[];for(const[x0,z0]of[[-.8,1.38],[.8,1.38],[-.8,-1.42],[.8,-1.42]]){const g=new THREE.Group();g.position.set(x0,.33,z0);car.add(g);const t=mesh(new THREE.CylinderGeometry(.33,.33,.22,32),tyre,g);t.rotation.z=Math.PI/2;const r=mesh(new THREE.CylinderGeometry(.2,.2,.235,24),chrome,g);r.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const s=mesh(new THREE.BoxGeometry(.24,.04,.06),trimM,g,0,0,0);s.position.x=Math.sign(x0)*.12;s.rotation.x=i*1.2566}C.wh.push(g)}
  C.roof=mesh(rbox(1.62,.08,1.75,.03),mat(0x2a8aa6,{rim:0x9fe8ff,k:.6,roughness:.35}),car,0,1.56,-.55);
  const pil=(a,b,m=paint,r=.045)=>{const d=V(...b).sub(V(...a)),q=mesh(new THREE.CylinderGeometry(r,r,d.length(),10),m,car);q.position.copy(V(...a).add(V(...b)).multiplyScalar(.5));q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
  C.pA=[pil([-.8,.92,.88],[-.78,1.55,.3]),pil([.8,.92,.88],[.78,1.55,.3])];C.pB=[pil([-.82,.9,-.45],[-.79,1.55,-.45],paint,.05),pil([.82,.9,-.45],[.79,1.55,-.45],paint,.05)];pil([-.8,.95,-1.33],[-.78,1.55,-1.15]);pil([.8,.95,-1.33],[.78,1.55,-1.15]);
  const wsc=mesh(new THREE.PlaneGeometry(1.56,.86),glass,car,0,1.24,.6,false);wsc.rotation.x=-.82;const rw=mesh(new THREE.PlaneGeometry(1.5,.62),glass,car,0,1.25,-1.25,false);rw.rotation.x=.7;
  C.winR=mesh(new THREE.PlaneGeometry(1.9,.6),glass,car,.82,1.22,-.45,false);C.winR.rotation.y=Math.PI/2;C.winL=mesh(new THREE.PlaneGeometry(1.9,.6),glass,car,-.82,1.22,-.45,false);C.winL.rotation.y=Math.PI/2;
  C.wipers=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.38-.15,.93,.88);car.add(g);const b=mesh(new THREE.BoxGeometry(.018,.62,.018),trimM,g,0,.31,0,false);g.rotation.x=-.82;return g});
  // interior
  mesh(rbox(1.72,.26,.46,.06),cabin,car,0,.86,.72);mesh(rbox(1.6,.08,.2,.03),trimM,car,0,1.0,.55);
  for(const d of[-.48,-.28]){const q=mesh(new THREE.CircleGeometry(.06,28),dialM,car,d,.93,.48,false);q.rotation.y=Math.PI;q.rotation.x=.3}
  const scr=mesh(new THREE.PlaneGeometry(.26,.15),screenM,car,.02,.95,.5,false);scr.rotation.y=Math.PI;scr.rotation.x=.3;
  pil([-.38,.86,.62],[-.38,.95,.44],trimM,.03);C.wheel=new THREE.Group();C.wheel.position.set(-.38,.97,.4);C.wheel.rotation.x=-.42;car.add(C.wheel);mesh(new THREE.TorusGeometry(.18,.024,12,40),trimM,C.wheel);mesh(new THREE.CylinderGeometry(.055,.055,.04,20),trimM,C.wheel).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const s=mesh(new THREE.BoxGeometry(.16,.025,.02),trimM,C.wheel);s.rotation.z=Math.PI/2+i*2.094;s.position.set(Math.cos(Math.PI/2+i*2.094+Math.PI/2)*0,0,0);s.position.x=-Math.sin(i*2.094)*.09;s.position.y=Math.cos(i*2.094)*-.09}
  mesh(rbox(.26,.32,.9,.05),cabin,car,0,.36,.05);C.cup=new THREE.Group();car.add(C.cup);mesh(new THREE.CylinderGeometry(.04,.032,.13,20),mat(0xf2ece0,{rim:0xffb070,k:.3}),C.cup,0,.065,0);mesh(new THREE.CylinderGeometry(.043,.043,.02,20),mat(0x5a3220,{k:.2}),C.cup,0,.135,0);mesh(new THREE.CylinderGeometry(.042,.042,.04,20),mat(0xb5602a,{k:.2}),C.cup,0,.07,0);
  for(const xs of[-.38,.38]){mesh(rbox(.54,.14,.56,.06),seatM,car,xs,.49,-.12);const bk=mesh(rbox(.54,.8,.13,.06),seatM,car,xs,.9,-.5);bk.rotation.x=-.2;mesh(rbox(.3,.2,.1,.04),seatM,car,xs,1.37,-.6);for(let i=0;i<3;i++)mesh(rbox(.5,.012,.5,.004),trimM,car,xs,.565,-.3+i*.17)}
  mesh(rbox(1.5,.14,.5,.06),seatM,car,0,.49,-1.0);const rbk=mesh(rbox(1.5,.7,.12,.06),seatM,car,0,.88,-1.3);rbk.rotation.x=-.18;
  C.bag=new THREE.Group();car.add(C.bag);mesh(rbox(.4,.27,.16,.05),mat(0x2a9a8a,{rim:0xffd08a,k:.5}),C.bag);const hb=mesh(new THREE.TorusGeometry(.09,.012,8,24,Math.PI),mat(0x1a5a50,{k:.3}),C.bag,0,.11,0);
  C.pedal=new THREE.Group();C.pedal.position.set(-.46,.42,.62);car.add(C.pedal);mesh(rbox(.12,.04,.16,.015),chrome,C.pedal,0,-.12,0).rotation.x=-.9;pil([-.46,.62,.66],[-.46,.42,.62],trimM,.015);mesh(rbox(.07,.04,.16,.015),chrome,car,-.28,.3,.58).rotation.x=-.9;
  C.reel=mesh(rbox(.12,.2,.12,.03),trimM,car,-.8,.42,-.45);C.reelG=mesh(rbox(.13,.21,.13,.03),glow(0x7fe3ff,1.8),car,-.8,.42,-.45,false);C.dring=mesh(new THREE.TorusGeometry(.035,.009,8,20),chrome,car,-.79,1.1,-.42);C.dring.rotation.y=Math.PI/2;
  C.buckle=mesh(rbox(.05,.09,.04,.012),chrome,car,-.12,.6,-.05);C.innerStrap=ribbon(glow(0x7fe3ff,1.6),car);
  // her
  const her=new Hero(rig,{skin:0xc68a5e,hair:0x2a1810,top:0xf2a91c,leg:0x26324a,glove:0xc68a5e,shoe:0xf2f2f2,trim:0xffe0a0,rim:0xff8a4a,long:true});const H0=V(-.38,-.36,-.16);her.r.position.copy(H0);
  const sbelt=ribbon(beltM,rig),lbelt=ribbon(beltM,rig);
  const wp=(o,x,y,z)=>{const v=V(x,y,z);o.localToWorld(v);return rig.worldToLocal(v)};
  function pose(o){const {lean=0,fwd=0,fear=0,arms='wheel',t=0,hair=0,shut=0,lx=0,ly=0,belt=0,reach=0,turn=0}=o;const h=her;h.r.position.set(H0.x,H0.y+.02*Math.max(0,lean),H0.z+fwd);
    h.leg(0,-1.42,.05,1.05);h.leg(1,-1.36,.1,1.0);h.sp.rotation.set(-.2+lean,turn,0);h.hd.rotation.set(-.35*lean+.12*(o.nod||0),.1*turn+(o.hy||0),0);h.face(fear,shut,lx,ly);h.float(t,hair);
    if(arms=='wheel'){h.arm(0,-1.25-.5*lean,.22,.55);h.arm(1,-1.2-.5*lean,.2,.6-.2*reach);if(reach){h.S[1].sh.rotation.set(-1.0,.0,-.15*reach);h.S[1].el.rotation.x=-.5}}
    else if(arms=='fly'){const w=Math.sin(t*7);h.arm(0,-2.0+.25*w,.75,.4);h.arm(1,-1.9-.25*w,.8,.5)}
    else if(arms=='belt'){h.arm(0,-1.25,.2,.55);h.S[1].sh.rotation.set(-.55,0,-.5);h.S[1].el.rotation.x=-1.9}
    else if(arms=='pull'){h.arm(0,-1.1,.2,.5);h.S[1].sh.rotation.set(-1.2-belt*.0,0,-.95);h.S[1].el.rotation.x=-1.0}
    rig.updateMatrixWorld(true);const sh=wp(h.sp,-.11,.5,.11),ch=wp(h.sp,.03,.3,.17),bel=wp(h.sp,.1,.08,.16),lap=wp(h.b,-.02,.9,.2),out=V(-.79,1.1,-.42),bk=V(-.12,.62,-.02);
    const slack=belt;const s1=V().lerpVectors(out,sh,.5).add(V(0,-.06*slack,.25*slack));sbelt([out,s1,sh,ch,bel,bk],.056,V(0,.2,1).normalize());lbelt([bk,V(-.2,.58,.06),lap,V(-.62,.55,.02),V(-.8,.5,-.2)],.056,V(0,1,.25).normalize());C.innerStrap([V(-.8,.5,-.45),V(-.8,.8,-.45),V(-.795,1.08,-.43)],.04,V(1,0,0))}
  // lorry
  const lorry=new THREE.Group();R.s.add(lorry);mesh(rbox(2.5,2.9,8,.05),lorryM,lorry,0,2.0,0);mesh(rbox(.04,2.8,.02,.01),lorryD,lorry,0,2.0,-4.01);for(const d of[-.62,-.2,.2,.62]){const q=mesh(new THREE.CylinderGeometry(.025,.025,2.6,8),chrome,lorry,d,2.0,-4.04);}
  mesh(rbox(2.3,.12,.12,.03),lorryD,lorry,0,.52,-4.0);for(let i=0;i<10;i++)mesh(new THREE.BoxGeometry(.22,.08,.02),glow(i%2?0xffffff:0xff3040,1.1),lorry,-1.0+i*.222,.55,-4.07,false);
  const brakeM=glow(0xff1a2a,1.3);for(const d of[-1,1]){mesh(rbox(.36,.22,.05,.03),brakeM,lorry,d*.95,.78,-4.03,false);mesh(rbox(.16,.16,.05,.03),glow(0xffa030,1.4),lorry,d*.95,1.02,-4.03,false)}
  for(const z0 of[-3.1,-1.9,2.6])for(const d of[-1,1]){const t=mesh(new THREE.CylinderGeometry(.5,.5,.3,28),tyre,lorry,d*1.0,.5,z0);t.rotation.z=Math.PI/2}mesh(rbox(2.2,.4,7,.05),lorryD,lorry,0,.75,0);
  const lorryLight=new THREE.PointLight(0xff2030,0,18,1.4);lorry.add(lorryLight);lorryLight.position.set(0,.7,-6.5);
  const dashL=new THREE.PointLight(0x7fc8ff,.45,1.6,1.5);car.add(dashL);dashL.position.set(-.38,1.05,.45);
  // driveway (steep drive shot)
  const drive=new THREE.Group();R.s.add(drive);{const g=mesh(new THREE.BoxGeometry(6,.2,16),mat(0x3a3440,{rim:0xffa060,k:.25}),drive,0,-.1,0);g.rotation.x=-.24;const w=mesh(rbox(9,5,.3,.05),mat(0x5a4a5a,{rim:0xffa070,k:.3}),drive,0,4.2,7.4);mesh(rbox(3.2,2.4,.1,.03),mat(0x8a8a96,{rim:0xffffff,k:.2}),drive,0,3.0,7.22);for(let i=0;i<6;i++)mesh(new THREE.BoxGeometry(3.1,.03,.12),trimM,drive,0,2.1+i*.38,7.16);mesh(rbox(.5,.25,.15,.04),lampM,drive,2.3,4.7,7.2,false);const hl=new THREE.PointLight(0xffb060,8,14,1.0);hl.position.set(2.3,4.4,6.4);drive.add(hl);for(let i=0;i<14;i++)mesh(new THREE.SphereGeometry(.35+rnd(i)*.3,10,8),mat(0x1e3a26,{rim:0x6aff9a,k:.25}),drive,-3.4+rnd(i,2)*.4,.2+(-6+i)*.245,-6+i)}
  drive.visible=false;
  let fog0=R.s.fog;
  function road_(T,{scroll=0,d=12,brake=0,pitch=0,drv=false,speed=1,wipe=0}={}){rig.rotation.x=pitch;rig.position.y=0;
    for(let i=0;i<60;i++){o3.position.set(-1.85,.006,((i*6-scroll)%360+360)%360-40);o3.updateMatrix();dash.setMatrixAt(i,o3.matrix)}dash.instanceMatrix.needsUpdate=true;
    lamps.forEach((g,i)=>{g.position.set(3.6,0,((i*24-scroll)%216+216)%216-30)});C.wh.forEach(w=>w.rotation.x=scroll/.33);
    lorry.position.set(0,0,2.15+d+4);brakeM.color.setRGB(1,.1,.16).multiplyScalar(1.3+2.6*brake);lorryLight.intensity=1+6*brake;refl.forEach((q,i)=>{if(i<2){q.position.set(i?.95:-.95,.012,2.15+d-3);q.material.opacity=.12+.28*brake;q.scale.y=1+brake}else{q.position.set(i==2?-.6:.6,.012,6);q.material.opacity=.1}});
    C.wipers.forEach((g,i)=>g.rotation.z=(i?-1:1)*(.15+1.1*Math.abs(Math.sin(wipe))));
    for(const o of[road,dash,edge,verge,lorry,...lamps,...refl])o.visible=!drv;drive.visible=drv;R.s.fog=drv?null:fog0;}
  function doRain(T,camr,on=1){const cp=camr.position;for(let i=0;i<700;i++){let px=cp.x+(rnd(i)-.5)*14,pz=cp.z+(rnd(i,2)-.3)*26,py=(9-((T*11+rnd(i,1)*9)%9));const inCar=Math.abs(px)<1.05&&pz>-2.3&&pz<2.3&&py<1.7;const near=Math.hypot(px-cp.x,py-cp.y,pz-cp.z)<1.4;
      o3.position.set(px,py,pz);o3.scale.setScalar(on&&!inCar&&!near?1:1e-4);o3.updateMatrix();rain.setMatrixAt(i,o3.matrix)}rain.instanceMatrix.needsUpdate=true}
  function interior(on){C.doorL.visible=!on;C.winL.visible=!on;C.pB[0].visible=true;C.pA[0].visible=!on}
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),mat(0x6a3a1a,{rim:0xffb070,k:.6,roughness:.2}),40);drops.frustumCulled=false;rig.add(drops);
  function splash(u){for(let i=0;i<40;i++){const a=rnd(i)*6.28,v=.6+1.2*rnd(i,1);o3.position.set(-.36+Math.cos(a)*v*u*.7,1.15+Math.abs(Math.sin(a))*v*u*.8-2.5*u*u,.62+(rnd(i,3)-.6)*.9*u);o3.scale.setScalar(u>0&&u<.8?.03*(1-u/1.0):1e-4);o3.updateMatrix();drops.setMatrixAt(i,o3.matrix)}drops.instanceMatrix.needsUpdate=true}
  const dR=(T,c,o={})=>{doRain(T,c,o.rain??1);K.shot(R.s,c,o.y||0,o.h||H,o.bloom??.8,o.shake||0,T)};
  // ================= MACRO: inside the reel =================
  const M={s:new THREE.Scene(),c:cam(38)};M.s.background=sky('#050a1c','#101a3a');M.L=lights(M.s,{key:0xffd8a8,ki:1.6,pos:[2.5,2.5,6],rimL:0x38c8ff,rimR:0xffb545,ri:6,amb:0x3a4a8a,ai:1.1});M.L.k.target.position.set(0,-.2,0);
  const mech=new THREE.Group();M.s.add(mech);const metal=mat(0xb4bacb,{rim:0x9fd8ff,k:.6,roughness:.35,metalness:.25}),plate=mat(0x1c2236,{rim:0x5a78ff,k:.4});
  mesh(rbox(2.3,3.1,.08,.04),plate,mech,.15,-.25,-.55);for(const[a,b]of[[-.85,1.15],[1.15,1.15],[-.85,-1.65],[1.15,-1.65]])mesh(new THREE.CylinderGeometry(.05,.05,.06,16),metal,mech,a,b,-.48).rotation.x=Math.PI/2;
  const webM=mat(0x3a7a9a,{rim:0x9ff0ff,k:.8,roughness:.6});const spool=new THREE.Group();spool.position.set(0,.45,0);mech.add(spool);{const s=mesh(new THREE.CylinderGeometry(.5,.5,.72,48),webM,spool);s.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const r=mesh(new THREE.TorusGeometry(.44+i*.012,.004,6,64),trimM,spool,0,0,-.3+i*.15);}const ax=mesh(new THREE.CylinderGeometry(.08,.08,1.0,20),metal,spool);ax.rotation.x=Math.PI/2}
  const toothed=(n,r0,r1,dep)=>{const s=new THREE.Shape();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+.55)/n*Math.PI*2,c=(i+1)/n*Math.PI*2;const P=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];if(i==0)s.moveTo(...P(a,r0));s.lineTo(...P(b,r1));s.lineTo(...P(b+.02,r0));s.lineTo(...P(c,r0))}return new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:2})};
  const gear=mesh(toothed(16,.56,.68,.06),metal,spool,0,0,.38);
  const spring=mesh(new THREE.TorusGeometry(.3,.02,8,48),mat(0xd99a3a,{rim:0xffd08a,k:.5,metalness:.4}),spool,0,0,-.4);
  const strap=mesh(rbox(.04,1.7,.62,.01),webM,mech,-.52,1.3,0);
  const pawl=new THREE.Group();pawl.position.set(.82,-.38,.42);mech.add(pawl);{const s=new THREE.Shape();s.moveTo(0,-.05);s.lineTo(0,.05);s.lineTo(-.42,.1);s.lineTo(-.5,.2);s.lineTo(-.52,.02);s.lineTo(-.4,-.04);s.lineTo(0,-.05);mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:2}),mat(0xff8a3a,{rim:0xffd08a,k:.7}),pawl);mesh(new THREE.CylinderGeometry(.04,.04,.1,16),metal,pawl,0,0,.03).rotation.x=Math.PI/2}
  const pend=new THREE.Group();pend.position.set(.42,-.62,.42);mech.add(pend);const pendW=mat(0xffb545,{rim:0xffe08a,k:.9,metalness:.3,roughness:.3,emissive:0xff8a20,emissiveIntensity:.15});
  mesh(new THREE.CylinderGeometry(.018,.018,.5,10),metal,pend,0,-.25,0);mesh(new THREE.SphereGeometry(.12,28,20),pendW,pend,0,-.55,0);mesh(new THREE.CylinderGeometry(.1,.1,.03,24),metal,pend,0,.06,0);mesh(new THREE.CylinderGeometry(.03,.03,.08,12),metal,pend,0,0,0).rotation.x=Math.PI/2;
  const cup=mesh(new THREE.TorusGeometry(.2,.02,8,32,Math.PI),plate,mech,.42,-1.17,.42);cup.rotation.z=Math.PI;
  const arm2=new THREE.Group();spool.add(arm2);arm2.position.set(.2,0,.47);const armM=mat(0x2fb8e8,{rim:0x9ff0ff,k:.9,emissive:0x1a88c8,emissiveIntensity:0});mesh(rbox(.36,.1,.05,.02),armM,arm2,.18,0,0);mesh(new THREE.SphereGeometry(.075,16,12),armM,arm2,.36,0,0);
  const sparks=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),glow(0xffc060,1.6),60);sparks.frustumCulled=false;M.s.add(sparks);
  function mechSet(T,{swing=0,spin=0,tilt=0,engage=null,arm=0,armGlow=0,red=0,spark=-9,lockAt=null}={}){mech.rotation.z=tilt;pend.rotation.z=swing-tilt;spool.rotation.z=spin;
    const e=engage??cl(Math.abs(swing-0)/.35);pawl.rotation.z=mix(-.42,0,ea(e));arm2.rotation.z=mix(0,.95,ea(arm));armM.emissiveIntensity=armGlow;pendW.emissiveIntensity=.15+.6*red;pendW.color.setHex(red?0xff5a4a:0xffb545);
    const u=T-spark;for(let i=0;i<60;i++){const a=rnd(i)*6.28,v=.8+1.4*rnd(i,1);o3.position.set(.32+Math.cos(a)*v*u,-.17+Math.sin(a)*v*u-1.5*u*u,.5+rnd(i,3)*.2);o3.scale.setScalar(u>0&&u<.5?.012*(1-u/.5):1e-4);o3.updateMatrix();sparks.setMatrixAt(i,o3.matrix)}sparks.instanceMatrix.needsUpdate=true}
  // ================= 2D helpers =================
  const words=(T,y=230)=>{let b=-1;for(const p of PARTS)if(p.t0<=T+.02)b=p.b;if(b<0)return;K.words(PARTS.filter(p=>p.b==b).map(p=>[p.s,p.c,p.t0]),T,y)};
  const black=(a=1)=>{x.fillStyle=`rgba(3,2,8,${a})`;x.fillRect(0,0,W,H)};
  function tracker(y,d,T,{lab='',state=0}={}){const h=H-y;x.save();x.fillStyle='#0a0d20';x.globalAlpha=.92;x.fillRect(0,y,W,h);x.globalAlpha=1;const col=state==3?'#5fe08a':d>7?'#5fe08a':d>3.5?'#ffcf70':'#ff4d5a';
    if(col=='#ff4d5a'){const g=x.createRadialGradient(540,y+h/2,60,540,y+h/2,600);g.addColorStop(0,'rgba(255,40,60,0)');g.addColorStop(1,`rgba(255,40,60,${.25+.15*Math.sin(T*14)})`);x.fillStyle=g;x.fillRect(0,y,W,h)}
    const L=110,Rr=900,yy=y+h*.56,lx=Rr,cx=mix(Rr-40,L,cl(d/12));x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<=24;i++)x.fillRect(L+(Rr-L)*i/24-1,yy-(i%2?10:20),2,i%2?20:40);
    x.shadowColor=col;x.shadowBlur=28;x.fillStyle=col;x.fillRect(cx+30,yy-3,Math.max(0,lx-cx-30),6);x.beginPath();x.roundRect(cx-34,yy-20,64,40,12);x.fill();x.fillStyle='#e8e6ee';x.shadowColor='#ff3040';x.beginPath();x.roundRect(lx,yy-34,70,68,6);x.fill();x.fillStyle='#ff3040';x.fillRect(lx+2,yy-30,8,18);x.fillRect(lx+2,yy+12,8,18);x.shadowBlur=0;
    x.font='50px Anton';x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle=col;x.fillText(lab,L,y+h*.3);x.textAlign='right';x.fillStyle='#fff';x.font='64px Anton';x.fillText((d<1?d.toFixed(1):Math.round(d))+' M',Rr+60,y+h*.3);x.restore();K.line(y)}
  function stamp(t,x0,y0,h){if(t<0)return;const k=t<.16?mix(2.6,1,ea(t/.16)):1,sq=t<.16?1:1-.14*Math.exp(-(t-.16)*14);x.save();x.translate(x0,y0);x.rotate(-.1);x.scale(k*(2-sq),k*sq);x.globalAlpha=cl(t/.06);x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=30;x.drawImage(logo,-h/2,-h/2,h,h);x.restore();
    if(t>.16&&t<.7){const u=(t-.16)/.54;x.save();x.strokeStyle=`rgba(255,207,112,${1-u})`;x.lineWidth=10*(1-u);x.beginPath();x.arc(x0,y0,h*.5+u*220,0,7);x.stroke();for(let i=0;i<14;i++){const a=i/14*6.28+.3;x.fillStyle=`rgba(255,138,61,${1-u})`;x.fillRect(x0+Math.cos(a)*(h*.5+u*300),y0+Math.sin(a)*(h*.5+u*300),12,12)}x.restore()}}
  // distance to the lorry over the story
  const DT=[[6.6,12],[13,10.5],[21,8.5],[27,7],[31,5.2],[35,4],[38,3],[39.8,2],[41.45,1],[43.6,.4]];const dist=T=>{if(T<=6.6)return 12;for(let i=1;i<DT.length;i++)if(T<DT[i][0])return mix(DT[i-1][1],DT[i][1],(T-DT[i-1][0])/(DT[i][0]-DT[i-1][0]));return .4};
  const ST={hook:0};
  // ================= THE FILM =================
  return T=>{splash(-1);x.globalAlpha=1;x.filter='none';her.r.visible=true;C.pB[0].visible=true;ctail.color.setRGB(1,.12,.18).multiplyScalar(1.2);const c=R.c;c.fov=34;M.c.fov=38;
    if(T<3.0){ // HOOK: imagine it didn't lock. Thrown forward, belt pouring out, coffee + bag fly; cut to black before the wheel
      const u=T,thr=.3+.7*ea(cl(u/2.6));interior(true);road_(T,{scroll:T*14,d:mix(4,1.2,u/3),brake:1,pitch:.05,wipe:T*3});
      pose({lean:.25+.75*thr,fwd:.42*thr,fear:.75+.25*cl(u*4),arms:'fly',t:T,hair:.35*thr,belt:.9*thr});
      const cu=sg(u,0,.4);C.cup.position.set(mix(-.15,-.42,cu),mix(.85,1.2,cu)-.6*Math.max(0,u-.45)**2,mix(.45,.72,cu));C.cup.rotation.set(cu*2.2,0,cu*.8);
      const bu=ea(cl(u/.3)),af=Math.max(0,u-.3);C.bag.position.set(mix(.05,-.36,bu)+.7*af,mix(1.0,1.12,bu)+.7*af-2.2*af*af,mix(.38,.44,bu)+.3*af);C.bag.rotation.set(bu*1.4+af*3,bu*.6,af*2);splash(T-.3);
      const sh=(u>.3&&u<.6)?.03*(1-(u-.3)/.3):.008;
      if(T<1.1){aim(c,[-1.95,1.3,1.35],[-.3,1.08,.05]);c.fov=40;dR(T,c,{shake:sh});}
      else if(T<2.2){aim(c,[-.42,1.22,1.85],[-.38,1.12,-.1]);c.fov=42;dR(T,c,{shake:.01});}
      else{const q=T-2.2;her.r.visible=false;aim(c,[-.38,1.3-.1*q,.1+.22*q],[-.38,1.0,.8]);c.fov=58;dR(T,c,{shake:.015+.02*q});}
      K.grade(T);words(T);if(T<.6){K.flash(T-.3,'255,240,220',.35,.2)}
      if(T>2.85)black(sg(T,2.85,3.0));
    }
    else if(T<3.25){black()}
    else if(T<6.5){ // TWO SECONDS EARLIER: calm
      C.cup.position.set(-.05,.62,.3);C.cup.rotation.set(0,0,0);C.bag.position.set(.38,.62,-.05);C.bag.rotation.set(0,0,0);road_(T,{scroll:T*17,d:12,brake:0,wipe:T*2.2});
      if(T<4.95){const q=T-3.25;interior(true);pose({lean:.02+.1*sg(q,.5,1.2),reach:sg(q,.4,1.0),fear:0,t:T,lx:.4,ly:-.2,turn:.12*sg(q,.4,1)});aim(c,[-2.0,1.25,-.9+.15*q],[-.3,1.0,.25]);dR(T,c,{h:1400});K.grade(T,.45);tracker(1400,12,T,{lab:'LORRY AHEAD'})}
      else{interior(false);pose({lean:0,t:T});aim(c,[1.9,2.7,-7.4+.3*(T-4.95)],[-.2,1.0,6]);dR(T,c);K.grade(T,.45)}
      words(T);if(T>6.42)black(sg(T,6.42,6.5));
    }
    else if(T<6.6){black()}
    else if(T<8.8){ // DROP: its brakes flare
      const q=T-6.6;interior(false);road_(T,{scroll:T*17,d:mix(12,11.3,q/2.2),brake:sg(q,0,.08),wipe:T*3});pose({lean:.05,t:T,fear:sg(q,.6,1.2)});
      aim(c,[.55,1.05,1.9+.25*q],[0,1.1,14]);c.fov=40;dR(T,c,{bloom:1.05,shake:.02*Math.exp(-q*3)});K.grade(T,.5);K.flash(q,'255,60,70',.7,.35);if(T>=7.08)words(T)}
    else if(T<9.9){ // foot stamps the brake
      const q=T-8.8,s=sg(q,.05,.3);interior(false);road_(T,{scroll:T*15,d:dist(T),brake:1,pitch:.05*s});ctail.color.setRGB(1,.12,.18).multiplyScalar(1.2+3*s);pose({lean:.12*s,fear:.8,t:T});
      aim(c,[-1.4,1.0,-7.2+.3*q],[0,.8,0]);c.fov=36;dR(T,c,{shake:.02*(s>.9?Math.exp(-(q-.3)*5):0)});K.grade(T);words(T)}
    else if(T<10.75){ // close-up 1: her face, red light on it
      const q=T-9.9;interior(true);road_(T,{scroll:T*14,d:dist(T),brake:1,pitch:.05});pose({lean:.2+.1*q,fear:1,t:T,ly:.3,hair:.1});aim(c,[-.15,1.35,1.35],[-.38,1.2,.0]);c.fov=32;dR(T,c,{shake:.006});K.grade(T);words(T)}
    else if(T<13.15){ // side slow-mo: car pitches, she lurches; tracker
      const q=T-10.75;interior(true);road_(T,{scroll:T*12,d:dist(T),brake:1,pitch:.06});pose({lean:.15+.35*sg(q,0,1.6),fwd:.04*sg(q,0,1.6),fear:1,t:T,belt:.0});
      aim(c,[-2.6,1.2,-.25-.15*q],[-.3,.95,.3]);dR(T,c,{h:1500});K.grade(T);tracker(1500,dist(T),T,{lab:'BRAKING'});words(T)}
    else if(T<15.55){ // x-ray: the belt glows, run down to the reel
      const q=T-13.15,u=sg(q,0,.5);interior(true);road_(T,{scroll:T*12,d:dist(T),brake:1,pitch:.06});pose({lean:.5,fwd:.04,fear:1,t:T});beltM.emissiveIntensity=1.6*u;C.reelG.material.color.setRGB(.5,1.4,1.8).multiplyScalar(.5+.5*u);C.reelG.visible=true;
      R.L.k.intensity=28*1.2*(1-.75*u);C.pB[0].visible=false;aim(c,[-2.6,mix(1.25,1.0,ea(q/2.4)),mix(-.3,-.5,ea(q/2.4))],[mix(-.4,-.7,ea(q/2.4)),mix(1.0,.7,ea(q/2.4)),mix(.2,-.3,ea(q/2.4))]);dR(T,c);R.L.k.intensity=28*1.2;beltM.emissiveIntensity=0;C.reelG.visible=false;K.grade(T);words(T)}
    else if(T<17.55){ // close-up 2: shoulder + belt, her hand grabs it
      const q=T-15.55;interior(true);road_(T,{scroll:T*11,d:dist(T),brake:1,pitch:.06});pose({lean:.55,fwd:.05,fear:1,t:T,arms:'belt',lx:-.6,ly:-.4});aim(c,[.25,1.28,.95],[-.5,1.05,-.05]);c.fov=36;dR(T,c);K.grade(T);words(T)}
    else if(T<23.6&&!(T>=21.08&&T<23.6)){ // macro reel reveal, the weight hangs free
      const q=T-17.55;mechSet(T,{swing:.03*Math.sin(T*2.4)});if(T<19.84){aim(M.c,[mix(3.0,1.3,ea(q/2.3)),mix(1.5,-.1,ea(q/2.3)),mix(4.8,4.3,ea(q/2.3))],[.2,-.3,0])}else{const r=T-19.84;aim(M.c,[.75,-.95,2.0-.12*r],[.42,-1.05,.42])}
      K.shot(M.s,M.c,0,H,.9);K.grade(T);words(T)}
    else if(T<23.6){ // split: car braking (top) / the weight swings forward (bottom)
      const q=T-21.08,sw=.42*sg(q,.6,1.3);interior(false);road_(T,{scroll:T*10,d:dist(T),brake:1,pitch:.07});pose({lean:.4,t:T,fear:1});aim(c,[-4.5,1.6,1.6],[0,.9,1.8]);dR(T,c,{h:960});
      mechSet(T,{swing:sw});aim(M.c,[.6,-.75,2.6],[.42,-.95,.42]);K.shot(M.s,M.c,960,960,.9);K.line(960);K.grade(T);words(T)}
    else if(T<26.58){ // the pawl kicked into the teeth
      const q=T-23.6,sw=.42+.05*Math.sin(q*3),e=sg(q,.9,1.55);mechSet(T,{swing:sw,engage:e,spin:-.15*sg(q,0,1.5),spark:25.15});aim(M.c,[.55+.2*q,-.1,3.1-.25*q],[.35,-.25,.3]);K.shot(M.s,M.c,0,H,.95,q>1.55&&q<1.9?.02:0,T);K.grade(T);if(q>1.55)K.flash(q-1.55,'255,200,120',.4,.2);words(T)}
    else if(T<27.9){ // close-up 3: LOCKED, she stops against the belt
      const q=T-26.58,b=Math.exp(-q*4)*Math.sin(q*14);interior(true);road_(T,{scroll:T*9,d:dist(T),brake:1,pitch:.06});pose({lean:.42+.05*b,fwd:.03,fear:.7,t:T,shut:.3});
      aim(c,[-.1,1.2,1.45],[-.42,1.05,.0]);c.fov=40;beltM.emissiveIntensity=.9*Math.exp(-q*1.5);dR(T,c,{shake:.012*Math.exp(-q*4)});beltM.emissiveIntensity=0;K.grade(T);words(T)}
    else if(T<29.44){ // exterior side: nose dips, the lorry close; tracker
      const q=T-27.9;interior(false);road_(T,{scroll:T*8,d:dist(T),brake:1,pitch:.065});pose({lean:.4,t:T,fear:.8});aim(c,[-3.2,4.6,-5.5],[0,.6,4.2]);dR(T,c,{h:1500});K.grade(T);tracker(1500,dist(T),T,{lab:'BRAKING'});words(T)}
    else if(T<31.2){ // tyre on the wet road, locked, spray
      const q=T-29.44;interior(false);road_(T,{scroll:T*8,d:dist(T),brake:1,pitch:.065});C.wh.forEach(w=>w.rotation.x=0);pose({lean:.4,t:T});aim(c,[-2.1,.35,3.1],[-.8,.32,1.3]);c.fov=40;dR(T,c,{shake:.008});
      for(let i=0;i<40;i++){}K.grade(T);words(T)}
    else if(T<32.96){ // top-down: sliding towards the lorry
      const q=T-31.2;interior(false);road_(T,{scroll:T*7,d:dist(T),brake:1,pitch:.06});pose({lean:.4,t:T});c.up.set(0,0,1);aim(c,[0,14,3.6],[0,0,3.7]);c.fov=42;dR(T,c,{h:1500});c.up.set(0,1,0);K.grade(T);tracker(1500,dist(T),T,{lab:'SLIDING'});words(T)}
    else if(T<34.83){ // what if the weight stuck? it glows red, frozen
      const q=T-32.96;mechSet(T,{swing:0,red:.5+.5*Math.sin(q*12),engage:0});aim(M.c,[.9,-.7,2.4],[.42,-.95,.42]);K.shot(M.s,M.c,0,H,.9);K.grade(T);words(T)}
    else if(T<38.0){ // second lock: the spool spins, the arm flies out
      const q=T-34.83,sp=q*9-4*sg(q,1.6,2.6)*q;const a=sg(q,1.2,1.7);mechSet(T,{swing:0,engage:0,spin:-Math.min(q,1.7)*7,arm:a,armGlow:1.5*a,spark:36.55});aim(M.c,[.9,.1,5.0],[.2,-.2,0]);K.shot(M.s,M.c,0,H,.95,q>1.7&&q<2?.015:0,T);K.grade(T);if(q>1.7)K.flash(q-1.7,'120,220,255',.35,.2);words(T)}
    else if(T<39.78){ // dip: close-up 4, her face lit red
      const q=T-38;interior(true);road_(T,{scroll:T*4,d:dist(T),brake:1,pitch:.05});R.L.k.intensity=10;pose({lean:.38,fear:1,t:T,ly:.2});aim(c,[-.2,1.36,1.4],[-.38,1.22,.05]);c.fov=30;dR(T,c,{bloom:1.0});R.L.k.intensity=28*1.2;K.grade(T,.6);black(.35);words(T);tracker(1560,dist(T),T,{lab:'SLIDING'})}
    else if(T<41.43){ // POV: the lorry fills the windscreen
      const q=T-39.78;interior(true);road_(T,{scroll:T*3,d:dist(T),brake:1,pitch:.05,wipe:T*2});pose({lean:.38,t:T});her.r.visible=false;aim(c,[-.38,1.3,-.05],[-.38,1.25,6]);c.fov=50;dR(T,c,{bloom:1.1});K.grade(T,.6);black(.45);words(T);tracker(1560,dist(T),T,{lab:'SLIDING'})}
    else if(T<44.0){ // near-black: only the brake lights and the tracker
      const q=T-41.43;interior(false);road_(T,{scroll:T*1,d:dist(T),brake:1,pitch:.05});pose({lean:.38,t:T});aim(c,[-1.4,1.0,-3.2],[0,1.0,4]);c.fov=36;dR(T,c,{bloom:1.2});black(.72);K.grade(T,.6);words(T);tracker(1560,dist(T),T,{lab:'SLIDING'})}
    else if(T<45.72){ // SECOND DROP: she stops. Bright side wide, nose bounces back
      const q=T-44,b=Math.exp(-q*3)*Math.sin(q*9);interior(false);road_(T,{scroll:0,d:.4,brake:1,pitch:.05*b});pose({lean:.25-.2*sg(q,0,.5),t:T,fear:.4});R.L.k.intensity=30;aim(c,[-5.2,1.7,1.6-.2*q],[0,1.0,2.4]);dR(T,c,{h:1500,bloom:.8,shake:.02*Math.exp(-q*5)});R.L.k.intensity=28*1.2;K.grade(T);K.flash(q,'255,230,190',.35,.25);tracker(1500,.4,T,{lab:'STOPPED',state:3});words(T)}
    else if(T<48.58){ // close-up 5: she exhales; logo stamp on 'built like that'
      const q=T-45.72;interior(true);road_(T,{scroll:0,d:.4,brake:1});pose({lean:-.05,t:T,fear:.1,shut:1-sg(q,1.4,1.9),ly:.4,nod:-.3});aim(c,[.05,1.3,1.35],[-.4,1.15,-.1]);c.fov=36;dR(T,c);K.grade(T);words(T);stamp(T-46.35,540,1300,430)}
    else if(T<50.98){ // the belt is loose again: she leans for her bag, it slides out
      const q=T-48.58;interior(true);road_(T,{scroll:0,d:.4,brake:1});pose({lean:.05+.35*sg(q,.3,1.4),t:T,turn:.3*sg(q,.3,1.4),reach:1,lx:.8,ly:-.5,belt:.5*sg(q,.3,1.4)});C.bag.position.set(.3,.25,.3);C.bag.rotation.set(1.2,.4,0);aim(c,[-1.95,1.3,1.35],[-.3,1.05,.05]);c.fov=40;dR(T,c);K.grade(T);words(T)}
    else if(T<52.98){ // the weight swings back, the pawl drops away
      const q=T-50.98,sw=.42*(1-sg(q,.1,.9))+.05*Math.exp(-q)*Math.sin(q*8);mechSet(T,{swing:sw});aim(M.c,[-.1,-.3,3.0],[.35,-.45,.3]);K.shot(M.s,M.c,0,H,.85);K.grade(T);words(T)}
    else if(T<55.62){ // the steep drive: parked nose-up. Wide, then she leans and the belt stops her dead
      const q=T-52.98;road_(T,{drv:true,scroll:0,d:30,brake:0,pitch:-.24});R.L.k.intensity=36;
      if(q<1.35){interior(false);pose({lean:.05,t:T});aim(c,[5.6,2.4,4.2],[0,1.2,.4]);c.fov=40;dR(T,c,{rain:0})}
      else{const r=q-1.35,j=Math.min(.22,.9*r);interior(true);pose({lean:.02+j,t:T,fear:.3*sg(r,.2,.35),lx:.6,ly:-.4});aim(c,[-1.95,1.45,1.25],[-.3,1.1,.05]);c.fov=40;dR(T,c,{rain:0,shake:r>.24&&r<.4?.01:0})}
      R.L.k.intensity=28*1.2;K.grade(T);words(T)}
    else if(T<59.14){ // the weight tips: it thinks you're crashing
      const q=T-55.62,tl=-.38*sg(q,.1,.9);mechSet(T,{tilt:tl,swing:0,engage:sg(q,.6,1.1),red:sg(q,.8,1.2)*.6});aim(M.c,[.5,-.3,3.6],[.3,-.4,.2]);K.shot(M.s,M.c,0,H,.9);K.grade(T);words(T)}
    else { // QUESTION alone, over the opening set seconds before it happens (loops into frame 0)
      const q=T-59.14;interior(true);C.cup.position.set(-.05,.62,.3);C.cup.rotation.set(0,0,0);C.bag.position.set(.38,.62,-.05);C.bag.rotation.set(0,0,0);road_(T,{scroll:T*14,d:mix(9,4.6,q/4.7),brake:sg(q,3.6,4.5),wipe:T*2.5});pose({lean:.05,t:T,fear:sg(q,3.8,4.6)});
      aim(c,[-1.95,1.3,1.35],[-.3,1.08,.05]);c.fov=40;dR(T,c);K.grade(T,.65);black(.45*(1-sg(q,3.6,4.6)));words(T,330)}
  }}
