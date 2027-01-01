// cine.js: the cinematic STORY look (owner's reference, 29 Dec 2026). Smooth toy-like people, warm key + coloured rim light, glow, film grade,
// big words that build up line by line at the TOP, split screens and a live tracker strip. Reference build: episodes/sample-story/scene.js
import * as THREE from 'three';
export { THREE };
export const W=1080,H=1920,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ea=x=>{x=cl(x);return x*x*(3-2*x)},sg=(t,a,b)=>ea((t-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const rnd=(i,k=0)=>{const s=Math.sin(i*12.9898+k*78.233)*43758.5453;return s-Math.floor(s)};
export const COL={w:'#ffffff',g:'#ffcf70',r:'#ff4d5a',c:'#7fe3ff'};
// material with a glowing coloured edge (the look of the reference): rim = colour, k = strength
export function mat(c,o={}){const {rim=0xff8a4a,k=.55,p=2.6,...r}=o;const m=new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0,...r});const u={rc:{value:new THREE.Color(rim)},rk:{value:k}};m.userData.rim=u;
  m.onBeforeCompile=s=>{s.uniforms.rc=u.rc;s.uniforms.rk=u.rk;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rc;uniform float rk;').replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),${p.toFixed(2)});outgoingLight+=rc*rk*fr;\n#include <opaque_fragment>`)};return m}
export const glow=(c,k=2)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),toneMapped:false});
export class Cine{
  constructor(c3,c2,scale){this.R=new THREE.WebGLRenderer({canvas:c3,antialias:true,preserveDrawingBuffer:true});this.R.setPixelRatio(1);this.sc=scale;this.c3=c3;this.x=c2.getContext('2d');
    this.R.shadowMap.enabled=true;this.R.shadowMap.type=THREE.PCFSoftShadowMap;this.R.toneMapping=THREE.ACESFilmicToneMapping;this.R.toneMappingExposure=1.15;
    this.g1=Object.assign(document.createElement('canvas'),{width:270,height:480});this.gx=this.g1.getContext('2d');this.R.setSize(W*scale,H*scale,false);
    const n=this.noise=Object.assign(document.createElement('canvas'),{width:270,height:480}),nx=n.getContext('2d'),d=nx.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=rnd(i,1)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}nx.putImageData(d,0,0)}
  // draw a 3D scene into the rectangle y..y+h of the frame (split screens = two calls), with bloom
  shot(scene,cam,y=0,h=H,bloom=.75,shake=0,t=0){const s=this.sc;this.R.setSize(W*s,h*s,false);cam.aspect=W/h;cam.updateProjectionMatrix();
    if(shake){cam.position.x+=Math.sin(t*71)*shake;cam.position.y+=Math.sin(t*93+1)*shake}this.R.render(scene,cam);const x=this.x;x.drawImage(this.c3,0,y,W,h);
    const gw=270,gh=Math.round(h/4),g=this.gx;g.globalCompositeOperation='source-over';g.filter='brightness(.92) contrast(2.3) blur(5px)';g.drawImage(this.c3,0,0,gw,gh);g.filter='none';
    x.save();x.globalCompositeOperation='screen';x.globalAlpha=bloom;x.beginPath();x.rect(0,y,W,h);x.clip();x.filter='blur(14px)';x.drawImage(this.g1,0,0,gw,gh,0,y,W,h);x.restore()}
  // (Bramble ep17) left/right split: draw a 3D scene into the COLUMN x0..x0+w (full height), with bloom. Two calls = two universes side by side.
  shotX(scene,cam,x0=0,w=W/2,bloom=.75){const s=this.sc;this.R.setSize(w*s,H*s,false);cam.aspect=w/H;cam.updateProjectionMatrix();this.R.render(scene,cam);const x=this.x;x.drawImage(this.c3,x0,0,w,H);
    const gw=Math.round(270*w/W),g=this.gx;g.filter='brightness(.92) contrast(2.3) blur(5px)';g.drawImage(this.c3,0,0,gw,480);g.filter='none';x.save();x.globalCompositeOperation='screen';x.globalAlpha=bloom;x.beginPath();x.rect(x0,0,w,H);x.clip();x.filter='blur(14px)';x.drawImage(this.g1,0,0,gw,480,x0,0,w,H);x.restore()}
  // (Bramble ep17) floating label over a 3D point in a full-frame shot: K.label(cam, vec3, 'TEXT', '#hex')
  label(cam,p,s,c='#fff',sz=46){cam.updateMatrixWorld();const v=p.clone().project(cam);if(v.z>1)return;const sx=(v.x+1)/2*W,sy=(1-v.y)/2*H,x=this.x;x.save();x.font=`${sz}px Anton`;x.textAlign='center';x.textBaseline='bottom';x.shadowColor='rgba(0,0,0,.9)';x.shadowBlur=12;x.fillStyle=c;x.fillText(s,sx,sy-26);x.beginPath();x.moveTo(sx-14,sy-20);x.lineTo(sx+14,sy-20);x.lineTo(sx,sy);x.closePath();x.fill();x.restore()}
  // grade: vignette, dark band behind the words, light grain
  grade(t,top=.55){const x=this.x;let g=x.createLinearGradient(0,0,0,720);g.addColorStop(0,`rgba(8,6,18,${top})`);g.addColorStop(1,'rgba(8,6,18,0)');x.fillStyle=g;x.fillRect(0,0,W,720);
    g=x.createRadialGradient(540,1000,650,540,960,1250);g.addColorStop(0,'rgba(5,3,14,0)');g.addColorStop(1,'rgba(5,3,14,.72)');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.globalCompositeOperation='overlay';x.globalAlpha=.07;const i=Math.floor(t*30);x.drawImage(this.noise,-rnd(i)*200,-rnd(i,2)*200,W+200,H+200);x.restore()}
  // words: [[text, colour, time, size?], ...] each LINE fades in at its time and STAYS; the key line is bigger and coloured (g gold = good/number, r red = danger)
  words(L,t,y=250){const x=this.x;x.textAlign='center';x.textBaseline='middle';for(const [s,c,t0,z] of L){let sz=z||(c==='w'?92:122);x.font=`${sz}px Anton`;const w=x.measureText(s).width;if(w>940){sz*=940/w;x.font=`${sz}px Anton`}
      const u=t-t0;if(u>=0){const a=cl(u/.12),k=1+.10*(1-ea(u/.2));x.save();x.globalAlpha=a;x.translate(540,y+sz*.55);x.scale(k,k);x.shadowColor=c==='w'?'rgba(0,0,0,.85)':c==='r'?'rgba(255,50,70,.65)':'rgba(255,170,60,.6)';x.shadowBlur=c==='w'?16:34;x.fillStyle=COL[c];x.fillText(s,0,0);x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=10;x.fillText(s,0,0);x.restore()}y+=sz*1.2}}
  tag(s,t,y=205){const x=this.x;x.globalAlpha=cl(t/.2)*.9;x.font='44px Anton';x.textAlign='center';x.fillStyle='#fff';x.fillText(s,540,y);x.globalAlpha=1}
  flash(u,c='255,255,255',a=.8,d=.22){const q=a*(1-cl(u/d));if(u>=0&&q>0){this.x.fillStyle=`rgba(${c},${q})`;this.x.fillRect(0,0,W,H)}}
  line(y){const x=this.x;x.fillStyle='rgba(255,255,255,.9)';x.fillRect(0,y-3,W,6)}
}
export function sky(top,bot){const c=Object.assign(document.createElement('canvas'),{width:4,height:256}),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
// warm key from the front, coloured rims from behind: every scene uses this, only the colours change
export function lights(S,{key=0xffc490,ki=1.35,rimL=0xff5a4a,rimR=0x5aa0ff,ri=5,amb=0x5a5090,ai=1.1,pos=[2.4,3.5,4]}={}){S.add(new THREE.HemisphereLight(amb,0x1a1020,ai));const k=new THREE.SpotLight(key,ki*28,30,.75,.8,1.6);k.position.set(...pos);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.bias=-.0006;k.shadow.normalBias=.02;S.add(k,k.target);k.target.position.set(0,1.1,0);
  const a=new THREE.DirectionalLight(rimL,ri*.5);a.position.set(-4,2.5,-3);const b=new THREE.DirectionalLight(rimR,ri*.5);b.position.set(4,3,-3);S.add(a,b);return{k,a,b}}
export function mesh(g,m,p,x=0,y=0,z=0,sh=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=sh;p.add(o);return o}
export function rbox(w,h,d,r=.03,s=3){const g=new THREE.BoxGeometry(w,h,d,s*2,s*2,s*2),p=g.attributes.position,v=V(),q=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));const e=v.clone().sub(q);if(e.lengthSq()>0){e.normalize().multiplyScalar(r);v.copy(q).add(e)}p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
// Hero: one detailed, smooth, expressive person. Feet at y 0, about 1.7 tall, faces +z. Joints: sp, hd, L/R {sh, el, hip, kn}
export class Hero{
  constructor(par,o={}){const {skin=0xf0b48c,hair=0x4a2417,top=0xb5202c,leg=0x2a1a30,glove=0xf4ece0,shoe=0x18121a,trim=0xffc24a,hat=null,long=true,rim=0xff8a4a,puffer=false}=o;
    const M=(c,x)=>mat(c,{rim,...x}),sk=M(skin,{roughness:.5,k:.35}),hr=M(hair,{roughness:.42,k:.4}),tp=M(top,{roughness:.6}),lg=M(leg),gv=M(glove),tr=M(trim,{metalness:.5,roughness:.3});
    this.r=new THREE.Group();par.add(this.r);this.b=new THREE.Group();this.r.add(this.b);const cap=(p,r1,r2,len,m)=>{const c=new THREE.SplineCurve([[.001,r1*.95],[r1*.75,r1*.65],[r1,0],[mix(r1,r2,.5),-len/2],[r2,-len],[r2*.75,-len-r2*.65],[.001,-len-r2*.95]].map(a=>new THREE.Vector2(...a)));const g=new THREE.LatheGeometry(c.getPoints(26),22);const q=mesh(g,m,p);q.material.side=THREE.DoubleSide;return q};
    this.sp=new THREE.Group();this.sp.position.y=.92;this.b.add(this.sp);
    const pr=[[.12,-.17],[.205,-.17],[.192,-.06],[.165,.05],[.132,.17],[.155,.32],[.178,.42],[.15,.505],[.07,.55],[.001,.56]].map(a=>new THREE.Vector2(...a));const to=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40),32),tp,this.sp);to.scale.z=.74;
    if(puffer)for(let i=0;i<6;i++){const q=mesh(new THREE.TorusGeometry(.15,.05,12,28),tp,this.sp,0,-.05+i*.095,0);q.rotation.x=Math.PI/2;q.scale.set(1.08,.8,1)}
    else{const bl=mesh(new THREE.TorusGeometry(.142,.014,10,32),tr,this.sp,0,.15,0);bl.rotation.x=Math.PI/2;bl.scale.y=.76;for(let i=0;i<3;i++)for(const d of[-1,1])mesh(new THREE.SphereGeometry(.013,12,8),tr,this.sp,d*.045,.24+i*.085,.108+i*.008,false);
      const co=mesh(new THREE.TorusGeometry(.068,.02,10,24),tp,this.sp,0,.545,.005);co.rotation.x=Math.PI/2;const ct=mesh(new THREE.TorusGeometry(.07,.006,8,24),tr,this.sp,0,.56,.005);ct.rotation.x=Math.PI/2}
    this.hd=new THREE.Group();this.hd.position.y=.56;this.sp.add(this.hd);cap(this.hd,.046,.05,.07,sk).position.y=.05;
    const he=mesh(new THREE.SphereGeometry(.135,40,30),sk,this.hd,0,.185,0);{const p=he.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),x=p.getX(i),j=cl(-y/.135);p.setXYZ(i,x*(.95-.15*j*j),y*1.05,z*(.98-.06*j)+.012*j)}he.geometry.computeVertexNormals()}
    // hair: cap + bob
    const hc=mesh(new THREE.SphereGeometry(.15,36,24,0,7,0,1.5),hr,this.hd,0,.2,-.014);hc.rotation.x=-.42;hc.scale.set(1,1.08,1.04);
    this.locks=[];if(long){for(let i=0;i<19;i++){const a=mix(-2.02,2.02,i/18)+Math.PI,g=new THREE.Group();g.position.set(Math.sin(a)*.112,.225,Math.cos(a)*.112-.012);this.hd.add(g);const q=cap(g,.036,.017,.19,hr);q.scale.z=.8;this.locks.push({g,a})}
      const fr=mesh(new THREE.SphereGeometry(.06,20,14),hr,this.hd,.05,.292,.088);fr.scale.set(1.5,.55,.7);fr.rotation.z=-.35;const f2=mesh(new THREE.SphereGeometry(.05,20,14),hr,this.hd,-.062,.288,.082);f2.scale.set(1.2,.6,.7);f2.rotation.z=.5}
    this.hat=null;if(hat){this.hat=new THREE.Group();this.hat.position.set(.015,.335,-.005);this.hat.rotation.z=-.14;this.hd.add(this.hat);mesh(new THREE.CylinderGeometry(.088,.094,.07,32),tp,this.hat,0,.02,0);const b=mesh(new THREE.TorusGeometry(.093,.007,8,32),tr,this.hat,0,-.008,0);b.rotation.x=Math.PI/2}
    const wh=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2}),ir=new THREE.MeshStandardMaterial({color:0x5a3218,roughness:.15}),bk=new THREE.MeshBasicMaterial({color:0x120a0a}),hi=new THREE.MeshBasicMaterial({color:0xffffff});
    this.eyes=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.049,.19,.108);g.rotation.y=d*.2;this.hd.add(g);const e=mesh(new THREE.SphereGeometry(.0265,20,16),wh,g,0,0,0,false);e.scale.set(1,1.12,.55);const p=new THREE.Group();p.position.z=.0125;g.add(p);const i=mesh(new THREE.SphereGeometry(.0145,16,12),ir,p,0,0,0,false);i.scale.z=.3;const b=mesh(new THREE.SphereGeometry(.0078,12,10),bk,p,0,0,.0032,false);b.scale.z=.3;mesh(new THREE.SphereGeometry(.0034,8,6),hi,p,.005,.006,.006,false);
      const lid=mesh(new THREE.SphereGeometry(.0285,24,16,0,7,0,1.5),mat(skin,{roughness:.6,k:0}),g,0,.001,-.0005,false);lid.scale.set(1.02,1.12,.62);const ln=mesh(new THREE.TorusGeometry(.0275,.0028,6,18,Math.PI),bk,g,0,.002,.006,false);ln.scale.y=1.1;return{g,p,lid,ln,d}});
    this.brow=[-1,1].map(d=>{const b=mesh(new THREE.CapsuleGeometry(.0062,.036,4,10),hr,this.hd,d*.05,.243,.121,false);b.rotation.z=Math.PI/2;return b});
    const no=mesh(new THREE.SphereGeometry(.015,16,12),sk,this.hd,0,.155,.135,false);no.scale.set(.9,1.1,1);
    this.mo=new THREE.Group();this.mo.position.set(0,.108,.1235);this.mo.rotation.x=.18;this.hd.add(this.mo);this.lip=mesh(new THREE.TorusGeometry(.017,.0052,8,24),mat(0xa83238,{k:.15}),this.mo,0,0,0,false);this.mi=mesh(new THREE.CircleGeometry(.017,20),new THREE.MeshBasicMaterial({color:0x2a0808}),this.mo,0,0,-.001,false);
    this.S=[-1,1].map(d=>{const sh=new THREE.Group();sh.position.set(d*.178,.445,0);this.sp.add(sh);cap(sh,.062,.05,.25,tp);const el=new THREE.Group();el.position.y=-.255;sh.add(el);cap(el,.05,.04,.21,tp);if(puffer)for(let i=0;i<3;i++){for(const g of[sh,el]){const q=mesh(new THREE.TorusGeometry(.035,.032,10,18),tp,g,0,-.03-i*.08,0);q.rotation.x=Math.PI/2}}else{const cu=mesh(new THREE.TorusGeometry(.04,.009,8,20),tr,el,0,-.2,0);cu.rotation.x=Math.PI/2}
      const ha=mesh(new THREE.SphereGeometry(.047,20,14),gv,el,0,-.265,0);ha.scale.set(.75,1.05,.95);for(let i=0;i<4;i++){const f=mesh(new THREE.CapsuleGeometry(.0115,.042,4,8),gv,el,0,-.325,-.03+i*.02);f.rotation.x=(i-1.5)*-.16}const th=mesh(new THREE.CapsuleGeometry(.0125,.03,4,8),gv,el,-d*.012,-.275,.05);th.rotation.x=-.7;
      const hip=new THREE.Group();hip.position.set(d*.085,.9,0);this.b.add(hip);cap(hip,.092,.068,.38,lg);const kn=new THREE.Group();kn.position.y=-.4;hip.add(kn);cap(kn,.068,.05,.36,lg);const s=mesh(new THREE.SphereGeometry(.062,20,14),M(shoe,{roughness:.3}),kn,0,-.43,.045);s.scale.set(.8,.6,1.6);return{d,sh,el,hip,kn}})}
  // fear 0..1, closed eyes 0..1, look [x,y]
  face(f=0,shut=0,lx=0,ly=0){this.eyes.forEach(e=>{e.g.scale.setScalar(1+.16*f);e.lid.rotation.x=mix(-.75+.45*(1-f),1.35,shut);e.ln.position.y=mix(.002,-.018,shut);e.ln.scale.y=mix(1.1,.3,shut);e.p.position.x=lx*.009;e.p.position.y=ly*.009;e.p.visible=shut<.8});this.brow.forEach((b,i)=>{b.position.y=.243+.014*f-.005*shut;b.rotation.z=Math.PI/2+(i?1:-1)*(-.05-.38*f)*-1});this.mo.scale.set(mix(1,.82,f),mix(.22,1.15,f),1)}
  arm(i,x,z,e=0){const s=this.S[i];s.sh.rotation.set(x,0,s.d*z);s.el.rotation.set(-e,0,0)}
  leg(i,x,z=0,k=0){const s=this.S[i];s.hip.rotation.set(x,0,s.d*z);s.kn.rotation.x=k}
  float(t,u=1){for(const l of this.locks){l.g.rotation.set(0,0,0);const a=u*(2.72+.16*Math.sin(t*9+l.a*3));l.g.rotation.x=-Math.cos(l.a)*a;l.g.rotation.z=Math.sin(l.a)*a}}
}
