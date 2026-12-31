// ep16 THROUGH THE ICE: no set-up at all, a live race from frame 0 (experiment, log/experiments.json). 21 bars of 1.4 s.
// World: frozen lake, water surface y=-.005, ice slab 0..ICE. The hole is at the origin; the shore (the way he came) is +z, the open lake and the sunset -z.
// Bramble hangs in a group G whose origin is his CHEST (so he can tip forward onto the ice and roll); Biscuit waits on the shore at +z.
import {THREE,mat,glow,sky,lights,mesh,V,cl,ea,sg,mix,rnd,W,H,COL} from '/engine/cine/cine.js';
import {makeBramble,makeBiscuit} from '/engine/cine/cast.js';
export const B=1.4,DUR=29.4;
const VO=await (await fetch('/episodes/ep16-through-ice/voice/vo.json')).json();
const ICE=.08,SHORE=8.6;
const shoreH=(x,z)=>z<SHORE?ICE:ICE+1.3*ea((z-SHORE)/7)+.25*Math.sin(x*.35+z*.2)*ea((z-SHORE)/4);
export default async function(K){
  const x=K.x,S=new THREE.Scene(),cam=f=>new THREE.PerspectiveCamera(f,.5625,.03,900),aim=(c,p,q,f)=>{c.position.set(...p);c.lookAt(...q);if(f)c.fov=f};
  const C=cam(42),C2=cam(40),CT=cam(40);CT.up.set(0,0,-1);
  const SKY=sky('#22173f','#ff9050');S.background=SKY;const fog=new THREE.FogExp2(0xe08a6a,.012);S.fog=fog;
  const LT=lights(S,{key:0xffb27a,ki:1.5,rimL:0xff7a4a,rimR:0x5ad0ff,ri:5,amb:0x8a90d0,ai:1.25});
  const sunL=new THREE.DirectionalLight(0xff9a5a,1.1);sunL.position.set(-6,3,-20);S.add(sunL);
  const uw=new THREE.PointLight(0x4fd8ff,0,7,1.2);uw.position.set(.8,-1,-.6);S.add(uw);
  // ---------- hole outline (world x,z) ----------
  const N=34,R0=t=>.98+.14*rnd(Math.round(t*100),3),WED=.62;const th=i=>-Math.PI+i*2*Math.PI/N;
  const inner=[],outer=[];for(let i=0;i<N;i++){const t=th(i),r=R0(i),ro=r+(Math.abs(t)<WED?.55+.12*rnd(i,4):0);inner.push([Math.sin(t)*r,Math.cos(t)*r]);outer.push([Math.sin(t)*ro,Math.cos(t)*ro])}
  const shp=(P)=>{const s=new THREE.Shape();P.forEach(([a,b],i)=>i?s.lineTo(a,-b):s.moveTo(a,-b));s.closePath();return s};
  const iceTop=mat(0x9fcfe0,{rim:0xffa070,k:.42,roughness:.28,metalness:.05}),iceSide=mat(0x3f9fc0,{rim:0x9ff0ff,k:.6,roughness:.2,emissive:0x0a3040});
  const sheet=new THREE.Shape();sheet.moveTo(-120,120);sheet.lineTo(120,120);sheet.lineTo(120,-120);sheet.lineTo(-120,-120);sheet.closePath();
  const HO=[];for(let i=0;i<N;i++){const w=Math.abs(th(i))<WED,wp_=i>0&&Math.abs(th(i-1))<WED,wn=i<N-1&&Math.abs(th(i+1))<WED;if(w&&!wp_){HO.push(inner[i],outer[i])}else if(w&&!wn){HO.push(outer[i],inner[i])}else HO.push(w?outer[i]:inner[i])}
  const hp=new THREE.Path();HO.slice().reverse().forEach(([a,b],i)=>i?hp.lineTo(a,-b):hp.moveTo(a,-b));hp.closePath();sheet.holes.push(hp);
  const ex=(s,m)=>{const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:ICE,bevelEnabled:false,curveSegments:4}),m);o.rotation.x=-Math.PI/2;o.castShadow=o.receiveShadow=true;return o};
  S.add(ex(sheet,[iceTop,iceSide]));
  const wi=[];for(let i=0;i<N;i++)if(Math.abs(th(i))<WED)wi.push(i);const wp=[...wi.map(i=>inner[i]),...wi.slice().reverse().map(i=>outer[i])];
  const HZ=1.62;const wedge=new THREE.Group();wedge.position.set(0,ICE,HZ);S.add(wedge);const wm=ex(shp(wp.map(([a,b])=>[a,b-HZ])),[iceTop,iceSide]);wm.position.y=-ICE;wedge.add(wm);
  // water + the glowing window you see from below
  const water=mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x061c26,roughness:.08,metalness:.35,transparent:true,opacity:.86,side:THREE.DoubleSide}),S,0,-.005,0,false);water.rotation.x=-Math.PI/2;water.receiveShadow=true;
  const win=mesh(new THREE.CircleGeometry(1.9,40),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc890).multiplyScalar(2.2),side:THREE.BackSide,toneMapped:false,fog:false}),S,0,.02,.3,false);win.rotation.x=-Math.PI/2;
  const lakeBed=mesh(new THREE.PlaneGeometry(400,400),mat(0x0a2a2a,{k:0}),S,0,-4.5,0,false);lakeBed.rotation.x=-Math.PI/2;
  for(let i=0;i<14;i++){const q=mesh(new THREE.DodecahedronGeometry(.4+rnd(i,2)*.6,0),mat(0x123a3a,{k:.1}),S,(rnd(i)-.5)*10,-4.3,(rnd(i,1)-.5)*10,false);q.scale.y=.5}
  // ripples inside the hole + splash drops + bubbles
  const rip=[0,1,2].map(i=>{const r=mesh(new THREE.TorusGeometry(1,.012,6,48),new THREE.MeshBasicMaterial({color:0xffd0a0,transparent:true,opacity:.5}),S,0,.005,0,false);r.rotation.x=Math.PI/2;return r});
  const DR=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:0xcfefff,roughness:.1,transparent:true,opacity:.8}),70),dro=new THREE.Object3D();DR.frustumCulled=false;S.add(DR);
  const BU=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),glow(0xbff4ff,1.2),60),buo=new THREE.Object3D();BU.frustumCulled=false;S.add(BU);
  // shore: snow bank, pines, a tent with a warm glow (where he goes to get warm)
  const snowM=mat(0xe8ecf8,{rim:0xffb080,k:.45,roughness:.9});
  {const g=new THREE.PlaneGeometry(260,60,130,40);g.rotateX(-Math.PI/2);g.translate(0,0,SHORE+28);const p=g.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,shoreH(p.getX(i),p.getZ(i))-.02)}g.computeVertexNormals();const o=new THREE.Mesh(g,snowM);o.receiveShadow=true;S.add(o)}
  const pineM=mat(0x1d3a3a,{rim:0xff8a5a,k:.55,roughness:.8}),pineS=mat(0xf0f2ff,{rim:0xffb080,k:.5});
  for(let i=0;i<70;i++){const px=(rnd(i,5)-.5)*90,pz=SHORE+6+rnd(i,6)*24;if(Math.abs(px-3.6)<2.4&&pz<SHORE+9)continue;const h=3+rnd(i,7)*4,y=shoreH(px,pz);for(let k=0;k<3;k++){mesh(new THREE.ConeGeometry(h*(.32-k*.08),h*.5,8),pineM,S,px,y+h*(.3+k*.22),pz);mesh(new THREE.ConeGeometry(h*(.2-k*.05),h*.18,8),pineS,S,px,y+h*(.5+k*.22),pz,false)}}
  const TENT=[3.6,SHORE+5.2];const tent=new THREE.Group();tent.position.set(TENT[0],shoreH(...TENT),TENT[1]);tent.rotation.y=-.5;S.add(tent);
  const tm=mesh(new THREE.ConeGeometry(1.3,1.5,4),mat(0xe0742a,{rim:0xffd080,k:.6}),tent,0,.75,0);tm.rotation.y=Math.PI/4;tm.scale.z=1.4;mesh(new THREE.PlaneGeometry(.6,.8),glow(0xffb050,2.2),tent,0,.42,-.93,false).rotation.y=Math.PI;
  const tl=new THREE.PointLight(0xffa040,3,7,1.5);tl.position.set(0,.8,-1.4);tent.add(tl);
  // far shore at -z: low hills and the sun
  const hillM=mat(0x3a2652,{rim:0xff8a5a,k:.5,roughness:1});for(let i=0;i<14;i++){const h=8+rnd(i,8)*12;mesh(new THREE.ConeGeometry(h*2.2,h,7),hillM,S,(rnd(i,9)-.5)*360,-.5+h/2,-170-rnd(i,10)*60,false)}
  mesh(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc070).multiplyScalar(2),toneMapped:false,fog:false}),S,-26,7,-215,false);
  // snow patches on the ice and his footprints from the shore
  for(let i=0;i<60;i++){const px=(rnd(i,11)-.5)*40,pz=(rnd(i,12)-.5)*40;if(Math.hypot(px,pz)<3)continue;const q=mesh(new THREE.CircleGeometry(1,12),snowM,S,px,ICE+.002,pz,false);q.rotation.x=-Math.PI/2;q.scale.set(.6+rnd(i,13)*2.2,1+rnd(i,14)*2,1)}
  {const pm=new THREE.MeshBasicMaterial({color:0x4a5a8a,transparent:true,opacity:.7}),pg=new THREE.CircleGeometry(1,10);pg.rotateX(-Math.PI/2);const L=[];for(let z=SHORE+1.5;z>1.75;z-=.36)L.push(z);
    const m=new THREE.InstancedMesh(pg,pm,L.length),o=new THREE.Object3D();L.forEach((z,i)=>{o.position.set(i%2?.13:-.13,shoreH(0,z)+.006,z);o.scale.set(.075,1,.14);o.updateMatrix();m.setMatrixAt(i,o.matrix)});S.add(m)}
  // ---------- cast ----------
  const BR=makeBramble(S),G=new THREE.Group();G.rotation.order='ZXY';S.add(G);G.add(BR.r);
  const DG=makeBiscuit(S);DG.r.scale.setScalar(1.1);
  const reset=h=>{h.r.position.set(0,-1.26,0);h.r.rotation.set(0,0,0);h.b.position.set(0,0,0);h.b.rotation.set(0,0,0);h.sp.rotation.set(0,0,0);h.hd.rotation.set(0,0,0);h.saus.visible=false;for(let i=0;i<2;i++){h.arm(i,0,.1,.15);h.leg(i,0,0,0)}};
  const tread=(h,T,sp=1,a=1)=>{for(let i=0;i<2;i++){const s=Math.sin(T*6*sp+i*Math.PI);h.leg(i,-.35*a*s-.15,.12,.5+.4*a*Math.max(0,s))}};
  const kick=(h,T,a=1)=>{for(let i=0;i<2;i++){const s=Math.sin(T*13+i*Math.PI);h.leg(i,.45*a*s,.05,.25+.35*a*Math.max(0,-s))}};
  const SP=[[0,0,0]];
  function state(T){const h=BR;reset(h);let gx=0,gy=.06,gz=-.32,rx=0,rz=0,ry=Math.PI,fear=1,shut=0,lx=0,ly=0,shk=0;
    // 0-4.2 gasping, flailing; 4.2-7.6 head up, breath slows; arms rest on the edge in front of him
    if(T<4.4){const f=sg(T,3.6,4.4);for(let i=0;i<2;i++){const s=Math.sin(T*7.5+i*2.1);h.arm(i,mix(-2.3+.6*s,-1.45,f),.35+.15*s,mix(.5+.3*s,.25,f))}tread(h,T,1.6,1);h.hd.rotation.x=-.25;gy=.06+.05*Math.sin(T*5);lx=Math.sin(T*3)*.6}
    else{for(let i=0;i<2;i++)h.arm(i,-1.45,.3,.25);tread(h,T,mix(1.2,.45,sg(T,5,9)),mix(1,.5,sg(T,5,9)));fear=mix(1,.45,sg(T,5.8,7.4));shut=T>6.2&&T<7.6?.75*sg(T,6.2,6.6):0;h.hd.rotation.x=-.25*sg(T,6.2,6.8)*(1-sg(T,7.4,8))}
    if(T>=7.6){fear=.5+.1*sg(T,8.6,10.3);shk=sg(T,8,10)}
    // 10.3-12.6 which way? he looks round, turns to face the shore (+z) and moves to that edge
    if(T>=10.3){lx=Math.sin((T-10.3)*3)*.9*(1-sg(T,11,11.4));const u=sg(T,11.1,12.2);ry=mix(Math.PI,0,u);gz=mix(-.32,.42,u);fear=mix(.6,.4,u);if(T<12.2)for(let i=0;i<2;i++)h.arm(i,-1.1,.6,.6)}
    if(T>=12.2){for(let i=0;i<2;i++)h.arm(i,-1.45,.3,.25);gz=.42}
    // 15.2-17.6 arms on the ice, kick, tip forward; 17.6 the edge snaps and he drops back
    if(T>=15.2){const u=sg(T,15.3,15.9);for(let i=0;i<2;i++)h.arm(i,mix(-1.45,-1.62,u)-.6*sg(T,16.0,17.4),.18,.08);kick(h,T,sg(T,15.9,16.3));rx=.95*sg(T,16.0,17.4);gy=mix(.06,.03,u);fear=.35+.4*sg(T,16.5,17.3)}
    if(T>=17.6){const u=sg(T,17.6,17.95);rx=mix(.95,0,u);gy=.06-.22*Math.sin(Math.PI*cl((T-17.6)/.7));fear=1;for(let i=0;i<2;i++)h.arm(i,mix(-2.45,-2.2,u),.45,.4);tread(h,T,1.6,1)}
    // 19.6-21.0 kick again, flat, slide out onto the ice; 21-22.4 roll away from the hole (to -x)
    if(T>=19.6){const u=sg(T,19.65,20.3),s=sg(T,20.2,21.0);for(let i=0;i<2;i++)h.arm(i,-2.5,.2,.05);kick(h,T,1-s*.6);rx=mix(0,Math.PI/2,u);gy=mix(.06,ICE+.17,sg(T,20,20.6));gz=mix(.42,2.0,s);fear=mix(.8,.45,s)}
    if(T>=21.0){const u=sg(T,21.05,22.2);rz=2*Math.PI*u;gx=-u*1.1;rx=Math.PI/2;gy=ICE+.17;gz=2.0;for(let i=0;i<2;i++)h.arm(i,-2.9,.12,0);fear=.4;h.leg(0,0,0,0);h.leg(1,0,0,0)}
    // 22.4- out: on hands and knees on the ice, then at the shore with Biscuit
    if(T>=22.4&&T<23.8){rx=0;rz=0;gx=-1.1;gz=2.0;ry=.35;h.r.position.y=-1.26;gy=ICE+1.26-.47;const k=1;h.b.position.y=-.42;h.leg(0,-1.5,.08,1.55);h.leg(1,-1.5,.08,1.55);h.sp.rotation.x=.9;h.hd.rotation.x=-.8;for(let i=0;i<2;i++)h.arm(i,-.95,.1,0);fear=.25;shut=.3;h.sp.position&&0}
    if(T>=23.8){rx=0;rz=0;ry=0;fear=.15;shut=0;const u=sg(T,23.8,25.0);gx=-.3;gz=mix(SHORE-1.6,SHORE+.3,u);gy=shoreH(gx,gz)+1.26;if(T<25.1){const ph=T*6;const s=Math.sin(ph);h.leg(0,-.4*s,0,Math.max(0,.6*Math.cos(ph)));h.leg(1,.4*s,0,Math.max(0,-.6*Math.cos(ph)));h.arm(0,.1,.35,.9);h.arm(1,.1,.35,.9);h.sp.rotation.x=.12}
      else{gx=-.3;gz=SHORE+.5;gy=shoreH(gx,gz)+1.26-.45;ry=Math.PI+.25;h.b.position.y=-.45;h.leg(0,-1.45,.05,1.55);h.leg(1,.05,.05,1.55);h.arm(0,-.9,.5,.9);h.arm(1,-.9,.5,.9);h.sp.rotation.x=.1;fear=0;shut=.2}}
    const shiv=shk*(T<22.4?.04:T<25?.03:.02);h.sp.rotation.z=shiv*Math.sin(T*47);h.hd.rotation.z=shiv*.6*Math.sin(T*53);
    if(T>=22.4)shk=1;
    h.face(fear,shut,lx,ly);h.lens.opacity=T>=23.8?.6:.25;h.r.rotation.y=ry;G.position.set(gx,gy,gz);G.rotation.set(rx,0,rz);
    // the wedge: holds, snaps at 17.6 and tips into the water
    const wu=sg(T,17.55,18.1);wedge.rotation.x=-.75*wu;wedge.position.y=ICE-.18*wu;
    // Biscuit on the shore (+z), facing the hole; barks at 13.9-14.6; runs to meet him at 23.8
    const d=DG;let dx=.5,dz=SHORE+.5,dry=Math.PI,dp={sit:1,wag:.3,ear:-.5,lookY:.15};
    if(T>=12.6)dp={sit:0,wag:1.6,ear:.8,lookY:.1,bark:T>13.8&&T<15.2?Math.max(0,Math.sin((T-13.8)*11)):0};
    if(T>=19.6)dp={sit:0,wag:.8,ear:.2,lookY:.15,bark:0};
    if(T>=23.8){const u=sg(T,23.8,25.0);dx=mix(.5,.45,u);dz=mix(SHORE+.5,SHORE-.6,u);dry=Math.PI;dp={run:T<24.9?1:0,wag:2,tongue:1,ear:.5,lookY:.2}}
    if(T>=25.2){dx=.4;dz=SHORE+.3;dry=-Math.PI/2-.75;dp={sit:0,wag:2.2,tongue:1,ear:.6,lookY:.55,lookX:.2}}
    d.pose(T,dp);d.r.position.set(dx,shoreH(dx,dz),dz);d.r.rotation.y=dry;if(T>=12.6&&T<15.4)d.r.position.y+=.05*Math.max(0,Math.sin((T-12.6)*9));
    // ripples / drops / bubbles
    const gp=V(gx,0,gz);rip.forEach((r,i)=>{const ph=((T*.55+i/3)%1);r.visible=T<20.4||T>=27.4;r.position.set(T>=27.4?0:gx,.004,T>=27.4?0:gz);r.scale.setScalar(.35+ph*.7);r.material.opacity=.55*(1-ph)});
    for(let i=0;i<70;i++){const bursts=[0,.9,1.9,2.9,17.65,19.7];let on=false;for(const b0 of bursts){const u=T-b0-rnd(i,3)*.15;if(u>=0&&u<.8){const a=rnd(i,4)*6.28,v=1.2+rnd(i,5)*1.8;dro.position.set(gx+Math.cos(a)*(.3+v*u*.5),.2+v*u*1.4-4.9*u*u,gz+Math.sin(a)*(.3+v*u*.5));dro.scale.setScalar(.018+.02*rnd(i,6));on=dro.position.y>-.02;break}}if(!on)dro.scale.setScalar(1e-4);dro.updateMatrix();DR.setMatrixAt(i,dro.matrix)}DR.instanceMatrix.needsUpdate=true;
    for(let i=0;i<60;i++){const l=((T*(.35+.3*rnd(i))+rnd(i,1))%1);const live=T<22.4||T>=27.4;buo.position.set(gx+(rnd(i,2)-.5)*.8+.05*Math.sin(T*3+i),-2.2+l*2.15,gz+(rnd(i,3)-.5)*.8);buo.scale.setScalar(live?.012+.02*rnd(i,4):1e-4);buo.updateMatrix();BU.setMatrixAt(i,buo.matrix)}BU.instanceMatrix.needsUpdate=true;
    BR.r.visible=!(T>=27.4);return{gx,gy,gz,dx,dz}}
  // ---------- shots ----------
  const env=(under)=>{if(under){S.background=new THREE.Color(0x031a22);fog.color.set(0x05303a);fog.density=.28;uw.intensity=6}else{S.background=SKY;fog.color.set(0xe08a6a);fog.density=.012;uw.intensity=0}};
  const key=(p,q)=>{LT.k.position.set(...p);LT.k.target.position.set(...q)};
  const shot=(c,p,q,f,y=0,h=H,bl=.75,under=false,shk=0,T=0)=>{env(under);aim(c,p,q,f);key([p[0]*.6+q[0]*.4+.8,q[1]+3.6,p[2]*.6+q[2]*.4+.4],q);K.shot(S,c,y,h,bl,shk,T)};
  const top=(T,cz,ht,f=40,y=0,h=H,cx=0)=>{env(false);aim(CT,[cx,ht,cz],[cx,0,cz],f);key([2,7,2.5],[cx,0,cz]);K.shot(S,CT,y,h,.7,0,T)};
  // words: each spoken line's captions build up at the top and stay until the next line; line 0 is complete on frame 0
  const LN=[];let cur=null;for(const c of VO.lines){if(!cur||c.t0>cur.end+.05){cur={t:c.t0,caps:[]};LN.push(cur)}cur.caps.push(c);cur.end=c.t1}
  const words=(T,y=230)=>{let k=-1;for(let i=0;i<LN.length;i++)if(T>=LN[i].t-.05)k=i;if(k<0)k=0;const L=LN[k].caps.map(c=>{const col=/\br:/.test(c.cap)?'r':/\bg:/.test(c.cap)?'g':'w';const s=c.cap.replace(/[rgyoc]:/g,'').replace(/_/g,' ').toUpperCase();return[s,col,k==0?-1:c.t0-.05,col=='w'?96:118]});K.words(L,T,y)};
  // tracker: ARM STRENGTH drains, the water clock runs (story time ~6x), OUT when he is out
  const STR=T=>T<22.4?cl(1-.72*sg(T,0,19.6)-.12*sg(T,17.6,18.4),0,1):1;
  const tracker=(T,y0=1310,big=0)=>{const out=T>=22.4,s=STR(T),c=out?'#5fe08a':s>.6?'#5fe08a':s>.38?'#ffcf70':'#ff4d5a';x.save();x.fillStyle='rgba(6,10,22,.72)';x.fillRect(40,y0,1000,big?230:170);
    x.font=`${big?54:44}px Anton`;x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#fff';x.fillText(out?'OUT OF THE WATER':'ARM STRENGTH',80,y0+(big?72:58));
    const sec=Math.floor(Math.min(T,22.4)*6),clk=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;x.textAlign='right';x.fillStyle=out?'#5fe08a':'#7fe3ff';x.fillText(`IN WATER ${clk}`,1000,y0+(big?72:58));
    const bw=920*(out?1:s),pulse=s<.38&&!out?.55+.45*Math.sin(T*12):1;x.fillStyle='rgba(255,255,255,.14)';x.fillRect(80,y0+(big?110:84),920,big?80:56);x.globalAlpha=pulse;x.fillStyle=c;x.shadowColor=c;x.shadowBlur=24;x.fillRect(80,y0+(big?110:84),bw,big?80:56);x.restore()};
  const black=a=>{x.fillStyle=`rgba(2,3,8,${a})`;x.fillRect(0,0,W,H)};
  return T=>{const b=Math.min(20,Math.floor(T/B+1e-6)),t=T-b*B;x.globalAlpha=1;const s=state(T),gx=s.gx,gz=s.gz;const SPL=1120;
    if(b<=1||b==20){const q=b==20?t:T;shot(C,[1.15-.1*q,.95,-2.55+.12*q],[0,.42,.15],42,0,SPL,.75,false,0,T);shot(C2,[1.0,-1.15,-3.0+.1*q],[0,-1.05,.2],52,SPL,H-SPL,.8,true,0,T);K.line(SPL);K.grade(T,.5);words(T)}
    else if(b==2){shot(C,[.45,.62,-1.35+.08*t],[0,.5,-.3],40,0,H,.7,false,.006,T);K.grade(T);words(T)}
    else if(b==3){top(T,.3,9.4-.7*t,40);K.grade(T);K.flash(t,'255,255,255',.55,.25);words(T)}
    else if(b==4){shot(C,[-.35,.6,-1.5+.1*t],[0,.52,-.3],36,0,H,.65,false,0,T);K.grade(T);words(T)}
    else if(b==5){shot(C,[-1.7+.2*t,.32,-2.3],[0,.42,-.3],34,0,H,.7,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==6){shot(C2,[.9-.2*t,-1.5,-2.2],[0,-1.0,-.2],50,0,H,.85,true,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==7){shot(C,[1.0-.15*t,.9,2.6],[0,.3,-1.5],44,0,H,.7,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==8){shot(C,[1.4-.2*t,.85,2.7],[0,.45,0],42,0,H,.75,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==9){shot(C,[-.25,.62,-.5+.15*t],[.2,.15,SHORE],34,0,H,.7,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==10){shot(C2,[s.dx-.2,.95+shoreH(s.dx,s.dz),s.dz-2.4+.15*t],[s.dx,.4+shoreH(s.dx,s.dz),s.dz],40,0,H,.75,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==11){shot(C,[2.9,.55,.9+.1*t],[0,.35,.75],40,0,H,.75,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==12){shot(C,[2.8,.7,1.0],[0,.3,.7],40,0,SPL,.75,false,T>=17.6?.03*Math.exp(-(T-17.6)*4):0,T);shot(C2,[2.2,-1.3,.1],[0,-.9,.3],52,SPL,H-SPL,.85,true,0,T);K.line(SPL);K.grade(T,.5);if(T>=17.6)K.flash(T-17.6,'255,90,100',.6,.3);words(T);tracker(T,1690-380)}
    else if(b==13){black(1);tracker(T,860,1);x.save();x.globalAlpha=.7*(1-sg(t,.9,1.4));words(T);x.restore()}
    else if(b==14){shot(C,[2.5-.2*t,.95,2.9],[0,.2,1.2],40,0,H,.8,false,.02*Math.exp(-t*3),T);K.grade(T);K.flash(t,'255,255,255',.5,.2);words(T);tracker(T)}
    else if(b==15){top(T,1.7,7.2,40,0,H,-.55);K.grade(T);words(T);tracker(T)}
    else if(b==16){shot(C,[-1.1+1.0,.55,2.0+2.2],[-1.1,.45,2.0],40,0,H,.75,false,0,T);K.grade(T);words(T);tracker(T)}
    else if(b==17){shot(C,[-4.2+.3*t,2.0,SHORE-4.2],[.1,.9,SHORE],42,0,H,.7,false,0,T);K.grade(T);words(T);tracker(T)}
    else{const q=T-25.2,y0=shoreH(0,SHORE+.6);if(b==18)shot(C2,[.4,1.15+y0,SHORE-3.0+.1*q],[.05,.6+y0,SHORE+.45],34,0,H,.75,false,0,T);else shot(C,[-2.0,1.05+y0,SHORE-2.0],[.05,.6+y0,SHORE+.45],34,0,H,.75,false,0,T);K.grade(T);words(T)}
  }}
