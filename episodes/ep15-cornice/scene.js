// ep15 THE CORNICE: first Bramble episode in the cinematic STORY look (STORY_STYLE.md). 29 bars of 1.6 s; one new angle per bar.
// World: a ridge runs along x. Solid rock up to the REAL EDGE at z=0; wind-built snow lip (cornice) overhangs the drop to z~4.3 (leeward = +z).
// The lip breaks at the crack line z=-0.8 (further back than the edge). Bramble + Biscuit are rebuilt from the cine Hero + a new smooth husky.
import {THREE,Hero,mat,glow,sky,lights,mesh,rbox,V,cl,ea,sg,mix,rnd,W,H,COL} from '/engine/cine/cine.js';
export const B=1.6,DUR=46.4;
const CZ=-0.8, PIV=[-0.62,CZ];            // crack line and the lip's hinge (y,z)
const TOP=[[-16,-8.6],[-6,-2.75],[-2.5,-.5],[-1.2,-.02],[-.8,0],[1.5,.06],[3.2,.04],[3.9,-.05],[4.2,-.3]];
const topY=z=>{for(let i=1;i<TOP.length;i++)if(z<=TOP[i][0]){const[a,b]=TOP[i-1],[c,d]=TOP[i];return mix(b,d,(z-a)/(c-a))}return -.3};
const LIP=[[-.8,0],[1.5,.06],[3.2,.04],[3.95,-.08],[4.25,-.4],[4.1,-.85],[3.7,-1.05],[3.2,-1],[2.2,-1.3],[1.1,-1.8],[.45,-2.5],[.25,-2.7],[.1,-1.4],[0,-.75],[-.6,-.55],[-.8,-.62]];
const ROCK=[[-16,-9],[-6,-3.2],[-2.5,-1],[-.6,-.55],[0,-.75],[.5,-6],[.9,-20],[1.6,-60],[-16,-60]];
const SNOW=[[-16,-8.6],[-6,-2.75],[-2.5,-.5],[-1.2,-.02],[-.8,0],[-.8,-.62],[-.6,-.55],[-2.5,-1],[-6,-3.2],[-16,-9]];
export default async function(K){
  const x=K.x,S=new THREE.Scene(),cam=f=>new THREE.PerspectiveCamera(f,.5625,.05,600),aim=(c,p,q,f)=>{c.position.set(...p);c.lookAt(...q);if(f){c.fov=f}};
  const C=cam(44),C2=cam(40);
  const SKY_W=sky('#211a4e','#a597cf'),SKY_C=sky('#1d1846','#f0a07a');S.background=SKY_W;
  const fog=new THREE.FogExp2(0xb6addb,.03);S.fog=fog;
  const LT=lights(S,{key:0xffc490,ki:1.45,rimL:0xff6a9a,rimR:0x6ab8ff,ri:5,amb:0x9a9ad8,ai:1.35});
  const moon=new THREE.DirectionalLight(0xcfc4ff,.9);moon.position.set(3,10,6);S.add(moon);
  const snowM=mat(0xcdd4ee,{rim:0x9fd0ff,k:.45,roughness:.92}),snowCut=mat(0xc9d6ff,{rim:0x7fb0ff,k:.3,roughness:.95}),rockM=mat(0x2b2444,{rim:0xff7a9a,k:.35,roughness:.8}),rockCut=mat(0x3a2236,{rim:0xff6a6a,k:.2});
  const shape=P=>{const s=new THREE.Shape();s.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)s.lineTo(P[i][0],P[i][1]);return s};
  const lipShape=()=>{const s=new THREE.Shape();s.moveTo(-.8,0);s.splineThru(LIP.slice(1,12).map(a=>new THREE.Vector2(...a)));for(const p of LIP.slice(12))s.lineTo(...p);return s};
  // extrude a (z,y) profile along world x from x1 down to x1-D (rotation maps shape-x -> world z, extrude -> world -x)
  const ext=(sh,D,m,x1,par)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false,curveSegments:22});const o=new THREE.Mesh(g,m);o.rotation.y=-Math.PI/2;o.position.x=x1;o.castShadow=o.receiveShadow=true;par.add(o);return o};
  const PR=[]; // footprint list [x,z,side,kind]
  const pathZ=xx=>xx<-12?-2:xx<-4?mix(-2,2.4,ea((xx+12)/8)):2.4;
  for(let xx=-30;xx<2.6;xx+=.36)PR.push([xx,pathZ(xx),PR.length%2?1:-1,'b']);
  for(let xx=-30;xx<3.4;xx+=.22)PR.push([xx+.8,pathZ(xx)+.55+.03*Math.sin(xx*9),PR.length%2?1:-1,'d']);
  function ridge(x1,D){const g=new THREE.Group();S.add(g);const capR=x1<10;
    ext(shape(ROCK),D,capR?[rockCut,rockM]:rockM,x1,g);ext(shape(SNOW),D,capR?[snowCut,snowM]:snowM,x1,g);
    const lip=new THREE.Group();lip.position.set(0,PIV[0],PIV[1]);g.add(lip);const li=new THREE.Group();li.position.set(0,-PIV[0],-PIV[1]);lip.add(li);ext(lipShape(),D,capR?[snowCut,snowM]:snowM,x1,li);
    const crack=new THREE.Group();crack.position.set(0,.012,CZ);g.add(crack);for(let i=-12;i<12;i++){const q=mesh(new THREE.BoxGeometry(.56,.03,.07),new THREE.MeshBasicMaterial({color:0x14082a}),crack,i*.5+.25,0,(i%2?.05:-.05),false);q.rotation.y=(i%2?1:-1)*.2}
    let cut=null;if(capR){cut=mesh(new THREE.PlaneGeometry(.05,.64),new THREE.MeshBasicMaterial({color:0x0a0618}),g,x1+.004,-.31,CZ,false);cut.rotation.y=Math.PI/2}
    // footprints: dark-blue dents; those beyond the crack ride on the lip
    const pm=new THREE.MeshBasicMaterial({color:0x5a5a9a,transparent:true,opacity:.75}),pg=new THREE.CircleGeometry(1,10);pg.rotateX(-Math.PI/2);
    const mk=(list,par,dy)=>{const m=new THREE.InstancedMesh(pg,pm,list.length),o=new THREE.Object3D();list.forEach((p,i)=>{o.position.set(p[0],topY(p[1])+.012+dy,p[1]+p[2]*(p[3]=='b'?.11:.05));o.scale.set(p[3]=='b'?.07:.035,1,p[3]=='b'?.13:.04);o.rotation.y=0;o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.count=0;par.add(m);return{m,list}};
    const pA=mk(PR.filter(p=>p[1]<CZ&&p[0]<x1-.1),g,0),pB=mk(PR.filter(p=>p[1]>=CZ&&p[0]<x1-.1),li,0);
    return{g,lip,crack,cut,pA,pB}}
  const RC=ridge(4.5,70),RF=ridge(60,130);
  // world: cloud sea far below, distant peaks, rocks on the windward slope
  const cloudM=mat(0xd8d0f4,{rim:0xffb0d0,k:.3,roughness:1});const cl0=mesh(new THREE.PlaneGeometry(900,900),cloudM,S,0,-34,0,false);cl0.rotation.x=-Math.PI/2;
  for(let i=0;i<70;i++){const q=mesh(new THREE.SphereGeometry(1,14,10),cloudM,S,(rnd(i)-.5)*160,-33+rnd(i,1)*3,8+rnd(i,2)*90,false);q.scale.set(6+rnd(i,3)*10,2+rnd(i,4)*3,6+rnd(i,5)*8)}
  const pkM=mat(0x4a4078,{rim:0xffa0c0,k:.4}),pkS=mat(0xf4f0ff,{rim:0xffc0d0,k:.4});
  for(let i=0;i<16;i++){const h=40+rnd(i,7)*60,px=(rnd(i,8)-.5)*400,pz=140+rnd(i,9)*160;mesh(new THREE.ConeGeometry(h*.55,h,7),pkM,S,px,-34+h/2,pz,false);mesh(new THREE.ConeGeometry(h*.2,h*.36,7),pkS,S,px,-34+h*.82,pz,false)}
  for(let i=0;i<18;i++){const zz=-3.2-rnd(i,2)*8,xx=(rnd(i,3)-.5)*40;const r=mesh(new THREE.DodecahedronGeometry(.3+rnd(i,4)*.5,1),rockM,S,xx,topY(zz)+.05,zz);r.scale.y=.6}
  // snowfall blowing over the lip (+z)
  const SN=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),glow(0xffffff,1.1),520),so=new THREE.Object3D();SN.frustumCulled=false;S.add(SN);
  const snow=(t,c,amt=1,wind=1)=>{for(let i=0;i<520;i++){const on=rnd(i,9)<amt;const l=(t*(.22+.1*rnd(i))+rnd(i,1))%1;so.position.set(c[0]+(rnd(i,2)-.5)*10,c[1]+4-l*8,c[2]+(rnd(i,3)-.5)*10+((t*wind*1.4+rnd(i,4)*10)%10)-5);so.scale.setScalar(on?.018+.016*rnd(i,5):1e-4);so.updateMatrix();SN.setMatrixAt(i,so.matrix)}SN.instanceMatrix.needsUpdate=true};
  // falling chunks + powder
  const CH=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),snowM,90),co=new THREE.Object3D();CH.frustumCulled=false;S.add(CH);
  const PW=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:0xf2efff,transparent:true,opacity:.4,roughness:1,depthWrite:false}),60),po=new THREE.Object3D();PW.frustumCulled=false;S.add(PW);

  // ---------- BRAMBLE (cine Hero, dressed) ----------
  const TOPC=0xc0282a;
  function bramble(){const h=new Hero(S,{skin:0xe6a07a,hair:0xc4561f,top:TOPC,leg:0x34384a,glove:0x3a2a26,shoe:0x3a2418,trim:0x1a1a1a,long:false,rim:0xff9a6a});
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#c0282a';g.fillRect(0,0,128,128);g.fillStyle='rgba(15,10,12,.72)';for(let i=0;i<4;i++){g.fillRect(i*32+8,0,14,128);g.fillRect(0,i*32+8,128,14)}g.fillStyle='rgba(15,10,12,.4)';for(let i=0;i<4;i++){g.fillRect(i*32+25,0,3,128);g.fillRect(0,i*32+25,128,3)}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,3);
    h.r.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===new THREE.Color(TOPC).getHex()){o.material.map=tx;o.material.color.set(0xffffff)}});
    const hr=mat(0xa4481c,{rim:0xff9050,k:.25,roughness:.8});
    const be=mesh(new THREE.SphereGeometry(.143,32,20,Math.PI/2-1.35,2.7,1.9,1.15),hr,h.hd,0,.175,.012);be.scale.set(1.02,1.05,1.06);const sc=mesh(new THREE.TorusGeometry(.085,.045,12,28),mat(0xe8a830,{rim:0xffe0a0,k:.5,roughness:.9}),h.sp,0,.55,.0);sc.rotation.x=Math.PI/2;
    const mu=mesh(new THREE.CapsuleGeometry(.018,.07,4,10),hr,h.hd,0,.132,.13,false);mu.rotation.z=Math.PI/2;h.mo.position.set(0,.098,.148);
    const fr=mat(0x222226,{rim:0x9fd0ff,k:.3,metalness:.4,roughness:.3});h.lens=new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.18,roughness:.1});
    for(const d of[-1,1]){const r=mesh(new THREE.TorusGeometry(.036,.0055,8,24),fr,h.hd,d*.05,.19,.133,false);const l=mesh(new THREE.CircleGeometry(.034,20),h.lens,h.hd,d*.05,.19,.131,false);const a=mesh(new THREE.CapsuleGeometry(.004,.11,3,6),fr,h.hd,d*.105,.195,.07,false);a.rotation.x=Math.PI/2}
    const br=mesh(new THREE.TorusGeometry(.012,.004,6,10,Math.PI),fr,h.hd,0,.195,.134,false);
    const teal=mat(0x1fa3a0,{rim:0x9ff0ff,k:.5,roughness:.85});const bn=mesh(new THREE.SphereGeometry(.152,32,16,0,Math.PI*2,0,1.55),teal,h.hd,0,.205,-.012);bn.scale.set(1,1.08,1.03);
    const cu=mesh(new THREE.TorusGeometry(.146,.03,10,32),teal,h.hd,0,.225,-.01);cu.rotation.x=Math.PI/2-.12;mesh(new THREE.SphereGeometry(.055,16,12),mat(0xf4f0e8,{rim:0x9ff0ff,k:.5,roughness:1}),h.hd,0,.39,-.03);
    mesh(rbox(.32,.4,.17,.05),mat(0x2f6a4a,{rim:0xffb070,k:.4}),h.sp,0,.26,-.2);mesh(new THREE.CylinderGeometry(.06,.06,.3,14),mat(0x6a3a2a),h.sp,0,.5,-.2).rotation.z=Math.PI/2;
    h.saus=new THREE.Group();h.S[1].el.add(h.saus);h.saus.position.set(0,-.29,.04);mesh(new THREE.CapsuleGeometry(.025,.13,6,12),mat(0xb5462a,{rim:0xffd070,k:1.2,roughness:.35}),h.saus).rotation.x=Math.PI/2.4;
    return h}
  const BR=bramble();
  // ---------- BISCUIT (smooth husky pup) ----------
  function dog(){const r=new THREE.Group();S.add(r);const b=new THREE.Group();b.position.y=.38;r.add(b);
    const gr=mat(0x7f8899,{rim:0xa8d8ff,k:.55,roughness:.7}),wh=mat(0xf4f4f8,{rim:0xbfe4ff,k:.45,roughness:.8}),dk=new THREE.MeshBasicMaterial({color:0x101018}),pk=mat(0xff8a9a,{k:.2});
    const t=mesh(new THREE.CapsuleGeometry(.13,.3,8,18),gr,b);t.rotation.x=Math.PI/2;const be=mesh(new THREE.CapsuleGeometry(.11,.26,8,16),wh,b,0,-.045,.01);be.rotation.x=Math.PI/2;
    mesh(new THREE.SphereGeometry(.13,20,16),wh,b,0,.01,.2).scale.set(1,1.1,.9);const col=mesh(new THREE.TorusGeometry(.085,.018,8,24),mat(0xe03a3a,{rim:0xffd070,k:.6}),b,0,.13,.25);col.rotation.x=1.1;
    const hd=new THREE.Group();hd.position.set(0,.22,.3);b.add(hd);mesh(new THREE.SphereGeometry(.118,26,20),gr,hd).scale.set(1,.95,1.05);mesh(new THREE.SphereGeometry(.1,22,16),wh,hd,0,-.035,.045).scale.set(1.02,.85,1);
    const mz=mesh(new THREE.CapsuleGeometry(.048,.07,6,12),wh,hd,0,-.05,.13);mz.rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.024,12,10),dk,hd,0,-.035,.205,false);
    const eyes=[-1,1].map(d=>{const e=mesh(new THREE.SphereGeometry(.024,16,12),glow(0x3fb2ff,1.3),hd,d*.047,.02,.098,false);mesh(new THREE.SphereGeometry(.012,10,8),dk,hd,d*.049,.02,.119,false);mesh(new THREE.SphereGeometry(.005,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),hd,d*.045,.028,.124,false);mesh(new THREE.SphereGeometry(.02,10,8),wh,hd,d*.045,.06,.092,false).scale.set(1.3,.55,.5);return e});
    const ears=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.062,.085,-.01);hd.add(g);mesh(new THREE.ConeGeometry(.045,.11,14),gr,g,0,.05,0);mesh(new THREE.ConeGeometry(.026,.07,10),pk,g,0,.04,.018,false);g.rotation.z=-d*.22;return g});
    const tg=mesh(new THREE.CapsuleGeometry(.022,.04,4,8),pk,hd,0,-.1,.15,false);tg.scale.z=.5;
    const tl=new THREE.Group();tl.position.set(0,.08,-.25);b.add(tl);const ta=mesh(new THREE.TorusGeometry(.09,.034,10,22,Math.PI*1.15),gr,tl,0,.08,0);ta.rotation.set(0,Math.PI/2,-.3);mesh(new THREE.SphereGeometry(.036,12,10),wh,tl,0,.17,.04);
    const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([sx,sz])=>{const g=new THREE.Group();g.position.set(sx*.075,-.03,sz*.16);b.add(g);mesh(new THREE.CapsuleGeometry(.038,.13,4,10),sz>0?wh:gr,g,0,-.08,0);const lo=new THREE.Group();lo.position.y=-.17;g.add(lo);mesh(new THREE.CapsuleGeometry(.03,.12,4,8),wh,lo,0,-.07,0);mesh(new THREE.SphereGeometry(.04,12,8),wh,lo,0,-.16,.02).scale.set(1,.6,1.3);return{g,lo,f:sz>0}});
    return{r,b,hd,ears,tg,tl,legs,eyes,
      pose(t,o={}){const{run=0,walk=0,sit=0,wag=1,ear=0,tongue=0,lookX=0,lookY=0}=o;b.rotation.set(0,0,0);b.position.y=.38;
        const ph=t*(run?15:9);legs.forEach((l,i)=>{const s=Math.sin(ph+(l.f?0:Math.PI)+(i%2)*(run?.5:Math.PI));l.g.rotation.x=(run*.75+walk*.4)*s;l.lo.rotation.x=Math.max(0,-(run*.7+walk*.35)*Math.cos(ph+(l.f?0:Math.PI)))});
        b.position.y+=run*.05*Math.abs(Math.sin(ph))+walk*.012*Math.abs(Math.sin(ph));b.rotation.x=run*.08*Math.sin(ph);
        if(sit){b.rotation.x=-.62*sit;b.position.y=.38-.07*sit;legs.forEach(l=>{if(l.f){l.g.rotation.x=.62*sit;l.lo.rotation.x=0}else{l.g.rotation.x=-.9*sit;l.lo.rotation.x=1.5*sit}})}
        tl.rotation.z=.5*wag*Math.sin(t*14);tl.rotation.x=-.2;ears.forEach((e,i)=>{e.rotation.x=-.5*cl(-ear);e.rotation.z=-(i?1:-1)*(.22+.3*cl(-ear))});
        hd.rotation.set(-lookY+.6*sit*0,lookX,0);hd.rotation.x+=.62*sit;tg.visible=tongue>0;tg.position.y=-.1-.02*tongue}}}
  const DG=dog();DG.r.scale.setScalar(1.05);

  // ---------- pose helpers ----------
  const reset=h=>{h.r.rotation.set(0,0,0);h.b.position.set(0,0,0);h.b.rotation.set(0,0,0);h.sp.rotation.set(0,0,0);h.hd.rotation.set(0,0,0);h.float(0,0);h.saus.visible=false;for(let i=0;i<2;i++){h.arm(i,0,.1,.15);h.leg(i,0,0,0)}};
  const walk=(h,ph,a=1)=>{const s=Math.sin(ph);h.leg(0,-.45*s*a,0,Math.max(0,.7*Math.cos(ph))*a);h.leg(1,.45*s*a,0,Math.max(0,-.7*Math.cos(ph))*a);h.arm(0,.35*s*a,.12,.3);h.arm(1,-.35*s*a,.12,.3);h.b.position.y=.025*Math.abs(Math.cos(ph))*a;h.sp.rotation.y=.06*s*a};
  const kneel=(h,k)=>{h.b.position.y=-.45*k;h.leg(0,-1.45*k,.05,1.55*k);h.leg(1,.05*k,.05,1.55*k);h.sp.rotation.x=.12*k};
  // ---------- the story state at time T ----------
  const BRX=T=>.5+.23*Math.min(T,7.4);
  function state(T){reset(BR);const h=BR;let bx=BRX(T),bz=2.4,ry=Math.PI/2,fear=0,lens=.18;
    if(T<7.4){walk(h,T*5.2,.8)}else{const st=sg(T,7.4,7.9);h.b.position.y=0}
    h.face(0,0,0,0);
    if(T>=8){fear=sg(T,8.1,8.6);h.hd.rotation.x=.5*sg(T,8.2,8.7)*(1-sg(T,12.6,13.2));h.hd.rotation.y=-.9*sg(T,8.6,9.4)*(1-sg(T,12.8,13.4));h.arm(0,-.25,.28*fear,.5);h.arm(1,-.25,.28*fear,.5)}
    if(T>=12.8)ry=mix(Math.PI/2,Math.PI,sg(T,12.8,13.8));  // turns to face the ridge (-z)
    if(T>=16.4&&T<19){const u=sg(T,16.6,18.9);bz=mix(2.4,-1.7,u);if(T<18.95)walk(h,(T-16.6)*3.4,.55);h.arm(0,-.5,.5,.6);h.arm(1,-.5,.5,.6)}
    if(T>=18.9)bz=-1.7;
    if(T>=19){ry=mix(Math.PI,0,sg(T,19,19.7));fear=mix(fear,.75,sg(T,19,19.6));h.arm(0,-.1,.2,.3);h.arm(1,-.1,.2,.3)}
    if(T>=22.6){kneel(h,sg(T,22.8,23.6));bz=-1.9}
    if(T>=24.1){h.saus.visible=T>24.3;h.arm(1,mix(-.1,-1.25,sg(T,24.1,24.7)),.12,.25);h.arm(0,-.4,.25,.6);fear=mix(fear,.35,sg(T,24.4,25))}
    if(T>=27.4){fear=mix(fear,1,sg(T,27.4,27.9));h.arm(0,-1.2,.35,.3);h.arm(1,-1.3,.3,.25)}
    if(T>=30.4){h.saus.visible=false;const u=T-30.4;fear=mix(.9,0,sg(T,31.5,33.5));h.arm(0,-1.05,.42,1.15);h.arm(1,-1.05,.42,1.15);h.sp.rotation.x=.25;h.hd.rotation.x=.15}
    if(T>=35.2&&T<36.8){bz=-1.9}
    if(T>=36.8&&T<38.4){lens=mix(.18,.95,sg(T,37.3,37.6));h.face(0,sg(T,37.4,37.6)*.9,0,0)}
    if(T>=38.4){reset(h);bz=-3.3;bx=1.4-.75*(T-38.4);ry=-Math.PI/2;walk(h,T*5,.9);fear=0;lens=mix(.95,.18,sg(T,38.4,39.4))}
    if(T<36.8||T>=38.4)h.face(fear,T>=7.4&&T<8?0:(Math.sin(T*1.7)>.985?1:0),T>=8&&T<13?-.5:0,T>=8&&T<12?-.6:0);
    h.lens.opacity=lens;h.r.position.set(bx,topY(bz),bz);h.r.rotation.y=ry;
    // Biscuit
    const d=DG;let dx=bx+.85,dz=3.0,dry=Math.PI/2,dp={walk:1,wag:1,tongue:1};
    if(T>=7.2){dx=BRX(7.2)+.85;dp={sit:sg(T,7.2,7.7),wag:1.2,tongue:1,lookX:-.4}}
    if(T>=8)dp={sit:1,wag:.2,ear:-.6,lookY:.3,lookX:-.6};
    if(T>=14)dp={sit:1,wag:1.3,tongue:1,lookX:-1};
    if(T>=19){dry=Math.PI;dp={sit:1,wag:1.6,tongue:1,lookY:-.2}}
    if(T>=20.8&&T<22.4){const u=T-20.8;dry=Math.PI;dp={sit:1,wag:1.8,tongue:u>.7?1:0,lookY:-.5+.9*sg(T,21.3,21.6),lookX:.3*Math.sin(T*4)}}
    if(T>=22.4){dry=Math.PI;dp={sit:1,wag:.6,ear:T>25.8?.8:0,lookY:-.1}}
    if(T>=26.2){const u=sg(T,26.3,28.3);dz=mix(3.0,-1.25,u);dx=mix(BRX(7.2)+.85,bx,u);dry=Math.PI;dp={run:T<28.3?1:0,wag:1,tongue:1,ear:.3}}
    if(T>=28.3){dx=bx;dz=-1.25;dry=Math.PI;dp={sit:0,wag:2,tongue:1,lookY:.7}}
    if(T>=30.4&&T<38.4){dx=bx;dz=-1.42;dry=Math.PI;dp={wag:2.2,tongue:1,lookY:.4}}
    if(T>=38.4){dx=bx-.75;dz=-3.0;dry=-Math.PI/2;dp={walk:1,wag:1.2,tongue:1}}
    d.pose(T,dp);d.r.position.set(dx,topY(dz),dz);d.r.rotation.y=dry;if(T>=30.4&&T<38.4){d.r.position.y+=.32;d.b.rotation.x=-.75;d.legs.forEach(l=>{if(!l.f){l.g.rotation.x=.75}else{l.g.rotation.x=-.5;l.lo.rotation.x=.6}})}
    if(T>=26.3&&T<28.3)d.r.position.y+=.06*Math.abs(Math.sin(T*15));
    if(T>=36.8&&T<38.4){d.hd.rotation.x=-.9;d.tg.visible=true;d.hd.position.y=.22+.04*Math.sin(T*18)}else d.hd.position.y=.22;
    // lip: cracks at 8 s, sags from 21 s, opens at 27 s, falls at 30.6 s
    let rot=0,dy=0,dzz=0,crk=sg(T,8,8.7),gap=0;
    if(T>=21)rot=.012*sg(T,21,21.4);if(T>=27){rot+=.05*sg(T,27,28.6);gap=.08*sg(T,27,28.6)}
    if(T>=30.6){const u=T-30.6;rot+=.9*u*u*.2;dy=-1.6*u*u;dzz=.6*u}
    for(const R of[RC,RF]){R.lip.rotation.x=rot;R.lip.position.set(0,PIV[0]+dy,PIV[1]+dzz+gap);R.lip.visible=T<36;R.crack.scale.set(Math.max(1e-3,crk),1,1+gap*14);R.crack.position.x=.5;
      if(R.cut){R.cut.visible=T>=8;R.cut.scale.x=1+gap*20}
      const nA=R.pA.list.filter(p=>p[0]<=(p[3]=='b'?bx:dx)||T>=8).length,nB=R.pB.list.filter(p=>p[0]<=(p[3]=='b'?BRX(Math.min(T,7.4)):BRX(Math.min(T,7.2))+.85)).length;R.pA.m.count=nA;R.pB.m.count=nB}
    // chunks off the nose (21 s, 27 s) and the whole lip (30.6 s)
    for(let i=0;i<90;i++){const t0=i<12?21.1+rnd(i)*.4:i<24?27+rnd(i)*1.4:30.7+rnd(i)*1.2,u=T-t0;if(u<0||u>4){co.scale.setScalar(1e-4)}else{const zz=i<24?3.9+rnd(i,2)*.4:CZ+rnd(i,2)*5;co.position.set(-3+rnd(i,3)*8,-.3-(i<24?.4:1.5*rnd(i,4))-4.9*u*u*.8,zz+.6*u+(i>=24?.8*u:0));co.rotation.set(u*3+i,u*2,i);co.scale.setScalar((i<24?.06:.12+.25*rnd(i,5))*(1-u/5))}co.updateMatrix();CH.setMatrixAt(i,co.matrix)}CH.instanceMatrix.needsUpdate=true;
    for(let i=0;i<60;i++){const u=T-31.6-rnd(i)*.6;if(u<0||T>45){po.scale.setScalar(1e-4)}else{po.position.set(-8+rnd(i,1)*11,-9-rnd(i,2)*8+u*1.0,1.8+rnd(i,3)*3.5+u*.6);po.scale.setScalar((.8+rnd(i,4)*1.2)*(1-Math.exp(-u*1.2))*1.6)}po.updateMatrix();PW.setMatrixAt(i,po.matrix)}PW.instanceMatrix.needsUpdate=true;PW.material.opacity=.42*(1-sg(T,34,40));
    return{bx,bz,dx,dz}}
  const showR=cut=>{RC.g.visible=cut;RF.g.visible=!cut};
  const env=(f,clear=0)=>{fog.density=f;S.background=clear>.5?SKY_C:SKY_W;fog.color.set(clear>.5?0xe6b8c0:f<.01?0x4a3f86:0xb6addb)};
  const key=(p,q)=>{LT.k.position.set(...p);LT.k.target.position.set(...q)};
  const proj=(v,c,y0,h)=>{const p=V(...v).project(c);return[(p.x+1)/2*W,y0+(1-p.y)/2*h]};
  const arrow=(px,py,lab,c='#7fe3ff',a=1,up=0)=>{x.save();x.globalAlpha=a;x.strokeStyle=c;x.fillStyle=c;x.shadowColor=c;x.shadowBlur=18;x.lineWidth=7;const ex=px+(up?0:150),ey=py+(up?-150:90);x.beginPath();x.moveTo(ex,ey);x.lineTo(px+(up?0:22),py+(up?-22:13));x.stroke();x.beginPath();const an=Math.atan2(py-ey,px-ex);x.moveTo(px,py);x.lineTo(px-30*Math.cos(an-.45),py-30*Math.sin(an-.45));x.lineTo(px-30*Math.cos(an+.45),py-30*Math.sin(an+.45));x.fill();x.font='48px Anton';x.textAlign='left';x.textBaseline='middle';x.fillText(lab,ex-(up?60:-10),ey+(up?-30:28));x.restore()};
  // tracker strip: the ridge in cross-section, the crack, the two of them
  const panel=(y0,h,T,s)=>{x.save();const red=(T>=8&&T<18.5)||(T>=19&&T<28.4);x.fillStyle='#0c0b22';x.fillRect(0,y0,W,h);if(red){const g=x.createRadialGradient(540,y0+h/2,60,540,y0+h/2,620);g.addColorStop(0,'rgba(255,40,70,0)');g.addColorStop(1,`rgba(255,40,70,${.25+.15*Math.sin(T*10)})`);x.fillStyle=g;x.fillRect(0,y0,W,h)}
    const gy=y0+170,zx=z=>540+(z-1.2)*150,yy=y=>gy-y*95;x.beginPath();x.rect(0,y0,W,h);x.clip();
    const poly=(P,f)=>{x.beginPath();P.forEach((p,i)=>{const[a,b]=f?f(p):p;i?x.lineTo(zx(a),yy(b)):x.moveTo(zx(a),yy(b))});x.closePath();x.fill()};
    x.fillStyle='#3a2a52';poly(ROCK);x.fillStyle='#e9eeff';poly(SNOW);
    const l=RC.lip,rt=l.rotation.x,oy=l.position.y-PIV[0],oz=l.position.z-PIV[1];if(l.visible&&oy>-8)poly(LIP,([z,y])=>{const Y=y-PIV[0],Z=z-PIV[1];return[PIV[1]+Y*Math.sin(rt)+Z*Math.cos(rt)+oz,PIV[0]+Y*Math.cos(rt)-Z*Math.sin(rt)+oy]});
    x.strokeStyle='rgba(127,227,255,.9)';x.setLineDash([10,8]);x.lineWidth=4;x.beginPath();x.moveTo(zx(0),yy(.5));x.lineTo(zx(0),yy(-1.6));x.stroke();x.setLineDash([]);x.fillStyle='#7fe3ff';x.font='34px Anton';x.textAlign='center';x.fillText('REAL EDGE',zx(0),yy(-1.85));
    if(T>=8){x.strokeStyle='#ff4d5a';x.shadowColor='#ff4d5a';x.shadowBlur=16;x.lineWidth=6;x.beginPath();x.moveTo(zx(CZ),yy(.02));x.lineTo(zx(CZ)+6,yy(-.3));x.lineTo(zx(CZ)-4,yy(-.62));x.stroke();x.shadowBlur=0}
    const dot=(z,y,r,c)=>{x.fillStyle=c;x.shadowColor=c;x.shadowBlur=26;x.beginPath();x.arc(zx(z),yy(y),r,0,7);x.fill();x.shadowBlur=0};
    if(s.dz>-9)dot(s.dz,topY(s.dz)+.35,12,'#c8d2e8');dot(s.bz,topY(s.bz)+.55,17,'#ff9a3a');
    let L1,c1;if(T<16.6){L1='BRAMBLE: OVER AIR';c1='#ff4d5a'}else if(s.bz>CZ){L1='CROSSING THE CRACK';c1='#ffcf70'}else if(T<19){L1='BRAMBLE: ON ROCK';c1='#5fe08a'}else if(s.dz>CZ){L1='BISCUIT: OVER AIR';c1='#ff4d5a'}else{L1='BOTH ON ROCK';c1='#5fe08a'}
    const L2=T<8?['LIP: HOLDING','#ffcf70']:T<21?['LIP: CRACKED','#ff4d5a']:T<27?['LIP: SAGGING','#ff4d5a']:T<30.6?['LIP: BREAKING','#ff4d5a']:['LIP: GONE','#ffffff'];
    x.font='44px Anton';x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle=c1;x.shadowColor=c1;x.shadowBlur=14;x.fillText(L1,60,y0+58);x.textAlign='right';x.fillStyle=L2[1];x.shadowColor=L2[1];x.fillText(L2[0],1020,y0+58);x.restore();K.line(y0)};
  const black=a=>{x.fillStyle=`rgba(3,2,10,${a})`;x.fillRect(0,0,W,H)};
  const shot=(c,y=0,h=H,bloom=.8,shk=0,T=0)=>K.shot(S,c,y,h,bloom,shk,T);
  const cutaway=(T,zc,yc,f,y=0,h=H,dist=40)=>{showR(true);aim(C,[4.5+dist,yc+1.6,zc],[4.5,yc,zc],f);key([4.5+8,6,3],[1.5,0,1.5]);shot(C,y,h,.7,0,T)};
  const med=(c,p,q,f,y=0,h=H,bl=.7,shk=0,T=0)=>{showR(false);aim(c,p,q,f);key([p[0]+.6*(p[0]-q[0])/1+0,q[1]+3.2,p[2]+.6*(p[2]-q[2])],q);shot(c,y,h,bl,shk,T)};
  return T=>{const b=Math.min(28,Math.floor(T/B+1e-6)),t=T-b*B;x.globalAlpha=1;const s=state(T);
    const BRpos=[s.bx,topY(s.bz),s.bz];snow(T,[s.bx,1,s.bz],T<30.4?1:T<38.4?.4:.15,T<30.4?1:.4);
    const bx=s.bx,bz=s.bz,dx=s.dx,dz=s.dz,PH=1290,PW2=630;
    if(b<=1){env(.004);cutaway(T,1.4,1.0,18);K.grade(T);K.tag('A SNOWY RIDGE · WHITEOUT',T+1,200);
      K.words([["HE THINKS HE'S",'w',-1,96],['ON THE MOUNTAIN.','w',-1,96],["HE'S STANDING",'w',-1,104],['ON AIR.','r',-1,170]],T,235)}
    else if(b==2){env(.07);med(C,[bx+4.6-.5*t,1.45,bz-2.6],[bx+.5,1.25,bz+.2],46,0,H,.7,0,T);K.grade(T);K.words([['A WHITEOUT','w',3.72-3.2],['HID THE DROP.','r',4.39-3.2]],t)}
    else if(b==3){env(.05);const h1=1150;med(C2,[bx+2.7-.3*t,1.75,bz-1.1],[bx,1.62,bz+.1],40,0,h1,.7,0,T);
      env(.004);cutaway(T,1.6,-.2,16,h1,H-h1);K.line(h1);const[ax,ay]=proj([4.5,-.75,0],C,h1,H-h1);arrow(ax,ay,'REAL EDGE','#7fe3ff',sg(t,.15,.35),0);const[bx2,by2]=proj([4.5,-.5,3.0],C,h1,H-h1);arrow(bx2,by2,'ONLY SNOW','#ff4d5a',sg(t,.5,.7),1);
      K.grade(T);K.words([['SO HE AND BISCUIT','w',5.2-4.8],['FOLLOWED THE EDGE.','g',6.33-4.8]],t,200)}
    else if(b==4){env(.045);med(C2,[bx+1.55,1.72,bz-.75+.15*t],[bx,1.7,bz],34,0,H,.65,0,T);K.grade(T);K.words([['SO HE AND BISCUIT','w',-1],['FOLLOWED THE EDGE.','g',-1]],t,200)}
    else if(b==5){env(.02);med(C2,[bx-1.0,2.7-.2*t,bz+.5],[bx-.6,0,CZ+.5],50,0,H,.6,.05*Math.exp(-t*4),T);K.grade(T);K.flash(t,'255,80,100',.55,.3);K.words([['CRACK.','r',0,230]],t,300);K.words([['BEHIND HIM.','w',.95]],t,600)}
    else if(b==6){env(.03);med(C,[bx+.65,2.35,bz+1.5],[bx-.4,.35,CZ],46,0,H,.65,.004,T);K.grade(T);K.words([['THEN A CRACK.','w',-1],['BEHIND HIM.','r',-1]],t,230)}
    else if(b==7){env(.004);cutaway(T,1.3,.6,19-.6*t);const[ax,ay]=proj([4.5,-.75,0],C,0,H);arrow(ax,ay,'REAL EDGE','#7fe3ff',1,0);const[cx,cy]=proj([4.5,0,CZ],C,0,H);arrow(cx,cy,'CRACK','#ff4d5a',sg(t,.3,.5),1);K.grade(T);K.words([['WIND PILED SNOW','w',10.56-11.2],['PAST THE REAL EDGE.','r',11.3-11.2]],t,230)}
    else if(b==8){env(.025);med(C2,[bx+.75,1.78,bz-1.45+.12*t],[bx,1.74,bz],34,0,H,.65,.003,T);K.grade(T);K.words([['LIPS LIKE THIS','w',13.04-12.8],['OFTEN BREAK','w',13.7-12.8],['FURTHER BACK','r',14.3-12.8]],t,220)}
    else if(b==9){env(.02);med(C2,[bx+.9,1.55,bz-3.3+.3*t],[bx+.2,1.45,bz],40,0,PH,.65,0,T);panel(PH,PW2,T,s);K.grade(T);K.words([['FURTHER BACK','r',-1],["THAN YOU'D EXPECT.",'w',15.0-14.4]],t,220)}
    else if(b==10){env(.02);med(C,[bx+4.4,1.5,bz-1.0],[bx,1.0,bz-.1],46,0,H,.65,0,T);K.grade(T);K.words([['SLOWLY,','w',16.64-16],['HE STEPS BACK','w',17.2-16]],t,220)}
    else if(b==11){env(.02);med(C2,[bx+2.3,1.0,CZ-2.7],[bx,.55,CZ+.2],44,0,PH,.65,0,T);panel(PH,PW2,T,s);K.grade(T);K.words([['HE STEPS BACK','w',-1],['ONTO SOLID ROCK.','g',18.2-17.6]],t,220)}
    else if(b==12){env(.022);med(C,[bx-.55,1.95,bz-1.3],[dx,.55,dz],42,0,H,.65,0,T);K.grade(T);K.words([['BUT BISCUIT','w',19.04-19.2],['IS STILL OUT THERE.','r',19.7-19.2]],t,220)}
    else if(b==13){env(.02);med(C2,[dx+.35,.72,dz-1.35],[dx,.72,dz],38,0,H,.7,0,T);K.grade(T);K.words([['GOING BACK OUT','w',20.8-20.8],['COULD BREAK IT.','r',21.4-20.8]],t,230)}
    else if(b==14){env(.004);cutaway(T,1.0,.7,17);K.grade(T);K.words([['GOING BACK OUT','w',-1],['COULD BREAK IT.','r',-1],['SO HE STAYS BACK.','g',22.72-22.4]],t,230)}
    else if(b==15){env(.02);med(C2,[bx+1.5,1.0,bz+1.75-.12*t],[bx+.1,.85,bz+.3],42,0,H,.7,0,T);K.grade(T);K.words([['SO HE STAYS BACK','w',-1],['AND PULLS OUT','w',24.3-24],['A SAUSAGE.','g',24.95-24,140]],t,220)}
    else if(b==16){env(.02);med(C2,[dx-.45,.72,dz-1.95+.15*t],[dx,.62,dz],40,0,H,.6,0,T);K.grade(T);K.words([['BISCUIT RUNS.','g',25.92-25.6,140]],t,230)}
    else if(b==17){env(.02);med(C,[bx+1.3,1.0,-2.9],[bx+.4,.35,.6],44,0,PH,.65,.02+.02*t,T);panel(PH,PW2,T,s);K.grade(T);K.words([['BISCUIT RUNS.','g',-1,140],['THE CRACK OPENS.','r',26.9-27.2]],t,230)}
    else if(b==18){x.fillStyle='#030208';x.fillRect(0,0,W,H);const a=.25+.15*Math.sin(T*6);x.fillStyle=`rgba(255,77,90,${a*sg(t,.1,.5)})`;x.fillRect(0,H/2-3,W*sg(t,.1,1.5),6)}
    else if(b==19){env(.015);med(C2,[bx+2.0,1.15,-1.05],[bx,.95,-1.55],40,0,H,.7,.06*Math.exp(-t*2),T);K.grade(T);black(1-sg(t,0,.45));K.words([['HE MADE IT.','g',30.56-30.4,170]],t,240)}
    else if(b==20||b==21){env(.004);const q=T-32;cutaway(T,1.6,-.8-2.2*q,21+2*q);K.grade(T);K.words([['THE WHOLE LIP','w',31.84-32],['BROKE OFF.','r',32.5-32,150],["RIGHT WHERE THEY'D STOOD.",'w',33.4-32,78]],q,230)}
    else if(b==22){env(.006,1);med(C,[-16+.5*t,6.2,-6.5],[-5.5,-.4,-.4],46,0,H,.6,0,T);K.grade(T);K.words([['THEIR FOOTPRINTS','w',35.52-35.2],['LEAD INTO THE AIR.','r',36.3-35.2]],t,230)}
    else if(b==23){env(.008,1);med(C2,[bx+1.6,1.2,-.8],[bx+.05,.95,-1.6],40,0,H,.65,0,T)}
    else if(b>=24&&b<=26){env(.006,1);const q=T-38.4;const g0=topY(-3.3);if(b==24)med(C,[bx-5.2,1.7+g0,-5.6],[bx,.9+g0,-3.1],42,0,H,.6,0,T);else if(b==25)med(C,[bx-3.6,1.6+g0,-6.4],[bx-.3,1.55+g0,-3.2],40,0,H,.6,0,T);else med(C,[bx+5.5,3.2+g0,-1.4],[bx-3,.4+g0,-3.3],46,0,H,.6,0,T);K.grade(T);
      K.words([['ON A SNOWY RIDGE,','w',38.24-38.4],['THE EDGE YOU SEE','w',39.2-38.4],['MAY NOT BE THE EDGE.','r',40.3-38.4],['STAY WELL BACK.','g',41.55-38.4,140]],q,230)}
    else{env(.004);const q=T-43.2;cutaway(T,1.4,1.0,18);K.grade(T);K.words([['WOULD YOU','w',43.04-43.2,120],['HAVE SPOTTED IT?','g',43.4-43.2,130]],q,235)}
  }}
