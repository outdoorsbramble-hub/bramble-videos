// ep37 Why do car side windows shatter into cubes? WILDCARD: "YOU'RE IN THE SEAT", a first-person survival GAME (cine kit).
// Locked hook (imagine: car in a river, door won't open, windscreen won't break) over the pre-drop; DROP 8.0 s turns the camera into YOUR eyes;
// three timed A/B choices with a 3-2-1 ring; the wrong pick plays first; the answer (laminated windscreen keeps you in, tempered side glass bursts
// into blunt cubes so you get out) lands on the second drop at 40.0 s. Live WATER LEVEL tracker. Bar 2.667 s (90 BPM).
import {THREE,Hero,mat,glow,sky,lights,mesh,rbox,V,cl,ea,sg,mix,rnd,W,H} from '/engine/cine/cine.js';
const EP='/episodes/ep37-car-windows';
const VO=await (await fetch(EP+'/voice/vo.json')).json(),BJ=await (await fetch(EP+'/voice/beat.json')).json();
export const DUR=VO.end;
const PARTS=[];{let k=0,b=-1;BJ.lines.forEach((l,i)=>{if(l.blk||i==0)b++;for(const p of l.cap.split('|')){const r=VO.lines[k++];let c='w',s=p.trim();const m=s.match(/^([rg]):(.*)$/);if(m){c=m[1];s=m[2]}PARTS.push({s,c,t0:b==0&&i==0?-1:r.t0,b,q:r.q})}})}
export default async function(K){
  const x=K.x,cam=(f=34)=>new THREE.PerspectiveCamera(f,.5625,.03,400),aim=(c,p,q)=>{c.position.set(...p);c.up.set(0,1,0);c.lookAt(...q)};
  const logo=new Image();logo.src='/brand/avatar_800.png';await logo.decode();
  const o3=new THREE.Object3D();
  // ---------------- materials ----------------
  const trimM=mat(0x16161e,{rim:0x5a78ff,k:.3,roughness:.5}),cabin=mat(0x2c2a30,{rim:0xffb070,k:.3,roughness:.75}),seatM=mat(0x3a3440,{rim:0xffb070,k:.35,roughness:.85}),
    chrome=mat(0xc0c4d0,{rim:0xffffff,k:.4,roughness:.25,metalness:.6}),tyre=mat(0x121216,{rim:0x5a6aa0,k:.25,roughness:.85}),
    glassM=()=>new THREE.MeshStandardMaterial({color:0x2a4050,roughness:.05,metalness:.3,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide}),
    headM=glow(0xfff2d0,1.8),tailM=glow(0xff2030,1.1),dialM=glow(0x5fd8ff,1.4),screenM=glow(0x7fa8ff,1.0);
  const pil=(par,a,b,m,r=.045)=>{const d=V(...b).sub(V(...a)),q=mesh(new THREE.CylinderGeometry(r,r,d.length(),10),m,par);q.position.copy(V(...a).add(V(...b)).multiplyScalar(.5));q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
  // crack web on a canvas: radial cracks + rings from an impact point, revealed by p (0..1)
  function crackTex(seed,cx=.5,cy=.5){const c=Object.assign(document.createElement('canvas'),{width:512,height:512}),g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;let last=-1;
    const R=[];for(let i=0;i<22;i++){const a=i/22*6.283+rnd(i,seed)*.25,pts=[[cx*512,cy*512]];let px=cx*512,py=cy*512,aa=a;for(let k=0;k<9;k++){aa+=(rnd(i*9+k,seed+1)-.5)*.5;const L=18+rnd(i*9+k,seed+2)*34;px+=Math.cos(aa)*L;py+=Math.sin(aa)*L;pts.push([px,py])}R.push(pts)}
    return{t,draw(p){p=cl(p);if(Math.abs(p-last)<.004)return;last=p;g.clearRect(0,0,512,512);g.lineCap='round';
      for(const pts of R){const n=Math.max(1,Math.floor(pts.length*p));g.strokeStyle='rgba(235,248,255,.95)';g.lineWidth=2.2;g.beginPath();g.moveTo(...pts[0]);for(let k=1;k<n;k++)g.lineTo(...pts[k]);g.stroke()}
      for(let r=1;r<=6;r++){if(p<r/7)break;g.strokeStyle=`rgba(225,240,255,${.75-.08*r})`;g.lineWidth=1.6;g.beginPath();for(let i=0;i<=22;i++){const q=R[i%22],k=Math.min(r+1,q.length-1);const [a,b]=q[k];i?g.lineTo(a,b):g.moveTo(a,b)}g.stroke()}
      const gr=g.createRadialGradient(cx*512,cy*512,0,cx*512,cy*512,40*p);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,512,512);t.needsUpdate=true}}}
  // ---------------- a car (front +z), returns parts ----------------
  function buildCar(par,col,rimc=0xffb070){const car=new THREE.Group();par.add(car);const paint=mat(col,{rim:rimc,k:.5,roughness:.32,metalness:.25}),C={car,paint};
    C.floor=mesh(rbox(1.76,.08,3.0,.03),cabin,car,0,.16,-.2);
    C.doorL=mesh(rbox(.07,.62,2.9,.03),paint,car,-.88,.6,-.25);C.doorR=mesh(rbox(.07,.62,2.9,.03),paint,car,.88,.6,-.25);
    for(const d of[-1,1]){mesh(rbox(.02,.035,2.6,.01),chrome,car,d*.92,.8,-.25);for(const z of[.15,-.75])mesh(rbox(.035,.045,.17,.015),chrome,car,d*.935,.74,z);
      const mi=new THREE.Group();mi.position.set(d*.95,1.0,.62);car.add(mi);mesh(rbox(.2,.12,.07,.03),paint,mi,d*.06,0,0);mesh(new THREE.PlaneGeometry(.15,.08),mat(0x8aa0b8,{metalness:.8,roughness:.1,k:.2}),mi,d*.06,0,-.04).rotation.y=Math.PI;
      mesh(rbox(.06,.38,.6,.05),trimM,car,d*.89,.42,1.38);mesh(rbox(.06,.38,.6,.05),trimM,car,d*.89,.42,-1.42)}
    const front=mesh(rbox(1.82,.56,1.32,.14),paint,car,0,.6,1.5);front.rotation.x=.05;C.bonnet=mesh(rbox(1.72,.06,1.22,.03),paint,car,0,.9,1.45);C.bonnet.rotation.x=.09;
    mesh(rbox(1.0,.012,.9,.004),trimM,car,0,.935,1.45).rotation.x=.09;
    mesh(rbox(1.82,.64,.85,.12),paint,car,0,.63,-1.76);mesh(rbox(1.86,.2,.25,.08),trimM,car,0,.38,2.12);mesh(rbox(1.86,.2,.22,.08),trimM,car,0,.38,-2.16);
    const gr=mesh(rbox(1.0,.18,.05,.03),trimM,car,0,.6,2.18);for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.92,.012,.02),chrome,car,0,.53+i*.035,2.205,false);
    mesh(rbox(.5,.11,.02,.01),mat(0xf0f0e8,{k:.1}),car,0,.38,2.25);
    for(const d of[-1,1]){mesh(rbox(.42,.12,.05,.04),headM,car,d*.62,.74,2.15,false);mesh(rbox(.36,.13,.05,.04),tailM,car,d*.64,.8,-2.18,false)}
    C.wh=[];for(const[x0,z0]of[[-.8,1.38],[.8,1.38],[-.8,-1.42],[.8,-1.42]]){const g=new THREE.Group();g.position.set(x0,.33,z0);car.add(g);const t=mesh(new THREE.CylinderGeometry(.33,.33,.22,32),tyre,g);t.rotation.z=Math.PI/2;const r=mesh(new THREE.CylinderGeometry(.2,.2,.235,24),chrome,g);r.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const s=mesh(new THREE.BoxGeometry(.24,.04,.06),trimM,g);s.position.x=Math.sign(x0)*.12;s.rotation.x=i*1.2566}C.wh.push(g)}
    C.roof=mesh(rbox(1.62,.08,1.75,.03),paint,car,0,1.56,-.55);
    C.pA=[pil(car,[-.8,.92,.88],[-.78,1.55,.3],paint),pil(car,[.8,.92,.88],[.78,1.55,.3],paint)];C.pB=[pil(car,[-.82,.9,-.45],[-.79,1.55,-.45],paint,.05),pil(car,[.82,.9,-.45],[.79,1.55,-.45],paint,.05)];pil(car,[-.8,.95,-1.33],[-.78,1.55,-1.15],paint);pil(car,[.8,.95,-1.33],[.78,1.55,-1.15],paint);
    C.wsc=mesh(new THREE.PlaneGeometry(1.56,.86),glassM(),car,0,1.24,.6,false);C.wsc.rotation.x=-.82;
    C.ck=crackTex(3,.38,.55);C.wck=mesh(new THREE.PlaneGeometry(1.56,.86),new THREE.MeshBasicMaterial({map:C.ck.t,transparent:true,depthWrite:false,side:THREE.DoubleSide}),car,0,1.235,.592,false);C.wck.rotation.x=-.82;C.wck.renderOrder=3;
    mesh(new THREE.PlaneGeometry(1.5,.62),glassM(),car,0,1.25,-1.25,false).rotation.x=.7;
    // side windows: front pane (driver: the one we break) and rear pane per side
    C.win={};for(const d of[-1,1]){const f=mesh(new THREE.PlaneGeometry(.92,.58),glassM(),car,d*.82,1.22,.03,false);f.rotation.y=Math.PI/2;const r=mesh(new THREE.PlaneGeometry(.86,.58),glassM(),car,d*.82,1.22,-.92,false);r.rotation.y=Math.PI/2;C.win[d]=[f,r]}
    C.sck=crackTex(7,.18,.78);C.sideCk=mesh(new THREE.PlaneGeometry(.92,.58),new THREE.MeshBasicMaterial({map:C.sck.t,transparent:true,depthWrite:false,side:THREE.DoubleSide}),car,-.825,1.22,.03,false);C.sideCk.rotation.y=Math.PI/2;C.sideCk.visible=false;
    // interior
    mesh(rbox(1.72,.26,.46,.06),cabin,car,0,.86,.72);mesh(rbox(1.6,.08,.2,.03),trimM,car,0,1.0,.55);
    for(const d of[-.48,-.28]){const q=mesh(new THREE.CircleGeometry(.06,28),dialM,car,d,.93,.48,false);q.rotation.y=Math.PI;q.rotation.x=.3}
    const scr=mesh(new THREE.PlaneGeometry(.26,.15),screenM,car,.02,.95,.5,false);scr.rotation.y=Math.PI;scr.rotation.x=.3;C.scr=scr;
    for(const xv of[-.62,-.1,.12,.62]){const v=mesh(rbox(.1,.05,.02,.01),trimM,car,xv,.92,.5,false);v.rotation.x=.3}
    pil(car,[-.38,.86,.62],[-.38,.95,.44],trimM,.03);C.wheel=new THREE.Group();C.wheel.position.set(-.38,.97,.4);C.wheel.rotation.x=-.42;car.add(C.wheel);mesh(new THREE.TorusGeometry(.18,.024,12,40),trimM,C.wheel);mesh(new THREE.CylinderGeometry(.055,.055,.04,20),trimM,C.wheel).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const s=mesh(new THREE.BoxGeometry(.16,.025,.02),trimM,C.wheel);s.rotation.z=Math.PI/2+i*2.094;s.position.x=-Math.sin(i*2.094)*.09;s.position.y=Math.cos(i*2.094)*-.09}
    mesh(rbox(.26,.32,.9,.05),cabin,car,0,.36,.05);
    for(const xs of[-.38,.38]){mesh(rbox(.54,.14,.56,.06),seatM,car,xs,.49,-.12);const bk=mesh(rbox(.54,.8,.13,.06),seatM,car,xs,.9,-.5);bk.rotation.x=-.2;mesh(rbox(.3,.2,.1,.04),seatM,car,xs,1.37,-.6)}
    mesh(rbox(1.5,.14,.5,.06),seatM,car,0,.49,-1.0);mesh(rbox(1.5,.7,.12,.06),seatM,car,0,.88,-1.3).rotation.x=-.18;
    // driver door inside: armrest, window switches, door pocket, handle
    const dp=new THREE.Group();dp.position.set(-.83,0,0);car.add(dp);mesh(rbox(.1,.07,.6,.03),cabin,dp,.06,.78,.05);mesh(rbox(.09,.02,.2,.01),mat(0x101014,{rim:0x7fe3ff,k:.4}),dp,.08,.815,.12);C.sw=[];for(let i=0;i<4;i++){C.sw.push(mesh(rbox(.045,.025,.035,.008),mat(0x3a3a44,{rim:0xffffff,k:.5}),dp,.08,.832,.2-i*.05))}
    C.led=mesh(new THREE.SphereGeometry(.009,8,6),glow(0xff3040,1.4),dp,.08,.85,.2,false);mesh(rbox(.07,.12,.42,.02),cabin,dp,.05,.42,.15);C.hdl=mesh(rbox(.03,.04,.12,.012),chrome,dp,.06,.92,.3);
    C.buckle=mesh(rbox(.05,.09,.04,.012),chrome,car,-.12,.6,-.05);C.btn=mesh(rbox(.035,.015,.03,.006),glow(0xff4050,1.2),car,-.12,.65,-.05,false);
    C.phone=new THREE.Group();car.add(C.phone);C.phone.position.set(.05,1.03,.52);C.phone.rotation.set(-.35,Math.PI,0);mesh(rbox(.075,.15,.01,.008),trimM,C.phone);C.phoneS=mesh(new THREE.PlaneGeometry(.066,.138),glow(0x7fe08a,1.0),C.phone,0,0,.006,false);
    // water inside the cabin (level set per frame)
    C.wIn=mesh(new THREE.PlaneGeometry(1.66,2.9).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x4a4428,roughness:.1,metalness:.4,transparent:true,opacity:.85}),car,0,.2,-.2,false);C.wIn.visible=false;
    C.inLevel=h=>{C.wIn.visible=h>.01;C.wIn.position.y=.2+h};
    return C}
  // ---------------- seated pose for a Hero in a car seat ----------------
  function seat(h,H0,o={}){const {lean=0,fear=0,arms='rest',t=0,turn=0,side=0,hair=0,lx=0,ly=0,shut=0,hy=0}=o;h.r.position.copy(H0);h.r.position.z+=.04*Math.max(0,lean);
    h.leg(0,-1.42,.05,1.05);h.leg(1,-1.36,.1,1.0);h.sp.rotation.set(-.2+lean,turn,side);h.hd.rotation.set(-.3*lean,.15*turn+hy,0);h.face(fear,shut,lx,ly);h.float(t,hair);
    const w=Math.sin(t*9);
    if(arms=='wheel'){h.arm(0,-1.25,.22,.55);h.arm(1,-1.2,.2,.6)}
    else if(arms=='shield'){h.arm(0,-2.3+.15*w,.35,1.9);h.arm(1,-2.2-.15*w,.4,1.8)}
    else if(arms=='hammer'){const k=Math.max(0,Math.sin(t*11));h.arm(0,-1.0,.2,.4);h.arm(1,-1.9+.55*k,.05,1.5-1.1*k)}
    else if(arms=='shove'){const k=.5+.5*Math.sin(t*10);h.arm(0,-.55-.25*k,1.15,.35);h.arm(1,-1.4,-.35,1.2)}
    else if(arms=='grab'){h.arm(0,-1.5+.2*w,.5,.8);h.arm(1,-1.6-.2*w,.3,.9)}
    else h.arm(0,-.3,.15,.6),h.arm(1,-.3,.15,.6)}
  // ---------------- spray: instanced droplets ----------------
  function Spray(par,n,col,sz=.03){const sg_=new THREE.SphereGeometry(1,8,6);sg_.scale(1,3.2,1);const m=new THREE.InstancedMesh(sg_,new THREE.MeshStandardMaterial({color:col,roughness:.05,metalness:.1,transparent:true,opacity:.7,emissive:col,emissiveIntensity:.25}),n);m.frustumCulled=false;par.add(m);
    return(u,org,dir,spread=.6,sp=3,gv=4.5,k=0)=>{for(let i=0;i<n;i++){const ui=u-rnd(i,k+5)*.25;const d=V(dir[0]+(rnd(i,k+1)-.5)*spread,dir[1]+(rnd(i,k+2)-.5)*spread,dir[2]+(rnd(i,k+3)-.5)*spread).normalize().multiplyScalar(sp*(.5+rnd(i,k+4)));
      o3.position.set(org[0]+d.x*ui,org[1]+d.y*ui-gv*ui*ui,org[2]+d.z*ui);const vel=V(d.x,d.y-2*gv*ui,d.z).normalize();o3.quaternion.setFromUnitVectors(V(0,1,0),vel);o3.scale.setScalar(ui>0&&ui<1.1?sz*(1-.6*ui/1.1):1e-4);o3.updateMatrix();m.setMatrixAt(i,o3.matrix)}m.instanceMatrix.needsUpdate=true}}
  // ================= RIVER =================
  const R={s:new THREE.Scene(),c:cam(36)};R.s.background=sky('#2c3644','#c89a62');R.s.fog=new THREE.Fog(0x8a8068,14,95);
  R.L=lights(R.s,{key:0xffd0a0,ki:1.25,pos:[-3,4.5,4],rimL:0xffa050,rimR:0x60c8c0,ri:5,amb:0x8a8a9a,ai:1.25});
  const sun=new THREE.DirectionalLight(0xffc890,1.1);sun.position.set(-8,6,-10);R.s.add(sun);
  const wg=new THREE.PlaneGeometry(90,90,90,90);wg.rotateX(-Math.PI/2);const WP=wg.attributes.position,W0=Float32Array.from(WP.array);
  const wc=Object.assign(document.createElement('canvas'),{width:512,height:512}),wx=wc.getContext('2d');wx.fillStyle='#4a4426';wx.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){const a=rnd(i,21)*512,b=rnd(i,22)*512,l=20+rnd(i,23)*90;wx.strokeStyle=`rgba(${rnd(i,24)<.5?'150,140,100':'40,36,20'},${.15+.25*rnd(i,25)})`;wx.lineWidth=1+rnd(i,26)*3;wx.beginPath();wx.moveTo(a,b);wx.bezierCurveTo(a+l*.3,b-6,a+l*.7,b+6,a+l,b);wx.stroke()}
  for(let i=0;i<260;i++){wx.fillStyle=`rgba(235,228,205,${.25+.4*rnd(i,27)})`;wx.beginPath();wx.ellipse(rnd(i,28)*512,rnd(i,29)*512,2+rnd(i,30)*7,1+rnd(i,31)*2,0,0,7);wx.fill()}
  const wTex=new THREE.CanvasTexture(wc);wTex.wrapS=wTex.wrapT=THREE.RepeatWrapping;wTex.repeat.set(30,30);wTex.colorSpace=THREE.SRGBColorSpace;
  const ec=Object.assign(document.createElement('canvas'),{width:512,height:256}),ex=ec.getContext('2d'),eg=ex.createLinearGradient(0,0,0,256);eg.addColorStop(0,'#2a3440');eg.addColorStop(.44,'#6a7070');eg.addColorStop(.5,'#a8906a');eg.addColorStop(.55,'#3a3824');eg.addColorStop(1,'#141208');ex.fillStyle=eg;ex.fillRect(0,0,512,256);
  const envT=new THREE.CanvasTexture(ec);envT.mapping=THREE.EquirectangularReflectionMapping;envT.colorSpace=THREE.SRGBColorSpace;
  const waterM=mat(0x8a8670,{map:wTex,envMap:envT,envMapIntensity:.55,rim:0xffe0b0,k:.35,p:3.0,roughness:.1,metalness:.35});const water=mesh(wg,waterM,R.s,0,0,0,false);water.renderOrder=2;water.receiveShadow=true;
  const waves=(T,amp=1)=>{wTex.offset.set(T*.012,T*.05);for(let i=0;i<WP.count;i++){const X=W0[i*3],Z=W0[i*3+2];WP.setY(i,amp*(.05*Math.sin(X*.9+T*1.6)+.04*Math.sin(Z*1.3-T*2.1+X*.3)+.02*Math.sin((X+Z)*2.7+T*3)))}WP.needsUpdate=true;wg.computeVertexNormals()};
  const foamM=new THREE.MeshBasicMaterial({color:0xf0e8d8,transparent:true,opacity:.5,depthWrite:false});const ring=mesh(new THREE.RingGeometry(1.6,1.75,48),foamM,R.s,0,.06,0,false);ring.rotation.x=-Math.PI/2;
  // banks, road, trees
  const grass=mat(0x4a5a2a,{rim:0xffc070,k:.3,roughness:.9}),mud=mat(0x5a4630,{rim:0xffb070,k:.25,roughness:.9});
  const bankL=mesh(rbox(14,2.4,90,.6),grass,R.s,-14,.2,0);bankL.rotation.z=.12;mesh(rbox(3.2,.12,90,.04),mat(0x2e2e34,{rim:0xffb070,k:.2}),R.s,-9.2,1.05,0).rotation.z=.12;
  for(let i=0;i<14;i++){const p=mesh(new THREE.CylinderGeometry(.05,.05,.8,8),chrome,R.s,-7.6+.1*Math.sin(i),1.2,-30+i*4.6);if(i==7){p.rotation.z=.9;p.position.y=.9}}
  const bankR=mesh(rbox(14,2.2,90,.6),grass,R.s,16,.1,0);bankR.rotation.z=-.1;mesh(rbox(3,1,90,.3),mud,R.s,9.4,-.2,0).rotation.z=-.3;
  const treeM=mat(0x2f4a24,{rim:0xffc070,k:.35,roughness:.85}),barkM=mat(0x4a3424,{k:.2});
  for(let i=0;i<26;i++){const side=i%2?1:-1,g=new THREE.Group();g.position.set(side*(11+rnd(i)*7),side>0?1.0:1.6,-40+i*3.2+rnd(i,3)*2);R.s.add(g);mesh(new THREE.CylinderGeometry(.12,.18,2.4,8),barkM,g,0,1.2,0);const s=1+rnd(i,4)*.8;for(let k=0;k<3;k++){const q=mesh(new THREE.SphereGeometry(1.1*s-.2*k,14,10),treeM,g,(rnd(i,k)-.5)*.6,2.6+k*.75*s,(rnd(i,k+5)-.5)*.6);q.scale.y=.8}}
  // the car + people
  const rig=new THREE.Group();R.s.add(rig);const C=buildCar(rig,0xb8342c,0xffb070);const car=C.car;
  const you=new Hero(car,{skin:0xe2a882,hair:0x3a2416,top:0x24345e,leg:0x2a2a30,glove:0xe2a882,shoe:0x1a1a1a,trim:0xd0d6e8,rim:0xffa060,long:false});const Y0=V(-.38,-.36,-.16);
  const fr=new Hero(car,{skin:0x8a5a3a,hair:0x1a1010,top:0xf2b21c,leg:0x30406a,glove:0x8a5a3a,shoe:0xf2f2f2,trim:0xffe0a0,rim:0xffa060,long:true});const F0=V(.38,-.36,-.16);
  const sprayX=Spray(R.s,420,0xe8f0e8,.022),sprayX2=Spray(R.s,260,0xe8f0e8,.02),sprayX3=Spray(R.s,260,0xe8f0e8,.02),sprayI=Spray(car,160,0xd8e0d0,.011),cubes=new THREE.InstancedMesh(rbox(1,1,1,.3,1),mat(0x9fd8d0,{rim:0xffffff,k:.9,roughness:.05,metalness:.3,transparent:true,opacity:.9}),420);cubes.frustumCulled=false;car.add(cubes);
  function shatter(u){for(let i=0;i<420;i++){const gx=(i%21)/20,gy=Math.floor(i/21)/19,p0=V(-.82,.95+gy*.55,-.4+gx*.88);const v=V(-.3-rnd(i)*1.2,(rnd(i,2)-.3)*1.2,(rnd(i,3)-.5)*1.4).multiplyScalar(.9);const ui=Math.max(0,u);
      o3.position.set(p0.x+v.x*ui*.6+(rnd(i,6)-.5)*.004,p0.y+v.y*ui*.6-1.6*ui*ui,p0.z+v.z*ui*.6);o3.rotation.set(rnd(i,4)*6+ui*5*rnd(i,5),rnd(i,7)*6+ui*4,0);o3.scale.setScalar(u<0||u>2?1e-4:.016+.008*rnd(i,8));o3.updateMatrix();cubes.setMatrixAt(i,o3.matrix)}cubes.instanceMatrix.needsUpdate=true}
  // POV arms (your sleeves + hands), parented to the car
  const sleeve=mat(0x24345e,{rim:0xffa060,k:.45,roughness:.75}),skinM=mat(0xe2a882,{rim:0xffa060,k:.35,roughness:.5});
  function Arm(){const g=new THREE.Group();car.add(g);const sl=mesh(new THREE.CylinderGeometry(.045,.055,1,14),sleeve,g),cuff=mesh(new THREE.TorusGeometry(.046,.01,8,18),skinM,g),hand=new THREE.Group();g.add(hand);
    const palm=mesh(new THREE.SphereGeometry(.045,18,12),skinM,hand);palm.scale.set(.85,.5,1.15);const fg=[];for(let i=0;i<4;i++){const f=mesh(new THREE.CapsuleGeometry(.011,.045,4,8),skinM,hand,-.027+i*.018,-.006,.065);f.rotation.x=Math.PI/2;fg.push(f)}const th=mesh(new THREE.CapsuleGeometry(.012,.035,4,8),skinM,hand,.04,0,.02);th.rotation.set(Math.PI/2,0,-.8);
    return{g,set(sh,hd,curl=.3,roll=0){const a=V(...sh),b=V(...hd),d=b.clone().sub(a),L=d.length();sl.position.copy(a.clone().add(d.clone().multiplyScalar(.45)));sl.scale.set(1,L*.9,1);sl.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());
      cuff.position.copy(a.clone().add(d.clone().multiplyScalar(.9)));cuff.quaternion.setFromUnitVectors(V(0,0,1),d.clone().normalize());hand.position.copy(b);hand.quaternion.setFromUnitVectors(V(0,0,1),d.clone().normalize());hand.rotateZ(roll);fg.forEach(f=>{f.rotation.x=Math.PI/2+curl*1.4;f.position.y=-.006-curl*.03;f.position.z=.065-curl*.02});g.visible=true}}}
  const sTex=wTex.clone();sTex.repeat.set(2,2);sTex.needsUpdate=true;const sheet=mesh(new THREE.PlaneGeometry(1.7,1.3,8,8).rotateX(-Math.PI/2),mat(0xe0e0d0,{map:sTex,transparent:true,opacity:.82,rim:0xffffff,k:.6,roughness:.05,metalness:.2}),car,0,.975,1.4,false);sheet.rotation.x=.09;sheet.visible=false;
  const armL=Arm(),armR=Arm();const strap=mesh(rbox(.06,.82,.012,.004),mat(0x30343c,{rim:0x7fe3ff,k:.6,roughness:.7}),car,0,0,0,false);strap.visible=false;
  const setStrap=(off=0)=>{strap.visible=off<1;const a=V(-.56,1.04,-.03).lerp(V(-.8,1.25,-.42),off),b=V(-.15,.64,.05).lerp(V(-.78,.7,-.4),off),d=b.clone().sub(a);strap.position.copy(a.clone().add(b).multiplyScalar(.5));strap.scale.y=d.length()/.82;strap.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());strap.rotateY(.5)};const fill=new THREE.PointLight(0xffd8b0,0,3.5,1.2);fill.position.set(-.1,1.42,-.2);car.add(fill);
  const tool=new THREE.Group();car.add(tool);{mesh(new THREE.CylinderGeometry(.018,.022,.17,14),mat(0xe8302a,{rim:0xffd0a0,k:.5,roughness:.4}),tool,0,-.06,0);const hd=mesh(rbox(.11,.035,.035,.012),chrome,tool,0,.04,0);const tip=mesh(new THREE.ConeGeometry(.014,.035,10),chrome,tool,.07,.04,0);tip.rotation.z=-Math.PI/2;mesh(new THREE.ConeGeometry(.014,.035,10),chrome,tool,-.07,.04,0).rotation.z=Math.PI/2}
  // outside "you" + friend for the escape (swimmers), standing on the bank later
  const youO=new Hero(R.s,{skin:0xe2a882,hair:0x3a2416,top:0x24345e,leg:0x2a2a30,glove:0xe2a882,shoe:0x1a1a1a,trim:0xd0d6e8,rim:0xffa060,long:false}),frO=new Hero(R.s,{skin:0x8a5a3a,hair:0x1a1010,top:0xf2b21c,leg:0x30406a,glove:0x8a5a3a,shoe:0xf2f2f2,trim:0xffe0a0,rim:0xffa060,long:true});
  // pressure arrows on the door
  const arrows=[];for(let i=0;i<12;i++){const g=new THREE.Group();R.s.add(g);const m=glow(0x5fd0ff,1.3);mesh(new THREE.CylinderGeometry(.025,.025,.35,10),m,g,0,.17,0,false);mesh(new THREE.ConeGeometry(.06,.14,12),m,g,0,.4,0,false);arrows.push(g)}
  // a scene state helper for the river car: sink depth (car y), nose pitch, inside water
  function riverSet(T,{y=-.4,pitch=.12,roll=0,inL=0,ext=true,amp=1,ringOn=0}={}){waves(T,amp);rig.position.set(0,y,0);rig.rotation.set(pitch,0,roll);C.inLevel(inL);C.wIn.rotation.set(-pitch,0,-roll);
    ring.visible=ringOn>0;ring.scale.setScalar(1+.4*Math.sin(T*2));arrows.forEach(a=>a.visible=false);cubes.visible=true;
    C.doorL.visible=ext;C.win[-1][0].visible=ext;C.pB[0].visible=true;C.pA[0].visible=true;armL.g.visible=armR.g.visible=false;tool.visible=false;fill.intensity=0;strap.visible=false;you.r.visible=fr.r.visible=true;you.hd.visible=true;you.S[0].sh.visible=you.S[1].sh.visible=true;youO.r.visible=frO.r.visible=false;sprayX(-1,[0,0,0],[0,1,0]);sprayX2(-1,[0,0,0],[0,1,0]);sprayX3(-1,[0,0,0],[0,1,0]);sheet.visible=false;sprayI(-1,[0,0,0],[0,1,0]);shatter(-1)}
  const dR=(T,c,o={})=>{K.shot(R.s,c,o.y||0,o.h||H,o.bloom??.75,o.shake||0,T)};
  // ================= LAB: the windscreen's layers, exploded =================
  const LB={s:new THREE.Scene(),c:cam(34)};LB.s.background=sky('#0a1622','#1c3a44');lights(LB.s,{key:0xfff0d8,ki:1.3,pos:[3,3,5],rimL:0x5fd0ff,rimR:0xffb060,ri:6,amb:0x3a5a7a,ai:1.2});
  const bend=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i);p.setZ(i,p.getZ(i)-.12*X*X)}g.computeVertexNormals();return g};
  const L1=mesh(bend(rbox(2.2,1.2,.06,.02,6)),new THREE.MeshStandardMaterial({color:0x9fd8e0,roughness:.05,metalness:.2,transparent:true,opacity:.45}),LB.s),L2=mesh(bend(rbox(2.2,1.2,.03,.01,6)),mat(0x3a8ad0,{rim:0x9fe8ff,k:.9,emissive:0x1a5aa0,emissiveIntensity:.5,transparent:true,opacity:.85}),LB.s),L3=mesh(bend(rbox(2.2,1.2,.06,.02,6)),new THREE.MeshStandardMaterial({color:0x9fd8e0,roughness:.05,metalness:.2,transparent:true,opacity:.45}),LB.s);
  const lck=crackTex(11,.42,.5);const LC=mesh(new THREE.PlaneGeometry(2.2,1.2),new THREE.MeshBasicMaterial({map:lck.t,transparent:true,depthWrite:false,side:THREE.DoubleSide}),L1,0,0,.035,false);
  // ================= CRASH HALL =================
  const CH={s:new THREE.Scene(),c:cam(36)};CH.s.background=sky('#1a1e28','#3a3e48');CH.s.fog=new THREE.Fog(0x22262e,12,60);lights(CH.s,{key:0xffffff,ki:1.3,pos:[-3,5,5],rimL:0xffc060,rimR:0x60c0ff,ri:5,amb:0x6a7080,ai:1.2});
  mesh(new THREE.PlaneGeometry(80,80),mat(0x5a5e66,{k:.1,roughness:.6}),CH.s).rotation.x=-Math.PI/2;for(let i=0;i<20;i++)mesh(new THREE.BoxGeometry(.08,.005,2),glow(0xffd040,.8),CH.s,0,.005,-20+i*3,false);
  const block=mesh(rbox(4,1.6,1.2,.05),mat(0x2a2e3a,{rim:0xffc060,k:.3}),CH.s,0,.8,3.6);for(let i=0;i<8;i++)mesh(new THREE.BoxGeometry(.5,1.6,.02),glow(i%2?0xffd040:0x111111,.9),CH.s,-1.75+i*.5,.8,2.99,false);
  const ct=new THREE.Group();CH.s.add(ct);const C2=buildCar(ct,0xd8dce4,0x9fd0ff);const dum=new Hero(C2.car,{skin:0xf2c83a,hair:0xf2c83a,top:0xf2c83a,leg:0x22222a,glove:0xf2c83a,shoe:0x22222a,trim:0x22222a,rim:0xffc060,long:false});
  for(const s of[CH.s])for(let i=0;i<6;i++){const q=mesh(new THREE.BoxGeometry(.6,.05,4),glow(0xe8f0ff,1.4),s,-6+i*2.4,7,0,false)}
  // ================= STREET (parked car, laminated side window, the label) =================
  const ST={s:new THREE.Scene(),c:cam(34)};ST.s.background=sky('#141a34','#c86a4a');ST.s.fog=new THREE.Fog(0x2a2440,14,70);lights(ST.s,{key:0xffc890,ki:1.3,pos:[-2.5,3.5,3.5],rimL:0xff6a4a,rimR:0x6a8aff,ri:5,amb:0x5a5a8a,ai:1.15});
  mesh(new THREE.PlaneGeometry(80,80),mat(0x2a2a32,{k:.15,roughness:.4,metalness:.2}),ST.s).rotation.x=-Math.PI/2;mesh(rbox(2.6,.15,60,.03),mat(0x6a6670,{k:.2}),ST.s,-3.1,.07,0);
  const wall=mesh(rbox(.4,3.2,60,.05),mat(0x7a4a3a,{rim:0xffa070,k:.3}),ST.s,-5.2,1.6,0);for(let i=0;i<5;i++){const g=new THREE.Group();g.position.set(-4.6,0,-12+i*7);ST.s.add(g);mesh(new THREE.CylinderGeometry(.06,.08,4.2,10),trimM,g,0,2.1,0);mesh(rbox(.3,.15,.3,.04),glow(0xffb050,2.2),g,.2,4.15,0,false);const pl=new THREE.PointLight(0xffa850,5,8,1.4);pl.position.set(.2,3.8,0);g.add(pl)}
  const C3=buildCar(ST.s,0x3a5a8a,0x9fc8ff);C3.car.rotation.y=0;C3.car.position.set(0,0,0);
  const lab=Object.assign(document.createElement('canvas'),{width:256,height:160}),lx=lab.getContext('2d'),labT=new THREE.CanvasTexture(lab);labT.colorSpace=THREE.SRGBColorSpace;let labMode=-1;
  function label(mode){if(mode===labMode)return;labMode=mode;lx.clearRect(0,0,256,160);lx.fillStyle='rgba(255,255,255,.08)';lx.fillRect(4,4,248,152);lx.strokeStyle='rgba(240,248,255,.8)';lx.lineWidth=3;lx.strokeRect(6,6,244,148);lx.fillStyle='rgba(240,248,255,.92)';lx.textAlign='center';
    lx.font='bold 22px sans-serif';lx.fillText('M 437   AS2',128,40);lx.font='bold 40px sans-serif';if(mode==1)lx.fillText('LAMINATED',128,92);else{lx.fillStyle='rgba(255,207,112,.95)';lx.fillText('? ? ?',128,92);lx.fillStyle='rgba(240,248,255,.92)'}lx.font='18px sans-serif';lx.fillText('E11  43R-001234',128,130);labT.needsUpdate=true}
  const labP=mesh(new THREE.PlaneGeometry(.13,.08),new THREE.MeshBasicMaterial({map:labT,transparent:true,depthWrite:false}),C3.car,-.832,.99,.43,false);labP.rotation.y=-Math.PI/2;labP.renderOrder=4;
  const stTool=tool.clone();ST.s.add(stTool);
  // ================= 2D: words, choice cards, countdown, tracker, stamp =================
  const words=(T,y=230)=>{let b=-1;for(const p of PARTS)if(p.t0<=T+.02)b=p.b;if(b<0)return;K.words(PARTS.filter(p=>p.b==b).map(p=>[p.s,p.c,p.t0]),T,y)};
  const black=(a=1)=>{x.fillStyle=`rgba(3,2,8,${a})`;x.fillRect(0,0,W,H)};
  const CARDS=[{a:'CALL FOR HELP',b:'BELT OFF',t0:8.15,t1:14.5,cd:10.67,xa:12.7,ok:13.35},{a:'THE DOOR',b:'THE WINDOW',t0:14.65,t1:22.55,cd:16.67,xa:19.45,ok:21.7},
    {a:'WINDSCREEN',b:'SIDE WINDOW',t0:24.25,t1:30.45,cd:26.67,xa:29.25,ok:99},{a:'WINDSCREEN',b:'SIDE WINDOW',t0:37.8,t1:40.0,cd:99,xa:-1,ok:38.55,still:1}];
  function cards(T,y=1340){for(const c of CARDS){if(T<c.t0||T>=c.t1)continue;const u=T-c.t0,ap=c.still?1:ea(cl(u/.25));x.save();x.globalAlpha=cl(u/.15)*(1-sg(T,c.t1-.15,c.t1));
      for(const [i,s] of [[0,c.a],[1,c.b]]){const bx=i?550:60,bw=440,bh=150,yy=y+(1-ap)*60;const wrong=i==0&&T>=c.xa&&c.xa>0,right=i==1&&T>=c.ok,pulse=right?1+.06*Math.exp(-(T-c.ok)*6):1;
        x.save();x.translate(bx+bw/2,yy+bh/2);x.scale(pulse,pulse);x.translate(-bw/2,-bh/2);x.shadowColor=right?'rgba(80,230,140,.9)':wrong?'rgba(255,60,80,.8)':'rgba(0,0,0,.7)';x.shadowBlur=right||wrong?40:20;
        x.fillStyle=right?'rgba(30,150,80,.92)':wrong?'rgba(120,20,30,.88)':'rgba(14,16,30,.86)';x.beginPath();x.roundRect(0,0,bw,bh,28);x.fill();x.shadowBlur=0;x.lineWidth=6;x.strokeStyle=right?'#7dffb0':wrong?'#ff4d5a':'rgba(255,255,255,.85)';x.stroke();
        x.fillStyle=right?'#7dffb0':wrong?'#ff4d5a':'#ffcf70';x.beginPath();x.arc(52,bh/2,30,0,7);x.fill();x.fillStyle='#0c0c18';x.font='44px Anton';x.textAlign='center';x.textBaseline='middle';x.fillText(i?'B':'A',52,bh/2+2);
        let fs=58;x.font=fs+'px Anton';const tw=x.measureText(s).width;if(tw>330){fs*=330/tw;x.font=fs+'px Anton'}x.fillStyle='#fff';x.fillText(s,92+(bw-92)/2,bh/2+2);
        if(wrong){const q=ea(cl((T-c.xa)/.2));x.strokeStyle='#ff4d5a';x.lineWidth=14;x.lineCap='round';x.beginPath();x.moveTo(30,20);x.lineTo(30+(bw-60)*q,20+(bh-40)*q);x.stroke()}
        if(right){const q=ea(cl((T-c.ok)/.2));x.fillStyle='#fff';x.font='70px Anton';x.globalAlpha*=q;x.fillText('✓',bw-40,bh/2)}x.restore()}
      if(T>=c.cd&&T<c.cd+2.05){const k=Math.min(2,Math.floor((T-c.cd)/.6667)),v=(T-c.cd-k*.6667)/.6667,cx=540,cy=y-120,r=74;x.fillStyle='rgba(10,12,24,.85)';x.beginPath();x.arc(cx,cy,r+8,0,7);x.fill();
        x.strokeStyle=['#5fe08a','#ffcf70','#ff4d5a'][k];x.lineWidth=12;x.beginPath();x.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+6.283*(1-v));x.stroke();x.fillStyle='#fff';x.font=`${Math.round(96*(1+.25*Math.exp(-v*8)))}px Anton`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(3-k),cx,cy+4)}
      x.restore()}}
  // water-level tracker: lv 0..1 (DOOR .2, WINDOW .5, ROOF .9); state 'out' = safe
  function tracker(T,lv,y=1560,out=false){const h=H-y;x.save();x.fillStyle='#0a0f16';x.globalAlpha=.92;x.fillRect(0,y,W,h);x.globalAlpha=1;const col=out?'#5fe08a':lv<.35?'#5fe08a':lv<.62?'#ffcf70':'#ff4d5a';
    if(col=='#ff4d5a'){const g=x.createRadialGradient(540,y+h/2,60,540,y+h/2,600);g.addColorStop(0,'rgba(255,40,60,0)');g.addColorStop(1,`rgba(255,40,60,${.22+.14*Math.sin(T*14)})`);x.fillStyle=g;x.fillRect(0,y,W,h)}
    const L=110,Rr=970,yy=y+h*.52;x.fillStyle='rgba(255,255,255,.13)';x.beginPath();x.roundRect(L,yy-18,Rr-L,36,18);x.fill();
    x.shadowColor=col;x.shadowBlur=26;x.fillStyle=col;x.beginPath();x.roundRect(L,yy-18,Math.max(36,(Rr-L)*cl(lv)),36,18);x.fill();x.shadowBlur=0;
    x.font='34px Anton';x.textAlign='center';x.textBaseline='alphabetic';[['DOOR',.2],['WINDOW',.5],['ROOF',.9]].forEach(([s,v])=>{const px=L+(Rr-L)*v;x.fillStyle='rgba(255,255,255,.85)';x.fillRect(px-2,yy-30,4,60);x.fillStyle=lv>=v?col:'rgba(255,255,255,.6)';x.fillText(s,px,yy+66)});
    x.font='46px Anton';x.textAlign='left';x.fillStyle=col;x.fillText(out?'OUT. SAFE.':'WATER LEVEL',L,y+h*.24);x.restore();K.line(y)}
  const LV=[[0,.22],[6,.3],[8,.34],[18,.45],[24,.52],[28,.6],[34,.68],[36.2,.7],[37.8,.8],[40,.86],[46,.95]];const lev=T=>{for(let i=1;i<LV.length;i++)if(T<LV[i][0])return mix(LV[i-1][1],LV[i][1],(T-LV[i-1][0])/(LV[i][0]-LV[i-1][0]));return .95};
  function stamp(t,x0,y0,h){if(t<0)return;const k=t<.16?mix(2.6,1,ea(t/.16)):1,sq=t<.16?1:1-.14*Math.exp(-(t-.16)*14);x.save();x.translate(x0,y0);x.rotate(-.1);x.scale(k*(2-sq),k*sq);x.globalAlpha=cl(t/.06);x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=30;x.drawImage(logo,-h/2,-h/2,h,h);x.restore();
    if(t>.16&&t<.7){const u=(t-.16)/.54;x.save();x.strokeStyle=`rgba(255,207,112,${1-u})`;x.lineWidth=10*(1-u);x.beginPath();x.arc(x0,y0,h*.5+u*220,0,7);x.stroke();for(let i=0;i<14;i++){const a=i/14*6.28+.3;x.fillStyle=`rgba(255,138,61,${1-u})`;x.fillRect(x0+Math.cos(a)*(h*.5+u*300),y0+Math.sin(a)*(h*.5+u*300),12,12)}x.restore()}}
  // world point of the car's local point (for aiming cameras at parts of the tilted car)
  const cw=(p)=>{rig.updateMatrixWorld(true);const v=V(...p);car.localToWorld(v);return [v.x,v.y,v.z]};
  const POV=new THREE.PerspectiveCamera(62,.5625,.02,300);car.add(POV);
  const pov=(look,eye=[-.38,1.3,-.1],fov=62)=>{rig.updateMatrixWorld(true);POV.position.set(...eye);POV.up.set(0,1,0);POV.fov=fov;const L=V(...look);POV.lookAt(car.localToWorld(L.clone()));}
  const youA=(on)=>{you.S[0].sh.visible=you.S[1].sh.visible=on};const third=(eye,look,fov)=>{pov(look,eye,fov)};
  const front=(lk,d=2.4,up=.45,fov=30)=>{const at=cw(lk);aim(c_,[at[0]+.1,at[1]+up,at[2]+d],at);c_.fov=fov;K.shot(R.s,c_,0,H,.9,0,T_)};
  const back=(lk,eye=[.1,1.36,-1.05],fov=44,sh=0)=>{aim(c_,cw(eye),cw(lk));c_.fov=fov;K.shot(R.s,c_,0,H,.9,sh,T_)};
  const doorX=(d=2.4,up=.35,fov=38,lk=[-.85,1.0,-.1])=>{const at=cw(lk);aim(c_,[at[0]-d,Math.max(.25,at[1]+up),at[2]+.9],at);c_.fov=fov;K.shot(R.s,c_,0,H,.9,0,T_)};
  let c_,T_;
  const hide=()=>{fill.intensity=2.2;you.r.visible=true;you.hd.visible=false;you.S[0].sh.visible=you.S[1].sh.visible=false;seat(you,Y0,{arms:'wheel',t:0})};
  // ================= THE FILM =================
  return T=>{x.globalAlpha=1;x.filter='none';const c=R.c;c_=c;T_=T;c.fov=36;C.ck.draw(0);C.sideCk.visible=false;
    if(T<7.7){ // ---------------- HOOK (pre-drop) ----------------
      const u=T,thr=ea(cl(u/.6));
      if(T<2.3){ // the wave bursts over the bonnet into the windscreen; water jets in at them; both recoil
        riverSet(T,{y:mix(-.2,-.35,u/2.3),pitch:.3-.04*u,roll:.04,amp:1.4,ringOn:1});seat(you,Y0,{lean:.25*thr+.08*Math.sin(T*7),fear:.6+.4*thr,arms:'shield',t:T*1.6,hair:.2,turn:.15*Math.sin(T*3)});seat(fr,F0,{lean:.3*thr+.08*Math.sin(T*6+1),fear:.7+.3*thr,arms:'shield',t:T*1.7+.4,turn:-.15+.2*Math.sin(T*2.6),hair:.4});C.inLevel(.04+.05*u);
        sprayX(u+.45,cw([0,.35,2.3]),[0,1.5,.2],1.6,3.6,5,0);sprayX2(((T+.3)*1.25)%1.15,cw([0,.95,2.05]),[0,1.2,-1.05],.7,3.0,4.2,7);sprayX3(((T+.75)*1.25)%1.15,cw([.2,.95,2.05]),[0,1.25,-1.0],.7,3.0,4.2,9);sprayI((Math.max(0,T-.3)*1.3)%1.05,[0,.93,.55],[0,.45,-1],.5,2.4,2.2,1);sheet.visible=true;sTex.offset.set(0,-T*.9);
        const at=cw([0,1.2,.1]);aim(c,[at[0]+1.9,at[1]+.55,at[2]+4.4],[at[0]+.1,at[1]-.2,at[2]+.8]);c.fov=38;dR(T,c,{shake:u>.3&&u<.7?.035*(1-(u-.3)/.4):.01});K.grade(T);words(T);K.flash(T-.3,'235,225,200',.45,.25)}
      else if(T<3.5){ // outside at the waterline: the door won't move
        const q=T-2.3;riverSet(T,{y:-.42,pitch:.16,roll:.05,amp:1.2});C.inLevel(.16);seat(you,Y0,{lean:.05,fear:1,arms:'shove',t:T,turn:.0,side:.25,hy:-.5,lx:-1});seat(fr,F0,{fear:.9,arms:'grab',t:T,turn:-.3,lx:-.8});
        const at=cw([-.9,.95,-.1]);aim(c,[at[0]-2.4,.25,at[2]+1.1],[at[0],at[1]+.05,at[2]]);c.fov=38;const kn=[2.6,3.0].some(k=>T>k&&T<k+.15);dR(T,c,{shake:kn?.02:.004});K.grade(T);words(T)}
      else if(T<4.95){ // from the back seat: she hammers the windscreen, it crazes but holds
        const q=T-3.5;riverSet(T,{y:-.5,pitch:.16,roll:.05,amp:1.1});C.inLevel(.22);C.ck.draw(sg(T,3.9,4.5)*.75+.25*sg(T,4.3,4.6));seat(fr,F0,{lean:.35,fear:1,arms:'hammer',t:T,turn:-.05});seat(you,Y0,{lean:.2,fear:1,arms:'grab',t:T+.3,turn:.25,lx:.8});
        const e=cw([0,1.35,-1.1]),l=cw([.1,1.15,.7]);aim(c,e,l);c.fov=50;dR(T,c,{shake:[3.9,4.3].some(k=>T>k&&T<k+.12)?.02:.004});K.grade(T);words(T)}
      else if(T<6.2){ // high wide: the car going down, nose first
        const q=T-4.95;riverSet(T,{y:mix(-.55,-.68,q/1.25),pitch:.2,roll:.05,amp:1,ringOn:1});C.inLevel(.26);seat(you,Y0,{fear:1,arms:'grab',t:T});seat(fr,F0,{fear:1,arms:'grab',t:T+.5});
        aim(c,[5.5-.4*q,6.2-.3*q,-7.5+.6*q],[0,-.2,.6]);c.fov=34;dR(T,c,{h:1560});K.grade(T);words(T);tracker(T,lev(T))}
      else { // his face: what do you do?
        const q=T-6.2;riverSet(T,{y:-.7,pitch:.2,roll:.05});C.inLevel(.3);seat(you,Y0,{lean:.05,fear:1,arms:'grab',t:T,lx:.2,ly:.1,turn:-.1});seat(fr,F0,{fear:1,arms:'grab',t:T});C.pA[0].visible=false;C.win[-1][0].visible=true;
        const f=cw([-.38,1.32,.12]),e=cw([-.2,1.38,1.05-.25*q]);aim(c,e,f);c.fov=34;dR(T,c,{shake:.004});K.grade(T);words(T);black(sg(T,7.45,7.7))}
      return}
    if(T<8.0){black();return}
    // ---------------- STORY: you're in the seat ----------------
    const story=(o={})=>{riverSet(T,{y:o.y??mix(-.72,-1.15,cl((T-8)/32)),pitch:.18,roll:.05,ext:o.ext??true,amp:o.amp??.8});C.inLevel(o.inL??mix(.3,.85,cl((T-8)/32)));seat(fr,F0,o.fr||{fear:1,arms:'grab',t:T,turn:-.25,lx:-.7})};
    if(T<10.67){ // drop: POV forward, hands on the wheel. Choice 1
      const q=T-8;story();hide();armL.set([-.62,.95,-.05],[-.52,1.0,.35],.6,.4);armR.set([-.14,.95,-.05],[-.24,1.0,.36],.6,-.4);
      pov([-.36,.72,1.4]);K.shot(R.s,POV,0,H,1.0,.012*Math.exp(-q*3),T);K.grade(T);K.flash(q,'235,240,255',.55,.3);if(T>=8.45)words(T);cards(T);tracker(T,lev(T))}
    else if(T<12.67){ // countdown: look down at the buckle + phone
      const q=T-10.67;story();hide();armL.set([-.62,.95,-.05],[-.5,1.0,.36],.6,.4);armR.set([-.14,.95,-.05],[-.18,.75,.05],.5,0);C.phoneS.material.color.setRGB(.5,1.4,.6);
      you.hd.visible=true;you.S[0].sh.visible=you.S[1].sh.visible=true;armL.g.visible=armR.g.visible=false;seat(you,Y0,{fear:1,arms:'grab',t:T,turn:.15,lx:.4});const at=cw([0,1.2,.1]);aim(c,[at[0]-.6,at[1]+.35,at[2]+3.2],[at[0]-.05,at[1]-.05,at[2]]);c.fov=34;K.shot(R.s,c,0,H,.9,0,T);K.grade(T);words(T);cards(T);tracker(T,lev(T))}
    else if(T<14.6){ // NO CALLS: belt off, it flies back (third person close from her side)
      const q=T-12.67,p=sg(q,.55,.7);story();seat(you,Y0,{fear:1,t:T,lx:.3,ly:-.7,turn:.1});you.arm(1,-.35-.25*(1-p),-.35,.5);setStrap(sg(q,.7,1.1));
      front([-.36,1.0,-.08],2.2,.4,30);K.grade(T);words(T);cards(T);tracker(T,lev(T))}
    else if(T<16.67){ // choice 2: from her seat, him, his door and window, the river outside
      const q=T-14.6;story();seat(you,Y0,{fear:1,arms:'grab',t:T,turn:-.35,lx:-1,hy:-.3});doorX(2.5-.15*q,.4,36);K.grade(T);words(T);cards(T);tracker(T,lev(T))}
    else if(T<18.36){ // outside at the waterline: the door under the river (countdown)
      const q=T-16.67;story({ext:true});seat(you,Y0,{fear:1,arms:'grab',t:T,turn:-.3,lx:-1});front([0,1.15,.1],3.3-.2*q,.4,34);K.grade(T);words(T);cards(T)}
    else if(T<19.96){ // from the back seat: he shoves the door. Nothing.
      const q=T-18.36;story();seat(you,Y0,{fear:1,arms:'shove',t:T,side:.25,hy:-.5,lx:-1});C.win[-1][0].visible=true;{const at=cw([-.85,1.05,-.1]);aim(c,[at[0]-1.7,Math.max(.25,at[1]+.25),at[2]+.5],at);c.fov=36;K.shot(R.s,c,0,H,.9,[18.75,19.25].some(s=>T>s&&T<s+.15)?.025:.003,T)}K.grade(T);words(T);cards(T)}
    else if(T<21.69){ // outside: the river pressing on the door (arrows)
      const q=T-19.96;story({ext:true});seat(you,Y0,{fear:1,arms:'shove',t:T,side:.25,hy:-.5});rig.updateMatrixWorld(true);
      arrows.forEach((a,i)=>{const col=i%4,row=Math.floor(i/4),p=cw([-.92,.35+row*.22,-1.1+col*.55]);a.visible=true;const s=.8+.15*Math.sin(T*6+i);a.position.set(p[0]-.7+.12*Math.sin(T*5+i),p[1],p[2]);a.rotation.set(0,0,-Math.PI/2);a.scale.setScalar(s)});
      const at=cw([-.9,.65,-.4]);aim(c,[at[0]-2.6,.55,at[2]-.9],[at[0],at[1],at[2]]);c.fov=40;dR(T,c,{bloom:.9});K.grade(T);words(T);cards(T)}
    else if(T<24.23){ // the window button: dead
      const q=T-21.69,pr=sg(q,1.0,1.2)-sg(q,1.5,1.7);story();seat(you,Y0,{fear:1,t:T,turn:-.35,lx:-1,ly:-.9,hy:-.3});you.arm(0,-.7-.15*pr,.75,.4);C.led.material.color.setRGB(1,.12,.18).multiplyScalar(1.4+2*Math.max(0,Math.sin(q*10)));
      front([-.45,1.0,-.05],2.1,.4,30);K.grade(T);words(T);cards(T)}
    else if(T<26.67){ // choice 3: the escape tool comes out of the door pocket
      const q=T-24.23,r=ea(cl(q/1.0));story();youA(false);seat(you,Y0,{fear:1,t:T,turn:-.2,lx:-.6,ly:-.4});hide();const hp=[mix(-.62,-.34,r),mix(.8,1.12,r),mix(.2,.42,r)];armL.set([-.62,.95,-.05],hp,.9,.9);tool.visible=true;tool.position.set(hp[0]+.02,hp[1]+.06,hp[2]+.02);tool.rotation.set(-.3,.2,.2);
      pov([-.36,.82,1.4]);K.shot(R.s,POV,0,H,.9,0,T);K.grade(T);words(T);cards(T);tracker(T,lev(T))}
    else if(T<28.23){ // countdown over a high wide: the car is lower now
      const q=T-26.67;story({ext:true});seat(you,Y0,{fear:1,arms:'grab',t:T});doorX(4.2-.3*q,.5,34,[-.5,.9,-.2]);K.grade(T);words(T);cards(T);tracker(T,lev(T))}
    else if(T<30.5){ // the windscreen: it cracks, but holds
      const q=T-28.23,k1=sg(T,28.4,28.55)-sg(T,28.6,28.8),k2=sg(T,28.85,29.0)-sg(T,29.05,29.25);story();hide();C.ck.draw(sg(T,28.55,28.9)*.6+sg(T,29.0,29.4)*.4);
      const hp=[-.25,mix(1.05,1.18,k1+k2),mix(.38,.6,k1+k2)];armL.set([-.6,.95,-.05],hp,.9,.6);tool.visible=true;tool.position.set(hp[0],hp[1]+.06,hp[2]+.03);tool.rotation.set(-1.2,0,.3);
      pov([-.2,1.2,1.4],[-.38,1.3,-.15],58);K.shot(R.s,POV,0,H,.95,[28.55,29.0].some(s=>T>s&&T<s+.12)?.022:0,T);K.grade(T);words(T);cards(T)}
    else if(T<33.17){ // lab: two sheets of glass, plastic in between
      const q=T-30.5,s=ea(cl((q-.3)/1.2));lck.draw(.85);L1.position.set(0,0,.55*s);L2.position.set(0,0,0);L3.position.set(0,0,-.55*s);[L1,L2,L3].forEach(m=>m.rotation.set(-.25,.55+.12*q,0));L2.material.emissiveIntensity=.3+.6*Math.max(0,Math.sin(q*3));
      aim(LB.c,[0,.6,4.3-.25*q],[0,0,0]);K.shot(LB.s,LB.c,0,H,.9);K.grade(T);words(T)}
    else if(T<34.95){ // crash hall: the dummy lurches, the windscreen crazes but stays whole
      const q=T-33.17,st=sg(q,.3,.55),pos=mix(-1.2,1.15,ea(cl(q/.6)));ct.position.set(0,0,pos);ct.rotation.x=-.03*st*Math.exp(-(q-.5)*3);C2.ck.draw(sg(q,.42,.75));C2.inLevel(0);C2.sideCk.visible=false;
      seat(dum,Y0,{lean:.55*st*Math.exp(-Math.max(0,q-.7)*1.5),fear:0,arms:'rest',t:T});aim(CH.c,[3.6,1.6,1.4-.2*q],[0,1.0,1.8]);K.shot(CH.s,CH.c,0,H,.8,q>.45&&q<.65?.02:0,T);K.grade(T);words(T)}
    else if(T<36.23){ // DIP: from the back seat, dark, water up inside; she looks at you
      const q=T-34.95;story({fr:{fear:1,arms:'grab',t:T,turn:-.4,lx:-1}});seat(you,Y0,{fear:1,arms:'grab',t:T,turn:.2,lx:.6});C.ck.draw(1);R.L.k.intensity=12;
      const e=cw([.15,1.32,-1.05]),l=cw([-.1,1.15,.4]);aim(c,e,l);c.fov=48;dR(T,c,{bloom:1.0});R.L.k.intensity=28*1.25;black(.35);K.grade(T,.6);words(T);tracker(T,lev(T))}
    else if(T<37.79){ // outside his window: the river climbs the glass, his face behind it
      const q=T-36.23;story({y:mix(-.78,-.95,q/1.5)});seat(you,Y0,{fear:1,arms:'grab',t:T,turn:-.45,lx:-1,hy:-.4});const p=cw([-.82,1.15,.03]);aim(c,[p[0]-1.3,p[1]+.35,p[2]+.4],[p[0],p[1]+.22,p[2]]);c.fov=40;R.L.k.intensity=16;dR(T,c,{bloom:1.0});R.L.k.intensity=28*1.25;black(.3);K.grade(T,.6);words(T);tracker(T,lev(T))}
    else if(T<40.0){ // the tool to the lower corner... near-black
      const q=T-37.79,r=ea(cl(q/1.6));story({y:-.95});youA(false);seat(you,Y0,{fear:1,t:T,turn:-.4,lx:-1,ly:-.3});const hp=[mix(-.5,-.74,r),mix(1.05,.98,r),mix(.2,.4,r)];armL.set([-.56,1.0,-.12],hp,.9,1.3);tool.visible=true;tool.position.set(hp[0]-.03,hp[1]+.02,hp[2]+.02);tool.rotation.set(0,0,1.4);
      you.S[1].sh.visible=true;armL.set([-.56,1.0,-.12],hp,.9,1.3);{const p=cw([-.82,1.15,.05]);aim(c,[p[0]-1.35,p[1]+.25,p[2]+.55],[p[0],p[1]+.22,p[2]+.05]);c.fov=40}R.L.k.intensity=16;K.shot(R.s,c,0,H,1.0,0,T);R.L.k.intensity=28*1.25;black(.4+.2*sg(q,1.4,2.2));K.grade(T,.6);words(T);cards(T);tracker(T,lev(T))}
    else if(T<41.6){ // SECOND DROP: it bursts into cubes
      const q=T-40;story({y:-.95});youA(false);seat(you,Y0,{fear:.7,t:T,turn:-.4,shut:.6*Math.exp(-q*3)});C.win[-1][0].visible=false;shatter(q*.9);armL.set([-.56,1.0,-.12],[-.72,1.0,.38],.9,1.3);sprayI(q*.8,[-.85,1.0,.0],[1,.2,0],.8,2.2,2.5,4);
      you.S[1].sh.visible=true;armL.set([-.56,1.0,-.12],[-.74,1.0,.38],.9,1.3);{const p=cw([-.82,1.15,.05]);aim(c,[p[0]-1.5,p[1]+.25,p[2]+.6],[p[0],p[1]+.22,p[2]+.05]);c.fov=42}K.shot(R.s,c,0,H,1.1,.03*Math.exp(-q*4),T);K.grade(T);K.flash(q,'220,250,255',.6,.3);words(T)}
    else if(T<42.78){ // macro: blunt little cubes tumbling
      const q=T-41.6;story({y:-.95});hide();C.win[-1][0].visible=false;shatter(.45+q*.12);const p=cw([-.95,1.05,.0]);aim(c,[p[0]+.05,p[1]+.06,p[2]+.38],[p[0]-.05,p[1]-.02,p[2]]);c.fov=30;dR(T,c,{bloom:1.0});K.grade(T);words(T)}
    else if(T<44.63){ // you're out, holding the sill; she comes to the open window
      const q=T-42.78;story({y:-.95,ext:true,fr:{fear:1,arms:'grab',t:T,turn:-.6,lx:-1,side:.35}});you.r.visible=false;C.win[-1][0].visible=false;rig.updateMatrixWorld(true);const p=cw([-.82,1.05,.05]);
      youO.r.visible=true;youO.r.position.set(p[0]-.45,-1.22+.03*Math.sin(T*3),p[2]+.15);youO.r.rotation.set(0,Math.PI/2+.5,0);youO.leg(0,.3,0,.4);youO.leg(1,-.2,0,.3);youO.sp.rotation.set(0,0,0);youO.hd.rotation.set(-.1,-.3,0);youO.face(.5,0,-.8,.2);youO.arm(0,-1.9,.2,.6);youO.arm(1,-1.7,.1,.7);youO.float(T,0);
      const at=cw([-1.0,1.0,.05]);aim(c,[at[0]-2.0,Math.max(.3,at[1]+.35),at[2]+1.0-.15*q],at);c.fov=36;K.shot(R.s,c,0,H,.9,0,T);K.grade(T);words(T)}
    else if(T<46.09){ // both in the water, the car slipping under
      const q=T-44.63;story({y:mix(-1.0,-1.55,q/1.5),ext:true});you.r.visible=false;fr.r.visible=false;rig.updateMatrixWorld(true);const p=cw([-.82,1.05,.05]);
      for(const [h,dx,dz,ph] of [[youO,-.9,.5,0],[frO,-.6,-.5,.7]]){h.r.visible=true;h.r.position.set(p[0]+dx,-1.25+.04*Math.sin(T*3+ph),p[2]+dz);h.r.rotation.set(0,-Math.PI/2+.4,0);h.leg(0,.3,0,.4);h.leg(1,-.2,0,.3);h.sp.rotation.set(0,0,0);h.hd.rotation.set(-.15,0,0);h.face(.6,0,0,.3);h.arm(0,-1.3+.5*Math.sin(T*5+ph),.9,.3);h.arm(1,-1.3-.5*Math.sin(T*5+ph),.9,.3);h.float(T,.1)}
      aim(c,[p[0]-3.6,.9,p[2]+1.8],[p[0]-.6,-.1,p[2]]);c.fov=36;K.shot(R.s,c,0,H,.9,0,T);K.grade(T);words(T)}
    else if(T<47.56){ // OUT. UP. AIR. heads break the surface
      const q=T-46.09,up=ea(cl(q/.5));riverSet(T,{y:-3,pitch:.2,ringOn:1});car.visible=false;sprayX(q,[-1.6,0,0],[0,1,0],1.2,2.2,5,3);
      for(const [h,xx,zz,ph] of [[youO,-1.9,.2,0],[frO,-1.2,-.3,.4]]){h.r.visible=true;h.r.position.set(xx,mix(-1.9,-1.45,up)+.03*Math.sin(T*3+ph),zz);h.r.rotation.set(0,.4,0);h.arm(0,-2.4+.3*Math.sin(T*4+ph),.6,.4);h.arm(1,-1.0,.9,.3);h.face(.2,mix(.8,0,up),0,.5);h.hd.rotation.set(-.35,0,0);h.sp.rotation.set(0,0,0);h.leg(0,0,0,0);h.leg(1,0,0,0);h.float(T,.3)}
      aim(c,[-1.4,.35,3.4],[-1.55,.2,0]);c.fov=36;dR(T,c,{bloom:.9});K.grade(T,.45);K.flash(q,'255,240,210',.3,.3);words(T);car.visible=true}
    else if(T<49.69){ // on the bank, safe: BUILT LIKE THAT + stamp
      const q=T-47.56;riverSet(T,{y:-3,ringOn:1});car.visible=false;
      for(const [h,xx,ph] of [[youO,-8.3,0],[frO,-7.7,.5]]){h.r.visible=true;h.r.position.set(xx,xx<-8?2.17:2.1,1.2);h.r.rotation.set(0,1.25,0);h.leg(0,0,0,0);h.leg(1,0,0,0);h.sp.rotation.set(.05,0,0);h.hd.rotation.set(.05,0,0);h.arm(0,-.2,.15,.4);h.arm(1,-.2,.15,.4);h.face(0,sg(q,.4,.8)-sg(q,1.4,1.7),0,0);h.float(T,0)}
      frO.arm(0,-.5,-.4,.8);aim(c,[-4.6,3.0,3.8-.2*q],[-7.9,2.95,1.2]);c.fov=32;dR(T,c);K.grade(T,.5);words(T);stamp(T-47.9,540,1330,420);car.visible=true}
    else if(T<51.4){ // newer cars: a parked car at dusk
      const q=T-49.69;C3.ck.draw(0);C3.sideCk.visible=false;label(0);stTool.visible=false;aim(ST.c,[-3.9,1.5,4.2-.3*q],[0,.95,-.2]);K.shot(ST.s,ST.c,0,H,.8);K.grade(T);words(T)}
    else if(T<53.08){ // the tool hits its side window: it crazes, holds
      const q=T-51.4,k=sg(q,0,.08)-sg(q,.12,.3);C3.sideCk.visible=true;C3.sck.draw(sg(q,.05,.45));label(0);stTool.visible=true;const p=V(-.9-.1*(1-k),1.0,.33);C3.car.localToWorld(p);stTool.position.copy(p);stTool.rotation.set(0,0,1.4);
      aim(ST.c,[-1.9,1.25,1.2],[-.82,1.15,.1]);ST.c.fov=36;K.shot(ST.s,ST.c,0,H,.85,q>.05&&q<.2?.015:0,T);K.grade(T);words(T)}
    else if(T<55.16){ // the label in the corner
      const q=T-53.08;C3.sideCk.visible=true;C3.sck.draw(1);label(T>54.27?1:0);stTool.visible=false;aim(ST.c,[-1.25,1.02,.5-.04*q],[-.83,.99,.43]);ST.c.fov=30;K.shot(ST.s,ST.c,0,H,.8);K.grade(T);words(T)}
    else { // QUESTION alone: slow push on a clean window corner, the label's word unknown
      const q=T-55.16;C3.sideCk.visible=false;label(0);stTool.visible=false;aim(ST.c,[-1.7+.25*ea(cl(q/8)),1.15,1.0-.3*ea(cl(q/8))],[-.83,1.0,.43]);ST.c.fov=32;K.shot(ST.s,ST.c,0,H,.8);K.grade(T,.65);black(.25);words(T,330)}
  }}
