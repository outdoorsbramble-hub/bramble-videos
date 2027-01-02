// ep18 TREE WELL: WILDCARD, the whole story through BISCUIT'S EYES (experiment, log/experiments.json). 19 bars of 1.7333 s = 32.93 s.
// World: one big spruce at the origin in a bright midday powder forest. Its tree well = the soft dip under the branches (gH, r < 1.6).
// Bramble fell in head first at (0, ., .85): wrapper G is yawed so his (upside-down) face points +x; only his legs + snowshoes stick out.
// Biscuit comes in from +z. POV camera CP carries Biscuit's muzzle, paws and tongue (RIG); C = third-person / X-ray camera.
// X-ray mode env('x'): blue-white fog = "inside the snow" (the ground is single-sided, so from below it disappears).
import {THREE,mat,glow,sky,lights,mesh,V,cl,ea,sg,mix,rnd,W,H,COL} from '/engine/cine/cine.js';
import {makeBramble,makeBiscuit} from '/engine/cine/cast.js';
export const B=52/30,DUR=19*B;
const VO=await (await fetch('/episodes/ep18-tree-well/voice/vo.json')).json();
const gH=(x,z)=>{const r=Math.hypot(x,z);return .07*Math.sin(x*.6+z*.35)+.05*Math.sin(x*1.7-z*1.1)-.62*ea(1-r/1.65)+.25*ea((r-14)/20)};
const HZ=.85,DIG=[.74,HZ];
export default async function(K){
  const x=K.x,S=new THREE.Scene(),cam=f=>new THREE.PerspectiveCamera(f,.5625,.03,900);
  const aim=(c,p,q,f,up=[0,1,0])=>{c.up.set(...up).normalize();c.position.set(...p);c.lookAt(...q);if(f)c.fov=f};
  const C=cam(40),CP=cam(68);S.add(CP);
  const SKY=sky('#2a78de','#e4f5ff'),XC=new THREE.Color(0xa6c6e8);S.background=SKY;const fog=new THREE.FogExp2(0xdcefff,.016);S.fog=fog;
  const LT=lights(S,{key:0xfff0d8,ki:1.35,rimL:0xffc070,rimR:0x7fd8ff,ri:3.2,amb:0xbfd8ff,ai:1.05});
  const sunL=new THREE.DirectionalLight(0xfff0d0,1.3);sunL.position.set(8,14,6);S.add(sunL);
  const xl=new THREE.PointLight(0xdff2ff,0,6,1.2);S.add(xl);
  const shaft=new THREE.SpotLight(0xfff4d8,0,6,.5,.6,1);S.add(shaft,shaft.target);
  // ---------- land ----------
  const snowM=mat(0xc9d7ee,{rim:0x9fd8ff,k:.3,roughness:.9});
  {const g=new THREE.PlaneGeometry(70,70,300,300);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gH(p.getX(i),p.getZ(i)));g.computeVertexNormals();const o=new THREE.Mesh(g,snowM);o.receiveShadow=true;S.add(o)}
  {const g=new THREE.RingGeometry(33,450,64);g.rotateX(-Math.PI/2);mesh(g,snowM,S,0,gH(34,0)-.03,0,false)}
  const pineM=mat(0x1e4a3c,{rim:0xffd090,k:.45,roughness:.8}),pineS=mat(0xf6f9ff,{rim:0xbfe4ff,k:.45,roughness:.9}),barkM=mat(0x4a3024,{rim:0xffb070,k:.3});
  const spruce=(px,pz,h,par=S)=>{const y=gH(px,pz),g=new THREE.Group();g.position.set(px,y,pz);par.add(g);mesh(new THREE.CylinderGeometry(.06*h/4,.1*h/4,h*.35,7),barkM,g,0,h*.17,0);
    for(let k=0;k<4;k++){mesh(new THREE.ConeGeometry(h*(.27-k*.06),h*.36,10),pineM,g,0,h*(.3+k*.17),0);mesh(new THREE.ConeGeometry(h*(.19-k*.045),h*.13,10),pineS,g,0,h*(.43+k*.17),0,false)}return g};
  for(let i=0;i<170;i++){const a=rnd(i,1)*6.283,r=5+rnd(i,2)*34,px=Math.cos(a)*r,pz=Math.sin(a)*r;if(pz>0&&Math.abs(px)<3.2&&pz<9)continue;if(Math.hypot(px-3.4,pz-5.2)<2.6)continue;spruce(px,pz,3.2+rnd(i,3)*5)}
  // ---------- the hero spruce + its well ----------
  mesh(new THREE.CylinderGeometry(.13,.3,9,12),barkM,S,0,4.2,0);
  for(let k=0;k<8;k++){const r=2.45*(1-k/9.2),y=.95+k*.98,c=mesh(new THREE.ConeGeometry(r,1.55,14,1,true),pineM,S,0,y+.55,0);c.material.side=THREE.DoubleSide;
    const s=mesh(new THREE.ConeGeometry(r*.82,.55,14),pineS,S,0,y+1.05,0,false);s.scale.y=.6}
  const sunD=mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(0xfff2c0).multiplyScalar(2.2),toneMapped:false,fog:false}),S,110,95,-160,false);
  // dig pit at the side by his head (grows) + its rim
  const pit=mesh(new THREE.CircleGeometry(1,28),new THREE.MeshStandardMaterial({color:0x35507e,roughness:1}),S,DIG[0],gH(...DIG)+.012,DIG[1],false);pit.rotation.x=-Math.PI/2;
  const rimP=mesh(new THREE.TorusGeometry(1,.28,8,28),snowM,S,DIG[0],gH(...DIG)+.02,DIG[1],false);rimP.rotation.x=Math.PI/2;
  const bootPit=mesh(new THREE.CircleGeometry(1,24),new THREE.MeshStandardMaterial({color:0x4a68a0,roughness:1}),S,0,gH(0,1.02)+.015,1.02,false);bootPit.rotation.x=-Math.PI/2;
  // ---------- cast ----------
  const BR=makeBramble(S),G=new THREE.Group();S.add(G);G.add(BR.r);
  const shoeM=mat(0x2a3a4a,{rim:0xffd070,k:.5}),lace=mat(0xff7a2a,{k:.4});
  for(let i=0;i<2;i++){const s=new THREE.Group();s.position.set(0,-.46,.06);BR.S[i].kn.add(s);const f=mesh(new THREE.TorusGeometry(.13,.014,6,20),shoeM,s);f.rotation.x=Math.PI/2;f.scale.set(.75,1.75,1);mesh(new THREE.BoxGeometry(.15,.01,.2),lace,s,0,0,0)}
  const smile=mesh(new THREE.TorusGeometry(.024,.006,8,18,Math.PI),new THREE.MeshBasicMaterial({color:0x3a0a0a}),BR.mo,0,.008,.002,false);smile.rotation.z=Math.PI;smile.visible=false;
  const air=mesh(new THREE.SphereGeometry(.3,24,16),new THREE.MeshBasicMaterial({color:0x1a2d56,transparent:true,opacity:.22,depthWrite:false}),S,0,0,0,false);
  const DG=makeBiscuit(S);DG.r.scale.setScalar(1.1);
  // POV rig (children of CP; camera looks down -z)
  const RIG=new THREE.Group();CP.add(RIG);
  const gr=mat(0x7f8899,{rim:0xa8d8ff,k:.5,roughness:.7}),wh=mat(0xf4f4f8,{rim:0xbfe4ff,k:.4,roughness:.8});
  // snout seen from the eyes: a tapered wedge (wide near the eyes, narrow at the nose) = grey fur on top, white below, black nose at the tip
  {const sh=[[.001,-.13],[.018,-.128],[.03,-.1],[.042,-.04],[.05,.03],[.052,.08]].map(a=>new THREE.Vector2(...a));const sn=new THREE.LatheGeometry(sh,28);sn.rotateX(-Math.PI/2);
    const top=mesh(sn,mat(0x5f6779,{rim:0x9fd0ff,k:.35,roughness:.8}),RIG,0,-.118,-.16,false);top.scale.set(1.05,.62,1);const und=mesh(sn.clone(),mat(0xb8bfcc,{rim:0x9fd0ff,k:.3}),RIG,0,-.128,-.163,false);und.scale.set(1.12,.5,.98);
    mesh(new THREE.SphereGeometry(.016,16,12),new THREE.MeshStandardMaterial({color:0x101014,roughness:.2}),RIG,0,-.106,-.292,false).scale.set(1.3,.85,1)}
  const tongue=mesh(new THREE.CapsuleGeometry(.013,.04,4,10),mat(0xff7f98,{k:.2}),RIG,0,-.13,-.27,false);tongue.rotation.x=Math.PI/2;
  const PAW=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.07,-.12,-.06);RIG.add(g);const pm=mat(0xc9d0dc,{rim:0x6fb8ff,k:.9,roughness:.8});mesh(new THREE.CapsuleGeometry(.021,.15,4,10),pm,g,0,-.1,0,false);const p=mesh(new THREE.SphereGeometry(.03,14,10),pm,g,0,-.19,-.008,false);p.scale.set(1,.7,1.3);return g});
  // snow spray
  const NP=90,SPR=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),mat(0xffffff,{rim:0xbfe4ff,k:.6}),NP),so=new THREE.Object3D();SPR.frustumCulled=false;S.add(SPR);
  const spray=(T,src,on,dir=[0,0,1],k=1)=>{for(let i=0;i<NP;i++){const per=.55,u=((T+rnd(i,1)*per)%per)/per,live=on&&rnd(i,2)<k;if(!live){so.scale.setScalar(1e-4)}else{const v=1.4+rnd(i,3)*1.6,sx=(rnd(i,4)-.5)*.9,sy=.8+rnd(i,5);so.position.set(src[0]+(dir[0]+sx*.5)*v*u*.5,src[1]+sy*v*u*.9-3.2*u*u*.6,src[2]+(dir[2]+sx*.5)*v*u*.5);so.scale.setScalar(.012+.02*rnd(i,6))}so.updateMatrix();SPR.setMatrixAt(i,so.matrix)}SPR.instanceMatrix.needsUpdate=true};
  const reset=h=>{h.r.position.set(0,0,0);h.r.rotation.set(0,0,0);h.b.position.set(0,0,0);h.b.rotation.set(0,0,0);h.sp.rotation.set(0,0,0);h.hd.rotation.set(0,0,0);h.saus.visible=false;for(let i=0;i<2;i++){h.arm(i,0,.1,.15);h.leg(i,0,0,0)}};
  const PITR=T=>.1+.3*sg(T,17.4,22.4);
  function state(T){const h=BR;reset(h);let fear=1,shut=0,lx=0,ly=0;const LOOP=T>=31.2,inWell=T<27.73||LOOP;
    if(inWell){const sy=gH(0,HZ);G.position.set(0,sy+.74,HZ);G.rotation.set(0,-Math.PI/2,0);h.r.rotation.x=Math.PI-.12;
      const kk=LOOP||T<8.6?1:T<12.1?mix(1,.35,sg(T,10.4,12)):T<24.2?.18:0;   // legs kick hard, then he goes calm
      for(let i=0;i<2;i++){const s=Math.sin(T*(kk>.5?9:4)+i*2.3);h.leg(i,.35*kk*s-.1,.12+.06*kk*s,.35+.6*kk*Math.max(0,s))}
      if(T<12.1||LOOP){for(let i=0;i<2;i++){const s=Math.sin(T*7+i*1.9);h.arm(i,-2.3+.6*s,.45+.2*s,.6+.3*s)}lx=Math.sin(T*4)*.7}
      else{const u=sg(T,12.2,13.4);for(let i=0;i<2;i++)h.arm(i,mix(-2.3,-.3,u),mix(.45,.12,u),mix(.6,2.55,u));fear=mix(1,.35,u);shut=T>13.4&&T<24.2?.55:0;if(T>=24.27){fear=0;shut=.35}}
      h.hd.rotation.x=.25}
    else{const y=gH(1.35,2.3);G.position.set(1.35,y,2.3);G.rotation.set(0,.55,0);h.b.position.y=-.78;h.leg(0,-1.45,.12,.35);h.leg(1,-1.35,.2,.6);h.sp.rotation.x=.1;h.arm(0,-.75,.2,1.1);h.arm(1,-.55,.55,1.5);fear=0;shut=.4;h.hd.rotation.set(.05,.35,.12)}
    h.face(fear,shut,lx,ly);const gr_=T>=24.27&&!LOOP;smile.visible=gr_;h.lip.visible=h.mi.visible=!gr_;if(gr_)h.mo.scale.set(1.2,1.2,1);h.lens.opacity=T>=24.27&&!LOOP?.85:.2;h.lens.color.set(T>=24.27?0xffffff:0xddeeff);
    // air pocket round his face, grows when he cups his hands
    G.updateMatrixWorld(true);const hp=V(0,1.68,.05);h.r.localToWorld(hp);air.position.copy(hp);air.scale.setScalar(.45+.35*sg(T,12.4,14.2));
    pit.scale.setScalar(T>=17.4&&!LOOP?PITR(T):1e-4);rimP.scale.setScalar(T>=17.4&&!LOOP?PITR(T)+.05:1e-4);bootPit.scale.setScalar(T>=8.7&&!LOOP?.12+.16*sg(T,8.7,10.3):1e-4);
    // Biscuit (third-person shots): runs in along +z, later digs at the side facing -x, then sits by Bramble
    const d=DG;let dx=.32,dz=4.2,dry=Math.PI,dp={run:1,wag:1.5,ear:.6,tongue:1};
    if(T<6.93){const u=sg(T,3.47,6.9);dz=mix(5.8,1.75,u);dx=.32}
    else if(T<17.4){dx=.32;dz=1.75;dp={wag:1,ear:.3}}
    else if(T<27.73){dx=DIG[0]+.42;dz=HZ+.02;dry=-Math.PI/2;dp={wag:.6,ear:.9,lookY:-.5}}
    else{dx=1.98;dz=2.42;dry=-Math.PI/2-.35;dp={sit:1,wag:2.2,tongue:1,ear:.6,lookY:.35}}
    d.pose(T,dp);d.r.position.set(dx,gH(dx,dz),dz);d.r.rotation.y=dry;
    if(T>=17.4&&T<27.73){d.b.rotation.x=.35;d.b.position.y=.33;d.legs.forEach((l,i)=>{if(l.f){const s=Math.sin(T*15+i*Math.PI);l.g.rotation.x=-1.0+.9*s;l.lo.rotation.x=.6*Math.max(0,-s)}})}
    return{}}
  // ---------- shots ----------
  let mode='';const env=m=>{if(m===mode)return;mode=m;if(m==='x'){S.background=XC;fog.color.copy(XC);fog.density=.3;xl.intensity=4;sunD.visible=false;air.visible=true;K.R.toneMappingExposure=1.0}else{S.background=SKY;fog.color.set(0xdcefff);fog.density=.016;xl.intensity=0;sunD.visible=true;air.visible=false;K.R.toneMappingExposure=.9}};
  const key=(q)=>{LT.k.position.set(q[0]+3,q[1]+5,q[2]+4);LT.k.target.position.set(...q)};
  const shot=(c,p,q,f,{m='o',up,bl=.72,shk=0,T=0,rig=false}={})=>{env(m);RIG.visible=rig&&c===CP;DG.r.visible=!RIG.visible;if(rig&&bl===.72)bl=.42;aim(c,p,q,f,up);key(q);if(m==='x'){xl.position.set(p[0]*.5+q[0]*.5,q[1]+.6,p[2]*.5+q[2]*.5)}K.shot(S,c,0,H,bl,shk,T)};
  // POV rig animation: pant bob, run strides, dig strokes, lick
  const pov=(T,{run=0,dig=0,lick=0}={})=>{RIG.position.set(0,.004*Math.sin(T*24),0);tongue.visible=lick>0||run>0;tongue.scale.set(1,1,1);tongue.position.set(0,-.128,-.285-.06*lick*Math.max(0,Math.sin(T*16)));
    PAW.forEach((g,i)=>{const s=Math.sin(T*(dig?15:14)+i*Math.PI);g.rotation.set(dig?1.35+.6*s:run?.9+.55*s:.2,0,0);g.visible=dig||run})};
  const bob=(T,a)=>[Math.sin(T*14)*.025*a,Math.abs(Math.sin(T*14))*.05*a];
  const LN=[];let cur=null;for(const c of VO.lines){if(!cur||c.t0>cur.end+.05){cur={t:c.t0,caps:[]};LN.push(cur)}cur.caps.push(c);cur.end=c.t1}
  const words=(T,y=230)=>{let k=-1;for(let i=0;i<LN.length;i++)if(T>=LN[i].t-.05)k=i;if(k<0)k=0;const L=LN[k].caps.map(c=>{const col=/\br:/.test(c.cap)?'r':/\bg:/.test(c.cap)?'g':'w';const s=c.cap.replace(/[rgyoc]:/g,'').replace(/_/g,' ').toUpperCase();return[s,col,k==0?-1:c.t0-.05,col=='w'?96:118]});K.words(L,T,y)};
  // tracker: SNOW TO HIS FACE (cm). Digging at the boots makes it WORSE (the face is further away), the side brings it down, 0 = BREATHING
  const DIST=T=>T<8.7?110:T<10.4?mix(110,165,sg(T,8.7,10.3)):T<16.6?165:T<17.4?mix(165,90,sg(T,16.6,17.4)):T<24.27?mix(90,10,sg(T,17.4,22.4)):0;
  const tracker=(T,y0=1205,big=0)=>{const v=Math.round(DIST(T)/5)*5,ok=T>=24.27,c=ok?'#5fe08a':v>120?'#ff4d5a':T>20.8?'#ff4d5a':'#ffcf70',hh=big?190:128;x.save();x.fillStyle='rgba(8,14,30,.62)';x.fillRect(40,y0,1000,hh);
    x.font=`${big?54:42}px Anton`;x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#fff';x.fillText(ok?'HIS FACE IS OUT':'SNOW TO HIS FACE',78,y0+(big?72:52));
    x.textAlign='right';const pulse=(!ok&&(v>120||T>20.8))?.6+.4*Math.sin(T*12):1;x.globalAlpha=pulse;x.fillStyle=c;x.shadowColor=c;x.shadowBlur=22;x.font=`${big?120:84}px Anton`;x.fillText(ok?'BREATHING':`${v} CM`,1002,y0+(big?160:108));
    x.globalAlpha=1;x.shadowBlur=0;const bw=560*cl(1-DIST(T)/170);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(78,y0+(big?110:76),560,big?34:24);x.fillStyle=c;x.fillRect(78,y0+(big?110:76),ok?560:bw,big?34:24);x.restore()};
  const black=a=>{x.fillStyle=`rgba(2,3,8,${a})`;x.fillRect(0,0,W,H)};
  const sy0=gH(0,HZ);
  const hook=(T,q)=>{pov(T);shot(CP,[.32,.52,2.75-.12*q],[0,sy0+.42,HZ],62,{rig:true,T})};
  return T=>{const b=Math.min(18,Math.floor(T/B+1e-6)),t=T-b*B;x.globalAlpha=1;state(T);SPR.visible=true;
    if(b<=1){spray(T,[0,1.2,HZ],T<1.8,[0,-1,0],.5);hook(T,T);K.grade(T,.5);words(T)}
    else if(b==2){spray(T,[0,0,0],false);pov(T,{run:1});const [bx,by]=bob(T,1),z=mix(4.6,2.4,t/B);shot(CP,[.3+bx,.5+by,z],[0,sy0+.4,HZ],66,{rig:true,T});K.grade(T);K.flash(t,'255,255,255',.5,.2);words(T)}
    else if(b==3){spray(T,[0,0,0],false);shot(C,[4.2-.3*t,.75,5.6-.2*t],[.2,.35,1.6],38,{T});K.grade(T);words(T)}
    else if(b==4){spray(T,[0,0,0],false);shot(C,[2.6-.15*t,-.5,HZ+1.6],[0,-.5,HZ],44,{m:'x',T});K.grade(T);words(T)}
    else if(b==5){spray(T,[0,sy0+.05,1.02],true,[-1,0,-.2]);pov(T,{dig:1});shot(CP,[.2,.5,1.75],[0,sy0+.28,.95],64,{rig:true,T,shk:.004});K.grade(T);words(T);tracker(T)}
    else if(b==6){spray(T,[0,sy0+.05,1.02],t<.4,[-1,0,-.2]);pov(T);const pan=sg(t,.7,1.6);shot(CP,[.2,.5,1.7],[mix(0,DIG[0],pan),mix(sy0-.2,sy0-.05,pan),mix(1.0,DIG[1],pan)],66,{rig:true,T});K.grade(T);K.flash(t,'255,60,80',.55,.35);words(T);tracker(T)}
    else if(b==7){spray(T,[0,0,0],false);shot(C,[1.9,-.72,HZ+1.5-.1*t],[0,-.78,HZ],42,{m:'x',T});K.grade(T);words(T)}
    else if(b==8){spray(T,[0,0,0],false);shot(C,[.78-.05*t,-1.2,HZ+.25],[.05,-1.3,HZ],40,{m:'x',up:[0,-1,0],T});K.grade(T);words(T)}
    else if(b==9){spray(T,[0,0,0],false);pov(T,{run:1});const u=sg(t,0,B),a=mix(.2,1.35,u),r=mix(1.9,1.35,u),[bx,by]=bob(T,.8);shot(CP,[Math.sin(a)*r+bx,.48+by,Math.cos(a)*r+HZ*.4],[DIG[0]-.2,sy0-.1,HZ],68,{rig:true,T});K.grade(T);words(T);tracker(T)}
    else if(b==10||b==12){const dp=b==12;spray(T,[DIG[0],gH(...DIG),DIG[1]],true,[.2,0,1.2]);pov(T,{dig:1});shot(CP,[DIG[0]+(dp?.3:.5),dp?.33:.47,DIG[1]+.02],[DIG[0]-.1,gH(...DIG)-(dp?.5:.25),DIG[1]],66,{rig:true,T,shk:.005});K.grade(T);words(T);tracker(T)}
    else if(b==11){spray(T,[DIG[0]+.2,gH(...DIG)+.05,DIG[1]],true,[1,0,.1]);shot(C,[3.6-.2*t,.9,3.9],[.5,.2,.9],40,{T});K.grade(T);words(T);tracker(T)}
    else if(b==13){black(1);tracker(T,860,1);x.save();x.globalAlpha=1-sg(t,1.2,1.7);words(T);x.restore()}
    else if(b==14||b==15){spray(T,[0,0,0],false);pov(T,{lick:b==15?1:0,dig:b==14&&t<.35?1:0});const hp=air.position;shot(CP,[hp.x+.62,hp.y-.02,hp.z+.05],[hp.x,hp.y,hp.z],58,{m:'x',rig:true,up:[.35,-1,0],T});K.grade(T);if(b==14)K.flash(t,'255,255,255',.75,.3);words(T);tracker(T)}
    else if(b==16||b==17){spray(T,[0,0,0],false);const q=T-27.73;shot(C,[3.0-.1*q,1.15,6.4-.3*q],[1.6,.5,2.35],36,{T});K.grade(T);words(T)}
    else{spray(T,[0,1.2,HZ],false);hook(T,0);K.grade(T,.5);words(T)}
  }}
