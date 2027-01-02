// cast.js: Bramble + Biscuit in the cine STORY look (built for ep15, 30 Dec 2026). Use: const BR=makeBramble(scene), DG=makeBiscuit(scene).
// Bramble = cine Hero (plaid jacket texture, beard on the front of the jaw only, round glasses with a fog-able lens `BR.lens.opacity`, teal bobble hat,
// mustard scarf hiding the neck, green backpack, `BR.saus` sausage in the right hand). He never speaks; act with face(fear, shut, lx, ly).
// Biscuit = smooth husky pup: DG.pose(t, {run, walk, sit, wag, ear (-1 flat .. 1 perked), tongue, lookX, lookY, bark 0..1 (jaw, ep16)}); faces +z; feet at y 0, ~0.6 tall.
import {THREE,Hero,mat,glow,mesh,rbox,cl} from './cine.js';
  // ---------- BRAMBLE (cine Hero, dressed) ----------
  const TOPC=0xc0282a;
export function makeBramble(S){const h=new Hero(S,{skin:0xe6a07a,hair:0xc4561f,top:TOPC,leg:0x34384a,glove:0x3a2a26,shoe:0x3a2418,trim:0x1a1a1a,long:false,rim:0xff9a6a});
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#c0282a';g.fillRect(0,0,128,128);g.fillStyle='rgba(15,10,12,.72)';for(let i=0;i<4;i++){g.fillRect(i*32+8,0,14,128);g.fillRect(0,i*32+8,128,14)}g.fillStyle='rgba(15,10,12,.4)';for(let i=0;i<4;i++){g.fillRect(i*32+25,0,3,128);g.fillRect(0,i*32+25,128,3)}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,3);
    h.r.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===new THREE.Color(TOPC).getHex()){o.material.map=tx;o.material.color.set(0xffffff)}});
    const hr=mat(0x7e3415,{rim:0xff9050,k:.1,roughness:.9});   // (ep16) darker, less rim: under warm key light the old beard read as a red mask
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
    // ---------- BISCUIT (smooth husky pup) ----------
export function makeBiscuit(S){const r=new THREE.Group();S.add(r);const b=new THREE.Group();b.position.y=.38;r.add(b);
    const gr=mat(0x7f8899,{rim:0xa8d8ff,k:.55,roughness:.7}),wh=mat(0xf4f4f8,{rim:0xbfe4ff,k:.45,roughness:.8}),dk=new THREE.MeshBasicMaterial({color:0x101018}),pk=mat(0xff8a9a,{k:.2});
    const t=mesh(new THREE.CapsuleGeometry(.13,.3,8,18),gr,b);t.rotation.x=Math.PI/2;const be=mesh(new THREE.CapsuleGeometry(.11,.26,8,16),wh,b,0,-.045,.01);be.rotation.x=Math.PI/2;
    mesh(new THREE.SphereGeometry(.13,20,16),wh,b,0,.01,.2).scale.set(1,1.1,.9);const col=mesh(new THREE.TorusGeometry(.085,.018,8,24),mat(0xe03a3a,{rim:0xffd070,k:.6}),b,0,.13,.25);col.rotation.x=1.1;
    const hd=new THREE.Group();hd.position.set(0,.22,.3);b.add(hd);mesh(new THREE.SphereGeometry(.118,26,20),gr,hd).scale.set(1,.95,1.05);mesh(new THREE.SphereGeometry(.1,22,16),wh,hd,0,-.035,.045).scale.set(1.02,.85,1);
    const mz=mesh(new THREE.CapsuleGeometry(.048,.07,6,12),wh,hd,0,-.05,.13);mz.rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.024,12,10),dk,hd,0,-.035,.205,false);
    const eyes=[-1,1].map(d=>{const e=mesh(new THREE.SphereGeometry(.024,16,12),glow(0x3fb2ff,1.3),hd,d*.047,.02,.098,false);mesh(new THREE.SphereGeometry(.012,10,8),dk,hd,d*.049,.02,.119,false);mesh(new THREE.SphereGeometry(.005,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),hd,d*.045,.028,.124,false);mesh(new THREE.SphereGeometry(.02,10,8),wh,hd,d*.045,.06,.092,false).scale.set(1.3,.55,.5);return e});
    const ears=[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*.062,.085,-.01);hd.add(g);mesh(new THREE.ConeGeometry(.045,.11,14),gr,g,0,.05,0);mesh(new THREE.ConeGeometry(.026,.07,10),pk,g,0,.04,.018,false);g.rotation.z=-d*.22;return g});
    const tg=mesh(new THREE.CapsuleGeometry(.022,.04,4,8),pk,hd,0,-.1,.15,false);tg.scale.z=.5;
    // (ep16) lower jaw that opens for a bark: dark mouth + white chin, hinged under the muzzle; pose({bark:0..1})
    const jaw=new THREE.Group();jaw.position.set(0,-.08,.09);hd.add(jaw);const jm=mesh(new THREE.CapsuleGeometry(.036,.06,6,10),wh,jaw,0,-.012,.06);jm.rotation.x=Math.PI/2;jm.scale.set(1,.7,1);mesh(new THREE.SphereGeometry(.03,12,8),new THREE.MeshBasicMaterial({color:0x3a0e16}),jaw,0,.006,.07,false).scale.set(1,.35,1.5);
    const tl=new THREE.Group();tl.position.set(0,.08,-.25);b.add(tl);const ta=mesh(new THREE.TorusGeometry(.09,.034,10,22,Math.PI*1.15),gr,tl,0,.08,0);ta.rotation.set(0,Math.PI/2,-.3);mesh(new THREE.SphereGeometry(.036,12,10),wh,tl,0,.17,.04);
    const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([sx,sz])=>{const g=new THREE.Group();g.position.set(sx*.075,-.03,sz*.16);b.add(g);mesh(new THREE.CapsuleGeometry(.038,.13,4,10),sz>0?wh:gr,g,0,-.08,0);const lo=new THREE.Group();lo.position.y=-.17;g.add(lo);mesh(new THREE.CapsuleGeometry(.03,.12,4,8),wh,lo,0,-.07,0);mesh(new THREE.SphereGeometry(.04,12,8),wh,lo,0,-.16,.02).scale.set(1,.6,1.3);return{g,lo,f:sz>0}});
    return{r,b,hd,ears,tg,tl,legs,eyes,jaw,
      pose(t,o={}){const{run=0,walk=0,sit=0,wag=1,ear=0,tongue=0,lookX=0,lookY=0,bark=0}=o;jaw.rotation.x=.55*bark;b.rotation.set(0,0,0);b.position.y=.38;
        const ph=t*(run?15:9);legs.forEach((l,i)=>{const s=Math.sin(ph+(l.f?0:Math.PI)+(i%2)*(run?.5:Math.PI));l.g.rotation.x=(run*.75+walk*.4)*s;l.lo.rotation.x=Math.max(0,-(run*.7+walk*.35)*Math.cos(ph+(l.f?0:Math.PI)))});
        b.position.y+=run*.05*Math.abs(Math.sin(ph))+walk*.012*Math.abs(Math.sin(ph));b.rotation.x=run*.08*Math.sin(ph);
        if(sit){b.rotation.x=-.62*sit;b.position.y=.38-.07*sit;legs.forEach(l=>{if(l.f){l.g.rotation.x=.62*sit;l.lo.rotation.x=0}else{l.g.rotation.x=-.9*sit;l.lo.rotation.x=1.5*sit}})}
        tl.rotation.z=.5*wag*Math.sin(t*14);tl.rotation.x=-.2;ears.forEach((e,i)=>{e.rotation.x=-.5*cl(-ear);e.rotation.z=-(i?1:-1)*(.22+.3*cl(-ear))});
        hd.rotation.set(-lookY+.6*sit*0,lookX,0);hd.rotation.x+=.62*sit;tg.visible=tongue>0;tg.position.y=-.1-.02*tongue}}}
    // ---------- BISCUIT'S EYES (ep18): first-person rig for a camera at pup height (~.5 m). const P=makePOV(cam); S.add(cam); each frame P.anim(T,{run,dig,lick}).
    // Snout = tapered wedge (grey top, pale underside, black nose) that fills the bottom ~20 % of a fov 62-68 portrait frame; two paws that swing up into view
    // for running/digging; a tongue for licks. Hide it (P.g.visible=false) in third-person shots, and hide the third-person Biscuit in POV shots.
