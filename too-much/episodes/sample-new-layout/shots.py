from sets6 import *
SH={'h1':(0/12,33/12),'h2':(33/12,50/12),'h3':(50/12,66/12),'h4':(66/12,88/12),'a1':(88/12,126/12),'a2':(126/12,192/12),'a3':(192/12,242/12),'a4':(242/12,308/12),'a5':(308/12,352/12),'a6':(352/12,396/12),'a7':(396/12,451/12),'a8':(451/12,539/12),'a9':(539/12,594/12),'a10':(594/12,632/12),'a11':(632/12,720/12),'a12':(720/12,770/12),'a13':(770/12,808/12),'a14':(808/12,869/12),'a15':(869/12,891/12),'b1':(891/12,940/12),'a16':(940/12,968/12),'a17':(968/12,1006/12),'a18':(1006/12,1056/12),'a19':(1056/12,1128/12),'a20':(1128/12,1166/12),'a21':(1166/12,1216/12),'a22':(1216/12,1282/12),'a23':(1282/12,1386/12),'a24':(1386/12,1446/12)}
OSH={n:(round(a*5.5)/12,round(b*5.5)/12) for n,a,b in zip(['h1','h2','h3','h4','a1','a2','a3','a4','a5','a6','a7','a8','a9','a10','a11','a12','a13','a14','a15','a16','a17','a18','a19','a20','a21','a22','a23','a24'],[0,4,6,8,12,16,20,24,30,34,38,43,47,50,55,58,64,68,72,78,80,83,86,93,97,101,108,116],[4,6,8,12,16,20,24,30,34,38,43,47,50,55,58,64,68,72,78,80,83,86,93,97,101,108,116,125])}
SAFE=lambda q:q if q<=1 else 1+(q-1)*.3
import sets5; sets5.BT=5.5/12; BT=5.5/12
def beat(t,p=5.): return math.exp(-p*((t/BT)%1))
sets5.beat=beat
def flap(k,a=1.,i=0): return a*math.sin(k*2.2+i*1.7)
CAM0=((0,-13.6,3.35),(0,0,2.95))
def push(cam,q,a=1.0,x=0.,look=(0,0,2.95),d=13.6,foc=(0,-.4,3)): q=SAFE(q); z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,3.35+(look[2]-2.95)),look,foc)
HX=((-1.95,.4,.08,.92),(0,-1.1,0,1.08),(1.95,.5,-.06,.92)); HC=('#ff9f6b','#ffd166','#ff8fae')
def loudpose(b,t,k,g=1.,**kw):
    d=dict(lean=-.05*g,lh=(-.95,-1.02,1.86),rh=(.95,-1.02,1.86),mouth='scream',cheek=1.55+.2*flap(k,g,1),eye=1.14,pup=.6,look=(0,0),brow=(-1,-1),browh=.18,hair=1.0*g+.15*beat(t),head=(-.06+.03*flap(k),.10*flap(k,g,2),.04*flap(k,g)),sq=1+.03*flap(k,g),k=k); d.update(kw); SIT(b,**d)
