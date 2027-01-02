from sets11 import *
BT=7/12
SH={n:(a*7/12,b*7/12) for n,a,b in (('h1',0,3),('h2',3,5),('a1',5,9),('a2',9,15),('a3',15,20),('b1',20,24),('b2',24,29),('c1',29,34),('c2',34,38),('c3',38,44),('d1',44,50),('d2',50,53),('d3',53,56),('d4',56,59),('d5',59,64),('e1',64,69),('e2',69,73),('e3',73,76),('e4',76,80),('e5',80,85),('e6',85,89),('e7',89,92),('e8',92,97),('zq',97,104))}
def A(n): return SH[n][0]
def L(n): return SH[n][1]-SH[n][0]
def push(cam,q,a=1.0,x=0.,look=(0,0,3.3),d=12.6,foc=(0,-.4,3.3),up=.35): q=q if q<=1 else 1+(q-1)*.3; z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,look[2]+up),look,foc)
def roll(cam,a): cam.rotation_euler.rotate_axis('Z',a)
def jolt(T,t0,a=.14,w=52,dk=8): return a*math.exp(-max(0,T-t0)*dk)*math.sin((T-t0)*w)*(T>=t0)
def both(b,t,k,mit=True,**kw):
    "standing, screen-left hand up, the other one pinching its finger"
    d=dict(hip=(0,0,1.0),lh=(-.62,-1.10,1.72),rh=(-.16,-1.22,1.82),lhr=(0,0,.2),k=k); d.update(kw); b.pose(**d)
def txt(g): return [c for c in g.children if c.type=='FONT'][0]
def podium(): rbox('pod',(2.0,1.6,.42),clay('white','#f7f3ea'),None,(0,0,.16),bev=.1); rbox('po2',(2.3,1.9,.16),clay('sun','#ffd23c'),None,(0,0,.1),bev=.08)
def h1set():
    duo(); podium(); b=Benny(); L_=BigHand(-1,OR); R_=BigHand(1,BL,browc='#a8501a'); cam=camera(46,9); return b,L_,R_,cam
def h1pose(T,t,k,b,L_,R_,p0=.35):
    pf=[p0+.75*back((T-x)/.16) if T>x else p0 for x in(.25,.58,.92)]; m=sum(pf)/3; th=math.sin(t*15); j=.05*math.sin(k*2.6)
    b.root.location=(0,.1,.35); b.pose(hip=(j*.5,0,1.0),lh=(-1.30,-1.55,.95),rh=(1.25,-1.45,.95),mouth='scream',cheek=1.,eye=1.28,pup=.5,look=(-.75+.2*math.sin(t*6),-.45),brow=(-1,-1),browh=.24,hair=.28+.12*math.sin(t*19),head=(.02,.10+j,.10),k=k)
    L_.pose((-1.20+j,-2.3,1.12+.06*math.sin(t*9)),.72,(0,-.10+.06*th*.5,0),m*.85,pf=pf,bend=(-.18*m,0,.18*m),throb=th,th=.3,mouth='open',mo=(1.3,1.1+.2*th),eye=1.1,pup=.7,brow=-1.,browh=.08,look=(.2,.3)); R_.pose((1.22,-2.2,1.12),.68,(0,.10+.05*math.sin(t*4),0),0.,curl=(.08*math.sin(t*4),.05,.06*math.sin(t*4+1)),mouth='smile',eye=.95,lid=.30,brow=.1,browh=.06,look=(-.8,.05))
# ------------ hook
def h1():
    b,L_,R_,cam=h1set()
    def f(t,k):
        T=t-A('h1'); h1pose(T,t,k,b,L_,R_); camset(cam,(.3-.35*T,-13.2+1.0*T,4.0),(0,0,3.45),(0,-1.6,3)); roll(cam,.03*math.sin(T*5.4)+jolt(T,.25,.02)+jolt(T,.58,.02)+jolt(T,.92,.02))
    return f
def bigmit(col=BL,face=False):
    g=empty('bm'); M_=clay('mit'+col,col,bump=.8); ball('b1',(.88,.60,1.42),M_,g,(0,0,1.45),seg=48,lmp=.03); ball('b2',(.34,.38,.74),M_,g,(.98,-.1,1.10),seg=26).rotation_euler=(0,.6,0); ball('b3',(.86,.72,.36),clay('white','#f7f3ea'),g,(0,0,.05),seg=34,lmp=.06); return g,M_
def h2():
    duo(odo=False); L_=BigHand(-1,OR); g,_=bigmit(); S=Star('CRACK!',seed=3); K_=Shock(); cam=camera(46,7); Tube('ar',.62,clay('mit2','#1f4fb0'),g,n=2).update([(0,0,.0),(0,.3,-4)])
    def f(t,k):
        T=t-A('h2'); q=ease(T/.80); c=T-.84; s=1+1.15*q*(c<0)+.15*(c>=0); j=.05*math.sin(k*2.7)*q; tip=1.62+1.42*1.1*s
        L_.pose((-.15+j,-.6,.55),1.35,(0,-.10+.05*q,0),.12+.9*max(0,min(1,c*6)),st=(1,s,1),bend=(-.25*q,0,.25*q),th=.5*q,mouth='open',mo=(1.0+.4*q,.7+.6*q),eye=1.05+.25*q,pup=1-.45*q,brow=-1.,browh=.1+.1*q,look=(.1,.9))
        z=.55+1.35*tip; g.location=(.10+j+(1.6*max(0,c)),-1.1,z+2.35+5*max(0,c)); g.rotation_euler=(0,math.pi+.15*math.sin(T*9),0); g.scale=(.95,)*3
        S.update(c,(0,-2.6,4.1),2.4,.6,.1*math.sin(T*40)); K_.update(c,(0,-2.2,4.0),5.,.45); camset(cam,(-.5+.4*T,-13.6+1.1*T+jolt(T,.84,.3),4.3),(0,0,4.0+jolt(T,.84,.18)),(0,-1,3.6)); roll(cam,-.05+.06*q)
    return f
# ------------ one crack
def a1():
    duo(); O=Odo((0,2.2,6.45),5,.84); b=Benny(); m=mitten(b); S=Star(seed=2); K_=Shock(); cam=camera(46,7)
    def f(t,k):
        T=t-A('a1'); c=T-BT; u=T-1.30; w=ease(u/.25); O.update(ease((c)/.20) if c>0 else 0,1.*(0<c<.35),t); pu=ease(T/.5)*(c<0)
        if c<.75: both(b,t,k,hip=(0,0,1.0+.10*math.sin(math.pi*min(1,max(0,c/.3)))),lh=(-.72-.10*pu,-1.10,1.75),rh=(-.22+.16*pu,-1.22,1.84+.10*pu) if c<0 else (.35+.3*ease(c/.2),-1.1,1.9),mouth='grit' if c<0 else 'grin',cheek=1.05,eye=1+.2*(c>0),look=(-.5,-.5) if c<.15 else (0,0),brow=(-.3,-.3),browh=.06+.12*(c>0),hair=.55*math.exp(-max(0,c)*4)*(c>0),head=(.02,-.05,-.08*(c<0)))
        else: b.pose(hip=(0,0,1.0),lh=(-1.1,-.7,1.35),rh=(1.15,-.95,1.5+1.35*w+.10*math.sin(t*12)),rhr=(0,.25*math.sin(t*12),0),mouth='grin',cheek=1.1,look=(.75*w,.15),browh=.10,brow=(.1,.1),lid=(.12,.12),head=(0,.10*w,.12*w),k=k)
        S.update(c,(-1.15,-2.0,2.35),.95,.42); K_.update(c,(-.9,-1.9,2.3),2.6,.4); push(cam,T/L('a1'),1.1,.5,(0,0,4.0+jolt(T,BT,.10)),13.4,(0,-.8,3.2),.1)
    return f