export function makePOV(cam){const g=new THREE.Group();cam.add(g);const wh=mat(0xf4f4f8,{rim:0xbfe4ff,k:.4,roughness:.8});
    const sh=[[.001,-.13],[.018,-.128],[.03,-.1],[.042,-.04],[.05,.03],[.052,.08]].map(a=>new THREE.Vector2(...a));const sn=new THREE.LatheGeometry(sh,28);sn.rotateX(-Math.PI/2);
    const top=mesh(sn,mat(0x5f6779,{rim:0x9fd0ff,k:.35,roughness:.8}),g,0,-.118,-.16,false);top.scale.set(1.05,.62,1);const und=mesh(sn.clone(),mat(0xb8bfcc,{rim:0x9fd0ff,k:.3}),g,0,-.128,-.163,false);und.scale.set(1.12,.5,.98);
    mesh(new THREE.SphereGeometry(.016,16,12),new THREE.MeshStandardMaterial({color:0x101014,roughness:.2}),g,0,-.106,-.292,false).scale.set(1.3,.85,1);
    const tongue=mesh(new THREE.CapsuleGeometry(.013,.04,4,10),mat(0xff7f98,{k:.2}),g,0,-.13,-.27,false);tongue.rotation.x=Math.PI/2;
    const pm=mat(0xc9d0dc,{rim:0x6fb8ff,k:.9,roughness:.8});const paws=[-1,1].map(d=>{const p=new THREE.Group();p.position.set(d*.07,-.12,-.06);g.add(p);mesh(new THREE.CapsuleGeometry(.021,.15,4,10),pm,p,0,-.1,0,false);mesh(new THREE.SphereGeometry(.03,14,10),pm,p,0,-.19,-.008,false).scale.set(1,.7,1.3);return p});
    return{g,tongue,paws,anim(T,{run=0,dig=0,lick=0}={}){g.position.set(0,.004*Math.sin(T*24),0);tongue.visible=lick>0||run>0;tongue.position.set(0,-.128,-.285-.06*lick*Math.max(0,Math.sin(T*16)));
      paws.forEach((p,i)=>{const s=Math.sin(T*(dig?15:14)+i*Math.PI);p.rotation.set(dig?1.35+.6*s:run?.9+.55*s:.2,0,0);p.visible=!!(dig||run)})}}}