W1K=[(x,3.7,z) for x,_,z in wall(21,34,.5,(0,0,.25))]
def h1():
    studio(); b=Benny(); W=Woofer(2.3,(0,2.7,4.6),(math.pi/2,0,0)); sp=Speakers(W1K,.47,alt=lambda i:(i%21+i//21)%2); R=Rings(4,r=.05); r=random.Random(3); IT=[inst(IBB,(0,0,0),(0,0,0),1.) for IBB in [crewcup(c).data for c in('#ff7fb0','#ffd23c','#5ddb6a','#ff7fb0','#ffd23c')]]; cam=camera(46,6)
    def f(t,k):
        T=t; p=beat(t,5); W.update(p*1.4); sp.update(9,0,0,t=t,amp=.09); R.update(t,3.4,.3,2.6,1.2,2.6,at=(0,2.4,4.6),rot=(math.pi/2,0,0)); b.root.location=(.05*flap(k),.0,.10*p); loudpose(b,t,k)
        for i,o in enumerate(IT): u=((t*.9+i*.2)%1); a=(-1)**i; o.location=(a*(1.1+1.5*u),-1.6-3.0*u,1.9+2.6*u-1.2*u*u); o.rotation_euler=(u*9+i,u*7,u*5)
        j=.07*p; camset(cam,(j*math.sin(k*9),-13.4+.9*SAFE(T/1.83),3.35+j*math.cos(k*7)),(0,0,3.05),(0,-.6,3))
    return f
def h2():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bits=[ball('bt',.08,gloss('thr','#ffe04a',.4,1.6),None,seg=8,lmp=0) for _ in range(18)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['h2'][0]; p=beat(t,4)
        for i,c in enumerate(C_): x,y,rz,sc=HX[i]; c.pose((x,y,0),(0,.05*flap(k,1,i),rz),1-.07*p,.55*math.sin(k*1.3+i*.5),min(1,.15+T*1.3),0,sc,look=(0,.75),eye=1.18,pup=.7,brow=-1,browh=.14,mouth='open',mo=(.9,.9))
        for i,o in enumerate(bits): u=T-.05*i+.3; a=i*2.4; o.hide_render=not 0<u<.6; o.location=(HX[i%3][0]+math.cos(a)*(.4+1.5*u),-1.2-.5*u,3.8+(i%4)*.12+2.6*u-6*u*u)
        camset(cam,(.05*flap(k),-11.4+SAFE(T)*.8,3.9),(0,0,2.75),(0,-1,3.4))
    return f
def lungset():
    studio(False,False); g=xray(True); rbox('step',(2.6,1.0,1.1),clay('kbx','#2a2440'),None,(0,.3,.55)); b=Benny(); L=[Lung(sx) for sx in(-1,1)]; sp=Speakers([(x_,-.2,z_) for x_ in(-2.62,2.62) for z_ in(.72,2.12,3.52)],1.36); pf=puff(12,'#d8ecff',.22,5); hl=ball('hole',(.09,.05,.09),clay('mouthin','#5a1018',var=0,bump=.1),None,seg=14); return g,b,L,sp,pf,hl
def lungs(S_,T,t,k,g_,lk):
    g,b,L,sp,pf,hl=S_; n=flap(k); p=beat(t,4); q=ease(lk/1.0); jx=.11*n*g_; sp.update(9,0,0,t=t,amp=.14*g_+.02); g.location=(0,-1.25,1.95+.07*flap(k,1,3)*g_); b.root.location=(jx,.1,1.12)
    b.pose(hip=(0,0,1.0),lh=(-1.22,-1.35,2.28+.04*n*g_),rh=(1.22,-1.35,2.28-.04*n*g_),mouth='grit' if lk<0 else 'o',cheek=1.,eye=1.08+.12*(lk>0),pup=1-.3*(lk>0),look=(0,-.7),brow=(-1,-1),browh=.12,hair=.2+.3*p*g_+.4*(lk>0),head=(.10,.06*n*g_,0),k=k)
    L[0].pose((-.64+jx,-1.62,1.86),(1.02+.16*n*g_)*.88,1+.12*flap(k,1,2)*g_,(0,.05*n*g_,0),look=(0,0) if lk<.2 else (.9,0),eye=1.05+.15*(lk>0),mouth='wavy' if lk<0 else 'open',mo=(.6,.6),brow=-.7,browh=.08); w=(0<lk<1.2)
    L[1].pose((.64+jx+(.10*math.sin(k*2.6)*w),-1.62,1.86-.26*q),(1.02-.16*n*g_-.52*q)*.88,1-.12*q,(0,.10*math.sin(k*1.9)*w-.1*q,0),look=(0,.6),eye=1.05+.2*(0<lk<.8),lid=.06+.5*q,mouth='wavy' if lk<0 else ('open' if q<.9 else 'sad'),mo=(.5,.8),brow=-1,browh=.10)
    hl.hide_render=lk<0; hl.location=(.90-.16*q,-2.06,2.30-.37*q)
    for i,(o,a,h,v) in enumerate(pf.o): u=(max(0,lk)*1.7+i/12)%1; o.hide_render=lk<0; o.location=(.95+1.3*u,-2.15-.5*u,2.35+1.2*u+.35*h*u); o.scale=(.3+1.1*u*(1-u)*2,)*3
def h3():
    S_=lungset(); cam=camera(46,4.5)
    def f(t,k): T=t-OSH['h3'][0]; lungs(S_,T,t,k,1.,T-.12); camset(cam,(.05*flap(k),-12.8+SAFE(T)*.8,3.5),(0,0,3.05),(0,-1.6,2.8))
    return f
PL=[(sx*2.2,1.9,.95+1.5*k) for k in range(5) for sx in(-1,1)]
def h4():
    studio(); b=Benny(); cp=crewcup(); cp.location=(-1.1,-1.5,1.62); cam=camera(46,3.4); r=random.Random(2); D_=[ball('dst',r.uniform(.03,.07),clay('white','#f7f3ea'),None,(r.uniform(-1.9,1.9),r.uniform(-1.9,-.9),1.66),seg=8) for _ in range(22)]; z0=[o.location.z for o in D_]
    def f(t,k):
        T=t-OSH['h4'][0]; g=T/1.8333; j=g**2; b.root.location=(.03*flap(k)*j,0,0); cp.location=(-1.1+.02*flap(k)*j,-1.5,1.62+.05*abs(flap(k,1,1))*j); cp.rotation_euler=(.05*flap(k,j),.05*flap(k,j,1),0)
        for i,o in enumerate(D_): o.location.z=z0[i]+.25*j*abs(math.sin(k*1.3+i)); 
        SIT(b,lh=(-.95,-1.0,1.84),rh=(.95,-1.0,1.84),mouth='small' if T<.9 else 'wavy',look=kf(T,(0,(-.8,0)),(.5,(-.8,0)),(.65,(.8,0)),(1.1,(.8,0)),(1.25,(0,.7))),eye=1.05+.14*g,pup=1-.35*g,brow=(-.8,-.8),browh=.05+.1*g,hair=.05+.75*j,head=(0,.03*flap(k)*j,0),k=k)
        camset(cam,(.03*flap(k)*j,-12.6+3.6*ease(g),3.4),(0,0,3.05),(0,-.6,3))
    return f
# --- the steps
def step1(b,t,k,n,**kw):
    n1=math.sin(math.pi*t/BT); d=dict(hip=(.05*n1*n,.15,1.12-.05*abs(n1)*n),head=(.08*abs(n1)*n,.10*n1*n,0),mouth='grin',look=(0,0),brow=(.25,.25),browh=.06,hair=.06*beat(t),k=k); d.update(kw); SIT(b,**d)
def a1():
    studio(); b=Benny(); K=Knob(); sp=Speakers([(-1.35,-1.35,2.24)],1.2,.12); R=Rings(3,r=.045); cam=camera(46,5)
    def f(t,k):
        T=t-OSH['a1'][0]; K.update(.02+.05*ease((T-.25)/.3)); sp.update(T+.3,0,0,2.5,t=t,amp=.08); R.update(t,2.0,.1,1.2,.25,.55,at=(-1.32,-1.95,2.12),rot=(math.pi/2,0,.12),show_=T>.45)
        step1(b,t,k,ease((T-.4)/.3),rh=Knob.HAND,lh=(-.35,-1.1,1.84),look=kf(T,(0,(.6,-.6)),(.35,(.6,-.6)),(.55,(0,0))))
        push(cam,T/1.83,1.4,0,(0,0,2.9),13.0)
    return f
def a2():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bg=[HairCell(4+i,HC[i%3]) for i in range(4)]; R=Rings(4,r=.018); cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['a2'][0]; n=math.sin(math.pi*t/BT); p=beat(t,4); R.update(t,2.,-3,18,4.3,4.3,at=(0,3,4.4),rot=(-math.pi/2,0,0))
        for i,c in enumerate(C_): x,y,rz,sc=HX[i]; c.pose((x+.10*n,y,.16*abs(n)),(0,.10*n,rz),1-.06*p,.26*n,0,0,sc,look=(.3*n,0),eye=1.03,brow=.3,browh=.06,mouth='smile',lid=.06 if (k//6+i)%5 else 1.)
        for i,c in enumerate(bg): c.pose((-3.2+i*2.1,4.6+(i%2)*.7,-.2+.15*abs(n)),(0,.08*n,0),1-.05*p,.26*n,0,0,.8,mouth='smile')
        push(cam,T/1.83,1.4,.4,(0,0,2.75),12.6,(0,-1,3.2))
    return f
def timeshot(name,A_,B_,bad=False):
    def g():
        studio(); b=Benny(); K=Knob(); tg=tag(A_,B_,col='#1f9a4c' if not bad else '#d8352e'); cam=camera(46,5)
        def f(t,k):
            T=t-OSH[name][0]; e=back(T/.25) if T>0 else .001; tg.scale=(max(.01,e),)*3; tg.rotation_euler=(0,.03*math.sin(T*6)*math.exp(-T*2),0); K.update(.07)
            step1(b,t,k,1.,rh=Knob.HAND,lh=(-.62,-.95,1.95),look=kf(T,(0,(-.8,-.6)),(.7,(-.8,-.6)),(.9,(0,0))))
            push(cam,T/1.83,1.2,0,(0,0,2.85),12.8)
        return f
    return g
a3=timeshot('a3','40','HOURS')
W10=[(x,2.6,z) for x,_,z in wall(10,10,.62,(0,0,.34))]
def a4():
    studio(); b=Benny(); K=Knob(); sp=Speakers(W10,.585,alt=lambda i:(i%10+i//10)%2); tg=tag('20','MIN'); cam=camera(46,7); od=[(i//10)*10+((i*7)%10) for i in range(100)]
    def f(t,k):
        T=t-OSH['a4'][0]; go=ease((T-.75)/.3); K.update(.07+.18*ease((T-.0)/.35)); sp.update(T,-.02,.0085,6.5,t=t,amp=.06,order=od,fall=.26); e=back((T-3.99)/.25) if T>3.99 else 0; tg.scale=(max(.001,e),)*3
        SIT(b,rh=Knob.HAND if T<1.2 else (.95,-1.0,1.85),lh=(-.95,-.95,1.85),mouth=pick(T,(0,'smile'),(.45,'o'),(1.5,'wavy'),(3.99,'grit')),look=kf(T,(0,(.6,-.6)),(.3,(.6,-.6)),(.5,(0,.8)),(1.2,(0,.8)),(1.45,(0,0)),(3.99,(0,0)),(4.19,(-.8,-.6)),(5.09,(-.8,-.6)),(5.29,(0,0))),eye=1+.1*go,pup=1-.2*go,brow=(-.5*go,-.5*go),browh=.08,hair=.1+(.2+.25*beat(t))*go,head=(kf(T,(.3,0.),(.5,-.12),(1.2,-.12),(1.45,0.)),0,0),k=k,sq=1-.03*beat(t)*go)
        push(cam,T/2.75,1.5,.3,(0,0,2.95),13.8)
    return f
def a5():
    studio(False,False); o=Balance(); R=Rings(3,r=.03); cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['a5'][0]; w=math.sin(T*3.6); o.update((.1*w,0,2.75),.26*w*ease(T/.6),t,look=(.6*w,-.2),eye=1.08,pup=.85,brow=-.7,browh=.1,mouth='wavy' if T>.5 else 'smile'); R.update(t,2.2,2.5,-6,3.4,3.4,at=(0,0,2.9),rot=(math.pi/2,0,0),show_=False)
        push(cam,T/1.83,1.4,-.4,(0,0,2.85),12.2,(0,-1,2.6))
    return f
def a6():
    studio(); b=Benny(); sp=Speakers(W10,.585,alt=lambda i:(i%10+i//10)%2); K=Knob(); cp=crewcup(); cam=camera(46,6)
    def f(t,k):
        T=t-OSH['a6'][0]; sp.update(9,0,0,t=t,amp=.06); a=ease(T/.4); w=math.sin(T*3.6)*a; w2=math.cos(T*3.6)*a; K.update(.25); cp.location=(-.4+1.0*w,-1.6,1.62); cp.rotation_euler=(0,.12*w,0)
        SIT(b,twist=.16*w,hip=(.16*w,.15,1.12),lh=(-1.25,-.98,1.86),rh=(.85,-.98,1.86),mouth='wavy',look=(.8*w2,-.35*w),eye=1.1,pup=.8,lid=(.18,.18),head=(.05,.26*w,.1*w2),brow=(-1,-1),browh=.10,hair=.25+.1*beat(t),cheek=1.05,k=k)
        push(cam,T/1.83,1.0,0,(0,0,2.9),13.6); cam.rotation_euler.rotate_axis('Z',.24*w)
    return f
def a7():
    studio(); b=Benny(); K=Knob(); sp=Speakers(W1K,.47,alt=lambda i:(i%21+i//21)%2); tg=tag('2.5','MIN'); cam=camera(46,8); od=[i//21 for i in range(len(W1K))]
    def f(t,k):
        T=t-OSH['a7'][0]; go=ease((T-.4)/.3); K.update(.25+.17*ease(T/.35)); sp.update(T,-.15,.017,-9.,t=t,amp=.07,order=od,fall=.34); e=back((T-2.79)/.25) if T>2.79 else 0; tg.scale=(max(.001,e),)*3
        loudpose(b,t,k,.75*go,rh=Knob.HAND if T<.55 else (.95,-1.02,1.86),mouth='o' if T<.4 else 'scream',cheek=1.,hair=.1+.55*go+.3*beat(t)*go)
        push(cam,T/2.29,1.4,-.3,(0,0,3.0),14.4)
    return f
def a8():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bg=[HairCell(4+i,HC[i%3]) for i in range(4)]; R=Rings(4,r=.022); bits=[ball('bt',.07,gloss('thr','#ffe04a',.4,1.6),None,seg=8,lmp=0) for _ in range(18)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['a8'][0]; p=beat(t,4); g=ease(T/.4); R.update(t,2.6,-3,18,4.3,4.3,at=(0,3,4.4),rot=(-math.pi/2,0,0))
        for i,c in enumerate(C_):
            x,y,rz,sc=HX[i]; sn=.001+max(0,min(1,(T-.75-.10*abs(i-1))/.7)); c.pose((x,y,0),(0,.05*flap(k,g,i),rz),1-.05*p,(.25+.3*g)*math.sin(math.pi*t/BT+i*.5),sn,0,sc,look=(0,.75),eye=1.16,pup=.7,brow=-.9,browh=.12,mouth='wavy' if T<.8 else 'open',mo=(.8,.75))
        for i,c in enumerate(bg): c.pose((-3.2+i*2.1,4.6+(i%2)*.7,-.2),(0,0,0),1-.05*p,.3*math.sin(math.pi*t/BT+i),max(0,min(1,T-.7)),0,.8,mouth='wavy',eye=1.1)
        for i,o in enumerate(bits): u=T-.8-.04*i; a=i*2.4; o.hide_render=not 0<u<.6; o.location=(HX[i%3][0]+math.cos(a)*(.4+1.3*u),-1.2-.5*u,3.75+(i%4)*.12+2.4*u-6*u*u)
        push(cam,T/1.83,1.8,.4,(0,0,2.95),12.0,(0,-1,3.6))
    return f
def a9():
    studio(); b=Benny(); K=Knob(); sp=Speakers(W1K,.47,alt=lambda i:(i%21+i//21)%2); wl=[ball('cot',(.36,.36,.36),clay('cotn','#fff6ea',bump=1.),b.head,(sx*1.24,-.08,-.03),seg=24,lmp=.16) for sx in(-1,1)]; cam=camera(46,3)
    def f(t,k):
        T=t-OSH['a9'][0]; sp.update(9,0,0,t=t,amp=.07); K.update(.42); e=back((T+.05)/.25)
        for o in wl: o.scale=(max(.01,e),)*3
        SIT(b,lh=(-1.38,-.45,2.42),rh=(1.38,-.45,2.42),mouth=pick(T,(0,'small'),(.7,'wavy')),look=kf(T,(0,(-.8,0)),(.45,(-.8,0)),(.65,(.8,0))),lid=(.35,.05),head=(0,.12*math.sin(T*3.4),.08*math.sin(T*3)),brow=(-.6,.5),browh=.08,hair=.3,k=k)
        push(cam,T/1.4,1.0,0,(0,0,3.15),11.4)
    return f
def a10():
    studio(far=True); b=Benny(); K=Knob(); pos=[]
    for j in range(36):
        y=-3.6+j*1.12; m=int(5+j*1.15)
        for i in range(-m,m+1):
            x=i*1.05+(j%2)*.5
            if abs(x)<2.9 and y<2.1: continue
            pos.append((x,y,.46+max(0,(y-8)*.13)))
    sp=Speakers(pos,.92,alt=lambda i:i%2); rk=[int((p[1]+3.6)*2.2) for p in pos]; cam=camera(42,9)
    def f(t,k):
        T=t-OSH['a10'][0]; sp.update(T,-.35,.014,-1.5,t=t,amp=.07,order=rk,fall=.25); K.update(.42+.2*ease(T/.35)); p=beat(t); loudpose(b,t,k,1.,rh=Knob.HAND if T<.5 else (.98,-.35,2.6),lh=(-.98,-.35,2.6),cheek=1.,hair=.6+.4*p,look=(.6*math.sin(T*5),0) if T>.5 else (.6,-.6))
        z=ease(T/2.2); camset(cam,(0,-12.6-4.0*z,4.6+3.4*z),(0,1.2,2.9),(0,-1,2.8))
    return f
def a11():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bg=[HairCell(4+i,HC[i%3]) for i in range(4)]; cam=camera(46,4.5); F_=[[ball('ftl',(.06,.06,.36),clay('hhair','#fff0c9'),None,seg=10) for _ in range(3)] for i in range(3)]
    def f(t,k):
        T=t-OSH['a11'][0]+.35; tint(tuple('hcell'+HC[i]+str(i) for i in range(3)),'#8d93ab',.92*ease((T-.3)/1.0)); tint(tuple('hcell'+HC[i%3]+str(4+i) for i in range(4)),'#7f86a0',.92*ease((T-.1)/.9))
        for i,c in enumerate(C_):
            x,y,rz,sc=HX[i]; w=ease((T-.35-.22*(i if i<2 else 2))/.6); sg=(-1,0,1)[i]; c.pose((x,y,-.35*w*sc),(.12*w,(.16*sg+(.10 if i==1 else 0))*w,rz),1-.20*w,.10*math.sin(t*2.4+i)*(1-w),1,w,sc,look=(0,-.5*w),lid=.06+.94*ease((w-.55)/.4),eye=1.05,brow=-1,browh=.1,mouth='open' if w<.35 else 'sad',mo=(.6,.5))
            for j,o in enumerate(F_[i]): u=T-.75-.2*i-.15*j; o.hide_render=u<0; o.location=(x+(j-1)*.55+.22*math.sin(u*3+j),y-.9,max(.35,4.0*sc-2.2*u)); o.rotation_euler=(.4,1.2+.5*math.sin(u*3+j),j)
        for i,c in enumerate(bg): w=ease((T-.1-.1*i)/.6); c.pose((-3.2+i*2.1,4.6+(i%2)*.7,-.2-.4*w),(0,.2*w*(-1)**i,0),1-.2*w,0,1,w,.8,mouth='sad',lid=w)
        push(cam,(T-.35)/1.4,.8,0,(0,0,2.7),12.2,(0,-1,2.6))
    return f
def a12():
    studio(); c=Chicken(); b=Benny(); K=Knob(); sp=Speakers(W1K,.47,alt=lambda i:(i%21+i//21)%2); cam=camera(46,5); wm=clay('chw','#fff4e2',bump=.8)
    def f(t,k):
        T=t-OSH['a12'][0]; sp.update(9,0,0,t=t,amp=.08); K.update(.62); n=math.sin(math.pi*t/BT); p=beat(t,3.5); c.pose((0,.05,.95),(0,.06*n,.10*n),1.25,1-.06*p,head=(.40*p-.05,.10*n,.30*ease((T-1.35)/.25)),hy=-.24*p,hz=-.08*p,beak=.8*p,flap=.35+.45*abs(n),shades=1)
        up=ease((T-1.3)/.3); b.root.location=(-1.75,-2.15,-7.0+6.2*up); b.pose(hip=(0,0,1.0),lh=(-.95,-.5,1.4),rh=(.95,-.5,1.4),mouth='wavy',look=(.8,.35),brow=(-.8,-.2),browh=.05,lid=(.3,.3),hair=.2,head=(0,.05*n,.22),k=k)
        push(cam,T/2.75,1.2,0,(0,0,2.95),13.4)
    return f
def a13():
    S_=lungset(); cam=camera(46,4.5)
    def f(t,k): T=t-OSH['a13'][0]; lungs(S_,T,t,k,ease(T/.5),-1); push(cam,T/1.83,.9,.3,(0,0,3.05),13.4,(0,-1.6,2.8))
    return f
def a14():
    S_=lungset(); cam=camera(46,4.5)
    def f(t,k): T=t-OSH['a14'][0]; lk=T-.85; lungs(S_,T,t,k,1. if lk<0 else 0.,lk); push(cam,T/1.83,1.4,0,(.25*ease(T/1.8),0,2.75),11.4,(0,-1.6,2.4))
    return f
def a15():
    g,b,L,sp,pf,hl=lungset(); cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['a15'][0]; w=math.sin(T*3); sp.update(9,0,0,t=.45,amp=0); e=ease((T-.1)/.7); pl=back((T-.25)/.25) if T>.25 else 0; hl.hide_render=True; [setattr(o[0],'hide_render',True) for o in pf.o]; up=ease((T-.9)/.3); b.root.location=(0,.1,1.12)
        b.pose(hip=(0,0,1.0),lh=(-1.22,-1.35,2.28),rh=(1.22+.25*up,-1.35+.3*up,2.28+.75*up),mouth=pick(T,(0,'wavy'),(.9,'smile')),look=kf(T,(0,(0,-.7)),(.8,(0,-.7)),(1.0,(0,0))),brow=(-.5,-.5) if T<.9 else (.1,.1),browh=.08,lid=(0,0) if not 1.6<T<1.8 else (1,1),head=(.08*(1-up),.05*w,0),hair=.05,k=k)
        br=.03*math.sin(T*3.2); L[0].pose((-.64,-1.62,1.86),.90+br,1.,look=(.8,0) if T<1.2 else (0,0),mouth='smile',eye=1.05); L[1].pose((.64,-1.62,1.60+.26*e),.44+.46*e+br,.9+.1*e,look=(-.5,.1) if T<1.2 else (0,0),lid=.06,mouth='wavy' if T<.9 else 'smile',pl=pl,brow=-.3)
        push(cam,T/2.75,.8,-.3,(0,0,3.05),13.2,(0,-1.6,2.8))
    return f
def a16():
    studio(); b=Benny(); K=Knob(); cam=camera(46,3.6)
    def f(t,k):
        T=t-OSH['a16'][0]; q=ease((T-.15)/.6); K.update(.62+.2*q); SIT(b,rh=(1.42,-1.30,2.36+.02*flap(k)*q),lh=(-.95,-.95,1.85),mouth='grit',look=(.6*(1-q),-.6+1.3*q),eye=1.05+.1*q,pup=1-.35*q,brow=(-1,-1),browh=.1,hair=.1+.5*q,head=(-.10*q,0,.1*(1-q)),k=k); camset(cam,(.03*flap(k)*q,-11.6+2.0*T/.92,3.4),(.1,0,3.0),(0,-.6,3))
    return f
def a17():
    studio(chair=False); P=Planet(1.55,220,.34); b=Benny(); b.root.scale=(.42,)*3; cam=camera(46,10); K=Knob((1.75,-1.62,1.62))
    def f(t,k):
        T=t-OSH['a17'][0]; p=beat(t); n=flap(k); e=back((T+.12)/.3); P.g.scale=(max(.01,e),)*3; P.update((-.0,-.9,1.62+1.6*max(.01,e)),t*.5,t,1.); K.update(.82); b.root.location=(0,-.9,1.62+3.14*max(.01,e)+.08*p-.10)
        b.pose(hip=(0,0,1.0),lh=(-1.0,-.35,2.42),rh=(1.0,-.35,2.42),mouth='scream',cheek=1.,eye=1.15,pup=.6,brow=(-1,-1),browh=.16,hair=.6+.4*p,head=(0,.08*n,0),lf=(-.35,-.05,.2+.3*max(0,n)),rf=(.35,-.05,.2+.3*max(0,-n)),k=k)
        j=.10*math.exp(-T*3); camset(cam,(j*math.sin(k*9),-14.6+1.4*SAFE(T/1.37),3.9+j*math.cos(k*7)),(0,0,3.75),(0,-2,3.4))
    return f
def a18():
    canal(); D_=Drum(); R=Rings(4,'#7fe8ff',.045); cam=camera(38,5); bt=.70; fl=[ball('sprk',.09,gloss('zap','#ffe04a',.4,1.5),None,seg=8,lmp=0) for _ in range(16)]; fc=Face(None,(0,2.5,3.9),1.15,clay('drum','#ffcfa6'),gap=.62,browc='#b8705a')
    def f(t,k):
        T=t-OSH['a18'][0]; h=T-bt; g=.5+.5*max(-.7,min(1,T/bt)); pu=(.25+.75*g)*math.sin(math.pi*2*T/.36)*(h<0)+.35*g; bu=0 if h<0 else back(h/.2)*.92; D_.update(pu if h<0 else 0,bu,t); R.update(T,4.6,-9.5,2.6,2.2,2.6,at=(0,0,3.7),rot=(-math.pi/2,0,0),show_=h<.1); fc.r.location=(0,3.1+1.7*pu*.95-.12,3.9); show(fc.r,h<0)
        if h<0: fc.pose(look=(0,0),eye=1.05+.35*g,pup=1-.4*g,brow=-1,browh=.1+.1*g,mouth='open',mo=(1+.3*g,1.+.2*g))
        for i,o in enumerate(fl): a=i*.3927; o.hide_render=not 0<h<.45; o.location=(math.cos(a)*(1+5*max(0,h)),2-6*max(0,h),3.7+math.sin(a)*(1+5*max(0,h)))
        j=.12*math.exp(-max(0,h)*5)*(h>0)+.02*g; camset(cam,(j*math.sin(k*9),-9.8+.9*SAFE(T/1.37),3.9+j*math.cos(k*7)),(0,3,3.55),(0,2.4,3.7))
    return f
def a19():
    sea,P,ring=volcano(); g=boat(); S_=[Sailor(i,i) for i in range(3)]; cam=camera(46,9)
    def f(t,k):
        T=t-OSH['a19'][0]; w=math.sin(T*2.4); sea.update(-1.5,t*.45,.28); smoke(P,t+2); hit=T-1.0; u=T; r=.8+22*max(0,u)**1.5; ring.update([(r*.62*math.cos(j*math.pi/16),30-r*1.15,5.2-r*.05+r*.62*math.sin(j*math.pi/16)) for j in range(33)]); ring.o.hide_render=T<.05 or r>30; q=ease(hit/.22); kick=math.exp(-max(0,hit)*3)*(hit>0); g.rotation_euler=(.05*math.sin(T*1.7)-.10*kick,.05*w,0); g.location=(0,0,.10*w)
        for i,s in enumerate(S_): x=(-1.75,0,1.75)[i]; s.pose((x,-.35-.35*(i==1)-.25*q,.05+.10*w+.05*w*x),(.16*q,.05*w+.05*flap(k,1,i)*q,(.25,0,-.25)[i]),1.05,q,flap(k,1,i)*q,look=((-.2,.3) if hit<0 else (0,0)),eye=1.+.22*q,pup=1-.35*q,brow=-q,browh=.12*q,mouth='smile' if hit<0 else 'open',mo=(.9,.6+.6*q),lid=.06)
        push(cam,T/3.2,1.0,-.4,(0,0,3.35),12.8,(0,-1,2.4))
    return f
def a20():
    studio(chair=False); P=[Planet(.72,90,.26) for _ in PL]; b=Benny(); K=Knob(); cam=camera(46,9)
    def f(t,k):
        T=t-OSH['a20'][0]; p=beat(t,5); g=ease(T/1.2)
        for i,(o,q) in enumerate(zip(P,PL)): e=back((T+.25-.07*i)/.28) if T+.25>.07*i else .001; o.update((q[0]+.05*flap(k,1,i)*g,q[1],q[2]),t*.5+i*1.3,t); o.g.scale=(max(.001,e)*(1+.05*p),)*3
        K.update(1.); loudpose(b,t,k,1.,rh=(1.0,-.35,2.55),lh=(-1.0,-.35,2.55),cheek=1.,hair=1.,mouth='grit' if T<.9 else 'scream'); b.root.scale=(.82,)*3; b.root.location=(.04*flap(k)*g,-.2,.35)
        push(cam,T/1.83,.9,0,(0,0,3.2),14.6)
    return f
NX,NZ=15,17
def a21():
    M=clay; rbox('bk',(24,.4,24),M('airb','#1f6ba8'),None,(0,3.2,4)); A=[]; r=random.Random(4); BL=M('air1','#8fdcff',rough=.35); B2=M('air2','#c4efff',rough=.35); [A.append((ball('air',.30,(BL,B2)[(i+j)%2],None,seg=20,lmp=.015),(i-(NX-1)/2)*.62,-1.5+j*.62,r.uniform(-.05,.05))) for i in range(NX) for j in range(NZ)]
    F_=[(Face(None,(0,0,0),.36,BL,gap=.46),i*NZ+j) for i,j in((4,10),(10,6),(7,8),(10,11),(4,5))]; [setattr(A[n][0],'scale',(1.55,)*3) for _,n in F_]; world('#4a9fdc',.6); area((-4,-8,9),(0,0,3),3,900,(1,.9,.78)); area((5,-7,3),(0,0,3),4,380,(.75,.85,1)); cam=camera(46,6)
    def f(t,k):
        T=t-OSH['a21'][0]; a=kf(T,(0,.25),(.85,1.0)); ph=2*math.pi*min(T,1.0)/.55; K_=2*math.pi/4.; sh=.03*flap(k)*(T>1.0)
        for o,x,z,d in A: o.location=(x+a*.62*math.sin(K_*x-ph)*1.02+sh,d,z+.12)
        for F__,n in F_: o,x,z,d=A[n]; o.location.y=-.45; F__.r.location=o.location+Vector((0,-.42,0)); F__.pose(eye=1.+.3*a,pup=1-.35*a,brow=-a,browh=.12*a,mouth='smile' if a<.45 else ('open' if T<1.0 else 'wavy'),mo=(.8,.7))
        camset(cam,(0,-13.2+.9*SAFE(T/1.83),3.4),(0,0,3.35),(0,-.6,3.3))
    return f
def a22():
    T_=studio(); b=Benny(); K=Knob(); ch=[o for o in C.scene.collection.objects if o.name.startswith('chr')][0]; dome=ball('dome',1,gloss('blast','#fff1c4',.5,2.2),None,seg=48,lmp=.05); rg=Rings(1,'#ffffff',.10); cl=puff(30,'#fff1dc',.55,8); bits=[(inst(SPK(i%2),(0,0,-50),(0,0,0),.6),random.Random(i).uniform(0,6.28),random.Random(i+50).uniform(2,5)) for i in range(18)]; P=[Planet(.72,90,.26) for _ in PL]; cam=camera(46,6); t0=2.35
    def f(t,k):
        T=t-OSH['a22'][0]; h=T-t0; q=ease((T-.9)/1.3); p=beat(t,5)*(T<.9); u=max(0,h); K.update(1.)
        for i,(o,c) in enumerate(zip(P,PL)): s_=(1-.0*q)*(1+.05*p); m=Vector(c).lerp(Vector((0,.6,2.6)),q**2*.93); o.update((m.x+.05*flap(k,1,i),m.y,m.z),t*.5+i*1.3+3*q,t); o.g.scale=(max(.001,s_*(1-.80*q)),)*3; show(o.g,h<0) if h>=0 else None
        if h<0: SIT(b,lh=(-.95,-1.02,1.86),rh=(.95,-1.02,1.86),mouth=pick(T,(0,'scream'),(.95,'o'),(1.5,'wavy')),cheek=1.,look=kf(T,(0,(0,0)),(1.0,(0,0)),(1.25,(.8,.3)),(1.5,(-.8,.3)),(1.8,(0,0))),eye=1.12,pup=.65,brow=(-1,-1),browh=.15,hair=1.-.8*ease((T-.9)/.3),k=k); b.root.location=(.03*flap(k)*(T<.9 or T>1.7),0,0)
        else:
            b.root.location=(.35*u,-.2,1.0+13*u-2.5*u*u); b.root.rotation_euler=(0,1.9*u,0); b.pose(hip=(0,0,1.0),lean=.1,lh=(-1.2,-.4,.3),rh=(1.2,-.4,.3),lf=(-.45,-.1,-.15),rf=(.45,-.1,-.15),mouth='scream',cheek=1.6,eye=1.2,pup=.5,brow=(-1,-1),browh=.22,hair=0,sq=1.2,k=k)
            T_.location=(-2.2*u,0,7*u-3*u*u); T_.rotation_euler=(1.2*u,-1.6*u,0); ch.location=(2.6*u,0,9*u-4*u*u); ch.rotation_euler=(2*u,2.2*u,0); K.g.location=(1.42+3.5*u,-1.42,1.62+8*u-5*u*u); K.g.rotation_euler=(3*u,2*u,0)
        dome.hide_render=not 0<h<.30; s_=.6+14*u; dome.location=(0,.4,.6); dome.scale=(min(3.2,s_),min(2.6,s_),s_*.8); rr=1.+16*u; o=rg.o[0]; o.hide_render=h<0 or rr>16; o.location=(0,0,1.); o.scale=(rr,rr,1.6); cl.update(h if h>0 else -1,(0,-.2,1.4),4.6,1.5)
        for o,a,v_ in bits: o.hide_render=h<0; o.location=(math.cos(a)*(1.+v_*u),math.sin(a)*(1.+v_*u*.8),1.6+(3+v_)*2.0*u-8*u*u); o.rotation_euler=(u*7+a,u*5,u*6)
        j=.30*math.exp(-u*3.2)*(h>0)+.03*q*flap(k)*(h<0); camset(cam,(j*math.sin(k*9),-13.6+1.2*min(1,T/t0),3.35+j*math.cos(k*7)),(0,0,2.95),(0,-.6,3))
    return f
def a23():
    studio(); b=Benny(); K=Knob(); sp=Speakers([(-1.35,-1.35,2.24)],1.2,.12); m=muffs(b); cam=camera(46,4.5)
    def f(t,k):
        T=t-OSH['a23'][0]; X=T if T<1.45 else max(1.45,T-4.73); up=ease((T-.05)/.35); sp.update(9,0,0,t=t,amp=.05*(T>1)); K.update(1-.95*ease((T-.75)/.5)); on=ease((X-2.15)/.3); m.location=(0,0,1.7*(1-on)); show(m,X>1.9); w=math.sin(T*2.2)
        rh=kf(X,(0,(1.0,-1.0,1.86)),(.45,(1.0,-1.0,1.86)),(.7,Knob.HAND),(1.35,Knob.HAND),(1.85,(1.3,-.4,3.4)),(2.45,(1.42,-.3,2.55)),(2.9,(1.42,-.3,2.55)),(3.2,(.95,-1.0,1.85))); lh=kf(X,(0,(-1.0,-1.0,1.86)),(1.4,(-.6,-1.0,1.86)),(1.85,(-1.3,-.4,3.4)),(2.45,(-1.42,-.3,2.55)),(2.9,(-1.42,-.3,2.55)),(3.2,(-.75,-1.0,1.85)))
        SIT(b,hip=(0,.15,.35+.77*up),lh=lh,rh=rh,mouth=pick(X,(0,'wavy'),(1.2,'smile'),(1.8,'small'),(2.6,'smile')),look=kf(T,(0,(0,0)),(.5,(.6,-.6)),(1.2,(.6,-.6)),(1.4,(0,0))),lid=(0,0) if X<3.0 else (.6,.6),brow=(-.2,-.2) if T<1 else (.1,.1),browh=.06,head=(-.02,.05*w,0),hair=.35-.3*ease(T/2),k=k)
        push(cam,T/3.67,1.4,0,(0,0,2.95),13.4)
    return f
def a24():
    studio(); b=Benny(); K=Knob(); sp=Speakers([(-1.35,-1.35,2.24)],1.2,.12); cam=camera(46,4)
    def f(t,k):
        T=t-OSH['a24'][0]; g=ease(T/.5); sp.update(9,0,0,t=t,amp=.05); w=.5+.42*math.sin(T*2.4); K.update(w); SIT(b,lean=.16*g,rh=(1.42+.06*math.cos(T*2.4),-1.30,2.36),lh=(-.35,-1.15,1.86),mouth='smile' if T<1.6 else 'grin',look=(0,0),brow=(.6,-.1),browh=.10,lid=(0,0) if not 2.3<T<2.45 else (1,1),head=(-.10*g,.12*math.sin(T*1.6),.03),hair=.05,k=k)
        push(cam,T/4.1,1.6,0,(0,0,3.1),12.8)
    return f

def b1():
    studio(False,False); M=clay; r=random.Random(5); sp=Speakers([(-1.9,.9,1.3),(-1.9,.9,3.9),(1.9,.9,1.3),(1.9,.9,3.9)],2.5,alt=lambda i:i%2); G=[]; cs=(('#ffd23c',0,'#3a2418'),('#5ddb6a',2,'#2a2a3a'),('#ff7fb0',1,'#1a1010'))
    for i,(c,k_,h) in enumerate(cs):
        g=empty('fan'); S=M('sk%d'%k_,('#f2b48c','#8a5432','#d99a6b')[k_]); ball('fb',(.62,.5,.95),M('cr'+c,c),g,(0,0,.95),seg=32); hd=empty('fh',g,(0,0,2.35)); ball('fhd',(.68,.62,.68),S,hd,seg=38); ball('fhr',(.72,.68,.5),M('fhr'+h,h),hd,(0,.08,.36),seg=30); f_=Face(hd,(0,-.5,-.02),.5,S,gap=.48,browc=h); A=[Tube('fa',.14,M('cr'+c,c),g,n=3) for _ in(0,1)]; H=[ball('fhn',.17,S,g,seg=16) for _ in(0,1)]; [ball('ff',(.24,.34,.14),M('white','#f7f3ea'),g,(sx*.28,-.12,.1),seg=16) for sx in(-1,1)]; G.append((g,hd,f_,A,H))
    pt=empty('ptc',G[1][0],(.12,-.56,1.25)); rbox('p1',(.62,.09,.24),M('plas','#f3c79a'),pt,bev=.05,sub=2); rbox('p2',(.2,.07,.2),M('white','#f7f3ea'),pt,(0,-.05,0),bev=.03,sub=1); pt.rotation_euler=(0,.5,0); pf=puff(8,'#d8ecff',.16,3); cam=camera(46,6)
    def f(t,k):
        T=t-OSH['b1'][0]; sp.update(9,0,0,t=t,amp=.10); n=math.sin(math.pi*t/BT); hit=T-1.0; q=ease(hit/.25); pl=back((T-2.4)/.25) if T>2.4 else 0; pt.scale=(max(.001,pl),)*3; mend=ease((T-2.4)/.3)
        for i,(g,hd,f_,A,H) in enumerate(G):
            me=i==1; d=(1-q) if me else (1-.8*ease((T-1.5)/.3)); x=(-1.75,0,1.75)[i]; g.location=(x,-1.4-.5*me,.30*abs(n)*d); g.rotation_euler=(.10*q*me,.07*n*d,0); hd.rotation_euler=(.18*q*me*(1-mend),.10*n*d,0)
            look=(0,0) if me else ((-1 if i else 1)*.8*ease((T-1.4)/.2),-.1); f_.pose(look=look if not me else (0,-.6*q*(1-mend)),eye=1.+.2*q*(1-mend*me),pup=1-.25*q,brow=-.9*q*(1-mend*me),browh=.1*q,mouth='smile' if (hit<0 or (me and mend>.5)) else ('open' if me else 'wavy'),mo=(.8,.9))
            for j,sx in enumerate((-1,1)):
                up=Vector((sx*1.0,-.2,2.3+.25*n*sx)); dn=Vector((sx*.95,-.2,.75)); ch=Vector((sx*.22,-.62,1.2)); h=up.lerp(ch if me else dn,q if me else ease((T-1.5)/.3)); A[j].update([(sx*.5,0,1.5),(Vector((sx*.5,0,1.5))+h)/2+Vector((sx*.35,-.1,-.15)),h]); H[j].location=h
        for i,(o,a,h_,v) in enumerate(pf.o): u=(max(0,hit)*1.5+i/8)%1; o.hide_render=hit<0 or T>2.4; o.location=(.35+1.0*u,-2.55,1.5+1.1*u); o.scale=(.3+1.6*u*(1-u),)*3
        push(cam,T/3.5,1.2,.4,(0,0,2.55),13.4,(0,-1.8,2.2))
    return f
OSH['b1']=(72*5.5/12,82*5.5/12)

# --- every shot keeps its own clock; SHIFT moves it (in frames, whole beats) to where she says it
SHIFT={'h1': 0, 'h2': 11, 'h3': 22, 'h4': 22, 'a1': 22, 'a2': 44, 'a3': 88, 'a4': 110, 'a5': 143, 'a6': 165, 'a7': 187, 'a8': 264, 'a9': 286, 'a10': 319, 'a11': 363, 'a12': 407, 'a13': 418, 'a14': 462, 'a15': 473, 'b1': 495, 'a16': 517, 'a17': 528, 'a18': 572, 'a19': 605, 'a20': 616, 'a21': 660, 'a22': 682, 'a23': 693, 'a24': 748}
def _w(fn,d):
    def make():
        g=fn(); return lambda t,k: g(t-d/12,k-d)
    return make
for _n in list(SHIFT): globals()[_n]=_w(globals()[_n],SHIFT[_n])