def a2():
    cavern('#8a2848',(1,.90,.80),((1,.6,.25),(.5,.6,1))); J=Joint(3.35); cam=camera(46,6); p=plate('2X',(0,-1.7,5.15),1.7,'#ffd23c',1.0,0,'#d8352e')
    def f(t,k):
        T=t-A('a2'); g=kf(T,(0,.04),(.25,.04),(1.3,.50),(2.05,.54),(2.45,1.06),(3.5,1.10)); st=min(1,T/1.0)*(T<2.2); q=back((T-2.45)/.25) if T>2.45 else 0
        J.update(g,1.,t,dict(mouth='wavy' if T<.25 else 'open',mo=(1.0,.5+.7*min(1,g)),look=(.8,0),eye=1+.2*min(1,g),brow=-1.,browh=.06+.1*min(1,g)),dict(mouth='wavy' if T<.25 else 'open',mo=(1.,.5+.7*min(1,g)),look=(-.8,0),eye=1+.2*min(1,g),brow=-1.,browh=.06+.1*min(1,g)),shake=st,tilt=.03*math.sin(t*3))
        show(p,q>0); p.scale=(max(.001,.80*q),)*3; p.rotation_euler=(0,.06*math.sin(t*7),0); push(cam,T/L('a2'),.9,-.6,(0,0,3.85+jolt(T,2.45,.10)),14.0,(0,-.8,3.4)); roll(cam,.16-.05*T)
    return f
def a3():
    cavern('#35246e',(1,.88,.80),((1,.5,.8),(.4,.7,1))); J=Joint(3.35); B=Bub(); S1=Sparks(40,2); S2=Sparks(26,5,('#ffe45a','#ff8a3a')); S3=Sparks(26,7,('#6fe0ff','#ffffff')); K_=Shock(); gl=area((0,-3.4,3.4),(0,0,3.4),1.,0,(1,.85,.6)); cam=camera(46,6)
    def f(t,k):
        T=t-A('a3'); c=T-BT; r=.92*back(c/.28)+.04*math.sin(t*9) if c>0 else 0; g=1.05+.35*ease(c/.2)
        J.update(g,1.,t,dict(mouth='wavy' if c<0 else 'open',mo=(1.3,1.1),look=(.9,0),eye=1.1+.2*(c>0),brow=-1.,browh=.12),dict(mouth='wavy' if c<0 else 'open',mo=(1.3,1.1),look=(-.9,0),eye=1.1+.2*(c>0),brow=-1.,browh=.12),shake=.8*(c<0)+1.6*math.exp(-max(0,c)*4)*(c>0),puff=.5*(c>0))
        B.pose((0,-.9,3.35),r,hands=((-1.3,-.3,.75+.3*math.sin(t*11)),(1.3,-.3,.75+.3*math.sin(t*11+1))),rot=(0,.10*math.sin(t*5),0),mouth='open',mo=(1.4,1.1),eye=1.15,brow=.1,browh=.1)
        S1.update(c,(0,-1.2,3.35),4.2,1.0); S2.update(c-BT,(-1.1,-2.0,4.6),2.3,.9); S3.update(c-BT*2,(1.1,-2.0,2.3),2.3,.9); K_.update(c,(0,-1.6,3.35),5.,.5); gl.data.energy=900*math.exp(-max(0,c)*5)*(c>0)+260*math.exp(-max(0,c-BT)*5)*(c>BT)+260*math.exp(-max(0,c-2*BT)*5)*(c>2*BT)
        push(cam,T/L('a3'),.8,.5,(0,0,3.85+jolt(T,BT,.16)),14.0,(0,-.9,3.4)); roll(cam,-.20+.05*T)
    return f
# ------------ two cracks
def b1():
    duo(); O=Odo((0,2.2,6.45),5,.84); b=Benny(); m=mitten(b); P_=puff(7,'#e8e2d8',.16); cam=camera(46,7)
    def f(t,k):
        T=t-A('b1'); c=T-BT; O.update(1+ease(c/.2) if c>0 else 1,.5*(0<c<.3),t); tug=(T>1.35)*abs(math.sin((T-1.35)*math.pi/.29)); P_.update(c,(-.75,-1.7,2.2),.7,.4)
        if T<1.25: both(b,t,k,lh=(-.72-.12*ease(T/.5)*(c<0),-1.1,1.75),rh=(-.22+.18*ease(T/.5)*(c<0),-1.22,1.86),mouth='grit' if c<0 else 'small',cheek=1.05 if c<0 else 1.,look=(-.5,-.5),eye=1.+.2*(c>.1),pup=1-.15*(c>.1),brow=(-.4,-.4) if c<0 else (.5,-.9),browh=.05+.12*(c>.1),head=(.05,-.06,-.10+.22*ease((c-.15)/.2)))
        else: b.pose(hip=(.12*tug,0,.92),lean=-.10-.16*tug,twist=.14*tug,lf=(-.55,-.35,.2),rf=(.55,.1,.2),lh=(-.75-.15*tug,-1.1,1.68),rh=(-.05+.35*tug,-1.15,1.78+.1*tug),mouth='grit',cheek=1.06,eye=1.1,look=(-.5,-.4),lid=(.0,.35),brow=(.9,.9),browh=.0,hair=.3*tug,head=(-.1*tug,-.05,-.1),k=k)
        push(cam,T/L('b1'),1.6,-.5,(0,0,4.0),13.3,(0,-.8,3.2),.1)
    return f
