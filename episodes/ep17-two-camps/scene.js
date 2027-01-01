// ep17 TWO CAMPS: parallel universes in a split screen (experiment, log/experiments.json). 24 bars of 1.6 s = 38.4 s.
// One valley, two Brambles: A camps in the hollow by the frozen creek (x ~ 1.7), B a little way up on a wooded bench (x ~ -10, ~4 m higher).
// Cold air (cyan sprites) slides down both slopes after dark and fills the hollow (stacked translucent layers), so A freezes and B does not.
// Valley axis = z (mountains far at -z); cameras mostly at +z looking -z. Tents face +z.
import {THREE,mat,glow,sky,lights,mesh,V,cl,ea,sg,mix,rnd,W,H,COL} from '/engine/cine/cine.js';
import {makeBramble,makeBiscuit} from '/engine/cine/cast.js';
export const B=1.6,DUR=38.4;
const VO=await (await fetch('/episodes/ep17-two-camps/voice/vo.json')).json();
const gH=(x,z)=>{const a=Math.abs(x);return 4*ea((a-2)/6)+.08*Math.max(0,a-8)+14*ea((a-12)/16)-.12*ea(1-a/.9)+.12*Math.sin(x*.7+z*.31)*ea((a-2.5)/3)+22*ea((-z-45)/50)};
const A=[1.7,.2],BB=[-10,0];
export default async function(K){
  const x=K.x,S=new THREE.Scene(),cam=f=>new THREE.PerspectiveCamera(f,.5625,.05,1200),aim=(c,p,q,f)=>{c.position.set(...p);c.lookAt(...q);if(f)c.fov=f};
  const C=cam(40),C2=cam(40);
  const SKY={dusk:sky('#1c1a4a','#e6855f'),night:sky('#03061a','#18306a'),dawn:sky('#2c3c86','#ffb070')};
  const fog=new THREE.FogExp2(0x1a2a5a,.012);S.fog=fog;
  const LT=lights(S,{key:0xffc490,ki:1.3,rimL:0xff8a5a,rimR:0x5ac8ff,ri:2.6,amb:0x7a80c8,ai:1.0});const HEMI=S.children.find(o=>o.isHemisphereLight);
  const moon=new THREE.DirectionalLight(0x9fb8ff,.9);moon.position.set(-30,40,20);S.add(moon);
  const sun=new THREE.DirectionalLight(0xffb060,0);sun.position.set(60,10,-30);S.add(sun);
  // ---------- land ----------
  const snowM=mat(0xc4cee6,{rim:0x9fd8ff,k:.3,roughness:.92});
  {const g=new THREE.PlaneGeometry(140,200,180,200);g.rotateX(-Math.PI/2);g.translate(0,0,-60);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gH(p.getX(i),p.getZ(i)));g.computeVertexNormals();const o=new THREE.Mesh(g,snowM);o.receiveShadow=true;S.add(o)}
  // frozen creek along the valley floor
  {const g=new THREE.PlaneGeometry(1.1,120,4,120);g.rotateX(-Math.PI/2);g.translate(0,0,-40);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),xx=p.getX(i)+.35*Math.sin(z*.18);p.setX(i,xx);p.setY(i,gH(xx,z)+.02)}g.computeVertexNormals();
    const o=new THREE.Mesh(g,mat(0x6fb6d8,{rim:0xbff4ff,k:.7,roughness:.15,metalness:.2,emissive:0x0a2a40}));S.add(o)}
  // spruces: around and above B's bench, scattered on the far slope, none in the open hollow
  const pineM=mat(0x1b3a3c,{rim:0x7fd0ff,k:.5,roughness:.8}),pineS=mat(0xf0f4ff,{rim:0xbfe4ff,k:.45});
  const tree=(px,pz,h)=>{const y=gH(px,pz);mesh(new THREE.CylinderGeometry(.08*h/4,.12*h/4,h*.3,6),mat(0x3a2a22),S,px,y+h*.15,pz);for(let k=0;k<3;k++){mesh(new THREE.ConeGeometry(h*(.3-k*.075),h*.48,9),pineM,S,px,y+h*(.32+k*.21),pz);mesh(new THREE.ConeGeometry(h*(.19-k*.05),h*.16,9),pineS,S,px,y+h*(.52+k*.21),pz,false)}};
  for(let i=0;i<120;i++){const px=-8-rnd(i,1)*24,pz=8-rnd(i,2)*70;if(Math.abs(px-BB[0])<3.4&&pz>-2.6&&pz<9)continue;tree(px,pz,3+rnd(i,3)*4)}
  for(let i=0;i<90;i++){const px=7+rnd(i,4)*26,pz=8-rnd(i,5)*80;tree(px,pz,3+rnd(i,6)*4.5)}
  // far peaks
  const pk=mat(0x2a2f5a,{rim:0x9fc8ff,k:.5,roughness:1}),pkS=mat(0xdfe8ff,{rim:0xbfe0ff,k:.4,roughness:1});
  for(let i=0;i<12;i++){const h=28+rnd(i,8)*30,px=(rnd(i,9)-.5)*180,pz=-130-rnd(i,10)*60;mesh(new THREE.ConeGeometry(h*.9,h,6),pk,S,px,10+h/2,pz,false);mesh(new THREE.ConeGeometry(h*.34,h*.38,6),pkS,S,px,10+h*.81,pz,false)}
  // stars + moon
  const SG=new THREE.Group();S.add(SG);{const n=1400,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=rnd(i,11)*2-1,a=rnd(i,12)*6.283,r=500,s=Math.sqrt(1-u*u);p[i*3]=Math.cos(a)*s*r;p[i*3+1]=Math.abs(u)*r*.9+20;p[i*3+2]=Math.sin(a)*s*r}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));SG.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false})))}
  const MOON=mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(0xe8f0ff).multiplyScalar(1.6),toneMapped:false,fog:false}),S,60,110,-300,false);
  const SUN=mesh(new THREE.SphereGeometry(12,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc070).multiplyScalar(2),toneMapped:false,fog:false}),S,160,6,-300,false);
  // ---------- tents ----------
  const tent=(p,col)=>{const y=gH(...p),g=new THREE.Group();g.position.set(p[0],y,p[1]);S.add(g);const bd=mesh(new THREE.ConeGeometry(1.25,1.45,4),mat(col,{rim:0xffd080,k:.55}),g,0,.72,0);bd.rotation.y=Math.PI/4;bd.scale.z=1.35;
    const fm=new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:.5,transparent:true,opacity:0,emissive:0x2a4a6a});const fr=mesh(new THREE.ConeGeometry(1.29,1.5,4),fm,g,0,.73,0,false);fr.rotation.y=Math.PI/4;fr.scale.z=1.36;
    const dm=glow(0xffb050,2.2);const d=mesh(new THREE.PlaneGeometry(.6,.78),dm,g,0,.36,.9,false);d.rotation.x=-.69;const l=new THREE.PointLight(0xffa040,3,6,1.5);l.position.set(0,.8,1.5);g.add(l);return{g,fm,l,dm,y}};
  const TA=tent(A,0xe0742a),TB=tent(BB,0x2a9a6a);
  // ---------- cold air: sliding sprites + the pool ----------
  const soft=(()=>{const c=Object.assign(document.createElement('canvas'),{width:64,height:64}),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  const NS=420,sp=new Float32Array(NS*3),sg_=new THREE.BufferGeometry();sg_.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const SM=new THREE.PointsMaterial({map:soft,color:0x3fb0ff,size:.6,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const STR=new THREE.Points(sg_,SM);STR.frustumCulled=false;S.add(STR);
  const NL=14,PL=[];for(let k=0;k<NL;k++){const m=mesh(new THREE.PlaneGeometry(60,160),new THREE.MeshBasicMaterial({color:0x7fc8ff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),S,0,0,-50,false);m.rotation.x=-Math.PI/2;PL.push(m)}
  const LEV=T=>T<36.8?2.5*sg(T,9.6,24)*(1-.15*sg(T,29,34)):0;
  // ---------- cast ----------
  const BA=makeBramble(S),BRB=makeBramble(S),DA=makeBiscuit(S),DB=makeBiscuit(S);
  const bag=(h,col)=>{const g=new THREE.Group();h.b.add(g);const m=mat(col,{rim:0xffc080,k:.5,roughness:.8});const t=mesh(new THREE.CapsuleGeometry(.23,.36,8,16),m,g,0,1.1,.0);t.scale.z=.8;const l=mesh(new THREE.CapsuleGeometry(.18,.66,8,16),m,g,0,.9,.46);l.rotation.x=Math.PI/2;return g};
  const bA=bag(BA,0x3a5ac8),bB=bag(BRB,0x3a5ac8);
  const reset=h=>{h.r.rotation.set(0,0,0);h.b.position.set(0,0,0);h.b.rotation.set(0,0,0);h.sp.rotation.set(0,0,0);h.hd.rotation.set(0,0,0);h.saus.visible=false;for(let i=0;i<2;i++){h.arm(i,0,.1,.15);h.leg(i,0,0,0)}};
  const stand=(h,p,ry,T,wave=0)=>{h.r.position.set(p[0],gH(p[0],p[1]),p[1]);h.r.rotation.y=ry;h.arm(0,.05,.14,.2+.05*Math.sin(T*1.3));h.arm(1,wave?-2.6+.25*Math.sin(T*9):.05,wave?.5+.2*Math.sin(T*9):.14,wave?.4:.2);h.sp.rotation.x=.02*Math.sin(T*1.7)};
  const sitBag=(h,p,ry,T,shiv,sleep)=>{h.r.position.set(p[0],gH(p[0],p[1]),p[1]);h.r.rotation.y=ry;h.b.position.y=-.8;for(let i=0;i<2;i++){h.leg(i,-1.52,.04,0);h.arm(i,-.45,.32,2.1)}h.sp.rotation.x=-.05-.12*sleep;h.hd.rotation.x=.18*sleep;h.hd.rotation.z=.12*sleep;
    h.sp.rotation.z=shiv*.05*Math.sin(T*47);h.hd.rotation.y=shiv*.03*Math.sin(T*53)};
  // story clock + temperatures (°F)
  const TEMP=T=>{if(T>=36.8)return[28,28];const n=sg(T,5,24);return[Math.round(mix(28,9,n)+2*sg(T,30,34)),Math.round(mix(28,19,n)+5*sg(T,28.8,34))]};
  const CLK=T=>{if(T>=36.8||T<4.8)return '6:00 PM';let m=T<24?mix(18*60,28*60,(T-4.8)/19.2):T<28.8?mix(28*60,31*60,(T-24)/4.8):mix(31*60,31*60+40,(T-28.8)/8);m=Math.round(m/10)*10%(24*60);const h=Math.floor(m/60),mm=m%60;return`${(h+11)%12+1}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`};
  function state(T0){const T=T0>=36.8?T0-36.8:T0;const day=T0>=28.8&&T0<36.8,night=T0>=4.8&&!day&&T0<36.8;
    // time of day: sky, lights, stars
    const nk=T0<36.8?sg(T0,4.8,7.6):0,dk=day?sg(T0,28.8,30.4):0;
    SG.children[0].material.opacity=nk*(1-dk);SG.rotation.z=.25+T0*.012;SG.rotation.y=T0*.01;MOON.visible=nk>.2&&!day;SUN.visible=day;
    HEMI.color.set(0x7a80c8).lerp(new THREE.Color(0x24306a),nk).lerp(new THREE.Color(0x9a90c8),dk);HEMI.intensity=mix(1.0,.42,nk)+.5*dk;K.R.toneMappingExposure=mix(1.1,.86,nk*(1-dk));LT.k.intensity=28*mix(1.3,.75,nk*(1-dk));LT.a.intensity=LT.b.intensity=1.3*mix(1,.7,nk);
    LT.k.color.set(0xffc490).lerp(new THREE.Color(0xa8c0ff),nk).lerp(new THREE.Color(0xffc080),dk);moon.intensity=.55*nk*(1-dk);sun.intensity=1.7*dk;
    fog.color.set(0xc08a90).lerp(new THREE.Color(0x0c1a40),nk).lerp(new THREE.Color(0xd8a080),dk);fog.density=Math.max(.0035,mix(.008,.02,nk*(1-dk))-.012*dk);if(dk>0)K.R.toneMappingExposure=mix(.86,1.0,dk);
    // cold air streams
    SM.opacity=night?.38*sg(T0,7.4,9)*(1-.6*sg(T0,25,28)):0;const p=sg_.attributes.position;
    for(let i=0;i<NS;i++){const s=i%2?1:-1,x0=s*(4+rnd(i,1)*9),z0=10-rnd(i,2)*40,u=(T0*.16+rnd(i,3))%1,xx=mix(x0,s*.7,ea(u)),zz=z0+.6*Math.sin(u*5+i);p.setXYZ(i,xx,gH(xx,zz)+.22+.25*rnd(i,4),zz)}p.needsUpdate=true;
    const L=LEV(T0);PL.forEach((m,k)=>{m.position.y=L*(k+.5)/NL-.1;m.material.opacity=L>.05?(day?.035:.05)*(1-k/NL*.4):0;m.material.color.set(day?0x5a8ad0:0x6fb8ff)});
    // tents: frost on A, glows
    TA.fm.opacity=T0<36.8?.75*sg(T0,12.8,22):0;TA.dm.color.set(0xffb050).multiplyScalar(night?mix(2.2,1.2,sg(T0,14,24)):1.4);TA.l.intensity=night?mix(3,1.6,sg(T0,14,24)):.6;TB.l.intensity=night?3:.6;TB.dm.color.set(0xffb050).multiplyScalar(night?2.3:1.4);TB.fm.opacity=day?.0:0;
    // Bramble A / B
    reset(BA);reset(BRB);[bA,bB].forEach(b=>b.visible=false);BA.lens.opacity=.18;BRB.lens.opacity=.18;let fa=[.05,0,0,0],fb=[.05,0,0,0];
    const AS=[A[0]+.95,A[1]+1.25],BS=[BB[0]+.95,BB[1]+1.25],AD=[A[0],A[1]+1.35],BD=[BB[0],BB[1]+1.35];
    if(T<4.8||T0>=36.8){stand(BA,AS,.35,T,T>1.2&&T<3.2);stand(BRB,[BB[0]-.95,BB[1]+1.25],-.35,T,T>1.2&&T<3.2);fa=[.1,0,.3,.2];fb=[.1,0,.3,.2]}
    else if(T0<32.2){bA.visible=bB.visible=true;const sh=sg(T0,10,16);sitBag(BA,AD,0,T0,sh,0);sitBag(BRB,BD,0,T0,0,sg(T0,12,15)*(1-sg(T0,29.5,31)));BA.lens.opacity=mix(.18,.92,sg(T0,12.8,17));
      fa=[mix(.1,.75,sh),.25*sh,-.2,.1];fb=[0,.92*sg(T0,12,15)*(1-sg(T0,29.5,31)),0,0]}
    else{const u=sg(T0,32.2,33.2);stand(BA,[A[0]+.7,A[1]+1.5],.25,T0);BA.arm(0,-.3,-.55,1.9);BA.arm(1,-.3,-.55,1.9);BA.sp.rotation.z=.05*Math.sin(T0*47);BA.lens.opacity=.92;fa=[.75,.3,0,0];
      stand(BRB,[BB[0]-.7,BB[1]+1.5],-.3,T0);BRB.arm(0,mix(.05,-2.9,u)+.1*Math.sin(T0*2),.35,.2);BRB.arm(1,mix(.05,-2.9,u)+.1*Math.sin(T0*2+1),.35,.2);BRB.sp.rotation.x=-.12*u;fb=[0,.55*u,0,.3]}
    BA.face(...fa);BRB.face(...fb);
    // Biscuits. DA: A's pup, walks uphill to B at 19.6-23.4 and goes in. DB: B's pup, inside the tent at night.
    let da={sit:1,wag:.6,ear:.5,lookY:.1},dpos=[A[0]-.9,A[1]+1.4],dry=.3,dv=true;
    if(T<4.8||T0>=36.8){dpos=[A[0]-.6,A[1]+1.6];da={sit:1,wag:1.4,ear:.6,tongue:1,lookY:.3,lookX:.3}}
    else if(T0<19.2){dpos=[A[0]-.75,A[1]+1.45];da={sit:1,wag:.1,ear:-.8*sg(T0,11,15),lookY:.1};dry=.1}
    else if(T0<19.9){dpos=[A[0]-.8,A[1]+1.55];da={sit:0,wag:.2,ear:-.3,lookX:.8*sg(T0,19.4,19.8)};dry=mix(.1,-1.2,sg(T0,19.5,19.9))}
    else if(T0<23.4){const u=(T0-19.9)/3.5;dpos=[mix(A[0]-.9,BB[0]+.5,u),mix(A[1]+1.6,BB[1]+1.9,u)];dry=-Math.PI/2+.12;da={walk:1,wag:.8,ear:.3+.5*u,lookY:-.1}}
    else if(T0<24){dpos=[BB[0]+.5-.35*sg(T0,23.4,23.9),BB[1]+1.9-.6*sg(T0,23.4,23.9)];dry=-Math.PI*.85;da={walk:1,wag:2,ear:.8,lookY:.1}}
    else if(T0<32.2)dv=false;
    else{const u=sg(T0,32.2,33.4);dpos=[BB[0]+mix(0,.6,u),BB[1]+mix(1,2.1,u)];dry=.4;da={run:u<1?1:0,sit:u>=1?1:0,wag:2.2,tongue:1,ear:.8,lookY:.3,lookX:.3}}
    DA.r.visible=dv;DA.pose(T0,da);DA.r.position.set(dpos[0],gH(...dpos),dpos[1]);DA.r.rotation.y=dry;
    if(T0<36.8&&T0>=19.2&&T0<19.7){DA.b.rotation.z=.25*Math.sin(T0*40)}   // shake off the frost
    let db={sit:1,wag:1.4,ear:.6,tongue:1,lookY:.3,lookX:-.3},bpos=[BB[0]+.6,BB[1]+1.6],bv=true,bry=-.3;
    if(T0>=4.8&&T0<32.2&&T0<36.8)bv=false;else if(T0>=32.2&&T0<36.8){const u=sg(T0,32.4,33.6);bpos=[BB[0]+mix(0,-.3,u),BB[1]+mix(1,2.5,u)];bry=-.3;db={run:u<1?1:0,sit:u>=1?1:0,wag:2.2,tongue:1,ear:.8,lookY:.3,lookX:-.4}}
    DB.r.visible=bv;DB.pose(T0+.37,db);DB.r.position.set(bpos[0],gH(...bpos),bpos[1]);DB.r.rotation.y=bry;
    return{day,night,dpos,AS,BS}}
  // ---------- shots ----------
  const env=T=>{S.background=T>=36.8||T<4.8?SKY.dusk:T>=28.8?SKY.dawn:T<6.4?SKY.dusk:SKY.night};
  const key=(p,q)=>{LT.k.position.set(...p);LT.k.target.position.set(...q)};
  const shot=(c,p,q,f,T,y=0,h=H,bl=.75)=>{env(T);aim(c,p,q,f);key([p[0]*.6+q[0]*.4+1,q[1]+3.6,p[2]*.6+q[2]*.4+.5],q);K.shot(S,c,y,h,bl,0,T)};
  const yA=gH(...A),yB=gH(...BB);
  // medium on a camp: (which, T, y, h, push) ; subject low in its half so words sit above
  const camp=(w,T,y,h,k=0,close=0)=>{const P=w?BB:A,yy=w?yB:yA,d=mix(6.2,3.6,close),cx=P[0]+1.5+.6*k,cz=P[1]+1.3+d-.5*k;shot(w?C2:C,[cx,yy+1.55-.3*close,cz],[P[0]+.35,yy+.9+.35*(h<H?1:0)-.15*close,P[1]+.6],h<H?38:40,T,y,h,.75)};
  const SPL=960;
  const wide=(c,p,q,T)=>shot(c,p,q,58,T,0,H,.45);
  // small floating labels over the two camps in the wides
  const tags=(c,T)=>{c.updateMatrixWorld();for(const [P,yy,lab,col] of [[A,yA,'HOLLOW','#7fe3ff'],[BB,yB,'SLOPE','#ffcf70']]){const v=V(P[0],yy+2.3,P[1]).project(c);if(v.z>1)continue;const sx=(v.x+1)/2*W,sy=(1-v.y)/2*H;x.save();x.globalAlpha=.95;x.font='46px Anton';x.textAlign='center';x.textBaseline='bottom';x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=12;x.fillStyle=col;x.fillText(lab,sx,sy-26);x.beginPath();x.moveTo(sx-14,sy-20);x.lineTo(sx+14,sy-20);x.lineTo(sx,sy);x.closePath();x.fill();x.restore()}};
  // words (each spoken line builds at the top and stays until the next); line 0 complete on frame 0
  const LN=[];let cur=null;for(const c of VO.lines){if(!cur||c.t0>cur.end+.01){cur={t:c.t0,caps:[]};LN.push(cur)}cur.caps.push(c);cur.end=c.t1}
  const words=(T,y=200)=>{let k=-1;for(let i=0;i<LN.length;i++)if(T>=LN[i].t-.05)k=i;if(k<0||T>=36.8&&0)k=0;if(k<0)k=0;const L=LN[k].caps.map(c=>{const col=/\br:/.test(c.cap)?'r':/\bg:/.test(c.cap)?'g':/\bc:/.test(c.cap)?'c':'w';const s=c.cap.replace(/[rgyoc]:/g,'').replace(/_/g,' ').toUpperCase();return[s,col,k==0?-1:c.t0-.05,col=='w'?90:112]});K.words(L,T,y)};
  // tracker: two thermometers + night clock, as a band (on the split line, or low in full frames)
  const tcol=t=>t>=24?'#5fe08a':t>=15?'#ffcf70':'#ff4d5a';
  const tracker=(T,yc=SPL,big=0)=>{const [a,b]=TEMP(T),hh=big?250:124,y0=yc-hh/2;x.save();x.fillStyle='rgba(5,8,22,.86)';x.fillRect(0,y0,W,hh);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(0,y0,W,3);x.fillRect(0,y0+hh-3,W,3);x.textBaseline='middle';
    const side=(lab,t,xx,al)=>{x.textAlign=al;x.font=`${big?46:34}px Anton`;x.fillStyle='rgba(255,255,255,.85)';x.fillText(lab,xx,y0+hh*.3);x.font=`${big?120:68}px Anton`;const c=tcol(t);x.fillStyle=c;x.shadowColor=c;x.shadowBlur=22;x.fillText(`${t}°F`,xx,y0+hh*.68);x.shadowBlur=0};
    side('HOLLOW',a,70,'left');side('SLOPE',b,1010,'right');x.textAlign='center';x.font=`${big?64:46}px Anton`;x.fillStyle='#7fe3ff';x.fillText(CLK(T),540,y0+hh*.52);
    // mini thermometer bars
    const bar=(t,xx)=>{const f=cl((t-0)/34);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(xx,y0+14,12,hh-28);x.fillStyle=tcol(t);x.fillRect(xx,y0+14+(hh-28)*(1-f),12,(hh-28)*f)};bar(a,40);bar(b,1028);x.restore()};
  const black=a=>{x.fillStyle=`rgba(2,3,8,${a})`;x.fillRect(0,0,W,H)};
  // left/right split: each universe in a tall 540-px strip (HOLLOW left, SLOPE right), the tracker band below matches the sides
  const shotX=(c,p,q,f,T,x0,w,bl=.75)=>{env(T);aim(c,p,q,f);key([p[0]*.6+q[0]*.4+1,q[1]+3.6,p[2]*.6+q[2]*.4+.5],q);const s=K.sc;K.R.setSize(w*s,H*s,false);c.aspect=w/H;c.updateProjectionMatrix();K.R.render(S,c);x.drawImage(K.c3,x0,0,w,H);
    const g=K.gx,gw=Math.round(270*w/W),gh=480;g.filter='brightness(.92) contrast(2.3) blur(5px)';g.drawImage(K.c3,0,0,gw,gh);g.filter='none';x.save();x.globalCompositeOperation='screen';x.globalAlpha=bl;x.beginPath();x.rect(x0,0,w,H);x.clip();x.filter='blur(14px)';x.drawImage(K.g1,0,0,gw,gh,x0,0,w,H);x.restore()};
  // A is filmed from the valley side looking up at B's wooded bench; B from the slope side looking down into the hollow (each universe shows the other camp behind)
  const strip=(w,T,k=0,cl_=0)=>{const P=w?BB:A,yy=w?yB:yA,m=mix(1,.6,cl_),sx=w?-1:1,Q=[P[0]+.45*sx,yy+1.0,P[1]+1.1];shotX(w?C2:C,[Q[0]+sx*(3.0-.5*k)*m,Q[1]+(w?.9:.25)+.2*m,Q[2]+(4.8-.8*k)*m],[Q[0],Q[1]+(w?.55:.95)*m,Q[2]],56,T,w?540:0,540)};
  const split=(T,ka=0,kb=0,ca=0,cb=0)=>{strip(0,T,ka,ca);strip(1,T,kb,cb);K.grade(T,.5);x.fillStyle='rgba(255,255,255,.9)';x.fillRect(537,0,6,H);tracker(T,1420);words(T)};
  return T=>{const b=Math.min(23,Math.floor(T/B+1e-6)),t=T-b*B;x.globalAlpha=1;const s=state(T);
    if(b<=2)split(T,T/4.8,T/4.8);
    else if(b==3){wide(C,[-4.2,mix(12,9,t/B),27-t],[-4.2,1.6,-4],T);tags(C,T);K.grade(T);K.flash(t,'255,255,255',.5,.2);words(T);tracker(T,1420)}
    else if(b==4){wide(C,[4-.5*t,7.5,20-.4*t],[-5,1.4,-3],T);tags(C,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==5){shot(C,[-6.3,gH(-6.3,4)+.7,4.5-.2*t],[1.2,.4,-1.5],44,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==6){wide(C,[-4.2,16-.6*t,17],[-4.2,0,-3],T);tags(C,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==7)split(T,t/B,0);
    else if(b==8){camp(0,T,0,H,t/B*.4,1);K.grade(T);words(T);tracker(T,1420)}
    else if(b==9){shot(C,[A[0]-2.6+.3*t,yA+1.1,A[1]+4.2],[A[0],yA+.75,A[1]],40,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==10){camp(1,T,0,H,t/B*.4,1);K.grade(T);words(T);tracker(T,1420)}
    else if(b==11){shot(C2,[BB[0]+5.5,yB+2.6+.4*t,BB[1]+7],[BB[0]-3,yB+2.2,BB[1]-2],42,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==12){shot(C,[A[0]+1.8,yA+.75,A[1]+4.4-.2*t],[A[0]-.6,yA+.45,A[1]+1.4],38,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==13){const d=s.dpos,y=gH(...d);shot(C,[d[0]+.5,y+1.1,d[1]+6.5],[d[0]-.3,y+.5,d[1]],34,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==14){shot(C2,[BB[0]+2.6,yB+1.2,BB[1]+4.6],[BB[0]-.1,yB+.55,BB[1]+1.2],38,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==15){black(1);tracker(T,1000,1);words(T,520)}
    else if(b==16){split(T,0,0,.6,.6);K.flash(t,'255,255,255',.5,.2)}
    else if(b==17){wide(C,[-4.2,9,24-.6*t],[-4.2,1.2,-4],T);tags(C,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==18){shot(C,[-11.5,yB+2.3,6.5-.3*t],[-4,1.6,-16],54,T,0,H,.6);K.grade(T);K.flash(t,'255,200,120',.5,.3);words(T);tracker(T,1420)}
    else if(b==19){shot(C,[A[0]+2.6-.3*t,yA+1.4,A[1]+5.6],[A[0],yA+.9,A[1]],40,T);K.grade(T);words(T);tracker(T,1420)}
    else if(b==20||b==22)split(T,.5,.5);
    else if(b==21){shot(C2,[BB[0]-2.4,yB+2.0,BB[1]+4.6],[BB[0]+3,yB+.2,BB[1]],46,T,0,H,.6);K.grade(T);words(T);tracker(T,1420)}
    else split(T,t/4.8,t/4.8);
  }}