def b2():
    cavern('#1f5a78',(1,.92,.80),((.3,1,.9),(1,.6,.4))); J=Joint(3.35); B=Bub(); cam=camera(46,6); p=plate('20:00',(0,-1.7,5.10),2.9,'#23243a',.78,0,'#5dff8a'); n=txt(p)
    def f(t,k):
        T=t-A('b2'); q=kf(T,(0,0),(.75,0),(2.65,1),e=lambda x:x); r=.95*(1-q)**.62; m=int(20*(1-q)*60); n.data.body='%02d:%02d'%(m//60,m%60) if q<1 else '00:00'
        ang=dict(mouth='wavy',lid=.38,brow=1.,browh=-.04,eye=1.)
        J.update(1.35-1.0*ease((T-1.6)/1.1),1.,t,{**ang,'look':(.8,.3*math.sin(t*2))},{**ang,'look':(-.8,.3*math.sin(t*2))},tilt=.03*math.sin(t*2))
        B.pose((.05*math.sin(t*2.2),-.95,3.35),max(.03,r) if q<1 else 0,shades=q<.62,hands=((-.75,.35,1.05),(.75,.35,1.05)) if q<.62 else ((-1.25,-.3,.6+.3*math.sin(t*17)),(1.25,-.3,.6-.3*math.sin(t*17))),rot=(0,-.16+.06*math.sin(t*3),0),mouth='smile' if q<.62 else 'open',mo=(1.2,1.1),eye=1.1 if q<.62 else 1.3,brow=.2 if q<.62 else -1.)
        push(cam,T/L('b2'),1.2,.5,(0,0,3.85),14.4,(0,-.9,3.4))
    return f
# ------------ five a day
def c1():
    library(); b=Benny(); m=mitten(b); p1=person('#8a5636','#1d1516','bun','#8a5ad0','#3a4a7a',glad=False); specs(p1); p2=person('#f2c09a','#d9a441','curls','#3fb7a5','#3a4a7a',glad=False); ST=[Star(seed=10+i,c1=('#ffd23c','#ff9a45')[i%2]) for i in range(5)]; cam=camera(46,7)
    bo=[inst(IB().se((0,0,0),(.52,.05,.36),c,.3,(.9,0,0),k=14).se((0,-.03,.03),(.47,.05,.32),'#fdfaf2',.3,(.9,0,0),k=14).done('bok%d'%i),(x,-1.45,1.95),(0,0,0),1.) for i,(x,c) in enumerate(((-1.75,'#e0524f'),(1.75,'#5a7fe8')))]
    def f(t,k):
        T=t-A('c1'); ts=[.30+.29*i for i in range(5)]; i=sum(T>=x for x in ts); u=min([T-x for x in ts if T>=x] or [9]); h=math.exp(-u*9); pos=((-1.75,5.05),(-.98,5.62),(0,5.86),(.98,5.62),(1.75,5.05))
        b.root.location=(0,-.25,.25); b.pose(hip=(0,0,1.15+.05*h),lh=(-.50,-1.25,1.95),rh=(.02+.22*h,-1.30,2.05+.06*h),mouth='grin',cheek=1.1,eye=1.05,look=(-.35,-.35) if T<1.7 else (.7*math.sin((T-1.7)*5),0),browh=.08+.06*h,hair=.35*h,head=(.0,.08*math.sin(T*11)*(T<1.7),.0),k=k)
        for j,p in enumerate((p1,p2)):
            sx=(-1,1)[j]; a=ease((T-.45-.2*j)/.2); p.root.location=(sx*1.95,.45,.15); p.pose(hip=(0,0,1.1+.08*h*(T>.5)),lh=(-.55,-1.0,1.6),rh=(.55,-1.0,1.6),mouth='small' if a<.5 else ('scream' if i<5 and T<1.6 else 'wavy'),cheek=1.,eye=1+.25*a,pup=1-.25*a,lid=(.45*(1-a),)*2,look=(-sx*.85*a,-.5*(1-a)),brow=(.9*a,.9*a),browh=.02,head=(.12*(1-a),0,-sx*.35*a),k=k+j)
        for s_,x,(px,pz) in zip(ST,ts,pos): s_.update(T-x,(px,-1.5,pz),.52,9)
        push(cam,T/L('c1'),1.2,.6,(0,0,4.05),13.9,(0,-.8,3.2))
    return f
HSK=('#f0a578','#8a5636','#f2c09a','#c98050','#68402a')
def hmesh(i,c):
    nm='hm11_%d%d'%(i,c)
    if nm in D.meshes: return D.meshes[nm]
    s=HSK[i]; b=IB().lathe([(0,-.9),(.34,-.9),(.30,.1),(.36,.12),(.36,.26),(0,.26)],('#e0524f','#ffd23c','#3fb7a5','#5a7fe8','#ff9a45','#8a5ad0','#f4f0e4')[c],k=18).se((0,0,.58),(.42,.22,.40),s,k=18)
    for x,l in((-.27,.25),(0,.30),(.27,.25)): b.se((x*1.06,-.02,.98+l*.5),(.135,.13,l),s,.9,k=12)
    return b.se((.48,-.04,.66),(.13,.12,.28),s,.9,(0,.6,0),k=12).done(nm)
def c2():
    M=clay; rbox('fl',(40,40,.3),M('c2f','#2f8f8a',scale=.6),None,(0,8,-1.0)); rbox('w',(40,.4,30),M('c2w','#37a79c',scale=.6),None,(0,9.5,8)); [rbox('ws',(.9,.14,30),M('c2s','#4cbcb0'),None,(-9+i*1.8,9.25,8),bev=.05,sub=1) for i in range(11)]
    H=[]; r=random.Random(6)
    for j in range(5):
        for i in range(7): o=inst(hmesh((i*3+j*2)%5,(i+j*3)%7),(0,0,0),(0,0,0),1.); H.append((o,(i-3)*.98,-2.6+j*1.5,.05+j*.72,i,j,r.uniform(0,6)))
    ST=[Star(seed=i,c1='#ffd23c') for i in range(7)]; world('#dff7f2',.5); area((-4,-9,11),(0,0,3),3,1250,(1,.92,.80)); area((5,-8,6),(0,0,3),3.5,450,(.8,.88,1)); rim((1,.8,.4),(.4,.7,1),500,7.5,7); cam=camera(46,11)
    def f(t,k):
        T=t-A('c2'); wv=T*6.2-1.
        for o,x,y,z,i,j,ph in H:
            u=(wv-i-.3*j); h=math.exp(-((u-.5)/.55)**2); o.location=(x,y,z+.55*h+.05*math.sin(t*5+ph)+.35*abs(math.sin((T-1.45)*math.pi/BT*1.0))*(T>1.45)); o.rotation_euler=(-.10,.10*math.sin(t*4+ph)+.3*h,0)
        for i,s_ in enumerate(ST): j=(i*2)%5; s_.update(T-(i+.3*j+1.5)/6.2,((i-3)*.98,-2.75+j*1.5,2.35+j*.72),.62,.34)
        camset(cam,(-.8+.7*T,-14.6+.5*T,5.6),(0,0,3.7),(0,-.5,2.5))
    return f
def c3():
    cavern('#5a2a7a',(1,.90,.82),((.3,.8,1),(1,.5,.5))); J=Joint(3.35); cam=camera(46,6); S=Sparks(16,3,('#8fdcff','#ffffff'))
    def f(t,k):
        T=t-A('c3'); c=T-.62; pd=1+1.75*(back(c/.35) if c>0 else 0); bn=abs(math.sin((T-.97)*math.pi/BT))*(T>.97)*(1.25 if T<2.1 else .25); wob=.25*math.exp(-max(0,c)*3)*math.sin(c*26)*(c>0); glad=T>1.15
        J.update(.12+.62*bn,max(.9,pd+wob-.55*(1-bn)*(T>.97)),t,dict(mouth='open' if glad and T<2.1 else ('smile' if glad else 'wavy'),lid=ease((T-2.05)/.25),mo=(1.4,.7+.5*bn),look=(.6 if not glad else .1,0),eye=1.1,brow=-.6 if not glad else .2,browh=.1),dict(mouth='open' if glad and T<2.1 else ('smile' if glad else 'wavy'),lid=ease((T-2.15)/.25),mo=(1.4,.7+.5*bn),look=(-.6 if not glad else -.1,0),eye=1.1,brow=-.6 if not glad else .2,browh=.1),tilt=.07*math.sin(t*5.4)*(T>.97)*(T<2.1)+.16*ease((T-2.05)/.3),puff=.35*(c>0)); S.update(c,(0,-1.4,3.35),3.0,.6)
        push(cam,T/L('c3'),.9,-.6,(0,0,3.85),16.0,(0,-.9,3.4))
    return f
# ------------ ten years
def d1():
    duo(); O=Odo((0,2.2,6.45),5,.84); b=Benny(); m=mitten(b); ms=tash(b,'#f0701a'); MN=Mane(b); ST=[Star(seed=i) for i in range(3)]; K_=Shock(r=.06); cam=camera(46,7); key=[o for o in C.scene.objects if o.type=='LIGHT'][0]; W_=C.scene.world.node_tree.nodes['Background']; P_=plate('YEAR 1',(1.95,1.0,2.70),2.1,'#fff6e4',.50,0,'#23243a'); n=txt(P_)
    def f(t,k):
        T=t-A('d1'); q=max(0,min(1,(T-.25)/1.95)); e=q*q*(3-2*q); v=5+(18250-5)*e; c=T-2.2; run=0<q<1; O.update(v if run else (5 if q<=0 else 18250),.6*run+1.2*(0<c<.25),t); g=ease((q-.25)/.75); tash_up(ms,g); MN.update(.75*g,k); day=.5+.5*math.cos(T*2*math.pi*4) if run else 1.; key.data.energy=380+520*day; W_.inputs[1].default_value=.20+.22*day; show(P_,False)
        sc=1+.10*g; b.root.scale=(sc,)*3; h=(k%2); 
        if c<.1: both(b,t,k,hip=(0,0,1.0+.05*h*run),lh=(-.72-.05*h,-1.1,1.75),rh=(-.22+.22*h*run,-1.22,1.84+.05*h),mouth='grit',cheek=1.05,eye=1.05,look=(-.4,-.3),brow=(.5,.5),browh=.02,hair=.25*h*run,head=(.0,.04*math.sin(k*2.),-.06))
        else: w=ease((c-.1)/.25); b.pose(hip=(0,0,1.0),lh=(-1.05,-.95,1.5+1.1*w),rh=(1.0,-.6,1.2),mouth='o',cheek=1.,eye=1.25,pup=.7,look=(.0,.9) if T<2.95 else (-.7,.1),brow=(-.8,-.8),browh=.2,head=(-.16*w,0,0),k=k)
        for i,s_ in enumerate(ST): u=(T-.25-i*.166)%.5; s_.update(u if run else 9,(-1.05+(-.5,.0,-.15)[i],-2.0,2.2+(.1,.65,-.45)[i]),.55,.30)
        K_.update(c,(0,1.0,6.45),5.,.5); push(cam,T/L('d1'),1.2,.5,(0,0,4.0+jolt(T,2.2,.14)),13.5,(0,-.8,3.2),.1)
    return f
def teen(): b=Benny(); ms=tash(b,'#f0701a'); tash_up(ms,1.); MN=Mane(b); MN.update(.75,0); return b,MN
def d2():
    kitchen(); b,MN=teen(); m=mitten(b); H_=BigHand(-1,'#1f63d6'); show(b.hand[0],False); cam=camera(46,7); S=Star(seed=5,c1='#ff9a45'); P_=puff(8,'#fff3e2',.2)
    def f(t,k):
        T=t-A('d2'); c=T-.42; q=back(c/.30) if c>0 else 0; w=.06*math.exp(-max(0,c)*4)*math.sin(c*40)*(c>0); MN.update(.75,k); H_.pose((-1.48,-1.55,1.62),.36+.17*q,(0,-.16+w*2,0),1.0*q,bend=(-.35*q,0,.35*q),throb=math.sin(t*16)*q,mouth='open' if c>0 else 'smile',mo=(1.2,1.1),eye=1.1,pup=.8,brow=-1.,browh=.08,look=(.3,.2))
        b.pose(hip=(0,0,1.0),lh=(-1.48,-1.45,1.46),rh=(.95,-.7,1.5+.5*ease(c/.2)),mouth='small' if c<0 else 'scream',cheek=1.,eye=1.05+.25*(c>0),pup=1-.4*(c>0),look=(-.75,-.1),brow=(-1,-1),browh=.08+.14*(c>0),hair=.5*(c>0),head=(0,-.05,-.30*ease(T/.2)),k=k); P_.update(c,(-1.45,-2.0,2.5),1.2,.5); S.update(-1,(0,0,0))
        camset(cam,(-.7+.25*T,-10.9+.35*T,3.9),(-.25,0,3.62+jolt(T,.42,.08)),(-.5,-1,3))
    return f
def d3():
    contest('ARM WRESTLING'); show([o for o in C.scene.objects if o.name.startswith('ban') and o.type=='EMPTY'][0],False); b,MN=teen(); g_=person('#f2c8a8','#dfe3ec','bun','#b03a9a','#3a4a7a'); specs(g_); T1=num('3',"#d8352e",.1); show(T1,False); cam=camera(46,7); S=Star('BAM!',seed=6,c1='#ffd23c'); K_=Shock(); H_=BigHand(-1,'#1f63d6'); show(b.hand[1],False)
    def f(t,k):
        T=t-A('d3'); c=T-.72; q=ease(c/.16); j=.05*math.sin(k*2.7)*(c<0); cl=Vector((.0+j,-1.75,2.35)).lerp(Vector((-.62,-1.85,1.95)),q); MN.update(.75,k)
        b.root.location=(-1.42,-.15,.05); g_.root.location=(1.42,-.15,.05)
        b.pose(hip=(0,0,1.05),twist=-.10-.28*q,lh=(-.75,-1.2,1.75),rh=(cl.x+1.30,cl.y+.1,cl.z-.1),mouth='grit' if c<0 else 'scream',cheek=1.06 if c<0 else 1.,eye=1.15+.15*q,pup=.7,look=(.7,-.2),brow=(1,1) if c<0 else (-1,-1),browh=.16*q,hair=.3+.4*q,head=(0,-.1*q+j,.15-.1*q),k=k)
        H_.pose((cl.x-.02,cl.y-.05,cl.z-.42),.30,(0,.35-1.25*q,0),.9,curl=(.9,.9,.9),mouth='wavy',eye=1.,brow=-1.)
        g_.pose(hip=(0,0,1.05),lh=(cl.x-1.42+.16,cl.y-.1,cl.z+.05),rh=(.55,-1.2,2.75+.06*math.sin(t*9)) if c<.0 else (.75,-1.0,3.0+.1*math.sin(t*12)),mouth='o' if c<0 else 'grin',lid=(.55,.55) if c<0 else (.0,.0),cheek=1.1,eye=1.,look=(.3,0) if c<0 else (0,0),brow=(-.2,-.2),browh=.08,head=(-.10*(c<0),0,-.05),k=k); S.update(c,(-.75,-2.9,1.95),.90,.50); K_.update(c,(-.7,-2.6,2.0),3.,.4); camset(cam,(.5-.3*T,-12.9+.5*T,4.15),(0,0,3.75+jolt(T,.72,.14)),(0,-1,3))
    return f
def rays(c1,c2,n=9):
    rbox('bk',(30,.6,30),clay('ry'+c1,c1,scale=.6,bump=.6),None,(0,5,4)); return [rbox('ry',(1.1,.2,22),clay('ry'+c2,c2,scale=.6,bump=.5),None,(0,4.6,3.2),bev=.05,sub=1,rot=(0,i*math.pi/n,0)) for i in range(n)]
def d4():
    R_=rays('#6a2fb8','#8346d8'); rbox('fl',(18,12,.3),clay('d4f','#3a1a6a',scale=.6),None,(0,-1,-.15)); p=person('#c98050','#3a2418','curls','#ffd23c','#2f6f8a',glad=False); world('#e8d8ff',.45); area((-4,-8,8),(0,0,3),2.6,850,(1,.92,.8)); area((5,-7,4),(0,0,3),3,320,(.8,.85,1)); rim((1,.5,.8),(.4,.9,1),600); cam=camera(46,7); SK4=[v for q,v in MATS.items() if q.startswith('p_skin_#c98050')][0]; F_=Tube('fg',.15,SK4,None,n=5,radii=[1.2,1,.8,1,1.1]); FB=ball('fgt',.17,SK4,None,seg=18); FK=[ball('fgk',.20,clay('knk','#f08a78',bump=.5),None,seg=18) for _ in(0,1)]; NL=ball('fgn',(.12,.05,.09),clay('nail','#ffd9c4'),None,seg=12); sw=[ball('sw',(.08,.06,.13),gloss('sweat','#9fdcff',.08),None,seg=10) for _ in range(10)]
    def f(t,k):
        T=t-A('d4'); q=ease(T/1.45); j=.05*math.sin(k*2.7)*(.3+q); 
        for i,r_ in enumerate(R_): r_.rotation_euler=(0,i*math.pi/9+T*.5,0)
        lh=Vector((-.95-.25*q+j,-1.25,1.62)); rh=Vector((.05+1.25*q+j,-1.25,1.72+.15*q)); p.pose(hip=(.05*j,0,.95-.12*q),lean=-.05-.12*q,twist=.10*q,lh=tuple(lh),rh=tuple(rh),lf=(-.75,-.5,.2),rf=(.7,.0,.2),mouth='grit',cheek=1.06,eye=1.1+.25*q,pup=1-.5*q,look=(-.1+.1*math.sin(k),-.5),brow=(1,1),browh=-.02,head=(-.05,j*1.4,.05),k=k); a=lh+Vector((.12,-.12,.22)); b_=rh+Vector((-.05,-.14,.16)); F_.radii=[1.2,1-.30*q,.9-.30*q,1-.25*q,1.1]; F_.update([a,a.lerp(b_,.3),a.lerp(b_,.55)+Vector((0,-.03,-.05)),a.lerp(b_,.8),b_]); FB.location=b_; NL.location=b_+Vector((.02,-.15,.03)); FK[0].location=a.lerp(b_,.12); FK[1].location=a.lerp(b_,.52)+Vector((0,-.03,-.04)); FK[1].scale=(1-.25*q,)*3
        for i,o in enumerate(sw): u=(t*1.9+i/10)%1; sx=(-1)**i; o.location=(sx*(1.0+1.3*u),-1.,3.5+1.3*u-2.4*u*u+.3*(i%3)); o.hide_render=q<.25
        camset(cam,(.4-.5*T,-11.9+1.3*T,3.9),(0,0,3.55),(0,-1,3)); roll(cam,.06*math.sin(T*3)+.3*j)
    return f
def d5():
    S=Strap(); world('#ffd8c8',.42); area((-4,-9,8.5),(0,0,3),2.6,1000,(1,.90,.78)); area((5,-7,3),(0,0,3),3,360,(.75,.85,1)); rim((1,.6,.3),(.5,.6,1),420,6,-1.2); K_=Shock('#fff3b0',.05); P_=puff(8,'#ffe0d0',.16); cam=camera(46,7); SP=Sparks(20,4,('#ff6a5a','#ffe45a'))
    def f(t,k):
        T=t-A('d5'); c=T-BT; pl=ease(T/.5); on=c>=0
        S.update(t,pl,c,mouth='wavy' if not on else 'open',mo=(1.3,1.25),eye=1.05+.3*on,pup=1-.35*on,brow=-1.,browh=.08+.12*on,look=(0,-.7) if T<1.4 else (-.7+.5*math.sin(t*5),-.1)); K_.update(c,(0,-2.,3.35),4.,.45); P_.update(c,(0,-1.4,3.3),1.5,.5); SP.update(c,(0,-1.5,3.35),2.6,.55)
        camset(cam,(-.5+.35*T,-13.6+.8*T,3.95),(.15,0,3.95+jolt(T,BT,.2)),(0,-.8,3.6)); roll(cam,.05-.05*T/3)
    return f
# ------------ 36,500
SKD='#e9b48c'
def boy(): return person(SKD,'#6a3f22','crop','#3fa9e8','#8a5a2a')
def man(): m=person(SKD,'#6a3f22','crop','#2f7a5a','#3a4a7a'); tash_up(tash(m,'#6a3f22'),1.); return m
def doc(): m=person(SKD,'#dfe3ec','bald','#f6f8fb','#3a4a7a'); specs(m); tash_up(tash(m,'#dfe3ec'),1.05); bow(m); return m
def e1():
    M=clay; rbox('w',(26,.4,24),M('e1w','#241a52',scale=.6,bump=.7),None,(0,4.6,8)); rbox('fl',(26,16,.3),M('e1f','#3a2a78',scale=.6),None,(0,-3,-.15)); O=Odo((0,1.6,6.05),5,.88); b=doc(); m=mitten(b); cam=camera(40,8); S=Star(seed=3); K_=Shock(r=.06); K2=Shock('#ffb04a',.06); SP=Sparks(44,8,('#ffe45a','#ff9a45','#ffffff')); world('#4a3aa8',.34); area((-3.6,-8,7),(0,0,3),2.2,620,(1,.88,.72)); area((4.5,-7,4),(0,0,3),3,230,(.7,.8,1)); rim((1,.6,.25),(.35,.55,1),900,6,2.6); area((0,-5,10),(0,1.5,6.8),2,520,(1,.92,.75))
    bl=[ball('bl',.17,gloss('blb%d'%(i%2),'#ffd76a',.3,1.),None,(x*.9,.9,z),seg=12,lmp=0) for i,(x,z) in enumerate([(-2.9+.83*j,7.32) for j in range(8)]+[(-2.9+.83*j,4.76) for j in range(8)])]
    def f(t,k):
        T=t-A('e1'); q=max(0,min(1,(T-.1)/1.35)); e=1-(1-q)**3; c=T-1.46; v=18250+18250*e; O.update(v if q<1 else 36500,.8*(q<1)+1.2*(0<c<.25),t)
        for i in(0,1): MATS['blb%d'%i].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5. if (k//(1 if q<1 else 3))%2==i else .3
        h=k%2
        if c<0: both(b,t,k,hip=(0,0,1.0+.05*h),lh=(-.72-.05*h,-1.1,1.75),rh=(-.22+.22*h,-1.22,1.84+.05*h),mouth='grit',cheek=1.04,eye=1.1,look=(-.3,-.2),brow=(.6,.6),browh=.04,head=(0,.05*math.sin(k*2),0)); S.update((T%.25),(-1.05,-2.0,2.3),.70,.22)
        else: w=ease(c/.25); b.happy(False); b.pose(hip=(0,0,1.0),lh=(-.45,-1.35,2.35),rh=(1.05,-.5,1.3),mouth='o',cheek=1.08,eye=1.,lid=(.3,.3),look=(-.25,-.3) if c<.9 else (0,0),brow=(.2,-.5),browh=.14,head=(.04,0,-.05),k=k); S.update(-1)
        SP.update(c,(0,-.2,6.0),4.5,1.0); K_.update(c,(0,.2,6.0),6.,.5); K2.update(c-.15,(0,.2,6.0),6.,.5); camset(cam,(.9-.5*T,-12.3+.5*T,2.3),(0,0,4.0+jolt(T,1.46,.16)),(0,-.6,3.2))
    return f
def e2():
    M=clay; rbox('w',(22,.4,20),M('e2w','#b8324a',scale=.6,bump=.6),None,(0,4.6,8)); [ball('wp',(.34,.06,.34),M('e2p','#d04a62'),None,(-6.3+i*1.4+.7*(j%2),4.36,.8+j*1.3),seg=14,lmp=0) for i in range(10) for j in range(8)]; rbox('fl',(22,14,.3),M('e2f','#7a2f3c',scale=.6),None,(0,-3,-.15)); b=boy(); W=[person(SKD,'#8a4a26','bun','#f0b02f','#5a3a8a'),person(SKD,'#c9762f','curls','#3fb7a5','#5a3a8a'),person(SKD,'#4a2f22','puffs','#8a5ad0','#5a3a8a')]; world('#ffd8d0',.36); area((-4,-9,7.5),(0,0,3),2.6,900,(1,.88,.72)); area((5,-7,4),(0,0,3),3,320,(.75,.82,1)); rim((1,.8,.4),(.6,.4,1),520,6.2,3.2); cam=camera(40,9)
    def f(t,k):
        T=t-A('e2'); q=ease(T/1.6)
        for i,w in enumerate(W):
            x=(0,-1.9,1.9)[i]; y=(1.5,.8,.9)[i]; s_=(1.42,1.25,1.25)[i]; a=math.sin(t*13+i*2); w.root.scale=(s_,)*3; w.root.location=(x*(1-.10*q),y-.7*q,(.55,.1,.1)[i]); w.happy(False); u=max(0,T-.1*i); hx=(.95,.85,-.85)[i]
            kw=dict(rh=(hx,-1.15,2.25+.28*a),rhr=(0,.3*a,0),lh=(-.85,-.4,1.2)) if i<2 else dict(lh=(hx,-1.15,2.25+.28*a),lhr=(0,.3*a,0),rh=(.85,-.4,1.2)); w.pose(hip=(0,0,1.0),lean=.10+.12*q,mouth='scream' if (k//3+i)%2 else 'o',cheek=1.,eye=1.12,pup=.85,brow=(1,1),browh=-.02,look=(-.0-x*.25,-.7),head=(.12+.10*q,.05*a,-x*.10),k=k+i,**kw)
        b.root.scale=(.80,)*3; b.root.location=(0,-2.9,.0); b.happy(False); b.pose(hip=(0,0,.98-.10*q),sq=1-.07*q,lh=(-.42,-1.05,1.75),rh=(.02,-1.1,1.85),mouth='wavy',cheek=1.,eye=1.15+.12*q,pup=.8,look=(.6*math.sin(t*6),.6),brow=(-1,-1),browh=.14,head=(.02,.03*math.sin(k*2),0),k=k)
        camset(cam,(-.3+.2*T,-13.9+.4*T,2.3),(0,0,3.85),(0,-1.6,2.8))
    return f
def e3():
    diner('#e59a2f','#efae4a','#eaf4ff'); P=[boy(),man(),doc()]; [mitten(p) for p in P]; ST=Star('CRACK!',seed=4); cam=camera(46,7); mg=inst({m.name:m for m in cup_meshes()}.get('cup',list(cup_meshes())[0]),(1.55,-1.75,1.64),(0,0,.5),1.) if 0 else None; L_=[o for o in C.scene.objects if o.type=='LIGHT']; e0=[o.data.energy for o in L_]
    inst(IB().lathe([(0,0),(.62,0),(.85,.14),(.80,.18),(.58,.07),(0,.07)],'#fdfaf2',k=36).se((0,0,.16),(.34,.30,.12),'#fff6e4',k=18).se((.03,-.02,.26),(.14,.14,.09),'#ffc02e',k=14).done('egg11'),(1.35,-1.55,1.70),(0,0,0),1.)
    def f(t,k):
        T=t-A('e3'); i=min(2,int(T/BT)); u=T-i*BT; c=u-.17; day=.25+.75*min(1,math.sin(math.pi*min(1,(u+.12)/.70)))
        for o,e in zip(L_,e0): o.data.energy=e*day
        for j,p in enumerate(P): show(p.root,j==i)
        p=P[i]; s_=(.84,1.0,1.0)[i]; p.root.scale=(s_,)*3; p.root.location=(0,-.25,.20+(1-s_)*1.0); pu=ease(u/.16)*(c<0); p.happy(False); p.pose(hip=(0,0,1.05+.06*math.exp(-max(0,c)*8)*(c>0)),lh=(-.72-.10*pu,-1.1,1.75),rh=(-.22+.16*pu,-1.22,1.84) if c<0 else (.25,-1.15,1.95),mouth='grit' if c<0 else 'grin',cheek=1.06,eye=1.05,look=(-.5,-.4) if c<0 else (0,0),browh=.05+.10*(c>0),head=(0,.0,-.06),k=k)
        ST.update(c,(-1.22,-2.3,3.05),.64,.42,.05*math.sin(k)); camset(cam,(-.3+.1*i+.1*u,-11.6+.35*i+.3*u,4.05),(0,0,3.75+jolt(c,0,.08)),(0,-1,3))
    return f
def e4():
    "the other hand, asleep for fifty years in its mitten"
    M=clay; rbox('w',(22,.4,20),M('e4w','#16306e',scale=.6,bump=.7),None,(0,3.8,8)); rbox('fl',(22,14,.3),M('e4f','#122450',scale=.6),None,(0,-3,-.15)); H_=BigHand(1,BL)
    rbox('pl',(3.8,1.6,1.1),M('pill','#cfe6ff',bump=.9),None,(0,.2,.55),bev=.5,seg=6,lmp=.07); wm=gloss('webm','#dfe6ff',.5,.35); web=empty('wb',None,(-2.55,-.6,5.55)); DD=[(math.cos(a),math.sin(a)) for a in [-.05-.30*i for i in range(6)]]
    for x,z in DD: Tube('w1',.018,wm,web,n=2).update([(0,0,0),(x*2.4,0,z*2.4)])
    for r_ in(.6,1.1,1.6,2.1): Tube('w2',.014,wm,web,n=11).update([(DD[j//2][0]*r_,0,DD[j//2][1]*r_) if j%2==0 else ((DD[j//2][0]+DD[j//2+1][0])*r_*.45,0,(DD[j//2][1]+DD[j//2+1][1])*r_*.45) for j in range(11)])
    sp=empty('spd'); ball('s1',.17,M('dk','#23243a'),sp,seg=16); [Tube('sl',.022,M('dk','#23243a'),sp,n=3).update([(0,0,0),(sx*.22,-.05,.12+.06*j),(sx*.34,-.05,-.10+.09*j)]) for sx in(-1,1) for j in range(3)]; [ball('se',.05,gloss('eyew','#fbfaf5',.18),sp,(x,-.14,.03),seg=10,lmp=0) for x in(-.06,.06)]; th=Tube('sth',.012,wm,None,n=2); Z=[num('Z','#fff6e4',.8) for _ in range(3)]; world('#3a55b8',.34); area((-3.6,-8,8),(0,0,3),2.2,520,(.85,.88,1)); area((4,-7,3),(0,0,3),3,230,(1,.75,.5)); rim((.35,.6,1),(.6,.4,1),800,6,2.6); cam=camera(46,7)
    def f(t,k):
        T=t-A('e4'); s=math.sin(T*2*math.pi/(2*BT)); q=ease((T-1.35)/.12)*(1-ease((T-1.95)/.12)); H_.pose((.0,-.7,1.25),1.18,(0,.10+.03*s,0),.0,st=(1-.02*s,1-.03*s,1-.02*s),curl=(.35+.05*s,.25+.05*s,.35+.05*s),bend=(-.06,0,.10),mouth='open',mo=(.7+.3*s,.55+.45*s),lid=1.-.55*q,brow=-.1,browh=.05,look=(-.6,0)); z=5.3-1.5*ease(T/1.2)+.08*s; sp.location=(1.95,-1.3,z); sp.rotation_euler=(0,.2*s,0); th.update([(1.95,-1.3,z),(1.95,-1.3,11)])
        for i,n in enumerate(Z): u=(T*.62+i/3)%1; n.location=(-1.25-.55*u-.2*math.sin(u*6),-1.6,4.0+2.2*u); n.scale=(.45+.7*u,)*3; n.rotation_euler=(math.pi/2,.3*math.sin(u*5),0); n.hide_render=u>.72 or u<.03
        push(cam,T/L('e4'),1.1,.5,(0,0,3.75),13.8,(0,-1,3))
    return f
def xroom():
    M=clay; rbox('w',(24,.4,22),M('xw','#171a3c',scale=.6,bump=.7),None,(0,4.0,8)); rbox('fl',(24,14,.3),M('xf','#10122c',scale=.6),None,(0,-3,-.15)); rbox('lb',(5.3,.5,5.2),M('xfr','#8a93ad',rough=.3),None,(0,3.3,4.15),bev=.16); P_=rbox('lp',(4.8,.3,4.7),gloss('xpan','#0f2f6e',.5,.6),None,(0,3.05,4.15),bev=.1,lmp=0); rbox('ld',(.12,.34,4.7),M('xfr','#8a93ad',rough=.3),None,(0,2.98,4.15),bev=.04); H=[XHand(-1),XHand(1)]
    for h,c in zip(H,(OR,BL)): rbox('tg',(1.6,.2,.26),gloss('tg'+c,c,.4,1.0),None,(-1.2 if c==OR else 1.2,2.85,6.72),bev=.08)
    return P_,H
def xlit(q,col='#0f2f6e',e=.6):
    for n,s in(('xpan',e),('xbone',1.15),('xsk',.36)): MATS[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=s*q
    p=MATS['xpan'].node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=srgb(col); p.inputs['Base Color'].default_value=srgb(col)
    for n in('xbone','xsk'): MATS[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=tuple(c*(.06+.94*q) for c in srgb('#d8f0ff' if n=='xbone' else '#2f6fb8')[:3])+(1,)
    for n in(OR,BL): MATS['tg'+n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.05+1.1*q
def e5():
    P_,H=xroom(); b=doc(); cam=camera(46,8); gl=area((0,1.2,4.2),(0,-4,2.5),3.,0,(.45,.75,1)); world('#20245a',.16); area((-3.2,-8,4.5),(0,0,1.8),1.6,330,(1,.86,.72)); rim((.35,.6,1),(.5,.45,1),330,5.5,2.4); m=mitten(b); q_=[plate('?',(x,2.6,4.3),1.0,'#ffd23c',.9,0,'#23243a') for x in()]
    def f(t,k):
        T=t-A('e5'); on=pick(T,(0,0),(.58,1.),(.66,.1),(.83,.9),(.91,.15),(1.17,1.)); xlit(on); gl.data.energy=420*on
        for h,x in zip(H,(-1.2,1.2)): h.pose((x,2.30,2.95),.95,(0,0,0),.0,t)
        b.root.location=(0,-1.3,-1.25); b.happy(False); u=max(0,T-1.17); b.pose(hip=(.03*math.sin(t*3),0,1.0),sq=.98+.01*math.sin(t*9),lh=(-.40,-1.15,2.0),rh=(.40,-1.15,2.0),mouth='grit',cheek=1.05,eye=1.15+.1*(on>.5),pup=.8,look=(.0,.9) if T<1.17 else (.75*math.sin(u*3.4),.9),brow=(-1,-1),browh=.16,head=(-.10,.03*math.sin(k*2.6),.10*math.sin(u*3.4)),k=k); push(cam,T/L('e5'),1.3,0,(0,0,4.0),14.6,(0,1.5,4))
    return f
def e6():
    P_,H=xroom(); b=doc(); m=mitten(b); show(m,False); gl=area((0,1.2,4.2),(0,-4,2.5),3.,420,(.5,1,.75)); world('#2a5a5a',.34); area((-3.6,-8,7.5),(0,0,3),2.4,620,(1,.92,.8)); area((4,-7,4),(0,0,3),3,260,(.8,.9,1)); rim((.35,1,.7),(.5,.7,1),560,5.5,2.4); cam=camera(46,8); TK=[tick_(),tick_()]; SP=[Sparks(26,3,('#8affb0','#ffe45a','#ffffff')),Sparks(26,6,('#8affb0','#ffe45a','#ffffff'))]; mg=empty('mg',b.hand[1]) 
    def f(t,k):
        T=t-A('e6'); ev=(.10,1.22); xlit(1.,'#0f6a4a' if T>.1 else '#0f2f6e',.75)
        for i,(h,x) in enumerate(zip(H,(-1.2,1.2))):
            c=T-ev[i]; bo=abs(math.sin(c*math.pi/BT))*(c>0); h.pose((x,2.30,2.95+.22*bo),.95,(0,.10*math.sin(c*5.4)*(c>0),0),1.*(c>0),t); tk=TK[i]; show(tk,c>0); e=back(c/.22) if c>0 else .001; tk.scale=(1.15*max(.001,e),)*3; tk.location=(x,1.6,2.75); tk.rotation_euler=(0,.05*math.sin(t*6),0); SP[i].update(c,(x,2.0,4.3),2.6,.8)
        a=abs(math.sin(T*math.pi/BT)); w=T>.35; b.root.location=(0,-1.3,-1.25+.28*a*(T>.35)); b.happy(T>1.3); b.pose(hip=(0,0,1.0),lh=(-1.35,-.5,2.0+1.0*w+.2*a),rh=(1.35,-.5,2.0+1.0*w+.2*a),mouth='scream' if T<1.3 else 'laugh',cheek=.95,eye=1.25,pup=.7,brow=(-.8,-.8),browh=.2,head=(-.06,.08*math.sin(t*8),0),k=k); push(cam,T/L('e6'),.8,0,(0,0,4.0+jolt(T,.1,.08)+jolt(T,1.22,.08)),14.3,(0,0,3.5))
    return f
def trophy(parent=None):
    g=empty('trp',parent); G_=clay('gold11','#e8b13a',rough=.18,bump=.35); rbox('t1',(1.3,.9,.5),clay('dk','#23243a'),g,(0,0,.25),bev=.1); rbox('t2',(.9,.08,.22),G_,g,(0,-.48,.25),bev=.03); Tube('t3',.26,G_,g,n=3,radii=[1.5,.8,1.3]).update([(0,0,.5),(0,0,.8),(0,0,1.15)]); ball('t4',(.52,.30,.50),G_,g,(0,0,1.55),seg=30)
    for x,l in((-.33,.62),(0,.72),(.33,.62)): Tube('t5',.155,G_,g,n=2).update([(x,0,1.8),(x*1.25,-.02,1.95+l)]); ball('t6',.155,G_,g,(x*1.25,-.02,1.95+l),seg=14)
    Tube('t7',.15,G_,g,n=3).update([(.35,0,1.4),(.66,-.05,1.6),(.74,-.08,1.95)]); ball('t8',.15,G_,g,(.74,-.08,1.95),seg=14); return g
def e7():
    stage11(); b=doc(); tr=trophy(); cf=Confetti(90,4,(-3.,3.,-2.8,1.5,8.6)); cam=camera(46,7); sp=area((0,-3.,10),(0,-.3,3),.7,620,(1,.95,.8)); SH_=ball('gs',(.10,.05,.10),gloss('glint','#ffffff',.1,6.),None,seg=8)
    def f(t,k):
        T=t-A('e7'); a=abs(math.sin(T*math.pi/BT)); up=ease(T/.3); b.root.location=(-.25,-.3,.18*a); b.happy(True); tr.location=(1.28,-1.25,2.02+.45*up+.18*a); tr.scale=(.86,)*3; tr.rotation_euler=(0,.10+.07*math.sin(t*6),.25*math.sin(t*3)); cf.update(T+.9,0.); SH_.hide_render=True
        b.pose(hip=(0,0,1.0),lh=(-1.15,-.6,2.2+.6*up+.1*a),rh=(1.28,-1.22,1.90+.45*up),mouth='laugh',cheek=.95,browh=.14,head=(-.04,.07*math.sin(t*6),0),k=k); camset(cam,(-.7+.5*T,-12.0+.8*T,3.3),(0.1,0,3.6),(0,-1,3))
    return f
def e8():
    M=clay; rbox('w',(22,.4,20),M('e8w','#2f8f6a',scale=.6,bump=.6),None,(0,3.6,8)); [rbox('ws',(.55,.14,20),M('e8s','#3aa67c'),None,(-7+i*1.4,3.38,8),bev=.05,sub=1) for i in range(11)]; rbox('fl',(22,14,.3),M('e8f','#8a4a2f',scale=.6),None,(0,-3,-.15)); rbox('mn',(3.3,1.3,.34),M('wood3','#8a4a26'),None,(1.45,2.3,2.05),bev=.1); rbox('mb',(2.7,1.1,2.2),M('wood2','#a8622f'),None,(1.45,2.4,.95),bev=.1); tr=trophy(); tr.location=(2.4,1.95,2.2); tr.scale=(.50,)*3; fr=frame_(2.35,2.55,(1.25,2.25,4.0),'#5a3a7a'); pm=plate('MUM',(0,-.95,-1.30),1.7,'#e8b13a',.46,0,'#5a2f1c'); pm.parent=fr; mu=person(SKD,'#8a4a26','bun','#f0b02f','#5a3a8a'); mu.root.parent=fr; mu.root.location=(0,-.45,-2.35); mu.root.scale=(.80,.55,.80)
    for o in mu.leg+mu.shortl+mu.arm: o.o.hide_render=True
    HD=[mu.pants,mu.hem]+[c for g in mu.hand+mu.shoe for c in g.children]
    for o in HD: o.hide_render=True
    b=doc(); world('#e8fff2',.42); area((-4,-8,8),(0,0,3),2.6,820,(1,.9,.76)); area((4.5,-7,5),(0,0,3),3,380,(.85,.9,1)); rim((1,.8,.4),(.4,.8,1),480,5.8,2.2); cam=camera(46,8); cf=Confetti(30,7,(-3.,3.,-2.8,1.5,8.6))
    def f(t,k):
        T=t-A('e8'); sh=T>.62; w=ease((T-.50)/.16); a=.10*math.sin(t*22)*sh; mad=T>1.35; b.root.location=(-1.05,-.5,0); b.root.rotation_euler=(0,0,.22*w); b.happy(False); b.pose(hip=(0,0,1.0+.05*abs(math.sin(t*9))*sh),lean=.05*w,lh=(-1.15,-.6,1.5+1.3*w+a),rh=(.65+.45*w,-.95,1.6+.95*w+a*.6),mouth='grin' if not sh else ('scream' if (k//2)%3 else 'laugh'),cheek=1. if sh else 1.08,eye=1.05+.1*w,look=(.75,.25) if T<2.3 else (0,0),brow=(.5,.5) if sh else (0,0),browh=.10,head=(-.05*w,.06*math.sin(t*9)*sh,.28*w*(T<2.3)),k=k)
        mu.happy(False); mu.pose(hip=(0,0,1.0),head=(0,0,-.10 if not mad else .30*ease((T-1.35)/.2)),mouth='smile' if not mad else 'wavy',cheek=1.,lid=(.25,.25) if not mad else (.45,.45),look=(-.6,-.2) if not mad else (.85*ease((T-1.55)/.3),.7),brow=(0,0) if not mad else (.7,.7),browh=.05,eye=1.05,k=k//3)
        for o in HD: o.hide_render=True
        for o in mu.leg+mu.shortl+mu.arm: o.o.hide_render=True
        fr.rotation_euler=(0,.05*math.sin((T-.7)*16)*math.exp(-max(0,T-.7)*2.2)*(T>.7),0); cf.update(T+1.6,0.); push(cam,T/L('e8'),1.0,-.4,(.10,0,3.6),12.3,(0,0,3.4))
    return f
def zq():
    b,L_,R_,cam=h1set(); S=Star('CRACK!',seed=3)
    def f(t,k):
        T=t-A('zq'); E=L('zq'); go=T-(E-.34); big=go>=0; show(L_.g,big); show(R_.g,big); show(b.hand[0],not big); show(b.hand[1],not big)
        if big: h1pose(0.,t,k,b,L_,R_); S.update(go if go<.16 else -1,(-1.3,-3.4,3.2),1.1,.5)
        else:
            S.update(-1); q=ease((T-1.5)/.7); tr=ease((T-2.6)/1.0); j=.035*math.sin(k*2.7)*tr; b.root.location=(0,.1,.35); w=ease(T/.3)
            b.pose(hip=(0,0,1.0),lh=(-1.12+.42*q-.06*tr+j,-.95,1.85-.10*q),rh=(1.12-1.32*q+.10*tr+j,-.95-.20*q,1.85-.02*q),lhr=(0,.25*math.sin(t*5)*(1-q),0),rhr=(0,-.25*math.sin(t*5)*(1-q),0),mouth='grin' if T<1.5 else ('small' if T<2.6 else 'grit'),cheek=1.08 if T<1.5 else 1.04,eye=1.05+.15*tr,pup=1-.2*tr,look=(0,0) if T<1.4 else ((-.45,-.5) if (T<2.3 or 2.9<T<3.3) else (.0,.0)),brow=(0,0) if T<1.5 else (.5,-.8),browh=.10,head=(0,.06*math.sin(t*3),-.05*q),k=k)
        z=0 if big else ease((T-1.4)/2.0); camset(cam,(.3*(1-z),-13.2+2.3*z,4.0-.2*z),(0,0,3.45+.10*z),(0,-.9 if not big else -1.6,3))
    return f
